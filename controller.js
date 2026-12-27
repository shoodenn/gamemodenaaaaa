/* Standard browser gamepad mapping: DualShock 4, DualSense, Backbone, other standard pads.
   The launcher can relay the same state to its embedded pages; touch pad uses identical indices. */
(function(g){
'use strict';
const finite=(v)=>Number.isFinite(Number(v))?Math.max(-1,Math.min(1,Number(v))):0;
function snapshot(p){
 if(!p)return null;
 return {id:String(p.id||'Controller'),index:Number(p.index)||0,mapping:p.mapping||'',connected:p.connected!==false,
  timestamp:Number(p.timestamp)||0,axes:Array.from({length:4},(_,i)=>finite(p.axes?.[i])),
  buttons:Array.from({length:Math.max(17,p.buttons?.length||0)},(_,i)=>{
   const v=p.buttons?.[i],value=typeof v==='number'?Math.max(0,finite(v)):Math.max(0,finite(v?.value));
   return {pressed:!!v?.pressed||value>.5,touched:!!v?.touched||value>0,value};
  })};
}
function readLocal(){
 try{const get=navigator.getGamepads||navigator.webkitGetGamepads;return typeof get==='function'?Array.from(get.call(navigator)||[]).filter(p=>p&&p.connected!==false).map(snapshot):[];}
 catch{return [];}
}
let remote=[],received=-Infinity;
g.addEventListener?.('message',e=>{
 if(g.parent===g||e.source!==g.parent||e.origin!==location.origin||e.data?.type!=='shooden:pad-state'||!Array.isArray(e.data.pads))return;
 remote=e.data.pads.filter(p=>p&&p.connected!==false).map(snapshot);received=performance.now();
});
function read(){
 const local=readLocal();if(local.length)return local;
 if(g.parent!==g){
  try{if(typeof parent.shoodenHostedPads==='function')return parent.shoodenHostedPads().map(snapshot);}catch{}
  if(performance.now()-received<350)return remote;
 }
 return local;
}
const pressed=(p,i)=>!!(p?.buttons?.[i]?.pressed||p?.buttons?.[i]?.value>.5);
function direction(p){
 if(pressed(p,12))return 'up';if(pressed(p,13))return 'down';if(pressed(p,14))return 'left';if(pressed(p,15))return 'right';
 const x=p?.axes?.[0]||0,y=p?.axes?.[1]||0;
 return Math.max(Math.abs(x),Math.abs(y))>.55?(Math.abs(x)>=Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')):'';
}
g.ShoodenPad={read,readLocal,snapshot,pressed,direction};
})(window);
