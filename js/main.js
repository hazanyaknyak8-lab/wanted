/* WNTD v20 — main.js */
"use strict";
const CFG={
  music:"music.mp3",volume:0.5,owner:"1530686788824469646",
  mostWanted:[
    {id:"1530686788824469646",bounty:"₱69,000,000",threat:10,reason:"hari ng lahat"},
    {id:"1147462845315952690",bounty:"₱350,000",threat:6,reason:"alagad ni dope"},
    {id:"1435619294229561434",bounty:"₱750,000",threat:9,reason:""},
    {id:"1556911422091427910",bounty:"₱600,000",threat:8,reason:""},
    {id:"1544422656852627496",bounty:"₱500,000",threat:8,reason:""},
    {id:"1546289969960587270",bounty:"₱450,000",threat:7,reason:"nanununtok ng tanga"},
    {id:"1441623190412726355",bounty:"₱400,000",threat:7,reason:"."},
  ],
  wanted:[
    {id:"909977852378763264",bounty:"₱1200,000",threat:4,reason:""},
    {id:"1499499066932068454",bounty:"₱120,000",threat:4,reason:"pinakamabaho"},
    {id:"1274984004780556371",bounty:"₱100,000",threat:4,reason:""},
    {id:"1502126548096909353",bounty:"₱321,000",threat:4,reason:"nagdadamo"},
  ],
  servers:[
    {label:"MAIN SERVER",code:"jG7qCDJqFt"},
    {label:"PLUG",code:"XNVgUyqUAY",plug:true},
    {label:"PLUG",code:"wrightontop",plug:true}
  ],
  /* trailer lines — palitan mo lang dito */
  trailer:["may listahan.","may mga pangalan.","walang tatakas."]
};
const CHARGES=["nagpapasabog"];

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches,coarse=matchMedia("(pointer:coarse)").matches;
const pad=n=>String(n).padStart(2,"0"),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const AV="https://cdn.discordapp.com/embed/avatars/0.png";
const LABEL={online:"Online",idle:"Idle",dnd:"Do not disturb",offline:"Offline"};
const people=[...CFG.mostWanted.map((u,i)=>({...u,kind:"mw",rank:i+1})),...CFG.wanted.map((u,i)=>({...u,kind:"w",rank:i+1}))];
const byId=id=>people.find(u=>u.id===id);
const web=/^https?:$/.test(location.protocol);
history.scrollRestoration="manual";

