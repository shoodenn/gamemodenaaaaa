/* OS-managed game records. Independent from the installed-game library. */
(function(g){
'use strict';
const key='shooden-games-saves-v1:';
const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
function read(){
 try{
  const records=JSON.parse(localStorage.getItem(key)||'[]');
  if(!Array.isArray(records)||records.some(r=>!r||!validId(r.id)||typeof r.title!=='string'||!Number.isFinite(r.savedAt)||!Number.isFinite(r.playMs)||r.playMs<0))throw Error('Invalid save data');
  return {ok:true,records};
 }catch{return {ok:false,records:[]};}
}
function get(id){const state=read();return state.ok?{ok:true,record:state.records.find(r=>r.id===id)||null}:{ok:false,record:null};}
function change(action,id,input){
 const state=read();if(!state.ok)return state;
 try{
  let records=state.records;
  if(action==='save'&&validId(id)&&input&&typeof input.title==='string'){
   const old=records.find(r=>r.id===id),delta=Math.max(0,Number(input.playMs)||0);
   const next={id,title:input.title,savedAt:Date.now(),playMs:Math.min(Number.MAX_SAFE_INTEGER,(old?.playMs||0)+Math.round(delta)),hasSnapshot:!!old?.hasSnapshot};
   if(old?.hasSnapshot){next.snapshot=old.snapshot;next.snapshotSavedAt=old.snapshotSavedAt||old.savedAt;}
   if(input.hasSnapshot===true){
    const json=JSON.stringify(input.snapshot);
    if(json===undefined||new TextEncoder().encode(json).length>512*1024)throw Error('Save payload too large or invalid');
    next.snapshot=JSON.parse(json);next.hasSnapshot=true;next.snapshotSavedAt=next.savedAt;
   }
   records=[next,...records.filter(r=>r.id!==id)];
  }else if(action==='remove'&&validId(id))records=records.filter(r=>r.id!==id);
  else if(action==='clear')records=[];
  else return {...state,ok:false};
  localStorage.setItem(key,JSON.stringify(records));
  return {ok:true,records};
 }catch{return {...state,ok:false};}
}
function list(){const state=read();return {ok:state.ok,records:state.records.map(({snapshot,...r})=>({...r,bytes:new TextEncoder().encode(JSON.stringify(r.hasSnapshot?snapshot:null)).length}))};}
g.ShoodenSaves={key,read,get,change,list};
})(window);
