/* Browser OS preferences. Defaults preserve the existing layout and controls. */
(function(g){
'use strict';
const defaults=Object.freeze({restoreSelection:true,network:true,swapConfirm:false,menuRepeat:125,uiSound:true,uiVolume:100,master:100,gameVolume:100,brightness:100});
const key='shooden-games-settings-v1:'+location.pathname.replace(/[^/]*\.html?$/i,'').replace(/\/$/,'');
const ranges={menuRepeat:[80,250],uiVolume:[0,100],master:[0,100],gameVolume:[0,100],brightness:[20,100]};
function normalize(raw){
 const state={...defaults};
 for(const k of Object.keys(defaults)){
  const v=raw?.[k];
  if(typeof defaults[k]==='boolean'){if(typeof v==='boolean')state[k]=v;}
  else if(typeof v==='number'&&Number.isFinite(v)){const [lo,hi]=ranges[k];state[k]=Math.max(lo,Math.min(hi,Math.round(v)));}
 }return state;
}
function read(){try{return {ok:true,prefs:normalize(JSON.parse(localStorage.getItem(key)||'{}'))};}catch{return {ok:false,prefs:{...defaults}};}}
function change(action,name,value){
 const previous=read();if(!previous.ok)return previous;
 if(!['set','reset'].includes(action))return {...previous,ok:false};
 if(action==='set'&&!Object.prototype.hasOwnProperty.call(defaults,name))return {...previous,ok:false};
 if(action==='set'&&typeof value!==typeof defaults[name])return {...previous,ok:false};
 const prefs=action==='reset'?{...defaults}:normalize({...previous.prefs,[name]:value});
 try{localStorage.setItem(key,JSON.stringify(prefs));return {ok:true,prefs};}catch{return {...previous,ok:false};}
}
const uiGain=p=>p.uiSound?p.master*p.uiVolume/10000:0;
const gameGain=p=>p.master*p.gameVolume/10000;
g.ShoodenSettings={defaults,key,read,change,normalize,uiGain,gameGain};
})(window);
