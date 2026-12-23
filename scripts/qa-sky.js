// v4.0, the sky (docs/decisions/0028), played with real inputs: the leaf, the wind, the wall nothing else gets over, the
// bridge, the trial of the five chimes and what a fall costs, the skylight, the second heart, records old and new, and
// the places where there is no leaf (the deep, the long night). ?part=1..6 (4 and 5: the trial
// under an uneven thumb, many times over; 6: what breaks in on a flight)
(async()=>{
  const W=await import('/world.js'),SKY=await import('/sky.js'),{makeFly}=await import('/scripts/qa-fly.js');
  const state=()=>__px.state(),step=n=>__px.step(n),I=__px.input,$=id=>document.getElementById(id),results=[],part=new URLSearchParams(location.search).get('part'),breathe=()=>new Promise(r=>setTimeout(r));
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence});
  const ALL=['dash','double','glide'],G=W.GARDEN,rel=()=>I.releaseAll();
  const warp=(room,x,y=254,n=70)=>{rel();__px.set({warp:{room,x,y}});for(let k=0;k<n;k+=5)step(5);};
  const until=(f,max=300)=>{for(let k=0;k<max;k++){if(f(state()))return k;step(1);}return -1;};
  const F=makeFly({S:state,step,rel,tap:(a,n=2)=>I.tap(a,n)});
  const tapDash=()=>I.tap('dash',2);
  const fresh=(x={})=>{__px.set({abilities:ALL,seals:[],broken:[],chimed:false,health:5,...x});};
  __px.pause(true);$('confirm-restart').click();step(2);
  const first=async()=>{
    // ---- the way up, and the leaf
    await breathe();fresh({abilities:['dash','double']});warp('canopy',750,134);
    I.tap('jump',14);step(17);I.tap('jump',20);const up=until(s=>s.room==='glassroof',90);step(70);
    check('from the greenhouse ledge the wings lead up through the broken roof',up>0&&state().room==='glassroof'&&state().grounded&&state().health===5,{up,room:state().room,x:state().x,y:state().y});
    await breathe();warp('canopy',750,134);I.tap('interact',2);step(6);check('the stone where the seal lay says where it went',/떠올랐/.test($('toast').textContent),$('toast').textContent);
    // the wall: nothing but the wind goes over it
    let best=999;for(const x of [560,620,660,700,740]){await breathe();warp('glassroof',x);I.hold('right');for(const d of [10,14,18]){__px.set({teleport:[x,254]});step(3);I.tap('jump',16);step(d);I.tap('jump',16);step(12);I.tap('dash',2);for(let k=0;k<50;k++){step(1);best=Math.min(best,state().y);}}rel();}
    check('without the leaf no jump and no dash comes near the top of the wall',best+18>150&&state().x<776,{feet:best+18,x:state().x});
    rel();step(3);I.hold('jump');step(30);I.release('jump');step(2);I.hold('jump');step(30);check('... nor does the wind bear up one who has no leaf',!state().gliding,state().gliding);rel();
    await breathe();warp('glassroof',192,214,10);until(s=>s.abilities.includes('glide'),40);if(!state().abilities.includes('glide')){I.hold('left');until(s=>s.abilities.includes('glide'),60);rel();}
    check('the leaf is found on the west ledge',state().abilities.includes('glide'),state().abilities);
    // the leaf itself
    await breathe();warp('glassroof',300);rel();step(2);I.hold('jump');step(40);const held1=state().gliding;until(s=>s.grounded,80);rel();
    check('a held first jump is a jump and nothing else',!held1,held1);
    step(3);I.tap('jump',14);step(15);I.hold('jump');step(34);const a=state();step(20);const b=state(),v=(b.y-a.y)*3;check('after the wings the held jump opens the leaf, and it sinks at its own pace',a.gliding&&b.gliding&&Math.abs(v-SKY.GLIDE.sink)<6,{v,vy:b.vy});
    I.release('jump');step(8);const c=state();check('let go, it folds and the keeper falls',!c.gliding&&c.vy>SKY.GLIDE.sink+20,{vy:c.vy});
    I.hold('jump');step(12);check('held again, it opens again; it gives back no jump',state().gliding&&state().vy>0,{g:state().gliding,vy:state().vy});
    I.hold('down');step(2);check('down folds it',!state().gliding,1);rel();until(s=>s.grounded,90);
    // the wind and the wall
    await breathe();warp('glassroof',640);const got=F.fly([{x:648,up:92},{x:745,up:104,when:s=>s.grounded}]);
    check('the wind carries an open leaf up onto the ledge by the wall',got&&state().y===86,{got,x:state().x,y:state().y});
    // (Gemini) as the hint says it: one jump, the key held, up the column and out of its side
    {const x=state().x,y=state().y;warp('glassroof',640);step(3);I.hold('jump');until(s=>s.y+18<=94,200);I.hold('right');let shut=0;for(let k=0;k<120&&!state().grounded;k++){step(1);if(!state().gliding&&!state().grounded)shut++;}rel();check('one jump and the key held is enough: the leaf stays open out of the side of the wind',!shut&&state().y===86,{shut,x:state().x,y:state().y});warp('glassroof',640,254,10);__px.set({teleport:[x,y]});step(5);}
    F.steer(840);I.hold('right');until(s=>s.x>806&&s.grounded,160);rel();check('and over the wall',state().x>800&&state().grounded&&state().y===254,{x:state().x,y:state().y});
    F.fly([{x:880,up:92},{x:760,land:true}]);I.hold('left');until(s=>s.x<690&&s.grounded,160);rel();check('and back over it from the other side',state().x<700&&state().grounded,{x:state().x,y:state().y});
    // from the deep: no leaf
    await breathe();warp('deepdrain',300);I.tap('jump',14);step(15);I.hold('jump');step(30);check('in the deep the leaf does not open, and it says so',!state().gliding&&/잎이 펴지지/.test($('hint').textContent),$('hint').textContent);rel();
  };
  const second=async()=>{
    // ---- the bridge, both ways: the way alone (one who cannot be hurt is not noticed; play-day crosses it with every creature awake)
    const B=G.mistspan;
    await breathe();fresh();warp('mistspan',190);__px.set({invulnerable:true});
    const w=B.winds.map(q=>(q[0]+q[1])/2);
    const L1=F.fly([{x:w[0],up:122},{x:600,land:true}]),x1=state().x;F.walk(866);const L2=F.fly([{x:w[1],up:130},{x:1280,land:true}],{dash:true}),x2=state().x;F.walk(1364);const L3=F.fly([{x:w[2],up:104},{x:1660,land:true}]),x3=state().x;I.hold('right');until(s=>s.grounded&&s.y===254,200);rel();
    check('the bridge is flown from bank to bank',L1&&L2&&L3&&L1&&x1>536&&x2>1240&&x3>1592&&state().y===254,{L1,L2,L3,x1,x2,x3,y:state().y});
    F.walk(1700);step(2);const S1=F.fly([{x:1644,land:true}]);step(3);F.fly([{x:1604,land:true}]);const at=state();step(3);const R1=F.fly([{x:w[2],up:104},{x:1340,land:true}]);F.walk(1252);const R2=F.fly([{x:w[1],up:130},{x:850,land:true}]);const m=state().x;F.walk(552);const R3=F.fly([{x:w[0],up:122},{x:180,land:true}]);
    check('and back again',R1&&R2&&R3&&state().x<216,{S1,at:[at.x,at.y],R1,R2,R3,m,x:state().x});
    // the wall behind the third gap: without the wind no leaf gets over it
    // (the balance bot: this once measured nothing and passed) the leaf is folded inside the column, so the wind never bears; the dash early, in it, or after it
    {const [c0,c1]=B.winds[2],runs=[];for(const when of [1380,1450,1500]){await breathe();fresh();warp('mistspan',1360);let best=999,seen=0,borne=0,far=0,dashed=false;F.rise(1400);I.hold('right');
      for(let k=0;k<260&&!state().grounded;k++){const s=state(),mid=s.x+5;if(mid>c0-8&&mid<c1+8)I.release('jump');else I.hold('jump');if(!dashed&&mid>when){I.tap('dash',2);dashed=true;}step(1);const n=state();if(n.x<s.x-40)break;far=Math.max(far,n.x);if(n.gliding&&n.x+5>=c0&&n.x+5<=c1)borne++;if(n.x>1540){seen++;best=Math.min(best,n.y+18);}}
      rel();step(60);runs.push({seen,borne,best,far});}
    check('the wall behind the third gap is not cleared without the wind',runs.every(r=>r.borne===0&&r.far<1592)&&runs.some(r=>r.seen>0&&r.best>152&&r.best<999),runs);}
    // the bellowbloom hurts no one, and an open leaf rides on its breath
    const push=open=>{warp('mistspan',open?812:840,254,20);__px.set({invulnerable:false,health:5});const e=()=>state().enemies[0];until(()=>e().state==='windup',400);if(open){F.rise();}until(()=>e().state==='lunge',80);const x0=state().x;let k=0;while(e().state==='lunge'&&k++<70)step(1);const d=state().x-x0;rel();return {d:+d.toFixed(1),hp:state().health};};
    const p0=push(false);await breathe();const p1=push(true);check('its breath pushes, further with the leaf open, and hurts no one',p0.d>25&&p1.d>p0.d*1.2&&p0.hp===5,{p0,p1});
    // the glasswing: told, straight, stuck, soft
    await breathe();warp('mistspan',1010,174,10);__px.set({health:5,invulnerable:false});const e=()=>state().enemies[1],told=[];let hurt=0;for(let k=0;k<420&&!told.includes('stuck');k++){const s=e().state;if(told[told.length-1]!==s)told.push(s);if((s==='windup'&&e().timer<.2||s==='lunge')&&state().x>978)I.hold('left');else rel();step(1);if(state().health<5)hurt++;}
    rel();check('the glasswing sees, folds, throws itself and sticks where the keeper stood; a step aside is enough',told.join().includes('windup,lunge')&&e().state==='stuck'&&!hurt,{told,hurt,x:state().x});
    {const b=()=>state().enemies[0];await breathe();warp('mistspan',770,254,10);__px.set({invulnerable:true});I.tap('right',2);step(3);I.tap('attack',2);step(14);const s=b().state,hp=b().hp;step(150);check('a cut does not end the bellowbloom, it folds it up for a while',s==='flip'&&hp===1&&b().state!=='flip',{s,hp,now:b().state});}
    {warp('mistspan',1010,174,10);__px.set({invulnerable:false,health:6});until(()=>e().state==='stuck',500);const hp=e().hp;__px.set({teleport:[Math.round(e().x)-5-16,174]});I.tap('right',2);step(2);I.tap('attack',2);step(14);check('fast in the stone it takes a cut',e().hp<hp,{hp,now:e().hp});}
    // the thorns under the bridge
    await breathe();warp('mistspan',200);__px.set({health:5,invulnerable:false});I.hold('right');until(s=>s.health<5,120);rel();step(60);check('a fall into the thorns costs a heart and sets the keeper back on the bank',state().health===4&&state().x<216&&state().grounded,{h:state().health,x:state().x});
  };
  const third=async()=>{
    // ---- the nest: shut from below, shut over the belfry
    await breathe();fresh();warp('belfry',345,94,20);I.tap('jump',14);step(17);I.tap('jump',20);step(60);check('from the belfry the skylight is shut until the seal is won',state().room==='belfry'&&/지붕창/.test($('prompt').textContent+$('toast').textContent),{room:state().room,p:$('prompt').textContent});
    await breathe();warp('windnest',900);__px.set({health:5});I.hold('right');step(50);rel();step(20);const lid=state();check('inside the nest it holds the keeper over the way down',lid.room==='windnest'&&lid.y===254&&lid.x>990&&lid.health===5,{x:lid.x,y:lid.y});
    // ---- the trial
    await breathe();warp('windnest',545);I.tap('interact',2);step(4);check('the seal is held by the wind',state().seals.length===0&&/바람이 인장/.test($('toast').textContent),$('toast').textContent);
    F.walk(384);step(20);check('under the arch the picture holds still',state().trialView&&__lumen.view.locked,{v:state().trialView});
    I.tap('attack',2);step(20);check('a chime does not answer from the ground',state().trial.rung===0,state().trial);
    // a fall costs the act and nothing else
    F.fly([{x:384,tol:6,cut:G.windnest.windchimes[0],when:s=>s.trial.rung===1}]);const rung=state().trial.rung,h=state().health;until(s=>s.grounded,240);step(3);
    check('one who comes down begins the act again and loses nothing else',rung===1&&state().trial.rung===0&&state().trial.falls===1&&state().health===h&&state().trial.act===0,state().trial);
    // the ease after three falls
    const w0=state().trial.winds[0];__px.set({trial:{falls:3}});step(1);const w3=state().trial.winds[0];check('after three falls the columns are wider by half, and nobody is told',(w3[1]-w3[0])===1.5*(w0[1]-w0[0]),{w0,w3});__px.set({trial:{falls:0}});
    const tries=F.chimes(G.windnest);{let early=false;for(let k=0;k<70;k++){step(1);early=early||state().seals.includes('leaf');}check('the seal is not caught out of the air: it comes down first',!early,{early});}const saved=JSON.parse(localStorage.getItem('lumenfall.qa.v1'));check('the five are rung in two flights',!!tries&&!state().trial&&state().chimed,{tries});
    step(130);check('and it is saved before the seal is taken',saved.chimed===true&&!saved.seals.length,{chimed:saved.chimed,seals:saved.seals});
    until(s=>s.grounded,200);F.walk(560);step(30);check('the seal comes down and is taken by walking to it',state().seals.includes('leaf'),state().seals);
    F.walk(960);I.hold('right');const dn=until(s=>s.room==='belfry',120);rel();step(70);check('the skylight is open now, and lets the keeper down into the belfry unhurt',dn>0&&state().room==='belfry'&&state().grounded&&state().health===5,{dn,x:state().x,y:state().y});
    await breathe();warp('belfry',345,94,20);I.tap('jump',14);step(17);I.tap('jump',20);const upb=until(s=>s.room==='windnest',90);step(70);check('and from the belfry one climbs up through it',upb>0&&state().grounded&&state().room==='windnest'&&state().x>880,{upb,x:state().x});
    await breathe();warp('windnest',635);I.tap('interact',2);step(60);check('the light beside the stand leads home',state().room==='atrium',state().room);
    // ---- the record between
    await breathe();fresh({chimed:true});warp('windnest',300);check('one who rang them and left finds the seal free',!state().trial&&state().chimed,{t:state().trial});
    fresh();warp('windnest',300);__px.set({trial:{act:1,rung:2}});warp('mistspan',1500);warp('windnest',300);check('one who leaves in the middle begins the trial again',state().trial&&state().trial.act===0,state().trial);
    // ---- the loft and the second heart
    // (the map bot) wings and dash also come to the ledge: the seed sleeps for one without the leaf
    await breathe();fresh({abilities:['dash','double']});warp('seedloft',84,126,20);for(let k=0;k<120&&!$('prompt').textContent;k++)step(5);const asleep=/잠든 별씨/.test($('prompt').textContent);I.tap('interact',2);step(6);check('without the leaf the seed sleeps, and says what it asks for',asleep&&!state().abilities.includes('seedheart')&&state().hearts===5&&/잎새 활공을 익힌/.test($('toast').textContent),{p:$('prompt').textContent,t:$('toast').textContent,a:state().abilities});
    // (the map bot) set back on the ledge by the thorns, and off again at once: the leaf is not shut a second and a half later
    await breathe();fresh();warp('mistspan',150);I.hold('right');const hp0=state().health;until(s=>s.health<hp0,200);rel();step(1);{const hp=state().health;let shut=0,opened=false;I.hold('right');I.hold('jump');step(18);I.release('jump');step(1);I.hold('jump');for(let k=0;k<240&&!state().grounded;k++){step(1);if(state().gliding)opened=true;else if(opened&&!state().grounded&&state().y<230)shut++;}rel();check('off again at once after the thorns, the leaf stays open across the gap',opened&&!shut&&state().health===hp&&state().x>530,{opened,shut,hp:[hp,state().health],x:state().x});}
    // (the map bot) the map: where the keeper is, and the way that is still shut to a record with the seal and no leaf
    await breathe();fresh();warp('mistspan',100);I.tap('map',2);step(4);{const el=document.querySelector('.atlas-room.path.active'),gold=el&&getComputedStyle(el).borderTopColor;check('on the map a high room one stands in is gold',gold==='rgb(216, 183, 124)',{gold});check('... and no way is marked as shut',!document.querySelector('.atlas-gate'),null);}I.tap('map',2);step(4);
    fresh({abilities:['dash','double'],seals:['leaf']});warp('belfry',700);I.tap('map',2);step(4);check('the skylight of the belfry is marked ≋ for one without the leaf',document.querySelectorAll('.atlas-gate').length===1&&document.querySelectorAll('.atlas-connector.shut').length===1,document.querySelectorAll('.atlas-gate').length);I.tap('map',2);step(4);
    await breathe();fresh();warp('seedloft',600);__px.set({invulnerable:true});const lw=G.seedloft.winds.map(q=>(q[0]+q[1])/2);const ok=F.fly([{x:lw[0],up:150},{x:lw[1],up:76},{x:112,land:true}]);F.walk(90,4,120);step(10);check('over the thorns of the loft lies the second heart',ok&&state().hearts===6&&state().health===6,{ok,x:state().x,y:state().y,hearts:state().hearts});
    __px.set({abilities:['dash','double','stomp','heart','glide','seedheart'],health:7});step(5);__lumen.leaveToTitle();__lumen.start('day');step(20);check('with both hearts there are seven',state().hearts===7&&$('hearts').children.length===7,{h:state().hearts,n:$('hearts').children.length});
    // ---- a record of v3.9 with the leaf seal, and a finished one
    const old=x=>{__lumen.leaveToTitle();localStorage.removeItem('lumenfall.qa.v1.sky');localStorage.setItem('lumenfall.qa.v1',JSON.stringify({mode:'day',room:'canopy',checkpoint:[104,254],abilities:['dash','double'],seals:['leaf'],broken:[],gems:[],visited:['atrium','canopy'],ended:false,seconds:300,rev:(__lumen.save.rev||0)+50,...x}));__lumen.start('day');step(30);};
    old({});check('a v3.9 record keeps its leaf seal and its place',state().room==='canopy'&&state().seals.join()==='leaf'&&!state().abilities.includes('glide'),{r:state().room,s:state().seals});
    warp('windnest',300);check('... and finds no trial in the nest',!state().trial,state().trial);
    old({seals:['leaf','tide'],ended:true});check('a finished one stays finished',__lumen.save.ended&&state().seals.length===2,1);
    // ---- the map
    I.tap('map');step(3);{const box=$('atlas-rooms').getBoundingClientRect(),els=[...document.querySelectorAll('.atlas-room')].map(e=>e.getBoundingClientRect()),out=els.filter(b=>b.bottom>box.bottom+1||b.right>box.right+1||b.top<box.top-1).length;let over=0;els.forEach((a,i)=>els.forEach((b,j)=>{if(j>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)over++;}));check('eighteen rooms on the map, inside it and none over another',els.length===18&&!out&&!over,{rooms:els.length,out,over});}I.tap('map');step(3);
    // ---- the long night is as it was
    __lumen.leaveToTitle();__lumen.start('night');step(20);__px.set({warp:{room:'windnest',x:300,y:254}});step(10);const no=state().room;warp('canopy',750,134);__px.set({invulnerable:true});I.tap('jump',14);step(17);I.hold('jump');step(60);const g=state().gliding,r=state().room;rel();
    check('the long night has no high rooms, no leaf and five hearts',no!=='windnest'&&!g&&r==='canopy'&&state().hearts===5,{no,g,r,h:state().hearts});
    __lumen.leaveToTitle();for(const k of ['lumenfall.qa.v1','lumenfall.qa.night.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  };
  const sixth=async()=>{
    const N=G.windnest,over=()=>{warp('windnest',380);F.fly([{x:384,tol:6,cut:N.windchimes[0],when:s=>s.trial.rung===1}]);I.hold('jump');step(6);};
    const ptr=(a,type,id)=>document.querySelector(`[data-action=${a}]`).dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true}));
    // ---- a pause in the air, by the key and by the window
    await breathe();fresh();over();let a=state();I.tap('pause');step(3);step(120);let b=state();
    check('a pause holds the flight and the wind where they are',a.trial.rung===1&&b.trial.rung===1&&b.trial.falls===0&&Math.abs(b.y-a.y)<8,{a:[a.y,a.trial],b:[b.y,b.trial]});
    I.tap('pause');step(3);I.hold('jump');step(10);check('... and it goes on from there, without a fall counted',state().trial.falls===0&&state().trial.rung===1&&state().gliding,state().trial);
    window.dispatchEvent(new Event('blur'));step(4);check('when the window is left the jump is let go and the leaf folds',!state().gliding,state().gliding);
    I.hold('jump');step(12);check('held again, it opens again',state().gliding,{vy:state().vy});rel();until(s=>s.grounded,240);
    I.tap('map');step(60);I.tap('map');step(3);check('the map on the ground costs no fall',state().trial.falls===1,state().trial);
    // ---- leaving in the air, and coming back
    await breathe();over();__px.set({warp:{room:'mistspan',x:190,y:254}});step(5);const g=state();step(60);check('one who leaves in the air stands in the next room with the leaf folded',!g.gliding&&!state().trialView&&!__lumen.view.locked&&state().grounded,{g:g.gliding,v:state().trialView});rel();
    // ---- a page opened again in the middle
    await breathe();over();rel();__lumen.leaveToTitle();__lumen.start('day');step(40);warp('windnest',300);check('opened again in the middle, the trial stands at its beginning',state().trial.act===0&&state().trial.rung===0&&!state().chimed,state().trial);
    // ---- a wound does not leave the leaf open or shut for good
    await breathe();warp('mistspan',190);__px.set({health:5,invulnerable:false});F.rise(240);I.hold('jump');I.release('right');I.hold('right');I.release('jump');until(s=>s.health<5,200);rel();until(s=>s.grounded,60);step(60);const h=state();F.rise(150);check('after the thorns the leaf opens as before',h.health===4&&state().gliding,{h:h.health,g:state().gliding});rel();until(s=>s.grounded,240);
    // ---- two thumbs: one holds the jump, one steers; a thumb that is taken away folds it
    await breathe();warp('glassroof',300);ptr('jump','pointerdown',8);step(14);ptr('jump','pointerup',8);step(2);ptr('jump','pointerdown',8);ptr('right','pointerdown',7);step(44);const t1=state();ptr('attack','pointerdown',9);step(3);ptr('attack','pointerup',9);step(3);const t2=state();
    check('two thumbs fly: the jump held, the other steering, and a cut between',t1.gliding&&t1.x>330&&t2.gliding,{x:t1.x,g:[t1.gliding,t2.gliding]});
    ptr('jump','pointercancel',8);step(4);check('a thumb the phone takes away folds the leaf',!state().gliding,state().gliding);ptr('right','pointerup',7);rel();
    // ---- one thumb for the leaf and the blade: in the trial the leaf waits for it to come back (Gemini)
    await breathe();fresh();warp('windnest',380);ptr('jump','pointerdown',8);until(s=>s.y+18<200,200);ptr('jump','pointerup',8);ptr('attack','pointerdown',8);step(5);ptr('attack','pointerup',8);step(8);const one=state();ptr('jump','pointerdown',8);step(4);
    check('one thumb goes from the jump to the blade and back, and the leaf is still open',one.gliding&&one.trial.rung===1&&state().gliding,{g:[one.gliding,state().gliding],t:one.trial});ptr('jump','pointerup',8);step(40);check('... and folds when it does not come back',!state().gliding,state().gliding);rel();until(s=>s.grounded,200);
    // ---- the page of v3.9 (Codex): it drops what it does not know and writes the record back
    await breathe();fresh({abilities:['dash','double','stomp','glide','seedheart'],chimed:true});warp('windnest',300);{const K='lumenfall.qa.v1',s=JSON.parse(localStorage.getItem(K)),{chimed,...r}=s;__lumen.leaveToTitle();localStorage.setItem(K,JSON.stringify({...r,room:'atrium',checkpoint:[390,254],abilities:['dash','double','stomp'],seconds:s.seconds+30,rev:s.rev+9}));__lumen.start('day');step(20);
    check('what the sky gave comes back after a page of v3.9 wrote over it',state().abilities.includes('glide')&&state().abilities.includes('seedheart')&&state().chimed&&state().hearts===6,{a:state().abilities,c:state().chimed});}
    __lumen.leaveToTitle();__lumen.start('day');$('confirm-restart').click();step(5);__lumen.leaveToTitle();__lumen.start('day');step(10);check('a journey begun again does not have it',!state().abilities.includes('glide')&&!localStorage.getItem('lumenfall.qa.v1.sky'),state().abilities);
    // ---- a second window that is behind says so and does not write over the newer record
    await breathe();fresh({chimed:true});warp('windnest',300);const K='lumenfall.qa.v1',newer=JSON.parse(localStorage.getItem(K));newer.rev+=9;localStorage.setItem(K,JSON.stringify(newer));F.walk(555,5);step(30);
    check('a window that is behind does not write the seal over a newer record',JSON.parse(localStorage.getItem(K)).rev===newer.rev&&/다른 탭/.test($('save-state').textContent),{t:$('save-state').textContent});
    localStorage.removeItem(K);
  };
  // ---- how hard the trial is to an uneven thumb (numbers of a bot: they compare one tuning with another, no person was timed)
  const thumb=async seeds=>{
    const runs=[];for(const seed of seeds){await breathe();fresh();warp('windnest',300);let q=seed*7919%2147483647;const rnd=()=>(q=q*48271%2147483647)/2147483647;F.walk(384,12);runs.push(F.clumsy(G.windnest,rnd));}
    const done=runs.filter(Boolean),tries=done.map(r=>r.tries[0]+r.tries[1]).sort((a,b)=>a-b),secs=done.map(r=>r.seconds).sort((a,b)=>a-b);
    check('an uneven thumb rings all five, sooner or later',done.length===runs.length,{given_up:runs.length-done.length});
    results.push({name:'what the trial costs an uneven thumb (a bot)',pass:true,evidence:{says:'from the first column on, by a bot that knows where the next chime hangs: not a first visit',runs:runs.map(r=>r&&[...r.tries,r.seconds]),jumps:runs.map(r=>r&&r.jumps),takeoffs:runs.map(r=>r&&r.lifts),falls:runs.map(r=>r&&r.falls),aided:runs.map(r=>r&&r.aided),tries_middle:tries[tries.length>>1],tries_most:tries[tries.length-1],seconds_middle:secs[secs.length>>1],seconds_most:secs[secs.length-1]}});
  };
  for(const [k,f] of [['1',first],['2',second],['3',third],['4',()=>thumb([1,2,3,4,5,6,7,8])],['5',()=>thumb([11,12,13,14,15,16,17,18])],['6',sixth]])if(!part||part===k)try{await f();}catch(e){check('part '+k+' ran to its end',false,String(e.stack).slice(0,400));}
  rel();$('confirm-restart').click();
  return {pass:results.every(r=>r.pass),results};
})()
