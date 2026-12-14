/* ==========================================================================
   错题识别引擎（纯前端，无外部依赖）
   1) 切题：PDF 文字层题号锚点 → 每题的矩形区域
   2) 判错：批改颜色掩膜 → 连通域 → 勾 / 叉形状判别
   ========================================================================== */

/* ---------- 切题：按题号锚点把一页切成一道一道 ---------- */
const WR_ANCHOR=/^(?:\d{1,3}\s*[.、．)）]|[（(]\s*\d{1,2}\s*[）)]|[一二三四五六七八九十]{1,2}\s*[、.]|例\s*\d+|(?:Problem|Question|Q)\s*\d+|第?\s*\d{1,3}\s*题|题\s*\d+)/i;

function wrTextLines(tc){
  const items=((tc&&tc.items)||[]).filter(it=>it.str&&it.str.trim());
  items.sort((a,b)=>(b.transform[5]-a.transform[5])||(a.transform[4]-b.transform[4]));
  const lines=[];
  items.forEach(it=>{
    const y=it.transform[5]; let L=lines[lines.length-1];
    if(!L||Math.abs(L.y-y)>5){L={y,items:[]};lines.push(L);}
    L.items.push({x:it.transform[4],s:it.str,w:it.width||0,h:it.height||11});
  });
  lines.forEach(l=>{
    l.items.sort((a,b)=>a.x-b.x);
    l.text=l.items.map(i=>i.s).join('').replace(/\s+/g,' ').trim();
    l.x0=l.items[0].x; const last=l.items[l.items.length-1];
    l.x1=last.x+(last.w||0); l.h=Math.max.apply(null,l.items.map(i=>i.h));
  });
  return lines;
}

/* pwS/phS 为渲染后画布尺寸，S 为渲染倍率；返回画布坐标系下的题目矩形 */
function wrSplitQuestions(tc,pwS,phS,S){
  const pw=pwS/S,ph=phS/S;
  const lines=wrTextLines(tc).filter(l=>l.text&&l.text.length<70);
  const anchors=lines.filter(l=>WR_ANCHOR.test(l.text));
  if(!anchors.length)return [];
  const sideOf=a=>a.x0>=pw*0.45?1:0;
  const c0=anchors.filter(a=>sideOf(a)===0).length, c1=anchors.length-c0;
  const twoCol=c0>=2&&c1>=2;
  const topOf=l=>ph-(l.y+l.h);
  const out=[];
  anchors.forEach((a,i)=>{
    const side=twoCol?sideOf(a):0;
    let next=null;
    for(let j=i+1;j<anchors.length;j++){ if(!twoCol||sideOf(anchors[j])===side){next=anchors[j];break;} }
    const y0=topOf(a)-a.h*0.9, y1=next?topOf(next)-a.h*0.15:ph*0.985;
    const x0=twoCol?(side?pw*0.485:pw*0.015):pw*0.015;
    const x1=twoCol?(side?pw*0.985:pw*0.5):pw*0.985;
    if(y1-y0<26)return;
    out.push({
      no:(/(\d{1,3}|[一二三四五六七八九十]{1,2})/.exec(a.text)||[''])[0],
      x:Math.round(x0*S), y:Math.round(Math.max(0,y0)*S),
      w:Math.round((x1-x0)*S), h:Math.round(Math.min(ph,y1)*S-Math.max(0,y0)*S)
    });
  });
  return out;
}

/* ---------- 批改颜色掩膜 ---------- */
function wrColorMask(cv,tone){
  const w=cv.width,h=cv.height;
  const d=cv.getContext('2d').getImageData(0,0,w,h).data;
  const m=new Uint8Array(w*h); let n=0;
  for(let i=0,p=0;i<d.length;i+=4,p++){
    if(d[i+3]<40)continue;
    const r=d[i],g=d[i+1],b=d[i+2];
    const on=tone==='red'?(r>100&&r-g>55&&r-b>55&&g<155&&b<155)
            :tone==='yellow'?(r>150&&g>95&&b<155&&r-b>70&&g-b>45)
            :(b-r>34&&b>80&&b-g>8);
    if(on){m[p]=1;n++;}
  }
  return {m,w,h,n};
}

