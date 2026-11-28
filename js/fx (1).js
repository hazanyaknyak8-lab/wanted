/* WANTED v16 — fx.js : cursor (crosshair + lock-on brackets) at spotlight lang. PC/mouse lang. */
(()=>{
"use strict";
if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const root=document.documentElement,body=document.body,$=s=>document.querySelector(s);
let mx=-300,my=-300,rx=-300,ry=-300,seen=false,raf=0,lt=0,tw=0,th=0,cw=0,ch=0,locked=null;
const bgx=$("#bgx");
const cx=document.createElement("div");cx.id="cx";cx.setAttribute("aria-hidden","true");
cx.innerHTML='<svg viewBox="-16 -16 32 32" width="32" height="32"><path d="M-13 0H-5M5 0H13M0 -13V-5M0 5V13"/><circle r="1.7"/></svg>';
const cr=document.createElement("div");cr.id="cring";cr.setAttribute("aria-hidden","true");
cr.innerHTML="<i></i><b></b>";body.append(cr,cx);
const IA="a[href],button,[role=button],.card,.s,#gate,input[type=range]",NAT="input[type=search],input[type=text],textarea,video,select";
function aim(el){
  const nat=!!(el&&el.closest&&el.closest(NAT));root.classList.toggle("nat",nat);
  const ia=!nat&&el&&el.closest?el.closest(IA):null;locked=ia;
  let lab="";if(ia){if(ia.matches(".card"))lab="OPEN";else if(ia.matches(".s"))lab="JOIN";else if(ia.id==="gate")lab="ENTER"}
  cx.classList.toggle("hov",!!ia);cr.classList.toggle("hov",!!ia);cr.classList.toggle("lab",!!lab);
  if(lab)cr.lastChild.textContent=lab;
  if(ia&&ia.id!=="gate"&&!ia.matches("input")){const r=ia.getBoundingClientRect();tw=Math.min(r.width,260)+10;th=Math.min(r.height,260)+10}else{tw=th=0}
  wake();
}
addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse")return;
  mx=e.clientX;my=e.clientY;cx.style.transform=`translate3d(${mx}px,${my}px,0)`;
  if(!seen){seen=true;rx=mx;ry=my;root.classList.add("cur-on","cur-vis");aim(e.target)}
  if(bgx){bgx.style.setProperty("--gx",mx+"px");bgx.style.setProperty("--gy",my+"px")}
  const c=e.target.closest&&e.target.closest(".card,.s");
  if(c){const r=c.getBoundingClientRect();c.style.setProperty("--mx",(mx-r.left|0)+"px");c.style.setProperty("--my",(my-r.top|0)+"px")}
  wake();
},{passive:true});
addEventListener("pointerover",e=>{if(e.pointerType==="mouse")aim(e.target)},{passive:true});
addEventListener("pointerdown",e=>{
  if(e.pointerType!=="mouse")return;
  cx.classList.add("dn");cr.classList.add("dn");
  if(!calm){const p=document.createElement("i");p.className="ping";p.style.left=e.clientX+"px";p.style.top=e.clientY+"px";body.appendChild(p);p.addEventListener("animationend",()=>p.remove(),{once:true})}
},{passive:true});
const up=()=>{cx.classList.remove("dn");cr.classList.remove("dn")};
addEventListener("pointerup",up,{passive:true});addEventListener("blur",up);
root.addEventListener("mouseleave",()=>root.classList.remove("cur-vis"));
root.addEventListener("mouseenter",()=>{if(seen)root.classList.add("cur-vis")});
document.addEventListener("click",()=>setTimeout(()=>{if(seen)aim(document.elementFromPoint(mx,my))},420));
addEventListener("scroll",()=>{if(seen&&locked)aim(document.elementFromPoint(mx,my))},{capture:true,passive:true});
const wake=()=>{if(!raf){lt=performance.now();raf=requestAnimationFrame(tick)}};
function tick(now){
  raf=0;const dt=Math.min(.034,(now-lt)/1000||.016);lt=now;
  const a=calm?1:1-Math.exp(-dt*16),b=calm?1:1-Math.exp(-dt*12);
  rx+=(mx-rx)*a;ry+=(my-ry)*a;
  const tW=tw||38,tH=th||38;cw+=(tW-cw)*b;ch+=(tH-ch)*b;
  cr.style.transform=`translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
  cr.style.setProperty("--w",cw.toFixed(1)+"px");cr.style.setProperty("--h",ch.toFixed(1)+"px");
  if(Math.abs(mx-rx)+Math.abs(my-ry)>.3||Math.abs(tW-cw)+Math.abs(tH-ch)>.3)raf=requestAnimationFrame(tick);
}
})();
