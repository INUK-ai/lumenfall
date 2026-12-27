// v3.6: the garden's creatures see the keeper, come after them and throw themselves (foes.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDEN, ROOMS, geometry, pitsOf } from '../world.js';
import { FOE, FOE_REST, FOE_THORNS, createFoe, stepFoe, staggerFoe, quietSpans, buried, restful } from '../foes.js';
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
// ---- v5.7, docs/decisions/0050: each creature has a first answer of its own
const jumpAt=(t,t0)=>t<t0?272:Math.min(272,272-(300*(t-t0)-475*(t-t0)**2));
/** Play one creature against a keeper: feet(t, e) → [x, y of the feet, vx]. How often it would strike (main.js's boxes). */
function struck(id,kind,feet,s=6,start={}){
  const r=GARDEN[id],i=r.enemies.findIndex(e=>kind?e.kind===kind:!e.kind&&!e.fly),e=Object.assign(createFoe(r.enemies[i],i,r),start);let hits=0,was=false;const log=[];
  for(let k=0;k<s*60;k++){
    const [x,y,vx=0]=feet(k*dt,e,log),said=stepFoe(e,dt,{x,y:y-9,vx,stands:true},k*dt);if(said)log.push([said,k*dt,e.x]);
    const dy=(e.kind==='hang'?e.y-12:e.y-7)-(y-9),on=e.state==='lunge'&&Math.abs(e.x-x)<(e.kind==='hang'?13:17)&&Math.abs(dy)<(e.kind==='skim'?14:19);
    if(on&&!was)hits++;was=on;
  }
  return {hits,e,log};
}
test('v5.7: the skimmer: stepping back is no answer, a plain jump over it is; at a wall it goes over on its back',()=>{
  const from={x:830,face:-1};
  assert.ok(struck('aqueduct','skim',()=>[740,272],4,from).hits>0,'who stands is struck');
  let x=760;assert.ok(struck('aqueduct','skim',(t,e)=>{if(e.state==='windup'||e.state==='lunge')x=Math.max(650,x-70*dt);return [x,272];},4,from).hits>0,'who backs away is caught');
  let at=-1;assert.equal(struck('aqueduct','skim',(t,e)=>{if(e.state==='lunge'&&at<0&&Math.abs(e.x-740)<165*.28+4)at=t;return [740,at<0?272:jumpAt(t,at)];},2.6,from).hits,0,'who jumps is not');
  // and there is such a wall where one lives: behind it one is safe, and it goes over (the design bot, Gemini)
  let over=0;{const i=GARDEN.aqueduct.enemies.findIndex(e=>e.kind==='skim'),e=createFoe(GARDEN.aqueduct.enemies[i],i,GARDEN.aqueduct);e.face=1;let at=-1;for(let k=0;k<400&&!over;k++){if(e.state==='lunge'&&at<0)at=k;if(stepFoe(e,dt,{x:at<0?830:880,y:263},k*dt)==='bonk')over=e.x;}}assert.equal(over,837);
  const r={width:600,doors:[],platforms:[{kind:'ground',x:0,y:272,w:600,h:48},{kind:'mass',x:80,y:232,w:16,h:40}],enemies:[]},e=createFoe({x:300,y:272,min:280,max:320,kind:'skim'},0,{...GARDEN.garden,...r,checkpoint:null});e.face=-1;
  let bonk=false;for(let k=0;k<300&&!bonk;k++)bonk=stepFoe(e,dt,{x:200,y:263},k*dt)==='bonk';
  assert.ok(bonk&&e.state==='flip'&&e.x===107,'at '+e.x);
});
test('v5.7: the hung bell comes down where it hangs: aside is safe, a blade rings off it, and it goes up again',()=>{
  for(const id of ['belfry','bellroot']){
    const def=GARDEN[id].enemies.find(e=>e.kind==='hang');
    assert.ok(struck(id,'hang',()=>[def.x,272],2).hits>0,'who stays under it');
    assert.equal(struck(id,'hang',(t,e)=>[e.state==='walk'?def.x:def.x+Math.min(30,(FOE.hang.windup-Math.max(0,e.timer))*110),272],2).hits,0,'who steps aside at its sway');
    assert.ok(struck(id,'hang',t=>[def.x-160+150*t,272,150],2).log.some(l=>l[0]==='windup'),'who runs is seen before they are under it');
    for(const way of [1,-1]){
      assert.ok(struck(id,'hang',t=>[def.x-way*(220-150*t),272,150*way],3).hits>0,'who runs on under it');
      let x=def.x-way*220,seen=0;assert.equal(struck(id,'hang',(t,e)=>{if(e.state==='windup')seen+=dt;const go=seen<.3;if(go)x+=way*150*dt;return [x,272,go?150*way:0];},3).hits,0,'who stops, a third of a second after its sway');
    }
    const {e,log}=struck(id,'hang',t=>[t<1?def.x:def.x+90,272],9);assert.equal(e.y,def.hang);assert.ok(log.some(l=>l[0]==='stuck'));
    assert.ok(shielded(e,1)&&shielded(e,-1)&&!flipFoe(e));
    // nothing stands in its way down, and it hangs over no resting light and no way in
    for(const p of geometry(GARDEN[id]))assert.ok(p.y>=def.y||p.y+p.h<=def.hang-30||p.x+p.w<=def.x-12||p.x>=def.x+12,`${id}: ${JSON.stringify(p)}`);
    assert.ok(!quietSpans(GARDEN[id],def).some(([a,b])=>def.x>a&&def.x<b),id);
  }
});
test('v5.7: the mole: under the ground nothing touches it or is touched; it comes up where it trembled',()=>{
  assert.ok(struck('cellar','mole',()=>[600,272],5).hits>0,'who stands');
  let x=600;assert.equal(struck('cellar','mole',(t,e)=>{if(e.state==='windup')x=e.x+Math.max(-26,Math.min(26,(x-e.x||1)+Math.sign(x-e.x||1)*110*dt));return [x,272];},3).hits,0,'who leaves the trembling place');
  for(const way of [1,-1]){
    assert.ok(struck('cellar','mole',t=>[600-way*(220-150*t),272,150*way],3).hits>0,'who runs on over it');
    let at=-1;assert.equal(struck('cellar','mole',(t,e)=>{if(e.state==='windup'&&at<0&&e.timer<.2)at=t;return [600-way*(220-150*t),at<0?272:jumpAt(t,at),150*way];},2,{}).hits,0,'who jumps the trembling mound');
  }
  {const r=GARDEN.cellar,e=createFoe(r.enemies[0],0,r),at=e.x;for(let k=0;k<200;k++){assert.equal(stepFoe(e,dt,{x:e.x,y:263,vx:0,busy:true},k*dt),'');assert.equal(e.x,at);}assert.ok(e.still&&buried(e),'while a pinwheel turns it does not stir');
    let up=false;for(let k=0;k<200;k++)up=stepFoe(e,dt,{x:e.x,y:263,vx:0},k*dt)==='lunge'||up;assert.ok(up,'and then it does');}
  const r=GARDEN.cellar,e=createFoe(r.enemies[0],0,r);assert.ok(buried(e));for(const s of ['notice','chase','windup','dig'])assert.ok(buried({...e,state:s}),s);
  assert.ok(!buried({...e,state:'rest'}));e.state='chase';assert.ok(flipFoe(e)&&!buried(e),'a stomp has it out');
});
test('v5.7: one who stands on a low ledge over a beetle is sprung at; a step along it, and the next ledge up, are safe; it comes down on its own floor',()=>{
  const from={x:660,face:1};
  assert.ok(struck('garden','',()=>[664,232],5,from).hits>0,'who stands over it');
  let x=664;assert.equal(struck('garden','',(t,e)=>{if(e.rise&&e.state==='windup')x=Math.min(700,x+110*dt);return [x,232];},2.4,from).hits,0,'who steps along the ledge');
  const high=struck('garden','',()=>[664,200],5,from);assert.equal(high.hits,0);assert.ok(!high.e.rise);
  const {e,log}=struck('garden','',()=>[664,232],8,from);assert.ok(log.filter(l=>l[0]==='lunge').length>=2);assert.ok(e.y<=272);
  const cut=createFoe(GARDEN.garden.enemies[0],0,GARDEN.garden);Object.assign(cut,{state:'lunge',rise:true,y:240,vy:-50,timer:9});staggerFoe(cut,1);for(let k=0;k<60;k++)stepFoe(cut,dt,{x:cut.x+300,y:263},k*dt);assert.equal(cut.y,272,'cut in the air, it falls');
});
test('v5.7: at a resting light nothing strikes, not even the end of a slide',()=>{
  const r=GARDEN.aqueduct,i=r.enemies.findIndex(e=>e.kind==='skim'),e=Object.assign(createFoe(r.enemies[i],i,r),{x:632,state:'lunge',timer:1});
  assert.ok(restful(e,r.checkpoint[0])&&restful(e,617)&&!restful(e,640));
});
