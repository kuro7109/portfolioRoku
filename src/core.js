<script>
"use strict";
const EMAIL="rohitkumawat7109@gmail.com";
const GMAIL="https://mail.google.com/mail/?view=cm&fs=1&to="+EMAIL, LINKEDIN="https://www.linkedin.com/in/rohitkumawat7109/", GITHUB="https://github.com/kuro7109";
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(pointer:fine)").matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- Icons (lucide-style strokes) ---------- */
const IC={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
 work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
 lab:'<path d="M9 3h6"/><path d="M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
 pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 video:'<path d="m22 8-6 4 6 4V8z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
 phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
 msg:'<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 1 1 21 11.5z"/>',
 coffee:'<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
 ne:'<path d="M7 17 17 7M7 7h10v10"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M2 14h2M20 14h2"/>',
 chat:'<path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.5-4.3A7.5 7.5 0 1 1 20 11.5z"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>',
 rows:'<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 deck:'<rect x="5" y="9" width="14" height="12" rx="2"/><path d="M7 6h10M9 3h6"/>',
 all:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>',
 mobile:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 cursor:'<path d="m4 4 7 17 2.5-7.5L21 11z"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 brush:'<path d="M9.5 14.5 3 21"/><path d="M14 4 20 10l-7.5 7.5-6-6z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 li:'<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3zm7 0h3.8v1.6h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.35h-4v-4.74c0-1.13-.02-2.59-1.58-2.59-1.58 0-1.82 1.23-1.82 2.5v4.83H10z"/>',
 gh:'<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>',
 xl:'<path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/>'
};
const FILLED=new Set(["li","gh","xl"]);
const svg=n=>FILLED.has(n)?`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${IC[n]}</svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
function hydrateIcons(rootEl=document){ $$("i[data-ic]",rootEl).forEach(i=>{ const s=document.createElement("span"); s.innerHTML=svg(i.dataset.ic); const el=s.firstChild; i.className && el.setAttribute("class",i.className); i.getAttribute("style") && el.setAttribute("style",i.getAttribute("style")); i.replaceWith(el); }); }

/* ---------- Content ---------- */
/* ---------- Drafts ----------
   Work in progress stays in the code but off the live site.
   To publish a page, take it out of DRAFT_PAGES. To publish a project or an artwork, delete its draft:true. */
const DRAFT_PAGES=["resume"]; /* Resume page kept for later; the CV lives as buttons at the top of About */
/* Preview mode: open the site with ?preview to see every draft (pages, projects, artworks,
   posts, experiments) plus outlines of the empty reserved sections. ?preview=off turns it off.
   It is remembered in this browser only, so visitors never see drafts. */
const PREVIEW=(()=>{ let q=null; try{ q=new URLSearchParams(location.search).get("preview"); }catch(e){}
  try{ if(q!==null) q==="off"?localStorage.removeItem("rk-preview"):localStorage.setItem("rk-preview","1"); return !!localStorage.getItem("rk-preview"); }catch(e){ return q!==null&&q!=="off"; } })();
const live=x=>PREVIEW||!x.draft;
if(PREVIEW) DRAFT_PAGES.length=0;
const PROJECTS=[
 {id:"gutly",cs:{dir:"case-studies/gutly",w:1440,h:Array(16).fill(810),deck:true},live:"https://gutlybyrohitkumawat.vercel.app",n:"Gutly",type:"Product Design / Interaction Design",f:["product","uiux"],yr:"2026",client:"Self-initiated",c:["#34d399","#a7f3d0","#0f2e22"],d:"An AI app that lets people log meals and digestive symptoms to surface gut-health patterns and personal insights. The work focused on user journeys and taking the friction out of food logging."},
 {id:"inlens",cs:{dir:"case-studies/inlens",w:1440,h:Array(17).fill(810),deck:true},live:"https://inlensbyrohitkumawat-tan.vercel.app/#welcome",n:"InLens",type:"AI Product / Product Design",f:["product","uiux"],yr:"2026",client:"Self-initiated",c:["#3b82f6","#93c5fd","#0b1630"],d:"An AI agent that turns raw user-interview transcripts into clustered insights, a crisp summary and an inbox-ready brief. Filter the noise, amplify user truth. Built with n8n, OpenAI GPT, Whisper and the Outlook API."},
 {id:"finn",cs:{dir:"case-studies/finn",w:1440,h:Array(10).fill(810),deck:true},live:"https://enamholdingsbyroku.vercel.app/#brief",n:"FINN",type:"AI Product / Product Design",role:"Product thinking, product design, AI engineering",f:["product","uiux"],yr:"2026",client:"ENAM Holdings · AI Engineer Build Challenge",c:["#10b981","#60a5fa","#0b1320"],d:"A mobile-first investing agent for an Indian equity portfolio. It pushes what changed and why it matters through a ranked morning brief, tunable alerts and holdings, and pulls research on any NSE company from primary sources, including a promised-vs-delivered check of earnings-call guidance."},
 {id:"socius",cs:{dir:"case-studies/socius",w:1440,h:Array(30).fill(810),deck:true},live:"https://socius-ecru.vercel.app/#land",n:"Socius",type:"Product Design / Product Management",role:"Product design, product thinking, product management, product development",f:["product","uiux"],yr:"2026",client:"Self-initiated",c:["#f43f5e","#c084fc","#1c0f1f"],d:"Your AI listens. Your people should too. A social game, guided by Milo the golden retriever, that turns your 2040 AI agent into a bridge back to real people, from a heavy week to a real-life meetup."},
 {id:"alba",live:"https://albaandnotte.vercel.app",cs:{dir:"case-studies/alba-notte",w:1400,h:[1512,1512,1512,1512,1512,1508]},n:"Alba & Notte",type:"Branding / UI & UX Design",f:["brand","uiux"],yr:"2025",client:"Design Club IITD",c:["#fbbf24","#6d5bd0","#1a1530"],d:"A café by day and a bar by night on Spinola Bay, Malta, mixing Mediterranean culture with Indian influences. Custom type and time-based storytelling serve locals and travellers alike."},
 {id:"workbench",cs:{dir:"case-studies/workbench",w:1920,h:Array(12).fill(1080),deck:true},live:"https://roku7109.vercel.app/#login",n:"HiLabs Case Workbench",type:"Product Management / UX Design",f:["product","uiux"],yr:"2026",client:"HiLabs",c:["#f59e0b","#60a5fa","#0f172a"],d:"A case management workbench MVP for HiLabs: one place for care teams to triage, track and close patient cases, backed by a slide deck and a five-patient synthetic data annex."},
 {id:"genme",cs:{dir:"case-studies/genme",w:1440,h:Array(14).fill(810),deck:true},n:"Genme",type:"Corporate Branding / Web Design",f:["brand","web"],yr:"2025",client:"Genme",c:["#6366f1","#a5b4fc","#141a3d"],d:"Brand identity for Genme, a Gurgaon-based B2B pharma supply-chain company: a modern, scalable logo that refines typography, symbol forms and a minimal structure into a mark that adapts everywhere it appears."},
 {id:"tickai",cs:{dir:"case-studies/tickai",w:1440,h:Array(11).fill(810),deck:true},n:"TickAI",type:"Logo Design / Brand Strategy",f:["brand","web","uiux"],yr:"2025",client:"Krishna Goel",c:["#adfa1d","#22d3ee","#0d1f12"],d:"Branding and website for TickAI, an AI platform that grades student work and writes personalised feedback for teachers: a scalable logo and clear layouts that keep the brand consistent and trustworthy across every touchpoint."},
 {id:"spotify",draft:true,n:"Spotify Redesign",type:"Brand Strategy / UI & UX Design",f:["uiux"],yr:"2024",client:"Self-initiated",c:["#1ed760","#f59e0b","#0b1a10"],d:"A self-initiated Spotify concept with bold colour, motion and interactive pieces that make music discovery more playful, personal and immersive."},
 {id:"specter",draft:true,n:"Specter",type:"Brand Strategy / UI & UX Design",f:["brand","uiux"],yr:"2025",client:"Design Club IITD",c:["#a78bfa","#f472b6","#1b1030"],d:"A concept cognitive platform that uses AI and a neural interface to help people revisit memories and explore possible futures through personal, multisensory experiences."},
];
for(let i=PROJECTS.length-1;i>=0;i--) if(!live(PROJECTS[i])) PROJECTS.splice(i,1);
DRAFT_PAGES.forEach(p=>document.querySelector(`#nav .ni[data-p="${p}"]`)?.remove());
/* Arts page. Drop images into arts/ and list them here, e.g.
   {src:"arts/art-01.jpg",w:1600,h:2240,t:"Untitled",m:"Acrylic on canvas",yr:"2024"}
   While this list is empty the page shows placeholder tiles. */
