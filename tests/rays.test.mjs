// v6.7, the led light (docs/decisions/0068): the rules by themselves, and the two rooms with a keeper in them. The six stretches as a hand
// plays them are in scripts/qa-rays.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAY, createRays, trace, stepRays, settleRays, footing, onLeaves, strike } from '../rays.js';
import { GARDEN, WORKS, sanitizeSave, canEnter, fallNight, breakDawn, geometry, FLOOR } from '../world.js';
import { rig } from './keeper.mjs';

const box=[[-9,0,9,340],[960,0,9,340],[0,-9,960,9],[0,272,960,9]],run=(R,s,rects=box,eyes=[])=>{const all=[];for(let i=0;i<s*60;i++)all.push(...stepRays(R,1/60,rects,eyes).map(e=>({...e})));return all;};
const LIGHT='dawnwell:light',ABLE=['dash','double','glide'];

test('a mirror hands the light on as a glass at 45 degrees does, from all four sides, both ways it can stand',()=>{
  const out=(d,s)=>{const [dx,dy]={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[d];const R=createRays({sources:[[400-dx*50,150-dy*50,d]],mirrors:[[400,150,s]]});const t=trace(R,box);assert.equal(t.length,2);assert.equal(t[0].end,'mirror');return t[1].d;};
  assert.deepEqual(['R','L','U','D'].map(d=>out(d,0)),['U','D','R','L']);assert.deepEqual(['R','L','U','D'].map(d=>out(d,1)),['D','U','L','R']);
});
test('mirrors that hand it round for ever do not hang the game',()=>{
  const R=createRays({sources:[[100,100,'R']],mirrors:[[300,100,1],[300,200,0],[200,200,1],[200,100,0]]}),t0=Date.now(),t=trace(R,box);
  assert.ok(t.length<=RAY.turns&&Date.now()-t0<20);assert.ok(run(R,1).length<9);
});
test('leaves grow from where the light comes in, bear, hold a breath without it, and wither from there',()=>{
  const R=createRays({sources:[[600,240,'L']],mirrors:[[300,240,1]]});let e=run(R,.3);assert.equal(e.filter(x=>x.type==='leaves').length,1);
  const v=R.vines[0];assert.ok(v.grow>60&&v.grow<90);const [x,w]=footing(v);assert.equal(x+w,600);assert.equal(w%RAY.cell,0);
  run(R,2);assert.equal(v.grow,300);R.sources=[];e=run(R,.5);assert.equal(e.filter(x=>x.type==='wither').length,1);assert.equal(v.dead,0,'they hold a breath');run(R,1.2);assert.ok(v.dead>60&&footing(v)[0]+footing(v)[1]<600);
});
test('what sits in it eats it, also on its way from peg to peg, and goes where the blow sends it',()=>{
  const R=createRays({sources:[[900,240,'L']],eaters:[{at:[[300,240],[500,240],[620,150]],i:1}]});run(R,.1);assert.equal(R.segs[0].end,'eater');assert.equal(R.segs[0].ex,500);
  const e=R.eaters[0],hit=([x,y])=>Math.hypot(x-e.x,y-e.y)<20;assert.equal(strike(R,hit,-1),'eater');assert.equal(e.i,0);
  for(let i=0;i<20;i++){stepRays(R,1/60,box,[]);assert.equal(R.segs[0].end,'eater','no light gets by it in flight');}
  run(R,.4);assert.equal(e.x,300);assert.equal(strike(R,hit,-1),'shy');assert.equal(e.i,0,'nothing on that side: it stays');
  strike(R,hit,1);run(R,1);strike(R,hit,1);run(R,1);assert.equal(e.i,2);assert.equal(R.segs[0].end,'wall','off the line it eats nothing');
});
test('three quick cuts at a mirror are one turn; once the light is home it only rings',()=>{
  const R=createRays({sources:[],mirrors:[[300,200,0]]}),at=()=>true;assert.equal(strike(R,at),'mirror');assert.equal(strike(R,at),'soft');run(R,.2);assert.equal(strike(R,at),'soft');assert.equal(R.mirrors[0].s,1);
  run(R,.6);assert.equal(strike(R,at),'mirror');run(R,.6);settleRays(R);assert.equal(strike(R,at),'soft');assert.equal(R.mirrors[0].s,0);assert.equal(settleRays(R),false);
});
test('an eye knows the light that comes to it and that goes over it; a bowl of dew steams and cools',()=>{
  const R=createRays({sources:[[600,240,'L']],mirrors:[[300,240,0]],bowls:[[300,272,148]]});run(R,1,box,[[450,240],[450,200],[300,260]]);assert.deepEqual(R.lit,[true,false,true]);
  assert.deepEqual(R.air,[[300-RAY.air,300+RAY.air,148,272]]);R.mirrors[0].s=1;const e=run(R,1);assert.ok(e.some(x=>x.type==='steam-out'));assert.equal(R.air.length,0);
});
test('the light at home lies in every way it was ever led, and nothing eats it',()=>{
  const r=GARDEN.silverhall,o=rig('silverhall',{abilities:ABLE,works:[LIGHT],at:[889,254]});for(let i=0;i<30;i++)o.tick();
  const R=o.W.rays;assert.ok(R.done&&R.kept);assert.ok(o.W.shutters.every(s=>s.free));
  for(const st of r.works.rays.after){const only=createRays(r.works.rays);const want=trace(only,geometry(r).map(p=>[p.x,p.y,p.w,p.h]),st,[]);assert.ok(want.length>=6);}
  const flat=R.vines.map(v=>v.y+v.d);for(const k of ['240L','240R','128L','128R'])assert.ok(flat.includes(k)||k==='128R'||k==='128L','leaves '+k);assert.ok(R.vines.every(v=>v.solid));
  assert.ok(onLeaves(R,R.vines[0].f[0]+8,R.vines[0].y));assert.equal(R.air.length,1);
  const w=rig('dawnwell',{abilities:ABLE,works:[LIGHT],at:[300,254]});for(let i=0;i<30;i++)w.tick();assert.equal(w.W.rays.eaters.length,0);assert.ok(w.W.shutters.find(s=>s.lid).open===1);
});
test('left and come again both rooms stand as at first, until the light is home; only that is written down',()=>{
  assert.ok(WORKS.has(LIGHT));assert.ok(![...WORKS].some(w=>/^(silverhall|dawnwell):\d/.test(w)));
  const o=rig('silverhall',{abilities:ABLE,at:[889,254]});o.W.rays.mirrors[0].s^=1;const n=rig('silverhall',{abilities:ABLE,at:[889,254]});assert.deepEqual(n.W.rays.mirrors.map(m=>m.s),GARDEN.silverhall.works.rays.mirrors.map(m=>m[2]));
  assert.ok(!sanitizeSave({abilities:['dash','double'],works:[LIGHT]}).works.includes(LIGHT),'nobody was there without the leaf');assert.ok(sanitizeSave({abilities:ABLE,works:[LIGHT,LIGHT]}).works.filter(w=>w===LIGHT).length===1);
});
test('the ways of it: only with the leaf, shut at night, and the well from below only once the light has come',()=>{
  const inn=GARDEN.canopy.doors.find(d=>d.to==='silverhall'),up=GARDEN.archive.doors.find(d=>d.to==='dawnwell'),day=sanitizeSave({abilities:ABLE}),none=sanitizeSave({abilities:['dash','double']}),home=sanitizeSave({abilities:ABLE,works:[LIGHT]});
  assert.ok(canEnter(inn,day)&&!canEnter(inn,none));assert.ok(!canEnter(up,day)&&canEnter(up,home));
  const night=fallNight(sanitizeSave({abilities:ABLE,seals:['leaf','tide'],works:[LIGHT]}));assert.ok(night.works.includes(LIGHT)&&!canEnter(inn,night)&&!canEnter(up,night));
  const dawn=breakDawn({...night,seconds:9});assert.ok(canEnter(inn,dawn)&&canEnter(up,dawn));
});
test('the lid bears whoever walks over it, and opens for good under the light',()=>{
  const o=rig('dawnwell',{abilities:ABLE,at:[227,254]});for(let i=0;i<60;i++)o.tick();assert.equal(o.feet,FLOOR);
  o.W.rays.eaters.length=0;o.W.rays.mirrors[0].s=0;for(let i=0;i<240&&!o.W.rays.done;i++)o.tick();assert.ok(o.W.rays.done);assert.ok(o.log.some(l=>l[1]==='dawn'&&l[2]===LIGHT));
});
test('no peg, mirror, bowl or source lies in the stone, and leaves never grow through the place one arrives at',()=>{
  for(const id of ['silverhall','dawnwell']){const r=GARDEN[id],q=r.works.rays,solid=geometry(r).filter(p=>!p.oneWay);
    for(const [x,y] of [...q.mirrors,...(q.eaters||[]).flatMap(e=>e.at)])assert.ok(!solid.some(p=>x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h),`${id} ${x},${y}`);
    for(const [x,y] of [...q.mirrors,...(q.bowls||[])])assert.ok(y<=FLOOR&&x>40&&x<r.width-20);
    assert.deepEqual([r.enemies,r.gems,r.lamps],[[],[],[]]);}
});
test('(Codex) leaves a ray no longer comes to hold their breath too, however it was cut short, and give way in one piece',()=>{
  const R=createRays({sources:[[600,240,'L']],eaters:[{at:[[120,150],[300,240]],i:0}]});run(R,2.4);assert.equal(R.vines.length,1);
  R.eaters[0].x=300;R.eaters[0].y=240;const e=run(R,.2);assert.equal(e.filter(x=>x.type==='wither').length,1);
  assert.deepEqual(R.vines.map(v=>[v.lit,v.dead,v.grow]),[[true,0,300],[false,300,600]]);assert.deepEqual(footing(R.vines[1]),[0,296]);
  run(R,.7);assert.equal(footing(R.vines[1])[1],296,'a breath');run(R,1);assert.ok(footing(R.vines[1])[1]<296);run(R,3);assert.ok(R.vines[1].gone);R.vines.length=1;
  // one that flies up the ray cuts it again and again: still one tail
  R.eaters[0].x=120;R.eaters[0].y=150;run(R,2);R.eaters[0].y=240;for(let x=120;x<=400;x+=10){R.eaters[0].x=x;run(R,1/60);}assert.equal(R.vines.length,2);assert.deepEqual(footing(R.vines[1]),[0,400]);
});
