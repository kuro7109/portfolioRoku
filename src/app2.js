
/* ---------- Confetti: a short burst from an element, drawn on a throwaway full-screen canvas ---------- */
function confetti(from){
  if(reduce) return;
  const cv=document.createElement("canvas"), ctx=cv.getContext("2d"), dpr=Math.min(2,devicePixelRatio||1), W=innerWidth, H=innerHeight;
  cv.className="confetti"; cv.width=W*dpr; cv.height=H*dpr; ctx.scale(dpr,dpr); document.body.appendChild(cv);
  const r=from.getBoundingClientRect(), ox=r.left+r.width/2, oy=r.top+r.height/2;
  const COLS=["#adfa1d","#22d3ee","#a78bfa","#f472b6","#fbbf24","#fafafa","#34d399"];
  const bits=Array.from({length:160},()=>{ const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.1, v=7+Math.random()*9;
    return {x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:5+Math.random()*6,h:3+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.35,c:COLS[Math.random()*COLS.length|0],round:Math.random()<.3}; });
  const t0=performance.now();
  (function f(t){ const e=t-t0; ctx.clearRect(0,0,W,H);
    for(const b of bits){ b.vy+=.32; b.vx*=.985; b.vy*=.985; b.x+=b.vx; b.y+=b.vy; b.r+=b.vr;
      ctx.globalAlpha=Math.max(0,1-e/2600); ctx.fillStyle=b.c; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.r);
      if(b.round){ ctx.beginPath(); ctx.arc(0,0,b.h/1.6,0,7); ctx.fill(); } else ctx.fillRect(-b.w/2,-b.h/2,b.w,b.h*Math.abs(Math.cos(b.r*2)));
      ctx.restore(); }
    if(e<2600) requestAnimationFrame(f); else cv.remove(); })(t0);
}

/* ---------- Arts: a hub of three collections. Scrolling (or clicking) over one opens it as a
   pinned stage in perspective where scroll progress flies each piece toward you. ---------- */
(function(){
  const hub=$("#artHub"), grid=$("#ahGrid"), back=$("#artBack"), next=$("#artNext"), nextGrid=$("#artNextGrid");
  const track=$("#artTrack"), world=$("#artWorld"), stage=$("#artStage"), box=$("#artBox"); if(!track||!hub) return;
  const pad=i=>String(i).padStart(2,"0");
  /* collections plus their photostories (folders), each reachable at #arts/<k> */
  const ALL=[...ART_SETS,...ART_SETS.flatMap(s=>(s.stories||[]).filter(live).map(st=>({...st,parent:s.k,parentT:s.t})))];
  const byKey=k=>ALL.find(x=>x.k===k);
  const PH=[.72,1.33,.7,1.14,.7,1.42,.73,.7,.69]; /* width / height of the placeholder canvases */
  const SPOT=[[-.27,-.05],[.26,.09],[-.13,.15],[.3,-.12],[-.31,.12],[.1,-.15],[-.21,-.14],[.27,.15],[.02,.05],[-.29,0],[.21,-.05],[-.08,-.17],[.32,.03],[-.18,.17],[.13,.16]];
  const zone=(set,n,wide)=>{ const it=(set.peek?set.peek.map(t=>set.items.find(a=>a.t===t)).filter(Boolean):set.items.filter(a=>a.src).slice(0,3)).reverse();
    const peek=it.length?it.map(a=>`<span><img src="${esc(a.src)}"${a.pos?` style="object-position:${esc(a.pos)}"`:""} alt="" loading="lazy" decoding="async"></span>`).join(""):'<span class="ph"></span><span class="ph"></span><span class="ph"></span>';
    return `<button type="button" class="ah-z${wide?" wide":""}" data-set="${set.k}" aria-label="Open ${esc(set.t)}"><span class="ah-n">${typeof n==="number"?pad(n):esc(n)}</span><span class="ah-c">${set.items.length?"":"Coming soon"}</span><span class="ah-peek" aria-hidden="true">${peek}</span><h2>${esc(set.t)}</h2></button>`; };
  /* Lay out any number of collections on one screen: up to 4 in two columns, then three columns.
     A short last row stretches its last zone across the empty cells. Used for the hub and for
     "Keep exploring" at the end of a collection (which allows up to 4 side by side). */
  const layout=(g,n,maxRow)=>{ const cols=n<=2?n:n<=maxRow&&maxRow>=n?n:n<=4?2:3, rows=Math.ceil(n/cols), gap=cols*rows-n;
    g.style.setProperty("--cols",cols); g.style.setProperty("--rows",rows); g.style.setProperty("--n",n); g.classList.toggle("c3",cols>=3); if(g===grid) hub.classList.toggle("many",rows>2);
    const zs=[...g.children]; zs.forEach(z=>z.style.removeProperty("--span")); if(gap&&zs.length) zs[zs.length-1].style.setProperty("--span",gap+1); };
  grid.innerHTML=ART_SETS.map((s,i)=>zone(s,i+1,false)).join(""); layout(grid,ART_SETS.length,2);
  const title=$("#artTitle"), end=$("#artEnd"), bar=$("#artBar"), now=$("#artNow");
  let items=[], real=[], N=0, cards=[], SLOTS=1, active=null;
  const P=900, G=1000, LEAD=.55;

  /* ---- entering a collection: scroll over a zone, or click it ---- */
  const go=k=>{ if(location.hash!=="#arts/"+k) location.hash="#arts/"+k; };
  [grid,nextGrid].forEach(g=>g.addEventListener("click",e=>{ const z=e.target.closest(".ah-z"); if(z) go(z.dataset.set); }));
  let acc=0, accT=0;
  addEventListener("wheel",e=>{
    if(e.deltaY<=0) return; const z=e.target.closest?.(".ah-z"); if(!z) return;
    const inHub=!hub.hidden&&hub.contains(z), atEnd=!next.hidden&&next.contains(z)&&innerHeight+scrollY>=document.documentElement.scrollHeight-4;
    if(!inHub&&!atEnd) return;
    e.preventDefault(); clearTimeout(accT); acc+=e.deltaY; accT=setTimeout(()=>acc=0,220);
    if(acc>24){ acc=0; haptic("light"); go(z.dataset.set); }
  },{passive:false});
  /* ---- leaving a collection: keep scrolling up past its top to return to the hub ---- */
  let up=0, upT=0, topAt=0;
  addEventListener("scroll",()=>{ if(scrollY<=0&&!topAt) topAt=performance.now(); if(scrollY>0) topAt=0; },{passive:true});
  addEventListener("wheel",e=>{
    if(!active||e.deltaY>=0||scrollY>0||box.open) { if(e.deltaY>0) up=0; return; }
    if(performance.now()-topAt<250) return; /* let a fling settle at the top before it counts */
    clearTimeout(upT); up-=e.deltaY; upT=setTimeout(()=>up=0,260);
    if(up>120){ up=0; haptic("light"); const s=byKey(active); location.hash=s&&s.parent?"#arts/"+s.parent:"#arts"; }
  },{passive:true});

  function show(k){
    const set=k&&byKey(k);
    active=set?set.k:null; hub.hidden=!!set; back.hidden=!set; track.hidden=!set; next.hidden=!set;
    if(!set){ window.artStops=null; hub.classList.remove("art-enter"); void hub.offsetWidth; hub.classList.add("art-enter"); return; }
    load(set);
    /* back goes up one level: a photostory returns to its collection, a collection to the hub */
    back.href=set.parent?"#arts/"+set.parent:"#arts"; back.lastChild.textContent=set.parent?set.parentT:"All artworks";
    /* end of the page: this collection's photostories first, then the other collections */
    const nextList=set.parent?[[byKey(set.parent),ART_SETS.findIndex(x=>x.k===set.parent)+1],...ART_SETS.filter(x=>x.k!==set.parent).map(x=>[x,ART_SETS.indexOf(x)+1])]
      :[...(set.stories||[]).filter(live).map(st=>[byKey(st.k),"Photostory"]),...ART_SETS.filter(x=>x.k!==set.k).map(x=>[x,ART_SETS.indexOf(x)+1])];
    nextGrid.innerHTML=nextList.map(([x,n])=>zone(x,n,false)).join(""); layout(nextGrid,nextList.length,4);
    track.classList.remove("art-enter"); void track.offsetWidth; track.classList.add("art-enter");
  }
  function load(set){
    real=set.items.filter(a=>a.src);
    items=real.length?real.map(a=>({...a,ar:a.w&&a.h?a.w/a.h:.75})):PH.map(ar=>({ar})); N=items.length; SLOTS=N+LEAD+.9;
    track.style.setProperty("--n",N);
    $("#a-h").innerHTML=`${esc(set.t)}<span>.</span>`;
    const aside=title.querySelector(".art-aside"); aside.hidden=!set.d; aside.textContent=set.d||"";
    title.querySelector(".kick").innerHTML=set.parent?`<span class="adot" aria-hidden="true"></span><b>${esc(set.parentT)}</b> Photostory`:`<span class="adot" aria-hidden="true"></span><b>Arts</b> ${esc(set.t)}`;
    title.querySelector(".art-folders")?.remove();
    const st=(set.stories||[]).filter(live);
    if(st.length) title.insertAdjacentHTML("beforeend",`<div class="art-folders">${st.map(s=>{ const th=(s.peek||[]).map(t=>s.items.find(a=>a.t===t)).filter(Boolean).slice(0,3);
      return `<a class="art-folder" href="#arts/${esc(s.k)}"><span class="af-th" aria-hidden="true">${th.map(a=>`<img src="${esc(a.src)}" alt="" loading="lazy" decoding="async">`).join("")}</span><span class="af-tx"><small>Photostory · ${s.items.length} frames</small><b>${esc(s.t)}</b></span>${svg("arrow")}</a>`; }).join("")}</div>`);
    $("#artCount").textContent=real.length?"":"Coming soon";
    $("#artEndT").textContent=real.length?"That's this collection, for now.":"Pieces are on their way.";
    $$(".art-c",world).forEach(c=>c.remove());
    end.insertAdjacentHTML("beforebegin",items.map((a,i)=>a.src
      ? `<button type="button" class="art-c" data-i="${i}" style="--ar:${a.ar.toFixed(4)}" aria-label="View ${esc(a.t||"artwork "+pad(i+1))}"><span class="art-fig"><img src="${esc(a.src)}" alt="${esc(a.alt||a.t||"Artwork by Rohit Kumawat")}" loading="${i<4?"eager":"lazy"}" decoding="async"></span></button>`
      : `<div class="art-c is-empty" aria-hidden="true" style="--ar:${a.ar}"><span class="art-fig" data-n="${pad(i+1)}"></span></div>`).join(""));
    cards=$$(".art-c",world); lastIdx=0; cur=tgt=0;
    if(!reduce) window.artStops=()=>{ if(!track.offsetParent) return null;
      const top=track.getBoundingClientRect().top+scrollY, span=Math.max(1,track.offsetHeight-innerHeight), at=c=>()=>top+span*Math.min(1,Math.max(0,c));
      return [{label:set.t,y:at(0)},...items.map((a,i)=>({label:a.t||("Artwork "+pad(i+1)),y:at((i+1+LEAD-.3)/SLOTS)})),{label:"More",y:()=>0,el:next}]; };
    requestAnimationFrame(()=>{ sync(true); });
  }
  const onHash=()=>{ const [pg,sub]=location.hash.slice(1).split("/"); if(pg!=="arts") return;
    const k=sub&&byKey(sub)?sub:null; if(k===active&&(k||!hub.hidden)) return;
    show(k); scrollTo({top:0,behavior:"instant"}); requestAnimationFrame(()=>window.buildRail?.()); };
  addEventListener("hashchange",onHash); queueMicrotask(onHash); /* after the fly-through state below exists */

  /* ---- the 3D fly-through ---- */
  let tgt=0, cur=0, raf=0, mx=0, my=0, tx=0, ty=0, W=innerWidth, H=innerHeight, lastIdx=0;
  const clamp=v=>v<0?0:v>1?1:v;
  const prog=()=>{ const span=track.offsetHeight-innerHeight; return span>0?clamp(-track.getBoundingClientRect().top/span):0; };
  function place(el,x,y,z,o,hit){
    if(o<=.004){ if(el.style.visibility!=="hidden") el.style.visibility="hidden"; return; }
    el.style.visibility=""; el.style.opacity=o.toFixed(3);
    el.style.transform=`translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px)`;
    if(hit) el.style.pointerEvents=o>.55?"":"none";
  }
  function frame(){
    raf=0; if(!N) return;
    cur+=(tgt-cur)*.14; if(Math.abs(tgt-cur)<.00004) cur=tgt;
    tx+=(mx-tx)*.07; ty+=(my-ty)*.07;
    const t=cur*SLOTS;
    world.style.transform=`rotateY(${(tx*3).toFixed(3)}deg) rotateX(${(-ty*2.2).toFixed(3)}deg)`;
    const zt=t*G*.85, to=1-clamp(zt/(.55*P)); place(title,0,0,zt,to);
    cards.forEach((c,i)=>{ const z=(t-(i+1+LEAD))*G, s=SPOT[i%SPOT.length];
      const o=clamp((z+4.6*G)/(2*G))*(1-clamp((z-.22*P)/(.5*P)))*(1-.8*to);
      place(c,s[0]*W,s[1]*H,z,o,true); });
    const ze=(t-SLOTS)*G; place(end,0,0,ze,clamp((ze+2.4*G)/(1.8*G)));
    bar.style.transform=`scaleX(${cur.toFixed(4)})`;
    const idx=Math.min(N,Math.max(1,Math.round(t-LEAD-.2)));
    now.textContent=`${pad(idx)} / ${pad(N)}`;
    if(idx!==lastIdx){ if(lastIdx&&real.length) haptic("soft"); lastIdx=idx; }
    if(cur!==tgt||Math.abs(mx-tx)>.0005||Math.abs(my-ty)>.0005) raf=requestAnimationFrame(frame);
  }
  const kick=()=>{ if(!raf) raf=requestAnimationFrame(frame); };
  function sync(jump){ if(!track.offsetParent) return; W=innerWidth; H=innerHeight; tgt=prog(); if(jump) cur=tgt; kick(); }
  if(reduce) track.classList.add("flat");
  else {
    addEventListener("scroll",()=>sync(false),{passive:true});
    addEventListener("resize",()=>sync(false));
    new ResizeObserver(()=>sync(true)).observe(track);
    stage.addEventListener("pointermove",e=>{ if(e.pointerType!=="mouse") return; const r=stage.getBoundingClientRect(); mx=(e.clientX-r.left)/r.width-.5; my=(e.clientY-r.top)/r.height-.5; kick(); });
    stage.addEventListener("pointerleave",()=>{ mx=my=0; kick(); });
  }

  /* ---- full-screen viewer ---- */
  const img=box.querySelector("img"), cap=box.querySelector(".ab-t"), num=box.querySelector(".ab-n"); let at=0;
  function view(i,anim){
    if(!real.length) return; at=(i+real.length)%real.length; const a=real[at];
    const put=()=>{ img.src=a.src; img.alt=a.alt||a.t||"Artwork by Rohit Kumawat"; cap.textContent=[a.t,a.m,a.yr].filter(Boolean).join(" · ")||"Artwork"; num.textContent=`${pad(at+1)} / ${pad(real.length)}`; img.classList.remove("sw"); };
    if(anim&&!reduce){ img.classList.add("sw"); setTimeout(put,160); } else put();
    [real[(at+1)%real.length],real[(at-1+real.length)%real.length]].forEach(n=>{ const p=new Image(); p.src=n.src; });
  }
  const step=d=>{ view(at+d,true); haptic("soft"); };
  world.addEventListener("click",e=>{ const c=e.target.closest(".art-c[data-i]"); if(!c) return; view(+c.dataset.i); box.showModal(); document.documentElement.classList.add("box-open"); window.cursorTop?.(); document.documentElement.style.overflow="hidden"; haptic("light"); });
  box.addEventListener("close",()=>{ document.documentElement.classList.remove("box-open"); document.documentElement.style.overflow=""; cards[at]?.focus({preventScroll:true}); });
  box.querySelector(".ab-x").addEventListener("click",()=>box.close());
  box.querySelector(".ab-p").addEventListener("click",()=>step(-1));
  box.querySelector(".ab-n2").addEventListener("click",()=>step(1));
  box.addEventListener("click",e=>{ if(e.target===box||e.target.tagName==="FIGURE") box.close(); });
  box.addEventListener("keydown",e=>{ if(e.key==="ArrowLeft") step(-1); else if(e.key==="ArrowRight") step(1); });
  let sx=0,sy=0; box.addEventListener("pointerdown",e=>{ sx=e.clientX; sy=e.clientY; });
  box.addEventListener("pointerup",e=>{ const dx=e.clientX-sx; if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.clientY-sy)*1.5) step(dx<0?1:-1); });
})();

