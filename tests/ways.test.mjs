// v3.6 (docs/decisions/0024): rooms joined at their edges, holes that are ways, holes full of thorns, and the proof that
// nobody who drops into one at any point of the first journey is ever shut in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, CROWN, FAR_COURTS, WAY_HOME, NIGHT_KIT, rooted, fallNight, breakDawn, DEEP, HIGH, BREAKABLE, slabsOf, sealFree, heartsOf, can, ROOMS, PATHS, GARDEN, FAR, FLOOR, ROOM_HEIGHT, geometry, pitsOf, canEnter, sanitizeSave, defaultSave, lightOf, awake, gloomCount, LAMP_TOTAL, GEM_TOTAL, THORN_TOP, objective } from '../world.js';
import { EPITHETS } from '../story.js';

const OPP={left:'right',right:'left',up:'down',down:'up'};
const under=(room,x,y)=>geometry(room).find(p=>x-5<p.x+p.w&&x+5>p.x&&p.y===y);

test('v4.9: one comes out on the side opposite to the one left by; who drops in comes out of the opening itself',()=>{
  for(const [id,r] of Object.entries(WORLD))for(const d of r.doors){
    const to=WORLD[d.to],back=to.doors.find(b=>b.to===id);
    if(!back){assert.ok(r.way,`${id} -> ${d.to}: nothing leads back`);assert.equal(d.side,'right',`${id} -> ${d.to}`);continue;}   // (the road home runs one way)
    assert.equal(back.side,OPP[d.side],`${id} -> ${d.to}: left by the ${d.side}, come out by the ${back.side}`);
    const [x]=back.land;
    if(back.side==='up')assert.ok(x>back.at[0]&&x<back.at[1],`${d.to}: dropped in beside the opening`);
    if(back.side==='down'){const gap=x<back.at[0]?back.at[0]-x:x-back.at[1];assert.ok(gap>=10&&gap<=72,`${d.to}: ${gap} px from the hole they climb out of`);}
  }
  // with the last fire in hand all three courts lead to the first root of the road: from salt by its open side, from the
  // two that lie elsewhere down through its roof
  assert.deepEqual(FAR_COURTS.map(id=>[id,FAR[id].doors.length,FAR[id].doors[0].side]).sort(),[['mint',1,'left'],['salt',1,'right'],['snow',1,'down']]);
  assert.ok(FAR.windway.roof,'the road needs an opening over it');
});
test('v5.0: one world: from the beacon every room can be walked to, theme by theme, and roots lie over what is not of the hour',()=>{
  const walk=save=>{const seen=new Set(['atrium']),q=['atrium'];while(q.length)for(const d of WORLD[q.pop()].doors)if(canEnter(d,save)&&!seen.has(d.to)){seen.add(d.to);q.push(d.to);}return [...seen].sort();};
  const has={abilities:['dash','double','stomp','glide','lantern'],works:['dawnwell:light','coldnest:warm'],seals:['leaf','tide']},day=sanitizeSave(has),night=fallNight(day),dawn=breakDawn({...night,seconds:9});
  assert.deepEqual(walk(day),Object.keys(GARDEN).sort());
  assert.deepEqual(walk(night),[...Object.keys(ROOMS),...Object.keys(PATHS).filter(id=>!DEEP[id]&&!HIGH[id])].sort());
  assert.deepEqual(walk(dawn),[...Object.keys(GARDEN),...FAR_COURTS,...Object.keys(CROWN)].sort());
  for(const id of [...Object.keys(DEEP),...Object.keys(HIGH)])assert.ok(!WORLD[id].lamps.length&&!WORLD[id].gems.length,id+': something to light behind roots');
  const ways=Object.entries(WORLD).flatMap(([id,r])=>r.doors.filter(d=>d.dawn).map(d=>id+'>'+d.to));assert.deepEqual(ways.sort(),['archive>salt','belfry>mint','glassroof>outerglass','seedloft>snow','windnest>crosspipe']);
  for(const r of Object.values(WORLD))for(const d of r.doors){assert.equal(rooted(d,dawn),false);assert.ok(!(d.dawn&&d.day));if(d.dawn){assert.ok(rooted(d,day)&&rooted(d,night));if(d.side!=='up')assert.ok(d.over>18,'open to one who walks, a wall to one high up');}}
  // a night of all four abilities: the deep's holes are lidded, so nobody hangs a slab over the lid
  for(const id of Object.keys(GARDEN))assert.equal(slabsOf(id,night).length,0);
  assert.deepEqual([...NIGHT_KIT].sort(),['dash','double','glide','stomp']);assert.equal(WAY_HOME.length,3);
});
test('v3.6: every way out has its way back, and sets the keeper down on solid footing inside the room',()=>{
  for(const [id,r] of Object.entries(WORLD))for(const d of r.doors){
    assert.ok(WORLD[d.to],`${id} leads to nowhere (${d.to})`);
    if(r.way){assert.equal(d.side,'right',`${id}: the road home runs one way`);assert.equal(r.doors.length,1);continue;}   // (v3.9, tests/chase.test.mjs)
    const back=WORLD[d.to].doors.filter(b=>b.to===id);
    assert.equal(back.length,1,`${id} -> ${d.to}: one way back`);
    assert.equal(!!back[0].shortcut,!!d.shortcut,`${id} -> ${d.to}: a sluice is shut from both sides`);
    const [x,y]=d.land;
    assert.ok(under(r,x,y),`${id}: arriving from ${d.to} at ${x},${y} has nothing underfoot`);
    assert.ok(x>=30&&x<=r.width-30,`${id}: arriving from ${d.to} stands in the edge`);
    // a keeper who falls in lands where the record says: nothing catches them on the way
    if(d.side==='up')assert.ok(!geometry(r).some(p=>x-5<p.x+p.w&&x+5>p.x&&p.y<y&&p.y>d.top),`${id}: a ledge over the landing from ${d.to}`);
  }
});
test('v3.6: a hole is a way or it is full of thorns, never neither; the way covers the whole hole',()=>{
  for(const [id,r] of Object.entries(WORLD)){
    for(const p of pitsOf(r))if(p.way){assert.equal(p.way.at[0],p.x,id);assert.equal(p.way.at[1],p.x+p.w,id);}
    for(const d of r.doors)if(d.side==='down')assert.ok(pitsOf(r).some(p=>p.way===d),`${id}: a way down with no hole`);
  }
  // on the upper floor only the wind's own gate is thorns; under it there is no way further down
  const thorns=Object.entries(ROOMS).flatMap(([id,r])=>pitsOf(r).filter(p=>!p.way).map(p=>id+p.w));
  assert.deepEqual(thorns.sort(),['aqueduct296']);
  assert.ok(THORN_TOP<0,'the thorns show over the line of the floor');
});
test('v3.6: no creature starts or walks where a keeper arrives, or beside a resting light',()=>{
  for(const [id,r] of Object.entries(GARDEN))for(const e of r.enemies)if(!e.fly&&e.kind!=='pod'&&e.kind!=='bellow'){
    for(const d of r.doors)if(d.land[1]===FLOOR&&under(r,d.land[0],FLOOR)===under(r,e.x,e.y))assert.ok(d.land[0]<e.min-80||d.land[0]>e.max+80,`${id}: arriving from ${d.to} at ${d.land[0]} is beside a beat (${e.min}..${e.max})`);
    if(r.checkpoint)assert.ok(r.checkpoint[0]<e.min-59||r.checkpoint[0]>e.max+59,`${id}: a beat runs through the resting light`);
    const g=under(r,e.x,e.y);assert.ok(g&&e.min>=g.x+8&&e.max<=g.x+g.w-8,`${id}: a beat runs over a hole`);
  }
});

