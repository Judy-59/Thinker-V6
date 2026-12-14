#!/usr/bin/env node
/* =============================================================================
   赛事官方数据刷新管道（离线运行，不需要 AI 参与、不消耗积分）
   -----------------------------------------------------------------------------
   用法：
     node tools/refresh-comp-sources.js            # 只重铺知识库 + 缺口原因，不联网
     node tools/refresh-comp-sources.js --fetch    # 联网抓官网，自动补能取到的 DDL
     node tools/refresh-comp-sources.js --fetch --only=AMC8,UKChO   # 只抓指定赛事
     node tools/refresh-comp-sources.js --fetch --limit=20            # 限制抓取站点数

   设计要点：
     1. 浏览器前端受同源策略 (CORS) 限制，无法直接抓竞赛官网；抓取必须放在 Node 侧。
     2. 抓取逻辑固化在本脚本里：以后更新数据只需跑一次脚本，不用每次让 AI 手工查。
     3. 「举办期 / 暂定日期 / 日期区间」绝不冒充 DDL 候选；候选按节点语义匹配，不广播。
     4. 官网公布的赛季时间线单独抽成 timeline（信息展示），与 DDL 口径严格分离。
     5. 任何取不到日期的节点都必须写明具体原因 + 原因分类，绝不静默跳过。
     6. 抓到的日期一律保留原文证据 (evidence)，供人工确认；已过日期只作候选不自动写入。
   ============================================================================= */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'competition-sources.js');
const REPORT = path.join(__dirname, 'sync-report.json');
const {K, SITE_REASON, zoneSuffix, CONFIRMED} = require('./comp-knowledge.js');

const argv = process.argv.slice(2);
const DO_FETCH = argv.includes('--fetch');
const ONLY = (argv.find(a=>a.startsWith('--only='))||'').slice(7).split(',').filter(Boolean);
const LIMIT = +( (argv.find(a=>a.startsWith('--limit='))||'').slice(8) ) || 999;
const TODAY = new Date().toISOString().slice(0,10);

/* ---------- 1. 载入现有快照 ---------- */
global.window = {};
delete require.cache[require.resolve(DATA)];
require(DATA);
const SOURCES = window.COMP_SOURCES || [];
const ORDER = window.COMP_CAT_ORDER || [];
if(!SOURCES.length){ console.error('数据源为空，终止'); process.exit(1); }

/* ---------- 2. 日期 / 语义解析工具 ---------- */
const MON = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12,
  january:1,february:2,march:3,april:4,june:6,july:7,august:8,september:9,october:10,november:11,december:12};
const KW = {
  deadline:/deadline|closes?\b|close date|last day|registration (deadline|closes)|报名截止|截止|最后期限|提交截止|订购截止|报名结束|due date/i,
  exam:/exam|contest|test date|competition date|正式考试|考试|开考|竞赛日期|答辩|决赛|finals?/i,
  result:/results?\b|scores? release|成绩|出分|公布|入围|榜单|award/i,
  open:/registration opens|opens?\b|报名|注册|组队|启动|enroll|sign.?up|kickoff|launch|开放报名/i
};
/* 举办期关键词：命中即视为「赛事举办日期」，不是 DDL，绝不进候选 */
const EVENT_RE=/全国站|全球站|中国站|亚洲站|区域站|展演|论坛|峰会|答辩展示|颁奖典礼|现场赛|conference|summit|festival|finals?\s+(round|event)|in-person|onsite/i;
/* 暂定 / 区间标记 */
const TENTATIVE_RE=/暂定|tentative|subject to change|to be confirmed|\bTBC\b|预计|拟于|时间待定/i;
const NEWS_RE=/winners|finalists|news|video|宣传片|公示|名单|how one|learn more|past papers|获奖|十周年|小队动态|选题库/i;
/* 赛季时间线动作标签（官网常见「动作 + 日期」结构，中文尤其多） */
const LABEL_RE=/(报名截止|报名结束|报名|注册|组队启动|组队|启动|完成项目|提交|初赛|复赛|决赛|全国站|全球站|中国站|展演|答辩|成绩公布|公布|考试|竞赛|registration deadline|registration|enroll|kickoff|submit|deadline|finals?|results?|contest|exam)/i;

