// v3.7, the deep (docs/decisions/0025), played with real inputs: the stomp, what it breaks and what that leaves in the
// record, the stoneback, the seed pod, the shards that hold the seal, the sixth heart, the thumb, and a night without it.
(async()=>{
  const W=await import('/world.js'),state=()=>__px.state(),step=n=>__px.step(n),I=__px.input,$=id=>document.getElementById(id),results=[],part=new URLSearchParams(location.search).get('part'),breathe=()=>new Promise(r=>setTimeout(r));
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence});
  const ALL=['dash','double','stomp'],warp=(room,x,y=254,n=30)=>{I.releaseAll();__px.set({warp:{room,x,y}});step(n);};
  const until=(f,max=300)=>{for(let k=0;k<max;k++){if(f(state()))return k;step(1);}return -1;};
  const dive=(up=16)=>{I.tap('jump',Math.max(2,up-2));step(up);I.hold('down');I.tap('attack',2);step(2);const s=state().stomp;I.releaseAll();until(s=>s.grounded||s.room!==state().room,120);return s;};
  __px.pause(true);$('confirm-restart').click();step(2);
  const first=async()=>{
  // ---- before it is found
  await breathe();__px.set({abilities:['dash','double']});warp('depths',763);
  check('a cracked slab is floor to one who has no stomp',state().grounded&&state().y===254&&state().slabs.length===1,{y:state().y,slabs:state().slabs});
  const none=dive();step(20);check('down and a cut without the ability is a plain cut: nothing breaks',!none&&state().room==='depths'&&state().slabs.length===1,{none,room:state().room});
  check('(v5.3) the thumb can go down through a ledge from the start, and nothing there tells of the stomp',!$('touch-stomp').hidden&&$('touch-stomp').getAttribute('aria-label')==='내려가기',$('touch-stomp').outerHTML.slice(0,200));
  // ---- found on the terrace
  await breathe();__px.set({abilities:['dash','double']});warp('bellpit',395);I.tap('jump',26);step(60);check('the terrace is over a plain jump',state().y===254,state().y);
  await breathe();warp('bellpit',150,166);I.hold('right');until(s=>s.abilities.includes('stomp'),80);I.releaseAll();
  check('the stomp is found on the terrace, by walking onto it',state().abilities.includes('stomp')&&$('touch-stomp').getAttribute('aria-label').startsWith('내려찍기'),state().abilities);
  I.releaseAll();warp('bellpit',91,166);const y0=state().y;dive();step(40);
  check('the slab breaks under a stomp and lets the keeper down into the tunnel',state().slabs.length===0&&state().y===254&&__lumen.save.broken.includes('bellpit:0'),{y0,y:state().y,broken:__lumen.save.broken});
  await breathe();warp('bellpit',395);check('what is broken stays broken when the room is entered again',state().slabs.length===0,state().slabs);
  I.hold('right');I.releaseAll();warp('bellpit',120);I.hold('left');step(60);const shutIn=state().x;I.releaseAll();const {makeWind,handIn}=await import('/scripts/qa-wind.js');try{makeWind(handIn(n=>step(n),state)).tunnel();}catch{}I.hold('left');until(s=>s.room==='deepdrain',90);I.releaseAll();check('the tunnel is shut until its plate is rung, then it leads west into the stoneway',shutIn>=56&&state().room==='deepdrain'&&__lumen.save.works.includes('bellpit:0'),{shutIn,room:state().room,works:__lumen.save.works});
  await breathe();warp('bellpit',30,166);I.hold('left');step(60);I.releaseAll();check('on the terrace the rock stands in the way west',state().room==='bellpit'&&state().x>=24,{room:state().room,x:state().x});
  // ---- the three slabs over the deep, and from below
  const falls=[];for(const [from,x,to] of [['depths',763,'echoheart'],['cellar',239,'seedroot'],['culvert',607,'deepdrain']]){await breathe();warp(from,x);dive();until(s=>s.room===to,160);step(70);falls.push([from,state().room,state().health,state().grounded]);if(state().room!==to||state().health!==5||!state().grounded)falls.bad=1;}
  check('each slab over the deep, broken, lets the keeper down unhurt',!falls.bad,falls);
  __px.set({broken:[]});const ups=[];for(const [from,x,y,to] of [['echoheart',183,70,'depths'],['seedroot',247,70,'cellar'],['deepdrain',823,62,'culvert'],['bellpit',699,54,'bellroot']]){await breathe();warp(from,x,y);I.tap('jump',14);step(17);I.tap('jump',20);until(s=>s.room===to,90);step(60);until(s=>s.grounded,60);ups.push([from,state().room,state().slabs.length,state().grounded]);if(state().room!==to||state().slabs.length||!state().grounded)ups.bad=1;}
  check('climbing out from under a slab opens it for good',!ups.bad&&['depths:0','cellar:0','culvert:0'].every(b=>__lumen.save.broken.includes(b)),ups);
  };
  const second=async()=>{
  await breathe();__px.set({abilities:ALL});
  // ---- the stomp itself
  await breathe();warp('atrium',300);__px.set({health:5});I.tap('jump',18);step(18);const top=state().y;I.hold('right');I.hold('down');I.tap('attack',2);step(2);const x1=state().x;step(6);const mid=state();until(s=>s.grounded,60);I.release('down');const x2=state().x;step(5);const lag=state().x-x2;I.releaseAll();
  check('it hangs a breath, falls straight and fast, and lands with weight',mid.stomp===2&&Math.abs(x2-x1)<2&&lag<4,{top,x1,x2,lag,vy:mid.vy});
  I.tap('jump',18);step(18);I.hold('down');I.tap('attack',2);step(4);I.tap('dash',2);step(3);const d=state().dash;I.releaseAll();until(s=>s.grounded,60);check('no dash out of it',!(d>0),d);
  // ---- stoneback
  const shell=()=>state().enemies[0];
  const cutAt=side=>{                                                  // stand 22 px off its front (1) or its back (-1), turned to it, and cut once
    warp('deepdrain',835);__px.set({invulnerable:true});step(20);const e=shell(),to=e.face*side;__px.set({teleport:[Math.round(e.x)-5+to*22,254]});I.tap(to>0?'left':'right',2);step(3);
    const at=shell(),hp=at.hp;I.tap('attack',2);step(16);return {lost:hp-shell().hp,face:at.face,side:to};};
  {const front=cutAt(1),back=cutAt(-1);check('a stoneback turns the cut from in front and takes it from behind',front.lost===0&&back.lost===1,{front,back});}
  await breathe();warp('deepdrain',835);__px.set({invulnerable:true});{const e=shell();__px.set({teleport:[Math.round(e.x)-5,190]});I.hold('down');I.tap('attack',2);until(()=>shell().state==='flip',50);I.releaseAll();const hp=shell().hp;let lo=999;for(let k=0;k<40;k++){step(1);lo=Math.min(lo,state().y);}
   check('come down on, it goes over on its back and the keeper bounces as high as a plain jump',shell().state==='flip'&&hp===2&&254-lo>38&&254-lo<66,{hp,rise:254-lo,state:shell().state});
   until(s=>s.grounded,60);const s=shell();__px.set({teleport:[Math.round(s.x)-5-18,254]});I.tap('right',2);step(2);I.tap('attack',2);step(16);check('on its back it is soft from every side',shell().hp<2,shell());}
  // the bounce gives back neither the wings nor the wind
  await breathe();warp('deepdrain',835);__px.set({invulnerable:true});{const e=shell();__px.set({teleport:[Math.round(e.x)-5,254]});step(2);I.tap('jump',10);step(14);I.tap('jump',10);step(14);const ax=Math.round(shell().x)-5;__px.set({teleport:[ax,190]});I.hold('down');I.tap('attack',2);until(()=>shell().state==='flip',60);I.releaseAll();step(14);const v=state().vy;I.tap('jump',10);step(2);check('after the bounce the air jump is still spent',state().vy>v-60,{v,after:state().vy});}
  // (the balance bot) struck so low that the floor is reached in the same tick, and with a jump key let go on the way
  await breathe();warp('deepdrain',835);__px.set({invulnerable:true});{const e=shell();__px.set({teleport:[Math.round(e.x)-5,254]});step(2);I.tap('jump',10);step(14);I.tap('jump',10);step(14);const ax=Math.round(shell().x)-5;__px.set({teleport:[ax,248]});I.hold('down');I.tap('attack',2);until(()=>shell().state==='flip',60);I.releaseAll();step(10);const v=state().vy;I.tap('jump',10);step(2);check('a stomp from just over its back gives back nothing either',shell().state==='flip'&&v<0&&state().vy>v-60,{v,after:state().vy,state:shell().state});}
  await breathe();warp('deepdrain',835);__px.set({invulnerable:true});{const e=shell();__px.set({teleport:[Math.round(e.x)-5,254]});step(2);I.hold('jump');step(7);__px.set({teleport:[Math.round(shell().x)-5,state().y]});I.hold('down');I.tap('attack',2);until(()=>state().stomp>0,8);I.release('jump');until(()=>shell().state==='flip',50);I.releaseAll();const y0=state().y;let lo=999;for(let k=0;k<40;k++){step(1);lo=Math.min(lo,state().y);}check('a jump key let go does not cut the bounce short',shell().hp<3&&y0-lo>36,{y0,lo,state:shell().state});}
  // ---- the pod
  const pod=()=>state().enemies[0];
  await breathe();warp('seedroot',560);__px.set({health:5});const told=[];for(let k=0;k<400&&state().health===5;k++){const s=pod().state;if(told[told.length-1]!==s)told.push(s);step(1);}
  check('a seed pod sees, swells, and its seed costs a heart to one who stands still',state().health===4&&told.includes('notice')&&told.includes('windup'),{told,health:state().health});
  await breathe();warp('seedroot',560);__px.set({health:5});let shots=0,hurt=0,to=560,was='',before=0;for(let k=0;k<700;k++){const st=pod().state,x=state().x;if(st==='windup'&&was!=='windup')to=x>578?556:600;was=st;if(x<to-3){I.release('left');I.hold('right');}else if(x>to+3){I.release('right');I.hold('left');}else I.releaseAll();step(1);const n=state().seeds.length;if(n>before)shots++;before=n;if(state().health<5){hurt++;__px.set({health:5});}}I.releaseAll();
  check('one who steps aside when it swells is not struck',shots>=3&&hurt===0,{shots,hurt});
  await breathe();warp('seedroot',560);I.tap('right',2);step(3);let cut=false;for(let k=0;k<500&&pod().hp>0;k++){const q=state().seeds.find(q=>!q.back);if(q&&Math.abs(q.x-state().x-5)<30&&Math.abs(q.y-state().y-9)<40&&state().attack<=0){I.tap('attack',2);cut=true;}step(1);}
  check('a seed that is cut flies home and ends the pod',cut&&pod().hp<=0,{cut,hp:pod().hp,health:state().health});
  };
  const third=async()=>{
  // ---- the seal
  await breathe();__px.set({abilities:ALL,seals:[],broken:[]});warp('echoheart',499);I.tap('interact',2);step(4);const early=state().seals.length;
  __px.set({broken:['echoheart:bell']});warp('echoheart',470);I.hold('right');until(s=>s.seals.includes('tide'),60);I.releaseAll();
  check('the seal is held until the bell is quiet (scripts/qa-bell.js plays that), and then it is taken',early===0&&state().seals.includes('tide'),{early,seals:state().seals});
  await breathe();warp('echoheart',555);I.tap('interact',2);step(60);check('the light beside the seal leads home',state().room==='atrium',state().room);
  // ---- the heart
  await breathe();warp('seedroot',75,182);dive();step(40);__px.set({teleport:[71,254]});step(6);check('the vault of the seed hollow holds a sixth heart',state().hearts===6&&state().health===6&&document.querySelectorAll('#hearts .heart').length===6,{hearts:state().hearts,health:state().health});
  await breathe();warp('atrium',373);__px.set({health:2});I.tap('interact',2);step(4);check('rest fills all six',state().health===6,state().health);
  // ---- the record, the map, the thumb
  const kept=JSON.stringify([__lumen.save.broken,__lumen.save.abilities]);__lumen.leaveToTitle();__lumen.start('day');step(10);check('the record keeps what was broken and found',JSON.stringify([__lumen.save.broken,__lumen.save.abilities])===kept&&state().hearts===6,kept);

  await breathe();warp('atrium',300);I.tap('jump',16);step(16);$('touch-stomp').dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,pointerType:'touch',bubbles:true,cancelable:true}));step(3);check('the thumb has one button for it',state().stomp>0,state().stomp);until(s=>s.grounded,60);I.releaseAll();
  await breathe();warp('echoheart',299,134);const stood=state();$('touch-stomp').dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,pointerType:'touch',bubbles:true,cancelable:true}));step(30);check('on a ledge the same button lets the keeper down (Codex)',stood.grounded&&stood.y===134&&state().y>200&&!state().stomp,{from:stood.y,to:state().y});I.releaseAll();
  // ---- the relic waits for the wings (the map bot: two dashes and a jump reach the terrace)
  await breathe();__px.set({abilities:['dash']});warp('bellpit',179,166);I.tap('interact');step(6);check('the stomp cannot be taken without the wings',!__lumen.save.abilities.includes('stomp')&&/하늘을 디뎌/.test($('toast').textContent),{abilities:__lumen.save.abilities,toast:$('toast').textContent});
  // ---- a save that took the tide seal before v3.7 (the design, QA and map bots)
  await breathe();localStorage.setItem('lumenfall.qa.one.v1',JSON.stringify({mode:'day',room:'depths',checkpoint:[108,254],abilities:['dash','double','stomp'],seals:['leaf','tide'],broken:[],gems:[],visited:['atrium','depths'],ended:true,seconds:300,rev:(__lumen.save.rev||0)+50}));__lumen.leaveToTitle();__lumen.start('day');step(10);
  warp('echoheart',795);step(60);const before=JSON.stringify(__lumen.save.broken||[]),hintWas=$('hint').hidden||!/파편/.test($('hint').textContent);dive();step(20);check('to one who already holds the seal the bell is at rest: no call, no fight',!state().toll&&__lumen.save.seals.includes('tide')&&JSON.stringify(__lumen.save.broken||[])===before&&hintWas,{seals:__lumen.save.seals,before,now:__lumen.save.broken,hint:$('hint').textContent});
  warp('depths',831,142);I.tap('interact');step(4);check('... and the stone in the cistern does not say it sank',!/가라앉/.test($('toast').textContent),$('toast').textContent);
  // ---- the long night is as it was
  __lumen.leaveToTitle();__lumen.start('night');step(20);__px.set({glooms:[{x:60,y:40,state:'stun',timer:90}]});warp('depths',763);__px.set({invulnerable:true,glooms:[{x:60,y:40,state:'stun',timer:90}]});step(60);const over=[state().room,state().y];
  I.tap('jump',16);step(16);I.hold('down');I.tap('attack',2);step(3);const nightStomp=state().stomp;I.releaseAll();step(60);const after=[state().room,state().y];__px.set({invulnerable:false});
  check('(v5.0) at night roots lie over the way to the deep: they hold the keeper and are not broken by the stomp; what was learned stays',over.join()==='depths,254'&&after.join()==='depths,254'&&!!nightStomp&&state().slabs.length===0&&state().hearts===5,{over,after,nightStomp,slabs:state().slabs,hearts:state().hearts});
  __lumen.leaveToTitle();for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  };
  for(const [k,f] of [['1',first],['2',second],['3',third]])if(!part||part===k)await f();
  I.releaseAll();$('confirm-restart').click();
  return {pass:results.every(r=>r.pass),results};
})()
