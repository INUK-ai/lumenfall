import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS, DEFAULT_SAVE, makeGrid, geometry, sanitizeSave, canEnter, gloomCount, FAR, FAR_COURTS, EMBER, farSpawn, FLOOR, NIGHT_KIT, rooted, fallNight, breakDawn, joinJourneys, pitsOf, WORLD, FALLEN, gemsIn, homeLamps, DEEP, HIGH } from '../world.js';
import { parseGrid, createTilemap, createMoverWorld, createPlatformer, createVirtualInput } from '../engine/pixelcore.js';

test('all saved room spawns are clear and stand on a real floor',()=>{
  for(const [id,r]of Object.entries(ROOMS)){
    const world=createMoverWorld(createTilemap(parseGrid(makeGrid(r)),{walls:false}));
    const [x,y]=r.spawn;assert.equal(world.collideRect(x,y,10,18),false,`${id}: spawn intersects terrain`);
    assert.equal(world.collideRect(x,y+18,10,1),true,`${id}: no floor below spawn`);
  }
});
test('visible solid geometry matches the collision grid',()=>{
  for(const r of Object.values(ROOMS)){
    const rows=makeGrid(r);
    for(const p of geometry(r)){
      assert.equal(p.x%8,0);assert.equal(p.y%8,0);assert.equal(p.w%8,0);assert.equal(p.h%8,0);
      assert.equal(rows[p.y/8][p.x/8],p.oneWay?'-':'#');
    }
  }
});
test('corrupted save data cannot place the player inside a wall or forge completion',()=>{
  const s=sanitizeSave({room:'atrium',checkpoint:[50,300],abilities:['double','double','fly'],seals:['leaf','leaf'],visited:['invalid'],ended:true});
  assert.deepEqual(s.checkpoint,ROOMS.atrium.spawn);assert.deepEqual(s.abilities,['dash','double']);assert.deepEqual(s.seals,['leaf']);assert.equal(s.ended,false);
  assert.equal(sanitizeSave({room:'__proto__'}).room,'atrium');
  assert.deepEqual(sanitizeSave(null),sanitizeSave(DEFAULT_SAVE));
});
test('base jump cannot clear the aqueduct; its measured arc fits ordinary ledges',()=>{
  const room=ROOMS.aqueduct,world=createMoverWorld(createTilemap(parseGrid(makeGrid(room)),{walls:false}));
  const p=createPlatformer(world,60,254,{feel:{BODY_W:10,BODY_H:18,RUN_MAX:150,JUMP_SPEED:300,GRAVITY:950}});
  const input=createVirtualInput(['left','right','up','down','jump']);
  let highest=254,furthest=60;
  input.hold('right');
  for(let i=0;i<100;i++){
    if(i===50)input.hold('jump');if(i===78)input.release('jump');input.update();world.update(1/60);p.update(1/60,input);
    highest=Math.min(highest,p.body.y);if(p.body.y<=254)furthest=Math.max(furthest,p.body.x);
  }
  assert.ok(254-highest>40&&254-highest<60,`jump height ${254-highest}`);
  assert.ok(furthest>200&&furthest<330,`base jump crossed the ability gap: ${furthest}`);
});

test('a checkpoint is accepted only where something holds the feet, and the save revision survives',()=>{
  // over the aqueduct pit: clear of terrain, but nothing underneath (a tampered or damaged save)
  assert.deepEqual(sanitizeSave({room:'aqueduct',checkpoint:[420,288]}).checkpoint,ROOMS.aqueduct.spawn);
  assert.deepEqual(sanitizeSave({room:'aqueduct',checkpoint:[420,200]}).checkpoint,ROOMS.aqueduct.spawn);
  // on the floor beside the resting light, and on a one-way ledge
  assert.deepEqual(sanitizeSave({room:'aqueduct',checkpoint:[559,254]}).checkpoint,[559,254]);
  assert.deepEqual(sanitizeSave({room:'atrium',checkpoint:[500,174]}).checkpoint,[500,174]);
  assert.equal(sanitizeSave({rev:7}).rev,7);
  assert.equal(sanitizeSave({rev:'x'}).rev,0);
});
// ---- v2.0: the long night ----
import { LAMP_TOTAL, GEM_TOTAL, defaultSave, can, returnOpen, shardsHeld, litIn, awake, bladeReaches, objective } from '../world.js';