/* deep link: /username */
const DEEP=(()=>{let s="";const m=location.pathname.match(/^\/([^\/]+)\/?$/);
  if(m&&!/^index(\.html?)?$|\.(html?|css|js|json|png|jpe?g|gif|webp|svg|ico|mp3|mp4|webm|txt|map)$/i.test(m[1])){try{s=decodeURIComponent(m[1])}catch(e){s=m[1]}}
  if(!s)s=new URLSearchParams(location.search).get("u")||"";
  if(!s&&/^#@/.test(location.hash))s=location.hash.slice(2);
  return s.replace(/^@/,"").trim().toLowerCase()})();
const slugOf=u=>(u.un||"").replace("@","")||u.alias||u.id;
const setUrl=p=>{if(!web)return;try{history.replaceState(null,"",p)}catch(e){}};
function findDeep(){
  if(!DEEP)return null;const flat=s=>String(s||"").toLowerCase().replace(/\s+/g,"");
  return people.find(u=>(u.un||"").replace("@","").toLowerCase()===DEEP)||people.find(u=>u.id===DEEP)||people.find(u=>flat(u.name)&&flat(u.name)===flat(DEEP))||null;
}
const parseB=s=>+String(s||"").replace(/\D/g,"")||0,TOTAL=people.reduce((a,u)=>a+parseB(u.bounty),0);
const peso=s=>{const n=parseB(s);return n?"₱"+n.toLocaleString("en-US"):""};
const money=n=>{n=Math.round(n);return"₱"+(n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":n>=1e3?Math.round(n/1e3)+"K":n)};
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const stars=t=>{const n=clamp(t||1,1,10);return Array.from({length:5},(_,k)=>`<i class="st ${n>=2*k+2?"f":n===2*k+1?"h":""}"></i>`).join("")};
const cn=u=>{const n=(u.name||"").trim();return /[\p{L}\p{N}]{2}/u.test(n)?n:(u.un||"").replace("@","")||u.id};
$("#hdate").textContent=new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"2-digit"}).replace(/\//g,".");

/* =============== SMOOTH SCROLL ENGINE =============== */
let locked=false;
const SS={on:!coarse&&!rm,cur:scrollY,tgt:scrollY};
const maxY=()=>document.documentElement.scrollHeight-innerHeight;
function scrollToY(y,instant){
  y=clamp(y,0,maxY());
  if(instant||!SS.on){SS.cur=SS.tgt=y;scrollTo(0,y);need();return}
  SS.tgt=y;need();
}
addEventListener("wheel",e=>{
  if(!SS.on||locked||e.ctrlKey||e.defaultPrevented)return;
  if(e.target.closest&&e.target.closest("#pm,#hm"))return;
  e.preventDefault();
  const dy=e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?innerHeight:1);
  SS.tgt=clamp(SS.tgt+dy,0,maxY());need();
},{passive:false});
addEventListener("keydown",e=>{
  if(!SS.on||locked||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
  const h=innerHeight;let d=0;
  switch(e.key){case"ArrowDown":d=110;break;case"ArrowUp":d=-110;break;case"PageDown":d=h*.85;break;case"PageUp":d=-h*.85;break;
    case" ":d=(e.shiftKey?-1:1)*h*.85;break;case"Home":SS.tgt=0;e.preventDefault();need();return;case"End":SS.tgt=maxY();e.preventDefault();need();return;default:return}
  e.preventDefault();SS.tgt=clamp(SS.tgt+d,0,maxY());need();
});
addEventListener("scroll",()=>{
  if(Math.abs(scrollY-SS.cur)>3&&SS.cur===SS.tgt){SS.cur=SS.tgt=scrollY}
  need();
},{passive:true});

/* =============== TUNNELS =============== */
const STEP=.8,PAUSE=.55;
const tunnels=[];
function cardHTML(u,n){
  const lead=u.kind==="mw"&&u.rank===1;
  return `<button class="card ld offline ${u.kind}${lead?" lead":""} hid" id="u${u.id}" data-id="${u.id}" aria-label="Open profile">
  <div class="c-ph"><img alt="" src="${AV}" onload="this.classList.add('ok')" onerror="this.classList.add('ok')"><b class="c-rk">#${pad(u.rank)}</b><span class="c-stt"><i class="dot"></i><span class="sl">Offline</span></span>${lead?'<span class="c-kl">hari ng kapogian</span>':""}</div>
  <div class="c-in"><div class="c-nm">&nbsp;</div><div class="c-un">&nbsp;</div><div class="c-row"><div class="stars">${stars(u.threat)}</div><span class="c-bty">${peso(u.bounty)}</span></div></div></button>`;
}
function buildTunnel(id,kind){
  const sec=document.getElementById(id),list=people.filter(u=>u.kind===kind);
  const t={sec,list,kind,world:sec.querySelector(".t-world"),ghost:sec.querySelector(".t-ghost"),cnt:sec.querySelector(".t-count"),pin:sec.querySelector(".t-pin"),rail:sec.querySelector(".t-rail"),prog:0,top:0};
  t.world.innerHTML=list.map(cardHTML).join("");
  t.ghost.innerHTML=list.map(()=>`<div class="g"></div>`).join("");
  t.cards=[...t.world.children];t.ghosts=[...t.ghost.children];
  t.cnt.querySelector("span").textContent="/ "+pad(list.length);
  t.ghosts.forEach((g,i)=>g.textContent=ghostName(list[i]));
  tunnels.push(t);return t;
}
const ghostName=u=>cn(u).split(/\s+/)[0].slice(0,9);
const tMW=buildTunnel("mw","mw"),tW=buildTunnel("w","w");
const tunnelOf=u=>u.kind==="mw"?tMW:tW;
function layout(){
  const vh=innerHeight;
  tunnels.forEach(t=>{t.sec.style.height=Math.round(vh*(1+(t.list.length-1)*STEP+PAUSE))+"px"});
  tunnels.forEach(t=>{t.top=t.sec.getBoundingClientRect().top+scrollY});
  hero.top=hero.el.offsetTop;hero.span=hero.el.offsetHeight-vh;
  $$(".wntd").forEach(w=>{w.style.removeProperty("--fs");const f=Math.max(w.offsetWidth,w.scrollWidth),max=innerWidth*.9;
    if(f>max){const cs=parseFloat(getComputedStyle(w).fontSize);w.style.setProperty("--fs",(cs*max/f).toFixed(1)+"px")}});
}
const hero={el:$("#hero"),wn:$("#hwn"),top:0,span:1};
function yOfPerson(u){const t=tunnelOf(u),i=t.list.indexOf(u);return t.top+i*STEP*innerHeight}

let px=0,py=0,tx=0,ty=0;
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;need()},{passive:true});

