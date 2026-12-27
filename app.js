(function(){
'use strict';
const library=window.ShoodenLibrary,store=document.body.dataset.app==='store',embedded=window.parent!==window;
const $=id=>document.getElementById(id);
const targetOrigin=location.origin==='null'?'*':location.origin;
let ids=[],ready=false,busy=false,request=0,selected=null,modal=null,padMode=false,currentTab="general",prefs=ShoodenSettings.read().prefs,prefsBusy=false;
const pending=new Map();
window.addEventListener('message',e=>{
 if(e.source!==window.parent||e.origin!==location.origin||!['shooden:library-result','shooden:settings-result'].includes(e.data?.type))return;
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
const sounds={};
function ui(kind,event){
 const gain=ShoodenSettings.uiGain(prefs);if(gain<=0)return;
 if(embedded){try{if(parent.shoodenUiSound?.(window,kind,event))return;}catch{}}
 try{const a=sounds[kind]||(sounds[kind]=new Audio('./sounds/'+kind+'.wav'));a.volume=gain;a.currentTime=0;a.play()?.catch(()=>{});}catch{}
}
document.addEventListener('click',e=>{const b=e.target.closest('button,a[href]');if(b&&!b.disabled&&b.id!=='sound-preview')ui('confirm',e);},true);
function applyPrefs(state){
 prefs=state.prefs;
 guide.textContent='方向キー / L　'+(prefs.swapConfirm?'○/B 決定　×/A 戻る':'×/A 決定　○/B 戻る')+'　START ポーズ';guide.title='START / OPTIONS / Menu ボタンでポーズ';
 if(!embedded)document.documentElement.style.setProperty('--screen-dim',String(1-prefs.brightness/100));
 for(const b of document.querySelectorAll('[data-toggle]')){b.textContent=prefs[b.dataset.toggle]?'オン':'オフ';b.setAttribute('aria-pressed',String(prefs[b.dataset.toggle]));}
 for(const o of document.querySelectorAll('[data-value]'))o.textContent=prefs[o.dataset.value]+(o.dataset.value==='menuRepeat'?'ms':'%');
}
async function loadPrefs(){const state=await prefExchange('read');applyPrefs(state);if(!state.ok&&!store)say('設定を読み込めませんでした。',true);}
async function updatePref(name,value){
 if(prefsBusy)return;prefsBusy=true;
 const state=await prefExchange('set',name,value);prefsBusy=false;applyPrefs(state);if(name==='swapConfirm'){armed=false;old='';}
 say(state.ok?'設定を保存しました。':'設定を保存できませんでした。',!state.ok);
}
function say(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function home(e){if(embedded){e?.preventDefault();parent.postMessage({type:'shooden:return-home'},targetOrigin);}else if(!e)location.href='./index.html';}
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
const guide=document.createElement('span');guide.textContent='方向キー / Lスティック　　× / A 決定　　○ / B 戻る';footer.append(guide);document.body.append(footer);
const overlay=document.createElement('section');overlay.className='app-overlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');document.body.append(overlay);
if(!embedded){const d=document.createElement('div');d.className='app-dimmer';d.setAttribute('aria-hidden','true');document.body.append(d);}
function controls(){const root=modal?overlay:document.body;return [...root.querySelectorAll('a[href],button:not(:disabled),input')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]')&&(!modal||overlay.contains(el)));}
function focus(el,{scroll=true,dom=true}={}){
 if(!el||el.disabled)return;
 selected?.removeAttribute('data-pad-focus');selected=el;el.setAttribute('data-pad-focus','true');
 // Directional selection does not summon the keyboard. Confirm focuses the native input.
 if(dom&&el.tagName!=='INPUT'){try{el.focus({preventScroll:true});}catch{try{el.focus();}catch{}}}
 if(scroll){try{el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}catch{try{el.scrollIntoView(false);}catch{}}}
}
function active(){return controls().includes(selected)?selected:null;}
document.addEventListener('focusin',e=>{if(controls().includes(e.target))focus(e.target,{scroll:false,dom:false});});
document.addEventListener('pointerdown',e=>{const el=e.target.closest('button,a,input');if(el&&controls().includes(el))focus(el,{scroll:false,dom:false});});
function navigate(dir){
 const items=controls();if(!items.length)return;
 const current=active();if(!current){focus(items[0]);ui('move');return;}
 if(!store&&!modal&&current.matches('[data-settings-tab]')){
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
function activate(){const el=active();if(!el){focus(controls()[0]);return;}if(el=== $('search')){ui('confirm');openSearch();}else el.click();}
function openModal(kind,origin){
 modal={kind,origin:origin||active()};overlay.hidden=false;overlay.classList.toggle('app-paused',kind==='quick');overlay.replaceChildren();
 main.inert=true;document.querySelector('header').inert=true;
 const panel=document.createElement('div');panel.className='modal-panel';overlay.append(panel);return panel;
}
function closeModal(){if(!modal)return;const el=modal.origin;modal=null;overlay.hidden=true;overlay.classList.remove('app-paused');overlay.replaceChildren();main.inert=false;document.querySelector('header').inert=false;focus(el?.isConnected&&!el.disabled?el:(store?$('search'):$('data-tab')));}
function button(label,fn,cls='control'){
 const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;
}
function ask(title,body,fn,origin){
 const panel=openModal('confirm',origin);const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;
 const row=document.createElement('div');row.className='modal-actions';
 const cancel=button('キャンセル',closeModal),ok=button('実行する',()=>{closeModal();fn();},'danger');
 row.append(cancel,ok);panel.append(h,p,row);focus(cancel);
}
function card(g){
 const item=document.createElement('article');item.className='card';
 const img=document.createElement('img');img.src='./'+g.icon;img.alt='';
 const content=document.createElement('div');content.className='card-body';
 const title=document.createElement('h3');title.textContent=g.title;
 const desc=document.createElement('p');desc.textContent=g.description;
 const have=ids.includes(g.id);
 const b=button(store?(have?'プレイ':'ゲット'):'削除',()=>{
  if(store&&have){if(embedded)parent.postMessage({type:'shooden:play',id:g.id},targetOrigin);else location.href='./index.html?play='+encodeURIComponent(g.id);return;}
  if(store)mutate('install',g.id,g.title);
  else ask('ゲームの削除',g.title+' をホームから削除しますか？',()=>mutate('remove',g.id,g.title),b);
 },store?(have?'primary':'get-button'):'danger');
 b.dataset.id=g.id;b.disabled=busy||!ready;b.setAttribute('aria-label',g.title+' '+b.textContent);
 content.append(title,desc,b);item.append(img,content);return item;
}
function normalize(s){return String(s).normalize('NFKC').toLowerCase().replace(/[\s　]+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function render(){
 const list=$('catalog'),id=selected?.dataset?.id;list.replaceChildren();let games=library.catalog;
 if(store){
  const query=normalize($('search').value);$('list-title').textContent=query?'検索結果':'おすすめ';
  games=games.filter(g=>normalize([g.title,g.keywords,g.description].join(' ')).includes(query));
 }else{
  games=ids.map(id=>library.catalog.find(g=>g.id===id)).filter(Boolean);$('game-count').textContent=ids.length+'本のゲーム';$('reset').disabled=busy||!ready;
 }
 for(const g of games)list.append(card(g));
 if(!games.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=store?'ゲームが見つかりませんでした。':'まだゲームをゲットしていません。';list.append(empty);}
 if(id&&!busy&&!modal&&(!store||document.activeElement!==$('search'))){const next=[...list.querySelectorAll('button')].find(b=>b.dataset.id===id&&!b.disabled);focus(next||list.querySelector('button:not(:disabled)')||$(store?'search':'data-tab'));}
}
async function mutate(action,id,title){
 if(busy||!ready)return;
 const focused=id||selected?.dataset?.id;busy=true;render();
 let result=await exchange(action,id);
 if(action==='reset'&&result.ok){if(!embedded){const reset=ShoodenSettings.change('reset');if(!reset.ok)result={...result,ok:false};}await loadPrefs();}
 busy=false;ids=result.ids;ready=result.ok;render();
 if(focused){const el=[...$('catalog').querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.id===focused);focus(el||$('catalog').querySelector('button:not(:disabled)')||$(store?'search':'data-tab'));}
 if(!result.ok){say('データを保存できませんでした。ブラウザの保存設定を確認してください。',true);return;}
 say(action==='install'?title+' をゲットしました。ホームから遊べます！':action==='remove'?title+' を削除しました。':'初期化しました。');
}
async function load(){const state=await exchange('read');ids=state.ids;ready=state.ok;render();if(!state.ok)say('データを読み込めません。ブラウザの保存設定を確認してください。',true);}
function tab(name){
 currentTab=name;
 for(const p of document.querySelectorAll('[data-settings-panel]'))p.hidden=p.id!==name;
 for(const b of document.querySelectorAll('[data-settings-tab]'))b.setAttribute('aria-selected',String(b.dataset.settingsTab===name));
 say('');focus(document.querySelector('[data-settings-tab="'+name+'"]'));
 if(name==='devices')refreshDevices();
}
function back(){if(modal){closeModal();return;}if(!store&&currentTab!=='general'){tab('general');return;}if(store&&document.activeElement===$('search')){$('search').blur();return;}if(store&&$('search').value){$('search').value='';render();focus($('search'));return;}home();}
function quickMenu(){
 if(modal?.kind==='quick'){closeModal();return;}
 if(modal)closeModal();
 const panel=openModal('quick');panel.classList.add('app-quick-menu');
 const h=document.createElement('h2');h.textContent='ポーズ';
 const p=document.createElement('p');p.className='pause-hint';p.textContent='↑↓ / 左スティック　× / A 決定　○ / B 戻る';
 const row=document.createElement('div');row.className='modal-actions';
 const resume=button(store?'ストア再開':'設定再開',closeModal,'pause-choice'),exit=button('ホームに戻る',()=>home(),'pause-choice');
 row.append(resume,exit);panel.append(h,row,p);focus(resume);
}
$('app-pause').onclick=quickMenu;
function refreshDevices(){
 if(store)return;
 const pads=ShoodenPad.read();$('connected-count').textContent=pads.length?pads.length+'台 接続中':'未接続';
 $('device-list').replaceChildren();
 for(const p of pads){const el=document.createElement('p');el.textContent=p.id+' / '+(p.mapping==='standard'?'標準マッピング':'ブラウザ固有マッピング')+' / ボタン '+p.buttons.length+' / 軸 '+p.axes.length;$('device-list').append(el);}
}
let testOutput=null;
function updateTest(pad){
 if(modal?.kind!=='pad-test'||!testOutput)return;
 const snapshot=pad&&ShoodenPad.snapshot(pad);
 testOutput.textContent=snapshot?'接続: '+snapshot.id+'\n押しているボタン: '+(snapshot.buttons.map((b,i)=>b.pressed?String(i):'').filter(Boolean).join(' / ')||'なし')+'\n軸: '+snapshot.axes.map((v,i)=>i+': '+v.toFixed(2)).join(' / '):'コントローラーを接続してボタンを押してください。';
}
function padTest(){
 const panel=openModal('pad-test',$('pad-test'));const h=document.createElement('h2');h.textContent='コントローラー入力テスト';
 const p=document.createElement('p');p.textContent='ボタン・スティックを動かして確認できます。START / OPTIONS / Menu で終了。';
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
 const input=$('search');let composing=false;
 input.addEventListener('compositionstart',()=>{composing=true;});
 input.addEventListener('compositionend',()=>{composing=false;render();});
 input.addEventListener('input',e=>{if(!composing&&!e.isComposing)render();});
 input.addEventListener('focus',()=>{if(embedded)parent.postMessage({type:'shooden:search-focus',focused:true},targetOrigin);});
 input.addEventListener('blur',()=>{if(embedded)parent.postMessage({type:'shooden:search-focus',focused:false},targetOrigin);});
 window.addEventListener('resize',()=>{if(document.activeElement===input)input.scrollIntoView({block:'nearest',inline:'nearest'});});
 $('search-form').addEventListener('submit',e=>{e.preventDefault();if(composing)return;input.blur();render();focus($('catalog').querySelector('button:not(:disabled)')||input);});

}else{
 for(const b of document.querySelectorAll('[data-settings-tab]'))b.onclick=()=>tab(b.dataset.settingsTab);
 for(const b of document.querySelectorAll('[data-toggle]'))b.onclick=()=>updatePref(b.dataset.toggle,!prefs[b.dataset.toggle]);
 for(const b of document.querySelectorAll('[data-adjust]'))b.onclick=()=>updatePref(b.dataset.adjust,prefs[b.dataset.adjust]+Number(b.dataset.delta));
 $('device-refresh').onclick=refreshDevices;$('pad-test').onclick=padTest;
 $('sound-preview').onclick=e=>ui('move',e);
 const online=()=>{$('network-status').textContent=navigator.onLine?'オンライン':'オフライン';};
 online();window.addEventListener('online',online);window.addEventListener('offline',online);
 window.addEventListener('gamepadconnected',refreshDevices);window.addEventListener('gamepaddisconnected',refreshDevices);
 $('reset').onclick=()=>ask('初期化の確認','ゲットしたゲームをすべて削除し、設定を初期状態に戻しますか？',()=>mutate('reset'),$('reset'));
}
// Original home touch buttons send discrete navigation only to store/settings.
// Native touch on the app remains available, and no gameplay input is synthesized.
window.addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.origin!==location.origin||e.data?.type!=='shooden:menu-touch')return;
 const a=e.data.action;
 if(a==='pause'){ui('confirm');quickMenu();}else if(a==='confirm')activate();else if(a==='back'){ui('confirm');back();}else if(['up','down','left','right'].includes(a))navigate(a);
});
window.addEventListener('storage',e=>{if(!embedded&&e.key===library.key&&!busy)load();if(!embedded&&e.key===ShoodenSettings.key&&!prefsBusy)loadPrefs();});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='F10'){e.preventDefault();if(!e.repeat){ui('confirm',e);quickMenu();}return;}
 if(e.key==='Escape'){e.preventDefault();ui('confirm',e);back();return;}
 if(e.key==='Home'&&e.target.tagName!=='INPUT'){e.preventDefault();home();return;}
 if(e.target.tagName==='INPUT')return;
 const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(dir){e.preventDefault();navigate(dir);}
 if(e.key==='Enter'&&e.target===document.body){e.preventDefault();activate();}
});
let old='',nextRepeat=0,armed=false,padIdentity='';
function processPad(t,pad){
 updateTest(pad);
 if(pad){
  const identity=pad.id+':'+pad.index;
  if(identity!==padIdentity){padIdentity=identity;armed=false;old='';}
  if(!padMode){padMode=true;document.body.classList.add('pad-mode');if(!active())focus(store?$('search'):$('general-tab'));}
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
 if(!embedded||e.source!==parent||e.origin!==location.origin||e.data?.type!=='shooden:pad-state')return;
 hostedState(e.data.pads,e.data.seq);
});
function poll(t){
 if(t-lastHostedPad>180){const pads=ShoodenPad.read(),pad=pads.find(p=>p.id+':'+p.index===padIdentity)||pads[0];processPad(t,pad);}
 requestAnimationFrame(poll);
}
applyPrefs({prefs});loadPrefs();load().then(()=>{if(!active())focus(store?$('search'):$('general-tab'));});requestAnimationFrame(poll);
})();
