// The duel under the rose window (v3.4), run in the actual app at ?test=1&mode=night: the four keepers of
// docs/decisions/0010 (scripts/qa-duelbot.js) on each of the three nights, through the real input, the keeper's real
// body and blade and the fixed-step loop. tests/duel.test.mjs plays the same bots against the rules alone; this is the
// check that the game keeps what the rules promise (R1: reading the cue must beat pressing the cut over and over).
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const state=()=>__px.state(),$=id=>document.getElementById(id);
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  const breathe=()=>new Promise(r=>setTimeout(r,0));
  const W=await import('/world.js'),ROOMS=W.ROOMS,{duelBot}=await import('/scripts/qa-duelbot.js');
  const NIGHT='lumenfall.qa.one.v1';
  const strike=(room,i)=>{
    const [x,y]=ROOMS[room].lamps[i];warp(room,x-12);__px.set({invulnerable:true});
    const shelf=room==='depths'&&i===0;     // (v5.0: from the stone beside it)
    if(shelf){warp(room,62,166);__px.step(4);__px.input.hold('right');__px.step(1);__px.input.releaseAll();__px.input.tap('jump',16);__px.step(12);}
    else if(y<190){__px.input.tap('jump',18);__px.step(20);__px.input.tap('jump',16);__px.step(13);}else{__px.input.tap('jump',20);__px.step(15);}
    __px.input.tap('attack',2);__px.step(54);__px.set({invulnerable:false});
  };
  __px.pause(true);
  $('confirm-restart').click();__px.step(2);
  __px.set({gems:Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`))});
  const ST=await import('/story.js');
  // --- (D4, Q5) his glimpse at the first lantern of the night: a voice in the dark, after the lantern's own message
  strike('atrium',0);const noneYet=state().glimpse,real=g=>g&&typeof g==='object';   // ('soon' while it waits)
  let seen=null;for(let k=0;k<240&&!real(seen);k++){__px.step(1);seen=state().glimpse;}
  check('v3.4: a few seconds after the first lantern he is glimpsed at the edge of its light, and his one line is heard',!real(noneYet)&&real(seen)&&$('toast-body').textContent===ST.ENCOUNTER.firstLantern&&Math.abs(seen.x-(state().x+5))>60,{glimpse:seen,body:$('toast-body').textContent});
  // --- the meeting: the first dark room entered after seven lanterns, not the atrium
  for(const [id,i] of [['atrium',1],['atrium',2],['garden',0],['garden',1],['archive',0],['archive',1]])strike(id,i);
  const at7=state().lamps.length,noMeetAtHome=(warp('atrium',300),__px.step(30),state().meet);
  warp('aqueduct',760);__px.step(40);
  const meet0=state().meet,said=$('toast-body').textContent;
  const idle=await duelBot(30*60,{bot:'idle',meet:true});
  for(let k=0;k<200&&state().meet;k++)__px.step(1);
  const kept=JSON.parse(localStorage.getItem(NIGHT));
  check('v3.4: after seven lanterns he meets the keeper alone in the next dark room (never at home), says why, and after three charges let through he leaves; the meeting is kept, and he himself says how to meet him',at7===7&&!noMeetAtHome&&!!meet0&&said===ST.ENCOUNTER.meet&&idle.end&&idle.end.phase==='gone'&&idle.end.charges===3&&idle.hits>=1&&idle.hits<=3&&state().meet===null&&state().night.met&&kept.met===true&&$('toast-body').textContent===ST.ENCOUNTER.teach&&$('hint').hidden,{at7,noMeetAtHome,meet0,said,idle,met:state().night.met,hint:state().hint});
  warp('belfry',300);__px.step(40);
  check('v3.4: once met, he does not come again before the duel',state().meet===null,state().meet);
  // the same meeting answered with a cut as he comes: he loses a scrap of cloak and goes at once
  // (from home: the journey reopens in the room it was left in, and since Codex F4 a meeting there would be the night's one)
  warp('atrium',300);__px.step(5); __lumen.leaveToTitle();{const s=JSON.parse(localStorage.getItem(NIGHT));localStorage.setItem(NIGHT,JSON.stringify({...s,rev:(s.rev||0)+1,met:false}));}
  __lumen.start('night');__px.step(3);warp('aqueduct',760);__px.step(40);
  const met1=state().meet,cue=await duelBot(30*60,{bot:'cue',meet:true});const leaving=state().meet;
  for(let k=0;k<200&&state().meet;k++)__px.step(1);
  check('v3.4: cut as he comes in the meeting, he loses a scrap of cloak and goes at once; the meeting is kept',!!met1&&cue.end&&cue.end.phase==='won'&&cue.end.charges<3&&leaving&&leaving.left>=0&&state().meet===null&&state().night.met&&$('toast-body').textContent===ST.ENCOUNTER.retreat,{cue,leaving,met:state().night.met,hint:state().hint});
  const fell=state().scrap;warp('belfry',300);__px.step(10);warp('aqueduct',760);__px.step(10);
  check('v3.4: the scrap of his cloak lies where it fell, and is still there when the room is entered again that night',fell&&fell.room==='aqueduct'&&fell.fall===1&&state().scrap&&state().scrap.room==='aqueduct'&&state().scrap.x===fell.x,{fell,now:state().scrap});
  for(const [id,r] of Object.entries(ROOMS))for(let i=0;i<r.lamps.length;i++){if(!state().lamps.includes(id+':'+i))strike(id,i);await breathe();}
  check('all fifteen lanterns burn',state().lamps.length===15,state().lamps.length);
  // the night as all fifteen leave it, on the night asked for, before the beacon (a newer rev: start() reads it)
  const night=rules=>{
    __lumen.leaveToTitle();
    const s=JSON.parse(localStorage.getItem(NIGHT));
    localStorage.setItem(NIGHT,JSON.stringify({...s,rev:(s.rev||0)+1,ended:false,duelWon:false,stopped:0,duelLost:0,falls:0,duelSeen:15,gentle:rules==='gentle',eased:rules==='gentle',harsh:rules==='harsh'}));
    __lumen.start('night');__px.step(3);warp('atrium',495);__px.step(200);tap('interact');
    return __lumen.duel&&__lumen.duel.rules;
  };
  const runs={},rulesSeen={};
  for(const rules of ['gentle','normal','harsh'])for(const bot of ['cue','turnMash','fixedMash','dodge']){
    rulesSeen[rules+':'+bot]=night(rules);
    const lost0=state().night.lost,r=await duelBot((bot==='dodge'?90:240)*60,{bot});
    r.lost=state().night.lost-lost0;r.won=!!(r.end&&r.end.phase==='won');delete r.folds;
    runs[rules+':'+bot]=r;await breathe();
  }
  check('each run was fought on the night it was meant for',Object.entries(rulesSeen).every(([k,v])=>k.startsWith(v+':')),rulesSeen);
  const R=(rules,bot)=>runs[rules+':'+bot];
  // (v3.4.1) only the move that opens a layer moves the duel on, and which comes next is drawn: over 400 seeds the rules'
  // own cue bot needs up to 39 s on the ordinary night and 34 s on the harsh one, and up to 49 s on the gentle night
  // (3 in 400 over 40 s, with even rests as in v3.4.0 just the same)
  check('the keeper who reads the cue wins every night (every run with his words already heard), inside forty seconds (fifty-five on the gentle night), struck twice at most on the ordinary night (one draw of his moves; the mean of 64 is held in tests/duel.test.mjs)',['gentle','normal','harsh'].every(n=>R(n,'cue').won&&R(n,'cue').seconds<(n==='gentle'?55:40))&&R('normal','cue').hits<=2,{gentle:R('gentle','cue'),normal:R('normal','cue'),harsh:R('harsh','cue')});
  // (one run a night here, seeded by the frame count; tests/duel.test.mjs holds the same bar on all three nights as the
  // mean of 64 runs. The gentle night is the assist: a single run of it can go to the masher, and is reported, not held.)
  check('R1: going at him and pressing the cut over and over is struck twice or more, or takes half as long again, on the ordinary and the harsh night (the balance bot)',['normal','harsh'].every(n=>{const m=R(n,'turnMash'),c=R(n,'cue');return m.hits>=2||!m.won||m.seconds>=1.5*c.seconds;}),{gentle:R('gentle','turnMash'),normal:R('normal','turnMash'),harsh:R('harsh','turnMash')});
  check('R1: standing still and pressing the cut is no faster than reading the cue on the ordinary and the harsh night (the design bot)',['normal','harsh'].every(n=>{const m=R(n,'fixedMash'),c=R(n,'cue');return !m.won||m.hits>=2||m.seconds>=1.5*c.seconds;}),{normal:R('normal','fixedMash'),harsh:R('harsh','fixedMash')});
  check('only running from him never opens a layer: the duel cannot be waited out',['gentle','normal','harsh'].every(n=>R(n,'dodge').layers===0&&!R(n,'dodge').won),{gentle:R('gentle','dodge'),normal:R('normal','dodge'),harsh:R('harsh','dodge')});
  results.push({name:'what the duel cost each keeper (bot seconds, not a person\'s)',pass:true,evidence:runs});
  __lumen.leaveToTitle();
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