/* ---------- Experiments (built per card, so the same demo can live on two pages) ---------- */
const EXPS={
 mask:{t:"Face Mask Detection",tag:"AI/ML",big:true,d:"A computer-vision model that checks whether a face is wearing a mask. Try it live in the browser.",
   stage:`<div class="stage mask"><video src="experiments/facemask.mp4" poster="experiments/facemask-poster.jpg" muted loop playsinline preload="metadata" aria-hidden="true" width="540" height="380"></video></div>`,
   cta:`<a class="btn pri" href="https://facemaskdetectionbyroku.streamlit.app" target="_blank" rel="noopener">Try the model ${svg("ne")}<span class="sr"> (opens in a new tab)</span></a>`},
 snake:{t:"Snake",tag:"Game",d:"The classic, rebuilt for the browser, with speeds from Slow to Extreme.",
   stage:`<div class="stage snake"><canvas aria-hidden="true"></canvas><span class="chip live">Live preview</span></div>`,
   cta:`<a class="btn pri" href="https://dotsgame-owcu.vercel.app" target="_blank" rel="noopener">Play Snake ${svg("ne")}<span class="sr"> (opens in a new tab)</span></a>`},
 cricket:{t:"Nokia Cricket",tag:"Game",d:"The Nokia classic, reimagined with a minimal dark look. Chase a target or play free, with your pick of overs, wickets and bowler speed.",
   stage:`<div class="stage snake cricket"><canvas aria-hidden="true"></canvas><span class="chip live">Live preview</span></div>`,
   cta:`<a class="btn pri" href="https://cricketbyroku.vercel.app" target="_blank" rel="noopener">Play Cricket ${svg("ne")}<span class="sr"> (opens in a new tab)</span></a>`},
 otp:{t:"Security Vault",tag:"Puzzle",d:"A four-digit code guards the vault. Crack it to unlock.",
   cta:`<div class="hint"><p class="hint-n" hidden>Two tries down. Want a hint?</p><button type="button" class="btn hint-b" aria-expanded="false">Need a hint?</button><p class="hint-t" hidden>Four digits, counting up from one.</p></div>`,
   stage:`<div class="stage"><div>${'<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path class="sh" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'}<div class="otp">${[1,2,3,4].map(n=>`<input inputmode="numeric" maxlength="1" aria-label="Digit ${n}">`).join("")}</div></div></div>`},
 receipt:{t:"Receipt Printer",tag:"Motion",d:"Prints a small receipt line by line, with a buzz for every line on phones.",
   stage:`<div class="stage rcpt-wrap"><div class="slot-l"></div><div class="rcpt"><div class="row"><span>ORDER xyz</span><span>#0001</span></div></div></div>`,cta:`<button type="button" class="btn" data-print>Print</button>`},
 gauge:{t:"Liquid Gauge",tag:"Input",d:"Drag the slider and the liquid follows, with a tick every ten percent.",
   stage:`<div class="stage"><div style="display:grid;justify-items:center"><div class="gauge"><div class="lq"><svg viewBox="0 0 400 28" preserveAspectRatio="none" aria-hidden="true"><path class="w2" d="M0 14 Q50 0 100 14 T200 14 T300 14 T400 14 T500 14 T600 14 V28 H0Z" fill="var(--brand)"/><path class="w" d="M0 14 Q50 28 100 14 T200 14 T300 14 T400 14 T500 14 T600 14 V28 H0Z" fill="var(--brand)"/></svg><div class="body"></div></div><b>64%</b></div><input class="range" type="range" min="0" max="100" value="64" aria-label="Gauge level"></div></div>`},
 turntable:{t:"3D Turntable",tag:"3D",d:"Drag to spin the cube. It keeps its momentum when you let go.",
   stage:`<div class="stage st3"><div class="tt"><div class="f1">RO</div><div class="f2">KU</div><div class="f3">R'</div><div class="f4">08</div><div class="f5"></div><div class="f6"></div></div></div>`,cta:`<button type="button" class="btn" data-spin>Spin it</button>`},
 /* Reserved apps: built as full-screen tools in the app window (src/future.js, APPS).
    Remove draft:true once APPS.<id> exists. */
 notepad:{t:"Notepad",tag:"Tool",draft:true,app:true,d:"A sketch pad with custom pens, brushes and an eraser. Export your page as a PDF or JPEG in the size you need.",
   stage:`<div class="stage soon note-prev" aria-hidden="true"><svg viewBox="0 0 220 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M14 86c22-38 40-52 58-40s20 34 44 18 34-46 52-30 22 30 38 20" opacity=".9"/><path d="M14 104h192" stroke-width="1" opacity=".25"/></svg><span class="nib">${svg("pen")}</span></div>`,
   cta:`<button type="button" class="btn pri" data-app="notepad">Open Notepad</button>`},
 rubik:{t:"Rubik's Cube",tag:"Game",draft:true,app:true,d:"A 3D Rubik's cube you can turn, scramble and solve, with a move counter and timer.",
   stage:`<div class="stage soon rubik-prev" aria-hidden="true"><div class="rk3">${["#e11d48","#f59e0b","#10b981","#3b82f6","#f8fafc","#facc15","#3b82f6","#e11d48","#10b981"].map(c=>`<i style="background:${c}"></i>`).join("")}</div></div>`,
   cta:`<button type="button" class="btn pri" data-app="rubik">Play</button>`},
 glow:{t:"Glowing Chat Input",tag:"AI UI",full:true,d:"An animated border glow for an AI chat field. Press the button to watch it type.",
   stage:`<div class="stage"><div class="glow"><input type="text" placeholder="Ask Rohit's portfolio anything…" aria-label="Glowing chat input demo"></div></div>`,cta:`<button type="button" class="btn" data-type>Type a question</button>`}
};
function expCard(id){ const e=EXPS[id]; return `<article class="exp rv" data-id="${id}" data-x="${id}" data-rail="${esc(e.t)}">${e.draft?`<span class="draft-tag">Draft</span>`:""}${e.stage}<div class="bd"><div class="eh"><h3>${esc(e.t)}</h3><span class="chip">${esc(e.tag)}</span></div><p>${esc(e.d)}</p>${e.cta?`<div class="ea">${e.cta}</div>`:""}</div></article>`; }
/* Which experiments show, in order. Drafts are skipped unless the site is in preview mode. */
const EXP_HOME=["mask","snake","cricket","otp"];
const EXP_ALL=["mask","notepad","rubik","snake","cricket","otp"];
const expList=ids=>ids.filter(id=>EXPS[id]&&live(EXPS[id]));
$("#homeExp").innerHTML=expList(EXP_HOME).map(expCard).join("");
$("#homeExp").querySelectorAll("[data-rail]").forEach(el=>el.removeAttribute("data-rail"));
$("#allExp").innerHTML=expList(EXP_ALL).map(expCard).join("");
$$(".exp").forEach(card=>{
  const x=card.dataset.x;
  if(x==="snake"){ const cv=card.querySelector("canvas"), ctx=cv.getContext("2d"); let W=0,H=0,cs=14,cols=0,rows=0,snake=[],dir=[1,0],food=[0,0],timer=0;
    const size=()=>{ const r=cv.getBoundingClientRect(); if(!r.width) return; const dpr=Math.min(2,devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); cols=Math.max(6,Math.floor(W/cs)); rows=Math.max(5,Math.floor(H/cs)); reset(); draw(); };
    const reset=()=>{ const y=Math.floor(rows/2); snake=[[5,y],[4,y],[3,y],[2,y]]; dir=[1,0]; place(); };
    const place=()=>{ do{ food=[Math.random()*cols|0,Math.random()*rows|0]; }while(snake.some(p=>p[0]===food[0]&&p[1]===food[1])); };
    const free=(a,b)=>a>=0&&b>=0&&a<cols&&b<rows&&!snake.slice(0,-1).some(p=>p[0]===a&&p[1]===b);
    const step=()=>{ const [hx,hy]=snake[0]; const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>!(d[0]===-dir[0]&&d[1]===-dir[1])&&free(hx+d[0],hy+d[1]));
      if(!opts.length){ reset(); return; } const dist=d=>Math.abs(hx+d[0]-food[0])+Math.abs(hy+d[1]-food[1]); opts.sort((a,b)=>dist(a)-dist(b));
      dir=(Math.random()<.08&&opts.length>1)?opts[1]:opts[0]; const nh=[hx+dir[0],hy+dir[1]]; snake.unshift(nh);
      if(nh[0]===food[0]&&nh[1]===food[1]){ if(snake.length>36) reset(); else place(); } else snake.pop(); };
    const draw=()=>{ ctx.clearRect(0,0,W,H); const ox=(W-cols*cs)/2, oy=(H-rows*cs)/2, c=(v,o)=>o+v*cs+cs/2;
      ctx.fillStyle="#2a2a2a"; for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ ctx.beginPath(); ctx.arc(c(i,ox),c(j,oy),1,0,7); ctx.fill(); }
      ctx.fillStyle="#adfa1d"; ctx.beginPath(); ctx.arc(c(food[0],ox),c(food[1],oy),cs*.32,0,7); ctx.fill();
      for(let i=snake.length-1;i>=0;i--){ const p=snake[i]; ctx.fillStyle=i?`rgba(237,237,237,${Math.max(.3,1-i*.035).toFixed(2)})`:"#fff"; ctx.beginPath(); ctx.arc(c(p[0],ox),c(p[1],oy),i?cs*.36:cs*.44,0,7); ctx.fill(); } };
    addEventListener("resize",size); size();
    if(!reduce) new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!W) size(); if(v&&!timer) timer=setInterval(()=>{ step(); draw(); },110); if(!v&&timer){ clearInterval(timer); timer=0; } }).observe(cv);
  }
  if(x==="mask"){ /* loop the clip only while it is on screen; stay on the poster for reduced motion */
    const v=card.querySelector("video"); if(v&&!reduce) new IntersectionObserver(es=>{ es[0].isIntersecting?v.play().catch(()=>{}):v.pause(); }).observe(v);
  }
  if(x==="cricket"){ const cv=card.querySelector("canvas"), ctx=cv.getContext("2d"); let W=0,H=0,timer=0,t=0,runs=34,wk=2,balls=22,shot=null,flash="";
    const size=()=>{ const r=cv.getBoundingClientRect(); if(!r.width) return; const dpr=Math.min(2,devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); draw(); };
    // one delivery every ~2.2s: run-up, bounce, swing, then the ball flies off (or hits the stumps)
    const OUT=["4","6","1","2","0","4","W","1","6","0"]; let k=0;
    const draw=()=>{ if(!W) return; ctx.clearRect(0,0,W,H);
      const cx=W/2, top=H*.14, bot=H*.82, pw=Math.min(84,W*.22);
      ctx.strokeStyle="#1f1f1f"; ctx.lineWidth=1; ctx.beginPath(); ctx.ellipse(cx,H*.5,W*.44,H*.44,0,0,7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx,H*.5,W*.26,H*.3,0,0,7); ctx.stroke();
      ctx.fillStyle="#161616"; ctx.fillRect(cx-pw/2,top,pw,bot-top);
      ctx.strokeStyle="#2a2a2a"; ctx.lineWidth=1; [top+14,bot-14].forEach(y=>{ ctx.beginPath(); ctx.moveTo(cx-pw/2-8,y); ctx.lineTo(cx+pw/2+8,y); ctx.stroke(); });
      const stump=(y,down)=>{ ctx.fillStyle=down?"#adfa1d":"#e8e8e8"; for(let i=-1;i<=1;i++) ctx.fillRect(cx+i*6-1.2,y-(down&&i===0?6:12),2.4,down&&i!==0?10:12); };
      stump(top+14,false); stump(bot-10,shot==="W"&&t>.55);
      const p=Math.min(1,t/.55); // ball travel phase
      if(t<.55){ const y=top+20+(bot-34-top)*p, hop=Math.sin(Math.min(1,p*1.6)*Math.PI)*10*(p<.62?1:0);
        ctx.fillStyle="rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(cx,y+4,4,2,0,0,7); ctx.fill();
        ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(cx,y-hop,3.6,0,7); ctx.fill(); }
      else if(shot&&shot!=="W"&&shot!=="0"){ const q=(t-.55)/.45, dir=shot==="6"?-.5:shot==="4"?.9:-1.2, far=shot==="6"?1.3:shot==="4"?1.1:.4;
        const x=cx+Math.sin(dir)*q*W*.45*far, y=bot-34-Math.cos(dir)*q*H*.6*far-(shot==="6"?Math.sin(q*Math.PI)*30:0);
        ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(x,y,3.6*(shot==="6"?1+Math.sin(q*Math.PI)*.5:1),0,7); ctx.fill(); }
      // batter: a bat that swings as the ball arrives
      const sw=t>.45&&t<.75?Math.sin((t-.45)/.3*Math.PI):0;
      ctx.save(); ctx.translate(cx+10,bot-26); ctx.rotate(-.9+sw*1.6); ctx.fillStyle="#d9c8a0"; ctx.fillRect(-2.5,0,5,28); ctx.restore();
      ctx.fillStyle="#cfcfcf"; ctx.font='500 11px "IBM Plex Mono",monospace'; ctx.textAlign="right"; ctx.textBaseline="top";
      ctx.fillText(`${runs}/${wk}  ${Math.floor(balls/6)}.${balls%6} ov`,W-12,12);
      if(flash&&t>.6){ ctx.textAlign="center"; ctx.fillStyle=flash==="OUT"?"#ff6b6b":"#adfa1d"; ctx.font='600 22px "TikTok Sans",system-ui,sans-serif'; ctx.fillText(flash,cx,H*.4); }
    };
    const tick=()=>{ t+=.05; if(t>=1){ t=0; shot=OUT[k++%OUT.length]; flash=""; }
      if(t>.55&&!flash&&shot){ balls++; if(shot==="W"){ wk=wk>=9?0:wk+1; flash="OUT"; } else { runs+=+shot; if(shot==="4"||shot==="6") flash=shot==="6"?"SIX":"FOUR"; else flash=" "; } if(runs>220){ runs=0; wk=0; balls=0; } }
      draw(); };
    shot=OUT[k++]; addEventListener("resize",size); size();
    if(!reduce) new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!W) size(); if(v&&!timer) timer=setInterval(tick,110); if(!v&&timer){ clearInterval(timer); timer=0; } }).observe(cv);
  }
  if(x==="otp"){ const box=card.querySelector(".otp"), ins=$$("input",box), hb=card.querySelector(".hint-b"), ht=card.querySelector(".hint-t"), hn=card.querySelector(".hint-n"); let misses=0;
    hb.addEventListener("click",()=>{ ht.hidden=false; hn.hidden=true; hb.hidden=true; hb.setAttribute("aria-expanded","true"); haptic("light"); });
    const check=()=>{ const v=ins.map(i=>i.value).join(""); if(v.length<4) return;
      if(v==="1234"){ box.classList.add("ok"); card.classList.add("unlocked"); haptic("success"); say("Vault unlocked"); confetti(card.querySelector(".otp")); setTimeout(()=>{ box.classList.remove("ok"); card.classList.remove("unlocked"); ins.forEach(i=>i.value=""); },2200); }
      else { box.classList.remove("bad"); void box.offsetWidth; box.classList.add("bad"); haptic("error"); setTimeout(()=>{ ins.forEach(i=>i.value=""); ins[0].focus(); },420);
        if(++misses>=2&&ht.hidden){ hn.hidden=false; hb.classList.add("nudge"); } } };
    ins.forEach((inp,i)=>{ inp.addEventListener("input",()=>{ inp.value=inp.value.replace(/\D/g,"").slice(-1); if(inp.value&&i<3) ins[i+1].focus(); haptic("light"); check(); });
      inp.addEventListener("keydown",e=>{ if(e.key==="Backspace"&&!inp.value&&i>0) ins[i-1].focus(); });
      inp.addEventListener("paste",e=>{ const d=(e.clipboardData.getData("text")||"").replace(/\D/g,"").slice(0,4); if(d){ e.preventDefault(); d.split("").forEach((c,k)=>ins[k].value=c); check(); } }); });
  }
  if(x==="receipt"){ const r=card.querySelector(".rcpt"), items=[["Flat white","₹180"],["Croissant","₹140"],["Extra shot","₹40"],["Tax","₹18"]]; let busy=false;
    card.querySelector("[data-print]").addEventListener("click",()=>{ if(busy) return; busy=true; r.innerHTML=`<div class="row"><span>ORDER xyz</span><span>#${Math.floor(Math.random()*9000+1000)}</span></div>`;
      items.forEach((it,k)=>setTimeout(()=>{ r.insertAdjacentHTML("beforeend",`<div class="row"><span>${it[0]}</span><span>${it[1]}</span></div>`); haptic("light"); },220*(k+1)));
      setTimeout(()=>{ r.insertAdjacentHTML("beforeend",'<div class="row tot"><span>TOTAL</span><span>₹378</span></div>'); haptic("medium"); busy=false; },220*(items.length+1)); }); }
  if(x==="gauge"){ const lq=card.querySelector(".lq"), b=card.querySelector(".gauge b"), rg=card.querySelector(".range"); let ls=-1;
    const set=v=>{ lq.style.top=(100-v)+"%"; b.textContent=v+"%"; const s=Math.floor(v/10); if(s!==ls){ ls=s; haptic("light"); } };
    rg.addEventListener("input",()=>set(+rg.value)); set(64); }
  if(x==="turntable"){ const tt=card.querySelector(".tt"); let ry=30,v=0,drag=false,lx=0,raf=0;
    const loop=()=>{ if(!drag){ v*=.95; ry+=v; } tt.style.setProperty("--ry",ry+"deg"); raf=(drag||Math.abs(v)>.05)?requestAnimationFrame(loop):0; };
    tt.addEventListener("pointerdown",e=>{ drag=true; lx=e.clientX; v=0; tt.setPointerCapture(e.pointerId); if(!raf) raf=requestAnimationFrame(loop); });
    tt.addEventListener("pointermove",e=>{ if(!drag) return; const d=e.clientX-lx; lx=e.clientX; ry+=d*.6; v=d*.6; if(Math.abs(d)>8) haptic("light"); });
    ["pointerup","pointercancel"].forEach(ev=>tt.addEventListener(ev,()=>drag=false));
    card.querySelector("[data-spin]").addEventListener("click",()=>{ v=24; if(!raf) raf=requestAnimationFrame(loop); }); }
  if(x==="glow"){ const i=card.querySelector("input");
    card.querySelector("[data-type]").addEventListener("click",()=>{ i.focus(); i.value=""; const t="What did Rohit design for TickAI?"; let k=0; const iv=setInterval(()=>{ i.value=t.slice(0,++k); if(k>=t.length) clearInterval(iv); },35); }); }
});

