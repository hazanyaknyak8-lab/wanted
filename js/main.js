/* WNTD v21 — main.js */
"use strict";
const CFG={
  music:"music.mp3",volume:0.5,owner:"1530686788824469646",
  mostWanted:[
    {id:"1530686788824469646",bounty:"₱69,000,000",threat:10,reason:"hari ng lahat"},
    {id:"1147462845315952690",bounty:"₱14,150,000",threat:6,reason:"alagad ni dope"},
    {id:"1546289969960587270",bounty:"₱9,050,000",threat:7,reason:"nanununtok ng tanga"},
    {id:"1435619294229561434",bounty:"₱1,750,000",threat:9,reason:""},
    {id:"1556911422091427910",bounty:"₱600,000",threat:8,reason:""},
    {id:"1544422656852627496",bounty:"₱500,000",threat:8,reason:""},
    {id:"1441623190412726355",bounty:"₱400,000",threat:7,reason:"."},
  ],
  wanted:[
    {id:"909977852378763264",bounty:"₱200,000",threat:4,reason:""},
    {id:"1499499066932068454",bounty:"₱696,969",threat:4,reason:"pinakamabaho"},
    {id:"1502126548096909353",bounty:"₱321,000",threat:4,reason:"nagdadamo"},
    {id:"1274984004780556371",bounty:"₱100,000",threat:4,reason:""},
  ],
  servers:[
    {label:"MAIN SERVER",code:"jG7qCDJqFt"},
    {label:"PLUG",code:"XNVgUyqUAY",plug:true},
    {label:"PLUG",code:"wrightontop",plug:true}
  ],
  /* INTRO TIMELINE (segundo ng video) */
  trailer:[],   /* walang text sa intro */
  musicAt:6.6,     /* segundo sa intro: pagbuka ng pakpak -> start ng music (6.0 = mas maaga, 7.4 = mas huli) */
  fadeIn:500,      /* gaano kabilis lumakas ang music (ms) */
  musicHead:0,     /* pinutol ko na ang 2.5s na katahimikan sa music.mp3. Kung papalitan mo ng ibang kanta na may silence sa umpisa, ilagay dito ang segundo */
  wntdAt:8.4,      /* pagbagsak ng WNTD */
  endAt:10.6       /* labas sa hero */
};
const CHARGES=[""];

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches,coarse=matchMedia("(pointer:coarse)").matches;
const pad=n=>String(n).padStart(2,"0"),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const AV="https://cdn.discordapp.com/embed/avatars/0.png";
const LABEL={online:"Online",idle:"Idle",dnd:"Do not disturb",offline:"Offline"};
const TN={mw:"Most wanted",w:"Wanted"};
const people=[...CFG.mostWanted.map((u,i)=>({...u,kind:"mw",rank:i+1})),...CFG.wanted.map((u,i)=>({...u,kind:"w",rank:i+1}))];
const byId=id=>people.find(u=>u.id===id);
const web=/^https?:$/.test(location.protocol);
try{history.scrollRestoration="manual"}catch(e){}
const setT=(sel,txt)=>{const e=$(sel);if(e)e.textContent=txt};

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
const cn=u=>{const n=(u.name||"").trim();return /[\p{L}\p{N}]{2}/u.test(n)?n:(u.un||"").replace("@","")||"Unknown"};
setT("#hdate",new Date().toLocaleDateString("en-GB",{day:"2-digit",month:"2-digit",year:"2-digit"}).replace(/\//g,"."));

/* =============== RENDER LOOP: native scroll + eased visual scroll =============== */
const STEP=.75,PAUSE=.5;
let sy=scrollY,px=0,py=0,tx=0,ty=0,locked=false,raf=0;
const need=()=>{if(!raf)raf=requestAnimationFrame(frame)};
const hero={el:$("#hero"),wn:$("#hwn"),top:0,span:1};
const tunnels=[];

function cardHTML(u){
  const lead=u.kind==="mw"&&u.rank===1;
  return `<button class="card ld offline ${u.kind}${lead?" lead":""} hid" id="u${u.id}" data-id="${u.id}" aria-label="Open profile">
  <i class="c-glow"></i>
  <div class="c-face">
    <div class="c-ph"><img decoding="async" alt="" src="${AV}" onload="this.classList.add('ok')" onerror="this.classList.add('ok')"></div>
    <b class="c-rk">#${pad(u.rank)}</b><span class="c-stt"><i class="dot"></i><span class="sl">Offline</span></span>${lead?'<span class="c-kl">hari ng kapogian</span>':""}
    <div class="c-in"><div class="c-nm">&nbsp;</div><div class="c-un">&nbsp;</div><div class="c-row"><div class="stars">${stars(u.threat)}</div><span class="c-bty">${peso(u.bounty)}</span></div></div>
    <i class="c-sh"></i><div class="c-dim"></div>
  </div></button>`;
}
const ghostName=u=>cn(u).split(/\s+/)[0].slice(0,9);
function buildTunnel(id,kind){
  const sec=document.getElementById(id);if(!sec)return null;
  const list=people.filter(u=>u.kind===kind);
  const t={sec,list,kind,world:sec.querySelector(".t-world"),ghost:sec.querySelector(".t-ghost"),cnt:sec.querySelector(".t-count"),seg:sec.querySelector(".t-seg"),prog:0,top:0,h:0,cw:340,cur:-1};
  t.world.innerHTML=list.map(cardHTML).join("");
  t.ghost.innerHTML=list.map(()=>`<div class="g"></div>`).join("");
  t.seg.innerHTML=list.map(()=>"<i></i>").join("");
  t.cards=[...t.world.children];t.ghosts=[...t.ghost.children];t.dims=t.cards.map(c=>c.querySelector(".c-dim"));t.glows=t.cards.map(c=>c.querySelector(".c-glow"));t.shines=t.cards.map(c=>c.querySelector(".c-sh"));t.segs=[...t.seg.children];
  t.seg.addEventListener("click",e=>{const i=t.segs.indexOf(e.target.closest("i"));if(i>=0)glide(yOfPerson(list[i]))});
  t.cards.forEach(c=>c._h=true);
  t.cnt.querySelector("span").textContent="/ "+pad(list.length);
  t.ghosts.forEach((g,i)=>g.textContent=ghostName(list[i]));
  tunnels.push(t);return t;
}
const tMW=buildTunnel("mw","mw"),tW=buildTunnel("w","w");
const tunnelOf=u=>u.kind==="mw"?tMW:tW;

function layout(){
  const vh=innerHeight;
  tunnels.forEach(t=>{t.sec.style.height=Math.round(vh*(1+(t.list.length-1)*STEP+PAUSE))+"px"});
  tunnels.forEach(t=>{t.top=t.sec.getBoundingClientRect().top+scrollY;t.h=t.sec.offsetHeight-vh;const c=t.cards[0];if(c)t.cw=c.offsetWidth||340});
  if(hero.el){hero.top=hero.el.offsetTop;hero.span=Math.max(1,hero.el.offsetHeight-vh)}
  paintLogos();measureAbout();
}
/* WNTD logo is painted once on canvas (no live blur/filter = smooth scroll) */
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
  /* wide haze + tight glow: draw only the shadow (text itself is offscreen) */
  x.fillStyle="#2f86ff";x.shadowColor="rgba(47,134,255,.6)";x.shadowBlur=fs*.16*dpr;x.shadowOffsetX=OFF*dpr;x.shadowOffsetY=0;
  x.fillText(T,-OFF,by);x.fillText(T,-OFF,by);
  x.shadowColor="rgba(105,182,255,.9)";x.shadowBlur=fs*.05*dpr;x.fillText(T,-OFF,by);
  /* face: gradient fading down */
  const g=x.createLinearGradient(0,by-asc,0,by+desc);
  g.addColorStop(0,"#f7fcff");g.addColorStop(.3,"#d9eeff");g.addColorStop(.58,"#8ec6ff");g.addColorStop(.82,"rgba(70,140,230,.28)");g.addColorStop(1,"rgba(40,90,170,0)");
  x.fillStyle=g;x.shadowColor="rgba(160,215,255,.75)";x.shadowBlur=fs*.03*dpr;x.shadowOffsetX=0;
  x.fillText(T,0,by);
  x.restore();
}
function paintLogos(){paintLogo($("#hcv"));paintLogo($("#icv"))}
function yOfPerson(u){const t=tunnelOf(u);return t.top+t.list.indexOf(u)*STEP*innerHeight+2}
function scrollToY(y,instant){if(instant){cancelGlide();try{scrollTo({top:Math.max(0,y),behavior:"instant"})}catch(e){scrollTo(0,y)}need()}else glide(y)}

addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||locked)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;need()},{passive:true});

