const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const dir = __dirname;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const taxJs = fs.readFileSync(path.join(dir, 'taxonomy-data.js'), 'utf8');
const js = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');

const errors = [];
const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost:8899/' });
const { window } = dom;
window.addEventListener('error', e => errors.push('window error: ' + e.message));
window.print = () => {};
window.URL.createObjectURL = () => 'blob:test';
window.URL.revokeObjectURL = () => {};
window.HTMLAnchorElement.prototype.click = function(){};
Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: () => Promise.resolve() }, configurable: true });

try { window.eval(taxJs); window.eval(js); } catch(e) { console.error('FATAL:', e.stack); process.exit(1); }

const doc = window.document;
const W = window;
const click = sel => {
  /* V15：模块 tab 已收纳进「备忘录」底部的折叠配置区，自动切换过去 */
  if(/^\[data-module=/.test(sel) && !doc.querySelector(sel)){
    const ev=doc.querySelector('#eventViewTabs [data-eview="memo"]');
    if(ev) ev.click();
  }
  const el = doc.querySelector(sel); if(!el) throw new Error('missing '+sel); el.click();
};
const txt = sel => (doc.querySelector(sel)?.textContent || '').trim();
const setVal = (sel,v) => { const el=doc.querySelector(sel); if(!el) throw new Error('missing '+sel); el.value=v; el.dispatchEvent(new window.Event('input',{bubbles:true})); return el; };
const assert = (cond,msg) => { if(!cond) errors.push('ASSERT FAIL: '+msg); };

/* 1. 品牌改名 + 名单脱敏 */
assert(doc.title.includes('学习管理平台')&&!doc.title.includes('星航'),'brand renamed in title');
assert(txt('.brand-name').includes('学习管理平台'),'brand renamed in sidebar');
assert(!txt('#content').includes('把时间从'),'old subtitle removed');
assert(doc.querySelectorAll('.kpi').length===4,'4 clickable star KPI cards');
assert(doc.querySelectorAll('#dashCats button').length===4,'4 category tabs');
console.log('✓ brand rename + dashboard structure');

/* 名单行不展示头像和学校（点击档案才展示） */
click('#nav .nav-item[data-page="students"]');
const firstRow=doc.querySelector('#stuBody tr');
assert(firstRow&&firstRow.querySelector('.person-cell'),'student row uses person-cell (no avatar/school)');
assert(!firstRow.querySelector('.mini-av'),'no avatar shown in list');
assert(!firstRow.textContent.includes('中学')&&!firstRow.textContent.includes('附中')&&!firstRow.textContent.includes('外国语'),'no school name shown in list');
assert(txt('#content').includes('最近任务')&&doc.querySelector('#stuBody .recent-task'),'roster shows recent task column');
click('#stuBody tr');
assert(txt('#modalBody').includes('中学')||txt('#modalBody').includes('附中')||txt('#modalBody').includes('学校')||txt('#modalBody').includes('外国语'),'school shown after clicking into detail');
click('#modalClose');
console.log('✓ roster desensitization (avatar/school hidden until click)');

/* 2. 课程进度 + 最近任务（V23：总览看板表格撤下，学生档案表格继续承载） */
click('#nav .nav-item[data-page="students"]');
const allTbl=txt('#stuBody');
assert(doc.querySelector('#stuBody .recent-task'),'roster shows recent task column');
assert(allTbl.includes('81%')||allTbl.includes('/24')||allTbl.includes('/25'),'progress numbers present');
click('#nav .nav-item[data-page="dashboard"]');
assert(!doc.querySelector('#dashTableWrap'),'V23 dashboard roster table removed');
assert(txt('#content').includes('近期赛事节点'),'V23 dashboard shows upcoming competition nodes');
click('#dashCats button[data-cat="project"]');
assert(doc.querySelector('#dashCats button[data-cat="project"].active'),'V23 category tabs still switch KPI scope');
click('#dashCats button[data-cat="all"]');
console.log('✓ course progress + recent task replaces key metric');

/* 3. 提醒时间维度 1/7/30/全部 + 独立搜索 */
assert(doc.querySelectorAll('#remRanges button').length===4,'4 reminder ranges');
assert(txt('#remRanges').includes('1天')&&txt('#remRanges').includes('7天')&&txt('#remRanges').includes('30天')&&txt('#remRanges').includes('全部'),'range labels 1/7/30/all');
const ranges=W.eval('Array.from(window.document.querySelectorAll("#remRanges button")).map(b=>b.dataset.range)');
assert(JSON.stringify(ranges)==='["1","7","30","9999"]','range values correct');
click('#remRanges button[data-range="1"]');
const rem1=txt('#dashRemindWrap');
click('#remRanges button[data-range="9999"]');
const remAll=txt('#dashRemindWrap');
assert(remAll.length>=rem1.length,'all range >= 1-day range');
// 提醒搜索独立，不影响近期赛事节点
const beforeNode=txt('#dashNodeWrap');
setVal('#remSearch','王梓涵');
assert(txt('#dashRemindWrap').includes('王梓涵'),'reminder search works');
assert(txt('#dashNodeWrap')===beforeNode,'reminder search does not filter competition nodes');
setVal('#remSearch','');
console.log('✓ reminder time ranges + independent search');

/* 4. V7 星级管理：只保留评级通知 + 降星审批，前两个模块（评定对象 / 自动判定）不再显示 */
click('#nav .nav-item[data-page="rating"]');
assert(txt('#pageTitle')==='星级管理'&&txt('#content').includes('星级管理'),'V7 rating renamed to 星级管理');
assert(doc.querySelector('.rn-card')&&doc.querySelector('.dm-card'),'V7 rating keeps notice + demotion sections');
assert(!doc.querySelector('#ratingSearch')&&!doc.querySelector('#ratingStudent')&&!doc.querySelector('#autoMetrics')&&!doc.querySelector('#scorePanel'),'V7 first two modules hidden');
assert(txt('#content').includes('该学生触及降星条件'),'V7 demotion cards list explicit trigger conditions');
assert(doc.querySelectorAll('input[type=range][data-m]').length===0,'no manual sliders in rating');
assert(!doc.querySelector('#btnConfirmStar'),'no manual confirm button');
console.log('✓ V7 rating renamed + simplified to notice / demotion');

/* 5. 规则配置引擎自动重算 */
click('#nav .nav-item[data-page="starRules"]');
const ruleCount=doc.querySelectorAll('[data-editrule]').length;
click('#btnAddRule');
setVal('#reVal','50'); setVal('#reReason','测试条件：作业率<50% → 最高一星');
const foot=doc.querySelectorAll('#modalFoot button'); foot[foot.length-1].click();
assert(doc.querySelectorAll('[data-editrule]').length===ruleCount+1,'custom rule added');
setVal('#rw_attendance',10); click('#btnSaveRules');
assert(txt('#toast').includes('100%'),'weight sum validation');
setVal('#rw_attendance',35); click('#btnSaveRules');
assert(!txt('#toast').includes('100%'),'rules saved after fixing weights');
console.log('✓ rule config editable + auto recompute');

/* 6. 赛事页重构 + 分类表自动识别 */
click('#nav .nav-item[data-page="events"]');
/* V11：默认「赛事解读」视图 */
assert(doc.querySelector('#eventViewTabs [data-eview="decode"]')&&doc.querySelector('#eventViewTabs [data-eview="publish"]')&&doc.querySelector('#eventViewTabs [data-eview="memo"]'),'V15 three top views exist');
assert(txt('#content').includes('沟通话术')&&txt('#content').includes('官网网址')&&txt('#content').includes('赛事规则'),'V11 decode view shows website/rules/scripts');
assert(txt('#content').includes('节点时间线'),'timeline still present');
assert(!txt('#content').includes('全部任务与关键节点'),'old node-reminder panel removed');
/* V11：任务发布视图 */
click('#eventViewTabs [data-eview="publish"]');
assert(!doc.querySelector('#moduleTabs')&&!txt('#content').includes('近期任务'),'V15 publish view keeps publishing only');
assert(txt('#content').includes('赛事任务')&&txt('#content').includes('基础服务')&&txt('#content').includes('动态管理任务')&&txt('#content').includes('续费跟进'),'V11 four publish task types');
assert(doc.querySelector('#pubDue')&&doc.querySelector('#btnPublish'),'V11 publish form has DDL + publish button');
click('#eventViewTabs [data-eview="decode"]');
assert(txt('#content').includes('近期任务')&&txt('#content').includes('近1天')&&txt('#content').includes('近30天'),'recent task time windows exist');
assert(doc.querySelectorAll('[data-viewtaskstu]').length>0,'roster buttons present');
assert(!txt('#content').includes('分类规则表'),'cluttered taxonomy table removed from events page');
assert(doc.querySelector('#btnScoreLine'),'score line entry present');
// 真实分类表
const taxCats=W.eval('window.TAXONOMY_SEED.categories.length');
const taxNames=W.eval('Object.keys(window.TAXONOMY_SEED.names).length');
assert(taxCats===10,'10 real first-level categories');
assert(taxNames===183,'183 real competition names from xlsx');
// 自动归类
click('#btnAddComp');
setVal('#ceProg','BPA');
assert(doc.querySelector('#ceL1').value==='项目类竞赛'&&doc.querySelector('#ceL2').value==='商业竞赛','auto category from real table (BPA)');
setVal('#ceProg','AMC10');
assert(doc.querySelector('#ceL1').value==='考培类竞赛'&&doc.querySelector('#ceL2').value==='数学竞赛','auto category from real table (AMC10)');
const fb=doc.querySelectorAll('#modalFoot button'); fb[fb.length-1].click();
// 分数线登记
click('#btnScoreLine');
assert(txt('#modalTitle').includes('往年分数线')&&txt('#modalBody').includes('分数线'),'score line editor opens');
const scoreInputs=doc.querySelectorAll('.sl-comp');
assert(scoreInputs.length>=4,'score line per competition');
click('#modalFoot button');
// 上下架
const onCount=doc.querySelectorAll('.ev-card').length;
click('[data-togglecomp]');
assert(doc.querySelectorAll('.ev-card').length===onCount-1,'competition delisted');
console.log('✓ events restructure + real taxonomy + score line entry');

/* 7. 报告：家长视角、去目标分、分数线嵌入 */
click('#nav .nav-item[data-page="reports"]');
// 项目类周报
setVal('#cfgStudent','S02'); click('#btnGenReport');
const projRep=txt('#reportPaper');
assert(projRep.includes('作业文档')&&projRep.includes('下次课任务'),'project report has docs + next task');
assert(!projRep.includes('最近测评')&&!projRep.includes('得分 / 目标'),'project report hides score');
assert(!projRep.includes('往年分数线'),'project report has no score line');
// 考培类周报
setVal('#cfgStudent','S01'); click('#btnGenReport');
const exam=txt('#reportPaper');
assert(exam.includes('最近测评')&&exam.includes('本次得分'),'exam report keeps mock score');
assert(!exam.includes('距目标')&&!exam.includes('得分 / 目标')&&!exam.includes('达成度'),'no target score in report');
assert(exam.includes('正确率')||exam.includes('课程进度'),'exam report shows accuracy + progress');
// 家长视角：内部话术清除
const banned=['差异化服务策略','作业拆解到周','错题归因','星级规则','加权','系统建议','学管按当前星级','内部'];
banned.forEach(w=>assert(!exam.includes(w),'no internal jargon: '+w));
assert(!exam.includes('AI 辅助生成')&&!exam.includes('需学管确认'),'no AI/internal marks in parent report');
// 月报分数线嵌入
click('#periodSwitch .pbtn[data-period="month"]');
setVal('#cfgType','month');
click('#btnGenReport');
const monthRep=txt('#reportPaper');
assert(monthRep.includes('往年分数线参考'),'month report embeds score lines');
assert(monthRep.includes('仅供家庭规划参考'),'score line has disclaimer');
assert(doc.querySelector('#reportPaper.green'),'green report preserved');
const m=monthRep.match(/累计出勤\s*(\d+)\/(\d+)\s*次（(\d+)%）/);
assert(m&&Math.round(m[1]/m[2]*100)===+m[3],'attendance rate consistent with counts');
console.log('✓ parent-facing report + no target + score line embedding');

/* 8. 全部页面可渲染 */
for(const p of ['dashboard','students','calendar','rating','reports','events','ai','integration','rules','starRules']){
  try{ click(`#nav .nav-item[data-page="${p}"]`); assert(txt('#pageTitle').length>0,p+' title'); }
  catch(e){ errors.push('nav '+p+': '+e.message); }
}
console.log('✓ all pages render');

/* 9. 关键节点提醒 → 报名跟进 / 课前提醒 / 课后反馈 */
click('#nav .nav-item[data-page="dashboard"]');
assert(txt('#content').includes('学管跟进任务')&&!txt('#content').includes('关键节点提醒'),'dashboard reminder retitled to follow-up tasks');
const remText=txt('#dashRemindWrap');
assert(remText.includes('报名跟进')||remText.includes('课前提醒')||remText.includes('课后反馈'),'standard follow-up types shown in dashboard');
assert(txt('#dashRemindWrap').includes('王梓涵'),'follow-up tasks still cover students');
click('#nav .nav-item[data-page="events"]');
/* V9：基础服务只保留课前提醒 / 课后反馈，报名跟进已归赛事任务 */
click('[data-module="basic"]');
assert(txt('#content').includes('基础服务')&&txt('#content').includes('课前提醒')&&txt('#content').includes('课后反馈'),'V9 basic service tab shows 课前提醒 / 课后反馈');
assert(doc.querySelectorAll('.bs-card').length===2,'V9 basic service has exactly two stat cards');
assert(doc.querySelector('#btnAddFollow'),'add follow-up entry present in 基础服务 tab');
assert(!txt('#content').includes('关键节点</div>'),'old key-node column removed');
const doneBtn=doc.querySelector('[data-fudone]');
assert(doneBtn,'follow-up complete button present');
const doneId=doneBtn.dataset.fudone;
doneBtn.click();
assert(txt('#toast').includes('已完成'),'follow-up marked done');
assert(!doc.querySelector('[data-fudone="'+doneId+'"]'),'completed follow-up removed from list');
click('#btnAddFollow');
setVal('#feType','课前提醒');
setVal('#feDate','2026-12-01');
const feOpts=Array.from(doc.querySelectorAll('#feType option')).map(o=>o.textContent);
assert(feOpts.length===2&&feOpts.includes('课前提醒')&&feOpts.includes('课后反馈'),'V9 basic editor offers only its own two types');
const afb=doc.querySelectorAll('#modalFoot button'); afb[afb.length-1].click();
assert(txt('#toast').includes('已添加'),'new follow-up added');
console.log('✓ follow-up tasks replace key-node reminders');

/* 10. 四模块实时配置 + 近期任务 + 未完成名单导出 */
click('#nav .nav-item[data-page="events"]');
click('#eventViewTabs [data-eview="memo"]');
assert(doc.querySelectorAll('#moduleTabs button').length===4,'V8 four module tabs (incl. 基础服务)');
click('[data-module="dynamic"]');
const dynTxt=txt('#content');
assert(dynTxt.includes('★★★ 三星')&&dynTxt.includes('★★ 二星')&&dynTxt.includes('★ 一星'),'three star tiers configured');
assert(dynTxt.includes('主动触达 ≥1 次（学管先发起）')&&dynTxt.includes('证据型反馈给家长 1 条（带数字与对比）'),'three-star rules present');
assert(dynTxt.includes('作业催收（要带“具体欠哪次”）')&&dynTxt.includes('出分 48 小时内反馈'),'two-star rules present');
assert(dynTxt.includes('连续 3 次无回应 → 沟通前端是否需要介入')&&dynTxt.includes('家长不回也照发，免责留痕'),'one-star rules present');
const dynRuleCount=doc.querySelectorAll('[data-editdyn]').length;
click('[data-adddyn="three"]');
setVal('#drTitle','测试：主动触达复盘'); setVal('#drDue','1');
const drb=doc.querySelectorAll('#modalFoot button'); drb[drb.length-1].click();
assert(doc.querySelectorAll('[data-editdyn]').length===dynRuleCount+1,'dynamic rule added live');
click('[data-module="renew"]');
click('#btnAddPromo');
setVal('#pmTitle','测试促签任务');
const pb=doc.querySelectorAll('#modalFoot button'); pb[pb.length-1].click();
assert(txt('#content').includes('测试促签任务'),'promo task added live');
click('[data-module="race"]');
click('#eventViewTabs [data-eview="decode"]');
assert(doc.querySelector('#taskRanges button[data-taskrange="30"]'),'recent task range 30 days');
click('#taskRanges button[data-taskrange="30"]');
assert(doc.querySelector('#taskRanges button[data-taskrange="30"]').classList.contains('active'),'recent range switches');
click('#btnExportUnfinished');
assert(txt('#toast').includes('已导出'),'unfinished list export works');
console.log('✓ three modules live config + recent tasks + export');

/* 11. V3.1 ClassIn 风格 + 班级命名 + 课表布局 + 档案录入 */
click('#nav .nav-item[data-page="dashboard"]');
assert(doc.querySelector('.hello-card')&&!doc.querySelector('.hello-doodle'),'greeting banner has no hand-drawn mascot');
assert(doc.querySelector('#brandMark svg'),'brand mark uses clean icon');
click('#nav .nav-item[data-page="students"]');
click('#stuBody tr');
const saTxt=txt('#modalBody');
assert(doc.querySelectorAll('#saTabs button').length===12,'student archive has 12 sections');
assert(saTxt.includes('学号')&&saTxt.includes('手机号码')&&saTxt.includes('学管师')&&saTxt.includes('销售')&&saTxt.includes('渠道')&&saTxt.includes('辅导科目'),'archive info header fields present');
assert(saTxt.includes('就读学校')&&saTxt.includes('中学'),'school shown in archive detail');
assert(doc.querySelector('.sa-score-table')&&saTxt.includes('考试名称')&&saTxt.includes('考试类型')&&saTxt.includes('排名'),'score table columns present');
assert(saTxt.includes('成绩记录')&&saTxt.includes('成绩分析'),'score sub-tabs present');
/* 班级命名规范 */
click('[data-satab="classes"]');
const clsTxt=txt('#saContent');
assert(/20\d{2}年[^\s]+(提高班|暑假班|班)[0-9]{4}/.test(clsTxt),'class name follows 2026年AMC10提高班0918 style');
/* 课表：日期时间合并 + 教务链接 */
click('[data-satab="schedule"]');
assert(doc.querySelector('.sa-sched-row')&&doc.querySelector('.sa-sched-when b')&&doc.querySelector('.sa-sched-when span'),'schedule shows date+time block');
assert(doc.querySelector('.sa-syslink')&&txt('#saContent').includes('教务系统'),'timetable links to education system');
assert(txt('#saContent').includes('在教务系统查看/调整课表'),'timetable external link present');
/* 录入入口（课表除外，因来自教务系统） */
click('[data-satab="scores"]');
assert(doc.querySelector('[data-sa-new="score"]'),'score panel has add button');
const before=doc.querySelectorAll('.sa-score-table tbody tr').length;
click('[data-sa-new="score"]');
assert(doc.querySelector('.sa-form')&&doc.querySelectorAll('[data-saf]').length>=8,'score editor form opens');
setVal('[data-saf="name"]','验收新增考试'); setVal('[data-saf="score"]','99'); setVal('[data-saf="date"]',W.eval('today()'));
const sab=doc.querySelectorAll('#modalFoot button'); sab[sab.length-1].click();
assert(doc.querySelectorAll('.sa-score-table tbody tr').length===before+1,'new score saved into archive');
assert(txt('#saContent').includes('验收新增考试'),'new score rendered');
click('[data-satab="comm"]');
assert(doc.querySelector('[data-sa-new="comm"]'),'comm panel has add entry');
assert(doc.querySelector('#modal').classList.contains('modal-wide'),'archive modal is wide');
click('#modalClose');
console.log('✓ ClassIn style + class naming + schedule layout + archive inputs');

/* 12. V4：看板次数口径 / 双搜索框 / 近期任务按项目统计 */
const css=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(W.eval('typeof countBar==="function" && typeof attPair==="function" && typeof hwPair==="function"'),'V4 count helpers exist');
click('#nav .nav-item[data-page="students"]');
const v4Dash=txt('#stuBody');
assert(/\d+\/\d+/.test(v4Dash),'V4 roster shows done/total fractions');
const v4Row=doc.querySelector('#stuBody tr');
assert(v4Row&&v4Row.querySelector('.person-name'),'V4 roster row keeps person cell');
click('#nav .nav-item[data-page="dashboard"]');
assert(txt('.dash-total').includes('已到课次')&&txt('.dash-total').includes('作业已完成'),'V4 dashboard summary uses counts');
assert(/\.dash-view \.prog\{width:34px/.test(css),'V4 dashboard progress bars shortened');
assert(/\.dash-view \.person-name\{white-space:nowrap/.test(css),'V4 student name kept on one line');
/* V7：星级页前两模块已隐藏，不再有评定对象搜索；报告中心搜索保持 */
click('#nav .nav-item[data-page="rating"]');
assert(!doc.querySelector('#ratingSearch')&&!doc.querySelector('#ratingMatch')&&!doc.querySelector('#ratingStudent'),'V7 rating search / target select removed with first two modules');
assert(doc.querySelectorAll('.rn-tbl tbody tr').length>0&&doc.querySelectorAll('.dm-row').length>0,'V7 rating renders notice + demotion lists only');
/* 报告中心搜索 */
click('#nav .nav-item[data-page="reports"]');
assert(doc.querySelector('#reportSearch'),'V4 report search box present');
const repOpts=doc.querySelectorAll('#cfgStudent option').length;
setVal('#reportSearch','CTB');
assert(doc.querySelectorAll('#cfgStudent option').length<repOpts&&doc.querySelectorAll('#cfgStudent option').length>0,'V4 report select filtered by project');
setVal('#reportSearch','');
assert(doc.querySelectorAll('#cfgStudent option').length===repOpts,'V4 report filter resets');
/* 近期任务：任务级聚合五列（V5.1 口径） */
click('#nav .nav-item[data-page="events"]');
click('#taskRanges button[data-taskrange="9999"]');
const evV4=txt('#content');
assert(evV4.includes('总人数')&&evV4.includes('已完成人数')&&evV4.includes('未完成人数')&&evV4.includes('未完成名单')&&evV4.includes('任务 / 项目'),'V5.1 recent tasks use 5-column task stats');
assert(doc.querySelectorAll('.rp-tbl').length===3,'V15 decode recent tasks have three groups (基础服务 hidden)');
assert(!txt('.recent-card').includes('基础服务'),'V15 decode view no longer shows 基础服务');
assert(doc.querySelectorAll('.rp-tbl .rp-num').length>0,'V5.1 total/done/undone counts rendered');
assert(doc.querySelector('.rp-tbl [data-viewagg]'),'V5.1 follow-up aggregate rows have name-list button');
assert(!doc.querySelector('.rp-tbl .rp-pending'),'V5.1 recent tasks no longer spread pending student names');
console.log('✓ V4 dashboard counts + dual search + task-based recent stats');

/* 13. V5 九项改造 */
const css5=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(W.eval('typeof compareStudents==="function" && typeof managerStats==="function"'),'V5 sort + manager stats helpers exist');
/* ① 看板：去学管列、排序、学管服务数据面板 + 导出 */
click('#nav .nav-item[data-page="dashboard"]');
assert(!doc.querySelector('#dashTableWrap'),'V23 dashboard roster table removed (V5 manager-column assertion retired)');
assert(doc.querySelector('.mgr-card'),'V5 manager service panel exists');
const mgrHead=txt('.mgr-card thead');
assert(mgrHead.includes('当前服务人数')&&mgrHead.includes('当月新签学生数')&&mgrHead.includes('当月结项学生数'),'V5 panel has 3 metrics');
assert(doc.querySelectorAll('.mgr-card [data-exportmgr]').length>=2,'V5 per-manager + all export buttons');
click('.mgr-card [data-exportmgr="__all__"]');
assert(txt('#toast').includes('已导出'),'V5 manager roster export works');
/* ② 跟进任务栏加宽 */
assert(/\.g21\{grid-template-columns:1\.35fr 1fr\}/.test(css5),'V5 follow-up column widened');
/* ⑤⑥ 学生档案：状态筛选、排序、服务状态列 */
click('#nav .nav-item[data-page="students"]');
const clsTitles=[...doc.querySelectorAll('#stuBody .stu-cls')].map(e=>e.getAttribute('title')||'');
assert(clsTitles.length>1&&clsTitles.every((v,i)=>i===0||clsTitles[i-1].localeCompare(v,'zh-CN')<=0),'V5 roster sorted by class first');
assert(doc.querySelectorAll('#statusFilter button').length===6,'V5 status filter all + 5 statuses');
const allRows5=doc.querySelectorAll('#stuBody tr').length;
click('#statusFilter button[data-s="正常结项"]');
const stCells=[...doc.querySelectorAll('#stuBody tr')].map(r=>r.children[8].textContent.trim());
assert(stCells.length>0&&stCells.length<=allRows5&&stCells.every(v=>v==='正常结项'),'V5 status filter shows only matching students');
click('#statusFilter button[data-s="all"]');
/* ③ 档案信息头新字段 */
click('#stuBody tr');
const arc5=txt('#modalBody');
assert(arc5.includes('导师')&&arc5.includes('考期')&&arc5.includes('服务状态')&&arc5.includes('开课通知'),'V5 archive has mentor / exam date / service status / notice');
assert(doc.querySelector('[data-sa-field="serviceStatus"]'),'V5 service status editable in archive');
/* ④ 课消：按课表自动匹配 + 确认 + 二次修改 */
click('[data-satab="consume"]');
const cs5=txt('#saContent');
assert(cs5.includes('待确认消课')&&cs5.includes('按课表自动匹配导师与课时')&&cs5.includes('确认消课'),'V5 consume auto-match panel');
assert(cs5.includes('手动登记课消'),'V5 manual consume entry preserved');
const csBefore=doc.querySelectorAll('#saContent .sa-table tbody tr').length;
assert(doc.querySelector('[data-sa-confirm]'),'V5 confirm-consume button present');
click('[data-sa-confirm]');
assert(doc.querySelectorAll('#saContent .sa-table tbody tr').length===csBefore+1,'V5 confirm creates consume record');
assert(txt('#saContent').includes('课表自动匹配'),'V5 record marks auto-matched source');
assert(doc.querySelector('[data-sa-edit^="consume"]'),'V5 consume record can be edited again');
click('[data-sa-edit^="consume"]');
assert(doc.querySelector('[data-saf="teacher"]')&&doc.querySelector('[data-saf="lessons"]'),'V5 consume edit form exposes mentor + hours');
setVal('[data-saf="lessons"]','3');
const c5b=doc.querySelectorAll('#modalFoot button'); c5b[c5b.length-1].click();
assert(txt('#saContent').includes('3 课时'),'V5 consume manual second edit saved');
/* ⑦ 作业 / 附件上传入口 */
click('[data-satab="homework"]');
assert(doc.querySelector('[data-sa-new="homework"]'),'V5 homework add entry present');
click('[data-sa-new="homework"]');
const up1=doc.querySelector('#saUploadFile');
assert(up1&&up1.type==='file','V5 homework form has real file upload input');
doc.querySelectorAll('#modalFoot button')[0].click();
click('#stuBody tr');
click('[data-satab="files"]');
assert(doc.querySelector('[data-sa-new="file"]'),'V5 attachment add entry present');
click('[data-sa-new="file"]');
assert(doc.querySelector('#saUploadFile')&&doc.querySelector('#saUploadFile').type==='file','V5 attachment form has real file upload input');
doc.querySelectorAll('#modalFoot button')[0].click();
click('#modalClose');
/* ⑧ 节点时间线：日期紧跟节点名、任务内联（V15 已移入备忘录的任务配置区） */
click('#nav .nav-item[data-page="events"]');
click('#eventViewTabs [data-eview="memo"]');
assert(doc.querySelector('.ev2-node-line .ev2-node-date')&&doc.querySelector('.ev2-node-tasks'),'V5 timeline date + linked tasks inline per node');
assert(/\.ev2-node-date\{margin-left:0/.test(css5),'V5 timeline date no longer pushed to far edge');
/* ⑨ 导出下拉选择任务 */
click('#eventViewTabs [data-eview="decode"]');
const sel5=doc.querySelector('#exportTaskSelect');
assert(sel5&&sel5.querySelectorAll('option').length>1,'V5 export dropdown lists individual tasks');
sel5.value=sel5.querySelectorAll('option')[1].value;
click('#btnExportUnfinished');
assert(txt('#toast').includes('已导出')&&txt('#toast').includes('（'),'V5 export by selected task works');
console.log('✓ V5 all nine changes');

/* 14. V5.1 三项改造：近期任务聚合 / 服务数据居中 / 课时统计 */
const css51=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(/\.mgr-card \.tbl th,\.mgr-card \.tbl td\{text-align:center\}/.test(css51),'V5.1 manager service panel centered');
/* ① 近期任务：任务级聚合，名单点击后才展开到学生 */
click('#nav .nav-item[data-page="events"]');
click('#taskRanges button[data-taskrange="9999"]');
const r51=txt('.recent-card');
assert(r51.includes('总人数')&&r51.includes('查看未完成名单'),'V5.1 task rows use total/done/undone wording');
assert(!r51.includes('基础服务'),'V15 decode recent tasks exclude 基础服务 aggregates');
assert(W.eval('followAggregates(allModuleTasks()).some(function(a){return a.kind==="报名跟进"})'),'V15 race aggregate data exists');
W.eval('openAggregateNames("报名跟进")');
assert(txt('#modalTitle').includes('待完成名单')&&doc.querySelectorAll('#modalBody .list-row').length>0,'V5.1 aggregate name list opens with students');
assert(doc.querySelector('#modalBody [data-aggdone]'),'V5.1 aggregate list can mark students done');
click('#modalClose');
/* 学生粒度任务仍在学生档案表格（V23：总览看板改为赛事节点） */
click('#nav .nav-item[data-page="students"]');
assert(doc.querySelector('#stuBody .recent-task')&&txt('#stuBody').length>0,'V5.1 roster keeps student-level recent task column');
/* ④ 课时统计面板（V5.2 起迁到工作区独立板块） */
click('#nav .nav-item[data-page="dashboard"]');
assert(!doc.querySelector('#content .hours-card'),'V5.2 hours panel no longer on dashboard');
click('#nav .nav-item[data-page="hours"]');
assert(txt('#pageTitle')==='课时统计'&&txt('#content').includes('课时统计')&&doc.querySelector('.hours-card'),'V5.1/V5.2 hours panel lives in its own workspace page');
assert(doc.querySelectorAll('#hoursDim button').length===2&&doc.querySelector('#hoursCompFilter')&&doc.querySelector('#hoursQ')&&doc.querySelector('#btnExportHours')&&doc.querySelector('#btnExportHoursAll'),'V7 hours panel has search / dimension / competition filter / dual exports');
assert(txt('.hrs-sum-tbl thead').includes('导师')&&txt('.hrs-sum-tbl thead').includes('本月总共课消'),'V7 mentor summary shows monthly total consumption');
assert(txt('.hrs-sum-tbl tfoot').includes('去重后合计'),'V7 summary footer has 去重后合计');
const detailHead=txt('.hrs-detail-tbl thead');
assert(['竞赛名称','上课时间','课时','出勤学生数','课节名称','导师','班级'].every(h=>detailHead.includes(h)),'V7 detail matches Excel 7-column layout');
assert(doc.querySelectorAll('.hrs-comp-row').length===0,'V7 detail is flat, no per-competition group rows');
assert(txt('.hrs-detail-tbl tfoot').includes('总共')&&!txt('.hrs-detail-tbl tfoot').includes('去重后数值')&&doc.querySelector('.hrs-detail-tbl tfoot .hrs-num'),'V13 detail footer shows numeric 涉及学生数 (no 去重后数值 text)');
/* 班课去重：同一堂课多个学生只计一次课时 */
const sessN=W.eval('classSessions().length');
const merged=W.eval('classSessions().filter(o=>o.students.size>1).length');
const totalH=W.eval('classSessions().reduce((a,o)=>a+o.lessons,0)');
const perStuH=W.eval('classSessions().reduce((a,o)=>a+o.lessons*o.students.size,0)');
assert(sessN>0&&merged>0,'V7 class sessions de-duplicated (shared class has >1 attendee)');
assert(totalH>0&&totalH<perStuH,'V7 class hours not multiplied by attendee count');
/* 搜索 / 维度切换 / 竞赛筛选 / 双导出 */
setVal('#hoursQ','___no_match___');
assert(txt('#hrsDetailWrap').includes('当前筛选下暂无课消记录'),'V7 hours search filters flat detail');
setVal('#hoursQ','');
click('#hoursDim button[data-hdim="manager"]');
assert(txt('.hrs-sum-tbl thead').includes('学管')&&txt('#hrsScopeTitle').includes('学管'),'V7 switch to manager dimension');
click('#hoursDim button[data-hdim="mentor"]');
let hcf=doc.querySelector('#hoursCompFilter');
assert(hcf.querySelectorAll('option').length>1,'V7 competition filter lists competitions');
const detailRowsAll=doc.querySelectorAll('.hrs-detail-tbl tbody tr').length;
hcf.value=hcf.querySelectorAll('option')[1].value;
hcf.dispatchEvent(new window.Event('change',{bubbles:true}));
assert(doc.querySelectorAll('.hrs-detail-tbl tbody tr').length<detailRowsAll,'V7 filtering one competition narrows flat detail rows');
click('#btnExportHours');
assert(txt('#toast').includes('已导出')&&txt('#toast').includes('课时'),'V7 filtered export works');
click('#btnExportHoursAll');
assert(txt('#toast').includes('已导出'),'V7 export-all works');
hcf=doc.querySelector('#hoursCompFilter');
hcf.value='all';hcf.dispatchEvent(new window.Event('change',{bubbles:true}));
console.log('✓ V7 hours statistics rebuilt to Excel reference layout');

/* 15. V5.2 四项改造：课时统计独立板块 / 点击姓名提示 / 课消三按钮+批量 / 优惠码 */
const css52=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
/* ① 独立板块与导航 */
assert(doc.querySelector('#nav .nav-item[data-page="hours"]')&&doc.querySelector('#nav .nav-item[data-page="coupons"]'),'V5.2 two new workspace nav items');
click('#nav .nav-item[data-page="hours"]');
assert(txt('#pageTitle')==='课时统计'&&doc.querySelector('.hours-intro'),'V5.2 hours page has its own intro + full panel');
assert(!txt('#content').includes('学管服务数据'),'V5.2 hours page does not duplicate dashboard panels');
click('#nav .nav-item[data-page="dashboard"]');
assert(!doc.querySelector('.hours-card')&&doc.querySelector('.mgr-card'),'V5.2 dashboard keeps manager panel but drops hours card');
/* ② 学生档案醒目提示 */
click('#nav .nav-item[data-page="students"]');
assert(txt('.stu-click-tip').includes('点击姓名查看档案')&&doc.querySelector('.stu-click-tip .stu-tip-ico'),'V5.2 prominent click-name hint on roster');
assert(/\.stu-click-tip\{/.test(css52)&&/\.stu-tip-ico/.test(css52),'V5.2 hint has dedicated highlight style');
/* ③ 课消：V8 四种出勤状态 + 班课点名 */
click('#stuBody tr');
click('[data-satab="consume"]');
const cs52=txt('#saContent');
assert(doc.querySelectorAll('#saContent [data-sa-confirm]').length>=4,'V8 four attendance buttons per pending lesson');
assert(['正常出勤','迟到','未出勤(扣课时)','未出勤(不扣课时)'].every(l=>cs52.includes(l)),'V8 four attendance labels incl. 迟到 / 正常出勤');
assert(doc.querySelector('#saContent [data-sa-confirm$="|late"]'),'V8 迟到 attendance button exists');
assert(doc.querySelector('[data-sa-bulk]')&&cs52.includes('班课点名'),'V8 roll-call class update button');
const freeBtn=doc.querySelector('#saContent [data-sa-confirm$="|absentFree"]');
assert(freeBtn,'V5.2 no-deduct attendance button exists');
freeBtn.click();
assert(txt('#saContent').includes('未出勤(不扣课时)')&&txt('#saContent').includes('0 课时'),'V5.2 no-deduct creates a zero-hour record');
assert(!W.eval('classSessions().some(o=>o.lessons===0&&o.key.indexOf("MANUAL")===0)'),'V5.2 no-deduct record excluded from hours stats');
click('[data-sa-bulk]');
assert(txt('#modalTitle').includes('班课点名'),'V8 modal is roll-call based');
const rollHeads=doc.querySelectorAll('[data-roll-toggle]');
assert(rollHeads.length>0,'V8 modal lists class groups to expand');
assert(doc.querySelector('[data-bulk-all]'),'V8 quick all-present button present');
const beforeBulk=W.eval('pendingClassGroups().reduce((a,g)=>a+g.items.length,0)');
assert(beforeBulk>0,'V8 pending class lessons aggregated across students');
/* 点第一个班级 → 出现该班每个学生姓名 + 4 种状态 */
rollHeads[0].click();
const rollBody=txt('#modalBody');
assert(doc.querySelectorAll('[data-roll-pick]').length>0,'V8 expanding a class shows per-student status options');
assert(rollBody.includes('保存本班点名')&&rollBody.includes('逐个学生点名'),'V8 roll-call tip + save button shown');
assert(/正常出勤/.test(rollBody)&&/迟到/.test(rollBody)&&/未出勤\(扣课时\)/.test(rollBody)&&/未出勤\(不扣课时\)/.test(rollBody),'V8 four statuses available per student');
const firstPick=doc.querySelector('[data-roll-pick]');
const pickSid=firstPick.dataset.rollStu;
const lateBtn=doc.querySelector('[data-roll-pick][data-roll-stu="'+pickSid+'"][data-roll-mode="late"]');
assert(lateBtn,'V8 each student can be marked 迟到 individually');
lateBtn.click();
assert(lateBtn.classList.contains('sel'),'V8 selecting 迟到 highlights that option');
click('[data-roll-save]');
assert(doc.querySelectorAll('#modalBody [data-roll-toggle]').length<rollHeads.length,'V8 saving roll-call removes that class from pending list');
click('[data-bulk-all]');
assert(W.eval('pendingClassGroups().reduce((a,g)=>a+g.items.length,0)')===0,'V8 all-present quick update clears remaining pending lessons');
click('#modalClose');
/* ④ 优惠码管理 */
click('#nav .nav-item[data-page="coupons"]');
assert(txt('#pageTitle')==='优惠码管理'&&doc.querySelector('.cp-card'),'V5.2 coupon management page renders');
assert(doc.querySelectorAll('.cp-kpi').length===4&&doc.querySelectorAll('.cp-tbl tbody tr').length>0,'V5.2 coupon KPIs + seeded code rows');
assert(doc.querySelector('#btnCpImport')&&doc.querySelector('#btnCpAdd')&&doc.querySelector('#btnCpExport'),'V5.2 import / add / export entries');
assert(doc.querySelector('.cp-summary .cp-chip'),'V5.2 per-competition coupon summary');
click('#btnCpImport');
assert(doc.querySelector('#cpImportText')&&doc.querySelector('#cpImportFile'),'V5.2 import modal has table textarea + CSV file input');
const n0=doc.querySelectorAll('.cp-tbl tbody tr').length;
doc.querySelector('#cpImportText').value='竞赛名称\t优惠码\t赛季\nNEC\tNEC-TEST-001\t2026 赛季\nBPA\tBPA-TEST-002\t2026 赛季\n物理碗\tPW-TEST-001\t2026 赛季';
doc.querySelectorAll('#modalFoot button')[1].click();
assert(doc.querySelectorAll('.cp-tbl tbody tr').length===n0+2,'V7 import accepts NEC/BPA/SIC only and skips other competitions');
click('[data-cp-use]');
assert(doc.querySelector('#cpFUsedBy')&&doc.querySelector('#cpShotFile')&&doc.querySelector('#cpFPayTime'),'V5.2 use form has user / receipt screenshot / transfer time');
setVal('#cpFUsedBy','测试同学');
doc.querySelector('#cpFPayTime').value='2026-11-24T15:30';
doc.querySelectorAll('#modalFoot button')[1].click();
assert(txt('#content').includes('测试同学'),'V5.2 use registration saved and shown in table');
setVal('#cpSearch','测试同学');
assert(doc.querySelectorAll('.cp-tbl tbody tr').length===1,'V5.2 coupon search filters rows');
click('#btnCpExport');
assert(txt('#toast').includes('已导出'),'V5.2 coupon CSV export works');
setVal('#cpSearch','');
console.log('✓ V5.2 hours page + click hint + attendance modes/bulk + coupon management');

/* 16. V6：评级通知 + 降星审批流 + 内部管理分组（质检 / 学管绩效） */
const css6=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
/* ① 分组标题与工作区 / 配置同级 */
const groups6=Array.from(doc.querySelectorAll('#nav .nav-group')).map(g=>g.textContent.trim());
assert(groups6.includes('工作区')&&groups6.includes('内部管理')&&groups6.includes('配置'),'V6 内部管理 nav-group same level as workspace/config');
assert(doc.querySelector('#nav .nav-item[data-page="internal"]')&&doc.querySelector('#nav .nav-item[data-page="qa"]')&&doc.querySelector('#nav .nav-item[data-page="performance"]'),'V6 three internal management nav items');
assert(/\.im-card\{/.test(css6)&&/\.dm-row\{/.test(css6),'V6 dedicated styles exist');
/* ② 评级通知 + 评级依据 */
click('#nav .nav-item[data-page="rating"]');
assert(doc.querySelector('#navRatingCount')&&+txt('#navRatingCount')>0,'V6 rating nav badge reminds manager of pending notices/demotions');
assert(doc.querySelector('.rn-card')&&txt('.rn-card').includes('评级通知'),'V6 rating notice section on rating page');
assert(txt('.rn-card').includes('评级依据')&&doc.querySelectorAll('.rn-tbl tbody tr').length>0,'V6 rating notice rows + basis column');
assert(doc.querySelector('#noticeFilter [data-nf="unread"]'),'V6 unread notice filter');
click('.rn-tbl [data-rn-detail]');
assert(txt('#modalTitle').includes('评级依据')&&txt('#modalBody').includes('总分')&&txt('#modalBody').includes('缺勤')&&txt('#modalBody').includes('作业完成')&&txt('#modalBody').includes('系统评级依据'),'V18 rating basis modal shows 总分 + count-based metrics + reason');
click('#modalClose');
const rnId6=doc.querySelector('[data-rn-read]')?.dataset.rnRead;
assert(rnId6,'V6 unread notice has mark-read button');
click('[data-rn-read]');
assert(W.eval('findNotice('+JSON.stringify(rnId6)+').read')===true,'V6 mark notice read persisted');
/* ③ 降星审批：触发不直接降星 + 五步流转（含执行期学管反馈） */
assert(doc.querySelector('.dm-card')&&txt('.dm-card').includes('降星审批'),'V6 demotion approval section');
assert(txt('.dm-flow').includes('学管学习管理计划')&&txt('.dm-flow').includes('主管确认执行动作')&&txt('.dm-flow').includes('执行期到·学管写反馈')&&txt('.dm-flow').includes('主管确认是否降星'),'V10 five-step approval flow labels');
assert(!txt('.dm-row').includes('系统判定由'),'V10 verbose system verdict text removed from demotion cards');
const dm1=W.eval('findDm("DM-SEED-1")');
assert(dm1&&dm1.status==='plan','V6 seeded demotion ticket at plan stage');
const starBefore6=W.eval('perfStudentRows("all","").find(s=>s.id==='+JSON.stringify(dm1.studentId)+')?.star');
assert(starBefore6===dm1.fromStar,'V6 demotion trigger does NOT downgrade star directly');
/* 学管写计划 + 执行时效 */
click('#starRole [data-role="manager"]');
const planBtn6=doc.querySelector('[data-dm-plan="'+dm1.id+'"]');
assert(planBtn6,'V6 manager can write learning management plan');
planBtn6.click();
assert(doc.querySelector('#dmPlanContent')&&doc.querySelector('#dmPlanDays'),'V6 plan form has content + execution deadline');
doc.querySelector('#dmPlanContent').value='测试：本周补交作业并安排一次学情沟通';
doc.querySelector('#dmPlanDays').value='14';
doc.querySelectorAll('#modalFoot button')[1].click();
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').status')==='review','V6 plan submitted -> supervisor review');
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').plan.days')===14,'V6 execution deadline saved');
/* 主管确认执行动作 OK */
click('#starRole [data-role="supervisor"]');
const reviewBtn6=doc.querySelector('[data-dm-review="'+dm1.id+'"]');
assert(reviewBtn6,'V6 supervisor can confirm execution action');
reviewBtn6.click();
assert(doc.querySelector('input[name="dmOk"]')&&txt('#modalBody').includes('执行动作是否 OK'),'V6 supervisor action-confirm form');
doc.querySelectorAll('#modalFoot button')[1].click();
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').status')==='feedback','V10 action OK -> execution period, pending manager feedback');
/* 执行期到：学管写执行反馈 */
click('#starRole [data-role="manager"]');
const fbBtn6=doc.querySelector('[data-dm-feedback="'+dm1.id+'"]');
assert(fbBtn6,'V10 manager can write execution feedback');
fbBtn6.click();
assert(doc.querySelector('#dmFbNote')&&doc.querySelector('input[name="dmFb"]'),'V10 feedback form has result + note');
doc.querySelector('#dmFbNote').value='测试：作业已补齐，出勤回升至 92%，家长已同步';
doc.querySelectorAll('#modalFoot button')[1].click();
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').status')==='decide','V10 feedback submitted -> pending downgrade decision');
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').feedback.result')==='partial','V10 execution feedback recorded');
/* 主管确认是否降星 */
click('#starRole [data-role="supervisor"]');
const decideBtn6=doc.querySelector('[data-dm-decide="'+dm1.id+'"]');
assert(decideBtn6,'V6 supervisor can decide whether to downgrade');
decideBtn6.click();
assert(doc.querySelector('input[name="dmDec"]'),'V6 downgrade decision form');
const rej6=doc.querySelector('input[name="dmDec"][value="rejected"]'), appr6=doc.querySelector('input[name="dmDec"][value="approved"]');
if(rej6)rej6.checked=false; appr6.checked=true;
doc.querySelectorAll('#modalFoot button')[1].click();
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').status')==='done','V6 decision closes ticket');
assert(W.eval('findDm('+JSON.stringify(dm1.id)+').decision.result')==='approved','V6 approved result recorded');
const starAfter6=W.eval('perfStudentRows("all","").find(s=>s.id==='+JSON.stringify(dm1.studentId)+')?.star');
assert(starAfter6===dm1.toStar,'V6 star downgraded only after supervisor approval');
/* ④ 内部管理：质检板块 */
click('#nav .nav-item[data-page="internal"]');
assert(txt('#pageTitle')==='内部管理'&&doc.querySelector('.qa-card')&&doc.querySelector('.pf-card'),'V6 internal overview has QA + performance sections');
click('#nav .nav-item[data-page="qa"]');
assert(txt('#pageTitle')==='质检'&&doc.querySelector('.qa-card')&&!doc.querySelector('.pf-card'),'V6 QA page shows only QA section');
assert(txt('.qa-card').includes('超时次数')&&txt('.qa-card').includes('超时天数')&&txt('.qa-card').includes('完成超时'),'V6 QA summary + detail columns');
assert(W.eval('qaRows().length')>0,'V6 overtime rows computed');
const qaMgrSel6=doc.querySelector('#qaMgrFilter');
assert(qaMgrSel6.querySelectorAll('option').length>1,'V6 QA manager filter');
const mgr6=qaMgrSel6.querySelectorAll('option')[1].value;
qaMgrSel6.value=mgr6;qaMgrSel6.dispatchEvent(new window.Event('change',{bubbles:true}));
assert(doc.querySelector('#qaMgrFilter').value===mgr6,'V6 QA manager filter applied');
setVal('#qaSearch','___no_match___');
assert(txt('#qaDetailWrap').includes('暂无超时记录'),'V6 QA search filters detail');
setVal('#qaSearch','');
click('#btnExportQA');
assert(txt('#toast').includes('已导出'),'V6 QA CSV export works');
/* ⑤ 内部管理：学管绩效板块 */
click('#nav .nav-item[data-page="performance"]');
assert(txt('#pageTitle')==='学管绩效'&&doc.querySelector('.pf-card')&&!doc.querySelector('.qa-card'),'V6 performance page shows only performance section');
const pfTxt6=txt('.pf-card');
assert(pfTxt6.includes('本月课消明细')&&pfTxt6.includes('服务学生明细'),'V6 performance has consume + service sections');
assert(pfTxt6.includes('本月在服务人数')&&pfTxt6.includes('本月新签人数')&&pfTxt6.includes('本月结项人数'),'V6 service student 4-column stats');
assert(pfTxt6.includes('竞赛名称')&&pfTxt6.includes('出勤学生数')&&pfTxt6.includes('课节名称'),'V6 consume detail columns');
assert(W.eval('perfProgramRows("all").length')>0,'V6 per-program stats computed');
assert(doc.querySelector('.pf-card .im-tbl tfoot'),'V6 total row');
click('#btnExportPerf');
assert(txt('#toast').includes('已导出'),'V6 performance CSV export works');
click('[data-pfprog][data-pfkind="all"]');
assert(txt('#modalTitle').includes('名单'),'V6 clicking program opens student roster');
click('#modalClose');
const pfSel6=doc.querySelector('#perfMgrFilter');
const pm6=pfSel6.querySelectorAll('option')[1].value;
pfSel6.value=pm6;pfSel6.dispatchEvent(new window.Event('change',{bubbles:true}));
assert(doc.querySelector('#perfMgrFilter').value===pm6,'V6 performance manager filter keeps selection');
console.log('✓ V6 rating notices + demotion approval flow + internal management (QA + performance)');

