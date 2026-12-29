// v6.8, the light that is laid down (docs/decisions/0069), played with real inputs. ?part=1 the three stretches of each room, there and back;
// 2 the mother of the nests, won, lost and won again; 3 what the lantern does at the edges; 4 what stays, who may not come in, hands that press everything
(async()=>{
  const W=await import('/world.js'),N=await import('/nest.js'),state=()=>__px.state(),step=n=>__px.step(n),I=__px.input,$=id=>document.getElementById(id),results=[],Q=new URLSearchParams(location.search),part=Q.get('part'),breathe=()=>new Promise(r=>setTimeout(r));
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),rel=()=>I.releaseAll(),KEY={L:'left',R:'right',J:'jump',D:'dash',A:'attack',S:'down',E:'interact'};
  const view=()=>{const s=state();s.X=s.x+5;s.Y=s.y+18;s.g=s.grounded;return s;};
  const warp=(room,x,y=254,n=70)=>{rel();__px.set({warp:{room,x:x-5,y}});for(let k=0;k<n;k+=5)step(5);};
  const until=(f,max=300)=>{for(let k=0;k<max;k++){if(f(view()))return k;step(1);}return -1;};
  const keys=q=>{for(const [c,a] of Object.entries(KEY)){if(q.includes(c))I.hold(a);else I.release(a);}};
  const tap=(q,n=2)=>{keys(q);step(n);rel();step(1);};
  // ---- a plan: [keys, until]; X the middle of the keeper, Y the feet, t ticks since the line began
  const T=n=>(s,t)=>t>=n,g=(s,t)=>s.g&&t>3,at=x=>s=>s.X<=x,ov=x=>s=>s.X>=x,peak=(s,t)=>t>3&&s.vy>-10,n=['',T(1)],up=['J',peak],E=['E',T(2)],WK=(s,i)=>s.works.dark.walkers[i],home=s=>s.lamp.held,dbl=(d,stop)=>[up,n,['J',peak],[d,stop||g]];
  const P={
    a1:[['R',ov(990)],['',g],E,['L',at(842)],['',g],...dbl('L',at(812)),['',g],...dbl('L',at(775)),['',g],E,['',home],['',T(20)],['L',T(90)]],
    a2:[['R',T(3)],E,['L',at(534)],['',g],...dbl('L',at(504)),['',g],['',T(5)],up,n,['J',T(8)],['JE',T(2)],['LJ',T(14)],['LJD',T(3)],['LJ',T(60)]],
    a3:[['L',at(272)],['',T(8)],E,['',T(30)],['L',at(239)],['',T(10)],['J',T(8)],['LJ',T(12)],['L',T(14)],['J',T(8)],['LJ',T(8)],['L',T(14)],['J',T(8)],['LJ',T(8)],['L',T(14)],['J',T(8)],['LJ',T(8)],['L',T(14)],['J',T(8)],['LJ',T(12)],['L',T(60)]],
    b1:[['',s=>WK(s,0)[0]<972],['L',s=>Math.abs(s.X-WK(s,0)[0])<26],['',g],...dbl('L',s=>s.X<=WK(s,0)[0]+4),['',g],...dbl('L',T(60))],
    b2:[['L',at(558)],['L',T(2)],['',g],['',s=>WK(s,1)[0]<592&&!WK(s,1)[1]],['R',ov(578)],['',g],['',T(6)],...dbl('R',s=>s.X>=WK(s,1)[0]-6),['',g],['',T(5)],['L',s=>s.X<=WK(s,1)[0]-4],['LJ',peak],['L',T(1)],['LJ',peak],['L',T(90)]],
    b3:[['L',at(330)],['',T(6)],E,['',s=>s.works.dark.birds[0]==='nest'],['',T(20)],['L',at(128)],['',T(10)],...dbl('',g),['',T(3)],...dbl('',g),['',T(3)],up,n,['LJ',peak],['L',T(40)]],
    ar:[['L',at(26)],['',g],...dbl('R',ov(58)),['',g],up,n,['RJ',peak],['R',ov(124)],['',g],['R',ov(210)],['',g],['',T(4)],E,['',T(20)],['R',ov(276)],['',T(12)],...dbl('R',ov(312)),['',g],['',T(4)],...dbl('R',ov(356)),['',g],E,['',home],['',T(20)],['R',ov(480)],['',g],
      ['R',ov(530)],['',g],E,['',T(20)],['R',ov(660)],['',g],['',T(4)],...dbl('R',ov(690)),['',g],['',T(4)],...dbl('R',ov(730)),['',g],E,['',home],['',T(20)],['R',T(200)]],
    br:[['L',at(26)],['',g],...dbl('',g),...dbl('',g),['',T(4)],up,n,['RJ',peak],['R',ov(84)],['',g],['R',ov(258)],['',g],E,['R',ov(412)],['',T(20)],...dbl('R',ov(452)),['',g],['',T(4)],...dbl('R',ov(496)),['',g],E,['',home],['R',ov(676)],['',g],E,['R',ov(812)],['',T(20)],...dbl('R',ov(866)),['',g],['',T(4)],up,n,['RJ',peak],['R',ov(890)],['',g],E,['',home],['R',T(240)]]};
  const GO={a1:['shadecourt',900,s=>s.X<730&&s.g],a2:['shadecourt',700,s=>s.X<436&&s.g],a3:['shadecourt',330,s=>s.X<180&&s.g],b1:['stiltway',1228,s=>s.X<930&&s.g],b2:['stiltway',860,s=>s.X<512&&s.g&&s.Y<=160||s.X<440],b3:['stiltway',460,s=>s.X<84&&s.g],ar:['shadecourt',40,s=>s.X>980],br:['stiltway',40,s=>s.X>1220]};
  const ALL=['dash','double','stomp','glide','lantern'],fresh=(x={})=>__px.set({abilities:ALL,seals:[],broken:[],works:['dawnwell:light'],chimed:false,health:5,nestKept:{done:0,spent:[false,false,false]},...x});
  const play=async(name,max=1800)=>{const [room,x,goal]=GO[name];fresh();warp(room,x,254,20);let i=0,t0=0;const p=P[name];for(let t=1;t<max;t++){if(t%200===0)await breathe();keys(p[i][0]);step(1);const s=view();if(goal(s)){rel();return +(t/60).toFixed(1);}if(s.room!==room)break;if(p[i][1](s,t-t0)){i++;t0=t;if(i>=p.length)break;}}rel();const s=view();return {failed:i,x:s.X,y:s.Y,room:s.room,hp:s.health,lamp:s.lamp,dark:s.works?.dark};};
  // ---- the fight, by hands that have understood it: lay it down, go out of the light, wait until she sits, call it back
  const hand=(m={d:0,slow:.4,q:''})=>s=>{
    // (the stones on the floor are hopped over: one jump, held)
    const q=mind(s,m),f=/[LR]/.test(q);if(f&&s.g&&Math.abs(s.X-(m.px??-99))<.3)m.hop=16;m.px=s.X;return m.hop-->0&&!q.includes('J')?q+'J':q;};
  const mind=(s,m)=>{
    const M=s.mother,L=s.lamp,go=x=>s.X<x-4?'R':s.X>x+4?'L':'';
    if((M.state==='draw'&&M.t>.35||M.state==='dive')&&s.g&&m.d<=0){m.d=14;m.q=s.X>380?'L':'R';}
    if(m.d-->0)return m.q+(m.d>11?'D':'');
    const f=M.feathers.find(f=>!f[3]&&Math.abs(f[0]-s.X)<16&&f[2]>.3);if(f)return f[0]>s.X&&s.X>40?'L':'R';
    if(M.over)return '';
    const press=()=>{if(m.e){m.e=0;return '';}m.e=1;return 'E';};
    if(L.held)return ['roam','rise','skid'].includes(M.state)&&s.g?press():'';
    const at=M.nest>=0?W.WORLD.coldnest.nest.nests[M.nest]:null,sits=M.state==='nest'&&M.t>m.slow;
    // the third time she is quick: only stone takes the light away fast enough
    if(at&&M.done>=2){const dir=go(at[0]<200?244:at[0]>560?516:476);if(sits&&!dir&&s.g)return press();m.e=0;return dir;}
    if(at){const x=at[0]>380?90:at[0]<300?670:at[0]+(s.X>at[0]?250:-250),dir=go(x);if(sits&&Math.abs(s.X-at[0])>165)return press()+dir;m.e=0;return dir;}
    m.e=0;return go(L.x>380?L.x-200:L.x+200);};
  const fight=async(h,stop,max=60*90)=>{const seen={};for(let t=1;t<max;t++){if(t%150===0)await breathe();const s=view();if(s.mother)seen[s.mother.state]=(seen[s.mother.state]||0)+1;if(stop(s)){rel();return {t:+(t/60).toFixed(1),hp:s.health,done:s.mother?.done,seen};}keys(h(s));step(1);}rel();const s=view();return {failed:true,hp:s.health,mother:s.mother,x:s.X,lamp:s.lamp,seen};};
  window.__dark={hand,fight,view,keys,rel,warp,fresh,play,until,tap};if(Q.get('film'))return {pass:true,results};
  __px.pause(true);$('confirm-restart').click();step(2);
  const first=async()=>{for(const k of Object.keys(P)){const r=await play(k),s=view();check(`${GO[k][0]}: ${k} is passed`,typeof r==='number',r);check(`${k}: and nothing hurt`,s.health===5,s.health);}};
  const second=async()=>{
    fresh();warp('coldnest',724);let s=view();check('she sleeps as long as nobody comes far in',s.mother&&s.mother.state==='sleep'&&!s.mother.on,s.mother);
    I.hold('left');const woke=until(s=>s.mother.on,120);rel();check('further in, she wakes',woke>=0,woke);
    // from the first moment only standing still: the fight is lost, and begun again with nothing to walk
    let r=await fight(()=>'',s=>s.fallen>0||s.falls>0,60*60);s=view();check('who only stands there is struck down',!r.failed,r);step(90);s=view();check('and stands at the door of the same room again, whole',s.room==='coldnest'&&s.health===5&&s.X>600&&s.lamp.held,{x:s.X,hp:s.health,room:s.room,mother:s.mother});
    I.hold('left');until(s=>s.mother.on,120);rel();
    r=await fight(hand(),s=>s.mother.done===1);check('the light called back shuts the first nest over her',!r.failed,r);
    // lost with one nest shut: it stays shut
    __px.set({health:1});r=await fight(()=>'',s=>s.mother.state==='sleep'||s.X>690&&s.health===5,60*60);step(60);s=view();check('lost after the first nest, that nest stays shut',!r.failed&&s.mother.done===1&&s.mother.spent.filter(Boolean).length===1,{r,m:s.mother});
    I.hold('left');until(s=>s.mother.on,120);rel();
    r=await fight(hand(),s=>s.mother.over);s=view();check('twice more, and she is too tired to be afraid',!r.failed,r);if(r.failed)return;
    check('she is not dead: she lies in her nest',s.mother.state==='bound'&&s.mother.over,s.mother);
    // the warmth
    if(!view().lamp.held){tap('E');until(s=>s.lamp.held,200);}
    warp('stiltway',1228);warp('coldnest',724);s=view();check('gone away and come again, she still lies there and waits',s.mother.over&&s.mother.state==='bound'&&s.mother.warm<0,s.mother);
    const at=s.mother.x,top=s.mother.y+14,climb=async()=>{
      // from the floor beside the low nests, from the stone under the middle one
      const to=at<200?82:at>560?678:452,walk=()=>{let px=-99,hop=0;for(let t=0;t<900;t++){const v=view();if(Math.abs(v.X-to)<5&&v.g)return;if(v.g&&Math.abs(v.X-px)<.3)hop=16;px=v.X;keys((v.X<to?'R':'L')+(hop-->0?'J':''));step(1);}};
      for(let k=0;k<4;k++){walk();rel();step(8);keys('J');step(17);rel();step(1);keys('J');for(let t=0;t<70;t++){step(1);if(t>12)keys(at>to?'R':'L');if(view().g&&t>8)break;}rel();step(20);if(Math.abs(view().Y-top)<3)return true;}return false;};
    const upon=await climb();check('one can climb to her with the lantern',upon,{x:view().X,y:view().Y,at,top});step(10);const sign=!$('prompt').hidden;tap('E');const warm=until(s=>s.mother.warm>=0,200);s=view();check('beside her there is a sign, and the lantern is hers',sign&&warm>=0,{sign,warm,x:s.X,m:s.mother,lamp:s.lamp});
    step(200);s=view();check('it is written down, and the keeper has the lantern again',s.works.done.includes('coldnest:warm')&&s.lamp.held,{w:s.works.done,l:s.lamp});
    warp('stiltway',1228);const d1=state().works.dark;step(120);const d2=state().works.dark;check('in the other rooms the roots stay as ledges and the walkers sleep',d2.walkers.every(w=>w[1])&&d1.walkers.join()===d2.walkers.join(),{d1,d2});
    warp('coldnest',724);step(60);s=view();check('come again, she sits on her warm nest and nobody fights',s.mother.state==='warm'&&!s.mother.on,s.mother);I.hold('left');step(120);rel();check('... however far one comes in',!view().mother.on,view().mother);
  };
  const third=async()=>{
    fresh();warp('shadecourt',980);tap('E');let s=view();check('a tap lays it down',!s.lamp.held,s.lamp);step(30);const y=view().lamp.y;check('it stands on the ground',y===266,view().lamp);
    I.hold('left');step(60);rel();step(10);s=view();const far=Math.abs(s.X-s.lamp.x);tap('E');const back=until(s=>s.lamp.held,120);check('a second tap calls it back',far>80&&back>=0&&back<60,{far,back});
    // through a door it comes along
    warp('shadecourt',1000);tap('E');I.hold('right');const out=until(s=>s.room!=='shadecourt',200);rel();step(40);s=view();check('into another room it comes along',out>=0&&s.lamp.held,{out,room:s.room,l:s.lamp});
    // too far, it comes by itself
    fresh();warp('shadecourt',980);tap('E');I.hold('right');const a=until(s=>s.lamp.held,300);rel();check('left too far behind it comes by itself',a>0,{a,x:view().X});
    // struck while it lies there: it stays, and the keeper does too
    fresh();warp('stiltway',1140);tap('E');step(20);s=view();check('laid down, the keeper beside it is in its light',!s.lamp.held&&!s.unseen,{u:s.unseen,l:s.lamp});I.hold('left');const dk=until(s=>s.unseen,200);rel();check('out of its light the keeper is dark',dk>0,{dk,x:view().X});
    // roots never close on the keeper
    let worst=0;fresh();warp('stiltway',645);for(const d of ['','L','R','']){tap('E');keys(d);step(40);rel();tap('E');step(60);s=view();if(!Number.isFinite(s.X)||s.Y>330)worst++;}check('roots that close leave the keeper where they stand',worst===0&&s.health===5,{x:s.X,y:s.Y,hp:s.health});
    // falling into the hole with it laid down
    fresh();warp('shadecourt',700);tap('E');step(10);I.hold('left');for(let k=0;k<400&&view().room==='shadecourt';k++)step(1);rel();step(120);s=view();check('whoever walks on without it is not lost',s.Y<=272&&Number.isFinite(s.X),{x:s.X,y:s.Y,l:s.lamp,hp:s.health,room:s.room});
    // while something is near: the tap looks at it, held it lays the lantern down
    const L=W.WORLD.shadecourt.lore?.[0];if(L){fresh();warp('shadecourt',L.x,L.y-18);I.hold('interact');step(30);rel();step(2);s=view();check('beside a thing to look at, holding the key lays it down',!s.lamp.held,{l:s.lamp,x:s.X});}
  };
  const fourth=async()=>{
    fresh({works:[]});warp('dawnwell',60);I.hold('left');step(120);rel();let s=view();check('before the light has come to the well its west is shut',s.room==='dawnwell',{room:s.room,x:s.X});
    fresh();warp('dawnwell',60);I.hold('left');const o=until(s=>s.room==='shadecourt',160);rel();step(60);s=view();check('after it, one comes into the court on its right',o>=0&&s.X>1030&&s.grounded,{o,x:s.X,room:s.room});
    for(const [a,b,x] of [['shadecourt','stiltway',1200],['stiltway','coldnest',690]]){fresh();warp(a,30,a==='shadecourt'?47:47);I.hold('left');const k=until(s=>s.room===b,160);rel();step(60);s=view();check(`${a} leads into ${b}, out by its right`,k>=0&&s.X>x&&s.grounded,{k,x:s.X,y:s.Y,room:s.room});}
    // by night the lantern stays on the back
    const got={};for(const m of ['night','far','day']){__lumen.setStory({ended:{day:true,night:m!=='night'},truth:true,choice:m==='far'?'answer':null,seen:['far','night']});__lumen.leaveToTitle();__lumen.start(m);step(3);$('confirm-restart').click();step(3);fresh({seals:m==='day'?[]:['leaf','tide']});warp(m==='night'?'shadecourt':'archive',220);step(20);tap('E');got[m]=[state().mode,state().room,state().lamp.held];}
    check('at night it stays on the back; by day it is laid down',got.night[2]&&!got.day[2],got);
    let seed=7;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),K=['L','LJ','R','RJ','J','','A','LA','E','LE','LJE','S','LJD','RJD','LD','LJ','L'],far=[];
    for(let n=0;n<6;n++){await breathe();fresh();const r=['shadecourt','stiltway','coldnest'][n%3];warp(r,r==='coldnest'?724:1228);let q='',left=0,min=1e9,out='';for(let t=0;t<60*30;t++){if(left--<=0){q=K[R()*K.length|0];left=q.includes('E')?2:3+R()*28|0;}keys(q);step(1);if(t%300===0)await breathe();const s=view();if(s.room!==r){out=s.room;break;}min=Math.min(min,s.X);if(s.health<3)__px.set({health:5});if(!Number.isFinite(s.X)||s.Y>400){out='LOST';break;}if(s.mother?.over){out='WON';break;}}rel();far.push([r,Math.round(min),out]);}
    check('hands that press everything come to no harm that stays, and do not get through',far.every(v=>!['LOST','WON'].includes(v[2])),far);
  };
  for(const [k,f] of [['1',first],['2',second],['3',third],['4',fourth]])if(!part||part===k)try{await f();}catch(e){check('part '+k+' ran to its end',false,String(e.stack).slice(0,400));}
  rel();$('confirm-restart').click();
  return {pass:results.every(r=>r.pass),results};
})()