/* smooth curves (no kinks, no piecewise jumps) so cards glide instead of snapping */
const sm=k=>k*k*(3-2*k),CP=1500;
function renderTunnel(t){
  if(!t)return;
  const vh=innerHeight,rel=sy-t.top,n=t.list.length;
  if(rel<-vh*1.05||rel>t.h+vh*.25){
    if(!t.off){t.cards.forEach(c=>{c.classList.add("hid");c._h=true});t.off=true}
    return;
  }
  t.off=false;
  const prog=clamp(rel/(STEP*vh),0,n-1),cw=t.cw;t.prog=prog;
  const rx=(-py*2.2).toFixed(2),mxp=(50+px*34).toFixed(1),myp=(24+py*18).toFixed(1);
  for(let i=0;i<n;i++){
    const c=t.cards[i],g=t.ghosts[i],d=i-prog,ad=Math.abs(d),s=d<0?-1:1;
    const O=clamp(1-Math.max(ad-1.35,0)*1.05,0,1);   /* opaque near the center (no see-through overlap), fades only far out */
    if(O<=.01){if(!c._h){c.classList.add("hid");c._h=true}}
    else{
      if(c._h){c.classList.remove("hid");c._h=false}
      const near=1-Math.exp(-ad*1.6);
      const X=s*cw*(.46*ad+.64*(1-Math.exp(-2.2*ad)));
      const RY=40*Math.tanh(d*1.05)+px*3.2*(1-near*.7);
      const Z=-120*(1-Math.exp(-ad*1.4));
      c.style.transform=`perspective(${CP}px) translate3d(${X.toFixed(1)}px,0,${Z.toFixed(1)}px) rotateX(${rx}deg) rotateY(${RY.toFixed(2)}deg) scale(${(1-.07*near).toFixed(4)})`;
      c.style.opacity=O.toFixed(3);
      c.style.zIndex=String(100-Math.round(ad*10));
      t.dims[i].style.opacity=(.8*(1-Math.exp(-ad*1.3))).toFixed(3);
      const k=sm(clamp(1-ad*1.6,0,1));
      t.glows[i].style.opacity=k.toFixed(3);
      const sh=t.shines[i];sh.style.opacity=(k*.9).toFixed(3);
      if(k>0){sh.style.setProperty("--mx",mxp+"%");sh.style.setProperty("--my",myp+"%")}
      const act=ad<.45;if(act!==c._a){c._a=act;c.classList.toggle("act",act);c.tabIndex=act?0:-1}
    }
    g.style.opacity=sm(clamp(1-ad*1.25,0,1)).toFixed(3);
    g.style.transform=`translate3d(${(-d*9*innerWidth/100).toFixed(1)}px,0,0) scaleY(1.25)`;
  }
  const cur=Math.round(prog);
  if(cur!==t.cur){t.cur=cur;const b=t.cnt.querySelector("b");if(b)b.textContent=pad(cur+1);t.segs.forEach((e,i)=>e.classList.toggle("on",i===cur))}
}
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
  if(Math.abs(diff)<.12)sy=target;else{sy+=diff*(1-Math.exp(-dt*10));more=true}
  const kp=1-Math.exp(-dt*5);px+=(tx-px)*kp;py+=(ty-py)*kp;
  if(Math.abs(tx-px)>.003||Math.abs(ty-py)>.003)more=true;
  renderHero();renderAbout();tunnels.forEach(renderTunnel);
  if(more)need();else lastT=0;
}
/* =============== GLIDE + MAGNETIC SNAP =============== */
const gl={raf:0,last:0};let snapT=0;
const cancelGlide=()=>{if(gl.raf){cancelAnimationFrame(gl.raf);gl.raf=0}};
function glide(y,ms){
  cancelGlide();clearTimeout(snapT);
  const y0=scrollY,dy=Math.max(0,y)-y0;if(Math.abs(dy)<1)return;
  if(rm){scrollTo(0,y0+dy);need();return}
  const dur=ms||clamp(420+Math.abs(dy)*.3,480,950),t0=performance.now();gl.last=y0;
  const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  const step=now=>{
    if(Math.abs(scrollY-gl.last)>3){gl.raf=0;return}   /* user took over */
    const k=clamp((now-t0)/dur,0,1),yy=y0+dy*ease(k);gl.last=yy;
    scrollTo({top:yy,behavior:"instant"});need();
    if(k<1)gl.raf=requestAnimationFrame(step);else gl.raf=0;
  };
  gl.raf=requestAnimationFrame(step);
}
function doSnap(){
  if(locked||rm||document.hidden||gl.raf)return;
  const vh=innerHeight,y=scrollY;
  for(const t of tunnels){
    const rel=y-t.top,n=t.list.length,span=STEP*vh;
    if(rel<0||rel>span*(n-1)+vh*.1)continue;
    const idx=clamp(Math.round(rel/span),0,n-1),ty=t.top+idx*span+2,dd=Math.abs(ty-y);
    if(dd>1.5&&dd<span*.75)glide(ty);
    return;
  }
}
const tunnelNow=()=>tunnels.find(t=>{const r=sy-t.top;return r>=-innerHeight*.3&&r<=t.h+innerHeight*.1});
function stepCard(dir){
  const t=tunnelNow();if(!t)return;
  const i=clamp(Math.round(t.prog)+dir,0,t.list.length-1);
  glide(yOfPerson(t.list[i]));
}
["wheel","touchstart","pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>{cancelGlide();clearTimeout(snapT)},{passive:true,capture:true}));
addEventListener("scroll",()=>{if(gl.raf)return;clearTimeout(snapT);snapT=setTimeout(doSnap,150)},{passive:true});
addEventListener("scroll",need,{passive:true});
addEventListener("resize",()=>{layout();need()});

/* =============== CLICKS =============== */
/* 3D hit-testing can miss tilted cards in some browsers, so we also pick by geometry */
function pickCard(x,y){
  let best=null,bz=-1e9;
  for(const t of tunnels){
    if(!t||t.off)continue;
    const r=t.sec.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)continue;
    for(const c of t.cards){
      if(c._h)continue;
      const b=c.getBoundingClientRect(),w=b.width*.04,h=b.height*.03;
      if(x>=b.left+w&&x<=b.right-w&&y>=b.top+h&&y<=b.bottom-h){
        const z=+c.style.zIndex||0;if(z>bz){bz=z;best=c}
      }
    }
  }
  return best;
}
let hoverRaf=0,hx=0,hy=0;
addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse"||locked)return;hx=e.clientX;hy=e.clientY;
  if(hoverRaf)return;
  hoverRaf=requestAnimationFrame(()=>{hoverRaf=0;const on=document.elementFromPoint(hx,hy);
    const inPin=on&&on.closest&&on.closest(".t-pin");
    document.body.style.cursor=inPin&&pickCard(hx,hy)?"pointer":""})
},{passive:true});
document.addEventListener("click",e=>{
  if(e.target.closest&&e.target.closest(".t-seg"))return;
  const pl=e.target.closest&&e.target.closest(".pill[data-id]");if(pl){openFile(pl.dataset.id);return}
  let c=e.target.closest(".card[data-id]");
  if(!c&&!locked&&e.target.closest&&e.target.closest(".t-pin"))c=pickCard(e.clientX,e.clientY);
  if(e.target.closest&&e.target.closest(".t-seg"))return;
  if(c){
    if(c.classList.contains("act")||locked){openFile(c.dataset.id)}
    else{const u=byId(c.dataset.id);if(u)glide(yOfPerson(u))}
    return;
  }
  const nb=e.target.closest("[data-nav]");if(nb){nav(+nb.dataset.nav);return}
  if(e.target.closest("#pci")){copyId();return}
  if(e.target.closest("#pcl")){copyLink();return}
  if(e.target.id==="pmb"||e.target.closest("#px"))closeFile();
});
document.addEventListener("focusin",e=>{const c=e.target.closest&&e.target.closest(".card[data-id]");
  if(c&&!locked&&c.matches(":focus-visible")){const u=byId(c.dataset.id);if(!u)return;const t=tunnelOf(u);if(Math.abs(t.list.indexOf(u)-t.prog)>.5)scrollToY(yOfPerson(u))}});

