// v6.6, one way of writing (docs/decisions/0067). __U.look(tag): every page of the game in the window as it is, and what does not
// belong to the specification. __U.keys(): a key is introduced once, by key and not by thing. __U.again(): nor after a reload.
const $=id=>document.getElementById(id),step=n=>__px.step(n),S=()=>__px.state(),I=__px.input,frame=()=>$('game-frame');
const W=await import('/world.js'),ST=await import('/story.js');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const warp=(room,x,y=254)=>{I.releaseAll();__px.set({warp:{room,x,y}});step(1);},tap=(a,n=2)=>{I.tap(a,n);step(n+1);};
const SIZES=px=>[Math.max(px*9.5,12),Math.max(px*11.5,13),px*17];                        // (v6.11: one smooth letter, Maru Buri, in three sizes; never under 12 on the glass)
const rgb=h=>`rgb(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(', ')})`;
const NAMES=['--ink','--dim','--off','--gold','--warn','--tag'];
const LACKS=/[⌖✕✦✧✹✺❂]/;                                                 // (what the letters of the game do not have: scripts/fonts.py says so)
const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true});
function faults(tag){
  const out=[],root=getComputedStyle(document.documentElement),colours=new Set(NAMES.map(n=>rgb(root.getPropertyValue(n).trim()))),F=frame().getBoundingClientRect(),dpr=devicePixelRatio;
  const say=(what,e,more='')=>out.push(`${tag} · ${what} · ${e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+e.className} "${(e.textContent||'').trim().slice(0,18)}" ${more}`);
  let read=0;const sheet=[...document.querySelectorAll('.leaf')].filter(shown).pop(),box=sheet&&sheet.getBoundingClientRect();
  for(const e of frame().querySelectorAll('*')){
    const r=e.getBoundingClientRect();if(r.width<=2||r.height<=2||!shown(e)||e.closest('.sr'))continue;const c=getComputedStyle(e);
    if(c.borderTopLeftRadius!=='0px')say('round corner',e);
    const own=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent).join('');
    if(!own||parseFloat(c.fontSize)===0)continue;read++;
    const fam=c.fontFamily.split(',')[0].replace(/"/g,''),px=parseFloat(c.getPropertyValue('--px')),fs=parseFloat(c.fontSize);
    if(fam!=='Buri')say('another letter',e,fam);else if(!SIZES(px).some(v=>Math.abs(fs-v)<.06))say('another size',e,`${fs}px at ${px}`);
    if(Math.abs(px*dpr-Math.round(px*dpr))>.03&&!(px<1.15))say('a px that is not whole on the glass',e,px);
    if(fs<11)say('too small to read',e,fs);
    if(!colours.has(c.color))say('another colour',e,c.color);
    if(c.fontWeight!=='400'||c.letterSpacing!=='normal')say('another weight or spacing',e,c.fontWeight+' '+c.letterSpacing);
    if(LACKS.test(own))say('a sign the letters lack',e);
    if(e.closest('.row')&&e.scrollWidth>e.clientWidth+1&&c.textOverflow!=='ellipsis'&&c.display!=='inline')say('does not fit its row',e);
    if(box&&sheet.contains(e)){const scroll=e.closest('.scroll,.rows,.leaf-body,.journal-page'),q=scroll&&scroll.scrollHeight>scroll.clientHeight+1;if(r.left<box.left-1||r.right>box.right+1||!q&&(r.top<box.top-1||r.bottom>box.bottom+1))say('off the sheet',e,[r,box].map(v=>[v.left,v.top,v.right,v.bottom].map(Math.round)).join(' / '));}
    else if(!e.closest('#map-names')&&(r.left<F.left-1&&r.left<-1||r.right>Math.max(F.right,innerWidth)+1))say('off the glass',e,[r.left,r.right].map(Math.round));
    if(e.closest('.toast,.words,.hint')&&(r.bottom>F.bottom+1||r.top<F.top-1))say('cut off by the edge of the picture',e,[r.top,r.bottom,F.top,F.bottom].map(Math.round));
  }
  // one cap, one close, one row
  const same=(sel,props)=>{const seen=new Map();for(const e of frame().querySelectorAll(sel))if(shown(e)){const c=getComputedStyle(e),px=parseFloat(c.getPropertyValue('--px')),k=props.map(p=>/px/.test(c[p])?c[p].replace(/([\d.]+)px/g,(_,n)=>(n/px).toFixed(1)):c[p]).join('|');seen.set(k,e);}if(seen.size>1)say(`${sel}: ${seen.size} looks`,[...seen.values()].pop(),[...seen.keys()].join('  '));};
  same('kbd',['height','backgroundColor','color','fontSize']);same('.close',['width','height','top','right']);
  // what scrolls begins at its beginning (v6.10: a grid set in the middle hid its first rows for good)
  for(const e of frame().querySelectorAll('.leaf-body,.rows,.journal-page'))if(shown(e)&&e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.scrollTop===0&&e.firstElementChild&&e.firstElementChild.getBoundingClientRect().top<e.getBoundingClientRect().top-1)say('its first rows cannot be come to',e);
  for(const b of frame().querySelectorAll('button,a'))if(shown(b)&&b.title)say('a grey box of the browser',b);
  // a name never runs into its keys or its value
  for(const b of frame().querySelectorAll('.ctl b,.keys-label,.row b')){const k=b.closest('.ctl')?.querySelector('.caps')||b.closest('.keys-row')?.querySelector('.key-slot')||b.closest('.row')?.querySelector('.val');if(k&&shown(b)&&b.getBoundingClientRect().right>k.getBoundingClientRect().left&&b.getBoundingClientRect().bottom>k.getBoundingClientRect().top+3)say('runs into its key',b);}
  // nothing pressable lies on another
  const seen=b=>{const v=b.closest('.leaf-body')?.getBoundingClientRect(),r=b.getBoundingClientRect();return !v||r.top<v.bottom-1&&r.bottom>v.top+1;};   // (what is scrolled away lies on nothing)
  const all=[...frame().querySelectorAll('button,a.row')].filter(b=>shown(b)&&seen(b)&&!b.disabled&&!b.closest('.touch-controls')).map(b=>[b,b.getBoundingClientRect()]);
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const [a,p]=all[i],[b,q]=all[j],x=Math.min(p.right,q.right)-Math.max(p.left,q.left),y=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);
    if(x>3&&y>3&&a.closest('.modal-backdrop')===b.closest('.modal-backdrop')&&![a,b].some(e=>e.closest('[style*=overflow],.rows.journal-list,#pause-tiles')))say('lies on another',a,`and ${b.id||b.textContent.trim()}`);}
  if(document.documentElement.classList.contains('thumbs-qa'))for(const [c,p] of all.filter(v=>v[0].matches('.close')))for(const [b,q] of all)if(b!==c&&q.right>p.left-14&&q.left<p.right&&q.bottom>p.top&&q.top<p.bottom)say('too near the button that closes',b,Math.round(p.left-q.right));
  if(document.documentElement.classList.contains('thumbs-qa'))for(const [b,r] of all)if(r.height<32&&![-15,15].every(d=>{const y=r.top+r.height/2+d;const B=b.closest('.leaf-body')?.getBoundingClientRect();if(y<0||y>innerHeight||B&&(y<B.top+1||y>B.bottom-1))return true;const t=document.elementFromPoint(r.left+r.width/2,y);return t&&b.contains(t);})&&!b.closest('.credits-list,.ribbons'))say('too low for a thumb',b,Math.round(r.height));
  return {out,read};
}
const visit={
  title(){__lumen.start('day');step(3);__lumen.leaveToTitle();},
  titlesettings(){$('title-settings').click();},credits(){$('pause-credits').click();},
  keys(){$('close-credits').click();$('keys-open').click();},
  play(){$('close-keys').click();$('close-settings').click();__lumen.start('day');step(3);$('confirm-restart').click();step(200);},
  gift(){__lumen.gifts(true);__px.set({abilities:['dash','double','stomp']});warp('glassroof',165,214);step(20);tap('interact');for(let k=0;k<90&&!__lumen.gift;k++)step(1);},
  sign(){$('gift-on').click();__lumen.gifts(false);if(__lumen.gift)throw new Error('the gift is still open');__px.set({abilities:['dash','double','stomp','glide']});warp('atrium',905);step(90);},
  map(){tap('map');},held(){document.querySelector('.ribbons [data-leaf=held]').click();step(3);},journal(){$('close-held').click();$('journal-button').click();step(3);},
  rest(){$('close-journal').click();step(2);tap('pause');},
  settings(){$('settings-open').click();},restart(){$('restart').click();},
  card(){$('cancel-restart').click();$('close-settings').click();tap('pause');warp('atrium',360);I.hold('left');for(let k=0;k<400&&!S().story.toast;k++)step(1);I.releaseAll();step(10);},
  choice(){const ALL=ST.MEMORIES.map(m=>m.id),K='lumenfall.qa.one.v1',R=Object.entries(W.ROOMS);
    __lumen.setStory({memories:ALL.slice(1),heard:ALL,rested:Object.keys(ST.ECHOES),met:[],seen:['dayPrologue','nightPrologue'],ended:{day:true,night:true}});__lumen.leaveToTitle();__lumen.start('night');step(2);__lumen.leaveToTitle();
    const s=JSON.parse(localStorage.getItem(K));localStorage.setItem(K,JSON.stringify({...s,mode:'night',room:'atrium',checkpoint:[390,254],gems:R.flatMap(([id,r])=>r.gems.map((_,i)=>`${id}:${i}`)),lamps:R.flatMap(([id,r])=>r.lamps.map((_,i)=>`${id}:${i}`)),met:true,rev:(s.rev||0)+1,ended:false,duelWon:true,duelSeen:15}));
    __lumen.start('night');step(3);warp('atrium',495);step(8);tap('interact');for(let k=0;k<600&&!(S().truth&&S().truth.asking);k++)step(1);tap('left');step(10);},
  nightrest(){tap('pause');step(2);if(!S().paused)tap('pause');},
  ending(){__lumen.setStory({...__lumen.story,truth:true,choice:'answer',ended:{day:true,night:true},seen:['dayPrologue','nightPrologue','farPrologue','farEpilogue']});__lumen.leaveToTitle();__lumen.start('far');step(3);
    for(const g of W.FAR_COURTS){const [x,y]=W.FAR[g].lighthouse;warp(g,x-14,y-18);step(4);tap('interact');step(4);}
    __px.set({way:'atrium'});__px.set({teleport:[481,254],ember:90});step(20);tap('interact');for(let k=0;k<1600&&$('ending').hidden;k++)step(1);step(60);},
};
const sweep=()=>{for(const k of Object.keys(localStorage))if(k.startsWith('lumenfall.'))localStorage.removeItem(k);};
window.__U={
  thumbs(){document.documentElement.classList.add('thumbs-qa');Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});
    const walk=l=>{for(const r of l)if(r.media){r.media.mediaText=r.media.mediaText.replace('not all and (pointer: coarse)','(max-width: 1px)').replace(/\(pointer: coarse\)|\(hover: none\)/g,'(min-width: 0px)');walk(r.cssRules);}};
    for(const sh of document.styleSheets)walk(sh.cssRules);dispatchEvent(new Event('resize'));},
  async look(tag){
    __px.pause(true);await document.fonts.ready;dispatchEvent(new Event('resize'));const out=[],seen=[];
    for(const [name,go] of Object.entries(visit)){go();await wait(90);if(name==='gift')await wait(1000);const f=faults(`${tag} ${name}`);out.push(...f.out);seen.push(`${name} ${f.read}`);}
    const open={ending:!$('ending').hidden};if(open.ending)$('keep-exploring').click();
    const letters=[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/"/g,''));
    return {results:[
      {name:`${tag}: every page is written in the one hand: one letter in three sizes, the named colours, one cap, one close, nothing off its sheet or on another`,pass:out.length===0,evidence:{n:out.length,out:out.slice(0,60)}},
      {name:`${tag}: the letters are the game's own, and every page was really there`,pass:letters.includes('Buri')&&open.ending&&seen.length===17&&seen.every(s=>s.startsWith('sign')||+s.split(' ')[1]>0),evidence:{letters,seen}}]};
  },
  async keys(){
    const results=[],check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence});
    __px.pause(true);const caps=e=>e.hidden||!shown(e)?[]:[...e.querySelectorAll('kbd')].map(k=>k.textContent),hint=()=>caps($('hint')),sign=()=>caps($('prompt')),known=()=>Object.keys(__lumen.settings?.keys||JSON.parse(localStorage.getItem('lumenfall.qa.settings.v1')||'{}').keys||{});
    const begin=()=>{__lumen.leaveToTitle();__lumen.start('day');step(2);$('confirm-restart').click();step(200);};
    begin();check('at the first step nothing is taught',hint().length===0&&known().length===0,{hint:hint(),known:known()});
    let at=0;for(;at<900&&!hint().length;at++)step(1);
    check('who stands still for eight seconds is shown the first keys, and only them',hint().join()==='←,→,Space,J'&&at>150,{hint:hint(),at});
    I.hold('right');step(20);I.releaseAll();step(4);tap('jump',6);step(50);tap('attack');step(40);
    check('done once, they are known, and the line is gone at once',['move','jump','attack'].every(k=>known().includes(k))&&$('hint').hidden,{known:known(),hint:hint()});
    for(let k=0;k<1500&&!$('hint').hidden;k++)step(1);warp('atrium',390);step(40);const first=sign();tap('interact');step(260);const kept=known().includes('interact');
    const later=[];for(const [r,x] of [['atrium',390],['garden',812],['atrium',905],['atrium',495]]){warp(r,x);step(60);later.push(...sign());}
    check('the key of looking stands on the first thing it is for, and on nothing after it was pressed',first.join()==='E'&&kept&&later.length===0,{first,kept,later});
    // every other cap that comes up in three minutes of standing about, page by page
    const seen={};let last='';for(let t=0;t<60*180;t+=6){step(6);if(t%1800===0)warp(['atrium','garden','canopy','archive'][t/1800%4],420);const now=caps($('beckon')).join();if(now&&now!==last)seen[now]=(seen[now]||0)+1;last=now;}
    check('the map, the chronicle and the rest show their key once each, for a while, and never again',Object.values(seen).every(n=>n===1)&&hint().length===0,{seen,hint:hint()});
    begin();let more=0;for(let k=0;k<1200;k+=10){step(10);more+=hint().length+sign().length+caps($('beckon')).length;}
    check('a new journey does not teach them again',more===0,{more});
    // (v6.9, 0071) how a gift is used: said once, when it is found; the garden stands still until it is read; then only where one looks it up
    const find=()=>{__px.set({abilities:['dash','double','stomp']});warp('glassroof',165,214);step(20);tap('interact');for(let k=0;k<90&&!__lumen.gift;k++)step(1);return __lumen.gift;},press=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,key:code,bubbles:true,cancelable:true}));
    __lumen.gifts(true);begin();const got=find(),how=caps($('gift-keys')),x0=S().x;I.hold('left');step(20);const still=S().x===x0;I.releaseAll();press('KeyZ');const early=__lumen.gift;await wait(1050);press('KeyM');const other=__lumen.gift;press('KeyZ');const own=__lumen.gift;await wait(650);press('KeyZ');const shut=__lumen.gift;I.hold('left');step(20);I.releaseAll();
    check('a gift says its keys as it is found, and the garden waits',got==='glide'&&how.join()==='Space'&&still,{got,how,still});check('... it goes at a press, but not at one that was already on its way, nor at the key of the map; its own key shows it once more first (v6.10)',early==='glide'&&other==='glide'&&own==='glide'&&shut===''&&S().x<x0&&$('gift-panel').hidden,{early,other,own,shut});
    {const page=async(room,x,y,had,go)=>{__lumen.gifts(true);begin();__px.set({abilities:had});warp(room,x,y);step(20);tap('interact');for(let k=0;k<90&&!__lumen.gift;k++)step(1);const id=__lumen.gift;await wait(1050);const r=await go();return [id,...r];};
     const d=await page('archive',205,254,[],async()=>{press('ShiftLeft');const a=__lumen.gift;press('ShiftLeft');const b=__lumen.gift;await wait(650);press('ShiftLeft');return [a,b,__lumen.gift];});
     check('the page of the dash: its key shows it once more, stays while it is shown, and then closes it (v6.10)',d.join()==='dash,dash,dash,',d);
     const m=await page('bellpit',179,166,['dash','double'],async()=>{press('ArrowDown');const a=__lumen.gift;press('KeyJ');const b=__lumen.gift;await wait(650);press('KeyJ');return [a,b,__lumen.gift];});
     check('the page of the stomp: down and the blade together are one press',m.join()==='stomp,stomp,stomp,',m);}
    begin();const twice=find();check('in the next journey it only says its name',twice===''&&S().abilities.includes('glide')&&!$('toast').hidden&&!caps($('toast')).length,{twice,t:$('toast').textContent});
    let told=0;__px.set({abilities:['dash','double','stomp','glide','lantern','ember']});for(const [r,x] of [['aqueduct',190],['deepdrain',400],['glassroof',400],['shadecourt',900],['bellpit',300]]){warp(r,x);for(let k=0;k<240;k+=6){if(k%60===0)tap('jump',8);step(6);told+=hint().length+caps($('toast')).length;}}
    check('and nobody who fails with it is taught it again',told===0,{told});__lumen.toggleJournal(true,'held');const held=[...$('held-things').querySelectorAll('[data-gift]')];held.find(b=>b.dataset.gift==='stomp')?.click();check('on the page of what one carries every gift found can be looked up, with its keys',held.length===6&&caps($('held-one')).join()==='↓,J'&&$('held-one').textContent.includes('울림 내려찍기'),{n:held.length,c:caps($('held-one'))});
    const inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1;check('each hangs in its own place on the bough, in the order it was found',held.every((h,i)=>inside(h.getBoundingClientRect(),$('held-bough').getBoundingClientRect())&&held.every((o,j)=>i===j||Math.abs(o.getBoundingClientRect().left-h.getBoundingClientRect().left)>8||Math.abs(o.getBoundingClientRect().top-h.getBoundingClientRect().top)>8))&&held.map(b=>b.dataset.gift).join()===__lumen.save.abilities.filter(a=>held.some(b=>b.dataset.gift===a)).join(),held.map(b=>b.dataset.gift));__lumen.toggleJournal(false);step(2);
    begin();__px.set({abilities:[]});__lumen.toggleJournal(true,'held');check('with nothing found yet the page says so and holds no empty places',!$('held-things').children.length&&!!$('held-one').textContent.trim()&&!$('held-one').querySelector('canvas')&&document.activeElement.dataset.leaf==='held',$('held-one').textContent);__lumen.toggleJournal(false);step(2);__lumen.gifts(false);begin();
    __lumen.everySign=true;warp('atrium',390);step(30);const all=sign();__lumen.everySign=false;check('(the check itself can see a cap)',all.length>0,{all});
    return {results};
  },
  async again(){
    __px.pause(true);const caps=()=>[...document.querySelectorAll('#hint kbd,#prompt kbd,#beckon kbd')].filter(shown).map(k=>k.textContent);let more=[];
    __lumen.start('day');for(let k=0;k<1200;k+=10){step(10);more.push(...caps());}warp('atrium',390);step(60);more.push(...caps());
    sweep();return {results:[{name:'nor does the page after it was closed and opened',pass:more.length===0,evidence:{more:more.slice(0,8)}}]};
  },
  async walker(){                                                    // who never stands still: the one key not learned is shown where it is needed
    __px.pause(true);const results=[],check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence}),caps=()=>[...document.querySelectorAll('#hint kbd')].filter(shown).map(k=>k.textContent);
    __lumen.leaveToTitle();sweep();__lumen.start('day');step(2);$('confirm-restart').click();step(200);
    let foe=null;for(const id of ['garden','canopy','archive','aqueduct']){warp(id,300);const e=S().enemies.find(e=>e.hp>0);if(e){foe=[id,e];break;}}
    I.hold('right');step(10);I.releaseAll();warp(foe[0],Math.max(30,Math.round(foe[1].x)-70),Math.round(foe[1].y??254));let hit=[];for(let k=0;k<200&&!hit.length;k++){I.hold(k%40<20?'left':'right');step(1);if(k%20===19)I.releaseAll();hit=caps();}I.releaseAll();
    check('near the first enemy the key of the blade is shown to who has not used it',hit.join()==='J',{hit,foe:foe[0]});
    for(let k=0;k<900&&caps().length;k++)step(1);warp('atrium',495);const after=new Set();for(let k=0;k<1500;k++){step(1);for(const c of caps())after.add(c);}
    check('and who then stands still is shown the leap, not the blade again',after.has('Space')&&!after.has('J'),{after:[...after]});sweep();
    return {results};
  },
  async pace(){
    __px.pause(true);const caps=()=>[...document.querySelectorAll('#hint kbd')].filter(shown).map(k=>k.textContent);
    __lumen.leaveToTitle();sweep();location.search.includes('fresh')||0;__lumen.start('day');step(2);$('confirm-restart').click();step(200);
    let got=[],at=0;for(;at<60*40&&!got.length;at++){if(at%30===0){I.releaseAll();I.hold(at%60?'left':'right');}step(1);got=caps();}I.releaseAll();sweep();
    return {results:[{name:'who only walks to and fro is told of the leap too',pass:got.includes('Space')&&!got.includes('←'),evidence:{got,at}}]};
  },
};
