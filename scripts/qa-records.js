// v3.5 the question of adding one's record, the credits, the first minutes' hints and the local log, in the real app
// at ?test=1 (scripts/records.json). The records page itself is checked by the next steps of the suite.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const $=id=>document.getElementById(id);
  const state=()=>__px.state();
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const tap=(action,ticks=1)=>{__px.input.tap(action,ticks);__px.step(ticks+1);};
  const SET='lumenfall.qa.settings.v1',LOG='lumenfall.qa.log.v1';
  const settings=()=>JSON.parse(localStorage.getItem(SET)||'null')||{};
  const foreign=()=>performance.getEntriesByType('resource').map(e=>e.name).filter(u=>new URL(u).origin!==location.origin);
  __px.pause(true);

  // ---- the question: on the title, in the chronicle's place, asked once
  __lumen.leaveToTitle();
  check('a newcomer is asked on the title',!$('consent-ask').hidden,{ask:!$('consent-ask').hidden});
  check('the question offers yes, no and what is sent',$('consent-ask').querySelectorAll('[data-consent]').length===2&&/records\.html\?test=1#sent$/.test($('consent-ask').querySelector('a').href),$('consent-ask').querySelector('a').href);
  check('the first journey keeps the focus, not the question',document.activeElement&&!$('consent-ask').contains(document.activeElement),document.activeElement&&document.activeElement.id);
  {const L=[...document.querySelectorAll('.title-links .row')].filter(e=>e.offsetParent).map(e=>e.querySelector('span')?.textContent||e.textContent);check('the title has two words: the garden, and the settings (and no newer version is offered here)',$('fresh').hidden&&L.length===2&&L[1]==='설정',L);}
  check('nothing is fetched from another site before an answer',foreign().length===0,foreign());
  // settings are merged: the shake setting stays when the question is answered, and the answer stays when shake changes
  __lumen.start('day');__px.step(5);$('pause-button').click();__px.step(2);$('settings-open').click();
  check('unanswered, the settings have its row, and it is off',!$('pause-share').hidden&&$('pause-share').querySelector('.val').textContent==='끔'&&!settings().consent,{share:$('pause-share').textContent});
  const shake0=$('shake').textContent;$('shake').click();const noShake=settings().noShake;
  $('pause-share').focus();$('pause-share').click();
  const s1=settings();
  check('yes is kept with a random player number, beside the shake setting',s1.consent==='yes'&&/^[a-z0-9-]{8,36}$/i.test(s1.player||'')&&s1.noShake===noShake&&typeof noShake==='boolean',s1);
  const logRun=()=>{const l=JSON.parse(localStorage.getItem(LOG)||'null');return l&&l.runs[l.runs.length-1];};
  check('after the answer its row says what it is, and a line what it adds',!$('pause-share').hidden&&$('pause-share').querySelector('b').textContent==='기록 보태기'&&$('pause-share').querySelector('.val').textContent==='켬'&&/이름 없는 플레이 기록/.test($('pause-share').dataset.say),{button:$('pause-share').textContent});
  check('the keyboard stays on the row that was pressed',document.activeElement===$('pause-share'),document.activeElement&&document.activeElement.id);
  check('the run in hand is from now on one that may be sent, under that number',logRun()&&logRun().share===s1.player,logRun()&&logRun().share);
  $('shake').click();const s2=settings();
  check('changing shake keeps the answer',s2.consent==='yes'&&s2.player===s1.player&&s2.noShake===!noShake,s2);
  $('pause-share').click();const s3=settings();
  check('turning it off drops the number but keeps it among those to forget',s3.consent==='no'&&s3.player===null&&Array.isArray(s3.forget)&&s3.forget.includes(s1.player)&&$('pause-share').querySelector('.val').textContent==='끔',s3);
  check('and the run in hand is no longer one to send',logRun()&&logRun().share===null,logRun()&&logRun().share);
  $('shake').click();if($('shake').textContent!==shake0)$('shake').click();
  check('nothing is fetched from another site after an answer either',foreign().length===0,foreign());

  // ---- the credits, from the settings: a dialog that the keyboard can close, and rest stays open behind it
  $('pause-credits').click();
  check('the credits open over the settings with focus on their close button',!$('credits-panel').hidden&&document.activeElement===$('close-credits'),document.activeElement&&document.activeElement.id);
  check('the credits name INUK-ai and the tools, and link the source',/INUK-ai/.test($('credits-panel').textContent)&&/Claude/.test($('credits-panel').textContent)&&/Codex/.test($('credits-panel').textContent)&&/Gemini/.test($('credits-panel').textContent)&&!!$('credits-panel').querySelector('a[href="https://github.com/INUK-ai/lumenfall"]'),'');
  const behind=['pause-panel','settings-panel'].every(k=>$(k).closest('[inert]')!==null);
  check('behind the credits neither the settings nor the rest can be reached',behind,{inert:behind});
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));__px.step(2);
  check('ESC closes the credits only: the settings stay, focus goes back',$('credits-panel').hidden&&!$('settings-panel').hidden&&state().paused!==false&&!$('pause-panel').hidden&&document.activeElement===$('pause-credits'),{credits:$('credits-panel').hidden,pause:!$('pause-panel').hidden,focus:document.activeElement&&document.activeElement.id});
  $('resume').click();__px.step(2);

  // ---- the first minutes: ↑ says which key jumps, once
  for(let k=0;k<900&&!$('hint').hidden;k++)__px.step(1);               // (the first keys have their say before: one line at a time)
  __lumen.forgetHint('upJump');
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp',key:'ArrowUp',bubbles:true}));
  check('↑ says once which key jumps',!$('hint').hidden&&/점프는/.test($('hint').textContent)&&/Space/.test($('hint').textContent),$('hint').textContent);
  check('the phone line stays away from a mouse and keys',$('turn-hint').hidden,'');

  // ---- the log: a run of this journey, its rooms, a fall, a map; the ending's quiet question when unanswered
  localStorage.removeItem(SET);__lumen.leaveToTitle();
  check('a reload of settings brings the question back (nothing kept)',!$('consent-ask').hidden,'');
  // Enter on a link of the title opens the link; it does not start the game (Codex, Gemini)
  $('title-settings').click();$('pause-records').focus();$('pause-records').dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter',bubbles:true,cancelable:true}));__px.step(2);
  check('Enter on the records link does not start the game',!$('intro').hidden&&!$('settings-panel').hidden,{intro:!$('intro').hidden});
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));check('on the title too ESC gives back the page one came from',$('settings-panel').hidden&&document.activeElement===$('title-settings'),document.activeElement.id);window.dispatchEvent(new KeyboardEvent('keyup',{code:'Escape',key:'Escape',bubbles:true}));__px.step(3);
  check('(v5.0) the title offers one journey',!!$('play')&&!$('play-night')&&!$('play-far'),$('play-name').textContent);
  __lumen.start('day');document.getElementById('confirm-restart').click();__px.step(2);
  warp('atrium',40);__px.step(30);__px.input.hold('left');for(let k=0;k<120&&__px.state().room==='atrium';k++)__px.step(1);__px.step(2);__px.input.releaseAll();__px.step(60);
  tap('map');tap('map');
  __px.set({abilities:['dash','double','glide'],chimed:true});warp('windnest',555,254);tap('interact');
  __px.set({abilities:['dash','double','stomp'],broken:['echoheart:bell']});warp('echoheart',499,254);tap('interact');
  warp('depths',875,142);tap('interact');__px.step(160);
  warp('atrium',495);tap('interact');for(let k=0;k<700&&(__px.state().finale||__px.state().mode==='day');k++)__px.step(1);
  window.dispatchEvent(new Event('pagehide'));const dayRun=(L=>L&&L.runs.find(r=>r.journey==='day'&&r.ended))(JSON.parse(localStorage.getItem(LOG)||'null'));
  // (v5.0) the one ending there is: the three far lighthouses, the fire given back at home
  __lumen.setStory({...__lumen.story,truth:true,choice:'answer',ended:{day:true,night:true}});__lumen.leaveToTitle();__lumen.start('far');__px.step(3);
  {const W=await import('/world.js');for(const g of W.FAR_COURTS){const [x,y]=W.FAR[g].lighthouse;warp(g,x-14,y-18);__px.step(4);tap('interact');__px.step(4);}}
  __px.set({way:'atrium'});__px.set({teleport:[481,254],ember:90});__px.step(20);tap('interact');for(let k=0;k<900&&$('ending').hidden;k++)__px.step(1);
  check('the ending opens',!$('ending').hidden,{ended:__lumen.save.ended});
  check('unanswered, the ending asks quietly too',!$('ending-consent').hidden,'');
  check('the ending has the records one press away, beside the game',$('ending-records').getAttribute('href').startsWith('records.html')&&$('ending-records').target==='_blank',$('ending-records').outerHTML);
  check('the ending keeps the keyboard on its own button',document.activeElement&&document.activeElement.id==='keep-exploring',document.activeElement&&document.activeElement.id);
  $('ending-consent').querySelector('[data-consent=no]').click();
  check('no is kept and every place of the question goes',settings().consent==='no'&&$('ending-consent').hidden&&$('consent-ask').hidden,settings());
  $('keep-exploring').click();window.dispatchEvent(new Event('pagehide'));      // (the log writes what is left)
  const log=JSON.parse(localStorage.getItem(LOG)||'null'),run=dayRun,last=log&&log.runs[log.runs.length-1];check('the far gardens are a run of their own in the log, ended',!!last&&last.journey==='far'&&last.ended,last&&{j:last.journey,e:last.ended});
  check('the log keeps the run with its rooms, the seals, a map and the end',!!run&&run.journey==='day'&&run.ended&&!!run.rooms.garden&&run.ev.some(e=>e[1]==='get'&&e[2]==='leaf')&&run.ev.some(e=>e[1]==='get'&&e[2]==='tide')&&run.ev.some(e=>e[1]==='end')&&Object.keys(run.maps).length>0,run&&{rooms:run.rooms,maps:run.maps,ev:run.ev.slice(-6)});
  check('the log has no position and no float noise',!!run&&!JSON.stringify(run).match(/"x"|"y"|\d\.\d{2,}/),'');
  check('nothing was fetched from another site in the whole run',foreign().length===0,foreign());
  return results;
})()