const ARTS=[
 {src:"arts/messi.jpg",w:1086,h:1448,t:"Messi"},
 {src:"arts/batman.jpg",w:1131,h:1600,t:"Batman"},
 {src:"arts/hanuman.jpg",w:1086,h:1448,t:"Hanuman"},
 {src:"arts/gods-plan.jpg",w:1055,h:1491,t:"God's Plan!"},
 {src:"arts/chaplin.jpg",w:1055,h:1491,t:"Charlie Chaplin"},
 {src:"arts/jab-we-met.jpg",w:1055,h:1491,t:"Jab We Met",draft:true},
 {src:"arts/himym.jpg",w:1086,h:1448,t:"HIMYM",draft:true},
 {src:"arts/virat.jpg",w:1086,h:1448,t:"Virat"},
 {src:"arts/tangled.jpg",w:1086,h:1448,t:"Tangled Thoughts"},
 {src:"arts/dune.jpg",w:1086,h:1448,t:"Moonrise on the Dunes"},
 {src:"arts/spider.jpg",w:1086,h:1448,t:"Spider-Man"},
 {src:"arts/trishul.jpg",w:1055,h:1491,t:"Trishul"}
];
for(let i=ARTS.length-1;i>=0;i--) if(!live(ARTS[i])) ARTS.splice(i,1);
/* Arts collections. Add pieces to a collection's items in the same {src,w,h,t} shape. */
const DIGITAL=[
 {src:"digital/collection.jpg",w:1600,h:900,t:"The Collection"},
 {src:"digital/flamenco-deck.jpg",w:1600,h:900,t:"Flamenco Deck"},
 {src:"digital/iit-delhi.jpg",w:1600,h:900,t:"IIT Delhi 25",pos:"44% 50%"},
 {src:"digital/dune.jpg",w:1600,h:900,t:"Dune at Night",pos:"44% 45%"},
 {src:"digital/flamenco.jpg",w:1600,h:900,t:"Flamenco",pos:"64% 50%"},
 {src:"digital/curiosity-blooms.jpg",w:1086,h:1448,t:"Curiosity Blooms"},
 {src:"digital/lines-curves-chaos.jpg",w:1086,h:1448,t:"Lines, Curves and Chaos"}
];
const CARICATURES=[
 {src:"caricatures/caricature-03.jpg",w:1086,h:1448,t:"Harshal Gupta"},
 {src:"caricatures/caricature-01.jpg",w:1600,h:777,t:"Aditi and Pritam",pos:"50% 40%"},
 {src:"caricatures/caricature-02.jpg",w:1086,h:1448,t:"Aadit Malik"},
 {src:"caricatures/caricature-05.jpg",w:1448,h:1086,t:"Vishwas Singh"},
 {src:"caricatures/caricature-04.jpg",w:1084,h:1451,t:"Saksham Bhardwaj"},
 {src:"caricatures/caricature-07.jpg",w:1089,h:1444,t:"Rohit Sharma"},
 {src:"caricatures/caricature-08.jpg",w:1122,h:1402,t:"Lionel Messi"},
 {src:"caricatures/caricature-06.jpg",w:1448,h:1086,t:"Saanidhya Singh"}
];
/* Photostories: folders inside a collection. Each has its own fly-through at #arts/<k>,
   reached from the top and the end of its parent collection. Add more to a set's stories:[]. */