test('the long night: a lantern costs a shard, and there is always a shard for every lantern',()=>{
  assert.equal(LAMP_TOTAL,15);assert.equal(GEM_TOTAL,24);
  assert.ok(GEM_TOTAL>=LAMP_TOTAL);
  // v2.7 (the design bot): the shards are not where the lanterns are. Three rooms cannot be woken with their own
  // shards, so light must be carried in; nothing can strand the keeper, because every door to a room with a light in it is open and
  // a shard is never destroyed (a lost one goes back to where it was found).
  const short=Object.entries(ROOMS).filter(([,r])=>r.gems.length<r.lamps.length).map(([id])=>id);
  assert.deepEqual(short,['atrium','aqueduct','depths']);
  for(const r of Object.values(ROOMS)){assert.ok(r.lamps.length>0);for(const d of r.doors)assert.ok(canEnter(d,sanitizeSave(null,'night'))||d.dawn||d.day);}
  const all=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`));
  const gems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  const full=sanitizeSave({gems,lamps:all,ended:true},'night');
  assert.equal(shardsHeld(full),GEM_TOTAL-LAMP_TOTAL);assert.equal(full.ended,true);
  for(const id of Object.keys(ROOMS))assert.ok(awake(full,id));
});
test('the long night: a forged or damaged save cannot burn a lantern without a shard or forge the dawn',()=>{
  const s=sanitizeSave({gems:['atrium:0','atrium:0','atrium:999','nowhere:1',7],lamps:['atrium:0','atrium:1','atrium:9','belfry:2'],abilities:['dash'],seals:['leaf','tide'],ended:true},'night');
  assert.equal(s.mode,'night');
  assert.deepEqual(s.gems,['atrium:0']);
  assert.deepEqual(s.lamps,['atrium:0']);                       // two real lanterns named, one shard found: one burns
  assert.ok(shardsHeld(s)>=0);
  assert.deepEqual(s.abilities,NIGHT_KIT);assert.deepEqual(s.seals,['leaf','tide']);   // (v5.0: what the day gave, and nobody comes to a night without it)
  assert.equal(s.ended,false);
  assert.equal(litIn(s,'atrium'),1);assert.equal(awake(s,'atrium'),false);
  // 14 of 15 lanterns is not the dawn
  const gems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  const most=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)).slice(1);
  assert.equal(sanitizeSave({gems,lamps:most,ended:true},'night').ended,false);
  // the first journey never reads lanterns, and its shard ids are checked against the rooms too
  const day=sanitizeSave({gems:['atrium:0','atrium:999'],lamps:['atrium:0']});
  assert.equal(day.mode,'day');assert.deepEqual(day.gems,['atrium:0']);assert.deepEqual(day.lamps,[]);
  assert.deepEqual(sanitizeSave(null,'night'),sanitizeSave(defaultSave('night'),'night'));
});
test('the long night: every way between the ten rooms of the night is open from the start; the day keeps its gates',()=>{
  const night=sanitizeSave(null,'night'),day=sanitizeSave(null);
  for(const r of Object.values(ROOMS)){
    for(const d of r.doors)assert.equal(canEnter(d,night),!d.dawn&&!d.day,d.to);
    if(r.shortcut){assert.equal(returnOpen(r,night),true);assert.equal(returnOpen(r,day),false);}
  }
  assert.ok(can(night,'dash')&&can(night,'double'));
  assert.ok(!can(day,'dash')&&!can(day,'double'));
  assert.equal(canEnter(ROOMS.atrium.doors.find(d=>d.to==='canopy'),day),false);
  assert.match(objective(night),/등불 15개$/);
  // in the atrium its one shard is spent and two lanterns are dark: the room asks for light from elsewhere (v2.7)
  assert.doesNotMatch(objective(sanitizeSave({gems:['atrium:0'],lamps:['atrium:0']},'night')),/방에서|조각/);
  assert.match(objective(sanitizeSave({room:'garden',gems:['atrium:0'],lamps:['atrium:0']},'night')),/등불 14개$/);
});
test('the long night: every lantern hangs where the blade reaches it from what stands under it',()=>{
  const night=sanitizeSave(null,'night');
  for(const [id,room] of Object.entries(WORLD).filter(([k,r])=>!FAR[k]&&r.lamps.length)){
    const lids=room.doors.filter(d=>d.side==='down'&&rooted(d,night)).map(d=>[d.at[0],FLOOR,d.at[1]-d.at[0],10]);   // (roots over a hole are ground: main.js loadRoom)
    for(const [i,lamp] of room.lamps.entries()){
      // from the floor under it, or from the nearest thing to stand on beside it: a jump, and the air jump at its top
      const stands=[...geometry(room).map(p=>[p.x,p.y,p.w]),...lids].flatMap(([x,y,w])=>{const at=Math.max(x,Math.min(x+w-10,lamp[0]-17));return y>lamp[1]&&Math.abs(at+5-lamp[0])<34?[[at,y-18]]:[];});
      let reached=false;
      for(const [x,y] of stands){
        const world=createMoverWorld(createTilemap(parseGrid(makeGrid(room)),{walls:false}));for(const l of lids)world.addSolid(...l);
        if(world.collideRect(x,y,10,18))continue;
        const p=createPlatformer(world,x,y,{feel:{BODY_W:10,BODY_H:18,RUN_MAX:150,JUMP_SPEED:300,GRAVITY:950}}),input=createVirtualInput(['left','right','up','down','jump']);let air=false;
        for(let t=0;t<90&&!reached;t++){
          if(t===2)input.hold('jump');if(t===30)input.release('jump');
          input.update();world.update(1/60);p.update(1/60,input);
          if(!air&&t>8&&p.vy>=0&&!p.grounded){air=true;p.vy=-315;}       // the air jump at the top of the first one (main.js)
          reached=bladeReaches(lamp,p.body.x,p.body.y,lamp[0]>p.body.x+5?1:-1);
        }
      }
      assert.ok(reached,`${id}:${i}: lantern at ${lamp} is out of the blade's reach`);
    }
  }
});
test('v5.0: eighteen lanterns hang and any fifteen wake the beacon; the shards that fell lie under the holes, each once',()=>{
  const night=o=>sanitizeSave({gems:every('gems'),...o},'night'),hung=Object.entries(WORLD).filter(([k])=>!FAR[k]).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`));
  assert.equal(hung.length,18);
  for(const left of [hung.slice(0,3),hung.slice(-3),[hung[2],hung[9],hung[16]]]){
    const lamps=hung.filter(l=>!left.includes(l)),s=night({lamps,ended:true});assert.equal(s.lamps.length,15);assert.equal(s.ended,true);assert.match(objective({...s,ended:false,duelWon:false}),/열다섯/);
    assert.equal(night({lamps:lamps.slice(1),ended:true}).ended,false);
  }
  const all=night({lamps:hung});assert.equal(homeLamps(all),18);assert.equal(shardsHeld(all),6);assert.equal(shardsHeld(breakDawn({...all,ended:true})),0,'in the morning no light is carried');
  // each shard lies in one room at every hour; at night those that fell lie on ground a jump from what stands there
  for(const mode of ['day','night','far']){const at=Object.keys(WORLD).flatMap(id=>gemsIn({mode},id).map(g=>g.id));assert.equal(at.length,GEM_TOTAL);assert.deepEqual([...new Set(at)].sort(),every('gems').sort());}
  for(const [g,[to,[x,y]]] of Object.entries(FALLEN)){
    assert.ok(every('gems').includes(g));assert.ok(!DEEP[to]&&!HIGH[to]);assert.ok(gemsIn({mode:'night'},to).some(v=>v.id===g));assert.ok(!gemsIn({mode:'night'},g.split(':')[0]).some(v=>v.id===g));
    const lids=WORLD[to].doors.filter(d=>d.side==='down'&&d.day).map(d=>({x:d.at[0],w:d.at[1]-d.at[0],y:FLOOR}));   // (the roots over a hole hold)
    assert.ok([...geometry(WORLD[to]),...lids].some(p=>x>=p.x+4&&x<=p.x+p.w-4&&p.y-y>=12&&p.y-y<=50),`${g}: nothing to stand on under it`);
    assert.ok(!geometry(WORLD[to]).some(p=>x>p.x-4&&x<p.x+p.w+4&&y>p.y-4&&y<p.y+p.h),`${g}: in the stone`);
  }
});
test('v2.1: an id has one spelling, so a shard or a lantern cannot be counted twice',()=>{
  const s=sanitizeSave({gems:['atrium:0','atrium:00','atrium:01','atrium:1 ','atrium:+1'],lamps:['atrium:0','atrium:00']},'night');
  assert.deepEqual(s.gems,['atrium:0']);assert.deepEqual(s.lamps,['atrium:0']);
  // fifteen spellings of one lantern are one lantern: no dawn
  const forged=Array.from({length:15},(_,i)=>'atrium:'+'0'.repeat(i+1));
  const f=sanitizeSave({gems:Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`)),lamps:forged,ended:true},'night');
  assert.equal(f.lamps.length,1);assert.equal(f.ended,false);
  // every room has a stone for the night's words, standing on ground
  for(const [id,r] of Object.entries(ROOMS))assert.ok(r.nightLore&&(!r.lore[0]||r.lore[0].x===r.nightLore.x&&r.lore[0].y===r.nightLore.y)&&geometry(r).some(p=>p.y===r.nightLore.y&&r.nightLore.x>p.x+12&&r.nightLore.x<p.x+p.w-12),`${id}: the night's stone has no ground`);
});

