/* Device battery, not controller battery. Only show values supplied by the platform. */
(function(g){
 'use strict';
 let manager=null;
 function render(){
  const valid=!!manager&&Number.isFinite(manager.level)&&manager.level>=0&&manager.level<=1;
  const level=valid?Math.round(manager.level*100):null;
  const charging=valid&&manager.charging;
  for(const el of g.document.querySelectorAll('[data-sg-battery]')){
   el.dataset.charging=String(!!charging);
   el.dataset.known=String(valid);
   el.style.setProperty('--battery-level',(level??0)+'%');
   el.textContent=level===null?'端末 --%':(charging?'充電中 ':'端末 ')+level+'%';
   el.title=level===null?'端末の電池残量を取得できません（ブラウザ未対応または取得制限）':'端末のバッテリー残量 '+level+'%'+(charging?'（充電中）':'');
   el.setAttribute('aria-label',el.title);
  }
 }
 g.ShoodenDeviceBattery={render};
 render();
 if(typeof g.navigator.getBattery!=='function')return;
 Promise.resolve().then(()=>g.navigator.getBattery()).then(b=>{
  manager=b;
  for(const type of ['levelchange','chargingchange'])b.addEventListener(type,render);
  g.addEventListener('pageshow',render);
  g.document.addEventListener('visibilitychange',render);
  render();
 }).catch(render);
})(window);
