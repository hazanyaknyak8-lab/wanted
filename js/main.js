"use strict";
if(top!==self){try{top.location.replace(location.href)}catch(e){document.documentElement.innerHTML=""}}
addEventListener("contextmenu",e=>{if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))e.preventDefault()});
addEventListener("dragstart",e=>e.preventDefault());
addEventListener("keydown",e=>{
  const k=(e.key||"").toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(e.key==="F12"||(c&&["u","s","p"].includes(k))||(c&&e.shiftKey&&["i","j","c","k"].includes(k))||(e.metaKey&&e.altKey&&["i","j","c","u"].includes(k)))e.preventDefault();
},true);
const CFG={
  music:"music.mp3",volume:0.5,owner:"1530686788824469646",
  /* top 3 — fill in ids as they're decided. empty slots show as placeholders. */
  authority:[
    {id:"1530686788824469646",reason:"hari ng lahat",banner:"img/dk.gif"},
  ],
  /* up to 10 — extra items past 10 are ignored */
  mostWanted:[
    {id:"1147462845315952690",reason:"alagad ni dope"},
    {id:"1546289969960587270",reason:"nanununtok ng tanga"},
    {id:"1441623190412726355",reason:"."},
    {id:"1435619294229561434",reason:""},
  ],
  /* up to 20 — extra items past 20 are ignored */
  wanted:[
    {id:"1556911422091427910",reason:""},
    {id:"1544422656852627496",reason:""},
    {id:"795725566476812348",reason:""},
    {id:"1502126548096909353",reason:"nagdadamo"},
    {id:"1331628794305314837",reason:""},
    {id:"1210622671922925578",reason:""},
    {id:"1532395136770772992",reason:""},
    {id:"844868488560115723",reason:""},
    {id:"1567138367659974666",reason:""},
    {id:"877476702199115807",reason:""},
    {id:"1533683128185655458",reason:""},
    {id:"872411333704974356",reason:""},
    {id:"1531241835278893181",reason:""},
    
  ],
  AUTH_MAX:3,MW_MAX:10,W_MAX:20,
  servers:[
    {label:"Main server",code:"jG7qCDJqFt",owner:"1530686788824469646"},
    {label:"Plug",code:"XNVgUyqUAY",plug:true},
    {label:"Plug",code:"hatredontop",plug:true,owner:"1498544785756258445"},
    {label:"Plug",code:"eW2gw84aBY",plug:true}
  ],
  ownersByName:[
    [/wright/i,"1546289969960587270"],
    [/lost\s*-?\s*boys/i,"1521890728094208122"],
    [/hatred/i,"1498544785756258445"]
  ]
};
const CHARGES=[""];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches,coarse=matchMedia("(pointer:coarse)").matches;
const pad=n=>String(n).padStart(2,"0"),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const AV="https://cdn.discordapp.com/embed/avatars/0.png";
const LABEL={online:"Online",idle:"Idle",dnd:"Do not disturb",offline:"Offline"};
const TN={a:"Authority",mw:"Most wanted",w:"Wanted"};
const people=[
  ...CFG.authority.slice(0,CFG.AUTH_MAX).map((u,i)=>({...u,kind:"a",rank:i+1})),
  ...CFG.mostWanted.slice(0,CFG.MW_MAX).map((u,i)=>({...u,kind:"mw",rank:i+1})),
  ...CFG.wanted.slice(0,CFG.W_MAX).map((u,i)=>({...u,kind:"w",rank:i+1}))
];
const byId=id=>people.find(u=>u.id===id);
const web=/^https?:$/.test(location.protocol);
try{history.scrollRestoration="manual"}catch(e){}
const setT=(sel,txt)=>{const e=$(sel);if(e)e.textContent=txt};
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
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cn=u=>{const n=(u.name||"").trim();return /[\p{L}\p{N}]{2}/u.test(n)?n:(u.un||"").replace("@","")||"Unknown"};
setT("#hdate",new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"2-digit"}).replace(/\//g,"."));
let sy=scrollY,px=0,py=0,tx=0,ty=0,locked=false,raf=0;
const need=()=>{if(!raf)raf=requestAnimationFrame(frame)};
const hero={el:$("#hero"),wn:$("#hwn"),top:0,span:1};
function orbHTML(u){
  const lead=false;
  return `<button class="orb ld offline rvs ${u.kind}${lead?" lead":""}" style="--i:${Math.min(u.rank-1,9)}" id="u${u.id}" data-id="${u.id}" aria-label="Open profile">
    <span class="orb-ring"></span>
    <span class="orb-ph"><img decoding="async" alt="" src="${AV}" onload="this.classList.add('ok')" onerror="this.classList.add('ok')"></span>
    <span class="orb-dot"></span>
    
    <span class="orb-nm">&nbsp;</span>
  </button>`;
}
function phHTML(kind,rank){
  return `<div class="orb ${kind} placeholder rvs" style="--i:${Math.min(rank-1,9)}" aria-hidden="true">
    <span class="orb-ring"></span>
    <span class="orb-ph"></span>
    <b class="orb-rk">#${pad(rank)}</b>
    <span class="orb-nm">Open slot</span>
  </div>`;
}
function buildGrid(elId,kind,max){
  const box=document.getElementById(elId);if(!box)return;
  const list=people.filter(u=>u.kind===kind);
  let html=list.map(orbHTML).join("");
  const sec=box.closest("section");if(sec)sec.hidden=!list.length;
  box.innerHTML=html;
}
buildGrid("gauth","a",CFG.AUTH_MAX);
buildGrid("gmw","mw",CFG.MW_MAX);
buildGrid("gw","w",CFG.W_MAX);
function yOfPerson(u){
  const el=document.getElementById("u"+u.id);if(!el)return scrollY;
  const r=el.getBoundingClientRect();
  return scrollY+r.top-innerHeight/2+r.height/2;
}
function layout(){
  if(hero.el){hero.top=hero.el.offsetTop;hero.span=Math.max(1,hero.el.offsetHeight-innerHeight)}
  paintLogos();measureAbout();
}
const FAM='"Barlow Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif';
let logoKey="";
function paintLogo(cv){
  if(!cv||!cv.parentElement)return;
  const W=Math.max(1,cv.parentElement.clientWidth||innerWidth),H=Math.max(1,cv.parentElement.clientHeight||innerHeight);
  const dpr=Math.min(devicePixelRatio||1,1.5),SY=1.45,T="WNTD";
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const x=cv.getContext("2d");if(!x)return;
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  let fs=Math.min(W*.46,H*.54);
  x.font=`800 ${fs}px ${FAM}`;
  let w=x.measureText(T).width;const maxW=W*.9;
  if(w>maxW){fs*=maxW/w;x.font=`800 ${fs}px ${FAM}`}
  const m=x.measureText(T),asc=m.actualBoundingBoxAscent||fs*.7,desc=m.actualBoundingBoxDescent||0,by=(asc-desc)/2;
  x.textAlign="center";x.textBaseline="alphabetic";
  x.save();x.translate(W/2,H/2-H*.04);x.scale(1,SY);
  const OFF=30000;
  x.fillStyle="#9a9aa0";x.shadowColor="rgba(255,255,255,.3)";x.shadowBlur=fs*.16*dpr;x.shadowOffsetX=OFF*dpr;x.shadowOffsetY=0;
  x.fillText(T,-OFF,by);x.fillText(T,-OFF,by);
  x.shadowColor="rgba(255,255,255,.65)";x.shadowBlur=fs*.05*dpr;x.fillText(T,-OFF,by);
  const g=x.createLinearGradient(0,by-asc,0,by+desc);
  g.addColorStop(0,"#fff");g.addColorStop(.3,"#e6e6ea");g.addColorStop(.52,"#8e8e98");g.addColorStop(.6,"#f1f1f4");g.addColorStop(.85,"rgba(150,150,160,.3)");g.addColorStop(1,"rgba(90,90,100,0)");
  x.fillStyle=g;x.shadowColor="rgba(255,255,255,.5)";x.shadowBlur=fs*.03*dpr;x.shadowOffsetX=0;
  x.fillText(T,0,by);
  x.restore();
}
function paintLogos(){paintLogo($("#hcv"));paintLogo($("#icv"))}
function scrollToY(y,instant){if(instant){cancelGlide();try{scrollTo({top:Math.max(0,y),behavior:"instant"})}catch(e){scrollTo(0,y)}need()}else glide(y)}
addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||locked)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;need()},{passive:true});
const sm=k=>k*k*(3-2*k);
const H={cv:$("#hcv"),img:$("#himg"),dark:$("#hdark"),rv:$$("#hero .rv"),lastUi:-1};
function renderHero(){
  if(!hero.el)return;
  const p=clamp((sy-hero.top)/hero.span,0,1);
  if(sy>hero.top+hero.span+innerHeight)return;
  const sc=1+Math.pow(p,1.4)*1.5,o=1-clamp((p-.25)/.55,0,1);
  if(H.cv){H.cv.style.transform=`scale(${sc.toFixed(3)})`;H.cv.style.opacity=o.toFixed(3)}
  if(H.img)H.img.style.transform=`scale(${(1+p*.14).toFixed(3)}) translate3d(0,${(p*-3).toFixed(2)}%,0)`;
  if(H.dark)H.dark.style.opacity=clamp((p-.5)/.5,0,1).toFixed(3);
  hero.wn.style.transform=`rotateX(${(-py*3).toFixed(2)}deg) rotateY(${(px*4).toFixed(2)}deg)`;
  if(document.body.classList.contains("live")){
    const ui=+(1-clamp(p/.22,0,1)).toFixed(2);
    if(ui!==H.lastUi){H.lastUi=ui;H.rv.forEach(x=>{x.style.transition=p>.001?"none":"";x.style.opacity=ui})}
  }
}
let lastT=0;
function frame(now){
  raf=0;let more=false;now=now||performance.now();
  const dt=Math.min(.05,(now-(lastT||now-16.7))/1000);lastT=now;
  const target=scrollY,diff=target-sy;
  if(Math.abs(diff)<.12)sy=target;else{sy+=diff*(1-Math.exp(-dt*16));more=true}
  const kp=1-Math.exp(-dt*5);px+=(tx-px)*kp;py+=(ty-py)*kp;
  if(Math.abs(tx-px)>.003||Math.abs(ty-py)>.003)more=true;
  renderHero();renderAbout();
  if(more)need();else lastT=0;
}
const gl={raf:0,last:0};
const cancelGlide=()=>{if(gl.raf){cancelAnimationFrame(gl.raf);gl.raf=0}};
function glide(y,ms){
  cancelGlide();
  const y0=scrollY,dy=Math.max(0,y)-y0;if(Math.abs(dy)<1)return;
  if(rm){scrollTo(0,y0+dy);need();return}
  const dur=ms||clamp(420+Math.abs(dy)*.3,480,950),t0=performance.now();gl.last=y0;
  const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  const step=now=>{
    if(Math.abs(scrollY-gl.last)>3){gl.raf=0;return}   
    const k=clamp((now-t0)/dur,0,1),yy=y0+dy*ease(k);gl.last=yy;
    scrollTo({top:yy,behavior:"instant"});need();
    if(k<1)gl.raf=requestAnimationFrame(step);else gl.raf=0;
  };
  gl.raf=requestAnimationFrame(step);
}
addEventListener("touchstart",cancelGlide,{passive:true,capture:true});
addEventListener("wheel",cancelGlide,{passive:true,capture:true});
addEventListener("scroll",need,{passive:true});
addEventListener("resize",()=>{layout();need()});
document.addEventListener("click",e=>{
  const pl=e.target.closest&&e.target.closest(".pill[data-id]");if(pl){openFile(pl.dataset.id);return}
  const c=e.target.closest&&e.target.closest(".orb[data-id]");
  if(c){openFile(c.dataset.id);return}
  const nb=e.target.closest("[data-nav]");if(nb){nav(+nb.dataset.nav);return}
  if(e.target.id==="pmb"||e.target.closest("#px"))closeFile();
});
function setImg(im,src){if(im&&im.getAttribute("src")!==src){im.classList.remove("ok");im.src=src}}
function paint(u){
  const el=document.getElementById("u"+u.id);if(!el)return;
  ["online","idle","dnd","offline"].forEach(c=>el.classList.remove(c));el.classList.add(u.s||"offline");
  if((u.s&&u.name)||u.nt)el.classList.remove("ld");
  const nm=el.querySelector(".orb-nm");if(nm)nm.textContent=cn(u);
  if(u.img)setImg(el.querySelector("img"),u.img);
}
function stats(){
  setT("#hT",people.length);
  const on=people.filter(u=>u.s&&u.s!=="offline").length;
  setT("#hO",on);document.title=(on?`(${on}) `:"")+"WNTD";
  setT("#hS",CFG.servers.length);
  paintPills();
}
async function refresh(){
  await Promise.all(people.map(async u=>{
    try{
      const r=await(await fetch("https://api.lanyard.rest/v1/users/"+u.id)).json();
      if(!r.success)throw 0;
      const d=r.data,du=d.discord_user,s=d.discord_status,a=(d.activities||[]).find(x=>x.type===4)||(d.activities||[])[0],name=du.global_name||du.username,old=u.s;
      Object.assign(u,{name,un:"@"+du.username,s,act:a?(a.type===4?(a.state||"-"):a.name):"-",
        img:du.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${du.avatar}.${String(du.avatar).startsWith("a_")?"gif":"png"}?size=256`:AV});
      if(old!==undefined&&old!==s&&s==="online")toast(`${name} is now online`);
    }catch(e){u.nt=!u.un}
    try{paint(u)}catch(e){}
  }));
  stats();if(openId)fillFile(byId(openId),true);
}
let openId=null,lastFocus=null,hOpen=null,smOpen=-1;
const lockBg=on=>{locked=on||hOpen!==null||openId!==null||smOpen>=0;document.documentElement.classList.toggle("lock",locked);const p=$("#page");if(p)p.inert=locked;if(!locked)need()};
let photoSrc="",photoTok=0;
function resetPhoto(){photoSrc="";photoTok++;const box=$("#pph");if(box)box.querySelectorAll("img").forEach(x=>x.remove())}
function setPhoto(src){
  const box=$("#pph");if(!box||!src||src===photoSrc)return;
  photoSrc=src;const tok=++photoTok;
  const im=new Image();im.alt="";im.decoding="async";
  im.onerror=()=>{if(im.getAttribute("src")!==AV)im.src=AV;else im.remove()};
  im.src=src;
  const show=()=>{
    if(tok!==photoTok)return;
    const olds=[...box.querySelectorAll("img")];
    box.insertBefore(im,box.firstChild);
    requestAnimationFrame(()=>requestAnimationFrame(()=>im.classList.add("ok")));
    setTimeout(()=>olds.forEach(x=>x.remove()),750);
  };
  (im.decode?im.decode():Promise.reject()).then(show,show);
}
function setOrigin(id){
  const f=$("#pm .dos"),c=document.getElementById("u"+id);if(!f)return;
  let ox=0,oy=0;
  if(c){const r=c.getBoundingClientRect();if(r.width&&r.height){
    ox=clamp((r.left+r.width/2-innerWidth/2)*.4,-innerWidth*.3,innerWidth*.3);
    oy=clamp((r.top+r.height/2-innerHeight/2)*.4,-innerHeight*.3,innerHeight*.3)}}
  f.style.setProperty("--ox",ox.toFixed(1)+"px");f.style.setProperty("--oy",oy.toFixed(1)+"px");
}
const CNT={ns:"wntd-registry",base:2983};
async function counter(key,inc){
  try{const r=await tmo(fetch("https://api.counterapi.dev/v1/"+CNT.ns+"/"+key+(inc?"/up":"/")).then(x=>x.json()),5000);
    const n=r&&(r.count!=null?r.count:r.value);if(typeof n==="number")return n}catch(e){}
  try{const r=await tmo(fetch("https://abacus.jasoncameron.dev/"+(inc?"hit":"get")+"/"+CNT.ns+"/"+key).then(x=>x.json()),5000);
    if(r&&typeof r.value==="number")return r.value}catch(e){}
  return null;
}
async function bumpViews(u){
  const el=$("#pviews");if(!el)return;el.textContent="—";
  let seen=false;try{seen=sessionStorage.getItem("wv:"+u.id)==="1"}catch(e){}
  const n=await counter("view-"+u.id,!seen);
  if(n==null||openId!==u.id)return;
  el.textContent=num(n);
  if(!seen)try{sessionStorage.setItem("wv:"+u.id,"1")}catch(e){}
}
const BANFB="img/banner.gif";
function getBanner(u){
  if(u.banner||u.bt)return;u.bt=1;
  fetch("https://dcdn.dstn.to/profile/"+u.id).then(r=>r.json()).then(d=>{
    const b=d&&d.user&&d.user.banner;if(!b)return;
    u.banner=`https://cdn.discordapp.com/banners/${u.id}/${b}.${String(b).startsWith("a_")?"gif":"png"}?size=1024`;
    if(openId===u.id)fillFile(u,true);
  }).catch(()=>{});
}
function fillFile(u,quiet){
  if(!u)return;
  const st=u.s||"offline",box=$("#pm .dos");
  setPhoto(u.img||AV);
  setT("#pn",cn(u));setT("#pu",u.un||"");setT("#pid",u.id);
  setT("#prk",TN[u.kind]||"Wanted");setT("#pcase","");setT("#pghost","");
  {const r=String(u.reason||"").trim(),pr=$("#pr");if(pr){pr.textContent=r;const row=pr.parentElement;if(row)row.hidden=!/[\p{L}\p{N}]{2}/u.test(r)}}
  setT("#ps",LABEL[st]||"Offline");$("#pm .ppill").className="ppill "+st;
  if(box){["online","idle","dnd","offline"].forEach(c=>box.classList.remove(c));box.classList.add(st)}
  if(box)box.dataset.k=u.kind;getBanner(u);
  const ban=$("#tmban");if(ban)ban.style.backgroundImage=`url("${u.banner||BANFB}")`;
  const act=u.act&&u.act!=="-"?u.act:"";
  const pa=$("#pa");
  if(pa){pa.textContent=act;const row=pa.parentElement;if(row)row.hidden=!act}
  if(!quiet){setUrl("/"+encodeURIComponent(slugOf(u)));bumpViews(u)}
}
function openFile(id){
  const u=byId(id);if(!u||openId===id)return;
  openId=id;lastFocus=document.activeElement;
  const m=$("#pm"),f=$("#pm .dos");
  resetPhoto();fillFile(u);
  if(coarse&&navigator.vibrate)navigator.vibrate(8);
  lockBg(true);
  f.style.transition="none";setOrigin(id);void f.offsetWidth;f.style.transition="";
  requestAnimationFrame(()=>{
    if(openId!==id)return;
    m.classList.add("on");m.setAttribute("aria-hidden","false");
    setTimeout(()=>{const x=$("#px");if(x&&openId)x.focus({preventScroll:true})},260);
  });
}
function closeFile(){
  if(!openId)return;const id=openId;openId=null;
  setOrigin(id);
  const m=$("#pm");m.classList.remove("on");m.setAttribute("aria-hidden","true");
  setTimeout(()=>{if(!openId)lockBg(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}},140);
  setUrl("/");
}
function nav(d){
  if(!openId)return;
  const i=people.findIndex(u=>u.id===openId),u=people[(i+d+people.length)%people.length];
  openId=u.id;fillFile(u);
  const f=$("#pm .dos");f.style.setProperty("--dir",d);f.classList.remove("sw");void f.offsetWidth;f.classList.add("sw");
  scrollToY(yOfPerson(u),true);sy=scrollY;
}
async function clip(txt){try{await navigator.clipboard.writeText(txt)}catch(e){const t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(_){}t.remove()}}
async function copyLink(){const u=byId(openId);if(!u)return;await clip((web?location.origin:"")+"/"+encodeURIComponent(slugOf(u)));toast("Link copied")}
async function copyId(){const b=$("#pci");await clip(openId);if(!b)return;b.textContent="Copied";clearTimeout(b._t);b._t=setTimeout(()=>b.textContent="Copy ID",1400)}
addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(smOpen>=0)closeSv();else if(hOpen!==null)closeHos();else closeFile();return}
  if(!openId||hOpen!==null||smOpen>=0)return;
  if(e.key==="ArrowRight")nav(1);else if(e.key==="ArrowLeft")nav(-1);
});
(()=>{let sx=0,sy2=0;const m=$("#pm");if(!m)return;
  m.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy2=e.touches[0].clientY},{passive:true});
  m.addEventListener("touchend",e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy2;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*2)nav(dx<0?1:-1)},{passive:true})})();