function renderTunnel(t){
  const vh=innerHeight,w=innerWidth/100,h=vh/100,r=t.sec.getBoundingClientRect();
  if(r.bottom<-vh*.2||r.top>vh*1.2){t.cards.forEach(c=>c.classList.add("hid"));return}
  const narrow=innerWidth<700,n=t.list.length;
  const scrolled=clamp(-r.top,0,t.sec.offsetHeight-vh);
  const prog=clamp(scrolled/(STEP*vh),0,n-1);t.prog=prog;
  t.world.style.setProperty("--wrx",(-py*3.2).toFixed(2)+"deg");
  t.world.style.setProperty("--wry",(px*4.2).toFixed(2)+"deg");
  const spread=narrow?15:27;
  for(let i=0;i<n;i++){
    const c=t.cards[i],g=t.ghosts[i],d=i-prog,ad=Math.abs(d),side=i%2?1:-1;
    let X,Y,Z,RY,O,B;
    if(d>=0){const k=Math.min(d,1.25);
      X=side*k*spread*w;Y=-d*2.4*h;Z=-d*600;RY=side*20*Math.min(d,1);O=clamp(1.15-d*.34,0,1);B=d*2.6}
    else{const e=-d;
      X=side*e*44*w;Y=-e*6*h;Z=e*760;RY=-side*26*Math.min(e,1);O=clamp(1-e*1.5,0,1);B=e*13}
    if(O<=.01||ad>3.6){c.classList.add("hid");}
    else{
      c.classList.remove("hid");
      c.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${RY.toFixed(2)}deg)`;
      c.style.opacity=O.toFixed(3);c.style.filter=B>.25?`blur(${B.toFixed(2)}px)`:"none";
      c.style.zIndex=String(1000-Math.round(d*100));
      c.tabIndex=ad<.6?0:-1;
    }
    const go=clamp(1-ad*1.25,0,1);
    g.style.opacity=(go*.95).toFixed(3);
    g.style.transform=`translate3d(${(-d*10*w+px*-2*w).toFixed(1)}px,${(d*5*h).toFixed(1)}px,0) scale(${(1+(-d)*.12).toFixed(3)},${(1.25+(-d)*.12).toFixed(3)})`;
    g.style.filter=ad>.05?`blur(${(ad*7).toFixed(1)}px)`:"none";
  }
  const cur=Math.round(prog);
  const b=t.cnt.querySelector("b"),txt=pad(cur+1);if(b.textContent!==txt)b.textContent=txt;
  t.pin.style.setProperty("--tp",n>1?(prog/(n-1)).toFixed(4):1);
}

function renderHero(){
  const p=clamp((scrollY-hero.top)/hero.span,0,1),el=hero.el;
  if(scrollY>hero.top+hero.span+innerHeight)return;
  const s=1+Math.pow(p,1.6)*3.2;
  el.style.setProperty("--s",s.toFixed(3));
  el.style.setProperty("--o",(1-smooth(.38,.9,p)).toFixed(3));
  el.style.setProperty("--b",(smooth(.15,1,p)*16).toFixed(1)+"px");
  el.style.setProperty("--w",smooth(.62,.98,p).toFixed(3));
  hero.wn.style.setProperty("--hrx",(-py*3.5).toFixed(2)+"deg");
  hero.wn.style.setProperty("--hry",(px*5).toFixed(2)+"deg");
  const ui=1-smooth(0,.25,p);
  if(document.body.classList.contains("live"))$$("#hero .rv").forEach(e=>{e.style.transition=p>.001?"none":"";e.style.opacity=ui.toFixed(3)});
}
/* hero vars live on #hero but .wntd reads them via inheritance */

let raf=0;const need=()=>{if(!raf)raf=requestAnimationFrame(frame)};
function frame(){
  raf=0;let more=false;
  if(SS.on&&SS.cur!==SS.tgt){
    const diff=SS.tgt-SS.cur;
    if(Math.abs(diff)<.4)SS.cur=SS.tgt;else SS.cur+=diff*.09;
    scrollTo(0,SS.cur);more=SS.cur!==SS.tgt;
  }
  px+=(tx-px)*.07;py+=(ty-py)*.07;
  if(Math.abs(tx-px)>.003||Math.abs(ty-py)>.003)more=true;
  renderHero();tunnels.forEach(renderTunnel);
  if(more)need();
}
addEventListener("resize",()=>{layout();need()});

/* click card: focus it or open */
document.addEventListener("click",e=>{
  const c=e.target.closest(".card[data-id]");
  if(c){const u=byId(c.dataset.id),t=tunnelOf(u),d=t.list.indexOf(u)-t.prog;
    if(Math.abs(d)<.55)openFile(u.id);else scrollToY(yOfPerson(u));return}
  const nb=e.target.closest("[data-nav]");if(nb){nav(+nb.dataset.nav);return}
  if(e.target.closest("#pci")){copyId();return}
  if(e.target.closest("#pcl")){copyLink();return}
  if(e.target.id==="pmb"||e.target.closest("#px"))closeFile();
});
document.addEventListener("focusin",e=>{const c=e.target.closest&&e.target.closest(".card[data-id]");if(c&&!locked){const u=byId(c.dataset.id),t=tunnelOf(u);if(Math.abs(t.list.indexOf(u)-t.prog)>.55)scrollToY(yOfPerson(u))}});

/* =============== DATA =============== */
function setImg(im,src){if(im.getAttribute("src")!==src){im.classList.remove("ok");im.src=src}}
function paint(u){
  const el=document.getElementById("u"+u.id);if(!el)return;
  ["online","idle","dnd","offline"].forEach(c=>el.classList.remove(c));el.classList.add(u.s||"offline");
  if(u.s&&u.name)el.classList.remove("ld");else if(u.nt)el.classList.remove("ld");
  el.querySelector(".c-nm").textContent=cn(u);
  el.querySelector(".c-un").textContent=u.un||"not tracked yet";
  if(u.img)setImg(el.querySelector("img"),u.img);
  el.querySelector(".sl").textContent=LABEL[u.s]||"Offline";
  const gi=tunnelOf(u),k=gi.list.indexOf(u);if(gi.ghosts[k])gi.ghosts[k].textContent=ghostName(u);
}
function stats(){
  $("#hT").textContent=people.length;
  const on=people.filter(u=>u.s&&u.s!=="offline").length;
  $("#hO").textContent=on;document.title=(on?`(${on}) `:"")+"WNTD";
  $("#hS").textContent=CFG.servers.length;
}
async function refresh(){
  await Promise.all(people.map(async u=>{
    try{
      const r=await(await fetch("https://api.lanyard.rest/v1/users/"+u.id)).json();
      if(!r.success)throw 0;
      const d=r.data,du=d.discord_user,s=d.discord_status,a=(d.activities||[]).find(x=>x.type===4)||(d.activities||[])[0],name=du.global_name||du.username,old=u.s;
      Object.assign(u,{name,un:"@"+du.username,s,act:a?(a.type===4?(a.state||"-"):a.name):"-",
        img:du.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${du.avatar}.png?size=512`:AV});
      if(old!==undefined&&old!==s&&s==="online")toast(`${name} is now online`);
    }catch(e){u.nt=!u.un}
    paint(u);
  }));
  stats();if(openId)fillFile(byId(openId),true);
}

