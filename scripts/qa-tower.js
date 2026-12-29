// v6.9, the empty lighthouse (docs/decisions/0070), played with real inputs. ?part=1 the way up, each stretch, and the way back; 2 the great lamp:
// lost, won in three rounds, the ember; 3 what the light does to whom, and hands that press everything
(async()=>{
  const W=await import('/world.js'),state=()=>__px.state(),step=n=>__px.step(n),I=__px.input,$=id=>document.getElementById(id),results=[],Q=new URLSearchParams(location.search),part=Q.get('part'),breathe=()=>new Promise(r=>setTimeout(r));
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),rel=()=>I.releaseAll(),KEY={L:'left',R:'right',J:'jump',D:'dash',A:'attack',S:'down',E:'interact'};
  const view=()=>{const s=state();s.X=s.x+5;s.Y=s.y+18;s.g=s.grounded;s.beds=s.works?.dark?.beds||[];return s;};
  const warp=(room,x,y=254,n=70)=>{rel();__px.set({warp:{room,x:x-5,y}});for(let k=0;k<n;k+=5)step(5);};
  const until=(f,max=300)=>{for(let k=0;k<max;k++){if(f(view()))return k;step(1);}return -1;};
  const keys=q=>{for(const [c,a] of Object.entries(KEY)){if(q.includes(c))I.hold(a);else I.release(a);}};
  const tap=(q,n=2)=>{keys(q);step(n);rel();step(1);};
  const ALL=['dash','double','stomp','glide','lantern'],fresh=(x={})=>__px.set({abilities:ALL,seals:[],broken:[],works:['dawnwell:light','coldnest:warm'],chimed:false,health:5,towerKept:0,...x});
  // ---- a plan: [keys or (s => keys), until]; X the middle of the keeper, Y the feet, t ticks since the line began
  const T=n=>(s,t)=>t>=n,at=x=>s=>s.X<=x,ov=x=>s=>s.X>=x,w=['',T(4)],lay=[['E',T(2)],['',T(24)]],call=[['E',T(2)],['',s=>s.lamp.held]],g=(s,t)=>s.g&&t>3;
  /** Onto the place at (x, feet): one jump, a second one if that does not reach; `glide`: with the leaf. */
  const to=(x,y,glide)=>()=>{const m={};return [s=>{const d=Math.abs(s.X-x)>4?(s.X<x?'R':'L'):'';if(s.g&&!m.a){m.a=1;return 'J'+d;}if(m.a===1){m.n=(m.n||0)+1;if(m.n<5||s.vy<-10)return 'J'+d;m.a=s.Y<=y-6?3:2;return d;}if(m.a===2){m.a=3;m.up=1;return 'J'+d;}if(m.up&&s.vy<-10)return 'J'+d;m.up=0;return glide&&Math.abs(s.X-x)>10?'J'+d:d;},(s,t)=>m.a>1&&t>4&&s.g];};
  /** To x along the ground; what stands in the way is hopped over. */
  const walk=x=>()=>{let px=-99,hop=0;return [s=>{if(s.g&&Math.abs(s.X-px)<.3)hop=16;px=s.X;return (s.X<x?'R':'L')+(hop-->0?'J':'');},s=>s.g&&Math.abs(s.X-x)<5];};
  const play=async(p,goal,room,max=1800)=>{let i=0,t0=0,line=typeof p[0]==='function'?p[0]():p[0];const trace=[];for(let t=0;t<max;t++){if(t%200===0)await breathe();let s=view();if(goal(s)){rel();return +(t/60).toFixed(1);}if(room&&s.room!==room)break;keys(typeof line[0]==='string'?line[0]:line[0](s));step(1);s=view();if(line[1](s,t-t0)){trace.push([i,(t/60).toFixed(1),Math.round(s.X),Math.round(s.Y),s.tower?s.tower.state[0]+s.tower.t:'']);i++;t0=t;if(i>=p.length)break;line=typeof p[i]==='function'?p[i]():p[i];}}
    rel();const s=view();if(goal(s))return -1;return {failed:i,x:s.X,y:s.Y,room:s.room,hp:s.health,lamp:s.lamp,tower:s.tower,beds:s.beds.map(b=>b[3]).join(''),birds:s.works?.dark?.birds,trace:trace.slice(-26).join(' ')};};
  const peak=(s,t)=>t>3&&s.vy>-10,OVER=[['J',peak],['',T(1)],['LJ',peak],['L',s=>s.X<600&&s.g]];
  const STAIR=[[1350,[...lay,['L',at(1210)],w,['',T(20)],to(1176,216),['R',ov(1184)],w,to(1236,160),['L',at(1228)],w,to(1176,104),['L',at(1164)],w,to(1108,56),['L',T(40)]],s=>s.X<1120&&s.Y<=200],
    [1060,[['L',at(1010)],w,...lay,['L',at(956)],to(924,216),['R',ov(930)],w,to(1044,152),['L',at(1034)],w,to(954,88),w,...call,['',T(11)],...lay,['L',at(840)],['',g],['L',at(790)],w,to(780,216),['L',at(774)],w,['',T(80)],to(728,168),['L',at(660)],['',g]],s=>s.X<685&&s.g],
    [660,[['L',at(500)],w,...lay,['',s=>s.works.dark.birds[0]==='nest'],['L',at(256)],w,to(250,216),['L',at(244)],w,['',T(80)],to(200,168),['L',at(140)],['',g]],s=>s.X<150&&s.g]];
  // the great one: always from behind the stone, when its eye has just opened again
  const calm=s=>s.tower.state==='look'&&s.tower.t<1.2,hide=[walk(505),['',s=>s.tower.state==='rest'],['',calm]];
  const ROUND=[
    [['R',ov(170)],['',s=>s.tower.on],...hide,walk(220),...lay,['R',ov(258)],walk(440),walk(510),['R',ov(520)],to(528,208),['R',ov(534)],w,to(572,144),['R',ov(582)],w,to(632,72),['R',ov(646)],w,['A',T(20)],['',T(6)],['A',T(20)]],
    [...hide,walk(420),...lay,to(292,232),to(238,160),['R',ov(242)],to(294,88),['E',T(2)],['',s=>s.lamp.held],['',T(12)],...lay,['',s=>!s.beds[2][3]],to(660,272,1),['R',ov(676)],['A',T(20)],['',T(4)],['A',T(20)],['',T(4)],['A',T(20)]],
    [to(684,208),w,...OVER,...hide,walk(380),...lay,['L',at(324)],to(292,232),to(280,200),['L',at(270)],to(224,152),['L',at(218)],['',T(3)],to(124,104),...call,['L',T(30)],['E',T(2)],['',T(10)],['E',T(2)],['',T(10)]]];
  __px.pause(true);__lumen.forgetStory?.();$('confirm-restart').click();step(2);
  const first=async()=>{
    for(let k=0;k<3;k++){const [x,p,goal]=STAIR[k];fresh();warp('leanstair',x,254,20);const r=await play(p,goal,'leanstair'),s=view();check(`the stair, stretch ${k+1}: is passed`,typeof r==='number',r);check(`stretch ${k+1}: and nothing hurt`,s.health===5,s.health);}
    fresh();warp('leanstair',126,182,30);let r=await play([to(56,136),to(116,80),['L',at(108)],w,['J',T(14)],['',T(2)],['J',T(40)]],s=>s.room==='hollowlamp','leanstair',900);check('from the last ledge one goes up to the lamp',typeof r==='number',r);step(80);let s=view();check('... and stands beside the hole one came out of, and nobody has seen them',s.g&&s.X>70&&s.X<152&&!s.tower.on,{x:s.X,y:s.Y,t:s.tower});
    for(const [works,open] of [[['dawnwell:light'],false],[['dawnwell:light','coldnest:warm'],true]]){fresh({works});warp('coldnest',664+20,254,30);r=await play([to(684,208),to(724,152),to(684,96),['J',T(20)],['',T(2)],['J',T(30)]],s=>s.room==='leanstair','coldnest',600);check(open?'over the warm nest a way goes up':'over the cold nest none does',(typeof r==='number')===open,r);}
    step(80);s=view();check('it comes out at the foot of the stair',s.room==='leanstair'&&s.g&&s.X>1380,{x:s.X,y:s.Y});
    // and back: every stretch from its far side, without a plan of its own: down the holes
    fresh();warp('leanstair',1400);I.hold('right');const d=until(s=>s.room==='coldnest',200);rel();check('one goes down again by the hole',d>=0,view().room);
    fresh({works:['dawnwell:light','coldnest:warm','hollowlamp:warm']});warp('leanstair',126,182,60);let px=-1,still=0,hop=0,over=0,back=null;for(let t=0;t<60*40;t++){if(t%300===0)await breathe();const s=view();if(s.room!=='leanstair'||s.X>1420)break;if(!over&&s.X>850&&s.g&&s.Y>270){over=1;rel();back=await play([walk(870),to(924,216),['R',ov(930)],w,to(1044,152),['L',at(1034)],w,to(954,88),['R',ov(958)],w,['RJ',peak],['R',T(1)],['RJ',g]],s=>s.g&&s.Y<60&&s.X>1080,'leanstair',900);}if(Math.abs(s.X-px)<.2)still++;else still=0;px=s.X;if(still>4&&s.g){hop=44;still=0;}keys(hop>0?(hop<26&&hop>23?'R':'RJ'):'R');hop--;step(1);}rel();s=view();check('when the lamp is warm one walks back down the stair with nothing but leaps',s.room==='coldnest'||s.X>1410,{back,room:s.room,x:s.X,y:s.Y,beds:s.beds.map(b=>b[3]).join('')});
  };
  const second=async()=>{
    fresh();warp('hollowlamp',120);let s=view();check('it sleeps as long as nobody comes in',s.tower&&s.tower.state==='sleep'&&!s.tower.on&&!s.beams[0].on,s.tower);
    // one who stands there with the light in hand is burnt, and begins again at the door
    I.hold('right');until(s=>s.tower.on,120);rel();check('it wakes when one goes in, and the hole is shut',view().tower.on,view().tower);let o=await play([walk(420),['',T(4000)]],s=>s.fallen>0||!s.tower.on,'hollowlamp',60*60);s=view();check('who only stands there with the light is burnt down',typeof o==='number',o);step(100);s=view();check('and stands at the door again, whole, and it sleeps',s.room==='hollowlamp'&&s.health===s.hearts&&!s.tower.on&&s.X<152,{x:s.X,hp:s.health,t:s.tower});
    fresh();warp('hollowlamp',120);const won=[];
    for(let k=0;k<3;k++){const r=await play(ROUND[k],s=>s.tower.stage>k||s.tower.over,'hollowlamp',60*60);won.push(r);check(`round ${k+1} is passed by who has understood it`,typeof r==='number',r);if(typeof r!=='number')break;
      if(k===1){ // lost after the second: what is cut stays cut
        const kept=view().tower.stage;__px.set({health:1});const z=await play([to(684,208),w,...OVER,walk(420),['',T(4000)]],s=>!s.tower.on,'hollowlamp',60*40);step(100);s=view();check('lost now, the weights that are cut stay cut',!s.tower.on&&s.tower.stage===2&&kept===2,{t:s.tower,hp:s.health,x:s.X,y:s.Y,l:s.lamp,z});
        fresh({towerKept:2});warp('hollowlamp',120);I.hold('right');until(s=>s.tower.on,120);rel();ROUND[2].splice(0,2);}}
    s=view();check('nobody was hurt on the way',s.health>=5,{hp:s.health,won});
    check('the ember is in its cradle, and it is written down',s.tower.over&&s.works.done.includes('hollowlamp:warm'),s.tower);if(!s.tower.over)return;
    step(8);check('nothing lies there before it has caught',!state().abilities.includes('ember')&&$('prompt').hidden,$('prompt').textContent);step(380);s=view();await play([['',T(5)]],()=>false,'',8);
    if(Math.abs(view().X-104)>14)await play([walk(104)],()=>false,'',200);step(12);tap('E');step(30);check('then there is something to take, and it is the ember that stays',state().abilities.includes('ember'),state().abilities);
    step(200);if(!view().lamp.held){tap('E');step(60);}
    // the way down, and up again, and nothing begins again
    warp('leanstair',300);warp('hollowlamp',120);I.hold('right');step(100);rel();s=view();check('come again, it burns quietly',s.tower.over&&!s.tower.on&&s.tower.warm>5&&!s.beams.length,{t:s.tower,b:s.beams});
    const up=await play([walk(330),to(300,216),['L',at(296)],w,to(236,176),['L',at(232)],w,to(172,136),w,to(124,104)],s=>s.g&&s.Y<106,'hollowlamp',900);check('and roots bear one up to it',typeof up==='number',up);
    I.hold('left');step(140);I.hold('right');I.release('left');const dn=until(s=>s.room==='leanstair',160);rel();check('and the hole is open again',dn>=0||view().room==='leanstair',{r:view().room,x:view().X,y:view().Y});
  };
  const third=async()=>{
    // who carries the light into a hot beam is burnt in a second; who goes dark is not
    fresh();warp('leanstair',500,254,5);let s;const h=until(s=>s.health<5,400);s=view();check('a hot light burns whoever carries a light into it',h>30,{h,hp:s.health});check('... and the lantern falls out of their hands',!s.lamp.held,s.lamp);
    fresh();warp('leanstair',500);tap('E');step(4);I.hold('left');step(60);rel();step(240);s=view();check('who left it lying stands in that light unhurt',s.health===5&&!s.lamp.held&&s.beams.some(b=>b.at),{hp:s.health,b:s.beams});
    fresh();warp('leanstair',1400);step(420);s=view();check('the first lamp on the stair burns nobody',s.health===5,s.health);
    // (Codex) the flare of the great one: who dashes is not hurt while they dash, who stands is
    for(const dash of [true,false]){fresh();warp('hollowlamp',120);await play([['R',ov(170)],['',s=>s.tower.on],walk(220),...lay,['',s=>s.tower.state==='wind'&&s.tower.t>1]],()=>false,'',1400);s=view();const hp=s.health,was=s.tower.state;if(dash)keys('LD');let burnt=until(s=>s.health<hp,8);rel();s=view();check(dash?'a dash goes through the flare unhurt':'who stands in it is burnt',was==='wind'&&s.tower.state==='flare'&&(dash?burnt<0:burnt>=0),{was,burnt,t:s.tower,hp:s.health});}
    // the ember that stays
    const E=[...ALL,'ember'];fresh();warp('shadecourt',820);tap('E');step(20);tap('E');step(2);check('without the gift nothing stays behind',!view().lamp.ember,view().lamp);
    fresh({abilities:E});warp('shadecourt',980);tap('E');step(20);const L=view().lamp;I.hold('left');step(50);rel();tap('E');step(3);s=view();check('called back, the lantern leaves an ember where it lay',!!s.lamp.ember&&s.lamp.ember[0]===L.x,{l:s.lamp,L});
    until(s=>s.lamp.held,200);const gone=until(s=>!s.lamp.ember,600);check('it burns for six seconds, no more',gone>200&&gone<365,gone);
    tap('E');step(20);tap('E');step(30);I.hold('right');const out=until(s=>s.room!=='shadecourt',300);rel();step(20);s=view();check('it does not come along through a door',out>=0&&!s.lamp.ember&&s.lamp.held,s.lamp);
    // two lights at once hold back two places
    fresh({abilities:E});warp('stiltway',500);tap('E');step(20);tap('E');step(40);tap('E');step(6);s=view();check('and the lantern can be laid down again while it burns',!!s.lamp.ember&&!s.lamp.held,s.lamp);
    let seed=11;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),K=['L','LJ','R','RJ','J','','A','LA','E','LE','LJE','S','LJD','RJD','LD','RJ','R'],far=[];
    for(let n=0;n<6;n++){await breathe();fresh({abilities:n%2?E:ALL});const r=['leanstair','hollowlamp'][n>>1&1];warp(r,r==='hollowlamp'?120:1400);let q='',left=0,x0=1e9,out='';for(let t=0;t<60*40;t++){if(left--<=0){q=K[R()*K.length|0];left=q.includes('E')?2:3+R()*28|0;}keys(q);step(1);if(t%300===0)await breathe();const s=view();if(s.room!==r){out=s.room;break;}x0=Math.min(x0,s.X);if(r==='leanstair'&&s.health<3)__px.set({health:5});if(!Number.isFinite(s.X)||s.Y>400){out='LOST';break;}if(s.tower?.over){out='WON';break;}}rel();far.push([r,Math.round(x0),view().tower?.stage??'',out]);}
    check('hands that press everything come to no harm that stays, and do not get through',far.every(v=>!['LOST','WON'].includes(v[3])&&(v[0]==='hollowlamp'||v[1]>1080)),far);
  };
  window.__tower={view,keys,rel,warp,fresh,play,until,tap,STAIR,ROUND};
  for(const [k,f] of [['1',first],['2',second],['3',third]])if(!part||part===k)try{await f();}catch(e){check('part '+k+' ran to its end',false,String(e.stack).slice(0,400));}
  rel();$('confirm-restart').click();
  return {pass:results.every(r=>r.pass),results};
})()
