// v5.3, pictures before words (docs/decisions/0045): the signs over things, what is lacking, and what leaves, in the real game.
(async()=>{
  const I=__px.input,S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[];
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),breathe=()=>new Promise(r=>setTimeout(r));
  const warp=(room,x,y=254,n=30)=>{I.releaseAll();__px.set({warp:{room,x,y}});step(n);};
  const pics=e=>[...e.querySelectorAll('.px')].map(p=>p.dataset.icon).join();
  const box=id=>$(id).getBoundingClientRect(),inside=()=>{const f=box('game-frame'),p=box('prompt');return p.left>=f.left-1&&p.right<=f.right+1&&p.top>=f.top-1&&p.bottom<=f.bottom+1;};
  __px.pause(true);$('confirm-restart').click();step(2);

  __lumen.everySign=true;                                            // (v5.3.1: what is known shows no sign; here every sign is looked at)
  if(globalThis.__signs==='thumbs'){
  // ---- a phone: the pictures of the buttons instead of keys, and a rule of the record is read before it is chosen (Gemini)
  const keys=e=>[...e.querySelectorAll('kbd')].filter(k=>k.getClientRects().length).length;
  __px.set({abilities:['dash']});warp('belfry',676,254,10);const wing=pics($('prompt')),wingKeys=keys($('prompt'));__lumen.gifts(true);warp('belfry',699,254,2);I.tap('interact',2);for(let k=0;k<90&&!__lumen.gift;k++)step(1);
  const card=pics($('gift-keys')),cardKeys=keys($('gift-panel'));await new Promise(r=>setTimeout(r,650));$('gift-on').click();__lumen.gifts(false);step(2);   // (v6.9: what a gift is used for is said on its page)
  check('a relic is signed with the button of the thumb, and the page of a gift shows buttons and no keys',wing==='see'&&!wingKeys&&card==='pose:apex,jump,pose:wing0'&&!cardKeys,{wing,wingKeys,card,cardKeys});
  {const hit=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1,on=[];
   for(const x of [40,150,300,450,600,760,820,870])for(const y of [102,140]){warp('canopy',x,y,11);if(!$('prompt').hidden&&[document.querySelector('.hud-right'),$('frame-tools')].some(e=>hit(box('prompt'),e.getBoundingClientRect())))on.push([x,y,$('prompt').textContent]);}
   warp('canopy',820,102,12);check('a sign high in a room does not lie on the counts or the buttons',!on.length&&!$('prompt').hidden,on);}
  {warp('canopy',820,102,40);const up=$('hud').classList.contains('thin');warp('atrium',390,254,40);check('the counts thin out while the keeper stands behind them, and come back',up&&!$('hud').classList.contains('thin'),{up});}
  __px.set({journey:'night'});step(3);$('confirm-restart').click();step(3);__px.set({gems:['atrium:0']});warp('atrium',262);
  check('under a dark lantern the thumb sees its two buttons and the cost',pics($('prompt'))==='jump,blade,shard'&&!keys($('prompt')),pics($('prompt')));
  __px.set({gems:[]});step(6);const finger=id=>{const b=$(id);b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));};
  $('pause-button').click();step(2);finger('gentle');const read=!__lumen.save.eased&&/기록은 따로/.test($('pause-say').textContent);finger('gentle');
  check('the first touch on the gentle night says what it costs, the second chooses it',read&&__lumen.save.eased===true&&__lumen.save.gentle===true,{read,say:$('pause-say').textContent,eased:__lumen.save.eased});
  $('resume').click();step(2);__px.set({journey:'far'});step(3);$('confirm-restart').click();step(3);warp('salt',60);
  const f=$('ember-hud').querySelector('.px').getBoundingClientRect(),h=$('ember-cells').children[0].getBoundingClientRect();
  check('the fire that is carried is drawn whole beside its cells',f.width>h.width*1.5&&f.height>=h.height&&getComputedStyle($('ember-hud').querySelector('.px')).backgroundColor==='rgba(0, 0, 0, 0)',{fire:[f.width,f.height],cell:[h.width,h.height]});
  warp('atrium',490);I.tap('interact',2);step(4);const red=[...document.querySelectorAll('.hud .lack')].length;await new Promise(r=>setTimeout(r,1300));
  check('what shook is quiet again a second later',!document.querySelector('.hud .lack,.hud .gain'),{red});
  }else if(!globalThis.__signs){
  // ---- a high way: hollow is 'not yet', and nothing says by what
  await breathe();const under=()=>{warp('canopy',820,102,12);return [pics($('prompt')),$('prompt').textContent];};   // (from the stone under the opening)
  __px.set({abilities:[],seals:[]});const [shut,words]=under();__px.set({abilities:['dash','double']});const [open]=under();
  check('a high way that cannot be reached yet has a hollow arrow and an open one a full one; neither names a skill',shut==='high'&&open==='jump'&&words.length>1&&!/날개|도약|이단/.test(words),{shut,open,words});
  // ---- the seal that is lacking
  __px.set({seals:[]});warp('depths',900);I.hold('right');step(60);const n=__lumen.told.n,said=$('said').textContent,sluice=pics($('prompt'));I.releaseAll();
  warp('depths',900);const calm=pics($('prompt'));I.hold('right');for(let k=0;k<300&&__lumen.told.n===n;k++)step(1);I.releaseAll();
  check('a shut sluice shows the outline of its seal, marks the refusal with a cross as well as a shake, and says it anew when it happens again',calm==='tide-,right'&&sluice.includes('lost')&&__lumen.told.n===n+1&&$('said').textContent!==said&&$('said').textContent.trim()===said.trim(),{calm,sluice,said,again:$('said').textContent});
  step(120);check('the cross goes and the sign stays',!pics($('prompt')).includes('lost')&&!$('prompt').hidden,pics($('prompt')));

  // ---- both seals: the light goes home one at a time, and the count with it
  await breathe();const all=['atrium:0','garden:0','garden:1','canopy:0','depths:0','archive:0'];
  __px.set({gems:all,seals:['leaf','tide']});warp('atrium',490);const before=$('shard-count').textContent;I.tap('interact',2);step(4);
  const first=$('shard-count').textContent,seen=[];for(let k=0;k<420&&S().mode==='night';k++){step(1);const c=$('shard-count').textContent;if(seen[seen.length-1]!==c)seen.push(c);}
  check('at nightfall the count goes down with each light that leaves, and not before the first',+before>=5&&first===before&&seen.map(Number).join()===Array.from({length:+before+1},(_,i)=>+before-i).join(),{before,first,seen,mode:S().mode});

  // ---- (v5.3.1) used once, it is understood
  {await breathe();__lumen.everySign=false;for(let k=0;k<1500&&$('hud').hidden;k++)step(1);step(300);
  const up=()=>!$('prompt').hidden,rest=W=>W.ROOMS.atrium.checkpoint;const W=await import('/world.js'),[rx,ry]=rest(W),aside=()=>warp('atrium',rx-60);
  __lumen.forgetHint('use:checkpoint');warp('atrium',rx-5);const new1=up();I.tap('interact',2);step(6);const gone=!up();aside();for(let k=0;k<400&&!$('toast').hidden;k++)step(1);
  warp('atrium',rx-5);const again=up(),heard=$('beside').textContent,ready=$('touch-controls').querySelector('[data-action=interact]').classList.contains('ready'),n0=__lumen.told.n;I.tap('interact',2);step(6);
  check('a lantern that has been rested at shows no sign again; it still works, its button still shows it, and it is still named to whoever only hears the page',new1&&gone&&!again&&/쉬기/.test(heard)&&ready&&__lumen.told.n===n0+1&&JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/settings/.test(k)))).told.includes('use:checkpoint'),{new1,gone,again,heard,ready});
  // a lantern of the night: its sign goes with the first one kindled, and what is lacking comes back for a moment when the blade is refused
  __lumen.forgetHint('use:lamp');__px.set({gems:['atrium:0']});warp('atrium',262);const cost=pics($('prompt'));
  const leap=()=>{I.hold('jump');step(14);I.tap('attack',2);step(24);I.releaseAll();step(30);};for(let k=0;k<4&&!S().lamps.length;k++)leap();const lit=S().lamps.length;
  warp('atrium',W.ROOMS.atrium.lamps[2][0]-8);const quiet=!up();
  let refusedPics='';for(let k=0;k<4&&!refusedPics;k++){I.hold('jump');step(14);I.tap('attack',2);for(let j=0;j<40;j++){step(1);if(up()&&!refusedPics)refusedPics=pics($('prompt'));}I.releaseAll();step(20);}step(90);
  check('once one lantern is lit the next shows nothing, until the blade is refused: then the shard it lacks, with a cross, for a moment',cost==='jump,blade,shard'&&lit===1&&quiet&&refusedPics==='shard-,lost'&&!up(),{cost,lit,quiet,refusedPics,after:up()});
  // a way: named until its far side was seen
  __px.set({journey:'day'});step(3);$('confirm-restart').click();step(3);warp('atrium',W.ROOMS.atrium.width-40);const named=up()&&$('prompt').textContent,to=W.ROOMS.atrium.doors.find(d=>d.side==='right').to;warp(to,60);warp('atrium',W.ROOMS.atrium.width-40);
  check('a way is named until its far side has been seen',!!named&&!up(),{named,to});
  __px.set({seals:[]});warp('depths',900);step(140);const shutFirst=up();warp('depths',600);warp('depths',900);const shutAgain=up();I.hold('right');let bump='';for(let k=0;k<300&&!bump;k++){step(1);if(up())bump=pics($('prompt'));}I.releaseAll();
  check('a shut way is signed once, and again only when it refuses',shutFirst&&!shutAgain&&bump.startsWith('tide-')&&bump.includes('lost'),{shutFirst,shutAgain,bump});
  __lumen.everySign=true;__px.set({journey:'night'});step(3);$('confirm-restart').click();}

  // ---- the lantern without a shard
  for(let k=0;k<1500&&$('hud').hidden;k++)step(1);step(300);warp('atrium',262);const dark=pics($('prompt')),out=$('touch-controls').querySelector('[data-action=interact]').querySelector('.px').dataset.icon;
  check('under a dark lantern the shard it costs is an outline, and the button of the thumb does not offer what cannot be touched',dark==='shard-'&&out==='see',{dark,out});

  // ---- the morning
  await breathe();const see=()=>{for(const r of ['garden','canopy','aqueduct','archive','depths','belfry','atrium'])for(const x of [40,300,600,900]){__px.set({warp:{room:r,x,y:254}});step(6);}};
  see();const night=$('map-button').classList.contains('fresh');__px.set({journey:'far'});step(5);$('confirm-restart').click();step(5);see();__px.set({gems:['atrium:0']});step(12);
  const ring=$('map-button').classList.contains('fresh');$('map-button').click();step(10);$('close-map').click();step(10);
  check('in the morning the map button wears a ring until the map has been opened once, and at night it does not',!night&&ring&&!$('map-button').classList.contains('fresh'),{night,ring});

  }else{
  // ---- every sign of every room of home, by day and by night, is inside the frame and names itself to whoever hears it
  const out2=[];let seen2=0;const W=await import('/world.js');
  {const j=globalThis.__signs==='rooms-night'?'night':'day';__px.set({journey:j});step(3);$('confirm-restart').click();step(3);__px.set({abilities:['dash','double','glide','stomp']});
    for(const [id,r] of Object.entries(W.ROOMS)){for(let x=14;x<r.width-20;x+=62){__px.set({warp:{room:id,x,y:254}});step(5);if($('prompt').hidden)continue;seen2++;if(!inside()&&!$('prompt').classList.contains('behind')||!$('prompt').textContent.trim())out2.push([j,id,x,$('prompt').textContent]);}await breathe();}}
  check('all signs of home are inside the frame and have words behind them',seen2>30&&!out2.length,{seen:seen2,out:out2.slice(0,6)});
  }
  return {pass:results.every(r=>r.pass),results};
})()