/* 连通域（带 2px 容差，手写笔画断裂也能并成一块标记） */
function wrComponents(mask){
  const m=mask.m,w=mask.w,h=mask.h;
  const seen=new Uint8Array(w*h), q=new Int32Array(w*h), out=[];
  for(let p=0;p<m.length;p++){
    if(!m[p]||seen[p])continue;
    let head=0,tail=0; q[tail++]=p; seen[p]=1;
    let x0=1e9,y0=1e9,x1=-1,y1=-1,cnt=0;
    while(head<tail){
      const c=q[head++], cx=c%w, cy=(c-cx)/w; cnt++;
      if(cx<x0)x0=cx; if(cx>x1)x1=cx; if(cy<y0)y0=cy; if(cy>y1)y1=cy;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
        const nx=cx+dx,ny=cy+dy;
        if(nx<0||ny<0||nx>=w||ny>=h)continue;
        const np=ny*w+nx;
        if(m[np]&&!seen[np]){seen[np]=1;q[tail++]=np;}
      }
    }
    out.push({x0:x0,y0:y0,x1:x1,y1:y1,cnt:cnt});
  }
  return out;
}

/* 尺寸 / 密度过滤：去掉红色插图、红色标题等非批改标记 */
function wrMarkKeep(c,cw,ch){
  const w=c.x1-c.x0+1,h=c.y1-c.y0+1,area=w*h;
  if(h<ch*0.012||h>ch*0.085)return false;
  if(w<4||w>cw*0.16)return false;
  if(c.cnt<40)return false;
  const fill=c.cnt/area;
  if(fill<0.05||fill>0.82)return false;
  const ar=w/h;
  if(ar>4.5||ar<0.22)return false;
  return true;
}

/* 勾 / 叉判别：叉在两条对角线上的笔画能量都高且接近；勾只有一条主斜笔 */
function wrShapeOf(mask,c){
  const m=mask.m,w=mask.w, cw=c.x1-c.x0+1, ch=c.y1-c.y0+1, N=20;
  const g=new Uint8Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const sx=c.x0+Math.floor(x/N*cw), sy=c.y0+Math.floor(y/N*ch);
    g[y*N+x]=m[sy*w+sx]?1:0;
  }
  const band=dir=>{
    let hit=0,tot=0;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const nx=x/(N-1),ny=y/(N-1);
      const dd=dir>0?Math.abs(nx-ny):Math.abs(nx+ny-1);
      if(dd<0.17){tot++;if(g[y*N+x])hit++;}
    }
    return tot?hit/tot:0;
  };
  const e1=band(1), e2=band(-1);   /* e1 左上→右下；e2 右上→左下 */
  const bal=Math.min(e1,e2)/(Math.max(e1,e2)||1);
  let shape='?';
  if(e1>0.2&&e2>0.2&&bal>0.58)shape='x';
  else if(e2>0.16&&e1<0.15)shape='v';
  else if(e2>e1*1.3)shape='v';
  else shape='x';
  return {shape:shape,e1:+e1.toFixed(2),e2:+e2.toFixed(2)};
}

/* 同一行出现 3 个以上小色块 → 是红色印刷文字（标题/印章），不是手写勾叉 */
function wrDropTextRows(marks){
  const used=new Array(marks.length).fill(false), groups=[];
  for(let i=0;i<marks.length;i++){
    if(used[i])continue;
    used[i]=true;
    const g=[i], a=marks[i];
    for(let j=i+1;j<marks.length;j++){
      if(used[j])continue;
      const b=marks[j], hh=Math.max(a.h,b.h);
      if(Math.abs(a.cy-b.cy)<hh*0.6 && Math.abs(a.cx-b.cx)<hh*4.5){used[j]=true;g.push(j);}
    }
    groups.push(g);
  }
  const keep=[];
  groups.forEach(g=>{
    if(g.length>=3)return;                 /* 整行文字，丢弃 */
    if(g.length===2){
      const [p,q]=[marks[g[0]],marks[g[1]]];
      const same=t=>Math.abs(p.w-t.w)<t.w*0.45&&Math.abs(p.h-t.h)<t.h*0.45;
      if(same(q))return;                   /* 两个几乎同尺寸的字 → 也是文字 */
    }
    g.forEach(i=>keep.push(marks[i]));
  });
  return keep;
}

