'use strict';
const $ = (s, base=document) => base.querySelector(s);
const $$ = (s, base=document) => Array.from(base.querySelectorAll(s));
const clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x));
const mix = (a,b,f) => a+(b-a)*f;
function smooth(a,b,t) {
  const q=clamp((t-a)/(b-a));
  return q*q*(3-2*q);
}
const sections = $$('.chapter'), nav = $('#nav'), links=$$('a',nav), menu=$('.menu');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width:760px)');
const topbar = $('.header'), world=$('.world'), idBlock=$('.identity');
const planet=$('.planet'), space=$('.space'), river=$('.river'), vista=$('.river>div');
const studio=$('.studio'), set=$('.set'), display=$('.display'), shade=$('.shade');
const spots=$$('.spot'), foot=$('.foot'), flip=$('#flip');
const clock=$('#time');
const indianTime=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true});
function tick() {clock.textContent=indianTime.format(new Date())+' IST';}
tick();
setInterval(tick,10000);

function openNav(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.addEventListener('click',()=>openNav(!nav.classList.contains('open')));
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)) openNav(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {openNav(false); menu.focus();}
});
topbar.addEventListener('focusout',e=>{
  if(!topbar.contains(e.relatedTarget)) openNav(false);
});
flip.addEventListener('click',()=>{
  const open=flip.getAttribute('aria-pressed')==='false';
  flip.setAttribute('aria-pressed',String(open));
  flip.setAttribute('aria-label',open?'Flip card to view portrait':'Flip portrait to view education');
  if(open) flip.setAttribute('aria-describedby','education');
  else flip.removeAttribute('aria-describedby');
  $('.front').setAttribute('aria-hidden',String(open));
  $('.back').setAttribute('aria-hidden',String(!open));
});
const dialog=$('#details'), detail=$('.detail-copy'), dismiss=$('.close');
for(const btn of $$('[data-detail]')){
  const id=btn.dataset.detail;
  const tpl=document.getElementById(id);
  function preview(){
    if(btn.closest('#projects'))display.dataset.active=id;
  }
  btn.addEventListener('pointerenter',preview);
  btn.addEventListener('focus',preview);
  btn.addEventListener('click',()=>{
    preview();
    detail.replaceChildren(tpl.content.cloneNode(true));
    $('.dialog-bar .eyebrow').textContent=tpl.dataset.label;
    dialog.showModal();
    dialog.scrollTop=0;
    dismiss.focus({preventScroll:true});
  });
}
dismiss.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
});
const tabs=$$('.switch button');
tabs.forEach(btn=>btn.addEventListener('click',()=>{
  tabs.forEach(el=>{
    el.setAttribute('aria-pressed',String(btn===el));
    const panel=document.getElementById(el.getAttribute('aria-controls'));
    panel.setAttribute('aria-hidden',String(btn!==el));
    panel.inert=btn!==el;
  });
  recalc();
}));
let copyTimer;
$('#copy').addEventListener('click',async()=>{
  const link=$('.contact-info a'),val=link.textContent,copyStatus=$('#copied');
  try {
    await navigator.clipboard.writeText(val);
    copyStatus.textContent='Copied';
    $('#copy use').setAttribute('href','#ic-check');
  } catch{
    const range=document.createRange();
    range.selectNodeContents(link);
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
    copyStatus.textContent='Email selected';
  }
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>{copyStatus.textContent='';$('#copy use').setAttribute('href','#ic-copy')},2200);
});

