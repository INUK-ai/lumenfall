// v4.8, the clean ring (docs/decisions/0038), solved in the real game with real inputs by the hands of qa-wind.js.
(async()=>{
  const W=await import('/world.js'),{makeWind,handIn}=await import('/scripts/qa-wind.js'),I=__px.input,S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[],log=[];
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),breathe=()=>new Promise(r=>setTimeout(r)),rel=()=>I.releaseAll();
  const warp=(room,x,y=254,n=30)=>{rel();__px.set({warp:{room,x,y}});step(n);},save=()=>__lumen.save,hand=()=>makeWind(handIn(step,S));
  const did=(what,f)=>{let ok=false;const from=S();try{ok=f();}catch(e){log.push(what+': '+e.message);}rel();step(10);log.push(`${what}: ${ok} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health}/${from.health}`);return ok;};
  const until=(f,max=600)=>{for(let k=0;k<max;k++){if(f(S()))return k;step(1);}return -1;};
  const heard=[],play=__lumen.audio.play,own=Object.hasOwn(__lumen.audio,'play');__lumen.audio.play=function(id,...a){heard.push(id);return play.call(this,id,...a);};
  const count=id=>heard.filter(h=>h===id).length,ALL=['dash','double','stomp'];
  const part=new URLSearchParams(location.search).get('part'),run=async(n,f)=>{if(part&&part!==n)return;await breathe();__px.set({abilities:ALL,works:['flow'],broken:['bellpit:0']});await f();};
  __px.pause(true);$('confirm-restart').click();step(2);

  // ---- the tunnel: what a plate does
  await run('1',async()=>{warp('bellpit',100);heard.length=0;
  I.hold('right');until(s=>s.x>168,90);rel();step(50);const soft=count('plate-tap');I.tap('attack',2);step(40);const cut=count('plate-tap')-soft;
  check('a step on the plate, or the blade, only makes it hum: nothing runs',soft===1&&cut===1&&S().works.rings.length===0&&count('plate-ring')===0,{soft,cut});
  heard.length=0;hand().strike(176);const up=S();check('a stomp rings it: the plate sounds and not the floor, a ring sets out, the keeper is thrown up',count('plate-ring')===1&&count('stomp')===0&&up.works.rings.length===1&&up.vy<-100,{rings:up.works.rings,vy:up.vy});
  until(s=>s.works.open[0]===1,90);const open=S().works.open[0];until(s=>s.works.open[0]===0,400);
  check('the ring holds the way out open for a while, and it falls shut again',open===1&&!S().works.free[0]&&S().works.open[0]===0,{open});
  const out=did('tunnel',()=>hand().tunnel());check('rung and walked through, it is open for good',out&&save().works.includes('bellpit:0'),save().works);
  });

  // ---- the stoneway, east
  await run('1',async()=>{
  await breathe();warp('deepdrain',1540);const hp=S().health;heard.length=0;const east=did('chimes',()=>hand().chimes());
  check('up the stones behind one\'s own sound and through the gate over the wall',east&&S().x<1140&&S().health===hp&&save().works.includes('deepdrain:0')&&heard.filter(h=>h==='stone-rise').length>=4,{east,rises:count('stone-rise'),x:S().x});
  warp('atrium',300);warp('deepdrain',1540);check('then the stones stand for good',S().works.stones.join()==='232,192,152,112'&&S().works.free[0],S().works.stones);
  await breathe();{const w=save().works.slice();__px.set({works:w.filter(x=>x!=='deepdrain:0')});warp('deepdrain',1483);hand().strike(1488);const seen=[];for(let k=0;k<330;k++){step(1);seen.push(S().works.stones.join());}
    check('missed, they sink one after another and nothing is lost',seen.includes('232,192,152,112')&&S().works.stones.every(y=>y===272)&&S().health===hp,seen.at(-1));
    // ... and from the back, over the ledges
    warp('deepdrain',1100,86);I.hold('right');I.hold('jump');until(s=>s.x>1170,120);rel();step(70);check('from its back the gate gives way, and nothing is solved by it',S().x>1160&&S().y===254&&!S().works.free[0],{x:S().x,y:S().y});__px.set({works:w});}
  });

  // ---- the stoneway, west
  await run('2',async()=>{
  await breathe();warp('deepdrain',659);heard.length=0;until(s=>s.works.beat>.2&&s.works.beat<.6,400);hand().strike(664);const met=until(s=>s.works.mute,120);
  check('the ring meets the bell\'s stroke and both are still',met>0&&count('ring-cancel')===1,{met});
  const flipped=until(s=>s.enemies[0].state==='flip',200);warp('deepdrain',659);__px.set({beat:2.4});hand().strike(664);const over=until(s=>s.enemies[0].state==='flip',160);
  check('the stoneback over the root is thrown on its back as the ring passes',over>=0,{flipped,over});
  // a flower the stroke would shut stays open when it was answered
  const stays=answered=>{warp('deepdrain',659);__px.set({beat:answered?.4:3.2,buds:[1]});step(1);hand().strike(664);until(s=>answered?s.works.beat>2.6:s.works.beat>2.6&&s.works.beat<3.1,500);return S().works.buds[0];};
  {const yes=stays(true),no=stays(false);check('answered in time the flower stays open; rung too early it is shut',yes&&!no,{yes,no});}
  await breathe();warp('deepdrain',700);const h1=S().health,west=did('answer',()=>hand().answer());
  check('the flower from above, the bell answered, the pinwheel and the leaf: the gate over the rock',west&&save().works.includes('deepdrain:1')&&S().x<290&&S().y===110&&S().health===h1,{west,x:S().x,y:S().y,health:[h1,S().health]});
  until(s=>s.grounded,60);warp('deepdrain',211,110);I.tap('jump',14);step(16);I.hold('down');I.tap('attack',2);step(3);rel();step(60);check('and down through its roof, to the bell',S().y===190&&save().broken.includes('deepdrain:0'),{y:S().y,broken:save().broken});
  const back=(()=>{for(let k=0;k<700&&S().x<320;k++){const s=S();if(s.y===254&&s.grounded){hand().run(216,2);hand().soar(216,208);}else if(s.grounded&&s.y===190){hand().run(216,1);I.tap('jump',14);step(18);I.hold('jump');step(16);I.hold('right');step(20);rel();}else if(s.grounded){I.hold('right');step(1);}else step(1);}rel();return S().x;})();
  check('the way back up out of the rock and east is open',back>=300,{back,y:S().y});
  __px.set({broken:['echoheart:bell','deepdrain:0']});await breathe();warp('deepdrain',659);heard.length=0;step(700);check('with the bell at rest nothing comes down the root',S().works.beat===-1&&count('bell-pulse')===0,S().works.beat);
  });

  // ---- the seed hollow
  await run('3',async()=>{
  await breathe();__px.set({broken:[]});warp('seedroot',740);__px.set({invulnerable:false,health:5});heard.length=0;
  hand().strike(712);until(s=>s.works.studs[0][0]>0,400);step(120);check('one ring alone lights one stud, and it goes out',count('ring-miss')===1&&count('ring-chord')===0&&S().works.open[0]===0,{miss:count('ring-miss')});
  // (the QA bot) paused, a plate does not come to rest, nor does a ring run on
  {warp('seedroot',251,134);hand().strike(256);const ring=()=>JSON.stringify(S().works.rings);I.tap('pause',2);step(3);const q=ring();step(90);const held=ring(),stopped=S().paused;$('resume').click();step(4);check('paused, the ring waits',stopped&&q!=='[]'&&q===held&&ring()!==held,{stopped,q,held,after:ring()});}
  const both=did('chord',()=>hand().chord());check('and nothing strikes one on the way between the plates',S().health===5,S().health);check('two rings that come together open the nook of the heart',both&&count('ring-chord')>=1&&save().works.includes('seedroot:0'),{both,works:save().works});
  // (Gemini) struck over and over the near plate only hums until it has come to rest: a ring at a time
  __px.set({works:['flow']});warp('seedroot',251,134);heard.length=0;let most=0;for(let i=0;i<6;i++){hand().strike(256);most=Math.max(most,S().works.rings.length);until(s=>s.grounded,60);}check('hammered, a plate gives one ring and then hums',most===1&&count('plate-ring')<=3&&count('plate-tap')>=2,{most,rings:count('plate-ring'),hums:count('plate-tap')});
  });
  if(own)__lumen.audio.play=play;else delete __lumen.audio.play;
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results,log};
})()