function openDeep(){
  const u=findDeep();
  if(u){scrollToY(yOfPerson(u),true);sy=scrollY;need();setTimeout(()=>openFile(u.id),500)}
  else{toast("No profile for @"+DEEP+" yet");setUrl("/")}
}
const HL=Array.isArray(window.HOS)?window.HOS:[];
const LOCK='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const hmed=(p,full)=>p.video?`<video src="${esc(p.video)}${full?"":"#t=0.6"}" playsinline ${full?"controls autoplay loop":'muted preload="metadata"'}></video>`:p.image?`<img alt="" src="${esc(p.image)}">`:`<div class="hx">✝</div>`;
const gh=$("#ghos");
if(gh){
  gh.innerHTML=HL.length?HL.map((p,i)=>`<button class="hcard" data-h="${i}" aria-label="Open sealed post"><div class="ph">${hmed(p,false)}<b class="rk">H-${pad(i+1)}</b><span class="lk">${LOCK}</span></div><div class="info"><div class="nm">Sealed post</div><span class="un">Tap to open</span></div></button>`).join(""):
    `<div class="empty">${LOCK}<b>wala pa ney tanginamo</b><small>soon</small></div>`;
  gh.addEventListener("click",e=>{const c=e.target.closest("[data-h]");if(c)openHos(+c.dataset.h)});
}
let owner=null;
async function getOwner(){if(owner)return owner;try{const r=await(await fetch("https://api.lanyard.rest/v1/users/"+CFG.owner)).json(),d=r.data.discord_user;owner={name:d.global_name||d.username,img:d.avatar?`https://cdn.discordapp.com/avatars/${CFG.owner}/${d.avatar}.png?size=64`:AV}}catch(e){owner={name:"OWNER",img:AV}}return owner}
const XB='<button class="x" id="hx" aria-label="Close"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
let curHosRestore=null;
function armHosVideo(v){
  if(!v)return;
  let ducked=false;
  const duck=()=>{
    if(ducked)return;ducked=true;
    if(musicOn&&!au.muted){hosHold=true;fadeVol(0,350);setTimeout(()=>{if(hosHold)try{au.pause()}catch(e){}},360)}
  };
  const restore=()=>{
    if(!ducked)return;ducked=false;
    if(hosHold){
      hosHold=false;
      if(!userOff)try{Promise.resolve(au.play()).then(()=>fadeVol(CFG.volume,700)).catch(()=>ui())}catch(e){}
    }
  };
  v.addEventListener("play",duck);
  v.addEventListener("playing",duck);
  v.addEventListener("pause",restore);
  v.addEventListener("ended",restore);
  curHosRestore=restore;
  const p=v.play();if(p&&p.catch)p.catch(()=>{});
}
function openHos(i){
  const p=HL[i];if(!p)return;hOpen=i;lastFocus=document.activeElement;
  $("#hbox").innerHTML=`${XB}<div class="seal"><div class="lk big">${LOCK}</div><div class="mt">H-${pad(i+1)} · Sealed</div><p>buksan mo para makita mo, tanginamo.</p><button class="btn" id="unseal">Unseal</button></div>`;
  lockBg(true);$("#hm").classList.add("on");$("#hm").setAttribute("aria-hidden","false");
  $("#unseal").onclick=async()=>{
    const o=await getOwner();if(hOpen!==i)return;
    $("#hbox").innerHTML=`${XB}<div class="rev">${p.video||p.image?`<div class="hmed">${hmed(p,true)}</div>`:""}<div class="hbd"><div class="mt">H-${pad(i+1)}${p.date?" · "+esc(p.date):""}</div>${p.name?`<div class="mn">${esc(p.name)}</div>`:""}${p.note?`<p class="hn">${esc(p.note)}</p>`:""}<div class="by"><img alt="" src="${o.img}"><span>Posted by <b>${esc(o.name)}</b></span></div></div></div>`;
    $("#hx").onclick=closeHos;
    if(p.video){const vEl=$("#hbox").querySelector(".hmed video");if(vEl)armHosVideo(vEl)}
  };
  $("#hx").onclick=closeHos;$("#unseal").focus({preventScroll:true});
}
function closeHos(){
  if(curHosRestore){curHosRestore();curHosRestore=null}
  hOpen=null;$("#hm").classList.remove("on");$("#hm").setAttribute("aria-hidden","true");
  lockBg(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
  setTimeout(()=>{if(hOpen===null)$("#hbox").innerHTML=""},700);
}
const hmb=$("#hmb");if(hmb)hmb.addEventListener("click",closeHos);
const ARR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const num=n=>Math.round(n).toLocaleString("en-US");
const svBox=$("#gs");
function swapImg(box,src){
  if(!box||!src||box._src===src)return;box._src=src;const tok=box._tk=(box._tk||0)+1;
  const im=new Image();im.alt="";im.decoding="async";
  im.onerror=()=>{if(im.getAttribute("src")!==AV)im.src=AV;else im.remove()};
  im.src=src;
  const show=()=>{if(tok!==box._tk)return;const olds=[...box.querySelectorAll("img")];box.appendChild(im);
    requestAnimationFrame(()=>requestAnimationFrame(()=>im.classList.add("ok")));setTimeout(()=>olds.forEach(x=>x.remove()),700)};
  (im.decode?im.decode():Promise.reject()).then(show,show);
}
const svCard=(s,i,n)=>`<a class="sv ${s.plug?"plug":"main"}" id="s${s.code}" data-i="${i}" href="https://discord.gg/${encodeURIComponent(s.code)}" target="_blank" rel="noopener" aria-label="Join ${esc(s.label)}">
<span class="sv-sp"></span>
<span class="sv-ico"><b>${esc(String(s.label).trim().charAt(0).toUpperCase())}</b></span>
<span class="sv-tx">
<span class="sv-tg">${s.plug?"plug":"main"} · ${pad(i+1)}</span>
<h3 class="sv-nm">${esc(s.label)}</h3>
<span class="sv-ln"><span class="stt"><i class="dot"></i><b class="n1">—</b> online</span><span class="sv-sepd"></span><span class="stt2"><b class="n2">—</b> members</span></span>
<span class="sv-ow"><span class="sv-oa"></span><span class="sv-ot">owner · <b>—</b></span></span>
</span>
<span class="sv-go">${ARR}</span></a>`;
function svSummary(){
  const ok=CFG.servers.filter(s=>s.mem!=null);if(!ok.length)return;
  setT("#svsum",`${CFG.servers.length} server${CFG.servers.length>1?"s":""} · ${num(ok.reduce((a,s)=>a+(s.on||0),0))} online now · ${num(ok.reduce((a,s)=>a+(s.mem||0),0))} members`);
}
const dUrl=(u,sz)=>u&&u.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${String(u.avatar).startsWith("a_")?"gif":"png"}?size=${sz||256}`:AV;
const tmo=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
async function userInfo(id){
  if(!id)return null;
  try{const r=await tmo(fetch("https://api.lanyard.rest/v1/users/"+id).then(x=>x.json()),6000);
    if(r&&r.success){const d=r.data,u=d.discord_user;return{id:u.id,name:u.global_name||u.username,un:"@"+u.username,st:d.discord_status||null,img:dUrl(u,512)}}}catch(e){}
  try{const r=await tmo(fetch("https://dcdn.dstn.to/profile/"+id).then(x=>x.json()),6000);
    const u=r&&r.user;if(u&&u.id)return{id:u.id,name:u.global_name||u.username,un:"@"+u.username,st:null,img:dUrl(u,512)}}catch(e){}
  try{const r=await tmo(fetch("https://discordlookup.mesavirep.xyz/v1/user/"+id).then(x=>x.json()),6000);
    if(r&&r.id){const l=r.avatar&&r.avatar.link;return{id:r.id,name:r.global_name||r.username,un:"@"+r.username,st:null,img:l||AV}}}catch(e){}
  return null;
}
const SMX=$("#sm"),SMC=$("#smc");
const smSet=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
function fillSv(s,fresh){
  if(!SMX||!SMC||!s)return;
  const o=s.o||{},st=o.st||"",bn=s.bn||s.icon||"";
  SMC.className="smc "+(s.plug?"plug ":"main ")+(st||"offline")+(st?"":" nost");
  const bx=$("#smbn");
  if(bx){if(bn)bx.style.setProperty("--bn",`url("${bn}")`);else bx.style.removeProperty("--bn");bx.classList.toggle("ic",!s.bn&&!!s.icon)}
  smSet("smt",s.plug?"Plug":"Main");smSet("smct",pad((s.i||0)+1)+" / "+pad(CFG.servers.length));
  smSet("smon",o.name||(s.owner?"Owner":"No owner set"));
  smSet("smun",o.un||"");
  smSet("smn",s.name||s.label);
  const ds=$("#smds");if(ds){ds.textContent=s.desc||"";ds.hidden=!s.desc}
  smSet("smo1",s.on!=null?num(s.on):"—");smSet("smo2",s.mem!=null?num(s.mem):"—");
  const j=$("#smj");if(j)j.href="https://discord.gg/"+encodeURIComponent(s.code);
  const pf=$("#smpf");if(pf){if(o.id){pf.href="https://discord.com/users/"+o.id;pf.hidden=false}else pf.hidden=true}
  const ico=$("#smico");if(ico){const b=ico.querySelector("b");if(b)b.textContent=String(s.label).trim().charAt(0).toUpperCase();if(s.icon)swapImg(ico,s.icon)}
  swapImg($("#smph"),o.img||AV);
}
function openSv(i){
  const s=CFG.servers[i];if(!s||!SMX)return;
  smOpen=i;lastFocus=document.activeElement;
  const ph=$("#smph");if(ph){ph.querySelectorAll("img").forEach(x=>x.remove());ph._src=""}
  const ico=$("#smico");if(ico){ico.querySelectorAll("img").forEach(x=>x.remove());ico._src=""}
  fillSv(s,true);
  SMX.classList.add("on");SMX.setAttribute("aria-hidden","false");lockBg(true);
  const j=$("#smj");if(j)try{j.focus({preventScroll:true})}catch(e){}
  if(s.o===undefined&&!s.ol)loadOwner(s,null);
}
function closeSv(){
  if(smOpen<0)return;
  smOpen=-1;if(SMX){SMX.classList.remove("on");SMX.setAttribute("aria-hidden","true")}
  lockBg(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
}
if(SMX){
  const k=$("#smk"),b=$("#smb");
  if(k)k.addEventListener("click",closeSv);
  if(b)b.addEventListener("click",closeSv);
}
if(svBox){
  svBox.innerHTML='<div class="sv-track" id="svt"><div class="sv-set" id="svA">'+CFG.servers.map((s,i)=>(s.i=i,svCard(s,i,CFG.servers.length))).join("")+'</div><div class="sv-set cl" aria-hidden="true"></div><div class="sv-set cl" aria-hidden="true"></div></div>';
  if(!coarse)svBox.addEventListener("pointermove",e=>{
    const c=e.target.closest&&e.target.closest(".sv");if(!c)return;
    const r=c.getBoundingClientRect();
    c.style.setProperty("--mx",(e.clientX-r.left).toFixed(0)+"px");c.style.setProperty("--my",(e.clientY-r.top).toFixed(0)+"px");
  },{passive:true});
}
let mirT=0;
function sizeSv(){const a=$("#svA"),t=$("#svt");if(!a||!t)return;const w=a.offsetWidth;if(w){t.style.setProperty("--w",w+"px");t.style.setProperty("--dur",Math.max(18,w/34).toFixed(1)+"s")}}
function mirrorSv(delay){
  clearTimeout(mirT);
  mirT=setTimeout(()=>{
    const a=$("#svA");if(!a)return;
    $$("#svt .sv-set.cl").forEach(c=>{
      if(c.matches(":hover")||c.querySelector(".sv:focus-visible"))return;
      c.innerHTML=a.innerHTML.replace(/ id="s[^"]*"/g,"").replace(/<a /g,'<a tabindex="-1" ');
    });
    sizeSv();
  },delay==null?300:delay);
}
addEventListener("resize",()=>sizeSv());
mirrorSv(0);
async function loadOwner(s,inviter){
  if(s.ol)return;s.ol=true;
  try{
    let o=await userInfo(s.owner);
    if(!o&&inviter&&inviter.id)o={id:inviter.id,name:inviter.global_name||inviter.username,un:"@"+inviter.username,st:null,img:dUrl(inviter,512)};
    if(!o&&s.owner)o={id:s.owner,name:"Owner",un:"",st:null,img:AV};
    if(o)s.o=o;
    const el=document.getElementById("s"+s.code);
    if(el&&s.o){const om=el.querySelector(".sv-ot b");if(om)om.textContent=s.o.name;swapImg(el.querySelector(".sv-oa"),s.o.img)}
    if(smOpen===s.i)fillSv(s);
  }catch(e){}
  s.ol=false;mirrorSv(250);
}
async function loadServer(s,first){
  const el=document.getElementById("s"+s.code);let d=null;
  try{d=await tmo(fetch(`https://discord.com/api/v9/invites/${s.code}?with_counts=true`).then(x=>x.json()),8000)}catch(e){}
  if(d&&d.guild){
    const g=d.guild;s.name=g.name;
    if(!s.owner){const m=(CFG.ownersByName||[]).find(x=>x[0].test(g.name));if(m)s.owner=m[1]}
    const icon=g.icon?`https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=256`:"";
    const bn=g.banner?`https://cdn.discordapp.com/banners/${g.id}/${g.banner}.png?size=1024`:g.splash?`https://cdn.discordapp.com/splashes/${g.id}/${g.splash}.png?size=1024`:"";
    s.icon=icon;s.bn=bn;
    if(d.approximate_member_count!=null){s.on=d.approximate_presence_count||0;s.mem=d.approximate_member_count}
    if(el){
      el.querySelector(".sv-nm").textContent=g.name;
      el.setAttribute("aria-label","Open "+g.name);
      if(icon)swapImg(el.querySelector(".sv-ico"),icon);
      if(bn){el.style.setProperty("--bn",`url("${bn}")`);el.classList.remove("ic")}
      else if(icon){el.style.setProperty("--bn",`url("${icon}")`);el.classList.add("ic")}
      if(s.mem!=null){
        const n1=el.querySelector(".n1"),n2=el.querySelector(".n2");el.querySelector(".stt").classList.add("online");
        if(first){countUp(n1,s.on,num,1400);countUp(n2,s.mem,num,1600)}else{n1.textContent=num(s.on);n2.textContent=num(s.mem)}
      }
    }
    svSummary();
  }
  s.i=CFG.servers.indexOf(s);
  if(smOpen===s.i)fillSv(s);
  await loadOwner(s,d&&d.inviter);
  mirrorSv(first?1900:250);
}
CFG.servers.forEach(s=>loadServer(s,true));
setInterval(()=>CFG.servers.forEach(s=>loadServer(s,false)),60000);
const io="IntersectionObserver"in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -6% 0px"}):null;
$$(".rvs").forEach(el=>io?io.observe(el):el.classList.add("in"));
const au=new Audio();au.loop=!(CFG.musicHead>0);au.preload="auto";au.src=CFG.music;au.volume=0;
const dock=$("#dock"),mute=$("#mute"),vol=$("#vol");
let userOff=false,introOn=true,fadeRaf=0,musicWanted=false,musicOn=false,fading=false,hosHold=false;
const HEAD=CFG.musicHead||0;
if(vol)vol.value=CFG.volume*100;
au.addEventListener("loadedmetadata",()=>{try{if(au.currentTime<HEAD)au.currentTime=HEAD}catch(e){}});
const paintVol=()=>{if(vol)vol.style.setProperty("--v",vol.value+"%")};
function ui(){const on=!au.paused&&!au.muted&&(au.volume>0||fading);if(dock){dock.classList.toggle("off",!on);dock.classList.toggle("hint",musicWanted&&!musicOn&&!userOff)}if(mute)mute.setAttribute("aria-pressed",String(!on));paintVol()}
function fadeVol(to,ms){
  cancelAnimationFrame(fadeRaf);const from=au.volume,t0=performance.now();fading=true;ui();
  (function f(n){const k=clamp((n-t0)/ms,0,1),e=1-Math.pow(1-k,2.2);au.volume=clamp(lerp(from,to,e),0,1);if(vol)vol.value=au.volume*100;paintVol();if(k<1)fadeRaf=requestAnimationFrame(f);else{fading=false;ui()}})(t0);
}
function playMusic(){
  au.muted=false;au.volume=0;
  try{if(au.currentTime<HEAD)au.currentTime=HEAD}catch(e){}
  const p=au.play();
  return Promise.resolve(p).then(()=>{musicOn=true;fadeVol(CFG.volume,CFG.fadeIn||700);ui()});
}
function startMusic(){
  if(musicOn)return;musicWanted=true;introOn=false;userOff=false;
  playMusic().catch(()=>ui());ui();
}
function resume(){
  if(ac&&ac.state==="suspended")ac.resume().catch(()=>{});
  if(userOff)return;
  if(musicWanted&&!musicOn){playMusic().catch(()=>{});return}
  if(!musicOn)return;
  if(au.paused)au.play().then(ui).catch(()=>{});else if(au.muted){au.muted=false;ui()}
}
["pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,resume,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)resume()});
au.addEventListener("playing",ui);au.addEventListener("volumechange",ui);
au.addEventListener("pause",()=>{ui();if(musicOn&&!userOff&&!document.hidden&&!au.ended&&!hosHold)setTimeout(resume,400)});
au.addEventListener("ended",()=>{try{au.currentTime=HEAD}catch(e){}if(!userOff)au.play().then(ui).catch(()=>{})});
if(mute)mute.onclick=()=>{
  if(!musicOn){userOff=false;musicWanted=true;introOn=false;playMusic().catch(ui);return}
  if(au.paused){userOff=false;au.muted=false;au.play().then(ui).catch(ui)}else{au.muted=!au.muted;userOff=au.muted;ui()}
};
if(vol)vol.oninput=()=>{au.volume=vol.value/100;if(au.volume>0){au.muted=false;userOff=false}ui()};
ui();
function toast(msg){
  const box=$("#toasts");if(!box)return;const el=document.createElement("div");el.className="toast";el.append(msg);box.appendChild(el);
  while(box.children.length>3)box.firstChild.remove();
  setTimeout(()=>{el.classList.add("out");setTimeout(()=>el.remove(),450)},3200);
}
function countUp(el,to,fmt,ms=1800){
  if(!el)return;if(rm){el.textContent=fmt(to);return}
  const t0=performance.now();(function f(n){const k=Math.min(1,(n-t0)/ms);el.textContent=fmt(to*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)})(t0);
}
const bgA=$("#bgA"),bgB=$("#bgB"),XF=2.4;
let bgStarted=false,bgSwapped=false;
function bgPlay(v,cls){
  if(!v)return;
  const go=()=>{const p=v.play();if(p&&p.then)p.then(()=>v.classList.add("on")).catch(()=>{})};
  go();["pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,()=>{if(v.paused&&v.classList.contains("want"))go()},{passive:true,once:true}));
  v.classList.add("want");
}
function bgSwap(){
  if(bgSwapped||!bgB)return;bgSwapped=true;
  try{bgB.currentTime=0}catch(e){}
  const p=bgB.play();
  Promise.resolve(p).then(()=>{bgB.classList.add("on");bgA.classList.remove("on");setTimeout(()=>{try{bgA.pause()}catch(e){}},XF*1000+300)}).catch(()=>{bgSwapped=false});
}
function startBg(fast){
  if(bgStarted||!bgA||rm)return;bgStarted=true;
  if(fast){bgA.style.transitionDuration="1.3s";setTimeout(()=>{bgA.style.transitionDuration=""},1600)}
  try{bgA.currentTime=0}catch(e){}
  bgPlay(bgA);
  bgA.addEventListener("timeupdate",()=>{const d=bgA.duration;if(!bgSwapped&&d&&isFinite(d)&&bgA.currentTime>=d-XF-.1)bgSwap()});
}
const ab={p:$("#abp"),t:$(".ab-t"),words:[],top:0,h:1,tt:0,last:-1,lt:-1};
function buildAbout(){
  if(!ab.p)return;
  const out=[];
  for(const n of [...ab.p.childNodes]){
    if(n.nodeType===3){
      const f=document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(" ");return}const sp=document.createElement("span");sp.className="w";sp.textContent=w;f.append(sp);out.push(sp)});
      n.replaceWith(f);
    }else if(n.nodeType===1&&n.classList.contains("pw")){n.classList.add("w");out.push(n)}
  }
  ab.words=out;
}
function paintPills(){
  $$("#abp .pill").forEach(b=>{const u=byId(b.dataset.id);if(u&&(u.name||u.un))b.textContent=cn(u)});
  measureAbout();
}
function measureAbout(){
  if(!ab.p)return;
  ab.top=ab.p.getBoundingClientRect().top+scrollY;ab.h=ab.p.offsetHeight||1;
  if(ab.t)ab.tt=ab.t.getBoundingClientRect().top+scrollY;
  ab.last=-1;ab.lt=-1;
}
function renderAbout(){
  if(!ab.words.length)return;
  const vh=innerHeight;
  if(sy>ab.top+ab.h+vh||sy+vh<ab.tt-vh*.2)return;
  if(ab.t){const tp=clamp((sy+vh*.94-ab.tt)/(vh*.3),0,1);if(Math.abs(tp-ab.lt)>.002){ab.lt=tp;const e=sm(tp);ab.t.style.opacity=(.16+.84*e).toFixed(3);ab.t.style.transform=e>.999?"":`translate3d(0,${((1-e)*10).toFixed(1)}px,0)`}}
  const p=clamp((sy+vh*.9-ab.top)/(vh*.4+ab.h),0,1);
  if(Math.abs(p-ab.last)<.0005)return;ab.last=p;
  const n=ab.words.length,span=5;
  for(let i=0;i<n;i++){
    const k=clamp(p*(n+span)-i,0,span)/span,e=sm(k),w=ab.words[i];
    w.style.opacity=(.16+.84*e).toFixed(3);
    w.style.transform=e>.999?"":`translate3d(0,${((1-e)*10).toFixed(1)}px,0)`;
  }
}
function writeAbout(){
  const p=$("#abp");if(!p)return;const A=people.filter(u=>u.kind==="a");
  let s="";A.forEach((u,i)=>{s+=`<span class="pw"><button class="pill" data-id="${u.id}">&mdash;</button></span>`+(i===A.length-1?"":i===A.length-2?" at ":", ")});
  p.innerHTML="WNTD is a live registry of the people we keep tabs on. Every profile shows who they are, why they're wanted, and whether they're online right now."+(A.length?" At the very top sits the Authority, the ones who run things: "+s+".":"")+" Right below them are the Most Wanted, followed by the Wanted.";
}
writeAbout();buildAbout();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let liveStarted=false;
function goLive(){
  if(liveStarted)return;liveStarted=true;
  document.body.classList.remove("intro");document.body.classList.add("live");
  document.documentElement.classList.remove("lock");locked=false;
  scrollTo(0,0);sy=0;layout();need();
  startBg();
  setTimeout(()=>{refresh().then(()=>{if(DEEP)openDeep()}).catch(()=>{})},1100);
  setInterval(refresh,30000);
}
let ac=null,mg=null;
function initAudio(){
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    ac=new C();mg=ac.createGain();mg.gain.value=.55;mg.connect(ac.destination);
    if(ac.state==="suspended")ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
function boomSound(){
  if(!ac||ac.state!=="running")return;
  const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
  o.type="sine";o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(34,t+1.3);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+1.5);
  o.connect(g);g.connect(mg);o.start(t);o.stop(t+1.6);
}
async function runIntro(){
  const I=$("#intro"),v=$("#ivid"),flash=$("#iflash"),wn=$("#iwn"),shade=$("#ishade");
  if(!I){goLive();return}
  document.documentElement.classList.add("lock");scrollTo(0,0);
  initAudio();
  let useVid=!!v&&typeof v.play==="function",muted=false;
  if(useVid){
    try{
      if(v.readyState<3)await Promise.race([new Promise(r=>{v.addEventListener("canplay",r,{once:true});v.addEventListener("error",r,{once:true})}),sleep(2500)]);
      v.muted=false;v.volume=.9;
      try{await v.play()}catch(e){v.muted=true;muted=true;await v.play()}
    }catch(e){useVid=false}
  }
  if(muted){
    const un=()=>{try{v.muted=false;v.volume=.9}catch(e){}};
    ["pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,un,{once:true,passive:true}));
  }
  I.classList.add("run");
  await (useVid?new Promise(r=>{v.addEventListener("ended",r,{once:true});v.addEventListener("error",r,{once:true});setTimeout(r,12500)}):sleep(10000));
  shade.style.transition="opacity .6s ease";shade.style.opacity="1";
  if(useVid){const v0=v.volume,t0=performance.now();(function f(n){const k=clamp((n-t0)/600,0,1);try{v.volume=v0*(1-k)}catch(e){}if(k<1)requestAnimationFrame(f)})(t0)}
  await sleep(640);
  if(useVid){try{v.pause()}catch(e){}v.style.visibility="hidden"}
  I.classList.add("clear","slam");
  shade.style.transition="opacity .5s ease";shade.style.opacity="0";
  startBg(true);
  startMusic();
  boomSound();
  wn.style.opacity=1;
  wn.animate([
    {opacity:0,transform:"scale(1.5)",filter:"blur(26px)",offset:0},
    {opacity:1,filter:"blur(5px)",offset:.45},
    {opacity:1,transform:"scale(1)",filter:"blur(0px)",offset:1}
  ],{duration:1800,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});
  setTimeout(()=>{
    flash.animate([{opacity:0},{opacity:.85,offset:.16},{opacity:0}],{duration:900,easing:"ease-out"});
    const cam=I.querySelector(".i-cam");
    if(cam)cam.animate([{transform:"translate(0,0)"},{transform:"translate(-6px,4px)"},{transform:"translate(5px,-3px)"},{transform:"translate(-3px,2px)"},{transform:"translate(0,0)"}],{duration:420});
  },600);
  await sleep(2300);
  wn.getAnimations().forEach(a=>{try{a.cancel()}catch(e){}});wn.style.opacity=1;wn.style.transform="none";wn.style.filter="none";
  goLive();
  [shade,...I.querySelectorAll(".i-vig,.i-tint,.i-red,.fx-scan,.fx-grain,.wn-wrap")].filter(Boolean).forEach(e=>e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:1500,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}));
  setTimeout(()=>I.remove(),1600);
}

