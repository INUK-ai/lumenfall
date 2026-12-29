// v4.5 in the real app at ?test=1: the keeper's own map (walked, marked, kept), the stones that were not read yet, the
// chronicle's unread pages, and that nothing on the screen explains or gives a place away.
(async()=>{
  const W=await import('/world.js'),A=await import('/atlas.js');
  const S=()=>__px.state(),step=n=>__px.step(n),$=id=>document.getElementById(id),results=[],I=__px.input;
  const check=(name,pass,evidence)=>results.push({name,pass:!!pass,evidence});
  const warp=(room,x,y=254)=>{I.releaseAll();__px.set({warp:{room,x,y}});step(30);};
  const again=(mode='day')=>{__px.set({journey:mode});step(3);$('confirm-restart').click();step(3);};
  const map=()=>{I.tap('map',2);step(4);},px=()=>{const V=__lumen.map.view,D=$('atlas').getContext('2d').getImageData(0,0,V.w,V.h).data,n={};for(let i=0;i<D.length;i+=4)if(D[i+3]){const k=(D[i]<<16|D[i+1]<<8|D[i+2]).toString(16);n[k]=(n[k]||0)+1;}return n;};
  const click=(x,y,type='mouse')=>{const b=$('atlas').getBoundingClientRect(),V=__lumen.map.view;$('atlas').dispatchEvent(new PointerEvent('click',{bubbles:true,pointerType:type,clientX:b.left+(x+.5-V.x)/V.w*b.width,clientY:b.top+(y+.5-V.y)/V.h*b.height}));};
  const kept=()=>JSON.parse(localStorage.getItem('lumenfall.qa.one.v1.chart')||'null');
  __px.pause(true);again();

  // ---- walked
  const seen=()=>__lumen.chart.seen;step(20);
  const m0=seen().atrium;check('a new journey knows only the ground about the keeper',Object.keys(seen()).join()==='atrium'&&m0>0&&m0<A.fullMask(W.ROOMS.atrium),{seen:seen()});
  map();const f=$('game-frame').getBoundingClientRect(),p=document.querySelector('#map-panel .leaf').getBoundingClientRect(),cv=$('atlas').getBoundingClientRect(),V=__lumen.map.view,scale=cv.width*devicePixelRatio/V.w;
  check('the map lies whole in the picture, each of its px a whole number of screen px',!$('map-panel').hidden&&p.left>=f.left-1&&p.right<=f.right+1&&p.top>=f.top-1&&p.bottom<=f.bottom+1&&Math.abs(scale-Math.round(scale))<.02&&scale>=1,{scale,panel:[p.width,p.height],frame:[f.width,f.height]});
  check('it names the room one is in and no other, asks for nothing and lists nothing',$('map-where').textContent===W.ROOMS.atrium.name&&$('map-names').children.length===1&&!/인장|조각|목표|세요/.test(document.querySelector('#map-panel .leaf').innerText.replace($('map-note').innerText,'')),{text:document.querySelector('#map-panel .leaf').innerText});
  const few=px()['23302d']||0;map();
  __px.set({invulnerable:true});for(const x of [60,240,420,600,780,900])warp('atrium',x);step(20);map();const more=px()['23302d']||0;map();
  check('walking on makes more of the room known, and the sheet draws it',seen().atrium===A.fullMask(W.ROOMS.atrium)&&more>0,{few,more,seen:seen()});
  I.releaseAll();warp('atrium',40);I.hold('left');for(let i=0;i<120&&S().room==='atrium';i++)step(1);I.releaseAll();step(40);
  check('a room walked into is on it from the first step, as far as one has come',S().room==='garden'&&seen().garden>0&&seen().garden<A.fullMask(W.ROOMS.garden),{room:S().room,seen:seen()});

  // ---- marked
  map();const L=A.layoutOf().atrium,pins=()=>__lumen.chart.pins;
  check('four signs, one of them chosen, each with a name for a reader',$('map-pins').children.length===4&&$('map-pins').querySelectorAll('[aria-pressed=true]').length===1&&[...$('map-pins').children].every(b=>b.getAttribute('aria-label')),null);
  check('the first time a line says that one may mark it',!$('map-note').hidden||pins().length>0,null);
  $('map-pins').children[0].click();click(L.x+30,L.y+14);const one=pins().slice();
  $('map-pins').children[2].click();click(L.x+60,L.y+8);const two=pins().slice();
  check('a press sets the chosen sign where it was pressed',one.length===1&&one[0].k==='thorn'&&one[0].r==='atrium'&&Math.abs(one[0].x-360)<14&&two.length===2&&two[1].k==='arrow',{one,two});
  check('it is drawn in its own colour, and kept at once',px()['c85a44']>10&&px()['a5d7bd']>10&&kept()?.pins.length===2,{px:px()['c85a44'],kept:kept()});
  check('once one was set the line is gone',$('map-note').hidden,null);
  click(L.x+32,L.y+13);check('a press on a sign takes it away',pins().length===1&&pins()[0].k==='arrow',{pins:pins()});
  click(L.x+30,L.y+80);check('nothing can be set where nothing is known',pins().length===1,{pins:pins()});
  // by the keys alone
  $('atlas').focus();I.tap('jump',2);step(3);const kind=__lumen.map.pin;I.tap('right',2);step(3);const at0=__lumen.map.at;I.hold('right');step(40);I.releaseAll();step(2);const at1=__lumen.map.at;I.tap('interact',2);step(3);const keyed=pins().at(-1);
  check('with the keys alone: the leap turns to the next sign, the arrows walk the cursor, the look key sets it',kind==='ring'&&at0&&at1&&at1[0]>at0[0]+10&&pins().length===2&&keyed.k==='ring',{kind,at0,at1,keyed});
  I.tap('interact',2);step(3);check('... and takes it away again',pins().length===1,{pins:pins()});
  const x0=S().x;check('the keeper stood still meanwhile',S().mapOpen&&S().x===x0,null);map();
  // kept: the journey left and taken up again, the other journeys have their own
  __lumen.leaveToTitle();__lumen.start('day');step(3);check('the marks and the walked rooms are there when the journey is taken up again',pins().length===1&&seen().garden>0,{chart:__lumen.chart});
  // (v5.0) one map for the whole journey: the night goes on with it, and marks where the shards lie again
  __px.set({abilities:['dash','double'],seals:['leaf','tide'],gems:['garden:0','garden:1']});warp('atrium',495);I.tap('interact',2);for(let k=0;k<700&&S().mode==='day'||k<700&&S().finale;k++)step(1);step(5);
  check('the night has the same map: the mark and the walked rooms are there',S().mode==='night'&&pins().length===1&&seen().garden>0&&__lumen.save.past.gems.length===2,{mode:S().mode,chart:__lumen.chart,past:__lumen.save.past});
  $('confirm-restart').click();step(3);check('a journey begun again begins its map again',pins().length===0&&Object.keys(seen()).join()==='atrium',{chart:__lumen.chart});
  // a record from before there were maps
  again('day');
  __lumen.leaveToTitle();localStorage.setItem('lumenfall.qa.one.v1',JSON.stringify({room:'garden',checkpoint:[812,254],abilities:['dash'],seals:[],gems:[],visited:['atrium','garden','archive'],ended:false,seconds:90,rev:1e7}));localStorage.removeItem('lumenfall.qa.one.v1.chart');__lumen.start('day');step(3);
  check('a record from before there were maps knows the rooms it had visited, whole',['atrium','garden','archive'].every(id=>seen()[id]===A.fullMask(W.ROOMS[id])),{seen:seen()});
  for(const bad of ['{','[]','{"v":1,"seen":{"atrium":"x"},"pins":[{"r":"nowhere"}],"read":7}']){__lumen.leaveToTitle();localStorage.setItem('lumenfall.qa.one.v1.chart',bad);__lumen.start('day');step(3);map();const ok=S().mapOpen;map();check('a damaged map is no harm: '+bad.slice(0,12),ok&&S().room==='garden',{chart:__lumen.chart});}
  // every room of all three journeys, whole
  const every=Object.fromEntries(Object.entries(W.WORLD).map(([id,r])=>[id,A.fullMask(r)]));__lumen.leaveToTitle();
  localStorage.setItem('lumenfall.qa.one.v1',JSON.stringify({room:'garden',checkpoint:[812,254],abilities:['dash','double'],seals:[],gems:[],visited:Object.keys(every),ended:false,seconds:90,rev:2e7}));localStorage.setItem('lumenfall.qa.one.v1.chart',JSON.stringify({v:1,seen:every}));__lumen.start('day');step(3);map();$('map-far').click();step(2);   // (v6.2: it opens near; the whole is one press away)
  const inView=(b,V)=>b.x>=V.x&&b.x+b.w<=V.x+V.w&&b.y>=V.y&&b.y+b.h<=V.y+V.h,known=()=>Object.entries(A.layoutOf()).filter(([id])=>seen()[id]).map(v=>v[1]);
  check('by day the whole garden is on the sheet at one look',known().length===25&&known().every(b=>inView(b,__lumen.map.view))&&$('map-names').children.length===25,{view:__lumen.map.view,n:known().length});map();
  __lumen.setStory({ended:{day:true,night:true},truth:true,choice:'answer'});__lumen.start('far');step(3);const last=JSON.parse(localStorage.getItem('lumenfall.qa.one.v1'));__lumen.leaveToTitle();
  localStorage.setItem('lumenfall.qa.one.v1',JSON.stringify({...last,visited:Object.keys(every),rev:3e7}));localStorage.setItem('lumenfall.qa.one.v1.chart',JSON.stringify({v:1,laid:2,seen:every}));__lumen.start();step(3);map();$('map-far').click();step(2);
  const q=document.querySelector('#map-panel .leaf').getBoundingClientRect(),VV=__lumen.map.view,LL=known();
  // the panel keeps to the frame; whatever of the garden does not fit on it at once is walked to with the arrows (v5.0)
  const sawn=new Set(),look=()=>{const V=__lumen.map.view;LL.forEach((b,i)=>{if(inView(b,V))sawn.add(i);});};look();const whole=sawn.size,ticks=[];
  for(const d of ['left','right','down','up']){I.hold(d);let k=0,at='';for(;k<900;k+=30){step(30);look();const n=JSON.stringify(__lumen.map.view)+JSON.stringify(__lumen.map.at||0);if(n===at)break;at=n;}ticks.push(k);I.releaseAll();step(2);}
  check('all of the garden can be brought into the sheet, most of it at once',q.right<=f.right+1&&q.bottom<=f.bottom+1&&LL.length===34&&sawn.size===34&&whole>=LL.length-6&&$('map-names').children.length===LL.length,{view:VV,whole,sawn:sawn.size,of:LL.length,ticks,names:$('map-names').children.length});map();

  // ---- read
  again();const r=W.ROOMS.atrium.lore[0];warp('atrium',r.x-5);step(6);const un=$('prompt').innerText;
  I.tap('interact',2);step(4);const body=$('toast-body').textContent;check('a stone is read as it was, and is known as read from then on',body===r.text&&__lumen.chart.read.includes('atrium:0')&&kept().read.includes('atrium:0'),{un,body,read:__lumen.chart.read});
  step(420);I.tap('interact',2);step(4);check('read again it says the same and is counted once',$('toast-body').textContent===r.text&&__lumen.chart.read.length===1,{read:__lumen.chart.read});
  __px.set({abilities:['dash','double']});const c=W.GARDEN.canopy.lore[0];warp('canopy',c.x-5,c.y-18);step(30);I.tap('interact',2);step(4);const old=__lumen.chart.read.includes('canopy:0');__px.set({seals:['leaf']});step(420);
  const fresh=!__lumen.chart.read.includes('canopy:0+');I.tap('interact',2);step(4);check('a stone that has something new to say is unread again',old&&fresh&&__lumen.chart.read.includes('canopy:0+')&&$('toast-body').textContent===c.after,{read:__lumen.chart.read,body:$('toast-body').textContent});
  const drawn=[];for(const [id,room] of Object.entries(W.GARDEN))for(const l of room.lore)if(/키로|\{|눌러|누르|세요/.test(l.text+(l.after||'')))drawn.push(id);
  check('no stone names a key or tells the keeper what to do',!drawn.length,{drawn});

  // ---- the chronicle
  again();warp('garden',860);const mem=S().story?.here||[];
  for(let k=0;k<3&&!__lumen.story.memories.length;k++){const M=(await import('/story.js')).MEMORIES.find(m=>m.room==='garden'&&S().here?.includes(m.id))||(await import('/story.js')).MEMORIES.find(m=>m.id==='garden:a');__px.set({teleport:[M.x-5,M.y-9]});step(10);}
  step(700);__lumen.setStory({...__lumen.story,truth:false});step(4);I.tap('journal',2);step(4);const list=[...document.querySelectorAll('.journal-entry.found[data-page]')],un1=list.filter(b=>b.classList.contains('unread')).length;
  check('in the chronicle every found page can be told read from unread',!list.length||list.every(b=>b.dataset.page),{found:list.length,unread:un1,mem});
  const left=()=>document.querySelectorAll('.journal-entry.unread').length,first=list[0],late=ms=>new Promise(ok=>setTimeout(ok,ms));
  await late(1100);check('the chronicle opening on a page does not read it',un1>0&&first.classList.contains('unread')&&document.activeElement===first,{un1,left:left()});
  document.querySelector('.journal-entry.missing').focus();first.focus();document.querySelector('.journal-entry.missing').focus();await late(1100);check('nor do the keys going past it',left()===un1,{un1,left:left()});
  first.focus();await late(1100);check('staying on it with the keys does, and a reader is told so',left()===un1-1&&!first.hasAttribute('aria-description'),{left:left()});
  for(const b of list)b.click();check('a page that was opened is read',left()===0,null);I.tap('journal',2);step(4);
  I.tap('journal',2);step(4);check('and it is still read when the chronicle opens again',left()===0,null);I.tap('journal',2);step(4);

  $('confirm-restart').click();step(2);
  return {pass:results.every(r=>r.pass),results};
})()