/* =============== PROFILE MODAL =============== */
let openId=null,lastFocus=null,hOpen=null;
const lockBg=on=>{locked=on||hOpen!==null||openId!==null;document.documentElement.classList.toggle("lock",locked);$("#page").inert=locked;if(!locked)need()};
function fillFile(u,quiet){
  const mw=u.kind==="mw",n=clamp(u.threat||(mw?Math.max(10-u.rank,6):4),1,10);
  $("#pm .pcard").className="pcard "+(u.s||"offline");
  setImg($("#pi"),u.img||AV);
  $("#pn").textContent=cn(u);
  $("#pu").textContent=(u.un?u.un+" · ":"")+u.id;
  $("#ps").textContent=LABEL[u.s]||"Offline";
  $("#pm .ppill").className="ppill "+(u.s||"offline");
  $("#pm .pav .dot").parentElement.className="pav "+(u.s||"offline");
  $("#pb").textContent=peso(u.bounty)||"—";
  $("#ph").innerHTML=stars(n)+`<small>${n}/10</small>`;
  $("#pa").textContent=u.act||"-";
  const ch=u.charges||[...new Set([CHARGES[u.rank%CHARGES.length]])];
  $("#pw").textContent=(u.reason||"Classified")+(ch.length?" · "+ch.join(", "):"");
  $("#po").href="https://discord.com/users/"+u.id;
  if(!quiet)setUrl("/"+encodeURIComponent(slugOf(u)));
}
function openFile(id){
  const u=byId(id);if(!u)return;
  openId=id;lastFocus=document.activeElement;fillFile(u);
  if(coarse&&navigator.vibrate)navigator.vibrate(8);
  lockBg(true);
  const m=$("#pm");m.classList.add("on");m.setAttribute("aria-hidden","false");$("#px").focus({preventScroll:true});
}
function closeFile(){
  if(!openId)return;openId=null;
  const m=$("#pm");m.classList.remove("on");m.setAttribute("aria-hidden","true");
  setTimeout(()=>{if(!openId)lockBg(false);if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})},60);
  setUrl("/");
}
function nav(d){
  if(!openId)return;
  const i=people.findIndex(u=>u.id===openId);const u=people[(i+d+people.length)%people.length];
  openId=u.id;fillFile(u);
  const f=$("#pm .pcard");f.classList.remove("sw");void f.offsetWidth;f.classList.add("sw");
  scrollToY(yOfPerson(u),true);
}
async function clip(txt){try{await navigator.clipboard.writeText(txt)}catch(e){const t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(_){}t.remove()}}
async function copyLink(){const u=byId(openId);if(!u)return;const url=(web?location.origin:"")+"/"+encodeURIComponent(slugOf(u));await clip(url);toast("Link copied")}
async function copyId(){const b=$("#pci");await clip(openId);b.textContent="Copied";clearTimeout(b._t);b._t=setTimeout(()=>b.textContent="Copy ID",1400)}
addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(hOpen!==null)closeHos();else closeFile();return}
  if(!openId||hOpen!==null)return;
  if(e.key==="ArrowRight")nav(1);else if(e.key==="ArrowLeft")nav(-1);
});
(()=>{let sx=0,sy=0;const m=$("#pm");
  m.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  m.addEventListener("touchend",e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2)nav(dx<0?1:-1)},{passive:true})})();

