// v3.6: the garden's creatures see the keeper, come after them and throw themselves (foes.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDEN, ROOMS, geometry, pitsOf } from '../world.js';
import { FOE, FOE_REST, FOE_THORNS, createFoe, stepFoe, staggerFoe, quietSpans } from '../foes.js';
const dt=1/60,room=GARDEN.garden,beetle=()=>createFoe(room.enemies[0],0,room);
const run=(e,hero,s,each)=>{const said=[];for(let i=0;i<Math.round(s*60);i++){const h=typeof hero==='function'?hero(i):hero,v=stepFoe(e,dt,h,i*dt);if(v)said.push([v,+(i*dt).toFixed(2)]);each&&each(e,h,i);}return said;};

test('v3.6: a beetle that sees the keeper stops short, comes, folds, throws itself and rests, in that order',()=>{
  const e=beetle();e.x=620;e.face=-1;
  const said=run(e,{x:540,y:263},2.2);
  assert.deepEqual(said.slice(0,3).map(s=>s[0]),['notice','windup','lunge']);
  assert.ok(said[1][1]-said[0][1]>=FOE.ground.notice);assert.ok(said[2][1]-said[1][1]>=FOE.ground.windup-.02,'the fold is a warning');
});
test('v3.6: it sees far ahead, little behind, and not the keeper on another height',()=>{
  const sees=(dx,dy,face)=>{const e=beetle();e.x=620;e.face=face;return stepFoe(e,dt,{x:620+dx,y:263+dy})==='notice';};
  assert.ok(sees(110,0,1));assert.ok(!sees(135,0,1));assert.ok(sees(-50,0,1));assert.ok(!sees(-75,0,1));assert.ok(!sees(60,-60,1));
});
test('v3.6: the line of a lunge is chosen when it folds: a keeper who steps past it is not followed',()=>{
  const e=beetle();e.x=620;e.face=-1;let dir=0;
  run(e,()=>e.state==='windup'||e.state==='lunge'?{x:e.x+40,y:263}:{x:e.x-40,y:263},1.2,()=>{if(e.state==='lunge')dir=Math.sign(e.vx);});
  assert.equal(dir,-1);
});
test('v3.6: it keeps to its own ground: no hole, no resting light, no entrance, whatever it runs after',()=>{
  for(const [id,r] of Object.entries(GARDEN))for(const [i,def] of r.enemies.entries()){
    if(def.fly)continue;
    const g=geometry(r).find(p=>p.y===def.y&&def.x>=p.x&&def.x<=p.x+p.w),quiet=quietSpans(r,def);
    for(const side of [-1,1]){
      const e=createFoe(def,i,r);
      run(e,()=>({x:e.x+side*70,y:263}),14,()=>{
        assert.ok(e.x>=g.x+10&&e.x<=g.x+g.w-10,`${id}: over the edge at ${e.x}`);
        assert.ok(!quiet.some(([a,b])=>e.x>a+.01&&e.x<b-.01),`${id}: in a quiet place at ${e.x}`);
        if(e.state==='rest'&&e.timer>.6)staggerFoe(e,side);
      });
    }
  }
  assert.ok(quietSpans(room).some(([a,b])=>a===room.checkpoint[0]-FOE_REST&&b===room.checkpoint[0]+FOE_REST));
});
test('v3.6: a keeper who gets away, or stands in the resting light, is given up, and it goes home to its beat',()=>{
  for(const hide of [{x:20,y:100},{x:812,y:263}]){
    const e=beetle();e.x=640;e.face=1;run(e,{x:700,y:263},.6);assert.notEqual(e.state,'walk');
    run(e,hide,12);assert.equal(e.state,'walk');assert.ok(e.x>=e.min-1&&e.x<=e.max+1,'home at '+e.x);
  }
});
test('v3.6: nothing notices a keeper who has just arrived, and each creature strikes in its own time, whatever another is doing',()=>{
  const e=beetle();e.x=620;e.face=1;assert.equal(run(e,{x:680,y:263,hidden:true},1).length,0);
  // two of a kind side by side: neither waits for the other, and they do not keep in step
  const room=GARDEN.garden,def=room.enemies.find(e=>!e.fly&&e.x>500),two=[0,1].map(i=>{const f=createFoe(def,i,room);f.x=620;f.face=1;return f;}),leaps=[[],[]];let together=0;
  for(let k=0;k<60*20;k++){two.forEach((f,i)=>{if(stepFoe(f,1/60,{x:670,y:263},k/60)==='lunge')leaps[i].push(k);});if(two.every(f=>f.state==='windup'||f.state==='lunge'))together++;}
  assert.ok(together>0,'they may strike together');assert.ok(leaps.every(l=>l.length>5));
  assert.ok(leaps[0].filter(k=>!leaps[1].includes(k)).length>3,'and fall out of step');
});
const GLASS=GARDEN.bellroot;   // (a room with a moth of the air in it)
test('v3.6: the moth of the air dives along the line it chose and stays inside the room; a cut throws either of them off',()=>{
  const r=GLASS,e=createFoe(r.enemies.find(e=>e.fly),0,r);
  const said=run(e,{x:680,y:250},3,()=>assert.ok(e.x>=12&&e.x<=r.width-12&&e.y>=40&&e.y<=256));
  assert.deepEqual(said.slice(0,3).map(s=>s[0]),['notice','windup','lunge']);
  const b=beetle();b.x=620;b.state='windup';b.timer=.3;staggerFoe(b,1);assert.equal(b.state,'rest');assert.equal(b.x,634);
});

