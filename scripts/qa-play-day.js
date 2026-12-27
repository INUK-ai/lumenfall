// The first journey, walked from a fresh record to its ending with real inputs only (v2.11). The long night has had
// such a bot since v2.3 (qa-play.js); the first journey had none, so its length and what it costs were never measured.
// No warp, no teleport, no injected abilities, no invulnerability: the bot holds and taps the actions a player has.
// What it is NOT (Codex's review): a player. It steps the simulation one tick at a time, reads exact positions and
// speeds and the rooms' geometry, never hesitates over where to go, and runs in test mode, where the opening and
// closing words are not shown. Its numbers are a route simulation: a floor for the time (read it as 1.8 to 2.5 times
// longer for a first-time player, as for the night's bot) and a floor for the cost.
(async()=>{
  const W=await import('/world.js'),{makeLeave,stoneAhead}=await import('/scripts/qa-walk.js'),{makeKnow}=await import('/scripts/qa-toll.js'),{makeFly}=await import('/scripts/qa-fly.js'),{makeWind,handIn}=await import('/scripts/qa-wind.js'),B=await import('/bell.js'),ROOMS=W.GARDEN,log=[],results=[];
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
  const PASSIVE=new URLSearchParams(location.search).has('passive'),NAIVE=new URLSearchParams(location.search).has('naive');
  function fend(s,dir){
    if(PASSIVE)return false;
    const hx=s.x+5;let wait=false;
    // (v3.7) a seed that comes is struck home; a stoneback is not cut from in front but come down on (?naive: it is hacked at)
    if(s.seeds.some(q=>!q.back&&Math.abs(q.x-hx)<34&&Math.abs(q.y-s.y-9)<24)&&ticks-lastCut>17){const q=s.seeds.find(q=>!q.back);if((q.x-hx)*dir>-9){tap('attack');lastCut=ticks;}}
    for(const e of s.enemies){
      if(e.hp<=0||e.kind==='bellow')continue;                          // (it hurts no one, and no blade ends it)
      if(!NAIVE&&e.kind==='shell'&&e.state!=='flip'&&s.abilities.includes('stomp')){
        const ex=(e.x-hx)*dir;
        if(s.grounded&&ex>14&&ex<62&&Math.abs(e.y-7-s.y-9)<24){tap('jump',16);wait=false;return false;}
        if(!s.grounded&&!s.stomp&&Math.abs(ex)<11&&s.y+18<e.y-18){__px.input.hold('down');tap('attack',2);step(3);__px.input.release('down');return false;}
        if(ex>0)continue;
      }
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
      if(s.grounded&&stoneAhead(ROOMS[id],hx,dir)){tap('jump',14);step(4);continue;}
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
  const leave=makeLeave({S,step,rel,tap,walkTo,land,think,descend:()=>descend()});
  function door(to){const r=ROOMS[S().room],ok=leave(r,r.doors.find(d=>d.to===to))&&S().room===to;if(ok)think(90);return ok;}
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
  /** (v3.7) Down on x from a jump: the stomp. */
  function stomp(x,on){
    for(let t=0;t<4;t++){
      if(!(S().y===254?walkTo(x,4):walkOn(x,4))){step(10);continue;}
      const before=(S().broken||[]).length;think(20);tap('jump',14);step(16);__px.input.hold('down');tap('attack',2);step(3);rel();
      for(let k=0;k<60&&!S().grounded;k++)step();step(14);
      if((S().broken||[]).length>before)return true;
    }
    return false;
  }
  /** The bell pit: up on the terrace, the stomp, and down through the slab. */
  function bellpit(){
    for(let t=0;t<4&&!S().abilities.includes('stomp');t++)if(climb([[274,238,184]])){walkOn(188,4);step(20);}
    think(90);return S().abilities.includes('stomp')&&stomp(96)&&(land(),S().y===254)&&wind('tunnel')||S().room==='deepdrain';
  }
  /** The stoneway (v4.8): up the stones behind the ring, over the wall; the bell answered, the gate over the rock, down through its roof. */
  function drain(){
    if(!wind('chimes'))return false;
    __px.input.hold('left');for(let k=0;k<120&&S().x>1068;k++)step();rel();land();if(S().y<254&&!descend())return false;
    if(!wind('answer'))return false;
    for(let t=0;t<5;t++){if(S().y===254&&S().x<280)return true;if(stomp(216)){land();if(descend()&&S().x<280)return true;}}
    return false;
  }
  /** (v3.8) The chime bed: quiet the cracked toll, take the seal, home by the light beside it. The bot of qa-bell.js plays
   *  it, in every kind of run: a cry cannot be sent home without the blade. */
  function toll(){
    const {know}=makeKnow({S,I:__px.input,step,B}),K={t:0},from=ticks,f0=M.deaths,h0=M.hits;
    for(let k=0;k<9000&&!(S().broken||[]).includes('echoheart:bell');k++)know(K);
    rel();M.toll={seconds:+((ticks-from)/60).toFixed(0),hearts:M.hits-h0,falls:M.deaths-f0};step(170);
    if(!(S().broken||[]).includes('echoheart:bell'))return false;
    for(let t=0;t<4&&!S().seals.includes('tide');t++){walkTo(504,4);step(20);}
    think(60);
    for(let t=0;t<3&&S().room!=='atrium';t++){walkTo(560,5);rel();tap('interact');for(let k=0;k<220&&S().room!=='atrium';k++)step();step(20);}
    if(S().room==='atrium')think(90);
    return S().seals.includes('tide')&&S().room==='atrium';
  }
  /** (v4.0) Over the greenhouse: up through the roof, the leaf, the wall the wind goes over, the bridge, the five chimes,
   *  the seal and home. Every flight is tried again until it is flown; what it cost is in the numbers. */
  function sky(){
    const F=makeFly({S,step,rel,tap}),T=M.sky={tries:{},trial:null,seconds:0,hearts:0},from=ticks,h0=M.hits;
    const fly=(name,start,route,there,o)=>{for(let t=0;t<8;t++){if(there(S()))return true;if(S().y===254&&!walkTo(start,4))continue;think(30);T.tries[name]=(T.tries[name]||0)+1;F.fly(route,o);rel();for(let k=0;k<200&&!S().grounded;k++)step();step(20);}return there(S());};
    for(let t=0;t<5&&S().room==='canopy';t++){if(!walkOn(800,4))continue;think(36);__px.input.hold('jump');step(16);rel();step(2);__px.input.hold('jump');for(let k=0;k<80&&S().room==='canopy';k++)step();rel();land();}
    if(S().room!=='glassroof')return false;
    think(90);for(let t=0;t<5&&!S().abilities.includes('glide');t++)if(climb([[238,206,232]])){walkOn(180,4);step(20);}
    if(!S().abilities.includes('glide'))return false;
    think(90);if(S().y<254)descend();
    if(!fly('wall',640,[{x:648,up:92},{x:745,land:true}],s=>s.y===86||s.x>800))return false;
    for(let k=0;k<200&&!(S().x>806&&S().grounded);k++){__px.input.hold('right');step();}rel();
    if(!door('mistspan'))return false;
    const w=ROOMS.mistspan.winds.map(q=>(q[0]+q[1])/2);
    if(!fly('gap 1',190,[{x:w[0],up:122},{x:610,land:true}],s=>s.x>536)||!fly('gap 2',862,[{x:w[1],up:130},{x:1290,land:true}],s=>s.x>1240,{dash:true})||!fly('gap 3',1356,[{x:w[2],up:104},{x:1660,land:true}],s=>s.x>1592))return false;
    for(let k=0;k<200&&S().y!==254;k++){__px.input.hold('right');step();}rel();
    if(!door('windnest'))return false;
    const t0=ticks;T.trial=F.chimes(ROOMS.windnest,20);T.trialSeconds=+((ticks-t0)/60).toFixed(0);if(!T.trial)return false;
    land();step(150);for(let t=0;t<4&&!S().seals.includes('leaf');t++){walkTo(560,4);step(20);}
    think(60);T.seconds=+((ticks-from)/60).toFixed(0);T.hearts=M.hits-h0;
    for(let t=0;t<3&&S().room!=='atrium';t++){walkTo(640,5);rel();tap('interact');for(let k=0;k<220&&S().room!=='atrium';k++)step();step(20);}
    if(S().room==='atrium')think(90);
    return S().seals.includes('leaf')&&S().room==='atrium';
  }
  /** (v4.6) The rooms of wind and water, by the hands of qa-wind.js. What each took is in the numbers. `out`: the room it ends in. */
  function wind(name){
    const from=ticks,h0=M.hits,was=S().room;let ok=false;think(90);
    try{ok=makeWind(handIn(()=>{step(1);if(name==='shaft'&&S().room!==was)throw new Error('out');},S))[name]();}catch(e){if(name!=='shaft'||S().room===was)log.push('   '+name+': '+e.message);else ok=true;}
    rel();step(10);land();(M.wind=M.wind||{})[name]={seconds:+((ticks-from)/60).toFixed(1),hearts:M.hits-h0};return ok;
  }
  const go=(what,ok)=>{log.push(`${(ticks/60).toFixed(0)}s ${what}: ${ok?'ok':'FAILED'} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health}`);return ok;};

  __px.pause(true);
  document.getElementById('confirm-restart').click();step(2);
  const fresh=S().mode==='day'&&S().abilities.length===0&&S().seals.length===0&&S().gems===0,ranBefore=S().records.day?S().records.day.runs:0;
  think(90);
  // the route a player who knows the garden takes: the wind's step in the west, the dawn's wings in the east, down under
  // the bell for the stomp and the tide's seal, the leaf over the glass, and home
  const ROUTE=[
    ['door','garden'],['door','archive'],['wind','archiveIn'],['relic','dash'],['wind','archiveOut'],
    ['door','cellar'],['wind','cellarEast'],['door','depths'],['wind','reservoir'],['wind','shaft'],['door','atrium'],   // (v4.6) down where the wind leads, and the water sent on
    ['door','aqueduct'],['wind','channel'],['door','belfry'],['wind','wellIn'],['relic','double'],['wind','wellOut'],['west',430],   // (v4.7) into the well for the wings, and out on them
    ['door','bellroot'],['door','bellpit'],['bellpit'],['door','deepdrain'],['drain'],['door','echoheart'],['toll'],   // (v3.7) down under the bell; (v3.8) the cracked toll before the tide's seal
    ['door','canopy'],['wind','vine'],['sky'],   // (v4.0) the leaf's seal is over the glass now
  ];
  let alive=true;
  for(const [verb,arg,hops,x,backX] of ROUTE){
    if(!alive)break;
    alive=go(`${verb} ${arg||''}`,verb==='door'?door(arg):verb==='relic'?relic(arg):verb==='wind'?wind(arg):verb==='bellpit'?bellpit():verb==='toll'?toll():verb==='drain'?drain():verb==='sky'?sky():verb==='west'?walkOn(arg,4)&&descend():verb==='seal'?seal(arg,hops,x,backX):descend());
  }
  let ended=false;
  if(alive&&S().seals.length===2){
    go('to the beacon',(S().y===254||descend())&&walkTo(495,4));rel();tap('interact');step(10);
    for(let k=0;k<600&&S().finale;k++)step();ended=S().mode==='night'&&save().past.day>0&&document.getElementById('ending').hidden&&S().room==='atrium';   // (v5.0: the hour turns in place)
    go('give the light back',ended);
  }
  rel();
  const rooms=Object.keys(M.rooms);
  const numbers={seconds:+(ticks/60).toFixed(0),paced:HUMAN?'with pauses, as a person looks before acting':'without pauses',blade:PASSIVE?'never lifted':'cuts what stands in the way',heartsTakenBy:M.by,hearts:M.hits,deaths:M.deaths,
    heartsPerRoom:+(M.hits/Math.max(1,rooms.length)).toFixed(2),toll:M.toll,wind:M.wind,sky:M.sky,foundAtSeconds:M.got,shardsOnTheWay:M.shards,byRoom:M.rooms};
  check('the bot starts from an empty record of the first journey',fresh,{mode:S().mode});
  check('every door is taken, both relics and both seals are found, with real inputs',alive,log.filter(l=>l.includes('FAILED')).concat(log.slice(-3)));
  check('the wind\'s step and the dawn\'s wings are found',S().abilities.includes('dash')&&S().abilities.includes('double'),S().abilities);
  check('the leaf is found over the greenhouse',S().abilities.includes('glide'),S().abilities);
  check('both seals are brought home',S().seals.length===2,S().seals);
  check('the light is given back at the beacon and the night falls where the keeper stands',ended,{mode:S().mode,past:save().past});
  check('the record of the journey is written by this run',!!(S().records.day&&S().records.day.best>0&&S().records.day.runs===ranBefore+1),S().records);
  results.push({name:'what the first journey cost the bot (a person takes longer and loses more)',pass:true,evidence:numbers});
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results,numbers,log};
})()