const STORY_STRINGS={k:"back-to-the-strings",t:"Back to the Strings",d:"A photostory in ten frames: a musician lost to the desk job, and the day he picks the guitar back up.",peek:["The Dream","Walking Out","Home Again"],items:[
  {src:"lens/back-to-the-strings/frame-01.jpg",w:1800,h:1013,t:"The Dream",cap:"The stage he always wanted."},
  {src:"lens/back-to-the-strings/frame-02.jpg",w:1800,h:1013,t:"First Audience",cap:"Playing for friends, before life got busy."},
  {src:"lens/back-to-the-strings/frame-03.jpg",w:1800,h:1013,t:"Burnout",cap:"The desk job took over."},
  {src:"lens/back-to-the-strings/frame-04.jpg",w:1800,h:1013,t:"Breaking Point",cap:"Something had to give."},
  {src:"lens/back-to-the-strings/frame-05.jpg",w:1800,h:1013,t:"A Reminder",cap:"An old photo on the cubicle wall."},
  {src:"lens/back-to-the-strings/frame-06.jpg",w:1800,h:1013,t:"Taking It Down",cap:"The guitar comes off the shelf."},
  {src:"lens/back-to-the-strings/frame-07.jpg",w:1800,h:1013,t:"Walking Out",cap:"Out of the office, into the light."},
  {src:"lens/back-to-the-strings/frame-08.jpg",w:1800,h:1013,t:"Finding the Note",cap:"Golden hour, and the music comes back."},
  {src:"lens/back-to-the-strings/frame-09.jpg",w:1800,h:1013,t:"Being Heard",cap:"Friends gather round again."},
  {src:"lens/back-to-the-strings/frame-10.jpg",w:1800,h:1013,t:"Home Again",cap:"Back where he belongs."}
]};
const LENS=[
 {src:"lens/prayer.jpg",w:1600,h:901,t:"Prayer"},
 {src:"lens/climb.jpg",w:1600,h:1101,t:"First Climb",pos:"92% 60%"},
 {src:"lens/bell.jpg",w:976,h:1600,t:"The Bell"},
 {src:"lens/cat.jpg",w:1280,h:1600,t:"Green Eyes"},
 {src:"lens/chai-steam.jpg",w:1196,h:1600,t:"Steam"},
 {src:"lens/chai-stall.jpg",w:1600,h:953,t:"Night Shift"},
 {src:"lens/platform.jpg",w:1600,h:903,t:"Platform 9"},
 {src:"lens/cart.jpg",w:900,h:1600,t:"On the Line"},
 {src:"lens/mural.jpg",w:1600,h:900,t:"Walking with Sanchi"},
 {src:"lens/tiranga.jpg",w:1280,h:1600,t:"Tiranga"},
 {src:"lens/bookstall.jpg",w:1196,h:1600,t:"Bookstall"},
 {src:"lens/sip.jpg",w:1080,h:1350,t:"First Sip"},
 {src:"lens/dhaba.jpg",w:971,h:1294,t:"The Counter"},
 {src:"lens/station-meal.jpg",w:1600,h:1066,t:"Dinner at the Station"},
 {src:"lens/rain.jpg",w:898,h:1600,t:"Red Lights, Wet Roads"},
 {src:"lens/golden.jpg",w:1280,h:1600,t:"Golden Hour"},
 {src:"lens/horns.jpg",w:1080,h:1350,t:"The Horn Seller"},
 {src:"lens/wave.jpg",w:1600,h:901,t:"The Wave"},
 {src:"lens/clay.jpg",w:900,h:1600,t:"The Idol Maker"},
 {src:"lens/creatine-1.jpg",w:1149,h:1450,t:"Still Life I"},
 {src:"lens/creatine-2.jpg",w:1154,h:1450,t:"Still Life II"},
 {src:"lens/auto.jpg",w:1280,h:1600,t:"After the Rain"}
];
const ART_SETS=[
 {k:"sketchbook",t:"Sketchbook",items:ARTS,peek:["Messi","Hanuman","Batman"]},
 {k:"digital",t:"Digital Canvas",items:DIGITAL,peek:["Flamenco","IIT Delhi 25","Dune at Night"]},
 {k:"lens",t:"Through the Lens",items:LENS,stories:[STORY_STRINGS],peek:["Prayer","First Climb","The Bell"]},
 {k:"caricatures",t:"Caricatures",items:CARICATURES}
];
const FILTERS=[["all","All","all"],["product","Product","mobile"],["uiux","UI & UX","cursor"],["brand","Branding","spark"],["web","Web","globe"]];
const JOURNEY=[
 {role:"Product Management Intern",focus:"Product & GTM Planning",co:"Evvolv.ai",loc:"New Delhi",y:"2026"},
 {role:"Panel Member",co:"Design Club IITD",loc:"New Delhi",y:"2026"},
 {role:"Product Design Intern",focus:"User Interface & User Experience",co:"Aspora",loc:"Bengaluru",y:"2025"},
 {role:"Vice President",co:"Design Club IITD",loc:"New Delhi",y:"2025"},
 {role:"Creative Core Team Member",co:"Rendezvous IITD",loc:"New Delhi",y:"2025"}
];
const HONOURS=[
 {t:"Quality Redesign",org:"IFQM",res:"Result xyz",y:"Sep '26"},
 {t:"ProdPro",org:"BML Munjal University",res:"Result xyz",y:"Sep '26"},
 {t:"Udaan 9.0",org:"IIM Kashipur",res:"Result xyz",y:"Jan '26"},
 {t:"ConsultSchool 4.0",org:"IIT Madras",res:"Result xyz",y:"Jan '26"}
];
/* ---------- Reserved sections ----------
   Each list below feeds a section that is already designed and placed on the site but stays
   hidden while its list is empty. Add entries and the section appears, numbered in order.
   Only real, attributed content: never invent quotes, results or press. See AGENTS.md. */
