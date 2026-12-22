// The first journey, walked from a fresh record to its ending with real inputs only (v2.11). The long night has had
// such a bot since v2.3 (qa-play.js); the first journey had none, so its length and what it costs were never measured.
// No warp, no teleport, no injected abilities, no invulnerability: the bot holds and taps the actions a player has.
// What it is NOT (Codex's review): a player. It steps the simulation one tick at a time, reads exact positions and
// speeds and the rooms' geometry, never hesitates over where to go, and runs in test mode, where the opening and
// closing words are not shown. Its numbers are a route simulation: a floor for the time (read it as 1.8 to 2.5 times
// longer for a first-time player, as for the night's bot) and a floor for the cost.
(async()=>{
  const W=await import('/world.js'),ROOMS=W.ROOMS,log=[],results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const S=()=>__px.state(),save=()=>__lumen.save;
  let ticks=0,lastX=0,lastY=0,health=5,roomId=null,lastCut=-99,fallen=S().fallen;
  const M={by:{creature:0,fall:0},hits:0,deaths:0,rooms:{},got:{},shards:0};
  const watch=()=>{
    const s=S();
    if(s.room!==roomId){roomId=s.room;M.rooms[roomId]=M.rooms[roomId]||{hearts:0,seconds:0,visits:0};M.rooms[roomId].visits++;health=s.health;}
    if(s.health<health){
      M.hits+=health-s.health;M.rooms[roomId].hearts+=health-s.health;
      const near=s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-lastX-5,a.y-lastY-9)-Math.hypot(b.x-lastX-5,b.y-lastY-9))[0];
      M.by[!near||Math.hypot(near.x-lastX-5,near.y-7-lastY-9)>60?'fall':'creature']++;
    }
    // a knock-out sets the hearts back to five: its own cost is what was left (Codex: it was not counted)
    if(s.fallen>fallen){M.deaths+=s.fallen-fallen;fallen=s.fallen;M.hits+=health;M.rooms[roomId].hearts+=health;M.by.creature++;}
    lastX=s.x;lastY=s.y;health=s.health;
    for(const a of [...s.abilities,...s.seals])if(!(a in M.got))M.got[a]=+(ticks/60).toFixed(0);
    M.shards=s.gems;
    const r=M.rooms[roomId];r.seconds=+((r.seconds*60+1)/60).toFixed(3);
    return s;
  };
  const step=(n=1)=>{let s;for(let i=0;i<n;i++){__px.step(1);ticks++;s=watch();}return s;};
  const rel=()=>__px.input.releaseAll(),tap=(a,n=2)=>__px.input.tap(a,n);
  const grounds=id=>ROOMS[id].platforms.filter(p=>p.kind==='ground');
  const floorAt=(id,x)=>grounds(id).some(p=>x>=p.x&&x<p.x+p.w);
  const land=(max=140)=>{for(let k=0;k<max;k++){if(step().grounded)return true;}return false;};
  // a person looks before acting: 1.5 s on entering a room, 0.6 s before a climb
  const HUMAN=!new URLSearchParams(location.search).has('swift'),think=n=>{if(HUMAN){rel();step(n);}};
  /** Cut whatever stands in the way at the keeper's height; @returns whether to stand and let it come into the blade. */
  // ?passive: the same route without ever lifting the blade (what the garden costs someone who only walks)
  const PASSIVE=new URLSearchParams(location.search).has('passive');
  function fend(s,dir){
    if(PASSIVE)return false;
    const hx=s.x+5;let wait=false;
    for(const e of s.enemies){
      if(e.hp<=0)continue;
      const ex=(e.x-hx)*dir,ey=Math.abs((e.fly?e.y:e.y-7)-(s.y+9));
      if(ex>-4&&ex<40&&ey<24&&ticks-lastCut>17){tap('attack');lastCut=ticks;}
      if(ex>-4&&ex<48&&ey<24)wait=true;
    }
    return wait;
  }
  /** Walk along the floor to x (the keeper's middle): jump the pits, dash over the wide one, cut what stands in the way. */
  function walkTo(tx,tol=3,max=1500){
    const id=S().room;
    for(let k=0;k<max;k++){
      const s=S();if(s.room!==id)return false;
      const hx=s.x+5,d=tx-hx;
      if(Math.abs(d)<=tol&&s.grounded){rel();return true;}
      const dir=d>0?1:-1;__px.input.release(dir>0?'left':'right');__px.input.hold(dir>0?'right':'left');
      if(fend(s,dir)&&s.grounded){__px.input.release(dir>0?'right':'left');step();continue;}
      if(s.grounded&&s.y===254&&!floorAt(id,hx+dir*9)){              // the floor ends under the next step: how far is the next bank
        let gap=0;while(gap<260&&!floorAt(id,hx+dir*(9+gap)))gap+=4;
        if(gap<260){tap('jump',gap>100?28:24);if(gap>100){step(15);tap('dash');}step(gap>100?40:8);continue;}
      }
      step();
    }
    rel();return false;
  }
  /** Walk along a ledge to x: no pits are looked for (a ledge has no floor under it), the bot just stops at x. */
  function walkOn(tx,tol=3,max=400){
    const id=S().room,y0=S().y;
    for(let k=0;k<max;k++){
      const s=S();if(s.room!==id)return false;
      const hx=s.x+5,d=tx-hx;
      if(Math.abs(d)<=tol&&s.grounded){rel();return true;}
      if(s.grounded&&s.y>y0+6){rel();return false;}                    // walked off it
      const dir=d>0?1:-1;__px.input.release(dir>0?'left':'right');__px.input.hold(dir>0?'right':'left');
      if(fend(s,dir)&&s.grounded){__px.input.release(dir>0?'right':'left');step();continue;}
      step();
    }
    rel();return false;
  }
  /** From where the keeper stands onto the ledge whose top is at (tx, ty): a jump toward it, the air jump at its top
   *  when the feet are still under the ledge, then steer to tx and land. */
  function jumpOnto(tx,ty,max=150){
    let air=0;rel();__px.input.hold('jump');                           // (held and let go by hand: a second press needs the key up first)
    for(let k=0;k<max;k++){
      const s=S(),hx=s.x+5,d=tx-hx;
      if(Math.abs(d)>3){__px.input.release(d>0?'left':'right');__px.input.hold(d>0?'right':'left');}else{__px.input.release('left');__px.input.release('right');}
      if(k===24&&!air)__px.input.release('jump');
      if(k>6&&!s.grounded&&s.vy>=-10&&!air&&s.y+18>ty-1&&s.abilities.includes('double')){__px.input.release('jump');step();__px.input.hold('jump');air=k;}
      if(air&&k===air+18)__px.input.release('jump');
      step();
      if(k>8&&S().grounded)break;
    }
    rel();step(2);
    return S().grounded&&Math.abs(S().y+18-ty)<=1;
  }
  /** Down through the ledge the keeper stands on (down + jump), to the floor. */
  function descend(){
    for(let t=0;t<4&&S().y<254;t++){rel();__px.input.hold('down');tap('jump',3);step(6);rel();land();}
    return S().y===254;
  }
  function door(to){
    const id=S().room,d=ROOMS[id].doors.find(d=>d.to===to);
    for(let t=0;t<4;t++){
      if(S().room===to)break;
      if(d.y<W.FLOOR&&S().y>d.y-10){                                 // a door on a ledge: under it, then the air jump onto the ledge
        if(!walkTo(d.x-6,3))continue;
        think(36);rel();tap('jump',28);step(20);rel();step(9);tap('jump',20);step(24);land();
        if(S().y>d.y-10)continue;
      }else if(S().y<254&&d.y===W.FLOOR){if(!descend())continue;if(!walkTo(d.x,6))continue;}
      else if(d.y===W.FLOOR){if(!walkTo(d.x,6))continue;}
      rel();tap('interact');
      for(let k=0;k<220&&S().room!==to;k++)step();
      step(20);
    }
    if(S().room===to)think(90);
    return S().room===to;
  }
  /** A relic on the floor is taken by walking onto it. */
  function relic(id){
    const u=ROOMS[S().room].upgrade;
    for(let t=0;t<3&&!S().abilities.includes(id);t++){walkTo(u.x,4);step(20);}
    think(60);
    return S().abilities.includes(id);
  }
  /** Up a room's ledges, one hop after another: [walk to x on what the keeper stands on, then onto the ledge at (tx, ty)]. */
  function climb(hops){
    for(const [from,tx,ty] of hops){
      let ok=false;
      for(let t=0;t<4&&!ok;t++){
        const onFloor=S().y===254;
        if(!(onFloor?walkTo(from,3):walkOn(from,3))){log.push(`   walk to ${from} failed: x${Math.round(S().x)} y${Math.round(S().y)}`);if(!onFloor&&S().y===254)return false;continue;}
        think(36);ok=jumpOnto(tx,ty);
        if(!ok)log.push(`   hop ${from}>${tx},${ty} missed: x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health} enemies ${S().enemies.filter(e=>e.hp>0).map(e=>Math.round(e.x)+','+Math.round(e.y)).join(' ')}`);
        if(!ok&&S().y===254&&!onFloor)return false;                    // fell to the floor: the whole climb again
      }
      if(!ok)return false;
    }
    return true;
  }
  function seal(id,hops,x,backX){
    let ok=false;
    for(let t=0;t<4&&!ok;t++){
      if(S().y<254&&!S().seals.includes(id))descend();
      if(!climb(hops))continue;
      walkOn(x,4);step(20);ok=S().seals.includes(id);
    }
    if(!ok)return false;
    think(60);
    // the way back to the beacon opens beside the seal
    for(let t=0;t<3&&S().room!=='atrium';t++){walkOn(backX,5);rel();tap('interact');for(let k=0;k<220&&S().room!=='atrium';k++)step();step(20);}
    if(S().room==='atrium')think(90);
    return S().room==='atrium';
  }
  const go=(what,ok)=>{log.push(`${(ticks/60).toFixed(0)}s ${what}: ${ok?'ok':'FAILED'} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health}`);return ok;};

  __px.pause(true);
  document.getElementById('confirm-restart').click();step(2);
  const fresh=S().mode==='day'&&S().abilities.length===0&&S().seals.length===0&&S().gems===0,ranBefore=S().records.day?S().records.day.runs:0;
  think(90);
  // the route a player who knows the garden takes: the wind's step in the west, the dawn's wings in the east, the leaf
  // under the glass, the tide in the deep, and home
  const ROUTE=[
    ['door','garden'],['door','archive'],['relic','dash'],['door','garden'],['door','atrium'],
    ['door','aqueduct'],['door','belfry'],['relic','double'],['door','aqueduct'],['door','atrium'],
    ['door','canopy'],['seal','leaf',[[540,548,232],[588,604,200],[656,720,152]],758,812],
    ['down'],['door','garden'],['door','depths'],['seal','tide',[[700,700,216],[738,804,160]],836,880],
  ];
  let alive=true;
  for(const [verb,arg,hops,x,backX] of ROUTE){
    if(!alive)break;
    alive=go(`${verb} ${arg||''}`,verb==='door'?door(arg):verb==='relic'?relic(arg):verb==='seal'?seal(arg,hops,x,backX):descend());
  }
  let ended=false;
  if(alive&&S().seals.length===2){
    go('to the beacon',(S().y===254||descend())&&walkTo(495,4));rel();tap('interact');step(10);
    ended=S().done&&!document.getElementById('ending').hidden;
    go('give the light back',ended);
  }
  rel();
  const rooms=Object.keys(M.rooms);
  const numbers={seconds:+(ticks/60).toFixed(0),paced:HUMAN?'with pauses, as a person looks before acting':'without pauses',blade:PASSIVE?'never lifted':'cuts what stands in the way',heartsTakenBy:M.by,hearts:M.hits,deaths:M.deaths,
    heartsPerRoom:+(M.hits/Math.max(1,rooms.length)).toFixed(2),foundAtSeconds:M.got,shardsOnTheWay:M.shards,byRoom:M.rooms};
  check('the bot starts from an empty record of the first journey',fresh,{mode:S().mode});
  check('every door is taken, both relics and both seals are found, with real inputs',alive,log.filter(l=>l.includes('FAILED')).concat(log.slice(-3)));
  check('the wind\'s step and the dawn\'s wings are found',S().abilities.includes('dash')&&S().abilities.includes('double'),S().abilities);
  check('both seals are brought home',S().seals.length===2,S().seals);
  check('the light is given back at the beacon and the journey ends',ended,{done:S().done});
  check('the record of the journey is written by this run',!!(S().records.day&&S().records.day.best>0&&S().records.day.runs===ranBefore+1),S().records);
  results.push({name:'what the first journey cost the bot (a person takes longer and loses more)',pass:true,evidence:numbers});
  for(const k of ['lumenfall.qa.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results,numbers,log};
})()
