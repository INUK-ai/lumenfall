// (v5.5.1) A direction key that is still held, as a hand on a real keyboard holds it, when the keeper comes to stand somewhere:
// after the fire went out, and out of a room right beside a hole. It walks on, never over a lip; pressed anew it does. And
// at the last far lighthouse its sign is there from the first moment, and its word does not follow onto the road.
(async()=>{
  const results=[],check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const W=await import('/world.js'),S=()=>__px.state(),F=()=>S().far,I=__px.input,step=n=>__px.step(n),$=id=>document.getElementById(id);
  __px.pause(true);__lumen.forgetStory();__lumen.leaveToTitle();__lumen.setStory({ended:{day:true,night:true},truth:true,choice:'answer'});
  const fresh=()=>{I.releaseAll();__lumen.leaveToTitle();__lumen.start('far');step(3);$('confirm-restart').click();step(3);};
  const FL=W.FLOOR;
  // (420 ticks: more than one whole breath of the wind)
  // the last lantern of the list lit (or none), the fire out in the cold, the key held from before the picture comes back
  const out=(id,k,dir)=>{
    const R=W.WORLD[id];fresh();if(R.way)__px.set({way:id});else __px.set({warp:{room:id,x:W.FAR[id].checkpoint[0],y:240}});step(20);
    if(k>=0){const [x,y]=R.lamps[k];__px.set({invulnerable:true,teleport:[x-12,y+40]});step(2);I.tap('jump',20);step(15);I.tap('attack',2);step(44);}
    const o=F().outs,warm=id==='snow'?45:110,cold=R.platforms.filter(f=>f.y===FL&&f.w>30).flatMap(f=>[f.x+20,f.x+f.w/2,f.x+f.w-20]).filter(x=>[...R.lamps.map(l=>l[0]),(R.checkpoint||[0])[0],...(R.stones||[]).map(v=>v[0])].every(v=>Math.abs(v-x)>warm));
    for(const x of cold){if(F().outs>o)break;__px.set({teleport:[x-5,FL-18],invulnerable:true});step(2);__px.set({ember:.05});for(let n=0;n<40&&F().outs===o;n++)step(1);}
    __px.set({invulnerable:false});const hp=S().health;let lost=-1,n=0;
    for(;n<420;n++){I.releaseAll();I.hold(dir);step(1);if(S().room!==id||S().health<hp){lost=n;break;}}
    const s=S(),pit=R.platforms.filter(f=>f.y===FL),over=!pit.some(f=>s.x+10>f.x&&s.x<f.x+f.w)&&s.y>FL-18;
    return {id,k,dir,outs:F().outs-o,x:Math.round(s.x),y:Math.round(s.y),room:s.room,lost,over};
  };
  for(const [id,k] of [['salt',0],['salt',1],['snow',-1],['snow',0],['windway',0]]){
    const both=['left','right'].map(d=>out(id,k,d));
    check(`${id} ${k<0?'brazier':'lantern '+k}: the fire out and a key held, no hole takes the keeper`,both.every(v=>v.outs>=1&&v.lost<0&&!v.over&&v.room===id),both);
    await new Promise(r=>setTimeout(r,0));
  }
  const v=out('snow',-1,'left'),x0=S().x;I.releaseAll();step(2);I.hold('left');let went=false;for(let n=0;n<60&&!went;n++){step(1);went=S().room!=='snow'||S().y>FL-14;}I.releaseAll();
  check('let go and pressed again it is their own step, into the hole if they will',v.lost<0&&went,{x0,x:S().x,y:S().y,room:S().room});

  const come=again=>{
    fresh();__px.set({warp:{room:'belfry',x:40,y:FL-18}});step(24);I.hold('left');for(let n=0;n<150&&S().room==='belfry';n++)step(1);
    let sign='';for(let n=0;n<130&&S().room==='aqueduct';n++){if(again&&n===70){I.releaseAll();step(2);}I.hold('left');step(1);if(n===60&&!$('prompt').hidden)sign=$('prompt').textContent.trim();}
    I.releaseAll();return {room:S().room,x:Math.round(S().x),sign};
  };
  const kept=come(false),gone=come(true);
  check('out of the belfry one stands at the lip, and is told what lies under it',kept.room==='aqueduct'&&kept.sign.includes(W.WORLD.culvert.name),kept);
  check('and goes down when they press again',gone.room==='culvert',gone);

  fresh();for(const id of ['salt','snow','mint']){const [x,y]=W.FAR[id].lighthouse;__px.set({warp:{room:id,x:x-14,y:y-18}});step(4);I.tap('interact',2);step(6);}
  step(60);await new Promise(r=>setTimeout(r,60));const p=$('prompt'),said=!$('toast').hidden;
  check('at the last lighthouse the sign is there while the word is',said&&!p.hidden&&!p.classList.contains('behind'),{said,hidden:p.hidden,cls:p.className});
  I.tap('interact',2);for(let n=0;n<200&&S().room==='mint';n++)step(1);step(10);
  check('and the word stays behind',S().room==='windway'&&$('toast').hidden,{room:S().room,toast:$('toast').hidden});
  I.releaseAll();return {pass:results.every(r=>r.pass),results};
})()