/* 17. V7 七项改造：优惠码范围 / 课时版式 / 星级管理 / 内部管理 / 表格居中 / 沟通记忆 / 结项报告 */
const css7=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
let lastDownload7='';
const OrigBlob7=window.Blob;
window.Blob=function(parts,opts){ lastDownload7=String((parts||[]).join('')); return new OrigBlob7(parts,opts); };
/* ① 优惠码只属于 NEC / BPA / SIC */
click('#nav .nav-item[data-page="coupons"]');
assert(txt('#content').includes('NEC / BPA / SIC'),'V7 coupon page states NEC/BPA/SIC scope');
assert(Array.from(doc.querySelectorAll('.cp-summary .cp-chip')).length===3,'V7 coupon summary has exactly three competition chips');
click('#btnCpAdd');
const cpSel7=doc.querySelector('#cpFProgram');
assert(cpSel7&&cpSel7.tagName==='SELECT'&&Array.from(cpSel7.options).map(o=>o.value).join(',')==='NEC,BPA,SIC','V7 coupon editor uses fixed 3-competition select');
click('#modalClose');
/* ② 课时统计：顶部搜索 + 双导出 + 7 列平铺明细 */
click('#nav .nav-item[data-page="hours"]');
assert(doc.querySelector('.hrs-toolbar')&&doc.querySelector('#hoursQ')&&doc.querySelector('#btnExportHoursAll')&&doc.querySelector('#btnExportHours'),'V7 hours toolbar has search + dual exports');
assert(/\.hrs-toolbar\{/.test(css7),'V7 hours toolbar style exists');
/* ③ 星级管理：改名 + 只两模块 + 降星条件明细 */
click('#nav .nav-item[data-page="rating"]');
assert(txt('#pageTitle')==='星级管理'&&txt('#content').includes('星级管理'),'V7 rating page title renamed');
assert(doc.querySelector('.rn-card')&&doc.querySelector('.dm-card')&&!doc.querySelector('#ratingStudent')&&!doc.querySelector('#autoMetrics'),'V7 only notice + demotion modules');
assert(txt('.dm-card').includes('该学生触及降星条件'),'V7 demotion lists explicit hit conditions');
assert(/累计缺勤|作业未按时提交|连续缺课|出勤率偏低/.test(txt('.dm-card')),'V7 demotion hits quantify absences / homework misses');
assert(/\.dm-hits\{/.test(css7),'V7 demotion hits style exists');
/* ④ 内部管理板块保留（质检 + 学管绩效） */
assert(doc.querySelector('#nav .nav-item[data-page="internal"]')&&doc.querySelector('#nav .nav-item[data-page="qa"]')&&doc.querySelector('#nav .nav-item[data-page="performance"]'),'V7 internal / QA / performance nav all kept');
click('#nav .nav-item[data-page="internal"]');
assert(doc.querySelector('.qa-card')&&doc.querySelector('.pf-card'),'V7 internal overview keeps QA + performance sections');
/* ⑤ 赛事任务 / 学习动态管理任务表格居中 */
assert(/\.ev2-lower \.tbl th,\.ev2-lower \.tbl td\{text-align:center\}/.test(css7),'V7 race task completion table centered');
assert(/\.recent-card \.rp-tbl th,\.recent-card \.rp-tbl td\{text-align:center\}/.test(css7)&&/\.recent-card \.rp-tbl \.rp-main\{text-align:center\}/.test(css7),'V7 recent task groups (赛事任务 / 学习动态管理任务) centered');
/* ⑥ 沟通类型填写记忆 */
click('#nav .nav-item[data-page="students"]');
click('#stuBody tr');
click('[data-satab="comm"]');
click('[data-sa-new="comm"]');
const ctInput7=doc.querySelector('[data-saf="t"]');
const mem07=doc.querySelector('#saCommTypes option')?.value;
assert(ctInput7&&mem07&&ctInput7.value===mem07,'V7 new comm form pre-fills remembered type');
assert(doc.querySelector('#saCommTypes')&&doc.querySelector('.sa-comm-memory'),'V7 comm type datalist + memory hint');
setVal('[data-saf="t"]','阶段学情反馈');
setVal('[data-saf="c"]','测试沟通内容');
const saveBtn7=Array.from(doc.querySelectorAll('#modalFoot button')).find(b=>b.textContent.includes('保存'));
assert(saveBtn7,'V7 comm save button present');
saveBtn7.click();
click('[data-sa-new="comm"]');
assert(doc.querySelector('[data-saf="t"]').value==='阶段学情反馈','V7 next new comm reuses remembered type');
assert(doc.querySelector('#saCommTypes option').value==='阶段学情反馈','V7 memory list reordered with latest type first');
click('#modalClose');
/* ⑦ 一键下载结项报告（含附件） */
click('#stuBody tr');
const foot7=Array.from(doc.querySelectorAll('#modalFoot button')).map(b=>b.textContent);
assert(foot7.some(t=>t.includes('结项报告')&&t.includes('附件')),'V7 archive has one-click final report button (with attachments)');
doc.querySelectorAll('#modalFoot button')[0].click();
assert(txt('#toast').includes('结项报告已下载'),'V7 final report download triggers');
assert(lastDownload7.includes('学生结项报告')&&lastDownload7.includes('附件清单')&&lastDownload7.includes('沟通记录')&&lastDownload7.includes('成绩记录')&&lastDownload7.includes('课消明细'),'V7 final report covers archive sections + attachment list');
click('#modalClose');
console.log('✓ V7 coupons / hours layout / star mgmt / internal / centering / comm memory / final report');

/* 18. V9：9 类任务按业务归属分三模块 + 学生档案任务清单 */
const css9=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
const V9_ALL=['报名跟进','准考证下载','考前提醒','作品提交','每周错题归因更新','连续缺勤补课方案','模考下滑三方沟通','课前提醒','课后反馈'];
/* ① 数据：9 类都按学生生成待办 */
assert(W.eval('followUpItems().length')>=100,'V9 nine task types generate per-student todos');
assert(W.eval('followUpItems().filter(function(x){return x.type==="准考证下载"}).length')>0,'V9 准考证下载 generated');
assert(W.eval('followUpItems().filter(function(x){return x.type==="连续缺勤补课方案"}).length')>0,'V9 连续缺勤补课方案 generated');
assert(W.eval('followUpItems().filter(function(x){return x.type==="模考下滑三方沟通"}).length')>0,'V9 模考下滑三方沟通 generated');
assert(W.eval('followAggregates(allModuleTasks()).length')===9,'V9 nine aggregate rows');
assert(W.eval('allModuleTasks().filter(function(t){return t.module==="race"}).length')>0,'V9 race module receives standard tasks');
/* ② 三模块各自显示归属任务 */
click('#nav .nav-item[data-page="events"]');
click('[data-module="race"]');
const raceCards9=Array.from(doc.querySelectorAll('.bs-card')).map(c=>c.textContent).join('');
assert(V9_ALL.slice(0,4).every(t=>raceCards9.includes(t)),'V9 race tab lists 报名跟进 / 准考证下载 / 考前提醒 / 作品提交');
assert(!raceCards9.includes('课前提醒')&&!raceCards9.includes('课后反馈'),'V9 race tab does not show basic service types');
assert(doc.querySelectorAll('.bs-card').length===4&&txt('#content').includes('赛事服务任务'),'V9 race tab has four stat cards + panel');
click('[data-module="dynamic"]');
const dynCards9=Array.from(doc.querySelectorAll('.bs-card')).map(c=>c.textContent).join('');
assert(V9_ALL.slice(4,7).every(t=>dynCards9.includes(t)),'V9 dynamic tab lists 每周错题归因更新 / 连续缺勤补课方案 / 模考下滑三方沟通');
assert(doc.querySelectorAll('.bs-card').length===3&&txt('#content').includes('动态管理待办'),'V9 dynamic tab has three stat cards + panel');
click('[data-module="basic"]');
const basicCards9=Array.from(doc.querySelectorAll('.bs-card')).map(c=>c.textContent).join('');
assert(basicCards9.includes('课前提醒')&&basicCards9.includes('课后反馈')&&doc.querySelectorAll('.bs-card').length===2,'V9 basic tab has exactly two stat cards');
/* ③ 新增任务编辑器按模块过滤类型 */
[['race',4],['dynamic',3],['basic',2]].forEach(function(pair){
  click('[data-module="'+pair[0]+'"]');
  click('#btnAddFollow');
  assert(doc.querySelectorAll('#feType option').length===pair[1],'V9 '+pair[0]+' editor offers '+pair[1]+' types');
  click('#modalClose');
});
/* ④ 近期任务三分组（V15 赛事解读隐藏基础服务）+ 聚合行留在动态管理 */
click('#eventViewTabs [data-eview="decode"]');
assert(doc.querySelectorAll('.rp-tbl').length===3,'V15 decode recent tasks have three module groups');
assert(doc.querySelectorAll('.rp-tbl [data-viewagg]').length>=3,'V15 aggregate rows remain in dynamic management');
/* ⑤ 学生档案：问卷 → 任务清单 */
click('#nav .nav-item[data-page="students"]');
click('#stuBody tr');
const tabs9=Array.from(doc.querySelectorAll('#saTabs button')).map(b=>b.textContent.trim());
assert(tabs9.includes('任务清单')&&!tabs9.includes('问卷'),'V9 archive tab renamed 问卷 → 任务清单');
click('[data-satab="tasks"]');
const stk9=txt('#saContent');
assert(doc.querySelectorAll('.stk-row').length>0,'V9 task list shows pending rows');
assert(stk9.includes('待完成')&&stk9.includes('已完成')&&stk9.includes('已逾期'),'V9 task list has three counters');
assert(doc.querySelector('.stk-mod'),'V9 task rows tagged with module label');
const done9=doc.querySelector('[data-satask-done]');
assert(done9,'V9 each pending row can be marked done');
const before9=doc.querySelectorAll('.stk-row').length;
done9.click();
assert(doc.querySelectorAll('.stk-row').length===before9-1,'V9 marking done removes row from pending list');
/* ⑥ 结项报告第十章同步改为待完成清单 */
click('#modalClose');
click('#stuBody tr');
doc.querySelectorAll('#modalFoot button')[0].click();
assert(lastDownload7.includes('十、学生待完成清单')&&!lastDownload7.includes('十、问卷记录'),'V9 final report chapter 10 is student pending tasks');
assert(lastDownload7.includes('任务模块')&&lastDownload7.includes('执行说明'),'V9 report task table has module / type / instruction columns');
click('#modalClose');
/* ⑦ 样式 */
assert(/\.stk-row\{/.test(css9)&&/\.fu-race\{/.test(css9),'V9 task-list + module tag styles exist');
console.log('✓ V9 nine task types across three modules + student task list');

const getState11 = () => JSON.parse(W.localStorage.getItem('lms_workbench_v3')||'{}');
/* 19. V11：赛事解读（官网/规则/话术）+ 任务发布（四类型 + DDL + 四种同步范围） */
click('#nav .nav-item[data-page="events"]');
if(doc.querySelector('#eventViewTabs [data-eview="decode"]:not(.active)'))click('#eventViewTabs [data-eview="decode"]');
const css11=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
/* ① 赛事解读：默认带话术，按类型分组 */
assert(txt('#content').includes('沟通话术')&&doc.querySelectorAll('.scr-card').length>0,'V11 decode view lists scripts by type');
assert(doc.querySelectorAll('[data-scripttype]').length>=2,'V11 multiple script types shown');
const scriptBefore11=doc.querySelectorAll('.scr-card').length;
click('#btnAddScript');
setVal('#scType','续费引导'); setVal('#scTitle','V11测试话术'); setVal('#scContent','这是测试话术内容');
doc.querySelectorAll('#modalFoot button')[1].click();
assert(txt('#content').includes('V11测试话术'),'V11 new script added');
assert(txt('#content').includes('V11测试话术'),'V11 new script rendered');
/* 编辑官网与规则 */
click('#btnCompInfo');
setVal('#ciWebsite','https://example.org/amc'); setVal('#ciRules','V11 测试规则：75分钟25题');
doc.querySelectorAll('#modalFoot button')[1].click();
assert(txt('#content').includes('https://example.org/amc')&&txt('#content').includes('V11 测试规则'),'V11 website + rules saved');
/* ② 任务发布：四种类型齐全、DDL 必填 */
click('#eventViewTabs [data-eview="publish"]');
const pubTypes11=Array.from(doc.querySelectorAll('#pubType option')).map(o=>o.value);
assert(['race','basic','dynamic','renew'].every(k=>pubTypes11.includes(k)),'V11 four publish task types selectable');
const scopes11=Array.from(doc.querySelectorAll('input[name="pubScope"]')).map(r=>r.value);
assert(['all','program','class','student'].every(k=>scopes11.includes(k)),'V11 four sync scopes selectable');
/* ③ 全部学生发布 */
const allCount11=getState11().students.length;
setVal('#pubTitle','V11全部学生任务');
doc.querySelectorAll('#modalFoot button').length; // noop
const pbAll=doc.querySelector('#btnPublish'); pbAll.click();
assert(getState11().publishedTasks.filter(p=>p.title==='V11全部学生任务').length===1,'V11 publish to all students');
assert(getState11().publishedTasks.find(p=>p.title==='V11全部学生任务').sids.length===allCount11,'V11 all students targeted');
assert(txt('#content').includes('V11全部学生任务'),'V11 published task listed');
/* ④ 项目范围发布 */
click('#eventViewTabs [data-eview="publish"]');
setVal('#pubTitle','V11项目任务');
const progSel=doc.querySelector('input[name="pubScope"][value="program"]'); progSel.checked=true; progSel.dispatchEvent(new window.Event('change',{bubbles:true}));
setVal('#pubProgram','AMC10');
doc.querySelector('#btnPublish').click();
const pProg=getState11().publishedTasks.find(p=>p.title==='V11项目任务');
assert(pProg&&pProg.scope==='program'&&pProg.sids.length>0,'V11 publish to program scope');
assert(pProg.sids.every(function(id){var st=getState11().students.find(function(s){return s.id===id;});return st&&st.program==='AMC10';}),'V11 program scope targets matching students');
/* ⑤ 班级范围发布 */
click('#eventViewTabs [data-eview="publish"]');
setVal('#pubTitle','V11班级任务');
const clsSel=doc.querySelector('input[name="pubScope"][value="class"]'); clsSel.checked=true; clsSel.dispatchEvent(new window.Event('change',{bubbles:true}));
const className11=getState11().students[0].className;
setVal('#pubClass',className11);
doc.querySelector('#btnPublish').click();
const pCls=getState11().publishedTasks.find(p=>p.title==='V11班级任务');
assert(pCls&&pCls.scope==='class'&&pCls.sids.length>0,'V11 publish to class scope');
/* ⑥ 指定学生发布 + 完成状态走 taskProgress */
click('#eventViewTabs [data-eview="publish"]');
setVal('#pubTitle','V11指定学生任务');
const stuSel=doc.querySelector('input[name="pubScope"][value="student"]'); stuSel.checked=true; stuSel.dispatchEvent(new window.Event('change',{bubbles:true}));
const firstStu11=doc.querySelector('#pubStudents input'); firstStu11.checked=true; firstStu11.dispatchEvent(new window.Event('change',{bubbles:true}));
doc.querySelector('#btnPublish').click();
const pStu=getState11().publishedTasks.find(p=>p.title==='V11指定学生任务');
assert(pStu&&pStu.scope==='student'&&pStu.sids.length===1,'V11 publish to selected student');
/* ⑦ 发布任务进入总览跟进任务 + 近期任务 */
assert(W.eval('followUpItems().some(x=>x.published&&x.title==="V11全部学生任务")'),'V11 published task appears in dashboard follow-ups');
assert(W.eval('allModuleTasks().some(t=>t.title==="V11全部学生任务")'),'V11 published task appears in recent tasks');
/* ⑧ 编辑 / 删除 */
const editBtn11=doc.querySelector('[data-editpub]'); assert(editBtn11,'V11 edit button present');
const delBtn11=doc.querySelector('[data-delpub]'); assert(delBtn11,'V11 delete button present');
assert(/\.pub-form\{/.test(css11)&&/\.scr-grid\{/.test(css11),'V11 publish form + script styles exist');
console.log('✓ V11 decode view + task publishing with four types / DDL / four scopes');

/* 20. V12：卡片间距 / 近期任务按竞赛聚焦 / 节点增减 / 输入美化 / 档案换行 */
const css12=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
/* ① 降星审批卡片间距均匀：左右两列均用 flex gap，去掉各自 margin 堆叠 */
assert(/\.dm-main\{display:flex;flex-direction:column;[^}]*gap:/.test(css12),'V12 demotion card main uses flex gap');
assert(/\.dm-meta\{[^}]*margin-top:0/.test(css12)&&/\.dm-flow\{[^}]*margin-top:0/.test(css12),'V12 demotion card margins reset');
assert(/\.dm-side\{[^}]*justify-content:center/.test(css12),'V15 demotion side vertically centered');
/* ② 近期任务：赛事分组 = 当前竞赛的配置节点 + 发布任务，不含标准「作品提交」 */
click('#nav .nav-item[data-page="events"]');
assert(W.eval('typeof raceFocusTasks==="function"'),'V12 raceFocusTasks helper exists');
/* 选中 AMC10：赛事聚焦任务里含其配置节点，不含其它赛事节点，也不含标准任务 */
const focusC1=W.eval('raceFocusTasks(compById("C1")).map(function(t){return t.title})');
assert(focusC1.includes('考前冲刺')&&focusC1.includes('正式考试'),'V12 AMC10 focus tasks include its configured nodes');
assert(!focusC1.some(function(t){return /报名跟进|准考证下载|考前提醒|作品提交/.test(t)}),'V12 focus tasks exclude 9 standard follow-up types');
const focusC4=W.eval('raceFocusTasks(compById("C4")).map(function(t){return t.title})');
assert(focusC4.includes('案例初稿')&&focusC4.includes('区域赛')&&!focusC4.includes('考前冲刺'),'V12 switching competition switches focused nodes');
/* 发布一个 race 类型 + AMC10 项目的任务，应进入 AMC10 聚焦清单；切到 CTB 则不出现 */
click('#eventViewTabs [data-eview="publish"]');
setVal('#pubType','race');
setVal('#pubTitle','V12赛事项目任务');
const pscope12=doc.querySelector('input[name="pubScope"][value="program"]'); pscope12.checked=true; pscope12.dispatchEvent(new window.Event('change',{bubbles:true}));
setVal('#pubProgram','AMC10');
doc.querySelector('#btnPublish').click();
assert(W.eval('raceFocusTasks(compById("C1")).some(function(t){return t.title==="V12赛事项目任务"})'),'V12 published race program task appears in matching comp focus');
assert(!W.eval('raceFocusTasks(compById("C2")).some(function(t){return t.title==="V12赛事项目任务"})'),'V12 published task absent in other comp focus');
/* ③ 赛事解读节点可增减：编辑/删除按钮 + 事件委托 + 编辑弹窗含完成勾选 */
if(doc.querySelector('#eventViewTabs [data-eview="decode"]:not(.active)'))click('#eventViewTabs [data-eview="decode"]');
assert(doc.querySelector('[data-nodeedit]')&&doc.querySelector('[data-nodedel]'),'V12 node edit/delete buttons present');
click('[data-nodeedit="0"]');
assert(doc.querySelector('#neName')&&doc.querySelector('#neDone'),'V12 node editor supports name + done flag');
click('#modalClose');
/* 删除一个节点后数量减一，再撤销式恢复（直接改数据）以保证后续用例稳定 */
const nodeCntBefore12=W.eval('compById("C1").nodes.length');
click('[data-nodedel="0"]');
doc.querySelectorAll('#modalFoot button')[1].click();
assert(W.eval('compById("C1").nodes.length')===nodeCntBefore12-1,'V12 node deletion reduces node count');
W.eval('compById("C1").nodes.push({n:"临时节点",date:today(),done:false})');
/* ④ 输入美化 + 档案换行样式存在 */
assert(/input::placeholder,textarea::placeholder\{color:/.test(css12),'V12 input beautify placeholder style present');
assert(/\.sa-tl-text,\.sa-note,\.gr-hw-eval,\.sa-table td[^}]*white-space:pre-wrap/.test(css12),'V12 archive text keeps line breaks');
console.log('✓ V12 card spacing + comp-focused recent tasks + node CRUD + input beautify + archive line breaks');

/* 20. V13：填写框美化 + 人数自洽 + 课时/绩效合计 */
const css13=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
/* ① 任务标题独占一行 + 任务说明改 textarea */
click('#nav .nav-item[data-page="events"]');
const pvBtn13=doc.querySelector('[data-eview="publish"]'); if(pvBtn13)pvBtn13.click();
assert(doc.querySelector('#pubTitle')&&doc.querySelector('#pubTitle').classList.contains('form-input'),'V13 task title uses form-input');
assert(doc.querySelector('#pubNote')&&doc.querySelector('#pubNote').tagName==='TEXTAREA','V13 task note is a multiline textarea');
assert(/input:not\(\[type=checkbox\]\)/.test(css13)&&/textarea\.form-input\{min-height:76px/.test(css13),'V13 global input beautify covers no-type inputs');
/* ② compStats 人数自洽：完成+未完成=参与人数 */
const compIds13=getState11().competitions.map(function(c){return c.id;});
const cs13=W.eval('JSON.stringify('+JSON.stringify(compIds13)+'.map(function(id){var s=compStats(compById(id));return {n:s.n,done:s.done,undone:s.undone,ok:s.done+s.undone===s.n};}))');
const csArr13=JSON.parse(cs13);
assert(csArr13.every(x=>x.ok),'V13 compStats done+undone equals participant count (人数口径自洽)');
const mgmt13=txt('#content');
assert(!/去重后数值/.test(mgmt13),'V13 no stale 去重后数值 text on events page');
/* ③ 课时统计明细合计：出勤学生数为数字 */
click('#nav .nav-item[data-page="hours"]');
const footCells13=doc.querySelectorAll('.hrs-detail-tbl tfoot .hrs-num');
assert(footCells13.length>=2&&/^\d+$/.test(footCells13[footCells13.length-1].textContent.trim()),'V13 hours detail footer shows numeric 涉及学生数');
/* ④ 学管绩效 - 本月课消明细有合计行 */
click('#nav .nav-item[data-page="internal"]');
const perfSub=doc.querySelector('[data-view="performance"]')||[...doc.querySelectorAll('[data-view]')].find(b=>b.dataset.view==='performance');
if(perfSub)perfSub.click();
const pfTotal13=doc.querySelector('.pf-card .im-tbl tfoot .im-total-row, .pf-card .im-total-row');
assert(pfTotal13&&txt('.pf-card').includes('学管 - 本月课消明细'),'V13 performance consume detail has 合计 row');
console.log('✓ V13 input beautify + self-consistent headcount + hours/performance totals');

/* 20. V14.2：数据一致性 —— 课程进度以课消/课表记录为唯一数据源 */
{
  const cpOf=W.eval('courseProgress');            // 取到闭包内的函数引用
  const st=JSON.parse(W.localStorage.getItem('lms_workbench_v3')||'{}');
  // 所有学生：进度.已上 = 课表已完成课次 + 手动计入课消的记录（去重后封顶总课时）
  const okProgress=st.students.every(s=>{
    const cp=cpOf(s);
    const sched=(s.schedule||[]).filter(c=>c.status==='已完成').length;
    const manual=(s.consume||[]).filter(r=>!r.scheduleId&&r.attendance!=='未出勤(不扣课时)').length;
    return cp.done===Math.min(sched+manual,cp.total||Infinity);
  });
  assert(okProgress,'V14.2 course progress derives from actual schedule/consume records for all 20 students');
  // 邓文希：课表2次完成 => 进度 2/26（以课消记录为准，不再写死13）
  const dw=st.students.find(s=>s.name==='邓文希');
  assert(dw&&cpOf(dw).done===2&&cpOf(dw).total===26,'V14.2 邓文希 progress = 2/26 from 2 completed lessons');
  // 课消面板「已上课次」与课程进度同源
  W.eval('openStudent('+JSON.stringify(dw.id)+')');
  const conTab=[...doc.querySelectorAll('[data-satab]')].find(b=>b.dataset.satab==='consume');
  if(conTab)conTab.click();
  const metrics=txt('.sa-mini-metrics').replace(/\s+/g,' ');
  assert(metrics.includes('已上课次'),'V14.2 consume panel uses 已上课次 label');
  assert(/已上课次\s*2/.test(metrics),'V14.2 consume panel 已上课次 = 2 matches course progress');
  const dwFresh=JSON.parse(W.localStorage.getItem('lms_workbench_v3')||'{}').students.find(s=>s.id===dw.id);
  const doneIds=new Set((dwFresh.consume||[]).map(r=>r.scheduleId).filter(Boolean));
  const expectPending=(dwFresh.schedule||[]).filter(c=>c.status==='已完成'&&!doneIds.has(c.id)).length;
  assert(doc.querySelectorAll('.cs-pending-row').length===expectPending,'V14.2 pending check-in count = completed lessons minus verified');
  // 课表课次命名为连续序号，无负数
  const anySchedule=st.students[0].schedule||[];
  assert(anySchedule.every(c=>!/第\s*-/.test(c.name)),'V14.2 no negative lesson numbers in schedule names');
  console.log('✓ V14.2 data consistency: course progress from real consume records');
}

/* 21. V15：降星卡片居中 / 档案说明移除 / 总分文案 / 备忘录清单+日历 / 搜索图标不重叠 */
const css15=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(/\.search input:not\(\[type=checkbox\]\)[^{]*\{[^}]*padding-left:35px/.test(css15),'V15 search input keeps left padding for icon');
assert(/\.dm-row\{[^}]*align-items:center/.test(css15)&&/\.dm-side\{[^}]*justify-content:center/.test(css15),'V15 demotion cards vertically centered');
/* 学生档案说明文字已移除 */
click('#nav .nav-item[data-page="students"]');
assert(!txt('#content').includes('每位学生的星级')&&!txt('#content').includes('同班级 → 同竞赛'),'V15 archive intro sentence removed');
/* 评级通知文案简化 */
click('#nav .nav-item[data-page="rating"]');
assert(txt('.rn-card').includes('总分')&&!txt('.rn-card').includes('加权总分'),'V15 rating notice uses 总分');
click('.rn-tbl [data-rn-detail]');
assert(txt('#modalBody').includes('总分')&&!txt('#modalBody').includes('加权总分'),'V15 rating basis modal uses 总分');
click('#modalClose');
/* 备忘录：清单 + 日历 + 配置收纳 */
click('#nav .nav-item[data-page="events"]');
assert(doc.querySelectorAll('#eventViewTabs button').length===3&&txt('#eventViewTabs').includes('备忘录'),'V15 third memo tab exists');
click('#eventViewTabs [data-eview="memo"]');
const memoText=txt('.memo-list-card');
assert(doc.querySelectorAll('.memo-item').length>0&&memoText.includes('DDL')&&memoText.includes('上课'),'V15 memo lists lessons with class time + tasks with DDL');
assert(doc.querySelectorAll('.memo-item.lesson').length>0&&doc.querySelectorAll('.memo-item.task').length>0,'V15 memo has both lesson and task items');
assert(doc.querySelectorAll('.memo-cal-cell').length>28&&doc.querySelector('.memo-cal-grid')&&doc.querySelector('.memo-cal-nav'),'V15 memo calendar rendered');
assert(doc.querySelector('.memo-config summary')&&doc.querySelector('#moduleTabs'),'V15 task config moved into memo');
/* 备忘录交互：月份切换 / 点选某天 / 紧迫度筛选 */
const ym15=txt('.memo-cal-head b');
doc.querySelector('[data-memomonth="1"]').click();
assert(txt('.memo-cal-head b')!==ym15,'V15 calendar month navigation works');
doc.querySelector('[data-memomonth="0"]').click();
const dayCell15=doc.querySelector('.memo-cal-cell[data-memoday]');
dayCell15.click();
assert(txt('.memo-list-card').includes('已筛选'),'V15 calendar day selection filters memo');
doc.querySelector('.memo-day-chip button').click();
click('#memoFilters [data-memofilter="week"]');
assert(doc.querySelector('#memoFilters [data-memofilter="week"]').classList.contains('active'),'V15 memo urgency filter works');
click('#memoFilters [data-memofilter="all"]');
console.log('✓ V15 centered demotion cards + archive text cleanup + 总分 wording + memo list/calendar');

/* 22. V16：学管组别 / 完整年月日 / 降星审批卡片层级重做 */
const css16=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
click('#nav .nav-item[data-page="dashboard"]');
const mgrHead16=txt('.mgr-card thead');
assert(mgrHead16.includes('组别')&&mgrHead16.indexOf('组别')<mgrHead16.indexOf('学管'),'V16 group column sits before manager');
const mgrBody16=txt('.mgr-card tbody');
assert(doc.querySelectorAll('.mgr-group').length>=3&&['程程组','晓云组','聪聪组'].every(g=>mgrBody16.includes(g)),'V16 three manager groups shown');
/* 档案考期 / 开课通知显示年月日 */
click('#nav .nav-item[data-page="students"]');
click('#stuBody tr');
const fields16=[...doc.querySelectorAll('#modalBody .sa-fields > div')].map(x=>x.textContent);
const exam16=fields16.find(x=>x.includes('考期')), notice16=fields16.find(x=>x.includes('开课通知'));
assert(exam16&&/\d{4}-\d{2}-\d{2}/.test(exam16)&&notice16&&/\d{4}-\d{2}-\d{2}/.test(notice16),'V16 exam date + start notice show full year-month-day');
click('#modalClose');
/* 降星审批新视觉层级 */
click('#nav .nav-item[data-page="rating"]');
assert(doc.querySelectorAll('.dm-avatar').length>0&&doc.querySelectorAll('.dm-stu-head').length>0,'V16 demotion cards have avatar header');
assert(doc.querySelectorAll('.dm-alert.warn').length>0&&doc.querySelectorAll('.dm-alert.ok').length>0,'V16 conditional alert and execution boxes rendered');
assert(doc.querySelectorAll('.dm-hit-ico svg').length>0&&doc.querySelectorAll('.dm-step-label small').length>0,'V16 hit icons + current-step marker rendered');
assert(doc.querySelectorAll('.dm-side-head').length>0&&doc.querySelectorAll('.dm-state').length>0&&doc.querySelectorAll('.dm-action').length>0,'V16 right-side status pills + primary action');
assert(/\.dm-action\.act-green/.test(css16)&&/\.mgr-group\.g1/.test(css16),'V16 stage-action and group styles exist');
console.log('✓ V16 manager groups + full dates + demotion card visual hierarchy');

/* 23. V17：评分列(分数+星星+悬停依据) / 降星卡片删流转提示收紧留白 / 星级管理说明删除 */
click('#nav .nav-item[data-page="rating"]');
const rnHead17=txt('.rn-tbl thead');
assert(rnHead17.includes('评分')&&!rnHead17.includes('评级依据摘要'),'V17 notice table header renamed to 评分');
const score17=doc.querySelector('.rn-tbl .rn-score');
assert(score17,'V17 score cell rendered');
assert(score17.querySelector('b')&&/^\d+$/.test(score17.querySelector('b').textContent.trim()),'V17 score shows numeric total');
const star17=score17.querySelector('.rn-score-stars');
assert(star17&&star17.tagName==='BUTTON'&&star17.dataset.rnBasis,'V18 stars are the only clickable basis entry');
assert(!score17.getAttribute('title'),'V18 score number no longer triggers basis');
assert(star17.getAttribute('title')&&star17.getAttribute('title').includes('依据'),'V18 stars hint click-to-view basis');
const tip17=doc.querySelector('.rn-score-tip');
assert(tip17&&tip17.textContent.includes('评分依据')&&tip17.textContent.includes('缺勤')&&tip17.textContent.includes('已结束课节')&&tip17.textContent.includes('作业完成')&&tip17.textContent.includes('总作业次数'),'V18 tooltip lists count-based absences / lessons / homework');
assert(!txt('.rn-card').includes('评级依据摘要'),'V17 old summary wording gone');
/* 降星卡片：无流转提示文字、右侧居中收紧 */
assert(doc.querySelectorAll('.dm-ops-hint').length===0,'V17 demotion hint text removed');
assert(!fs.readFileSync(path.join(dir,'styles.css'),'utf8').includes('.dm-ops-hint'),'V17 hint CSS removed');
const css17=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(!/\.dm-ops\{[^}]*margin-top:auto/.test(css17),'V17 ops no longer pushed to bottom');
assert(/\.dm-side\{justify-content:center/.test(css17)&&/\.dm-main{justify-content:center/.test(css17),'V17 card columns vertically centered');
/* 星级管理页头说明删除 */
assert(!txt('#content').includes('聚焦评级治理'),'V17 rating page-desc removed');
console.log('✓ V17 score column with hover basis + demotion hint cleanup + page-desc removal');

/* 24. V18：依据入口只在星星；依据内容改为「缺勤次数/已结束课节」「作业完成次数/总作业次数」 */
click('#nav .nav-item[data-page="rating"]');
const starBtn18=doc.querySelector('.rn-tbl .rn-score-stars');
assert(starBtn18,'V18 star button exists in score cell');
starBtn18.click();
const body18=txt('#modalBody');
assert(txt('#modalTitle').includes('评级依据'),'V18 clicking stars opens basis modal');
assert(body18.includes('缺勤')&&body18.includes('已结束课节')&&body18.includes('作业完成')&&body18.includes('总作业次数'),'V18 basis uses count-based wording');
assert(/缺勤\s*\d+\s*次\s*\/\s*已结束课节\s*\d+/.test(body18),'V18 absence / finished-lesson counts are numeric');
assert(/作业完成\s*\d+\s*次\s*\/\s*总作业次数\s*\d+/.test(body18),'V18 homework completed / total counts are numeric');
assert(!body18.includes('出勤率')&&!body18.includes('作业按时率'),'V18 percentage-only wording removed from basis');
click('#modalClose');
const css18=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(/\.rn-score-stars\{[^}]*cursor:pointer/.test(css18),'V18 stars are clickable');
assert(/\.rn-score-stars:hover \+ \.rn-score-tip/.test(css18)&&!/\.rn-score:hover \.rn-score-tip/.test(css18),'V18 tooltip bound to stars only, not the score number');
console.log('✓ V18 star-only basis entry + count-based absence/lesson/homework wording');

/* 25. V19：删除降星审批四个统计小卡片 */
click('#nav .nav-item[data-page="rating"]');
assert(!doc.querySelector('.dm-stats'),'V19 demotion stats card block removed');
assert(!doc.querySelector('.dm-stats-note')&&!txt('.dm-card').includes('当前视角'),'V19 stats note removed');
assert(doc.querySelectorAll('.dm-list .dm-row').length>0,'V19 demotion cards still render below title');
const css19=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
const js19=fs.readFileSync(path.join(dir,'app.js'),'utf8');
assert(!/\.dm-stats\{/.test(css19)&&!/\.dm-stats-note\{/.test(css19),'V19 dead stats CSS removed');
assert(!/const cnt=k=>all\.filter/.test(js19),'V19 dead cnt helper removed');
console.log('✓ V19 demotion stats cards removed');

/* 26. V20：指标跳转 + 任务清单入口 + 报名跟进未完成名单三态切换 */
const getState20=()=>JSON.parse(W.localStorage.getItem('lms_workbench_v3'));
click('#nav .nav-item[data-page="students"]');
const jumps20=[...doc.querySelectorAll('#stuBody [data-jump]')].map(x=>x.dataset.jump);
assert(['consume','homework','schedule','tasks'].every(k=>jumps20.includes(k)),'V20 student table has four jump cells');
click('#stuBody [data-jump="consume"]');
assert(txt('#modalTitle').includes('学生档案')&&doc.querySelector('#saTabs [data-satab="consume"].active'),'V20 出勤 jumps to 课消明细 tab');
click('#modalClose');
click('#stuBody [data-jump="homework"]');
assert(doc.querySelector('#saTabs [data-satab="homework"].active'),'V20 作业按时 jumps to 作业记录 tab');
click('#modalClose');
click('#stuBody [data-jump="schedule"]');
assert(doc.querySelector('#saTabs [data-satab="schedule"].active'),'V20 课程进度 jumps to 课表 tab');
click('#modalClose');
click('#stuBody [data-jump="tasks"]');
assert(doc.querySelector('#saTabs [data-satab="tasks"].active'),'V20 最近任务 jumps to 任务清单 tab');
click('#modalClose');
click('#nav .nav-item[data-page="students"]');
assert(doc.querySelectorAll('#stuBody [data-jump]').length>=3,'V20 roster table cells jump');
click('#nav .nav-item[data-page="events"]');
const dec20=doc.querySelector('#eventViewTabs [data-eview="decode"]'); if(dec20)dec20.click();
const gm20=doc.querySelector('[data-goto-memo]');
assert(gm20,'V20 近期任务 has 任务清单 entry');
gm20.click();
assert(doc.querySelector('#eventViewTabs [data-eview="memo"].active'),'V20 任务清单 entry opens memo task list');
/* 报名跟进：未完成名单状态切换三选项 */
W.eval('openAggregateNames("报名跟进")');
const es20=doc.querySelector('#modalBody [data-editstatus]');
assert(es20,'V20 unfinished list has 切换状态 button');
assert(doc.querySelector('#modalBody [data-aggdone]'),'V20 quick mark-done preserved');
es20.click();
assert(['已完成','不报名，前端家长均已知晓','跟进中'].every(x=>txt('#modalBody').includes(x)),'V20 报名跟进 shows three options');
assert(doc.querySelector('#tsMethodInput'),'V20 报名方式 field exists');
const optDone20=[...doc.querySelectorAll('.ts-opt')].find(x=>x.textContent.includes('已完成'));
optDone20.click();
assert(doc.querySelector('#tsMethod').style.display==='block','V20 choosing 已完成 reveals 报名方式');
const save20=()=>[...doc.querySelectorAll('#modalFoot button')].find(b=>b.textContent.includes('保存状态'));
save20().click();
assert(txt('#toast').includes('请填写报名方式'),'V20 报名方式 is required');
setVal('#tsMethodInput','官网报名');
save20().click();
const k20=es20.dataset.editstatus.split('|');
const st20=getState20();
assert(st20.taskProgress[k20[0]][k20[1]]==='done','V20 已完成 marks task done');
assert(st20.taskMeta[k20[0]+'|'+k20[1]].mode==='signup_done'&&st20.taskMeta[k20[0]+'|'+k20[1]].method==='官网报名','V20 meta persists 报名方式');
/* 不报名 + 原因备注 */
click('#modalClose');
W.eval('openAggregateNames("报名跟进")');
const es20b=doc.querySelector('#modalBody [data-editstatus]');
if(es20b){
  es20b.click();
  const optNo20=[...doc.querySelectorAll('.ts-opt')].find(x=>x.textContent.includes('不报名'));
  optNo20.click();
  assert(doc.querySelector('#tsNote').style.display==='block','V20 choosing 不报名 reveals reason field');
  setVal('#tsNoteInput','时间冲突，家长已知晓');
  save20().click();
  const kb=es20b.dataset.editstatus.split('|');
  const st20b=getState20();
  assert(st20b.taskMeta[kb[0]+'|'+kb[1]].mode==='no_signup'&&st20b.taskMeta[kb[0]+'|'+kb[1]].note==='时间冲突，家长已知晓','V20 meta persists 不报名 reason');
}
click('#modalClose');
console.log('✓ V20 jump-to-panel links + task list entry + signup follow-up three-state switch');

/* ===== V21：赛事多官网网址 + 出勤/作业呈现统一入口 ===== */
click('#nav .nav-item[data-page="events"]');
const dv21=doc.querySelector('#eventViewTabs [data-eview="decode"]');
if(dv21&&!dv21.classList.contains('active'))dv21.click();
const c1chip=doc.querySelector('[data-comp="C1"]'); if(c1chip)c1chip.click();
const links21=doc.querySelectorAll('.decode-info .ci-web-link');
assert(links21.length>=2,'V21 AMC10 decode shows multiple country/region websites');
assert(txt('.decode-info').includes('中国大陆 · 阿思丹')&&txt('.decode-info').includes('美国 · MAA 官方'),'V21 website labels shown');
assert(doc.querySelector('.ci-web-count'),'V21 multi-website count badge shown');
/* 编辑弹窗：可增删多行网址 */
click('#btnCompInfo');
assert(doc.querySelectorAll('#ciWebsites [data-ciweb-row]').length>=2,'V21 editor lists each website as a row');
const rowsBefore21=doc.querySelectorAll('#ciWebsites [data-ciweb-row]').length;
click('#ciAddWebsite');
assert(doc.querySelectorAll('#ciWebsites [data-ciweb-row]').length===rowsBefore21+1,'V21 add-website appends a row');
const newRow21=doc.querySelector('#ciWebsites [data-ciweb-row]:last-child');
newRow21.querySelector('.ci-web-label').value='测试地区';
newRow21.querySelector('.ci-web-url').value='https://v21.example.org/amc';
doc.querySelectorAll('#modalFoot button')[1].click();
assert(txt('#content').includes('https://v21.example.org/amc'),'V21 newly added website saved + rendered');
click('#btnCompInfo');
const delBtn21=doc.querySelector('#ciWebsites [data-ciweb-del]'); if(delBtn21)delBtn21.click();
assert(doc.querySelectorAll('#ciWebsites [data-ciweb-row]').length===rowsBefore21,'V21 delete-website removes the row');
click('#modalClose');
/* 统一取数入口：全平台不再有写死的 s.term 次数文案 */
const app21=fs.readFileSync(path.join(dir,'app.js'),'utf8');
assert(/function attFrac\(s\)/.test(app21)&&/function hwFrac\(s\)/.test(app21),'V21 unified attFrac/hwFrac presenters exist');
assert(!/\$\{s\.term\.attDone\}\/\$\{s\.term\.attTotal\}/.test(app21)&&!/\$\{s\.term\.hwDone\}\/\$\{s\.term\.hwTotal\}/.test(app21),'V21 no hard-coded term attendance/homework wording left');
assert(/const \[ad,at\]=attPair\(s\), \[hd,ht\]=hwPair\(s\)/.test(app21),'V21 demotion hits read from unified pair helpers');
console.log('✓ V21 multi-country competition websites + unified attendance/homework data source');

/* ===== V22：出勤/作业以学生档案真实记录为准（与课程进度同源，可逐条核对） ===== */
click('#nav .nav-item[data-page="students"]');
const dash22=doc.querySelector('#stuBody tr').textContent;
assert(dash22.includes('2/24'),'V22 course progress stays 2/24 (real records)');
const gz22=getState11().students.find(x=>x.name==='高梓涵');
assert(W.eval('attPair(JSON.parse('+JSON.stringify(JSON.stringify(gz22))+')).join("/")')==='2/2','V22 attPair derives from schedule/consume real records');
assert(W.eval('attFrac(JSON.parse('+JSON.stringify(JSON.stringify(gz22))+'))')==='2/2','V22 attendance fraction rendered from real records');
assert(W.eval('hwPair(JSON.parse('+JSON.stringify(JSON.stringify(gz22))+')).join("/")')==='0/2','V22 hwPair derives from archived homework files');
const wz22=getState11().students.find(x=>x.name==='王梓涵');
assert(wz22.consume.filter(r=>/未出勤/.test(r.attendance||'')&&!/不扣课时/.test(r.attendance||'')).length===2,'V22 absent consume records seeded for consecAbsent students');
assert(W.eval('attPair(JSON.parse('+JSON.stringify(JSON.stringify(wz22))+')).join("/")')==='2/4','V22 attendance reflects seeded absent records (2/4)');
/* 星级与降星按新数据重算：缺勤学生降星工单仍在 */
const st22=getState11();
assert((st22.demotions||[]).length>=1,'V22 demotion tickets recalculated under real-record basis');
const wzEv22=W.eval('evalOf(JSON.parse('+JSON.stringify(JSON.stringify(wz22))+'))');
assert(wzEv22.suggested===1,'V22 consec-absent student downgraded to 1 star under real records');
/* 评分依据 tooltip 展示真实次数 */
click('#nav .nav-item[data-page="rating"]');
const tip22=doc.querySelector('.rn-score-tip');
if(tip22)assert(/缺勤 \d+ 次 \/ 已结束课节 \d+/.test(tip22.textContent)&&/作业完成 \d+ 次 \/ 总作业次数 \d+/.test(tip22.textContent),'V22 rating tooltip uses real-record counts');
console.log('✓ V22 attendance/homework now derive from real archive records (schedule/consume/homework)');

/* ===== V23：总览近期赛事节点 + 课表月历（全部/指定学生可搜索） ===== */
click('#nav .nav-item[data-page="dashboard"]');
assert(!doc.querySelector('#dashTableWrap'),'V23 dashboard roster table removed');
assert(!txt('#content').includes('点击行查看档案'),'V23 dashboard roster hint removed');
assert(txt('#content').includes('近期赛事节点'),'V23 upcoming competition nodes card present');
assert(doc.querySelectorAll('#dashNodeRanges button').length===4,'V23 four node ranges');
assert(txt('#dashNodeRanges').includes('1天')&&txt('#dashNodeRanges').includes('7天')&&txt('#dashNodeRanges').includes('30天'),'V23 node ranges 1/7/30');
click('#dashNodeRanges button[data-noderange="9999"]');
const nodeAll=txt('#dashNodeWrap');
click('#dashNodeRanges button[data-noderange="1"]');
const node1=txt('#dashNodeWrap');
assert(nodeAll.length>=node1.length,'V23 all range shows no fewer nodes than 1-day range');
assert(nodeAll.includes('AMC10')||nodeAll.includes('CTB')||nodeAll.includes('BPA'),'V23 node list includes competition programs');
click('#dashNodeRanges button[data-noderange="9999"]');
setVal('#dashSearch','CTB');
assert(txt('#dashNodeWrap').includes('CTB')&&!txt('#dashNodeWrap').includes('AMC10'),'V23 dashboard search filters competition nodes');
setVal('#dashSearch','');
click('#dashNodeRanges button[data-noderange="7"]');
/* 课表月历 */
click('#nav .nav-item[data-page="calendar"]');
assert(txt('#pageTitle')==='课表月历','V23 calendar page title');
assert(doc.querySelector('#calSearch')&&doc.querySelector('#calStudent')&&doc.querySelector('#calOnlyPending'),'V23 calendar search / student select / pending switch');
assert(doc.querySelectorAll('#calStudent option').length===getState11().students.length+1,'V23 student select has all students + all option');
assert(doc.querySelectorAll('#calGrid .cal-cell').length>=28,'V23 calendar grid renders month cells');
assert(doc.querySelectorAll('#calGrid .cal-chip').length>0,'V23 calendar shows lesson chips');
assert(doc.querySelector('#calSide .cal-lesson'),'V23 calendar side list shows lessons');
const calAllCnt=doc.querySelectorAll('#calSide .cal-lesson').length;
/* 指定学生 */
const firstSid=getState11().students[0].id;
const calSel=doc.querySelector('#calStudent'); calSel.value=firstSid; calSel.dispatchEvent(new window.Event('change',{bubbles:true}));
const oneNames=Array.from(doc.querySelectorAll('#calSide .cal-l-stu')).map(b=>b.textContent.trim());
assert(oneNames.length>0&&oneNames.every(n=>n===getState11().students[0].name),'V23 student select shows only that student classes');
/* 搜索框空态 */
setVal('#calSearch','zzz-no-match');
assert(txt('#calSide').includes('暂无课程'),'V23 calendar search empty state');
setVal('#calSearch','');
/* 重置 + 全部学生 */
click('[data-calreset]');
assert(doc.querySelector('#calStudent').value==='all','V23 reset restores all students');
assert(doc.querySelectorAll('#calSide .cal-lesson').length===calAllCnt,'V23 reset restores full lesson list');
/* 切月 / 点选某天 */
const monthBefore=txt('.cal-month-nav b');
click('[data-calmonth="1"]');
assert(txt('.cal-month-nav b')!==monthBefore,'V23 month navigation changes month');
click('[data-calmonth="0"]');
assert(txt('.cal-month-nav b')===monthBefore,'V23 back to this month');
const dayCell=doc.querySelector('#calGrid .cal-cell.has[data-calday]');
if(dayCell){dayCell.click();assert(doc.querySelector('[data-calclear]'),'V23 clicking a day switches side list to that day');click('[data-calclear]');}
/* 点击学生名直达档案课表 */
const stuBtn=doc.querySelector('#calSide .cal-l-stu');
if(stuBtn){stuBtn.click();assert(doc.querySelector('#saTabs [data-satab="schedule"].active'),'V23 lesson student opens archive schedule tab');click('#modalClose');}
const css23=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(/\.cal-grid\{/.test(css23)&&/\.dn-row\{/.test(css23),'V23 CSS for node list + calendar grid present');
console.log('✓ V23 upcoming competition nodes + searchable schedule calendar');

/* ===== V24（升级 V23.1）：总览近期赛事节点 = 赛事与任务里配置的「待推进」节点 ===== */
click('#nav .nav-item[data-page="dashboard"]');
setVal('#dashSearch','');
click('#dashNodeRanges button[data-noderange="9999"]');
const dn24=txt('#dashNodeWrap');
const dn24List=W.eval('dashNodeList().map(x=>({n:x.name,du:x.du,done:x.done}))');
const dn24Raw=W.eval('upcomingNodes().map(x=>({n:x.name,du:x.du,done:x.done}))');
assert(doc.querySelectorAll('#dashNodeWrap .dn-row').length>0,'V24 node list keeps upcoming nodes');
assert(dn24Raw.some(x=>x.done||x.du<0),'V24 underlying comps still contain done/past nodes (filter is meaningful)');
assert(dn24List.length>0&&dn24List.every(x=>!x.done&&x.du>=0),'V24 only pending + today/future nodes remain');
assert(!/逾期/.test(dn24),'V24 dashboard nodes no longer say 逾期');
assert(!dn24.includes('第二次模考')&&!dn24.includes('第一次模考')&&!dn24.includes('报名截止'),'V24 done milestones (incl. AMC12 第二次模考) are gone');
const dn24Kept=dn24List.filter(x=>x.du>0).map(x=>x.n);
assert(dn24Kept.length>0&&dn24Kept.slice(0,3).every(n=>dn24.includes(n)),'V24 pending future nodes are rendered');
/* 与赛事与任务同一份数据：总览每个节点都能在 competitions[].nodes 里找到同名的未完成配置 */
const dn24Same=W.eval(`(()=>{const cfg=[];visibleComps().forEach(c=>(c.nodes||[]).forEach(n=>cfg.push(c.program+'|'+n.n+'|'+n.date+'|'+!!n.done)));
return dashNodeList().every(x=>cfg.includes(x.comp.program+'|'+x.name+'|'+x.date+'|false'));})()`);
assert(dn24Same,'V24 dashboard nodes come from the same competitions[].nodes config as 赛事与任务');
assert(txt('#content').includes('与赛事与任务同步'),'V24 dashboard hint states the shared data source');
assert(txt('#dashRemindWrap').length>0,'V24 follow-up reminder panel unchanged');
/* 赛事解读 / 任务发布的节点时间线：过去日期不写「逾期」，已完成的里程碑仍按日期展示 */
click('#nav .nav-item[data-page="events"]');
click('#eventViewTabs [data-eview="decode"]');
const tl24=txt('.ev2-timeline');
assert(tl24.length>0&&/\d{1,2}\/\d{1,2}/.test(tl24),'V24 decode timeline still shows node dates');
assert(!/逾期/.test(tl24),'V24 decode timeline shows past milestone dates without 逾期');
click('#eventViewTabs [data-eview="publish"]');
assert(!/逾期/.test(txt('.ev2-timeline')),'V24 publish-view node timeline also drops 逾期 wording');
const app24=fs.readFileSync(path.join(dir,'app.js'),'utf8');
assert((app24.match(/const dateTxt=/g)||[]).length===2&&!/dateTxt=[^\n]*逾期/.test(app24),'V24 both node timeline renderers no longer emit 逾期');
console.log('✓ V24 dashboard nodes = pending comps (no 逾期, no done milestones, same source)');

/* ===== V24：课表月历班课合并显示班级名一次 / 1V1 显示学生姓名 ===== */
click('#nav .nav-item[data-page="calendar"]');
click('[data-calreset]');
const grp24=W.eval(`(()=>{const a=calDisplayLessons().filter(l=>l.isGroup);const seen=new Set();let dup=0;
a.forEach(l=>{const k=l.date+'|'+l.time+'|'+l.className;if(seen.has(k))dup++;seen.add(k)});
return {n:a.length,dup,allClass:a.every(l=>l.label===l.className),sizes:a.map(l=>l.memberCount)};})()`);
assert(grp24.n>0&&grp24.dup===0,'V24 group lessons deduped by date+time+class (shown once)');
assert(grp24.allClass,'V24 group label equals class name');
assert(grp24.sizes.some(n=>n>=3),'V24 a 3+ student class collapses into one row');
assert(doc.querySelectorAll('#calSide .cal-l-cls').length>0,'V24 calendar side shows class-name buttons');
assert(doc.querySelectorAll('#calSide .cal-l-stu').length>0,'V24 1V1 lessons still show student-name buttons');
assert(Array.from(doc.querySelectorAll('#calSide .cal-l-cls')).some(b=>/班/.test(b.textContent)),'V24 group label is a class name');
assert(doc.querySelectorAll('#calSide .cal-l-mems').length>0,'V24 group rows show headcount badge');
/* 一个 4 人班同一天只出现一次（CTB 社科3班） */
const ctb24=Array.from(doc.querySelectorAll('#calSide .cal-l-cls')).filter(b=>b.textContent.includes('CTB社科3班'));
const ctb24Dates=W.eval(`(()=>{const m={};calDisplayLessons().filter(l=>l.isGroup&&/CTB社科3班/.test(l.className)).forEach(l=>m[l.date]=(m[l.date]||0)+1);return Object.values(m);})()`);
assert(ctb24Dates.length>0&&ctb24Dates.every(n=>n===1),'V24 4-student class appears once per day');
/* 点击班级名 → 按班级筛选 */
const firstGrp=doc.querySelector('#calSide .cal-l-cls');
if(firstGrp){const cn=firstGrp.textContent.trim();firstGrp.click();
  assert(doc.querySelector('#calSearch').value===cn,'V24 clicking a class name filters calendar by that class');
  assert(doc.querySelectorAll('#calSide .cal-lesson').length>0,'V24 class filter keeps its lessons');
  click('[data-calreset]');}
/* 指定学生视图仍按人显示学生姓名，不合并成班级 */
const sid24=getState11().students[0].id;
const cs24=doc.querySelector('#calStudent'); cs24.value=sid24; cs24.dispatchEvent(new window.Event('change',{bubbles:true}));
assert(doc.querySelectorAll('#calSide .cal-l-cls').length===0,'V24 single-student view shows student names, no class grouping');
const one24=Array.from(doc.querySelectorAll('#calSide .cal-l-stu')).map(b=>b.textContent.trim());
assert(one24.length>0&&one24.every(n=>n===getState11().students[0].name),'V24 single-student view keeps per-student names');
click('[data-calreset]');
const css24=fs.readFileSync(path.join(dir,'styles.css'),'utf8');
assert(/\.cal-l-cls\{/.test(css24)&&/\.dn-badge\.today\{/.test(css24),'V24 CSS for class labels + today badge present');
console.log('✓ V24 calendar collapses group classes to one class-name row; 1V1 keeps student names');

console.log('\n===== ERRORS ('+errors.length+') =====');
errors.forEach(e=>console.log('✗',e));
if(!errors.length) console.log('ALL CHECKS PASSED');
process.exit(errors.length?1:0);
