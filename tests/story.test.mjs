// v2.8: the story. What is written (memories, echoes, words), where it stands in the rooms, how it is reached and
// what the chronicle keeps. The places are checked against the rooms' real geometry and, where an ability is the
// gate, by playing the move with the engine's own platformer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDEN, ROOMS, FLOOR, ROOM_HEIGHT, geometry, makeGrid } from '../world.js';
import { MEMORIES, ECHOES, LINES, PEOPLE, CHAPTERS, EPITHETS, GATE_HINT, STAR_ROOMS, MEMORY_TOTAL, FAR_LIGHTS, LIGHT_NEEDED,
  defaultStory, sanitizeStory, memoriesHere, echoOf, needsAnswer, canName, farOpen, farLit, chronicle } from '../story.js';
import { parseGrid, createTilemap, createMoverWorld, createPlatformer, createVirtualInput } from '../engine/pixelcore.js';

const FEEL={BODY_W:10,BODY_H:18,RUN_MAX:150,RUN_ACCEL:1500,RUN_DECEL:1800,RUN_TURN:2100,JUMP_SPEED:300,GRAVITY:950,COYOTE_TIME:.11,INPUT_BUFFER:.12,MAX_FALL:330,STEP_UP:1};
/** main.js's rule for taking a memory (the keeper's body top-left at bx, by). */
const touches=(m,bx,by)=>Math.abs(bx+5-m.x)<12&&Math.abs(by+9-m.y)<26;
const worldOf=room=>createMoverWorld(createTilemap(parseGrid(makeGrid(room)),{walls:false}));
const mem=id=>MEMORIES.find(m=>m.id===id);