// Chapter positions follow the natural document, including large type and mobile wrapping.
let W,H,dpr,anchors=[],Y=0,small,animated,active='',seed=41;
let pointerX=0,pointerY=0,dx=0,dy=0,frameID,last=0,dirty=true;
const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const canvas=$('#sky'),ctx=canvas.getContext('2d',{alpha:true});
let cloud=[],stars=[],motes=[];
function recalc(){
  W=world.clientWidth;H=world.clientHeight;
  if(!W || !H)return;
  dpr=Math.min(devicePixelRatio||1,1.6);
  small=narrow.matches;animated=!reduce.matches;
  anchors=sections.map(s=>s.offsetTop);
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  seed=41;
  stars=Array.from({length:Math.round(clamp(W*H/1850,240,1050))},()=>({
    x:random(),y:random(),z:.15+random()*.85,phase:random()*6.2832
  }));
  motes=Array.from({length:78},()=>({x:random(),y:random(),z:random(),phase:random()*6.2832}));
  sampleName();
  dirty=true;
  schedule();
}
// Sample the actual font outline. Give each point a separate position, speed and depth.
function sampleName(){
  cloud=[];
  if(!animated)return;
  const title=$('h1');
  const ratio=clamp(1480/W,.52,1.5);
  const off=document.createElement('canvas'),g=off.getContext('2d',{willReadFrequently:true});
  const box=title.getBoundingClientRect(), root=idBlock.getBoundingClientRect();
  const top=$('.hero').offsetHeight*.515-idBlock.offsetHeight*.5+box.top-root.top;
  off.width=Math.round(W*ratio);off.height=Math.ceil((box.height+30)*ratio);
  g.scale(ratio,ratio);
  for(const part of $$('h1>span')){
    const style=getComputedStyle(part), b=part.getBoundingClientRect();
    g.font='700 '+style.fontSize+' Inter, Arial, sans-serif';
    g.letterSpacing=style.letterSpacing;
    g.textBaseline='middle';g.fillStyle='#ffffff';
    const head=part.firstChild.textContent;
    const y=b.top-box.top+b.height*.5+13;
    g.fillText(head,b.left,y);
    if(part.children.length){
      g.fillStyle='#ffa64c';
      g.fillText('.',part.lastElementChild.getBoundingClientRect().left,y);
    }
  }
  const map=g.getImageData(0,0,off.width,off.height).data;
  const step=small?1.8:2.25;
  for(let yy=0;yy<off.height;yy+=step){
    for(let xx=0;xx<off.width;xx+=step){
      let i=4*(Math.floor(yy)*off.width+Math.floor(xx));
      if(map[i+3]<95) continue;
      const x=(xx+random())/ratio, y=top+(yy+random())/ratio-13;
      cloud.push({x:x-W*.5,y:y-H*.5,z:.18+random()*.87,u:(random()-.5)*W,
        v:(random()-.5)*H*1.5,r:random(),phase:random()*6.28,
        gold:map[i+1]<222 || random()<.075});
    }
  }
}
function drawNebula(t,p){
  if(p<=.005||p>=.975||!animated)return;
  const k=smooth(.005,.14,p)*(1-smooth(.36,.73,p));
  ctx.save();ctx.translate(W*.5,H*.5);
  const advance=smooth(.045,.95,p),spread=Math.pow(advance,.9);
  // Perspective projection through the expanding cloud of letters.
  for(const s of cloud){
    const f=Math.max(0,spread-.13*s.r);
    const depth=1-f*s.z*1.27;
    if(depth<.085)continue;
    const z=1/depth,spin=s.phase+f*3;
    const x=(s.x+f*s.u*.48+Math.sin(spin+t*.25)*60*f)*z;
    const y=(s.y+f*s.v+Math.cos(spin)*f*46)*z-H*.13*p;
    if(Math.abs(x)>W*.51||Math.abs(y)>H*.51)continue;
    ctx.globalAlpha=k*(.45+s.r*.55);
    ctx.fillStyle=s.gold?'#ffbe72':s.r>.3?'#fff':'#a0d9ff';
    const size=(.65+s.r*1.05)*Math.min(z,2.4);
    ctx.fillRect(x,y,size,size);
  }
  ctx.restore();
}
function air(t,q,leaving,inside) {
  ctx.clearRect(0,0,W,H);
  if(leaving<1){
    for(const s of stars){
      const x=s.x*W+dx*s.z*12,y=s.y*H+dy*s.z*9;
      const alpha=(1-leaving)*(.55+.4*Math.sin(t*.72+s.phase))*(1-smooth(.21+.5*q,.46+.48*q,s.y));
      if(alpha<.025)continue;
      ctx.globalAlpha=alpha;ctx.fillStyle='#d5edff';
      const size=.45+s.z*1.15;
      ctx.fillRect(x,y,size,size);
      if(s.z>.953){ctx.globalAlpha*=.56;ctx.fillRect(x-2,y,6,1);ctx.fillRect(x,y-2,1,6);}
    }
    if(animated){
      const f=(t+1.7)%9/1.3;
      if(f<1){
        const x=W*(.8-.2*f),y=H*(.032+.19*f);
        const g=ctx.createLinearGradient(x,y,x+82,y-42);
        g.addColorStop(0,'#d0eaff');g.addColorStop(1,'#d0eaff00');
        ctx.globalAlpha=Math.sin(f*Math.PI)*(1-leaving)*.75;
        ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+82,y-42);ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    drawNebula(t,q);
  }
  if(inside>0) {
    ctx.fillStyle='#ffdda4';
    for(const s of motes){
      const a=t*(.12+.10*s.z)+s.phase;
      const x=s.x*W+Math.sin(a)*18+dx*s.z*10,y=(s.y*H+H-(t*4*(.3+s.z))%H)%H;
      ctx.globalAlpha=inside*(.12+.4*s.z)*(.65+.35*Math.sin(a*2));
      ctx.beginPath();ctx.arc(x,y,s.z*1.65+.35,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
}
// The coordinates of the journal, display and trophy stay attached to the room on resize.
function composeRoom(enter,projects,skills,awards,px,py) {
  const focus=(a,b,c,d)=>mix(mix(mix(a,b,projects),c,skills),d,awards);
  const aspect=1672/941;
  const sc=small?Math.max(W*1.2,Math.min(W*1.48,H*.63*aspect)):Math.max(W,Math.min(W*1.36,H*aspect));
  const zoom=small?focus(1,1.72,1.88,1.82):focus(1,clamp(W/sc*1.50,1.05,1.63),1.6,1.65);
  const width=sc*zoom*(1+.14*(1-enter))*1.028, height=width/aspect;
  const ax=small?focus(.5,.505,.22,.8):focus(.5,.506,.20,.80);
  const ay=small?focus(.52,.52,.535,.53):focus(.5,.52,.59,.57);
  const tx=small?.5:focus(.5,.76,.248,.758);
  const ty=small?focus(.50,.209,.185,.205):focus(.5,.528,.53,.54);
  let x=tx*W-ax*width+px*9, y=ty*H-ay*height+py*6;
  x=clamp(x,W-width,0);
  if(!small && height>=H)y=clamp(y,H-height,0);
  set.style.width=width+'px';set.style.height=height+'px';
  set.style.transform='translate3d('+x+'px,'+y+'px,0)';
  display.style.opacity=smooth(.62,1,projects)*(1-smooth(0,.48,skills));
  if(!small && projects<1){
    for(const spot of spots){
      // Keep all controls in view even on a portrait tablet.
      spot.style.left=clamp((.5-1.028*.5)*W+(Number(spot.dataset.x)-.5)*sc*1.028+W*.514,82,W-82)+'px';
      spot.style.top=clamp((Number(spot.dataset.y)-.5)*sc*1.028/aspect+H*.50,155,H-135)+'px';
    }
  }else if(small){
    for(const spot of spots){spot.style.removeProperty('left');spot.style.removeProperty('top');}
  }
}
function paint(t){
  const scroll=Math.max(0,window.scrollY);
  const q=clamp(scroll/anchors[1]);
  const phase=i=>smooth(0,1,(scroll+H-anchors[i])/H);
  const about=smooth(.08,.95,q);
  let leave=phase(2),enter=phase(3),projects=phase(4),skills=phase(5),awards=phase(6),end=phase(7);
  let chapter=0;
  for(let i=1;i<anchors.length;i++) if(anchors[i]<=scroll+H*.49)chapter=i;
  if(!animated){
    leave=+(chapter>=2); enter=+(chapter>=3); projects=+(chapter>=4);skills=+(chapter>=5); awards=+(chapter>=6);
  }
  const key=sections[chapter].id;
  if(active!==key) {
    active=key;
    for(const link of links){
      if(link.hash==='#'+key)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    document.body.classList.toggle('light',key==='contact');
    document.body.dataset.section=key;
    topbar.style.setProperty('--bar',chapter?1:0);
  }
  const px=animated?dx:0,py=animated?dy:0;
  if(dirty || Math.abs(Y-scroll)>.01){
    idBlock.style.opacity=animated?1-smooth(.01,.15,q):1;
    foot.style.opacity=animated?1-smooth(.0,.2,q):1;
    foot.style.pointerEvents=animated&&q>.21?'none':'';
    idBlock.style.transform=animated?'translateY(calc(-50% + '+Math.round(scroll*.87)+'px))':'translateY(-50%)';
    sections[1].style.setProperty('--read',(smooth(.16,.55,q)*(1-smooth(.68,.99,q))).toFixed(2));
    space.style.opacity=1-leave;
    river.style.opacity=leave*(1-enter);
    studio.style.opacity=enter;
    const detail=projects;
    const side=clamp(1-skills+awards);
    let darkness;
    if(small){
      darkness='linear-gradient(to top,#030817 4%,#030817f7 52%,#030817df 72%,#040c2599 90%,#05091b77)';
    }else{
      
      const shadow=1-Math.abs(2*side-1);
      darkness='linear-gradient('+(side>.5?90:270)+'deg,#040916fc 0%,#03091bf2 29%,#040b20df 46%,rgba(3,9,27,'+(.19+shadow*.69)+') 67%,rgba(2,6,23,'+(.06+shadow*.82)+') 100%)';
    }
    shade.style.background=projects>.02?darkness:'linear-gradient(to bottom,#0208179c,transparent 46%,transparent 63%,#000413a3)';
    shade.style.opacity=enter*(projects>.02?mix(.48,1,detail):.81);
    // Fade the desk markers as the camera moves to an object.
    const spotsAlpha=animated?smooth(.37,.94,enter)*(1-smooth(.035,.6,projects)):1;
    for(const spot of spots){
      spot.style.opacity=spotsAlpha;
      spot.style.pointerEvents=spotsAlpha<.1?'none':'';
    }
    Y=scroll;
    dirty=false;
  }
  if(leave<1){
    const lift=animated?about:+(chapter>=1);
    const arc=lift*(small?.72:.69);
    const push=animated?leave:0;
    planet.style.transform='translate3d('+(px*9)+'px,'+(H*(arc-push*.72)+py*6)+'px,0) scale('+(1+lift*.09+push*1.18)+')';
  }
  if(leave>0 && enter<1){
    const z=animated?1+(1-leave)*.32+enter*.6:1;
    vista.style.transformOrigin='76% 75%';
    vista.style.transform='translate3d('+(px*10)+'px,'+(py*6)+'px,0) scale('+z+')';
  }
  if(enter>0&&end<1)composeRoom(enter,projects,skills,awards,px,py);
  air(t,q,leave,enter*(1-end));
}
function schedule(){
  if(!frameID)frameID=requestAnimationFrame(frame);
}
function frame(ms){
  frameID=0;
  const elapsed=ms-last;
  const moving=dirty||Math.abs(Y-window.scrollY)>.01 || Math.abs(pointerX-dx)>.001||Math.abs(pointerY-dy)>.001;
  if(moving||elapsed>=33){
    const f=1-Math.exp(-elapsed/130);
    dx+=f*(pointerX-dx);dy+=f*(pointerY-dy);
    paint(animated?ms/1000:0);last=ms;
  }
  if(animated && !document.hidden && !dialog.open && active!=='contact') schedule();
}
function sync(){dirty=true;schedule();}
document.addEventListener('pointermove',e=>{
  if(!animated||e.pointerType!=='mouse')return;
  pointerX=(e.clientX/W-.5)*-2;pointerY=(e.clientY/H-.5)*-2;
},{passive:true});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',recalc);
window.addEventListener('pageshow',recalc);
document.addEventListener('visibilitychange',sync);
dialog.addEventListener('close',recalc);
reduce.addEventListener('change',recalc);
new ResizeObserver(recalc).observe(document.querySelector('main'));
document.fonts.ready.then(recalc);
recalc();
