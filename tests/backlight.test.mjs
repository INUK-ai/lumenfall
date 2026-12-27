// v5.10 (docs/decisions/0054): the light behind the play plane. What it looks like is judged by eye; here is what must hold of it.
import test from 'node:test';import assert from 'node:assert/strict';
import { WORLD } from '../world.js';import { PLANS, planOf, layLight, onPlane } from '../backlight.js';
import { AIRS, environment } from '../art.js';import { KEEPER_INK } from '../keeper-art.js';
import { getPalette, hexToOklab } from '../engine/gfx/palette.js';
const paper=(w,h)=>({w,h,albedo:new Uint8ClampedArray(w*h*4).fill(9)});
test('every room has a story of its light, in an air that has a palette, and its marks lie in the room',()=>{
  for(const [id,r] of Object.entries(WORLD)){
    const p=planOf(r);assert.ok(p,id);assert.ok(AIRS.includes('garden-'+p.air),id);assert.equal(environment(r).palette,'garden-'+p.air);
    assert.ok(p.marks.some(m=>m.pool&&m.pool[4]>0&&m.on[0]>0),id+' has a pale distance');
    if(!r.way)for(const m of p.marks){const x=m.pool?m.pool[0]:m.beam?m.beam[0]:0;assert.ok(x>=0&&x<=r.width,id+' '+x);}
  }
  const at=Object.entries(PLANS).map(([k,p])=>p.air+p.marks.filter(m=>m.pool&&m.on[0]===1).map(m=>m.pool.slice(0,2)).join());assert.equal(new Set(at).size,at.length,'no two rooms have it in the same place');
});
test('it is the same every time, whole blocks of two px, and between shade and light nothing is left over',()=>{
  const A=paper(1281,427),B=paper(1281,427);layLight(A,.72,2,PLANS.garden.marks,23);layLight(B,.72,2,PLANS.garden.marks,23);assert.deepEqual(A.albedo,B.albedo);
  const steps=new Set();let lit=0,dim=0;for(let y=0;y<426;y+=2)for(let x=0;x<1280;x+=2){const i=(y*1281+x)*4+3,b=A.albedo[i];steps.add(b);if(b>127)lit++;else if(b)dim++;assert.ok(b===A.albedo[i+4]&&b===A.albedo[i+1281*4]);assert.equal(A.albedo[i-1],9);}
  assert.ok(steps.size<=17&&lit>1000&&dim>1000,[steps.size,lit,dim].join());
});
test('a mark stands where it is seen when the keeper is at it, on every plane',()=>{
  for(const p of [.18,.42,.72])assert.equal(onPlane(240,p),240);assert.equal(onPlane(740,.42),240+500*.42);
});
test('every air keeps the keeper\'s own colours and is no larger than a palette may be',()=>{
  for(const n of AIRS){const P=getPalette(n);assert.ok(P.length<=256,n+' '+P.length);const G=getPalette('garden').map(hexToOklab),L=P.map(hexToOklab);
    for(const c of KEEPER_INK){const o=hexToOklab(c),d=q=>Math.min(...q.map(v=>Math.hypot(v[0]-o[0],v[1]-o[1],v[2]-o[2])));assert.ok(d(L)<=d(G)+.013,n+' '+c.toString(16));}}
});