// ---- every state the first journey can reach. A keeper stands on a platform of a room with what they carry; a step is a
// jump measured well inside what the body does (47 px up, 99 with the wings; about 90 px across, 150 with the wind).
// (v4.0) in the high rooms a wall stands on the floor: before it and behind it are two places
// (v4.6) and in the rooms of the works: a shutter in a wall opens by itself to one who comes from its back, and to the
// wind's step from the other side; `top`: the height one must stand at to get over it. (tests/works.test.mjs plays them)
const CUT=new Map(),wind=s=>s.has.includes('dash'),flows=s=>s.has.includes('flow'),WALLS={
  archive:[{x:320,w:16,top:176,east:wind,west:s=>false}],
  cellar:[{x:128,w:16,top:-99,east:()=>true,west:wind},{x:728,w:16,top:-99,east:wind,west:()=>true}],
  depths:[{x:688,w:32,top:112,east:flows,west:flows}],
  canopy:[{x:496,w:16,top:-99,east:()=>false,west:()=>true}],   // (v4.7: the pane; the ground goes on under it)
  belfry:[{x:512,w:24,top:112,east:s=>false,west:s=>s.has.includes('double')}],   // (v4.7: out of the well on the flowers)
  deepdrain:[{x:1136,w:16,top:-99,east:()=>true,west:s=>['dash','double','stomp'].every(h=>s.has.includes(h))}],   // (v4.8: up the stones behind one's own ring; from the back the gate gives way)
};
function places(id){
  const r=GARDEN[id];if(!r.high&&!WALLS[id])return geometry(r);
  if(!CUT.has(id)){
    if(!r.high){CUT.set(id,geometry(r).flatMap(p=>{if(p.kind!=='ground')return [p];let out=[p];for(const m of WALLS[id])if(id!=='canopy')out=out.flatMap(q=>m.x>=q.x&&m.x+m.w<=q.x+q.w?[{...q,w:m.x-q.x},{...q,x:m.x+m.w,w:q.x+q.w-m.x-m.w}].filter(q=>q.w>0):[q]);return out;}));return CUT.get(id);}
    const walls=geometry(r).filter(p=>p.kind==='mass');
    CUT.set(id,geometry(r).flatMap(p=>{if(p.kind!=='ground')return [p];const m=walls.find(m=>m.y+m.h===p.y&&m.x>=p.x&&m.x+m.w<=p.x+p.w);
      return m?[[p.x,m.x],[m.x+m.w,p.x+p.w]].filter(([a,b])=>b>a).map(([a,b])=>({...p,x:a,w:b-a})):[p];}));
  }
  return CUT.get(id);
}
// what the wind adds: into a column from a place beside it, up to its top, and down from there at the leaf's own slope,
// column to column; a wall is passed only by one who is above it
function blown(r,A){
  if(!r.winds)return [];
  const gap=(a0,a1,b0,b1)=>Math.max(0,Math.max(a0,b0)-Math.min(a1,b1)),SLOPE=54/150,P=places(Object.keys(GARDEN).find(id=>GARDEN[id]===r)),walls=P.filter(p=>p.kind==='mass'),out=new Set();
  const over=(x0,x1,h)=>walls.every(m=>gap(x0,x1,m.x,m.x+m.w)>0||h<=m.y-4);
  const cols=new Set(r.winds.filter(w=>gap(A.x,A.x+A.w,w[0],w[1])<=160&&over(Math.max(A.x,Math.min(A.x+A.w,w[0])),w[0],A.y-80)));
  for(const w of cols){
    const top=w[2]+8,at=(b0,b1)=>top+gap(w[0]+8,w[1]-8,b0,b1)*SLOPE+6;
    for(const v of r.winds)if(!cols.has(v)&&at(v[0]+8,v[1]-8)<=Math.min(v[3],264)&&over(Math.min(w[0],v[0]),Math.max(w[1],v[1]),at(v[0],v[1])))cols.add(v);
    P.forEach((B,on)=>{const b0=B.x+12,b1=B.x+B.w-12;if(at(b0,b1)<=B.y&&over(Math.min(w[1],Math.max(w[0],b1)),Math.max(w[0],Math.min(w[1],b0)),top+20))out.add(on);});
  }
  return [...out];
}
function steps(s){
  // (v6.7) the silver way: every stretch of it is passed by one with the leaf, both ways, and the light is let down at its end
  // (tests/rays.test.mjs plays them); once it is down the lid of the well is open from both sides
  if(GARDEN[s.room].silver){
    const lit=s.has.includes('light'),out=GARDEN[s.room].doors.filter(d=>d.side!=='down'&&d.work!=='dawnwell:light'||lit).map(d=>{const b=GARDEN[d.to].doors.find(q=>q.to===s.room),g=under(GARDEN[d.to],...b.land);return {...s,room:d.to,on:places(d.to).findIndex(p=>p.y===g.y&&b.land[0]>p.x&&b.land[0]<p.x+p.w)};});
    if(s.room==='dawnwell'&&!lit)out.push({...s,has:[...s.has,'light'].sort()});return out;
  }
  // (v6.8) the shaded rooms: every stretch is passed by one who can lay the light down, and back again by one who cannot yet
  // (tests/dark.test.mjs plays them); the light is found in the first of them and the nest is warmed in the last
  if(GARDEN[s.room].shade){
    const lay=s.has.includes('lantern'),out=GARDEN[s.room].doors.filter(d=>d.side==='right'||lay).map(d=>{const b=GARDEN[d.to].doors.find(q=>q.to===s.room),g=under(GARDEN[d.to],...b.land);return {...s,room:d.to,on:places(d.to).findIndex(p=>p.y===g.y&&b.land[0]>p.x&&b.land[0]<p.x+p.w)};});
    if(s.room==='shadecourt'&&!lay)out.push({...s,has:[...s.has,'lantern'].sort()});
    if(s.room==='hollowlamp'&&lay&&!s.has.includes('ember'))out.push({...s,has:[...s.has,'ember'].sort()});return out;
  }
  const r=GARDEN[s.room],P=places(s.room),A=s.on===VAULT?{x:VAULTS[s.room][1],y:FLOOR,w:VAULTS[s.room][2]-VAULTS[s.room][1],h:48,kind:'ground'}:P[s.on],dash=s.has.includes('dash'),wing=s.has.includes('double'),glide=s.has.includes('glide')&&wing&&!r.deep,out=[];
  const gap=(a0,a1,b0,b1)=>Math.max(0,Math.max(a0,b0)-Math.min(a1,b1)),ok=(rise,g)=>rise<=42&&g<=72||dash&&rise<=36&&g<=152||wing&&(rise<=88&&g<=104||rise<=42&&g<=130||glide&&rise<=40&&g<=300);
  const carry={abilities:s.has.filter(h=>['dash','double','stomp','heart','glide','seedheart'].includes(h)),seals:s.has.filter(h=>h==='leaf'||h==='tide'),works:s.has.includes('light')?['dawnwell:light']:[]};
  // (v3.7) a room with rock in it: its floor is two places, before the wall and behind it; the slab joins them once broken
  const stomp=s.has.includes('stomp');
  if(VAULTS[s.room]){
    const open=s.has.includes('b:'+s.room),roof=P.findIndex(p=>p.kind==='mass'&&p.x===VAULTS[s.room][0]);
    if(s.on===VAULT){if(open&&wing)out.push({...s,on:roof});}
    else if(s.on===roof&&stomp)out.push({...s,on:VAULT,has:[...new Set([...s.has,'b:'+s.room])].sort()});
  }
  // (v3.8) the cracked toll is quieted from the ground it stands on, by one who has the stomp, the wings and the wind; tests/bell.test.mjs has its rules
  if(stomp&&wing&&dash&&r.bell&&A.y===r.bell[1]&&r.bell[0]>A.x&&r.bell[0]<A.x+A.w&&!s.has.includes('bell'))out.push({...s,has:[...s.has,'bell'].sort()});
  // (v4.0) a wall of the high rooms is not jumped over; the wind goes over it, and only for one whose leaf opens
  const walled=B=>r.high&&P.some(m=>m.kind==='mass'&&A.y-m.y>99&&(m.x>=A.x+A.w&&m.x+m.w<=B.x||m.x+m.w<=A.x&&m.x>=B.x+B.w));
  if(glide)for(const on of blown(r,A))if(on!==s.on)out.push({...s,on});
  if(r.windchimes&&glide&&A.kind==='ground'&&!s.has.includes('chimed'))out.push({...s,has:[...s.has,'chimed'].sort()});
  const shutIn=B=>(WALLS[s.room]||[]).some(m=>{const e=m.x>=A.x+A.w&&m.x+m.w<=B.x,w=m.x+m.w<=A.x&&m.x>=B.x+B.w;return (e&&!m.east(s)||w&&!m.west(s))&&A.y-m.top>(wing?88:42);});
  // the reservoir answered (tests/works.test.mjs): the raft at the far wall, the water sent on, the keeper on top of the wall
  if(s.room==='depths'&&dash&&!flows(s)&&A.y===FLOOR&&A.x<688)out.push({...s,on:P.findIndex(p=>p.kind==='mass'&&p.x===688),has:[...s.has,'flow'].sort()});
  // the channel: over it on the raft, once there is water, and only on the wind; the pier hangs too low for anything else
  if(s.room==='aqueduct'){const bank=P.findIndex(p=>p.kind==='ground'&&p.x===(A.x<352?496:0));if(A.kind==='ground'&&flows(s)&&(dash||A.x>352))out.push({...s,on:bank});}
  // (v4.7) the greenhouse answered: behind its shutter, under the broken roof
  if(s.room==='canopy'&&wing&&dash&&A.y===FLOOR)out.push({...s,on:P.findIndex(p=>p.kind==='mass'&&p.x===744&&p.y===120)},{...s,on:P.findIndex(p=>p.oneWay&&p.y===120)});
  const pier=B=>s.room==='aqueduct'&&(A.x+A.w<=352)!==(B.x+B.w<=352);
  if(s.on!==VAULT)P.forEach((B,on)=>{if(on!==s.on&&!walled(B)&&!shutIn(B)&&!pier(B)&&(B.kind!=='mass'||B.y>=184&&B.w>=32||r.high&&!!P.length||r.works&&B.w>=32)&&ok(A.y-B.y,gap(A.x,A.x+A.w,B.x,B.x+B.w)))out.push({...s,on});});
  for(const it of [r.upgrade,r.seal])if(it&&!s.has.includes(it.id)&&it.y===A.y&&it.x>A.x&&it.x<A.x+A.w&&(it.id!=='tide'||s.has.includes('bell'))&&(it.id!=='leaf'||s.has.includes('chimed'))&&(!it.needs||s.has.includes(it.needs))&&(it.id!=='heart'||s.on===VAULT))out.push({...s,has:[...s.has,it.id].sort()});
  const go=(to)=>{const b=GARDEN[to].doors.find(d=>d.to===s.room),g=under(GARDEN[to],...b.land);return {...s,room:to,on:VAULTS[to]&&b.side==='left'?VAULT:places(to).findIndex(p=>p.y===g.y&&b.land[0]>p.x&&b.land[0]<p.x+p.w)};};
  for(const d of r.doors){
    const reach=(!d.crack&&d.crack!==0||stomp)&&(d.side==='left'?A.y===FLOOR&&A.x===0&&(!VAULTS[s.room]||s.on===VAULT):d.side==='right'?A.y===FLOOR&&A.x+A.w===r.width:d.side==='down'?gap(A.x,A.x+A.w,...d.at)<=72&&A.kind==='ground'||A.x+A.w>d.at[0]&&A.x<d.at[1]
      :A.y-d.top<=(wing?88:42)&&gap(A.x,A.x+A.w,...d.at)<=20);
    if(reach&&canEnter(d,carry))out.push(go(d.to));
  }
  if(r.shortcut&&s.has.includes(r.shortcut[3])&&Math.abs(r.shortcut[1]-A.y)<1&&r.shortcut[0]>A.x-20&&r.shortcut[0]<A.x+A.w+20)out.push({...s,room:'atrium',on:0});
  return out;
}
const VAULTS={bellpit:[120,0,232],seedroot:[104,16,136],deepdrain:[240,0,288]};   // room: [the x of its roof, from, to of the floor behind the rock]
const VAULT=-1;   // (behind the rock: the bell pit's tunnel, the seed hollow's vault)
const key=s=>[s.room,s.on,s.has.join()].join('|');
test('v3.6: from every place the first journey can reach, with whatever is carried there, the way to both seals and home is open',()=>{
  const first={room:'atrium',on:0,has:[]},seen=new Map([[key(first),first]]),into=new Map(),queue=[first];
  while(queue.length){const s=queue.shift();for(const n of steps(s)){const k=key(n);if(!into.has(k))into.set(k,[]);into.get(k).push(key(s));if(!seen.has(k)){seen.set(k,n);queue.push(n);}}}
  const won=[...seen.values()].filter(s=>s.room==='atrium'&&s.on===0&&s.has.includes('leaf')&&s.has.includes('tide')).map(key);
  assert.ok(won.length,'the beacon cannot be completed');
  const good=new Set(won),back=[...won];while(back.length)for(const k of into.get(back.shift())||[])if(!good.has(k)){good.add(k);back.push(k);}
  const lost=[...seen.keys()].filter(k=>!good.has(k));
  assert.deepEqual(lost,[],'shut in');
  // the gates are still gates: nothing past the thorns without the wind, nothing over the beacon without the wings
  const states=[...seen.values()];
  for(const s of states){
    if(!s.has.includes('flow'))assert.ok(!['belfry','bellroot','culvert','canopy'].includes(s.room)&&!s.has.includes('double'),`${key(s)}: over the channel without its water`);
    if(!s.has.includes('dash'))assert.ok(!['belfry','bellroot','culvert','canopy'].includes(s.room),`${key(s)}: past the gate without the wind's step`);
    if(!s.has.includes('double'))assert.ok(s.room!=='canopy'&&!GARDEN[s.room].high&&!s.has.includes('stomp')&&!s.has.includes('leaf'),`${key(s)}: over the beacon or on the terrace without the wings`);
    // (v4.0) nothing past the wall or over the bridge without the leaf; no seal without the chimes; the nest is never come to from below
    if(!s.has.includes('glide'))assert.ok(!['mistspan','windnest','silverhall','dawnwell','shadecourt','stiltway','coldnest','leanstair','hollowlamp'].includes(s.room)&&!s.has.includes('light')&&!s.has.includes('seedheart')&&!s.has.includes('chimed'),`${key(s)}: past the wind's wall without the leaf`);
    if(!s.has.includes('light'))assert.ok(!GARDEN[s.room].shade,`${key(s)}: in the shade before the light is let down`);
    if(!s.has.includes('lantern'))assert.ok(!['stiltway','coldnest','leanstair','hollowlamp'].includes(s.room)&&!s.has.includes('ember'),`${key(s)}: past the first shaded room without the laid light`);
    if(s.has.includes('leaf'))assert.ok(s.has.includes('chimed'),`${key(s)}: the seal without its trial`);
    if(!s.has.includes('stomp'))assert.ok(!['deepdrain','echoheart','seedroot'].includes(s.room)&&!s.has.includes('tide'),`${key(s)}: in the deep without the stomp`);
  }
  assert.deepEqual([...new Set(states.map(s=>s.room))].sort(),Object.keys(GARDEN).sort(),'every place can be reached');
});
test('v3.6: a keeper with nothing who drops through the garden comes up again beside it, and every way under it lets out by a plain jump',()=>{
  const walk=(room,on,goal,has=[])=>{const seen=new Set(),q=[{room,on,has}];while(q.length){const s=q.shift();if(seen.has(key(s)))continue;seen.add(key(s));if(s.room===goal)return true;q.push(...steps(s));}return false;};
  assert.ok(walk('depths',geometry(ROOMS.depths).indexOf(under(ROOMS.depths,512,FLOOR)),'archive'));
  for(const [id,up] of [['cellar','archive'],['culvert','aqueduct'],['bellroot','belfry'],['bellpit','bellroot']]){const d=GARDEN[id].doors.find(d=>d.side==='up');assert.equal(d.to,up);assert.ok(walk(id,geometry(GARDEN[id]).indexOf(under(GARDEN[id],...d.land)),up),`${id}: no way up`);}
  // (v3.7) under the bell pit everyone has the wings and the stomp, and the climbs ask for the wings
  for(const [id,up] of [['deepdrain','culvert'],['echoheart','depths'],['seedroot','cellar']])assert.ok(walk(id,geometry(GARDEN[id]).indexOf(under(GARDEN[id],...GARDEN[id].doors.find(d=>d.side==='up').land)),up,['dash','double','stomp']),`${id}: no way up`);
});
test('v3.6: the ways under the garden are not gardens: the story\'s seven rooms, fifteen lanterns and twenty-four shards stay, and one lantern hangs in each that is open at night',()=>{
  assert.equal(Object.keys(ROOMS).length,7);assert.equal(LAMP_TOTAL,15);assert.equal(GEM_TOTAL,24);
  const all=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)),gems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  for(const [id,r] of Object.entries(PATHS)){
    assert.deepEqual([r.lamps.length,r.gems,r.path],[DEEP[id]||HIGH[id]?0:1,[],true]);assert.ok(EPITHETS[id]&&EPITHETS[id].length<=12);
    assert.ok(under(r,r.nightLore.x,FLOOR)&&under(r,...r.checkpoint)&&under(r,r.lore[0].x,FLOOR));
    if(DEEP[id]||HIGH[id]){assert.equal(sanitizeSave({room:id},'night').room,'atrium');continue;}   // (behind roots at night)
    for(const harsh of [false,true])assert.equal(gloomCount(r,{mode:'night',harsh}),1);
    // they grow lighter with every lantern lit above, and wake with the last
    const part=sanitizeSave({gems,lamps:all.slice(0,6),room:id,visited:[id]},'night'),full=sanitizeSave({gems,lamps:all,room:id},'night');
    assert.deepEqual(lightOf(part,id),[6,15]);assert.equal(awake(part,id),false);assert.equal(awake(full,id),true);
    const own=sanitizeSave({gems,lamps:[id+':0'],room:id},'night');assert.deepEqual(lightOf(own,id),[1,1]);assert.equal(awake(own,id),true,'its own lantern wakes a way');
    assert.equal(part.room,id);assert.ok(part.visited.includes(id));assert.ok(objective(part).length>0);
    assert.match(objective({...part,lamps:part.lamps}),/등불 \d+개$/);
  }
  assert.equal(sanitizeSave({room:'cellar',checkpoint:[387,254]}).room,'cellar');
  assert.deepEqual(sanitizeSave({room:'cellar',checkpoint:[387,254]}).checkpoint,[387,254]);
  assert.deepEqual(sanitizeSave({room:'cellar',checkpoint:[387,114]}).checkpoint,PATHS.cellar.spawn,'a place in the air is no checkpoint');
  assert.equal(sanitizeSave({room:'cellar'},'far').room,'cellar','(v5.0) in the morning the whole garden is there');
  assert.equal(defaultSave('day').room,'atrium');
});