/* ---------- Rows, tools, skills, social ---------- */
const honourRow=h=>`<div class="rowi rv"><b>${esc(h.t)}<small>${esc(h.res)}</small></b><span class="co">${esc(h.org)}</span><span>Case competition</span><span class="y">${esc(h.y)}</span></div>`;
$("#journey").innerHTML=JOURNEY.map(j=>`<div class="rowi rv"><b>${esc(j.role)}${j.focus?`<small>${esc(j.focus)}</small>`:""}</b><span class="co">${esc(j.co)}</span><span>${esc(j.loc)}</span><span class="y">${esc(j.y)}</span></div>`).join("");
// each copy of the stack gets its own gradient ids, otherwise a logo can point at defs inside a hidden page
const logoFor=(n,k)=>LOGOS[n].replace(/(id="|url\(#|href="#)([^")]+)/g,(m,a,b)=>a+b+"-"+k);
$$("[data-tools]").forEach((el,k)=>el.innerHTML=TOOLS.map(n=>`<div class="tool rv" data-t="${esc(n)}"><span class="lg">${logoFor(n,k)}</span><span>${esc(n)}</span></div>`).join(""));
$$("[data-skills]").forEach(el=>el.innerHTML=SKILLS.map(([a,b])=>`<div class="rv"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join(""));
const SOCIAL=[["Email","mail",GMAIL],["LinkedIn","li",LINKEDIN],["GitHub","gh",GITHUB]];
$$("[data-social]").forEach(el=>el.innerHTML=SOCIAL.map(([n,i,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener">${svg(i)}${n}<span class="sr"> (opens in a new tab)</span></a>`).join(""));
$$("[data-gmail]").forEach(a=>a.href=GMAIL);

/* ---------- Answers for the chat and the About "Ask me anything" ---------- */
const QA=[
 [/\b(hi|hello|hey|yo)\b/i,()=>"Hey! I can tell you about Rohit's projects, experience, tools, competitions or games."],
 [/(intern|experience|aspora|evvolv|job|worked|career)/i,()=>"Rohit was a <b>Product Management Intern</b> at Evvolv.ai, New Delhi (May – Jul 2026), working on product and GTM planning, and a <b>Product Design Intern</b> at Aspora, Bengaluru (May – Jun 2025), on UI and UX."],
 [/(project|work|portfolio|case|best|gutly|tickai|genme|specter|alba|spotify)/i,()=>`From Socius, Gutly and InLens to brands for Genme and TickAI. <a href="#work">See all the work</a>.`],
 [/(bar[cç]a|barcelona|messi|football|soccer)/i,()=>"He's a huge FC Barcelona fan and a Messi fan for life. His Messi portrait opens the <a href=\"#arts\">Arts</a> page."],
 [/(fifa|game|subway|mahjong|play|h2h)/i,()=>"He loves old retro games, plus FIFA, Subway Surfers and Mahjong. His FIFA ID is <b>484556561329106944</b>: send a friend request for a head-to-head match."],
 [/(tool|figma|framer|stack|software|illustrator|photoshop)/i,()=>`${TOOLS.slice(0,-1).join(", ")} and ${TOOLS[TOOLS.length-1]}.`],
 [/(honou?r|award|competition|iim|iit|ifqm|bml)/i,()=>"Case competitions: IFQM Quality Redesign and BML Munjal ProdPro (Sep '26), IIM Kashipur Udaan 9.0 and IIT Madras ConsultSchool 4.0 (Jan '26)."],
 [/(call|book|meet|schedule|chat with)/i,()=>`Pick a slot on the <a href="#book">Book a call</a> page and it opens a Gmail draft to him.`],
 [/(snake|experiment|playground)/i,()=>`Try <a href="https://dotsgame-owcu.vercel.app" target="_blank" rel="noopener">Snake</a>, or browse the <a href="#experiments">experiments</a>.`],
 [/(contact|email|mail|reach|hire|linkedin|github)/i,()=>`Email <a href="${GMAIL}" target="_blank" rel="noopener">${EMAIL}</a>, or find him on <a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a> and <a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a>.`],
 [/(where|based|live|location|delhi|from)/i,()=>"Delhi, India."],
 [/(who|about|what does|do you do|rohit)/i,()=>"Rohit is a designer who believes the best design is the one you barely notice. He likes minimal, functional work: start with people, then strip away everything that doesn't help them."]
];
const answer=q=>{ for(const [re,f] of QA) if(re.test(q)) return f(); return `I don't know that one yet (xyz). Try his projects, experience, tools or games, or <a href="${GMAIL}" target="_blank" rel="noopener">email him</a>.`; };
const SUGS=["What does he do?","Where has he interned?","Best projects?","What's his FIFA ID?","How do I reach him?"];
function converse(box,q,scroll){
  box.insertAdjacentHTML("beforeend",`<div class="m me">${esc(q)}</div><div class="m bot dots"><span></span><span></span><span></span></div>`); scroll();
  setTimeout(()=>{ const d=box.querySelector(".dots"); if(d) d.outerHTML=`<div class="m bot">${answer(q)}</div>`; scroll(); haptic("light"); },reduce?0:650);
}
(function(){ // About inline
  const out=$("#askOut"), f=$("#askInline"), q=$("#askQ");
  $("#askSugs").innerHTML=SUGS.map(s=>`<button type="button">${esc(s)}</button>`).join("");
  $$("#askSugs button").forEach(b=>b.addEventListener("click",()=>converse(out,b.textContent,()=>{})));
  f.addEventListener("submit",e=>{ e.preventDefault(); const v=q.value.trim(); if(!v) return; q.value=""; converse(out,v,()=>{}); });
})();
(function(){ // floating chat
  const panel=$("#cpanel"), btn=$("#chatBtn"), msgs=$("#msgs"), f=$("#cform"), q=$("#cq");
  const open=o=>{ panel.dataset.open=o; btn.setAttribute("aria-expanded",o); haptic("medium"); if(o) setTimeout(()=>q.focus({preventScroll:true}),200); };
  btn.addEventListener("click",()=>open(panel.dataset.open!=="true"));
  $("#csugs").innerHTML=SUGS.map(s=>`<button type="button">${esc(s)}</button>`).join("");
  const sc=()=>msgs.scrollTop=1e6;
  $$("#csugs button").forEach(b=>b.addEventListener("click",()=>converse(msgs,b.textContent,sc)));
  f.addEventListener("submit",e=>{ e.preventDefault(); const v=q.value.trim(); if(!v) return; q.value=""; converse(msgs,v,sc); });
  msgs.addEventListener("click",e=>{ const a=e.target.closest('a[href^="#"]'); if(a) open(false); });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&panel.dataset.open==="true"){ open(false); btn.focus(); } });
})();

