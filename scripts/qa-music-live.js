// The lands' music in the game itself, in real time, on the browser's own sound card clock (v6.4): walk from land to land by warps and look at
// which piece sounds, that only one is left once the fade is over, and that memory stays bounded.
(async()=>{
  const results=[],check=(name,c,evidence)=>results.push({name,pass:!!c,evidence}),L=window.__lumen,a=L.audio,box=a.music.box,rest=ms=>new Promise(r=>setTimeout(r,ms));
  const until=async(f,ms=9000)=>{const t=performance.now()+ms;while(performance.now()<t){if(f())return true;await rest(50);}return false;};
  check('the sound is on and its clock runs',a.enabled&&await until(()=>a.ctx.state==='running'),a.ctx?.state);
  check('the garden\'s piece takes over from the notes that code plays',await until(()=>box.current?.id==='home'),box.current?.id);
  const an=a.ctx.createAnalyser();an.fftSize=4096;a.music.stemBus.connect(an);const d=new Float32Array(4096),loud=async ms=>{let top=0;const t=performance.now()+ms;while(performance.now()<t){an.getFloatTimeDomainData(d);for(const v of d)top=Math.max(top,Math.abs(v));await rest(30);}return top;};
  const seen=[];let one=true,most=0;
  for(const [room,x,piece] of [['aqueduct',400,'water'],['belfry',400,'bell'],['cellar',300,'root'],['canopy',300,'glass'],['garden',300,'home']]){
    __px.set({warp:{room:room,x:x,y:254}});const came=await until(()=>box.current?.id===piece);await rest(2300);
    const run=[...box.pieces.values()].filter(p=>p.run).map(p=>p.id),level=await loud(900);most=Math.max(most,box.held());one&&=run.length===1&&run[0]===piece;
    seen.push([room,came&&box.current.id,run.join(),+level.toFixed(3)]);
  }
  check('each land has its own piece, alone once the fade is over, and it is heard',one&&seen.every(s=>s[1]&&s[3]>.02),seen);
  check('no more pieces lie in memory than there is room for',most<=box.max,{most,max:box.max});
  __px.set({warp:{room:'aqueduct',x:400,y:254}});await rest(250);__px.set({warp:{room:'garden',x:300,y:254}});await rest(250);__px.set({warp:{room:'aqueduct',x:400,y:254}});await rest(2600);
  check('a door crossed three times in a row leaves one piece',[...box.pieces.values()].filter(p=>p.run).map(p=>p.id).join()==='water',[...box.pieces.values()].filter(p=>p.run).map(p=>p.id));
  a.set(false);const off=(await rest(900),a.master.gain.value);a.set(true);await rest(700);check('sound off and on again: the same piece goes on',off<.01&&box.current?.id==='water'&&a.master.gain.value>.2,{off:+off.toFixed(3)});
  return {pass:results.every(r=>r.pass),results};
})()
