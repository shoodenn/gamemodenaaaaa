(function(){
'use strict';
const pagesRoot=new URL('../../',document.currentScript.src).href;
const library=window.ShoodenLibrary,store=document.body.dataset.app==='store',embedded=window.parent!==window,manual=document.body.dataset.app==='manual';
const $=id=>document.getElementById(id);
// srcdoc inherits the document's origin, even though its URL is about:srcdoc.
const messageOrigin=window.origin&&window.origin!=='null'?window.origin:location.origin;
const targetOrigin=messageOrigin==='null'?'*':messageOrigin;
let ids=[],ready=false,busy=false,request=0,selected=null,modal=null,padMode=false,currentTab="general",prefs=ShoodenSettings.read().prefs,prefsBusy=false;
const pending=new Map();
window.addEventListener('message',e=>{
 if(e.source!==window.parent||e.origin!==messageOrigin||!['shooden:library-result','shooden:settings-result','shooden:saves-result'].includes(e.data?.type))return;
 const entry=pending.get(e.data.request);if(entry){pending.delete(e.data.request);clearTimeout(entry.timer);entry.resolve(e.data.state);}
});
function exchange(action,id){
 if(!embedded)return Promise.resolve(action==='read'?library.read():library.change(action,id));
 return new Promise(resolve=>{
  const n=++request,timer=setTimeout(()=>{pending.delete(n);resolve({ids,ok:false});},2500);
  pending.set(n,{resolve,timer});parent.postMessage({type:'shooden:library',action,id,request:n},targetOrigin);
 });
}
function prefExchange(action,name,value){
 if(!embedded)return Promise.resolve(action==='read'?ShoodenSettings.read():ShoodenSettings.change(action,name,value));
 return new Promise(resolve=>{
  const n=++request,timer=setTimeout(()=>{pending.delete(n);resolve({prefs,ok:false});},2500);
  pending.set(n,{resolve,timer});parent.postMessage({type:'shooden:settings',action,name,value,request:n},targetOrigin);
 });
}
function saveExchange(action,id){
 if(!embedded){
  const changed=action==='read'?{ok:true}:ShoodenSaves.change(action,id);
  const state=ShoodenSaves.list();return Promise.resolve({...state,ok:state.ok&&changed.ok});
 }
 return new Promise(resolve=>{
  const n=++request,timer=setTimeout(()=>{pending.delete(n);resolve({ok:false,records:[]});},2500);
  pending.set(n,{resolve,timer});parent.postMessage({type:'shooden:saves',action,id,request:n},targetOrigin);
 });
}
let saveRecords=[],savesReady=false,savesBusy=false;
function renderSaves(){
 const list=$('save-list');if(!list)return;
 const focused=selected?.dataset?.saveId;
 $('save-count').textContent=savesReady?saveRecords.length+'件のセーブデータ':'読み込み・保存エラー';
 $('clear-saves').disabled=!savesReady||savesBusy||!saveRecords.length;
 list.replaceChildren();
 if(!saveRecords.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=savesReady?'セーブデータはありません。':'セーブデータを読み込めません。';list.append(empty);}
 for(const record of saveRecords){
  const row=document.createElement('div');row.className='settings-row save-record';
  const info=document.createElement('div');const title=document.createElement('h3');title.textContent=record.title;
  const minutes=Math.floor(record.playMs/60000),seconds=Math.floor(record.playMs/1000)%60;
  const summary=document.createElement('p');summary.textContent='最終セーブ：'+new Date(record.savedAt).toLocaleString('ja-JP')+'　プレイ記録：'+minutes+'分'+seconds+'秒';
  const kind=document.createElement('p');kind.textContent=record.hasSnapshot?'進行状況あり（'+Math.max(1,Math.ceil(record.bytes/1024))+' KB）':'プレイ記録のみ';
  if(record.hasSnapshot&&record.snapshotSavedAt!==record.savedAt)kind.textContent+='　進行状況の保存：'+new Date(record.snapshotSavedAt||record.savedAt).toLocaleString('ja-JP');
  const del=button('削除',()=>ask('セーブデータの削除',record.title+' のセーブデータを削除しますか？ 元に戻せません。ゲームデータは残ります。',()=>mutateSaves('remove',record.id),del),'danger');
  del.dataset.saveId=record.id;del.disabled=!savesReady||savesBusy;del.setAttribute('aria-label',record.title+' のセーブデータを削除');
  info.append(title,summary,kind);row.append(info,del);list.append(row);
 }
 if(focused&&!modal&&!savesBusy&&!active()&&!$('save-data').hidden)focus([...list.querySelectorAll('button')].find(b=>b.dataset.saveId===focused)||list.querySelector('button:not(:disabled)')||$('save-data-tab'));
}
async function loadSaves(){
 if(savesBusy)return;
 const state=await saveExchange('read');if(savesBusy)return;
 saveRecords=state.records||[];savesReady=state.ok;renderSaves();
 if(!state.ok)say('セーブデータを読み込めませんでした。',true);
}
async function mutateSaves(action,id){
 if(savesBusy||!savesReady)return;
 savesBusy=true;renderSaves();
 const state=await saveExchange(action,id);
 savesBusy=false;if(state.ok)saveRecords=state.records||[];savesReady=state.ok;renderSaves();
 if(!active())focus($('save-list').querySelector('button:not(:disabled)')||$('save-data-tab'));
 say(state.ok?'セーブデータを削除しました。':'セーブデータを削除できませんでした。',!state.ok);
}
function dataTab(name){
 for(const el of document.querySelectorAll('[data-data-panel]'))el.hidden=el.id!==name;
 for(const b of document.querySelectorAll('[data-data-tab]'))b.setAttribute('aria-selected',String(b.dataset.dataTab===name));
 say('');focus($(name+'-tab'));if(name==='save-data')loadSaves();
}
const sounds={};
function ui(kind,event){
 const gain=ShoodenSettings.uiGain(prefs);if(gain<=0)return;
 if(embedded){try{if(parent.shoodenUiSound?.(window,kind,event))return;}catch{}}
 try{const a=sounds[kind]||(sounds[kind]=new Audio((pagesRoot+'os/Shared/sounds/')+kind+'.wav'));a.volume=gain;a.currentTime=0;a.play()?.catch(()=>{});}catch{}
}
document.addEventListener('click',e=>{const b=e.target.closest('button,a[href]');if(b&&!b.disabled&&b.id!=='sound-preview')ui('confirm',e);},true);
function applyPrefs(state){
 prefs=state.prefs;
 guide.textContent='方向キー / L　'+(prefs.swapConfirm?'○/B (Switch A) 決定　×/A (Switch B) 戻る':'×/A (Switch B) 決定　○/B (Switch A) 戻る')+'　START ポーズ';guide.title='START / OPTIONS / Menu ボタンでポーズ';
 if(!embedded)document.documentElement.style.setProperty('--screen-dim',String(1-prefs.brightness/100));
 for(const b of document.querySelectorAll('[data-toggle]')){b.textContent=prefs[b.dataset.toggle]?'オン':'オフ';b.setAttribute('aria-pressed',String(prefs[b.dataset.toggle]));}
 for(const o of document.querySelectorAll('[data-value]'))o.textContent=prefs[o.dataset.value]+(o.dataset.value==='menuRepeat'?'ms':'%');
}
async function loadPrefs(){const state=await prefExchange('read');applyPrefs(state);if(!state.ok&&!store&&!manual)say('設定を読み込めませんでした。',true);}
async function updatePref(name,value){
 if(prefsBusy)return;prefsBusy=true;
 const state=await prefExchange('set',name,value);prefsBusy=false;applyPrefs(state);if(name==='swapConfirm'){armed=false;old='';}
 say(state.ok?'設定を保存しました。':'設定を保存できませんでした。',!state.ok);
}
function say(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function home(e){if(embedded){e?.preventDefault();parent.postMessage({type:'shooden:return-home'},targetOrigin);}else if(!e)location.href=(pagesRoot+'index.html');}
$('home').addEventListener('click',home);
document.body.classList.toggle('embedded',embedded);
document.body.classList.add('console-plane');
if(!embedded){
 document.body.classList.add('standalone-plane');
 const fit=()=>{const vv=window.visualViewport,w=vv?.width||innerWidth,h=vv?.height||innerHeight;const k=Math.min(w/1280,h/720);Object.assign(document.body.style,{left:((vv?.offsetLeft||0)+(w-1280*k)/2)+'px',top:((vv?.offsetTop||0)+(h-720*k)/2)+'px',transform:'scale('+k+')'});};
 window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit);fit();
}
const main=document.querySelector('main');
const footer=document.createElement('footer');footer.className='app-footer';footer.textContent='しょーでん制作';
const guide=document.createElement('span');guide.textContent='方向キー / Lスティック　　× / A (Switch B) 決定　　○ / B (Switch A) 戻る';footer.append(guide);document.body.append(footer);
const overlay=document.createElement('section');overlay.className='app-overlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');document.body.append(overlay);
if(!embedded){const d=document.createElement('div');d.className='app-dimmer';d.setAttribute('aria-hidden','true');document.body.append(d);}
function controls(){const root=modal?overlay:document.body;return [...root.querySelectorAll('a[href],button:not(:disabled),input,textarea')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]')&&(!modal||overlay.contains(el)));}
function focus(el,{scroll=true,dom=true}={}){
 if(!el||el.disabled)return;
 selected?.removeAttribute('data-pad-focus');selected=el;el.setAttribute('data-pad-focus','true');
 // Directional selection does not summon the keyboard. Confirm focuses the native input.
 if(dom&&!el.matches('input,textarea')){try{el.focus({preventScroll:true});}catch{try{el.focus();}catch{}}}
 if(scroll){try{el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}catch{try{el.scrollIntoView(false);}catch{}}}
}
function active(){return controls().includes(selected)?selected:null;}
document.addEventListener('focusin',e=>{if(controls().includes(e.target))focus(e.target,{scroll:false,dom:false});});
document.addEventListener('pointerdown',e=>{const el=e.target.closest('button,a,input,textarea');if(el&&controls().includes(el))focus(el,{scroll:false,dom:false});});
function navigate(dir){
 const items=controls();if(!items.length)return;
 const current=active();if(!current){focus(items[0]);ui('move');return;}
 if(manual&&!modal&&current.matches('[data-manual-tab][aria-selected=true]')&&current.dataset.manualTab!=='manual-contact'){
  if(dir==='down'&&main.scrollTop+main.clientHeight<main.scrollHeight-2){main.scrollTop+=Math.max(100,main.clientHeight*0.7);return;}
  if(dir==='up'&&main.scrollTop>0){main.scrollTop-=Math.max(100,main.clientHeight*0.7);return;}
 }
 if(!store&&!manual&&!modal&&current.matches('[data-settings-tab]')){
  const tabs=[...document.querySelectorAll('[data-settings-tab]')];
  if(dir==='left'||dir==='right'){focus(tabs[(tabs.indexOf(current)+(dir==='left'?-1:1)+tabs.length)%tabs.length]);ui('move');return;}
  if(dir==='down'){const panel=document.querySelector('[data-settings-panel]:not([hidden])');const first=items.find(el=>panel?.contains(el));if(first){focus(first);ui('move');return;}}
 }
 const a=current.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;
 let best=null,score=Infinity;const horiz=dir==='left'||dir==='right',sign=dir==='left'||dir==='up'?-1:1;
 for(const el of items){if(el===current)continue;const r=el.getBoundingClientRect(),dx=r.left+r.width/2-ax,dy=r.top+r.height/2-ay;
  const forward=(horiz?dx:dy)*sign,lateral=Math.abs(horiz?dy:dx);if(forward<5)continue;
  const val=forward+lateral*3+(lateral>forward*1.4?180:0);if(val<score){best=el;score=val;}
 }
 if(best){focus(best);ui('move');return;}
 const idx=items.indexOf(current);const next=items[(idx+sign+items.length)%items.length];if(next!==current){focus(next);ui('move');}
}
function activate(){const el=active();if(!el){focus(controls()[0]);return;}if(el=== $('search')){ui('confirm');openSearch();}else if(manual&&el.matches('input,textarea'))el.focus();else el.click();}
function openModal(kind,origin){
 modal={kind,origin:origin||active()};overlay.hidden=false;overlay.classList.toggle('app-paused',kind==='quick');overlay.replaceChildren();
 main.inert=true;document.querySelector('header').inert=true;
 const panel=document.createElement('div');panel.className='modal-panel';overlay.append(panel);return panel;
}
function closeModal(){if(!modal)return;const el=modal.origin;modal=null;overlay.hidden=true;overlay.classList.remove('app-paused');overlay.replaceChildren();main.inert=false;document.querySelector('header').inert=false;focus(el?.isConnected&&!el.disabled?el:(store?$('search'):manual?$('manual-first'):$('data-tab')));}
function button(label,fn,cls='control'){
 const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;
}
function ask(title,body,fn,origin){
 const panel=openModal('confirm',origin);const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;
 const row=document.createElement('div');row.className='modal-actions';
 const cancel=button('キャンセル',closeModal),ok=button('実行する',()=>{closeModal();fn();},'danger');
 row.append(cancel,ok);panel.append(h,p,row);focus(cancel);
}
function setCardIcon(img,g){
 if(window.ShoodenIcons){ShoodenIcons.set(img,g);return;}
 const src=(pagesRoot+'os/')+(g.icon||g.iconThumb||'Shared/default-game-icon.webp');
 if(img.dataset.fallbackIcon===src)return;img.dataset.fallbackIcon=src;
 img.onerror=()=>{img.onerror=null;img.src=(pagesRoot+'os/Shared/default-game-icon.webp');};img.src=src;
}
function card(g){
 const item=document.createElement('article');item.className='card';
 const img=document.createElement('img');img.alt='';img.dataset.gameId=g.id;img.decoding='async';img.loading='eager';img.width=105;img.height=105;
 setCardIcon(img,g);
 const content=document.createElement('div');content.className='card-body';
 const title=document.createElement('h3');title.textContent=g.title;
 const desc=document.createElement('p');desc.textContent=g.description;
 const have=ids.includes(g.id);
 const b=button(store?(have?'プレイ':'ゲット'):'削除',()=>{
  if(store&&ids.includes(g.id)){if(embedded)parent.postMessage({type:'shooden:play',id:g.id},targetOrigin);else location.href=(pagesRoot+'index.html?play=')+encodeURIComponent(g.id);return;}
  if(store)mutate('install',g.id,g.title);
  else ask('ゲームの削除',g.title+' をホームから削除しますか？',()=>mutate('remove',g.id,g.title),b);
 },store?(have?'primary':'get-button'):'danger');
 b.dataset.id=g.id;b.disabled=busy||!ready;b.setAttribute('aria-label',g.title+' '+b.textContent);
 content.append(title);
 if(store){const meta=document.createElement('div');meta.className='game-meta';
 const tag=document.createElement('span');tag.className='controller-tag'+(g.controllerRecommended?' recommended':'');tag.textContent=g.controllerRecommended?'🎮 コントローラー推奨':'推奨なし';meta.append(tag);
 const cat=document.createElement('span');cat.className='game-category';cat.textContent=(g.categories||['その他のゲーム']).join(' / ');meta.append(cat);content.append(meta);if(g.releaseDate){const date=document.createElement('p');date.className='game-date';date.textContent='リリース日・発売日：'+g.releaseDate;content.append(date);}}
 content.append(desc,b);item.append(img,content);return item;
}
function normalize(s){return String(s).normalize('NFKC').toLowerCase().replace(/[\s　]+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
const categoryNames=['アクション・シューティング','パズル・ボード・カードゲーム','脳トレゲーム','真面目な学習ゲーム','RPG','謎解き・脱出ゲーム','AI生成されたゲーム','恋愛系ゲーム','レースゲーム','その他のゲーム'];
let category='',controllerFilter='all',expanded=false,limit=12;
const cardCache=new Map();
function fillList(list,games,section){
 const nodes=games.map((g,i)=>{
  const key=section+':'+g.id;
  let node=cardCache.get(key);if(!node){node=card(g);cardCache.set(key,node);}
  const b=node.querySelector('button'),have=ids.includes(g.id);
  b.textContent=store?(have?'プレイ':'ゲット'):'削除';b.className=store?(have?'primary':'get-button'):'danger';
  b.disabled=busy||!ready;b.setAttribute('aria-label',g.title+' '+b.textContent);
  const img=node.querySelector('img');setCardIcon(img,g);if(section==='new'){img.loading='eager';img.fetchPriority='high';}
  return node;
 });
 if(!nodes.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=store?'ゲームが見つかりませんでした。':'まだゲームをゲットしていません。';nodes.push(empty);}
 // Keep already rendered images and focus in place when only installation state changes.
 if(list.children.length!==nodes.length||nodes.some((x,i)=>list.children[i]!==x))list.replaceChildren(...nodes);
}
function render(){
 if(manual)return;
 const list=$('catalog'),id=selected?.dataset?.id;
 let games=library.catalog;
 if(store){
  const query=normalize($('search').value);
  const filtered=!!(query||category||controllerFilter!=='all');
  games=games.filter(g=>!Number.isFinite(g.releasedAt)||g.releasedAt<=Date.now());
  const newest=[...games].sort((a,b)=>(b.releasedAt??-8640000000000000)-(a.releasedAt??-8640000000000000));
  const newGames=newest.slice(0,2);
  $('new-section').hidden=filtered;
  if(!filtered)fillList($('new-catalog'),newGames,'new');
  const matches=newest.filter(g=>(!category||(g.categories||['その他のゲーム']).includes(category))&&(controllerFilter==='all'||(controllerFilter==='yes')===!!g.controllerRecommended)&&normalize([g.title,g.keywords,g.description,...(g.categories||[])].join(' ')).includes(query));
  const rest=games.filter(g=>!newGames.includes(g));
  const recommended=rest.filter(g=>g.recommended!==false);
  const all=filtered?matches:expanded?[...recommended,...rest.filter(g=>g.recommended===false)]:recommended.slice(0,6);
  $('list-title').textContent=filtered?(query?'検索結果':category||'絞り込み結果'):expanded?'すべてのゲーム':'おすすめ';
  const visible=all.slice(0,filtered||expanded?limit:6);
  fillList(list,visible,'list');
  $('more').hidden=filtered?all.length<=visible.length:expanded?all.length<=visible.length:false;
  $('more').disabled=!filtered&&!expanded&&rest.length<=Math.min(recommended.length,6);
  $('more').textContent='もっと見る';
  if(!filtered&&!expanded&&rest.length<=Math.min(recommended.length,6))$('more').title='すべてのゲームを表示中';else $('more').removeAttribute('title');
  for(const b of $('categories').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.category===category));
  for(const b of document.querySelectorAll('[data-controller-filter]'))b.setAttribute('aria-pressed',String(b.dataset.controllerFilter===controllerFilter));
 }else{
  games=ids.map(id=>library.catalog.find(g=>g.id===id)).filter(Boolean);$('game-count').textContent=ids.length+'本のゲーム';$('reset').disabled=busy||!ready;$('clear-games').disabled=busy||!ready||!ids.length;
  fillList(list,games,'settings');
 }
 if(id&&!busy&&!modal&&(!store||document.activeElement!==$('search'))&&!active()){const next=[...document.querySelectorAll('.catalog:not([hidden]) button')].find(b=>b.dataset.id===id&&!b.disabled&&!b.closest('[hidden]'));focus(next||list.querySelector('button:not(:disabled)')||$(store?'search':'data-tab'));}
}
function resetStorePage(){expanded=false;limit=12;}
function setCategoryPanel(open,{focusToggle=false}={}){
 if(!store)return;
 $('category-panel').hidden=!open;$('category-toggle').setAttribute('aria-expanded',String(open));
 if(focusToggle)focus($('category-toggle'));
}
async function mutate(action,id,title){
 if(busy||!ready)return;
 const focused=id||selected?.dataset?.id;busy=true;render();
 let result=await exchange(action,id);
 if(action==='reset'&&result.ok){if(!embedded){const reset=ShoodenSettings.change('reset'),saves=ShoodenSaves.change('clear');if(!reset.ok||!saves.ok)result={...result,ok:false};}await loadPrefs();await loadSaves();}
 busy=false;ids=result.ids;ready=result.ok;render();
 if(focused){const el=[...document.querySelectorAll('.catalog button:not(:disabled)')].find(b=>b.dataset.id===focused&&!b.closest('[hidden]'));focus(el||$('catalog').querySelector('button:not(:disabled)')||$(store?'search':manual?'manual-first':'data-tab'));}
 if(!result.ok){say('データを保存できませんでした。ブラウザの保存設定を確認してください。',true);return;}
 say(action==='install'?title+' をゲットしました。ホームから遊べます！':action==='remove'?title+' を削除しました。':action==='clearGames'?'ゲームデータを削除しました。セーブデータは残っています。':'初期化しました。');
}
async function load(){const state=await exchange('read');ids=state.ids;ready=state.ok;render();if(!state.ok)say('データを読み込めません。ブラウザの保存設定を確認してください。',true);}
function tab(name){
 currentTab=name;
 for(const p of document.querySelectorAll('[data-settings-panel]'))p.hidden=p.id!==name;
 for(const b of document.querySelectorAll('[data-settings-tab]'))b.setAttribute('aria-selected',String(b.dataset.settingsTab===name));
 say('');focus(document.querySelector('[data-settings-tab="'+name+'"]'));
 if(name==='devices')refreshDevices();if(name==='data'&&!$('save-data').hidden)loadSaves();
}
function back(){if(modal){closeModal();return;}if(manual){if(document.activeElement?.matches('input,textarea')){document.activeElement.blur();return;}home();return;}if(!store&&currentTab!=='general'){tab('general');return;}if(store&&!$('category-panel').hidden){setCategoryPanel(false,{focusToggle:true});return;}if(store&&document.activeElement===$('search')){$('search').blur();return;}if(store&&($('search').value||category||controllerFilter!=='all'||expanded)){ $('search').value='';category='';controllerFilter='all';resetStorePage();render();focus($('search'));return;}home();}
let hostAppPaused=false;
window.shoodenSetPaused=v=>{hostAppPaused=!!v;return true;};
function quickMenu(){
 if(embedded&&parent.shoodenRequestPause?.(window))return;
 if(modal?.kind==='quick'){closeModal();return;}
 if(modal)closeModal();
 const panel=openModal('quick');panel.classList.add('app-quick-menu');
 const h=document.createElement('h2');h.textContent='ポーズ';
 const p=document.createElement('p');p.className='pause-hint';p.textContent='↑↓ / 左スティック　× / A (Switch B) 決定　○ / B (Switch A) 戻る';
 const row=document.createElement('div');row.className='modal-actions';
 const resume=button(store?'ストア再開':manual?'説明書再開':'設定再開',closeModal,'pause-choice'),exit=button('ホームに戻る',()=>home(),'pause-choice');
 row.append(resume,exit);panel.append(h,row,p);focus(resume);
}
$('app-pause').onclick=quickMenu;
function refreshDevices(){
 if(store||manual)return;
 const pads=ShoodenPad.readLocal();$('connected-count').textContent=pads.length?pads.length+'台 接続中':'未接続';
 $('device-list').replaceChildren();
 for(const p of pads){const el=document.createElement('p');el.textContent=p.id+' / '+(p.mapping==='standard'?'標準マッピング':'ブラウザ固有マッピング')+' / ボタン '+p.buttons.length+' / 軸 '+p.axes.length;$('device-list').append(el);}
}
let testOutput=null;
function updateTest(pad){
 if(modal?.kind!=='pad-test'||!testOutput)return;
 const snapshot=pad&&ShoodenPad.snapshot(pad);
 testOutput.textContent=snapshot?'接続: '+snapshot.id+'\n押しているボタン: '+(snapshot.buttons.map((b,i)=>b.pressed?(String(i)+(window.ShoodenPadMapping?.kind(snapshot)?(' ('+(['B','A','Y','X','L','R','ZL','ZR','－','＋','L押込','R押込','↑','↓','←','→','HOME'][i]||'追加')+')'):'')):'').filter(Boolean).join(' / ')||'なし')+'\n軸: '+snapshot.axes.map((v,i)=>i+': '+v.toFixed(2)).join(' / '):'コントローラーを接続してボタンを押してください。';
}
function padTest(){
 const panel=openModal('pad-test',$('pad-test'));const h=document.createElement('h2');h.textContent='コントローラー入力テスト';
 const p=document.createElement('p');p.textContent='ボタン・スティックを動かして確認できます。START / OPTIONS / Menu / ＋ で終了。';
 testOutput=document.createElement('p');testOutput.style.whiteSpace='pre-wrap';testOutput.style.overflowWrap='anywhere';
 const close=button('終了',closeModal,'primary');panel.append(h,p,testOutput,close);focus(close);updateTest(ShoodenPad.read()[0]);
}
function openSearch(){
 if(!store||modal)return;
 const input=$('search');focus(input,{scroll:true,dom:false});
 // A trusted tap/click opens the device IME. Gamepad focus also permits a
 // connected physical keyboard; Safari may require tapping the field.
 input.focus({preventScroll:true});
}
if(store){
 $('category-toggle').onclick=()=>setCategoryPanel($('category-panel').hidden);
 for(const name of ['',...categoryNames]){const b=button(name||'すべてのカテゴリー',()=>{category=name;resetStorePage();render();setCategoryPanel(false,{focusToggle:true});});b.dataset.category=name;$('categories').append(b);}
 for(const b of document.querySelectorAll('[data-controller-filter]'))b.onclick=()=>{controllerFilter=b.dataset.controllerFilter;resetStorePage();render();setCategoryPanel(false,{focusToggle:true});};
 $('more').onclick=()=>{const previous=$('catalog').children.length;if(!expanded&&!category&&!normalize($('search').value)&&controllerFilter==='all'){expanded=true;limit=12;}else limit+=12;render();const next=$('catalog').children[previous]?.querySelector('button:not(:disabled)');if(next)focus(next);};
 const input=$('search');let composing=false;
 input.addEventListener('compositionstart',()=>{composing=true;});
 input.addEventListener('compositionend',()=>{composing=false;resetStorePage();render();});
 input.addEventListener('input',e=>{if(!composing&&!e.isComposing){resetStorePage();render();}});
 input.addEventListener('focus',()=>{if(embedded)parent.postMessage({type:'shooden:search-focus',focused:true},targetOrigin);});
 input.addEventListener('blur',()=>{if(embedded)parent.postMessage({type:'shooden:search-focus',focused:false},targetOrigin);});
 window.addEventListener('resize',()=>{if(document.activeElement===input)input.scrollIntoView({block:'nearest',inline:'nearest'});});
 $('search-form').addEventListener('submit',e=>{e.preventDefault();if(composing)return;input.blur();render();focus($('catalog').querySelector('button:not(:disabled)')||input);});

 }else if(manual){
 $('feedback-form')?.addEventListener('submit',e=>e.preventDefault());
 if($('feedback-copy'))$('feedback-copy').onclick=async()=>{
  const content=$('feedback-content').value.trim(),status=$('feedback-status'),out=$('feedback-output');
  if(!content){status.textContent='報告内容を入力してください。';$('feedback-content').focus();return;}
  const text='【しょーでんゲームズへのフィードバック】\nゲーム：'+($('feedback-game').value.trim()||'未記入')+'\n端末・ブラウザ：'+($('feedback-device').value.trim()||'未記入')+'\n内容：\n'+content+'\n再現手順：\n'+($('feedback-steps').value.trim()||'未記入');
  out.value=text;out.hidden=false;
  try{await navigator.clipboard.writeText(text);status.textContent='コピーしました。XのDMに貼り付けてください。';}
  catch{out.focus();out.select();let copied=false;try{copied=document.execCommand('copy');}catch{}status.textContent=copied?'コピーしました。XのDMに貼り付けてください。':'報告文を手動で選択してコピーしてください。';}
 };
 for(const b of document.querySelectorAll('[data-manual-tab]'))b.onclick=()=>{
  for(const el of document.querySelectorAll('[data-manual-tab]'))el.setAttribute('aria-selected',String(el===b));
  for(const el of document.querySelectorAll('[data-manual-panel]'))el.hidden=el.id!==b.dataset.manualTab;
  main.scrollTop=0;focus(b);
 };
}else{
 for(const b of document.querySelectorAll('[data-settings-tab]'))b.onclick=()=>tab(b.dataset.settingsTab);
 for(const b of document.querySelectorAll('[data-toggle]'))b.onclick=()=>updatePref(b.dataset.toggle,!prefs[b.dataset.toggle]);
 for(const b of document.querySelectorAll('[data-adjust]'))b.onclick=()=>updatePref(b.dataset.adjust,prefs[b.dataset.adjust]+Number(b.dataset.delta));
 $('device-refresh').onclick=refreshDevices;$('pad-test').onclick=padTest;
 $('sound-preview').onclick=e=>ui('move',e);
 const online=()=>{$('network-status').textContent=navigator.onLine?'オンライン':'オフライン';};
 online();window.addEventListener('online',online);window.addEventListener('offline',online);
 window.addEventListener('gamepadconnected',refreshDevices);window.addEventListener('gamepaddisconnected',refreshDevices);
 for(const b of document.querySelectorAll('[data-data-tab]'))b.onclick=()=>dataTab(b.dataset.dataTab);
 $('clear-games').onclick=()=>ask('ゲームデータの削除','ゲットしたゲームをすべてホームから削除しますか？ セーブデータは残ります。',()=>mutate('clearGames'),$('clear-games'));
 $('clear-saves').onclick=()=>ask('セーブデータの削除','OSのセーブデータをすべて削除しますか？ 元に戻せません。ゲームデータは残ります。',()=>mutateSaves('clear'),$('clear-saves'));
 $('reset').onclick=()=>ask('初期化の確認','ゲットしたゲーム・OSのセーブデータ・設定を初期状態に戻しますか？ セーブデータの削除は元に戻せません。',()=>mutate('reset'),$('reset'));
}
// Original home touch buttons send discrete navigation only to store/settings.
// Native touch on the app remains available, and no gameplay input is synthesized.
window.addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.origin!==messageOrigin||e.data?.type!=='shooden:menu-touch')return;
 const a=e.data.action;
 if(a==='pause'){ui('confirm');quickMenu();}else if(a==='confirm')activate();else if(a==='back'){ui('confirm');back();}else if(['up','down','left','right'].includes(a))navigate(a);
});
function refreshCardIcons(){
 for(const img of document.querySelectorAll('img[data-game-id]')){
  const game=library.catalog.find(g=>g.id===img.dataset.gameId);if(game)setCardIcon(img,game);
 }
}
window.addEventListener('focus',refreshCardIcons);
window.addEventListener('online',()=>{window.ShoodenIcons?.retryFailed();refreshCardIcons();});
window.addEventListener('storage',e=>{if(!manual&&!embedded&&e.key===library.key&&!busy)load();if(!embedded&&e.key===ShoodenSettings.key&&!prefsBusy)loadPrefs();if(!embedded&&!store&&!manual&&e.key===ShoodenSaves.key&&!savesBusy)loadSaves();});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='F10'){e.preventDefault();if(!e.repeat){ui('confirm',e);quickMenu();}return;}
 if(e.key==='Escape'){e.preventDefault();ui('confirm',e);back();return;}
 if(e.key==='Home'&&!e.target.matches('input,textarea')){e.preventDefault();home();return;}
 if(e.target.matches('input,textarea'))return;
 const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(dir){e.preventDefault();navigate(dir);}
 if(e.key==='Enter'&&e.target===document.body){e.preventDefault();activate();}
});
let old='',nextRepeat=0,armed=false,padIdentity='';
function processPad(t,pad){
 if(embedded&&pad&&parent.shoodenCommonPausePad?.(window,pad))return; if(hostAppPaused)return;
 updateTest(pad);
 if(pad){
  const identity=pad.id+':'+pad.index;
  if(identity!==padIdentity){padIdentity=identity;armed=false;old='';}
  if(!padMode){padMode=true;document.body.classList.add('pad-mode');if(!active())focus(store?$('search'):manual?$('manual-first'):$('general-tab'));}
  const b=i=>ShoodenPad.pressed(pad,i),dir=ShoodenPad.direction(pad);
  const action=b(9)?'quick':modal?.kind==='pad-test'?'':b(prefs.swapConfirm?0:1)?'back':b(prefs.swapConfirm?1:0)?'ok':b(2)&&store?'search':dir;
  if(!action||['up','down','left','right'].includes(action))armed=true;
  if(armed&&action&&(action!==old||(['up','down','left','right'].includes(action)&&t>=nextRepeat))){
   nextRepeat=t+(action===old?prefs.menuRepeat:350);
   if(action==='back'){ui('confirm');back();}else if(action==='ok')activate();else if(action==='search'){if(!modal){ui('confirm');openSearch();}}
   else if(action==='quick'){ui('confirm');if(modal?.kind==='pad-test')closeModal();else quickMenu();}else navigate(action);
  }old=action;
 }else{old='';armed=false;padIdentity='';padMode=false;document.body.classList.remove('pad-mode');}
}
let lastHostedPad=-Infinity,lastHostSequence=-1;
function hostedPad(pad){if(!pad)return;lastHostedPad=performance.now();processPad(lastHostedPad,pad);}
function hostedState(pads,seq){
 if(!Array.isArray(pads)||!pads.length)return;
 if(Number.isFinite(seq)){if(seq<=lastHostSequence)return;lastHostSequence=seq;}
 const p=pads.find(p=>p.id+':'+p.index===padIdentity)||pads[0];
 if(p)hostedPad(p);
}
window.shoodenPauseHostPad=hostedPad;
window.shoodenAppPadState=hostedState;
window.addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.origin!==messageOrigin||e.data?.type!=='shooden:pad-state')return;
 hostedState(e.data.pads,e.data.seq);
});
function poll(t){
 {const pads=ShoodenPad.read(),pad=pads.find(p=>p.id+':'+p.index===padIdentity)||pads[0];processPad(t,pad);}
 requestAnimationFrame(poll);
}
applyPrefs({prefs});loadPrefs();if(manual){focus($('manual-first'));}else{if(store)render();load().then(()=>{if(!active())focus(store?$('search'):$('general-tab'));});}requestAnimationFrame(poll);
if(store){let visibleCount=library.catalog.filter(g=>!Number.isFinite(g.releasedAt)||g.releasedAt<=Date.now()).length;setInterval(()=>{const count=library.catalog.filter(g=>!Number.isFinite(g.releasedAt)||g.releasedAt<=Date.now()).length;if(count!==visibleCount){visibleCount=count;render();}},1000);}
window.shoodenAppReady=true;
// Store and settings share THIS menu layout, explicitly requested by the apps.
if(embedded&&window.Controller)Controller.bindScene(()=> 'app',(scene,c)=>{
 c.setInputMode('gamepad');
 const b={background:'#233d5ab8',border:'1.5px solid #bfd9f4c0',color:'#fff',fontWeight:750,borderRadius:12,fontSize:19,width:48,height:48};
 const l='max(10px,env(safe-area-inset-left))',d='max(12px,env(safe-area-inset-bottom))';
 c.createButton({id:'up',button:'UP',text:'▲',...b,left:'calc('+l+' + 52px)',bottom:'calc('+d+' + 104px)'});
 c.createButton({id:'down',button:'DOWN',text:'▼',...b,left:'calc('+l+' + 52px)',bottom:d});
 c.createButton({id:'left',button:'LEFT',text:'◀',...b,left:l,bottom:'calc('+d+' + 52px)'});
 c.createButton({id:'right',button:'RIGHT',text:'▶',...b,left:'calc('+l+' + 104px)',bottom:'calc('+d+' + 52px)'});
 c.createButton({id:'confirm',button:'CROSS',text:'決定',...b,shape:'circle',fontSize:15,width:65,height:65,right:'max(12px,env(safe-area-inset-right))',bottom:d});
 c.createButton({id:'back',button:'CIRCLE',text:'戻る',...b,shape:'circle',fontSize:15,width:65,height:65,right:'calc(max(12px,env(safe-area-inset-right)) + 72px)',bottom:d});
 c.createButton({id:'pause',button:'START',text:'Ⅱ ポーズ',...b,width:90,height:40,fontSize:14,top:'max(8px,env(safe-area-inset-top))',right:'max(12px,env(safe-area-inset-right))'});
});
})();
