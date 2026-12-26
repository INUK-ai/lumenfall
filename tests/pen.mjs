// A renderer that only writes down the rects it is given, in px of the picture, and holds each to whole px (v5.2). The drawing
// code is given it through the same lens as in the game: what it lays out in units of the room comes out here in px.
import assert from 'node:assert/strict';
import { S, lens } from '../grow.js';
export { S };
export function pen(){
  const rects=[],marks=[],none=()=>{},whole=a=>{for(const v of a)assert.ok(Number.isInteger(v),`off the grid: ${a}`);};
  const raw={batch:{style:none,rect(x,y,w,h,c){whole([x,y,w,h]);if(w>0&&h>0)rects.push([x,y,w,h,c]);}},
    fx:{style:none,rect(...a){whole(a.slice(0,4));marks.push(a);},star:none,ring:none,ellipse:none,line:none,band:none,circle:none},addLight:none,camera:{x:0,y:0},time:0};
  return Object.assign(Object.create(lens(raw)),{rects,marks});
}
