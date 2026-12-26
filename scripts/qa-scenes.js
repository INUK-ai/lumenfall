// v5.5, the other scenes (docs/decisions/0047): each is come to by play, seen once, ends the same however it is left, and
// nothing hurts, runs or is lost meanwhile.
(async()=>{
  const {to,LANDS}=await import('/scripts/qa-scene-setup.js?'+Date.now()),{PLAYS,LOOK}=await import('/scenes.js'),{LINES}=await import('/story.js');
  const I=__px.input,S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[],P=()=>__lumen.play,seen=id=>__lumen.story.seen.includes(id);
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),breathe=()=>new Promise(r=>setTimeout(r)),plain=t=>t.replaceAll('*','');
  const until=(f,max=900)=>{let k=0;while(!f()&&k++<max)step(1);return f();},look=()=>JSON.parse(__lumen.look);
  const inScene=()=>$('game-frame').classList.contains('scene'),free=()=>!P()&&!inScene()&&$('words').hidden&&look().held===0;
  const play=()=>{const said=new Set(),h=S().health,c=S().clock;let n=0,t=0;while(P()&&n++<1200){t=P().t;if($('words-line').className==='in')said.add($('words-line').textContent);step(1);}return {said:[...said],n,t,hurt:h-S().health,clock:S().clock-c};};
  __px.pause(true);

  // ---- the night
  to.night();const n0=P();check('A: with both seals laid down the night falls as a scene',n0&&n0.id==='nightPrologue'&&S().mode==='night'&&inScene(),{n0,mode:S().mode});
  I.tap('map',2);step(3);I.tap('journal',2);step(3);check('no map and no chronicle meanwhile',P()&&$('map-panel').hidden&&$('journal-panel').hidden);
  const n1=play();check('one line and only one, then the keeper is given back, nothing hurt',n1.said.length===1&&n1.said[0]===plain(LINES.nightPrologue[1])&&free()&&n1.hurt===0&&seen('nightPrologue')&&n1.clock===0,n1);
  const lampsOut=look();step(30);const x=S().x;I.hold('right');step(20);I.releaseAll();check('the keeper walks',S().x>x+5,{x,now:S().x});
  await breathe();to.night();step(60);I.tap('pause',2);step(2);const cut=look();check('ended by ESC at one second the night is as whole as seen through: its light, its lanterns, its counts',free()&&!S().paused&&JSON.stringify(cut.env)===JSON.stringify(lampsOut.env)&&JSON.stringify(cut.lamps)===JSON.stringify(lampsOut.lamps)&&cut.h===lampsOut.h&&!S().finale,{same:JSON.stringify(cut.env)===JSON.stringify(lampsOut.env),h:[cut.h,lampsOut.h]});
  await breathe();to.night();step(150);__lumen.leaveToTitle();const left=free()&&!seen('nightPrologue');__lumen.start();step(2);const back=P();check('left in the middle it is night already, and the scene begins again without its lanterns',left&&back&&back.id==='nightPrologue'&&S().mode==='night'&&!S().finale,{left,back});
  play();__lumen.leaveToTitle();__lumen.start();step(2);check('once seen it does not come back',!P()&&free());

  // ---- the morning, by both answers
  for(const c of ['answer','open']){
    await breathe();to.dawn(c);const d=P();const r=play();
    check(`B (${c}): the morning opens the far road as a scene with one line; then the fire is whole and the keeper is given back`,d&&d.id==='farPrologue'&&S().mode==='far'&&r.said.length===1&&r.said[0]===plain(LINES[c==='open'?'farPrologueOpen':'farPrologue'][0])&&free()&&r.hurt===0&&JSON.parse(__lumen.look).ember===100,{d,r,mode:S().mode,ember:JSON.parse(__lumen.look).ember});
  }
  await breathe();to.dawn();step(120);__lumen.leaveToTitle();const dl=free();__lumen.start();step(1);check('left in the middle: the morning is kept, and it begins again',dl&&P()&&P().id==='farPrologue'&&S().mode==='far',{dl,p:P()});
  $('words-skip').click();step(2);check('the button ends it, and the fire is whole',free()&&JSON.parse(__lumen.look).ember===100&&seen('farPrologue'),{ember:JSON.parse(__lumen.look).ember});

  // ---- the cracked toll
  await breathe();to.bell();const b0=P(),bx=S().x;I.tap('attack',2);step(1);const b=play();
  check('C1: stepping onto its ground for the first time shows it raise itself; nothing hurts and it does not move on',b0&&b0.id==='bell'&&b.hurt===0&&S().toll&&S().toll.mode==='intro'&&!$('scene-heading').classList.contains('subtle')&&$('area-name').textContent==='금 간 종의 여운'&&S().x===bx,{b0,b,toll:S().toll,name:$('area-name').textContent});
  check('and the fight begins at once',free()&&!!until(()=>S().toll&&S().toll.mode==='tell',240),S().toll);
  __px.set({health:1,invulnerable:false});until(()=>!S().toll,3000);step(20);I.hold('left');until(()=>S().toll,400);I.releaseAll();check('lost, the next goes straight to the fight',S().toll&&!P(),{toll:S().toll});
  await breathe();to.bell();step(70);__lumen.leaveToTitle();const bl=free()&&!seen('bell');__lumen.start();step(2);const inRoom=$('area-name').textContent;check('left in the middle: unseen, no music held down, and the place has its own name again',bl&&inRoom!=='금 간 종의 여운',{bl,inRoom});
  to.bell();step(30);I.tap('pause',2);step(1);check('ESC goes straight to the fight',free()&&S().toll&&seen('bell')&&!S().paused,{toll:S().toll});

  // ---- him
  await breathe();to.duel();const i0=P(),him=[];while(P()){him.push(P().him);if(him.length===60)I.tap('dash',1);step(1);if(him.length>900)break;}
  check('C2: the first time he comes off the window, down to where the duel has him',i0&&i0.id==='duel'&&him[0][2]===0&&him.at(-1)[2]===1&&S().duel&&Math.hypot(him.at(-1)[0]-690,him.at(-1)[1]-150)<4&&him.every((h,k)=>!k||him[k-1][2]===0||Math.hypot(h[0]-him[k-1][0],h[1]-him[k-1][1])<14||k<70),{i0,first:him[0],last:him.at(-1),duel:S().duel&&{x:S().duel.x,y:S().duel.y}});
  check('and his words are said over the fight as before',!$('words').hidden&&$('words').classList.contains('duel')&&!$('words').classList.contains('bare')&&look().held===0,{cls:$('words').className});
  await breathe();to.duel();step(40);__lumen.leaveToTitle();const il=free()&&!seen('duel');__lumen.start();step(2);check('left in the middle: no duel, and he waits at the beacon',il&&!S().duel&&!P(),{il});
  to.duel();step(30);$('words-skip').click();step(1);check('the button goes straight to the duel',!P()&&!!S().duel&&seen('duel')&&!inScene());

  // ---- a new land
  for(const [id,from] of Object.entries(LANDS)){
    await breathe();to.land(id,from);const l0=P(),c0=S().clock,cam0=S().cam;const r=play();
    check(`D (${id}): the land is looked at first, with its name and no other word, then the keeper steps in`,l0&&l0.id===id&&r.said.every(t=>!t)&&r.t<=1.4&&r.clock===0&&free()&&!$('scene-heading').classList.contains('subtle')&&seen(id),{l0,r,cam0});
    const hp=S().health;step(70);check(`... and is in hand while the look comes back (${id})`,S().health===hp&&!P()&&S().room===id,{hp,now:S().health,room:S().room});
  }
  to.land('salt','archive');I.hold('left');step(30);const held=!!P();I.releaseAll();step(2);I.tap('left',2);step(3);check('a key still held from the last room does not end it, a key pressed anew does',held&&!P(),{held,p:P()});
  // ---- a key that goes on to the next beat brings that beat's sound and no other (the sound and QA bots)
  const A=__lumen.audio,own=Object.hasOwn(A,'play'),real=A.play;let heard=[];A.play=function(id,...r){heard.push(id);return real.call(this,id,...r);};
  await breathe();to.bell();step(30);heard=[];I.tap('attack',2);step(3);const b2=[...heard];
  await breathe();to.night();step(186);heard=[];I.tap('attack',2);step(3);const n2=[...heard];
  await breathe();to.duel();step(40);heard=[];$('words-skip').click();step(2);const d2=[...heard];
  if(own)A.play=real;else delete A.play;
  check('a beat gone on to sounds as itself: the bell only rings, the lanterns go out as one breath, and his coming is still heard when passed over',b2.includes('boss-ring')&&!b2.includes('boss-wake')&&n2.includes('dry-wings')&&n2.filter(s=>s==='ember-out').length<=4&&d2.filter(s=>s==='duel-dim').length===1,{b2,n2,d2});
  __px.set({health:1,invulnerable:false});const l0=S().night.lost;until(()=>S().night.lost>l0,4000);let hung=0;for(let k=0;k<200;k++){step(1);if(__lumen.flock)hung++;}
  check('the wings that were sent off do not hang under the window again after a loss',S().night.lost>l0&&hung===0,{lost:[l0,S().night.lost],hung});
  __lumen.leaveToTitle();__lumen.words(false);
  return {pass:results.every(r=>r.pass),results};
})()