function nodeKind(n){
  if(/报名截止|截止|DDL|订购截止|提交截止|deadline/i.test(n))return 'deadline';
  if(/成绩|出分|公布|入围|颁奖|通知|result/i.test(n))return 'result';
  if(/报名开放|开放报名|报名开始|opens?/i.test(n))return 'open';
  if(/考试|Exam|Final|MCQ|挑战|答辩|竞赛|Round|Paper|轮/i.test(n))return 'exam';
  return 'other';
}
/* 赛事名关键词：日期上下文必须提到本赛事，否则不采纳（防止聚合页串日期） */
function compTokens(name){
  const stop=new Set(['www','http','https','com','org','en','the','and','of','exam','contest','competition','olympiad','challenge','国际','竞赛','考试','测评','活动','挑战','大赛','赛','中国','美国','英国','加拿大','澳大利亚','初级','中级','高级','全球','未来','官方','数学','物理','化学','生物','计算机','商科','写作','科创','综合','法律','语言','类','年','月']);
  const toks=(String(name).match(/[A-Za-z][A-Za-z0-9&]{1,}/g)||[]).map(x=>x.toLowerCase()).filter(x=>x.length>=2&&!stop.has(x));
  const zh=String(name).replace(/[A-Za-z0-9&\s（）()·\-—]/g,'').slice(0,6);
  return [...new Set(toks)].slice(0,6).concat(zh?[zh]:[]);
}
function htmlToText(html){
  return String(html||'')
    .replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ')
    .replace(/<!--[\s\S]*?-->/g,' ')
    .replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ')
    .replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#(\d+);/g,(m,d)=>String.fromCharCode(+d))
    .replace(/[ \t\u00a0]+/g,' ').replace(/\s*\n\s*/g,'\n');
}
function iso(y,m,d){
  y=+y; m=+m; d=+d;
  if(!y||!m||!d||m>12||d>31||y<2026||y>2029)return '';
  return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
/* 从纯文本抽候选日期，带上下文、语义、暂定/区间/举办期标记 */
function extractDates(text){
  const out=[], seen=new Set();
  const push=(y,m,d,at,len)=>{
    const v=iso(y,m,d); if(!v)return;
    const pre=text.slice(Math.max(0,at-75),at).replace(/\s+/g,' ').trim();
    const tail=text.slice(at,at+len+30).replace(/\s+/g,' ').trim();
    const ctx=text.slice(Math.max(0,at-80),Math.min(text.length,at+len+90)).replace(/\s+/g,' ').trim();
    /* 紧邻窗口：语义/标签/暂定只看日期前后一小段，避免整页时间线互相污染 */
    const near=(pre.slice(-32)+' '+tail.slice(0,24)).toLowerCase();
    /* 日期区间：2027.2.26-2.28 / Jan 20-22, 2027 */
    const isRange=/^20\d{2}[.\/-]\d{1,2}[.\/-]\d{1,2}\s*[-–~至]\s*\d{1,2}/.test(tail)
      || /\s*[-–~至]\s*\d{1,2}[.\/-]\d{1,2}/.test(tail.slice(0,18));
    const tentative=/\*/.test(tail.slice(0,4))||TENTATIVE_RE.test(near);
    const news=NEWS_RE.test(ctx);
    let kind='other';
    if(EVENT_RE.test(near)||EVENT_RE.test(pre.slice(-18)))kind='event';
    else for(const k of ['deadline','exam','result','open']) if(KW[k].test(near)){kind=k;break;}
    /* 标签只从日期「前面」取（官网是「动作 + 日期」结构），取最靠近的那个；
       绝不看 tail，否则会把下一个节点的动作词串过来 */
    let label='';
    const lms=[...pre.matchAll(new RegExp(LABEL_RE.source,'gi'))];
    if(lms.length)label=lms[lms.length-1][0];
    const key=v+'|'+kind; if(seen.has(key))return; seen.add(key);
    out.push({date:v,kind,ctx:ctx.slice(0,200),pre,label,tentative,isRange,news,passed:v<TODAY});
  };
  let m;
  const P=[
    {re:/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/g, f:x=>[x[1],x[2],x[3]]},
    {re:/(20\d{2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g, f:x=>[x[1],x[2],x[3]]},
    {re:/\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(20\d{2})\b/g, f:x=>[x[3],MON[x[1].toLowerCase()],x[2]]},
    {re:/\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s*(20\d{2})\b/g, f:x=>[x[3],MON[x[2].toLowerCase()],x[1]]},
    {re:/datetime=["'](20\d{2}-\d{2}-\d{2})/gi, f:x=>{const p=x[1].split('-');return [p[0],p[1],p[2]];}},
    {re:/"(?:startDate|endDate|datePublished|date)"\s*:\s*"(20\d{2}-\d{2}-\d{2})/gi, f:x=>{const p=x[1].split('-');return [p[0],p[1],p[2]];}}
  ];
  for(const p of P){
    p.re.lastIndex=0;
    while((m=p.re.exec(text))!==null){
      const a=p.f(m); if(a[1])push(a[0],a[1],a[2],m.index,m[0].length);
      if(out.length>200)break;
    }
  }
  return out;
}
/* 官网赛季时间线：只作信息展示，不冒充 DDL */
function buildTimeline(dates){
  const seen=new Set();
  return dates.filter(d=>!d.news&&d.label)
    .sort((a,b)=>a.date.localeCompare(b.date))
    .filter(d=>{const k=d.date+'|'+d.label;if(seen.has(k))return false;seen.add(k);return true;})
    .slice(0,12)
    .map(d=>({date:d.date,label:d.label,tentative:!!(d.tentative||d.isRange||d.kind==='event')}));
}
/* 严格准入：未来日期 + 语义一致 + 日期前紧邻官方标签 + 非新闻 + 非举办期/暂定 + 提到本赛事 */
function strictMatch(d,kind,tokens){
  if(!d||d.passed||d.news||d.tentative||d.isRange||d.kind==='event')return false;
  if(d.kind!==kind)return false;
  const pre=(d.pre||'').toLowerCase(), ctx=(d.ctx||'').toLowerCase();
  if(!tokens.some(k=>k&&ctx.includes(k)))return false;
  if(kind==='deadline')
    return /deadline|报名截止|截止|ordering deadline|registration deadline|last day/i.test(pre);
  if(kind==='exam')
    return /date\s*[:：]|exam\s*[:：]|考试\s*[:：]|contest\s*[:：]/i.test(pre)
      || tokens.some(k=>new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*[:：]').test(pre));
  return false;   /* 成绩公布 / 报名开放 / 其他：一律不自动采纳 */
}
/* 候选：按节点语义匹配，不广播；举办期/暂定/区间/新闻/往届已过日期一律排除 */
function candidatesFor(n,dates,tokens){
  const kind=nodeKind(n.n);
  return dates.filter(d=>{
    if(d.news||d.tentative||d.isRange||d.kind==='event'||d.passed)return false;
    const t=String(d.ctx||'').toLowerCase();
    if(!tokens.some(k=>k&&t.includes(k)))return false;
    if(kind==='deadline')return d.kind==='deadline';
    if(kind==='exam')return d.kind==='exam';
    if(kind==='result')return d.kind==='result';
    if(kind==='open')return d.kind==='open';
    return d.kind==='other';
  }).sort((a,b)=>(a.passed?1:0)-(b.passed?1:0)||a.date.localeCompare(b.date))
    .slice(0,4)
    .map(d=>({date:d.date,kind:d.kind,label:d.label||'',evidence:d.ctx,
      passed:!!d.passed,suggest:strictMatch(d,kind,tokens)}));
}

/* ---------- 3. 官网抓取（Node 侧，无 CORS 限制） ---------- */
const HEADERS = {
  'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept':'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
  'Accept-Language':'en-US,en;q=0.9,zh-CN;q=0.8',
  'Referer':'https://www.google.com/'
};
function normalize(u){ return /^https?:\/\//i.test(u)?u:'https://'+u; }
function variantsOf(url){
  const v=[url];
  if(/^https:\/\/www\./.test(url))v.push(url.replace('https://www.','https://'));
  else if(/^https:\/\//.test(url))v.push(url.replace('https://','https://www.'));
  return [...new Set(v)].slice(0,2);
}
async function rawFetch(url){
  const ctl=new AbortController(); const tm=setTimeout(()=>ctl.abort(),9000);
  try{
    const r=await fetch(url,{signal:ctl.signal,headers:HEADERS,redirect:'follow'});
    clearTimeout(tm);
    const html=await r.text();
    if(r.status===403||r.status===401)return {ok:false,status:r.status,reasonType:'blocked',reason:`官网反爬拦截（HTTP ${r.status}），需人工打开官网确认`};
    if(!r.ok)return {ok:false,status:r.status,reasonType:'network',reason:`官网返回 HTTP ${r.status}`};
    return {ok:true,status:200,html,len:html.length};
  }catch(e){
    clearTimeout(tm);
    const msg=e.name==='AbortError'?'请求超时（9s）':(e.cause?.code||e.message||'连接失败');
    return {ok:false,status:0,reasonType:'network',reason:`官网无法访问（${msg}），已回退内置快照`};
  }
}
/* 从首页 HTML 找赛程子页链接（首页没日期时再抓，避免无谓请求） */
function scheduleLinks(html,baseUrl){
  if(!html||html.length<1000)return [];
  const out=[],seen=new Set();
  const re=/href\s*=\s*["']([^"'#]+)["']/gi; let m;
  const keys=/date|schedule|deadline|timeline|key-?dates|important|calendar|register|rules|competition|contest|exam|赛季|赛程|时间|报名|截止/i;
  while((m=re.exec(html))!==null){
    const h=m[1];
    if(!keys.test(h)||/\.(pdf|jpg|png|svg|zip|mp4)$/i.test(h))continue;
    let u;
    try{ u=new URL(h,baseUrl).href; }catch(e){ continue; }
    if(!/^https?:/.test(u))continue;
    try{ if(new URL(u).host!==new URL(baseUrl).host)continue; }catch(e){ continue; }
    if(seen.has(u))continue; seen.add(u); out.push(u);
    if(out.length>=2)break;
  }
  return out;
}
/* SPA：从内嵌 JSON / JSON-LD 抽日期文本 */
function embeddedJsonText(html){
  const chunks=[];
  const re=/<script[^>]*type=["']application\/(?:ld\+)?json["'][^>]*>([\s\S]*?)<\/script>/gi; let m;
  while((m=re.exec(html))!==null)chunks.push(m[1]);
  const re2=/<script[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/gi;
  while((m=re2.exec(html))!==null)chunks.push(m[1]);
  return chunks.join(' ');
}
async function fetchOne(rawUrl){
  const url=normalize(rawUrl);
  if(/^https?:\/\/(?:example\.com|localhost)/i.test(url))
    return {url,ok:false,status:0,reasonType:'badurl',reason:'清单给的是示例/无效网址，无法抓取'};
  let res=null;
  for(const v of variantsOf(url)){
    res=await rawFetch(v);
    if(res.ok)break;
  }
  if(!res)return {url,ok:false,status:0,reasonType:'network',reason:'官网无法访问'};
  if(!res.ok)return {url,ok:false,status:res.status,reasonType:res.reasonType,reason:res.reason};
  const html=res.html||'';
  let text=htmlToText(html)+' '+embeddedJsonText(html);
  /* 首页 + SPA 内嵌数据都没日期时，再探赛程子页 */
  let dates=extractDates(text);
  let subPages=0;
  if(!dates.length){
    for(const sub of scheduleLinks(html,url)){
      const r=await rawFetch(sub);
      if(!r.ok)continue;
      subPages++;
      text+=' '+htmlToText(r.html||'')+' '+embeddedJsonText(r.html||'');
    }
    dates=extractDates(text);
  }
  const isSpa=html.length<4000&&dates.length===0;
  if(isSpa)return {url,ok:false,status:200,reasonType:'spa',
    reason:'官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到'};
  return {url,ok:true,status:200,len:html.length,subPages,dates};
}
/* 简单并发池 */
async function pool(items,size,worker){
  const out=new Array(items.length); let cur=0;
  await Promise.all(Array.from({length:Math.min(size,items.length)},async()=>{
    while(cur<items.length){ const i=cur++; out[i]=await worker(items[i],i); }
  }));
  return out;
}

/* ---------- 4. 知识库铺入 + 基线缺口原因 ---------- */
function siteReason(url,zone,siteCount,base){
  if(!url)return {txt:'清单未提供官网地址，无法自动抓取；赛事赛程需人工确认',type:'badurl'};
  let t='',type='notpublished';
  for(const s of SITE_REASON) if(s.re.test(url)){t=s.txt;break;}
  if(/403|反爬/.test(t)||/blocked/i.test(url))type='blocked';
  if(/单页应用|SPA|动态/.test(t))type='spa';
  if(/搜索页|示例页|表单|缺少协议头|无效/.test(t))type='badurl';
  if(/存档|往届/.test(t))type='archive';
  if(base) t=base+(t?'；'+t:'');
  if(!t) t='官网未公布该赛季具体日期（或仅公布月份 / 区间），需向主办方确认';
  return {txt:t+zoneSuffix(zone,siteCount),type};
}
SOURCES.forEach(s=>{
  const k=K[s.name];
  s.rules      = k ? k.r : (s.rules||'');
  s.rulesSrc   = k ? k.s : 'pending';
  s.rulesNote  = k ? (k.note||'') : '知识库暂无该赛事条目，规则需人工补录';
  s.cycle      = k ? (k.cycle||'') : '';
  s.season     = '2026-27';
  s.timeline   = s.timeline||[];
  const siteCount=(s.sites||[]).length;
  (s.nodes||[]).forEach(n=>{
    if(n.date) return;                       /* 已有日期：不动 */
    const r=siteReason(n.site||'',n.zone||'',siteCount,k?(k.gap||''):'');
    n.reason=r.txt; n.reasonType=r.type;
    n.src = n.src==='verified' ? 'verified' : 'pending';
  });
});

/* ---------- 5. 在线抓取并回填空节点 ---------- */
const log=[]; let fetchedSites=0, filled=0;
(async()=>{
if(DO_FETCH){
  const targets=[];
  SOURCES.forEach(s=>{
    if(ONLY.length && !ONLY.includes(s.name))return;
    const blanks=(s.nodes||[]).filter(n=>!n.date);
    if(!blanks.length)return;
    const urls=[...new Set((s.sites||[]).map(w=>w.url).filter(Boolean))];
    urls.forEach(u=>targets.push({s,u}));
  });
  const use=targets.slice(0,LIMIT);
  console.log(`[fetch] 待抓站点 ${use.length} 个（并发 6，含变体/子页探测）…`);
  const results=await pool(use,6,async({s,u})=>{ const r=await fetchOne(u); return {s,r}; });
  const byComp=new Map();
  results.forEach(({s,r})=>{
    fetchedSites++;
    const arr=byComp.get(s.name)||[]; arr.push(r); byComp.set(s.name,arr);
    log.push({comp:s.name,url:r.url,ok:r.ok,status:r.status,
      reason:r.ok?'':r.reason,reasonType:r.ok?'':r.reasonType,
      hits:r.ok?r.dates.length:0,subPages:r.subPages||0});
  });
  byComp.forEach((rs,name)=>{
    const s=SOURCES.find(x=>x.name===name); if(!s)return;
    const all=rs.filter(r=>r.ok).flatMap(r=>r.dates.map(d=>({...d,url:r.url})));
    const tokens=compTokens(s.name);
    const okSite=rs.filter(r=>r.ok).length;
    const fails=rs.filter(r=>!r.ok);
    /* 赛季时间线：官网公布的「动作 + 日期」，单独存，不占 DDL 口径 */
    const tl=buildTimeline(all.filter(d=>tokens.some(k=>k&&String(d.ctx).toLowerCase().includes(k))));
    if(tl.length)s.timeline=tl;
    const failTypes=[...new Set(fails.map(r=>r.reasonType).filter(Boolean))];
    const failReason=fails[0]?.reason||'';
    (s.nodes||[]).filter(n=>!n.date).forEach(n=>{
      const kind=nodeKind(n.n);
      const cands=candidatesFor(n,all,tokens);
      n.candidates=cands;
      const strong=cands.filter(c=>c.suggest&&!c.passed);
      if(strong.length){
        const hit=strong[0];
        n.date=hit.date; n.src='fetch'; n.confidence='high';
        n.evidence=hit.evidence; n.fetchedAt=TODAY; n.reason=''; n.reasonType='';
        filled++;
      }else if(!okSite&&failReason){
        n.reason=failReason;
        n.reasonType=failTypes[0]||'network';
      }else{
        const tlTxt=tl.length?'官网已公布赛季时间线（'+tl.slice(0,4).map(x=>x.label+' '+x.date+(x.tentative?' 暂定':'')).join(' · ')+'），但未标注该节点的具体 DDL':'官网未出现可确认的该赛区 DDL';
        n.reason=tlTxt+'；已抓取官网复核，需人工确认';
        n.reasonType='notpublished';
      }
    });
  });
}

/* ---------- 5b. 注入「官方文件确证、待用户确认」的候选日期 ----------
   部分官网（MAA 等）对静态请求返回 403，脚本确实抓不到。这些日期已由官方
   赛季政策文件 / 承办方公告人工确证，做成候选交用户在「数据缺口」面板一键采纳：
   不静默跳过、也不冒充自动抓取结果。 */
SOURCES.forEach(s=>{
  const cm=CONFIRMED[s.name]; if(!cm)return;
  (s.nodes||[]).forEach(n=>{
    /* 官方确证候选覆盖的节点：一律以官方文件为准，自动抓取的聚合页日期
       （容易串进别的赛区 / 赛事）不算数，清回待确认并只保留确证候选。 */
    const managed=!!(cm.nodes||{})[n.n];
    if((cm.reset||[]).includes(n.n) || (managed && n.src==='fetch')){
      n.candidates=(n.candidates||[]).filter(c=>c.confirmed);
      if(n.src==='fetch'){
        n.date=''; n.src='pending'; n.evidence=''; n.confidence='';
        n.reason='官网聚合页日期可能混入了其他赛区 / 赛事，已清空改用官方文件确证的候选，待确认后采纳';
        n.reasonType='blocked';
      }
    }
    if(n.date)return;
    const list=(cm.nodes||{})[n.n]||[];
    const have=new Set((n.candidates||[]).map(c=>c.date));
    const add=list.filter(x=>!have.has(x.date)).map(x=>({
      date:x.date, kind:'confirmed', evidence:x.evidence,
      passed:new Date(x.date+'T23:59:59')<new Date(), suggest:false, confirmed:true
    }));
    if(add.length)n.candidates=[...(n.candidates||[]),...add].slice(0,4);
    const note=(cm.notes||{})[n.n];
    if(note){ n.reason=note; n.reasonType='notpublished'; }
    else if(add.length){
      n.reason='官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳';
      n.reasonType='blocked';
    }
  });
});

/* ---------- 6. 统计 + 写回 ---------- */
let totalNodes=0,dated=0,gap=0,verified=0,fetchN=0,rulesDone=0,candN=0,tlN=0;
const reasonTypes={};
SOURCES.forEach(s=>{
  if(s.rules && s.rulesSrc!=='pending')rulesDone++;
  if((s.timeline||[]).length)tlN++;
  (s.nodes||[]).forEach(n=>{
    totalNodes++;
    if(n.date){dated++; if(n.src==='verified')verified++; else if(n.src==='fetch')fetchN++;}
    else{ gap++; if((n.candidates||[]).length)candN++;
      const t=n.reasonType||'notpublished'; reasonTypes[t]=(reasonTypes[t]||0)+1; }
  });
});
const meta={
  generatedAt:TODAY, season:'2026-27', source:'离线数据管道 tools/refresh-comp-sources.js',
  comps:SOURCES.length, totalNodes, dated, gap, verified, fetched:fetchN,
  candidates:candN, rulesCovered:rulesDone, timelines:tlN, reasonTypes,
  lastFetch:DO_FETCH?TODAY:'',
  sitesFetched:fetchedSites, autoFilled:filled,
  note:'页面加载时自动装载本快照；举办期/暂定日期不冒充 DDL；抓不到的节点见 reason 并在「数据缺口」面板逐条列出。'
};
const header=`/* =============================================================================
   赛事官方数据快照（自动生成，请勿手工编辑）
   -----------------------------------------------------------------------------
   生成：node tools/refresh-comp-sources.js [--fetch]
   来源：tools/comp-knowledge.js（人工核实的规则知识库）+ 官网在线抓取（--fetch）
   字段：nodes[].src       verified=官网已核实 | fetch=在线抓取待确认 | pending=未取到，见 reason
        nodes[].reason     未取到日期的具体原因（绝不静默跳过）
        nodes[].reasonType notpublished/blocked/spa/network/badurl/archive/rolling
        nodes[].candidates 与节点语义匹配的官网候选日期（已排除举办期与暂定日期）
        timeline[]         官网公布的赛季时间线，信息展示，不冒充 DDL
        rules/rulesSrc/rulesNote 赛事规则要点 / 来源级别 / 复核提示
        cycle/season       赛季周期提示（不冒充官方 DDL）
   快照生成时间：${TODAY}  |  由页面加载时自动装载，无需手动同步
   ============================================================================= */
`;
const out = header
  + 'window.COMP_CAT_ORDER=' + JSON.stringify(ORDER) + ';\n'
  + 'window.COMP_SOURCES=\n' + JSON.stringify(SOURCES,null,1) + ';\n'
  + 'window.COMP_DATA_META=' + JSON.stringify(meta,null,1) + ';\n';
fs.writeFileSync(DATA,out,'utf8');
fs.writeFileSync(REPORT,JSON.stringify({meta,log},null,2),'utf8');

console.log('──────────────────────────────────────────');
console.log(`赛事 ${SOURCES.length} | 节点 ${totalNodes} | 有日期 ${dated}（核实 ${verified} / 抓取 ${fetchN}）| 缺口 ${gap}`);
console.log(`规则覆盖 ${rulesDone}/${SOURCES.length} | 官网时间线 ${tlN} 项 | 抓取站点 ${fetchedSites} | 强匹配自动补 ${filled} | 候选节点 ${candN}`);
console.log('缺口原因分类：',JSON.stringify(reasonTypes));
console.log(`已写回 ${path.relative(ROOT,DATA)}`);
console.log(`同步日志 ${path.relative(ROOT,REPORT)}`);
})().catch(e=>{ console.error('刷新失败：',e); process.exit(1); });
