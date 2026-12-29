import {
  createApp, createTilemap, parseGrid, createMoverWorld, createPlatformer, createCamera,
  font, FONT_TINY, hexToLinear, createEmitterSwitch, blendEnv, createVirtualInput, INPUT_PRESETS,
} from './engine/pixelcore.js';
import { NIGHT_SWIFT, ABILITIES, withSky, lidOf, slabsOf, sealFree, heartsOf, findsOf, foundIn, ROOMS, WORLD, JOURNEYS, joinJourneys, fallNight, breakDawn, rooted, homeLamps, defaultSave, sanitizeSave, makeGrid, canEnter, can, returnOpen, shardsHeld, litIn, awake, bladeReaches, objective, ROOM_HEIGHT, LAMP_TOTAL, GEM_TOTAL, gemsIn, KEPT, FALLEN, LAMP_SAFE , gloomCount, lightOf, pitsOf, THORN_TOUCH, WALL, FLOOR, FAR, FAR_COURTS, EMBER, farSpawn, MEETING, DUEL_LAYERS, DUEL_HEAVY, DUEL_GENTLE_AFTER, FAR_DARK, emberFor, homeward, WAY_HOME, GIFTS, inNook } from './world.js';
import { CHASE, ROAD, newChase, paceFor, carryChase, stepChase, holdChase, fallChase, nearness, roadDrain, cellsOf } from './chase.js';
import { REGION, regionOf } from './regions.js';
import { KITS } from './regions-art.js';
import { RELIC_SPRITE, bite, drawPane, drawBorne, drawGifts, drawFlock, spriteOf, drawExplorer, drawLid, drawLeaf, drawWinds, drawChimes, drawSealWind, drawSlabGrain, drawReturn, drawCage, drawSeed, bakeRoom, drawWays, environment, dawnEnvironment, drawWake, drawStele, drawDew, coverOf, inSolid, darkness, easeDark, explorer, poseExplorer, restPose, setCut, resetExplorer, setGroundProbe, drawLantern, drawLamp, drawGloom, drawBlade, drawBladeHand, drawBud, drawRoomFx, drawEnemy, drawShard, drawTaken, FAR_NIGHT, AIRS, drawCheckpoint, drawBeacon, drawPickup, drawEcho, drawMemory, drawFarLights, drawShade, drawVisionMarks, drawArcs, visionEnvironment, truthEnvironment, shadeHeight, drawCrestLight, RAMPS, COLORS, styles, rng , drawFarRoom, drawEmber, drawOpenWindow, drawIan, drawIanGlimpse, drawScrap, drawIanPerson, drawFrost, drawColdDrift, drawDark, drawAnswers, drawHomeFire } from './art.js';
import { drawBellFight, drawBell, warmBell } from './bell-art.js';
import { stir as stirDust, settle, puffs, drawPuffs } from './dust.js';
import { AIM } from './cuts.js';
import { MOSS, BRONZE, HAZE, FROST, IVORY, VERDIGRIS, TIMBER } from './ramps.js';
import { keeperBox, DIM, FIRST, TOUCH, FOOT, WILL, GAIT, HARD, faceNow, flinch, heldStill, stand, lampAt as keeperLamp } from './keeper.js';
import { PLAYS, LOOK, WINGS, wingAt, shadowAt, raisedAt } from './scenes.js';
import { OPENING, paneFirst, lightAt, lampAtTime, sparkAt, sleepingLight, wakingLight } from './opening.js';
import { toUnit } from './grow.js';
import { folk } from './folk.js';
import { FACE_SIZE, faceOf } from './people.js';
import { createFoe, stepFoe, staggerFoe, SEED, shielded, flipFoe, pushFoe, seedOf, stepSeed, returnSeed, breathAt, buried, restful } from './foes.js';
import { MAP, INK, PIN_KINDS, PIN_ART, drawAtlas, drawPin, sanitizeChart, joinCharts, emptyChart, walk, press, pinAt, roomAt, layoutOf, dawnWays,nameAt,spread} from './atlas.js';
import { rectOn as mapRect, drawn, layMarks } from './sheet-art.js';
import { piece, pressed, hasPiece, lengthOf, stillOf, PIECE } from './piece-art.js';
import { bough, hangs as hangsAt, ROW } from './bough-art.js';
import { TITLE, title } from './title-art.js';
import { LANDS, BAND, journey } from './journey-art.js';
import { MEMORY_TOTAL, LINES, EPITHETS, PEOPLE, ECHOES, ERA_NAME, GATE_HINT, STAR_ROOMS, defaultStory, sanitizeStory, joinStories, memoriesHere, echoOf, needsAnswer, canName, farLit, chronicle, IAN, ENCOUNTER, DUEL, NAMED_END, NAMED_MORE, FAR_ENDING_OPEN,
  MEMORIES, REMARKS, CLOSING, VISIONS, VISION_SECONDS, VISION_IN, VISION_OUT, echoWord, replaySpot, FAR_GARDENS, NEIGHBOURS , FAR_MEMORIES, FAR_ENDING, FAR_WAKE, HOMEWARD, farOpen , UNDER, TRUTH_END, CHOICE, NEIGHBOURS_OPEN, dissentOf, PANE } from './story.js';
import { GardenAudio, LIGHT_TIMES } from './audio.js';
import { windAt, liftOf, mayGlide, createTrial, createEncore, strikeEncore, stepEncore, stepTrial, strikeChime, trialWinds, nextChime, TRIAL, CHIMES } from './sky.js';
import { DARK, EMBER as STAYING, createLamp, pressLamp, takeLamp, onDark, litAt, litIn as shoneOn, settleDark } from './dark.js';
import { BEAM } from './beam.js';
import { HOLLOW, createHollow, wakeHollow, stepHollow, cutHollow, atRim, onRim } from './hollow.js';
import { NEST, createMother, wakeMother, stepMother, motherHurts, motherCut } from './nest.js';
import { drawTower, drawEmber as drawStaying } from './tower-art.js';
import { drawShade as drawPool, drawLaid, drawMother } from './shade-art.js';
import { runLamp, stoneOf, shineOnly, createWorks, mountWorks, unmountWorks, easeWorks, runWorks, carried, moored, riding, knock, ring, heard, asking, flooded, inReach, inJar, breakJar, trembling, plateAt, drawnTo, bloom, SWIM, ROOTS, TREMOR, LONE_REACH } from './works.js';
import { onLeaves } from './rays.js';
import { drawFall } from './rays-art.js';
import { drawWorks, drawWater, drawWindBack, drawTremor, drawLone, drawPetals, drawHush } from './works-art.js';
import { BELL, createBell, stepBell, stompOn, stompBeside, ringingShard, hurting as bellHurts } from './bell.js';
import { createDuel, stepDuel, resetDuel, setRules, cueing, swingReady, nextMisses, weight } from './duel.js';
import { spawnFx, followFx, hastenFx, dropCutFx, updateFx, drawFx, clearFx, activeFx } from './effects.js';
import { ACTIONS, SLOTS, defaultBinds, sanitizeBinds, assignKey, clearKey, emptyActions, sameAsDefault, engineKeys, keyLabel, actionOf, normalCode, usable } from './keys.js';
import { createLiving } from './living.js';
import { S, PX, lens, free as roomPx, inPx, drift } from './grow.js';
import { icon, useSprites, usePoses, THINGS } from './icons.js';
import { sr, held, STRIPS, SKILL, SKILL_KEYS, SKILL_SAY, RELIC, goalPics } from './signs.js';
import { POSES as KEEPER_POSES, KEEPER_INK } from './keeper-art.js';
import { createLog, consentPatch, consentState } from './records-log.js';
import { versionIn, newerThan } from './version.js';
const FLOOR_Y=272;                                                    // (world.js FLOOR: the scene's tables are written before the rooms are read)

useSprites(spriteOf);usePoses(KEEPER_POSES,KEEPER_INK);
for(const e of document.querySelectorAll('[data-ic]'))e.outerHTML=icon(e.dataset.ic);   // (the pictures that never change)
const $=id=>document.getElementById(id),THUMBS=matchMedia('(pointer:coarse)').matches||/[?&]test=1.*[?&]thumbs=1/.test(location.search);
/** Played with the thumbs: no key has been pressed yet on a touch screen. */
const onThumbs=()=>THUMBS&&!$('game-frame').classList.contains('keyed');
// The picture fills the window (v3.4.2). It is always drawn as 480 x 270 units of the room, 640 x 360 px (v5.2, grow.js); the window's shape decides how much of that is
// seen, and the camera is told that size, so nothing of the play is ever left outside the glass. A wide window first gives
// up the stone under the floor (SOIL_CUT of its 48 px), where nothing is played, then a little of the vault. Past
// VIEW_MIN the window keeps dark bars.
const VIEW_MAX=[480,270],VIEW_MIN=[432,216],SNAP=[1.126,420,216],SOIL_CUT=26;   // (SNAP: how much nearer it may come to be even, and the least of the room it then shows; 2560 x 1440 is 6 to 1)
let UNIT=2,PLACE={s:2,ui:1,w:960,h:540};                                    // (where a thing of the room is on the page: placeSign)
let VIEW={w:480,h:270},pixelScale=0;                                // (pixelScale: screen pixels to an art pixel, as the canvas really is)
const within=(v,a,b)=>Math.max(a,Math.min(b,v));
function fitGameFrame(){
  const frame=$('game-frame'),stage=$('stage'),W=stage.clientWidth,H=stage.clientHeight,dpr=window.devicePixelRatio||1;
  if(!W||!H)return;
  let vw=within(VIEW_MAX[1]*W/H,VIEW_MIN[0],VIEW_MAX[0]),vh=within(VIEW_MAX[0]*H/W,VIEW_MIN[1],VIEW_MAX[1]),s=Math.min(W/vw,H/vh);
  // an art pixel close to a whole number of screen pixels is made exactly that (crisp), for a few px less of the room
  const d=s*dpr/S,n=Math.ceil(d-.001);
  if(n>d&&n/d<=SNAP[0]&&W*dpr/n>=SNAP[1]*S&&H*dpr/n>=SNAP[2]*S){s=n*S/dpr;vw=Math.min(VIEW_MAX[0],W/s);vh=Math.min(VIEW_MAX[1],H/s);}
  const w=Math.min(W,vw*s),h=Math.min(H,vh*s),at=v=>Math.round(v*dpr)/dpr;
  frame.style.width=`${w}px`;frame.style.height=`${h}px`;frame.style.left=`${at((W-w)/2)}px`;frame.style.top=`${at((H-h)*(H>W?.3:.5))}px`;   // (a phone held upright: the picture above, the thumbs under it)
  const view=$('view');view.style.width=`${VIEW_MAX[0]*s}px`;view.style.height=`${VIEW_MAX[1]*s}px`;
  // (compact: a small window. What is seen of the end depends on it, and nothing of how things are written)
  const compact=w<960||h<500;
  frame.classList.toggle('compact',compact);frame.classList.toggle('narrow',w<480);
  // (v6.6, docs/decisions/0067) Everything written is laid out in px of the picture, each a whole number of screen px. --page: what is
  // read (the pages, the cards, what is said); never so small that the least letters are under 11 px. --px: what lies over the play;
  // on a small window each of its px is two of the picture's, or a thumb could not find it.
  const px=s/S,ui=1,small=Math.min(W,innerWidth),low=Math.min(H,innerHeight),fits=p=>low>small||small/p>=568&&low/p>=284,even=p=>{const near=Math.round(p*dpr)/dpr;return near>=1&&fits(near)?near:Math.max(1,Math.floor(p*dpr)/dpr);};
  let page=even(px);if(page*10<11){const up=Math.ceil(1.1*dpr)/dpr;page=fits(up)?up:1.1;}
  // (v6.11) an upright phone: the largest whole px in which a page still is 225 wide and 395 high
  if(low>small&&small<480)for(let k=Math.floor(small/225*dpr);k/dpr>=1;k--)if(low*dpr/k>=395){page=k/dpr;break;}
  const glass=px<1.5?Math.round(px*2*dpr)/dpr:page;UNIT=glass;
  for(const [k,v] of [['--page',page],['--px',glass],['--art',px]])frame.style.setProperty(k,`${+v.toFixed(4)}px`);PLACE={s,ui,w,h};
  VIEW={w:Math.ceil(vw-.01),h:Math.ceil(vh-.01)};
}
fitGameFrame();
/** The scale the picture is shown at, read off the canvas itself: the browser, not a sum of ours, says how many screen
 *  pixels it has (it rounds at 125 % and 150 %). Asked before every picture; it changes only with the window. */
function fitScale(){
  const k=$('view').width/PX[0],whole=Math.round(k),to=whole&&Math.abs(k-whole)<.01?whole:k;
  if(to>0&&to!==pixelScale){pixelScale=to;app.renderer.setScale(to);}
}
/** The camera for what the window shows. Its bounds leave out the stone a wide window gives up; and the lower the window,
 *  the higher in it the keeper stands, so that from a ledge the floor under it is still seen (the design bot: from 11 of
 *  46 ledges it was not, at 236 px; now from one). */
function makeCamera(){
  const less=VIEW_MAX[1]-VIEW.h;
  const c=createCamera({viewW:VIEW.w,viewH:VIEW.h,unit:VIEW_MAX,lookAhead:30,smoothX:8,smoothY:7,...(less?{tuning:{FOCUS_OFFSET_Y:Math.min(55,-13.5+less*2.6)}}:null)});
  // (v3.9, the design bot: on a phone the thumbs lay over the next pit of the road home: it shows its soil whole)
  c.setScene({pxW:room.width,pxH:ROOM_HEIGHT-(room.way?0:Math.min(VIEW_MAX[1]-VIEW.h,SOIL_CUT))});return c;
}
/** The keeper is not drawn on this frame: every other twentieth of a second after a hit. */
const blinked=()=>started&&hurt>1&&hurt<1.42&&Math.floor(hurt*20)%2===0;   // (seen as they are thrown back, before they flicker: Gemini)
// (v4.2) What the picture is drawn from: the camera, on whole art px. Every plane then lies on one grid (the wall's px used
// to sit a third of a px off the keeper's), and the keeper, who is on whole px too, no longer trembles against the glass:
// running, the two were rounded apart and the figure stepped back and forth in 69 of 170 ticks, now in 5.
// (v5.2, docs/decisions/0044) Whole px of the picture now, four thirds to a unit. The camera is counted from the keeper: it
// stands as many px from them as the rules say, rounded once, so the two cannot be rounded apart. While the camera holds
// still so does the picture.
const EYE={x:{c:NaN,v:0},y:{c:NaN,v:0}};
function eye(axis){
  const E=EYE[axis],c=cam[axis];if(c===E.c)return E.v;E.c=c;
  const k=hero&&hero.anim?hero.anim[axis]:NaN,far=(k-c)*S;return E.v=k===k&&Math.abs(far)<700?Math.round(k*S)-Math.round(far):Math.round(c*S);
}
/** The camera on whole px of the picture: for the renderer in px, for what is laid out in the room in units. */
const PICTURE={get x(){return eye('x');},get y(){return eye('y');},get shakeX(){return Math.round(cam.shakeX*S);},get shakeY(){return Math.round(cam.shakeY*S);}};
const LENS={get x(){return eye('x')/S;},get y(){return eye('y')/S;},get shakeX(){return cam.shakeX;},get shakeY(){return cam.shakeY;}};
let viewLock=null;                                                    // (the camera's lock, kept so that a window resized in the middle of a scene keeps the scene's view)
function lockView(x0,x1,o){viewLock=[x0,x1,o];setLock(o);}
/** A scene's span is written for the whole 270 px. Seen through less, it ends a little lower, so that those who stand in it
 *  have ground under their feet (Gemini: at the last question it was cut at their soles). */
function setLock(o){const low=o.y1<ROOM_HEIGHT&&!o.stage?Math.min(VIEW_MAX[1]-VIEW.h,12):0;cam.setLock(viewLock[0],viewLock[1],low?{...o,y1:o.y1+low}:o);}
function freeView(o){viewLock=null;cam.clearLock(o);}
function refit(){
  const was=VIEW;fitGameFrame();if(mapOpen){fitMap();drawMap();}pageMore();if(paused)placeRest();if(journalOpen&&bookPage==='held')drawHeld();
  if(!app)return;
  if(!cam||!room||!hero||(was.w===VIEW.w&&was.h===VIEW.h)){if(endingOpen)placeEnding();return;}
  cam=makeCamera();game.camera=PICTURE;
  if(viewLock)setLock({...viewLock[2],blend:0});
  cam.snap(hero.body);if(endingOpen)placeEnding();                   // (after the new camera: the end sees the whole of the earth)
}
window.addEventListener('resize',refit);
document.addEventListener('fullscreenchange',()=>{refit();syncFull();});
function syncFull(){const on=!!document.fullscreenElement;$('pause-full').hidden=$('fullscreen').hidden=!document.documentElement.requestFullscreen;$('fullscreen').setAttribute('aria-label',on?'전체 화면 끝내기':'전체 화면');tile('pause-full','전체 화면',on);}
const initialParams=new URLSearchParams(location.search);
const testMode=initialParams.has('test');
// (v3.5, 0017) what happened in each run, kept in this browser for the records page; nothing of it is sent from here
const LOG_KEY=testMode?'lumenfall.qa.log.v1':'lumenfall.log.v1',rlog=createLog({key:LOG_KEY});
// (v5.0, docs/decisions/0041) One journey, one save. The three of before are read once, joined into it and left as they
// are. QA runs (?test) keep their own keys, and ?test&mode=night opens the night directly.
const SAVE_KEY=testMode?'lumenfall.qa.one.v1':'lumenfall.one.v1',OLD_KEYS=testMode?{day:'lumenfall.qa.v1',night:'lumenfall.qa.night.v1',far:'lumenfall.qa.far.v1'}:{day:'lumenfall.garden.v1',night:'lumenfall.night.v2',far:'lumenfall.far.v1'};
// ---- key settings (v3.2). keys.js keeps the rules; here the layout is kept in this browser, handed
// to the engine, and written into every line that names a key. A hint names the key last pressed for its action (the
// design bot: a right-handed K jumper is told K, not Space), else the action's first key. Lists name the first key.
const BINDS_KEY=testMode?'lumenfall.qa.keys.v1':'lumenfall.keys.v1';
let binds=(()=>{try{return sanitizeBinds(JSON.parse(localStorage.getItem(BINDS_KEY)||'null'));}catch{return defaultBinds();}})();
const lastKey={};
/** (v6.6) On a pad a cap has the name of the pad's button (the chronicle has none: the shoulders turn to it from the map). */
const PAD_CAP={jump:'A',dash:'B',attack:'X',interact:'Y',map:'View',journal:'LB',pause:'Start'};let onPad=false;
function seePad(input){const now=input.lastDevice==='gamepad';if(now===onPad)return;onPad=now;syncKeyText();if(beckoned)beckon(beckoned);}
const K=id=>onPad&&PAD_CAP[id]||(id==='pause'?'ESC':0)||keyLabel(binds[id].includes(lastKey[id])?lastKey[id]:binds[id][0]),K0=id=>keyLabel(binds[id][0]);
const kbdOf=label=>`<kbd>${label.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</kbd>`,kb=id=>kbdOf(K(id)),kb0=id=>kbdOf(K0(id));
const KEY_WORD=/\{(left|right|down|jump|attack|dash|interact|map|journal|pause)\}/g;
/** '{dash} 키로 대시' → 'Shift 키로 대시' (plain text), or with the key in a <kbd> (a hint's html). */
// (v3.7) the stomp is two keys, and on a touch screen where no key was pressed yet, one button
const stompKeys=(s,html)=>String(s).replace(/\{stomp\}/g,()=>onThumbs()?html?icon('stomp'):'▼':'{down} + {attack}');
const keyText=s=>stompKeys(s,false).replace(KEY_WORD,(_,id)=>K(id)),keyHtml=s=>stompKeys(s,true).replace(KEY_WORD,(_,id)=>kb(id));
let hintRaw='',toastRaw=null;                                          // (as written, so a change of keys rewrites them where they show: Codex)
const audio=new GardenAudio();
// The hour of the journey (`save.mode`): 'day', 'night' or 'far', the morning after. The far gardens are played with the
// night's light (dark rooms, the keeper's own light, lanterns the blade kindles), so `night` is true from the first dusk
// on; `asleep` is the garden's own night, and `far` what comes after it.
// (v4.5) the keeper's own map: how far each room was walked, the marks set on it, the stones read (decision 0035). It lies
// beside the save.
let chart=emptyChart(),pinKind='star',mapAt=null,mapTicks=0,mapHeld=0,mapView={x:0,y:0,w:456,h:180},mapFar=false;
let mode='day',night=false,far=false,asleep=false,save,hasSave=false,storageWorks=true;
const readJSON=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
function takeHour(){mode=save.mode;night=mode!=='day';far=mode==='far';asleep=mode==='night';}
/** The three saves of before v5.0, joined (world.js joinJourneys), with their maps; or null when there is none. */
function joinOld(){
  const old={};for(const m of JOURNEYS)old[m]=readJSON(OLD_KEYS[m]);
  if(old.day)old.day=withSky(old.day,readJSON(OLD_KEYS.day+'.sky'));
  const one=joinJourneys(old,story);if(!one)return null;
  one.rev=0;chart=joinCharts(Object.fromEntries(JOURNEYS.map(m=>[m,old[m]?{raw:readJSON(OLD_KEYS[m]+'.chart'),visited:old[m].visited}:null])),one.visited);return one;
}
function readSave(){
  const bare=testMode&&JOURNEYS.includes(initialParams.get('mode'))?initialParams.get('mode'):'day';let src=null,one=null;
  try{const raw=localStorage.getItem(SAVE_KEY);hasSave=!!raw;src=raw?JSON.parse(raw):null;}catch{hasSave=false;storageWorks=false;}
  if(!src&&!hasSave)one=joinOld();
  if(one){save=one;hasSave=true;}else{save=sanitizeSave(src||defaultSave(bare));chart=sanitizeChart(hasSave?readJSON(SAVE_KEY+'.chart'):{v:1},save.visited);}
  // a night that ended with its answer: morning has come, whatever kept the page from showing it
  if(save.mode==='night'&&save.ended){
    // (v3.4) a long night that ended before there was a duel, with no answer given: all fifteen lanterns still burn, and
    // the duel under the rose window waits at the beacon (Codex: one of v3.4 has duelWon written, and the question waits)
    if(story.truth)save=breakDawn(save);
    else{const won=!!src&&src.duelWon===true;save.ended=false;save.duelWon=won;if(!won)save.stopped=0;save.tallied=true;}   // (counted: its run is in the records already)
  }
  if(save.mode==='far'&&!story.truth){story=sanitizeStory({...story,ended:{...story.ended,day:true,night:true},truth:true,choice:story.choice||'answer'});}   // (who is past the night has answered: a chronicle that was lost says so again)
  takeHour();
}
// the revision of what is stored under a key; a damaged record counts as none, so it is replaced and never obeyed
const storedRev=key=>{try{return Number(JSON.parse(localStorage.getItem(key)||'null')?.rev)||0;}catch{return 0;}};
// The chronicle (v2.8) is a record of its own: what was remembered, who was met, which words were shown and
// which hours have ended. It is merged with what is stored whenever it is written (it only ever grows), so
// a restart or another tab can never make the garden forget a memory.
const STORY_KEY=testMode?'lumenfall.qa.story.v1':'lumenfall.story.v1';
function readStory(){try{return sanitizeStory(JSON.parse(localStorage.getItem(STORY_KEY)||'null'));}catch{return defaultStory();}}
let story=readStory(),storyUnsaved=false;
/** Two chronicles as one: everything either of them holds. An ending is owed its panel until a window has shown it
 *  (Codex, v3.0: an older window's empty list wrote away what a newer one owed). */
const shown=new Set();
const joinStory=(a,b)=>joinStories(a,b,shown);
function keepStory(){
  story=joinStory(readStory(),story);
  // a write that fails (storage full or closed) leaves the chronicle in this window only: every later save tries again
  try{localStorage.setItem(STORY_KEY,JSON.stringify(story));storyUnsaved=false;}catch{storyUnsaved=true;}
}
// Records outlive a restart: the best time of each journey and the most shards kept. They are merged with what is
// stored when they are written (the best time only ever falls), so no tab can make them worse.
const RECORD_KEY=testMode?'lumenfall.qa.records.v1':'lumenfall.records.v1';
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function readRecords(){try{const r=JSON.parse(localStorage.getItem(RECORD_KEY)||'null');return r&&typeof r==='object'&&!Array.isArray(r)?r:{};}catch{return {};}}
function recordRun(slot=recordSlot(),sec=Math.max(1,Math.round(time))){
  const all=readRecords(),old=all[slot]&&typeof all[slot]==='object'?all[slot]:{},had=Number(old.best)>0;
  const best=had?Math.min(Number(old.best),sec):sec;
  all[slot]={best,kept:Math.max(Number(old.kept)||0,asleep?shardsHeld(save):save.gems.length),runs:(Number(old.runs)||0)+1};
  if(slot==='nightHarsh'&&(old.wick===true||!save.falls))all[slot].wick=true;
  if(far&&(old.unbroken===true||!save.outs))all[slot].unbroken=true;   // the fire that never went out, on the far road   // the unbroken wick: a harsh night to dawn without one fall
  if(far)all[slot].fire=Math.max(Number(old.fire)||0,broughtHome());   // (v3.9) the fire brought home, in cells
  try{localStorage.setItem(RECORD_KEY,JSON.stringify(all));}catch{}
  return {best,beaten:had&&sec<Number(old.best),first:!had};
}
// A journey of before v5.0 that was ended before the chronicle existed counts as ended in it: by its save or, when that
// journey was begun again since, by the record its ending left (Codex's review of v2.8).
if(storedRev(SAVE_KEY)===0){
  const rec=readRecords(),done=k=>!!rec[k]&&typeof rec[k]==='object'&&Number(rec[k].best)>0;let grew=false;
  for(const m of ['day','night']){
    if(story.ended[m])continue;
    let ended=m==='day'?done('day'):done('night')||done('nightGentle')||done('nightHarsh');
    // (an ending the record could not have: a night without its fifteen lanterns, a garden without its seals)
    const raw=readJSON(OLD_KEYS[m]);ended||=raw?.ended===true&&(m==='day'?['leaf','tide'].every(k=>Array.isArray(raw.seals)&&raw.seals.includes(k)):sanitizeSave(raw,'night').ended);
    if(ended){story.ended[m]=true;grew=true;}
  }
  if(grew)keepStory();
}
readSave();
// QA only (isolated save key): ?test&room=<id>&x=<px>&all opens one room directly for captures.
if(testMode&&Object.hasOwn(WORLD,initialParams.get('room')||'')){
  save.room=initialParams.get('room');
  const qx=Number(initialParams.get('x'));
  save.checkpoint=[initialParams.has('x')&&Number.isFinite(qx)?qx:WORLD[save.room].spawn[0],WORLD[save.room].spawn[1]];
  if(initialParams.has('all'))save.abilities=[...new Set([...save.abilities,'dash','double'])];
}
let started=initialParams.has('demo')||testMode,paused=false,mapOpen=false,endingOpen=false,transitionTime=0;
let app,game,currentRoom=save.room,room,hero,world,cam,art,activeCheckpoint=null;
let health=5,hurt=0,struck=0,attack=0,attackSerial=0,dash=0,dashCool=0,airJump=false,airTicks=0,dashUsed=false,jumpedOff=false,staleTab=false;
// the journey's clock starts from the save before the first room is entered (a room entry persists it)
let thrownBack=0,holeAt=0;                                                 // just set back from the thorns: a key still held does not walk in again at once
let mapLooked=false,buds=false,lastSeals='',lastHealth=-1,idle=0,green=0,flying=[];   // (v5.3: buds: the beacon has been seen to wait; idle: how long a new keeper has not moved; flying: lights on their way home)
let time=save.seconds,hitstop=0,trauma=0,safe=[...save.checkpoint],safeTicks=0,near=null,lastPrompt='',toastTime=0,headingTime=5;
// the ways out: the room's holes, the way that is near, the one still shut behind the keeper, seconds in this room
let pits=[],wayNear=null,wayShut='',wayTold=0,entered=0,lastFacing=1;
// (v3.7, docs/decisions/0025) the stomp: 0 not in it, 1 the breath it hangs, 2 coming down; `lag` its weight after it lands
const STOMP={hang:.07,speed:520,lag:.13,reach:40,chime:18};
// (v4.0, docs/decisions/0028) the leaf: open or not, how long the wind has been silent; the trial of the wind in hand, which
// stroke each chime last took, how long ago it rang, and whether the picture is held on the arch
let stage=-1;                                                         // (v6.0: which of the room's still pictures the view stands on)
let paneNear=1,paneAge=-1,paneSaid=0;                                           // (v6.0: s since a hand was laid on the outer pane, and what of it was said)
let leafGrace=0,leafTried=false,gliding=false,glideAge=0,windIn=0,trial=null,chimeHit=[],chimeAge=[],trialView=false,sealFall=9;
const KNOCKS={bud:'bud-quiver',plate:'plate-tap',mirror:'mirror-turn',soft:'mirror-ring',eater:'eater-off',shy:'plate-tap'};
let knocked='',works=null,worksSay=0,worksShut=0,worksHit=0,farWater=0,murmurT=2.4,murmurs=0,lid=null,mats=[],stomp=0,stompT=0,stompLag=0,slabs=[],slabStir=0,slabOn='',seeds=[],chimeHum=0;
// (v3.8, docs/decisions/0026) the cracked toll: the fight while it lasts, and what is kept of it between two attempts of
// one sitting (the stages that are done, the losses in each): never in the save
let tollWest=null,tollSlide=0,toll=null,tollKept={stage:0,lost:[0,0,0]},curtain=0;
const tollDone=()=>!room.bell||sealFree(room,currentRoom,save);
const hasBroken=id=>!!save.broken&&save.broken.includes(id);
let enemies=[],particles=[],ghosts=[],motes=[],ticks=0,persistTimer=0,lastHearts=-1,lastGemCount=-1;
// the long night: the room's light, which of its lanterns burn, how far the keeper sees, what a waking room leaves behind
let nameNext=true,whereAsked=new Set(),whereFound=-1,whereIdle=0,toldUnsaved=false; // seconds without a find, and what was asked then
let env=null,lampSwitch=null,sconceSwitch=null,lampLit=[],darkTarget=0,sight=78,strain=0,calm=0,afterglow=0,roomClock=0,lampDenied=-1,lastLampCount=-1,rings=[],lampNear=0;
const NIGHT_BUDS=[[],['leaf'],['leaf','tide']];
let living=null,lampAge=[];                                       // the room's living kits; seconds each lantern has burned here
// which shards of this room are gone (read every tick: no id is built in a loop), seconds since the room woke
// (under 0: asleep), whether this tick was a dash, and the dawn's finale while it plays
const hinted=new Set();let gentleOffer=false,hintKey='',hintTime=0,hintSeen=0,sinceStart=-1;
// settings that belong to the player, not to a journey: the camera's shake (off by default when the system asks for less motion)
const SETTINGS_KEY=testMode?'lumenfall.qa.settings.v1':'lumenfall.settings.v1';
let noShake=false;
try{const s=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null');noShake=s&&typeof s.noShake==='boolean'?s.noShake:!!(globalThis.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch{}
/** (v3.5, Codex) a setting is written into what is stored, so one setting never wipes another (or another tab's). */
let settingsMem=null;                                              // (Codex: when the browser keeps nothing, the settings live for this page)
function settingsNow(){if(settingsMem)return settingsMem;try{const s=JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null');return s&&typeof s==='object'?s:{};}catch{return {};}}
function keepSettings(part){const next={...settingsNow(),...part};try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(next));if(JSON.parse(localStorage.getItem(SETTINGS_KEY)||'null')?.consent!==next.consent)throw 0;settingsMem=null;return true;}catch{settingsMem=next;return false;}}
/** (v4.0.2, the user: the help came up too often) What a line of help taught is kept by the browser, so a new visit to the
 *  page does not teach it again. Only a line that stood long enough to be read counts. (v6.9, the user: and none comes back, and
 *  how a gift is used is not among them: that is shown when it is found, and then in the rest and in the key settings.) */
let everySign=false,beckoned='';
const HINT_READ=2;
function readTold(){const told=settingsNow().told;if(Array.isArray(told))for(const k of told)if(typeof k==='string')hinted.add(k);}
readTold();
/** (Codex) A line that was taken away before it could be read may come again, once nothing is up: not at once, or two
 *  lines asked for on every tick would take turns. */
const unread=new Set();
function hintOver(){if(hintKey&&hintSeen<HINT_READ)unread.add(hintKey);for(const k of unread)hinted.delete(k);unread.clear();hintTime=0;hintKey='';$('hint').hidden=true;}
function keepHint(key){
  const told=settingsNow().told,list=Array.isArray(told)?told:[];
  if(key&&!list.includes(key))keepSettings({told:[...list,key]});
}
/** (v5.3.1, the user: used once, it is understood) What a thing's sign taught is known from its first use on, and kept like a
 *  line of help: the sign does not stand over that kind of thing again. */
function learn(use){if(!use||hinted.has(use))return;hinted.add(use);keepHint(use);}
function forgetHint(key){hinted.delete(key);const told=settingsNow().told;if(Array.isArray(told)&&told.includes(key))keepSettings({told:told.filter(k=>k!==key)});}
let gemTaken=[],gemIds=[],gemAt=[],wakeAge=-1,dashTick=false,finale=null,lampHit=[],lastRec=null;
// the story (v2.8): the memories that can be found in this room now, its echo (what it says next, how near the keeper
// is, which way it looks, how much of it the dark lets through), the stars of the rose window, the words on screen
let toastWeight=1;
// The living memory (v2.9): the vision being shown; the figures that linger in this room from the memories found in it,
// each with the place where its vision can be seen again; whether the echo here has something to say of them and
// whether it is at rest; the lights that go home to it from the lingering figures when it says its last word.
let vision=null,shades=[],echoCall=false,echoRest=false,homing=null,crestLit=false;
// The last story (v2.10): the scene while it plays; the neighbours a broken moth lets go of afterwards; which of the
// old neighbours' words comes next.
let truth=null,released=[],neighbourTalk=0;
// (v3.4) The duel under the rose window while it is fought (its rules are duel.js; here its picture, sound and save),
// the meeting after seven lanterns while he is in the room, his glimpse at the first lantern, and the blade's weight in
// the duel (when the last stroke was made, and whether it parried).
let quietVisit=false,scrap=null,duel=null,meet=null,glimpse=null,glimpseIn=-1,swingAt=-9,swingHit=true,whiffed=true,misses=0,bladeGlint=0,bladeHeavy=false,bladeTug=0,tugHeard=false,lampBase=null,lampK=1,restK=1,frost=0;
/** The one he is now, if he is in the room: the duel's or the meeting's. */
const foe=()=>duel&&!duel.done?duel.d:meet&&meet.left<0?meet.d:null;
const DUEL_X=[272,728],DUEL_ANCHOR=[500,262],DUEL_HOME=[420,254];   // where he may go, where M3 aims (the keeper's height at the beacon: Codex), where the keeper stands again
const BEACON_DARK=[.95,.86,.72,.52],BEACON_SIGHT=[42,50,66,84];      // by the beacon's steps left (the art bot)
const duelRules=()=>save.gentle?'gentle':save.harsh?'harsh':'normal';
const DUEL_BOX=initialParams.has('duelbox');                         // (?duelbox: his touch drawn while it can hurt: gamedev-boss-encounter, step 3)
const IAN_STAND=[470,FLOOR_Y];                                       // where he kneels when the cloak is gone (the art bot)
let ianX=IAN_STAND[0];                                               // (v3.4) the side of the beacon the keeper is not on, chosen as he falls
const GATHER=[['orin',366,.1],['sera',440,.3],['mir',552,2.1],['taren',598,3.3]];   // who, x, seconds into the second scene: where each keeper's phrase enters (the sound bot)
const HOME=[['elder',322,FLOOR_Y-2,286,76],['hooded',344,FLOOR_Y-3,300,70],['worker',626,FLOOR_Y-2,650,72],['child',650,FLOOR_Y-3,696,80]];   // who each moth was, where it stands, where it flies in from; .3 s apart
const FAR_FOLK=[390,605];                                            // two more on the wall plane (y 258)
const SINCE=new Float32Array(12),BUD=[0,0];

let roomMemories=[],storySig=-1,echo=null,echoTalk=0,echoGlow=0,echoFace=1,echoVis=1,starLit=STAR_ROOMS.map(()=>false),words=null,wordsOn=!testMode,journalOpen=false,memFlash=null;
// The gloom of the long night, and of the gentler night a keeper may choose from the pause panel: slower to strike,
// longer to wind up, and its touch takes no shard. A night that was ever gentle keeps its record apart.
// The far road: the fire carried (0..100), what the garden in hand is doing to it, and what was done there.
let bearing=null,truthPick=null,runToken=0,farDone=-1,atBrazier=false,inLee=true,mothNear=false,ember=EMBER.full,emberCells=-1,gustState=0,exposed=false,stoneGave=[],stoneCold=[],bushHp=[],bushHit=[],lightAge=-1,relit=false,keepHearts=-1,farEnd=-1,lowBeat=0;
const outsHere={},FARMOTH={orbit:84,bold:84,boldAfter:99,windup:.45,charge:150,cool:2.2,lure:0,haste:0};
const REST_SAFE=60,deaths=[];let fallen=0;                         // (knock-outs in this visit to the page: the play bots read it)
const FIERCE={orbit:38,bold:60,boldAfter:7,windup:.45,charge:135,cool:2.4,lure:3,haste:.1},GENTLE={orbit:28,bold:40,boldAfter:12,windup:.75,charge:90,cool:3.8,lure:0,haste:0};
// The harsh night (v2.11; the numbers are the balance bot's): the moths circle and strike faster and rest less, every
// dark room holds two, and a moth that has struck once takes two hearts the next time, until the blade finds it. The
// fold before a strike is as long as ever (.45 s): what is asked is the answer to it, not faster eyes.
const HARSH={orbit:54,bold:92,boldAfter:4,windup:.45,charge:190,cool:1.85,lure:4,haste:.12};
const gloomRules=()=>far?FARMOTH:save.gentle?GENTLE:save.harsh?HARSH:FIERCE;
/** The record a night is written into: the gentler night and the harsh night keep theirs apart; (v3.4) the far road
 *  where the window was opened is another road, darker, and keeps its own. */
// (v3.9) the road is longer than it was: it ends at the home beacon. `far` and `farOpen` keep the times of before, to the third lighthouse.
const farKey=()=>story.choice==='open'?'homeOpen':'home',farKeyOld=()=>story.choice==='open'?'farOpen':'far';
const recordSlot=()=>far?farKey()+(save.eased?'Gentle':''):asleep&&save.eased?'nightGentle':asleep&&save.harsh?'nightHarsh':mode;
/** How long the whole journey has taken: the hours behind, and the one in hand. */
const wholeTime=()=>(save.past.day||0)+(save.past.night||0)+time;
/** How long the gloom waits between strikes: less for every shard the keeper carries, never under 1.4 s. */
const rest=G=>Math.max(1.4,G.cool-G.haste*Math.min(8,shardsHeld(save)));
const IDLE=createVirtualInput(['left','right','up','down','jump']),SHADE={x:0,y:0,face:1,flash:0,phase:0,state:'orbit',vx:0,vy:0};
const touchActions=new Set();
// fx styles are hoisted: nothing is allocated for them while a frame is drawn
const FX_TRAIL={blend:'add',lit:false,z:.3},FX_WATER={blend:'add',lit:false,z:.39},FX_TOP={blend:'add',lit:false,z:0},FX_RING={blend:'add',lit:false,z:.2};
const MOTE_FX=[.91,.79,.64,.50].map(z=>({blend:'add',lit:false,z}));

function persist(){
  if(!started)return;
  if(storyUnsaved)keepStory();
  save.room=currentRoom;save.seconds=Math.round(time);if(far)save.fire=homeward(save)&&chase?Math.ceil(ember):0;
  try{
    // Another tab of the game may have written a newer journey: an older tab must never overwrite it.
    if(storedRev(SAVE_KEY)>save.rev)staleTab=true;
    if(!staleTab){save.rev++;localStorage.setItem(SAVE_KEY,JSON.stringify(save));}
    storageWorks=true;
  }catch{storageWorks=false;}
  if(!staleTab&&storageWorks)try{localStorage.setItem(SAVE_KEY+'.chart',JSON.stringify(chart));}catch{}   // (a map that finds no room is no lost journey)
  $('save-state').classList.toggle('sr',!staleTab&&storageWorks);$('save-state').textContent=staleTab?'다른 탭의 진행이 더 최신입니다':storageWorks?'이 브라우저에 저장됨':'이 창에서만 진행을 기억하는 중';
}
/** A line of help above the keeper, or, while he is in the room, low over the stone (Gemini: it covered him), shown once per key in a visit to the page (the UI bot's first-half-minute hints). */
/** (Gemini) for the thumbs a key is the picture on its button. */
const THUMB_PIC={left:'left',right:'right',jump:'jump',attack:'blade',dash:'dash',interact:'see',down:'down'};
const capOf=id=>onThumbs()&&THUMB_PIC[id]?icon(THUMB_PIC[id]):kb(id);
const signKeys={key:id=>knows(id)?'':capOf(id),get cut(){return knows('attack')||hinted.has('foe')?'':capOf('attack');},get stomp(){return knows('stomp')?'':keyHtml('{stomp}').replace(' + ','<i class="plus" aria-hidden="true"></i>');},get leap(){return knows('double')?'':capOf('jump');},get drop(){return knows('drop')?'':`<span class="caps">${capOf('down')}<i class="plus" aria-hidden="true"></i>${capOf('jump')}</span>`;},get hold(){return knows('glide')?'':held(capOf('jump'));}};
/** The same with every key: where a gift is found, and where one looks it up. */
const allKeys={key:id=>capOf(id),get cut(){return capOf('attack');},get stomp(){return keyHtml('{stomp}').replace(' + ','<i class="plus" aria-hidden="true"></i>');},get leap(){return capOf('jump');},get drop(){return '';},get hold(){return held(capOf('jump'));}};
/** (v6.6, docs/decisions/0067; the user: why have the introductions of keys grown again) A key is introduced once, by key and not by
 *  thing: `can_[id]` is set when a press of it did its deed, and from then on its cap is not shown again beside anything, whatever the
 *  thing. A new way of using known keys (down and the cut, the leap held) is a deed of its own. The whole list is in the key settings. */
const DEEDS=['move','jump','double','drop','attack','down','interact','dash','stomp','glide','map','journal','pause'],DEED_OF={left:'move',right:'move'};
const can_=Object.fromEntries(Object.entries(settingsNow().keys||{}).filter(([k,v])=>v&&DEEDS.includes(k)));
{ // (who has played before knows what their record shows them to have done)
  const S0=settingsNow(),u=S0.used||{},t=Array.isArray(S0.told)?S0.told:[];
  if(t.some(k=>typeof k==='string'&&k.startsWith('use:')))for(const k of ['move','jump','interact'])can_[k]=1;
  if(t.includes('use:lamp')||t.includes('use:lamp-far'))can_.attack=1;for(const [k,d] of [['mapKey','map'],['journalKey','journal'],['restKey','pause']])if(u[k])can_[d]=1;
}
const knows=id=>!everySign&&!!can_[DEED_OF[id]||id];
const learnt=()=>{if(can_[beckoned])beckon('');if(hintKey==='first'||hintKey==='foe')hintOver();syncKeyText();};
function did(id){if(can_[id])return;can_[id]=1;keepSettings({keys:{...(settingsNow().keys||{}),...can_}});learnt();}
/** (Codex) Another tab learnt a key: it is known here too. */
function learntElsewhere(){const k=settingsNow().keys||{};let more=false;for(const id of DEEDS)if(k[id]&&!can_[id]){can_[id]=1;more=true;}if(more)learnt();}
/** A line of help is a strip of pictures; its words are there for whoever hears the page. */
const stripHtml=(key,html)=>STRIPS[key]?`<span class="strip" aria-hidden="true">${STRIPS[key](signKeys)}</span>${sr(keyText(html))}`:keyHtml(html);
/** (v5.3) What needs no card: the picture itself says it (the hearts fill, the sign shakes its head, a light flies home).
 *  The words go to whoever hears the page, and to the QA runs. */
let told={title:'',text:'',n:0};
function tell(title,text=''){told={title,text:keyText(text),n:told.n+1};$('said').textContent=(text?`${title}. ${keyText(text)}`:title)+(told.n%2?'\u00a0':'');}   // (said again when it happens again: the QA bot)
/** A short stir of one thing on the glass: 'gain', 'lack'. */
const stirs={};
function stir(id,how){const e=$(id);e.classList.remove('gain','lack');if(id==='shard-hud')shardT=0;void e.offsetWidth;e.classList.add(how);clearTimeout(stirs[id]);stirs[id]=setTimeout(()=>e.classList.remove('gain','lack'),1100);}   // (it ends by the clock: with motion off no animation ends, and the red rim stayed: Gemini)
/** What was asked for is not there: the sign shakes its head, and so does the count of what is lacking. */
let refused=0;
function refuse(title,text,count=''){refused=75;stir('prompt','lack');if(count&&!$(count).hidden)stir(count,'lack');tell(title,text);}
let upJumpWait=false;const UP_JUMP='점프는 {jump} 키예요';
function hint(key,html,seconds){
  if(hinted.has(key)||key==='upJump'&&knows('jump'))return;
  if(hintKey&&hintTime>0&&hintSeen<HINT_READ)unread.add(hintKey);
  hinted.add(key);hintKey=key;hintTime=seconds;hintSeen=0;hintRaw=html;$('hint').innerHTML=stripHtml(key,html);$('hint').classList.add('low');$('hint').hidden=false;
}
/** (v4.5, the user: too much explaining breaks the spell; decision 0035) Nothing is taught unasked. Only one who has come up
 *  against the same thing `n` times in a visit is told one short line, once. */
const walls=new Map();
function wall(key,n,html,seconds=5){const at=currentRoom+key,c=(walls.get(at)||0)+1;walls.set(at,c);if(c===n||c>n&&!hinted.has(key))hint(key,html,seconds);}
/** A message above the play. `weight`: 2 for a memory's title, 1 for most, 0 for a passing note (a fall, a return to
 *  the resting light), which never takes the place of a memory's title (the QA bot: a fall right after one hid it). */
let cardOf='',cardAt=null;                                           // (v5.3) what the card on the glass was raised beside, and where it lies
const noted=new Set();let noteKey='',noteFor=0;                      // (Gemini: said only when it has stood a second, not when another took its place)
/** (a body that is a function draws itself: keys and poses) */
function toastBody(){const b=$('toast-body'),f=typeof toastRaw==='function';b.classList.toggle('strip',f);if(f)b.innerHTML=toastRaw(signKeys);else b.textContent=keyText(toastRaw);b.hidden=!f&&!toastRaw;}
function notify(label,title,text,duration=4.5,weight=1,who=null,rest=false,mark='star'){
  if(weight===0){if(toastTime>0&&toastWeight>1||noted.has(title+text))return;}
  noteKey=weight===0?title+text:'';noteFor=0;   // (v4.0.2: said once a visit; after that the sound, the light and the hearts say it)
  toastWeight=weight;
  $('toast-face').hidden=!who;if(who)paintFace($('toast-face'),who,rest);   // (v5.1: whoever speaks is seen)
  $('toast-label').textContent=label;$('toast-title').textContent=title;toastRaw=text;toastBody();$('toast-mark').innerHTML=icon(mark);
  $('toast').classList.toggle('high',!!toll||!!room&&!!room.windchimes&&trialView);$('toast').hidden=false;toastTime=duration;cardOf=near?near.kind+near.x:'';cardAt=null;   // (in the fight: up between the hearts and the count, off what is coming down)
}
/** (v4.1, the user: one motion for every attack was dull) Which cut this one is: pressed on within CHAIN of the last, down,
 *  up, then a thrust; a thrust straight out of a dash; in the air all the way round, then up. The rule of a cut is the
 *  same for all of them (time, reach, force), so nothing that was measured for the fights changes. */
const CHAIN=.6,CUT_SOUND={down:'swing',rise:'swing-rise',thrust:'swing-thrust',air:'swing-air'};
let cutStep=0,cutAge=9,cutAir=false,dashAge=9,lastCut='';           // (ages in played seconds: the record's clock stands still in the duel: Codex)
/** The light goes with the blade as it is drawn: turning about, the body takes three ticks longer than the keys (Codex). */
/** What a cut meets, px from the middle of the body: 39 ahead, 9 behind, 26 up and down (v5.2: the rooms have grown to the keeper, and the reach over them is again what it was). */
const inCut=(dx,dy)=>Math.abs(dx)<39&&dy>-26&&dy<26&&dx*bladeFace()>-9;
/** (v6.5, docs/decisions/0066) A stroke keeps the way it began: the keys may already lead the feet back, as one who strikes and steps away does. */
let cutFace=1;const bladeFace=()=>attack>0?cutFace:hero.facing;
function followCut(){followFx(explorer.x,explorer.y,faceNow()<0);}
/** (v6.5) A key pressed a little too early is not lost: so many ticks, the one of the press among them, it waits for the end of
 *  what is under way (the last of a stroke, the last of a dash). While a blow holds the world still it does not grow old
 *  (`input.still`). Short, or the first bud of the glasshouse opens by itself: the balance bot. Where the weight of the blade is
 *  the fight (`foe()`), nothing waits. What was pressed in a scene, a menu or another room is not heard here. */
const EARLY={attack:5,dash:4,jump:3},early={stomp:false,dash:false,jump:false};let heardAt=-9,heardFor=0;
const asked=(input,a)=>input.buffered(a,(foe()?1:Math.min(EARLY[a],heardFor))/60);
function listen(input,still=false){
  const on=input.frame===heardAt+1;heardFor=on?heardFor+(still?0:1):1;heardAt=input.frame;
  if(!on)for(const a in EARLY)if(!input.pressed(a))input.consume(a);  // (words closed with the leap key, a leaf closed with B: the keeper hopped or dashed after them. The design bot, Codex)
  if(input.pressed('attack'))early.stomp=input.down('down')&&!hero.grounded&&!hero.swimming&&!foe()&&!arrive?.rise&&can(save,'stomp');   // (what was asked for is what is done: a stomp asked for too late is no cut on the ground)
  if(input.pressed('dash'))early.dash=!dashUsed||hero.grounded;      // (one already spent in the air is not kept for the next gift of wind)
  if(input.pressed('jump'))early.jump=!hero.grounded&&(still||dash>0);
  if(still&&input.pressed('jump')&&input.down('down'))input.consume('jump');   // (down through a ledge is one deed: kept by halves it would be a leap. The balance bot)
  if(still)input.still();
}
// ---- (v6.5) a blow that lands. How long it holds the world tells what it did: turned off a shell, bitten, the last one. One stroke
// through two of them holds it once, as long as the heavier asks. What is struck shakes where it stood, is thrown back after it (the
// rules move it at once), and one that has had its last is still there until the stillness is over.
const HOLD={shell:2,hit:3,last:5},SHOVE=[1,.6,.3],blows=[];
let push=null,holdOf=-1,heldFor=0,metAt=-1;
function halt(n){if(holdOf!==attackSerial){holdOf=attackSerial;heldFor=0;}const more=Math.max(0,n-heldFor);hitstop=Math.max(hitstop,Math.min(n,hitstop+more));heldFor+=more;}
/** weight: 'shell', 'hit' or 'last'; was: where it stood and what it did as it was struck {x,y,state}; gone: what is seen of it once it is over. */
function landed(e,weight,was,y,gone=null,how=lastCut){
  const d=cutFace,dive=how==='stomp';if(how==='thrust')y-=5;if(dive)hitstop=Math.max(hitstop,HOLD[weight]);else{metAt=attackSerial;halt(HOLD[weight]);hastenFx(bite());}e.flash=0;
  const at=blows.findIndex(b=>b.e===e);if(at>=0)blows.splice(at,1);
  blows.push({e,...was,t:0,still:true,shift:e.x-was.x,gone});
  spawnFx('mark',was.x-(dive?0:d*(weight==='shell'?9:6)),y,d<0,{aim:AIM[how]??0,weight,floor:e.fly||e.gloom||e.kind==='hang'?400:(e.y-y)*S-1});
  push=dive?{x:0,y:2,t:0}:{x:d*(weight==='last'?3:weight==='hit'?2:1),y:weight==='shell'?0:how==='down'?1:how==='rise'?-1:0,t:0};
}
/** What each of them is made of, for the moment it comes apart. */
const hexes=(...r)=>r.map(c=>'#'+c.toString(16).padStart(6,'0')),MOSSY=hexes(MOSS[3],MOSS[5],MOSS[7],MOSS[8],BRONZE[3],BRONZE[5]),PALE=hexes(HAZE[7],FROST[3],IVORY[2],IVORY[3],MOSS[6]);
const SKIN={shell:hexes(VERDIGRIS[2],VERDIGRIS[4],BRONZE[4],BRONZE[6],MOSS[5]),mole:hexes(TIMBER[4],TIMBER[6],TIMBER[8],MOSS[5]),dart:hexes(FROST[3],FROST[4],FROST[6],HAZE[8]),hang:hexes(BRONZE[3],BRONZE[5],BRONZE[7],TIMBER[6])};
function undone(e,was){const feet=e.fly||e.kind==='hang'?was.y+8:was.y;spawnFx('scatter',was.x,feet,cutFace<0,{skin:SKIN[e.kind]||(e.fly?PALE:MOSSY),high:e.fly||e.kind==='hang'?1:0});}
function thaw(){
  for(let i=blows.length-1;i>=0;i--){const b=blows[i];
    if(b.still){b.still=false;b.t=0;if(b.gone){b.gone();b.gone=null;}}else b.t++;
    if(b.t>4||b.e.hp<=0||b.e.state==='gone')blows.splice(i,1);}
}
/** One of them as it is seen: white for the first three ticks, and carried back over four. */
function seen(r,e,t,draw){
  const b=blows.find(q=>q.e===e);if(!b){draw(r,e,t);return;}
  const {x,y,hp,state,flash}=e;
  if(b.still){e.x=b.x+(noShake?0:b.t&1?.75:-.75);e.y=b.y;e.state=b.state;if(hp<=0)e.hp=1;e.flash=b.t<3?1:0;}
  else e.x=x-b.shift*Math.pow(1-Math.min(1,(b.t+1)/5),2);
  try{draw(r,e,t);}finally{e.x=x;e.y=y;e.hp=hp;e.state=state;e.flash=flash;}
}
/** The world stands still under a blow: only what tells of the blow goes on. */
function holdTick(dt){for(const b of blows)b.t++;updateFx(dt,true);heldStill();shake();}
/** What the picture does under it: pushed the way of the blow and back within three ticks, whole px. */
function shake(){
  const q=push&&push.t<SHOVE.length?SHOVE[push.t++]:0;if(!q)push=null;
  cam.shakeX=noShake?0:Math.round(Math.sin(ticks*5)*trauma)+(q?Math.round(push.x*q)*.75:0);cam.shakeY=noShake?0:Math.round(Math.cos(ticks*4)*trauma*.5)+(q?Math.round(push.y*q)*.75:0);
}
/** (v6.5) The point of the blade on stone: heard and seen a little, once a stroke, and only if it met nothing else. It holds nothing. */
function tapStone(){
  if(metAt===attackSerial||attack>.17||attack<.1||foe()||toll)return;metAt=attackSerial;
  const d=cutFace,mid=hero.body.x+5,y=hero.body.y+(lastCut==='rise'?3:lastCut==='down'?10:6);let at=0;
  for(let k=8;k<=30&&!at;k+=2){const x=mid+d*k,side=x<WALL?'left':x>room.width-WALL?'right':'',way=side&&room.doors.find(q=>q.side===side);
    if(world.collideRect(x-1,y-1,2,2)||side&&!(way&&canEnter(way,save)&&!(way.over!==undefined&&hero.body.y+18<=way.over)))at=x;}
  if(at){audio.play('blade-stone');spawnFx('mark',at-d,y,d<0,{aim:AIM[lastCut]??0,weight:'wall',floor:hero.grounded?(hero.body.y+18-y)*S-1:400});}
}
/** What the boots stir here; over water and in the air there is nothing to stir. */
function dust(kind,dir=hero.facing,x=hero.body.x+5,y=hero.body.y+18){if(!hero.body.inWater)stirDust(kind,x,y,dir,regionOf(room));}
function resetCuts(){heardAt=-9;blows.length=0;puffs.length=0;push=null;dropCutFx();cutStep=0;cutAge=9;dashAge=9;setCut('down');}
function nextCut(){
  const on=cutAge<CHAIN&&cutAir===!hero.grounded;cutAge=0;cutAir=!hero.grounded;
  // while he is in the room there is one motion: what changes on the blade there is its weight, and nothing else (the design bot)
  if(foe()){cutStep=0;return 'down';}
  if(cutAir){cutStep=on?(cutStep+1)%2:0;return cutStep?'rise':'air';}
  if(dashAge<.18){cutStep=2;return 'thrust';}
  cutStep=on?(cutStep+1)%3:0;return ['down','rise','thrust'][cutStep];
}
function burst(x,y,color=COLORS.gold,n=14){
  const random=rng(ticks*17+n);
  for(let i=0;i<n;i++){const a=random()*Math.PI*2,v=18+random()*65;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:.45+random()*.5,max:1,color,size:i%3?2:3});}
}
function syncHud(){
  const most=duel&&!duel.done?5:heartsOf(save),heartsNow=health+100*most;if(lastHearts!==heartsNow){$('hearts').replaceChildren(...Array.from({length:most},(_,i)=>{const h=document.createElement('span'),full=i<health;h.className='heart'+(full?'':' empty')+(full&&lastHealth>=0&&i>=lastHealth?' back':!full&&i<lastHealth?' gone':'');h.style.setProperty('--n',Math.max(0,i-Math.max(0,lastHealth)));h.innerHTML=icon(full?'life':'spent');return h;}));lastHealth=health;$('hearts').setAttribute('aria-label',`체력 ${health} / ${most}`);lastHearts=heartsNow;}
  // in the long night the count is what the keeper still carries: a lantern costs a shard
  const held=(asleep?shardsHeld(save):save.gems.length)+flying.filter(f=>f.counted&&f.t<0).length;
  if(lastGemCount!==held){shardT=0;if(lastGemCount>=0&&held>lastGemCount)stir('shard-hud','gain');$('shard-count').textContent=String(held).padStart(2,'0');lastGemCount=held;}
  // (v5.3, the design bot) in the morning the map has something new to show, and the button wears the ring of the chronicle's until it is opened
  $('map-button').classList.toggle('fresh',far&&!mapLooked&&!save.lit.length&&!homeward(save)&&dawnWays(chart).length>0);
  if(far){if(lastLampCount!==save.lit.length){if(lastLampCount>=0)stir('lamp-hud','gain');$('lamp-pics').innerHTML=FAR_COURTS.map(g=>icon('beacon',{empty:!save.lit.includes(g)})).join('');$('lamp-count').textContent=`${save.lit.length}/${FAR_COURTS.length}`;lastLampCount=save.lit.length;}}
  else if(night&&lastLampCount!==save.lamps.length){if(lastLampCount>=0)stir('lamp-hud','gain');else $('lamp-pics').innerHTML=icon('lamp');$('lamp-count').textContent=`${String(Math.min(save.lamps.length,LAMP_TOTAL)).padStart(2,'0')}/${LAMP_TOTAL}`;lastLampCount=save.lamps.length;}
  // (v5.3) the two seals are shown when the beacon that waits for them has been seen, or when one is held; never before (the design bot, Gemini)
  const seals=!night&&(buds||save.seals.length)?save.seals.join()+'.':'';if(seals!==lastSeals){$('seal-hud').hidden=!seals;if(seals){$('seal-hud').innerHTML=goalPics({hour:'day',seals:save.seals})+sr(`인장 ${save.seals.length} / 2`);if(lastSeals)stir('seal-hud','gain');$('seal-hud').classList.toggle('whole',save.seals.length===2);}lastSeals=seals;}
  const goal=objective(save,story.named);const said=$('objective').textContent;if(said!==goal)$('objective').textContent=goal;
}
// (v4.5) What is asked is no longer written over the play: the pause panel has it, and the world. What stays is the count
// of a visit that stands still, for the records: 90 s without a new light, shard or relic, once for each thing asked.
const WHERE_LOST=90,goalWords=()=>$('objective').textContent.replace(/\d+/g,'');
function syncWhere(dt){
  const found=save.gems.length+save.lamps.length+save.abilities.length+(save.seals?.length||0)+(save.lit?.length||0);
  if(found!==whereFound){whereFound=found;whereIdle=0;}
  else if((whereIdle+=dt)>=WHERE_LOST&&whereIdle-dt<WHERE_LOST&&!whereAsked.has(goalWords())){whereAsked.add(goalWords());rlog.mark('lost',time,currentRoom);}
}
/** (v5.0) A way that only the morning opened, seen for the first time: its roots still lie there, and draw back from the
 *  keeper who comes near. It is only the picture: the way is free from the first moment. */
const drawnBack=new Set(),lingers=d=>!!d.dawn&&far&&!save.visited.includes(d.to)&&!drawnBack.has(d.to),free=d=>canEnter(d,save)&&!lingers(d);
/** The room's name goes at once, not in its fade. */
/** The name over the picture: the place's, or (v5.5) of the one who is met. */
function titleOf(name=nameOf(currentRoom,room.name),english=room.english,epithet=EPITHETS[currentRoom]){$('area-name').textContent=name;$('area-epithet').textContent=epithet;}
function showName(...who){titleOf(...who);$('scene-heading').classList.remove('subtle');headingTime=5;}
function hideHeading(){const h=$('scene-heading');h.style.transition='none';h.classList.add('subtle');void h.offsetWidth;h.style.transition='';headingTime=0;}
/** (v5.10) The nest's shard is there once its seal is won: in the trial one could fly past the fifth chime and take it. */
const gemHeld=()=>!!room.encore&&!save.seals.includes(room.seal.id);
function syncGems(){const here=gemsIn(save,currentRoom);gemIds=here.map(g=>g.id);gemAt=here.map(g=>g.at);gemTaken=gemIds.map(id=>save.gems.includes(id));}
/** What of the story is in this room now: the memories that can be found (that depends on the journey, on the light
 *  carried and on whether the room is awake), what its echo says, and which stars of the crest burn. */
function syncStory(){
  const awakeNow=night&&darkTarget<=0;
  roomMemories=memoriesHere(currentRoom,{night:asleep,far,awake:awakeNow,held:asleep?shardsHeld(save):0},story);
  if(far)for(const m of FAR_MEMORIES)if(m.room===currentRoom&&!story.farMem.includes(m.id))roomMemories.push(m);
  const e=echoOf(currentRoom,{night,flow:!!save.works?.includes('flow'),quiet:!night&&!trembling(save),awake:awakeNow,truth:story.truth,open:story.choice==='open'});
  if(!e)echo=null;                                                   // (a way under the garden has no echo)
  else if(!echo||echo.lines!==e.lines){echo=e;echoTalk=0;}
  for(let k=0;k<STAR_ROOMS.length;k++)starLit[k]=far||asleep&&(save.ended||awake(save,STAR_ROOMS[k]));   // (the far road leaves from a home that is awake)
  echoRest=story.rested.includes(currentRoom);echoCall=!!echoWord(currentRoom,story)||!!(e&&(dissentOf(e.who,story)||!story.met.includes(e.who)));   // (a keeper who would have answered otherwise has that to say)
  crestLit=story.memories.includes(currentRoom+':a')&&story.memories.includes(currentRoom+':b')&&story.memories.includes(currentRoom+':c');
  // what lingers: the figures of every memory found here, until the room's echo is at rest (the design bot); under
  // the rose window they give way to those who came, once the last story is told
  shades=echoRest||(story.truth&&currentRoom==='atrium')?[]:MEMORIES.filter(m=>m.room===currentRoom&&story.memories.includes(m.id)).map(m=>({m,def:VISIONS[m.id],spot:replaySpot(m)}));
}
/** A memory is taken: only its title rises here; the chronicle keeps the rest (the design bot). */
function remember(m){
  if(m.far){                                                         // another keeper's day: it has no vision of this garden's past
    story.farMem.push(m.id);keepStory();syncStory();audio.play('memory');hitstop=Math.max(hitstop,5);memFlash={x:m.x,y:m.y,life:.45};
    notify('A MEMORY OF ANOTHER GARDEN',m.title,m.text,7,2);return;
  }
  story.memories.push(m.id);keepStory();syncStory();
  const n=story.memories.length;
  audio.play('memory');hitstop=Math.max(hitstop,5);memFlash={x:m.x,y:m.y,life:.45};startVision(m);
  rings.push({x:m.x,y:m.y,r0:4,r1:44,life:.55,max:.55,w:1,a:.8,c:0xa5d7bd},{x:m.x,y:m.y,r0:4,r1:30,life:.75,max:.75,w:1,a:.5,c:0xe6fff0});
  for(let i=0;i<10;i++){const a=i*.628+.3;particles.push({x:m.x,y:m.y,vx:Math.cos(a)*44,vy:Math.sin(a)*44,life:.5,max:1,color:0xe6fff0,size:2,g:0});}
  if(n===MEMORY_TOTAL)notify('THE LAST PAGE GLOWS','마지막 장이 빛난다',story.truth?'기억이 모두 모였습니다. 고요한 등대의 봉화에서 그의 이름을 불러 줄 수 있어요.':'기억이 모두 모였습니다. 장미창 아래에서 그를 만나면, 그의 이름을 불러 줄 수 있어요.',7,2);
  else notify(`A MEMORY RETURNS · ${String(n).padStart(2,'0')} / ${MEMORY_TOTAL}`,m.title,`${ERA_NAME[m.era]}의 기억 · ${storyUnsaved?'저장할 수 없어 이 창에서만 기억합니다':'기록서에 적혔습니다'}`,4.2,2);
  $('journal-button').classList.add('fresh');refreshChron();
}
/**
 * A vision (v2.9). For three seconds the room shows what a memory holds: the figures of that time stand where they
 * stood, the room's light turns to that time's (never in a room that is still dark), and for a memory of long ago the
 * room's own waking is seen. Control is never taken (the design bot). In the long night its light pushes the gloom
 * 120 px from the keeper and holds it still while it lasts, as a kindled lantern does; seeing it again (`again`)
 * leaves the gloom alone, so that the place is not a shelter to be used over and over.
 */
function startVision(m,again=false){
  if(vision)endVision();
  const def=VISIONS[m.id],lit=!night||darkTarget<=0;
  vision={m,def,t:0,again,step:-1,from:lit?structuredClone(env):null,to:null,event:!!def.event,ember:m.era==='night'&&!lit,own:def.cast.some(c=>c[0]===echo.who)};
  if(lit)vision.to=visionEnvironment(vision.from,m.era);
  else rings.push({x:m.x,y:m.y,r0:8,r1:76,life:.7,max:.7,w:1,a:.6,c:0xa5d7bd});     // in the dark only a ring of mist opens
  if(vision.event&&room.theme==='belfry')living.ring();
  audio.play('vision-'+m.era);
  if(night&&!again){
    const hx=hero.body.x+5,hy=hero.body.y+9;
    for(const e of enemies)if(e.gloom&&e.state!=='gone'&&e.state!=='away'){
      const dx=e.x-hx,dy=e.y-hy,d=Math.hypot(dx,dy)||1;
      if(d<120){e.x=hx+dx/d*120;e.y=hy+dy/d*120;}
      keepOut(e);
      // (a moth under the keeper is pushed into the floor's bound and comes back: it is set to the side with more room)
      if(Math.hypot(e.x-hx,e.y-hy)<110){e.x=hx<room.width/2?hx+124:hx-124;e.y=Math.max(40,hy-36);keepOut(e);}
      e.state='stun';e.timer=VISION_SECONDS;e.flash=.12;
    }
  }
}
/** The night eases a room's darkness on its own, every tick (easeDark): a vision's two lights follow what the room's
 *  darkness is now, so that blending them never sets it back (a room that woke a moment ago is still growing light). */
function holdDark(v){
  if(!night)return;
  v.from.dark=v.to.dark=env.dark;v.from.darkFar=v.to.darkFar=env.darkFar;
  for(let i=0;i<3;i++)v.from.actorLight[i]=v.to.actorLight[i]=env.actorLight[i];
}
/** The room's light goes back to what it was. The first vision of a visit to the page says what stays behind. */
function endVision(){
  if(vision.to){holdDark(vision);blendEnv(env,vision.from,vision.to,0);}
  vision=null;
}
function runVision(dt){
  const v=vision;v.t+=dt;
  if(Math.abs(hero.body.x+5-v.m.x)>200&&v.t<VISION_SECONDS-.4)v.t=VISION_SECONDS-.4;   // the keeper has gone on: it is withdrawn in .4 s
  if(v.to){
    // the light comes in three held steps and goes in four: each step re-lights the far planes once
    const k=v.t<VISION_IN?Math.ceil(v.t/VISION_IN*3)/3:v.t>VISION_SECONDS-VISION_OUT?Math.max(0,(Math.ceil((VISION_SECONDS-v.t)/VISION_OUT*4)-1)/4):1,step=Math.round(k*12);
    if(step!==v.step){v.step=step;holdDark(v);blendEnv(env,v.from,v.to,k);}
  }
  if(v.t>=VISION_SECONDS)endVision();
}
/** How much of a lingering figure the dark lets through: like an echo, it is seen only inside a light. */
function shadeVis(x,y){
  if(!night||darkTarget<=0)return 1;
  let vis=Math.max(0,Math.min(1,(sight+6-Math.hypot(hero.body.x+5-x,hero.body.y+9-y))/24));
  for(let i=0;i<lampLit.length;i++)if(lampLit[i])vis=Math.max(vis,Math.min(1,(LAMP_SAFE-Math.hypot(room.lamps[i][0]-x,room.lamps[i][1]-y))/24));
  return vis;
}
/** (v5.1) The face of one who speaks, painted px by px (people.js) and shown at whole multiples of its size. */
function paintFace(c,who,rest=false){
  c.width=c.height=FACE_SIZE;const g=c.getContext('2d');c.classList.toggle('rest',rest);c.dataset.who=who;
  faceOf(who,rest).forEach((row,y)=>row.forEach((v,x)=>{if(v>=0){g.fillStyle='#'+v.toString(16).padStart(6,'0');g.fillRect(x,y,1,1);}}));
}
function portrait(who,gold){const box=document.createElement('div'),c=document.createElement('canvas');box.className='portrait'+(gold?' gold':'');c.className='face';paintFace(c,who,gold);box.append(c);return box;}
/**
 * The question (v3.4). It is asked under the rose window when the duel is won, or once more from the beacon. The keeper
 * stands where the duel left it and only watches, except once: in answering it raises its blade (J), as it kindled
 * every lantern, and the far lights answer. No clock runs here (simulate is never called). kind: 'ask' (the duel was
 * won this night: the night ends with the answer, and an answer given on an earlier night is given again), 'replay'
 * (from the beacon once the night is over: nothing changes, except that his name can still be called, Q7).
 */
function tellTruth(kind='ask'){
  if(vision)endVision();
  const named=canName(story);
  truth={kind,given:story.truth,named,said:0,askAt:named?4.4:1.8,t:0,total:0,bloom:story.truth?4:0,lit:0,glow:0,asking:false,mark:null,shown:null,choice:null,granted:false,ended:false,more:false,opened:-1,bell:false,called:-1,lights:0,lightsOn:false,ending:-1,keepers:0,folk:0,moths:0,
    base:!night||darkTarget<=0?structuredClone(env):null,from:null,to:null,lt:0,ld:1,ls:1,lstep:-1};
  app.input.script.releaseAll();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';$('toast').hidden=true;toastTime=0;hintOver();
  $('scene-heading').classList.add('subtle');$('hud').hidden=true;hero.vx=0;attack=0;dash=0;audio.hush(true);
  for(const e of enemies)if(e.gloom&&e.state!=='gone'&&e.state!=='away'){e.state='stun';e.timer=3;}   // (a room still dark: its gloom waits)
  truthLight(3,.9,3);lockView(260,740,{y0:6,y1:276,blend:1.5});$('words').classList.add('high');   // up to the rose window, 44 px
  // (Codex) the page went away after the third layer and before its words: they are told first, then he asks
  if(kind==='ask'&&night&&!far&&save.duelWon&&!(save.duelSeen&8)){const L=DUEL.layers[2];truth.pre=[['ian',L.accuse],[L.who,L.reply]];truth.t=-3.4*truth.pre.length;truth.preAt=truth.t+.3;}
}
/** One line of the last story under the picture. */
function caption(line){
  const el=$('words-line');el.replaceChildren();
  line.split('*').forEach((part,k)=>{if(!part)return;if(k%2){const em=document.createElement('em');em.textContent=part;el.append(em);}else el.append(part);});
  el.className='';void el.offsetWidth;el.className='in';
  $('words').classList.add('caption');$('words').hidden=false;
}
/** The room's light goes to one of the scene's lights (0: back to its own) in held steps. Never in a room still dark. */
function truthLight(stage,seconds,steps){
  const T=truth;if(!T.base)return;
  T.from=structuredClone(env);T.to=stage?truthEnvironment(T.base,stage):T.base;T.lt=0;T.ld=seconds;T.ls=steps;T.lstep=-1;
}
function runTruth(dt,input){
  const T=truth;T.t+=dt;T.total+=dt;ticks++;
  hero.facing=ianX>hero.body.x+5?1:-1;                              // (Gemini) the keeper and he face each other across the beacon
  IDLE.update();world.update(dt);hero.update(dt,IDLE);
  attack=Math.max(0,attack-dt);
  if(T.swing){T.swing=false;spawnFx('rise',hero.body.x+5,hero.body.y+18,hero.facing<0);}   // (in the tick the arm begins, whichever way the answer was given: Codex)
  explorer.update(dt,hero.anim);poseExplorer(attack,false,time+T.total,dt,false);followCut();living.update(dt,hero.body,hero.vx,0,PICTURE);
  for(let i=0;i<lampAge.length;i++)lampAge[i]+=dt;
  if(wakeAge>=0)wakeAge+=dt;
  if(T.to){
    T.lt+=dt;
    const k=Math.min(1,Math.ceil(T.lt/T.ld*T.ls)/T.ls),step=Math.round(k*T.ls);
    if(step!==T.lstep){T.lstep=step;holdDark(T);blendEnv(env,T.from,T.to,k);}
    if(k>=1)T.to=null;
  }
  {
    const press=T.t>1&&(input.pressed('interact')||input.pressed('jump'));
    if(T.pre){
      if(T.pre.length&&T.t>=T.preAt){const [who,text]=T.pre.shift();caption((WHO[who]?WHO[who]()+' · ':'')+text);if(who==='sky')frost=1.6;T.preAt+=3.4;}
      if(T.t>=0){save.duelSeen|=8;persist();T.pre=null;}
    }
    {
      if(T.called<0&&T.opened<0){
        // his question, after his name if the keeper can call it (all twenty-one memories: Q7)
        if(T.said<1&&T.t>=.3){T.said=1;if(T.named){caption(DUEL.callName);audio.play('duel-call-name');}else{caption(DUEL.question);audio.play('duel-question');}}
        if(T.named&&T.said<2&&T.t>=3){T.said=2;caption(DUEL.questionNamed);audio.play('duel-question');}
        if(!T.given&&!T.asking&&press&&T.t<T.askAt)T.t=T.askAt;           // (E winds the words on to the question)
        // The keeper's to answer (v3.1): leave the window shut and answer with the small fire, or open it again. No clock
        // runs here, ← and → only point at one, and it takes a press of J (or E) on the one pointed at, or a second
        // click on it, to answer. A telling seen before plays what was answered then.
        if(T.given){if(T.t>T.askAt+.6)chooseTruth(story.choice||'answer');}   // answered on an earlier night: the same answer
        else{
          if(T.t>T.askAt&&!T.asking){T.asking=true;askTruth();}
          if(T.asking){
            if(input.pressed('left'))pointTruth('answer');else if(input.pressed('right'))pointTruth('open');
            else if(T.mark&&input.pressed('attack')){chooseTruth(T.mark);return;}   // (J only: E is 'next' everywhere else in the scene, Gemini)
          }
        }
      }else if(T.opened>=0){
        // the window is opened: the morning that was borrowed pours in again, the home bell rings, no new far light answers
        const q=T.t-T.opened;T.glow=Math.min(1,q/1.2);
        if(q>=1.4&&!T.bell){T.bell=true;audio.play('bell');}
        if(!T.more&&q>=3.2&&story.named){T.more=true;caption(NAMED_MORE.open);}
        if(T.ending<0&&q>=4.4){T.ending=T.t;lockView(260,740,{y0:50,y1:320,blend:1.2});}
        if(q>=(story.named?7:6)||(press&&q>1.5)){finishTruth();return;}
      }else if(!T.lightsOn){
        if(T.t-T.called>=.9){T.lightsOn=true;T.lights=T.t;audio.play('truth-lights');caption((story.named?NAMED_END:TRUTH_END).answer);}
      }else{
        // the far lights answer by the notes' own times; then the stars and the window's rim glow, and the light goes home
        let q=T.t-T.lights;
        if(press&&q<2.96){T.lights=T.t-2.96;q=2.96;}                  // (wound on: every light at once)
        else if(q>=(story.named?7:5.8)||press){finishTruth();return;}
        if(!T.more&&q>=3.4&&story.named){T.more=true;caption(NAMED_MORE.answer);}
        let n=0;for(let i=0;i<12;i++){SINCE[i]=q-LIGHT_TIMES[i];if(SINCE[i]>=0)n=i+1;}
        T.lit=n;T.glow=q<2.96?0:q<4.56?1:Math.max(0,1-(q-4.56)/1.2);
        if(T.ending<0&&q>=4.56){T.ending=T.t;truthLight(0,1.2,4);lockView(260,740,{y0:50,y1:320,blend:1.2});}   // and the view comes down as the light goes home
      }
    }
  }
  cam.update(dt,hero.body);cam.shakeX=0;cam.shakeY=0;
}
/** The question at the end of the last story: two answers side by side, of the same size, each with what it gives and
 *  what it takes (the design bot: no answer may look like the right one). */
function askTruth(){
  const opt=k=>`<button type="button" data-pick="${k}"><b>${k==='answer'?'←':'→'} ${CHOICE[k].label}</b><small>${CHOICE[k].cost}</small></button>`;
  $('prompt').innerHTML=`${opt('answer')}${opt('open')}<span id="choice-keys">${choiceKeys()}</span>`;
  $('prompt').classList.remove('behind','lack');$('prompt').classList.add('high','choice');$('prompt').hidden=false;truthPick=null;$('words').classList.add('asking');
}
/** Is this the room under a window that was opened: the home atrium, awake. */
function openHere(){return story.choice==='open'&&!!room&&room.theme==='atrium'&&night&&darkTarget<=0;}
function pointTruth(k){
  const T=truth;T.mark=k;
  for(const b of $('prompt').querySelectorAll('[data-pick]'))b.classList.toggle('picked',b.dataset.pick===k);
  $('prompt').classList.add('has-pick');
}
/** The answer is given. It is kept at once (a reload after this keeps it); it cannot be given again. If another window
 *  answered first (Codex), that answer is the chronicle's and it is the one this window plays. */
function chooseTruth(pick){
  const T=truth;
  if(T.kind==='ask'&&!mayEnd()){T.stale=true;T.asking=false;truthPick=null;finishTruth();return;}   // (the QA bot: another window went further during the duel; this one ends nothing)
  if(!T.given){story=joinStory(readStory(),story);if(story.truth&&story.choice&&story.choice!==pick){pick=story.choice;T.elsewhere=true;}}
  T.choice=pick;T.asking=false;truthPick=null;T.bloom=4;
  if(T.kind==='ask'&&!T.given)rlog.mark('answer',time,pick);
  $('prompt').hidden=true;$('prompt').classList.remove('high','choice','has-pick');$('prompt').innerHTML='';lastPrompt='';$('words').classList.remove('asking');
  if(T.kind==='ask'){endNight();T.ended=true;}                       // first: the chronicle keeps an answer only beside an ended night (sanitizeStory)
  if(!T.given&&!story.truth){story.truth=true;story.choice=pick;T.granted=true;}
  else if(T.elsewhere)notify('ANSWERED ELSEWHERE','다른 창에서 이미 답했습니다','기록서에 남은 답을 따라갑니다.',4,1);
  if(T.named&&story.truth)story.named=true;                          // his name is kept with the answer (sanitizeStory: all 21 memories)
  keepStory();
  if(pick==='answer'){T.called=T.t;setCut('rise');attack=.25;attackSerial++;audio.play('swing');T.swing=true;}
  else{T.opened=T.t;T.lit=3;audio.play('wake');truthLight(4,1.6,6);caption((story.named?NAMED_END:TRUTH_END).open);}
}
/** ESC at the question. His words wind on to the question and no further: leaving is not an answer (the design bot).
 *  At the question, once answered, or in a replay it ends the scene; an answer given on an earlier night is given. */
function truthEscape(){
  const T=truth;
  if(T.given&&!T.choice&&T.kind==='ask')chooseTruth(story.choice||'answer');
  if(T.kind==='replay'||T.asking||T.choice){finishTruth();return;}
  T.t=Math.max(T.t,T.askAt);
}
/** The long night ends with the answer: it is saved as ended, the chronicle holds it, the record is written (once). */
function endNight(){
  if(save.ended)return;
  const held=readRecords()[recordSlot()];
  save.ended=true;persist();syncHud();lastRec=save.tallied?{best:Number(held&&held.best)||Math.max(1,Math.round(time)),beaten:false,first:false}:recordRun();syncGentle();
  story.ended.night=true;keepStory();refreshChron();rlog.mark('end',time);
}
/** The end of the last story, however it was reached: the room's light and the camera are the room's again, and (the
 *  first time) the chronicle holds it: the flower stays open, those who came stay, all twelve far lights burn. */
function finishTruth(quiet=false){
  const T=truth;truth=null;
  if(T.base){T.from=T.to=T.base;holdDark(T);blendEnv(env,T.base,T.base,1);}
  IDLE.release('left');IDLE.release('right');hero.vx=0;cam.shakeX=0;cam.shakeY=0;freeView({blend:.7});attack=0;
  $('words').hidden=true;$('words').classList.remove('caption','high');$('words-line').className='';$('prompt').hidden=true;$('prompt').classList.remove('high','choice','has-pick');$('prompt').innerHTML='';lastPrompt='';truthPick=null;$('words').classList.remove('asking');
  $('hud').hidden=false;audio.hush(false);
  if(T.kind==='replay'){if(T.named&&story.named){syncStory();refreshChron();notify('A NAME REMEMBERED',IAN.named,NAMED_MORE[story.choice||'answer'],7,2,'ian');}return;}
  // the room keeps the morning that was let in (the same rule as entering the room)
  if(T.choice==='open'&&T.base&&openHere()){env=truthEnvironment(T.base,4);app.renderer.setEnvironment(env);}
  if(!T.choice){
    // left before the answer: the duel stays won, and the beacon asks again (Codex)
    if(!T.stale)notify('THE QUESTION WAITS','아직 답하지 않았습니다','봉화 앞에 서면 그가 다시 묻습니다.',6,1);
    return;
  }
  syncStory();refreshChron();
  if(quiet)return;                                                   // (Codex: on pagehide or a run left, the morning comes on return)
  if(!T.lightsOn&&T.choice==='answer')audio.play('win');
  if(T.ended)dawnComes();
}
/** The figures of mist this room may show, and its bell, are posed while the room is made, not when they are first seen. */
function warmRoom(){
  if(room.bell)warmBell();
  const who=new Set(currentRoom==='atrium'?['sera','mir','orin','taren','elder','worker','hooded','child','far']:[]);if(night)for(const w of ['folk','elder','worker','child'])who.add(w);
  for(const m of MEMORIES)if(m.room===currentRoom)for(const c of VISIONS[m.id].cast){const F=folk(c[0]);if(c[3]==='walk')F.walk;}
  for(const w of who)folk(w);
}
/** How fast a figure of mist walks (px/s), and how far its arm is up `q` seconds in, raised from `from` to `to`. */
const WALK=9,armUp=(q,from,to)=>Math.max(0,Math.min(1,(q-from)/.4,(to-q)/.4));
/** The question's picture (v3.4): the four keepers stand by the beacon, the old neighbours a step behind and fainter
 *  (more of them once the answer is given), he kneels by the beacon, and the light the keeper raises goes to the
 *  window. (It counts what it draws: the QA runs read that the cast is really there.) */
function drawTruth(r,t){
  const T=truth,q=T.t;let kc=0,nc=0;
  if(T.opened>=0)drawOpenWindow(r,t,Math.min(1,(T.t-T.opened)/1.2)*(T.ending>=0?Math.max(.75,1-(T.t-T.ending)/1.6):1));   // (v3.1: it stays open)
  const na=T.choice?(T.choice==='open'?.5:.3):.18,in1=Math.min(1,q/.8);
  for(let i=0;i<HOME.length;i++){const h=HOME[i];drawShade(r,h[0],h[1],h[2],t,na*in1,h[1]>500,0,false,false);nc++;}
  for(let i=0;i<GATHER.length;i++){const g=GATHER[i];drawShade(r,g[0],g[1],FLOOR_Y,t,.62*in1,g[1]>500,0,false,false);kc++;}
  if(T.called>=0&&!T.lightsOn){
    // the light the keeper raises: from the blade to the heart of the rose window in .9 s, a bright head and a tail of
    // gold grains behind it (Gemini: a small ring of dashes read as a spinner)
    const k=Math.min(1,(q-T.called)/.9),e=k*k*(3-2*k),
      x0=hero.body.x+13,y0=hero.body.y-8,x1=500+drift(r.camera.x,.72),y1=137+drift(r.camera.y,.72),x=Math.round(x0+(x1-x0)*e),y=Math.round(y0+(y1-y0)*e);
    r.fx.style(FX_RING);r.fx.rect(x-1,y-1,3,3,0xfffbe8,1);r.fx.rect(x-2,y,5,1,0xffe6ad,.9);r.fx.rect(x,y-2,1,5,0xffe6ad,.9);
    for(let j=1;j<8;j++){const p=Math.max(0,e-j*.035),w=j<3?2:1;r.fx.rect(Math.round(x0+(x1-x0)*p)+(j%2?1:-1),Math.round(y0+(y1-y0)*p)+(j%3-1),w,w,j%2?0xffe6ad:0xfff4c2,.85-j*.09);}
  }
  T.keepers=kc;T.folk=nc;T.moths=0;
}
/** After the last story those who came stay by the beacon (the art bot: the four keepers a third of themselves, more
 *  when the keeper is near, with a point of gold at the chest; two neighbours a quarter, a step behind; two more far
 *  behind). Like everything of mist they are seen only inside a light while the room is dark. Sera stands now, and
 *  still shows the grain of light over her when she has something to say (Codex: standing, she had lost it). */
function drawGathering(r,t){
  const hx=hero.body.x+5,dark=night&&darkTarget>0;
  // (v3.1) where the window was opened the neighbours are here more wholly and nobody of the far gardens came; where it
  // was left shut they stay faint, and two of the far gardens' folk stand with them
  const open=story.choice==='open',na=open?.5:.26;
  if(openHere())drawOpenWindow(r,t,.75);
  if(!dark&&!open)for(let i=0;i<2;i++)drawShade(r,'far',FAR_FOLK[i],258,t,.18,i===1,0,true,false);
  drawShade(r,'elder',HOME[0][1],HOME[0][2],t,na*shadeVis(HOME[0][1],FLOOR_Y-14),false,0,false,false);
  drawShade(r,'worker',HOME[2][1],HOME[2][2],t,na*shadeVis(HOME[2][1],FLOOR_Y-14),hx<HOME[2][1],0,false,false);
  if(open){drawShade(r,'hooded',HOME[1][1],HOME[1][2],t,na*shadeVis(HOME[1][1],FLOOR_Y-14),false,0,false,false);drawShade(r,'child',HOME[3][1],HOME[3][2],t,na*shadeVis(HOME[3][1],FLOOR_Y-14),true,0,false,false);}
  for(let i=0;i<GATHER.length;i++){
    const g=GATHER[i],sera=g[0]==='sera',a=sera?(.34+.21*echoGlow)*echoVis:(Math.abs(hx-g[1])<40?.55:.34)*shadeVis(g[1],FLOOR_Y-14);
    drawShade(r,g[0],g[1],FLOOR_Y,t,a,sera?echoFace<0:hx<g[1],0,false,false);
    if(a>.05){r.fx.style(FX_RING);r.fx.rect(g[1]-1,FLOOR_Y-shadeHeight(g[0])+10,2,2,0xffe6ad,Math.min(1,a*1.8));}
    if(sera&&echoCall&&a>.05)drawDew(r,g[1],FLOOR_Y-shadeHeight('sera')-6,t,echoVis,4);
  }
  const who=Math.floor(t/3.6)%4,p=(t%3.6)/1.2;                         // now and then a mote leaves one of them
  if(p<1&&!dark){r.fx.style(FX_RING);r.fx.rect(GATHER[who][1]+4,FLOOR_Y-shadeHeight(GATHER[who][0])+8-Math.round(p*8),1,1,0xfff4c2,.8*(1-p));}
}
/**
 * Words over the scene, one line at a time (the art bot's timing: .9 s to rise, 2.6 s or longer held, .8 s to go,
 * .4 s of rest). Nothing moves while they show: it is the only time control is taken. A press goes on to the next
 * line, ESC past them all. `then` runs when they are done (at once when words are off, as in the QA runs).
 */
function playWords(lines,then,last=false){
  if(!wordsOn){then&&then();return;}
  words={lines,i:-1,t:0,hold:0,out:false,then,last,name:headingTime>0};
  app.input.script.releaseAll();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';$('toast').hidden=true;toastTime=0;hintOver();
  $('scene-heading').classList.add('subtle');                        // the room's name waits for the words to end
  $('words').hidden=false;nextWord();
}
function nextWord(){
  const w=words,el=$('words-line');w.i++;w.t=0;w.out=false;
  if(w.i>=w.lines.length){
    words=null;$('words').hidden=true;$('words').classList.remove('deep');el.className='';
    if(!endingOpen&&w.name){showName();}
    w.then&&w.then();return;
  }
  const line=w.lines[w.i];el.replaceChildren();
  line.split('*').forEach((part,k)=>{if(!part)return;if(k%2){const em=document.createElement('em');em.textContent=part;el.append(em);}else el.append(part);});
  w.hold=Math.max(2.6,line.length*.1);
  el.className='';void el.offsetWidth;el.className='in';
  $('words').classList.toggle('deep',w.last&&w.i===w.lines.length-1);
}
function runWords(dt,input){
  const w=words;w.t+=dt;
  if(input.pressed('pause')){w.i=w.lines.length;nextWord();return;}
  if(!w.out&&w.t>.9+w.hold){w.out=true;$('words-line').className='out';}
  if((w.t>.3&&(input.pressed('interact')||input.pressed('jump')||input.pressed('attack')))||w.t>.9+w.hold+1.2)nextWord();
}
/**
 * The dawn (v2.1; the sequence is Gemini's, 7.5 s). Fifteen sparks come home to the beacon, what is left of the gloom
 * breaks on its light, then the look rises and the room's light turns to morning in six held steps. The keeper only
 * watches. The night is saved as ended the moment it is called, so leaving mid-way loses nothing.
 */
/** An ending is this window's to call only when its record is the newest one (Codex, v2.11: a window left behind by
 *  another could end the same night again, from its own older count of falls). */
function mayEnd(){
  try{if(storedRev(SAVE_KEY)>save.rev)staleTab=true;}catch{}
  if(staleTab){$('save-state').classList.remove('sr');$('save-state').textContent='다른 탭의 기록이 더 최신입니다';notify('ANOTHER WINDOW','다른 창의 기록이 더 최신입니다','이 창을 새로 고치면 그 기록에서 이어집니다.',5);}
  return !staleTab;
}
/**
 * The duel (v3.4, docs/decisions/0001-0013). At the beacon with all fifteen lanterns lit he comes down from the rose
 * window: the lanterns dim, for once the light does not keep the keeper safe, and three layers of his cloak are opened
 * by three parries (duel.js has the rules). After each layer he accuses and someone answers, in two short lines over
 * the play; the fight waits for them, the keeper does not. Lost (no hearts, or the beacon out), it begins again from
 * the first layer, without words (Q6). Won, the night turns to morning (the dawn of v2.1) and the question is asked.
 * The night's clock stops when the duel first begins: the record is the night, not the duel (Codex).
 */
function startDuel(){
  if(!mayEnd())return;
  if(vision)endVision();
  if(!save.stopped)save.stopped=Math.max(1,Math.round(time));
  time=save.stopped;persist();
  const first=!(save.duelSeen&1);
  if(!first||!unseen('duel')){beginDuel(first);return;}
  if(!flock)flock={t:99,gone:-1};
  startPlay('duel',{words:LINES.nightEpilogue[1],him:{d:createDuel({x:500,y:137}),fade:0},to:[190,13]});
  lockView(260,740,{blend:play.still?0:1});                          // (no higher: the whole window is in it, and the line lay on the keeper)
}
/** Where he begins, and the view of it. */
function beginDuel(first,met=false){
  const d=createDuel({rules:duelRules(),beacon:DUEL_ANCHOR,arena:DUEL_X,top:120,floor:266,x:690,y:150,intro:met?.6:first?1.6:1.2,firstRest:1.4,seed:((ticks*7919)^(save.duelLost*104729))>>>0||1});
  duel={d,t:0,dim:0,step:-1,cap:null,capT:0,capAge:0,queue:[],wonAt:-1,done:false,lastHearts:5};rlog.duelStart(time);
  app.input.reset();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';hintOver();
  hero.vx=0;attack=0;dash=0;health=5;lastHearts=-1;hurt=.6;swingHit=true;swingAt=-9;misses=0;bladeGlint=0;bladeHeavy=false;bladeTug=0;syncHud();
  hideHeading();   // (the room's name does not sit over his words: gone at once, not in its 1.6 s fade: the art bot)
  enemies=[];                                                        // he comes alone: no moth and no flyer of the room (Codex)
  lockView(260,740,{blend:1.2});
  syncMood();if(!met)audio.play('duel-dim');
  living.impact(500,217,380,180);
  for(let i=0;i<room.doors.length;i++){const dd=room.doors[i];if(dd.side==='down')continue;for(let k=0;k<6;k++)particles.push({x:dd.x+(k-3)*2,y:(dd.side==='up'?192:dd.y)-6-k*5,vx:(dd.x<500?1:-1)*(18+k*4),vy:-4,life:1.1,max:1,color:k%2?0x3b6664:0x67563c,size:1,g:-2});}
  if(first)duelSay([['ian',DUEL.start],['tell',DUEL.dim],['ian',DUEL.lunge]],1);
}
const WHO={ian:()=>IAN.veiled.split(' · ')[0],taren:()=>'타렌',sera:()=>'세라'};
/** Words in the duel: a short line over the play with who says it (Codex: playWords holds each line 4.7 s and takes the
 *  controls; here nothing is taken, and E goes on to the next line). 'tell' and 'sky' are told, not spoken. */
function duelSay(list,bit=0){duel.queue.push(...list.map((l,i)=>i===list.length-1?[...l,bit]:l));if(!duel.cap)nextCap();}
function nextCap(){
  const D=duel,el=$('words-line');
  if(D.capBit&&D.capAge>=1){save.duelSeen|=D.capBit;persist();}D.capBit=0;   // (Codex: heard when the last of them was shown, so a reload before it tells them again)
  if(!D.queue.length){D.cap=null;$('words').hidden=true;$('words').classList.remove('caption','duel');el.className='';return;}
  const [who,text,bit]=D.queue.shift();D.cap=who;D.capAge=0;D.capT=Math.max(2.4,[...text].length*.085);D.capBit=bit||0;
  el.replaceChildren();
  if(WHO[who]){const b=document.createElement('b');b.className='who';b.textContent=WHO[who]();el.append(b);}
  text.split('*').forEach((part,k)=>{if(!part)return;if(k%2){const em=document.createElement('em');em.textContent=part;el.append(em);}else el.append(part);});
  el.className='';void el.offsetWidth;el.className='in';
  $('words').classList.add('caption','duel');$('words').classList.toggle('told',!WHO[who]);$('words').hidden=false;
}
function duelTick(dt,input){
  const D=duel,d=D.d;D.t+=dt;
  // the lanterns go down in four held steps .3 s apart (the art bot): their light, their sconces, the resting light
  if(D.dim<4&&D.t>=D.dim*.3){
    D.dim++;const k=1-D.dim/4;lampK=.18+.82*k;restK=.3+.7*k;
    if(sconceSwitch)sconceSwitch.setAll(()=>k);
    if(D.dim===1)for(let i=0;i<room.lamps.length;i++)living.strike(i,i%2?-1:1,true);
    if(D.dim===3)for(let i=0;i<room.lamps.length;i++)if(lampLit[i])living.glass(i,false);   // (the glass goes dark with the light)
  }
  if(D.step!==d.beacon){D.step=d.beacon;darkTarget=BEACON_DARK[d.beacon];}
  if(D.cap){D.capAge+=dt;if(D.capAge>=D.capT||D.capAge>.5&&input.pressed('interact'))nextCap();}
  d.hold=!!D.cap;
  if(D.wonAt>=0){if(!D.cap&&D.t-D.wonAt>.8)winDuel();return;}
  const k={hx:hero.body.x+5,hy:hero.body.y+9,facing:bladeFace(),cut:attack>=.05&&attack<=.2?attackSerial:-1,dodge:dashTick,safe:hurt>0};
  for(const e of stepDuel(d,dt,k)){
    if(e.type==='fold')audio.play(e.move==='m2'?'duel-fold-high':e.move==='m3'?'duel-fold-beacon':e.late?'duel-fold-late':'gloom');
    else if(e.type==='fold2')audio.play('duel-fold-back');
    else if(e.type==='parry'){rlog.duelEvent('parry');swingHit=true;hitstop=Math.max(hitstop,4);trauma=1.4;audio.play('hit');spawnFx('spark',d.x,d.y+10,bladeFace()<0);scraps(d.x,d.y,3);}
    else if(e.type==='nudge'){hitstop=Math.max(hitstop,2);audio.play('clink');}
    else if(e.type==='peel'){
      rlog.duelEvent('peel',e.layer);syncMood();hitstop=Math.max(hitstop,7);trauma=2.2;audio.play('duel-peel-'+e.layer);spawnFx('tear',d.x,d.y+14,bladeFace()<0);scraps(d.x,d.y,8);
      rings.push({x:d.x,y:d.y,r0:10,r1:44,life:.38,max:.38,w:1,a:.75,c:0xa5d7bd});
      app.input.reset();                                             // (Codex: what was held through the gap is let go)
      const bit=1<<e.layer,L=DUEL.layers[e.layer-1];
      if(!(save.duelSeen&bit)){duelSay([['ian',L.accuse],[L.who,L.reply]],bit);if(L.who==='sky')frost=1.6;}
    }
    else if(e.type==='hit'||e.type==='block'){rlog.duelEvent(e.type,e.move);damage(d.x,false,true,1);if(!duel)return;}
    else if(e.type==='beacon'){audio.play('duel-beacon-dim');trauma=1.6;burst(500,217,0xebad6d,14);rings.push({x:500,y:217,r0:10,r1:52,life:.35,max:.35,w:1,a:.8,c:0xebad6d});}
    else if(e.type==='out'){loseDuel('out');return;}
    else if(e.type==='won'){D.wonAt=D.t;save.duelWon=true;persist();rlog.duelEnd(time,'won');}
  }
}
/** His cloak tears: scraps of it fall, swinging, and a bronze thread (the art bot). */
function scraps(x,y,n){
  const C=[0x16323c,0x24484f,0x3b6664,0xa98a4e];
  for(let i=0;i<n;i++)particles.push({x:x-6+(i*5)%13,y:y+2-(i%3)*3,vx:(i%2?1:-1)*(10+i*3),vy:-20-(i%4)*6,life:.9+(i%3)*.25,max:1,color:C[i%4],size:i%3?1:2,g:28,sway:i*.9});
}
/** The duel is lost: no hearts, or the beacon out. Everything begins again from the first layer, with no words; the
 *  fall counts as a fall of the night (the harsh night's mark), and three losses offer the gentler night (Q6, Codex). */
function loseDuel(kind){
  const D=duel;
  save.duelLost=(save.duelLost||0)+1;if(kind==='fall'){save.falls=(save.falls||0)+1;fallen++;}
  rlog.duelEnd(time,kind);if(kind==='fall')rlog.mark('fall',time,currentRoom);rlog.duelStart(time);                    // (v3.5) he goes back under the window: the next attempt begins
  persist();audio.play('duel-reset');
  hero.place(DUEL_HOME[0],DUEL_HOME[1]);hero.facing=1;hero.vx=0;hero.vy=0;
  hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=0;hero.anim.vy=0;hero.anim.grounded=hero.body.onGround;resetExplorer(hero.body.x+5,hero.body.y+18,1);
  resetCuts();health=5;hurt=1.5;attack=0;dash=0;dashCool=0;airJump=false;dashUsed=false;airTicks=0;jumpedOff=false;hitstop=0;trauma=0;swingHit=true;swingAt=-9;misses=0;bladeGlint=0;bladeHeavy=false;bladeTug=0;syncHud();   // (Codex: the whole keeper begins again)
  resetDuel(D.d,1.4);syncMood();D.queue=[];if(D.cap)nextCap();D.step=-1;
  rings.push({x:500,y:217,r0:6,r1:120,life:.7,max:.7,w:1,a:.6,c:0x6e3a28});
  app.input.reset();
  if(save.duelLost>=DUEL_GENTLE_AFTER&&!save.gentle&&!hinted.has('gentleDuel')){hinted.add('gentleDuel');notify('A GENTLER NIGHT','부드러운 밤을 켤 수 있어요','설정에서 켜면 그의 접기가 길어지고 돌진이 느려집니다. 기록은 따로 남아요.',7);}
  else notify('ONCE MORE','처음부터 다시',kind==='out'?'봉화가 꺼졌습니다. 그가 다시 장미창 아래로 물러납니다.':'쓰러졌습니다. 그가 다시 장미창 아래로 물러납니다.',2.6,0);
}
/** The third layer is open: what is left of the cloak falls away in the light, and the dawn of v2.1 comes (Gemini's
 *  sequence, 7.5 s, now with no moth left to break); then the question. */
function winDuel(){
  const D=duel;D.done=true;darkTarget=0;health=heartsOf(save);lastHearts=-1;
  ianX=hero.body.x+5<500?530:470;                                    // (the capture: the keeper fought by the beacon's left foot and he knelt inside it)
  finale={t:0,x:500,y:217,next:0,sparks:[],shades:[],broke:false,step:0,rose:false,from:structuredClone(env),to:dawnEnvironment(room)};
  app.input.script.releaseAll();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';$('toast').hidden=true;toastTime=0;
  hero.vx=0;attack=0;dash=0;
}
/**
 * The meeting (v3.4, D4): the first dark room entered after seven lanterns, he alone in it, once a night. He circles
 * for four seconds while he says his line, then charges as in the duel's first layer, with the night's light rules
 * (a lit lantern pushes him out). A parry, or three charges, and he goes back the way he came.
 */
function startMeet(spawnX){
  const side=spawnX<room.width/2?1:-1,inner=Math.min(spawnX,room.width-spawnX)>100;   // (the map bot: from an inner door 220 px put him at the screen's edge)
  const x=Math.max(60,Math.min(room.width-60,spawnX+side*(inner?180:220)));
  save.met=true;persist();quietVisit=true;                           // (Codex: once a night, however it ends; the visit stays his)
  meet={d:createDuel({rules:duelRules(),beacon:null,arena:[24,room.width-24],top:40,floor:258,layers:[DUEL_LAYERS[0]],haste:false,maxCharges:MEETING.charges,firstRest:MEETING.talk,x,y:150,seed:(save.lamps.length*131+ticks)|1}),t:0,said:false,left:-1,door:side>0?room.width+30:-30,parried:false};
  enemies=[];
}
function meetTick(dt){
  const M=meet,d=M.d;M.t+=dt;
  if(!M.said&&M.t>.5){M.said=true;audio.play('encounter-appear');notify('A NEIGHBOUR, HALF FORGOTTEN',IAN.veiled,ENCOUNTER.meet,4.6,2,'ianveiled');}
  if(M.left>=0){M.left+=dt;d.x+=(M.door-d.x)*Math.min(1,dt*2.2);d.y+=(90-d.y)*Math.min(1,dt*2);if(M.left>1.8)meet=null;return;}
  const k={hx:hero.body.x+5,hy:hero.body.y+9,facing:bladeFace(),cut:attack>=.05&&attack<=.2?attackSerial:-1,dodge:dashTick,safe:hurt>0};
  for(const e of stepDuel(d,dt,k)){
    if(e.type==='fold'){audio.play('gloom');}
    else if(e.type==='parry'){swingHit=true;hitstop=Math.max(hitstop,5);trauma=1.6;audio.play('hit');spawnFx('tear',d.x,d.y+14,bladeFace()<0);scraps(d.x,d.y,6);M.parried=true;}
    else if(e.type==='nudge'){hitstop=Math.max(hitstop,2);audio.play('clink');}
    else if(e.type==='hit'){if(!sheltered(0))damage(d.x,false,true,1);}   // (Codex: the light is resolved before his touch, D4)
    else if(e.type==='won'||e.type==='retreat'){leaveMeet(e.type==='won');return;}
  }
  const pushed=keepOut(d);                                           // (D4: the night's light rules hold here, pushed and no more)
  if(pushed&&!M.lit&&M.t>5.2&&sheltered()){M.lit=true;notify('A NEIGHBOUR, HALF FORGOTTEN',IAN.veiled,ENCOUNTER.light,5,2,'ianveiled');}   // (the design bot: hiding in the light is an answer; he says so)
}
/** Is the keeper inside a light that holds the gloom off (the resting light, or a lantern lit in this room)? */
function sheltered(slack=10){
  const hx=hero.body.x+5,hy=hero.body.y+9;
  if(room.checkpoint&&Math.hypot(hx-room.checkpoint[0],hy-(room.checkpoint[1]-24))<REST_SAFE+slack)return true;
  return room.lamps.some((l,i)=>lampLit[i]&&Math.hypot(hx-l[0],hy-(l[1]-4))<LAMP_SAFE+slack);
}
function leaveMeet(parried,quiet=false){
  hintOver();                      // (Gemini: his cue's hint is not left under his going)
  save.met=true;persist();rlog.mark('meet',time,parried?1:0);audio.play('encounter-retreat');meet.left=0;
  if(parried){
    // it lies on the ground: over a gap it is carried to the nearer edge of the floor
    let x=Math.max(30,Math.min(room.width-30,meet.d.x));const g=room.platforms.filter(p=>p.kind==='ground');
    if(!g.some(p=>x>=p.x+6&&x<p.x+p.w-6))x=g.map(p=>Math.max(p.x+6,Math.min(p.x+p.w-7,x))).reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
    scrap={room:currentRoom,x,x0:meet.d.x,y0:meet.d.y+6,fall:0,floor:FLOOR_Y,read:false};
    save.scrap={room:currentRoom,x:Math.round(x),read:false};persist();
  }   // a scrap of his cloak is left where it fell, for the rest of the night (CLOAK_SCRAP)
  notify('A NEIGHBOUR, HALF FORGOTTEN',IAN.veiled,parried||quiet?ENCOUNTER.retreat:ENCOUNTER.teach,6,2,'ianveiled');
}
function runFinale(dt){
  const f=finale;f.t+=dt;ticks++;
  IDLE.update();world.update(dt);hero.update(dt,IDLE);
  explorer.update(dt,hero.anim);poseExplorer(0,false,time+f.t,dt,false);living.update(dt,hero.body,0,0,PICTURE);
  for(let i=0;i<lampAge.length;i++)lampAge[i]+=dt;
  if(wakeAge>=0)wakeAge+=dt;
  while(f.next<LAMP_TOTAL&&f.t>=f.next*.12){const a=f.next*2.4;f.sparks.push({x:f.x+Math.cos(a)*170,y:f.y+Math.sin(a)*110-10,n:f.next});f.next++;}
  for(let i=f.sparks.length-1;i>=0;i--){
    const s=f.sparks[i],dx=f.x-s.x,dy=f.y-s.y,d=Math.hypot(dx,dy);
    if(d<4){f.sparks.splice(i,1);audio.note(s.n);burst(f.x,f.y,COLORS.gold,4);trauma=Math.max(trauma,.4);}
    else{s.x+=dx/d*180*dt;s.y+=dy/d*180*dt;}
  }
  if(f.t>=2.4&&!f.broke){
    for(const s of f.shades){s.r=Math.max(64,s.r-95*dt);s.a+=dt*.9;}
    if(f.t>=3.6){
      f.broke=true;hitstop=Math.max(hitstop,6);trauma=2.2;audio.play('wake');rings.push({x:f.x,y:f.y,r1:260,life:.6,max:.6});
      for(const s of f.shades)gloomBreak(f.x+Math.cos(s.a)*s.r,f.y+Math.sin(s.a)*s.r*.7);
      rings.push({x:f.x,y:f.y,r1:140,life:.65,max:.65,w:2,a:.85},{x:f.x,y:f.y,r1:140,life:.95,max:.95,w:2,a:.6});   // the light breaks them: two rings
    }
  }
  if(f.t>=4.2){
    const step=Math.min(6,Math.floor((f.t-4.2)/2.2*6)+1);
    if(step!==f.step){f.step=step;blendEnv(env,f.from,f.to,step/6);lampK=Math.max(lampK,step/6);restK=Math.max(restK,step/6);if(step===3)for(let i=0;i<room.lamps.length;i++)if(lampLit[i])living.glass(i,true);if(sconceSwitch)sconceSwitch.setAll(()=>step/6);}
    if(!f.rose){
      audio.mood('dawn');
      f.rose=true;audio.play('win');
      for(let i=0;i<16;i++)particles.push({x:f.x-120+i*16,y:room.beacon[1]-4-(i%3)*6,vx:i%2?5:-5,vy:-20-(i%4)*5,life:2.6+(i%3)*.4,max:1,color:0xfff4c2,size:i%4?1:2,g:-4});
    }
  }
  cam.update(dt,hero.body);
  // The look rises to the rose window: the view itself is confined 42 px higher, over 1.4 s. (Until v2.10 this was a
  // screen shake of -42 px. The engine's shake moves the finished picture, not the camera: live, the picture was
  // pushed up and its last rows smeared over the gap. Captures pause the loop, where no shake is applied.)
  if(f.t>=4.2&&!f.lifted){f.lifted=true;lockView(0,room.width,{y0:8,y1:278,blend:1.4});}
  cam.shakeX=noShake?0:Math.round(Math.sin(ticks*5)*trauma);cam.shakeY=noShake?0:Math.round(Math.cos(ticks*4)*trauma*.5);
  trauma=Math.max(0,trauma-dt*7);
  if(f.t>=7.5){finale=null;duel=null;lampK=1;restK=1;cam.shakeY=0;syncMood();syncStory();tellTruth('ask');}
}
/** A gloom moth of the long night: it circles the edge of the keeper's light, folds, then strikes. */
function makeGloom(i,heroX){
  if(far){                                                           // a moth of the mint hill gathers ahead of the keeper, up the slope
    const x=Math.max(30,Math.min(room.width-30,heroX+150+i*70));
    return {gloom:true,x,y:Math.max(40,hero?hero.body.y-40-i*30:150),hp:2,face:-1,flash:0,hitSerial:-1,phase:i*1.7,state:'form',timer:1,cool:3+i*1.4,vx:0,vy:0,angle:i*Math.PI,spin:i%2?-1:1,marked:false};
  }
  let at=heroX<room.width/2?room.width*(.66+.18*i):room.width*(.34-.18*i);
  // the harsh night's second moth starts apart from the first (nearer, never under 170 px) and circles opposite it
  if(save.harsh&&i===1)at=heroX<room.width/2?Math.max(heroX+170,room.width*.3):Math.min(heroX-170,room.width*.7);
  return {gloom:true,x:Math.max(30,Math.min(room.width-30,at)),y:118+i*44,hp:2,face:1,flash:0,hitSerial:-1,phase:i*1.7,state:'orbit',timer:0,cool:(save.lamps.length||save.gems.length?2.6:14)+i*1.2,   // the very first room of a new night leaves time to read
    vx:0,vy:0,angle:save.harsh?1+i*Math.PI:i*2.4+1,spin:i%2?-1:1,marked:false};
}
/** A moth of the mint hill sitting by curtain s, on the side the keeper climbs from. It does not take of the fire, but
 *  guards its curtain all the same, and wakes when the keeper comes within EMBER.mothWake px, two awake at most (the
 *  design bot, v3.3: they used to gather out of nothing, two at a time, as each was let go). */
function sitMoth(s){const [sx,sy]=room.stems[s];return {...makeGloom(0,sx),seat:s,x:sx-7,y:sy-24,state:'sit',timer:0,cool:0,phase:s*1.7,angle:s*Math.PI,spin:s%2?-1:1};}   // (against its vine, at the keeper's head: Gemini)
/** Is (x, y) inside the light of a lantern that burns? */
const inLampLight=(x,y)=>room.lamps.some(([lx,ly],i)=>lampLit[i]&&Math.hypot(x-lx,y-(ly-4))<LAMP_SAFE);
/** A moth of the hill is let go, by the blade or by a light: kept by the seat it came from, so that seat stays empty. */
function letGo(e){
  if(e.lure){e.state='gone';e.hp=0;e.back=5;gloomBreak(e.x,e.y);audio.play('truth-turn');return;}   // (the flower's own comes back to where it sits: whoever cuts it can try again)
  e.state='gone';e.hp=0;const k=`${currentRoom}:${e.seat}`;
  if(e.seat!=null&&!save.freedAt.includes(k))save.freedAt.push(k);
  save.freed=save.freedAt.length;gloomBreak(e.x,e.y);audio.play('truth-turn');persist();
}
/** Kindle lantern i of this room with one shard. A blade stroke may reach it many ticks in a row: it is lit once. */
function kindle(i){
  if(!night||lampLit[i]||transitionTime>0||homeward(save)&&!room.way)return;
  if(far){
    if(ember<=EMBER.lampCost){
      if(lampDenied!==attackSerial){lampDenied=attackSerial;audio.play('deny');refuse('불씨가 모자랍니다',room.way?'등불 하나를 켜는 데 불씨 한 칸이 들어요. 지금은 그대로 달리세요.':'등불 하나를 켜는 데 불씨 한 칸이 듭니다. 화로나 켜진 등불 곁에서 불씨를 되살리세요.','ember-hud');}
      return;
    }
    learn('use:lamp-far');ember-=EMBER.lampCost;save.lamps.push(`${currentRoom}:${i}`);rlog.mark('lamp',time,save.lamps.length-homeLamps(save));lampLit[i]=true;
    const [x,y]=room.lamps[i],lit=litIn(save,currentRoom),first=save.lamps.length-homeLamps(save)===1;
    save.checkpoint=farSpawn(save,currentRoom);
    living.kindle(i);if(sconceSwitch)sconceSwitch.setAll(()=>lit/room.lamps.length*.6);
    hitstop=Math.max(hitstop,3);trauma=1;audio.play('kindle');spawnFx('spark',x,y+8);burst(x,y-4,COLORS.gold,14);
    rings.push({x,y:y-4,r1:LAMP_SAFE,life:.4,max:.4});living.impact(x,y,70,200);lampAge[i]=0;
    for(const e of enemies)if(e.gloom&&e.state==='sit'&&Math.hypot(e.x-x,e.y-(y-4))<LAMP_SAFE)letGo(e);   // a moth sitting where the new light falls is let go by it
    for(const e of enemies)if(e.gloom&&e.state!=='gone'&&e.state!=='away'&&e.state!=='sit'){const dx=e.x-x,dy=e.y-(y-4),d=Math.hypot(dx,dy)||1;e.x+=dx/d*32;e.y+=dy/d*32;e.state='stun';e.timer=3.5;e.flash=.12;}
    if(room.way){holdChase(chase);audio.play('dark-hold');}
    else if(first)tell('길 위의 등불','불씨 한 칸이 이 길 위에 남았습니다.');
    persist();syncHud();return;
  }
  if(shardsHeld(save)<=0){
    if(lampDenied!==attackSerial){lampDenied=attackSerial;audio.play('deny');refuse('빛 조각이 필요합니다','등불 하나를 깨우는 데 빛 조각 하나가 듭니다.','shard-hud');}
    return;
  }
  learn('use:lamp');const first=!save.lamps.length;
  save.lamps.push(`${currentRoom}:${i}`);rlog.mark('lamp',time,save.lamps.length);lampLit[i]=true;
  if(first)glimpseIn=3.2;                                            // (v3.4) after the lantern's own message has been read
  if(save.lamps.length===1)syncGentle();                             // (the harsh night can no longer be chosen, only left)
  const [x,y]=room.lamps[i],lit=litIn(save,currentRoom),total=room.lamps.length,all=lit===total;
  living.kindle(i);
  if(sconceSwitch)sconceSwitch.setAll(()=>lit/total);
  darkTarget=darkness(lit,total);syncMood();
  hitstop=all?5:3;trauma=all?1.6:1;audio.play(all?'wake':'kindle');
  spawnFx('spark',x,y+8);burst(x,y-4,COLORS.gold,all?26:14);
  rings.push({x,y:y-4,r1:LAMP_SAFE,life:.4,max:.4});
  living.impact(x,y,70,200);living.scatter(x,y,all?2000:120);lampAge[i]=0;
  // the new light throws the gloom back and holds it still for a while
  for(const e of enemies)if(e.gloom&&e.state!=='gone'&&e.state!=='away'){
    const dx=e.x-x,dy=e.y-(y-4),d=Math.hypot(dx,dy)||1;
    e.x+=dx/d*32;e.y+=dy/d*32;e.state='stun';e.timer=3.5;e.flash=.12;
  }
  if(all){
    if(meet&&meet.left<0)leaveMeet(false,true);                      // (Codex: the room wakes: he goes)
    for(const [lx,ly] of room.lamps)rings.push({x:lx,y:ly-4,r1:260,life:.75,max:.75,w:2,a:.5},{x:lx,y:ly-4,r1:170,life:1.1,max:1.1,w:1,a:.4});
    for(const e of enemies)if(e.gloom&&e.state!=='gone'){
      if(e.state!=='away')gloomBreak(e.x,e.y);
      e.state='gone';e.hp=0;
    }
    afterglow=6;if(health<heartsOf(save))health++;
    wakeAge=0;living.wake();if(room.theme==='belfry'){audio.play('bell');living.ring();}
    const left=Math.max(0,LAMP_TOTAL-save.lamps.length);
    notify('THE ROOM REMEMBERS',`${room.name}, 깨어나다`,()=>goalPics({hour:'night',lamps:save.lamps.length,all:LAMP_TOTAL})+sr(left?`어둠이 물러납니다. 등대가 깨기까지 ${left}개.`:'어둠이 물러납니다. 고요한 등대가 기다립니다.'),4.5,1,null,false,'lamp');
  }else if(first)tell('등불 하나가 깨어납니다','정원이 숨을 한 번 들이쉽니다.');
  persist();syncHud();
}
/** (v3.4, the art bot) He is seen for the first time: at the edge of the new light, folded, the eye first. */
function showGlimpse(){
  glimpseIn=-1;if(!asleep||duel||meet)return;
  const hx=hero.body.x+5,side=hx>room.width/2?-1:1;let x=hx+side*102;
  for(let i=0;i<lampLit.length;i++)if(lampLit[i]&&Math.abs(room.lamps[i][0]-x)<LAMP_SAFE)x=room.lamps[i][0]+side*(LAMP_SAFE+8);
  x=Math.max(20,Math.min(room.width-20,x));
  glimpse={x,y:Math.min(FLOOR_Y-14,hero.body.y+12),face:-side,t:0};
  audio.play('encounter-glimpse');notify('A VOICE IN THE DARK',IAN.veiled,ENCOUNTER.firstLantern,5,2);
}
/** A gloom moth knocks one unspent shard loose. It goes back to where it was found: shards are never destroyed. */
function dropShard(){
  if(shardsHeld(save)<=0)return;
  let k=save.gems.length-1;
  for(let i=save.gems.length-1;i>=0;i--)if(gemIds.includes(save.gems[i])){k=i;break;}
  const gone=save.gems[k];save.gems.splice(k,1);syncGems();persist();                      // saved at once: closing the page must not give it back
  burst(hero.body.x+5,hero.body.y+6,COLORS.gold,10);
  flyHome(gone);stir('shard-hud','lack');tell('빛 조각 하나를 놓쳤습니다','어둠 나방에게 닿으면 쓰지 않은 조각 하나가 제자리로 돌아갑니다.');
}
/** (v5.3) A light goes back to where it was found: to its place in this room, or out by the side its room lies on. */
function flyHome(gem,wait=0,counted=false){
  const [name,i]=gem.split(':'),k0=gemIds.indexOf(gem),id=k0>=0?currentRoom:(asleep?FALLEN:KEPT)[gem]?.[0]||name,L=layoutOf(),here=L[currentRoom],there=L[id],x=hero.body.x+5,y=hero.body.y+4;let to;
  if(id===currentRoom)to=k0>=0?gemAt[k0]:room.gems?.[i];
  if(!to){let dx=here&&there?there.x+there.w/2-here.x-here.w/2:0,dy=here&&there?there.y+there.h/2-here.y-here.h/2:-1;if(!dx&&!dy)dy=-1;
    const k=Math.min(dx?(dx>0?LENS.x+VIEW.w-6-x:x-LENS.x-6)/Math.abs(dx):1e9,dy?(dy>0?FLOOR_Y-4-y:y-LENS.y-6)/Math.abs(dy):1e9);to=[x+dx*Math.max(0,k),y+dy*Math.max(0,k)];}
  flying.push({x,y,to:[to[0],to[1]],t:-wait,d:.85,counted});
}
/** A burning lantern is a safe place: wherever the gloom is put (moved, knocked back, gathered again) it ends outside
 *  every burning light and inside the room. @returns whether a light pushed it */
function keepOut(e){
  let pushed=false;
  if(room.checkpoint){                                               // the resting light: 60 px round it the gloom does not come
    const lx=room.checkpoint[0],ly=room.checkpoint[1]-24,ox=e.x-lx,oy=e.y-ly,d=Math.hypot(ox,oy);
    if(d<REST_SAFE){const k=REST_SAFE/(d||1);e.x=lx+(d?ox:1)*k;e.y=ly+oy*k;pushed=true;}
  }
  for(let i=0;i<lampLit.length;i++){
    if(!lampLit[i])continue;
    const lx=room.lamps[i][0],ly=room.lamps[i][1]-4,ox=e.x-lx,oy=e.y-ly,d=Math.hypot(ox,oy);
    if(d<LAMP_SAFE){const k=LAMP_SAFE/(d||1);e.x=lx+(d?ox:1)*k;e.y=ly+oy*k;pushed=true;}
  }
  e.x=Math.max(12,Math.min(room.width-12,e.x));e.y=Math.max(34,Math.min(258,e.y));
  for(let i=0;i<lampLit.length;i++){                                // the room's bounds may have put it back inside a light: slide it out sideways
    if(!lampLit[i])continue;
    const lx=room.lamps[i][0],oy=e.y-(room.lamps[i][1]-4);
    if(Math.abs(oy)>=LAMP_SAFE)continue;
    const need=Math.sqrt(LAMP_SAFE*LAMP_SAFE-oy*oy);
    if(Math.abs(e.x-lx)<need){e.x=lx+(e.x>=lx?need:-need);pushed=true;}
  }
  return pushed;
}
/** The gloom comes apart: spores and one small ring (Gemini: no opaque smoke on a thing made of dark). */
function gloomBreak(x,y){
  burst(x,y,COLORS.mint,20);burst(x,y,0x3b6664,10);rings.push({x,y,r1:36,life:.35,max:.35,w:1,a:.6});
  if(story.truth&&released.length<6)released.push({x,y:Math.min(FLOOR_Y,y+16),who:ticks%4,life:.4});
}
function prune(list){let n=0;for(let i=0;i<list.length;i++)if(list[i].life>0)list[n++]=list[i];list.length=n;}
/** (v5.9) The moth that sits below on the mint hill. It wakes for one who stands on its ground, comes along with their fire,
 *  and goes back to its stalk when they climb away or leave it behind; let go, it is there again a while later. */
function lureMoth(){const [x,y]=room.lure;return {...makeGloom(0,x),lure:true,x,y,state:'sit',timer:0,cool:0,hp:2,back:0,away:0};}
/** A moth by the shut flower leaves the keeper's fire for it: before it can strike (the map bot). */
function settleMoth(e){
  if(!bloom(works))return;
  const f=works.flower;if(e.lure||e.seat==null)e.state='gone';else letGo(e);
  if(!save.works.includes(f.own))save.works.push(f.own);persist();rlog.mark('works',time,f.own);
  audio.play('bud-bloom');burst(f.x,f.y-24,COLORS.mint,22);burst(f.x,f.y-24,0xe6fff0,12);trauma=Math.max(trauma,.6);living.impact(f.x,f.y,60,120);
}
function updateGloom(e,dt){
  if(e.state==='gone'){if(e.lure&&!works.flower.on&&(e.back-=dt)<=0)Object.assign(e,lureMoth());return;}
  if(e.lure&&e.state!=='sit'){const off=hero.body.y+18<200||Math.abs(hero.body.x+5-e.x)>200;e.away=off?e.away+dt:0;if(e.away>1.2){e.state='gone';e.back=1;gloomBreak(e.x,e.y);return;}}
  e.flash=Math.max(0,e.flash-dt);
  const hx=hero.body.x+5,hy=hero.body.y+9;
  const dx=hx-e.x,dy=hy-e.y,dist=Math.hypot(dx,dy)||1,G=gloomRules();
  if(e.lure&&e.state==='sit'){if(dist<64&&hero.body.y+18>=200){e.state='orbit';e.cool=2.4;}}
  else if(e.state==='sit'&&dist<EMBER.mothWake&&enemies.filter(g=>g.gloom&&!g.lure&&g.state!=='gone'&&g.state!=='sit').length<EMBER.mothAwake){e.state='orbit';e.cool=1.4;}   // a moth of the hill wakes as the keeper comes near
  e.cool=Math.max(0,e.cool-dt);
  if(e.state!=='charge')e.face=dx<0?-1:1;
  if(e.state==='form'){e.timer-=dt;if(e.timer<=0)e.state='orbit';}
  else if(e.state==='stun'){e.timer-=dt;if(e.timer<=0){e.state='orbit';e.cool=Math.max(e.cool,1.2);}}
  else if(e.state==='fold'){
    e.timer-=dt;
    if(e.timer<=0){e.state='charge';e.timer=.55;e.vx=dx/dist*G.charge;e.vy=dy/dist*G.charge;e.face=e.vx<0?-1:1;}
  }else if(e.state==='charge'){
    e.x+=e.vx*dt;e.y+=e.vy*dt;e.timer-=dt;
    if(e.timer<=0){e.state='orbit';e.cool=rest(G);}
  }else if(e.state!=='sit'){
    // it keeps to the edge of the keeper's light, and grows bolder in a room where nothing burns yet
    const speed=(roomClock>G.boldAfter&&darkTarget>.9?G.bold:G.orbit)+G.lure*Math.min(8,shardsHeld(save));
    e.angle+=dt*.5*e.spin;
    const tx=far?hx+(Math.cos(e.angle)<0?-30:30):hx+Math.cos(e.angle)*98,ty=far?hy-12+Math.sin(e.angle*3)*5:hy-22+Math.sin(e.angle)*46,mx=tx-e.x,my=ty-e.y,m=Math.hypot(mx,my)||1,step=Math.min(m,speed*dt);
    e.x+=mx/m*step;e.y+=my/m*step;
    if(dist<95&&e.cool<=0&&hurt<=0&&transitionTime<=0&&!e.lure&&!(far&&darkTarget<=0)){   // (the flower's own never strikes: it wants the warmth and nothing else)
      e.state='fold';e.timer=G.windup;audio.play('gloom');
    }
  }
  if(keepOut(e)&&e.state==='charge'){e.state='orbit';e.cool=rest(G);}
  const ex=e.x-hx,ey=e.y-hy;
  if(e.state==='form')return;
  if(works&&e.state!=='sit'&&e.state!=='stun'&&drawnTo(works,e.x,e.y)){settleMoth(e);return;}
  if(attack>=.05&&attack<=.2&&e.hitSerial!==attackSerial&&inCut(ex,ey)){
    const was={x:e.x,y:e.y,state:e.state};e.hitSerial=attackSerial;e.hp--;if(far&&e.state==='fold')e.hp=0;e.marked=false;audio.play('hit');
    if(e.hp<=0&&far)letGo(e);                                         // let go: it does not gather again
    else if(e.hp<=0)e.state='gone';   // cut twice: gone until the keeper comes into the room again (v3.3, the user; said once: the design bot)
    else if(e.state!=='sit'){e.x+=cutFace*36;keepOut(e);e.state='stun';e.timer=.7;e.cool=1.6;}   // (one of the hill's that still sits has two awake already: it takes the cut and sits on, Codex)
    landed(e,e.hp<=0?'last':'hit',was,was.y,e.hp<=0&&!far?()=>gloomBreak(was.x,was.y):null);
  }else if(e.state!=='stun'&&(!far||e.state==='charge')&&Math.abs(ex)<14&&Math.abs(ey)<17&&!dashTick&&hurt<=0){
    damage(e.x,false,true,save.harsh&&e.marked?2:1);e.state='orbit';e.cool=rest(G);e.angle+=Math.PI;
    if(save.harsh)e.marked=true;
    if(!far)wall('moth',2,'나방은 켜진 등불과 쉼터 곁에 오지 못해요');
  }
}
/** (v4.9, docs/decisions/0039) The road home is dropped into from the court that is left through its floor. */
const dropsIn=(target,from)=>!!target.roof&&!!FAR[from]?.lighthouse&&!FAR[from].doors.some(d=>d.side==='right');   // (v5.0: from the salt court it is walked into, out of its east side)
/** (v4.9) The last of the way in: from the edge, or out of the hole, to where the keeper stands. {x, dir, t, rise} or {fall, t}. */
let arrive=null,dropping=false;
function led(input){
  const A=arrive;if(!A)return input;
  A.t-=1/60;
  if(A.fall){                                                        // out of the roof straight down onto the step: a key held since before the fall is heard again once they stand
    const a=input.axisX();A.key??=a;if(hero.grounded&&!A.stood){A.stood=true;A.t=.25;}
    if(!A.key||a!==A.key||A.t<=0||input.pressed('jump')){arrive=null;return input;}
    const still=Object.create(input);still.axisX=()=>0;return still;
  }
  const past=(A.x-hero.body.x-5)*A.dir<=0;
  if(A.rise&&hero.grounded&&A.t<A.over){A.rise=false;A.t=.6;holdBack(.9);}   // (over the lip: a key still held does not lead back down)
  if(A.t<=0||!A.rise&&(past||!hero.grounded||input.axisX()===-A.dir)){arrive=null;return input;}
  const keys=Object.create(input);keys.axisX=()=>A.rise?past?0:A.dir:A.dir;return keys;
}
function chooseSpawn(id,from){
  const target=WORLD[id];
  if(!from&&save.room===id)return save.checkpoint;
  if(far&&WORLD[from]?.way)return [27,FLOOR-18];                     // (v3.9) the road home runs one way: in from the west
  if(dropsIn(target,from))return [(target.roof[0]+target.roof[1])/2-5,FLOOR-18];
  const d=target.doors.find(d=>d.to===from);
  return d?[d.land[0]-5,d.land[1]-18]:target.spawn;
}
function loadRoom(id,from=null,position=null){
  if(bearing&&from!==null)keepGift();bearing=null;                     // (home by a door is a light too; fallen, or gone dark, it lies where it lay)
  closeOpening();dropPlay();flock=null;farLook=0;
  $('prompt').hidden=true;lastPrompt='';signAt=null;flying.length=0;refused=0;
  if(truth)finishTruth();                                            // (Codex: a blend left running finished in the next room)
  if(duel){duel=null;finale=null;$('words').hidden=true;$('words').classList.remove('caption','duel','told');}   // (a duel left by a reload or a warp is fought again from the beacon)
  meet=null;quietVisit=false;glimpse=null;glimpseIn=-1;lampK=1;restK=1;frost=0;swingHit=true;swingAt=-9;misses=0;bladeGlint=0;bladeHeavy=false;bladeTug=0;   // (a new room is a new foe clock)
  const was=currentRoom;currentRoom=id;room=WORLD[id];
  if(from!==null||id!==was)rlog.room(id,time);                       // (a fall back to another room's rest is an entry too)
  const map=createTilemap(parseGrid(makeGrid(room)),{walls:false});
  world=createMoverWorld(map);
  slabs=slabsOf(id,save);for(const s of slabs)s.solid=world.addSolid(s[0],s[1],s[2],s[3]);slabStir=0;slabOn='';
  mats=room.doors.filter(d=>d.side==='down'&&rooted(d,save)).map(d=>[d.at[0],FLOOR,d.at[1]-d.at[0],10]);for(const m of mats)world.addSolid(...m);
  lid=lidOf(room,save);if(lid)lid=[...lid,world.addSolid(...lid.slice(0,4))];
  takeLamp(lamp);lamp.ember=null;lamp.tether=room.nest?2000:room.tether||DARK.tether;lampHold=-1;lampNote=0;unseenK=0;
  works=createWorks(id,room,save,lamp);if(works)mountWorks(works,world);callBrood();callTower();worksSay=0;worksShut=0;windBack=false;wingbeat=false;hushed=null;rootBeat=TREMOR.period-TREMOR.first;loneHum=.8;if(loneHush>0){loneHush=0;audio.hush(false,.4);}
  setGroundProbe((x,y)=>{const g=map.groundBelow(x,y,120);let best=g;const R=works&&works.raft&&works.raft.solid;if(R&&x>=R.x&&x<R.x+R.w&&R.y>=y-1&&R.y<=y+120&&!(best<=R.y))best=R.y;for(const s of works?works.stones:[])if(s.open>0&&x>=s.x-12&&x<s.x+12&&s.y>=y-1&&s.y<=y+120&&!(best<=s.y))best=s.y;for(const s of [...slabs,...mats,...lid?[lid]:[]])if(x>=s[0]&&x<s[0]+s[2]&&s[1]>=y-1&&s[1]<=y+120&&!(best<=s[1]))best=s[1];return best;});
  paneAge=-1;TOUCH.on=false;stomp=0;stompT=0;stompLag=0;seeds=[];chimeHum=.4;dropToll();curtain=0;gliding=false;glideAge=0;windIn=.3;trialView=false;sealFall=9;windNear=null;leafGrace=0;
  trial=room.windchimes&&!sealFree(room,id,save)?createTrial():null;callEncore();chimeHit=(room.windchimes||[]).map(()=>-1);chimeAge=chimeHit.map(()=>99);
  const spawn=position||chooseSpawn(id,from),came=!position&&from?room.doors.find(d=>d.to===from)||(dropsIn(room,from)?{side:'up',top:40}:room.way||WORLD[from]?.way?{side:'left'}:null):null;
  pits=pitsOf(room);wayNear=null;wayTold=0;
  // the way one came by stays shut until the keeper has let go of it (or stands on ground), or a held key would throw
  // them back and forth between two rooms
  wayShut=came?came.side:'';
  // (v4.9) and out of the way itself: in at the edge, out of the opening in the roof, up through the hole
  const rises=!!came&&came.side==='down',dir=!came||came.side==='up'?0:rises?Math.sign(came.land[0]-came.x):came.side==='left'?1:-1;
  const in0=!dir?spawn[0]:rises?came.x-5:dir>0?(came.to?4:WALL+2):room.width-14,from0=!came?spawn[1]:rises?FLOOR+8:came.side==='up'?Math.max(2,came.top-42):spawn[1];
  arrive=dir?{x:spawn[0]+5,dir,t:rises?1.2:.6,over:1.1,rise:rises}:came?{fall:true,t:2}:null;
  dropping=!!room.way&&!!came&&came.side==='up';
  hero=createPlatformer(world,in0,from0,{feel:{BODY_W:10,BODY_H:18,RUN_MAX:150,RUN_ACCEL:1500,RUN_DECEL:1800,RUN_TURN:2100,JUMP_SPEED:300,GRAVITY:950,COYOTE_TIME:.11,INPUT_BUFFER:.12,MAX_FALL:330,STEP_UP:1,...SWIM},onEvent(type,e){
    if(type==='water'&&works&&works.water&&entered>.1&&e.speed>70){audio.play(e.on?'works-in':'works-out');for(const c of [0xc9ecd6,0x8eaa8a])burst(e.x,works.water.s-1,c,e.on?7:4);}
    if(type==='jump'){jumpedOff=true;did('jump');audio.play('jump');dust('jump',1,e.x,e.y);}
    if(type==='land'){WILL.met=e.speed;}if(type==='land'&&e.speed>100){if(!hero.body.inWater)audio.play('land',e.speed>=HARD?1:.55);landedAt=ticks;dust(e.speed>=HARD?'hard':'soft',1,e.x,e.y);if(e.fall>90)push={x:0,y:1,t:0};if(living)living.impact(e.x,e.y,22,e.speed);}
  }});
  hero.facing=came?(came.side==='left'?1:came.side==='up'?lastFacing:dir):from?(spawn[0]<room.width/2?1:-1):1;
  if(came){                                                          // the step, the fall or the leap that brought them goes on
    if(came.side==='left')hero.vx=130;else if(came.side==='right')hero.vx=-130;else if(came.side==='up')hero.vy=170;else hero.spring(300);
  }
  thrownBack=0;
  hero.body.updateContacts();
  hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=0;hero.anim.vy=0;hero.anim.facing=hero.facing;hero.anim.grounded=hero.body.onGround;
  resetExplorer(hero.body.x+5,hero.body.y+18,hero.facing);
  viewLock=null;cam=makeCamera();stage=-1;stageTick(0);cam.snap(hero.body);
  game.camera=PICTURE;
  // The long night: the room is as dark as its lanterns leave it. The bronze and the wall sconces are baked burning,
  // and a switch on their px puts each one out or lights it again without baking the room twice.
  // The far road: home is in its morning; a far garden is dark until its lighthouse burns again.
  const [lit,lamps]=night&&!far?lightOf(save,id):[far?litIn(save,id):0,room.lamps.length],farLit=far&&awake(save,id),onWay=homeward(save)&&(!!room.way||id==='atrium');
  darkTarget=far?(farLit?0:FAR_DARK[story.choice==='open'&&!onWay?'open':'answer']):night?(save.ended?0:darkness(lit,lamps)):0;
  art=bakeRoom(room);warmRoom();lampBase=art.lamps.map(l=>[l.radius,l.intensity]);env=far?(room.lighthouse||onWay?environment(room,farLit,true,darkTarget):dawnEnvironment(room)):asleep&&(save.ended||save.duelWon)?dawnEnvironment(room):environment(room,save.ended,night,darkTarget);if(openHere())env=truthEnvironment(env,4);   // (the morning that was let in stays under the window)
  app.renderer.setEnvironment(env);app.setLayers(art.baked);
  lampSwitch=null;sconceSwitch=null;lampLit=room.lamps.map((_,i)=>farLit||night&&save.lamps.includes(`${id}:${i}`));
  if(night){
    const layers=art.baked.layers;

    sconceSwitch=createEmitterSwitch(app.renderer,layers.find(l=>l.name==='wall'),art.sconces,{steps:4,off:0x2b3a36});

    sconceSwitch.setAll(()=>farLit?1:far?lit/lamps*.6:lit/lamps);
    for(const lamp of art.lamps)lamp.radius=LAMP_SAFE;
    lampBase=art.lamps.map(l=>[l.radius,l.intensity]);
    easeDark(env,darkTarget,1);
  }
  syncMood();roomClock=0;rings=[];strain=0;calm=0;lampNear=0;
  syncGems();wakeAge=night?(darkTarget>0?-1:999):save.ended?999:-1;finale=null;
  vision=null;homing=null;echo=null;storySig=-1;echoGlow=0;echoVis=night&&darkTarget>0?0:1;memFlash=null;syncStory();echoFace=echo&&spawn[0]<echo.x?-1:1;
  // the lanterns and the belfry's bell are lifted out of the baked layers there, so that a cut can set them swinging
  living=createLiving(room,{asleep:night&&darkTarget>0,play:art.baked.buffers.play,wall:art.baked.buffers.wall,night,lit:lampLit,slabs,rooted:d=>rooted(d,save)||lingers(d)});living.gate(free);
  lampHit=room.lamps.map(()=>-1);lampAge=room.lamps.map((_,i)=>!night||lampLit[i]?99:0);
  const random=rng(room.seed*19);
  motes=Array.from({length:28},(_,i)=>({x:random()*room.width,y:30+random()*230,phase:random()*6.28,speed:3+random()*8,parallax:[.18,.42,.72,1][i%4],tier:i%4}));
  enemies=room.enemies.filter(e=>save.mode==='day'||e.fly||!!FAR[id]||save.mode==='far'&&e.kind==='bellow').map((e,i)=>createFoe(e,i,room));
  if(asleep&&darkTarget>0)for(let i=0;i<gloomCount(room,save);i++){const e=makeGloom(i,spawn[0]);keepOut(e);enemies.push(e);}
  // (v3.4, D4) the first dark room after seven lanterns: he comes alone, in place of the room's moths and flyers
  if(asleep&&!save.met&&!save.ended&&save.lamps.length>=MEETING.after&&id!=='atrium'&&!!ROOMS[id]&&darkTarget>0)startMeet(spawn[0]);
  // the moths of a room come with the keeper and only then (v3.3, the user: they kept gathering and it was tiresome).
  // The night's are there from the first moment, and one driven off does not come back until the keeper comes in again;
  // the hill's not yet let go all sit by their curtains, the lowest let go first (the design bot)
  if(far&&room.moths&&darkTarget>0)for(let s=room.stems.length-room.moths;s<room.stems.length;s++){
    if(save.freedAt.includes(`${id}:${s}`))continue;
    const e=sitMoth(s);
    if(inLampLight(e.x,e.y)){letGo(e);continue;}                     // its seat lies in a burning light: the light let it go (Gemini: it was pushed off its curtain)
    enemies.push(e);
  }
  if(far&&room.lure&&!works.flower.on)enemies.push(lureMoth());
  // the far road's own state of the room: the fire is whole at a door and by the brazier, 60 under a lantern after it went out
  bellIn=-1;                                                         // (the faint bell belongs to the garden it was lit in)
  if(homeHush!==(onWay&&!room.way)){homeHush=!homeHush;audio.hush(homeHush,homeHush?.4:1.2);}   // (home, the pursuit is over in a breath: only the last spark)
  if(onWay){$('toast').hidden=true;toastTime=0;}                     // (no word of the road comes home with the keeper, nor of the lighthouse onto the road)
  if(onWay)startWay(spawn[0]+5,from,relit);
  else{chase=null;carry=null;ember=relit&&position&&save.lamps.some(l=>l.startsWith(id+':'))?EMBER.relight:EMBER.full;}
  answerAge=(room.answers||[]).map((_,i)=>answered.has(`${id}:${i}`)?99:-1);emberCells=-1;gustState=0;exposed=false;mothNear=false;lightAge=farLit?99:-1;farEnd=-1;
  stoneGave=room.stones?room.stones.map(()=>0):[];stoneCold=stoneGave.map(()=>false);
  bushHp=room.stems?room.stems.map((_,i)=>save.cut.includes(`${id}:${i}`)?0:room.way?1:EMBER.bushCuts):[];bushHit=bushHp.map(()=>-1);
  if(!((asleep||far&&room.far)&&!save.gentle&&from))health=heartsOf(save);
  if(keepHearts>0){health=keepHearts;keepHearts=-1;}                  // (the fire going out costs the way, not the hearts)                           // through a door the night's hearts stay as they were: only rest and waking a room heal
  resetCuts();hurt=.9;attack=0;dash=0;dashCool=0;airJump=false;dashUsed=false;airTicks=0;jumpedOff=false;
  safe=[...spawn];activeCheckpoint=null;safeTicks=0;ghosts=[];particles=[];released.length=0;near=null;clearFx();
  const named=nameNext||!save.visited.includes(id)||!!works&&!!room.flowing&&works.flow&&!save.works.includes('aqueduct:0');if(!save.visited.includes(id))save.visited.push(id);
  save.room=id;save.checkpoint=[...spawn];                          // (where they will stand, not where they are still falling)
  $('location-label').textContent=nameOf(id,room.name);titleOf();
  // (v4.0.2) a room says its name the first time it is come to, and where a visit begins; in a room already known only
  // the way out names what lies beyond. What is asked is said where a visit begins and when it changes.
  entered=0;if(named){showName();}else hideHeading();
  nameNext=false;
  lip=relit||came&&(came.side==='left'||came.side==='right')&&pits.some(p=>{const d=came.side==='left'?p.x-hero.body.x-10:hero.body.x-p.x-p.w;return d>=0&&d<90;})?2:0;
  if(from!==null&&!position&&LOOK[id]&&far===!!FAR[id]&&unseen(id)&&!lowMotion()){startPlay(id);showName();lockView(LOOK[id]-240,LOOK[id]+240,{blend:0});farLook=darkTarget>0?1:0;}   // (v5.5: the land first, and then who came to it)
  syncPlace();syncHud();persist();
  if(relit){
    relit=false;hurt=1.2;audio.play('ember-back');
    const outsWay=WAY_HOME.reduce((n,w)=>n+save.wayOuts[w],0);
    // five times in one garden: the gentler road is offered, as the gentler night is (the design bot)
    if((room.way?outsWay>=ROAD.offerAfter:(outsHere[id]||0)>=5)&&!save.eased&&!hinted.has('gentleRoad')){hinted.add('gentleRoad');notify('A GENTLER ROAD','부드러운 길을 켤 수 있어요',room.way?'ESC에서 켜면 어둠이 느려지고 불씨가 절반만 약해져요. 기록은 따로 남아요.':'ESC에서 켜면 불씨가 절반만 약해집니다. 기록은 따로 남아요.',room.way?4:7);}
    else if(room.way)notify(...HOMEWARD.caught(save.lamps.some(l=>l.startsWith(id+':')),outWhy),2.6,0);
    else notify('THE FIRE WENT OUT','불씨가 꺼졌습니다',save.lamps.some(l=>l.startsWith(id+':'))?'마지막으로 켠 등불 아래에서 다시 불을 받았습니다.':'화로에서 다시 불을 받았습니다. 길 위의 등불을 켜 두면 거기서 다시 시작해요.',3,0);
  }
}
function travel(id){
  if(transitionTime>0)return;
  // (v3.7) one who climbs out from under a cracked slab has broken it from below: the way is open from both sides
  {const i=WORLD[id].doors.find(d=>d.to===currentRoom)?.crack;if(i!==undefined&&can(save,'stomp')&&!hasBroken(`${id}:${i}`)){save.broken.push(`${id}:${i}`);audio.play('slab');}}
  const from=currentRoom;transitionTime=.3;lastFacing=hero.facing;
  if(room.way&&chase)carry={ember,chase,hx:hero.body.x+5};              // (the fire and the distance go on into the next room)
  app.switchTo('garden',{id,from,run:runToken},{out:5,hold:1,in:8});
}
/** (v3.6, docs/decisions/0024) The ways out of a room are its edges: walked off, dropped through or leapt into, without
 *  a key to press. A side that leads nowhere is a fallen wall; one that is still shut is a grille that says why. */
/** (v3.9) With the three lighthouses lit there is one way out of a garden: down among the roots, home. */
const leadsTo=d=>homeward(save)&&room.lighthouse?WAY_HOME[0]:d.to;
/** (v4.6) While the reservoir stands high the sluice of its way in is down. */
const drowned=d=>d.side==='left'&&!!(works&&works.water&&works.water.x0===0&&works.water.s<works.water.low-2);
function ways(input){
  const b=hero.body,ax=input.axisX(),toBeacon=homeward(save)&&currentRoom==='atrium',busy=!!(duel||truth||finale||toll||fighting())||toBeacon||farEnd>=0||transitionTime>0,L=room.doors.find(d=>d.side==='left'),E=room.doors.find(d=>d.side==='right');
  if(wayShut==='left'&&(ax>=0||b.x>60)||wayShut==='right'&&(ax<=0||b.x<room.width-70)||(wayShut==='up'||wayShut==='down')&&hero.grounded)wayShut='';
  wayTold=Math.max(0,wayTold-1);refused=Math.max(0,refused-1);
  const open=d=>d&&!busy&&canEnter(d,save),meant=s=>ax===s||dash>0&&hero.facing===s,stop=x=>{b.place(x,b.y);hero.vx=0;if(dash>0)dash=0;};
  const wetWay=!!L&&drowned(L);
  // (v5.0) the ways to the far gardens are low: over them the wall is whole (Gemini: from a ledge high at that edge one walked out of the room)
  const over=d=>d&&d.over!==undefined&&b.y+18<=d.over,bar=d=>rooted(d,save)?26:WALL+4,lo=L&&!over(L)?(canEnter(L,save)&&!wetWay?2:bar(L)):WALL,hi=room.width-10-(E&&!over(E)?(canEnter(E,save)?2:bar(E)):WALL);   // (26: the roots are thicker than a grille)
  if(b.x<=lo){if(open(L)&&!over(L)&&!wetWay&&wayShut!=='left'&&meant(-1)&&hurt<=1.2){travel(leadsTo(L));return;}if(b.x<lo)stop(lo);if(L&&!over(L)&&ax<0&&!wetWay)shutWay(L);}
  else if(b.x>=hi){if(open(E)&&!over(E)&&wayShut!=='right'&&meant(1)&&(hurt<=1.2||room.way)){travel(leadsTo(E));return;}if(b.x>hi)stop(hi);if(E&&!over(E)&&ax>0)shutWay(E);}
  if(toBeacon&&chase&&b.x<chase.x+4)stop(chase.x+4);                  // (home, the dark stands at the west arch and gives way to no one)
  const mid=b.x+5,feet=b.y+18;
  for(const p of pits)if(mid>p.x&&mid<p.x+p.w){
    if(!p.way){if(feet>FLOOR+THORN_TOUCH&&!flooded(works,mid))damage(b.x,true);}
    else if(feet>ROOM_HEIGHT-4){if(open(p.way))travel(leadsTo(p.way));else if(!busy)damage(b.x,true);}
    break;
  }
  if(feet>ROOM_HEIGHT+8&&!busy&&!pits.some(p=>mid>p.x&&mid<p.x+p.w))damage(b.x,true);   // under the floor where there is no hole: never a way, always set back
  for(const d of room.doors)if(d.side==='up'&&open(d)&&!wayShut&&hero.vy<0&&feet<=d.top&&mid>=d.at[0]&&mid<=d.at[1]){travel(d.to);return;}
  if(!busy&&!trial)for(const d of room.doors)if(d.side==='up'&&(d.shortcut||d.work||rooted(d,save))&&!canEnter(d,save)&&hero.vy<0&&feet<=d.top+16&&mid>=d.at[0]&&mid<=d.at[1])shutWay(d);
  // the name of what lies beyond, while the keeper is close to it (nothing to press)
  wayNear=null;
  if(!busy)for(const d of room.doors){
    const near=over(d)?false:d.side==='left'?b.x<72:d.side==='right'?b.x>room.width-82:d.side==='down'?mid>d.at[0]-40&&mid<d.at[1]+40&&feet>FLOOR-60:mid>d.at[0]-20&&mid<d.at[1]+20&&feet<d.top+92;
    // (between a hole and the edge of the room it is the one he faces)
    if(near&&(!wayNear||d.side==='down'&&(d.x-mid)*hero.facing>0))wayNear=d;
  }
}
/** The stones that stand in this room and whether each was read: a stone that has something new to say is unread again. */
let stoneList=[],stoneKey='',stoneRoom=null;const DAWN_WORD='모든 정원은 땅 밑 한 뿌리로 이어져, 한 등대가 깨면 나머지도 숨을 쉰다.';
function stones(){
  const key=mode+currentRoom+chart.read.length+'/'+save.seals.length+'/'+save.works.length;       // (made anew only when something of it changed)
  if(key!==stoneKey||stoneRoom!==room){
    // (v5.0) one stone, and what the hour writes on it: a night's word is number 9, the morning's in the atrium 8
    stoneKey=key;stoneRoom=room;const list=room.nightLore&&(asleep||room.way)?[[room.nightLore,9]]:far&&currentRoom==='atrium'?[[{...room.lore[0],after:undefined,text:DAWN_WORD},8]]:room.lore.map((l,i)=>[l,i]);
    stoneList=list.map(([data,i])=>{const id=`${currentRoom}:${i}${data.after&&heldOf(data.of)?'+':''}`;return {data,id,read:chart.read.includes(id)};});
  }
  return stoneList;
}
const heldOf=v=>save.seals.includes(v)||save.works.includes(v);
function shutWay(d){
  if(canEnter(d,save))return;                                         // (an open side one is only held back from for a moment says nothing: Gemini)
  if(wayTold)return;wayTold=240;audio.play('deny');waySeen=WAY_READ;
  if(rooted(d,save))refuse('뿌리가 막은 길','오래된 뿌리가 너머의 길을 굳게 얽어 두고 있어요.');
  else if(d.shortcut==='leaf')refuse('닫힌 지붕창',save.seals.includes('leaf')?'창은 열려 있지만, 두 번의 도약보다 높아요.':'얼어붙은 창틀에 잎 모양 자국이 비어 있어요.');
  else if(d.work==='dawnwell:light')refuse('뿌리가 막은 길','짙은 그늘뿌리가 서쪽 틈을 얽어 닫고 있어요.');
  else if(d.work)refuse('닫힌 우물 덮개','안쪽에서 잠겨 있어요.');
  else if(d.requires==='glide')refuse('끊어진 길','발 디딜 곳이 보이지 않아요.');
  else refuse('잠긴 수문','녹슨 문 한가운데 물결 모양 자국이 비어 있어요.');
}
/** (v5.5.1) A direction held since before the keeper came to stand here (the fire went out; a room was come into right beside a
 *  hole) walks on, but not over the lip of a hole. Let go, turned, leapt or dashed, it is the player's own step again. */
let lip=0,atLip=false;                                              // (and while it is held there, the wind does not push him over either)
function keepLip(from,fy,stood,input){
  atLip=false;const a=input.axisX();if(!a||lip!==2&&a!==lip||input.pressed('jump')||dash>0){lip=0;return;}
  lip=a;const b=hero.body,low=b.y+18>=FLOOR-2;
  if(stood&&!b.onGround&&!low&&pits.some(p=>b.x+5>p.x&&b.x+5<p.x+p.w)){b.place(from,fy);b.updateContacts();atLip=true;hero.vx=0;hero.vy=0;return;}   // (off the end of a ledge that hangs over one)
  if(b.onGround&&!low)return;
  for(const p of pits){
    const at=a>0?p.x-9:p.x+p.w-1;                                    // (the last px on which his middle still has the ground under it)
    if((at-from)*a>=0&&(b.x-at)*a>=0){b.place(at,low?FLOOR-18:b.y);atLip=low;hero.vx=0;if(low)hero.vy=0;return;}
  }
}
/** A key still held toward the nearest hole does not lead into it for a moment: after the thorns, and out of a shaft. */
function holdBack(seconds){
  const x=hero.body.x+5;let best=Infinity;thrownBack=0;
  for(const p of pits){const m=p.x+p.w/2;if(Math.abs(m-x)<best){best=Math.abs(m-x);holeAt=m;thrownBack=seconds;}}
}
function damage(sourceX,pit=false,gloom=false,amount=1){
  if(duel&&!duel.done){
    if(hurt>0&&!pit)return;
    health=Math.max(0,health-1);hurt=1.5;trauma=2.5;audio.play('hurt');burst(hero.anim.x,hero.body.y+8,0xceb284,15);dash=0;attack=0;if(!pit&&health>0){hitstop=Math.max(hitstop,7);flinch();}
    hero.vx=(hero.anim.x<sourceX?-1:1)*160;hero.vy=-160;syncHud();
    if(health<=0||pit)loseDuel('fall');
    return;
  }
  if(toll&&!toll.over&&health<=amount){if(hurt>0)return;loseToll();return;}
  if(fighting()&&health<=amount){if(hurt>0||transitionTime>0)return;loseStand();return;}
  if(hurt>0&&!pit||transitionTime>0)return;                          // (one who is already on the way out is not struck any more: Codex)
  health-=amount;hurt=1.5;struck=pit?0:.15;trauma=2.5;audio.play('hurt');
  if(!pit&&health>0){hitstop=Math.max(hitstop,7);flinch();}           // (v6.5) what strikes the keeper holds the world longer than any blow of the blade (the design bot)
  if(room.way)ember=Math.max(1,ember-ROAD.fall*(save.gentle?.5:1));
  if(far&&room.lighthouse&&darkTarget>0)ember=Math.max(1,ember-(gloom?emberFor(story.choice).mothHit:EMBER.hit)*(save.gentle?.5:1));   // (a hit never puts it out by itself: the next second may)
  burst(hero.anim.x,hero.body.y+8,0xceb284,15);
  if(asleep&&gloom&&!save.gentle)dropShard();                        // (the moths of the mint hill take fire, not shards: Gemini)
  dash=0;attack=0;stomp=0;gliding=false;wingbeat=false;
  if(pit||health<=0)resetCuts();                                     // (what was asked for before the fall is not done after it: Codex)
  if(room.way&&health<=0){fallen++;save.falls=(save.falls||0)+1;rlog.mark('fall',time,currentRoom);health=heartsOf(save);emberOut('fall');return;}   // (v3.9: the last heart is the fire going out)
  if(pit||health<=0){
    const cp=health<=0&&!room.crown?save.checkpoint:safe;                // (v6.0: over the glass every stretch is its own beginning, whatever is left of the hearts: the design bot)
    if(health<=0){safe=[...cp];safeTicks=0;}bearing=null;   // (v6.0: one more fall at once does not lead back to where they were before)
                 // (v5.9) what they carried lies where it lay: a fall is no way to a fire (Gemini)
    takeLamp(lamp);if(works?.again)rewindWorks();
    hero.place(cp[0],cp[1]);if(room.views){stage=-1;viewLock=null;stageTick(0);}cam.snap(hero.body);
    hurt=pit&&works?.again&&health>0?1.1:3;if(pit)holdBack(room.way?.35:.6);if(room.way&&chase)fallChase(chase,hero.body.x+5);
    if(health<=0){fallen++;rlog.mark('fall',time,currentRoom);}
    if(health<=0&&night){save.falls=(save.falls||0)+1;persist();}  // (the harsh night's mark asks for a night without one)
    if(health<=0&&asleep&&!save.gentle){
      deaths.push(time);
      if(deaths.length>=2&&time-deaths[deaths.length-2]<300&&!hinted.has('gentle')){hinted.add('gentle');gentleOffer=true;}
    }
    hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=0;hero.anim.vy=0;hero.anim.grounded=hero.body.onGround;resetExplorer(hero.body.x+5,hero.body.y+18,hero.facing);dropCutFx();health=health<=0?heartsOf(save):health;hero.vx=0;hero.vy=0;airJump=false;dashUsed=false;
    
    if(pit)tell('등불이 길을 기억합니다','가까운 안전한 곳으로 돌아왔어요.');
    else if(gentleOffer&&save.harsh){gentleOffer=false;notify('THE HARSH NIGHT','거센 밤을 그만둘 수 있어요','설정에서 그만두면 보통의 밤으로 이어집니다. 켠 등불은 그대로 남아요.',7,1,null,false,'harsh');}
    else if(gentleOffer){gentleOffer=false;notify('A GENTLER NIGHT','부드러운 밤을 켤 수 있어요','설정에서 켜면 나방이 느려지고 빛 조각을 잃지 않아요. 기록은 따로 남아요.',7,1,null,false,'gentle');}
    else tell('다시, 한 걸음','마지막 쉼터에서 숨을 고릅니다. 발견한 빛은 남아 있어요.');
  }else{hero.vx=(hero.anim.x<sourceX?-1:1)*160;hero.vy=-160;}
  syncHud();
}
/** (v5.3) The rest is written down, or it is not: two pictures by the hearts, never the same one (the QA bot). */
let keptOff=0;
function showKept(){const ok=storageWorks&&!staleTab,e=$('kept');e.innerHTML=icon('rest')+icon(ok?'kept':'lost');e.classList.toggle('not',!ok);e.classList.remove('in');void e.offsetWidth;e.classList.add('in');clearTimeout(keptOff);keptOff=setTimeout(()=>e.classList.remove('in'),ok?2200:4000);}
function candidate(kind,data,x,y,label,locked=false){
  if(fighting()&&kind!=='ember'||!lamp.held&&!/^(upgrade|seal|gift)$/.test(kind))return;   // (v6.8) without the lantern in hand there is nothing one could look at: the press calls it
  if(kind!=='beacon'&&(homeward(save)||farEnd>=0)&&currentRoom==='atrium')return;   // (v3.9) with the last fire in hand only the beacon answers
  const distance=Math.hypot(hero.body.x+5-x,(hero.body.y+18)-y);
  if(distance<38&&(!near||distance<near.distance))near={kind,data,x,y,label,locked,distance};
}
function interactions(input){
  near=null;
  if(room.checkpoint&&!room.way){const[x,y]=room.checkpoint;candidate('checkpoint',room.checkpoint,x,y,'등불에서 쉬기');}
  if(far&&room.lighthouse){const[x,y]=room.lighthouse;candidate('lighthouse',null,x,y,homeward(save)?HOMEWARD.prompt:save.lit.includes(currentRoom)?'고요한 등대로 돌아가기':'등대에 불씨 옮기기');}
  if(room.beacon){
    const[x,y]=room.beacon;
    if(far)candidate('beacon',null,x,y,homeward(save)?HOMEWARD.give:canName(story)?'그의 이름을 불러 주기':save.ended?'마지막 이야기 다시 보기':`다시 켠 먼 등대 · ${save.lit.length} / ${FAR_COURTS.length}`);
    else if(night)candidate('beacon',null,x,y,save.lamps.length>=LAMP_TOTAL?(save.duelWon?'장미창 아래에서 답하기':'새벽을 부르기'):`밝힌 등불 · ${save.lamps.length} / ${LAMP_TOTAL}`);
    else candidate('beacon',null,x,y,save.seals.length===2?'등대에 빛 돌려주기':`인장 돌려놓기 · ${save.seals.length} / 2`);
  }
  for(const u of findsOf(room))if(!save.abilities.includes(u.id)&&foundIn(u,save)&&!(tower&&tower.warm<EMBER_FALLS)&&(u===room.upgrade||Math.abs(hero.body.y+18-u.y)<=2)){const ready=!u.needs||can(save,u.needs);candidate(ready?'upgrade':'asleep',u,u.x,u.y,ready?u.name+' 받아들이기':u.asleep[0]);}
  if(room.seal&&!save.seals.includes(room.seal.id)&&Math.abs(hero.body.y+18-room.seal.y)<=2&&sealFall>1.6){const s=room.seal,free=sealFree(room,currentRoom,save);candidate(free?'seal':'cage',s,s.x,s.y,free?s.name+' 받아들이기':room.windchimes?'바람에 감긴 인장 살펴보기':'뿌리에 감긴 인장 살펴보기');}
  // (v3.8) it can be rung again by one who has quieted it, or who won the seal before it stood here: for nothing but itself
  if(!asleep&&room.bell&&tollDone()&&can(save,'stomp')&&hero.grounded)candidate('toll',null,room.bell[0],room.bell[1],'여운을 다시 울려 보기');
  {const g=giftHere();if(g&&Math.abs(hero.body.y+18-g.y)<=2)candidate('gift',g,g.x,g.y,GIFTS[currentRoom].name+' 받아들이기');}
  for(const l of stones())candidate('lore',l.data,l.data.x,l.data.y,asleep&&l.data===room.nightLore?'밤이 남긴 말':'남겨진 기억');
  if(room.pane&&paneAge<0)candidate('pane',null,...room.pane,'유리에 손을 얹기');
  if(returnOpen(room,save)){const[x,y,to]=room.shortcut;candidate('shortcut',to,x,y,'등대로 돌아가기');}
  if(echo&&echoVis>.4)candidate('echo',echo,echo.x,echo.y,'잔상에게 귀 기울이기');
  if(story.truth&&currentRoom==='atrium'&&shadeVis(626,FLOOR_Y-14)>.4)candidate('neighbour',null,626,FLOOR_Y,'돌아온 이웃에게 귀 기울이기');
  // a memory that was found can be seen again beside the figures it left (when they can be seen, and no vision is showing)
  if(!vision)for(let i=0;i<shades.length;i++){const sh=shades[i];if(shadeVis(sh.spot[0],sh.spot[1]-14)>.4)candidate('shade',sh,sh.spot[0],sh.spot[1],'기억을 다시 떠올리기');}
  if(brood&&brood.on&&brood.m.over&&brood.warm<0){const m=brood.m;candidate('warm',null,m.x,m.y+16,'온기 나누기');}
  if(tower&&tower.on&&atRim(tower.h,hero.body.x+5,hero.body.y+18,lamp))candidate('ember',null,...room.hollow.rim,'불씨 나누기');
  const onto=near&&(near.kind==='upgrade'||near.kind==='seal'||near.kind==='gift')&&near.distance<16&&hero.grounded;
  const asks=lampKey(input);if(!(asks||onto)||!near)return;
  const n=near;learn(useOf(n));if(asks)did('interact');   // (what is taken by walking onto it teaches no key)
  if(n.kind==='checkpoint'){
    activeCheckpoint=n.data;save.checkpoint=[n.x-5,n.y-18];safe=[...save.checkpoint];health=heartsOf(save);hurt=.8;audio.play('save');restPose();spawnFx('heal',hero.body.x+5,hero.body.y+18);persist();lastHearts=-1;syncHud();showKept();tell('작은 등불, 안전한 쉼터',storageWorks&&!staleTab?'체력을 채우고 진행을 저장했습니다.':'체력을 채웠습니다. 진행은 저장하지 못했습니다.');
  }
  if(n.kind==='gift'){takeGift(n.data);return;}
  if(n.kind==='upgrade'){
    save.abilities.push(n.data.id);if(n.data.id==='double'&&!save.works.includes('flow'))save.works.push('flow');   // (a record of before v4.6 that was already over the channel: the way back has its water too)
    if(n.data.id==='heart'||n.data.id==='seedheart'||n.data.id==='dewheart'||n.data.id==='bellheart'){health=heartsOf(save);lastHearts=-1;}syncStomp();rlog.mark('get',time,n.data.id);audio.play('upgrade');spawnFx('mana',n.x,n.y-8);persist();syncHud();if(!findGift(n.data.id))notify(n.data.label,n.data.name,SKILL[n.data.id]?'':n.data.text,SKILL[n.data.id]?3:5,1,null,false,RELIC[n.data.id]);
  }
  if(n.kind==='seal'){
    save.seals.push(n.data.id);callEncore();if(lid&&!lidOf(room,save)){world.removeSolid(lid[5]);burst(lid[0]+lid[2]/2,lid[1],0xbcd6d4,12);lid=null;}rlog.mark('get',time,n.data.id);audio.play('upgrade');spawnFx('mana',n.x,n.y-8);persist();syncHud();notify('A SEAL REMEMBERED',n.data.name,n.data.text,6,1,null,false,RELIC[n.data.id]);
  }
  // (the map bot: two dashes and a jump can reach the terrace without the wings, and under it no one gets out without them)
  if(n.kind==='asleep'){notify(...n.data.asleep.slice(1),5);return;}
  if(n.kind==='cage'&&room.windchimes){notify('HELD BY THE WIND','바람이 인장을 감고 있어요','다섯 풍경 가운데 하나가 희미하게 떨고 있어요.',4);return;}
  if(n.kind==='cage'){notify('HELD BY THE ROOTS','뿌리가 인장을 감고 있어요','떨림이 전해질 때마다 더 세게 조여 와요.',4);return;}
  if(n.kind==='toll'){startToll(true);return;}
  if(n.kind==='warm'){warmNest();return;}
  if(n.kind==='ember'){kindleTower();return;}
  if(n.kind==='pane'){if(paneAge<0){paneAge=0;paneSaid=0;hero.facing=-1;if(!story.seen.includes('pane')){story.seen.push('pane');keepStory();}audio.play('truth-turn');}return;}
  if(n.kind==='lore'){const s=stones().find(v=>v.data===n.data);if(s&&!s.read){chart.read.push(s.id);audio.play('memory');burst(n.x,n.y-14,0xc9ecd6,8);persist();}}
  if(n.kind==='lore')notify(n.label==='밤이 남긴 말'?'A WORD LEFT IN THE DARK':'A MEMORY IN THE MOSS',n.label==='밤이 남긴 말'?n.label:'정원이 남긴 말',n.data.after&&heldOf(n.data.of)?n.data.after:n.data.text,5.5);
  if(n.kind==='shortcut')travel(n.data);
  if(n.kind==='echo'){
    // an echo says one line at a time; asked again, it says the other
    if(!story.met.includes(n.data.who)){story.met.push(n.data.who);keepStory();syncStory();}
    // first what it has to say of a memory found here (the one found last first), then its last word, then what it always said
    story=joinStory(readStory(),story);                                // (another tab may have heard it since)
    const word=echoWord(currentRoom,story),other=dissentOf(n.data.who,story);
    if(other){
      story.spoke.push(n.data.who);keepStory();syncStory();audio.play('voice-'+n.data.who);
      notify(story.choice==='open'?'ONE WHO WOULD HAVE KEPT IT SHUT':'ONE WHO WOULD HAVE OPENED IT',n.data.name,other,Math.min(8,3+other.length*.1),2,n.data.who,echoRest);
    }else if(word&&word.kind==='remark'){
      story.heard.push(word.id);keepStory();syncStory();audio.play('voice-'+n.data.who);
      notify('AN ECHO REMEMBERS',n.data.name,word.line,Math.min(7,2.8+word.line.length*.09),1,n.data.who,echoRest);
    }else if(word){
      // every memory of this room is found and spoken of: the figures that lingered go home to the echo, and it rests
      homing={t:0,from:shades.flatMap(sh=>sh.def.cast.filter(c=>c[4]!=='far').map(c=>[c[1],c[2]-shadeHeight(c[0])+8]))};
      story.rested.push(currentRoom);keepStory();syncStory();audio.play('rest');
      notify('AT REST',n.data.name,word.line,7,2,n.data.who,true);
      $('journal-button').classList.add('fresh');                     // (what it kept back is a new line of the chronicle)
    }else{
      const line=n.data.lines[echoTalk%n.data.lines.length];echoTalk++;
      audio.play('voice-'+n.data.who);notify(story.truth?'AN OLD NEIGHBOUR':'AN ECHO OF THE GARDEN',n.data.name,line,Math.min(7,2.6+line.length*.09),1,n.data.who,echoRest);
    }
  }
  if(n.kind==='shade')startVision(n.data.m,true);
  if(n.kind==='neighbour'){audio.play('truth-turn');const lines=story.choice==='open'?NEIGHBOURS_OPEN:NEIGHBOURS;notify('AN OLD NEIGHBOUR','돌아온 이웃',lines[neighbourTalk++%lines.length],5);}
  if(n.kind==='lighthouse'){if(farEnd>=0)return;if(save.lit.includes(currentRoom))travel(homeward(save)?WAY_HOME[0]:'atrium');else lightFar();return;}   // (not home while the last words are on their way)
  if(n.kind==='beacon'&&far){
    if(farEnd>=0)return;if(homeward(save)){homeFire();return;}
    if(canName(story)||save.ended){tellTruth('replay');return;}
    refuse('고향의 불씨',FAR_COURTS.map(g=>`${FAR[g].name} ${save.lit.includes(g)?'켜짐':'꺼짐'}`).join(', '),'lamp-hud');return;
  }
  if(n.kind==='beacon'&&night){
    if(save.lamps.length<LAMP_TOTAL)refuse('아직 밤이 깊습니다',`등대는 등불 ${LAMP_TOTAL}개의 빛으로 깨어나요. 지금 ${save.lamps.length}개가 타고 있어요.`,'lamp-hud');
    else if(save.duelWon){if(mayEnd())tellTruth('ask');}             // (won on an earlier visit: the question waits for its answer)
    else startDuel();
  }else if(n.kind==='beacon'){
    if(save.seals.length<2)notify('THE SLEEPING BEACON','빛을 기다리는 두 꽃봉오리',()=>`<span class="goal" aria-hidden="true">${goalPics({hour:'day',seals:save.seals})}</span><span>온실 지붕 위로 날아오른 잎,<br>종탑 아래로 가라앉은 물결.</span>`,5,1,null,false,'beacon');
    else nightfall();
  }
}
/**
 * The hour turns (v5.0, docs/decisions/0041). The game passes from one hour to the next where the keeper stands: no title,
 * no panel, nothing found is taken away. `next` is the save as the new hour has it.
 */
function openHour(next,at){
  const rev=Math.max(save.rev,storedRev(SAVE_KEY)),face=hero.facing;
  rlog.mark('end',time);rlog.pause(time);
  save=next;save.rev=rev;mapLooked=false;takeHour();resetRun();applyJourney();
  loadRoom('atrium',null,at);hero.facing=face;hero.anim.facing=face;hideHeading();
  persist();logBegin(true);
}
/** Both seals lie in the beacon. The little fire opens its eyes; then the garden goes dark round it, lantern by lantern
 *  (runDusk). It is night in the save from the first moment, so that nothing is lost if the page is left. */
function nightfall(){
  if(!mayEnd())return;
  if(vision)endVision();
  save.seconds=Math.round(time);recordRun();story.ended.day=true;keepStory();
  const lit=environment(room,true,true,0);
  const carried=[...save.gems];openHour(fallNight(save),[hero.body.x,hero.body.y]);
  // (the design bot) the count goes to nothing: here is why, and the night's own rule with it. A light at a time, as the dark comes
  // (and the count goes down with each that leaves, not all at once before the first)
  const every=Math.min(.13,3/carried.length);carried.forEach((g,i)=>flyHome(g,DUSK.wake+i*every,true));lastGemCount=-1;syncHud();
  const [x,y]=room.beacon,to=structuredClone(env);
  finale={dusk:true,t:0,x,y:y-55,step:0,from:lit,to,sparks:[],shades:[],next:LAMP_TOTAL,broke:false,
    order:room.lamps.map((l,i)=>[Math.abs(l[0]-x),i]).sort((a,b)=>b[0]-a[0]).map(v=>v[1])};
  darkTarget=0;blendEnv(env,lit,to,0);sight=120;
  for(let i=0;i<lampLit.length;i++){lampLit[i]=true;lampAge[i]=0;living.glass(i,true);}
  if(sconceSwitch)sconceSwitch.setAll(()=>1);
  wakeAge=0;living.wake();app.input.script.releaseAll();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';$('toast').hidden=true;toastTime=0;hintOver();
  hero.vx=0;attack=0;dash=0;audio.mood('dawn');audio.play('win');burst(x,y-50,COLORS.gold,40);rings.push({x,y:y-55,r0:8,r1:200,life:.9,max:.9,w:2,a:.7});
  if(unseen('nightPrologue'))startPlay('nightPrologue',{words:LINES.nightPrologue[1]});
}
const DUSK={wake:2.2,step:.55,end:6.4};                              // s: how long the light is whole, between two steps of the dark, until the words
/** The dark comes in six held steps (the art bot): the window's light cools first, then the lanterns go out from the far
 *  ones to the near, each leaving an ember, then the beacon's own; what is left is its core and the keeper's lantern. */
function runDusk(dt){
  const f=finale;f.t+=dt;ticks++;
  IDLE.update();world.update(dt);hero.update(dt,IDLE);
  explorer.update(dt,hero.anim);poseExplorer(0,false,time+f.t,dt,false);living.update(dt,hero.body,0,0,PICTURE);
  if(wakeAge>=0)wakeAge+=dt;for(let i=0;i<lampAge.length;i++)if(lampLit[i])lampAge[i]+=dt;
  const step=f.t<DUSK.wake?0:Math.min(6,1+Math.floor((f.t-DUSK.wake)/DUSK.step));
  if(step!==f.step){
    f.step=step;blendEnv(env,f.from,f.to,step/6);
    if(step===1){wakeAge=-1;audio.mood('sleep');audio.play('duel-dim');}
    if(sconceSwitch)sconceSwitch.setAll(()=>Math.max(0,1-step/5));
    // steps 2 to 5 share the lanterns, the farthest first
    const out=Math.round(f.order.length*Math.max(0,Math.min(1,(step-1)/4)));
    let put=false;for(let k=0;k<out;k++){const i=f.order[k];if(!lampLit[i])continue;lampLit[i]=false;lampAge[i]=0;living.glass(i,false);living.strike(i,k%2?-1:1,true);if(!put){put=true;audio.play('ember-out');}burst(room.lamps[i][0],room.lamps[i][1]-4,0x7a5632,5);}
    if(step===6)audio.play('duel-beacon-dim');
  }
  sight+=((f.step<1?120:78)-sight)*.05;
  cam.update(dt,hero.body);cam.shakeX=0;cam.shakeY=0;
  if(f.t>=DUSK.end)duskOver();
}
/** The dark is whole (`at once`: whatever of it had not come yet, without a sound). */
function duskOver(atOnce=false){
  const f=finale;finale=null;
  if(atOnce){blendEnv(env,f.from,f.to,1);if(sconceSwitch)sconceSwitch.setAll(()=>0);for(let i=0;i<lampLit.length;i++)if(lampLit[i]){lampLit[i]=false;lampAge[i]=0;living.glass(i,false);}flying.length=0;lastGemCount=-1;syncHud();}
  darkTarget=darkness(0,room.lamps.length);easeDark(env,darkTarget,1);wakeAge=-1;sight=78;syncMood();syncStory();
}
/**
 * The first moments (v5.4, docs/decisions/0046, opening.js): the room and the keeper as they are play it, and nothing of
 * the run moves meanwhile, its clock neither. A key goes on to the next beat, ESC to the end. Once the eyes are open it
 * waits: the first key raises the keeper, and the run has begun while the room's light still comes up round them (`up`).
 */
let opening=null,play=null,flock=null;
/** How far the wall behind comes out of a dark land's night while the look is on it, 1 to 0: the wall alone, so that nothing
 *  of the way (the thorns, the ledges, the lanterns) is seen before the keeper's own light comes to it. */
let farLook=0;
const SPARK={x:0,y:0,radius:30,intensity:.7,color:hexToLinear(0xffc782),kind:'spark',gi:0,name:'first-spark'};
const scene_=()=>!!opening&&!opening.up||!!play;
const FLOCK_AT=[0,0],FLOCK_REST={t:99,gone:-1};
/** The wings under the shut window: they come at nightfall and hang there until he comes off it. */
const hangs=()=>!story.seen.includes('duel')&&asleep&&!save.ended&&!save.duelWon&&!duel&&!finale&&!truth&&room.theme==='atrium'&&story.seen.includes('nightPrologue');
const nearestLamp=()=>{const x=hero.body.x+5,l=art.lamps.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);return [l.x,l.y];};
function startOpening(){
  const day=wakingLight(env);
  opening={t:0,wait:0,up:false,from:sleepingLight(env),day,k:0,spark:null,at:nearestLamp(),to:null,lamps:art.lamps.map(l=>l.intensity),still:noShake||!!(globalThis.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),
    glows:art.baked.layers.map(l=>[l.name==='wall'?1/OPENING.steps:0,createEmitterSwitch(app.renderer,l,l.name==='wall'?paneFirst(l.width,l.height):[{x:0,y:0,w:l.width,h:l.height}],{steps:OPENING.steps,off:0x24332f})])};
  blendEnv(env,opening.from,day,0);for(const [least,g] of opening.glows)g.setAll(i=>i?0:least);   // (the shut window keeps a sheen of frost, and nothing else on the wall: the art and the lore bot)
  app.input.script.releaseAll();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';$('toast').hidden=true;toastTime=0;hintOver();hideHeading();
  hero.facing=1;hero.anim.facing=1;FIRST.kneel=FIRST.shut=FIRST.out=true;
  $('game-frame').classList.add('scene');$('words-line').className='';$('words').classList.add('caption','opening');$('words').hidden=false;
  audio.mood('sleep');audio.hush(true,.03,-10);
  if(!opening.still)lockView(252,732,{y0:6,y1:276,blend:0});
  dressOpening();
}
/** What the room shows at this moment of it. */
function dressOpening(){
  const O=opening,k=lightAt(O.t);
  if(k!==O.k){O.k=k;blendEnv(env,O.from,O.day,k);for(const [least,g] of O.glows)g.setAll(i=>i?k:Math.max(least,k));living.impact(hero.body.x+5,hero.body.y+18,40+110*k,70+60*k);}   // (the plants answer the light, near and then far)
  FIRST.shut=O.t<OPENING.eyes;FIRST.kneel=!O.up;FIRST.out=O.t<OPENING.catch;
  lampK=restK=echoVis=k;art.lamps.forEach((l,i)=>l.intensity=O.lamps[i]*k);
}
function runOpening(dt,input){
  const O=opening;
  if(O.t>.3&&input.pressed('pause')){endOpening();return;}
  const press=O.t>OPENING.heed&&['interact','jump','attack','dash'].some(a=>input.pressed(a))||O.touch;O.touch=false;
  if(O.t>=OPENING.ready){O.wait+=dt;$('words').classList.add('waits');if(press||input.axisX()||O.wait>=OPENING.wait){rise();return;}}
  else{if(press){O.t=(OPENING.beats.find(b=>b>O.t+.05)??OPENING.ready)-1/120;if($('words-line').className==='in')$('words-line').className='out';}O.t+=dt;}
  const was=O.last||0,now=x=>was<x&&O.t>=x;O.last=O.t;ticks++;
  IDLE.update();world.update(dt);hero.update(dt,IDLE);
  dressOpening();
  explorer.update(dt,hero.anim);poseExplorer(0,false,time+O.t+O.wait,dt,false);living.update(dt,hero.body,0,0,PICTURE);
  const hx=hero.body.x+5,hy=hero.body.y+18;
  if(now(OPENING.line)&&O.t<OPENING.lineOut)caption(LINES.dayPrologue[0]);
  if(now(OPENING.lineOut))$('words-line').className='out';
  if(now(OPENING.loose)){audio.play('first-spark');if(!O.still)freeView({blend:2.4});}
  if(now(OPENING.hush)&&O.t<OPENING.catch)audio.hush(true,.25,-60);
  O.to=[toUnit(keeperLamp[0],explorer.x),toUnit(keeperLamp[1],explorer.y)-3];O.spark=sparkAt(O.t,O.at,O.to);
  if(now(OPENING.catch)){audio.play('first-light');rings.push({x:hx,y:hy-12,r0:4,r1:46,life:.5,max:.5,c:0xffe6ad,a:.9});}
  sight=78*(lampAtTime(O.t)<1?.5:1)+(O.still?0:[0,4,8,4][Math.floor(O.wait*4)%4]);   // (it waits for the player, and the flame breathes: Gemini read the stillness as a scene that had stopped)
  cam.update(dt,hero.body);cam.shakeX=0;cam.shakeY=0;
}
/** The scene is over and the keeper is the player's; the light has its last steps to come. */
function rise(){
  const O=opening;O.up=true;O.t=OPENING.ready;O.spark=null;FIRST.kneel=false;FIRST.shut=false;stand();
  $('game-frame').classList.remove('scene');$('words').hidden=true;$('words').classList.remove('caption','opening','waits');$('words-line').className='';
  if(!story.seen.includes('dayPrologue')){story.seen.push('dayPrologue');keepStory();}
  touchActions.clear();syncMood();audio.hush(false,2.2);
  showName();idle=0;sight=78;syncHud();
}
/** The room as it is in any other run, from wherever the scene stands. */
function closeOpening(){
  const O=opening;opening=null;if(!O)return;
  for(const [,g] of O.glows)g.setAll(()=>1);art.lamps.forEach((l,i)=>l.intensity=O.lamps[i]);Object.assign(env,structuredClone(O.day));
  FIRST.kneel=FIRST.shut=FIRST.out=false;echoVis=1;restK=1;lampK=1;sight=78;
  $('game-frame').classList.remove('scene');if(!O.up){$('words').hidden=true;$('words').classList.remove('caption','opening','waits');$('words-line').className='';viewLock=null;cam.clearLock({blend:0});cam.snap(hero.body);syncMood();audio.hush(false,.3);}   // (the QA bot: left for the title, the music stayed held down)
}
/** Passed over: straight to the end of it. */
function endOpening(){
  rise();opening.up=false;closeOpening();
  app.input.script.releaseAll();app.input.reset();
}
/** The three lines an hour begins with, once (the chronicle remembers that they were shown). */
function airTick(dt){
  for(const p of particles){p.life-=dt;p.x+=p.vx*dt+(p.sway!==undefined?Math.sin(p.life*7+p.sway)*12*dt:0);p.y+=p.vy*dt;p.vy+=(p.g??110)*dt;if(p.sway!==undefined){p.vx*=.96;if(p.y>FLOOR_Y-1){p.y=FLOOR_Y-1;p.vy=0;p.vx=0;}}}prune(particles);
  if(flying.length){let left=false;for(const f of flying){left||=f.counted&&f.t<0&&f.t+dt>=0;f.t+=dt;}if(left)syncHud();flying=flying.filter(f=>f.t<f.d+.12);}
  if(rings.length){for(const g of rings)g.life-=dt;prune(rings);}
  if(flock&&flock.t<99)flock.t+=dt;                                  // (the keeper may be off already while the last of them settle)
  if(flock&&flock.gone>=0&&(flock.gone+=dt)>2)flock=null;
  if(farLook>0){if(!play)farLook=Math.max(0,farLook-dt/.9);env.darkFar=env.dark*FAR_NIGHT*(1-.42*Math.ceil(farLook*8)/8);}
}
/**
 * The other scenes (v5.5, docs/decisions/0047, scenes.js): the night, the morning, the two great opponents, a new land. One
 * hand plays them all: a key goes on to the next beat, ESC and the button to the end, and from `ready` on the first key gives
 * the keeper back. However one is left, finishPlay is its one end; dropPlay leaves it unseen (the title, a page gone away).
 */
const unseen=id=>wordsOn&&!story.seen.includes(id);
const lowMotion=()=>noShake||!!(globalThis.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function startPlay(id,more={}){
  play={id,T:PLAYS[id]||PLAYS.look,t:0,last:-1,wait:0,still:lowMotion(),...more};
  app.input.script.releaseAll();touchActions.clear();near=null;$('prompt').hidden=true;lastPrompt='';$('toast').hidden=true;toastTime=0;hintOver();
  hero.vx=0;attack=0;dash=0;if(play.T!==PLAYS.look)hideHeading();
  $('game-frame').classList.add('scene');$('words-line').className='';$('words-line').replaceChildren();$('words').classList.add('caption','opening','bare');$('words').classList.toggle('waits',play.T===PLAYS.look);$('words').hidden=false;
}
function playOver(){
  play=null;$('game-frame').classList.remove('scene');$('words').hidden=true;$('words').classList.remove('caption','opening','bare','waits');$('words-line').className='';
  touchActions.clear();app.input.script.releaseAll();
}
/** Left in the middle: nothing of it stays, and it will begin again. */
function dropPlay(){if(!play)return;playOver();flock=null;viewLock=null;cam.clearLock({blend:0});ember=EMBER.full;syncMood();audio.hush(false,.3);}
function finishPlay(skipped=false){
  const P=play,id=P.id;
  if(id==='nightPrologue'){if(finale)duskOver(true);flying.length=0;lastGemCount=-1;syncHud();if(!flock||skipped)flock={t:99,gone:-1};}
  playOver();if(!story.seen.includes(id)){story.seen.push(id);keepStory();}
  if(id==='nightPrologue'){syncMood();showName();}
  else if(id==='farPrologue'){[env.dark,env.darkFar]=P.day;ember=EMBER.full;if(!P.loosened)loosen();syncMood();audio.hush(false,skipped?.3:1.4);freeView({blend:P.still||skipped?.2:.8});showName();syncEmber();}
  else if(id==='bell'){tollBegins();if(P.t<P.T.ring)tollName();}
  else if(id==='duel'){if(P.t<P.T.off)audio.play('duel-dim');if(flock&&flock.gone<0)flock.gone=0;audio.hush(false,skipped?.3:.8);beginDuel(true,true);}
  else{freeView({blend:.9});if(room.views){stage=-1;stageTick(.9);}hurt=Math.max(hurt,1);showName();}     // (a new land: the keeper is in hand while the look comes back to them)
}
function runPlay(dt,input){
  const P=play,T=P.T,fresh=['interact','jump','attack','dash',...T===PLAYS.look?['left','right','up','down']:[]];
  if(P.t-(P.from||0)>.3&&input.pressed('pause')){finishPlay(true);return;}
  const press=P.t>T.heed&&(fresh.some(a=>input.pressed(a))||P.touch);P.touch=false;
  if(P.t>=T.ready){
    P.wait+=dt;if(T.wait)$('words').classList.add('waits');
    if(press||P.wait>=T.wait||T.wait&&input.axisX()){finishPlay();return;}
  }else{
    if(press){P.t=Math.max(P.t,(T.beats.find(b=>b>P.t+.05)??T.ready)-1/120);P.last=P.t;if($('words-line').className==='in')$('words-line').className='out';}
    P.t+=dt;
  }
  const was=P.last,now=x=>was<x&&P.t>=x;P.last=P.t;
  if(T===PLAYS.look&&works&&works.rays)shineOnly(works,world,dt);    // (v6.7: what is looked at there is the light, and it comes in now)
  if(finale&&finale.dusk){finale.t=Math.max(finale.t,P.t-dt);runDusk(dt);}
  else{
    ticks++;IDLE.update();
    if(T!==PLAYS.look){world.update(dt);hero.update(dt,IDLE);explorer.update(dt,hero.anim);}   // (who comes into a new land stands at its edge until the look has turned to them)
    poseExplorer(0,false,time+P.t+P.wait,dt,false);living.update(dt,hero.body,0,0,PICTURE);cam.update(dt,hero.body);cam.shakeX=0;cam.shakeY=0;
  }
  if(T.line!==undefined&&now(T.line)&&P.t<T.lineOut)caption(P.words);
  if(T.lineOut!==undefined&&now(T.lineOut)&&$('words-line').className==='in')$('words-line').className='out';
  if(P.id==='nightPrologue'){if(now(T.wings)){flock={t:0,gone:-1};audio.play('dry-wings');}}
  else if(P.id==='farPrologue')morningTick(P,T,now);
  else if(P.id==='bell')meetBell(P,T,now,dt);
  else if(P.id==='duel')meetIan(P,T,now);
}
/** The morning: the three lights that answered first burn low, and a little of the home fire goes with the keeper. */
function morningTick(P,T,now){
  if(now(T.low[0]))audio.play('duel-beacon-dim');else if(now(T.low[1])||now(T.low[2]))audio.play('ember-low');
  // the morning holds its light back a little until the ember has come: the small fires read against it (the art bot)
  {const k=P.t<T.catch?1:Math.max(0,1-Math.floor((P.t-T.catch)/.18)/4);env.dark=P.day[0]+(.2-P.day[0])*k;env.darkFar=P.day[1]+(.3-P.day[1])*k;}
  P.sunk=T.low.map(x=>P.t<x?-1:P.t-x);
  if(now(T.loose)){audio.play('first-spark');if(!P.still)freeView({blend:1.4});}
  P.to=[toUnit(keeperLamp[0],explorer.x),toUnit(keeperLamp[1],explorer.y)-3];P.spark=sparkAt(P.t,P.at,P.to,T);
  if(now(T.catch)){audio.play('first-light');rings.push({x:hero.body.x+5,y:hero.body.y+6,r0:4,r1:46,life:.5,max:.5,c:0xffe6ad,a:.9});}
  ember=P.t<T.catch?0:EMBER.full*Math.min(1,(1+Math.floor((P.t-T.catch)/.12))/4);
  if(now(T.rumble)){P.loosened=true;loosen();}
}
/** The roots let go of the ways out: heard and felt, not shown (where, the player finds). */
function loosen(){audio.play('works-loose');trauma=1.4;living.impact(hero.body.x,FLOOR,400,120);}
const tollName=()=>showName('금 간 종의 여운','THE STROKE THAT COULD NOT END','멎지 못한 마지막 울림');
/** The cracked toll raises itself out of its pieces; what rings out of it dies before it comes to the keeper. */
function meetBell(P,T,now,dt){
  curtain=Math.min(1,curtain+dt*2.2);toll.d.timer=BELL.intro-raisedAt(P.t);
  if(now(T.heed))audio.play('bell-pulse',1);
  if(now(T.wake)){audio.play('boss-wake');if(!P.still)trauma=1;living.impact(BELL.home,FLOOR,220,200);}
  if(now(T.ring)){
    audio.play('boss-ring');audio.mood(TOLL_MOOD[toll.d.stage]);audio.hush(false,.6);tollName();living.impact(BELL.home,FLOOR,90,160);
    [0x8e4b2c,0xd88c4a,0xf2c680].forEach((c,i)=>rings.push({x:BELL.home,y:FLOOR-30,r0:12,r1:104-i*26,life:.9,max:.9,c,a:1.6,whole:true}));
  }
}
/** He comes off the shut window, out of the wings that have hung there all night. */
function meetIan(P,T,now){
  if(now(0)){audio.play('dry-wings');audio.hush(true,.3,-8);}
  if(now(T.off)){audio.play('duel-dim');if(flock)flock.gone=0;}
  const at=shadowAt(P.t,P.to,T),m=windowAt(1-at.k);P.him.d.x=m[0]+at.x;P.him.d.y=m[1]+at.y;P.him.d.face=hero.body.x+5<P.him.d.x?-1:1;P.him.fade=Math.max(0,Math.min(1,(P.t-T.off+.5)/.5));P.him.d.t+=1/60;
}
/** The middle of the rose window as it is seen now, units of the room. (It lies on the wall behind; `k` 1: there, 0: here.) */
const windowAt=(k=1)=>[500+drift(LENS.x,.72)*k,137+drift(LENS.y,.72)*k];
/** The question is answered and the light has come: the three lines, and the roots let go of the ways out. */
function dawnComes(){
  if(!mayEnd())return;                                               // (another window has gone further meanwhile: Gemini)
  save.seconds=Math.round(time);openHour(breakDawn(save),[hero.body.x,hero.body.y]);
  if(unseen('farPrologue'))playMorning();else loosen();
}
function playMorning(){
  const open=story.choice==='open';
  startPlay('farPrologue',{words:LINES[open?'farPrologueOpen':'farPrologue'][0],at:[room.beacon[0],room.beacon[1]-55],spark:null,to:null,pale:open,sunk:[-1,-1,-1],day:[env.dark||0,env.darkFar||0]});
  ember=0;audio.hush(true,.4,-8);if(!play.still)lockView(260,740,{blend:0});
}
/** Everything from the beginning (or, in the QA runs, this hour from its beginning). What was remembered stays in the
 *  chronicle, and the records stay; the answer, and which hours have ended, belong to the journey that is given up. */
function again(hour,whole){
  rlog.pause(time);
  if(whole){story={...joinStory(readStory(),story),truth:false,choice:null,named:false,spoke:[],seen:[...story.seen],owed:[],ended:{day:false,night:false,far:false}};story.turn=(story.turn||0)+1;try{localStorage.setItem(STORY_KEY,JSON.stringify(story));}catch{}storySig=-1;}
  toHour(hour,true);
}
/** An hour's bare beginning, in place of the save in hand. */
function toHour(hour,fresh=false){
  const rev=Math.max(save.rev,storedRev(SAVE_KEY));save=sanitizeSave(defaultSave(hour));save.rev=rev;hasSave=true;waysRead.clear();takeHour();chart=sanitizeChart({v:1},save.visited);
  resetRun();applyJourney();loadRoom('atrium',null,save.checkpoint);persist();if(fresh)logBegin(true);refreshChron();
}
const END_PICS=[['빛 조각','shard'],['기억','read'],['가져온 불씨','fire'],['이안','talk']];
/** Whether the window is too small for the words to stand beside the fire: then they stand over it. */
const narrowEnd=()=>$('game-frame').classList.contains('compact')&&!(PLACE.w>=760&&PLACE.h>=330);
/** The fire stands on the right, over the end of the root, whatever the window. */
function placeEnding(){
  $('ending').classList.toggle('aside',!narrowEnd());if(narrowEnd()&&viewLock)freeView({blend:0});if(!narrowEnd()&&room&&room.beacon){const x=Math.round(room.beacon[0]-VIEW.w*.8);cam.setBounds(0,0,room.width,ROOM_HEIGHT);lockView(x,x+VIEW.w,{y0:ROOM_HEIGHT-VIEW.h,y1:ROOM_HEIGHT,blend:0});cam.snap(hero.body);}
  drawJourney();
}
const NIGHT_MARK={harsh:'거센 밤',wick:'꺼지지 않은 심지',nine:'별 아홉',early:'이른 새벽'};
/** (v6.1, docs/decisions/0062) The journey as one long picture in the earth under the fire: asleep, and the light running through it
 *  from the garden to the way home and up into the beacon. It is there whole at once for who presses a key, or wants no motion. */
const RUN=[.9,4.2];                                                  // s: when the light sets out, and how long it runs
const END_HOLD=.6;                                                   // s in which a key does not yet press the button (the pointer always does)
let endT=0,endRan=false,endAt=0,endSize=null;
function drawJourney(){
  const f=$('game-frame'),art=parseFloat(getComputedStyle(f).getPropertyValue('--art'))||1,compact=narrowEnd(),D=$('journey-dark'),L=$('journey-lit');
  const all=Math.floor(f.clientWidth/(PLACE.ui*art)),bx=VIEW.w*.8*S,rise=compact?0:Math.round(bx)-1,w=Math.max(20,Math.floor((compact?all*.94/(LANDS.length+1):(rise-6)/LANDS.length))),far9=compact?w:Math.max(0,Math.min(120,all-rise-14));
  const known=[...new Set([...save.visited.filter(id=>WORLD[id]).map(id=>regionOf(WORLD[id])),'night',...(save.way?['road']:[])])],o={w,rise,known,beyond:far9,answered:story.choice!=='open',lamps:LAMP_TOTAL,all:LAMP_TOTAL,courts:courtsLit()};
  for(const [c,lit] of [[D,false],[L,true]]){const W=(rise?rise+8:w*LANDS.length)+far9;c.width=W;c.height=BAND;c.style.width=W*art+'px';c.style.height=BAND*art+'px';journey(mapRect(c.getContext('2d')),{...o,lit});}
  endSize={W:D.width,art,ends:[...$('journey-times').children].map(e=>e.offsetLeft+e.offsetWidth-2)};$('journey').style.width=D.width*art+'px';$('journey').style.setProperty('--land',w*art+'px');
  {const a=f.getBoundingClientRect(),b=$('ending').getBoundingClientRect(),z=PLACE.ui;$('ending').style.setProperty('--frame-x',(a.left-b.left)/z+'px');$('ending').style.setProperty('--frame-y',(b.bottom-a.bottom)/z+'px');}   // (the picture may stand narrower than the window)
 showRun();
}
/** How far the light has come, in whole px. */
function showRun(){
  if(!endSize)return;const k=endRan?1:Math.max(0,Math.min(1,(endT-RUN[0])/RUN[1])),n=Math.round(endSize.W*(k<1?k*(2-k)*.5+k*.5:1));
  $('journey-lit').style.clipPath=`inset(0 ${(endSize.W-n)*endSize.art}px 0 0)`;
  [...$('journey-times').children].forEach((e,i)=>e.classList.toggle('in',n*endSize.art>=endSize.ends[i]));
}
function endTick(dt){
  ticks++;poseExplorer(0,false,time+endT,dt,false);living.update(dt,hero.body,0,0,PICTURE);cam.update(dt,hero.body);cam.shakeX=0;cam.shakeY=0;airTick(dt);easeDark(env,darkTarget);
  endT+=dt;if(!endRan)showRun();
  if(!endRan&&endT>=RUN[0]+RUN[1]){endRan=true;endAt=endT;const [x,y]=room.beacon||[0,0];if(room.beacon){rings.push({x,y:y-52,r0:8,r1:96,life:1,max:1,w:1,a:.7});burst(x,y-50,COLORS.gold,10);}}
}
/** While one rests, or reads the end, Tab goes round what can be pressed there and does not wander into the play behind it. */
window.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||keysOpen||creditsOpen)return;const P=settingsOpen?$('settings-panel'):endingOpen?$('ending'):paused?$('pause-panel'):mapOpen?$('map-panel'):journalOpen?$(LEAF_PANEL[bookPage]):null;if(!P)return;
  const all=[...P.querySelectorAll('button,a[href],[tabindex="0"]')].filter(b=>b.offsetParent&&!b.disabled),i=all.indexOf(document.activeElement);if(!all.length)return;
  e.preventDefault();all[i<0?0:(i+(e.shiftKey?-1:1)+all.length)%all.length].focus();
});
/** The first key while the light runs brings it home, and does nothing else. */
function endSkip(){if(!endingOpen||endRan)return false;endT=Math.max(endT,RUN[0]+RUN[1]);showRun();return true;}
window.addEventListener('keydown',e=>{
  if(!endingOpen||keysOpen||creditsOpen||e.ctrlKey||e.metaKey||e.altKey)return;const go=e.key==='Enter'||e.key===' ';
  if(!go&&e.key.length>1&&!e.key.startsWith('Arrow')&&e.key!=='Escape')return;                     // (Tab, F5, F11 and their like are the browser's)
  // the hand that went through the last words by the same key must not go through the end with it: not as it opens, not as the light comes home
  if(go&&(e.repeat||endT<END_HOLD||endRan&&endT-endAt<END_HOLD)||!e.repeat&&endSkip()){e.preventDefault();e.stopImmediatePropagation();}
},true);
$('ending').addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))endSkip();});
/** The end of the journey: the home fire burns again. It is the only panel there is (v5.0). */
function showEnding(){
  const part=s=>{s=Math.round(s);return s>=3600?`${Math.floor(s/3600)}시간 ${Math.floor(s%3600/60)}분`:`${Math.floor(s/60)}분 ${s%60}초`;},road=farDone>0?farDone:time;
  rlog.mark('end',time);
  if(story.owed.includes(mode)||!shown.has(mode)){shown.add(mode);story.owed=story.owed.filter(k=>k!==mode);keepStory();}
  if(mapOpen)toggleMap(false);if(journalOpen)toggleJournal(false);  // the ending stands alone
  $('ending-eyebrow').textContent='AND THE FIRE WENT ON';
  const FE=story.choice==='open'?FAR_ENDING_OPEN:FAR_ENDING;
  $('ending-title').textContent=FE.title;
  $('ending-copy').innerHTML=[save.way?FE.home:FE.lines[0],save.way&&FE.last||FE.lines[1]].join('<br>');
  $('ending-copy').innerHTML=$('ending-copy').innerHTML.split('<br>').map(l=>`<span>${l}</span>`).join('');
  const P=save.past,whole=P.day+P.night+road,rec=lastRec||recordRun('journey',Math.max(1,Math.round(whole)));lastRec=null;
  $('end-stats').textContent=[`온 여정 ${part(whole)}`,...(P.day?[`고향 뜰 ${part(P.day)}`]:[]),...(P.night?[`깊은 밤 ${part(P.night)}`]:[]),...(P.marks||[]).map(k=>NIGHT_MARK[k]),`먼 정원 ${part(road)}`,
    `빛 조각 ${save.gems.length} / ${GEM_TOTAL}`,`기억 ${story.memories.length} / ${MEMORY_TOTAL}`,...(broughtHome()?[`가져온 불씨 ${broughtHome()} / 5`]:[]),
    ...(save.outs?[`불씨가 꺼진 횟수 ${save.outs}`]:['꺼지지 않은 불']),...(story.named?['이안']:[]),...(rec.beaten?['새 최고 기록']:rec.first?[]:[`최고 기록 ${clock(rec.best)}`])].join(' · ');
  // what is left: his name (all twenty-one memories, Q7)
  $('ending-next').textContent=canName(story)?'기억이 모두 모였습니다 · 고요한 등대의 봉화에서 그의 이름을 불러 줄 수 있어요.':'';
  // (each item of the line stays whole when it wraps: "기억" was left on one line and its count on the next)
  $('end-stats').replaceChildren(...$('end-stats').textContent.split(' · ').flatMap((part,i)=>{const sp=document.createElement('span');sp.className='nb';sp.textContent=part;const pic=END_PICS.find(([w])=>part.startsWith(w));if(pic){sp.innerHTML=icon(pic[1])+(part===pic[0]?part:sr(pic[0])+part.slice(pic[0].length));sp.title=part;}if(/^(고향 뜰|깊은 밤|먼 정원) /.test(part))sp.className='sr';   // (these stand under their part of the picture)
    return i?[' · ',sp]:[sp];}));
  $('journey-times').innerHTML=[['고향 뜰',P.day,0,6],['깊은 밤',P.night,6,7],['먼 정원',road,7,11]].map(([n,s,a,b])=>`<span data-to="${b}" style="left:calc(var(--land)*${a});width:calc(var(--land)*${b-a})">${n}${s?` <b>${clock(Math.round(s))}</b>`:''}</span>`).join('');
  $('game-frame').classList.remove('scene');endT=0;endAt=0;endRan=!!(globalThis.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  endingOpen=true;$('ending').hidden=false;placeEnding();$('keep-exploring').focus({preventScroll:true});
}
/** (v5.3) The sign over a thing: the key, and a picture of what it does there. What an hour's end hangs on keeps its words
 *  (the design bot: to call a name and to see the last of the story again are not one picture). */
function signOf(n){
  const t=(pic,words=false)=>`${onThumbs()?'':signKeys.key('interact')}${pic}${words?`<b>${n.label}</b>`:sr(n.label)}`;
  switch(n.kind){
    case 'checkpoint':return t(icon('rest'));
    case 'lore':return t(icon('read'));
    case 'echo':case 'neighbour':return t(icon('talk'));
    case 'shade':case 'pane':return t(icon('see'));
    case 'toll':return t(icon('bell'));
    case 'warm':case 'ember':return t(icon('fire'));
    case 'shortcut':return t(icon('title'));
    case 'lighthouse':return t(icon(homeward(save)||save.lit.includes(currentRoom)?'title':'fire'));
    case 'asleep':return t(icon(RELIC[n.data.id],{empty:true}));
    case 'cage':return t(icon(RELIC[n.data.id],{empty:true})+icon(room.windchimes?'bell':'root')+(room.windchimes?`<b>${room.windchimes.length}</b>`:''));
    case 'beacon':
      if(far)return homeward(save)?t(icon('fire'),true):canName(story)?t(icon('talk'),true):save.ended?t(icon('see'),true):t(goalPics({hour:'far',courts:courtsLit()}));
      if(night)return save.lamps.length>=LAMP_TOTAL?t(icon(save.duelWon?'talk':'beacon'),true):t(goalPics({hour:'night',lamps:save.lamps.length,all:LAMP_TOTAL}));
      return save.seals.length===2?t(goalPics({hour:'day',seals:save.seals})+icon('beacon')):t(goalPics({hour:'day',seals:save.seals}));
  }
  return t(onThumbs()?icon('see'):'');                                // (a relic is its own picture; a thumb is shown its button)
}
/** What is learned by using it, or nothing where the sign says what is about to happen (its words stay). */
function useOf(n){
  const k=n.kind;
  if(k==='upgrade'||k==='seal'||k==='gift')return 'use:find';
  if(k==='lighthouse')return homeward(save)?'use:homeward':save.lit.includes(currentRoom)?'use:lighthouse':'use:carry';
  if(k==='beacon'){
    if(far)return homeward(save)||canName(story)?'':save.ended?'use:again':'use:beacon-far';
    if(night)return save.lamps.length>=LAMP_TOTAL?'':'use:beacon-night';
    return save.seals.length===2?'':'use:beacon';
  }
  return 'use:'+k;
}
/** A way is named until its far side has been seen; one that is shut, until its sign has been read once (2 s, or a try). */
const WAY_READ=24,waysRead=new Set();let wayAt='',waySeen=0,lastUse='';
function wayLeft(next=''){if(next===wayAt)return;if(waySeen>=WAY_READ)waysRead.add(wayAt);wayAt=next;waySeen=0;}
function wayKnown(d,free,lack){
  if(free)return !(homeward(save)&&room.lighthouse)&&save.visited.includes(leadsTo(d));   // (on the way home a lighthouse's door leads elsewhere)
  const key=`${currentRoom}>${d.to}:${lack||'high'}`;
  wayLeft(key);
  if(waysRead.has(key))return true;
  waySeen++;return false;                                            // (it does not go while it is being read: only the next time)
}
const courtsLit=()=>FAR_COURTS.map(g=>save.lit.includes(g));
/** Where a sign stands, units: over the thing (its height by kind), under a hanging lantern, by the keeper for a way. */
const SIGN_UP={checkpoint:44,warm:56,ember:62,lore:36,echo:44,neighbour:44,shade:44,toll:74,shortcut:46,lighthouse:84,beacon:84,upgrade:58,gift:58,seal:60,asleep:58,cage:64};
let signAt=null,signRoom=[0,0],hudAt=null;
function updatePrompt(){
  let text='',at=null,known=false;if(!wayNear)wayLeft();
  // (v5.3: a card holds back only the sign of what it speaks of; the lanterns and the ways keep theirs)
  if(near&&!(toastTime&&cardOf===near.kind+near.x)){
    text=signOf(near);known=hinted.has(useOf(near));at=[near.x,near.y-(SIGN_UP[near.kind]||48),0];
    if(near.kind==='beacon'&&!night&&!buds){buds=true;syncHud();}
  }else if(night&&!near){
    // a lantern that is out, overhead: a leap and the blade kindle it, and it costs a shard, or a cell of the fire
    const hx=hero.body.x+5;lampNear=0;let L=null;
    if(!(homeward(save)&&!room.way))for(let i=0;i<lampLit.length;i++)if(!lampLit[i]&&Math.abs(room.lamps[i][0]-hx)<30&&room.lamps[i][1]<hero.body.y+18){lampNear=1;L=room.lamps[i];break;}
    if(L){
      const can=far?ember>EMBER.lampCost:shardsHeld(save)>0,cost=icon(far?'fire':'shard',{empty:!can});
      const say=far?can?`뛰어올라 칼날로 등불 켜기 · 불씨 한 칸${room.way?' · 어둠이 멎어요':''}`:'꺼진 등불 · 켜려면 불씨가 한 칸 넘게 남아야 해요':can?'뛰어올라 칼날로 등불 깨우기 · 조각 1':'꺼진 등불 · 깨우려면 빛 조각이 필요해요';
      text=`${can?icon('jump')+icon('blade'):''}<span class="cost${can?'':' none'}">${cost}<b>${far&&!can?'2':'1'}</b></span>${sr(say)}`;at=[L[0],L[1]+12,1];known=hinted.has(far?'use:lamp-far':'use:lamp');
    }
  }
  if(!text&&wayNear&&!near&&!duel&&!drowned(wayNear)){                             // a way out: its name and which way, no key
    const d=wayNear,free=canEnter(d,save),arrow=d.side==='up'?icon(free?'jump':'high'):icon(d.side);   // (a high way that cannot be reached yet has a hollow arrow: hollow is 'not yet' everywhere; by what, is not told)
    const lack=free?'':rooted(d,save)?'root':d.shortcut==='leaf'&&!save.seals.includes('leaf')?'leaf':d.shortcut&&d.shortcut!=='leaf'?'tide':'';
    const n=free?homeward(save)&&room.lighthouse?WORLD[WAY_HOME[0]].name:nameOf(d.to,d.label):lack==='root'?'뿌리가 막은 길':lack==='leaf'?'잎의 인장으로 열리는 지붕창':lack==='tide'?'물결의 인장으로 열리는 수문':d.label;
    // (what a high way asks for is not told: only that it is high)
    const body=lack==='root'?icon('root')+sr(n):lack?icon(lack,{empty:true})+sr(n):`<b class="way${free?'':' yet'}">${n}</b>`;
    text=d.side==='right'?body+arrow:arrow+body;at=[hero.body.x+5,Math.min(hero.body.y-26,FLOOR_Y-62),0];
    if(d.side!=='up')at[1]=Math.min(FLOOR_Y,d.y??FLOOR_Y)-62;
    known=wayKnown(d,free,lack);
  }
  // (v5.3.1) what is known is not shown again, unless it has just been refused: then what is lacking is, for a moment.
  // Whoever only hears the page is still told what is here, and the button of the thumb still shows what it does
  // (v6.6) what is its own picture, and whose key is known, needs no sign at all
  const hush=(known||!!text&&!/class="(px|way|cost)|<kbd|<b/.test(text))&&!refused&&!everySign,use=(near&&text?near.kind:'')+(hush?'~':'')+text;
  if(use!==lastUse){
    lastUse=use;const e=document.createElement('i');e.innerHTML=text;$('beside').textContent=hush?e.querySelector('.sr')?.textContent||e.textContent:'';
    // (from the same distance as the sign and no farther: the design bot)
    const b=document.querySelector('#touch-controls [data-action=interact]'),on=!!(near&&text);b.innerHTML=on?near.kind==='beacon'?icon('beacon'):e.querySelector('.px')?.outerHTML||icon('see'):icon(can(save,'lantern')&&!asleep?'foot':'see');b.classList.toggle('ready',on);
  }
  if(hush){text='';at=null;}
  if(refused&&text)text+=icon('lost',{cls:'small'});                 // (a mark, and not only a shake and a colour: motion may be off, and red is not seen by all)
  signAt=at;
  if(text!==lastPrompt){
    $('prompt').innerHTML=text;$('prompt').hidden=!text;$('prompt').classList.toggle('press',!!(near&&text));if(!refused)$('prompt').classList.remove('lack');lastPrompt=text;
    signRoom=text?[$('prompt').offsetWidth/2,$('prompt').offsetHeight]:[0,0];
    if(text)measureHud();
  }
}
function measureHud(){const f=$('game-frame').getBoundingClientRect(),box=e=>{const r=e.getBoundingClientRect();return [(r.left-f.left)/PLACE.ui,(r.right-f.left)/PLACE.ui,(r.bottom-f.top)/PLACE.ui];};hudAt=[box($('frame-tools')),box(document.querySelector('.hud-right'))];}
/** High in a room on a small screen the keeper can stand behind the counts: they thin out while someone is there. */
let thin=false;
function thinHud(){
  if(!hudAt||ticks%30===0)measureHud();
  const k=PLACE.s/S/PLACE.ui,x=(hero.body.x+5-LENS.x)*S*k,y=(hero.body.y-10-LENS.y)*S*k,now=hudAt.some(([l,r,b])=>x>l-8&&x<r+8&&y<b);
  if(now!==thin){thin=now;$('hud').classList.toggle('thin',now);$('frame-tools').classList.toggle('thin',now);}
}
/** (v6.2, docs/decisions/0063) What is not needed to play rests: 2.5 s after the mouse last moved the tools fade out, and come back with
 *  the mouse or the focus. (v6.6) They bear no letters. The day's shards are counted when their number changes; by night they are what one spends. */
const STILL=2.5,SHARDS=4;let stillT=0,shardT=0,stillWas='';
function stillHud(dt){
  stillT+=dt;shardT+=dt;const on=stillT>STILL,count=on&&!asleep&&!far&&shardT>SHARDS,now=on+','+count;beckonTick(dt);
  if(now===stillWas)return;stillWas=now;
  $('frame-tools').classList.toggle('still',on);$('hud').classList.toggle('still',on);$('shard-hud').classList.toggle('still',count);
}
/** (v6.6) A page of the book is shown with its key once, when there is first something in it: the map in the second room, the chronicle
 *  with its first page, the rest in the third. For BECKON s, while nothing else is said; a key that was pressed is not shown, one that
 *  was shown its whole time is not shown again. On a thumb's screen the buttons themselves are always there. */
const BECKON=7,BECKONS={map:['map',()=>save.visited.length>1],journal:['book',()=>story.memories.length>0],pause:['rest',()=>save.visited.length>2]};let beckonT=0;
function beckon(id){beckoned=id;beckonT=0;const e=$('beckon');e.hidden=!id;if(id)e.innerHTML=icon(BECKONS[id][0])+kb(id);}
function beckonTick(dt){
  if(onThumbs())return;const free=!toastTime&&hintTime<=0&&!duel&&!meet&&!toll&&!truth&&!finale&&!vision&&!trial&&headingTime<=0;
  if(beckoned){$('beckon').classList.toggle('behind',!free);if(free&&(beckonT+=dt)>=BECKON){const id=beckoned;beckon('');keepSettings({shown:{...(settingsNow().shown||{}),[id]:1}});}return;}
  if(!free||ticks%30)return;const was=settingsNow().shown||{};
  for(const id in BECKONS)if(!can_[id]&&!was[id]&&BECKONS[id][1]()){beckon(id);return;}
}
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY)){stillT=0;$('game-frame').classList.remove('by-keys');}});
window.addEventListener('keydown',()=>$('game-frame').classList.add('by-keys'),true);
/** The sign keeps its place in the room as the view moves: on whole px of the picture, and never off the glass. */
let signWas='';
function placeSign(){
  const e=$('prompt');if(!signAt||e.hidden||truth){e.classList.remove('behind');return;}
  const {s,ui,w,h}=PLACE,[hw,hh]=signRoom,k=s/S,x=Math.round((signAt[0]-LENS.x)*S)*k/ui,y=Math.round((signAt[1]-LENS.y)*S)*k/ui;
  const m=UNIT*4;let X=within(x,hw+m,w-hw-m);const Y=signAt[2]?within(y,UNIT*20,h-hh-m):within(y-hh,UNIT*20,h-hh-m);
  // (on a phone the counts are large and a ledge can lie right under them: the sign stands beside them, not on them)
  if(hudAt){const [l,r]=hudAt;if(Y<l[2]+m)X=Math.max(X,l[1]+hw+m);if(Y<r[2]+m)X=Math.min(X,r[0]-hw-m);}
  const now=`${X.toFixed(1)}/${Y.toFixed(1)}`;
  if(now!==signWas){signWas=now;e.style.setProperty('--sx',X.toFixed(1)+'px');e.style.setProperty('--sy',Y.toFixed(1)+'px');}
  if(toastTime&&!cardAt){const c=$('toast');cardAt=[c.offsetLeft+c.offsetWidth/2,c.offsetWidth/2,c.offsetTop,c.offsetTop+c.offsetHeight];if(getComputedStyle(c).transform!=='none')cardAt[0]=c.offsetLeft;}
  // (nor for a thing that is not in the picture: the view is still on its way back to the keeper)
  const off=x<0||x>w/ui;
  e.classList.toggle('behind',off||!!toastTime&&Math.abs(X-cardAt[0])<cardAt[1]+hw&&Y<cardAt[3]+4&&Y+hh>cardAt[2]-4);   // (never two things in one place)
}
/** (v6.6) What a press has done is known. One who stands 8 s and has not yet walked, leapt or cut is shown those of the three that are
 *  missing; one whom something comes near and who has never cut, that one; both once. */
function deeds(input,dt){
  if(hero.vx&&input.axisX())did('move');if(hero.body.dropTimer>0)did('drop');
  if(gliding&&input.down('jump')&&glideAge>.25)did('glide');
  if(onThumbs()||toastTime||hintTime>0||duel||meet||toll||vision)return;
  if(!can_.drop&&hero.grounded&&hero.body.onOneWay&&input.pressed('down'))wall('ledge',2,'{down} + {jump} 아래로');
  if(hero.vx||!hero.grounded||attack>0){idle=0;}else idle+=dt;
  const cut=can_.attack||hinted.has('foe');                            // (the cut was shown beside what came near: it is not shown again)
  if((idle>8||!can_.jump&&(green+=dt)>20)&&!(can_.move&&can_.jump&&cut))hint('first','{left} {right} 이동, {jump} 점프'+(cut?'':', {attack} 공격'),12);
  else if(!can_.attack&&!hinted.has('first')&&!(ticks%12)&&enemies.some(e=>!(e.hp<=0)&&Math.abs(e.x-hero.body.x)<110&&Math.abs((e.y??hero.body.y)-hero.body.y)<60))hint('foe','{attack} 공격',8);
}
function simulate(dt,input){
  ticks++;if(!(asleep&&save.stopped))time+=dt;persistTimer+=dt;rlog.tick(dt,currentRoom,time);
  if(persistTimer>12){persistTimer=0;persist();}
  cutAge+=dt;dashAge+=dt;hurt=Math.max(0,hurt-dt);struck=Math.max(0,struck-dt);attack=Math.max(0,attack-dt);dashCool=Math.max(0,dashCool-dt);trauma=Math.max(0,trauma-dt*7);
  world.update(dt);entered+=dt;
  // (v4.6) wet, the keeper has no wind until they stand on something dry again
  if(hero.grounded||hero.swimming){airJump=false;dashUsed=!hero.grounded;airTicks=0;jumpedOff=false;}else airTicks++;
  let dashFrom=false;
  listen(input);
  // (v3.4, the balance and design bots) with him in the room the blade has weight: a stroke that parried nothing leaves
  // the next one R.whiff after its press, and a press inside that time is dropped, not kept for later
  const F=foe();thaw();
  // (v3.7) down and a cut in the air is the stomp: it is asked before the cut
  if(!stomp&&dash<=0&&attack<=0&&!hero.grounded&&!hero.swimming&&!F&&early.stomp&&asked(input,'attack')){stomp=1;stompT=0;did('stomp');hero.vx=0;hero.vy=0;audio.play('stomp-draw');input.consume('attack');}
  if(!stomp&&(input.pressed('attack')||!F&&!early.stomp&&asked(input,'attack'))&&attack<=0&&dash<=0&&(!F||swingReady(F,F.t-swingAt,swingHit,misses))){const cut=lastCut=nextCut();setCut(cut);attack=.25;did('attack');const to=input.axisX();if(to)hero.facing=Math.sign(to);cutFace=hero.facing;input.consume('attack');attackSerial++;audio.play(CUT_SOUND[cut]);spawnFx(cut,hero.body.x+5,hero.body.y+18,hero.facing<0);if(F){misses=nextMisses(F,F.t-swingAt,swingHit,misses);swingAt=F.t;swingHit=false;whiffed=false;bladeGlint=0;tugHeard=false;}}
  // (the design bot) pressed while it is heavy, the blade answers: its point stirs and falls back; heard once a miss
  if(F&&attack<.25)input.consume('attack');                          // (dropped is dropped: it does not come out when the meeting is over. Codex)
  if(F&&bladeHeavy&&attack<.25&&input.pressed('attack')){bladeTug=.16;if(!tugHeard){tugHeard=true;audio.play('heft');}}
  if(F&&!swingHit&&!whiffed&&attack<.05){
    whiffed=true;if(duel)rlog.duelEvent('whiff');audio.play('whiff',Math.min(2,misses));
  }
  // the blade at the keeper's hand is dark while it is heavy and flashes as it is light again (however heavy it was)
  bladeGlint=Math.max(0,bladeGlint-dt);bladeTug=Math.max(0,bladeTug-dt);
  {const was=bladeHeavy;bladeHeavy=!!F&&!swingHit&&whiffed&&!swingReady(F,F.t-swingAt,false,misses);if(was&&!bladeHeavy&&F&&!swingHit)bladeGlint=.14;}
  if(night){
    // The keeper's light. Shards still carried widen it; a dash or a cut pulls it in for a moment; standing still
    // lets it open. It closes faster than it opens. The room's own darkness eases toward what its lanterns leave.
    if(dropping&&(hero.grounded||hero.body.y>FLOOR))dropping=false;
    if(!dropping)roomClock+=dt;                                      // (the road home begins under the feet, not in the fall: Gemini)
    if(dash>0||attack>0)strain=.55;else strain=Math.max(0,strain-dt);
    calm=hero.grounded&&Math.abs(hero.vx)<8&&strain<=0?calm+dt:0;
    const want=duel&&!duel.done?BEACON_SIGHT[duel.d.beacon]:far?(46+.9*ember)*(chase&&chase.touch?.75:1):(strain>0?46:calm>=.35?92:78)+8*Math.min(8,shardsHeld(save));   // (in the duel the beacon's steps set it: the art bot)   // (the far road: the narrowing world is the warning, the design bot)
    sight+=Math.max(-3,Math.min(2,want-sight));
    easeDark(env,darkTarget);
    if(afterglow>0){afterglow=Math.max(0,afterglow-dt);hero.feel.RUN_MAX=afterglow>0?180:150;}
  }
  if(hero.swimming&&input.pressed('dash')&&can(save,'dash')&&dashCool<=0){dashCool=.3;audio.play('works-wet');burst(hero.body.x+5,hero.body.y+8,0x8eaa8a,5);}
  if(!stomp&&!arrive?.rise&&early.dash&&asked(input,'dash')&&can(save,'dash')&&dashCool<=0&&!dashUsed){
    input.consume('dash');did('dash');dashFrom=true;arrive=null;dash=.2;dashCool=afterglow>0?.3:.55;dashUsed=true;hero.vy=0;if(input.axisX())hero.facing=Math.sign(input.axisX());if(attack>0&&cutFace!==hero.facing)attack=0;audio.play('dash');if(hero.grounded)dust('dash');else burst(hero.body.x+5,hero.body.y+10,COLORS.mint,7);
  }
  const dashing=dash>0;dashTick=dashing;if(dashing)dashAge=0;
  lampTick(dt);
  if(works)worksTick(dt,dashing,dashFrom);else wingbeat=false;
  tremorTick(dt);if(loneHush>0&&(loneHush-=dt)<=0)audio.hush(false,1.4);
  if(wakeAge>=0)wakeAge+=dt;
  stompLag=Math.max(0,stompLag-dt);
  if(stomp===2&&hero.body.inWater&&works){stomp=0;hero.vy=120;}         // (water takes the weight of it)
  if(stomp)stompTick(dt);
  else if(dashing){
    dash=Math.max(0,dash-dt);hero.vx=hero.facing*460;hero.vy=0;
    if(moored(works))dash=0;
    if(!carried(works))hero.body.moveX(hero.vx*dt,()=>{dash=0;hero.vx=0;});hero.body.updateContacts();   // (on the raft it is the raft that goes)
    hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=hero.vx;hero.anim.vy=0;hero.anim.facing=hero.facing;hero.anim.grounded=hero.body.onGround;
    if(ticks%2===0)ghosts.push({x:hero.body.x+5,y:hero.body.y,face:hero.facing,life:.2});
    if(dash===0)hero.vx=carried(works)?0:hero.facing*150;
  }else{
    // After a ground jump the next press is the air jump at once; after walking off a ledge the first 7 ticks
    // still belong to the coyote jump, so the air jump is not spent by accident.
    if((input.pressed('jump')||early.jump&&asked(input,'jump'))&&!hero.grounded&&(jumpedOff||airTicks>7)&&!airJump&&can(save,'double')){
      airJump=true;did('double');hero.vy=-315;input.consume('jump');wingbeat=true;audio.play('double');burst(hero.body.x+5,hero.body.y+18,COLORS.mint,9);
    }
    const from=hero.body.x,fy=hero.body.y,stood=hero.body.onGround;glideTick(dt,input);hero.update(dt,heard(works,hero,led(input)));
    if(stompLag>0&&hero.grounded){hero.body.place(from,hero.body.y);hero.vx=0;}
    if(thrownBack>0){thrownBack-=dt;if((holeAt-from)*input.axisX()<=0||input.pressed('jump'))thrownBack=0;else{hero.body.place(from,hero.body.y);hero.vx=0;}}
    if(lip)keepLip(from,fy,stood,input);
  }
  if(stomp||dashing)foldLeaf();
  breathTick(dt);
  // Open room boundaries are bounded here rather than by invisible tilemap walls.
  ways(input);
  if(duel){                                                          // the duel's floor: the 480 px round the beacon (Codex)
    if(hero.body.x<DUEL_X[0]-10){hero.body.place(DUEL_X[0]-10,hero.body.y);hero.vx=Math.max(0,hero.vx);if(dash>0)dash=0;}
    if(hero.body.x>DUEL_X[1]){hero.body.place(DUEL_X[1],hero.body.y);hero.vx=Math.min(0,hero.vx);if(dash>0)dash=0;}
  }
  if(tollSlide){const s=Math.sign(tollSlide);hero.body.moveX(s*170*dt,()=>{});hero.body.updateContacts();hero.anim.x=hero.body.x+5;tollSlide=toll&&!hero.grounded&&Math.abs(tollSlide)>dt?tollSlide-s*dt:0;}
  if(toll&&!toll.over){                                              // the bell's ground, between two curtains of roots
    const [lo,hi]=[BELL.arena[0],BELL.arena[1]-10],x=hero.body.x;
    if(x<lo||x>hi){hero.body.place(x<lo?lo:hi,hero.body.y);hero.vx=x<lo?Math.max(0,hero.vx):Math.min(0,hero.vx);if(dash>0)dash=0;}
  }
  if(fighting()){const A=(room.nest||room.hollow).arena,[lo,hi]=[A[0]-14,A[1]-12],x=hero.body.x;if(x<lo||x>hi){hero.body.place(x<lo?lo:hi,hero.body.y);hero.vx=x<lo?Math.max(0,hero.vx):Math.min(0,hero.vx);if(dash>0)dash=0;}}
  explorer.update(dt,hero.anim);
  Object.assign(WILL,{on:true,face:bladeFace(),ax:input.axisX(),vx:hero.vx,vy:hero.vy,ground:hero.grounded});
  poseExplorer(attack,dashing,time,dt,hurt>1.2,stomp>0||stompLag>.05,gliding,hero.vx,!!hero.swimming);followCut();
  if(GAIT.said)dust(GAIT.said,GAIT.dir);if((GAIT.said==='stop'||GAIT.said==='turn')&&!hero.body.inWater)audio.play('scuff',GAIT.said==='turn'?1:.7);
  if(paneAge>=0)paneTick(dt);
  stageTick();
  slabTick(dt);if(room.winds||trial||encore||works&&(works.vents.length||works.rays)||warmWind())updraftTick(dt);if(room.windchimes)trialTick(dt);if(encore)encoreTick(dt);
  if(far&&room.doors.some(lingers)){                                   // (v5.0) the first time the keeper comes near, the roots draw back
    const bx=hero.body.x+5,by=hero.body.y+18;
    for(const d of room.doors)if(lingers(d)&&(d.side==='up'?Math.abs(d.x-bx)<72&&by-d.y<170:Math.abs(d.x-bx)<150&&by>FLOOR-60)){drawnBack.add(d.to);audio.play('dark-hold');}
    living.gate(free,true);
  }
  living.update(dt,hero.body,hero.vx,hero.vy,PICTURE);
  for(let i=0;i<lampAge.length;i++)if(!night||lampLit[i])lampAge[i]+=dt;
  // A grounded point becomes a near-bank rescue only when the entire body is on a broad ledge.
  if(hero.grounded&&hurt<=0&&!(room.works?.stern&&hero.body.y+18===FLOOR)){   // (v6.0: at the pane the floor under the ledges is no footing that was won)
    safeTicks++;
    if(safeTicks>10&&!(works&&works.rays&&onLeaves(works.rays,hero.body.x+5,hero.body.y+18))&&!(works&&works.dark&&onDark(works.dark,hero.body.x+5,hero.body.y+18))&&world.collideRect(hero.body.x-8,hero.body.y+19,1,1)&&world.collideRect(hero.body.x+18,hero.body.y+19,1,1)&&(hero.body.y+18!==FLOOR||pits.every(p=>p.way||hero.body.x+5<p.x-40||hero.body.x+5>p.x+p.w+40)))safe=[hero.body.x,hero.body.y];   // (never the very lip of the thorns: the balance bot)
    // (v3.9, the map bot) on the road home a ledge is firm ground too: a fall past it does not cost the whole pit again
    else if(room.way&&safeTicks>4&&room.platforms.some(g=>g.kind==='ledge'&&Math.abs(hero.body.y+18-g.y)<2&&hero.body.x>=g.x+4&&hero.body.x+10<=g.x+g.w-4))safe=[hero.body.x,hero.body.y];
  }else safeTicks=0;
  if(works&&works.water&&works.water.own&&hero.swimming&&hero.body.y>288){hero.body.place(hero.body.x,288);hero.vy=Math.min(0,hero.vy);}   // (v5.8: its bed is near: one who dives stays over it)
  if(hero.body.y>316&&transitionTime<=0)damage(hero.body.x,true);
  for(let i=0;i<gemTaken.length&&!duel;i++){
    if(gemTaken[i]||gemHeld())continue;
    const g=gemAt[i];
    if(Math.abs(hero.body.x+5-g[0])<14&&Math.abs(hero.body.y+7-g[1])<21&&inReach(works,g)){gemTaken[i]=true;save.gems.push(gemIds[i]);if(asleep)syncGentle();audio.play('gem');spawnFx('collect',g[0],g[1]+34);persist();syncHud();}
  }
  // The story follows the light: what can be remembered here changes with the shards carried and when the room wakes.
  const sig=(asleep?shardsHeld(save):0)*4+(darkTarget<=0?2:0)+(save.ended?1:0);
  if(sig!==storySig){storySig=sig;syncStory();}
  for(let i=0;i<roomMemories.length&&!duel;i++){
    const m=roomMemories[i];
    if(Math.abs(hero.body.x+5-m.x)<12&&Math.abs(hero.body.y+9-m.y)<26){remember(m);break;}
  }
  if(echo){
    // the echo brightens when the keeper is near, turns to look, and in a dark room is seen only by a light
    const ex=hero.body.x+5-echo.x,d=Math.hypot(ex,hero.body.y+9-(echo.y-9));
    echoGlow+=((d<48?1:0)-echoGlow)*.08;
    if(ex<-12)echoFace=-1;else if(ex>12)echoFace=1;
    let vis=1;
    if(night&&darkTarget>0){
      vis=Math.max(0,Math.min(1,(sight+6-d)/24));
      for(let i=0;i<lampLit.length;i++)if(lampLit[i])vis=Math.max(vis,Math.min(1,(LAMP_SAFE-Math.hypot(room.lamps[i][0]-echo.x,room.lamps[i][1]-(echo.y-9)))/24));
    }
    if(vision&&vision.own)vis=0;                                       // it has stepped into the vision
    echoVis+=Math.max(-.08,Math.min(.08,vis-echoVis));
  }
  if(vision)runVision(dt);
  if(far)farTick(dt);
  // (v4.6) and at a pinwheel or a wheel it only knocks: a click, a sixth of a turn (everyone tries the blade first: the design bot)
  if(works&&attack>=.05&&attack<=.2&&worksHit!==attackSerial&&(knocked=knock(works,p=>bladeReaches(p,hero.body.x,hero.body.y,cutFace),cutFace))){worksHit=metAt=attackSerial;swingHit=true;audio.play(KNOCKS[knocked]||'works-knock');if(knocked==='mirror')trauma=Math.max(trauma,.5);}
  // the water that was sent on is heard far off, louder toward it, until its own channel has been crossed
  if(FAR_WATER[currentRoom]&&save.works.includes('flow')&&!save.works.includes('aqueduct:0')&&(farWater-=dt)<=0){farWater=1.5;audio.play('works-far',FAR_WATER[currentRoom]*(.6+.4*hero.body.x/room.width));}
  murmur(dt);
  // The blade reaches a lantern (the same window in which it cuts). In the long night it kindles one that is out; any
  // lantern it strikes swings on its chain, on either journey. One stroke moves a lantern once.
  if(attack>=.05&&attack<=.2)for(let i=0;i<lampHit.length;i++){
    if(lampHit[i]===attackSerial||!bladeReaches(room.lamps[i],hero.body.x,hero.body.y,cutFace))continue;
    lampHit[i]=metAt=attackSerial;
    const was=!night||lampLit[i];
    if(!was)kindle(i);
    swingHit=true;                                                   // (a lantern struck is not a stroke into air)
    if(far&&!was&&!lampLit[i])continue;                                // (no fire to spare: the lantern is not struck)
    living.strike(i,cutFace,!was&&lampLit[i]);                   // wide for the one that just caught
    if(was){audio.play('clink');living.impact(room.lamps[i][0],room.lamps[i][1],30,120);}
  }
  const windTurns=!!works&&asking(works);             // (v5.8: while a pinwheel turns nothing on this ground goes for anyone: the way of a puzzle is its own)
  for(const e of enemies){                                             // (v5.7: what each of the new ones says is its own)
    if(e.gloom){updateGloom(e,dt);continue;}
    if(e.hp<=0)continue;
    const said=stepFoe(e,dt,{x:hero.body.x+5,y:hero.body.y+9,vx:hero.vx,vy:hero.grounded?0:hero.vy,stands:hero.grounded,busy:windTurns,hidden:windTurns||hides()||hurt>1.2||transitionTime>0||entered<.9||!!(truth||finale||vision)},time,e.kind==='dart'?stuckIn:null);
    if(said&&FOE_SOUND[e.kind]){const id=e.kind==='hang'&&said==='notice'?'':FOE_SOUND[e.kind][said]||(said==='notice'?'foe-notice':'');if(id)audio.play(id);if(said==='stuck'||said==='bonk'){trauma=1.4;living.impact(e.x,e.y-4,30,160);burst(e.x,e.y-4,said==='stuck'?0xd8b373:0xa5d7bd,6);}
      if(e.kind==='hang'&&said==='stuck'&&works&&ring(works,e.x,e.ground)==='ring')audio.play('plate-ring');}   // (v5.8) bronze on bronze
    else if(said&&(e.kind!=='pod'||said==='notice')){if(said==='windup'&&e.rise)audio.play('foe-leap-tell');else audio.play(said==='notice'?'foe-notice':e.kind==='dart'?said==='windup'?'glass-tell':said==='lock'?'glass-lock':said==='stuck'?'glass-stick':'glass-dive':e.kind==='bellow'?said==='windup'?'bellow-in':'bellow-out':said==='windup'?'foe-windup':'foe-lunge');}
    if(e.kind==='pod'&&said==='windup'){audio.play('pod-swell');}
    if(e.kind==='pod'&&said==='lunge'){seeds.push(seedOf(e));audio.play('pod-spit');burst(e.x+e.face*3,e.y-16,0xe6cf95,5);}
    if(said==='windup')e.bit=false;
    // (one that has had the keeper on its way has no strength left for the glass: it only rings)
    if(said==='stuck'&&e.kind==='dart'&&e.bit&&inJar(works,e.x,e.y)){works.jar.age=0;audio.play('clink');}
    else if(said==='stuck'&&e.kind==='dart'&&inJar(works,e.x,e.y)&&breakJar(works)){
      const j=works.jar;if(!save.works.includes(j.own)){save.works.push(j.own);persist();}rlog.mark('works',time,j.own);audio.play('ring-chord');hitstop=Math.max(hitstop,5);trauma=Math.max(trauma,1.4);
      burst(j.x+12,j.y+8,0xe6fff0,22);burst(j.x+12,j.y+16,0xbcd6d4,14);spawnFx('spark',j.x+12,j.y+14);
    }
    if(said==='stuck'&&e.kind==='dart'){living.impact(e.x,e.y,22,160);burst(e.x,e.y,0xbcd6d4,6);}
    const dx=e.x-(hero.body.x+5),dy=(e.fly?e.y:e.kind==='hang'?e.y-12:e.y-7)-(hero.body.y+9);
    if(buried(e))continue;                                             // (the blade goes over a mound)
    if(attack>=.05&&attack<=.2&&e.hitSerial!==attackSerial&&inCut(dx,dy)&&shielded(e,cutFace)){
      const was={x:e.x,y:e.y,state:e.state};e.hitSerial=attackSerial;pushFoe(e,cutFace);landed(e,'shell',was,e.y-7);audio.play('clink');hero.vx=-cutFace*90;
    }else if(attack>=.05&&attack<=.2&&e.hitSerial!==attackSerial&&inCut(dx,dy)){
      const was={x:e.x,y:e.y,state:e.state};e.hitSerial=attackSerial;if(e.kind!=='bellow')e.hp--;staggerFoe(e,cutFace);
      landed(e,e.hp<=0?'last':'hit',was,dy+hero.body.y+9,e.hp<=0?()=>undone(e,was):null);audio.play('hit');living.impact(e.x,e.y-6,26,140);
      if(e.hp<=0&&health<heartsOf(save)){health++;syncHud();}
    }else if(e.state==='lunge'&&Math.abs(dx)<(e.kind==='hang'?13:17)&&Math.abs(dy)<(e.kind==='skim'?14:19)&&!dashTick&&e.kind!=='pod'&&e.kind!=='bellow'&&!restful(e,hero.body.x+5)&&!(stomp===2&&Math.abs(dx)<=15)){e.bit=true;damage(e.x);}   // (only the leap hurts, and it is always told: the balance bot)
  }
  if(seeds.length)seedTick(dt);
  if(room.bell&&!asleep)tollTick(dt);
  if(room.nest)nestTick(dt);
  if(room.hollow)towerTick(dt);
  if(duel){near=null;duelTick(dt,input);}else if(toll){near=null;}else interactions(input);   // (no door, rest or echo in the duel: Codex)
  if(meet)meetTick(dt);
  if(glimpseIn>0&&(glimpseIn-=dt)<=0)showGlimpse();
  if(glimpse&&(glimpse.t+=dt)>=2.6)glimpse=null;
  if(glimpse&&glimpse.t<2&&(Math.abs(hero.body.x+5-glimpse.x)<36||attack>0))glimpse.t=2;   // (the art bot: come within 36 px, or cut, and he is gone)
  tapStone();
  cam.update(dt,hero.body);shake();
}
/** (v4.6, docs/decisions/0036) What the wind's step moves here (works.js has its rules): what it does is heard, and what it
 *  opens for good is kept. Nothing is said of how. */
/** The wind goes round in the sails and comes back to the keeper: in the air, too, the next step is theirs again (Gemini). */
/** How well the sent-on water is heard from the rooms between (0..1). */
const FAR_WATER={garden:.45,atrium:1,culvert:.6};
/** A room's name as it is now. */
const nameOf=(id,label)=>WORLD[id]?.flowing&&save.works.includes('flow')?WORLD[id].flowing:label;
function airGiven(){
  dashUsed=false;dashCool=Math.min(dashCool,.2);if(hero.grounded)return;
  // the wind comes back to the one it left: it is seen on the keeper, for as long as it can be used in the air (the design bot)
  windBack=true;audio.play('works-back');burst(hero.body.x+5,hero.body.y+10,COLORS.mint,12);
}
let windBack=false,wingbeat=false,rootBeat=0,loneHum=0;
/** (v4.7, docs/decisions/0037) The bell's last stroke, on its way through this room: s since it set out, or -1. */
const strokeIn=()=>!ROOTS[currentRoom]||!trembling(save)||room.lone&&save.broken.includes(currentRoom+':lone')?-1:works&&!works.still?works.mute?-1:works.beat:rootBeat;
function tremorTick(dt){
  const R=ROOTS[currentRoom];if(strokeIn()<0)return;
  if(!(works&&!works.still)){rootBeat+=dt;if(rootBeat>=TREMOR.period){rootBeat-=TREMOR.period;stroke(R);}}
  if(room.lone&&(loneHum-=dt)<=0){loneHum=1.8;if(Math.abs(room.lone[0]-hero.body.x-5)<300)audio.play('shard-lone');}
}
const FOE_SOUND={skim:{windup:'skim-tell',lunge:'skim-slide',bonk:'skim-bonk'},hang:{windup:'hang-tell',stuck:'hang-drop'},mole:{windup:'mole-tell',lunge:'mole-pop',dig:'mole-dig'}};
/** (v5.6) A region is heard now and then, never on a beat: only by day, and never over what has a voice of its own here. */
function murmur(dt){
  const M=night||duel||toll||vision||transitionTime>0?null:MURMUR[regionOf(room)];
  if(!M||regionOf(room)==='bell'&&strokeIn()>=0||(murmurT-=dt)>0)return;
  murmurT=M[1]+(M[2]-M[1])*((murmurs++*.618)%1);audio.play(M[0]);
}
function stroke(R){
  if(transitionTime<=0&&!toll)audio.play('bell-pulse',R.deep);
  if(room.theme==='belfry')living.ring();if(slabs.length&&slabOn==='')slabStir=.8;   // (what is cracked shakes with it)
}
/** The shard that rings by itself is stilled as the great one will be: from above. */
function stillLone(mid,feet){
  const L=room.lone;if(!L||!trembling(save)||save.broken.includes(currentRoom+':lone')||feet!==L[1]||Math.abs(mid-L[0])>LONE_REACH)return;
  save.broken.push(currentRoom+':lone');persist();rlog.mark('works',time,currentRoom+':lone');audio.play('shard-calm');audio.hush(true,.4,-5);loneHush=1.2;burst(L[0],L[1]-10,0xf2c680,16);
}
let loneHush=0,hushed=null;
/**
 * The light that is laid down (v6.8, docs/decisions/0069; dark.js has its rules). One key works it: with nothing near, at once; beside a thing
 * the tap is still for the thing, and holding it (LAMP_HOLD s) is for the lantern. By day and in the morning, in the garden: at night, on the
 * far road and in a duel it stays on the back.
 */
const lamp=createLamp(),LAMP_HOLD=.35;let lampHold=-1,lampNote=0,unseenK=0;
const mayLay=()=>can(save,'lantern')&&!asleep&&!duel&&!toll&&!meet&&!truth&&!finale&&!homeward(save)&&!FAR[currentRoom]&&!room.way&&transitionTime<=0;
function workLamp(){
  const did_=pressLamp(lamp,hero.body.x+5,hero.body.y+18);if(!did_)return;
  audio.play(did_==='lay'?'lamp-lay':'lamp-call');did('interact');lampNote=0;
  if(did_==='call'){burst(lamp.x,lamp.y,0xffe6ad,5);if(lamp.ember)audio.play('ember-stays');}
}
/** Is what stands near asked now? (The tap is answered when it is let go of, for it may still become a hold.) */
function lampKey(input){
  const press=input.pressed('interact');
  if(press&&!lamp.held){lampHold=-1;workLamp();return false;}          // (away, it is called before anything else is asked)
  if(!mayLay()){lampHold=-1;return press;}
  if(!near){lampHold=-1;if(press)workLamp();return false;}
  if(press){lampHold=0;return false;}
  if(lampHold<0)return false;
  if(!input.down('interact')){lampHold=-1;return true;}
  if((lampHold+=1/60)>=LAMP_HOLD){lampHold=-1;workLamp();}
  return false;
}
const shadesNow=()=>works?stoneOf(works):room.platforms.filter(p=>!p.oneWay&&!p.see).map(p=>[p.x,p.y,p.w,p.h]);
/** In the dark places nobody sees a keeper on whom no light falls. */
const shone=()=>{const x=hero.body.x+5,y=hero.body.y+9,S=shadesNow();return works&&works.dark?shoneOn(works.dark,x,y,S):litAt(lamp,x,y,S);};
const hides=()=>!!room.shade&&!lamp.held&&!shone();
function lampTick(dt){
  if(!lamp.held&&!lamp.back&&!mayLay()&&transitionTime<=0){lamp.back=true;lamp.by=null;}
  lamp.sparks=can(save,'ember');const was=lamp.ember,said=runLamp(lamp,works,room,hero,dt);if(was&&!lamp.ember)audio.play('ember-fades');
  if(said==='lands'){audio.play('lamp-land');living.impact(lamp.x,lamp.y+DARK.rest,16,80);}
  else if(said==='home'){audio.play('lamp-home');lampNote=.3;}
  else if(said==='far')audio.play('lamp-call');
  lampNote=Math.max(0,lampNote-dt);
  unseenK+=((lamp.held||shone()?0:1)-unseenK)*.16;
}
/** The mother of the cold nests (nest.js). `brood`: she, in her room, asleep until the keeper has come far enough in; `on`: the fight; `warm`: s
 *  since the light was given her. What is kept between two attempts: the nests that have closed. */
let brood=null,nestShut=0,nestKept={done:0,spent:[false,false,false]};
const fighting=()=>!!brood&&brood.on&&!brood.m.over||!!tower&&tower.on&&!tower.h.over,NEST_MOOD=['nest1','nest2','nest3'];
function callBrood(){
  const N=room.nest;brood=null;nestShut=0;if(!N)return;
  const m=createMother(N,(ticks*7919^0x5bd1e995)>>>0||1);brood={m,on:false,t:0,warm:-1,hit:-1};
  if(save.works.includes(N.own)){Object.assign(m,{state:'warm',over:true,x:N.nests[1][0],y:N.nests[1][1]-14,nest:1});brood.warm=99;}
  else if(nestKept.done>=N.nests.length){Object.assign(m,{state:'bound',t:9,over:true,done:nestKept.done,spent:nestKept.spent.slice(),nest:nestKept.at,x:N.nests[nestKept.at][0],y:N.nests[nestKept.at][1]-14});brood.on=true;}   // (tired out, and left without the light: she waits)
  else Object.assign(m,{done:nestKept.done,spent:nestKept.spent.slice(),fury:nestKept.done||1});
}
function startNest(){
  brood.on=true;brood.t=0;if(vision)endVision();save.checkpoint=[room.checkpoint[0]-5,room.checkpoint[1]-18];persist();
  $('prompt').hidden=true;lastPrompt='';near=null;hideHeading();wakeMother(brood.m);audio.play('mother-wakes');trauma=1.6;living.impact(brood.m.x,FLOOR,220,200);
  hurt=Math.max(hurt,.6);syncMood();
}
const MOTHER_SOUND={'mother-sees':'mother-coo','mother-takes':'mother-take','mother-sits':'mother-sit','mother-startles':'mother-start','mother-draws':'mother-draw','mother-dives':'mother-dive','mother-shakes':'mother-shake','mother-tosses':'mother-draw','mother-breaks':'mother-wakes','mother-misses':'mother-start','mother-tears':'mother-tear'};
function nestTick(dt){
  if(!brood)return;const N=room.nest,B=brood,M=B.m,b=hero.body,hx=b.x+5,hy=b.y+9;B.t+=dt;
  if(B.warm>=0){if(B.warm<90)B.warm+=dt;nestShut=Math.max(0,nestShut-dt*1.6);return;}
  if(!B.on){if(can(save,'lantern')&&hero.grounded&&entered>.6&&transitionTime<=0&&!truth&&!vision&&hx<N.wake)startNest();return;}
  nestShut=M.over?Math.max(0,nestShut-dt*1.6):Math.min(1,nestShut+dt*2.2);
  for(const e of stepMother(M,dt,{x:hx,feet:b.y+18},lamp,works.dark.beds,shadesNow())){
    const y=e.type;if(MOTHER_SOUND[y])audio.play(MOTHER_SOUND[y]);
    if(y==='mother-lands'){audio.play('land');audio.play('mother-soft');trauma=Math.max(trauma,1.6);living.impact(e.x,FLOOR,70,260);burst(e.x,FLOOR-4,0x8eaa8a,10);}
    else if(y==='mother-tosses')burst(M.x,M.y,0xffe6ad,5);
    else if(y==='mother-breaks'){trauma=1.2;burst(e.x,e.y,0x8eaa8a,12);}
    else if(y==='mother-tears'){trauma=1.8;burst(e.x,e.y,0x8eaa8a,14);}
    else if(y==='feather-lands')audio.play('mother-feather');
    else if(y==='mother-bound'){
      audio.play('mother-bound');hitstop=Math.max(hitstop,6);trauma=2.4;living.impact(e.x,e.y+20,120,240);rings.push({x:e.x,y:e.y,r0:8,r1:74,life:.6,max:.6,w:1,a:.8,c:0x8eaa8a});
      nestKept={done:M.done,spent:M.spent.slice(),at:M.nest};if(health<heartsOf(save)){health++;syncHud();}if(!M.over)syncMood();
    }else if(y==='mother-calm'){audio.hush(true,.4,-13);hurt=Math.max(hurt,2);rlog.mark('works',time,'mother-calm');}
  }
  if(attack>=.05&&attack<=.2&&B.hit!==attackSerial&&inCut(M.x-hx,M.y-hy)){const met=motherCut(M,()=>true);if(met){B.hit=metAt=attackSerial;swingHit=true;hitstop=Math.max(hitstop,2);audio.play(met==='up'?'mother-start':'mother-soft');burst(M.x,M.y,0xcbc5a7,6);}}
  if(M.over){if(!lamp.held&&!lamp.back&&!lamp.by&&lamp.vy===0&&Math.hypot(lamp.x-M.x,lamp.y-M.y)<46)warmNest();return;}
  if(hurt<=0&&!dashTick){const h=motherHurts(M,hx,hy);if(h)damage(h[0]);}
}
/** What she looked for in the lantern: it is given her, and nothing is lost by it. */
function warmNest(){
  const B=brood,M=B.m,own=room.nest.own;if(!B||B.warm>=0)return;B.warm=0;M.state='warm';near=null;
  if(!save.works.includes(own))save.works.push(own);nestKept={done:0,spent:[false,false,false]};health=heartsOf(save);rlog.mark('works',time,own);persist();syncHud();
  if(!lamp.held){lamp.back=true;lamp.by=null;}
  audio.play('lamp-home');audio.play('mother-coo');audio.hush(false,3);if(works.dark)settleDark(works.dark);syncMood();
  rings.push({x:M.x,y:M.y,r0:8,r1:170,life:1.4,max:1.4,w:1,a:.85,c:0xffe6ad});living.impact(M.x,M.y,240,220);
  notify('THE NEST IS WARM','둥지에 온기가 돌아왔어요','어둠 속 뿌리들이 조용히 길을 내어 줘요.',5);
}
/**
 * The empty lighthouse (v6.9, docs/decisions/0070; hollow.js and beam.js have its rules). `tower`: its lamp, in its room; `on`: it is awake;
 * `warm`: s since it was given an ember. What is kept between two attempts: the weights that are cut loose.
 */
let tower=null,towerKept=0;
/** s after which the lamp gives something back. */
const EMBER_FALLS=2.6;
const HOLLOW_MOOD=['hollow1','hollow2','hollow3'];
function callTower(){
  const N=room.hollow;tower=null;if(!N||!works||!works.dark)return;
  const done=save.works.includes(N.own),h=createHollow(N,done?N.weights.length:towerKept);tower={h,on:false,t:0,warm:done?99:-1,hit:-1,fall:9,x:0,y:0};
  if(done)h.over=true;else works.dark.stage=h.stage;
}
function startTower(){
  const T=tower;T.on=true;T.t=0;if(vision)endVision();save.checkpoint=[room.checkpoint[0]-5,room.checkpoint[1]-18];persist();
  $('prompt').hidden=true;lastPrompt='';near=null;hideHeading();wakeHollow(T.h,works.dark.beams[0]);audio.play('hollow-wakes');trauma=1.2;hurt=Math.max(hurt,.6);syncMood();
}
/** The light burns whoever carries it: it falls out of their hands. */
function scorched(x){
  if(hurt>0||transitionTime>0)return;audio.play('beam-burns');burst(hero.body.x+5,hero.body.y+6,0xffe6ad,9);
  if(lamp.held)Object.assign(lamp,{held:false,back:false,x:hero.body.x+5,y:hero.body.y+18-DARK.lay,vy:0,age:0,by:null});
  damage(x);
}
function towerTick(dt){
  const T=tower,H=T&&T.h;if(!T)return;const D=works.dark,B=D.beams[0],N=room.hollow,hx=hero.body.x+5,hy=hero.body.y+9;T.t+=dt;T.fall+=dt;
  if(T.warm>=0){if(T.warm<90)T.warm+=dt;return;}
  if(!T.on){if(can(save,'lantern')&&hero.grounded&&entered>.6&&transitionTime<=0&&!truth&&!vision&&hx>N.wake)startTower();return;}
  for(const y of stepHollow(H,dt,{x:hx,y:hy},lamp,D,shadesNow())){
    if(y==='hollow-winds')audio.play(y);
    else if(y==='hollow-flares'){audio.play(y);trauma=Math.max(trauma,1.4);}
    else if(y==='hollow-rests')audio.play(y);
    else if(y==='hollow-burns'){if(!dashTick)scorched(B.x);}   /* who dashes through is not hurt while they dash */
  }
  if(attack>=.05&&attack<=.2&&T.hit!==attackSerial&&H.stage<N.weights.length){
    const [x,y]=N.weights[H.stage];
    if(cutHollow(H,D,(u,v)=>inCut(u-hx,v-hy))){
      T.hit=metAt=attackSerial;swingHit=true;T.fall=0;T.x=x;T.y=y;towerKept=H.stage;audio.play('hollow-cut');hitstop=Math.max(hitstop,6);trauma=2.2;burst(x,y,0xd8b373,14);living.impact(x,y+20,120,240);
      if(health<heartsOf(save)){health++;syncHud();}rlog.mark('works',time,'hollow-'+H.stage);syncMood();
    }}
  if(onRim(H,lamp))kindleTower();
}
/** What it looked for: an ember of the lantern stays, and nothing is lost by it. */
function kindleTower(){
  const T=tower,own=room.hollow.own;if(!T||T.warm>=0)return;T.warm=0;T.h.over=true;near=null;hurt=Math.max(hurt,2);
  if(!save.works.includes(own))save.works.push(own);towerKept=0;health=heartsOf(save);rlog.mark('works',time,own);persist();syncHud();
  if(!lamp.held){lamp.back=true;lamp.by=null;}
  settleDark(works.dark);audio.play('lamp-home');audio.play('hollow-warm');audio.hush(false,3);syncMood();
  const [x,y]=room.hollow.rim;rings.push({x,y:y-34,r0:8,r1:190,life:1.6,max:1.6,w:1,a:.8,c:0xffe6ad});burst(x,y-30,0xffe6ad,18);living.impact(x,y,240,160);
  notify('THE HOLLOW BEACON WARMS','빈 등대에 불씨가 머뭅니다','주인을 찾던 빛줄기가 조용히 가라앉고, 낡은 등잔이 오랜만에 숨을 쉬어요.',5);
}
const loseStand=()=>tower&&tower.on&&!tower.h.over?loseNest(true):loseNest();
function loseNest(high=false){
  fallen++;rlog.mark('fall',time,currentRoom);audio.play('hurt');audio.play('duel-reset');burst(hero.anim.x,hero.body.y+8,0xceb284,15);
  const at=save.checkpoint;takeLamp(lamp);if(high){rewindWorks();callTower();}else callBrood();
  hero.place(at[0],at[1]);hero.facing=-1;hero.vx=0;hero.vy=0;hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=0;hero.anim.vy=0;hero.anim.facing=-1;hero.anim.grounded=hero.body.onGround;resetExplorer(hero.body.x+5,hero.body.y+18,-1);
  resetCuts();health=heartsOf(save);hurt=1.5;attack=0;dash=0;dashCool=0;stomp=0;stompT=0;stompLag=0;airJump=false;dashUsed=false;airTicks=0;jumpedOff=false;hitstop=0;trauma=0;safe=[...at];safeTicks=0;foldLeaf(true);
  app.input.reset();touchActions.clear();syncHud();cam.snap(hero.body);syncMood();persist();
  if(high)tell('다시, 한 걸음',towerKept?'끊긴 추는 그대로예요.':'등이 아직 누군가를 찾고 있어요.');
  else tell('다시, 한 걸음',nestKept.done?'닫힌 둥지는 그대로예요.':'둥지가 아직 식어 있어요.');
}
/** Six times too late: what turns or stands does so a little longer, and nobody is told. */
function lateAgain(){if(++worksShut===6&&!room.works.stern)easeWorks(works);}
/** (v6.0) Back from the thorns, where nothing is won for good: the works stand as they stood, and so does what the keeper carried of them.
 *  One more time too late is counted, and the help that was given stays given. */
function rewindWorks(){
  takeLamp(lamp);unmountWorks(works,world);works=createWorks(currentRoom,room,save,lamp);mountWorks(works,world);
  if(++worksShut>=6&&!room.works.stern)easeWorks(works);
  foldLeaf(true);hero.lift=null;leafGrace=0;windNear=null;
  windBack=false;wingbeat=false;hushed=null;stompT=0;stompLag=0;dashCool=0;airTicks=0;jumpedOff=false;
}
function worksTick(dt,dashing,start){
  if(works.buds.length&&!works.still&&!trembling(save))works.still=true;
  works.gust=gustState===2&&room.breaks?room.wind||-1:0;works.breath=breathOf;
  const E=runWorks(works,world,hero,dt,{dash:dashing,start,flap:wingbeat,wings:!airJump&&can(save,'double')}),b=hero.body;wingbeat=false;
  if(start||hero.grounded||hero.swimming)windBack=false;if(hushed&&(hushed.t+=dt)>.7)hushed=null;
  for(const e of E){
    if(e.type==='vane'&&works.vanes[e.i].gust){if(Math.abs(works.vanes[e.i].x-b.x)<270)audio.play('works-vane',0);}
    else if((e.type==='open'||e.type==='close'||e.type==='vane-tick')&&works.vanes.some(v=>v.gust)){if(e.type!=='vane-tick'&&works.shutters.some(s=>Math.abs(s.x-b.x)<270))audio.play(e.type==='open'?'works-open':'works-shut');}   // (the land's own wind opens it over and over: heard only near it, and never late)
    else if(e.type==='vane'){if(!e.blown)airGiven();if(e.first)audio.play('works-vane',works.vanes.filter(v=>v.left>0).length-1);burst(works.vanes[e.i].x,works.vanes[e.i].y,0xc9ecd6,8);}
    else if(e.type==='vane-tick')audio.play('works-tick',1-e.k);
    else if(e.type==='dry')audio.play('works-dry');
    else if(e.type==='vent-open'){const [a,b,,y]=works.vents[e.i].wind;audio.play('works-open');audio.play('updraft',1);for(let k=0;k<3;k++)burst(a+(b-a)*(k+.5)/3,y-4,0x5b8ea0,2);}
    else if(e.type==='vent-shut')audio.play('works-shut');   // (its grille shuts with it, and that is what counts as one time too late)
    else if(e.type==='open')audio.play('works-open');
    else if(e.type==='close'){audio.play('works-shut');rlog.mark('works',time,e.id+'-shut');if(e.wind&&!works.again)lateAgain();}   // (six times too late: they spin a little longer, and nobody is told)
    else if(e.type==='free'){if(!save.works.includes(e.id)&&!e.id.startsWith('depths')){save.works.push(e.id);persist();}audio.play('works-open');rlog.mark('works',time,e.id);}
    else if(e.type==='wheel'){audio.play('works-wheel');trauma=Math.max(trauma,.6);burst(works.wheels[e.i].x,works.wheels[e.i].y+8,0x8eaa8a,10);}
    else if(e.type==='flow'){save.works.push('flow');persist();audio.play('works-flow');trauma=3.2;rlog.mark('works',time,'flow');for(let k=0;k<4;k++)burst(664-k*8,works.water.s-2,0xc9ecd6,8);}
    else if(e.type==='sail'||e.type==='push')audio.play('works-sail');
    else if(e.type==='loose')audio.play('works-loose');
    else if(e.type==='bud'){if(!works.full)audio.play('bud-bloom');burst(works.buds[e.i].x,works.buds[e.i].y,0xe6fff0,6);}
    else if(e.type==='full'){audio.play('bud-bloom');rlog.mark('works',time,'full');}
    else if(e.type==='beam-burns')scorched(e.x);
    else if(e.type==='beam-heat')audio.play('beam-heat',.55+.44*e.beam.heat/BEAM.warm);
    else if(e.type==='beam-sees'||e.type==='beam-loses'){if(Math.hypot(e.x-b.x,e.y-b.y)<420)audio.play(e.type);}
    else if(e.type==='leaves-open'||e.type==='leaves-shut'){if(Math.abs(e.x-b.x)<330)audio.play(e.type==='leaves-open'?'ray-leaves':'ray-wither');}
    else if(/^(roots|walker|bird)-/.test(e.type)){const d=Math.abs(e.x-b.x);if(d<330)audio.play(e.type,d<170?0:.5);if(e.type==='walker-stone')burst(e.x,e.y+4,0x829b91,5);else if(e.type==='roots-grow')burst(e.x,e.y,0x9c9b82,2);}
    else if(e.type==='leaves')audio.play('ray-leaves');
    else if(e.type==='wither')audio.play('ray-wither');
    else if(e.type==='steam'){audio.play('updraft',1);for(let k=0;k<4;k++)burst(e.x-12+k*8,e.y-6,0xc9ecd6,3);}
    else if(e.type==='dawn'){if(!save.works.includes(e.id)){save.works.push(e.id);persist();}rlog.mark('works',time,e.id);audio.play('truth-lights');audio.play('works-flow');trauma=2.4;}
    else if(e.type==='eater-gone')burst(e.x,e.y,0x5b8ea0,8);
    else if(e.type==='bud-shy')audio.play('bud-quiver');
    else if(e.type==='bud-lean')audio.play('works-knock');
    else if(e.type==='bud-shut')audio.play('bud-shut');
    else if(e.type==='sap')audio.play('sap-flow');
    else if(e.type==='tremor')stroke(ROOTS[currentRoom]);
    else if(e.type==='plate-soft')audio.play('plate-tap');
    else if(e.type==='plate-stir'){if(works.plates.some(p=>p.back&&Math.abs(p.x-b.x-5)<300))audio.play('shard-lone');}
    else if(e.type==='stone'){audio.play('stone-rise',e.i);burst(e.x,FLOOR-3,0x5c7b7d,4);}
    else if(e.type==='stone-down')audio.play('stone-sink',e.i);
    else if(e.type==='hush'){audio.play('ring-cancel');rlog.mark('works',time,'hush');hushed={x:e.x,y:e.y,t:0};}
    else if(e.type==='chord')audio.play('ring-chord');
    else if(e.type==='miss'){audio.play('ring-miss');lateAgain();}
    else if(e.type==='stays'){audio.play('stone-rise',3);rlog.mark('works',time,'stays');}
    else if(e.type==='bump'&&e.v>90){audio.play('land');trauma=Math.max(trauma,.8);}
  }
  // (v4.8) what sleeps on its back's strength is thrown over when the ground rings under it
  for(const q of works.rings)if(q.y>FLOOR)for(const e of enemies)if(e.hp>0&&!e.fly&&!e.gloom&&e.y===FLOOR&&Math.abs(e.x-q.x)<8&&(q.met??=new Set()).size<9&&!q.met.has(e)){q.met.add(e);if(flipFoe(e)){audio.play('stomp-bounce');burst(e.x,e.y-4,0x5b8ea0,6);}}
  const A=works.water;
  if(A&&A.v){if((worksSay-=dt)<=0){worksSay=.24;const h=(A.low-A.s)/(A.low-A.high||1);audio.play('works-water',A.v<0?Math.min(.999,h):h-1);}}
  if(A&&hero.swimming&&Math.abs(hero.vx)>30&&ticks%14===0)burst(b.x+5,A.s,0x8eaa8a,2);
}
/** (v4.0) What the glasswing sticks in: the room's own stone and its ledges, from any side. */
const stuckIn=(x,y)=>inJar(works,x,y)||!!world.collideRect(x-1,y-1,2,2)||room.platforms.some(p=>p.oneWay&&x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h);
/** (v6.7) Where the light has come down through the roof, what it warms rises: the winds of this room then, or null. */
const warmOf=new WeakMap();
function warmWind(){const w=room.warm;if(!w||!save.works.includes(w[4])||asleep)return null;let l=warmOf.get(w);if(!l)warmOf.set(w,l=[...(room.winds||[]),w.slice(0,4)]);return l;}
/** The columns of wind that blow in this room now. */
const windsNow=()=>{
  if(trial)return trialWinds(trial,room.columns);if(encore)return encore.winds;const own=warmWind()||room.winds||NO_WINDS,air=works&&works.air;if(!air||!air.length)return own;
  if(airOf!==air){airOf=air;airAll=[...own,...air];}return airAll;   // (v5.10) and what rises out of the grates that stand open
};
/** The hand on the pane: what comes through it, one line, and for one who called him his voice after it. The glass stays clear until the keeper has left. */
function paneTick(dt){
  paneAge+=dt;paneNear=Math.max(0,Math.min(1,paneNear+(hero.body.x<136?dt*3:-dt*3)));TOUCH.on=paneAge<7&&Math.abs(hero.vx)<1&&Math.abs(hero.body.x+5-room.pane[0])<20&&hero.facing<0;const open=story.choice==='open';
  if(!paneSaid&&paneAge>=1.4){paneSaid=1;notify('THE OUTER PANE',room.name,PANE[open?'open':'answer'],6.4,2);}
  if(paneSaid===1&&story.named&&paneAge>=7.9&&Math.abs(hero.body.x-room.pane[0])<90){paneSaid=2;audio.play('truth-lights');notify('A VOICE FROM THE BEACON',IAN.named,PANE.named,6,2,'ian');}
}
/** The still picture for where the keeper is; a few units to spare at the seam, so that it does not go to and fro. */
function stageTick(blend=.9){
  if(!room.views||viewLock&&stage<0)return;
  const x=hero.body.x+5,i=room.views.findIndex(v=>x>=v[0]);if(i===stage||i<0)return;
  if(stage>=0&&Math.abs(x-room.views[Math.min(i,stage)][0])<10)return;
  stage=i;const [,a,b]=room.views[i],[y0,y1]=room.viewY;lockView(a,b,{y0,y1,blend,stage:true});
}
const NO_WINDS=[];let encore=null,airOf=null,airAll=null;let windNear=null;
function foldLeaf(quiet=false){if(!gliding)return;gliding=false;hero.lift=null;if(!quiet)audio.play('glide-shut');}
/** (v4.0, docs/decisions/0028) The leaf, asked before the body moves: the jump held after the wings are spent, or held in a
 *  column of wind. In the deep there is no air for it, and the first press there says so. */
function glideTick(dt,input){
  const feet=hero.body.y+18,has=can(save,'glide'),wind=has?windAt(windsNow(),hero.body.x+5,feet):null;
  leafGrace=Math.max(0,leafGrace-dt);
  const o={has,open:gliding,held:input.down('jump')||leafGrace>0&&gliding,down:input.down('down'),grounded:hero.grounded,busy:struck>0||hero.swimming||!!duel||transitionTime>0,spent:airJump,wind,vy:hero.vy};
  let open=mayGlide(o);
  // (it tries, and is pressed shut: with nothing to see it would read as broken. The design bot)
  if(!o.held)leafTried=false;
  if(open&&room.deep){if(hero.vy>0&&!leafTried){leafTried=true;audio.play('glide-shut');burst(hero.body.x+5,hero.body.y-2,0x9fc58b,5);}open=false;}
  if(open&&!gliding){gliding=true;glideAge=0;audio.play('glide-open');burst(hero.body.x+5,hero.body.y+4,0x9fc58b,5);}
  else if(!open&&gliding)foldLeaf(hero.grounded);
  hero.lift=open?liftOf(wind,feet,hero.vy):null;glideAge+=dt;
}
/** The bellowblooms' breath takes the keeper along; an open leaf takes more of it. */
function breathTick(dt){
  let push=0;const x=hero.body.x+5,y=hero.body.y+9;
  for(const e of enemies)if(e.kind==='bellow')push+=breathAt(e,x,y,gliding);
  // one who stands braces at the brink: only those in the air are carried over thorns
  if(push&&hero.grounded&&!stuckIn(x+Math.sign(push)*9,hero.body.y+20))return;
  if(push&&!stomp){hero.body.moveX(push*dt,()=>{});hero.body.updateContacts();hero.anim.x=hero.body.x+5;}
}
/** The breath that goes by a thing that stands still. */
function breathOf(x,y){let push=0;for(const e of enemies)if(e.kind==='bellow')push+=breathAt(e,x,y);return push;}
/** A column of wind is heard before it is reached: one breath after another, quicker the nearer. */
function updraftTick(dt){
  if(transitionTime>0)return;const x=hero.body.x+5,feet=hero.body.y+18;let d=Infinity;
  for(const w of windsNow())d=Math.min(d,Math.hypot(Math.max(0,w[0]-x,x-w[1]),Math.max(0,w[2]-feet,feet-w[3])));
  windNear=d<Infinity?[0,0,0,0,Math.round(d)]:null;
  if((windIn-=dt)<=0){const p=Math.max(0,1-d/180);windIn=.65-.35*p;if(p>.04)audio.play('updraft',gliding&&d===0?1:p*.8);}
}
/** The trial of the five chimes (sky.js has its rules). Once it is won they are only chimes, and ring for anyone. */
function trialTick(dt){
  const x=hero.body.x+5,y=hero.body.y+9,A=room.arena,inside=!!trial&&x>A[0]-(trialView?70:20)&&x<A[1]+(trialView?70:20);
  if(inside!==trialView){trialView=inside;if(inside)lockView(A[0],A[1],{blend:.8});else freeView({blend:.9});syncMood();}
  sealFall+=dt;for(let i=0;i<chimeAge.length;i++)chimeAge[i]+=dt;
  if(trial&&stepTrial(trial,dt,hero.grounded)==='drop'){
    audio.play('sky-chime-drop');rlog.mark('trial',time,'drop-'+(trial.act+1));for(let i=0;i<chimeAge.length;i++)if(i>=trial.rung)chimeAge[i]=99;
  }
  if(attack>=.05&&attack<=.2)for(let i=0;i<room.windchimes.length;i++){
    const [cx,cy]=room.windchimes[i];
    if(chimeHit[i]===attackSerial||Math.abs(cx-x)>TRIAL.reachX||Math.abs(cy-y)>TRIAL.reachY||(cx-x)*bladeFace()<-12)continue;
    chimeHit[i]=metAt=attackSerial;swingHit=true;
    const said=trial?strikeChime(trial,i,hero.grounded):'free';
    if(encore&&!save.works.includes(room.encore.own)&&strikeEncore(encore,i,hero.grounded))audio.play('updraft',1);
    if(!said){if(i>=trial.rung){audio.play('clink');if(hero.grounded&&i===trial.rung)wall('trial-air',2,'땅을 디딘 채로는 울리지 않아요');}continue;}
    chimeAge[i]=0;audio.play('sky-chime-'+i);hitstop=Math.max(hitstop,3);trauma=.6;rings.push({x:cx,y:cy,r0:5,r1:64,life:.7,max:.7,w:1,a:.8,c:0xeddfb6});spawnFx('spark',cx,cy+8);
    if(!hero.grounded&&hero.vy>-TRIAL.bounce){hero.vy=-TRIAL.bounce;jumpedOff=true;}
    if(said==='act'||said==='done')rlog.mark('trial',time,said==='act'?'act-1':'act-2');
    if(said==='done')endTrial();
  }
}
/** (v5.10) The seal in hand, the nest is still until a chime is struck out of the air; once the top was come to, its winds
 *  blow by themselves. */
function callEncore(){const C=room.encore&&save.seals.includes('leaf')&&!trial;encore=C?createEncore(room.columns):null;if(C&&save.works.includes(room.encore.own))encore.winds=encore.columns;}
function encoreTick(dt){
  if(save.works.includes(room.encore.own))return;
  stepEncore(encore,dt,hero.grounded);const [x,y]=room.encore.at;
  if(!hero.grounded&&Math.abs(hero.body.x+5-x)<14&&Math.abs(hero.body.y+7-y)<21){
    save.works.push(room.encore.own);persist();rlog.mark('works',time,room.encore.own);encore.winds=encore.columns;audio.play('sky-chime-done');
    for(let i=0;i<chimeAge.length;i++)chimeAge[i]=-.12*i;rings.push({x,y,r0:6,r1:120,life:1.1,max:1.1,w:1,a:.8,c:0xeddfb6});
  }
}
function endTrial(){
  trial=null;windNear=null;save.chimed=true;sealFall=0;freeView({blend:1.6});audio.play('sky-chime-done');syncMood();persist();
  hitstop=Math.max(hitstop,6);const s=room.seal;rings.push({x:s.x,y:s.y-120,r0:8,r1:170,life:1.4,max:1.4,w:1,a:.85,c:0xeddfb6});living.impact(s.x,s.y,240,220);
  notify('FIVE CHIMES, ONE TUNE','다섯 풍경이 한 가락으로 울렸습니다','인장을 감은 바람이 풀려 내려와요.',4);trialView=false;   // (told up between the hearts and the count, off the chimes: the art bot)
}
/** Coming down: a breath in the air, then straight down until something stops it. */
function stompTick(dt){
  stompT+=dt;hero.vx=0;
  if(stomp===1){hero.vy=0;if(stompT>=STOMP.hang)stomp=2;}
  else{
    hero.vy=STOMP.speed;let stopped=false;const y0=hero.body.y+18;
    hero.body.moveY(STOMP.speed*dt,()=>{stopped=true;});hero.body.updateContacts();
    if(ticks%2===0)ghosts.push({x:hero.body.x+5,y:hero.body.y,face:hero.facing,life:.16});
    // on a creature: it takes one, what walks goes over on its back, and the keeper bounces as high as a plain jump. The
    // wind and the wings do not come back for it: the gates of 99 and 152 px stand (the balance bot)
    const mid=hero.body.x+5,feet=hero.body.y+18;
    if(toll&&!toll.over){
      const met=stompOn(toll.d,mid,y0,feet);
      if(met){
        stopped=false;const top=met==='still'?FLOOR-BELL.lying:toll.d.y-BELL.tall;
        stomp=0;hero.body.place(hero.body.x,Math.max(y0,Math.min(feet,top))-18);jumpedOff=true;
        if(met==='slide'){tollSlide=(mid<toll.d.x?-1:1)*.2;hero.vy=40;}   // shut, it is smooth: nothing to stand on and no bounce
        else hero.spring(300);
        hero.body.updateContacts();
      }
    }
    if(stomp)for(const e of enemies){
      if(e.hp<=0||e.gloom||buried(e))continue;const top=e.y-(e.fly?8:e.kind==='hang'?20:e.kind==='pod'||e.kind==='bellow'?19:12);
      if(Math.abs(e.x-mid)>15||feet<top||y0>e.y+2)continue;
      const was={x:e.x,y:e.y,state:e.state};if(e.kind!=='bellow')e.hp--;if(!flipFoe(e))staggerFoe(e,hero.facing);
      // (from its back, not from the floor it stands on: a tick on the floor gave the wings and the wind back. The balance bot)
      stomp=0;stopped=false;hero.body.place(hero.body.x,Math.max(y0,Math.min(feet,top))-18);hero.spring(300);jumpedOff=true;hero.body.updateContacts();
      landed(e,e.hp<=0?'last':'hit',was,top+2,e.hp<=0?()=>undone(e,was):null,'stomp');audio.play('hit');audio.play('stomp-bounce');if(e.hp<=0){if(health<heartsOf(save)){health++;syncHud();}}
      break;
    }
    if(stopped&&stomp)stompLand();
  }
  hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=0;hero.anim.vy=hero.vy;hero.anim.facing=hero.facing;hero.anim.grounded=hero.body.onGround;
}
function stompLand(){
  const mid=hero.body.x+5,feet=hero.body.y+18;stomp=0;stompLag=STOMP.lag;hero.vy=0;hitstop=Math.max(hitstop,3);trauma=3;
  // (v4.8) on a plate it is the plate that sounds, and it throws the keeper up as a creature's back does
  // (v5.9) a warm stone struck so gives its warmth to the ground and not to the keeper; one that lies cold has none to give
  const plate=plateAt(works,mid,feet),stone=plate>=0?works.plates[plate].warm:-1,spent=stone>=0&&!!stoneCold[stone];
  const rung=!works?'':spent?'soft':ring(works,mid,feet);
  if(stone>=0&&rung==='ring'){stoneGave[stone]=EMBER.stoneMax;stoneCold[stone]=true;audio.play('warm-stone');burst(mid,feet-3,0xffc782,14);}
  if(rung==='ring'){audio.play('plate-ring');audio.play('stomp-bounce');rlog.mark('works',time,'ring');trauma=2;}else if(rung){audio.play('plate-tap');audio.play('stomp-bounce');}else audio.play('stomp');spawnFx('slam',mid,feet);living.impact(mid,feet,60,320);
  for(const e of enemies)if(e.hp>0&&!e.gloom&&!e.fly&&Math.abs(e.x-mid)<=STOMP.reach&&Math.abs(e.y-feet)<=4)flipFoe(e);
  const s=slabs.find(s=>feet===s[1]&&mid>s[0]-4&&mid<s[0]+s[2]+4);
  if(s){
    slabs.splice(slabs.indexOf(s),1);world.removeSolid(s.solid);living.breakSlab(s[4]);save.broken.push(s[4]);persist();audio.play('slab');hitstop=Math.max(hitstop,6);trauma=4;stompLag=0;hero.body.updateContacts();
    const random=rng(ticks);for(let k=0;k<44;k++)particles.push({x:s[0]+random()*s[2],y:s[1]+random()*s[3],vx:(random()-.5)*110,vy:-30-random()*90,g:420,life:.5+random()*.5,max:1,color:[0x5c7b7d,0x30535b,0x466f7a,0x9ab1a3][k%4],size:k%3?1:2});
  }
  if(rung){stompLag=0;hero.spring(300);jumpedOff=true;hero.body.updateContacts();return;}
  stillLone(mid,feet);
  if(toll&&!toll.over&&stompBeside(toll.d,mid))stompLag=0;             // (the bell answers from here on: no weight to wait out)
}
/**
 * The cracked toll (v3.8, docs/decisions/0026). It wakes when the keeper steps onto its ground, and the roots shut both
 * sides. Lost, the keeper stands again on the side they came from, whole, a step from its ground; the stages that are
 * done stay done while the game is open. Rung again by one who has the seal, it gives nothing and takes nothing.
 */
function startToll(replay=false){
  const west=tollWest??hero.body.x+5<BELL.home,at=[west?355:883,254];
  toll={d:createBell({seed:((ticks*7919)^(tollKept.lost[0]*104729+tollKept.lost[1]*1299709+tollKept.lost[2]*15485863))>>>0||1,stage:replay?0:tollKept.stage,lost:replay?null:tollKept.lost,again:tollKept.met}),first:!tollKept.met&&!replay,replay,at,over:false,t:0,high:0,shut:0,missed:0,hum:.15};
  // who leaves the game in the middle wakes beside it, not in it (the QA bot)
  if(!replay){save.checkpoint=[...at];persist();}
  if(vision)endVision();
  $('prompt').hidden=true;lastPrompt='';near=null;hideHeading();lockView(BELL.arena[0]-2,BELL.arena[1]+2,{blend:.8});
  if(!replay&&!tollKept.met&&unseen('bell')){startPlay('bell');audio.hush(true,.25,-14);return;}
  audio.play('boss-wake');trauma=2;living.impact(BELL.home,FLOOR,220,200);
  if(!tollKept.met)tollName();
  tollBegins(false);
}
/** From here on it is a fight. (`met`: out of the scene, where it stands already.) */
function tollBegins(met=true){
  if(met){toll.d.timer=.3;curtain=1;audio.hush(false,.3);}
  hurt=Math.max(hurt,.6);audio.mood(TOLL_MOOD[toll.d.stage]);tollKept.met=true;
}
const TOLL_MOOD=['boss1','boss2','boss3'],TOLL_TELL={ring:'boss-ring-tell',ring2:'boss-ring2-tell',shards:'boss-shard-tell',root:'boss-root-tell',orb:'boss-orb-tell',roll:'boss-roll-tell'};
function tollTick(dt){
  if(!toll){
    const mid=hero.body.x+5;
    curtain=Math.max(0,curtain-dt*1.6);
    if(!room.bell)tollWest=null;else if(mid<=BELL.arena[0]+12)tollWest=true;else if(mid>=BELL.arena[1]-12)tollWest=false;   // (the side come from, not where one first lands: the balance bot flew over the middle)
    if(!tollDone()&&can(save,'stomp')&&transitionTime<=0&&hero.grounded&&!truth&&!vision&&mid>BELL.arena[0]+12&&mid<BELL.arena[1]-12)startToll();
    return;
  }
  const T=toll,d=T.d;T.t+=dt;
  // the piece that goes on ringing is heard, not only seen (the sound bot)
  if(ringingShard(d)&&!T.over){if((T.hum-=dt)<=0){T.hum=1.7;audio.play('chime-hum');}}else T.hum=.15;
  curtain=T.over?Math.max(0,curtain-dt*1.6):Math.min(1,curtain+dt*2.2);
  const k={x:hero.body.x+5,y:hero.body.y+18,facing:bladeFace(),cut:attack>=.05&&attack<=.2?attackSerial:-1,dodge:dashTick,diving:stomp===2,safe:hurt>0};
  for(const e of stepBell(d,dt,k)){
    const y=e.type;
    if(y==='tell'){audio.play(TOLL_TELL[e.move]);}
    else if(y==='echo')audio.play('boss-ring-tell');
    else if(y==='ring'){audio.play(e.second?'boss-ring-2':'boss-ring');trauma=Math.max(trauma,1);living.impact(d.x,FLOOR,50,160);}
    else if(y==='land'){if(e.lit){audio.play('boss-shard-land');trauma=1.2;}burst(e.x,FLOOR-4,e.lit?0xf7d98c:0xa37249,e.lit?9:5);}
    else if(y==='burst')burst(e.x,e.y,0x7fe0d0,5);
    else if(y==='sweep')audio.play('boss-root');
    else if(y==='toss')audio.play('boss-orb-throw');
    else if(y==='back'){hitstop=Math.max(hitstop,2);trauma=.8;audio.play('seed-back');burst(e.x,e.y,0xfff6cc,7);}
    else if(y==='struck'){hitstop=Math.max(hitstop,4);trauma=1.8;audio.play('hit');spawnFx('spark',d.x,d.y-24);}
    else if(y==='shard'){hitstop=Math.max(hitstop,4);audio.play('chime-still');rings.push({x:e.x,y:FLOOR-8,r0:4,r1:44,life:.5,max:.5,w:1,a:.8,c:0xf7d98c});}
    else if(y==='open'){audio.play('boss-open');}
    else if(y==='shut'){T.shut++;}
    else if(y==='slide')audio.play('heft');
    else if(y==='clink'){audio.play('clink');spawnFx('spark',e.x,e.y,bladeFace()<0);hero.vx=-bladeFace()*60;hitstop=Math.max(hitstop,1);}
    else if(y==='roll'){audio.play('boss-roll');trauma=1;}
    else if(y==='wall'){audio.play('boss-wall');trauma=3.4;hitstop=Math.max(hitstop,3);living.impact(e.x,FLOOR-20,120,320);burst(e.x,FLOOR-24,0x8eaa8a,14);}
    else if(y==='missed'){if(e.stage===0)T.missed++;}
    else if(y==='turn'){audio.mood('boss-end');hitstop=Math.max(hitstop,5);trauma=2.6;audio.play('boss-open');audio.play('stomp-bounce');spawnFx('slam',d.x,FLOOR);}
    else if(y==='dim'||y==='stage'){
      hitstop=Math.max(hitstop,6);trauma=2.4;audio.play('stomp');audio.play('boss-crack-'+d.stage);spawnFx('spark',d.x,FLOOR-30);rings.push({x:d.x,y:FLOOR-24,r0:8,r1:74,life:.6,max:.6,w:1,a:.8,c:0xeddfb6});
      if(y==='stage'){
        if(!T.replay)tollKept.stage=d.stage;audio.mood(TOLL_MOOD[d.stage]);
        if(health<heartsOf(save)){health++;syncHud();}                 // (as every creature that is answered gives one back)
        if(d.stage===1)tell('첫 번째 금이 식어 갑니다','뿌리 사이로 흩어진 떨림이 더 거세게 되울려 와요.');
        else tell('두 번째 금이 식어 갑니다','마지막 울림을 품은 조각이 묵직하게 몸을 굴려 와요.');
      }
    }
    else if(y==='high'){tell('마지막 여운이 떠오릅니다','가장 높은 곳에서 고리가 울려요.');}
    else if(y==='won')winToll();
    else if(y==='hit'){damage(e.x);if(!toll)return;}
  }
  if(T.over&&T.t>2.4)dropToll();
}
/** The fight is put away, however it ended (the score, held back for the last stroke, comes forward again). */
function dropToll(){if(!toll)return;if(toll.over)audio.hush(false,2.2);toll=null;syncMood();}   // (and the place's own music with it: Codex heard the fight go on over the title)
function winToll(){
  const T=toll;T.over=true;T.t=0;hitstop=Math.max(hitstop,9);trauma=3;hurt=Math.max(hurt,2);
  audio.play('stomp');audio.play('boss-still');audio.hush(true,.4,-13);freeView({blend:1.4});   // (the day's tune waits until the quiet is over: dropToll)
  rings.push({x:T.d.x,y:T.d.y-28,r0:8,r1:150,life:1.3,max:1.3,w:1,a:.85,c:0xeddfb6});
  if(T.replay)notify('AT REST AGAIN','마지막 울림이 멎었습니다','잠시 깨어났던 여운이 다시 조용히 잠들었어요.',4.5);
  else{
    save.broken.push(`${currentRoom}:bell`);tollKept={stage:0,lost:[0,0,0]};health=heartsOf(save);syncHud();persist();
    notify('THE LAST STROKE ENDS','마지막 울림이 멎었습니다','뿌리 장막이 걷히고, 가라앉았던 물결의 인장이 깨어나요.',5);
    if(room.seal)rings.push({x:room.seal.x,y:room.seal.y-38,r0:6,r1:90,life:1,max:1,w:1,a:.8,c:0xbbe4ce});
  }
}
function loseToll(){
  const T=toll,at=T.at;
  if(!T.replay){fallen++;rlog.mark('fall',time,currentRoom);tollKept.lost[T.d.stage]++;}   // (rung again for its own sake, it is in no count)
  audio.play('hurt');audio.play('duel-reset');burst(hero.anim.x,hero.body.y+8,0xceb284,15);
  toll=null;hero.place(at[0],at[1]);hero.facing=at[0]<BELL.home?1:-1;hero.vx=0;hero.vy=0;
  hero.anim.x=hero.body.x+5;hero.anim.y=hero.body.y+18;hero.anim.vx=0;hero.anim.vy=0;hero.anim.facing=hero.facing;hero.anim.grounded=hero.body.onGround;resetExplorer(hero.body.x+5,hero.body.y+18,hero.facing);
  resetCuts();health=heartsOf(save);hurt=1.5;attack=0;dash=0;dashCool=0;stomp=0;stompT=0;stompLag=0;airJump=false;dashUsed=false;airTicks=0;jumpedOff=false;hitstop=0;trauma=0;safe=[...at];safeTicks=0;
  app.input.reset();touchActions.clear();syncHud();freeView({blend:0});cam.snap(hero.body);audio.mood('day');persist();
  tell('다시, 한 걸음',T.replay?'여운이 다시 잠들었어요.':T.d.stage?'재운 울림은 그대로 멎어 있어요. 남은 울림이 기다려요.':'여운이 아직 떨고 있어요.');
}
/** A slab under the keeper's feet gives a little and sheds grit: it is hollow. The bell hums. */
function slabTick(dt){
  const mid=hero.body.x+5,feet=hero.body.y+18,s=hero.grounded&&!stomp?slabs.find(s=>feet===s[1]&&mid>s[0]&&mid<s[0]+s[2]):null;
  slabStir=Math.max(0,slabStir-dt*2);
  if(s&&slabOn!==s[4]){slabStir=1;audio.play('slab-stir');const random=rng(ticks);for(let k=0;k<5;k++)particles.push({x:s[0]+4+random()*(s[2]-8),y:s[1]+s[3],vx:0,vy:10,g:260,life:.5,max:1,color:0x8eaa8a,size:2});}
  if(hero.grounded)slabOn=s?s[4]:'';
  // the bell that has not come to rest hums, and is heard before it is seen
  if(room.bell&&!toll&&!tollDone()&&(chimeHum-=dt)<=0){chimeHum=1.8;if(Math.abs(room.bell[0]-mid)<330)audio.play('chime-hum');}
}
function seedTick(dt){
  const hx=hero.body.x+5,hy=hero.body.y+9;
  for(let i=seeds.length-1;i>=0;i--){
    const q=seeds[i],said=stepSeed(q,dt,(x,y)=>world.collideRect(x-1,y-1,2,2)&&(q.age>.12));
    if(!q.back&&attack>=.05&&attack<=.2&&inCut(q.x-hx,q.y-hy)){
      returnSeed(q);hitstop=Math.max(hitstop,2);trauma=.8;audio.play('seed-back');burst(q.x,q.y,0xbbe4ce,6);continue;
    }
    if(said==='home'){
      const e=q.from;e.hp-=SEED.home;e.flash=.05;staggerFoe(e,hero.facing);audio.play('hit');spawnFx('spark',e.x,e.y);hitstop=Math.max(hitstop,3);
      if(e.hp<=0){undone(e,{x:e.x,y:e.y});if(health<heartsOf(save)){health++;syncHud();}}
    }else if(!said&&!q.back&&Math.abs(q.x-hx)<9&&Math.abs(q.y-hy)<12&&hurt<=0&&!dashTick){damage(q.x);burst(q.x,q.y,0xe07b42,7);}
    else if(!said)continue;
    else{burst(q.x,q.y,q.back?0xbbe4ce:0xe07b42,6);audio.play('seed-burst');}
    seeds.splice(i,1);
  }
}
/** A grain of fire on its way: 2x2 px in a cross of its own light, and two after it (the art bot). */
function drawSpark(r,O,T,a=1){
  const q=(O.t-T.loose)/(T.catch-T.loose),[x,y]=O.spark,c=a<1?0xdccfa4:q<.3?0xf2c680:0xffe6ad;SPARK.x=x;SPARK.y=y;SPARK.intensity=.7*a;r.addLight(SPARK);r.fx.style(FX_TOP);
  inPx(x,y,()=>{const X=Math.round(x)-1,Y=Math.round(y)-1;for(const [i,j] of [[-2,0],[2,0],[0,-2],[0,2]])r.fx.rect(X+i,Y+j,2,2,c,(T.arc?.9:.35)*a);if(T.arc)for(const [i,j] of [[-4,0],[4,0],[0,-4],[0,4]])r.fx.rect(X+i,Y+j,2,2,c,.4*a);r.fx.rect(X,Y,2,2,c,1);});
  for(let i=1;i<(T.arc?5:3);i++){const p=sparkAt(O.t-.07*i,O.at,O.to,T);if(p)r.fx.rect(p[0]-1,p[1]-1,2,2,c,(T.arc?.7-.15*i:.5-.18*i)*a);}
}
function render(r){
  fitScale();
  if(!hero)return;
  const out=r;roomPx();r=lens(r);                                       // (what follows is laid out in units, and lands on the px of the picture)
  const t=r.time,b=r.batch;
  if(night)for(let i=0;i<art.lamps.length;i++){
    if(lampBase){const L=art.lamps[i],B=lampBase[i];L.radius=lampK<1?Math.max(26,B[0]*lampK):B[0];L.intensity=B[1]*lampK;}   // (the duel: the art bot's 92 to 26 px)
    drawLamp(r,art.lamps[i],lampLit[i],t,i,living.offset(i),lampK<.5);
  }
  else if(!opening||opening.k)for(const lamp of art.lamps)r.addLight(lamp);
  // fireflies come to a burning lantern over a few seconds, and stay
  for(let i=0;i<art.lamps.length;i++)if(lampAge[i]>.6&&lampK>=1)living.fireflies(r,i,art.lamps[i].x,art.lamps[i].y,t,Math.min(wakeAge>=0?4:3,1+Math.floor((lampAge[i]-.6)/1.2)));
  const asleepYet=!!opening&&opening.k<.5;                             // (v5.4: before the first light nothing of the room shines but the one spark)
  if(!room.way&&!asleepYet)for(const s of stones())drawStele(r,s.data.x,s.data.y,t,s.read,Math.abs(hero.body.x+5-s.data.x)<44&&Math.abs(hero.body.y+18-s.data.y)<30?1:0,room.seed%3,coverOf(room),!!room.pedestal&&room.pedestal[0]===s.data.x);
  living.draw(r,0);
  if(room.pane&&(paneAge>=0||story.seen.includes('pane')))drawPane(r,paneAge,story.choice==='open',paneNear,story.seen.includes('pane')&&!TOUCH.on);
  if(room.winds||trial||encore||works&&works.air.length||warmWind())drawWinds(r,windsNow(),t);
  if(room.windchimes)drawChimes(r,room.windchimes,t,trial?{next:nextChime(trial),rung:trial.rung}:{next:-1,rung:CHIMES},chimeAge);
  if(room.checkpoint&&!asleepYet)drawCheckpoint(r,room.checkpoint[0],room.checkpoint[1],t,activeCheckpoint!==null||far&&!!(room.lighthouse||room.way),false,restK);
  if(room.answers)drawAnswers(r,room,t,answerAge,story.choice==='open');
  if(far&&(room.lighthouse||room.way))drawFarRoom(r,room,t,FARVIEW);   // its pool is the size of its safety, in the night too
  // the beacon's two buds: the seals of the first journey, or a third and two thirds of the night's lanterns
  if(room.beacon&&far&&(homeward(save)||farEnd>=0||homeAt()))drawHomeFire(r,...room.beacon,t,farEnd>=0||!homeAt()?farEnd:FAREWELL,broughtHome());
  else if(room.beacon&&!asleepYet)drawBeacon(r,...room.beacon,t,far||finale&&finale.dusk&&finale.step<3?NIGHT_BUDS[2]:night?NIGHT_BUDS[save.ended?2:Math.min(2,Math.floor(save.lamps.length/5))]:save.seals,far||save.ended||!!finale&&(!finale.dusk||finale.step<6),duel&&!duel.done?{step:duel.d.beacon,max:duel.d.beaconMax,warn:duel.d.move==='m3'&&cueing(duel.d)?duel.d.side:0,eye:[duel.d.x,duel.d.y]}:null);
  for(const u of findsOf(room))if(!save.abilities.includes(u.id)&&foundIn(u,save)&&!(tower&&tower.warm<EMBER_FALLS))drawPickup(r,u.x,u.y,t,u.id);
  {const g=giftHere();if(g)drawPickup(r,g.x,g.y,t,currentRoom);}
  if(bearing)drawBorne(r,hero.anim.x-hero.facing*13,hero.anim.y-16,t,bearing);
  if(far&&room.beacon)drawGifts(r,room.beacon[0],room.beacon[1],save.gifts,t,farEnd);
  if(room.seal&&!save.seals.includes(room.seal.id)){
    if(sealFree(room,currentRoom,save))drawPickup(r,room.seal.x,room.seal.y-Math.round(150*(1-Math.min(1,sealFall/1.6))**2),t,room.seal.id);
    else if(trial)drawSealWind(r,room.seal.x,room.seal.y,t,TRIAL.acts.length-trial.act);
    else if(!room.windchimes)drawCage(r,room.seal.x,room.seal.y,t,3-(toll?toll.d.stage:tollKept.stage));
  }
  if(lid)drawLid(r,lid,t);
  {const q=strokeIn();if(ROOTS[currentRoom])drawTremor(r,ROOTS[currentRoom],q,t);if(room.lone)drawLone(r,room.lone[0],room.lone[1],t,q);}
  if(works)drawWorks(r,works,t);
  if(warmWind())drawFall(r,room.warm,t);
  drawPool(r,works,lamp,t,{room,shut:nestShut,note:lampNote,rects:room.shade||!lamp.held?shadesNow():null,open:save.works.includes('dawnwell:light')});
  if(room.tower)drawTower(r,works,tower,t,{room,rects:shadesNow()});
  if(lamp.ember)drawStaying(r,lamp.ember,t,STAYING.life);
  if(brood)drawMother(r,brood.m,t,{warm:brood.warm,lamp});
  if(hushed)drawHush(r,hushed.x,hushed.y,hushed.t);
  if(!asleep&&room.theme==='atrium'&&!homeward(save)&&save.works.includes('canopy:0'))drawPetals(r,t);
  for(const s of slabs){living.stir(s[4],s[4]===slabOn||slabOn===''?slabStir:0,t);drawSlabGrain(r,s,living.slab(s[4]),t);}
  if(room.bell){if(toll)drawBellFight(r,toll.d,t,{curtain,top:Math.max(0,LENS.y),raise:toll.first,boxes:DUEL_BOX?bellHurts(toll.d):null});else drawBell(r,room.bell[0],room.bell[1],t,tollDone()?'quiet':tollKept.met?'shut':'shards',tollDone()?3:tollKept.stage);}
  if(!asleepYet&&!(room.beacon&&(homeward(save)||farEnd>=0)))drawWays(r,room,pits,t,d=>canEnter(d,save)&&!drowned(d),night?darkTarget:0,slabs.length||mats.length||lid?p=>slabs.some(s=>s[0]===p.x&&s[1]===FLOOR)||mats.some(m=>m[0]===p.x)||!!lid&&lid[0]===p.x:null);
  if(returnOpen(room,save)){
    drawReturn(r,room.shortcut[0],room.shortcut[1],t);
  }
  for(let i=0;i<gemTaken.length;i++)if(!asleepYet&&!gemHeld())(gemTaken[i]?drawTaken:drawShard)(r,gemAt[i][0],gemAt[i][1],t,i);
  // the story: the far lighthouses and the crest's stars in the rose window, the room's echo, its memories
  if(room.theme==='atrium')drawFarLights(r,t,truth?truth.lit:farLit(story),starLit,truth&&truth.lightsOn?SINCE:null,truth?truth.glow:story.choice==='open'?.8:0,play&&play.sunk||(far&&!truth?FAR_COURTS.map(g=>save.lit.includes(g)?-1:9):null));   // (an opened window keeps its gold; v5.5: the three that wait for the keeper burn low until each is lit)
  if(room.theme==='atrium'&&!homeward(save))drawFrost(r,t,story.choice==='open'&&!truth?0:truth&&truth.opened>=0?Math.max(0,1-(truth.t-truth.opened)/1.2):1,frost);   // (v3.4, Q3) the sky above, frozen since the window was shut
  {const F=flock||(hangs()?FLOCK_REST:null);if(F&&room.theme==='atrium'){const m=windowAt();FLOCK_AT[0]=m[0];FLOCK_AT[1]=m[1];drawFlock(r,FLOCK_AT,F.t,F.gone,t);}}
  if(crestLit)drawCrestLight(r,room.theme,t);                         // this room's point of the crest: all of it is remembered
  // the echo sits where it always sat, except under the rose window once the last story is told: there she stands
  if(echo&&!truth&&!(story.truth&&room.theme==='atrium'))drawEcho(r,echo.who,echo.x,echo.y,t,echoGlow,echoFace,echoVis,echoRest,echoCall);
  if(truth)drawTruth(r,t);else if(story.truth&&room.theme==='atrium')drawGathering(r,t);
  for(let i=0;i<released.length;i++){const g=released[i];drawShade(r,g.who===0?'folk':g.who===1?'elder':g.who===2?'worker':'child',g.x,g.y,t,.7*g.life/.4,false,0,false,false);}
  if(!asleepYet)for(let i=0;i<roomMemories.length;i++)drawMemory(r,roomMemories[i].x,roomMemories[i].y,t);
  // what lingers of the memories found here: the same figures, a quarter of themselves, making their gesture once every 4 s
  for(let i=0;i<shades.length&&!truth;i++){
    const sh=shades[i];if(vision&&vision.m===sh.m)continue;
    const cast=sh.def.cast,ph=(t+i*1.3)%4;
    for(let j=0;j<cast.length;j++){
      const c=cast[j],far=c[4]==='far',walk=c[3]==='walk',gone=!walk?0:ph<1.6?ph*WALK:ph<2?1.6*WALK:ph<3.6?(3.6-ph)*WALK:0,back=walk&&ph>=1.8&&ph<3.8,x=c[1]+Math.floor(gone*S)/S;   // (there, a breath, and back: it turns round first)
      drawShade(r,c[0],x,c[2],t,far?.14:.2*shadeVis(x,c[2]-14),walk?back:x>sh.m.x,c[3]==='raise'?armUp(ph,0,1.6):0,far,false,walk&&(ph<1.6||ph>=2&&ph<3.6)?(back?1.6*WALK*2-gone:gone):null);
    }
  }
  if(vision){
    // the vision itself: it comes in .4 s and goes in .6; a raised arm goes up at half a second and is held; a walker takes its few steps
    const v=vision,q=v.t,k=q<VISION_IN?q/VISION_IN:q>VISION_SECONDS-VISION_OUT?Math.max(0,(VISION_SECONDS-q)/VISION_OUT):1,cast=v.def.cast,hx=hero.body.x+5;
    for(let j=0;j<cast.length;j++){
      const c=cast[j],far=c[4]==='far',walk=c[3]==='walk',x=c[1]+(walk?Math.floor(Math.max(0,q-.2)*WALK*S)/S:0);
      drawShade(r,c[0],x,c[2],t,(far?.38:.72)*k*(!far&&Math.abs(x-hx)<14?.6:1),!walk&&x>v.m.x,c[3]==='raise'?armUp(q,.4,2.7):0,far,v.ember,walk&&q>=.2?x-c[1]:null);
    }
    const far0=cast[0][4]==='far';
    drawVisionMarks(r,v.def.marks,far0?v.m.x:cast[0][1],far0?v.m.y+18:cast[0][2],q,v.def.light,k);
  }
  if(homing){
    // the lights of the lingering figures go home to the echo
    const k=Math.min(1,homing.t/.9),ex=echo.x,ey=echo.y-10;r.fx.style(FX_RING);
    for(let i=0;i<homing.from.length;i++){const f=homing.from[i],x=Math.round(f[0]+(ex-f[0])*k),y=Math.round(f[1]+(ey-f[1])*k-Math.sin(k*Math.PI)*14);r.fx.rect(x,y,2,2,0xfff4c2,.95);r.fx.rect(x-1,y-1,4,4,0xffe6ad,.3);}
  }
  if(opening&&opening.spark)drawSpark(r,opening,OPENING);             // the ember hidden in the dead lantern, on its way to the keeper's
  if(play&&play.spark)drawSpark(r,play,play.T,play.pale?.6:1);        // a little of the home fire (paler where the window was opened: the lore bot)
  if(memFlash){r.fx.style(FX_RING);r.fx.rect(memFlash.x-1,memFlash.y-38,2,40,0xe6fff0,.8*memFlash.life/.45);}
  for(const e of enemies)seen(r,e,t,e.gloom?drawGloom:drawEnemy);
  for(const q of seeds)drawSeed(r,q,t);
  // him: in the duel by the layer of cloak he still has; in the meeting; at the first lantern; and once the cloak is gone
  if(duel&&!duel.done)drawIan(r,duel.d,t,{cue:cueing(duel.d),debug:DUEL_BOX});
  if(play&&play.him&&play.him.fade>0)drawIan(r,play.him.d,t,{fade:play.him.fade});
  if(meet)drawIan(r,meet.d,t,{cue:cueing(meet.d),fade:meet.left>=0?Math.max(0,1-meet.left/1.6):Math.min(1,meet.t/.5)});
  if(glimpse)drawIanGlimpse(r,glimpse,t);
  if(room.theme==='atrium'&&!(far&&(homeward(save)||save.way>1&&!truth))&&(ianTest||finale&&duel||truth||asleep&&save.duelWon||story.truth))drawIanPerson(r,ianX,IAN_STAND[1],t,ianPose(),night);
  const seenAge=vision&&vision.event?vision.t:wakeAge;                // a vision of long ago shows the room's own waking
  if(far&&room.theme==='atrium'&&!truth&&(homeward(save)||save.way>1))drawIanPerson(r,IAN_STAND[0]+6,IAN_STAND[1],t,homeward(save)?{k:'shield',a:1,spark:true}:{k:farEnd>=0&&farEnd<1.2?'shield':farEnd>=0?'stand':story.choice==='open'?'look':'sit',a:1},night);
  drawRoomFx(r,room,t,night?env.dark:0,night&&darkTarget>0||!!works&&room.theme==='aqueduct'&&!works.flow,seenAge);
  drawWake(r,room,t,seenAge,asleep&&(save.ended||save.duelWon)?(finale?finale.step/6:1):0);
  if(finale&&!finale.dusk&&finale.t>=3.6&&finale.t<4.5){const k=(finale.t-3.6)/.9;r.fx.style(FX_RING);r.fx.band(finale.x,finale.y+10,finale.x,finale.y-150*Math.min(1,k*2),24,24,0xfff0be,.35*(1-k));}
  if(finale){
    // the sparks of the fifteen lanterns on their way home, and the last gloom held at the edge of the beacon's light
    r.fx.style(FX_TOP);
    for(const s of finale.sparks){const x=Math.round(s.x),y=Math.round(s.y);r.fx.rect(x,y,2,2,0xffe6ad,.95);r.fx.rect(x-1,y-1,4,4,0xe8c788,.25);}
    if(finale.t>=2.4&&!finale.broke&&!finale.dusk)for(const s of finale.shades){
      SHADE.x=finale.x+Math.cos(s.a)*s.r;SHADE.y=finale.y+Math.sin(s.a)*s.r*.7;SHADE.face=Math.cos(s.a)>0?-1:1;SHADE.state='orbit';SHADE.flash=s.r<=64&&ticks%8<3?1:0;drawGloom(r,SHADE,t);   // held at the light's edge, they burn white in flickers
    }
  }
  // a kindled lantern sends out a ring of light in held steps; a waking room sends one from every lantern
  if(rings.length){
    r.fx.style(FX_RING);
    for(const g of rings){
      const k=Math.min(1,Math.max(0,1-g.life/g.max)),q=Math.floor(k*10)/10;
      const r0=g.r0||12;
      if(g.c)drawArcs(r,g.x,g.y,r0+(g.r1-r0)*q,g.c,(1-q)*(g.a||.75)*.6,Math.floor(q*6),g.whole);
      else r.fx.ring(g.x,g.y,r0+(g.r1-r0)*q,g.w||2,q<.5?0xffe7a1:0xa5d7bd,(1-q)*(g.a||.75));
    }
  }
  // the dash leaves wind behind it: thin streaks that shorten as they fade, never a box
  r.fx.style(FX_TRAIL);
  for(const g of ghosts){
    const len=Math.round(6+g.life*60);
    r.fx.rect(g.x-(g.face>0?len:0),g.y+3,len,1,0xbfe3c4,g.life*3);
    r.fx.rect(g.x-(g.face>0?len-4:-4),g.y+9,len-4,1,0x9acbb3,g.life*2.4);
    r.fx.rect(g.x-(g.face>0?len-2:-2),g.y+14,len-2,1,0xe8c788,g.life*2);
  }
  drawPuffs(r);
  // the explorer blinks for half a second after a hit
  if(truth||hitstop>0||!blinked()){
    if(!play||play.T!==PLAYS.look)DIM.k=unseenK;DIM.away=!lamp.held;drawExplorer(r,night||!!opening&&opening.k<.5);if(windBack)drawWindBack(r,Math.round(hero.anim.x),Math.round(hero.anim.y)-12,t);drawLeaf(r,t,hero.facing,gliding&&!!windNear&&windNear[4]===0);drawBud(r,t,truth?truth.bloom:story.truth?4:0);drawBlade(r);const F=foe();if(F&&attack<=0)drawBladeHand(r,t,bladeHeavy?1+Math.min(2,misses):0,bladeGlint,bladeTug,
      // (the balance bot: why the next one is heavy again) light, but a miss now would still add to the last: its ash is not down yet
      !bladeHeavy&&!swingHit&&whiffed&&nextMisses(F,F.t-swingAt,false,misses)?1-(F.t-swingAt-weight(F,misses))/DUEL_HEAVY.calm:0);
  }
  if((!opening||!FIRST.out)&&!(play&&play.T===PLAYS.look)){if(lamp.held)drawLantern(r,night||asleepYet?sight:0,truth||hitstop>0||!blinked());else drawLaid(r,lamp,t,[hero.body.x+5,hero.body.y+6]);}   // (Gemini: no lantern left alone in the air while the keeper blinks)
  if(far&&(room.lighthouse||homeward(save))&&darkTarget>0)drawEmber(r,ember,t,gustState>0&&!inLee?room.wind||-1:0);   // (the flame leans from the second of warning on: a keeper in the open can see what is coming)
  if(works)drawWater(r,works,t);                                      // (before the keeper and what has gone under, behind the front grass)
  living.draw(r,1);living.sync(r);
  if(scrap&&scrap.room===currentRoom&&asleep&&!save.ended)drawScrap(r,scrap,t);   // (until the dawn; after the front grass: the art bot)
  if(far&&story.choice==='open'&&darkTarget>0)drawColdDrift(r,t);
  drawFx(out,PICTURE.x,PICTURE.y,inSolid);
  const air=KITS[regionOf(room)].air;                                 // (v5.6) what drifts in the air is the region's: it falls in the waterways, sinks under the bells, rises out of the earth
  if(!FIRST.out)for(const m of motes){                                // (v5.4: no dust in the air while the one grain falls through it: Gemini)
    const x=(((m.x+t*m.speed*.35*air.vx)%room.width)+room.width)%room.width+drift(LENS.x,m.parallax);
    const y=(air.vy?24+(((m.y-24+t*air.vy*(.6+m.speed*.05))%244)+244)%244:m.y)+(air.tall?0:Math.sin(t*.6+m.phase)*5)+drift(LENS.y,m.parallax);
    r.fx.style(MOTE_FX[m.tier]);r.fx.rect(x,y,air.tall?1:2,air.tall||2,air.c,(.08+Math.max(0,Math.sin(t+m.phase))*.25)*air.a);
  }
  r.fx.style(FX_WATER);
  for(const p of art.water){
    r.fx.mirror(p.x,p.y,p.w,p.h,p.y,0x58928a,.32,t);
    for(let j=0;j<5;j++){const x=p.x+((j*29+Math.floor(t*4))%Math.max(1,p.w-15));r.fx.rect(x,p.y+1+j%3*2,8+j%3*4,1,0x9ec1a0,.15);}
  }
  if(chase)drawDark(r,chase,hero.body.x+5,hero.body.y+7,t,LENS.y);
  r.fx.style(FX_TOP);
  for(const p of particles)r.fx.rect(p.x,p.y,p.size,p.size,p.color,Math.min(1,p.life*2));
  for(const f of flying)if(f.t>=0)for(let k=0;k<4;k++){const q=Math.max(0,f.t/f.d-k*.06),e=q*q*(3-2*q),x=f.x+(f.to[0]-f.x)*e,y=f.y+(f.to[1]-f.y)*e-Math.sin(q*Math.PI)*16;r.fx.rect(x-1,y-1,k?2:3,k?2:3,k?COLORS.gold:0xffe6ad,k?.7-k*.16:1);}
  placeSign();thinHud();
}
/** How he stands now (the art bot): kneeling by the beacon as the cloak falls, rising, then by the answer. */
let ianTest=null;                                                    // (tests: how he stands, set from outside)
function ianPose(){
  if(ianTest)return ianTest;
  if(finale&&duel)return finale.t<3.6?{k:'fold',a:1}:{k:'kneel',a:1,rise:Math.min(1,(finale.t-3.6)/.45)};
  if(truth&&!truth.choice)return {k:'stand',a:1};
  const c=truth?truth.choice:story.choice;
  return {k:c==='open'?'look':'sit',a:truth?1:shadeVis(ianX,FLOOR_Y-14)*.9};
}
function drawUi(ui){
  if(hero&&room.gateHint&&!can(save,'dash')&&hero.body.x>170&&hero.body.x<344){
    font.draw(ui,'A WINDLESS CROSSING',Math.round(VIEW.w*S/2),Math.round(Math.min(241,VIEW.h-8)*S),{font:FONT_TINY,color:0xc8c9a2,align:'center',shadow:0x0a2225});
  }
}
const garden=(sceneApp)=>{
  app=sceneApp;
  const scene={camera:null,
    enter(_app,data){
      game=scene;
      if(!scrap)restoreScrap();
      // (Codex, v3.0: a journey changed or begun again during a fade must not receive the room the old run asked for)
      const mine=!!data&&(data.run===undefined||data.run===runToken)&&!!WORLD[data.id||currentRoom];
      if(mine)loadRoom(data.id||currentRoom,data.from||null,data.position||null);else loadRoom(currentRoom,null,save.checkpoint);
    },
    update(dt){
      const input=app.input;
      if(padMenu(dt,input))return;
      if(words){                                                       // words on screen: nothing else moves
        if(paused){if(input.pressed('pause'))restBack();}
        else if(started&&!document.hidden)runWords(dt,input);
        return;
      }
      if(scene_()){                                                    // the first moments: only they move
        if(paused){if(input.pressed('pause'))restBack();}
        else if(started&&!document.hidden){if(play)runPlay(dt,input);else runOpening(dt,input);airTick(dt);}
        return;
      }
      if(input.pressed('journal')&&started&&!endingOpen){toggleJournal();if(journalOpen)did('journal');}
      if(input.pressed('map')&&started&&!endingOpen){toggleMap();if(mapOpen)did('map');}
      if(input.pressed('pause')&&started&&!endingOpen){if(truth&&!paused)truthEscape();else if(journalOpen)toggleJournal(false);else if(mapOpen)toggleMap(false);else if(paused)restBack();else{togglePause();if(paused)did('pause');}}
      if(mapOpen&&!document.hidden)mapTick(dt,input);
      if(endingOpen&&!document.hidden){endTick(dt);return;}
      if(!started||paused||mapOpen||journalOpen||document.hidden)return;
      if(giftTick(dt))return;
      transitionTime=Math.max(0,transitionTime-dt);
      if(toastTime>0){if(noteKey&&(noteFor+=dt)>=1){noted.add(noteKey);noteKey='';}toastTime=Math.max(0,toastTime-dt);if(!toastTime)$('toast').hidden=true;}
      if(hintTime>0){if(foe()||toll)$('hint').classList.add('low');hintTime=Math.max(0,hintTime-dt);const was=hintSeen;hintSeen+=dt;if(was<HINT_READ&&hintSeen>=HINT_READ)keepHint(hintKey);if(!hintTime){hintOver();if(upJumpWait){upJumpWait=false;if(!words&&!truth&&!finale&&!vision&&!duel&&!meet)hint('upJump',UP_JUMP,4);}}}
      if(sinceStart>=0){
        sinceStart+=dt;
      }
      if(!toastTime)headingTime=Math.max(0,headingTime-dt);if(!headingTime)$('scene-heading').classList.add('subtle');
      syncWhere(dt);stillHud(dt);
      deeds(input,dt);
      if(!(ticks%12)&&hero)walk(chart,currentRoom,hero.body.x+5);
      // (the design bot) the line that the record is not kept used to stand over the frame: now it is said, once
      if(!storageWorks&&!toldUnsaved&&!toastTime&&!words&&!duel&&!truth&&!finale){toldUnsaved=true;notify('NOT SAVED','기록을 저장할 수 없어요','이 창을 닫으면 이번 탐험이 사라집니다. 브라우저의 저장 공간 설정을 확인해 주세요.',7);}
      if(hitstop>0){hitstop--;if(hero){listen(input,true);holdTick(dt);}return;}
      const ground=currentRoom;
      if(truth)runTruth(dt,input);else if(finale)(finale.dusk?runDusk:runFinale)(dt);else simulate(dt,input);
      if(FOOT.n!==feet){feet=FOOT.n;if(ground===currentRoom&&ticks-landedAt>8)audio.play(GROUNDS[regionOf(room)]||'foot');}   // (v6.4) boots on stone, on wet stone, on earth: in the tick they touch it, or not at all
      airTick(dt);
      if(frost>0)frost=Math.max(0,frost-dt);
      if(scrap&&scrap.fall<1)scrap.fall=Math.min(1,scrap.fall+dt/.7);
      // the first time the keeper stands on it, a line: a bronze thread, as from the bell's rope (the design bot); nothing else
      if(scrap&&!scrap.read&&scrap.fall>=1&&scrap.room===currentRoom&&asleep&&!save.ended&&!truth&&!finale&&!duel&&!meet&&Math.abs(hero.body.x+5-scrap.x)<9&&hero.body.y>FLOOR_Y-48){
        scrap.read=true;if(save.scrap){save.scrap.read=true;persist();}notify('LEFT BEHIND','망토 조각',ENCOUNTER.scrap,6,1);}
      updateFx(dt);settle();
      for(const g of ghosts)g.life-=dt;prune(ghosts);
      if(memFlash&&(memFlash.life-=dt)<=0)memFlash=null;
      if(homing&&(homing.t+=dt)>=.9){homing=null;rings.push({x:echo.x,y:echo.y-10,r0:4,r1:40,life:.6,max:.6,w:1,a:.7,c:0xffe6ad});}
      if(released.length){for(const g of released)g.life-=dt;prune(released);}
      if(ticks%5===0&&!truth&&!opening)updatePrompt();                 // (v5.4: no sign before the room has its light)
      if(opening){opening.t+=dt;if(opening.t>=OPENING.end)closeOpening();else dressOpening();}
    },render,drawUi,
    inspect(){const D=duel&&duel.d,Md=meet&&meet.d;return {lamp:{held:lamp.held,back:lamp.back,by:!!lamp.by,x:Math.round(lamp.x),y:Math.round(lamp.y),ember:lamp.ember?[Math.round(lamp.ember.x),Math.round(lamp.ember.y),+lamp.ember.left.toFixed(2)]:null},unseen:room?hides():false,tower:tower?{on:tower.on,state:tower.h.state,stage:tower.h.stage,t:+tower.h.t.toFixed(2),over:tower.h.over,warm:+tower.warm.toFixed(1)}:null,beams:works&&works.dark?works.dark.beams.map(b=>({a:+b.a.toFixed(3),at:!!b.at,heat:+b.heat.toFixed(2),on:b.on,flare:b.flare})):[],mother:brood?{state:brood.m.state,on:brood.on,done:brood.m.done,x:Math.round(brood.m.x),y:Math.round(brood.m.y),nest:brood.m.nest,over:brood.m.over,warm:+brood.warm.toFixed(1),t:+brood.m.t.toFixed(2),spent:brood.m.spent.slice(),feathers:brood.m.feathers.map(f=>[Math.round(f.x),Math.round(f.y),+f.t.toFixed(2),!!f.gone])}:null,cut:lastCut,eyeX:Math.round(LENS.x),pane:paneAge<0?null:[+paneAge.toFixed(1),paneSaid],stands:stage<0||!viewLock?null:viewLock.slice(0,2),gliding,wind:windNear&&windNear[4],works:works?{done:save.works,flow:works.flow,s:works.water&&+works.water.s.toFixed(1),to:works.water&&works.water.to,raft:works.raft&&[+works.raft.x.toFixed(1),+works.raft.y.toFixed(1),+works.raft.v.toFixed(0)],vanes:works.vanes.map(v=>+v.left.toFixed(2)),open:works.shutters.map(s=>+s.open.toFixed(2)),vents:works.vents.map(v=>+v.open.toFixed(2)),jar:works.jar&&works.jar.broken,free:works.shutters.map(s=>s.free),swimming:!!hero.swimming,buds:works.buds.map(b=>b.on),beat:works.still?-1:+works.beat.toFixed(3),mute:works.mute,rings:works.rings.map(q=>[Math.round(q.x),Math.round(q.y)]),stones:works.stones.map(s=>s.y),studs:works.shutters.map(s=>s.studs.map(v=>+v.toFixed(2))),full:works.full,rays:works.rays&&{done:works.rays.done,mirrors:works.rays.mirrors.map(m=>m.s),eaters:works.rays.eaters.map(e=>e.i),vines:works.rays.vines.map(v=>[v.x,v.y,v.d,Math.round(v.grow),v.lit]),lit:works.rays.lit},dark:works.dark&&{beds:works.dark.beds.map(b=>[b.x,b.y,+(b.g.reduce((a,v)=>a+v,0)/b.g.length).toFixed(2),b.solids.length]),walkers:works.dark.walkers.map(w=>[Math.round(w.x),w.stone]),birds:works.dark.birds.map(b=>b.state)},riding:riding(works,hero),cool:dashCool,dash:dash>0}:null,trial:trial?{act:trial.act,rung:trial.rung,falls:trial.falls,flying:trial.flying,next:nextChime(trial),winds:windsNow()}:null,chimed:!!save.chimed,trialView,broken:save.broken||[],stomp,seeds:seeds.map(q=>({x:+q.x.toFixed(1),y:+q.y.toFixed(1),back:q.back})),slabs:slabs.map(s=>s[4]),hearts:heartsOf(save),toll:toll?{mode:toll.d.mode,move:toll.d.move,timer:+toll.d.timer.toFixed(3),echo:+(toll.d.echo||0).toFixed(3),stage:toll.d.stage,half:toll.d.half,x:+toll.d.x.toFixed(1),y:+toll.d.y.toFixed(1),dir:toll.d.dir,side:toll.d.side,rings:toll.d.rings.map(q=>({x:+q.x.toFixed(1),dir:q.dir})),shards:toll.d.shards.map(q=>({x:q.x,lit:q.lit,main:q.main})),root:toll.d.root?{x:+toll.d.root.x.toFixed(1),dir:toll.d.root.dir}:null,orbs:toll.d.orbs.map(q=>({x:+q.x.toFixed(1),y:+q.y.toFixed(1),back:q.back})),over:toll.over,replay:toll.replay,ease:toll.d.ease,history:toll.d.history.slice(-6),t:+toll.d.t.toFixed(3)}:null,tollKept,curtain:+curtain.toFixed(2),duel:D?{stage:duel.done?'dawn':D.phase,layer:D.layer,move:D.move,leg:D.leg,late:!!D.late,timer:+D.timer.toFixed(3),cue:cueing(D),hurting:D.leg==='charge'||D.leg==='charge2',beacon:D.beacon,beaconMax:D.beaconMax,rules:D.rules,x:+D.x.toFixed(1),y:+D.y.toFixed(1),side:D.side,face:D.face,hold:D.hold,words:duel.cap,history:D.history.slice(-6),t:+D.t.toFixed(3),swing:{at:+swingAt.toFixed(3),hit:swingHit,misses,heavy:bladeHeavy}}:null,
      night:asleep?{met:save.met,seen:save.duelSeen,lost:save.duelLost,won:save.duelWon,stopped:save.stopped}:null,meet:Md?{phase:Md.phase,leg:Md.leg,move:Md.move,x:+Md.x.toFixed(1),y:+Md.y.toFixed(1),t:+meet.t.toFixed(2),left:meet.left,charges:Md.charges}:null,scrap:scrap?{room:scrap.room,x:Math.round(scrap.x),fall:+scrap.fall.toFixed(2)}:null,glimpse:glimpse?{x:glimpse.x,t:+glimpse.t.toFixed(2)}:glimpseIn>0?'soon':null,named:story.named,
      truth:truth?{asking:truth.asking,mark:truth.mark,choice:truth.choice,opened:truth.opened>=0,kind:truth.kind,given:truth.given,named:truth.named,t:truth.t,bloom:truth.bloom,lit:truth.lit,called:truth.called>=0,keepers:truth.keepers,folk:truth.folk,moths:truth.moths}:null,shake:cam?[cam.shakeX||0,cam.shakeY||0]:[0,0],bloom:truth?truth.bloom:story.truth?4:0,released:released.length,clock:time,vision:vision?{id:vision.m.id,t:vision.t,again:vision.again,lit:!!vision.to,ember:vision.ember,event:vision.event}:null,shades:shades.map(sh=>sh.m.id),crest:crestLit,light:env?env.sun.intensity:0,lightAll:env?[env.sun.intensity,...env.sun.color,...env.sky.top,...env.sky.bottom,...env.ambient.near,...env.ambient.far,env.shafts.intensity].map(v=>+v.toFixed(5)).join(','):'',story:{choice:story.choice,spoke:story.spoke.slice(),under:Object.keys(UNDER).filter(id=>story.rested.includes(id.split(':')[0])).length,heard:[...story.heard],rested:[...story.rested],call:echoCall,rest:echoRest,memories:[...story.memories],met:[...story.met],seen:[...story.seen],ended:{...story.ended},truth:story.truth,named:story.named,here:roomMemories.map(m=>m.id),far:farLit(story),stars:starLit.filter(Boolean).length,echo:echo?{who:echo.who,x:echo.x,said:echoTalk,vis:echoVis,glow:echoGlow}:null,words:words?words.i:null,journal:journalOpen,toast:$('toast').hidden?'':$('toast-title').textContent,body:$('toast').hidden?'':$('toast-body').textContent},hint:hintKey,noShake,flock:living?living.flock():'none',gentle:!!save.gentle,eased:!!save.eased,harsh:!!save.harsh,falls:save.falls||0,fallen,far:far?{bearing,ember,outs:save.outs,lit:save.lit,lamps:save.lamps,cut:save.cut,freed:save.freed,freedAt:save.freedAt,gust:gustState,exposed,held:mothNear,gave:stoneGave.map(Math.round),cold:stoneCold,bush:bushHp,clock:roomClock,ending:farEnd,way:save.way,answered:[...answered],chase:chase?{x:+chase.x.toFixed(1),hold:+chase.hold.toFixed(2),touch:chase.touch}:null}:null,swing:room&&living?room.lamps.map((_,i)=>living.offset(i)):[],life:living?{...living.stats()}:null,wake:wakeAge,finale:finale?finale.t:null,records:readRecords(),mode,past:{...save.past},dusk:!!finale?.dusk,lamps:[...save.lamps],held:shardsHeld(save),dark:env?.dark??0,sight,afterglow,rings:rings.length,room:currentRoom,x:hero?.body.x,y:hero?.body.y,vx:hero?.vx,vy:hero?.vy,grounded:hero?.grounded,health,abilities:[...save.abilities],seals:[...save.seals],gems:save.gems.length,visited:[...save.visited],done:save.ended,paused,mapOpen,started,checkpoint:[...save.checkpoint],safe:[...safe],dash,attack,fx:activeFx(),enemies:enemies.map(e=>({x:e.x,y:e.y,hp:e.hp,state:e.gloom?undefined:e.state,fly:e.fly||undefined,kind:e.kind,timer:e.timer,face:e.face,gloom:e.gloom?e.state:undefined,marked:e.marked||undefined,lure:e.lure||undefined})),cam:{x:cam?.x,y:cam?.y}};},
    boxes(){if(!hero||!truth&&blinked())return [];const b=keeperBox();return [{name:'hero',x:b[0],y:b[1],w:b[2],h:b[3],role:'hero',state:dash>0?'dash':attack>0?'attack':hero.anim.state}];},
    set(extras){
      if(!testMode)return;
      if(extras.duel&&duel)Object.assign(duel.d,extras.duel);
      if(extras.meet&&meet)Object.assign(meet.d,extras.meet);
      if(extras.toll&&toll)Object.assign(toll.d,extras.toll);
      if(extras.mother&&brood)Object.assign(brood.m,extras.mother);if(extras.nestKept)nestKept=structuredClone(extras.nestKept);if(extras.towerKept!==undefined)towerKept=extras.towerKept;
      if(extras.tollKept)tollKept=structuredClone(extras.tollKept);
      if(extras.startDuel&&!duel)startDuel();
      if(extras.works)save.works=extras.works.slice();for(const k of ['cut','freedAt','gifts'])if(extras[k])save[k]=extras[k].slice();
      if(extras.enter)loadRoom(extras.enter.room,extras.enter.from);
      if(extras.warp){const {room:id,x,y}=extras.warp;if(!id||WORLD[id])loadRoom(id||currentRoom,null,[x,y]);}
      if(extras.water&&works){const A=works.water;Object.assign(A,extras.water);if(works.raft){if(extras.raft!==undefined)works.raft.x=extras.raft;works.raft.y=A.s-4;}}
      if(extras.buds&&works)works.buds.forEach((b,i)=>{b.on=!!extras.buds[i];b.open=b.on?1:0;b.age=9;});
      if(extras.beat!==undefined){rootBeat=extras.beat;if(works&&!works.still)works.beat=extras.beat;}
      if(extras.teleport){hero.place(extras.teleport[0],extras.teleport[1]);if(room.views){stage=-1;viewLock=null;stageTick(0);}cam.snap(hero.body);resetExplorer(hero.body.x+5,hero.body.y+18,hero.facing);}
      if(extras.abilities){save.abilities=extras.abilities.filter(a=>ABILITIES.includes(a));syncStomp();}
      if(extras.chimed!==undefined)save.chimed=!!extras.chimed;
      if(extras.trial&&trial)Object.assign(trial,extras.trial);
      if(extras.broken&&save.broken)save.broken=extras.broken.slice();
      if(extras.seals){save.seals=extras.seals.filter(a=>a==='leaf'||a==='tide');}
      if(extras.health){health=extras.health;syncHud();}
      if(extras.ian!==undefined){ianTest=extras.ian;ianX=extras.ian?.x||ianX;}
      if(extras.ember!==undefined)ember=extras.ember;
      if(extras.chase&&chase)Object.assign(chase,{wait:0},extras.chase);
      if(extras.way&&far){save.lit=FAR_COURTS.slice();for(const v of [...FAR_COURTS,...WAY_HOME])if(!save.visited.includes(v))save.visited.push(v);save.way=1;save.ended=false;save.answered=[];answered.clear();if(typeof extras.way==='string'){ember=EMBER.full;carry=null;loadRoom(extras.way,extras.way==='windway'?'mint':WORLD[extras.way].way?WAY_HOME[WORLD[extras.way].way-2]:'mistway');}}
      if(extras.roomClock!==undefined)roomClock=extras.roomClock;
      if(extras.invulnerable!==undefined)hurt=extras.invulnerable?9999:0;
      if(extras.journey)toHour(extras.journey);
      if(extras.gems){save.gems=sanitizeSave({gems:extras.gems}).gems;syncGems();syncHud();}
      if(extras.gloom){const e=enemies.find(e=>e.gloom&&e.state!=='gone');if(e)Object.assign(e,extras.gloom);}
      if(extras.glooms)enemies.filter(e=>e.gloom&&e.state!=='gone').forEach((e,i)=>{if(extras.glooms[i])Object.assign(e,extras.glooms[i]);});
    },
  };return scene;
};
/** The music follows the place's light: the first journey, a dark room, a woken room, the morning after. */
/** (v5.6) By day the piece belongs to the region; the night, the dawn and the road have their own, whatever the place. */
const ZONES={water:'zone-water',bell:'zone-bell',root:'zone-root',silver:'zone-silver',shade:'zone-shade',tower:'zone-tower',glass:'sky',salt:'salt',snow:'snow',mint:'mint'},MURMUR={water:['amb-water',3.6,5.5],root:['amb-root',4.2,6.5],glass:['amb-glass',4.5,7],silver:['amb-glass',6.5,9],shade:['amb-shade',6,9],tower:['amb-shade',7,10],bell:['amb-bell',5,7]};
let feet=0,landedAt=-99;const GROUNDS={water:'foot-wet',root:'foot-earth'};
const landOf=r=>r&&!r.way?ZONES[regionOf(r)]:null;                 // (v6.4) every land has a piece of its own; the court and the archive beside it share the garden's
/** Asleep, the whole garden breathes one slow bed; the land's own piece comes back with its last lantern, and in the morning it is
 *  still there, while the court's is lifted into the dawn. */
function moodNow(){
  if(fighting())return tower?HOLLOW_MOOD[Math.min(2,tower.h.stage)]:NEST_MOOD[Math.min(2,brood.m.done)];
  if(toll&&!toll.over)return ['turn','rise','high'].includes(toll.d.mode)?'boss-end':TOLL_MOOD[toll.d.stage];
  if(duel&&!duel.done)return ['duel','duel2','duel3'][Math.min(2,duel.d.layer)];
  if(far)return homeward(save)&&room&&room.way?(room.way<3?'home1':'home2'):homeward(save)&&currentRoom==='atrium'?'sleep':darkTarget>0?'road':landOf(room)||'dawn';
  if(night&&!save.ended&&!save.duelWon&&darkTarget>0)return 'sleep';
  return trial&&trialView?'sky-trial':landOf(room)||(night?save.ended||save.duelWon?'dawn':'awake':'day');
}
/** What will sound next door, as things stand: its piece is fetched before one walks in. */
function moodThere(id){
  const r=WORLD[id];if(!r)return moodNow();
  if(far)return r.way?homeward(save)?r.way<3?'home1':'home2':'road':homeward(save)&&id==='atrium'?'sleep':FAR[id]&&!(save.lit||[]).includes(id)?'road':landOf(r)||'dawn';
  if(night&&!save.ended&&!save.duelWon&&r.lamps.some((_,i)=>!save.lamps.includes(`${id}:${i}`)))return 'sleep';
  return landOf(r)||(night?save.ended||save.duelWon?'dawn':'awake':'day');
}
function syncMood(){
  audio.mood(moodNow());
  if(room)audio.beside(room.doors.map(d=>moodThere(d.to)));
}
/** (v6.10, docs/decisions/0072) The rest is three words over the darkened garden, and the light the keeper stands in. The words keep out
 *  of that light: under it when the keeper stands high in the picture, else over it. */
function placeRest(){
  const {s,w,h}=PLACE,x=(hero.body.x+5-LENS.x)*s,y=(hero.body.y+2-LENS.y)*s,e=$('pause-panel'),f=$('game-frame').getBoundingClientRect();
  e.style.setProperty('--kx',(f.left+within(x,0,w)).toFixed(1)+'px');e.style.setProperty('--ky',(f.top+within(y,0,h)).toFixed(1)+'px');e.style.setProperty('--kr',(32*s).toFixed(1)+'px');
  const own=$('rest').offsetHeight,R=36*s,over=y-R,under=h-y-R,low=over<own&&under>over;
  e.style.setProperty('--ry',Math.round(f.top+(low?h-Math.max(own/2,under/2):Math.max(own/2,Math.min(h*.42,over/2+Math.min(12*s,over/8)))))+'px');
}
/** ESC while one rests: the question goes first, then the settings, then the rest. */
function restBack(){if(settingsOpen)settingsBack();else togglePause(false);}
/** (v6.10) One book, three pages: the map, what one carries, the chronicle. Its name stands in the middle over the page that lies open, the
 *  other two at its sides, and they go round. They come after the page itself, so that the first focus is still the page's own. */
const LEAVES=[['map','지도'],['held','지닌 것'],['journal','기록서']],LEAF_PANEL={map:'map-panel',held:'held-panel',journal:'journal-panel'};
let bookPage='journal';
const ribbons=document.createElement('div');ribbons.className='ribbons';ribbons.setAttribute('role','group');ribbons.setAttribute('aria-label','책의 쪽');
for(const [leaf,name] of LEAVES){const b=document.createElement('button');b.type='button';b.dataset.leaf=leaf;b.innerHTML=`<span>${name}</span>`;b.onclick=()=>turnLeaf(leaf);ribbons.append(b);}
/** Is this a key the player gave to a page of the book? Then left and right do not take it for themselves (Codex); up and down stay the list's. */
const turnsLeaf=e=>['map','journal','pause'].includes(actionOf(binds,normalCode(e.code)));
const leafOpen=()=>mapOpen?'map':journalOpen?bookPage:'';
function hangRibbons(){
  const now=started&&!endingOpen?leafOpen():'';if(!now){ribbons.remove();return;}
  if(ribbons.parentElement!==$(LEAF_PANEL[now]))$(LEAF_PANEL[now]).append(ribbons);
  const at=LEAVES.findIndex(l=>l[0]===now),n=LEAVES.length;
  LEAVES.forEach(([leaf],i)=>{const b=ribbons.querySelector(`[data-leaf=${leaf}]`),on=i===at;b.classList.toggle('on',on);b.dataset.side=on?'here':i===(at+1)%n?'next':'prev';
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  // (the names stand in the order they are seen in, so that Tab and the arrows go through them so)
  for(const side of ['prev','here','next'])ribbons.append(ribbons.querySelector(`[data-side=${side}]`));
  ribbons.classList.toggle('told',onThumbs()||!!settingsNow().turned||!onPad&&['BracketLeft','BracketRight'].some(c=>actionOf(binds,c)));
  for(const [side,k] of [['prev',onPad?'LB':'['],['next',onPad?'RB':']']]){const b=ribbons.querySelector(`[data-side=${side}]`);b.dataset.key=k;}
}
function turnLeaf(to){
  if(to===leafOpen()||keysOpen)return;
  if(to==='map')toggleMap(true);else toggleJournal(true,to);
}
/** One page on, or back: the brackets, and the shoulders of a pad. */
function stepLeaf(d){const i=LEAVES.findIndex(l=>l[0]===leafOpen());if(i<0)return;if(!settingsNow().turned)keepSettings({turned:true});turnLeaf(LEAVES[(i+d+LEAVES.length)%LEAVES.length][0]);}
window.addEventListener('keydown',e=>{
  if(!started||!leafOpen()||keysOpen||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const d={BracketLeft:-1,BracketRight:1}[e.code];if(!d||actionOf(binds,e.code))return;   // (a bracket the player gave to something else is that thing's: Codex)
  e.preventDefault();e.stopImmediatePropagation();stepLeaf(d);
},true);
ribbons.addEventListener('keydown',e=>{
  if(e.code!=='ArrowLeft'&&e.code!=='ArrowRight'||turnsLeaf(e))return;const all=[...ribbons.children],i=all.indexOf(document.activeElement);if(i<0)return;
  e.preventDefault();e.stopPropagation();all[(i+(e.code==='ArrowRight'?1:-1)+all.length)%all.length].focus();
});
function togglePause(value=!paused){
  lampHold=-1;                                                        // (a press that was held into a panel is not answered after it: Codex)
  if(!started||endingOpen||keysOpen||creditsOpen||giftOpen)return;
  if(value){if(mapOpen)toggleMap(false);if(journalOpen)toggleJournal(false);}       // one panel at a time (the pause button is over none of them)
  if(!value&&settingsOpen)closeSettings(false);
  paused=value;if(paused){if(far)$('world-note').innerHTML=homeward(save)?ROAD_NOTE:FAR_NOTE;$('pause-where').textContent=nameOf(currentRoom,room.name);$('pause-goal').textContent=$('objective').textContent;}
  $('pause-panel').hidden=!paused;if(paused)placeRest();audio.pause(paused);
  if(paused){app.input.script.releaseAll();touchActions.clear();$('resume').focus({preventScroll:true});}else $('view').focus({preventScroll:true});hangRibbons();
}
// ---- (v6.10) the settings: the same page from the title and from the rest, and one goes back to where one came from
let settingsOpen=false,settingsOpener=null;
function openSettings(opener){
  if(settingsOpen||keysOpen||creditsOpen)return;
  settingsOpen=true;settingsOpener=opener;$('restart').hidden=!started;syncGentle();$('restart-confirm').hidden=true;$('settings-panel').hidden=false;$('pause-say').textContent='';pageMore();
  app?.input.script.releaseAll();touchActions.clear();$('pause-sound').focus({preventScroll:true});
}
function closeSettings(back=true){
  if(!settingsOpen)return;settingsOpen=false;if(armed){armed.classList.remove('armed');armed=null;}$('settings-panel').hidden=true;$('restart-confirm').hidden=true;
  if(back)(settingsOpener?.offsetParent?settingsOpener:$('view')).focus({preventScroll:true});
}
function settingsBack(){if(!$('restart-confirm').hidden)$('cancel-restart').click();else closeSettings();}
$('settings-open').onclick=()=>openSettings($('settings-open'));$('title-settings').onclick=()=>openSettings($('title-settings'));$('close-settings').onclick=settingsBack;
// (in the rest the garden's own tick hears ESC; on the title nothing does)
window.addEventListener('keydown',e=>{if(!settingsOpen||started||keysOpen||creditsOpen||e.code!=='Escape'||e.repeat)return;e.preventDefault();settingsBack();});
/** The arrows walk the rows of whatever page of rows lies open. */
const rowsNow=()=>keysOpen||creditsOpen||giftOpen||words||scene_()?null:settingsOpen?$('settings-panel'):!started?$('intro'):endingOpen?$('ending'):paused?$('pause-panel'):null;
window.addEventListener('keydown',e=>{
  const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.code];if(!d||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;const P=rowsNow();if(!P||P.hidden)return;
  const across=document.activeElement?.closest?.('.across');if(/Left|Right/.test(e.code)&&!across)return;
  const all=[...P.querySelectorAll('.row')].filter(b=>b.offsetParent&&!b.disabled);if(!all.length)return;e.preventDefault();
  let i=all.indexOf(document.activeElement);if(across&&/Up|Down/.test(e.code)){const own=[...across.querySelectorAll('.row')];i=all.indexOf(d>0?own.at(-1):own[0]);}
  all[i<0?0:(i+d+all.length)%all.length].focus({preventScroll:false});
});
// ---- (v6.9, docs/decisions/0071; the user: as in Hollow Knight) a gift says once, when it is found, how it is used; after that only who looks it up is told
const GIFTED=Object.keys(SKILL),giftName=id=>Object.values(WORLD).flatMap(findsOf).find(u=>u.id===id).name;
let giftOpen='',giftWait=0,giftNext='',giftAt=0,giftsSaid=!testMode,giftTried=false,shownFrom=0;
/** Is there something to be said of it? Then the garden stands still a moment after it is taken. */
function findGift(id){if(!SKILL[id]||!giftsSaid||settingsNow().gifts?.[id])return false;giftNext=id;giftWait=.7;return true;}
function giftTick(dt){
  if(giftOpen)return true;if(!giftNext||words||scene_()||vision||truth||transitionTime>0||(giftWait-=dt)>0)return false;
  openGift(giftNext);giftNext='';return true;
}
const giftStrip=id=>`<span class="strip" aria-hidden="true">${SKILL[id](allKeys)}</span>${sr(keyText(SKILL_KEYS[id]))}`;
/** The keys that do what a gift is for: pressed on its page, they show it once more. */
const OWN_KEYS={dash:['dash'],double:['jump'],stomp:['attack'],glide:['jump'],lantern:['interact'],ember:['interact']};
const keyAt=id=>{for(let t=0;t<lengthOf(id);t+=.02)if(pressed(id,t))return t;return 0;};
const noMove=()=>!!(globalThis.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
/** (v6.10) The small scene of a gift, and its key, which is gold while it is down in the scene. */
function paintPiece(c,keys,id,t){const g=c.getContext('2d');if(c.width!==PIECE.w)c.width=PIECE.w;if(c.height!==PIECE.h)c.height=PIECE.h;g.globalAlpha=1;g.clearRect(0,0,PIECE.w,PIECE.h);piece(mapRect(g),id,t);keys?.classList.toggle('down',pressed(id,t));}
let showing=0,shownAt=-1,shownSlow=0;
const heldHere=()=>journalOpen&&bookPage==='held';
function paintShown(now){
  const still=noMove(),t=Math.max(0,now-shownFrom)/1000;             // (a frame's own clock can be a little behind)
  if(giftOpen)paintPiece($('gift-pic'),$('gift-keys'),giftOpen,still?stillOf(giftOpen):t);
  else if(heldHere()){if(!(shownSlow++%2)||still)paintBough(now,still);const c=$('held-piece');if(c)paintPiece(c,$('held-one').querySelector('.held-keys'),heldAt,still?stillOf(heldAt):t);}
}
/** While such a page lies open it is painted 24 times a second, whatever the garden behind it does. */
function show(){
  shownAt=-1;shownSlow=0;paintShown(performance.now());if(showing)return;
  const go=now=>{showing=0;if(!giftOpen&&!heldHere())return;showing=requestAnimationFrame(go);if(noMove())return;const f=Math.floor(now/42);if(f===shownAt)return;shownAt=f;paintShown(now);};showing=requestAnimationFrame(go);
}
function openGift(id){
  giftOpen=id;giftAt=shownFrom=performance.now();giftTried=false;hintOver();$('gift-name').textContent=giftName(id);$('gift-keys').innerHTML=giftStrip(id);$('gift-say').textContent=SKILL_SAY[id];
  inertAround($('gift-panel'));$('gift-panel').hidden=false;app.input.script.releaseAll();touchActions.clear();$('gift-on').focus({preventScroll:true});show();
}
/** Its own key, pressed for the first time on its page: the scene shows it again from there, and the page stays. */
function tryGift(actions){if(giftTried||performance.now()-giftAt<GIFT_HEED||!isOwn(actions))return false;giftTried=true;giftAt=Math.max(giftAt,performance.now()-GIFT_STAY+600);replay();return true;}   // (and it stays long enough to be seen)
const GIFT_STAY=1000,GIFT_HEED=250,isOwn=actions=>OWN_KEYS[giftOpen].some(a=>actions.includes(a));
/** The scene again, from just before its key goes down. A finger asks for it on the picture itself. */
function replay(id=giftOpen||heldAt){shownFrom=performance.now()-(keyAt(id)-.12)*1000;}
for(const box of ['gift-pic','held-one'])$(box).addEventListener('click',e=>{if(e.target.closest('.piece'))replay();});
/** (a hand that was still striking or leaping as it came does not send it away unread) */
function closeGift(byHand=true){
  if(!giftOpen||byHand&&performance.now()-giftAt<GIFT_STAY)return;
  keepSettings({gifts:{...(settingsNow().gifts||{}),[giftOpen]:1}});giftOpen='';$('gift-panel').hidden=true;for(const s of inerted.splice(0))s.inert=false;app?.input.reset();touchActions.clear();$('view').focus({preventScroll:true});
}
function dropGift(){giftNext='';if(giftOpen){giftOpen='';$('gift-panel').hidden=true;for(const s of inerted.splice(0))s.inert=false;}}
$('gift-on').onclick=()=>closeGift();
window.addEventListener('keydown',e=>{
  if(!giftOpen||e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key))return;e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;const a=actionOf(binds,normalCode(e.code)),out=['Enter','NumpadEnter','Escape'].includes(e.code);
  if(!out&&a&&tryGift([a]))return;if(out||e.code==='Space'||['jump','attack','interact'].includes(a)||a&&isOwn([a]))closeGift();
},true);
/** (v6.10) What was found hangs on a bough, in the order it was found: what is chosen stands in the light, and under it the small scene of
 *  what it does, its key and a line. What was not found leaves no gap (the player discovers). */
let heldAt='',heldThings=[],heldFrom=0;
const SEAL_SAY='등대를 떠났던 두 인장 가운데 하나예요.';
function heldList(){
  const own=GIFTED.filter(k=>can(save,k)).sort((a,b)=>save.abilities.indexOf(a)-save.abilities.indexOf(b));
  return [...own.map(id=>({id,name:giftName(id),say:SKILL_SAY[id],art:RELIC_SPRITE[id]})),...save.seals.map(id=>({id,name:Object.values(WORLD).find(r=>r.seal?.id===id).seal.name,say:SEAL_SAY,art:THINGS[RELIC[id]]})),
    ...(save.gifts||[]).map(id=>({id,name:GIFTS[id].name,say:GIFTS[id].text,art:THINGS[RELIC[id]]}))];
}
function drawHeld(){
  const list=heldList(),c=$('held-bough'),px=parseFloat(getComputedStyle($('game-frame')).getPropertyValue('--page'))||1,room=Math.floor(c.closest('.leaf-body').clientWidth/px),w=Math.min(room,Math.max(260,Math.min(440,list.length*54+80))),H=hangsAt(list.length,w);
  if(!list.some(t=>t.id===heldAt))heldAt=list.at(-1)?.id||'';
  c.width=w;c.height=H.h+22;c.style.width=w*px+'px';c.style.height=c.height*px+'px';heldThings=list.map((t,i)=>({...t,...H.at[i],...spriteOf(t.art)}));
  {const b=c.closest('.leaf-body');b.classList.toggle('flat',room>=300&&b.clientHeight/px<H.h+186);}
  $('held-things').replaceChildren(...heldThings.map(t=>{const b=document.createElement('button');b.type='button';b.className='held-gift';b.dataset.gift=t.id;b.style.cssText=`left:${(t.x-19)*px}px;top:${t.y*px}px;width:${38*px}px;height:${(t.drop+t.h+6)*px}px`;b.innerHTML=sr(t.name);return b;}));
  $('held-goal').innerHTML=night&&!save.ended?goalPics({hour:asleep?'night':'far',lamps:Math.min(LAMP_TOTAL,save.lamps.length),all:LAMP_TOTAL,courts:far?courtsLit():[],homeward:homeward(save),ended:save.ended})+sr($('objective').textContent):'';
  sayHeld(heldAt);
}
function paintBough(now,still){
  const c=$('held-bough'),g=c.getContext('2d'),i=heldThings.findIndex(t=>t.id===heldAt);g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);
  bough(mapRect(g),c.width,Math.max(1,heldThings.length?heldThings.at(-1).row+1:1),heldThings,i,still?1:Math.min(1,Math.ceil((now-heldFrom)/60)/7),still?0:now/1000);
}
function sayHeld(id){
  if(id!==heldAt||!heldFrom)heldFrom=performance.now();heldAt=id;const t=heldThings.find(k=>k.id===id),box=$('held-one');for(const b of $('held-things').children)b.setAttribute('aria-pressed',String(b.dataset.gift===id));
  box.innerHTML=t?`${hasPiece(id)?`<canvas class="piece" id="held-piece" width="${PIECE.w}" height="${PIECE.h}" aria-hidden="true"></canvas>`:''}<div><h3>${t.name}</h3>${hasPiece(id)?`<div class="held-keys">${giftStrip(id)}</div>`:''}<p>${t.say}</p></div>`:'<p class="note">아직 아무것도 걸려 있지 않아요</p>';
  shownFrom=performance.now();if(heldHere())show();
}
for(const ev of ['focusin','click'])$('held-things').addEventListener(ev,e=>{const b=e.target.closest('[data-gift]');if(b&&b.dataset.gift!==heldAt)sayHeld(b.dataset.gift);});
/** Along the bough, or to what hangs nearest on the bough above or below. */
function heldStep(on,side,way){
  const all=[...$('held-things').children],i=all.indexOf(on),H=heldThings;if(i<0)return all[0];if(side||!H.some(t=>t.row!==H[0].row))return all[Math.max(0,Math.min(all.length-1,i+(side||way)))];
  const to=H.map((t,k)=>[t.row===H[i].row+way?Math.abs(t.x-H[i].x):1e9,k]).sort((a,b)=>a[0]-b[0])[0];return to[0]<1e9?all[to[1]]:on;
}
$('held-things').addEventListener('keydown',e=>{
  const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.code];if(!d||turnsLeaf(e)&&/Left|Right/.test(e.code))return;if(!document.activeElement.matches('.held-gift'))return;
  e.preventDefault();e.stopPropagation();const s=/Left|Right/.test(e.code);heldStep(document.activeElement,s?d:0,s?0:d)?.focus({preventScroll:true});
});
/** The map (v4.5, atlas.js): the rooms as they are, as far as they were walked, on a sheet of the garden's own px, shown at a
 *  whole number of screen px. It has the keeper on it, what the keeper lit, and the marks the keeper sets; no goal, no list. */
function fitMap(){
  // (v6.6: it lies on the same sheet as every page, and is as large as that leaves it)
  const c=$('atlas'),dpr=window.devicePixelRatio||1,z=1,u=Math.max(1,Math.round((parseFloat(getComputedStyle($('game-frame')).getPropertyValue('--page'))||1)*dpr));c.style.width=c.style.height='0';
  // the sheet is as large as the window lets it be; what was walked is shown on it as near as it fits, at a whole number,
  // and never smaller than can be read (v5.0: what does not fit is reached by going there: the arrows, or a drag)
  const lies=$('map-body').getBoundingClientRect(),W=lies.width*dpr,H=lies.height*dpr,L=layoutOf(),known=Object.keys(L).filter(id=>chart.seen[id]);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const id of known){const b=L[id];x0=Math.min(x0,b.x);x1=Math.max(x1,b.x+b.w);y0=Math.min(y0,b.y);y1=Math.max(y1,b.y+b.h);}
  // (v6.2) It opens near, about the keeper: a room is then as large as a room can be read. The whole of what is known is one press away.
  const all=Math.max(1,Math.min(Math.floor(Math.min(W/(x1-x0+24),H/(y1-y0+26))),u*2)),near=Math.max(all,u*2),one=near===all||(x1-x0+18)*near<=W&&(y1-y0+18)*near<=H,k=mapFar&&!one?all:near,px=k/dpr;
  $('map-far').hidden=one;if(one)mapFar=false;$('map-far').setAttribute('aria-pressed',String(mapFar));$('map-far').ariaLabel=mapFar?'가까이 보기':'모두 보기';
  mapView={w:Math.floor(W/k),h:Math.floor(H/k),x:0,y:0};mapEdge=[x0-12,y0-14,x1+12,y1+12];
  c.width=mapView.w;c.height=mapView.h;c.style.width=mapView.w*px/z+'px';c.style.height=mapView.h*px/z+'px';$('map-sheet').classList.toggle('small',k<u);
  // the rooms are drawn once, here: nothing of them changes while the map is open, and all of the garden is 40 ms of work
  mapGround??=document.createElement('canvas');mapGround.width=MAP.w;mapGround.height=MAP.h;
  drawAtlas(mapRect(mapGround.getContext('2d')),{part:'ground',chart,save});
  const b=L[currentRoom],at=mapAt||[b.x+(hero.body.x+5)/MAP.scale,b.y+b.h/2];lookMap(at[0],at[1]);
}
/** The part of the sheet that is seen: about (x, y), no further than what is known. What fits whole stands in the middle. */
function lookMap(x,y){
  const [x0,y0,x1,y1]=mapEdge,V=mapView,put=(c,a,b,n)=>b-a<=n?Math.round((a+b-n)/2):Math.round(Math.max(a,Math.min(b-n,c-n/2)));
  V.x=put(x,x0,x1,V.w);V.y=put(y,y0,y1,V.h);
  const L=layoutOf(),names=[...$('map-names').children],to=V.w/(parseFloat($('atlas').style.width)||V.w);
  for(const s of names)s.hidden=false;const wide=names.map(s=>Math.ceil(s.offsetWidth*to/2)+1),tall=(names[0]?.offsetHeight||0)*to;   // (as wide as they are written, in px of the sheet: one ran over the border. Codex)
  const over=[];
  for(const [n,s] of names.entries()){                          // over the middle of what is known of the room
    const id=s.dataset.room,b=L[id],C=MAP.column/MAP.scale;let a=99,e=-1;for(let i=0;i<31;i++)if(chart.seen[id]>>i&1){a=Math.min(a,i);e=i;}
    const half=wide[n],[mid,foot]=nameAt(chart,save,id,b.x+Math.min(b.w,(a+e+1)/2*C),half);
    over.push({s,x:mid-V.x,y:foot-V.y,half,lo:b.x-V.x,hi:b.x+b.w-V.x});
  }
  // (v6.7) two that would run into each other give way, and the room one stands in keeps its place
  for(const {s,x:X,y:Y,half} of spread(over.sort((a,b)=>(b.s.dataset.room===currentRoom)-(a.s.dataset.room===currentRoom)),tall)){
    s.hidden=X===null||X<half+9||X>V.w-half-9||Y<tall+8||Y>V.h-10;if(X===null)continue;s.style.left=X/V.w*100+'%';s.style.top=Y/V.h*100+'%';
  }
}
let mapEdge=[0,0,MAP.w,MAP.h];
let mapGround=null;
/** (v6.10) The marks of the pages, the sprigs of the rest and the rings under the thumbs are drawn once, in sheet-art.js. */
layMarks();
{const h=document.querySelector('#intro h2'),c=drawn(TITLE.w,TITLE.h,title);h.setAttribute('aria-label','LUMENFALL');h.textContent='';const i=document.createElement('i');i.className='title-name';i.style.cssText=`--w:${TITLE.w};--h:${TITLE.h};background-image:url(${c.toDataURL()})`;h.append(i);}
function drawMap(){
  const g=$('atlas').getContext('2d'),put=mapRect(g),V=mapView,rect=(x,y,w,h,c,a)=>put(x-V.x,y-V.y,w,h,c,a);g.globalAlpha=1;g.clearRect(0,0,V.w,V.h);g.save();g.beginPath();g.rect(0,0,V.w,V.h);g.clip();g.drawImage(mapGround,-V.x,-V.y);
  drawAtlas(rect,{part:'marks',chart,save,at:{id:currentRoom,x:hero.body.x+5,y:hero.body.y+18,f:hero.facing},blink:Math.floor(mapTicks/30),cursor:mapAt});
  // in the morning, until a far garden burns, the ways that were shut and are not are lit from their near end
  if(far&&!save.lit.length&&!homeward(save)){const k=Math.floor(mapTicks/8)%12;for(const [x,y,i] of dawnWays(chart))rect(x-1,y-1,3,3,INK.lit,k>=6||i<=k*2?.95:.35);}
  g.restore();g.globalAlpha=1;
  // where the known garden goes on past the edge of the sheet, the edge says so
  {const [x0,y0,x1,y1]=mapEdge,cx=V.w>>1,cy=V.h>>1,go=Math.floor(mapTicks/30)%2;for(const [on,x,y,dx,dy] of [[V.x>x0+4,4-go,cy,-1,0],[V.x+V.w<x1-4,V.w-5+go,cy,1,0],[V.y>y0+6,cx,4-go,0,-1],[V.y+V.h<y1-4,cx,V.h-5+go,0,1]])
    if(on)for(const rim of [1,0])for(let i=-4;i<=4;i++){const a=Math.abs(i);put(x-dx*a+(dx?0:i)-rim,y-dy*a+(dy?0:i)-rim,(dx?2:1)+rim*2,(dy?2:1)+rim*2,rim?INK.paper:INK.keeper,1);}}
  const over=mapAt&&roomAt(chart,mapAt[0],mapAt[1])||null,id=over||currentRoom;$('map-where').textContent=nameOf(id,WORLD[id].name);
  for(const s of $('map-names').children)s.classList.toggle('here',s.dataset.room===id);
}
function openMap(){
  lampHold=-1;
  mapLooked=true;$('map-button').classList.remove('fresh');
  walk(chart,currentRoom,hero.body.x+5);mapAt=null;mapTicks=0;mapHeld=0;
  const L=layoutOf(),names=$('map-names');names.replaceChildren();
  for(const id of Object.keys(L)){if(!chart.seen[id])continue;const s=document.createElement('span');s.dataset.room=id;s.textContent=nameOf(id,WORLD[id].name);names.append(s);}
  $('map-note').hidden=chart.pins.length>0||settingsNow().pinned===true;if(!onThumbs())$('map-note').innerHTML=`${kb('interact')} 표식 · ${kb('jump')} 모양`;fitMap();syncPins();drawMap();
}
/** The four signs, each a button; the chosen one is lit. */
function syncPins(picked=false){
  $('pin-name').style.visibility=picked?'visible':'hidden';             // (its name is said when it is chosen)
  for(const b of $('map-pins').children){b.setAttribute('aria-pressed',String(b.dataset.pin===pinKind));}$('pin-name').textContent=PIN_NAME[pinKind];
}
const PIN_NAME={thorn:'위험한 곳',star:'다시 올 곳',arrow:'닿지 못한 곳',ring:'닫힌 곳'};
for(const k of PIN_KINDS){
  const b=document.createElement('button');b.type='button';b.dataset.pin=k;b.setAttribute('aria-label',PIN_NAME[k]);
  const c=document.createElement('canvas');c.width=c.height=10;drawPin(mapRect(c.getContext('2d')),k,1,1);b.append(c);
  b.onclick=()=>{pinKind=k;syncPins(true);$('atlas').focus({preventScroll:true});};$('map-pins').append(b);
}
/** Near, or the whole of what is known. */
function spanMap(to=!mapFar){if($('map-far').hidden||to===mapFar)return;mapFar=to;fitMap();drawMap();audio.play('step');}
$('map-far').onclick=()=>{spanMap();$('atlas').focus({preventScroll:true});};
$('atlas').addEventListener('wheel',e=>{e.preventDefault();if(Math.abs(e.deltaY)>3)spanMap(e.deltaY>0);},{passive:false});
function pressMap(x,y,reach){
  const did=press(chart,x,y,pinKind,reach);audio.play(did==='set'?'save':did==='gone'?'heft':'deny');
  if(did==='set'||did==='gone'){persist();if(did==='set'&&settingsNow().pinned!==true)keepSettings({pinned:true});$('map-note').hidden=true;}
  drawMap();
}
/** The arrows walk a cursor over the sheet, the key of looking or of the cut sets a mark or takes it away, the leap turns
 *  to the next sign: so the map is whole on a keyboard and on a pad. */
/** Up is no key of the play, so it is heard here, while the map lies open and nothing else has the key (Codex: the rooms above
 *  could not be come to). */
const mapUp=new Set(),upKey=e=>(e.code==='ArrowUp'||e.code==='KeyW')&&!actionOf(binds,e.code);
window.addEventListener('keydown',e=>{if(mapOpen&&!keysOpen&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&upKey(e)){mapUp.add(e.code);e.preventDefault();}});
window.addEventListener('keyup',e=>mapUp.delete(e.code));window.addEventListener('blur',()=>mapUp.clear());
/** A pad goes through the pages as the keys do (Codex): the cross walks from button to button, A presses, B goes back, the
 *  shoulders turn the leaf; the button left of Start opens the map. On the map the cross is the cursor. */
// (Shift is the wind's step, and half of Shift+Tab: it speaks when it is let go, if nothing came between)
let shiftDown=false,shiftAlone=false;const isShift=e=>e.code==='ShiftLeft'||e.code==='ShiftRight';
window.addEventListener('keydown',e=>{if(!mapOpen)return;if(!isShift(e))shiftAlone=false;else if(!e.repeat&&actionOf(binds,normalCode(e.code))==='dash')shiftDown=shiftAlone=true;},true);
window.addEventListener('keyup',e=>{if(isShift(e)&&shiftAlone){shiftAlone=false;if(mapOpen)spanMap();}},true);
let padHeld=0;
function padMenu(dt,input){
  seePad(input);
  if(input.lastDevice!=='gamepad'||document.hidden)return false;
  const over=keysOpen||creditsOpen,leaf=started&&!endingOpen&&!over?leafOpen():'';
  if(leaf&&(input.pressed('prev')||input.pressed('next'))){
    stepLeaf(input.pressed('next')?1:-1);return true;
  }
  const P=keysOpen?$('keys-panel'):creditsOpen?$('credits-panel'):giftOpen?$('gift-panel'):settingsOpen?$('settings-panel'):!started?$('intro'):endingOpen?$('ending'):paused?$('pause-panel'):journalOpen?$(LEAF_PANEL[bookPage]):null;
  if(!P)return false;
  if(giftOpen){const did=['jump','attack','dash','interact'].filter(a=>input.pressed(a));if(tryGift(did))return true;if(did.length&&isOwn(did)){closeGift();return true;}}
  const on=document.activeElement,way=(input.down('down')?1:0)-(input.down('up')?1:0),side=(input.down('right')?1:0)-(input.down('left')?1:0),go=way||side;
  if(input.pressed('confirm')){if(endingOpen&&!over&&endSkip())return true;if(P.contains(on)&&on.matches('button,a[href]')){on.click();return true;}}
  if(input.pressed('cancel')){if(keysOpen)closeKeys();else if(creditsOpen)$('close-credits').click();else if(giftOpen)closeGift();else if(settingsOpen)settingsBack();else if(paused)restBack();else if(journalOpen)toggleJournal(false);return true;}
  if(!go){padHeld=0;return false;}
  const first=!padHeld,again=padHeld>.4;padHeld+=dt;if(!first&&!again)return true;if(again)padHeld-=.11;
  if(heldHere()&&!over){heldStep(on,Math.sign(side),way)?.focus({preventScroll:true});return true;}
  if(journalOpen&&!over){
    const list=[...$('journal-list').querySelectorAll('.journal-entry')],i=list.indexOf(on),page=$('journal-page');
    if(on===page){if(side<0)list.find(b=>b.classList.contains('current'))?.focus();else if(way)page.scrollTop+=way*48;}
    else if(way||first){const to=listStep(on,way?0:Math.sign(side),way);if(to)to.focus();else if(side>0)page.focus({preventScroll:true});}
    return true;
  }
  const all=[...P.querySelectorAll('button,a[href]')].filter(b=>b.offsetParent&&!b.disabled),i=all.indexOf(on);all[i<0?0:Math.max(0,Math.min(all.length-1,i+go))]?.focus({focusVisible:true});
  return true;
}
function mapTick(dt,input){
  if(document.activeElement?.closest?.('#map-pins,#close-map,#map-far,.ribbons')){if(!(++mapTicks%(far&&!save.lit.length?8:30)))drawMap();return;}
  const dx=(input.down('right')?1:0)-(input.down('left')?1:0),dy=(input.down('down')?1:0)-(input.down('up')||mapUp.size?1:0),pad=input.lastDevice==='gamepad';
  if(pad&&input.pressed('cancel')){input.consume('dash');toggleMap(false);return;}
  if(dx||dy){
    const L=layoutOf()[currentRoom];if(!mapAt)mapAt=[L.x+Math.round((hero.body.x+5)/MAP.scale),L.y+Math.round((hero.body.y+9)/MAP.scale)];
    else if(!mapHeld||mapHeld>.22&&!(mapTicks%2)){
      const [x0,y0,x1,y1]=mapEdge,V=mapView,go=mapHeld>.9?4:2;mapAt=[Math.max(Math.min(x0,V.x)+4,Math.min(Math.max(x1,V.x+V.w)-5,mapAt[0]+dx*go)),Math.max(Math.min(y0,V.y)+4,Math.min(Math.max(y1,V.y+V.h)-5,mapAt[1]+dy*go))];
      const ex=Math.min(40,V.w/4),ey=Math.min(26,V.h/4),cx=mapAt[0]<V.x+ex?mapAt[0]-ex+V.w/2:mapAt[0]>V.x+V.w-ex?mapAt[0]+ex-V.w/2:V.x+V.w/2,cy=mapAt[1]<V.y+ey?mapAt[1]-ey+V.h/2:mapAt[1]>V.y+V.h-ey?mapAt[1]+ey-V.h/2:V.y+V.h/2;
      if(cx!==V.x+V.w/2||cy!==V.y+V.h/2)lookMap(cx,cy);                // (the sheet goes along when the cursor nears its edge)
    }
    mapHeld+=dt;drawMap();
  }else mapHeld=0;
  if(input.pressed(pad?'attack':'dash')){if(shiftDown)shiftDown=false;else spanMap();return;}
  if(input.pressed('jump')){pinKind=PIN_KINDS[(PIN_KINDS.indexOf(pinKind)+1)%PIN_KINDS.length];syncPins(true);audio.play('step');}
  if(input.pressed('interact')||!pad&&input.pressed('attack')){
    if(!mapAt){const L=layoutOf()[currentRoom];mapAt=[L.x+Math.round((hero.body.x+5)/MAP.scale),L.y+Math.round((hero.body.y+9)/MAP.scale)];}
    pressMap(mapAt[0],mapAt[1],5);
  }
  if(!(++mapTicks%(far&&!save.lit.length?8:30)))drawMap();
}
{
  // a drag moves the sheet, a press that did not move sets a mark
  const at=e=>{const b=$('atlas').getBoundingClientRect();return [mapView.x+Math.floor((e.clientX-b.left)/b.width*mapView.w),mapView.y+Math.floor((e.clientY-b.top)/b.height*mapView.h)];};let pull=null;
  $('atlas').addEventListener('pointerdown',e=>{pull={x:e.clientX,y:e.clientY,cx:mapView.x+mapView.w/2,cy:mapView.y+mapView.h/2,far:false};try{$('atlas').setPointerCapture(e.pointerId);}catch{}});
  $('atlas').addEventListener('pointermove',e=>{
    if(pull&&e.buttons){
      const b=$('atlas').getBoundingClientRect(),dx=(e.clientX-pull.x)/b.width*mapView.w,dy=(e.clientY-pull.y)/b.height*mapView.h;if(Math.hypot(e.clientX-pull.x,e.clientY-pull.y)>6)pull.far=true;
      if(pull.far){mapAt=null;lookMap(pull.cx-dx,pull.cy-dy);drawMap();return;}
    }
    if(e.pointerType==='touch')return;mapAt=at(e);drawMap();});
  $('atlas').addEventListener('pointerleave',()=>{if(pull&&pull.far)return;mapAt=null;if(mapOpen)drawMap();});
  $('atlas').addEventListener('click',e=>{const was=pull;pull=null;if(was&&was.far)return;const [x,y]=at(e);pressMap(x,y,e.pointerType==='touch'?8:5);});
}
/**
 * The chronicle (v2.8): the garden's history in four chapters, read in the order it happened. A memory that was found
 * shows its title and, on the right, what it says; one that was not shows only how it can be found, never where. The
 * list is the art bot's (found entries like visited rooms of the map, missing ones dashed and empty).
 */
/** (v4.5) Which pages of the chronicle were opened. Kept with the player's settings; what was found before this version counts as read. */
function pagesRead(){
  let p=settingsNow().pages;
  if(!Array.isArray(p)){p=[...story.memories,...story.farMem].map(id=>id+(story.rested.includes(id.split(':')[0])&&UNDER[id]?'+':''));keepSettings({pages:p});}
  return new Set(p);
}
pagesRead();                                                         // (from the first minute, so that the very first memory found is one not read yet)
function turnPage(id){const p=pagesRead();p.add(id);keepSettings({pages:[...p]});}
/** A page is read when it was opened by hand, or stayed on for a moment with the keys; never because the chronicle opened on it
 *  or the keys went past it (v5.5.1). */
const PAGE_STAY=900;let pageWait=0,pageByHand=true;
function pageRead(b){
  clearTimeout(pageWait);if(!b.classList.contains('unread'))return;
  b.classList.remove('unread');b.removeAttribute('aria-description');turnPage(b.dataset.page);
}
/** (v6.2) How a memory that is missing can be reached, as a picture before its room: on the wing, on the way, for shards, once the room is awake. */
const GATE_PIC={reach:'feather',touch:'walk',light:'shard',awake:'lamp'};
/** There is more under the foot of the page: only then does it fade out there. */
/** (v6.6) Whatever goes on under its lower edge fades there. */
const SCROLLS=[$('journal-page'),$('journal-list'),$('pause-tiles'),$('credits-panel').querySelector('.scroll'),$('keys-panel').querySelector('.leaf-body'),$('held-panel').querySelector('.leaf-body')];
function pageMore(){for(const e of SCROLLS)e.classList.toggle('more',e.scrollHeight-e.scrollTop-e.clientHeight>6);}
for(const e of SCROLLS)e.addEventListener('scroll',pageMore,{passive:true});
// from the list one goes right into the page, up and down in it, and left back to the list
$('journal-page').addEventListener('keydown',e=>{
  const d={ArrowDown:1,ArrowUp:-1}[e.code];if(!d&&(e.code!=='ArrowLeft'||turnsLeaf(e)))return;e.preventDefault();e.stopPropagation();
  if(d)$('journal-page').scrollTop+=d*48;else $('journal-list').querySelector('.current')?.focus();
});
function drawJournal(){
  clearTimeout(pageWait);
  const pages=pagesRead(),unread2=id=>!pages.has(id);
  const list=$('journal-list'),pageEl=$('journal-page');list.replaceChildren();
  const page=(kicker,title,paras,dim=false)=>{
    pageEl.replaceChildren();pageEl.classList.toggle('dim',dim);
    const k=document.createElement('small');k.textContent=kicker;const h=document.createElement('h3');h.textContent=title;pageEl.append(k,h);
    for(const text of paras){const p=document.createElement('p');p.textContent=text;pageEl.append(p);}
    pageEl.scrollTop=0;requestAnimationFrame(pageMore);
  };
  const entry=(label,found,show)=>{
    const b=document.createElement('button');b.type='button';b.className='row journal-entry '+(found?'found':'missing');b.textContent=label;
    const look=()=>{clearTimeout(pageWait);for(const o of list.querySelectorAll('.current'))o.classList.remove('current');b.classList.add('current');show();};
    b.onfocus=()=>{look();if(pageByHand)pageWait=setTimeout(()=>{if(journalOpen&&b.isConnected)pageRead(b);},PAGE_STAY);};
    b.onclick=()=>{look();pageRead(b);};
    list.append(b);return b;
  };
  const heading=(name)=>{const h=document.createElement('h3');h.textContent=name;list.append(h);};
  // (v6.10) what is not there yet is a small hollow mark at the foot of its chapter; which of them it is, its page says
  let yet=null;const missing=(label,say,show)=>{if(!yet){yet=document.createElement('div');yet.className='yet';list.append(yet);}const b=entry('',false,show);b.innerHTML=sr(label+(say?` · ${say}`:''));yet.append(b);return b;};
  let first=null;
  for(const c of chronicle(story)){
    heading(c.name);yet=null;
    for(const e of [...c.entries.filter(e=>e.found),...c.entries.filter(e=>!e.found)]){
      const seen=save.visited.includes(e.roomId)||story.memories.some(id=>id.startsWith(e.roomId+':'));
      // (v3.1) once the room's echo rests, what it kept back about that night opens under the night's memory
      const who=!e.far&&ECHOES[e.roomId]?PEOPLE[ECHOES[e.roomId].who].split(' · ')[0]:'',under=!e.far&&story.rested.includes(e.roomId)&&UNDER[e.id]?[`— ${who}가 감춰 둔 말 —`.replace('오린가','오린이').replace('타렌가','타렌이'),UNDER[e.id]]:[];
      const b=e.found?entry(e.title+(under.length?' ◦':''),true,()=>{page(`${ERA_NAME[e.era]} · ${e.room}`,e.title,[...(story.heard.includes(e.id)?[e.text,`“${REMARKS[e.id]}” — ${who}`]:[e.text]),...under]);if(under.length){const ps=pageEl.querySelectorAll('p');ps[ps.length-2].className='under-mark';ps[ps.length-1].className='under';}})
        :missing(seen?e.room:'아직 가 보지 못한 곳',GATE_HINT[e.gate][1],()=>{page(ERA_NAME[e.era],seen?e.room:'아직 가 보지 못한 곳',[GATE_HINT[e.gate][1]],true);pageEl.querySelector('p').insertAdjacentHTML('afterbegin',icon(GATE_PIC[e.gate]));});
      if(e.found){b.dataset.page=e.id+(under.length?'+':'');if(unread2(b.dataset.page)){b.classList.add('unread');b.insertAdjacentHTML('beforeend','<i class="new" aria-hidden="true"></i>');b.setAttribute('aria-description','아직 읽지 않음');}}
      if(e.found&&!first)first=b;
    }
  }
  heading('정원을 지키던 이들');yet=null;
  for(const who of [...peopleShown()].sort((a,b)=>story.met.includes(b)-story.met.includes(a))){
    const name=PEOPLE[who],met=story.met.includes(who),rooms=Object.entries(ECHOES).filter(([,e])=>e.who===who).map(([id])=>(ROOMS[id]||FAR[id]).name).join(' · ');
    (met?f=>entry(name.split(' · ')[0],true,f):f=>missing('아직 만나지 못한 이','',f))(()=>{
      if(!met){page('남은 잔상','아직 만나지 못한 이',['방마다 누군가의 잔상이 앉아 있습니다. 다가가 귀를 기울여 보세요.'],true);return;}
      const own=Object.keys(ECHOES).filter(id=>ECHOES[id].who===who);
      const said=[...story.heard.filter(id=>own.includes(id.split(':')[0])).map(id=>REMARKS[id]),...story.rested.filter(r=>own.includes(r)).map(r=>CLOSING[r])];
      page('남은 잔상',name,[`${rooms}에 잔상이 남아 있습니다.`,...(own.some(r=>story.rested.includes(r))?['쉬게 된 방에서는, 기억 속 사람들이 잔상에게 돌아갔습니다.']:[]),...(said.length?said.map(l=>`“${l}”`):['찾은 기억이 있으면, 잔상이 그 기억에 대해 한마디를 들려줍니다.'])]);
      pageEl.prepend(portrait(who,own.every(r=>story.rested.includes(r))));
    });
  }
  heading('마지막 장');yet=null;
  const n=story.memories.length;
  const ian=story.named?'이안':IAN.veiled.split(' · ')[0],said=l=>l.replaceAll('*','');
  const last=story.truth?entry(CHOICE[story.choice||'answer'].title.split(' — ')[0],true,()=>{page('마지막 이야기',CHOICE[story.choice].title,[
      `${ian}: ${said(DUEL.start)}`,...DUEL.layers.flatMap(l=>[`${ian}: ${l.accuse}`,l.who==='sky'?said(l.reply):`${l.who==='taren'?'타렌':'세라'}: ${l.reply}`]),
      ...(story.named?[said(DUEL.callName),`이안: ${said(DUEL.questionNamed)}`]:[`${ian}: ${said(DUEL.question)}`]),
      said((story.named?NAMED_END:TRUTH_END)[story.choice]),story.named?NAMED_MORE[story.choice]:CHOICE[story.choice].line,'— 답한 등대들 —',...FAR_GARDENS.slice(0,farLit(story)).map(g=>`${g[0]} · ${g[1]}`)]);pageEl.prepend(portrait(story.named?'ian':'ianveiled',false));})
    :missing('닫혀 있는 이야기','',()=>page('마지막 이야기','아직 닫혀 있는 이야기',story.ended.day?['가장 깊은 밤의 끝에서, 누군가 장미창 아래로 옵니다.',`기억 ${n} / ${MEMORY_TOTAL}`]:['이 장은 아직 쓰이지 않았습니다.'],true));
  $('journal-foot').textContent=`기억\u00a0${n}/${MEMORY_TOTAL} · 만난\u00a0잔상\u00a0${metShown()}/${peopleShown().length} · 쉬게\u00a0된\u00a0잔상\u00a0${story.rested.length}/${Object.keys(CLOSING).length} · 감춰\u00a0둔\u00a0말\u00a0${Object.keys(UNDER).filter(id=>story.rested.includes(id.split(':')[0])).length}/${Object.keys(UNDER).length}`;
  return story.truth?last:first||list.querySelector('.journal-entry');
}
/** (v6.10) The chronicle, or the page of what one carries: two pages of the book, one state. Its key on the other page turns to the chronicle. */
function toggleJournal(value=!journalOpen||bookPage!=='journal',page='journal'){lampHold=-1;
  if(!started||giftOpen||endingOpen||keysOpen||creditsOpen||words||scene_()||truth||duel||finale)return;if(paused)togglePause(false);if(mapOpen)toggleMap(false);
  clearTimeout(pageWait);journalOpen=value;if(value)bookPage=page;for(const p of ['journal','held'])$(LEAF_PANEL[p]).hidden=!value||bookPage!==p;
  if(value&&page==='held'){app.input.script.releaseAll();touchActions.clear();heldFrom=0;drawHeld();hangRibbons();($('held-things').querySelector('[aria-pressed=true]')||ribbons.querySelector('.on')).focus({preventScroll:true});return;}
  if(value){const b=drawJournal();app.input.script.releaseAll();touchActions.clear();$('journal-button').classList.remove('fresh');pageByHand=false;b.focus();pageByHand=true;}else{clearTimeout(pageWait);$('view').focus({preventScroll:true});}
  hangRibbons();
}
/** The line of the title that says how much of the garden's story has been remembered. */
/** The keepers the chronicle lists: the four of the home garden, and the three far ones once the far road is open. */
function peopleShown(){return Object.keys(PEOPLE).filter(w=>farOpen(story)||story.met.includes(w)||!['naru','seola','choa'].includes(w));}
const metShown=()=>peopleShown().filter(w=>story.met.includes(w)).length;
function refreshChron(){
  $('intro-chron').textContent=story.truth?`${CHOICE[story.choice].title}${story.named?' · 이안':''} · 기억 ${story.memories.length} / ${MEMORY_TOTAL}`:`기록서 · 기억 ${story.memories.length} / ${MEMORY_TOTAL}`;
}
function toggleMap(value=!mapOpen){
  if(value===mapOpen||!started||giftOpen||endingOpen||keysOpen||creditsOpen||words||scene_()||truth||duel||finale)return;        // (its button can be clicked while words show: the QA bot)
  if(paused)togglePause(false);if(journalOpen&&value)toggleJournal(false);if(value&&!mapOpen)rlog.map(currentRoom);mapOpen=value;$('map-panel').hidden=!value;
  hangRibbons();if(value){mapFar=false;openMap();app.input.script.releaseAll();touchActions.clear();$('atlas').focus({preventScroll:true});}else $('view').focus({preventScroll:true});
}
// ---------------------------------------------------------------------------------------------------------------
// The far road (v3.0). One verb: carry the home fire to a dark lighthouse and keep it alive on the way. Each garden
// asks one thing (the design bot): the salt-wind court asks for timing, the court of first snow for a choice of way,
// the mint hill for the blade. The fire is the keeper's own light: as it fails, the world narrows.
const FAR_SWIFT=270;                                                 // "the early step": the three lighthouses and the road home (v3.9; 210 s to the third lighthouse before)
const FARVIEW={get lit(){return darkTarget<=0;},get gust(){return gustState;},get clock(){return roomClock;},get gave(){return stoneGave;},get cold(){return stoneCold;},get bush(){return bushHp;},get age(){return lightAge;},get ember(){return ember;}};
/** The wind of the salt court and of the road home: 2 s of still air, 1 s in which everything leans (the warning), 2 s of
 *  wind from the right (v4.9: in the salt court, which is walked westward, from the left). Behind a wall it passes overhead; anywhere else it pushes the keeper back. @returns whether it does */
function windTick(dt,hx){
  const ph=roomClock%EMBER.gustCycle,was=gustState;
  gustState=ph>=EMBER.gustCycle-EMBER.gustBlow?2:ph>=EMBER.gustCycle-EMBER.gustBlow-EMBER.gustLead?1:0;
  if(gustState!==was)audio.play(gustState===2?'gust-blow':gustState===1?'gust-rise':'gust-fall');
  inLee=room.breaks.some(([a,b])=>hx>=a&&hx<b)||inNook(room,hx,hero.body.y+18);exposed=gustState===2&&!inLee;
  if(exposed&&!(lip&&atLip)){hero.body.moveX((room.wind||-1)*EMBER.gustPush*dt,()=>{});hero.body.updateContacts();hero.anim.x=hero.body.x+5;}   // (to lean out of the still air into it costs as much as to stand in it: free, no one would ever have to wait. Tried in v3.9 for the map bot: the blind bot walked through)
  return exposed;
}
/** (v3.9, docs/decisions/0027) The way home. The dark comes from behind (chase.js); the wind, the snow and the mist of the
 *  three gardens stand in the way; a lantern on it stops the dark for a moment and is where the keeper runs from again. */
const FAREWELL=6.4;                                                  // s from the beacon's catching to the last words: Ian speaks between
const FAR_NOTE='한 등대가 깨면, 나머지도 숨을 쉽니다.<br><span>불씨가 약해질수록 세상이 좁아집니다. 화로와 켜 둔 등불 곁에서 되살리세요.</span>',ROAD_NOTE='어둠이 뒤를 쫓습니다. 멈추지 말고 고향으로 달리세요.<br><span>이 길의 등불은 불씨를 채워 주지 않아요. 켜면 어둠이 잠시 멎고, 꺼졌을 때 거기서 다시 달립니다.</span>';
let outWhy='dark',chase=null,carry=null,answerAge=[],homeHush=false,bellIn=-1,burnBeat=0,nearBeat=0;                 // (bellIn: s until the home bell is heard, faint, after the third light)
/** (v6.1) The fire that was brought home stays as large as it was made. */
const homeAt=()=>save.ended&&save.way>0;
const answered=new Set(save.answered||[]),broughtHome=()=>save.way>1?save.way-1:0;
/** How the road is taken up: with the fire and the distance of the room before; whole, out of the third garden; or with
 *  60 of the fire by the light last reached (after it went out, or a page opened again). */
/** `relitWay`: it begins again after the fire went out. A page opened again keeps the fire it had (on the road at most
 *  what a restart gives), so that to reload neither mends nor costs what is brought home (the QA bot). */
function startWay(hx,from,relitWay){
  if(from&&carry){ember=carry.ember;chase=carryChase(carry.chase,carry.hx,hx);}
  else if(from){ember=EMBER.full;chase=newChase(hx,CHASE.behind,CHASE.enter);}
  else{ember=relitWay||!save.fire?ROAD.relight:room.way?Math.max(20,Math.min(ROAD.relight,save.fire)):save.fire;chase=newChase(hx,CHASE.behind,CHASE.grace,paceFor(save.wayOuts[currentRoom]||0));if(room.way)chase.wait=CHASE.wait;}
  carry=null;burnBeat=0;nearBeat=0;
}
function wayTick(dt){
  if(!homeward(save)){                                               // the beacon burns: the dark draws back out of the west arch
    chase.x-=90*dt;chase.touch=false;ember=EMBER.full;syncEmber();if(chase.x<-60)chase=null;return;
  }
  if(transitionTime>0||dropping){curtains(hero.body.x+5,hero.body.y+9);syncEmber();return;}   // (a curtain is shut from the first step: the map bot)
  const hx=hero.body.x+5,hy=hero.body.y+9,feet=hero.body.y+18,home=!room.way;
  for(let i=0;i<answerAge.length;i++)if(answerAge[i]>=0)answerAge[i]+=dt;
  if(home){stepChase(chase,hx,dt,{gentle:save.gentle,stop:CHASE.homeX});chase.touch=false;syncEmber();return;}
  const takes=[];let gain=0,warmed=0;
  if(windTick(dt,hx))takes.push(story.choice==='open'?ROAD.gustOpen:ROAD.gust);
  const said=stepChase(chase,hx,dt,{blowing:gustState===2,gentle:save.gentle,moved:!!hero.vx||!hero.grounded||attack>0}),touch=chase.touch;
  if(said==='wake')audio.play('dark-resume');
  if(room.stones){
    if(!inLee)takes.push(ROAD.frost);                                // (a wall keeps the driven snow off too)
    for(let i=0;i<room.stones.length;i++){
      const [sx,sy]=room.stones[i];
      if(stoneCold[i]||touch||!hero.grounded||Math.abs(hx-sx)>=14||Math.abs(feet-sy)>=3)continue;
      // it gives while the keeper stands on it: warmth for ground lost to the dark (stoneGave counts to stoneMax, as in the snow garden)
      if(stoneGave[i]===0){audio.play('warm-stone');burst(sx,sy-6,COLORS.gold,8);}
      const g=Math.min(ROAD.stoneRate*dt,ROAD.stone*(1-stoneGave[i]/EMBER.stoneMax));warmed+=g;stoneGave[i]+=g*EMBER.stoneMax/ROAD.stone;
      if(stoneGave[i]>=EMBER.stoneMax-.01)stoneCold[i]=true;
    }
  }
  if(room.stems)for(let i=0;i<room.stems.length;i++)if(bushHp[i]>0&&Math.abs(hx-room.stems[i][0])<EMBER.mistReach&&Math.abs(feet-room.stems[i][1])<70){takes.push(ROAD.mist);break;}
  // the far lighthouses answer the one who passes: nine of them where the window stayed shut, the three relit where it was opened
  for(let i=0;i<room.answers.length;i++){
    const key=`${currentRoom}:${i}`;if(answered.has(key)||hx<room.answers[i]||story.choice==='open'&&i!==1)continue;
    answered.add(key);save.answered.push(key);answerAge[i]=0;gain+=ROAD.answer;audio.play('far-answer-'+(story.choice==='open'?(room.way-1)*2:(room.way-1)*3+i));
  }
  ember=Math.max(0,Math.min(EMBER.full,ember+(touch?0:gain+warmed)-roadDrain(takes,touch,save.gentle)*dt));
  // it is heard before it is seen: a pulse that quickens as it nears; at the keeper's back, the fire itself
  if(touch){burnBeat-=dt;if(burnBeat<=0){burnBeat=.22;audio.play('dark-burn');trauma=Math.max(trauma,.5);}}
  else{burnBeat=0;const k=nearness(chase,hx);if(chase.hold>0||k<=0)nearBeat=Math.min(nearBeat,.2);else if((nearBeat-=dt)<=0){nearBeat=1.1-.74*k;audio.play('dark-near',k);}}
  if(ember>0&&ember<20){lowBeat-=dt;if(lowBeat<=0){lowBeat=1.2;audio.play('ember-low');}}else lowBeat=0;
  syncEmber();
  if(ember<=0){emberOut(touch?'dark':'cold');return;}
  mothNear=false;curtains(hx,hy);
}
/** The fire that was carried home is given back to the beacon: the journey and its clock end here. */
function homeFire(){
  if(!mayEnd())return;
  const [x,y]=room.beacon,n=cellsOf(ember);
  save.way=1+n;save.ended=true;farDone=time;darkTarget=0;lightAge=0;health=heartsOf(save);ember=EMBER.full;
  const d=env.dark;env=dawnEnvironment(room);env.dark=d;env.darkFar=d*FAR_NIGHT;app.renderer.setEnvironment(env);
  for(let i=0;i<lampLit.length;i++){lampLit[i]=true;living.kindle(i);}
  if(sconceSwitch)sconceSwitch.setAll(()=>1);
  hitstop=Math.max(hitstop,6);trauma=1.6;audio.play('home-beacon');burst(x,y-50,COLORS.gold,14+n*10);spawnFx('spark',x,y-36);
  for(let i=0;i<n;i++)rings.push({x,y:y-52,r0:8,r1:70+i*44,life:.7+i*.22,max:.7+i*.22,w:i?1:2,a:.8});   // (the more fire brought, the further its light runs)
  wakeAge=0;living.wake();afterglow=6;syncStory();
  persist();syncHud();recordRun();lastRec=recordRun('journey',Math.max(1,Math.round(wholeTime())));syncGentle();
  story.ended.far=true;shown.delete('far');if(!story.owed.includes('far'))story.owed.push('far');keepStory();refreshChron();
  farEnd=0;syncPlace();
}
function farTick(dt){
  if(lightAge>=0)lightAge+=dt;
  if(farEnd>=0&&!endingOpen){const was=farEnd;farEnd+=dt;if(was<.4&&farEnd>=.4){syncMood();if(homeHush){homeHush=false;audio.hush(false,2);}}if(was<1.5&&farEnd>=1.5)notify(...HOMEWARD.ian(story),FAREWELL-1.7,2);
    if(farEnd>=FAREWELL){farEnd=-1;playWords(LINES[story.choice==='open'?'farEpilogueOpen':'farEpilogue'],showEnding);}}
  if(bellIn>0&&(bellIn-=dt)<=0)audio.play('bell-faint');
  if(chase&&(room.way||currentRoom==='atrium')){wayTick(dt);return;}
  if(!room.lighthouse||darkTarget<=0){ember=EMBER.full;syncEmber();if(room.lighthouse&&room.works&&transitionTime<=0&&!endingOpen)stillThere(dt);return;}   // (at home and in a garden that is awake the fire is whole)
  if(transitionTime>0||endingOpen){curtains(hero.body.x+5,hero.body.y+9);syncEmber();return;}
  const hx=hero.body.x+5,hy=hero.body.y+9,feet=hero.body.y+18,k=save.gentle?.5:1;
  let drain=0,gain=0;
  // the brazier and every lantern that burns give it back
  const byFire=Math.hypot(hx-room.checkpoint[0],hy-(room.checkpoint[1]-12))<REST_SAFE;
  if(byFire){gain=EMBER.restGain;if(!atBrazier&&ember<92)audio.play('ember-take');}
  atBrazier=byFire;
  for(let i=0;i<lampLit.length;i++)if(lampLit[i]&&Math.hypot(hx-room.lamps[i][0],hy-(room.lamps[i][1]-4))<LAMP_SAFE)gain=Math.max(gain,EMBER.lampGain);
  if(room.breaks){
    if(windTick(dt,hx))drain+=emberFor(story.choice).gustDrain;
  }
  if(room.stones){
    // snow: open ground cools the fire. A warm stone gives up to 50 and then lies cold; it warms again while nobody
    // stands on it (12 s from empty).
    if(gain<=0&&!inNook(room,hx,feet))drain+=emberFor(story.choice).snowDrain;                                // (not in a brazier's or a lantern's warmth: a keeper who rests at a light is not put out by it)
    for(let i=0;i<room.stones.length;i++){
      const [sx,sy]=room.stones[i],on=hero.grounded&&Math.abs(hx-sx)<14&&Math.abs(feet-sy)<3;
      if(on&&!stoneCold[i]){
        if(stoneGave[i]===0)audio.play('warm-stone');
        const g=Math.min(EMBER.stoneGain*dt,EMBER.stoneMax-stoneGave[i]);stoneGave[i]+=g;ember=Math.min(EMBER.full,ember+g);
        if(stoneGave[i]>=EMBER.stoneMax)stoneCold[i]=true;
      }else if(!on&&stoneGave[i]>0){stoneGave[i]=Math.max(0,stoneGave[i]-EMBER.stoneMax/EMBER.stoneCold*dt);if(stoneGave[i]===0)stoneCold[i]=false;}
    }
  }
  if(room.stems){
    // mint: the mist by a curtain that is not cut chokes the fire, and every moth at the keeper's side takes of it
    for(let i=0;i<room.stems.length;i++)if(bushHp[i]>0&&Math.abs(hx-room.stems[i][0])<EMBER.mistReach&&Math.abs(feet-room.stems[i][1])<70){drain+=EMBER.mistDrain;break;}
    mothNear=false;
    for(const e of enemies){if(!e.gloom||e.state==='gone'||e.state==='form'||e.lure&&e.state==='sit')continue;const d=Math.hypot(e.x-hx,e.y-hy);if(d<EMBER.clingReach+18&&e.state!=='sit')drain+=EMBER.clingDrain;if(d<120)mothNear=true;}   // (one that sits does not take of the fire, but guards its curtain)
  }
  if(bearing&&gain>0)keepGift();                                      // (v5.9) brought to a fire that burns, it is the finder's
  ember=Math.max(0,Math.min(EMBER.full,ember+(gain-drain*k)*dt));
  // the last cell: a small sound every 1.2 s
  if(ember>0&&ember<20){lowBeat-=dt;if(lowBeat<=0){lowBeat=1.2;audio.play('ember-low');}}else lowBeat=0;
  syncEmber();
  if(ember<=0)emberOut();
  curtains(hx,hy);
}
/** (v5.9) What a far keeper left, in the finder's hands: theirs once it comes to a fire; if the fire they carry goes out
 *  first, it lies where it lay (the design bot: else one could burn all there is, take it, and go dark for nothing). */
const giftHere=()=>far&&room.gift&&!bearing&&!save.gifts.includes(currentRoom)&&(!room.gift.by||works.flower.open>=1)?room.gift:null;
function takeGift(g){bearing=currentRoom;rlog.mark('get',time,'gift:'+currentRoom);audio.play('memory');spawnFx('mana',g.x,g.y-8);burst(g.x,g.y-16,COLORS.gold,10);}
function keepGift(){
  const id=bearing,g=GIFTS[id];bearing=null;if(save.gifts.includes(id))return;
  save.gifts.push(id);persist();audio.play('upgrade');spawnFx('mana',hero.body.x+5,hero.body.y+4);notify('KEPT FOR HOME',g.name,g.text,5,1,null,false,RELIC[id]);
}
/** (v5.9) A garden that is awake asks what it asked in the dark, and takes no fire for it: its wind goes on blowing, its
 *  stones grow warm again. (Gemini: they stood still once the lighthouse burned, and with them the question beside the way) */
function stillThere(dt){
  if(bearing)keepGift();
  if(room.breaks)windTick(dt,hero.body.x+5);
  if(room.stones)for(let i=0;i<stoneGave.length;i++)if(stoneGave[i]>0){stoneGave[i]=Math.max(0,stoneGave[i]-EMBER.stoneMax/EMBER.stoneCold*dt);if(stoneGave[i]===0)stoneCold[i]=false;}
}
function curtains(hx,hy){
  // a curtain that is not cut closes the way, whichever side the keeper comes from
  for(let i=0;i<bushHp.length;i++){
    if(bushHp[i]<=0)continue;
    const sx=room.stems[i][0],bx=hero.body.x;
    if(bx+10>sx-5&&bx+5<sx){hero.body.place(sx-15,hero.body.y);hero.vx=Math.min(0,hero.vx);dash=0;hero.anim.x=hero.body.x+5;}
    else if(bx<sx+5&&bx+5>=sx){hero.body.place(sx+5,hero.body.y);hero.vx=Math.max(0,hero.vx);dash=0;hero.anim.x=hero.body.x+5;}
  }
  // the blade opens it: two cuts, in the same window in which it cuts anything else
  if(attack>=.05&&attack<=.2)for(let i=0;i<bushHp.length;i++){
    if(bushHp[i]<=0||bushHit[i]===attackSerial)continue;
    const dx=room.stems[i][0]-hx,dy=room.stems[i][1]-14-hy;
    if(Math.abs(dx)>=36||Math.abs(dy)>=40||dx*bladeFace()<=-10)continue;
    bushHit[i]=metAt=attackSerial;
    // while a moth hangs at the keeper's side the vines wind shut again under the blade: the moths are answered first
    // (after the bot that never cut one walked the hill on its second try: the design bot's gate, made a rule)
    if(mothNear){audio.play('deny');burst(room.stems[i][0],room.stems[i][1]-18,0x3f6f5a,5);wall('mothHold',3,'나방의 빛이 닿는 동안 덩굴은 다시 감겨요');continue;}
    bushHp[i]--;hitstop=Math.max(hitstop,2);audio.play('mint-cut');burst(room.stems[i][0],room.stems[i][1]-18,0xa5d7bd,bushHp[i]?8:18);
    if(bushHp[i]<=0){save.cut.push(`${currentRoom}:${i}`);rings.push({x:room.stems[i][0],y:room.stems[i][1]-20,r1:38,life:.4,max:.4,w:1,a:.6});persist();}
  }
}
/** The five cells of the fire in the HUD (only touched when a cell changes). */
function syncEmber(){
  const cells=Math.ceil(ember/20);
  if(cells===emberCells)return;
  emberCells=cells;const c=$('ember-cells').children;
  for(let i=0;i<c.length;i++)c[i].className=i<cells?'on s'+cells:'';
  $('ember-hud').classList.toggle('low',cells<=1);$('ember-hud').setAttribute('aria-label',`불씨 ${cells} / 5`);
}
/** The fire has gone out: a breath of dark, and the keeper stands again where a light of this garden burns (under the
 *  lantern lit last, or by the brazier). The hearts and the clock are as they were; what is lost is the way. */
function emberOut(why='cold'){
  if(transitionTime>0)return;
  outWhy=why;                                                        // (what is said when it begins again: Gemini)
  save.outs=(save.outs||0)+1;outsHere[currentRoom]=(outsHere[currentRoom]||0)+1;
  if(room.way)save.wayOuts[currentRoom]=Math.min(3,save.wayOuts[currentRoom]+1);
  audio.play('ember-out');burst(hero.body.x+5,hero.body.y+6,0x5c7b7d,10);
  relit=true;keepHearts=health;save.checkpoint=farSpawn(save,currentRoom);persist();
  transitionTime=.9;app.input.script.releaseAll();touchActions.clear();
  app.switchTo('garden',{id:currentRoom,from:null,position:farSpawn(save,currentRoom),run:runToken},{out:14,hold:10,in:18});
}
/** The fire reaches a far lighthouse: the garden wakes. The third one ended the journey where the
 *  keeper stood until v3.9; now it opens the way home (docs/decisions/0027). */
function lightFar(){
  const last=save.lit.length===FAR_COURTS.length-1;
  if(last&&!mayEnd())return;                                         // (a window left behind learns it here, not after the whole road)
  const [x,y]=room.lighthouse;
  save.lit.push(currentRoom);rlog.mark('court',time,currentRoom);darkTarget=0;lightAge=0;ember=EMBER.full;health=heartsOf(save);
  // the garden's own morning (its light, its haze) takes the place of its night at this moment; the dark then eases away
  env=environment(room,true,true,env.dark);app.renderer.setEnvironment(env);
  for(let i=0;i<lampLit.length;i++){lampLit[i]=true;living.kindle(i);}
  if(sconceSwitch)sconceSwitch.setAll(()=>1);
  for(const e of enemies)if(e.gloom&&!e.lure&&e.state!=='gone'){if(e.state!=='away')gloomBreak(e.x,e.y);e.state='gone';e.hp=0;}
  hitstop=Math.max(hitstop,6);trauma=1.6;burst(x,y-44,COLORS.gold,28);spawnFx('spark',x,y-36);audio.play('far-light-'+currentRoom);
  wakeAge=0;living.wake();afterglow=6;syncMood();syncStory();
  if(!last)notify('A FAR LIGHT BURNS AGAIN',`${room.name}, 다시 타오르다`,FAR_WAKE[currentRoom]+'',6);
  // (v3.9) the third does not end it: the dark driven out of the three gardens runs for home, where the fire is going out
  if(last){save.way=1;save.ended=false;bellIn=1.6;syncPlace();notify(...HOMEWARD.fades,7,2);cardOf='';}   // (its word does not take the place of the lighthouse's own sign, which says where to)
  if(bearing)keepGift();                                             // (v5.9) in the same writing as the light it was brought to: shut within a tenth of a second, it was lost (the map bot)
  persist();syncHud();
}
/** (v6.10) A row of the settings: a word, and what it is now. `say` is written under the rows while the row is chosen, and only for what
 *  its name does not tell. */
function tile(id,name,on=null,say=''){
  const b=$(id),same=document.activeElement===b;b.innerHTML=`<b>${name}</b>${on===null?'':`<span class="val" aria-hidden="true">${on?'켬':'끔'}</span>`}${say?sr(say):''}`;b.dataset.say=say;b.classList.toggle('on',!!on);if(on!==null)b.setAttribute('aria-pressed',String(on));
  if(same||b.matches(':hover'))$('pause-say').textContent=say;
}
for(const [ev,on] of [['focusin',1],['pointerover',1],['pointerout',0],['focusout',0]])$('pause-tiles').addEventListener(ev,e=>{const b=e.target.closest('[data-say]');$('pause-say').textContent=on&&b?b.dataset.say:document.activeElement?.dataset?.say||'';});
// (Gemini) a finger cannot point without pressing: on a rule of the record the first touch says what it does, the second does it
let armed=null,byFinger=false;
$('pause-tiles').addEventListener('pointerdown',e=>{byFinger=e.pointerType==='touch';},true);
$('pause-tiles').addEventListener('click',e=>{
  const b=e.target.closest('#gentle,#harsh'),was=armed;if(armed){armed.classList.remove('armed');armed=null;}
  if(b&&byFinger&&was!==b&&e.detail){e.stopPropagation();e.preventDefault();armed=b;b.classList.add('armed');$('pause-say').textContent=b.dataset.say+' · 한 번 더 누르기';}
},true);
/** The gentler night is a choice of this night's own record: on now (gentle), and whether it was ever on (eased). */
function syncGentle(){
  tile('keys-open','키 설정');tile('pause-records','기록 보기');tile('pause-credits','만든 이');tile('restart','처음부터 다시');
  $('gentle').hidden=!started||!night||save.ended;
  if(far){
    $('harsh').hidden=true;tile('gentle','부드러운 길',!!save.gentle,save.gentle?'끄면 불씨와 어둠이 다시 제 속도로':'불씨가 절반만 약해지고 어둠도 느려져요 · 기록은 따로');
    syncChapter();return;
  }
  // the harsh night can be chosen until the first shard of the night is picked up, and left at any time (not chosen again after that: Codex, v2.11: shards gathered in an ordinary night must
  // not buy a harsh record)
  const lit=save.lamps.length>0;
  $('harsh').hidden=!started||!night||save.ended||save.eased||(!save.harsh&&(lit||save.gems.length));
  tile('harsh','거센 밤',!!save.harsh,save.harsh?(lit?'끄면 보통의 밤으로 · 다시 켤 수 없어요':'끄면 보통의 밤으로'):'나방 둘이 더 빠르고, 거듭 맞으면 두 칸 · 기록은 따로');
  syncChapter();
  tile('gentle','부드러운 밤',!!save.gentle,save.gentle?'끄면 나방이 다시 조각을 빼앗아요':'나방이 느려지고 조각을 잃지 않아요 · 기록은 따로');
}
function toggleGentle(){
  if(!night||save.ended)return;
  save.gentle=!save.gentle;if(save.gentle){save.eased=true;if(save.harsh){save.harsh=false;fitGloom();}}
  if(duel){setRules(duel.d,duelRules());}if(meet)setRules(meet.d,duelRules());rlog.rules(logRules());
  persist();syncGentle();
}
/** The moths of the room in hand follow the night that was just chosen: a second one gathers, or the second leaves. */
function fitGloom(){
  if(!night||!room||darkTarget<=0||duel||meet||quietVisit)return;               // (no moth gathers in the duel or round him: Codex)
  const mine=enemies.filter(e=>e.gloom),want=gloomCount(room,save);
  for(let i=mine.length;i<want;i++){const e=makeGloom(i,hero.body.x+5);e.state='form';e.timer=1;keepOut(e);enemies.push(e);}
  // too many for the night now chosen: those still about leave; one already driven off this visit stays counted, so the
  // night chosen again does not bring it back whole (v3.3, Codex)
  for(let i=mine.length-1,extra=mine.length-want;i>=0&&extra>0;i--){if(mine[i].state==='gone')continue;gloomBreak(mine[i].x,mine[i].y);enemies.splice(enemies.indexOf(mine[i]),1);extra--;}
  for(const e of enemies)if(e.gloom)e.marked=false;
}
function toggleHarsh(){
  if(!night||save.ended||save.eased||(!save.harsh&&(save.lamps.length>0||save.gems.length)))return;
  save.harsh=!save.harsh;fitGloom();
  if(duel){setRules(duel.d,duelRules());}if(meet)setRules(meet.d,duelRules());rlog.rules(logRules());
  persist();syncGentle();
  if(save.harsh)notify('THE HARSH NIGHT','거센 밤','어둠 나방이 둘씩, 더 빠르게 옵니다. 같은 나방에 거듭 맞으면 두 칸을 잃고, 한 번 베면 풀립니다.',6);
}
/** (v5.0) What part of the journey the keeper is in: the name over the pause panel and on the title (the world bot's). */
const THEMES={home:['고향 뜰','THE HOME GARDEN'],morn:['아침 뜰','THE MORNING GARDEN'],water:['깊은 물길','THE DEEP WATERS'],bell:['종울림 터','WHERE THE BELL RINGS'],root:['씨앗 흙굴','THE SEED EARTH'],glass:['유리 천장','THE GLASS SKY'],silver:['은거울 길','THE SILVER WAY'],shade:['그늘 둥지','THE SHADED NESTS'],tower:['서쪽 옛 등대','THE WESTERN BEACON'],night:['깊은 밤','THE LONG NIGHT'],far:['먼 정원','THE FAR GARDENS'],road:['귀향 길','THE WAY HOME']};
const themeOf=id=>THEMES[homeward(save)?'road':FAR[id]?'far':asleep?'night':THEMES[REGION[WORLD[id]?.theme]]?REGION[WORLD[id].theme]:far?'morn':'home'];
function syncChapter(){const [ko,en]=themeOf(currentRoom);$('chapter-name').textContent=ko;$('chapter-title').textContent=asleep&&save.harsh?'THE HARSH NIGHT':en;}
/** What the page counts depends on where the keeper is: the fire and the far lighthouses are of the far gardens only. */
function syncPlace(){
  const away=far&&(!!FAR[currentRoom]||homeward(save));
  $('lamp-hud').hidden=!(asleep||away);$('shard-hud').hidden=away;$('ember-hud').hidden=!away;lastLampCount=-1;lastGemCount=-1;syncChapter();
}
/** What the page shows for the hour in hand: the lantern count, the chapter line, the map's legend. */
function applyJourney(){
  $('game-frame').dataset.journey=mode;syncGentle();syncPlace();
  syncStomp();
  $('shard-label').textContent=asleep?'남은 조각':'빛 조각';buds=false;
  $('lamp-label').textContent=far?'등대':'등불';
  $('world-note').innerHTML=far?FAR_NOTE:night?'어둠은 길을 숨기지만, 빛은 길을 기억합니다.<br><span>쓰지 않은 빛 조각이 많을수록 당신의 등불은 멀리 비춥니다.</span>':'길을 잃어도 괜찮아요.<br><span>새로운 능력은, 익숙한 길의 다른 얼굴을 보여줍니다.</span>';
}
/** The title: one journey, where it stands and how long it has taken. */
function refreshTitle(){
  syncConsent();                                                    // (v3.5) the answer may have changed in the records page
  const rec=readRecords(),J=rec.journey,best=J&&Number(J.best)>0?` · 최고 ${clock(Number(J.best))}`:'',begun=hasSave&&(wholeTime()>0||save.visited.length>1);
  $('play-name').textContent=begun?far&&save.ended?'정원으로':'이어서 걷기':'정원으로';
  $('play-sub').textContent=begun?`${far&&save.ended?'다시 이어진 빛':themeOf(save.room)[0]} · ${clock(wholeTime())}`:'';
  // the marks earned, for a pointer that rests on the button
  const n=rec.night,h=rec.nightHarsh,f=rec[farKey()],marks=best?[best.slice(3)]:[];
  if(n&&Number(n.best)>0&&Number(n.kept)>=9)marks.push('★ 별 아홉');if(n&&Number(n.best)>0&&Number(n.best)<=NIGHT_SWIFT)marks.push('☼ 이른 새벽');
  if(h&&h.wick===true)marks.push('✹ 꺼지지 않은 심지');if(f&&f.unbroken===true)marks.push('❂ 꺼지지 않은 불');if(f&&Number(f.best)>0&&Number(f.best)<=FAR_SWIFT)marks.push('☼ 이른 걸음');
  $('play').setAttribute('aria-description',marks.join(' · '));
  refreshChron();
}
/** The scrap of his cloak lies where it fell all night (in the night save), from the first load of the page on (Codex). */
function restoreScrap(){scrap=asleep&&save.scrap?{room:save.scrap.room,x:save.scrap.x,y0:FLOOR_Y-6,fall:1,floor:FLOOR_Y,read:save.scrap.read}:null;}
/** Everything of the run in hand goes back to what the save says: one reset for a new hour and for a restart. */
function resetRun(){
  walls.clear();drawnBack.clear();nameNext=true;whereIdle=0;idle=green=0;whereAsked=new Set();
  if(truth)finishTruth(true);
  closeOpening();dropPlay();duel=null;meet=null;glimpse=null;glimpseIn=-1;lampK=1;restK=1;ianX=IAN_STAND[0];quietVisit=false;hinted.delete('gentleDuel');   // (Codex: offered once a night, not once a page)
  $('words').classList.remove('caption','duel','told','high','asking');$('words-line').className='';   // (Codex: a restart in a caption left its classes on the next words)
  restoreScrap();
  if(homeHush){homeHush=false;audio.hush(false,.4);}
  runToken++;chase=null;carry=null;bellIn=-1;answered.clear();for(const k of save.answered||[])answered.add(k);relit=false;keepHearts=-1;farEnd=-1;farDone=-1;for(const k in outsHere)delete outsHere[k];   // (nothing of the run before reaches this one)
  dropGift();staleTab=false;time=save.seconds;currentRoom=save.room;paused=false;mapOpen=false;journalOpen=false;settingsOpen=false;words=null;endingOpen=false;endSize=null;transitionTime=0;hitstop=0;trauma=0;persistTimer=0;
  audio.pause(false);                                                // (a run left from the pause panel took the music's wall with it)
  tollKept={stage:0,lost:[0,0,0]};nestKept={done:0,spent:[false,false,false]};towerKept=0;lastHearts=-1;lastHealth=-1;lastGemCount=-1;lastLampCount=-1;lastPrompt='';toastTime=0;afterglow=0;sight=78;lampDenied=-1;finale=null;lastRec=null;   // (a record held for a finale that was left belongs to no later ending)
  for(const id of ['pause-panel','settings-panel','map-panel','journal-panel','held-panel','words','ending','toast','prompt'])$(id).hidden=true;
  hangRibbons();
  app.input.script.releaseAll();touchActions.clear();syncGentle();syncStomp();
}
/** The save as another tab left it. */
function takeStored(){readSave();resetRun();applyJourney();loadRoom(save.room,null,save.checkpoint);}
/** (v3.5) The run of the journey in hand goes on, or begins (a restart, or a save whose clock is back at the start). */
const logRules=()=>far?(save.eased?'gentle':'normal'):duelRules();
function logBegin(fresh=false){
  rlog.begin(mode,time,{rules:logRules(),share:sharePlayer(),lang:document.documentElement.lang==='en'?'en':'ko',remapped:!sameAsDefault(binds)},fresh);
  rlog.room(currentRoom,time);
}
let rebuild=false;
function start(hour){walls.clear();idle=green=0;
  // another tab may have gone further since the title was drawn: start from the newest record
  nameNext=true;                                                     // (Codex: gone on with from the title, a visit begins too)
  if(testMode&&hour&&hour!==mode)toHour(hour);                        // (the QA runs open an hour by its name)
  else if(storedRev(SAVE_KEY)>save.rev)takeStored();
  else if(rebuild||save.ended&&story.owed.includes(mode))loadRoom(currentRoom,null,save.checkpoint);        // (its lanterns, glass, music and light as the save has them)
  else{nameNext=false;showName();}
  rebuild=false;
  if(homeward(save)&&currentRoom==='atrium'&&!homeHush){homeHush=true;audio.hush(true);}   // (back from the title into the last hush)
  started=true;hasSave=true;sinceStart=0;$('intro').hidden=true;$('view').focus({preventScroll:true});audio.set(true);syncSound();
  persist();
  logBegin();
  if(asleep&&save.ended){dawnComes();return;}                        // (the page was left between the answer and the morning)
  // An ending that was reached but never shown (the page was left during its last words) is shown now, without
  // counting the run a second time. One that belongs to a journey begun again since is no longer owed.
  if(save.ended&&mode==='far'&&story.owed.includes(mode)){
    farEnd=-1;
    const r=readRecords().journey;
    lastRec={best:Number(r&&r.best)||Math.max(1,Math.round(wholeTime())),beaten:false,first:false};showEnding();return;
  }
  if(story.owed.includes(mode)||!shown.has(mode)){shown.add(mode);story.owed=story.owed.filter(k=>k!==mode);keepStory();}
  if(mode==='day'&&currentRoom==='atrium'&&wordsOn&&!story.seen.includes('dayPrologue')&&!save.seconds&&save.visited.length<2){startOpening();return;}   // (v5.4: a scene, where it is the beginning indeed)
  // (left in the middle of a scene, or an old record whose hour had only words before it: it is played where it belongs)
  if(mode!=='day'&&unseen(mode+'Prologue')){
    if(currentRoom!=='atrium'||save.ended||mode==='far'&&homeward(save)){story.seen.push(mode+'Prologue');keepStory();}
    else if(mode==='night'){startPlay('nightPrologue',{words:LINES.nightPrologue[1],t:PLAYS.nightPrologue.line-.3,from:PLAYS.nightPrologue.line-.3});play.last=play.t;}
    else playMorning();
  }
}
/** Back to the title. The journey is saved first and goes on from there. */
function leaveToTitle(){
  if(!started)return;
  if(truth)finishTruth(true);
  if(opening){closeOpening();rebuild=true;}                          // (not seen to its end: it begins again)
  if(play){dropPlay();rebuild=true;}
  if(paneAge>=0){paneAge=-1;TOUCH.on=false;rebuild=true;}
  if(toll){dropToll();curtain=0;freeView({blend:0});rebuild=true;}
  if(duel||finale||meet){duel=null;finale=null;meet=null;lampK=1;restK=1;freeView({blend:0});$('words').hidden=true;$('words').classList.remove('caption','duel','told');rebuild=true;syncMood();}   // (Codex: the room is built again on return, and the fight's music does not stay on under the title)
  if(trialView){trialView=false;freeView({blend:0});rebuild=true;syncMood();}   // (the sound bot: its music stayed on under the title)
  const cut=farEnd>=0;farEnd=-1;                                     // (its ending is owed and shown on return, once)
  if(cut)syncMood();if(homeHush){homeHush=false;audio.hush(false,.4);}if(loneHush>0){loneHush=0;audio.hush(false,.4);}
  dropGift();persist();rlog.pause(time);started=false;paused=false;mapOpen=false;journalOpen=false;settingsOpen=false;words=null;audio.pause(false);
  for(const id of ['pause-panel','settings-panel','map-panel','journal-panel','held-panel','words','toast','prompt'])$(id).hidden=true;
  hangRibbons();
  app.input.script.releaseAll();touchActions.clear();
  refreshTitle();$('intro').hidden=false;$('play').focus();
}
function syncSound(){
  const on=audio.enabled;$('sound').setAttribute('aria-label',on?'소리 끄기':'소리 켜기');$('sound').setAttribute('aria-pressed',String(on));
  $('sound').innerHTML=icon(on?'sound':'mute');tile('pause-sound','소리',on);
}

try{
  app=await createApp({canvas:$('view'),width:PX[0],height:PX[1],seed:11,pageContract:testMode,rendererOptions:{quality:'low',subpixel:false},scenes:{garden},initial:'garden',input:{preset:'platformer',extraActions:['map','journal','prev','next'],padButtons:{...INPUT_PRESETS.platformer.padButtons,4:['prev','journal'],5:['dash','next'],8:['map']},extraKeys:{KeyM:['map'],KeyN:['journal'],ShiftRight:['dash']}}});
  // Analytic lighting carries this game's look; the compact tier avoids compiling
  // unused radiance-cascade variants during room transitions on Windows ANGLE.
  app.input.setKeys(engineKeys(binds));syncKeyText();
  app.renderer.setAutoQuality({floor:'low',ceil:'low'});app.start();
  (async()=>{for(const n of AIRS)await app.renderer.preloadPalette(n,{async:true});})();   // (v5.10: every air has its palette; made in slices, so that no door waits for one)
  $('loading').hidden=true;$('intro').hidden=started;if(!started)$('play').focus({preventScroll:true});
  applyJourney();refreshTitle();
  syncHud();
  if(testMode)globalThis.__lumen={get play(){return play&&{id:play.id,t:play.t,wait:play.wait,spark:play.spark||null,him:play.him?[play.him.d.x,play.him.d.y,play.him.fade]:null};},get flock(){return flock&&{...flock};},get opening(){return opening&&{t:opening.t,k:opening.k,spark:opening.spark,first:{...FIRST},up:opening.up,wait:opening.wait};},
    get look(){let h=0;for(const l of art.baked.layers)for(const b of [l.aux,l.albedo])for(let i=0;i<b.length;i+=7)h=(h*31+b[i])|0;return JSON.stringify({h,held:audio.music.held||0,ember,mood:audio.music.state,env,lamps:art.lamps.map(l=>[l.radius,l.intensity]),lampK,restK,echoVis,sight,first:FIRST,view:viewLock,hero:[hero.body.x,hero.body.y,hero.facing],health,time,hud:getComputedStyle($('hud')).pointerEvents,scene:$('game-frame').className.includes('scene'),words:[$('words').hidden,$('words').className],lock:cam.locked});},set everySign(v){everySign=v;},get chart(){return structuredClone(chart);},get map(){return {view:{...mapView},at:mapAt&&[...mapAt],pin:pinKind};},get binds(){return structuredClone(binds);},forgetHint,get view(){return {...VIEW,scale:pixelScale,x:LENS.x,y:LENS.y,locked:cam.locked,weight:cam.lockWeight};},bindsKey:BINDS_KEY,get keysOpen(){return keysOpen;},get keysListen(){return keysListen&&{...keysListen};},get save(){return structuredClone(save);},get app(){return app;},get key(){return SAVE_KEY;},get duel(){return duel&&duel.d;},get told(){return {...told};},get ticks(){return ticks;},get flying(){return flying.length;},get facing(){return hero?hero.facing:1;},get meet(){return meet&&meet.d;},get audio(){return audio;},persist,leaveToTitle,start,
    // the chronicle, for the QA runs: read it, put one in its place, forget it, turn the words on
    get story(){return structuredClone(story);},storyKey:STORY_KEY,get storyUnsaved(){return storyUnsaved;},
    setStory(raw){if(truth){truth.kind="replay";truth.named=false;finishTruth();}if(vision)endVision();memFlash=null;homing=null;story=sanitizeStory(raw);try{localStorage.setItem(STORY_KEY,JSON.stringify(story));}catch{}storySig=-1;if(room)syncStory();refreshChron();},
    forgetStory(){if(truth){truth.kind="replay";truth.named=false;finishTruth();}if(vision)endVision();memFlash=null;homing=null;try{localStorage.removeItem(STORY_KEY);}catch{}story=defaultStory();storySig=-1;if(room)syncStory();refreshChron();},
    words(on){wordsOn=!!on;},toggleJournal,gifts(on){giftsSaid=!!on;},get gift(){return giftOpen;},
    rig(){const R=explorer.R;return {hu:R.J.handU[0],hv:R.J.handV[0],fu:R.J.handU[1],fv:R.J.handV[1],bow:R.pose.bow,crouch:R.pose.crouch,x:explorer.x,y:explorer.y};}};
}catch(error){
  $('loading').innerHTML='';const message=document.createElement('p');message.textContent='정원을 열 수 없습니다. WebGL2를 지원하는 브라우저에서 다시 열어주세요.';const detail=document.createElement('small');detail.textContent=error.message;$('loading').append(message,detail);console.error(error);throw error;
}
syncSound();syncFull();$('gentle').onclick=toggleGentle;$('harsh').onclick=toggleHarsh;
const syncShake=()=>{tile('shake','화면 흔들림',!noShake);$('game-frame').classList.toggle('steady',noShake);};syncShake();
$('shake').onclick=()=>{noShake=!noShake;keepSettings({noShake});syncShake();};
// ---- (v3.5, 0023) adding a record without a name to the shared records: asked once, where it does not stop the play
function consentNow(){return consentState(settingsNow());}
/** The number the run in hand is sent under: only while the player has said yes. */
function sharePlayer(){return consentNow()==='yes'?settingsNow().player:null;}
function setConsent(v){
  const held=document.activeElement&&document.activeElement.closest?.('.consent-ask');
  keepSettings(consentPatch(settingsNow(),v==='yes'?'yes':'no'));rlog.share(sharePlayer());syncConsent();
  // (Gemini: the answered question goes, and the keyboard is not left on nothing)
  if(held){const to=held.id==='ending-consent'?$('keep-exploring'):$('play');to?.focus({preventScroll:true});}
}
function syncConsent(){
  const c=consentNow();
  $('consent-ask').hidden=$('ending-consent').hidden=!!c;
  // (the design bot: what it is now, and apart from it what a press does)
  tile('pause-share','기록 보태기',c==='yes','이름 없는 플레이 기록을 보태요'+(settingsMem?' · 이 창에서만':''));
}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-consent]');if(b){e.preventDefault();setConsent(b.dataset.consent);}});
$('pause-share').onclick=()=>setConsent(consentNow()==='yes'?'no':'yes');
if(testMode)for(const a of document.querySelectorAll('a[href^="records.html"]')){const [p,h]=a.getAttribute('href').split('#');a.href=p+'?test=1'+(h?'#'+h:'');}   // (the QA runs keep their own log)
syncConsent();
// ---- (v3.5, 0021) the credits: from the title and from rest
let creditsOpen=false,creditsOpener=null;
function openCredits(opener){
  if(creditsOpen||keysOpen)return;
  creditsOpen=true;creditsOpener=opener;inertAround($('credits-panel'));$('credits-panel').hidden=false;pageMore();app?.input.script.releaseAll();touchActions.clear();$('close-credits').focus({preventScroll:true});
}
function closeCredits(){
  if(!creditsOpen)return;
  creditsOpen=false;$('credits-panel').hidden=true;for(const s of inerted.splice(0))s.inert=false;app?.input.reset();
  const back=creditsOpener&&creditsOpener.offsetParent?creditsOpener:$('view');back.focus({preventScroll:true});
}
/** (v6.6) There is one mark of what is chosen: a mouse that comes to a row chooses it, as the keys do. (Not in the chronicle, whose rows
 *  turn its page.) */
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.movementX&&!e.movementY)return;const b=e.target.closest?.('.modal-backdrop .row:not(.journal-entry)');if(b&&b!==document.activeElement&&!keysListen)b.focus({preventScroll:true});});
$('pause-credits').onclick=()=>openCredits($('pause-credits'));$('close-credits').onclick=closeCredits;
window.addEventListener('keydown',e=>{if(!creditsOpen)return;e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();closeCredits();}},true);
// ---- (v3.5, the design bot) a phone held upright sees the garden small: the title says how to see it large
const syncTurn=()=>{$('turn-hint').hidden=!(THUMBS&&innerHeight>innerWidth&&$('consent-ask').hidden);};syncTurn();window.addEventListener('resize',syncTurn);
// ---- (v3.5, the design bot) the jump key most often tried first does nothing here: say once which one jumps
window.addEventListener('keydown',e=>{
  if(!started||paused||mapOpen||journalOpen||endingOpen||keysOpen||creditsOpen||words||scene_()||truth||finale||vision||duel||meet||hinted.has('upJump'))return;
  if((e.code==='ArrowUp'||e.code==='KeyW')&&!actionOf(binds,e.code)){if(hintTime>0)upJumpWait=true;else hint('upJump',UP_JUMP,4);}
});
$('prompt').addEventListener('pointerdown',e=>{
  if(!truth&&near&&!$('prompt').hidden){e.preventDefault();if(e.pointerType==='touch')rlog.input('touch');app.input.script.tap('interact',2);return;}   // (v5.3: the sign itself can be pressed)
  // (Codex) a hand with no ESC can put the question off too: the line that says so is the button
  if(truth&&truth.asking&&e.target.closest('#choice-later')){e.preventDefault();e.stopPropagation();truthEscape();return;}
  const b=e.target.closest('[data-pick]');if(!b||!truth||!truth.asking)return;
  e.preventDefault();e.stopPropagation();
  if(truth.mark===b.dataset.pick)chooseTruth(b.dataset.pick);else pointTruth(b.dataset.pick);   // the first touch points, a second on the same answer gives it
});
$('play').onclick=()=>start();$('switch-journey').onclick=leaveToTitle;
$('resume').onclick=()=>togglePause(false);$('pause-button').onclick=()=>paused?restBack():togglePause();
// ---- the key settings panel (v3.2), from the title and from rest: ten actions, three keys each, ESC fixed.
let keysOpen=false,keysListen=null,keysWarned=false,keysOpener=null,keysSwallow=null;
const keysHeld=new Set(),inerted=[];
const KEYS_INTRO='칸을 고른 뒤 새 키를 누르세요';   // (ESC has its own line at the foot)
const KEY_N=['키 1을','키 2를','키 3을'];
const actionName=id=>ACTIONS.find(a=>a.id===id).name;
const slotEl=(act,slot)=>document.querySelector(`#keys-grid .key-slot[data-act="${act}"][data-slot="${slot}"]`);
const focusSlot=(act,slot)=>slotEl(act,slot)?.focus({preventScroll:true});
const lacking=list=>list.length?` · ${list.map(actionName).join(', ')}에 쓸 키가 없어요`:'';
function keysSay(text,warn=false){const s=$('keys-status');s.textContent=text;s.classList.toggle('sr',text===KEYS_INTRO);s.classList.toggle('warn',warn);}
function buildKeys(){
  const grid=$('keys-grid');
  for(const a of ACTIONS){
    const row=document.createElement('div');row.className='keys-row';row.setAttribute('role','group');row.dataset.act=a.id;
    const name=document.createElement('span');name.className='keys-name';
    const label=document.createElement('span');label.className='keys-label';label.textContent=a.name;
    const tag=document.createElement('span');tag.className='keys-tag';tag.textContent='키 없음';tag.hidden=true;
    name.append(label,tag);row.append(name);
    for(let i=0;i<SLOTS;i++){const b=document.createElement('button');b.type='button';b.className='key-slot';b.dataset.act=a.id;b.dataset.slot=String(i);row.append(b);}
    grid.append(row);
  }
}
/** The panel shows the layout as it is now (the buttons stay, so the focus does). */
function drawKeys(){
  for(const row of $('keys-grid').children){
    const id=row.dataset.act,a=ACTIONS.find(x=>x.id===id),none=!binds[id].length;
    row.classList.toggle('empty',none);row.classList.toggle('waiting',!!keysListen&&keysListen.act===id);row.querySelector('.keys-tag').hidden=!none;row.setAttribute('aria-label',none?`${a.name} · 키 없음`:a.name);
    for(const b of row.querySelectorAll('.key-slot')){
      const i=+b.dataset.slot,code=binds[id][i],on=!!keysListen&&keysListen.act===id&&keysListen.slot===i;
      b.textContent=on?'…':code?keyLabel(code):'';b.classList.toggle('listening',on);b.classList.toggle('blank',!code&&!on);
      b.setAttribute('aria-label',`${a.name} 키 ${i+1}: ${on?'새 키를 기다리는 중':code?keyLabel(code):'비어 있음'}`);
    }
  }
}
function setBinds(b){
  binds=b;keysWarned=false;rlog.remapped(!sameAsDefault(b));
  try{localStorage.setItem(BINDS_KEY,JSON.stringify(b));}catch{}
  app?.input.setKeys(engineKeys(b));syncKeyText();
}
/** Everything but the panel and the elements that hold it, made inert (and given back on close). */
function inertAround(el){for(let n=el;n.parentElement&&n!==document.body;n=n.parentElement)for(const s of n.parentElement.children)if(s!==n&&!s.inert){s.inert=true;inerted.push(s);}}
function openKeys(opener){
  if(keysOpen)return;
  inertAround($('keys-panel'));
  keysOpen=true;keysOpener=opener;keysListen=null;keysWarned=false;
  if(!$('keys-grid').childElementCount)buildKeys();
  drawKeys();keysSay(KEYS_INTRO);$('keys-panel').hidden=false;pageMore();app?.input.script.releaseAll();touchActions.clear();
  focusSlot('jump',0);$('keys-panel').querySelector('.leaf-body').scrollTop=0;   // (the design bot: the row changed most; and the page begins at its beginning)
}
function closeKeys(){
  if(!keysOpen)return;
  const empty=emptyActions(binds);
  if(empty.length&&!keysWarned){keysWarned=true;keysListen=null;drawKeys();keysSay(`${empty.map(actionName).join(', ')}에 쓸 키가 없어요 · 그래도 닫으려면 한 번 더 닫으세요`,true);return;}
  keysOpen=false;keysListen=null;$('keys-panel').hidden=true;app?.input.setKeys(engineKeys(binds));
  for(const s of inerted.splice(0))s.inert=false;
  const back=keysOpener&&keysOpener.offsetParent?keysOpener:$('view');back.focus({preventScroll:true});
}
function listenFor(act,slot){
  keysListen={act,slot};drawKeys();focusSlot(act,slot);
  keysSay(`${actionName(act)} · 키 ${slot+1}: 새 키를 누르세요 · ESC 취소 · Backspace 비우기`);
}
function stopListening(){const L=keysListen;keysListen=null;drawKeys();keysSay(KEYS_INTRO);if(L)focusSlot(L.act,L.slot);}
$('keys-grid').addEventListener('click',e=>{
  const b=e.target.closest('.key-slot');if(!b)return;
  const act=b.dataset.act,slot=+b.dataset.slot;
  if(keysListen&&keysListen.act===act&&keysListen.slot===slot)stopListening();else listenFor(act,slot);
});
$('keys-panel').addEventListener('pointerdown',e=>{if(keysListen&&!e.target.closest('.key-slot'))stopListening();});
$('keys-open').onclick=()=>openKeys($('keys-open'));
$('close-keys').onclick=closeKeys;
$('keys-reset').onclick=()=>{keysListen=null;setBinds(defaultBinds());drawKeys();keysSay('모든 키를 기본 배치로 되돌렸어요');};
// While the panel is open no key reaches the game or the page behind it. Waiting for a key, the key pressed goes in.
window.addEventListener('keydown',e=>{
  if(!keysOpen){
    if(keysHeld.has(e.code)){if(e.repeat){e.preventDefault();e.stopImmediatePropagation();return;}keysHeld.delete(e.code);if(keysSwallow===e.code)keysSwallow=null;}   // (a new press: its release was missed, so nothing of the old one is kept: Codex)
    return;
  }
  keysHeld.add(e.code);
  e.stopImmediatePropagation();
  if(keysListen){
    const {act,slot}=keysListen;
    if(e.code==='Tab'){keysListen=null;drawKeys();keysSay(KEYS_INTRO);return;}               // (Tab moves on, as on any page)
    e.preventDefault();if(e.repeat)return;
    keysSwallow=e.code;
    if(e.code==='Escape'){stopListening();return;}
    if(e.code==='Backspace'){
      const had=!!binds[act][slot],r=clearKey(binds,act,slot);keysListen=null;setBinds(r.binds);drawKeys();focusSlot(act,slot);
      keysSay(had?`${actionName(act)}의 ${KEY_N[slot]} 비웠어요${lacking(r.empty)}`:'이미 비어 있는 칸이에요',r.empty.length>0);return;
    }
    if(e.ctrlKey||e.altKey||e.metaKey){keysSay('Ctrl · Alt와 함께 누른 키는 넣을 수 없어요 · 키 하나만 누르세요',true);return;}
    if(!usable(e.code)){keysSay(`${keyLabel(e.code)} 키는 브라우저나 시스템이 쓰는 키라 넣을 수 없어요`,true);return;}
    const r=assignKey(binds,act,slot,e.code),k=keyLabel(normalCode(e.code));keysListen=null;setBinds(r.binds);drawKeys();focusSlot(act,slot);
    const said=r.already?`${k} 키는 이미 ${actionName(act)}에 있어요`:r.from?(r.traded?`${k} 키를 ${actionName(r.from)}에서 옮기고, 대신 ${keyLabel(r.traded)} 키를 ${actionName(r.from)}에 넘겼어요`:`${k} 키를 ${actionName(r.from)}에서 옮겼어요`):`${k} 키를 ${actionName(act)}에 넣었어요`;
    keysSay(said+lacking(r.empty),r.empty.length>0);return;
  }
  if(e.code==='Escape'){e.preventDefault();closeKeys();return;}
  // the arrows walk the table: up and down through the actions, left and right through the three keys
  const b=document.activeElement?.closest?.('.key-slot');
  if(b&&/^Arrow(Up|Down|Left|Right)$/.test(e.code)){
    e.preventDefault();
    const r=ACTIONS.findIndex(a=>a.id===b.dataset.act),s=+b.dataset.slot;
    const nr=Math.max(0,Math.min(ACTIONS.length-1,r+(e.code==='ArrowDown')-(e.code==='ArrowUp'))),ns=Math.max(0,Math.min(SLOTS-1,s+(e.code==='ArrowRight')-(e.code==='ArrowLeft')));
    focusSlot(ACTIONS[nr].id,ns);
  }
},true);
window.addEventListener('keyup',e=>{
  const held=keysHeld.delete(e.code);
  if(keysSwallow&&e.code===keysSwallow){keysSwallow=null;e.preventDefault();e.stopImmediatePropagation();return;}
  if(held&&!keysOpen)e.stopImmediatePropagation();                   // (the game never had its press)
},true);
window.addEventListener('blur',()=>{keysHeld.clear();keysSwallow=null;});
// the key last pressed for an action is the one its hints name
// (a touch screen names no keys until one is pressed: a keyboard is there after all, and its settings show: Codex)
window.addEventListener('keydown',()=>$('game-frame').classList.add('keyed'),{once:true,capture:true});
window.addEventListener('keydown',e=>{const a=actionOf(binds,e.code);if(a&&lastKey[a]!==normalCode(e.code)){lastKey[a]=normalCode(e.code);syncKeyText();}});
function choiceKeys(){return `${onThumbs()?'<span>한 번 더 누르면 답합니다 · 되돌릴 수 없어요</span>':kb('attack')+'<span>답하기 · 되돌릴 수 없어요</span>'}<button type="button" class="row" id="choice-later">나중에</button>`;}   // (the one place a known key has another meaning)
/** Every line outside the canvas that names a key, and the messages on screen that do. */
function syncStomp(){$('touch-stomp').hidden=false;$('touch-stomp').innerHTML=icon(can(save,'stomp')?'stomp':'down');$('touch-stomp').setAttribute('aria-label',can(save,'stomp')?'내려찍기, 내려가기':'내려가기');syncKeyText();}   // (v5.3, Gemini: without the stomp a thumb had no way down through a ledge)
function syncKeyText(){
  if(!$('hint').hidden&&hintRaw)$('hint').innerHTML=stripHtml(hintKey,hintRaw);
  if(!$('toast').hidden&&toastRaw!=null)toastBody();
  lastPrompt=null;                                                   // (the sign is written anew, with the key as it is now)
  if($('choice-keys'))$('choice-keys').innerHTML=choiceKeys();
  // (what is done with two keys, or by holding one, once it was found: the rest of the list is the table itself)
  const row=(keys,name)=>`<span class="ctl"><b>${name}</b><span class="caps">${keys}</span></span>`;
  $('words-keys').innerHTML=knows('interact')?'':`${kb('interact')} 다음`;
  if(giftOpen)$('gift-keys').innerHTML=giftStrip(giftOpen);if(heldHere()&&heldAt)sayHeld(heldAt);hangRibbons();
  $('controls').innerHTML=[row(kb0('down')+'<i class="plus" aria-hidden="true"></i>'+kb0('jump'),'발판 아래로'),
    row(kbdOf('[')+kbdOf(']'),'책 넘기기'),row(kbdOf('ESC'),'쉼')].join('');
  $('map-button').ariaLabel=`지도 ${K0('map')}`;
  $('journal-button').ariaLabel=`기록서 ${K0('journal')}`;
  $('view').setAttribute('aria-label',`${K0('left')} ${K0('right')} 이동, ${K0('jump')} 점프, ${K0('attack')} 공격, ${K0('dash')} 대시, ${K0('interact')} 살펴보기, ${K0('map')} 지도, ${K0('journal')} 기록서, ESC 잠시 쉬기`);
}
$('map-button').onclick=()=>toggleMap();$('close-map').onclick=()=>toggleMap(false);
$('journal-button').onclick=()=>toggleJournal();$('close-journal').onclick=$('close-held').onclick=()=>toggleJournal(false);
/** Where a step in the chronicle's list leads: up and down from line to line (the small marks of a chapter are one line), left and right along the
 *  marks. Past the last of them, and from a title, right is the page: then nothing is returned. */
function listStep(on,side,way){
  const row=on.closest('.yet');if(side)return row?(side>0?on.nextElementSibling:on.previousElementSibling||on):side<0?on:null;
  const lines=[...$('journal-list').children].filter(e=>e.matches('.journal-entry,.yet')),i=lines.indexOf(row||on),to=lines[Math.max(0,Math.min(lines.length-1,i+way))];
  return i<0?lines[0]:to===(row||on)?on:to.matches('.yet')?to.firstElementChild:to;
}
// in the chronicle the arrows walk the list (each entry shows its page when it takes the focus)
$('journal-list').addEventListener('keydown',e=>{
  const side={ArrowLeft:-1,ArrowRight:1}[e.code]||0,way={ArrowUp:-1,ArrowDown:1}[e.code]||0,on=document.activeElement;if(!side&&!way||side&&turnsLeaf(e)||!on.matches('.journal-entry'))return;
  e.preventDefault();e.stopPropagation();const to=listStep(on,side,way);if(to)to.focus();else if(side>0)$('journal-page').focus({preventScroll:true});
});
$('words').addEventListener('pointerdown',()=>{if(play)play.touch=true;else if(scene_()){if(opening.t>OPENING.heed)opening.touch=true;}else if(words&&words.t>.3)nextWord();else if(truth&&!truth.asking)app.input.script.tap('interact',2);});
// past all the words at once, for a hand with no ESC (touch)
$('words-skip').addEventListener('pointerdown',e=>e.stopPropagation());
$('words-skip').onclick=()=>{if(play)finishPlay(true);else if(scene_())endOpening();else if(words){words.i=words.lines.length;nextWord();}else if(truth)truthEscape();};
// Another tab wrote the chronicle: what it remembered is known here at once, so nothing is offered or rewarded twice.
window.addEventListener('storage',e=>{
  if(e.key===RECORD_KEY&&!started)refreshTitle();
  if(e.key===SETTINGS_KEY){settingsMem=null;readTold();learntElsewhere();syncConsent();rlog.share(sharePlayer());}                            // (v3.5) the records page, or another tab, answered
  if(e.key===LOG_KEY)rlog.reload();                                 // (the records page forgot this browser's records)
  if(e.key!==STORY_KEY)return;
  story=joinStory(readStory(),story);storySig=-1;refreshChron();
  if(room&&(paused||journalOpen||mapOpen||!started))syncStory();     // (while the game runs, the next tick does it)
  if(journalOpen&&bookPage==='journal')drawJournal();
});
// A focused button of the title or of an open panel is pressed with Enter or Space. The engine takes both keys for the
// game and cancels the press, so while the keyboard is on such a button they are kept from it (Codex's review of v2.8:
// the journal's close button, and every panel before it, could not be pressed from the keyboard).
window.addEventListener('keydown',e=>{
  if(!keysOpen&&(e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space')&&(!started||paused||mapOpen||journalOpen||endingOpen)&&(e.target.closest?.('button')||e.code!=='Space'&&e.target.closest?.('a[href]')))e.stopImmediatePropagation();
},true);
$('restart').onclick=()=>{$('restart-confirm').hidden=false;$('cancel-restart').focus();};$('cancel-restart').onclick=()=>{$('restart-confirm').hidden=true;$('restart').focus();};
$('confirm-restart').onclick=()=>{again(testMode&&!initialParams.has('whole')?mode:'day',!testMode||initialParams.has('whole'));$('view').focus();};
$('sound').onclick=$('pause-sound').onclick=()=>{audio.set(!audio.enabled);syncSound();};
$('fullscreen').onclick=$('pause-full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notify('DISPLAY','전체 화면을 열 수 없어요','현재 브라우저의 전체 화면 설정을 확인해주세요.',3);}};
$('keep-exploring').onclick=()=>{endingOpen=false;endSize=null;$('ending').hidden=true;cam.setBounds(0,0,room.width,ROOM_HEIGHT-(room.way?0:Math.min(VIEW_MAX[1]-VIEW.h,SOIL_CUT)));if(viewLock)freeView({blend:.8});$('view').focus();};
for(const button of document.querySelectorAll('[data-action]')){
  const action=button.dataset.action;
  if(action==='stomp'){                                               // (v3.7) one button for down and the cut; on a ledge it lets the keeper down
    button.addEventListener('pointerdown',e=>{e.preventDefault();rlog.input('touch');app.input.script.tap('down',6);if(!hero?.grounded)app.input.script.tap('attack',2);else if(hero.body.onOneWay)app.input.script.tap('jump',2);});continue;
  }
  button.addEventListener('pointerdown',e=>{e.preventDefault();try{button.setPointerCapture(e.pointerId);}catch{}rlog.input('touch');touchActions.add(action);app.input.script.tap(action,2);app.input.script.hold(action);});
  const release=e=>{e.preventDefault();touchActions.delete(action);app.input.script.release(action);};
  // (one thumb holds the leaf and strikes the chimes: in the trial the leaf stays open for the breath it takes to go from
  //  one button to the other. Gemini)
  button.addEventListener('pointerup',e=>{if(action==='jump'&&gliding&&(trialView||encore&&encore.winds.length))leafGrace=.45;release(e);});button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',()=>{touchActions.delete(action);app.input.script.release(action);});
}
// (v3.8, the user: a refresh still showed the old game) the page can come from a copy the browser or the network kept. On
// the public site the page is asked for once more, past the browser's copy; if it names a newer version, the title offers it.
let freshAt=-1e9;
async function lookForNewer(){
  const at=import.meta.url,here=versionIn(at);if(!here||started||performance.now()-freshAt<60000)return;freshAt=performance.now();
  try{
    const page=new URL('../../',at),r=await fetch(new URL('?t='+Date.now(),page),{cache:'no-store',credentials:'omit'});if(!r.ok)return;
    const there=versionIn(await r.text());if(!there||!newerThan(there,here))return;
    $('fresh-open').textContent=`새 버전 ${there} 열기`;$('fresh').hidden=false;
    $('fresh-open').onclick=()=>location.replace(new URL('?v='+there,page));   // (an address the browser holds no copy of; the saves belong to the site, not to the address)
  }catch{freshAt=-1e9;}                                              // (offline: the game plays on, and it is asked again once there is a line)
}
lookForNewer();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lookForNewer();});window.addEventListener('online',()=>lookForNewer());
document.addEventListener('visibilitychange',()=>{if(document.hidden)rlog.flush();if(document.hidden&&started&&!endingOpen){if(!paused&&!keysOpen&&!creditsOpen)togglePause(true);persist();}});
window.addEventListener('blur',()=>{if(!started||endingOpen)return;app.input.script.releaseAll();touchActions.clear();if(!testMode&&!paused&&!mapOpen&&!journalOpen)togglePause(true);});
window.addEventListener('pagehide',()=>{if(truth)finishTruth(true);persist();rlog.flush();});
window.addEventListener('keydown',e=>{if(started&&!keysOpen)rlog.input('keys');if(started&&!paused&&!mapOpen&&!journalOpen&&!endingOpen&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(e.code==='Enter'&&!started&&!settingsOpen&&!e.target.closest?.('button,a[href]'))start();});
