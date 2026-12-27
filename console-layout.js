/* Shared pure geometry: every console screen uses the same logical 16:9 surface. */
(function(g){
'use strict';
function layout(fullWidth,fullHeight,safe,showTouch){
 const width=Math.max(1,fullWidth-safe.left-safe.right),height=Math.max(1,fullHeight-safe.top-safe.bottom);
 const bottom=showTouch&&fullHeight>fullWidth,gap=showTouch?Math.min(8,Math.max(0,Math.floor(Math.min(width,height)*.05))):0;
 const desiredWidth=Math.max(138,Math.min(320,Math.floor(width*.39)));
 const desiredHeight=Math.max(130,Math.min(Math.floor(height*.52),Math.max(220,Math.min(300,Math.round(width*.65)))));
 const panelWidth=showTouch?(bottom?width:Math.max(1,Math.min(desiredWidth,width-gap-1))):0;
 const panelHeight=showTouch?(bottom?Math.max(1,Math.min(desiredHeight,height-gap-1)):height):0;
 const gameWidth=Math.max(1,width-(showTouch&&!bottom?panelWidth+gap:0)),gameHeight=Math.max(1,height-(bottom?panelHeight+gap:0));
 const scale=Math.min(gameWidth/1280,gameHeight/720);
 return {scale,x:safe.left+(gameWidth-1280*scale)/2,y:safe.top+(gameHeight-720*scale)/2,screenW:1280*scale,screenH:720*scale,
  panel:{visible:showTouch,bottom,width:panelWidth,height:panelHeight,x:safe.left+(bottom?0:gameWidth+gap),y:safe.top+(bottom?gameHeight+gap:0)}};
}
g.ShoodenConsole={layout};
})(window);
