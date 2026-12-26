// v5.4, the first moments (docs/decisions/0046): they are played once, by the room itself, and end the same however they are left.
(async()=>{
  const I=__px.input,S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[];
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),O=()=>__lumen.opening,breathe=()=>new Promise(r=>setTimeout(r));
  const {OPENING:T}=await import('/opening.js'),to=t=>{for(let k=0;k<900&&O()&&!O().up&&O().t<t-1e-6;k++)step(1);};
  const fresh=()=>{__lumen.leaveToTitle();__lumen.setStory({memories:[],seen:[]});__px.set({journey:'day'});__lumen.leaveToTitle();__lumen.words(true);__lumen.start();step(1);};
  __px.pause(true);const plain=__lumen.look;                          // the room of a run begun without the scene

  fresh();const at0=O(),x=S().x,time=S().time??__lumen.save.seconds;
  check('the first play of a new journey begins with the scene: the keeper kneels, eyes shut, the lantern out, no counts and no buttons',at0&&at0.k===0&&at0.first.kneel&&at0.first.shut&&at0.first.out&&$('game-frame').classList.contains('scene')&&$('prompt').hidden,{at0});
  step(20);I.hold('right');step(6);I.releaseAll();I.tap('map',2);step(3);I.tap('journal',2);step(3);
  check('nothing of the run answers meanwhile: no step, no map, no chronicle',O()&&S().x===x&&$('map-panel').hidden&&$('journal-panel').hidden,{x:S().x,was:x});
  to(2);const line=$('words-line').textContent,lines=(await import('/story.js')).LINES.dayPrologue;
  check('one line of the story is in it, and only one',line===lines[0]&&!$('words').hidden,{line});
  await breathe();to(T.loose+.6);const fly=O().spark;to(T.catch+.05);const caught=O();to(T.eyes+.05);const eyes=O();
  check('the ember hidden in the nearest lantern falls into the lantern of the keeper, the lantern burns, then the eyes open, and the room is dark yet',fly&&fly[0]>270&&fly[0]<x+5&&fly[1]>190&&fly[1]<250&&!caught.first.out&&caught.first.shut&&!eyes.first.shut&&eyes.first.kneel&&eyes.k===0,{fly,caught:caught.first,eyes});
  to(T.ready);step(60);const waits=O(),clock=__lumen.look;I.hold('right');step(1);const up=O();
  check('it waits on one knee for the player, and the first key raises the keeper: the run is on at once, with its counts',waits.first.kneel&&!waits.up&&waits.wait>.8&&up.up&&!up.first.kneel&&!$('game-frame').classList.contains('scene')&&$('words').hidden,{waits,up});
  const ks=[];for(let n=0;O()&&n<900;n++){const k=O().k;if(ks[ks.length-1]!==k)ks.push(k);if(!$('prompt').hidden)ks.push('sign');step(1);if(n===20)I.releaseAll();}
  check('the keeper walks while the light comes up round them in four held steps',S().x>x+10&&ks.join()==='0,0.25,0.5,0.75,1',{x:S().x,was:x,ks});
  check('the clock stood still until then, the name of the room rises and the scene is known as seen',JSON.parse(clock).time===0&&!$('scene-heading').classList.contains('subtle')&&__lumen.story.seen.includes('dayPrologue'),{time:JSON.parse(clock).time});

  // ---- one end, however it is reached
  const clean=s=>{const o=JSON.parse(s);for(const k of ['dark','darkFar','darkAmbient','darkFarRate'])delete o.env[k];delete o.time;delete o.words;return JSON.stringify(o);};
  const settle=()=>{let k=0;while(O()&&k++<900)step(1);step(30);return __lumen.look;};
  await breathe();fresh();const full=settle();
  check('left alone it goes on by itself, and the room is then the room of any other run, to the byte of its light and its glow',(()=>{const [a,b]=[full,plain].map(s=>{const o=JSON.parse(clean(s));delete o.echoVis;delete o.hero;return JSON.stringify(o);});return a===b;})(),{full:clean(full).slice(0,900),plain:clean(plain).slice(0,900)});
  const ends=[];
  for(const [t,how] of [[.4,'pause'],[2,'pause'],[T.loose+.8,'skip'],[T.eyes+.1,'pause'],[T.ready,'pause']]){fresh();to(Math.min(t,T.ready));if(how==='skip')$('words-skip').click();else I.tap(how,2);step(2);const out=!O()&&!S().paused;ends.push([t,how,out,settle()]);await breathe();}
  check('ESC or the button ends it at any moment, in the same state as seen whole',ends.every(e=>e[2]&&clean(e[3])===clean(full)),ends.map(([t,how,out,l])=>[t,how,out,clean(l)===clean(full)?'same':clean(l).slice(0,700)]));
  fresh();step(24);I.tap('jump',2);step(10);const unread=O().t<1&&$('words-line').className==='in';to(1.3);const beats=[];for(let k=0;k<4;k++){if(k%2)$('words').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));else I.tap('jump',2);step(4);beats.push(+(O()?O().t:-1).toFixed(2));}const held=O()&&!O().up,still=$('words').classList.contains('waits');I.tap('jump',2);step(3);const rose=O()&&O().up;
  check('a key or a touch only goes on to the next beat, and not before the line stands there; at the last the next one raises the keeper',beats.every((b,i)=>Math.abs(b-T.beats[i])<.12)&&unread&&held&&still&&rose,{beats,unread,held,still,rose});settle();
  const late=[];for(const t of [...T.beats.map(b=>b-.02),T.ready-.04]){fresh();to(t);I.tap('jump',1);step(4);const o=O();late.push([t,o&&o.t]);step(300);late.push(!!O()&&O().up||!O());}
  check('nor does a key pressed just before a beat stop the scene (Gemini: it was lost for good at 6.87 s)',late.every((v,i)=>i%2?v:v[1]>=late[i][0]),late);settle();

  fresh();to(T.hush+.1);const hushed=JSON.parse(__lumen.look).held;__lumen.leaveToTitle();const quiet=JSON.parse(__lumen.look),left=!O()&&!$('game-frame').classList.contains('scene')&&$('words').hidden&&quiet.held===0&&quiet.mood===JSON.parse(plain).mood;__lumen.start();step(1);const again=!!O();step(30);I.tap('pause',2);step(2);
  check('left for the title in the middle, nothing of it stays, the hush of the music neither, and it begins again',hushed===-60&&left&&again,{hushed,left,again,held:quiet.held,mood:quiet.mood});
  __lumen.leaveToTitle();__lumen.start();step(1);check('once seen or passed over it does not come back',!O()&&$('words').hidden);
  $('confirm-restart').click();step(2);__lumen.leaveToTitle();__lumen.start();step(1);check('nor when the journey is begun again',!O());
  __lumen.leaveToTitle();__lumen.setStory({memories:[],seen:[]});__px.set({journey:'day'});__lumen.words(false);__lumen.start();step(200);__lumen.leaveToTitle();__lumen.words(true);__lumen.start();step(1);check('nor in a run that is already under way',!O(),{seconds:__lumen.save.seconds});
  __lumen.words(false);
  return {pass:results.every(r=>r.pass),results};
})()