/* 页面画布 → 批改标记列表（cx/cy 为标记中心） */
function wrDetectMarks(cv){
  let best=null;
  const tones=['red','blue'];
  for(let ti=0;ti<tones.length;ti++){
    const tone=tones[ti];
    const mask=wrColorMask(cv,tone);
    if(mask.n<80)continue;
    const comps=wrComponents(mask).filter(c=>wrMarkKeep(c,mask.w,mask.h));
    if(!best||comps.length>best.comps.length)best={tone:tone,mask:mask,comps:comps};
    if(tone==='red'&&comps.length)break;
  }
  if(!best)return {tone:'',marks:[]};
  let raw=best.comps.map(c=>({
    x:c.x0,y:c.y0,w:c.x1-c.x0+1,h:c.y1-c.y0+1,
    cx:(c.x0+c.x1)/2, cy:(c.y0+c.y1)/2, _c:c
  }));
  raw=wrDropTextRows(raw);
  const marks=raw.map(m=>{
    const s=wrShapeOf(best.mask,m._c);
    return {x:m.x,y:m.y,w:m.w,h:m.h,cx:m.cx,cy:m.cy,shape:s.shape,e1:s.e1,e2:s.e2};
  });
  return {tone:best.tone,marks:marks};
}

/* ==========================================================================
   标记型卷子：老师用红色方框圈住学生选错的答案，学生答案是金黄色字母
   这类扫描件没有文字层，靠「彩色答案字母」定位题目、靠「红框」定位错题
   ========================================================================== */

/* 分离式膨胀：把扫描造成断续的红框线连成完整轮廓 */
function wrDilate(mask,r){
  const w=mask.w,h=mask.h,m=mask.m;
  const t=new Uint8Array(w*h),o=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    for(let dx=-r;dx<=r;dx++){const nx=x+dx;if(nx>=0&&nx<w&&m[y*w+nx]){t[y*w+x]=1;break;}}
  }
  let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    for(let dy=-r;dy<=r;dy++){const ny=y+dy;if(ny>=0&&ny<h&&t[ny*w+x]){o[y*w+x]=1;n++;break;}}
  }
  return {m:o,w,h,n};
}

/* 红色方框：四边有笔画、中心是空的 → 老师圈出的错题 */
function wrDetectFrames(cv){
  const raw=wrColorMask(cv,'red');
  if(raw.n<150)return [];
  const W=cv.width,H=cv.height;
  const comps=wrComponents(wrDilate(raw,2));
  const out=[];
  comps.forEach(c=>{
    const w=c.x1-c.x0+1,h=c.y1-c.y0+1;
    if(w<24||h<44||w>W*0.14||h>H*0.16)return;
    const ar=w/h;if(ar<0.3||ar>2.2)return;
    let cnt=0,coreHit=0,coreN=0,edgeHit=0,edgeN=0;
    for(let y=c.y0;y<=c.y1;y++)for(let x=c.x0;x<=c.x1;x++){
      const hit=raw.m[y*W+x]?1:0;cnt+=hit;
      const fx=(x-c.x0)/w,fy=(y-c.y0)/h;
      if(fx>0.28&&fx<0.72&&fy>0.28&&fy<0.72){coreN++;coreHit+=hit;}
      else{edgeN++;edgeHit+=hit;}
    }
    if(cnt<100)return;
    const cr=coreHit/(coreN||1),er=edgeHit/(edgeN||1);
    if(cr>0.16||er<0.055||er<cr*1.1)return;
    out.push({x:c.x0,y:c.y0,w,h,cx:(c.x0+c.x1)/2,cy:(c.y0+c.y1)/2});
  });
  out.sort((a,b)=>a.cy-b.cy);
  const merged=[];
  out.forEach(f=>{
    const g=merged.find(q=>Math.abs(q.cy-f.cy)<Math.max(q.h,f.h)*0.75&&Math.abs(q.cx-f.cx)<Math.max(q.w,f.w)*0.8);
    if(g){
      const x0=Math.min(g.x,f.x),y0=Math.min(g.y,f.y),x1=Math.max(g.x+g.w,f.x+f.w),y1=Math.max(g.y+g.h,f.y+f.h);
      g.x=x0;g.y=y0;g.w=x1-x0;g.h=y1-y0;g.cx=(x0+x1)/2;g.cy=(y0+y1)/2;
    }else merged.push(Object.assign({},f));
  });
  return merged;
}

