// v3.9 (docs/decisions/0027): the way home. The dark's rules, the three roads it is run on, and the record that keeps them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CHASE, ROAD, newChase, carryChase, stepChase, holdChase, fallChase, nearness, roadDrain, cellsOf, paceFor } from '../chase.js';
import { FAR, FAR_COURTS, WAY_HOME, FLOOR, EMBER, WALL, geometry, pitsOf, sanitizeSave, defaultSave, farSpawn, awake, homeward, objective, bladeReaches } from '../world.js';
import { HOMEWARD, EPITHETS } from '../story.js';
const DT=1/60,run=(c,hx,s,o)=>{const said=[];for(let i=0;i<Math.round(s*60);i++){const e=stepChase(c,hx,DT,o);if(e)said.push(e);}return said;};

test('the dark waits, is heard, then comes; it never jumps and hurries only from far behind',()=>{
  const c=newChase(1000);assert.equal(c.x,1000-CHASE.behind);
  const x0=c.x;assert.deepEqual(run(c,1000,CHASE.grace-.05),['wake']);assert.equal(c.x,x0);
  run(c,1000,.05);const x1=c.x;run(c,1000,1);assert.ok(Math.abs(c.x-x1-CHASE.speed)<3,`${c.x-x1}`);
  const f=newChase(2000,600,0);let most=0;for(let i=0;i<600;i++){const x=f.x;stepChase(f,2000,DT);most=Math.max(most,(f.x-x)/DT);}
  assert.ok(most<=CHASE.far+.01);assert.ok(CHASE.far>150&&CHASE.speed<150,'it gains on a keeper only from afar');
});
test('a gust slows it, a lantern stops it, the gentle road and repeated failures ease it',()=>{
  const a=newChase(1000,200,0),b=newChase(1000,200,0);run(a,1000,1);run(b,1000,1,{blowing:true});
  assert.ok(b.x-800<(a.x-800)*.4);
  holdChase(a);const x=a.x;assert.deepEqual(run(a,1000,CHASE.hold-.05),['wake']);assert.equal(a.x,x);
  const g=newChase(1000,200,0);run(g,1000,1,{gentle:true});assert.ok(Math.abs(g.x-800-CHASE.speed*CHASE.gentle)<2);
  assert.equal(paceFor(0),1);assert.ok(paceFor(2)<paceFor(1)&&paceFor(9)===paceFor(3)&&paceFor(9)>.7);
  holdChase(g,3);holdChase(g,1);assert.equal(g.hold,3);               // a shorter stop never cuts a longer one
});
test('it is told once as it reaches the keeper, and a fall leaves room to run',()=>{
  const c=newChase(1000,40,0);assert.deepEqual(run(c,1000,1),['touch']);assert.equal(c.touch,true);
  fallChase(c,980);assert.ok(980-c.x>=CHASE.fallBehind&&c.hold>=CHASE.fallHold&&!c.touch);
  const far=newChase(1000,500,0);fallChase(far,900);assert.equal(far.x,500);   // never brought nearer by a fall
  const home=newChase(300,100,0);run(home,900,8,{stop:CHASE.homeX});assert.equal(home.x,CHASE.homeX);
  assert.equal(nearness({x:0},CHASE.near),0);assert.equal(nearness({x:0},0),1);
});
test('from room to room the distance goes on, never more than it may be',()=>{
  const c=newChase(1270,90,.7),d=carryChase(c,1270,32);assert.equal(d.x,32-90);assert.equal(d.hold,.7);
  assert.equal(carryChase(newChase(1270,900,0),1270,32).x,32-CHASE.carry);
  assert.equal(carryChase({x:1290,hold:0},1270,32).x,32);
});
test('of all that takes of the fire only the most counts; no gust alone puts out the fire of a restart',()=>{
  assert.equal(roadDrain([ROAD.gust,ROAD.frost],false,false),ROAD.gust);assert.equal(roadDrain([],false,false),0);
  assert.equal(roadDrain([ROAD.gust],true,false),CHASE.burn);assert.equal(roadDrain([ROAD.gust],true,true),CHASE.burnGentle);
  assert.ok(ROAD.gustOpen*EMBER.gustBlow<ROAD.relight-1);assert.ok(ROAD.relight/CHASE.burn>=1);
  assert.deepEqual([0,1,20,21,100].map(cellsOf),[1,1,1,2,5]);
});
test('the three roads: one way, sheltered at the door, every leg fits into the still air, every hole into a leap',()=>{
  assert.deepEqual(WAY_HOME.map(id=>FAR[id].doors[0].to),['frostway','mistway','atrium']);
  for(const [n,id] of WAY_HOME.entries()){
    const r=FAR[id],P=geometry(r),top=(x,y)=>P.some(p=>p.y===y&&x>=p.x&&x<=p.x+p.w),still=EMBER.gustCycle-EMBER.gustBlow;
    assert.equal(r.way,n+1);assert.ok(EPITHETS[id]&&r.name&&r.english);assert.ok(!r.doors.some(d=>d.side==='left'));
    for(const p of P)assert.equal((p.x%8)+(p.y%8)+(p.w%8),0,`${id}: off the tile grid`);
    assert.ok(r.breaks[0][0]===0&&r.breaks[0][1]>r.checkpoint[0]&&r.breaks.at(-1)[1]===r.width,`${id}: a door in the wind`);
    for(let i=1;i<r.breaks.length;i++){
      const [a,b]=[r.breaks[i-1][1],r.breaks[i][0]],holes=pitsOf(r).filter(h=>h.x>=a-20&&h.x<b).length;
      assert.ok((b-a)/150+holes*.25<still-.5,`${id}: the leg ${a}..${b} does not fit into the still air`);
    }
    for(const [,b] of r.breaks.slice(0,-1))assert.ok(P.some(p=>b>=p.x&&b+16<=p.x+p.w),`${id}: the wall at ${b} stands on nothing`);
    // along the tops from left to right: never a rise over a plain jump, never a gap over a jump with the wind
    const tops=P.filter(p=>p.y<=FLOOR).sort((a,b)=>a.x-b.x);let at=tops[0];
    while(at.x+at.w<r.width){const next=tops.filter(p=>p.x+p.w>at.x+at.w&&p.x-(at.x+at.w)<=104&&at.y-p.y<=40);assert.ok(next.length,`${id}: no way on from ${at.x+at.w}`);at=next.sort((a,b)=>(b.x+b.w)-(a.x+a.w))[0];}
    assert.equal(r.lamps.length,1);const [lx,ly]=r.lamps[0];
    assert.ok(r.breaks.some(([a,b])=>lx-14>a&&lx+14<b),`${id}: the lantern hangs in the wind`);
    assert.ok(top(lx-12,ly+58)&&[0,20,40,47].some(up=>bladeReaches([lx,ly],lx-17,ly+40-up,1)));
    const [sx,sy]=farSpawn({lamps:[id+':0']},id);assert.ok(top(sx+5,sy+18));
    for(const [x,y] of r.stems||[])assert.ok(top(x-24,y)&&r.breaks.some(([a,b])=>x-24>=a&&x<b),`${id}: the curtain at ${x} is not in a shelter`);
    for(const [x,y] of r.stones||[])assert.ok(top(x-12,y)&&top(x+12,y));
    assert.equal(r.answers.length,3);assert.ok(!r.moths&&!r.enemies.length&&!r.gems.length);
  }
  assert.ok(FAR.windway.stones===undefined&&FAR.windway.stems===undefined&&FAR.frostway.stones&&FAR.mistway.stems);
});
test('the record: a far road of before v3.9 stays ended; one on the way home is on the way however often it is read',()=>{
  const lit={visited:[...FAR_COURTS],lit:[...FAR_COURTS],outs:0},read=(o)=>sanitizeSave({...lit,...o},'far');
  assert.equal(read({}).ended,true);assert.equal(read({ended:true}).way,0);assert.equal(read({ended:false}).ended,true);
  const on=read({way:1,room:'frostway',visited:[...FAR_COURTS,'windway','frostway'],lamps:['windway:0','frostway:0','frostway:1'],cut:['mistway:2','mistway:3']});
  assert.equal(on.ended,false);assert.equal(on.room,'frostway');assert.ok(homeward(on));assert.deepEqual(on.lamps.filter(l=>FAR[l.split(':')[0]]),['windway:0','frostway:0']);assert.deepEqual(on.cut,['mistway:2']);
  assert.deepEqual(sanitizeSave(JSON.parse(JSON.stringify(on)),'far'),on);
  assert.equal(read({way:1,room:'mint'}).room,'mint');               // the third lighthouse just lit
  assert.equal(read({way:1,room:'atrium'}).room,'windway');          // home without the road: the road
  assert.equal(read({way:1,room:'atrium',visited:[...FAR_COURTS,'mistway']}).room,'atrium');
  const done=read({way:5,room:'atrium'});assert.equal(done.ended,true);assert.equal(done.way,5);
  for(const way of ['x',NaN,-1,null,{}]){assert.equal(read({way}).way,0);assert.equal(read({way}).ended,true);}
  assert.equal(read({way:99}).way,6);
  assert.equal(read({way:3,room:'windway'}).room,'atrium');          // no one is left on the road once it is walked
  const two=sanitizeSave({visited:['salt','snow'],lit:['salt','snow'],way:1,room:'windway'},'far');
  assert.equal(two.way,0);assert.equal(two.room,'atrium');assert.equal(two.ended,false);
  assert.equal(defaultSave('far').way,0);
  assert.equal(awake(on,'windway'),false);assert.equal(awake(on,'atrium'),false);assert.equal(awake(on,'salt'),true);assert.equal(awake(done,'atrium'),true);
  assert.equal(new Set(['mint','windway','atrium'].map(room=>objective({...on,room}))).size,3);
});
test('the words of the road name him only once his name was called',()=>{
  for(const choice of ['answer','open'])for(const named of [true,false]){
    const [,who,line]=HOMEWARD.ian({choice,named});assert.equal(who.includes('이안'),named);assert.ok(line.length>20&&!line.includes('이안'));
  }
  assert.ok(HOMEWARD.fades.length===3&&HOMEWARD.caught(true)[2]!==HOMEWARD.caught(false)[2]);
});
test('on a restart it waits for the first step, and a lead of one pixel more is never worth less',()=>{
  const c=newChase(500);c.wait=CHASE.wait;const x=c.x;
  for(let i=0;i<120;i++)stepChase(c,500,1/60);assert.equal(c.x,x);
  stepChase(c,500,1/60,{moved:true});assert.ok(c.hold>=CHASE.ready-1e-9&&!c.wait);
  const d=newChase(500);d.wait=CHASE.wait;for(let i=0;i<60*(CHASE.wait+CHASE.ready)+30;i++)stepChase(d,500,1/60);assert.ok(d.x>x,'it does not wait for ever');
  for(let g=200;g<320;g+=.5){const a=newChase(1000,g,0),b=newChase(1000,g+.5,0);stepChase(a,1000,1/60);stepChase(b,1000,1/60);assert.ok(1000-b.x>=1000-a.x-1e-9,'gap '+g);}
});