// About > "Now": what Rohit is working on at the moment. {t:"title", d:"one line"}
const NOW=[];
const NOW_UPDATED=""; // e.g. "Jan 2027", shown as "Updated Jan 2027"
// Home > "Kind words": real quotes from people Rohit worked with. {q:"quote", n:"Name", r:"Role, Company", url:"optional link to the source"}
const KIND_WORDS=[];
// About > "Featured & talks": press, podcasts, talks, workshops. {t:"title", org:"outlet or event", kind:"Talk|Article|Podcast|Workshop", y:"2027", url:"optional"}
const FEATURED=[];
// Home > "Writing": set to true to show the three newest blog posts on Home.
const HOME_WRITING=false;
// Work > "Process": how Rohit takes a product from brief to launch, in order. {t:"step name", d:"one or two lines"}
const PROCESS=[];
// Work > "In progress": projects being built now, before they get a case study. {t, d, y:"2027", url?}
const WIP=[];
// Experiments > "Lab notes": ideas being explored. {t, d, status:"Exploring|Building|Paused", y?}
const LAB=[];
// Arts > "Exhibitions": shows, prints, commissions. {t, org:"venue or client", kind:"Exhibition|Print|Commission", y, url?}
const SHOWS=[];
// Blogs > "Bookshelf": books that shaped his design thinking. {t:"title", a:"author", note:"why it matters", url?}
const BOOKS=[];
// Resume > "Certifications": courses and certificates. {t, org:"issuer", y, url?}
const CERTS=[];
// Book a call > "FAQ": questions people ask before a call. {q:"question", a:"answer"}
const FAQ=[];
// About > "Honours": competitions and awards. Uses HONOURS above; an entry shows once its res no longer contains "xyz".
const TOOLS=["Figma","Framer","Illustrator","Photoshop","Affinity","Canva","Claude","Notion","Supabase"];
const LOGOS={"Supabase": "<svg viewBox=\"0 0 256 263\" aria-hidden=\"true\"><defs><linearGradient id=\"SVGMPst3dYn\" x1=\"20.862%\" x2=\"63.426%\" y1=\"20.687%\" y2=\"44.071%\"><stop offset=\"0%\" stop-color=\"#249361\"/><stop offset=\"100%\" stop-color=\"#3ecf8e\"/></linearGradient><linearGradient id=\"SVGNaiFRdXR\" x1=\"1.991%\" x2=\"21.403%\" y1=\"-13.158%\" y2=\"34.708%\"><stop offset=\"0%\"/><stop offset=\"100%\" stop-opacity=\"0\"/></linearGradient></defs><path fill=\"url(#SVGMPst3dYn)\" d=\"M149.602 258.579c-6.718 8.46-20.338 3.824-20.5-6.977l-2.367-157.984h106.229c19.24 0 29.971 22.223 18.007 37.292z\"/><path fill=\"url(#SVGNaiFRdXR)\" fill-opacity=\".2\" d=\"M149.602 258.579c-6.718 8.46-20.338 3.824-20.5-6.977l-2.367-157.984h106.229c19.24 0 29.971 22.223 18.007 37.292z\"/><path fill=\"#3ecf8e\" d=\"M106.399 4.37c6.717-8.461 20.338-3.826 20.5 6.976l1.037 157.984H23.037c-19.241 0-29.973-22.223-18.008-37.292z\"/></svg>", "Figma": "<svg viewBox=\"0 0 256 384\" aria-hidden=\"true\"><path fill=\"#0acf83\" d=\"M64 384c35.328 0 64-28.672 64-64v-64H64c-35.328 0-64 28.672-64 64s28.672 64 64 64\"/><path fill=\"#a259ff\" d=\"M0 192c0-35.328 28.672-64 64-64h64v128H64c-35.328 0-64-28.672-64-64\"/><path fill=\"#f24e1e\" d=\"M0 64C0 28.672 28.672 0 64 0h64v128H64C28.672 128 0 99.328 0 64\"/><path fill=\"#ff7262\" d=\"M128 0h64c35.328 0 64 28.672 64 64s-28.672 64-64 64h-64z\"/><path fill=\"#1abcfe\" d=\"M256 192c0 35.328-28.672 64-64 64s-64-28.672-64-64s28.672-64 64-64s64 28.672 64 64\"/></svg>", "Framer": "<svg viewBox=\"0 0 256 384\" aria-hidden=\"true\"><path d=\"M0 0h256v128H128zm0 128h128l128 128H128v128L0 256z\"/></svg>", "Illustrator": "<svg viewBox=\"0 0 256 250\" aria-hidden=\"true\"><rect width=\"256\" height=\"249.6\" fill=\"#300\" rx=\"42.5\"/><path fill=\"#ff9a00\" d=\"M124.054 149.79h-39.67l-8.072 25.073a2.02 2.02 0 0 1-2.061 1.546H54.158q-1.718 0-1.202-1.89l34.347-98.918q.515-1.545 1.03-3.52c.45-2.292.68-4.62.687-6.955a1.063 1.063 0 0 1 1.202-1.203h27.306q1.2 0 1.374.86l38.983 109.908q.515 1.72-1.03 1.718h-22.326a1.59 1.59 0 0 1-1.717-1.202zm-33.488-21.638H117.7l-.387-1.277l-.621-2.022l-.443-1.42l-.707-2.236l-1.503-4.707l-1.322-4.173l-3.433-10.87a334 334 0 0 1-2.46-8.138l-.628-2.21l-.734-2.613l-1.12-4.05l-.21-.763h-.171a139 139 0 0 1-3.136 12.23l-2.548 8.196l-1.402 4.528l-1.415 4.584q-.383 1.242-.765 2.456l-.76 2.398l-.756 2.342l-.752 2.284l-.748 2.227q-.372 1.1-.743 2.17zm90.501-46.025a12.46 12.46 0 0 1-9.445-3.778a13.6 13.6 0 0 1-3.607-9.789a12.6 12.6 0 0 1 3.864-9.53a13.27 13.27 0 0 1 9.165-3.697l.366.004q6.183 0 9.704 3.692a13.26 13.26 0 0 1 3.52 9.531a13.4 13.4 0 0 1-3.692 9.79a13.18 13.18 0 0 1-9.508 3.79zm-11.85 92.564V92.603q-.001-1.546 1.374-1.546h21.124q1.373 0 1.374 1.546v82.088q0 1.72-1.374 1.718h-20.952q-1.464 0-1.541-1.542z\"/></svg>", "Photoshop": "<svg viewBox=\"0 0 256 250\" aria-hidden=\"true\"><rect width=\"256\" height=\"249.6\" fill=\"#001e36\" rx=\"42.5\"/><path fill=\"#31a8ff\" d=\"M57.644 175.035V65.297q0-1.201 1.031-1.202l1.087-.003l1.858-.02l2.582-.051l8.65-.183l9.275-.172q4.893-.085 9.702-.086q13.05 0 21.982 3.263a38.1 38.1 0 0 1 14.34 8.758a33.6 33.6 0 0 1 7.814 12.108a40.2 40.2 0 0 1 2.405 13.824q0 13.741-6.355 22.669a35.9 35.9 0 0 1-16.6 12.756l-.573.21c-6.973 2.601-14.695 3.541-23.164 3.6l-1.316.004l-1.953-.01l-.985-.014l-1.098-.026l-.662-.026l-.402-.021l-.989-.036l-1.209-.025l-1.82-.013l-.405-.001v34.263a1.366 1.366 0 0 1-1.546 1.546H58.847q-1.204.001-1.203-1.374M80.84 84.703v35.792q2.23.173 4.12.172h5.668a40.3 40.3 0 0 0 11.533-1.727l.746-.233a18.5 18.5 0 0 0 8.759-5.668q3.228-3.807 3.344-10.492l.005-.499c.09-3.322-.774-6.6-2.491-9.445a16 16 0 0 0-7.47-6.097a31.8 31.8 0 0 0-12.537-2.146l-2.178.006l-1.374.012l-1.311.017l-1.85.036l-1.35.038l-.701.026l-.937.044l-.798.049l-.455.036l-.393.038l-.173.02zm123.93 29.284a40.2 40.2 0 0 0-9.458-3.442l-.76-.164a54.3 54.3 0 0 0-11.009-1.363l-.926-.011a22.2 22.2 0 0 0-6.44.773a5.8 5.8 0 0 0-3.35 2.146a5.4 5.4 0 0 0-.858 2.92a4.56 4.56 0 0 0 1.03 2.747a11.7 11.7 0 0 0 3.235 2.637l.372.197a72 72 0 0 0 7.556 3.52a75 75 0 0 1 16.4 7.814a24.94 24.94 0 0 1 8.416 8.845a23.6 23.6 0 0 1 2.49 10.99a24.7 24.7 0 0 1-4.122 14.169a27.1 27.1 0 0 1-11.936 9.53q-7.556 3.32-18.557 3.432l-.762.004a70 70 0 0 1-13.556-1.188l-.956-.186a46.3 46.3 0 0 1-10.905-3.435a2.22 2.22 0 0 1-1.202-1.89v-18.718a1.01 1.01 0 0 1 .43-.945a.83.83 0 0 1 .944.086a45.9 45.9 0 0 0 13.223 5.238a54.5 54.5 0 0 0 12.537 1.632q6.009 0 8.844-1.546a4.86 4.86 0 0 0 2.834-4.465q0-2.23-2.576-4.293q-1.08-.864-3.097-1.88l-.643-.316l-.686-.323l-.36-.164l-.754-.334l-.393-.17l-.82-.344l-.427-.175l-.886-.355l-.46-.18l-.953-.367l-.997-.373a63 63 0 0 1-15.199-7.728a26.2 26.2 0 0 1-8.071-9.016a23.7 23.7 0 0 1-2.49-10.905a24.6 24.6 0 0 1 3.606-12.88c2.7-4.27 6.576-7.67 11.163-9.788q7.555-3.776 18.89-3.779a83.6 83.6 0 0 1 13.224.945a34.7 34.7 0 0 1 9.206 2.49c.473.136.854.485 1.03.945c.117.419.174.852.172 1.288v17.345c.025.41-.172.803-.515 1.03a1.66 1.66 0 0 1-1.478 0\"/></svg>", "Canva": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#00C4CC\" d=\"M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12s12-5.373 12-12S18.627 0 12 0M6.962 7.68c.754 0 1.337.549 1.405 1.2c.069.583-.171 1.097-.822 1.406c-.343.171-.48.172-.549.069c-.034-.069 0-.137.069-.206c.617-.514.617-.926.548-1.508c-.034-.378-.308-.618-.583-.618c-1.2 0-2.914 2.674-2.674 4.629c.103.754.549 1.646 1.509 1.646c.308 0 .65-.103.96-.24c.5-.264.799-.47 1.097-.8c-.073-.885.704-2.046 1.851-2.046c.515 0 .926.205.96.583c.068.514-.377.582-.514.582s-.378-.034-.378-.17c-.034-.138.309-.07.275-.378c-.035-.206-.24-.274-.446-.274c-.72 0-1.131.994-1.029 1.611c.035.275.172.549.447.549c.205 0 .514-.31.617-.755c.068-.308.343-.514.583-.514c.102 0 .17.034.205.171v.138c-.034.137-.137.548-.102.651c0 .069.034.171.17.171c.092 0 .436-.18.777-.459c.117-.59.253-1.298.253-1.357c.034-.24.137-.48.617-.48c.103 0 .171.034.205.171v.138l-.136.617c.445-.583 1.097-.994 1.508-.994c.172 0 .309.102.309.274c0 .103 0 .274-.069.446c-.137.377-.309.96-.412 1.474c0 .137.035.274.207.274s.685-.206 1.096-.754l.007-.004c-.002-.068-.007-.134-.007-.202c0-.411.035-.754.104-.994c.068-.274.411-.514.617-.514c.103 0 .205.069.205.171c0 .035 0 .103-.034.137c-.137.446-.24.857-.24 1.269c0 .24.034.582.102.788c0 .034.035.069.07.069c.068 0 .548-.445.89-1.028c-.308-.206-.48-.549-.48-.96c0-.72.446-1.097.858-1.097c.343 0 .617.24.617.72c0 .308-.103.65-.274.96h.102a.77.77 0 0 0 .584-.24a.3.3 0 0 1 .134-.117c.335-.425.83-.74 1.41-.74c.48 0 .924.205.959.582c.068.515-.378.618-.515.618l-.002-.002c-.138 0-.377-.035-.377-.172s.309-.068.274-.376c-.034-.206-.24-.275-.446-.275c-.686 0-1.13.891-1.028 1.611c.034.275.171.583.445.583c.206 0 .515-.308.652-.754c.068-.274.343-.514.583-.514c.103 0 .17.034.205.171c0 .069 0 .206-.137.652c-.17.308-.171.48-.137.617c.034.274.171.48.309.583c.034.034.068.102.068.102c0 .069-.034.138-.137.138c-.034 0-.068 0-.103-.035c-.514-.205-.72-.548-.789-.891c-.205.24-.445.377-.72.377c-.445 0-.89-.411-.96-.926a1.6 1.6 0 0 1 .075-.649c-.203.13-.422.203-.623.203h-.17c-.447.652-.927 1.098-1.27 1.303a.9.9 0 0 1-.377.104c-.068 0-.171-.035-.205-.104c-.095-.152-.156-.392-.193-.667c-.481.527-1.145.805-1.453.805c-.343 0-.548-.206-.582-.55v-.376c.102-.754.377-1.2.377-1.337a.074.074 0 0 0-.069-.07c-.24 0-1.028.824-1.166 1.373l-.103.445c-.068.309-.377.515-.582.515c-.103 0-.172-.035-.206-.172v-.137l.046-.233c-.435.31-.87.508-1.075.508c-.308 0-.48-.172-.514-.412c-.206.274-.445.412-.754.412c-.352 0-.696-.24-.862-.593c-.244.275-.523.553-.852.764c-.48.309-1.028.549-1.68.549c-.582 0-1.097-.309-1.371-.583c-.412-.377-.651-.96-.686-1.509c-.205-1.68.823-3.84 2.4-4.8c.378-.205.755-.343 1.132-.343m9.77 3.291c-.104 0-.172.172-.172.343c0 .274.137.583.309.755a1.7 1.7 0 0 0 .102-.583c0-.343-.137-.515-.24-.515z\"/></svg>", "Claude": "<svg viewBox=\"0 0 256 257\" aria-hidden=\"true\"><path fill=\"#d97757\" d=\"m50.228 170.321l50.357-28.257l.843-2.463l-.843-1.361h-2.462l-8.426-.518l-28.775-.778l-24.952-1.037l-24.175-1.296l-6.092-1.297L0 125.796l.583-3.759l5.12-3.434l7.324.648l16.202 1.101l24.304 1.685l17.629 1.037l26.118 2.722h4.148l.583-1.685l-1.426-1.037l-1.101-1.037l-25.147-17.045l-27.22-18.017l-14.258-10.37l-7.713-5.25l-3.888-4.925l-1.685-10.758l7-7.713l9.397.649l2.398.648l9.527 7.323l20.35 15.75L94.817 91.9l3.889 3.24l1.555-1.102l.195-.777l-1.75-2.917l-14.453-26.118l-15.425-26.572l-6.87-11.018l-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0l10.63 1.426l4.472 3.888l6.61 15.101l10.694 23.786l16.591 32.34l4.861 9.592l2.592 8.879l.973 2.722h1.685v-1.556l1.36-18.211l2.528-22.36l2.463-28.776l.843-8.1l4.018-9.722l7.971-5.25l6.222 2.981l5.12 7.324l-.713 4.73l-3.046 19.768l-5.962 30.98l-3.889 20.739h2.268l2.593-2.593l10.499-13.934l17.628-22.036l7.778-8.749l9.073-9.657l5.833-4.601h11.018l8.1 12.055l-3.628 12.443l-11.342 14.388l-9.398 12.184l-13.48 18.147l-8.426 14.518l.778 1.166l2.01-.194l30.46-6.481l16.462-2.982l19.637-3.37l8.88 4.148l.971 4.213l-3.5 8.62l-20.998 5.184l-24.628 4.926l-36.682 8.685l-.454.324l.519.648l16.526 1.555l7.065.389h17.304l32.21 2.398l8.426 5.574l5.055 6.805l-.843 5.184l-12.962 6.611l-17.498-4.148l-40.83-9.721l-14-3.5h-1.944v1.167l11.666 11.406l21.387 19.314l26.767 24.887l1.36 6.157l-3.434 4.86l-3.63-.518l-23.526-17.693l-9.073-7.972l-20.545-17.304h-1.36v1.814l4.73 6.935l25.017 37.59l1.296 11.536l-1.814 3.76l-6.481 2.268l-7.13-1.297l-14.647-20.544l-15.1-23.138l-12.185-20.739l-1.49.843l-7.194 77.448l-3.37 3.953l-7.778 2.981l-6.48-4.925l-3.436-7.972l3.435-15.749l4.148-20.544l3.37-16.333l3.046-20.285l1.815-6.74l-.13-.454l-1.49.194l-15.295 20.999l-23.267 31.433l-18.406 19.702l-4.407 1.75l-7.648-3.954l.713-7.064l4.277-6.286l25.47-32.405l15.36-20.092l9.917-11.6l-.065-1.686h-.583L44.07 198.125l-12.055 1.555l-5.185-4.86l.648-7.972l2.463-2.593l20.35-13.999z\"/></svg>", "Notion": "<svg viewBox=\"0 0 256 268\" aria-hidden=\"true\"><path fill=\"#fff\" d=\"M16.092 11.538L164.09.608c18.179-1.56 22.85-.508 34.28 7.801l47.243 33.282C253.406 47.414 256 48.975 256 55.207v182.527c0 11.439-4.155 18.205-18.696 19.24L65.44 267.378c-10.913.517-16.11-1.043-21.825-8.327L8.826 213.814C2.586 205.487 0 199.254 0 191.97V29.726c0-9.352 4.155-17.153 16.092-18.188\"/><path d=\"M164.09.608L16.092 11.538C4.155 12.573 0 20.374 0 29.726v162.245c0 7.284 2.585 13.516 8.826 21.843l34.789 45.237c5.715 7.284 10.912 8.844 21.825 8.327l171.864-10.404c14.532-1.035 18.696-7.801 18.696-19.24V55.207c0-5.911-2.336-7.614-9.21-12.66l-1.185-.856L198.37 8.409C186.94.1 182.27-.952 164.09.608M69.327 52.22c-14.033.945-17.216 1.159-25.186-5.323L23.876 30.778c-2.06-2.086-1.026-4.69 4.163-5.207l142.274-10.395c11.947-1.043 18.17 3.12 22.842 6.758l24.401 17.68c1.043.525 3.638 3.637.517 3.637L71.146 52.095zm-16.36 183.954V81.222c0-6.767 2.077-9.887 8.3-10.413L230.02 60.93c5.724-.517 8.31 3.12 8.31 9.879v153.917c0 6.767-1.044 12.49-10.387 13.008l-161.487 9.361c-9.343.517-13.489-2.594-13.489-10.921M212.377 89.53c1.034 4.681 0 9.362-4.681 9.897l-7.783 1.542v114.404c-6.758 3.637-12.981 5.715-18.18 5.715c-8.308 0-10.386-2.604-16.609-10.396l-50.898-80.079v77.476l16.1 3.646s0 9.362-12.989 9.362l-35.814 2.077c-1.043-2.086 0-7.284 3.63-8.318l9.351-2.595V109.823l-12.98-1.052c-1.044-4.68 1.55-11.439 8.826-11.965l38.426-2.585l52.958 81.113v-71.76l-13.498-1.552c-1.043-5.733 3.111-9.896 8.3-10.404z\"/></svg>", "Affinity": "<svg viewBox=\"0 0 96 96\" aria-hidden=\"true\"><image href=\"data:image/png;base64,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\" width=\"96\" height=\"96\"/></svg>"};
const SKILLS=[["Product design","Apps, flows, interaction"],["Product management","Roadmaps, GTM planning"],["Branding","Identity, logos, strategy"],["UI & UX","Interfaces, research, prototypes"],["Web design","Framer sites, landing pages"],["Illustration","Caricature, digital art"],["AI & ML","Deep learning, NLP, predictive models"]];
const MARQ=[["Evvolv.ai","Ev"],["Aspora","As"],["IIT Delhi","IITD"],["Design Club","DC"],["GenMe","GM"],["TickAI","Ti"],["Rendezvous","Rv"]];
const ROLES=[["Product","Designer"],["Product","Manager"],["UI & UX","Designer"],["Brand","Designer"]];
const HIGHLIGHTS=[
 {h:"Hi, I'm Rohit",p:"Product designer by craft, product manager by habit. I make the kind of design you barely notice, because it just works.",c:[]},
 {h:"I design and ship products",p:"AI tools, apps and brand identities, taken from a messy problem to something people use without thinking twice.",c:[]},
 {h:"Product design and product management",p:"Research, interaction and visual design, then roadmaps and launch plans to ship it. Minimal, never empty: every element earns its place.",c:[]}
];

/* ---------- Haptics: Android vibrate, iOS switch tap ---------- */
const hapLabel=$("#hapLabel");
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let hapLast=0;
function haptic(kind="light"){
  // soft, short pulses; light taps closer than 90ms apart are merged so nothing buzzes twice
  const now=performance.now(); if((kind==="light"||kind==="soft")&&now-hapLast<90) return; hapLast=now;
  const pat={soft:4,light:6,medium:12,heavy:[16,40,18],success:[8,50,8,50,20],error:[20,40,20]}[kind]||6;
  if(navigator.userActivation&&!navigator.userActivation.hasBeenActive) return;
  try{ if(!isIOS&&navigator.vibrate){ navigator.vibrate(pat); return; } }catch(e){}
  try{ if(isIOS){ hapLabel.click(); if(kind==="heavy"||kind==="success"||kind==="error") setTimeout(()=>hapLabel.click(),90); } }catch(e){}
}
document.addEventListener("pointerdown",e=>{ if(e.target.closest("a,button,.press")) haptic("light"); },{passive:true});
const toast=$("#toast");
function say(t){ toast.textContent=t; toast.classList.add("show"); clearTimeout(say.t); say.t=setTimeout(()=>toast.classList.remove("show"),1800); }

/* ---------- Text scramble ---------- */
const GLY="ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$?/";
function scramble(el,text){
  if(reduce){ el.textContent=text; return; }
  const len=text.length, dur=clamp(32*len,420,760), t0=performance.now();
  clearInterval(el._sc);
  el._sc=setInterval(()=>{ const p=(performance.now()-t0)/dur;
    if(p>=1){ clearInterval(el._sc); el.textContent=text; return; }
    const n=Math.floor(p*len); let s="";
    for(let i=0;i<len;i++){ const c=text[i]; s+=(i<n||c===" ")?c:GLY[Math.random()*GLY.length|0]; }
    el.textContent=s; },40);
}

/* ---------- Covers ---------- */
const coverBg=c=>`radial-gradient(45% 55% at 25% 30%,${c[0]},transparent),radial-gradient(50% 60% at 80% 72%,${c[1]},transparent),${c[2]}`;
const cover=(p,label=true)=>`<div class="cov"><div class="g" style="background:${coverBg(p.c)}"></div><div class="gr"></div>${label?`<span class="tg">${esc(p.yr)}</span>`:""}<span class="nm">${esc(p.n)}</span></div>`;

/* ---------- Loader: hairline isometric keyboard ---------- */
(function(){
  const L=$("#loader"); if(!L) return;
  if(reduce){ L.remove(); return; }
  const cv=$("#kb"), ctx=cv.getContext("2d"), bar=$("#ldBar"), num=$("#ldN");
  const ROWS=[[1,1,1,1,1,1,1,1,1,1,1,1,1,2],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],[1.75,1,1,1,1,1,1,1,1,1,1,1,2.25],[2.25,1,1,1,1,1,1,1,1,1,1,2.75],[1.25,1.25,1.25,6.25,1.25,1.25,1.25,1.25]];
  const keys=[]; ROWS.forEach((r,ry)=>{ let x=0; r.forEach(w=>{ keys.push({x,y:ry,w,s:0,t:0,press:0}); x+=w; }); });
  let W=0,H=0,dpr=1,u=40,ox=0,oy=0,px=-1e4,py=-1e4,raf=0,t0=performance.now(),done=false;
  const C=Math.SQRT1_2, K=.5;
  const P=(x,y,z)=>[ox+(x-y)*C*u, oy+(x+y)*C*K*u-z*u];
  function size(){ dpr=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    u=Math.min(56,(Math.min(W*.86,820))/((15+5)*C)); ox=W/2-(15-5)/2*C*u; oy=H*.46-(15+5)/2*C*K*u; }
  function col(){ const d=document.documentElement.getAttribute("data-theme")==="dark"||(!document.documentElement.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme: dark)").matches);
    return d?{plate:"#08090a",hi:"#d0d6e0",edge:"#5b5d64",mid:"#3e3e44",lo:"#29292d"}:{plate:"#ffffff",hi:"#232327",edge:"#a4a4ac",mid:"#c3c3c9",lo:"#e0e0e4"}; }
  function poly(pts,fill,stroke){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle=stroke; ctx.stroke(); }
  function box(x0,y0,x1,y1,zb,zt,c,top){
    poly([P(x0,y1,zb),P(x1,y1,zb),P(x1,y1,zt),P(x0,y1,zt)],c.plate,c.mid);
    poly([P(x1,y0,zb),P(x1,y1,zb),P(x1,y1,zt),P(x1,y0,zt)],c.plate,c.lo);
    poly([P(x0,y0,zt),P(x1,y0,zt),P(x1,y1,zt),P(x0,y1,zt)],c.plate,top||c.edge);
  }
  function frame(now){
    raf=requestAnimationFrame(frame);
    const c=col(); ctx.clearRect(0,0,W,H); ctx.lineWidth=1; ctx.lineJoin="round";
    box(-.35,-.35,15.35,5.35,0,.32,c,c.edge);
    if(Math.random()<.18){ const k=keys[Math.random()*keys.length|0]; k.press=1; }
    for(const k of keys){
      const g=.07, x0=k.x+g, x1=k.x+k.w-g, y0=k.y+g, y1=k.y+1-g;
      const sc=P((x0+x1)/2,(y0+y1)/2,.62), d=Math.hypot(sc[0]-px,sc[1]-py);
      k.t=Math.max(clamp(1-d/(u*2.2),0,1), k.press); k.press*=.86;
      k.s+=(k.t-k.s)*.3;
      box(x0,y0,x1,y1,.32,.62-.22*k.s,c,c.hi);
    }
    const p=clamp((now-t0)/1700,0,1), e=1-Math.pow(1-p,3);
    bar.style.transform=`scaleX(${e})`; num.textContent=String(Math.round(e*100)).padStart(3,"0");
    if(p>=1&&!done){ done=true; setTimeout(()=>{ L.classList.add("done"); setTimeout(()=>{ cancelAnimationFrame(raf); L.remove(); },600); },180); }
  }
  size(); addEventListener("resize",size);
  addEventListener("pointermove",e=>{ px=e.clientX; py=e.clientY; },{passive:true});
  raf=requestAnimationFrame(frame);
})();