/* =============== DATA =============== */
function setImg(im,src){if(im&&im.getAttribute("src")!==src){im.classList.remove("ok");im.src=src}}
function paint(u){
  const el=document.getElementById("u"+u.id);if(!el)return;
  ["online","idle","dnd","offline"].forEach(c=>el.classList.remove(c));el.classList.add(u.s||"offline");
  if((u.s&&u.name)||u.nt)el.classList.remove("ld");
  el.querySelector(".c-nm").textContent=cn(u);
  el.querySelector(".c-un").textContent=u.un||"not tracked yet";
  if(u.img)setImg(el.querySelector("img"),u.img);
  el.querySelector(".sl").textContent=LABEL[u.s]||"Offline";
  const t=tunnelOf(u),k=t.list.indexOf(u);if(t.ghosts[k])t.ghosts[k].textContent=ghostName(u);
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
        img:du.avatar?`https://cdn.discordapp.com/avatars/${u.id}/${du.avatar}.png?size=512`:AV});
      if(old!==undefined&&old!==s&&s==="online")toast(`${name} is now online`);
    }catch(e){u.nt=!u.un}
    try{paint(u)}catch(e){}
  }));
  stats();if(openId)fillFile(byId(openId),true);
}

/* =============== PROFILE (dossier) =============== */
let openId=null,lastFocus=null,hOpen=null;
const lockBg=on=>{locked=on||hOpen!==null||openId!==null;document.documentElement.classList.toggle("lock",locked);const p=$("#page");if(p)p.inert=locked;if(!locked)need()};
function fillFile(u,quiet){
  if(!u)return;
  const mw=u.kind==="mw",n=clamp(u.threat||(mw?Math.max(10-u.rank,6):4),1,10),st=u.s||"offline";
  setImg($("#pi"),u.img||AV);
  setT("#pn",cn(u));
  setT("#pu",(u.un?u.un+" · ":"")+u.id);
  setT("#prk",(TN[u.kind]||"Wanted")+" #"+pad(u.rank));
  setT("#pcase","Case "+pad(u.rank));
  setT("#ps",LABEL[st]||"Offline");$("#pm .ppill").className="ppill "+st;
  setT("#pb",peso(u.bounty)||"—");
  const ph=$("#ph");if(ph)ph.innerHTML=stars(n)+`<small>${n}/10</small>`;
  setT("#pa",u.act||"—");
  const ch=u.charges||[...new Set([CHARGES[u.rank%CHARGES.length]])];
  setT("#pw",(u.reason||"Classified")+(ch.length?" · "+ch.join(", "):""));
  const po=$("#po");if(po)po.href="https://discord.com/users/"+u.id;
  if(!quiet)setUrl("/"+encodeURIComponent(slugOf(u)));
}
function openFile(id){
  const u=byId(id);if(!u)return;
  openId=id;lastFocus=document.activeElement;fillFile(u);
  if(coarse&&navigator.vibrate)navigator.vibrate(8);
  lockBg(true);
  const m=$("#pm");m.classList.add("on");m.setAttribute("aria-hidden","false");
  setTimeout(()=>{const x=$("#px");if(x)x.focus({preventScroll:true})},120);
}
function closeFile(){
  if(!openId)return;openId=null;
  const m=$("#pm");m.classList.remove("on");m.setAttribute("aria-hidden","true");
  setTimeout(()=>{if(!openId)lockBg(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}},80);
  setUrl("/");
}
function nav(d){
  if(!openId)return;
  const i=people.findIndex(u=>u.id===openId),u=people[(i+d+people.length)%people.length];
  openId=u.id;fillFile(u);
  const f=$("#pm .dos");f.classList.remove("sw");void f.offsetWidth;f.classList.add("sw");
  scrollToY(yOfPerson(u),true);sy=scrollY;
}
async function clip(txt){try{await navigator.clipboard.writeText(txt)}catch(e){const t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(_){}t.remove()}}
async function copyLink(){const u=byId(openId);if(!u)return;await clip((web?location.origin:"")+"/"+encodeURIComponent(slugOf(u)));toast("Link copied")}
async function copyId(){const b=$("#pci");await clip(openId);if(!b)return;b.textContent="Copied";clearTimeout(b._t);b._t=setTimeout(()=>b.textContent="Copy ID",1400)}
addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(hOpen!==null)closeHos();else closeFile();return}
  if(!openId&&hOpen===null&&!locked&&(e.key==="ArrowRight"||e.key==="ArrowLeft")&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement&&document.activeElement.tagName||"")){stepCard(e.key==="ArrowRight"?1:-1);return}
  if(!openId||hOpen!==null)return;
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