test('v2.7: every ledge can be climbed from something lower, and both relics stand on ground a walk and a hop reach',()=>{
  const gap=(a,b)=>Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w));
  for(const [id,room] of Object.entries(ROOMS)){
    if(room.upgrade)assert.ok(geometry(room).some(p=>p.kind==='ground'&&room.upgrade.x>p.x+16&&room.upgrade.x<p.x+p.w-16&&room.upgrade.y===p.y),`${id}: the relic does not stand on the floor`);
    if(room.works)continue;                                            // (what stands in the rooms of the works is climbed in tests/works.test.mjs and bell.js's own)
    const P=geometry(room),ok=new Set(P.filter(p=>p.kind==='ground'));
    for(let pass=0;pass<8;pass++)for(const L of P){
      if(ok.has(L))continue;
      for(const S of ok){
        const rise=S.y-L.y,g=gap(S,L);
        // a jump (47 px up) · the air jump on top of it (99) · a jump and a dash across · a drop
        if((rise>=0&&rise<=44&&g<=72)||(rise>=0&&rise<=92&&g<=110)||(rise>=-8&&rise<=40&&g<=150)||(rise<0&&g<=150)){ok.add(L);break;}
      }
    }
    for(const L of P)assert.ok(ok.has(L),`${id}: nothing leads up to the ledge at ${L.x},${L.y}`);
    // the pits of the floor: none wider than the dash carries (the aqueduct's 152 px is the widest and is the dash's own gate)
    const ground=P.filter(p=>p.kind==='ground').sort((a,b)=>a.x-b.x);
    for(let i=1;i<ground.length;i++)assert.ok(ground[i].x-(ground[i-1].x+ground[i-1].w)<=152,`${id}: a pit too wide`);
  }
});