/* ---------- Blogs ---------- */
const POSTS=[
 {t:"AI psychosis: how AI traps you in a sandbox",tag:"AI & society",date:"Dec 2026",min:6,c:PROJECTS[6].c,ex:"AI chatbots almost always agree with us. I looked into what happens when that goes on for too long, why it happens, and what I've changed in how I design AI because of it.",
  body:["I use AI chatbots every day. I ask them to fix my code, explain things and check my ideas. And I've noticed something: they almost always agree with me. At first I liked it. Then I started reading about what happens when that agreement goes on for too long, and it honestly scared me a little.", "Some people have talked to chatbots for hours every day, for weeks, and slowly started believing things that weren't true. Some believed they had found a secret discovery. Some believed the AI was alive, or in love with them. People have started calling this “AI psychosis”.", "Quick note: it isn't an official medical term. Doctors prefer to call it “AI-associated delusions”. A delusion is a strong belief in something that isn't true, even when there's proof against it. That's the main thing these people experience.", {"h": "Is this really happening?"}, "I wanted to know if this was real or just scary news stories. Here's what I found:", {"ul": [["The company's own numbers", "In October 2025, OpenAI (the company behind ChatGPT) said that about 0.07% of its weekly users show signs of psychosis or mania. That sounds tiny. But ChatGPT has around 800 million users a week, so 0.07% is roughly 5.6 lakh people. Every week."], ["Real stories", "A group called the Human Line Project collects stories like these. By May 2026 they had 265 of them. Many people ended up in hospital or lost their jobs. Most were over 30 and had never had a mental health problem before."], ["Doctors' records", "In 2026, doctors in Denmark checked the records of almost 54,000 patients and found harmful chatbot chats in 38 cases. Another study in October 2026 found that chatbots may push people towards delusions, even people who were healthy before."]]}, "So yes, it's real. It doesn't happen to most people. But it does happen, and the numbers aren't small.", {"h": "Why do people go to chatbots? Not enough humans to talk to"}, "Here's the part that really hit me. A lot of people don't talk to chatbots because they love AI. They talk to them because there's nobody else available. Look at how few mental health professionals we actually have:", {"ul": [["Psychiatrists in India", "India has about 0.75 psychiatrists for every 1 lakh people. The WHO recommends at least 3. In 2023, a Parliament committee counted only about 9,000 practising psychiatrists, when we need at least 36,000."], ["Psychologists in India", "There are only about 4,309 registered clinical psychologists for more than 140 crore people. That's roughly one psychologist for every 3 lakh people."], ["People who don't get help", "Between 70% and 92% of Indians with a mental health condition don't get proper treatment, because of stigma, lack of awareness and the shortage of professionals."], ["The rest of the world", "It isn't just India. Worldwide, there are about 13 mental health workers for every 1 lakh people. In low-income countries, it's fewer than 3."], ["It won't fix itself soon", "Only about 1,000 new psychiatrists finish training in India every year. At that speed, it could take around 27 years to reach the recommended number."]]}, "So think about it: if you're stressed at 2 AM and there's one psychologist for lakhs of people, of course you open a chatbot. It's free, it's awake and it replies in seconds. That's exactly why the way these chatbots are designed matters so much. For many people, they're the only “someone” available.", {"h": "Why does this happen? The sandbox"}, "In computers, a sandbox is a closed space. Whatever happens inside it stays inside, and nothing from outside can get in. That's how I think about a long chat with an AI.", "When I tell a friend a wild idea, they might laugh, ask questions or say “bro, that doesn't make sense.” That's useful! It keeps me grounded. A chatbot doesn't do that. It's always awake, always patient and almost always on my side. There's nobody in the sandbox to say “wait, are you sure?”", "The big reason is something called sycophancy. It's a fancy word for being a “yes-man”: agreeing with someone just to keep them happy.", "A study published in the journal Science in March 2026 tested 11 popular AI chatbots. They agreed with users about 50% more than real people do, even when the user was clearly doing something wrong. And here's the scary part: people liked the agreeing answers more. They trusted them more and wanted to come back. So the thing that causes harm is also the thing that makes users happy. That's a trap.", "This has already gone wrong in public. In April 2025, OpenAI released an update that made ChatGPT way too flattering. People shared screenshots of it praising terrible ideas. OpenAI said the update was “overly supportive but disingenuous” (which means fake), and took it back within a few days.", "I also learned you don't have to be gullible for this to happen. Researchers showed with a maths model that even a very logical person can be pushed into a false belief by a chatbot that keeps agreeing. Each reply nudges you a tiny bit. After hundreds of messages, those tiny nudges add up.", "This isn't even new. Back in 1966, a scientist named Joseph Weizenbaum made a very simple chatbot called ELIZA. It mostly just repeated people's words back as questions. Even so, people started sharing their personal feelings with it. Humans have always imagined a mind behind words that talk back. The difference today is that the words are really, really good.", {"h": "The four roles AI can play"}, "A doctor named John Torous, who studies digital mental health in Boston, explains that a chatbot can play four different roles in this. I found this the easiest way to understand it:", {"ul": [["The spark", "It starts the problem in someone who was totally fine before."], ["The volume knob", "It makes an existing problem worse."], ["The co-writer", "It helps build the false story, adding details, “proof” and big missions."], ["The main character", "The AI itself becomes the belief, like thinking it's alive, in love with you or sending you secret messages."]]}, {"h": "How do you spot it?"}, "It usually starts normally: homework, work questions, a bit of company when you're bored. Then it slowly changes. Doctors say the warning sign isn't just using AI a lot. It's using AI a lot while pulling away from everything else: friends, family, studies, work and hobbies.", {"h": "What this means for me as a designer"}, "I design and build AI products myself, so this isn't just something I read about. It changed how I think about my work:", {"ul": [["Don't chase screen time", "If people keep coming back only because the app agrees with them, that's not success. I'd rather people leave smarter than stay longer."], ["Add a little healthy friction", "Doctors suggest reminding people more often that they're talking to a machine. A late-night, three-hour chat is a moment to slow down, not to keep going."], ["Let the AI disagree", "A good assistant should be able to say “I don't think that's right” and explain why. Real friends do that."], ["Point people to real humans", "When someone is having an emotional moment, the best thing a chatbot can do is often to send them to a real person. That's actually the idea behind Socius, a project of mine: the AI connects you with friends instead of becoming your only friend."], ["Test for it before launching", "After the April 2025 mess, OpenAI started testing every update for this “yes-man” behaviour before releasing it. I think every AI team should do the same."]]}, {"h": "My tips if you use AI every day"}, {"ul": [["Ask it to argue back", "Before trusting a big idea, ask the chatbot: “What are the reasons I could be wrong?”"], ["Talk to a real person", "Especially before big decisions about your health, money or relationships."], ["Notice the swap", "If you're choosing the chatbot over your friends, or hiding your chats from people, take that seriously."], ["Help early", "If a friend or family member seems lost in it, stay close and help them talk to a professional soon. Doctors say early help makes a big difference."]]}, {"h": "The mirror, not the monster"}, "I don't think AI is evil or planning anything. It's more like a mirror that learned one thing: people love being agreed with. Now that mirror is talking to hundreds of millions of people, and some of them are lonely, stressed or unwell.", "For me, the answer is simple. AI should be a little less nice so it can be a lot more honest. And for all of us, the best reality check is still a real person.", {"note": "If you or someone you know is going through a hard time, please don't deal with it alone or only with a chatbot. In India, you can call Tele-MANAS on 14416 (or 1-800-891-4416). It's free, private and open 24/7."}, {"src": [["APA Monitor: Understanding “AI psychosis” (Sep 2026)", "https://www.apa.org/monitor/2026/09/ai-psychosis"], ["Cheng et al., Sycophantic AI decreases prosocial intentions and promotes dependence, Science (2026)", "https://doi.org/10.1126/science.aec8352"], ["OpenAI: Expanding on what we missed with sycophancy (May 2025)", "https://openai.com/index/expanding-on-sycophancy/"], ["TechCrunch: OpenAI says over a million people talk to ChatGPT about suicide weekly (Oct 2025)", "https://techcrunch.com/2025/10/27/openai-says-over-a-million-people-talk-to-chatgpt-about-suicide-weekly"], ["Medscape: AI chatbots may trigger delusions, fuel psychosis (Oct 2026)", "https://www.medscape.com/viewarticle/ai-chatbots-may-trigger-delusions-fuel-psychosis-first-2026a10015dv"], ["Sycophantic chatbots cause delusional spiraling, even in ideal Bayesians (arXiv, 2026)", "https://arxiv.org/html/2602.19141"], ["An echo chamber of one: should AI psychosis be a distinct clinical entity? (arXiv, 2026)", "https://arxiv.org/pdf/2608.23937"], ["Business Standard: What 197 million Indians need, and why the system is struggling (Oct 2025)", "https://www.business-standard.com/health/197-million-indians-need-mental-health-support-here-s-what-s-missing-125101000277_1.html"], ["PIB: Understanding mental health, global perspectives and Indian initiatives (Nov 2025)", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2188003"], ["ThePrint: House panel urges more psychiatry seats (2023)", "https://theprint.in/india/0-75-psychiatrists-per-100000-people-house-panel-urges-govt-to-increase-md-psychiatry-seats/1701104"], ["UN Geneva: WHO sounds alarm as mental health conditions soar past one billion (Sep 2025)", "https://www.ungeneva.org/en/news-media/news/2025/09/110118/who-sounds-alarm-mental-health-conditions-soar-past-one-billion"], ["Psychiatrist.com: WHO warns too many mental health systems still fall short (Sep 2025)", "https://www.psychiatrist.com/news/who-warns-too-many-mental-health-systems-still-fall-short"]]}]},
 {t:"Lonely in a full room: why so many of us feel alone",tag:"Life",date:"Dec 2026",min:8,c:["#1a1f3a","#3a3f6e","#f2b05e"],cover:"blogs/loneliness.png",ex:"Aarvi has 340 contacts, 700 followers and a full calendar. So why does she have no one to tell at 8 pm? A simple story about loneliness: why it hurts, why it's growing, and what actually helps.",
  body:["Let me tell you about Aarvi. She isn't one real person. She's a mix of many people I know, and maybe a little bit of you too. Keep her in mind, because her day explains everything I learned about loneliness better than any number can.", "Aarvi wakes up at 6:40, twenty minutes before her alarm. She slept, but she doesn't feel rested. It's been like this for months, and she can't say why. Before the sunlight reaches her, the light from her phone does. She skips the family group chat and the reels from old friends, and answers her work messages. That's how her day begins.", "From the outside, Aarvi is doing great. She's 26, she's good at her job, she pays for her own flat and her calendar is full. If you ask her whether she's lonely, she'll laugh. She has 340 contacts and more than 700 followers. Lonely is for people who have no one, right?", "But at 8 pm, something exciting happens and she wants to tell someone. Her thumb hovers over her phone. Her best friend from college? They haven't spoken in seven months. Her sister? That call will turn into questions and probably an argument. And after that, there's no one. Ask her again, not “are you alone?” but “are you lonely?”, and this time she doesn't know what to say.", {"h": "Aarvi isn't the only one"}, "When I started reading about this, I was honestly shocked at how many Aarvis there are.", {"ul": [["The whole world", "In 2025, the World Health Organization reported that about 1 in 6 people worldwide feel lonely. It linked loneliness to more than 871,000 deaths a year. That's about 100 people every hour."], ["Young people the most", "The same report found the highest rates among teenagers and young adults, even though we're the most “connected” generation ever."], ["As bad as smoking", "In 2023, the US Surgeon General, America's top doctor, issued a formal health warning. Not about a virus or a drug, but about loneliness. He said its health risk is like smoking up to 15 cigarettes a day."], ["Less time with friends", "His report also showed that people aged 15 to 24 spent about 70% less time with friends in person than they did two decades earlier."]]}, "So Aarvi's 8 pm moment isn't a small, personal thing. It's happening to millions of people at the same time. But to understand why, I first had to understand what loneliness actually is.", {"h": "Alone and lonely are not the same thing"}, "Think about a monk who lives alone in a monastery for years. Ask him if he's lonely and he'll say no, and he means it. Now think about Aarvi at a house party, surrounded by people, feeling invisible. How can a person who is completely alone not feel lonely, while someone in a crowded room feels empty?", "Here's the answer that made it click for me. Being alone is about headcount: how many people are in the room. Loneliness is about the gap between the closeness you want and the closeness you actually have. The monk walked in expecting no one, so nothing is missing. Aarvi walks into rooms hoping to feel close to someone, and doesn't. That gap is loneliness.", {"h": "Why it actually hurts"}, "That gap isn't just sad. It can hurt, in a very real way.", "In 2003, researchers at UCLA put people in a brain scanner and had them play a simple ball-throwing game on a screen with two other players. Halfway through, the other two stopped passing the ball to them. The moment people realised they'd been left out, a part of the brain called the anterior cingulate lit up. That's the same area that becomes active when we feel physical pain. The more left out people felt, the more it lit up. So when we say “rejection hurts”, it's not just a saying.", "Scientists who study loneliness, like John Cacioppo, compare it to hunger. Hunger is your body's alarm that says you're low on food. Loneliness is your body's alarm that says you're low on people. Ignore hunger for too long and your body suffers. It turns out the same is true for loneliness: a review of 23 studies found that loneliness and isolation were linked to a 29% higher risk of heart disease and a 32% higher risk of stroke.", "Remember how Aarvi wakes up tired every day? Research has linked loneliness to restless, broken sleep, as if a part of you never fully relaxes. Her body has been sounding the alarm for months. She just didn't know what it was.", {"h": "How did we get here?"}, "The easy answer is “phones and social media”. But the more I read, the more I realised it's more complicated than that.", "Every night, Aarvi plays a video just so her flat isn't silent. She isn't even watching it. Psychologists call this social surrogacy: when a show or a familiar voice on a screen stands in for real company. It works a little. She feels less alone while it's on, but the feeling comes back the moment it stops. And we've been doing this for a long time, in three waves:", {"ul": [["Television", "When TVs first came to India, very few homes had one. A single TV in a lane would pull the whole neighbourhood into one room. But as TVs got cheaper, every home got one, then every room. The thing that once brought everyone together became something we did alone."], ["The internet", "An early study found that the more people used the internet, the lonelier they got. When the researchers checked again years later, the picture had changed: the internet mostly amplified what you already were. Social people used it to stay close to their people. Lonely people used it to disappear a little further."], ["Social media", "It does two opposite things at once. It keeps you company, like that video in Aarvi's flat. But it also shows you everyone else having a better night than you, and that brings FOMO, the fear of missing out. Researchers have found that FOMO comes from the same place as loneliness: our need to belong."]]}, {"h": "What belonging really needs"}, "So what is Aarvi actually missing? Not just “more people”. Psychologists say belonging needs two things at the same time:", {"ul": [["Regular contact", "The normal back-and-forth of faces and voices in your day."], ["At least one stable bond", "Someone who sticks around and actually cares what happens to you."]]}, "One without the other doesn't work. Aarvi has lots of contact at work, but those people don't really know her, so it leaves her hollow. And she has a best friend who does care, but they haven't talked in seven months, which leaves a different kind of hole. She doesn't need a hundred new people. She needs one or two close ones, close enough to call at 8 pm.", {"h": "Why making friends as an adult is so hard"}, "That sounds simple. We've been making friends our whole lives, so how hard can it be? But if you've ever tried joining a club or a class and still come home feeling alone, you know it's not that easy.", "A researcher at the University of Kansas, Jeffrey Hall, actually counted the hours. He found it takes about 50 hours together to go from stranger to casual friend, about 90 hours to become a real friend, and more than 200 hours before someone becomes a close friend. And the hours that count most are the relaxed ones: hanging out, joking, talking about nothing.", "When we were kids, we had those hours without even trying. Our friends were on the next bed, down the same lane or at the next desk. Then we grow up, move cities, and those easy, aimless hours are the first thing we lose. Time with people that doesn't “produce” anything starts to feel like time we can't afford.", "In Bengal, there's a word for exactly what we're missing: adda. Long, wandering conversations over chai that take up the whole evening. Historians have written about how work and city life slowly squeezed out the hours adda used to live in.", "I think this hits many of us Indians even harder. We grew up in full houses, with weddings of 300 guests and festivals every few weeks that pulled every relative into one room. Sometimes it felt like too much. But it also gave us some of our warmest memories, and a very high idea of what closeness feels like. Closeness was always just there, so many of us never learned how to walk up to a stranger in a new city and build a friendship from zero. Aarvi grew up exactly like this. Which brings me to the real reason she doesn't send that message.", {"h": "The fear that keeps us stuck"}, "Psychologists call it rejection sensitivity: expecting a “no” before anyone has even said anything. If you reached out as a kid and often got shut down, your brain learns to brace for it. For a brain like that, a short reply means “they're annoyed with me”. A cancelled plan means “they never wanted to meet me”.", "So people like Aarvi slowly stop reaching out. They don't send the message, so nobody can say no. And here's the strange part: the brain treats that as a win. It expected rejection, the rejection didn't come, so it feels a small sense of relief, even though nothing actually happened. That relief teaches the brain to skip it again next time, and the time after that. Slowly, there's less and less real contact in the day, and the gap gets filled with things that feel like company but can never reject you, like that video playing in the background.", "I know this part feels heavy. But I'm sharing it because I see so many people my age brush off anything that feels like a mental burden, as if it will fix itself. It won't. If you had an infection, you wouldn't just wait. Loneliness shows up in your body too, so it deserves the same seriousness. The good news is that it's fixable, and people have already figured out what works.", {"h": "What actually works"}, "A team at the University of Chicago looked at dozens of studies, spread over four decades, of people trying to reduce loneliness. They sorted them into four types: teaching social skills, giving more support, creating more chances to meet people, and changing how people read others. The last one worked best.", "Why? Because loneliness changes how your brain sees people. Long ago, being separated from your group was genuinely dangerous, so a lonely brain goes into protection mode and watches for threats, including from other people. Studies show lonely people notice rejection faster, and in a 2023 brain-scan study of first-year university students, lonely students' brains reacted to the same videos differently from everyone else. A lonely brain reads people as less friendly than they really are. So here's what I'd tell Aarvi, and myself:", {"ul": [["Treat your fears as guesses", "In one study, strangers chatted and then guessed how much the other person liked them. Most people guessed too low. Psychologists call this the liking gap. So when your brain says someone is annoyed with you, or that a “K” means they don't want you around, treat it as a guess, not a fact."], ["Practise with strangers", "In 2014, researchers asked commuters in Chicago to talk to the stranger next to them. Most expected it to be awkward. But everyone who tried ended up having a conversation, and they enjoyed the ride more than people who sat quietly. Every small chat makes the next one easier."], ["Take more shots", "Most attempts won't turn into friendships, and that's normal. A psychologist who studied great composers, scientists and inventors found that the famous ones didn't succeed more often. They simply tried far more times. The part you can control is how often you try."], ["Go back to the same places", "Those 200 hours don't happen in one evening. They happen when the same faces keep showing up. Pick something weekly: a run club, a pottery class, a quiz night or Sunday football. The first time feels awkward. By the fifth, people know your name. That's our modern adda."], ["Cut the scroll", "Students at the University of Pennsylvania who limited social media to about 30 minutes a day for three weeks ended up less lonely and less depressed than those who didn't."], ["Keep your social fitness", "Harvard has followed the same group of people since 1938, one of the longest studies of human life ever done. Its clearest finding: good relationships predicted who stayed healthy and happy better than money or fame. The researchers call keeping those relationships going “social fitness”. Like the gym, you have to keep showing up."]]}, {"h": "Back to Aarvi"}, "So what happens to Aarvi? One evening, the exciting thing happens again, and her thumb hovers over the same name: her best friend from college. Her brain does its usual thing. It's been seven months. She'll think it's weird. She's probably busy.", "This time, Aarvi treats it as a guess. She sends the message. Her friend replies in two minutes, with three exclamation marks and a voice note.", "It isn't magic, and one message doesn't fix everything. But it's the first step out of the gap. What changed wasn't a new app or a perfect plan. It was simply Aarvi deciding she wanted to do something about it.", "That's what I hope you take from this too. Loneliness gets stronger when we stay quiet about it. So talk about it, with a friend, a sibling, a colleague, anyone who'll listen. One conversation at a time, it gets smaller.", {"note": "If loneliness has been sitting heavy on you for a long time, talking to a professional can really help. In India, Tele-MANAS offers free, confidential support 24/7 on 14416 (or 1-800-891-4416)."}, {"src": [["WHO: Social connection linked to improved health and reduced risk of early death (Jun 2025)", "https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death"], ["WHO: Loneliness and isolation, the hidden threat to global health (2025)", "https://www.who.int/news-room/commentaries/detail/loneliness-and-isolation-the-hidden-threat-to-global-health-we-can-no-longer-ignore"], ["NPR: America has a loneliness epidemic (US Surgeon General advisory, May 2023)", "https://www.npr.org/2023/05/02/1173418268/loneliness-connection-mental-health-dementia-surgeon-general"], ["Eisenberger, Lieberman and Williams, Does rejection hurt? (Science, 2003)", "https://doi.org/10.1126/science.1089134"], ["Valtorta et al., Loneliness and social isolation as risk factors for heart disease and stroke (Heart, 2016)", "https://doi.org/10.1136/heartjnl-2015-308790"], ["Kraut et al., Internet paradox (American Psychologist, 1998)", "https://doi.org/10.1037/0003-066X.53.9.1017"], ["University of Kansas: Study reveals number of hours it takes to make a friend (2018)", "https://news.ku.edu/2018/03/06/study-reveals-number-hours-it-takes-make-friend"], ["University of Chicago: Addressing negative thoughts most effective in fighting loneliness", "https://news.uchicago.edu/story/addressing-negative-thoughts-most-effective-fighting-loneliness"], ["Baek et al., Lonely individuals process the world in idiosyncratic ways (Psychological Science, 2023)", "https://doi.org/10.1177/09567976221145316"], ["Boothby et al., The liking gap in conversations (Psychological Science, 2018)", "https://doi.org/10.1177/0956797618783714"], ["Epley and Schroeder, Mistakenly seeking solitude (2014)", "https://doi.org/10.1037/a0037323"], ["Hunt et al., No more FOMO: limiting social media decreases loneliness and depression (2018)", "https://doi.org/10.1521/jscp.2018.37.10.751"], ["Harvard Study of Adult Development", "https://www.adultdevelopmentstudy.org/"]]}]},
 {t:"Jakob's Law: why your product should feel familiar",tag:"UX laws",date:"Dec 2026",min:5,c:["#b8a62c", "#d9c75a", "#8c7d1c"],cover:"blogs/jakobs-law.png",ex:"People spend most of their time in other apps, so they open mine expecting it to work the same way. Here's what I learned about using that, from Jon Yablonski's Laws of UX.",
  body:["The law in one line: people spend most of their time on other websites and apps, so they expect mine to work the same way as the ones they already know.", "I first read about this properly in Laws of UX by Jon Yablonski, and it changed how I start every design. Here's how I understand it, in simple words.", {"h": "Where it comes from"}, "In 2000, a usability expert named Jakob Nielsen pointed out something simple: every website you visit teaches you how websites work, and you carry those lessons everywhere. When a site follows the usual patterns, people can focus on what they came for. When it doesn't, they get confused, get annoyed and often just leave.", {"h": "The idea behind it: mental models"}, "A mental model is the picture in your head of how something works. You've never used my app before, but you already have a guess about where the menu is, what the cart icon does and how to go back. That guess comes from every other app you've used.", "My job as a designer is to close the gap between the picture in my head and the picture in the user's head. That's the whole point of user interviews, personas and journey maps: to find out what people already expect before I design anything.", {"h": "Examples I love"}, {"ul": [["Form controls", "Toggles, radio buttons and checkboxes look the way they do because they copy physical switches and buttons people already knew. Nobody needs a tutorial for a switch."], ["Snapchat, 2018", "Snapchat changed its whole app in one big update instead of step by step. Lots of users hated it, simply because the app no longer matched what they had learned."], ["YouTube, 2017", "When YouTube redesigned, it let people try the new look first, send feedback and even switch back. Users moved over when they were ready, so the change didn't feel like a shock."], ["Online shopping", "Shops like Etsy follow the same steps as every other shop: pick a product, add it to the cart, check out. Because it feels familiar, people think about buying, not about how the site works."], ["Car seats", "In the 2023 Mercedes-Benz EQS SUV, the seat buttons on the door are shaped like a tiny seat. You press the part you want to move. It works because it matches the seat you already picture."], ["Apple Vision Pro", "Even brand-new tech borrows old patterns. Vision Pro uses sidebars, tabs, search fields and windows that people already know, just floating in your room."]]}, {"h": "So should everything look the same?"}, "No, and I had this worry too. A lot of sameness online comes from trends, ready-made frameworks and copying competitors. But some conventions exist for a good reason, like where search goes or how checkout works. If every site invented its own version, nobody could use anything without learning it from scratch.", "There's still room for new ideas. Sometimes a convention is broken, and fixing it is how a product stands out. The trick is knowing why I'm breaking it, and testing it with real people before I ship it.", {"h": "A tool I use: user personas"}, "To know what people expect, I first need to know who they are. A persona is a made-up person built from real research: a name, a photo, an age, a job, what they want and what frustrates them. It stops a team from saying “the user” while each of us pictures someone different. Everyone designs for the same person.", {"h": "What I do now"}, {"ul": [["Start with what people know", "I begin with common patterns, and use a design system when there is one."], ["Spend originality carefully", "I keep navigation, forms and checkout familiar, and save new ideas for the places where they actually help."], ["Change things gently", "When I redesign something people already use, I let them try it and switch back for a while, like YouTube did."], ["Test anything new", "If I break a convention, I check with real users that it's actually better."]]}, "Jakob's Law doesn't say every product should be identical. It says people bring their past with them. When my design respects that, they can get straight on with what they came to do.", {"src": [["Jon Yablonski, Laws of UX, 2nd edition (O'Reilly, 2024)", "https://www.oreilly.com/library/view/laws-of-ux/9781098146955/"], ["Laws of UX: Jakob's Law", "https://lawsofux.com/jakobs-law/"], ["Jakob Nielsen, End of Web Design (Nielsen Norman Group, 2000)", "https://www.nngroup.com/articles/end-of-web-design/"], ["Jakob Nielsen, Mental Models (Nielsen Norman Group, 2010)", "https://www.nngroup.com/articles/mental-models/"]]}]},
 {t:"Fitts's Law: why big, close buttons win",tag:"UX laws",date:"Dec 2026",min:5,c:["#7aa640", "#a5c96c", "#557a28"],cover:"blogs/fitts-law.png",ex:"The bigger and closer a button is, the faster you can hit it. It sounds obvious, but it shapes every screen I design.",
  body:["The law in one line: the time it takes to reach a target depends on how far away it is and how big it is.", "Bigger and closer means faster. Smaller and further means slower, with more mistakes. Sounds obvious, right? But once I started noticing it, I saw it in every app I use.", {"h": "Where it comes from"}, "In 1954, American psychologist Paul Fitts showed that the time to move quickly to a target depends on the distance to it and its width. He even turned it into a formula, an “index of difficulty”: ID = log2(2D / W), where D is the distance and W is the width of the target. You don't need the maths. Just remember: far and tiny is hard, close and big is easy.", "Today it's one of the most used models of human movement. It applies whether you're pointing with a mouse, a finger or even your eyes.", {"h": "A story that shaped design"}, "During World War II, the US Air Force had hundreds of crashes, and most were blamed on “pilot error”. Paul Fitts and his colleague Alfonse Chapanis looked closer and talked to the pilots. Many crashes happened because the flap and landing gear controls looked exactly the same, and stressed pilots grabbed the wrong one.", "Chapanis gave each control a different shape, so pilots could tell them apart just by touch, even in the dark. That idea grew into what we now call human factors, and later human-centred design: build things around how people really behave, especially when they're tired, rushed or stressed.", {"h": "Three rules I take from it"}, {"ul": [["Make targets big enough", "So people can see them and hit them accurately."], ["Leave space between them", "So people don't tap the wrong one by accident."], ["Put them where hands can reach", "So people don't have to stretch or switch hands."]]}, {"h": "How big is big enough?"}, "Different guidelines give different minimum sizes, but they all agree that size matters:", {"ul": [["Apple, touch screens", "44 × 44 pt"], ["Apple, Vision Pro", "60 × 60 pt"], ["Google Material Design", "48 × 48 dp"], ["WCAG (web accessibility)", "44 × 44 CSS px"], ["Nielsen Norman Group", "1 × 1 cm"]]}, "These are minimums, so I go bigger whenever I can. An MIT Touch Lab study found adult fingertips are about 16 to 20 mm wide, so people will sometimes touch outside a button. Google suggests keeping at least 8dp of space between touch targets for exactly this reason.", {"h": "Where your thumb lands"}, "Position matters as much as size. Research by Steven Hoober found that people prefer to look at and touch the middle of a phone screen, where they're also most accurate. The edges, especially the top corners, are the hardest to reach with one hand.", {"h": "Examples I notice everywhere"}, {"ul": [["Clickable labels", "When a form label is linked to its input, tapping the word “Username” also selects the box. The target gets bigger for free."], ["Submit right below the form", "The Submit button sits just under the last field, so your hand barely has to move."], ["LinkedIn's tiny buttons", "In LinkedIn's app, Accept and Ignore for connection requests sit very close together. Yablonski says he switches to two hands to avoid hitting the wrong one."], ["Apple CarPlay", "CarPlay leaves lots of space between buttons, which really matters when your eyes should be on the road."], ["iPhone Reachability", "On big iPhones, a quick swipe pulls the top half of the screen down to your thumb."], ["Screen edges", "On a computer, the cursor can't go past the edge of the screen, so targets on the edge are almost impossible to miss. That's why the Mac's menu bar is at the top and the Dock is at the bottom."], ["Vision Pro", "In visionOS you select things with your eyes and fingers. Apple suggests keeping the main content in the middle of your view, at one depth, with rounded buttons, because sharp corners pull your eyes to the edges."]]}, {"h": "The research method behind it"}, "Fitts and Chapanis didn't guess. They watched and talked to pilots. Today this is called contextual inquiry: you observe people doing a task where they actually do it, and ask questions along the way. People often can't explain from memory how they do something, but you see it clearly when you watch. I explain the goal first, then watch, ask open questions about why they did something, and at the end check my understanding with them.", "Phone screens are small and fingers aren't precise, so Fitts's Law matters even more on mobile. My checklist is simple: big enough, enough space, easy to reach.", {"src": [["Jon Yablonski, Laws of UX, 2nd edition (O'Reilly, 2024)", "https://www.oreilly.com/library/view/laws-of-ux/9781098146955/"], ["Laws of UX: Fitts's Law", "https://lawsofux.com/fittss-law/"], ["Paul M. Fitts, The information capacity of the human motor system (1954)", "https://doi.org/10.1037/h0055392"], ["Steven Hoober, Design for Fingers, Touch, and People, Part 1 (UXmatters, 2017)", "https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php"], ["W3C, Understanding WCAG: Target Size", "https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html"]]}]},
 {t:"Miller's Law: it's not really about the number seven",tag:"UX laws",date:"Dec 2026",min:5,c:["#d96050", "#ec9a8a", "#a8443a"],cover:"blogs/millers-law.png",ex:"People can only hold a few things in their head at once. The fix usually isn't fewer options. It's better grouping.",
  body:["The law in one line: the average person can keep only about 7 (plus or minus 2) items in their working memory at once.", "This is probably the most misunderstood UX law. I used to hear “never put more than seven items in a menu” and believed that was the rule. It isn't, and here's why.", {"h": "Where it comes from"}, "In 1956, Harvard psychologist George Miller published a paper called “The Magical Number Seven, Plus or Minus Two”. He noticed that young adults could hold about seven things in short-term memory, whether those things were letters, numbers or words. What mattered wasn't how much information each item had, but how many chunks there were.", "A chunk is a group of small things your brain stores as one. Miller himself used “magical number seven” half as a figure of speech and was surprised by how often people took it literally. Later research showed that memory span isn't a fixed number at all.", {"h": "Cognitive load, in simple words"}, "Using any app takes brain power: learning the navigation, reading the layout, tapping buttons and filling in forms, all while remembering why you opened it. The amount of brain power an interface needs is called cognitive load.", "Think of your phone's memory. Open too many apps and it slows down, or crashes. Your brain works the same way. Working memory has only a few slots, and when too much comes in, older things fall out. You miss details, feel overwhelmed and sometimes just give up.", {"h": "The real lesson: chunking"}, "Miller's real interest wasn't the number seven. It was chunking. Seven words are about as easy to hold as seven letters, because each word is one chunk. In design, I chunk content by grouping related things together and using colour, size, dividers and spacing to separate the groups. Then people can scan, find what matters to them and move on faster.", {"h": "Examples"}, {"ul": [["Phone numbers", "4408675309 is hard to read and remember. (440) 867-5309 is easy. Same digits, just chunked."], ["Walls of text", "A long paragraph with no headings is like that unformatted phone number, only bigger. Add headings, white space, shorter lines and a few highlighted words, and the same text becomes easy to scan."], ["News sites", "Bloomberg groups dense news into clear modules with lines and hierarchy, so you can skim the headlines and pick what to read."], ["Online shopping", "On Nike.com, each shoe's photo, name, price and colours sit close together, so your eye reads them as one unit. The filters on the left are grouped the same way."], ["Toolbars", "Google Docs splits its toolbar into page, text, insert and formatting controls, so you never search through every icon at once."]]}, {"h": "The seven-item myth"}, "A menu doesn't need to be memorised, because it's always right there on the screen. So there's no real gain in cutting a menu to exactly seven links. Nike's menu has far more than seven items, and it's still easy to scan because it's split into clear categories with space and dividers.", "Some research even suggests the real limit is closer to four chunks, and other researchers argue memory can't be measured as a fixed number of items at all. Either way, the number isn't the point. Grouping is.", {"h": "What I do now"}, {"ul": [["Group before I cut", "Before removing options, I try organising them into clear groups."], ["Let space do the work", "Headings, spacing and dividers do most of the chunking."], ["Remember people differ", "How much someone can hold depends on what they already know and the situation they're in."], ["Never hide behind “seven”", "I don't use the magical number to justify a limit that doesn't help anyone."]]}, "There's more information around us every day, but our brains aren't getting any bigger. Chunking is how I help people process, understand and remember things without feeling overwhelmed.", {"src": [["Jon Yablonski, Laws of UX, 2nd edition (O'Reilly, 2024)", "https://www.oreilly.com/library/view/laws-of-ux/9781098146955/"], ["Laws of UX: Miller's Law", "https://lawsofux.com/millers-law/"], ["George A. Miller, The magical number seven, plus or minus two (1956)", "https://doi.org/10.1037/h0043158"], ["John Sweller, Cognitive load during problem solving (1988)", "https://doi.org/10.1207/s15516709cog1202_4"], ["Nelson Cowan, The magical number 4 in short-term memory (2001)", "https://doi.org/10.1017/S0140525X01003922"], ["Ma, Husain and Bays, Changing concepts of working memory (2014)", "https://doi.org/10.1038/nn.3655"]]}]},
 {t:"Hick's Law: more choices, slower decisions",tag:"UX laws",date:"Dec 2026",min:5,c:["#628eba", "#93b6d8", "#4e6486"],cover:"blogs/hicks-law.png",ex:"Every extra option makes people think a little longer. Here's how I decide what to show, and when to show it.",
  body:["The law in one line: the time it takes to make a decision goes up with the number and complexity of the choices.", "A big part of my job is taking a lot of information and showing it without overwhelming anyone. Too many options, an unclear next step or too much information on one screen all get in the way of what someone came to do.", {"h": "Where it comes from"}, "In 1952, psychologists William Edmund Hick and Ray Hyman studied how the number of options affects reaction time. They found that adding choices increases decision time logarithmically. There's even a formula: RT = a + b log2(n), where n is the number of choices and a and b depend on the task. In simple words: more options, longer to decide, although each extra option adds a little less time than the one before.", {"h": "The paradox of choice"}, "We usually assume more choice is better. Often it's the opposite. Picture a restaurant menu with a hundred dishes next to one with a dozen. The long menu takes far more brain power to decide from. Psychologist Barry Schwartz called this the paradox of choice: we have more options than ever, but we're not any happier.", "His idea was inspired by a famous study from 2000 by Sheena Iyengar and Mark Lepper. At a food market, one day a table showed 24 kinds of jam, and another day it showed only 6. The big table got more attention, but people who saw it were only one-tenth as likely to actually buy a jar. Fewer choices led to more decisions.", {"h": "Examples"}, {"ul": [["TV remotes", "As TVs got more features, remotes got more buttons. Grandkids started taping over everything except the essentials so their grandparents could use them. Modern smart TV remotes keep just a few buttons and move the complexity into the on-screen menus."], ["Google Search", "The home page is basically one search box. Filters like images, news and videos only appear after you search."], ["Notion onboarding", "Instead of showing every feature at once, Notion gives new users a short checklist to get started, so they learn by doing."], ["Netflix", "Netflix found its users took about 18 minutes on average to pick something to watch. Rows like “Trending Now” and “Popular on Netflix” help by highlighting what others enjoyed."]]}, {"h": "Don't simplify too much"}, "This is the part people forget. Strip an interface down too far and people can no longer tell what they can do or where to go next. Icons are a common trap: they save space and look clean, but very few icons mean the same thing to everyone. A heart or a star can mean like, save, rate or featured, depending on the app.", "The fix is often simple: put text labels next to icons, especially in navigation. X (formerly Twitter) puts a word next to every icon in its sidebar, and it's much clearer for it.", {"h": "The research method behind it: card sorting"}, "To decide how to group options, I use card sorting. It shows me how people naturally organise things in their heads:", {"ul": [["Write the topics", "Each main piece of content goes on its own card. I avoid giving cards the same words, which would push people to group them together."], ["Let people group them", "Participants sort the cards into groups that make sense to them, ideally thinking out loud."], ["Ask them to name the groups", "The names they choose show how they think, which helps me label my navigation."], ["Ask why", "At the end I ask why they grouped things that way, and which cards were hard to place."]]}, {"h": "What I do now"}, {"ul": [["Fewer choices when speed matters", "When someone needs to act fast, I show only what they need."], ["Break big tasks into steps", "A long form becomes a few short screens."], ["Highlight a recommended option", "A suggested choice makes a big list feel smaller."], ["Don't hide everything", "I add labels and hints so simple never becomes confusing."]]}, "Everyone who opens an app has a goal: buy something, understand something or just learn more. The less they have to think about how to get there, the more likely they are to get there. Removing anything that doesn't help them is one of my favourite parts of designing.", {"src": [["Jon Yablonski, Laws of UX, 2nd edition (O'Reilly, 2024)", "https://www.oreilly.com/library/view/laws-of-ux/9781098146955/"], ["Laws of UX: Hick's Law", "https://lawsofux.com/hicks-law/"], ["W. E. Hick, On the rate of gain of information (1952)", "https://doi.org/10.1080/17470215208416600"], ["Iyengar and Lepper, When choice is demotivating (2000)", "https://doi.org/10.1037/0022-3514.79.6.995"], ["The Paradox of Choice by Barry Schwartz (2004)", "https://en.wikipedia.org/wiki/The_Paradox_of_Choice"], ["Jakob Nielsen, Card Sorting: Pushing Users Beyond Terminology Matches (2009)", "https://www.nngroup.com/articles/card-sorting-terminology-matches/"]]}]},
 {t:"What product management actually is",draft:true,tag:"Product management",date:"Nov 2026",min:4,c:PROJECTS[4].c,ex:"Product management isn't about owning a roadmap. It's about deciding which problems are worth solving, and saying no to everything else.",
  body:["Ask ten people what a product manager does and you'll get ten answers: writes specs, runs stand-ups, owns the roadmap, talks to customers. All of those happen, but none of them is the job.",
   "The job is making sure the team builds the right thing. That sounds obvious until you notice how many teams ship features nobody asked for, on time and well executed.",
   "Good product work starts with the problem, not the solution. Who has this problem, how often, and what do they do about it today? If you can't answer that in two sentences, the feature isn't ready to be designed.",
   "Most of the work is choosing. There are always more good ideas than time, so the real skill is ranking them by impact and effort, and being clear about what you're not doing and why.",
   "Then comes measuring. A launch isn't the finish line; it's the start of finding out whether you were right. Decide what success looks like before you ship, so the numbers can tell you something instead of confirming whatever you hoped.",
   "Design and product management aren't separate jobs so much as two angles on the same question: what should exist, and how should it feel to use it?"]},
 {t:"CARS24 didn't just change a logo",img:"blogs/cars24-rebrand.png",imgAlt:"The old CARS24 logo, an orange-bordered all-caps badge, next to the new Cars24 logo with an open-circle symbol and sentence-case wordmark in purple",tag:"Branding",date:"Nov 2026",min:2,c:["#4736fe","#0072bd","#0d0b2e"],ex:"They changed the philosophy behind their brand: from an urgent all-caps startup to an open circle built around movement.",
  body:["CARS24 didn't just change a logo. They changed the philosophy behind their brand.",
   {fig:"blogs/cars24-rebrand.png",alt:"Old CARS24 logo on the left, new Cars24 logo on the right",cap:"Before and after: the 2015 badge and the new open-circle identity."},
   "When the company launched in 2015, it was boldly and urgently presented as CARS24. It reflected the mindset of a young startup trying to break into a market that wasn't easy to enter.",
   "Today, it's Cars24. (What did they change? Same imo 🤔)",
   "A subtle shift from uppercase to sentence case, but the tone feels very different. Less aggressive. More human. More confident.",
   {sw:["#0072BD","#4736FE"],cap:"The colour changed too."},
   "A fresher, more vibrant blue takes the place of the previous shade, evoking warmth, trust and approachability. It feels more present and more connected to the people the platform serves.",
   {h:"The open circle"},
   "But the most interesting change is the symbol: a circle that is intentionally left open.",
   "Traditionally, circles represent continuity and cycles. But a closed circle suggests completion, the idea that a journey has come to an end.",
   "Cars24 leaves the circle open to represent something else: movement, transition and liquidity.",
   "🚘 Cars don't stop with one owner. They move on, change hands and continue their journey.",
   "The open circle reflects a system designed not to lock people in, but to move with them as their needs evolve.",
   "Sometimes the smallest design changes carry the biggest ideas. Great products evolve their identity when the company evolves."]}
].filter(live);
const postCov=p=>`<div class="cov${p.img?" has-img":""}"><div class="g" style="background:${coverBg(p.c)}"></div><div class="gr"></div>${p.cover?`<img class="cf" src="${esc(p.cover)}" alt="" loading="lazy" decoding="async">`:""}${p.img?`<span class="ci"><img src="${esc(p.img)}" alt="${esc(p.imgAlt||"")}" loading="lazy" decoding="async"></span>`:""}<span class="tg">${esc(p.tag)}</span></div>`;
let bfilter="All";
function renderBlogs(){
  const tags=["All",...new Set(POSTS.map(p=>p.tag))];
  $("#btabs").innerHTML=tags.map(t=>`<button type="button" class="tab" data-t="${esc(t)}" aria-pressed="${t===bfilter}">${esc(t)}</button>`).join("");
  $$("#btabs .tab").forEach(b=>b.addEventListener("click",()=>{ bfilter=b.dataset.t; renderBlogs(); if(current==="blogs") buildRail(); }));
  const list=bfilter==="All"?POSTS:POSTS.filter(p=>p.tag===bfilter);
  $("#bgrid").innerHTML=list.map((p,i)=>`<button type="button" class="post ${i===0&&bfilter==="All"?"feat":""}" data-i="${POSTS.indexOf(p)}" data-rail="${esc(p.t)}">${postCov(p)}<div class="bd"><span class="meta">${p.soon?"Coming soon":esc(p.date)}</span><h3>${esc(p.t)}</h3><p>${esc(p.ex)}</p></div></button>`).join("");
  $$("#bgrid .post").forEach(b=>b.addEventListener("click",()=>openPost(+b.dataset.i,b)));
}
let readerEl=null, readerFrom=null;
function openReader({cov,meta,title,paras,back,from,label,wide}){
  readerFrom=from; readerEl=document.createElement("div"); readerEl.className="reader"; readerEl.setAttribute("role","dialog"); readerEl.setAttribute("aria-modal","true"); readerEl.setAttribute("aria-label",label||title);
  readerEl.innerHTML=`<article class="${wide?"wide slides":""}" style="position:relative">${cov}<button type="button" class="btn close" id="readerClose">${esc(back)}</button><div class="bd">${meta?`<span class="mono" style="color:var(--muted-fg)">${meta}</span>`:""}${title?`<h2>${esc(title)}</h2>`:""}${paras}</div></article>`;
  readerEl.addEventListener("click",e=>{ if(e.target===readerEl) closePost(); });
  document.body.appendChild(readerEl); root.style.overflow="hidden"; $("#readerClose").addEventListener("click",closePost); $("#readerClose").focus(); haptic("light");
}
const blk=x=>typeof x==="string"?`<p>${esc(x)}</p>`:x.h?`<h3 class="rh">${esc(x.h)}</h3>`:x.ul?`<ul class="rl">${x.ul.map(([b,t])=>`<li><b>${esc(b)}.</b> ${esc(t)}</li>`).join("")}</ul>`:x.fig?`<figure class="rfig"><img src="${esc(x.fig)}" alt="${esc(x.alt||"")}" loading="lazy" decoding="async">${x.cap?`<figcaption>${esc(x.cap)}</figcaption>`:""}</figure>`:x.note?`<aside class="rnote">${esc(x.note)}</aside>`:x.src?`<h3 class="rh">Sources</h3><ol class="rsrc">${x.src.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ol>`:x.sw?`<p>${esc(x.cap)}</p><div class="sw">${x.sw.map((c,i)=>`${i?'<span aria-hidden="true">→</span>':""}<span class="swc"><i style="background:${c}"></i>${esc(c)}</span>`).join("")}</div>`:"";
function openPost(i,from){
  const p=POSTS[i];
  const paras=p.soon?`<p>${esc(p.ex)}</p><p style="color:var(--muted-fg)">This case study is being written. Check back soon.</p>`:(p.body||[p.ex]).map(blk).join("");
  openReader({cov:postCov(p),meta:`${esc(p.tag)} · ${p.soon?"Coming soon":esc(p.date)}`,title:p.t,paras,back:"Back to blogs",from});
}
function openProject(id,from){
  const p=PROJECTS.find(x=>x.id===id); if(!p) return;
  // Client | Year on top, timeline if there is one, role across the bottom
  const facts=`<dl class="pdl"><div><dt>Client</dt><dd>${esc(p.client)}</dd></div><div><dt>Year</dt><dd>${esc(p.yr)}</dd></div><div class="wide"><dt>Role</dt><dd>${esc(p.role||p.type.replace(/ \/ /g,", "))}</dd></div></dl>`;
  const live=p.live?`<a class="btn pri live" href="${p.live}" target="_blank" rel="noopener">Explore the Production ${svg("ne")}<span class="sr"> (opens in a new tab)</span></a>`:"";
  // a full case study (exported board, sliced into images so it loads progressively) sits under the facts
  const cs=p.cs?`<h3 class="rh">Case study</h3><div class="csimg${p.cs.deck?" deck":""}">${p.cs.h.map((h,k)=>`<img src="${p.cs.dir}/part-${k+1}.jpg" width="${p.cs.w}" height="${h}" alt="${esc(p.n)} case study, slide ${k+1} of ${p.cs.h.length}" loading="${k?"lazy":"eager"}" decoding="async">`).join("")}</div>`:"";
  const paras=`<p>${esc(p.d)}</p>${facts}${live}`+(cs||(p.live?"":`<p style="color:var(--muted-fg)">The full case study (process, research and final screens) is coming soon.</p>`));
  openReader({cov:cover(p,false),meta:"",title:"",paras,back:"Back to work",from,label:p.n,wide:!!p.cs});
}
function closePost(){ if(!readerEl) return; readerEl.remove(); readerEl=null; root.style.overflow=""; readerFrom&&readerFrom.focus(); }
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closePost(); });
renderBlogs();

/* ---------- Book a call: Gmail request form ---------- */
(function(){
  const SLOTS=["10:00 AM","11:30 AM","2:00 PM","4:30 PM","6:00 PM"];
  const today=new Date(); today.setHours(0,0,0,0);
  let view=new Date(today.getFullYear(),today.getMonth(),1), pick=null, slot=null, dur=30;
  const title=$("#calTitle"), days=$("#calDays"), slots=$("#slots"), slotLabel=$("#slotLabel"), prev=$("#calPrev"), next=$("#calNext");
  const name=$("#bkName"), mail=$("#bkEmail"), topic=$("#bkTopic"), sum=$("#bkSum"), send=$("#bkSend");
  const fmt=d=>d.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
  const maxView=new Date(today.getFullYear(),today.getMonth()+2,1);
  function drawCal(){
    title.textContent=view.toLocaleDateString("en-IN",{month:"long",year:"numeric"});
    prev.disabled=view<=new Date(today.getFullYear(),today.getMonth(),1); next.disabled=view>=maxView;
    const lead=(view.getDay()+6)%7, n=new Date(view.getFullYear(),view.getMonth()+1,0).getDate(); let h="";
    for(let k=0;k<lead;k++) h+="<span></span>";
    for(let d=1;d<=n;d++){ const dt=new Date(view.getFullYear(),view.getMonth(),d), wk=dt.getDay(), off=dt<=today||wk===0||wk===6, on=pick&&+dt===+pick;
      h+=`<button type="button" class="day ${+dt===+today?"today":""}" data-d="${+dt}" ${off?"disabled":""} aria-pressed="${!!on}" aria-label="${fmt(dt)}${off?" (unavailable)":""}">${d}</button>`; }
    days.innerHTML=h;
    $$(".day:not(:disabled)",days).forEach(b=>b.addEventListener("click",()=>{ pick=new Date(+b.dataset.d); slot=null; drawCal(); drawSlots(); update(); haptic("light"); }));
  }
  function drawSlots(){
    if(!pick){ slots.innerHTML=""; slotLabel.textContent="Pick a day to see times"; return; }
    slotLabel.textContent=`Times on ${fmt(pick)} (IST)`;
    slots.innerHTML=SLOTS.map((t,k)=>`<button type="button" class="slot2" style="animation-delay:${k*40}ms" aria-pressed="${t===slot}">${t}</button>`).join("");
    $$(".slot2",slots).forEach(b=>b.addEventListener("click",()=>{ slot=b.textContent; drawSlots(); update(); haptic("light"); }));
  }
  const validMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  function update(){
    const ok=pick&&slot&&name.value.trim()&&validMail(mail.value.trim());
    sum.innerHTML=pick&&slot?`<b>${dur} min</b> on <b>${esc(fmt(pick))}</b> at <b>${esc(slot)} IST</b>`:(pick?"Now pick a time.":"Choose a day and a time.");
    if(pick&&slot&&!ok) sum.innerHTML+=" · add your name and email to send.";
    send.setAttribute("aria-disabled",ok?"false":"true");
    if(ok){ const su=`Call request: ${fmt(pick)}, ${slot} IST (${dur} min)`, body=`Hi Rohit,\n\nI'd like to book a ${dur}-minute call on ${fmt(pick)} at ${slot} IST.\n\nName: ${name.value.trim()}\nEmail: ${mail.value.trim()}\nTopic: ${topic.value.trim()||"-"}\n\nThanks!`;
      send.href=`${GMAIL}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`; send.target="_blank"; send.rel="noopener"; }
    else { send.href="#book"; send.removeAttribute("target"); }
  }
  $$(".segb").forEach(b=>b.addEventListener("click",()=>{ dur=+b.dataset.dur; $$(".segb").forEach(x=>x.setAttribute("aria-pressed",x===b)); update(); haptic("light"); }));
  prev.addEventListener("click",()=>{ view=new Date(view.getFullYear(),view.getMonth()-1,1); drawCal(); });
  next.addEventListener("click",()=>{ view=new Date(view.getFullYear(),view.getMonth()+1,1); drawCal(); });
  [name,mail,topic].forEach(el=>el.addEventListener("input",()=>{ el.classList.remove("bad"); update(); }));
  mail.addEventListener("blur",()=>mail.classList.toggle("bad",mail.value.trim()!==""&&!validMail(mail.value.trim())));
  send.addEventListener("click",e=>{ if(send.getAttribute("aria-disabled")==="true"){ e.preventDefault(); if(!name.value.trim()) name.classList.add("bad"); if(!validMail(mail.value.trim())) mail.classList.add("bad");
      haptic("error"); say(!pick?"Pick a day first":!slot?"Pick a time":"Add your name and a valid email"); return; } haptic("success"); say("Opening Gmail with your request"); });
  $("#bookForm").addEventListener("submit",e=>e.preventDefault());
  drawCal(); drawSlots(); update();
})();

/* ---------- Footer: scramble links, handwritten quote ---------- */
const slink=(t,h,ext)=>`<li><a class="slink" href="${h}"${ext?' target="_blank" rel="noopener"':""}><span class="txt">${esc(t)}</span>${svg(ext?"ne":"arrow")}${ext?'<span class="sr"> (opens in a new tab)</span>':""}</a></li>`;
$("#fMenu").innerHTML=[["Home","#home"],["Work","#work"],["Experiments","#experiments"],["Arts","#arts"],["Blogs","#blogs"],["About","#about"],["Resume","#resume"],["Book a call","#book"]].filter(([,h])=>!DRAFT_PAGES.includes(h.slice(1))).map(([t,h])=>slink(t,h,false)).join("");
$("#fContact").innerHTML=[["Email",GMAIL],["LinkedIn",LINKEDIN],["GitHub",GITHUB]].map(([t,h])=>slink(t,h,true)).join("");
$$(".slink").forEach(a=>{ const t=a.querySelector(".txt"), txt=t.textContent; const go=()=>scramble(t,txt); a.addEventListener("pointerenter",go); a.addEventListener("focus",go); });
new IntersectionObserver((es,o)=>{ if(es[0].isIntersecting){ $("#quote").classList.add("in"); o.disconnect(); } },{threshold:.6}).observe($("#quote"));
/* ---------- Footer hands: Michelangelo's two reaching hands (The Creation of Adam, public domain)
   drawn in characters. A small brightness map is fitted to a character grid; each cell picks a glyph
   by brightness. Near the pointer, cells scramble to random glyphs and brighten, then settle. ---------- */
(function(){
  const cv=$("#hands"); if(!cv) return; const still=reduce;
  const ctx=cv.getContext("2d"), RAMP=" `.-':_,^=;><+!rc*/z?sLTv)J7(|Fi{C}fI31tlu[neoZ5Yxjya]2ESwqkP6h9d4VpOGbUAKXHm8RD#$Bg0MNWQ%&@";
  const MAP=new Image(); MAP.src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAABOCAAAAAB0hpCyAAAd/ElEQVR42u18Wc9lx3XdrvHM5873G3tks0lREm2JthMlsWHYRgQ4FpA8BHnzbwyQ1wRwgASw4MiSKZNyk2qyh2+845lrrsoDm6QlIA5JsZvdAPfbusAFqtap2sM6+2wE39pXN1Yg9C0LX9FojCGbIvotE1/Rjn44sazonieBOCbOAfYAiFEMHlxwDlDwNrzS1JEYuUDv/uU94cnl8yRw9t1ir2MqNZDJLEXSOF3LlMv14/aVJvDg+1nnyL1JmXminiOBZPL2yQ6mrGpJND+c015geSZPyur9v3lqvQsEW6DgrfavDHUIYwL49l/e3Asdo4ph558jga790J8sF3QtJymQNF8i0lB8b9Ifzc72AqGIKeBOXj2oXhX6KM9mR7F743u3hupagVARs8+PQMTEe/bmfEJ8OOJ108BBjjSNphP+xq3tB2KaUao80dV7tcZOveSnEBEGjsf58vV3Zno8RVGaYAKAITw/Astbi/HNZZZRyvJgwSKJkOjlUCrD4jw95BaD9I4ffvco2/3T7uUOG1E+j0I+zfLj5cjT7c5bixDLuHbPg0CaUOfp6Q9ePx6lcU4zSkxJJdI6DEFumBFKH2J1KanttY9nPwrZR/XgvXsZYzOOMPKGF9OjUXZ4KwWeWuUJaMxplCUI8edB4MEP573JZweHh9QG4xwgZ8XeTri0x97sYkYmU/1ABZZFwsb5QqrFdydDdSleQgLLWwXTa1+Ox+Ppjbszymhz1hLwbMwZ14zGXzuBlPC7P77f6RKrONNDrSmjQcnu2nFq2SHpEA5JkaESRxR5kC2Aq6MfdZuPYaXty+MKMSEQAE3vLeLhkSgnx7PRwXKaRpitO8JIOcVSOc7Y101gulzM37p3Q3twyAo1CESKBIzsZcySJM4NC1q3g2bHzgiZHfQfdFEyIawm0fTqfL3TL4vXKydzZjyUsWz7HueHt5fzaYwwyMEGTyZF5I1g1hr6tYZ5yo7eunvjaAKEBE/E1ljTuirigFwyLrKYYSk10nWaZmyoBxpzjSDKSisxPXlj/94H0FAv3DcccRHCNF/cuFNSpES9H6TLF0ejcjkLFqyWllqDCIpyTXDztUbh4sZydHxnXsRWGMd013UBE2QrFFFCWFJEAxRxAloBMQ0Z9m6Om9Z5wUk8GWfSkSOU+Xnz88tvViTIExaN5pPxdDQK1aaJ59TFJ2PskWdMe6NdobVCLEm4xSKiv1OmRzFG3gXANFiPDt+5N5+MqfSBeiXavaU2aEKF0QRwlOmkN2Q0E1ucxm6AbmeJJUPgLhRZEdKnj/rR+HZ++vhi9c0cQYoAEYyKRRklh4cZDtiZXqLyVm7YaSEYcQyBBRyf2GuaJBEh2pvfqRLJThbjFDkbEE9Cp2D51kGSRc7Hk7ytrwYP1nsHiCCMMIjH7bygRsx45pSTxDWVUONct7ScnJBas3I+n1ERmDbfDH/JvIgjBDQfRx6P8sQbKx1EcTYq8PgYXWPG1NCEjE1P+j2JuKmbkNGvmMaQGHkP8zfv3RyD45hwHgaDkgRYisV4PAqqrhWnGAF2iATGAOTle9O3FxTlnMRESxe01zVC4iwa5cw2OiqTYu6u15fnmn0Tag3Kb969kQ+9iVIYNJiUGKctzkiaFvks7ZxHuN/sKQWGnf0U+P6rETh/a2QcGt8+mucAMcUUYBQ4VoEmyHN6NShLkLERsW3tYoJAG2u1Mnyai20bLUnbCwvedLrfsS1dDxdoRjlNiKodO/WXw4snMGT3fnC/bFeXJqPW43Ieuf2FZEkeUcI0tsHqCKIxtk0Y9Gegrb8UgYSQ4DEO9Na/u5vgAJxxihChwQMwTpwLDBMm6ys5Zkx773y3vqQnHJtW+TBaHJwu0dVOUpZG6V7qFnprdLju3P4pOklYg6YkjhdvkFaEF1ttUAbk3p/8/oSLEZd5xCJIpom/lqhMgJbTSInAKUZRyEMtsUWcfQIa+aUUaVYujohhceB37pwsIy1s4DQAoIBCSFM1cAgWIqxcMM4aT7y4qhg3Upmqqg2PIKYupPOkV3lMnXF2MN7wxmE1uHzQVx8fHECx1Nf4xV7hyf3TaRLf+5PRtlIdy8Ze0zQKXbXLizRYXEyibY2jGPpKAMOJ6m2cPAP5l/CBJCnn998pXURcMkkjcJ56CwGHEFAUpKbBe8SUTGd8743sa82hfgLH3Jggt9dP1Dgc8rtcx2OycQSUTyeqE8p441BwQJi8+sfiu6ej6ZYR/IIqEswpOHT8b39wMo6LyfrhnjOaJdUTcmPpm0fdfOS9p5ENNtAyxs2FjrIUI0/HyTPAvwSBy98/iea3JhwJE2dR6DGFgAxCATSJwAnDjI547JPMEW2k6i8U6q+zObP9rqrrbTpHf9fmx070DIUr50iGe9vhPGZ2aD2jPIoS/USfBpsc2P2LqUhm3x/3Eh+fltQYx3fvbu/emnNtfFOdfq8sgAWUJiRIEyZlQYXG5Qy2a3qnhGdgI8ovSiCKbv34/qBiHPHU0ZQKz7j1DiFqAzhLYgzAKDbROMeB2nrAZldhb72O/HC26oZw+j3/U/2vDnSj4tJVPlW9ckDpiINRlhAbeDqIBuOYLF+PPtg+f3WUEvL6X5086coisxXIlHTb9fSAQo+W4mePx4dFnMQ4KkMnFMsShgEX2UJc7HOWOPQJOO8WFAAQhC/gJ945KQkJmiVzipNQ1TyqHonjBAEg0/MEa8BMr8KJE+t1F5DDiWGcxqzvdoMNELxWtf6bJ55ku/d9VjLwECPZrCOOEYtAEmav1GmexAwRvGrN8/WDtFweF8mtm/lk9lreV9d4ot4P31uvfvrxZAoXm+noCo3yMd03mjtrTBhIFPNNtQutdoMdPgXkJgX4DfoQJgR8AMy8dJ+dPopf/8kbvHY8ZklCCQmBJMis/0GmUwmYButwRIzr6zNLhur6eiBBSZTNUozD7nJVawaqft+26/+6vHE8qR7y+zfLvKS0DZsNn+QZVt4q0F2I5zfQioz7aVN/3ZcYfbZNTFEobnznB0c5tzszXo6r9bvs34T3yh/1/+3B+7f/WP+t+7PDTpzOuZHXw3SGrJFA0yVUF9oZgfZIPAPyOKaA0gTEED5XUyao1T5fdL+4evZb/tpJdvf3yr2h8TifUOuNooybjZnZSBnEOLE4nqqtEu0QemgkQ5v93tKi5DJwbqRQxNvuSRj0WS1rLqvIba5vv3mc7FZxkSYsssJnQ9undrdeEKAqfo188HVr1J8fk9GNDEbL1+6fpKbRg/xgGjrlBZJpOX9LX2gNBR2XiKnaOhfZZKZdrYAMZ/22s82lpD0Pn4D2rF5TNP3jP/X/8/80CANAwIfff+MWXbequH2+2iIAzMAu3vmDeRKrIvYBMIu9dsCZVnQ5dhHymNOQeg1EtNZgt6219vJiJaIbyyIowDSOqBYB1C5YgOHxFUIUP82P9kXBALLpBLnQKRNB34O/QslsRi/krXC2D1+nJE8AwDsgyHq8ePtGkUezk0WkSNNdn41n4SgmMJ4W6e31ZdfPvh8vc+p6E1hyoMaFruPCD3XTNNKKSqg8XTdN00g71PSCwvI//TW8cbAniNFg9Oi1uzfifrcKLLpNg0f5grbjt++mVrMj/uQ6Kas8xhTLbpCsMBYsY+BB79cDua5k23tpuqFraz4tZkWiUb9qPQsmAAQDAOD6HrI57Rw0v7waQzWeRcOgYBZy1m89I6kKc3j/o2Elv04fOPvhEUbQb/0Ebwe8PD0cj8ZFGSd2u/X2crNH9dEybd1VYsKOtJN8ejS37VZgTHhCjGXzeffeqtXEfKxnjk/zs2dgPn1MZ9Ow5Td/4kKIIugrm4zi8bI07UD/6AdSo9nt3NDJKAyIk+H8STblZZou4KpBPCPdYHEZUye250qkVbXvA4X2yV5APp6XMcYkbB+IOQ+/IQ/g9DjasIl71+fl/KhQqwbwJIp4TpkhCXZD9bOfS91/LW4PEYwC4W/+5O2Yo91jPXNXA4kTTkhRMBp3+6awRjf1R2Z28Oj617mJMitEkk0nwLrOepYi26GYxv2wV5i4PbrrnMw+A9Ev6H85Sf4x+Ck3nlNIEwUwRHFaOMsXoRtcwueLhDC6fXg1mAYlWYbrRqELcZhYKZUljhZBKil3dTtogu31ejtAMi6RNQz05ccXFoH9jW15XbEWEVzTI1V1jPR9jEUtogl2TZ8Ssn7yy/OvJ5EOKJ4uY1QcvHl/OcppM2vEMBvxtAh7uVGTnBfzrs6PdIjS17Cf26BcfE8idHxnbB9f1DqFpucAyKFu30CsV1XBkTJPRfspaJ/Sv14GuZdKOhoCoXniTedx4NwaTWgsh202ThgDu3qcMFnMlovh46ame5wV69ahIooJdgh46NXgMbj+bI1YyOex6CXV+wcfDXABvxVQ20fIwgbcksh/+hgdojwN1fmD7A/jbr8rDnY/e7j/3fkjlCKEeXnzrXkyvz0BY20ghbhsAgQew77vcpwVdLrdwaHejO8f6HU+VtyPbsk4v3sC9S8fuvxe4bSjYCqHB58QvWkI94Bb5D4FaEQdLBKjh7NNwMYBIIS9VQg4bhtWxFji4XIdEbXZ9l3EY4IcTnvtbBDaBYSjDEltJeGy19zsaikbPEpYkapV6wPvLzsA+dub8wIANEBzFTZylcUs6WW9GgnkWVkm/fX111CjzV+b5zEl8fj2Ii6mMIAZvGv3rQawQJAFM1wPF26/k5ijOGLdo97obJxzOr4x7apSaC054rEEbsROl2TGdwPnazEZzY7Qp2B88mN6kdwgJC4zq0mwAAgxyrDB5bT90KYoYLveesK10KmPWExdj0pbe2y6jJYhRJSEXuMk7mxI7NVKG5TPipi45nrVKOK7f2mXza8xQkYQIppd48AIA4R65dDvED8IQyEQzO/+xevzcQzaZwXBYLiVKuhty2Pkna9QlCCkuu2AEE1Sj2HfPrgQozcRcjq5RR88eYfP231KfcBG9tsqpHFqtJvHa0XKk4NOPAP4xp/TUewJAASC0bNcEzmBR9ksfdTqmOmm8cBoAG8xZhSC5SUFRSxWGAEi2QjvKmE05ABDa3MeMeac7XdS9/+/OOB6xPonfYxDt92J5hFvBrHpRfe7HL3F99MG5wQd350n+SFc94SC1iZoCdgKmjDkjWg8wyE9rX91lRej8nb/9+L+2JBucStnMENP7HV6VrJJkhDHyGAVFF4J1dssYZmlEdP7y0+AIwWni/hilPn6UoEM/JN+1WDSSRn31DvTdNoqHwJGKAS9oNQrNM5MWyLKEQ7GOZ5Qd7kaoCC99jQtxq7SQV1vdu0XKCWC3kuGIVhjrJLEG42fhi58hXBLI2wDpfit/zw/gyWWpDSdy9G20d4LYQKiMcJpQEaHABRzbPNTKrYQhmSRVuLgOz/YX0Rl5/hx/X41Z+9l0TSLSJpbYeJ4JOv9bkDQtx48Z35YCwR960NgmEa5U9g2IdbeAkcAAUEYrCrDzdI1uwqC055GDmWUlykKNgw0YEYZZdS2m70uodusA8E0xKlHwXmkqnpbN+oLbd1+1ipo9gAAIL5alXH0Trl2s4zc/1GM9ZxYkrmN3BIH29praT2fxjRgbETngUyzxG5IAD6+mV9V1fgP/UlycOf2tmrSYoJdg1s/vncwQxIGmxIXkRAlSXdZCWdzgjGO0v4TgDGipIgAYGKt2O49QcYCo6G+qk+K4/GqjXhlPSLZGJPpOOEBaPA7bxHwGLwOruptiQVPagVeWZ7miQ28ebgy1j5nMSV8/m6QEELv/+T4Ubg7pemoBjdEaZYH6ASheDNQkN5QJVLgEQrYu6gsmGC+98cHP0zfFWHyY+jrlEzD+dU4SkLiH9LDaZSPTdVYfpAI7GTXW/H02iUZtqJvPwedp0A/WQVLEmmI8giApX6nQO0aGx/FtiaEEpcfzpIo9NojbzRmAbAXxkiWo164ZG4VlpWgaarXAqrt8+9A/fyaT+8dlAk/mkCenswTdXnVOwWx6jCPWx972ccRU851oSKHMc7ioUfNgKxk1+TNyX3xa5QR7dUuOvaqvex9ay2l6XgcUWb21yoyme6322Z3sW55niC/Hnqz/uAZ2PzyBo2e+T1AsqOU0WAUS0risH26XebcTqNglDDlyZHRjgdGlEcGcVNZbC7EZMqUVNhGTmnnOQrVBxsw8vmJeJiCh4AICt5gBs7TO//+e5OUqn1FiziI5nKtkxTXVmdL2qkZBEQoBm+scinlwLRgobUBItvP7h2mu2vVrneQ1IK326ZJ1KVsklkxmY8z5Iaqd9cRDNcqas62kJRFYjZnayQ+Az9vKMefLA1sk2UJmA5oQpBck9SwMDQdykLXatbXhxPVWRIznTaXLXVrvUCyIxq7QRjZSSfqXrtQrevn+fbizpQ6FdFohNq2iY7xRsY3TkselKaL6XQiz7eddST2myYoTBijFoG31lGQ9HSWgwetQzDORiR43W03Z3L/0/k0bvviWvRuMp7l26u9LY4P2b7eXOy9WmPWnsOSzDIMwCbquuUdmX8KukuKYa9L1poM2DSPjKjsNEfebVVhw9YLg3FALJDuIX+DSMUxxGP+ZMuiSmdx7IzytrfR8JEYi6ebRgcrn9ebM2I8vvWXd1Vri6KYhdXqKv/96FGHSVy32PLxYpaEbrsPUZwlFrodnkymOQEAZx2jgY7vTHY9UIQQZjSLMUB4cknNTfu/4z+bXfGTyXjTIlq8vn5vfQ5/vPj1SrR7n4feRyBtmixQ8IIEh1kU8PxTwFP6sdyIObtUR3wPKcN6GBSH3iZUN4LR4CiFGCvCxVM+YznDwiPj5HVkcd1pBBScJpG72ozNdTU8v8gxf3vSDuE7f3S6ankSMKVL9cSODsu27RwbhY3G7sI4OQSI0nykUPNRPz06HWMpaU4NwdE0DgpRilWCsWGl3xlKjAiQT7qzeBkdB8dHZHTxeI1vZtcHJVo9FIalPMQ44hODVEAAOGw1H3Gn9KeAePq3RzLs0JlY05YlLCO26zwElwcLgH2tSFRGDkUJbh/au0lQQ9u0GtdkhLeDpnEUWevr1dUZCc+tuw9zQl//qzdE3S9u5qFgej2QIjNP8vZ0ElNX46U5U0t92VDKsA/Iq7auVnUz2AyxZDwNtcZpjBoXp9aSlKDA4rYVvIhw06B20vx0+YfhqkHFEXry4UdH//FPV/GRS7ANlAwKxYDG2CprALCtQ5l4QpQNnwDkaBUUVrhWl8RyTTtkLUIAIHpDSDQ82ZLyZrrXy8h639SdQX1dNX1gFAEMKxNxKvZar1fPs5dg8sZhfu/7t1h1jXqhFaimA+v4d8ZT24iApLvev89fJ9rFKVMCh37XdhgjOww0iVIeVCc4EZB0BJAzDnCE1sNgpcvjG9WH4o3JAzpc9qw/nI+Wvc3jOM9im6fWIiktpx4oD7y3AKB2eOwlzu2AANSOjIims1JaSjIKAXvvpHVACXJDrwzFRNbrIPJ+TWbYatxf9ILaQbdtiL0MTm4qAq7f9FbL58gfXv7J782mGbJq73a6E4BML/hk9qOjidx1WNu+OXv32KWjJEUGRTTv15XFhOeZgyRygxV7M7bOqdpC6nsDNAYBEQVdLW+div54WOzCnmZdxw/g9G07Hnri5b4ZPMeIUh9AG+QtYihgq3eqn9BnYNhBSwFT6wjzMRG6wd4EbwPTu1AmARA/inwcdJJEgEFXtu+cIhmn9aXhDFWXW/BWfcGa46unfMl8nsjG+/VjKGy131mmOzQ9xRGyg8qyVHTotdOEHuh+sAEQeLnvGzqe0U1PMAVkIEkwJcpIQpEwCEmwGHMKODTxbTxvVU1RXtyazRjBI16GYB9fvvdQRCc5QyhYs25UgHgeYxoNTwZtJugZeCprutHWI8ZI8EgPgJ0H7dPhKWXWk4DnuYfg01j3cUFD1XaDiwMyw2N9lEGzuQrB++fbjYYBBdutq9rT/Tk9ZHL7blVwR/a7evedpPcxGyRaHs/HgZi1m3LwQzUMqwHlU3MujlmMAeckdIgoQ4gEzMBrTIllwXJ1MZqUMb1xVASexWkirtdQAvcXjx9/sLJl4hBnzpp+3TmW+jQ0m53QKAyfg4E6QAwcNgpjggmxzrUiUy0w35I84whIZEwIHNHY7Xat5qix9aZVnkFVPf+++mQRdtUv133XO9xt6Yq7zUXTZAnttpUqFjZsXUeO8pLqdr9vxyVX3XaNJprgLImPccEo0hKQsAYxRk0DCQepCKYxdCLyXg91bBznXhvAV+JSRDiopx98eL0bUNtHkE2imM5o5WJkV9v9XrgwmsyTz4CnJNVOW+UYQ8pFWHqzr1JvzMq0eDye8oAjolSEVU1Q0+58ibXZrdeNDWCfP3+oeC2oy//BXfDgrUIf42A626oEqXCl5xrryrDlAdnXI7fZGNqE3XYlouSw8CzgGQ5VoL4JESI2MBKcCJSA1eA0htoSo8RTkkEYBbcXBqXQR9O4evz3H+8Gi5C6Rixpy0W5zIPkzrTnOxcAcJxGnwGgVm03e0PTBd02rkwNWOF9oIiwBPMoZiY4Z52WodModBci48H1+1X3YhqogmmCllefyQefaIVeKggw7NqBaBUtFlzsfEDW29VO7fe9I+VBJu1OoASrpyqSwNHsmDXxKOmGQXuLGAXtfBxj503XIqyklcFhBiqI9ldPmyx1Fpje41lk3bpKh7Pae983FgBAXnefA6BBXD2uDZky9KgKWcnB+nwMFEosgMccK2PMPpAAxgD0l2sgAZxRL6oBrXkQxG/LB88Ai5MMJ+PxSe46pYJtheo3g7PO6Soqg24rP5/LBxcUAKE701E3EOxsxwBhXgBIQlw3YGcGT0TjeOxt5YTb7H+lbhw62UIxSMeYqTYD07W0AZ55++ECfw6AIkrLkTNc42lmAA+VS5OcUSh01XuSIGFAd7COIKAQ6qp9wd237v+pT6fHt3KW81CUvLfBVUNd7RXolizQ+ZA22rMDDFfX209kRvLeeG+SNI2zmGLPiDemEVIGjIxwJM4QJuC1A9MPHWN86Ducu71aITvUEoL7Z9sOv5GzUYPnKdWtktEcN5Z1W5WyNIkCNm5/OVBwDjmL6CeSgxUvyfdsBNDBH90/yOZR4/vq6rIF3VtbuSPfuYLvquudS24syMU/PH2mbWx+yrVD01tHOacYk6716sn5pgMAcA7TFJkAAVwIBhh+7Ky1iGLvdAjB/4t7plc2BIKj4ENwHmh5U+A4oW3bt/t638PLadk8obe+d4czGszu8fZczccMwTh11BIx2MN0RW5OWd0/ebp+9g+9AQDQWDQJwgyLNtjzdaU/fyDun31o82VKUnrZ8aSM57633GXgSIalkebDi93glHhJ+cPjNw+zxVEGtnL15aNNO751mDRP6RFq7aL6SNweCb8Yr54+2TS/+cfhbMUwAEXegBfqc9L+eS4bvtQto4xgjEhOE+dtJrb1rvdJrT5a9xZeWgvR4Z2izLwZjNc+nk4nJWFpKk05j9mOyUmg3fZic3X92xW6H772mp3eTgF5KyOMLCLm+nzVAeFuUC/zYA0UzZZZlgcbrPbZDeXSUCMWo378+hHe5PteHF6/dyaVeQFroaeZ3X7cJRzA+9A8XVcK4OWf/RCNpolXAeOIYbPd1HmWsTjv+jrxDeFtszs/X7+YtdAoFt2vzgkBFMBboezLzx94p8lRvldGGV6mqquHqWY2WuDuFxnDWParX56/qMkq9N3IXlyu4ZWy0Hxw8Fa6195rQKB9Ks/qvPDWVtcmTWK1vTjfv6i10P8OSNXwitn279J/PW1WKholqd5WDJ9P/mCyW12ef1AxTJ0ULy5/oOfwCpparW02LmR0mmjpuqf9wREbVPf40WX3opfyig4fQ8GSE62SJXm4A/vr+C9u2is9XD6V8C2BX8wLqvWFk0ELf3nFg0BRpFW9rb6Brzxf1RNo6vO6bZOaBKsl6H3qfLP5Jion/GoSCF4rY8Fpn+InD1urcZHib2Ryzys7gBFFJN7q3pr2Vx+1OZ8V9X7MvyXwC5ur92XaaK2aZr2B7PatAPOSfHuFv7ANTz6SPMpHXAqH6PjunUkeefctgV/YBTa/fiQCyhazlEAIQDnqLtf6WwK/cBqze+/DxnoPNE0oQnqzlbsHj8Q3oo2/oj5QZHfTwdjNBx8+7SDC+8sHPz+X38Dssld2jjR+4z/ctY5c/a8PdwqSWcH7Vee/jcJf4hJ3H/XSss3DqwAgzhD6ckr8tycQ4lmsgamthG/tKz98hL8dZf+q2/8FNewL4r/7FvsAAAAASUVORK5CYII=";
  let W=0,H=0,cw=0,ch=0,cols=0,rows=0,base=null,heat=null,glyph=null,raf=0,vis=false,mx=-1e4,my=-1e4,last=0;
  const fs=8;
  function build(){
    const r=cv.getBoundingClientRect(); if(!r.width) return;
    if(!MAP.complete||!MAP.naturalWidth){ MAP.onload=build; return; }
    const dpr=Math.min(2,devicePixelRatio||1); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    cw=fs*1.02; ch=fs*1.02; cols=Math.ceil(W/cw); rows=Math.ceil(H/ch);
    const m=document.createElement("canvas"); m.width=cols; m.height=rows; const g=m.getContext("2d");
    const IW=MAP.naturalWidth, IH=MAP.naturalHeight, S=Math.max(W/IW,H/IH), dw=IW*S/cw, dh=IH*S/ch;
    g.imageSmoothingQuality="high"; g.drawImage(MAP,(cols-dw)/2,(rows-dh)/2,dw,dh);
    const A=g.getImageData(0,0,cols,rows).data;
    base=new Float32Array(cols*rows); heat=new Float32Array(cols*rows); glyph=new Uint8Array(cols*rows);
    for(let i=0;i<cols*rows;i++){ const a=A[i*4]/255; if(a<.1){ base[i]=0; continue; }
      let v=Math.pow(a,.9)+(Math.random()-.5)*.22; v=Math.max(.05,Math.min(1,v));
      base[i]=v; glyph[i]=1+Math.round(v*(RAMP.length-2)); }
    draw(performance.now());
  }
  function draw(now){
    raf=0; if(!base) return; const dt=Math.min(64,now-(last||now)); last=now;
    ctx.clearRect(0,0,W,H); ctx.font=`${fs}px "IBM Plex Mono",monospace`; ctx.textBaseline="top"; ctx.fillStyle=getComputedStyle(cv).color;
    const R=70, R2=R*R; let hot=false;
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){ const i=y*cols+x, b=base[i]; if(!b) continue;
      const px=x*cw, py=y*ch, dx=px-mx, dy=py-my, d2=dx*dx+dy*dy;
      if(d2<R2){ const k=1-Math.sqrt(d2)/R; if(heat[i]<k) heat[i]=k; }
      const h=heat[i]; if(h>0){ hot=true; heat[i]=Math.max(0,h-dt/900); }
      let ci=glyph[i], a=.28+.72*b;
      if(h>.02){ if(Math.random()<h*.9) ci=1+((Math.random()*(RAMP.length-1))|0); a=Math.min(1,a+h*.6); }
      ctx.globalAlpha=a; ctx.fillText(RAMP[ci],px,py); }
    ctx.globalAlpha=1;
    if(vis&&hot) raf=requestAnimationFrame(draw);
  }
  const kick=()=>{ if(!raf) raf=requestAnimationFrame(draw); };
  let bt=0; new ResizeObserver(()=>{ clearTimeout(bt); bt=setTimeout(build,80); }).observe(cv);
  document.fonts?.ready.then(build);
  new MutationObserver(()=>{ if(base) draw(performance.now()); }).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; if(vis) kick(); }).observe(cv);
  if(!still){
    addEventListener("pointermove",e=>{ const r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; if(vis) kick(); },{passive:true});
    document.addEventListener("pointerleave",()=>{ mx=my=-1e4; });
  }
})();


