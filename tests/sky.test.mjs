// v4.0 (docs/decisions/0028): the leaf, the columns of wind, the trial of the five chimes, the glasswing and the
// bellowbloom, and the high rooms as data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GLIDE, windAt, liftOf, mayGlide, TRIAL, CHIMES, createTrial, stepTrial, strikeChime, trialWinds, nextChime, actStart } from '../sky.js';
import { HIGH, ROOMS, GARDEN, FAR, FLOOR, ABILITIES, geometry, pitsOf, sealFree, lidOf, heartsOf, can, canEnter, sanitizeSave, objective } from '../world.js';
import { EPITHETS } from '../story.js';
import { FOE, BREATH, createFoe, stepFoe, staggerFoe, flipFoe, breathAt } from '../foes.js';

const under=(r,x,y)=>geometry(r).find(p=>x>p.x&&x<p.x+p.w&&p.y===y),nest=HIGH.windnest;
test('the leaf opens only after the wings, or in the wind; never on the ground, in a dash or a stomp, or with down held',()=>{
  const o={has:true,held:true,down:false,grounded:false,busy:false,spent:true,wind:null,vy:40};
  assert.ok(mayGlide(o));
  for(const k of ['has','held'])assert.ok(!mayGlide({...o,[k]:false}),k);
  for(const k of ['down','grounded','busy'])assert.ok(!mayGlide({...o,[k]:true}),k);
  assert.ok(!mayGlide({...o,spent:false}),'a held first jump is a jump');assert.ok(!mayGlide({...o,vy:-200}),'nor does it cut the wings short');
  assert.ok(mayGlide({...o,spent:false,vy:-200,wind:[0,1,0,1]}),'in the wind any held jump opens it');
});
test('the wind bears up under its head and gives out there; out of it the leaf only sinks, and catches a fall at once',()=>{
  const w=[100,148,80,272];
  assert.equal(windAt([w],120,200),w);assert.equal(windAt([w],99,200),null);assert.equal(windAt([w],120,60),null);
  assert.equal(liftOf(w,200).to,-GLIDE.rise);assert.ok(Math.abs(liftOf(w,80).to)<1e-9,'it hangs at the head and is not thrown out');
  assert.equal(liftOf(null,200).to,GLIDE.sink);assert.ok(liftOf(null,200,330).rate>liftOf(null,200,0).rate);
});
test('the trial: two acts, one chime after another, in the air; a fall costs the act and nothing else',()=>{
  const T=createTrial();assert.equal(CHIMES,5);assert.equal(nest.windchimes.length,CHIMES);assert.equal(nest.columns.length,CHIMES);
  assert.equal(strikeChime(T,0,true),'','not from the ground');assert.equal(strikeChime(T,1,false),'','not out of turn');
  assert.equal(strikeChime(T,0,false),'ring');assert.equal(trialWinds(T,nest.columns).length,2,'the last wind lingers for a breath');
  assert.equal(stepTrial(T,.1,false),'');assert.equal(stepTrial(T,.1,true),'drop');assert.deepEqual([T.act,T.rung,T.falls],[0,0,1]);
  strikeChime(T,0,false);assert.equal(strikeChime(T,1,false),'act');assert.equal(stepTrial(T,5,true),'','between the acts one may stand');
  assert.equal(nextChime(T),2);strikeChime(T,2,false);strikeChime(T,3,false);assert.equal(stepTrial(T,.1,true),'drop');assert.equal(T.rung,actStart(T));assert.equal(T.rung,2,'the first act is kept');
  for(const i of [2,3])strikeChime(T,i,false);assert.equal(strikeChime(T,4,false),'done');assert.equal(nextChime(T),-1);assert.deepEqual(trialWinds(T,nest.columns),[]);
});
test('after three falls the columns are half as wide again, about the same middle',()=>{
  const T=createTrial(),[a]=trialWinds(T,nest.columns);T.falls=TRIAL.ease;const [b]=trialWinds(T,nest.columns);
  assert.equal(b[1]-b[0],1.5*(a[1]-a[0]));assert.equal(b[0]+b[1],a[0]+a[1]);assert.deepEqual(b.slice(2),a.slice(2));
});
test('each chime hangs in reach over the head of its own wind, and can be come to from the one before at the leaf\'s slope',()=>{
  const slope=GLIDE.sink/150;
  nest.columns.forEach(([x0,x1,top],i)=>{const [cx,cy]=nest.windchimes[i];assert.ok(cx>x0&&cx<x1);assert.ok(Math.abs(cy-(top+8-9))<TRIAL.reachY,`chime ${i}`);});
  for(const i of [1,3,4]){const a=nest.columns[i-1],b=nest.columns[i],gap=Math.max(b[0]-a[1],a[0]-b[1],0);assert.ok(a[2]+8-11+gap*slope+12<Math.min(b[3],FLOOR),   // (the ring throws the keeper 11 px up)
    `from ${i-1} to ${i}: it comes in under the wind`);}
  assert.ok(nest.windchimes.every(([x])=>x>nest.arena[0]+20&&x<nest.arena[1]-20)&&nest.arena[1]-nest.arena[0]===480,'all in one picture');
});
test('the high rooms are behind roots at night and hold nothing the story counts',()=>{
  assert.deepEqual(Object.keys(HIGH).sort(),['coldnest','dawnwell','glassroof','hollowlamp','leanstair','mistspan','seedloft','shadecourt','silverhall','stiltway','windnest']);
  for(const [id,r] of Object.entries(HIGH)){
    assert.deepEqual([r.lamps,r.gems,r.path,r.high],[[],[],true,true]);assert.ok(EPITHETS[id]&&EPITHETS[id].length<=14,id);
    assert.ok(!FAR[id]);assert.equal(sanitizeSave({room:id},'far').room,id);assert.equal(sanitizeSave({room:id},'night').room,'atrium');assert.equal(sanitizeSave({room:id,abilities:['glide']}).room,id);
    assert.ok(under(r,...r.checkpoint),id);for(const l of r.lore)assert.ok(under(r,l.x,l.y),id);
    for(const it of [r.upgrade,r.seal])if(it)assert.ok(under(r,it.x,it.y),`${id}: ${it.id}`);
    assert.doesNotMatch(r.name,/[방실]$/);
  }
  assert.ok(!ROOMS.canopy.seal&&ROOMS.canopy.lore.some(l=>l.of==='leaf'));
  const night=sanitizeSave(null,'night');for(const [id,to] of [['canopy','glassroof'],['belfry','windnest']])assert.equal(canEnter(ROOMS[id].doors.find(d=>d.to===to),night),false);
});
test('what the sky gave is kept through the night and the morning; a second heart only by who found it',()=>{
  for(const mode of ['night','far']){for(const a of ABILITIES)assert.equal(can(sanitizeSave({abilities:ABILITIES},mode),a),true,`${mode} ${a}`);assert.equal(can(sanitizeSave({},mode),'seedheart'),false);}
  assert.equal(can(sanitizeSave({abilities:['glide']}),'glide'),true);
});
test('records: the leaf brings what comes before it; the chimes count only with it; an old seal is kept and asks for no trial',()=>{
  assert.deepEqual(sanitizeSave({abilities:['glide']}).abilities.sort(),['dash','double','glide']);
  assert.ok(sanitizeSave({abilities:['seedheart']}).abilities.includes('glide'));
  assert.equal(sanitizeSave({chimed:true}).chimed,false);assert.equal(sanitizeSave({abilities:['glide'],chimed:'yes'}).chimed,false);assert.equal(sanitizeSave({abilities:['glide'],chimed:true}).chimed,true);
  assert.equal(heartsOf(sanitizeSave({abilities:['stomp','heart','seedheart']})),7);
  const old=sanitizeSave({abilities:['dash','double'],seals:['leaf'],room:'canopy',checkpoint:[104,254]});
  assert.ok(sealFree(nest,'windnest',old));assert.equal(old.room,'canopy');assert.ok(!old.abilities.includes('glide'));
  assert.equal(sealFree(nest,'windnest',sanitizeSave({abilities:['glide']})),false);assert.equal(sealFree(nest,'windnest',sanitizeSave({abilities:['glide'],chimed:true})),true);
});
test('the skylight between the nest and the belfry is shut from both sides until the seal is won',()=>{
  const down=nest.doors.find(d=>d.side==='down'),up=ROOMS.belfry.doors.find(d=>d.to==='windnest'),none=sanitizeSave({abilities:['glide']}),won=sanitizeSave({abilities:['glide'],seals:['leaf']}),old=sanitizeSave({abilities:['dash','double'],seals:['leaf']});
  assert.ok(!canEnter(down,none)&&!canEnter(up,none)&&canEnter(down,won)&&canEnter(up,won));assert.ok(!canEnter(up,old),'an old record comes in with the leaf, or it could not go on');
  assert.deepEqual(nest.lid.slice(0,3),[down.at[0],FLOOR,down.at[1]-down.at[0]]);assert.ok(lidOf(nest,none));assert.equal(lidOf(nest,won),null);
});
test('the walls the wind goes over are higher than the wings, and the wind has 12 px to spare',()=>{
  for(const [id,top] of [['glassroof',104],['mistspan',152]]){const r=HIGH[id],m=geometry(r).find(p=>p.kind==='mass');assert.equal(m.y,top);assert.ok(FLOOR-m.y>99+16);assert.ok(r.winds.some(w=>w[2]+12<=m.y&&Math.abs((w[0]+w[1])/2-m.x)<220));}
});
test('the way is told: up through the roof before the leaf, over the bridge after it',()=>{
  const has=a=>sanitizeSave({abilities:a,seals:['tide']});
  for(const a of [[],['dash'],['dash','double','stomp'],['dash','double','stomp','glide']])assert.doesNotMatch(objective(has(a)),/서쪽|동쪽|위로|아래|둥지|온실|종탑|저장고|수로/,'what is asked is told, never where it is (v4.5)');
});
// ---- the two creatures
const flat=(x,y)=>y>=272,room={width:900,platforms:[{x:0,y:272,w:900,h:48,kind:'ground'}],doors:[],enemies:[]};
const dart=()=>createFoe({x:400,y:92,min:380,max:420,fly:true,kind:'dart'},0,room),bloom=()=>createFoe({x:400,y:272,min:400,max:400,kind:'bellow'},0,room);
function fall(hero,move=()=>{}){                                      // until it sticks: how near it came to the keeper while it was thrown
  const e=dart(),said=[];let near=999;
  for(let k=0;k<400&&e.state!=='stuck';k++){move(hero,e,k/60);const w=stepFoe(e,1/60,hero,k/60,flat);if(w)said.push(w);if(e.state==='lunge')near=Math.min(near,Math.max(Math.abs(e.x-hero.x)/17,Math.abs(e.y-hero.y)/19));}
  return {e,said,near};
}
test('the glasswing folds, follows, fixes its line for the last fifth of a second, comes down it and sticks',()=>{
  const {e,said,near}=fall({x:440,y:180,vx:0,vy:0});
  assert.deepEqual(said,['notice','windup','lock','lunge','stuck']);assert.ok(near<1,'one who stands is struck');
  assert.ok(FOE.dart.lock>=.2&&e.y>=266);let t=0;while(e.state==='stuck'){stepFoe(e,1/60,{x:440,y:180},t);t+=1/60;}assert.ok(t>1.1,'a second and more to cut it in');
});
test('one who stands and steps aside when the line is fixed is missed; one who flies on is struck, one who turns is not',()=>{
  const aside=fall({x:440,y:180,vx:0,vy:0},(h,e)=>{if(e.locked){h.vx=150;h.x+=150/60;}});assert.ok(aside.near>=1,`aside ${aside.near}`);
  const on=(turn)=>fall({x:300,y:190,vx:150,vy:0},(h,e)=>{if(turn&&e.locked)h.vx=-150;h.x+=h.vx/60;});
  assert.ok(on(false).near<1,`flying on ${on(false).near}`);assert.ok(on(true).near>=1,`turned ${on(true).near}`);
});
test('the bellowbloom only pushes: it is told, it fades out at its reach, an open leaf takes more, and nothing ends it',()=>{
  const e=bloom(),hero={x:480,y:263},said=[];for(let k=0;k<200&&e.state!=='lunge';k++){const w=stepFoe(e,1/60,hero,k/60);if(w)said.push(w);}
  assert.deepEqual(said,['notice','windup','lunge']);
  const p=breathAt(e,480,263),leaf=breathAt(e,480,263,true);assert.equal(p,BREATH.push);assert.ok(Math.abs(leaf-p*BREATH.leaf)<1e-9);assert.equal(breathAt(e,380,263),0,'not behind it');
  assert.ok(breathAt(e,400+BREATH.reach-4,263)<p*.2);assert.equal(breathAt(e,401+BREATH.reach,263),0);
  for(let k=0;k<5;k++)staggerFoe(e,1);assert.equal(e.hp,1);assert.equal(e.state,'flip');assert.equal(breathAt(e,480,263),0);assert.equal(flipFoe(bloom()),false);
  let t=0;while(e.state==='flip'){stepFoe(e,1/60,hero,t);t+=1/60;}assert.ok(t>1.9&&t<2.1);
});
test('the two are first met apart, and the first glasswing over something it can stick in',()=>{
  const r=HIGH.mistspan,b=r.enemies.find(e=>e.kind==='bellow'),d=r.enemies.filter(e=>e.kind==='dart');
  assert.ok(d[0].min-b.x>=170);assert.ok(geometry(r).some(p=>p.oneWay&&p.x<=d[0].min&&p.x+p.w>=d[0].x),'over a ledge');
  for(const id of ['mistspan','seedloft'])for(const e of HIGH[id].enemies)assert.ok(HIGH[id].doors.every(q=>Math.abs(q.land[0]-e.x)>100),id);
  assert.ok(pitsOf(r).length===3);
});
import { withSky } from '../world.js';
test('open, the leaf stays open out of the wind and under a chime\'s throw, for as long as the jump is held (Gemini)',()=>{
  const o={has:true,held:true,down:false,grounded:false,busy:false,spent:false,wind:null,vy:-130,open:true};
  assert.ok(mayGlide(o));for(const k of ['held'])assert.ok(!mayGlide({...o,[k]:false}));for(const k of ['down','grounded','busy'])assert.ok(!mayGlide({...o,[k]:true}),k);
});
test('a page of v3.9 that wrote a record of v4.0 back does not cost what the sky gave (Codex)',()=>{
  const now=sanitizeSave({room:'windnest',abilities:['stomp','heart','glide','seedheart'],seals:['tide'],gems:['garden:0'],broken:['cellar:0'],chimed:true,seconds:900,rev:100}),kept={v:1,seconds:900,sky:['glide','seedheart'],has:['dash','double','stomp','heart','tide','garden:0','cellar:0'],chimed:true};   // (as v4.0 to v4.9 wrote it)
  // what 3.9 made of it: no high rooms, no glide, no second heart, no chimed
  const {chimed,...rest}=now,old={...rest,room:'atrium',abilities:now.abilities.filter(a=>!['glide','seedheart'].includes(a)),seconds:960,rev:101};
  const back=sanitizeSave(withSky(old,kept));assert.deepEqual([...back.abilities].sort(),[...now.abilities].sort());assert.equal(back.chimed,true);assert.equal(back.rev,101);
  // another journey is not given it: begun again, or behind, or without what this one had
  for(const other of [{...old,seconds:20},{...old,abilities:['dash','double']},{...old,gems:[]},{abilities:[],seals:[],gems:[],broken:[],seconds:5}])assert.equal(withSky(other,kept),other);
  assert.equal(withSky(now,kept),now);
  for(const bad of [null,1,'x',{},{sky:1},{sky:['glide']}])assert.equal(withSky(old,bad),old);
  assert.deepEqual(sanitizeSave(withSky(old,{sky:['fly','glide'],has:[],seconds:0})).abilities.includes('fly'),false);
});
test('over thorns the glasswing finds nothing to stick in, and pulls up again (Codex)',()=>{
  const e=dart(),said=[];for(let k=0;k<400;k++){const w=stepFoe(e,1/60,{x:470,y:238,vx:0,vy:0},k/60,()=>false);if(w)said.push(w);if(e.state==='lift')break;}
  assert.ok(said.includes('lunge')&&!said.includes('stuck'));assert.equal(e.state,'lift');
});
