// To rest and to come to the end (v6.1, docs/decisions/0062): the leaf, the question before all is begun again, and the light that runs
// through the journey's picture, by keys and by the pointer.
(async()=>{
  const I=__px.input,S=()=>__px.state(),$=id=>document.getElementById(id),results=[],step=(n=1)=>__px.step(n);
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});},rect=e=>e.getBoundingClientRect(),shown=e=>!!e&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden';
  const press=(key,o={})=>{const e=new KeyboardEvent('keydown',{key,code:key===' '?'Space':key,bubbles:true,cancelable:true,...o});(document.activeElement||document.body).dispatchEvent(e);return e.defaultPrevented;};
  const drawn=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,t=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3])t.add(d[i]<<16|d[i+1]<<8|d[i+2]);return t.size;};
  __px.pause(true);
  for(const k of ['lumenfall.qa.one.v1','lumenfall.qa.records.v1','lumenfall.qa.story.v1'])localStorage.removeItem(k);
  const begin=(mode,choice='answer')=>{__lumen.forgetStory();__lumen.leaveToTitle();__lumen.setStory(mode==='day'?{}:{ended:{day:true,night:mode==='far'},truth:mode==='far',choice:mode==='far'?choice:null});__lumen.start(mode);step(3);$('confirm-restart').click();step(5);__px.set({abilities:['dash','double','stomp','glide'],health:5});I.releaseAll();};
  const rest=()=>{I.tap('pause');step(3);},on=()=>S().paused&&!$('pause-panel').hidden;

  // ---- the leaf
  for(const [mode,room] of [['day','archive'],['day','belfry'],['night',null],['far','salt']]){
    begin(mode);if(room){__px.set({warp:{room,x:300,y:200},health:5});step(60);}
    rest();
    // (v6.10, 0072) three words over the darkened garden, and they keep out of the light the keeper stands in
    const words=[...$('rest-rows').querySelectorAll('.row')].filter(shown).map(rect),P=getComputedStyle($('pause-panel')),k=['--kx','--ky','--kr'].map(n=>parseFloat(P.getPropertyValue(n))),near=q=>Math.hypot(Math.max(q.left-k[0],0,k[0]-q.right),Math.max(q.top-k[1],0,k[1]-q.bottom));
    check(`${mode} ${room||''}: the rest is three words, one under another, out of the keeper's light`,on()&&words.length===3&&words.every((q,i)=>!i||q.top>=words[i-1].bottom-1)&&words.every(q=>near(q)>k[2]*.75&&q.top>=0&&q.bottom<=innerHeight),{words:words.map(q=>[q.left,q.top,q.right,q.bottom].map(Math.round)),light:k.map(Math.round)});
    check(`${mode} ${room||''}: nothing else of the page is over the garden`,!shown($('hearts'))&&!shown(document.querySelector('.hud-right'))&&![...$('frame-tools').children].some(shown),'');
    $('settings-open').focus();$('settings-open').click();
    const lane=[...document.querySelectorAll('#pause-tiles .tile')].filter(shown).map(rect);check(`${mode} ${room||''}: the rows of the settings stand in one column`,lane.length>=8&&lane.every((q,i)=>Math.abs(q.left-lane[0].left)<1&&(!i||q.top>=lane[i-1].bottom-1)),lane.map(q=>Math.round(q.top)));
    if(room==='archive'){
      // the arrows walk the rows, round and round, and the page
      const seenRows=new Set();for(let n=0;n<lane.length;n++){seenRows.add(document.activeElement.id);press('ArrowDown');}
      check('the arrows walk every row of the settings and come round',seenRows.size===lane.length&&document.activeElement===$('pause-sound'),[...seenRows]);
      press('ArrowUp');check('... and up from the first is the last',document.activeElement===$('restart'),document.activeElement.id);
      $('restart').click();
      check('the question takes the place of the rows, and what is safe is under the finger',!shown($('pause-tiles'))&&shown($('confirm-restart'))&&document.activeElement===$('cancel-restart'),document.activeElement.id);
      I.tap('pause');step(3);check('ESC takes the question back and one is still in the settings',on()&&!$('settings-panel').hidden&&$('restart-confirm').hidden&&shown($('pause-tiles'))&&document.activeElement===$('restart'),{on:on(),at:document.activeElement.id});
      const L=[...$('settings-panel').querySelectorAll('button,a[href]')].filter(shown).pop();L.focus();const kept=press('Tab');check('Tab comes round to the settings again',kept&&document.activeElement.closest('#settings-panel')!==null,document.activeElement.id);
      I.tap('pause');step(3);check('ESC goes back to the rest, to the word one came by',on()&&$('settings-panel').hidden&&document.activeElement===$('settings-open'),document.activeElement.id);
      press('ArrowUp');const up=document.activeElement===$('resume');press('ArrowUp');check('the arrows walk its three words too',up&&document.activeElement===$('switch-journey'),document.activeElement.id);
      I.tap('pause');step(3);check('ESC once more goes back to the garden',!S().paused&&$('pause-panel').hidden,'');
      rest();$('settings-open').click();I.tap('map');step(3);check('the key of the map goes from the settings to the map, and nothing is left behind',S().mapOpen&&!S().paused&&$('settings-panel').hidden&&$('pause-panel').hidden,{map:S().mapOpen,paused:S().paused});I.tap('map');step(3);
    }else{I.tap('pause');step(2);I.tap('pause');step(3);}
  }

  // ---- the end
  const W=await import('/world.js');
  const home=choice=>{
    begin('far',choice);for(const r of ['garden','archive','belfry']){__px.set({warp:{room:r,x:200,y:200},health:5});step(3);}
    for(const g of W.FAR_COURTS){const [x,y]=W.FAR[g].lighthouse;__px.set({warp:{room:g,x:x-14,y:y-18},health:5});step(4);I.tap('interact');step(4);}
    __px.set({way:'atrium'});__px.set({teleport:[481,254],ember:90});step(20);I.tap('interact');for(let k=0;k<900&&$('ending').hidden;k++)step(1);
  };
  const right=()=>{const m=/inset\(0(?:px)? ([\d.]+)px/.exec($('journey-lit').style.clipPath);return m?Number(m[1]):-1;},full=()=>right()===0||/^inset\(0(px)?\)$/.test($('journey-lit').style.clipPath);
  home('answer');
  const at0=right(),c0=S().cam;check('at the end the journey sleeps in the earth, drawn whole',!$('ending').hidden&&drawn($('journey-dark'))>20&&drawn($('journey-lit'))>drawn($('journey-dark'))&&at0>0,{at0,css:$('journey-lit').style.clipPath});
  const v=__lumen.view;check('the fire stands to the right of the words',Math.abs((500-(c0.x!==undefined?c0.x:0))/v.w-.8)<.12,{cam:c0,view:v});
  step(110);const mid=right();check('the light runs through it',mid>0&&mid<at0,{at0,mid});
{const a=__lumen.ticks;step(30);check('the clock of all that moves goes on behind the words',__lumen.ticks===a+30,[a,__lumen.ticks]);}
  check('the browser keeps its own keys',!press('F5')&&!press('F11')&&!full(),'');check('a key while it runs brings it home and does nothing else',press('Enter')&&full()&&!$('ending').hidden,{css:$('journey-lit').style.clipPath,hidden:$('ending').hidden});
  check('a key that is held presses nothing',press('Enter',{repeat:true})&&!$('ending').hidden,'');
  step(5);check('the same hand once more does not leave',press(' ')&&!$('ending').hidden,'');step(60);check('after a breath the key is the button\'s',!press('Enter')&&document.activeElement===$('keep-exploring'),document.activeElement.id);
  check('what the journey held is said in words too',/기억 \d+ \/ 21/.test($('end-stats').textContent)&&/빛 조각 \d+ \/ 24/.test($('end-stats').textContent)&&/가져온 불씨 \d \/ 5/.test($('end-stats').textContent),$('end-stats').textContent);
  $('keep-exploring').click();step(60);check('and one stays in the garden, with the view given back',$('ending').hidden&&!__lumen.view.locked,{v:__lumen.view});
  // ---- the window changed while the end stands; and an end that was left before it was seen
  home('answer');const st=$('stage'),soil=()=>{step(2);const v=__lumen.view;return [Math.round(v.x),Math.round(v.y+v.h),Math.round(v.w)];},s0=soil();
  st.style.width='1100px';st.style.height='520px';window.dispatchEvent(new Event('resize'));const s1=soil();st.style.width='';st.style.height='';window.dispatchEvent(new Event('resize'));const s2=soil();
  check('whatever the window, the end sees the whole of the earth and the fire to the right',s0[1]===320&&s1[1]===320&&s2[1]===320&&(s1[2]!==s0[2]||s1[0]===s0[0]),[s0,s1,s2]);
  $('keep-exploring').click();
  begin('far');for(const g of W.FAR_COURTS){const [x,y]=W.FAR[g].lighthouse;__px.set({warp:{room:g,x:x-14,y:y-18},health:5});step(4);I.tap('interact');step(4);}
  __px.set({way:'atrium'});__px.set({teleport:[481,254],ember:90});step(20);I.tap('interact');step(12);const early=$('ending').hidden;__lumen.leaveToTitle();__lumen.start('far');step(2);
  check('an end left as the fire caught is shown on return, the garden light in it',early&&!$('ending').hidden&&S().dark===0&&full()===false,{early,dark:S().dark});
  $('keep-exploring').click();
  // ---- ESC over words: the question goes first
  begin('day');__lumen.words(true);__lumen.leaveToTitle();__lumen.setStory({});__lumen.start('night');step(4);const said=!!__lumen.play||!!S().story?.words;$('pause-button').click();step(2);$('settings-open').click();$('restart').click();I.tap('pause');step(3);
  check('ESC over a scene takes the question back first',S().paused&&$('restart-confirm').hidden,{said,paused:S().paused});I.tap('pause');step(3);I.tap('pause');step(3);check('... and then goes on with it',!S().paused,'');__lumen.words(false);
  home('open');const px=$('journey-lit').getContext('2d'),J=$('journey-lit'),n=[...px.getImageData(J.width-60,0,60,30).data].filter((q,i,a)=>i%4===0&&a[i]===0xff&&a[i+1]===0xe6).length;
  check('where the window was opened again the nine others stay dark',!$('ending').hidden&&n===0,n);
  $('keep-exploring').click();check('the button works from the first moment',$('ending').hidden,'');
  __lumen.forgetStory();
  return {pass:results.every(r=>r.pass),passed:results.filter(r=>r.pass).length,total:results.length,results};
})()
