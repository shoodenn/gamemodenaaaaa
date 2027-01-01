/* Game-only browser gesture guard. Does not intercept normal pointer/click input. */
(function(g){
'use strict';
const root=document.documentElement;root.classList.add('sg-game-guard');
const editable=t=>!!t?.closest?.('input,textarea,[contenteditable]:not([contenteditable="false"])');
let meta=document.querySelector('meta[name="viewport"]');
if(!meta){meta=document.createElement('meta');meta.name='viewport';document.head.append(meta);}
meta.content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
for(const type of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(type,e=>{if(!editable(e.target)&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
for(const type of ['selectstart','dragstart','contextmenu'])document.addEventListener(type,e=>{if(!editable(e.target))e.preventDefault()},{capture:true});
document.addEventListener('touchmove',e=>{if(e.touches?.length>1&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
})(window);
