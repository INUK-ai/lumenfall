// The way home (v3.9, docs/decisions/0027), rule by rule, in the actual app at ?test=1. Warps isolate scenarios; what
// is judged goes through the same input and fixed-step loop as play. The whole run by a bot is qa-play-way.js.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const S=()=>__px.state(),F=()=>S().far,$=id=>document.getElementById(id),near=(a,b,t)=>Math.abs(a-b)<=t;
  const W=await import('/world.js'),FAR=W.FAR,E=W.EMBER,ST=await import('/story.js'),{CHASE,ROAD}=await import('/chase.js'),I=__px.input;
  // (in small pieces: a room is built when a frame is drawn, and one long step draws only its last)
  const step=n=>{for(;n>0;n-=5)__px.step(Math.min(5,n));},tap=(a,k=2)=>{I.tap(a,k);step(k+1);},rel=()=>{I.releaseAll();step(1);};
  const KEY='lumenfall.qa.one.v1',stored=()=>JSON.parse(localStorage.getItem(KEY)),stand=x=>{rel();__px.set({teleport:[x-5,254]});step(2);};
  const begin=(choice='answer',gentle=false)=>{
    __lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true},truth:true,choice});__lumen.start('far');step(3);$('confirm-restart').click();step(3);__lumen.setStory({ended:{day:true,night:true},truth:true,choice});
    if(gentle&&!S().gentle)$('gentle').click();step(1);
  };
  const enter=(id,x)=>{rel();__px.set({way:id,roomClock:0});step(45);if(x!==undefined)stand(x);};
  const strike=(id,i=0)=>{const x=FAR[id].lamps[i][0];stand(x-7);I.tap('jump',20);step(15);I.tap('attack',2);step(6);};
  // (a record with a higher revision is read from the storage again, as after the page was closed)
  const reload=(change=v=>v)=>{__lumen.leaveToTitle();const v=change(stored());v.rev=(v.rev||0)+1;localStorage.setItem(KEY,JSON.stringify(v));__lumen.start('far');step(4);};
  __px.pause(true);
  for(const k of [KEY,'lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  __lumen.forgetStory();begin();

  // --- the third lighthouse opens the road
  const light=id=>{const [x,y]=FAR[id].lighthouse;rel();__px.set({warp:{room:id,x:x-14,y:y-18}});step(4);tap('interact',1);step(4);};
  light('salt');light('snow');
  check('two lighthouses do not open the road',F().way===0&&F().lit.length===2&&!S().done,{way:F().way,lit:F().lit});
  light('mint');step(4);
  check('the third does: no ending, the home fire fades, and the goal says where to go',F().way===1&&!S().done&&!F().chase&&$('toast-title').textContent===ST.HOMEWARD.fades[1]&&/뿌리 길/.test($('objective').textContent)&&stored().way===1&&stored().ended===false,{way:F().way,toast:$('toast-title').textContent,goal:$('objective').textContent});
  reload();
  check('the page closed there: the way is still open, and nothing has ended',S().room==='mint'&&F().way===1&&!S().done&&$('ending').hidden,{room:S().room,way:F().way,done:S().done});
  {const [x]=FAR.mint.lighthouse;stand(x-9);step(20);tap('interact',1);for(let k=0;k<200&&S().room!=='windway';k++)step(1);step(30);}
  check('the lighthouse leads down to the root road',S().room==='windway'&&F().chase&&near(F().ember,100,1),{room:S().room,far:F()});
  begin();light('snow');light('mint');light('salt');
  {const west=FAR.salt.doors.some(d=>d.x<60),x=west?40:FAR.salt.width-40;rel();__px.set({warp:{room:'salt',x,y:254}});step(40);I.hold(west?'left':'right');for(let k=0;k<200&&S().room==='salt';k++)step(1);rel();step(30);}
  check('and so does the way out of the garden',S().room==='windway',{room:S().room});

  // --- the dark
  enter('windway',90);
  {const c=F().chase;check('it stands behind the keeper and waits before it comes',c.hold>.5&&S().x+5-c.x>=200,{x:S().x,chase:c});}
  __px.set({chase:{hold:0,x:-60},roomClock:0});{const a=F().chase.x;step(60);const b=F().chase.x;check('then it comes on by itself, at its own pace',near(b-a,CHASE.speed,4),{moved:b-a,speed:CHASE.speed});}
  __px.set({chase:{hold:0,x:-60},roomClock:E.gustCycle-E.gustBlow+.05});{const a=F().chase.x;step(30);const b=F().chase.x;check('while the gust blows it only creeps',near(b-a,CHASE.gust/2,3),{moved:b-a});}
  stand(560-40);__px.set({chase:{hold:0,x:0},roomClock:0});{const a=F().chase.x;step(30);const b=F().chase.x;check('left far behind it hurries',near(b-a,CHASE.far/2,4),{moved:b-a});}
  stand(90);__px.set({ember:100,chase:{hold:0,x:120},roomClock:0});{step(1);const e=F().ember;step(30);check('at the keeper it eats the fire, and gives no wound',F().chase.touch&&near(e-F().ember,CHASE.burn/2,2)&&S().health===5,{before:e,after:F().ember,health:S().health});}
  for(const [name,open] of [['the pause',()=>tap('pause',1)],['the map',()=>tap('map',1)],['the journal',()=>tap('journal',1)]]){
    enter('windway',90);__px.set({chase:{hold:0,x:-60},roomClock:0});step(1);open();const a=F().chase.x,e=F().ember,shown=!$('pause-panel').hidden||!$('map-panel').hidden||!$('journal-panel').hidden;step(60);const b=F().chase.x,e2=F().ember;open();step(2);
    if(!$('pause-panel').hidden)$('resume').click();
    check(`it stands while ${name} is open`,shown&&a===b&&e===e2,{shown,a,b,e,e2});
  }

  // --- a lantern stops it, and becomes the place to run from
  enter('windway');__px.set({ember:90});strike('windway');
  check('a lantern costs one cell and stops the dark',F().lamps.includes('windway:0')&&F().ember<75&&F().ember>55&&F().chase.hold>1.8,{lamps:F().lamps,ember:F().ember,chase:F().chase});
  {step(40);const a=F().chase.x;step(30);check('it does not move while it is held',F().chase.x===a&&F().chase.hold>0,{a,b:F().chase.x});}
  stand(900);__px.set({ember:1,chase:{hold:0,x:940},roomClock:0});step(2);const outs=F().outs;for(let k=0;k<120&&F().outs===outs-(outs?1:0);k++)step(1);step(80);
  check('the fire eaten up: the keeper runs again from that lantern, with three cells and the dark well behind',F().outs===1&&near(S().x+5,FAR.windway.lamps[0][0],16)&&F().ember<=ROAD.relight&&F().ember>ROAD.relight-15&&S().x+5-F().chase.x>140&&S().health===5,{x:S().x,far:F()});
  check('and the words say so',$('toast-title').textContent===ST.HOMEWARD.caught(true)[1],{toast:$('toast-title').textContent});
  reload();
  check('the page closed on the road: the same lantern, three cells, the dark behind',S().room==='windway'&&near(S().x+5,FAR.windway.lamps[0][0],16)&&F().way===1&&F().ember<=ROAD.relight+ROAD.answer&&F().ember>ROAD.relight-6&&F().chase&&S().x+5-F().chase.x>=200,{x:S().x,far:F()});
  {const v=F().ember;__px.set({ember:37});reload();const a=F().ember;check('the page closed with less than that: no more is given for it',near(a,37,4),{before:v,a});}
  // (the start again waits for the keeper)
  {rel();__px.set({ember:1,chase:{hold:0,x:S().x+60},roomClock:0});step(90);const a=F().chase.x;step(60);const b=F().chase.x;I.hold('right');step(20);const c=F().chase.x;step(60);rel();const d=F().chase.x;
    check('started again, the dark waits for the first step and a breath more',a===b&&c===b&&d>c+15,{a,b,c,d});}
  begin();enter('frostway',700);__px.set({ember:1,chase:{hold:0,x:760},roomClock:0});step(100);
  check('without a lantern it is the mouth of that same room',S().room==='frostway'&&S().x<100&&F().outs===1,{room:S().room,x:S().x,outs:F().outs});

  // --- falls and hearts
  enter('windway',190);__px.set({ember:80,chase:{hold:0,x:100},roomClock:0});{const [x,w]=[FAR.windway.platforms.filter(p=>p.y===272).sort((a,b)=>a.x-b.x)[0]].map(p=>[p.x+p.w,20])[0];__px.set({teleport:[x+w,262]});for(let k=0;k<90&&F().ember>70;k++)step(1);step(30);
    check('a fall costs a little fire and never lets the dark stand on the keeper',F().ember<=80-ROAD.fall+1&&F().ember>40&&S().x+5-F().chase.x>=CHASE.fallBehind-30&&F().outs===1,{x:S().x,far:F(),health:S().health});}
  enter('frostway',560);__px.set({ember:1,chase:{hold:9,x:-300}});for(let k=0;k<200&&S().room==='frostway'&&F().outs<2;k++)step(1);step(60);
  check('what put the fire out is what is said: the cold here',$('toast-title').textContent==='불씨가 다 꺼졌습니다',{toast:$('toast-title').textContent,outs:F().outs});
  begin();enter('windway',190);__px.set({health:1,ember:80,chase:{hold:9,x:-200},roomClock:0});{const o=F().outs;__px.set({teleport:[232,262]});step(160);
    check('the last heart lost on the road is the same start again, not another ending',F().outs===o+1&&S().room==='windway'&&S().health>0&&F().chase&&F().way===1&&$('toast-title').textContent==='가시에 쓰러졌습니다',{far:F(),health:S().health,room:S().room,toast:$('toast-title').textContent});}

  // --- the fire, the distance and its stillness go from room to room
  enter('windway',FAR.windway.width-60);__px.set({ember:63,chase:{hold:0,x:FAR.windway.width-60-120},roomClock:0});step(1);I.hold('right');for(let k=0;k<200&&S().room==='windway';k++)step(1);rel();
  check('the next room begins with the fire and the distance as they were',S().room==='frostway'&&near(F().ember,63,8)&&S().x+5-F().chase.x<170&&S().x+5-F().chase.x>90,{room:S().room,x:S().x,far:F()});
  step(40);stand(30);I.hold('left');step(60);rel();
  check('there is no way back',S().room==='frostway',{room:S().room,x:S().x});
  {enter('frostway');__px.set({ember:50,chase:{hold:9}});const [x,y]=FAR.frostway.stones.find(p=>p[1]===272);stand(x);step(12);const a=F().ember;step(48);const e=F().ember;step(60);check('a warm stone gives while the keeper stands on it, one cell and a quarter in all',a>50&&a<62&&e>66&&e<76&&F().ember<=e,{a,e,after:F().ember,x,y});}
  {enter('mistway');const n=F().answered.length;stand(FAR.mistway.answers[2]+4);__px.set({chase:{hold:9}});step(4);check('the far lighthouses answer the one who passes',n===0&&F().answered.length===3,{answered:F().answered});}

  {begin();enter('windway');stand(FAR.windway.answers[0]+4);step(4);const n=F().answered.length;reload();stand(FAR.windway.answers[0]+4);__px.set({ember:40,chase:{hold:9},roomClock:0});step(20);
    check('a far light gives its fire once, the page closed and opened or not',n===1&&F().ember===40&&F().answered.length===1,{n,ember:F().ember,answered:F().answered});}
  // --- the map bot's four
  {const out=[];for(const held of [115,10]){enter('windway',112);__px.set({ember:100,roomClock:3.08,chase:{hold:20}});I.hold('right');step(held);rel();step(115-held);out.push([S().x,F().ember]);}
    check('to lean out of the still air into the gust is no way to wait: it costs the fire',out[0][1]<out[1][1]-20,{out});}
  {enter('mistway');const [lx,ly,lw]=(p=>[p.x,p.y,p.w])(FAR.mistway.platforms.filter(p=>p.kind==='ledge').sort((a,b)=>b.x-a.x)[0]);__px.set({teleport:[lx+lw/2,ly-18],chase:{hold:20},ember:90});step(20);const on=S().x;__px.set({teleport:[lx+lw+14,262]});for(let k=0;k<60&&F().ember>80;k++)step(1);step(30);
    check('a fall past a ledge that was stood on goes back to that ledge',Math.abs(S().x-on)<20,{on,x:S().x,y:S().y});}
  {const out=[];for(const c of [.25,1.25]){begin();enter('mistway');strike('mistway');__px.set({ember:1,chase:{hold:0,x:S().x+80}});for(let k=0;k<200&&F().outs<1;k++)step(1);for(let k=0;k<60&&S().far.chase&&S().far.chase.touch;k++)step(1);step(24);__px.set({roomClock:c});I.hold('right');step(45);rel();out.push(S().x);}
    check('a curtain is shut from the first step after a restart',out.every(x=>x<FAR.mistway.stems.find(p=>p[0]>FAR.mistway.lamps[0][0])[0]),{out});}

  // --- the gentler road
  begin('answer',true);enter('windway',90);__px.set({chase:{hold:0,x:-60},roomClock:0});{const a=F().chase.x;step(60);const v=F().chase.x-a;__px.set({ember:100,chase:{hold:0,x:130},roomClock:0});step(1);const e=F().ember;step(30);
    check('on the gentler road it is slower and eats half as fast',near(v,CHASE.speed*CHASE.gentle,4)&&near(e-F().ember,CHASE.burnGentle/2,2),{v,burnt:e-F().ember});}
  begin();enter('windway',200);const log=[];for(let n=0;n<3;n++){log.push([S().room,S().x,F().outs,F().ember].join());__px.set({ember:1,chase:{hold:0,x:S().x+60},roomClock:0});step(100);}
  check('three times out, and the gentler road is offered',!S().gentle&&F().outs===3&&$('toast-title').textContent==='부드러운 길을 켤 수 있어요',{gentle:S().gentle,eased:S().eased,outs:F().outs,log,toast:$('toast-title').textContent});
  __px.set({chase:{hold:0,x:S().x-150},roomClock:0});{const a=F().chase.x;step(60);const v=F().chase.x-a;check('and it has grown a little slower each time in this room',near(v,CHASE.speed*(1-3*CHASE.mercy),4),{v});}
  reload();stand(90);__px.set({chase:{hold:0,x:-60},roomClock:0});{const a=F().chase.x;step(60);const v=F().chase.x-a;check('which the page closed and opened does not take back',near(v,CHASE.speed*(1-3*CHASE.mercy),4),{v});}

  // --- the opened window: the same dark, fewer answers
  begin('open');enter('windway',90);__px.set({chase:{hold:0,x:-60},roomClock:0});{const a=F().chase.x;step(60);const v=F().chase.x-a;stand(FAR.windway.answers[2]+4);__px.set({chase:{hold:9}});step(4);
    check('where the window was opened the dark is no faster, and one far light answers in a room',near(v,CHASE.speed,4)&&F().answered.length===1,{v,answered:F().answered});}

  // --- home
  begin();enter('atrium');
  check('home is dark and hushed, with the goal at the beacon',S().room==='atrium'&&S().dark>.5&&!S().done&&/봉화/.test($('objective').textContent)&&__lumen.audio.music.state==='sleep',{dark:S().dark,goal:$('objective').textContent,music:__lumen.audio.music.state});
  for(const [side,x] of [['left',90],['right',W.WORLD.atrium.width-70]]){stand(x);I.hold(side);step(160);rel();}
  check('no way out of it is open until the fire is given back',S().room==='atrium',{room:S().room,x:S().x});
  stand(110);__px.set({ember:45});step(400);
  check('the dark stops at the arch: it neither follows nor burns',F().chase&&F().chase.x<=CHASE.homeX+.01&&F().ember===45&&F().outs===0,{far:F()});
  {const said=new Set();for(let x=360;x<680;x+=8){stand(x);step(2);if(!$('prompt').hidden)said.add($('prompt').textContent);}
    check('with the last fire in hand only the beacon asks for a key',said.size===1&&[...said][0].includes(ST.HOMEWARD.give),{said:[...said]});}
  {__px.set({ember:90});let hit=0;const had=F().lamps.length;W.WORLD.atrium.lamps.forEach(([x,y],i)=>{__px.set({teleport:[x-7,Math.min(254,y+40)]});step(2);I.tap('jump',20);step(15);I.tap('attack',2);step(20);hit++;});
    check('its lanterns take none of it',hit>0&&F().ember===90&&F().lamps.length===had,{ember:F().ember,lamps:F().lamps});}
  __px.set({ember:20.27});reload();check('the page closed at home: the fire is as it was, not mended and no cell less',S().room==='atrium'&&F().ember===21,{room:S().room,ember:F().ember});__px.set({ember:45});
  const [bx]=W.WORLD.atrium.beacon;stand(bx);step(10);tap('interact',1);step(6);
  const r=S().records.home;
  check('the fire given back ends the journey once, with what was brought written down',S().done&&F().way===4&&r&&r.runs===1&&r.fire===3&&stored().way===4&&stored().ended===true&&__lumen.story.ended.far===true,{way:F().way,record:r});
  tap('interact',1);I.hold('left');step(200);rel();check('no way out opens before the last words',S().room==='atrium',{room:S().room,x:S().x});
  check('and once only; his words come when the light has run',S().records.home.runs===1&&$('toast-title').textContent===ST.HOMEWARD.ian(__lumen.story)[1],{runs:S().records.home.runs,toast:$('toast-title').textContent});
  for(let k=0;k<700&&$('ending').hidden;k++)step(1);
  check('the last page tells the fire brought home',!$('ending').hidden&&/가져온 불씨 3 \/ 5/.test($('end-stats').textContent),{stats:$('end-stats').textContent});
  $('keep-exploring').click();step(5);reload();
  check('read back, it stays ended: no road, no dark, no second ending',S().done&&F().way===4&&!F().chase&&$('ending').hidden&&S().room==='atrium'&&S().dark<.1,{way:F().way,dark:S().dark,room:S().room});
  tap('map',1);{const known=Object.keys(__lumen.chart.seen);check('the map keeps the three roots that were walked',W.WAY_HOME.every(id=>known.includes(id)),{known});}tap('map',1);

  // --- a journey that had ended before v3.9 stays ended
  {reload(old=>{delete old.way;old.visited=old.visited.filter(v=>!W.WAY_HOME.includes(v));old.ended=true;return old;});
    check('a road that ended before this version stays ended, and its home stays bright',S().done&&F().way===0&&!F().chase&&S().dark<.1&&$('ending').hidden,{far:F(),done:S().done});}
  // a way room in a record that never was on the road
  {reload(v=>({...v,room:'frostway',lit:['salt'],way:1,ended:false}));
    check('a record that cannot be is put right: the road needs three lights',S().room==='atrium'&&F().way===0&&!S().done,{room:S().room,far:F()});}
  // a window left behind by another learns it at the third light, not at the beacon
  {begin();light('salt');light('snow');const v=stored();v.rev+=50;localStorage.setItem(KEY,JSON.stringify(v));light('mint');
    check('an older window does not start the road',F().lit.length===2&&F().way===0&&/다른 창/.test($('toast-title').textContent),{lit:F().lit,toast:$('toast-title').textContent});}
  for(const k of [KEY,'lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
