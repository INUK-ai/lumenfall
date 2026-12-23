// The ways and the creatures (v3.6) where the unit tests cannot look: saves of v3.5 taken up again, the edge met with a
// dash, a wound or a thumb, and two creatures at once. The list is the QA bot's. Opened with ?test=1.
(async()=>{
  const W=await import('/world.js');
  const state=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[];
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence});
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});step(30);};
  const KEY={day:'lumenfall.qa.v1',night:'lumenfall.qa.night.v1'},STORY='lumenfall.qa.story.v1';
  __px.pause(true);$('confirm-restart').click();step(2);
  // where v3.5 could have left a keeper: each room's first step, its resting light, and the banks beside its doors
  const OLD={atrium:[390,378,40,900],garden:[880,812,40,900],archive:[730,664,730],aqueduct:[52,564,1050],belfry:[52,108,60],canopy:[52,104,52],depths:[52,112,60]};
  const moved=[];let rev=1e6;                                          // (newer than what the page has in hand, so that it is read)
  for(const mode of ['day','night'])for(const [room,xs] of Object.entries(OLD))for(const x of xs){
    __lumen.leaveToTitle();
    const old=mode==='day'?{room,checkpoint:[x,254],abilities:['dash','double'],seals:['leaf'],gems:['garden:0'],visited:['atrium','garden',room],ended:false,seconds:200,rev:rev+=100}
      :{mode:'night',room,checkpoint:[x,254],gems:['garden:0','garden:1'],lamps:['atrium:0'],visited:['atrium','garden',room],ended:false,seconds:200,rev:rev+=100};
    localStorage.setItem(KEY[mode],JSON.stringify(old));__lumen.start(mode);step(70);
    const s=state(),hole=W.pitsOf(W.GARDEN[room]).some(p=>x+10>p.x&&x<p.x+p.w),at=hole?W.GARDEN[room].spawn[0]:x;   // (a floor that is a hole now: the room's first step instead)
    if(s.room!==room||Math.abs(s.x-at)>1||s.y!==254||s.health!==5)moved.push({mode,room,x,now:[s.room,s.x,s.y,s.health]});
  }
  check('a v3.5 record is taken up where it was left, by day and by night, and nothing carries the keeper off',!moved.length,moved);
  __px.input.tap('map');step(3);
  const unknown=[...document.querySelectorAll('.atlas-room.unknown')].filter(e=>e.classList.contains('path')).length;
  check('the map of an old record has the three ways under the garden as yet unknown',document.querySelectorAll('.atlas-room.path').length===3&&unknown===3,{unknown});
  __px.input.tap('map');step(3);
  __lumen.leaveToTitle();
  localStorage.setItem(KEY.day,JSON.stringify({room:'atrium',checkpoint:[390,254],abilities:['dash','double'],seals:['leaf','tide'],gems:[],visited:['atrium'],ended:true,seconds:300,rev:rev+=100}));
  const story=localStorage.getItem(STORY);__lumen.start('day');step(20);
  check('a finished v3.5 journey is still finished',__lumen.save.ended&&__lumen.save.seals.length===2&&(!story||localStorage.getItem(STORY)===story),{ended:__lumen.save.ended,seals:__lumen.save.seals});
  $('confirm-restart').click();step(2);
  // the edge
  __px.set({abilities:['dash']});warp('garden',70);__px.input.hold('left');step(4);__px.input.tap('dash',2);for(let k=0;k<60&&state().room==='garden';k++)step(1);__px.input.releaseAll();step(60);
  check('a dash over the edge goes through and stays there',state().room==='archive'&&state().x>700,{room:state().room,x:state().x});
  warp('garden',30);__px.set({invulnerable:true});__px.input.hold('left');step(40);const thrown=state();__px.set({invulnerable:false});for(let k=0;k<20&&state().room==='garden';k++)step(1);step(20);const after=state().room;__px.input.releaseAll();step(30);
  check('one just struck is not thrown out of the room; the key still held then leads on, once',thrown.room==='garden'&&after==='archive'&&state().room==='archive',{thrown:thrown.room,after,room:state().room});
  warp('aqueduct',300);__px.input.hold('right');for(let k=0;k<120&&state().health===5;k++)step(1);step(90);const bank=state();__px.input.releaseAll();
  check('a key held against the thorns costs hearts but never crosses them',bank.room==='aqueduct'&&bank.x<344,{room:bank.room,x:bank.x,health:bank.health});
  warp('depths',500);let k=0;__px.input.hold('right');while(state().health===5&&k++<200)step(1);const h1=k;while(state().health===4&&k++<600)step(1);__px.input.releaseAll();
  check('set back from the thorns, a held key does not walk in again at once',k-h1>=54,{ticks:k-h1});
  // out of the ground with every key held: onto the bank, not straight back down; and no seal through its ledge (the map bot)
  const back=[];for(const [low,x,y,up] of [['cellar',640,54,'archive'],['culvert',840,54,'aqueduct'],['bellroot',224,54,'belfry']]){
    warp(low,x,y);__px.input.hold('jump');__px.input.hold('right');for(let i=0;i<90&&state().room===low;i++)step(1);step(55);const a=state();__px.input.releaseAll();step(40);const b=state();
    if(a.room!==up||b.room!==up||!b.grounded)back.push({low,room:a.room,then:b.room,x:b.x,y:b.y});}
  check('leaping out of a way with the keys still held ends on the bank above',!back.length,back);
  __px.set({abilities:['dash'],seals:[]});__px.input.releaseAll();__px.set({warp:{room:'depths',x:809,y:169}});step(1);__px.input.tap('interact',2);step(3);const reach=state().seals;warp('depths',831,142);__px.input.tap('interact',2);step(3);
  check('a seal is taken standing on its ledge, not from under it',!reach.length&&state().seals.includes('tide'),{under:reach,on:state().seals});
  // each in its own time, in the room itself
  warp('garden',590);__px.set({health:5});let told=true;for(let i=0;i<900&&state().health===5;i++){step(1);const e=state().enemies.find(e=>e.x>500);if(state().health<5)told=e.state==='lunge'||e.state==='rest';}
  check('a creature only hurts in its leap, never by being touched',told&&state().health===4,{told,health:state().health});
  warp('depths',780);let both=0,struck=0,seen=new Set();for(let k=0;k<1500;k++){__px.set({health:5});step(1);const act=state().enemies.filter(e=>e.state==='windup'||e.state==='lunge');if(act.length>1)both++;if(act.length){struck++;for(const e of act)seen.add(!!e.fly);}if(state().room!=='depths')break;}
  check('beetle and moth both go for the keeper, each in its own time: neither waits for the other',both>0&&struck>50&&seen.size===2,{both,struck,kinds:seen.size});
  // the thumb
  const press=(a,type,id)=>document.querySelector(`[data-action=${a}]`).dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true}));
  $('confirm-restart').click();step(2);warp('garden',90);press('left','pointerdown',11);step(8);press('jump','pointerdown',12);step(10);press('jump','pointerup',12);
  for(let k=0;k<90&&state().room==='garden';k++)step(1);step(40);const on=state();press('left','pointercancel',11);step(20);const x=state().x;step(20);
  check('a thumb held on the arrow walks on into the next room, a jump on the way, and nothing stays pressed when the finger is taken away',on.room==='archive'&&on.x<745&&state().x===x&&state().room==='archive',{room:on.room,x:on.x,rest:state().x});
  __px.input.releaseAll();$('confirm-restart').click();step(2);
  return {pass:results.every(r=>r.pass),results};
})()