function openDeep(){
  const u=findDeep();
  if(u){scrollToY(yOfPerson(u),true);setTimeout(()=>openFile(u.id),500)}
  else{toast("No profile for @"+DEEP+" yet");setUrl("/")}
}

/* =============== HOSTAGE =============== */
const HL=Array.isArray(window.HOS)?window.HOS:[];
const LOCK='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const hmed=(p,full)=>p.video?`<video src="${esc(p.video)}${full?"":"#t=0.6"}" playsinline ${full?"controls autoplay loop":'muted preload="metadata"'}></video>`:p.image?`<img alt="" src="${esc(p.image)}">`:`<div class="hx">✝</div>`;
$("#ghos").innerHTML=HL.length?HL.map((p,i)=>`<button class="hcard" data-h="${i}" aria-label="Open sealed post"><div class="ph">${hmed(p,false)}<b class="rk">H-${pad(i+1)}</b><span class="lk">${LOCK}</span></div><div class="info"><div class="nm">Sealed post</div><span class="un">Tap to open</span></div></button>`).join(""):
  `<div class="empty">${LOCK}<b>Wala pang hostage</b><small>soon</small></div>`;
$("#ghos").addEventListener("click",e=>{const c=e.target.closest("[data-h]");if(c)openHos(+c.dataset.h)});
let owner=null;
async function getOwner(){if(owner)return owner;try{const r=await(await fetch("https://api.lanyard.rest/v1/users/"+CFG.owner)).json(),d=r.data.discord_user;owner={name:d.global_name||d.username,img:d.avatar?`https://cdn.discordapp.com/avatars/${CFG.owner}/${d.avatar}.png?size=64`:AV}}catch(e){owner={name:"OWNER",img:AV}}return owner}
const XB='<button class="x" id="hx" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
function openHos(i){
  const p=HL[i];if(!p)return;hOpen=i;lastFocus=document.activeElement;
  $("#hbox").innerHTML=`${XB}<div class="seal"><div class="lk big">${LOCK}</div><div class="mt">H-${pad(i+1)} · Sealed</div><p>buksan mo para makita mo, tanginamo.</p><button class="btn" id="unseal">Unseal</button></div>`;
  lockBg(true);$("#hm").classList.add("on");$("#hm").setAttribute("aria-hidden","false");
  $("#unseal").onclick=async()=>{
    const o=await getOwner();if(hOpen!==i)return;
    $("#hbox").innerHTML=`${XB}<div class="rev">${p.video||p.image?`<div class="hmed">${hmed(p,true)}</div>`:""}<div class="hbd"><div class="mt">H-${pad(i+1)}${p.date?" · "+esc(p.date):""}</div>${p.name?`<div class="mn">${esc(p.name)}</div>`:""}${p.note?`<p class="hn">${esc(p.note)}</p>`:""}<div class="by"><img alt="" src="${o.img}"><span>Posted by <b>${esc(o.name)}</b></span></div></div></div>`;
    $("#hx").onclick=closeHos;
  };
  $("#hx").onclick=closeHos;$("#unseal").focus({preventScroll:true});
}
function closeHos(){
  hOpen=null;$("#hm").classList.remove("on");$("#hm").setAttribute("aria-hidden","true");
  lockBg(false);if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
  setTimeout(()=>{if(hOpen===null)$("#hbox").innerHTML=""},400);
}
$("#hmb").addEventListener("click",closeHos);

