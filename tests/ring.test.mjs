// v4.8, the clean ring (docs/decisions/0038): that every one of the three rooms has its answer, that no mess loses it, that
// nobody gets through by pressing everything or by a way round, and that no stone holds or hurts a keeper.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rig } from './keeper.mjs';
import { makeWind, handOf } from '../scripts/qa-wind.js';
import { parseGrid, createTilemap, createMoverWorld } from '../engine/pixelcore.js';
import { GARDEN, makeGrid, sanitizeSave } from '../world.js';
import { RING, ring } from '../works.js';

const ALL={abilities:['dash','double','stomp']};
const ANSWERS=[['tunnel','bellpit',[96,254]],['chimes','deepdrain',[1540,254]],['answer','deepdrain',[700,254]],['chord','seedroot',[740,254]]];
let seed=1;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const mash=(o,sec,stop=()=>false,dir=null,each=null)=>{let k={},next=0;const end=o.t+sec;while(o.t<end&&!stop()){if(o.t>=next){next=o.t+.08+R()*.5;const r=R();k=dir?{[r<.8?dir:dir==='left'?'right':'left']:1,jump:R()<.55,dash:R()<.45,stomp:R()<.3}:{left:r<.42,right:r>=.42&&r<.84,jump:R()<.5,dash:R()<.4,stomp:R()<.35};}else k={...k,dash:0,stomp:0};o.tick(k);each?.(o);}};
const strike=(o,x,feet)=>{o.hero.body.place(x-5,feet-18-24);o.hero.vx=o.hero.vy=0;const n=o.rung||0;o.tick({});o.tick({stomp:1});for(let i=0;i<30&&(o.rung||0)===n;i++)o.tick({});return (o.rung||0)>n;};

