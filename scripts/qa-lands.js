// The three questions beside the way of the far gardens (v5.9, docs/decisions/0052), answered in the actual app at
// ?test=1 with real inputs. Warps only set the keeper down in the room.
(async()=>{
  const W=await import('/world.js'),I=__px.input,S=()=>__px.state(),F=()=>S().far,save=()=>__lumen.save,$=id=>document.getElementById(id),results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});},breathe=()=>new Promise(r=>setTimeout(r,0));
  const step=(n=1)=>__px.step(n),rel=()=>I.releaseAll(),warp=(room,x,feet=272)=>{rel();__px.set({warp:{room,x:x-5,y:feet-18}});step(60);__px.set({ember:100});};
  const until=(f,n)=>{for(let k=0;k<n;k++){if(f())return true;step();}return f();},x=()=>S().x+5,feet=()=>S().y+18;
  const to=(tx,n=300,tol=3)=>{const ok=until(()=>{const d=tx-x();I.release(d>0?'left':'right');if(Math.abs(d)<=tol)return true;I.hold(d>0?'right':'left');return false;},n);rel();return ok;};
  const phase=p=>until(()=>Math.abs(F().clock%W.EMBER.gustCycle-p)<.02,400);
  const fresh=(seen=true)=>{rel();__lumen.forgetStory();__lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true},truth:true,choice:'answer',seen:['far','salt','snow','mint']});__lumen.start('far');step(3);$('confirm-restart').click();step(5);__px.set({abilities:['dash','double','stomp','glide']});};
  __px.pause(true);fresh();

  // ---- a hand does not go through a floor (Gemini: 34 units under it is within the reach of a hand)
  for(const id of ['salt','snow']){const g=W.FAR[id].gift;let near=1e9,took=false;
    for(let ox=-24;ox<=24;ox+=24){rel();__px.set({teleport:[g.x-5+ox,g.y+17],ember:100,health:5});for(let k=0;k<20;k++){near=Math.min(near,Math.hypot(x()-g.x,feet()-g.y));I.release('interact');step();I.hold('interact');step();I.release('interact');took=took||F().bearing!==null;}
      if(id==='snow'){warp('snow',g.x+ox);I.hold('jump');step(18);I.release('jump');step(3);I.hold('jump');for(let k=0;k<15;k++){near=Math.min(near,Math.hypot(x()-g.x,feet()-g.y));I.release('interact');step();I.hold('interact');step();I.release('interact');took=took||F().bearing!==null;}}}
    if(id==='salt')warp('salt',1180);check(id+': from under the floor it is not to be had',near<38&&!took&&!save().gifts.includes(id),{near:Math.round(near),took});}

  // ---- salt: off the ledge behind the wall, up, and with the gust
  const ride=()=>{warp('salt',756,192);phase(2.7);until(()=>F().gust===2,40);I.hold('right');I.hold('jump');step(18);I.release('jump');step(3);I.hold('jump');step(16);I.release('jump');step(2);I.hold('jump');until(()=>S().works.free[0]||feet()>200,150);rel();until(()=>S().grounded,60);};
  warp('salt',720);const asked=S().works.open[0]===0&&!S().works.free[0];
  I.hold('jump');step(18);I.release('jump');step(3);I.hold('jump');I.hold('right');step(18);rel();until(()=>S().grounded,90);
  check('salt: the ledge behind the wall is come to from the ground by the wings',asked&&feet()===192,{feet:feet(),x:x()});
  ride();const inside={x:x(),feet:feet(),ember:F().ember,health:S().health};
  check('salt: up from the ledge into the gust, it opens and carries the keeper in, with fire to spare',S().works.free[0]&&inside.feet===136&&inside.ember>40&&inside.health===5,inside);
  const e0=F().ember;phase(3.2);step(60);check('salt: in the nook the wind neither pushes nor takes',F().ember===e0&&feet()===136,{e0,e:F().ember});
  to(W.FAR.salt.gift.x);step(4);
  check('salt: what lies there is taken in hand, and is not yet the finder\'s',F().bearing==='salt'&&save().gifts.length===0,{b:F().bearing,g:save().gifts});
  __px.set({ember:1});phase(2.95);to(1030,200);step(150);
  check('salt: the fire goes out on the way: it lies where it lay, and the shutter stays open',F().outs>0&&F().bearing===null&&save().gifts.length===0&&save().works.includes('salt:0'),{b:F().bearing,outs:F().outs,g:save().gifts});
  await breathe();warp('salt',1090,136);step(10);to(W.FAR.salt.gift.x);step(4);const again=F().bearing;warp('salt',1688);
  check('(a warp drops it too: only a way on foot brings it)',again==='salt'&&F().bearing===null,{again});
  warp('salt',1090,136);step(10);to(W.FAR.salt.gift.x);step(4);phase(.05);to(1006,120);until(()=>S().grounded,120);   // (out over the thorns under the nook, down on the ground this side of them)
  to(968,60);
  for(const stop of [1208,1436,1680]){phase(.05);const f0=F().outs;for(let k=0;k<200&&x()<stop-4&&!save().gifts.length&&F().outs===f0;k++){I.hold('right');const s=S(),hx=x();if(s.grounded&&!W.FAR.salt.platforms.some(p=>p.y===272&&hx+11>=p.x&&hx+11<p.x+p.w)){I.tap('jump',26);step(16);I.tap('dash',2);}step();}rel();until(()=>S().grounded,40);}
  step(10);
  check('salt: brought to a fire that burns it is the finder\'s, and written down',save().gifts.includes('salt')&&F().bearing===null&&JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).gifts.includes('salt'),{g:save().gifts,x:x(),outs:F().outs});

  // ---- snow: the stone is struck, not stood on
  await breathe();const strike=()=>{I.hold('jump');step(14);I.release('jump');I.hold('down');I.hold('attack');until(()=>S().stomp||false,6);rel();};
  warp('snow',700);to(720,60,2);until(()=>S().grounded,30);strike();I.hold('left');until(()=>S().works.stones[0]<272,70);const up=S().works.stones[0]<272,cold=F().cold[3];
  check('snow: struck, the warm stone gives its warmth to the ground: it lies cold, and a step rises',up&&cold,{up,cold,stones:S().works.stones,ember:F().ember});
  until(()=>{const d=688-x();I.release(d>0?'left':'right');if(Math.abs(d)>3)I.hold(d>0?'right':'left');else rel();return S().grounded&&S().works.stones[0]<=232;},60);rel();const onStep=feet();
  I.hold('jump');step(16);I.release('jump');step(3);I.hold('jump');I.hold('right');until(()=>S().works.free[0]||S().grounded&&feet()>200,90);rel();until(()=>S().grounded,60);
  check('snow: from the step, by the wings, in at the shutter while it stands open',onStep===232&&S().works.free[0]&&feet()===160&&F().ember>10,{onStep,feet:feet(),ember:F().ember,open:S().works.open});
  to(W.FAR.snow.gift.x);step(4);const held=F().bearing;check('snow: the jar is taken in hand',held==='snow',{held});
  {const fl=W.FAR.snow.platforms.filter(p=>p.y===272).sort((a,b)=>a.x-b.x),i=fl.length-2;__px.set({health:5,teleport:[755,254]});step(30);const on=F().bearing;__px.set({teleport:[(fl[i].x+fl[i].w+fl[i+1].x)/2-5,220]});until(()=>S().health<5,90);step(90);check('snow: a fall into the thorns leaves it where it lay, and is no way to a fire',on==='snow'&&S().health<5&&F().bearing===null&&!save().gifts.includes('snow'),{h:S().health,b:F().bearing,g:save().gifts});}
  warp('snow',720);until(()=>F().cold[3],200);step(30);I.hold('jump');step(14);I.release('jump');I.hold('down');I.hold('attack');step(8);rel();step(60);
  check('snow: a stone that lies cold has nothing to give',S().works.stones[0]===272,S().works.stones);

  // ---- mint: the moth is brought, not cut
  await breathe();warp('mint',690);{const x0=x();I.hold('right');step(60);rel();check('mint: a curtain that hangs shuts the low way too: the flower lies past what the hill asks first',x()<728&&x()>x0,{x:x()});}
  __px.set({cut:[0,1,2,3,4,5].map(i=>'mint:'+i),freedAt:[1,2,3,4,5].map(i=>'mint:'+i)});warp('atrium',480);warp('mint',690);const lure=()=>S().enemies.find(e=>e.lure);const sat=lure()&&lure().gloom;
  to(672,60);until(()=>lure().gloom!=='sit',30);const woke=lure().gloom;until(()=>S().grounded,30);
  // on when it is near, over the thorns with it at the shoulder (a wide pit: the wings, and the wind if need be)
  const hearts=S().health,o0=F().outs,t0=F().clock;let least=100;
  for(let k=0;k<900&&!save().works.includes('mint:bloom')&&F().outs===o0;k++){
    const s=S(),m=lure(),left=x()-(m?m.x:0);least=Math.min(least,F().ember);
    if(s.grounded){if(left>34||x()>=884)I.release('right');else I.hold('right');
      if(x()>682&&x()<700){I.hold('right');I.hold('jump');step(18);I.release('jump');step(3);I.hold('jump');step(16);I.release('jump');}}
    else I.hold('right');
    step();}
  rel();const took=+(F().clock-t0).toFixed(1);
  check('mint: the moth of the low ground wakes, comes along with the fire, and leaves it for the flower',sat==='sit'&&woke!=='sit'&&save().works.includes('mint:bloom'),{sat,woke,x:x(),ember:F().ember,hearts:[hearts,S().health],least,took,m:lure()&&[lure().gloom,lure().x]});
  step(70);to(W.FAR.mint.gift.x,200);step(6);
  check('mint: what the flower kept lies open to the hand',F().bearing==='mint',{b:F().bearing});

  // the last light lit with the find in hand: both are in the same writing (the map bot: six ticks between them, and it was lost)
  {await breathe();for(const id of ['salt','snow']){const [lx,ly]=W.FAR[id].lighthouse;warp(id,lx+10,ly);I.tap('interact');step(30);}warp('mint',890);to(W.FAR.mint.gift.x);step(4);I.tap('interact',1);step(4);const [lx,ly]=W.FAR.mint.lighthouse,before=F().bearing;__px.set({teleport:[lx-10,ly-18],ember:100});step(1);I.hold('interact');until(()=>F().lit.includes('mint'),10);rel();const kept=JSON.parse(localStorage.getItem('lumenfall.qa.one.v1'));
    check('mint: the last light and the find brought to it are written down at once',before==='mint'&&kept.way===1&&kept.gifts.includes('mint'),{before,way:kept.way,gifts:kept.gifts});}

  // ---- once the lighthouse burns it can all still be done, and costs no fire
  await breathe();fresh();{const [lx,ly]=W.FAR.salt.lighthouse;warp('salt',lx+10,ly);I.tap('interact');step(30);const lit=F().lit.includes('salt');ride();to(W.FAR.salt.gift.x);step(6);
    check('salt, awake: the wind still blows, takes no fire, and the find is at once the finder\'s',lit&&F().ember===100&&save().gifts.includes('salt'),{lit,e:F().ember,g:save().gifts,x:x(),feet:feet()});}
  {const [lx,ly]=W.FAR.mint.lighthouse;warp('mint',lx-10,ly);I.tap('interact');step(30);const lit=F().lit.includes('mint');warp('mint',640);const m=lure();check('mint, awake: its moth still sits there',lit&&m&&(m.gloom==='sit'||m.gloom==='orbit'),{lit,m:m&&m.gloom});}
  rel();for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
