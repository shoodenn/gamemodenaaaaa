/* Menu layout remains 16:9. Mobile games use their own responsive native touch UI. */
(function(g){
'use strict';
function layout(fullWidth,fullHeight,safe,showTouch,portrait){
 const width=Math.max(1,fullWidth-safe.left-safe.right),height=Math.max(1,fullHeight-safe.top-safe.bottom);
 const bottom=showTouch&&(typeof portrait==="boolean"?portrait:fullHeight>fullWidth),gap=showTouch?Math.min(8,Math.max(0,Math.floor(Math.min(width,height)*.05))):0;
 // Original home touch panel dimensions.
 const desiredWidth=Math.max(1,Math.min(220,Math.floor(width*.46),Math.max(156,Math.round(width*.24))));
 const desiredHeight=Math.max(1,Math.min(Math.floor(height*.48),Math.max(164,Math.min(212,Math.round(width*.45)+24))));
 const panelWidth=showTouch?(bottom?width:Math.max(1,Math.min(desiredWidth,width-gap-1))):0;
 const panelHeight=showTouch?(bottom?Math.max(1,Math.min(desiredHeight,height-gap-1)):height):0;
 const gameWidth=Math.max(1,width-(showTouch&&!bottom?panelWidth+gap:0)),gameHeight=Math.max(1,height-(bottom?panelHeight+gap:0));
 const scale=Math.min(gameWidth/1280,gameHeight/720);
 return {scale,x:safe.left+(gameWidth-1280*scale)/2,y:safe.top+(gameHeight-720*scale)/2,screenW:1280*scale,screenH:720*scale,
  area:{x:safe.left,y:safe.top,width:gameWidth,height:gameHeight},
  panel:{visible:showTouch,bottom,width:panelWidth,height:panelHeight,x:safe.left+(bottom?0:gameWidth+gap),y:safe.top+(bottom?gameHeight+gap:0)}};
}
function screen(w,h,safe,{kind,physical,mobile,portrait}){
 const menu=kind==='home'||kind==='store'||kind==='settings',showTouch=menu&&mobile&&!physical;
 const g=layout(w,h,safe,showTouch,portrait);
 // Home, store and settings always use the identical 16:9 plane. Only actual
 // games in native touch mode retain their game-specific touch layout.
 const native=!menu&&mobile&&!physical;
 return {...g,native,frameWidth:native?g.area.width:1280,frameHeight:native?g.area.height:720,
  frameX:native?g.area.x:g.x,frameY:native?g.area.y:g.y,frameScale:native?1:g.scale};
}
g.ShoodenConsole={layout,screen};
})(window);
