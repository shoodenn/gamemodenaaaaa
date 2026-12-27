(function(){
'use strict';
const library=window.ShoodenLibrary,store=document.body.dataset.app==='store',embedded=window.parent!==window;
const $=id=>document.getElementById(id);
const targetOrigin=location.origin==='null'?'*':location.origin;
let ids=[],ready=false,busy=false,request=0,selected=null,modal=null,padMode=false,tabData=false;
const pending=new Map();
window.addEventListener('message',e=>{
 if(e.source!==window.parent||e.origin!==location.origin||e.data?.type!=='shooden:library-result')return;
 const entry=pending.get(e.data.request);if(entry){pending.delete(e.data.request);clearTimeout(entry.timer);entry.resolve(e.data.state);}
});
function exchange(action,id){
 if(!embedded)return Promise.resolve(action==='read'?library.read():library.change(action,id));
 return new Promise(resolve=>{
  const n=++request,timer=setTimeout(()=>{pending.delete(n);resolve({ids,ok:false});},2500);
  pending.set(n,{resolve,timer});parent.postMessage({type:'shooden:library',action,id,request:n},targetOrigin);
 });
}
function say(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function home(e){if(embedded){e?.preventDefault();parent.postMessage({type:'shooden:return-home'},targetOrigin);}else if(!e)location.href='./index.html';}
$('home').addEventListener('click',home);
document.body.classList.toggle('embedded',embedded);
const main=document.querySelector('main');
const footer=document.createElement('footer');footer.className='app-footer';footer.textContent='しょーでん制作';
const guide=document.createElement('span');guide.textContent='方向キー / Lスティック　　× / A 決定　　○ / B 戻る';footer.append(guide);document.body.append(footer);
const overlay=document.createElement('section');overlay.className='app-overlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');document.body.append(overlay);
function controls(){const root=modal?overlay:document.body;return [...root.querySelectorAll('a[href],button:not(:disabled),input')].filter(el=>el.getClientRects().length&&!el.closest('[hidden]')&&(!modal||overlay.contains(el)));}
function focus(el,{scroll=true,dom=true}={}){
 if(!el||el.disabled)return;
 selected?.removeAttribute('data-pad-focus');selected=el;el.setAttribute('data-pad-focus','true');
 // A pad-selected input never summons the OS keyboard. Confirm opens our virtual keyboard.
 if(dom&&el.tagName!=='INPUT')el.focus({preventScroll:true});
 if(scroll)el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
}
function active(){return controls().includes(selected)?selected:null;}
document.addEventListener('focusin',e=>{if(controls().includes(e.target))focus(e.target,{scroll:false,dom:false});});
document.addEventListener('pointerdown',e=>{const el=e.target.closest('button,a,input');if(el&&controls().includes(el))focus(el,{scroll:false,dom:false});});
function navigate(dir){
 const items=controls();if(!items.length)return;
 const current=active();if(!current){focus(items[0]);return;}
 const a=current.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;
 let best=null,score=Infinity;const horiz=dir==='left'||dir==='right',sign=dir==='left'||dir==='up'?-1:1;
 for(const el of items){if(el===current)continue;const r=el.getBoundingClientRect(),dx=r.left+r.width/2-ax,dy=r.top+r.height/2-ay;
  const forward=(horiz?dx:dy)*sign,lateral=Math.abs(horiz?dy:dx);if(forward<5)continue;
  const val=forward+lateral*3+(lateral>forward*1.4?180:0);if(val<score){best=el;score=val;}
 }
 if(best){focus(best);return;}
 const idx=items.indexOf(current);focus(items[(idx+sign+items.length)%items.length]);
}
function activate(){const el=active();if(!el){focus(controls()[0]);return;}if(el=== $('search'))openKeyboard();else el.click();}
function openModal(kind,origin){
 modal={kind,origin:origin||active()};overlay.hidden=false;overlay.replaceChildren();
 main.inert=true;document.querySelector('header').inert=true;
 const panel=document.createElement('div');panel.className='modal-panel';overlay.append(panel);return panel;
}
function closeModal(){if(!modal)return;const el=modal.origin;modal=null;overlay.hidden=true;overlay.replaceChildren();main.inert=false;document.querySelector('header').inert=false;focus(el?.isConnected&&!el.disabled?el:(store?$('keyboard-open'):$('data-tab')));}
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
 if(id&&!busy&&!modal){const next=[...list.querySelectorAll('button')].find(b=>b.dataset.id===id&&!b.disabled);focus(next||list.querySelector('button:not(:disabled)')||$(store?'keyboard-open':'data-tab'));}
}
async function mutate(action,id,title){
 if(busy||!ready)return;
 const focused=id||selected?.dataset?.id;busy=true;render();
 const result=await exchange(action,id);
 busy=false;ids=result.ids;ready=result.ok;render();
 if(focused){const el=[...$('catalog').querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.id===focused);focus(el||$('catalog').querySelector('button:not(:disabled)')||$(store?'keyboard-open':'data-tab'));}
 if(!result.ok){say('データを保存できませんでした。ブラウザの保存設定を確認してください。',true);return;}
 say(action==='install'?title+' をゲットしました。ホームから遊べます！':action==='remove'?title+' を削除しました。':'初期化しました。');
}
async function load(){const state=await exchange('read');ids=state.ids;ready=state.ok;render();if(!state.ok)say('データを読み込めません。ブラウザの保存設定を確認してください。',true);}
function tab(data){tabData=data;$('general').hidden=data;$('data').hidden=!data;$('general-tab').setAttribute('aria-selected',String(!data));$('data-tab').setAttribute('aria-selected',String(data));say('');focus($(data?'data-tab':'general-tab'));}
function back(){if(modal){closeModal();return;}if(!store&&tabData){tab(false);return;}if(store&&$('search').value){$('search').value='';render();focus($('keyboard-open'));return;}home();}
function openKeyboard(){
 if(!store||modal)return;
 const origin=active()||$('keyboard-open'), panel=openModal('keyboard',origin);panel.classList.add('keyboard-panel');
 const title=document.createElement('h2');title.textContent='ゲームを検索';
 const entry=document.createElement('div');entry.className='keyboard-entry';entry.setAttribute('aria-live','polite');
 const keys=document.createElement('div');keys.className='keyboard-keys';
 let value=$('search').value,mode=0;
 const layouts=[
  [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん','が','ぎ','ぐ','げ','ご','ざ','じ','ず','ぜ','ぞ','だ','ぢ','づ','で','ど','ば','び','ぶ','べ','ぼ','ぱ','ぴ','ぷ','ぺ','ぽ','ゃ','ゅ','ょ','っ','ぁ','ぃ','ぅ','ぇ','ぉ','ー'],
  [...'abcdefghijklmnopqrstuvwxyz0123456789-']
 ];
 function show(){entry.textContent=value||'ゲーム名・ジャンル';}
 function changeMode(n){mode=n;keys.replaceChildren();for(const char of layouts[mode])keys.append(button(char,()=>{if(value.length<60)value+=char;show();}));focus(keys.firstElementChild);}
 const toolbar=document.createElement('div');toolbar.className='keyboard-toolbar';
 toolbar.append(button('かな',()=>changeMode(0)),button('英数字',()=>changeMode(1)),button('空白',()=>{value+=' ';show();}),button('一文字消す',()=>{value=Array.from(value).slice(0,-1).join('');show();}),button('全消去',()=>{value='';show();}));
 const row=document.createElement('div');row.className='modal-actions';
 row.append(button('戻る',closeModal),button('検索',()=>{$('search').value=value;closeModal();render();focus($('catalog').querySelector('button:not(:disabled)')||$('keyboard-open'));},'primary'));
 panel.append(title,entry,toolbar,keys,row);show();changeMode(0);
}
if(store){
 $('search').addEventListener('input',render);$('search-form').addEventListener('submit',e=>{e.preventDefault();render();focus($('catalog').querySelector('button:not(:disabled)')||$('keyboard-open'));});
 $('keyboard-open').onclick=openKeyboard;

}else{
 $('general-tab').onclick=()=>tab(false);$('data-tab').onclick=()=>tab(true);
 $('reset').onclick=()=>ask('初期化の確認','ゲットしたゲームをすべて削除して初期化しますか？',()=>mutate('reset'),$('reset'));
}
// Original home touch buttons send discrete navigation only to store/settings.
// Native touch on the app remains available, and no gameplay input is synthesized.
window.addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.origin!==location.origin||e.data?.type!=='shooden:menu-touch')return;
 const a=e.data.action;
 if(a==='confirm')activate();else if(a==='back')back();else if(['up','down','left','right'].includes(a))navigate(a);
});
window.addEventListener('storage',e=>{if(!embedded&&e.key===library.key&&!busy)load();});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();back();return;}
 if(e.key==='Home'&&e.target.tagName!=='INPUT'){e.preventDefault();home();return;}
 if(e.target.tagName==='INPUT')return;
 const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(dir){e.preventDefault();navigate(dir);}
 if(e.key==='Enter'&&e.target===document.body){e.preventDefault();activate();}
});
let old='',nextRepeat=0,armed=false,padIdentity='';
function poll(t){
 const pads=ShoodenPad.read(),pad=pads.find(p=>p.id+':'+p.index===padIdentity)||pads[0];
 if(pad){
  const identity=pad.id+':'+pad.index;
  if(identity!==padIdentity){padIdentity=identity;armed=false;old='';}
  if(!padMode){padMode=true;document.body.classList.add('pad-mode');if(!active())focus(store?$('keyboard-open'):$('general-tab'));}
  const b=i=>ShoodenPad.pressed(pad,i),dir=ShoodenPad.direction(pad);
  const action=b(1)?'back':b(0)?'ok':b(2)&&store?'keyboard':b(9)&&store&&modal?.kind==='keyboard'?'submit':dir;
  if(!action)armed=true;
  if(armed&&action&&(action!==old||(['up','down','left','right'].includes(action)&&t>=nextRepeat))){
   nextRepeat=t+(action===old?130:350);
   if(action==='back')back();else if(action==='ok')activate();else if(action==='keyboard'){if(modal?.kind==='keyboard')closeModal();else if(!modal)openKeyboard();}
   else if(action==='submit')overlay.querySelector('.modal-actions .primary')?.click();else navigate(action);
  }old=action;
 }else{old='';armed=false;padIdentity='';padMode=false;document.body.classList.remove('pad-mode');}
 requestAnimationFrame(poll);
}
load().then(()=>{if(!active())focus(store?$('keyboard-open'):$('general-tab'));});requestAnimationFrame(poll);
})();
