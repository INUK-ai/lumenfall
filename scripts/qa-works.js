// v4.6, wind and water (docs/decisions/0036), solved in the real game with real inputs by the hands of qa-wind.js.
(async()=>{
  const W=await import('/world.js'),{makeWind,handIn}=await import('/scripts/qa-wind.js'),I=__px.input,S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[],log=[];
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),breathe=()=>new Promise(r=>setTimeout(r));
  const warp=(room,x,y=254,n=30)=>{I.releaseAll();__px.set({warp:{room,x,y}});step(n);},rel=()=>I.releaseAll();
  const hand=()=>makeWind(handIn(step,S)),save=()=>__lumen.save;
  const did=(what,f)=>{let ok=false;const from=S();try{ok=f();}catch(e){log.push(what+': '+e.message);}rel();step(10);log.push(`${what}: ${ok} @${S().room} x${Math.round(S().x)} y${Math.round(S().y)} hp${S().health}/${from.health}`);return ok;};
  const walk=(dir,room,n=400)=>{I.hold(dir);for(let k=0;k<n&&S().room!==room;k++)step(1);rel();step(20);return S().room===room;};
  __px.pause(true);$('confirm-restart').click();step(2);

  // ---- the archive: a way in for legs, a way out for the wind
  await breathe();warp('garden',40);const came=walk('left','archive');
  const over=did('over the wall',()=>hand().archiveIn());
  I.hold('left');step(20);rel();walk('right','x',120);const stay={x:S().x,free:S().works.free[0]};
  check('without the wind there is a way in to the relic and none out',came&&over&&!stay.free&&stay.x<320,{came,over,...stay});
  I.hold('left');for(let k=0;k<200&&!S().abilities.includes('dash');k++)step(1);rel();step(90);
  const got=S().abilities.includes('dash'),out=did('archive, out',()=>hand().archiveOut());
  check('the wind that was found there opens the way out, with real inputs',got&&out&&save().works.includes('archive:0'),{got,out,works:save().works});
  await breathe();warp('garden',800);warp('archive',600);check('it stays open when the room is entered again',S().works.free[0]&&S().works.open[0]===1,S().works);

  // ---- the cellar: two and three pinwheels
  await breathe();warp('cellar',451);const east=did('cellar, east',()=>hand().cellarEast());check('the far pinwheel, then the near one: the way east opens',east&&save().works.includes('cellar:0'),save().works);
  await breathe();warp('cellar',451);const west=did('cellar, west',()=>hand().cellarWest());I.hold('left');for(let k=0;k<60;k++)step(1);rel();step(40);
  check('three pinwheels in one flight open the nook, and the dew in it is a heart more',west&&S().abilities.includes('dewheart')&&S().health===W.heartsOf(save())&&W.heartsOf(save())===6,{west,abilities:S().abilities,health:S().health});
  // from the back it only gives way
  const kept=save().works.slice(),put=w=>{__px.set({works:w});warp('garden',800);};put(kept.filter(w=>w!=='cellar:0'));warp('cellar',765);I.hold('left');for(let k=0;k<90&&S().x>640;k++)step(1);rel();step(60);
  check('from its back a shutter gives way and falls shut again: nothing is solved by it',S().x<700&&!S().works.free[0]&&S().works.open[0]===0,{x:S().x,...S().works});put(kept);

  // ---- the blade only knocks; the stomp and the leaf do not go on in the water
  await breathe();{const heard=[],own=Object.hasOwn(__lumen.audio,'play'),play=__lumen.audio.play;__lumen.audio.play=function(id,...a){heard.push(id);return play.call(this,id,...a);};
    warp('archive',96);I.hold('right');step(2);rel();I.tap('attack',2);step(20);const knocked=heard.filter(h=>h==='works-knock').length,still=S().works.vanes[0]===0;
    const w=save().works.slice();put([...w,'flow']);warp('atrium',700);step(200);const far=heard.filter(h=>h==='works-far').length;put([...w,'flow','aqueduct:0']);warp('atrium',700);heard.length=0;step(200);const after=heard.filter(h=>h==='works-far').length;
    put([...w,'flow']);__px.set({abilities:['dash','double','stomp','dewheart']});warp('aqueduct',290,250,60);const swam=S().works.swimming;I.hold('down');I.tap('attack',2);step(3);const sunk=S().stomp;rel();step(20);
    __px.set({abilities:['dash','dewheart']});put(w);if(own)__lumen.audio.play=play;else delete __lumen.audio.play;
    check('the blade knocks at a pinwheel and does not turn it',knocked===1&&still,{knocked,still});
    check('the sent-on water is heard from the beacon until its channel is crossed',far>=1&&after===0,{far,after});
    check('no stomp in the water',swam&&!sunk,{swam,sunk});}

  // ---- the reservoir
  await breathe();warp('aqueduct',150);const dry=S().works,hp0=S().health;I.hold('right');for(let k=0;k<90&&S().health===hp0;k++)step(1);rel();step(40);
  check('before the reservoir lets go the channel is a dry bed of thorns',dry.s==null&&S().health===hp0-1&&S().x<200,{works:dry,x:S().x,health:S().health});
  await breathe();warp('depths',60);const hp1=S().health;
  I.hold('right');for(let k=0;k<60&&S().x<150;k++)step(1);rel();step(10);
  const solved=did('reservoir',()=>hand().reservoir());
  check('the water up, the raft through the window, the leap and the last wheel: the water goes on',solved&&save().works.includes('flow')&&S().health===hp1,{solved,works:save().works,health:S().health});
  step(400);const after=S().works;check('then it falls and the sluice under the wall stands open',after.s>262&&after.free[0]&&after.open[0]===1,after);
  await breathe();warp('garden',800);warp('depths',60);check('and it is so when the room is entered again',S().works.flow&&S().works.s>262&&S().works.raft[0]>440&&S().works.open[0]===1,S().works);
  // the way back west is shut only while the water stands over it
  await breathe();{const w=save().works.slice();put(w.filter(x=>x!=='flow'&&x!=='depths:0'));warp('depths',300);__px.set({water:{s:152,to:152}});step(5);__px.set({teleport:[60,140]});step(30);I.hold('left');step(90);rel();const held=S().room;__px.set({water:{s:266,to:266}});step(120);const went=walk('left','cellar',200);
    check('the west door waits for the water to fall',held==='depths'&&went,{held,went,room:S().room});put(w);}

  // ---- the channel
  await breathe();warp('aqueduct',60);const wet=S().works,hp2=S().health,over2=did('channel',()=>hand().channel());
  check('with the water the raft goes ahead, the pinwheel holds the gate and the wind takes both over',wet.s>0&&over2&&S().x>500&&S().health===hp2&&save().works.includes('aqueduct:0'),{over2,x:S().x,health:S().health,works:save().works});
  const back=(()=>{I.hold('left');for(let k=0;k<900&&S().x>150;k++){if(k%40===0)I.hold('jump');if(k%40===20)I.release('jump');step(1);}rel();step(20);return S();})();
  check('the way home goes with the stream',back.room==='aqueduct'&&back.x<=160&&back.health===hp2,{x:back.x,y:back.y,health:back.health});
  await breathe();warp('aqueduct',60);const again=did('channel again',()=>hand().channel());check('crossed once it is an easy way: the gate stands open',again&&S().health===hp2,{again,x:S().x});

  // ---- the gate is kinder to one who keeps missing it, and says nothing of it
  await breathe();{const w=save().works.slice();put([]);warp('cellar',560);const h=()=>S().works.vanes[1];let first=0,last=0;
    for(let i=0;i<8;i++){__px.set({teleport:[640,254]});step(40);I.hold('right');I.tap('dash');step(14);rel();first=first||h();last=h();step(120);}
    check('a short pinwheel spins (and the toast stays silent)',first>0&&last>0&&!/바람개비/.test($('toast').textContent),{first,last});put(w);}

  // ---- records of before, the night and the far road
  const old=W.sanitizeSave({abilities:['dash','double'],works:undefined}),none=W.sanitizeSave({abilities:['dash']}),junk=W.sanitizeSave({abilities:['dash'],works:['flow','x:9',7,'cellar:0','cellar:0']});
  check('a record that already has the wings has the water; a plain one has not; junk is dropped',old.works.includes('flow')&&!none.works.includes('flow')&&junk.works.length===2,{old:old.works,none:none.works,junk:junk.works});
  await breathe();__lumen.leaveToTitle();__lumen.start('night');step(20);const night=[];for(const id of ['archive','aqueduct','depths']){__px.set({warp:{room:id,x:100,y:254}});step(4);night.push(S().works);}
  check('(v5.0) at night they are the same rooms, and what was opened by day stands open',night.every(w=>w!==null)&&night[0].free[0]===true&&night[1].flow===true&&night[2].flow===true,night.map(w=>w&&[w.free,w.flow]));
  rel();for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results,log};
})()