test('the story: twenty-one memories, three in every room, one of each time; every room has an epithet and a chapter',()=>{
  assert.equal(MEMORY_TOTAL,21);assert.equal(new Set(MEMORIES.map(m=>m.id)).size,21);
  for(const id of Object.keys(ROOMS)){
    const here=MEMORIES.filter(m=>m.room===id);
    assert.deepEqual(here.map(m=>m.era).sort(),['after','ago','night'],`${id}: one memory of each time`);
    assert.deepEqual(here.map(m=>m.id).sort(),[`${id}:a`,`${id}:b`,`${id}:c`]);
    assert.ok(EPITHETS[id]&&EPITHETS[id].length<=12,`${id}: epithet`);
    assert.equal(CHAPTERS.filter(c=>c.rooms.includes(id)).length,1,`${id}: in one chapter`);
  }
  assert.deepEqual([...STAR_ROOMS].sort(),Object.keys(ROOMS).sort());
  // how a memory is reached is when it happened (the design bot's rule)
  for(const m of MEMORIES){
    const want=m.era==='ago'?['reach']:m.era==='after'?['awake']:['touch','light'];
    assert.ok(want.includes(m.gate),`${m.id}: a memory of "${m.era}" is not reached by "${m.gate}"`);
    assert.ok(GATE_HINT[m.gate]);
  }
  // the first journey offers nine and the long night twelve: neither alone tells it all
  assert.equal(MEMORIES.filter(m=>m.gate==='reach'||m.gate==='touch').length,9);
  assert.equal(MEMORIES.filter(m=>m.gate==='light'||m.gate==='awake').length,12);
});
test('the story: every line fits the screen it is shown on',()=>{
  const plain=s=>s.replaceAll('*','');
  for(const m of MEMORIES){assert.ok(m.title.length>=4&&m.title.length<=16,`${m.id}: title "${m.title}"`);assert.ok(m.text.length>=30&&m.text.length<=64,`${m.id}: ${m.text.length} characters`);}
  assert.equal(LINES.dayPrologue.length,3);assert.equal(LINES.nightPrologue.length,3);assert.equal(LINES.dayEpilogue,undefined,'(v5.0) the day ends in the night');assert.equal(LINES.nightEpilogue.length,2);assert.equal(LINES.truth,undefined,'(v3.4) the last story is the duel');
  for(const key of ['dayPrologue','nightPrologue','nightEpilogue'])for(const line of LINES[key]){
    assert.ok(plain(line).length<=36,`${key}: "${line}" is ${plain(line).length} characters`);
    assert.equal(line.split('*').length%2,1,`${key}: unpaired emphasis in "${line}"`);
  }
  for(const [id,e] of Object.entries(ECHOES)){
    assert.ok(PEOPLE[e.who],`${id}: who is ${e.who}?`);
    for(const set of ['day','night','awake']){
      assert.equal(e[set].length,2,`${id}: two lines for ${set}`);
      for(const line of e[set])assert.ok(line.length>=12&&line.length<=40,`${id}: "${line}"`);
    }
    assert.notDeepEqual(e.day,e.awake);assert.notDeepEqual(e.night,e.awake);
  }
  // each of the four is met in at least one room
  assert.deepEqual([...new Set(Object.values(ECHOES).map(e=>e.who))].sort(),Object.keys(PEOPLE).sort());
});
test('the story: a memory floats in open air, apart from the shards, and one that needs no ability is touched from what stands under it',()=>{
  for(const m of MEMORIES){
    const room=ROOMS[m.room],P=geometry(room);
    assert.ok(m.x>=16&&m.x<=room.width-16&&m.y>=40&&m.y<FLOOR-20,`${m.id}: outside the room`);
    for(const p of P)assert.ok(m.x+6<p.x||m.x-6>p.x+p.w||m.y+6<p.y||m.y-6>p.y+p.h,`${m.id}: inside the stone at ${p.x},${p.y}`);
    for(const g of room.gems)assert.ok(Math.hypot(g[0]-m.x,g[1]-m.y)>=18,`${m.id}: on top of the shard at ${g}`);
    for(const l of room.lamps)assert.ok(Math.abs(l[0]-m.x)>12||m.y-l[1]>18||l[1]-m.y>22,`${m.id}: inside the lantern at ${l}`);
    if(room.checkpoint)assert.ok(Math.abs(room.checkpoint[0]-m.x)>16||m.y<room.checkpoint[1]-48,`${m.id}: inside the resting light`);
    if(m.gate!=='reach'){
      // standing or walking under it takes it: something holds the feet there and the keeper's middle is within reach
      const under=P.filter(p=>m.x>p.x+6&&m.x<p.x+p.w-6&&p.y>m.y);
      assert.ok(under.some(p=>touches(m,m.x-5,p.y-18)),`${m.id}: nothing under it lets the keeper touch it`);
      // (only the nearest surface below counts: a ledge in between would carry the keeper past it)
      const nearest=under.sort((a,b)=>a.y-b.y)[0];
      assert.ok(touches(m,m.x-5,nearest.y-18),`${m.id}: the first thing under it is too far below`);
    }
  }
});
test('the story: a memory of long ago cannot be taken with a plain jump on the first journey',()=>{
  // what a keeper without the wind's step or the dawn's wings stands on: the floor the room is entered on, and what a
  // jump (44 px up, 72 px across) or a drop leads to from there
  const gap=(a,b)=>Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w));
  for(const id of ['atrium','garden','archive','aqueduct','belfry']){            // (the canopy and the reservoir are themselves behind an ability)
    const room=ROOMS[id],P=geometry(room),m=MEMORIES.find(m=>m.room===id&&m.gate==='reach');
    const start=P.find(p=>p.kind==='ground'&&room.spawn[0]>=p.x&&room.spawn[0]<p.x+p.w),ok=new Set([start]);
    for(let pass=0;pass<8;pass++)for(const L of P){
      if(ok.has(L))continue;
      for(const S of ok){const rise=S.y-L.y;if(gap(S,L)<=72&&rise<=44){ok.add(L);break;}}
    }
    // from each of them a jump lifts the keeper's middle 56 px above the surface and a fall drifts at most 100 px
    for(const S of ok)assert.ok(!(m.y>S.y-56-26&&m.x>S.x-100&&m.x<S.x+S.w+100),`${m.id}: a plain jump from the surface at ${S.x},${S.y} takes it`);
  }
  // the aqueduct's is over the water: every running jump from the west bank falls short of it, water or thorns under it
  const room=ROOMS.aqueduct,m=mem('aqueduct:a');
  for(let at=150;at<=196;at+=2){
    const world=worldOf(room),p=createPlatformer(world,100,254,{feel:FEEL}),input=createVirtualInput(['left','right','up','down','jump']);
    input.hold('right');let jumped=false,got=false;
    for(let t=0;t<140&&p.body.y<300;t++){
      if(!jumped&&p.body.x>=at){input.hold('jump');jumped=true;}
      input.update();world.update(1/60);p.update(1/60,input);
      got||=touches(m,p.body.x,p.body.y);
    }
    assert.equal(got,false,`aqueduct:a is taken by a plain jump begun at x ${at}`);
  }
});
test('the story: each memory of long ago is taken by the move it asks for',()=>{
  const run=(id,x,y,script,rooms=ROOMS)=>{
    const room=rooms[id],m=MEMORIES.find(m=>m.room===id&&m.gate==='reach'),world=worldOf(room),p=createPlatformer(world,x,y,{feel:FEEL});
    const input=createVirtualInput(['left','right','up','down','jump']),s={air:false,dash:0,dashed:false};
    let got=false;
    for(let t=0;t<200&&!got;t++){
      script(t,p,input,s);
      input.update();world.update(1/60);
      if(s.dash>0){s.dash--;p.vy=0;p.body.moveX(460/60*p.facing);p.body.updateContacts();}   // the wind's step: 460 px/s for .2 s, level (main.js)
      else p.update(1/60,input);
      got=touches(m,p.body.x,p.body.y);
    }
    return got;
  };
  const airJump=(p,s,t)=>{if(!s.air&&t>8&&!p.grounded&&p.vy>=0){s.air=true;p.vy=-315;}};   // the dawn's wings at the top of the jump (main.js)
  // standing where only an ability leads
  assert.ok(run('atrium',495,174,()=>{}),'atrium:a from the gate under the rose window');
  assert.ok(run('archive',40,158,()=>{}),'archive:a from the far shelf');
  // (v5.0) the belfry's: in the well under the bell, between two of the buds that only a beat of the wings opens
  const [bx,by]=ROOMS.belfry.works.buds[2],up=mem('belfry:a');assert.ok(Math.abs(bx-up.x)<60&&touches(up,up.x-5,by-18-44),'belfry:a with a jump from an open bud');
  assert.ok(!run('belfry',666,254,(t,p,input)=>{if(t===2)input.hold('jump');}),'belfry:a is out of reach from the floor of the well');
  // (v4.6) the reservoir's: from the sill of the window, a jump out of it and the wind's step at its top; the jump alone falls short
  const out=dash=>(t,p,input,s)=>{input.hold('right');if(p.body.x>=430)input.hold('jump');if(dash&&!s.dashed&&!p.grounded&&p.vy>=-40&&p.body.x>434){s.dashed=true;s.dash=12;}};
  assert.ok(run('depths',412,198,out(true),GARDEN),'depths:a out of the window with the wind\'s step');
  assert.ok(!run('depths',412,198,out(false),GARDEN),'depths:a is not taken by the jump alone');
  // the garden's: from the ledge by the basin, a jump and the wings
  assert.ok(run('garden',362,182,(t,p,input,s)=>{if(p.body.x<400)input.hold('right');else input.release('right');if(t===2)input.hold('jump');if(t===30)input.release('jump');airJump(p,s,t);}),'garden:a with the wings');
  // the aqueduct's: from the far bank's wall, that only the raft and the wind lead to
  assert.ok(run('aqueduct',498,214,(t,p,input)=>{input.hold('left');}),'aqueduct:a from the far bank, a step off its wall');
  // the canopy's: over the gap in the floor with the wings
  assert.ok(run('canopy',350,254,(t,p,input,s)=>{input.hold('right');if(p.body.x>=368)input.hold('jump');airJump(p,s,t);}),'canopy:a with the wings');
});
test('the story: every echo sits on open floor, clear of what else can be spoken to there',()=>{
  for(const [id,room] of Object.entries(ROOMS)){
    const e=echoOf(id,{night:false,awake:false});
    assert.ok(e&&e.y===FLOOR,`${id}: an echo on the floor`);
    assert.ok(geometry(room).some(p=>p.kind==='ground'&&e.x>p.x+16&&e.x<p.x+p.w-16),`${id}: the echo has no ground`);
    // no ledge so low over it that the figure (20 px) stands in it
    for(const p of geometry(room))if(p.kind==='ledge')assert.ok(e.x+12<p.x||e.x-12>p.x+p.w||p.y+p.h<=FLOOR-36,`${id}: a ledge at ${p.x},${p.y} is over the echo`);
    const others=[...room.doors.map(d=>d.y===FLOOR?[d.x,60]:null),room.checkpoint&&[room.checkpoint[0],44],room.beacon&&[room.beacon[0],44],room.nightLore&&room.nightLore.y===FLOOR&&[room.nightLore.x,36],
      ...room.lore.filter(l=>l.y===FLOOR).map(l=>[l.x,36]),room.upgrade&&room.upgrade.y===FLOOR&&[room.upgrade.x,44],room.seal&&room.seal.y===FLOOR&&[room.seal.x,44]].filter(Boolean);
    for(const [x,keep] of others)assert.ok(Math.abs(x-e.x)>=keep,`${id}: the echo at ${e.x} is ${Math.abs(x-e.x)} px from something at ${x}`);
    for(const b of room.enemies)if(!b.fly)assert.ok(e.x<b.min-24||e.x>b.max+24,`${id}: the echo sits inside a patrol`);
    // what it says follows the room: the first journey, a dark room of the night, an awake room
    assert.equal(echoOf(id,{night:false,awake:false}).lines,ECHOES[id].day);
    assert.equal(echoOf(id,{night:true,awake:false}).lines,ECHOES[id].night);
    assert.equal(echoOf(id,{night:true,awake:true}).lines,ECHOES[id].awake);
    assert.equal(echoOf(id,{night:false,awake:true}).lines,ECHOES[id].awake);
  }
  assert.equal(echoOf('nowhere',{}),null);
});
test('the story: what can be found follows the journey, the light carried and the room\'s waking',()=>{
  const none=defaultStory(),ids=l=>l.map(m=>m.id);
  const day={night:false,far:false,awake:false,held:0},night={...day,night:true},dawn={...day,far:true};
  assert.deepEqual(ids(memoriesHere('atrium',day,none)),['atrium:a','atrium:b']);
  assert.deepEqual(ids(memoriesHere('archive',day,none)),['archive:a']);
  assert.deepEqual(ids(memoriesHere('archive',{...night,held:LIGHT_NEEDED-1},none)),['archive:a'],'(v5.0) what the day passed by is there at night');
  assert.deepEqual(ids(memoriesHere('archive',{...night,held:LIGHT_NEEDED},none)),['archive:a','archive:b']);
  assert.deepEqual(ids(memoriesHere('archive',{...night,awake:true},none)),['archive:a','archive:c']);
  // the day never shows the night's; what was found is not offered again
  assert.deepEqual(ids(memoriesHere('archive',{...day,awake:true,held:9},none)),['archive:a']);
  assert.deepEqual(ids(memoriesHere('atrium',day,{...none,memories:['atrium:a']})),['atrium:b']);
  // the morning after offers every one that is left
  const all=new Set();for(const id of Object.keys(ROOMS))for(const m of memoriesHere(id,dawn,none))all.add(m.id);
  assert.equal(all.size,MEMORY_TOTAL);
});
test('the story: a damaged or forged chronicle cannot claim what was not found, and the last story waits for all of it',()=>{
  assert.deepEqual(sanitizeStory(null),defaultStory());
  assert.deepEqual(sanitizeStory('x'),defaultStory());
  const s=sanitizeStory({memories:['atrium:a','atrium:a','atrium:d','nowhere:a',7,null],seen:['dayPrologue','dayPrologue','truth','__proto__',3],met:['sera','sera','nobody'],ended:{day:1,night:false},truth:true});
  assert.deepEqual(s.memories,['atrium:a']);
  assert.deepEqual(s.seen,['dayPrologue']);
  assert.deepEqual(s.met,['sera']);
  assert.deepEqual(s.ended,{day:false,night:false,far:false});
  // (v3.0) the far road cannot be claimed as ended without both journeys of the home garden
  assert.equal(sanitizeStory({ended:{far:true,night:true}}).ended.far,false);
  assert.equal(sanitizeStory({ended:{far:true,day:true,night:true}}).ended.far,true);
  assert.deepEqual(sanitizeStory({farMem:['salt:m','salt:m','atrium:a','nope:m',3]}).farMem,['salt:m']);
  assert.equal(s.truth,false);                                    // no answer without the night it ends
  // an ending is owed its last panel only while that journey is ended in the chronicle
  const over={ended:{day:true,night:true,far:true},truth:true};
  assert.deepEqual(sanitizeStory({owed:['far','far','day','night','x',3],...over}).owed,['far'],'(v5.0) one ending, one panel');
  assert.deepEqual(sanitizeStory({owed:'far',...over}).owed,[]);assert.deepEqual(sanitizeStory({owed:['far']}).owed,[]);
  const full={memories:MEMORIES.map(m=>m.id),seen:[],met:[],ended:{day:true,night:true},truth:false};
  // (v3.4) the question is asked by the duel that ends the long night, whatever has been remembered or whether the
  // first journey is over; it is answered once
  assert.equal(needsAnswer(sanitizeStory(full)),true);
  assert.equal(needsAnswer(sanitizeStory({...full,truth:true})),false);
  assert.equal(sanitizeStory({...full,truth:true}).truth,true);
  assert.equal(sanitizeStory({ended:{night:true},truth:true}).truth,true,'answered with no memory and no first journey');
  assert.equal(sanitizeStory({...full,truth:true,ended:{day:true,night:false}}).truth,false);
  // his name: called only with all twenty-one memories, kept only with the answer
  assert.equal(canName(sanitizeStory(full)),true);
  assert.equal(canName(sanitizeStory({...full,memories:full.memories.slice(1)})),false);
  assert.equal(sanitizeStory({...full,truth:true,named:true}).named,true);
  assert.equal(canName(sanitizeStory({...full,truth:true,named:true})),false);
  assert.equal(sanitizeStory({...full,named:true}).named,false,'no name without the answer');
  assert.equal(sanitizeStory({...full,memories:full.memories.slice(1),truth:true,named:true}).named,false,'no name without every memory');
  assert.equal(defaultStory().named,false);
  // the far road: both journeys and the answer (Q8: it splits by the answer)
  assert.equal(farOpen(sanitizeStory(full)),false);
  assert.equal(farOpen(sanitizeStory({...full,truth:true})),true);
  assert.equal(farOpen(sanitizeStory({ended:{day:false,night:true},truth:true})),false);
  // the far lighthouses: none, one for the first journey, two more for the long night, all twelve at the last story
  assert.equal(farLit(defaultStory()),0);
  assert.equal(farLit(sanitizeStory({ended:{day:true}})),1);
  assert.equal(farLit(sanitizeStory({ended:{night:true}})),2);
  assert.equal(farLit(sanitizeStory({ended:{day:true,night:true}})),3);
  assert.equal(farLit(sanitizeStory({...full,truth:true})),FAR_LIGHTS);
});
test('the story: the chronicle holds every memory once, in chapters, each room in the order it happened',()=>{
  const book=chronicle(sanitizeStory({memories:['garden:b','belfry:c']}));
  assert.deepEqual(book.map(c=>c.id),CHAPTERS.map(c=>c.id));
  const entries=book.flatMap(c=>c.entries);
  assert.equal(entries.length,MEMORY_TOTAL);assert.equal(new Set(entries.map(e=>e.id)).size,MEMORY_TOTAL);
  assert.deepEqual(entries.filter(e=>e.found).map(e=>e.id),['garden:b','belfry:c']);
  for(const c of book)for(let i=0;i<c.entries.length;i+=3)assert.deepEqual(c.entries.slice(i,i+3).map(e=>e.era),['ago','night','after']);
  for(const e of entries){assert.ok(e.title&&e.text&&e.room&&ROOMS[e.roomId]);}
  assert.ok(ROOM_HEIGHT>0);
});