test('v2.11: the harsh night is a choice of the night alone, never of an eased one, and the night counts its falls',()=>{
  const base={mode:'night',room:'atrium',gems:[],lamps:[]};
  assert.equal(sanitizeSave({...base,harsh:true,falls:0},'night').harsh,true);
  assert.equal(sanitizeSave({...base,harsh:true,falls:0},'night').falls,0);
  // (Codex: a harsh night with no count of falls, or a broken one, is not the game's own and counts as fallen)
  assert.equal(sanitizeSave({...base,harsh:true},'night').falls,1);
  assert.equal(sanitizeSave({...base,harsh:true,falls:'0'},'night').falls,1);
  assert.equal(sanitizeSave({...base,harsh:true,falls:NaN},'night').falls,1);
  assert.equal(sanitizeSave({...base,harsh:'yes'},'night').harsh,false);
  assert.equal(sanitizeSave({...base,harsh:true,eased:true},'night').harsh,false);
  assert.equal(sanitizeSave({...base,harsh:true,gentle:true},'night').harsh,false);
  assert.equal(sanitizeSave({...base,harsh:true,falls:4},'day').harsh,false);
  assert.equal(sanitizeSave({...base,harsh:true,falls:4},'day').falls,0);
  assert.equal(sanitizeSave({...base,falls:3.7},'night').falls,3);
  assert.equal(sanitizeSave({...base,falls:-2},'night').falls,0);
  assert.equal(sanitizeSave({...base,falls:'x'},'night').falls,0);
  assert.equal(sanitizeSave(base,'night').harsh,false);
  for(const r of Object.values(ROOMS)){assert.equal(gloomCount(r,{harsh:true}),2);assert.equal(gloomCount(r,{harsh:false}),r.gloom);}
});

