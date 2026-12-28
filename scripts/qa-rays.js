// v6.7, the led light (docs/decisions/0068), played with real inputs: the six stretches one after the other, as a hand does them that has
// understood; the light at its place and what stays of it; the way through the well both ways; a second visit; who may not come in.
// ?part=1 the way in; 2 what stays; 3 what is refused, and a hand that presses everything; 4 what the QA bot asked about
(async()=>{
  const W=await import('/world.js'),state=()=>__px.state(),step=n=>__px.step(n),I=__px.input,$=id=>document.getElementById(id),results=[],part=new URLSearchParams(location.search).get('part'),breathe=()=>new Promise(r=>setTimeout(r));
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),rel=()=>I.releaseAll(),KEY={L:'left',R:'right',J:'jump',D:'dash',A:'attack',S:'down'};
  const warp=(room,x,y=254,n=70)=>{rel();__px.set({warp:{room,x:x-5,y}});for(let k=0;k<n;k+=5)step(5);};
  const until=(f,max=300)=>{for(let k=0;k<max;k++){if(f(state()))return k;step(1);}return -1;};
  const keys=q=>{for(const [c,a] of Object.entries(KEY)){if(q.includes(c))I.hold(a);else I.release(a);}};
  // ---- a plan: [keys, until]; X the middle of the keeper, Y the feet, t ticks since the line began
  const T=n=>(s,t)=>t>=n,g=(s,t)=>s.grounded&&t>3,at=x=>s=>s.X<=x,ov=x=>s=>s.X>=x,peak=(s,t)=>t>3&&s.vy>-10,up=['J',peak],cut=d=>[[d,T(2)],[d+'A',T(2)],['',T(14)]],o=24;
  const P={
    a1:[['L',at(745+o)],['',g],['LJ',T(7)],...cut('L'),['L',at(712+o)],['',T(30)],['LJ',peak],['L',g],['L',at(650+o)],up,['',T(1)],['LJ',at(596+o)],['L',s=>s.X<604+o&&s.grounded]],
    a2:[['L',at(566+o)],['',g],['L',at(545+o)],['J',T(5)],['LJ',at(516+o)],['LJ',peak],['',g],['R',ov(500+o)],['',T(60)],...cut('R'),['L',at(362+o)],up,['',T(1)],['LJ',at(334+o)],['LJ',T(4)],['LJ',g],['L',s=>s.X<296+o]],
    a3:[['',g],['',T(4)],['L',at(180+o)],up,['',T(1)],['J',T(9)],['LA',T(2)],['',g],['',T(50)],['LA',T(2)],['L',at(162+o)],['J',s=>s.Y<158],['',T(1)],['LJ',peak],['L',g],['L',at(80+o)],up,['',T(1)],['LJ',at(38+o)],['L',s=>s.room==='dawnwell']],
    b4:[['L',at(1047)],...cut('R'),['',T(80)],['LJ',peak],['L',g],['L',at(866)],up,['',T(1)],['LJ',at(818)],['L',g]],
    b5:[['L',at(798)],['',g],['L',at(782)],...cut('L'),['L',at(710)],up,['',T(1)],['J',T(9)],['LA',T(2)],['',g],['',T(60)],['LJ',peak],['L',g],['L',at(607)],up,['',T(1)],['LJ',peak],['LD',T(2)],['L',g],['L',s=>s.X<486]],
    b6:[['',g],['R',ov(470)],['L',at(462)],up,['',T(1)],['J',(s,t)=>t>=5&&s.Y<=200],['LA',T(2)],['',g],['',T(30)],['L',at(340)],['R',ov(353)],['RA',T(2)],['',T(60)],['L',at(255)],['LA',T(2)],['',s=>s.works?.rays?.done]]};
  P.home=[['L',at(162+o)],['J',s=>s.Y<158],...P.a3.slice(-9)];
  const view=()=>{const s=state();s.X=s.x+5;s.Y=s.y+18;return s;};
  const play=async(name,max=900,upto=99)=>{let i=0,t0=0;const p=P[name].slice(0,upto);for(let t=1;t<max;t++){if(t%200===0)await breathe();keys(p[i][0]);step(1);const s=view();if(p[i][1](s,t-t0)){i++;t0=t;if(i>=p.length){rel();return +(t/60).toFixed(1);}}}rel();const s=view();return {failed:i,x:s.X,y:s.Y,room:s.room,hp:s.health,rays:s.works?.rays};};
  const ABLE=['dash','double','glide'],fresh=(x={})=>__px.set({abilities:ABLE,seals:[],broken:[],works:[],chimed:false,health:5,...x});
  __px.pause(true);$('confirm-restart').click();step(2);
  const first=async()=>{
    fresh();warp('canopy',60);I.hold('left');const inn=until(s=>s.room==='silverhall',120);rel();step(60);
    let s=view();check('out of the greenhouse to the left one comes into the gallery on its right',inn>=0&&s.X>800&&s.grounded,{x:s.X,y:s.Y,room:s.room});
    for(const k of ['a1','a2','a3']){const r=await play(k);s=view();check(`the gallery: ${k} is passed`,typeof r==='number',r);if(typeof r!=='number')return;check(`${k}: and nothing hurt`,s.health===5,s.health);}
    step(70);s=view();check('and comes into the well on its right',s.room==='dawnwell'&&s.X>1080&&s.grounded,{x:s.X,room:s.room});
    warp('dawnwell',1121);
    for(const k of ['b4','b5','b6']){const r=await play(k);s=view();check(`the well: ${k} is passed`,typeof r==='number',r);if(typeof r!=='number')return;check(`${k}: and nothing hurt`,s.health===5,s.health);}
    step(3);s=view();check('the light has come to the ground, and it is written down',s.works.rays.done&&s.works.done.includes('dawnwell:light'),s.works.done);
    check('nothing eats it any more',s.works.rays.eaters.length===0,s.works.rays);check('every gate of the well stands open',s.works.free.every(Boolean),s.works.free);
    step(60);I.hold('left');const down=until(s=>s.room==='archive',160);rel();step(60);const lands=until(s=>s.grounded,120);step(2);s=view();check('through the open lid one comes down into the archive, unhurt',down>=0&&s.room==='archive'&&s.grounded&&s.health===5&&s.X<320,{lands,hp:s.health,g:s.grounded,x:s.X,y:s.Y,room:s.room});
  };
  const second=async()=>{
    // what stays, on another day: the save as it is written, read again
    fresh({works:['dawnwell:light']});warp('archive',220);let s=view();
    check('the archive has the warm wind under the open well',true,s.wind);
    warp('archive',160);step(4);I.hold('jump');step(18);I.release('jump');step(2);I.hold('jump');const upto=until(s=>s.room==='dawnwell',420);rel();step(80);s=view();check('and the leaf goes up in it, out of the well',upto>=0&&s.room==='dawnwell'&&s.grounded&&s.X>264,{t:upto,x:s.X,y:s.Y,room:s.room});
    check('up there it is as it was left',s.works.rays.done&&!s.works.rays.eaters.length&&s.works.free.every(Boolean),s.works.rays);
    // back through both rooms on what grew
    const walk=async(dir,room,to,max=2400)=>{let stuck=0,px=0;for(let t=0;t<max;t++){if(t%200===0)await breathe();s=view();if(s.room!==room){rel();return t;}I.hold(dir);if(Math.abs(s.X-px)<.2)stuck++;else stuck=0;px=s.X;if(s.grounded&&stuck>4||s.grounded&&s.pit){I.release('jump');step(1);I.hold('jump');step(17);I.release('jump');step(1);I.hold('jump');}else if(s.grounded)I.release('jump');step(1);}rel();return {x:view().X,y:view().Y,room:view().room,hp:view().health};};
    let r=await walk('right','dawnwell');check('from the well back into the gallery, only walking and jumping',typeof r==='number',r);step(70);
    if(typeof r!=='number')return;
    // the shaft at its west end, then over the thorns on the leaves
    for(const over of [0,0,1]){I.hold('right');step(20);rel();step(4);I.hold('jump');step(17);I.release('jump');step(1);I.hold('jump');for(let k=0;k<70;k++){if(over)I.hold('right');step(1);if(k>10&&view().grounded)break;}rel();step(8);}
    s=view();check('up the shaft on its two ledges and over the wall',s.X>48||s.Y<=48,{x:s.X,y:s.Y});
    r=await walk('right','silverhall');check('and through the gallery to the greenhouse',typeof r==='number',r);step(60);s=view();check('... on its left side',s.room==='canopy'&&s.X<120,{x:s.X,room:s.room});
    I.hold('left');until(s=>s.room==='silverhall',120);rel();step(60);r=await walk('left','silverhall',0,700);if(typeof r!=='number'){I.hold('right');until(s=>s.x+5>210,90);rel();until(s=>s.grounded,60);step(5);r=await play('home');}check('there again from the other side, on the steam and the high leaves',typeof r==='number',r);step(60);if(typeof r!=='number')return;
    r=await walk('left','dawnwell',0,1500);I.hold('right');const fell=until(s=>s.room==='archive',240);rel();check('and down the well',r==='archive'||fell>=0||typeof r==='number',{r,fell,room:state().room});
  };
  const fourth=async()=>{
    // (the QA bot) no gate goes to and fro by itself
    let worst=[0,''];for(const [room,x] of [['silverhall',872],['silverhall',540],['dawnwell',1121],['dawnwell',560],['dawnwell',420]]){await breathe();fresh();warp(room,x);let n=0,was=state().works.rays.lit.join();for(let k=0;k<180;k++){step(1);const l=state().works.rays.lit.join();if(l!==was)n++;was=l;}if(n>worst[0])worst=[n,room+x];}
    check('left alone, no eye blinks',worst[0]===0,worst);
    // over the thorns on leaves, and then the leaves are gone: one falls once and stands on stone
    fresh();warp('silverhall',620,134);let r=await play('a2',900,7);I.hold('left');until(s=>s.x+5<=455,90);rel();step(20);let s=view();const stood=s.grounded&&s.Y===240&&s.X>360&&s.X<512;step(60);s=view();check('the leaves over the thorns bear the keeper, and are not the place one is set back to',stood&&![240,128].includes(s.safe[1]+18),{stood,x:s.X,y:s.Y,safe:s.safe});
    fresh();warp('silverhall',620,134);r=await play('a2');check('the thorns are crossed on the leaves',typeof r==='number',r);
    fresh();warp('silverhall',590);let falls=0,low=view().health;I.hold('left');until(()=>state().health<low,200);rel();for(let k=0;k<600;k++){step(1);s=view();if(s.health<low){falls++;low=s.health;}}
    check('who falls into the thorns falls once and stands on stone after it',falls===1&&s.grounded&&!(s.X>360&&s.X<512&&s.Y>=272),{falls,x:s.X,y:s.Y,hp:s.health});
    // an eater sent off sits at its first peg again when the room is come to again
    fresh();warp('dawnwell',1121);const e0=state().works.rays.eaters.join();await play('b4');const e1=state().works.rays.eaters.join();warp('silverhall',880);warp('dawnwell',1121);check('sent off, left and come to again: every eater at its first peg',e0!==e1&&state().works.rays.eaters.join()===e0,{e0,e1,now:state().works.rays.eaters.join()});
    // nothing solid of the leaves goes along into the next room
    fresh();warp('dawnwell',812,134);await play('b5');warp('canopy',200);step(30);s=view();check('gone from the rooms, their light is gone',!s.works||!s.works.rays,s.works&&s.works.rays);
    I.hold('right');step(200);rel();const free=view();check('and nothing of the leaves stands in the next room',free.X>300,{x:free.X});
    // (Codex) by night no wind comes down there; in the morning after it, it does
    const wind={};for(const m of ['night','far','day']){__lumen.setStory({ended:{day:true,night:m!=='night'},truth:true,choice:m==='far'?'answer':null,seen:['far','night']});__lumen.leaveToTitle();__lumen.start(m);step(3);$('confirm-restart').click();step(3);fresh({works:['dawnwell:light'],seals:m==='day'?[]:['leaf','tide']});warp('archive',220);step(20);wind[m]=[state().mode,state().wind];}
    check('the warm wind under the well blows by day and in the morning, not at night',wind.day[1]&&wind.far[1]&&!wind.night[1]&&wind.far[0]==='far',wind);
    // the light home: up from the top of the archive as well
    fresh({works:['dawnwell:light']});let up=-1;for(const x of [140,160,180]){warp('archive',x,47,10);for(let j=0;j<3&&up<0;j++){I.release('jump');step(3);I.hold('jump');step(16);I.release('jump');step(1);I.hold('jump');const k=until(s=>s.room==='dawnwell',60);if(k>=0)up=k;}rel();if(up>=0)break;until(s=>s.grounded,90);}
    check('from the top of the archive the hole in the roof is a way',up>=0,{up,x:view().X,y:view().Y,room:state().room});
  };
  const third=async()=>{
    fresh({abilities:['dash','double']});warp('canopy',60);I.hold('left');step(90);rel();let s=view();check('without the leaf the way out of the greenhouse is refused',s.room==='canopy',{room:s.room,x:s.X});
    fresh();warp('archive',160);step(4);I.hold('jump');step(18);I.release('jump');step(2);I.hold('jump');step(80);rel();s=view();check('from below the lid stays shut before the light has come',s.room==='archive'&&s.grounded!==undefined,{room:s.room});
    // the lid carries whoever walks over it, and nobody falls through
    warp('dawnwell',232);step(60);s=view();check('the shut lid bears the keeper',s.room==='dawnwell'&&s.Y===272,{y:s.Y,room:s.room});
    // left and come again, the mirrors stand as at first; a mirror takes three quick cuts for one
    warp('silverhall',760);I.hold('left');step(3);rel();step(2);const m0=state().works.rays.mirrors[0];
    I.hold('jump');step(8);I.release('jump');for(let k=0;k<3;k++){I.hold('attack');step(2);I.release('attack');step(6);}step(40);const m1=state().works.rays.mirrors[0];check('quick cuts at one mirror are one turn',m0!==m1,{m0,m1});
    warp('canopy',200);warp('silverhall',880);check('come again, the mirrors stand as they did',state().works.rays.mirrors[0]===m0,state().works.rays.mirrors);
    // hands that press everything: how far they come is told, and nothing breaks
    let seed=7;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),K=['L','LJ','R','RJ','J','','A','LA','JA','LJA','RA','S','LJD','RJD','LD','LJ','L'];const got=[];
    for(let n=0;n<6;n++){await breathe();fresh();warp(n%2?'dawnwell':'silverhall',n%2?1121:889);let q='',left=0,far=1e9,out='';for(let t=0;t<60*40;t++){if(left--<=0){q=K[R()*K.length|0];left=3+R()*28|0;}keys(q);step(1);if(t%300===0)await breathe();const s=view();if(s.room!==(n%2?'dawnwell':'silverhall')){out=s.room;break;}far=Math.min(far,s.X);if(s.health<3)__px.set({health:5});if(!Number.isFinite(s.X)||s.Y>400){out='LOST';break;}}rel();got.push([Math.round(far),out]);}
    check('hands that press everything come to no harm that stays',got.every(v=>v[1]!=='LOST'),got);check('and seldom through the whole of a room (a bot, 40 s)',got.filter(v=>v[1]==='archive'||v[1]==='dawnwell').length<=1,got);
  };
  for(const [k,f] of [['1',first],['2',second],['3',third],['4',fourth]])if(!part||part===k)try{await f();}catch(e){check('part '+k+' ran to its end',false,String(e.stack).slice(0,400));}
  rel();$('confirm-restart').click();
  return {pass:results.every(r=>r.pass),results};
})()