// ---- v2.9: the living memory ----
import { REMARKS, CLOSING, VISIONS, VISION_SECONDS, VISION_IN, VISION_OUT, echoWord, replaySpot } from '../story.js';

test('v2.9: every memory has what its echo says of it, every room a last word, and none repeats the memory itself',()=>{
  assert.deepEqual(Object.keys(REMARKS).sort(),MEMORIES.map(m=>m.id).sort());
  assert.deepEqual(Object.keys(CLOSING).sort(),Object.keys(ROOMS).sort());
  for(const m of MEMORIES){
    const line=REMARKS[m.id];
    assert.ok(line.length>=14&&line.length<=40,`${m.id}: "${line}" is ${line.length} characters`);
    assert.notEqual(line,m.text);assert.ok(!m.text.includes(line.slice(0,12)),`${m.id}: the remark repeats the memory`);
  }
  for(const [room,line] of Object.entries(CLOSING))assert.ok(line.length>=14&&line.length<=40,`${room}: "${line}"`);
  assert.equal(new Set([...Object.values(REMARKS),...Object.values(CLOSING)]).size,28);
});
test('v2.9: a vision\'s figures stand on something, near the memory and clear of the echo and the doors (the art bot\'s rules)',()=>{
  assert.deepEqual(Object.keys(VISIONS).sort(),MEMORIES.map(m=>m.id).sort());
  assert.ok(VISION_IN+VISION_OUT<VISION_SECONDS&&VISION_SECONDS<=3.2);            // over before the memory's title is (4.2 s)
  const WHO=['folk','elder','worker','child','far','sera','mir','orin','taren'],MARKS=['rise','embers','drops','ring','close','beam','fall','cut'];
  for(const m of MEMORIES){
    const v=VISIONS[m.id],room=ROOMS[m.room],P=geometry(room),echo=ECHOES[m.room];
    assert.ok(v.cast.length>=1&&v.cast.length<=3,`${m.id}: one to three figures`);
    assert.ok(v.cast.filter(c=>['sera','mir','orin','taren'].includes(c[0])).length<=1,`${m.id}: one keeper at most`);
    for(const k of v.cast.map(c=>c[0]).filter(w=>['sera','mir','orin','taren'].includes(w)))assert.equal(k,echo.who,`${m.id}: the keeper in the vision is the room's own`);
    for(const mark of v.marks)assert.ok(MARKS.includes(mark),`${m.id}: mark ${mark}`);
    assert.equal(!!v.event,m.era==='ago'||m.id==='belfry:b',`${m.id}: the room's waking is seen for a memory of long ago only (and the bell of that night)`);
    assert.equal(!!v.dim,m.era==='night',`${m.id}: only a memory of that night sinks the light`);
    for(const [who,x,footY,act,plane] of v.cast){
      assert.ok(WHO.includes(who)&&['stand','raise','walk'].includes(act),`${m.id}: ${who} ${act}`);
      if(plane==='far'){assert.equal(who,'far');assert.equal(footY,258);continue;}
      const reach=act==='walk'?20:0;
      const deck=room.theme==='aqueduct'&&footY===118&&((x>=4&&x+reach<=332)||(x>=512&&x+reach<=room.width-8));   // the old bridge, behind the play
      const stands=P.some(p=>p.y===footY&&x>=p.x+12&&x+reach<=p.x+p.w-12);
      assert.ok(deck||stands,`${m.id}: ${who} at ${x},${footY} stands on nothing (or within 12 px of an edge)`);
      // near the memory, and never where the keeper stands to take it (a figure on another level is clear of that)
      assert.ok(Math.abs(x-m.x)<=110&&(Math.abs(x-m.x)>=14||Math.abs(footY-replaySpot(m)[1])>40),`${m.id}: ${who} is ${Math.abs(x-m.x)} px from the memory`);
      if(footY===FLOOR){
        assert.ok(Math.abs(x-echo.x)>=44,`${m.id}: ${who} is ${Math.abs(x-echo.x)} px from the echo`);
        for(const d of room.doors)if(d.y===FLOOR)assert.ok(Math.abs(x-d.x)>=28,`${m.id}: ${who} stands in the door at ${d.x}`);
        if(room.checkpoint)assert.ok(Math.abs(x-room.checkpoint[0])>=18,`${m.id}: ${who} stands in the resting light`);
      }
    }
  }
});
test('v2.9: a found memory can be seen again from a place the keeper can stand on, and E chooses it there',()=>{
  for(const m of MEMORIES){
    const [x,y]=replaySpot(m),room=ROOMS[m.room],P=geometry(room);
    // nothing else that answers E stands within 12 px of the place, on either journey: there the memory is the nearest
    // (Codex and the QA bot: under the memory itself the place lost to a door, a relic or the echo every time)
    const others=[...room.doors.map(d=>[d.x,d.y,'door']),room.checkpoint&&[...room.checkpoint,'rest'],room.beacon&&[...room.beacon,'beacon'],room.upgrade&&[room.upgrade.x,room.upgrade.y,'relic'],room.seal&&[room.seal.x,room.seal.y,'seal'],
      ...room.lore.map(l=>[l.x,l.y,'lore']),room.nightLore&&[room.nightLore.x,room.nightLore.y,'night lore'],room.shortcut&&[room.shortcut[0],room.shortcut[1],'way back'],[ECHOES[m.room].x,FLOOR,'echo'],
      ...MEMORIES.filter(o=>o.room===m.room&&o!==m).map(o=>[...replaySpot(o),o.id])].filter(Boolean);
    for(const [ox,oy,what] of others)assert.ok(Math.hypot(ox-x,oy-y)>=12,`${m.id}: its place at ${x},${y} is ${Math.hypot(ox-x,oy-y).toFixed(0)} px from the ${what}`);
    assert.ok(P.some(p=>p.y===y&&x>=p.x+6&&x<=p.x+p.w-6),`${m.id}: nothing to stand on at ${x},${y}`);
    assert.ok(!P.some(p=>!p.oneWay&&x-5<p.x+p.w&&x+5>p.x&&y-18<p.y+p.h&&y>p.y),`${m.id}: the place is inside the stone`);
    assert.ok(Math.abs(x-m.x)<=112&&y>m.y,`${m.id}: the place is ${Math.abs(x-m.x)} px aside`);
  }
});
test('v2.9: the echo answers the memory found last first, then says its last word, then is at rest',()=>{
  const s=sanitizeStory({memories:['garden:b','atrium:b','atrium:a']});
  assert.deepEqual(echoWord('atrium',s),{kind:'remark',id:'atrium:a',line:REMARKS['atrium:a']});
  s.heard.push('atrium:a');assert.equal(echoWord('atrium',s).id,'atrium:b');
  s.heard.push('atrium:b');assert.equal(echoWord('atrium',s),null);                 // two of three, both spoken of: nothing new
  assert.equal(echoWord('garden',s).id,'garden:b');assert.equal(echoWord('depths',s),null);
  const full=sanitizeStory({memories:['atrium:a','atrium:b','atrium:c'],heard:['atrium:a','atrium:b']});
  assert.equal(echoWord('atrium',full).id,'atrium:c');
  full.heard.push('atrium:c');assert.deepEqual(echoWord('atrium',full),{kind:'closing',room:'atrium',line:CLOSING.atrium});
  full.rested.push('atrium');assert.equal(echoWord('atrium',full),null);
  // what is stored cannot claim a word of a memory that was not found, nor rest for a room that is not wholly remembered
  const forged=sanitizeStory({memories:['atrium:a','atrium:b'],heard:['atrium:a','atrium:c','garden:a','x',3,'atrium:a'],rested:['atrium','garden','nowhere',7]});
  assert.deepEqual(forged.heard,['atrium:a']);assert.deepEqual(forged.rested,[]);
  // ... nor rest before the echo has spoken of all three (Codex: the last word comes after them)
  assert.deepEqual(sanitizeStory({memories:['belfry:a','belfry:b','belfry:c'],heard:['belfry:a','belfry:b'],rested:['belfry']}).rested,[]);
  assert.deepEqual(sanitizeStory({memories:['belfry:a','belfry:b','belfry:c'],heard:['belfry:c','belfry:a','belfry:b'],rested:['belfry','belfry']}).rested,['belfry']);
  assert.deepEqual(defaultStory().heard,[]);assert.deepEqual(defaultStory().rested,[]);
});

