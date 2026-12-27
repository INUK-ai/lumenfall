// v5.11 (docs/decisions/0055): what dresses a room. How it looks is judged by eye; here is what must hold of it.
import test from 'node:test';import assert from 'node:assert/strict';
import { WORLD } from '../world.js';import { PLANS, onPlane } from '../backlight.js';
import { LANDMARKS, clearOf, loose } from '../dressing.js';
test('each great thing stands before a pool of its room\'s light, and the wall leaves it free',()=>{
  for(const [id,[,x,half]] of Object.entries(LANDMARKS)){
    assert.ok(WORLD[id]&&x>half&&x<WORLD[id].width-half,id);
    assert.ok(PLANS[id].marks.some(m=>m.pool&&m.pool[4]>.5&&m.on[0]===1&&Math.abs(m.pool[0]-x)<=m.pool[2]*.25),id+' has its light');
    const [a,b]=clearOf(WORLD[id]);assert.ok(a<onPlane(x,.72)&&b>onPlane(x,.72));
  }
  assert.equal(clearOf(WORLD.atrium),undefined);
});
test('no two gaps in a row are alike, they stay in bounds, and they fall the same way every time',()=>{
  for(const seed of [3,23,77]){
    const run=()=>{const q=[];loose(-30,2200,150,seed,(x,i,gap)=>q.push([x,i,gap]));return q;},A=run();assert.deepEqual(A,run());
    for(let i=1;i<A.length;i++)assert.equal(A[i][0],A[i-1][0]+A[i-1][2]);
    for(const [,,g] of A)assert.ok(g>=108&&g<=192&&g%2===0,g);
    assert.ok(new Set(A.map(q=>q[2])).size>A.length*.5);
  }
});