for(const [f,room,at] of ANSWERS)test(`${room}: ${f} has an answer, from a fresh room and from any mess made of it`,()=>{
  for(let n=0;n<9;n++){
    seed=n*7919+13;const o=rig(room,{at,...ALL});if(n){mash(o,4+R()*22);o.hero.body.place(...at);o.hero.vx=o.hero.vy=0;}   // (the way back out of the rock is walked in scripts/qa-ring.js)
    assert.ok(makeWind(handOf(o))[f](),`${f} after mess ${n}: x ${o.x|0} feet ${o.feet|0}`);
  }
});
test('no one gets through by pressing everything (twelve keepers a gate, a minute and a half each)',()=>{
  for(const [room,at,i] of [['deepdrain',[1540,254],0],['deepdrain',[700,254],1],['seedroot',[740,254],0]]){
    let through=0;for(let n=0;n<12;n++){seed=n*7919+13;const o=rig(room,{at,...ALL});mash(o,90,()=>o.W.shutters[i].free,n%2?'left':null);if(o.W.shutters[i].free)through++;}
    assert.ok(through<=1,`${room}:${i} ${through} of 12`);
  }
});
test('a keeper pressing everything is never held: no stone, gate or plate keeps one in its rock',()=>{
  for(const [,room,at] of ANSWERS)for(let n=0;n<6;n++){seed=n*104729+7;const o=rig(room,{at,...ALL});mash(o,40,()=>false,null,o=>{const b=o.hero.body;assert.ok(!o.world.collideRect(b.x+1,b.y+1,8,16),`${room} seed ${n} t ${o.t.toFixed(2)} x ${o.x|0} feet ${o.feet|0}`);});}
});
test('the stones stand up behind the ring one after another, lift who stands on them without a throw, and sink again',()=>{
  const o=rig('deepdrain',{at:[1540,254],...ALL});assert.ok(strike(o,1488,272));o.hero.body.place(1419,254);o.hero.vx=o.hero.vy=0;let up=0,last=272;
  while(o.t<8){o.tick({});if(o.feet<last-1)up=Math.max(up,last-o.feet);last=o.feet;if(o.W.stones[0].y===232&&o.W.stones[0].left>.5)assert.equal(o.feet,232);}
  assert.deepEqual(o.log.filter(e=>e[1]==='stone').map(e=>e[2]),[0,1,2,3]);assert.ok(up<9,`thrown ${up}`);assert.ok(o.W.stones.every(s=>s.y===272)&&o.feet===272);
});
test('a stone that comes up under feet in the air throws nobody, and solved stones do not carry up who wakes under them (Gemini)',()=>{
  for(let hop=60;hop<130;hop++){
    const o=rig('deepdrain',{at:[1540,254],...ALL});strike(o,1488,272);o.hero.body.place(1219,254);o.hero.vx=o.hero.vy=0;for(let i=0;i<hop;i++)o.tick({});
    for(let i=0;i<2;i++)o.tick({jump:1});let v=0;for(let i=0;i<50;i++){o.tick({jump:i%7<3});v=Math.min(v,o.hero.vy);}assert.ok(v>=-316,`hop ${hop} vy ${v}`);
  }
  for(const x of [1424,1360,1296,1224]){const o=rig('deepdrain',{at:[x-5,254],...ALL,works:['deepdrain:0']});for(let i=0;i<5;i++)o.tick({});assert.equal(o.feet,272);}
});
test('a plate in a ledge is not dropped through by who starts a stomp with down; beside it the ledge lets down as ever (Gemini)',()=>{
  const at=x=>{const o=rig('seedroot',{at:[x-5,134],...ALL});o.tick({});o.tick({down:1,jump:1});for(let i=0;i<6;i++)o.tick({down:1,jump:1});o.tick({down:1,stomp:1});for(let i=0;i<50;i++)o.tick({});return [o.rung||0,o.feet];};
  assert.equal(at(256)[0],1);assert.equal(at(284)[1],272);
});
test('the bell cannot be left unanswered: a flower opened in the air and a run at full tilt come too late (Gemini)',()=>{
  let ran=0;for(let sb=1.5;sb<=2.5;sb+=.02){
    const o=rig('deepdrain',{at:[465,102],...ALL}),a=handOf(o),w=makeWind(a);o.W.beat=sb;let f=0;
    w.until(()=>{if(!f){if(Math.abs(a.x-376)<=18&&a.feet<=198&&a.feet>=140&&a.beat>=2.11){f=1;a.tick({right:1,jump:1});return false;}a.tick({left:a.x>378});return a.grounded&&a.feet>120;}a.tick({right:1,dash:f++===1});return a.grounded&&a.feet===272;},2.5);
    if(!a.buds[0])continue;w.until(()=>{a.tick({right:1,dash:a.cool<=0&&a.x<600});return a.x>=656&&a.grounded;},2);
    a.tick({jump:1});a.tick({jump:1});a.tick({stomp:1});if(!w.until(()=>{a.tick({left:1});return o.rung>0;},1))continue;ran++;
    w.until(()=>{a.tick({left:1});return a.x<555&&a.cool<=0;},2);w.step('left',.3);w.until(()=>{a.tick({left:1});return a.x<432&&a.grounded;},1);let n=0;
    w.until(()=>{n++;a.tick({left:a.x>376,right:a.x<372,jump:n<15||n>=17&&n<35});return a.grounded&&a.feet===184;},1.5);w.until(()=>{a.tick({});return a.shut[1]>=.8||!a.buds[0];},4);n=0;
    w.until(()=>{n++;a.tick({left:1,jump:n<16||n>=18&&n<36});return a.x<270;},1.6);assert.ok(!a.free[1]||o.log.some(e=>e[1]==='hush'),`start ${sb.toFixed(2)}`);
  }
  assert.ok(ran>20,`ran ${ran}`);
});
test('a plate gives one ring at a time: until it has come to rest it hums',()=>{
  const o=rig('seedroot',{at:[251,134],...ALL});let got=[];
  for(let i=0;i<14;i++){got.push(ring(o.W,256,152));for(let k=0;k<12;k++)o.tick({});}
  assert.equal(got.filter(g=>g==='ring').length,2,got.join());assert.ok(RING.rest>.8,'longer than two rings may be apart');
  assert.equal(ring(o.W,256,150),'');assert.equal(ring(o.W,290,152),'');
});
test('struck without an answer, over and over, neither plate of the hollow opens it alone',()=>{
  for(const [x,y] of [[712,272],[256,152]]){const o=rig('seedroot',{at:[x-5,y-18],...ALL});for(let i=0;i<30;i++)strike(o,x,y);for(let k=0;k<400;k++)o.tick({});assert.ok(o.rung>=3,`rung ${o.rung}`);assert.ok(!o.log.some(e=>e[1]==='chord'),`${x}`);}
});
test('two rings open the nook when they come together, and not when they are half a second apart',()=>{
  const at=wait=>{const o=rig('seedroot',{at:[707,254],...ALL});strike(o,712,272);const t=o.t;while(o.t-t<wait)o.tick({});strike(o,256,152);for(let k=0;k<180;k++)o.tick({});return o.log.some(e=>e[1]==='chord');};
  const good=[];for(let w=2.6;w<4.6;w+=.1)if(at(w))good.push(w);
  assert.ok(good.length>=6&&good.length<=10,good.map(w=>w.toFixed(1)).join());assert.ok(good.at(-1)-good[0]<1);
});
test('a ring that meets the bell\'s stroke stills both; with the bell at rest there is nothing to meet',()=>{
  const go=(broken,wait)=>{const o=rig('deepdrain',{at:[659,254],...ALL,broken});if(!broken.length)while(!(o.W.beat>wait&&o.W.beat<wait+.05))o.tick({});o.W.buds[0].on=true;strike(o,664,272);while(o.t<14&&o.W.beat<2.8&&!broken.length)o.tick({});for(let k=0;k<(broken.length?500:0);k++)o.tick({});return [o.log.some(e=>e[1]==='hush'),o.W.buds[0].on];};
  assert.deepEqual(go([],.4),[true,true]);assert.equal(go([],1.7)[1],false,'too late');assert.deepEqual(go(['echoheart:bell'],0),[false,true]);
});
test('the bell is answered from the long ledge too: up from the flower, and down on the plate as the stroke comes (the design bot)',()=>{
  const go=wait=>{
    const o=rig('deepdrain',{at:[700,254],...ALL}),a=handOf(o),w=makeWind(a);w.run(790,8,4);w.soar(784,208);w.run(728,2,3);assert.ok(w.soar(628,120));w.run(470,5,3);
    w.until(()=>{a.tick({});return a.beat>2.12&&a.beat<2.22;},8);let f=0;
    w.until(()=>{if(!f&&Math.abs(a.x-376)<=18&&a.feet<=196&&a.feet>=150)f=1;a.tick({left:a.x>380,jump:f>0&&f++<16});return a.buds[0]&&a.grounded;},2.5);
    w.soar(470,120);w.step('right',.4);w.run(634,3,3);assert.equal(a.feet,120);w.until(()=>{a.tick({});return a.beat<2&&a.beat>=wait;},6);
    w.until(()=>{a.tick({right:a.x<660});return a.x>=655&&!a.grounded;},1);w.until(()=>{a.tick({stomp:1});a.tick({right:a.x<660,left:a.x>668});return o.rung;},1.2);
    w.until(()=>{a.tick({left:1});return a.x<530;},2);w.step('left',.6);w.until(()=>{a.tick({left:1});return a.x<432;},1);w.soar(376,184,14);w.until(()=>{a.tick({});return a.shut[1]>=.8||!a.buds[0];},4);
    let n=0;w.until(()=>{a.tick({left:1,jump:n<16||n>=18&&n<36});n++;return a.x<270;},1.6);return a.free[1];
  };
  assert.deepEqual([.4,.6,.8,1].map(go),[true,true,true,true]);assert.equal(go(1.4),false,'too late');
});
test('no way round: over the east wall without its ring, over the rock without its leaf, over the nook',()=>{
  const none=(room,at,goal,rob)=>{for(let n=0;n<24;n++){seed=n*7919+13;const o=rig(room,{at,...ALL});rob?.(o);mash(o,18,()=>goal(o),n%3?'left':null);assert.ok(!goal(o),`${room} seed ${n} x ${o.x|0} feet ${o.feet|0}`);}};
  none('deepdrain',[1300,254],o=>o.x<1130,o=>{o.W.plates.length=0;});
  none('deepdrain',[430,254],o=>o.x<286&&o.feet<=130,o=>{o.W.buds.length=0;const s=o.W.shutters[1];Object.defineProperty(s,'open',{get:()=>1,set(){}});});
  none('seedroot',[230,134],o=>o.x<130);
});
test('records: the deep rooms\' answers need the stomp, and stay for good',()=>{
  const ids=['bellpit:0','deepdrain:0','deepdrain:1','seedroot:0'];
  assert.deepEqual(sanitizeSave({abilities:['dash','double'],works:ids}).works.filter(w=>ids.includes(w)),[]);
  assert.deepEqual(sanitizeSave({abilities:['dash','double','stomp'],works:ids}).works.filter(w=>ids.includes(w)).sort(),ids.slice().sort());
  const o=rig('deepdrain',{at:[1300,254],...ALL,works:ids});for(let k=0;k<200;k++)o.tick({});assert.deepEqual(o.W.stones.map(s=>s.y),[232,192,152,112]);assert.ok(o.W.shutters.every(s=>s.free));
});
test('a record of v4.7 and before kept anywhere in the three rooms wakes on ground and in no wall',()=>{
  for(const id of ['bellpit','deepdrain','seedroot']){
    const now=createMoverWorld(createTilemap(parseGrid(makeGrid(GARDEN[id])),{walls:false}));
    for(let x=20;x<GARDEN[id].width-30;x+=8)for(let y=30;y<=254;y+=2){
      const s=sanitizeSave({room:id,checkpoint:[x,y],abilities:['dash','double','stomp'],visited:[id]}),[a,b]=s.checkpoint;
      assert.equal(s.room,id);assert.ok(!now.collideRect(a,b,10,18),`${id} ${x},${y} wakes in a wall`);
      const o=rig(id,{at:[a,b],...ALL});for(let k=0;k<3;k++)o.tick({});assert.ok(!o.world.collideRect(o.hero.body.x+1,o.hero.body.y+1,8,16),`${id} ${x},${y} wakes in a work`);
    }
  }
});