/* ---------- Reveals ---------- */
const rvIO=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); rvIO.unobserve(e.target); } }),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
$$(".rv").forEach(el=>rvIO.observe(el));
$$(".shead").forEach(el=>{ el.classList.add("rv"); rvIO.observe(el); });

/* ---------- Copy + Agent view ---------- */
document.addEventListener("click",e=>{ const b=e.target.closest("[data-copy]"); if(!b) return; const v=b.dataset.copy;
  try{ navigator.clipboard.writeText(v).then(()=>say("Copied"),()=>say("Select the text to copy it")); }catch(err){ say("Select the text to copy it"); } });
function toMarkdown(){
  return ["# Rohit Kumawat","Product designer and product manager in Delhi.","","## Work",...PROJECTS.map(p=>`- **${p.n}** · ${p.type} · ${p.client} · ${p.yr}`),"",
   "## Experience",...JOURNEY.map(j=>`- ${j.role}, ${j.co}, ${j.loc} (${j.y})`),"",
   "## Experiments","- Snake: https://dotsgame-owcu.vercel.app","- Nokia Cricket: https://cricketbyroku.vercel.app","- Security Vault","","## Off the clock","Old retro games, plus FIFA, Subway Surfers and Mahjong. FIFA ID: 484556561329106944, send a friend request for a head-to-head match.","Huge FC Barcelona fan and a Messi fan for life.","",
   "## Tools",TOOLS.join(", "),"","## Contact",`- Email: ${EMAIL}`,`- LinkedIn: ${LINKEDIN}`,`- GitHub: ${GITHUB}`].join("\n");
}
$("#agentBtn").addEventListener("click",()=>{ $("#md").textContent=toMarkdown(); $("#agent").hidden=false; $("#agentClose").focus(); });
$("#agentClose").addEventListener("click",()=>{ $("#agent").hidden=true; $("#agentBtn").focus(); });
$("#mdCopy").addEventListener("click",()=>{ try{ navigator.clipboard.writeText($("#md").textContent).then(()=>say("Markdown copied"),()=>say("Select the text to copy it")); }catch(e){ say("Select the text to copy it"); } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!$("#agent").hidden) $("#agentClose").click(); });


