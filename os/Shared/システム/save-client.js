/* Game-side save API. Register after game state is initialized. */
(function(g){
'use strict';
if(g.ShoodenSave)return;
let hooks=null,autoAttempted=false,autoLoaded=false,registeredRestore=null;
function record(){try{if(parent!==g)return parent.shoodenReadGameSave?.(g)||null;}catch{}return null;}
function hasRestore(){return typeof hooks?.restore==='function';}
function applySnapshot(snapshot){
 if(!hasRestore())return false;
 const result=hooks.restore(snapshot);
 if(result&&typeof result.then==='function')throw new TypeError('restore must be synchronous');
 return result!==false;
}
function restore(){
 const saved=record();if(!saved?.hasSnapshot||!hasRestore())return false;
 return applySnapshot(saved.snapshot);
}
function autoRestore(){
 if(!hasRestore()||hooks.autoRestore===false||autoAttempted)return autoLoaded;
 const saved=record();if(!saved?.hasSnapshot)return false;
 autoAttempted=true;
 try{autoLoaded=applySnapshot(saved.snapshot);}catch(error){console.warn('しょーでんゲームズ: セーブの自動ロードに失敗しました。',error);autoLoaded=false;}
 return autoLoaded;
}
g.ShoodenSave={
 register(options){
  if(!options||typeof options.capture!=='function')throw new TypeError('capture is required');
  hooks=options;
  g.shoodenCaptureSave=()=>hooks.capture();
  if(hasRestore()){registeredRestore=applySnapshot;g.shoodenRestoreSave=registeredRestore;}
  else if(g.shoodenRestoreSave===registeredRestore){delete g.shoodenRestoreSave;registeredRestore=null;}
  const saved=record();
  // Load once, only after the game has explicitly registered its initialized state.
  autoRestore();
  return saved;
 },
 read:record,restore,autoRestore,hasRestore
};
})(window);
