/* Standard Gamepad input primitives. This file deliberately contains NO game layouts. */
(function(g){
'use strict';
const base=new URL('./',new URL(document.currentScript.dataset.sgSource||document.currentScript.src,location.href));
const names=Object.freeze({CROSS:0,CIRCLE:1,SQUARE:2,TRIANGLE:3,L1:4,R1:5,L2:6,R2:7,SELECT:8,START:9,L3:10,R3:11,UP:12,DOWN:13,LEFT:14,RIGHT:15,PS:16});
const templates={};
const packed=document.getElementById('sg-pause-templates');
function pauseCard(mode){
 if(packed&&!templates[mode]){try{const html=JSON.parse(packed.textContent)[mode];if(html)templates[mode]=new DOMParser().parseFromString(html,'text/html').querySelector('#common-pause-card');}catch{}}
 return templates[mode]?.cloneNode(true);
}
if(!packed)for(const [mode,file] of [['game','ゲームポーズ.html'],['system','システムポーズ.html']]){
 fetch(new URL(file,base)).then(r=>{if(!r.ok)throw Error(file);return r.text()}).then(html=>{templates[mode]=new DOMParser().parseFromString(html,'text/html').querySelector('#common-pause-card')}).catch(console.error);
}
const axes=[0,0,0,0], holds=new Map(),pulses=new Map(),records=new Map(),stickHolds=new Map();
const pad={id:'SHOODENN Virtual Controller',index:99,mapping:'standard',connected:true,physical:false,timestamp:0,axes,buttons:[]};
let owner=null,panel=null,api=null,serial=0,mode='gamepad',isVisible=false,orientation='',slideHandler=null;
function buttonIndex(v){const i=typeof v==='number'?v:names[String(v).toUpperCase()];if(!Number.isInteger(i)||i<0||i>16)throw RangeError('Unknown gamepad button '+v);return i;}
function sync(){
 const t=performance.now();for(const [ptr,h] of pulses)if(h.until<=t)pulses.delete(ptr);const down=new Set([...holds.values(),...pulses.values()].map(h=>h.index));
 pad.buttons=Array.from({length:17},(_,i)=>({pressed:down.has(i),touched:down.has(i),value:down.has(i)?1:0}));pad.timestamp=performance.now();
 records.forEach(r=>{if(r.type==='button')r.el.classList.toggle('pressed',[...holds.values()].some(h=>h.id===r.id));});
}
function releaseId(id){
 for(const [ptr,h] of holds)if(h.id===id)holds.delete(ptr);for(const [ptr,h] of pulses)if(h.id===id)pulses.delete(ptr);
 for(const [ptr,h] of stickHolds)if(h.id===id){axes[h.axis]=axes[h.axis+1]=0;stickHolds.delete(ptr);}
 const r=records.get(id);if(r?.knob)r.knob.style.transform='';sync();
}
function reset(){holds.clear();pulses.clear();stickHolds.clear();axes.fill(0);records.forEach(r=>{if(r.knob)r.knob.style.transform=''});sync();}
function mount(host){
 if(!panel){panel=document.createElement('section');panel.className='sg-virtual';panel.setAttribute('aria-label','タッチコントローラー');panel.hidden=true;}
 if(panel.parentElement!==host)host.append(panel);return panel;
}
function mergeSpec(a,b){return {...a,...b,style:{...a.style,...b.style},portrait:{...a.portrait,...b.portrait,style:{...a.portrait?.style,...b.portrait?.style}},landscape:{...a.landscape,...b.landscape,style:{...a.landscape?.style,...b.landscape?.style}}};}
const lengths=['left','right','top','bottom','width','height','minWidth','minHeight','maxWidth','maxHeight','fontSize','borderRadius','padding','margin'];
function cssValue(k,v){return typeof v==='number'&&lengths.includes(k)?v+'px':String(v);}
function imageURL(url){try{return new URL(url,owner?.baseURI||document.baseURI).href}catch{return '';}}
function render(r){
 const s=r.spec,over=s[orientation]||{},v={...s,...over,style:{...s.style,...over.style}},el=r.el;
 el.style.cssText='';
 for(const k of [...lengths,'color','background','backgroundColor','border','opacity','fontFamily','fontWeight','boxShadow','textShadow','transform','zIndex','clipPath','backgroundSize','backgroundPosition'])if(v[k]!=null)el.style[k]=cssValue(k,v[k]);
 if(v.shape==='circle')el.style.borderRadius='50%';else if(v.shape==='pill')el.style.borderRadius='999px';else if(v.shape==='rectangle'||v.shape==='square')el.style.borderRadius='0';
 if(v.image){el.style.backgroundImage='url('+JSON.stringify(imageURL(v.image))+')';el.style.backgroundSize=v.backgroundSize||'contain';el.style.backgroundRepeat='no-repeat';el.style.backgroundPosition=v.backgroundPosition||'center';}
 for(const [k,x] of Object.entries(v.style||{})){if(x==null)continue;if(k.includes('-'))el.style.setProperty(k,cssValue(k,x));else el.style[k]=cssValue(k,x);}
 if(r.type==='button'){el.textContent=v.text??'';el.setAttribute('aria-label',v.ariaLabel||v.text||String(v.button));el.dataset.pad=String(buttonIndex(v.button));if(v.pressedState!=null)el.setAttribute('aria-pressed',String(!!v.pressedState));else el.removeAttribute('aria-pressed');}
 else{el.setAttribute('aria-label',v.ariaLabel||(v.stick==='RIGHT'?'右スティック':'左スティック'));if(v.knobStyle)Object.assign(r.knob.style,v.knobStyle);}
 el.hidden=v.visible===false||r.hidden;
 panel.hidden=!isVisible||![...records.values()].some(x=>!x.el.hidden);
}
function refreshOrientation(){const value=matchMedia('(orientation: portrait)').matches?'portrait':'landscape';if(orientation!==value){orientation=value;reset();records.forEach(render);}}
function remove(id){const r=records.get(id);if(!r)return false;releaseId(id);r.el.remove();records.delete(id);panel.hidden=!isVisible||![...records.values()].some(x=>!x.el.hidden);return true;}
function clear(){for(const id of [...records.keys()])remove(id);reset();}
function create(spec,type){
 if(!spec||typeof spec!=='object')throw TypeError('Control specification required');
 const id=String(spec.id??'control-'+(++serial));if(records.has(id))remove(id);
 if(type==='button')buttonIndex(spec.button);
 else if(!['LEFT','RIGHT',0,2].includes(spec.stick))throw RangeError('Stick must be LEFT or RIGHT');
 const el=document.createElement(type==='button'?'button':'div');el.className=type==='button'?'sg-input-button':'sg-input-stick';el.dataset.controlId=id;
 if(type==='button')el.type='button';else el.setAttribute('role','group');
 const r={id,type,el,spec:{...spec},hidden:false,knob:null};records.set(id,r);
 if(type==='stick'){r.knob=document.createElement('i');el.append(r.knob);}
 function release(e){if(type==='button'){const h=holds.get(e.pointerId);if(h?.id===id){holds.delete(e.pointerId);if(e.type!=='pointercancel'&&performance.now()-h.start<42)pulses.set(e.pointerId,{...h,until:h.start+42});sync();r.spec.onRelease?.();}}else{const h=stickHolds.get(e.pointerId);if(h?.id===id){stickHolds.delete(e.pointerId);axes[h.axis]=axes[h.axis+1]=0;r.knob.style.transform='';sync();}}}
 function stickMove(e){const h=stickHolds.get(e.pointerId);if(!h||h.id!==id)return;const b=el.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/Math.max(1,b.width*.36),y=(e.clientY-b.top-b.height/2)/Math.max(1,b.height*.36),d=Math.max(1,Math.hypot(x,y));axes[h.axis]=x/d;axes[h.axis+1]=y/d;r.knob.style.transform='translate('+axes[h.axis]*b.width*.26+'px,'+axes[h.axis+1]*b.height*.26+'px)';sync();}
 function press(e){
  if(!isVisible||el.hidden)return;e.preventDefault();e.stopPropagation();try{el.setPointerCapture(e.pointerId)}catch{}
  if(type==='button'){const index=buttonIndex(r.spec.button);pulses.delete(e.pointerId);holds.set(e.pointerId,{id,index,start:performance.now()});sync();r.spec.onPress?.(index);}
  else{const axis=r.spec.stick==='RIGHT'||r.spec.stick===2?2:0;if([...stickHolds.values()].some(h=>h.axis===axis))return;stickHolds.set(e.pointerId,{id,axis});stickMove(e);}
 }
 if(typeof g.PointerEvent==='function'){
  el.addEventListener('pointerdown',press);
  if(type==='stick')el.addEventListener('pointermove',stickMove);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,release);
 }else{
  // Old WKWebView may provide only Touch Events, not Pointer Events.
  const touch=(fn,e)=>{if(e.cancelable)e.preventDefault();e.stopPropagation();for(const t of Array.from(e.changedTouches||[]))fn({pointerId:t.identifier,clientX:t.clientX,clientY:t.clientY,type:e.type==='touchcancel'?'pointercancel':e.type,preventDefault(){},stopPropagation(){}});};
  el.addEventListener('touchstart',e=>touch(press,e),{passive:false});
  if(type==='stick')el.addEventListener('touchmove',e=>touch(stickMove,e),{passive:false});
  for(const event of ['touchend','touchcancel'])el.addEventListener(event,e=>touch(release,e),{passive:false});
  el.addEventListener('mousedown',e=>press({pointerId:-1,clientX:e.clientX,clientY:e.clientY,preventDefault:()=>e.preventDefault(),stopPropagation:()=>e.stopPropagation()}));
  el.addEventListener('mouseup',e=>release({pointerId:-1,type:'mouseup'}));
 }
 el.addEventListener('contextmenu',e=>e.preventDefault());
 panel.append(el);render(r);return id;
}
function update(id,patch){const r=records.get(id);if(!r)return false;const prev=r.spec;const next=mergeSpec(prev,patch);if(r.type==='button')buttonIndex(next.button);if(next.button!==prev.button||next.stick!==prev.stick||next.visible===false)releaseId(id);r.spec=next;render(r);return true;}
function hide(id,hidden){const r=records.get(id);if(!r)return false;r.hidden=hidden;if(hidden)releaseId(id);render(r);return true;}
function activate(doc,host){
 mount(host);if(owner===doc&&api)return api;
 clear();owner=doc;mode='gamepad';slideHandler=null;const identity=++serial;const guard=fn=>(...args)=>identity===serialOwner&&owner===doc?fn(...args):undefined;serialOwner=identity;
 api={createButton:guard(s=>create(s,'button')),createStick:guard(s=>create(s,'stick')),updateButton:guard(update),updateStick:guard(update),showButton:guard(id=>hide(id,false)),hideButton:guard(id=>hide(id,true)),removeButton:guard(remove),removeStick:guard(remove),clear:guard(clear),setInputMode:guard(()=>{mode='gamepad';}),setSlideHandler:guard(fn=>{slideHandler=typeof fn==='function'?fn:null;}),getState:guard(()=>pad)};
 return api;
}
let serialOwner=0;
function setVisible(v){v=!!v;if(v===isVisible)return;isVisible=v;if(!v)reset();if(panel)panel.hidden=!isVisible||![...records.values()].some(r=>!r.el.hidden);}
g.addEventListener('blur',reset);g.addEventListener('resize',refreshOrientation);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
refreshOrientation();sync();
g.ShoodenEmulator={mount,activate,setVisible,refreshOrientation,reset,state:()=>{if(pulses.size)sync();return pad;},mode:()=>mode,panel:()=>panel,owner:()=>owner,canSlide:()=>isVisible&&typeof slideHandler==='function',slide:(x,y)=>{if(isVisible)slideHandler?.(x,y)},pauseCard};
})(window);
