/* Shared game catalog and persistent, project-scoped library. */
(function(){
'use strict';
const catalog=(/* AUTO_CATALOG_START */
[
  {
    "id": "super-brothers",
    "title": "NEWスーパーしょーでんブラザーズ",
    "description": "しょーでんが3段階の銃と2秒バリアで敵を倒す横スクロールアクション。全5ステージ、スマホ・コントローラー対応。",
    "file": "Games/NEW%E3%82%B9%E3%83%BC%E3%83%91%E3%83%BC%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA/NEW%E3%82%B9%E3%83%BC%E3%83%91%E3%83%BC%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA.html",
    "icon": "Games/NEW%E3%82%B9%E3%83%BC%E3%83%91%E3%83%BC%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA/NEW%E3%82%B9%E3%83%BC%E3%83%91%E3%83%BC%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA%E3%82%A2%E3%82%A4%E3%82%B3%E3%83%B3.png",
    "iconThumb": "Shared/store-icons/2ec1c7c85f1cdec8a07fe43970cbc4d9.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "スーパー しょーでん アクション 射撃 横スクロール action shooting super",
    "categories": [
      "アクション・シューティング"
    ],
    "controllerRecommended": true,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "shucream",
    "title": "シュークリームゲーム",
    "description": "敵をよけて倒して高得点を狙う シューティングゲームです",
    "file": "Games/%E3%82%B7%E3%83%A5%E3%83%BC%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0%E3%82%B2%E3%83%BC%E3%83%A0/%E3%82%B7%E3%83%A5%E3%83%BC%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0%E3%82%B2%E3%83%BC%E3%83%A0.html",
    "icon": "Games/%E3%82%B7%E3%83%A5%E3%83%BC%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0%E3%82%B2%E3%83%BC%E3%83%A0/%E3%82%B7%E3%83%A5%E3%83%BC%E3%82%AF%E3%83%AA%E3%83%BC%E3%83%A0%E3%82%B2%E3%83%BC%E3%83%A0%E3%82%A2%E3%82%A4%E3%82%B3%E3%83%B3.png",
    "iconThumb": "Shared/store-icons/59b53c154b2dc0a1bd65b4a0e9681584.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "シューティング 射撃 しゃげき shooting",
    "categories": [
      "アクション・シューティング"
    ],
    "controllerRecommended": true,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "shogi",
    "title": "しょーでんの将棋",
    "description": "本将棋です　ルール説明とプレイヤー二人で対局ができます　AI対局も！",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E5%B0%86%E6%A3%8B/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E5%B0%86%E6%A3%8B.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E5%B0%86%E6%A3%8B/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E5%B0%86%E6%A3%8B%E3%82%A2%E3%82%A4%E3%82%B3%E3%83%B3.png",
    "iconThumb": "Shared/store-icons/45a1cf0d5dfaf68a8750e72ce4ec6c6f.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "将棋 ボード AI しょうぎ shogi",
    "categories": [
      "パズル・ボード・カードゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "nanpus",
    "title": "しょーでんなんぷす",
    "description": "9×9の数独パズル。初級・中級・上級、タッチ・キーボード・コントローラーで遊べます。",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AA%E3%82%93%E3%81%B7%E3%81%99/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AA%E3%82%93%E3%81%B7%E3%81%99.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AA%E3%82%93%E3%81%B7%E3%81%99/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AA%E3%82%93%E3%81%B7%E3%81%99%E3%82%A2%E3%82%A4%E3%82%B3%E3%83%B3.png",
    "iconThumb": "Shared/store-icons/0ca010a7accf7ef833956340dad6f2f7.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "数独 すうどく パズル sudoku ナンプレ なんぷす",
    "categories": [
      "パズル・ボード・カードゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "othello",
    "title": "しょーでんのオセロ",
    "description": "4段階のAI対戦と、同じデバイスで二人対戦が楽しめるオセロゲーム。スマホ・キーボード・コントローラー対応。",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E3%82%AA%E3%82%BB%E3%83%AD/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E3%82%AA%E3%82%BB%E3%83%AD.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E3%82%AA%E3%82%BB%E3%83%AD/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%AE%E3%82%AA%E3%82%BB%E3%83%AD%E3%82%A2%E3%82%A4%E3%82%B3%E3%83%B3.png",
    "iconThumb": "Shared/store-icons/d407471a41995daa656871389cf6f400.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "オセロ おせろ リバーシ ボードゲーム AI 対戦 二人 reversi othello",
    "categories": [
      "パズル・ボード・カードゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "game-d95e5e80cc828117573762db",
    "title": "NEON DODGE（ネオンドッジ）",
    "description": "迫りくるネオンカラーの障害物を避け続け、どれだけ長い時間生き残れるかを競うハイスピード・サバイバルゲームです。 PS5コントローラーの左スティック・十字キー（またはキーボードの矢印キー/WASD）で操作し、×ボタン（またはスペースキー）で即座にリスタートできます。",
    "file": "Games/NEON%20DODGE%EF%BC%88%E3%83%8D%E3%82%AA%E3%83%B3%E3%83%89%E3%83%83%E3%82%B8%EF%BC%89/gemini-code-1798617065811.html",
    "icon": "Games/NEON%20DODGE%EF%BC%88%E3%83%8D%E3%82%AA%E3%83%B3%E3%83%89%E3%83%83%E3%82%B8%EF%BC%89/icon.png",
    "iconThumb": "Shared/store-icons/80b1d780be0dca42050199461e5ea550.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "NEON DODGE（ネオンドッジ）",
    "categories": [
      "パズル・ボード・カードゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "game-2b41599850d302f7de779ebb",
    "title": "NEON DRIFT（Gemini無料版）",
    "description": "「何でもいいから作って」と丸投げされた、無料枠の一番しょぼいGeminiがアイデアからノリだけで適当に組んだシューティングゲーム（PS5コントローラー全操作対応）。",
    "file": "Games/NEON%20DRIFT%EF%BC%88Gemini%E7%84%A1%E6%96%99%E7%89%88%EF%BC%89/neon_drift.html",
    "icon": "Games/NEON%20DRIFT%EF%BC%88Gemini%E7%84%A1%E6%96%99%E7%89%88%EF%BC%89/icon.png",
    "iconThumb": "Shared/store-icons/82fd962662c97045f8e1963253641f67.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "NEON DRIFT（Gemini無料版）",
    "categories": [
      "アクション・シューティング",
      "AI生成されたゲーム"
    ],
    "controllerRecommended": true,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "game-3e3ceb39bd43c97b6a8f51df",
    "title": "NEWしょーでんブラザーズ",
    "description": "コピーしやすいようにもう一回送るね。ダッシュタックルでロボを止めて担ぎ、ワープゲートへ投げ入れて回収しよう。ステージごとに変わる5つのマップで、99ステージに挑戦できるロボ回収アクション。",
    "file": "Games/NEW%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA/NEW%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA.html",
    "icon": "Games/NEW%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA/icon.png",
    "iconThumb": "Shared/store-icons/b7c72d7fef0d62a8ecfda20a25b8831f.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "NEWしょーでんブラザーズ",
    "categories": [
      "アクション・シューティング"
    ],
    "controllerRecommended": true,
    "releasedAt": 1796050800000,
    "releaseDate": "2026年12月",
    "recommended": true
  },
  {
    "id": "game-3f8784961609ad5a0a7a5884",
    "title": "オーロラ回路",
    "description": "ChatGPTがユーザーから「何でもいいからゲームを作って」と指示され、ゼロから考案・開発した回路パズルゲーム。パネルを回転させ、すべての回路に電気を届けよう！",
    "file": "Games/%E3%82%AA%E3%83%BC%E3%83%AD%E3%83%A9%E5%9B%9E%E8%B7%AF/aurora-circuit.html",
    "icon": "Games/%E3%82%AA%E3%83%BC%E3%83%AD%E3%83%A9%E5%9B%9E%E8%B7%AF/icon.png",
    "iconThumb": "Shared/store-icons/c11ee90c7a56ecc822dea6423e5d04df.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "オーロラ回路",
    "categories": [
      "パズル・ボード・カードゲーム",
      "AI生成されたゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "game-8d0596e059eb071b35b1db12",
    "title": "しょーでんNESエミュレータ",
    "description": "ファミコン・NESのROMをブラウザ上で遊べる独自開発のエミュレータ。 PS5コントローラーやGame Genieによるチート機能にも対応！ ROMは自己吸い出し・完全自作・著作権フリーのものをご使用ください。",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93NES%E3%82%A8%E3%83%9F%E3%83%A5%E3%83%AC%E3%83%BC%E3%82%BF/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93NES%E3%82%A8%E3%83%9F%E3%83%A5%E3%83%AC%E3%83%BC%E3%82%BF.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93NES%E3%82%A8%E3%83%9F%E3%83%A5%E3%83%AC%E3%83%BC%E3%82%BF/icon.png",
    "iconThumb": "Shared/store-icons/10c77d35cc7258f48323736df3ba2b6a.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "しょーでんNESエミュレータ",
    "categories": [
      "その他のゲーム"
    ],
    "controllerRecommended": true,
    "releasedAt": 1798642800000,
    "releaseDate": "2026年12月31日",
    "recommended": true
  },
  {
    "id": "game-eec0940eec36a90791cdfb78",
    "title": "しょーでんすごろーゲーム",
    "description": "サイコロを振って街を巡り、土地を購入・発展させて大富豪を目指すすごろくゲーム！\\ 最大15人で対戦でき、家族や友達と白熱した資産争奪戦を楽しもう！",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%99%E3%81%94%E3%82%8D%E3%83%BC%E3%82%B2%E3%83%BC%E3%83%A0/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%99%E3%81%94%E3%82%8D%E3%83%BC%E3%82%B2%E3%83%BC%E3%83%A0.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%81%99%E3%81%94%E3%82%8D%E3%83%BC%E3%82%B2%E3%83%BC%E3%83%A0/icon.png",
    "iconThumb": "Shared/store-icons/a27c569d4ec43bec65c5419b219c85c7.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "しょーでんすごろーゲーム",
    "categories": [
      "パズル・ボード・カードゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "game-c20782932dd6a198285c0c1e",
    "title": "しょーでんデラックスカート",
    "description": "しょーでんやゆーでんたちと、全10コースを駆け抜ける爽快カートレース！\\ アイテムやドリフトを駆使して、最大4人の対戦を楽しもう！",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%87%E3%83%A9%E3%83%83%E3%82%AF%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%88/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%87%E3%83%A9%E3%83%83%E3%82%AF%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%88.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E3%83%87%E3%83%A9%E3%83%83%E3%82%AF%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%88/icon.png",
    "iconThumb": "Shared/store-icons/08a043e838d99fea364ddce3188fe9fe.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "しょーでんデラックスカート",
    "categories": [
      "レースゲーム"
    ],
    "controllerRecommended": true,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  },
  {
    "id": "game-745e79fd276df2f54923ce6d",
    "title": "しょーでん矢印ぶっかー",
    "description": "黒いグネグネ矢印を外へ逃がし、金色のボス矢印も消してクリア！矢印パズルゲーム。",
    "file": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E7%9F%A2%E5%8D%B0%E3%81%B6%E3%81%A3%E3%81%8B%E3%83%BC/game.html",
    "icon": "Games/%E3%81%97%E3%82%87%E3%83%BC%E3%81%A7%E3%82%93%E7%9F%A2%E5%8D%B0%E3%81%B6%E3%81%A3%E3%81%8B%E3%83%BC/sdk-icon.png",
    "iconThumb": "Shared/store-icons/074ee416ceedb7a033f9a59bc6e1a133.webp",
    "defaultThumbnail": "Shared/default-game-icon.webp",
    "keywords": "しょーでん矢印ぶっかー",
    "categories": [
      "パズル・ボード・カードゲーム"
    ],
    "controllerRecommended": false,
    "releasedAt": null,
    "releaseDate": "",
    "recommended": true
  }
]
/* AUTO_CATALOG_END */);
const key='shooden-games-library-v1:';
const normalize=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>catalog.some(g=>g.id===id)))]:[];
function read(){
 try{return {ids:normalize(JSON.parse(localStorage.getItem(key)||'[]')),ok:true};}
 catch{return {ids:[],ok:false};}
}
function change(action,id){
 const state=read();
 if(!state.ok)return state;
 let ids=state.ids;
 let unknown=[];try{const all=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(all))unknown=all.filter(x=>typeof x==='string'&&!catalog.some(g=>g.id===x));}catch{}
 if(action==='install'&&catalog.some(g=>g.id===id))ids=normalize([...ids,id]);
 else if(action==='remove')ids=ids.filter(x=>x!==id);
 else if(action==='reset'||action==='clearGames')ids=[];
 try{
  localStorage.setItem(key,JSON.stringify(['reset','clearGames'].includes(action)?ids:[...new Set([...ids,...unknown])]));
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