/* =============== HOSTAGE =============== */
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
  lockBg(false);if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
  setTimeout(()=>{if(hOpen===null)$("#hbox").innerHTML=""},400);
}
const hmb=$("#hmb");if(hmb)hmb.addEventListener("click",closeHos);

/* =============== HIDEOUTS =============== */
const srv=s=>`<a class="s${s.plug?" plug":""}" id="s${s.code}" href="https://discord.gg/${s.code}" target="_blank" rel="noopener"><img alt="" src="${AV}"><div><b>${esc(s.label)}</b><small>discord.gg/${s.code}</small></div><span class="go">Join</span></a>`;
const gs=$("#gs");
if(gs)gs.innerHTML=CFG.servers.filter(s=>!s.plug).map(srv).join("")+'<div class="plh">Plugs</div>'+CFG.servers.filter(s=>s.plug).map(srv).join("");
CFG.servers.forEach(async s=>{
  try{
    const d=await(await fetch(`https://discord.com/api/v9/invites/${s.code}?with_counts=true`)).json(),el=document.getElementById("s"+s.code);if(!el)return;
    if(d.guild){el.querySelector("b").textContent=d.guild.name;if(d.guild.icon)el.querySelector("img").src=`https://cdn.discordapp.com/icons/${d.guild.id}/${d.guild.icon}.png?size=128`}
    if(d.approximate_member_count)el.querySelector("small").textContent=`${d.approximate_presence_count} online / ${d.approximate_member_count} members`;
  }catch(e){}
});

