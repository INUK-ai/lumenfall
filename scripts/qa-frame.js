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
  /** The game takes a new window size as it draws: 24 pictures of its own, not a stretch of real time (on a busy computer 0.35 s was not one). */
  async settle(){for(let i=0;i<24;i++)await new Promise(r=>requestAnimationFrame(r));return 0;},
  /** The frame, the canvas, the words and the buttons at this window size. */
  size(){
    const w=innerWidth,h=innerHeight,a=w/h,f=frame(),v=V(),name=`${w}x${h}`,c=$('view'),dpr=devicePixelRatio,U=v.scale*4/3;   // (v5.2: screen px to a unit of the room; v.scale: to an art px, 640 of them across)
    const full=a>=1.6&&a<=480/216+.001;
    check(`${name}: ${full?'the picture covers the whole window':'one side of the window is filled, the rest is two even bars or the room of the thumbs'}`,
      full?Math.abs(f.width-w)<1&&Math.abs(f.height-h)<1&&f.x<1&&f.y<1:(Math.abs(f.width-w)<1||Math.abs(f.height-h)<1)&&f.x>=0&&f.y>=0&&f.right<=w+1&&f.bottom<=h+1,{f:[f.x,f.y,f.width,f.height].map(n=>+n.toFixed(1))});
    check(`${name}: what is seen is 420 to 480 by 216 to 270, and the canvas is drawn at its scale`,v.w>=420&&v.w<=480&&v.h>=216&&v.h<=270&&Math.abs(c.width/640-v.scale)<.01&&Math.abs(v.w*U/dpr-f.width)<=U/dpr+1&&Math.abs(v.h*U/dpr-f.height)<=U/dpr+1,{v,canvas:[c.width,c.height]});
    if([[1280,720],[1920,945],[1920,1080],[2560,1305],[2560,1440]].some(([p,q])=>p===w&&q===h))check(`${name}: (v4.0.1) every art px is a whole number of screen px`,Number.isInteger(v.scale)&&c.width===640*v.scale,{scale:v.scale,canvas:c.width});
    check(`${name}: the page does not scroll`,document.documentElement.scrollHeight<=h&&document.documentElement.scrollWidth<=w,[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
    quiet();warp('atrium',390);quiet();
    const hit=id=>{const r=rect($(id)),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!e&&$(id).contains(e);};
    window.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',movementX:4,movementY:0,bubbles:true}));__px.step(2);   // (v6.2: they rest until the mouse stirs)
    const ids=['pause-button','map-button',...($('journal-button').classList.contains('fresh')?['journal-button']:[])];
    check(`${name}: rest and map can each be pressed, and the chronicle while something in it is new`,ids.every(hit),ids.filter(i=>!hit(i)));
    const p=rect($('prompt')),head=at(S().x,272-30)[1],over=at(W.ROOMS.atrium.checkpoints?.[0]?.x??S().x,0)[0],fr=frame();
    check(`${name}: (v5.3) the sign is up, inside the frame, over the thing and over the keeper's head`,!$('prompt').hidden&&p.left>=fr.left&&p.right<=fr.right+1&&p.bottom<=fr.bottom+1&&p.bottom<=head&&Math.abs((p.left+p.right)/2-over)<30*U/dpr,{sign:[p.left,p.right,p.top,p.bottom].map(Math.round),head:Math.round(head),over:Math.round(over)});
    const hud=rect(document.querySelector('.hud-right')),tools=rect($('frame-tools')),hearts=rect($('hearts'));
    check(`${name}: the icons are under the hearts and nothing of the HUD leaves the frame`,tools.top>=hearts.bottom-Math.max(3.1,U/dpr)&&tools.left>=fr.left&&tools.right<hud.left&&hud.right<=fr.right+1,{tools:[tools.left,tools.top,tools.right],hearts:hearts.bottom,hud:[hud.left,hud.right]});
    $('pause-button').click();__px.step(2);
    const pp=rect($('rest'));
    check(`${name}: the rest is whole: where, what is asked, and it fits`,S().paused&&$('pause-goal').textContent===$('objective').textContent&&$('pause-where').textContent===$('location-label').textContent&&pp.top>=-1&&pp.bottom<=h+1&&pp.left>=0&&pp.right<=w+1,{panel:[pp.top,pp.bottom]});
    $('settings-open').click();{const tiles=[...document.querySelectorAll('#pause-tiles .tile')].filter(e=>!e.hidden).map(rect);
     const end=[...document.querySelectorAll('#pause-tiles .tile')].filter(e=>!e.hidden).pop();end.scrollIntoView({block:'nearest'});const e1=rect(end),seenEnd=e1.top>=0&&e1.bottom<=h&&end.contains(document.elementFromPoint(e1.x+e1.width/2,e1.y+e1.height/2));$('pause-tiles').scrollTop=0;
     check(`${name}: (v6.6) every row of the settings can be come to and pressed, and none lies on another`,tiles.length>=4&&seenEnd&&tiles[0].top>=0&&tiles.every(t=>t.left>=0&&t.right<=w)&&tiles.every((a,i)=>tiles.every((b,j)=>i===j||a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1)),tiles.map(t=>[t.left,t.top,t.right,t.bottom].map(Math.round)));}
    $('resume').click();__px.step(2);return results.length;
  },
  /** On every ledge and at both ends of every room the keeper is inside what is seen, and the floor is not far under it. */
  ledges(){
    const out=[],low=[];let n=0;const v=V(),name=`${innerWidth}x${innerHeight}`;
    const inside=(id,x,y)=>{n++;const c=V(),sx=x-c.x,sy=y-c.y;if(sx<0||sx+10>v.w||sy<0||sy+18>v.h)out.push([id,x,y,Math.round(sx),Math.round(sy)]);if(272-(c.y+v.h)>18)low.push([id,x,y]);};
    for(const [id,r] of Object.entries(W.ROOMS)){
      warp(id,r.spawn[0]);
      for(const g of r.platforms)if(g.y>18)for(const x of g.kind==='ledge'?[g.x+g.w/2-5]:[Math.max(4,g.x+2),Math.min(r.width-14,g.x+g.w-12)]){__px.set({teleport:[x,g.y-18]});inside(id,x,g.y-18);}
    }
    check(`${name}: the keeper is seen on all ${n} floors and ledges of home`,!out.length,out.slice(0,5));
    check(`${name}: from a ledge the floor under it is seen (at most one ledge hides it)`,low.length<=1,low);
    return results.length;
  },
  /** Eight seconds of being seen, a message put before it, no showing for a count alone, and once more when nothing is found. */
  where(){
    // (v4.5) what is asked is not written over the play any more; the room's name is said the first time only
    const name=()=>!$('scene-heading').classList.contains('subtle'),goal=()=>{const e=$('objective');return e.getClientRects().length>0;};
    $('confirm-restart').click();__px.step(2);const named=name();warp('garden',600);__px.step(2);const first=name();__px.step(400);warp('atrium',390);__px.step(2);const back=name();warp('atrium',300);
    let words=0;const lines=new Set();for(let i=0;i<60*150;i++){__px.step(1);if(name()||goal()||!$('hint').hidden){words++;lines.add($('hint').hidden?'-':$('hint').textContent);}}
    check('a room says its name the first time only, and two and a half minutes of standing about bring up no words (but each of the first keys, once, and the one line, once, for a keeper the moth has struck twice)',named&&first&&!back&&words<=305+480+720&&lines.size<=3&&[...lines].filter(l=>/^나방은 빛 곁에/.test(l)).length===1&&['이동','점프','공격'].every(w=>[...lines].filter(l=>l.includes(w)).length<=1),{named,first,back,words,lines:[...lines]});
    const u=$('pause-panel').hidden&&$('controls').closest('#keys-panel')&&$('save-state').closest('#pause-panel')&&$('chapter-name').closest('#pause-panel');
    check('the chapter and the state of the record are in the rest, what two keys do in the key settings',u&&$('controls').textContent.includes('발판 아래로')&&$('save-state').textContent.length>3);
    return results.length;
  },
  hints(){
    __lumen.leaveToTitle();__lumen.start('night');__px.step(3);           // (the hints' clock starts with the title's button)
    warp('garden',600);let said=0;for(let i=0;i<1500;i++){__px.step(1);said+=!$('hint').hidden;}
    check('(v4.5) half a minute into a first night nothing has been taught',!said,{said});
        const put=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('full');};
    __lumen.persist();let said2=0;for(let i=0;i<1800&&!said2;i++){__px.step(1);if(!$('toast').hidden&&$('toast-title').textContent.includes('저장할 수 없어요'))said2=1;}
    quiet();__lumen.persist();let twice=false;for(let i=0;i<600;i++){__px.step(1);if(!$('toast').hidden&&$('toast-title').textContent.includes('저장할 수 없어요'))twice=true;}
    // (v5.3, the QA bot) resting says kept or not kept by another picture, not by a colour alone
    const mark=()=>[...$('kept').querySelectorAll('.px')].map(e=>e.dataset.icon).join();
    warp('garden',812-5);quiet();__px.step(10);__px.input.tap('interact',2);__px.step(6);const notKept=mark(),saidNot=__lumen.told.text;
    Storage.prototype.setItem=put;__lumen.persist();
    __px.step(300);quiet();__px.input.tap('interact',2);__px.step(6);const isKept=mark(),saidKept=__lumen.told.text;
    check('(v5.3) a rest that could not be kept shows another picture than one that was, and says so to whoever only hears it',notKept==='rest,lost'&&isKept==='rest,kept'&&/저장하지 못/.test(saidNot)&&/저장했/.test(saidKept),{notKept,isKept,saidNot,saidKept});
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
    const b=[...document.querySelectorAll('#prompt [data-pick]')],f=innerHeight>innerWidth?{left:0,top:frame().top,right:innerWidth,bottom:innerHeight}:frame(),name=`${innerWidth}x${innerHeight}`;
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
    const reach=(panel,first,last)=>{const come=id=>{$(id).scrollIntoView({block:'nearest'});const r=rect($(id));return !!r.height&&r.top>=-1&&r.bottom<=innerHeight+1;};ok.push([panel,come(first),come(last)]);};
    __px.input.tap('pause');__px.step(3);reach('pause-panel','resume','switch-journey');$('settings-open').click();reach('settings-panel','close-settings','restart');$('resume').click();__px.step(2);
    __px.input.tap('map');__px.step(3);reach('map-panel','close-map','atlas');$('close-map').click();__px.step(2);
    __lumen.leaveToTitle();reach('intro','play','title-settings');ok.push(['title',(()=>{$('intro').scrollTop=0;return rect(document.querySelector('#intro h2')).top>=-1;})(),true]);__lumen.start('night');__px.step(3);
    check(`${name}: every panel can be read from its first line to its last`,ok.every(o=>o[1]&&o[2]),ok);return results.length;
  },
  end(){return JSON.stringify({pass:results.every(r=>r.pass),results});},
};
globalThis.__F=F;