// ---- v2.10: the last story as a scene ----
import { FAR_GARDENS, NEIGHBOURS } from '../story.js';
test('v2.10: twelve far gardens that answer, what the echoes say afterwards, what the old neighbours say',async()=>{
  assert.equal(FAR_GARDENS.length,FAR_LIGHTS);assert.equal(new Set(FAR_GARDENS.map(g=>g[0])).size,12);
  for(const [name,note] of FAR_GARDENS){assert.ok(name.length>=3&&name.length<=8,`"${name}"`);assert.ok(note.length>=10&&note.length<=24&&note.endsWith('기르던 곳'),`"${note}"`);}
  assert.equal(NEIGHBOURS.length,3);for(const line of NEIGHBOURS)assert.ok(line.length>=12&&line.length<=32,`"${line}"`);
  const said=new Set();
  for(const room of Object.keys(ROOMS)){
    const after=echoOf(room,{night:true,awake:true,truth:true}).lines;
    assert.equal(after.length,3);assert.ok(after[0].length>=14&&after[0].length<=40,`${room}: "${after[0]}"`);
    assert.deepEqual(after.slice(1),ECHOES[room].awake);              // then what it said in the woken room
    assert.ok(!ECHOES[room].awake.includes(after[0])&&!ECHOES[room].day.includes(after[0]));said.add(after[0]);
    assert.equal(echoOf(room,{night:false,awake:false,truth:true}).lines,after);   // whatever the journey
  }
  assert.equal(said.size,7);
  // (v3.4) the duel's words: who speaks after each layer, and the two questions differ only by his name
  const S=await import('../story.js'),L=s=>[...s.replaceAll('*','')].length;
  assert.deepEqual(S.DUEL.layers.map(l=>l.who),['sky','taren','sera']);
  for(const l of S.DUEL.layers){assert.ok(L(l.accuse)<=40,l.accuse);assert.ok(L(l.reply)<=40,l.reply);}
  for(const k of ['start','dim','lunge','question','callName','questionNamed'])assert.ok(L(S.DUEL[k])<=40,k+': '+L(S.DUEL[k]));
  assert.ok(S.DUEL.questionNamed.includes('이안')&&!S.DUEL.question.includes('이안'));
  for(const k of ['firstLantern','meet','retreat','teach'])assert.ok(L(S.ENCOUNTER[k])<=40,k);
});