/* 金黄色答案字母：每题左侧一个，正好落在题号行上，可当切题锚点 */
function wrDetectAnchors(cv){
  const mask=wrColorMask(cv,'yellow');
  if(mask.n<100)return [];
  const W=cv.width,H=cv.height;
  const comps=wrComponents(mask).filter(c=>{
    const w=c.x1-c.x0+1,h=c.y1-c.y0+1;
    return c.cnt>=28&&w>=7&&h>=9&&w<W*0.055&&h<H*0.055&&c.cnt/(w*h)>0.07;
  });
  const items=comps.map(c=>({cx:(c.x0+c.x1)/2,cy:(c.y0+c.y1)/2,w:c.x1-c.x0+1,h:c.y1-c.y0+1}));
  items.sort((a,b)=>a.cy-b.cy);
  const gs=[];
  items.forEach(it=>{
    const g=gs.find(q=>Math.abs(q.cy-it.cy)<Math.max(q.h,it.h)*1.12);
    if(g){g.cy=(g.cy*g.n+it.cy)/(g.n+1);g.n++;g.h=Math.max(g.h,it.h);g.cx=Math.min(g.cx,it.cx);g.w=Math.max(g.w,it.w);}
    else gs.push({cx:it.cx,cy:it.cy,w:it.w,h:it.h,n:1});
  });
  return gs.filter(g=>g.cy>H*0.02&&g.cy<H*0.96);
}

/* 无文字层时按锚点切题，并按题目间距等距外推到页底 */
function wrSplitByAnchors(anchors,W,H){
  const ys=anchors.map(a=>a.cy).sort((a,b)=>a-b);
  const clean=[];ys.forEach(y=>{if(!clean.length||y-clean[clean.length-1]>H*0.045)clean.push(y);});
  const gaps=clean.slice(1).map((y,i)=>y-clean[i]).filter(g=>g>H*0.07&&g<H*0.45).sort((a,b)=>a-b);
  const d=gaps.length?gaps[Math.floor(gaps.length/2)]:H*0.19;
  let y=clean[clean.length-1];
  while(y+d<H*0.90){y+=d;clean.push(y);}
  const pad=H*0.018;
  return clean.map((cy,i)=>{
    const y0=Math.max(0,cy-pad),y1=(i+1<clean.length?clean[i+1]-pad:H*0.985);
    if(y1-y0<H*0.05)return null;
    return {no:'',x:Math.round(W*0.012),y:Math.round(y0),w:Math.round(W*0.976),h:Math.round(y1-y0)};
  }).filter(Boolean);
}

/* 统一分析：有文字层按题号切；无文字层按彩色答案锚点切；红框 / 勾叉判错 */
function wrAnalyze(cv,tc,S){
  const cap=1400,s=Math.min(1,cap/Math.max(cv.width,cv.height));
  const c=document.createElement('canvas');
  c.width=Math.round(cv.width*s);c.height=Math.round(cv.height*s);
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0,c.width,c.height);
  const up=o=>{
    const q={};['x','y','w','h','cx','cy'].forEach(k=>{if(o[k]!=null)q[k]=o[k]/s;});
    if(o.shape)q.shape=o.shape;if(o.e1!=null)q.e1=o.e1;if(o.e2!=null)q.e2=o.e2;return q;
  };
  const det=wrDetectMarks(c);
  const frames=wrDetectFrames(c).map(up);
  const anchors=wrDetectAnchors(c).map(up);
  let boxes=[];
  try{boxes=wrSplitQuestions(tc,cv.width,cv.height,S);}catch(e){}
  let mode='tick';
  if(!boxes.length&&anchors.length){
    boxes=wrSplitByAnchors(anchors.map(a=>({cy:a.cy*s})),c.width,c.height)
      .map(b=>({no:'',x:b.x/s,y:b.y/s,w:b.w/s,h:b.h/s}));
    mode='anchor';
  }
  if(frames.length)mode='frame';
  const marks=det.marks.map(up).concat(frames.map(f=>Object.assign({},f,{shape:'frame'})));
  return {boxes,marks,frames,anchors,mode,tone:det.tone};
}
