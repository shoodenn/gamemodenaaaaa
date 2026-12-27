(function(){
'use strict';
const library=window.ShoodenLibrary,store=document.body.dataset.app==='store',embedded=window.parent!==window;
const $=id=>document.getElementById(id);
const targetOrigin=location.origin==='null'?'*':location.origin;
let ids=[],ready=false,busy=false,request=0;
const pending=new Map();
window.addEventListener('message',e=>{
 if(e.source!==window.parent||e.origin!==location.origin||e.data?.type!=='shooden:library-result')return;
 const entry=pending.get(e.data.request);if(entry){pending.delete(e.data.request);clearTimeout(entry.timer);entry.resolve(e.data.state);}
});
function exchange(action,id){
 if(!embedded)return Promise.resolve(action==='read'?library.read():library.change(action,id));
 return new Promise(resolve=>{
  const n=++request,timer=setTimeout(()=>{pending.delete(n);resolve({ids,ok:false});},2500);
  pending.set(n,{resolve,timer});
  parent.postMessage({type:'shooden:library',action,id,request:n},targetOrigin);
 });
}
function say(message,error=false){$('status').textContent=message;$('status').classList.toggle('error',error);}
function home(e){if(embedded){e?.preventDefault();parent.postMessage({type:'shooden:return-home'},targetOrigin);}else if(!e)location.href='./index.html';}
$('home').addEventListener('click',home);
function card(g){
 const item=document.createElement('article');item.className='card';
 const img=document.createElement('img');img.src='./'+g.icon;img.alt='';
 const content=document.createElement('div');content.className='card-body';
 const title=document.createElement('h3');title.textContent=g.title;
 const desc=document.createElement('p');desc.textContent=g.description;
 const button=document.createElement('button');button.type='button';button.dataset.id=g.id;
 const have=ids.includes(g.id);button.className=store?(have?'primary':'get-button'):'danger';button.textContent=store?(have?'プレイ':'ゲット'):'削除';
 button.disabled=busy||!ready;button.setAttribute('aria-label',g.title+' '+button.textContent);
 button.onclick=async()=>{if(store&&have){if(embedded)parent.postMessage({type:'shooden:play',id:g.id},targetOrigin);else location.href='./index.html?play='+encodeURIComponent(g.id);return;}if(!store&&!confirm(g.title+' をホームから削除しますか？'))return;await mutate(store?'install':'remove',g.id,g.title);};
 content.append(title,desc,button);item.append(img,content);return item;
}
function render(){
 const list=$('catalog');
 const active=document.activeElement?.dataset?.id;
 list.replaceChildren();
 let games=library.catalog;
 if(store){
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s　]+/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  const query=normalize($('search').value);
  $('list-title').textContent=query?'検索結果':'おすすめ';
  games=games.filter(g=>normalize([g.title,g.keywords,g.description].join(' ')).includes(query));
 }else{
  games=ids.map(id=>library.catalog.find(g=>g.id===id)).filter(Boolean);
  $('game-count').textContent=ids.length+'本のゲーム';
  $('reset').disabled=busy||!ready;
 }
 for(const g of games)list.append(card(g));
 if(!games.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=store?'ゲームが見つかりませんでした。':'まだゲームをゲットしていません。';list.append(empty);}
 if(active){const next=[...list.querySelectorAll('button')].find(b=>b.dataset.id===active&&!b.disabled);if(next)next.focus();else if(!busy)(list.querySelector('button:not(:disabled)')||$(store?'search':'data-tab')).focus();}
}
async function mutate(action,id,title){
 if(busy||!ready)return;
 const focused=document.activeElement?.dataset?.id;busy=true;render();
 const result=await exchange(action,id);
 busy=false;ids=result.ids;ready=result.ok;render();
 if(focused){const el=[...$('catalog').querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.id===focused);(el||$('catalog').querySelector('button:not(:disabled)')||$(store?'search':'data-tab'))?.focus();}
 if(!result.ok){say('データを保存できませんでした。ブラウザの保存設定を確認してください。',true);return;}
 say(action==='install'?title+' をゲットしました。ホームから遊べます！':action==='remove'?title+' を削除しました。':'初期化しました。');
}
async function load(){const state=await exchange('read');ids=state.ids;ready=state.ok;render();if(!state.ok)say('データを読み込めません。ブラウザの保存設定を確認してください。',true);}
if(store){$('search').addEventListener('input',render);$('search-form').addEventListener('submit',e=>{e.preventDefault();render();});}
else{
 function tab(data){$('general').hidden=data;$('data').hidden=!data;$('general-tab').setAttribute('aria-selected',String(!data));$('data-tab').setAttribute('aria-selected',String(data));say('');}
 $('general-tab').onclick=()=>tab(false);$('data-tab').onclick=()=>tab(true);
 $('reset').onclick=()=>{if(confirm('ゲットしたゲームをすべて削除して初期化しますか？'))mutate('reset');};
}
window.addEventListener('storage',e=>{if(!embedded&&e.key===library.key&&!busy)load();});
function controls(){return [...document.querySelectorAll('a[href],button:not(:disabled),input')].filter(el=>el.getClientRects().length);}
function navigate(step){const items=controls(),i=items.indexOf(document.activeElement);if(items.length)items[(i<0?0:(i+step+items.length)%items.length)].focus();}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.key==='Home'&&e.target.tagName!=='INPUT'){e.preventDefault();home();return;}
 if(e.target.tagName==='INPUT')return;
 if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();navigate(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1);}
});
let old='',nextRepeat=0,armed=false;
function poll(t){
 let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);}catch{}
 if(pad){const b=i=>!!pad.buttons[i]?.pressed,x=pad.axes[0]||0,y=pad.axes[1]||0;
  const action=b(1)?'back':b(0)?'ok':b(12)||y<-.55||b(14)||x<-.55?'prev':b(13)||y>.55||b(15)||x>.55?'next':'';
  if(!action)armed=true;
  if(armed&&action&&(action!==old||(['prev','next'].includes(action)&&t>=nextRepeat))){
   nextRepeat=t+(action===old?125:350);
   if(action==='back')home();else if(action==='ok'){const el=document.activeElement;if(el?.matches('button,a'))el.click();else if(el?.matches('input'))el.focus();else navigate(1);}else navigate(action==='prev'?-1:1);
  }old=action;
 }else{old='';armed=false;}
 requestAnimationFrame(poll);
}
load();requestAnimationFrame(poll);
})();
