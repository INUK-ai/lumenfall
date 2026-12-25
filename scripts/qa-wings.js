// v4.7, the wings and the bell (docs/decisions/0037), solved in the real game with real inputs by the hands of qa-wind.js.
(async()=>{
  const W=await import('/world.js'),{makeWind,handIn}=await import('/scripts/qa-wind.js'),I=__px.input,S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[],log=[];
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),breathe=()=>new Promise(r=>setTimeout(r)),rel=()=>I.releaseAll();
  const warp=(room,x,y=254,n=30)=>{rel();__px.set({warp:{room,x,y}});step(n);},save=()=>__lumen.save,hand=()=>makeWind(handIn(step,S));
  const did=(what,f)=>{let ok=false;const from=S();try{ok=f();}catch(e){log.push(what+': '+e.message);}rel();step(10);log.push(`${what}: ${ok} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health}/${from.health}`);return ok;};
  const until=(f,max=600)=>{for(let k=0;k<max;k++){if(f(S()))return k;step(1);}return -1;};
  const heard=[],play=__lumen.audio.play,own=Object.hasOwn(__lumen.audio,'play');__lumen.audio.play=function(id,...a){heard.push(id);return play.call(this,id,...a);};
  const count=id=>heard.filter(h=>h===id).length;
  __px.pause(true);$('confirm-restart').click();step(2);

  // ---- the belfry: into the well on legs, out of it on the wings that lie there
  await breathe();__px.set({abilities:['dash']});warp('belfry',200);
  const into=did('into the well',()=>hand().wellIn());I.hold('right');until(s=>s.abilities.includes('double'),200);rel();step(90);
  check('the wings lie in the well under the bell, and legs go in',into&&S().abilities.includes('double')&&S().x>540,{into,x:S().x,abilities:S().abilities});
  heard.length=0;step(560);check('every stroke that comes down the root is heard',count('bell-pulse')===2,{pulses:count('bell-pulse')});
  const hp=S().health;heard.length=0;const out=did('out of the well',()=>hand().wellOut());
  check('a beat of the wings over the buds is the way out',out&&S().x<536&&S().y===94&&S().health===hp&&count('bud-bloom')>=2,{out,x:S().x,y:S().y,blooms:count('bud-bloom')});
  await breathe();heard.length=0;warp('belfry',650);const first=S().works;hand().beat();hand().bloom(664,232);hand().bloom(592,192);const open=S().works.buds.slice(0,2).every(b=>b);rel();const shut=until(s=>!s.works.buds[1],400);
  check('the next stroke shuts what stands open on its root; the first bud, on a vine of its own, stays',!first.buds[0]&&open&&shut>0&&count('bud-shut')===1&&S().works.buds[0],{open,shut,n:count('bud-shut')});warp('atrium',300);warp('belfry',650);
  __px.set({teleport:[636,254]});step(5);I.tap('right',2);step(3);I.tap('jump',12);step(13);I.tap('attack',2);step(20);const q=count('bud-quiver');check('the blade only makes a bud shiver',q>=1&&!S().works.buds[0],{q});
  await breathe();warp('belfry',640);const loft=did('the loft',()=>hand().wellLoft());until(s=>s.abilities.includes('bellheart'),60);if(!S().abilities.includes('bellheart')){hand().run(776,1,2);}rel();step(60);
  check('all four in one breath of the bell: the heart of resonance',loft&&S().abilities.includes('bellheart')&&S().health===W.heartsOf(save())&&$('hearts').children.length===W.heartsOf(save()),{loft,health:S().health,hearts:W.heartsOf(save()),shown:$('hearts').children.length});

  // ---- the greenhouse
  await breathe();warp('canopy',180);const plan=did('the greenhouse',()=>hand().vine());
  check('the upper leaf first, the pinwheel, and up beside the lower one: the shutter gives way for good',plan&&save().works.includes('canopy:0')&&S().works.free[0],{plan,works:save().works});
  step(60);check('from then on every leaf stands open',S().works.full&&S().works.buds.every(b=>b),S().works.buds);
  await breathe();warp('atrium',300);warp('canopy',180);check('... and so it is when the room is entered again',S().works.free[0]&&S().works.open[0]===1&&S().works.buds.every(b=>b),S().works);
  const w=save().works.slice();__px.set({works:w.filter(x=>x!=='canopy:0')});warp('atrium',300);warp('canopy',820,102);I.hold('left');until(s=>s.x<700,200);rel();step(60);
  check('one who comes down through the roof is not held: from its back the shutter gives way, and shuts again',S().x<700&&!S().works.free[0]&&S().works.open[0]===0,{x:S().x,...S().works});
  hand().run(688,8,4);hand().bloom(688,232);rel();until(s=>s.grounded);const a=S().works.buds.slice();hand().bloom(616,192);const b=S().works.buds.slice();check('a vine has sap for one of its two',a.join()==='false,false,true,false'&&b.join()==='false,false,false,true',{a,b});__px.set({works:w});

  // ---- the shard that rings by itself, before the fight; the bell after it
  await breathe();__px.set({abilities:['dash','double','stomp','bellheart'],seals:[],broken:[]});heard.length=0;warp('bellpit',470,254,60);step(300);const alone=count('shard-lone');
  const L=W.GARDEN.bellpit.lone;__px.set({teleport:[L[0]-5,L[1]-18]});step(5);I.tap('jump',14);step(16);I.hold('down');I.tap('attack',2);step(3);rel();step(40);const calm=count('shard-calm');heard.length=0;step(400);
  check('one shard rings on by itself; a stomp beside it stills it, and it stays so',alone>=1&&calm===1&&save().broken.includes('bellpit:lone')&&count('shard-lone')===0&&count('bell-pulse')===0,{alone,calm,after:count('shard-lone'),pulse:count('bell-pulse'),broken:save().broken});
  __px.set({broken:['echoheart:bell','bellpit:lone']});await breathe();warp('belfry',650);heard.length=0;hand().bloom(664,232);hand().bloom(592,192);rel();step(900);
  check('when the bell below has been quieted nothing trembles any more and the buds stay open',S().works.buds[1]&&S().works.beat===-1&&!count('bell-pulse')&&!count('bud-shut'),{...S().works,pulse:count('bell-pulse')});

  // ---- records of before, the night
  const old=W.sanitizeSave({abilities:['dash','double','glide']}),plain=W.sanitizeSave({abilities:['dash','double']});
  check('one who was over the greenhouse before has it behind them; one with the wings alone has not',old.works.includes('canopy:0')&&!plain.works.includes('canopy:0'),{old:old.works,plain:plain.works});
  if(own)__lumen.audio.play=play;else delete __lumen.audio.play;
  await breathe();__lumen.leaveToTitle();__lumen.start('night');step(20);const night=[];for(const id of ['belfry','canopy']){__px.set({warp:{room:id,x:100,y:254}});step(4);night.push(S().works);}
  check('(v5.0) at night they are the same rooms, and what was opened by day stands open',night.every(x=>x!==null)&&night[1].free[0]===true,night.map(x=>x&&x.free));
  rel();for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results,log};
})()
