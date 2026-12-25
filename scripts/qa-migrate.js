// (v5.0, docs/decisions/0041) The three saves of before as one journey, on freshly opened pages: scripts/story-migrate.json
// opens the page once for each case; `run(n)` judges what the page made of case n-1 and lays the saves of case n.
// The old saves are read and never written: that is asked in every case.
(async n=>{
  const W=await import('/world.js'),OLD={day:'lumenfall.qa.v1',sky:'lumenfall.qa.v1.sky',chart:'lumenfall.qa.v1.chart',night:'lumenfall.qa.night.v1',far:'lumenfall.qa.far.v1'},NEW='lumenfall.qa.one.v1',STORY='lumenfall.qa.story.v1',REC='lumenfall.qa.records.v1',BAG='lumenfall.qa.migrate';
  const LAMPS=Object.entries(W.ROOMS).flatMap(([id,r])=>r.lamps.map((_,i)=>id+':'+i)),J=JSON.stringify,get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
  const day={mode:'day',room:'garden',checkpoint:[812,254],abilities:['dash','double'],seals:[],broken:[],works:['flow'],gems:['garden:0','archive:1'],lamps:[],visited:['atrium','garden','archive'],ended:false,seconds:640,rev:40};
  const done={...day,room:'atrium',checkpoint:[390,254],abilities:['dash','double','stomp'],seals:['leaf','tide'],ended:true,seconds:1500};
  const night={mode:'night',room:'archive',checkpoint:[664,254],gems:['atrium:0','garden:0','garden:1','archive:0','archive:1','archive:2','belfry:0','belfry:1'],lamps:LAMPS.slice(0,5),visited:['atrium','garden','archive'],ended:false,seconds:300,rev:20,harsh:false,falls:0};
  const far={mode:'far',laid:2,room:'atrium',checkpoint:[390,254],lit:['salt'],lamps:['salt:0'],cut:[],freedAt:[],outs:2,way:0,visited:['atrium','salt'],ended:false,seconds:200,rev:9};
  const spoke={ended:{day:true,night:true,far:false},truth:true,choice:'open',memories:['atrium:a'],seen:['dayPrologue','nightPrologue','farPrologue']};
  const CASES=[
    {name:'a garden half walked (with what the page of v4.0 kept beside it)',lay:{[OLD.day]:day,[OLD.sky]:{sky:['glide','seedheart'],has:['dash','double'],seconds:600,chimed:true},[OLD.chart]:{v:1,seen:{atrium:7},pins:[{r:'atrium',k:'star',x:100,y:200}]}},
      ok:(s,S)=>s.mode==='day'&&s.room==='garden'&&J(s.gems)===J(day.gems)&&s.abilities.includes('glide')&&s.seconds===640&&__lumen.chart.pins.length===1&&!!__lumen.chart.seen.garden},
    {name:'the first journey done, the night never begun: the night falls',lay:{[OLD.day]:done},ok:s=>s.mode==='night'&&s.gems.length===0&&J(s.past.gems)===J(done.gems)&&s.past.day===1500&&__lumen.story.ended.day},
    {name:'a night half lit goes on',lay:{[OLD.day]:done,[OLD.night]:night,[STORY]:{ended:{day:true}}},ok:s=>s.mode==='night'&&s.room==='archive'&&s.lamps.length===5&&s.gems.length===8&&s.seconds===300&&s.past.day===1500},
    {name:'a night ended and answered, the first journey never done: the morning',lay:{[OLD.day]:day,[OLD.night]:{...night,gems:Object.entries(W.ROOMS).flatMap(([id,r])=>r.gems.map((_,i)=>id+':'+i)),lamps:LAMPS,ended:true,duelWon:true},[STORY]:{...spoke,ended:{day:false,night:true,far:false}}},ok:s=>s.mode==='far'&&s.lit.length===0&&W.homeLamps(s)===18&&s.seals.length===2&&!s.ended},
    {name:'one far lighthouse lit',lay:{[OLD.day]:done,[OLD.night]:{...night,lamps:[]},[OLD.far]:far,[STORY]:spoke},ok:s=>s.mode==='far'&&J(s.lit)==='["salt"]'&&s.outs===2&&s.seconds===200&&__lumen.story.choice==='open'},
    {name:'everything done',lay:{[OLD.day]:done,[OLD.night]:night,[OLD.far]:{...far,lit:['salt','snow','mint'],visited:['atrium','salt','snow','mint','windway','frostway','mistway'],way:5,ended:true},[STORY]:{...spoke,ended:{day:true,night:true,far:true}}},ok:s=>s.mode==='far'&&s.ended&&s.way===5&&document.getElementById('play-name').textContent==='정원으로'},
    {name:'a night whose ending is forged',lay:{[OLD.day]:done,[OLD.night]:{...night,gems:['atrium:0'],lamps:['atrium:0'],ended:true}},ok:s=>s.mode==='night'&&!s.ended&&!__lumen.story.ended.night},
    {name:'the new journey once begun, the old ones are not asked again',lay:{[OLD.day]:{...done,rev:999},[NEW]:{mode:'day',room:'atrium',checkpoint:[390,254],abilities:['dash'],visited:['atrium','garden'],seconds:77,rev:2}},ok:s=>s.mode==='day'&&s.seconds===77&&J(s.abilities)==='["dash"]'},
    {name:'saves that cannot be read are a first visit',lay:{[OLD.day]:'{broken',[OLD.night]:'7',[OLD.far]:'[]'},ok:s=>s.mode==='day'&&s.gems.length===0&&document.getElementById('play-name').textContent==='정원으로'},
  ];
  __px.pause(true);
  const bag=get(BAG)||[];
  if(n>0){
    const C=CASES[n-1],s=__lumen.save;let pass=false,why='';try{pass=!!C.ok(s);}catch(e){why=String(e);}
    // opened, played for a moment and left: the old saves are byte for byte what they were
    __lumen.start();__px.step(5);const saved=get(NEW);__lumen.leaveToTitle();
    const same=Object.entries(C.lay).every(([k,v])=>k===NEW||k===STORY||localStorage.getItem(k)===(typeof v==='string'?v:J(v)));
    bag.push({name:C.name,pass:pass&&same&&!!saved&&saved.mode===s.mode,evidence:{why,same,mode:s.mode,room:s.room,seconds:s.seconds,gems:s.gems.length,lamps:s.lamps.length,lit:s.lit,past:s.past,ended:s.ended,story:__lumen.story.ended,title:document.getElementById('play-name').textContent+' / '+document.getElementById('play-sub').textContent}});
  }
  // (the page writes its own save as it is left, and it is left while the next one is already being opened: from here on it writes nothing)
  const lay=n<CASES.length?CASES[n].lay:{};
  for(const k of [...Object.values(OLD),NEW,NEW+'.chart',STORY,REC])localStorage.removeItem(k);for(const [k,v] of Object.entries(lay))localStorage.setItem(k,typeof v==='string'?v:J(v));if(n<CASES.length)localStorage.setItem(BAG,J(bag));else localStorage.removeItem(BAG);
  Storage.prototype.setItem=()=>{};
  return n<CASES.length?`${n}/${CASES.length}`:JSON.stringify({pass:bag.every(r=>r.pass),results:bag});
})
