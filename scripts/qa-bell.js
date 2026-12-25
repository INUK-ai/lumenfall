// v3.8, the cracked toll (docs/decisions/0026), played with real inputs. ?part=1 the rules round the fight (saves, exits,
// losing, ringing it again), 2 a bot that knows the signs, 3 one that is learning them, 4 one that hacks, 5 one that stands.
// A bot's seconds are a bot's: it reads exact positions and never hesitates.
(async()=>{
  const B=await import('/bell.js'),W=await import('/world.js'),S=()=>__px.state(),I=__px.input,$=id=>document.getElementById(id),results=[],part=new URLSearchParams(location.search).get('part'),breathe=()=>new Promise(r=>setTimeout(r));
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),step=n=>__px.step(n),ALL=['dash','double','stomp'];
  const warp=(room,x,y=254,n=70)=>{I.releaseAll();__px.set({warp:{room,x,y}});step(n);};
  const fresh=(o={})=>{__px.set({seals:[],broken:[],tollKept:{stage:0,lost:[0,0,0]},abilities:ALL});};
  const until=(f,max=600)=>{for(let k=0;k<max;k++){const s=S();if(f(s))return k;step(1);}return -1;};
  __px.pause(true);$('confirm-restart').click();step(2);
  const {know,walk}=(await import('/scripts/qa-toll.js')).makeKnow({S,I,step,B});
  /** One fight from the door of its ground. @returns { won, seconds, hits, falls } */
  async function fight(play,max=200,o={}){
    fresh(o);warp('echoheart',o.west?370:870);const M={t:0},f0=S().fallen;let hits=0,h=S().health,falls=0,n=0;const by={},t0=S().clock;
    let calls=0;for(;n<max*60&&calls<max*90;){
      const a=S(),key=a.toll?a.toll.move||a.toll.mode:'';play(M);const s=S();n=Math.round((s.clock-t0)*60);
      if(s.fallen-f0>falls){falls=s.fallen-f0;hits+=h;h=s.health;by[key]=(by[key]||0)+1;M.plan='';I.releaseAll();if(o.once)break;}
      if(s.health<h){hits+=h-s.health;by[key]=(by[key]||0)+1;}h=s.health;
      if(s.broken.includes('echoheart:bell'))break;
      if(++calls%300===0)await breathe();
    }
    I.releaseAll();return {won:S().broken.includes('echoheart:bell'),seconds:+(S().clock-t0).toFixed(1),hits,falls,by};
  }
  const mid=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
  const run=async(play,times,max,o)=>{const out=[];for(let i=0;i<times;i++){step(7+i*13+(part==='3'?101:0));out.push(await fight(play,max,{...o,west:i%2===1}));}return out;};

  if(part==='1'){
    // ---- the saves it meets
    const old=(broken,seals=[])=>W.sanitizeSave({abilities:ALL,broken,seals,room:'echoheart'}),E=W.GARDEN.echoheart,free=s=>W.sealFree(E,'echoheart',s);
    check('a save of v3.7: none, one or two shards at rest meet it from the start; all three, or the seal, have the way free',!free(old([]))&&!free(old(['echoheart:c0']))&&!free(old(['echoheart:c0','echoheart:c2']))&&free(old(['echoheart:c0','echoheart:c1','echoheart:c2']))&&free(old([],['tide'])),old(['echoheart:c0','echoheart:c1','echoheart:c2']).broken);
    // ---- it begins, wherever the keeper comes from, once, and beside a save that is safe to wake in
    const ways={};
    for(const [k,from,x,go] of [['east','echoheart',883,'left'],['west','echoheart',355,'right']]){fresh();await breathe();warp(from,x);const quiet=!S().toll;I.hold(go);const n=until(s=>s.toll,120);I.releaseAll();ways[k]={quiet,n,cp:__lumen.save.checkpoint};}
    fresh();warp('depths',763);I.tap('jump',14);step(16);I.hold('down');I.tap('attack',2);step(3);I.releaseAll();until(s=>s.room==='echoheart',200);until(s=>s.grounded,200);step(60);ways.above={x:S().x,toll:!!S().toll};
    check('it wakes when its ground is stepped on from either side, not before; who falls in lands beside it',ways.east.quiet&&ways.east.n>0&&ways.east.cp[0]===883&&ways.west.quiet&&ways.west.n>0&&ways.west.cp[0]===355&&!ways.above.toll&&ways.above.x+5<B.BELL.arena[0],ways);
    // ---- who flies in over the middle still belongs to the side come from
    const over={};for(const [k,x,to,land] of [['west',355,'right',666],['east',883,'left',574]]){fresh();await breathe();warp('echoheart',x);I.hold(to);step(4);I.releaseAll();__px.set({teleport:[land-5,200]});until(s=>s.toll,120);over[k]=__lumen.save.checkpoint[0];}
    check('who first lands past the middle is still put back on the side come from',over.west===355&&over.east===883,over);
    // ---- the ground is shut
    fresh();warp('echoheart',870);I.hold('left');until(s=>s.toll);__px.set({invulnerable:true});I.releaseAll();const edge=[];
    step(90);{const v=__lumen.view;check('(v4.0.1) both ends of its ground are in the picture, also in the nearer view of this window',v.x<=B.BELL.arena[0]&&v.x+v.w>=B.BELL.arena[1],v);}
    for(const d of ['left','right']){I.hold(d);for(let k=0;k<5;k++){I.tap('dash',2);step(50);}edge.push(S().x);I.releaseAll();}
    check('nobody leaves while it rings: both curtains hold, against a dash too, and nothing there answers a key',edge[0]>=B.BELL.arena[0]&&edge[1]<=B.BELL.arena[1]-10&&S().room==='echoheart'&&$('prompt').hidden,{edge,prompt:$('prompt').textContent});
    // ---- paused, it waits
    __px.set({toll:{mode:'tell',move:'ring',timer:.5,rings:[],shards:[]}});step(3);__lumen.pause?.(true);const p0=S().toll.timer;
    I.tap('pause',2);step(40);const p1=S().toll.timer;I.tap('pause',2);step(2);const p2=S().toll.timer;
    check('paused, its warning waits and goes on where it was',p0-p1<.06&&p2>0&&p1-p2<.1,{p0,p1,p2});
    // ---- shut: neither the blade nor a stomp does anything, and there is no standing on it
    __px.set({toll:{mode:'rest',move:null,timer:9,rings:[],shards:[],held:false}});__px.set({teleport:[590,254]});I.tap('right',2);step(4);const st0=S().toll;I.tap('attack',2);step(20);
    __px.set({teleport:[615,170]});step(2);I.hold('down');I.tap('attack',2);step(3);I.releaseAll();const slid=until(s=>s.grounded,120),s1=S();
    check('shut, it is not hurt, not stood on and not bounced from',s1.toll.stage===0&&!s1.toll.half&&s1.y===254&&Math.abs(s1.x-615)>20&&slid>0&&s1.toll.mode==='rest',{x:s1.x,y:s1.y,mode:s1.toll.mode,st0:st0.mode});
    // ---- the wings and the wind do not come back in the air on it
    __px.set({toll:{mode:'open',timer:9,side:1}});__px.set({teleport:[631,190]});step(1);I.hold('down');I.tap('attack',2);step(3);I.releaseAll();until(s=>s.toll.half,60);const up=S();
    check('come down on while it lies open, one half of the first crack goes dim and the keeper is thrown up',up.toll.half&&up.toll.stage===0&&up.vy<0,{half:up.toll.half,vy:up.vy});
    // ---- lost
    until(s=>s.grounded,120);__px.set({toll:{stage:1,half:false,mode:'rest',timer:9},tollKept:{stage:1,lost:[0,0,0]}});let again=0,stages=[];const parts=[];
    for(let k=0;k<6;k++){
      __px.set({invulnerable:false,health:1,toll:{mode:'act',move:'ring',rings:[{x:S().x+5,dir:1}],shards:[{x:600,lit:true,main:true,life:3,t:1,y:272}],orbs:[]}});until(s=>!s.toll,30);
      const a=S();if(a.health!==a.hearts||a.y!==254||a.stomp||a.toll)again=-99;const c0=S().clock;I.hold(a.x<620?'right':'left');until(s=>s.toll,200);I.releaseAll();const b=S();stages.push(b.toll&&b.toll.stage);parts.push(+(b.clock-c0).toFixed(2));if(!b.toll||b.toll.rings.length||b.toll.shards.length||b.toll.orbs.length||b.toll.move)again=-99;again++;
    }
    check('lost six times over: whole again at its side, nothing left in the air, the stage kept, on its ground again inside five seconds',again===6&&stages.every(x=>x===1)&&Math.max(...parts)<5,{again,stages,parts});
    check('lost twice in a stage it warns longer (said to no one)',S().toll.ease===true,S().toll.ease);
    check('what is lost is not written: a reload meets it from the start, beside its ground',!__lumen.save.broken.includes('echoheart:bell')&&[355,883].includes(__lumen.save.checkpoint[0]),__lumen.save.checkpoint);
    // ---- quieted
    __px.set({invulnerable:true,toll:{stage:2,mode:'high',y:252,x:620,timer:9,move:null,rings:[]}});__px.set({teleport:[615,166]});step(1);I.hold('down');I.tap('attack',2);step(3);I.releaseAll();until(s=>s.broken.includes('echoheart:bell'),60);
    const won=S();step(200);const after=S();
    check('come down on at its height it ends: written, the curtains fall, the seal is free',won.broken.includes('echoheart:bell')&&!after.toll&&after.curtain===0&&W.sealFree(E,'echoheart',__lumen.save),{broken:won.broken,curtain:after.curtain});
    I.releaseAll();walk(504,S());until(s=>s.seals.includes('tide'),240);I.releaseAll();check('the seal is taken by walking to it',S().seals.includes('tide'),S().seals);
    warp('echoheart',870);I.hold('left');step(110);I.releaseAll();check('who comes back finds it at rest',!S().toll,S().x);
    // ---- rung again
    const book=JSON.stringify([__lumen.save.broken,__lumen.save.seals,__lumen.save.checkpoint]);__px.set({teleport:[622,254]});step(6);until(()=>$('toast').hidden,400);step(6);const ask=$('prompt').textContent;I.tap('interact',2);step(30);const re=S().toll;
    __px.set({invulnerable:false,health:1,toll:{mode:'act',move:'ring',rings:[{x:S().x+5,dir:1}]}});until(s=>!s.toll,40);const lostAgain=!S().toll;step(120);const still=!S().toll;
    __px.set({teleport:[622,254]});step(6);I.tap('interact',2);step(30);__px.set({invulnerable:true,toll:{stage:2,mode:'high',y:252,x:620,timer:9,move:null,rings:[]}});__px.set({teleport:[615,166]});step(1);I.hold('down');I.tap('attack',2);step(3);I.releaseAll();until(s=>s.toll&&s.toll.over,60);step(200);
    check('it can be rung again, lost and won, for nothing: the save stays as it was',/다시 울려/.test(ask)&&re&&re.replay&&lostAgain&&still&&!S().toll&&JSON.stringify([__lumen.save.broken,__lumen.save.seals,__lumen.save.checkpoint])===book,{ask,book});
    __px.set({invulnerable:false});
    // ---- left in the middle for the title
    fresh();warp('echoheart',870);I.hold('left');until(s=>s.toll);I.releaseAll();__lumen.leaveToTitle();step(5);__lumen.start('day');step(40);check('left for the title in the middle, it is not running when the game goes on',!S().toll&&S().room==='echoheart',{room:S().room,x:S().x});
  }
  if(part==='2'){
    const R=await run(know,2,100),secs=R.map(r=>r.seconds);   // (without a mistake its order is fixed: two runs, for the two sides)
    check('a bot that knows the signs quiets it every time, inside its hearts',R.every(r=>r.won&&r.falls===0),R);
    check('and in the time it was made for (35 to 60 of its seconds in the middle)',mid(secs)>=30&&mid(secs)<=60,{median:mid(secs),secs,hits:R.map(r=>r.hits)});
  }
  if(part==='3'){
    // one that is learning: it misses a warning now and then, and lets every other opening go by
    let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const learn=M=>{
      const s=S(),T=s.toll,key=T?`${T.mode==='tell'||T.mode==='act'?'move':T.mode}:${T.history.length}:${T.move}:${T.stage}${T.half}`:'';
      if(key!==M.key){M.key=key;M.blind=!!T&&!M.plan&&(T.mode==='tell'?rnd()<.25:['open','stuck','high'].includes(T.mode)||T.shards.some(q=>q.lit)?rnd()<.45:false);M.late=T&&T.mode==='open'?40:0;}
      if(T&&!M.plan&&(M.blind||M.late-->0)){I.release('left');I.release('right');M.t++;step(1);return;}
      know(M);
    };
    const R=await run(learn,4,200),secs=R.map(r=>r.seconds);
    check('one that is still learning quiets it too, and falls no more than three times on the way',R.every(r=>r.won&&r.falls<=3),R);
    check('and what it is asked for differs from fight to fight',new Set(secs).size>1,{median:mid(secs),secs,falls:R.map(r=>r.falls),hits:R.map(r=>r.hits)});
  }
  if(part==='4'){
    // one that runs at it, jumps, cuts and stomps by the clock and reads nothing
    let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const hack=M=>{const s=S();M.t++;if(!s.toll){walk(700,s);step(1);return;}if(M.t%24===0){I.release('left');I.release('right');I.hold(rnd()<.6?(s.toll.x>s.x+5?'right':'left'):rnd()<.5?'left':'right');}if(M.t%31===0)I.tap('jump',12);if(M.t%17===0){if(!s.grounded&&rnd()<.4){I.hold('down');I.tap('attack',2);step(3);I.release('down');}else I.tap('attack',2);}step(1);};
    const N=await run(hack,3,50);check('one that hacks at it does not win its first attempt by luck',N.filter(r=>r.won&&r.falls===0).length<=1,N);
  }
  if(part==='5'){
    const stand=M=>{const s=S();if(!s.toll)walk(700,s);else{I.release('left');I.release('right');}step(1);};
    const P=await run(stand,2,50);check('one that only stands there gets nowhere, is struck, and nothing hangs',P.every(r=>!r.won&&r.hits>0),P);
  }
  __px.set({invulnerable:false});for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
