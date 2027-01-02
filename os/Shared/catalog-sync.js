(function(){
'use strict';
const imageExt=/\.(png|webp|jpe?g|gif|svg|ico)$/i;
const htmlExt=/\.html?$/i;
const textExt=/\.txt$/i;
const defaultGameIcon='Shared/default-game-icon.png';
const defaultDescription='このゲームの説明はありません';
const aliases=new Map([
 ['タイトル','title'],['ゲームタイトル','title'],['ゲーム名','title'],['title','title'],
 ['説明','description'],['ゲーム説明','description'],['ゲームの説明','description'],['ゲーム内容','description'],['description','description'],
 ['検索キーワード','keywords'],['キーワード','keywords'],['keywords','keywords'],
 ['id','id'],['ゲームid','id'],['表示順','order'],['order','order'],
 ['html','html'],['ゲーム本体','html'],['htmlファイル','html'],['ゲームhtml','html'],['ゲーム本体のhtml','html'],['file','html'],
 ['カテゴリー','categories'],['カテゴリ','categories'],['ジャンル','categories'],['category','categories'],['categories','categories'],
 ['コントローラー推奨','controllerRecommended'],['controllerrecommended','controllerRecommended'],['controller-recommended','controllerRecommended'],
 ['リリース日','release'],['リリース日時','release'],['発売日','release'],['公開日時','release'],['公開日','release'],['開発日','development'],['開発日時','development'],['開発年月','development'],['development','development'],['developmentdate','development'],['配信日','release'],['releasedat','release'],['release','release'],['release-date','release'],
 ['おすすめ','recommended'],['recommended','recommended'],
 ['アイコン','icon'],['アイコン画像','icon'],['アイコンファイル','icon'],['icon','icon']
]);
function parseInfo(text){
 const result={},plain=[];let last=null;
 for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const line=raw.trim();
  if(!line){if(last==='description'&&result.description&&!result.description.endsWith('\n'))result.description+='\n';continue;}
  if(line.startsWith('#')||line.startsWith('//'))continue;
  const m=line.match(/^([^=:：＝]+)\s*[=:：＝]\s*(.*)$/);
  const key=m&&aliases.get(m[1].trim().normalize('NFKC').toLowerCase());
  if(key){result[key]=m[2].trim();last=key;}
  else if(last==='description')result.description+='\n'+line;
  else {plain.push(line);last=null;}
 }
 if(!result.description&&plain.length)result.description=plain.join('\n');
 if(result.description){
  result.description=result.description.trim().replace(/\n{3,}/g,'\n\n');
 }
 return result;
}
const extname=s=>s.slice(s.lastIndexOf('.'));
const basename=(s,ext)=>ext?s.slice(0,-ext.length):s;
const eq=(a,b)=>a.normalize('NFC').toLowerCase()===b.normalize('NFC').toLowerCase();
function findNamed(files,names){for(const name of names){const f=files.find(v=>eq(v,name));if(f)return f;}return null;}
function chooseFile(files,pattern,preferred,explicit){
 const matches=files.filter(f=>pattern.test(f));
 if(explicit){const match=findNamed(matches,[explicit]);if(!match)throw new Error('指定ファイルがありません: '+explicit);return match;}
 for(const p of preferred){const match=matches.find(f=>eq(basename(f,extname(f)),p));if(match)return match;}
 if(matches.length===1)return matches[0];
 if(matches.length===0)throw new Error('必要なファイルがありません ('+pattern+')');
 return matches.sort((a,b)=>a.localeCompare(b,'ja'))[0];
}
// Only use identifiable icon files; other gameplay assets are not thumbnails.
function chooseIcon(files,folder,html,explicit){
 const matches=files.filter(f=>imageExt.test(f));
 if(explicit){
  const match=findNamed(matches,[explicit]);
  if(match)return match;
  console.warn('[アイコン指定ファイルなし] '+folder+': '+explicit+'（自動判定または共通アイコンを使用）');
 }
 const gameStem=basename(html,extname(html));
 const preferred=[folder+'アイコン',folder+'_アイコン',folder+'-icon',folder+'_icon',
  gameStem+'アイコン',gameStem+'_アイコン',gameStem+'-icon',gameStem+'_icon',
  'ゲームアイコン','アイコン','icon','sdk-icon',folder,gameStem];
 for(const name of preferred){
  const match=matches.find(f=>eq(basename(f,extname(f)),name));
  if(match)return match;
 }
 return null;
}
function assetPath(folder,file){return ['Games',folder,file].map(encodeURIComponent).join('/');}
const categories=['アクション・シューティング','パズル・ボード・カードゲーム','脳トレゲーム','真面目な学習ゲーム','RPG','謎解き・脱出ゲーム','AI生成されたゲーム','恋愛系ゲーム','レースゲーム','その他のゲーム'];
const norm=s=>String(s||'').normalize('NFKC').trim().toLowerCase();
const yes=v=>/^(true|yes|1|on|あり|有|推奨|はい|する|コントローラー推奨)$/i.test(norm(v));
const no=v=>/^(false|no|0|off|なし|無|非推奨|いいえ|しない|推奨しない|推奨なし)$/i.test(norm(v));
// Dates use Japan time. Month-only = first day, day-only = midnight.
function parseGameDate(value){
 const raw=String(value||'').trim();if(!raw)return null;
 const normalized=raw.replace(/年/g,'-').replace(/月/g,'-').replace(/日/g,'').replace(/-$/,'').replace(/\//g,'-').trim();
 const m=normalized.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?)?$/);
 if(!m)throw Error('日付は YYYY-MM、YYYY-MM-DD、YYYY-MM-DD HH:mm[:ss] または日本語の年月日で指定してください: '+raw);
 const [year,month,day,hour,minute,second]=[+m[1],+m[2],+(m[3]||1),+(m[4]||0),+(m[5]||0),+(m[6]||0)];
 const t=Date.UTC(year,month-1,day,hour,minute,second),d=new Date(t);
 if(year<1000||d.getUTCFullYear()!==year||d.getUTCMonth()!==month-1||d.getUTCDate()!==day||hour>23||minute>59||second>59)throw Error('無効な日付: '+raw);
 return {label:raw,time:t-9*3600000};
}
function storeMetadata(info,title,mtime){
 const source=[title,info.description,info.keywords].join(' ');
 let tags=String(info.categories||'').split(/[,、;；|\n]/).map(s=>s.trim()).filter(Boolean);
 tags=tags.map(s=>categories.find(c=>norm(c)===norm(s))).filter(Boolean);
 if(!tags.length){
  if(/アクション|シューティング|射撃|action|shooting|ブラザーズ/i.test(source))tags.push(categories[0]);
  if(/パズル|将棋|オセロ|リバーシ|数独|ナンプレ|なんぷす|すごろ|ボード|カードゲーム|puzzle|chess|sudoku|othello/i.test(source))tags.push(categories[1]);
  if(/脳トレ|脳力|brain training/i.test(source))tags.push(categories[2]);
  if(/学習|勉強|教材|算数|英単語|教育/i.test(source))tags.push(categories[3]);
  if(/RPG|ロールプレイング/i.test(source))tags.push(categories[4]);
  if(/謎解き|脱出ゲーム|escape room/i.test(source))tags.push(categories[5]);
  if(/AI[ がにでによる]*生成|AI[ がにでによる]*制作|ChatGPT.{0,80}(?:作|生成|制作)|Gemini.{0,80}(?:作|生成|制作)/i.test(source))tags.push(categories[6]);
  if(/恋愛|恋する|恋人|dating sim/i.test(source))tags.push(categories[7]);
  if(/レースゲーム|レース|レーシング|デラックスカート|カートレース|racing|race game|kart/i.test(source))tags.push(categories[8]);
 }
 if(!tags.length)tags.push(categories[9]);
 const release=parseGameDate(info.release);
 return {categories:[...new Set(tags)],controllerRecommended:yes(info.controllerRecommended)?true:no(info.controllerRecommended)?false:tags.includes(categories[0])||tags.includes(categories[8])||/レース|カート|racing/i.test(source),releasedAt:release?.time??null,releaseDate:release?.label??'',recommended:!no(info.recommended)};
}

