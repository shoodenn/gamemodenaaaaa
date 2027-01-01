window.__SHOODEN_SDK_CONFIG__={"version":3,"layouts":{"landscape":{"reference":[852,393,61,0,61,23],"controls":[{"id":"UP","text":"▲","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":126,"y":205,"w":52,"h":52,"opacity":30,"font":20},{"id":"DOWN","text":"▼","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":126,"y":305,"w":52,"h":52,"opacity":30,"font":20},{"id":"LEFT","text":"◀","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":76,"y":255,"w":52,"h":52,"opacity":30,"font":20},{"id":"RIGHT","text":"▶","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":176,"y":255,"w":52,"h":52,"opacity":30,"font":20},{"id":"CROSS","text":"B","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":664,"y":301,"w":52,"h":52,"opacity":30,"font":20},{"id":"CIRCLE","text":"A","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":722,"y":300,"w":52,"h":52,"opacity":30,"font":20},{"id":"SQUARE","text":"BBB","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":666,"y":240,"w":52,"h":52,"opacity":30,"font":20},{"id":"TRIANGLE","text":"AAA","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":721,"y":241,"w":52,"h":52,"opacity":30,"font":20},{"id":"L1","text":"Select","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":715.521,"y":88.4786,"w":69.5357,"h":48.6857,"opacity":30,"font":20},{"id":"R1","text":"Start","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":714,"y":139,"w":75,"h":51,"opacity":30,"font":20},{"id":"L2","text":"メニュー","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":73,"y":7.14286,"w":88.2714,"h":47.8643,"opacity":100,"font":20},{"id":"START","text":"Ⅱ","image":"","shape":"pill","bg":"#20598c","fg":"#ffffff","x":731,"y":12,"w":60,"h":46,"opacity":100,"font":20}]},"portrait":{"reference":[393,852,0,61,0,36],"controls":[{"id":"UP","text":"▲","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":65,"y":651,"w":52,"h":52,"opacity":100,"font":20},{"id":"DOWN","text":"▼","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":65,"y":751,"w":52,"h":52,"opacity":100,"font":20},{"id":"LEFT","text":"◀","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":15,"y":701,"w":52,"h":52,"opacity":100,"font":20},{"id":"RIGHT","text":"▶","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":115,"y":701,"w":52,"h":52,"opacity":100,"font":20},{"id":"CROSS","text":"B","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":287,"y":693,"w":52,"h":52,"opacity":100,"font":20},{"id":"CIRCLE","text":"A","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":341,"y":694,"w":52,"h":52,"opacity":100,"font":20},{"id":"SQUARE","text":"BBB","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":286,"y":622,"w":52,"h":52,"opacity":100,"font":20},{"id":"TRIANGLE","text":"AAA","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":341,"y":621.062,"w":52,"h":52,"opacity":100,"font":20},{"id":"L1","text":"Select","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":15,"y":556,"w":65,"h":43,"opacity":100,"font":20},{"id":"R1","text":"Start","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":305,"y":555,"w":72,"h":40,"opacity":100,"font":20},{"id":"L2","text":"メニュー","image":"","shape":"circle","bg":"#20598c","fg":"#ffffff","x":12,"y":70,"w":94,"h":59,"opacity":100,"font":20},{"id":"START","text":"Ⅱ","image":"","shape":"pill","bg":"#20598c","fg":"#ffffff","x":323,"y":71,"w":60,"h":46,"opacity":100,"font":20}]}},"keys":{"ArrowDown":13,"ArrowLeft":14,"ArrowRight":15,"ArrowUp":12,"Enter":5,"Escape":9,"KeyA":14,"KeyD":15,"KeyI":4,"KeyK":2,"KeyL":3,"KeyM":8,"KeyS":13,"KeyV":1,"KeyW":12,"Space":0}};
// SHOODENN SDK bridge v0.6.1 — executed before game scripts.
(function(g){
'use strict';
if(g.__shoodenSdkBridge)return;
g.__shoodenSdkBridge=true;
let host;try{if(g.parent!==g&&typeof g.parent.shoodenHostedPads==='function')host=g.parent;}catch{}
// Prevent browser gestures without swallowing ordinary taps, pointer events or game touch handlers.
function installGestureGuard(){
 const doc=document,root=doc.documentElement;if(!root)return;
 root.classList.add('sdk-gesture-lock');
 const viewport='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
 function normalizeViewport(){
  const all=[...doc.querySelectorAll('meta[name="viewport" i]')];
  if(!all.length&&doc.head){const m=doc.createElement('meta');m.name='viewport';m.content=viewport;doc.head.append(m);}
  else for(const m of all)m.content=viewport;
 }
 normalizeViewport();
 if(!doc.getElementById('sdk-gesture-style')){
  const style=doc.createElement('style');style.id='sdk-gesture-style';
  style.textContent=`
 html.sdk-gesture-lock,html.sdk-gesture-lock body{overflow:hidden!important;overscroll-behavior:none!important;touch-action:none!important;-webkit-text-size-adjust:100%!important;}
 html.sdk-gesture-lock body :where(*){touch-action:none!important;overscroll-behavior:none!important;-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-user-drag:none!important;}
 html.sdk-gesture-lock :where(input,textarea,[contenteditable]:not([contenteditable="false"])){user-select:text!important;-webkit-user-select:text!important;}
 #sdk-mandatory-pause[hidden]{display:none!important;}
 `;
  (doc.head||root).append(style);
 }
 const editable=e=>e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
 const stop=e=>{if(e.cancelable&&(!editable(e)||['gesturestart','gesturechange','gestureend'].includes(e.type)||e.touches?.length>1))e.preventDefault();};
 for(const type of ['touchmove','gesturestart','gesturechange','gestureend','dblclick','selectstart','dragstart','contextmenu'])doc.addEventListener(type,stop,{capture:true,passive:false});
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',normalizeViewport,{once:true});
 // Parent launcher is same-origin. Scope the additional lock to game mode only.
 if(host){try{
  const pd=host.document;
  if(!pd.getElementById('sdk-host-gesture-style')){
   const st=pd.createElement('style');st.id='sdk-host-gesture-style';
   st.textContent='html.sg-lock-game-zoom,html.sg-lock-game-zoom body,html.sg-lock-game-zoom #game-session,html.sg-lock-game-zoom #game-frame-slot,html.sg-lock-game-zoom #game-frame-slot iframe{overflow:hidden!important;overscroll-behavior:none!important;touch-action:none!important}';
   pd.head.append(st);
   pd.addEventListener('touchmove',e=>{if(pd.documentElement.classList.contains('sg-lock-game-zoom')&&e.target?.closest?.('#game-session')&&!e.target?.closest?.('#common-pause-card,input,textarea,[contenteditable]')&&e.cancelable)e.preventDefault();},{capture:true,passive:false});
  }
 }catch{}}
}
// The launcher owns the physical display size. The game always receives a
// 1280x720 logical iframe; the launcher scales that entire frame uniformly.
function lockHDFrame(){
 if(!host)return;
 try{
  const frame=g.frameElement,slot=host.document.getElementById('game-frame-slot');
  if(!frame||!slot||frame.parentElement!==slot)return;
  for(const [name,value] of Object.entries({'width':'1280px','height':'720px','min-width':'1280px','min-height':'720px','max-width':'1280px','max-height':'720px','box-sizing':'border-box','border':'0','display':'block','flex':'none'}))frame.style.setProperty(name,value,'important');
  for(const [name,value] of Object.entries({'width':'1280px','height':'720px','min-width':'1280px','min-height':'720px','overflow':'hidden','transform-origin':'top left','box-sizing':'border-box'}))slot.style.setProperty(name,value,'important');
 }catch{}
}
lockHDFrame();
installGestureGuard();
// Keyboard emulation also works when opening exported HTML directly.
// The common pause menu is installed only inside an OS host.
const cfg=g.__SHOODEN_SDK_CONFIG__||{}, nRAF=g.requestAnimationFrame.bind(g), nCAF=g.cancelAnimationFrame.bind(g),
 nSet=g.setTimeout.bind(g), nClear=g.clearTimeout.bind(g), now=g.performance.now.bind(g.performance), dateNow=Date.now.bind(Date);
let paused=false, stoppedAt=0, offset=0, next=1;
const rAFs=new Map(),timers=new Map(),media=new Set(),heldKeys=new Map();
const defaultKeyMap={KeyW:12,ArrowUp:12,KeyS:13,ArrowDown:13,KeyA:14,ArrowLeft:14,KeyD:15,ArrowRight:15,Enter:0,NumpadEnter:0,Space:1,Escape:9,KeyP:9,F10:9};
const keyMap=cfg.keys&&typeof cfg.keys==='object'?{...cfg.keys,Escape:9}:defaultKeyMap;
const releasedKeys=new Map();
const clearKeys=()=>{heldKeys.clear();releasedKeys.clear();};
function keyActive(i){const t=now();for(const [k,v] of releasedKeys)if(t>=v.until)releasedKeys.delete(k);return !paused&&([...heldKeys.values()].some(v=>v.i===i)||[...releasedKeys.values()].some(v=>v.i===i));}
const nativeGet=typeof navigator.getGamepads==='function'?navigator.getGamepads.bind(navigator):()=>[];
function nativePads(){try{return Array.from(nativeGet()||[]).filter(p=>p&&p.connected!==false);}catch{return [];}}
const zeroButton=()=>({pressed:false,touched:false,value:0});
const keyboardState=()=>({id:'SDK keyboard',index:99,mapping:'standard',connected:true,physical:false,axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>{const on=keyActive(i);return {pressed:on,touched:on,value:on?1:0};})});
const protectedPad={read:()=>pads(),readLocal:nativePads,clearKeyboard:clearKeys,isPhysical:p=>!!p&&p.physical!==false,pressed:(p,i)=>!!(p?.buttons?.[i]?.pressed||p?.buttons?.[i]?.value>.5),keyboardState,KEY_MAP:Object.freeze({...keyMap})};
// Games can load the original Shared/controller.js after this bridge. Retain its
// additional helpers, but never let it replace the SDK input implementation.
function adoptHelpers(other){if(other&&typeof other==='object')for(const [k,v] of Object.entries(other))if(!Object.prototype.hasOwnProperty.call(protectedPad,k))protectedPad[k]=v;}
adoptHelpers(g.ShoodenPad);
try{Object.defineProperty(g,'ShoodenPad',{configurable:true,enumerable:true,get:()=>protectedPad,set:adoptHelpers});}catch{Object.assign(g.ShoodenPad||{},protectedPad);g.ShoodenPad=g.ShoodenPad||protectedPad;}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const consumed=e=>{e.preventDefault();e.stopImmediatePropagation();};
const ignore=e=>e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.keyCode===229||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
g.addEventListener('keydown',e=>{
 if(ignore(e))return;
 const i=own(keyMap,e.code)?keyMap[e.code]:undefined;
 if(Number.isInteger(i)&&i>=0&&i<=16){
  if(!paused&&(!e.repeat||heldKeys.has(e.code))){if(!heldKeys.has(e.code))heldKeys.set(e.code,{i,start:now()});releasedKeys.delete(e.code);}
  if(cfg.keys)consumed(e);
 }else if(cfg.keys&&own(defaultKeyMap,e.code))consumed(e); // cleared defaults must not reach the legacy adapter
},true);
g.addEventListener('keyup',e=>{
 const h=heldKeys.get(e.code);if(h){heldKeys.delete(e.code);if(!paused&&now()<h.start+42)releasedKeys.set(e.code,{i:h.i,until:h.start+42});}
 if(cfg.keys&&(h||own(keyMap,e.code)||own(defaultKeyMap,e.code))&&!ignore(e))consumed(e);
},true);
g.addEventListener('blur',clearKeys);g.addEventListener('pagehide',clearKeys);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys();});
function mergeKeyboard(list){
 const keys=keyboardState(),p=list[0];
 if(!p)return [keys];
 const merged={id:p.id,index:p.index,mapping:p.mapping||'standard',connected:p.connected!==false,physical:p.physical!==false,timestamp:p.timestamp,axes:Array.from(p.axes||[]),buttons:Array.from({length:Math.max(17,p.buttons?.length||0)},(_,i)=>{
  const a=p.buttons?.[i]||zeroButton(),b=keys.buttons[i]||zeroButton();return {pressed:!!a.pressed||b.pressed,touched:!!a.touched||b.touched,value:Math.max(Number(a.value)||0,b.value)};
 })};
 return [merged,...list.slice(1)];
}
function pads(){
 let list;try{list=host?host.shoodenHostedPads():nativePads();}catch{list=nativePads();}
 if(!Array.isArray(list))list=nativePads();
 const result=mergeKeyboard(list.filter(p=>p&&p.connected!==false));
 if(paused||g.shoodenPauseActive)return result.map(x=>({...x,axes:Array.from(x.axes||[],()=>0),buttons:Array.from(x.buttons||[],zeroButton)}));
 return result;
}
try{Object.defineProperty(navigator,'getGamepads',{configurable:true,value:pads});}catch{console.warn('SHOODENN SDK: Gamepad API could not be adapted');}
if(!host)return; // No shared pause menu when opened outside the launcher.
const clock=()=> (paused?stoppedAt:now())-offset;
function scheduleFrame(id,r){if(!paused)r.native=nRAF(()=>{r.native=null;if(paused)return;rAFs.delete(id);r.fn(clock());});}
g.requestAnimationFrame=fn=>{if(typeof fn!=='function')throw TypeError('callback');const id=next++,r={fn,native:null};rAFs.set(id,r);scheduleFrame(id,r);return id;};
g.cancelAnimationFrame=id=>{const r=rAFs.get(id);if(r?.native!=null)nCAF(r.native);rAFs.delete(id);};
function arm(id,t){if(paused)return;t.native=nSet(()=>{t.native=null;if(paused||!timers.has(id))return;if(!t.repeat)timers.delete(id);else{t.due=clock()+Math.max(1,t.delay);arm(id,t);}t.fn.apply(g,t.args);},Math.max(0,t.due-clock()));}
function timer(fn,delay,repeat,args){if(typeof fn!=='function')throw TypeError('SDK: use a function as timer callback');delay=Math.max(0,Math.min(2147483647,Number(delay)||0));const id=next++,t={fn,delay,repeat,args,due:clock()+delay,native:null};timers.set(id,t);arm(id,t);return id;}
g.setTimeout=(fn,d,...a)=>timer(fn,d,false,a);g.setInterval=(fn,d,...a)=>timer(fn,d,true,a);
g.clearTimeout=g.clearInterval=id=>{const t=timers.get(id);if(t?.native!=null)nClear(t.native);timers.delete(id);};
try{Object.defineProperty(g.performance,'now',{configurable:true,value:clock});Date.now=()=>dateNow()-offset-(paused?now()-stoppedAt:0);}catch{}
let animationList=[];
function setPaused(value){
 value=!!value;if(paused===value)return true;
 if(value){stoppedAt=now();paused=true;clearKeys();
  for(const r of rAFs.values()){if(r.native!=null)nCAF(r.native);r.native=null;}
  for(const t of timers.values()){if(t.native!=null)nClear(t.native);t.native=null;}
  for(const m of document.querySelectorAll('audio,video'))if(!m.paused){media.add(m);m.pause();}
  try{animationList=document.getAnimations().filter(a=>a.playState==='running');animationList.forEach(a=>a.pause());}catch{}
 }else{offset+=now()-stoppedAt;paused=false;
  for(const [id,r] of rAFs)scheduleFrame(id,r);
  for(const [id,t] of timers)arm(id,t);
  for(const m of media){try{m.play()?.catch(()=>{});}catch{}}media.clear();
  animationList.forEach(a=>{try{a.play();}catch{}});animationList=[];
 }
 g.shoodenPauseActive=paused;return true;
}
// Keep the required OS hook even if a game assigns its own callback later.
let gamePauseHook=typeof g.shoodenSetPaused==='function'?g.shoodenSetPaused:null,callingPauseHook=false;
function mandatoryPause(value){
 if(gamePauseHook&&!callingPauseHook){callingPauseHook=true;try{gamePauseHook(!!value);}catch(e){console.warn('SDK game pause callback:',e);}finally{callingPauseHook=false;}}
 setPaused(value);return true;
}
try{Object.defineProperty(g,'shoodenSetPaused',{configurable:true,get:()=>mandatoryPause,set:fn=>{if(fn!==mandatoryPause)gamePauseHook=typeof fn==='function'?fn:null;}});}catch{if(typeof g.shoodenSetPaused!=='function')g.shoodenSetPaused=mandatoryPause;}
if(typeof g.shoodenReturnToTitle!=='function')g.shoodenReturnToTitle=()=>{g.location.reload();return true;};
// Independent, mandatory pause button. It survives games clearing the OS virtual controls.
function visualPanelVisible(){
 if(!cfg.layouts)return false;
 try{const panel=host.document.querySelector('#game-session .sg-virtual');return !!panel&&!panel.hidden&&!!panel.querySelector('[data-control-id="sdk-layout-START"]');}catch{return false;}
}
function mountVisualControls(){
 const controls=new Map();let lastKey='';
 const valid=new Set(['UP','DOWN','LEFT','RIGHT','CROSS','CIRCLE','SQUARE','TRIANGLE','L1','R1','L2','R2','L3','R3','SELECT','START','LEFT_STICK','RIGHT_STICK']);
 const size=n=>Math.max(0,Math.ceil(parseFloat(n)||0));
 function tick(){
  let api,hostBox,view;
  try{
   api=host.shoodenController(g,document);
   hostBox=host.document.getElementById('game-session');
   view=host.document.getElementById('viewport');
  }catch{}
  if(!api||!hostBox||!view){nSet(tick,200);return;}
  const rect=hostBox.getBoundingClientRect(),w=rect.width,h=rect.height;
  if(w<1||h<1){nSet(tick,200);return;}
  const portrait=host.matchMedia('(orientation: portrait)').matches;
  const cfgLayout=cfg.layouts[portrait?'portrait':'landscape'];
  if(!cfgLayout||!Array.isArray(cfgLayout.reference)||!Array.isArray(cfgLayout.controls)){nSet(tick,250);return;}
  const [rw,rh,rl,rt,rr,rb]=cfgLayout.reference;
  const css=host.getComputedStyle(view),inset=v=>{const n=size(v);return n?n+2:0;};
  const l=inset(css.paddingLeft),t=inset(css.paddingTop),r=inset(css.paddingRight),b=inset(css.paddingBottom);
  const sw=Math.max(1,w-l-r),sh=Math.max(1,h-t-b),sx=sw/Math.max(1,rw-rl-rr),sy=sh/Math.max(1,rh-rt-rb),sc=Math.min(sx,sy);
  const geometry=[portrait,w,h,l,t,r,b].join(':');
  const active=new Set();
  const defs=cfgLayout.controls.filter(c=>valid.has(c.id));
  if(!defs.some(c=>c.id==='START'))defs.push({id:'START',text:'Ⅱ',shape:'pill',x:rw-rr-70,y:rt+10,w:60,h:46,bg:'#20598c',fg:'#ffffff',opacity:100,font:20});
  for(const c of defs){
   const id='sdk-layout-'+c.id;active.add(id);
   const bw=Math.min(sw,Math.max(24,Number(c.w)*sc)),bh=Math.min(sh,Math.max(24,Number(c.h)*sc));
   const x=Math.max(l,Math.min(l+sw-bw,l+(Number(c.x)-rl)*sx)),y=Math.max(t,Math.min(t+sh-bh,t+(Number(c.y)-rt)*sy));
   const stick=c.id==='LEFT_STICK'||c.id==='RIGHT_STICK';
   const spec={id,visible:true,left:x+'px',top:y+'px',width:bw+'px',height:bh+'px',shape:c.shape,background:c.bg,color:c.fg,opacity:Math.max(.2,Math.min(1,c.opacity/100)),fontSize:Math.max(9,c.font*sc)+'px',border:'1px solid rgba(210,235,255,.8)',text:c.text,ariaLabel:c.id,style:{touchAction:'none'}};
   if(c.image){spec.image=c.image;spec.backgroundSize='contain';}if(stick)spec.stick=c.id==='LEFT_STICK'?'LEFT':'RIGHT';else spec.button=c.id;
   const exists=!!hostBox.querySelector('[data-control-id="'+id+'"]');
   if(!exists){if(stick)api.createStick(spec);else api.createButton(spec);}
   else if(geometry!==lastKey||!controls.has(id)){if(stick)api.updateStick(id,spec);else api.updateButton(id,spec);}
   controls.set(id,stick);
  }
  for(const [id,stick] of controls)if(!active.has(id)){if(stick)api.removeStick(id);else api.removeButton(id);controls.delete(id);}
  lastKey=geometry;nSet(tick,200);
 }
 tick();
}
let mounted=false;
function mount(){
 if(mounted)return;
 if(!document.body){nSet(mount,50);return;}
 mounted=true;
 let pause=document.getElementById('sdk-mandatory-pause');
 if(!pause){
  pause=document.createElement('button');pause.id='sdk-mandatory-pause';pause.type='button';pause.textContent='Ⅱ';pause.setAttribute('aria-label','ポーズ');
  pause.style.cssText='position:fixed!important;top:max(10px,env(safe-area-inset-top))!important;right:max(10px,env(safe-area-inset-right))!important;z-index:2147483647!important;width:60px!important;height:48px!important;border:2px solid #8dcfff!important;border-radius:12px!important;background:#152b46!important;color:#fff!important;font:bold 25px system-ui!important;touch-action:none!important;cursor:pointer!important;padding:0!important;margin:0!important;box-sizing:border-box!important;';
  pause.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();try{host.shoodenRequestPause(g);}catch{}});
  document.body.append(pause);
 }
 function updatePause(){
  // OS menu uses the physical controller's OPTIONS button when a pad is connected.
  try{const p=host.shoodenHostedPads();pause.hidden=(Array.isArray(p)&&p.some(x=>!!x&&x.connected!==false&&x.physical!==false))||visualPanelVisible();}catch{pause.hidden=false;}
  if(!pause.isConnected)document.body?.append(pause);
  nSet(updatePause,250);
 }
 updatePause();
 if(cfg.layouts){mountVisualControls();return;}
 const chosen=new Set(Array.isArray(cfg.controls)?cfg.controls:[]); // empty = pause only
 // Older exported games remain compatible if the bridge is manually replaced.
 if(!Array.isArray(cfg.controls)&&cfg.touch){
  if(cfg.touch==='stick')chosen.add('LEFT_STICK');else for(const k of ['UP','DOWN','LEFT','RIGHT'])chosen.add(k);
  for(const k of ['CROSS','CIRCLE'])chosen.add(k);
  if(cfg.extra){chosen.add('SQUARE');chosen.add('TRIANGLE');}
 }
 if(!chosen.size)return;
 function mountOptional(){
  let api;try{api=host.shoodenController(g,document);}catch{}
  if(!api){nSet(mountOptional,250);return;}
  const specs=[
   ['UP','▲','64px','118px'],['DOWN','▼','64px','8px'],['LEFT','◀','10px','63px'],['RIGHT','▶','118px','63px'],
   ['CROSS','×',null,'8px','64px'],['CIRCLE','○',null,'63px','10px'],['SQUARE','□',null,'63px','118px'],['TRIANGLE','△',null,'118px','64px'],
   ['L1','L1','12px',null,null,'12px'],['R1','R1',null,null,'84px','12px'],
   ['L2','L2','68px',null,null,'12px'],['R2','R2',null,null,'140px','12px'],
   ['SELECT','SELECT','126px',null,null,'12px'],['L3','L3','12px','174px'],['R3','R3',null,'174px','10px']
  ];
  for(const [key,text,left,bottom,right,top] of specs)if(chosen.has(key))api.createButton({id:'sdk-'+key,button:key,text,left:left||undefined,right:right||undefined,top:top||undefined,bottom:bottom||undefined,width:'50px',height:'50px',shape:'circle',fontSize:key==='SELECT'?'10px':'19px'});
  if(chosen.has('LEFT_STICK'))api.createStick({id:'sdk-stick-left',stick:'LEFT',left:'12px',bottom:chosen.has('UP')||chosen.has('DOWN')||chosen.has('LEFT')||chosen.has('RIGHT')?'230px':'12px',width:'112px',height:'112px'});
  if(chosen.has('RIGHT_STICK'))api.createStick({id:'sdk-stick-right',stick:'RIGHT',right:'12px',bottom:['CROSS','CIRCLE','SQUARE','TRIANGLE'].some(k=>chosen.has(k))?'230px':'12px',width:'112px',height:'112px'});
 }
 mountOptional();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(window);

/* Game-side save API. Register when the game state is initialized; restoring is explicit. */
(function(g){
'use strict';
if(g.ShoodenSave)return;
let hooks=null;
function record(){try{if(parent!==g)return parent.shoodenReadGameSave?.(g)||null;}catch{}return null;}
g.ShoodenSave={
 register(options){
  if(!options||typeof options.capture!=='function')throw new TypeError('capture is required');
  hooks=options;
  g.shoodenCaptureSave=()=>hooks.capture();
  return record();
 },
 read:record,
 restore(){
  const saved=record();if(!saved?.hasSnapshot||typeof hooks?.restore!=='function')return false;
  hooks.restore(saved.snapshot);return true;
 }
};
})(window);
