// The long night, played from a fresh record to the dawn with real inputs only (v2.3). No warp, no teleport, no
// injected shards, no invulnerability: the bot holds and taps the same actions a player has, one tick at a time, and
// reads the game's state as a player reads the screen. It is steadier than a person and knows the map, so its
// numbers flatter the game (Gemini: read its times as 1.8 to 2.5 times longer for a first-time player); what it
// proves is that the night can be finished, and where it costs hearts and shards on the way.
(async()=>{
  const W=await import('/world.js'),ROOMS=W.ROOMS,log=[],results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const S=()=>__px.state(),save=()=>__lumen.save;
  let ticks=0;
  // --- what the bot counts (the six numbers Gemini asked for, and what they are made of)
  let lastX=0,lastY=0;
  const M={by:{gloom:0,creature:0,fall:0},parries:0,firstLantern:null,rooms:{},lost:0,cuts:0,hits:0,strained:0,deaths:0,pits:0};
  let health=5,gems=0,roomAt=0,roomId=null,fallen=S().fallen;
  const watch=()=>{
    const s=S(),g=save().gems.length;
    if(s.room!==roomId){roomId=s.room;roomAt=ticks;M.rooms[roomId]=M.rooms[roomId]||{hearts:0,seconds:0,woke:null,visits:0};M.rooms[roomId].visits++;health=s.health;}
    if(s.health<health){
      M.hits+=health-s.health;M.rooms[roomId].hearts+=health-s.health;if(s.sight<70||s.attack>0||s.dash>0)M.strained++;
      const near=s.enemies.filter(e=>e.hp>0&&e.gloom!=='gone'&&e.gloom!=='away').sort((a,b)=>Math.hypot(a.x-s.x-5,a.y-s.y-9)-Math.hypot(b.x-s.x-5,b.y-s.y-9))[0];
      const who=!near||Math.hypot(near.x-lastX-5,near.y-lastY-9)>60?'fall':near.gloom?'gloom':'creature';M.by[who]++;
    }
    lastX=s.x;lastY=s.y;
    // a knock-out sets the hearts back to five: its own cost is what was left (v2.11; the harsh night can take two)
    if(s.fallen>fallen){M.deaths+=s.fallen-fallen;fallen=s.fallen;M.hits+=health;M.rooms[roomId].hearts+=health;M.by.gloom++;}
    health=s.health;
    if(g<gems)M.lost+=gems-g;gems=g;
    if(M.firstLantern===null&&s.lamps.length)M.firstLantern=+(ticks/60).toFixed(1);
    const r=M.rooms[roomId];r.seconds=+((r.seconds*60+1)/60).toFixed(3);
    if(r.woke===null&&W.awake(save(),roomId))r.woke=+r.seconds.toFixed(1);
    return s;
  };
  // What a player does about a gloom moth: it is seen coming (the strike is a straight line with a wake behind it),
  // and a quarter of a second later the keeper turns and cuts. `?passive` plays without this, to see what the night
  // costs someone who never answers.
  const REACT=!new URLSearchParams(location.search).has('passive');
  // (v2.11: each moth is watched by itself. The harsh night has two in a room, and a keeper who answers one strike
  // also sees the other coming; with one moth this is the reflex it always was.)
  let seenAt=[],seenRoom=null,guardUntil=-1,guardDir=1,lastCut=-99;
  function reflex(){
    if(!REACT)return;
    const s=S();let pick=null,pd=1e9;
    if(s.room!==seenRoom){seenRoom=s.room;seenAt=[];}
    for(let i=0;i<s.enemies.length;i++){
      const e=s.enemies[i];
      if(e.gloom!=='charge'){seenAt[i]=-1;continue;}
      if(!(seenAt[i]>=0))seenAt[i]=ticks;
      const d=Math.hypot(e.x-(s.x+5),e.y-(s.y+9));
      if(ticks-seenAt[i]>=15&&d<80&&d<pd){pick=e;pd=d;}
    }
    if(pick&&ticks-lastCut>17){guardDir=pick.x-(s.x+5)>0?1:-1;guardUntil=ticks+7;__px.input.tap('attack',2);lastCut=ticks;M.parries++;}
    if(ticks<guardUntil){__px.input.release(guardDir>0?'left':'right');__px.input.hold(guardDir>0?'right':'left');}
    else if(ticks===guardUntil)__px.input.releaseAll();
  }
  const step=(n=1)=>{let s;for(let i=0;i<n;i++){reflex();__px.step(1);ticks++;s=watch();}return s;};
  const rel=()=>__px.input.releaseAll(),tap=(a,n=2)=>__px.input.tap(a,n);
  const grounds=id=>ROOMS[id].platforms.filter(p=>p.kind==='ground');
  const floorAt=(id,x)=>grounds(id).some(p=>x>=p.x&&x<p.x+p.w);
  const land=(max=140)=>{for(let k=0;k<max;k++){if(step().grounded)return true;}return false;};
  // A person looks before acting: 1.5 s on entering a room, 0.6 s before each shard and each lantern. With these the
  // bot's night is about twice as long, which is what gives the gloom the time it has against a player.
  const HUMAN=!new URLSearchParams(location.search).has('swift'),think=n=>{if(HUMAN){rel();step(n);}};
  /** Down through the ledge the keeper stands on (down + jump), to the floor. */
  function descend(){
    for(let t=0;t<3&&S().y<254;t++){rel();__px.input.hold('down');tap('jump',3);step(6);rel();land();}
    return S().y===254;
  }
  /** Walk along the floor to x (the keeper's middle): jump the pits, dash over the wide one, cut what stands in the way. */
  function walkTo(tx,tol=3,max=1500){
    const id=S().room;
    for(let k=0;k<max;k++){
      const s=S();if(s.room!==id)return false;
      const hx=s.x+5,d=tx-hx;
      if(Math.abs(d)<=tol&&s.grounded){rel();return true;}
      const dir=d>0?1:-1;let wait=false;__px.input.release(dir>0?'left':'right');__px.input.hold(dir>0?'right':'left');
      for(const e of s.enemies){                                      // something in the way at the keeper's height: the blade
        if(e.hp<=0||e.gloom==='gone'||e.gloom==='away')continue;
        const ex=(e.x-hx)*dir,ey=Math.abs((e.gloom?e.y:e.y-7)-(s.y+9));
        if(ex>-4&&ex<40&&ey<24&&ticks-lastCut>17){tap('attack');lastCut=ticks;}
        if(!e.gloom&&ex>-4&&ex<48&&ey<24)wait=true;               // stand, let it come into the blade
      }
      if(wait&&s.grounded){__px.input.release(dir>0?'right':'left');step();continue;}
      if(s.grounded&&!floorAt(id,hx+dir*9)){                           // the floor ends under the next step (from a ledge too): how far is the next bank
        let gap=0;while(gap<260&&!floorAt(id,hx+dir*(9+gap)))gap+=4;
        if(gap<260){
          tap('jump',gap>100?28:24);
          if(gap>100){step(15);tap('dash');}
          step(gap>100?40:8);continue;
        }
      }
      step();
    }
    rel();return false;
  }
  /** Straight up from where the keeper stands: one jump, or the air jump on top of it. */
  function leap(high){
    rel();
    if(high){tap('jump',18);step(20);tap('jump',16);step(16);}else{tap('jump',22);step(18);}
  }
  function collect(id,i){
    const [gx,gy]=ROOMS[id].gems[i],name=`${id}:${i}`;
    for(let t=0;t<3&&!save().gems.includes(name);t++){
      if(S().room!==id)return false;
      if(!walkTo(gx,4))continue;
      if(save().gems.includes(name))break;
      think(36);                           // standing on its ledge was enough
      leap(gy<200);land();
    }
    return save().gems.includes(name);
  }
  function kindle(id,i){
    const [lx,ly]=ROOMS[id].lamps[i],name=`${id}:${i}`;
    for(let t=0;t<4&&!S().lamps.includes(name);t++){
      if(S().room!==id||S().held<=0)return false;
      if(!walkTo(lx,4))continue;
      think(36);rel();
      if(ly<190&&S().y===254){tap('jump',18);step(20);tap('jump',16);step(13);}else{tap('jump',20);step(15);}
      tap('attack');lastCut=ticks;M.cuts++;step(14);land();
    }
    return S().lamps.includes(name);
  }
  /** Everything this room has: its shards (those a jump from the floor reaches), then its lanterns. */
  function clear(id){
    think(90);
    for(let round=0;round<30;round++){
      const s=S();if(s.room!==id)return false;
      const dark=ROOMS[id].lamps.map((_,i)=>i).filter(i=>!s.lamps.includes(`${id}:${i}`));
      const loose=ROOMS[id].gems.map((_,i)=>i).filter(i=>ROOMS[id].gems[i][1]>141&&floorAt(id,ROOMS[id].gems[i][0])&&!save().gems.includes(`${id}:${i}`));   // those a jump from the floor reaches
      const near=(list,pts)=>list.sort((a,b)=>Math.abs(pts[a][0]-s.x)-Math.abs(pts[b][0]-s.x))[0];
      if(loose.length){collect(id,near(loose,ROOMS[id].gems));continue;}
      if(!dark.length)return true;
      if(s.held<=0)return true;                                      // nothing in hand: this room waits for light from elsewhere
      kindle(id,near(dark,ROOMS[id].lamps));
    }
    return false;
  }
  function door(to){
    const id=S().room,d=ROOMS[id].doors.find(d=>d.to===to);
    for(let t=0;t<4;t++){
      if(S().room===to)return true;
      if(d.y<W.FLOOR&&S().y>d.y-10){                                 // a door on a ledge: under it, then the air jump onto the ledge
        if(!walkTo(d.x-6,3))continue;
        rel();tap('jump',28);step(20);rel();step(9);tap('jump',20);step(24);land();
        if(S().y>d.y-10)continue;
      }else if(!walkTo(d.x,6))continue;
      rel();tap('interact');
      for(let k=0;k<220&&S().room!==to;k++)step();
      step(20);
    }
    return S().room===to;
  }
  const go=(what,ok)=>{log.push(`${(ticks/60).toFixed(0)}s ${what}: ${ok?'ok':'FAILED'} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health} held${S().held} lit${S().lamps.length}`);return ok;};

  __px.pause(true);
  document.getElementById('confirm-restart').click();step(2);
  // ?harsh: the same route through the harsh night (v2.11), chosen as a player chooses it, before the first lantern
  const HARSH=new URLSearchParams(location.search).has('harsh');
  if(HARSH){document.getElementById('harsh').click();step(2);}
  const fresh=S().mode==='night'&&S().lamps.length===0&&save().gems.length===0&&S().harsh===HARSH;
  // the route: every room once (the atrium is the hub), the depths through the aqueduct's low door
  // (v2.7: the atrium, the aqueduct and the reservoir cannot pay for their own lanterns, so the stacks, the belfry and
  // the greenhouse are harvested on the way and the atrium is finished on the second pass)
  const ROUTE=[['clear','atrium'],['door','garden'],['clear','garden'],['door','archive'],['clear','archive'],['door','garden'],['door','atrium'],['clear','atrium'],
    ['door','aqueduct'],['clear','aqueduct'],['door','belfry'],['clear','belfry'],['door','aqueduct'],['door','depths'],['clear','depths'],
    ['door','aqueduct'],['door','atrium'],['door','canopy'],['clear','canopy'],['door','atrium']];
  let alive=true;
  for(const [verb,arg] of ROUTE){
    if(!alive)break;
    alive=go(`${verb} ${arg}`,verb==='clear'?clear(arg):door(arg));
  }
  let dawn=false,duelRun=null;
  const {duelBot}=await import('/scripts/qa-duelbot.js');
  if(alive&&S().lamps.length===W.LAMP_TOTAL){
    go('down to the floor and to the beacon',descend()&&walkTo(495,4)&&S().y===254);rel();tap('interact');step(8);
    // (v3.4) the beacon calls him down: the duel is fought by the keeper who reads his cue (scripts/qa-duelbot.js),
    // then the dawn, then his question, answered with the window left shut
    const began=!!S().duel;duelRun=began?await duelBot(240*60):null;
    for(let k=0;k<2400&&document.getElementById('ending').hidden;k++){step(1);const T=S().truth;if(T&&T.asking){tap('left');step(3);tap('attack');step(3);}}   // (this tap does not step: one key per press)
    dawn=began&&duelRun.end&&duelRun.end.phase==='won'&&S().done&&!document.getElementById('ending').hidden&&document.getElementById('ending-title').textContent==='새벽';
    go(`the duel under the rose window (${duelRun?duelRun.seconds:'-'} s, ${duelRun?duelRun.hits:'-'} hearts) and the answer`,dawn);
  }
  rel();
  const rooms=Object.keys(M.rooms),perRoom=+(M.hits/Math.max(1,rooms.length)).toFixed(2);
  const wake=rooms.map(id=>M.rooms[id].woke).filter(v=>v!==null),avgWake=wake.length?+(wake.reduce((a,b)=>a+b,0)/wake.length).toFixed(1):null;
  const numbers={heartsTakenBy:M.by,gloomHeartsPerRoom:+(M.by.gloom/Math.max(1,Object.keys(M.rooms).length)).toFixed(2),answersTheGloom:REACT,parries:M.parries,paced:HUMAN?'with pauses, as a person looks before acting':'without pauses',seconds:+(ticks/60).toFixed(0),firstLantern:M.firstLantern,heartsPerRoom:perRoom,deaths:M.deaths,shardsLostToMoths:M.lost,cutsPerLantern:+(M.cuts/Math.max(1,S().lamps.length)).toFixed(2),hitsWhileStrained:M.hits?+(M.strained/M.hits).toFixed(2):0,secondsToWakeARoom:avgWake,byRoom:M.rooms};
  check('the bot starts from an empty record of the long night',fresh,{mode:S().mode});
  check('every room is cleared and every door taken with real inputs',alive,log.filter(l=>l.includes('FAILED')).concat(log.slice(-3)));
  check('all 15 lanterns burn, each kindled by a jump and a cut',S().lamps.length===W.LAMP_TOTAL,S().lamps.length);
  check('v3.4: the beacon calls him down, the duel is won, and the answer ends the night',dawn,{done:S().done,finale:S().finale,duel:duelRun});
  check('the record of the night is written, in the harsh night\'s own place when it was harsh',!!(S().records[HARSH?'nightHarsh':'night']&&S().records[HARSH?'nightHarsh':'night'].best>0)&&S().harsh===HARSH,S().records);
  numbers.harsh=HARSH;numbers.falls=S().falls;numbers.duel=duelRun&&{seconds:duelRun.seconds,hits:duelRun.hits,lost:S().night?S().night.lost:null};
  results.push({name:'what the night cost the bot (Gemini\'s six numbers; a person takes longer and loses more)',pass:true,evidence:numbers});
  localStorage.removeItem('lumenfall.qa.night.v1');localStorage.removeItem('lumenfall.qa.records.v1');
  return {pass:results.every(r=>r.pass),results,numbers,log};
})()