stats();layout();need();
(async()=>{
  try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))])}catch(e){}
  layout();need();
  if(rm){const I=$("#intro");if(I)I.remove();introOn=false;goLive();return}
  try{await runIntro()}catch(e){console.error(e);const I=$("#intro");if(I)I.remove();introOn=false;goLive()}
})();
addEventListener("load",()=>{layout();need()});

/* ===== v8: thorn-star cursor (mouse only) ===== */
(()=>{try{
  if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
  const probe=new Image();
  probe.onload=()=>{try{start()}catch(e){}};
  probe.src="img/star.png";
  let started=false;
  function start(){
    if(started)return;started=true;
    const N=rm?0:5,el=document.createElement("div");el.id="cur";el.setAttribute("aria-hidden","true");
    el.innerHTML=Array.from({length:N},()=>'<span class="ct"><i></i></span>').join("")+'<span class="cm"><i></i></span>';
    document.body.appendChild(el);
    const trail=[...el.querySelectorAll(".ct")],main=el.querySelector(".cm");
    const pts=trail.map(()=>({x:-100,y:-100}));
    let mx=-100,my=-100,x=-100,y=-100,seen=false,run=0,hot=false;
    const HOT="a,button,[role=button],input,.orb[data-id],.pill,.sv,.hcard,.px,.nb,.pm-ar,.ph-ar,.dlink,.smc-join,.smc-pf,.sm-bk,#mute,.btn";
    const paint=()=>{
      run=0;
      x+=(mx-x)*.34;y+=(my-y)*.34;
      main.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      let px_=x,py_=y,moving=Math.abs(mx-x)>.15||Math.abs(my-y)>.15;
      trail.forEach((t,i)=>{
        const p=pts[i],k=.26-i*.03;
        p.x+=(px_-p.x)*k;p.y+=(py_-p.y)*k;
        t.style.transform=`translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) scale(${(.82-i*.12).toFixed(2)})`;
        t.style.opacity=(1-i*.2).toFixed(2);
        if(Math.abs(px_-p.x)>.15||Math.abs(py_-p.y)>.15)moving=true;
        px_=p.x;py_=p.y;
      });
      if(moving)run=requestAnimationFrame(paint);
    };
    const kick=()=>{if(!run)run=requestAnimationFrame(paint)};
    const setHot=v=>{if(v!==hot){hot=v;el.classList.toggle("hot",v)}};
    addEventListener("pointermove",e=>{
      if(e.pointerType!=="mouse")return;
      mx=e.clientX;my=e.clientY;
      if(!seen){seen=true;x=mx;y=my;pts.forEach(p=>{p.x=mx;p.y=my});document.documentElement.classList.add("hc");el.classList.add("on")}
      const t=e.target;
      setHot(!!(t&&t.closest&&t.closest(HOT))||document.body.style.cursor==="pointer");
      kick();
    },{passive:true});
    addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")el.classList.add("dn")},{passive:true,capture:true});
    addEventListener("pointerup",()=>el.classList.remove("dn"),{passive:true,capture:true});
    addEventListener("click",e=>{
      if(rm||!seen)return;
      const r=document.createElement("i");r.className="rp";r.style.left=(e.clientX-4)+"px";r.style.top=(e.clientY-4)+"px";
      r.style.position="fixed";r.style.zIndex="9998";r.style.pointerEvents="none";r.style.mixBlendMode="difference";
      document.body.appendChild(r);setTimeout(()=>r.remove(),760);
    },{passive:true,capture:true});
    document.documentElement.addEventListener("mouseleave",()=>el.classList.remove("on"));
    document.documentElement.addEventListener("mouseenter",()=>{if(seen)el.classList.add("on")});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)el.classList.remove("on")});
  }
}catch(e){}})();


