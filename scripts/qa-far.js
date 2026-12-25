// The far road (v3.0), run in the actual app at ?test=1. Debug warps isolate scenarios; every jump, cut, dash and
// interaction inside a scenario goes through the same input and fixed-step loop as play.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const state=()=>__px.state(),F=()=>state().far,$=id=>document.getElementById(id);
  const W=await import('/world.js'),FAR=W.FAR,E=W.EMBER,ST=await import('/story.js');
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  const breathe=()=>new Promise(r=>setTimeout(r,0));
  const near=(a,b,tol)=>Math.abs(a-b)<=tol;
  // a cut at the top of a jump from the ground under a lantern
  const strike=(room,i)=>{const [x,y]=FAR[room].lamps[i];warp(room,x-12,y+40);__px.set({invulnerable:true});__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(14);__px.step(30);__px.set({invulnerable:false});};
  const light=room=>{const [x,y]=FAR[room].lighthouse;warp(room,x-14,y-18);__px.step(4);tap('interact');__px.step(4);};
  // (v3.9) from the third lighthouse to the beacon by a warp: the road itself is run in qa-way.js and qa-play-way.js
  const home=(ember=100)=>{__px.input.releaseAll();__px.set({way:'atrium'});__px.set({teleport:[481,254],ember});__px.step(20);tap('interact');__px.step(8);};
  __px.pause(true);
  for(const k of ['lumenfall.qa.far.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  __lumen.forgetStory();__lumen.leaveToTitle();
  check('the far road is not offered before both journeys of the home garden have ended',$('play-far').hidden,{hidden:$('play-far').hidden});
  __lumen.setStory({ended:{day:true}});__lumen.start('far');__px.step(2);
  check('and cannot be opened without them',state().mode==='day',{mode:state().mode});
  __lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true}});
  check('v3.4: with both ended but his question not yet answered, the far road waits',$('play-far').hidden,{hidden:$('play-far').hidden});
  __lumen.start('far');__px.step(2);
  check('v3.4: and cannot be opened before the answer',state().mode==='day',{mode:state().mode});
  __lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true},truth:true,choice:'answer'});
  // (a door's passage keeps the garden still for most of a second: measurements start after it)
  const settle=()=>__px.step(50);
  check('with both ended it is on the title',!$('play-far').hidden&&/세 정원의 등대/.test($('far-sub').textContent),{hidden:$('play-far').hidden,text:$('far-sub').textContent});
  __lumen.start('far');__px.step(3);
  $('confirm-restart').click();__px.step(3);
  check('it opens with its own empty record, at home, in the morning',state().mode==='far'&&__lumen.key==='lumenfall.qa.far.v1'&&state().room==='atrium'&&state().dark===0&&F().lit.length===0&&F().outs===0,{mode:state().mode,key:__lumen.key,room:state().room,dark:state().dark});
  __px.step(3);
  check('the page shows the far road: the lighthouses, the fire in five cells (all five lit at home), no shards',$('lamp-count').textContent==='0/3'&&document.querySelectorAll('#ember-cells i.on').length===5&&!$('ember-hud').hidden&&$('shard-hud').hidden&&$('chapter-title').textContent==='THE FAR ROAD'&&$('harsh').hidden,{count:$('lamp-count').textContent,ember:$('ember-hud').hidden,shard:$('shard-hud').hidden});
  check('home has three ways out, one to each garden',FAR.atrium.doors.map(d=>d.to).sort().join()==='mint,salt,snow',FAR.atrium.doors.map(d=>d.to));
  // through a door, by real input
  warp('atrium',60);__px.step(30);__px.input.hold('left');for(let k=0;k<200&&state().room!=='salt';k++)__px.step(1);__px.step(30);const heldOn=state().room;__px.input.releaseAll();__px.step(2);
  check('the west side leads to the salt-wind court (and a key still held does not carry the keeper back out), which is dark, and the fire is whole',heldOn==='salt'&&state().room==='salt'&&state().dark>.8&&F().ember===100&&$('area-name').textContent==='소금바람 뜰'&&$('area-epithet').textContent==='바닷바람이 머문 뜰',{room:state().room,dark:state().dark,ember:F().ember,name:$('area-name').textContent});
  check('the music of a dark garden is the road\'s',__lumen.audio.music.state==='road',__lumen.audio.music.state);

  // --- salt: the gusts
  settle();warp('salt',1450);__px.set({roomClock:0});__px.step(6);
  const g0=F().gust;__px.set({roomClock:2.4});__px.step(3);const g1=F().gust;__px.set({roomClock:3.1});__px.step(3);const g2=F().gust;
  check('the air is still, then leans for a second, then blows',g0===0&&g1===1&&g2===2,{g0,g1,g2});
  __px.set({roomClock:3.1,ember:100});const sx=state().x;__px.step(60);
  check('behind a wall the wind passes overhead: the keeper is not moved and the fire is whole',near(state().x,sx,1)&&F().ember===100&&!F().exposed,{x:state().x,sx,ember:F().ember});
  warp('salt',1355);__px.set({roomClock:3.1,ember:100});__px.step(2);const ox=state().x;__px.step(8);
  check('in the open it pushes the keeper back as fast as a keeper runs and tears at the fire',state().x>ox+14&&F().ember<97&&F().ember>88,{x:state().x,ox,ember:F().ember});
  warp('salt',1370);__px.set({roomClock:0,ember:100});__px.step(60);
  check('between gusts nothing is lost',F().ember===100,{ember:F().ember});
  warp('salt',FAR.salt.checkpoint[0]-30);__px.set({ember:30,roomClock:0});__px.step(60);
  check('the brazier gives the fire back',F().ember>80,{ember:F().ember});

  // --- a lantern on the way costs fire and becomes the place to stand again
  warp('salt',1450);__px.set({ember:15,roomClock:0});{const [x,y]=FAR.salt.lamps[0];warp('salt',x-12,y+40);__px.set({ember:15,roomClock:0});__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(20);}
  check('with too little fire a lantern stays dark, and the game says why',F().lamps.length===0&&$('toast-title').textContent==='불씨가 모자랍니다',{lamps:F().lamps,toast:$('toast-title').textContent});
  {const [x,y]=FAR.salt.lamps[0];warp('salt',x-12,y+40);__px.set({ember:90,roomClock:0});__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(20);}
  check('with fire to spare the blade kindles it for one cell',F().lamps.join()==='salt:0'&&near(F().ember,72,5)&&JSON.parse(localStorage.getItem('lumenfall.qa.far.v1')).lamps.join()==='salt:0',{lamps:F().lamps,ember:F().ember});
  __px.set({ember:20});__px.step(120);
  check('by a burning lantern the fire comes back',F().ember>40,{ember:F().ember});
  // the fire goes out in the open: the keeper stands again under that lantern, with 60, hearts as they were
  warp('salt',890);__px.set({health:3,ember:2,roomClock:3.1});__px.input.hold('left');
  for(let k=0;k<40&&F().outs===0;k++)__px.step(1);__px.input.releaseAll();
  const outAt=F().outs;for(let k=0;k<200;k++){__px.step(1);if(k>60&&state().x>1350)break;}__px.step(30);await breathe();
  check('when the fire goes out the keeper stands again under the lantern lit last, with 60 of it, and the hearts are as they were',outAt===1&&state().room==='salt'&&near(state().x,FAR.salt.lamps[0][0]-5,6)&&near(F().ember,60,12)&&state().health===3&&JSON.parse(localStorage.getItem('lumenfall.qa.far.v1')).outs===1,{outs:outAt,x:state().x,ember:F().ember,health:state().health});
  // a hit costs fire too
  warp('salt',1450);__px.set({ember:100,roomClock:0});__px.step(2);__px.set({teleport:[1530,290]});__px.step(40);
  check('a fall into a pit costs a heart and a quarter of the fire',state().health===4&&F().ember>68&&F().ember<92,{health:state().health,ember:F().ember});

  // --- the lighthouse
  light('salt');
  check('the fire reaches the salt-wind court\'s lighthouse: the garden wakes and is counted',F().lit.join()==='salt'&&$('lamp-count').textContent==='1/3'&&/소금바람 뜰, 다시 타오르다/.test($('toast-title').textContent)&&!state().done,{lit:F().lit,count:$('lamp-count').textContent,toast:$('toast-title').textContent});
  __px.step(120);
  check('its dark eases away, its lanterns burn, and its music is the morning\'s',state().dark<.2&&__lumen.audio.music.state==='dawn',{dark:state().dark,music:__lumen.audio.music.state});
  __px.set({roomClock:3.1});const ex=state().x;__px.step(40);
  check('in a garden that is awake the wind no longer pushes, the fire no longer fails, and all five cells show',F().ember===100&&!F().exposed&&document.querySelectorAll('#ember-cells i.on').length===5,{ember:F().ember,x:state().x,ex});
  tap('interact');for(let k=0;k<200&&state().room!=='atrium';k++)__px.step(1);__px.step(20);
  check('the lighthouse is the way home, to the door that garden is behind',state().room==='atrium'&&state().x<120,{room:state().room,x:state().x});

  // --- snow
  settle();warp('snow',260);__px.set({ember:100});__px.step(60);
  {const [lx,ly]=FAR.snow.lamps[0];warp('snow',lx-12,ly+40);__px.set({ember:90});__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(20);const lit=F().lamps.includes('snow:0');__px.set({ember:50});__px.step(240);
   check('under a burning lantern of the snow court the fire comes back and is not put out by the snow',lit&&F().ember>80,{lit,ember:F().ember});
   warp('snow',260);__px.set({ember:100});__px.step(60);}
  check('open snow cools the fire',near(F().ember,100-E.snowDrain,2.5),{ember:F().ember});
  {const [x,y]=FAR.snow.stones[0];warp('snow',x-5,y-18);__px.set({ember:20});__px.step(60);}
  const warm1=F().ember,gave1=F().gave[0];__px.step(120);
  check('a warm stone gives warmth for a while, then lies cold',warm1>24&&gave1>20&&F().cold[0]===true&&near(F().gave[0],50,1),{warm1,gave1,cold:F().cold[0],gave:F().gave[0]});
  const spent=F().ember;__px.step(60);
  check('a cold stone gives nothing',F().ember<spent,{spent,now:F().ember});
  warp('snow',FAR.snow.stones[1][0]-5);__px.set({ember:100});
  // (the room was loaded again: its stones are warm; this checks the slow way, on one stone, in place)
  {const [x,y]=FAR.snow.stones[1];__px.set({ember:20});__px.step(130);const cold=F().cold[1];__px.set({teleport:[x-60,y-18],ember:100});for(let k=0;k<13;k++){__px.step(60);__px.set({ember:100});}check('left alone, a cold stone is warm again within about 12 seconds',cold===true&&F().cold[1]===false,{cold,now:F().cold[1],gave:F().gave[1]});}
  await breathe();

  // --- mint
  const away=[{x:900,y:40,state:'stun',timer:60},{x:880,y:40,state:'stun',timer:60}];
  warp('mint',80);__px.set({ember:100,glooms:away});__px.input.hold('right');__px.step(60);__px.input.releaseAll();
  const stem=FAR.mint.stems[0][0];
  check('a mint curtain closes the way',state().x+10<=stem-4&&F().bush[0]===2,{x:state().x,stem});
  check('by the brazier the mist of the first curtain does no harm',F().ember===100,{ember:F().ember});
  __px.set({glooms:[{x:state().x+5-30,y:state().y+9-12,state:'stun',timer:5},away[1]]});tap('attack',2);__px.step(22);
  check('while a moth is with the keeper the curtain will not be cut',F().bush[0]===2&&F().held===true,{bush:F().bush,held:F().held});
  __px.set({glooms:away});__px.step(2);
  tap('attack',2);__px.step(22);const once=F().bush[0];tap('attack',2);__px.step(22);
  check('two cuts open it, and it stays open',once===1&&F().bush[0]===0&&F().cut.join()==='mint:0'&&JSON.parse(localStorage.getItem('lumenfall.qa.far.v1')).cut.join()==='mint:0',{once,bush:F().bush,cut:F().cut});
  __px.input.hold('right');__px.step(40);__px.input.releaseAll();
  check('and the keeper walks through',state().x>stem,{x:state().x,stem});
  // the second curtain stands away from the brazier: there the mist is felt
  warp('mint',222,222);__px.set({ember:100,invulnerable:true,glooms:[{x:900,y:40,state:'stun',timer:60},{x:880,y:40,state:'stun',timer:60}]});__px.step(60);
  check('by a curtain that is not cut the mist chokes the fire',near(F().ember,100-E.mistDrain,2.5)&&F().bush[1]===2,{ember:F().ember,bush:F().bush});
  // the moths of the hill (v3.3: all of them are there when the keeper comes, each sitting by its curtain; they wake as
  // the keeper comes near, two at a time, and none comes out of nothing: the user, the design bot)
  warp('mint',180,222);__px.set({ember:100});
  const moths=()=>state().enemies.filter(e=>e.gloom&&e.gloom!=='gone'),awake=()=>moths().filter(e=>e.gloom!=='sit');
  const S0=FAR.mint.stems.length-FAR.mint.moths,seat=k=>[FAR.mint.stems[k][0]-7,FAR.mint.stems[k][1]-24];
  { const m=moths(),sat=m.slice(1).every(e=>e.gloom==='sit')&&m.every((e,i)=>Math.hypot(e.x-seat(S0+i)[0],e.y-seat(S0+i)[1])<W.LAMP_SAFE+40);   // (the lowest is within reach of where the keeper stands: it wakes at once)
    const e0=F().ember;__px.step(70);const e1=F().ember;
    check('every moth of the hill is there when the keeper comes, sitting by its curtain; the near one wakes and those far off sit on',m.length===FAR.mint.moths&&sat&&awake().length===1&&moths().length===FAR.mint.moths,{n:m.length,sat,awake:awake().length,m:m.map(e=>[Math.round(e.x),Math.round(e.y),e.gloom])}); }
  { const [sx,sy]=seat(S0+2);__px.input.releaseAll();                // two are made awake in the same tick the keeper comes, far off
    __px.set({warp:{room:'mint',x:sx-5,y:158},invulnerable:true,ember:100,glooms:[{x:900,y:40,state:'stun',timer:60},{x:880,y:40,state:'stun',timer:60}]});   // (on its ledge, 27 px from it: where a moth's drain is felt, Codex)
    let close=1e9;for(let k=0;k<60;k++){__px.step(1);close=Math.min(close,Math.hypot(state().x+5-sx,state().y+9-sy));}
    const still=moths().some(e=>e.gloom==='sit'&&Math.abs(e.x-sx)<2&&Math.abs(e.y-sy)<2);
    check('with two awake the next one sits on even beside the keeper, and one that sits does not take of the fire',still&&close<E.clingReach+18&&awake().length===2&&F().ember>=100-E.mistDrain-1,{still,close:Math.round(close),awake:awake().length,ember:F().ember});
    const f0=F().freed;__px.set({glooms:[{},{},{y:sy+10}]});tap('attack',2);__px.step(24);   // (a cut that lands holds the world 3 ticks: the next is pressed after the first is over)
    const cut1=moths().find(e=>Math.abs(e.x-sx)<2),aw1=awake().length;tap('attack',2);__px.step(24);
    check('cut while two are awake, a moth that sits takes the cut and sits on (no third wakes), and a second cut lets it go',cut1&&cut1.gloom==='sit'&&cut1.hp===1&&aw1===2&&F().freed===f0+1&&!moths().some(e=>Math.abs(e.x-sx)<2),{cut1,aw1,freed:F().freed,f0}); }
  const base=F().freed;                                               // (the check above let one go)
  warp('mint',180,222);__px.set({ember:100,invulnerable:true,glooms:[{x:state().x+5+30,y:state().y+9-12,state:'stun',timer:3},{x:900,y:40,state:'stun',timer:60}]});__px.step(60);
  check('a moth at the keeper\'s side takes of the fire without touching',F().ember<100-4&&state().health===5,{ember:F().ember});
  __px.set({invulnerable:false,ember:100,glooms:[{x:state().x+5+30,y:state().y+9-6,state:'fold',timer:.4,hp:2},{x:900,y:40,state:'stun',timer:60}]});tap('attack',2);__px.step(10);
  check('cut while it folds to strike, a moth is let go at once',F().freed===base+1&&moths().length===FAR.mint.moths-base-1,{freed:F().freed,moths:moths().length});
  { __px.set({invulnerable:true});let most=0,formed=0;
    for(let k=0;k<200;k++){__px.step(1);most=Math.max(most,moths().length);formed+=moths().filter(e=>e.gloom==='form').length;}
    check('none gathers out of nothing while the keeper is on the hill (v3.3: one came 2.5 s after each was let go)',most===FAR.mint.moths-base-1&&formed===0&&awake().length<=2,{most,formed,awake:awake().length});
    warp('mint',180,222);const m=moths();
    const no=k=>+k.split(':')[1],empty=F().freedAt.map(k=>seat(no(k))),taken=Array.from({length:FAR.mint.moths},(_,k)=>S0+k).filter(k=>!F().freedAt.includes('mint:'+k)).map(seat);
    const at=([x,y])=>m.some(e=>Math.hypot(e.x-x,e.y-y)<4),higherFirst=F().freedAt.length>=2&&no(F().freedAt[0])>no(F().freedAt[1]);
    check('coming onto the hill again, those let go are not there, a higher one let go first included: their seats stay empty and every other is taken (Codex)',higherFirst&&F().freedAt.length===F().freed&&m.length===FAR.mint.moths-F().freed&&!empty.some(at)&&taken.every(at),{freedAt:F().freedAt,m:m.map(e=>[Math.round(e.x),Math.round(e.y)])}); }
  { // a burning lantern is a safe place: a moth sitting where a lantern's light falls is let go by it, when the lantern is
    // lit and when the keeper comes onto the hill with it burning (Gemini: the light pushed it off its curtain into the ledge)
    const inLight=e=>FAR.mint.lamps.some(([lx,ly],i)=>F().lamps.includes('mint:'+i)&&Math.hypot(e.x-lx,e.y-(ly-4))<W.LAMP_SAFE);
    const [ax,ay]=FAR.mint.lamps[0],s2=S0+1;__px.input.releaseAll();
    __px.set({warp:{room:'mint',x:ax-12,y:ay+40},invulnerable:true,ember:100,glooms:[{},{x:900,y:40,state:'stun',timer:60},{x:880,y:40,state:'stun',timer:60}]});__px.step(1);
    const sat=moths().some(e=>e.gloom==='sit'&&Math.hypot(e.x-seat(s2)[0],e.y-seat(s2)[1])<2);
    __px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(44);
    check('a moth sitting where a lantern\'s new light falls is let go by it, and no moth is left in the light',sat&&F().lamps.includes('mint:0')&&F().freedAt.includes('mint:'+s2)&&!moths().some(inLight),{sat,lamps:F().lamps,freedAt:F().freedAt});
    const [bx,by]=FAR.mint.lamps[1],s5=S0+4;__px.input.releaseAll();     // the moth of that seat is awake and far off when the light is lit
    __px.set({warp:{room:'mint',x:bx-12,y:by+40},ember:100,glooms:[{x:1250,y:40,state:'stun',timer:60},{x:1300,y:40,state:'stun',timer:60}]});__px.step(1);
    __px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(44);
    const lit=F().lamps.includes('mint:1'),before=F().freedAt.includes('mint:'+s5);
    warp('mint',180,222);
    check('coming onto the hill with a lantern burning over a seat, the moth of that seat is let go by the light, not pushed off its curtain',lit&&!before&&F().freedAt.includes('mint:'+s5)&&!moths().some(inLight)&&moths().filter(e=>e.gloom==='sit').every(e=>Array.from({length:FAR.mint.moths},(_,k)=>seat(S0+k)).some(([x,y])=>Math.hypot(e.x-x,e.y-y)<1)),{lit,before,freedAt:F().freedAt,m:moths().map(e=>[Math.round(e.x),Math.round(e.y),e.gloom])}); }
  __px.set({invulnerable:true});
  for(let n=0;n<8&&F().freed<FAR.mint.moths;n++){
    __px.set({glooms:[{x:state().x+5+28,y:state().y+9-6,state:'fold',timer:.4,hp:2},{x:state().x+5+28,y:state().y+9-6,state:'fold',timer:.4,hp:2}]});tap('attack',2);__px.step(12);await breathe();
  }
  __px.step(300);const stay=moths().length;warp('mint',180,222);__px.step(70);
  check('when all of the hill\'s moths are let go, no more come, not even when the keeper comes again',F().freed===FAR.mint.moths&&stay===0&&moths().length===0,{freed:F().freed,stay,moths:moths()});
  __px.set({invulnerable:false});

  // --- a memory of another garden
  {const m=(await import('/story.js')).FAR_MEMORIES.find(m=>m.room==='mint');warp('mint',m.x-5,m.y-9);__px.step(6);}
  check('a far garden keeps one memory of its own, and the chronicle has a fifth chapter for it',__lumen.story.farMem.join()==='mint:m'&&$('toast-title').textContent==='안개 속의 빌린 씨앗',{farMem:__lumen.story.farMem,toast:$('toast-title').textContent});
  __lumen.toggleJournal(true);
  check('the chronicle shows the fifth chapter and the three far keepers',[...document.querySelectorAll('#journal-list h3')].some(h=>/제5장/.test(h.textContent)&&/1 \/ 3/.test(h.textContent))&&[...document.querySelectorAll('#journal-list h3')].some(h=>/지키던 이들/.test(h.textContent)&&/\/ 7/.test(h.textContent)),[...document.querySelectorAll('#journal-list h3')].map(h=>h.textContent));
  __lumen.toggleJournal(false);

  // --- the other two lighthouses, and the end
  light('snow');
  check('two far lighthouses burn and the journey goes on',F().lit.length===2&&!state().done,{lit:F().lit,done:state().done});
  const ranBefore=state().records.home?state().records.home.runs:0;
  light('mint');
  check('v3.9: the third does not end it: no record is written, the way home opens',!state().done&&F().lit.length===3&&F().way===1&&!state().records.home&&__lumen.story.ended.far!==true&&/고향의 불이 꺼져/.test($('toast-title').textContent)&&/뿌리 길/.test($('objective').textContent),{done:state().done,way:F().way,toast:$('toast-title').textContent,goal:$('objective').textContent});
  home(70);
  check('the beacon at home ends the journey: the record is written at once',state().done&&F().lit.length===3&&state().records.home&&state().records.home.runs===ranBefore+1&&state().records.home.best>0&&state().records.home.unbroken!==true&&__lumen.story.ended.far===true,{done:state().done,records:state().records,ended:__lumen.story.ended});
  for(let k=0;k<700&&$('ending').hidden;k++)__px.step(1);
  check('the ending is the far road\'s own, with what it cost',!$('ending').hidden&&$('ending-title').textContent==='이어진 불씨'&&/먼 등대 3곳/.test($('end-stats').textContent)&&/불씨가 꺼진 횟수 1/.test($('end-stats').textContent)&&/◌ 꺼지지 않은 불/.test($('end-stats').textContent),{title:$('ending-title').textContent,stats:$('end-stats').textContent});
  $('keep-exploring').click();__px.step(3);
  const kept=JSON.parse(localStorage.getItem('lumenfall.qa.far.v1'));
  check('the end is in the stored record and survives being read back',kept.ended===true&&W.sanitizeSave(kept,'far').ended===true&&kept.way===5&&W.sanitizeSave({...kept,lit:['salt']},'far').ended===false,{ended:kept.ended,lit:kept.lit,way:kept.way});
  __lumen.leaveToTitle();
  check('the title shows the far road\'s time and marks',/최고 \d+:\d\d ◌[☼○]/.test($('far-sub').textContent)&&/먼 길 ✓/.test($('intro-chron').textContent),{sub:$('far-sub').textContent,chron:$('intro-chron').textContent});
  __lumen.start('far');__px.step(3);
  check('an ending that was shown is not shown again',$('ending').hidden&&state().records.home.runs===ranBefore+1,{hidden:$('ending').hidden,runs:state().records.home.runs});
  check('the far road is as it was left',state().mode==='far'&&state().done&&F().lit.length===3,{mode:state().mode,done:state().done});
  __lumen.leaveToTitle();__lumen.start('day');__px.step(3);
  check('the first journey is untouched by it',state().mode==='day'&&state().far===null&&!$('lamp-hud').hidden===false&&$('ember-hud').hidden&&!$('shard-hud').hidden,{mode:state().mode,ember:$('ember-hud').hidden});
  __lumen.leaveToTitle();__lumen.start('far');__px.step(3);
  $('confirm-restart').click();__px.step(3);
  check('starting the far road again clears only the far road',F().lit.length===0&&F().outs===0&&__lumen.story.ended.far===true&&__lumen.story.farMem.length===1,{lit:F().lit,story:__lumen.story.ended});

  // --- the gentler road
  $('gentle').click();__px.step(2);
  warp('snow',260);__px.set({ember:100});__px.step(60);
  check('on the gentler road the fire fails half as fast, and the road is marked as eased',near(F().ember,100-E.snowDrain/2,1.5)&&state().gentle&&state().eased,{ember:F().ember,gentle:state().gentle});
  for(const g of W.FAR_COURTS)light(g);home();
  check('a gentler road keeps its record apart',state().done&&state().records.homeGentle&&state().records.homeGentle.runs===1&&state().records.home.runs===ranBefore+1,state().records);
  for(let k=0;k<700&&$('ending').hidden;k++)__px.step(1);
  $('keep-exploring').click();__px.step(3);$('confirm-restart').click();__px.step(3);
  // a road without the fire ever going out
  for(const g of W.FAR_COURTS)light(g);home();
  check('a road on which the fire never went out earns its mark',state().records.home.unbroken===true&&state().records.home.runs===ranBefore+2,state().records.home);
  for(let k=0;k<700&&$('ending').hidden;k++)__px.step(1);
  check('and the ending says so',/❂ 꺼지지 않은 불/.test($('end-stats').textContent),$('end-stats').textContent);
  $('keep-exploring').click();__px.step(3);
  // --- (v3.4, Q8:C) the road after the window was opened again: darker, and the fire cools faster
  {const runs=state().records.home.runs;
   __lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true,far:true},truth:true,choice:'open'});__lumen.start('far');__px.step(3);$('confirm-restart').click();__px.step(3);
   const EO=W.EMBER_OPEN;
   warp('snow',260);__px.step(90);const dark=state().dark;
   check('v3.4: on the road after the window was opened the courts are darker',near(dark,W.FAR_DARK.open,.02)&&W.FAR_DARK.open>W.FAR_DARK.answer,{dark,open:W.FAR_DARK.open,answer:W.FAR_DARK.answer});
   __px.set({ember:100});__px.step(60);
   check('v3.4: and open snow cools the fire faster',near(F().ember,100-EO.snowDrain,2.5)&&EO.snowDrain>E.snowDrain,{ember:F().ember,drain:EO.snowDrain});
   for(const g of W.FAR_COURTS)light(g);home();
   for(let k=0;k<700&&$('ending').hidden;k++)__px.step(1);
   check('v3.4: that road keeps its own record and ends in its own words',state().done&&state().records.homeOpen&&state().records.homeOpen.runs===1&&state().records.home.runs===runs&&$('ending-title').textContent===ST.FAR_ENDING_OPEN.title,{records:state().records,title:$('ending-title').textContent});
   $('keep-exploring').click();__px.step(3);}
  for(const k of ['lumenfall.qa.far.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1','lumenfall.qa.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
