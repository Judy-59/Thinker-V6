/* ============================================================
   学习管理平台 — 学生成长工作台  —  app logic  v3.1
   数据源：本地示例数据（模拟教务系统同步），localStorage 持久化
   v4：自动定星 / 课程进度 / 正确率 / 分数线 / 名单脱敏 / 时间筛选 / 赛事页重构
   v5：关键节点提醒改为「报名跟进 / 课前提醒 / 课后反馈」三类学管跟进任务
   v3：学生档案改为教务式分区（信息头 + 12 标签 + 成绩表）
   v3.1：ClassIn 绿色风格；班级命名规范化；课表日期时间合并 + 教务链接；各面板录入入口
   ============================================================ */

const LS_KEY = 'lms_workbench_v3';
const LS_KEY_PREV = 'lms_workbench_v4';
const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

const PAGE_TITLES = {
  dashboard:'总览看板', students:'学生档案', calendar:'课表月历', rating:'星级管理',
  reports:'报告中心', events:'赛事与任务', hours:'课时统计',
  internal:'内部管理', qa:'质检', performance:'学管绩效',
  ai:'AI 辅助', integration:'平台衔接', rules:'规则与口径', starRules:'星级规则配置'
};
const CAT_LABEL = { exam:'考培类', project:'项目类', subject:'学科类' };

/* 通用线性图标（ClassIn 风格：规整、简洁，非手绘） */
const ICON={
  book:(sz=22)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5z"/><path d="M4 5.5V21.5M8 7h8M8 11h6"/></svg>`,
  chart:(sz=22)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>`,
  file:(sz=22)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/></svg>`,
  clock:(sz=22)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  star:(sz=22)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.35l-5.81 3.05 1.11-6.47L2.6 9.35l6.5-.95L12 2.5z"/></svg>`,
  check:(sz=18)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M5 13l4 4L19 7"/></svg>`,
  box:(sz=40)=>`<svg viewBox="0 0 48 48" style="width:${sz}px;height:${sz}px"><path d="M8 17l16-8 16 8v16l-16 8-16-8z"/><path d="M8 17l16 8 16-8M24 25v16"/></svg>`,
  link:(sz=15)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M10 13a5 5 0 007.5.5l2-2a5 5 0 00-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 00-7.5-.5l-2 2a5 5 0 007 7l1.2-1.2"/></svg>`,
  plus:(sz=15)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M12 5v14M5 12h14"/></svg>`,
  edit:(sz=13)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/></svg>`,
  trash:(sz=13)=>`<svg viewBox="0 0 24 24" style="width:${sz}px;height:${sz}px"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>`
};
/* ---------- V5：服务状态 / 统一排序 / 月度口径 ---------- */
const SERVICE_STATUS=['服务中','正常结项','转班','暂停服务','退费'];
const STATUS_TONE={'服务中':'green','正常结项':'blue','转班':'amber','暂停服务':'amber','退费':'red'};
function monthDate(day){
  const d=new Date(), last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(Math.max(1,Math.min(day,last))).padStart(2,'0')}`;
}
function isThisMonth(v){ return !!v&&String(v).slice(0,7)===today().slice(0,7); }
/* 排序优先级：同班级 → 同竞赛 → 开课通知时间 */
function compareStudents(a,b){
  const c=String(a.className||'').localeCompare(String(b.className||''),'zh-CN');
  if(c)return c;
  const p=String(a.program||'').localeCompare(String(b.program||''),'zh-CN');
  if(p)return p;
  return String(a.startNotice||'').localeCompare(String(b.startNotice||''));
}

/* 教务系统班级命名规则：年份 + 项目/科目 + 班次 + 日期(MMDD)
   V5：同一项目/竞赛共享班级名，让「同班级」排序可以聚合成组 */
function classNameOf(s,i){
  const fixed={'S01':'2026年AMC10提高班0918','S10':'2026年JohnLocke经济6班-0321','S17':'2025年Edexcel-AL数学P2暑假班0714'};
  if(fixed[s.id])return fixed[s.id];
  const p=s.program, seed=[...String(p)].reduce((a,c)=>a+c.charCodeAt(0),0);
  const d=isoOffset(-20-(seed%18)), year=d.slice(0,4), mmdd=d.slice(5).replace('-','');
  if(/^AMC|^AIME|^USACO|物理碗/.test(p)) return `${year}年${p}提高班${mmdd}`;
  if(/CTB|BPA|Johnlocke/i.test(p)){
    const subj=/Johnlocke/i.test(p)?'经济':(/BPA/i.test(p)?'商科':'社科');
    return `${year}年${p}${subj}${2+(seed%3)}班-${mmdd}`;
  }
  if(catOf(s)==='subject') return `${year}年Edexcel-AL${p.replace(/^学科/,'')}P2暑假班${mmdd}`;
  if(catOf(s)==='research') return `${year}年${p}科研${1+(seed%5)}班${mmdd}`;
  return `${year}年${p}基础班${mmdd}`;
}
/* V26：仅保留课前提醒/课后反馈两类按课表自动生成的基础服务任务；
   其余赛事服务/星级动态/学情动作一律通过「赛事与任务 → 任务发布」手动发布后生成。 */
const FOLLOW_TYPES = ['课前提醒','课后反馈'];
const FOLLOW_MODULE = { '课前提醒':'basic','课后反馈':'basic' };
const MODULE_TYPES = m => FOLLOW_TYPES.filter(t=>FOLLOW_MODULE[t]===m);
const FOLLOW_NOTE = {
  '课前提醒':'课前 24h 提醒到课并确认预习任务',
  '课后反馈':'课后收集反馈并回写学情记录'
};

/* ---------- 可配置规则模型 ---------- */
function defaultRuleConfig(){
  return {
    weights:{ attendance:35, homework:30, initiative:20, parent:15 },
    thresholds:{ three:85, two:60 },
    bands:{
      attendance:[[90,100],[75,82],[60,62],[0,22]],
      homework:[[80,100],[60,76],[40,50],[0,20]]
    },
    optionScores:{
      initiative:{ '主动提问':100, '有回应':72, '提醒后动':42, '无回应':12 },
      parent:{ '24h内响应':100, '被动配合':62, '超时或不配合':18 }
    },
    rules:[
      {id:'R1',enabled:true, type:'veto', field:'consecAbsent',op:'>=',value:2,  action:'max',star:1,reason:'连续缺课 ≥2 次 → 最高一星'},
      {id:'R2',enabled:true, type:'veto', field:'attendance',  op:'<', value:60, action:'max',star:1,reason:'出勤率 <60% → 最高一星'},
      {id:'R3',enabled:true, type:'veto', field:'homework',    op:'<', value:40, action:'max',star:2,reason:'作业按时率 <40% → 最高二星'},
      {id:'R4',enabled:true, type:'tag',   field:'tag',        op:'has',value:'客诉风险',action:'max',star:2,reason:'客诉风险标签 → 最高二星'},
      {id:'R5',enabled:true, type:'floor', field:'tag',        op:'has',value:'B端VIP', action:'min',star:2,reason:'B端VIP 标签 → 至少二星'},
      {id:'R6',enabled:false,type:'floor', field:'channel',    op:'has',value:'C端',    action:'min',star:2,reason:'C端客户 → 至少二星（默认关闭）'}
    ]
  };
}
function defaultTaxonomy(){
  const seed=window.TAXONOMY_SEED||{};
  return {
    categories:seed.categories||[{name:'考培类竞赛',biz:'exam',color:'#5b57e8'}],
    l2ToL1:seed.l2ToL1||{},
    names:seed.names||{},
    rules:[]
  };
}
/* V26：星级动态规则已移除，任务统一通过「赛事与任务 → 任务发布」生成；
   仅保留手动配置的促签任务。 */
function defaultTaskModules(){
  return {promo:[]};
}

/* ---------- 辅助 ---------- */
function today(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function fmtDate(s){ if(!s)return '-'; const p=String(s).split('-'); return p.length>=3?`${+p[1]}/${+p[2]}`:String(s); }
/* 需要完整年月日的场景（考期 / 开课通知）统一走这里 */
function fmtFullDate(s){ if(!s)return '—'; const p=String(s).split('-'); return p.length>=3?`${p[0]}-${p[1]}-${p[2]}`:String(s); }
function daysUntil(a){ if(!a)return 9999; return Math.ceil((new Date(String(a).slice(0,10)+'T00:00:00')-new Date(today()+'T00:00:00'))/86400000); }
function daysIn(a){ return Math.max(0, daysUntil(a)); }
function isPast(a){ return daysUntil(a)<0; }
function shiftDateStr(s,n){
  const dt=new Date(String(s||today()).slice(0,10)+'T00:00:00');
  dt.setDate(dt.getDate()+n);
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
}
/* V9：按 9 类标准任务生成待办。
   赛事任务 / 基础服务按「学生 × 赛事」生成；动态管理任务按学生生成一次，不绑定赛事，避免重复。 */
function makeFollowUps(data){
  const out=[]; let i=0;
  const push=(type,sid,compId,date)=>out.push({id:'F'+(++i),type,sid,compId,date,note:FOLLOW_NOTE[type],done:false});
  /* V26：赛事服务 / 学情动作不再自动生成，统一走任务发布；
     课前提醒/课后反馈由 syncScheduleFollowUps() 按课表生成，此处仅保留函数签名兼容。 */
  return out;
}
/* V25：课前提醒(课前1天)/课后反馈(课后2天内)按课表逐次生成，完成底线写进口径说明。
   用固定 ID 保证幂等；替换旧的静态基础服务任务；已完成状态沿用旧记录按 sid+type 继承。 */
/* V26b：课前提醒按班级合并（发学生群，只显示班级名），仅保留最近一次待上课的课前1天；
   课后反馈仍逐学生。用固定 ID 保证幂等，已完成状态按精确 ID 继承。 */
function syncScheduleFollowUps(){
  if(!Array.isArray(state.followUps))state.followUps=[];
  const inherited=new Set(state.followUps.filter(f=>f.done&&/^SCF-/.test(f.id)).map(f=>f.id));
  state.followUps=state.followUps.filter(f=>f.compId||!/课前提醒|课后反馈/.test(f.type)||(f.done&&/^SCF-/.test(f.id)));
  const classPre=new Map();  // key=班级|日期|时段 → 班课课前提醒聚合
  (state.students||[]).forEach(s=>{
    (s.schedule||[]).forEach(c=>{
      if(!c.date)return;
      const du=daysUntil(c.date);
      /* 课后反馈：近 7 天内已上的课，课后 2 天内完成，逐学生 */
      if(du<0&&du>=-7){
        const id='SCF-'+s.id+'-'+c.id+'-post';
        state.followUps.push({id,sid:s.id,type:'课后反馈',program:s.program,compId:null,
          date:shiftDateStr(c.date,2),
          note:'课后2天内完成反馈并回写学情 · '+String(c.name||''),
          done:inherited.has(id)});
      }
      /* 课前提醒：仅近 1 天（今天/明天）待上课，按班级合并成一条 */
      if(du>=0&&du<=1){
        const cls=s.className||('1V1 · '+s.name);
        const key=[cls,c.date,c.time||''].join('|');
        if(!classPre.has(key))classPre.set(key,{sid:s.id,cls,date:c.date,time:c.time||'',name:c.name,program:s.program});
      }
    });
  });
  let ci=0;
  classPre.forEach(g=>{
    const id='SCF-CLASS-'+(ci++);
    const grp=(state.students||[]).filter(x=>(x.className||('1V1 · '+x.name))===g.cls);
    const isClass=grp.length>1 && !/^1V1/.test(g.cls);
    state.followUps.push({id,sid:g.sid,type:'课前提醒',program:g.program,compId:null,
      date:shiftDateStr(g.date,-1),
      note:(isClass?'班课群发提醒 · ':'课前一天提醒 · ')+String(g.name||''),
      isClass,className:isClass?g.cls:'',memberCount:grp.length,done:inherited.has(id)});
  });
}
function rateColor(v){ return v>=90?'var(--green)':v>=60?'var(--gold)':'var(--red)'; }
function rateBar(v){ return `<span class="prog"><i style="width:${v}%;background:${rateColor(v)}"></i></span>${v}%`; }
function trim2(s,n){ s=String(s||''); return s.length>n?s.slice(0,n)+'…':s; }
function isoOffset(n){ const d=new Date(); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
/* 学生档案 · 成绩记录样例：从既有测评/正确率派生，保证每张档案都有可看的成绩表 */
function makeScores(s,i){
  const raw=s.weekly?.mock?.score;
  const base=raw!=null?raw:Math.round((s.accuracy??72)*1.2);
  const cat=catOf(s);
  const subject=cat==='subject'?String(s.program).replace(/^学科/,''):(cat==='project'?'综合':(/AMC|AIME|数学/i.test(s.program)?'数学':s.program));
  const rank=n=>String(Math.max(1,(i+n)%9+1));
  return [
    {name:'阶段测（一）',type:'阶段测',subject,item:subject,score:Math.max(40,base-18).toFixed(2),rank:rank(2),date:isoOffset(-58),note:'基础阶段验收'},
    {name:s.program+' 模考卷 A',type:'模考',subject,item:'综合',score:Math.max(40,base-8).toFixed(2),rank:rank(1),date:isoOffset(-30),note:'较上次 +6'},
    {name:s.program+' 模考卷 B',type:'模考',subject,item:'综合',score:base.toFixed(2),rank:rank(0),date:isoOffset(-7),note:'进步明显'}
  ];
}

/* 出勤/作业率：V21.1 起以「学生档案真实记录」为唯一数据源，与课程进度同源（延续「以课消记录为准」口径），
   取代写死的学期累计值 term——看板/评级/降星/话术/报告与学生档案课消明细、作业记录完全一致，点击跳转后可逐条核对。 */
function attPair(s){
  const ended=actualLessonCount(s);   // 已结束课节 = 课表「已完成」课次 + 手动登记计入课消（= 课程进度 done）
  const absent=(s.consume||[]).filter(r=>{
    const a=r.attendance||r.status||'';
    return /未出勤/.test(a)&&!/不扣课时/.test(a);   // 「未出勤(扣课时)」计入应到但未到；「不扣课时」为请假调课不算应到
  }).length;
  return [Math.max(0,ended-absent),ended];
}
function hwPair(s){
  const ended=actualLessonCount(s);
  const done=(s.homeworkFiles||[]).length;   // 作业记录中已归档份数
  return [Math.min(done,ended),ended];       // 总作业次数按已结束课节口径（每节课布置一次）
}
function attRate(s){ const [d,t]=attPair(s); return t?Math.round(d/t*100):0; }
function hwRate(s){ const [d,t]=hwPair(s); return t?Math.round(d/t*100):0; }
/* V21：呈现层统一入口——所有「出勤 x/y 次」「作业 x/y 次」文案都走这两个函数，
   口径切换（写死累计值 ↔ 学生档案真实记录）只需改 attPair/hwPair，全平台自动生效。 */
function attFrac(s){ const [d,t]=attPair(s); return `${d}/${t}`; }
function hwFrac(s){ const [d,t]=hwPair(s); return `${d}/${t}`; }
/* 看板专用：短进度条 + 次数分数（done/total） */
function countBar(done,total){
  const v=total?Math.round(done/total*100):0;
  return `<span class="prog"><i style="width:${v}%;background:${rateColor(v)}"></i></span><span class="cnt-frac">${done}/${total}</span>`;
}
/* 主动性 / 家长响应：由教务客观记录自动分档，不依赖人工点选 */
function initiativeOf(s){
  const q=s.weekly?.questions??0;
  return q>=4?'主动提问':q>=2?'有回应':q>=1?'提醒后动':'无回应';
}
function parentOf(s){
  const h=s.parentResponseHours??72;
  return h<=24?'24h内响应':h<=72?'被动配合':'超时或不配合';
}
function metricsOf(s){
  return { attendance:attRate(s), homework:hwRate(s), initiative:initiativeOf(s),
           parent:parentOf(s), consecAbsent:s.consecAbsent??0 };
}
function evalOf(s){ return evaluate(metricsOf(s), s.tags||[], s.channel||''); }
/* V14.2 数据一致性：课程进度以「真实课消记录」为唯一数据源，取代写死的 s.course.done。
   已上次数 = 课表中状态「已完成」的课次 + 手动登记（无 scheduleId）且计入课消的记录；
   手动核销课表里已排的课次通过 scheduleId 关联，不重复计数。total 仍取合同总课时。 */
function actualLessonCount(s){
  const schedDone=(s.schedule||[]).filter(c=>c.status==='已完成').length;
  const manual=(s.consume||[]).filter(r=>!r.scheduleId && r.attendance!=='未出勤(不扣课时)').length;
  return schedDone+manual;
}
function courseProgress(s){
  const total=s.course?.total||0;
  const done=Math.min(actualLessonCount(s), total||Infinity);
  return {total,done,pct:total?Math.round(done/total*100):0};
}
function accuracyOf(s){ return s.accuracy??null; }

/* ---------- 分类自动识别（来源：教务系统项目字段表） ---------- */
function normName(n){ return String(n||'').replace(/[\s\-—_()（）·.]/g,'').toLowerCase(); }
function catInfo(name){
  const tax=state?.taxonomy||defaultTaxonomy();
  const key=normName(name);
  if(!key) return {l1:'未分类',l2:'待补充',cat:'project'};
  let best=null;
  for(const [n,info] of Object.entries(tax.names||{})){
    const nk=normName(n);
    if(nk.length>=3&&(key===nk||(key.length>=3&&nk.includes(key))||(nk.length>=4&&key.includes(nk)))){
      if(!best||nk.length>best.len) best={info,len:nk.length};
    }
  }
  if(!best){
    for(const [l2,l1] of Object.entries(tax.l2ToL1||{})){
      if(key.includes(normName(l2))){ best={info:{l1,l2},len:l2.length}; break; }
    }
  }
  if(!best){
    const KW=[['学科','AP'],['数学','数学竞赛'],['amc','数学竞赛'],['aime','数学竞赛'],['物理','物理竞赛'],['化学','化学竞赛'],['生物','生物竞赛'],['计算机','计算机竞赛'],['usaco','计算机竞赛'],['经济','经济学竞赛'],['nec','经济学竞赛'],['商业','商业竞赛'],['商科','商业竞赛'],['bpa','商业竞赛'],['写作','写作竞赛'],['johnlocke','写作竞赛'],['论文','科研论文'],['ctb','综合类竞赛'],['建模','建模竞赛'],['kaggle','人工智能竞赛'],['科学','科创竞赛'],['历史','历史竞赛'],['语言','语言学竞赛'],['tmua','入学考'],['esat','入学考'],['入学考','入学考'],['ap','AP'],['a-level','A-Level'],['ib','IB']];
    for(const [kw,l2] of KW){ if(key.includes(normName(kw))){ const l1=(tax.l2ToL1||{})[l2]; if(l1){best={info:{l1,l2},len:kw.length};break;} } }
  }
  if(best){
    const cat=(tax.categories||[]).find(c=>c.name===best.info.l1)?.biz
      ||(String(best.info.l1).includes('考培')||String(best.info.l1).includes('学科')||String(best.info.l1).includes('语言')?'exam':'project');
    return {...best.info,cat};
  }
  return {l1:'未分类',l2:'待补充',cat:'project'};
}
function compCat(c){ return c.l1?{l1:c.l1,l2:c.l2||'-',cat:(state.taxonomy.categories||[]).find(x=>x.name===c.l1)?.biz||'project'}:catInfo(c.program); }
function catOf(s){ return s.category||catInfo(s.program).cat; }
function isProject(s){ return catOf(s)==='project'; }

/* ---------- 星级引擎（全部来自客观数据 + 可配置规则，自动判定） ---------- */
function bandScore(v, bands){
  const arr=[...(bands||[])].sort((a,b)=>b[0]-a[0]);
  for(const pair of arr) if(v>=pair[0]) return pair[1];
  return arr.length?arr[arr.length-1][1]:0;
}
function calcScore(m){
  const rc=state.ruleConfig;
  const parts={
    attendance: bandScore(m.attendance, rc.bands.attendance),
    homework:   bandScore(m.homework,    rc.bands.homework),
    initiative: rc.optionScores.initiative[m.initiative] ?? 42,
    parent:     rc.optionScores.parent[m.parent] ?? 62
  };
  let total=0;
  for(const k in rc.weights) total += parts[k]*(rc.weights[k]/100);
  return { total:Math.round(total), parts };
}
function evaluate(m, tags=[], channel=''){
  const rc=state.ruleConfig;
  const { total, parts }=calcScore(m);
  let suggested = total>=rc.thresholds.three ? 3 : total>=rc.thresholds.two ? 2 : 1;
  const reasons=[]; let vetoHit=false;
  rc.rules.forEach(r=>{
    if(r.enabled===false) return;
    const vals = r.field==='tag' ? tags : r.field==='channel' ? [channel] : [m[r.field]??0];
    let hit=false;
    if(r.op==='has') hit=vals.includes(r.value);
    else { const v=Number(vals[0]??0), t=Number(r.value);
      hit = r.op==='>='?v>=t : r.op==='>'?v>t : r.op==='<='?v<=t : r.op==='<'?v<t : false;
    }
    if(!hit) return;
    if(r.action==='max'){
      if(suggested>r.star){ suggested=r.star; reasons.push(r.reason); }
      if(r.type==='veto') vetoHit=true;
    } else if(r.action==='min'){
      if(!vetoHit && suggested<r.star){ suggested=r.star; reasons.push(r.reason); }
    }
  });
  if(!reasons.length) reasons.push(`总分 ${total} 落入对应档位，无否决项`);
  return { total, parts, suggested, reasons };
}
/* 新签学生前 2 节不定档 */
function autoStar(s){ const c=courseProgress(s); if(c.done<2) return 0; return evalOf(s).suggested; }
function refreshAllStars(){
  state.students.forEach(s=>{
    const computed=autoStar(s);
    if(computed===s.star)return;
    if(computed<s.star&&s.star>0){
      /* V6：触发降星条件不直接降星，只生成审批工单，星级保持不变 */
      const open=(state.demotions||[]).some(d=>d.studentId===s.id&&d.status!=='done');
      const held=s.starHoldFrom===computed&&(state.demotions||[]).some(d=>d.studentId===s.id&&d.decision?.result==='rejected');
      if(open||held)return;
      createDemotion(s,computed);
      return;
    }
    /* 升星 / 新学生首次评级：立即生效并向学管推送评级通知（含评级依据） */
    const prev=s.star;
    s.history.unshift({date:today(),from:prev,to:computed,reason:prev===0?'新学生首次评级（系统按客观数据自动定星）':'系统按客观教务数据自动判定升星'});
    s.star=computed;
    createRatingNotice(s,prev,computed,prev===0?'首次评级':'升星');
  });
}
function starsHTML(n){
  let s='<span class="stars">';
  for(let i=1;i<=3;i++) s+=`<svg class="star ${i<=n?'on g'+n:''}" viewBox="0 0 24 24"><path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.35l-5.81 3.05 1.11-6.47L2.6 9.35l6.5-.95L12 2.5z"/></svg>`;
  return s+'</span>';
}
function starBadge(n){
  const map={3:['★★★ 三星','sb-3'],2:['★★ 二星','sb-2'],1:['★ 一星','sb-1'],0:['待定档','sb-0']};
  const [t,c]=map[n]||map[0]; return `<span class="star-badge ${c}">${t}</span>`;
}
function trend(mock){ if(!mock)return ''; const diff=mock.score-(mock.last??mock.score); if(diff>0)return `<span class="trend-up">↑${diff}</span>`; if(diff<0)return `<span class="trend-dn">↓${Math.abs(diff)}</span>`; return '<span style="color:var(--ink3)">—</span>'; }

/* ---------- 示例数据 ---------- */
/* 赛事解读默认话术：按类型分组，用户可继续新增类型与话术 */
function defaultCompScripts(c){
  const p=String(c.program||'');
  const lab=/AMC|AIME|数学/i.test(p)?'数学':(/CTB|BPA|Johnlocke/i.test(p)?'项目':'综合');
  const SC=[
    ['报名邀约','邀约报名 · 首次触达',`${p} ${lab}赛报名已开启，今年赛程节点我已单独整理好发您。孩子目前的基础很适合这条线，建议先把报名和材料准备锁定，后面我按节点提醒您。`],
    ['报名邀约','家长犹豫 · 价值说明',`理解您想再看看。这条线主要锻炼的是${lab}思维与限时解题，和校内是互补；历年获奖对申请也有帮助。先占住报名名额，成本很低，后面冲不动随时可调整节奏。`],
    ['考前提醒','考前 7 天 · 物品与状态',`${p} 考试临近，提醒三件事：1）准考证提前打印并核对信息；2）确认考场路线与时间，提前 30 分钟到场；3）保证睡眠，按平时节奏复习即可。有任何情况随时找我。`],
    ['出分沟通','出分祝贺 · 下一步规划',`${p} 成绩出来了，孩子这次表现不错！我这边做了逐题归因，接下来建议按薄弱模块安排 3-4 次专项训练，把优势稳住、短板补上。方便的话我们约个时间过一下下一阶段计划。`],
    ['免责留痕','节点通知 · 未回应留痕',`您好，${p} 的【节点】已到，我已于今日通过企微/电话同步（如未接通已留言）。如孩子时间安排有变，请随时告知，我这边同步调整跟进节奏。`]
  ];
  return SC.map((x,i)=>({id:'SC'+(i+1),type:x[0],title:x[1],content:x[2]}));
}

function seedData(){
  const TODAY=new Date();
  const d=n=>{ const x=new Date(TODAY); x.setDate(x.getDate()+n); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
  const files=(a)=>a.map((f,i)=>({name:f[0],kind:f[1],url:f[2]||'',date:d(-2-i),topic:f[3]||'综合'}));
  const doc=n=>`https://example.edu.cn/hw/${n}`;

  const students=[
    { id:'S01', name:'陈思远', program:'AMC10', grade:'高二', school:'深圳中学', examDate:d(46), manager:'李老师', channel:'C端',
      star:3, tags:[], stage:'A6 考前冲刺', course:{total:24,done:20}, accuracy:88, accuracyLabel:'近 50 题正确 44 题', parentResponseHours:6, consecAbsent:0,
      term:{attDone:24,attTotal:25,hwDone:20,hwTotal:22},
      homeworkFiles:files([['排列组合专题练习.pdf','doc',doc('S01_comb.pdf'),'排列组合'],['模考卷B错题订正.jpg','image','','数论同余']]), nextHomework:'',
      weekly:{classes:2,attended:2,hwAssigned:8,hwSubmitted:8,questions:5,
        wrongTopics:[{n:'排列组合',c:4},{n:'数论同余',c:3},{n:'几何相似',c:2}],
        mock:{name:'AMC10 全真模考卷 B',score:112,last:104}},
      history:[], logs:[{date:d(-1),t:'答疑',c:'主动追问排列组合的分组分配法，已补 3 道同类题'},{date:d(-3),t:'模考',c:'模考 112 分，GAP 定位在数论同余'}] },

    { id:'S02', name:'林可欣', program:'CTB', grade:'高一', school:'上海外国语附中', examDate:d(75), manager:'王老师', channel:'C端',
      star:2, tags:[], stage:'A3 日常跟进', course:{total:30,done:18}, parentResponseHours:48, consecAbsent:0,
      term:{attDone:23,attTotal:28,hwDone:17,hwTotal:25},
      homeworkFiles:files([['调研问卷设计草稿.docx','doc',doc('S02_survey.docx'),'调研问卷设计']]),
      nextHomework:'完成调研问卷第二版（≥15 份有效样本）+ 1 页数据清洗说明',
      weekly:{classes:2,attended:2,hwAssigned:6,hwSubmitted:4,questions:1,
        wrongTopics:[{n:'调研问卷设计',c:3},{n:'数据可视化',c:2},{n:'英文陈述逻辑',c:3}],mock:null},
      history:[], logs:[{date:d(-2),t:'作业催收',c:'欠 2 次数据清洗作业，约定本周五补齐'},{date:d(-5),t:'节点',c:'课题中期材料提交提醒已发'}] },

    { id:'S03', name:'王梓涵', program:'AMC12', grade:'高三', school:'北京四中', examDate:d(38), manager:'李老师', channel:'C端',
      star:1, tags:[], stage:'A3 日常跟进', course:{total:26,done:16}, accuracy:58, accuracyLabel:'近 50 题正确 29 题', parentResponseHours:120, consecAbsent:2,
      term:{attDone:13,attTotal:24,hwDone:8,hwTotal:25}, homeworkFiles:[], nextHomework:'',
      weekly:{classes:2,attended:1,hwAssigned:8,hwSubmitted:2,questions:0,
        wrongTopics:[{n:'三角恒等',c:5},{n:'复数',c:4},{n:'数列极限',c:3}],mock:{name:'AMC12 模考卷 A',score:58,last:71}},
      history:[], logs:[{date:d(-1),t:'缺勤',c:'连续第2次缺课，电话+企微双通道联系，家长未回'}] },

    { id:'S04', name:'李哲宇', program:'AMC10', grade:'高一', school:'广州华南附中', examDate:d(46), manager:'王老师', channel:'B端VIP',
      star:3, tags:['B端VIP'], stage:'A4 模考节点', course:{total:24,done:18}, accuracy:84, accuracyLabel:'近 50 题正确 42 题', parentResponseHours:5, consecAbsent:0,
      term:{attDone:26,attTotal:28,hwDone:19,hwTotal:22},
      homeworkFiles:files([['概率期望专项.pdf','doc',doc('S04_prob.pdf'),'概率期望']]), nextHomework:'',
      weekly:{classes:2,attended:2,hwAssigned:8,hwSubmitted:7,questions:3,
        wrongTopics:[{n:'计数原理',c:3},{n:'概率期望',c:2}],mock:{name:'AMC10 模考卷 A',score:108,last:99}},
      history:[], logs:[] },

    { id:'S05', name:'周雨桐', program:'CTB', grade:'高二', school:'南京外国语学校', examDate:d(75), manager:'张老师', channel:'C端',
      star:2, tags:['客诉风险'], stage:'A3 日常跟进', course:{total:30,done:17}, parentResponseHours:48, consecAbsent:0,
      term:{attDone:20,attTotal:27,hwDone:14,hwTotal:24},
      homeworkFiles:files([['开题材料_v3.pdf','doc',doc('S05_proposal.pdf'),'选题价值论证']]),
      nextHomework:'开题材料 v4：补齐访谈记录与参考文献，周五前提交',
      weekly:{classes:2,attended:2,hwAssigned:6,hwSubmitted:3,questions:2,
        wrongTopics:[{n:'选题价值论证',c:4},{n:'访谈方法论',c:2},{n:'答辩 PPT',c:3}],mock:null},
      history:[], logs:[] },

    { id:'S06', name:'赵明轩', program:'AIME', grade:'高二', school:'杭州二中', examDate:d(120), manager:'王老师', channel:'C端',
      star:0, tags:[], stage:'A2 首课适应', course:{total:30,done:1}, accuracy:80, accuracyLabel:'入学测 8/10', parentResponseHours:8, consecAbsent:0,
      term:{attDone:2,attTotal:2,hwDone:4,hwTotal:5}, homeworkFiles:[], nextHomework:'',
      weekly:{classes:1,attended:1,hwAssigned:3,hwSubmitted:3,questions:2,
        wrongTopics:[{n:'AMC12 基础回炉',c:3},{n:'代数变形',c:2}],mock:{name:'入学基线测',score:88,last:88}},
      history:[], logs:[{date:d(-2),t:'首课',c:'首课完成，2 节后自动定档'}] },

    { id:'S07', name:'孙嘉懿', program:'AMC8', grade:'初一', school:'成都七中', examDate:d(60), manager:'张老师', channel:'C端',
      star:3, tags:[], stage:'A3 日常跟进', course:{total:20,done:16}, accuracy:92, accuracyLabel:'近 50 题正确 46 题', parentResponseHours:4, consecAbsent:0,
      term:{attDone:21,attTotal:23,hwDone:22,hwTotal:25},
      homeworkFiles:files([['几何面积练习.jpg','image','','几何面积']]), nextHomework:'',
      weekly:{classes:2,attended:2,hwAssigned:8,hwSubmitted:8,questions:6,
        wrongTopics:[{n:'比例与百分数',c:2},{n:'几何面积',c:2}],mock:{name:'AMC8 模考卷 C',score:22,last:19}},
      history:[], logs:[] },

    { id:'S08', name:'吴芮', program:'USACO', grade:'高一', school:'武汉外校', examDate:d(90), manager:'李老师', channel:'B端VIP',
      star:2, tags:['B端VIP'], stage:'A3 日常跟进', course:{total:28,done:16}, accuracy:74, accuracyLabel:'近 50 题正确 37 题', parentResponseHours:48, consecAbsent:0,
      term:{attDone:20,attTotal:25,hwDone:18,hwTotal:25},
      homeworkFiles:files([['DP专项练习.pdf','doc',doc('S08_dp.pdf'),'动态规划']]), nextHomework:'',
      weekly:{classes:2,attended:2,hwAssigned:5,hwSubmitted:4,questions:2,
        wrongTopics:[{n:'图论最短路',c:3},{n:'动态规划',c:3}],mock:{name:'USACO Gold 模拟赛',score:74,last:70}},
      history:[], logs:[] }
  ];

  const extra=[
    ['S09','黄子墨','BPA','高二','北京十一学校',3,'李老师',12,'主动提问',22,24,20,22,26,18],
    ['S10','徐安然','Johnlocke','高二','上海中学',2,'王老师',48,'有回应',18,24,14,22,26,14],
    ['S11','何一诺','AMC10','高一','深圳实验学校',2,'李老师',10,'有回应',19,24,15,22,24,16],
    ['S12','郭子睿','CTB','高二','广州二中',1,'张老师',120,'提醒后动',14,24,9,22,26,10],
    ['S13','马思齐','物理碗','高三','南京师大附中',3,'王老师',6,'主动提问',23,24,21,22,24,21],
    ['S14','朱琳','BPA','高一','杭州高级中学',2,'张老师',48,'提醒后动',19,26,15,24,26,15],
    ['S15','胡嘉树','AMC12','高二','成都树德中学',1,'李老师',120,'无回应',12,24,7,22,24,8],
    ['S16','罗一凡','Johnlocke','高三','武汉二中',0,'王老师',8,'有回应',3,4,3,4,26,2],
    ['S17','高梓涵','学科数学','高一','苏州中学',2,'张老师',48,'有回应',20,24,16,22,24,16],
    ['S18','宋亦航','AMC8','六年级','北京人大附中',3,'李老师',4,'主动提问',22,23,21,22,20,18],
    ['S19','邓文希','CTB','高一','重庆巴蜀中学',2,'王老师',48,'提醒后动',18,24,13,22,26,13],
    ['S20','谢知行','USACO','高二','西安高新一中',1,'张老师',120,'无回应',13,25,8,24,28,9]
  ];
  const qOf={ '主动提问':5, '有回应':2, '提醒后动':1, '无回应':0 };
  extra.forEach((x,i)=>{
    const [id,name,program,grade,school,star,manager,ph,initiative,ad,at,hd,ht,total,done]=x;
    const proj=catInfo(program).cat==='project';
    students.push({
      id,name,program,grade,school,manager,channel:i%5===3?'B端VIP':'C端',star,
      category:program==='学科数学'?'subject':undefined,
      tags:i%5===3?['B端VIP']:[], stage:'A3 日常跟进',
      course:{total,done}, accuracy:proj?undefined:Math.min(95,55+star*10), accuracyLabel:proj?'':`近 50 题正确 ${Math.round((55+star*10)/2)} 题`,
      parentResponseHours:ph, consecAbsent:star===1&&i%3===0?2:0,
      term:{attDone:ad,attTotal:at,hwDone:hd,hwTotal:ht},
      homeworkFiles: proj ? files([[`${name}_阶段作业_${i+1}.pdf`,'doc',doc(`S${i+9}_hw.pdf`),'阶段成果']]) : [],
      nextHomework: proj ? (program==='BPA'?'准备案例陈述 PPT 初稿（3 页内）':program==='Johnlocke'?'完成论文第二段并附 3 条参考文献':'整理访谈记录并输出 1 页结论') : '',
      weekly:{classes:2,attended:2,hwAssigned:8,hwSubmitted:Math.round(hd/ht*8),questions:qOf[initiative],
        wrongTopics:[{n:'综合应用',c:3},{n:'基础概念',c:2}],mock:proj?null:{name:program+' 模考',score:55+star*12,last:50+star*12}},
      history:[],logs:[]
    });
  });

  const competitions=[
    { id:'C1', name:'AMC10 2026 秋季赛', program:'AMC10', l1:'考培类竞赛', l2:'数学竞赛', examDate:d(46), color:'#5b57e8', status:'on',
      website:'https://www.maa.org/math-competitions/amc-10-12',
      websites:[
        {label:'美国 · MAA 官方',url:'https://www.maa.org/math-competitions/amc-10-12'},
        {label:'中国大陆 · 阿思丹',url:'https://www.asdan.org.cn/'},
        {label:'加拿大 · CEMC 滑铁卢',url:'https://www.cemc.uwaterloo.ca/'},
        {label:'国际 · AoPS 信息页',url:'https://artofproblemsolving.com/wiki/index.php/AMC_10'}
      ],
      rules:'参赛对象：10 年级及以下，年龄不超过 19.5 岁；考试时间 75 分钟，共 25 道选择题；答对 6 分、答错 0 分、不答 1.5 分，满分 150 分。成绩优异者晋级 AIME。严禁使用计算器与任何电子设备。',
      scoreLines:[{year:'2025',line:'Honor Roll(前1%) 25 分 · 前5% 22 分 · 晋级 AIME 18 分'},{year:'2024',line:'Honor Roll 24 分 · 晋级 AIME 17 分'}],
      nodes:[{n:'报名截止',date:d(-20),done:true},{n:'基础班开课',date:d(-14),done:true},{n:'第一次模考',date:d(-5),done:true},{n:'考前冲刺',date:d(7),done:false},{n:'正式考试',date:d(46),done:false},{n:'出分',date:d(60),done:false}],
      tasks:[{id:'T1',title:'考纲必考模块清单',desc:'按真题频次列出高频模块+学生薄弱3项',due:d(9),node:'考前冲刺',type:'一次性'},
             {id:'T2',title:'每周错题归因更新',desc:'更新具体错题与所属知识点，写到两层',due:d(-2),node:'日常跟进',type:'每周重复'},
             {id:'T3',title:'考前心态沟通',desc:'1次沟通：最怕哪部分/最没底的是什么',due:d(10),node:'考前冲刺',type:'一次性'}] },
    { id:'C2', name:'CTB 2026 全国站', program:'CTB', l1:'项目类竞赛', l2:'综合类竞赛', examDate:d(75), color:'#2fa37a', status:'on',
      website:'https://www.cbcommunity.org/ctb',
      rules:'团队制项目，每队 3-4 人；需完成选题、调研、方案落地与全国站答辩。按选题提交→开题答辩→中期材料→全国站提交→答辩展示的节点推进，逾期材料不计入评审。',
      scoreLines:[],
      nodes:[{n:'选题提交',date:d(-18),done:true},{n:'开题答辩',date:d(-6),done:true},{n:'中期材料提交',date:d(10),done:false},{n:'全国站提交',date:d(60),done:false},{n:'答辩展示',date:d(75),done:false}],
      tasks:[{id:'T5',title:'中期材料压缩到最小单元',desc:'确认剩余课时内容分配并形成书面说明',due:d(8),node:'中期材料提交',type:'一次性'},
             {id:'T6',title:'调研问卷数据清洗',desc:'补齐欠交的数据清洗作业',due:d(4),node:'日常跟进',type:'每周重复'}] },
    { id:'C3', name:'AMC12 2026 秋季赛', program:'AMC12', l1:'考培类竞赛', l2:'数学竞赛', examDate:d(38), color:'#e8a33d', status:'on',
      website:'https://www.maa.org/math-competitions/amc-10-12',
      rules:'参赛对象：12 年级及以下，年龄不超过 19.5 岁；75 分钟 25 道选择题，答对 6 分、不答 1.5 分，满分 150 分；高分晋级 AIME。',
      scoreLines:[{year:'2025',line:'Honor Roll 23 分 · 晋级 AIME 19 分'},{year:'2024',line:'Honor Roll 22 分 · 晋级 AIME 18 分'}],
      nodes:[{n:'报名截止',date:d(-25),done:true},{n:'入学基线测',date:d(-15),done:true},{n:'第二次模考',date:d(-6),done:true},{n:'正式考试',date:d(38),done:false},{n:'出分',date:d(52),done:false}],
      tasks:[{id:'T8',title:'连续缺勤补课方案',desc:'电话+企微确认原因，24h内出方案',due:d(1),node:'日常跟进',type:'一次性'},
             {id:'T9',title:'模考下滑三方沟通',desc:'前端+老师+学管48h内出调整方案',due:d(3),node:'第二次模考',type:'一次性'}] },
    { id:'C4', name:'BPA 2026 商业挑战赛', program:'BPA', l1:'项目类竞赛', l2:'商业竞赛', examDate:d(95), color:'#3b82c4', status:'on',
      website:'https://www.bpa.org/',
      rules:'团队制商业挑战赛，按组队确认→案例初稿→区域赛节点推进；提交材料需原创，答辩限时，评委按商业分析、创意与表达综合评分。',
      scoreLines:[],
      nodes:[{n:'组队确认',date:d(-10),done:true},{n:'案例初稿',date:d(14),done:false},{n:'区域赛',date:d(95),done:false}],
      tasks:[{id:'T10',title:'案例陈述 PPT 初稿',desc:'3 页内完成问题定义与解决方案',due:d(6),node:'案例初稿',type:'一次性'}] },
    { id:'C5', name:'2025 AMC10 春季赛（已结束）', program:'AMC10', l1:'考培类竞赛', l2:'数学竞赛', examDate:d(-120), color:'#9099a8', status:'off',
      website:'https://www.maa.org/math-competitions/amc-10-12',
      rules:'参赛对象：10 年级及以下；75 分钟 25 道选择题，满分 150 分，高分晋级 AIME。',
      scoreLines:[{year:'2025',line:'Honor Roll 25 分 · 晋级 AIME 18 分'}],
      nodes:[{n:'正式考试',date:d(-120),done:true},{n:'出分',date:d(-100),done:true}], tasks:[] }
  ];
  const data={
    lastSync:new Date().toTimeString().slice(0,5),
    students, competitions,
    ruleConfig:defaultRuleConfig(), taxonomy:defaultTaxonomy(),
    taskProgress:{
      T2:{S01:'done',S02:'doing',S04:'done',S08:'todo',S12:'todo'},
      T1:{S01:'doing',S04:'todo',S11:'todo'},
      T3:{S01:'todo',S04:'done'},
      T5:{S02:'doing',S05:'todo',S12:'todo',S19:'doing'},
      T6:{S02:'todo',S05:'done',S19:'todo'},
      T8:{S03:'todo'},
      T10:{S09:'done',S14:'doing'}
    }
  };
  data.followUps=makeFollowUps(data);
  data.taskModules=defaultTaskModules();
  return data;
}

/* ============================================================
   V6 · 星级治理：评级通知 / 降星审批流 / 内部管理数据
   ============================================================ */
const DM_STATUS={
  plan    :{label:'待学管写计划',tone:'amber',step:2},
  review  :{label:'待主管确认执行动作',tone:'blue',step:3},
  feedback:{label:'待学管写执行反馈',tone:'cyan',step:4},
  decide  :{label:'待主管确认是否降星',tone:'purple',step:5},
  done    :{label:'已结案',tone:'green',step:6}
};
/* 五步流程：触发（不直接降）→ 学管计划 → 主管确认执行动作 → 执行期到学管写反馈 → 主管确认是否降星 */
const DM_STEPS=['触发降星','学管学习管理计划','主管确认执行动作','执行期到·学管写反馈','主管确认是否降星'];
/* V16 视觉层级：每个阶段对应的头像色 / 状态标签 / 主操作按钮（V17 删除流转提示文字） */
const DM_STAGE={
  plan    :{avatar:'green',tone:'green',badge:'待写学习计划',      btn:'写学习计划'},
  review  :{avatar:'blue', tone:'blue', badge:'待主管确认执行动作', btn:'确认执行动作'},
  feedback:{avatar:'blue', tone:'green', badge:'待执行反馈',        btn:'填写执行反馈'},
  decide  :{avatar:'purple',tone:'purple',badge:'待确认降星',       btn:'确认是否降星'},
  done    :{avatar:'gray', tone:'soft',  badge:'已结案',            btn:'查看流程'}
};
const DM_DAYS=[7,14,30];
let starRole='manager', noticeFilter='unread';   // V25：评级通知默认优先显示未读
let qaMgr='all', qaQ='', perfMgr='all';

function starMetrics(s){
  const m=metricsOf(s), ev=evalOf(s);
  const [ad,at]=attPair(s), [hd,ht]=hwPair(s);
  return {attendance:m.attendance,homework:m.homework,initiative:m.initiative,parent:m.parent,
    consecAbsent:m.consecAbsent,total:ev.total,suggested:ev.suggested,
    /* V18：评分依据直接用教务次数口径，不再只报百分比 */
    absent:Math.max(0,at-ad),endedLessons:at,attDone:ad,attTotal:at,hwDone:hd,hwTotal:ht};
}
function starReasonText(s){
  const m=metricsOf(s), ev=evalOf(s);
  const [ad,at]=attPair(s), [hd,ht]=hwPair(s);
  return `总分 ${ev.total} 分 → ${ev.suggested} 星档；缺勤 ${Math.max(0,at-ad)} 次 / 已结束课节 ${at}；作业完成 ${hd} 次 / 总作业次数 ${ht}；主动性「${m.initiative}」、家长响应「${m.parent}」、连续缺课 ${m.consecAbsent} 次。命中依据：${ev.reasons.join('；')}`;
}
function createRatingNotice(s,fromStar,toStar,kind){
  if(!Array.isArray(state.ratingNotices))state.ratingNotices=[];
  if(state.ratingNotices.some(n=>n.studentId===s.id&&n.star===toStar&&n.date===today()))return;
  state.ratingNotices.unshift({id:'RN-'+s.id+'-'+toStar+'-'+today(),studentId:s.id,name:s.name,
    program:s.program,manager:s.manager,fromStar,star:toStar,kind,date:today(),
    reason:starReasonText(s),metrics:starMetrics(s),read:false});
}
function demotionReason(s,toStar){
  const m=metricsOf(s), ev=evalOf(s), hits=[];
  const [ad,at]=attPair(s), [hd,ht]=hwPair(s);
  const absent=Math.max(0,at-ad), hwMiss=Math.max(0,ht-hd);
  if(m.consecAbsent>=2)hits.push(`连续缺课 ${m.consecAbsent} 次`);
  if(absent>0)hits.push(`累计缺勤 ${absent} 次（应到 ${at} 次、实到 ${ad} 次）`);
  if(hwMiss>0)hits.push(`作业 ${hwMiss} 次未按时提交（应交 ${ht} 次、按时 ${hd} 次）`);
  if(m.attendance<80)hits.push(`出勤率 ${m.attendance}% 低于 80%`);
  if(m.homework<80)hits.push(`作业按时率 ${m.homework}% 低于 80%`);
  if(ev.total<(state.ruleConfig?.thresholds?.two??60))hits.push(`总分 ${ev.total} 分落入低档`);
  ev.reasons.forEach(r=>{if(/否决|缺课|低于|连续/.test(r)&&!hits.some(h=>h.includes(r)))hits.push(r);});
  return `系统判定由 ${s.star} 星降为 ${toStar} 星：${hits.length?hits.join('；'):'客观指标较上期下降，总分 '+ev.total+' 分'}。按流程不直接降星，需学管提交学习管理计划并经主管审批。`;
}
/* V7：结构化列出「触及了哪些降星条件」——含缺勤次数、作业未做次数等具体数值，供学管写学习管理计划 */
function computeDemoteHits(s){
  const m=metricsOf(s), ev=evalOf(s);
  const [ad,at]=attPair(s), [hd,ht]=hwPair(s);
  const absent=Math.max(0,at-ad), hwMiss=Math.max(0,ht-hd);
  const two=state.ruleConfig?.thresholds?.two??60;
  const hits=[];
  if(m.consecAbsent>=2)hits.push({label:'连续缺课',value:m.consecAbsent+' 次',detail:'触及否决项（连续缺课 ≥2 次最高一星）'});
  if(absent>0)hits.push({label:'累计缺勤',value:absent+' 次',detail:`应到 ${at} 次 · 实到 ${ad} 次`});
  if(hwMiss>0)hits.push({label:'作业未按时提交',value:hwMiss+' 次',detail:`应交 ${ht} 次 · 按时 ${hd} 次`});
  if(m.attendance<80)hits.push({label:'出勤率偏低',value:m.attendance+'%',detail:'低于 80% 参考线'});
  if(m.homework<80)hits.push({label:'作业按时率偏低',value:m.homework+'%',detail:'低于 80% 参考线'});
  if(ev.total<two)hits.push({label:'总分落入低档',value:ev.total+' 分',detail:`低于二星线 ${two} 分`});
  return hits;
}
/* 工单优先用快照 hits；老工单按学生当前数据实时重算；再兜底用 metrics 简述 */
function dmHits(d){
  if(Array.isArray(d.hits)&&d.hits.length)return d.hits;
  const s=(state.students||[]).find(x=>x.id===d.studentId);
  if(s){const h=computeDemoteHits(s);if(h.length)return h;}
  const m=d.metrics||{}, out=[];
  if((m.consecAbsent??0)>=2)out.push({label:'连续缺课',value:m.consecAbsent+' 次',detail:'触及否决项'});
  if((m.attendance??100)<80)out.push({label:'出勤率偏低',value:m.attendance+'%',detail:'低于 80% 参考线'});
  if((m.homework??100)<80)out.push({label:'作业按时率偏低',value:m.homework+'%',detail:'低于 80% 参考线'});
  return out;
}
function dmHitsHTML(d,compact){
  const hits=dmHits(d);
  if(!hits.length)return `<div class="dm-hits ${compact?'compact':''}"><div class="dm-hits-title">触及的降星条件</div><div class="dm-hits-none">暂无明确量化条件，请结合「触发依据」与学生近期表现撰写计划。</div></div>`;
  return `<div class="dm-hits ${compact?'compact':''}">
    <div class="dm-hits-title">⚠ 该学生触及的降星条件（共 ${hits.length} 项）<span>请据此逐条写学习管理计划</span></div>
    <div class="dm-hits-list">${hits.map(h=>`<div class="dm-hit"><b>${saEsc(h.label)} ${saEsc(h.value)}</b><em>${saEsc(h.detail)}</em></div>`).join('')}</div>
  </div>`;
}
function createDemotion(s,toStar){
  if(!Array.isArray(state.demotions))state.demotions=[];
  if(state.demotions.some(d=>d.studentId===s.id&&d.status!=='done'))return;
  state.demotions.unshift({id:'DM-'+s.id+'-'+toStar+'-'+today(),studentId:s.id,name:s.name,
    program:s.program,manager:s.manager,fromStar:s.star,toStar,triggerDate:today(),
    reason:demotionReason(s,toStar),metrics:starMetrics(s),hits:computeDemoteHits(s),status:'plan',
    plan:null,review:null,feedback:null,decision:null,
    timeline:[{at:today(),actor:'系统',action:'触发降星条件',note:`拟由 ${s.star} 星降至 ${toStar} 星；已通知学管，星级暂不变更`}]});
}
function findDm(id){ return (state.demotions||[]).find(d=>d.id===id); }
function findNotice(id){ return (state.ratingNotices||[]).find(n=>n.id===id); }
/* 星级评定导航角标：未读评级通知 + 未结案降星工单，主动提醒学管 */
function refreshNavBadges(){
  const b=$('#navRatingCount'); if(!b)return;
  const unread=(state.ratingNotices||[]).filter(n=>!n.read).length;
  const todo=(state.demotions||[]).filter(d=>d.status!=='done').length;
  const n=unread+todo;
  b.textContent=n;b.style.display=n?'':'none';
  b.title=`${unread} 条未读评级通知 · ${todo} 条待处理降星工单`;
}
/* 任务实际完成日：确定性派生，用于质检「完成超时」判定（老数据迁移补齐） */
function makeTaskDoneAt(){
  const out={}; let k=0;
  allModuleTasks().forEach(t=>t.assign.forEach(s=>{
    if(taskStatus(t.id,s.id)!=='done')return;
    k++;
    const h=(k*7+String(t.id).length*3+String(s.id).length*5)%10;
    out[t.id+'|'+s.id]=shiftDateStr(t.due,h<6?-(h%3):1+(h%5));
  }));
  return out;
}
/* 演示数据：评级通知 + 处于不同阶段的降星审批工单（幂等，不重复累加） */
function seedStarGovernance(){
  if(state.starGovSeeded)return;
  state.starGovSeeded=true;
  const ss=state.students||[];
  ss.filter(s=>s.star>0).slice(0,4).forEach((s,i)=>{
    if(state.ratingNotices.some(n=>n.studentId===s.id&&n.star===s.star))return;
    state.ratingNotices.push({id:'RN-SEED-'+(i+1),studentId:s.id,name:s.name,program:s.program,
      manager:s.manager,fromStar:i===0?0:Math.max(0,s.star-1),star:s.star,
      kind:i===0?'首次评级':'升星',date:shiftDateStr(today(),-(i+1)),
      reason:starReasonText(s),metrics:starMetrics(s),read:i>1});
  });
  const trig=ss.filter(s=>s.star>=2&&autoStar(s)<s.star);
  const pool=[...trig,...ss.filter(s=>s.star>=2&&!trig.includes(s))].slice(0,3);
  pool.forEach((s,i)=>{
    if(state.demotions.some(d=>d.studentId===s.id&&d.status!=='done'))return;
    const to=Math.max(1,s.star-1), at=shiftDateStr(today(),-(3+i));
    const d={id:'DM-SEED-'+(i+1),studentId:s.id,name:s.name,program:s.program,manager:s.manager,
      fromStar:s.star,toStar:to,triggerDate:at,reason:demotionReason(s,to),metrics:starMetrics(s),hits:computeDemoteHits(s),
      status:'plan',plan:null,review:null,feedback:null,decision:null,
      timeline:[{at,actor:'系统',action:'触发降星条件',note:`拟由 ${s.star} 星降至 ${to} 星；已通知学管，星级暂不变更`}]};
    if(i>=1){
      d.plan={content:i===1?'本周内补交 2 次作业，安排 1 次 1v1 学情沟通，并向家长同步出勤与作业改进目标。':'调整课表至每周 2 次，增加错题复盘，连续 2 周跟踪作业按时率与课堂提问。',
        days:i===1?7:14,deadline:shiftDateStr(today(),i===1?5:11),
        submittedAt:shiftDateStr(today(),-(2+i)),submittedBy:s.manager+'（学管）'};
      d.status='review';
      d.timeline.push({at:d.plan.submittedAt,actor:d.plan.submittedBy,action:'提交学习管理计划',note:`执行时效 ${d.plan.days} 天 · ${d.plan.content}`});
    }
    if(i>=2){
      d.review={ok:true,note:'计划动作明确、时效合理，同意进入执行期。',at:shiftDateStr(today(),-1),by:'王主管'};
      d.status='feedback';
      d.timeline.push({at:d.review.at,actor:'王主管（主管）',action:'确认执行动作 OK · 进入执行期',note:d.review.note});
    }
    state.demotions.push(d);
  });
}
/* ---------- V6 质检：任务完成超时明细 ---------- */
function qaRows(){
  const out=[];
  allModuleTasks().forEach(t=>t.assign.forEach(s=>{
    const st=taskStatus(t.id,s.id), key=t.id+'|'+s.id;
    const doneAt=state.taskDoneAt?.[key]||'';
    const base={manager:s.manager||'未分配',student:s.name,studentId:s.id,program:s.program,
      task:t.title,module:({race:'赛事任务',dynamic:'学习动态管理任务',promo:'促签任务',basic:'基础服务'}[t.module]||'任务'),
      due:t.due,status:ST_LABEL[st]||'未开始',doneAt,taskId:t.id};
    if(st==='done'){
      const diff=doneAt?Math.round((new Date(String(doneAt).slice(0,10)+'T00:00:00')-new Date(String(t.due).slice(0,10)+'T00:00:00'))/86400000):0;
      if(diff>0)out.push({...base,type:'完成超时',days:diff});
    }else{
      const late=-daysUntil(t.due);
      if(late>0)out.push({...base,type:'逾期未完成',days:late});
    }
  }));
  return out.sort((a,b)=>b.days-a.days);
}
function qaSummary(rows){
  const map=new Map();
  rows.forEach(r=>{
    if(!map.has(r.manager))map.set(r.manager,{manager:r.manager,total:0,lateDone:0,overdue:0,students:new Set(),tasks:new Set()});
    const o=map.get(r.manager);o.total++;o[r.type==='完成超时'?'lateDone':'overdue']++;
    o.students.add(r.student);o.tasks.add(r.task);
  });
  return [...map.values()].sort((a,b)=>b.total-a.total);
}
/* ---------- V6 绩效：学管课消明细 + 服务学生明细 ---------- */
function perfSessions(mgr){
  return classSessions().filter(o=>mgr==='all'||[...o.managers].includes(mgr));
}
function monthServing(s){
  if(s.serviceStatus==='服务中')return true;
  if(isThisMonth(s.signDate)||(s.serviceStatus==='正常结项'&&isThisMonth(s.endDate)))return true;
  return (s.consume||[]).some(r=>isThisMonth(r.date))||(s.schedule||[]).some(c=>c.status==='已完成'&&isThisMonth(c.date));
}
function perfProgramRows(mgr){
  const map=new Map();
  (state.students||[]).filter(s=>mgr==='all'||(s.manager||'未分配')===mgr).forEach(s=>{
    const p=s.program||'未分类';
    if(!map.has(p))map.set(p,{program:p,serving:0,newSign:0,ended:0});
    const o=map.get(p);
    if(monthServing(s))o.serving++;
    if(isThisMonth(s.signDate))o.newSign++;
    if(s.serviceStatus==='正常结项'&&isThisMonth(s.endDate))o.ended++;
  });
  return [...map.values()].sort((a,b)=>a.program.localeCompare(b.program,'zh-CN'));
}
function perfStudentRows(mgr,prog){
  return (state.students||[]).filter(s=>(mgr==='all'||(s.manager||'未分配')===mgr)&&(!prog||s.program===prog)&&monthServing(s)).sort(compareStudents);
}

/* ---------- state / 迁移 ---------- */
let state=null;
let currentPage='dashboard', period='week', ratingTarget=null;
let cfg={ aiNarrative:true, showGAP:true, showTag:true, showHw:true };
let dashCat='all', dashQ='', remRange=7, remQ='';
let ratingQ='', reportQ='';   // V4-2 星级评定 / 报告中心：项目·学管·学生 搜索词
let compFilter='on', compQ='', evRemQ='', evRange=7, activeComp=null, taskRange=7;
let compBiz='all', compL2='all';   /* V33：赛事一级（考培/项目/其他/全部）与二级分类筛选 */
let eventModule='race'; // race | dynamic | promo | basic
let eventView='decode', scriptType='', scriptQ='';  // 赛事与任务顶层：赛事解读 / 任务发布 / 备忘录
/* V15 备忘录：月份偏移 / 选中日期 / 紧迫度筛选 */
let memoMonthOffset=0, memoDay='', memoFilter='all';
/* V23 总览近期赛事节点范围 / 课表月历（月份、选中日、搜索词、学生范围、仅看未完成） */
let dashNodeRange=7;
let calMonthOffset=0, calDay='', calQ='', calStudent='all', calOnlyPending=false;
/* 任务发布：四大类型 → 归属模块；同步范围 → 目标学生 */
const PUB_TYPES=[['race','赛事任务'],['basic','基础服务'],['dynamic','动态管理任务'],['renew','续费跟进']];
const PUB_SCOPES=[['all','全部学生'],['program','项目'],['class','班级'],['student','指定学生']];
const PUB_SCOPE_LABEL={all:'全部学生',program:'项目',class:'班级',student:'指定学生'};
/* V26：发布任务可叠加星级多选（值=学生 star 字段，0=待定档） */
const PUB_STARS=[['3','★★★ 三星'],['2','★★ 二星'],['1','★ 一星'],['0','待定档']];
const PUB_STAR_LABEL={3:'三星',2:'二星',1:'一星',0:'待定档'};
/* 任务发布记录：{id,type,title,note,due,scope,scopeValue,sids,createdAt} —— 发布后按范围展开到学生待办 */
/* 续费跟进不在九类标准任务内，独立成模块，避免污染既有统计口径 */

function load(){
  let data;
  try{ const raw=localStorage.getItem(LS_KEY)||localStorage.getItem(LS_KEY_PREV); if(raw) data=JSON.parse(raw); }catch(e){}
  data=data||seedData();
  const def=defaultRuleConfig(), tax=defaultTaxonomy();
  data.ruleConfig={
    ...def, ...(data.ruleConfig||{}),
    weights:{...def.weights,...(data.ruleConfig?.weights||{})},
    thresholds:{...def.thresholds,...(data.ruleConfig?.thresholds||{})},
    bands:{...def.bands,...(data.ruleConfig?.bands||{})},
    optionScores:{
      initiative:{...def.optionScores.initiative,...(data.ruleConfig?.optionScores?.initiative||{})},
      parent:{...def.optionScores.parent,...(data.ruleConfig?.optionScores?.parent||{})}
    },
    rules:(data.ruleConfig?.rules||def.rules)
  };
  data.taxonomy={...tax,...(data.taxonomy||{})};
  (data.competitions||[]).forEach(c=>{
    if(!c.status)c.status='on'; c.scoreLines=c.scoreLines||[];
    /* 赛事解读：官网网址（可多条，各国家/地区）/ 规则 / 话术（可多类型，各自多条） */
    c.website=c.website||''; c.rules=c.rules||'';
    /* V21：老数据只有单个 website，迁移成 websites:[{label,url}]；新数据可存放多个国家/地区网址 */
    if(!Array.isArray(c.websites)) c.websites=c.website?[{label:'官网',url:c.website}]:[];
    c.websites=c.websites.filter(w=>w&&typeof w==='object');
    c.website=c.websites[0]?.url||'';   // 保留首条为主网址，兼容旧读取
    if(!Array.isArray(c.scripts))c.scripts=defaultCompScripts(c);
  });
  /* V25：班级序号映射——按班级错开课表日期，同班同一天 */
  const classOrder=[...new Set((data.students||[]).map((s,i)=>s.className||classNameOf(s,i)))];
  const classIndex={}; classOrder.forEach((c,i)=>classIndex[c]=i);
  /* V25：AMC10 三名学生应同属「2026年AMC10提高班0918」——陈思远不再是 1V1 */
  (data.students||[]).forEach(s=>{ if(/AMC10/.test(s.program||'')) s.className='2026年AMC10提高班0918'; });
  (data.students||[]).forEach((s,i)=>{ s.tags=s.tags||[]; s.nextHomework=s.nextHomework||''; s.homeworkFiles=s.homeworkFiles||[]; s.wrongs=s.wrongs||[]; s.history=s.history||[]; s.course=s.course||{total:0,done:0}; if(s.accuracy==null)delete s.accuracy;
    if(!s.scores) s.scores=makeScores(s,i); // 学生档案成绩表：老数据自动补齐
    s.className=s.className||classNameOf(s,i);
    s.classLink=s.classLink||('https://edu.example.com/class/'+s.id);
    s.mentor=s.mentor||(['周老师','郑老师','许老师','沈老师'][i%4]);
    /* V25 迁移：仅重排示例课（id=SC-Sxx-n）的日期，不碰手工录入/已核销的课 */
    if(!data.calV25Migrated){
      const fresh=saDefaultSchedule(s,classIndex[s.className]||0);
      (s.schedule||[]).forEach(c=>{
        const m=/^SC-(.+)-(\d+)$/.exec(c.id||'');
        if(m&&fresh[+m[2]]){ c.date=fresh[+m[2]].date; c.time=fresh[+m[2]].time; c.week=fresh[+m[2]].week; c.name=fresh[+m[2]].name; }
      });
    }
    s.schedule=s.schedule||saDefaultSchedule(s,classIndex[s.className]||0);
    s.timetableLink=s.timetableLink||('https://edu.example.com/timetable/'+s.id);
    s.goods=s.goods||[]; s.payments=s.payments||[]; s.surveys=s.surveys||[]; s.trials=s.trials||[];
    s.sid=s.sid||('S'+(i+1<10?'0':'')+(i+1));
    s.phone=s.phone||('138****'+(1000+i*37%9000));
    s.seller=s.seller||(i%3===0?'陈老师':'—');
    s.subjects=s.subjects||(catOf(s)==='subject'?[String(s.program).replace(/^学科/,'')]:[s.program]);
    /* V5 新增字段：导师 / 考期 / 服务状态 / 签约与结项 / 开课通知 / 课消 / 附件 */
    s.examDate=s.examDate||(data.competitions||[]).find(c=>c.program===s.program)?.examDate||isoOffset(60+(i%30));
    s.serviceStatus=s.serviceStatus||((i%11===4||i%17===13)?'正常结项':i%13===6?'暂停服务':i%19===9?'转班':i%23===20?'退费':'服务中');
    s.signDate=s.signDate||(i%5===0?monthDate(3+(i%20)):shiftDateStr(today(),-60-(i%40)*3));
    s.endDate=s.endDate||(s.serviceStatus==='正常结项'?monthDate(5+(i%18)):'');
    s.startNotice=s.startNotice||shiftDateStr(s.schedule?.[0]?.date||today(),-7);
    s.consume=s.consume||[];
    s.files=s.files||[];
    /* V21.1：连续缺勤的学生补「未出勤(扣课时)」课消记录——出勤以真实记录统计后，
       缺勤必须有据可查（课消明细里能数出缺勤次数），同时保留评级差异化。幂等。 */
    if(!s.attSeeded){
      const n=Math.min(s.consecAbsent||0,2);
      for(let i=0;i<n;i++)s.consume.push({id:'CN-'+s.id+'-abs'+i,date:isoOffset(-4-i*3),
        lesson:s.className+' · 缺勤登记',teacher:s.mentor||s.manager,lessons:2,
        attendance:'未出勤(扣课时)',status:'未出勤(扣课时)',source:'手动登记'});
      s.attSeeded=true;
    }
    /* V26c：课消以档案核销记录为准 —— 一次性为本月「已完成」课表课次补正常出勤核销（幂等，带 scheduleId）。
       这样档案课消与课表一致，课时统计有据可查；班课按班级+日期+时段在统计层去重。 */
    if(!s.consumeSeeded){
      const owned=new Set((s.consume||[]).map(r=>r.scheduleId).filter(Boolean));
      (s.schedule||[]).forEach(c=>{
        if(c.status!=='已完成'||!isThisMonth(c.date)||owned.has(c.id))return;
        s.consume.push({date:c.date,time:c.time,lesson:c.name,lessons:String(scheduleHours(c.time)),
          teacher:c.teacher||s.mentor||s.manager,note:c.name,scheduleId:c.id,
          attendance:c.attendance||'正常出勤',status:c.attendance||'正常出勤',source:'课表自动匹配'});
      });
      s.consumeSeeded=true;
    }
  });
  /* V9：老数据只有 3 类跟进任务，按 9 类新口径重建，保留已完成的标记 */
  if(data.followUps==null) data.followUps=makeFollowUps(data);
  else{
    const hasAll=FOLLOW_TYPES.every(t=>(data.followUps||[]).some(f=>f.type===t));
    if(!hasAll){
      const doneKeys=new Set((data.followUps||[]).filter(f=>f.done).map(f=>f.type+'|'+f.sid+'|'+(f.compId||'')));
      const fresh=makeFollowUps(data);
      fresh.forEach(f=>{ if(doneKeys.has(f.type+'|'+f.sid+'|'+(f.compId||''))) f.done=true; });
      data.followUps=fresh;
    }
  }
  const dm=defaultTaskModules();
  data.taskModules={...dm,...(data.taskModules||{})};
  delete data.taskModules.dynamic;   // V26：星级动态规则不再使用
  /* V26：一次性清理历史自动生成的赛事服务/学情动作任务，只保留按课表的课前提醒/课后反馈、发布任务与促签任务 */
  if(!data.taskV26Migrated){
    data.followUps=(data.followUps||[]).filter(f=>f.type==='课前提醒'||f.type==='课后反馈');
    data.taskV26Migrated=true;
  }
  /* 任务发布：独立记录，老数据补空 */
  if(!Array.isArray(data.publishedTasks))data.publishedTasks=[];
  /* V6：评级通知 / 降星审批工单 / 任务完成日（老数据迁移补齐） */
  if(!Array.isArray(data.ratingNotices)) data.ratingNotices=[];
  if(!Array.isArray(data.demotions)) data.demotions=[];
  /* V15：文案简化迁移 —— 历史通知/工单里的「加权总分」统一改为「总分」 */
  [...(data.ratingNotices||[]),...(data.demotions||[])].forEach(x=>{
    if(typeof x.reason==='string')x.reason=x.reason.replace(/加权总分/g,'总分');
  });
  if(!data.taskDoneAt||typeof data.taskDoneAt!=='object') data.taskDoneAt=null;
  /* V20：任务跟进状态扩展信息（报名方式 / 不报名原因），老数据补空 */
  if(!data.taskMeta||typeof data.taskMeta!=='object') data.taskMeta={};
  /* V7：沟通类型填写记忆 —— 汇总历史沟通类型，新增沟通时自动带入上次用过的类型 */
  if(!Array.isArray(data.commTypeMemory)||!data.commTypeMemory.length){
    const preset=['课后反馈','课前提醒','报名跟进','答疑','作业催收'];
    const hist=[];
    (data.students||[]).forEach(s=>(s.logs||[]).forEach(l=>{const t=String(l.t||'').trim();if(t&&!hist.includes(t))hist.unshift(t);}));
    data.commTypeMemory=[...new Set([...preset,...hist])];
  }
  data.calV25Migrated=true;   // V25 课表错峰迁移只跑一次
  /* V26c：老数据补档案核销记录（本月已完成课表课次），一次迁移；课消统计改以档案记录为准 */
  if(!data.consumeV26Migrated){
    (data.students||[]).forEach(s=>{
      s.consume=s.consume||[];
      const owned=new Set(s.consume.map(r=>r.scheduleId).filter(Boolean));
      (s.schedule||[]).forEach(c=>{
        if(c.status!=='已完成'||!isThisMonth(c.date)||owned.has(c.id))return;
        s.consume.push({date:c.date,time:c.time,lesson:c.name,lessons:String(scheduleHours(c.time)),
          teacher:c.teacher||s.mentor||s.manager,note:c.name,scheduleId:c.id,
          attendance:c.attendance||'正常出勤',status:c.attendance||'正常出勤',source:'课表自动匹配'});
      });
      s.consumeSeeded=true;
    });
    data.consumeV26Migrated=true;
  }
  /* V29：按《赛事清单+网址》幂等补全赛事。只补缺失项，绝不覆盖已有手工数据 */
  (function ensureCompSources(){
    const list=window.COMP_SOURCES||[]; if(!list.length)return;
    data.competitions=data.competitions||[];
    let seededAny=false;   /* V34：任意迁移发生即写回 localStorage */
    const catMap={'数学类':['考培类竞赛','数学竞赛'],'物理类':['考培类竞赛','物理竞赛'],
      '化学类':['考培类竞赛','化学竞赛'],'生物类':['考培类竞赛','生物竞赛'],
      '计算机类':['考培类竞赛','计算机竞赛'],'语言类':['考培类竞赛','语言学竞赛'],
      '法律类':['考培类竞赛','入学考'],'商科类':['项目类竞赛','商业竞赛'],
      '科创类':['项目类竞赛','科创竞赛'],'写作类':['项目类竞赛','写作竞赛'],
      '综合类':['项目类竞赛','综合类竞赛']};
    const exist=new Set(data.competitions.map(c=>String(c.srcName||c.name||'').trim()));
    list.forEach((s,i)=>{
      if(exist.has(s.name))return;
      exist.add(s.name);
      /* V34：优先按项目名精确识别（如 NEC / IEOC 属考培类·经济学竞赛），识别不到再按大类兜底 */
      const ci=catInfo(s.name), fallback=catMap[s.cat]||['项目类竞赛','综合类竞赛'];
      const [l1,l2]=(ci.l1&&ci.l1!=='未分类')
        ?[ci.l1,(ci.l2&&ci.l2!=='待补充')?ci.l2:fallback[1]]:fallback;
      const exam=(s.nodes||[]).filter(n=>n.date&&/考试|Exam|Final/i.test(n.n)).pop()?.date||shiftDateStr(today(),60);
      const c={id:'CS'+i,name:s.name,program:s.name,srcName:s.name,catGroup:s.cat,
        l1,l2,examDate:exam,color:'#5b57e8',status:'on',scoreLines:[],
        website:(s.sites[0]||{}).url||'',
        websites:(s.sites||[]).map(w=>({label:w.label,url:w.url})),
        rules:'',scripts:[],nodes:[],tasks:[],
        syncMeta:{sources:(s.sites||[]).map(w=>w.url),lastSync:''}};
      try{c.scripts=defaultCompScripts(c);}catch(e){}
      data.competitions.push(c);
    });
    /* 既有赛事补类别与同步源，保证同类别相邻；已有字段一律不动 */
    data.competitions.forEach(c=>{
      if(!c.catGroup){
        const l2=c.l2||'';
        c.catGroup=/数学/.test(l2)?'数学类':/物理/.test(l2)?'物理类':/化学/.test(l2)?'化学类'
          :/生物/.test(l2)?'生物类':/计算机/.test(l2)?'计算机类':/商/.test(l2)?'商科类'
          :/写作/.test(l2)?'写作类':/科创|建模/.test(l2)?'科创类':'综合类';
      }
      /* V34：纠正「商科类」一刀切造成的误归 —— NEC / IEOC / IEO 按项目名属考培类·经济学竞赛；
         仅作用于仍是大类兜底值的记录，用户手工改过的分类不动，necFixVer 保证只跑一次 */
      if(!c.necFixVer){
        const ci=catInfo(c.name||c.program||'');
        if(ci.l1==='考培类竞赛'&&ci.l2==='经济学竞赛'&&c.l1==='项目类竞赛'&&c.l2==='商业竞赛'){
          c.l1='考培类竞赛';c.l2='经济学竞赛';seededAny=true;
        }
        c.necFixVer=1;seededAny=true;
      }
      c.nodes=c.nodes||[]; c.tasks=c.tasks||[];
      if(!c.syncMeta)c.syncMeta={sources:(c.websites||[]).map(w=>w.url).filter(Boolean),lastSync:''};
    });
    /* V32：页面加载即自动装载官方快照（规则 + 节点 + DDL + 缺口原因 + 赛季时间线），无需手动同步。
       幂等：nodeSeedVer=7；用户手工改过的节点(edited)、规则(rulesEdited)一律不覆盖。
       v7 刷新官方确证候选，并清掉上一版把中国赛区日期错配到海外赛区的 fetch 日期。 */
    const byName=new Map(list.map(s=>[s.name,s]));
    const SEED_VER=7;
    data.competitions.forEach(c=>{
      c.nodes=c.nodes||[];
      c.nodes.forEach(n=>{ if(n.review){delete n.review;seededAny=true;} });
      const s=byName.get(String(c.srcName||c.name||'').trim());
      if(s){
        /* 规则：只在用户没在「编辑资料」里手工改过时铺入 */
        if(s.rules && !c.rulesEdited){
          c.rules=s.rules; c.rulesSrc=s.rulesSrc||'';
          c.rulesNote=s.rulesNote||''; c.cycle=s.cycle||''; c.season=s.season||'';
        }
        /* 官网赛季时间线：信息展示，与 DDL 口径严格分离 */
        c.compTimeline=s.timeline||[];
        const srcNodes=new Map((s.nodes||[]).map(n=>[n.n,n]));
        c.nodes.forEach(n=>{
          const sn=srcNodes.get(n.n); if(!sn||n.edited)return;   /* 人工改过的一律不动 */
          /* v6：快照已判定为错配（本地有 fetch 日期、官方快照该赛区为空）→ 清回待确认 */
          if((c.nodeSeedVer||0)<7 && !sn.date && n.date && n.src==='fetch'){
            n.date=''; n.evidence=''; n.confidence=''; seededAny=true;
          }
          if(!n.date){
            if((c.nodeSeedVer||0)<7){
              /* 强制刷新：写入最新快照的候选与原因分类 */
              n.candidates=sn.candidates||[]; n.reason=sn.reason||'';
              n.reasonType=sn.reasonType||'notpublished'; seededAny=true;
            }else{
              if(sn.reason&&!n.reason){n.reason=sn.reason;seededAny=true;}
              if(sn.candidates&&!n.candidates){n.candidates=sn.candidates;seededAny=true;}
            }
          }
          if(!n.zone&&sn.zone)n.zone=sn.zone;
          if(!n.site&&sn.site)n.site=sn.site;
        });
      }
      if(c.nodeSeedVer===SEED_VER)return;
      if(!s){c.nodeSeedVer=SEED_VER;return;}
      c.nodes=c.nodes.filter(n=>!n.auto||n.edited);   /* 手工新建/改过的节点一律保留 */
      const have=new Set(c.nodes.map(x=>x.n));
      (s.nodes||[]).forEach(n=>{
        if(have.has(n.n))return; have.add(n.n);
        c.nodes.push({n:n.n,date:n.date||'',done:false,auto:true,
          src:n.src||'pending',zone:n.zone||'',site:n.site||'',
          reason:n.reason||'',reasonType:n.reasonType||'notpublished',
          candidates:n.candidates||[],evidence:n.evidence||'',syncedAt:today()});
      });
      c.nodes.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
      c.nodeSeedVer=SEED_VER; seededAny=true;
    });
    /* V32：清理内置示例赛事（C1~C5）里混进赛事时间线的「机构内部教学节点」。
       这批赛事由 seedData() 用 d(±n) 生成，节点是基础班开课 / 模考 / 考前冲刺 / 入学基线测
       等教学服务安排，并非官方赛事节点；日期随首次打开时间固化，与真实赛季脱节
       （AMC10 的「正式考试」被写成 2027-01 才考，实际 2026-11-05/06 已考完）。
       幂等：demoFixVer；用户手工改过的节点(edited)一律保留。 */
    const DEMO_INTERNAL=/基础班开课|第[一二]次模考|考前冲刺|入学基线测|阶段测|模考卷/;
    const AMC_OFFICIAL={'报名截止':'2026-10-26','正式考试':'2026-11-06','出分':''};
    const AMC_EVIDENCE='MAA《2026-2027 AMC 8/10/12 Official Rules and Policies》及中国赛区承办方 2026-27 赛程公告';
    data.competitions.forEach(c=>{
      if(c.srcName||!/^C[1-5]$/.test(c.id||''))return;
      if(c.demoFixVer===2)return;
      c.nodes=(c.nodes||[]).filter(n=>!DEMO_INTERNAL.test(n.n||''));
      if(/AMC1[02].*2026/.test(c.name||'')){
        c.nodes.forEach(n=>{
          if(n.edited||!Object.prototype.hasOwnProperty.call(AMC_OFFICIAL,n.n))return;
          n.date=AMC_OFFICIAL[n.n]; n.src='verified'; n.evidence=AMC_EVIDENCE;
          n.done=!!n.date && n.date<today();
          if(!n.date){
            n.reason='官方仅注明竞赛结束后 6-8 周查分，未公布具体成绩发布日期';
            n.reasonType='notpublished';
          }else{ n.reason=''; n.reasonType=''; }
        });
        c.examDate='2026-11-06';
      }
      c.nodes.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
      c.demoFixVer=2; seededAny=true;
    });
    data.compDataMeta=window.COMP_DATA_META||null;
    if(seededAny){ try{ localStorage.setItem(LS_KEY, JSON.stringify(data)); }catch(e){} }
  })();
  state=data;
  /* V18：评分依据统一为次数口径 —— 历史通知按当前学生教务明细重算指标与依据文本 */
  (data.ratingNotices||[]).forEach(n=>{
    const s=(data.students||[]).find(x=>x.id===n.studentId);
    if(!s)return;
    n.metrics=starMetrics(s);
    n.reason=starReasonText(s);
  });
  seedStarGovernance();     // 演示通知与各阶段审批工单（幂等）
  refreshAllStars();        // V6 星级引擎：升星即时生效，降星只生成工单
  if(!state.taskDoneAt) state.taskDoneAt=makeTaskDoneAt();
  syncScheduleFollowUps();  // V25：课前提醒(课前1天)/课后反馈(课后2天)按课表生成
  return data;
}
function save(){ localStorage.setItem(LS_KEY, JSON.stringify(state)); }
state=load();

/* ============================================================
   通用片段
   ============================================================ */
function homeworkCell(s){
  const fs=s.homeworkFiles||[]; if(!fs.length) return '<span style="color:var(--ink3)">—</span>';
  const f=fs[0];
  const link=f.kind==='image'
    ? `<button class="btn btn-ghost btn-sm" data-openfiles="${s.id}" title="查看图片作业">图片作业</button>`
    : `<a class="hw-link" href="${f.url||'#'}" target="_blank" rel="noopener" title="打开在线文档">${trim2(f.name,10)}</a>`;
  return link+(fs.length>1?`<button class="hw-more" data-openfiles="${s.id}" title="查看全部附件">+${fs.length-1}</button>`:'');
}
const MOD_LABEL={race:'赛事',dynamic:'动态管理',promo:'促签',basic:'基础服务',renew:'续费跟进'};
function recentTaskOf(s){
  const open=allModuleTasks().filter(t=>t.assign.some(a=>a.id===s.id)&&taskStatus(t.id,s.id)!=='done');
  const upcoming=open.filter(t=>daysUntil(t.due)>=0).sort((a,b)=>daysUntil(a.due)-daysUntil(b.due));
  if(upcoming.length) return upcoming[0];
  return open.sort((a,b)=>daysUntil(b.due)-daysUntil(a.due))[0]||null;
}
function recentTaskCell(s){
  const t=recentTaskOf(s);
  if(!t) return '<span style="color:var(--ink3)">暂无待办</span>';
  const du=daysUntil(t.due);
  const time=du<0?`<span class="due-soon">逾期 ${Math.abs(du)} 天</span>`
    :du===0?'<span class="due-soon">今天</span>':`<span class="due-ok">剩 ${du} 天</span>`;
  const suffix=' · '+s.name;
  const title=t.title.endsWith(suffix)?t.title.slice(0,-suffix.length):t.title;
  return `<div class="recent-task"><div class="rt-top"><span class="tag sm mod-${t.module}">${MOD_LABEL[t.module]||'任务'}</span><span class="rt-title" title="${title}">${trim2(title,10)}</span></div><div class="rt-time">${time}</div></div>`;
}
function nextNodeText(s){
  const cs=(state.competitions||[]).filter(c=>c.status==='on'&&c.program===s.program);
  const nodes=cs.flatMap(c=>c.nodes.filter(n=>!n.done).map(n=>({...n,comp:c.name}))).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  if(nodes.length) return `${trim2(nodes[0].n,8)} · ${fmtDate(nodes[0].date)}`;
  if(isProject(s)) return s.nextHomework?trim2(s.nextHomework,12):'—';
  return s.examDate?`考试 ${fmtFullDate(s.examDate)}`:'—';
}
function noStudents(msg='当前筛选下暂无学生',colspan=9){ return `<tr><td colspan="${colspan}" style="text-align:center;color:var(--ink3);padding:30px">${msg}</td></tr>`; }
function followUpItems(){
  const out=(state.followUps||[]).filter(f=>!f.done).map(f=>{
    const s=state.students.find(x=>x.id===f.sid), c=compById(f.compId);
    /* 自定义标题（如「AMC10 模考节点」）用于展示，标准 type 仍用于归类统计 */
    return s?{...f,s,c,title:f.title||f.type,label:f.title||f.type,date:f.date,kind:f.type,type:f.type}:null;
  }).filter(Boolean);
  /* 任务发布：按学生展开为待办，完成状态走 taskProgress；用于总览跟进任务与近期任务 */
  (state.publishedTasks||[]).forEach(p=>{
    (p.sids||[]).forEach(sid=>{
      if(taskStatus(p.id,sid)==='done')return;
      const s=state.students.find(x=>x.id===sid); if(!s)return;
      out.push({id:p.id,pubId:p.id,sid,type:p.type,kind:p.type,title:p.title,label:p.title,
        note:p.note,date:p.due,s,c:null,done:false,published:true});
    });
  });
  return out;
}
/* V26：完成课前提醒/课后反馈后，自动在学生沟通记录形成一条动态（幂等：按 sourceId 去重） */
function logFollowToComm(f){
  if(!f||!/课前提醒|课后反馈/.test(f.type))return false;
  if(f.isClass)return false;   /* 班课课前提醒发学生群，不写入单个学生沟通记录 */
  const s=(state.students||[]).find(x=>x.id===f.sid); if(!s)return false;
  s.logs=s.logs||[];
  const src='SCF:'+f.id;
  if(s.logs.some(l=>l.sourceId===src))return false;
  const isPre=/课前/.test(f.type);
  const note=String(f.note||'');
  /* 从课表反查该课次序号（note 里的课次名可能被 slice 截断），兜底用 note 匹配 */
  const std=(state.students||[]).find(x=>x.id===f.sid);
  /* SCF ID 形如 SCF-{sid}-{courseId}-post，优先用 ID 精确匹配课次，避免班课同名前缀取错 */
  const m=/^SCF-([^-]+)-(.+)-(pre|post)$/.exec(f.id);
  const courseId=m?m[2]:null;
  const courseObj=(std?.schedule||[]).find(c=>c.id===courseId)||(std?.schedule||[]).find(c=>('SCF-'+f.sid+'-'+c.id+'-'+(isPre?'pre':'post'))===f.id);
  const lessonNo=courseObj?courseObj.name.match(/第\s*\d+\s*次课/)?.[0]:(note.match(/第\s*\d+\s*次课/)?.[0]||'');
  const course=courseObj?courseObj.name.replace(/\s*·\s*第\s*\d+\s*次课.*$/,'').trim():note.replace(/^[^：]*·\s*/,'').replace(/\s*·\s*第\s*\d+\s*次课.*$/,'').trim();
  const detail=[course,lessonNo||'本次课'].filter(Boolean).join(' · ');
  s.logs.unshift({
    date:today(),
    t:isPre?'课前提醒':'课后反馈',
    c:(isPre?'已完成课前提醒：':'已完成课后反馈：')+(detail||note||'本次课'),
    sourceId:src, auto:true, lessonNo
  });
  return true;
}
function followTypeTag(t){
  const m=FOLLOW_MODULE[t]||'basic', idx=Math.max(0,FOLLOW_TYPES.indexOf(t));
  const sc=t==='课前提醒'?' fu-pre':t==='课后反馈'?' fu-post':'';
  return `<span class="fu-tag fu-${m} fu-${idx}${sc}">${t}</span>`;
}
/* V9：9 类任务轮流各取 1 条，避免列表被同一类逾期任务占满 */
function pickMixed(list,perType,total){
  const groups=FOLLOW_TYPES.map(t=>list.filter(x=>x.type===t));
  const out=[];
  for(let i=0;i<perType;i++) groups.forEach(g=>{ if(g[i])out.push(g[i]); });
  return out.sort((a,b)=>daysUntil(a.date)-daysUntil(b.date)).slice(0,total);
}
/* 名单行：外部不展示头像与学校名，点击详情才展示 */
function personCell(s,extra=''){
  return `<div class="person-cell"><div class="person-name">${s.name}</div><div class="person-sub">${s.program} · ${s.grade} ${extra}</div></div>`;
}

/* ============================================================
   PAGE RENDERERS
   ============================================================ */
/* V5 学管服务数据：当前服务人数 / 当月新签 / 当月结项 + 名单导出 */
/* V16：学管归属组别（未匹配的学管按展示顺序轮流归入三组，保证名单导出仍可追溯） */
const MANAGER_GROUPS=[['李老师','程程组'],['王老师','晓云组'],['张老师','聪聪组']];
const MANAGER_GROUP_ORDER=['程程组','晓云组','聪聪组'];
function groupOfManager(mgr,idx){ return (MANAGER_GROUPS.find(x=>x[0]===mgr)||[])[1]||MANAGER_GROUP_ORDER[(idx||0)%MANAGER_GROUP_ORDER.length]; }
function managerStats(){
  const map=new Map();
  state.students.forEach(s=>{
    const m=s.manager||'未分配';
    if(!map.has(m))map.set(m,{manager:m,serving:0,newSign:0,ended:0,total:0});
    const o=map.get(m); o.total++;
    if(s.serviceStatus==='服务中')o.serving++;
    if(isThisMonth(s.signDate))o.newSign++;
    if(s.serviceStatus==='正常结项'&&isThisMonth(s.endDate))o.ended++;
  });
  const rows=[...map.values()].sort((a,b)=>b.serving-a.serving);
  rows.forEach((o,i)=>{o.group=groupOfManager(o.manager,i);});
  return rows;
}
function renderManagerPanel(){
  const rows=managerStats().map(o=>`<tr>
    <td><span class="mgr-group g${MANAGER_GROUP_ORDER.indexOf(o.group)+1}">${saEsc(o.group)}</span></td>
    <td><b>${saEsc(o.manager)}</b></td>
    <td class="mgr-num">${o.serving}</td><td class="mgr-num">${o.newSign}</td><td class="mgr-num">${o.ended}</td>
    <td><button class="btn btn-ghost btn-sm" data-exportmgr="${saEsc(o.manager)}">导出名单 →</button></td></tr>`).join('');
  return `<div class="card mgr-card">
    <div class="sec-head"><div class="sec-title">学管服务数据 <span class="hint">按组别 · 学管汇总 · 本月口径</span></div>
      <button class="btn btn-primary btn-sm" data-exportmgr="__all__">一键导出全部名单</button></div>
    <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>组别</th><th>学管</th><th>当前服务人数</th><th>当月新签学生数</th><th>当月结项学生数</th><th>学生名单</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="mgr-foot">当前服务人数 = 服务状态「服务中」；当月新签 / 结项按签约、结项日期归属月份统计。</div>
  </div>`;
}
/* V26：学管服务数据导出为多 Sheet Excel（SpreadsheetML）：当前服务 / 当月新签 / 当月结项 */
function exportManagerRoster(mgr){
  const all=state.students.slice().sort(compareStudents);
  const list=mgr==='__all__'?all:all.filter(s=>(s.manager||'未分配')===mgr);
  const gmap={}; managerStats().forEach(o=>{gmap[o.manager]=o.group;});
  const head=['组别','学管','学生','竞赛线','班级','服务状态','签约日期','结项日期','开课通知时间'];
  const sheets=[
    ['当前服务',list.filter(s=>s.serviceStatus==='服务中')],
    ['当月新签',list.filter(s=>isThisMonth(s.signDate))],
    ['当月结项',list.filter(s=>s.serviceStatus==='正常结项'&&isThisMonth(s.endDate))]
  ];
  const xe=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const cell=v=>`<Cell><Data ss:Type="String">${xe(v)}</Data></Cell>`;
  const xml='<?xml version="1.0" encoding="UTF-8"?>'+
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'+
    sheets.map(([name,rows])=>`<Worksheet ss:Name="${xe(name)}"><Table>`+
      `<Row>${head.map(cell).join('')}</Row>`+
      rows.map(s=>`<Row>${[gmap[s.manager]||'—',s.manager,s.name,s.program,s.className,s.serviceStatus,s.signDate,s.endDate,s.startNotice].map(cell).join('')}</Row>`).join('')+
      `</Table></Worksheet>`).join('')+'</Workbook>';
  downloadBlob('\uFEFF'+xml,`学管服务数据_${mgr==='__all__'?'全部':mgr}_${today()}.xls`,'application/vnd.ms-excel;charset=utf-8');
  toast(`已导出三个工作表：${sheets.map(([n,r])=>n+' '+r.length+' 人').join(' / ')}`);
}

/* ---------- V5.1 课时统计：班课去重 + 导师/学管/竞赛口径 + 导出 ---------- */
let hoursDim='mentor', hoursComp='all', hoursQ='';
/* 课时统计时间筛选：日历选起止日期，默认本月 */
let hoursFrom='', hoursTo='';
function hoursRangeInit(){
  const d=new Date(), y=d.getFullYear(), m=d.getMonth()+1;
  const last=new Date(y,m,0).getDate();
  hoursFrom=`${y}-${String(m).padStart(2,'0')}-01`;
  hoursTo=`${y}-${String(m).padStart(2,'0')}-${String(last).padStart(2,'0')}`;
}
function hoursInRange(date){
  const d=String(date||'').slice(0,10); if(!d)return false;
  return (!hoursFrom||d>=hoursFrom)&&(!hoursTo||d<=hoursTo);
}
function hoursRangeLabel(){
  return `${hoursFrom||'不限'} ~ ${hoursTo||'不限'}`;
}
/* ClassIn 风格日期范围选择器 —— 双月日历点选起止 */
let hrsPickerMonth='';          // 面板当前显示的月份 YYYY-MM（左月）
let hrsPickingStart=true;       // 下一次点击是选起始(true)/结束(false)
let hrsDraftFrom='', hrsDraftTo='';
function hrsPickerOpen(){
  hrsDraftFrom=hoursFrom; hrsDraftTo=hoursTo;
  hrsPickingStart=true;
  hrsPickerMonth=hoursFrom?hoursFrom.slice(0,7):`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}`;
  hrsPickerRender();
  const pop=$('#hoursPicker'); if(pop)pop.style.display='block';
}
function hrsPickerClose(){ const pop=$('#hoursPicker'); if(pop)pop.style.display='none'; }
function hrsMonthShift(delta){
  const [y,m]=hrsPickerMonth.split('-').map(Number);
  const d=new Date(y,m-1+delta,1);
  hrsPickerMonth=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  hrsPickerRender();
}
function hrsPickerRender(){
  const pop=$('#hoursPicker'); if(!pop)return;
  const [y,m]=hrsPickerMonth.split('-').map(Number);
  const monthLabel=d=>`${d.getFullYear()} 年 ${d.getMonth()+1} 月`;
  const buildMonth=(yy,mm)=>{
    const first=new Date(yy,mm-1,1), days=new Date(yy,mm,0).getDate(), start=first.getDay();
    let cells='';
    for(let i=0;i<start;i++)cells+='<span class="hrs-cal-cell blank"></span>';
    const todayStr=today();
    for(let day=1;day<=days;day++){
      const ds=`${yy}-${String(mm).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      let cls='hrs-cal-cell';
      if(ds===todayStr)cls+=' today';
      if(hrsDraftFrom&&hrsDraftTo&&ds>=hrsDraftFrom&&ds<=hrsDraftTo)cls+=' in-range';
      if(ds===hrsDraftFrom||ds===hrsDraftTo)cls+=' sel';
      cells+=`<span class="${cls}" data-hrs-day="${ds}">${day}</span>`;
    }
    return `<div class="hrs-cal-month"><div class="hrs-cal-title">${monthLabel(new Date(yy,mm-1,1))}</div><div class="hrs-cal-week"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div><div class="hrs-cal-grid">${cells}</div></div>`;
  };
  const d2=new Date(y,m,1);   // 下一月
  const quick=[['本月',()=>hoursRangeInit()],['近7天',()=>{hoursFrom=isoOffset(-6);hoursTo=today();}],['近30天',()=>{hoursFrom=isoOffset(-29);hoursTo=today();}],['清空',()=>{hoursFrom='';hoursTo='';}]];
  pop.innerHTML=`
    <div class="hrs-cal-top"><button class="hrs-cal-nav" data-hrs-nav="-1" title="上个月">‹</button><button class="hrs-cal-nav" data-hrs-nav="1" title="下个月">›</button></div>
    <div class="hrs-cal-months">${buildMonth(y,m)}${buildMonth(d2.getFullYear(),d2.getMonth()+1)}</div>
    <div class="hrs-cal-quick">${quick.map(([label],i)=>`<button data-hrs-quick="${i}">${label}</button>`).join('')}</div>
    <div class="hrs-cal-foot"><span>已选：${hrsDraftFrom||'—'} ~ ${hrsDraftTo||'—'}</span><button class="btn btn-primary btn-sm" data-hrs-done>确定</button></div>`;
  // 绑定快捷按钮回调（闭包保存）
  pop._quickFns=quick.map(x=>x[1]);
}
function hrsPickDay(ds){
  if(hrsPickingStart){hrsDraftFrom=ds;hrsDraftTo='';hrsPickingStart=false;}
  else{
    if(ds<hrsDraftFrom){hrsDraftTo=hrsDraftFrom;hrsDraftFrom=ds;}
    else hrsDraftTo=ds;
    hrsPickingStart=true;
  }
  hrsPickerRender();
}
function hrsApplyDraft(){
  hoursFrom=hrsDraftFrom; hoursTo=hrsDraftTo;
  hoursTo=hrsDraftTo||hrsDraftFrom;   // 只选一天时起止同日
  hrsPickerClose(); refreshHoursPanel();
}
/* 课次实例：同一「班级 + 上课日期 + 时段」视为同一堂课，班课只计一次课时 */
/* V26c：课消以「学生档案 → 课消明细」的核销记录(s.consume)为唯一数据源。
   同一「班级 + 日期 + 时段」视为同一堂课，班课只计一次课时。
   注意：「在班人数」≠ 实到人数 —— 学生缺课但仍在班，课酬仍按在班人数分档。 */
/* 班级在班名册：按「班级 + 日期 + 时段」统计该堂课开课时的在班学生数。
   数据源是每名学生的课表课次，缺课学生照样在名册里；中途进班的学生只在其进班后的课次出现。 */
function classRosterAtSession(){
  const map=new Map();
  (state.students||[]).forEach(s=>{
    const cls=s.className||'未分班';
    const is1v1=/^1V1/.test(cls);
    (s.schedule||[]).forEach(c=>{
      if(!c.date)return;
      const key=[is1v1?('STU:'+s.id):cls, c.date, c.time||''].join('|');
      if(!map.has(key))map.set(key,new Set());
      map.get(key).add(s.id);
    });
  });
  return map;
}
/* 上课时段补全：部分补录的课消记录（如「未出勤(扣课时)」）只有日期没有时段，
   统一从课表按「班级 + 日期」取该课次时段；当日无课表时回退到该班级的常用时段。 */
function classTimeLookup(){
  const byDate=new Map(), byClass=new Map();
  (state.students||[]).forEach(s=>{
    const cls=s.className||'未分班';
    (s.schedule||[]).forEach(c=>{
      if(!c.date||!c.time)return;
      const dk=cls+'|'+c.date;
      if(!byDate.has(dk))byDate.set(dk,[]);
      if(!byDate.get(dk).includes(c.time))byDate.get(dk).push(c.time);
      if(!byClass.has(cls))byClass.set(cls,new Map());
      const f=byClass.get(cls); f.set(c.time,(f.get(c.time)||0)+1);
    });
  });
  const typical=new Map();
  byClass.forEach((freq,cls)=>{const top=[...freq.entries()].sort((a,b)=>b[1]-a[1])[0];if(top)typical.set(cls,top[0]);});
  return {byDate,typical};
}
function classSessions(){
  const roster=classRosterAtSession(), times=classTimeLookup();
  const map=new Map();
  (state.students||[]).forEach(s=>{
    const cls=s.className||'未分班', prog=s.program||'未分类', mgr=s.manager||'未分配', mentor=s.mentor||mgr;
    (s.consume||[]).forEach(r=>{
      if(!hoursInRange(r.date))return;                      // 按当前时间维度筛选
      const att=r.attendance||r.status||'';
      if(att==='未出勤(不扣课时)')return;                    // 不扣课时不产生课消
      const lessonH=Number(r.lessons)||0;
      if(lessonH<=0)return;                                 // 0 课时不计
      /* 缺时段的补录记录按课表补全，保证「日期 + 时间」完整，并与该课次正常记录合并 */
      let tm=String(r.time||'').trim();
      if(!tm){
        const cands=times.byDate.get(cls+'|'+r.date)||[];
        tm=cands[0]||times.typical.get(cls)||'时段未登记';
      }
      /* 班课按班级+日期+时段聚合（含上课时间）；1V1 用学生标识避免误并 */
      const is1v1=/^1V1/.test(cls);
      const key=[is1v1?('STU:'+s.id):cls, r.date, tm].join('|');
      if(!map.has(key))map.set(key,{key,program:prog,className:cls,date:r.date,time:tm,
        lesson:r.lesson||cls,lessons:lessonH,teacher:r.teacher||mentor,
        students:new Set(),rosterStudents:new Set(),managers:new Set(),headcount:0});
      const o=map.get(key);
      o.rosterStudents.add(s.id);                            // 有核销记录 ⇒ 该生当时在班（含缺课）
      if(!/未出勤/.test(att))o.students.add(s.id);           // 实到学生（仅用于「涉及学生数」）
      o.managers.add(mgr);
      /* 人工校正的在班人数优先 */
      const hc=Number(r.headcount??r.onClassCount??r.classSize);
      if(Number.isFinite(hc)&&hc>o.headcount)o.headcount=hc;
    });
  });
  const sessions=[...map.values()];
  sessions.forEach(o=>{
    /* 优先级：人工校正 > 该堂课课表名册 > 有核销记录在班学生 > 实到学生 */
    let rc=roster.get(o.key)?.size||0;
    if(!rc&&!/^1V1/.test(o.className)){
      const prefix=o.className+'|'+o.date+'|';              // 缺课核销可能没写时段，按同日同班名册兜底
      roster.forEach((v,k)=>{ if(k.startsWith(prefix))rc=Math.max(rc,v.size); });
    }
    o.headcount=o.headcount||rc||o.rosterStudents.size||o.students.size;
    delete o.rosterStudents;
  });
  return sessions.sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.time).localeCompare(String(b.time)));
}
function hoursSummary(list,dim){
  const map=new Map();
  list.forEach(o=>{
    const keys=dim==='mentor'?[o.teacher||'未分配']:[...(o.managers.size?o.managers:['未分配'])];
    keys.forEach(k=>{
      if(!map.has(k))map.set(k,{name:k,hours:0,sessions:0,students:new Set()});
      const m=map.get(k);m.hours+=o.lessons;m.sessions++;o.students.forEach(id=>m.students.add(id));
    });
  });
  return [...map.values()].sort((a,b)=>b.hours-a.hours);
}
/* 导师课时按「上课时在班人数」分列：1~9 人 / 10 人及以上。
   每一堂课按其当次在班人数归入唯一一列，课时只计一次，不随班级后续进人而回溯改写。 */
const HRS_HC_COLS=['1人课时','2人课时','3人课时','4人课时','5人课时','6人课时','7人课时','8人课时','9人课时','10人及以上课时'];
function hoursHeadcountRows(list){
  const map=new Map();
  list.forEach(o=>{
    const teacher=o.teacher||'未分配';
    if(!map.has(teacher))map.set(teacher,{name:teacher,total:0,buckets:Array(10).fill(0),noHeadcount:0});
    const m=map.get(teacher), hrs=Number(o.lessons)||0, hc=Number(o.headcount)||0;
    m.total+=hrs;
    if(hc>=10)m.buckets[9]+=hrs;
    else if(hc>=1)m.buckets[hc-1]+=hrs;
    else m.noHeadcount+=hrs;   // 缺课核销等无在班人数记录：计入总课时，但不归入人数列
  });
  return [...map.values()].sort((a,b)=>b.total-a.total);
}
function hoursByProgram(list){
  const map=new Map();
  list.forEach(o=>{
    if(!map.has(o.program))map.set(o.program,{program:o.program,hours:0,sessions:0,students:new Set()});
    const m=map.get(o.program);m.hours+=o.lessons;m.sessions++;o.students.forEach(id=>m.students.add(id));
  });
  return [...map.values()].sort((a,b)=>b.hours-a.hours);
}
/* V7：按参考表版式 —— 顶部搜索 + 双导出、汇总表、7 列平铺明细（含导师/班级）+ 底部「总共」行 */
function hoursCompOptions(){
  return [...new Set(classSessions().map(o=>o.program))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
}
function hoursFiltered(){
  const q=hoursQ.trim().toLowerCase();
  let list=classSessions();
  if(hoursComp!=='all')list=list.filter(o=>o.program===hoursComp);
  if(q)list=list.filter(o=>[o.program,o.className,o.lesson,o.teacher,[...o.managers].join(' '),o.date,o.time].join(' ').toLowerCase().includes(q));
  return list;
}
function renderHoursSumTable(list,dim){
  const sum=hoursSummary(list,dim), totalHours=list.reduce((a,o)=>a+o.lessons,0);
  const dimLabel=dim==='mentor'?'导师':'学管';
  const rows=sum.map(o=>`<tr><td><b>${saEsc(o.name)}</b></td><td class="hrs-num">${o.hours}</td><td class="hrs-num">${o.sessions}</td><td class="hrs-num">${o.students.size}</td></tr>`).join('')
    ||'<tr><td colspan="4" class="hrs-empty">当前筛选下暂无课消记录</td></tr>';
  const allStu=new Set(); list.forEach(o=>o.students.forEach(id=>allStu.add(id)));
  const foot=`<tfoot><tr class="hrs-total-row"><td>去重后合计</td><td class="hrs-num">${totalHours}</td><td class="hrs-num">${list.length}</td><td class="hrs-num">${allStu.size}</td></tr></tfoot>`;
  return `<div class="hrs-table-wrap"><table class="tbl hrs-sum-tbl"><thead><tr><th>${dimLabel}</th><th>${saEsc(hoursRangeLabel())} · 课消（课时）</th><th>课次数</th><th>涉及学生数</th></tr></thead><tbody>${rows}</tbody>${foot}</table></div>`;
}
/* 导师 × 在班人数课时矩阵（页面第一个板块） */
function renderHoursHeadcountTable(list){
  const rows=hoursHeadcountRows(list);
  const sums=Array(10).fill(0); let total=0,noHc=0;
  rows.forEach(r=>{ total+=r.total; r.buckets.forEach((v,i)=>sums[i]+=v); noHc+=r.noHeadcount; });
  const body=rows.map(r=>`<tr><td><b>${saEsc(r.name)}</b></td><td class="hrs-num">${r.total}</td>${r.buckets.map(v=>`<td class="hrs-num">${v||''}</td>`).join('')}<td class="hc-detail-cell"><button class="hc-view-btn" data-hrs-detail="${saEsc(r.name)}" title="查看 ${saEsc(r.name)} 的课时明细">查看</button></td></tr>`).join('')
    ||'<tr><td colspan="13" class="hrs-empty">当前筛选下暂无课消记录</td></tr>';
  const foot=`<tr><td>合计</td><td class="hrs-num">${total}</td>${sums.map(v=>`<td class="hrs-num">${v}</td>`).join('')}<td class="hc-detail-cell"></td></tr>`;
  return `<div class="hrs-table-wrap"><table class="tbl hrs-hc-tbl"><thead><tr><th rowspan="2" class="hc-col-1">导师</th><th rowspan="2" class="hc-col-2">总课时</th><th colspan="10">课时明细</th><th rowspan="2" class="hc-col-detail">明细</th></tr><tr>${HRS_HC_COLS.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>`;
}
/* 每位导师行的「查看」：只展示该导师构成左侧各分档数字的逐课次明细 */
function openHoursDetailModal(teacher){
  const list=hoursFiltered().filter(o=>(o.teacher||'未分配')===teacher).slice().sort((a,b)=>
    String(a.className).localeCompare(String(b.className),'zh-CN')||
    String(a.date).localeCompare(String(b.date))||String(a.time).localeCompare(String(b.time)));
  const groups=new Map();
  list.forEach(o=>{ if(!groups.has(o.className))groups.set(o.className,[]); groups.get(o.className).push(o); });
  const total=list.reduce((s,o)=>s+(Number(o.lessons)||0),0);
  const rows=[...groups.entries()].map(([cls,arr])=>arr.map((o,i)=>
    `<tr>${i===0?`<td rowspan="${arr.length}" class="hcd-cls"><b>${saEsc(cls)}</b></td>`:''}`+
    `<td>${saEsc(o.date+' '+(o.time||''))}</td>`+
    `<td class="hrs-num">${Number(o.headcount)||0}</td>`+
    `<td class="hrs-num">${Number(o.lessons)||0}</td></tr>`).join('')).join('');
  const table=list.length
    ? `<div class="hrs-table-wrap"><table class="tbl hrs-detail-modal-tbl"><thead><tr><th>班级</th><th>上课时间</th><th>在班人数</th><th>课时</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="hrs-total-row"><td colspan="3">合计（${list.length} 堂课）</td><td class="hrs-num">${total}</td></tr></tfoot></table></div>`
    : '<div class="hrs-empty">当前筛选下暂无课消记录</div>';
  openModal('课时明细 · '+teacher+' · '+hoursRangeLabel(),
    `<div class="hrs-modal-wrap">${table}</div>`,
    [{t:'关闭',cls:'btn-ghost',fn:closeModal}],{wide:true});
}
/* 课消明细分类：竞赛类别（考培类 / 项目类 / 学科类 / 其他）+ 一级 / 二级分类
   赛事记录上人工改过的一级/二级分类优先，否则回退自动识别 */
function hoursProgramCatInfo(program){
  const info=catInfo(program);
  const comps=(state.competitions||[]).filter(c=>c.program===program);
  const comp=comps.find(c=>c.l1&&c.l1!=='未分类')||comps[0];
  const l1=comp?.l1||info.l1||'未分类';
  let l2=comp?.l2||info.l2||'';
  if(l2==='待补充')l2='';
  const biz=(state.taxonomy.categories||[]).find(c=>c.name===l1)?.biz||info.cat;
  const cat=(l1==='未分类'||!['exam','project','subject'].includes(biz))
    ?{key:'other',label:'其他'}
    :{key:biz,label:{exam:'考培类',project:'项目类',subject:'学科类'}[biz]};
  return {cat,l1,l2:l2||'-'};
}
function hoursProgramCat(program){ return hoursProgramCatInfo(program).cat; }
/* V33：一级分类按系统分类色上色，改分类配色时表格自动跟随 */
function l1TagStyle(l1){
  const c=(state.taxonomy.categories||[]).find(x=>x.name===l1);
  const hex=/^#[0-9a-f]{6}$/i.test(c?.color||'')?c.color:'#6b7280';
  return `background:${hex}1f;color:${hex};border:1px solid ${hex}38`;
}
/* V35：课消明细改为左右两张并排卡片
   左卡片「按竞赛」：保留一级/二级分类 + 竞赛名称 + 课时 / 课次 / 在服务人数
   右卡片「按二级分类」：不出现竞赛名称，横向表头 一级分类 / 二级分类 / 课时课次 / 在服务人数，纵向为类别名称
   两表共用同一份 list 与「服务中」学生口径；合计按表内竞赛的学生 id 去重，与各行自洽 */
function hoursDetailStats(list){
  /* 在服务人数口径：服务状态「服务中」的学生，按其 program 归集，按学生 id 去重 */
  const servingByProgram=new Map();
  (state.students||[]).forEach(s=>{
    if((s.serviceStatus||'服务中')!=='服务中')return;
    const p=s.program||'未分类';
    if(!servingByProgram.has(p))servingByProgram.set(p,new Set());
    servingByProgram.get(p).add(s.id);
  });
  const comps=new Map();
  list.forEach(o=>{
    if(!comps.has(o.program)){
      const ci=hoursProgramCatInfo(o.program);
      comps.set(o.program,{program:o.program,cat:ci.cat,l1:ci.l1,l2:ci.l2,hours:0,sessions:0});
    }
    const m=comps.get(o.program);m.hours+=o.lessons;m.sessions++;
  });
  return {comps,servingByProgram};
}
function renderHoursDetailTable(list){
  const {comps,servingByProgram}=hoursDetailStats(list);
  const CAT_ORDER={exam:0,project:1,subject:2,other:3};
  const cmp=(a,b)=>(CAT_ORDER[a.cat.key]??9)-(CAT_ORDER[b.cat.key]??9)
    ||String(a.l1).localeCompare(String(b.l1),'zh-CN')
    ||String(a.l2).localeCompare(String(b.l2),'zh-CN')
    ||String(a.program||'').localeCompare(String(b.program||''),'zh-CN');
  const allServing=new Set();
  comps.forEach(o=>(servingByProgram.get(o.program)||[]).forEach(id=>allServing.add(id)));
  const totalHours=list.reduce((a,o)=>a+o.lessons,0);
  const dual=(h,s)=>`<b>${h}</b><span class="hrs-u">课时</span><em>/</em><b>${s}</b><span class="hrs-u">课次</span>`;

  /* 左：按竞赛，一行一个竞赛 */
  const compRows=[...comps.values()].sort(cmp).map(o=>`<tr>
    <td><span class="hrs-l1-tag" style="${l1TagStyle(o.l1)}">${saEsc(o.l1)}</span></td>
    <td>${saEsc(o.l2)}</td>
    <td class="hrs-comp-name"><b>${saEsc(o.program)}</b></td>
    <td class="hrs-num">${o.hours}</td><td class="hrs-num">${o.sessions}</td>
    <td class="hrs-num">${servingByProgram.get(o.program)?.size||0}</td></tr>`).join('')
    ||'<tr><td colspan="6" class="hrs-empty">当前筛选下暂无课消记录</td></tr>';
  const compFoot=`<tfoot><tr class="hrs-total-row"><td colspan="3">总共</td><td class="hrs-num">${totalHours}</td><td class="hrs-num">${list.length}</td><td class="hrs-num">${allServing.size}</td></tr></tfoot>`;
  const left=`<div class="card hours-card hrs-mini-card">
    <div class="hrs-subtitle hrs-mini-title">按竞赛</div>
    <div class="hrs-table-wrap"><table class="tbl hrs-detail-tbl"><thead><tr><th>一级分类</th><th>二级分类</th><th>竞赛名称</th><th>课时</th><th>课次数</th><th>在服务人数</th></tr></thead><tbody>${compRows}</tbody>${compFoot}</table></div>
  </div>`;

  /* 右：按一级+二级分类汇总，同一类别下的竞赛合并，学生按 id 去重 */
  const cats=new Map();
  comps.forEach(o=>{
    const key=o.l1+'\u0001'+o.l2;
    if(!cats.has(key))cats.set(key,{cat:o.cat,l1:o.l1,l2:o.l2,hours:0,sessions:0,ids:new Set()});
    const g=cats.get(key);
    g.hours+=o.hours;g.sessions+=o.sessions;
    (servingByProgram.get(o.program)||[]).forEach(id=>g.ids.add(id));
  });
  const catRows=[...cats.values()].sort(cmp).map(o=>`<tr>
    <td><span class="hrs-l1-tag" style="${l1TagStyle(o.l1)}">${saEsc(o.l1)}</span></td>
    <td class="hrs-cat-name"><b>${saEsc(o.l2)}</b></td>
    <td class="hrs-num hrs-dual">${dual(o.hours,o.sessions)}</td>
    <td class="hrs-num">${o.ids.size}</td></tr>`).join('')
    ||'<tr><td colspan="4" class="hrs-empty">当前筛选下暂无课消记录</td></tr>';
  const catFoot=`<tfoot><tr class="hrs-total-row"><td colspan="2">总共</td><td class="hrs-num hrs-dual">${dual(totalHours,list.length)}</td><td class="hrs-num">${allServing.size}</td></tr></tfoot>`;
  const right=`<div class="card hours-card hrs-mini-card">
    <div class="hrs-subtitle hrs-mini-title">按二级分类</div>
    <div class="hrs-table-wrap"><table class="tbl hrs-cat-tbl"><thead><tr><th>一级分类</th><th>二级分类</th><th>课时课次</th><th>在服务人数</th></tr></thead><tbody>${catRows}</tbody>${catFoot}</table></div>
  </div>`;
  return left+right;
}
function renderHoursPanel(){
  const comps=hoursCompOptions();
  if(hoursComp!=='all'&&!comps.includes(hoursComp))hoursComp='all';
  const list=hoursFiltered();
  return `<div class="card hours-card">
    <div class="hrs-toolbar">
      <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="hoursQ" value="${saEsc(hoursQ)}" placeholder="搜索导师 / 竞赛 / 学管"></div>
      <div class="hrs-actions">
        <div class="hrs-picker-wrap">
          <button class="hrs-range-btn" id="btnHoursRange" title="点击选择起止日期">
            <svg viewBox="0 0 24 24" width="15" height="15"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>
            <span>${saEsc(hoursRangeLabel())}</span>
          </button>
          <div class="hrs-picker-pop" id="hoursPicker" style="display:none"></div>
        </div>
        <div class="seg mini" id="hoursDim"><button data-hdim="mentor" class="${hoursDim==='mentor'?'active':''}">按导师</button><button data-hdim="manager" class="${hoursDim==='manager'?'active':''}">按学管</button></div>
        <select id="hoursCompFilter" class="export-task-sel" title="按竞赛筛选"><option value="all">全部竞赛</option>${comps.map(c=>`<option value="${saEsc(c)}" ${hoursComp===c?'selected':''}>${saEsc(c)}</option>`).join('')}</select>
        <button class="btn btn-ghost btn-sm" id="btnExportHoursAll">导出全部课时</button>
        <button class="btn btn-primary btn-sm" id="btnExportHours">导出当前筛选课时</button>
      </div></div>
    <div class="hrs-subtitle">导师课时分班型统计</div>
    <div id="hrsHeadcountWrap">${renderHoursHeadcountTable(list)}</div>
  </div>
  <div class="hrs-detail-section">
    <div class="hrs-subtitle">课消明细</div>
    <div id="hrsDetailWrap" class="hrs-detail-grid">${renderHoursDetailTable(list)}</div>
  </div>`;
}
/* 搜索框输入时只刷新两张表，避免重建导致输入焦点丢失 */
function refreshHoursTables(){
  const list=hoursFiltered();
  const hw=$('#hrsHeadcountWrap'),dw=$('#hrsDetailWrap');
  if(hw)hw.innerHTML=renderHoursHeadcountTable(list);
  if(dw)dw.innerHTML=renderHoursDetailTable(list);
}
function refreshHoursPanel(){ const w=$('#hoursPanelWrap'); if(w)w.innerHTML=renderHoursPanel(); }
function exportHours(scope){
  const all=classSessions();
  const list=scope==='all'?all:hoursFiltered();
  const sum=hoursSummary(list,hoursDim);
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const lines=[];
  const scopeTxt=scope==='all'?'全部竞赛 · 导出全部课时':`${hoursComp==='all'?'全部竞赛':hoursComp}${hoursQ?' · 搜索「'+hoursQ+'」':''} · 导出当前筛选课时`;
  lines.push([`课时统计（${hoursDim==='mentor'?'按导师':'按学管'} · ${scopeTxt} · ${hoursRangeLabel()} · 班课去重）`].map(esc).join(','));
  lines.push([hoursDim==='mentor'?'导师':'学管',`${hoursRangeLabel()} · 课消（课时）`,'课次数','涉及学生数'].map(esc).join(','));
  sum.forEach(o=>lines.push([o.name,o.hours,o.sessions,o.students.size].map(esc).join(',')));
  const allStu=new Set(); list.forEach(o=>o.students.forEach(id=>allStu.add(id)));
  lines.push(['去重后合计',list.reduce((a,o)=>a+o.lessons,0),list.length,allStu.size].map(esc).join(','));
  lines.push('');
  lines.push(['竞赛名称','上课时间','课时','在班人数（上课时）','课节名称','导师','班级'].map(esc).join(','));
  list.forEach(o=>lines.push([o.program,o.date+' '+o.time,o.lessons,o.headcount,o.lesson,o.teacher,o.className].map(esc).join(',')));
  lines.push(['总共','',list.reduce((a,o)=>a+o.lessons,0),allStu.size,'','',''].map(esc).join(','));
  downloadBlob('\uFEFF'+lines.join('\r\n'),`课时统计_${hoursFrom||'不限'}至${hoursTo||'不限'}_${scope==='all'?'全部':hoursDim==='mentor'?'按导师':'按学管'}_${today()}.csv`,'text/csv;charset=utf-8');
  toast(`已导出 ${list.length} 堂课、${list.reduce((a,o)=>a+o.lessons,0)} 课时`);
}
/* ---------- V5.2：课时统计独立板块（由总览看板迁出，统计逻辑保持不变） ---------- */
function renderHoursPage(){
  return `
  <div class="page-head"><div class="page-title">课时统计</div></div>
  <div id="hoursPanelWrap">${renderHoursPanel()}</div>`;
}

/* ============================================================
   V6 · 星级评定面板：评级通知 + 降星审批流
   ============================================================ */
function renderRatingNoticeSection(){
  const all=state.ratingNotices||[];
  const unread=all.filter(n=>!n.read).length;
  /* V25：无论哪个筛选，未读都排在前面；默认筛选为未读 */
  const list=all.filter(n=>noticeFilter==='all'||(noticeFilter==='unread'&&!n.read))
    .sort((a,b)=>(a.read?1:0)-(b.read?1:0)||String(b.date||'').localeCompare(String(a.date||'')));
  const rows=list.slice(0,8).map(n=>{
    const mt=n.metrics||{};
    /* V18：分数纯展示；依据入口只在星星上 —— 点击打开完整依据弹窗，悬停可快速预览次数口径 */
    const stars='★★★'.slice(0,n.star||0);
    return `<tr>
    <td><b>${saEsc(n.name)}</b><div class="im-sub">${saEsc(n.program)}</div></td>
    <td>${saEsc(n.manager)}</td>
    <td><span class="tag blue">${saEsc(n.kind)}</span> ${starBadge(n.star)}</td>
    <td class="rn-score-cell"><span class="rn-score"><b>${mt.total??'—'}</b><small>分</small><button class="rn-score-stars" data-rn-basis="${saEsc(n.id)}" title="点击查看评分依据">${stars||'☆'}</button>
      <i class="rn-score-tip"><b>评分依据</b><span class="rn-score-key">缺勤 ${mt.absent??'—'} 次 / 已结束课节 ${mt.endedLessons??'—'}</span><span class="rn-score-key">作业完成 ${mt.hwDone??'—'} 次 / 总作业次数 ${mt.hwTotal??'—'}</span><span>总分 ${mt.total??'—'} / 100 · 建议 ${mt.suggested??'—'} 星档</span><span>主动性「${mt.initiative||'—'}」 · 家长响应「${mt.parent||'—'}」 · 连续缺课 ${mt.consecAbsent??'—'} 次</span><em>${saEsc(n.reason||'')}</em></i></span></td>
    <td>${fmtDate(n.date)}</td>
    <td>${n.read?'<span class="tag soft">已读</span>':'<span class="tag amber">未读 · 待告知</span>'}</td>
    <td class="im-ops"><button class="btn btn-ghost btn-sm" data-rn-detail="${saEsc(n.id)}">评级依据 →</button>${n.read?'':`<button class="btn btn-ghost btn-sm" data-rn-read="${saEsc(n.id)}">标记已读</button>`}</td>
  </tr>`}).join('')||'<tr><td colspan="7" class="im-empty">当前筛选下暂无评级通知</td></tr>';
  return `<div class="card im-card rn-card">
    <div class="sec-head"><div class="sec-title">评级通知</div>
      <div class="seg mini" id="noticeFilter"><button data-nf="unread" class="${noticeFilter==='unread'?'active':''}">未读 ${unread}</button><button data-nf="all" class="${noticeFilter==='all'?'active':''}">全部 ${all.length}</button></div></div>
    <div class="im-tip">${ICON.check(14)} <span>满 2 节课系统首次定星 + 星级上升时通知</span></div>
    <div class="im-table-wrap"><table class="tbl rn-tbl"><thead><tr><th>学生</th><th>负责学管</th><th>评级结果</th><th>评分</th><th>通知日期</th><th>告知状态</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${list.length>8?`<div class="list-foot"><span>最近显示 8 条 · 共 ${list.length} 条通知</span></div>`:''}
  </div>`;
}
function dmFlowHTML(d){
  const cur=(DM_STATUS[d.status]||DM_STATUS.plan).step;
  return `<div class="dm-flow flow-${d.status}">${DM_STEPS.map((x,i)=>`<span class="dm-step ${i+1<cur?'on':''} ${i+1===cur?'cur':''}"><i>${i+1<cur?'✓':i+1}</i><span class="dm-step-label">${x}${i+1===cur?'<small>当前环节</small>':''}</span></span>`).join('')}</div>`;
}
/* V25：同一学生历史已结案的降星工单——再次降星时在卡片内展示处理记录 */
function dmHistoryHTML(d){
  const hist=(state.demotions||[]).filter(x=>x.studentId===d.studentId&&x.status==='done'&&x.id!==d.id);
  if(!hist.length)return '';
  return `<div class="dm-history">
    <div class="dm-history-head">历史处理记录 <span>${hist.length} 次</span></div>
    ${hist.map(h=>{
      const dec=h.decision;
      const result=dec?(dec.result==='approved'?`已降为 ${h.toStar} 星`:'维持原星级'):'已结案';
      const last=(h.timeline||[])[(h.timeline||[]).length-1];
      return `<div class="dm-history-item">
        <span class="dm-history-tag">${fmtDate(h.triggerDate||last?.at)}</span>
        <div><b>${h.fromStar}★ → ${h.toStar}★ · ${saEsc(result)}</b>
          <em>${saEsc(dec?.note||last?.note||'—')}</em></div>
      </div>`;
    }).join('')}
  </div>`;
}
function renderDemotionSection(){
  /* V25：只展示未结案工单；已结案的进入历史（再次降星提醒时在卡片内展示历史处理记录） */
  const all=(state.demotions||[]).filter(d=>d.status!=='done');
  const pill=(t,c)=>`<span class="dm-state st-${c}">${t}</span>`;
  const rows=all.slice(0,10).map(d=>{
    const st=DM_STATUS[d.status]||DM_STATUS.plan, stage=DM_STAGE[d.status]||DM_STAGE.plan;
    const late=!!(d.plan&&daysUntil(d.plan.deadline)<0&&d.status!=='done');
    const planTxt=d.plan?`${d.plan.days} 天 · 截止 ${fmtDate(d.plan.deadline)}${late?' · 已超时':''}`:'待提交';
    const reviewTxt=d.review?(d.review.ok?'执行动作 OK':'已打回重写'):'—';
    const fbResult=d.feedback?({good:'明显改善',partial:'部分改善',none:'未达预期'}[d.feedback.result]||'已反馈'):'';
    const fbTxt=d.feedback?(fbResult+' · '+trim2(d.feedback.note,18)):'待填写';
    const decTxt=d.decision?(d.decision.result==='approved'?`已降为 ${d.toStar} 星`:'维持原星级'):'—';
    /* V16：右侧四段状态统一用 pill 表达，避免不同颜色/文案混排造成层级混乱 */
    const s1=d.plan?(late?pill('已超时','red'):pill('已完成','green')):pill('待提交','amber');
    const s2=d.review?(d.review.ok?pill('已完成','green'):pill('已打回','red')):pill('待确认','blue');
    const s3=d.feedback?pill(fbResult,'amber'):(st.step>=4?pill('待提交','amber'):pill('未开始','gray'));
    const s4=d.decision?pill(d.decision.result==='approved'?'已降星':'维持原星级','green'):(st.step>=5?pill('待确认','purple'):pill('未开始','gray'));
    let ops='';
    if(d.status==='plan'&&starRole==='manager')ops=`<button class="btn dm-action act-${stage.tone}" data-dm-plan="${saEsc(d.id)}">${stage.btn} →</button>`;
    else if(d.status==='review'&&starRole==='supervisor')ops=`<button class="btn dm-action act-${stage.tone}" data-dm-review="${saEsc(d.id)}">${stage.btn} →</button>`;
    else if(d.status==='feedback'&&starRole==='manager')ops=`<button class="btn dm-action act-${stage.tone}" data-dm-feedback="${saEsc(d.id)}">${stage.btn} →</button>`;
    else if(d.status==='decide'&&starRole==='supervisor')ops=`<button class="btn dm-action act-${stage.tone}" data-dm-decide="${saEsc(d.id)}">${stage.btn} →</button>`;
    else if(d.status!=='done')ops=`<span class="dm-wait">等待${({plan:'学管提交计划',review:'主管确认动作',feedback:'学管写执行反馈',decide:'主管确认是否降星'})[d.status]||''}</span>`;
    /* V16：触发阶段突出红色条件框；执行期突出绿色进度框，两者互斥，层级更清晰 */
    const hits=dmHits(d), inExec=(st.step>=4&&!!d.plan);
    const icons=[ICON.chart(14),ICON.file(14),ICON.clock(14)];
    let alert='';
    if(inExec){
      const left=daysUntil(d.plan.deadline);
      alert=`<div class="dm-alert ok">
        <div class="dm-alert-head"><b>${ICON.check(14)} 执行期进行中 · ${left>=0?'剩 '+left+' 天':'已结束'}</b><span>请在执行期结束前填写学管反馈</span></div>
        <div class="dm-alert-body"><div class="dm-hit ok"><span class="dm-hit-ico">${ICON.clock(15)}</span><div><b>计划执行进度</b><em>${saEsc(d.plan.days||0)} 天/期 · 主管记录 · 执行截至 ${fmtDate(d.plan.deadline)}</em></div></div></div>
      </div>`;
    }else if(hits.length){
      alert=`<div class="dm-alert warn">
        <div class="dm-alert-head"><b>⚠ 该学生触及降星条件 共 ${hits.length} 项</b><span>请据此续写学习管理计划</span></div>
        <div class="dm-alert-body">${hits.map((h,i)=>`<div class="dm-hit"><span class="dm-hit-ico">${icons[i%icons.length]}</span><div><b>${saEsc(h.label)} <strong>${saEsc(h.value)}</strong></b><em>${saEsc(h.detail)}</em></div></div>`).join('')}</div>
      </div>`;
    }else{
      alert=`<div class="dm-alert neutral"><div class="dm-alert-head"><b>提示</b></div><div class="dm-alert-body">暂无明确量化条件，请结合学生近期表现撰写管理计划。</div></div>`;
    }
    return `<div class="dm-row">
      <div class="dm-main">
        <div class="dm-stu-head">
          <span class="dm-avatar av-${stage.avatar}">${saEsc(String(d.name||'学').slice(0,1))}</span>
          <div class="dm-stu-info">
            <div class="dm-stu-line"><b>${saEsc(d.name)}</b><span class="dm-star-flow">${starBadge(d.fromStar)}<i>→</i>${starBadge(d.toStar)}</span>
              <span class="dm-stage-tag stage-${stage.tone}">${stage.badge}</span>${late?'<span class="tag red">时效已超</span>':''}</div>
            <div class="dm-meta">${saEsc(d.program)} · ${saEsc(d.manager)}老师 · 批改 ${fmtDate(d.triggerDate)}</div>
          </div>
        </div>
        ${alert}
        ${dmHistoryHTML(d)}
        ${dmFlowHTML(d)}
      </div>
      <div class="dm-side">
        <div class="dm-side-head"><b>执行时效</b><span>学习管理计划</span></div>
        <div class="dm-kv"><div><span>学习管理计划</span><b>${saEsc(planTxt)}</b></div>${s1}</div>
        <div class="dm-kv"><div><span>主管确认执行动作</span><b>${saEsc(reviewTxt)}</b></div>${s2}</div>
        <div class="dm-kv"><div><span>学员执行反馈</span><b>${saEsc(fbTxt)}</b></div>${s3}</div>
        <div class="dm-kv"><div><span>主管是否结案决定</span><b>${saEsc(decTxt)}</b></div>${s4}</div>
        <div class="dm-ops">${ops}</div>
      </div></div>`;
  }).join('')||'<div class="im-empty">当前无未结案的降星审批工单，所有学生星级稳定。</div>';
  return `<div class="card im-card dm-card">
    <div class="sec-head"><div class="sec-title">降星审批</div>
      <div class="seg mini" id="starRole"><button data-role="manager" class="${starRole==='manager'?'active':''}">学管视角</button><button data-role="supervisor" class="${starRole==='supervisor'?'active':''}">主管视角</button></div></div>
    <div class="dm-list">${rows}</div>
    ${all.length>10?`<div class="list-foot"><span>显示前 10 条 · 共 ${all.length} 条工单</span></div>`:''}
  </div>`;
}
function dmRerender(){
  if(currentPage!=='rating')return;
  $('#content').innerHTML=renderRating();bindPage();renderAutoMetrics();renderScorePanel();refreshNavBadges();
}
function markNoticeRead(id){
  const n=findNotice(id);if(!n)return;
  n.read=true;save();dmRerender();toast('已确认评级通知');
}
function openNoticeDetail(id){
  const n=findNotice(id);if(!n)return;
  const m=n.metrics||{};
  openModal('评级依据 · '+n.name,`<div class="dm-form">
    <div class="dm-detail-hero"><div><b>${saEsc(n.name)}</b> · ${saEsc(n.program)} · 学管 ${saEsc(n.manager)}</div>
      <div>评级结果 <b>${saEsc(n.kind)}</b> ${starBadge(n.star)}　通知日期 ${fmtDate(n.date)}</div></div>
    <div class="dm-detail-grid">
      <div><span>总分</span><b>${m.total??'—'} / 100</b></div>
      <div><span>缺勤 / 已结束课节</span><b>${m.absent??'—'} 次 / ${m.endedLessons??'—'} 节</b></div>
      <div><span>作业完成 / 总作业次数</span><b>${m.hwDone??'—'} / ${m.hwTotal??'—'} 次</b></div>
      <div><span>学生主动性</span><b>${saEsc(m.initiative||'—')}</b></div>
      <div><span>家长响应</span><b>${saEsc(m.parent||'—')}</b></div>
      <div><span>连续缺课</span><b>${m.consecAbsent??'—'} 次</b></div>
    </div>
    <div class="dm-detail-reason"><b>系统评级依据</b><p>${saEsc(n.reason)}</p></div>
    <div class="dm-detail-note">星级由系统按客观教务数据与「星级规则配置」自动判定，学管不参与主观打分；如需调整口径请到规则配置页修改。</div>
  </div>`,[{t:'关闭',cls:'btn-ghost',fn:closeModal},
    {t:'标记已读',cls:'btn-primary',fn:()=>{n.read=true;save();closeModal();dmRerender();toast('已确认评级通知');}}]);
}
function openDmDetail(id){
  const d=findDm(id);if(!d)return;
  const rows=(d.timeline||[]).map((t,i)=>`<div class="dm-tl-item"><i>${i+1}</i><div><b>${saEsc(t.action)}</b><span>${saEsc(t.actor)} · ${fmtDate(t.at)}</span><p>${saEsc(t.note)}</p></div></div>`).join('');
  openModal('降星审批流程 · '+d.name,`<div class="dm-form">
    <div class="dm-detail-hero"><div><b>${saEsc(d.name)}</b> · ${saEsc(d.program)} · 学管 ${saEsc(d.manager)}</div>
      <div>拟由 ${d.fromStar} 星降为 ${d.toStar} 星 · 当前 ${(DM_STATUS[d.status]||DM_STATUS.plan).label}</div></div>
    ${d.plan?`<div class="dm-detail-reason"><b>学习管理计划（执行时效 ${d.plan.days} 天，截止 ${fmtDate(d.plan.deadline)}）</b><p>${saEsc(d.plan.content)}</p></div>`:''}
    ${d.feedback?`<div class="dm-detail-reason"><b>学管执行反馈（${saEsc(d.feedback.by||'')} · ${fmtDate(d.feedback.at)}）</b><p>${saEsc(d.feedback.note)}</p></div>`:''}
    <div class="dm-detail-reason"><b>审批流转记录</b></div><div class="dm-tl">${rows}</div>
  </div>`,[{t:'关闭',cls:'btn-ghost',fn:closeModal}]);
}
function openDmPlan(id){
  const d=findDm(id);if(!d)return;
  openModal('学习管理计划 · '+d.name,`<div class="dm-form">
    <div class="dm-tip">触发降星条件（${d.fromStar} 星 → ${d.toStar} 星），<b>星级暂不变更</b>。请填写学习管理计划与执行时效，提交后流转主管确认执行动作。</div>
    <label class="dm-label">学习管理计划 <em>*</em></label>
    <textarea id="dmPlanContent" class="dm-textarea" rows="4" placeholder="例：本周内补交 2 次作业，安排 1 次 1v1 学情沟通，向家长同步出勤与作业改进目标…">${saEsc(d.plan?.content||'')}</textarea>
    <label class="dm-label">执行时效 <em>*</em></label>
    <select id="dmPlanDays" class="dm-select">${DM_DAYS.map(n=>`<option value="${n}" ${d.plan?.days===n?'selected':''}>${n} 天内完成</option>`).join('')}</select>
    <div class="dm-hint">执行时效到期前主管需完成执行动作确认与降星决定，逾期会在工单上标记「时效已超」。</div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'提交并流转主管',cls:'btn-primary',fn:()=>submitDmPlan(id)}],{wide:true});
}
function submitDmPlan(id){
  const d=findDm(id);if(!d)return;
  const content=($('#dmPlanContent')?.value||'').trim(), days=+($('#dmPlanDays')?.value||7);
  if(!content){toast('请填写学习管理计划');return;}
  d.plan={content,days,deadline:shiftDateStr(today(),days),submittedAt:today(),submittedBy:d.manager+'（学管）'};
  d.status='review';
  d.timeline.push({at:today(),actor:d.plan.submittedBy,action:'提交学习管理计划',note:`执行时效 ${days} 天 · ${content}`});
  save();closeModal();dmRerender();toast('已提交，流转主管确认执行动作');
}
function openDmReview(id){
  const d=findDm(id);if(!d)return;
  openModal('主管确认执行动作 · '+d.name,`<div class="dm-form">
    <div class="dm-tip">学管已提交学习管理计划，请确认执行动作是否 OK；确认 OK 后进入执行期（${d.plan?.days??'—'} 天，截止 ${fmtDate(d.plan?.deadline)}），由学管回填执行反馈，届时主管再确认是否降星。</div>
    <label class="dm-label">学习管理计划</label><div class="dm-readonly">${saEsc(d.plan?.content||'—')}</div>
    <label class="dm-label">执行动作是否 OK <em>*</em></label>
    <div class="dm-radios"><label><input type="radio" name="dmOk" value="ok" checked> OK，进入执行期</label>
      <label><input type="radio" name="dmOk" value="back"> 打回学管重写计划</label></div>
    <label class="dm-label">主管意见</label><textarea id="dmReviewNote" class="dm-textarea" rows="3" placeholder="例：动作明确、时效合理，同意进入执行期">${saEsc(d.review?.note||'')}</textarea>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'提交确认',cls:'btn-primary',fn:()=>submitDmReview(id)}],{wide:true});
}
function submitDmReview(id){
  const d=findDm(id);if(!d)return;
  const ok=($('input[name="dmOk"]:checked')?.value||'ok')==='ok';
  const note=($('#dmReviewNote')?.value||'').trim()||(ok?'执行动作确认 OK':'请学管重写学习管理计划');
  d.review={ok,note,at:today(),by:'主管'};
  if(ok){d.status='feedback';d.timeline.push({at:today(),actor:'主管',action:'确认执行动作 OK · 进入执行期',note});}
  else{d.status='plan';d.timeline.push({at:today(),actor:'主管',action:'打回学习管理计划',note});}
  save();closeModal();dmRerender();toast(ok?'执行动作已确认，执行期到后请学管写反馈':'已打回学管重写计划');
}
/* 执行期到：学管回填执行反馈，随后流转主管确认是否降星 */
function openDmFeedback(id){
  const d=findDm(id);if(!d)return;
  const due=d.plan?.deadline, arrived=due?daysUntil(due)<=0:true;
  openModal('执行反馈 · '+d.name,`<div class="dm-form">
    <div class="dm-tip">执行期${due?`（截止 ${fmtDate(due)}）${arrived?'已到':'尚未到，可提前填写'}`:''}。请学管如实填写计划落地与指标改善情况，提交后流转主管确认是否降星。</div>
    <label class="dm-label">学习管理计划</label><div class="dm-readonly">${saEsc(d.plan?.content||'—')}</div>
    <label class="dm-label">执行结果 <em>*</em></label>
    <div class="dm-radios"><label><input type="radio" name="dmFb" value="good" ${d.feedback?.result==='good'?'checked':''}> 明显改善（出勤/作业达标）</label>
      <label><input type="radio" name="dmFb" value="partial" ${!d.feedback||d.feedback.result==='partial'?'checked':''}> 部分改善</label>
      <label><input type="radio" name="dmFb" value="none" ${d.feedback?.result==='none'?'checked':''}> 未达预期</label></div>
    <label class="dm-label">执行反馈说明 <em>*</em></label>
    <textarea id="dmFbNote" class="dm-textarea" rows="4" placeholder="例：本周已补交 2 次作业，出勤恢复到 92%，家长已同步改进目标…">${saEsc(d.feedback?.note||'')}</textarea>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'提交反馈',cls:'btn-primary',fn:()=>submitDmFeedback(id)}],{wide:true});
}
function submitDmFeedback(id){
  const d=findDm(id);if(!d)return;
  const note=($('#dmFbNote')?.value||'').trim();
  if(!note){toast('请填写执行反馈说明');return;}
  const result=$('input[name="dmFb"]:checked')?.value||'partial';
  const label={good:'明显改善',partial:'部分改善',none:'未达预期'}[result];
  d.feedback={result,note,at:today(),by:d.manager+'（学管）'};
  d.status='decide';
  d.timeline.push({at:today(),actor:d.feedback.by,action:'提交执行反馈 · '+label,note});
  save();closeModal();dmRerender();toast('执行反馈已提交，流转主管确认是否降星');
}
function openDmDecide(id){
  const d=findDm(id);if(!d)return;
  openModal('主管确认是否降星 · '+d.name,`<div class="dm-form">
    <div class="dm-tip">执行期已结束并收到学管反馈，请结合计划落地情况最终确认是否降星。<b>批准降星</b>后由 ${d.fromStar} 星正式调整为 ${d.toStar} 星；<b>维持原星级</b>则不变并抑制重复触发。</div>
    <label class="dm-label">学习管理计划 / 执行时效</label><div class="dm-readonly">${saEsc(d.plan?.content||'—')}（${d.plan?.days??'—'} 天，截止 ${fmtDate(d.plan?.deadline)}）</div>
    <label class="dm-label">主管确认意见</label><div class="dm-readonly">${saEsc(d.review?.note||'—')}</div>
    <label class="dm-label">学管执行反馈</label><div class="dm-readonly">${{good:'明显改善',partial:'部分改善',none:'未达预期'}[d.feedback?.result]||'—'} · ${saEsc(d.feedback?.note||'—')}</div>
    <label class="dm-label">是否降星 <em>*</em></label>
    <div class="dm-radios"><label><input type="radio" name="dmDec" value="approved"> 批准降星（${d.fromStar} 星 → ${d.toStar} 星）</label>
      <label><input type="radio" name="dmDec" value="rejected" checked> 维持原星级（${d.fromStar} 星）</label></div>
    <label class="dm-label">决定说明</label><textarea id="dmDecideNote" class="dm-textarea" rows="3" placeholder="例：计划已完成、指标回升，暂不降星；或计划未达标，按规则降星"></textarea>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'确认决定',cls:'btn-primary',fn:()=>submitDmDecide(id)}],{wide:true});
}
function submitDmDecide(id){
  const d=findDm(id);if(!d)return;
  const result=($('input[name="dmDec"]:checked')?.value||'rejected');
  const note=($('#dmDecideNote')?.value||'').trim()||(result==='approved'?'按规则执行降星':'计划执行中，维持原星级');
  const s=state.students.find(x=>x.id===d.studentId);
  if(result==='approved'&&s){
    s.history.unshift({date:today(),from:d.fromStar,to:d.toStar,reason:'主管批准降星审批工单 '+d.id});
    s.star=d.toStar;s.starHoldFrom=null;
    createRatingNotice(s,d.fromStar,d.toStar,'降星已执行');
  }else if(s){ s.starHoldFrom=autoStar(s); }
  d.decision={result,note,at:today(),by:'主管'};d.status='done';
  d.timeline.push({at:today(),actor:'主管',action:result==='approved'?'批准降星':'维持原星级',note});
  save();closeModal();dmRerender();toast(result==='approved'?`已批准：${d.name} 降为 ${d.toStar} 星`:'已维持原星级');
}

/* ============================================================
   V6 · 内部管理：质检板块 + 学管绩效板块
   ============================================================ */
function imMgrOptions(sel){
  const mgrs=[...new Set((state.students||[]).map(s=>s.manager||'未分配'))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
  return `<option value="all">全部学管</option>${mgrs.map(m=>`<option value="${saEsc(m)}" ${sel===m?'selected':''}>${saEsc(m)}</option>`).join('')}`;
}
function renderQADetail(){
  const q=qaQ.trim().toLowerCase();
  const list=qaRows().filter(r=>(qaMgr==='all'||r.manager===qaMgr)&&(!q||(r.student+r.task+r.program+r.manager).toLowerCase().includes(q)));
  const rows=list.slice(0,15).map(r=>`<tr>
    <td>${saEsc(r.manager)}</td><td><b>${saEsc(r.student)}</b></td><td>${saEsc(r.program)}</td>
    <td class="im-task" title="${saEsc(r.task)}">${saEsc(trim2(r.task,20))}</td><td>${saEsc(r.module)}</td>
    <td>${fmtDate(r.due)}</td><td>${saEsc(r.status)}</td><td>${r.doneAt?fmtDate(r.doneAt):'—'}</td>
    <td class="im-num"><span class="tag red">${r.days} 天</span></td><td><span class="tag ${r.type==='完成超时'?'amber':'red'}">${r.type}</span></td>
  </tr>`).join('')||'<tr><td colspan="10" class="im-empty">当前筛选下暂无超时记录</td></tr>';
  return `<div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>学管</th><th>学生</th><th>竞赛线</th><th>任务</th><th>模块</th><th>截止日</th><th>当前状态</th><th>完成日</th><th>超时天数</th><th>超时类型</th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="list-foot"><span>显示 ${Math.min(list.length,15)} / ${list.length} 条超时明细</span></div>`;
}
function refreshQADetail(){ const w=$('#qaDetailWrap'); if(w)w.innerHTML=renderQADetail(); }
function renderQASection(){
  const all=qaRows(), sum=qaSummary(all);
  const sumRows=sum.map(o=>`<tr><td><b>${saEsc(o.manager)}</b></td><td class="im-num">${o.total}</td>
    <td class="im-num">${o.lateDone}</td><td class="im-num">${o.overdue}</td>
    <td class="im-num">${o.students.size}</td><td class="im-num">${o.tasks.size}</td>
    <td><button class="btn btn-ghost btn-sm" data-qaview="${saEsc(o.manager)}">查看明细 →</button></td></tr>`).join('')
    ||'<tr><td colspan="7" class="im-empty">暂无超时记录</td></tr>';
  return `<div class="card im-card qa-card">
    <div class="sec-head"><div class="sec-title">质检板块 <span class="hint">学管 · 任务完成超时次数明细</span></div>
      <button class="btn btn-primary btn-sm" id="btnExportQA">导出质检明细</button></div>
    <div class="im-subtitle">学管超时汇总 <span class="hint">共 ${all.length} 次超时 · ${sum.length} 位学管</span></div>
    <div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>学管</th><th>超时次数</th><th>完成超时</th><th>逾期未完成</th><th>涉及学生数</th><th>涉及任务数</th><th>明细</th></tr></thead><tbody>${sumRows}</tbody></table></div>
    <div class="im-subtitle">超时明细 <span class="hint">按超时天数降序</span></div>
    <div class="filterbar"><select id="qaMgrFilter" class="export-task-sel">${imMgrOptions(qaMgr)}</select>
      <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="qaSearch" value="${saEsc(qaQ)}" placeholder="搜索学生 / 任务 / 竞赛"></div></div>
    <div id="qaDetailWrap">${renderQADetail()}</div>
  </div>`;
}
function exportQA(){
  const q=qaQ.trim().toLowerCase();
  const list=qaRows().filter(r=>(qaMgr==='all'||r.manager===qaMgr)&&(!q||(r.student+r.task+r.program+r.manager).toLowerCase().includes(q)));
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const head=['学管','学生','竞赛线','任务','模块','截止日','当前状态','完成日','超时天数','超时类型'];
  const csv='\uFEFF'+[head,...list.map(r=>[r.manager,r.student,r.program,r.task,r.module,r.due,r.status,r.doneAt,r.days,r.type].map(esc))].map(x=>x.join(',')).join('\r\n');
  downloadBlob(csv,`质检_任务完成超时明细_${today()}.csv`,'text/csv;charset=utf-8');
  toast(`已导出 ${list.length} 条超时明细`);
}
function renderPerfSection(){
  const list=perfSessions(perfMgr), prog=perfProgramRows(perfMgr);
  const hours=list.reduce((a,o)=>a+o.lessons,0);
  const stuSet=new Set();list.forEach(o=>o.students.forEach(id=>stuSet.add(id)));
  /* V25：界面按竞赛汇总课时；逐课节明细仅在导出 CSV 中呈现 */
  const byProg=new Map();
  list.forEach(o=>{
    if(!byProg.has(o.program))byProg.set(o.program,{program:o.program,hours:0,sessions:0,students:new Set()});
    const m=byProg.get(o.program);m.hours+=o.lessons;m.sessions++;o.students.forEach(id=>m.students.add(id));
  });
  const sessRows=[...byProg.values()].sort((a,b)=>b.hours-a.hours).map(o=>`<tr>
    <td>${saEsc(o.program)}</td><td class="im-num">${o.hours}</td>
    <td class="im-num">${o.sessions}</td><td class="im-num">${o.students.size}</td></tr>`).join('')
    ||'<tr><td colspan="4" class="im-empty">该学管本月暂无课消记录</td></tr>';
  const progRows=prog.map(p=>`<tr><td><b>${saEsc(p.program)}</b></td>
    <td class="im-num"><button class="im-link" data-pfprog="${saEsc(p.program)}" data-pfkind="serving">${p.serving}</button></td>
    <td class="im-num"><button class="im-link" data-pfprog="${saEsc(p.program)}" data-pfkind="newSign">${p.newSign}</button></td>
    <td class="im-num"><button class="im-link" data-pfprog="${saEsc(p.program)}" data-pfkind="ended">${p.ended}</button></td>
    <td><button class="btn btn-ghost btn-sm" data-pfprog="${saEsc(p.program)}" data-pfkind="all">查看名单 →</button></td></tr>`).join('')
    ||'<tr><td colspan="5" class="im-empty">暂无服务学生</td></tr>';
  const tot=prog.reduce((a,p)=>({serving:a.serving+p.serving,newSign:a.newSign+p.newSign,ended:a.ended+p.ended}),{serving:0,newSign:0,ended:0});
  return `<div class="card im-card pf-card">
    <div class="sec-head"><div class="sec-title">学管绩效板块 <span class="hint">课消明细 + 服务学生明细</span></div>
      <span class="im-actions"><select id="perfMgrFilter" class="export-task-sel">${imMgrOptions(perfMgr)}</select>
        <button class="btn btn-primary btn-sm" id="btnExportPerf">导出绩效明细</button></span></div>
    <div class="im-subtitle">学管 - 本月课消明细 <span class="hint">${perfMgr==='all'?'全部学管':saEsc(perfMgr)} · 共 ${hours} 课时 / ${list.length} 堂课（班课去重）· 涉及 ${stuSet.size} 名学生 · 按竞赛汇总</span></div>
    <div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>竞赛名称</th><th>课时</th><th>课次数</th><th>涉及学生数</th></tr></thead><tbody>${sessRows}</tbody>
      <tfoot><tr class="im-total-row"><td>合计</td><td class="im-num">${hours}</td><td class="im-num">${list.length}</td><td class="im-num">${stuSet.size}</td></tr></tfoot></table></div>
    <div class="list-foot"><span>界面按竞赛汇总 · 逐课节明细请导出 CSV</span></div>
    <div class="im-subtitle">服务学生明细 <span class="hint">项目 - 本月在服务人数 - 本月新签人数 - 本月结项人数</span></div>
    <div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>项目</th><th>本月在服务人数</th><th>本月新签人数</th><th>本月结项人数</th><th>学生名单</th></tr></thead><tbody>${progRows}</tbody>
      <tfoot><tr class="im-total-row"><td>合计</td><td class="im-num">${tot.serving}</td><td class="im-num">${tot.newSign}</td><td class="im-num">${tot.ended}</td><td>—</td></tr></tfoot></table></div>
    <div class="im-foot">口径：课消明细复用「班课去重」逻辑（同班级 + 日期 + 时段仅计一次课时）；本月在服务人数 = 服务状态「服务中」或本月内有课消 / 新签 / 结项动作的学生，按项目去重；新签、结项分别按签约日期、结项日期归属月份统计。</div>
  </div>`;
}
function refreshPerfSection(){ const w=$('#perfSectionWrap'); if(w)w.innerHTML=renderPerfSection(); }
function openPerfRoster(prog,kind){
  const labels={serving:'本月在服务',newSign:'本月新签',ended:'本月结项',all:'服务学生'};
  let list=perfStudentRows(perfMgr,prog);
  if(kind==='newSign')list=list.filter(s=>isThisMonth(s.signDate));
  if(kind==='ended')list=list.filter(s=>s.serviceStatus==='正常结项'&&isThisMonth(s.endDate));
  const rows=list.map(s=>`<div class="list-row" data-stu="${s.id}"><div style="flex:1"><b>${saEsc(s.name)}</b>
    <span class="tag blue">${saEsc(s.program)}</span> <span class="tag ${STATUS_TONE[s.serviceStatus]||'soft'}">${saEsc(s.serviceStatus||'服务中')}</span>
    <div style="font-size:11.5px;color:var(--ink3);margin-top:3px">学管 ${saEsc(s.manager)} · 签约 ${fmtDate(s.signDate)} · 结项 ${fmtDate(s.endDate)}</div></div></div>`).join('')
    ||'<div class="im-empty">该口径下暂无学生</div>';
  openModal(`${prog} · ${labels[kind]||'学生'}名单`,`<div class="dm-form"><div class="dm-tip">共 <b>${list.length}</b> 位学生 · 学管范围：${perfMgr==='all'?'全部学管':saEsc(perfMgr)}</div>${rows}</div>`,
    [{t:'关闭',cls:'btn-ghost',fn:closeModal}],{wide:true});
}
function exportPerf(){
  const list=perfSessions(perfMgr), prog=perfProgramRows(perfMgr);
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const L=[];
  L.push([`学管绩效（${perfMgr==='all'?'全部学管':perfMgr} · 本月 · 班课去重）`].map(esc).join(','));
  L.push(['学管','竞赛名称','上课时间','课时','在班人数（上课时）','课节名称','导师','班级'].map(esc).join(','));
  list.forEach(o=>L.push([[...o.managers].join(' / '),o.program,o.date+' '+o.time,o.lessons,o.headcount,o.lesson,o.teacher,o.className].map(esc).join(',')));
  L.push('');L.push(['项目','本月在服务人数','本月新签人数','本月结项人数'].map(esc).join(','));
  prog.forEach(p=>L.push([p.program,p.serving,p.newSign,p.ended].map(esc).join(',')));
  L.push('');L.push(['学管','学生','项目','班级','服务状态','签约日期','结项日期'].map(esc).join(','));
  perfStudentRows(perfMgr,'').forEach(s=>L.push([s.manager,s.name,s.program,s.className,s.serviceStatus,s.signDate,s.endDate].map(esc).join(',')));
  downloadBlob('\uFEFF'+L.join('\r\n'),`学管绩效_${perfMgr==='all'?'全部学管':perfMgr}_${today()}.csv`,'text/csv;charset=utf-8');
  toast('已导出学管绩效明细');
}
/* ===== V25 内部管理简化版 =====
   质检：组别 / 学管师 / 即将超时（最后一天）/ 完成超时 / 逾期未完成 / 明细（可导出） */
function imQaRows(){
  /* 复用 qaRows 的完成超时与逾期口径；另加「即将超时」= 未完成且明天截止 */
  const out=qaRows().map(r=>({...r}));
  allModuleTasks().forEach(t=>t.assign.forEach(s=>{
    const st=taskStatus(t.id,s.id);
    if(st==='done'||daysUntil(t.due)!==1)return;   // 仅明天截止且未完成
    out.push({manager:s.manager||'未分配',student:s.name,program:s.program,
      task:t.title,module:({race:'赛事任务',dynamic:'学习动态管理任务',promo:'促签任务',basic:'基础服务'}[t.module]||'任务'),
      due:t.due,status:ST_LABEL[st]||'未开始',doneAt:'',days:1,type:'即将超时'});
  }));
  return out;
}
function imQaSummary(){
  const rows=imQaRows(), map=new Map();
  rows.forEach(r=>{
    if(!map.has(r.manager))map.set(r.manager,{manager:r.manager,soon:0,lateDone:0,overdue:0});
    const o=map.get(r.manager);
    if(r.type==='即将超时')o.soon++;
    else if(r.type==='完成超时')o.lateDone++;
    else o.overdue++;
  });
  const gmap={}; managerStats().forEach(o=>gmap[o.manager]=o.group);
  return [...map.values()].map(o=>({...o,group:gmap[o.manager]||'—'}))
    .sort((a,b)=>MANAGER_GROUP_ORDER.indexOf(a.group)-MANAGER_GROUP_ORDER.indexOf(b.group)||b.overdue+b.lateDone-(a.overdue+a.lateDone));
}
function renderIMQASection(){
  const sum=imQaSummary();
  const rows=sum.map(o=>`<tr>
    <td><span class="mgr-group g${MANAGER_GROUP_ORDER.indexOf(o.group)+1}">${saEsc(o.group)}</span></td>
    <td><b>${saEsc(o.manager)}</b></td>
    <td class="im-num">${o.soon?`<span class="tag amber">${o.soon}</span>`:'0'}</td>
    <td class="im-num">${o.lateDone?`<span class="tag red">${o.lateDone}</span>`:'0'}</td>
    <td class="im-num">${o.overdue?`<span class="tag red">${o.overdue}</span>`:'0'}</td>
    <td><button class="btn btn-ghost btn-sm" data-imqaview="${saEsc(o.manager)}">明细 →</button></td></tr>`).join('')
    ||'<tr><td colspan="6" class="im-empty">暂无超时记录</td></tr>';
  return `<div class="card im-card">
    <div class="sec-head"><div class="sec-title">任务质检</div>
      <button class="btn btn-primary btn-sm" id="btnExportIMQA">导出明细</button></div>
    <div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>组别</th><th>学管师</th><th>即将超时（最后一天）</th><th>完成超时</th><th>逾期未完成</th><th>明细</th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
}
function openIMQADetail(mgr){
  const list=imQaRows().filter(r=>r.manager===mgr);
  const rows=list.map(r=>`<div class="list-row"><div style="flex:1"><b>${saEsc(r.student)}</b>
    <span class="tag blue">${saEsc(r.program)}</span> <span class="tag ${r.type==='即将超时'?'amber':'red'}">${saEsc(r.type)}</span>
    <div style="font-size:11.5px;color:var(--ink3);margin-top:3px">任务 ${saEsc(r.task)} · 截止 ${fmtDate(r.due)} · ${saEsc(r.status)}${r.doneAt?' · 完成 '+fmtDate(r.doneAt):''}</div></div></div>`).join('')
    ||'<div class="im-empty">该学管暂无超时任务</div>';
  openModal(`${mgr} · 任务质检明细`,`<div class="dm-form"><div class="dm-tip">共 <b>${list.length}</b> 条 · 即将超时 ${list.filter(r=>r.type==='即将超时').length} / 完成超时 ${list.filter(r=>r.type==='完成超时').length} / 逾期未完成 ${list.filter(r=>r.type==='逾期未完成').length}</div>${rows}</div>`,
    [{t:'关闭',cls:'btn-ghost',fn:closeModal}],{wide:true});
}
function exportIMQA(){
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const head=['组别','学管师','学生','竞赛线','任务','模块','截止日','状态','超时类型'];
  const list=imQaRows().map(r=>[groupOfManager(r.manager,0),r.manager,r.student,r.program,r.task,r.module,r.due,r.status,r.type]);
  downloadBlob('\uFEFF'+[head,...list.map(r=>r.map(esc))].map(x=>x.join(',')).join('\r\n'),`任务质检明细_${today()}.csv`,'text/csv;charset=utf-8');
  toast(`已导出 ${list.length} 条质检明细`);
}
/* 课消排名：本月 + 未来一个月（班课去重），按学管排名 */
function imConsumeByManager(){
  const now=new Date(), ym=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
  const next=new Date(now.getFullYear(),now.getMonth()+1,1);
  const nym=next.getFullYear()+'-'+String(next.getMonth()+1).padStart(2,'0');
  const map=new Map();
  const add=(mgr,key,hours,period)=>{
    if(!map.has(mgr))map.set(mgr,{manager:mgr,month:0,next:0,monthKeys:new Set(),nextKeys:new Set()});
    const o=map.get(mgr);
    if(period==='month'&&!o.monthKeys.has(key)){o.monthKeys.add(key);o.month+=hours;}
    if(period==='next'&&!o.nextKeys.has(key)){o.nextKeys.add(key);o.next+=hours;}
  };
  (state.students||[]).forEach(s=>{
    const mgr=s.manager||'未分配', cls=s.className||'未分班';
    (s.schedule||[]).forEach(c=>{
      if(!/^已完成|待上课/.test(c.status||''))return;
      const pre=String(c.date||'').slice(0,7), h=scheduleHours(c.time);
      const key=[cls,c.date,c.time||''].join('|');
      if(pre===ym)add(mgr,key,h,'month');
      else if(pre===nym)add(mgr,key,h,'next');
    });
  });
  const gmap={}; managerStats().forEach(o=>gmap[o.manager]=o.group);
  return [...map.values()].map(o=>({...o,group:gmap[o.manager]||'—'}));
}
function renderIMPerfSection(){
  const list=imConsumeByManager();
  const monthRank=[...list].sort((a,b)=>b.month-a.month);
  const nextRank=[...list].sort((a,b)=>b.next-a.next);
  const row=(o,i,k)=>`<tr><td class="im-num">${i+1}</td><td><span class="mgr-group g${MANAGER_GROUP_ORDER.indexOf(o.group)+1}">${saEsc(o.group)}</span></td>
    <td><b>${saEsc(o.manager)}</b></td><td class="im-num"><b>${o[k]}</b> 课时</td></tr>`;
  const empty='<tr><td colspan="4" class="im-empty">暂无课消数据</td></tr>';
  return `<div class="card im-card">
    <div class="sec-head"><div class="sec-title">课消排名 <span class="hint">本月 + 未来一个月 · 班课去重</span></div>
      <button class="btn btn-primary btn-sm" id="btnExportIMConsume">导出排名</button></div>
    <div class="grid g2">
      <div><div class="im-subtitle">本月课消总数排名</div>
        <div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>排名</th><th>组别</th><th>学管师</th><th>课消</th></tr></thead><tbody>${monthRank.map((o,i)=>row(o,i,'month')).join('')||empty}</tbody></table></div></div>
      <div><div class="im-subtitle">未来一个月课消排名</div>
        <div class="im-table-wrap"><table class="tbl im-tbl"><thead><tr><th>排名</th><th>组别</th><th>学管师</th><th>课消</th></tr></thead><tbody>${nextRank.map((o,i)=>row(o,i,'next')).join('')||empty}</tbody></table></div></div>
    </div>
  </div>`;
}
function exportIMConsume(){
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const list=imConsumeByManager();
  const mr=[...list].sort((a,b)=>b.month-a.month), nr=[...list].sort((a,b)=>b.next-a.next);
  const L=[['排名','组别','学管师','本月课消(课时)'].map(esc).join(',')];
  mr.forEach((o,i)=>L.push([i+1,o.group,o.manager,o.month].map(esc).join(',')));
  L.push('');L.push(['排名','组别','学管师','未来一月课消(课时)'].map(esc).join(','));
  nr.forEach((o,i)=>L.push([i+1,o.group,o.manager,o.next].map(esc).join(',')));
  downloadBlob('\uFEFF'+L.join('\r\n'),`学管课消排名_${today()}.csv`,'text/csv;charset=utf-8');
  toast('已导出课消排名');
}
function renderInternal(view){
  /* V25：质检 / 学管绩效两个独立导航保留原明细页；「内部管理」聚合页改为简化版 */
  if(view==='qa')return `<div class="page-head"><div class="page-title">质检</div></div>${renderQASection()}`;
  if(view==='performance')return `<div class="page-head"><div class="page-title">学管绩效</div></div><div id="perfSectionWrap">${renderPerfSection()}</div>`;
  return `<div class="page-head"><div class="page-title">内部管理</div></div>
    ${renderManagerPanel()}
    ${renderIMQASection()}
    ${renderIMPerfSection()}`;
}

/* ============ V23 总览：近期赛事节点 ============
   V24：唯一数据源就是「赛事与任务 → 赛事解读」里配置的 competitions[].nodes，
   与赛事解读页的节点时间线完全同源（增删改节点会立即同步到总览）。
   只展示「待推进」节点：未完成、且日期为今天或未来；已完成的里程碑与历史节点不再出现，
   赛事节点日期过去也不写「逾期」（节点是里程碑，不是待办任务）。 */
function upcomingNodes(){
  const out=[];
  (state.competitions||[]).filter(c=>c.status==='on').forEach(c=>{
    (c.nodes||[]).forEach(n=>{
      if(!n.date)return;
      out.push({comp:c,name:n.n,date:n.date,done:!!n.done,du:daysUntil(n.date),
        stus:studentsOfProgram(c.program)});
    });
  });
  return out.sort((a,b)=>a.date.localeCompare(b.date));
}
function dashNodeList(){
  const q=dashQ.trim().toLowerCase();
  return upcomingNodes().filter(x=>{
    if(x.done||x.du<0) return false;             // 已完成 / 过去日期一律不进「近期」
    const inRange=dashNodeRange>=9999?true:x.du<=dashNodeRange;
    if(!inRange)return false;
    if(!q)return true;
    return (x.comp.name+x.name+x.comp.program+(x.comp.l1||'')+(x.comp.l2||'')).toLowerCase().includes(q);
  });
}
function dashNodeHTML(){
  const list=dashNodeList();
  const rows=list.slice(0,9).map(x=>{
    const du=x.du;
    const status=du===0?'<span class="dn-badge today">今天</span>':'<span class="dn-badge todo">待推进</span>';
    return `<div class="dn-row" data-goto="events">
      <div class="dn-date"><b>${fmtDate(x.date)}</b><span>${saEsc(x.comp.program)}</span></div>
      <div class="dn-main"><div class="dn-t"><i class="dn-dot" style="background:${saEsc(x.comp.color||'#5b57e8')}"></i>${saEsc(x.name)}${status}</div>
        <div class="dn-m">${saEsc(x.comp.name)} · 涉及 ${x.stus.length} 名学生</div></div>
      <div class="dn-time ${du===0?'today':''}">${du===0?'今天':'剩 '+du+' 天'}</div>
    </div>`;
  }).join('')||'<div class="dn-empty">当前范围内暂无待推进节点，可切换「30天 / 全部」查看</div>';
  return rows+`<div class="list-foot"><span>共 ${list.length} 个待推进节点</span><button class="btn btn-ghost btn-sm" data-goto="events">赛事与任务 →</button></div>`;
}

/* ============ V23 课表月历：全部学生 / 指定学生，可搜索、可切月 ============ */
function calLessons(){
  const q=calQ.trim().toLowerCase();
  const out=[];
  (state.students||[]).forEach(s=>{
    if(calStudent!=='all'&&s.id!==calStudent)return;
    (s.schedule||[]).forEach(c=>{
      if(!c.date)return;
      const hay=(s.name+(s.program||'')+(s.className||'')+(c.name||'')+(c.teacher||'')+(c.time||'')).toLowerCase();
      if(q&&!hay.includes(q))return;
      if(calOnlyPending&&c.status==='已完成')return;
      out.push({sid:s.id,sname:s.name,program:s.program||'',className:s.className||'',
        id:c.id,date:c.date,time:c.time||'',week:c.week||'',name:c.name||'课程',
        teacher:c.teacher||s.mentor||s.manager||'',status:c.status||'待上课',
        fbDone:!!(state.followUps||[]).some(f=>f.id==='SCF-'+s.id+'-'+c.id+'-post'&&f.done)});
    });
  });
  return out.sort((a,b)=>a.date.localeCompare(b.date)||String(a.time).localeCompare(String(b.time)));
}
/* V24：班级人数用全量学生统计（不受筛选影响）——≥2 人为班课，1 人为 1V1 */
function calClassSize(){
  const m={};
  (state.students||[]).forEach(s=>{
    const k=s.className||''; if(!k)return;
    (m[k]=m[k]||new Set()).add(s.id);
  });
  const o={}; Object.keys(m).forEach(k=>o[k]=m[k].size);
  return o;
}
/* V24：班课按「日期+时段+课节+班级」合并成一条，只显示班级名一次；1V1 显示学生姓名。
   指定学生视图仍按人显示（选了某个学生时不应只看到班级名）。 */
function calDisplayLessons(){
  const raw=calLessons(), size=calClassSize();
  if(calStudent!=='all') return raw.map(l=>({...l,label:l.sname,isGroup:false,sids:[l.sid],memberCount:1}))
    .sort((a,b)=>a.date.localeCompare(b.date)||String(a.time).localeCompare(String(b.time)));
  const map=new Map();
  raw.forEach(l=>{
    const isGroup=(size[l.className]||0)>=2;
    if(!isGroup){ map.set('S|'+l.id,{...l,label:l.sname,isGroup:false,sids:[l.sid],memberCount:1}); return; }
    const key=[l.date,l.time,l.name,l.className].join('|');
    const g=map.get(key);
    if(g){
      if(!g.sids.includes(l.sid))g.sids.push(l.sid);
      if(!g.members.includes(l.sname))g.members.push(l.sname);
      g.memberCount=g.sids.length;
      g.allDone=g.allDone&&l.status==='已完成';
    }else{
      map.set(key,{...l,label:l.className,isGroup:true,sids:[l.sid],members:[l.sname],
        memberCount:1,allDone:l.status==='已完成'});
    }
  });
  return [...map.values()].map(g=>{
    if(g.isGroup){
      g.status=g.allDone?'已完成':'待上课';
      g.fbDone=g.allDone&&g.sids.every(sid=>{
        const c=(state.students.find(x=>x.id===sid)?.schedule||[]).find(x=>x.name===g.name&&x.date===g.date&&x.time===g.time);
        return c?!!(state.followUps||[]).some(f=>f.id==='SCF-'+sid+'-'+c.id+'-post'&&f.done):false;
      });
    }
    g.viewStatus=g.fbDone?'已反馈':(g.status==='已完成'?'已上课':'待上课');
    return g;
  }).sort((a,b)=>a.date.localeCompare(b.date)||String(a.time).localeCompare(String(b.time)));
}
function calMonthInfo(){
  const base=new Date(); base.setDate(1); base.setMonth(base.getMonth()+calMonthOffset);
  return {y:base.getFullYear(),m:base.getMonth()};
}
function calInMonth(lessons){
  const {y,m}=calMonthInfo(), prefix=`${y}-${String(m+1).padStart(2,'0')}-`;
  return lessons.filter(l=>String(l.date).startsWith(prefix));
}
function calGridHTML(lessons){
  const {y,m}=calMonthInfo();
  const first=new Date(y,m,1).getDay(), total=new Date(y,m+1,0).getDate();
  const byDate=new Map();
  lessons.forEach(l=>{ if(!byDate.has(l.date))byDate.set(l.date,[]); byDate.get(l.date).push(l); });
  const cells=[];
  for(let i=0;i<first;i++)cells.push('<div class="cal-cell blank"></div>');
  for(let day=1;day<=total;day++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const ls=byDate.get(ds)||[];
    /* V25：班级名已在 label 显示，em 只显示课次，避免同名重复导致格子过长 */
    const chips=ls.slice(0,3).map(l=>{
      const lessonNo=/第\s*\d+\s*次课/.exec(l.name||'')?.[0]||'';
      const sub=l.isGroup?lessonNo:trim2((l.program||''),7);
      return `<span class="cal-chip ${l.viewStatus==='已反馈'?'fed':l.viewStatus==='已上课'?'done':'todo'}${l.isGroup?' grp':''}" data-ltip="${lessonTipAttr(l)}"><i>${saEsc(String(l.time).split('-')[0]||'')}</i>${saEsc(trim2(l.label,12))}${sub?`<em>${saEsc(sub)}</em>`:''}</span>`;
    }).join('');
    cells.push(`<div class="cal-cell ${ds===today()?'today':''} ${calDay===ds?'sel':''} ${ls.length?'has':''}" data-calday="${ds}">
      <span class="cal-num">${day}${ds===today()?'<i>今</i>':''}</span>
      ${ls.length?`<span class="cal-cnt">${ls.length}</span>`:''}
      <div class="cal-chips">${chips}${ls.length>3?`<span class="cal-more" data-ltip="${lessonTipAttr(ls.slice(3))}">+${ls.length-3} 节</span>`:''}</div></div>`);
  }
  return cells.join('');
}
function calSideHTML(lessons){
  const inMonth=calInMonth(lessons);
  const list=calDay?inMonth.filter(l=>l.date===calDay):inMonth;
  const groups=new Map();
  list.forEach(l=>{ if(!groups.has(l.date))groups.set(l.date,[]); groups.get(l.date).push(l); });
  const rows=[...groups.entries()].map(([date,ls])=>`
    <div class="cal-day-group"><div class="cal-day-head"><b>${fmtDate(date)}</b><span>${['周日','周一','周二','周三','周四','周五','周六'][new Date(date+'T00:00:00').getDay()]} · ${ls.length} 节</span></div>
    ${ls.map(l=>`<div class="cal-lesson">
      <span class="cal-l-time">${saEsc(l.time||'—')}</span>
      <div class="cal-l-main"><div class="cal-l-t">${l.isGroup
        ?`<button class="cal-l-cls" data-calclass="${saEsc(l.label)}" title="筛选该班课程">${saEsc(l.label)}</button><span class="cal-l-mems">${l.memberCount} 人班课</span>`
        :`<button class="cal-l-stu" data-calstu="${saEsc(l.sid)}" title="打开该生课表">${saEsc(l.sname)}</button>`}${(l.viewStatus==='已上课'||l.viewStatus==='已反馈')?`<button class="cal-l-status ${l.viewStatus==='已反馈'?'fed':'done'} cal-fb-btn" data-calfb="${saEsc((l.sids||[l.sid]).join(','))}|${saEsc(l.date)}|${saEsc(l.time)}|${saEsc(l.name)}" title="${l.viewStatus==='已反馈'?'点击撤销反馈':'点击标记已反馈'}">${saEsc(l.viewStatus)}${l.viewStatus==='已反馈'?' ↩':''}</button>`:`<span class="cal-l-status todo">${saEsc(l.viewStatus||l.status)}</span>`}</div>
        <div class="cal-l-m">${saEsc(l.isGroup?trim2(l.members.join('、'),30):l.name)} · ${saEsc(l.teacher||'—')}</div></div>
    </div>`).join('')}</div>`).join('');
  const head=calDay?`<div class="cal-side-head"><b>${fmtDate(calDay)} 的课程</b><button class="btn btn-ghost btn-sm" data-calclear>看本月全部</button></div>`
    :`<div class="cal-side-head"><b>本月课程明细</b><span class="cal-side-hint">点日历某天可只看当天</span></div>`;
  return head+(rows||'<div class="cal-empty">当前筛选下暂无课程</div>');
}
/* V26：课表「已上课」点击标记已反馈 —— 完成对应课后反馈待办，自动写沟通记录 */
function markLessonFeedback(raw){
  const [sidStr,date,time,name]=String(raw||'').split('|');
  const sids=sidStr.split(',').filter(Boolean);
  const refs=sids.map(sid=>{
    const s=(state.students||[]).find(x=>x.id===sid);
    const c=s?(s.schedule||[]).find(x=>x.name===name&&x.date===date&&x.time===time):null;
    return s&&c?{s,c,id:'SCF-'+sid+'-'+c.id+'-post'}:null;
  }).filter(Boolean);
  if(!refs.length){toast('未找到对应课次');return;}
  const undo=refs.every(r=>{const f=(state.followUps||[]).find(x=>x.id===r.id);return f&&f.done;});
  let n=0;
  refs.forEach(({s,c,id})=>{
    let f=(state.followUps||[]).find(x=>x.id===id);
    if(undo){
      if(f&&f.done){f.done=false;n++;}
      s.logs=(s.logs||[]).filter(l=>l.sourceId!=='SCF:'+id);  /* 撤销时同步删除自动沟通记录 */
    }else{
      if(!f){f={id,sid:s.id,type:'课后反馈',program:s.program,compId:null,date:shiftDateStr(c.date,2),
        note:'课后2天内完成反馈并回写学情 · '+String(c.name||''),done:false};state.followUps.push(f);}
      if(!f.done){f.done=true;logFollowToComm(f);n++;}
    }
  });
  if(n){save();$('#content').innerHTML=renderCalendar();bindPage();toast(undo?'已撤销反馈':'已标记反馈，沟通记录已更新');}
  else toast(undo?'该课次尚未反馈':'该课次已反馈');
}
function renderCalendar(){
  const lessons=calDisplayLessons(), inMonth=calInMonth(lessons);
  const {y,m}=calMonthInfo();
  const stuCount=new Set(inMonth.flatMap(l=>l.sids||[l.sid])).size;
  const doneCount=inMonth.filter(l=>l.status==='已完成').length;
  const stus=state.students||[];
  return `
  <div class="page-head"><div class="page-title">课表月历</div></div>
  <div class="card cal-card">
    <div class="cal-toolbar">
      <div class="cal-month-nav"><button class="cal-navbtn" data-calmonth="-1" title="上个月">‹</button><b>${y} 年 ${m+1} 月</b><button class="cal-navbtn" data-calmonth="1" title="下个月">›</button><button class="btn btn-ghost btn-sm" data-calmonth="0">回到本月</button></div>
      <div class="cal-filters">
        <div class="search cal-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="calSearch" value="${saEsc(calQ)}" placeholder="搜索学生 / 竞赛线 / 班级 / 课程 / 导师"></div>
        <select id="calStudent" class="cal-select"><option value="all" ${calStudent==='all'?'selected':''}>全部学生</option>${stus.map(s=>`<option value="${saEsc(s.id)}" ${calStudent===s.id?'selected':''}>${saEsc(s.name)} · ${saEsc(s.program)}</option>`).join('')}</select>
        <label class="cal-check"><input type="checkbox" id="calOnlyPending" ${calOnlyPending?'checked':''}><span>仅看未完成</span></label>
        <button class="btn btn-ghost btn-sm" data-calreset>重置</button>
      </div>
    </div>
    <div class="cal-stats"><span>本月 <b>${inMonth.length}</b> 节课</span><span>涉及 <b>${stuCount}</b> 名学生</span><span class="ok">已完成 <b>${doneCount}</b> 节</span><span class="todo">待上课 <b>${inMonth.length-doneCount}</b> 节</span>
      </div>
    <div class="cal-layout">
      <div class="cal-wrap"><div class="cal-week">${['日','一','二','三','四','五','六'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cal-grid" id="calGrid">${calGridHTML(lessons)}</div></div>
      <div class="cal-side" id="calSide">${calSideHTML(lessons)}</div>
    </div>
  </div>`;
}

function renderDashboard(){
  const all=state.students;
  const ss=all.filter(s=>dashCat==='all'||catOf(s)===dashCat);
  const c3=ss.filter(s=>s.star===3).length, c2=ss.filter(s=>s.star===2).length;
  const c1=ss.filter(s=>s.star===1).length, c0=ss.filter(s=>s.star===0).length;
  const risk=ss.filter(s=>s.tags.includes('客诉风险')||s.consecAbsent>=2).length;

  const cards=[
    {k:'3',lb:'★★★ 三星',n:c3,ico:'ic-gold',sub:'高价值 · 主动触达 + 证据型反馈',path:'M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.35l-5.81 3.05 1.11-6.47L2.6 9.35l6.5-.95L12 2.5z'},
    {k:'2',lb:'★★ 二星',n:c2,ico:'ic-silver',sub:'提醒 + 反馈二合一，任务拆到最小单元',path:'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z'},
    {k:'1',lb:'★ 一星',n:c1,ico:'ic-bronze',sub:'节点照发留痕，不做个性化反复催促',path:'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z'},
    {k:'risk',lb:'风险 / 待定档',n:risk+c0,ico:'ic-red',sub:`风险 ${risk} · 待定档 ${c0}（未满 2 节）`,path:'M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 001.7 3h16.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z'}
  ];
  const tabs=[['all','全部',all.length],['exam','考培类',all.filter(s=>catOf(s)==='exam').length],
              ['project','项目类',all.filter(s=>catOf(s)==='project').length],['subject','学科类',all.filter(s=>catOf(s)==='subject').length]];

  const hr=new Date().getHours(), greet=hr<6?'夜深了':hr<11?'早上好':hr<14?'中午好':hr<18?'下午好':'晚上好';
  const pending=allModuleTasks().filter(t=>t.assign.length&&t.done<t.total).length;
  return `
  <div class="page-head"><div class="page-title">总览看板</div></div>
  <div class="hello-card">
    <div class="hello-copy"><div class="hello-title">${greet}，学管老师 👋</div>
      <div class="hello-quote">今天也一起把每个学生照顾好，先看一眼待办和到期任务。</div></div>
    <div class="hello-side"><div>共 <b>${all.length}</b> 位在管学生 · <b>${pending}</b> 项进行中任务</div></div>
  </div>
  <div class="dash-toolbar">
    <div class="seg cat-tabs" id="dashCats">${tabs.map(([k,lb,n])=>`<button data-cat="${k}" class="${dashCat===k?'active':''}">${lb} <em>${n}</em></button>`).join('')}</div>
    <div class="search dash-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="dashSearch" value="${dashQ.replace(/"/g,'&quot;')}" placeholder="搜索赛事 / 节点 / 项目"></div>
    <button class="gqa-btn" id="btnGlobalQA" title="问一问系统功能"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2z"/></svg> <span>问一问</span></button>
  </div>
  <div class="grid g4 mb16">
    ${cards.map(c=>`<div class="card kpi kpi-click" data-openstar="${c.k}">
      <div class="kpi-top"><span class="kpi-label">${c.lb} <span class="kpi-arrow">→</span></span><span class="kpi-ico ${c.ico}"><svg viewBox="0 0 24 24"><path d="${c.path}"/></svg></span></div>
      <div class="kpi-val">${c.n}</div><div class="kpi-sub">${c.sub}</div>
    </div>`).join('')}
  </div>
  <div class="grid g21 mb16">
    <div class="card" style="padding:20px 22px">
      <div class="sec-head"><div class="sec-title">近期赛事节点</div><div class="dn-head-ops"><button class="btn btn-ghost btn-sm" data-goto="students">学生档案 →</button><button class="btn btn-ghost btn-sm" data-goto="calendar">课表月历 →</button></div></div>
      <div class="rem-toolbar">
        <div class="seg mini" id="dashNodeRanges">${[[1,'1天'],[7,'7天'],[30,'30天'],[9999,'全部']].map(([n,lb])=>`<button data-noderange="${n}" class="${dashNodeRange===n?'active':''}">${lb}</button>`).join('')}</div>
        <span class="dn-range-hint">仅未完成节点 · 与赛事与任务同步</span>
      </div>
      <div id="dashNodeWrap">${dashNodeHTML()}</div>
    </div>
    <div>
      <div class="card" style="padding:20px 22px;margin-bottom:16px">
        <div class="sec-head"><div class="sec-title">待办</div></div>
        <div class="rem-toolbar">
          <div class="seg mini" id="remRanges">${[[1,'1天'],[7,'7天'],[30,'30天'],[9999,'全部']].map(([n,lb])=>`<button data-range="${n}" class="${remRange===n?'active':''}">${lb}</button>`).join('')}</div>
          <input id="remSearch" class="mini-input" value="${remQ.replace(/"/g,'&quot;')}" placeholder="搜学生 / 任务类型">
        </div>
        <div id="dashRemindWrap">${dashRemindHTML(ss)}</div>
      </div>
      <div class="card" style="padding:20px 22px">
        <div class="sec-head"><div class="sec-title">近期升降星</div><span class="tag green">系统自动判定 · 已留痕</span></div>
        ${dashHistoryHTML(all)}
      </div>
    </div>
  </div>
`;
}
function dashTableHTML(ss){
  const q=dashQ.trim().toLowerCase();
  const list=ss.filter(s=>!q||(s.name+s.program+s.manager).toLowerCase().includes(q)).sort(compareStudents);
  const projectView=dashCat==='project';
  const head=projectView
    ? '<tr><th>学生</th><th>竞赛线</th><th>星级</th><th>出勤 <span class="th-sub">已到/已上</span></th><th>作业 <span class="th-sub">完成/总数</span></th><th>课程进度</th><th>作业文档</th><th>下次课作业</th></tr>'
    : '<tr><th>学生</th><th>类别 / 竞赛</th><th>星级</th><th>出勤 <span class="th-sub">已到/已上</span></th><th>作业 <span class="th-sub">完成/总数</span></th><th>课程进度</th><th>最近任务</th></tr>';
  const rows=list.slice(0,8).map(s=>{
    const cp=courseProgress(s), [aDone,aTotal]=attPair(s), [hDone,hTotal]=hwPair(s);
    const name=`<td>${personCell(s)}</td>`;
    const prog=`<td data-jump="schedule" data-jump-stu="${s.id}" title="点击查看该生课表"><div class="course-prog"><span class="cp-bar"><i style="width:${cp.pct}%"></i></span><span>${cp.done}/${cp.total}</span></div></td>`;
    const attCell=`<td data-jump="consume" data-jump-stu="${s.id}" title="点击查看该生课消明细">${countBar(aDone,aTotal)}</td>`, hwCell=`<td data-jump="homework" data-jump-stu="${s.id}" title="点击查看该生作业记录">${countBar(hDone,hTotal)}</td>`;
    if(projectView) return `<tr data-stu="${s.id}">${name}<td><span class="tag green">${s.program}</span></td><td>${starBadge(s.star)}</td>${attCell}${hwCell}${prog}<td>${homeworkCell(s)}</td><td style="font-size:12px;color:var(--ink2)">${trim2(s.nextHomework||'—',14)}</td></tr>`;
    return `<tr data-stu="${s.id}">${name}<td><span class="tag ${isProject(s)?'green':'blue'}">${CAT_LABEL[catOf(s)]}</span> ${trim2(s.program,10)}</td><td>${starBadge(s.star)}</td>${attCell}${hwCell}${prog}<td data-jump="tasks" data-jump-stu="${s.id}" title="点击查看该生任务清单">${recentTaskCell(s)}</td></tr>`;
  }).join('') || noStudents('当前筛选下暂无学生',projectView?8:7);
  return `<div style="overflow-x:auto"><table class="tbl"><thead>${head}</thead><tbody>${rows}</tbody></table></div>
    <div class="list-foot">显示 ${Math.min(list.length,8)} / ${list.length} 人 ${list.length>8?`<button class="btn btn-ghost btn-sm" data-showall="students">查看全部 ${list.length} 人 →</button>`:''}</div>`;
}
function buildDashboardReminders(ss){
  const q=remQ.trim().toLowerCase(), ids=new Set(ss.map(s=>s.id));
  return followUpItems().filter(x=>ids.has(x.s.id)).filter(x=>{
    const du=daysUntil(x.date);
    /* 近 N 天维度：截止日落在 [-N, +N] 天内（逾期 N 天内也算进来）；「全部」不限 */
    const inRange = remRange>=9999 ? true : Math.abs(du)<=remRange;
    return inRange && (!q||(x.s.name+x.s.program+x.title+x.note).toLowerCase().includes(q));
  }).sort((a,b)=>daysUntil(a.date)-daysUntil(b.date));
}
function followUpRow(x,showComp){
  const du=daysUntil(x.date), od=du<0;
  const customTitle=x.title&&x.title!==x.type?`<span class="fu-custom-title" title="${saEsc(x.title)}">${saEsc(trim2(x.title,26))}</span>`:'';
  const tag=x.published?`<span class="fu-tag fu-pub">${pubTypeLabel(x.type)}</span>`:followTypeTag(x.type);
  const doneBtn=x.published
    ?`<button class="fu-done" data-pubdone="${saEsc(x.pubId)}|${x.s.id}" title="标记完成">✓</button>`
    :`<button class="fu-done" data-fudone="${x.id}" title="标记完成">✓</button>`;
  const who=x.isClass?x.className:x.s.name;
  const sub=x.isClass?`${x.s.program} · ${x.memberCount} 人班课群发`:x.s.program;
  return `<div class="node-row fu-row" data-stu="${x.s.id}">
    <div class="node-ic ${od?'ic-red':'ic-brand'}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
    <div class="fu-main"><div class="node-t"><span class="fu-name">${saEsc(who)}</span> ${tag}${customTitle}</div>
      <div class="node-m">${showComp&&x.c?x.c.name+' · ':''}${saEsc(sub)} · ${fmtDate(x.date)}</div></div>
    <div class="node-time ${od?'od':''}">${od?'逾期 '+Math.abs(du)+' 天':du===0?'今天':'剩 '+du+' 天'}</div>
    ${doneBtn}
  </div>`;
}
function dashRemindHTML(ss){
  const list=buildDashboardReminders(ss), top=list.slice(0,10);
  const rows=top.map(x=>followUpRow(x,false)).join('')||'<div style="color:var(--ink3);font-size:12.5px;padding:8px 0">当前范围内暂无跟进任务</div>';
  const overdueAll=followUpItems().filter(x=>daysUntil(x.date)<0).length;
  const overdueHidden=remRange>=9999?0:Math.max(0,overdueAll-list.filter(x=>daysUntil(x.date)<0).length);
  return rows+`<div class="list-foot"><span>共 ${list.length} 条待办${overdueHidden?` · 另有 ${overdueHidden} 条更早逾期（切「全部」查看）`:''}</span>${list.length>5?`<button class="btn btn-ghost btn-sm" data-showall="reminders">查看全部 →</button>`:''}</div>`;
}
function dashHistoryHTML(all){
  const hist=all.flatMap(s=>s.history.map(h=>({...h,name:s.name,program:s.program}))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  return hist.map(h=>`<div class="node-row"><div class="node-ic ${h.to>h.from?'ic-green':'ic-red'}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></div>
    <div><div class="node-t">${h.name} · ${h.from}星 → ${h.to}星</div><div class="node-m">${trim2(h.reason,34)}</div></div><div class="node-time">${fmtDate(h.date)}</div></div>`).join('')||'<div style="color:var(--ink3);font-size:12.5px">暂无升降记录</div>';
}
function refreshDash(){
  const ss=state.students.filter(s=>dashCat==='all'||catOf(s)===dashCat);
  const t=$('#dashTableWrap'), r=$('#dashRemindWrap'), n=$('#dashNodeWrap');
  if(t) t.innerHTML=dashTableHTML(ss);
  if(r) r.innerHTML=dashRemindHTML(ss);
  if(n) n.innerHTML=dashNodeHTML();
}

function renderStudents(){
  return `
  <div class="page-head"><div class="page-title">学生档案</div></div>
  <div class="card" style="padding:18px 20px">
    <div class="stu-click-tip"><span class="stu-tip-ico"><svg viewBox="0 0 24 24"><path d="M9 11V5a2 2 0 014 0v5M13 10V8a2 2 0 014 0v3M17 11a2 2 0 014 0v4c0 4-2.5 6-6 6h-2c-2.2 0-3.5-.8-4.6-2.3L5 14.5a2 2 0 013-2.6L9 13"/></svg></span>
      <div><b>点击姓名查看档案</b><span>点击学生姓名打开完整学生档案（班级 / 课表 / 作业 / 课消 / 成绩等 12 个面板）</span></div></div>
    <div class="filterbar">
      <div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="stuSearch" placeholder="搜索姓名 / 竞赛线 / 学管"></div>
      <div class="seg" id="starFilter"><button class="active" data-f="all">全部</button><button data-f="3">★★★</button><button data-f="2">★★</button><button data-f="1">★</button><button data-f="0">待定</button></div>
      <div class="seg" id="statusFilter"><button class="active" data-s="all">全部状态</button>${SERVICE_STATUS.map(x=>`<button data-s="${x}">${x}</button>`).join('')}</div>
    </div>
    <div style="overflow-x:auto"><table class="tbl"><thead><tr>
      <th>学生</th><th>竞赛线 / 班级</th><th>星级</th><th>出勤</th><th>作业按时</th><th>课程进度</th><th>最近任务</th><th>学管</th><th>服务状态</th>
    </tr></thead><tbody id="stuBody"></tbody></table></div>
  </div>`;
}
function renderStuRows(){
  const q=($('#stuSearch')?.value||'').trim().toLowerCase();
  const f=$('#starFilter .active')?.dataset.f||'all';
  const st=$('#statusFilter .active')?.dataset.s||'all';
  const ss=state.students.filter(s=>{
    const okF=f==='all'||String(s.star)===f;
    const okS=st==='all'||(s.serviceStatus||'服务中')===st;
    const okQ=!q||(s.name+s.program+s.manager).toLowerCase().includes(q);
    return okF&&okS&&okQ;
  }).sort(compareStudents);
  const el=$('#stuBody'); if(!el)return;
  el.innerHTML=ss.map(s=>{const cp=courseProgress(s),[ad,at]=attPair(s),[hd,ht]=hwPair(s);return `<tr data-stu="${s.id}">
    <td><div class="person-cell"><div class="person-name">${saEsc(s.name)}</div></div></td>
    <td><span class="tag ${isProject(s)?'green':'blue'}">${s.program}</span><div class="stu-cls" title="${saEsc(s.className)}">${trim2(s.className,16)}</div></td>
    <td class="stu-star-cell">${starBadge(s.star)}</td>
    <td data-jump="consume" data-jump-stu="${s.id}" title="点击查看该生课消明细">${rateBar(attRate(s))}<div class="rate-pair">${ad}/${at}</div></td>
    <td data-jump="homework" data-jump-stu="${s.id}" title="点击查看该生作业记录">${rateBar(hwRate(s))}<div class="rate-pair">${hd}/${ht}</div></td>
    <td data-jump="schedule" data-jump-stu="${s.id}" title="点击查看该生课表"><div class="course-prog"><span class="cp-bar"><i style="width:${cp.pct}%"></i></span><span>${cp.done}/${cp.total}</span></div></td>
    <td data-jump="tasks" data-jump-stu="${s.id}" title="点击查看该生任务清单">${recentTaskCell(s)}</td>
    <td>${s.manager}</td>
    <td><span class="tag ${STATUS_TONE[s.serviceStatus]||'soft'}">${s.serviceStatus||'服务中'}</span></td>
  </tr>`;}).join('')||noStudents('当前筛选下暂无学生',9);
}

/* ---------- 星级评定（自动判定，只读展示） ---------- */
/* V4-2 搜索：项目 / 学管 / 学生 三维过滤，只重建下拉与指标面板，不重渲染整页（保持输入焦点） */
function filterRatingStudents(v){
  ratingQ=v;
  const q=ratingQ.trim().toLowerCase(), ss=state.students;
  const list=ss.filter(s=>!q||(s.name+s.program+s.manager).toLowerCase().includes(q));
  const keep=(ratingTarget&&list.some(s=>s.id===ratingTarget))?ratingTarget:(list[0]?.id||'');
  const sel=$('#ratingStudent');
  if(sel){
    sel.innerHTML=list.map(x=>`<option value="${x.id}" ${x.id===keep?'selected':''}>${x.name} · ${x.program} · ${autoStar(x)}星</option>`).join('')||'<option value="">无匹配学生</option>';
    if(keep){ratingTarget=keep;sel.value=keep;}
  }
  const mc=$('#ratingMatch'); if(mc)mc.textContent=`匹配 ${list.length} / ${ss.length} 人`;
  renderAutoMetrics(); renderScorePanel();
}
function filterReportStudents(v){
  reportQ=v;
  const q=reportQ.trim().toLowerCase(), ss=state.students;
  const list=ss.filter(s=>!q||(s.name+s.program+s.manager).toLowerCase().includes(q));
  const sel=$('#cfgStudent');
  if(sel) sel.innerHTML=list.map(x=>`<option value="${x.id}">${x.name} · ${x.program} · ${CAT_LABEL[catOf(x)]}</option>`).join('')||'<option value="">无匹配学生</option>';
  const mc=$('#reportMatch'); if(mc)mc.textContent=`匹配 ${list.length} / ${ss.length} 人`;
}
function renderRating(){
  /* V7 星级管理：仅保留「评级通知」与「降星审批」两个模块，前两个模块（评定对象 + 自动判定面板）不再显示 */
  return `
  <div class="page-head"><div class="page-title">星级管理</div></div>
  ${renderRatingNoticeSection()}
  ${renderDemotionSection()}`;
}
function renderAutoMetrics(){
  const s=state.students.find(x=>x.id===ratingTarget); if(!s)return;
  const m=metricsOf(s), rc=state.ruleConfig, w=rc.weights, cp=courseProgress(s);
  const el=$('#autoMetrics'); if(!el)return;
  el.innerHTML=`
    <div class="metric-row"><div class="metric-head"><span class="metric-name">出勤率</span><span class="metric-w">权重 ${w.attendance}%</span></div>
      <div class="metric-desc">教务明细：到课 ${attFrac(s)} 次（系统计算 ${m.attendance}%）</div>
      <div class="auto-val">${rateBar(m.attendance)}</div></div>
    <div class="metric-row"><div class="metric-head"><span class="metric-name">作业按时提交率</span><span class="metric-w">权重 ${w.homework}%</span></div>
      <div class="metric-desc">教务明细：按时 ${hwFrac(s)} 次（系统计算 ${m.homework}%）</div>
      <div class="auto-val">${rateBar(m.homework)}</div></div>
    <div class="metric-row"><div class="metric-head"><span class="metric-name">学生主动性</span><span class="metric-w">权重 ${w.initiative}%</span></div>
      <div class="metric-desc">按近 2 周答疑/课堂提问次数自动分档：本周 ${s.weekly.questions} 次 → <b>${m.initiative}</b></div>
      <div class="auto-val"><span class="tag blue">${m.initiative}</span></div></div>
    <div class="metric-row"><div class="metric-head"><span class="metric-name">家长响应</span><span class="metric-w">权重 ${w.parent}%</span></div>
      <div class="metric-desc">按家校沟通实际响应时长自动分档：${s.parentResponseHours??72} 小时 → <b>${m.parent}</b></div>
      <div class="auto-val"><span class="tag blue">${m.parent}</span></div></div>
    <div class="metric-row"><div class="metric-head"><span class="metric-name">课程进度 / 连续缺课</span><span class="metric-w">否决项</span></div>
      <div class="metric-desc">已上 ${cp.done}/${cp.total} 节（${cp.pct}%）· 连续缺课 ${m.consecAbsent} 次${cp.done<2?' · 未满 2 节暂不定档':''}</div>
      <div class="auto-val"><span class="tag ${m.consecAbsent>=2?'red':'green'}">${m.consecAbsent} 次</span></div></div>`;
}
function renderScorePanel(){
  const s=state.students.find(x=>x.id===ratingTarget); if(!s)return;
  const ev=evalOf(s), p=ev.parts, rc=state.ruleConfig, w=rc.weights;
  const R=54,C=2*Math.PI*R, off=C*(1-ev.total/100);
  const brk=[['出勤',p.attendance,w.attendance],['作业',p.homework,w.homework],['主动',p.initiative,w.initiative],['家长',p.parent,w.parent]];
  const el=$('#scorePanel'); if(!el)return;
  const finalStar=autoStar(s);
  el.innerHTML=`
    <div style="font-size:13px;font-weight:600;text-align:center">系统自动判定结果</div>
    <div class="score-ring"><svg width="132" height="132" viewBox="0 0 132 132"><circle cx="66" cy="66" r="${R}" stroke="var(--line2)" stroke-width="11"/><circle cx="66" cy="66" r="${R}" stroke="var(--brand)" stroke-width="11" stroke-dasharray="${C}" stroke-dashoffset="${off}" stroke-linecap="round"/></svg>
      <div class="num"><b>${ev.total}</b><span>总分 / 100</span></div></div>
    <div class="score-suggest"><div class="lbl">自动判定</div><div class="big">${starBadge(finalStar)}</div>
      <div style="font-size:11.5px;color:var(--ink3);margin-top:5px">${courseProgress(s).done<2?'未满 2 节课，暂不定档':'依据客观数据与规则自动计算'}</div></div>
    <div class="score-break">${brk.map(([n,v,wt])=>`<div class="brk-row"><span class="bn">${n}·${wt}%</span><span class="bt"><i style="width:${v}%"></i></span><span class="bv">${v}</span></div>`).join('')}</div>
    <div class="reason-box"><b>判定依据（来自规则配置）</b><br>${ev.reasons.map(r=>'· '+r).join('<br>')}</div>
    <div class="note-box" style="margin-top:12px">如需调整判定口径，请到「星级规则配置」修改权重、档位或判定条件；所有学生星级会即时重算。</div>`;
}

/* ---------- 星级规则配置页 ---------- */
function renderStarRules(){
  const rc=state.ruleConfig;
  const bandRows=(key)=>rc.bands[key].map((b,i)=>`<span class="band-chip">≥ ${b[0]} 分 <b>${b[1]}</b><button data-delband="${key}" data-i="${i}" title="删除">×</button></span>`).join('');
  const optRows=(key)=>Object.entries(rc.optionScores[key]).map(([k,v])=>`<div class="opt-row"><span>${k}</span><input type="number" min="0" max="100" value="${v}" data-opt="${key}" data-k="${k}"><button class="btn btn-ghost btn-sm" data-delopt="${key}" data-k="${k}">删除</button></div>`).join('');
  return `
  <div class="page-head"><div class="page-title">星级规则配置</div></div>
  <div class="card rule-block">
    <div class="sec-head"><div class="sec-title">1 · 维度权重 <span class="hint">四项之和需为 100%</span></div><button class="btn btn-primary btn-sm" id="btnSaveRules">保存全部规则</button></div>
    <div class="grid g4">
      ${[['attendance','出勤率'],['homework','作业按时率'],['initiative','学生主动性（提问次数自动分档）'],['parent','家长响应（响应时长自动分档）']].map(([k,lb])=>`<div class="field"><label>${lb}（%）</label><input type="number" min="0" max="100" id="rw_${k}" value="${rc.weights[k]}"></div>`).join('')}
    </div>
    <div class="grid g2" style="margin-top:14px">
      <div class="field"><label>三星分数线（≥）</label><input type="number" id="th_three" value="${rc.thresholds.three}"></div>
      <div class="field"><label>二星分数线（≥）</label><input type="number" id="th_two" value="${rc.thresholds.two}"></div>
    </div>
  </div>
  <div class="grid g2 mb16">
    <div class="card rule-block">
      <div class="sec-head"><div class="sec-title">2 · 出勤率档位分</div><button class="btn btn-ghost btn-sm" data-addband="attendance">+ 增加档位</button></div>
      <div class="band-wrap">${bandRows('attendance')}</div>
      <div class="field" style="margin-top:12px"><label>新增档位：分数线下限 → 得分</label><div style="display:flex;gap:8px"><input type="number" id="nb_attendance_min" placeholder="如 90"><input type="number" id="nb_attendance_score" placeholder="如 100"><button class="btn btn-ghost btn-sm" data-addband2="attendance">添加</button></div></div>
    </div>
    <div class="card rule-block">
      <div class="sec-head"><div class="sec-title">3 · 作业档位分</div><button class="btn btn-ghost btn-sm" data-addband="homework">+ 增加档位</button></div>
      <div class="band-wrap">${bandRows('homework')}</div>
      <div class="field" style="margin-top:12px"><label>新增档位：分数线下限 → 得分</label><div style="display:flex;gap:8px"><input type="number" id="nb_homework_min" placeholder="如 80"><input type="number" id="nb_homework_score" placeholder="如 100"><button class="btn btn-ghost btn-sm" data-addband2="homework">添加</button></div></div>
    </div>
  </div>
  <div class="grid g2 mb16">
    <div class="card rule-block">
      <div class="sec-head"><div class="sec-title">4 · 主动性分值（自动分档映射）</div><button class="btn btn-ghost btn-sm" data-addopt="initiative">+ 增加选项</button></div>
      ${optRows('initiative')}
      <div class="field" style="margin-top:10px"><input id="no_initiative" placeholder="新选项名称"><button class="btn btn-ghost btn-sm" data-addopt2="initiative" style="margin-top:8px">添加</button></div>
    </div>
    <div class="card rule-block">
      <div class="sec-head"><div class="sec-title">5 · 家长响应分值（自动分档映射）</div><button class="btn btn-ghost btn-sm" data-addopt="parent">+ 增加选项</button></div>
      ${optRows('parent')}
      <div class="field" style="margin-top:10px"><input id="no_parent" placeholder="新选项名称"><button class="btn btn-ghost btn-sm" data-addopt2="parent" style="margin-top:8px">添加</button></div>
    </div>
  </div>
  <div class="card rule-block">
    <div class="sec-head"><div class="sec-title">6 · 判定条件（否决 / 封顶 / 保底）</div><button class="btn btn-primary btn-sm" id="btnAddRule">+ 新增判定条件</button></div>
    <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>启用</th><th>类型</th><th>条件</th><th>动作</th><th>依据说明</th><th>操作</th></tr></thead><tbody>
      ${rc.rules.map(r=>`<tr>
        <td><input type="checkbox" data-ruleenable="${r.id}" ${r.enabled!==false?'checked':''}></td>
        <td><span class="tag ${r.type==='veto'?'red':r.type==='tag'?'amber':'green'}">${r.type==='veto'?'一票否决':r.type==='tag'?'标签例外':'星级保底'}</span></td>
        <td>${fieldLabel(r.field)} ${r.op==='has'?'包含':r.op} ${r.value}</td>
        <td>${r.action==='max'?'最高':'至少'} ${r.star} 星</td>
        <td>${r.reason}</td>
        <td><button class="btn btn-ghost btn-sm" data-editrule="${r.id}">编辑</button> <button class="btn btn-ghost btn-sm" data-delrule="${r.id}">删除</button></td>
      </tr>`).join('')}
    </tbody></table></div>
  </div>`;
}
function fieldLabel(f){ return {attendance:'出勤率',homework:'作业率',consecAbsent:'连续缺课',tag:'学生标签',channel:'渠道'}[f]||f; }

/* ============================================================
   报告中心（面向家长：去内部术语、去目标分、嵌入往年分数线）
   ============================================================ */
function renderReports(){
  const ss=state.students;
  const q=reportQ.trim().toLowerCase();
  const list=ss.filter(s=>!q||(s.name+s.program+s.manager).toLowerCase().includes(q));
  return `
  <div class="page-head"><div class="page-title">报告中心</div></div>
  <div class="report-layout">
    <div class="card cfg-card">
      <div class="sec-title mb16">报告配置</div>
      <div class="search cfg-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="reportSearch" value="${saEsc(reportQ)}" placeholder="搜索项目 / 学管 / 学生"></div>
      <div class="match-count" id="reportMatch" style="margin-bottom:12px">匹配 ${list.length} / ${ss.length} 人</div>
      <div class="field"><label>学生</label><select id="cfgStudent">${list.map(x=>`<option value="${x.id}">${x.name} · ${x.program} · ${CAT_LABEL[catOf(x)]}</option>`).join('')||'<option value="">无匹配学生</option>'}</select></div>
      <div class="field"><label>报告类型</label><select id="cfgType"><option value="week">学习周报</option><option value="month">学习月报</option></select></div>
      <div class="field"><label>周期</label><input type="text" id="cfgPeriod" value="${periodLabel()}"></div>
      <div class="field"><label>给家长的话（可选）</label><textarea id="cfgNote" placeholder="留空则由系统依据数据生成…"></textarea></div>
      <div style="border-top:1px solid var(--line);padding-top:12px;margin-top:4px">
        <div class="toggle-row"><span>学习叙述</span><div class="switch on" data-cfg="aiNarrative"><i></i></div></div>
        <div class="toggle-row"><span>包含学习重点与改进方向</span><div class="switch on" data-cfg="showGAP"><i></i></div></div>
        <div class="toggle-row"><span>包含作业附件</span><div class="switch on" data-cfg="showHw"><i></i></div></div>
      </div>
      <button class="btn btn-primary" id="btnGenReport" style="width:100%;justify-content:center;margin-top:14px">生成报告</button>
      <div class="grid g2" style="gap:8px;margin-top:10px">
        <button class="btn btn-ghost btn-sm" id="btnPrint" style="justify-content:center">打印/PDF</button>
        <button class="btn btn-ghost btn-sm" id="btnWord" style="justify-content:center">导出 Word</button>
      </div>
      <button class="btn btn-ghost btn-sm" id="btnCopyMd" style="width:100%;justify-content:center;margin-top:8px">复制为 Markdown 文本</button>
    </div>
    <div class="paper-wrap" id="paperWrap"><div class="empty-paper"><p>选择学生并点击「生成报告」<br>这里会实时预览学习报告</p></div></div>
  </div>`;
}
function periodLabel(reportType){
  const d=new Date();
  if(reportType==='month'||(!reportType&&period==='month')) return `${d.getFullYear()}年${d.getMonth()+1}月`;
  const Mon=new Date(d); Mon.setDate(d.getDate()-(d.getDay()+6)%7);
  const Sun=new Date(Mon); Sun.setDate(Mon.getDate()+6);
  const f=x=>`${x.getMonth()+1}/${x.getDate()}`;
  return `${f(Mon)} - ${f(Sun)}`;
}
/* 家长视角叙述：只用通俗语言，不出现星级/规则/差异化服务等内部词 */
function aiNarrative(s,type){
  const proj=isProject(s), m=s.weekly.mock;
  const topWrong=s.weekly.wrongTopics.slice(0,2).map(x=>x.n).join('、');
  const initTxt=s.weekly.questions>=4?'课堂上能主动提问并复盘':s.weekly.questions===0?'课堂互动较少，需要更多鼓励':'在提醒后能参与课堂互动';
  const cp=courseProgress(s);
  if(proj){
    const docs=(s.homeworkFiles||[]).length;
    return `${type==='month'?'本月':'本周'}${s.name}（${s.program}）出勤 ${attRate(s)}%（${attFrac(s)} 次），作业按时提交 ${hwRate(s)}%（${hwFrac(s)} 次），课程进度 ${cp.done}/${cp.total} 节。${initTxt}。教务系统已归档阶段作业文档 ${docs} 份。\n\n下次课任务：${s.nextHomework||'待老师补充'}。项目类学习以阶段成果与任务推进来衡量，我们会按节点同步具体交付情况。`;
  }
  const diff=m?m.score-(m.last??m.score):0;
  const trendTxt=diff>0?`较上次提升 ${diff} 分`:diff<0?`较上次回落 ${Math.abs(diff)} 分`:'与上次基本持平';
  const acc=accuracyOf(s);
  if(type==='month') return `本月${s.name}（${s.program}）出勤 ${attRate(s)}%，作业按时提交 ${hwRate(s)}%，课程进度 ${cp.done}/${cp.total} 节，${initTxt}。${m?`最近一次${m.name}得分 ${m.score}，${trendTxt}。`:''}${acc!=null?`近阶段练习正确率 ${acc}%。`:''}练习中出错较多的内容集中在 ${topWrong}，老师已按具体知识点做了梳理。\n\n接下来会针对这些内容安排专项练习，并在下次课反馈完成情况。`;
  return `本周${s.name}（${s.program}）出勤 ${attRate(s)}%，作业按时 ${hwRate(s)}%，课程进度 ${cp.done}/${cp.total} 节。${m?`${m.name}得分 ${m.score}，${trendTxt}。`:''}${acc!=null?`近阶段练习正确率 ${acc}%。`:''}本周出错较多的是 ${topWrong}，已按知识点完成梳理。`;
}
function aiGap(s){
  const m=s.weekly.mock, t=s.weekly.wrongTopics.slice(0,3).map(x=>x.n).join('、');
  if(isProject(s)) return `本阶段需要重点推进：${t}。\n下一步：明确下次课任务的交付标准与提交时间，完成后我们会同步具体成果。`;
  const trendPart=m?`最近一次测评 ${m.score} 分，${m.score<(m.last??m.score)?'较上次有所回落':'整体保持进步'}。`:'';
  return `需要重点练习的内容：${t}。${trendPart}\n接下来：针对 ${s.weekly.wrongTopics[0]?.n??'薄弱知识点'} 安排同类练习，并在下次课复盘掌握情况。`;
}
function aiParentTalk(s){
  const m=s.weekly.mock, cp=courseProgress(s);
  if(isProject(s)) return `"${s.name}家长您好，本周出勤 ${attRate(s)}%（${attFrac(s)} 次），作业按时 ${hwRate(s)}%（${hwFrac(s)} 次），课程进度 ${cp.done}/${cp.total} 节。阶段作业文档已归档 ${(s.homeworkFiles||[]).length} 份，下次课任务是「${s.nextHomework||'待老师补充'}」。我们会在节点完成后同步具体交付情况。"`;
  return `"${s.name}家长您好，本周出勤 ${attRate(s)}%，作业按时 ${hwRate(s)}%，课程进度 ${cp.done}/${cp.total} 节。${m?`最近一次测评 ${m.score} 分，较上次${m.score>=m.last?'提升':'回落'} ${Math.abs(m.score-(m.last??m.score))} 分。`:''}${accuracyOf(s)!=null?`近阶段练习正确率 ${accuracyOf(s)}%。`:''}接下来我们会针对 ${s.weekly.wrongTopics[0]?.n??'薄弱知识点'} 安排专项练习，并同步孩子的完成情况。"`;
}
function scoreLineSection(s,type){
  if(isProject(s)||type!=='month') return '';
  const comps=(state.competitions||[]).filter(c=>c.program===s.program&&(c.scoreLines||[]).length);
  if(!comps.length) return '';
  const rows=comps.flatMap(c=>c.scoreLines.map(l=>`<tr><td>${c.name}</td><td>${l.year} 年</td><td>${l.line}</td></tr>`)).join('');
  return `<h2>往年分数线参考</h2><table class="score-line-tbl"><tr><th>赛事</th><th>年份</th><th>分数线</th></tr>${rows}</table>
    <p style="font-size:11px;color:var(--ink3)">以上为往年公开分数线，仅供家庭规划参考，不代表本届结果。</p>`;
}
function homeworkAttachmentSection(s){
  const files=s.homeworkFiles||[];
  const head='<h2>作业文档与下次课任务</h2>';
  let body='<table><tr><th>作业文档 / 图片</th><th>知识点 / 主题</th><th>上传日期</th></tr>';
  if(!files.length) body+='<tr><td colspan="3">本周期暂无上传的作业文档或图片。</td></tr>';
  files.forEach(f=>{
    let cell;
    if(f.kind==='image'){
      const src=f.url||('data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><rect width="180" height="120" fill="#eef7f2"/><text x="90" y="65" font-size="13" fill="#5c8f7d" text-anchor="middle">${f.name}</text></svg>`));
      cell=`<img class="gr-hwimg" src="${src}" alt="${f.name}"><div style="font-size:10.5px;margin-top:3px">${f.name}</div>`;
    } else cell=`<a class="gr-file" href="${f.url||'#'}" target="_blank" rel="noopener">${f.name} · 打开在线文档</a>`;
    body+=`<tr><td>${cell}</td><td>${f.topic||'-'}</td><td>${f.date||'-'}</td></tr>`;
  });
  body+='</table>';
  if(isProject(s)) body+=`<p><b>下次课任务：</b>${s.nextHomework||'待老师补充'}</p>`;
  return head+body;
}
function buildReport(s,type){
  if(!s)return '';
  const proj=isProject(s), m=s.weekly.mock, isMonth=type==='month', acc=accuracyOf(s);
  const custom=$('#cfgNote')?.value?.trim();
  const narrative=cfg.aiNarrative?aiNarrative(s,type):'（请老师补充本周期学习说明）';
  const parentTxt=custom||aiParentTalk(s);
  const att=attRate(s), hw=hwRate(s), cp=courseProgress(s);
  const gapSec=cfg.showGAP?`<h2>学习重点与改进方向</h2><p style="white-space:pre-wrap">${aiGap(s)}</p>`:'';
  const kpis=proj
    ? [['出勤率',att+'%'],['作业按时率',hw+'%'],['课程进度',`${cp.done}/${cp.total}`],['作业文档',(s.homeworkFiles||[]).length+' 份']]
    : [['出勤率',att+'%'],['作业按时率',hw+'%'],['正确率',acc!=null?acc+'%':'—'],['课程进度',`${cp.done}/${cp.total}`]];
  const overviewRows=proj
    ? `<tr><td>累计出勤</td><td>${attFrac(s)} 次（${att}%）</td><td>作业按时提交</td><td>${hwFrac(s)} 次（${hw}%）</td></tr>
       <tr><td>课程进度</td><td>${cp.done}/${cp.total} 节（${cp.pct}%）</td><td>作业文档</td><td>${(s.homeworkFiles||[]).length} 份已归档</td></tr>
       <tr><td>下次课任务</td><td colspan="3">${s.nextHomework||'待老师补充'}</td></tr>`
    : `<tr><td>累计出勤</td><td>${attFrac(s)} 次（${att}%）</td><td>作业按时提交</td><td>${hwFrac(s)} 次（${hw}%）</td></tr>
       <tr><td>课程进度</td><td>${cp.done}/${cp.total} 节（${cp.pct}%）</td><td>近阶段正确率</td><td>${acc!=null?acc+'%':'—'}${s.accuracyLabel?'（'+s.accuracyLabel+'）':''}</td></tr>
       <tr><td>最近测评</td><td>${m?.name??'-'}</td><td>本次得分</td><td>${m?.score??'-'} ${trend(m)}</td></tr>`;
  const wrongSec=proj?'':`<h2>练习情况</h2><table><tr><th>知识点</th><th>出错次数</th></tr>${s.weekly.wrongTopics.map(w=>`<tr><td>${w.n}</td><td>${w.c}</td></tr>`).join('')}</table>`;
  return `
  <div class="paper green" id="reportPaper">
    <div class="gr-top"></div>
    <h1>${s.program} 学习${isMonth?'月报':'周报'}</h1>
    <div class="paper-sub">学习管理平台 · 学习成长报告　|　${periodLabel()}　|　${CAT_LABEL[catOf(s)]}</div>
    <div class="gr-banner"><div class="gr-logo"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.35l-5.81 3.05 1.11-6.47L2.6 9.35l6.5-.95L12 2.5z"/></svg></div>
      <div><b>学习管理平台 · 学习成长报告</b><br><span>${proj?'以阶段成果记录进度，以节点驱动下一步':'以证据记录进步，以练习驱动提升'}</span></div></div>
    <div class="gr-kpis">${kpis.map(k=>`<div class="gr-kpi"><div class="k">${k[0]}</div><div class="v">${k[1]}</div></div>`).join('')}</div>
    <div class="paper-meta"><span>学生：<b>${s.name}</b></span><span>年级：<b>${s.grade}</b></span>
      <span>竞赛线：<b>${s.program}</b></span><span>老师：<b>${s.manager}</b></span>
      <span>${proj?'下次任务':'关键日期'}：<b>${proj?trim2(s.nextHomework||'待补充',14):s.examDate}</b></span></div>
    <h2>一、本${isMonth?'月':'周'}学习概览</h2>
    <table><tr><th>指标</th><th>数值</th><th>指标</th><th>数值</th></tr>${overviewRows}</table>
    <p style="white-space:pre-wrap">${narrative}</p>
    ${wrongSec}${gapSec}${scoreLineSection(s,type)}
    <h2>给家长的话</h2>
    <div class="callout" style="white-space:pre-wrap">${parentTxt}</div>
    ${cfg.showHw!==false?homeworkAttachmentSection(s):''}
    <div class="paper-foot"><span>学习管理平台 · 学生动态管理工作台</span><span>生成时间：${new Date().toLocaleString('zh-CN')}</span></div>
  </div>`;
}

/* ============================================================
   赛事与任务（重构：① 赛事列表+时间线+任务配置+完成统计+学管提醒 ② 任务list+节点时间窗）
   ============================================================ */
function compById(id){ return (state.competitions||[]).find(c=>c.id===id); }
function studentsOfProgram(p){ return state.students.filter(s=>s.program===p); }
function taskStatus(taskId,sid){ return state.taskProgress?.[taskId]?.[sid]||'todo'; }
function setTaskStatus(taskId,sid,st){ state.taskProgress=state.taskProgress||{}; state.taskProgress[taskId]=state.taskProgress[taskId]||{}; state.taskProgress[taskId][sid]=st; save(); }
const ST_LABEL={todo:'未开始',doing:'进行中',done:'已完成'};
function taskDueText(t){ const du=daysUntil(t.due); return du<0?`<span class="due-soon">逾期 ${Math.abs(du)} 天</span>`:du===0?'<span class="due-soon">今天截止</span>':`<span class="due-ok">剩 ${du} 天 · ${fmtDate(t.due)}</span>`; }
/* V33：一级口径 = 考培(exam) / 项目(project) / 其他(subject 与未分类)；二级分类按 compCat().l2 */
function compBizKey(c){
  const k=compCat(c).cat;
  return k==='exam'?'exam':k==='project'?'project':'other';
}
const COMP_BIZ_OPTS=[['all','全部'],['exam','考培'],['project','项目'],['other','其他']];
function compL2List(){
  const q=compQ.trim().toLowerCase(), set=new Set();
  (state.competitions||[]).forEach(c=>{
    if(compFilter!=='all'&&c.status!==compFilter)return;
    if(q&&!(c.name+c.program).toLowerCase().includes(q))return;
    if(compBiz!=='all'&&compBizKey(c)!==compBiz)return;
    const l2=compCat(c).l2||'';
    if(l2&&l2!=='-'&&l2!=='待补充')set.add(l2);
  });
  return [...set].sort((a,b)=>a.localeCompare(b,'zh-CN'));
}
function compCatSelectorsHTML(){
  const l2s=compL2List();
  if(compL2!=='all'&&!l2s.includes(compL2))compL2='all';   /* 一级/上架口径变化后自动回落到全部 */
  const ico='<svg class="cf-sel-ico" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  const caret='<svg class="cf-sel-caret" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
  const wrap=(sel,on)=>`<span class="cf-sel-wrap${on?' on':''}">${ico}${sel}${caret}</span>`;
  const biz=wrap(`<select class="cf-sel" id="compBizSel">${COMP_BIZ_OPTS.map(([k,l])=>`<option value="${k}" ${compBiz===k?'selected':''}>${l}</option>`).join('')}</select>`,compBiz!=='all');
  const l2=wrap(`<select class="cf-sel" id="compL2Sel"><option value="all">全部二级分类</option>${l2s.map(v=>`<option value="${saEsc(v)}" ${compL2===v?'selected':''}>${saEsc(v)}</option>`).join('')}</select>`,compL2!=='all');
  return biz+l2;
}
function visibleComps(){
  const order=window.COMP_CAT_ORDER||[];
  return (state.competitions||[])
    .map((c,i)=>({c,i}))
    .filter(({c})=>(compFilter==='all'||c.status===compFilter)
      &&(compBiz==='all'||compBizKey(c)===compBiz)
      &&(compL2==='all'||(compCat(c).l2||'-')===compL2)
      &&(!compQ||(c.name+c.program).toLowerCase().includes(compQ.toLowerCase())))
    .sort((a,b)=>{
      const ga=order.indexOf(a.c.catGroup||''), gb=order.indexOf(b.c.catGroup||'');
      const ka=ga<0?9999:ga, kb=gb<0?9999:gb;
      return ka-kb||a.i-b.i;   /* 同类相邻，类内保持原有顺序 */
    }).map(x=>x.c);
}
function compStats(c){
  const stus=studentsOfProgram(c.program);
  /* 人数口径：完成/未完成按「学生」统计（非任务×学生人次），确保 完成+未完成=参与人数 自洽。
     一名学生：其名下全部任务均完成才计入「完成」，否则计入「未完成」。 */
  let done=0,undone=0,doing=0,overdue=0;
  stus.forEach(s=>{
    const tasks=c.tasks||[];
    if(!tasks.length){undone++;return;}
    const allDone=tasks.every(t=>taskStatus(t.id,s.id)==='done');
    if(allDone){done++;}
    else{
      undone++;
      if(tasks.some(t=>taskStatus(t.id,s.id)==='doing'))doing++;
      if(tasks.some(t=>taskStatus(t.id,s.id)!=='done'&&isPast(t.due)))overdue++;
    }
  });
  return {n:stus.length,tasks:c.tasks.length,done,undone,doing,overdue,rate:stus.length?Math.round(done/stus.length*100):0};
}
/* V26：统一任务实例 = 发布任务 + 促签任务 + 按课表基础服务（课前提醒/课后反馈）；
   赛事节点任务仍由 raceFocusTasks 单独提供，不再走这里。 */
function allModuleTasks(){
  const out=[];
/* 标准任务按 FOLLOW_MODULE 分派（现仅课前提醒/课后反馈两类） */
  const pubSeen=new Set();
  followUpItems().forEach(f=>{
    if(f.published){
      /* 任务发布：按 pubId 聚合成一条任务（总人数 / 完成 / 未完成） */
      if(pubSeen.has(f.pubId))return; pubSeen.add(f.pubId);
      const p=(state.publishedTasks||[]).find(x=>x.id===f.pubId); if(!p)return;
      const assign=(p.sids||[]).map(sid=>state.students.find(s=>s.id===sid)).filter(Boolean);
      out.push(mkTask(p.id,p.type==='race'?'race':p.type==='basic'?'basic':p.type==='dynamic'?'dynamic':'renew',p.title,p.note,p.due,assign,null,null));
      return;
    }
    /* 标题保持「标准类型 · 学生」前缀，确保 followKindOf / 聚合统计口径不被自定义标题破坏 */
    out.push(mkTask(f.id,FOLLOW_MODULE[f.type]||'basic',f.type+' · '+f.s.name,f.note,f.date,[f.s],null,f.c));
  });
  (state.taskModules?.promo||[]).forEach(p=>{
    const c=p.compId?compById(p.compId):null;
    const assign=c?studentsOfProgram(c.program):state.students;
    out.push(mkTask(p.id,'promo',p.title,p.desc,p.due||shiftDateStr(today(),7),assign,null,c));
  });
  return out;
}
function mkTask(id,module,title,desc,due,assign,star,comp,freq){
  const done=assign.filter(s=>taskStatus(id,s.id)==='done').length;
  return {id,module,title,desc:desc||'',due:duestr(due),assign,star,comp,freq,done,
    total:assign.length,pct:assign.length?Math.round(done/assign.length*100):0,undone:assign.length-done};
}
/* 赛事近期任务聚焦：仅当前选中竞赛的「配置节点 + 发布的所属任务」，按学生跟踪完成进度。
   节点用稳定 id（NODE_<compId>_<节点名>）以便逐生标记完成；切换竞赛即切换展示内容。 */
function raceFocusTasks(comp){
  if(!comp) return [];
  const assign=studentsOfProgram(comp.program);
  const out=[];
  (comp.nodes||[]).filter(n=>n.date).forEach(n=>{
    const nid='NODE_'+comp.id+'_'+n.n;
    out.push(mkTask(nid,'race',n.n,'赛事节点 · '+comp.name,n.date,assign,null,comp));
  });
  (state.publishedTasks||[]).forEach(p=>{
    if(p.type!=='race')return;
    const belongs=p.compId===comp.id
      ||(p.scope==='program'&&p.scopeValue===comp.program)
      ||((p.title+p.note).includes(comp.program));
    if(!belongs)return;
    const pa=(p.sids||[]).map(sid=>state.students.find(x=>x.id===sid)).filter(Boolean);
    out.push(mkTask('PUB_'+p.id,'race',p.title,p.note,p.due,pa,null,comp));
  });
  return out;
}
function duestr(v){ return v||today(); }
function unfinishedRows(list){
  const rows=[];
  list.forEach(t=>t.assign.forEach(s=>{
    if(taskStatus(t.id,s.id)!=='done') rows.push({
      module:{race:'赛事任务',dynamic:'学习动态管理任务',promo:'促签任务',basic:'基础服务'}[t.module],
      task:t.title,student:s.name,program:s.program,star:s.star,manager:s.manager,
      status:ST_LABEL[taskStatus(t.id,s.id)],due:t.due
    });
  }));
  return rows;
}
function exportUnfinished(taskId){
  const all=allModuleTasks();
  let list=taskId?all.filter(t=>t.id===taskId):all;
  if(taskId&&!list.length)list=all;   // 任务已删除时回退导出全部
  const rows=unfinishedRows(list);
  const head=['任务模块','任务','学生','竞赛线','星级','学管','状态','截止日期'];
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const csv='\uFEFF'+[head,...rows.map(r=>head.map((_,i)=>esc([r.module,r.task,r.student,r.program,r.star+'星',r.manager,r.status,r.due][i])))].map(r=>r.join(',')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  const label=taskId?trim2(list[0]?.title||'所选任务',12):'全部任务';
  a.download=`未完成名单_${label}_${today()}.csv`; document.body.appendChild(a); a.click();
  document.body.removeChild(a); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast(`已导出 ${rows.length} 条未完成记录（${label}）`);
}
/* 学管提醒 = 三类跟进任务，不再把赛事节点直接当提醒 */
function buildEvReminders(mod){
  return followUpItems().filter(x=>!mod||(FOLLOW_MODULE[x.type]||'basic')===mod).filter(x=>!x.c||x.c.status==='on').filter(x=>{
    const du=daysUntil(x.date);
    const inRange=evRange>=9999?true:du<=evRange;
    return inRange&&(!evRemQ||(x.s.name+x.title+(x.c?.name||'')+x.note).toLowerCase().includes(evRemQ.toLowerCase()));
  }).sort((a,b)=>daysUntil(a.date)-daysUntil(b.date));
}
function evRemindHTML(list){
  return pickMixed(list,4,8).map(r=>followUpRow(r,true)).join('')
    ||'<div style="color:var(--ink3);font-size:12px;padding:8px 0">当前范围内暂无跟进任务</div>';
}
function renderEvents(){
  const ranges=[[1,'近1天'],[7,'近7天'],[30,'近30天'],[9999,'全部']];
  const tasks=allModuleTasks();
  /* 近期任务：赛事任务分组按选中竞赛聚焦「配置节点 + 发布所属任务」，剔除与具体赛事无关的标准任务 */
  const focusedComp=compById(activeComp)||visibleComps()[0]||(state.competitions||[])[0];
  const recentSource=[...tasks.filter(t=>t.module!=='race'),...raceFocusTasks(focusedComp)];
  const recent=recentSource.filter(t=>taskRange>=9999||daysUntil(t.due)<=taskRange).sort((a,b)=>daysUntil(a.due)-daysUntil(b.due));
  const un=unfinishedRows(tasks);
  /* V15：三个顶层视图 —— 赛事解读（不含基础服务）/ 任务发布（只保留发布）/ 备忘录（清单 + 日历） */
  let main='';
  if(eventView==='publish')main=renderPublishModule(ranges,tasks);
  else if(eventView==='memo')main=renderMemoModule(ranges,tasks);
  else main=renderDecodeModule()+renderRecentSection(ranges,recentSource,recent,un,focusedComp,{hideModules:['basic']});
  return `
  <div class="page-head"><div class="page-title">赛事与任务</div>
    <div class="page-desc"><button class="btn btn-primary btn-sm" id="btnCreateTodo">+ 创建待办</button></div></div>
  <div class="seg view-seg" id="eventViewTabs">
    <button data-eview="decode" class="${eventView==='decode'?'active':''}">赛事解读</button>
    <button data-eview="publish" class="${eventView==='publish'?'active':''}">任务发布</button>
    <button data-eview="memo" class="${eventView==='memo'?'active':''}">备忘录</button>
  </div>
  ${main}`;
}

/* ============ 顶层视图一：赛事解读（节点时间线 + 官网 + 规则 + 话术） ============ */
function renderDecodeModule(){
  const vcs=visibleComps();
  if(!activeComp||!compById(activeComp)||!vcs.some(c=>c.id===activeComp)) activeComp=vcs[0]?.id||null;
  const comp=compById(activeComp);
  /* V34：工具栏恒常渲染 —— 筛选结果为空时下拉仍可见，避免「选了其他就全消失且切不回来」 */
  const compChips=vcs.map(c=>`<div class="ev-card ${c.id===activeComp?'active':''}" data-comp="${c.id}">
    <div class="ev2-chip-top"><span class="ev2-chip-name">${c.name}</span>${c.status==='off'?'<span class="ev2-off">未上架</span>':''}</div>
    <div class="ev2-chip-sub"><span class="tag sm ${compCat(c).cat==='project'?'green':'blue'}">${compCat(c).l2}</span><span>${(c.scripts||[]).length} 条话术</span></div>
    <div class="ev2-chip-ops"><button data-renamecomp="${c.id}" title="重命名赛事">重命名</button><button data-togglecomp="${c.id}">${c.status==='off'?'上架':'下架'}</button><button data-delcomp="${c.id}">删除</button></div>
  </div>`).join('')||'<div class="ev2-empty">无匹配赛事</div>';
  const pickerHTML=`
  <div class="card ev2-picker" style="margin-top:14px">
    <div class="ev2-picker-bar">
      <div class="seg mini" id="compFilters">${[['on','已上架'],['off','已下架'],['all','全部']].map(([k,lb])=>`<button data-cf="${k}" class="${compFilter===k?'active':''}">${lb}</button>`).join('')}</div>
      ${compCatSelectorsHTML()}
      <input id="compSearch" class="mini-input" value="${compQ.replace(/"/g,'&quot;')}" placeholder="搜索赛事 / 竞赛线">
      <span class="ev2-count">${vcs.length} 项赛事</span>
      <span class="ev2-picker-actions"><button class="btn btn-ghost btn-sm" id="btnScoreLine">往年分数线</button><button class="btn btn-primary btn-sm" id="btnAddComp">+ 新建赛事</button></span>
    </div>
    <div class="ev2-chips">${compChips}</div>
  </div>`;
  if(!comp) return pickerHTML+`<div class="card ev2-card" style="padding:30px;text-align:center;margin-top:14px">
    ${(state.competitions||[]).length?`<div style="color:var(--ink3);font-size:13px;margin-bottom:12px">无匹配赛事</div><button class="btn btn-ghost btn-sm" id="btnCompReset">清除筛选</button>`
      :`<div style="color:var(--ink3);font-size:13px;margin-bottom:14px">还没有赛事，先新建一个开始整理解读资料</div><button class="btn btn-primary" id="btnAddComp">+ 新建赛事</button>`}</div>`;
  const ci=compCat(comp);
  /* V21：官网网址支持多个国家/地区，兼容老的单条 website */
  const siteList=(Array.isArray(comp.websites)&&comp.websites.length)?comp.websites:(comp.website?[{label:'官网',url:comp.website}]:[]);
  const fileList=Array.isArray(comp.files)?comp.files:[];   // V25：赛事手册 / 图片附件
  /* 节点时间线（沿用赛事节点展示） */
  const nodeHTML=comp.nodes.map((n,i)=>{
    const done=n.done, cur=!!n.date&&!done&&(i===0||comp.nodes[i-1].done), over=!done&&isPast(n.date), du=daysUntil(n.date);
    /* V29c：DDL 显示完整日期；官网未公布日期的节点给「补 DDL」入口，点开直接编辑 */
    const dateTxt=n.date
      ? `${n.date}${du<0?'':du===0?' · 今天':' · 剩'+du+'天'}`
      : `<button class="ev2-ico" style="width:auto;padding:0 7px;font-size:10.5px;color:var(--brand);font-weight:600" data-nodeedit="${i}" title="${saEsc(n.reason||'填写该赛区的 DDL 时间')}">补 DDL</button>`;
    return `<div class="ev2-node ${done?'done':cur?'cur':over?'over':''}">
      <div class="ev2-node-dot">${done?'<svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7"/></svg>':''}</div>
      <div class="ev2-node-body"><div class="ev2-node-line"><span class="ev2-node-name">${saEsc(n.n)}${cur?'<span class="ev2-now">当前</span>':''}</span><span class="ev2-node-date" title="${saEsc(nodeSrcTip(n))}">${dateTxt}</span>
        <span class="ev2-node-ops"><button class="ev2-ico" data-nodeedit="${i}" title="编辑节点（可改名称与 DDL 时间）">${ICON.edit(13)}</button><button class="ev2-ico danger" data-nodedel="${i}" title="删除节点">✕</button></span></div></div>
    </div>`;
  }).join('')||'<div class="ev2-empty">暂无节点，点右上「+ 节点」添加</div>';
  /* 话术：按类型分组 */
  const scripts=comp.scripts||[];
  const types=[...new Set(scripts.map(s=>s.type).filter(Boolean))];
  if(!scriptType||!types.includes(scriptType)) scriptType=types[0]||'';
  const curScripts=scripts.filter(s=>(!scriptType||s.type===scriptType)&&(!scriptQ||(s.title+s.content).toLowerCase().includes(scriptQ.toLowerCase())));
  const scriptHTML=curScripts.map(s=>`<div class="scr-card">
    <div class="scr-head"><b>${saEsc(s.title)}</b><span class="scr-tools"><button class="ev2-ico" data-editscript="${s.id}" title="编辑">${ICON.edit(13)}</button><button class="ev2-ico danger" data-delscript="${s.id}" title="删除">✕</button></span></div>
    <p>${saEsc(s.content)}</p></div>`).join('')||'<div class="ev2-empty">该类型下暂无话术，点「+ 新增话术」添加</div>';
  const typeChips=types.map(t=>`<button class="scr-type ${scriptType===t?'active':''}" data-scripttype="${saEsc(t)}">${saEsc(t)}<span>${scripts.filter(s=>s.type===t).length}</span></button>`).join('');

  return `${pickerHTML}
  <div class="ev2-workbench" style="margin-top:14px">
    <div class="ev2-wb-head"><div class="ev2-wb-title"><span class="ev2-wb-name" data-renamecomp="${comp.id}" title="点击重命名赛事" style="cursor:pointer">${comp.name}</span><span class="tag ${ci.cat==='project'?'green':'blue'}">${ci.l1} / ${ci.l2}</span>${comp.status==='off'?'<span class="ev2-off">未上架</span>':''}</div>
      <span class="ev2-picker-actions"><button class="btn btn-ghost btn-sm" id="btnCompInfo">编辑资料与附件</button><button class="btn btn-ghost btn-sm" id="btnDataGaps">数据缺口 ${compDataGaps().length}</button><button class="btn btn-ghost btn-sm" id="btnSyncNodes">同步官方节点</button><button class="btn btn-ghost btn-sm" id="btnAddNode">+ 节点</button></span></div>
    <div class="grid g2 ev2-cols">
      <div class="ev2-panel"><div class="sec-head"><div class="sec-title">节点时间线</div><span class="tag soft">${comp.nodes.length} 个节点</span></div><div class="ev2-timeline">${nodeHTML}</div></div>
      <div class="ev2-panel decode-info">
        <div class="info-row"><span class="info-k">官网网址 ${siteList.length>1?`<span class="ci-web-count">${siteList.length} 个国家/地区</span>`:''}</span>
          ${siteList.length?`<div class="info-v ci-web-show">${siteList.map(w=>`<a class="ci-web-link" href="${saEsc(w.url)}" target="_blank" rel="noopener"><span class="ci-web-tag">${saEsc(w.label||'官网')}</span><span class="ci-web-url-txt">${saEsc(w.url)}</span>${ICON.link(13)}</a>`).join('')}</div>`:'<span class="info-v muted">未填写，点右上编辑</span>'}</div>
        <div class="info-row"><span class="info-k">赛事规则</span><div class="info-v rules">${comp.rules?saEsc(comp.rules):'<span class="muted">未填写，点右上编辑</span>'}${comp.rulesSrc?`<span class="tag sm soft" style="margin-left:6px" title="${saEsc(comp.rulesNote||'')}">${({official:'官方规则要点',summary:'资料整理 · 待复核',pending:'待确认'})[comp.rulesSrc]||comp.rulesSrc}</span>`:''}</div></div>
        <div class="info-row"><span class="info-k">赛事手册 / 图片 ${fileList.length?`<span class="ci-web-count">${fileList.length} 个</span>`:''}</span>
          <div class="info-v ci-file-show">${fileList.length?fileList.map(f=>`<a class="ci-web-link" ${f.url?`href="${f.url}" target="_blank" rel="noopener"`:'href="#" onclick="return false"'}><span class="ci-web-tag">${saEsc(f.kind||'手册')}</span><span class="ci-web-url-txt">${saEsc(f.name)}</span>${f.url?ICON.link(13):''}</a>`).join(''):'<span class="muted">未上传，点右上「编辑资料与附件」添加</span>'}</div></div>
      </div>
    </div>
  </div>
  <div class="card ev2-card" style="margin-top:14px">
    <div class="sec-head"><div class="sec-title">沟通话术</div>
      <span class="ev2-panel-actions"><span class="tag amber">${scripts.length} 条</span><button class="btn btn-ghost btn-sm" id="btnAddScriptType">+ 新增类型</button><button class="btn btn-primary btn-sm" id="btnAddScript">+ 新增话术</button></span></div>
    <div class="scr-types" id="scriptTypes">${typeChips||'<span class="muted" style="font-size:12px">暂无话术类型，点「+ 新增话术」创建</span>'}</div>
    <input id="scriptSearch" class="mini-input" value="${scriptQ.replace(/"/g,'&quot;')}" placeholder="搜话术标题 / 内容" style="margin:10px 0">
    <div class="scr-grid">${scriptHTML}</div>
  </div>`;
}

/* ============ 顶层视图二：任务发布 ============ */
function renderPublishModule(ranges,tasks){
  /* V15：任务发布页只保留发布动作与已发布清单；各类型配置区移入「备忘录」底部的折叠面板 */
  const progs=[...new Set((state.students||[]).map(s=>s.program).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
  const classes=[...new Set((state.students||[]).map(s=>s.className).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
  const pubs=(state.publishedTasks||[]);
  const pubRows=pubs.slice(0,20).map(p=>{
    const cnt=p.sids.length, done=p.sids.filter(sid=>taskStatus(p.id,sid)==='done').length;
    const over=daysUntil(p.due)<0&&done<cnt;
    return `<tr>
      <td><b>${saEsc(p.title)}</b><div class="ev2-sub">${saEsc(p.note||'—')}</div></td>
      <td><span class="tag sm ${pubTypeTone(p.type)}">${pubTypeLabel(p.type)}</span></td>
      <td class="${over?'due-soon':''}">${fmtDate(p.due)}${over?' · 逾期':''}</td>
      <td>${PUB_SCOPE_LABEL[p.scope]||p.scope}${p.scopeValue?' · '+saEsc(Array.isArray(p.scopeValue)?p.scopeValue.join('、'):p.scopeValue):''}${Array.isArray(p.starFilter)&&p.starFilter.length?`<div class="pub-star-tag">${p.starFilter.map(v=>PUB_STAR_LABEL[+v]||v).join(' + ')}</div>`:''}</td>
      <td>${rateBar(cnt?Math.round(done/cnt*100):0)} <span style="font-size:11px;color:var(--ink3)">${done}/${cnt}</span></td>
      <td class="im-ops"><button class="btn btn-ghost btn-sm" data-viewtaskstu="${saEsc(p.id)}" data-viewtitle="${saEsc(p.title)}">名单</button>
        <button class="ev2-ico" data-editpub="${saEsc(p.id)}" title="编辑">${ICON.edit(13)}</button><button class="ev2-ico danger" data-delpub="${saEsc(p.id)}" title="删除">✕</button></td></tr>`;
  }).join('')||'<tr><td colspan="6" class="im-empty">还没有发布任务，用上方表单创建第一条</td></tr>';

  return `
  <div class="card ev2-card" style="margin-top:14px">
    <div class="sec-head"><div class="sec-title">发布任务 <span class="hint">选类型 · 设 DDL · 定同步范围</span></div><span class="tag green">发布后同步到学生待办</span></div>
    <div class="pub-form">
      <div class="grid g2"><div class="field"><label>任务类型 <em>*</em></label><select id="pubType">${PUB_TYPES.map(([k,lb])=>`<option value="${k}" ${k===eventModule?'selected':''}>${lb}</option>`).join('')}</select></div>
        <div class="field"><label>DDL 截止日期 <em>*</em></label><input type="date" id="pubDue" value="${shiftDateStr(today(),3)}"></div></div>
      <div class="field"><label>任务标题 <em>*</em></label><input class="form-input" id="pubTitle" placeholder="如 AMC10 考前须知确认 · 建议写清节点与动作"></div>
      <div class="field"><label>任务说明</label><textarea class="form-input" id="pubNote" rows="2" placeholder="具体要做什么、验收标准（支持换行）"></textarea></div>
      <div class="pub-scope">
        <label class="field-label">同步范围 <em>*</em></label>
        <div class="pub-scope-opts">${PUB_SCOPES.map(([k,lb])=>`<label class="pub-scope-opt"><input type="radio" name="pubScope" value="${k}" ${k==='all'?'checked':''}><span>${lb}</span></label>`).join('')}</div>
        <div class="pub-scope-vals">
          <select id="pubProgram" class="pub-val" style="display:none"><option value="">选择项目</option>${progs.map(p=>`<option>${saEsc(p)}</option>`).join('')}</select>
          <select id="pubClass" class="pub-val" style="display:none"><option value="">选择班级</option>${classes.map(c=>`<option>${saEsc(c)}</option>`).join('')}</select>
          <div id="pubStudents" class="pub-val pub-stu-list" style="display:none">${(state.students||[]).map(s=>`<label><input type="checkbox" value="${s.id}"> ${saEsc(s.name)} · ${saEsc(s.program)}</label>`).join('')}</div>
        </div>
        <div class="pub-star-filter"><label class="field-label">星级筛选 <span class="hint">可多选，与上方范围取交集；不勾选=不限星级</span></label>
          <div class="pub-star-opts">${PUB_STARS.map(([v,lb])=>`<label class="pub-star-opt"><input type="checkbox" name="pubStar" value="${v}"><span>${lb}</span></label>`).join('')}</div></div>
      </div>
      <div class="pub-actions"><button class="btn btn-primary" id="btnPublish">发布任务</button><span class="pub-hint" id="pubScopeHint">将同步给全部学生</span></div>
    </div>
  </div>
  <div class="card ev2-card" style="margin-top:14px">
    <div class="sec-head"><div class="sec-title">已发布任务 <span class="hint">按 DDL 紧迫度查看与跟进</span></div><span class="tag amber">${pubs.length} 条</span></div>
    <div class="im-table-wrap"><table class="tbl"><thead><tr><th>任务</th><th>类型</th><th>DDL</th><th>同步范围</th><th>完成进度</th><th>操作</th></tr></thead><tbody>${pubRows}</tbody></table></div>
  </div>`;
}
/* V15：原任务发布页的四类配置区统一收纳到备忘录底部，随开随用但不再干扰发布动作 */
function renderTaskConfig(ranges,tasks){
  const tabs=[['race','赛事任务'],['basic','基础服务'],['renew','续费跟进']];
  const subTabs=`<div class="mod-tabs sub-mod-tabs" id="moduleTabs">${tabs.map(([k,lb])=>`<button class="${eventModule===k?'active':''}" data-module="${k}">${lb}${k==='renew'?'':`<span>${tasks.filter(t=>t.module===k).length}</span>`}</button>`).join('')}</div>`;
  const subContent=eventModule==='race'?renderRaceModule(ranges):eventModule==='basic'?renderBasicModule(tasks,ranges):renderPromoModule(tasks);
  return `<details class="memo-config"><summary>任务配置 · 赛事节点 / 续费跟进 / 基础服务 <span>展开后可管理赛事节点与标准服务任务</span></summary>${subTabs}${subContent}</details>`;
}
/* ============ V15 顶层视图三：备忘录 —— 课程 + 任务，清单 + 日历 ============ */
function memoItems(){
  const out=[];
  /* 课程：按「日期 + 时段 + 课节 + 班级」合并班课，展示涉及学生 */
  const lessons=new Map();
  (state.students||[]).forEach(s=>(s.schedule||[]).forEach(c=>{
    if(c.status==='已完成'||!c.date)return;
    const key=[c.date,c.time||'',c.name||'',s.className||''].join('|');
    if(!lessons.has(key))lessons.set(key,{kind:'lesson',id:'LES-'+key,date:c.date,due:c.date,time:c.time||'',
      title:c.name||'课程',program:s.program||'',className:s.className||'',students:[]});
    const g=lessons.get(key);
    if(!g.students.includes(s.name))g.students.push(s.name);
  }));
  lessons.forEach(g=>out.push(g));
  /* 任务：统一任务实例（赛事节点 / 发布任务 / 动态规则 / 续费跟进等），DDL 即截止日 */
  allModuleTasks().forEach(t=>out.push({kind:'task',id:t.id,date:t.due,due:t.due,title:t.title,
    tag:MOD_LABEL[t.module]||'任务',desc:t.desc||'',done:t.done||0,total:t.total||0,
    program:t.comp?.program||'',students:(t.assign||[]).map(s=>s.name)}));
  return out.sort((a,b)=>{
    const da=daysUntil(a.date),db=daysUntil(b.date);
    if(da!==db)return da-db;
    return a.kind===b.kind?0:(a.kind==='task'?-1:1);
  });
}
function memoUrgency(date){
  const du=daysUntil(date);
  return du<0?{cls:'od',txt:'逾期'+Math.abs(du)+'天'}:du===0?{cls:'today',txt:'今天截止'}:{cls:'',txt:'剩 '+du+' 天'};
}
function memoRowHTML(it){
  const u=memoUrgency(it.date), p=String(it.date||'').split('-');
  const dateB=p.length>=3?`${+p[1]}/${+p[2]}`:'—';
  const week=p.length>=3?['周日','周一','周二','周三','周四','周五','周六'][new Date(it.date+'T00:00:00').getDay()]:'';
  const isTask=it.kind==='task';
  const meta=isTask
    ? `<span class="memo-tag">${saEsc(it.tag)}</span> DDL ${fmtDate(it.due)} · ${it.done}/${it.total} 已完成${it.students.length?' · '+trim2(it.students.join('、'),24):''}`
    : `上课 ${fmtDate(it.date)} ${saEsc(it.time||'')} · ${saEsc(it.className||it.program||'')} · ${it.students.length} 人${it.students.length?'（'+trim2(it.students.join('、'),24)+'）':''}`;
  return `<div class="memo-item ${it.kind}">
    <div class="memo-date"><b>${dateB}</b><span>${week}</span></div>
    <div class="memo-body"><div class="memo-top"><span class="memo-title">${saEsc(it.title)}</span>${isTask&&it.total&&it.done===it.total?'<span class="memo-done">已完成</span>':''}</div>
      <div class="memo-meta">${meta}</div>
      ${isTask&&it.total?`<div class="memo-prog">${rateBar(Math.round(it.done/it.total*100))}</div>`:''}</div>
    <div class="memo-side"><span class="memo-urg ${u.cls}">${u.txt}</span><span class="memo-kind">${isTask?'任务':'课程'}</span></div>
  </div>`;
}
function memoCalendar(items){
  const base=new Date(); base.setDate(1); base.setMonth(base.getMonth()+memoMonthOffset);
  const y=base.getFullYear(), m=base.getMonth();
  const first=new Date(y,m,1).getDay(), total=new Date(y,m+1,0).getDate();
  const byDate=new Map();
  items.forEach(it=>{
    if(!byDate.has(it.date))byDate.set(it.date,{lesson:[],task:[]});
    byDate.get(it.date)[it.kind].push(it);
  });
  const cells=[];
  for(let i=0;i<first;i++)cells.push('<div class="memo-cal-cell blank"></div>');
  for(let day=1;day<=total;day++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const c=byDate.get(ds);
    cells.push(`<div class="memo-cal-cell ${ds===today()?'today':''} ${memoDay===ds?'sel':''}" data-memoday="${ds}" title="${c?c.lesson.length+' 节课 / '+c.task.length+' 项任务':'暂无安排'}">
      <span class="memo-cal-num">${day}</span>
      ${c&&(c.lesson.length||c.task.length)?`<span class="memo-cal-cnts">${c.lesson.length?`<i class="memo-cnt lesson">${c.lesson.length}</i>`:''}${c.task.length?`<i class="memo-cnt task">${c.task.length}</i>`:''}</span>`:''}
    </div>`);
  }
  return `<div class="memo-cal">
    <div class="memo-cal-head"><b>${y} 年 ${m+1} 月</b>
      <span class="memo-cal-nav"><button data-memomonth="-1" title="上个月">‹</button><button data-memomonth="0" title="回到本月">今</button><button data-memomonth="1" title="下个月">›</button></span></div>
    <div class="memo-cal-week">${['日','一','二','三','四','五','六'].map(x=>`<span>${x}</span>`).join('')}</div>
    <div class="memo-cal-grid">${cells.join('')}</div>
    <div class="memo-legend"><span><i class="memo-cnt lesson">●</i> 课程</span><span><i class="memo-cnt task">●</i> 任务</span>${memoDay?`<button class="btn btn-ghost btn-sm" data-memoday="${memoDay}">清除 ${fmtDate(memoDay)} 筛选</button>`:''}</div>
  </div>`;
}
function renderMemoModule(ranges,tasks){
  const items=memoItems();
  const shown=items.filter(it=>{
    if(memoDay&&it.date!==memoDay)return false;
    const du=daysUntil(it.date);
    if(memoFilter==='overdue'&&du>=0)return false;
    if(memoFilter==='week'&&(du<0||du>7))return false;
    return true;
  });
  const overdue=items.filter(it=>it.kind==='task'&&daysUntil(it.date)<0).length;
  const listHTML=shown.slice(0,80).map(memoRowHTML).join('')||'<div class="im-empty">当前筛选下没有课程或任务</div>';
  return `<div class="memo-layout">
    <div class="card ev2-card memo-list-card">
      <div class="sec-head"><div class="sec-title">备忘清单 <span class="hint">课程 / 上课时间与任务统一按时间紧迫性排序</span></div>
        <span class="ev2-panel-actions"><span class="tag amber">${shown.length} 项</span><span class="tag red">${overdue} 项逾期任务</span></span></div>
      <div class="memo-toolbar">
        <div class="seg mini" id="memoFilters">${[['all','全部'],['overdue','已逾期'],['week','未来 7 天']].map(([k,lb])=>`<button data-memofilter="${k}" class="${memoFilter===k?'active':''}">${lb}</button>`).join('')}</div>
        ${memoDay?`<span class="memo-day-chip">已筛选 ${fmtDate(memoDay)} <button data-memoday="${memoDay}">✕</button></span>`:''}
        <span class="memo-toolbar-hint">点击右侧日历某天可只看当天安排</span>
      </div>
      <div class="memo-list">${listHTML}</div>
      ${shown.length>80?`<div class="list-foot"><span>仅显示前 80 项 · 共 ${shown.length} 项</span></div>`:''}
    </div>
    <div class="card ev2-card memo-cal-card">${memoCalendar(items)}</div>
  </div>
  ${renderTaskConfig(ranges,tasks)}`;
}
function pubTypeLabel(k){ return (PUB_TYPES.find(x=>x[0]===k)||[])[1]||k; }
function pubTypeTone(k){ return {race:'blue',basic:'green',dynamic:'amber',renew:'purple'}[k]||'soft'; }
function renderRenewPlaceholder(){
  return `<div class="card ev2-card" style="margin-top:14px;padding:24px;text-align:center">
    <div style="font-size:13px;color:var(--ink2);margin-bottom:10px">续费跟进任务请通过上方「发布任务」创建，类型选择「续费跟进」。</div>
    <div style="font-size:12px;color:var(--ink3)">发布后可在此按 DDL 跟踪进度、查看名单与标记完成。</div></div>`;
}

/* 模块一：赛事任务（赛事选择器 + 时间线 + 任务配置 + 完成统计 + 跟进任务） */
function renderRaceModule(ranges){
  const vcs=visibleComps();
  if(!activeComp||!compById(activeComp)||!vcs.some(c=>c.id===activeComp)) activeComp=vcs[0]?.id||null;
  const comp=compById(activeComp);
  /* V34：工具栏恒常渲染 —— 筛选结果为空时下拉仍可见，避免「选了其他就全消失且切不回来」 */
  const compChips=vcs.map(c=>{const x=compStats(c),cc=compCat(c);return `<div class="ev-card ${c.id===activeComp?'active':''}" data-comp="${c.id}">
    <div class="ev2-chip-top"><span class="ev2-chip-name">${c.name}</span>${c.status==='off'?'<span class="ev2-off">未上架</span>':''}</div>
    <div class="ev2-chip-sub"><span class="tag sm ${cc.cat==='project'?'green':'blue'}">${cc.l2}</span><span>${x.tasks} 任务 · ${x.n} 人</span></div>
    <div class="ev2-chip-ops"><button data-renamecomp="${c.id}" title="重命名赛事">重命名</button><button data-togglecomp="${c.id}">${c.status==='off'?'上架':'下架'}</button><button data-delcomp="${c.id}">删除</button></div>
  </div>`;}).join('')||'<div class="ev2-empty">无匹配赛事</div>';
  const pickerHTML=`
  <div class="card ev2-picker" style="margin-top:14px">
    <div class="ev2-picker-bar">
      <div class="seg mini" id="compFilters">${[['on','已上架'],['off','已下架'],['all','全部']].map(([k,lb])=>`<button data-cf="${k}" class="${compFilter===k?'active':''}">${lb}</button>`).join('')}</div>
      ${compCatSelectorsHTML()}
      <input id="compSearch" class="mini-input" value="${compQ.replace(/"/g,'&quot;')}" placeholder="搜索赛事 / 竞赛线">
      <span class="ev2-count">${vcs.length} 项赛事</span>
      <span class="ev2-picker-actions"><button class="btn btn-ghost btn-sm" id="btnScoreLine">往年分数线</button><button class="btn btn-primary btn-sm" id="btnAddComp">+ 新建赛事</button></span>
    </div>
    <div class="ev2-chips">${compChips}</div>
  </div>`;
  if(!comp) return pickerHTML+`<div class="card ev2-card" style="padding:30px;text-align:center;margin-top:14px">
    ${(state.competitions||[]).length?`<div style="color:var(--ink3);font-size:13px;margin-bottom:12px">无匹配赛事</div><button class="btn btn-ghost btn-sm" id="btnCompReset">清除筛选</button>`
      :`<div style="color:var(--ink3);font-size:13px;margin-bottom:14px">还没有赛事，先新建一个开始配置节点与任务</div><button class="btn btn-primary" id="btnAddComp">+ 新建赛事</button>`}</div>`;
  const stats=compStats(comp), ci=compCat(comp);

  /* V5：日期紧跟节点名、关联任务内联在同一块，避免跨列对照时错行 */
  const nodeHTML=comp.nodes.map((n,i)=>{
    const done=n.done, cur=!!n.date&&!done&&(i===0||comp.nodes[i-1].done), over=!done&&isPast(n.date), du=daysUntil(n.date);
    const linked=comp.tasks.filter(t=>t.node===n.n);
    /* V29c：DDL 显示完整日期 */
    const dateTxt=n.date
      ? `${n.date}${du<0?'':du===0?' · 今天':' · 剩'+du+'天'}`
      : '待填 DDL';
    return `<div class="ev2-node ${done?'done':cur?'cur':over?'over':''}">
      <div class="ev2-node-dot">${done?'<svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7"/></svg>':''}</div>
      <div class="ev2-node-body">
        <div class="ev2-node-line"><span class="ev2-node-name">${n.n}${cur?'<span class="ev2-now">当前</span>':''}</span><span class="ev2-node-date">${dateTxt}</span></div>
        <div class="ev2-node-tasks">${linked.length?linked.map(t=>`<span class="ev2-node-task" title="${saEsc(t.title)}">${trim2(t.title,16)}</span>`).join(''):'<span class="ev2-node-none">无关联任务</span>'}</div>
      </div>
    </div>`;
  }).join('')||'<div class="ev2-empty">暂无节点，点右上「+ 节点」添加</div>';

  const taskHTML=comp.tasks.map(t=>{
    const assign=studentsOfProgram(comp.program);
    const done=assign.filter(s=>taskStatus(t.id,s.id)==='done').length;
    return `<div class="ev2-task">
      <div class="ev2-task-top"><span class="ev2-task-name">${t.title}</span><span class="tag sm">${t.node}</span>
        <span class="ev2-task-tools"><button class="ev2-ico" data-edittask="${t.id}" title="编辑">${ICON.edit(13)}</button><button class="ev2-ico danger" data-deltask="${t.id}" title="删除">✕</button></span></div>
      ${t.desc?`<div class="ev2-task-desc">${t.desc}</div>`:''}
      <div class="ev2-task-meta">${taskDueText(t)}<span class="ev2-sep">·</span><span class="${done===assign.length&&assign.length?'ok':''}">${done}/${assign.length} 完成</span>
        <button class="ev2-roster" data-viewtaskstu="${t.id}" data-viewcomp="${comp.id}" data-viewtitle="${t.title}">名单 →</button></div>
    </div>`;
  }).join('')||'<div class="ev2-empty">暂无任务，点右上「+ 新增任务」添加</div>';

  const mgmtRows=vcs.map(c=>{const x=compStats(c),cc=compCat(c);return `<tr>
    <td><b>${c.name}</b><div class="ev2-sub">${c.program}</div></td>
    <td><span class="tag ${cc.cat==='project'?'green':'blue'}">${cc.l1} / ${cc.l2}</span></td>
    <td>${x.n}</td><td>${x.tasks}</td><td style="color:var(--green);font-weight:600">${x.done}</td><td style="color:var(--red);font-weight:600">${x.undone}</td>
    <td>${rateBar(x.rate)}</td></tr>`;}).join('')||'<tr><td colspan="7" style="text-align:center;color:var(--ink3)">暂无赛事</td></tr>';

  return `${pickerHTML}
  <div class="ev2-workbench">
    <div class="ev2-wb-head">
      <div class="ev2-wb-title"><span class="ev2-wb-name" data-renamecomp="${comp.id}" title="点击重命名赛事" style="cursor:pointer">${comp.name}</span><span class="tag ${ci.cat==='project'?'green':'blue'}">${ci.l1} / ${ci.l2}</span>${comp.status==='off'?'<span class="ev2-off">未上架</span>':''}</div>
      <div class="ev2-wb-metrics"><span><b>${stats.tasks}</b> 任务</span><span><b>${stats.n}</b> 学员</span><span><b>${stats.rate}%</b> 完成率</span><span class="${stats.overdue?'od':''}"><b>${stats.overdue}</b> 逾期</span></div>
    </div>
    <div class="grid g2 ev2-cols">
      <div class="ev2-panel"><div class="sec-head"><div class="sec-title">节点时间线</div><button class="btn btn-ghost btn-sm" id="btnAddNode">+ 节点</button></div><div class="ev2-timeline">${nodeHTML}</div></div>
      <div class="ev2-panel"><div class="sec-head"><div class="sec-title">专属任务</div><button class="btn btn-primary btn-sm" id="btnAddTask">+ 新增任务</button></div><div class="ev2-tasks">${taskHTML}</div></div>
    </div>
  </div>
  <div class="grid ev2-lower">
    <div class="card ev2-card"><div class="sec-head"><div class="sec-title">各赛事任务完成统计</div><span class="tag green">管理层</span></div>
      <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>赛事</th><th>分类</th><th>参与人数</th><th>任务数</th><th>完成</th><th>未完成</th><th>完成率</th></tr></thead><tbody>${mgmtRows}</tbody></table></div></div>
    <div class="card ev2-card"><div class="sec-head"><div class="sec-title">任务归类口径 <span class="hint">仅课前提醒 / 课后反馈按课表自动生成</span></div>
      <span class="tag amber">V26</span></div>
      <div class="bs-entry"><div class="bs-entry-types">${FOLLOW_TYPES.map(k=>`<span>${followTypeTag(k)}</span>`).join('')}</div>
        <button class="btn btn-primary btn-sm" id="btnCreateTodo2">+ 创建待办</button></div>
    </div>
  </div>
  <div class="card ev2-card" style="margin-top:14px;padding:20px 22px">
    <div class="sec-title mb16">赛事服务任务</div>
    <div class="muted" style="font-size:12.5px;line-height:1.7">赛事报名、准考证、考前提醒、作品提交等跟进任务，请到「任务发布」按范围发布后跟踪。</div>
  </div>`;
}

/* 模块二：星级动态任务已移除，任务统一由「任务发布」手动发布 */
function renderDynamicModule(tasks,ranges){
  return `<div class="card ev2-card" style="margin-top:14px;padding:24px;text-align:center">
    <div style="font-size:13px;color:var(--ink2);margin-bottom:8px">星级动态任务已停用</div>
    <div style="font-size:12px;color:var(--ink3)">请到「任务发布」按星级范围发布任务，发布后即可在此跟踪。</div>
  </div>`;
}

/* 模块三：促签任务 */
function renderPromoModule(tasks){
  const list=tasks.filter(t=>t.module==='promo').sort((a,b)=>daysUntil(a.due)-daysUntil(b.due));
  const rows=list.map(t=>`<div class="task-row promo-row">
    <div class="task-row-main"><div class="ev2-row-title">${t.title}</div>
      <div class="ev2-sub">${t.desc||'—'}${t.comp?' · '+t.comp.name:' · 全部在管学生'}</div></div>
    <div>${taskDueText(t)}</div><div>${rateBar(t.pct)} <span style="font-size:11px;color:var(--ink3)">${t.done}/${t.total}</span></div>
    <span class="ev2-task-tools"><button class="ev2-ico" data-editpromo="${t.id}" title="编辑">${ICON.edit(13)}</button><button class="ev2-ico danger" data-delpromo="${t.id}" title="删除">✕</button></span>
    <button class="btn btn-ghost btn-sm" data-viewtaskstu="${t.id}" data-viewtitle="${t.title}">名单</button></div>`).join('')||'<div class="ev2-empty">暂无促签任务，点右上「+ 新增促签任务」添加签约推进 / 续约跟进等动作</div>';
  return `<div class="card ev2-card" style="margin-top:14px">
    <div class="sec-head"><div class="sec-title">促签任务</div><button class="btn btn-primary btn-sm" id="btnAddPromo">+ 新增促签任务</button></div>
    <div class="note-box" style="margin-bottom:14px">适用于签约推进、续约跟进等转化动作；可选择关联赛事，留空则面向全部在管学生。</div>
    ${rows}</div>`;
}

/* V9 模块四：基础服务（仅课前提醒 / 课后反馈），独立于赛事任务 */
function renderBasicModule(tasks,ranges){ return renderFollowPanel('basic',ranges,tasks); }

/* V9：9 类标准任务按模块统一渲染「统计卡 + 待办清单」，赛事 / 动态管理 / 基础服务共用 */
const FOLLOW_MODULE_META={
  race:{title:'赛事服务任务',add:'新增赛事服务任务',hint:'报名跟进 · 准考证下载 · 考前提醒 · 作品提交',
    note:'<b>报名跟进 / 准考证下载 / 考前提醒 / 作品提交</b>属于<b>赛事任务</b>，围绕报名、准考证、考前与作品提交推进，按「学生 × 赛事」生成待办。'},
  dynamic:{title:'动态管理待办',add:'新增动态管理任务',hint:'每周错题归因更新 · 连续缺勤补课方案 · 模考下滑三方沟通',
    note:'<b>每周错题归因更新 / 连续缺勤补课方案 / 模考下滑三方沟通</b>属于<b>学习动态管理任务</b>，按学生学情变化触发、不绑定具体赛事，与按星级配置的规则并行展示。'},
  basic:{title:'基础服务',add:'新增基础服务任务',hint:'课前提醒 · 课后反馈',
    note:'只有<b>课前提醒 / 课后反馈</b>属于<b>基础服务</b>；报名跟进已归到赛事任务，学情动作已归到动态管理任务。'}
};
function renderFollowPanel(module,ranges,tasks){
  const m=FOLLOW_MODULE_META[module], aggs=followAggregates(tasks);
  const statCards=MODULE_TYPES(module).map(k=>{
    const a=aggs.find(x=>x.kind===k);
    return `<div class="bs-card"><div class="bs-card-top">${followTypeTag(k)}<span>${FOLLOW_NOTE[k]}</span></div>
      <div class="bs-card-num"><b>${a?a.total:0}</b> 名学生 · <b>${a?a.done:0}</b> 已完成 · <b>${a?a.undone:0}</b> 待办</div>
      ${rateBar(a&&a.total?Math.round(a.done/a.total*100):0)}</div>`;
  }).join('');
  const reminders=buildEvReminders(module);
  const rgs=ranges||[[1,'近1天'],[7,'近7天'],[30,'近30天'],[9999,'全部']];
  return `
  <div class="card ev2-card" style="margin-top:14px">
    <div class="sec-head"><div class="sec-title">${m.title} <span class="hint">${m.hint}</span></div>
      <span class="ev2-panel-actions"><span class="tag red">${reminders.length}</span><button class="btn btn-primary btn-sm" id="btnAddFollow">+ ${m.add}</button></span></div>
    <div class="note-box" style="margin-bottom:14px">${m.note}按类型标准化，标记完成后看板、近期任务与学生档案「任务清单」同步更新。</div>
    <div class="bs-grid">${statCards}</div>
  </div>
  <div class="card ev2-card" style="margin-top:14px">
    <div class="sec-head"><div class="sec-title">${m.title}待办 <span class="hint">按类型标准化 · 标记完成后看板同步更新</span></div>
      <span class="tag amber">${lbOfModule(module)}</span></div>
    <div class="rem-toolbar"><div class="seg mini" id="evRemRanges">${rgs.map(([n,lb])=>`<button data-evrange="${n}" class="${evRange===n?'active':''}">${lb}</button>`).join('')}</div>
      <input id="evRemSearch" class="mini-input" value="${evRemQ.replace(/"/g,'&quot;')}" placeholder="搜学生 / 任务类型"></div>
    <div class="ev2-rems">${evRemindHTML(reminders)}</div>
    ${reminders.length>6?'<button class="btn btn-ghost btn-sm" data-showall="evreminders" style="width:100%;justify-content:center;margin-top:8px">查看全部任务 →</button>':''}
  </div>`;
}

/* 近期任务：按「任务」聚合 —— 总人数 / 已完成 / 未完成 / 点击查看未完成名单 */
/* V5.1：报名跟进 / 课前提醒 / 课后反馈按类型合并为一行（课后反馈按近30天需反馈口径） */
function taskProject(t){
  if(t.comp?.program) return t.comp.program;
  if(t.module==='dynamic') return '按星级 · 全部项目';
  const ps=[...new Set((t.assign||[]).map(s=>s.program).filter(Boolean))];
  if(!ps.length) return '全部项目';
  return ps.length===1?ps[0]:ps.slice(0,2).join(' / ')+(ps.length>2?' 等':'');
}
function pendingNames(t){ return (t.assign||[]).filter(s=>taskStatus(t.id,s.id)!=='done').map(s=>s.name); }
/* V9：9 类标准任务分布在三个模块，按「类型前缀 + 模块归属」双条件判定 */
function isFollowTask(t){ const k=followKindOf(t); return !!k && t.module===FOLLOW_MODULE[k]; }
function followKindOf(t){ return FOLLOW_TYPES.find(k=>String(t.title).startsWith(k+' · '))||''; }
/* 标准任务按学生去重：全部完成才算已完成，其余计入待办。
   range：时间筛选窗口（天），默认近30天；9999=全部。 */
function followAggregates(tasks,range){
  const win=Number(range)||30;
  return FOLLOW_TYPES.map(k=>{
    const list=tasks.filter(t=>isFollowTask(t)&&followKindOf(t)===k&&(win>=9999||daysUntil(t.due)<=win));
    const byStu=new Map();
    list.forEach(t=>t.assign.forEach(s=>{
      if(!byStu.has(s.id))byStu.set(s.id,{s,sts:[],ids:[],due:t.due});
      const b=byStu.get(s.id); b.sts.push(taskStatus(t.id,s.id)); b.ids.push(t.id);
    }));
    const all=[...byStu.values()];
    const done=all.filter(x=>x.sts.every(st=>st==='done')).length;
    return {id:'AGG_'+k,module:FOLLOW_MODULE[k],title:k,agg:true,kind:k,n:list.length,
      due:list.length?list.map(t=>t.due).sort()[0]:today(),
      total:all.length,done,undone:all.length-done,pending:all.filter(x=>!x.sts.every(st=>st==='done'))};
  }).filter(g=>g.n>0);
}
/* ===== V20：任务跟进状态（报名跟进三选项：已完成 / 不报名 / 跟进中） ===== */
function taskMetaKey(taskId,sid){ return taskId+'|'+sid; }
function taskMeta(taskId,sid){ return (state.taskMeta||{})[taskMetaKey(taskId,sid)]||{}; }
function setTaskMeta(taskId,sid,obj){
  state.taskMeta=state.taskMeta||{};
  state.taskMeta[taskMetaKey(taskId,sid)]={...taskMeta(taskId,sid),...obj,at:today()};
}
function taskTitleOf(taskId){ const t=allModuleTasks().find(x=>x.id===taskId); return t?t.title:''; }
function isSignupFollow(kind,taskId){ return kind==='报名跟进'||/报名跟进/.test(taskTitleOf(taskId)); }
function statusPillOf(taskId,sid){
  const m=taskMeta(taskId,sid), st=taskStatus(taskId,sid);
  if(m.mode==='signup_done')return `<span class="st-pill st-done" title="报名方式：${saEsc(m.method||'—')}">已完成 · ${saEsc(m.method||'已报名')}</span>`;
  if(m.mode==='no_signup')return `<span class="st-pill st-done" title="${saEsc(m.note||'家长均已知晓')}">不报名 · 家长已知晓</span>`;
  if(m.mode==='following')return '<span class="st-pill st-doing">跟进中</span>';
  return `<span class="st-pill st-${st}">${ST_LABEL[st]||'未开始'}</span>`;
}
function openTaskStatusEditor(taskId,sid,kind,back,compId){
  const s=state.students.find(x=>x.id===sid); if(!s)return;
  const title=taskTitleOf(taskId)||kind||'任务';
  const signup=isSignupFollow(kind,taskId);
  const m=taskMeta(taskId,sid);
  const cur=m.mode||(taskStatus(taskId,sid)==='done'?'signup_done':'following');
  const opts=signup
    ? [['signup_done','已完成','学生已完成报名，需登记报名方式'],['no_signup','不报名，前端家长均已知晓','确认不参加、家长已知晓，可补充原因'],['following','跟进中','继续联系家长确认报名意向']]
    : [['done','已完成','该任务已办结'],['following','跟进中','仍在推进']];
  const curOk=opts.some(o=>o[0]===cur)?cur:opts[0][0];
  openModal('切换状态 · '+s.name,`<div class="dm-form">
    <div class="ts-head"><b>${saEsc(s.name)}</b> · ${saEsc(title)}<span>${signup?'报名跟进':'任务状态'}</span></div>
    <div class="ts-opts">${opts.map(([v,lb,desc])=>`<label class="ts-opt ${curOk===v?'sel':''}"><input type="radio" name="tsMode" value="${v}" ${curOk===v?'checked':''}><span><b>${lb}</b><em>${desc}</em></span></label>`).join('')}</div>
    <div class="ts-field" id="tsMethod" style="display:${curOk==='signup_done'?'block':'none'}"><label>报名方式 <i>*</i></label><input id="tsMethodInput" class="form-input" placeholder="如 官网报名 / 学校统一报名 / 学管代报名" value="${saEsc(m.method||'')}"></div>
    <div class="ts-field" id="tsNote" style="display:${curOk==='no_signup'?'block':'none'}"><label>原因备注（选填）</label><textarea id="tsNoteInput" class="dm-textarea" rows="3" placeholder="如 时间冲突 / 已改报其他赛事 / 家长暂缓…">${saEsc(m.note||'')}</textarea></div>
    <div class="note-box" style="margin-top:12px">保存后该学生的任务状态会同步到近期任务、看板与学生档案「任务清单」。</div>
  </div>`,[
    {t:'取消',cls:'btn-ghost',fn:closeModal},
    {t:'保存状态',cls:'btn-primary',fn:()=>{
      const mode=$('input[name="tsMode"]:checked')?.value; if(!mode)return;
      const method=($('#tsMethodInput')?.value||'').trim(), note=($('#tsNoteInput')?.value||'').trim();
      if(mode==='signup_done'&&!method){toast('请填写报名方式');return;}
      setTaskStatus(taskId,sid,mode==='following'?'doing':'done');
      setTaskMeta(taskId,sid,{mode,method:mode==='signup_done'?method:'',note:mode==='no_signup'?note:''});
      save();
      if(currentPage==='events'){$('#content').innerHTML=renderEvents();bindPage();}
      else if(currentPage==='dashboard'){refreshDash();}
      closeModal();
      if(back==='agg'&&kind)openAggregateNames(kind);
      else openTaskStudents(taskId,compId||'',title);
      toast('状态已更新');
    }}
  ]);
}
function openAggregateNames(kind){
  const win=Number(taskRange)||30;
  const tasks=allModuleTasks().filter(t=>isFollowTask(t)&&followKindOf(t)===kind&&(win>=9999||daysUntil(t.due)<=win));
  const byStu=new Map();
  tasks.forEach(t=>t.assign.forEach(s=>{
    if(!byStu.has(s.id))byStu.set(s.id,{s,sts:[],ids:[],due:t.due});
    const b=byStu.get(s.id); b.sts.push(taskStatus(t.id,s.id)); b.ids.push(t.id);
  }));
  const pend=[...byStu.values()].filter(x=>!x.sts.every(st=>st==='done'));
  const rows=pend.map(x=>{
    const i=x.sts.findIndex(st=>st!=='done'), tid=x.ids[i];
    return `<div class="list-row" data-list-row data-search="${saEsc((x.s.name+x.s.program+x.s.manager).toLowerCase())}">
      ${personCell(x.s,statusPillOf(tid,x.s.id))}
      <div class="agg-row-meta">${saEsc(x.s.program)} · ${saEsc(x.s.manager)} · 截止 ${fmtDate(x.due)}</div>
      <div class="agg-row-ops"><button class="btn btn-primary btn-sm" data-editstatus="${tid}|${x.s.id}|${saEsc(kind)}|agg|">切换状态</button><button class="btn btn-ghost btn-sm" data-aggdone="${tid}|${x.s.id}" data-aggkind="${kind}">标记完成</button></div></div>`;
  }).join('')||'<div style="color:var(--ink3);font-size:12px;padding:20px;text-align:center">该任务已全部完成</div>';
  openListModal(kind+' · 待完成名单',rows,`共 ${pend.length} 人 · ${taskRange>=9999?'全部':taskRange+' 天内'}口径 · 点「切换状态」可登记报名结果`);
}
function recentAggRow(t){
  const feedback=t.agg&&t.kind==='课后反馈';
  /* V25 去重：赛事/项目名已在第一列标签显示，副行不再重复；表头已有总人数/已完成/未完成，数值下不再加说明 */
  const sub=t.agg?`${taskRange>=9999?'全部':taskRange+' 天内'} ${t.n} 条跟进 · 按学生去重`
                 :`${taskDueText(t)}${t.freq?' · '+t.freq:''}`;
  const btnLabel=feedback?'查看待反馈名单 →':'查看未完成名单 →';
  const btn=t.agg
    ?`<button class="btn btn-ghost btn-sm rp-roster" data-viewagg="${t.kind}">${btnLabel}</button>`
    :`<button class="btn btn-ghost btn-sm rp-roster" data-viewtaskstu="${t.id}" data-viewcomp="${t.comp?.id||''}" data-viewtitle="${saEsc(t.title)}">${btnLabel}</button>`;
  return `<tr>
    <td class="rp-main"><div class="rp-line"><span class="tag sm ${t.agg?'amber':'blue'}">${t.agg?'跟进任务':taskProject(t)}</span><span class="rp-task" title="${saEsc(t.title)}">${saEsc(t.title)}</span></div>
      <div class="rp-due">${sub}</div></td>
    <td class="rp-num"><b>${t.total}</b></td>
    <td class="rp-num ok"><b>${t.done}</b></td>
    <td class="rp-num ${t.undone?'warn':''}"><b>${t.undone}</b></td>
    <td class="rp-action">${btn}</td></tr>`;
}
function renderRecentSection(ranges,tasks,recent,un,focusedComp,opts){
  const hide=opts?.hideModules||[];
  const mods=[['race','赛事任务'],['dynamic','学习动态管理任务'],['promo','促签任务'],['basic','基础服务']].filter(([k])=>!hide.includes(k));
  /* 赛事任务分组按时间窗从聚焦数据源取；其余模块用全局任务。
     赛事分组只放「配置节点 + 发布所属任务」，不再混入 9 类标准跟进任务。 */
  const raceRecent=recent.filter(t=>t.module==='race');
  const otherTasks=tasks.filter(t=>t.module!=='race');
  const aggs=followAggregates(otherTasks,taskRange), plain=recent.filter(t=>!isFollowTask(t));
  const grouped=k=>k==='race'?raceRecent:[...aggs.filter(a=>a.module===k),...plain.filter(t=>t.module===k)];
  const allList=[...aggs.filter(a=>a.module!=='race'&&!hide.includes(a.module)),...plain.filter(t=>!hide.includes(t.module))];
  const head='<tr><th>任务 / 项目</th><th>总人数</th><th>已完成人数</th><th>未完成人数</th><th>未完成名单</th></tr>';
  const rows=mods.map(([k,lb])=>{
    const list=grouped(k);
    if(!list.length)return '';
    return `<div class="recent-group"><div class="recent-group-head">${lb}<span>${list.length} 项</span></div>
      <div style="overflow-x:auto"><table class="tbl rp-tbl"><thead>${head}</thead><tbody>
        ${list.slice(0,6).map(recentAggRow).join('')||'<tr><td colspan="5" class="rp-empty">当前时间窗内无任务</td></tr>'}
      </tbody></table></div></div>`;
  }).join('');
  return `<div class="card ev2-card recent-card">
    <div class="sec-head"><div class="sec-title">近期任务</div>
      <span class="ev2-panel-actions"><button class="btn btn-ghost btn-sm" data-goto-memo title="查看全平台任务清单与日历">任务清单 →</button><div class="seg mini" id="taskRanges">${ranges.map(([n,l])=>`<button data-taskrange="${n}" class="${taskRange===n?'active':''}">${l}</button>`).join('')}</div>
      <select id="exportTaskSelect" class="export-task-sel" title="选择要导出的任务"><option value="">当前视图任务（${un.filter(t=>!hide.includes(t.module)).length} 条未完成）</option>${tasks.filter(t=>!hide.includes(t.module)).map(t=>`<option value="${t.id}">${trim2(t.title,18)} · ${MOD_LABEL[t.module]||'任务'}</option>`).join('')}</select>
      <button class="btn btn-primary btn-sm" id="btnExportUnfinished">导出未完成名单</button></span></div>
    ${rows}
    ${allList.length>18?`<div class="list-foot"><span>各模块最多显示 6 项 · 共 ${allList.length} 项任务</span><button class="btn btn-ghost btn-sm" data-showall="recenttasks">查看全部任务 →</button></div>`:''}
  </div>`;
}

/* 促签任务配置弹窗 */
function openPromoEditor(id){
  const list=state.taskModules.promo||[], p=id?list.find(x=>x.id===id):null;
  const comps=(state.competitions||[]).filter(c=>c.status==='on');
  openModal((p?'编辑':'新增')+'促签任务',`
    <div class="field"><label>任务名称</label><input id="pmTitle" value="${p?.title||''}" placeholder="如 赛事结果沟通后推进签约"></div>
    <div class="field"><label>执行说明</label><textarea id="pmDesc" placeholder="具体动作与验收标准">${p?.desc||''}</textarea></div>
    <div class="grid g2"><div class="field"><label>截止日期</label><input type="date" id="pmDue" value="${p?.due||shiftDateStr(today(),7)}"></div>
      <div class="field"><label>关联赛事（留空=全部在管学生）</label><select id="pmComp"><option value="">全部学生</option>${comps.map(c=>`<option value="${c.id}" ${p?.compId===c.id?'selected':''}>${c.name}</option>`).join('')}</select></div></div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存',cls:'btn-primary',fn:()=>{
    const title=$('#pmTitle').value.trim(); if(!title){toast('请填写任务名称');return;}
    const data={title,desc:$('#pmDesc').value.trim(),due:$('#pmDue').value,compId:$('#pmComp').value};
    if(p)Object.assign(p,data); else list.push({id:'P'+Date.now(),...data});
    state.taskModules.promo=list; save(); closeModal();
    $('#content').innerHTML=renderEvents(); bindPage(); toast('促签任务已保存');
  }}]);
}
function delPromo(id){
  const list=state.taskModules.promo||[];
  state.taskModules.promo=list.filter(x=>x.id!==id); save();
  $('#content').innerHTML=renderEvents(); bindPage(); toast('促签任务已删除');
}
function openAllRecent(tasks){
  const rows=tasks.map(t=>{
    const proj=t.agg?'跟进任务':taskProject(t);
    const btn=t.agg
      ?`<button class="btn btn-ghost btn-sm" data-viewagg="${t.kind}">查看名单 →</button>`
      :`<button class="btn btn-ghost btn-sm" data-viewtaskstu="${t.id}" data-viewcomp="${t.comp?.id||''}" data-viewtitle="${saEsc(t.title)}">查看名单 →</button>`;
    return `<div class="list-row rp-all-row" data-search="${saEsc((t.title+proj).toLowerCase())}">
      <div style="flex:1"><div style="font-weight:600;font-size:13px">${saEsc(t.title)} <span class="tag sm ${t.agg?'amber':'blue'}">${proj}</span></div>
        <div style="font-size:11.5px;color:var(--ink3)">${lbOfModule(t.module)} · 截止 ${fmtDate(t.due)}</div></div>
      <div class="rp-all-nums">总人数 <b>${t.total}</b> / 已完成 <b style="color:#009268">${t.done}</b> / 未完成 <b style="color:#d97706">${t.undone}</b></div>
      ${btn}</div>`;
  }).join('');
  openListModal('全部任务',rows,`共 ${tasks.length} 项 · 按任务聚合口径`);
}
function lbOfModule(k){ return {race:'赛事任务',dynamic:'学习动态管理任务',promo:'促签任务',basic:'基础服务'}[k]||k; }


function renderAI(){
  const cards=[
    {t:'错题归因 / 学习重点',lv:'自动',c:'lv-auto',ic:'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z',bg:'var(--gold-l)',col:'var(--gold)',d:'输入错题清单与知识点，自动写出重点与改进方向。',in:'错题 + 知识点 → 重点与动作'},
    {t:'周报 / 月报叙述段',lv:'自动',c:'lv-auto',ic:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',bg:'var(--brand-l)',col:'var(--brand)',d:'把出勤、作业、正确率（项目类为交付物）灌入模板，生成连贯叙述。',in:'结构化指标 → 叙述段'},
    {t:'家长反馈话术',lv:'辅助',c:'lv-assist',ic:'M21 15a4 4 0 01-4 4H8l-5 3V7a4 4 0 014-4h10a4 4 0 014 4z',bg:'var(--blue-l)',col:'var(--blue)',d:'生成带数字与对比的话术；承诺性表述需人工删除。',in:'本周数据 → 话术草稿'},
    {t:'项目类交付物梳理',lv:'辅助',c:'lv-assist',ic:'M3 20h18M5 16l4-5 4 3 6-8',bg:'var(--green-l)',col:'var(--green)',d:'按作业文档与下次课任务，生成推进说明。',in:'文档 + 任务 → 推进说明'},
    {t:'星级自动判定',lv:'系统',c:'lv-auto',ic:'M12 3l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9L12 3z',bg:'var(--green-l)',col:'var(--green)',d:'系统按教务客观数据与规则自动判星，无需人工打分。',in:'客观数据 → 规则引擎 → 星级'}
  ];
  return `
  <div class="page-head"><div class="page-title">AI 辅助输入</div></div>
  <div class="grid g3 mb16">${cards.map(c=>`<div class="card ai-card"><div class="ac-head"><div class="ac-ico" style="background:${c.bg};color:${c.col}"><svg viewBox="0 0 24 24"><path d="${c.ic}"/></svg></div>
    <div><h4>${c.t}</h4><div class="ac-lv ${c.c}">${c.lv==='系统'?'● 系统自动':'● '+(c.lv==='自动'?'可全自动':'需人工确认')}</div></div></div><p>${c.d}</p><div class="ac-in">${c.in}</div></div>`).join('')}</div>
  <div class="card" style="padding:18px 20px">
    <div class="sec-head"><div class="sec-title">试一试 · 生成演示</div><span class="tag purple">本地模板模拟，可对接大模型 API</span></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px">
      <select id="aiStudent" style="padding:8px 12px;border:1px solid var(--line);border-radius:9px;font-size:13px">${state.students.map(x=>`<option value="${x.id}">${x.name} · ${x.program}</option>`).join('')}</select>
      <select id="aiScene" style="padding:8px 12px;border:1px solid var(--line);border-radius:9px;font-size:13px"><option value="narrative">学情叙述（周）</option><option value="gap">学习重点与改进</option><option value="parent">家长反馈话术</option></select>
      <button class="btn btn-primary" id="btnAIGen">生成</button><button class="btn btn-ghost" id="btnAICopy">复制</button></div>
    <div class="gen-out" id="aiOut">点击「生成」查看示例输出…</div>
  </div>`;
}

function renderIntegration(){
  return `
  <div class="page-head"><div class="page-title">平台衔接</div></div>
  <div class="card" style="padding:20px 22px">
    <div class="sec-title mb16">数据流向</div>
    <div class="flow-steps"><div class="fs"><b>① 教务系统</b><span>出勤/作业/提问/响应时长/课表/测评/作业文档</span></div><div class="fs-arrow">→</div>
      <div class="fs"><b>② 学习管理平台</b><span>只读同步 → 规则引擎自动定星 → 任务提醒</span></div><div class="fs-arrow">→</div>
      <div class="fs"><b>③ 家长报告</b><span>学习周报/月报（含往年分数线参考）导出</span></div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card" style="padding:20px 22px"><div class="sec-title mb16">字段映射</div>
      <div style="overflow-x:auto"><table class="tbl"><thead><tr><th>教务字段</th><th>平台用途</th></tr></thead><tbody>
        <tr><td>签到 / 请假记录</td><td>出勤率、连续缺课（否决项）</td></tr>
        <tr><td>作业提交时间及状态</td><td>作业按时提交率</td></tr>
        <tr><td>课堂提问 / 答疑次数</td><td>主动性自动分档</td></tr>
        <tr><td>家校沟通响应时间</td><td>家长响应自动分档</td></tr>
        <tr><td>课表 / 课时进度</td><td>课程进度、定档条件</td></tr>
        <tr><td>测评 / 错题记录</td><td>正确率、学习重点</td></tr>
        <tr><td>作业文档 / 图片</td><td>报告附件在线展示</td></tr>
      </tbody></table></div></div>
    <div class="card" style="padding:20px 22px"><div class="sec-title mb16">落地方式</div>
      <div style="font-size:13px;color:var(--ink2);line-height:1.9">
        <p>① <b>轻量</b>：教务系统定时导出 CSV/Excel，平台导入即按规则自动定星。</p>
        <p>② <b>标准</b>：开放只读 API，平台按天增量拉取；报告生成后回写学员档案。</p>
        <p>③ <b>分数线</b>：在「赛事与任务 → 往年分数线登记」维护各赛事历年分数线，月报自动嵌入对应竞赛线（项目类不嵌入）。</p>
      </div></div>
  </div>`;
}
function renderRules(){
  return `
  <div class="page-head"><div class="page-title">规则与口径</div></div>
  <div class="grid g2">
    <div class="card" style="padding:20px 22px"><div class="sec-title mb16">星级判定（系统自动）</div>
      <div style="font-size:13px;color:var(--ink2);line-height:1.9">
        <p>出勤 ${state.ruleConfig.weights.attendance}% + 作业 ${state.ruleConfig.weights.homework}% + 主动性 ${state.ruleConfig.weights.initiative}% + 家长响应 ${state.ruleConfig.weights.parent}%，总分 ≥${state.ruleConfig.thresholds.three} 三星 / ≥${state.ruleConfig.thresholds.two} 二星 / 其余一星。</p>
        <p>否决：连续缺课≥2 次或出勤&lt;60% 最高一星；客诉风险最高二星。保底：B端VIP 至少二星。新签未满 2 节不定档。</p>
        <p>主动性、家长响应由教务客观记录自动分档，学管不参与打分；数据变化后星级即时重算并留痕。</p>
      </div></div>
    <div class="card" style="padding:20px 22px"><div class="sec-title mb16">差异化服务策略（内部执行，不进家长报告）</div>
      <div style="font-size:13px;color:var(--ink2);line-height:1.9">
        <p>三星：主动触达 ≥1 次 + 证据型反馈；二星：提醒与反馈二合一、任务拆到最小单元；一星：节点照发留痕，不做个性化反复催促。</p>
        <p>这些是学管内部动作口径，面向家长的学习报告只呈现出勤、作业、课程进度、正确率、学习重点与往年分数线参考。</p>
      </div></div>
  </div>`;
}

/* ============================================================
   编辑器 / 弹窗
   ============================================================ */
function openListModal(title, rows, tip=''){
  openModal(title,`<div class="list-toolbar">${tip?`<span class="hint">${tip}</span>`:''}<input class="mini-input full" data-listsearch placeholder="在当前名单中搜索姓名 / 竞赛"></div>
    <div data-listbody>${rows}</div>`,[{t:'关闭',cls:'btn-ghost',fn:closeModal}]);
}
function listRows(list){
  return list.map(s=>`<div class="list-row" data-list-row data-search="${(s.name+s.program+s.manager).toLowerCase()}" data-stu="${s.id}">
    ${personCell(s,starBadge(s.star))}
    <div style="font-size:11.5px;color:var(--ink2)">出勤 ${attRate(s)}% · 作业 ${hwRate(s)}%</div></div>`).join('')||'<div style="color:var(--ink3);font-size:12px;padding:20px;text-align:center">无匹配学生</div>';
}
/* V26：全局问答 —— 轻量意图匹配，回答里给出可点击的系统功能入口 */
const QA_INTENTS=[
  {k:['星级','定星','降星','升星','评级'],page:'rating',label:'评级管理',a:'星级在「评级管理」查看与复核；规则口径在「星级规则配置」维护。'},
  {k:['规则','阈值','权重','否决'],page:'starRules',label:'星级规则配置',a:'星级维度权重、分档阈值与否决/保底条件都在「星级规则配置」里调整。'},
  {k:['学生','档案','成绩','作业','出勤','课消','课表'],page:'students',label:'学生档案',a:'点学生姓名打开完整档案，12 个面板可录入与查看班级/课表/作业/课消/成绩等。'},
  {k:['赛事','比赛','节点','任务','发布'],page:'events',label:'赛事与任务',a:'赛事解读、任务发布与备忘录在「赛事与任务」，任务发布支持按星级多选范围。'},
  {k:['课表','日历','排课','月历'],page:'calendar',label:'课表月历',a:'「课表月历」按日期查看全部课程，蓝色待上课、黄色已上课、灰色已反馈。'},
  {k:['课时','课消','统计','导出'],page:'hours',label:'课时统计',a:'「课时统计」按竞赛汇总本月课消，逐课节明细可导出 CSV。'},
  {k:['报告','周报','月报','家长','导出报告'],page:'reports',label:'报告中心',a:'「报告中心」选择学生与报告类型即可生成周报/月报，支持打印与导出。'},
  {k:['质检','逾期','超时','绩效','排名','内部'],page:'internal',label:'内部管理',a:'「内部管理」含学管服务数据、任务质检与课消排名，支持导出明细。'},
  {k:['AI','话术','辅助','生成'],page:'ai',label:'AI 辅助输入',a:'「AI 辅助输入」可生成学情叙述、改进建议与家长话术初稿。'}
];
function qaAnswer(q){
  const t=String(q||'').toLowerCase();
  const hit=QA_INTENTS.find(x=>x.k.some(k=>t.includes(String(k).toLowerCase())));
  return hit?{text:hit.a,page:hit.page,label:hit.label}
            :{text:'我可以帮你找到这些功能：星级评级、学生档案、赛事任务、课表月历、课时统计、报告中心、内部管理、AI 辅助。试试直接说功能名。',page:'',label:''};
}
function openGlobalQA(){
  openModal('问一问 · 系统功能导航',`<div class="gqa">
    <div class="gqa-tip">输入你想做的事，我会告诉你去哪个页面，并一键带你过去。</div>
    <div class="gqa-input"><input id="gqaQ" placeholder="如：在哪里看学生成绩 / 怎么发布星级任务"><button class="btn btn-primary btn-sm" id="gqaSend">提问</button></div>
    <div class="gqa-out" id="gqaOut">试试点下面的常见问题：</div>
    <div class="gqa-quick">${['怎么给学生定星','在哪里看成绩','怎么发布任务','课时怎么导出'].map(q=>`<button class="gqa-chip" data-gqa="${q}">${q}</button>`).join('')}</div>
  </div>`,[{t:'关闭',cls:'btn-ghost',fn:closeModal}],{wide:false});
  const ask=()=>{
    const q=$('#gqaQ')?.value.trim(); if(!q)return;
    const r=qaAnswer(q);
    $('#gqaOut').innerHTML=`<div class="gqa-a">${saEsc(r.text)}</div>${r.page?`<button class="btn btn-primary btn-sm gqa-go" data-goto="${r.page}">前往「${saEsc(r.label)}」→</button>`:''}`;
    const go=$('#gqaOut [data-goto]'); if(go)go.onclick=()=>{closeModal();navigate(go.dataset.goto);};
  };
  $('#gqaSend').onclick=ask;
  $('#gqaQ').onkeydown=e=>{if(e.key==='Enter')ask();};
  $$('.gqa-chip').forEach(b=>b.onclick=()=>{$('#gqaQ').value=b.dataset.gqa;ask();});
}
function openStarGroup(key){
  const scoped=state.students.filter(s=>dashCat==='all'||catOf(s)===dashCat);
  let list;
  if(key==='risk') list=scoped.filter(s=>s.star===0||s.tags.includes('客诉风险')||s.consecAbsent>=2);
  else list=scoped.filter(s=>String(s.star)===key);
  const groups={}; list.forEach(s=>{ (groups[s.program||'未填竞赛']=groups[s.program||'未填竞赛']||[]).push(s); });
  const rows=Object.keys(groups).sort().map(prog=>`<div class="school-group"><div class="school-head">${prog} <span>${groups[prog].length} 人</span></div>${listRows(groups[prog])}</div>`).join('')||'<div style="color:var(--ink3);font-size:12px;padding:20px;text-align:center">该分组暂无学生</div>';
  const name={3:'★★★ 三星',2:'★★ 二星',1:'★ 一星',risk:'风险 / 待定档'}[key];
  openListModal(name+' · 学生名单',rows,`共 ${list.length} 人 · ${Object.keys(groups).length} 条竞赛线`);
}
function openAllStudents(list){ openListModal('学生名单',listRows(list),`共 ${list.length} 人`); }
function openAllReminders(list){
  const rows=list.map(x=>{const du=daysUntil(x.date);return `<div class="list-row" data-stu="${x.s.id}">
    <div class="node-ic ${du<0?'ic-red':'ic-brand'}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
    <div style="flex:1"><div style="font-weight:600;font-size:13px">${saEsc(x.isClass?x.className:x.s.name)} ${FOLLOW_TYPES.includes(x.kind)?followTypeTag(x.kind):''}</div><div style="font-size:11.5px;color:var(--ink3)">${saEsc(x.s.program)} · ${FOLLOW_TYPES.includes(x.kind)?x.note||'':x.kind||x.type||''}</div></div>
    <div class="node-time ${du<0?'od':''}">${du<0?'逾期 '+Math.abs(du)+' 天':du===0?'今天':'剩 '+du+' 天'}</div></div>`;}).join('')||'<div style="color:var(--ink3);font-size:12px;padding:20px;text-align:center">无提醒</div>';
  openListModal('全部提醒',rows,`共 ${list.length} 条`);
}
function openTaskStudents(taskId,compId,title){
  const c=compById(compId);
  const t=allModuleTasks().find(x=>x.id===taskId);
  const list=c?studentsOfProgram(c.program):(t?.assign||[]);
  const rows=list.map(s=>`<div class="list-row" data-list-row data-search="${(s.name+s.program).toLowerCase()}" data-stu="${s.id}">
    ${personCell(s,statusPillOf(taskId,s.id))}
    <button class="btn btn-primary btn-sm" data-editstatus="${taskId}|${s.id}||task|${saEsc(compId||'')}">切换状态</button></div>`).join('')||'<div style="color:var(--ink3);font-size:12px;padding:20px;text-align:center">该竞赛暂无学生</div>';
  openListModal('任务学生名单 · '+(title||''),`<div class="list-toolbar"><input class="mini-input full" data-listsearch placeholder="搜索姓名 / 竞赛"></div><div data-listbody>${rows}</div>`,`共 ${list.length} 人`);
}
function openFiles(sid){
  const s=state.students.find(x=>x.id===sid); if(!s)return;
  const rows=(s.homeworkFiles||[]).map(f=>{
    const ev=f.eval?`<div class="gr-hw-eval"><b>作业评价 / 备注</b>${saEsc(f.eval)}</div>`:'';
    return f.kind==='image'
    ? `<div style="margin-bottom:14px"><b>${f.name}</b><div style="font-size:11px;color:var(--ink3);margin-bottom:5px">${f.topic} · ${f.date}</div><img src="${f.url||dataPlaceholder(f.name)}" style="max-width:100%;max-height:260px;border:1px solid var(--line);border-radius:8px">${ev}</div>`
    : `<div style="margin-bottom:10px"><a class="gr-file" href="${f.url||'#'}" target="_blank" rel="noopener">${f.name} · ${f.topic} · 打开在线文档</a>${ev}</div>`;
  }).join('')||'<div style="color:var(--ink3);font-size:12px">暂无附件</div>';
  openModal('作业附件 · '+s.name,`<div>${rows}</div>${isProject(s)?`<div class="note-box" style="margin-top:12px"><b>下次课作业：</b>${s.nextHomework||'待补充'}</div>`:''}`,[{t:'关闭',cls:'btn-ghost',fn:closeModal}]);
}
function dataPlaceholder(name){ return 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180"><rect width="300" height="180" fill="#eef7f2"/><text x="150" y="95" font-size="14" fill="#5c8f7d" text-anchor="middle">${name}</text></svg>`); }

/* ============ 赛事解读：官网（可多条）/ 规则 / 话术 编辑 ============ */
/* V21：每个赛事可登记多个国家/地区的官网网址，逐条「地区名称 + 链接」 */
function ciWebRow(w,i){
  return `<div class="ci-web-row" data-ciweb-row>
    <input class="ci-web-label" value="${saEsc(w.label||'')}" placeholder="地区/名称，如 中国大陆 · 阿思丹">
    <input class="ci-web-url" ${i===0?'id="ciWebsite"':''} value="${saEsc(w.url||'')}" placeholder="https://...">
    <button type="button" class="ci-web-del" data-ciweb-del title="删除这条网址">✕</button></div>`;
}
/* V25：赛事附件行（手册 / 图片）——小文件存 dataURL 可直接打开，大文件仅登记名称 */
function ciFileRow(f,i){
  const isImg=/^image\//.test(f.type||'')||/\.(png|jpe?g|gif|webp)$/i.test(f.name||'');
  return `<div class="ci-file-row" data-cifile-row="${i}">
    <span class="ci-file-ico">${isImg?ICON.file(15):ICON.file(15)}</span>
    <div class="ci-file-meta"><b>${saEsc(f.name)}</b><em>${saEsc(f.kind||'手册')}${f.size?' · '+saEsc(f.size):''}${f.url?' · 已保存本地':''}</em></div>
    <button type="button" class="ci-file-del" data-cifile-del="${i}" title="移除">✕</button></div>`;
}
function renameComp(id){
  const c=(state.competitions||[]).find(x=>x.id===id); if(!c)return;
  openModal('重命名赛事',`<div class="dm-form">
    <div class="field"><label>赛事名称 <em>*</em></label><input id="rcName" value="${saEsc(c.name||'')}" placeholder="如 2027 BPA 春季挑战赛"></div>
    <div class="dm-hint">修改后同步更新赛事列表、解读页与相关任务展示。</div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存',cls:'btn-primary',fn:()=>{
    const name=$('#rcName').value.trim(); if(!name){toast('请填写赛事名称');return;}
    c.name=name; save(); closeModal(); activeComp=c.id; $('#content').innerHTML=renderEvents(); bindPage(); toast('赛事名称已更新');
  }}]);
}
function openCompInfo(){
  const c=compById(activeComp); if(!c)return;
  const sites=(Array.isArray(c.websites)&&c.websites.length)?c.websites:[{label:'官网',url:c.website||''}];
  let filesDraft=JSON.parse(JSON.stringify(c.files||[]));   // 附件草稿，保存时写回
  openModal('赛事资料 · '+c.name,`<div class="dm-form">
    <div class="field"><label>赛事名称 <em>*</em></label><input id="ciName" value="${saEsc(c.name||'')}"></div>
    <div class="field"><label>官网网址 <span class="ci-web-hint">同一赛事可添加多个国家 / 地区官网，逐条列出</span></label>
      <div id="ciWebsites" class="ci-web-list">${sites.map(ciWebRow).join('')}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="ciAddWebsite">+ 添加网址</button></div>
    <div class="field"><label>赛事规则</label><textarea id="ciRules" class="dm-textarea" rows="7" placeholder="参赛对象、考试形式、评分规则、晋级规则等">${saEsc(c.rules||'')}</textarea></div>
    <div class="field"><label>赛事手册 / 图片 <span class="ci-web-hint">可上传赛事手册、官方文件、活动图片等，保存后在解读页查看</span></label>
      <label class="sa-upload ci-upload"><span>选择文件（PDF / Word / 图片）</span><input type="file" id="ciFileInput" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp" multiple><small>≤400KB 的图片/PDF 直接保存到本地可点击打开；较大文件仅登记名称</small></label>
      <div id="ciFiles" class="ci-files">${filesDraft.map(ciFileRow).join('')||'<div class="muted" style="font-size:12px">暂无附件</div>'}</div></div>
    <div class="dm-hint">每条网址填「地区/名称 + 链接」；规则以纯文本保存，换行会被保留。</div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存',cls:'btn-primary',fn:()=>{
    const nm=$('#ciName').value.trim(); if(!nm){toast('请填写赛事名称');return;}
    c.name=nm;
    c.websites=$$('#ciWebsites [data-ciweb-row]').map(r=>({
      label:r.querySelector('.ci-web-label').value.trim(),
      url:r.querySelector('.ci-web-url').value.trim()})).filter(w=>w.url);
    c.website=c.websites[0]?.url||'';
    c.rules=$('#ciRules').value.trim();
    c.rulesEdited=true;   /* V30：用户手工规则优先于自动快照，刷新不覆盖 */
    c.files=filesDraft;
    save();closeModal();$('#content').innerHTML=renderEvents();bindPage();toast('赛事资料已保存');
  }}],{wide:true});
  const list=$('#ciWebsites');
  $('#ciAddWebsite').onclick=()=>{list.insertAdjacentHTML('beforeend',ciWebRow({label:'',url:''},list.children.length));};
  list.addEventListener('click',e=>{const d=e.target.closest('[data-ciweb-del]');if(!d)return;
    const row=d.closest('[data-ciweb-row]');
    if(list.children.length>1)row.remove();
    else{row.querySelector('.ci-web-label').value='';row.querySelector('.ci-web-url').value='';}
  });
  const box=$('#ciFiles');
  const renderFiles=()=>{box.innerHTML=filesDraft.map(ciFileRow).join('')||'<div class="muted" style="font-size:12px">暂无附件</div>';};
  box.addEventListener('click',e=>{
    const d=e.target.closest('[data-cifile-del]'); if(!d)return;
    filesDraft.splice(+d.dataset.cifileDel,1); renderFiles();
  });
  $('#ciFileInput').onchange=e=>{
    const picked=[...(e.target.files||[])];
    let pending=picked.length;
    if(!pending)return;
    picked.forEach(f=>{
      const rec={name:f.name,type:f.type,kind:/^image\//.test(f.type)?'图片':'手册',
        size:f.size?(f.size<1024?f.size+'B':Math.round(f.size/1024)+'KB'):'',url:''};
      filesDraft.push(rec);
      const idx=filesDraft.length-1;
      if(f.size<=400*1024&&window.FileReader){
        const rd=new FileReader(); rd.onload=()=>{filesDraft[idx].url=String(rd.result||'');}; rd.readAsDataURL(f);
      }
      if(!--pending){renderFiles();toast(`已添加 ${picked.length} 个文件，点保存生效`);}
    });
    e.target.value='';
  };
}
function openScriptEditor(scriptId){
  const c=compById(activeComp); if(!c)return;
  c.scripts=c.scripts||[];
  const s=scriptId?c.scripts.find(x=>x.id===scriptId):null;
  const types=[...new Set([...c.scripts.map(x=>x.type),'报名邀约','考前提醒','出分沟通','续费引导','家长答疑'].filter(Boolean))];
  openModal(s?'编辑话术':'新增话术',`<div class="dm-form">
    <div class="grid g2"><div class="field"><label>话术类型 <em>*</em></label><input id="scType" list="scTypeList" value="${saEsc(s?.type||scriptType||'')}" placeholder="选择或输入新类型"><datalist id="scTypeList">${types.map(t=>`<option value="${saEsc(t)}">`).join('')}</datalist></div>
      <div class="field"><label>话术标题 <em>*</em></label><input id="scTitle" value="${saEsc(s?.title||'')}" placeholder="如 考前7天提醒"></div></div>
    <div class="field"><label>话术内容 <em>*</em></label><textarea id="scContent" class="dm-textarea" rows="7" placeholder="可直接复制发送给家长/学生的完整话术">${saEsc(s?.content||'')}</textarea></div>
    <div class="dm-hint">类型可输入新名称，保存后会自动出现在类型筛选栏，实现「不断新增不同类型的话术」。</div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存',cls:'btn-primary',fn:()=>{
    const type=$('#scType').value.trim(), title=$('#scTitle').value.trim(), content=$('#scContent').value.trim();
    if(!type||!title||!content){toast('请填写类型、标题与内容');return;}
    if(s){Object.assign(s,{type,title,content});}else{c.scripts.push({id:'SC'+Date.now(),type,title,content});}
    scriptType=type; scriptQ=''; save();closeModal();$('#content').innerHTML=renderEvents();bindPage();toast(s?'话术已更新':'话术已新增');
  }}],{wide:true});
}
function delScript(scriptId){
  const c=compById(activeComp); if(!c)return;
  const s=(c.scripts||[]).find(x=>x.id===scriptId); if(!s)return;
  openModal('删除话术',`<div style="font-size:13px;color:var(--ink2)">确认删除「${saEsc(s.title)}」？此操作不可撤销。</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'确认删除',cls:'btn-primary',fn:()=>{
    c.scripts=c.scripts.filter(x=>x.id!==scriptId);save();closeModal();$('#content').innerHTML=renderEvents();bindPage();toast('话术已删除');
  }}]);
}
function openScriptType(){
  const c=compById(activeComp); if(!c)return;
  openModal('新增话术类型',`<div class="dm-form">
    <div class="dm-hint" style="margin-bottom:4px">输入一个新类型名称，随后即可为该类型添加话术。</div>
    <div class="field"><label>类型名称 <em>*</em></label><input id="scNewType" placeholder="如 竞赛说明 / 试听转化 / 续费引导"></div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'下一步：新增话术',cls:'btn-primary',fn:()=>{
    const t=$('#scNewType').value.trim(); if(!t){toast('请输入类型名称');return;}
    scriptType=t;closeModal();openScriptEditor(null);
  }}]);
}

/* ============ 任务发布：发布 / 编辑 / 删除 ============ */
function pubTargets(scope,scopeValue,starFilter){
  let ss=state.students||[];
  if(scope==='program')ss=ss.filter(s=>s.program===scopeValue);
  else if(scope==='class')ss=ss.filter(s=>s.className===scopeValue);
  else if(scope==='student')ss=ss.filter(s=>(scopeValue||[]).includes(s.id));
  /* 星级多选：勾选则取交集，未勾选=不限星级 */
  if(Array.isArray(starFilter)&&starFilter.length){
    const set=new Set(starFilter.map(String));
    ss=ss.filter(s=>set.has(String(s.star)));
  }
  return ss;
}
function readPubStars(){
  const boxes=$$('input[name="pubStar"]');
  return boxes.length?boxes.filter(x=>x.checked).map(x=>x.value):null;   /* 编辑弹窗无星级控件时沿用原值 */
}
function refreshPubScope(){
  const scope=$('input[name="pubScope"]:checked')?.value||'all';
  const map={program:'#pubProgram',class:'#pubClass',student:'#pubStudents'};
  Object.entries(map).forEach(([k,sel])=>{const el=$(sel);if(el)el.style.display=(scope===k?'':'none');});
  const hint=$('#pubScopeHint');
  if(hint){
    const stars=readPubStars();
    let scopeValue='';
    if(scope==='program')scopeValue=$('#pubProgram')?.value||'';
    else if(scope==='class')scopeValue=$('#pubClass')?.value||'';
    else if(scope==='student')scopeValue=$$('#pubStudents input:checked').map(x=>x.value);
    const n=pubTargets(scope,scopeValue,stars).length;
    let desc=PUB_SCOPE_LABEL[scope];
    if(scope==='program'&&scopeValue)desc=`项目「${scopeValue}」`;
    else if(scope==='class'&&scopeValue)desc=`班级「${scopeValue}」`;
    else if(scope==='student')desc=`已选 ${(scopeValue||[]).length} 名学生`;
    const starTxt=stars.length?` · ${stars.map(v=>PUB_STAR_LABEL[+v]).join('+')}`:' · 不限星级';
    hint.textContent=`将同步给 ${desc}${starTxt} · ${n} 人`;
  }
}
function publishTask(pubId){
  if(!Array.isArray(state.publishedTasks))state.publishedTasks=[];
  const editing=!!pubId, cur=editing?state.publishedTasks.find(p=>p.id===pubId):null;
  const type=$('#pubType')?.value||(cur?.type||'race'), title=$('#pubTitle')?.value.trim(), due=$('#pubDue')?.value;
  const note=$('#pubNote')?.value.trim()||'', scope=$('input[name="pubScope"]:checked')?.value||'all';
  /* 编辑弹窗与主发布表单同时存在于 DOM，不能用 DOM 读取星级：
     编辑时一律沿用原 starFilter，只有新建才从主表单读取 */
  const stars=editing?(Array.isArray(cur?.starFilter)?cur.starFilter.slice():[])
                     :(readPubStars()||[]);
  if(!title||!due){toast('请填写任务标题与 DDL');return;}
  let scopeValue='';
  if(scope==='program')scopeValue=$('#pubProgram')?.value||'';
  else if(scope==='class')scopeValue=$('#pubClass')?.value||'';
  else if(scope==='student')scopeValue=$$('#pubStudents input:checked').map(x=>x.value);
  if((scope==='program'||scope==='class')&&!scopeValue){toast('请选择'+PUB_SCOPE_LABEL[scope]);return;}
  if(scope==='student'&&(!scopeValue||!scopeValue.length)){toast('请至少选择一名学生');return;}
  const targets=pubTargets(scope,scopeValue,stars); if(!targets.length){toast('该范围内暂无学生');return;}
  const sids=targets.map(s=>s.id);
  if(editing&&cur){
    /* 编辑：更新记录与范围；已完成的保留 */
    const oldDone=new Set((cur.sids||[]).filter(sid=>taskStatus(cur.id,sid)==='done'));
    Object.assign(cur,{type,title,note,due,scope,scopeValue,starFilter:stars,sids});
    sids.forEach(sid=>{if(oldDone.has(sid))setTaskStatus(cur.id,sid,'done');});
    toast('任务已更新，共 '+sids.length+' 人');
  }else{
    state.publishedTasks.unshift({id:'PT'+Date.now(),type,title,note,due,scope,scopeValue,starFilter:stars,sids,createdAt:today()});
    toast('任务已发布，同步给 '+sids.length+' 人');
  }
  save();closeModal();$('#content').innerHTML=renderEvents();bindPage();
}
function openPubEditor(pubId){
  const cur=pubId?(state.publishedTasks||[]).find(p=>p.id===pubId):null;
  if(!cur)return;
  openModal('编辑发布任务 · '+cur.title,`<div class="dm-form">
    <div class="grid g2"><div class="field"><label>任务类型</label><select id="pubType">${PUB_TYPES.map(([k,lb])=>`<option value="${k}" ${k===cur.type?'selected':''}>${lb}</option>`).join('')}</select></div>
      <div class="field"><label>DDL 截止日期</label><input type="date" id="pubDue" value="${cur.due}"></div></div>
    <div class="field"><label>任务标题</label><input class="form-input" id="pubTitle" value="${saEsc(cur.title)}"></div>
    <div class="field"><label>任务说明</label><textarea class="form-input" id="pubNote" rows="3">${saEsc(cur.note||'')}</textarea></div>
    <div class="dm-hint">原同步范围：${PUB_SCOPE_LABEL[cur.scope]||cur.scope}${cur.scopeValue?' · '+saEsc(Array.isArray(cur.scopeValue)?cur.scopeValue.join('、'):cur.scopeValue):''}${Array.isArray(cur.starFilter)&&cur.starFilter.length?' · 星级 '+cur.starFilter.map(v=>PUB_STAR_LABEL[+v]||v).join('+'):' · 不限星级'}。如需修改范围，请删除后重新发布。</div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存修改',cls:'btn-primary',fn:()=>publishTask(pubId)}],{wide:true});
}
function delPub(pubId){
  const p=(state.publishedTasks||[]).find(x=>x.id===pubId); if(!p)return;
  openModal('删除发布任务',`<div style="font-size:13px;color:var(--ink2)">确认删除「${saEsc(p.title)}」？将移除全部 ${p.sids.length} 人的待办与完成记录。</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'确认删除',cls:'btn-primary',fn:()=>{
    state.publishedTasks=state.publishedTasks.filter(x=>x.id!==pubId);
    if(state.taskProgress)delete state.taskProgress[pubId];
    save();closeModal();$('#content').innerHTML=renderEvents();bindPage();toast('发布任务已删除');
  }}]);
}

function openCompEditor(){
  const cats=state.taxonomy.categories.map(c=>c.name);
  openModal('新建赛事',`
    <div class="field"><label>赛事名称</label><input type="text" id="ceName" placeholder="如 BPA 2027 春季挑战赛"></div>
    <div class="grid g2"><div class="field"><label>竞赛线 / 项目</label><input type="text" id="ceProg" placeholder="AMC10 / CTB / BPA / Johnlocke"></div>
      <div class="field"><label>关键日期</label><input type="date" id="ceDate" value="${today()}"></div></div>
    <div class="grid g2"><div class="field"><label>一级分类（自动识别，可改）</label><select id="ceL1">${cats.map(c=>`<option>${c}</option>`).join('')}</select></div>
      <div class="field"><label>二级分类（自动识别，可改）</label><input id="ceL2" placeholder="自动填充"></div></div>
    <div class="note-box" id="ceHint">输入竞赛线后自动识别一级/二级分类（依据教务系统项目字段表：39 类二级分类、183 个竞赛名）。</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'创建',cls:'btn-primary',fn:()=>{
    const name=$('#ceName').value.trim(), prog=$('#ceProg').value.trim(), date=$('#ceDate').value;
    if(!name||!prog){ toast('请填写赛事名称与竞赛线'); return; }
    const id='C'+Date.now(), info=catInfo(prog);
    state.competitions.push({id,name,program:prog,l1:$('#ceL1').value||info.l1,l2:$('#ceL2').value.trim()||info.l2,examDate:date,color:'#5b57e8',status:'on',scoreLines:[],
      website:'',websites:[],rules:'',scripts:[],nodes:[{n:'项目启动',date,done:false}],tasks:[]});
    activeComp=id; compFilter='on'; compQ=''; compBiz='all'; compL2='all'; save(); closeModal(); $('#content').innerHTML=renderEvents(); bindPage(); toast('赛事已创建并完成自动归类');
  }}]);
  const bindDetect=()=>{ const info=catInfo($('#ceProg').value); $('#ceL1').value=info.l1; $('#ceL2').value=info.l2==='待补充'?'':info.l2; $('#ceHint').textContent=`自动识别：${info.l1} / ${info.l2}${info.l1==='未分类'?'（未匹配到规则，请手动填写）':''}`; };
  $('#ceProg').oninput=bindDetect; $('#ceProg').onblur=bindDetect;
}
function openNodeEditor(idx){
  const comp=compById(activeComp); if(!comp)return;
  const editing=idx!=null&&comp.nodes[idx];
  const n0=editing?comp.nodes[idx]:null;
  openModal((editing?'编辑':'新增')+'时间线节点 · '+comp.name,`<div class="dm-form">
    <div class="field"><label>节点名称 <em>*</em></label><input id="neName" value="${saEsc(n0?.n||'')}" placeholder="如 中期材料提交 / 出分"></div>
    <div class="field"><label>DDL 日期 <em>*</em></label><input type="date" id="neDate" value="${n0?.date||''}"></div>
    <label class="dm-label"><input type="checkbox" id="neDone" ${n0?.done?'checked':''} style="width:auto;margin-right:6px"> 标记为已完成节点</label>
  </div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:editing?'保存':'添加节点',cls:'btn-primary',fn:()=>{
    const n=$('#neName').value.trim(), d=$('#neDate').value, done=$('#neDone')?.checked||false;
    if(!n){toast('请填写节点名称');return;}
    if(!d){toast('请选择日期');return;}
    if(editing){Object.assign(n0,{n,date:d,done,edited:true});}
    else comp.nodes.push({n,date:d,done,edited:true});
    comp.nodes.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
    save(); closeModal(); $('#content').innerHTML=renderEvents(); bindPage(); toast(editing?'节点已更新':'节点已添加');
  }}]);
}
function delNode(idx){
  const comp=compById(activeComp); if(!comp)return;
  const n=comp.nodes[idx]; if(!n)return;
  openModal('删除节点',`<div style="font-size:13px;color:var(--ink2)">确认删除节点「${saEsc(n.n)}」（${fmtDate(n.date)}）？删除后该节点不再出现在时间线与近期任务中。</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'确认删除',cls:'btn-primary',fn:()=>{
    comp.nodes.splice(idx,1); save(); closeModal(); $('#content').innerHTML=renderEvents(); bindPage(); toast('节点已删除');
  }}]);
}
function openTaskEditor(taskId){
  const comp=compById(activeComp); if(!comp)return;
  const t=taskId?comp.tasks.find(x=>x.id===taskId):null;
  openModal(t?'编辑任务':'新增任务 · '+comp.name,`<div class="field"><label>任务名称</label><input id="teTitle" value="${t?.title||''}" placeholder="如 考前心态沟通"></div>
    <div class="field"><label>任务说明</label><textarea id="teDesc" placeholder="具体要做什么、验收标准">${t?.desc||''}</textarea></div>
    <div class="grid g3"><div class="field"><label>截止日期</label><input type="date" id="teDue" value="${t?.due||today()}"></div>
      <div class="field"><label>关联节点</label><input id="teNode" value="${t?.node||'日常跟进'}" list="nodeList"></div>
      <div class="field"><label>类型</label><select id="teType"><option ${t?.type==='一次性'?'selected':''}>一次性</option><option ${t?.type==='每周重复'?'selected':''}>每周重复</option></select></div></div>
    <datalist id="nodeList">${comp.nodes.map(n=>`<option value="${n.n}">`).join('')}<option value="日常跟进"></datalist>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:t?'保存':'添加任务',cls:'btn-primary',fn:()=>{
    const title=$('#teTitle').value.trim(); if(!title){toast('请填写任务名称');return;}
    const data={title,desc:$('#teDesc').value.trim(),due:$('#teDue').value,node:$('#teNode').value.trim()||'日常跟进',type:$('#teType').value};
    if(t)Object.assign(t,data);else comp.tasks.push({id:'T'+Date.now(),...data});
    save(); closeModal(); $('#content').innerHTML=renderEvents(); bindPage(); toast('任务已保存');
  }}]);
}
/* 创建 / 编辑待办：支持「按项目批量」生成，也支持单条编辑；创建后同步到总览跟进任务 */
function openFollowEditor(module,followId){
  const editing=!!followId;
  const cur=editing?(state.followUps||[]).find(x=>x.id===followId):null;
  if(editing&&!cur){toast('待办不存在或已完成');return;}
  const stus=state.students||[];
  if(!stus.length){toast('暂无在管学生');return;}
  const mod=cur?(FOLLOW_MODULE[cur.type]||'basic'):(FOLLOW_MODULE_META[module]?module:'basic');
  const meta=FOLLOW_MODULE_META[mod];
  /* 编辑时允许跨类型调整，因此列出全部 9 类；新建时仍按当前模块过滤 */
  const types=editing?FOLLOW_TYPES:MODULE_TYPES(mod);
  const curType=cur?.type||types[0];
  const progs=[...new Set(stus.map(s=>s.program).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
  const comps=(state.competitions||[]).filter(c=>c.status==='on');
  const curProgram=cur?.program||compById(cur?.compId)?.program||'';
  const scopeOpts=editing
    ?`<div class="field"><label>修改范围</label><select id="feScope"><option value="one">仅此条待办</option>${curProgram?`<option value="program">该项目全部学生（${stus.filter(s=>s.program===curProgram).length} 人，含本条）</option>`:''}</select></div>`
    :`<div class="field"><label>创建范围</label><select id="feScope"><option value="program">整个项目（该项目所有学生各生成一条）</option><option value="one">指定学生</option></select></div>`;
  openModal(editing?'编辑待办':'创建待办',`
    <div class="grid g2">
      <div class="field"><label>任务类型</label><select id="feType">${types.map(t=>`<option ${t===curType?'selected':''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label>标题（可选，如「AMC10 模考报名节点」）</label><input id="feTitle" value="${saEsc(cur?.title||'')}" placeholder="留空则使用任务类型作为标题"></div>
    </div>
    ${scopeOpts}
    <div class="grid g2">
      <div class="field" id="feProgWrap"><label>项目 / 竞赛线</label><select id="feProg">${progs.map(p=>`<option value="${saEsc(p)}" ${p===curProgram?'selected':''}>${saEsc(p)}（${stus.filter(s=>s.program===p).length} 人）</option>`).join('')}</select></div>
      <div class="field" id="feStuWrap" style="display:none"><label>学生</label><select id="feStu">${stus.map(s=>`<option value="${s.id}" ${s.id===cur?.sid?'selected':''}>${s.name} · ${s.grade} · ${s.program}</option>`).join('')}</select></div>
    </div>
    <div class="grid g2">
      <div class="field"><label>截止日期</label><input type="date" id="feDate" value="${cur?.date||today()}"></div>
      <div class="field"><label>关联赛事（可选）</label><select id="feComp"><option value="">不关联</option>${comps.map(c=>`<option value="${c.id}" ${c.id===cur?.compId?'selected':''}>${saEsc(c.name)}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>任务说明</label><input id="feNote" value="${saEsc(cur?.note||FOLLOW_NOTE[curType])}" placeholder="具体要做什么"></div>
    <div class="note-box" id="feHint">${editing?'修改后看板、近期任务与学生档案「任务清单」同步更新。':'按项目创建后，该项目所有学生各生成一条待办，并同步显示在总览的跟进任务中。'}</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:editing?'保存修改':'创建待办',cls:'btn-primary',fn:()=>{
    const type=$('#feType').value, title=$('#feTitle').value.trim(), date=$('#feDate').value;
    const note=$('#feNote').value.trim()||FOLLOW_NOTE[type], scope=$('#feScope').value;
    const compId=$('#feComp').value||null;
    if(!date){toast('请选择截止日期');return;}
    const program=scope==='one'?(stus.find(s=>s.id===$('#feStu').value)||{}).program:($('#feProg')?.value||'');
    if(!program){toast('请选择项目');return;}
    const comp=compId?compById(compId):null;
    const groupId=cur?(cur.groupId||cur.id):('F'+Date.now());
    if(editing){
      const targets=scope==='program'?state.followUps.filter(x=>x.groupId===groupId||x.id===groupId):[cur];
      targets.forEach(f=>{f.type=type;f.title=title;f.date=date;f.note=note;f.program=program;if(compId)f.compId=compId;});
      save();closeModal();navigate(currentPage);
      toast(scope==='program'?`已更新该项目 ${targets.length} 条待办`:'待办已更新');return;
    }
    const targets=scope==='one'?stus.filter(s=>s.id===$('#feStu').value):stus.filter(s=>s.program===program);
    if(!targets.length){toast('该项目下暂无学生');return;}
    targets.forEach((s,i)=>state.followUps.push({id:'F'+Date.now()+'_'+i,groupId,sid:s.id,type,title,program,compId:comp?.id||null,date,note,done:false}));
    save();closeModal();navigate(currentPage);
    toast(scope==='one'?'待办已添加':`已添加：为「${program}」的 ${targets.length} 名学生创建待办`);
  }}],{wide:true});
  const syncScope=()=>{
    const scope=$('#feScope').value;
    const one=scope==='one';
    $('#feProgWrap').style.display=one?'none':'';
    $('#feStuWrap').style.display=one?'':'none';
  };
  $('#feScope').onchange=syncScope;
  $('#feType').onchange=()=>{ if(!$('#feTitle').value)$('#feNote').value=FOLLOW_NOTE[$('#feType').value]; };
  syncScope();
}
function delTask(taskId){
  const comp=compById(activeComp); if(!comp)return;
  openModal('删除任务',`<div style="font-size:13px;color:var(--ink2)">确认删除「${comp.tasks.find(t=>t.id===taskId)?.title}」？完成记录也会移除。</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'确认删除',cls:'btn-primary',fn:()=>{
    comp.tasks=comp.tasks.filter(t=>t.id!==taskId); delete state.taskProgress[taskId];
    save(); closeModal(); $('#content').innerHTML=renderEvents(); bindPage(); toast('任务已删除');
  }}]);
}
function toggleComp(id){
  const c=compById(id); if(!c)return; c.status=c.status==='off'?'on':'off'; save();
  $('#content').innerHTML=renderEvents(); bindPage(); toast(c.status==='on'?'赛事已上架':'赛事已下架');
}
function delComp(id){
  const c=compById(id); if(!c)return;
  openModal('删除赛事',`<div style="font-size:13px;color:var(--ink2)">确认删除「${c.name}」及其全部任务与完成记录？此操作不可撤销。</div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'确认删除',cls:'btn-primary',fn:()=>{
    c.tasks.forEach(t=>delete state.taskProgress[t.id]);
    state.competitions=state.competitions.filter(x=>x.id!==id);
    if(activeComp===id)activeComp=null; save(); closeModal(); $('#content').innerHTML=renderEvents(); bindPage(); toast('赛事已删除');
  }}]);
}
function openScoreLineEditor(){
  const comps=(state.competitions||[]).filter(c=>compCat(c).cat!=='project');
  if(!comps.length){toast('暂无考培/学科类赛事');return;}
  const rows=(state.competitions||[]).map(c=>{
    const lines=(c.scoreLines||[]).map((l,i)=>`<div class="sl-row"><span>${l.year} 年：${l.line}</span><button class="btn btn-ghost btn-sm" data-delsl="${c.id}" data-i="${i}">删除</button></div>`).join('')||'<div style="font-size:11px;color:var(--ink3)">暂无登记</div>';
    return `<div class="sl-comp"><b>${c.name}</b> <span class="tag">${compCat(c).cat==='project'?'项目类·不嵌入':c.program}</span>${lines}
      <div style="display:flex;gap:8px;margin-top:8px"><input placeholder="年份" class="sl-year" style="width:80px"><input placeholder="如 Honor Roll 25分 / 晋级 18分" class="sl-line"><button class="btn btn-primary btn-sm" data-addsl="${c.id}">添加</button></div></div>`;
  }).join('');
  openModal('往年分数线登记',`<div class="note-box" style="margin-bottom:12px">登记各赛事历年分数线，生成<b>月报</b>时会自动嵌入对应竞赛线供家长参考；项目类竞赛不嵌入。</div>${rows}`,[{t:'完成',cls:'btn-primary',fn:()=>{save();closeModal();}}]);
}

function openRuleEditor(ruleId){
  const r=state.ruleConfig.rules.find(x=>x.id===ruleId);
  openModal(r?'编辑判定条件':'新增判定条件',`<div class="grid g2">
    <div class="field"><label>类型</label><select id="reType"><option value="veto" ${r?.type==='veto'?'selected':''}>一票否决</option><option value="tag" ${r?.type==='tag'?'selected':''}>标签例外</option><option value="floor" ${r?.type==='floor'?'selected':''}>星级保底</option></select></div>
    <div class="field"><label>字段</label><select id="reField">${[['consecAbsent','连续缺课'],['attendance','出勤率'],['homework','作业率'],['tag','学生标签'],['channel','渠道']].map(([v,l])=>`<option value="${v}" ${r?.field===v?'selected':''}>${l}</option>`).join('')}</select></div>
    <div class="field"><label>比较</label><select id="reOp"><option value=">=" ${r?.op==='>='?'selected':''}>≥</option><option value=">" ${r?.op==='>'?'selected':''}>></option><option value="<=" ${r?.op==='<='?'selected':''}>≤</option><option value="<" ${r?.op==='<'?'selected':''}><</option><option value="has" ${r?.op==='has'?'selected':''}>包含</option></select></div>
    <div class="field"><label>阈值 / 值</label><input id="reVal" value="${r?.value??''}" placeholder="如 2 或 客诉风险"></div>
    <div class="field"><label>动作</label><select id="reAction"><option value="max" ${r?.action==='max'?'selected':''}>最高不超过</option><option value="min" ${r?.action==='min'?'selected':''}>至少保底</option></select></div>
    <div class="field"><label>星级</label><select id="reStar">${[1,2,3].map(n=>`<option ${r?.star===n?'selected':''}>${n}</option>`).join('')}</select></div></div>
    <div class="field"><label>依据说明</label><input id="reReason" value="${r?.reason||''}" placeholder="如 出勤率 <60% → 最高一星"></div>`,
  [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存',cls:'btn-primary',fn:()=>{
    const d={type:$('#reType').value,field:$('#reField').value,op:$('#reOp').value,value:$('#reVal').value.trim(),action:$('#reAction').value,star:+$('#reStar').value,reason:$('#reReason').value.trim()};
    if(!d.value||!d.reason){toast('请填写阈值与依据说明');return;}
    if(r)Object.assign(r,d);else state.ruleConfig.rules.push({id:'R'+Date.now(),enabled:true,...d});
    save(); refreshAllStars(); $('#content').innerHTML=renderStarRules(); bindPage(); toast('判定条件已保存，星级已重算');
  }}]);
}
function saveRuleConfig(){
  const rc=state.ruleConfig;
  const w={attendance:+$('#rw_attendance').value,homework:+$('#rw_homework').value,initiative:+$('#rw_initiative').value,parent:+$('#rw_parent').value};
  const sum=Object.values(w).reduce((a,b)=>a+b,0);
  if(sum!==100){ toast('四项权重之和需为 100%，当前 '+sum+'%'); return; }
  rc.weights=w;
  rc.thresholds={three:+$('#th_three').value,two:+$('#th_two').value};
  if(rc.thresholds.three<=rc.thresholds.two){ toast('三星分数线需高于二星分数线'); return; }
  $$('[data-opt]').forEach(el=>{ rc.optionScores[el.dataset.opt][el.dataset.k]=+el.value; });
  save(); refreshAllStars(); $('#content').innerHTML=renderStarRules(); bindPage(); toast('规则已保存，全部学生星级按新规则重算');
}

/* ============================================================
   NAVIGATION / EVENTS
   ============================================================ */
function navigate(page){
  currentPage=page;
  $$('#nav .nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  $('#pageTitle').textContent=PAGE_TITLES[page];
  const r={dashboard:renderDashboard,students:renderStudents,calendar:renderCalendar,rating:renderRating,reports:renderReports,
    events:renderEvents,hours:renderHoursPage,
    internal:()=>renderInternal('all'),qa:()=>renderInternal('qa'),performance:()=>renderInternal('performance'),
    ai:renderAI,integration:renderIntegration,rules:renderRules,starRules:renderStarRules};
  $('#content').innerHTML=(r[page]||renderDashboard)();
  $('#content').classList.toggle('dash-view',page==='dashboard');
  const openTasks=(state.competitions||[]).filter(c=>c.status==='on').reduce((n,c)=>n+c.tasks.length,0);
  if($('#navTaskCount'))$('#navTaskCount').textContent=openTasks;
  if($('#navStudentCount'))$('#navStudentCount').textContent=state.students.length;
  refreshNavBadges();
  $('#content').scrollTop=0;
  if(page==='students')renderStuRows();
  if(page==='rating'){renderAutoMetrics();renderScorePanel();}
  bindPage();
}
document.addEventListener('click',e=>{
  /* V11 赛事解读 / 任务发布 */
  const ev=e.target.closest('#eventViewTabs [data-eview]'); if(ev){eventView=ev.dataset.eview;$('#content').innerHTML=renderEvents();bindPage();return;}
  /* V15 备忘录：月份切换 / 点选某天 / 紧迫度筛选 */
  const mmo=e.target.closest('[data-memomonth]'); if(mmo){const v=mmo.dataset.memomonth;memoMonthOffset=v==='0'?0:memoMonthOffset+Number(v);$('#content').innerHTML=renderEvents();bindPage();return;}
  const mday=e.target.closest('[data-memoday]'); if(mday){const ds=mday.dataset.memoday;memoDay=memoDay===ds?'':ds;$('#content').innerHTML=renderEvents();bindPage();return;}
  const mft=e.target.closest('[data-memofilter]'); if(mft){memoFilter=mft.dataset.memofilter;memoDay='';$('#content').innerHTML=renderEvents();bindPage();return;}
  const bci=e.target.closest('#btnCompInfo'); if(bci){openCompInfo();return;}
  const bsn=e.target.closest('#btnSyncNodes'); if(bsn){openNodeSync();return;}
  const bdg=e.target.closest('#btnDataGaps'); if(bdg){openDataGaps();return;}
  const gf=e.target.closest('[data-gapfilter]'); if(gf){CS_GAP_FILTER=gf.dataset.gapfilter;openDataGaps();return;}
  const ga=e.target.closest('[data-gapadopt]'); if(ga){csAdoptCandidate(+ga.dataset.gapadopt,ga.dataset.gapdate);return;}
  const ge=e.target.closest('[data-gapedit],[data-gaprule]'); if(ge){
    if(ge.dataset.gapedit!=null)csGapEdit(+ge.dataset.gapedit); else csGapRule(ge.dataset.gaprule);
    return;}
  const csf=e.target.closest('#csFetch'); if(csf){csOnlineFetch();return;}
  const nrv=e.target.closest('[data-nodereview]'); if(nrv){csReviewNode(+nrv.dataset.nodereview);return;}
  const bast=e.target.closest('#btnAddScript'); if(bast){openScriptEditor(null);return;}
  const bastt=e.target.closest('#btnAddScriptType'); if(bastt){openScriptType();return;}
  const sct=e.target.closest('[data-scripttype]'); if(sct){scriptType=sct.dataset.scripttype;scriptQ='';$('#content').innerHTML=renderEvents();bindPage();return;}
  const ese=e.target.closest('[data-editscript]'); if(ese){openScriptEditor(ese.dataset.editscript);return;}
  const dse=e.target.closest('[data-delscript]'); if(dse){delScript(dse.dataset.delscript);return;}
  const psv=e.target.closest('[data-pubdone]'); if(psv){const [pid,sid]=psv.dataset.pubdone.split('|');setTaskStatus(pid,sid,'done');navigate(currentPage);toast('任务已完成');return;}
  const epb=e.target.closest('[data-editpub]'); if(epb){openPubEditor(epb.dataset.editpub);return;}
  const dpb=e.target.closest('[data-delpub]'); if(dpb){delPub(dpb.dataset.delpub);return;}
  const sbp=e.target.closest('#btnPublish'); if(sbp){publishTask();return;}
  /* V6 星级治理：评级通知 / 降星审批流 */
  const nfb=e.target.closest('#noticeFilter [data-nf]'); if(nfb){noticeFilter=nfb.dataset.nf;dmRerender();return;}
  const rb=e.target.closest('#starRole [data-role]'); if(rb){starRole=rb.dataset.role;dmRerender();return;}
  const nrd=e.target.closest('[data-rn-detail]'); if(nrd){openNoticeDetail(nrd.dataset.rnDetail);return;}
  const nrb=e.target.closest('[data-rn-basis]'); if(nrb){openNoticeDetail(nrb.dataset.rnBasis);return;}
  const nrr=e.target.closest('[data-rn-read]'); if(nrr){markNoticeRead(nrr.dataset.rnRead);return;}
  const dmp=e.target.closest('[data-dm-plan]'); if(dmp){openDmPlan(dmp.dataset.dmPlan);return;}
  const dmr=e.target.closest('[data-dm-review]'); if(dmr){openDmReview(dmr.dataset.dmReview);return;}
  const dmf=e.target.closest('[data-dm-feedback]'); if(dmf){openDmFeedback(dmf.dataset.dmFeedback);return;}
  const dmd=e.target.closest('[data-dm-decide]'); if(dmd){openDmDecide(dmd.dataset.dmDecide);return;}
  const dmv=e.target.closest('[data-dm-detail]'); if(dmv){openDmDetail(dmv.dataset.dmDetail);return;}
  /* V6 内部管理：质检 / 学管绩效 */
  const qav=e.target.closest('[data-qaview]'); if(qav){qaMgr=qav.dataset.qaview;const f=$('#qaMgrFilter');if(f)f.value=qaMgr;refreshQADetail();return;}
  const qax=e.target.closest('#btnExportQA'); if(qax){exportQA();return;}
  const pfx=e.target.closest('#btnExportPerf'); if(pfx){exportPerf();return;}
  /* V25 内部管理简化版：质检明细导出 / 下钻，课消排名导出 */
  const iqa=e.target.closest('#btnExportIMQA'); if(iqa){exportIMQA();return;}
  const icx=e.target.closest('#btnExportIMConsume'); if(icx){exportIMConsume();return;}
  const iqv=e.target.closest('[data-imqaview]'); if(iqv){openIMQADetail(iqv.dataset.imqaview);return;}
  const pfr=e.target.closest('[data-pfprog]'); if(pfr){openPerfRoster(pfr.dataset.pfprog,pfr.dataset.pfkind);return;}
  /* V5.2 课消：班课一键批量更新 + V8 点名模式 */
  const sab=e.target.closest('[data-sa-bulk]'); if(sab){rollOpenKey='';openBulkConsume();return;}
  const rtg=e.target.closest('[data-roll-toggle]'); if(rtg){toggleRollClass(rtg.dataset.rollToggle);return;}
  const rpk=e.target.closest('[data-roll-pick]'); if(rpk){pickRollMode(rpk.dataset.rollPick,rpk.dataset.rollStu,rpk.dataset.rollMode,rpk);return;}
  const rt=e.target.closest('[data-roll-teacher]'); if(rt){pickRollTeacher(rt.dataset.rollTeacher,rt.dataset.rollTname,rt);return;}
  const rsv=e.target.closest('[data-roll-save]'); if(rsv){saveRollClass(rsv.dataset.rollSave);return;}
  const bmode=e.target.closest('[data-bulk-mode]'); if(bmode){bulkConsume(bmode.dataset.bulkKey,bmode.dataset.bulkMode);return;}
  const ball=e.target.closest('[data-bulk-all]'); if(ball){bulkConsumeAll(ball.dataset.bulkAll);return;}
  /* V7 课时统计：维度切换 / 双导出（全部 / 当前筛选） */
  /* 课时统计：ClassIn 风格日期范围选择器 */
  if(e.target.closest('#btnHoursRange')){e.stopPropagation();const pop=$('#hoursPicker');if(pop&&pop.style.display==='block')hrsPickerClose();else hrsPickerOpen();return;}
  const hnav=e.target.closest('[data-hrs-nav]'); if(hnav){hrsMonthShift(+hnav.dataset.hrsNav);return;}
  const hday=e.target.closest('[data-hrs-day]'); if(hday){hrsPickDay(hday.dataset.hrsDay);return;}
  const hq=e.target.closest('[data-hrs-quick]'); if(hq){const pop=$('#hoursPicker');if(pop&&pop._quickFns){pop._quickFns[+hq.dataset.hrsQuick]();hrsDraftFrom=hoursFrom;hrsDraftTo=hoursTo;hrsPickingStart=true;hrsPickerRender();}return;}
  if(e.target.closest('[data-hrs-done]')){hrsApplyDraft();return;}
  if(!e.target.closest('.hrs-picker-pop')&&!e.target.closest('#btnHoursRange'))hrsPickerClose();
  const hdb=e.target.closest('[data-hrs-detail]'); if(hdb){openHoursDetailModal(hdb.dataset.hrsDetail);return;}
  const hd=e.target.closest('[data-hdim]'); if(hd){hoursDim=hd.dataset.hdim;refreshHoursPanel();return;}
  const heh=e.target.closest('#btnExportHours'); if(heh){exportHours('filtered');return;}
  const heha=e.target.closest('#btnExportHoursAll'); if(heha){exportHours('all');return;}
  /* V5.1 近期任务：聚合名单与标记完成 */
  const va=e.target.closest('[data-viewagg]'); if(va){openAggregateNames(va.dataset.viewagg);return;}
  const ag=e.target.closest('[data-aggdone]'); if(ag){
    const [tid,sid]=ag.dataset.aggdone.split('|'); setTaskStatus(tid,sid,'done');
    $('#content').innerHTML=renderEvents();bindPage();openAggregateNames(ag.dataset.aggkind);toast('已标记完成');
    return;}
  const em=e.target.closest('[data-exportmgr]'); if(em){exportManagerRoster(em.dataset.exportmgr);return;}
  const fet=e.target.closest('[data-editfollow]'); if(fet){openFollowEditor(undefined,fet.dataset.editfollow);return;}
  const fd=e.target.closest('[data-fudone]'); if(fd){
    const f=(state.followUps||[]).find(x=>x.id===fd.dataset.fudone);
    if(f){f.done=true;logFollowToComm(f);save();navigate(currentPage);toast('任务已完成，已写入沟通记录');}
    return;}
  const std=e.target.closest('[data-satask-done]'); if(std){
    const [kind,id,sid]=std.dataset.sataskDone.split('|');
    if(kind==='follow'){const f=(state.followUps||[]).find(x=>x.id===id);if(f){f.done=true;logFollowToComm(f);save();}}
    else setTaskStatus(id,sid,'done');
    rerenderSATab();toast('已标记完成');return;}
  const scm=e.target.closest('[data-sacalmonth]'); if(scm){const v=scm.dataset.sacalmonth;saCalMonthOffset=v==='0'?0:saCalMonthOffset+Number(v);rerenderSATab();return;}
  const sex=e.target.closest('[data-saexportcal]'); if(sex){exportStudentScheduleXlsx();return;}
  const st=e.target.closest('[data-satab]'); if(st){if(saTab!==st.dataset.satab)saSub='records';saTab=st.dataset.satab;rerenderSATab();return;}
  const ss=e.target.closest('[data-sasub]'); if(ss){saSub=ss.dataset.sasub;rerenderSATab();return;}
  const rr=e.target.closest('#btnRecalcRank'); if(rr){
    let n=0;
    (state.students||[]).forEach(st=>(st.scores||[]).forEach(r=>{const rk=calcScoreRank(st,r);if(rk&&r.rank!==rk){r.rank=rk;n++;}}));
    save();rerenderSATab();toast(n?'排名已按同类型/项目/科目重算 '+n+' 条':'排名已是最新');
    return;
  }
  const hww=e.target.closest('[data-hw-wrong]'); if(hww){
    const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
    const f=(s.homeworkFiles||[])[+hww.dataset.hwWrong]; if(!f)return;
    openWrongWorkbench(s); WR_WB.fromHomework=true;
    const cached=saFileCache.get(f.url);
    if(cached)wrIngest([cached],false);
    return;
  }
  const san=e.target.closest('[data-sa-new]'); if(san){saOpenEditor(san.dataset.saNew,null);return;}
  const sae=e.target.closest('[data-sa-edit]'); if(sae){const [k,i]=sae.dataset.saEdit.split('|');saOpenEditor(k,i);return;}
  const sad=e.target.closest('[data-sa-del]'); if(sad){const [k,i]=sad.dataset.saDel.split('|');saDeleteRec(k,i);return;}
  const satg=e.target.closest('[data-sa-tag]'); if(satg){
    const s=state.students.find(x=>x.id===saStudentId);
    const v=prompt('输入要添加的标签（如：VIP、客诉风险）','');
    if(v&&v.trim()){s.tags=s.tags||[];if(!s.tags.includes(v.trim()))s.tags.push(v.trim());save();openStudent(s.id);toast('标签已添加');}
    return;}
  const safd=e.target.closest('[data-sa-field]'); if(safd){
    const s=state.students.find(x=>x.id===saStudentId), f=safd.dataset.saField;
    if(f==='serviceStatus'){openServiceStatusEditor(s);return;}
    const labels={seller:'销售',channel:'渠道',nextHomework:'下次课作业',mentor:'导师'};
    const v=prompt('修改'+labels[f],s[f]||'');
    if(v!=null){s[f]=v.trim();save();openStudent(s.id);toast('已保存');}
    return;}
  const csa=e.target.closest('[data-sa-absent]'); if(csa){toggleCsAbsent(csa.dataset.saAbsent);return;}
  const sacf=e.target.closest('[data-sa-confirm]'); if(sacf){saConfirmConsume(sacf.dataset.saConfirm);return;}
  const nav=e.target.closest('#nav .nav-item'); if(nav){navigate(nav.dataset.page);return;}
  const md=e.target.closest('[data-module]'); if(md){eventModule=md.dataset.module;$('#content').innerHTML=renderEvents();bindPage();return;}
  const ep=e.target.closest('[data-editpromo]'); if(ep){openPromoEditor(ep.dataset.editpromo);return;}
  const dp=e.target.closest('[data-delpromo]'); if(dp){delPromo(dp.dataset.delpromo);return;}
  const pg=e.target.closest('[data-goto]'); if(pg){navigate(pg.dataset.goto);return;}
  /* V23 课表月历：切月 / 点选某天 / 清除筛选 / 重置 / 直达学生档案课表 */
  const cmo=e.target.closest('[data-calmonth]'); if(cmo){const v=cmo.dataset.calmonth;calMonthOffset=v==='0'?0:calMonthOffset+Number(v);calDay='';$('#content').innerHTML=renderCalendar();bindPage();return;}
  const cdy=e.target.closest('[data-calday]'); if(cdy){const d=cdy.dataset.calday;calDay=calDay===d?'':d;$('#content').innerHTML=renderCalendar();bindPage();return;}
  const cfb=e.target.closest('[data-calfb]'); if(cfb){markLessonFeedback(cfb.dataset.calfb);return;}
  const ccl=e.target.closest('[data-calclear]'); if(ccl){calDay='';$('#content').innerHTML=renderCalendar();bindPage();return;}
  const crs=e.target.closest('[data-calreset]'); if(crs){calQ='';calStudent='all';calOnlyPending=false;calMonthOffset=0;calDay='';$('#content').innerHTML=renderCalendar();bindPage();return;}
  const ccg=e.target.closest('[data-calclass]'); if(ccg){calQ=ccg.dataset.calclass;$('#content').innerHTML=renderCalendar();bindPage();const el=$('#calSearch');if(el)el.focus();return;}
  const cst=e.target.closest('[data-calstu]'); if(cst){openStudent(cst.dataset.calstu);saTab='schedule';saSub='records';rerenderSATab();return;}
  const pill=e.target.closest('.st-pill[data-task][data-stu]'); if(pill){
    const seq=['todo','doing','done','todo'],cur=taskStatus(pill.dataset.task,pill.dataset.stu);
    setTaskStatus(pill.dataset.task,pill.dataset.stu,seq[seq.indexOf(cur)+1]||'todo');
    $('#content').innerHTML=renderEvents();bindPage();return;}
  const cyc=e.target.closest('[data-cycle]'); if(cyc){
    const seq=['todo','doing','done','todo'],cur=taskStatus(cyc.dataset.cycle,cyc.dataset.sid);
    setTaskStatus(cyc.dataset.cycle,cyc.dataset.sid,seq[seq.indexOf(cur)+1]||'todo');
    $$('[data-listbody] .list-row').length; closeModal(); openTaskStudents(cyc.dataset.cycle,'',''); return;}
  const vt=e.target.closest('[data-viewtaskstu]'); if(vt){openTaskStudents(vt.dataset.viewtaskstu,vt.dataset.viewcomp,vt.dataset.viewtitle);return;}
  const rc=e.target.closest('[data-renamecomp]'); if(rc){renameComp(rc.dataset.renamecomp);return;}
  const tc=e.target.closest('[data-togglecomp]'); if(tc){toggleComp(tc.dataset.togglecomp);return;}
  const dc=e.target.closest('[data-delcomp]'); if(dc){delComp(dc.dataset.delcomp);return;}
  const co=e.target.closest('[data-comp]'); if(co){activeComp=co.dataset.comp;$('#content').innerHTML=renderEvents();bindPage();return;}
  const et=e.target.closest('[data-edittask]'); if(et){openTaskEditor(et.dataset.edittask);return;}
  const dt=e.target.closest('[data-deltask]'); if(dt){delTask(dt.dataset.deltask);return;}
  const ne=e.target.closest('[data-nodeedit]'); if(ne){openNodeEditor(+ne.dataset.nodeedit);return;}
  const nd=e.target.closest('[data-nodedel]'); if(nd){delNode(+nd.dataset.nodedel);return;}
  const os=e.target.closest('[data-openstar]'); if(os){openStarGroup(os.dataset.openstar);return;}
  const sa=e.target.closest('[data-showall]'); if(sa){
    const kind=sa.dataset.showall;
    if(kind==='students')openAllStudents(state.students.filter(s=>dashCat==='all'||catOf(s)===dashCat).filter(s=>!dashQ||(s.name+s.program+s.manager).toLowerCase().includes(dashQ.toLowerCase())));
    if(kind==='reminders')openAllReminders(buildDashboardReminders(state.students.filter(s=>dashCat==='all'||catOf(s)===dashCat)));
    if(kind==='evreminders')openAllReminders(buildEvReminders(FOLLOW_MODULE_META[eventModule]?eventModule:'basic').map(x=>({...x,kind:x.type,title:x.title})));
    if(kind==='recenttasks'){
      const tasks=allModuleTasks();
      const plain=tasks.filter(t=>(taskRange>=9999||daysUntil(t.due)<=taskRange)&&!isFollowTask(t)).sort((a,b)=>daysUntil(a.due)-daysUntil(b.due));
      openAllRecent([...followAggregates(tasks,taskRange),...plain]);
    }
    return;}
  const of=e.target.closest('[data-openfiles]'); if(of){openFiles(of.dataset.openfiles);return;}
  const er=e.target.closest('[data-editrule]'); if(er){openRuleEditor(er.dataset.editrule);return;}
  const dr=e.target.closest('[data-delrule]'); if(dr){
    state.ruleConfig.rules=state.ruleConfig.rules.filter(r=>r.id!==dr.dataset.delrule);save();refreshAllStars();
    $('#content').innerHTML=renderStarRules();bindPage();toast('判定条件已删除，星级已重算');return;}
  const db=e.target.closest('[data-delband]'); if(db){
    state.ruleConfig.bands[db.dataset.delband]=state.ruleConfig.bands[db.dataset.delband].filter((_,i)=>i!==+db.dataset.i);
    save();refreshAllStars();$('#content').innerHTML=renderStarRules();bindPage();return;}
  const ab=e.target.closest('[data-addband2]'); if(ab){
    const k=ab.dataset.addband2,min=+$('#nb_'+k+'_min').value,score=+$('#nb_'+k+'_score').value;
    if(isNaN(min)||isNaN(score)){toast('请填写分数下限与得分');return;}
    state.ruleConfig.bands[k].push([min,score]);save();refreshAllStars();$('#content').innerHTML=renderStarRules();bindPage();return;}
  const ab2=e.target.closest('[data-addband]'); if(ab2){const inp=$('#nb_'+ab2.dataset.addband+'_min');if(inp)inp.focus();return;}
  const eo=e.target.closest('[data-delopt]'); if(eo){delete state.ruleConfig.optionScores[eo.dataset.delopt][eo.dataset.k];save();$('#content').innerHTML=renderStarRules();bindPage();return;}
  const ao=e.target.closest('[data-addopt2]'); if(ao){const k=ao.dataset.addopt2,v=$('#no_'+k).value.trim();if(!v){toast('请输入选项名称');return;}state.ruleConfig.optionScores[k][v]=60;save();$('#content').innerHTML=renderStarRules();bindPage();return;}
  const ax=e.target.closest('[data-addopt]'); if(ax){const inp=$('#no_'+ax.dataset.addopt);if(inp)inp.focus();return;}
  const asl=e.target.closest('[data-addsl]'); if(asl){
    const c=compById(asl.dataset.addsl);const yr=$('#modal .sl-comp:has([data-addsl="'+asl.dataset.addsl+'"]) .sl-year')?.value?.trim();
    const box=asl.closest('.sl-comp');const y=box.querySelector('.sl-year').value.trim(),l=box.querySelector('.sl-line').value.trim();
    if(!y||!l){toast('请填写年份与分数线');return;}
    c.scoreLines.push({year:y,line:l});c.scoreLines.sort((a,b)=>b.year.localeCompare(a.year));save();closeModal();openScoreLineEditor();toast('分数线已登记');return;}
  const dsl=e.target.closest('[data-delsl]'); if(dsl){const c=compById(dsl.dataset.delsl);c.scoreLines.splice(+dsl.dataset.i,1);save();closeModal();openScoreLineEditor();return;}
  /* V20：指标单元格 → 打开该学生档案并切到对应面板 */
  const jt=e.target.closest('[data-jump]'); if(jt){
    const sid=jt.dataset.jumpStu, tab=jt.dataset.jump;
    if(sid&&tab){openStudent(sid);saTab=tab;saSub='records';rerenderSATab();}
    return;}
  /* V20：近期任务 → 全平台任务清单（备忘录视图） */
  const gm=e.target.closest('[data-goto-memo]'); if(gm){eventView='memo';$('#content').innerHTML=renderEvents();bindPage();return;}
  /* V20：未完成名单状态切换（报名跟进三选项） */
  const es=e.target.closest('[data-editstatus]'); if(es){
    const [tid,sid,kind,back,compId]=es.dataset.editstatus.split('|');
    openTaskStatusEditor(tid,sid,kind,back,compId);return;}
  const tso=e.target.closest('.ts-opt'); if(tso){
    const inp=tso.querySelector('input[name=tsMode]'); if(inp)inp.checked=true;
    $$('.ts-opt').forEach(x=>x.classList.toggle('sel',x===tso));
    const v=inp?inp.value:'', fm=$('#tsMethod'), fn=$('#tsNote');
    if(fm)fm.style.display=v==='signup_done'?'block':'none';
    if(fn)fn.style.display=v==='no_signup'?'block':'none';
    return;}
  const stu=e.target.closest('tr[data-stu], .list-row[data-stu], .node-row[data-stu], .remind-main[data-stu]'); if(stu){openStudent(stu.dataset.stu);return;}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='qaSearch'){qaQ=t.value;refreshQADetail();return;}
  if(t.id==='hoursQ'){hoursQ=t.value;refreshHoursTables();return;}
  if(t.id==='dashSearch'){dashQ=t.value;refreshDash();return;}
  if(t.id==='remSearch'){remQ=t.value;refreshDash();return;}
  if(t.id==='calSearch'){calQ=t.value;$('#content').innerHTML=renderCalendar();bindPage();const el=$('#calSearch');if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length);}catch(_){}}return;}
  if(t.id==='ratingSearch'){filterRatingStudents(t.value);return;}
  if(t.id==='reportSearch'){filterReportStudents(t.value);return;}
  if(t.id==='compSearch'){compQ=t.value;$('#content').innerHTML=renderEvents();bindPage();$('#compSearch').focus();return;}
  if(t.id==='evRemSearch'){evRemQ=t.value;$('#content').innerHTML=renderEvents();bindPage();$('#evRemSearch').focus();return;}
  if(t.id==='scriptSearch'){scriptQ=t.value;$('#content').innerHTML=renderEvents();bindPage();$('#scriptSearch').focus();return;}
  if(t.hasAttribute?.('data-listsearch')){
    const q=t.value.trim().toLowerCase(), body=t.closest('.modal-body');
    $$('[data-list-row]',body).forEach(r=>{r.style.display=!q||(r.dataset.search||'').includes(q)?'':'none';});
    $$('.school-group',body).forEach(g=>{ g.style.display=$$('[data-list-row]',g).some(r=>r.style.display!=='none')?'':'none'; });
  }
});
/* V26：学生档案通用文件接收（选择 / 拖拽 / 粘贴共用），回填名称/类型/链接 */
/* 内存缓存本次上传的 File，供「作业记录 → 识别错题」复用，避免二次选择附件 */
const saFileCache=new Map();
/* V37：证书保存时把小文件读成 data URL 随档案落盘（避免临时 blob 地址刷新即失效）；
   超过阈值的文件只登记名称，与系统「较大文件仅登记名称」口径一致 */
function readSADataUrl(f){
  return new Promise(res=>{
    if(!f||!window.FileReader||f.size>200*1024){res('');return;}
    const rd=new FileReader();
    rd.onload=()=>res(String(rd.result||''));
    rd.onerror=()=>res('');
    rd.readAsDataURL(f);
  });
}
function acceptSAFile(f){
  if(!f)return;
  const isCert=$('#saUploadDrop')?.dataset.cert==='1';
  saFileCache.set('pending',f);
  const nameEl=$('[data-saf="name"]'), kindEl=$('[data-saf="kind"]'), urlEl=$('[data-saf="url"]');
  const hint=$('#saUploadHint');
  if(isCert){
    /* V37：项目结果证书 —— 不回填竞赛名称/结果类型，保存时再读取并自动写入「附件」 */
    saFileCache.set('local://'+(f.name||'cert'),f);
  }else{
    if(nameEl&&!nameEl.value)nameEl.value=f.name||('粘贴文件_'+Date.now());
    if(kindEl){
      const t=String(f.type||'');
      kindEl.value=/^image\//.test(t)?(/图片/.test(kindEl.options[1]?.text||'')?'图片':'image'):(/文档/.test(kindEl.options[0]?.text||'')?'文档':'doc');
    }
    if(urlEl){
      const isImg=/^image\//.test(f.type||'');
      if(isImg&&f.size<=200*1024&&window.FileReader){
        const rd=new FileReader();rd.onload=()=>{urlEl.value=String(rd.result||'');};rd.readAsDataURL(f);
      }else urlEl.value='local://'+(f.name||'file');
    }
  }
  if(hint)hint.innerHTML='<span class="sa-file-ready">✓ 已就绪：'+saEsc(f.name||'粘贴文件')+'（'+Math.round((f.size||0)/1024)+' KB）· 可直接保存</span>';
}
/* V5 附件 / 作业：选择本地文件后自动回填名称、类型与链接 */
document.addEventListener('change',e=>{
  const fi=e.target;
  if(fi.id==='hoursCompFilter'){hoursComp=fi.value;refreshHoursPanel();return;}
  /* V26e：课时时间维度输入（只刷表格，避免重建输入框导致焦点丢失） */
  /* V6 内部管理：学管筛选 */
  if(fi.id==='qaMgrFilter'){qaMgr=fi.value;refreshQADetail();return;}
  if(fi.id==='perfMgrFilter'){perfMgr=fi.value;refreshPerfSection();return;}
  if(fi.id!=='saUploadFile')return;
  const f=fi.files&&fi.files[0]; if(f)acceptSAFile(f);
});
/* V26：档案弹窗拖拽 + Ctrl+V 粘贴上传（仅当焦点在档案弹窗内、目标不是输入框时接管） */
document.addEventListener('paste',e=>{
  if(!$('.modal')||!$('#saUploadDrop'))return;
  const items=e.clipboardData?.items||[];
  for(const it of items){
    if(it.kind==='file'){const f=it.getAsFile();if(f){e.preventDefault();acceptSAFile(f);return;}}
  }
});
document.addEventListener('dragover',e=>{const dz=$('#saUploadDrop');if(dz){e.preventDefault();dz.classList.add('dragover');}});
document.addEventListener('dragleave',e=>{const dz=$('#saUploadDrop');if(dz&&!dz.contains(e.relatedTarget))dz.classList.remove('dragover');});
document.addEventListener('drop',e=>{
  const dz=$('#saUploadDrop'); if(!dz)return;
  e.preventDefault(); dz.classList.remove('dragover');
  const f=e.dataTransfer?.files?.[0]; if(f)acceptSAFile(f);
});
function bindPage(){
  $$('#periodSwitch .pbtn').forEach(b=>b.onclick=()=>{
    period=b.dataset.period;$$('#periodSwitch .pbtn').forEach(x=>x.classList.toggle('active',x===b));
    if(currentPage==='reports'){const el=$('#cfgPeriod');if(el)el.value=periodLabel();}
  });
  if(currentPage==='dashboard'){
    const gqa=$('#btnGlobalQA'); if(gqa)gqa.onclick=openGlobalQA;
    $$('#dashCats button').forEach(b=>b.onclick=()=>{dashCat=b.dataset.cat;$('#content').innerHTML=renderDashboard();bindPage();});
    $$('#remRanges button').forEach(b=>b.onclick=()=>{remRange=+b.dataset.range;$('#content').innerHTML=renderDashboard();bindPage();});
    $$('#dashNodeRanges button').forEach(b=>b.onclick=()=>{dashNodeRange=+b.dataset.noderange;$('#content').innerHTML=renderDashboard();bindPage();});
  }
  if(currentPage==='calendar'){
    const cs=$('#calStudent'); if(cs)cs.onchange=e=>{calStudent=e.target.value;$('#content').innerHTML=renderCalendar();bindPage();};
    const cp=$('#calOnlyPending'); if(cp)cp.onchange=e=>{calOnlyPending=e.target.checked;$('#content').innerHTML=renderCalendar();bindPage();};
  }
  if(currentPage==='students'){
    $('#stuSearch').oninput=renderStuRows;
    $$('#starFilter button').forEach(b=>b.onclick=()=>{$$('#starFilter button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderStuRows();});
    $$('#statusFilter button').forEach(b=>b.onclick=()=>{$$('#statusFilter button').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderStuRows();});
  }
  if(currentPage==='rating'){
    /* V7：前两个模块已隐藏，评定对象下拉不再存在 */
    const rs=$('#ratingStudent');
    if(rs)rs.onchange=e=>{if(!e.target.value)return;ratingTarget=e.target.value;$('#content').innerHTML=renderRating();bindPage();};
  }
  if(currentPage==='starRules'){
    $('#btnSaveRules').onclick=saveRuleConfig;
    $('#btnAddRule').onclick=()=>openRuleEditor(null);
    $$('[data-ruleenable]').forEach(cb=>cb.onchange=()=>{
      const r=state.ruleConfig.rules.find(x=>x.id===cb.dataset.ruleenable);r.enabled=cb.checked;save();refreshAllStars();toast('条件状态已更新，星级已重算');
    });
  }
  if(currentPage==='reports'){
    const ct=$('#cfgType');
    if(ct)ct.onchange=()=>{const el=$('#cfgPeriod');if(el)el.value=periodLabel(ct.value);};
    $$('.switch').forEach(sw=>sw.onclick=()=>{sw.classList.toggle('on');cfg[sw.dataset.cfg]=sw.classList.contains('on');});
    $('#btnGenReport').onclick=()=>{
      const s=state.students.find(x=>x.id===$('#cfgStudent').value);
      $('#paperWrap').innerHTML=buildReport(s,$('#cfgType').value);
    };
    $('#btnPrint').onclick=printReport;$('#btnWord').onclick=exportWord;$('#btnCopyMd').onclick=copyMarkdown;
  }
  if(currentPage==='events'){
    const bc=$('#btnAddComp');if(bc)bc.onclick=openCompEditor;
    const bt=$('#btnAddTask');if(bt)bt.onclick=()=>openTaskEditor(null);
    const bn=$('#btnAddNode');if(bn)bn.onclick=openNodeEditor;
    const bf=$('#btnAddFollow');if(bf)bf.onclick=()=>openFollowEditor(FOLLOW_MODULE_META[eventModule]?eventModule:'basic');
    const bct=$('#btnCreateTodo');if(bct)bct.onclick=()=>openFollowEditor('race');
    const bct2=$('#btnCreateTodo2');if(bct2)bct2.onclick=()=>openFollowEditor('race');
    const bs=$('#btnScoreLine');if(bs)bs.onclick=openScoreLineEditor;
    const bp=$('#btnAddPromo');if(bp)bp.onclick=()=>openPromoEditor(null);
    const be=$('#btnExportUnfinished');if(be)be.onclick=()=>exportUnfinished($('#exportTaskSelect')?.value||'');
    /* 任务发布：范围切换实时更新提示 */
    $$('input[name="pubScope"]').forEach(r=>r.onchange=refreshPubScope);
    const pp=$('#pubProgram');if(pp)pp.onchange=refreshPubScope;
    const pc=$('#pubClass');if(pc)pc.onchange=refreshPubScope;
    $$('#pubStudents input').forEach(cb=>cb.onchange=refreshPubScope);
    $$('input[name="pubStar"]').forEach(cb=>cb.onchange=refreshPubScope);
    refreshPubScope();
    $$('#compFilters button').forEach(b=>b.onclick=()=>{compFilter=b.dataset.cf;$('#content').innerHTML=renderEvents();bindPage();});
    $$('#btnCompReset').forEach(b=>b.onclick=()=>{compBiz='all';compL2='all';compFilter='all';compQ='';$('#content').innerHTML=renderEvents();bindPage();});
    $$('#compBizSel').forEach(s=>s.onchange=()=>{compBiz=s.value;compL2='all';$('#content').innerHTML=renderEvents();bindPage();});
    $$('#compL2Sel').forEach(s=>s.onchange=()=>{compL2=s.value;$('#content').innerHTML=renderEvents();bindPage();});
    $$('#evRemRanges button').forEach(b=>b.onclick=()=>{evRange=+b.dataset.evrange;$('#content').innerHTML=renderEvents();bindPage();});
    $$('#taskRanges button').forEach(b=>b.onclick=()=>{taskRange=+b.dataset.taskrange;$('#content').innerHTML=renderEvents();bindPage();});
  }
  if(currentPage==='ai'){
    $('#btnAIGen').onclick=()=>{
      const s=state.students.find(x=>x.id===$('#aiStudent').value),scene=$('#aiScene').value,out=$('#aiOut');
      const text=scene==='narrative'?aiNarrative(s,'week'):scene==='gap'?aiGap(s):aiParentTalk(s);
      out.classList.add('typing');out.textContent='';let i=0;
      const timer=setInterval(()=>{out.textContent=text.slice(0,++i);if(i>=text.length){clearInterval(timer);out.classList.remove('typing');}},12);
    };
    $('#btnAICopy').onclick=()=>copyText($('#aiOut').textContent);
  }
}
/* ---------- 学生档案：教务式分区面板（信息头 + 12 标签 + 各面板录入） ---------- */
const SA_TABS=[
  ['classes','就读班级'],['schedule','课表'],['tasks','任务清单'],['homework','作业记录'],['wrong','错题本'],['consume','课消明细'],
  ['comm','沟通记录'],['scores','成绩管理'],['files','附件'],['dynamic','学员动态'],
  ['trial','试听记录'],['goods','物品'],['payment','交费记录']
];
let saStudentId=null, saTab='scores', saSub='records', saCalMonthOffset=0;
function saEsc(v){ return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
/* V25：示例课按「班级」错开到周一~周五，避免全部挤在同几天（原来每天 20 节）。
   同一个班共用同一个上课日（classIdx 决定星期几），这样班课才能合并成一条、显示班名；
   每班 4 节跨 4 周、每周一节，约 12 个班分到 5 个工作日 → 每天约 2~3 节课。 */
function saDefaultSchedule(s,classIdx){
  classIdx=Number(classIdx)||0;
  const times=['19:00-20:30','19:00-20:30','18:30-20:00','19:00-20:30'];
  const week=['周日','周一','周二','周三','周四','周五','周六'];
  const dow=1+(classIdx%5);                  // 周一~周五，按班级序号轮换
  const now=new Date(); now.setHours(0,0,0,0);
  const anchor=new Date(now); anchor.setDate(now.getDate()-now.getDay()+dow); // 本周该工作日
  return Array.from({length:4},(_,i)=>{
    const dt=new Date(anchor); dt.setDate(anchor.getDate()+(i-2)*7);          // 上上周~下周
    const ds=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
    return {id:'SC-'+s.id+'-'+i,date:ds,time:times[i],week:week[dt.getDay()],
      name:s.className+' · 第 '+(i+1)+' 次课',
      teacher:s.mentor||s.manager,status:i<2?'已完成':'待上课'};
  });
}
function saEmpty(title,sub){
  return `<div class="sa-empty">${ICON.box(44)}<div class="sa-empty-t">${title}</div><div class="sa-empty-s">${sub||'暂无记录，点击右上角「新增」录入'}</div></div>`;
}
function saAddBtn(kind,label){
  return `<button class="sa-add" data-sa-new="${kind}">${ICON.plus(14)} ${label||'新增'}</button>`;
}
function saRowBtns(kind,id){
  return `<span class="sa-rowbtns"><button data-sa-edit="${kind}|${id}" title="编辑">${ICON.edit()}</button><button data-sa-del="${kind}|${id}" title="删除">${ICON.trash()}</button></span>`;
}
function studentArchiveHTML(s){
  const cp=courseProgress(s), cat=catOf(s);
  const tags=(s.tags||[]).map(t=>`<span class="sa-tag ${t==='客诉风险'?'danger':'warm'}">${saEsc(t)}</span>`).join('');
  const starName=['待定档','一星学员','二星学员','三星学员'][s.star]||'待定档';
  return `
  <div class="sa-profile">
    <div class="sa-profile-top">
      <div class="sa-avatar">${saEsc(s.name[0])}</div>
      <div class="sa-identity">
        <div class="sa-name-row"><span class="sa-name">${saEsc(s.name)}</span><span class="sa-status">${saEsc(s.serviceStatus||'服务中')}</span><span class="sa-star">${starName} ${starBadge(s.star)}</span></div>
        <div class="sa-tagline"><span class="sa-taglabel">标签</span><button class="sa-addtag" data-sa-tag>＋ 添加标签</button>${tags}</div>
        <div class="sa-fields">
          <div><span>学号</span><b>${saEsc(s.sid)}</b></div>
          <div><span>手机号码</span><b>${saEsc(s.phone)}</b></div>
          <div><span>学管师</span><b>${saEsc(s.manager)}</b></div>
          <div><span>销售</span><b>${saEsc(s.seller)}</b></div>
          <div><span>渠道</span><b>${saEsc(s.channel)}</b></div>
          <div><span>就读学校</span><b>${saEsc(s.school)}</b></div>
          <div><span>学员类别</span><b>${CAT_LABEL[cat]}</b></div>
          <div><span>辅导科目</span><b>${saEsc((s.subjects||[]).join(' / '))}</b></div>
          <div><span>导师</span><b>${saEsc(s.mentor||'—')}</b></div>
          <div><span>考期</span><b>${fmtFullDate(s.examDate)}</b></div>
          <div><span>服务状态</span><b><span class="tag ${STATUS_TONE[s.serviceStatus]||'soft'}">${s.serviceStatus||'服务中'}</span></b></div>
          <div><span>开课通知</span><b>${fmtFullDate(s.startNotice)}</b></div>
        </div>
      </div>
      <div class="sa-actions"><button class="sa-btn" data-sa-field="seller">修改销售</button><button class="sa-btn" data-sa-field="channel">修改渠道</button><button class="sa-btn" data-sa-field="mentor">修改导师</button><button class="sa-btn" data-sa-field="serviceStatus">修改服务状态</button><button class="sa-btn" data-sa-field="nextHomework">下次课作业</button></div>
    </div>
  </div>
  <div class="sa-tabs" id="saTabs">${SA_TABS.map(([k,lb])=>`<button data-satab="${k}" class="${saTab===k?'active':''}">${lb}</button>`).join('')}</div>
  <div class="sa-content" id="saContent">${studentTabContent(s)}</div>`;
}

function studentTabContent(s){
  if(!s)return '';
  switch(saTab){
    case 'classes': return saClasses(s);
    case 'schedule': return saSchedule(s);
    case 'homework': return saHomework(s);
    case 'wrong': return saWrongs(s);
    case 'consume': return saConsume(s);
    case 'comm': return saComm(s);
    case 'scores': return saScores(s);
    case 'goods': return saSimpleTable(s,'goods','物品',['name','qty','date','note'],['物品','数量','登记日期','备注']);
    case 'payment': return saSimpleTable(s,'payment','交费记录',['date','amount','item','method','note'],['交费日期','金额','项目','方式','备注']);
    case 'files': return saFiles(s);
    case 'dynamic': return saDynamic(s);
    case 'tasks': return saStudentTasks(s);
    case 'trial': return saSimpleTable(s,'trial','试听记录',['date','subject','teacher','result','note'],['试听日期','科目','老师','结果','备注']);
    default: return saEmpty(SA_TABS.find(t=>t[0]===saTab)?.[1]+'暂无记录');
  }
}
/* V9 学生任务清单：汇总该学生全部任务（9 类标准任务 + 赛事 / 动态 / 促签配置任务） */
function studentTaskItems(s){
  const out=[];
  (state.followUps||[]).filter(f=>f.sid===s.id).forEach(f=>{
    out.push({module:FOLLOW_MODULE[f.type]||'basic',type:f.type,title:f.title||f.type,
      note:f.note||FOLLOW_NOTE[f.type]||'',due:f.date,done:!!f.done,kind:'follow',id:f.id,comp:compById(f.compId)?.name||''});
  });
  allModuleTasks().filter(t=>!isFollowTask(t)&&(t.assign||[]).some(a=>a.id===s.id)).forEach(t=>{
    const st=taskStatus(t.id,s.id);
    out.push({module:t.module,type:'配置任务',title:t.title,note:t.desc||'',due:t.due,done:st==='done',
      kind:'module',id:t.id,comp:t.comp?.name||''});
  });
  return out.sort((a,b)=>daysUntil(a.due)-daysUntil(b.due));
}
function saStudentTasks(s){
  const all=studentTaskItems(s), pending=all.filter(x=>!x.done), done=all.length-pending.length;
  const overdue=pending.filter(x=>isPast(x.due)).length;
  const rows=pending.map(x=>{
    const du=daysUntil(x.due), od=du<0;
    const typeTag=x.kind==='follow'?followTypeTag(x.type):`<span class="stk-ktag">配置任务</span>`;
    const titleHtml=x.kind==='follow'?'':saEsc(x.title);
    return `<div class="stk-row ${od?'od':''}">
      <span class="stk-mod m-${x.module}">${saEsc(lbOfModule(x.module))}</span>
      <div class="stk-main"><div class="stk-t">${typeTag}${titleHtml}</div>
        <div class="stk-s">${saEsc(x.note||'—')}${x.comp?' · '+saEsc(x.comp):''}</div></div>
      <div class="stk-due ${od?'od':''}">${saEsc(fmtDate(x.due))}<span>${od?'逾期 '+Math.abs(du)+' 天':du===0?'今天截止':'剩 '+du+' 天'}</span></div>
      <button class="stk-done" data-satask-done="${x.kind}|${x.id}|${s.id}" title="标记完成">✓ 完成</button>
    </div>`;
  }).join('');
  return `<div class="stk-head">
      <div class="stk-stat"><b>${pending.length}</b><span>待完成</span></div>
      <div class="stk-stat ok"><b>${done}</b><span>已完成</span></div>
      <div class="stk-stat warn"><b>${overdue}</b><span>已逾期</span></div>
      <div class="stk-note">按截止日期排序 · 覆盖赛事任务 / 学习动态管理任务 / 促签任务 / 基础服务四类来源</div>
    </div>
    <div class="stk-list">${rows||saEmpty('该学生暂无待完成任务','可在「赛事与任务」中为该学生新增待办')}</div>`;
}
function saClasses(s){
  const cp=courseProgress(s),ev=evalOf(s),proj=isProject(s);
  const metrics=proj
    ? [['出勤率',attRate(s)+'%'],['作业按时',hwRate(s)+'%'],['课程进度',cp.done+'/'+cp.total],['作业文档',(s.homeworkFiles||[]).length+' 份']]
    : [['出勤率',attRate(s)+'%'],['作业按时',hwRate(s)+'%'],['正确率',(accuracyOf(s)??'-')+'%'],['课程进度',cp.done+'/'+cp.total]];
  return `<div class="sa-block">
    <div class="sa-block-head"><span class="sa-block-title">当前班级</span><span class="sa-tag green">在读</span>${saAddBtn('class','新增班级')}</div>
    <div class="sa-class-card">
      <div class="sa-class-ico">${ICON.book(22)}</div>
      <div><div class="sa-class-name">${saEsc(s.className)}</div>
        <div class="sa-class-meta">${saEsc(s.program)} · ${saEsc(s.stage)} · 学管 ${saEsc(s.manager)} · 已上 ${cp.done} / 共 ${cp.total} 节（${cp.pct}%）</div></div>
      <div class="sa-class-bar"><i style="width:${cp.pct}%"></i></div>
    </div>
    <div class="sa-mini-metrics">${metrics.map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
    <div class="sa-note"><b>星级：${autoStar(s)} 星 · 加权 ${ev.total}</b><br>${ev.reasons.map(r=>'· '+r).join('<br>')}</div>
  </div>`;
}
function saCalDate(){
  const d=new Date(); d.setDate(1); d.setMonth(d.getMonth()+saCalMonthOffset);
  return {y:d.getFullYear(),m:d.getMonth()};
}
function saCalLessons(s,y,m){
  const prefix=`${y}-${String(m+1).padStart(2,'0')}-`;
  return (s.schedule||[]).filter(c=>String(c.date||'').startsWith(prefix))
    .sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.time||'').localeCompare(String(b.time||'')));
}
function saShortLesson(l){
  const n=/第\s*\d+\s*次课/.exec(l.name||'');
  return n?n[0]:trim2(l.name||'课程',12);
}
/* 课节悬停详情：明确展示开始/结束时间、第几次课、授课老师、课程与状态。
   不用原生 title（内嵌预览里几乎不显示且样式不可控），改为跟随鼠标的浮层卡。 */
function lessonTipFields(l){
  const tm=String(l.time||'').match(/(\d{1,2}:\d{2})\s*[-~—至]\s*(\d{1,2}:\d{2})/);
  let wd='';try{wd=['周日','周一','周二','周三','周四','周五','周六'][new Date(l.date+'T00:00:00').getDay()]||'';}catch(err){}
  return {
    date:(l.date||'—')+(wd?' '+wd:''),
    start:tm?tm[1]:(String(l.time||'').trim()||'—'),
    end:tm?tm[2]:'—',
    no:/第\s*\d+\s*次课/.exec(l.name||'')?.[0]||'—',
    course:l.name||l.label||l.className||'课程',
    teacher:l.teacher||'—',
    status:l.viewStatus||l.status||'—'
  };
}
function lessonTipAttr(l){
  const arr=(Array.isArray(l)?l:[l]).map(lessonTipFields);
  return saEsc(JSON.stringify(arr));
}
function lessonTipHTML(list){
  const row=(k,v,hl)=>`<div class="ltip-row${hl?' ltip-hl':''}"><span>${k}</span><b>${saEsc(v||'—')}</b></div>`;
  if(list.length===1){
    const o=list[0];
    const span=(o.start&&o.start!=='—')?(o.end&&o.end!=='—'?`${o.start} - ${o.end}`:o.start):'—';
    return `<div class="ltip-head">课节详情</div><div class="ltip-body">`
      +row('上课日期',o.date)+row('上课时间',span,1)
      +row('课程 / 班级',o.course)+row('授课老师',o.teacher,1)
      +row('状态',o.status)+`</div>`;
  }
  return `<div class="ltip-head">当天还有 ${list.length} 节课</div><div class="ltip-body">`
    +list.map(o=>`<div class="ltip-multi"><b>${saEsc(o.start)} - ${saEsc(o.end)}</b><span>${saEsc(o.no)} · ${saEsc(o.teacher)}</span></div>`).join('')
    +`</div>`;
}
let lessonTipEl=null,lessonTipChip=null;
function showLessonTip(chip){
  let list;try{list=JSON.parse(chip.getAttribute('data-ltip'));}catch(err){return;}
  if(!Array.isArray(list)||!list.length)return;
  if(!lessonTipEl){lessonTipEl=document.createElement('div');lessonTipEl.id='lessonTip';lessonTipEl.className='lesson-tip';document.body.appendChild(lessonTipEl);}
  if(lessonTipChip!==chip){lessonTipEl.innerHTML=lessonTipHTML(list);lessonTipChip=chip;}
  lessonTipEl.classList.add('show');
  const r=chip.getBoundingClientRect(),tw=lessonTipEl.offsetWidth,th=lessonTipEl.offsetHeight;
  let x=r.right+10,y=r.top;
  if(x+tw>window.innerWidth-8)x=r.left-tw-10;
  if(x<8)x=8;
  if(y+th>window.innerHeight-8)y=window.innerHeight-th-8;
  if(y<8)y=8;
  lessonTipEl.style.left=x+'px';lessonTipEl.style.top=y+'px';
}
function hideLessonTip(){if(lessonTipEl)lessonTipEl.classList.remove('show');lessonTipChip=null;}
function lessonTipTarget(e){
  return e.target&&e.target.closest?e.target.closest('.cal-chip[data-ltip],.cal-more[data-ltip]'):null;
}
function overLessonTip(e){
  if(!lessonTipEl||!lessonTipEl.classList.contains('show'))return false;
  const r=lessonTipEl.getBoundingClientRect();
  return e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8;
}
function lessonTipHover(e){
  const c=lessonTipTarget(e);
  if(c)showLessonTip(c);
  else if(!overLessonTip(e))hideLessonTip();
}
document.addEventListener('mouseover',lessonTipHover);
document.addEventListener('mousemove',lessonTipHover);
function saSchedule(s){
  const {y,m}=saCalDate(), lessons=saCalLessons(s,y,m);
  const first=new Date(y,m,1).getDay(), total=new Date(y,m+1,0).getDate();
  const byDate=new Map();
  lessons.forEach(l=>{if(!byDate.has(l.date))byDate.set(l.date,[]);byDate.get(l.date).push(l);});
  const cells=[];
  for(let i=0;i<first;i++)cells.push('<div class="cal-cell blank"></div>');
  for(let day=1;day<=total;day++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const ls=byDate.get(ds)||[];
    const chips=ls.slice(0,3).map(l=>`<span class="cal-chip ${l.status==='已完成'?'done':'todo'}" data-ltip="${lessonTipAttr(l)}"><i>${saEsc(String(l.time||'').split('-')[0])}</i>${saEsc(saShortLesson(l))}</span>`).join('');
    cells.push(`<div class="cal-cell sa-cal-cell ${ds===today()?'today':''} ${ls.length?'has':''}">
      <span class="cal-num">${day}${ds===today()?'<i>今</i>':''}</span>
      ${ls.length?`<span class="cal-cnt">${ls.length}</span>`:''}
      <div class="cal-chips">${chips}${ls.length>3?`<span class="cal-more" data-ltip="${lessonTipAttr(ls.slice(3))}">+${ls.length-3} 节</span>`:''}</div></div>`);
  }
  const monthLabel=`${y} 年 ${m+1} 月`;
  return `<div class="sa-block">
    <div class="sa-block-head"><span class="sa-block-title">课表 · ${monthLabel}</span>
      <div class="sa-sched-actions">
        <button class="cal-navbtn" data-sacalmonth="-1" title="上个月">‹</button>
        <button class="cal-navbtn" data-sacalmonth="1" title="下个月">›</button>
        <button class="btn btn-ghost btn-sm" data-sacalmonth="0">回到本月</button>
        <button class="btn btn-primary btn-sm" data-saexportcal title="导出美化版 Excel 课表，含开始与结束时间">${ICON.box(13)} 导出课表</button>
        ${s.timetableLink?`<a class="sa-syslink" href="${saEsc(s.timetableLink)}" target="_blank" rel="noopener">${ICON.link(14)} 教务系统调整</a>`:''}
      </div></div>
    <div class="sa-cal-wrap"><div class="cal-week">${['日','一','二','三','四','五','六'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cal-grid">${cells.join('')}</div></div>
  </div>`;
}
/* ===== 纯前端 XLSX 生成器：无外部依赖，导出美化版课表 ===== */
const XL_NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
function xlEsc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));}
function xlCol(n){let s='';for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode((n-1)%26+65)+s;return s;}
const XL_CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function xlCrc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=XL_CRC[(c^b[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function xlZip(files){
  const enc=new TextEncoder(),parts=[],central=[];let off=0;
  files.forEach(f=>{
    const nb=enc.encode(f.name),db=f.data,crc=xlCrc32(db);
    const lh=new Uint8Array(30+nb.length),lv=new DataView(lh.buffer);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(8,0,true);
    lv.setUint32(14,crc,true);lv.setUint32(18,db.length,true);lv.setUint32(22,db.length,true);
    lv.setUint16(26,nb.length,true);lh.set(nb,30);parts.push(lh,db);
    const cd=new Uint8Array(46+nb.length),cv=new DataView(cd.buffer);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
    cv.setUint32(16,crc,true);cv.setUint32(20,db.length,true);cv.setUint32(24,db.length,true);
    cv.setUint16(28,nb.length,true);cv.setUint32(42,off,true);cd.set(nb,46);
    central.push(cd);off+=lh.length+db.length;
  });
  const cdSize=central.reduce((a,b)=>a+b.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);
  ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
  ev.setUint32(12,cdSize,true);ev.setUint32(16,off,true);
  return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const XL_STYLES=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="${XL_NS}">
<fonts count="8">
<font><sz val="11"/><name val="Calibri"/></font>
<font><sz val="11"/><color rgb="FF33524A"/><name val="Microsoft YaHei"/></font>
<font><b/><sz val="20"/><color rgb="FFFFFFFF"/><name val="Microsoft YaHei"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Microsoft YaHei"/></font>
<font><b/><sz val="11"/><color rgb="FF0F6B4D"/><name val="Microsoft YaHei"/></font>
<font><sz val="10"/><color rgb="FF7A8A82"/><name val="Microsoft YaHei"/></font>
<font><sz val="11"/><color rgb="FF185FA5"/><name val="Microsoft YaHei"/></font>
<font><sz val="11"/><color rgb="FF854F0B"/><name val="Microsoft YaHei"/></font>
</fonts>
<fills count="8">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF0F6B4D"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE8F3EC"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF4F9F6"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE6F1FB"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFAEEDA"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFCFE6D8"/></left><right style="thin"><color rgb="FFCFE6D8"/></right><top style="thin"><color rgb="FFCFE6D8"/></top><bottom style="thin"><color rgb="FFCFE6D8"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="12">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="7" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="6" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
<xf numFmtId="0" fontId="5" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
function xlBuildXlsx(sheetName,rows,widths,merges){
  const cols=widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');
  const sd=rows.map((r,ri)=>{
    const n=ri+1;
    const cs=r.cells.map((c,ci)=>{
      if(!c)return '';
      const ref=xlCol(ci)+n,v=c.v==null?'':String(c.v);
      return c.kind==='num'
        ?`<c r="${ref}" s="${c.s||0}"><v>${v}</v></c>`
        :`<c r="${ref}" s="${c.s||0}" t="inlineStr"><is><t xml:space="preserve">${xlEsc(v)}</t></is></c>`;
    }).join('');
    return `<row r="${n}"${r.h?` ht="${r.h}" customHeight="1"`:''}>${cs}</row>`;
  }).join('');
  const mc=merges.length?`<mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:'';
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${XL_NS}"><dimension ref="A1:${xlCol(widths.length-1)}${rows.length}"/><sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews><sheetFormatPr defaultRowHeight="21"/><cols>${cols}</cols><sheetData>${sd}</sheetData>${mc}</worksheet>`;
  const ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  const wb=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${XL_NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xlEsc(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`;
  const wbr='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  const enc=new TextEncoder();
  return xlZip([
    {name:'[Content_Types].xml',data:enc.encode(ct)},{name:'_rels/.rels',data:enc.encode(rels)},
    {name:'xl/workbook.xml',data:enc.encode(wb)},{name:'xl/_rels/workbook.xml.rels',data:enc.encode(wbr)},
    {name:'xl/styles.xml',data:enc.encode(XL_STYLES)},{name:'xl/worksheets/sheet1.xml',data:enc.encode(sheet)}
  ]);
}
/* 导出美化版 Excel：一份文件涵盖全部月份，开始/结束时间独立成列 */
function exportStudentScheduleXlsx(){
  const s=state.students.find(x=>x.id===saStudentId);if(!s)return;
  const all=(s.schedule||[]).slice().sort((a,b)=>
    String(a.date).localeCompare(String(b.date))||String(a.time||'').localeCompare(String(b.time||'')));
  if(!all.length){toast('暂无课表可导出');return;}
  const WEEK=['周日','周一','周二','周三','周四','周五','周六'];
  const groups=new Map();
  all.forEach(c=>{const k=String(c.date||'').slice(0,7);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c);});
  const rows=[],merges=[],A=(v,st,kind)=>({v,s:st,kind});
  rows.push({h:44,cells:[A(`${s.name||'学员'} · 课程表`,1)]});merges.push('A1:H1');
  rows.push({h:26,cells:[A(`${s.className||'—'}    ·    导师 ${s.mentor||s.manager||'—'}    ·    共 ${all.length} 节课`,2)]});merges.push('A2:H2');
  rows.push({h:10,cells:[]});
  const heads=['序号','日期','星期','开始时间','结束时间','课程名称','授课教师','状态'];
  [...groups.entries()].forEach(([ym,list],gi)=>{
    const [yy,mm]=ym.split('-'),gr=rows.length+1;
    rows.push({h:28,cells:[A(`${yy} 年 ${Number(mm)} 月  ·  共 ${list.length} 节`,3)]});merges.push(`A${gr}:H${gr}`);
    rows.push({h:26,cells:heads.map(h=>A(h,4))});
    list.forEach((c,i)=>{
      const tm=String(c.time||'').match(/(\d{1,2}:\d{2})\s*[-~—至]\s*(\d{1,2}:\d{2})/);
      const start=tm?tm[1]:String(c.time||'').trim(),end=tm?tm[2]:'—';
      let wd='';try{wd=WEEK[new Date(c.date+'T00:00:00').getDay()];}catch(err){}
      const done=c.status==='已完成',alt=(gi+i)%2===1,base=alt?9:5,baseL=alt?10:6;
      rows.push({h:24,cells:[
        A(String(i+1),base,'num'),A(c.date,base),A(wd,base),A(start,base),A(end,base),
        A(c.name||'',baseL),A(c.teacher||'',base),A(c.status||'',done?7:8)
      ]});
    });
    rows.push({h:10,cells:[]});
  });
  const fr=rows.length+1;
  rows.push({h:24,cells:[A(`学习管理平台 · 学生成长工作台    ·    生成日期 ${today()}`,11)]});merges.push(`A${fr}:H${fr}`);
  try{
    const blob=xlBuildXlsx('课程表',rows,[7,15,9,12,12,42,14,12],merges);
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=`${s.name||'学员'}_课表.xlsx`;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);toast('课表已导出为 Excel，可直接发给家长');
  }catch(err){toast('导出失败：'+err.message);}
}
/* 导出课表为高清 PNG：排版面向家长，可直接微信发送 */
function exportStudentSchedule(){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const {y,m}=saCalDate(), lessons=saCalLessons(s,y,m);
  const first=new Date(y,m,1).getDay(), total=new Date(y,m+1,0).getDate();
  const rows=Math.ceil((first+total)/7);
  const W=1080,PAD=40,GAP=8,GRID_W=W-PAD*2-32,CELL_W=(GRID_W-GAP*6)/7,CELL_H=128;
  const headerH=168,weekH=44,gridTop=headerH+34+weekH,gridH=rows*CELL_H+(rows-1)*GAP;
  const legendY=gridTop+gridH+22, footerY=legendY+62, H=footerY+74;
  const S=2, cv=document.createElement('canvas'); cv.width=W*S; cv.height=H*S;
  const c=cv.getContext('2d'); c.scale(S,S);
  const FONT='"Microsoft YaHei","PingFang SC","Hiragino Sans GB",sans-serif';
  const rr=(x,yy,w,h,r)=>{c.beginPath();c.moveTo(x+r,yy);c.arcTo(x+w,yy,x+w,yy+h,r);c.arcTo(x+w,yy+h,x,yy+h,r);c.arcTo(x,yy+h,x,yy,r);c.arcTo(x,yy,x+w,yy,r);c.closePath();};
  const fit=(t,maxW)=>{t=String(t||'');if(c.measureText(t).width<=maxW)return t;let a=t;while(a.length>1&&c.measureText(a+'…').width>maxW)a=a.slice(0,-1);return a+'…';};
  c.fillStyle='#f4f7f5'; c.fillRect(0,0,W,H);
  const g=c.createLinearGradient(0,0,W,headerH); g.addColorStop(0,'#0f6b4d'); g.addColorStop(1,'#14805d');
  c.fillStyle=g; c.fillRect(0,0,W,headerH);
  c.fillStyle='rgba(255,255,255,.10)'; c.beginPath(); c.arc(W-110,32,150,0,Math.PI*2); c.fill();
  c.fillStyle='#fff'; c.font=`700 40px ${FONT}`; c.textAlign='left'; c.fillText('学生课表',PAD,66);
  c.fillStyle='rgba(255,255,255,.82)'; c.font=`500 22px ${FONT}`; c.fillText(`${y} 年 ${m+1} 月`,PAD,104);
  c.textAlign='right'; c.font=`700 24px ${FONT}`; c.fillText(s.name||'学员',W-PAD,66);
  c.fillStyle='rgba(255,255,255,.75)'; c.font=`400 17px ${FONT}`;
  c.fillText(`${s.className||'—'} · 导师 ${s.mentor||s.manager||'—'}`,W-PAD,100);
  c.fillStyle='#fff'; c.fillRect(PAD,headerH-4,W-PAD*2,4);
  c.fillStyle='#fff'; rr(PAD-10,headerH+18,W-(PAD-10)*2,gridH+weekH+108,18); c.fill();
  c.strokeStyle='#e3ece6'; c.lineWidth=1; c.stroke();
  c.fillStyle='#5b6b63'; c.font=`600 16px ${FONT}`; c.textAlign='center';
  ['日','一','二','三','四','五','六'].forEach((x,i)=>c.fillText('周'+x,PAD+11+CELL_W/2+i*(CELL_W+GAP),headerH+34+weekH-12));
  const byDate=new Map(); lessons.forEach(l=>{if(!byDate.has(l.date))byDate.set(l.date,[]);byDate.get(l.date).push(l);});
  let idx=0;
  for(let i=0;i<first;i++)idx++;
  for(let day=1;day<=total;day++,idx++){
    const col=idx%7,row=Math.floor(idx/7);
    const x=PAD+11+col*(CELL_W+GAP), yy=gridTop+row*(CELL_H+GAP);
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const ls=byDate.get(ds)||[], isToday=ds===today();
    rr(x,yy,CELL_W,CELL_H,10); c.fillStyle=ls.length?'#f7fcf9':'#fff'; c.fill();
    c.strokeStyle=isToday?'#0f6b4d':(ls.length?'#cfe6d8':'#e8efea'); c.lineWidth=isToday?2:1; c.stroke();
    c.textAlign='left'; c.fillStyle=isToday?'#0f6b4d':'#33524a'; c.font=`700 18px ${FONT}`; c.fillText(String(day),x+11,yy+25);
    if(isToday){c.fillStyle='#0f6b4d';c.font=`600 11px ${FONT}`;c.fillText('今',x+36,yy+24);}
    ls.slice(0,3).forEach((l,j)=>{
      const cy=yy+36+j*28, done=l.status==='已完成';
      rr(x+7,cy,CELL_W-14,25,6); c.fillStyle=done?'#faeeda':'#e6f1fb'; c.fill();
      c.fillStyle=done?'#854f0b':'#185fa5'; c.font=`600 12px ${FONT}`;
      c.fillText(fit(`${String(l.time||'').split('-')[0]} ${saShortLesson(l)}`,CELL_W-26),x+13,cy+17);
    });
    if(ls.length>3){c.fillStyle='#6b7a73';c.font=`500 11px ${FONT}`;c.fillText(`+${ls.length-3} 节`,x+11,yy+CELL_H-8);}
  }
  const legend=[['#e6f1fb','#185fa5','待上课'],['#faeeda','#854f0b','已上课'],['#f1efe8','#5f5e5a','已反馈']];
  c.textAlign='left'; let lx=PAD+12;
  legend.forEach(([bg,fg,tx])=>{rr(lx,legendY,16,16,5);c.fillStyle=bg;c.fill();c.fillStyle=fg;c.font=`600 14px ${FONT}`;c.fillText(tx,lx+23,legendY+13);lx+=c.measureText(tx).width+70;});
  c.fillStyle='#7a8a82'; c.font=`400 13px ${FONT}`;
  c.fillText(`学习管理平台 · 学生成长工作台    ·    共 ${lessons.length} 节课`,PAD+12,footerY);
  c.textAlign='right'; c.fillText('生成日期 '+today(),W-PAD-12,footerY);
  try{
    cv.toBlob(blob=>{
      if(!blob){toast('导出失败');return;}
      const url=URL.createObjectURL(blob), a=document.createElement('a');
      a.href=url; a.download=`${s.name||'学员'}_${y}年${m+1}月课表.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000); toast('课表已导出，可直接发给家长');
    },'image/png');
  }catch(err){toast('导出失败：'+err.message);}
}
function saHomework(s){
  const fs=s.homeworkFiles||[];
  const rows=fs.map((f,i)=>`<tr><td><b>${saEsc(f.name)}</b></td><td>${saEsc(f.topic||'综合')}</td><td>${f.kind==='image'?'图片':'文档'}</td><td>${fmtDate(f.date)}</td><td class="sa-eval">${f.eval?saEsc(f.eval):'<span style="color:var(--ink3)">—</span>'}</td><td>${f.kind==='image'?'<span class="sa-tag green">已提交</span>':`<a class="sa-link" href="${saEsc(f.url||'#')}" target="_blank" rel="noopener">在线查看</a>`}</td><td><button class="btn btn-ghost btn-sm" data-hw-wrong="${i}">识别错题</button>${saRowBtns('homework',i)}</td></tr>`).join('');
  return `<div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">作业记录</span><span class="sa-tag soft">按时 ${hwRate(s)}%</span>${saAddBtn('homework','上传作业')}</div>
    ${rows?`<div class="sa-table-wrap"><table class="sa-table"><thead><tr><th>作业文件</th><th>主题</th><th>类型</th><th>提交日期</th><th>作业评价 / 备注</th><th>查看</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div>`:saEmpty('还没有作业记录')}
    ${s.nextHomework?`<div class="sa-note"><b>下次课作业：</b>${saEsc(s.nextHomework)}</div>`:''}</div>`;
}
/* V5 课消：按课表自动匹配导师与课时，学管点「确认消课」即可；保留手动登记与二次修改 */
function scheduleHours(time){
  const m=String(time||'').match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if(!m)return 2;
  const mins=(+m[3]*60+ +m[4])-(+m[1]*60+ +m[2]);
  return mins>0?Math.max(0.5,Math.round(mins/45*2)/2):2;
}
/* V8：四种出勤口径 —— 正常出勤 / 迟到 / 未出勤(扣课时) / 未出勤(不扣课时) */
const CONSUME_MODES={
  present:{label:'正常出勤',deduct:true},
  late:{label:'迟到',deduct:true},
  absentDeduct:{label:'未出勤(扣课时)',deduct:true},
  absentFree:{label:'未出勤(不扣课时)',deduct:false}
};
function applyConsume(s,c,mode,teacher){
  const m=CONSUME_MODES[mode]||CONSUME_MODES.present;
  s.consume=s.consume||[];
  if(s.consume.some(r=>r.scheduleId===c.id))return false;
  s.consume.push({date:c.date,time:c.time,lesson:c.name,lessons:String(m.deduct?scheduleHours(c.time):0),
    teacher:teacher||c.teacher||s.mentor||s.manager,note:c.name,scheduleId:c.id,
    attendance:m.label,status:m.label,source:'课表自动匹配'});
  c.attendance=m.label;   // 回写课次出勤，课时统计据此计算实到人数
  if(teacher)c.teacher=teacher;   // 点名选定的本节课授课老师
  return true;
}
function saConfirmConsume(arg){
  const [scheduleId,mode]=String(arg||'').split('|');
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const c=(s.schedule||[]).find(x=>x.id===scheduleId); if(!c)return;
  if(!applyConsume(s,c,mode||'present')){toast('该课次已核销');return;}
  save();rerenderSATab();toast('已登记：'+(CONSUME_MODES[mode]||CONSUME_MODES.present).label);
}
/* 按「班级 + 上课日期 + 时段」聚合跨学生的待确认课次，供一键批量更新 */
function pendingClassGroups(){
  const g=new Map();
  (state.students||[]).forEach(s=>{
    const done=new Set((s.consume||[]).map(r=>r.scheduleId).filter(Boolean));
    (s.schedule||[]).forEach(c=>{
      if(c.status!=='已完成'||done.has(c.id))return;
      const key=[s.className||'未分班',c.date,c.time||''].join('|');
      if(!g.has(key))g.set(key,{key,cls:s.className||'未分班',date:c.date,time:c.time||'',
        lesson:c.name||'—',program:s.program,items:[]});
      g.get(key).items.push({s,c});
    });
  });
  return [...g.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(a.cls).localeCompare(String(b.cls),'zh-CN'));
}
const csAbsentOpen=new Set();
function modeBtns(scope,key){
  const b=(mode,lb,primary,sub)=>`<button class="btn ${primary?'btn-primary':'btn-ghost'} btn-sm${sub?' cs-att-sub':''}" data-sa-confirm="${saEsc(key)}|${mode}">${lb}</button>`;
  let html=b('present','正常出勤',true)+b('late','迟到',false)
    +`<button class="btn btn-ghost btn-sm" data-sa-absent="${saEsc(key)}">未出勤</button>`;
  if(csAbsentOpen.has(key))html+=b('absentDeduct','扣课时',false,true)+b('absentFree','不扣课时',false,true);
  return html;
}
function toggleCsAbsent(id){
  csAbsentOpen.has(id)?csAbsentOpen.delete(id):csAbsentOpen.add(id);
  let box=null;
  $$('.cs-att-btns').forEach(el=>{if(el.dataset.csAtt===String(id))box=el;});
  if(box)box.innerHTML=modeBtns('sa-confirm',id);
}
/* V8 班课点名：展开逐个点名（3 个主状态，未出勤再选扣/不扣课时）；两位老师的班先选本节课授课老师 */
let rollOpenKey='';                 // 当前展开点名的班课 key
const rollPick={};                  // { [学生id|班课key]: mode } 临时点名选择，不入库
const rollAbsentOpen={};            // 未出勤二级选项展开状态
const rollTeacher={};               // { [班课key]: 本节课授课老师 }
function rollKey(g,s){ return g.key+'|'+s.id; }
function rollModeOpts(g,s){
  const rk=rollKey(g,s), cur=rollPick[rk]||'present', open=!!rollAbsentOpen[rk];
  const b=(mode,lb,sel,sub)=>`<button class="roll-opt roll-${mode}${sub?' roll-sub':''}${sel?' sel':''}" data-roll-pick="${saEsc(g.key)}" data-roll-stu="${saEsc(s.id)}" data-roll-mode="${mode}">${lb}</button>`;
  let html=b('present','正常出勤',cur==='present')+b('late','迟到',cur==='late')+b('absent','未出勤',open);
  if(open)html+=b('absentDeduct','扣课时',cur==='absentDeduct',true)+b('absentFree','不扣课时',cur==='absentFree',true);
  return html;
}
/* 该班课表里出现过的授课老师；最多两位，只有一位时不显示选择 */
function rollTeacherOptions(g){
  const set=new Set();
  (state.students||[]).forEach(st=>{
    if((st.className||'未分班')!==g.cls)return;
    (st.schedule||[]).forEach(c=>{if(c.teacher)set.add(String(c.teacher).trim());});
  });
  g.items.forEach(({s,c})=>{const t=c.teacher||s.mentor;if(t)set.add(String(t).trim());});
  return [...set].filter(Boolean).slice(0,2);
}
function rollTeacherRow(g){
  const opts=rollTeacherOptions(g);
  if(opts.length<2)return '';
  const cur=rollTeacher[g.key]||'';
  return `<div class="roll-teacher"><span>授课老师</span><div class="roll-t-opts">${opts.map(t=>`<button class="roll-t-opt ${cur===t?'sel':''}" data-roll-teacher="${saEsc(g.key)}" data-roll-tname="${saEsc(t)}">${saEsc(t)}</button>`).join('')}</div></div>`;
}
function openBulkConsume(){
  const groups=pendingClassGroups(), total=groups.reduce((a,g)=>a+g.items.length,0);
  const row=g=>{
    const open=rollOpenKey===g.key;
    return `<div class="roll-class ${open?'open':''}">
      <div class="roll-head" data-roll-toggle="${saEsc(g.key)}">
        <span class="roll-caret">${open?'▾':'▸'}</span>
        <div class="roll-main"><b>${saEsc(g.cls)}</b>
          <div class="roll-meta">${fmtDate(g.date)} ${saEsc(g.time)} · ${saEsc(g.lesson)} · 待点名 <b>${g.items.length}</b> 人</div></div>
        <span class="tag ${open?'green':'soft'}">${open?'点名中':'点击展开'}</span>
      </div>
      ${open?`<div class="roll-body">
        ${rollTeacherRow(g)}
        <div class="roll-legend">${[['present','正常出勤'],['late','迟到'],['absent','未出勤']].map(([k,lb])=>`<span class="roll-lg roll-${k}">${lb}</span>`).join('')}</div>
        <div class="roll-students">${g.items.map(({s})=>{
          const cur=rollPick[rollKey(g,s)]||'present';
          return `<div class="roll-stu"><div class="roll-stu-name"><b>${saEsc(s.name)}</b><span>${saEsc(s.program)} · ${saEsc(s.manager||'—')}</span></div>
            <div class="roll-opts">${rollModeOpts(g,s)}</div>
            <span class="roll-cur">${saEsc((CONSUME_MODES[cur]||CONSUME_MODES.present).label)}</span></div>`;
        }).join('')}</div>
        <div class="roll-save"><button class="btn btn-primary btn-sm" data-roll-save="${saEsc(g.key)}">保存本班点名（${g.items.length} 人）</button>
          <span class="roll-save-hint">保存后按每个学生选择分别登记课消</span></div>
      </div>`:''}
    </div>`;
  };
  openModal('班课点名 · 一键更新课消',
    `<div class="cs-bulk-form">
      <div class="cs-bulk-tip">按「班级 + 上课日期 + 时段」自动聚合同一堂班课的所有学生。<b>点班级展开学生名单，逐个点名</b>——因为一个班可能有人出勤、有人迟到、有人没来；已核销的记录不会被覆盖。</div>
      <div class="cs-bulk-top"><span>当前共 <b>${groups.length}</b> 堂班课 · <b>${total}</b> 人次待点名</span>
        <button class="btn btn-ghost btn-sm" data-bulk-all="present" ${total?'':'disabled'}>全部按「正常出勤」快速更新</button></div>
      <div class="roll-list">${groups.map(row).join('')||'<div class="cs-done-note">所有已完成课次均已核销，暂无待点名记录。</div>'}</div>
    </div>`,
    [{t:'关闭',cls:'btn-ghost',fn:backToArchive},{t:'完成',cls:'btn-primary',fn:backToArchive}],{wide:true});
}
function toggleRollClass(key){
  rollOpenKey=rollOpenKey===key?'':key;
  openBulkConsume();
}
function pickRollTeacher(key,name,el){
  rollTeacher[key]=name;
  const row=el&&el.closest('.roll-teacher'); if(!row)return;
  row.querySelectorAll('.roll-t-opt').forEach(b=>b.classList.toggle('sel',b.dataset.rollTname===name));
}
function pickRollMode(key,sid,mode,el){
  const rk=key+'|'+sid;
  if(mode==='absent'){rollPick[rk]='absentDeduct';rollAbsentOpen[rk]=true;}
  else if(CONSUME_MODES[mode]){rollPick[rk]=mode;delete rollAbsentOpen[rk];}
  else return;
  const row=el&&el.closest('.roll-stu'); if(!row)return;
  const g=pendingClassGroups().find(x=>x.key===key), item=g&&g.items.find(x=>x.s.id===sid);
  const opts=row.querySelector('.roll-opts');
  if(opts&&g&&item)opts.innerHTML=rollModeOpts(g,item.s);
  const c=row.querySelector('.roll-cur');
  if(c)c.textContent=CONSUME_MODES[rollPick[rk]].label;
}
function saveRollClass(key){
  const g=pendingClassGroups().find(x=>x.key===key); if(!g){toast('该班课已全部核销');return;}
  let teacher='';
  if(rollTeacherOptions(g).length>=2){
    teacher=rollTeacher[key]||'';
    if(!teacher){toast('请先选择本节课授课老师');return;}
  }
  let n=0;
  g.items.forEach(({s,c})=>{ if(applyConsume(s,c,rollPick[rollKey(g,s)]||'present',teacher||undefined))n++; });
  if(n)save();
  g.items.forEach(({s})=>{const rk=rollKey(g,s);delete rollPick[rk];delete rollAbsentOpen[rk];});
  delete rollTeacher[key];
  rollOpenKey='';
  refreshHoursIfOpen();openBulkConsume();
  toast(`已保存 ${n} 人点名结果（按各自出勤状态登记课消）`);
}
function backToArchive(){
  closeModal();
  const s=state.students.find(x=>x.id===saStudentId);
  if(s){openStudent(s.id);saTab='consume';rerenderSATab();}
}
function refreshHoursIfOpen(){
  if(currentPage==='hours'){const w=$('#hoursPanelWrap');if(w)w.innerHTML=renderHoursPanel();}
}
function bulkConsume(key,mode){
  const g=pendingClassGroups().find(x=>x.key===key); if(!g){toast('该班课已全部核销');return;}
  let n=0; g.items.forEach(({s,c})=>{if(applyConsume(s,c,mode))n++;});
  if(n)save();
  refreshHoursIfOpen();openBulkConsume();
  toast(`已批量登记 ${n} 人次：${(CONSUME_MODES[mode]||CONSUME_MODES.present).label}`);
}
function bulkConsumeAll(mode){
  let n=0,skipped=0;
  pendingClassGroups().forEach(g=>{
    let teacher='';
    if(rollTeacherOptions(g).length>=2){
      teacher=rollTeacher[g.key]||'';
      if(!teacher){skipped+=g.items.length;return;}
    }
    g.items.forEach(({s,c})=>{if(applyConsume(s,c,mode,teacher||undefined))n++;});
  });
  if(n)save();
  refreshHoursIfOpen();openBulkConsume();
  toast(`已一键更新 ${n} 人次为「${(CONSUME_MODES[mode]||CONSUME_MODES.present).label}」`+(skipped?`；${skipped} 人次需先在点名里选择授课老师`:''));
}
function saConsume(s){
  const cp=courseProgress(s),used=cp.done,left=cp.total-cp.done;
  const rec=s.consume||[];
  const doneIds=new Set(rec.map(r=>r.scheduleId).filter(Boolean));
  const pending=(s.schedule||[]).filter(c=>c.status==='已完成'&&!doneIds.has(c.id));
  const pendingHTML=pending.map(c=>`<div class="cs-pending-row">
      <div class="cs-when"><b>${fmtDate(c.date)} ${saEsc(c.week||'')}</b><span>${saEsc(c.time)}</span></div>
      <div class="cs-main"><div class="cs-lesson">${saEsc(c.name)}</div>
        <div class="cs-meta">导师 ${saEsc(c.teacher||s.mentor||'—')} · 自动匹配 ${scheduleHours(c.time)} 课时</div></div>
      <div class="cs-att-btns" data-cs-att="${saEsc(c.id)}">${modeBtns('sa-confirm',c.id)}</div>
    </div>`).join('')||'<div class="cs-done-note">课表中已完成的课次均已核销，暂无待确认记录。</div>';
  const rows=rec.map((r,i)=>{
    const att=r.attendance||r.status||'已核销';
    const tone=att.includes('不扣课时')?'soft':(att.includes('未出勤')||att==='迟到')?'amber':'green';
    return `<tr>
      <td>${fmtDate(r.date)}</td><td>${saEsc(r.lesson||r.note||'-')}</td>
      <td>${saEsc(r.teacher||'—')}</td><td>${saEsc(r.lessons??'2')} 课时</td>
      <td><span class="tag ${tone}">${saEsc(att)}</span><div class="cs-src">${saEsc(r.source||'手动登记')}</div></td>
      <td>${saRowBtns('consume',i)}</td></tr>`;}).join('');
  return `<div class="sa-block">
    <div class="sa-block-head"><span class="sa-block-title">课消明细</span><span class="sa-tag soft">课时核销</span>
      <span class="cs-head-actions"><button class="sa-add" data-sa-bulk="1">${ICON.check(14)} 班课点名 · 更新课消</button>${saAddBtn('consume','手动登记课消')}</span></div>
    <div class="sa-mini-metrics sa-metrics-3"><div><span>已上课次</span><b>${used}</b></div><div><span>剩余课次</span><b>${left}</b></div><div><span>总课次</span><b>${cp.total}</b></div></div>
    <div class="cs-section-title">待确认消课</div>
    ${pendingHTML}
    <div class="cs-section-title">已核销记录 <span>可手动二次修改 / 删除</span></div>
    ${rows?`<div class="sa-table-wrap"><table class="sa-table"><thead><tr><th>核销日期</th><th>课节</th><th>导师</th><th>课时</th><th>出勤情况</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div>`:saEmpty('还没有课消记录','点击上方出勤按钮或「手动登记课消」')}
  </div>`;
}
function saComm(s){
  const logs=(s.logs||[]).map((l,i)=>`<div class="sa-tl"><div class="sa-tl-dot"></div><div><div class="sa-tl-date">${fmtDate(l.date)} · ${saEsc(l.t)}</div><div class="sa-tl-text">${saEsc(l.c)}</div></div>${saRowBtns('comm',i)}</div>`).join('');
  return `<div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">沟通记录</span><span class="sa-tag soft">共 ${(s.logs||[]).length} 条</span>${saAddBtn('comm','新增沟通')}</div>
    ${logs?`<div class="sa-timeline">${logs}</div>`:saEmpty('还没有沟通记录','主动触达后可在此登记')}</div>`;
}
/* V26：按「考试类型 + 考试项目 + 考试科目」跨全体学生计算成绩排名（分数降序，同分并列） */
function calcScoreRank(s,r){
  const key=x=>[x.type||'',x.item||'',x.subject||''].join('|');
  const k=key(r), score=+r.score;
  if(isNaN(score))return '';
  const all=[];
  (state.students||[]).forEach(st=>(st.scores||[]).forEach(x=>{if(key(x)===k&&!isNaN(+x.score))all.push({sid:st.id,score:+x.score});}));
  /* 同学生同组多次考试：只取该学生在此组的最高分参与排名，避免一人多次占榜 */
  const best=new Map();
  all.forEach(x=>{if(!best.has(x.sid)||best.get(x.sid)<x.score)best.set(x.sid,x.score);});
  const rank=1+[...best.values()].filter(v=>v>score).length;
  return String(rank);
}
/* V36：成绩管理顶部的「项目结果」醒目板块 —— 录入项目 / 赛事的获奖、晋级等结果，
   含级别与团队·个人归属；复用通用录入表单、编辑与删除 */
const PR_KIND_TONE={'获奖':'award','晋级':'promote','入围':'finalist','完赛':'finish','其他':'other'};
function saProjectResults(s){
  const list=s.projectResults||[];
  const items=list.map((r,i)=>{
    const tone=PR_KIND_TONE[r.kind]||'other';
    const meta=[r.owner,r.date?fmtDate(r.date):''].filter(Boolean)
      .map(x=>`<span>${saEsc(x)}</span>`).join('');
    return `<div class="sa-result-item">
      <div class="sa-result-item-head">
        <span class="sa-result-kind ${tone}">${saEsc(r.kind||'其他')}</span>
        <span class="sa-result-name">${saEsc(r.name)}</span>
        <span class="sa-result-item-ops">${saRowBtns('projectResult',i)}</span>
      </div>
      <div class="sa-result-award">${saEsc(r.result)}</div>
      ${meta?`<div class="sa-result-meta">${meta}</div>`:''}
      ${r.certUrl?`<a class="sa-link sa-result-cert" href="${saEsc(r.certUrl)}" target="_blank" rel="noopener">查看证书</a>`:''}
      ${r.note?`<div class="sa-result-note">${saEsc(r.note)}</div>`:''}
    </div>`;
  }).join('');
  return `<div class="sa-result-hero">
    <div class="sa-result-hero-top">
      <div class="sa-result-ico"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 4h10v5a5 5 0 01-10 0V4z"/><path d="M7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M12 14v4M8 21h8M9 18h6"/></svg></div>
      <div class="sa-result-titles"><span class="sa-result-title">项目结果</span><span class="sa-result-count">${list.length} 条</span></div>
      <button class="sa-result-add" data-sa-new="projectResult">${ICON.plus(16)} 填写项目结果</button>
    </div>
    ${list.length?`<div class="sa-result-list">${items}</div>`:'<div class="sa-result-empty">暂无项目结果</div>'}
  </div>`;
}
function saScores(s){
  const list=s.scores||[];
  const scores=list.map(r=>+r.score).filter(n=>!isNaN(n));
  const avg=scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(2):'—';
  const delta=scores.length>1?(scores[scores.length-1]-scores[0]).toFixed(2):'0.00';
  const sub=saSub==='records'?`
    <div class="sa-table-wrap"><table class="sa-table sa-score-table"><thead><tr>
      <th>考试名称</th><th>考试类型</th><th>考试科目</th><th>考试项目</th><th>成绩</th><th>排名</th><th>考试日期</th><th>考试存档</th><th>备注</th><th>操作</th>
    </tr></thead><tbody>${list.map((r,i)=>`<tr>
      <td><b>${saEsc(r.name)}</b></td><td>${saEsc(r.type)}</td><td>${saEsc(r.subject)}</td><td>${saEsc(r.item)}</td>
      <td><b class="sa-score">${saEsc(r.score)}</b></td><td>${saEsc(r.rank)}</td><td>${fmtDate(r.date)}</td>
      <td>${r.url?(String(r.url).startsWith('data:image/')?`<a class="sa-link" href="${saEsc(r.url)}" target="_blank" rel="noopener">查看截图</a>`:`<a class="sa-link" href="${saEsc(r.url)}" target="_blank" rel="noopener">${saEsc(r.fileName||'打开存档')}</a>`):'<span style="color:var(--ink3)">—</span>'}</td>
      <td>${saEsc(r.note||'-')}</td><td>${saRowBtns('score',i)}</td>
    </tr>`).join('')}</tbody></table></div>
    <div class="sa-table-foot">共 ${list.length} 条成绩记录</div>`
    : `<div class="sa-analysis">
        <div class="sa-analysis-hero"><div class="sa-analysis-ico">${ICON.chart(26)}</div><div><div class="sa-analysis-title">${saEsc(s.name)} 的成绩趋势</div><div class="sa-analysis-sub">最近 ${scores.length} 次测评 · 整体${+delta>=0?'稳步上升':'需要关注'}</div></div></div>
        <div class="sa-mini-metrics sa-metrics-3"><div><span>平均成绩</span><b>${avg}</b></div><div><span>最近成绩</span><b>${scores.length?scores[scores.length-1]:'—'}</b></div><div><span>累计变化</span><b style="color:${+delta>=0?'var(--green)':'var(--red)'}">${+delta>=0?'+':''}${delta}</b></div></div>
        <div class="sa-note"><b>学情提示：</b>${+delta>=0?'近期成绩呈上升趋势，建议保持当前节奏，针对薄弱知识点继续巩固。':'近期成绩有波动，建议先复盘错题归因，再拆解为最小可完成单元逐步追赶。'}</div>
      </div>`;
  return `<div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">成绩管理</span>
      <div class="sa-subtabs"><button data-sasub="records" class="${saSub==='records'?'active':''}">成绩记录</button><button data-sasub="analysis" class="${saSub==='analysis'?'active':''}">成绩分析</button></div>
      ${saSub==='records'?`${saAddBtn('score','新增成绩')}<button class="btn btn-ghost btn-sm" id="btnRecalcRank">重算排名</button>`:''}</div>
    ${saProjectResults(s)}${sub}</div>`;
}
function saFiles(s){
  const fs=s.files||[];
  return `<div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">附件</span><span class="sa-tag soft">${fs.length} 个文件</span>${saAddBtn('file','上传附件')}</div>
    ${fs.length?`<div class="sa-file-grid">${fs.map((f,i)=>`<div class="sa-file">${ICON.file(20)}<div><b>${saEsc(f.name)}</b><span>${saEsc(f.topic||'综合')} · ${fmtDate(f.date)}</span></div>${f.url?`<a class="sa-link" href="${saEsc(f.url)}" target="_blank" rel="noopener">打开</a>`:''}${saRowBtns('file',i)}</div>`).join('')}</div>`:saEmpty('还没有附件')}</div>`;
}
function saDynamic(s){
  const hist=(s.history||[]).map(h=>`<div class="sa-tl"><div class="sa-tl-dot"></div><div><div class="sa-tl-date">${fmtDate(h.date)} · ${h.from}星 → ${h.to}星</div><div class="sa-tl-text">${saEsc(h.reason)}</div></div></div>`).join('');
  const tasks=allModuleTasks().filter(t=>t.assign.some(a=>a.id===s.id)&&taskStatus(t.id,s.id)!=='done').slice(0,4)
    .map(t=>`<div class="sa-tl"><div class="sa-tl-dot"></div><div><div class="sa-tl-date">${saEsc(t.title)} · ${t.due||'待安排'}</div><div class="sa-tl-text">${MOD_LABEL[t.module]||'任务'} · ${t.done}/${t.total} 已完成</div></div></div>`).join('');
  return `<div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">升降星留痕</span><span class="sa-tag soft">系统自动</span></div>${hist?`<div class="sa-timeline">${hist}</div>`:saEmpty('暂无升降记录')}</div>
    <div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">近期待办</span></div>${tasks?`<div class="sa-timeline">${tasks}</div>`:saEmpty('暂无待办','当前没有需要跟进的任务')}</div>`;
}
function saSimpleTable(s,kind,title,keys,labels){
  const list=s[kind]||[];
  const rows=list.map((r,i)=>`<tr>${keys.map(k=>`<td>${saEsc(r[k]??'-')}</td>`).join('')}<td>${saRowBtns(kind,i)}</td></tr>`).join('');
  return `<div class="sa-block"><div class="sa-block-head"><span class="sa-block-title">${title}</span>${saAddBtn(kind,'新增记录')}</div>
    ${rows?`<div class="sa-table-wrap"><table class="sa-table"><thead><tr>${labels.map(l=>`<th>${l}</th>`).join('')}<th>操作</th></tr></thead><tbody>${rows}</tbody></table></div>`:saEmpty('暂无'+title+'记录','点击右上角新增')}</div>`;
}

/* 学生档案录入：通用表单 */
const SA_FIELDS={
  class:[['name','班级名称','text',1],['teacher','授课老师','text'],['term','学期','text'],['status','状态','select',0,['在读','已结课']]],
  score:[['name','考试名称','text',1],['type','考试类型','select',0,['前测','期中测','期末测','阶段测','其他（填空）']],['typeOther','自定义类型（选「其他」时填）','text'],['subject','考试科目','text'],['item','考试项目','text'],['score','成绩','text',1],['rank','排名','text'],['date','考试日期','date'],['note','备注','text']],
  homework:[['name','作业文件','text',1],['topic','主题','text'],['kind','类型','select',0,['文档','图片']],['date','提交日期','date'],['url','链接','text'],['eval','作业评价 / 备注','textarea']],
  consume:[['date','核销日期','date',1],['lesson','课节名称','text'],['time','上课时间','text'],['lessons','课时','text',1],['teacher','导师','text'],['note','备注','text']],
  comm:[['date','沟通日期','date',1],['t','沟通类型','text'],['c','沟通内容','textarea',1]],
  goods:[['name','物品','text',1],['qty','数量','text'],['date','登记日期','date'],['note','备注','text']],
  payment:[['date','交费日期','date',1],['amount','金额','text',1],['item','项目','text'],['method','方式','text'],['note','备注','text']],
  file:[['name','附件名称','text',1],['topic','主题','text'],['kind','类型','select',0,['文档','图片']],['date','日期','date'],['url','链接','text']],
  survey:[['name','问卷名称','text',1],['date','填写日期','date'],['score','结果','text'],['note','备注','text']],
  trial:[['date','试听日期','date',1],['subject','科目','text'],['teacher','老师','text'],['result','结果','text'],['note','备注','text']],
  projectResult:[['name','项目 / 赛事名称','text',1],['result','结果 / 奖项','text',1],['kind','结果类型','select',0,['获奖','晋级','入围','完赛','其他']],['owner','归属','select',0,['个人','团队','待确认']],['date','结果日期','date'],['note','备注','textarea']]
};
const SA_ARRAY={class:'classes',score:'scores',homework:'homeworkFiles',consume:'consume',comm:'logs',goods:'goods',payment:'payments',file:'files',survey:'surveys',trial:'trials',projectResult:'projectResults'};
const SA_KIND_LABEL={class:'班级',score:'成绩',homework:'作业',consume:'课消',comm:'沟通',goods:'物品',payment:'交费',file:'附件',survey:'问卷',trial:'试听',projectResult:'项目结果'};
/* V5：服务状态可在档案里修改（含签约/结项日期） */
function openServiceStatusEditor(s){
  if(!s)return;
  openModal('修改服务状态 · '+s.name,
    `<div class="sa-form">
      <label class="sa-form-row full"><span>服务状态</span><select id="saStatusSel">${SERVICE_STATUS.map(x=>`<option ${x===(s.serviceStatus||'服务中')?'selected':''}>${x}</option>`).join('')}</select></label>
      <label class="sa-form-row"><span>签约日期</span><input type="date" id="saSignDate" value="${s.signDate||''}"></label>
      <label class="sa-form-row"><span>结项日期</span><input type="date" id="saEndDate" value="${s.endDate||''}"></label>
      <div class="note-box sa-form-row full">状态改为「正常结项」且未填结项日期时，系统自动填今天；当月新签 / 结项按这两个日期统计。</div>
    </div>`,
    [{t:'取消',cls:'btn-ghost',fn:closeModal},{t:'保存',cls:'btn-primary',fn:()=>{
      s.serviceStatus=$('#saStatusSel').value;
      s.signDate=$('#saSignDate').value;
      s.endDate=$('#saEndDate').value;
      if(s.serviceStatus==='正常结项'&&!s.endDate)s.endDate=today();
      save();openStudent(s.id);toast('服务状态已更新');
    }}]);
}
function saRecordList(s,kind){
  if(kind==='class')return [{name:s.className,teacher:s.manager,term:'',status:'在读'}];
  return s[SA_ARRAY[kind]]||[];
}
function saOpenEditor(kind,idx){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const defs=SA_FIELDS[kind]; if(!defs)return;
  const list=saRecordList(s,kind), rec=list[idx!=null?+idx:-1]||{};
  /* V37：项目结果每次打开编辑器都清掉上一次未保存的上传，避免误带文件 */
  if(kind==='projectResult'){saFileCache.delete('pending');saFileCache.delete('certUrl');}
  const isCert=kind==='projectResult';
  const uploadRow=['homework','file','score','projectResult'].includes(kind)
    ? `<div class="sa-form-row full"><span>${isCert?'证书上传':(kind==='score'?'考试文件 / 截图存档':'上传本地文件')}</span>
        <label class="sa-upload-drop" id="saUploadDrop"${isCert?' data-cert="1"':''}>
          <input type="file" id="saUploadFile" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp">
          <b>点击选择文件，或拖拽文件到此处，或 Ctrl+V 粘贴截图</b>
          <small>${isCert?'支持 PDF / Word / 图片':'支持 PDF / Word / 图片；图片 ≤200KB 直接存本地可预览，较大文件仅登记名称'}</small>
        </label>
        <small id="saUploadHint" class="sa-upload-hint">${(rec.url||rec.certKey)?'当前已有证书附件':''}</small>
      </div>`
    : '';
  /* V7：沟通类型填写记忆 —— 新增沟通自动带入上次类型，并提供历史类型下拉 */
  const commMemory=state.commTypeMemory||[];
  const commHint=kind==='comm'?`<div class="sa-comm-memory"><b>沟通类型已记忆</b>：新增沟通自动带入上次填写的「${saEsc(commMemory[0]||'课后反馈')}」，可直接修改或点输入框选历史类型，不用每次重打一遍。</div>`:'';
  /* V26：考试类型自定义值回显 —— 原类型不在预设项里时，下拉落到「其他（填空）」并把原值放进自定义框 */
  const scoreTypeOpts=['前测','期中测','期末测','阶段测','其他（填空）'];
  const recType=String(rec.type||'');
  const isCustomType=kind==='score'&&recType&&!scoreTypeOpts.includes(recType);
  const shownType=kind==='score'?(isCustomType?'其他（填空）':(recType||'前测')):null;
  const body=uploadRow+commHint+defs.map(f=>{
    const [k,lb,type,req,opts]=f;
    let val=rec[k]!=null?rec[k]:(type==='date'?today():'');
    if(kind==='comm'&&k==='t'&&idx==null&&!val)val=commMemory[0]||'课后反馈'; /* V7 记忆默认值 */
    if(kind==='projectResult'&&k==='name'&&idx==null&&!val)val=s.program||''; /* V37：默认带出当前在服务竞赛名称，可手动改 */
    if(kind==='score'&&k==='type')val=shownType;
    if(kind==='score'&&k==='typeOther'&&isCustomType)val=recType;
    if(type==='select')return `<label class="sa-form-row"><span>${lb}</span><select data-saf="${k}"${kind==='score'&&k==='type'?' id="saScoreType"':''}>${opts.map(o=>`<option ${o===val?'selected':''}>${o}</option>`).join('')}</select></label>`;
    if(type==='textarea')return `<label class="sa-form-row full"><span>${lb}${req?' *':''}</span><textarea data-saf="${k}" rows="3">${saEsc(val)}</textarea></label>`;
    if(kind==='score'&&k==='typeOther')return `<label class="sa-form-row" id="saTypeOtherRow" style="display:none"><span>${lb}</span><input data-saf="typeOther" type="text" value="${saEsc(val)}" placeholder="如 校内月考 / 模考（自定义）"></label>`;
    const isCommType=kind==='comm'&&k==='t';
    return `<label class="sa-form-row"><span>${lb}${req?' *':''}</span><input data-saf="${k}" type="${type}" value="${saEsc(val)}"${isCommType?' list="saCommTypes" placeholder="可直接输入或从历史类型中选择"':''}></label>`;
  }).join('')+(kind==='comm'?`<datalist id="saCommTypes">${commMemory.map(t=>`<option value="${saEsc(t)}"></option>`).join('')}</datalist>`:'');
  const verb=(kind==='homework'||kind==='file')&&idx==null?'上传':(idx!=null?'编辑':'新增');
  const doSave=async(alsoWrong)=>{
        const uploadFile=saFileCache.get('pending');
        const out={...rec}; let ok=true;   // 保留课消等记录的自动匹配字段（二次修改不丢）
        defs.forEach(f=>{
          const [k,lb,type,req]=f, el=$('[data-saf="'+k+'"]'); const v=el?el.value.trim():'';
          if(req&&!v){ok=false;}
          out[k]=v;
        });
        if(!ok){toast('请填写必填项');return;}
        if(['homework','file','score'].includes(kind)&&$('#saUploadHint')?.textContent.includes('已就绪')){
          out.fileName=$('[data-saf="name"]')?.value||'附件';
        }
        /* V26：考试类型选「其他（填空）」时用自定义值；排名按同类型+同项目+同科目自动计算 */
        if(kind==='score'){
          if(out.type==='其他（填空）')out.type=(out.typeOther||'其他').trim()||'其他';
          delete out.typeOther;   /* 自定义框仅用于录入，不随记录保存 */
          const rk=calcScoreRank(s,out); if(rk)out.rank=rk;
        }
        /* V7：保存沟通后把本次类型提到记忆最前，下次新增自动带入 */
        if(kind==='comm'&&out.t){
          const ct=String(out.t).trim();
          state.commTypeMemory=[ct,...(state.commTypeMemory||[]).filter(x=>x!==ct)].slice(0,20);
        }
        const arrKey=SA_ARRAY[kind];
        if(kind==='class'&&idx==null){s.classes=s.classes||[{name:s.className,teacher:s.manager,term:'',status:'在读'}];s.classes.push(out);}
        else if(kind==='class'){s.classes[+idx]=out;if(+idx===0)s.className=out.name;}
        else {s[arrKey]=s[arrKey]||[]; if(idx!=null)s[arrKey][+idx]=out; else s[arrKey].push(out);}
        if(uploadFile&&['homework','file','score'].includes(kind)){
          saFileCache.set(out.url||('local://'+out.name),uploadFile);
          saFileCache.delete('pending');
        }
        /* V37：证书上传 → 自动写入「附件」，命名 学生姓名-竞赛名称-奖项-年份 */
        if(kind==='projectResult'&&uploadFile){
          const year=String(out.date||today()).slice(0,4)||String(new Date().getFullYear());
          const certName=[s.name,out.name,out.result,year].map(x=>String(x||'').trim()).join('-');
          const certUrl=await readSADataUrl(uploadFile);
          const files=s.files||(s.files=[]);
          if(rec.certKey){const j=files.findIndex(f=>f.certKey===rec.certKey);if(j>=0)files.splice(j,1);} /* 编辑重传替换旧证书，避免堆积 */
          const certKey=rec.certKey||('cert-'+Date.now()+'-'+Math.random().toString(36).slice(2,7));
          files.push({name:certName,topic:'项目证书',kind:/^image\//.test(uploadFile.type||'')?'图片':'文档',date:out.date||today(),url:certUrl,fileName:uploadFile.name||'',certKey});
          out.certKey=certKey;
          if(certUrl)out.certUrl=certUrl;else delete out.certUrl;
          saFileCache.delete('pending');
        }
        save();closeModal();openStudent(s.id);
        const tabMap={homework:'homework',file:'files',consume:'consume',score:'scores',class:'classes',comm:'comm',goods:'goods',payment:'payment',survey:'survey',trial:'trial',projectResult:'scores'};
        saTab=tabMap[kind]||'scores';saSub='records';rerenderSATab();toast('已保存');
        if(alsoWrong){
          if(!uploadFile){toast('请先选择要识别的作业文件');return;}
          openWrongWorkbench(s);
          WR_WB.fromHomework=true;
          wrIngest([uploadFile],false);
        }
  };
  const btns=[{t:'取消',cls:'btn-ghost',fn:closeModal},
    {t:'保存',cls:(kind==='homework'&&idx==null)?'btn-ghost':'btn-primary',fn:()=>doSave(false)}];
  if(kind==='homework'&&idx==null)btns.push({t:'保存并识别错题',cls:'btn-primary',fn:()=>doSave(true)});
  openModal(verb+(SA_KIND_LABEL[kind]||kind)+' · '+s.name,
    `<div class="sa-form">${body}</div>`,btns);
  /* V26：考试类型选「其他（填空）」才显示自定义输入框 */
  if(kind==='score'){
    const sel=$('#saScoreType'), row=$('#saTypeOtherRow');
    if(sel&&row){
      const sync=()=>{row.style.display=sel.value==='其他（填空）'?'':'none';};
      sel.onchange=sync; sync();
    }
  }
}
function saDeleteRec(kind,idx){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const arrKey=SA_ARRAY[kind];
  openModal('确认删除', '<div class="sa-confirm">确定要删除这条记录吗？删除后不可恢复。</div>',[
    {t:'取消',cls:'btn-ghost',fn:closeModal},
    {t:'确认删除',cls:'btn-primary',fn:()=>{
      if(kind==='projectResult'){
        const rec=(s.projectResults||[])[+idx];
        if(rec&&rec.certKey){const fs=s.files||[];const j=fs.findIndex(f=>f.certKey===rec.certKey);if(j>=0)fs.splice(j,1);}
        (s.projectResults||[]).splice(+idx,1);
      }
      else if(kind==='class'){(s.classes||[]).splice(+idx,1);}
      else (s[arrKey]||[]).splice(+idx,1);
      save();closeModal();openStudent(s.id);toast('已删除');
    }}
  ]);
}
function rerenderSATab(){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const box=$('#saTabs'); if(box) $$('[data-satab]',box).forEach(b=>b.classList.toggle('active',b.dataset.satab===saTab));
  const c=$('#saContent'); if(c) c.innerHTML=studentTabContent(s);
  wrHydrate();
}
function openStudent(id){
  const s=state.students.find(x=>x.id===id); if(!s)return;
  saStudentId=id; saTab='scores'; saSub='records'; saCalMonthOffset=0;
  openModal('学生档案 · '+s.name, studentArchiveHTML(s), [
    {t:'一键下载结项报告（含附件）',cls:'btn-primary',fn:()=>downloadFinalReport(s.id)},
    {t:'查看星级判定',cls:'btn-ghost',fn:()=>{ratingTarget=s.id;closeModal();navigate('rating');}},
    {t:'生成学习报告',cls:'btn-ghost',fn:()=>{closeModal();navigate('reports');setTimeout(()=>{const el=$('#cfgStudent');if(el)el.value=s.id;},0);}}
  ],{wide:true});
  wrHydrate();
}

/* ---------- V7：一键下载结项报告（含附件） ----------
   汇总学生档案全部内容：基本信息 / 班级 / 课表 / 成绩 / 作业 / 课消 / 沟通 /
   物品 / 交费 / 任务清单 / 试听 / 升降星留痕 / 附件清单与内容，导出为 Word 可打开的 .doc */
function finalReportHTML(s){
  const E=saEsc, cp=courseProgress(s), ev=evalOf(s);
  const starName=['待定档','一星学员','二星学员','三星学员'][s.star]||'待定档';
  const d=v=>v?String(v):'—';
  const table=(head,rows,empty)=>rows.length
    ? `<table><thead><tr>${head.map(h=>`<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${E(c==null||c===''?'—':c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : `<p class="empty">${E(empty||'（暂无记录）')}</p>`;
  const sec=(title,body)=>`<h2>${E(title)}</h2>${body}`;
  const kv=(l,v)=>`<tr><th>${E(l)}</th><td>${E(v==null||v===''?'—':v)}</td></tr>`;
  const info=sec('一、学生基本信息',`<table class="info"><tbody>${[
    ['学号',s.sid],['姓名',s.name],['手机号码',s.phone],['学管师',s.manager],['销售',s.seller],['渠道',s.channel],
    ['就读学校',s.school],['学员类别',CAT_LABEL[catOf(s)]],['辅导科目',(s.subjects||[]).join(' / ')],['导师',s.mentor],
    ['考期',d(s.examDate)],['服务状态',s.serviceStatus||'服务中'],['签约日期',d(s.signDate)],['结项日期',d(s.endDate)],
    ['开课通知',d(s.startNotice)],['当前星级',starName+' · 加权 '+ev.total+' 分'],['标签',(s.tags||[]).join(' / ')],
    ['下次课作业',s.nextHomework],['课程进度',cp.done+' / '+cp.total+' 节（'+cp.pct+'%）']
  ].map(([l,v])=>kv(l,v)).join('')}</tbody></table>`);
  const classes=sec('二、就读班级',(s.classes||[]).length
    ? table(['班级名称','授课老师','学期','状态'],(s.classes||[]).map(c=>[c.name,c.teacher,c.term,c.status]))
    : table(['班级名称','竞赛','阶段','学管'],[[s.className,s.program,s.stage,s.manager]]));
  const schedule=sec('三、课表',table(['上课日期','星期','时段','课程 / 课节','授课老师','状态'],
    (s.schedule||[]).map(c=>[d(c.date),c.week,c.time,c.name,c.teacher,c.status]),'（暂无课表记录）')
    +(s.timetableLink?`<p class="empty">教务系统课表：${E(s.timetableLink)}</p>`:''));
  const scores=sec('四、成绩记录',table(['考试名称','类型','科目','项目','成绩','排名','考试日期','备注'],
    (s.scores||[]).map(r=>[r.name,r.type,r.subject,r.item,r.score,r.rank,d(r.date),r.note])));
  const homework=sec('五、作业记录',table(['作业文件','主题','类型','提交日期','作业评价 / 备注','附件地址'],
    (s.homeworkFiles||[]).map(f=>[f.name,f.topic,f.kind==='image'?'图片':'文档',d(f.date),f.eval||'—',f.url])));
  const consume=sec('六、课消明细',table(['核销日期','课节名称','上课时间','课时','导师','出勤情况','备注'],
    (s.consume||[]).map(c=>[d(c.date),c.lesson,c.time,c.lessons,c.teacher,c.attendance||c.status||'已核销',c.note])));
  const comm=sec('七、沟通记录',table(['沟通日期','沟通类型','沟通内容'],
    (s.logs||[]).map(l=>[d(l.date),l.t,l.c])));
  const goods=sec('八、物品登记',table(['物品','数量','登记日期','备注'],
    (s.goods||[]).map(g=>[g.name,g.qty,d(g.date),g.note])));
  const payment=sec('九、交费记录',table(['交费日期','金额','项目','方式','备注'],
    (s.payments||[]).map(p=>[d(p.date),p.amount,p.item,p.method,p.note])));
  const taskList=sec('十、学生待完成清单',table(['任务模块','任务类型','任务名称','执行说明','截止日期','时限'],
    studentTaskItems(s).filter(x=>!x.done).map(x=>[lbOfModule(x.module),x.type,x.title,x.note,d(x.due),
      isPast(x.due)?'逾期 '+Math.abs(daysUntil(x.due))+' 天':(daysUntil(x.due)===0?'今天截止':'剩 '+daysUntil(x.due)+' 天')]),
    '（该学生暂无待完成任务）'));
  const trial=sec('十一、试听记录',table(['试听日期','科目','老师','结果','备注'],
    (s.trials||[]).map(x=>[d(x.date),x.subject,x.teacher,x.result,x.note])));
  const history=sec('十二、升降星留痕',table(['日期','变动','原因'],
    (s.history||[]).map(h=>[d(h.date),h.from+'星 → '+h.to+'星',h.reason])));
  /* 附件：清单 + 链接 + 图片内嵌，确保报告「含附件」 */
  const files=s.files||[];
  const fileList=sec('十三、附件清单（共 '+files.length+' 个）',table(['附件名称','主题','类型','日期','附件地址 / 说明'],
    files.map(f=>[f.name,f.topic,f.kind==='image'?'图片':'文档',d(f.date),
      (f.url&&!/^local:\/\//.test(f.url))?(/^data:image\//.test(f.url)?'图片已内嵌于下方':f.url):'本地文件（请在平台附件区查看原文件）'])));
  const fileDetail=files.length?`<h2>十四、附件内容</h2>`+files.map((f,i)=>{
    const url=String(f.url||'');
    const link=url&&!/^local:\/\//.test(url)?`<a href="${E(url)}">${/^data:image\//.test(url)?'打开 / 下载该附件':'打开附件链接'}</a>`:'<span>本地文件，未存网络地址</span>';
    const embed=/^data:image\//.test(url)?`<br><img src="${E(url)}" style="max-width:420px;max-height:300px;border:1px solid #cfdcd5">`:'';
    return `<div class="att"><div class="att-name">${i+1}. ${E(f.name)} <span>${E(f.topic||'综合')} · ${E(f.kind==='image'?'图片':'文档')} · ${E(d(f.date))}</span></div><div class="att-link">${link}</div>${embed}</div>`;
  }).join(''):'';
  return `<h1>学生结项报告</h1><div class="sub">${E(s.name)} · ${E(s.sid)} · 生成日期 ${E(today())}</div>
    <p class="callout">本报告由「学习管理平台 · 学生档案」一键生成，汇总档案全部内容，并含附件清单与链接（图片类附件已内嵌）。</p>
    ${info}${classes}${schedule}${scores}${homework}${consume}${comm}${goods}${payment}${taskList}${trial}${history}${fileList}${fileDetail}`;
}
function downloadFinalReport(id){
  const s=state.students.find(x=>x.id===id); if(!s)return;
  const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>结项报告 - ${saEsc(s.name)}</title><style>
    @page{size:A4;margin:2cm}
    body{font-family:"Microsoft YaHei",SimSun,sans-serif;font-size:11pt;line-height:1.7;color:#1f2d28}
    h1{text-align:center;font-size:20pt;color:#0b6c46;margin:0 0 4pt}
    .sub{text-align:center;color:#7d8b85;font-size:10pt;margin-bottom:14pt}
    h2{border-left:4px solid #00b578;padding-left:8pt;font-size:13pt;color:#0b6c46;margin:16pt 0 7pt}
    table{border-collapse:collapse;width:100%;margin-bottom:8pt}
    th,td{border:1px solid #cfdcd5;padding:5pt 7pt;font-size:10pt;vertical-align:top}
    thead th{background:#eef7f2;color:#0b6c46;font-weight:600;text-align:left;white-space:nowrap}
    .info th{width:110pt;background:#eef7f2;color:#0b6c46;text-align:left}
    .callout{background:#eef7f2;padding:8pt;border-left:3px solid #00b578;font-size:10pt}
    .empty{color:#7d8b85;font-size:10pt}
    .att{border:1px solid #cfdcd5;border-radius:4pt;padding:7pt 9pt;margin-bottom:7pt}
    .att-name{font-weight:700}.att-name span{font-weight:400;color:#7d8b85;font-size:9pt;margin-left:6pt}
    .att-link{font-size:9.5pt;word-break:break-all;margin-top:3pt}
    .foot{border-top:1px solid #cfdcd5;margin-top:18pt;padding-top:7pt;font-size:9pt;color:#7d8b85;text-align:center}
    </style></head><body>${finalReportHTML(s)}<div class="foot">学习管理平台 · 学生结项报告 · ${saEsc(today())} · 含附件清单与链接</div></body></html>`;
  downloadBlob('\ufeff'+html,`结项报告_${s.name}_${today()}.doc`,'application/msword');
  toast('结项报告已下载（含附件清单与链接）');
}

/* ---------- 导出 ---------- */
function currentReportPaper(){return $('#reportPaper');}
function printReport(){const p=currentReportPaper();if(!p){toast('请先生成报告');return;}$('#printArea').innerHTML=p.outerHTML;window.print();}
function exportWord(){
  const p=currentReportPaper();if(!p){toast('请先生成报告');return;}
  const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>
    body{font-family:"Microsoft YaHei";font-size:12pt;line-height:1.7}h1{text-align:center;font-size:20pt}h2{border-left:4px solid #2fa37a;padding-left:8px;font-size:14pt}
    table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6pt}.callout{background:#eef7f2;padding:8pt}
    </style></head><body>${p.innerHTML}</body></html>`;
  downloadBlob('\ufeff'+html,'学习报告.doc','application/msword');toast('Word 已导出');
}
function reportAsMarkdown(){
  const p=currentReportPaper();if(!p)return '';
  const lines=[];p.querySelectorAll('h1,h2,p,tr').forEach(el=>{
    if(el.tagName==='H1')lines.push('# '+el.textContent.trim());
    else if(el.tagName==='H2')lines.push('## '+el.textContent.trim());
    else if(el.tagName==='P')lines.push(el.textContent.trim());
    else {const cells=Array.from(el.children).map(c=>c.textContent.trim());if(cells.length)lines.push('| '+cells.join(' | ')+' |');}
  });
  return lines.join('\n');
}
function copyMarkdown(){const md=reportAsMarkdown();if(!md){toast('请先生成报告');return;}copyText(md);}
function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(()=>toast('已复制到剪贴板')).catch(()=>fallbackCopy(t));}else fallbackCopy(t);}
function fallbackCopy(t){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('已复制');}catch(e){}ta.remove();}
function downloadBlob(content,name,type){const b=new Blob([content],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(u);}

function openModal(title,body,buttons=[],opts={}){
  $('#modalTitle').textContent=title;$('#modalBody').innerHTML=body;
  $('#modal').classList.toggle('modal-wide',!!opts.wide);
  $('#modalBody').classList.toggle('modal-body-flush',!!opts.wide);
  const foot=$('#modalFoot');foot.innerHTML='';
  buttons.forEach((b,i)=>{const el=document.createElement('button');el.className='btn '+(b.cls||'btn-ghost');el.textContent=b.t;el.onclick=b.fn;foot.appendChild(el);});
  $('#modalBackdrop').classList.add('show');$('#modal').classList.add('show');
}
function closeModal(){$('#modalBackdrop').classList.remove('show');$('#modal').classList.remove('show','modal-wide');$('#modalBody').classList.remove('modal-body-flush');}
let toastTimer;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);}

/* ---------- INIT ---------- */
function init(){
  hoursRangeInit();   /* V26e：课时统计时间维度默认值 */
  const bm=$('#brandMark'); if(bm) bm.innerHTML=ICON.book(22);
  $('#syncTime').textContent=state.lastSync||'--:--';
  $('#navStudentCount').textContent=state.students.length;
  const openTasks=(state.competitions||[]).filter(c=>c.status==='on').reduce((n,c)=>n+c.tasks.length,0);
  if($('#navTaskCount'))$('#navTaskCount').textContent=openTasks;
  $('#btnReset').onclick=()=>{openModal('重置数据',`<div style="font-size:13px;color:var(--ink2)">确认恢复示例数据？你在本工作台的本地改动将丢失。</div>`,[
    {t:'取消',cls:'btn-ghost',fn:closeModal},
    {t:'确认重置',cls:'btn-primary',fn:()=>{localStorage.removeItem(LS_KEY);location.reload();}}
  ]);};
  $('#btnQuickReport').onclick=()=>navigate('reports');
  $('#modalClose').onclick=closeModal;$('#modalBackdrop').onclick=closeModal;
  navigate('dashboard');
  setTimeout(()=>{ try{csAutoSync();}catch(e){} },3500);   /* V30：后台低频增量探测，失败只记原因 */
}
init();

/* ============================================================
   V29 赛事官方节点自动同步（内置官方节点库 + 可选在线抓取 → 人工复核）
   · 视图样式不变：仅在解读页工具栏加一个按钮，节点沿用原时间线渲染
   · 手动编辑权限完整保留：节点仍可增删改，同步源网址可手工修改
   ============================================================ */
let CS_SYNC={cid:'',rows:[]};
function csSourceOf(comp){
  if(!comp)return null;
  return (window.COMP_SOURCES||[]).find(s=>s.name===comp.srcName||s.name===comp.name)||null;
}
function csSyncUrls(comp){
  const list=(comp?.syncMeta?.sources||[]).filter(u=>/^https?:\/\//i.test(u));
  if(list.length)return list;
  return (comp?.websites||[]).map(w=>w.url).filter(u=>/^https?:\/\//i.test(u));
}
/* 在线抓取：走可读文本代理，规避浏览器跨域；失败静默回退内置节点库 */
async function csFetchText(url){
  const prox=[u=>'https://r.jina.ai/'+u,u=>'https://api.allorigins.win/raw?url='+encodeURIComponent(u)];
  for(const mk of prox){
    try{
      const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),8000);
      const r=await fetch(mk(url),{signal:ctl.signal});clearTimeout(tm);
      if(r.ok){const t=await r.text();if(t&&t.length>300)return t;}
    }catch(e){}
  }
  return '';
}
const CS_MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12,
  january:1,february:2,march:3,april:4,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
/* 从官网纯文本中抽出「含日期、且属于节点语义」的行，作为待复核候选 */
function csExtractDates(text,url){
  const out=[],seen=new Set();
  const kw=/\b(date|deadline|registration|exam|time|schedule|result|close|due|opens?)\b|报名|截止|考试|发布|成绩/i;
  String(text||'').split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim())
    .filter(x=>x.length>3&&x.length<220&&kw.test(x)).forEach(ln=>{
      let y='',m='',d='';
      let mt=ln.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
      if(mt){y=mt[1];m=mt[2];d=mt[3];}
      if(!y){
        mt=ln.match(/\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(\d{4})\b/);
        if(mt&&CS_MON[mt[1].toLowerCase()]){m=CS_MON[mt[1].toLowerCase()];d=mt[2];y=mt[3];}
      }
      if(!y){
        mt=ln.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})\.?\s+(\d{4})\b/);
        if(mt&&CS_MON[mt[2].toLowerCase()]){d=mt[1];m=CS_MON[mt[2].toLowerCase()];y=mt[3];}
      }
      if(!y)return;
      const iso=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return;
      const label=/deadline|报名|截止/i.test(ln)?'报名截止 / DDL':/result|成绩|出分/i.test(ln)?'成绩公布':'官方节点 / 考试';
      const name=`${label} · ${ln.slice(0,26)}`;
      const key=iso+'|'+name; if(seen.has(key))return; seen.add(key);
      out.push({n:name,date:iso,src:'fetch',note:ln.slice(0,90),url});
    });
  return out.slice(0,30);
}
function csRowHTML(r,i){
  const tag=r.src==='verified'?'<span class="tag sm green">官网已核实</span>'
    :r.src==='fetch'?'<span class="tag sm blue">在线抓取</span>'
    :'<span class="tag sm amber">待填 DDL</span>';
  return `<tr data-csrow="${i}" data-src="${saEsc(r.src||'fetch')}">
    <td style="width:34px"><input type="checkbox" class="cs-pick" ${r.date?'checked':''}></td>
    <td><input class="form-input cs-name" style="width:100%;min-width:0" value="${saEsc(r.n)}"></td>
    <td style="width:138px"><input type="date" class="form-input cs-date" value="${saEsc(r.date||'')}"></td>
    <td style="width:88px">${tag}</td>
    <td style="font-size:10.5px;color:var(--ink3);max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${saEsc(r.note||r.url||'')}">${saEsc(r.note||r.url||'内置节点库')}</td>
  </tr>`;
}
function openNodeSync(){
  const comp=compById(activeComp); if(!comp)return;
  const src=csSourceOf(comp);
  CS_SYNC={cid:comp.id,rows:(src?src.nodes:[]).map(n=>({
    n:n.n,date:n.date||'',src:n.src||'pending',zone:n.zone||'',
    note:n.date?(n.src==='fetch'?'在线抓取 · 待复核':(n.zone+' · 官网核实 DDL'))
      :(n.reason||(n.zone+' · 待填 DDL')),
    url:n.site||'',candidates:(n.candidates||[]).map(c=>c.date)
  }))};
  const urls=csSyncUrls(comp);
  const bodyHtml=`<div class="dm-form">
    <div class="field"><label>抓取源</label>
      <textarea id="csUrls" class="dm-textarea" rows="2" placeholder="https://...">${saEsc(urls.join('\n'))}</textarea></div>
    <div style="display:flex;align-items:center;gap:9px;margin:0 0 9px">
      <button type="button" class="btn btn-ghost btn-sm" id="csFetch">在线抓取官网</button>
      <span id="csFetchStat" style="font-size:11px;color:var(--ink3)">内置节点库 ${CS_SYNC.rows.length} 条${src?'':' · 未匹配清单'}</span>
    </div>
    <div class="im-table-wrap" style="max-height:46vh;overflow:auto"><table class="tbl">
      <thead><tr><th></th><th>节点名称（可改）</th><th>日期 / DDL（可改）</th><th>来源</th><th>依据</th></tr></thead>
      <tbody id="csRows">${CS_SYNC.rows.map(csRowHTML).join('')||'<tr><td colspan="5" style="text-align:center;color:var(--ink3);padding:16px">暂无候选节点，点「在线抓取官网」或手动添加节点</td></tr>'}</tbody>
    </table></div>
  </div>`;
  openModal('同步官方节点 · '+comp.name,bodyHtml,[
    {t:'取消',cls:'btn-ghost',fn:closeModal},
    {t:'一键同步全部赛事',cls:'btn-ghost',fn:()=>csSyncAll()},
    {t:'采纳到当前赛事',cls:'btn-primary',fn:()=>csCommit()}
  ],{wide:true});
}
async function csOnlineFetch(){
  const stat=$('#csFetchStat'),btn=$('#csFetch'); if(!stat)return;
  const urls=($('#csUrls')?.value||'').split(/\r?\n/).map(x=>x.trim()).filter(u=>/^https?:\/\//i.test(u)).slice(0,2);
  if(!urls.length){stat.textContent='请先填写至少一个官网网址';return;}
  if(btn){btn.disabled=true;btn.textContent='抓取中…';}
  let added=0;
  for(const u of urls){
    stat.textContent='正在抓取 '+u.slice(0,52)+' …';
    const txt=await csFetchText(u);
    const hits=txt?csExtractDates(txt,u):[];
    hits.forEach(h=>{ if(CS_SYNC.rows.some(r=>r.date===h.date&&r.n===h.n))return; CS_SYNC.rows.push(h);added++; });
  }
  const tb=$('#csRows');
  if(tb){
    tb.querySelectorAll('tr[data-csrow]').forEach(tr=>{
      const i=+tr.dataset.csrow;
      tr.querySelector('.cs-name').value=CS_SYNC.rows[i]?.n||'';
      tr.querySelector('.cs-date').value=CS_SYNC.rows[i]?.date||'';
      tr.querySelector('.cs-pick').checked=!!CS_SYNC.rows[i]?.date;
    });
    for(let i=tb.querySelectorAll('tr[data-csrow]').length;i<CS_SYNC.rows.length;i++)tb.insertAdjacentHTML('beforeend',csRowHTML(CS_SYNC.rows[i],i));
  }
  stat.textContent=added?`新增 ${added} 条候选`:'在线抓取未取到日期';
  if(btn){btn.disabled=false;btn.textContent='在线抓取官网';}
}
function csCommit(){
  const comp=compById(CS_SYNC.cid); if(!comp)return;
  const trs=Array.from(document.querySelectorAll('#csRows tr[data-csrow]'));
  let added=0;
  trs.forEach(tr=>{
    const ck=tr.querySelector('.cs-pick'); if(!ck||!ck.checked)return;
    const name=tr.querySelector('.cs-name').value.trim(), date=tr.querySelector('.cs-date').value;
    if(!name||!date)return;                       /* 未填日期的候选不入库 */
    if(comp.nodes.some(x=>x.n===name&&x.date===date))return;
    /* 同名待定节点：补上日期而非新增，避免重复 */
    const blank=comp.nodes.find(x=>x.n===name&&!x.date);
    if(blank){blank.date=date;blank.src=tr.dataset.src||'fetch';blank.syncedAt=today();blank.edited=true;added++;return;}
    comp.nodes.push({n:name,date,done:false,auto:true,edited:true,
      src:tr.dataset.src||'fetch',syncedAt:today()}); added++;
  });
  if(!added){toast('请勾选并填写日期后再采纳');return;}
  comp.nodes.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
  comp.syncMeta=comp.syncMeta||{}; comp.syncMeta.lastSync=today();
  save();closeModal();$('#content').innerHTML=renderEvents();bindPage();
  toast(`已导入 ${added} 个官方节点，请在时间线上复核`);
}
function csSyncAll(){
  let comps=0,nodes=0;
  (state.competitions||[]).forEach(comp=>{
    const src=csSourceOf(comp); if(!src)return;
    let n=0;
    (src.nodes||[]).filter(x=>(x.src==='verified'||x.src==='fetch')&&x.date).forEach(x=>{
      if(comp.nodes.some(y=>y.n===x.n&&y.date===x.date))return;
      comp.nodes.push({n:x.n,date:x.date,done:false,auto:true,edited:true,src:'verified',syncedAt:today()}); n++;
    });
    if(n){comp.nodes.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
      comp.syncMeta=comp.syncMeta||{};comp.syncMeta.lastSync=today();comps++;nodes+=n;}
  });
  save();closeModal();$('#content').innerHTML=renderEvents();bindPage();
  toast(nodes?`已同步 ${comps} 个赛事、共 ${nodes} 个官网节点，请复核`:'暂无可同步的新节点（已全部同步或官网未取到确定日期）');
}
function csReviewNode(i){
  const comp=compById(activeComp); if(!comp||!comp.nodes[i])return;
  delete comp.nodes[i].review; save();
  $('#content').innerHTML=renderEvents();bindPage();toast('已复核通过');
}

/* ============================================================
   V30 数据缺口报告：抓不到的一律列出来 + 说明原因 + 交给用户确认
   ============================================================ */
let CS_GAPS=[], CS_GAP_FILTER='all';
const CS_GAP_TYPES=[
  ['all','全部'],['notpublished','官网未公布'],['blocked','反爬拦截'],
  ['spa','SPA 动态'],['network','网络不可达'],['badurl','网址无效'],
  ['archive','往届存档'],['rolling','滚动赛制'],['rule','规则待补']
];
function nodeSrcTip(n){
  if(!n)return '';
  if(!n.date)return n.reason||'该节点的官方 DDL 尚未取到';
  if(n.src==='fetch')return '在线抓取 · 待复核｜依据：'+(n.evidence||'官网页面');
  if(n.src==='verified')return '官网已核实日期';
  if(n.edited)return '人工填写';
  return '日期来源：'+(n.src||'未标注');
}
function compDataGaps(){
  const out=[];
  (state.competitions||[]).forEach(c=>{
    (c.nodes||[]).forEach((n,i)=>{
      if(n.date)return;
      out.push({cid:c.id,comp:c.name,cat:c.catGroup||'',zone:n.zone||'',idx:i,
        node:n.n,reason:n.reason||'未标注原因，需人工确认',site:n.site||'',
        reasonType:n.reasonType||'notpublished',timeline:c.compTimeline||[],
        cycle:c.cycle||'',candidates:n.candidates||[],kind:'node'});
    });
    if(!c.rules||c.rulesSrc==='pending') out.push({
      cid:c.id,comp:c.name,cat:c.catGroup||'',zone:'',idx:-1,node:'赛事规则',
      reason:c.rulesNote||'知识库暂无该赛事规则，需人工补录',
      site:(c.websites||[])[0]?.url||'',cycle:c.cycle||'',candidates:[],
      reasonType:'rule',timeline:c.compTimeline||[],kind:'rule'});
  });
  return out;
}
function csGapRows(){
  return CS_GAPS.map((g,i)=>({g,i}))
    .filter(p=>CS_GAP_FILTER==='all'||p.g.reasonType===CS_GAP_FILTER);
}
function csGapRowHTML(p){
  const {g,i}=p;
  const cand=(g.candidates||[]).map(c=>`<button class="btn btn-ghost btn-sm" data-gapadopt="${i}" data-gapdate="${saEsc(c.date)}" title="${saEsc(c.evidence||'官网页面出现的日期')}" style="padding:2px 7px;font-size:10.5px;margin:1px">${c.date}${c.suggest?' ★':''}</button>`).join('');
  const ops=g.kind==='rule'
    ? `<button class="btn btn-ghost btn-sm" data-gaprule="${saEsc(g.cid)}">编辑规则</button>`
    : `<button class="btn btn-ghost btn-sm" data-gapedit="${i}">补 DDL</button>`;
  /* 官网赛季时间线：只作信息展示，明确区分「举办期/暂定」与 DDL */
  const tl=(g.timeline||[]).length
    ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--line);font-size:10px;color:var(--ink2);line-height:1.65">
         <span style="color:var(--brand);font-weight:600">官网时间线</span>　${g.timeline.map(t=>saEsc(t.label+' '+t.date)+(t.tentative?' <span style="color:var(--warn,#c47f17)">暂定</span>':'')).join(' · ')}
       </div>` : '';
  return `<tr>
    <td style="min-width:120px"><b>${saEsc(g.comp)}</b>
      <div class="ev2-sub">${saEsc(g.cat||'')}${g.zone?' · '+saEsc(g.zone):''}</div>
      ${g.cycle?`<div class="ev2-sub">${saEsc(g.cycle)}</div>`:''}
      ${g.site?`<a href="${saEsc(g.site)}" target="_blank" rel="noopener" style="font-size:10.5px">官网 ↗</a>`:''}</td>
    <td style="min-width:120px">${saEsc(g.node)}</td>
    <td style="font-size:11px;color:var(--ink2);line-height:1.5;min-width:210px">${saEsc(g.reason)}${tl}</td>
    <td style="min-width:104px">${cand||'<span class="muted">—</span>'}</td>
    <td>${ops}</td>
  </tr>`;
}
function openDataGaps(){
  CS_GAPS=compDataGaps();
  const meta=state.compDataMeta||{}, al=state.autoSyncLog;
  const counts={}; CS_GAPS.forEach(g=>{const t=g.reasonType||'notpublished';counts[t]=(counts[t]||0)+1;});
  const filters=`<div style="display:flex;gap:5px;flex-wrap:wrap;margin:0 0 10px">${CS_GAP_TYPES.map(([k,label])=>{
    const n=k==='all'?CS_GAPS.length:(counts[k]||0);
    const on=CS_GAP_FILTER===k?'background:var(--brand);color:#fff;border-color:var(--brand)':'';
    return `<button class="btn btn-ghost btn-sm" data-gapfilter="${k}" style="padding:3px 9px;font-size:10.5px;${on}">${label} ${n}</button>`;
  }).join('')}</div>`;
  const stat=`<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:var(--ink2);margin:0 0 10px">
    <span>快照 ${saEsc(meta.generatedAt||'—')}</span>
    <span>已核实 ${meta.verified||0}</span><span>在线抓取 ${meta.fetched||0}</span>
    <span>待确认 ${CS_GAPS.length}</span><span>抓取站点 ${meta.sitesFetched||0}</span>
    ${al?`<span>浏览器在线同步：${al.ok?'可达':'不可达（'+saEsc(al.reason||'跨域限制')+'）'}</span>`:''}
  </div>`;
  const rows=csGapRows();
  const empty=`<tr><td colspan="5" style="text-align:center;color:var(--ink3);padding:20px">${CS_GAPS.length?'该分类暂无缺口':'全部节点已补齐'}</td></tr>`;
  const body=`<div class="dm-form">${stat}${filters}
    <div class="im-table-wrap" style="max-height:58vh;overflow:auto"><table class="tbl">
      <thead><tr><th>赛事</th><th>缺口项</th><th>原因</th><th>官网候选日期（点采纳）</th><th>操作</th></tr></thead>
      <tbody>${rows.map(csGapRowHTML).join('')||empty}</tbody>
    </table></div></div>`;
  openModal('数据缺口 · '+CS_GAPS.length+' 项待确认',body,[
    {t:'导出清单 CSV',cls:'btn-ghost',fn:()=>csExportGaps()},
    {t:'关闭',cls:'btn-primary',fn:closeModal}
  ],{wide:true});
}
function csAdoptCandidate(i,date){
  const g=CS_GAPS[i]; if(!g||g.kind!=='node')return;
  const c=compById(g.cid); if(!c||!c.nodes[g.idx])return;
  const n=c.nodes[g.idx];
  n.date=date; n.src='manual'; n.edited=true; n.reason=''; n.syncedAt=today();
  delete n.candidates;
  c.nodes.sort((a,b)=>String(a.date||'9999').localeCompare(String(b.date||'9999')));
  save();
  $('#content').innerHTML=renderEvents();bindPage();
  openDataGaps();
  toast('已采纳 '+date+'，可在时间线上继续编辑');
}
function csGapEdit(i){
  const g=CS_GAPS[i]; if(!g)return;
  if(g.kind==='rule'){ activeComp=g.cid; openCompInfo(); return; }
  activeComp=g.cid; closeModal();
  $('#content').innerHTML=renderEvents();bindPage();
  openNodeEditor(g.idx);
}
function csGapRule(cid){ activeComp=cid; openCompInfo(); }
function csExportGaps(){
  const head=['赛事','类别','赛区','缺口项','原因分类','原因','官网','赛季周期','官网时间线','候选日期'];
  const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const rows=csGapRows().map(({g})=>[g.comp,g.cat,g.zone,g.node,
    (CS_GAP_TYPES.find(t=>t[0]===g.reasonType)||[])[1]||g.reasonType,
    g.reason,g.site,g.cycle,
    (g.timeline||[]).map(t=>t.label+' '+t.date+(t.tentative?'(暂定)':'')).join(' / '),
    (g.candidates||[]).map(c=>c.date+(c.suggest?'★':'')).join(' / ')]);
  const csv='\uFEFF'+[head,...rows].map(r=>r.map(esc).join(',')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=`赛事数据缺口清单_${today()}.csv`;document.body.appendChild(a);a.click();
  document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast(`已导出 ${rows.length} 条待确认项`);
}
/* 浏览器端低频增量探测：每天一次、只试 2 个站点、失败只记原因不阻塞。
   浏览器受同源策略限制，真正可靠的抓取由离线脚本 tools/refresh-comp-sources.js 完成。 */
async function csAutoSync(){
  const KEY='thinker_cs_autosync_v1';
  try{ if(localStorage.getItem(KEY)===today())return; localStorage.setItem(KEY,today()); }
  catch(e){ return; }
  const urls=[...new Set(compDataGaps().filter(g=>g.kind==='node'&&g.site)
    .map(g=>g.site))].filter(u=>/^https?:\/\//i.test(u)).slice(0,2);
  let ok=0,reason='';
  for(const u of urls){
    try{
      const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),4500);
      const r=await fetch('https://r.jina.ai/'+u,{signal:ctl.signal});clearTimeout(tm);
      if(r.ok){const t=await r.text();if(t&&t.length>300)ok++;else reason='代理返回空内容';}
      else reason='代理 HTTP '+r.status;
    }catch(e){ reason='浏览器跨域 / 代理不可达'; }
  }
  state.autoSyncLog={at:today(),ok,fail:urls.length-ok,reason:ok?'':reason};
  save();
}

/* ================= V27 错题本：识别批改勾叉 → 自动切出错题 → 导出错题集 / 复习资料 ================= */
/* 题图存 IndexedDB（localStorage 只放元数据，避开 5MB 配额） */
let _wrDbP=null;
function wrDB(){
  if(_wrDbP)return _wrDbP;
  _wrDbP=new Promise((res,rej)=>{
    let r;try{r=indexedDB.open('thinker_wrongs',1);}catch(e){rej(e);return;}
    r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('img'))db.createObjectStore('img',{keyPath:'id'});};
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
  });
  return _wrDbP;
}
function wrReq(rw,fn){
  return new Promise(async(res,rej)=>{
    try{
      const db=await wrDB(),tx=db.transaction('img',rw?'readwrite':'readonly'),st=tx.objectStore('img');
      const rq=fn(st); tx.oncomplete=()=>res(rq?rq.result:null); tx.onerror=()=>rej(tx.error);
    }catch(e){rej(e);}
  });
}
async function wrPut(id,data){try{await wrReq(1,st=>st.put({id,data}));}catch(e){}}
async function wrGet(id){try{return await wrReq(0,st=>st.get(id));}catch(e){return null;}}
async function wrDel(id){try{await wrReq(1,st=>st.delete(id));}catch(e){}}
function wrEsc(v){return saEsc(v);}

/* pdf.js 按需加载（cdnjs），解析文字层做切题；拍照件走手选框 */
const WR_PDF_CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let _wrPdfP=null;
function wrLoadPdf(){
  if(_wrPdfP)return _wrPdfP;
  _wrPdfP=new Promise((res,rej)=>{
    const ok=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc=WR_PDF_CDN+'pdf.worker.min.js';res(window.pdfjsLib);}catch(e){rej(e);}};
    if(window.pdfjsLib)return ok();
    const sc=document.createElement('script');sc.src=WR_PDF_CDN+'pdf.min.js';
    sc.onload=ok;sc.onerror=()=>{_wrPdfP=null;rej(new Error('PDF 解析组件加载失败，请检查网络'));};
    document.head.appendChild(sc);
  });
  return _wrPdfP;
}

/* ---- 卷面 → 页面对象 ---- */
async function wrPageFromPdf(page,no){
  const S=2, vp=page.getViewport({scale:S});
  const cv=document.createElement('canvas'); cv.width=Math.round(vp.width); cv.height=Math.round(vp.height);
  await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
  let tc=null; try{ tc=await page.getTextContent(); }catch(e){}
  const a=wrAnalyze(cv,tc,S);
  return {kind:'pdf',no,cv,w:cv.width,h:cv.height,boxes:a.boxes,marks:a.marks,frames:a.frames,anchors:a.anchors,mode:a.mode,tone:a.tone,picks:[],manual:[]};
}
function wrPageFromImage(file,no){
  return new Promise(res=>{
    const img=new Image();
    img.onload=()=>{
      const cap=1800, s=Math.min(1,cap/img.width);
      const cv=document.createElement('canvas');
      cv.width=Math.round(img.width*s); cv.height=Math.round(img.height*s);
      const x=cv.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,cv.width,cv.height);
      x.drawImage(img,0,0,cv.width,cv.height);
      const a=wrAnalyze(cv,null,1);
      res({kind:'img',no,cv,w:cv.width,h:cv.height,boxes:a.boxes,marks:a.marks,frames:a.frames,anchors:a.anchors,mode:a.mode,tone:a.tone,picks:[],manual:[]});
    };
    img.onerror=()=>res(null);
    img.src=URL.createObjectURL(file);
  });
}
function wrCrop(cv,rect,maxW){
  const s=Math.min(1,(maxW||1200)/rect.w);
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(rect.w*s)); c.height=Math.max(1,Math.round(rect.h*s));
  const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
  x.drawImage(cv,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',0.86);
}

/* ---- 录入工作台 ---- */
let WR_WB=null;
function wrKpOptions(){
  const set=new Set(['计算','方程与不等式','函数与图像','几何证明','概率统计','阅读理解','文言文','语法与写作','力学','电学','化学方程式','实验探究']);
  (state.students||[]).forEach(s=>(s.wrongs||[]).forEach(w=>{if(w.kp&&w.kp!=='未分类')set.add(w.kp);}));
  return [...set];
}
function openWrongWorkbench(s){
  WR_WB={sid:s.id,src:'',srcName:'',fromHomework:false,pages:[],ansPages:[]};
  openModal('导入批改卷 · '+s.name,`<div class="wr-wb">
    <div class="wr-wb-main">
      <div class="wr-wb-bar">
        <label class="btn btn-primary btn-sm">选择批改后的作业<input type="file" id="wrFile" accept="application/pdf,image/*" multiple hidden></label>
        <label class="btn btn-ghost btn-sm">答案卷<input type="file" id="wrAnsFile" accept="application/pdf,image/*" multiple hidden></label>
        <select id="wrRule" class="wr-sel"><option value="auto">自动判错</option><option value="frame">红框即错</option><option value="x">有叉即错</option><option value="v">有勾即对</option><option value="all">全部标为错</option></select>
        <span class="wr-wb-stat" id="wrWbStat"></span>
      </div>
      <div class="wr-pages" id="wrPages"><div class="wr-side-empty">尚未导入卷子</div></div>
    </div>
    <div class="wr-wb-side">
      <div class="wr-side-head">识别为错题 <b id="wrPickN">0</b></div>
      <div class="wr-side-list" id="wrSide"></div>
    </div>
  </div>`,[{t:'取消',cls:'btn-ghost',fn:()=>{WR_WB=null;closeModal();}},{t:'确认入库',cls:'btn-primary',fn:wrCommit}],{wide:true});
  $('#wrFile').onchange=e=>wrIngest(e.target.files,false);
  $('#wrAnsFile').onchange=e=>wrIngest(e.target.files,true);
  $('#wrRule').onchange=()=>{ (WR_WB.pages||[]).forEach(p=>wrAutoMark(p)); wrSyncSide(); };
  wrSyncSide();
}
async function wrIngest(files,isAns){
  const arr=[...files].filter(Boolean); if(!arr.length||!WR_WB)return;
  const stat=$('#wrWbStat');
  if(stat)stat.textContent='解析中…';
  try{
    for(const f of arr){
      const isPdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name);
      if(isPdf){
        const pdfjs=await wrLoadPdf();
        const doc=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;
        for(let i=1;i<=doc.numPages;i++){
          const pg=await doc.getPage(i);
          const data=await wrPageFromPdf(pg,i);
          if(isAns){WR_WB.ansPages.push(data);continue;}
          WR_WB.pages.push(data); wrMountPage(data);
        }
      }else if(/^image\//i.test(f.type)){
        const data=await wrPageFromImage(f,(WR_WB.pages.length||0)+(WR_WB.ansPages.length||0)+1);
        if(!data)continue;
        if(isAns){WR_WB.ansPages.push(data);continue;}
        data.no=WR_WB.pages.length+1;
        WR_WB.pages.push(data); wrMountPage(data);
      }
      if(!isAns&&!WR_WB.src){
        WR_WB.src=f.name.replace(/\.(pdf|jpe?g|png|webp)$/i,'');
        WR_WB.srcName=f.name;
        saFileCache.set('local://'+f.name,f);
      }
    }
  }catch(err){ toast(err.message||'卷子解析失败'); }
  if(stat)stat.textContent='';
  wrSyncSide();
}
function wrMountPage(p){
  const box=$('#wrPages'); if(!box)return;
  const ph=box.querySelector('.wr-side-empty'); if(ph)ph.remove();
  if(!box.querySelector('.wr-page'))box.innerHTML='';
  const el=document.createElement('div');
  el.className='wr-page'; el.dataset.page=p.no; el.style.aspectRatio=`${p.w} / ${p.h}`;
  p.cv.className='wr-cv'; el.appendChild(p.cv);
  p.boxes.forEach((b,bi)=>{
    const d=document.createElement('div');
    d.className='wr-box'; d.dataset.wrbox=`${p.no}|${bi}`;
    d.style.cssText=`left:${b.x/p.w*100}%;top:${b.y/p.h*100}%;width:${b.w/p.w*100}%;height:${b.h/p.h*100}%`;
    d.innerHTML=`<i>${wrEsc(String(b.no||bi+1))}</i>`;
    el.appendChild(d);
  });
  p.marks.forEach(m=>{
    const d=document.createElement('span');
    if(m.shape==='frame'){
      d.className='wr-mk frame';
      d.style.cssText=`left:${(m.x/p.w*100).toFixed(2)}%;top:${(m.y/p.h*100).toFixed(2)}%;width:${(m.w/p.w*100).toFixed(2)}%;height:${(m.h/p.h*100).toFixed(2)}%`;
    }else{
      d.className='wr-mk '+(m.shape==='v'?'v':(m.shape==='x'?'x':'q'));
      d.style.cssText=`left:${(m.cx/p.w*100).toFixed(2)}%;top:${(m.cy/p.h*100).toFixed(2)}%`;
    }
    el.appendChild(d);
  });
  if(!p.boxes.length)wrDragBox(el,p);
  box.appendChild(el);
  wrAutoMark(p);
}
function wrAutoMark(p){
  if(!p.boxes.length)return;
  const rule=($('#wrRule')||{}).value||'auto';
  if(p.frames&&p.frames.length&&(rule==='frame'||(rule==='auto'&&p.mode==='frame'))){
    const hit=new Array(p.boxes.length).fill(false);
    p.frames.forEach(f=>{
      let best=-1,bestA=1e18;
      p.boxes.forEach((b,bi)=>{
        if(f.cx>=b.x&&f.cx<=b.x+b.w&&f.cy>=b.y&&f.cy<=b.y+b.h){
          const a=b.w*b.h;if(a<bestA){bestA=a;best=bi;}
        }
      });
      if(best<0){
        let bd=1e18;
        p.boxes.forEach((b,bi)=>{const q=Math.abs(f.cy-(b.y+b.h/2));if(q<bd){bd=q;best=bi;}});
      }
      if(best>=0)hit[best]=true;
    });
    p.picks=hit.map(bad=>({bad,v:0,x:bad?1:0,kp:''}));
    wrRefreshPage(p);return;
  }
  const hit=p.boxes.map(()=>({v:0,x:0}));
  p.marks.forEach(m=>{
    let best=-1,bestA=1e18;
    p.boxes.forEach((b,bi)=>{
      const padX=b.w*0.08,padY=b.h*0.12;
      if(m.cx>=b.x-padX&&m.cx<=b.x+b.w+padX&&m.cy>=b.y-padY&&m.cy<=b.y+b.h+padY){
        const a=b.w*b.h; if(a<bestA){bestA=a;best=bi;}
      }
    });
    if(best<0)return;
    if(m.shape==='v')hit[best].v++; else hit[best].x++;
  });
  const anyX=p.marks.filter(m=>m.shape!=='v').length;
  p.picks=p.boxes.map((b,bi)=>{
    const t=hit[bi];
    let bad;
    if(rule==='all')bad=true;
    else if(rule==='v')bad=t.v===0;
    else if(rule==='x')bad=t.x>0;
    else bad=anyX>0?(t.x>0):(t.v===0);
    return {bad,v:t.v,x:t.x,kp:''};
  });
  wrRefreshPage(p);
}
function wrRefreshPage(p){
  const el=document.querySelector(`.wr-page[data-page="${p.no}"]`); if(!el)return;
  Array.from(el.querySelectorAll('.wr-box[data-wrbox]')).forEach(d=>{
    const bi=Number(d.dataset.wrbox.split('|')[1]);
    const st=(p.picks||[])[bi];
    d.classList.toggle('bad',!!(st&&st.bad));
  });
  Array.from(el.querySelectorAll('.wr-box-manual')).forEach(d=>d.remove());
  (p.manual||[]).forEach((m,mi)=>{
    const d=document.createElement('div');
    d.className='wr-box bad wr-box-manual'; d.dataset.wrmanual=`${p.no}|${mi}`;
    d.style.cssText=`left:${m.rect.x/p.w*100}%;top:${m.rect.y/p.h*100}%;width:${m.rect.w/p.w*100}%;height:${m.rect.h/p.h*100}%`;
    el.appendChild(d);
  });
}
function wrDragBox(el,p){
  let st=null,g=null;
  const pos=e=>{const r=el.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,r};};
  el.addEventListener('pointerdown',e=>{
    if(e.target.closest('.wr-box'))return;
    st=pos(e); g=document.createElement('div'); g.className='wr-ghost'; el.appendChild(g);
    try{el.setPointerCapture(e.pointerId);}catch(err){}
  });
  el.addEventListener('pointermove',e=>{
    if(!st||!g)return;
    const q=pos(e), x=Math.min(st.x,q.x), y=Math.min(st.y,q.y);
    g.style.cssText=`left:${x}px;top:${y}px;width:${Math.abs(q.x-st.x)}px;height:${Math.abs(q.y-st.y)}px`;
  });
  el.addEventListener('pointerup',e=>{
    if(!st)return;
    const q=pos(e), w=Math.abs(q.x-st.x), h=Math.abs(q.y-st.y), x=Math.min(st.x,q.x), y=Math.min(st.y,q.y);
    st=null; if(g){g.remove();g=null;}
    if(w<16||h<16)return;
    p.manual=p.manual||[];
    p.manual.push({page:p.no,rect:{x:x/q.r.width*p.w,y:y/q.r.height*p.h,w:w/q.r.width*p.w,h:h/q.r.height*p.h},kp:'',no:''});
    wrRefreshPage(p); wrSyncSide();
  });
}
function wrAllPicks(){
  const out=[];
  ((WR_WB&&WR_WB.pages)||[]).forEach(p=>{
    (p.boxes||[]).forEach((b,bi)=>{
      const s=(p.picks||[])[bi];
      if(s&&s.bad)out.push({page:p.no,bi,rect:{x:b.x,y:b.y,w:b.w,h:b.h},no:b.no,kp:s.kp||''});
    });
    (p.manual||[]).forEach(m=>out.push({page:p.no,bi:-1,rect:m.rect,no:'',kp:m.kp||'',manual:true}));
  });
  return out;
}
function wrPickRef(i){ return wrAllPicks()[i]||null; }
function wrSyncSide(){
  const list=wrAllPicks();
  const n=$('#wrPickN'); if(n)n.textContent=list.length;
  const box=$('#wrSide'); if(!box)return;
  const tot=(WR_WB&&WR_WB.pages||[]).reduce((a,p)=>a+(p.boxes||[]).length,0);
  const stat=$('#wrWbStat'); if(stat)stat.textContent=tot?`${tot} 道题`:'';
  if(!list.length){box.innerHTML='<div class="wr-side-empty">未识别到错题</div>';return;}
  box.innerHTML=list.map((it,i)=>{
    const p=((WR_WB&&WR_WB.pages)||[]).find(x=>x.no===it.page);
    const th=p?wrCrop(p.cv,it.rect,260):'';
    return `<div class="wr-pick"><img src="${th}" alt="">
      <div class="wr-pick-b"><input class="wr-kp" data-wrkp="${i}" value="${wrEsc(it.kp)}" placeholder="知识点" list="wrKpDl">
      <span>${it.page?'第'+it.page+'页':''}${it.no?' · 第'+it.no+'题':''}${it.manual?' · 手选':''}</span></div>
      <button class="wr-pick-x" data-wrunpick="${i}" title="移出">×</button></div>`;
  }).join('')+`<datalist id="wrKpDl">${wrKpOptions().map(k=>`<option value="${wrEsc(k)}">`).join('')}</datalist>`;
}
function wrToggleBox(no,bi){
  const p=((WR_WB&&WR_WB.pages)||[]).find(x=>x.no===Number(no)); if(!p)return;
  const st=(p.picks||[])[Number(bi)]; if(!st)return;
  st.bad=!st.bad; wrRefreshPage(p); wrSyncSide();
}
function wrUnpick(i){
  const it=wrPickRef(i); if(!it)return;
  const p=WR_WB.pages.find(x=>x.no===it.page); if(!p)return;
  if(it.manual){ p.manual.splice(p.manual.findIndex(m=>m.rect===it.rect),1); }
  else if(p.picks[it.bi]) p.picks[it.bi].bad=false;
  wrRefreshPage(p); wrSyncSide();
}
function wrAnswerCrop(no){
  for(const p of (WR_WB.ansPages||[])){
    const b=(p.boxes||[]).find(x=>x.no&&no&&x.no===no);
    if(b)return wrCrop(p.cv,b,1200);
  }
  return '';
}
async function wrCommit(){
  if(!WR_WB)return;
  const s=state.students.find(x=>x.id===WR_WB.sid);
  const picks=wrAllPicks();
  if(!s||!picks.length){toast('还没有识别到错题');return;}
  s.wrongs=s.wrongs||[];
  /* 从错题本直接导入的卷子，顺手归档进作业记录，避免同一份附件传两次 */
  if(!WR_WB.fromHomework&&WR_WB.srcName){
    s.homeworkFiles=s.homeworkFiles||[];
    const nm=WR_WB.srcName;
    if(!s.homeworkFiles.some(x=>x.name===nm&&x.date===today())){
      const isImg=/\.(jpe?g|png|webp|gif)$/i.test(nm);
      s.homeworkFiles.push({name:nm,topic:'批改卷',kind:isImg?'image':'doc',date:today(),eval:'',url:'local://'+nm});
    }
  }
  let n=0;
  for(const it of picks){
    const p=WR_WB.pages.find(x=>x.no===it.page); if(!p)continue;
    const id='wr'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    await wrPut(id,wrCrop(p.cv,it.rect,1400));
    let hasAns=false;
    const ans=wrAnswerCrop(it.no);
    if(ans){ await wrPut(id+'_a',ans); hasAns=true; }
    s.wrongs.push({id,kp:it.kp||'未分类',src:WR_WB.src||'批改卷',date:today(),note:'',no:it.no||'',ans:hasAns});
    n++;
  }
  save(); WR_WB=null; closeModal(); rerenderSATab(); toast(`已入库 ${n} 道错题`);
}

/* ---- 错题本面板 ---- */
function saWrongs(s){
  const list=(s.wrongs||[]).slice().reverse();
  const kp=new Map();
  list.forEach(w=>{const k=w.kp||'未分类';kp.set(k,(kp.get(k)||0)+1);});
  const chips=[...kp.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<span class="wr-chip">${wrEsc(k)}<i>${n}</i></span>`).join('');
  const cards=list.map(w=>`<div class="wr-card" data-wr-open="${wrEsc(w.id)}">
      <div class="wr-card-img"><img data-wr-img="${wrEsc(w.id)}" alt=""></div>
      <div class="wr-card-meta"><b>${wrEsc(w.kp||'未分类')}</b><span>${wrEsc(w.src||'')}${w.date?' · '+fmtDate(w.date):''}</span></div>
      <button class="wr-card-x" data-wr-del="${wrEsc(w.id)}" title="删除">×</button></div>`).join('');
  return `<div class="sa-block">
    <div class="sa-block-head"><span class="sa-block-title">错题本</span><span class="sa-tag soft">共 ${list.length} 题</span>
      <button class="btn btn-primary btn-sm" data-wr-up>导入批改卷</button></div>
    ${chips?`<div class="wr-chips">${chips}</div>`:''}
    ${list.length?`<div class="wr-grid">${cards}</div>`:saEmpty('还没有错题记录')}
    ${list.length?`<div class="wr-acts"><button class="btn btn-primary btn-sm" data-wr-export="book">导出错题集</button><button class="btn btn-ghost btn-sm" data-wr-export="review">导出复习资料</button></div>`:''}
  </div>`;
}
async function wrHydrate(){
  const imgs=$$('[data-wr-img]');
  for(const el of imgs){
    if(el.dataset.on)continue;
    el.dataset.on='1';
    const r=await wrGet(el.dataset.wrImg);
    if(r&&r.data)el.src=r.data;
  }
}
function openWrongEdit(id){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const w=(s.wrongs||[]).find(x=>x.id===id); if(!w)return;
  openModal('错题详情',`<div class="wr-edit">
    <div class="wr-edit-img"><img id="wrEditImg" alt=""><div class="wr-edit-ans"><span>正确答案 / 解析</span><img id="wrEditAns" alt=""></div></div>
    <div class="wr-edit-form">
      <label>知识点<input id="wrEditKp" value="${wrEsc(w.kp||'')}" list="wrKpDl2"></label>
      <label>错因 / 提醒<textarea id="wrEditNote" rows="5">${wrEsc(w.note||'')}</textarea></label>
      <div class="wr-edit-meta">来源：${wrEsc(w.src||'—')} · ${fmtDate(w.date)}${w.no?' · 第'+wrEsc(w.no)+'题':''}</div>
      <datalist id="wrKpDl2">${wrKpOptions().map(k=>`<option value="${wrEsc(k)}">`).join('')}</datalist>
    </div></div>`,[
    {t:'删除',cls:'btn-ghost',fn:()=>{wrRemove(w.id);closeModal();}},
    {t:'保存',cls:'btn-primary',fn:()=>{
      w.kp=($('#wrEditKp').value||'').trim()||'未分类';
      w.note=($('#wrEditNote').value||'').trim();
      save();closeModal();rerenderSATab();toast('已保存');
    }}
  ],{wide:true});
  wrGet(w.id).then(r=>{const el=$('#wrEditImg');if(el&&r&&r.data)el.src=r.data;});
  if(w.ans)wrGet(w.id+'_a').then(r=>{const el=$('#wrEditAns');if(el&&r&&r.data)el.src=r.data;});
}
async function wrRemove(id){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  s.wrongs=(s.wrongs||[]).filter(w=>w.id!==id);
  await wrDel(id); await wrDel(id+'_a');
  save(); rerenderSATab(); toast('已删除');
}

/* ---- 导出：错题集 / 复习资料（A4 打印版，可另存为 PDF） ---- */
const WR_PRINT_CSS=`
@page{size:A4;margin:13mm 11mm}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#1b2b23;margin:0;font-size:11px}
.hdr{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0f6b4d;padding-bottom:8px;margin-bottom:12px}
h1{font-size:19px;margin:0 0 5px;letter-spacing:2px;color:#0f6b4d}
.meta{font-size:10.5px;color:#5f7068}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.q{border:1px solid #d6e6dd;border-radius:7px;padding:7px 8px 8px;break-inside:avoid;page-break-inside:avoid}
.q-h{display:flex;align-items:center;gap:6px;margin-bottom:6px}
.no{background:#0f6b4d;color:#fff;border-radius:4px;padding:1px 5px;font-size:9.5px;font-weight:600}
.kp{background:#e6f3ec;color:#0f6b4d;border-radius:4px;padding:1px 6px;font-size:9.5px}
.q-src{margin-left:auto;color:#93a29b;font-size:9px;max-width:45%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.q img{width:100%;display:block;border-radius:4px}
.q-ph{color:#a8b6af;font-size:10px;padding:14px;text-align:center;border:1px dashed #dbe7e1;border-radius:4px}
.q-ans{margin-top:6px;border-top:1px dashed #dfeae4;padding-top:5px}
.q-ans span{display:block;color:#8a6a2e;font-size:9px;margin-bottom:3px}
.q-note{margin-top:5px;color:#9b5443;font-size:9.5px}
.rv-sum{margin-bottom:12px;border:1px solid #d6e6dd;border-radius:7px;overflow:hidden}
.rv-sum table{width:100%;border-collapse:collapse}
.rv-sum th{background:#f1f8f4;color:#0f6b4d;font-size:10px;text-align:left;padding:6px 9px;font-weight:600}
.rv-sum td{padding:5px 9px;font-size:10px;border-top:1px solid #eef4f1}
.sec{break-inside:avoid;page-break-inside:avoid;margin-bottom:13px}
.sec-h{display:flex;align-items:baseline;gap:8px;border-left:3px solid #0f6b4d;padding-left:8px;margin-bottom:7px}
.sec-h b{font-size:13px;color:#12483a}
.sec-h span{font-size:10px;color:#7f8f88}
.imgs{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.imgs img{width:100%;display:block;border:1px solid #e4eee8;border-radius:5px}
.point{margin-top:7px;border:1px dashed #cfe0d7;border-radius:6px;padding:7px 9px;color:#41524b;font-size:10.5px;line-height:1.7}
.point b{color:#0f6b4d}
.point i{color:#9b5443;font-style:normal}
`;
function wrPrint(title,body){
  const old=$('#wrPrint'); if(old)old.remove();
  const host=document.createElement('div'); host.id='wrPrint'; host.className='wr-pv';
  host.innerHTML=`<div class="wr-pv-bar"><b>${wrEsc(title)}</b><button class="btn btn-primary btn-sm" data-wr-pp>打印 / 另存为 PDF</button><button class="btn btn-ghost btn-sm" data-wr-pc>关闭</button></div><iframe class="wr-pv-frame"></iframe>`;
  document.body.appendChild(host);
  const f=$('iframe',host);
  f.srcdoc=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${WR_PRINT_CSS}</style></head><body>${body}</body></html>`;
  $('[data-wr-pc]',host).onclick=()=>host.remove();
  $('[data-wr-pp]',host).onclick=()=>{ try{ f.contentWindow.focus(); f.contentWindow.print(); }catch(e){ toast('打印窗口被拦截'); } };
}
async function wrLoadImgs(list){
  const map=new Map();
  for(const w of list){
    const r=await wrGet(w.id); if(r&&r.data)map.set(w.id,r.data);
    if(w.ans){ const a=await wrGet(w.id+'_a'); if(a&&a.data)map.set(w.id+'_a',a.data); }
  }
  return map;
}
async function exportWrongBook(){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const list=(s.wrongs||[]).slice().sort((a,b)=>String(a.kp||'').localeCompare(String(b.kp||''),'zh-CN')||String(b.date).localeCompare(String(a.date)));
  if(!list.length){toast('还没有错题');return;}
  const map=await wrLoadImgs(list);
  const cards=list.map((w,i)=>{
    const img=map.get(w.id), ans=map.get(w.id+'_a');
    return `<article class="q">
      <div class="q-h"><span class="no">${String(i+1).padStart(2,'0')}</span><span class="kp">${wrEsc(w.kp||'未分类')}</span><span class="q-src">${wrEsc(w.src||'')}</span></div>
      ${img?`<img src="${img}" alt="">`:'<div class="q-ph">题图缺失</div>'}
      ${ans?`<div class="q-ans"><span>正确答案 / 解析</span><img src="${ans}" alt=""></div>`:''}
      ${w.note?`<div class="q-note">错因：${wrEsc(w.note)}</div>`:''}
    </article>`;
  }).join('');
  wrPrint('错题集 · '+s.name,`<div class="hdr"><div><h1>错题集</h1><div class="meta">${wrEsc(s.name)} · ${wrEsc(s.className||'')} · 共 ${list.length} 题</div></div><div class="meta">${today()}</div></div><div class="grid">${cards}</div>`);
}
async function exportWrongReview(){
  const s=state.students.find(x=>x.id===saStudentId); if(!s)return;
  const list=(s.wrongs||[]).slice();
  if(!list.length){toast('还没有错题');return;}
  const groups=new Map();
  list.forEach(w=>{const k=w.kp||'未分类';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(w);});
  const order=[...groups.entries()].sort((a,b)=>b[1].length-a[1].length);
  const map=await wrLoadImgs(list);
  const sum=order.map(([k,arr],i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td><b>${wrEsc(k)}</b></td><td>${arr.length}</td><td>${Math.round(arr.length/list.length*100)}%</td></tr>`).join('');
  const secs=order.map(([k,arr],i)=>{
    const imgs=arr.map(w=>map.get(w.id)?`<img src="${map.get(w.id)}" alt="">`:'').join('');
    const notes=arr.map(w=>w.note).filter(Boolean);
    return `<section class="sec">
      <div class="sec-h"><b>${String(i+1).padStart(2,'0')} ${wrEsc(k)}</b><span>${arr.length} 道错题 · 建议重做</span></div>
      <div class="imgs">${imgs}</div>
      <div class="point">复习要点：先把这 ${arr.length} 道题遮住答案重做一遍，再对照下方错因逐条检查。<br>${notes.length?'<b>错因归纳：</b>'+notes.map(n=>wrEsc(n)).join('；'):'<b>错因归纳：</b>待补充'}</div>
    </section>`;
  }).join('');
  wrPrint('知识点复习资料 · '+s.name,`<div class="hdr"><div><h1>知识点复习资料</h1><div class="meta">${wrEsc(s.name)} · ${wrEsc(s.className||'')} · 知识点 ${order.length} 个 · 错题 ${list.length} 道</div></div><div class="meta">${today()}</div></div>
    <div class="rv-sum"><table><thead><tr><th>序号</th><th>知识点</th><th>错题数</th><th>占比</th></tr></thead><tbody>${sum}</tbody></table></div>${secs}`);
}

/* ---- 事件委托 ---- */
document.addEventListener('click',e=>{
  const up=e.target.closest('[data-wr-up]');
  if(up){ const s=state.students.find(x=>x.id===saStudentId); if(s)openWrongWorkbench(s); return; }
  const ex=e.target.closest('[data-wr-export]');
  if(ex){ e.preventDefault(); (ex.dataset.wrExport==='book'?exportWrongBook():exportWrongReview()); return; }
  const del=e.target.closest('[data-wr-del]');
  if(del){ e.preventDefault(); e.stopPropagation(); wrRemove(del.dataset.wrDel); return; }
  const op=e.target.closest('[data-wr-open]');
  if(op){ openWrongEdit(op.dataset.wrOpen); return; }
  const bx=e.target.closest('[data-wrbox]');
  if(bx){ const [no,bi]=bx.dataset.wrbox.split('|'); wrToggleBox(no,bi); return; }
  const un=e.target.closest('[data-wrunpick]');
  if(un){ wrUnpick(Number(un.dataset.wrunpick)); return; }
});
document.addEventListener('input',e=>{
  const kp=e.target.closest('[data-wrkp]');
  if(!kp||!WR_WB)return;
  const it=wrPickRef(Number(kp.dataset.wrkp)); if(!it)return;
  const p=WR_WB.pages.find(x=>x.no===it.page); if(!p)return;
  if(it.manual){ const m=p.manual.find(mm=>mm.rect===it.rect); if(m)m.kp=kp.value; }
  else if(p.picks[it.bi]) p.picks[it.bi].kp=kp.value;
});
