// v3.2 key settings, in the actual app at ?test=1: the panel, the rules, and that the game and every hint follow.
// Keys are fed as the browser would (KeyboardEvent with .code) and the game is stepped tick by tick.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const S=()=>__px.state(),$=id=>document.getElementById(id),B=()=>__lumen.binds;
  const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
  const key=(code,type='keydown',extra={})=>{const t=document.activeElement&&document.activeElement!==document.body?document.activeElement:window;const e=new KeyboardEvent(type,{code,key:code,bubbles:true,cancelable:true,...extra});t.dispatchEvent(e);return e;};
  const press=(code,ticks=2,extra={})=>{key(code,'keydown',extra);__px.step(ticks);key(code,'keyup');__px.step(1);};
  const slot=(act,i)=>document.querySelector(`#keys-grid .key-slot[data-act="${act}"][data-slot="${i}"]`);
  const status=()=>$('keys-status').textContent;
  /** In the open panel: wait on act's key i, then press `code`. */
  const give=(act,i,code,extra={})=>{slot(act,i).focus();slot(act,i).click();key(code,'keydown',extra);key(code,'keyup');return status();};
  const rest=()=>{if(!S().paused){press('Escape');}if($('settings-panel').hidden)$('settings-open').click();};   // (v6.10: the keys lie in the settings)
  /** The prompt hides while a message is up: wait it out (and the prompt's own 5-tick update). */
  const seen=e=>{const c=e.cloneNode(true);c.querySelectorAll('.sr').forEach(x=>x.remove());return c.textContent;};   // (v5.3: what is on the glass; the words for whoever only hears it are .sr)
  const quiet=()=>{for(let i=0;i<600&&!$('toast').hidden;i++)__px.step(1);__px.step(6);};
  __px.pause(true);
  $('confirm-restart').click();__px.step(2);

  // ---- the panel opens from the settings of the rest, starts on the jump's first key, and ESC closes it without leaving rest
  rest();
  const restBefore=S().paused;
  $('keys-open').click();__px.step(1);
  check('the panel opens from the settings of the rest, its first line says how it works, and the focus is on the jump\'s first key',restBefore&&__lumen.keysOpen&&!$('keys-panel').hidden&&document.activeElement===slot('jump',0)&&/새 키를 누르세요/.test(status())&&/쉼.*ESC/.test($('controls').textContent),
    {restBefore,open:__lumen.keysOpen,focus:document.activeElement?.getAttribute('aria-label'),status:status()});
  $('keys-reset').click();
  check('the default layout is the v3.1 one: three keys for the jump, the left and right hands included',JSON.stringify(B().jump)==='["Space","KeyZ","KeyK"]'&&JSON.stringify(B().dash)==='["ShiftLeft","KeyC","KeyL"]'&&slot('jump',2).textContent.trim()==='K',B());
  key('Escape');__px.step(3);
  check('ESC closes the panel and the keeper is still at rest (the game behind it heard nothing)',!__lumen.keysOpen&&$('keys-panel').hidden&&S().paused&&!$('pause-panel').hidden&&!$('settings-panel').hidden&&document.activeElement===$('keys-open'),{open:__lumen.keysOpen,paused:S().paused,focus:document.activeElement?.id});

  // ---- the jump on Q: Q jumps, Space no longer does
  $('keys-open').click();
  const said=give('jump',0,'KeyQ');
  check('a key goes into the slot waited on, and the panel says so in the game\'s own words',B().jump[0]==='KeyQ'&&!B().jump.includes('Space')&&said==='Q 키를 점프에 넣었어요'&&slot('jump',0).textContent==='Q',{said,jump:B().jump});
  key('Escape');$('resume').click();__px.step(2);
  warp('atrium',300);__px.step(5);
  press('Space',8);const ySpace=S().y;__px.step(30);
  key('KeyQ');__px.step(10);const yQ=S().y;key('KeyQ','keyup');__px.step(60);
  check('in play the new key jumps and the old one does not',ySpace===254&&yQ<240,{ySpace,yQ});

  // ---- the hints follow: the prompt, the words, a line of an ability, and the key last pressed
  warp('atrium',373);quiet();
  __lumen.everySign=true;                                            // (v5.3.1: a lantern once used shows no sign)
  __px.step(5);
  const promptE=$('prompt').innerHTML;
  rest();$('keys-open').click();give('interact',0,'KeyF');key('Escape');$('resume').click();quiet();
  const promptF=$('prompt').innerHTML,words=$('words-keys').textContent;
  press('KeyF');
  check('the prompt above a lantern names the new key, the words name it, and the new key rests there',/<kbd[^>]*>E<\/kbd>/.test(promptE)&&/<kbd[^>]*>F<\/kbd>/.test(promptF)&&words.startsWith('F 다음')&&__lumen.told.title==='작은 등불, 안전한 쉼터'&&$('toast').hidden,{promptE:promptE.slice(0,40),promptF:promptF.slice(0,40),words,told:__lumen.told});
  press('Enter');quiet();
  const promptEnter=$('prompt').innerHTML;
  check('a hint names the key last pressed for its action (Enter, the look key 2)',/<kbd[^>]*>Enter<\/kbd>/.test(promptEnter),promptEnter);
  __px.set({abilities:['dash']});press('KeyK',3);__px.step(60);
  __lumen.gifts(true);warp('belfry',699);__px.step(2);press('Enter');for(let k=0;k<90&&!__lumen.gift;k++)__px.step(1);
  const abilityLine=$('gift-name').textContent,abilityKeys=seen($('gift-keys'));await new Promise(r=>setTimeout(r,1050));$('gift-on').click();__lumen.gifts(false);__px.step(2);   // (v6.9: on the page of the gift)
  check('the page of a gift names the key last pressed (K for the jump)',abilityLine==='새벽의 날개'&&abilityKeys==='K',{abilityLine,abilityKeys});
  __lumen.gifts(true);warp('archive',205);__px.set({abilities:[]});__px.step(1);press('Enter');for(let k=0;k<90&&!__lumen.gift;k++)__px.step(1);
  check('the dash ability names the dash key',seen($('gift-keys'))==='Shift',seen($('gift-keys')));await new Promise(r=>setTimeout(r,1050));$('gift-on').click();__lumen.gifts(false);__px.step(2);

  // ---- taking and trading
  rest();$('keys-open').click();
  const took=give('jump',1,'KeyJ');
  check('a key taken from another action leaves it, and the panel says from where',B().jump[1]==='KeyJ'&&JSON.stringify(B().attack)==='["KeyX"]'&&took==='J 키를 공격에서 옮겼어요',{took,jump:B().jump,attack:B().attack});
  const traded=give('map',0,'KeyN');
  check('taking the only key of another action trades: the map gets N and the chronicle gets M',JSON.stringify(B().map)==='["KeyN"]'&&JSON.stringify(B().journal)==='["KeyM"]'&&/넘겼어요/.test(traded)&&!$('keys-status').classList.contains('warn'),{traded,map:B().map,journal:B().journal});
  key('Escape');$('resume').click();__px.step(2);
  press('KeyN');const mapOpen=S().mapOpen;press('KeyN');press('KeyM');const journalOpen=!$('journal-panel').hidden;press('KeyM');__px.step(2);
  check('in play N opens the map and M the chronicle, and the buttons under the frame say so',mapOpen&&journalOpen&&$('map-button').ariaLabel==='지도 N'&&$('journal-button').ariaLabel==='기록서 M',{mapOpen,journalOpen,map:$('map-button').ariaLabel,journal:$('journal-button').ariaLabel});

  // ---- keys that are never taken, emptying, and closing with an action left without a key
  rest();$('keys-open').click();
  slot('pause',0).click();
  key('F5');const f5=status(),f5Warn=$('keys-status').classList.contains('warn'),stillWaiting=!!__lumen.keysListen;
  key('KeyJ','keydown',{ctrlKey:true});const ctrl=status();
  key('Tab');const tabLeft=!__lumen.keysListen;
  slot('pause',0).click();key('Escape');
  const escCancels=!__lumen.keysListen&&__lumen.keysOpen&&B().pause[0]==='KeyP';
  check('F5, Ctrl with a key, ESC and Tab are never taken: F5 and Ctrl are refused while it still waits, Tab moves on, ESC cancels the wait and leaves the panel open',f5Warn&&/넣을 수 없어요/.test(f5)&&stillWaiting&&/Ctrl/.test(ctrl)&&tabLeft&&escCancels&&B().pause[0]==='KeyP',{f5,ctrl,tabLeft,escCancels,pause:B().pause});
  slot('map',0).click();key('Backspace');
  const emptied=status();
  check('Backspace empties the slot, and an action left without a key is marked',B().map.length===0&&emptied==='지도의 키 1을 비웠어요 · 지도에 쓸 키가 없어요'&&document.querySelector('#keys-grid .keys-row[data-act="map"]').classList.contains('empty')&&!document.querySelector('#keys-grid .keys-row[data-act="map"] .keys-tag').hidden,{emptied,map:B().map});
  $('close-keys').click();const warnedOpen=__lumen.keysOpen,warnLine=status();
  $('close-keys').click();
  check('closing with an action without a key warns once, and a second close closes',warnedOpen&&/한 번 더 닫으세요/.test(warnLine)&&!__lumen.keysOpen,{warnedOpen,warnLine});

  // ---- what the Korean keyboard sends, either Shift, and keys held across a change
  $('keys-open').click();
  give('map',0,'KeyJ',{key:'ㅓ'});
  check('with the Korean input on, the key is kept by where it is (KeyJ), not by the letter it types',B().map[0]==='KeyJ',B().map);
  give('dash',2,'ShiftRight');
  check('either Shift is one key',B().dash.includes('ShiftLeft')&&!B().dash.includes('ShiftRight')&&slot('dash',2).textContent==='Shift',B().dash);
  key('Escape');$('resume').click();__px.step(2);
  key('ArrowRight');__px.step(5);rest();$('keys-open').click();give('left',1,'KeyD');key('Escape');$('resume').click();__px.step(20);
  const x0=S().x;__px.step(20);
  key('ArrowRight','keyup');
  check('a key held while the layout changes is let go (the keeper does not keep walking)',Math.abs(S().x-x0)<2,{x0,x:S().x});

  // ---- after Codex's review: a key held through the close, ESC held, the page behind the panel, the chronicle's arrows,
  //      a message on screen when the keys change, Delete, a key already there
  {
    rest();$('keys-open').click();slot('right',0).click();key('KeyF');                 // F is captured and still held
    $('close-keys').click();$('resume').click();__px.step(2);
    const xa=S().x;key('KeyF','keydown',{repeat:true});__px.step(12);const xb=S().x;key('KeyF','keyup');__px.step(20);const xc=S().x;
    key('KeyF');__px.step(12);const xd=S().x;key('KeyF','keyup');__px.step(30);
    check('a key held through the close never walks the keeper: its repeat and its release stay with the panel, and a new press walks',B().right[0]==='KeyF'&&xb===xa&&xc===xa&&xd>xc+4,{xa,xb,xc,xd,right:B().right});
    // (Codex, second look) the release of a captured key never arrives; a new press of it walks, and its release stops
    rest();$('keys-open').click();slot('right',0).click();key('KeyG');$('close-keys').click();$('resume').click();__px.step(2);
    key('KeyG');__px.step(12);const ga=S().x;key('KeyG','keyup');__px.step(3);const gb=S().x;__px.step(20);const gc=S().x;
    check('a captured key whose release was lost: the next press walks and its release stops the keeper',B().right[0]==='KeyG'&&gc===gb&&ga>xd,{ga,gb,gc});
    rest();$('keys-open').click();key('Escape');key('Escape','keydown',{repeat:true});__px.step(3);key('Escape','keyup');__px.step(2);
    check('ESC held to close the panel does not also end the rest',!__lumen.keysOpen&&S().paused,{paused:S().paused});
    $('keys-open').click();
    const inertBehind=!!$('resume').closest('[inert]')&&!!$('view').closest('[inert]')&&!$('keys-panel').closest('[inert]');
    $('close-keys').click();
    check('while the panel is open everything behind it is inert, and nothing is after it closes',inertBehind&&!document.querySelector('[inert]'),{inertBehind,left:document.querySelectorAll('[inert]').length});
    $('keys-open').click();give('map',0,'ArrowDown');key('Escape');$('resume').click();__px.step(2);
    press('KeyM');__px.step(2);                                                       // M is the chronicle's again? (the map took ↓ from the descent)
    const journalBefore=!$('journal-panel').hidden;
    if(!journalBefore){press(__lumen.binds.journal[0]);__px.step(2);}
    const entry=document.querySelector('#journal-list .journal-entry');entry&&entry.focus();
    key('ArrowDown');__px.step(3);key('ArrowDown','keyup');__px.step(2);
    check('↓ in the chronicle\'s list moves through it and does not open the map over it (the map is on ↓)',!S().mapOpen&&!$('journal-panel').hidden,{map:S().mapOpen,journal:!$('journal-panel').hidden,mapKeys:B().map});
    key('Escape');__px.step(3);key('Escape','keyup');__px.step(2);
    __px.set({abilities:['dash']});const shows=()=>{__lumen.toggleJournal(true,'held');const t=seen($('held-one').querySelector('.strip'));__lumen.toggleJournal(false);__px.step(2);return t;},before=shows();rest();
    $('keys-open').click();give('dash',0,'KeyV');key('Escape');$('resume').click();__px.step(2);
    const after=shows();
    check('the page of what one carries names the key as it now is (the dash key → V)',before.length>0&&before!=='V'&&after==='V',{before,after});
    rest();$('keys-open').click();
    const del=give('jump',2,'Delete');const same=give('left',2,'ArrowLeft');
    check('Delete is a key like any other, and a key already on the action says so and changes nothing',B().jump[2]==='Delete'&&del==='Del 키를 점프에 넣었어요'&&same==='← 키는 이미 왼쪽으로 걷기에 있어요'&&JSON.stringify(B().left)==='["ArrowLeft","KeyD"]',{del,same,jump:B().jump,left:B().left});
    key('Escape');$('resume').click();__px.step(2);
  }
  // ---- kept in this browser, and back to the default
  const stored=JSON.parse(localStorage.getItem(__lumen.bindsKey));
  check('the layout is kept in this browser, apart from the journeys',stored&&JSON.stringify(stored)===JSON.stringify(B())&&!('jump' in __lumen.save),stored);
  rest();$('keys-open').click();$('keys-reset').click();
  const back=B();key('Escape');$('resume').click();__px.step(2);
  check('back to the default: the panel says so, the one-hand layouts show again and the list under the frame names E',status()==='모든 키를 기본 배치로 되돌렸어요'&&JSON.stringify(back.interact)==='["KeyE","Enter"]'&&$('map-button').ariaLabel==='지도 M',{status:status(),back});
  localStorage.removeItem(__lumen.bindsKey);
  return {pass:results.every(r=>r.pass),results};
})()
