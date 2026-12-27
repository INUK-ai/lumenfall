// The far road (v3.0), walked from a fresh record to its ending with real inputs only: no warp, no teleport, no set
// fire, no invulnerability. Like the other two bots it is a route simulation, not a player: it steps the simulation a
// tick at a time, reads exact positions, the gust clock and the stones' warmth from the game's state, knows the way,
// and runs in test mode (no opening or closing words). Its time is a floor; read it as 1.8 to 2.5 times longer for a
// first-time player, plus what the fire going out costs.
//   ?blind    never waits for the wind in the salt-wind court (the design bot: such a keeper should not get through)
//   ?passive  never turns the blade on a moth of the mint hill: it is swung at the curtains only (a moth that hangs in
//             its path is still cut by it, which is why this keeper gets through, slower and with less fire left)
//   ?upper    takes the short, open way through the court of first snow instead of the long way over the warm stones
(async()=>{
  const W=await import('/world.js'),{runRoad}=await import('/scripts/qa-road.js'),{makeLeave,stoneAhead}=await import('/scripts/qa-walk.js'),{makeWind,handIn}=await import('/scripts/qa-wind.js'),{makeFly}=await import('/scripts/qa-fly.js'),R=W.WORLD,E=W.EMBER,log=[],results=[];
  const Q=new URLSearchParams(location.search),BLIND=Q.has('blind'),PASSIVE=Q.has('passive'),UPPER=Q.has('upper'),HUMAN=!Q.has('swift');
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const S=()=>__px.state(),F=()=>S().far;
  let ticks=0,health=5,roomId=null,lastCut=-99,guardUntil=-1,guardDir=1,fallen=S().fallen,outs=0;
  const M={hits:0,deaths:0,outs:0,parries:0,lanterns:0,walkBacks:0,rooms:{},lit:{}};
  const watch=()=>{
    const s=S();
    if(s.room!==roomId){roomId=s.room;M.rooms[roomId]=M.rooms[roomId]||{hearts:0,seconds:0,visits:0,outs:0,least:100};M.rooms[roomId].visits++;health=s.health;}
    const r=M.rooms[roomId];
    if(s.fallen>fallen){M.deaths+=s.fallen-fallen;fallen=s.fallen;M.hits+=health;r.hearts+=health;}
    else if(s.health<health){M.hits+=health-s.health;r.hearts+=health-s.health;}
    health=s.health;
    if(s.far.outs>outs){M.outs+=s.far.outs-outs;r.outs+=s.far.outs-outs;outs=s.far.outs;}
    if(R[roomId].lighthouse&&!s.far.lit.includes(roomId))r.least=Math.min(r.least,Math.round(s.far.ember));
    for(const g of s.far.lit)if(!(g in M.lit))M.lit[g]=+(ticks/60).toFixed(0);
    r.seconds=+((r.seconds*60+1)/60).toFixed(3);
    return s;
  };
  // What a keeper does about a moth of the mint hill: it hangs at the keeper's side, within the blade's reach, so it
  // is cut at will (a quarter of a second apart); one that has folded to strike is let go by that one cut.
  function reflex(){
    if(PASSIVE&&roomId==='mint'||roomId!=='mint'&&!HOME.has(roomId))return;
    const s=S();let best=null,bd=1e9;
    for(const e of s.enemies){
      if(HOME.has(roomId)?e.hp<=0||e.kind==='bellow':!e.gloom||e.gloom==='gone'||e.gloom==='form'||e.gloom==='away')continue;
      const dx=e.x-(s.x+5),dy=e.y-(s.y+9);
      if(Math.abs(dx)<37&&Math.abs(dy)<24&&Math.abs(dx)<bd){bd=Math.abs(dx);best=e;}
    }
    if(best&&ticks-lastCut>17){guardDir=best.x>s.x+5?1:-1;guardUntil=ticks+3;__px.input.tap('attack',2);lastCut=ticks;M.parries++;}
    if(ticks<guardUntil){__px.input.release(guardDir>0?'left':'right');__px.input.hold(guardDir>0?'right':'left');}
    else if(ticks===guardUntil)__px.input.release(guardDir>0?'right':'left');
  }
  const HOME=new Set([...Object.keys(W.ROOMS),...Object.keys(W.HIGH)]);   // (v5.0: the way to a garden leads through the home one)
  const step=(n=1)=>{let s;for(let i=0;i<n;i++){reflex();__px.step(1);ticks++;s=watch();}return s;};
  const rel=()=>__px.input.releaseAll(),tap=(a,n=2)=>__px.input.tap(a,n);
  const think=n=>{if(HUMAN){rel();step(n);}};
  const floorAt=(id,x)=>R[id].platforms.some(p=>p.kind==='ground'&&x>=p.x&&x<p.x+p.w);
  const land=(max=140)=>{for(let k=0;k<max;k++){if(step().grounded)return true;}return false;};
  // an attempt at a garden ends when the fire goes out (the room is loaded again and the keeper stands by a light)
  let outsAtStart=0;const gone=()=>F().outs!==outsAtStart;
  /** Walk along the floor to x: jump the pits, dash over the wide ones. */
  function walkTo(tx,tol=3,max=1500){
    const id=S().room;
    for(let k=0;k<max;k++){
      const s=S();if(s.room!==id||gone())return false;
      const hx=s.x+5,d=tx-hx;
      if(Math.abs(d)<=tol&&s.grounded){rel();return true;}
      const dir=d>0?1:-1;__px.input.release(dir>0?'left':'right');__px.input.hold(dir>0?'right':'left');
      if(s.grounded&&stoneAhead(R[id],hx,dir)){tap('jump',14);step(4);continue;}
      if(s.grounded&&s.y===254&&!floorAt(id,hx+dir*9)){
        let gap=0;while(gap<260&&!floorAt(id,hx+dir*(9+gap)))gap+=4;
        if(gap<260){const far=gap>56;tap('jump',far?28:24);if(far){step(15);tap('dash');}step(far?40:8);continue;}
      }
      step();
    }
    rel();return false;
  }
  /** Walk along a ledge to x. */
  function walkOn(tx,tol=3,max=400){
    const id=S().room,y0=S().y;
    for(let k=0;k<max;k++){
      const s=S();if(s.room!==id||gone())return false;
      const hx=s.x+5,d=tx-hx;
      if(Math.abs(d)<=tol&&s.grounded){rel();return true;}
      if(s.grounded&&s.y>y0+6){rel();return false;}
      const dir=d>0?1:-1;__px.input.release(dir>0?'left':'right');__px.input.hold(dir>0?'right':'left');
      step();
    }
    rel();return false;
  }
  /** Onto the ledge or floor whose top is at (tx, ty): a jump, the air jump at its top when the feet are still under
   *  that top, steering to tx. */
  function jumpOnto(tx,ty,max=170){
    let air=0;rel();__px.input.hold('jump');
    for(let k=0;k<max;k++){
      const s=S(),hx=s.x+5,d=tx-hx;
      if(gone())return false;
      if(Math.abs(d)>3){__px.input.release(d>0?'left':'right');__px.input.hold(d>0?'right':'left');}else{__px.input.release('left');__px.input.release('right');}
      if(k===24&&!air)__px.input.release('jump');
      if(k>6&&!s.grounded&&s.vy>=-10&&!air&&s.y+18>ty-1){__px.input.release('jump');step();__px.input.hold('jump');air=k;}
      if(air&&k===air+18)__px.input.release('jump');
      step();
      if(k>8&&S().grounded)break;
    }
    rel();step(2);
    return S().grounded&&Math.abs(S().y+18-ty)<=1;
  }
  /** One hop of a climb: walk (on what the keeper stands on) to `from`, then onto (tx, ty). Three tries. */
  function hop(from,tx,ty){
    for(let t=0;t<3;t++){
      if(gone())return false;
      const onFloor=S().y===254;
      if(!(onFloor?walkTo(from,3):walkOn(from,3)))continue;
      if(jumpOnto(tx,ty))return true;
    }
    return false;
  }
  const leave=makeLeave({S,step,rel,tap,walkTo,land,think,descend:()=>{for(let t=0;t<4&&S().y<254;t++){rel();__px.input.hold('down');tap('jump',3);step(6);rel();land();}return S().y===254;}});
  function door(to){const r=R[S().room],ok=leave(r,r.doors.find(d=>d.to===to))&&S().room===to;if(ok)think(60);return ok;}
  /** The hands of the rooms of wind and water (qa-wind.js). */
  function wind(name){let ok=false;think(30);try{ok=makeWind(handIn(()=>step(1),S))[name]();}catch(e){log.push('   '+name+': '+e.message);}rel();step(10);land();return ok;}
  /** Up through the opening in the roof one stands under. */
  function up(x,to){for(let t=0;t<5&&S().room!==to;t++){if(!walkOn(x,4))continue;think(20);__px.input.hold('jump');step(16);rel();step(2);__px.input.hold('jump');for(let k=0;k<80&&S().room!==to;k++)step();rel();land();}if(S().room===to)think(60);return S().room===to;}
  /** Over the thorns of the seed loft on its two winds, to the ledge under the snow. */
  function loftWest(){const F=makeFly({S,step,rel,tap}),w=R.seedloft.winds.map(q=>(q[0]+q[1])/2);
    for(let t=0;t<8;t++){if(S().y===126)return true;if(S().x<570||!walkTo(600,4)){step(30);if(S().x<160&&S().y===254&&jumpOnto(88,144))return true;continue;}think(30);F.fly([{x:w[0],up:150},{x:w[1],up:76},{x:112,land:true}]);rel();for(let k=0;k<200&&!S().grounded;k++)step();step(10);}return S().y===126;}
  // (v5.0) each garden lies past an end of the home one
  const WAY={salt:[['door','garden'],['door','archive'],['door','salt']],
    snow:[['door','canopy'],['wind','loft'],['up',820,'glassroof'],['door','seedloft'],['loftWest'],['up',88,'snow']],
    mint:[['door','aqueduct'],['wind','channel'],['door','belfry'],['wind','wellIn'],['door','mint']]};
  const DO={door,wind,up,loftWest};
  function there(id){const t0=ticks;outsAtStart=F().outs;for(const [verb,...arg] of WAY[id])if(!go(`   ${verb} ${arg.join(' ')}`,DO[verb](...arg)))return false;(M.walk=M.walk||{})[id]=+((ticks-t0)/60).toFixed(0);return true;}
  /** At the lighthouse: carry the fire over, then take the way home it opens. */
  function lighthouse(){
    const id=S().room,[lx]=R[id].lighthouse;                    // (come to from the side of the way in)
    (S().y===254?walkTo:walkOn)(S().x+5>lx?lx+14:lx-14,4);rel();tap('interact');step(20);
    if(!F().lit.includes(id))return false;
    if(F().lit.length===3)return true;                               // the third: the road home begins (below)
    think(120);
    for(let t=0;t<3&&S().room!=='atrium';t++){rel();tap('interact');for(let k=0;k<220&&S().room!=='atrium';k++)step();step(50);}
    if(S().room==='atrium')think(90);
    return S().room==='atrium';
  }
  // ---- the salt-wind court: from wall to wall, between gusts
  const trace=[];
  function salt(){
    const stops=[104,320,552,792,1040,1256,1516,1692].map(x=>R.salt.width-x),legs=[.7,1.8,1.8,1.9,1.9,1.7,2.0,1.4];   // seconds each leg takes with its pit
    for(let i=0;i<stops.length;i++){
      if(S().x+5<stops[i]+4)continue;
      if(!BLIND){
        // leave only when the leg fits into what is left of the still air (the bot reads the gust clock; a player reads the lean)
        for(let k=0;k<400;k++){const ph=F().clock%E.gustCycle,left=E.gustCycle-E.gustBlow-ph;if(left>=legs[i]+.25)break;step();if(gone())return false;}
      }
      const t0=ticks,ph0=F().clock%E.gustCycle;
      if(!walkTo(stops[i],4))return false;
      trace.push(`${stops[i]}:${((ticks-t0)/60).toFixed(1)}s from ${ph0.toFixed(1)} fire${Math.round(F().ember)}`);
      think(12);
    }
    return lighthouse();
  }
  // ---- the court of first snow: stone to stone along the ground and up at the far end, or straight over the top
  function warm(i){
    const [sx,sy]=R.snow.stones[i];
    if(!(sy===W.FLOOR?walkTo:walkOn)(sx,5))return false;
    for(let k=0;k<200&&F().ember<97&&!F().cold[i];k++){step();if(gone())return false;}
    return true;
  }
  function snow(){
    if(UPPER){
      if(!hop(150,150,216)||!hop(184,184,160)||!hop(243,280,112)||!warm(5))return false;
      if(!hop(371,470,88)||!hop(539,655,96))return false;
      return lighthouse();
    }
    for(const i of [0,1,2,3,4])if(!warm(i))return false;
    if(!hop(932,932,200)||!hop(918,918,144)||!hop(852,806,96))return false;
    return lighthouse();
  }
  // ---- the mint hill: cut the curtain, climb, cut the next; the moths are answered on the way
  function cutBush(i){
    const [sx,sy]=R.mint.stems[i];
    if(F().bush[i]<=0)return true;
    if(!(sy===W.FLOOR?walkTo:walkOn)(sx-24,4))return false;
    for(let t=0;t<24&&F().bush[i]>0;t++){
      if(gone())return false;
      __px.input.hold('right');step(2);__px.input.release('right');
      for(let k=0;k<30&&ticks-lastCut<=17;k++)step();
      tap('attack',2);lastCut=ticks;step(20);
    }
    return F().bush[i]<=0;
  }
  /** A lantern on the way: a jump and a cut under it (it costs a cell of fire), then a rest in its light, where the
   *  fire comes back and no moth comes. */
  function kindle(i){
    const id=S().room,[lx]=R[id].lamps[i],key=id+':'+i;
    if(!F().lamps.includes(key)&&F().ember<=E.lampCost){
      // too little fire to light it: a person walks back to the last light for more (v3.3: no moth gathers any more to
      // put a low fire out, which used to send the keeper back to the light by itself)
      const lights=[R[id].checkpoint[0],...R[id].lamps.filter((_,j)=>F().lamps.includes(id+':'+j)).map(([x])=>x)].filter(x=>x<S().x+5);
      M.walkBacks++;walkTo(Math.max(...lights),6);
      for(let k=0;k<900&&F().ember<95;k++){step();if(gone())return false;}
      return false;
    }
    for(let t=0;t<4&&!F().lamps.includes(key);t++){
      if(gone())return false;
      if(!(S().y===254?walkTo:walkOn)(lx-10,3))continue;
      __px.input.hold('right');step(2);rel();tap('jump',20);step(15);tap('attack',2);lastCut=ticks;step(12);land();
    }
    if(!F().lamps.includes(key))return false;
    M.lanterns++;
    for(let k=0;k<500&&F().ember<95;k++){step();if(gone())return false;}
    return true;
  }
  function mint(){
    // up five ledges, over the top, down two, and to the ground on the far side: a curtain on each. The keeper may
    // start by the brazier or (after the fire went out) under a lantern: the way is taken up from where it stands.
    const tops=[[140,165,240],[290,326,208],[442,494,176],[602,662,144],[754,822,112],[954,1012,144],[1114,1172,176],[1274,1300,272]];
    const on=[[0,216,272],[152,296,240],[312,448,208],[480,608,176],[648,760,144],[808,960,112],[1000,1120,144],[1160,1280,176],[1240,1440,272]];
    const hx=S().x+5,feet=S().y+18;let cur=on.findIndex(([x0,x1,y])=>y===feet&&hx>=x0-6&&hx<=x1+6);
    if(cur===8&&hx<300)cur=0;
    if(cur<0)return false;
    for(let i=cur;i<9;i++){
      if(R.mint.stems[i][0]>S().x+5&&!cutBush(i))return false;
      mtrace.push('c'+i+':'+Math.round(F().ember));
      if(i===2&&!F().lamps.includes('mint:0')&&!kindle(0))return false;   // (the hill is too long for one fire: its two lanterns are the way)
      if(i===5&&!F().lamps.includes('mint:1')&&!kindle(1))return false;
      if(i<8&&!hop(...tops[i]))return false;
    }
    return lighthouse();
  }
  const mtrace=[];
  const go=(what,ok)=>{log.push(`${(ticks/60).toFixed(0)}s ${what}: ${ok?'ok':'FAILED'} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health} fire${Math.round(F().ember)} outs${F().outs}`);return ok;};
  /** A garden is tried until its lighthouse burns: when the fire goes out the keeper stands by a light again and the
   *  way is walked again from there (up to eight times). */
  function garden(id,run){
    if(!there(id))return false;
    const t0=ticks;
    for(let t=0;t<8;t++){
      outsAtStart=F().outs;
      if(run()){M.rooms[id].tries=t+1;M.rooms[id].first=+((ticks-t0)/60).toFixed(0);return go('light '+id,true);}
      rel();step(110);                                                 // the dark, the room again, a breath
      log.push(`   ${id}: try ${t+1} ended @x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health} fire${Math.round(F().ember)} outs${F().outs}`);
    }
    M.rooms[id].tries=9;
    return go('light '+id,false);
  }

  __px.pause(true);
  // (v3.4) the far road opens only after his question is answered; ?open plays the road after the window was opened
  // again (Q8:C: darker courts, a fire that cools faster), which keeps its own record
  const OPEN=new URLSearchParams(location.search).has('open'),SLOT=OPEN?'homeOpen':'home';
  __lumen.setStory({ended:{day:true,night:true},truth:true,choice:OPEN?'open':'answer'});__lumen.leaveToTitle();__lumen.start('far');step(3);
  document.getElementById('confirm-restart').click();step(2);__lumen.setStory({ended:{day:true,night:true},truth:true,choice:OPEN?'open':'answer'});
  const fresh=S().mode==='far'&&F().lit.length===0&&F().outs===0&&S().room==='atrium',ranBefore=S().records[SLOT]?S().records[SLOT].runs:0;
  outs=F().outs;think(90);
  let alive=true;
  for(const [id,run] of [['salt',salt],['snow',snow],['mint',mint]]){if(!alive)break;alive=garden(id,run);}
  // (v3.9) the way home, out of the third garden's lighthouse: the dark behind, the beacon at its end
  const road={ticks:0,rooms:{},lamps:0};
  if(alive){
    const outs0=F().outs,t0=ticks,early=S().done;
    think(120);for(let t=0;t<3&&S().room!=='windway';t++){rel();tap('interact');for(let k=0;k<220&&S().room!=='windway';k++)step();}
    const began=S().room==='windway'&&!early&&!S().story.ended.far;
    const at=runRoad({W,S,run:road,kind:PASSIVE?'passive':'know',step:(k=1)=>{road.ticks+=k;return step(k);}});
    rel();step(40);const cells=Math.ceil(F().ember/20);
    for(let k=0;k<600&&S().x+5<486;k++){__px.input.hold('right');step();}rel();tap('interact');step(20);
    M.home={seconds:+((ticks-t0)/60).toFixed(0),outs:F().outs-outs0,lanterns:road.lamps,rooms:road.rooms,brought:F().way-1,cells};
    alive=go('home',at==='atrium'&&began&&S().done);
  }
  for(let k=0;k<700&&document.getElementById('ending').hidden&&alive;k++)step();
  const ended=S().done&&!document.getElementById('ending').hidden;
  rel();
  const numbers={seconds:+(S().clock).toFixed(0),botSeconds:+(ticks/60).toFixed(0),way:{wind:BLIND?'never waits':'waits behind the walls',snow:UPPER?'over the top':'stone to stone',moths:PASSIVE?'never aimed at':'cut'},paced:HUMAN?'with pauses, as a person looks before acting':'without pauses',
    saltLegs:trace.join(' '),mintFire:mtrace.join(' '),fireWentOut:M.outs,walkedBackForFire:M.walkBacks,hearts:M.hits,deaths:M.deaths,cutsAtMoths:M.parries,lanternsLit:M.lanterns,wayHome:M.home,walkedThere:M.walk,lightAtSeconds:M.lit,byRoom:M.rooms};
  check('the bot starts from an empty record of the far road',fresh,{mode:S().mode});
  // the keeper who never waits for the wind is the design's own negative test: that run passes when it does NOT get through
  if(BLIND){
    check('a keeper who never waits for the wind does not get through the salt-wind court: the fire goes out on every try',!alive&&F().lit.length===0&&M.rooms.salt&&M.rooms.salt.outs>=8,{lit:F().lit,outs:M.outs});
    results.push({name:'what never waiting cost',pass:true,evidence:numbers});
    for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
    return {pass:results.every(r=>r.pass),results,numbers,log};
  }
  check('the three far lighthouses are lit, each reached with real inputs',alive&&F().lit.length===3,log.filter(l=>l.includes('FAILED')||l.startsWith('   ')).slice(-6).concat(log.slice(-2)));
  check('the beacon at home ends the journey (not the third lighthouse) and its record is written by this run, in the place of the answer that opened the road',ended&&!!S().records[SLOT]&&S().records[SLOT].runs===ranBefore+1,{done:S().done,records:S().records,slot:SLOT});
  numbers.road=OPEN?'after the window was opened':'after the window was kept shut';
  results.push({name:'what the far road cost the bot (a person takes longer and loses more)',pass:true,evidence:numbers});
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results,numbers,log};
})()