/* =============== HIDEOUTS =============== */
const srv=s=>`<a class="s${s.plug?" plug":""}" id="s${s.code}" href="https://discord.gg/${s.code}" target="_blank" rel="noopener"><img alt="" src="${AV}"><div><b>${esc(s.label)}</b><small>discord.gg/${s.code}</small></div><span class="go">Join</span></a>`;
$("#gs").innerHTML=CFG.servers.filter(s=>!s.plug).map(srv).join("")+'<div class="plh">Plugs</div>'+CFG.servers.filter(s=>s.plug).map(srv).join("");
CFG.servers.forEach(async s=>{
  try{
    const d=await(await fetch(`https://discord.com/api/v9/invites/${s.code}?with_counts=true`)).json(),el=document.getElementById("s"+s.code);
    if(d.guild){el.querySelector("b").textContent=d.guild.name;if(d.guild.icon)el.querySelector("img").src=`https://cdn.discordapp.com/icons/${d.guild.id}/${d.guild.icon}.png?size=128`}
    if(d.approximate_member_count)el.querySelector("small").textContent=`${d.approximate_presence_count} online / ${d.approximate_member_count} members`;
  }catch(e){}
});
if(!coarse)$("#gs").addEventListener("pointermove",e=>{
  const c=e.target.closest(".s");if(!c)return;const r=c.getBoundingClientRect();
  c.style.setProperty("--ty",(((e.clientX-r.left)/r.width-.5)*8).toFixed(2)+"deg");
  c.style.setProperty("--tx",(-((e.clientY-r.top)/r.height-.5)*8).toFixed(2)+"deg");
});
$("#gs").addEventListener("pointerout",e=>{const c=e.target.closest(".s");if(c){c.style.setProperty("--tx","0deg");c.style.setProperty("--ty","0deg")}});

