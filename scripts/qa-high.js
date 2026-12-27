// What the four rooms over the greenhouse ask (v5.10, docs/decisions/0053), answered in the actual app at ?test=1 with real
// inputs. Warps only set the keeper down in the room.
(async()=>{
  const W=await import('/world.js'),I=__px.input,S=()=>__px.state(),K=()=>S().works,save=()=>__lumen.save,$=id=>document.getElementById(id),results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});},breathe=()=>new Promise(r=>setTimeout(r,0));
  const step=(n=1)=>__px.step(n),rel=()=>I.releaseAll(),x=()=>S().x+5,feet=()=>S().y+18,has=id=>save().gems.includes(id);
  const until=(f,n)=>{for(let k=0;k<n;k++){if(f())return k+1;step();}return f()?n+1:0;};
  const warp=(room,X,F=272)=>{rel();__px.set({warp:{room,x:X-5,y:F-18},health:5,invulnerable:false});step(80);};
  const fresh=(more={})=>{rel();__lumen.forgetStory();__lumen.leaveToTitle();__lumen.setStory({seen:['opening','day']});__lumen.start('day');step(3);$('confirm-restart').click();step(5);__px.set({abilities:['dash','double','stomp','glide'],...more});};
  const go=d=>{I.release(d>0?'left':'right');I.hold(d>0?'right':'left');},stand=()=>{I.release('left');I.release('right');};
  const to=(tx,n=300,tol=3)=>{const ok=until(()=>{if(Math.abs(tx-x())<=tol)return true;go(tx-x());return false;},n);stand();return ok;};
  /** Steer to a column and hang in it with the leaf open; true once the feet are at `up`. */
  const ride=(tx,up,n=260)=>{const ok=until(()=>{if(Math.abs(tx-x())<=4)stand();else go(tx-x());return feet()<=up;},n);stand();return ok;};
  const wings=()=>{I.hold('jump');step(18);I.release('jump');step(2);I.hold('jump');};
  __px.pause(true);

  // ---- the eaves: through the pinwheel in the air, into the wind it lets out, in at the grille
  const eaves=late=>{warp('glassroof',452-30);I.hold('left');I.hold('jump');step(9);I.tap('dash',2);const t=until(()=>K().vents[0]>=.5,30);I.release('jump');stand();until(()=>!K().dash,40);step(1+late);I.hold('jump');
    const top=until(()=>{if(Math.abs(332-x())<=4)stand();else go(332-x());return feet()<=104;},200);go(-1);until(()=>has('canopy:6')||feet()>140,60);rel();step(30);return {t,top,late,got:has('canopy:6'),free:K().free[0],feet:feet(),x:x()};};
  fresh();warp('glassroof',400);check('eaves: the grate is shut and the wind lies under it',K().vents[0]===0&&!K().free[0],K());
  {const a=eaves(0);check('eaves: through the pinwheel, up on the wind it lets out, and in at the grille',a.got&&a.free&&a.feet===112,a);
    until(()=>K().vents[0]===0,400);check('eaves: the grille stays open for good, the grate does not',K().free[0]&&K().vents[0]===0&&save().works.includes('glassroof:0'),K());
    to(320,200);until(()=>S().grounded,200);check('eaves: and one walks out of it again',feet()===272,{feet:feet(),x:x()});}
  {const L=[];for(const late of [12,24,30]){await breathe();fresh();L.push(eaves(late));}check('eaves: a thumb half a second late still makes it',L.every(a=>a.got),L);}
  // the wind that always blows in the east half carries one as high as the cell: its grille is shut
  {await breathe();fresh();const L=[];for(const dash of [0,1]){warp('glassroof',648);step(3);I.hold('jump');until(()=>feet()<=84,240);go(-1);step(12);I.release('jump');step(1);I.hold('jump');step(24);if(dash)I.tap('dash',2);let near=1e9;for(let k=0;k<330&&!S().grounded;k++){step();near=Math.min(near,Math.hypot(x()-256,feet()-104));}L.push({dash,near:Math.round(near),x:x(),feet:feet()});rel();}
    check('eaves: from the other wind one comes to the shut grille and no further',!has('canopy:6')&&L.some(a=>a.near<70),L);}

  // ---- the bridge: the flower blows to where one stands; from the east its breath turns the wheel in its niche
  const G=646,span=(at,late=0)=>{warp('mistspan',at);const t=until(()=>{if(x()>874)go(-1);else stand();return K().vanes[0]>0;},600);stand();step(late);go(-1);step(4);I.tap('dash',2);
    until(()=>x()<G+8,240);stand();step(2);I.hold('jump');
    const top=until(()=>{if(Math.abs(G-x())<=5)stand();else go(G-x());return feet()<=104||S().grounded&&K().vents[0]<.5;},300);go(1);until(()=>has('belfry:5')||feet()>140,60);rel();step(20);return {at,late,t,top,got:has('belfry:5'),feet:feet(),x:x(),left:K().vanes[0]};};
  await breathe();fresh();{const a=span(840);check('bridge: called to the east, the breath turns the wheel in its niche, and there is time to come back and ride',a.got&&K().free[0],a);}
  {const L=[];for(const [at,late] of [[820,0],[866,20],[846,36]]){await breathe();fresh();L.push(span(at,late));}check('bridge: from other places, and over half a second late',L.every(a=>a.got),L);}
  // whoever only crosses, at a run and with the wings held, opens nothing and is lifted by nothing
  {const L=[];for(const from of [545,560,585,622]){await breathe();fresh();warp('mistspan',from);let turned=0,lifted=0;I.hold('right');for(let k=0;k<560&&x()<1040;k++){if(x()>862&&S().grounded&&x()<884){wings();}step();turned=Math.max(turned,K().vanes[0]);if(S().gliding&&K().vents[0]>.5&&x()<700)lifted=1;}rel();L.push({from,turned,lifted,x:x()});}
    check('bridge: whoever only crosses it from the west opens nothing',L.every(a=>a.turned===0&&!a.lifted&&a.x>=970),L);}
  {await breathe();fresh();warp('mistspan',660);let turned=0,out=0;for(let k=0;k<420;k++){step();turned=Math.max(turned,K().vanes[0]);out=Math.max(out,K().vents[0]);}
    check('bridge: to one who stands in the west it blows the other way, and nothing opens',turned===0&&out===0,{turned,out,x:x()});
    warp('mistspan',822);I.hold('right');step(4);I.tap('dash',2);let v=0;for(let k=0;k<20;k++){step();v=Math.max(v,K().vanes[0]);}rel();check('bridge: the wind\'s step does not get at the wheel',v===0||S().enemies[0].state==='lunge',{v});}
  {await breathe();fresh();warp('mistspan',352-20);go(1);wings();let near=1e9;until(()=>{if(Math.abs(376-x())<=5)stand();else go(376-x());return feet()<=116;},260);go(1);for(let k=0;k<400&&!S().grounded;k++){step();near=Math.min(near,Math.hypot(x()-728,feet()-104));}rel();check('bridge: from the first wind one comes to the wall and no further',!has('belfry:5'),{near:Math.round(near),x:x(),feet:feet()});}

  // ---- the loft: what throws itself at the keeper, thrown at the glass
  const lure=(n,dodge)=>{let locks=0,broke=0,was=false,hits=0,hp=5;warp('seedloft',540,192);for(let k=0;k<n&&!broke;k++){const e=S().enemies.find(q=>q.kind==='dart'||q.fly);const now=!!e&&e.state==='windup'&&e.timer<=.2;if(now&&!was){locks++;dodge();}was=now;if(!now&&e&&e.state!=='lunge'&&Math.abs(x()-540)>4&&S().grounded){to(540,20);}step();if(S().health<hp)hits++;hp=S().health;if(hp<3){__px.set({health:5});hp=5;}broke=K().jar?k+1:0;}return {locks,broke,x:x(),feet:feet(),hits};};
  await breathe();fresh();warp('seedloft',552,192);{for(let k=0;k<3;k++){I.tap('attack',2);step(24);}check('loft: under the glass it is not to be had, and no blade opens it',!K().jar&&!has('archive:5'),{jar:K().jar,x:x()});}
  {const hp=lure(700,()=>{});check('loft: whoever stands still is struck, and the glass only rings',!hp.broke&&hp.hits>0,hp);}
  {const a=lure(2400,()=>{go(1);step(14);stand();});check('loft: thrown at whoever stands before it and steps aside, the glasswing breaks the glass',a.broke&&save().works.includes('seedloft:jar'),a);step(20);to(560,120);step(10);check('loft: and what was under it is free',has('archive:5'),{x:x(),feet:feet()});}

  // ---- the nest, once the seal is won
  const chime=()=>{I.tap('attack',2);step(3);};
  const nest=(low,mid)=>{warp('windnest',W.WORLD.windnest.windchimes[low][0]);wings();const C=W.WORLD.windnest.windchimes,at=i=>until(()=>{const d=C[i][0]-x();if(Math.abs(d)<=5)stand();else go(d);return Math.abs(d)<34&&Math.abs(S().y+9-C[i][1])<28;},260);
    const hit=[];for(const i of [low,mid,4]){hit.push(at(i)?1:0);chime();if(i!==4){const top=[96,64,64,96][i];until(()=>{const d=C[i][0]-x();if(Math.abs(d)<=5)stand();else go(d);return feet()<=top+10;},150);}}
    until(()=>{const d=560-x();if(Math.abs(d)<=4)stand();else go(d);return has('canopy:4')||S().grounded;},240);rel();const got=has('canopy:4');until(()=>S().grounded,400);return {low,mid,hit,got};};
  await breathe();fresh({seals:['leaf']});warp('windnest',384);wings();step(60);check('nest: still, until a chime is struck out of the air',!S().gliding||feet()>173,{feet:feet()});
  {const a=nest(0,2);check('nest: from the low chime by the middle one to the top',a.got&&save().works.includes('windnest:encore'),a);}
  {await breathe();fresh({seals:['leaf']});const a=nest(3,1);check('nest: and from the other side',a.got,a);}
  {warp('windnest',384);step(5);I.hold('jump');step(120);const up=feet();rel();until(()=>S().grounded,300);check('nest: once the top was come to, its winds blow by themselves',up<=120,{up});
    until(()=>S().grounded,200);warp('windnest',384);wings();until(()=>feet()<=180,200);chime();step(240);rel();{const w=S().winds;check('nest: and a chime struck then takes none of them away',w===undefined||w===5,{w});}}
  {await breathe();fresh();warp('windnest',560);const a=S().trial;warp('windnest',560);__px.set({trial:{act:1,rung:4}});I.hold('jump');step(60);I.release('jump');step(2);I.hold('jump');step(60);check('nest: before the seal its shard is not there to be taken',!has('canopy:4'),{a});rel();}
  {await breathe();fresh();warp('windnest',384);check('nest: before the seal it is the trial\'s as it was',S().trial&&S().trial.rung===0,S().trial);}
  rel();for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