test('v3.1: what each keeper kept back is one line under the night of each room, in their own voice, and the two answers weigh the same',async()=>{
  const S=await import('../story.js'),L=s=>[...s.replaceAll('*','')].length;
  const nights=S.MEMORIES.filter(m=>m.era==='night').map(m=>m.id).sort();
  assert.deepEqual(Object.keys(S.UNDER).sort(),nights,'one line under the night of each room, and only there');
  for(const [id,line] of Object.entries(S.UNDER)){assert.ok(L(line)>=30&&L(line)<=70,id+': '+L(line));assert.ok(line!==S.MEMORIES.find(m=>m.id===id).text);}
  for(const k of ['answer','open']){
    const c=S.CHOICE[k];
    assert.ok(L(c.label)<=14&&L(c.cost)<=26&&L(c.cost)>=16&&L(c.line)<=40&&c.title.includes(' — '),k);
    assert.ok(c.cost.includes(','),k+': what it gives, and what it takes');
    assert.ok(L(S.TRUTH_END[k])<=36,k);
  }
  assert.ok(Math.abs(L(S.CHOICE.answer.cost)-L(S.CHOICE.open.cost))<=3,'the two weigh about the same on the screen');
  // the keepers are of two minds, two and two, and after each answer the two of the other mind say so
  const camps=Object.values(S.CAMP);assert.equal(camps.filter(c=>c==='answer').length,2);assert.equal(camps.filter(c=>c==='open').length,2);
  for(const k of ['answer','open']){
    const who=Object.keys(S.DISSENT[k]).sort();
    assert.deepEqual(who,Object.keys(S.CAMP).filter(w=>S.CAMP[w]!==k).sort(),k);
    for(const line of Object.values(S.DISSENT[k]))assert.ok(L(line)>=12&&L(line)<=40,line);
  }
  assert.equal(S.NEIGHBOURS_OPEN.length,3);for(const l of S.NEIGHBOURS_OPEN)assert.ok(L(l)>=12&&L(l)<=32,l);
  for(const [room,line] of Object.entries(S.AFTER_OPEN)){assert.ok(L(line)>=14&&L(line)<=40,room);assert.equal(S.echoOf(room,{truth:true,open:true}).lines[0],line);}
  for(const k of ['answer','open']){assert.ok(L(S.NAMED_END[k])<=40,k);assert.ok(L(S.NAMED_MORE[k])<=40,k);}
  // the far road where the window was opened: its keepers say so, in the dark (the far road is played at night) and by day
  for(const room of ['salt','snow','mint']){
    const shut=S.echoOf(room,{night:true,awake:false,truth:true,open:false}).lines,open=S.echoOf(room,{night:true,awake:false,truth:true,open:true}).lines;
    assert.notEqual(shut[0],open[0],room);assert.equal(open[0],S.FAR_OPEN[room].day0);assert.equal(S.echoOf(room,{night:true,awake:false,truth:true,open:true}).lines,open,room+': the same lines each time');
  }
  assert.equal(S.echoOf('mint',{night:true,awake:true,truth:true,open:true}).lines[1],S.FAR_OPEN.mint.awake1);
});
test('v3.1: the answer is kept with the last story: none before it, the window left shut for a story told before there was a question, and only those of the other mind can have said so',async()=>{
  const S=await import('../story.js'),all={memories:S.MEMORIES.map(m=>m.id),ended:{day:true,night:true}};
  assert.equal(S.sanitizeStory({...all,choice:'open'}).choice,null,'no answer without the last story');
  assert.equal(S.sanitizeStory({...all,truth:true}).choice,'answer','a story told before v3.1 kept the night the keepers chose');
  assert.equal(S.sanitizeStory({...all,truth:true,choice:'open'}).choice,'open');
  assert.equal(S.sanitizeStory({...all,truth:true,choice:'both'}).choice,'answer');
  assert.deepEqual(S.sanitizeStory({...all,truth:true,choice:'open',spoke:['sera','mir','orin','orin','x']}).spoke,['sera','orin']);
  assert.deepEqual(S.sanitizeStory({...all,truth:true,spoke:['sera','mir']}).spoke,['mir']);
  assert.equal(S.farLit(S.sanitizeStory({...all,truth:true})),12);
  assert.equal(S.farLit(S.sanitizeStory({...all,truth:true,choice:'open'})),3,'where the window was opened only the three that had answered before still burn');
  const st=S.sanitizeStory({...all,truth:true,choice:'open',spoke:['sera']});
  assert.equal(S.dissentOf('sera',st),null);assert.equal(S.dissentOf('orin',st),S.DISSENT.open.orin);assert.equal(S.dissentOf('mir',st),null);
});
test('v5.0: a window left behind by a restart cannot write the old journey back into the new one, and what was remembered stays',async()=>{
  const {joinStories,sanitizeStory}=await import('../story.js');
  const old=sanitizeStory({memories:['atrium:a'],met:['sera'],seen:['nightPrologue'],ended:{day:true,night:true},truth:true,choice:'open'}),fresh=sanitizeStory({memories:['belfry:a'],turn:1});
  for(const s of [joinStories(old,fresh),joinStories(fresh,old),joinStories(joinStories(old,fresh),old)]){assert.equal(s.turn,1);assert.equal(s.truth,false);assert.equal(s.choice,null);assert.deepEqual(s.ended,{day:false,night:false,far:false});assert.deepEqual(s.seen,['nightPrologue'],'(v5.5) a scene is seen once, not once a journey');assert.deepEqual([...s.memories].sort(),['atrium:a','belfry:a']);assert.deepEqual(s.met,['sera']);}
  const same=joinStories(old,sanitizeStory({memories:['garden:a']}));assert.equal(same.truth,true);assert.equal(same.choice,'open');
});
