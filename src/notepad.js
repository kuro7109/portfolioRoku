/* =====================================================================================
   NOTEPAD (APPS.notepad): a sketch pad that opens in the app window from Experiments.
   Tools: spray pen (P), marker (M), eraser (E), select (S). [ and ] change the size,
   Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z or Ctrl+Y redo, Esc clears the selection.
   Paper: plain, ruled or dotted, light or dark.
   Every mark is stored as a vector stroke (spray dots are stored too), so the page can be
   redrawn sharply at any export size. Export the whole page or a selected box, as JPEG or
   PDF, in several shapes (original, A4, A4 landscape, A5, 1:1, 4:5, 16:9, 9:16) and sizes.
   The PDF is written by a tiny built-in writer (one page, one JPEG), so no library is needed.
   The drawing stays in memory while the page is open, so closing and reopening keeps it.
   ===================================================================================== */
(function(){
const NP_IC={
  spray:'<path d="M9 3h4v3H9z"/><path d="M8 6h6a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z"/><path d="M17.5 4h.01M19.5 2.5h.01M19.5 5.5h.01M21.5 4h.01"/>',
  marker:'<path d="m14.5 4.5 5 5L10 19H5v-5z"/><path d="m12 7 5 5"/>',
  eraser:'<path d="m7 21-4-4a2 2 0 0 1 0-2.8L13.2 4a2 2 0 0 1 2.8 0L21 9a2 2 0 0 1 0 2.8L12 21"/><path d="M7 21h14"/><path d="m9 11 6 6"/>',
  select:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/>',
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14h10l1-14"/>',
  paper:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>',
  down:'<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>'
};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NP_IC[n]}</svg>`;
const TOOLS=[{id:"spray",n:"Spray pen",k:"P"},{id:"marker",n:"Marker",k:"M"},{id:"eraser",n:"Eraser",k:"E"},{id:"select",n:"Select an area",k:"S"}];
const COLORS=["#111111","#ffffff","#ef4444","#f97316","#facc15","#22c55e","#06b6d4","#3b82f6","#8b5cf6","#ec4899"];
const SIZES={spray:[6,80],marker:[2,60],eraser:[8,120]};
const MARKER_A=.72;
const PAPER={light:{bg:"#fbfaf7",line:"rgba(37,99,235,.17)",dot:"rgba(0,0,0,.22)",margin:"rgba(239,68,68,.38)"},
             dark:{bg:"#131313",line:"rgba(255,255,255,.09)",dot:"rgba(255,255,255,.17)",margin:"rgba(248,113,113,.3)"}};
/* Export shapes: a = width / height (null = same as the area), pdf = page size in points */
const SHAPES={orig:{n:"Original",a:null,f:"original"},a4:{n:"A4",a:210/297,f:"a4",pdf:[595.28,841.89]},a4l:{n:"A4 landscape",a:297/210,f:"a4-landscape",pdf:[841.89,595.28]},
  a5:{n:"A5",a:148/210,f:"a5",pdf:[419.53,595.28]},sq:{n:"1:1",a:1,f:"square"},p45:{n:"4:5",a:4/5,f:"4x5"},w169:{n:"16:9",a:16/9,f:"16x9"},s916:{n:"9:16",a:9/16,f:"9x16"}};
const RES=[[1080,"Small"],[2160,"Medium"],[3840,"Large"]];

/* State lives outside mount, so the drawing survives closing and reopening the window. */
const S={strokes:[],redo:[],tool:"spray",color:null,size:{spray:22,marker:14,eraser:36},paper:{kind:"plain",dark:null},sel:null,
  exp:{area:"page",shape:"orig",res:2160,fmt:"jpeg"}};

/* ---------- Drawing helpers (all in page coordinates; the caller sets the transform) ---------- */
function drawPaper(x,x0,y0,x1,y1){
  const P=S.paper.dark?PAPER.dark:PAPER.light; x.fillStyle=P.bg; x.fillRect(x0,y0,x1-x0,y1-y0);
  if(S.paper.kind==="ruled"){ const g=32; x.lineWidth=1; x.strokeStyle=P.line; x.beginPath();
    for(let y=Math.ceil(y0/g)*g;y<=y1;y+=g){ x.moveTo(x0,y); x.lineTo(x1,y); } x.stroke();
    if(x0<=72&&x1>=72){ x.strokeStyle=P.margin; x.beginPath(); x.moveTo(72,y0); x.lineTo(72,y1); x.stroke(); } }
  else if(S.paper.kind==="dotted"){ const g=24; x.fillStyle=P.dot; x.beginPath();
    for(let y=Math.ceil(y0/g)*g;y<=y1;y+=g) for(let xx=Math.ceil(x0/g)*g;xx<=x1;xx+=g){ x.moveTo(xx+1.2,y); x.arc(xx,y,1.2,0,6.2832); } x.fill(); }
}
function pathOf(x,p){ const n=p.length/2; x.beginPath(); x.moveTo(p[0],p[1]);
  if(n===1){ x.lineTo(p[0]+.01,p[1]); return; }
  for(let i=1;i<n-1;i++) x.quadraticCurveTo(p[2*i],p[2*i+1],(p[2*i]+p[2*i+2])/2,(p[2*i+1]+p[2*i+3])/2);
  x.lineTo(p[2*n-2],p[2*n-1]); }
function sprayDots(x,c,d,from=0){ x.fillStyle=c; x.beginPath(); for(let i=from;i<d.length;i+=3){ x.moveTo(d[i]+d[i+2],d[i+1]); x.arc(d[i],d[i+1],d[i+2],0,6.2832); } x.fill(); }
const wipe=x=>{ x.save(); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,x.canvas.width,x.canvas.height); x.restore(); };
/* Strokes after the last "clear" are the ones you can see. */
const visible=()=>{ let i=S.strokes.length; while(i--) if(S.strokes[i].t==="clear") break; return S.strokes.slice(i+1); };
function renderStrokes(x,list,scratch){
  for(const s of list){
    if(s.t==="spray") sprayDots(x,s.c,s.d);
    else if(s.t==="eraser"){ x.save(); x.globalCompositeOperation="destination-out"; x.lineCap=x.lineJoin="round"; x.lineWidth=s.w; x.strokeStyle="#000"; pathOf(x,s.p); x.stroke(); x.restore(); }
    else if(s.t==="marker"){ wipe(scratch); scratch.lineCap=scratch.lineJoin="round"; scratch.lineWidth=s.w; scratch.strokeStyle=s.c; pathOf(scratch,s.p); scratch.stroke();
      x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=MARKER_A; x.drawImage(scratch.canvas,0,0); x.restore(); wipe(scratch); }
  }
}
/* Spray: dots fall in a soft circle, thick in the middle and thin at the edge, with a few stray drops. */
function gauss(){ let u=0; while(!u) u=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*Math.random()); }
function emit(d,x,y,r){ const base=Math.max(.45,Math.min(2.4,r*.05)), a=Math.random()*6.2832; let rr,s;
  if(Math.random()<.015){ rr=r*(.85+Math.random()*.5); s=base*(1.1+Math.random()*1.4); }
  else { rr=Math.min(r,Math.abs(gauss())*r*.42); s=base*(.45+Math.random()*.9); }
  d.push(x+Math.cos(a)*rr,y+Math.sin(a)*rr,s); }

/* ---------- Export: render the chosen area onto a new canvas at the chosen shape and size ---------- */
function outSize(L,W,H){
  const area=(S.exp.area==="sel"&&S.sel)?S.sel:{x:0,y:0,w:W,h:H}, asp=SHAPES[S.exp.shape].a||area.w/area.h;
  return asp>=1?{area,ow:L,oh:Math.max(1,Math.round(L/asp))}:{area,ow:Math.max(1,Math.round(L*asp)),oh:L}; }
function exportCanvas(L,W,H){
  const {area,ow,oh}=outSize(L,W,H), sh=SHAPES[S.exp.shape];
  const pad=sh.a?.06:0, k=Math.min(ow*(1-2*pad)/area.w,oh*(1-2*pad)/area.h);
  const ox=(ow-area.w*k)/2-area.x*k, oy=(oh-area.h*k)/2-area.y*k;
  const mk=()=>{ const c=document.createElement("canvas"); c.width=ow; c.height=oh; const x=c.getContext("2d"); x.setTransform(k,0,0,k,ox,oy); return x; };
  const out=mk(), ink=mk(), scr=mk();
  drawPaper(out,-ox/k,-oy/k,(ow-ox)/k,(oh-oy)/k);
  renderStrokes(ink,visible(),scr);
  out.setTransform(1,0,0,1,0,0); out.save(); out.beginPath(); out.rect(area.x*k+ox,area.y*k+oy,area.w*k,area.h*k); out.clip(); out.drawImage(ink.canvas,0,0); out.restore();
  ink.canvas.width=scr.canvas.width=0;
  return out.canvas;
}
const blobOf=(c,t,q)=>new Promise(r=>c.toBlob(r,t,q));
/* A one-page PDF holding one JPEG that fills the page. */
async function pdfOf(c,pw,ph){
  const jpg=new Uint8Array(await (await blobOf(c,"image/jpeg",.92)).arrayBuffer());
  const enc=new TextEncoder(), parts=[], offs=[]; let len=0; const f=n=>n.toFixed(2);
  const add=x=>{ const b=typeof x==="string"?enc.encode(x):x; parts.push(b); len+=b.length; };
  const obj=(n,s)=>{ offs[n]=len; add(`${n} 0 obj\n${s}\nendobj\n`); };
  add("%PDF-1.4\n%âãÏÓ\n");
  obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
  obj(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pw)} ${f(ph)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offs[4]=len; add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); add(jpg); add("\nendstream\nendobj\n");
  const cs=`q ${f(pw)} 0 0 ${f(ph)} 0 0 cm /Im0 Do Q`; obj(5,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  const xref=len; let t="xref\n0 6\n0000000000 65535 f \n"; for(let i=1;i<=5;i++) t+=String(offs[i]).padStart(10,"0")+" 00000 n \n";
  add(t+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts,{type:"application/pdf"});
}
function pageSize(c){ const p=SHAPES[S.exp.shape].pdf; if(p) return p; const s=842/Math.max(c.width,c.height); return [c.width*s,c.height*s]; }
function saveBlob(blob,name){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }

APPS.notepad={title:"Notepad",mount(body,tools){
  const dlg=body.closest("dialog"), html=document.documentElement;
  if(S.paper.dark===null) S.paper.dark=typeof isDark==="function"?isDark():matchMedia("(prefers-color-scheme: dark)").matches;
  if(!S.color) S.color=S.paper.dark?"#ffffff":"#111111";
  const seg=(k,opts)=>`<div class="np-seg" data-k="${k}">${opts.map(([v,n])=>`<button type="button" data-v="${v}">${esc(n)}</button>`).join("")}</div>`;
  tools.innerHTML=`<button type="button" class="np-tl" data-act="undo" aria-label="Undo" title="Undo (Ctrl+Z)">${ic("undo")}<span>Undo</span></button>`+
    `<button type="button" class="np-tl" data-act="redo" aria-label="Redo" title="Redo (Ctrl+Shift+Z)">${ic("redo")}<span>Redo</span></button>`+
    `<button type="button" class="np-tl" data-act="clear" aria-label="Clear the page" title="Clear the page">${ic("trash")}<span>Clear</span></button>`+
    `<button type="button" class="np-tl pri" data-act="export" aria-label="Export" title="Export as JPEG or PDF">${ic("down")}<span>Export</span></button>`;
  body.innerHTML=`<div class="np">
    <div class="np-stage"><canvas></canvas><canvas></canvas><canvas class="np-live"></canvas><canvas></canvas><div class="np-ring"></div></div>
    <div class="np-hint"><b>Hold and drag to spray</b><div class="keys"><span><kbd>P</kbd> Spray</span><span><kbd>M</kbd> Marker</span><span><kbd>E</kbd> Eraser</span><span><kbd>S</kbd> Select</span><span><kbd>[</kbd><kbd>]</kbd> Size</span></div></div>
    <div class="np-chip" hidden><button type="button" class="np-tl pri" data-act="export-sel">${ic("down")}<span>Export selection</span></button><button type="button" class="np-ib" data-act="unsel" aria-label="Clear selection">${ic("x")}</button></div>
    <div class="np-dock" role="toolbar" aria-label="Notepad tools">
      ${TOOLS.map(t=>`<button type="button" class="np-tb" data-tool="${t.id}" aria-label="${t.n} (${t.k})" title="${t.n} (${t.k})">${ic(t.id)}<kbd>${t.k}</kbd></button>`).join("")}
      <span class="np-sep"></span>
      ${COLORS.map(c=>`<button type="button" class="np-sw" data-color="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join("")}
      <label class="np-cc" title="Pick any colour"><input type="color" aria-label="Pick any colour"></label>
      <span class="np-sep"></span>
      <label class="np-size"><span class="sr">Size</span><input type="range" aria-label="Size"><output></output></label>
      <span class="np-sep"></span>
      <button type="button" class="np-tb" data-act="paper" aria-label="Paper" title="Paper">${ic("paper")}</button>
    </div>
    <div class="np-pop np-paper" hidden>${seg("kind",[["plain","Plain"],["ruled","Ruled"],["dotted","Dotted"]])}${seg("dark",[["0","Light"],["1","Dark"]])}</div>
    <div class="np-pop np-exp" hidden role="dialog" aria-label="Export">
      <div class="np-ph"><b>Export</b><button type="button" class="np-ib" data-act="exp-x" aria-label="Close export">${ic("x")}</button></div>
      <div class="np-row"><span>Area</span>${seg("area",[["page","Whole page"],["sel","Selection"]])}<small class="np-note">Use the select tool (S) and drag a box to export just that part.</small></div>
      <div class="np-row"><span>Shape</span>${seg("shape",Object.entries(SHAPES).map(([k,v])=>[k,v.n]))}</div>
      <div class="np-row"><span>Size</span>${seg("res",RES)}</div>
      <div class="np-row"><span>Format</span>${seg("fmt",[["jpeg","JPEG"],["pdf","PDF"]])}</div>
      <div class="np-prev"><canvas></canvas></div>
      <p class="np-dim mono"></p>
      <button type="button" class="btn pri np-dl" data-act="download"></button>
    </div>
    <div class="np-toast" role="status" aria-live="polite"></div>
  </div>`;
  const root=body.firstElementChild, stage=root.querySelector(".np-stage"), cv=[...stage.querySelectorAll("canvas")];
  const [paperX,inkX,liveX,ovX]=cv.map(c=>c.getContext("2d"));
  const ring=root.querySelector(".np-ring"), hint=root.querySelector(".np-hint"), chip=root.querySelector(".np-chip");
  const range=root.querySelector(".np-size input"), outN=root.querySelector(".np-size output"), cc=root.querySelector(".np-cc input");
  const popPaper=root.querySelector(".np-paper"), popExp=root.querySelector(".np-exp"), prev=root.querySelector(".np-prev canvas"), dim=root.querySelector(".np-dim"), dl=root.querySelector(".np-dl"), toastEl=root.querySelector(".np-toast");
  liveX.canvas.style.opacity=MARKER_A;
  let W=1,H=1,dpr=1;

  function say(t){ toastEl.textContent=t; toastEl.classList.add("show"); clearTimeout(say.t); say.t=setTimeout(()=>toastEl.classList.remove("show"),2200); }
  function sizeAll(){ const r=stage.getBoundingClientRect(); W=Math.max(1,Math.round(r.width)); H=Math.max(1,Math.round(r.height)); dpr=Math.min(2,window.devicePixelRatio||1);
    for(const c of cv){ c.width=Math.round(W*dpr); c.height=Math.round(H*dpr); c.style.width=W+"px"; c.style.height=H+"px"; c.getContext("2d").setTransform(dpr,0,0,dpr,0,0); }
    redrawPaper(); redrawInk(); drawOverlay(); }
  function redrawPaper(){ drawPaper(paperX,0,0,W,H); root.classList.toggle("dark",!!S.paper.dark); }
  function redrawInk(){ wipe(inkX); renderStrokes(inkX,visible(),liveX); refresh(); }

  /* ---------- UI state ---------- */
  const sizeOf=t=>t==="eraser"?S.size.eraser:t==="marker"?S.size.marker:S.size.spray;
  function refresh(){
    root.querySelectorAll("[data-tool]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tool===S.tool));
    let known=false; root.querySelectorAll(".np-sw").forEach(b=>{ const on=b.dataset.color===S.color; known=known||on; b.setAttribute("aria-pressed",on); });
    cc.parentElement.setAttribute("aria-pressed",!known); cc.value=S.color;
    const t=S.tool==="select"?null:S.tool; range.disabled=!t;
    if(t){ range.min=SIZES[t][0]; range.max=SIZES[t][1]; range.value=sizeOf(t); outN.textContent=sizeOf(t); } else outN.textContent="–";
    const vis=visible().length;
    tools.querySelector('[data-act="undo"]').disabled=!S.strokes.length; tools.querySelector('[data-act="redo"]').disabled=!S.redo.length; tools.querySelector('[data-act="clear"]').disabled=!vis;
    hint.classList.toggle("off",vis>0||S.strokes.length>0);
    popPaper.querySelectorAll('[data-k="kind"] button').forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===S.paper.kind));
    popPaper.querySelectorAll('[data-k="dark"] button').forEach(b=>b.setAttribute("aria-pressed",(b.dataset.v==="1")===!!S.paper.dark));
    ringStyle();
  }
  function setTool(t){ S.tool=t; refresh(); }
  function setColor(c){ S.color=c; if(S.tool==="eraser"||S.tool==="select") S.tool="spray"; refresh(); }
  function bump(dir){ const t=S.tool; if(t==="select") return; const [lo,hi]=SIZES[t], v=sizeOf(t), step=Math.max(1,Math.round(v*.15));
    S.size[t]=Math.max(lo,Math.min(hi,v+dir*step)); refresh(); }
  function ringStyle(){ const t=S.tool, d=t==="select"?22:t==="spray"?S.size.spray*2:sizeOf(t);
    ring.className="np-ring "+(t==="select"?"cross":t)+(ring.classList.contains("on")?" on":""); ring.style.width=ring.style.height=d+"px"; ring.dataset.d=d; }
  function ringMove(p){ const d=+ring.dataset.d||20; ring.style.transform=`translate(${p.x-d/2}px,${p.y-d/2}px)`; }

  /* ---------- History ---------- */
  function commit(s){ S.strokes.push(s); S.redo=[]; refresh(); }
  function undo(){ if(!S.strokes.length) return; S.redo.push(S.strokes.pop()); redrawInk(); }
  function redo(){ if(!S.redo.length) return; S.strokes.push(S.redo.pop()); redrawInk(); }
  function clearPage(){ if(!visible().length) return; commit({t:"clear"}); redrawInk(); say("Page cleared. Press Ctrl+Z to bring it back."); }

  /* ---------- Selection overlay ---------- */
  let ants=0, antsT=0, dragging=false;
  function drawOverlay(){ wipe(ovX); const s=S.sel;
    if(!s){ chip.hidden=true; clearInterval(antsT); antsT=0; return; }
    ovX.fillStyle="rgba(0,0,0,.24)"; ovX.beginPath(); ovX.rect(0,0,W,H); ovX.rect(s.x,s.y,s.w,s.h); ovX.fill("evenodd");
    ovX.lineWidth=1.5; ovX.setLineDash([6,5]);
    ovX.strokeStyle="#ffffff"; ovX.lineDashOffset=-ants; ovX.strokeRect(s.x,s.y,s.w,s.h);
    ovX.strokeStyle="#0a0a0a"; ovX.lineDashOffset=-ants+5.5; ovX.strokeRect(s.x,s.y,s.w,s.h); ovX.setLineDash([]);
    const lbl=`${Math.round(s.w)} × ${Math.round(s.h)}`; ovX.font="500 12px 'IBM Plex Mono',ui-monospace,monospace"; const tw=ovX.measureText(lbl).width+14;
    const ly=s.y>30?s.y-28:s.y+8, lx=Math.min(Math.max(4,s.x),W-tw-4);
    ovX.fillStyle="rgba(10,10,10,.85)"; ovX.beginPath(); ovX.roundRect?ovX.roundRect(lx,ly,tw,22,11):ovX.rect(lx,ly,tw,22); ovX.fill();
    ovX.fillStyle="#fafafa"; ovX.textBaseline="middle"; ovX.fillText(lbl,lx+7,ly+11.5);
    if(!antsT) antsT=setInterval(()=>{ ants=(ants+1)%22; drawOverlay(); },90);
    if(!dragging){ chip.hidden=false; const cw=chip.offsetWidth||210, ch=chip.offsetHeight||40;
      let top=s.y+s.h+10; if(top+ch>H-90) top=Math.max(8,s.y-ch-36);
      chip.style.left=Math.min(Math.max(8,s.x+s.w-cw),W-cw-8)+"px"; chip.style.top=top+"px"; }
    else chip.hidden=true;
  }
  function clearSel(){ S.sel=null; if(S.exp.area==="sel") S.exp.area="page"; drawOverlay(); if(!popExp.hidden) expRefresh(); }

  /* ---------- Pointer: drawing and selecting ---------- */
  let pid=null, cur=null, last=null, drawing=null, raf=0, lastT=0, pf=1, rect=null, selFrom=null;
  const pt=e=>({x:e.clientX-rect.left,y:e.clientY-rect.top});
  const pressure=e=>e.pointerType==="pen"&&e.pressure>0?.25+e.pressure*1.25:1;
  function sprayFrame(){ if(!drawing||drawing.t!=="spray") return;
    const now=performance.now(), dt=Math.min(50,now-lastT); lastT=now;
    const r=S.size.spray, from=drawing.d.length, seg=Math.hypot(cur.x-last.x,cur.y-last.y);
    let n=(r*.09*dt+seg*r*.05)*pf; n=Math.floor(n)+(Math.random()<n%1?1:0);
    for(let i=0;i<n;i++){ const t=Math.random(); emit(drawing.d,last.x+(cur.x-last.x)*t,last.y+(cur.y-last.y)*t,r); }
    last={x:cur.x,y:cur.y};
    if(drawing.d.length>from) sprayDots(inkX,drawing.c,drawing.d,from);
    raf=requestAnimationFrame(sprayFrame); }
  function liveStroke(){ const s=drawing;
    if(s.t==="marker"){ wipe(liveX); liveX.lineCap=liveX.lineJoin="round"; liveX.lineWidth=s.w; liveX.strokeStyle=s.c; pathOf(liveX,s.p); liveX.stroke(); }
    else { inkX.save(); inkX.globalCompositeOperation="destination-out"; inkX.lineCap=inkX.lineJoin="round"; inkX.lineWidth=s.w; inkX.strokeStyle="#000"; pathOf(inkX,s.p.slice(-8)); inkX.stroke(); inkX.restore(); } }
  function down(e){
    if(pid!==null||(e.pointerType==="mouse"&&e.button!==0)) return;
    if(!popPaper.hidden||!popExp.hidden){ closePops(); return; } /* a tap that closes a panel doesn't draw */
    pid=e.pointerId; try{ stage.setPointerCapture(pid); }catch(_){}
    rect=stage.getBoundingClientRect(); const p=pt(e); pf=pressure(e); ringMove(p);
    if(S.tool==="select"){ dragging=true; selFrom=p; S.sel={x:p.x,y:p.y,w:0,h:0}; drawOverlay(); return; }
    hint.classList.add("off");
    if(S.tool==="spray"){ drawing={t:"spray",c:S.color,d:[]}; cur=p; last=p; lastT=performance.now(); for(let i=0;i<Math.round(S.size.spray*.6*pf);i++) emit(drawing.d,p.x,p.y,S.size.spray); sprayDots(inkX,drawing.c,drawing.d); raf=requestAnimationFrame(sprayFrame); }
    else { drawing={t:S.tool,c:S.color,w:sizeOf(S.tool),p:[p.x,p.y]}; liveStroke(); }
  }
  function move(e){
    if(!rect||pid===null) rect=stage.getBoundingClientRect();
    if(e.pointerType!=="touch"){ ring.classList.add("on"); ringMove(pt(e)); }
    if(e.pointerId!==pid) return;
    if(S.tool==="select"&&selFrom){ const p=pt(e), x=Math.max(0,Math.min(W,p.x)), y=Math.max(0,Math.min(H,p.y));
      S.sel={x:Math.min(selFrom.x,x),y:Math.min(selFrom.y,y),w:Math.abs(x-selFrom.x),h:Math.abs(y-selFrom.y)}; drawOverlay(); return; }
    if(!drawing) return; pf=pressure(e);
    if(drawing.t==="spray"){ cur=pt(e); return; }
    const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
    for(const ev of (evs.length?evs:[e])){ const p=pt(ev), n=drawing.p.length; if(Math.hypot(p.x-drawing.p[n-2],p.y-drawing.p[n-1])<.8) continue; drawing.p.push(p.x,p.y); }
    liveStroke();
  }
  function up(e){
    if(e.pointerId!==pid) return; pid=null; try{ stage.releasePointerCapture(e.pointerId); }catch(_){}
    if(S.tool==="select"&&selFrom){ selFrom=null; dragging=false;
      if(!S.sel||S.sel.w<8||S.sel.h<8){ clearSel(); return; }
      S.exp.area="sel"; drawOverlay(); if(!popExp.hidden) expRefresh(); return; }
    if(!drawing) return; cancelAnimationFrame(raf); const s=drawing; drawing=null;
    if(s.t==="spray"){ if(s.d.length) commit({t:"spray",c:s.c,d:Float32Array.from(s.d)}); }
    else if(s.t==="marker"){ inkX.save(); inkX.setTransform(1,0,0,1,0,0); inkX.globalAlpha=MARKER_A; inkX.drawImage(liveX.canvas,0,0); inkX.restore(); wipe(liveX); commit(s); }
    else commit(s);
  }
  stage.addEventListener("pointerdown",down); stage.addEventListener("pointermove",move);
  stage.addEventListener("pointerup",up); stage.addEventListener("pointercancel",up);
  stage.addEventListener("pointerenter",e=>{ if(e.pointerType!=="touch"){ html.classList.add("np-hover"); ring.classList.add("on"); } });
  stage.addEventListener("pointerleave",()=>{ html.classList.remove("np-hover"); ring.classList.remove("on"); });

  /* ---------- Popovers ---------- */
  function closePops(){ popPaper.hidden=true; popExp.hidden=true; }
  function openPaper(btn){ const was=!popPaper.hidden; closePops(); if(was) return; popPaper.hidden=false;
    const br=btn.getBoundingClientRect(), rr=root.getBoundingClientRect(), w=popPaper.offsetWidth;
    popPaper.style.left=Math.min(Math.max(8,br.left+br.width/2-rr.left-w/2),rr.width-w-8)+"px"; popPaper.style.bottom=(rr.bottom-br.top+10)+"px"; }
  function expRefresh(){
    const hasSel=!!S.sel; if(!hasSel&&S.exp.area==="sel") S.exp.area="page";
    popExp.querySelectorAll(".np-seg").forEach(g=>{ const k=g.dataset.k; g.querySelectorAll("button").forEach(b=>{ b.setAttribute("aria-pressed",String(S.exp[k])===b.dataset.v); if(k==="area"&&b.dataset.v==="sel") b.disabled=!hasSel; }); });
    popExp.querySelector(".np-note").hidden=hasSel;
    const c=exportCanvas(260,W,H), {ow:pw,oh:ph}=outSize(S.exp.res,W,H);
    prev.width=c.width; prev.height=c.height; prev.getContext("2d").drawImage(c,0,0); c.width=0;
    const sh=SHAPES[S.exp.shape], mm=sh.pdf?` · ${sh.n} page`:"";
    dim.textContent=`${pw} × ${ph} px${S.exp.fmt==="pdf"?mm:""}`;
    dl.innerHTML=`${ic("down")} Download ${S.exp.fmt==="pdf"?"PDF":"JPEG"}`;
  }
  function openExp(area){ closePops(); if(area) S.exp.area=area; popExp.hidden=false; expRefresh(); }
  async function download(){
    dl.disabled=true; try{
      const c=exportCanvas(S.exp.res,W,H), sh=SHAPES[S.exp.shape];
      const name=`notepad-${S.exp.area==="sel"&&S.sel?"selection":"page"}-${sh.f}-${c.width}x${c.height}`;
      let blob, file;
      if(S.exp.fmt==="pdf"){ const [pw,ph]=pageSize(c); blob=await pdfOf(c,pw,ph); file=name+".pdf"; }
      else { blob=await blobOf(c,"image/jpeg",.92); file=name+".jpg"; }
      c.width=0; if(!blob) throw new Error("export failed");
      saveBlob(blob,file); say(`Downloaded ${file}`);
    }catch(err){ console.error(err); say("Couldn't export that. Try a smaller size."); }
    dl.disabled=false;
  }

  /* ---------- Clicks, inputs and keys ---------- */
  root.addEventListener("click",e=>{
    const tb=e.target.closest("[data-tool]"); if(tb){ setTool(tb.dataset.tool); return; }
    const sw=e.target.closest("[data-color]"); if(sw){ setColor(sw.dataset.color); return; }
    const sb=e.target.closest(".np-seg button"); if(sb){ const k=sb.parentElement.dataset.k, v=sb.dataset.v;
      if(k==="kind"||k==="dark"){ if(k==="kind") S.paper.kind=v; else { const was=!!S.paper.dark; S.paper.dark=v==="1";
          if(was!==S.paper.dark&&S.color===(was?"#ffffff":"#111111")) S.color=S.paper.dark?"#ffffff":"#111111"; }
        redrawPaper(); refresh(); }
      else { S.exp[k]=k==="res"?+v:v; expRefresh(); } return; }
    const a=e.target.closest("[data-act]"); if(!a) return;
    ({paper:()=>openPaper(a),"exp-x":closePops,download,"export-sel":()=>openExp("sel"),unsel:clearSel})[a.dataset.act]?.();
  });
  tools.addEventListener("click",e=>{ const a=e.target.closest("[data-act]"); if(!a) return;
    ({undo,redo,clear:clearPage,export:()=>popExp.hidden?openExp():closePops()})[a.dataset.act]?.(); });
  range.addEventListener("input",()=>{ if(S.tool!=="select"){ S.size[S.tool]=+range.value; outN.textContent=range.value; ringStyle(); } });
  cc.addEventListener("input",()=>setColor(cc.value));
  function key(e){ if(!dlg||!dlg.open) return; const t=e.target;
    if(t&&t.matches&&t.matches('input:not([type=range]):not([type=color]),textarea,[contenteditable]')) return;
    const k=e.key.toLowerCase(), mod=e.ctrlKey||e.metaKey;
    if(mod&&k==="z"){ e.preventDefault(); e.shiftKey?redo():undo(); return; }
    if(mod&&k==="y"){ e.preventDefault(); redo(); return; }
    if(mod||e.altKey) return;
    const map={p:"spray",m:"marker",e:"eraser",s:"select"};
    if(map[k]){ e.preventDefault(); setTool(map[k]); return; }
    if(k==="["||k==="]"){ e.preventDefault(); bump(k==="]"?1:-1); }
  }
  /* Esc closes an open panel or the selection first; the window closes on the next Esc. */
  function cancel(e){ if(!popExp.hidden||!popPaper.hidden){ e.preventDefault(); closePops(); return; } if(S.sel){ e.preventDefault(); clearSel(); } }
  document.addEventListener("keydown",key); dlg&&dlg.addEventListener("cancel",cancel);
  const ro=new ResizeObserver(()=>sizeAll()); ro.observe(stage);
  sizeAll(); refresh();
  return ()=>{ document.removeEventListener("keydown",key); dlg&&dlg.removeEventListener("cancel",cancel); ro.disconnect(); clearInterval(antsT); cancelAnimationFrame(raf); html.classList.remove("np-hover"); };
}};
})();
