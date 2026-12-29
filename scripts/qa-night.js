// The long night (v2.0), run in the actual app at ?test=1&mode=night. Debug warps isolate scenarios; every jump, cut,
// dash and interaction inside a scenario goes through the same input and fixed-step loop as play.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const state=()=>__px.state();
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  const ROOMS=(await import('/world.js')).ROOMS,LAMP_SAFE=(await import('/world.js')).LAMP_SAFE;
  const allGems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  // a cut at the top of a jump from the floor under a lantern (the high one in the atrium takes the air jump too)
  const strike=(room,i)=>{
    const [x,y]=ROOMS[room].lamps[i],shelf=room==='depths'&&i===0;     // (v5.0: from the stone beside it)
    if(shelf)warp(room,62,166);else warp(room,x-12);__px.set({invulnerable:true});
    if(shelf){__px.step(4);__px.input.hold('right');__px.step(1);__px.input.releaseAll();__px.input.tap('jump',16);__px.step(12);}
    else if(y<190){__px.input.tap('jump',18);__px.step(20);__px.input.tap('jump',16);__px.step(13);}   // released, then pressed again in the air
    else{__px.input.tap('jump',20);__px.step(15);}
    __px.input.tap('attack',2);__px.step(14);__px.step(40);
  };
  // (v3.4) the keeper who reads his cue: scripts/qa-duelbot.js
  const breathe=()=>new Promise(r=>setTimeout(r,0)),{duelBot}=await import('/scripts/qa-duelbot.js');
  __px.pause(true);
  document.getElementById('confirm-restart').click();__px.step(2);
  check('the long night opens with its own empty record',state().mode==='night'&&state().lamps.length===0&&state().held===0&&__lumen.key==='lumenfall.qa.one.v1',{mode:state().mode,key:__lumen.key});
  check('the room starts dark',state().dark>.9,state().dark);
  // (v3.1.1) the lantern in the air: its light falls only on the play plane, so in the air a soft pool lies on the ground
  // below it, and only then (the user: the lantern did not seem to apply while jumping)
  {const r=__lumen.app.renderer,orig=r.addLight;let names=[];r.addLight=l=>{names.push(l&&l.name);return orig.call(r,l);};
   names=[];__px.step(1);const onGround=names.filter(n=>n==='keeper-ground').length;
   __px.input.tap('jump',20);__px.step(16);names=[];__px.step(1);const inAir=names.filter(n=>n==='keeper-ground').length,keeper=names.includes('keeper');
   __px.step(60);r.addLight=orig;
   check('the lantern lights the ground under it while the keeper is in the air, and only then',onGround===0&&inAir===1&&keeper,{onGround,inAir,keeper});}
  __px.step(1500);
  check('a keeper who stands still at the start for 25 seconds is not harmed: the resting light is a safe place',state().health===5&&state().enemies.filter(e=>e.gloom).every(e=>Math.hypot(e.x-378,e.y-248)>=59),{health:state().health,gloom:state().enemies.filter(e=>e.gloom)});
  check('the music of a dark room is the sleeping one',__lumen.audio.music.state==='sleep',__lumen.audio.music.state);

  // --- movement and gates: nothing to find first
  check('(v5.0) the night begins with everything the day gave, and with no shard',['dash','double','glide','stomp'].every(a=>state().abilities.includes(a))&&__lumen.save.seals.length===2&&__lumen.save.gems.length===0,__lumen.save);
  // roots over the hole to the deep: ground to stand on, and no way
  warp('depths',760);__px.step(60);tap('jump',20);__px.step(80);
  check('(v5.0) at night roots lie over the way to the deep, and one stands on them',state().room==='depths'&&state().y===254&&state().health===5,{room:state().room,y:state().y,health:state().health});
  warp('archive',40);__px.input.hold('left');__px.step(60);__px.input.releaseAll();
  check('(v5.0) and the way out to the far gardens is shut by them',state().room==='archive'&&state().x>=26&&__lumen.told.title==='뿌리가 막은 길',{room:state().room,x:state().x,told:__lumen.told});
  __px.step(260);
  warp('atrium',470,174);__px.step(40);tap('jump',26);for(let k=0;k<200&&state().room==='atrium';k++)__px.step(1);__px.step(60);
  check('the high door is open from the start',state().room==='canopy',state().room);
  warp('archive',205);tap('interact');
  check('no relic waits in the night: it was found by day',__lumen.save.abilities.length===4&&document.getElementById('toast-title').textContent!=='바람의 걸음',__lumen.save.abilities);

  // --- a lantern costs a shard
  strike('atrium',0);
  check('a lantern stays dark without a shard, and says why',state().lamps.length===0&&__lumen.told.title==='빛 조각이 필요합니다',{lamps:state().lamps,told:__lumen.told});
  warp('atrium',262);__px.step(200);                               // under the dark lantern, once the toast has gone
  check('under a dark lantern the keeper is told what it needs',/빛 조각이 필요/.test(document.getElementById('prompt').textContent)&&!document.getElementById('prompt').hidden,document.getElementById('prompt').textContent);
  const h0=state().held;warp('atrium',215,214);__px.step(4);
  check('a shard is picked up in the dark',h0===0&&state().held===1&&__lumen.save.gems.join()==='atrium:0',{h0,held:state().held,gems:__lumen.save.gems});
  warp('atrium',262);__px.step(12);
  check('with a shard in hand the prompt names the blade',/칼날로 등불 깨우기/.test(document.getElementById('prompt').textContent),document.getElementById('prompt').textContent);
  warp('atrium',215,214);__px.step(4);
  strike('atrium',0);
  check('the blade kindles the lantern and spends the shard',state().lamps.join()==='atrium:0'&&state().held===0,{lamps:state().lamps,held:state().held});
  check('the lantern is saved at once',JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).lamps.join()==='atrium:0',localStorage.getItem('lumenfall.qa.one.v1'));
  check('the room grows lighter',state().dark<.75&&state().dark>.6,state().dark);
  __px.set({gems:allGems});const before=state().held;
  strike('atrium',0);
  check('a burning lantern is never kindled twice',state().lamps.length===1&&state().held===before,{lamps:state().lamps,held:state().held,before});

  // --- the gloom moth
  warp('atrium',560);__px.step(70);                                 // away from the burning lantern: its light is a safe place
  __px.set({gloom:{x:605,y:250,state:'orbit',cool:0,angle:0}});__px.step(4);
  const folded=state().enemies.find(e=>e.gloom).gloom;
  check('(v4.5) the first moth that folds is not explained',document.getElementById('hint').hidden,document.getElementById('hint').textContent);
  __px.step(60);
  check('the gloom moth folds, then strikes',folded==='fold'&&state().health===4,{folded,health:state().health});
  check('its touch knocks one unspent shard back to where it was found',state().held===before-1&&!__lumen.save.gems.includes('atrium:0'),{held:state().held,gems:__lumen.save.gems.length});
  check('the lost shard is saved as lost at once',JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).gems.length===__lumen.save.gems.length,JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).gems.length);
  __px.set({invulnerable:true});
  __px.set({gloom:{x:280,y:200,state:'orbit',cool:99}});__px.step(1);
  const g=state().enemies.find(e=>e.gloom),away=Math.hypot(g.x-270,g.y-200);
  check('the gloom cannot enter a burning lantern\'s light',away>=LAMP_SAFE-1,{away});
  warp('atrium',500);__px.set({invulnerable:true});
  __px.set({gloom:{x:530,y:263,state:'stun',timer:9,cool:99}});
  __px.input.tap('attack',2);__px.step(20);const one=state().enemies.find(e=>e.gloom);
  __px.set({gloom:{x:530,y:263,state:'stun',timer:9}});
  __px.input.tap('attack',2);__px.step(20);const two=state().enemies.find(e=>e.gloom);
  check('two cuts drive it off, and nothing is explained',one.hp===1&&two.gloom==='gone'&&document.getElementById('hint').hidden,{one,two});
  { __px.step(440);                                                  // (v3.3: it used to gather again 6 s later)
    const live=()=>state().enemies.filter(e=>e.gloom&&e.gloom!=='gone'),stays=live().length,dark=state().dark;
    warp('garden',860);warp('atrium',500);__px.step(2);const back=live();
    check('in a room that still sleeps it does not come back while the keeper is there, only when the keeper comes in again',stays===0&&dark>0&&back.length===1&&back[0].hp===2,{stays,dark,back}); }

  // --- waking a room
  __px.set({gems:allGems});
  strike('atrium',2);strike('atrium',1);
  check('the high lantern is reached with the air jump',state().lamps.includes('atrium:1'),state().lamps);
  __px.step(120);
  check('a room with every lantern burning wakes: the dark lifts and the gloom is gone',state().dark===0&&state().enemies.every(e=>!e.gloom||e.gloom==='gone'),{dark:state().dark,enemies:state().enemies});
  check('the woken room plays its own event',state().wake>=0&&state().wake<10,state().wake);
  check('when the room wakes its music wakes with it',__lumen.audio.music.state==='awake',__lumen.audio.music.state);
  { const [lx]=ROOMS.atrium.lamps[0];warp('atrium',lx-12);__px.set({invulnerable:true});__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);
    let far=0;for(let k=0;k<50;k++){__px.step(1);far=Math.max(far,Math.abs(state().swing[0]));}
    const lit=state().lamps.length;__px.step(260);
    check('a burning lantern swings when the blade strikes it, and comes to rest',far>=1.5&&far<=3&&state().swing[0]===0&&state().lamps.length===lit,{far,rest:state().swing[0]}); }
  warp('atrium',583);__px.step(330);tap('interact');
  check('the night left words on a stone',document.getElementById('toast-title').textContent==='밤이 남긴 말'&&/조각을 품으면/.test(document.getElementById('toast-body').textContent),document.getElementById('toast-title').textContent);
  { __lumen.everySign=true;const sign=document.getElementById('prompt'),own=(__px.step(5),sign.hidden);warp('atrium',14);__px.step(6);
    check('(v5.3) the card holds back the sign of its own stone only: a way beside it is still named',own&&!document.getElementById('toast').hidden&&!sign.hidden&&/이끼 묘상/.test(sign.textContent),{own,card:!document.getElementById('toast').hidden,sign:sign.textContent});__lumen.everySign=false; }
  warp('atrium',300);__px.input.hold('right');__px.step(90);__px.input.releaseAll();
  check('the garden answers the keeper: kits are alive and some gave way',state().life.active>=6&&state().life.reactive>0&&state().life.reacted>0,state().life);
  warp('garden',860);warp('atrium',300);__px.step(5);
  check('a woken room stays awake and empty of gloom',state().dark===0&&!state().enemies.some(e=>e.gloom),{dark:state().dark,enemies:state().enemies.length});

  // --- every lantern, by real jumps and cuts; the beacon waits for all of them
  const order=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>[id,i])).filter(([id])=>id!=='atrium');
  const last=order.pop();
  for(const [id,i] of order)strike(id,i);
  check('14 lanterns burn',state().lamps.length===14,state().lamps);
  warp('atrium',495);tap('interact');
  check('the beacon will not call the dawn while one lantern is dark, and says so',!state().done&&document.getElementById('ending').hidden&&__lumen.told.title==='아직 밤이 깊습니다',{done:state().done,told:__lumen.told});
  strike(last[0],last[1]);
  check('every lantern in the garden can be kindled',state().lamps.length===15,state().lamps);
  warp('atrium',495);__px.step(200);tap('interact');
  check('v3.4: with all 15 burning the beacon calls him down under the rose window, and the night does not end yet',!!state().duel&&state().duel.layer===0&&!state().done&&state().finale===null&&document.getElementById('ending').hidden,{duel:state().duel,done:state().done});
  check('v3.4: the night\'s clock stops at the beacon, and nothing is recorded before the answer',state().night.stopped>0&&!state().records.night,{night:state().night,records:state().records});
  const clock0=state().clock,won=await duelBot();
  check('v3.4: a keeper who cuts as he comes opens all three layers, struck once at most, inside a minute',won.end&&won.end.phase==='won'&&won.end.beacon===3&&won.hits<=1&&won.seconds<60,won);
  check('v3.4: the clock does not run in the duel',state().clock===clock0&&state().night.won===true,{clock0,clock:state().clock,night:state().night});
  for(let k=0;k<900&&state().finale===null;k++)__px.step(1);
  check('the dawn comes after the last layer, still with no record',state().finale!==null&&!state().done&&!state().records.night,{finale:state().finale,done:state().done});
  const x0=state().x;__px.input.hold('right');__px.step(240);const during=state().x;__px.input.releaseAll();
  check('the keeper only watches while the dawn comes',Math.abs(during-x0)<2&&state().finale>3.8,{x0,during,finale:state().finale});
  __px.step(110);
  check('v2.10: the look rises to the rose window by the camera itself, not by pushing the finished picture (which smeared its edge, live)',state().cam.y<=12&&state().finale>5.5&&Math.abs(state().shake[1])<=3,{cam:state().cam,finale:state().finale,shake:state().shake});
  for(let k=0;k<900&&!(state().truth&&state().truth.asking);k++)__px.step(1);
  check('v3.4: after the dawn he asks, and the question waits for the keeper',state().finale===null&&!!state().truth&&state().truth.kind==='ask'&&state().truth.asking&&!state().done,{truth:state().truth,done:state().done});
  __px.step(300);
  check('v3.4: no clock runs on the question',state().truth&&state().truth.asking&&!state().done,state().truth);
  tap('left');tap('attack',2);
  check('v3.4: the answer ends the night and writes its record at once',state().done&&state().records.night&&state().records.night.best>0&&state().records.night.runs===1&&state().truth.choice==='answer',{done:state().done,records:state().records});
  {const kept=JSON.parse(localStorage.getItem('lumenfall.qa.story.v1'));check('v3.4: the answer is kept in the chronicle beside the ended night',kept.truth===true&&kept.choice==='answer'&&kept.ended.night===true,{truth:kept.truth,choice:kept.choice,ended:kept.ended});}
  const W=await import('/world.js'),near=JSON.parse(localStorage.getItem('lumenfall.qa.one.v1'));
  check('the answer is in the stored record and survives being read back',near.mode==='night'&&near.ended===true&&near.lamps.length===15&&W.sanitizeSave(near).ended&&state().held===allGems.length-15,{ended:near.ended,lamps:near.lamps.length,held:state().held});
  check('the night\'s time is kept as one record, with the shards kept',state().records.night&&state().records.night.best>0&&state().records.night.runs===1&&state().records.night.kept===allGems.length-15,state().records);
  const nightTime=near.seconds;
  // --- (v5.0) the morning comes where the keeper stands: no panel, no title
  for(let k=0;k<2400&&state().mode==='night';k++)__px.step(1);__px.step(30);
  const kept=JSON.parse(localStorage.getItem('lumenfall.qa.one.v1'));
  check('(v5.0) after the answer the morning comes in place: no panel, no title, everything kept',state().mode==='far'&&state().room==='atrium'&&document.getElementById('ending').hidden&&document.getElementById('intro').hidden&&kept.mode==='far'&&!kept.ended&&kept.past.night===nightTime&&W.homeLamps(kept)===18&&kept.abilities.length===4&&kept.gems.length===24,{mode:state().mode,kept,nightTime});
  check('(v5.0) the home garden is light and nobody\'s moths are in it',state().dark===0&&!state().enemies.some(e=>e.gloom),{dark:state().dark,enemies:state().enemies});
  check('the dawn has its own music, and it stays in the rooms after it',__lumen.audio.music.state==='dawn',__lumen.audio.music.state);
  warp('archive',40);__px.step(20);__px.input.hold('left');for(let k=0;k<120&&state().room==='archive';k++)__px.step(1);__px.input.releaseAll();__px.step(30);
  check('(v5.0) and the roots have let go: one walks out of the store room into the court of salt',state().room==='salt'&&state().dark>.9,{room:state().room,dark:state().dark});
  __lumen.leaveToTitle();
  check('the title says where the one journey stands',!document.getElementById('intro').hidden&&document.getElementById('play-name').textContent==='이어서 걷기'&&/^먼 정원 · \d+:\d\d$/.test(document.getElementById('play-sub').textContent),document.getElementById('play-sub').textContent);
  __lumen.start();__px.step(3);
  check('and it goes on from there',state().mode==='far'&&state().room==='salt',{mode:state().mode,room:state().room});
  __lumen.leaveToTitle();__lumen.start('night');__px.step(3);
  strike('atrium',0);
  document.getElementById('confirm-restart').click();__px.step(2);
  check('(QA) the night begins anew: no lantern, no shard, the abilities there',state().mode==='night'&&state().lamps.length===0&&state().held===0&&JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).abilities.includes('dash'),{lamps:state().lamps});
  __px.set({gems:['atrium:0','atrium:1']});document.getElementById('gentle').click();
  check('the gentler night is a choice kept in the night\'s own record',state().gentle&&state().eased&&JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).gentle===true&&/켬/.test(document.getElementById('gentle').textContent),{gentle:state().gentle});
  warp('atrium',560);__px.step(110);const hp=state().health,had=state().held;
  __px.set({gloom:{x:605,y:250,state:'orbit',cool:0,angle:0}});__px.step(130);
  check('in the gentler night the gloom still strikes but takes no shard',state().health===hp-1&&state().held===had,{hp,now:state().health,had,held:state().held});
  document.getElementById('gentle').click();
  check('turned off again, the night stays marked as eased',!state().gentle&&state().eased&&W.sanitizeSave(JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')),'night').eased,{gentle:state().gentle,eased:state().eased});
  document.getElementById('confirm-restart').click();__px.step(2);
  check('a new night starts unmarked',!state().gentle&&!state().eased,{gentle:state().gentle,eased:state().eased});
  // --- the harsh night (v2.11): the other choice, made before the first lantern burns
  {
  const harshB=document.getElementById('harsh'),moths=()=>state().enemies.filter(e=>e.gloom),lampIds=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>[id,i]));
  // (three whole nights are lit below: the page answers the harness between lanterns, or it is taken for hung)
  const lightAll=async()=>{__px.set({gems:allGems});for(const [id,i] of lampIds)if(!state().lamps.includes(id+':'+i)){strike(id,i);await breathe();}};
  // (v3.4) the beacon, the duel won by the bot, the dawn, and the answer (asked only the first time: after it the same answer is given)
  const toDawn=async()=>{warp('atrium',495);__px.step(200);tap('interact');const w=await duelBot();let R=null,F=0,H=false;for(let k=0;k<3600&&state().mode==='night';k++){F=state().falls;H=state().harsh;__px.step(1);const T=state().truth;if(T&&T.asking){tap('left');tap('attack',2);}}__px.step(5);return {...w,R:structuredClone(state().records),F,H,mode:state().mode,lit:state().lamps.length,duel:!!state().duel,marks:__lumen.save.past.marks||[]};};
  const ranBefore=state().records.night?state().records.night.runs:0;
  warp('garden',300);__px.step(3);const lone=moths().length;
  check('the harsh night is offered before the first lantern burns',!harshB.hidden&&/끔/.test(harshB.textContent)&&!state().harsh&&lone===1,{hidden:harshB.hidden,text:harshB.textContent,lone});
  harshB.click();__px.step(2);
  check('chosen, it is kept in the night\'s record, the page says so, and a second moth gathers in the room',state().harsh&&JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).harsh===true&&moths().length===2&&document.getElementById('chapter-title').textContent==='THE HARSH NIGHT',{harsh:state().harsh,moths:moths().length,title:document.getElementById('chapter-title').textContent});
  const twos=Object.keys(ROOMS).map(id=>{warp(id,ROOMS[id].spawn[0]);__px.step(2);const m=moths();return m.length===2&&Math.abs(m[0].x-m[1].x)>60;});
  check('every dark room of the harsh night holds two moths that start apart',twos.every(Boolean),twos);
  { warp('garden',300);__px.step(2);const live=()=>moths().filter(e=>e.gloom!=='gone'),at=()=>({x:state().x+5+28,y:state().y+9-4,state:'stun',timer:9});
    __px.set({invulnerable:true,glooms:[{x:120,y:60,state:'stun',timer:60},at()]});tap('attack',2);__px.step(16);
    __px.set({glooms:[{x:120,y:60,state:'stun',timer:60},at()]});tap('attack',2);__px.step(16);const after=live().length;
    harshB.click();__px.step(2);const off=live().length;harshB.click();__px.step(2);const on=live().length;__px.set({invulnerable:false});
    check('a moth driven off stays counted when the night is made gentler and harsh again in the room: it does not come back whole (Codex)',after===1&&off===0&&on===1&&state().harsh,{after,off,on,harsh:state().harsh}); }
  __px.set({gems:allGems.slice(0,4)});
  warp('atrium',560);__px.step(110);const h0=state().health,g0=state().held;
  __px.set({glooms:[{x:605,y:250,state:'orbit',cool:0,angle:0},{x:120,y:60,state:'stun',timer:60}]});__px.step(130);
  const h1=state().health,g1=state().held,m1=moths()[0].marked;
  check('a moth\'s first touch takes one heart and one shard, and leaves gold on its wings',h1===h0-1&&g1===g0-1&&m1===true,{h0,h1,g0,g1,m1});
  __px.set({glooms:[{x:state().x+55,y:250,state:'orbit',cool:0,angle:0}]});__px.step(150);
  check('the same moth\'s next touch takes two hearts and still one shard',state().health===h1-2&&state().held===g1-1,{h1,now:state().health,g1,held:state().held});
  warp('atrium',560);__px.step(2);
  __px.set({glooms:[{x:590,y:262,state:'stun',timer:5,marked:true,hp:2},{x:120,y:60,state:'stun',timer:60}]});tap('attack',2);__px.step(12);
  check('one cut takes the gold off',moths()[0].marked!==true&&moths()[0].hp===1,moths()[0]);
  __px.set({glooms:[{x:state().x+55,y:250,state:'orbit',cool:0,angle:0,marked:false}]});__px.step(150);
  check('after the cut its touch takes one heart again',state().health===4,{health:state().health});
  __px.set({health:1,glooms:[{x:state().x+55,y:250,state:'orbit',cool:0,angle:0,marked:false},{x:120,y:60,state:'stun',timer:60}]});__px.step(150);
  check('a fall is counted in the night\'s own record',state().falls===1&&JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).falls===1&&state().health===5,{falls:state().falls,health:state().health});
  __px.set({gems:allGems.slice(0,4)});strike('atrium',0);
  check('once a lantern burns the harsh night can only be left',state().lamps.length===1&&!harshB.hidden&&/켬/.test(harshB.textContent)&&/다시 켤 수 없어요/.test(harshB.dataset.say),{lamps:state().lamps.length,text:harshB.textContent});
  await lightAll();let D=await toDawn();await breathe();
  let hr=state().records.nightHarsh||{};
  check('a harsh night that reaches the dawn after a fall writes its own record, without the wick',state().mode==='far'&&!!hr&&hr.best>0&&hr.runs===1&&hr.wick!==true&&D.F===1&&(state().records.night?state().records.night.runs:0)===ranBefore&&D.marks.includes('harsh')&&!D.marks.includes('wick'),{records:state().records,D});
  __lumen.start('night');__px.step(2);harshB.click();__px.step(2);
  await lightAll();D=await toDawn();await breathe();hr=state().records.nightHarsh||{};
  check('a harsh night to dawn without one fall earns the unbroken wick, and the journey remembers it',hr.runs===2&&hr.wick===true&&D.F===0&&D.marks.includes('wick'),{D,records:state().records});
  __lumen.leaveToTitle();
  check('the title keeps the mark of the wick',/꺼지지 않은 심지/.test(document.getElementById('play').getAttribute('aria-description')),document.getElementById('play').getAttribute('aria-description'));
  __lumen.start('night');__px.step(3);
  document.getElementById('settings-open').click();document.getElementById('close-settings').click();check('a new night starts as the ordinary one, with no fall counted',!state().harsh&&state().falls===0&&!harshB.hidden,{harsh:state().harsh,falls:state().falls});
  __px.set({gems:allGems.slice(0,1)});__px.step(1);harshB.click();__px.step(2);
  check('once a shard is in hand the harsh night can no longer be chosen',!state().harsh,{harsh:state().harsh});
  document.getElementById('confirm-restart').click();__px.step(2);
  harshB.click();__px.step(2);__px.set({gems:allGems.slice(0,4)});
  strike('atrium',0);warp('garden',300);__px.step(3);const two=moths().length;harshB.click();__px.step(2);
  check('left after a lantern burns, the second moth leaves the room at once and the night cannot be made harsh again',two===2&&!state().harsh&&harshB.hidden&&moths().length===1,{two,harsh:state().harsh,hidden:harshB.hidden,moths:moths().length});
  document.getElementById('confirm-restart').click();__px.step(2);harshB.click();__px.step(2);
  warp('atrium',560);__px.step(110);
  __px.set({health:1,glooms:[{x:605,y:250,state:'orbit',cool:0,angle:0},{x:120,y:60,state:'stun',timer:60}]});__px.step(140);
  await lightAll();D=await toDawn();await breathe();hr=state().records.nightHarsh||{};
  check('a harsh dawn after a fall keeps its time, and the wick once won is not taken back',D.F===1&&hr.runs===3&&hr.wick===true&&!D.marks.includes('wick'),{D,record:hr});
  __lumen.start('night');__px.step(2);harshB.click();__px.step(2);document.getElementById('gentle').click();__px.step(2);
  check('the gentler night takes the harsh one\'s place',state().gentle&&state().eased&&!state().harsh&&harshB.hidden,{gentle:state().gentle,harsh:state().harsh});
  document.getElementById('confirm-restart').click();__px.step(2);
  }
  localStorage.setItem('lumenfall.qa.one.v1','{broken');__lumen.persist();
  let mended=null;try{mended=JSON.parse(localStorage.getItem('lumenfall.qa.one.v1'));}catch{}
  check('a damaged record is written over instead of blocking every save',!!mended&&mended.mode==='night',localStorage.getItem('lumenfall.qa.one.v1').slice(0,40));
  localStorage.removeItem('lumenfall.qa.records.v1');
  localStorage.removeItem('lumenfall.qa.one.v1');
  return {pass:results.every(r=>r.pass),results};
})()
