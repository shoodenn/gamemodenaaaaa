/* Convert browser device layouts to SHOODENN's position-based PS-style layout.
   Standard full-size gamepads must never be swapped by brand name.
   Unknown raw layouts remain untouched instead of guessing at button indices. */
(function(g){
'use strict';
const chromium=()=>/Chrom(?:e|ium)\/|Edg\//i.test(g.navigator?.userAgent||'')&&!/CriOS|EdgiOS/i.test(g.navigator?.userAgent||'');
const number=v=>Number.isFinite(Number(v))?Math.max(-1,Math.min(1,Number(v))):0;
function button(b){const value=Math.max(0,number(typeof b==='object'?b?.value:b));return {pressed:typeof b?.pressed==='boolean'?b.pressed:value>.5,touched:typeof b?.touched==='boolean'?b.touched:value>0,value};}
const neutral=()=>button(0);
function state(p,buttons,axes,id=p.id){return {id,index:p.index,mapping:'standard',connected:p.connected!==false,physical:p.physical!==false,timestamp:p.timestamp,buttons,axes};}
function kind(p){
 const id=String(p?.id||'').toLowerCase();
 const pid=v=>new RegExp('(?:vendor[: ]+057e.*product[: ]+'+v+'|057e[-: ]+'+v+')','i').test(id);
 if(/joy[- ]?con.*(?:\(l\)|\bleft\b|[- ]l\b)/i.test(id)||pid('2006'))return 'left';
 if(/joy[- ]?con.*(?:\(r\)|\bright\b|[- ]r\b)/i.test(id)||pid('2007'))return 'right';
 if(/joy[- ]?con|nintendo|switch|horipad|hori|057e/i.test(id))return 'switch';
 return '';
}
function horipad(p){
 const id=String(p.id||'');
 // HORIPAD 0f0d:00c1 DirectInput layout (only when the raw layout matches).
 if(p.mapping==='standard'||!/0f0d.*00c1/i.test(id)||p.axes?.length<10||p.buttons?.length<14)return p;
 const b=Array.from({length:17},(_,i)=>button(p.buttons[i]));
 [b[0],b[1],b[2]]=[button(p.buttons[1]),button(p.buttons[2]),button(p.buttons[0])];
 b[16]=button(p.buttons[12]);
 const hat=Number(p.axes[9]),n=Math.round((hat+1)*3.5),valid=Number.isFinite(hat)&&n>=0&&n<=7&&Math.abs(hat-(n*2/7-1))<.08;
 for(const [i,positions] of [[12,[7,0,1]],[13,[3,4,5]],[14,[5,6,7]],[15,[1,2,3]]])b[i]=button(valid&&positions.includes(n)?1:0);
 return state(p,b,[0,1,2,5].map(i=>number(p.axes[i])));
}
function isHorizontalJoy(p,side){return chromium()&&kind(p)===side&&p.mapping==='standard'&&p.axes?.length===2&&p.buttons?.length>=17;}
function rightVertical(p){
 // Chromium exposes a single horizontal right Joy-Con with rotated positions.
 // Restore the printed A/B/X/Y labels and upright stick for SHOODENN.
 const b=Array.from({length:17},neutral);
 for(const [dst,src] of [[0,2],[1,0],[2,3],[3,1],[5,8],[7,7],[9,9],[10,10],[16,16]])b[dst]=button(p.buttons[src]);
 // SL/SR are useful substitutes for the missing left shoulder in one-hand play.
 b[4]=button(p.buttons[4]);b[6]=button(p.buttons[5]);
 return state(p,b,[number(p.axes[1]),-number(p.axes[0]),0,0]);
}
function pair(l,r){
 const b=Array.from({length:17},neutral);
 for(const [dst,src] of [[4,8],[6,6],[8,9],[10,10],[12,2],[13,1],[14,0],[15,3]])b[dst]=button(l.buttons[src]);
 for(const [dst,src] of [[0,2],[1,0],[2,3],[3,1],[5,8],[7,7],[9,9],[11,10],[16,16]])b[dst]=button(r.buttons[src]);
 const result=state(l,b,[-number(l.axes[1]),number(l.axes[0]),number(r.axes[1]),-number(r.axes[0])],'Nintendo Joy-Con (L/R) - SHOODENN');
 result.timestamp=Math.max(Number(l.timestamp)||0,Number(r.timestamp)||0);return result;
}
function normalizeList(list){
 const pads=Array.from(list||[]).filter(p=>p&&p.connected!==false);
 const left=pads.filter(p=>isHorizontalJoy(p,'left')),right=pads.filter(p=>isHorizontalJoy(p,'right'));
 // Browser-provided composite pads already have four axes: leave them alone.
 // Only combine unambiguous separate Chromium Joy-Con halves.
 if(left.length===1&&right.length===1){
  const l=left[0],r=right[0],first=pads.indexOf(l)<pads.indexOf(r)?l:r,out=pair(l,r);
  return pads.flatMap(p=>p===first?[out]:p===l||p===r?[]:[horipad(p)]);
 }
 return pads.map(p=>isHorizontalJoy(p,'right')?rightVertical(p):horipad(p));
}
g.ShoodenPadMapping={normalizeList,kind};
})(window);
