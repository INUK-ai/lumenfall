// Soak (v2.1): ten thousand ticks of seeded random play in the journey the page was opened in (?test=1, with
// &mode=night for the long night). Nothing is expected to be achieved: after every half second the things that must
// always be true are checked, and the first breach of each is kept with its tick. The invariants are Codex's list.
(async()=>{
  const W=await import('/world.js'),ROOMS=new URLSearchParams(location.search).get('mode')==='night'?Object.fromEntries(Object.entries(W.GARDEN).filter(([id])=>!W.DEEP[id]&&!W.HIGH[id])):W.GARDEN,ids=Object.keys(ROOMS),lit=Object.keys(W.ROOMS);
  let seed=new URLSearchParams(location.search).get('mode')==='night'?0x2f6e2b1:+(new URLSearchParams(location.search).get('seed')||77123);const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const state=()=>__px.state(),breach={},seen=new Set();
  const must=(name,ok,evidence)=>{if(!ok&&!breach[name])breach[name]={tick:state().tick??0,evidence};};
  __px.pause(true);
  document.getElementById('confirm-restart').click();__px.step(2);
  const mode=state().mode;
  if(mode==='night')__px.set({gems:ids.flatMap(id=>ROOMS[id].gems.map((_,i)=>`${id}:${i}`)).filter((_,i)=>i%2===0)});
  let lamps=0,hits=0,health=5,kindled=0,entered=0,room=state().room,before=state().lamps;
  const ROUNDS=340;
  for(let k=0;k<ROUNDS;k++){
    __px.input.releaseAll();
    if(mode==='night'&&k%24===11){                                  // a real try at a lantern: under it, a jump, a cut
      const id=lit[Math.floor(rnd()*lit.length)],lamp=ROOMS[id].lamps[Math.floor(rnd()*ROOMS[id].lamps.length)];
      __px.set({warp:{room:id,x:lamp[0]-12,y:254}});__px.step(1);__px.input.tap('jump',lamp[1]<190?18:20);__px.step(lamp[1]<190?20:15);
      if(lamp[1]<190){__px.input.tap('jump',16);__px.step(13);}
      __px.input.tap('attack',2);__px.step(20);
    }
    if(k%24===23){                                                  // now and then, somewhere else: every room gets its turn
      const id=ids[Math.floor(rnd()*ids.length)],g=ROOMS[id].platforms.filter(p=>p.kind==='ground'),p=g[Math.floor(rnd()*g.length)];
      __px.set({warp:{room:id,x:Math.round(p.x+16+rnd()*(p.w-42)),y:p.y-18}});
    }
    const d=rnd();if(d<.45)__px.input.hold('right');else if(d<.82)__px.input.hold('left');
    if(rnd()<.6)__px.input.tap('jump',4+Math.floor(rnd()*22));
    if(rnd()<.3)__px.input.tap('dash',2);
    if(rnd()<.45)__px.input.tap('attack',2);
    if(rnd()<.3)__px.input.tap('interact',2);
    for(let q=0;q<6;q++){                                            // six looks in the half second: a breach of a moment is not missed
      if(q===3&&rnd()<.35)__px.input.tap('jump',10);
      __px.step(5);
      const m=state();
      must('a lantern never goes out, look by look',before.every(id=>m.lamps.includes(id)),{before,now:m.lamps});before=m.lamps;
      must('the gloom stays out of burning light, look by look',m.enemies.every(e=>!e.gloom||e.gloom==='gone'||e.gloom==='away'||ROOMS[m.room].lamps.every(([lx,ly],i)=>!m.lamps.includes(`${m.room}:${i}`)||Math.hypot(e.x-lx,e.y-(ly-4))>=W.LAMP_SAFE-1.5)),m.enemies);
    }
    if(!document.getElementById('ending').hidden)document.getElementById('keep-exploring').click();
    const s=state(),sv=__lumen.save,R=ROOMS[s.room];
    seen.add(s.room);if(s.room!==room){entered++;room=s.room;}
    if(s.health<health)hits++;health=s.health;
    if(s.lamps.length>lamps)kindled+=s.lamps.length-lamps;
    must('position and speed are finite',[s.x,s.y,s.vx,s.vy].every(Number.isFinite),{x:s.x,y:s.y,vx:s.vx,vy:s.vy});
    must('the keeper stays inside the room',!!R&&s.x>=0&&s.x<=R.width-8&&s.y>-40&&s.y<330,{room:s.room,x:s.x,y:s.y});
    must('health stays between 1 and what the save holds',s.health>=1&&s.health<=W.heartsOf(sv),s.health);
    const clean=W.sanitizeSave(sv,mode);
    must('the save is what the sanitizer would keep',clean.gems.join()===sv.gems.join()&&clean.lamps.join()===sv.lamps.join()&&clean.abilities.filter(a=>sv.abilities.includes(a)).join()===sv.abilities.join()&&clean.abilities.every(a=>sv.abilities.includes(a)||['dash','double','glide','lantern'].includes(a))&&clean.seals.join()===sv.seals.join()&&clean.ended===sv.ended&&clean.room===sv.room,{gems:sv.gems,lamps:sv.lamps,abilities:sv.abilities,seals:sv.seals,room:sv.room,ended:sv.ended,clean});
    must('ids are unique',new Set(sv.gems).size===sv.gems.length&&new Set(sv.lamps).size===sv.lamps.length,{gems:sv.gems,lamps:sv.lamps});
    must('shards held never fall below zero',s.held>=0&&(mode==='night'?s.held===sv.gems.length-sv.lamps.length:sv.lamps.length===0),{held:s.held});
    must('a lantern never goes out',s.lamps.length>=lamps,{before:lamps,now:s.lamps.length});lamps=s.lamps.length;
    must('a woken room holds no gloom',mode!=='night'||!W.awake(sv,s.room)||s.enemies.every(e=>!e.gloom||e.gloom==='gone'),s.enemies);
    must('the gloom stays inside the room',s.enemies.every(e=>!e.gloom||e.gloom==='gone'||e.gloom==='away'||(e.x>=0&&e.x<=R.width&&e.y>=0&&e.y<=320)),s.enemies);
    must('the gloom stays out of burning light',s.enemies.every(e=>!e.gloom||e.gloom==='gone'||e.gloom==='away'||R.lamps.every(([lx,ly],i)=>!sv.lamps.includes(`${s.room}:${i}`)||Math.hypot(e.x-lx,e.y-(ly-4))>=W.LAMP_SAFE-1.5)),s.enemies);
    must('an ending has what it takes',!sv.ended||(mode==='night'?sv.lamps.length===W.LAMP_TOTAL:sv.seals.length===2),{ended:sv.ended});
    must('the hour does not turn by itself',s.mode===mode,s.mode);
    must('the living kits keep running',s.life&&s.life.kits>0,s.life);
  }
  __px.input.releaseAll();
  const names=['position and speed are finite','the keeper stays inside the room','health stays between 1 and what the save holds','the save is what the sanitizer would keep','ids are unique','shards held never fall below zero','a lantern never goes out','a woken room holds no gloom','the gloom stays inside the room','the gloom stays out of burning light','an ending has what it takes','the hour does not turn by itself','the living kits keep running','a lantern never goes out, look by look','the gloom stays out of burning light, look by look'];
  const results=names.map(name=>({name:`soak (${mode}): ${name}`,pass:!breach[name],evidence:breach[name]||'held for every sample'}));
  results.push({name:`soak (${mode}): the run went somewhere`,pass:seen.size>=5&&hits>0&&entered>0&&(mode!=='night'||kindled>0)&&state().life.reacted>0,evidence:{reacted:state().life.reacted,ticks:ROUNDS*30,rooms:[...seen],doorsTaken:entered,hits,kindled,lamps}});
  localStorage.removeItem('lumenfall.qa.one.v1');localStorage.removeItem('lumenfall.qa.one.v1');localStorage.removeItem('lumenfall.qa.records.v1');
  return {pass:results.every(r=>r.pass),results};
})()
