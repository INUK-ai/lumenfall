// The small scenes of the gifts, the bough they hang on and the ring under a thumb (v6.10, docs/decisions/0072).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PIECE, hasPiece, lengthOf, stillOf, pressed, piece } from '../piece-art.js';
import { hangs, ROW, bough, SPRIG, sprig, RING_PX, ring } from '../bough-art.js';
import { SKILL, SKILL_SAY } from '../signs.js';
const paint=(f,w,h,loose=false)=>{const px=new Map();f((x,y,a,b,c,o=1)=>{assert.ok([x,y,a,b].every(Number.isInteger),`whole px: ${x},${y} ${a}x${b}`);for(let j=0;j<b;j++)for(let i=0;i<a;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h){assert.ok(loose,`(${X},${Y}) lies in ${w}x${h}`);continue;}px.set(Y*w+X,o<1?`${c}~${o}`:c);}});return px;};
const at=(id,t)=>paint(p=>piece(p,id,t),PIECE.w,PIECE.h,true);
test('every gift has a scene, a key in it and a line, and nothing else has one',()=>{
  for(const id of Object.keys(SKILL)){assert.ok(hasPiece(id),id);assert.ok(SKILL_SAY[id],id);const T=lengthOf(id);assert.ok(T>1&&T<=6,`${id}: ${T} s`);
    let on=0,off=0;for(let t=0;t<T;t+=.05)pressed(id,t)?on++:off++;assert.ok(on&&off,`${id}: its key goes down and comes up`);assert.ok(stillOf(id)>=0&&stillOf(id)<T,id);}
  assert.ok(!hasPiece('leaf')&&!hasPiece('tide'));
});
test('a scene is the same at the same moment, moves, and begins again where it began',()=>{
  for(const id of Object.keys(SKILL)){const T=lengthOf(id);assert.deepEqual([...at(id,.4)],[...at(id,.4)],id);{const a=at(id,.13),b=at(id,.13+T);let off=0;for(const [k,v] of a)if(b.get(k)!==v)off++;assert.ok(off<a.size*.03,`${id}: ${off} of ${a.size} px`);}
    assert.ok(new Set([0,.2,.4,.6,.8].map(k=>JSON.stringify([...at(id,k*T)]))).size>=4,`${id} moves`);assert.ok(at(id,stillOf(id)).size>300,id);}
});
test('whatever hangs on the bough has its own place, inside it, and rows as deep as they are drawn',()=>{
  for(const w of [170,260,344,440])for(let n=0;n<=11;n++){const H=hangs(n,w);assert.equal(H.at.length,n);
    for(const [i,a] of H.at.entries()){assert.ok(a.x>=19&&a.x<=w-19&&a.y>=0&&a.y<H.h,`${i} of ${n} at ${w}: ${JSON.stringify(a)}`);
      for(const b of H.at.slice(i+1))if(a.row===b.row)assert.ok(Math.abs(a.x-b.x)>=36,`${n} at ${w}: ${a.x} and ${b.x}`);}
    if(n)assert.ok(H.h>=ROW*(H.at.at(-1).row+1),`${n} at ${w}`);}
});
test('the bough, the sprigs and the ring keep to whole px and to their boxes',()=>{
  const things=hangs(6,344).at.map(a=>({...a,w:16,h:16,runs:[0,0,16,0xffe6ad,0,4,8,8,0xeb9d5d,0]}));assert.ok(paint(p=>bough(p,344,1,things,2,1,.5),344,hangs(6,344).h+22,true).size>200);
  for(const under of [false,true])assert.ok(paint(p=>sprig(p,under),SPRIG.w,SPRIG.h).size>60);
  assert.ok(paint(p=>ring(p,0x8eaa8a,1,.3),RING_PX,RING_PX).size>RING_PX*RING_PX*.7);
});