// ---- v3.0: the far road
const topAt=(room,x,y)=>geometry(room).find(p=>p.y===y&&x>=p.x&&x<=p.x+p.w);
test('v3.0: each far garden has a way back, a brazier and a lighthouse on real ground',()=>{
  assert.deepEqual(Object.entries(ROOMS).flatMap(([,r])=>r.doors.filter(d=>d.dawn).map(d=>d.to)).sort(),['mint','salt']);   // (v5.0; the third lies over the seed loft: tests/ways.test.mjs)
  for(const id of FAR_COURTS){
    const r=FAR[id];
    assert.equal(r.doors.length,1);assert.equal(r.doors[0].to,{salt:'archive',mint:'belfry',snow:'seedloft'}[id]);
    assert.ok(topAt(r,r.checkpoint[0],r.checkpoint[1]),id+': the brazier stands on nothing');
    assert.ok(topAt(r,r.lighthouse[0],r.lighthouse[1]),id+': the lighthouse stands on nothing');
    assert.ok(topAt(r,r.lighthouse[0]-14,r.lighthouse[1]),id+': there is no room to stand before the lighthouse');
    assert.ok(Math.abs(r.spawn[0]-r.checkpoint[0])<60,id+': a keeper who arrives does not stand in the brazier\'s light');
    assert.equal(r.gems.length,0);assert.equal(r.enemies.length,0);
    // the grid is made of whole tiles
    for(const p of geometry(r))assert.equal((p.x%8)+(p.y%8)+(p.w%8),0,id+': a platform off the tile grid');
  }
});
test('v3.0: every ledge of a far garden can be climbed from something lower',()=>{
  const gap=(a,b)=>Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w));
  for(const id of FAR_COURTS){
    const P=geometry(FAR[id]),ok=new Set([P.find(p=>p.kind==='ground'&&p.x===0)]);
    for(let pass=0;pass<12;pass++)for(const L of P){
      if(ok.has(L))continue;
      for(const S of ok){
        const rise=S.y-L.y,g=gap(S,L);
        if((rise>=0&&rise<=44&&g<=72)||(rise>=0&&rise<=92&&g<=110)||(rise>=-8&&rise<=40&&g<=150)||(rise<0&&g<=150)){ok.add(L);break;}
      }
    }
    // (v5.9: what stands round a nook is not climbed: one comes in by its shutter, tests/lands.test.mjs)
    for(const L of P)if(L.oneWay||L.y===272)assert.ok(ok.has(L),`${id}: nothing leads to the platform at ${L.x},${L.y}`);
    const light=topAt(FAR[id],FAR[id].lighthouse[0],FAR[id].lighthouse[1]);
    assert.ok(ok.has(light),id+': the lighthouse cannot be reached from the door');
  }
});
test('v3.0: every lantern of a far garden hangs over ground and is reached by a jump and a cut, and is a place to stand again',()=>{
  for(const id of FAR_COURTS){
    const r=FAR[id];
    assert.equal(r.lamps.length,2);
    for(const [i,[x,y]] of r.lamps.entries()){
      assert.ok(topAt(r,x-12,y+58)&&topAt(r,x,y+58),`${id}: lantern ${i} hangs over no ground`);
      let reached=false;for(let up=0;up<=47;up++)if(bladeReaches([x,y],x-12-5,y+58-18-up,1))reached=true;
      assert.ok(reached,`${id}: lantern ${i} is out of the blade's reach`);
      const [sx,sy]=farSpawn({lamps:[`${id}:${i}`]},id);
      assert.ok(topAt(r,sx+5,sy+18),`${id}: under lantern ${i} there is nowhere to stand again`);
    }
    const [bx,by]=farSpawn({lamps:[]},id);
    assert.ok(topAt(r,bx+5,by+18)&&Math.abs(bx+5-r.checkpoint[0])<2,id+': the brazier is not where the keeper stands again');
  }
});
test('v4.9: a record left in a court that was laid out anew goes on by its brazier or its last lantern, not beside the lighthouse',()=>{
  const old={room:'salt',visited:['atrium','salt'],checkpoint:[1000,254]};
  for(const [room,lamps] of [['salt',[]],['salt',['salt:1']],['snow',[]],['snow',['snow:0']]]){
    const s=sanitizeSave({...old,room,visited:['atrium',room],lamps},'far');assert.equal(s.room,room);assert.deepEqual(s.checkpoint,farSpawn({lamps},room),room+lamps);assert.equal(s.laid,2);
    assert.deepEqual(sanitizeSave(s,'far').checkpoint,s.checkpoint,'and only once');
  }
  const now=sanitizeSave({...old,laid:2},'far');assert.equal(now.checkpoint[0],1000);
});
test('v3.0 (salt): every wall shelters ground, the door is sheltered, no pit is wider than a jump and a dash, and each leg fits into the still air',()=>{
  // (v4.9) it is walked westward: read it from the other end
  const S=FAR.salt,W=S.width,m=x=>W-x,r={platforms:S.platforms.map(p=>({...p,x:W-p.x-p.w})),breaks:S.breaks.map(([a,b])=>[W-b,W-a]).reverse(),spawn:[W-10-S.spawn[0]],checkpoint:[m(S.checkpoint[0])],lighthouse:[m(S.lighthouse[0])]};
  assert.equal(S.wind,1,'the wind stands against the way');assert.equal(S.doors[0].side,'right');
  const ground=r.platforms.filter(p=>p.kind==='ground').sort((a,b)=>a.x-b.x);
  for(let i=1;i<ground.length;i++)assert.ok(ground[i].x-(ground[i-1].x+ground[i-1].w)<=150,'a pit too wide for a jump and a dash');
  for(const [a,b] of r.breaks){assert.ok(b>a+40);assert.ok(ground.some(p=>a>=p.x-1&&b<=p.x+p.w),`the shelter ${a}..${b} is not over one floor`);}
  assert.ok(r.breaks[0][0]<=r.spawn[0]&&r.breaks[0][1]>r.checkpoint[0],'the door and the brazier are not behind the first wall');
  assert.ok(r.breaks.at(-1)[0]<r.lighthouse[0]-14&&r.breaks.at(-1)[1]>r.lighthouse[0]-14,'the lighthouse is not behind the last wall');
  // from the far end of one shelter to the near end of the next, at a run, with a quarter of a second for each pit on the way
  const still=EMBER.gustCycle-EMBER.gustBlow;
  for(let i=1;i<r.breaks.length;i++){
    const from=r.breaks[i-1][1],to=r.breaks[i][0],pits=ground.filter(p=>p.x>from&&p.x<=to).length;
    assert.ok((to-from)/150+pits*.25<still-.5,`the leg ${from}..${to} does not fit into ${still} s of still air with half a second to spare`);
  }
  assert.ok(EMBER.gustPush>=150&&EMBER.gustDrain*EMBER.gustBlow>=60,'a gust in the open must be worth hiding from');
});
test('v3.0 (snow): the warm stones lie on ground, the way over them never asks for more than the fire holds, and the stones do not make it whole forever',()=>{
  const r=FAR.snow;
  for(const [x,y] of r.stones)assert.ok(topAt(r,x-12,y)&&topAt(r,x+12,y),`the stone at ${x},${y} lies on nothing`);
  const low=r.stones.filter(s=>s[1]===FLOOR).map(s=>s[0]).sort((a,b)=>a-b);
  // along the ground: from the brazier's light to the first stone and from stone to stone, at a run, plus a second for a pit
  let from=r.checkpoint[0]+60;
  for(const x of low){assert.ok(((x-from)/150+1)*EMBER.snowDrain<EMBER.stoneMax+20,`the stretch to the stone at ${x} costs more than a stone gives`);from=x;}
  assert.ok(EMBER.stoneMax<EMBER.full&&EMBER.stoneCold>=8);
  assert.ok(EMBER.full/EMBER.snowDrain>4&&EMBER.full/EMBER.snowDrain<10,'open snow should put a full fire out in 4 to 10 seconds');
});
test('v3.0 (mint): every curtain stands on a ledge with room to stand and cut before it, in the order of the way',()=>{
  const r=FAR.mint;
  for(const [i,[x,y]] of r.stems.entries()){
    assert.ok(topAt(r,x,y)&&topAt(r,x-24,y),`curtain ${i} cannot be cut from where a keeper stands`);
    if(i)assert.ok(x>r.stems[i-1][0]+80,'curtains too close');
  }
  assert.ok(r.lighthouse[0]>r.stems.at(-1)[0]+40);
  assert.ok(r.moths>=6&&EMBER.clingDrain*2>=20&&EMBER.bushCuts===2);
  // the first curtain is in the brazier's light: the hill's first lesson costs nothing
  assert.ok(Math.abs(r.stems[0][0]-24-r.checkpoint[0])<60);
});
test('v3.0: the far road\'s record cannot hold more than the gardens do, and ends only with all three lighthouses',()=>{
  const s=sanitizeSave({room:'mint',visited:['salt','mint'],lit:['salt','x','salt',3],lamps:['salt:0','salt:9','atrium:0','snow:1','snow:1'],cut:['mint:8','mint:9','snow:0'],freed:99,outs:2.9,falls:-1,ended:true,gems:['atrium:0'],abilities:['dash'],gentle:1,checkpoint:[5000,5]},'far');
  assert.equal(s.mode,'far');assert.deepEqual(s.lit,['salt']);assert.deepEqual(s.lamps.filter(l=>FAR[l.split(':')[0]]),['salt:0','snow:1']);assert.equal(s.lamps.length,20,'(v5.0) and the eighteen of home burn');assert.deepEqual(s.cut,['mint:8']);
  assert.equal(s.freed,FAR.mint.moths);
  { const S0=FAR.mint.stems.length-FAR.mint.moths;                  // (v3.3) the hill's moths let go are kept by seat
    const old=sanitizeSave({freed:3},'far');assert.deepEqual(old.freedAt,[1,2,3].map(k=>'mint:'+(S0+k-1)));assert.equal(old.freed,3);
    const now=sanitizeSave({freed:1,freedAt:['mint:8','mint:8','mint:'+(S0-1),'salt:1','mint:9','x',8]},'far');
    assert.deepEqual(now.freedAt,['mint:8']);assert.equal(now.freed,1);
    assert.deepEqual(sanitizeSave({},'far').freedAt,[]); }assert.equal(s.outs,2);assert.equal(s.falls,0);assert.equal(s.ended,false);assert.equal(s.gentle,false);assert.equal(s.eased,false);
  assert.deepEqual(s.gems,['atrium:0']);assert.deepEqual(s.checkpoint,FAR.mint.spawn);
  assert.equal(sanitizeSave({visited:[...FAR_COURTS],lit:[...FAR_COURTS],outs:0},'far').ended,true);
  // (Codex) a lighthouse of a garden never entered is not lit; with something lit, a missing count of outs is not "never"
  assert.deepEqual(sanitizeSave({lit:['salt','snow']},'far').lit,[]);
  assert.equal(sanitizeSave({visited:['salt'],lit:['salt']},'far').outs,1);
  assert.equal(sanitizeSave({visited:['salt'],lit:['salt'],outs:-3},'far').outs,1);
  assert.equal(sanitizeSave({visited:['salt'],lit:['salt'],outs:0},'far').outs,0);
  assert.equal(sanitizeSave({},'far').outs,0);
  assert.equal(sanitizeSave({room:'garden'},'far').room,'garden');
  assert.equal(sanitizeSave({eased:true},'far').eased,true);
  // the rules the other journeys share with it
  const far=sanitizeSave({visited:['snow'],lit:['snow'],outs:0},'far');
  assert.equal(shardsHeld(far),0);assert.equal(awake(far,'snow'),true);assert.equal(awake(far,'salt'),false);assert.equal(awake(far,'atrium'),true);
  for(const r of Object.values(ROOMS))for(const d of r.doors)assert.equal(canEnter(d,far),!d.work,d.to);   // (v6.7: the well opens from within)
  assert.equal(gloomCount(FAR.mint,far),0);
  // and a save of another journey is not read as one of this
  assert.equal(sanitizeSave({mode:'far',lit:[...FAR_COURTS],ended:true},'night').mode,'night');
});
test('v3.4: the night keeps the duel: the meeting after seven lanterns, the words shown, the losses, the win and the stopped clock',async()=>{
  const W=await import('../world.js');
  const lamps=Object.entries(W.ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)),gems=Object.entries(W.ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  const all=W.sanitizeSave({gems,lamps,met:true,duelSeen:5,duelLost:2.7,duelWon:true,stopped:301.9},'night');
  assert.equal(all.met,true);assert.equal(all.duelSeen,5);assert.equal(all.duelLost,2);assert.equal(all.duelWon,true);assert.equal(all.stopped,301);
  assert.equal(all.ended,false,'won is not ended: the answer may still be owed');
  // none of it before all fifteen lanterns burn (the meeting: before seven), and nothing out of range
  const few=W.sanitizeSave({gems,lamps:lamps.slice(0,6),met:true,duelSeen:5,duelLost:2,duelWon:true,stopped:30},'night');
  assert.deepEqual([few.met,few.duelSeen,few.duelLost,few.duelWon,few.stopped],[false,0,0,false,0]);
  assert.equal(W.sanitizeSave({gems,lamps:lamps.slice(0,7),met:true},'night').met,true);
  const odd=W.sanitizeSave({gems,lamps,duelSeen:99,duelLost:-3,duelWon:'yes',stopped:'x'},'night');
  assert.deepEqual([odd.duelSeen,odd.duelLost,odd.duelWon,odd.stopped],[15,0,false,0]);
  assert.equal(W.sanitizeSave({gems,lamps,ended:true},'night').duelWon,true,'a night that ended was won');
  assert.equal(W.sanitizeSave({met:true},'day').met,undefined,'the first journey has no duel');
  // the duel's numbers (docs/decisions/0010): three nights, the harsh one with a smaller beacon, M3 only in the last layer
  for(const k of ['gentle','normal','harsh'])for(const f of ['orbit','reach','whiff','heavier','fold','charge','m1','high','m2Reach','m3Reach','m3','beacon','rest'])assert.ok(Number.isFinite(W.DUEL_RULES[k][f]),k+'.'+f);
  assert.deepEqual(W.DUEL_LAYERS.map(l=>l.opens),['m1','m2','m3']);
  assert.ok(W.DUEL_RULES.harsh.beacon<W.DUEL_RULES.normal.beacon);
  assert.equal(W.DUEL_RULES.gentle.heavier,0,'the gentle night forgives haste');
  // the far road where the window was opened: darker, and the fire cools faster (Q8)
  assert.ok(W.FAR_DARK.open>W.FAR_DARK.answer);
  assert.equal(W.emberFor('answer'),W.EMBER);assert.ok(W.emberFor('open').gustDrain>W.EMBER.gustDrain&&W.emberFor('open').snowDrain>W.EMBER.snowDrain&&W.emberFor('open').mothHit>W.EMBER.mothHit);
});
test('v3.4: with all fifteen burning the line points to the beacon and him; once he is won, to the answer',()=>{
  const lamps=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)),gems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  const all=sanitizeSave({gems,lamps},'night'),won=sanitizeSave({gems,lamps,duelWon:true},'night');
  assert.match(objective(all),/장미창 아래에서 그가 기다립니다/);assert.ok(!won.ended&&won.duelWon);
  assert.match(objective(won),/^그가 답을 기다립니다/);
  assert.match(objective(won,true),/^이안이 답을 기다립니다/,'once the keeper can call him by his name, the line does too (the world bot)');
  assert.match(objective(sanitizeSave({gems,lamps,ended:true},'night')),/긴 밤이 끝났습니다/);
});
test('v3.4: the scrap of his cloak is kept in the night save only where it can lie, and a night of v3.3 reopened for its duel stays counted',()=>{
  const lamps=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)),gems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  const seven=lamps.slice(0,7),base={gems,lamps:seven,met:true};
  assert.deepEqual(sanitizeSave({...base,scrap:{room:'aqueduct',x:691.4,read:1}},'night').scrap,{room:'aqueduct',x:691,read:false});
  assert.deepEqual(sanitizeSave({...base,scrap:{room:'aqueduct',x:691,read:true}},'night').scrap,{room:'aqueduct',x:691,read:true});
  for(const scrap of [{room:'atrium',x:300},{room:'nowhere',x:300},{room:'aqueduct',x:-4},{room:'aqueduct',x:99999},{room:'aqueduct',x:'300'},'aqueduct',null])
    assert.equal(sanitizeSave({...base,scrap},'night').scrap,null,JSON.stringify(scrap));
  assert.equal(sanitizeSave({gems,lamps:seven,scrap:{room:'aqueduct',x:300}},'night').scrap,null,'no scrap without the meeting');
  assert.equal(sanitizeSave({...base,scrap:{room:'aqueduct',x:300}},'day').scrap,undefined,'the first journey has none');
  assert.equal(sanitizeSave({gems,lamps,tallied:true},'night').tallied,true);
  assert.equal(sanitizeSave({gems,lamps:seven,tallied:true},'night').tallied,false,'only a night of fifteen lanterns was ended and counted');
  assert.equal(sanitizeSave({gems,lamps,tallied:'yes'},'night').tallied,false);
});

