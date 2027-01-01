/* One logical Gamepad input: physical pads + keyboard + on-screen components.
   Game developers read ShoodenPad.read(); readLocal() is ONLY physical hardware. */
(function(g){
'use strict';
const finite=v=>Number.isFinite(Number(v))?Math.max(-1,Math.min(1,Number(v))):0;
const KEY_MAP=Object.freeze({KeyW:12,ArrowUp:12,KeyS:13,ArrowDown:13,KeyA:14,ArrowLeft:14,KeyD:15,ArrowRight:15,Space:1,Enter:0,NumpadEnter:0,Escape:9,KeyP:9,F10:9});
const held=new Map(),released=new Map();const MIN_PULSE=42;
const now=()=>performance.now();
function editable(e){return e.isComposing||e.keyCode===229||e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])');}
function clearKeyboard(){held.clear();released.clear();}
function keyDown(e){
 const i=KEY_MAP[e.code];if(i===undefined||e.ctrlKey||e.metaKey||e.altKey||editable(e))return;
 // The mapped key is exclusively owned by the common Gamepad adapter.
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat&&!held.has(e.code))return;
 if(!held.has(e.code)){held.set(e.code,{i,start:now()});released.delete(e.code);try{g.shoodenInputGesture?.(e)}catch{}}
}
function keyUp(e){
 const h=held.get(e.code);if(!h)return;held.delete(e.code);const until=h.start+MIN_PULSE;
 if(until>now())released.set(e.code,{i:h.i,until});
 e.preventDefault();e.stopImmediatePropagation();
}
g.addEventListener('keydown',keyDown,true);g.addEventListener('keyup',keyUp,true);
g.addEventListener('blur',clearKeyboard);g.addEventListener('pagehide',clearKeyboard);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeyboard()});
function button(v){const value=typeof v==='number'||typeof v==='boolean'?Math.max(0,finite(Number(v))):Math.max(0,finite(v?.value));return {pressed:typeof v?.pressed==='boolean'?v.pressed:value>.5,touched:typeof v?.touched==='boolean'?v.touched:value>0,value};}
function snapshot(p){
 if(!p)return null;return {id:String(p.id||'Controller'),index:Number(p.index)||0,mapping:p.mapping||'standard',connected:p.connected!==false,physical:p.physical!==false,timestamp:Number(p.timestamp)||0,axes:Array.from(p.axes||[],finite),buttons:Array.from({length:Math.max(17,p.buttons?.length||0)},(_,i)=>button(p.buttons?.[i]))};
}
function neutral(){return {id:'SHOODENN Unified Controller',index:99,mapping:'standard',connected:true,physical:false,timestamp:now(),axes:[0,0,0,0],buttons:Array.from({length:17},()=>button(0))};}
function keyboardState(){const p=neutral(),t=now();for(const [k,h] of released){if(t>=h.until)released.delete(k);else p.buttons[h.i]=button(1);}for(const h of held.values())p.buttons[h.i]=button(1);return p;}
function combine(real=[],...virtual){
 const pads=Array.from(real||[]).filter(p=>p&&p.connected!==false).map(snapshot);
 const p=pads[0]||neutral();
 for(const v of virtual){if(!v)continue;for(let i=0;i<Math.max(17,v.buttons?.length||0);i++){const a=p.buttons[i]||button(0),b=button(v.buttons?.[i]);p.buttons[i]={value:Math.max(a.value,b.value),pressed:a.pressed||b.pressed,touched:a.touched||b.touched};}
 for(let i=0;i<4;i++){const x=finite(v.axes?.[i]);if(Math.abs(x)>Math.abs(p.axes[i]||0))p.axes[i]=x;}}
 p.timestamp=now();return [p,...pads.slice(1)];
}
function readLocal(){try{const get=navigator.getGamepads||navigator.webkitGetGamepads;if(typeof get!=='function')return [];const raw=get.call(navigator);return g.ShoodenPadMapping?.normalizeList(raw)||Array.from(raw||[]).filter(p=>p&&p.connected!==false)}catch{return []}}
let remote=[],received=-Infinity;
g.addEventListener('message',e=>{if(g.parent===g||e.source!==g.parent||e.origin!==(g.origin&&g.origin!=='null'?g.origin:location.origin)||e.data?.type!=='shooden:pad-state'||!Array.isArray(e.data.pads))return;remote=e.data.pads.map(snapshot).filter(Boolean);received=now()});
function read(){
 if(g.parent!==g){try{if(typeof parent.shoodenHostedPads==='function')return parent.shoodenHostedPads();}catch{}if(now()-received<350&&remote.length)return combine(remote,keyboardState());}
 return combine(readLocal(),keyboardState());
}
function isPhysical(p){return !!p&&p.physical!==false;}
const pressed=(p,i)=>!!(p?.buttons?.[i]?.pressed||p?.buttons?.[i]?.value>.5);
function direction(p){
 if(pressed(p,12))return 'up';if(pressed(p,13))return 'down';if(pressed(p,14))return 'left';if(pressed(p,15))return 'right';
 const x=p?.axes?.[0]||0,y=p?.axes?.[1]||0;return Math.max(Math.abs(x),Math.abs(y))>.55?(Math.abs(x)>=Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')):'';
}
g.ShoodenPad={read,readLocal,snapshot,combine,keyboardState,clearKeyboard,isPhysical,pressed,direction,KEY_MAP};
})(window);
