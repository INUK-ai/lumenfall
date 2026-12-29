// The way the four keepers cut (v6.0, docs/decisions/0061), gone in the actual app at ?test=1 with real inputs: the map bot's
// own hands, tick by tick, one stretch after another; and what a fall leaves of a room. Warps only set the keeper down.
(async()=>{
  const W=await import('/world.js'),I=__px.input,S=()=>__px.state(),K=()=>S().works,save=()=>__lumen.save,$=id=>document.getElementById(id),results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});},breathe=()=>new Promise(r=>setTimeout(r,0));
  const step=(n=1)=>__px.step(n),rel=()=>I.releaseAll(),x=()=>S().x+5,feet=()=>S().y+18;
  const warp=(room,X,F=272)=>{rel();__px.set({warp:{room,x:X-5,y:F-18},health:5,invulnerable:false});step(80);};
  // J the jump, L R the way, D the wind's step, S down and a cut (the stomp), A a cut
  const keys=k=>{rel();if(k.includes('L'))I.hold('left');if(k.includes('R'))I.hold('right');if(k.includes('J'))I.hold('jump');if(k.includes('D'))I.hold('dash');if(k.includes('S')||k.includes('A'))I.hold('attack');if(k.includes('S'))I.hold('down');};
  const play=(room,X,F,list,n)=>{warp(room,X,F);let i=0,b='',was=S().grounded;const lands=[],hp=S().health;for(let t=1;t<=n&&S().room===room;t++){while(i<list.length&&list[i][0]<=t)b=list[i++][1];keys(b);step();const g=S().grounded;if(g&&!was)lands.push([t,Math.round(x()),Math.round(feet())]);was=g;}
    rel();const s=S();return {room:s.room,x:Math.round(x()),y:Math.round(feet()),g:s.grounded,lost:hp-s.health,lands};};
  __px.pause(true);
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  __lumen.forgetStory();__lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true},truth:true,choice:'answer'});__lumen.start('far');step(3);$('confirm-restart').click();step(3);
  __px.set({abilities:['dash','double','stomp','glide'],seals:['leaf','tide']});

  const b=[[1,'LJ'],[14,'LJD'],[15,'LJ'],[28,'J'],[75,'RJD'],[76,'RJ'],[88,'LJ'],[122,'LJD'],[123,'LJ'],[158,'L']];
  const r=(X,t,end)=>{const l=[[1,'J'],[8,'S'],[9,'L'],[43,''],[t,'LJ'],[t+18,'L'],[t+23,'J'],[t+42,''],[t+66,'LJ'],[t+84,'L'],[t+89,X===384?'J':'LJ'],[t+105,X===384?'':'L']];if(X===384)l.push([t+132,'LJ'],[t+150,'L'],[t+153,'LJ'],[t+171,'L']);else l.push([end,'']);return l;};
  const WAY=[
    ['the nest: a chime calls the wind that leads up',['windnest',736,272,[[1,'J'],[19,''],[20,'J'],[28,'JA'],[29,'J'],[65,'RJ']],145],e=>e.room==='crosspipe'],
    ['the pipe, 1',['crosspipe',952,272,[[1,'LJ'],[14,'LJD'],[15,'LJ'],[26,'J'],[77,'LJ'],[122,'L'],[164,'']],224],e=>e.g&&e.x>555&&e.x<701&&e.y===272],
    ['the pipe, 2',['crosspipe',640,272,[...b,[198,'']],240],e=>e.g&&e.x>255&&e.x<390&&e.y===272],
    ['the pipe, 3: first across, then back to the wind',['crosspipe',320,272,[[1,'L'],[43,'LJ'],[62,'LJD'],[63,'L'],[71,''],[92,'RJ'],[111,'R'],[112,'RJ'],[147,'R'],[153,''],[182,'J'],[271,'LJ'],[287,'LJD'],[288,'LJ']],390],e=>e.room==='riser'],
    ['the stair, 1',['riser',1024,272,r(1024,65,245),340],e=>e.g&&e.x<755&&e.x>=672],
    ['the stair, 2: the stones rise away from the door',['riser',704,272,[[1,'L'],[25,''],[32,'J'],[39,'S'],[46,''],[72,'RJ'],[91,''],[114,'RJ'],[122,'J'],[133,'R'],[134,'RJ'],[152,''],[172,'LJ'],[179,'LJD'],[187,'L'],[197,''],[198,'J'],[205,''],[243,'LJ'],[259,'L'],[267,'LJ'],[287,'LJ'],[299,'L'],[359,'']],395],e=>e.g&&e.x<435&&e.x>=352],
    ['the stair, 3',['riser',384,272,r(384,65,0),340],e=>e.room==='outerglass'],
    ['the pane, 1',['outerglass',1048,128,[[1,'J'],[18,''],[20,'J'],[27,'LJD'],[28,'J'],[123,'S'],[124,'L'],[162,'LJD'],[163,'J'],[250,'LJ'],[272,'']],340],e=>e.g&&e.x>=782&&e.x<848&&e.y===120],
    ['the pane, 2: held by the wind until the ring is there',['outerglass',816,120,[[1,'L'],[56,''],[57,'S'],[58,''],[82,'LJ'],[99,'L'],[106,''],[112,'LJ'],[121,'LJD'],[130,'J'],[271,'LJ'],[294,'']],335],e=>e.g&&e.x>=502&&e.x<584&&e.y===64],
    ['the pane, 3: in one breath',['outerglass',536,64,[[1,'LJ'],[10,'L'],[11,'LJ'],[74,'RJD'],[75,'RJ'],[88,'LJ'],[146,'LJD'],[147,'LJ'],[159,'RJ'],[248,'LJD'],[249,'LJ'],[266,'S'],[267,'L'],[296,'LJD'],[297,'J'],[363,'RJD'],[364,'RJ'],[372,'LJ'],[418,'LJD'],[419,'LJ'],[431,'RJ'],[489,'RJD'],[490,'RJ'],[502,'L'],[508,'LJ'],[525,'LJD'],[526,'LJ'],[559,'LJD'],[560,'LJ'],[574,'']],650],e=>e.g&&e.x>=61&&e.x<=115&&e.y===88],
    ['the way down leads into the eaves',['outerglass',96,88,[[1,'L']],200],e=>e.room==='glassroof'],
  ];
  for(const [name,p,ok] of WAY){await breathe();const e=play(...p);check(name,ok(e)&&e.lost===0,e);step(60);}
  // the same once more, without a room being set up anew between: what one stretch leaves standing is still there in the next
  {let from='',lost=0;const went=[];for(const [name,p,ok] of WAY.slice(1)){await breathe();const [room,X,F,list,n]=p;
      if(from!==room&&S().room!==room)warp(room,X,F);else{rel();__px.set({teleport:[X-5,F-18],health:5});step(90);}from=room;
      let i=0,b='';const hp=S().health;for(let t=1;t<=n&&S().room===room;t++){while(i<list.length&&list[i][0]<=t)b=list[i++][1];keys(b);step();}rel();
      const e={room:S().room,x:x(),y:Math.round(feet()),g:S().grounded};went.push([name,ok(e),Math.round(e.x),e.y]);lost+=hp-S().health;step(30);}
    check('and all of it in one go',went.every(w=>w[1])&&lost===0,{went,lost});}
  check('nothing of it is written down',!save().works.some(w=>/^(crosspipe|riser|outerglass)/.test(w)),save().works);
  check('every room was entered and is kept',['crosspipe','riser','outerglass'].every(id=>save().visited.includes(id)));

  // ---- what a fall leaves: the works as they stood, the keeper where they set out, one heart less
  {warp('crosspipe',640);let i=0,k='';for(let t=1;t<=60;t++){while(i<b.length&&b[i][0]<=t)k=b[i++][1];keys(k);step();}
    const ran=K().vanes.slice();rel();let n=0;while(S().health===5&&n++<400)step();const at=[Math.round(x()),Math.round(feet())],v=K().vanes.slice(),o=K().vents.slice();
    check('thorns: the pinwheels that ran stand again, and so do the winds',ran.some(q=>q>0)&&v.every(q=>q===0)&&o.every(q=>q===0),{ran,v,o,n});
    check('thorns: one heart, and back to where the stretch began',S().health===4&&at[1]===272&&at[0]>=536&&at[0]<=1016,{at,h:S().health});}
  {await breathe();const drop=()=>{for(let t=1;t<=26;t++){keys(t<14?'LJ':t===14?'LJD':'');step();}rel();};
    __px.set({enter:{room:'crosspipe',from:'windnest'}});step(120);__px.set({teleport:[635,254]});step(30);__px.set({health:1});drop();let n=0;while(S().health===1&&n++<300)step();step(4);const at=Math.round(x()),h=S().health,seen=S().eyeX;
    check('the last heart: whole again where this stretch began, and it is in the picture',at>=536&&at<=640&&h>=5&&seen===268,{at,h,n,seen});
    // over the edge again before a new footing was won
    __px.set({teleport:[491,290]});n=0;while(S().health===h&&n++<60)step();step(2);const X=Math.round(x());check('and a fall right after it does not lead back to where they were before',Math.abs(X-at)<=6&&S().health===h-1,{X,h:S().health,n});}
  // ---- the end: a hand on the glass, by the answer given; his voice only for one who called him by his name; no gift
  const ALL=(await import('/story.js')).MEMORIES.map(m=>m.id);
  {const seen={};for(const [k,choice,named] of [['answer','answer',false],['open','open',true]]){await breathe();
      warp('riser',1024);__lumen.setStory({ended:{day:true,night:true},truth:true,choice,named,memories:named?ALL:[]});warp('outerglass',70,88);step(60);
      const had=JSON.stringify([save().abilities,save().hearts,save().gems,save().ending]),before=S().pane;I.hold('interact');step(1);rel();step(150);
      const one=$('toast-body').textContent;step(420);const two=$('toast-body').textContent,p=S().pane;
      seen[k]={one,two,p,before,same:had===JSON.stringify([save().abilities,save().hearts,save().gems,save().ending]),free:0};
      const X=x();I.hold('right');step(20);rel();seen[k].free=Math.round(x()-X);}
    check('a hand on the glass: what is beyond it goes by the answer',/눈 녹은 물/.test(seen.answer.one)&&/다시 쌓이고/.test(seen.open.one),seen);
    check('his voice comes only to one who called him by his name',!/거기까지/.test(seen.answer.two)&&seen.answer.p[1]===1&&/거기까지 갔어/.test(seen.open.two));
    check('it gives nothing, and holds nobody',seen.answer.same&&seen.open.same&&seen.answer.free>10&&seen.open.free>10);}
  {await breathe();const out=[];for(const [room,F,y] of [['crosspipe',272,254],['riser',272,254]]){warp(room,1000,F);for(const dir of [-1,1])for(let X=dir<0?1080:20;X>10&&X<1090;X+=dir*23){__px.set({teleport:[X,y]});step(6);if(S().room!==room){warp(room,X);continue;}const e=S().eyeX,q=x();if(q<e+6||q>e+474)out.push([room,X,Math.round(q),e]);}}
    check('wherever the keeper stops, they are in the picture',out.length===0,out.slice(0,8));}
  {await breathe();const at=[];for(const [room,X,F] of [['crosspipe',952,272],['crosspipe',560,272],['crosspipe',240,272],['riser',1000,272],['riser',640,272],['riser',330,272],['outerglass',1048,128],['outerglass',800,120],['outerglass',490,64],['outerglass',100,88]]){warp(room,X,F);at.push([room,X,...S().stands]);}
    check('each stretch is seen whole: the picture stands, and the keeper is in it',at.every(([,X,a,b])=>b-a===480&&X>a+8&&X<b-8)&&new Set(at.map(q=>q[0]+q[2])).size===10,at);}
  check('the print of the hand stays on the glass',__lumen.story.seen.includes('pane')&&JSON.parse(localStorage.getItem('lumenfall.qa.story.v1')).seen.includes('pane'));
  return results;
})()
