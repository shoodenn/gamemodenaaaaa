/* Shared game catalog and persistent, project-scoped library. */
(function(){
'use strict';
const catalog=Object.freeze([
  {
    "id": "shucream",
    "title": "シュークリームゲーム",
    "description": "敵をよけて倒して高得点を狙う シューティングゲームです",
    "file": "games/シュークリームゲーム.html",
    "icon": "icons/シュークリームゲームアイコン.png",
    "keywords": "シューティング 射撃 しゃげき shooting"
  },
  {
    "id": "shogi",
    "title": "しょーでんの将棋",
    "description": "本将棋です　ルール説明とプレイヤー二人で対局ができます　AI対局も！",
    "file": "games/しょーでんの将棋.html",
    "icon": "icons/shoodenn-shogi-share.png",
    "keywords": "将棋 ボード AI しょうぎ shogi"
  },
  {
    "id": "brothers",
    "title": "NEWしょーでんブラザーズ",
    "description": "敵を倒してステージをクリアするアクションゲームです",
    "file": "games/NEWしょーでんブラザーズ.html",
    "icon": "icons/NEWしょーでんブラザーズアイコン.png",
    "keywords": "アクション ステージ action"
  },
  {
    "id": "super-brothers",
    "title": "NEWスーパーしょーでんブラザーズ",
    "description": "しょーでんが3段階の銃と2秒バリアで敵を倒す横スクロールアクション。全5ステージ、スマホ・コントローラー対応。",
    "file": "games/NEWスーパーしょーでんブラザーズ.html",
    "icon": "icons/NEWスーパーしょーでんブラザーズアイコン.png",
    "keywords": "スーパー しょーでん アクション 射撃 横スクロール action shooting super"
  },
  {
    "id": "nanpus",
    "title": "しょーでんなんぷす",
    "description": "9×9の数独パズル。初級・中級・上級、タッチ・キーボード・コントローラーで遊べます。",
    "file": "games/しょーでんなんぷす.html",
    "icon": "icons/しょーでんなんぷすアイコン.png",
    "keywords": "数独 すうどく パズル sudoku ナンプレ なんぷす"
  },
  {
    "id": "arrows",
    "title": "しょーでん矢印ぶっかー",
    "description": "黒いグネグネ矢印を外へ逃がし、中央の金色のボスも消す矢印パズル。タッチ・キーボード・コントローラー対応。",
    "file": "games/しょーでん矢印ぶっかー.html",
    "icon": "icons/しょーでん矢印ぶっかーアイコン.png",
    "keywords": "矢印 やじるし ぶっかー パズル puzzle"
  },
  {
    "id": "othello",
    "title": "しょーでんのオセロ",
    "description": "4段階のAI対戦と、同じデバイスで二人対戦が楽しめるオセロゲーム。スマホ・キーボード・コントローラー対応。",
    "file": "games/しょーでんのオセロ.html",
    "icon": "icons/しょーでんのオセロアイコン.png",
    "keywords": "オセロ おせろ リバーシ ボードゲーム AI 対戦 二人 reversi othello"
  }
]);
const key='shooden-games-library-v1:'+location.pathname.replace(/[^/]*\.html?$/i,'').replace(/\/$/,'');
const normalize=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>catalog.some(g=>g.id===id)))]:[];
function read(){
 try{return {ids:normalize(JSON.parse(localStorage.getItem(key)||'[]')),ok:true};}
 catch{return {ids:[],ok:false};}
}
function change(action,id){
 const state=read();
 if(!state.ok)return state;
 let ids=state.ids;
 if(action==='install'&&catalog.some(g=>g.id===id))ids=normalize([...ids,id]);
 else if(action==='remove')ids=ids.filter(x=>x!==id);
 else if(action==='reset')ids=[];
 try{
  localStorage.setItem(key,JSON.stringify(ids));
  if(action==='reset'){
   // Only clear known project data; never clear unrelated websites' data.
   for(const k of ['shoden-high','shucream-menu-top'])localStorage.removeItem(k);
   try{sessionStorage.removeItem('shooden-selected')}catch{}
  }
  return {ids,ok:true};
 }catch{return {...state,ok:false};}
}
window.ShoodenLibrary={catalog,key,read,change};
})();
