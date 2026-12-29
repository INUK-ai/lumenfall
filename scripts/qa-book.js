// One book, quiet play and a map that can be read (v6.2, docs/decisions/0063): the ribbons by pointer and by key, what rests while
// one plays, the two scales of the map, and that no word is under 11 px or under an ornament. Run at three window sizes.
(async()=>{
  const I=__px.input,S=()=>__px.state(),$=id=>document.getElementById(id),results=[],step=(n=1)=>__px.step(n),wait=ms=>new Promise(r=>setTimeout(r,ms));
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});},A=await import('/atlas.js'),W=await import('/world.js');
  const press=(code,key=code)=>{const e=new KeyboardEvent('keydown',{key,code,bubbles:true,cancelable:true});(document.activeElement||document.body).dispatchEvent(e);(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keyup',{key,code,bubbles:true}));return e.defaultPrevented;};
  const known=()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/settings/.test(k))||'')||'{}').keys||{},T3=['map-button','pause-button'],thumbs=matchMedia('(pointer:coarse)').matches;
  __px.pause(true);for(const k of Object.keys(localStorage))if(k.startsWith('lumenfall.'))localStorage.removeItem(k);
  const begin=(mode='day')=>{__lumen.forgetStory();__lumen.leaveToTitle();__lumen.setStory(mode==='day'?{memories:['atrium:a','garden:b','archive:a']}:{ended:{day:true}});__lumen.start(mode);step(3);$('confirm-restart').click();step(5);__px.set({abilities:['dash','double','stomp','glide'],health:3});I.releaseAll();};
  const open=()=>S().paused&&!$('pause-panel').hidden?'rest':!$('map-panel').hidden?'map':!$('held-panel').hidden?'held':!$('journal-panel').hidden?'journal':'',ribs=()=>[...document.querySelectorAll('.ribbons button')],rib=l=>ribs().find(b=>b.dataset.leaf===l),lit=()=>ribs().filter(b=>b.classList.contains('on')).map(b=>b.dataset.leaf).join();
  const hit=e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!q&&(q===e||e.contains(q));},seen=e=>getComputedStyle(e).opacity;
  const F=$('game-frame'),compact=F.classList.contains('compact');

  // ---- quiet play
  begin();window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',movementX:4,movementY:0,bubbles:true}));step(60);await wait(600);
  check('at first the buttons of the map and the rest are there: two pictures and no letter',T3.every(k=>seen($(k))!=='0'&&!$(k).textContent.trim())&&!$('sound').offsetParent&&!$('fullscreen').offsetParent&&!!$('journal-button').offsetParent===$('journal-button').classList.contains('fresh'),{o:T3.map(k=>seen($(k)))});
  step(200);await wait(600);
  check('left alone, the buttons fade out and the hearts stay',(thumbs||T3.every(k=>seen($(k))==='0'||seen($('frame-tools'))==='0'))&&seen($('hearts'))!=='0',{o:T3.map(k=>seen($(k))),t:seen($('frame-tools'))});
  check('and the count of the day rests with them',seen($('shard-hud'))==='0',{});
  window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',movementX:4,movementY:0,bubbles:true}));step(2);await wait(600);
  check('the mouse brings them back',T3.every(k=>+seen($(k))>.5)&&seen($('shard-hud'))==='1',{o:T3.map(k=>seen($(k)))});
  $('view').focus();

  // ---- the ribbons
  $('map-button').click();step(3);const where={};for(const b of ribs())where[b.dataset.leaf]=Math.round(b.getBoundingClientRect().left);
  check('the map has the three names of the book over it, its own is the lit one, and the first focus is the sheet',ribs().length===3&&lit()==='map'&&document.activeElement===$('atlas')&&ribs().every(hit),{lit:lit(),hit:ribs().map(hit),n:ribs().length});
  check('a click on the button teaches no key',!known().map,{u:known()});
  rib('journal').click();step(3);
  check('from the map to the chronicle in one press',open()==='journal'&&lit()==='journal'&&document.activeElement.classList.contains('journal-entry'),{o:open(),a:document.activeElement.className});
  const mid=()=>{const q=lit()&&rib(lit()).getBoundingClientRect();return q&&Math.abs(q.left+q.width/2-innerWidth/2)<innerWidth*.12;},m1=mid();rib('held').click();step(3);
  check('from the chronicle to what one carries, and the name of the page that lies open stands in the middle',open()==='held'&&lit()==='held'&&m1&&mid()&&document.activeElement.classList.contains('held-gift'),{o:open(),m1,m2:mid(),a:document.activeElement.className});
  const turn=[];for(const c of ['BracketRight','BracketRight','BracketRight','BracketLeft']){press(c);step(3);turn.push(open());}
  check('the brackets turn the pages, and they go round',turn.join()==='journal,map,held,map',turn);rib('held').click();step(3);
  {const g=[...document.querySelectorAll('.held-gift')],a=document.activeElement;press('ArrowLeft');const b=document.activeElement;press('ArrowRight');check('the arrows walk the bough, and what they come to is what is told of',g.length===4&&b!==a&&g.includes(b)&&document.activeElement===a&&a.getAttribute('aria-pressed')==='true'&&!!$('held-one').querySelector('h3').textContent,{n:g.length});}
  const id0=S().tick,x9=S().x;I.hold('right');step(8);I.releaseAll();step(1);check('the garden waits meanwhile',S().x===x9,{id0,x9,x:S().x});
  I.tap('map');step(3);check('the key of the map goes straight across',open()==='map'&&lit()==='map'&&!S().paused,{o:open()});
  check('and is known from then on',!!known().map,{u:known()});
  ribs()[0].focus();const at0=JSON.stringify(__lumen.map.at||0);press('ArrowRight');const a1=document.activeElement===ribs()[1];press('ArrowRight');const a2=document.activeElement===ribs()[2];I.hold('right');step(20);I.releaseAll();step(1);
  check('the arrows walk the ribbons and leave the cursor of the map alone',a1&&a2&&JSON.stringify(__lumen.map.at||0)===at0,{a1,a2,at:__lumen.map.at});
  I.tap('pause');step(3);check('ESC closes the book',open()===''&&!document.querySelector('.ribbons'),{o:open()});
  step(200);await wait(600);
  check('and the buttons rest again',thumbs||T3.every(k=>seen($(k))==='0'||seen($('frame-tools'))==='0'),{m:seen($('map-button')),j:seen($('journal-button')),p:seen($('pause-button'))});
  I.tap('pause');step(3);$('settings-open').click();$('keys-open').click();step(3);
  check('the keys lie over the rest, which is out of sight, and there is no book there',!$('keys-panel').hidden&&getComputedStyle($('pause-panel')).visibility==='hidden'&&!document.querySelector('.ribbons'),{});
  document.querySelector('.key-slot[data-act=map]').click();window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyB',key:'b',bubbles:true,cancelable:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyB',key:'b',bubbles:true}));step(2);
  check('a key that was changed is named by its button, and is not introduced again',!!known().map&&$('map-button').ariaLabel==='지도 B'&&($('beckon').hidden||!/>B</.test($('beckon').innerHTML)),{u:known(),t:$('map-button').ariaLabel});
  // (Codex: a page put on an arrow is still that page's key, whatever has the focus)
  document.querySelector('.key-slot[data-act=map]').click();window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',bubbles:true,cancelable:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight',key:'ArrowRight',bubbles:true}));step(1);$('close-keys').click();if(!$('keys-panel').hidden)$('close-keys').click();$('resume').click();step(3);
  I.tap('journal');step(3);press('ArrowRight');step(3);const over=open();I.tap('pause');step(3);check('a page put on an arrow key opens from the list all the same',over==='map',{over,t:$('map-button').textContent});I.tap('pause');step(3);$('settings-open').click();$('keys-open').click();step(2);
  $('keys-reset').click();if(!$('keys-panel').hidden)$('close-keys').click();if(!$('keys-panel').hidden)$('close-keys').click();step(2);
  check('and closed they give the settings back',open()==='rest'&&!$('settings-panel').hidden&&document.activeElement===$('keys-open'),{o:open(),a:document.activeElement.id});
  $('resume').click();step(3);

  // ---- (Codex) out of the rest by its own ways: nothing of the book is left behind
  const clear=()=>!document.querySelector('.ribbons')&&getComputedStyle(document.querySelector('.hud-right')).visibility==='visible';
  I.tap('pause');step(3);__lumen.leaveToTitle();__lumen.start('day');step(5);const c1=clear();I.tap('pause');step(3);$('restart').click();$('confirm-restart').click();step(5);const c2=clear();
  check('by the title or begun again, the right side of the glass is there',c1&&c2,{c1,c2});__px.set({abilities:['dash','double','stomp','glide'],health:3});
  const tab=(shift=false)=>{const e=new KeyboardEvent('keydown',{key:'Tab',code:'Tab',shiftKey:shift,bubbles:true,cancelable:true});document.activeElement.dispatchEvent(e);};
  const round={};for(const [k,panel] of [['map','map-panel'],['journal','journal-panel']]){I.tap(k);step(3);let inside=true,all=0;for(let i=0;i<60;i++){tab();inside&&=$(panel).contains(document.activeElement);if(document.activeElement===rib('held'))all++;}round[k]=inside&&all>0;I.tap('pause');step(3);}
  check('Tab goes round the page and never behind it',round.map&&round.journal,round);
  I.tap('map');step(3);I.tap('map');step(3);
  // up on the map, by the keyboard alone
  I.tap('map');step(3);I.hold('right');step(3);I.releaseAll();step(2);const y0=__lumen.map.at[1];window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp',key:'ArrowUp',bubbles:true,cancelable:true}));step(40);window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp',key:'ArrowUp',bubbles:true}));const y1=__lumen.map.at[1];step(20);
  check('the cursor of the map goes up by the keyboard, and stops with the key',y1<y0-3&&__lumen.map.at[1]===y1,{y0,y1,then:__lumen.map.at[1]});I.tap('pause');step(3);
  { const F2=$('map-far');const w0=__lumen.map.view.w;I.tap('map');step(3);const near0=__lumen.map.view.w,ev=(t,code,key,o={})=>window.dispatchEvent(new KeyboardEvent(t,{code,key,bubbles:true,cancelable:true,...o}));
    const f0=$('map-far').hidden;ev('keydown','ShiftLeft','Shift',{shiftKey:true});step(2);tab(true);step(2);ev('keyup','ShiftLeft','Shift');step(2);const w1=__lumen.map.view.w;ev('keydown','ShiftLeft','Shift',{shiftKey:true});step(2);ev('keyup','ShiftLeft','Shift');step(2);const w2=__lumen.map.view.w;
    check('Shift on its way to Tab leaves the scale of the map alone',w1===near0&&(f0?w2===near0:w2>near0),{near0,w1,w2,f0});I.tap('pause');step(3); }
  { I.tap('pause');step(3);$('settings-open').click();$('restart').click();Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));const kept=!$('restart-confirm').hidden&&open()==='rest';delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));$('cancel-restart').click();
    $('pause-credits').click();I.tap('map');step(3);I.tap('journal');step(3);const under=$('map-panel').hidden&&$('journal-panel').hidden&&!$('credits-panel').hidden;$('close-credits').click();$('close-settings').click();$('resume').click();step(3);
    check('a page left and come back to is as it was, and no page opens behind another panel',kept&&under&&open()==='',{kept,under,o:open()}); }
  // (v6.10) the small marks of a chapter are one line; a bracket that was given to something else is that thing's
  { I.tap('journal');step(3);const marks=[...document.querySelector('.yet').children],on=()=>document.activeElement;marks[0].focus();press('ArrowRight');const a=on()===marks[1];press('ArrowLeft');press('ArrowLeft');const b=on()===marks[0];press('ArrowDown');const c=!marks.includes(on())&&on().matches('.journal-entry');marks.at(-1).focus();press('ArrowRight');const d=on()===$('journal-page');I.tap('pause');step(3);
    check('left and right walk the marks of what is lacking, down leaves them, and past the last is the page',a&&b&&c&&d,{a,b,c,d,n:marks.length});
    I.tap('pause');step(3);$('settings-open').click();$('keys-open').click();document.querySelector('.key-slot[data-act=jump][data-slot="2"]').click();window.dispatchEvent(new KeyboardEvent('keydown',{code:'BracketRight',key:']',bubbles:true,cancelable:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'BracketRight',key:']',bubbles:true}));$('close-keys').click();$('resume').click();step(3);
    I.tap('map');step(3);press('BracketRight');step(3);const still=open();I.tap('pause');step(3);I.tap('pause');step(3);$('settings-open').click();$('keys-open').click();$('keys-reset').click();$('close-keys').click();$('resume').click();step(3);check('a bracket given to the leap turns no page',still==='map'&&open()==='',{still});}
  // a pad alone
  { const btn=Array.from({length:17},()=>({pressed:false,value:0})),fake=[{connected:true,buttons:btn,axes:[0,0,0,0]}],own=navigator.getGamepads;navigator.getGamepads=()=>fake;
    const pad=(i,n=2)=>{btn[i]={pressed:true,value:1};step(n);btn[i]={pressed:false,value:0};step(2);};
    pad(9);const p1=open();pad(1);pad(8);const p2=open();pad(5);const p3=open();pad(5);const p4=open();pad(13);pad(13);const li=[...document.querySelector('#journal-list').children].filter(e=>e.matches('.journal-entry,.yet')).findIndex(e=>e.contains(document.activeElement));document.querySelector('#journal-list>.journal-entry').focus();pad(15);const p5=document.activeElement===$('journal-page');pad(14);const p6=document.activeElement.classList.contains('journal-entry');pad(1);const p7=open();
    check('a pad opens the rest and the map, turns the pages with its shoulders, walks the list and goes back',p1==='rest'&&p2==='map'&&p3==='held'&&p4==='journal'&&li===2&&p5&&p6&&p7==='',{p1,p2,p3,p4,li,p5,p6,p7});
    pad(8);const q1=open(),z0=__lumen.map.view.w;pad(2);const z1=__lumen.map.view.w;pad(12,30);const up=!!__lumen.map.at;pad(1);const q2=open();
    check('and on the map: the cross is the cursor, B closes',q1==='map'&&up&&q2==='',{q1,z0,z1,up,q2});
    pad(9);const f0=document.activeElement===$('resume');pad(13);const f1=document.activeElement===$('settings-open');pad(0);const s0=!$('settings-panel').hidden;pad(13);const s1=document.activeElement===$('pause-full');pad(1);const s2=$('settings-panel').hidden&&open()==='rest'&&document.activeElement===$('settings-open');pad(12);const x0=S().x,yy=S().y;pad(0);const f2=open();
    check('in the rest it walks from word to word, A presses, and B comes back from the settings to the rest',f0&&f1&&s0&&s1&&s2&&f2===''&&!S().paused,{f0,f1,s0,s1,s2,f2,x0,yy});
    __lumen.leaveToTitle();$('play').focus();pad(0);step(3);check('and the title is left with A',$('intro').hidden,{});
    navigator.getGamepads=own; }
  I.releaseAll();I.tap('down');step(3);

  // ---- something new, and something lacking
  __px.set({warp:{room:'garden',x:400,y:254},health:3});step(60);
  begin('night');step(400);await wait(500);check('by night the shards are what one spends: their count stays',seen($('shard-hud'))==='1',{o:seen($('shard-hud'))});

  // ---- the map, near and whole
  const every=Object.fromEntries(Object.entries(W.WORLD).map(([id,r])=>[id,A.fullMask(r)]));begin();__lumen.leaveToTitle();
  localStorage.setItem('lumenfall.qa.one.v1',JSON.stringify({room:'garden',checkpoint:[812,254],abilities:['dash','double'],seals:[],gems:[],visited:Object.keys(every),ended:false,seconds:90,rev:2e7}));localStorage.setItem('lumenfall.qa.one.v1.chart',JSON.stringify({v:1,seen:every}));__lumen.start('day');step(3);I.tap('map');step(3);
  const scale=()=>$('atlas').getBoundingClientRect().width*(devicePixelRatio||1)/$('atlas').width,inView=()=>{const V=__lumen.map.view;return Object.entries(A.layoutOf()).filter(([id])=>__lumen.chart.seen[id]).filter(([,b])=>b.x>=V.x&&b.x+b.w<=V.x+V.w&&b.y>=V.y&&b.y+b.h<=V.y+V.h).length;};
  const near=scale(),n1=inView(),L=A.layoutOf().garden,V=__lumen.map.view;
  check('it opens near, about the keeper, at a whole number of px',Math.abs(near-Math.round(near))<.02&&near>=F.getBoundingClientRect().height*(devicePixelRatio||1)/300&&L.x<V.x+V.w&&L.x+L.w>V.x,{near,h:F.clientHeight,V});
  I.tap('dash');step(3);const far=scale(),n2=inView();check('one key shows the whole',far<near&&n2>n1&&n2>=15,{far,n1,n2});
  $('atlas').dispatchEvent(new WheelEvent('wheel',{deltaY:-100,bubbles:true,cancelable:true}));step(2);const back=scale();$('atlas').dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}));step(2);const out=scale();$('map-far').click();step(2);
  check('the wheel and the button do the same',back===near&&out===far&&scale()===near,{back,out,now:scale()});
  const p=document.querySelector('#map-panel .leaf').getBoundingClientRect(),B=$('map-panel').getBoundingClientRect();check('and the page stays on the glass',p.left>=B.left-1&&p.right<=B.right+1&&p.bottom<=B.bottom+1&&p.top>=B.top-1,{p:[p.left,p.top,p.right,p.bottom],B:[B.left,B.top,B.right,B.bottom]});
  I.tap('pause');step(3);

  // ---- every word can be read
  const words=(root)=>{const R=$(root),leaf=R.querySelector('.leaf,.rest,.intro-panel')||R,q=leaf.getBoundingClientRect(),z=leaf.currentCSSZoom||1,c=parseFloat(getComputedStyle(leaf,'::before').borderTopWidth)*z||0,rim=leaf.matches('.atlas')&&c>0,out=[],under=[],off=[];
    const w=document.createTreeWalker(R,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.trim(),e=n.parentElement;if(!t||e.closest('.sr')||getComputedStyle(e).visibility==='hidden')continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(!b.width||!b.height)continue;
      const s=parseFloat(getComputedStyle(e).fontSize)*(e.currentCSSZoom||1);if(s<10.9)out.push(t.slice(0,12)+' '+s.toFixed(1));
      if(e.closest('.journal-list,.journal-page,.more,.leaf-body'))continue;                                              // (these scroll inside their own frame)
      if(b.right>innerWidth+1||b.bottom>innerHeight+1||b.left<-1||b.top<-1)off.push(t.slice(0,12));
      if(rim&&[[q.left,q.top],[q.right-c,q.top],[q.left,q.bottom-c],[q.right-c,q.bottom-c]].some(([x,y])=>b.right>x+1&&b.left<x+c-1&&b.bottom>y+1&&b.top<y+c-1))under.push(t.slice(0,12));}
    return {small:out,under,off};};
  const say=(name,root)=>{const v=words(root);check(name+': no word under 11 px, none under an ornament, none off the glass',!v.small.length&&!v.under.length&&!v.off.length,v);};
  I.tap('map');step(3);say('the map','map-panel');rib('held').click();step(3);say('what one carries','held-panel');I.tap('journal');step(3);say('the chronicle','journal-panel');
  const pg=$('journal-page');pg.focus();const s0=pg.scrollTop,can=pg.scrollHeight-pg.clientHeight>6;press('ArrowDown');check('a page that runs on can be read to its end with the keys',!can||pg.scrollTop>s0&&pg.classList.contains('more'),{can,top:pg.scrollTop});press('ArrowLeft');check('and left is the way back to the list',document.activeElement.classList.contains('journal-entry'),{a:document.activeElement.className});
  I.tap('pause');step(3);I.tap('pause');step(3);say('the rest','pause-panel');$('settings-open').click();step(2);say('the settings','settings-panel');$('keys-open').click();step(2);say('the keys','keys-panel');$('close-keys').click();$('resume').click();step(3);
  __lumen.leaveToTitle();step(5);check('on the title there is no book',!document.querySelector('.ribbons'),{});say('the title','intro');
  return {frame:[F.clientWidth,F.clientHeight,compact],results};
})()