test('one who rests by a light, or has just come in, is left alone by every creature of the garden, the moths too', () => {
  for (const [id, room] of Object.entries(GARDEN)) {
    const spots = [room.checkpoint, ...room.doors.map(d => d.land)].filter(Boolean);
    for (const [x, y] of spots) for (const [i, def] of room.enemies.entries()) {
      const e = createFoe(def, i, room);
      for (let k = 0; k < 60 * 25; k++) {
        const said = stepFoe(e, 1 / 60, { x, y: y - 9, hidden: false }, k / 60);
        assert.equal(said, '', `${id}: the creature at ${def.x} says ${said} to one who stands at ${x}`);
      }
    }
  }
});
test('a moth that is after the keeper does not follow them into a quiet place', () => {
  const room = GARDEN.bellroot, def = room.enemies.find(e => e.fly), e = createFoe(def, 1, room), edge = room.checkpoint[0] + 60;
  let x = 660;
  for (let k = 0; k < 60 * 12; k++) {
    if (e.state !== 'walk') x = Math.max(560, x - 2.5);
    stepFoe(e, 1 / 60, { x, y: 254, hidden: false }, k / 60);
    assert.ok(e.x >= edge - 1e-6, `at ${e.x} in ${e.state}`);
  }
  assert.equal(e.state, 'walk', 'and it goes home');
});
test('a beetle turns back well before the thorns, on its beat and in its chase', () => {
  let near = 0;
  for (const [id, room] of Object.entries(GARDEN)) for (const [i, def] of room.enemies.entries()) if (!def.fly && def.kind !== 'bellow') {   // (a bellowbloom stands where it grew)
    const e = createFoe(def, i, room);
    assert.ok(def.min >= e.lo && def.max <= e.hi, `${id}: its beat ${def.min}..${def.max} leaves ${e.lo}..${e.hi}`);
    for (const p of pitsOf(room)) if (!p.way) { near++; assert.ok(e.hi <= p.x - FOE_THORNS || e.lo >= p.x + p.w + FOE_THORNS, `${id}: ${e.lo}..${e.hi} by ${p.x}`); }
  }
  assert.ok(near > 4);
});
// ---- v3.7: the stoneback and the seed pod (docs/decisions/0025)
import { FOE_FLIP, SEED, shielded, flipFoe, pushFoe, seedOf, stepSeed, returnSeed } from '../foes.js';
const deep={...GARDEN.deepdrain,calm:null,doors:GARDEN.deepdrain.doors.map(d=>d.side==='up'?{...d,side:'down',land:[980,272]}:d)},shell=()=>{const e=createFoe(deep.enemies[0],0,deep);e.x=1300;e.face=-1;return e;},POD={x:720,y:272,min:720,max:720,kind:'pod'},pod=()=>createFoe(POD,1,deep);
test('v3.7: a stoneback turns a cut from in front, takes one from behind, and takes any on its back',()=>{
  const e=shell();assert.ok(shielded(e,1),'the keeper on its left, cutting right, meets the shell');assert.ok(!shielded(e,-1),'from behind');
  e.state='windup';e.timer=.3;pushFoe(e,1);assert.equal(e.state,'windup','a blow on the shell does not stop it');
  assert.ok(flipFoe(e));assert.ok(!shielded(e,1));staggerFoe(e,1);assert.equal(e.state,'flip','a cut does not set it on its feet');
  let t=0;while(e.state==='flip'){stepFoe(e,dt,{x:1200,y:263},t);t+=dt;}assert.ok(Math.abs(t-FOE_FLIP)<.05&&e.state==='chase');
  assert.ok(!flipFoe(createFoe(GLASS.enemies.find(e=>e.fly),0,GLASS)),'what flies is not flipped');
  assert.ok(!shielded(beetle(),1)&&!shielded(beetle(),-1));
});
test('v3.7: a pod swells before it spits, one seed at a time, at where the keeper was; a step aside is an answer',()=>{
  const e=pod(),seeds=[],said=run(e,{x:800,y:263},8,()=>{}),order=said.map(s=>s[0]);
  assert.deepEqual(order.slice(0,3),['notice','windup','lunge']);assert.ok(said[2][1]-said[1][1]>=FOE.pod.windup-.03);
  const shots=said.filter(s=>s[0]==='lunge').map(s=>s[1]);for(let i=1;i<shots.length;i++)assert.ok(shots[i]-shots[i-1]>1.4,'breath between two');
  assert.equal(e.x,720,'it never leaves its place');
  const q=seedOf(e);let k=0;while(Math.abs(q.x-800)>2&&k++<200)assert.equal(stepSeed(q,dt,()=>false),'');
  assert.ok(Math.abs(q.y-267)<14&&Math.abs(q.age-SEED.time)<.05,`lands at ${q.x},${q.y} after ${q.age}`);
});
test('v3.7: a seed that is cut flies home and strikes the pod; none flies into a quiet place',()=>{
  const e=pod();e.aim=[800,267];const q=seedOf(e);for(let i=0;i<30;i++)stepSeed(q,dt,()=>false);
  returnSeed(q);let r='';for(let i=0;i<120&&!r;i++)r=stepSeed(q,dt,()=>false);assert.equal(r,'home');
  e.aim=[921,267];const w=seedOf(e);let end='';for(let i=0;i<120&&!end;i++)end=stepSeed(w,dt,()=>false);assert.equal(end,'burst');assert.ok(w.x<=884,'at the edge of the landing: '+w.x);
});
test('v3.7: rock on its ground stops a stoneback, and the one behind the rock is left alone (Codex, the map bot)',()=>{
  const r={...GARDEN.deepdrain,calm:null},def={x:400,y:272,min:350,max:440,kind:'shell'};
  for(const [x,seen] of [[272,false],[322,true]]){                    // behind the rock at 288..304; before it
    const e=createFoe(def,2,r);let noticed=false;e.face=-1;
    for(let k=0;k<900;k++){if(stepFoe(e,dt,{x,y:263})==='notice')noticed=true;assert.ok(e.x>=315,`into the rock: ${e.x}`);}
    assert.equal(noticed,seen,`keeper at ${x}`);
  }
});