const library=window.ShoodenLibrary;
if(!library)return;
// The store/settings iframe and the launcher must always use the same IDs.
try{if(window.parent!==window&&parent.location.origin===location.origin&&parent.ShoodenLibrary?.refreshCatalog){window.ShoodenLibrary=parent.ShoodenLibrary;return;}}catch{}
const fallback='Shared/default-game-icon.webp';
const initial=library.catalog.slice();
const pathFolder=g=>{try{return decodeURIComponent(g.file.split('/')[1]);}catch{return '';}};
const page=new URL(location.href);
const hostMatch=page.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
const repo=page.pathname.split('/').filter(Boolean)[0];
const enabled=!!hostMatch&&!!repo&&repo!=='os'&&repo!=='index.html';
const root=enabled?new URL('/'+encodeURIComponent(decodeURIComponent(repo))+'/',page.origin):null;
const api=enabled?'https://api.github.com/repos/'+hostMatch[1]+'/'+encodeURIComponent(decodeURIComponent(repo))+'/git/trees/':null;
const key='shooden-live-catalog-v2:'+ (root?.pathname||'local');
let last=0,pending=null,status=enabled?'idle':'unavailable';
function getCache(){try{const c=JSON.parse(localStorage.getItem(key)||'null');return c&&Array.isArray(c.games)?c:null;}catch{return null;}}
function apply(games){if(!Array.isArray(games))return;const current=JSON.stringify(library.catalog);if(current===JSON.stringify(games))return;library.catalog.splice(0,library.catalog.length,...games);window.dispatchEvent(new Event('shooden:catalog-updated'));}
const cached=getCache();
// Use the current static catalog as authoritative for existing entries and keep cached additions.
if(enabled&&cached){const folders=new Set(initial.map(pathFolder));apply([...initial,...cached.games.filter(g=>g&&typeof g.id==='string'&&typeof g.file==='string'&&/^Games\/[^/]+\/[^/]+\.html?$/i.test(g.file)&&!folders.has(pathFolder(g)))]);}
async function request(url,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{return await fetch(url,{...options,signal:controller.signal,credentials:'omit',cache:'no-cache'});}finally{clearTimeout(timer);}}
async function tree(){
 for(const ref of ['HEAD','main','master']){
  const r=await request(api+ref+'?recursive=1',{headers:{Accept:'application/vnd.github+json'}});
  if(r.status===404)continue;
  if(!r.ok)throw Error('GitHub HTTP '+r.status);
  const data=await r.json();if(data.truncated||!Array.isArray(data.tree))throw Error('一覧が取得できません');return data.tree;
 }
 throw Error('公開リポジトリが見つかりません');
}
const filesURL=(folder,file)=>new URL('os/'+assetPath(folder,file),root);
const knownMap=()=>new Map(library.catalog.map(g=>[pathFolder(g),g]));
async function generatedID(folder){const bytes=new TextEncoder().encode(folder.normalize('NFC'));const digest=await crypto.subtle.digest('SHA-256',bytes);return 'game-'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);}
async function discover(folder,items,old){
 const files=items.map(x=>x.name);
 if(!files.some(f=>htmlExt.test(f)))return old;
 const infoFile=findNamed(files,['ゲーム情報.txt','game-info.txt','info.txt']);
 let info={};
 if(infoFile){try{const r=await request(filesURL(folder,infoFile));if(r.ok)info=parseInfo(await r.text());}catch{}}
 const known=old?.file?.split('/').at(-1);
 let html;
 try{html=chooseFile(files,htmlExt,[folder,'index','game','main'],info.html||((known&&findNamed(files,[decodeURIComponent(known)]))?decodeURIComponent(known):null));}
 catch{html=chooseFile(files,htmlExt,[folder,'index','game','main'],null);}
 // A commit can precede the Pages deploy. Do not show a new card until the actual HTML is published.
 if(!old){try{const r=await request(filesURL(folder,html),{method:'HEAD'});if(!r.ok)return null;}catch{return null;}}
 const title=info.title||old?.title||folder;
 const description=info.description||old?.description||defaultDescription;
 const keywords=info.keywords||old?.keywords||title;
 const iconFile=chooseIcon(files,folder,html,info.icon||null);
 const icon=iconFile?assetPath(folder,iconFile):old?.icon||fallback;
 let md;
 try{md=storeMetadata({...info,description,keywords},title,0);}catch{md=storeMetadata({...info,release:'',description,keywords},title,0);}
 if(!info.release){md.releasedAt=old?old.releasedAt??null:Date.now();md.releaseDate=old?.releaseDate||'';}
 if(old){if(!info.categories)md.categories=old.categories||md.categories;if(!info.controllerRecommended)md.controllerRecommended=old.controllerRecommended??md.controllerRecommended;if(!info.recommended)md.recommended=old.recommended??md.recommended;}
 const id=old?.id||(/^[A-Za-z0-9_-]{1,100}$/.test(info.id||'')?info.id:await generatedID(folder));
 return {id,title,description,keywords,file:assetPath(folder,html),icon,iconThumb:icon===old?.icon?old.iconThumb||icon:icon,defaultThumbnail:fallback,...md};
}
async function sync(){
 const rows=await tree(),groups=new Map(),known=knownMap();
 for(const item of rows){if(item.type!=='blob')continue;const m=item.path.match(/^os\/Games\/([^/]+)\/([^/]+)$/);if(!m||m[1].startsWith('.')||m[2].startsWith('.'))continue;const list=groups.get(m[1])||[];list.push({name:m[2],sha:item.sha});groups.set(m[1],list);}
 if(!groups.size)throw Error('os/Games が見つかりません');
 // Retain the static entries and cached additions on temporary API/Pages failures.
 const found=new Map(known);const ids=new Set(library.catalog.map(g=>g.id));
 const jobs=[...groups].filter(([folder])=>!known.has(folder));
 // New folders only, four at once; existing games and installed data are not replaced.
 for(let i=0;i<jobs.length;i+=4){
  const results=await Promise.allSettled(jobs.slice(i,i+4).map(async ([folder,items])=>[folder,await discover(folder,items,null)]));
  for(const r of results){if(r.status!=='fulfilled'||!r.value[1])continue;const [folder,g]=r.value;if(ids.has(g.id))g.id=await generatedID(folder);if(ids.has(g.id))continue;ids.add(g.id);found.set(folder,g);}
 }
 const games=[...found.values()];apply(games);
 try{localStorage.setItem(key,JSON.stringify({games,checked:Date.now()}));}catch{}
 status='ok';return games;
}
library.catalogStatus=()=>status;
library.refreshCatalog=function({force=false}={}){
 if(!enabled)return Promise.resolve(library.catalog);
 if(pending)return pending;
 // Cache the result within a visit; re-opening later or reloading checks for new uploads.
 if(!force&&last&&Date.now()-last<30000)return Promise.resolve(library.catalog);
 last=Date.now();status='loading';
 pending=sync().catch(e=>{status='stale';console.warn('ゲーム一覧の更新に失敗',e.message);return library.catalog;}).finally(()=>{pending=null;window.dispatchEvent(new Event('shooden:catalog-check-complete'));});
 return pending;
};
})();
