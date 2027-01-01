/* Game-side API. The game decides WHEN to add controls and exactly how they look. */
(function(g){
'use strict';
function host(){try{return parent!==g?parent.shoodenController?.(g,document):null}catch{return null}}
const Controller={};
for(const name of ['createButton','createStick','updateButton','updateStick','showButton','hideButton','removeButton','removeStick','clear','setInputMode','setSlideHandler','getState'])Controller[name]=(...args)=>host()?.[name](...args);
Controller.read=()=>g.ShoodenPad?.read()||[];Controller.getState=()=>Controller.read()[0]||null;
Controller.requestPause=()=>{try{return parent!==g&&parent.shoodenRequestPause?.(g)}catch{return false}};
Controller.bindScene=(getScene,build)=>{
 let last,previousHost,stopped=false,raf;
 function tick(){
  if(stopped)return;const scene=getScene();const a=(!previousHost||scene!==last)?host():previousHost;
  if(a&&(a!==previousHost||scene!==last)){a.clear();a.setSlideHandler(null);previousHost=a;last=scene;build(scene,Controller);}
  raf=requestAnimationFrame(tick);
 }
 tick();return ()=>{stopped=true;cancelAnimationFrame(raf);host()?.clear();host()?.setSlideHandler(null);};
};
g.Controller=Controller;
})(window);
