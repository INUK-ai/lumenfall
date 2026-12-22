// v3.5 the records page (records.html?test=1#sent), right after scripts/qa-records.js has played a day to its end.
(async()=>{
  const results=[];
  const check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
  const $=id=>document.getElementById(id);
  const SET='lumenfall.qa.settings.v1',LOG='lumenfall.qa.log.v1';
  const settings=()=>JSON.parse(localStorage.getItem(SET)||'null')||{};
  const foreign=()=>performance.getEntriesByType('resource').map(e=>e.name).filter(u=>new URL(u).origin!==location.origin);
  const mine=$('mine-body');
  const runs=[...mine.querySelectorAll('.runs button')];
  check('the run just played is listed first and chosen',runs.length>=1&&/^잊힌 정원/.test(runs[0].textContent)&&runs[0].getAttribute('aria-pressed')==='true',runs.map(b=>b.textContent));
  check('the run says it reached its end',/끝까지/.test(mine.querySelector('.stats').textContent),mine.querySelector('.stats').textContent);
  const line=[...mine.querySelectorAll('.line li')].map(li=>[li.firstChild.textContent,li.classList.contains('on')]);
  check('the milestones light the two seals and the end',line.length===5&&line.slice(2).every(([,on])=>on),line);
  check('the rooms are listed with their entries and seconds',mine.querySelectorAll('.row').length>=3&&[...mine.querySelectorAll('.row .num')].every(e=>/^\d+번 · \d+:\d\d$/.test(e.textContent)),[...mine.querySelectorAll('.row')].map(r=>r.textContent));
  check('before he is met, he is not named and there is no duel or answer',!/이안|대결|고른 답/.test(mine.textContent),'');
  const payload=()=>JSON.parse($('payload').textContent.replace(/^\/\/.*\n/gm,''));
  check('#sent opens the exact payload, which says that runs come in after it is on',$('payload-box').open&&/켠 뒤에 한 판부터/.test($('payload').textContent),$('payload').textContent.slice(0,120));
  check('the page says the answer given in the game (no)',$('consent-state').textContent==='꺼져 있습니다'&&document.querySelector('#sent [data-consent=no]').getAttribute('aria-pressed')==='true',$('consent-state').textContent);
  const pay=payload();
  check('off, the payload has no number and no run; never a date or a position',pay.player===null&&pay.runs.length===0&&!/"at"|"from"|"x"|"y"|\d{4}-\d\d-\d\d/.test(JSON.stringify(pay)),pay);
  check('before he is met, what is sent is told without his name',!/이안/.test($('sent').textContent),$('sent-duel').textContent);
  document.querySelector('#sent [data-consent=yes]').click();
  const s=settings();
  check('turning it on in the page keeps a number and the earlier one to forget',s.consent==='yes'&&/^[a-z0-9-]{8,36}$/i.test(s.player||'')&&$('consent-state').textContent==='켜져 있습니다',s);
  check('the payload then shows that number, and the runs before it stay out',payload().player===s.player&&payload().runs.length===0,payload());
  check('the on button is pressed, the off one not',document.querySelector('#sent [data-consent=yes]').getAttribute('aria-pressed')==='true'&&document.querySelector('#sent [data-consent=no]').getAttribute('aria-pressed')==='false','');
  check('while sending is not open the page says nothing is sent yet',!$('sending-note').hidden,'');
  check('the way back keeps the test mode',$('back').getAttribute('href')==='index.html?test=1',$('back').getAttribute('href'));
  $('clear').click();
  check('the first press of forget only warns',/한 번 더/.test($('clear-note').textContent)&&(JSON.parse(localStorage.getItem(LOG)||'null')||{runs:[]}).runs.length>0,$('clear-note').textContent);
  await new Promise(r=>setTimeout(r,4200));
  check('the warning goes with its four seconds',$('clear-note').textContent==='',$('clear-note').textContent);
  $('clear').click();$('clear').click();
  check('the second press forgets this browser\'s records',(JSON.parse(localStorage.getItem(LOG)||'null')||{runs:[1]}).runs.length===0&&/아직 남은 기록이 없습니다/.test(mine.textContent),localStorage.getItem(LOG));
  check('the answer is not forgotten with the records',settings().consent==='yes','');
  check('the page fetches nothing from another site',foreign().length===0,foreign());
  return results;
})()
