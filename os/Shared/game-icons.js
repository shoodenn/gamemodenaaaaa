// Shared home/store icon loader. Each image is fetched and decoded once per page.
// Keep a local fallback visible while loading; never leave a broken image icon.
(function(g){
'use strict';
const pagesRoot=new URL('../../',document.currentScript.src).href;
const defaultArt='data:image/webp;base64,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';
const requests=new Map(), bindings=new WeakMap();
const waitMs=8000, retryAfter=10000;
function asset(path){
 if(typeof path!=='string'||!path||!(/^(?:Games|Shared)\//).test(path))return '';
 return (pagesRoot+'os/')+path;
}
function candidates(game){return [...new Set([asset(game.iconThumb),asset(game.icon)].filter(Boolean))];}
function verify(url,signal){
 return new Promise((resolve,reject)=>{
  const test=new Image();let done=false;
  const complete=ok=>{if(done)return;done=true;test.onload=test.onerror=null;signal.removeEventListener('abort',abort);ok?resolve(url):reject(new Error('icon decode'));};
  const abort=()=>complete(false);
  if(signal.aborted){abort();return;}
  signal.addEventListener('abort',abort,{once:true});
  test.onload=()=>complete(!!test.naturalWidth);test.onerror=()=>complete(false);test.src=url;
 });
}
async function load(url,retry){
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),waitMs);
 let object='';
 try{
  const request=retry?url+(url.includes('?')?'&':'?')+'icon_retry='+Date.now():url;
  const response=await fetch(request,{signal:controller.signal,cache:retry?'reload':'default'});
  if(!response.ok)throw new Error('icon HTTP '+response.status);
  const blob=await response.blob();
  if(!blob.size)throw new Error('empty icon');
  object=URL.createObjectURL(blob);
  return await verify(object,controller.signal);
 }catch(error){if(object)URL.revokeObjectURL(object);throw error;}
 finally{clearTimeout(timer);}
}
function get(paths){
 const key=JSON.stringify(paths);let record=requests.get(key);
 if(record&&(record.pending||record.url||Date.now()<record.retryAt))return record;
 record={pending:true,url:'',retryAt:0,promise:null};requests.set(key,record);
 record.promise=(async()=>{
  // Optimized thumb first, then original. Retry both once with a fresh URL.
  for(const retry of [false,true]){
   for(const path of paths){
    try{return await load(path,retry);}catch{}
   }
  }
  return '';
 })().then(url=>{record.pending=false;record.url=url;record.retryAt=url?0:Date.now()+retryAfter;return url;});
 return record;
}
function set(img,game,options={}){
 if(!img||!game)return;
 const paths=candidates(game),fallback=options.fallback||defaultArt,key=JSON.stringify(paths);
 const old=bindings.get(img);
 // Avoid replacing an already loaded image on focus/selection changes.
 if(old&&old.key===key&&(old.pending||old.loaded))return;
 const record=paths.length?get(paths):null;
 if(old&&old.key===key&&old.record===record)return;
 const state={key,pending:!!record,loaded:false,record};bindings.set(img,state);
 img.decoding='async';img.src=fallback;
 img.onerror=()=>{if(bindings.get(img)!==state)return;img.onerror=null;img.src=defaultArt;};
 if(!record)return;
 const show=url=>{
  if(bindings.get(img)!==state)return; // selection may have changed while loading
  state.pending=false;state.loaded=!!url;
  if(url){img.onerror=()=>{if(bindings.get(img)===state){state.loaded=false;img.onerror=null;img.src=fallback;}};img.src=url;}
 };
 if(record.url)show(record.url);else record.promise.then(show);
}
function clear(img){if(!img)return;bindings.delete(img);img.onerror=null;}
function retryFailed(){for(const [k,r] of requests)if(!r.pending&&!r.url)requests.delete(k);}
g.ShoodenIcons={set,clear,retryFailed,placeholder:defaultArt};
})(window);
