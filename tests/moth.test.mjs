// What is seen of the two bosses keeps to what the rules say of them (v4.4, docs/decisions/0034).
import test from 'node:test';import assert from 'node:assert/strict';
import { RAMPS, drawIan } from '../art.js';
import { drawBellFight } from '../bell-art.js';
import { createBell } from '../bell.js';
import { BODY } from '../duel.js';
import { FLOOR } from '../world.js';

function pen(){
  const rects=[],none=()=>{},take=(x,y,w,h,c)=>{for(const v of [x,y,w,h])assert.ok(Number.isInteger(v),`off the grid: ${[x,y,w,h]}`);if(w>0&&h>0)rects.push([x,y,w,h,c]);};
  return {rects,batch:{style:none,rect:take},fx:{style:none,rect:none,star:none,ring:none,ellipse:none},addLight:none,camera:{x:0,y:0}};
}
const box=R=>[Math.min(...R.map(q=>q[0])),Math.min(...R.map(q=>q[1])),Math.max(...R.map(q=>q[0]+q[2])),Math.max(...R.map(q=>q[1]+q[3]))];
const him=(more={})=>({x:300,y:150,layer:0,leg:'rest',phase:'fight',move:'m1',face:1,flash:0,timer:.3,R:{fold:.5,m2:[.4,.4]},...more});
/** Draw him n ticks; the box of what is seen in each. */
function hold(d,t0,n,each=()=>{}){const out=[];for(let k=0;k<n;k++){each(k);const r=pen();drawIan(r,d,t0+k/60,{});out.push(box(r.rects));}return out;}
const wide=b=>b[2]-b[0];

test('shut he is narrow in every layer and open he is wide',()=>{
  for(let layer=0;layer<3;layer++)for(const face of [1,-1]){
    const open=Math.max(...hold(him({layer,face}),1,60).map(wide)),shut=Math.max(...hold(him({layer,face,leg:'fold'}),1,30).slice(12).map(wide));
    assert.ok(shut<=22,`layer ${layer}: shut ${shut}`);assert.ok(open-shut>=8,`layer ${layer}: open ${open}, shut ${shut}`);
  }
});
test('what comes first of him in a charge is inside what his touch covers',()=>{
  for(let layer=0;layer<3;layer++)for(const face of [1,-1]){
    const d=him({layer,face,leg:'charge'});let most=0;
    for(let k=0;k<30;k++){d.x+=face*4;const r=pen();drawIan(r,d,1+k/60,{});const b=box(r.rects);if(k>12)most=Math.max(most,face>0?b[2]-d.x:d.x-b[0]);}
    assert.ok(most<=BODY.x+2&&most>=6,`layer ${layer}, ${face}: ${most} px ahead of his middle`);
  }
});
test('near the floor he lies along it and is never in it',()=>{
  for(let layer=0;layer<3;layer++)for(const leg of ['rest','fold','charge'])for(let y=230;y<=266;y+=4){
    const low=Math.max(...hold(him({layer,leg,y}),1,40).slice(14).map(b=>b[3]));assert.ok(low<=FLOOR+4,`layer ${layer} ${leg} at ${y}: ${low-FLOOR} px in the floor`);
  }
});
test('he shuts, opens and turns about by way of what is between',()=>{
  for(let layer=0;layer<3;layer++){
    const d=him({layer});let last=null,most=0;
    for(let k=0;k<240;k++){
      d.leg=k%80<30?'rest':k%80<60?'fold':'charge';if(k===120)d.face=-1;
      const r=pen();drawIan(r,d,3+k/60,{});const w=wide(box(r.rects));if(last!==null)most=Math.max(most,Math.abs(w-last));last=w;
    }
    assert.ok(most<=12,`layer ${layer}: ${most} px in one tick`);
  }
});
test('the bell is laid in blocks of two px at every angle, its last block on the ground',()=>{
  for(const deg of [0,22.5,45,82.5,180])for(const mode of ['stuck','open','turn']){
    const d=createBell({seed:2});Object.assign(d,{mode,timer:2,dir:deg<90?1:-1,t:5});const r=pen();drawBellFight(r,d,5,{});
    const B=r.rects.filter(q=>RAMPS.TOLL.includes(q[4])),X=B[0][0]&1;
    assert.ok(B.length>40);for(const q of B){assert.equal(q[2]%2,0,'even runs');assert.equal(q[0]&1,X,'one grid');}
  }
});
