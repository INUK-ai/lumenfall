// The road home (v3.9), run with real inputs from the third lighthouse's root to the beacon, over many phases of the
// wind. A route simulation, not a player: it steps the simulation, reads exact places and the gust clock.
//   ?kind=know      waits behind walls when the next one cannot be reached in the still air left; lights a lantern while it waits
//   ?kind=passive   sees the warning .3 s late, never dashes over open ground, its first stroke at a thing always misses
//   ?kind=clumsy    as passive, half a second late, dithers .6 s at every wall and walks into the first thorns of every room
//   ?kind=blind     runs right and never looks at the wind, the walls or the lanterns: it should not come home unhurt
//   ?from=0&to=4    which of the twenty phases (a quarter of a second each); ?open, ?gentle, ?nolamp
(async()=>{
  const W=await import('/world.js'),{runRoad}=await import('/scripts/qa-road.js'),Q=new URLSearchParams(location.search),KIND=Q.get('kind')||'know',OPEN=Q.has('open'),GENTLE=Q.has('gentle'),NOLAMP=Q.has('nolamp');
  const from=+(Q.get('from')||0),to=+(Q.get('to')||19),S=()=>__px.state(),results=[],runs=[],CLUMSY=KIND==='clumsy';
  const I=__px.input,rel=()=>I.releaseAll();
  // ?set=speed:120,far:150 tries other numbers of the chase without touching the game
  const C=(await import('/chase.js')).CHASE;for(const kv of (Q.get('set')||'').split(',').filter(Boolean)){const [k,v]=kv.split(':');C[k]=+v;}
  __px.pause(true);
  __lumen.setStory({ended:{day:true,night:true},truth:true,choice:OPEN?'open':'answer'});__lumen.leaveToTitle();__lumen.start('far');__px.step(3);
  for(let n=from;n<=to;n+=+(Q.get('by')||1)){
    document.getElementById('confirm-restart').click();__px.step(2);__lumen.setStory({ended:{day:true,night:true},truth:true,choice:OPEN?'open':'answer'});
    if(GENTLE&&!S().gentle)document.getElementById('gentle').click();
    for(let k=0;k<20;k++)__px.step(5);                               // (the run before may have ended in a passage: it is over)
    __px.set({way:'windway',roomClock:n*.25});
    let outs=0,min=999,least=100,touched=0,seen=0,sum=0,cnt=0;const run={n,ticks:0,rooms:{},near:{},outAt:[],lamps:0};
    const step=(k=2)=>{for(let i=0;i<k;i+=2){const d=Math.min(2,k-i);__px.step(d);run.ticks+=d;const f=S().far;if(f&&f.chase&&S().room!=='atrium'){const s=S();min=Math.min(min,s.x+5-f.chase.x);run.near[s.room]=Math.round(Math.min(run.near[s.room]??999,s.x+5-f.chase.x));run.fire=run.fire||{};run.fire[s.room]=Math.round(f.ember);least=Math.min(least,f.ember);if(f.chase.touch)touched++;const g=s.x+5-f.chase.x;sum+=g;cnt++;if(g<215)seen++;if(f.outs>outs){outs=f.outs;run.outAt.push(`${s.room}@${Math.round(s.x)}`);}}}return S();};
    const room=runRoad({W,S,step,run,kind:KIND,nolamp:NOLAMP,trace:Q.get('trace')});
    rel();
    if(room==='atrium'){
      const e0=S().far.ember;run.ember=Math.round(e0);
      for(let k=0;k<500&&S().room==='atrium'&&S().x+5<486;k++){I.hold('right');step();}rel();I.tap('interact',2);step(10);
      run.home=S().done;run.brought=S().far.way-1;
    }
    Object.assign(run,{seconds:+(run.ticks/60).toFixed(1),outs,min:Math.round(min),least:Math.round(least),touched:+(touched/30).toFixed(1),seen:Math.round(seen/cnt*100),gap:Math.round(sum/cnt),falls:S().fallen});runs.push(run);
  }
  const sorted=runs.map(r=>r.seconds).sort((a,b)=>a-b),clean=runs.filter(r=>r.home&&!r.outs).length;
  results.push({name:`the ${KIND} keeper${OPEN?' (open)':''}: ${clean} of ${runs.length} home without the fire going out, median ${sorted[sorted.length>>1]} s`,
    pass:KIND==='know'?runs.every(r=>r.home&&!r.outs):KIND==='passive'||CLUMSY?runs.filter(r=>r.home&&r.outs<=(CLUMSY?6:3)).length>=Math.ceil(runs.length*.9):clean<=runs.length*.25,evidence:runs});
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  return {pass:results.every(r=>r.pass),results};
})()
