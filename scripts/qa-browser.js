// Run in the actual app at ?test=1. Debug warps isolate scenarios; every action
// inside each scenario goes through the same input and fixed-step game loop.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const state=()=>__px.state();
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  __px.pause(true);
  document.getElementById('confirm-restart').click();
  __px.set({abilities:[]});warp('atrium',300);__px.input.hold('right');__px.step(30);__px.input.releaseAll();
  check('walk follows collision floor',state().x>350&&state().y===254,{x:state().x,y:state().y});
  __px.input.tap('map');__px.step(1);const old=state().x;__px.input.hold('right');__px.step(30);
  check('map pauses simulation',state().mapOpen&&state().x===old,{x:state().x});
  __px.input.releaseAll();tap('map');
  warp('atrium',40);__px.step(30);__px.input.hold('left');for(let k=0;k<120&&state().room==='atrium';k++)__px.step(1);__px.step(2);__px.input.releaseAll();__px.step(60);
  check('walking off the side of a room enters the next one, with no key to press',state().room==='garden'&&state().x>800&&state().y===254,{room:state().room,x:state().x,y:state().y});
  warp('archive',760);__px.step(30);__px.input.hold('right');for(let k=0;k<120&&state().room==='archive';k++)__px.step(1);
  // still holding the key: the next room is walked through, not bounced out of
  __px.step(40);const on=state();__px.input.releaseAll();
  check('a key held across the edge carries on into the next room',on.room==='garden'&&on.x>40&&on.x<200,{room:on.room,x:on.x});
  __px.input.hold('left');for(let k=0;k<200&&state().room==='garden';k++)__px.step(1);__px.input.releaseAll();__px.step(30);
  check('and turning round goes straight back',state().room==='archive',state().room);
  warp('archive',60);__px.step(30);__px.input.hold('left');__px.step(60);__px.input.releaseAll();
  check('the side that leads nowhere is a wall',state().room==='archive'&&state().x>=16,{room:state().room,x:state().x});
  // the holes: a way down costs nothing and lands on ground; thorns cost a heart and set the keeper back on the bank
  __px.set({abilities:[],seals:[]});warp('garden',463,250);__px.step(1);let hp=state().health;for(let k=0;k<200&&state().room==='garden';k++)__px.step(1);
  const falling=JSON.parse(localStorage.getItem(__lumen.key)||'{}');for(let k=0;k<200&&!state().grounded;k++)__px.step(1);
  check('a hole of the upper rooms is a way down: no heart is lost, and the record holds the ground, not the air',state().room==='depths'&&state().health===hp&&state().grounded&&state().y===254&&falling.room==='depths'&&falling.checkpoint[1]===254,{room:state().room,y:state().y,health:state().health,saved:falling.checkpoint});
  warp('aqueduct',150);__px.step(80);hp=state().health;__px.input.hold('right');for(let k=0;k<90&&state().health===hp;k++)__px.step(1);__px.input.releaseAll();__px.step(20);
  check('the thorns are no way: a heart, and back on the bank',state().room==='aqueduct'&&state().health===hp-1&&state().x<200&&state().y===254,{room:state().room,x:state().x,y:state().y,health:state().health});
  warp('depths',900);__px.step(40);__px.input.hold('right');__px.step(60);__px.input.releaseAll();const shut=state(),why=document.getElementById('toast-title').textContent;
  __px.set({seals:['tide']});warp('depths',900);__px.step(40);__px.input.hold('right');for(let k=0;k<90&&state().room==='depths';k++)__px.step(1);__px.input.releaseAll();__px.step(20);
  check('the sluice is shut until the tide seal is found, and says so',shut.room==='depths'&&shut.x<=930&&why==='잠긴 수문'&&state().room==='culvert',{x:shut.x,why,room:state().room});
  // up a stair of the root ways with nothing but the plain jump, and out by the shaft
  __px.set({abilities:[],seals:[]});warp('cellar',640,54);__px.step(20);__px.input.tap('jump',26);for(let k=0;k<120&&state().room==='cellar';k++)__px.step(1);for(let k=0;k<120&&!state().grounded;k++)__px.step(1);
  check('a leap into the shaft of light comes out on the bank above',state().room==='archive'&&state().y===254&&state().x>416&&state().x<500,{room:state().room,x:state().x,y:state().y});
  // the creatures: seen, chased, struck at
  warp('garden',640);{const seen=[];for(let k=0;k<420;k++){__px.step(1);for(const e of state().enemies)if(e.state&&seen[seen.length-1]!==e.state&&e.x>500)seen.push(e.state);}
   check('a beetle that sees the keeper stops short, comes after them, folds and throws itself, and it costs a heart',['notice','chase','windup','lunge','rest'].every((s,i,a)=>seen.includes(s)&&(!i||seen.indexOf(s)>seen.indexOf(a[i-1])))&&state().health<5,{seen:seen.slice(0,8),health:state().health});}
  warp('garden',812);{let moved=false;for(let k=0;k<300;k++){__px.step(1);if(state().enemies.some(e=>e.x>752&&e.x<900))moved=true;}check('beside the resting light nothing comes',!moved&&state().health===5,{health:state().health});}

  warp('archive',150);__px.input.hold('right');__px.step(40);__px.input.releaseAll();
  check('walking onto a relic is enough to take it',state().abilities.includes('dash'),{abilities:state().abilities,x:state().x});
  __px.set({abilities:[]});document.getElementById('toast').hidden=true;
  warp('archive',205);tap('interact');
  check('dash relic acquired through interaction',state().abilities.includes('dash'),state().abilities);
  check('ability persisted immediately',__lumen.save.abilities.includes('dash'),__lumen.save.abilities);
  warp('aqueduct',160);__px.set({abilities:[]});
  __px.input.timeline([{at:0,hold:'right'},{at:3,tap:'jump',ticks:28},{at:78,release:'right'}]);__px.step(85);
  check('base jump cannot bypass aqueduct gate',state().x<200&&state().health===4,{x:state().x,health:state().health});
  warp('aqueduct',160);__px.set({abilities:['dash'],health:5});
  __px.input.timeline([{at:0,hold:'right'},{at:3,tap:'jump',ticks:28},{at:18,tap:'dash'},{at:82,release:'right'}]);__px.step(85);
  check('(v4.6) nor can a jump with the dash, while the channel is dry',state().x<200&&state().health===4,{x:state().x,y:state().y,health:state().health});
  warp('belfry',699);tap('interact');
  check('double jump relic acquired',state().abilities.includes('double'),state().abilities);
  warp('atrium',470);__px.input.tap('jump',28);__px.step(20);const first=state().y;
  __px.input.releaseAll();__px.step(9);__px.input.tap('jump',20);__px.step(20);const second=state().y;
  check('double jump reaches the upper beacon doorway',second<=174,{first,second});
  warp('atrium',300);__px.input.tap('jump',3);__px.step(5);__px.input.tap('jump',16);__px.step(22);
  check('a second press 4 ticks after take-off is the air jump',state().y<190,{y:state().y});
  warp('garden',124);__px.set({invulnerable:true});__px.input.tap('attack');__px.step(19);   // (the beetle's patrol now starts at 112, clear of the door)
  check('one swing hits each enemy at most once',state().enemies[1].hp===2,state().enemies[1]);
  check('the swing and the hit play their effects',state().fx>=2,state().fx);
  __px.step(120);
  check('one-shot effects end by themselves',state().fx===0,state().fx);
  warp('atrium',373);tap('interact');const checkpoint=state().checkpoint;
  __px.set({works:[]});warp('aqueduct',420,250);__px.set({teleport:[420,300],health:1});   // (dry: with the water back the thorns hurt no one)
  for(let k=0;k<20&&state().health<5;k++)__px.step(1);
  check('death restores full health at a clear checkpoint',state().health===5&&state().y<300,{checkpoint,x:state().x,y:state().y,health:state().health});
  __px.set({abilities:['dash','double','glide'],chimed:true});warp('windnest',555,254);tap('interact');
  check('leaf seal acquired',state().seals.includes('leaf'),state().seals);
  __px.set({abilities:['dash','double','stomp'],broken:['echoheart:bell']});warp('echoheart',499,254);tap('interact');
  check('tide seal acquired',state().seals.includes('tide'),state().seals);
  warp('depths',875,142);tap('interact');__px.step(160);
  check('seal unlocks the return shortcut to the beacon',state().room==='atrium',state().room);
  warp('atrium',495);tap('interact');
  for(let k=0;k<700&&state().finale;k++)__px.step(1);
  check('(v5.0) both seals wake the beacon, and the night falls where the keeper stands: no panel',state().mode==='night'&&state().room==='atrium'&&!state().finale&&document.getElementById('ending').hidden,{mode:state().mode,seals:state().seals,finale:state().finale});
  check('the hour is in the stored record',JSON.parse(localStorage.getItem('lumenfall.qa.one.v1')).mode==='night'&&__lumen.save.past.day>0,__lumen.save.past);
  __px.input.tap('map');__px.step(2);
  check('the map opens on the room one stands in',!document.getElementById('map-panel').hidden&&document.getElementById('map-where').textContent==='고요한 등대',document.getElementById('map-where').textContent);
  __px.input.tap('map');__px.step(2);
  // (v4.1) the cuts: pressed on they go round three motions, after a wait it is the first again; in the air another; out of a dash the thrust
  {const cut=(w=0)=>{__px.step(w);__px.input.tap('attack',2);__px.step(2);return state().cut;},chain=()=>{warp('atrium',300);__px.step(60);};
    __px.set({abilities:['dash','double']});chain();const three=[cut(),cut(16),cut(16),cut(16)],later=cut(60);
    chain();__px.input.tap('jump',16);const air=[cut(8),cut(16)];__px.step(80);
    chain();__px.input.tap('dash',2);const dashed=cut(14);
    check('v4.1: three presses are three motions, and a pause begins again',three.join()==='down,rise,thrust,down'&&later==='down',{three,later});
    check('v4.1: in the air the blade goes round, then up; out of a dash it is a thrust',air.join()==='air,rise'&&dashed==='thrust',{air,dashed});
  }
  __px.set({abilities:[]});
  warp('atrium',258);__px.set({invulnerable:true});__px.input.tap('jump',20);__px.step(15);__px.input.tap('attack',2);
  let far=0;for(let k=0;k<50;k++){__px.step(1);far=Math.max(far,Math.abs(state().swing[0]));}
  __px.step(260);
  check('a struck lantern swings and comes to rest',far>=1.5&&far<=3&&state().swing[0]===0,{far,rest:state().swing[0]});
  check('the garden answers the keeper',state().life.active>=6&&state().life.reactive>0,state().life);
  const key='lumenfall.qa.one.v1',newer=JSON.parse(localStorage.getItem(key));newer.rev+=5;newer.gems=['atrium:0'];localStorage.setItem(key,JSON.stringify(newer));
  __lumen.persist();
  check('an older tab never overwrites a newer journey',JSON.parse(localStorage.getItem(key)).rev===newer.rev,JSON.parse(localStorage.getItem(key)).rev);
  localStorage.removeItem(key);
  return {pass:results.every(r=>r.pass),results};
})()
