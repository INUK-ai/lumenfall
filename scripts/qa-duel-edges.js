// (v3.4) The edges of the duel that the QA bot found no check for after the build, run in the actual app at
// ?test=1&mode=night: a save of v3.3 in the middle of the night and one that ended with no answer, the light that
// holds him off in the meeting, the scrap of cloak kept in the night's save, the gentle night offered after three
// losses and chosen in the middle of the duel, the harsh night left with the beacon down a step, the cut and the
// answer on the touch screen, and an answer given in a window that another window has gone past.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const state=()=>__px.state(),$=id=>document.getElementById(id);
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  const until=(f,max=1800)=>{for(let i=0;i<max&&!f();i++)__px.step(1);return !!f();};
  const breathe=()=>new Promise(r=>setTimeout(r,0));
  const W=await import('/world.js'),ST=await import('/story.js'),ROOMS=W.ROOMS,{duelBot}=await import('/scripts/qa-duelbot.js');
  const NIGHT='lumenfall.qa.night.v1',REC='lumenfall.qa.records.v1',STORY='lumenfall.qa.story.v1';
  const LAMPS=Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>id+':'+i)),GEMS=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>id+':'+i));
  const SEVEN=['atrium:0','atrium:1','atrium:2','garden:0','garden:1','archive:0','archive:1'];
  const stored=()=>JSON.parse(localStorage.getItem(NIGHT)),records=()=>JSON.parse(localStorage.getItem(REC)||'{}');
  // a night save as another version or another window wrote it (none of the duel's fields unless given), opened anew
  const seed=patch=>{__lumen.leaveToTitle();const {met,scrap,duelWon,duelLost,duelSeen,stopped,tallied,...s}=stored();
    localStorage.setItem(NIGHT,JSON.stringify({...s,harsh:false,gentle:false,eased:false,falls:0,ended:false,...patch,rev:(s.rev||0)+1}));__lumen.start('night');__px.step(3);};
  const reopen=()=>{__lumen.leaveToTitle();const s=stored();localStorage.setItem(NIGHT,JSON.stringify({...s,rev:(s.rev||0)+1}));__lumen.start('night');__px.step(3);};
  const atBeacon=()=>{warp('atrium',495);__px.step(200);tap('interact');return __lumen.duel;};
  const D=()=>__lumen.duel,toastIs=t=>!$('toast').hidden&&$('toast-body').textContent===t;
  // (Codex F9) scripts/duel-edges.json left a night save with the scrap in it and opened a fresh page: it is there
  const onLoad=state().scrap;
  check('v3.4 (Codex): the scrap of his cloak is there on a freshly opened page, not only after a journey is reopened',onLoad&&onLoad.room==='aqueduct'&&onLoad.x===600&&onLoad.fall===1,onLoad);
  __px.pause(true);
  for(const k of [NIGHT,REC,STORY,'lumenfall.qa.v1'])localStorage.removeItem(k);__lumen.forgetStory();
  $('confirm-restart').click();__px.step(2);

  // --- a save of v3.3 with seven lanterns lit and no word of a meeting; the keeper waits in the aqueduct's resting light
  seed({gems:GEMS,lamps:SEVEN,room:'atrium'});
  warp('aqueduct',559);const meet0=state().meet;let light=0,hits=0,hp=state().health;
  for(let i=0;i<40*60&&state().meet;i++){__px.step(1);if(toastIs(ST.ENCOUNTER.light))light++;if(state().health<hp)hits++;hp=state().health;if(i%300===299)await breathe();}
  check('v3.4 (the QA bot): a save of v3.3 past seven lanterns, with no meeting in it, meets him in the next dark room',!!meet0&&state().night.met&&stored().met===true,{meet0,met:state().night.met});
  check('v3.4 (the design bot): in the resting light he cannot reach the keeper; held off, he says so once, and goes after three charges',light>0&&hits===0&&state().meet===null,{light,hits,meet:state().meet});
  warp('belfry',300);__px.step(10);warp('aqueduct',300);__px.step(30);
  check('and he does not come again that night',state().meet===null,state().meet);

  // --- the scrap he leaves when parried in the meeting: kept in the night's save, a line the first time it is touched
  seed({gems:GEMS,lamps:SEVEN,room:'atrium'});
  warp('aqueduct',760);__px.step(10);
  const cue=await duelBot(30*60,{bot:'cue',meet:true});until(()=>!state().meet,200);__px.step(60);
  const fell=state().scrap,kept=stored().scrap;
  reopen();const back=state().scrap;
  check('v3.4 (the design bot): the scrap of his cloak is kept in the night\'s save, and lies where it fell when the page is opened again',cue.end&&cue.end.phase==='won'&&kept&&kept.room==='aqueduct'&&kept.read===false&&fell&&fell.x===kept.x&&back&&back.room==='aqueduct'&&back.x===kept.x&&back.fall===1,{cue:cue.end,fell,kept,back});
  let line=0;if(back){warp('aqueduct',back.x-5);for(let i=0;i<40;i++){__px.step(1);if(toastIs(ST.ENCOUNTER.scrap))line++;}}
  const read=stored().scrap;let again=0;
  until(()=>$('toast').hidden,900);   // (the first line has gone)
  if(back){warp('belfry',300);__px.step(10);warp('aqueduct',back.x-5);for(let i=0;i<40;i++){__px.step(1);if(toastIs(ST.ENCOUNTER.scrap))again++;}}
  check('v3.4 (the design bot): standing on it the first time shows one line (a bronze thread), and only that once',line>0&&read&&read.read===true&&again===0,{line,read,again});

  // --- R2: the third loss offers the gentle night; chosen from ESC in the middle of the duel; then won and answered by touch
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15,duelLost:2});
  const d0=atBeacon();
  const lose=await duelBot(150*60,{bot:'idle',stop:(d,s)=>s.night.lost>=3});
  const offer=$('toast-title').textContent;
  tap('pause');const offered=state().paused!==false&&!$('gentle').hidden&&/켜기/.test($('gentle').textContent);
  const before={beacon:D().beacon,rules:D().rules};
  $('gentle').click();$('resume').click();__px.step(2);
  const switched=until(()=>D()&&D().rules==='gentle',900);
  check('R2 (the QA bot): the third loss of the duel offers the gentle night, and ESC has it',!!d0&&state().night.lost===3&&offer==='부드러운 밤을 켤 수 있어요'&&offered,{lose:lose.end,lost:state().night.lost,offer,gentle:$('gentle').textContent});
  check('chosen in the middle of the duel, the gentle night comes in when his move ends; the beacon keeps what it has; the night is eased',before.rules==='normal'&&switched&&D().beacon===before.beacon&&state().gentle&&state().eased,{before,now:D()&&{rules:D().rules,beacon:D().beacon},gentle:state().gentle,eased:state().eased});
  const touchWin=await duelBot(150*60,{bot:'cue',touch:true});
  const asked=until(()=>state().truth&&state().truth.asking,2400);
  check('the cut on the touch screen\'s J button parries: a keeper who reads the cue wins by touch',touchWin.layers>=2&&asked,{touchWin:{...touchWin,folds:undefined},asked});
  const pick=()=>$('prompt').querySelector('[data-pick=open]'),press=()=>pick()&&pick().dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));
  press();__px.step(2);const T1=state().truth,pointed=!!T1&&T1.asking&&T1.mark==='open'&&!T1.choice;
  press();__px.step(2);const T2=state().truth,chose=!!T2&&T2.choice==='open';
  const rec=records();
  check('the answer by touch: the first touch only points, the second gives it; the eased night is kept in its own record',pointed&&chose&&rec.nightGentle&&rec.nightGentle.runs===1&&!rec.night,{T1,T2,rec});
  until(()=>!state().truth,2400);await breathe();

  // --- the harsh night left in the middle of the duel with the beacon down a step: it is not filled again
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15,harsh:true});
  atBeacon();__px.set({duel:{beacon:1}});const h0={rules:D().rules,max:D().beaconMax,beacon:D().beacon};
  tap('pause');$('harsh').click();$('resume').click();__px.step(2);
  const off=until(()=>D()&&D().rules==='normal',900);
  check('the harsh night given up in the middle of the duel: the ordinary night when his move ends, three steps at most, and the step lost stays lost',h0.rules==='harsh'&&h0.max===2&&off&&D().beaconMax===3&&D().beacon===h0.beacon&&!state().harsh,{h0,now:D()&&{rules:D().rules,max:D().beaconMax,beacon:D().beacon},harsh:state().harsh});

  // --- another window goes past this one while the question waits: the answer given here ends nothing (the QA bot)
  __lumen.forgetStory();
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15});
  atBeacon();
  const peel=[];let tick=0,last=0;
  const cueRun=await duelBot(150*60,{bot:'cue',stop:d=>{tick++;if(d.layer>last){peel.push(+(tick/60).toFixed(1));last=d.layer;}return false;}});peel.push(cueRun.seconds);
  until(()=>state().truth&&state().truth.asking,2400);
  {const s=stored();localStorage.setItem(NIGHT,JSON.stringify({...s,rev:(s.rev||0)+10}));}
  const rec0=localStorage.getItem(REC),story0=localStorage.getItem(STORY);
  tap('left');tap('attack',2);__px.step(30);
  check('v3.4 (the QA bot): an answer given in a window another has gone past ends nothing: no record, no answer in the chronicle, the night not ended; it says why',localStorage.getItem(REC)===rec0&&localStorage.getItem(STORY)===story0&&!state().done&&state().truth===null&&$('toast-title').textContent==='다른 창의 기록이 더 최신입니다'&&!stored().ended&&!__lumen.story.truth,{done:state().done,truth:state().truth,toast:$('toast-title').textContent,ended:stored().ended,chronicle:__lumen.story.truth});
  results.push({name:'R3 (the QA bot): when the keeper who reads the cue opened each layer on the ordinary night (bot seconds from the duel\'s start, not a person\'s)',pass:true,evidence:{peel}});

  // --- a save of v3.3 whose night ended before there was a duel, with no answer: reopened for the duel, counted once
  __lumen.forgetStory();__lumen.setStory({...__lumen.story,ended:{day:true,night:true,far:false}});
  localStorage.setItem(REC,JSON.stringify({night:{best:600,kept:0,runs:1}}));
  seed({gems:GEMS,lamps:LAMPS,room:'atrium',ended:true,seconds:600});
  const reopened=!state().done,legacy=!!atBeacon();
  await duelBot(150*60,{bot:'cue'});until(()=>state().truth&&state().truth.asking,2400);tap('left');tap('attack',2);__px.step(30);
  const night=records().night;
  check('v3.4 (the QA bot): a night of v3.3 that ended with no answer waits for its duel; once answered it ends, and its run is not counted a second time',reopened&&legacy&&state().done&&__lumen.story.truth&&night&&night.runs===1&&night.best===600,{reopened,legacy,done:state().done,truth:__lumen.story.truth,night});
  until(()=>!state().truth,2400);

  // --- (Codex) a night of v3.4 that was answered, but whose chronicle could not be written: on return it waits at the
  // question, not for a second duel, and once answered its run is not counted a second time
  __lumen.forgetStory();
  localStorage.setItem(REC,JSON.stringify({night:{best:520,kept:0,runs:1}}));
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',ended:true,duelWon:true,duelSeen:15,stopped:520,seconds:520});__px.step(5);
  const waitLine=$('objective').textContent,waiting=!state().done&&state().night.won===true;
  warp('atrium',495);__px.step(8);tap('interact');
  let refought=false;for(let i=0;i<18*60&&!(state().truth&&state().truth.asking);i++){__px.step(1);if(state().duel)refought=true;}
  const askedAgain=!!(state().truth&&state().truth.asking);
  tap('left');tap('attack',2);__px.step(30);
  const night2=records().night;
  check('v3.4 (Codex): a night answered whose chronicle could not be written waits at the question on return, not for a second duel; once answered it ends, counted once',/^그가 답을 기다립니다/.test(waitLine)&&waiting&&!refought&&askedAgain&&state().done&&__lumen.story.truth&&night2&&night2.runs===1&&night2.best===520,{waitLine,waiting,refought,askedAgain,done:state().done,truth:__lumen.story.truth,night:night2});
  until(()=>!state().truth,2400);

  // --- (Codex F10, F2, F1) all twenty-one memories, the duel won, the page gone before the third layer's words were shown
  __lumen.forgetStory();__lumen.setStory({...__lumen.story,memories:ST.MEMORIES.map(m=>m.id),heard:ST.MEMORIES.map(m=>m.id)});
  localStorage.removeItem(REC);
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:7,duelWon:true,stopped:500,seconds:500});__px.step(5);
  const hudLine=$('objective').textContent;
  check('v3.4 (Codex): with all the memories and the duel won, the line does not say his name before it has been called',/^그가 답을 기다립니다/.test(hudLine)&&!__lumen.story.named,{hudLine,named:__lumen.story.named});
  warp('atrium',495);__px.step(8);tap('interact');
  let told=0,tellAt=-1,askAt=-1;
  for(let i=0;i<18*60&&!(state().truth&&state().truth.asking);i++){__px.step(1);const w=$('words-line').textContent;if(w.includes(ST.DUEL.layers[2].accuse)&&tellAt<0)tellAt=i;if(w.includes(ST.DUEL.layers[2].reply))told++;askAt=i;}
  check('v3.4 (Codex): the page went away after the third layer and before its words: on return they are told before he asks, then kept as heard',tellAt>=0&&told>0&&tellAt<askAt&&state().truth&&state().truth.asking&&stored().duelSeen===15,{tellAt,told,askAt,seen:stored().duelSeen});
  tap('left');tap('attack',2);__px.step(20);
  const runs1=records().night&&records().night.runs;
  window.dispatchEvent(new Event('pagehide'));__px.step(2);
  const owed=JSON.parse(localStorage.getItem(STORY)).owed;
  reopen();__px.step(5);
  const panel=!$('ending').hidden,runs2=records().night&&records().night.runs;
  check('v3.4 (Codex): answered, and the page went away before the scene was over: the night\'s panel is still owed and shown on return, the run counted once',runs1===1&&owed.includes('night')&&panel&&runs2===1,{runs1,owed,panel,runs2});
  // --- (Codex F5) a run left for the title in the duel comes back to the room as the save has it
  __lumen.forgetStory();
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15});__px.step(60);
  const lit0=state().dark;atBeacon();__px.step(150);const dimmed=state().dark;
  __lumen.leaveToTitle();__lumen.start('night');__px.step(60);
  check('v3.4 (Codex): left for the title in the duel and taken up again, the beacon\'s room is as the save has it (not dimmed, no duel)',dimmed>lit0+.1&&Math.abs(state().dark-lit0)<.03&&!__lumen.duel&&state().finale===null,{lit0,dimmed,now:state().dark});
  // --- (Codex F6) a restart while his words are under the picture leaves no trace of them on later words
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:0});atBeacon();until(()=>$('words').classList.contains('duel')&&!$('words').hidden,300);
  const had=$('words').classList.contains('duel');$('confirm-restart').click();__px.step(2);
  check('v3.4 (Codex): a restart while his words show clears their caption classes',had&&!['caption','duel','told'].some(c=>$('words').classList.contains(c)),{had,classes:$('words').className});
  // --- (Codex F4) the meeting: left in the middle, he does not come again; the room's last lantern lit, he goes
  seed({gems:GEMS,lamps:SEVEN,room:'atrium'});warp('aqueduct',760);__px.step(30);const m1=!!state().meet;
  warp('belfry',300);__px.step(10);warp('aqueduct',760);__px.step(30);
  check('v3.4 (Codex): a meeting left in the middle is over for the night',m1&&!state().meet&&stored().met===true,{m1,now:state().meet,met:stored().met});
  const AQ=ROOMS.aqueduct.lamps.map((_,i)=>'aqueduct:'+i);
  seed({gems:GEMS,lamps:[...SEVEN,...AQ.slice(0,-1)],room:'atrium'});warp('aqueduct',300);__px.step(40);const m2=!!state().meet;
  {const [x,y]=ROOMS.aqueduct.lamps[AQ.length-1];__px.set({invulnerable:true});__px.set({teleport:[x-12,254]});__px.step(2);
   if(y<190){__px.input.tap('jump',18);__px.step(20);__px.input.tap('jump',16);__px.step(13);}else{__px.input.tap('jump',20);__px.step(15);}__px.input.tap('attack',2);__px.step(20);}
  const woke=state().lamps.length===SEVEN.length+AQ.length,going=!state().meet||state().meet.left>=0;__px.step(150);
  check('v3.4 (Codex): when the room\'s last lantern is lit during the meeting, he goes',m2&&woke&&going&&!state().meet,{m2,woke,going,now:state().meet});
  __px.set({invulnerable:false});
  // --- (Codex F11) the gentle night is offered on the third loss of every night, not once a page
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15,duelLost:2});atBeacon();
  await duelBot(150*60,{bot:'idle',stop:(d,s)=>s.night.lost>=3});
  check('v3.4 (Codex): a second night on the same page is offered the gentle night again on its third loss',state().night.lost===3&&$('toast-title').textContent==='부드러운 밤을 켤 수 있어요',{lost:state().night.lost,toast:$('toast-title').textContent});


  // --- (v3.4.1, docs/decisions/0014) the blade grows heavier with misses in a row, on the page as in the rules
  const played=[],A=__lumen.audio,play0=A.play;A.play=function(id,stage){if(id==='whiff')played.push(stage);return play0.call(this,id,stage);};
  // presses the cut every other tick, his back to it, and keeps when each stroke began and how heavy the blade was
  const mash=ticks=>{const strokes=[],hintAt=[];let at=state().duel?state().duel.swing.at:-9,showing=false;
    for(let i=0;i<ticks;i++){const d=D()||__lumen.meet;if(!d||d.phase==='won')break;const h=state().x+5;if(__lumen.facing===(Math.sign(d.x-h)||1))__px.input.tap(d.x>h?'left':'right',1);
      else if(i%2)__px.input.tap('attack',1);__px.step(1);
      const s=state().duel;if(s&&s.swing.at!==at){at=s.swing.at;strokes.push({at,misses:s.swing.misses,cut:state().cut});}
      const on=!$('hint').hidden&&$('hint').textContent.includes('서두른 칼은');if(on&&!showing)hintAt.push({leg:s&&s.leg,cue:s&&s.cue,words:s&&s.words,strokes:strokes.length});showing=on;}
    return {strokes,hintAt};};
  const gaps=s=>s.slice(1).map((x,i)=>+(x.at-s[i].at).toFixed(3));
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15});atBeacon();until(()=>D()&&!D().hold&&D().phase==='fight',600);__px.set({invulnerable:true});played.length=0;
  const M=mash(22*60),gN=gaps(M.strokes),wN=W.DUEL_RULES.normal.whiff,long=gN.slice(3,6),stages=played.slice(0,5);
  check('v3.4.1: mashed, the blade comes back later with each miss (x1, x1.35, x1.7, x2 of the first), and the miss sounds lower each time',Math.abs(gN[0]-wN)<.05&&Math.abs(gN[1]-wN*1.35)<.05&&Math.abs(gN[2]-wN*1.7)<.05&&long.every(g=>Math.abs(g-wN*W.DUEL_HEAVY.max)<.05)&&stages.join()==='0,1,2,2,2',{gaps:gN.slice(0,6),stages});
  check('v4.1: while he is there every stroke is the same down cut',M.strokes.length>3&&M.strokes.every(x=>x.cut==='down'),M.strokes.map(x=>x.cut));
  check('v3.4.1 (the design bot): the line about haste comes once, after the third miss, while he rests and no words are up',M.hintAt.length===1&&M.hintAt[0].strokes>=3&&M.hintAt[0].leg==='rest'&&!M.hintAt[0].cue&&!M.hintAt[0].words,M.hintAt);
  // (v4.0.1: from a stroke that has only just begun. It is not heavy until it has missed, so the wait for light ended at once when the mashing stopped there)
  for(let i=0;i<200&&!mash(2).strokes.length;i++);const early=state().duel.swing.heavy;__px.step(17);
  until(()=>state().duel&&!state().duel.swing.heavy,200);__px.step(Math.ceil(W.DUEL_HEAVY.calm*60)+3);const calm0=mash(20).strokes;
  check('v3.4.1: a short wait once the blade is light again starts the count over',calm0.length===1&&calm0[0].misses===0,{calm0,heavyAsItBegan:early});
  // (Codex, the design bot) the line goes with what it speaks of: the gentle night chosen, a new room; the blade answers a press
  const mashTo=n=>{for(let i=0;i<900&&state().duel&&state().duel.swing.misses<n;i++){if(i%2)__px.input.tap('attack',1);__px.step(1);}};
  const fresh=()=>{seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15});atBeacon();until(()=>D()&&!D().hold&&D().phase==='fight',600);__px.set({invulnerable:true});};
  const hasteUp=()=>!$('hint').hidden&&$('hint').textContent.includes('서두른 칼은');
  __lumen.forgetHint('haste');fresh();played.length=0;mashTo(2);until(()=>state().duel.swing.heavy,60);
  const heft=[];A.play=function(id,stage){if(id==='heft')heft.push(1);return play0.call(this,id,stage);};
  const at0=state().duel.swing.at;for(let i=0;i<4;i++){__px.input.tap('attack',1);__px.step(4);}
  check('v3.4.1 (the design bot): pressed while it is heavy, the blade answers with one low sound and no stroke',heft.length===1&&state().duel.swing.at===at0&&state().duel.swing.heavy,{heft:heft.length});
  tap('pause');$('gentle').click();$('resume').click();__px.step(2);let shown=0;until(()=>{if(hasteUp())shown++;return D()&&D().rules==='gentle'&&D().leg==='rest'&&D().timer<1;},1500);
  check('v3.4.1 (Codex): the gentle night chosen before the line came: it does not come',shown===0&&D().rules==='gentle',{shown,rules:D()&&D().rules});
  __lumen.forgetHint('haste');fresh();mashTo(2);const came=until(hasteUp,1200);const low=$('hint').classList.contains('low');
  __lumen.leaveToTitle();__lumen.start('night');__px.step(3);
  check('v3.4.1 (Codex): left for the title with the line up, it is gone on return; with him in the room it lies low, off him',came&&low&&!hasteUp(),{came,low,after:hasteUp()});
  seed({gems:GEMS,lamps:LAMPS,met:true,room:'atrium',duelSeen:15,gentle:true});atBeacon();until(()=>D()&&!D().hold&&D().phase==='fight',600);__px.set({invulnerable:true});A.play=function(id,stage){if(id==='whiff')played.push(stage);return play0.call(this,id,stage);};played.length=0;
  const G=mash(6*60),gG=gaps(G.strokes);
  check('v3.4.1: on the gentle night no miss grows heavier',gG.length>6&&gG.every(g=>g<W.DUEL_RULES.gentle.whiff+.05)&&played.every(s=>!s)&&!G.hintAt.length,{gaps:gG,stages:played.slice(0,5),hint:G.hintAt});
  seed({gems:GEMS,lamps:SEVEN,room:'atrium'});warp('aqueduct',760);__px.step(30);__px.set({invulnerable:true});played.length=0;const n0=state().meet;
  mash(5*60);
  check('v3.4.1 (the design bot): nor in the meeting, where the keeper is learning him',!!n0&&played.length>4&&played.every(s=>!s),{stages:played.slice(0,8)});
  A.play=play0;__px.set({invulnerable:false});

  __lumen.leaveToTitle();
  for(const k of [NIGHT,REC,STORY])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
