/* One touch controller shared by home, apps and every game. Pointer capture supports multiple fingers. */
(function(g){
'use strict';
const panel=document.getElementById('touchControls');
if(!panel)return;
const axes=[0,0,0,0], sources=new Map(), sticks=new Map();
const state={id:'SHOODENN Touch Controller',index:99,mapping:'standard',connected:true,timestamp:0,axes,buttons:[]};
function sync(){
 const down=new Set([...sources.values()].flat());
 state.buttons=Array.from({length:17},(_,i)=>({pressed:down.has(i),touched:down.has(i),value:down.has(i)?1:0}));
 state.timestamp=performance.now();
 for(const button of panel.querySelectorAll('[data-pad]'))button.classList.toggle('pressed',down.has(+button.dataset.pad));
 for(const el of panel.querySelectorAll('[data-dpad] [data-direction]'))el.classList.toggle('pressed',down.has(+el.dataset.direction));
}
function release(id){sources.delete(id);const stick=sticks.get(id);if(stick){axes[stick]=axes[stick+1]=0;sticks.delete(id);}sync();}
function reset(){sources.clear();sticks.clear();axes.fill(0);for(const n of panel.querySelectorAll('.stick-knob'))n.style.transform='';sync();}
function capture(el,e){try{el.setPointerCapture(e.pointerId);}catch{}e.preventDefault();}
for(const button of panel.querySelectorAll('[data-pad]')){
 button.addEventListener('pointerdown',e=>{capture(button,e);sources.set(e.pointerId,[+button.dataset.pad]);sync();});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,e=>release(e.pointerId));
 // Keyboard activation is a brief virtual button press; no duplicate click on touch.
 button.addEventListener('click',e=>{if(e.detail!==0)return;const id='key'+button.dataset.pad;sources.set(id,[+button.dataset.pad]);sync();setTimeout(()=>release(id),110);});
}
const pad=panel.querySelector('[data-dpad]');
function dpad(e){const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),b=[];
 if(y<-.25)b.push(12);if(y>.25)b.push(13);if(x<-.25)b.push(14);if(x>.25)b.push(15);sources.set(e.pointerId,b);sync();}
pad.addEventListener('pointerdown',e=>{capture(pad,e);dpad(e);});
pad.addEventListener('pointermove',e=>{if(sources.has(e.pointerId))dpad(e);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>release(e.pointerId));
for(const el of panel.querySelectorAll('[data-stick]')){
 const idx=+el.dataset.stick,knob=el.querySelector('.stick-knob');
 function move(e){const r=el.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),y=(e.clientY-r.top-r.height/2)/(r.height*.38),m=Math.max(1,Math.hypot(x,y));axes[idx]=x/m;axes[idx+1]=y/m;knob.style.transform='translate('+axes[idx]*r.width*.24+'px,'+axes[idx+1]*r.height*.24+'px)';sync();}
 el.addEventListener('pointerdown',e=>{if([...sticks.values()].includes(idx))return;capture(el,e);sticks.set(e.pointerId,idx);move(e);});
 el.addEventListener('pointermove',e=>{if(sticks.get(e.pointerId)===idx)move(e);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,e=>{if(sticks.has(e.pointerId)){release(e.pointerId);knob.style.transform='';}});
}
g.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
g.ShoodenTouch={state:()=>ShoodenPad.snapshot(state),reset};
sync();
})(window);