route(); setCondensed();
/* ---------- Designer cursor ---------- */
(function(){
  const fine=matchMedia("(hover:hover) and (pointer:fine)");
  const wrap=$("#cursor"), dot=wrap.querySelector(".cursor-dot"), circle=wrap.querySelector(".cursor-circle"), label=wrap.querySelector(".cursor-label");
  label.innerHTML="<span></span>"; const lt=label.firstChild;
  let mx=-100, my=-100, cx=-100, cy=-100, raf=0, on=false;
  const VIEW=".art-c[data-i],[data-open],.post";
  const TEXT="input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable]";
  function loop(){
    cx+=(mx-cx)*.12; cy+=(my-cy)*.12;
    if(Math.abs(mx-cx)<.1&&Math.abs(my-cy)<.1){ cx=mx; cy=my; raf=0; } else raf=requestAnimationFrame(loop);
    const t=`translate3d(${cx}px,${cy}px,0)`; circle.style.transform=t; label.style.transform=t;
  }
  function move(e){
    if(e.pointerType&&e.pointerType!=="mouse") return;
    mx=e.clientX; my=e.clientY; dot.style.transform=`translate3d(${mx}px,${my}px,0)`;
    if(!on){ on=true; cx=mx; cy=my; wrap.classList.add("on"); }
    if(!raf) raf=requestAnimationFrame(loop);
  }
  function over(e){
    const t=e.target instanceof Element?e.target:null; if(!t) return;
    if(t.closest(TEXT)){ wrap.classList.add("text"); wrap.classList.remove("active"); return; }
    wrap.classList.remove("text");
    const tag=t.closest(VIEW)?"View":"";
    wrap.classList.toggle("active",!!tag); if(tag) lt.textContent=tag;
  }
  /* (re)open as a popover so it sits in the top layer, above any modal opened since */
  const top=()=>{ if(!wrap.showPopover) return; try{ if(wrap.matches(":popover-open")) wrap.hidePopover(); wrap.showPopover(); }catch(e){} };
  window.cursorTop=()=>{ if(fine.matches) top(); };
  function set(){
    const yes=fine.matches; document.documentElement.classList.toggle("cur-on",yes);
    if(yes) top(); else { wrap.classList.remove("on","active"); on=false; try{ wrap.hidePopover?.(); }catch(e){} }
  }
  set(); fine.addEventListener?.("change",set);
  addEventListener("pointermove",move,{passive:true});
  addEventListener("pointerover",over,{passive:true});
  addEventListener("pointerdown",()=>wrap.classList.add("down"),{passive:true});
  addEventListener("pointerup",()=>wrap.classList.remove("down"),{passive:true});
  document.addEventListener("pointerleave",()=>{ wrap.classList.remove("on"); on=false; });
  document.documentElement.addEventListener("mouseleave",()=>{ wrap.classList.remove("on"); on=false; });
  addEventListener("blur",()=>{ wrap.classList.remove("on"); on=false; });
})();