/* =============== MUSIC =============== */
const au=new Audio();au.loop=true;au.preload="auto";au.src=CFG.music;au.volume=CFG.volume;
const dock=$("#dock"),mute=$("#mute"),vol=$("#vol");
let userOff=false;vol.value=CFG.volume*100;
const paintVol=()=>vol.style.setProperty("--v",vol.value+"%");
function ui(){const on=!au.paused&&!au.muted;dock.classList.toggle("off",!on);mute.setAttribute("aria-pressed",String(!on));paintVol()}
function resume(){if(!userOff&&au.paused)au.play().then(ui).catch(()=>{})}
["pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,resume,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)resume()});
au.addEventListener("pause",()=>{ui();if(!userOff&&!document.hidden)setTimeout(resume,400)});
au.addEventListener("ended",()=>{au.currentTime=0;resume()});
mute.onclick=()=>{if(au.paused){userOff=false;au.muted=false;au.play().then(ui).catch(ui)}else{au.muted=!au.muted;userOff=au.muted;ui()}};
vol.oninput=()=>{au.volume=vol.value/100;if(au.volume>0){au.muted=false;userOff=false}ui()};
ui();

function toast(msg){
  const box=$("#toasts"),el=document.createElement("div");el.className="toast";el.append(msg);box.appendChild(el);
  while(box.children.length>3)box.firstChild.remove();
  setTimeout(()=>{el.classList.add("out");setTimeout(()=>el.remove(),450)},3400);
}
function countUp(el,to,fmt,ms=1800){
  if(rm){el.textContent=fmt(to);return}
  const t0=performance.now();
  (function f(n){const k=Math.min(1,(n-t0)/ms);el.textContent=fmt(to*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)})(t0);
}

/* =============== INTRO TRAILER =============== */
const wait=(ms)=>new Promise(res=>{const t=setTimeout(res,ms);skipFns.push(()=>{clearTimeout(t);res()})});
let skipped=false;const skipFns=[],anims=[];
function skip(){if(skipped)return;skipped=true;skipFns.splice(0).forEach(f=>f())}
async function runIntro(){
  const I=$("#intro"),start=$("#istart"),lines=$("#ilines"),flash=$("#iflash"),wn=$("#iwn");
  document.documentElement.classList.add("lock");
  scrollTo(0,0);
  await new Promise(r=>{const go=()=>r();start.addEventListener("click",go,{once:true});start.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")go()},{once:true})});
  userOff=false;au.muted=false;au.play().then(ui).catch(ui);
  start.classList.add("go");
  I.classList.add("skip-ok");I.addEventListener("click",skip);addEventListener("keydown",skip,{once:true});
  await wait(700);
  const ez="cubic-bezier(.22,.7,.2,1)";
  for(const text of CFG.trailer){
    if(skipped)break;
    const el=document.createElement("div");el.className="i-line";el.textContent=text;lines.appendChild(el);
    const a=el.animate([
      {opacity:0,transform:"translateZ(-1100px) scale(.9)",filter:"blur(22px)",letterSpacing:".35em",offset:0},
      {opacity:1,transform:"translateZ(-60px) scale(1)",filter:"blur(0px)",letterSpacing:".04em",offset:.36},
      {opacity:1,transform:"translateZ(70px) scale(1.02)",filter:"blur(0px)",letterSpacing:".05em",offset:.7},
      {opacity:0,transform:"translateZ(620px) scale(1.1)",filter:"blur(18px)",letterSpacing:".08em",offset:1}
    ],{duration:2500,easing:ez,fill:"forwards"});
    anims.push(a);await wait(1850);
  }
  if(!skipped){
    await wait(250);
  }
  if(!skipped){
    wn.style.opacity=1;
    const a=wn.animate([
      {opacity:0,transform:"translateZ(-2800px) scale(1)",filter:"blur(44px)",offset:0},
      {opacity:1,filter:"blur(8px)",offset:.55},
      {opacity:1,transform:"translateZ(0px) scale(1)",filter:"blur(0px)",offset:1}
    ],{duration:2300,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});
    anims.push(a);
    await wait(1350);
    if(!skipped){
      flash.animate([{opacity:0},{opacity:.95,offset:.18},{opacity:0}],{duration:900,easing:"ease-out"});
      I.querySelector(".i-cam").animate([{transform:"translate(0,0)"},{transform:"translate(-6px,4px)"},{transform:"translate(5px,-3px)"},{transform:"translate(-3px,2px)"},{transform:"translate(0,0)"}],{duration:420});
    }
    await wait(1250);
  }
  anims.forEach(a=>{try{a.cancel()}catch(e){}});
  wn.style.opacity=1;wn.style.transform="none";wn.style.filter="none";
  $("#ilines").remove();
  document.body.classList.remove("intro");
  scrollTo(0,0);need();
  const bg=I.querySelector(".i-bg");
  const fade=[bg,...I.querySelectorAll(".fx-scan,.fx-roll,.fx-grain")].map(e=>e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:1400,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}));
  wn.animate([{opacity:1},{opacity:1}],{duration:1400});
  document.body.classList.add("live");
  countUp($("#hB"),TOTAL,money);
  await Promise.all(fade.map(f=>f.finished.catch(()=>{})));
  I.remove();
  document.documentElement.classList.remove("lock");locked=false;
  refresh().then(()=>{if(DEEP)openDeep()});setInterval(refresh,30000);
}

/* boot */
people.forEach(u=>{});stats();layout();need();
(async()=>{
  try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))])}catch(e){}
  layout();need();
  if(rm){$("#intro").remove();document.body.classList.remove("intro");document.body.classList.add("live");countUp($("#hB"),TOTAL,money);refresh().then(()=>{if(DEEP)openDeep()});setInterval(refresh,30000);return}
  runIntro();
})();
addEventListener("load",()=>{layout();need()});
