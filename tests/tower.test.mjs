import test from 'node:test';
import assert from 'node:assert/strict';
import { BEAM, createBeam, stepBeam, beamAt } from '../beam.js';
import { HOLLOW, createHollow, wakeHollow, stepHollow, cutHollow, onRim, atRim } from '../hollow.js';
import { DARK, EMBER, createLamp, pressLamp, stepLamp, litAt, createDark, stepDark, firm } from '../dark.js';
import { GARDEN, WORLD, WORKS, FLOOR, ABILITIES, sanitizeSave, canEnter, geometry, foundIn, fallNight, breakDawn, findsOf } from '../world.js';

const dt=1/60,ABLE=['dash','double','glide','stomp','lantern'],LIGHT='dawnwell:light',WARM='coldnest:warm',HOME='hollowlamp:warm';
const at=(x,y,held=false)=>Object.assign(createLamp(),{x,y,held,on:true});
const run=(B,s,L,k,R=[])=>{const e=[];for(let t=0;t<s;t+=dt)e.push(...stepBeam(B,dt,L,k,R));return e;};
test('a lamp goes to and fro between its two ends, and turns to a lantern it can see',()=>{
  const B=createBeam({at:[100,0],a:[.5,2.6]}),away=at(-900,0);let lo=9,hi=0;for(let k=0;k<600;k++){stepBeam(B,dt,away,{x:0,y:0},[]);lo=Math.min(lo,B.a);hi=Math.max(hi,B.a);}assert.deepEqual([lo,hi],[.5,2.6]);
  const L=at(100,200),e=run(B,2,L,{x:0,y:0});assert.deepEqual(e,['beam-sees']);assert.ok(Math.abs(B.a-Math.PI/2)<1e-9&&beamAt(B,100,150,[]));
  // stone between them, and it looks for it again
  assert.deepEqual(run(B,1,L,{x:0,y:0},[[60,80,80,20]]),['beam-loses']);assert.ok(!beamAt(createBeam({at:[100,0],a:[1.5,1.7]}),100,150,[[60,80,80,20]]));
});
test('it burns only one who carries a light, after a second, and is heard before it does',()=>{
  const B=createBeam({at:[100,0],a:[.5,2.6],hot:true}),k={x:100,y:200};run(B,1,at(100,200),{x:400,y:0});
  assert.deepEqual(run(B,3,at(100,200),k),[]);const e=[];let t=0;for(;t<3&&!e.includes('beam-burns');t+=dt)e.push(...stepBeam(B,dt,at(100,200,true),k,[]));
  assert.ok(Math.abs(t-BEAM.warm)<.05);assert.ok(e.filter(v=>v==='beam-heat').length>=3&&e.at(-1)==='beam-burns');
  const cold=createBeam({at:[100,0],a:[.5,2.6]});assert.ok(!run(cold,4,at(100,200,true),k).includes('beam-burns'),'the first on the stair does no harm');
});
test('the great lamp: it looks, winds up, burns in a fan, looks away; a laid light holds its eye once a look',()=>{
  const def=GARDEN.hollowlamp.hollow,D={beams:[createBeam({at:[100,0],a:[.3,2.8],hot:true,on:false})],stage:0},H=createHollow(def),B=D.beams[0],L=at(100,200),far={x:500,y:0},seen=[];
  assert.deepEqual(stepHollow(H,dt,far,L,D,[]),[]);wakeHollow(H,B);let laid=0;
  for(let t=0;t<30;t+=dt){stepBeam(B,dt,L,far,[]);if(L.back)Object.assign(L,{back:false,held:false});for(const e of stepHollow(H,dt,far,L,D,[]))seen.push([e,t]);if(H.laid)laid++;}
  assert.deepEqual(seen.slice(0,4).map(v=>v[0]),['hollow-winds','hollow-flares','hollow-rests','hollow-winds']);
  assert.ok(Math.abs(seen[1][1]-seen[0][1]-HOLLOW.wind)<.03,'a full second is seen to come');assert.ok(seen[3][1]-seen[2][1]>=HOLLOW.rest+HOLLOW.wait[0]-.05&&seen[3][1]-seen[2][1]<HOLLOW.rest+HOLLOW.wait[0]+1.5,'and the clock is set back but once');
  // where it burns: in the fan about its line, not behind stone, not on the other side
  B.a=Math.PI/2;B.flare=true;assert.ok(beamAt(B,100+Math.tan(BEAM.fan-.03)*200,200,[]));assert.ok(!beamAt(B,100+Math.tan(BEAM.fan+.05)*200,200,[]));assert.ok(!beamAt(B,100,200,[[80,100,40,20]]));
});
test('the weights are cut one after the other, and then the ember is asked for',()=>{
  const def=GARDEN.hollowlamp.hollow,D={beams:[createBeam({at:[100,0],a:[.3,2.8],on:false})],stage:0},H=createHollow(def),near=(x,y)=>(u,v)=>Math.hypot(u-x,v-y)<20,[a,b]=def.weights;
  assert.ok(!cutHollow(H,D,near(...a)),'not while it sleeps');wakeHollow(H,D.beams[0]);assert.ok(!cutHollow(H,D,near(...b)));assert.ok(cutHollow(H,D,near(...a))&&D.stage===1&&H.state==='shake');
  const rim=def.rim,L=at(rim[0],rim[1]-6);assert.ok(!onRim(H,L));assert.ok(cutHollow(H,D,near(...b))&&!cutHollow(H,D,near(...b)));assert.ok(onRim(H,L)&&!onRim(H,{...L,held:true})&&atRim(H,rim[0]+10,rim[1],{...L,held:true}));
});
test('cut while the lamp is nearly hot, or gone cold with its eye shut: the next heat is heard from its beginning',()=>{
  const def=GARDEN.hollowlamp.hollow,k={x:100,y:200},L=at(100,200,true),heard=B=>{const e=[];for(let t=0;t<3&&!e.includes('beam-burns');t+=dt)e.push(...stepBeam(B,dt,L,k,[]));return e.filter(v=>v==='beam-heat').length;};
  const lamp=()=>createBeam({at:[100,0],a:[.5,2.6],hot:true}),fresh=heard(lamp());assert.ok(fresh>=3);
  const D={beams:[lamp()],stage:0},H=createHollow(def),B=D.beams[0];wakeHollow(H,B);while(B.heat<BEAM.warm-.08)stepBeam(B,dt,L,k,[]);assert.ok(B.told>=3);
  assert.ok(cutHollow(H,D,()=>true));B.on=true;assert.equal(heard(B),fresh);
  const C=lamp();while(C.heat<BEAM.warm-.08)stepBeam(C,dt,L,k,[]);C.on=false;run(C,2,L,k);C.on=true;assert.equal(heard(C),fresh);
});
test('the ember stays where the lantern was called from, lights a smaller place, and goes out',()=>{
  const L=at(100,266);L.age=1;pressLamp(L,0,0);assert.ok(!L.ember,'only for one who has the gift');
  const M=Object.assign(at(100,266),{age:1,sparks:true});assert.equal(pressLamp(M,0,0),'call');assert.deepEqual([M.ember.x,M.ember.y],[100,266]);
  Object.assign(M,{x:900,y:266});assert.ok(litAt(M,100+EMBER.reach-2,266,[])&&!litAt(M,100+EMBER.reach+2,266,[])&&!litAt(M,150,266,[[120,200,10,100]]));assert.ok(EMBER.reach<DARK.reach);
  let t=0;for(;t<9&&M.ember;t+=dt)stepLamp(M,dt,{x:900,feet:278},[],[]);assert.ok(Math.abs(t-EMBER.life)<.05);
});
test('leaves grow in the light as roots do in the dark; the oldest roots heed only a lamp',()=>{
  const grown=(o,L,beam)=>{const D=createDark({beds:[[96,96,40,8]],opts:[o],beams:beam?[{at:[116,0],a:[1.4,1.8]}]:[]},L);for(let t=0;t<4;t+=dt)stepDark(D,dt,{x:-900,y:-900},[]);return firm(D.beds[0]).some(([x,,w])=>x<=112&&x+w>=120);};
  assert.deepEqual([grown({},at(116,140)),grown({},at(900,900)),grown({leaf:true},at(116,140)),grown({leaf:true},at(900,900))],[false,true,true,false]);
  assert.deepEqual([grown({great:true},at(116,140)),grown({great:true},at(116,140),true)],[true,false]);
});
test('the two rooms: only over the warm nest, shut at night, and what was found stays',()=>{
  const up=GARDEN.coldnest.doors.find(d=>d.to==='leanstair'),S=w=>sanitizeSave({abilities:ABLE,seals:['leaf','tide'],works:w});assert.ok(canEnter(up,S([LIGHT,WARM]))&&!canEnter(up,S([LIGHT])));assert.ok(WORKS.has(HOME));
  const u=findsOf(GARDEN.hollowlamp).find(u=>u.id==='ember');assert.ok(ABILITIES.has?ABILITIES.has('ember'):ABILITIES.includes?.('ember')??'ember' in ABILITIES);assert.ok(!foundIn(u,S([LIGHT,WARM]))&&foundIn(u,S([LIGHT,WARM,HOME])));
  assert.ok(!sanitizeSave({abilities:['dash','double','glide'],works:[HOME]}).works.includes(HOME),'nobody warmed it without the light');
  const night=fallNight(sanitizeSave({abilities:[...ABLE,'ember'],seals:['leaf','tide'],works:[LIGHT,WARM,HOME]}));assert.ok(!canEnter(up,night));const dawn=breakDawn({...night,seconds:9});assert.ok(canEnter(up,dawn)&&dawn.abilities.includes('ember')&&dawn.works.includes(HOME));
  for(const id of ['leanstair','hollowlamp']){const r=GARDEN[id],q=r.works.dark,solid=geometry(r).filter(p=>!p.oneWay&&!p.see),clear=(x,y)=>!solid.some(p=>x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h);
    for(const [x,y,w,h] of q.beds)assert.ok([x,y,w,h].every(v=>v%DARK.cell===0)&&x>=0&&x+w<=r.width&&y+h<=FLOOR,`${id}: a bed off the grid`);
    for(const b of q.beams)assert.ok(clear(...b.at),`${id}: a lamp in the stone`);for(const b of q.birds||[])assert.ok(clear(b.x,b.y)&&clear(...b.nest));assert.deepEqual([r.enemies,r.gems,r.lamps],[[],[],[]]);}
});