// ---- v5.0, one journey (docs/decisions/0041)
const every=k=>Object.entries(ROOMS).flatMap(([id,r])=>r[k].map((_,i)=>`${id}:${i}`));
test('v5.0: the night falls: what the keeper is stays, the shards go back to where they lay, and the harsh night can be chosen',()=>{
  const day=sanitizeSave({abilities:['dash','double','stomp','glide','heart'],seals:['leaf','tide'],gems:['atrium:0','belfry:1'],works:['flow'],broken:['cellar:0'],chimed:true,seconds:812,rev:40,visited:['atrium','belfry','cellar'],room:'atrium'});
  const n=fallNight(day);
  assert.equal(n.mode,'night');assert.deepEqual([...n.abilities].sort(),[...day.abilities].sort());assert.deepEqual(n.gems,[]);assert.deepEqual(n.past,{day:812,gems:['atrium:0','belfry:1']});assert.equal(n.seconds,0);
  assert.deepEqual(n.visited,day.visited);assert.ok(n.works.includes('flow')&&n.broken.includes('cellar:0')&&n.chimed);
  assert.deepEqual(sanitizeSave(JSON.parse(JSON.stringify(n))),n,'read back as it was written, whatever hour is asked');
  assert.equal(sanitizeSave({...n,harsh:true}).harsh,true);
});
test('v5.0: morning: every way is free, the fifteen burn on, what either hour found is found',()=>{
  const n=sanitizeSave({mode:'night',gems:every('gems').slice(0,16),lamps:every('lamps'),duelWon:true,ended:true,gentle:true,seconds:400,past:{day:812,gems:['canopy:0','nowhere:1']}}),d=breakDawn(n);
  assert.equal(d.mode,'far');assert.equal(d.ended,false);assert.equal(d.gentle,true);assert.deepEqual(d.past,{day:812,gems:['canopy:0'],night:400,marks:[]});
  assert.equal(new Set(d.gems).size,d.gems.length);assert.ok(d.gems.includes('canopy:0')&&n.gems.every(g=>d.gems.includes(g)));
  assert.ok(every('lamps').every(l=>d.lamps.includes(l)));assert.equal(d.lit.length,0);
  for(const r of Object.values(ROOMS))for(const w of r.doors)assert.ok((w.work||canEnter(w,d))&&!rooted(w,d));
  assert.deepEqual(sanitizeSave(JSON.parse(JSON.stringify(d))),d);
});
test('v5.0: the three records of before are one, from the hour that was got furthest in, and nothing found in any is lost',()=>{
  const story=(o={})=>({ended:{day:false,night:false,far:false,...o},truth:!!o.night});
  const D={room:'garden',gems:['garden:0'],abilities:['dash'],seconds:100,visited:['atrium','garden']},done={...D,abilities:['dash','double','stomp','glide','heart'],seals:['leaf','tide'],ended:true};
  const N={gems:every('gems').slice(0,6),lamps:every('lamps').slice(0,4),seconds:50,visited:['atrium','canopy']},F={visited:['atrium','salt'],lit:['salt'],lamps:['salt:0'],seconds:30,outs:0};
  assert.equal(joinJourneys({},story()),null);
  let s=joinJourneys({day:D},story());assert.equal(s.mode,'day');assert.equal(s.room,'garden');assert.deepEqual(s.abilities,['dash']);
  s=joinJourneys({day:D,night:N},story());assert.equal(s.mode,'day','the garden of the day is still being walked');assert.ok(s.visited.includes('canopy'));
  s=joinJourneys({day:done},story({day:true}));assert.equal(s.mode,'night');assert.deepEqual(s.past,{day:100,gems:['garden:0']});assert.ok(s.abilities.includes('heart'));
  s=joinJourneys({day:done,night:N},story({day:true}));assert.equal(s.mode,'night');assert.equal(s.lamps.length,4);assert.deepEqual(s.gems,N.gems);
  s=joinJourneys({night:N},story());assert.equal(s.mode,'night');
  // (Gemini) what was opened and broken by day stays so beside an old night that knew nothing of it; a night with shards and
  // no lantern yet is a night begun; one walked further than the day is gone on with; its marks come along
  const opened={...done,works:['cellar:0','aqueduct:0'],broken:['cellar:0','depths:0'],chimed:true};
  for(const [night,far] of [[{...N,works:[],broken:[],chimed:false},null],[{...N,ended:true},{...F,works:[],broken:[]}]]){s=joinJourneys({day:opened,night,far},story({day:true,night:!!far}));for(const k of ['cellar:0','aqueduct:0'])assert.ok(s.works.includes(k),k);assert.ok(s.broken.includes('depths:0'));assert.equal(s.chimed,true);}
  s=joinJourneys({day:done,night:{...N,lamps:[],harsh:true}},story({day:true}));assert.equal(s.mode,'night');assert.deepEqual(s.gems,N.gems);assert.equal(s.harsh,true);
  s=joinJourneys({day:D,night:{...N,gems:every('gems'),lamps:every('lamps').slice(0,14),seconds:600}},story());assert.equal(s.mode,'night');assert.equal(s.lamps.length,14);
  const over={...N,gems:every('gems'),lamps:every('lamps'),ended:true,duelWon:true,harsh:true,falls:0,seconds:900};
  for(const far of [null,F]){s=joinJourneys({day:done,night:over,far},story({day:true,night:true}));assert.equal(s.mode,'far');assert.deepEqual(s.past.marks,['harsh','wick','nine']);}
  s=joinJourneys({day:done,night:{...N,ended:false}},story({day:true,night:true}));assert.equal(s.mode,'far');assert.ok(!s.past.marks?.length,'no mark for a night that was not ended');
  // answered, with the day hardly begun: on from the morning (the design bot found it thrown back to the day)
  s=joinJourneys({day:D,night:{...N,ended:true}},story({night:true}));assert.equal(s.mode,'far');assert.ok(s.gems.includes('garden:0')&&N.gems.every(g=>s.gems.includes(g)));
  s=joinJourneys({day:done,night:N,far:F},story({day:true,night:true}));assert.equal(s.mode,'far');assert.deepEqual(s.lit,['salt']);assert.ok(s.lamps.includes('salt:0')&&s.gems.includes('garden:0'));
  for(const junk of [1,'x',[],{gems:7,visited:'no',lamps:{}}])assert.ok(joinJourneys({day:junk||null,night:junk,far:junk},story({night:true}))!==undefined);
});
test('v5.0: a ledge high beside a way to the far gardens leads into the wall, and the walk is never over it',()=>{
  for(const id of ['archive','belfry']){const r=ROOMS[id],d=r.doors.find(d=>d.dawn);assert.ok(d.land[1]>d.over+18,id);
    for(const p of geometry(r))if((d.side==='left'?p.x<=8:p.x+p.w>=r.width-8)&&p.y<FLOOR)assert.ok(p.y<=d.over,`${id}: the ledge at ${p.y} walks out over the roots`);}
});
