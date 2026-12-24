// v3.4.2 the picture fills the window: what scripts/frame.json asks at each window size and after each change of size.
// The harness sets the size between the calls; the answers are gathered and handed over at the end.
const W=await import('/world.js'),SW=await import('/scripts/cap-duel.js');
const results=[],check=(name,condition,evidence)=>{results.push({name,pass:!!condition,evidence});};
const $=id=>document.getElementById(id),S=()=>__px.state(),V=()=>__lumen.view,rect=e=>e.getBoundingClientRect();
const warp=(room,x,y=254)=>{__px.input.releaseAll();__px.set({warp:{room,x,y}});__px.step(1);};
const quiet=()=>{for(let i=0;i<900&&!$('toast').hidden;i++)__px.step(1);__px.step(6);};
const shown=e=>!e.hidden&&getComputedStyle(e).opacity!=='0'&&rect(e).width>0;
const frame=()=>rect($('game-frame'));
/** Where a world point is on the screen, css px. */
const at=(x,y)=>{const v=V(),f=frame(),k=f.width/(f.width/(rect($('view')).width/480));return [f.x+(x-Math.floor(v.x))*k,f.y+(y-Math.floor(v.y))*k];};
export const F={
  begin(){__px.pause(true);for(const k of Object.keys(localStorage))if(k.startsWith('lumenfall.qa.'))localStorage.removeItem(k);__lumen.forgetStory();$('confirm-restart').click();__px.step(3);return 1;},
  /** The frame, the canvas, the words and the buttons at this window size. */
  size(){
    const w=innerWidth,h=innerHeight,a=w/h,f=frame(),v=V(),name=`${w}x${h}`,c=$('view'),dpr=devicePixelRatio;
    const full=a>=1.6&&a<=480/216+.001;
    check(`${name}: ${full?'the picture covers the whole window':'one side of the window is filled, the rest is two even bars or the room of the thumbs'}`,
      full?Math.abs(f.width-w)<1&&Math.abs(f.height-h)<1&&f.x<1&&f.y<1:(Math.abs(f.width-w)<1||Math.abs(f.height-h)<1)&&f.x>=0&&f.y>=0&&f.right<=w+1&&f.bottom<=h+1,{f:[f.x,f.y,f.width,f.height].map(n=>+n.toFixed(1))});
    check(`${name}: what is seen is 426 to 480 by 216 to 270, and the canvas is drawn at its scale`,v.w>=426&&v.w<=480&&v.h>=216&&v.h<=270&&Math.abs(c.width/480-v.scale)<.01&&Math.abs(v.w*v.scale/dpr-f.width)<=v.scale/dpr+1&&Math.abs(v.h*v.scale/dpr-f.height)<=v.scale/dpr+1,{v,canvas:[c.width,c.height]});
    if([[1280,720],[1920,945],[1920,1080],[2560,1305],[2560,1440]].some(([p,q])=>p===w&&q===h))check(`${name}: (v4.0.1) every art px is a whole number of screen px`,Number.isInteger(v.scale)&&c.width===480*v.scale,{scale:v.scale,canvas:c.width});
    check(`${name}: the page does not scroll`,document.documentElement.scrollHeight<=h&&document.documentElement.scrollWidth<=w,[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
    quiet();warp('atrium',390);quiet();
    const hit=id=>{const r=rect($(id)),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!e&&$(id).contains(e);};
    const ids=['sound','fullscreen','pause-button','map-button','journal-button'];
    check(`${name}: sound, full screen, rest, map and chronicle can each be pressed`,ids.every(hit),ids.filter(i=>!hit(i)));
    const p=rect($('prompt')),feet=at(S().x,272)[1],fr=frame();
    check(`${name}: the prompt is up, inside the frame, and under the keeper's face`,!$('prompt').hidden&&p.left>=fr.left&&p.right<=fr.right+1&&p.bottom<=fr.bottom+1&&p.top>=feet-9*v.scale/dpr,{prompt:[p.top,p.bottom].map(Math.round),feet:Math.round(feet),bottom:Math.round(fr.bottom)});
    const hud=rect(document.querySelector('.hud-right')),tools=rect($('frame-tools')),hearts=rect($('hearts'));
    check(`${name}: the icons are under the hearts and nothing of the HUD leaves the frame`,tools.top>=hearts.bottom-2&&tools.left>=fr.left&&tools.right<hud.left&&hud.right<=fr.right+1,{tools:[tools.left,tools.top,tools.right],hearts:hearts.bottom,hud:[hud.left,hud.right]});
    $('pause-button').click();__px.step(2);
    const pp=rect(document.querySelector('.pause-panel'));
    check(`${name}: the pause panel is whole: where, what is asked, and it fits or scrolls`,S().paused&&$('pause-goal').textContent===$('objective').textContent&&$('pause-where').textContent===$('location-label').textContent&&pp.top>=-1&&pp.bottom<=h+1&&pp.left>=0&&pp.right<=w+1,{panel:[pp.top,pp.bottom]});
    $('resume').click();__px.step(2);return results.length;
  },
  /** On every ledge and at both ends of every room the keeper is inside what is seen, and the floor is not far under it. */
  ledges(){
    const out=[],low=[];let n=0;const v=V(),name=`${innerWidth}x${innerHeight}`;
    const inside=(id,x,y)=>{n++;const c=V(),sx=x-c.x,sy=y-c.y;if(sx<0||sx+10>v.w||sy<0||sy+18>v.h)out.push([id,x,y,Math.round(sx),Math.round(sy)]);if(272-(c.y+v.h)>18)low.push([id,x,y]);};
    for(const [id,r] of Object.entries(W.ROOMS)){
      warp(id,r.spawn[0]);
      for(const g of r.platforms)for(const x of g.kind==='ledge'?[g.x+g.w/2-5]:[Math.max(4,g.x+2),Math.min(r.width-14,g.x+g.w-12)]){__px.set({teleport:[x,g.y-18]});inside(id,x,g.y-18);}
    }
    check(`${name}: the keeper is seen on all ${n} floors and ledges of home`,!out.length,out.slice(0,5));
    check(`${name}: from a ledge the floor under it is seen (at most one ledge hides it)`,low.length<=1,low);
    return results.length;
  },
  /** Eight seconds of being seen, a message put before it, no showing for a count alone, and once more when nothing is found. */
  where(){
    const on=()=>!$('whereabouts').classList.contains('quiet');
    // (v4.0.2, the user: the words came up too often) a visit begins with the room's name, then what is asked; a room
    // already known says neither again
    const name=()=>!$('scene-heading').classList.contains('subtle');
    $('confirm-restart').click();__px.step(2);const early=on(),named=name();quiet();let h=0;while(!on()&&h<900){__px.step(1);h++;}let t=0;while(on()&&t<1200){__px.step(1);t++;}
    check('where and what: where a run begins the room name comes first, then what is asked for about eight seconds, then gone',!early&&named&&h<=900&&t>400&&t<=482,{early,named,h,t});
    warp('garden',600);__px.step(2);const first=name();__px.step(400);warp('atrium',390);__px.step(2);const back=name();warp('garden',600);let words=0;for(let i=0;i<900;i++){__px.step(1);if(name()||on())words++;}
    check('where and what: a room says its name the first time only; back in it neither name nor goal comes up',first&&!back&&!words,{first,back,words});
    __px.step(60*60);const still=!on();let w=0;while(!on()&&w<60*40){__px.step(1);w++;}
    check('where and what: again after 90 s in the room without a find, and not before',still&&on()&&w<60*21,{still,more:+(w/60).toFixed(1)});
    let up=0;const says=new Set();for(let i=0;i<60*12;i++){__px.step(1);up+=on();}warp('atrium',300);for(let i=0;i<60*100;i++){__px.step(1);if(on()){up++;says.add($('objective').textContent);}}
    check('where and what: only its eight seconds for one thing asked (a message may part them), in the next room too',up<=482,{up,says:[...says]});
    const u=$('pause-panel').hidden&&$('controls').closest('#pause-panel')&&$('save-state').closest('#pause-panel')&&$('chapter-name').closest('#pause-panel');
    check('the keys, the chapter and the state of the record are in the pause panel',u&&$('controls').textContent.includes('내려가기')&&$('save-state').textContent.length>3);
    return results.length;
  },
  hints(){
    __lumen.leaveToTitle();__lumen.start('night');__px.step(3);           // (the hints' clock starts with the title's button)
    __lumen.forgetHint('drop');const g=W.ROOMS.garden.platforms.find(p=>p.kind==='ledge');
    warp('garden',600);let before=false;for(let i=0;i<600;i++){__px.step(1);if($('hint').textContent.includes('아래로 내려가기')&&!$('hint').hidden)before=true;}
    __px.set({teleport:[g.x+g.w/2,g.y-18]});let said=false;for(let i=0;i<1500&&!said;i++){__px.step(1);said=!$('hint').hidden&&$('hint').textContent.includes('아래로 내려가기');}
    check('the key that drops through a ledge is said on the first ledge, not on the floor',said&&!before&&$('hint').querySelector('kbd'),{said,before});
    __px.step(180);const told=()=>(JSON.parse(localStorage.getItem('lumenfall.qa.settings.v1')||'{}').told||[]).includes('drop');const kept=told();__lumen.forgetHint('drop');
    check('(v4.0.2) a line of help that was read is kept by the browser, for the next visit too',kept&&!told(),{kept});
        const put=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('full');};
    __lumen.persist();let said2=0;for(let i=0;i<1800&&!said2;i++){__px.step(1);if(!$('toast').hidden&&$('toast-title').textContent.includes('저장할 수 없어요'))said2=1;}
    quiet();__lumen.persist();let twice=false;for(let i=0;i<600;i++){__px.step(1);if(!$('toast').hidden&&$('toast-title').textContent.includes('저장할 수 없어요'))twice=true;}
    Storage.prototype.setItem=put;__lumen.persist();
    check('a record that cannot be kept is said in the game, once',said2&&!twice,{told:said2,twice});
    return results.length;
  },
  async duel(){await SW.C.day();await SW.C.glimpse();await SW.C.meet();await SW.C.scrap();await SW.C.dim();F.was={x:S().x,layer:S().duel&&S().duel.layer,beacon:S().duel&&S().duel.beacon};return JSON.stringify(F.was);},
  /** After a change of size in the middle of the duel or the last question: the same fight, and the camera on its floor. */
  held(what){
    __px.step(2);const v=V(),name=`${innerWidth}x${innerHeight}`,live=what==='duel'?S().duel&&S().duel.stage!=='dawn':S().truth&&S().truth.asking;
    check(`${name}: the window changed in the middle of the ${what}: it goes on, and the view stays on the floor of the rose window`,live&&v.locked&&v.weight===1&&v.x>=259&&v.x+v.w<=741&&S().x-v.x>=0&&S().x+10-v.x<=v.w&&272-v.y<=v.h,{v,x:S().x});
    return results.length;
  },
  async ask(){const {duelBot}=await import('/scripts/qa-duelbot.js');await duelBot(120*60,{bot:'cue'});for(let i=0;i<2400&&!(S().truth&&S().truth.asking);i++)__px.step(1);__px.step(120);return !!(S().truth&&S().truth.asking);},
  choice(){
    const b=[...document.querySelectorAll('#prompt [data-pick]')],f=frame(),name=`${innerWidth}x${innerHeight}`;
    check(`${name}: both answers are inside the frame and can be pressed`,b.length===2&&b.every(e=>{const r=rect(e),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.left>=f.left&&r.right<=f.right&&r.top>=f.top&&r.bottom<=f.bottom&&e.contains(t);}));
    return results.length;
  },
  /** (Codex) the question can be put off without a key: the line that says so is pressed. */
  later(){
    const b=$('choice-later'),r=rect(b),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));__px.step(3);
    check('the last question is put off by a touch on the line that says so, and no answer is kept',b.contains(t)&&S().truth===null&&!__lumen.story.truth);return results.length;
  },
  /** (Codex) in a window lower than a panel its first and last things can both be reached. */
  low(){
    const name=`${innerWidth}x${innerHeight}`,ok=[];
    const reach=(panel,first,last)=>{const P=$(panel),box=P.querySelector('.pause-panel')||P;P.scrollTop=0;box.scrollTop=0;const a=rect($(first)).top>=-1;P.scrollTop=9999;box.scrollTop=9999;const z=rect($(last)).bottom<=innerHeight+1;ok.push([panel,a,z]);};
    __px.input.tap('pause');__px.step(3);reach('pause-panel','chapter-name','save-state');$('resume').click();__px.step(2);
    __px.input.tap('map');__px.step(3);reach('map-panel','close-map','map-objective');$('close-map').click();__px.step(2);
    __lumen.leaveToTitle();reach('intro','intro-keys','play-night');ok.push(['title',(()=>{$('intro').scrollTop=0;return rect(document.querySelector('#intro .eyebrow')).top>=-1;})(),true]);__lumen.start('night');__px.step(3);
    check(`${name}: every panel can be read from its first line to its last`,ok.every(o=>o[1]&&o[2]),ok);return results.length;
  },
  end(){return JSON.stringify({pass:results.every(r=>r.pass),results});},
};
globalThis.__F=F;