/* ===== v9: hover tooltip on orbs ===== */
(()=>{try{
  const tip=document.getElementById("tip");if(!tip||coarse)return;
  const im=tip.querySelector("img"),nb=tip.querySelector("b"),sm=tip.querySelector("small"),em=tip.querySelector("em"),pill=tip.querySelector(".tp-st");
  let cur=null,tmr=0;
  const hide=()=>{cur=null;clearTimeout(tmr);tip.classList.remove("on");tip.setAttribute("aria-hidden","true")};
  const show=o=>{
    const u=byId(o.dataset.id);if(!u||!(u.name||u.un)||locked)return;
    nb.textContent=cn(u);sm.textContent=u.un||"";tip.style.setProperty("--tb",`url("${u.banner||BANFB}")`);tip.dataset.k=u.kind;getBanner(u);
    const st=u.s||"offline";em.textContent=LABEL[st]||"Offline";pill.className="tp-st "+st;
    if(im.getAttribute("src")!==(u.img||AV))im.src=u.img||AV;
    const r=(o.querySelector(".orb-ph")||o).getBoundingClientRect(),w=tip.offsetWidth||230,cx=r.left+r.width/2,x=clamp(cx,w/2+12,innerWidth-w/2-12);
    const below=r.top<110;
    tip.style.left=x.toFixed(1)+"px";tip.style.top=(below?r.bottom+12:r.top-12).toFixed(1)+"px";
    tip.style.setProperty("--ax",clamp(cx-x,-w/2+22,w/2-22).toFixed(1)+"px");
    tip.classList.toggle("bl",below);tip.classList.add("on");tip.setAttribute("aria-hidden","false");
  };
  document.addEventListener("pointerover",e=>{
    if(e.pointerType!=="mouse")return;
    const o=e.target.closest&&e.target.closest(".orb[data-id]");
    if(o===cur)return;cur=o;clearTimeout(tmr);
    if(o)tmr=setTimeout(()=>{if(cur===o)show(o)},70);else tip.classList.remove("on");
  },{passive:true});
  addEventListener("scroll",hide,{passive:true});
  document.addEventListener("click",hide,true);
}catch(e){}})();

