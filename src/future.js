
/* =====================================================================================
   FUTURE: reserved sections, section numbering, the app window and preview mode.
   Everything here is ready for content that does not exist yet. Read AGENTS.md first.
   ===================================================================================== */

/* ---------- Reserved sections: each one shows itself once its list has entries ---------- */
(function(){
  const slot=k=>$(`.slot[data-slot="${k}"]`);
  // fill(k, items, render): render the list into the slot, show it if it has items.
  // In preview mode an empty slot is shown as a dashed outline saying where its data lives.
  const fill=(k,items,render,where)=>{ const el=slot(k); if(!el) return;
    if(items.length){ render(items); el.hidden=false; return; }
    if(PREVIEW){ el.hidden=false; el.classList.add("slot-empty"); el.querySelector(".sec")?.insertAdjacentHTML("beforeend",`<p class="slot-note">Reserved section. Add entries to <code>${esc(where)}</code> in src/core.js and it appears here.</p>`); } };
  fill("kind",KIND_WORDS,list=>{ $("#kindWords").innerHTML=list.map(k=>`<figure class="kwc rv"><blockquote>“${esc(k.q)}”</blockquote><figcaption><span class="kav" aria-hidden="true">${esc((k.n||"?").split(/\s+/).map(w=>w[0]).slice(0,2).join(""))}</span><span><b>${esc(k.n)}</b><small>${esc(k.r||"")}</small></span>${k.url?`<a class="lk" href="${esc(k.url)}" target="_blank" rel="noopener">Source${svg("ne")}</a>`:""}</figcaption></figure>`).join(""); },"KIND_WORDS");
  fill("now",NOW,list=>{ $("#nowList").innerHTML=list.map(n=>`<li class="rv"><b>${esc(n.t)}</b><span>${esc(n.d||"")}</span></li>`).join(""); if(NOW_UPDATED) $("#nowUp").textContent=`Updated ${NOW_UPDATED}`; },"NOW");
  fill("honours",HONOURS.filter(h=>!/xyz/i.test(h.res||"")),list=>{ $("#honours").innerHTML=list.map(h=>`<div class="rowi rv"><b>${esc(h.t)}</b><span class="co">${esc(h.org)}</span><span>${esc(h.res)}</span><span class="y">${esc(h.y)}</span></div>`).join(""); },"HONOURS");
  fill("featured",FEATURED,list=>{ $("#featured").innerHTML=list.map(f=>{ const inner=`<b>${esc(f.t)}</b><span class="co">${esc(f.org)}</span><span>${esc(f.kind||"")}</span><span class="y">${esc(f.y||"")}</span>`; return f.url?`<a class="rowi rv" href="${esc(f.url)}" target="_blank" rel="noopener">${inner}</a>`:`<div class="rowi rv">${inner}</div>`; }).join(""); },"FEATURED");
  hydrateIcons();
  if(typeof rvIO!=="undefined") $$(".slot .rv").forEach(el=>rvIO.observe(el));
})();

/* ---------- Section numbers: every visible "01, 02, ..." kicker is renumbered in page order,
   so adding or removing a section never needs manual renumbering. A kicker opts in by having
   a two-digit number in its <b>. ---------- */
(function(){
  $$(".page").forEach(pg=>{ let n=0;
    $$(".kick b",pg).forEach(b=>{ if(!/^\d\d$/.test(b.textContent.trim())) return; if(b.closest(".slot[hidden]")) return; n++; b.textContent=String(n).padStart(2,"0"); }); });
})();

/* ---------- App window: full-screen tools opened from experiment cards ----------
   Register a tool as APPS.<id> = {title, mount(body, tools, close)}. mount builds the tool
   inside `body` (the full-size area) and may put buttons in `tools` (the top bar). It can
   return a cleanup function, called when the window closes. A card opens it with a button
   carrying data-app="<id>". Until APPS.<id> exists, the window shows "Coming soon". */
const APPS={};
(function(){
  const dlg=$("#appShell"); if(!dlg) return;
  const body=$("#appBody"), tools=$("#appTools"), title=$("#appTitle"); let cleanup=null, from=null;
  function openApp(id,src){ const a=APPS[id], e=EXPS[id]||{}; from=src||null;
    title.textContent=a?.title||e.t||"App"; tools.innerHTML=""; body.innerHTML="";
    if(a&&a.mount){ try{ cleanup=a.mount(body,tools,closeApp)||null; }catch(err){ console.error(err); body.innerHTML=`<p class="app-soon">Something went wrong opening this.</p>`; } }
    else body.innerHTML=`<div class="app-soon"><b>${esc(e.t||"This tool")}</b><p>Coming soon.</p></div>`;
    dlg.showModal(); window.cursorTop?.(); document.documentElement.classList.add("app-open"); haptic("light"); }
  function closeApp(){ if(!dlg.open) return; try{ cleanup&&cleanup(); }catch(e){} cleanup=null; dlg.close(); }
  dlg.addEventListener("close",()=>{ document.documentElement.classList.remove("app-open"); body.innerHTML=""; from&&from.focus(); });
  $("#appClose").addEventListener("click",closeApp);
  document.addEventListener("click",e=>{ const b=e.target.closest("[data-app]"); if(!b) return; e.preventDefault(); openApp(b.dataset.app,b); });
  window.openApp=openApp; window.closeApp=closeApp;
})();

/* ---------- Preview badge ---------- */
if(PREVIEW){ const b=$("#pvBadge"); if(b) b.hidden=false; }