/* =============== MUSIC =============== */
const au=new Audio();au.loop=!(CFG.musicHead>0);au.preload="auto";au.src=CFG.music;au.volume=0;
const dock=$("#dock"),mute=$("#mute"),vol=$("#vol");
let userOff=false,introOn=true,fadeRaf=0,musicWanted=false,musicOn=false;
const HEAD=CFG.musicHead||0;
if(vol)vol.value=CFG.volume*100;
au.addEventListener("loadedmetadata",()=>{try{if(au.currentTime<HEAD)au.currentTime=HEAD}catch(e){}});
const paintVol=()=>{if(vol)vol.style.setProperty("--v",vol.value+"%")};
function ui(){const on=!au.paused&&!au.muted&&au.volume>0;if(dock){dock.classList.toggle("off",!on);dock.classList.toggle("hint",musicWanted&&!musicOn&&!userOff)}if(mute)mute.setAttribute("aria-pressed",String(!on));paintVol()}
function fadeVol(to,ms){
  cancelAnimationFrame(fadeRaf);const from=au.volume,t0=performance.now();
  (function f(n){const k=clamp((n-t0)/ms,0,1),e=1-Math.pow(1-k,2.2);au.volume=clamp(lerp(from,to,e),0,1);if(vol)vol.value=au.volume*100;paintVol();if(k<1)fadeRaf=requestAnimationFrame(f)})(t0);
}
/* skip the silent head, start quiet, ramp up fast */
function playMusic(){
  au.muted=false;au.volume=0;
  try{if(au.currentTime<HEAD)au.currentTime=HEAD}catch(e){}
  const p=au.play();
  return Promise.resolve(p).then(()=>{musicOn=true;fadeVol(CFG.volume,CFG.fadeIn||700);ui()});
}
function startMusic(){
  if(musicOn)return;musicWanted=true;introOn=false;userOff=false;
  /* browsers may refuse sound before the first tap/key: then the first gesture starts it right away */
  playMusic().catch(()=>ui());ui();
}
function resume(){
  if(userOff)return;
  if(musicWanted&&!musicOn){playMusic().catch(()=>{});return}
  if(!musicOn)return;
  if(au.paused)au.play().then(ui).catch(()=>{});else if(au.muted){au.muted=false;ui()}
}
["pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,resume,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)resume()});
au.addEventListener("pause",()=>{ui();if(musicOn&&!userOff&&!document.hidden&&!au.ended)setTimeout(resume,400)});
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

/* =============== BACKGROUND VIDEO: bg1 -> smooth crossfade -> bg2 =============== */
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
function startBg(){
  if(bgStarted||!bgA||rm)return;bgStarted=true;
  bgPlay(bgA);
  bgA.addEventListener("timeupdate",()=>{const d=bgA.duration;if(!bgSwapped&&d&&isFinite(d)&&bgA.currentTime>=d-XF-.1)bgSwap()});
}

/* =============== ABOUT: words light up as you scroll =============== */
const ab={p:$("#abp"),t:$(".ab-t"),words:[],top:0,h:1,tt:0,last:-1,lt:-1};
function buildAbout(){
  if(!ab.p)return;
  ab.p.querySelectorAll(".pill").forEach(b=>{const m=CFG.mostWanted[+b.dataset.i];if(m)b.dataset.id=m.id});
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
buildAbout();

/* =============== INTRO: angel trailer =============== */
let liveStarted=false;
function goLive(){
  if(liveStarted)return;liveStarted=true;
  document.body.classList.remove("intro");document.body.classList.add("live");
  document.documentElement.classList.remove("lock");locked=false;
  scrollTo(0,0);sy=0;layout();need();
  startBg();
  countUp($("#hB"),TOTAL,money);
  setTimeout(()=>{refresh().then(()=>{if(DEEP)openDeep()}).catch(()=>{})},1100);
  setInterval(refresh,30000);
}
async function runIntro(){
  const I=$("#intro"),v=$("#ivid"),lines=$("#ilines"),flash=$("#iflash"),wn=$("#iwn"),shade=$("#ishade");
  if(!I){goLive();return}
  document.documentElement.classList.add("lock");scrollTo(0,0);
  /* the angel starts on its own. We only wait (max 3s) for the first frames so it never stutters */
  let useVid=!!v&&typeof v.play==="function";
  if(useVid){
    try{
      if(v.readyState<3)await Promise.race([new Promise(r=>{v.addEventListener("canplay",r,{once:true});v.addEventListener("error",r,{once:true})}),new Promise(r=>setTimeout(r,3000))]);
      v.muted=true;v.volume=0;
      await Promise.race([v.play(),new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),2500))]);
    }catch(e){useVid=false;try{v.pause()}catch(e3){}}
  }
  if(shade){shade.style.transition="opacity 1.3s cubic-bezier(.4,0,.2,1)";requestAnimationFrame(()=>requestAnimationFrame(()=>{shade.style.opacity="0"}))}
  if(useVid){v.classList.add("on");v.addEventListener("error",()=>{useVid=false})}
  const t0=performance.now();let ended=false,endedAt=0;
  if(useVid)v.addEventListener("ended",()=>{ended=true;endedAt=performance.now()});
  const T=()=>{
    if(useVid&&!ended&&!v.error&&v.readyState>1)return v.currentTime;
    if(useVid&&ended)return v.duration+(performance.now()-endedAt)/1000;
    return(performance.now()-t0)/1000;
  };
  let sk0=null,skBase=0;const Tx=()=>sk0!==null?skBase+(performance.now()-sk0)/1000:T();
  const line=text=>{
    const el=document.createElement("div");el.className="i-line";el.textContent=text;lines.appendChild(el);
    el.animate([
      {opacity:0,transform:"translateZ(-900px) scale(.92)",filter:"blur(20px)",letterSpacing:".32em",offset:0},
      {opacity:1,transform:"translateZ(-40px) scale(1)",filter:"blur(0px)",letterSpacing:".04em",offset:.34},
      {opacity:1,transform:"translateZ(60px) scale(1.01)",filter:"blur(0px)",letterSpacing:".05em",offset:.72},
      {opacity:0,transform:"translateZ(560px) scale(1.08)",filter:"blur(16px)",letterSpacing:".07em",offset:1}
    ],{duration:2400,easing:"cubic-bezier(.22,.7,.2,1)",fill:"forwards"}).onfinish=()=>el.remove();
  };
  let slammed=false,finished=false;
  if(!useVid){sk0=performance.now();skBase=CFG.wntdAt-.9}
  const slam=()=>{
    if(slammed)return;slammed=true;
    if(shade){shade.style.transition="opacity 1.8s ease";shade.style.opacity=".42"}
    if(useVid&&v.animate)v.animate([{transform:"scale(1)"},{transform:"scale(1.1)"}],{duration:2600,easing:"cubic-bezier(.2,.7,.2,1)",fill:"forwards"});
    wn.style.opacity=1;
    wn.animate([
      {opacity:0,transform:"scale(.55)",offset:0},
      {opacity:1,offset:.5},
      {opacity:1,transform:"scale(1)",offset:1}
    ],{duration:2100,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});
    setTimeout(()=>{
      flash.animate([{opacity:0},{opacity:.9,offset:.16},{opacity:0}],{duration:900,easing:"ease-out"});
      const cam=I.querySelector(".i-cam");if(cam)cam.animate([{transform:"translate(0,0)"},{transform:"translate(-6px,4px)"},{transform:"translate(5px,-3px)"},{transform:"translate(-3px,2px)"},{transform:"translate(0,0)"}],{duration:420});
    },1150);
  };
  const finish=()=>{
    if(finished)return;finished=true;
    startMusic();
    wn.getAnimations().forEach(a=>{try{a.cancel()}catch(e){}});wn.style.opacity=1;wn.style.transform="none";
    goLive();
    const fades=[v,shade,...I.querySelectorAll(".i-vig,.fx-scan,.fx-grain")].filter(Boolean).map(e=>e.animate([{opacity:getComputedStyle(e).opacity},{opacity:0}],{duration:1500,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"}));
    setTimeout(()=>{try{if(v){v.pause();}}catch(e){}I.remove()},1600);
  };
  const ev=[
    ...CFG.trailer.map(([txt,t])=>({t,line:true,done:!useVid,f:()=>line(txt)})),
    {t:CFG.musicAt,f:()=>{startMusic();try{flash.animate([{opacity:0},{opacity:.22,offset:.2},{opacity:0}],{duration:1400,easing:"ease-out"})}catch(e){}}},
    {t:CFG.wntdAt,f:slam},
    {t:CFG.endAt,f:finish}
  ].sort((a,b)=>a.t-b.t);
  (function loop(){
    if(finished)return;
    const t=Tx();
    for(const e of ev){if(!e.done&&t>=e.t){e.done=true;try{e.f()}catch(err){}}}
    requestAnimationFrame(loop);
  })();
}

/* =============== BOOT =============== */
stats();layout();need();
(async()=>{
  try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))])}catch(e){}
  layout();need();
  if(rm){const I=$("#intro");if(I)I.remove();introOn=false;goLive();return}
  try{await runIntro()}catch(e){console.error(e);const I=$("#intro");if(I)I.remove();introOn=false;goLive()}
})();
addEventListener("load",()=>{layout();need()});
