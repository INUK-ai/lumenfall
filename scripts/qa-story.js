// The story (v2.8), run in the actual app at ?test=1. Memories are taken by walking and jumping through the same input
// and fixed-step loop as play; debug warps only place the keeper. The chronicle has its own QA key, forgotten at both
// ends of the run. The words are off in QA runs (they take control) and are turned on here for their own checks.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const state=()=>__px.state(),S=()=>state().story;
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.set({invulnerable:true});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  const W=await import('/world.js'),ST=await import('/story.js'),ROOMS=W.ROOMS;
  const $=id=>document.getElementById(id),plain=s=>s.replaceAll('*','');
  const stored=()=>{try{return JSON.parse(localStorage.getItem(__lumen.storyKey)||'null');}catch{return null;}};
  const mem=id=>ST.MEMORIES.find(m=>m.id===id);
  const allGems=Object.entries(ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`));
  const strike=(room,i)=>{
    const [x,y]=ROOMS[room].lamps[i];
    warp(room,x-12);
    const shelf=room==='depths'&&i===0;     // (v5.0: from the stone beside it)
    if(shelf){warp(room,62,166);__px.step(4);__px.input.hold('right');__px.step(1);__px.input.releaseAll();__px.input.tap('jump',16);__px.step(12);}
    else if(y<190){__px.input.tap('jump',18);__px.step(20);__px.input.tap('jump',16);__px.step(13);}
    else{__px.input.tap('jump',20);__px.step(15);}
    __px.input.tap('attack',2);__px.step(14);__px.step(40);
  };
  __px.pause(true);
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.one.v1','lumenfall.qa.records.v1'])localStorage.removeItem(k);
  __lumen.forgetStory();
  $('confirm-restart').click();__px.step(2);

  // ---- the first journey
  check('the chronicle starts empty, under its own key',S().memories.length===0&&S().far===0&&!S().truth&&__lumen.storyKey==='lumenfall.qa.story.v1'&&$('intro-chron').textContent==='기록서 · 기억 0 / 21',{story:S(),line:$('intro-chron').textContent});
  check('the first room offers its memory of long ago and the one on the way, names its epithet and seats its echo',JSON.stringify(S().here)==='["atrium:a","atrium:b"]'&&$('area-epithet').textContent===ST.EPITHETS.atrium&&S().echo.who==='sera'&&S().echo.vis===1,{here:S().here,epithet:$('area-epithet').textContent,echo:S().echo});
  const light0=state().light,lightAll0=state().lightAll;
  __px.input.hold('left');__px.step(55);__px.input.releaseAll();__px.step(2);
  const kept=stored(),seen1=state().vision;
  check('walking west from the first step takes the memory on the way: its title rises and it is written at once',S().memories.includes('atrium:b')&&S().toast===mem('atrium:b').title&&/그날 밤의 기억/.test(S().body)&&kept&&kept.memories.includes('atrium:b')&&$('journal-button').classList.contains('fresh'),{memories:S().memories,toast:S().toast,body:S().body,kept});
  check('v2.9: taking a memory opens its vision: the room turns to that night\'s light and the keeper is never held',seen1&&seen1.id==='atrium:b'&&seen1.lit&&!seen1.again&&!seen1.event&&state().light<light0*.9,{vision:seen1,light0,light:state().light});
  check('a memory is taken once',!S().here.includes('atrium:b')&&S().here.includes('atrium:a'),S().here);
  __px.set({teleport:[300,315]});__px.step(2);
  check('a fall right after does not take the memory\'s title away (the QA bot)',S().toast===mem('atrium:b').title&&state().health===4,{toast:S().toast,health:state().health});
  warp('atrium',495);__px.input.tap('jump',22);__px.step(60);
  check('the memory under the rose window is out of a plain jump\'s reach',!S().memories.includes('atrium:a')&&state().grounded,{memories:S().memories,y:state().y});
  __px.set({abilities:['dash','double']});__px.input.tap('jump',18);__px.step(20);__px.input.tap('jump',16);__px.step(50);
  check('the dawn\'s wings reach it',S().memories.includes('atrium:a')&&S().toast===mem('atrium:a').title&&/오래전의 기억/.test(S().body),{memories:S().memories,toast:S().toast,y:state().y});
  __px.step(320);warp('atrium',436);__px.step(12);
  check('beside the echo the prompt offers to listen',/잔상에게 귀 기울이기/.test($('prompt').textContent)&&!$('prompt').hidden&&S().echo.glow>.5,{prompt:$('prompt').textContent,echo:S().echo});
  const called=S().call;
  tap('interact');const re1=S().body,who=S().toast,label1=$('toast-label').textContent;
  __px.step(20);tap('interact');const re2=S().body;
  check('v2.9: the echo first answers what was found here, the memory found last first, and the chronicle keeps that it did',called&&who===ST.PEOPLE.sera&&label1==='AN ECHO REMEMBERS'&&re1===ST.REMARKS['atrium:a']&&re2===ST.REMARKS['atrium:b']&&JSON.stringify(S().heard)==='["atrium:a","atrium:b"]'&&stored().heard.length===2&&!S().call,{called,who,label1,re1,re2,heard:S().heard});
  __px.step(20);tap('interact');const said1=S().body;
  __px.step(20);tap('interact');const said2=S().body;
  __px.step(20);tap('interact');const said3=S().body;
  check('then the echo says one line at a time, the other when asked again, and is remembered as met',said1===ST.ECHOES.atrium.day[0]&&said2===ST.ECHOES.atrium.day[1]&&said3===ST.ECHOES.atrium.day[0]&&S().met.includes('sera')&&stored().met.includes('sera')&&$('toast-label').textContent==='AN ECHO OF THE GARDEN',{said1,said2,said3,met:S().met});

  // ---- v2.9: the living memory
  __px.step(260);
  check('the lingering figures stay where their visions were',state().vision===null&&state().shades.includes('atrium:a')&&state().shades.includes('atrium:b'),{vision:state().vision,shades:state().shades});
  warp('atrium',327);__px.step(8);
  const sigA=state().lightAll;tap('interact');__px.step(60);const sigMid=state().lightAll,midway=state().vision;__px.step(125);
  check('a vision lasts three seconds and gives the room its whole light back (sun, sky, fill, shafts), with no room rebuilt in between',midway&&midway.again&&sigMid!==sigA&&state().vision===null&&state().lightAll===sigA&&sigA===lightAll0,{sigA,sigMid,after:state().lightAll,lightAll0});
  __lumen.setStory({...__lumen.story,memories:['atrium:a','atrium:b','atrium:c']});warp('atrium',511,174);__px.step(8);
  __lumen.everySign=true;__px.step(5);const onGate=$('prompt').textContent;warp('atrium',601);__px.step(8);const byStone=$('prompt').textContent;
  check('the place of a memory is its own: on the gate it is offered beside the door, on the floor beside the stone of words',/기억을 다시 떠올리기/.test(onGate)&&/기억을 다시 떠올리기/.test(byStone),{onGate,byStone});
  tap('interact');__px.step(20);const firstSeen=state().vision&&state().vision.id;__lumen.setStory({memories:['atrium:a','atrium:b'],heard:[],met:['sera']});
  check('a chronicle put in the place of this one ends the vision that belonged to the old one',firstSeen==='atrium:c'&&state().vision===null&&state().lightAll===lightAll0,{firstSeen,vision:state().vision});
  warp('atrium',327);__px.step(8);
  const ask=$('prompt').textContent;__lumen.everySign=false;tap('interact');const again=state().vision,toastThen=S().toast;
  const xa=state().x;__px.input.hold('right');__px.step(30);__px.input.releaseAll();const moved=state().x-xa,gone=S().echo.vis;
  check('where a memory was found its vision can be seen again, with no title and no pause, and the keeper walks on through it',/기억을 다시 떠올리기/.test(ask)&&again&&again.id==='atrium:b'&&again.again&&toastThen===''&&moved>40,{ask,again,toastThen,moved});
  check('the echo steps into a vision it is in, and sits again when it is over',gone<.3&&(__px.step(220),S().echo.vis)>.95&&state().vision===null,{gone,after:S().echo.vis});
  __lumen.setStory({...__lumen.story,memories:['atrium:a','atrium:b','atrium:c'],heard:['atrium:a','atrium:b','atrium:c']});
  warp('atrium',436);__px.step(12);
  const lingering=[...state().shades],calls=S().call;
  tap('interact');
  check('when every memory of a room is found and spoken of, its echo says a last word, the lingering figures go home to it and it is at rest',lingering.length===3&&calls&&$('toast-label').textContent==='AT REST'&&S().body===ST.CLOSING.atrium&&S().rest&&JSON.stringify(S().rested)==='["atrium"]'&&state().shades.length===0&&stored().rested.includes('atrium')&&!S().call,{lingering,calls,label:$('toast-label').textContent,body:S().body,rested:S().rested,shades:state().shades});
  __px.step(420);tap('interact');
  check('an echo at rest still speaks as it did',S().body===ST.ECHOES.atrium.day[0]&&S().rest,{body:S().body});
  __px.step(420);tap('journal');
  const book=[...document.querySelectorAll('#journal-list .journal-entry')];book[0].focus();const page0=$('journal-page').textContent;
  const seraEntry=book.find(b=>b.textContent==='세라');seraEntry.focus();
  const face=document.querySelector('#journal-page .portrait canvas'),page1=$('journal-page').textContent;
  check('the chronicle keeps what the echo said under the memory, gives the keeper a face and her words, and counts the echoes at rest',page0.includes(ST.REMARKS['atrium:a'])&&!!face&&face.width===56&&face.height===56&&page1.includes(ST.CLOSING.atrium)&&page1.includes(ST.REMARKS['atrium:b'])&&!document.querySelector('#journal-page .portrait.gold')&&/쉬게 된 잔상 1 \/ 7/.test($('journal-foot').textContent),{page0,face:!!face,page1,foot:$('journal-foot').textContent});
  tap('journal');
  __lumen.setStory({memories:['atrium:a','atrium:b'],heard:['atrium:a','atrium:b'],met:['sera']});__px.step(2);

  // ---- the chronicle
  __px.step(420);tap('journal');
  const entries=[...document.querySelectorAll('#journal-list .journal-entry')],panel=$('journal-panel').textContent;
  const leaks=ST.MEMORIES.filter(m=>!S().memories.includes(m.id)&&(panel.includes(m.title)||panel.includes(m.text))).map(m=>m.id);
  check('N opens the chronicle: every memory has a place, the found ones are named and the first is open to read',S().journal&&!$('journal-panel').hidden&&entries.length===26&&document.querySelectorAll('#journal-list .journal-entry.found').length===3&&$('journal-page').textContent.includes(mem('atrium:a').text)&&document.activeElement===entries[0]&&/기억 2 \/ 21/.test($('journal-foot').textContent),{entries:entries.length,found:document.querySelectorAll('#journal-list .journal-entry.found').length,page:$('journal-page').textContent,foot:$('journal-foot').textContent});
  check('what was not found is not told: no title, no text, only how it can be found',leaks.length===0&&entries[2].classList.contains('missing')&&/밤이 내린 뒤/.test((entries[2].focus(),$('journal-page').textContent))&&$('journal-page').classList.contains('dim'),{leaks,third:entries[2].textContent,page:$('journal-page').textContent});
  entries[0].focus();entries[0].dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowDown',bubbles:true}));
  check('the arrows walk the list and each entry opens its page',document.activeElement===entries[1]&&$('journal-page').textContent.includes(mem('atrium:b').text)&&entries[1].classList.contains('current')&&!entries[0].classList.contains('current'),{page:$('journal-page').textContent});
  const x0=state().x;__px.input.hold('right');__px.step(40);__px.input.releaseAll();
  check('nothing moves while the chronicle is read, and its button is no longer marked new',state().x===x0&&!$('journal-button').classList.contains('fresh')&&document.querySelectorAll('#journal-crest i').length===7&&document.querySelectorAll('#journal-crest i.lit').length===0,{x0,x:state().x});
  tap('map');
  check('the map and the chronicle are never open together',state().mapOpen&&!S().journal&&$('journal-panel').hidden,{map:state().mapOpen,journal:S().journal});
  tap('journal');
  check('... either way round',!state().mapOpen&&S().journal&&$('map-panel').hidden,{map:state().mapOpen,journal:S().journal});
  tap('pause');
  check('ESC closes the chronicle without pausing',!S().journal&&$('journal-panel').hidden&&!state().paused,{journal:S().journal,paused:state().paused});

  // ---- a new journey does not make the garden forget; the first ending is written into the chronicle
  $('confirm-restart').click();__px.step(2);
  check('starting the journey again keeps what was remembered, and does not offer it twice',S().memories.length===2&&S().here.length===0&&state().gems===0&&state().abilities.length===0,{memories:S().memories,here:S().here});
  __px.set({abilities:['dash','double']});
  __px.set({abilities:['dash','double','glide'],chimed:true});warp('windnest',555,254);tap('interact');__px.set({abilities:['dash','double','stomp'],broken:['echoheart:bell']});warp('echoheart',499,254);tap('interact');warp('atrium',495);tap('interact');
  for(let k=0;k<700&&state().finale;k++)__px.step(1);
  check('(v5.0) both seals given back: the hour is written into the chronicle, one far lighthouse answers, the night falls with no panel',state().mode==='night'&&S().ended.day&&!S().ended.night&&S().far===1&&stored().ended.day&&$('ending').hidden&&S().stars===0&&S().memories.length===2,{mode:state().mode,ended:S().ended,far:S().far,stars:S().stars});

  // ---- the long night
  __px.set({journey:'night'});__px.step(2);$('confirm-restart').click();__px.step(2);
  check('the long night opens with the same chronicle; in the dark with no light in hand nothing shows itself',state().mode==='night'&&S().memories.length===2&&S().ended.day&&S().here.length===0&&S().stars===0,{memories:S().memories,here:S().here,stars:S().stars});
  __px.set({invulnerable:true});__px.step(50);
  const nearVis=S().echo.vis;
  warp('atrium',760);__px.step(70);
  const farVis=S().echo.vis;
  check('in a dark room an echo is seen only inside the keeper\'s light',nearVis>.9&&farVis<.05,{nearVis,farVis});
  __px.step(900);warp('atrium',436);__px.step(30);tap('interact');
  check('in the dark the echo says the night\'s line',S().body===ST.ECHOES.atrium.night[0],{body:S().body,vis:S().echo.vis});
  warp('archive',500);__px.step(4);
  const before=[...S().here];
  __px.set({gems:['archive:0','archive:1','archive:2']});__px.step(2);
  const shown=[...S().here],quietly=document.getElementById('hint').hidden;
  __px.set({gems:['archive:0','archive:1']});__px.step(2);
  const hidden=[...S().here];
  check('a memory of that night shows itself only to a keeper who carries three shards',JSON.stringify(before)==='["archive:a"]'&&JSON.stringify(shown)==='["archive:a","archive:b"]'&&quietly&&JSON.stringify(hidden)==='["archive:a"]',{before,shown,quietly,hidden});
  __px.set({gems:['archive:0','archive:1','archive:2']});warp('archive',520);__px.set({gloom:{x:561,y:258,state:'charge',vx:0,vy:0,timer:.5}});__px.set({teleport:[555,254]});__px.step(3);
  const dusk=state().vision,held=state().enemies.filter(e=>e.gloom&&e.gloom!=='gone'&&e.gloom!=='away');
  check('v2.9: in a dark room a vision keeps the dark, shows its figure as an ember, and its light throws the gloom back and holds it',dusk&&dusk.id==='archive:b'&&!dusk.lit&&dusk.ember&&held.length>0&&held.every(e=>e.gloom==='stun'&&Math.hypot(e.x-(state().x+5),e.y-(state().y+9))>=100&&e.x>=12&&e.x<=ROOMS.archive.width-12)&&state().dark>.5,{dusk,held,x:state().x,dark:state().dark});
  check('... and is taken by walking to it',S().memories.includes('archive:b')&&S().toast===mem('archive:b').title&&/그날 밤의 기억/.test(S().body),{memories:S().memories,toast:S().toast});
  __px.step(330);warp('archive',601);__px.step(8);tap('interact');
  const again2=state().vision,calm=state().enemies.filter(e=>e.gloom&&e.gloom!=='gone'&&e.gloom!=='away');
  check('seeing it again in the dark leaves the gloom alone: the place is no shelter',again2&&again2.again&&again2.id==='archive:b'&&calm.length>0&&calm.every(e=>e.gloom!=='stun'),{again2,calm});
  strike('archive',0);
  const half=[...S().here];
  strike('archive',1);__px.step(30);
  check('when the room wakes, the memory of what came after appears and a star is lit in the crest',half.length===1&&state().dark<.05&&S().here.includes('archive:c')&&S().stars===1,{half,here:S().here,dark:state().dark,stars:S().stars});
  __px.step(330);warp('archive',286);__px.step(12);tap('interact');
  const about=S().body;__px.step(20);tap('interact');
  check('the echo of a woken room speaks of the memory found there, then says the awake line; a second keeper is met',about===ST.REMARKS['archive:b']&&S().body===ST.ECHOES.archive.awake[0]&&S().toast===ST.PEOPLE.mir&&S().met.includes('mir'),{about,body:S().body,met:S().met});
  warp('archive',245);__px.step(3);
  check('the memory of what came after is taken',S().memories.includes('archive:c')&&S().memories.length===4&&stored().memories.length===4,S().memories);

  // ---- v2.9: two memories whose places are close are never restarted against each other
  __lumen.setStory({...__lumen.story,memories:[...__lumen.story.memories,'aqueduct:a','aqueduct:b']});
  warp('aqueduct',512);__px.step(8);
  const pressed=[];for(let i=0;i<4;i++){tap('interact');__px.step(12);pressed.push(state().vision?state().vision.id+':'+state().vision.t.toFixed(2):'none');}
  check('while a vision shows, E does not begin another: two close places cannot cut each other short over and over',pressed.every(p=>p.startsWith('aqueduct:a'))&&new Set(pressed).size===4,pressed);

  // ---- v2.9: a vision that begins while a room is still growing light does not set its darkness back
  __px.set({gems:allGems});strike('belfry',0);
  warp('belfry',ROOMS.belfry.lamps[1][0]-12);__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);__px.step(9);
  const waking=state().dark;__px.set({teleport:[543,254]});
  let prevDark=9,setBack=0,sawVision=false;
  for(let i=0;i<110;i++){__px.step(1);const d=state().dark;if(d>prevDark+1e-9)setBack++;prevDark=d;sawVision||=!!(state().vision&&state().vision.lit);}
  check('v2.9: a vision that begins while a room is still growing light never sets its darkness back',waking>.05&&sawVision&&setBack===0&&state().dark===0&&S().memories.includes('belfry:c'),{waking,sawVision,setBack,dark:state().dark,lamps:state().lamps});

  // ---- (v3.4) the beacon calls him down: the duel, the dawn and his question come before the night is written as ended
  const {duelBot}=await import('/scripts/qa-duelbot.js');
  __px.set({gems:allGems});
  for(const [id,r] of Object.entries(ROOMS))for(let i=0;i<r.lamps.length;i++)if(!state().lamps.includes(`${id}:${i}`))strike(id,i);
  warp('atrium',495);__px.step(200);tap('interact');
  const endedBefore=S().ended.night;
  check('v3.4: with all fifteen burning the beacon calls him down, and nothing of the night\'s end is written yet',state().lamps.length===15&&!!state().duel&&!state().done&&S().ended.night===endedBefore&&!stored().truth,{lamps:state().lamps.length,duel:state().duel,ended:S().ended});
  const won=await duelBot();
  for(let k=0;k<900&&state().finale===null;k++)__px.step(1);
  __px.step(370);const midDawn=state().finale,liftedDawn=state().cam.y<12;
  __lumen.leaveToTitle();__lumen.start('night');__px.step(300);
  check('v3.4: a dawn left half-way comes back as the morning room, with no panel and nothing ended: the duel stays won (Codex)',won.end&&won.end.phase==='won'&&midDawn>5&&liftedDawn&&$('ending').hidden&&state().finale===null&&!state().done&&state().night.won&&state().dark===0&&Math.abs(state().cam.y-50)<1,{won,midDawn,liftedDawn,night:state().night,dark:state().dark,cam:state().cam});
  warp('atrium',495);__px.step(8);
  const offerAnswer=$('prompt').textContent;
  tap('interact');for(let k=0;k<400&&!(state().truth&&state().truth.asking);k++)__px.step(1);
  const askedAgain=state().truth&&state().truth.kind==='ask'&&state().truth.asking;
  tap('left');tap('attack',2);__px.step(2);const kept1=S().ended.night&&stored().ended.night&&stored().truth===true&&state().done;
  for(let k=0;k<2400&&state().mode==='night';k++)__px.step(1);__px.step(30);
  check('v3.4: there the beacon asks for the answer; given, the night ends at once, and the morning comes in place (v5.0)',/장미창 아래에서 답하기/.test(offerAnswer)&&askedAgain&&kept1&&state().mode==='far'&&state().room==='atrium'&&$('ending').hidden&&!state().done,{offerAnswer,askedAgain,kept1,mode:state().mode,ended:S().ended});
  __lumen.leaveToTitle();__lumen.start();__px.step(3);
  check('... and only once',$('ending').hidden&&state().mode==='far',{panel:!$('ending').hidden});

  // ---- the words (off in QA runs: turned on here). Since v5.5 only the last ones of a journey stand by themselves: the
  // night and the morning are scenes (qa-scenes.js), with one line each
  __lumen.words(true);
  // ---- an ending left during its last words is not lost (Codex's review); one panel at a time; the music's wall
  __lumen.setStory({...__lumen.story,seen:['dayPrologue','nightPrologue']});
  // (v5.0) the only ending there is: the fire given back at home, by a warp from the third far lighthouse
  const farHome=()=>{__lumen.setStory({...__lumen.story,truth:true,choice:'answer',ended:{day:true,night:true},seen:['dayPrologue','nightPrologue','farPrologue']});__lumen.leaveToTitle();__lumen.start('far');__px.step(3);
    for(const g of W.FAR_COURTS){const [x,y]=W.FAR[g].lighthouse;warp(g,x-14,y-18);__px.step(4);tap('interact');__px.step(4);}
    __px.set({way:'atrium'});__px.set({teleport:[481,254],ember:90});__px.step(20);tap('interact');__px.step(8);};
  const lastWords=()=>{__lumen.setStory({...__lumen.story,seen:[],ended:{day:true,night:true}});__lumen.leaveToTitle();__lumen.start('day');__px.step(2);farHome();for(let k=0;k<900&&S().words===null;k++)__px.step(1);__px.step(2);};
  lastWords();
  const L=ST.LINES.farEpilogue,line0=$('words-line').textContent,em=$('words-line').querySelector('em');
  check('the last words of a journey rise one line at a time, with the key word in gold',S().words===0&&!$('words').hidden&&line0===plain(L[0])&&em&&em.textContent==='고향 봉화'&&$('words-line').className==='in',{words:S().words,line0,em:em&&em.textContent});
  $('map-button').click();$('journal-button').click();__px.step(1);
  check('neither the map nor the chronicle opens over the words (the QA bot)',!state().mapOpen&&!S().journal&&$('map-panel').hidden&&$('journal-panel').hidden&&S().words===0,{map:state().mapOpen,journal:S().journal});
  const wx=state().x;__px.input.hold('right');__px.step(40);__px.input.releaseAll();
  check('nothing moves while the words show',state().x===wx&&S().words===0,{wx,x:state().x});
  for(let k=0;k<620&&S().words===0;k++)__px.step(1);
  check('a line left alone gives way to the next by itself',S().words===1&&$('words-line').textContent===plain(L[1]),{words:S().words});
  tap('pause');
  check('ESC goes past the words without pausing, to the end of the journey',S().words===null&&$('words').hidden&&!state().paused&&!$('ending').hidden,{words:S().words,paused:state().paused});
  $('keep-exploring').click();lastWords();__px.step(24);tap('interact');
  check('a press goes on to the next line',S().words===1&&$('words-line').textContent===plain(L[1]),{words:S().words,line:$('words-line').textContent});
  $('words-skip').click();__px.step(1);
  check('a hand with no ESC goes past them with the button on the screen',S().words===null&&$('words').hidden&&!state().paused&&!$('ending').hidden,{words:S().words});
  $('keep-exploring').click();__lumen.setStory({...__lumen.story,ended:{day:true,night:true}});__lumen.leaveToTitle();__lumen.start('day');__px.step(2);
  farHome();
  const runs=state().records.journey.runs,during={words:S().words,done:state().done,panel:!$('ending').hidden,owed:__lumen.story.owed};
  __lumen.leaveToTitle();__lumen.start();__px.step(2);
  check('an ending left during its last words is shown when the journey is opened again, and is counted once',during.done&&!during.panel&&during.owed.includes('far')&&!$('ending').hidden&&__lumen.story.owed.length===0&&stored().owed.length===0&&state().records.journey.runs===runs&&/기억 \d+ \/ 21/.test($('end-stats').textContent),{during,panel:!$('ending').hidden,owed:__lumen.story.owed,runs,now:state().records.journey.runs});
  $('keep-exploring').click();__lumen.leaveToTitle();__lumen.start();__px.step(2);
  check('... and only once',$('ending').hidden&&S().words===null,{panel:!$('ending').hidden});
  tap('journal');$('pause-button').click();__px.step(1);
  check('the pause button under the frame closes the chronicle before it pauses',state().paused&&!S().journal&&$('journal-panel').hidden&&!$('pause-panel').hidden&&__lumen.audio.music.muffled,{paused:state().paused,journal:S().journal});
  __lumen.leaveToTitle();__lumen.start('day');__px.step(2);
  check('a run left from the pause panel does not take the music\'s wall with it',!__lumen.audio.music.muffled&&!state().paused,__lumen.audio.music.muffled);
  __px.set({journey:'night'});__px.step(2);

  // ---- (v3.4) his question under the rose window. ask(): the night as the duel's dawn left it, the answer not yet given
  const ALL=ST.MEMORIES.map(m=>m.id),NIGHT='lumenfall.qa.one.v1';
  const askHim=(story)=>{
    __lumen.setStory(story);__lumen.leaveToTitle();                 // (the page writes its own save as it leaves: the edit comes after)
    if(state().mode!=='night'){__lumen.start('night');__px.step(2);__lumen.leaveToTitle();}
    const s=JSON.parse(localStorage.getItem(NIGHT));localStorage.setItem(NIGHT,JSON.stringify({...s,mode:'night',room:'atrium',checkpoint:[390,254],gems:allGems,lamps:Object.entries(ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)),met:true,rev:(s.rev||0)+1,ended:false,duelWon:true,duelSeen:15}));   // (a newer rev: start() reads it; a duel won to its end heard all its words)
    __lumen.start('night');__px.step(3);warp('atrium',495);__px.step(8);
  };
  const base={memories:ALL.slice(1),heard:ALL,rested:Object.keys(ST.ECHOES),met:[],seen:['dayPrologue','nightPrologue'],ended:{day:true,night:true}};
  askHim(base);
  const lightBefore=state().lightAll,offer=$('prompt').textContent;
  tap('interact');__px.step(2);
  const opening=state().truth,clock0=state().clock;__px.step(40);
  check('v3.4: the beacon asks again after the duel\'s dawn; his question rises under the window as one caption, and the view goes up by the camera itself',/장미창 아래에서 답하기/.test(offer)&&opening&&opening.kind==='ask'&&!opening.named&&!opening.given&&$('words-line').textContent===plain(ST.DUEL.question)&&$('words').classList.contains('caption')&&$('hud').hidden&&state().shake[0]===0&&state().shake[1]===0,{offer,opening,line:$('words-line').textContent});
  for(let i=0;i<200&&!state().truth.asking;i++)__px.step(1);
  // (v3.1) two answers side by side, no clock; ← and → only point, J answers
  const asking=state().truth.asking,choiceText=$('prompt').textContent,xStill=state().x;
  __px.step(600);tap('interact');tap('attack',2);__px.step(3);
  const waited=!!state().truth&&state().truth.asking&&!state().truth.choice&&!S().truth;
  tap('right');__px.step(2);const pointedOpen=state().truth.mark;
  tap('left');__px.step(2);const pointedShut=state().truth.mark,lit1=document.querySelectorAll('#prompt [data-pick].picked').length;
  check('the question: two answers with what each gives and takes, no clock, arrows only point, and neither waiting nor a press with nothing pointed at answers',asking&&[ST.CHOICE.answer.label,ST.CHOICE.open.label,ST.CHOICE.answer.cost,ST.CHOICE.open.cost].every(t=>choiceText.includes(t))&&waited&&pointedOpen==='open'&&pointedShut==='answer'&&lit1===1&&state().x===xStill,{asking,choiceText,waited,pointedOpen,pointedShut,lit1});
  tap('interact');__px.step(2);const eNotAnswer=state().truth.asking&&!state().truth.choice;
  tap('attack',2);__px.step(3);
  const raised=state().truth.called,cut=state().attack>0,promptGone=$('prompt').hidden,keptAtOnce=stored().truth===true&&stored().choice==='answer'&&stored().ended.night===true&&state().done;
  __px.step(160);
  const some=state().truth.lit,up=state().cam.y,clockThen=state().clock,noPush=state().shake[1]===0,lastLine=$('words-line').textContent;
  tap('interact');__px.step(2);const all12=state().truth.lit;__px.step(12);const still12=state().truth&&state().truth.lit;
  check('J gives the answer pointed at, and it is kept that moment with the night ended: the keeper raises the small fire, the far lights answer one by one under the last line; E does not answer',eNotAnswer&&raised&&cut&&promptGone&&keptAtOnce&&some>3&&some<12&&up<12&&noPush&&lastLine===plain(ST.TRUTH_END.answer),{eNotAnswer,raised,cut,promptGone,keptAtOnce,some,up,lastLine});
  check('a press winds the far lights on to all twelve, and they do not begin again (Codex)',all12===12&&still12===12,{all12,still12});
  for(let k=0;k<2400&&state().mode==='night';k++)__px.step(1);__px.step(30);
  const dawnScene=__lumen.play&&__lumen.play.id;for(let k=0;k<1200&&__lumen.play;k++)__px.step(1);__px.step(2);   // (v5.5: the morning is a scene)
  const T1=ST.CHOICE.answer.title;
  check('v3.4: then the morning, in place; the answer is kept: the flower open, all twelve far lights, the title carries its name',state().mode==='far'&&$('ending').hidden&&S().truth&&dawnScene==='farPrologue'&&!__lumen.play&&S().choice==='answer'&&state().truth===null&&state().bloom===4&&S().far===12&&$('intro-chron').textContent.startsWith('✺ '+T1)&&$('words').hidden&&!$('words').classList.contains('caption'),{copy:$('ending-copy').textContent,chron:$('intro-chron').textContent,far:S().far});
  check('the scene leaves the room as it found it: its light to the last digit, the view back on the keeper, and the journey\'s clock did not run',state().lightAll===lightBefore&&Math.abs(state().cam.y-50)<1&&clockThen===clock0&&!state().paused,{light:state().lightAll,lightBefore,cam:state().cam,clockThen,clock0});
  __px.step(600);tap('journal');
  check('v3.4: the chronicle\'s last chapter holds the duel as it was said, the question, the answer and the twelve gardens that answered',S().journal&&$('journal-page').textContent.includes(T1)&&$('journal-page').textContent.includes(plain(ST.DUEL.start))&&ST.DUEL.layers.every(l=>$('journal-page').textContent.includes(l.accuse))&&$('journal-page').textContent.includes(plain(ST.DUEL.question))&&$('journal-page').textContent.includes(plain(ST.TRUTH_END.answer))&&$('journal-page').textContent.includes(ST.FAR_GARDENS[11][0]),{page:$('journal-page').textContent.slice(0,300)});
  tap('journal');
  warp('atrium',436);__px.step(12);tap('interact');
  check('afterwards the echo, who now stands, says something new (she would have kept the window shut: she has nothing against it)',state().truth===null&&S().toast===ST.PEOPLE.sera&&$('toast-label').textContent==='AN OLD NEIGHBOUR'&&S().body===ST.echoOf('atrium',{truth:true}).lines[0]&&S().body!==ST.ECHOES.atrium.awake[0],{toast:S().toast,body:S().body});
  __px.step(500);warp('atrium',621);__px.step(8);
  const greet=$('prompt').textContent;tap('interact');const said=S().body;__px.step(20);tap('interact');
  check('those who came stay by the beacon, and the old neighbours speak of the small fire',/돌아온 이웃에게 귀 기울이기/.test(greet)&&said===ST.NEIGHBOURS[0]&&S().body===ST.NEIGHBOURS[1]&&S().toast==='돌아온 이웃',{greet,said,body:S().body});
  __px.step(400);warp('atrium',495);__px.step(8);
  const offerFar=$('prompt').textContent;
  // (v5.0: once the journey has ended; before that the beacon tells how many far lighthouses burn)
  __lumen.leaveToTitle();{const s=JSON.parse(localStorage.getItem(NIGHT));localStorage.setItem(NIGHT,JSON.stringify({...s,rev:(s.rev||0)+1,lit:W.FAR_COURTS,visited:[...s.visited,...W.FAR_COURTS,...W.WAY_HOME],way:5,ended:true}));}__lumen.start();__px.step(3);warp('atrium',495);__px.step(8);
  const offerAgain=$('prompt').textContent;tap('interact');__px.step(40);
  const replay=state().truth;
  tap('pause');__px.step(2);
  check('the beacon shows the last story again and changes nothing; ESC ends it without pausing or a panel',/다시 켠 먼 등대 · 0 \/ 3/.test(offerFar)&&/마지막 이야기 다시 보기/.test(offerAgain)&&replay&&replay.kind==='replay'&&replay.given&&state().truth===null&&!state().paused&&$('ending').hidden&&S().truth&&S().choice==='answer'&&state().bloom===4&&S().far===12&&state().lightAll===lightBefore,{offerAgain,replay,after:state().truth,light:state().lightAll===lightBefore});
  // ESC before the question winds to it; ESC at the question leaves with no answer (the design bot: leaving is not an answer)
  askHim(base);tap('interact');__px.step(30);
  const leaving=state().truth;tap('pause');__px.step(4);const atQuestion=state().truth;
  tap('pause');__px.step(2);
  check('ESC before the question winds to it and no further; ESC at the question leaves without an answer: nothing is kept, the duel stays won and the beacon will ask again',leaving&&!leaving.asking&&atQuestion&&atQuestion.asking&&state().truth===null&&!S().truth&&stored().truth!==true&&!state().paused&&S().toast==='아직 답하지 않았습니다'&&!state().done&&state().night.won,{leaving,atQuestion,toast:S().toast,night:state().night});
  // the question left by the pause panel's two ways out: nothing is kept, nothing is left on the screen
  warp('atrium',495);__px.step(8);tap('interact');__px.step(300);
  $('pause-button').click();__px.step(2);const pausedIn=state().paused&&state().truth,frozen=state().truth.t;__px.step(30);const stillAt=state().truth.t;
  $('switch-journey').click();__px.step(2);
  const leftClean=state().truth===null&&!S().truth&&!state().started&&$('words').hidden&&!$('hud').hidden&&$('pause-panel').hidden;
  __lumen.start('night');__px.step(90);
  check('paused, the question waits; left for the title before the answer, nothing of it is kept, and the night comes back as it was',pausedIn&&frozen===stillAt&&leftClean&&state().started&&!state().paused&&state().lightAll===lightBefore&&Math.abs(state().cam.y-50)<1&&state().night.won&&!state().done,{pausedIn,frozen,stillAt,leftClean,light:state().lightAll===lightBefore,cam:state().cam});
  warp('atrium',495);__px.step(8);tap('interact');__px.step(300);
  const lifted=state().truth&&state().truth.asking&&state().cam.y<10;
  $('pause-button').click();__px.step(2);$('restart').click();$('confirm-restart').click();__px.step(60);
  check('restarted from the pause panel at the question: it is not kept, and the new night begins with the view on the keeper',lifted&&state().truth===null&&!S().truth&&Math.abs(state().cam.y-50)<1&&state().lamps.length===0&&!state().night.won&&!$('hud').hidden&&$('words').hidden&&!$('prompt').classList.contains('choice')&&!document.querySelector('#prompt [data-pick]'),{lifted,truth:state().truth,cam:state().cam,lamps:state().lamps.length});
  // a moth's ways are not changed by the last story; broken, it shows for a moment who it was
  __lumen.setStory({...base,truth:true,choice:'answer'});
  warp('atrium',740);__px.step(200);
  __px.set({gloom:{x:state().x+5+22,y:state().y+9,hp:1,state:'orbit',cool:9}});tap('attack',2);__px.step(8);
  const let1=state().released,stillFoe=state().enemies.filter(e=>e.gloom).length;
  __px.step(40);
  check('after the last story a broken moth shows for a moment who it was, and is a moth as before',let1===1&&state().released===0&&stillFoe>0&&state().dark>.5&&state().bloom===4,{let1,after:state().released,stillFoe,dark:state().dark});
  // the night lit again for the next checks
  __px.set({gems:allGems});
  for(const [id,r] of Object.entries(ROOMS))for(let i=0;i<r.lamps.length;i++)if(!state().lamps.includes(`${id}:${i}`))strike(id,i);

  // ---- (v3.4, Q7) all twenty-one memories: the keeper calls his name before he asks, and the name is kept with the answer
  askHim({...base,memories:ALL});tap('interact');__px.step(40);
  const call=$('words-line').textContent,namedT=state().truth&&state().truth.named;
  for(let i=0;i<400&&!state().truth.asking;i++)__px.step(1);
  const named2=$('words-line').textContent;
  tap('left');tap('attack',2);
  for(let k=0;k<2400&&state().mode==='night';k++)__px.step(1);__px.step(30);
  check('v3.4: with all twenty-one the keeper calls him "이안" and he answers to it; the name is kept, and the title carries it',namedT&&call===plain(ST.DUEL.callName)&&named2===plain(ST.DUEL.questionNamed)&&S().named&&stored().named===true&&/이안/.test($('intro-chron').textContent),{call,named2,named:S().named,copy:$('ending-copy').textContent,chron:$('intro-chron').textContent});
  warp('atrium',495);__px.step(8);
  check('v3.4: once named, the beacon does not ask for the name again',!/이름을 불러/.test($('prompt').textContent),$('prompt').textContent);
  // answered without the name, and all twenty-one found later: the beacon lets the keeper call it then
  __lumen.setStory({...base,memories:ALL,truth:true,choice:'answer',named:false});warp('atrium',495);__px.step(8);
  const callOffer=$('prompt').textContent;tap('interact');
  for(let k=0;k<900&&state().truth;k++)__px.step(1);
  check('v3.4: answered before all were found, the name can be called at the beacon later; the same answer stands and the name is kept',/그의 이름을 불러 주기/.test(callOffer)&&S().named&&stored().named===true&&S().choice==='answer'&&S().toast===ST.IAN.named&&$('ending').hidden,{callOffer,named:S().named,toast:S().toast});

  // ---- v3.1: the other answer, the keepers who would have answered otherwise, what each echo kept back
  {
  askHim(base);const dayLight=state().lightAll;tap('interact');__px.step(2);
  tap('pause');__px.step(4);
  const press=k=>{const r=document.querySelector(`#prompt [data-pick=${k}]`).getBoundingClientRect(),el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return el.closest('[data-pick]')?.dataset.pick||el.id||el.tagName;};
  const sizes=['answer','open'].map(k=>{const r=document.querySelector(`#prompt [data-pick=${k}]`).getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round(r.y)];});
  const hitAnswer=press('answer');const hitOpen=press('open');const pointed=state().truth.mark,stillAsking=state().truth.asking;
  const hit2=press('open');
  const opened=state().truth,keptOpen=stored().choice==='open';__px.step(100);const farIn=state().truth&&state().truth.lit,line2=$('words-line').textContent;
  for(let k=0;k<2400&&state().mode==='night';k++)__px.step(1);__px.step(30);
  check('the other answer, by touch through what is really under the finger: the two answers are the same size on one line, a first touch points, a second on the same answer gives it, and it is kept; the window opens, no new far light answers, under its own last line, and the morning comes',hitAnswer==='answer'&&hitOpen==='open'&&pointed==='open'&&stillAsking&&hit2==='open'&&opened.choice==='open'&&opened.opened&&keptOpen&&farIn===3&&line2===plain(ST.TRUTH_END.open)&&sizes[0][0]===sizes[1][0]&&sizes[0][1]===sizes[1][1]&&sizes[0][2]===sizes[1][2]&&state().mode==='far',{hitAnswer,hitOpen,pointed,hit2,opened,keptOpen,farIn,line2,sizes});
  const morning=state().lightAll;warp('garden',800);__px.step(4);warp('atrium',452);__px.step(4);
  check('the room keeps the morning that was let in, brighter than before, and still so when entered again',morning!==dayLight&&state().lightAll===morning&&JSON.parse('['+String(morning)+']')[0]>JSON.parse('['+String(dayLight)+']')[0],{morning,dayLight,now:state().lightAll});
  warp('atrium',436);__px.step(12);const echoCalled=S().call;tap('interact');const d1=S().body,l1=$('toast-label').textContent;__px.step(30);tap('interact');const d2=S().body;
  check('Sera, who would have kept the window shut, says so once (a light over her calls first), then what she says now',echoCalled&&d1===ST.DISSENT.open.sera&&/KEPT IT SHUT/.test(l1)&&d2===ST.echoOf('atrium',{truth:true,open:true}).lines[0]&&S().spoke.includes('sera')&&stored().spoke.includes('sera'),{echoCalled,d1,l1,d2,spoke:S().spoke});
  warp('aqueduct',604);__px.step(12);tap('interact');const d3=S().body;__px.step(30);
  warp('garden',374);__px.step(12);tap('interact');const d4=S().body;__px.step(30);
  check('Orin says so too; Mir, who would have opened it, has no quarrel with it',d3===ST.DISSENT.open.orin&&d4===ST.echoOf('garden',{truth:true,open:true}).lines[0]&&JSON.stringify(S().spoke.sort())===JSON.stringify(['orin','sera']),{d3,d4,spoke:S().spoke});
  warp('atrium',621);__px.step(8);tap('interact');
  check('where the window was opened the neighbours speak of the morning',ST.NEIGHBOURS_OPEN.includes(S().body),{body:S().body});
  __lumen.setStory({...__lumen.story,memories:ALL,heard:ALL,rested:Object.keys(ST.ECHOES)});   // (every room's three: every echo can rest)
  tap('journal');
  const entries=[...document.querySelectorAll('#journal-list .journal-entry.found')],night=entries.find(b=>b.textContent.startsWith(mem('atrium:b').title));
  night.click();const under=$('journal-page').textContent,marked=!!document.querySelector('#journal-page p.under');
  check('with every echo at rest, what each kept back about that night is under the night\'s memory, in the keeper\'s own words, and the chronicle counts all seven',/ ◦$/.test(night.textContent)&&under.includes(ST.UNDER['atrium:b'])&&marked&&entries.filter(b=>/ ◦$/.test(b.textContent)).length===7&&/감춰 둔 말 7 \/ 7/.test($('journal-foot').textContent),{night:night.textContent,foot:$('journal-foot').textContent});
  tap('journal');
  __lumen.setStory({...__lumen.story,rested:Object.keys(ST.ECHOES).filter(r=>r!=='belfry')});tap('journal');
  const bell=[...document.querySelectorAll('#journal-list .journal-entry.found')].find(b=>b.textContent.startsWith(mem('belfry:b').title));bell.click();
  check('an echo not yet at rest keeps it back',!/ ◦$/.test(bell.textContent)&&!$('journal-page').textContent.includes(ST.UNDER['belfry:b'])&&/감춰 둔 말 6 \/ 7/.test($('journal-foot').textContent),{bell:bell.textContent,foot:$('journal-foot').textContent});
  tap('journal');
  // the answer is the chronicle's: another tab cannot change it, a forged one is read as the night the keepers chose
  localStorage.setItem(__lumen.storyKey,JSON.stringify({...stored(),choice:'answer'}));window.dispatchEvent(new StorageEvent('storage',{key:__lumen.storyKey}));__px.step(2);
  const followed=S().choice;
  __lumen.setStory({...__lumen.story,choice:'open'});const back=S().choice;__lumen.setStory({...__lumen.story,choice:'sideways'});
  check('the answer belongs to the chronicle: what is stored is what every window shows, and a choice the game never offered is read as the window left shut',followed==='answer'&&back==='open'&&S().choice==='answer',{followed,back,now:S().choice});
  __lumen.setStory({...__lumen.story,truth:false});__px.set({journey:'night'});__px.step(2);warp('atrium',436);__px.step(40);
  }
  // ---- what is stored
  __lumen.setStory({truth:true,memories:['atrium:a','atrium:a','nowhere:z'],ended:{day:true}});
  check('a forged chronicle cannot claim the last story',!S().truth&&S().far===1&&JSON.stringify(S().memories)==='["atrium:a"]',S());
  localStorage.setItem(__lumen.storyKey,JSON.stringify({memories:['garden:b'],met:['orin'],seen:[],ended:{night:true}}));   // another tab wrote this
  __px.step(700);tap('interact');
  check('the chronicle only grows: what another tab remembered is kept when this one writes',S().memories.includes('atrium:a')&&S().memories.includes('garden:b')&&S().met.includes('orin')&&S().met.includes('sera')&&S().ended.day&&S().ended.night&&stored().memories.length===2,{story:S(),stored:stored()});
  // another tab takes a memory: this one knows at once and does not offer it again
  __px.set({journey:'day'});__px.step(2);$('confirm-restart').click();__px.step(2);
  warp('garden',700);__px.step(2);
  const offered=[...S().here];
  localStorage.setItem(__lumen.storyKey,JSON.stringify({...stored(),memories:[...stored().memories,'garden:a']}));
  window.dispatchEvent(new StorageEvent('storage',{key:__lumen.storyKey}));__px.step(2);
  check('what another tab remembers is known here at once and is not offered a second time',offered.includes('garden:a')&&S().memories.includes('garden:a')&&!S().here.includes('garden:a'),{offered,here:S().here,memories:S().memories});
  // the storage refuses the chronicle (full, or closed): the keeper is told, and the next save tries again
  const realSet=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k===__lumen.storyKey)throw new Error('quota');return realSet.call(this,k,v);};
  warp('atrium',293);__px.step(3);
  const told=S().body,unsaved=__lumen.storyUnsaved,inStore=stored().memories.includes('atrium:b'),has=S().memories.includes('atrium:b');
  Storage.prototype.setItem=realSet;__lumen.persist();
  check('a chronicle that cannot be written says so, and is written by the next save that can',has&&unsaved&&!inStore&&/이 창에서만/.test(told)&&!__lumen.storyUnsaved&&stored().memories.includes('atrium:b'),{has,unsaved,inStore,told,after:stored().memories});
  __px.set({journey:'night'});__px.step(2);
  localStorage.setItem(__lumen.storyKey,'{broken');__px.step(60);
  warp('archive',286);__px.step(12);tap('interact');
  let mended=null;try{mended=JSON.parse(localStorage.getItem(__lumen.storyKey));}catch{}
  check('a damaged chronicle is written over, never obeyed',!!mended&&mended.met.includes('mir')&&mended.memories.includes('atrium:a'),localStorage.getItem(__lumen.storyKey).slice(0,80));

  __lumen.words(false);__lumen.forgetStory();
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.one.v1','lumenfall.qa.records.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