/* ===== v9: visit counter (starts at 2,983) ===== */
(async()=>{try{
  const el=document.getElementById("vis");if(!el)return;
  let seen=false;try{seen=sessionStorage.getItem("wv-site")==="1"}catch(e){}
  el.textContent=num(CNT.base);
  const n=await counter("visits",!seen);
  if(n==null)return;
  if(!seen)try{sessionStorage.setItem("wv-site","1")}catch(e){}
  const total=CNT.base+n,go=()=>countUp(el,total,v=>num(Math.max(CNT.base,v)),1600);
  if("IntersectionObserver"in window){const o=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){o.disconnect();go()}},{threshold:.4});o.observe(el)}else el.textContent=num(total);
}catch(e){}})();

/* ===== v12: smooth wheel scroll (mouse only) ===== */
(()=>{try{
  if(coarse||rm)return;
  let wt=scrollY,wr=0;
  const max=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight);
  const step=()=>{const cur=scrollY,d=wt-cur;
    if(Math.abs(d)<.5){scrollTo({top:wt,behavior:"instant"});wr=0;return}
    scrollTo({top:cur+d*.11,behavior:"instant"});wr=requestAnimationFrame(step)};
  addEventListener("wheel",e=>{
    if(e.ctrlKey||e.defaultPrevented||locked||document.documentElement.classList.contains("lock"))return;
    e.preventDefault();cancelGlide();
    if(!wr)wt=scrollY;
    wt=clamp(wt+e.deltaY*(e.deltaMode===1?32:1)*1.15,0,max());
    if(!wr)wr=requestAnimationFrame(step);
  },{passive:false});
  addEventListener("keydown",()=>{wt=scrollY},{passive:true});
}catch(e){}})();