test('one who falls into a lower room holding a direction still comes down on ground, not in thorns (Codex)', () => {
  for (const [id, room] of Object.entries(GARDEN)) for (const d of room.doors.filter(d => d.side === 'down')) {
    const to = GARDEN[d.to], back = to.doors.find(b => b.to === id), [x] = back.land;
    // 140 px of fall at a walk of 150 px/s: under 80 px to either side
    for (const p of pitsOf(to)) if (!p.way) assert.ok(x + 90 <= p.x || x - 80 >= p.x + p.w, `${id} to ${d.to}: ${x} is beside the thorns at ${p.x}`);
  }
});

// ---- v3.7, the deep (docs/decisions/0025)
test('v3.7: the deep holds nothing the story counts, is behind roots at night, and its slabs lie flush in the floor',()=>{
  for(const [id,r] of Object.entries(DEEP)){
    assert.deepEqual([r.lamps,r.gems,r.path],[[],[],true]);assert.ok(EPITHETS[id]&&EPITHETS[id].length<=12);
    assert.ok(under(r,...r.checkpoint));for(const l of r.lore)assert.ok(under(r,l.x,l.y));
    if(r.bell)assert.ok(under(r,...r.bell),`${id}: the bell in the air`);
    assert.equal(sanitizeSave({room:id},'night').room,'atrium');for(const hour of ['day','far'])assert.equal(sanitizeSave({room:id},hour).room,id);
  }
  for(const [id,r] of Object.entries(GARDEN))for(const [x,y,w] of r.cracks||[]){
    const flush=(px)=>geometry(r).some(p=>!p.oneWay&&p.y===y&&px>=p.x&&px<=p.x+p.w);
    assert.ok(flush(x)&&flush(x+w)&&!geometry(r).some(p=>p.y===y&&p.x<x+w&&p.x+p.w>x),`${id}: the slab at ${x}`);
  }
});
test('v3.7: what a stomp has broken stays broken, and only for one who has it, whatever the hour',()=>{
  const all=[...BREAKABLE],has={abilities:['stomp'],broken:[...all,'atrium:0','echoheart:c1',3]};
  assert.deepEqual(sanitizeSave(has).broken,all);assert.deepEqual(sanitizeSave(has).abilities,['dash','double','stomp']);
  assert.deepEqual(sanitizeSave({broken:all}).broken,[]);assert.deepEqual(sanitizeSave(has,'night').broken,all);
  const s=sanitizeSave({abilities:['stomp'],broken:['cellar:0']});
  assert.equal(slabsOf('cellar',s).length,0);assert.equal(slabsOf('depths',s).length,1);assert.equal(slabsOf('depths',sanitizeSave({},'night')).length,0);
  assert.equal(sealFree(GARDEN.echoheart,'echoheart',s),false);assert.equal(sealFree(GARDEN.echoheart,'echoheart',sanitizeSave(has)),true);
  assert.equal(heartsOf(s),5);assert.equal(heartsOf(sanitizeSave({abilities:['heart']})),6);assert.equal(heartsOf(sanitizeSave({abilities:['heart']},'night')),6);
  assert.equal(can(sanitizeSave({}),'stomp'),false);for(const hour of ['night','far'])for(const a of NIGHT_KIT)assert.equal(can(sanitizeSave({},hour),a),true,'what is found stays found');assert.equal(can(s,'stomp'),true);
});
test('v3.7: a garden finished before the deep was opened stays finished, and its seal still opens what it opened',()=>{
  const old=sanitizeSave({room:'depths',checkpoint:[831,142],abilities:['dash','double'],seals:['leaf','tide'],ended:true});
  assert.equal(old.mode,'day');assert.deepEqual(old.seals,['leaf','tide']);assert.deepEqual(old.checkpoint,[831,142]);assert.ok(canEnter(ROOMS.depths.doors.find(d=>d.to==='culvert'),old));
});
test('v4.0: in the rooms that were there before it the leaf reaches nothing the wings and the wind did not (the QA bot)',()=>{
  const reach=h=>{const has=[...h,'flow'].sort();
    const seen=new Map(),q=[{room:'atrium',on:0,has}];
    while(q.length){const s=q.shift(),k=s.room+'|'+s.on;if(seen.has(k))continue;seen.set(k,s);for(const n of steps(s))if(n.has.join()===has.join())q.push(n);}
    return [...seen.keys()].filter(k=>!GARDEN[k.split('|')[0]].high).sort();
  };
  assert.deepEqual(reach(['dash','double','glide']),reach(['dash','double']));
  assert.deepEqual(reach(['dash','double','glide','stomp']),reach(['dash','double','stomp']));
  // and the one bed of thorns that is a gate stands before the wind's step, which comes long before the leaf
  assert.deepEqual(sanitizeSave({abilities:['glide']}).abilities.includes('dash'),true);
});
test('v6.0: the end of the last way is come down by, never gone up by: nothing under it is within a jump of it',()=>{
  const r=GARDEN.glassroof,d=r.doors.find(d=>d.to==='outerglass'),lift=[...(r.winds||[]),...r.works.vents.map(v=>v.wind)];
  for(const p of geometry(r))if(p.x<d.at[1]+260&&p.x+p.w>d.at[0]-260&&p.kind!=='mass')assert.ok(p.y-d.top>168,`from ${p.x},${p.y}`);
  for(const [x0,,top] of lift)assert.ok(x0-d.at[1]>200&&top>d.top,`the wind at ${x0}`);
});
test('v6.0: where the still pictures of a room give way to each other the keeper is in both of them',()=>{
  for(const r of Object.values(CROWN))for(const [i,v] of (r.views||[]).entries()){
    assert.equal(v[2]-v[1],480);const next=r.views[i+1];if(!next)continue;      // (the seam gives ten units either way)
    assert.ok(v[0]-10<next[2]-4&&v[0]+10<next[2]+14&&v[0]+10>next[1]+8&&v[0]-10>v[1]+8,`${r.name}: ${v} and ${next}`);
  }
});
