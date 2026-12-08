
/* ---------- Skills network: a revolving 3D graph ----------
   Five hubs on a sphere, each linked to the tools and methods behind it.
   It turns at a constant angular velocity; dragging spins it, and after
   letting go it eases back to the steady turn. Labels and lines fade
   with depth so the back of the globe reads as further away. */
(function(){
  const wrap=$("#net"), cv=$("#netCv"); if(!cv) return;
  const ctx=cv.getContext("2d");
  const HUBS=[
    ["Product Design",["Figma","User Flows","Wireframing","Prototyping","Design Systems","Micro-Interactions","Interaction Design"]],
    ["Product Management",["Roadmaps","GTM Planning","PRDs","Prioritisation","Notion","Product Thinking","Metrics & KPIs"]],
    ["Branding & Visual",["Illustrator","Photoshop","Affinity","Canva","Logo Design","Typography","Visual Identity"]],
    ["Research & Strategy",["User Interviews","Usability Testing","Competitive Analysis","Case Competitions","Personas"]],
    ["AI & Build",["Claude","Supabase","n8n","Framer","HTML/CSS","Agentic Workflows","Prompt Design"]],
    ["AI & ML",["Deep Learning","NLP","Supervised Learning","Unsupervised Learning","TensorFlow & PyTorch"]]
  ];
  // a few links across hubs, so the graph reads as one system
  const CROSS=[["Figma","Branding & Visual"],["Framer","Product Design"],["Notion","Research & Strategy"],["Claude","Product Management"],["Usability Testing","Product Design"],["Prototyping","AI & Build"],["Typography","Product Design"],["Metrics & KPIs","Research & Strategy"],["Agentic Workflows","Product Management"],["TensorFlow & PyTorch","AI & Build"],["Supervised Learning","Research & Strategy"],["NLP","AI & Build"]];
  // deterministic random so the layout is the same every visit
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const norm=v=>{ const l=Math.hypot(...v)||1; return v.map(x=>x/l); };
  const nodes=[], edges=[];
  // hubs spaced evenly around the turning axis, alternating above and below the equator
  const hubDirs=HUBS.map((_,k)=>{ const lon=k*2*Math.PI/HUBS.length, lat=(k%2?-1:1)*.42; return [Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)]; });
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  HUBS.forEach(([name,leaves],h)=>{
    const d=hubDirs[h], hi=nodes.push({n:name,hub:true,p:d.map(x=>x*.66)})-1;
    const u=norm(cross(d,[0,1,0])), v=norm(cross(d,u));
    // leaves fan out on a ring around their hub so labels don't pile up
    leaves.forEach((l,k)=>{
      const phi=k*2*Math.PI/leaves.length+(rnd()-.5)*.5, th=.6+rnd()*.34;
      const q=norm(d.map((x,i)=>x*Math.cos(th)+(u[i]*Math.cos(phi)+v[i]*Math.sin(phi))*Math.sin(th)));
      const li=nodes.push({n:l,hub:false,par:hi,p:q.map(x=>x*(.96+rnd()*.08))})-1;
      edges.push([hi,li,"leaf"]);
    });
  });
  const idx=n=>nodes.findIndex(x=>x.n===n);
  for(let a=0;a<HUBS.length;a++) for(let b=a+1;b<HUBS.length;b++) edges.push([idx(HUBS[a][0]),idx(HUBS[b][0]),"hub"]);
  CROSS.forEach(([l,h])=>edges.push([idx(h),idx(l),"x"]));
  const stars=Array.from({length:110},()=>({x:rnd(),y:rnd(),r:rnd()*1.1+.3,z:rnd()}));

  let W=0,H=0,dpr=1,R=200,raf=0,last=0,vis=false,fs=1,small=false;
  const W0=.04;                 // steady angular velocity (rad/s): one turn every ~2.6 min
  const SENS=.0045, TILT0=-.32;  // drag sensitivity (rad per px) and resting tilt
  let ay=0, ax=TILT0, tay=0, tax=TILT0, vy=W0, vx=0, drag=null, hover=-1, mx=-1e4, my=-1e4;
  function size(){ const r=wrap.getBoundingClientRect(); if(!r.width) return; dpr=Math.min(2,devicePixelRatio||1); W=r.width; H=r.height;
    cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); small=W<600; fs=small?.78:1; R=Math.min(W*(small?.42:.42),H*.39); }
  const P=[]; // projected points
  function project(){
    const cy=Math.cos(ay), sy=Math.sin(ay), cx=Math.cos(ax), sx=Math.sin(ax), F=4.2;
    nodes.forEach((nd,i)=>{ let [x,y,z]=nd.p; let x1=x*cy+z*sy, z1=-x*sy+z*cy; let y1=y*cx-z1*sx, z2=y*sx+z1*cx;
      const s=F/(F-z2); P[i]={x:W/2+x1*R*s, y:H/2+y1*R*s, z:z2, s}; });
  }
  const depth=z=>(z+1)/2; // 0 back … 1 front
  /* Phones (under 600px): one group at a time. Only the six group names are labelled; the group
     facing you also shows its skills and links, and the rest of the globe stays faint. Tapping a
     group spins it to the front. Laptops and desktops use the full graph below. */
  const HUB_IDS=nodes.map((n,i)=>n.hub?i:-1).filter(i=>i>-1), na=new Float32Array(nodes.length);
  let focus=-1, sel=-1, spin=null, plast=0, hubBox={};
  function frontHub(){ let f=HUB_IDS[0]; for(const i of HUB_IDS) if(P[i].z>P[f].z) f=i; return f; }
  function drawPhone(t,ink){
    const dt=plast&&t?Math.min(.05,(t-plast)/1000):1; plast=t;
    ctx.clearRect(0,0,W,H);
    for(const st of stars){ const x=((st.x*W-ay*12*st.z)%W+W)%W; ctx.fillStyle=`rgba(${ink},${.1+.2*st.z})`; ctx.beginPath(); ctx.arc(x,st.y*H,st.r,0,7); ctx.fill(); }
    project();
    // the group in focus: the one you tapped, else the one facing you (it only changes once another is clearly in front)
    const f=frontHub(); focus=sel>-1?sel:(focus<0||P[f].z>P[focus].z+.08?f:focus);
    for(let i=0;i<nodes.length;i++){ const tg=nodes[i].par===focus?1:0; na[i]+=(tg-na[i])*Math.min(1,dt*5); }
    ctx.lineWidth=1;
    for(const [a,b,ty] of edges){ if(ty==="x") continue; const A=P[a], B=P[b], d=(depth(A.z)+depth(B.z))/2;
      const al=ty==="hub"?.05+.16*d:.03*d+(.12+.55*d)*na[b]; if(al<.012) continue;
      const mx2=(A.x+B.x)/2, my2=(A.y+B.y)/2, ox=mx2-W/2, oy=my2-H/2, k=.12;
      ctx.strokeStyle=`rgba(${ink},${al})`; ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.quadraticCurveTo(mx2+ox*k,my2+oy*k,B.x,B.y); ctx.stroke(); }
    const order=nodes.map((_,i)=>i).sort((i,j)=>P[i].z-P[j].z), labels=[];
    for(const i of order){ const nd=nodes[i], p=P[i], d=depth(p.z), on=nd.hub&&i===focus;
      const al=nd.hub?(on?1:.3+.5*d):.07+.18*d+.65*na[i], r=(nd.hub?5.5:1.8+na[i])*p.s;
      ctx.fillStyle=`rgba(${ink},${al})`; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,7); ctx.fill();
      if(nd.hub){ ctx.strokeStyle=`rgba(${ink},${al*.35})`; ctx.beginPath(); ctx.arc(p.x,p.y,r+5,0,7); ctx.stroke(); }
      const la=nd.hub?(on?1:.3+.6*d):na[i]*(.45+.55*d);
      if(la>.06) labels.push({i,nd,p,d,la,r,pri:nd.hub?(on?3:2):1,font:nd.hub?`600 ${Math.round((on?15:13.5)*p.s)}px "TikTok Sans",system-ui,sans-serif`:`${Math.round(13*p.s)}px "TikTok Sans",system-ui,sans-serif`});
    }
    // labels: focus group first, then the other groups, then the focus group's skills, nearest first; skip any that would overlap
    labels.sort((a,b)=>(b.pri-a.pri)||(b.d-a.d));
    const placed=[]; hubBox={}; ctx.textAlign="center"; ctx.textBaseline="top";
    for(const L of labels){ ctx.font=L.font; const w=ctx.measureText(L.nd.n).width, h=parseInt(L.font.match(/(\d+)px/)[1],10);
      const x=clamp(L.p.x,w/2+4,W-w/2-4), y=L.p.y+L.r+(L.nd.hub?8:5), box=[x-w/2-4,y-3,x+w/2+4,y+h+3];
      if(placed.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1])) continue;
      placed.push(box); if(L.nd.hub) hubBox[L.i]=box; ctx.fillStyle=`rgba(${ink},${L.la})`; ctx.fillText(L.nd.n,x,y); }
  }
  // a tap on a group (its dot or its name) spins it to the front
  function tapAt(x,y){ let best=-1, bd=44;
    for(const i of HUB_IDS){ const p=P[i]; if(!p) continue; const b=hubBox[i], inBox=b&&x>=b[0]-6&&x<=b[2]+6&&y>=b[1]-6&&y<=b[3]+6, dd=Math.hypot(p.x-x,p.y-y);
      if(inBox){ best=i; break; } if(dd<bd&&p.z>-.3){ bd=dd; best=i; } }
    if(best<0) return; sel=best; haptic("light");
    const q=nodes[best].p; let tg=-Math.atan2(q[0],q[2]); tg+=2*Math.PI*Math.round((ay-tg)/(2*Math.PI)); spin=tg;
    if(reduce){ ay=tay=tg; spin=null; draw(0); } else start(); }
  function draw(t){
    const dark=isDark(), ink=dark?"250,250,250":"10,10,10";
    if(small){ drawPhone(t,ink); return; }
    ctx.clearRect(0,0,W,H);
    for(const st of stars){ const x=((st.x*W-ay*12*st.z)%W+W)%W; ctx.fillStyle=`rgba(${ink},${.12+.25*st.z})`; ctx.beginPath(); ctx.arc(x,st.y*H,st.r,0,7); ctx.fill(); }
    project();
    const lit=new Set(); if(hover>-1){ lit.add(hover); edges.forEach(([a,b])=>{ if(a===hover) lit.add(b); if(b===hover) lit.add(a); }); }
    ctx.lineWidth=1;
    for(const [a,b] of edges){ const A=P[a], B=P[b], d=(depth(A.z)+depth(B.z))/2, on=hover>-1&&(a===hover||b===hover);
      const al=hover>-1?(on?.85:.05):(.06+.32*d);
      // bow each line outward a little so it follows the globe
      const mx2=(A.x+B.x)/2, my2=(A.y+B.y)/2, ox=mx2-W/2, oy=my2-H/2, k=.12;
      ctx.strokeStyle=`rgba(${ink},${al})`; ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.quadraticCurveTo(mx2+ox*k,my2+oy*k,B.x,B.y); ctx.stroke(); }
    const order=nodes.map((_,i)=>i).sort((i,j)=>P[i].z-P[j].z);
    for(const i of order){ const nd=nodes[i], p=P[i], d=depth(p.z), dim=hover>-1&&!lit.has(i);
      const al=dim?.12:(.25+.75*d), r=(nd.hub?5.5:3)*p.s;
      ctx.fillStyle=`rgba(${ink},${al})`; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,7); ctx.fill();
      if(nd.hub){ ctx.strokeStyle=`rgba(${ink},${al*.35})`; ctx.beginPath(); ctx.arc(p.x,p.y,r+5,0,7); ctx.stroke(); }
      const la=dim?.1:(nd.hub?.35+.65*d:(small&&d<.55?0:.12+.7*d*d));
      if(la>.06){ ctx.fillStyle=`rgba(${ink},${la})`; ctx.font=nd.hub?`600 ${Math.round(15*p.s*fs)}px "TikTok Sans",system-ui,sans-serif`:`${Math.round(12*p.s*fs)}px "TikTok Sans",system-ui,sans-serif`;
        ctx.textAlign="center"; ctx.textBaseline="top"; const tw=ctx.measureText(nd.n).width/2+4; ctx.fillText(nd.n,clamp(p.x,tw,W-tw),p.y+r+(nd.hub?8:5)); }
    }
  }
  function pick(){ let best=-1,bd=18; P.forEach((p,i)=>{ const d=Math.hypot(p.x-mx,p.y-my); if(d<bd&&p.z>-.2){ bd=d; best=i; } }); return best; }
  function frame(t){
    raf=0; if(!vis||current!=="home"||document.hidden) return;
    raf=requestAnimationFrame(frame);
    const dt=Math.min(.05,last?(t-last)/1000:.016); last=t;
    if(drag){
      // while held, the globe follows the pointer through a short ease so it never jumps
      const k=1-Math.pow(.0005,dt); ay+=(tay-ay)*k; ax+=(tax-ax)*k;
    } else if(spin!==null){
      // a tapped group turning to face you; then the steady turn carries on from there
      const k=1-Math.pow(.02,dt); ay+=(spin-ay)*k; ax+=(TILT0-ax)*Math.min(1,dt*2); vy=W0; vx=0; tay=ay; tax=ax;
      if(Math.abs(spin-ay)<.003){ spin=null; sel=-1; }
    } else {
      // after letting go: a gentle glide that blends back into the steady turn
      vy+=(W0-vy)*Math.min(1,dt*1.1); vx*=Math.pow(.05,dt);
      ay+=vy*dt; ax=clamp(ax+vx*dt,-1,.6); ax+=(TILT0-ax)*Math.min(1,dt*.8);
      tay=ay; tax=ax;
    }
    const h=pick(); if(h!==hover){ hover=h; cv.style.cursor=h>-1?"pointer":""; }
    draw(t);
  }
  const start=()=>{ if(!raf&&!reduce){ last=0; raf=requestAnimationFrame(frame); } };
  let press=null;
  wrap.addEventListener("pointerdown",e=>{ if(e.button>0) return; e.preventDefault(); drag={x:e.clientX,y:e.clientY,t:performance.now(),vx:0,vy:0}; press={x:e.clientX,y:e.clientY,t:performance.now()}; tay=ay; tax=ax; wrap.classList.add("drag"); try{ wrap.setPointerCapture(e.pointerId); }catch(_){} start(); });
  wrap.addEventListener("pointerup",e=>{ const p=press; press=null; if(!small||!p) return;
    if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<10&&performance.now()-p.t<450){ const r=cv.getBoundingClientRect(); tapAt(e.clientX-r.left,e.clientY-r.top); } });
  wrap.addEventListener("pointermove",e=>{ const r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top;
    if(!drag) return; const now=performance.now(), dt=Math.max(16,now-drag.t)/1000, dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(spin!==null&&Math.hypot(e.clientX-(press?.x??e.clientX),e.clientY-(press?.y??e.clientY))>10){ spin=null; sel=-1; }
    // drag right → the front of the globe moves right; drag down → the front tips down
    tay+=dx*SENS; tax=clamp(tax-dy*SENS*.8,-1,.6);
    // smoothed release speed, so a quick flick doesn't send it spinning
    drag.vy=drag.vy*.7+(dx*SENS/dt)*.3; drag.vx=drag.vx*.7+(-dy*SENS*.8/dt)*.3;
    drag.x=e.clientX; drag.y=e.clientY; drag.t=now;
    if(reduce){ ay=tay; ax=tax; draw(0); } });
  const end=()=>{ if(!drag) return; const idle=performance.now()-drag.t>90; vy=idle?0:clamp(drag.vy,-.9,.9); vx=idle?0:clamp(drag.vx,-.5,.5); drag=null; wrap.classList.remove("drag"); };
  wrap.addEventListener("pointerup",end); wrap.addEventListener("pointercancel",end);
  wrap.addEventListener("pointerleave",()=>{ mx=my=-1e4; });
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; if(vis){ if(!W) size(); start(); } }).observe(wrap);
  addEventListener("resize",()=>{ size(); if(reduce) draw(0); });
  addEventListener("hashchange",()=>setTimeout(()=>{ if(current==="home"){ size(); start(); } },300));
  size(); if(reduce){ project(); draw(0); }
})();
