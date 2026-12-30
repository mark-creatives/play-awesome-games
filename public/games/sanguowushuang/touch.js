'use strict';
// On-screen controls for tablets and phones. They drive the same `keys` state as the keyboard.
(()=>{
const root=document.createElement('div');root.id='touch';root.className='hidden';
root.innerHTML='<div id="zone"><div id="stick"><i></i></div></div><div id="pad"></div><button id="pause">暂停</button>';
document.body.appendChild(root);
const zone=root.querySelector('#zone'),base=root.querySelector('#stick'),knob=base.firstChild,pad=root.querySelector('#pad'),pauseBtn=root.querySelector('#pause');

// ---- joystick: appears where the left thumb lands ----
const R=60;let sid=null,ox=0,oy=0;
function moveStick(e){
  let dx=e.clientX-ox,dy=e.clientY-oy;const d=Math.hypot(dx,dy);
  if(d>R){dx*=R/d;dy*=R/d}
  knob.style.transform=`translate(${dx}px,${dy}px)`;
  stick.x=d<12?0:dx;stick.y=d<12?0:dy;
}
function endStick(){sid=null;stick.x=stick.y=0;base.style.cssText='';knob.style.transform=''}
zone.addEventListener('pointerdown',e=>{
  if(sid!==null)return;sid=e.pointerId;zone.setPointerCapture(sid);
  ox=e.clientX;oy=e.clientY;const r=zone.getBoundingClientRect();
  base.style.left=(ox-r.left)+'px';base.style.top=(oy-r.top)+'px';base.style.bottom='auto';base.style.opacity=1;
  moveStick(e);
});
zone.addEventListener('pointermove',e=>{if(e.pointerId===sid)moveStick(e)});
for(const t of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(t,e=>{if(e.pointerId===sid)endStick()});

// ---- action buttons ----
const MIN=150; // keep a quick tap down long enough for the game loop to see it
const btns=[];
function button(code,label,right,bottom,size){
  const b=document.createElement('button');b.textContent=label;
  b.style.cssText=`right:${right}px;bottom:${bottom}px;width:${size}px;height:${size}px`;
  let id=null,at=0,timer=0;
  const up=now=>{
    id=null;b.classList.remove('down');clearTimeout(timer);
    const wait=now?0:MIN-(performance.now()-at);
    if(wait>0)timer=setTimeout(()=>keys[code]=false,wait);else keys[code]=false;
  };
  b.addEventListener('pointerdown',e=>{
    if(id!==null)return;id=e.pointerId;b.setPointerCapture(id);
    clearTimeout(timer);at=performance.now();keys[code]=true;b.classList.add('down');
  });
  for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,e=>{if(e.pointerId===id)up()});
  pad.appendChild(b);btns.push({b,up});return b;
}
button('KeyJ','普攻',20,20,108);
button('KeyK','蓄力',142,20,82);
button('ShiftLeft','闪避',24,142,82);
button('Space','无双',122,118,82);
button('KeyL','技能',238,20,72);
button('KeyQ','战鼓',220,110,64);
button('KeyG','计策',122,214,64);
button('KeyE','上下马',28,238,64);
const siegeBtn=button('KeyF','器械',210,194,64);

function release(){endStick();btns.forEach(x=>x.up(true))}

pauseBtn.addEventListener('click',()=>{if(G.running&&!G.over)G.paused=!G.paused});

// ---- show only during a battle ----
let shown=false,overAt=0;
function sync(){
  const battle=G.running&&ov.classList.contains('hidden');
  const show=TOUCH&&battle&&!G.over;
  if(show!==shown){shown=show;root.classList.toggle('hidden',!show);if(!show)release()}
  if(show){
    pad.classList.toggle('hidden',G.paused);zone.classList.toggle('hidden',G.paused);
    pauseBtn.textContent=G.paused?'继续':'暂停';
    siegeBtn.classList.toggle('hidden',!S.siege);
  }
  if(!(battle&&G.over))overAt=0;else if(!overAt)overAt=performance.now();
  requestAnimationFrame(sync);
}
requestAnimationFrame(sync);

// ---- canvas gestures: pinch to zoom, tap to leave the result screen ----
const pts=new Map();let pinch=0;
const gap=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  if(G.over){if(overAt&&performance.now()-overAt>800)endBattle();return}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2)pinch=gap();
});
cv.addEventListener('pointermove',e=>{
  const p=pts.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
  if(pts.size===2){const d=gap();if(d>0&&pinch>0)camZoom=clamp(camZoom*pinch/d,0.6,1.7);pinch=d}
});
for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>pts.delete(e.pointerId));
// stops Safari turning taps into mouse clicks (which would attack) or scrolling the page
for(const el of [cv,root])el.addEventListener('touchstart',e=>{if(el===cv||e.target!==pauseBtn)e.preventDefault()},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());

// ---- leaving the tab must not leave a control stuck down ----
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  release();for(const k in keys)keys[k]=false;
  if(G.running&&!G.over)G.paused=true;
});
})();
