// How it answers, in the running game (v6.5, docs/decisions/0066): a press that comes a little early is a deed, a stroke keeps its way,
// what is met holds the world, the ground is heard and seen.
(async()=>{
  const I=__px.input,S=()=>__px.state(),A=__lumen.audio,results=[],step=(n=1)=>__px.step(n),K=await import('/keeper.js'),D=await import('/dust.js');
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const said=[],was=A.play;A.play=function(...a){said.push(a[0]);return was.apply(this,a);};const heard=re=>said.filter(x=>re.test(x)).length;
  __px.pause(true);document.getElementById('confirm-restart')?.click();step(3);
  const at=(room,x,y=254,o={})=>{I.releaseAll();__px.set({invulnerable:false,health:5,abilities:['dash','double','stomp','glide'],warp:{room,x,y},...o});step(60);said.length=0;};
  const foe=i=>{const all=S().enemies;return i===undefined?all.findIndex(e=>!e.gloom&&!e.fly&&e.hp>0):all[i];};
  const face=dir=>{I.tap(dir>0?'right':'left',1);step(1);};
  // presses
  const pair=(a,b,k,re)=>{I.releaseAll();__px.set({teleport:[300,254]});step(40);said.length=0;I.tap(a,1);step(k);I.tap(b,1);step(22);return heard(re);};
  at('atrium',300);
  const cuts={soon:pair('attack','attack',5,/^swing/),late:pair('attack','attack',13,/^swing/),after:pair('attack','attack',17,/^swing/)},dashCut={soon:pair('dash','attack',4,/^swing/),late:pair('dash','attack',10,/^swing/)},dashes={soon:pair('dash','dash',20,/^dash/),late:pair('dash','dash',31,/^dash/)};
  check('a press up to five ticks early is a deed, one long before is not, and none is done twice',cuts.soon===1&&cuts.late===2&&cuts.after===2&&dashCut.soon===0&&dashCut.late===1&&dashes.soon===1&&dashes.late===2,{cuts,dashCut,dashes});
  // a stroke keeps its way
  const meet=(back,gap=30)=>{at('garden',540);const i=foe(),e=foe(i),q=-(e.face||1);__px.set({teleport:[Math.round(e.x)-5+q*gap,254]});face(-q);const hp=foe(i).hp;I.tap('attack',1);step(2);if(back)I.hold(q>0?'right':'left');const p0=K.poseNow().slice(),f0=K.faceNow();step(6);const f1=K.faceNow();I.releaseAll();step(14);return {hp,left:foe(i).hp,pose:p0,f0,f1,i};};
  const plain=meet(false),away=meet(true);
  check('a stroke begun one way ends that way: stepping back does not turn the blade',plain.left===plain.hp-1&&away.left===away.hp-1&&away.f0===away.f1,{plain,away});
  // turned and struck in the same tick: the blade goes the new way
  {at('garden',540);const i=foe(),e=foe(i),q=-(e.face||1);__px.set({teleport:[Math.round(e.x)-5+q*30,254]});face(q);step(12);const hp=foe(i).hp,x=S().x+5,d=foe(i).x-x;I.hold(d<0?'left':'right');I.tap('attack',1);step(2);const f=K.faceNow();I.releaseAll();step(14);
    check('turned about and struck in one tick, the blade goes the new way',f===Math.sign(d)&&foe(i).hp===hp-1,{f,d,hp,then:foe(i).hp});}
  // a fall wipes what was asked for
  {at('atrium',300);__px.set({health:1});I.tap('dash',1);step(2);said.length=0;const i0=S().fallen;__px.set({warp:{room:'garden',x:540,y:254}});step(60);__px.set({health:1});const e=foe(foe());__px.set({teleport:[Math.round(e.x)-5+20,254]});let k=0;while(k<300&&S().fallen===i0){I.tap('attack',1);step();k++;}said.length=0;I.releaseAll();step(20);
    check('what was asked for before a fall is not done after it',S().fallen>i0&&heard(/^swing|^dash/)===0,{k,fallen:S().fallen-i0,said:[...said]});}
  // what is met holds the world: a press in the freeze is kept, and the keeper stands still for as long as the weight says
  {at('garden',540);const i=foe(),e=foe(i),q=-(e.face||1);__px.set({teleport:[Math.round(e.x)-5+q*26,254]});face(-q);I.tap('attack',1);let t=0;while(t<12&&!heard(/^hit|^clink/)){step();t++;}const x0=foe(i).x;let held=0;I.tap('jump',10);while(held<10){step();if(S().grounded===false)break;held++;}
    check('a jump pressed while the blow holds the world is a jump when it lets go',held<=5&&!S().grounded&&heard(/^jump/)===1,{t,held,x0,said:[...said]});}
  // the last blow: gone, in its own scraps, and nothing left standing
  {at('garden',540);const i=foe();let n=0;while(foe(i).hp>0&&n<9){const e=foe(i),q=1;__px.set({health:5,teleport:[Math.round(e.x)-5+q*26,254]});face(-q);I.tap('attack',1);step(24);n++;}step(60);const more=heard(/^hit/);
    check('the last blow ends it and nothing goes on standing or striking',foe(i).hp<=0&&n<=6,{n,hp:foe(i).hp,more});}
  // struck
  {at('garden',540);const i=foe(),e=foe(i);__px.set({teleport:[Math.round(e.x)-5+30,254]});let k=0;while(k<300&&S().health===5){step();k++;}const pose=K.poseNow()[0],x0=S().x;let still=0;while(still<12&&S().x===x0){step();still++;}
    check('struck: the drawing says so in the same tick, the world holds for seven, then it goes on',S().health===4&&pose==='hurt'&&still>=6&&still<=9,{k,pose,still});}
  // the ground
  {at('atrium',300);I.tap('jump',14);step(3);const up=D.puffs.length;let k=0;while(k<90&&!heard(/^land/)){step();k++;}const down=D.puffs.length,wide=new Set(D.puffs.map(p=>Math.sign(p.vx??p.dir??0)));step(9);const feet=heard(/^foot/);step(30);
    check('the ground is heard and seen as it is met, once, and the dust is soon gone',heard(/^land/)===1&&down>0&&D.puffs.length===0,{up,down,wide:[...wide],feet,left:D.puffs.length});
    I.hold('right');step(30);const before=heard(/^scuff/);I.release('right');step(4);const stop=heard(/^scuff/)-before;I.hold('left');step(24);I.release('left');I.hold('right');step(6);const turn=heard(/^scuff/)-before-stop;I.releaseAll();
    check('heels are heard once at a stop from a run and once at a turn, never at the start',before===0&&stop===1&&turn===1,{before,stop,turn});}
  // leaving
  {at('atrium',300);I.tap('dash',1);step(2);const n=D.puffs.length;__px.set({warp:{room:'garden',x:540,y:254}});step(1);check('no dust and no press is carried into the next room',n>0&&D.puffs.length===0,{n,then:D.puffs.length});said.length=0;step(20);results.at(-1).pass&&=heard(/^swing|^dash|^jump/)===0;}
  I.releaseAll();A.play=was;
  return {passed:results.filter(r=>r.pass).length,total:results.length,results};
})()
