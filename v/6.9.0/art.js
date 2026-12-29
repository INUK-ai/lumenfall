// LUMENFALL art. Every room is baked from surfaces (a shape, a form, a material) on five depth planes and lit by
// the renderer; nothing here paints light. The second art pass follows the Gemini critique of the first screenshots:
// flat far silhouettes, roots shaded along their own curve, heaped foliage, tufted grass, one setpiece per room.
import { WINGS, wingAt } from './scenes.js';
import { MIST, folk, heightOf, poseOf } from './folk.js';
import { echoPose, echoMote, ECHO_NECK } from './people.js';
import {
  bakeScene, OCC_CAST, rampFrom, buildPalette, registerPalette, hexToLinear, hexToOklab, mixRamps, Z,
  massRecipe, createHero, FACE_MIN_H, makeStyle, setFrame, createSprite as pxSprite, liftArt as pxLift,
} from './engine/pixelcore.js';
// (v5.2, docs/decisions/0044) what paints a room is called in units and lands on the px of the picture
import {
  S as PER, PX, drift, around, inPx, grain, held, native, toUnit, sheet, RX, RY,
  shapeRect, shapePoly, shapeEllipse, shapeOp, shapeEdge, shapeCurve, shapeProfile,
  formFlat, formPlane, formRound, formBevel, formRelief, patternOf, patternSum, paintSurface,
  stampSet, bladeFan, markMass, frameLeaves, bakeOcclusion, bakeReflection, createSprite,
} from './grow.js';
import { geometry, ROOM_HEIGHT, FLOOR, pitsOf, THORN_TOP, WALL } from './world.js';
import { relic } from './relic-art.js';
import { barsArt } from './shade-kit.js';
import { PROPS, CREATURES, stampMap, stampRuns, mapRuns, drawRuns, narrowRuns } from './sprites.js';
import { ledgeArt, lampPost, LEDGE_DEEP } from './ledge-art.js';
import { BREATH, FOE, FOE_FLIP } from './foes.js';
import { DUEL_LATE } from './duel.js';
import { STAR_ROOMS } from './story.js';
import { regionOf } from './regions.js';
import { KITS } from './regions-art.js';
import { planOf, layLight } from './backlight.js';
import { creature, eyeOf } from './foe-art.js';
import { prop } from './props-art.js';
import { landmark, clearOf, carry, closeBy, undercroft, loose } from './dressing.js';
import { KEEPER_INK } from './keeper-art.js';
import { crownRuin, crownWall, crownPrints, crownPane, palm, drawPane as paneAt } from './crown-art.js';
import { tickKeeper, strikeNow, resetKeeper, drawKeeper, faceNow, hoodTip, lampAt, handAt } from './keeper.js';
import { ARCS, CUT_TO, sweep } from './cuts.js';
import { IAN_LIT, IAN_RAMP, drawIanFigure } from './ian.js';
import { drawMothFigure } from './moth.js';
import { STONE, MOSS, WOOD, GOLD, WATER, HAZE, BRONZE, VERDIGRIS, RUST, TUNIC, IVORY, LEGS, KBRONZE, BLADE, VOID, BOOT, FROST, BRIAR, TOLL, COVERS, LICHEN, RIME, ECHO, RAMPS } from './ramps.js';
export { RAMPS };
setFrame(...PX);

export const COLORS={gold:0xe8c788,mint:0xa5d7bd,pale:0xe3e2b9,dark:0x101c22,teal:0x447b75,spore:0x6be3d4};
const LAMP=hexToLinear(0xffc782),COOL=hexToLinear(0xbcdcd6),KEEPER=hexToLinear(0xffcf86);
const MIX=mixRamps([STONE.slice(3,14)],[LAMP.map(v=>v*.8),COOL.map(v=>v*.65)],{fill:[.14,.18,.17],steps:10});
const GARDEN=buildPalette({ramps:[[0x203c45,0x2f5558,0x426f68,0x55655e,0x808b79,0xadb099],IAN_RAMP,IAN_LIT,[0x6c7060,0x8c8d78,0xa6a58f,0xb9b69f,0xc9bf9c],[0x254243,0x375747,0x2b3f32,0x4c7a65,0x41634f,0x5a8d80,0x929975,0xab9d74,0x635f4c,0x908a68,0x373a2d,0x534f3b,0x6a6d52,0xc6c294,0x7e7c5c,0x545a47,0x2e4c43,0x474f40,0x70644a,0x365e55,0x31362f,0x616f5b,0x494b3c,0x122022,0x1e302b,0x27433c,0x152221,0x1b2f2f,0x263c33],STONE,MOSS,...COVERS,TOLL,[0x22383a,0x2f4f4a,0x3f655a],[0x6b543c,0x7f6446,0x957752],WOOD,GOLD,WATER,HAZE,BRONZE,VERDIGRIS,RUST,TUNIC,IVORY,VOID,BOOT,LEGS,BLADE,KBRONZE,BRIAR,[0x3b4b4e,0x6d7f80,0x9ba9a8,0xc8d4cf,0xeef6f2,0x1e3c4c,0x3f6f86,0x5b8ea0,0x8ec6d6,0xe4f8ff],...MIX]});
// (v5.1) the keeper's own ink as the day, the lamps and the dark leave it: what the garden's palette has no near colour for yet
for(const c of [0xda7a1c,0xc46a18])GARDEN.push(c);                     // the ribbon in the open and in the shade
{const lab=GARDEN.map(hexToOklab),far=(c,d)=>lab.every(q=>Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2])>d);
for(const k of [[.8,.83,.81],[1,1,1],[.62,.64,.63]])for(const c of KEEPER_INK){const R=c>>16,G=c>>8&255,B=c&255;if((G>=R&&G>B*1.05)||(R>240&&R-B>90))continue;   // (its moss is the garden's own: a new green here turned the grass)
  const v=(Math.round(R*k[0])<<16)|(Math.round(G*k[1])<<8)|Math.round(B*k[2]),o=hexToOklab(v);if(GARDEN.length<256&&far(o,.024)){GARDEN.push(v);lab.push(o);}}}
registerPalette('garden',GARDEN);
// (v5.10) What the light behind the play plane is made of: from the dark of a far wall to the colour of the light, and a step over it. The
// garden's palette had none of these, and a pool broke up into blue streaks and yellow patches. Every air has its own ramp and gives up as
// many of the garden's near-twins for it; everything else keeps its colours from room to room.
const HUES={court:[0x20383a,0x86b09c],book:[0x2a2c26,0xa89468],water:[0x16303c,0x7fb0ba],bell:[0x2c2a22,0xb09c70],root:[0x1e3026,0x86a266],glass:[0x26423e,0x9cc4b4],pale:[0x2c4650,0xa4c4cc],silver:[0x161b30,0x7480ac],shade:[0x221c2a,0x8c7888],tower:[0x201a20,0x8e6650,[0x101a2c,0x16233c,0x213a5c,0x34587e]]};
export const AIRS=Object.keys(HUES).map(n=>'garden-'+n);
{const lin=c=>hexToLinear(c),srgb=v=>Math.max(0,Math.min(255,Math.round((v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)*255))),keep=new Set([...KEEPER_INK,...STONE,...MOSS,...WOOD,...GOLD,...BRONZE,...IVORY,...BLADE,...IAN_RAMP]);
const labs=GARDEN.map(hexToOklab),pairs=[];for(let i=0;i<GARDEN.length;i++)for(let j=0;j<i;j++)pairs.push([Math.hypot(labs[i][0]-labs[j][0],labs[i][1]-labs[j][1],labs[i][2]-labs[j][2]),i,j]);pairs.sort((a,b)=>a[0]-b[0]);
const gone=new Set();for(const [,i,j] of pairs){if(gone.size>=11)break;if(gone.has(i)||gone.has(j))continue;const k=keep.has(GARDEN[i])?keep.has(GARDEN[j])?-1:j:i;if(k>=0)gone.add(k);}
const base=GARDEN.filter((_,i)=>!gone.has(i));
for(const [n,[a,b,more=[]]] of Object.entries(HUES)){const out=[...more],m=11-more.length;for(let k=0;k<m;k++){const q=k/(m-1.6),la=lin(a),lb=lin(b),w=Math.pow(q,1.7);out.push(la.map((v,i)=>srgb(v+(lb[i]-v)*w)).reduce((s,v)=>s*256+v,0));}registerPalette('garden-'+n,[...base,...out]);}}

export const styles={
  keeper:makeStyle({z:Z.HERO,occ:0,emis:0,emisGI:null,outline:null,shade:'flat',receive:.4}),   // (v5.1) a lamp colours the keeper by less than half: the cloth keeps its own colours beside one
  dark:makeStyle({z:.315,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),
  glow:makeStyle({z:.30,occ:0,emis:115,emisGI:40,outline:null,shade:'round'}),
  prop:makeStyle({z:.455,occ:0,emis:0,emisGI:null,outline:null,shade:'bevel'}),
  enemy:makeStyle({z:.345,occ:0,emis:0,emisGI:null,outline:null,shade:'round'}),
  bud:makeStyle({z:.3,occ:0,emis:150,emisGI:null,outline:null,shade:'flat'}),
  blade:makeStyle({z:.305,occ:0,emis:170,emisGI:null,outline:null,shade:'flat'}),
  sprite:makeStyle({z:.345,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),
  leaf:makeStyle({z:.352,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),           // the mint curtains of the far road: just behind the keeper
  leafBud:makeStyle({z:.351,occ:0,emis:95,emisGI:null,outline:null,shade:'flat'}),
  spriteGlow:makeStyle({z:.344,occ:0,emis:135,emisGI:40,outline:null,shade:'flat'}),
  flash:makeStyle({z:.345,occ:0,emis:230,emisGI:null,outline:null,shade:'flat'}),
  relic:makeStyle({z:.31,occ:0,emis:40,emisGI:null,outline:null,shade:'flat'}),
  relicGlow:makeStyle({z:.309,occ:0,emis:56,emisGI:40,outline:null,shade:'flat'}),
  pod:makeStyle({z:.345,occ:0,emis:34,emisGI:null,outline:null,shade:'flat'}),            // (v3.7) the seed pod: a little of its own light, or it is one more fern
  leafTop:makeStyle({z:.306,occ:0,emis:26,emisGI:null,outline:null,shade:'flat'}),        // (v4.0) the keeper's open leaf
  chime:makeStyle({z:.35,occ:0,emis:30,emisGI:null,outline:null,shade:'flat'}),
  slab:makeStyle({z:.404,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),            // (v3.7) a cracked slab, and the amber in it
  niche:makeStyle({z:.462,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),nicheBars:makeStyle({z:.338,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),
  slabVein:makeStyle({z:.403,occ:0,emis:105,emisGI:30,outline:null,shade:'flat'}),
  water:makeStyle({z:.5,occ:0,emis:30,emisGI:null,outline:null,shade:'flat'}),
  foam:makeStyle({z:.498,occ:0,emis:60,emisGI:null,outline:null,shade:'flat'}),
  lampFlame:makeStyle({z:.446,occ:0,emis:200,emisGI:60,outline:null,shade:'flat'}),
  lampEmber:makeStyle({z:.446,occ:0,emis:90,emisGI:null,outline:null,shade:'flat'}),
  gloomEye:makeStyle({z:.344,occ:0,emis:210,emisGI:null,outline:null,shade:'flat'}),
  gloomSit:makeStyle({z:.345,occ:0,emis:50,emisGI:null,outline:null,shade:'flat'}),
  ianBody:makeStyle({z:.297,occ:0,emis:28,emisGI:null,outline:null,shade:'flat'}),
  // (v3.4) the rim of his cloak, one px round the body and behind it: dim while he circles, bright while he folds to
  // strike (in the dimmed atrium the body alone was lost on the wall, and over the resting statue only the eye showed)
  scrap:makeStyle({z:.295,occ:0,emis:45,emisGI:null,outline:null,shade:'flat'}),      // (v3.4) CLOAK_SCRAP: in front of the front grass (z .3), or it hides it (Gemini)
  scrapHem:makeStyle({z:.294,occ:0,emis:110,emisGI:null,outline:null,shade:'flat'}),   // (the art bot) its bronze fold, the one bright thing on it
  ianEye:makeStyle({z:.296,occ:0,emis:120,emisGI:null,outline:null,shade:'flat'}),        // (v4.4) less than a moth's: his glow filled the empty hood
  ianRimHot:makeStyle({z:.297,occ:0,emis:85,emisGI:null,outline:null,shade:'flat'}),     // (v3.4) his cloak: a little of its own light, or the dimmed room loses him
  ianFaint:makeStyle({z:.343,occ:0,emis:35,emisGI:null,outline:null,shade:'flat'}),   // (a moth that sits, faintly its own light so its wings part from the dark wall: Gemini)
  trickle:makeStyle({z:.5,occ:0,emis:10,emisGI:null,outline:null,shade:'flat'}),
  bloom:makeStyle({z:.403,occ:0,emis:70,emisGI:null,outline:null,shade:'flat'}),
  stele:makeStyle({z:.418,occ:0,emis:0,emisGI:null,outline:null,shade:'flat'}),steleInk:makeStyle({z:.385,occ:0,emis:80,emisGI:null,outline:null,shade:'flat'}),
  flower:makeStyle({z:.299,occ:0,emis:60,emisGI:null,outline:null,shade:'flat'}),
  memory:makeStyle({z:.312,occ:0,emis:34,emisGI:null,outline:null,shade:'flat'}),
  memoryGlow:makeStyle({z:.311,occ:0,emis:90,emisGI:40,outline:null,shade:'flat'}),
};
export function rng(seed){let n=seed>>>0;return()=>{n+=0x6d2b79f5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}

// ---- things that move or float are pixel maps drawn from runs built once (sprites.js)
// (v5.12: what lives is moulded, foe-art.js, each drawing the first time it is wanted)
const SPR=new Proxy(Object.fromEntries(Object.entries(CREATURES).map(([name,map])=>[name,mapRuns(map,RAMPS)])),{get:(m,name)=>m[name]??relic(name)??creature(name)});
/** One built drawing by its name: the page's icons are the game's own things (icons.js). */
export const spriteOf=name=>SPR[name];
const BEAT=['_A','_M','_B','_M'];
/** Which drawing of a wingbeat: up, half, down, half; `rate` drawings a second (20 is one every three ticks). */
const beatOf=(t,rate,phase=0)=>BEAT[(Math.floor(t*rate+phase)%4+4)%4];
/** What was drawn of a creature last, so that it turns and folds by way of a narrow drawing and never in one tick:
 *  .045 s of the old one narrow, .045 s of the new. @returns [sprite, flip, seconds since its state changed, state before] */
const SEEN=new WeakMap();
function eased(o,t,state,family,spr,flip){
  let S=SEEN.get(o);if(!S||t<S.t-.5)SEEN.set(o,S={key:family+flip,was:family+flip,at:-9,state,since:-9,before:state,spr,flip,from:spr,fromFlip:flip,t,out:[spr,flip,9,state]});
  S.t=t;if(S.state!==state){S.before=S.state;S.state=state;S.since=t;}
  if(S.key!==family+flip){S.key=family+flip;S.at=t;S.from=S.spr;S.fromFlip=S.flip;}
  const q=t-S.at,out=S.out;S.spr=spr;S.flip=flip;
  // (what is folded is narrow already: it is only the open one that is seen so. Gemini)
  if(S.key!==S.was&&q>=.09)S.was=S.key;
  const shut=family[0]==='c',shutBefore=S.was[0]==='c';
  if(q<.045&&!(shutBefore&&!shut)){out[0]=shutBefore?S.from:narrowRuns(S.from);out[1]=S.fromFlip;}else{out[0]=q<.09&&!shut?narrowRuns(spr):spr;out[1]=flip;}
  out[2]=t-S.since;out[3]=S.before;return out;
}
export const SPRITES_CHIME=SPR.CHIME;

// ---- the explorer: the engine's biped rig (gait, anticipation, landing squash, breath, blink) with a scarf of cloth
let groundProbe=null;
export function setGroundProbe(fn){groundProbe=fn;}
/** (v4.1, v4.2) The keeper's cuts. The rule is one (main.js: .25 s, met between .05 and .2 s, 39 px ahead, 26 up and down);
 *  the motions are four. Where the point of the blade goes is the light's own circle (cuts.js ARCS); the hand reaches for
 *  it. bow and crouch: drawn back and at the end; step: how far the feet part. */
export const CUTS={
  down:{bow:[-.24,.4],crouch:[0,3],step:[-1,4]},
  rise:{bow:[.36,-.2],crouch:[3,-1],step:[3.5,1]},
  thrust:{bow:[-.2,.34],crouch:[2,4],step:[-1,5.5]},
  air:{bow:[-.26,.42],crouch:[0,0],tuck:true},
};
let cutKind='down';
/** Which cut the next one is. Told before the attack's clock starts. */
export function setCut(kind){cutKind=CUTS[kind]?kind:'down';}
const SWING={b:0,c:0,nu:0,nv:0,fb:0,fc:0,fu:0,fv:0,gu:0,gv:0,lu:0,lv:0,k:0,t:-1,last:0,th:0,x:0,y:0,down:false};                        // the cut: its clock, how much of the blade is out, where its point is (px ahead, px up)
// The keeper's rig: gait, crouch, cuts, reach. What is seen of the keeper is drawn over its joints (keeper.js, v4.2).
export const explorer=createHero({
  H:Math.max(26,FACE_MIN_H),skin:VOID,top:TUNIC,outline:0x15282b,head:.29,build:1.05,hem:.31,
  states:{runSpeed:150,half:.3,stance:.27,lift:.14,kick:.3,anticipate:1,release:2,apex:105,land:6,hardVy:330,squash:.65,blend:4,breath:3.2},
  ground:(x,y)=>(groundProbe?groundProbe(x,y):NaN),
});
// ---- what the hands and the trunk do on top of the rig's own states. Numbers are rest-space px for a 30 px figure
// (u ahead of the body axis, v up from the feet). Every change is eased over a few ticks: nothing snaps.
const WAS=new Float64Array(2),HANGS={dash:false,dashT:0,glide:false,hurt:false,dive:false,falling:false,swim:false,rest:false,brake:0,swing:-1,kind:'down'};
const HAND=new Float64Array(2),LANTERN={x:NaN,d:0,v:0},LIGHT_OBJ={x:0,y:0,color:LAMP,intensity:.55,radius:40,kind:'spark',gi:0,name:'explorer'};
const AIR={rise:[6,6.5,-3,-1],apex:[5.5,5.5,-3.5,2],fall:[3,3,-2.5,1]},STEP=new Float64Array([2.5,0,-2.5,0]);   // (v4.5) the feet in the air: one knee leads, the other leg is left behind, both reach for the ground
const EASE=new Float64Array(5),FEET=new Float64Array(4);                 // (v4.9) where the feet were drawn last, where they were when the pose changed hands, and how much of that is left
const W={push:0,brake:0,last:0,mode:0,vx:0,air:0,glide:0,dive:0,dash:0,dashT:0,hurt:0,fall:0,run:0},FAR=new Float64Array([9.5,17]);
// where the lantern is carried in each state: at the waist, higher in the air, never down at the shins
const CARRY={idle:[9.5,17],run:[10.5,17.5],anticipate:[9.5,16],rise:[9.5,18.5],apex:[9.5,18.5],fall:[9,19.5],land:[10,15.5],climb:[4,18]};
const toward=(v,to,step)=>(v<to?Math.min(to,v+step):Math.max(to,v-step));
const smooth=(x)=>(x<=0?0:x>=1?1:x*x*(3-2*x)),mix=(p,q,w)=>p+(q-p)*w;
// a hand target is kept inside the arm's reach, so what the hand holds is drawn where the hand really is
function reachFor(R,i,u,v){
  const J=R.J,P=R.pose,du=u-J.shU[i],dv=v-J.shV[i],d=Math.hypot(du,dv),max=R.dims.la*(i||W.glide>0||SWING.t>=0?2.5:1.9),k=d>max?max/d:1;
  P.hands[2*i]=J.shU[i]+du*k;P.hands[2*i+1]=J.shV[i]+dv*k;
}
/** Put the explorer down somewhere new (a room entry, a rescue): no pose, swing or lantern lag is carried over. */
export function resetExplorer(x,y,facing){
  restT=-1;W.push=W.brake=W.mode=EASE[4]=0;W.last=-1;SWING.t=-1;SWING.k=0;SWING.last=0;SWING.b=SWING.c=SWING.fb=SWING.fc=0;W.vx=W.air=0;STEP[0]=2.5;STEP[2]=-2.5;STEP[1]=STEP[3]=0;LANTERN.x=NaN;LANTERN.d=0;LANTERN.v=0;W.dashT=W.glide=W.dive=W.dash=W.hurt=W.fall=W.run=0;FAR[0]=9.5;FAR[1]=17;
  explorer.reset(x,y,facing);resetKeeper(facing);WAS[0]=x;WAS[1]=y;poseExplorer(0,false,0,1/60,false);
}
/**
 * Once per tick, after explorer.update().
 * The cut (0.30 s): 0.05 s wound up behind the head leaning back, 0.06 s through the arc, 0.07 s held low with the
 * weight forward, 0.12 s back to rest. The dash is a low lunge on fixed feet. A hit throws the trunk back.
 * @param {number} attackLeft the game's attack timer (it jumps up when a cut begins) @param {boolean} dashing
 */
// how far each stroke has come where the blade meets what stands ahead, s
const BITE={down:.083,rise:.055,thrust:.1,air:.066};
/** (v6.5) The blade has met something in the first tick it can, and the world holds still: with the arm still up over the hood it held the
 *  drawing before the blow. The stroke is brought to where it bites, at once. Answers by how much, for the light that goes with it. */
export function bite(){
  const T=BITE[cutKind];if(!(SWING.t>=0&&SWING.t<T))return 0;
  const ahead=T-SWING.t,A=ARCS[cutKind],e=sweep(T);SWING.t=T;SWING.k=1;
  if(A){const a=cutKind==='rise'?A.a0-Math.max(0,A.span*e-.9):A.a0+A.dir*A.span*e;SWING.x=A.cx+Math.cos(a)*(A.R-2);SWING.y=-A.cy-Math.sin(a)*(A.R-2)*A.sy;}else{SWING.x=mix(24,50,e);SWING.y=24;}
  strikeNow(explorer,cutKind);return ahead;
}
let restT=-1;
/** (v4.5) At a lantern the keeper bows to it for a moment: down in seven ticks, held, up again. */
export function restPose(){restT=0;}
export function poseExplorer(attackLeft,dashing,t,dt=1/60,hurt=false,dive=false,glide=false,vx=0,swim=false){
  const R=explorer.R,P=R.pose,J=R.J,s=R.H/30,state=explorer.states.state;
  W.glide=toward(W.glide,glide?1:0,dt/(glide?.16:.12));W.dashT=dashing?W.dashT+dt:W.dash>0?W.dashT:0;
  W.dive=toward(W.dive,dive?1:0,dt/(dive?.05:.09));W.dash=toward(W.dash,dashing?1:0,dt/(dashing?.05:.067));W.hurt=toward(W.hurt,hurt?1:0,dt/(hurt?.05:.067));
  W.fall=toward(W.fall,state==='fall'?1:0,dt/.067);W.run=toward(W.run,state==='run'?1:0,dt/.1);
  const wd=smooth(W.dash),wh=smooth(W.hurt),wf=smooth(W.fall),carry=CARRY[state]||CARRY.idle,ph=(explorer.states.phase||0)*Math.PI*2;
  FAR[0]=toward(FAR[0],carry[0],dt*30);FAR[1]=toward(FAR[1],carry[1],dt*30);
  let fu=FAR[0]+W.run*(1.9*Math.cos(2*ph-1)+.5*Math.sin(ph)),fv=FAR[1]-W.run*1.1*Math.cos(2*ph-1.6);       // the lantern hand, with the bounce of the stride
  let nu=J.handU[0]/s,nv=J.handV[0]/s,nw=0;                                       // the free hand: where the rig left it, and how much is ours
  // (v4.9, docs/decisions/0040) weight. Off the mark the keeper throws the trunk forward and then rights it; to stop they
  // lean back over a foot set ahead; the stride sinks on each foot and floats between two
  const gait=state==='run'&&!dashing,speed=Math.abs(vx),gain=W.last<0?0:speed-W.last,sink=Math.cos(2*ph-1);W.last=speed;
  if(gait&&gain>12&&speed<140)W.push=1;else W.push=toward(W.push,0,dt/.26);
  if(!dashing&&!AIR[state]&&gain<-12&&state!=='anticipate')W.brake=1;else W.brake=toward(W.brake,0,dt/(speed>60?.09:.2));
  P.bow+=.08*W.run;
  if(gait){P.bob=Math.round(-2*sink*W.run*Math.min(1,speed/120));P.bow+=.05*sink*W.run+.26*smooth(W.push);P.crouch+=1.2*smooth(W.push);}
  if(dashing)P.bob=0;
  {const b=smooth(W.brake)*(AIR[state]||attackLeft>0?0:1);P.bow-=.34*b;P.crouch+=2.4*b;}
  // (v4.5) the dip before a leap was a third of the keeper's height for one tick; on the run the stride goes straight into it
  if(state==='anticipate'){const deep=Math.abs(W.vx)>60?1.2:3;P.crouch=Math.min(P.crouch,deep*s);P.sy=Math.max(P.sy,.94);}
  if(restT>=0){
    restT+=dt;if(restT>1||state!=='idle'||attackLeft>0||dashing||hurt)restT=-1;
    else{const q=smooth(Math.min(1,restT/.12))*(1-smooth((restT-.72)/.26));P.bow+=.2*q;P.crouch+=2.5*q*s;fu+=1.5*q;fv-=2.5*q;if(q>.6)P.blink=true;}
  }
  if(wf>0){nu=mix(nu,-3.5,wf);nv=mix(nv,16.5,wf);nw=wf;}                          // falling: the arm trails up and back, clear of the face
  if(attackLeft>SWING.last+1e-6){SWING.fb=SWING.b;SWING.fc=SWING.c;SWING.fu=SWING.t>=0?SWING.nu:nu;SWING.fv=SWING.t>=0?SWING.nv:nv;SWING.gu=SWING.t>=0?SWING.lu:fu;SWING.gv=SWING.t>=0?SWING.lv:fv;SWING.t=0;}else if(SWING.t>=0){SWING.t+=dt;if(SWING.t>=.4)SWING.t=-1;}
  SWING.last=attackLeft;SWING.k=0;SWING.down=false;
  if(SWING.t>=0){
    // drawn back in two ticks while the blade grows out of the hand, off at once, slowing into its end, held a breath, put away
    const T=SWING.t,C=CUTS[cutKind],A=ARCS[cutKind],e=sweep(T),out=smooth((T-.19)/.2),w=T<.04?smooth(T/.04):1-out,on=1-out;
    let tx,ty,hx,hy;
    if(A){
      const a=A.a0+A.dir*(A.span*e+.14*smooth((T-CUT_TO)/.07)),r=A.R-2;tx=A.cx+Math.cos(a)*r;ty=-A.cy-Math.sin(a)*r*A.sy;
      const px=cutKind==='rise'?2+5*e:2,py=17,d=Math.hypot(tx-px,ty-py)||1,q=Math.min(10.5,d*.5);hx=px+(tx-px)/d*q;hy=py+(ty-py)/d*q;
    }else{tx=mix(24,50,e);ty=24;hx=mix(-3.5,14,e);hy=15;}
    // (v5.1) the fist goes ahead of the point on the way up: the blade still looks forward when the arm is over the head
    if(cutKind==='rise'){const a=A.a0-Math.max(0,A.span*e-.9);tx=A.cx+Math.cos(a)*(A.R-2);ty=-A.cy-Math.sin(a)*(A.R-2)*A.sy;}
    SWING.x=tx;SWING.y=ty;SWING.k=smooth((T-.025)/.03)*(1-smooth((T-.17)/.07));
    // (v4.5) a cut begun while the last one is being put away goes on from where the body is
    const g=T<.05?1-smooth(T/.05):0;
    nu=mix(T<.04?SWING.fu:nu,hx/s,w);nv=mix(T<.04?SWING.fv:nv,hy/s,w);nw=Math.max(nw,T<.04?1:w);SWING.nu=nu;SWING.nv=nv;
    SWING.b=mix(C.bow[0],C.bow[1],e)*(T<.04?w:on)+SWING.fb*g;SWING.c=mix(C.crouch[0],C.crouch[1],e)*(T<.04?w:on)+SWING.fc*g;P.bow+=SWING.b;P.crouch+=SWING.c;
    fu=mix(T<.04?SWING.gu:fu,-5.5,w);fv=mix(T<.04?SWING.gv:fv,16,w);SWING.lu=fu;SWING.lv=fv;                                            // the lantern swings back as the blade comes through
  }
  else SWING.b=SWING.c=0;
  if(wd>0){
    const q=Math.min(1,W.dashT/.18),s1=Math.sin(q*Math.PI);           // (v4.0.1: it was one held drawing for eleven ticks)
    P.bow=mix(P.bow,.62-.2*q,wd);P.crouch=mix(P.crouch,2.5-q,wd);nu=mix(nu,-6.5-3*s1,wd);nv=mix(nv,13+2.5*s1,wd);nw=Math.max(nw,wd);fu=mix(fu,-4-3.5*s1,wd);fv=mix(fv,14+2*q,wd);
  }
  const wg=smooth(W.glide)*(SWING.t<0?1:smooth((SWING.t-.19)/.2));
  if(wg>0){                                               // (v4.0) under the open leaf: both hands up to its stem, the body slung a little forward, the legs together behind
    P.bow=mix(P.bow,.16,wg);P.crouch=mix(P.crouch,0,wg);nu=mix(nu,1.5,wg);nv=mix(nv,30,wg);nw=Math.max(nw,wg);fu=mix(fu,6.5,wg);fv=mix(fv,20,wg);
  }
  const wv=smooth(W.dive);
  if(wv>0){                                                          // (v3.7) the stomp: knees drawn up, both hands over the blade that points at the ground
    P.bow=mix(P.bow,.34,wv);P.crouch=mix(P.crouch,3,wv);nu=mix(nu,4.5,wv);nv=mix(nv,10,wv);nw=Math.max(nw,wv);fu=mix(fu,-3,wv);fv=mix(fv,21,wv);
    if(dive){SWING.k=1;SWING.th=-1.52;SWING.down=true;}
  }
  let m=0;
  if(wv>.5){P.legs='free';P.feet[0]=4*s;P.feet[1]=6*s;P.feet[2]=-3.5*s;P.feet[3]=4*s;m=1;}
  else if(wg>.5&&wd<=.5){const q=Math.sin(t*5)*.7;P.legs='free';P.feet[0]=(-4.5+q)*s;P.feet[1]=2.2*s;P.feet[2]=(-7+q)*s;P.feet[3]=3.6*s;m=2;}
  else if(wd>.5){const q=Math.min(1,W.dashT/.18);P.legs='free';P.feet[0]=(4+3.5*Math.sin(q*Math.PI*.8))*s;P.feet[1]=(1.6-1.2*q)*s;P.feet[2]=(-5.5-3*Math.sin(q*Math.PI))*s;P.feet[3]=(1.5+2*q)*s;m=3;}   // a lunge, not a run cycle at three times its speed
  else if(SWING.t>=.03&&SWING.t<.24&&CUTS[cutKind].step&&W.run<=.5&&state!=='rise'&&state!=='fall'&&state!=='apex'){const C=CUTS[cutKind].step,q=mix(C[0],C[1],sweep(SWING.t))*(1-smooth((SWING.t-.18)/.06));P.legs='free';P.feet[0]=(2.5+q)*s;P.feet[1]=0;P.feet[2]=(-2.5-q*.8)*s;P.feet[3]=0;m=4;}   // the weight goes into it
  else if(SWING.t>=.03&&SWING.t<.22&&CUTS[cutKind].tuck){P.legs='free';P.feet[0]=4.5*s;P.feet[1]=5.5*s;P.feet[2]=-3.5*s;P.feet[3]=4.5*s;m=5;}   // the air cut: knees drawn up while the blade goes round
  else if(AIR[state]){                                              // (v4.5) in a leap: it was one straight column of cloth from the ground to the ground
    const a=AIR[state],far=1+Math.min(1,Math.abs(W.vx)/150)*.7;for(let i=0;i<4;i++)STEP[i]+=(a[i]*(i%2?1:far)-STEP[i])*Math.min(1,dt*(state==='rise'?16:11));
    P.legs='free';for(let i=0;i<4;i++)P.feet[i]=STEP[i]*s;m=6;W.air=1;
  }
  else if(W.brake>.35&&!gait){const q=smooth(W.brake);P.legs='free';P.feet[0]=(2.5+4.5*q)*s;P.feet[1]=0;P.feet[2]=(-2.5-1.5*q)*s;P.feet[3]=0;m=7;}   // both feet down, one well ahead: nobody stands on a lifted foot
  // one pose hands the feet to the next over five ticks: they were set down anew in one, and that was the snap at either end of a dash
  if(m!==W.mode){W.mode=m;EASE[4]=1;for(let i=0;i<4;i++)EASE[i]=FEET[i];}
  if(EASE[4]>0){EASE[4]=toward(EASE[4],0,dt/.085);const q=smooth(EASE[4]);if(P.feet[0]===P.feet[0])for(let i=0;i<4;i++)P.feet[i]=mix(P.feet[i],EASE[i],q);}
  if(P.feet[0]===P.feet[0])for(let i=0;i<4;i++)FEET[i]=P.feet[i];
  if(!AIR[state]&&W.air){W.air=0;STEP[0]=2.5;STEP[2]=-2.5;STEP[1]=STEP[3]=0;}
  if(wh>0){P.bow=mix(P.bow,-.22,wh);nu=mix(nu,-5,wh);nv=mix(nv,20,wh);nw=Math.max(nw,wh);}
  if(nw>0)reachFor(R,0,nu*s,nv*s);else{P.hands[0]=NaN;P.hands[1]=NaN;}
  reachFor(R,1,fu*s,fv*s);
  R.build();
  {const vx=(explorer.x-WAS[0])/dt,vy=(explorer.y-WAS[1])/dt;WAS[0]=explorer.x;WAS[1]=explorer.y;W.vx=Math.abs(vx)>600?0:vx;HANGS.dash=dashing;HANGS.glide=glide;HANGS.hurt=hurt;HANGS.dashT=W.dashT;HANGS.dive=dive;HANGS.falling=vy>60;HANGS.swim=swim;HANGS.rest=restT>=0;HANGS.brake=W.brake;HANGS.swing=SWING.t;HANGS.kind=cutKind;tickKeeper(explorer,dt,Math.abs(vx)>600?0:vx,Math.abs(vy)>600?0:vy,HANGS);}
  // the lantern is a pendulum on the hand: it lags the hand's travel, overshoots on a stop and settles (Codex)
  R.at(J.handU[1],J.handV[1],HAND);
  const hx=explorer.x+HAND[0];
  if(LANTERN.x!==LANTERN.x){LANTERN.x=hx;LANTERN.d=0;LANTERN.v=0;}
  LANTERN.d-=hx-LANTERN.x;LANTERN.x=hx;
  LANTERN.v+=(-100*LANTERN.d-12*LANTERN.v)*dt;LANTERN.d=Math.max(-3,Math.min(3,LANTERN.d+LANTERN.v*dt));
}

/** (v4.0, the art bot) The keeper's leaf, drawn over the hands once they are up: 26 px across, ivory on top with a moss
 *  rim and a bronze stem, bent up at its tips by the air; borne by a column of wind it has a rim of frost. `k` 0..1 open. */
function drawLeaf_(r,t,facing,borne){
  const k=smooth(W.glide);if(k<=.05)return;
  const b=r.batch,x0=handAt[0]+facing,top=handAt[1]-13+Math.round((1-k)*7),half=Math.max(3,Math.round(13*k)),fl=Math.sin(t*(borne?13:7));
  b.style(styles.leafTop);
  for(let i=-half;i<=half;i++){
    const q=Math.abs(i)/half,arc=Math.round(q*q*(borne?2:5)+(q>.7?fl*(q-.7)*3:0)-i*facing/half*(borne?1:2)),th=Math.max(1,Math.round((1-q*q)*6*k)),X=x0+i,y=top+arc;
    b.rect(X,y-1,1,1,borne?FROST[7]:MOSS[9]);b.rect(X,y,1,th,i*facing>0?IVORY[4]:IVORY[3]);if(th>2)b.rect(X,y+th-2,1,2,IVORY[2]);
    b.rect(X,y+th,1,1,MOSS[6]);
    if(i&&i%4===0&&th>3)b.rect(X,y+1,1,th-2,MOSS[8]);
  }
  b.rect(x0-half-2,top+(borne?1:4),2,1,MOSS[8]);b.rect(x0+half+1,top+(borne?1:4),2,1,MOSS[8]);
  b.rect(x0-half+3,top+2,half*2-6,1,KBRONZE[3]);b.rect(x0,top+5,1,Math.round(9*k),KBRONZE[2]);
}
export const drawLeaf=held(drawLeaf_,(t,facing,borne)=>[explorer.x,explorer.y],native);
// ---- surface helpers
export const stone=(seed,body=8,detail=1)=>({ramp:STONE,body,pattern:patternOf('courses',{cell:[26,12],jitter:.35,seed,relief:2}),wear:{amount:.3,run:6,cluster:16},vary:.62,occ:0,detail,seed});
export const plain=(ramp,body,more)=>({ramp,body,occ:0,...more});
export function surface(pb,shape,mat,z,form){paintSurface(pb,shape,form||formBevel(shape,{width:2}),mat,{z});}
// A root is a tube along its own curve: its normal comes from the distance to the stroke's edge, so the lit side
// follows every bend. `width` is a number or [at the start, at the tip].
export function root(pb,pts,width,z,seed=1,ramp=WOOD,body=4){
  const w0=Array.isArray(width)?width[0]:width,w1=Array.isArray(width)?width[1]:width;
  const shape=shapeCurve(pts,{width:w0===w1?w0:(t)=>Math.max(1,w0+(w1-w0)*t),closed:false,tension:.5});
  const form=w0>=5?formBevel(shape,{width:Math.max(2,Math.ceil(w0/2)),profile:'ridge',tilt:.7,depth:2}):formFlat();
  surface(pb,shape,{ramp,body,occ:0,seed,wear:w0>=10?{amount:.14,run:5,cluster:14}:0},z,form);
}
function arch(pb,x,y,w,h,z,seed,detail=1){
  const outer=shapeOp(shapeRect(x,y+w/2,w,h-w/2),shapeEllipse(x+w/2,y+w/2,w/2,w/2),'or');
  const inner=shapeOp(shapeRect(x+10,y+w/2,w-20,h-w/2+2),shapeEllipse(x+w/2,y+w/2,(w-20)/2,(w-20)/2),'or');
  const a=shapeOp(outer,inner,'sub');surface(pb,a,stone(seed,detail<1?6:8,detail),z,formBevel(a,{width:detail<1?3:5,profile:'round'}));
  surface(pb,shapeRect(x-3,y+h-10,w+6,10),stone(seed+1,7,detail),z-.005);
  const cx=x+w/2,ks=Math.max(3,Math.round(w*.09)),key=shapePoly([cx-ks,y-2,cx+ks,y-2,cx+ks-1,y+11,cx-ks+1,y+11]);
  surface(pb,key,stone(seed+2,detail<1?7:10,detail),z-.006,formBevel(key,{width:1}));
  for(const sx of [x-2,x+w-8]){const sp=shapeRect(sx,y+Math.round(w/2)-3,10,5);surface(pb,sp,stone(seed+3,detail<1?7:9,detail),z-.006,formBevel(sp,{width:1}));}
}
// Foliage is a heaped mass: a dome with smaller domes in front, each with its own lit cap and shade side.
const LEAF=new Map();
function leafRecipe(body){
  if(!LEAF.has(body))LEAF.set(body,massRecipe({ramp:MOSS,body,edge:'soft',size:[64,34],shade:.42,lit:.26,lobes:4,tones:1,tilt:[.6,-.3]}));
  return LEAF.get(body);
}
export function foliage(pb,x,y,w,h,z,seed,body=5,detail=1){
  const r=rng(seed*31+7),n=w>90?3:w>52?2:1,places=[];
  for(let i=0;i<n;i++){
    const share=n===1?0:(i/(n-1)-.5);
    places.push({x:Math.round(x+share*w*.62+(r()-.5)*4),y:Math.round(y+h*.5+(n>1&&i!==1?3:0)+(r()-.5)*3),k:(w/(n===1?1:n*.62))/48*(.9+r()*.25),z:z-i*.001});
  }
  stampSet(pb,leafRecipe(Math.max(1,Math.min(8,body))),places,{seed,z,detail,distinct:n>1});
}
// ---- fine detail. Every helper sets the brush (its depth, no occlusion) and draws clusters of 2+ px: a lone px does
// not survive the light and the palette snap.
export const brushAt=(pb,z,emis=0)=>pb.brush({z,occ:0,emis,nx:0,ny:0});
/** What grows on the stone of a place (v4.4, the lore bot): moss only where the garden is; frost-pale lichen in the high rooms,
 *  a dull lichen on the bronze and the dark stone of the deep; the salt and the snow have their own cover (farDressing). */
const COVER={silverhall:LICHEN,dawnwell:LICHEN,shadecourt:LICHEN,stiltway:LICHEN,coldnest:LICHEN,leanstair:LICHEN,hollowlamp:LICHEN,glassroof:RIME,mistspan:RIME,windnest:LICHEN,seedloft:RIME,pipeway:RIME,stair:RIME,pane:RIME,bellpit:LICHEN,echoheart:LICHEN,deepdrain:LICHEN,bellroot:LICHEN,salt:LICHEN,snow:RIME};
export const coverOf=room=>COVER[room.theme]||MOSS;
/** Where nothing hangs or grows of its own: salt and snow lie there instead. */
export const BARE=new Set(['salt','snow']);
// Growth along a walkable top (v4.4): tufts of three to five blades two px wide, a fern now and then, bald stretches between.
function grass(pb,x,y,w,seed,z=.405,C=MOSS){return grain(x,y,w,w=>grassPx(pb,x,y,w,seed,z,C));}
function grassPx(pb,x,y,w,seed,z=.405,C=MOSS){
  const r=rng(seed);
  for(let gx=x+3+Math.floor(r()*10);gx<x+w-12;){
    const n=3+Math.floor(r()*3),fern=r()<.13;
    brushAt(pb,z);
    if(fern)bladeFan(pb,gx+4,y+1,{n:7,len:[9,14],width:3,spread:2.3,droop:.5,ramp:C,body:5,midline:false,seed:seed+gx});
    else for(let k=0;k<n;k++){const h=2+2*Math.floor(r()*(k===0||k===n-1?1.4:2.8)),lean=k<n/2-1?-2:k>n/2?2:0,c=k<n*.5?6:4;pb.rect(gx+k*2,y-h,2,h+1,C[c]);if(h>3&&lean)pb.rect(gx+k*2+lean,y-h-2,2,2,C[c+1]);}
    gx+=(fern?14:n*2)+8+Math.floor(r()*18);
    if(r()<.24)gx+=24+Math.floor(r()*34);
  }
}
// Moss lying on a top (v4.4, docs/decisions/0034): a few lumps in blocks of two px, their crowns on the top's own line and
// their tongues over its front, bare stone between them. It was a mass of small marks and the line one stands on was lost in it.
export function mossCap(pb,x,y,w,seed,z,deep=3,C=MOSS){return grain(x,y,w,w=>mossCapPx(pb,x,y,w,seed,z,deep,C));}
function mossCapPx(pb,x,y,w,seed,z,deep=3,C=MOSS){
  if(!C)return;const r=rng(seed);brushAt(pb,z);
  for(let i=Math.floor(r()*8);i<w-5;){
    const n=Math.min(w-i,2*(4+Math.floor(r()*(w>120?11:7)))),cols=n>>1;
    pb.rect(x+i,y,cols*2,2,C[6]);pb.rect(x+i,y,Math.max(2,2*Math.floor(cols*.55)),1,C[7]);
    for(let c=0,d=1;c<cols;c++){
      const edge=c===0||c===cols-1;d=edge?0:Math.max(0,Math.min(deep,d+Math.floor(r()*3)-1));
      if(d)pb.rect(x+i+c*2,y+2,2,d*2,c<cols*.5?C[5]:C[4]);
    }
    i+=n+6+Math.floor(r()*(w>120?26:14));
  }
}
// A hairline crack: a connected staircase of 2 px runs, never a dotted diagonal.
export function crack(pb,x,y,len,seed,z){return grain(x,y,len,len=>crackPx(pb,x,y,len,seed,z));}
function crackPx(pb,x,y,len,seed,z){
  const r=rng(seed);brushAt(pb,z);
  for(let i=0,cx=x,cy=y;i<len;i+=2){
    pb.rect(cx,cy,1,2,STONE[1]);cy+=2;
    if(r()<.55){const d=r()<.5?-1:1;pb.rect(Math.min(cx,cx+d),cy-1,2,1,STONE[1]);cx+=d;}
  }
}
/** The line of light along a top: two px, wherever it lies. */
const crest=(p,x,y,w,c)=>grain(x,y,w,w=>p.rect(x,y,w,2,c));
// The ground: a capstone course of larger slabs along the edge, moss on it, cracks and a root in the face, loose stones.
function groundDetail(p,g,seed,C=MOSS){
  const r=rng(seed*17+3),cap=shapeRect(g.x,g.y+3,g.w,10);
  surface(p,cap,{...stone(seed+40,8),pattern:patternOf('courses',{cell:[38,10],jitter:.3,seed:seed+40,relief:2}),occ:255},.416,formBevel(cap,{width:1}));
  brushAt(p,.414);p.rect(g.x,g.y+13,g.w,1,STONE[2]);
  const rubble=shapeEdge(shapeRect(g.x,g.y+30,g.w,ROOM_HEIGHT-g.y-30),{kind:'step',amp:5,cell:11,seed:seed+8,sides:'top'});
  surface(p,rubble,{ramp:STONE,body:5,pattern:patternOf('cells',{cell:[15,11],cracks:.4,seed:seed+9}),vary:.7,wear:.2,occ:255,seed},.418,formRelief({shape:rubble,round:3,seed:seed+9,depth:2}));
  brushAt(p,.4075);crest(p,g.x,g.y,g.w,STONE[11]);mossCap(p,g.x,g.y,g.w,seed+5,.407,3,C);
  for(let cx=g.x+20+Math.floor(r()*40);cx<g.x+g.w-20;cx+=70+Math.floor(r()*90))crack(p,cx,g.y+15,8+Math.floor(r()*14),seed+cx,.417);
  if(g.w>200){const rx=g.x+40+Math.floor(r()*(g.w-170));root(p,[[rx,g.y+18],[rx+34,g.y+30],[rx+80,g.y+24],[rx+120,g.y+40]],[4,2],.4175,seed,WOOD,3);}
  brushAt(p,.406);
  for(let sx=g.x+12+Math.floor(r()*30);sx<g.x+g.w-12;sx+=40+Math.floor(r()*80)){
    for(let k=0,n=1+Math.floor(r()*3);k<n;k++){const w=2+Math.floor(r()*3),px=sx+k*4+Math.floor(r()*2);p.rect(px,g.y-2,w,2,STONE[7+Math.floor(r()*2)]);p.rect(px,g.y-1,w,1,STONE[5]);}
  }
}
/** (v3.7) Living rock in the middle of a room: a cap to walk on, coursed blocks, a chipped underside with roots. */
function massDetail(p,g,seed,C=MOSS){
  const r=rng(seed*19+5);
  if(g.flush);                                                       // (v6.0: hung from the stone over it: no top, no moss, nothing to stand on)
  else if(g.w>=32&&g.y>0){
    const cap=shapeRect(g.x,g.y+3,g.w,8);surface(p,cap,{...stone(seed+40,9),pattern:patternOf('courses',{cell:[26,8],jitter:.3,seed:seed+40,relief:2}),occ:255},.416,formBevel(cap,{width:1}));
    brushAt(p,.414);p.rect(g.x,g.y+10,g.w,2,STONE[4]);crest(p,g.x,g.y,g.w,STONE[11]);mossCap(p,g.x,g.y,g.w,seed+5,.407,3,C);
  }
  else if(g.y>0){brushAt(p,.4075);crest(p,g.x,g.y,g.w,STONE[11]);}   // (whatever can be stood on has the line of light: the design bot)
  const by=g.y+g.h;brushAt(p,.413);
  if(by<FLOOR)for(let x=g.x;x<g.x+g.w;x+=3+Math.floor(r()*5)){const h=1+Math.floor(r()*3);p.rect(x,by-h,Math.min(4,g.x+g.w-x),h,STONE[1]);}
  for(let cy=g.y+18;cy<by-14;cy+=26+Math.floor(r()*20))crack(p,g.x+4+Math.floor(r()*Math.max(1,g.w-8)),cy,8+Math.floor(r()*10),seed+cy,.412);
  if(g.w>=32&&by<FLOOR)for(let k=0,n=Math.max(1,Math.round(g.w/44));k<n;k++){const x=g.x+6+Math.floor(r()*(g.w-12)),len=8+Math.floor(r()*12);root(p,[[x,by-4],[x+(r()-.5)*6,by+len*.5],[x+(r()-.5)*8,by+len]],[2,1],.411,seed+k,WOOD,4);}
}
/** (v4.6) A wall somebody built, in the rooms of the works: courses of cut stone with a lit edge and a dark one, so that it
 *  reads at once as what stands in the way; and where two of them stand over each other, the opening left between. */
function builtWall(p,g,room,seed){
  const r=rng(seed*13+3),by=Math.min(g.y+g.h,FLOOR);brushAt(p,.4115);
  for(let y=g.y+12,k=0;y<by-3;y+=10,k++){p.rect(g.x+2,y,g.w-4,2,STONE[4]);p.rect(g.x+2,y+2,g.w-4,1,STONE[10]);for(let x=g.x+(k%2?6:12);x<g.x+g.w-4;x+=12+Math.floor(r()*3))p.rect(x,y+2,2,8,STONE[4]);}
  p.rect(g.x,g.y+2,2,by-g.y-2,STONE[11]);p.rect(g.x+g.w-2,g.y+2,2,by-g.y-2,STONE[3]);
  const under=room.platforms.find(q=>q.kind==='mass'&&q!==g&&q.x===g.x&&q.w===g.w&&q.y>g.y+g.h);if(!under)return;
  const y0=g.y+g.h,h=under.y-y0;
  // open: two thin posts of the far side of the wall carry the upper piece, and the hall is seen between them
  brushAt(p,.47);for(const [x,c] of [[g.x+2,8],[g.x+g.w-6,6]]){p.rect(x,y0,4,h,STONE[c]);p.rect(x+3,y0,1,h,STONE[4]);p.rect(x+4*(x===g.x+2?1:-1)+(x===g.x+2?0:2),y0+4,2,4,STONE[c]);}
  brushAt(p,.41);p.rect(g.x-2,y0-4,g.w+4,4,STONE[9]);p.rect(g.x-2,y0-2,g.w+4,2,STONE[5]);p.rect(g.x-2,under.y,g.w+4,3,STONE[12]);
}
// A column of the wall plane: flutes, volutes, a necking and a base, and ivy climbing most of them.
export function columnDetail(p,x,top,FL,seed){
  const r=rng(seed*7+11);
  brushAt(p,.648);
  for(const fx of [x+6,x+12,x+18])p.rect(fx,top+12,1,FL-top-8,STONE[4]);
  surface(p,shapeEllipse(x-4,top+4,4,4),stone(seed,9,.6),.641,formRound({of:'sphere',box:[x-8,top,8,8]}));
  surface(p,shapeEllipse(x+28,top+4,4,4),stone(seed,9,.6),.641,formRound({of:'sphere',box:[x+24,top,8,8]}));
  surface(p,shapeRect(x-2,top+8,28,3),stone(seed+1,6,.6),.642,formFlat());
  surface(p,shapeRect(x-2,FL+3,28,5),stone(seed+2,7,.6),.642,formFlat());
  brushAt(p,.6475);p.rect(x+(r()<.5?3:20),top+11,2,14+Math.floor(r()*14),STONE[3]);
  for(let k=0;k<3;k++){const my=top+40+Math.floor(r()*(FL-top-70));brushAt(p,.6472);p.rect(x+2+Math.floor(r()*16),my,4,2,MOSS[3+k%2]);}
  if(r()<.7){
    const len=40+Math.floor(r()*100),ph=r()*6,y0=top+14+Math.floor(r()*30);
    brushAt(p,.638);
    markMass(p,(px,py)=>{const t=py-y0;if(t<0||t>len)return false;const c=x+12+Math.sin(t*.07+ph)*7,hw=(4+3*Math.sin(t*.13+ph))*Math.min(1,(len-t)/12+.3);return Math.abs(px-c)<hw;},
      {x:x-2,y:y0,w:30,h:len+1,ramp:MOSS,body:4,gapStep:2,mark:[3,2],minDist:2.2,seed});
  }
}
// Vines hanging into a plane from its top edge: a drooping stem with clusters of pointed leaves.
export function vines(p,r,z,seed,keepOut,o){
  for(let vx=40+Math.floor(r()*70);vx<p.w-30;vx+=o.step+Math.floor(r()*o.step)){
    if(keepOut&&vx>keepOut[0]-10&&vx<keepOut[1]+10)continue;
    brushAt(p,z);
    frameLeaves(p,{x:vx,y:-2,dir:[(r()-.5)*.5,1],reach:o.reach+Math.floor(r()*o.reach),droop:8,clusters:3+Math.floor(r()*3),leaf:o.leaf,leaves:6,ramp:MOSS,body:o.body,stem:1,seed:seed+vx});
  }
}
function mushrooms(pb,x,y,seed,z=.41){
  const r=rng(seed);
  for(let j=0;j<3;j++){
    const bx=x+j*7+Math.floor(r()*3),h=5+Math.floor(r()*7);
    surface(pb,shapeRect(bx,y-h,2,h),plain(WOOD,6),z);
    const cap=shapeOp(shapeEllipse(bx+1,y-h,4+j%2,3),shapeRect(bx-5,y-h,12,8),'sub');
    surface(pb,cap,plain(MOSS,7,{emis:38}),z-.005,formRound({of:'dome',box:[bx-4,y-h-3,10,6]}));
  }
}
// ---- clutter: pixel-map props and flowers along a floor. Irregular gaps; a gap holds ONE large prop or a group of two
// or three plants of different heights; no kind right after itself; the large ones never twice within a screen.
const BIG={atrium:['URN','DRUM','STATUE_HEAD','CAPITAL'],garden:['URN_BROKEN','STATUE_HEAD','DRUM','URN'],archive:['BOOKS','URN','BOOKS','CAPITAL'],
  aqueduct:['DRUM','CAPITAL','URN_BROKEN'],belfry:['DRUM','CAPITAL','URN'],canopy:['URN','URN_BROKEN','URN'],depths:['SKULL','URN_BROKEN','DRUM','SKULL'],
  salt:['DRUM','CAPITAL','URN_BROKEN'],snow:['DRUM','CAPITAL','URN'],mint:['URN','URN_BROKEN','STATUE_HEAD'],
  bellpit:['CAPITAL','DRUM','SKULL'],deepdrain:['DRUM','URN_BROKEN','CAPITAL'],echoheart:['DRUM','STATUE_HEAD','CAPITAL'],seedroot:['URN','URN_BROKEN','SKULL'],
  cellar:['URN_BROKEN','URN','BOOKS','SKULL'],culvert:['DRUM','CAPITAL','URN_BROKEN'],bellroot:['SKULL','DRUM','CAPITAL'],
  glassroof:['URN_BROKEN','CAPITAL','URN'],mistspan:['CAPITAL','DRUM'],windnest:['DRUM','CAPITAL'],seedloft:['URN','BOOKS','URN_BROKEN'],pipeway:['DRUM','URN_BROKEN'],stair:['CAPITAL','DRUM'],pane:['DRUM'],silverhall:['CAPITAL','URN_BROKEN'],dawnwell:['URN','DRUM'],shadecourt:['URN','URN_BROKEN'],stiltway:['URN_BROKEN'],coldnest:['URN_BROKEN'],leanstair:['DRUM','URN_BROKEN'],hollowlamp:['DRUM']};
const FLORA={atrium:['FERN_A','FLOWER_A','TUFT','FERN_B'],garden:['FLOWER_A','FERN_A','FLOWER_B','REEDS','FERN_B'],archive:['FERN_B','TUFT','FLOWER_A'],
  aqueduct:['REEDS','FERN_B','TUFT','FERN_A'],belfry:['TUFT','FERN_B','FLOWER_B'],canopy:['FLOWER_B','FLOWER_A','FERN_A','FERN_B','REEDS'],depths:['REEDS','FERN_B','TUFT'],
  salt:['REEDS','TUFT','REEDS','FERN_B'],snow:['TUFT','TUFT'],mint:['FLOWER_B','FERN_A','FLOWER_A','FERN_B','TUFT'],
  bellpit:['TUFT','FERN_B'],deepdrain:['REEDS','TUFT'],echoheart:['TUFT','FERN_B'],seedroot:['FERN_A','FLOWER_B','FERN_B','TUFT'],
  cellar:['FERN_B','TUFT','FERN_A'],culvert:['REEDS','TUFT','FERN_B'],bellroot:['TUFT','FERN_B'],
  glassroof:['FERN_A','TUFT','FLOWER_B'],mistspan:['TUFT','REEDS'],windnest:['TUFT','FERN_B','FLOWER_A'],seedloft:['FLOWER_B','FERN_A','FLOWER_A','TUFT'],pipeway:['TUFT','FERN_B'],stair:['TUFT','FLOWER_A'],pane:['TUFT'],silverhall:['TUFT'],dawnwell:['TUFT'],shadecourt:['TUFT'],stiltway:['TUFT','REEDS'],coldnest:['TUFT'],leanstair:['TUFT'],hollowlamp:['TUFT']};
function clutter(p,room,g,seed){
  const r=rng(seed*41+9),T=room.theme,keep=[];                       // stretches that stay clear: what the player reads or uses
  for(const d of room.doors)if(d.y===g.y)keep.push([d.x-26,d.x+26]);
  for(const c of room.chimes||[])if(c[1]===g.y)keep.push([c[0]-14,c[0]+14]);
  for(const e of room.enemies)if((e.kind==='pod'||e.kind==='bellow')&&e.y===g.y)keep.push([e.x-14,e.x+14]);
  for(const P of room.crown?room.works.plates||[]:[])keep.push([P.x-34,P.x+34]);
  if(room.checkpoint)keep.push([room.checkpoint[0]-22,room.checkpoint[0]+22]);
  if(room.beacon)keep.push([room.beacon[0]-46,room.beacon[0]+46]);
  for(const it of [room.upgrade,room.second,room.seal])if(it&&it.y===g.y)keep.push([it.x-32,it.x+32]);
  if(g.w>150){const mx=g.x+Math.min(g.w*.64,180);keep.push([mx-6,mx+26]);}
  if(T==='atrium')keep.push([414,612]);if(T==='archive')keep.push([74,276]);                  // the reflecting inlays
  const clear=(x0,x1)=>!keep.some(([a,b])=>x1>a&&x0<b);
  const last=[],seen={};
  for(let x=g.x+14+Math.floor(r()*24);x<g.x+g.w-22;x+=34+Math.floor(r()*48)){
    if(r()<.42){
      const pool=BIG[T].filter(n=>!last.includes(n)&&(seen[n]===undefined||x-seen[n]>=480));
      if(pool.length){
        const name=pool[Math.floor(r()*pool.length)],m=prop(name,x+seed);
        if(clear(x-2,x+m.w+2)){
          stampMap(p,m,RAMPS,x,g.y,{z:.46,flip:r()<.5});
          if(name==='SKULL'&&clear(x+16,x+40))stampMap(p,prop('BONES',seed+x),RAMPS,x+20,g.y,{z:.461,flip:r()<.5});
          seen[name]=x+m.w;last.push(name);if(last.length>2)last.shift();x+=m.w;continue;
        }
      }
    }
    for(let k=0,n=2+Math.floor(r()*2),fx=x;k<n;k++){                // a group of plants, each a different kind
      const pool=FLORA[T].filter(nm=>!last.includes(nm));if(!pool.length)break;
      const name=pool[Math.floor(r()*pool.length)],m=prop(name,(fx>>2)+seed);
      if(clear(fx-1,fx+m.w+1))stampMap(p,m,RAMPS,fx,g.y+1,{z:.404+k*.0005,flip:r()<.5,emis:90});
      last.push(name);if(last.length>2)last.shift();fx+=m.w+3+Math.floor(r()*9);
    }
    if(r()<.5&&clear(x-14,x-2))stampMap(p,prop('PEBBLES',x),RAMPS,x-13,g.y,{z:.4045,flip:r()<.5});
  }
}
// ---- far plane: flat gothic silhouettes in two close values (a far thing is a cut-out with one lit edge)
function tower(p,x,w,top,base,body,z,seed=1){
  const mid=x+w/2,sh=shapePoly([x,base,x,top+w*.7,mid,top,x+w,top+w*.7,x+w,base]);
  let mass=sh;
  if(w>=36){
    const ww=Math.max(5,Math.round(w*.2)),wy=top+w,wh=Math.min(44,Math.round((base-wy)*.3));
    mass=shapeOp(sh,shapePoly([mid-ww/2,wy+wh,mid-ww/2,wy+ww*.8,mid,wy,mid+ww/2,wy+ww*.8,mid+ww/2,wy+wh]),'sub');
  }
  surface(p,mass,plain(HAZE,body,{detail:.5,vary:.7,seed,pattern:patternOf('courses',{cell:[18,9],jitter:.3,seed,relief:1})}),z,formBevel(mass,{width:2,tilt:.5}));
  for(let sy=top+Math.round(w*.75),k=0;sy<base-20;sy+=26+((seed+k*7)%22),k++){const sc=shapeRect(x-1,sy,w+2,2);surface(p,sc,plain(HAZE,body+1,{detail:.5}),z-.001,formFlat());surface(p,shapeRect(x,sy+2,w,1),plain(HAZE,Math.max(0,body-1)),z-.001,formFlat());}
  const bh=Math.round((base-top)*.42);
  surface(p,shapeRect(x-5,base-bh,5,bh),plain(HAZE,body,{detail:.3}),z,formFlat());           // a buttress
  surface(p,shapeRect(x+w,base-Math.round(bh*.7),4,Math.round(bh*.7)),plain(HAZE,Math.max(1,body-1),{detail:.3}),z,formFlat());
  const r=rng(seed*13+5);brushAt(p,z-.002,70);
  for(let k=0,n=w>=36?3:1;k<n;k++)p.rect(Math.round(x+4+r()*(w-9)),Math.round(top+w+12+r()*Math.max(8,(base-top)*.4)),1,2,WATER[6]);
}
// ---- an arcade of round arches under a deck with a water channel (the aqueduct's own architecture)
function arcade(p,y,bottom,span,pier,deck,z,seed){
  const mat=stone(seed,5,.45);
  for(let x=-8;x<p.w+span;x+=span){
    surface(p,shapeRect(x,y+deck,pier,bottom-y-deck),mat,z);
    const sx=x+pier,sw=span-pier,rise=Math.round(sw*.5);
    surface(p,shapeOp(shapeRect(sx,y+deck,sw,rise),shapeEllipse(sx+sw/2,y+deck+rise,sw/2,rise),'sub'),mat,z,formFlat());
  }
  const d=shapeRect(-8,y,p.w+16,deck);
  surface(p,d,stone(seed+3,6,.45),z-.002,formBevel(d,{width:2}));
  surface(p,shapeRect(-8,y+2,p.w+16,3),plain(HAZE,3),z-.004,formFlat());                      // the channel's groove
}
// ---- setpieces on the wall plane (parallax .72)
function roseWindow(p,cx,cy,rad,seed){
  const ring=shapeOp(shapeEllipse(cx,cy,rad,rad),shapeEllipse(cx,cy,rad-8,rad-8),'sub');
  surface(p,ring,stone(seed,9),.615,formBevel(ring,{width:4,profile:'round'}));
  surface(p,shapeEllipse(cx,cy,rad-8,rad-8),plain(WATER,3,{light:{gloss:.35}}),.626,formFlat());
  surface(p,shapeEllipse(cx,cy,41,41),plain(WATER,4,{light:{gloss:.35}}),.625,formFlat());
  // (v3.4, Q3) through the glass, the sky above the garden, frozen since the window was shut: two ridges of frozen cloud
  // in its upper half, and frost grown in from the rim and from the inner ring, short of where the far lights (r 57)
  // and the crest's stars (r 28) burn. It is there on every journey, from the first.
  const glass=shapeEllipse(cx,cy,rad-8,rad-8),fr=rng(seed+90);
  for(let k=0;k<2;k++){
    const pts=[],base=cy-24-k*18;
    for(let i=0;i<=12;i++)pts.push(cx-rad+i*(2*rad/12),base-Math.round(Math.sin(i*1.3+k*2.1)*5+fr()*5));
    pts.push(cx+rad,cy-rad,cx-rad,cy-rad);
    surface(p,shapeOp(shapePoly(pts),glass,'and'),plain(FROST,k?3:1,{emis:18}),.6248-k*.0002,formFlat());
  }
  for(let i=0;i<22;i++){
    const outer=i<14,a=(outer?i/14:(i-14)/8)*Math.PI*2+(outer?.2:.5)+fr()*.2,R=outer?rad-8.5:40.5,len=3+Math.round(fr()*4),w=1.1+fr()*.8;
    const c=Math.cos(a),sn=Math.sin(a),nx=-sn*w,ny=c*w;
    surface(p,shapePoly([cx+c*R+nx,cy+sn*R+ny,cx+c*R-nx,cy+sn*R-ny,cx+c*(R-len),cy+sn*(R-len)]),plain(FROST,5+(i%3),{emis:24}),.6243,formFlat());
  }
  const R1=rad-9,iron=plain(HAZE,2);
  for(let i=0;i<12;i++){                                                                     // radial tracery
    const a=i*Math.PI/6+.13,c=Math.cos(a),s=Math.sin(a),nx=-s*1.2,ny=c*1.2;
    surface(p,shapePoly([cx+c*13+nx,cy+s*13+ny,cx+c*R1+nx,cy+s*R1+ny,cx+c*R1-nx,cy+s*R1-ny,cx+c*13-nx,cy+s*13-ny]),iron,.612,formFlat());
  }
  for(const rr of [14,42]){const g=shapeOp(shapeEllipse(cx,cy,rr,rr),shapeEllipse(cx,cy,rr-2.5,rr-2.5),'sub');surface(p,g,iron,.611,formFlat());}
  // the garden grew through it
  root(p,[[cx+6,cy+76],[cx-9,cy+23],[cx+3,cy-28],[cx-18,cy-72]],[11,5],.6,4);
  root(p,[[cx-5,cy+18],[cx-39,cy-2],[cx-58,cy-30]],[6,2],.598,8);
  root(p,[[cx-1,cy-5],[cx+38,cy-29],[cx+48,cy-58]],[6,2],.598,9);
  foliage(p,cx-49,cy-31,37,25,.595,41,5);foliage(p,cx+40,cy-52,38,24,.595,45,6);foliage(p,cx-15,cy-63,40,22,.595,52,6);
  root(p,[[cx-117,0],[cx-94,65],[cx-116,152],[cx-85,262]],[16,9],.59,67);
  root(p,[[cx+107,-10],[cx+83,65],[cx+116,151],[cx+91,265]],[18,8],.59,68);
  foliage(p,cx-96,51,54,30,.588,70,5);
}
function nicheWall(p,x,y,w,h,seed){
  const panel=shapeRect(x,y,w,h),r=rng(seed);
  surface(p,panel,stone(seed,7,.8),.62,formBevel(panel,{width:3}));
  surface(p,shapeRect(x-5,y-7,w+10,8),stone(seed+1,9,.8),.615);
  surface(p,shapeRect(x-4,y+h-12,w+8,12),stone(seed+2,8,.8),.616);                              // plinth
  const cols=4,rows=3,cw=Math.floor((w-16)/cols),rh=Math.floor((h-58)/rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const nx=x+12+i*cw,ny=y+12+j*rh,nw=cw-8,nh=rh-10;
    const niche=shapeOp(shapeRect(nx,ny+nw/2,nw,nh-nw/2),shapeEllipse(nx+nw/2,ny+nw/2,nw/2,nw/2),'or');
    surface(p,niche,plain(HAZE,1),.618,formBevel(niche,{width:2,profile:'groove'}));
    surface(p,shapeRect(nx-2,ny+nh,nw+4,2),stone(seed+i,8,.6),.614,formFlat());
    if(r()<.78){
      const floorY=ny+nh;
      for(let ix=nx+2;ix<nx+nw-4;){
        const kind=r();
        if(kind<.5){                                                                             // a book, upright
          const bw=2+Math.floor(r()*2),bh=6+Math.floor(r()*5),ramp=[RUST,WOOD,BRONZE,VERDIGRIS][Math.floor(r()*4)];
          surface(p,shapeRect(ix,floorY-bh,bw,bh),plain(ramp,2+Math.floor(r()*3)),.612,formFlat());
          if(bh>7){brushAt(p,.6115);p.rect(ix,floorY-bh+2,bw,1,GOLD[3]);}
          ix+=bw+(r()<.3?2:1);
        }else if(kind<.75){                                                                      // a bottle of dew
          const glow=r()<.45;
          surface(p,shapeRect(ix,floorY-6,3,6),plain(glow?WATER:VERDIGRIS,glow?7:3,{emis:glow?150:0}),.612,formFlat());
          surface(p,shapeRect(ix+1,floorY-8,1,2),plain(HAZE,6),.612,formFlat());
          ix+=5;
        }else{                                                                                   // a scroll, lying
          surface(p,shapeRect(ix,floorY-3,5,3),plain(STONE,12),.612,formFlat());
          brushAt(p,.6115);p.rect(ix,floorY-3,1,3,RUST[2]);p.rect(ix+4,floorY-3,1,3,RUST[2]);
          ix+=7;
        }
      }
    }
  }
}
function basin(p,cx,FL,seed){
  const cy=150,rx=72,ry=34,r=rng(seed);
  surface(p,shapeRect(cx-10,cy+ry-6,20,FL-cy-ry+10),stone(seed,6,.8),.622,formRound({of:'cylinder',box:[cx-10,cy,20,FL-cy+4],bands:3}));
  surface(p,shapeRect(cx-22,FL-10,44,14),stone(seed+1,7,.8),.62);
  const bowl=shapeEdge(shapeOp(shapeEllipse(cx,cy,rx,ry),shapeRect(cx-rx-2,cy-ry-2,rx*2+4,ry+2),'sub'),{kind:'chip',amp:9,cell:14,seed,share:.5,sides:'right'});
  surface(p,bowl,stone(seed+2,7,.8),.61,formRound({of:'sphere',box:[cx-rx,cy-ry,rx*2,ry*2],bands:4}));
  const rim=shapeRect(cx-rx-3,cy-4,rx*2-16,6);
  surface(p,rim,stone(seed+3,10,.8),.608,formBevel(rim,{width:2}));
  for(let i=0;i<7;i++){                                                                       // moss beards, a few lit tips
    const bx=cx-rx+8+Math.round(r()*(rx*2-44)),len=10+Math.round(r()*22);
    surface(p,shapeRect(bx,cy+2,2,len),plain(MOSS,4),.606,formFlat());
    if(i%3===0)surface(p,shapeRect(bx,cy+2+len,2,2),plain(MOSS,9,{emis:110}),.605,formFlat());
  }
  brushAt(p,.6055,120);for(const [dx,dy] of [[58,6],[61,20],[57,38]])p.rect(cx+dx,cy+dy,2,3,WATER[7]);
  root(p,[[cx+62,-10],[cx+40,70],[cx+54,cy-8],[cx+32,cy+44],[cx+46,FL+6]],[15,7],.604,seed+5);   // the root that split it
  foliage(p,cx+48,56,58,30,.6,seed+6,5);
}
// ---- the far road (v3.0): one set piece on the wall of each garden, and what stands on its ground
/** Salt: a windmill tower. A stone shaft that narrows upward, a bronze hub, six blades of wood and bronze (two broken). */
function windmill(p,cx,FL,seed){
  const top=74,shaft=shapePoly([cx-23,FL+14,cx+23,FL+14,cx+14,top,cx-14,top]);
  surface(p,shaft,{...stone(seed+40,6,.7),pattern:patternOf('courses',{cell:[16,9],jitter:.35,seed:seed+40,relief:2})},.612,formRound({of:'cylinder',box:[cx-23,top,46,FL+14-top],bands:4}));
  const cap=shapePoly([cx-18,top,cx+18,top,cx+9,top-16,cx-9,top-16]);surface(p,cap,plain(WOOD,4,{pattern:patternOf('boards',{cell:6,along:'u',seed})}),.61,formBevel(cap,{width:1}));
  surface(p,shapeRect(cx-4,top+34,8,12),plain(HAZE,1),.609,formFlat());                      // a dark window
  const hy=top+4,blade=(a,len)=>{
    const c=Math.cos(a),s=Math.sin(a),nx=-s,ny=c,w0=2,w1=7;
    const sh=shapePoly([cx+c*8+nx*w0,hy+s*8+ny*w0,cx+c*len+nx*w1,hy+s*len+ny*w1,cx+c*len-nx*1,hy+s*len-ny*1,cx+c*8-nx*w0,hy+s*8-ny*w0]);
    surface(p,sh,plain(WOOD,5,{pattern:patternOf('boards',{cell:5,along:'v',seed:seed+Math.round(a*10)})}),.607,formFlat());
    surface(p,shapePoly([cx+c*6,hy+s*6,cx+c*len,hy+s*len,cx+c*len-nx,hy+s*len-ny,cx+c*6-nx,hy+s*6-ny]),plain(BRONZE,5),.606,formFlat());
  };
  for(let i=0;i<6;i++)blade(i*Math.PI/3+.35,i===1||i===4?30:64);                               // (two of them snapped short)
  const hub=shapeEllipse(cx,hy,9,9);surface(p,hub,plain(BRONZE,6),.604,formRound({of:'sphere',box:[cx-9,hy-9,18,18],bands:3}));
  foliage(p,cx-20,FL-6,36,18,.603,seed+7,4);
}
/** Snow: a sundial pavilion. Four stone columns under a slab, two bronze rings, a gnomon across them, icicles. */
function sundial(p,cx,FL,seed){
  const top=92,cy=FL-66;
  for(const dx of [-70,70]){const col=shapeRect(cx+dx-6,top,12,FL+14-top);surface(p,col,stone(seed+dx,7,.7),.612,formRound({of:'cylinder',box:[cx+dx-6,top,12,FL+14-top],bands:3}));surface(p,shapeRect(cx+dx-9,top,18,6),stone(seed+dx+1,9,.6),.611);}
  const slab=shapeEdge(shapeRect(cx-84,top-12,168,12),{kind:'chip',amp:4,cell:12,seed,sides:'bottom'});surface(p,slab,stone(seed+3,8,.7),.61,formBevel(slab,{width:2}));
  // a drum of masonry carries it (the rings alone read as a reticle floating in the air)
  const drum=shapeRect(cx-20,FL-30,40,44);surface(p,drum,{...stone(seed+8,7,.7),pattern:patternOf('courses',{cell:[12,8],jitter:.3,seed:seed+8,relief:2})},.609,formRound({of:'cylinder',box:[cx-20,FL-30,40,44],bands:4}));
  const cap=shapeRect(cx-26,FL-35,52,6);surface(p,cap,stone(seed+9,9,.6),.608,formBevel(cap,{width:2}));
  surface(p,shapeRect(cx-3,cy,6,FL-35-cy),plain(BRONZE,4),.6085,formRound({of:'cylinder',box:[cx-3,cy,6,FL-35-cy],bands:2}));
  const ring=(rx,ry,z,body)=>{const sh=shapeOp(shapeEllipse(cx,cy,rx,ry),shapeEllipse(cx,cy,rx-4,Math.max(2,ry-4)),'sub');surface(p,sh,plain(BRONZE,body),z,formBevel(sh,{width:1}));};
  ring(46,15,.607,5);ring(30,30,.6075,6);
  surface(p,shapePoly([cx-30,cy+26,cx-27,cy+23,cx+33,cy-30,cx+30,cy-27]),plain(BRONZE,7),.605,formFlat());   // the gnomon
  const r=rng(seed*3+1);
  for(let c=0;c<5;c++){const x0=cx-74+c*32+Math.round(r()*8);for(let k=0,n=1+Math.round(r()*2);k<n;k++){const len=5+Math.round(r()*15);surface(p,shapePoly([x0+k*5,top,x0+k*5+3,top,x0+k*5+1,top+len]),plain(HAZE,10,{emis:40}),.604,formFlat());}}
}
/** Mint: a still. A stone plinth, a bell of glass banded with bronze, two pipes that wind away from it. */
function still(p,cx,FL,seed){
  surface(p,shapeRect(cx-55,FL-18,110,32),{...stone(seed+2,7,.7),pattern:patternOf('courses',{cell:[18,9],jitter:.3,seed:seed+2,relief:2})},.612,formBevel(shapeRect(cx-55,FL-18,110,32),{width:2}));
  const bellS=shapeOp(shapeEllipse(cx,FL-74,32,32),shapeRect(cx-32,FL-74,64,56),'or');
  surface(p,bellS,plain(VERDIGRIS,3,{detail:.4}),.61,formRound({of:'cylinder',box:[cx-32,FL-106,64,88],bands:4}));
  for(const y of [FL-84,FL-48,FL-24])surface(p,shapeRect(cx-33,y,66,4),plain(BRONZE,6),.608,formBevel(shapeRect(cx-33,y,66,4),{width:1}));
  surface(p,shapeRect(cx-3,FL-116,6,12),plain(BRONZE,5),.609,formFlat());surface(p,shapeEllipse(cx,FL-118,6,4),plain(BRONZE,7),.607,formFlat());
  for(const side of [-1,1])for(let k=0;k<14;k++){                                             // the pipes: a slow S of short lengths
    const x=cx+side*(34+k*4),y=FL-96+Math.round(Math.sin(k*.55)*12)+k*3;
    surface(p,shapeRect(x,y,5,5),plain(BRONZE,k%4?4:6),.611,formFlat());
  }
  foliage(p,cx+40,FL-28,44,22,.603,seed+5,5);foliage(p,cx-62,FL-20,34,18,.603,seed+6,4);
}
/** The top of what stands at x: the floor, or a ledge over a hole of it. */
const footing=(room,x)=>Math.min(FLOOR,...geometry(room).filter(p=>p.kind==='ledge'&&x>=p.x&&x+16<=p.x+p.w&&!room.platforms.some(q=>q.kind==='ground'&&x>=q.x&&x<q.x+q.w)).map(p=>p.y));
/** The far lighthouse of a garden, unlit. */
function farTower(p,room){
  const T=room.theme,[lx,ly]=room.lighthouse,seed=room.seed;
  // the lighthouse: a plinth, a shaft, a gallery, a lantern room of four posts, a cap. Its fire is drawn live, in
  // front of the dark glass. The stone is kept dark: lit from its own lantern a pale shaft blew out into a pole.
  surface(p,shapeRect(lx-11,ly-8,22,8),stone(seed+80,5,.6),.412,formBevel(shapeRect(lx-11,ly-8,22,8),{width:2}));
  const shaft=shapePoly([lx-7,ly-8,lx+7,ly-8,lx+5,ly-46,lx-5,ly-46]);
  surface(p,shaft,{...stone(seed+81,5,.8),pattern:patternOf('courses',{cell:[7,6],jitter:.3,seed:seed+81,relief:3})},.413,formRound({of:'cylinder',box:[lx-7,ly-46,14,38],bands:4}));
  surface(p,shapeRect(lx-9,ly-49,18,3),stone(seed+82,7,.6),.411);
  for(const dx of [-6,5])surface(p,shapeRect(lx+dx,ly-60,1,11),plain(BRONZE,5),.411,formFlat());
  surface(p,shapeRect(lx-5,ly-60,10,11),plain(HAZE,1),.414,formFlat());
  surface(p,shapePoly([lx-9,ly-60,lx+9,ly-60,lx+3,ly-67,lx-3,ly-67]),plain(BRONZE,4),.41,formFlat());
  brushAt(p,.409);
  if(T==='salt'){p.rect(lx,ly-76,1,9,BRONZE[5]);const s=room.wind>0;for(const [n,w,c] of [[76,6,0xcbc5a7],[75,5,0xcbc5a7],[74,3,0xb7b093],[73,1,0xb7b093]])p.rect(s?lx+1:lx-w,ly-n,w,1,c);}   // a pennant, blown to the lee
  if(T==='snow'){p.rect(lx-9,ly-61,18,1,0xeae3c5);p.rect(lx-6,ly-64,12,1,0xeae3c5);p.rect(lx-3,ly-68,6,1,0xeae3c5);p.rect(lx-2,ly-69,4,1,0xffffff);p.rect(lx-8,ly-60,2,2,0xcfe6e0);p.rect(lx+6,ly-60,2,3,0xcfe6e0);}   // snow on its roof
  if(T==='mint'){p.rect(lx-1,ly-70,2,3,BRONZE[6]);for(let k=0;k<6;k++){const y=ly-12-k*6,x=lx+(k%2?4:-7);p.rect(x,y,4,2,MOSS[7]);p.rect(x+(k%2?3:0),y+1,1,2,MOSS[5]);}}
}
/** What stands on the ground of a far garden: its lighthouse, and by garden the walls that keep the wind off, the
 *  stones that hold warmth, a cap of snow on everything walkable. The play layer: these are where the play is. */
function farDressing(p,room){
  const T=room.theme,seed=room.seed,r=rng(seed*9+5);
  if(room.lighthouse)farTower(p,room);
  // salt: a wall of stone at the windward end of every shelter. Salt has crusted on the face the wind hits (in
  // patches: a column of dots read as a strip of lamps) and drifted into its lee; the ground is pale gravel, not grass.
  if(room.breaks){
    const L=room.wind>0,lay=(b,x,w)=>L?2*b+16-x-w:x;                   // (v4.9) where the wind comes from the left the wall stands at the shelter's left end, and its drifts lie the other way
    for(const [i,[a0,b0]] of room.breaks.entries()){
      const b=L?a0-16:b0,h=62+(i%3)*6,FLOOR=footing(room,b),wall=shapeEdge(shapeRect(b,FLOOR-h,16,h+4),{kind:'chip',amp:4,cell:9,seed:seed+i,sides:'top'});
      surface(p,wall,{...stone(seed+90+i,6,.8),pattern:patternOf('courses',{cell:[10,8],jitter:.35,seed:seed+90+i,relief:2})},.411,formBevel(wall,{width:2}));
      brushAt(p,.4095);
      for(let k=0;k<h/4;k++){const y=FLOOR-h+5+Math.round(r()*(h-9)),w=1+Math.round(r()*2.4);const x=b+16-w+(r()<.3?1:0);p.rect(lay(b,x,w),y,w,1+Math.round(r()*2),r()<.3?0xeae3c5:0xcbc5a7);}
      brushAt(p,.4004);for(const [w,y,h,c] of [[11,1,2,0xcbc5a7],[7,2,1,0xcbc5a7],[4,3,1,0xeae3c5],[2,4,1,0xeae3c5]])p.rect(lay(b,b-w,w),FLOOR-y,w,h,c);
    }
    brushAt(p,.4005);
    for(const g of geometry(room))for(let x=g.x+2;x<g.x+g.w-2;x+=2+Math.round(r()*5)){const w=1+Math.round(r()*2);p.rect(x,g.y-(r()<.25?1:0),w,1,r()<.35?0xeae3c5:r()<.5?0xb7b093:0xcbc5a7);}
  }
  // snow: stones that hold warmth (rounded, grey: as bronze boxes they read as chests; their fissure and glow are
  // drawn live), and a cap of snow on everything walkable with icicles in a few clusters under the ledges (v5.2: a ledge is as many px thick as it was, so they hang from two units higher)
  if(room.stones)for(const [i,[sx,sy]] of room.stones.entries()){
    const st=shapeOp(shapeEllipse(sx,sy,13,7),shapeRect(sx-15,sy,30,9),'sub');
    surface(p,st,plain(STONE,4,{detail:.7,seed:seed+i}),.402,formRound({of:'sphere',box:[sx-13,sy-7,26,14],bands:3}));
  }
  if(T==='snow'){
    const warm=(x,w,y)=>(room.stones||[]).some(([sx,sy])=>sy===y&&x+w>sx-15&&x<sx+15);
    for(const g of geometry(room)){
      brushAt(p,.4005,26);
      for(let x=g.x;x<g.x+g.w;){
        const w=Math.min(g.x+g.w-x,6+2*Math.round(r()*5)),h=r()<.3?4:2,drift=r()<.16?2:0;
        if(!warm(x,w,g.y)){
          p.rect(x,g.y-h+2,w,h,r()<.3?0xaebfba:0xc3cfc6);if(drift&&w>5)p.rect(x+1,g.y-h+2-drift,w-2,drift,0xd9ddcf);
          p.rect(x,g.y+2,w,2,0xa9cfd0);if(r()<.35)p.rect(x+2*Math.floor(r()*w/2),g.y+4,2,2,0xa9cfd0);      // its lip: a cool line, a dip here and there
        }
        x+=w;
      }
      if(g.kind==='ledge'){
        brushAt(p,.4008,40);
        for(let c=0,n=1+Math.round(g.w/60);c<n;c++){
          const x0=g.x+4+Math.round(r()*(g.w-22));
          for(let k=0,m=2+Math.round(r()*2);k<m;k++){const len=2+Math.round(r()*8),x=x0+k*6,y0=g.y+g.h-2;p.rect(x-(len>4?1:0),y0,len>4?4:2,2,0xcfe6e0);p.rect(x,y0+2,2,2*Math.ceil(len/4),0xa9cfd0);if(len>6)p.rect(x,y0+2+2*Math.ceil(len/4),2,2,0x7fb0ba);}
        }
      }
    }
  }
}
function bell(p,cx,top,FL,seed){
  const h=62,timber=(b,along,s)=>plain(WOOD,b,{pattern:patternOf('boards',{cell:8,along,seed:s}),seed:s});
  for(const px of [cx-46,cx+40]){const post=shapeRect(px,top-26,7,FL-top+30);surface(p,post,timber(3,'v',seed),.6,formBevel(post,{width:1}));}
  const beam=shapeRect(cx-52,top-22,104,9);surface(p,beam,timber(4,'u',seed+1),.598,formBevel(beam,{width:2}));
  surface(p,shapePoly([cx-46,top+4,cx-39,top+4,cx-22,top-13,cx-29,top-13]),plain(WOOD,3),.599,formFlat());
  surface(p,shapePoly([cx+47,top+4,cx+40,top+4,cx+23,top-13,cx+30,top-13]),plain(WOOD,3),.599,formFlat());
  const yoke=shapeRect(cx-14,top-13,28,7);surface(p,yoke,plain(BRONZE,2),.594,formBevel(yoke,{width:1}));
  surface(p,shapeOp(shapeEllipse(cx,top-3,5,5),shapeEllipse(cx,top-3,2,2),'sub'),plain(BRONZE,3),.593,formFlat());
  // crown, shoulder, a concave waist, a flared lip
  const half=(t)=>(t<.1?6+t/.1*9:t<.72?15+Math.pow((t-.1)/.62,1.6)*7:22+Math.pow((t-.72)/.28,1.4)*10);
  const crack=shapePoly([cx+6,top+10,cx+9,top+10,cx+5,top+26,cx+10,top+40,cx+4,top+h+1,cx+1,top+h+1,cx+6,top+41,cx+1,top+27]);
  const round=formRound({of:'cylinder',box:[cx-32,top,64,h],bands:5});
  surface(p,shapeOp(shapeProfile(cx,top,h,half,{}),crack,'sub'),plain(BRONZE,4,{pattern:patternOf('streaks',{cell:7,along:'v',seed,amount:.2}),wear:.2,light:{gloss:.5},seed}),.59,round);
  const patina=shapeEdge(shapeProfile(cx,top,Math.round(h*.34),(t)=>half(t*.34),{}),{kind:'step',amp:5,cell:5,seed,sides:'bottom'});
  surface(p,shapeOp(patina,crack,'sub'),plain(VERDIGRIS,2),.589,round);                       // verdigris on the shoulder
  surface(p,shapeOp(shapeRect(cx-30,top+h-9,60,2),crack,'sub'),plain(BRONZE,2),.588,formFlat());
  surface(p,crack,plain(BRONZE,0),.596,formFlat());                                           // the hollow, through the crack
  surface(p,shapeRect(cx-1,top+h-4,3,9),plain(BRONZE,2),.597,formFlat());
  surface(p,shapeEllipse(cx,top+h+8,4,5),plain(BRONZE,3,{light:{gloss:.4}}),.597,formRound({of:'sphere',box:[cx-4,top+h+3,8,10]}));
  for(let i=0;i<6;i++)surface(p,shapeRect(cx+34,top-12+i*5,2,3),plain(HAZE,i%2?5:3),.6,formFlat());   // a broken chain
  for(const by of [top+22,top+42]){const hw=Math.round(half((by-top)/h))-1;surface(p,shapeOp(shapeRect(cx-hw,by,hw*2,2),crack,'sub'),plain(BRONZE,6,{light:{gloss:.5}}),.5885,formFlat());surface(p,shapeOp(shapeRect(cx-hw,by+2,hw*2,1),crack,'sub'),plain(BRONZE,2),.5885,formFlat());}
  brushAt(p,.5935);for(let i=0;i<6;i++)p.rect(cx-12+i*5,top-11+(i%2)*3,2,2,HAZE[6]);
  for(const sx of [cx-44,cx-2,cx+38])surface(p,shapeRect(sx,top-23,5,11),plain(HAZE,3),.5975,formFlat());
  surface(p,shapeRect(cx,top+h+13,2,30),plain(WOOD,6),.5975,formFlat());brushAt(p,.597);for(let k=0;k<4;k++)p.rect(cx,top+h+17+k*7,2,2,WOOD[3]);
}
function greenhouse(p,seed){
  const r=rng(seed),bay=96,sill=112,iron=plain(HAZE,1);
  for(let x=-40,i=0;x<p.w;x+=bay,i++){
    const apex=18+(i%2)*10,arc=shapeOp(shapeRect(x,apex+bay/2,bay,sill-apex-bay/2),shapeEllipse(x+bay/2,apex+bay/2,bay/2,bay/2),'or');
    let glass=arc;
    if(r()<.6){const gx=x+18+Math.round(r()*40),gy=apex+22+Math.round(r()*28);glass=shapeOp(arc,shapePoly([gx,gy,gx+22,gy+6,gx+16,gy+30,gx-6,gy+24,gx-10,gy+8]),'sub');}
    surface(p,glass,plain(HAZE,5,{light:{gloss:.5}}),.66,formFlat());                          // frosted panes, some fallen
    surface(p,shapeCurve([[x,sill],[x+2,apex+bay/2],[x+bay/2,apex],[x+bay-2,apex+bay/2],[x+bay,sill]],{width:3,closed:false,tension:.5}),iron,.652,formFlat());
    for(let m=1;m<4;m++){const dy=Math.abs(m-2)*18;surface(p,shapeRect(x+m*24,apex+dy+4,2,sill-apex-dy-4),iron,.653,formFlat());}
    surface(p,shapeRect(x+6,apex+bay/2+10,bay-12,2),iron,.653,formFlat());
  }
  const sillBar=shapeRect(0,sill,p.w,5);surface(p,sillBar,plain(HAZE,2),.648,formBevel(sillBar,{width:1}));
  for(let i=0;i<4;i++){                                                                       // hanging planters
    const hx=70+i*150+Math.round(r()*40),len=22+Math.round(r()*26),py=sill+5+len,pot=shapePoly([hx-6,py,hx+7,py,hx+4,py+7,hx-3,py+7]);
    surface(p,shapeRect(hx,sill+5,1,len),iron,.646,formFlat());
    surface(p,pot,plain(RUST,2),.644,formBevel(pot,{width:1}));
    foliage(p,hx,py-6,22,12,.642,seed+i*3,6);
    root(p,[[hx-4,py+2],[hx-7,py+12],[hx-5,py+20]],2,.643,seed+i,MOSS,4);
  }
}
function sluiceWheel(p,cx,cy,seed){
  const R=68,metal=plain(VERDIGRIS,1,{wear:.3,seed});
  const rim=shapeOp(shapeEllipse(cx,cy,R,R),shapeEllipse(cx,cy,R-9,R-9),'sub');
  surface(p,rim,metal,.61,formBevel(rim,{width:3,profile:'round'}));
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+.2,c=Math.cos(a),s=Math.sin(a),nx=-s*2.5,ny=c*2.5;
    const spoke=shapePoly([cx+c*9+nx,cy+s*9+ny,cx+c*(R-8)+nx,cy+s*(R-8)+ny,cx+c*(R-8)-nx,cy+s*(R-8)-ny,cx+c*9-nx,cy+s*9-ny]);
    surface(p,spoke,metal,.612,formBevel(spoke,{width:1}));
  }
  for(let i=0;i<16;i++){const a=i*Math.PI/8+.2;surface(p,shapeRect(Math.round(cx+Math.cos(a)*(R+2))-3,Math.round(cy+Math.sin(a)*(R+2))-3,6,6),metal,.611,formFlat());}
  surface(p,shapeEllipse(cx,cy,11,11),plain(BRONZE,2,{light:{gloss:.4}}),.606,formRound({of:'sphere',box:[cx-11,cy-11,22,22]}));
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.2+Math.PI/8,px=Math.round(cx+Math.cos(a)*(R+4)),py=Math.round(cy+Math.sin(a)*(R+4)),pad=shapeRect(px-4,py-3,8,5);surface(p,pad,plain(WOOD,4,{pattern:patternOf('boards',{cell:3,along:'u',seed:i})}),.6095,formBevel(pad,{width:1}));}
  brushAt(p,.605);for(let i=0;i<6;i++){const a=i*Math.PI/3;p.rect(Math.round(cx+Math.cos(a)*7)-1,Math.round(cy+Math.sin(a)*7)-1,2,2,BRONZE[7]);}
}
// ---- the beacon: baked stone and bronze. Only its light and the two seals are drawn per frame (drawBeacon).
function beaconBase(p,x,y,seed){
  const z=.455,step=(dx,dy,w,h,b)=>{const s=shapeRect(x+dx,y+dy,w,h);surface(p,s,{...stone(seed+dy,b),pattern:patternOf('courses',{cell:[14,5],jitter:.3,seed:seed+dy,relief:1})},z,formBevel(s,{width:1}));};
  step(-38,-5,76,5,8);step(-30,-10,60,5,9);step(-22,-14,44,4,8);
  mossCap(p,x-38,y-5,22,seed+1,.452);mossCap(p,x+18,y-5,20,seed+2,.452);
  const shaft=shapeRect(x-7,y-44,14,30);
  surface(p,shaft,stone(seed+3,6),z,formRound({of:'cylinder',box:[x-7,y-44,14,30],bands:4}));   // (v4.4: two tones down, for he folds in front of it: the design bot)
  brushAt(p,.453);p.rect(x-3,y-42,2,26,STONE[5]);p.rect(x+2,y-42,2,26,STONE[5]);                 // flutes
  for(const by of [y-18,y-44]){const band=shapeRect(x-9,by,18,3);surface(p,band,plain(BRONZE,5,{light:{gloss:.5}}),.452,formBevel(band,{width:1}));}
  // the lantern head: a bronze cage on a ring, a cap and a finial; the core between the posts is the light
  const ring=shapeRect(x-11,y-47,22,3);surface(p,ring,plain(BRONZE,4,{light:{gloss:.5}}),.451,formBevel(ring,{width:1}));
  brushAt(p,.4505);for(const px of [x-10,x-5,x+3,x+8])p.rect(px,y-60,2,13,BRONZE[3]);
  const cap=shapePoly([x-13,y-60,x-7,y-67,x+7,y-67,x+13,y-60]);surface(p,cap,plain(BRONZE,4,{light:{gloss:.5}}),.451,formBevel(cap,{width:2}));
  surface(p,shapeRect(x-2,y-71,4,4),plain(BRONZE,6,{light:{gloss:.6}}),.451,formRound({of:'sphere',box:[x-2,y-71,4,4]}));
  // socket arms: a bracket out of the shaft to a diamond frame on each side
  for(const d of [-1,1]){
    const arm=shapeCurve([[x+d*7,y-30],[x+d*17,y-31],[x+d*26,y-38]],{width:3,closed:false,tension:.5});surface(p,arm,plain(BRONZE,3),.4525,formBevel(arm,{width:1}));
    const cx=x+d*27,frame=shapeOp(shapePoly([cx,y-52,cx+8,y-42,cx,y-32,cx-8,y-42]),shapePoly([cx,y-48,cx+5,y-42,cx,y-36,cx-5,y-42]),'sub');
    surface(p,frame,plain(BRONZE,5,{light:{gloss:.5}}),.451,formBevel(frame,{width:1}));
    surface(p,shapePoly([cx,y-48,cx+5,y-42,cx,y-36,cx-5,y-42]),plain(HAZE,1),.4535,formFlat());      // the empty socket
  }
  stampMap(p,prop('IVY_A'),RAMPS,x-36,y-2,{z:.4495});stampMap(p,prop('IVY_B',1),RAMPS,x+25,y+1,{z:.4495,flip:true});
}
// ---- the broken span over the gap, on the play plane so that its break stays over the pit
// ---- the edges of a room (v3.6, docs/decisions/0024): a hole that is a way, a hole full of thorns, a side that is
// open and a side that is not. They must be told apart at a glance, in a window that shows only 22 px under the floor.
/** A hole that leads nowhere: briars from wall to wall, their tips over the floor's line. Salt and ice in the far courts. */
function thorns(p,pit,T,seed,low=0){                                     // (low: how far under the floor's line they begin, v4.6: a channel has room for its water)
  const FL=FLOOR+low;
  const r=rng(seed),x0=pit.x,x1=pit.x+pit.w,K=[BRIAR[1],BRIAR[2],BRIAR[4],BRIAR[6],78];   // (the tips keep a glow of their own: a dark room still shows where they are)
  surface(p,shapeRect(x0,FL+2,pit.w,ROOM_HEIGHT-FL-2),plain(HAZE,0),.489,formFlat());
  // the hole is choked: packed earth and stones right under the briars, so that nothing below them can be taken for a way
  const bed=shapeEdge(shapeRect(x0,FL+12,pit.w,ROOM_HEIGHT-FL),{kind:'chip',amp:3,cell:9,seed:seed+5,sides:'top'});
  surface(p,bed,{ramp:STONE,body:6,pattern:patternOf('cells',{cell:[13,9],cracks:.5,seed:seed+9}),vary:.7,occ:0,seed},.4872,formRelief({shape:bed,round:3,seed:seed+9,depth:2}));
  if(T==='salt'||T==='snow'){                                          // crystals: broad, two-faced, crowded; never a blade of grass
    const C=T==='salt'?[0x2c393c,0x4a5a5d,0x738482,0xa3b2ad,0xe4eee9]:[0x1e3c4c,0x3f6f86,0x5b8ea0,0x8ec6d6,0xe4f8ff];
    for(let row=0;row<2;row++)for(let cx=x0+(row?5:1);cx<x1;cx+=8+Math.floor(r()*4)){
      const tip=FL+THORN_TOP+(row?5:0)+Math.floor(r()*6),half=5+Math.floor(r()*2),lean=(r()-.5)*.35,z=.484-row*.005;
      for(let y=tip;y<FL+15+((cx*5)%4);y+=2){                           // (v5.0: in steps of two px, as stone is cut)
        const d=y-tip,h=Math.min(half,1+d*.36),m=cx+Math.round(lean*Math.min(d,16)),a=Math.max(x0,Math.round(m-h)),b=Math.min(x1,Math.round(m+h)),deep=d>11;
        if(b<=a)continue;
        brushAt(p,z,d<2?50:d<6?20:4);p.rect(a,y,b-a,2,d<2?C[4]:d<4?C[3]:deep?C[0]:C[1]);
        if(d>=4&&m>a){brushAt(p,z-.0005,d<9?18:4);p.rect(a,y,Math.max(2,Math.min(m,b)-a),2,deep?C[1]:C[2]);}
      }
    }
    return;
  }
  for(let k=0,n=Math.round(pit.w/13);k<n;k++){const x=x0+4+Math.floor(r()*(pit.w-10)),y=FL+17+Math.floor(r()*22);root(p,[[x,FL+8],[x+(r()-.5)*8,(FL+8+y)/2],[x+(r()-.5)*14,y]],[2,1],.4868,seed+k*3,BRIAR,2);}
  for(let row=0;row<3;row++){
    const z=.486-row*.004,step=row===2?7:6,lift=[0,3,7][row];
    for(let cx=x0+2+(row*3)%5;cx<x1-1;cx+=step-1+Math.floor(r()*3)){
      const tip=FL+THORN_TOP+lift+Math.floor(r()*r()*9),lean=Math.round((r()-.5)*5),half=row===2?4:3;
      for(let y=tip;y<FL+13+((cx*5)%4);y+=2){                           // (v5.0: no thinner than two px, in steps of two)
        const d=y-tip,w=Math.min(half*2,2+2*Math.floor(d*.2)),cy=cx+Math.round(lean*Math.max(0,1-d/14)),a=Math.max(x0,cy-(w>>1)),b=Math.min(x1,cy-(w>>1)+w);
        if(b<=a)continue;
        brushAt(p,z,d<3?K[4]:d<9?14:0);p.rect(a,y,b-a,2,d<2?K[3]:d<6?K[2]:d<13+((cx*7)%5)?K[row===0?0:1]:d<20?K[0]:HAZE[0]);
        if(d>=6&&d<14&&w>2){brushAt(p,z-.0005,d<9?14:0);p.rect(a,y,2,2,row===0?K[1]:K[2]);}
      }
    }
  }
  for(let k=0,n=Math.max(1,Math.round(pit.w/54));k<n;k++){                     // canes arched over them, barbed
    const a=x0+k*pit.w/n+3,w=pit.w/n-6,top=FL-3-Math.floor(r()*4);
    for(let i=0;i<w;i+=2){
      const u=i/w,y=Math.round(FL+15-(FL+15-top)*Math.sin(u*Math.PI));
      brushAt(p,.4745,16);p.rect(Math.round(a+i),y,2,2,BRIAR[3]);p.rect(Math.round(a+i),y+2,2,2,BRIAR[1]);
      if(i%8===4){brushAt(p,.474,46);p.rect(Math.round(a+i),y-2,2,2,BRIAR[6]);}
    }
  }
  brushAt(p,.4055,12);                                                 // the lips are broken stone, stained
  for(const [x,d] of [[x0,-1],[x1,1]])for(let k=0;k<4;k++)p.rect(d<0?x-2-k*4:x+k*4,FL,2,2+((k*5+seed)%3),BRIAR[k<2?3:2]);
}
/** A hole that is a way down: dressed lips, roots that hang into it, nothing in its middle. Its light is drawn live. */
function shaftDown(p,pit,seed){
  const r=rng(seed),x0=pit.x,x1=pit.x+pit.w;
  surface(p,shapeRect(x0,FLOOR,pit.w,ROOM_HEIGHT-FLOOR),plain(HAZE,1),.505,formFlat());   // (behind the light that rises through it: no dark bar across its mouth)
  for(const [x,d] of [[x0,-1],[x1,1]]){
    const lip=shapeRect(d<0?x-9:x,FLOOR-2,9,6);surface(p,lip,plain(STONE,11),.4052,formBevel(lip,{width:2}));
    brushAt(p,.405,35);p.rect(d<0?x-9:x,FLOOR-2,9,1,STONE[13]);p.rect(d<0?x-1:x,FLOOR-2,1,6,STONE[12]);
    for(let k=0;k<2;k++){const rx=x-d*(4+k*7),len=20+Math.floor(r()*16);root(p,[[x+d*4,FLOOR+3],[rx,FLOOR+5],[rx-d*(1+k*2),FLOOR+5+len]],[3,1],.404,seed+k*7+d,WOOD,5);}
  }
}
/** The side of a room that leads nowhere: a fallen wall, darker than anything one can walk to, and its rubble. */
function fallenWall(p,x,dir,seed){
  const r=rng(seed),wall=shapeEdge(shapeRect(dir>0?x-6:x-WALL,-4,WALL+6,ROOM_HEIGHT+8),{kind:'chip',amp:4,cell:12,seed,sides:dir>0?'right':'left'});
  surface(p,wall,{...stone(seed,3,.9),pattern:patternOf('courses',{cell:[13,10],jitter:.4,seed,relief:3}),occ:0},.3995,formBevel(wall,{width:3}));
  brushAt(p,.3988);p.rect(dir>0?x+WALL-1:x-WALL,0,1,FLOOR,STONE[6]);
  for(let k=0;k<7;k++){
    const w=12+Math.floor(r()*9),h=6+Math.floor(r()*4),bx=dir>0?x+WALL-9+k*2:x-WALL+9-k*2-w,by=FLOOR-4-(6-k)*6,b=shapeEdge(shapeRect(bx,by-h+4,w,h+(6-k)*6),{kind:'chip',amp:2,cell:5,seed:seed+k,sides:'top'});
    surface(p,b,stone(seed+k,5,.7),.401+k*.0004,formBevel(b,{width:2}));
  }
  mossCap(p,dir>0?x+WALL-8:x-WALL-6,FLOOR-43,14,seed+3,.4);
  crack(p,dir>0?x+6:x-8,60+Math.floor(r()*40),34,seed,.399);crack(p,dir>0?x+9:x-11,170+Math.floor(r()*20),26,seed+1,.399);
}
/** The roots that frame a shaft in the ceiling. */
function shaftUp(p,d,seed){
  const [a,b]=d.at,r=rng(seed);
  for(const [x,s] of [[a-6,1],[b+6,-1]]){
    root(p,[[x-s*10,-8],[x,d.top*.35],[x-s*5,d.top*.75],[x+s*3,d.top+22]],[8,2],.47,seed+x,WOOD,5);
    root(p,[[x+s*6,-8],[x+s*9,d.top*.3],[x+s*4,d.top*.62]],[4,1],.468,seed+x+3,WOOD,6);
    foliage(p,x,Math.max(12,d.top*.4),18,9,.466,seed+x+5,6,.6);
  }
}
/** What stands in the three ways under the garden (v3.6, the art bot): fat roots and broken jars; low arches and a
 *  gauge of the old water; the shards of the bell that fell through, and its chain. All of it darker than the rooms. */
// ---- the high rooms (v4.0; the art bot's ramps, the world bot's place: no open sky, but the closed space between the
// greenhouse's broken roof and the great outer pane, frosted, with a little of a cold morning behind it)
const SKYTONE={canopy:[3,5,2],glassroof:[2,4,3],mistspan:[3,5,4],windnest:[4,5,3],seedloft:[1,2,2],pipeway:[1,3,2],stair:[2,3,2],pane:[3,4,3]};
export function highFar(p,room){
  const T=room.theme,seed=room.seed,r=rng(seed*7+1),[base,lit,rib]=SKYTONE[T],all=shapeRect(0,0,p.w,p.h);
  surface(p,all,plain(HAZE,base,{detail:.3,vary:.5,seed,pattern:patternOf('streaks',{cell:15,along:'v',amount:.4,seed:seed+4})}),.955,formFlat());
  // the outer pane: tall lights between bronze bars that lean together, most of them blind with frost
  const bay=74;
  for(let x=-30,i=0;x<p.w+bay;x+=bay,i++){
    const h=150+((i*37)%50),pane=shapePoly([x+4,h,x+16,-4,x+bay-8,-4,x+bay-4,h+((i%2)*18)]);
    surface(p,pane,plain(HAZE,Math.min(9,lit+(i%3===0?1:0)),{detail:.5,vary:.7,seed:seed+i,pattern:patternOf('cells',{cell:[17,23],cracks:.35,seed:seed+i})}),.95,formFlat());
    brushAt(p,.946);for(let k=0;k<9;k++){const fx=x+12+Math.floor(r()*(bay-24)),fy=6+Math.floor(r()*(h-26));p.rect(fx,fy,1+Math.floor(r()*3),1,FROST[3+k%3]);if(k%3===0){p.rect(fx-1,fy+1,3,1,FROST[3]);p.rect(fx,fy-1,1,3,FROST[4]);}}
    surface(p,shapeCurve([[x,p.h],[x+2,170],[x+12,-6]],{width:5,closed:false,tension:.5}),plain(HAZE,Math.max(0,rib-2)),.944,formFlat());
    surface(p,shapeRect(x,66+(i%2)*10,bay,3),plain(HAZE,Math.max(0,rib-2)),.945,formFlat());
  }
  // (the loft: seeds hung up on threads, some of them still awake; not stars, the sky is shut)
  if(T==='seedloft')for(let k=0;k<22;k++){const x=14+Math.floor(r()*(p.w-28)),y=24+Math.floor(r()*150);brushAt(p,.9445);p.rect(x,Math.max(0,y-10-Math.floor(r()*14)),1,10,HAZE[3]);brushAt(p,.944,150);p.rect(x,y,k%3?1:2,k%3?1:2,k%2?GOLD[6]:IVORY[4]);}
  // breath and dew that gathered under it lie in long banks
  for(let j=0;j<3;j++){
    let bank=null;const y0=176+j*38;
    for(let x=-20;x<p.w+30;x+=26+Math.floor(r()*22)){const e=shapeEllipse(x,y0+Math.floor(r()*12),30+Math.floor(r()*20),9+Math.floor(r()*9));bank=bank?shapeOp(bank,e,'or'):e;}
    bank=shapeOp(bank,shapeRect(-10,y0+4,p.w+20,p.h),'or');surface(p,bank,plain(HAZE,Math.max(1,(T==='seedloft'?1:3)+j-(j===2?2:0)),{detail:.3,vary:.4,seed:seed+j}),.935-j*.004,formBevel(bank,{width:3,profile:'round'}));
  }
}
export function highRuin(p,room){
  if(room.crown){crownRuin(p,room);return;}
  const T=room.theme,seed=room.seed,r=rng(seed*5+3);
  if(T==='mistspan'){                                                 // the bridge that was: high piers and what is left of their arches
    for(let x=-40,i=0;x<p.w+120;x+=164,i++){
      const pier=shapeEdge(shapeRect(x,92+(i%3)*22,30,ROOM_HEIGHT),{kind:'chip',amp:7,cell:9,seed:seed+i,sides:'top'});
      surface(p,pier,{...stone(seed+i,5,.6),pattern:patternOf('courses',{cell:[15,10],jitter:.3,seed:seed+i,relief:2}),vary:.8},.806,formBevel(pier,{width:3}));
      if(i%2===0){const a=shapeOp(shapeEdge(shapeRect(x+24,124,118,52),{kind:'chip',amp:8,cell:11,seed:seed+i+9,sides:'bottom'}),shapeEllipse(x+94,190,58,54),'sub');surface(p,a,{...stone(seed+i+4,5,.6),vary:.8},.808,formBevel(a,{width:2}));foliage(p,x+52,124,46,14,.8,seed+i,4,.5);}
    }
    vines(p,rng(seed*3+8),.794,seed,null,{step:150,reach:34,leaf:[5,3],body:3});
    for(let j=0;j<2;j++){let bank=null;for(let x=-20;x<p.w+30;x+=34+Math.floor(r()*30)){const e=shapeEllipse(x,236+j*22+Math.floor(r()*8),36+Math.floor(r()*26),10+Math.floor(r()*8));bank=bank?shapeOp(bank,e,'or'):e;}surface(p,bank,plain(HAZE,5-j*2,{detail:.3,vary:.4,seed:seed+j}),.79-j*.003,formBevel(bank,{width:3,profile:'round'}));}
    return;
  }
  // iron arches of the inner roof, some of their lights still in them
  const iron=plain(HAZE,T==='seedloft'?0:1),bay=T==='seedloft'?92:138;
  for(let x=-30,i=0;x<p.w+bay;x+=bay,i++){
    const apex=20+(i%3)*12,foot=T==='seedloft'?ROOM_HEIGHT:210+(i%2)*36;
    const arc=[[x,foot],[x+3,apex+bay*.45],[x+bay/2,apex],[x+bay-3,apex+bay*.45],[x+bay,foot-26*(i%2)]];
    if(i%3!==1){const gx=x+18+Math.floor(r()*18),gy=apex+34,w=26+Math.floor(r()*20),sh=shapePoly([gx,gy,gx+w,gy-10,gx+w-4,gy+36,gx+w*.5,gy+26,gx+4,gy+48]);surface(p,sh,plain(FROST,T==='seedloft'?1:2,{light:{gloss:.5},detail:.5,vary:.4,seed:seed+i}),.803,formFlat());brushAt(p,.8025);for(let k=0;k<4;k++)p.rect(gx+6+k*5,gy+2+k*5,1,9,FROST[4]);}
    surface(p,shapeCurve(arc,{width:4,closed:false,tension:.5}),iron,.8,formFlat());
    surface(p,shapeRect(x+8,apex+bay*.42,bay-16,2),iron,.801,formFlat());
    if(i%2===0)foliage(p,x+bay/2,apex+4,44,16,.795,seed+i,4,.5);
  }
  vines(p,rng(seed*3+8),.794,seed,null,{step:130,reach:32,leaf:[5,3],body:2});
}
function highWall(p,room,FL){
  if(room.crown){crownWall(p,room,FL);return;}
  const T=room.theme,seed=room.seed,r=rng(seed+10);
  if(T==='glassroof'){                                                // the greenhouse's own ridge: ribs that rose here once, and panes fallen on edge
    for(const [x,h] of [[34,150],[214,176],[360,118],[588,190],[742,140],[900,168]]){surface(p,shapeCurve([[x,FL+18],[x+4,FL-h*.5],[x+34,FL-h]],{width:[7,3][0],closed:false,tension:.5}),plain(VERDIGRIS,2,{wear:.3,seed:seed+x}),.65,formFlat());foliage(p,x+6,FL-4,40,20,.636,seed+x,4);}
    for(const [x,y,s] of [[88,226,1],[286,214,-1],[540,222,1],[690,210,-1],[846,226,1]]){const g=shapePoly([x,FL+10,x+s*8,y-20,x+s*30,y-6,x+s*24,FL+10]);surface(p,g,plain(FROST,3,{light:{gloss:.6},vary:.4,seed:seed+x}),.642,formFlat());brushAt(p,.6415);for(let k=0;k<4;k++)p.rect(x+s*(9+k*4),y-8+k*7,1,8,FROST[5]);}
    vines(p,r,.645,seed+50,null,{step:110,reach:44,leaf:[6,3],body:4});
  }
  if(T==='mistspan'){
    for(let i=0,x=-20;x<p.w;x+=212,i++){const top=i===5?238:150+(i%3)*20;   // (the sixth stands by the step over the thorns, and was taken for one: the design bot)
      surface(p,shapeEdge(shapeRect(x,top,34,ROOM_HEIGHT-top),{kind:'chip',amp:6,cell:9,seed:seed+i,sides:'top'}),{...stone(seed+i,6,.7),pattern:patternOf('courses',{cell:[17,11],jitter:.3,seed:seed+i,relief:3})},.65,formRound({of:'cylinder',box:[x,top,34,ROOM_HEIGHT-top],bands:4}));if(i%2)foliage(p,x+17,top+4,42,18,.64,seed+i,5);
      if(x+246<p.w){                                                 // the glazed gallery that ran from pier to pier: its iron, and a pane or two (v5.6)
        const iron=plain(VERDIGRIS,2,{wear:.3,seed:seed+x}),a=x+34,b=x+212;
        surface(p,shapeCurve([[a,196],[a+8,120],[a+89,64],[b-8,120],[b,196]],{width:4,closed:false,tension:.5}),iron,.654,formFlat());surface(p,shapeRect(a,118,b-a,2),iron,.655,formFlat());
        for(const q of [a+44,a+88,a+132])surface(p,shapeRect(q,q===a+88?66:80,2,q===a+88?52:38),iron,.655,formFlat());
        const g=shapePoly(i%2?[a+48,84,a+86,70,a+86,116,a+62,116]:[a+92,70,a+130,84,a+116,116,a+92,104]);surface(p,g,plain(FROST,2,{light:{gloss:.5},vary:.4,seed:seed+x}),.656,formFlat());
      }
      if(i%2)for(let c=0;c<4;c++)stampMap(p,PROPS.CHAIN,RAMPS,x+90,16+(c+1)*16,{z:.646});}
    vines(p,r,.645,seed+50,null,{step:140,reach:40,leaf:[6,3],body:4});
  }
  if(T==='windnest'){                                                 // a nest as wide as the picture: boughs bent round and woven, with bronze of an old weather arch in them
    for(let j=0;j<7;j++){const y=262-j*11,w=250+j*26;root(p,[[560-w,y-46-j*7],[560-w*.55,y+4],[560,y+16],[560+w*.55,y+2],[560+w,y-50-j*6]],[j%2?6:9,j%2?6:9],.64-j*.001,seed+j,j%3===1?BRONZE:WOOD,3+j%2);}
    for(let k=0;k<16;k++){const x=316+k*32,s=k%2?1:-1;root(p,[[x,276],[x+s*12,238],[x+s*28,206+(k%4)*7]],[4,1],.632,seed+k,WOOD,4);}
    const arch0=shapeOp(shapeEllipse(560,150,214,140),shapeEllipse(560,154,206,133),'sub'),half=shapeOp(arch0,shapeRect(340,0,440,168),'and');surface(p,half,plain(BRONZE,3,{light:{gloss:.35},detail:.6,vary:.5,seed}),.655,formFlat());
    for(const x of [60,190,900,1010,1090]){root(p,[[x-8,-12],[x+16,70],[x-10,150],[x+8,FL+16]],[10,6],.648,seed+x,WOOD,3);foliage(p,x+8,40,50,24,.634,seed+x,4);}
  }
  if(T==='seedloft'){                                                 // drying racks under the ridge, bunches and jars of seed
    for(let x=-10,i=0;x<p.w;x+=120,i++){
      surface(p,shapeRect(x,30,9,ROOM_HEIGHT),plain(WOOD,2,{vary:.5,seed:seed+i}),.65,formFlat());
      for(const y of [86,150]){surface(p,shapeRect(x-4,y+(i%2)*10,128,4),plain(WOOD,1,{vary:.5,seed:seed+i+y}),.648,formFlat());
        for(let k=0;k<4;k++){const hx=x+20+k*27,hy=y+(i%2)*10;
          if((k+i)%3){root(p,[[hx,hy+4],[hx+1,hy+12],[hx-1,hy+20]],[5,3],.644,seed+hx,k%2?MOSS:WOOD,4);brushAt(p,.643);p.rect(hx-2,hy+17,1,1,GOLD[6]);p.rect(hx+1,hy+20,1,1,GOLD[5]);}
          else{const jar=shapeOp(shapeEllipse(hx,hy-7,7,7),shapeRect(hx-3,hy-16,6,6),'or');surface(p,jar,plain(FROST,2,{light:{gloss:.6}}),.643,formRound({of:'dome',box:[hx-7,hy-16,14,16],bands:3}));brushAt(p,.6425);p.rect(hx-1,hy-6,2,2,GOLD[6]);}}}
    }
    vines(p,r,.64,seed+50,null,{step:150,reach:30,leaf:[5,3],body:3});
  }
}
function underDressing(p,room,FL){
  const T=room.theme,seed=room.seed,r=rng(seed*3+1),clear=clearOf(room),shut=(a,b)=>clear&&b>clear[0]&&a<clear[1];      // (v5.11: nothing before the one great thing of the room)
  if(T==='cellar')for(const [x,w] of [[150,17],[372,13],[560,16],[730,14]]){
    if(shut(x-40,x+44))continue;
    root(p,[[x-8,-12],[x+6,70],[x-9,150],[x+3,215],[x-6,FL+16]],[w,w-3],.6,seed+x,WOOD,3);
    root(p,[[x+3,150],[x+26,205],[x+44,FL+14]],[6,2],.598,seed+x+1,WOOD,4);root(p,[[x-4,160],[x-28,214],[x-40,FL+14]],[5,2],.598,seed+x+2,WOOD,3);
  }
  if(T==='culvert'){
    const mid=(clear[0]+clear[1])/2,wide=clear[1]-clear[0],great=shapeOp(shapeEllipse(mid,128,wide/2,92),shapeRect(clear[0],128,wide,ROOM_HEIGHT),'or');
    loose(-60,p.w,172,seed,(x,i,gap)=>{
      const w=gap-44,bay=shapeOp(shapeRect(x,64,gap,ROOM_HEIGHT-64),shapeOp(shapeRect(x+22,150,w,200),shapeEllipse(x+22+w/2,150,w/2,62),'or'),'sub'),a=shapeOp(bay,great,'sub');
      surface(p,a,{...stone(seed+x,5,.6),vary:.8},.62,formBevel(a,{width:3}));
      surface(p,shapeRect(x+22,FL-24,w,2),plain(WATER,3),.615,formFlat());                                // the line the water left
      if(!shut(x,x+12))for(let k=0;k<6;k++){brushAt(p,.614);p.rect(x+6,FL-20-k*14,k%2?4:8,1,STONE[9]);}
    },.2);
    const rim=shapeOp(shapeOp(shapeEllipse(mid,128,wide/2+12,104),shapeRect(clear[0]-14,20,wide+28,108),'and'),great,'sub');surface(p,rim,stone(seed+7,6,.7),.6195,formBevel(rim,{width:4,profile:'round'}));
    vines(p,r,.61,seed+3,null,{step:110,reach:30,leaf:[5,3],body:3});
  }
  if(T==='bellpit'){                                                  // under the bell: its rim stands sunk in the wall, green with age
    for(const [cx,ry,rr] of [[330,250,58],[690,262,44]]){
      const rim=shapeOp(shapeEllipse(cx,ry,rr,rr*.86),shapeEllipse(cx,ry+9,rr-9,rr*.86-9),'sub');surface(p,rim,plain(VERDIGRIS,2,{light:{gloss:.35},detail:.7,vary:.5,seed}),.6,formBevel(rim,{width:3,profile:'round'}));
      for(let k=0;k<5;k++){const a=Math.PI*(1.15+k*.17),vx=cx+Math.cos(a)*(rr-4),vy=ry+Math.sin(a)*(rr*.86-4);brushAt(p,.598);p.rect(Math.round(vx),Math.round(vy),2,8+Math.floor(r()*14),BRONZE[3]);p.rect(Math.round(vx)+2,Math.round(vy)+2,1,6,BRONZE[2]);}
    }
    for(const x of [120,470,600]){root(p,[[x-10,-10],[x+16,80],[x-12,160],[x+10,FL+16]],[9,5],.606,seed+x,WOOD,3);root(p,[[x+14,82],[x+44,130],[x+38,204]],[5,2],.604,seed+x+1,BRONZE,2);}
  }
  if(T==='deepdrain'){                                                 // a square drain cut by hand: ribs, a dry gutter, chain
    loose(-20,p.w,156,seed,(x,i,gap)=>{
      if(shut(x,x+22))return;const open=shut(x+22,x+gap);
      surface(p,shapeRect(x,40,22,ROOM_HEIGHT),{...stone(seed+x,5,.6),pattern:patternOf('courses',{cell:[15,11],jitter:.3,seed:seed+x,relief:3})},.62,formRound({of:'cylinder',box:[x,40,22,ROOM_HEIGHT],bands:4}));
      const lintel=shapeEdge(shapeRect(x-8,58,gap+16,15),{kind:'chip',amp:4,cell:10,seed:seed+x,sides:'bottom'});surface(p,lintel,stone(seed+x+3,6,.6),.617,formBevel(lintel,{width:3}));
      if(i%2&&!open)for(let c=0;c<5;c++)stampMap(p,PROPS.CHAIN,RAMPS,x+86,72+(c+1)*16,{z:.616});
      surface(p,shapeRect(x+22,FL-9,gap-22,4),plain(WATER,2),.615,formFlat());
      for(let k=0;k<5;k++){brushAt(p,.6145);p.rect(x+26+k*24+Math.floor(r()*8),FL-8+k%2,9+Math.floor(r()*9),1,WATER[k%2?5:4]);}   // what water is left, shining
      {const fx=x+44+Math.floor(r()*70);brushAt(p,.6142);p.rect(fx,73,2,FL-83,WATER[3]);for(let y=73+Math.floor(r()*8);y<FL-20;y+=9+Math.floor(r()*16))p.rect(fx+(r()<.4?1:0),y,1,5+Math.floor(r()*9),WATER[5]);p.rect(fx-5,FL-10,12,1,WATER[7]);}   // one thread still falls in each bay
      for(let k=0;k<4;k++){brushAt(p,.614);p.rect(x+40+k*24+Math.floor(r()*10),74,1,18+Math.floor(r()*40),WATER[3]);}
    },.2);
  }
  if(T==='echoheart'){                                                 // the bed of the last bell: half of it hangs in the roots, ring in ring
    const cx=518;                                                      // (v3.8: this wall lies behind the play; from the bell's ground its rings stand round the bell)
    for(const [rr,b] of [[118,2],[88,3],[58,2]]){const ring=shapeOp(shapeEllipse(cx,150,rr,rr*.92),shapeEllipse(cx,150,rr-5,rr*.92-5),'sub');surface(p,ring,plain(b===3?VERDIGRIS:BRONZE,b,{light:{gloss:.3},detail:.6,vary:.6,seed:seed+rr}),.606+rr*.00004,formBevel(ring,{width:2}));}
    for(const [x,s] of [[cx-150,1],[cx+150,-1],[cx-60,1],[cx+64,-1]])root(p,[[x,-10],[x+s*24,50],[x+s*50,96],[x+s*30,180],[x+s*8,FL+16]],[10,4],.603,seed+x,WOOD,3);
  }
  if(T==='seedroot'){                                                  // jars set into the earth, a seed asleep in each
    for(let i=0;i<9;i++){
      const x=30+i*88+Math.floor(r()*48),y=92+((i*53)%112)+Math.floor(r()*14);if(shut(x-15,x+15))continue;
      const jar=shapeOp(shapeEllipse(x,y,15,18),shapeRect(x-7,y-24,14,9),'or');
      surface(p,jar,{...stone(seed+i,5,.6),vary:.6},.61,formRound({of:'dome',box:[x-15,y-24,30,42],bands:4}));
      const hole=shapeEllipse(x,y+1,8,10);surface(p,hole,plain(HAZE,0),.608,formFlat());
      const seed0=shapeEllipse(x,y+3,4,6);surface(p,seed0,plain(MOSS,6,{emis:44}),.607,formRound({of:'dome',box:[x-4,y-3,8,12]}));
    }
    for(const x of [30,260,430,700]){root(p,[[x-8,-12],[x+20,70],[x-16,150],[x+12,FL+16]],[12,8],.614,seed+x,WOOD,3);foliage(p,x+10,30,46,22,.603,seed+x,4);}
  }
  if(T==='bellroot'){
    for(const x of [64,300,612]){surface(p,shapeRect(x,-4,34,ROOM_HEIGHT),{...stone(seed+x,6,.7),pattern:patternOf('courses',{cell:[17,12],jitter:.3,seed:seed+x,relief:3})},.62,formRound({of:'cylinder',box:[x,-4,34,ROOM_HEIGHT],bands:4}));
      root(p,[[x-14,-10],[x+30,64],[x+2,140],[x+36,210],[x+8,FL+16]],[10,5],.6,seed+x,WOOD,4);}
    // the half of the great bell that fell through: its crown up, sunk to the shoulder, split
    const cx=424,top=FL-46,dome=shapeOp(shapeOp(shapeEllipse(cx,top+26,27,27),shapeRect(cx-27,top+26,54,40),'or'),shapePoly([cx+5,top-6,cx+14,top+16,cx+7,top+30,cx+17,top+48,cx+13,top+70,cx+40,top+70,cx+40,top-6]),'sub');
    surface(p,dome,plain(BRONZE,2,{light:{gloss:.3},detail:.7,vary:.5,seed}),.59,formRound({of:'dome',box:[cx-27,top,54,62],bands:4}));
    for(const y of [18,24,44]){const ring=shapeOp(shapeRect(cx-28,top+y,42,2),dome,'and');surface(p,ring,plain(BRONZE,4),.589,formFlat());}
    for(const [vx,vy,vl] of [[cx-20,top+16,18],[cx-11,top+27,24],[cx-2,top+5,15]]){brushAt(p,.5885);p.rect(vx,vy,2,vl,VERDIGRIS[2]);p.rect(vx+2,vy+3,1,vl-7,VERDIGRIS[1]);}
    surface(p,shapeRect(cx-5,top-6,10,7),plain(BRONZE,3),.5885,formFlat());
    for(let c=0;c<8;c++)stampMap(p,PROPS.CHAIN,RAMPS,cx-2,16+(c+1)*16,{z:.592});
  }
}

function brokenSpan(p,room,seed){
  const deckY=118,deckH=14,z=.53,below=deckY+deckH,mat=(b)=>({...stone(seed+b,b,.9),occ:0});
  for(const [a,b,side] of [[-4,340,'right'],[504,room.width+4,'left']]){
    const deck=shapeEdge(shapeRect(a,deckY,b-a,deckH),{kind:'chip',amp:7,cell:8,seed:seed+a,share:.7,sides:side});
    surface(p,deck,mat(6),z,formBevel(deck,{width:2}));
    surface(p,shapeRect(side==='right'?a:a+8,deckY+2,b-a-8,3),plain(WATER,2),z-.004,formFlat());
    surface(p,shapeRect(side==='right'?a:a+6,deckY-3,b-a-6,3),mat(8),z-.002,formFlat());
  }
  const piers=[76,180,284,528,632,768,872,976];
  mossCap(p,0,deckY-3,336,seed+31,z-.006);mossCap(p,510,deckY-3,room.width-510,seed+32,z-.006);
  for(const [vx,vd] of [[120,.2],[262,-.2],[330,.35],[512,-.3],[700,.2],[900,-.2]]){brushAt(p,z-.003);frameLeaves(p,{x:vx,y:below,dir:[vd,1],reach:18+((vx*7)%20),droop:6,clusters:3,leaf:[5,3],leaves:5,ramp:MOSS,body:3,stem:1,seed:seed+vx});}
  for(const x of piers){
    surface(p,shapeRect(x,below,14,FLOOR-below),mat(5),z,formRound({of:'cylinder',box:[x,below,14,FLOOR-below],bands:3}));
    surface(p,shapeRect(x-3,below,20,4),mat(7),z-.002,formFlat());
  }
  for(let i=0;i<piers.length-1;i++){
    const x0=piers[i]+14,w=piers[i+1]-x0;if(w>140)continue;
    const rise=Math.min(36,Math.round(w*.36));
    surface(p,shapeOp(shapeRect(x0,below,w,rise),shapeEllipse(x0+w/2,below+rise,w/2,rise),'sub'),mat(5),z,formFlat());
  }
  surface(p,shapeOp(shapeRect(298,below,42,34),shapeEllipse(350,below+34,52,34),'sub'),mat(5),z,formFlat());   // half arches at the break
  surface(p,shapeOp(shapeRect(504,below,24,34),shapeEllipse(483,below+34,45,34),'sub'),mat(5),z,formFlat());
}

// the solids of the room on screen: a carried light must never be placed inside one (it would be blocked on every side)
let SOLIDS=[];
export const inSolid=(x,y)=>{for(const p of SOLIDS)if(x>=p.x-1&&x<=p.x+p.w&&y>=p.y-1&&y<=p.y+p.h)return true;return false;};
/** The stone of one solid of a room, without what grows and lies on it. */
function paintSolid(p,room,g,seed,C,i=seed-room.seed){
  if(g.see){barsArt(p,g,seed);return;}                                 // (v6.8: what light goes through)
  // (v5.2) a ledge is a slab of ten px in the picture, however it falls on the units: its line of light, its joints and its foot
  // are the same on every one, and there is room for the keeper between two of them
  if(g.kind==='ledge'){grain(g.x,g.y,g.w,w=>{                             // (v5.13) moulded after the region: ledge-art.js
    const m=ledgeArt(regionOf(room),w,seed);stampRuns(p.sheet||p,m,RX(g.x)+Math.round(w/2)-m.w/2,RY(g.y)+LEDGE_DEEP,{z:.415,occ:g.oneWay?OCC_CAST:255});
    // paved alike everywhere: two px of light, two of stone with their joints. By that one knows from afar what can be stood on
    brushAt(p,.4075);p.rect(g.x,g.y,w,2,STONE[15]);p.rect(g.x,g.y+2,w,2,STONE[11]);
    const r=rng(seed*29+1);for(let q=12+2*Math.floor(r()*8);q<w-8;q+=16+2*Math.floor(r()*9))p.rect(g.x+q,g.y+2,2,2,STONE[7]);
    if(!BARE.has(room.theme))mossCap(p,g.x+2,g.y,w-4,seed+5,.407,1,C);
    if(regionOf(room)==='bell'){brushAt(p,.47);for(const q of [g.x+13,g.x+w-15])for(let y=g.y-6,k=0;y>-8;y-=6,k++){p.rect(q,y,2,6,BRONZE[k%2?3:2]);if(k%2)p.rect(q-1,y+2,4,2,BRONZE[3]);}}   // (hung in its chains)
  });return;}
  const sh=shapeRect(g.x,g.y,g.w,g.h),T=room.theme,kit=KITS[regionOf(room)];   // (v5.6) what it is made of is the region's; that it can be stood on is told the same way everywhere
  const form=formRelief({shape:sh,round:4,ledges:8,seed,depth:3});
  if(g.kind==='mass'&&kit.mass)kit.mass(p,g,seed);else if(!(g.kind==='ground'&&kit.ground))surface(p,sh,{...stone(seed,room.works&&g.kind==='mass'?8:7),occ:g.oneWay?OCC_CAST:255},.42,form);
  // the top is its own surface facing up, so the key and the lamps catch it
  if(!g.flush)surface(p,shapeRect(g.x,g.y,g.w,3),plain(STONE,9,{pattern:patternOf('streaks',{cell:12,along:'u',seed:i})}),.408,formPlane({pitch:65}));
  if(g.kind==='ground'&&kit.ground){kit.ground(p,g,seed,room);brushAt(p,.4075);crest(p,g.x,g.y,g.w,STONE[11]);mossCap(p,g.x,g.y,g.w,seed+5,.407,3,C);}
  else if(g.kind==='mass'&&kit.mass);
  else if(g.kind==='mass'){massDetail(p,g,seed,C);if(room.works)builtWall(p,g,room,seed);}
  else groundDetail(p,g,seed,C);
}
export function bakeRoom(room){
  SOLIDS=geometry(room);
  const lamps=[],water=[],glass=[],sconces=[],T=room.theme;
  const result=bakeScene({seed:room.seed,view:PX,size:[Math.round(room.width*PER),Math.round(ROOM_HEIGHT*PER)],layers:[
    {name:'far',z:.92,parallax:.18},
    {name:'ruin',z:.8,parallax:.42},
    {name:'wall',z:.65,parallax:.72},
    {name:'play',z:.42,parallax:1},
    {name:'fore',z:.14,parallax:1.08},
  ],stages:[
    {name:'far towers',paint(ctx){
      const kit=KITS[regionOf(room)];if(kit.far){kit.far(sheet(ctx.layers.far),room);return;}
      const p=sheet(ctx.layers.far),r=rng(room.seed*7+1),tone=T==='canopy'?4:T==='depths'?2:3;
      const rock=shapeRect(0,0,p.w,p.h);
      surface(p,rock,plain(HAZE,T==='canopy'?2:1,{detail:.6,vary:.9,seed:room.seed,pattern:patternSum(patternOf('cells',{cell:[44,26],cracks:.5,seed:room.seed+3}),patternOf('streaks',{cell:9,along:'u',amount:.35,seed:room.seed+4}))}),.955,formRelief({shape:rock,round:8,ledges:12,seed:room.seed+1,depth:3}));
      for(let sx=-10+Math.round(r()*30);sx<p.w;sx+=22+Math.round(r()*52)){                        // stalactites, long-tailed lengths
        const len=10+Math.round(r()*r()*70),hw=4+Math.round(r()*6),st=shapeProfile(sx,-2,len,(t)=>Math.max(1,hw*(1-t)*(1-t*.4)),{});
        surface(p,st,plain(HAZE,Math.max(1,tone-1),{detail:.5}),.94,formRound({of:'cone',box:[sx-hw,-2,hw*2,len],bands:3}));
      }
      for(let x=-12+Math.round(r()*20);x<p.w;){
        const w=28+Math.round(r()*28),top=Math.round(p.h*(.12+r()*.38));
        tower(p,x,w,top,p.h+4,Math.max(1,tone-(r()<.4?1:0)),.92,room.seed+x);
        x+=w+18+Math.round(r()*46);
      }
    }},
    {name:'ruin arcade',paint(ctx){
      const p=sheet(ctx.layers.ruin),kit=KITS[regionOf(room)];if(kit.ruin){kit.ruin(p,room,arcade);landmark(p,room);return;}
      {
        let wall=shapeEdge(shapeRect(-10,30,p.w+20,96),{kind:'chip',amp:9,cell:16,seed:room.seed+2,share:.6,sides:'bottom'});
        const bays=[];loose(-18,p.w+60,142,room.seed,(x,i,gap)=>bays.push([x,44+(i%3)*12,gap-28]),.24);          // (v5.11: no two bays as wide as each other)
        for(const [x,y,w] of bays){
          wall=shapeOp(wall,shapeOp(shapeRect(x,y+w/2,w,200),shapeEllipse(x+w/2,y+w/2,w/2,w/2),'or'),'sub');
        }
        surface(p,wall,{...stone(room.seed+60,5,.5),pattern:patternOf('courses',{cell:[20,10],jitter:.4,seed:room.seed+60,relief:2}),vary:.9},.806,formBevel(wall,{width:2}));
        const cornice=shapeRect(-10,24,p.w+20,7);surface(p,cornice,stone(room.seed+61,7,.5),.804,formBevel(cornice,{width:2}));
        for(const [i,[x,y,w]] of bays.entries())arch(p,x,y,w,260,.8,room.seed+i,.5);
        for(const [i,[x,,w]] of bays.entries()){                                                   // piers between the arches, down to the floor
          const px=x+w,pier=shapeRect(px,44+60,28,p.h-100);
          surface(p,pier,{...stone(room.seed+70+i,5,.5),pattern:patternOf('courses',{cell:[14,9],jitter:.3,seed:room.seed+70+i,relief:2}),vary:.9},.807,formBevel(pier,{width:2}));
        }
      }
      for(let i=0;i<4;i++){
        const x=70+i*190+(i%2)*30;
        root(p,[[x,-12],[x+12,60],[x-14,128],[x+10,200]],[5,2],.79,room.seed+i,WOOD,3);
        if(T!=='snow')foliage(p,x+8,52,40,22,.78,room.seed+30+i,4,.5);
      }
      if(T!=='snow')vines(p,rng(room.seed*3+8),.794,room.seed,null,{step:120,reach:26,leaf:[5,3],body:2});
    }},
    {name:'wall architecture',paint(ctx){
      const p=sheet(ctx.layers.wall),r=rng(room.seed+10),FL=258;
      if(room.high&&!room.silver&&!room.shade){highWall(p,room,FL);bakeOcclusion(p,{reach:4,strength:.3});return;}
      const keepOut={atrium:[410,590],archive:[125,325],canopy:null,garden:[325,495],belfry:[470,590],depths:[315,485]}[T]||clearOf(room);
      const kit=KITS[regionOf(room)];if(kit.wall)kit.wall(p,room,FL,keepOut);
      else loose(-30,p.w+30,154,room.seed+4,(x,i)=>{
        const top=38+(i%3)*18;
        if(keepOut&&x+30>keepOut[0]&&x-6<keepOut[1])return;
        surface(p,shapeRect(x,top,24,ROOM_HEIGHT-top),stone(room.seed+i,7,.65),.65,formRound({of:'cylinder',box:[x,top,24,ROOM_HEIGHT-top],bands:4}));
        surface(p,shapeRect(x-6,top,36,8),stone(i+4,8,.6),.643);
        surface(p,shapeRect(x-4,FL+8,32,16),stone(i+9,8,.6),.64);
        around(x,top,()=>columnDetail(p,x,top,FL,room.seed+i));
        if(i%2===1){const m=prop('SCONCE',i);stampMap(p,m,RAMPS,x+22,top+70,{z:.636,emis:150});sconces.push({x:RX(x+22),y:RY(top+70)-m.px.h,w:m.px.w,h:m.px.h});}
        if(i%3===0)for(let c=0,cn=2+(room.seed+i)%3;c<cn;c++)stampMap(p,PROPS.CHAIN,RAMPS,x+64+(i%2)*9,16+(c+1)*16,{z:.646});
        if(i%2===0&&T!=='snow')foliage(p,x+12,top+13,44,22,.632,room.seed+i,4);
      });
      // low broken walls, kept darker than the explorer's cloak so that the figure stands off them
      if(!kit.wall)for(let i=0;i<6;i++){
        const x=i*180+24,y=221+Math.round(r()*20),w=70+r()*55;
        if(keepOut&&x+w>keepOut[0]&&x<keepOut[1])continue;
        surface(p,shapeEdge(shapeRect(x,y,w,ROOM_HEIGHT-y),{kind:'chip',amp:6,cell:12,seed:room.seed+i,sides:'top'}),stone(room.seed+i,5,.5),.64);
        if(T!=='snow')stampMap(p,prop(i%2?'IVY_A':'IVY_B',i+room.seed),RAMPS,Math.round(x+8+r()*(w-30)),y+16+(i%2?0:3),{z:.634,flip:i%3===0});
        stampMap(p,PROPS[i%2?'CRACK_B':'CRACK_A'],RAMPS,Math.round(x+w*.55),y+22,{z:.635,flip:i%2===0});
      }
      if(T!=='snow'&&!kit.wall)vines(p,rng(room.seed*5+4),.645,room.seed+50,keepOut,{step:90,reach:38,leaf:[6,3],body:3});
      if(T==='atrium')roseWindow(p,500,137,81,room.seed);
      if(T==='archive')nicheWall(p,140,72,172,FL+12-72,room.seed);
      if(T==='garden')basin(p,408,FL,room.seed);
      if(T==='belfry'){
        bell(p,room.hangs??528,56,FL,room.seed);
        root(p,[[440,0],[424,80],[438,181],[412,300]],[18,9],.58,88);
        root(p,[[610,0],[622,90],[613,186],[650,292]],[16,8],.58,89);
      }
      if(T==='canopy')greenhouse(p,room.seed);
      if(T==='depths'){
        sluiceWheel(p,400,236,room.seed);
        root(p,[[250,-10],[268,70],[244,150],[262,FL+10]],[14,6],.6,room.seed+3);
      }
      if(T==='aqueduct'){
        for(let i=0;i<3;i++){const x=150+i*260;root(p,[[x,-20],[x+40,62],[x+5,144],[x+45,FL+20]],[17,8],.6,i+50);}
      }
      if(room.way)wayDressing(p,room,FL);
      else if(T==='salt'){windmill(p,1290,FL,room.seed);windmill(p,630,FL,room.seed+5);}   // (one in sight at either end of the court)
      if(T==='snow'&&!room.way)sundial(p,510,FL,room.seed);
      if(T==='mint'&&!room.way){still(p,430,FL,room.seed);still(p,1010,FL,room.seed+4);}
      if(room.path)underDressing(p,room,FL);
      if(CREST[T]&&CREST[T][0]==='wall')crestPlate(p,T);
      bakeOcclusion(p,{reach:4,strength:.3});
    }},
    {name:'walkable masonry',paint(ctx){
      const p=sheet(ctx.layers.play),C=BARE.has(T)?null:coverOf(room),kit=KITS[regionOf(room)];
      for(const [i,g] of geometry(room).entries()){
        if(room.crown&&g.kind==='mass')g.flush=geometry(room).some(q=>q!==g&&q.kind==='mass'&&q.y+q.h===g.y&&q.x<=g.x&&q.x+q.w>=g.x+g.w);
        if(g.kind!=='ground')carry(p,room,g,room.seed+i);
        paintSolid(p,room,g,room.seed+i,C,i);
        if(g.kind==='ground')undercroft(p,room,g,room.seed+i);
        if(g.kind==='ledge'&&g.w>=56&&(room.seed+i)%3&&!BARE.has(T)&&kit.hang){const m=prop(['TUFT','FLOWER_A','FERN_B'][(room.seed+i)%3],i);stampMap(p,m,RAMPS,g.x+10+((room.seed*7+i*13)%(g.w-28)),g.y+1,{z:.404,flip:i%2===0,emis:90});}
        if(g.kind!=='ledge'&&g.kind!=='mass')clutter(p,room,g,room.seed+i);
        if(!g.flush&&T!=='snow'&&T!=='salt'&&!(g.kind==='mass'&&g.w<32)&&(g.kind==='ledge'?kit.hang:kit.grass===1||(room.seed+i)%10<kit.grass*10)){
          const on=room.crown?(room.works.plates||[]).find(P=>P.x>g.x&&P.x<g.x+g.w):null;   // (over the glass nothing grows on a plate: it is to be seen)
          if(!on)grass(p,g.x+4,g.y,g.w-8,room.seed+i*11,.405,C);
          else for(const [a,b] of [[g.x+4,on.x-26],[on.x+26,g.x+g.w-4]])if(b-a>20)grass(p,a,g.y,b-a,room.seed+i*11+a,.405,C);
        }
        if(g.w>150&&!room.silver&&!room.shade)mushrooms(p,g.x+Math.min(g.w*.64,180),g.y,room.seed+i);
      }
      const pools=T==='atrium'?[[420,274,185,9]]:T==='archive'?[[80,274,190,9]]:[];
      for(const [x,y,w,h]of pools){                                                           // a still inlay that mirrors the room
        surface(p,shapeRect(x,y,w,h),plain(WATER,5,{light:{reflect:.5,receive:.4,gloss:.5}}),.396,formPlane({pitch:60}));
        bakeReflection(p,p,{line:y,x,w,h,tint:0x6eaaa0,alpha:.45});water.push({x,y,w,h});
      }
      for(const pit of pitsOf(room)){if(pit.way)shaftDown(p,pit,room.seed+pit.x);else thorns(p,pit,T,room.seed+pit.x,room.works?.water&&pit.x>=room.works.water.x0&&pit.x<room.works.water.x1?16:0);}
      for(const d of room.doors)if(d.side==='up')shaftUp(p,d,room.seed+31);
      if(room.roof)shaftUp(p,{at:room.roof,top:40},room.seed+31);          // (the road home: where one from the court of snow drops in)
      if(!room.doors.some(d=>d.side==='left'))fallenWall(p,0,1,room.seed+41);
      if(!room.doors.some(d=>d.side==='right'))fallenWall(p,room.width,-1,room.seed+43);
      if(room.upgrade||room.seal||room.pedestal){
        const item=room.upgrade||room.seal||{x:room.pedestal[0],y:room.pedestal[1]};around(item.x,item.y,()=>{
        surface(p,shapeRect(item.x-25,item.y-7,50,7),stone(71,9),.398);
        surface(p,shapePoly([item.x-16,item.y-7,item.x-9,item.y-24,item.x+9,item.y-24,item.x+16,item.y-7]),stone(72,8),.397);
        const band=shapeRect(item.x-10,item.y-23,20,2);surface(p,band,plain(BRONZE,5,{light:{gloss:.5}}),.3965,formFlat());
        surface(p,shapeRect(item.x+5,item.y-23,5,2),plain(VERDIGRIS,3),.396,formFlat());
        brushAt(p,.3962);p.rect(item.x-4,item.y-16,2,5,STONE[4]);p.rect(item.x+2,item.y-16,2,5,STONE[4]);p.rect(item.x-4,item.y-13,8,1,STONE[4]);
        mossCap(p,item.x-25,item.y-7,18,item.x,.3955);});
      }
      if(room.prints)crownPrints(p,room);
      if(room.pane)crownPane(p,room);
      if(room.beacon)around(...room.beacon,()=>beaconBase(p,room.beacon[0],room.beacon[1],room.seed));
      if(room.checkpoint){const L=relic('REST_LANTERN');stampRuns(p.sheet||p,L,RX(room.checkpoint[0])-L.w/2,RY(room.checkpoint[1]),{z:.455,emis:130});mossCap(p,room.checkpoint[0]-8,room.checkpoint[1]-3,6,room.seed+77,.4545,1,C);}
      if(T==='aqueduct'){brokenSpan(p,room,room.seed);crestPlate(p,T);}
      if(T==='belfry')for(const [sx,sw,sh] of [[596,9,5],[612,6,4],[583,5,3]]){                // shards of the bell
        const shard=shapePoly([sx,FLOOR,sx+2,FLOOR-sh,sx+sw-1,FLOOR-sh+1,sx+sw,FLOOR]);
        surface(p,shard,plain(BRONZE,4,{light:{gloss:.4}}),.44,formBevel(shard,{width:1}));
      }
      if(T==='archive'){                                                                      // a lectern behind the relic
        surface(p,shapeRect(249,FLOOR-21,3,21),plain(BRONZE,2),.46,formFlat());
        surface(p,shapeRect(244,FLOOR-3,13,3),plain(BRONZE,3),.46,formFlat());
        const top=shapePoly([240,FLOOR-22,260,FLOOR-27,261,FLOOR-24,241,FLOOR-19]);surface(p,top,plain(BRONZE,4,{light:{gloss:.4}}),.458,formBevel(top,{width:1}));
      }
      // hanging lanterns: every one is a real light
      for(const [i,[x,y]]of room.lamps.entries())around(x,y,()=>{
        // (v5.13) its chain goes up to what holds it, darker link by link: the light is the lamp's
        const cx=RX(x),top=RY(y)-22,held=SOLIDS.filter(q=>q.kind==='mass'&&q.y+q.h<=y-16&&q.x<=x&&q.x+q.w>=x).map(q=>RY(q.y+q.h)),pb=p.sheet||p;
        const stand=!held.length&&['salt','snow','mint'].includes(regionOf(room))?[14,-14].map(d=>[d,Math.min(...SOLIDS.filter(q=>q.y>=y+6&&q.x<=x+d-3&&q.x+q.w>=x+d+3).map(q=>q.y))]).find(q=>q[1]<ROOM_HEIGHT):null;
        const end=stand?top-12:Math.min(top-6,Math.max(-8,...held));
        if(stand)stampRuns(pb,lampPost(RY(stand[1])-top+14),stand[0]<0?cx-lampPost(RY(stand[1])-top+14).w/2-19:cx-lampPost(RY(stand[1])-top+14).w/2+19,RY(stand[1]),{z:.4605,flip:stand[0]<0});   // (under an open sky it hangs from a post)
        pb.brush({z:.46,occ:0,emis:0,nx:0,ny:0});
        for(let q=top,k=0;q>end;q-=5,k++){const c=BRONZE[k<2?3:k<9?2:1];for(let n=0;n<5&&q-n>=0;n++){if(k&1){pb.put(cx-1,q-n,c);pb.put(cx,q-n,BRONZE[1]);}else if(n===0||n===4){pb.put(cx-1,q-n,c);pb.put(cx,q-n,c);}else{pb.put(cx-2,q-n,c);pb.put(cx+1,q-n,BRONZE[1]);}}}
        stampRuns(pb,prop('LAMP',i+room.seed).px,cx-prop('LAMP',i+room.seed).px.w/2,RY(y)+11,{z:.45,emis:130});
        lamps.push({x,y:y-4,color:LAMP,radius:72,intensity:1.7,kind:'point',name:`lantern-${i}`});glass.push({x:RX(x-4),y:RY(y-9),w:RX(x+4)-RX(x-4),h:RY(y+2)-RY(y-9)});
      });
      bakeOcclusion(p,{reach:4,strength:.38});
    }},
    {name:'the far road',paint(ctx){
      if(room.lighthouse||room.way)farDressing(sheet(ctx.layers.play),room);
    }},
    {name:'near botanical frame',paint(ctx){
      const p=sheet(ctx.layers.fore),r=rng(room.seed*5+2);closeBy(p,room);
      const kit=KITS[regionOf(room)];if(kit.front){kit.front(p,room);return;}
      if(T==='snow')return;                                            // (no leaves hang into the court of first snow)
      brushAt(p,.14);
      if(!room.lighthouse){                                            // (and nothing hangs out of an open sky)
      if(!room.pane)frameLeaves(p,{x:-4,y:-4,dir:[.9,.7],reach:120,droop:16,clusters:6,leaf:[10,4],leaves:7,ramp:MOSS,body:1,seed:room.seed+1});
      frameLeaves(p,{x:p.w+4,y:-4,dir:[-.9,.6],reach:110,droop:18,clusters:6,leaf:[10,4],leaves:7,ramp:MOSS,body:1,seed:room.seed+2});
      }
      for(let fx=-6;fx<p.w+10;fx+=fx<0?70:150+Math.floor(r()*170)){
        brushAt(p,.135);
        bladeFan(p,fx,p.h+6,{n:9,len:[22,38],width:4,spread:2.2,droop:.45,ramp:MOSS,body:1,midline:true,seed:room.seed+Math.round(fx)});
      }
      if(!room.lighthouse&&!room.pane)root(p,[[-15,0],[50,14],[105,4]],[10,4],.142,1,WOOD,1);
    }},
    {name:'the light behind',paint(ctx){
      const plan=planOf(room);if(!plan)return;
      layLight(ctx.layers.far,.18,0,plan.marks,room.seed);layLight(ctx.layers.ruin,.42,1,plan.marks,room.seed);layLight(ctx.layers.wall,.72,2,plan.marks,room.seed);
    }},
  ]});
  return {baked:result,lamps,water,glass,sconces};
}

/** The light of a room. In the long night `dark` (0..1) is how much of it is still asleep: the engine dims the fill, the
 *  key and the far planes by it, and only the lights the keeper carries or kindles are left. main.js eases env.dark and
 *  env.actorLight in place; the far planes follow env.darkFar by themselves over about a second. */
/** The colour a far plane has where the room's light lies whole on it, over the key of the room (the compositor multiplies by it, so that it
 *  goes dark with the night and wakes with the day), and how much the shade takes away. */
function backOf(room,sun){
  const plan=planOf(room)||{},to=hexToLinear(plan.color||0x5a8d80),k=sun.color;return [...to.map((v,i)=>v/(k[i]*sun.intensity*.075)),plan.shade??.62];
}
/** (v5.10) How much of the night lies on the far planes: at .935 whatever no lamp reached was one black, and things hung in it. */
export const FAR_NIGHT=.83;
export function environment(room,ended=false,night=false,dark=0){
  const bright=room.theme==='canopy'||ended;                          // (the high rooms are no brighter for being high: the morning is the last story's)
  const moods={
    atrium:{top:[.012,.031,.041],bottom:[.026,.078,.075],key:0xa3c8b9},
    garden:{top:[.012,.034,.032],bottom:[.030,.086,.066],key:0xc2d3a2},
    archive:{top:[.012,.020,.034],bottom:[.034,.050,.060],key:0xbcc4b6,fog:[0x16282a,.6,0x494b3c,.40],amb:[.078,.096,.092]},
    aqueduct:{top:[.013,.030,.042],bottom:[.028,.070,.092],key:0xa6c6d0,fog:[0x12303a,.6,0x2f6068,.55],amb:[.062,.108,.120]},
    belfry:{top:[.022,.022,.022],bottom:[.074,.062,.044],key:0xe0c394,fog:[0x263c33,.56,0x354f42,.46],amb:[.098,.096,.078]},
    canopy:{top:[.040,.064,.046],bottom:[.100,.146,.092],key:0xe0e6b3,fog:[0x27433c,.55,0x5b8a68,.42],amb:[.080,.126,.096],morning:[0xe6e6b4,1.05]},
    depths:{top:[.005,.014,.030],bottom:[.012,.044,.076],key:0x86b8d2,fog:[0x0b252d,.62,0x1d494e,.62],amb:[.052,.098,.118]},
    // the far gardens (v3.0, the art bot): a coastal gorge, a still snowfield, a green slope. `fog` is their own haze
    // (near, far); `morning` the colour and strength of their light once the lighthouse burns
    // the ways under the garden (v3.6, the art bot): a step darker and greyer than the rooms over them
    // the deep (v3.7): old bronze under the bell, the cold of the stoneway, a gold that hums, the one green thing below
    // the high rooms (v4.0): a cold hour before morning behind frosted glass; bronze in the nest, night in the loft
    glassroof:{top:[.050,.084,.094],bottom:[.110,.172,.164],key:0xd2e8e0,fog:[0x1d3b44,.5,0x7ba6aa,.40],amb:[.088,.126,.128],morning:[0xdfeedd,1.05]},
    mistspan:{top:[.062,.100,.116],bottom:[.150,.214,.214],key:0xdceae8,fog:[0x23444c,.55,0x93b8bc,.50],amb:[.096,.132,.138],morning:[0xe6ece0,1.08]},
    windnest:{top:[.052,.082,.084],bottom:[.128,.150,.122],key:0xe8e2c0,fog:[0x21403e,.5,0x86a69a,.38],amb:[.092,.122,.112],morning:[0xf0e6bc,1.05]},
    seedloft:{top:[.007,.015,.030],bottom:[.022,.042,.062],key:0xa8c4e0,fog:[0x0c1a2a,.5,0x35546c,.26],amb:[.060,.086,.110],morning:[0xb8d0e2,.9]},
    // over the glass (v6.0): lead and rime by the pipe, old bronze on the stair, and the morning itself behind the pane
    pipeway:{top:[.018,.036,.046],bottom:[.062,.108,.112],key:0xc4dcdc,fog:[0x142a34,.5,0x5c8890,.40],amb:[.078,.110,.118],morning:[0xd6e4dc,1]},
    stair:{top:[.026,.040,.044],bottom:[.090,.112,.096],key:0xdcdcc0,fog:[0x1b3236,.5,0x64807a,.24],amb:[.084,.112,.108],morning:[0xe8e2bc,1]},
    pane:{top:[.050,.078,.086],bottom:[.138,.162,.146],key:0xe8e2c8,fog:[0x203e46,.5,0x86a09a,.36],amb:[.088,.118,.122],morning:[0xf0e2bc,1]},
    silverhall:{top:[.012,.015,.034],bottom:[.034,.042,.080],key:0xb4bcd8,fog:[0x141a2e,.5,0x3a4468,.34],amb:[.066,.078,.112],morning:[0xe4dcc4,1]},
    dawnwell:{top:[.018,.022,.046],bottom:[.030,.036,.072],key:0xb8bed4,fog:[0x141a2e,.5,0x424c72,.36],amb:[.066,.078,.110],morning:[0xecdcb4,1]},
    // the shade (v6.8): dusk that has stood still, the colour of plums; the lantern is the one warm thing
    shadecourt:{top:[.022,.016,.028],bottom:[.050,.036,.050],key:0xb8a4b4,fog:[0x1e1a28,.52,0x52465a,.34],amb:[.066,.062,.080],morning:[0xe0ccbc,1]},
    stiltway:{top:[.016,.016,.028],bottom:[.042,.038,.054],key:0xaea4b8,fog:[0x1a1a28,.54,0x4a465e,.36],amb:[.060,.062,.082],morning:[0xdcccc0,1]},
    coldnest:{top:[.024,.014,.022],bottom:[.056,.034,.042],key:0xc0a4a8,fog:[0x221a24,.52,0x584650,.32],amb:[.070,.060,.074],morning:[0xe8ccb4,1]},
    // the lighthouse nobody keeps (v6.9): brick in the last of an evening, the blue of it in the windows
    leanstair:{top:[.016,.018,.034],bottom:[.050,.034,.030],key:0xc8a890,fog:[0x1c1a24,.52,0x4c4048,.34],amb:[.070,.062,.070],morning:[0xe6c8a8,1]},
    hollowlamp:{top:[.020,.022,.042],bottom:[.056,.036,.030],key:0xd0a888,fog:[0x1e1a22,.5,0x54444a,.32],amb:[.072,.062,.068],morning:[0xf0cc9c,1]},
    bellpit:{top:[.014,.012,.011],bottom:[.060,.042,.024],key:0xd6b07a,fog:[0x2e241d,.5,0x534f3b,.34],amb:[.092,.080,.060]},
    deepdrain:{top:[.004,.011,.024],bottom:[.012,.038,.064],key:0x82aec4,fog:[0x07111a,.8,0x16323c,.7],amb:[.044,.086,.108]},
    echoheart:{top:[.012,.012,.017],bottom:[.056,.044,.034],key:0xdcc08a,fog:[0x2b2f28,.46,0x494b3c,.36],amb:[.094,.084,.070]},
    seedroot:{top:[.010,.018,.010],bottom:[.034,.052,.024],key:0xb6c88c,fog:[0x1b2f2f,.42,0x354f42,.40],amb:[.076,.098,.072]},
    cellar:{top:[.012,.018,.010],bottom:[.040,.048,.024],key:0xb4c48e,fog:[0x1e302b,.45,0x354f42,.42],amb:[.090,.098,.070]},
    culvert:{top:[.005,.015,.027],bottom:[.014,.046,.070],key:0x8cb8cc,fog:[0x0b252d,.62,0x1d494e,.62],amb:[.052,.098,.118]},
    bellroot:{top:[.015,.014,.015],bottom:[.056,.044,.032],key:0xd6b482,fog:[0x31362f,.46,0x534f3b,.32],amb:[.092,.082,.066]},
    salt:{top:hexToLinear(0x16323c),bottom:hexToLinear(0x3b6664),key:0x9ab1a3,fog:[0x1d494e,.45,0x5f8c80,.3],fogLit:[0x1d494e,.45,0x9a9478,.3],morning:[0xe9dcc0,1.02],amb:[.095,.10,.09]},
    snow:{top:hexToLinear(0x0d202c),bottom:hexToLinear(0x30535b),key:0xdde9f4,fog:[0x1b3348,.6,0x8fb0cc,.44],morning:[0xdde9f4,1.12],amb:[.09,.115,.15]},
    mint:{top:hexToLinear(0x0e2527),bottom:hexToLinear(0x285850),key:0xa5d7bd,fog:[0x0f3a30,.55,0x2f7a5a,.5],morning:[0xbfe8a8,1.0],amb:[.055,.12,.085]},
  };
  const mood=moods[room.theme];
  const e={
    palette:planOf(room)?.air?'garden-'+planOf(room).air:'garden',back:null,
    sky:{top:mood.top,bottom:mood.bottom},
    ambient:{near:[.07,.105,.10],far:[.14,.23,.20],form:.65},
    sun:{dir:[.48,.88],color:hexToLinear(bright?0xdce6b3:mood.key),intensity:bright?1.05:.72,wrap:.85,face:.65,shadowLength:Math.round(28*PER),cast:{dist:Math.round(40*PER),floor:.32,floorFar:.6,actorDist:14}},
    fog:{near:[.012,.03,.035],far:[.02,.06,.065],start:.59,density:.34},
    gi:{sky:[.04,.09,.07],emissiveGain:1.4,far:.5},
    shafts:{enabled:true,color:[.10,.19,.15],intensity:bright?.3:.08,dir:[.35,.94],scale:Math.round(110*PER),width:.3},
    lights:{budget:8},
    // (v3.1.1) at night the keeper's lantern and the hanging lamps light only the play plane: walls, columns and the far
    // planes never take a point light (they sit behind it and would slide). In the air there is then nothing near the
    // flame to light and it looked out. bloom.glow is the engine's light-in-the-air: a halo round each 'point' light's
    // own pixels, world-anchored (pixelcore light.md §7: gain ≤ 2, radius 7–10, or it slides over the background).
    bloom:{threshold:1.1,intensity:.55,...(night?{glow:{gain:1.8,radius:9,window:10,threshold:.02,knee:.04,points:true}}:null)},grade:{exposure:1.05,contrast:1.04,saturation:.9,dither:.018},
    actorLight:[.78,.82,.8],fgLight:.16,
    ...(night?{dark,darkFar:dark*FAR_NIGHT,darkAmbient:.93,darkFarRate:2.4}:null),
  };
  e.back=backOf(room,e.sun);
  if(mood.fog){
    const sc=(hex,k)=>hexToLinear(hex).map(v=>v*k);
    const fg=bright&&mood.fogLit?mood.fogLit:mood.fog;
    e.fog={...e.fog,near:sc(fg[0],fg[1]),far:sc(fg[2],fg[3])};e.ambient={...e.ambient,near:mood.amb};
    if(bright&&mood.morning){e.sun.color=hexToLinear(mood.morning[0]);e.sun.intensity=mood.morning[1];e.shafts.intensity=room.lighthouse?.07:.26;}
  }
  return e;
}
/** How dark a room of the long night is with `lit` of its `total` lanterns burning (0 = awake). */
export function darkness(lit,total){return lit>=total?0:.92-.6*lit/total;}
const ACTOR_DAY=[.78,.82,.8];
/** Ease the room's darkness toward `target` (one call per tick, nothing allocated). @returns the darkness now */
export function easeDark(env,target,k=.07){
  let d=env.dark+(target-env.dark)*k;if(Math.abs(target-d)<.004)d=target;
  env.dark=d;env.darkFar=target*FAR_NIGHT;                               // the far planes keep a silhouette in the deepest dark
  const a=1-.5*d;env.actorLight[0]=ACTOR_DAY[0]*a;env.actorLight[1]=ACTOR_DAY[1]*a;env.actorLight[2]=ACTOR_DAY[2]*a;
  return d;
}

// ---- per frame
const FX_ADD={blend:'add',lit:false,z:0},FX_AIR={blend:'add',lit:false,z:.5};
/** The keeper, over the rig's pose (keeper.js). */
export const drawExplorer=(r,night)=>inPx(explorer.x,explorer.y,()=>drawKeeper(r,explorer,styles.keeper,styles.bud,styles.glow,night));
/** The bud at the top of the hood, seen once it opens. `bloom`: how far
 *  the bud has opened (0 a bud, 1 swelling, 2 half open, 3 and more a flower): after the last story it stays a flower. */
function drawBud_(r,t,bloom=0){
  if(bloom<=0)return;                                                // a closed hood until then
  const b=r.batch,x=Math.round(explorer.x)+hoodTip[0],y=Math.round(explorer.y)+hoodTip[1];
  {
    // The flower of the last story (v2.10; its shape is Gemini's, after a first one that hung as a cross and read as a
    // sparkle): a small cup that sits on the hood's tip. Two sepals, three petals across, two tips over them, and a
    // core of ochre that breathes (2.8 s). It opens upward in three held stages.
    b.style(styles.flower);
    b.rect(x,y,2,1,0x3f6f5a);
    if(bloom<2)b.rect(x,y-1,2,1,0xeae3c5);
    else{
      b.rect(x-1,y-1,3,1,0xeae3c5);b.rect(x,y-1,1,1,0xffe6ad);
      if(bloom>=3){b.rect(x-2,y-2,5,1,0xffe6ad);b.rect(x-1,y-2,1,1,0xeae3c5);b.rect(x+1,y-2,1,1,0xeae3c5);b.rect(x-1,y-3,1,1,0xffe6ad);b.rect(x+1,y-3,1,1,0xffe6ad);}
      b.rect(x,y-(bloom>=3?2:1),1,1,Math.floor(t/1.4)%2?0xd8b373:0xb8975a);
    }
    b.style(styles.bud);
  }
}
export const drawBud=held(drawBud_,(t,bloom)=>[explorer.x,explorer.y],native);
/** The blade of light: rigid in the free hand, aimed by the angle of the cut (raised behind, then through, then low ahead). */
function drawBlade_(r){
  if(SWING.k<=0)return;
  const face=faceNow(),hx=handAt[0],hy=handAt[1];
  if(!SWING.down&&(hx-explorer.x)*face<0)return;                        // (v5.1) the fist is still behind the hood: only the light goes over it
  let x0=hx,y0=hy,dx=Math.cos(SWING.th)*face,dy=-Math.sin(SWING.th),L=12;
  if(!SWING.down){dx=Math.round(explorer.x)+face*SWING.x-x0;dy=Math.round(explorer.y)-SWING.y-y0;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;L=Math.min(d-2,31)*SWING.k;if(L<2)return;x0=Math.round(hx+dx*2);y0=Math.round(hy+dy*2);}   // (out of the fist, not over it)
  // (v4.1) drawn up from below, the point runs along the floor and not through it
  const st=explorer.states.state,low=!SWING.down&&st!=='rise'&&st!=='apex'&&st!=='fall'?Math.round(explorer.y)-2:1e9,at=k=>Math.min(low,Math.round(y0+dy*k)),B=Math.max(1,L-5);
  r.batch.style(styles.blade);
  r.batch.line(x0,y0,Math.round(x0+dx*B),at(B),2,0xbfe3c4);
  r.batch.line(Math.round(x0+dx*B),at(B),Math.round(x0+dx*L),at(L),1,0xf4ffe8);
}
export const drawBlade=held(drawBlade_,()=>[explorer.x,explorer.y],native);
/** The lantern hangs from the explorer's far hand (the rig's own joint): a real light, weak on the one who carries it. */
export function drawLantern(r,sight=0,on=true){
  if(!on&&!sight)return;                                              // (the keeper blinks after a hit: no light left alone in the air)
  LAN[0]=lampAt[0];LAN[1]=lampAt[1]-4;                                // (v5.1) it is part of the drawing
  const lx=toUnit(LAN[0],explorer.x),ly=toUnit(LAN[1],explorer.y);
  if(sight>0){
    // The night's light is the room's light. While the keeper jumps up through a ledge or drops beside a bank the
    // lantern itself is inside stone for a few ticks: the light is then cast from the head, or from the feet.
    let nx=lx,ny=ly+2;
    if(inSolid(nx,ny)){nx=explorer.x;ny=explorer.y-22;if(inSolid(nx,ny))ny=explorer.y-4;}
    NIGHT_OBJ.x=nx;NIGHT_OBJ.y=ny;NIGHT_OBJ.radius=sight;r.addLight(NIGHT_OBJ);
    // (v3.1.1) The point light falls only on the play plane (the floor, the ledges, the keeper): the walls behind never
    // take it (pixelcore light.md: they would slide). Standing, its pool on the floor is what shows the lantern; in the
    // air the floor is 20 to 50 px below and the pool all but went out, so the lantern looked unlit while jumping. A
    // lantern held up lights the ground under it wider and dimmer: while the keeper is off the ground a soft 'landing
    // light' (no core, a flat pool) lies on the ground below the flame, wider and fainter the higher it is. (A volume
    // drawn in the air round the flame was tried first: over a wall the night has made near black it could only be a
    // flat disc of one colour.)
    const gy=groundProbe?groundProbe(lx,ly+4):NaN,h=gy-explorer.y+8;   // (v5.1) from the feet: the lantern hangs higher in some drawings than in others
    if(h>11&&h<150){
      const k=1-h/150;
      GROUND_OBJ.x=lx;GROUND_OBJ.y=gy-5;GROUND_OBJ.radius=sight*(1+h/120);GROUND_OBJ.intensity=1.1*k*k;r.addLight(GROUND_OBJ);
    }
  }
  else{
    let nx=lx,ny=ly+5;                                               // the same on the first journey (the soak run found it there too)
    if(inSolid(nx,ny)){nx=explorer.x;ny=explorer.y-22;if(inSolid(nx,ny))ny=explorer.y-4;}
    LIGHT_OBJ.x=nx;LIGHT_OBJ.y=ny;r.addLight(LIGHT_OBJ);
  }
}
const NIGHT_OBJ={x:0,y:0,color:KEEPER,intensity:1.35,radius:78,kind:'point',important:true,name:'keeper'};
const GROUND_OBJ={x:0,y:0,color:KEEPER,intensity:0,radius:78,kind:'point',soft:true,aspect:.45,gi:.2,important:true,name:'keeper-ground'};
const LAN=[0,0];
/** The fire the keeper carries on the far road, over the lantern (the art bot: an open flame in four sizes; it leans
 *  from a gust; in its last cell it is a coal that blinks and smokes). Drawn right after drawLantern. */
function drawEmber_(r,ember,t,lean=0){
  const b=r.batch,fx=r.fx,x=LAN[0],y=LAN[1]+2,cells=Math.ceil(ember/20),tk=Math.floor(t*8),dx=2*lean;
  b.style(styles.glow);
  if(cells>=4){b.rect(x-1,y-3,3,4,0xebad6d);b.rect(x-1+(dx>>1),y-5,2,2,0xffe6ad);b.rect(x+dx,y-6-(tk%2),1,1,0xfff4c2);b.rect(x,y-2,1,2,0xfff4c2);}
  else if(cells===3){b.rect(x-1,y-2,3,3,0xebad6d);b.rect(x+(dx>>1),y-4-(tk%2),1,2,0xffe6ad);}
  else if(cells===2){b.rect(x-1,y-1,3,2,0xb86b42);b.rect(x+(tk%4?0:dx>>1),y-2-(tk%2),1,1,0xebad6d);}
  else if(cells===1){b.rect(x-1,y,2,1,Math.floor(t/.12)%2?0xebad6d:0x6e3a28);fx.style(FX_AIR);for(let k=0;k<2;k++){const q=(t*.9+k*.5)%1;fx.rect(x+(k?1:-1)+lean*Math.round(q*6),y-2-Math.round(q*9),1,1,0x5c7b7d,.5*(1-q));}}
  if(cells>=3){fx.style(FX_ADD);for(let k=0;k<(cells>=4?3:1);k++){const q=(t*1.3+k*.37)%1;fx.rect(x-1+((k*5+tk)%3)+lean*Math.round(q*8),y-6-Math.round(q*10),1,1,0xffe6ad,.8*(1-q));}}
}
export const drawEmber=held(drawEmber_,(ember,t,lean)=>[explorer.x,explorer.y],native);
const LEE=new WeakMap();
/** For every px across a salt court, whether it lies behind a wall (and the wall itself). Built once per room. */
function leeOf(room){
  let m=LEE.get(room);
  if(!m){m=new Uint8Array(room.width);for(const [a,b] of room.breaks)for(let x=Math.max(0,room.wind>0?a-16:a);x<Math.min(room.width,room.wind>0?b:b+16);x++)m[x]=1;LEE.set(room,m);}
  return m;
}
const FAR_LIGHT={x:0,y:0,color:LAMP,radius:190,intensity:1.0,kind:'point',name:'far-lighthouse',important:true};
const WARM={x:0,y:0,color:LAMP,radius:38,intensity:.7,kind:'spark',gi:0,name:'warm-stone'};
/**
 * What moves in a far garden, every frame: the lighthouse's fire, and by garden the wind, the snow and the warm
 * stones, the mint curtains and their mist. V (from main.js): lit, gust (0 still, 1 leaning, 2 blowing), clock, gave
 * and cold (per warm stone), bush (cuts left per curtain), age (seconds since the lighthouse was lit, or under 0).
 */
export function drawFarRoom(r,room,t,V){
  const b=r.batch,fx=r.fx,[lx,ly]=room.lighthouse||[-999,0],cx=r.camera.x,tk=Math.floor(t*12),seen=x=>x>cx-30&&x<cx+510;
  if(V.lit){
    // the fire stands inside the lantern room, in front of its dark glass, and its light is cast from above the cap
    b.style(styles.glow);b.rect(lx-3,ly-58,6,8,0xffc782);b.rect(lx-2,ly-59,4,1,0xffc782);b.rect(lx-1,ly-57-(tk%2),2,6,0xfff4c2);
    FAR_LIGHT.x=lx;FAR_LIGHT.y=ly-64;r.addLight(FAR_LIGHT);
    if(seen(lx)){
      fx.style(FX_ADD);
      for(let i=0;i<8;i++){const an=i*Math.PI/4+Math.floor(t*1.5)*.26,rad=12+((tk+i*5)%4)*3;fx.rect(Math.round(lx+Math.cos(an)*rad),Math.round(ly-55+Math.sin(an)*rad*.8),i%2?1:2,i%2?1:2,0xffe6ad,.45-(rad-12)*.03);}
      // the moment it catches: two broken arcs run out from it (clean rings read as vector art)
      if(V.age>=0&&V.age<1.2){const q=V.age/1.2,st=Math.floor(V.age*10);drawArcs(r,lx,ly-50,14+Math.round(q*190),0xffe6ad,.6*(1-q),st);drawArcs(r,lx,ly-50,10+Math.round(q*110),0xfff4c2,.45*(1-q),st+3);fx.style(FX_ADD);}
    }
  }else if(room.lighthouse&&Math.floor(t*1.4)%3){b.style(styles.lampEmber);b.rect(lx-1,ly-53,2,1,0x7a5632);}
  if(room.breaks){
    // salt: a few motes while the air is still; for a second before it blows the air fills with short dashes that
    // quicken (the warning); then long lines pour in from where the wind comes from (the right; in the salt court the left). Behind a wall the lines stop short and a little
    // salt turns in the lee. Once the lighthouse burns it is a breeze.
    const g=V.lit&&!room.works?0:V.gust,n=g===2?46:g===1?26:10,sp=g===2?260:g===1?120:28,lee=leeOf(room),L=room.wind>0;
    fx.style(FX_AIR);
    if(room.way===1)for(let i=0;i<18;i++){const u=t*(90+(i%5)*22)+i*83,x=Math.round(cx+520-(u%570));fx.rect(x,8+((i*37)%170),6+(i%4)*4,1,0x5f8c80,.3+.1*(i%3));}   // (this road's own air: it never rests up there)
    for(let i=0;i<n;i++){
      const u=(t*sp+i*97.3)%560,x=Math.round(L?cx-40+u:cx+520-u),y=14+((i*53+((t*sp/560)|0)*31)%244),len=g===2?6+(i%4)*3:g===1?2+(i%3):1;
      if(g===2&&x>=0&&x<lee.length&&lee[x]){if(i%6===0)fx.rect(x,y,1,1,0xcbc5a7,.35);continue;}
      fx.rect(x,y,len,1,g===2?0xeae3c5:0xcbc5a7,g===2?.6-(i%3)*.08:g===1?.5:.38);
      if(g===2&&i%5===0)fx.rect(L?x-3:x+len,y+1,3,1,0xcbc5a7,.3);
    }
    if(g===2)for(const [a,bb] of room.breaks)if(seen(a)||seen(bb))for(let k=0;k<5;k++){const q=(t*.8+k*.2)%1;fx.rect(Math.round(L?a+7+q*26:bb-8-q*26),FLOOR-6-((k*13+tk)%34),1,1,0xeae3c5,.45*(1-q));}
  }
  if(room.stones){
    // snow: it falls slowly and sways. A warm stone shows a fissure of fire across its back, lights the snow round it
    // and breathes a little warmth upward; a spent one is only a stone.
    fx.style(FX_AIR);
    if(room.way)for(let i=0;i<34;i++){const u=t*(70+(i%4)*14)+i*47,y=(u*.62+i*31)%300-10,x=Math.round(cx+480-(u%520));fx.rect(x,Math.round(y),1+(i%3===0?1:0),1,i%2?0xa5d7bd:0xeae3c5,.5);}
    else for(let i=0;i<24;i++){const y=((t*22+i*41)%300)-10,x=Math.round(cx+((i*83+Math.sin(t*.7+i)*6+480)%480));fx.rect(x,Math.round(y),1+(i%5===0?1:0),1+(i%5===0?1:0),0xeae3c5,V.lit?.7:.45);}
    for(const [i,[sx,sy]] of room.stones.entries()){
      if(!seen(sx))continue;
      const warm=!V.cold[i],k=warm?1-V.gave[i]/50:0;
      if(!warm&&!V.lit)continue;
      b.style(styles.glow);const c=k>.5||V.lit?0xebad6d:0xb86b42,h=k>.5||V.lit?0xffe6ad:0xebad6d;
      b.rect(sx-5,sy-2,10,2,0x6b3f2c);b.rect(sx-2,sy-4,3,2,0x6b3f2c);b.rect(sx-9,sy-2,4,2,c);b.rect(sx-6,sy-4,4,2,c);b.rect(sx-3,sy-6,6,2,h);b.rect(sx-1,sy-4,2,2,h);b.rect(sx+2,sy-4,4,2,c);b.rect(sx+5,sy-2,4,2,c);
      fx.style(FX_ADD);
      for(let j=0;j<5;j++){const q=(t*.5+j*.2+i*.13)%1;fx.rect(sx-9+j*4+((tk>>2)+j)%2,sy-9-Math.round(q*14),2,2,0xffd27a,.45*(1-q)*(V.lit?1:.4+.6*k));}
      for(let j=0;j<9;j++){const gx=sx-20+((j*11+i*7)%41);if(Math.abs(gx-sx)<13)continue;fx.rect(gx,sy-2,4,2,0xffd27a,(.08+.06*((j+(tk>>2))%2))*(V.lit?1:.3+.7*k));}
      WARM.x=sx;WARM.y=sy-8;WARM.intensity=V.lit?.7:.25+.5*k;r.addLight(WARM);
    }
  }
  if(room.stems){
    // mint: a curtain of vines hangs across the way at every stem until the blade opens it (thinner after one cut):
    // one strand that wanders as it climbs, leaves of uneven size to either side, a pale bud here and there. By a
    // curtain the air is thick; where one was cut a stump is left.
    for(const [i,[sx,sy]] of room.stems.entries()){
      if(!seen(sx))continue;
      const hp=V.lit?0:V.bush[i];
      if(hp<=0){b.style(styles.leaf);b.rect(sx-8,sy-4,14,4,0x285850);b.rect(sx-4,sy-6,4,2,0x3f6f5a);b.rect(sx+2,sy-6,4,2,0x6ca676);b.rect(sx-10,sy-2,2,2,0x1f4a44);continue;}
      b.style(styles.leaf);
      for(let y=sy-2,j=0;y>-6;y-=4,j++){
        const hsh=(j*37+i*11)%7,wx=sx+Math.round(Math.sin(j*.5+i*1.7)*3+(y<sy-30?Math.sin(t*1.1+i+j*.25)*1.3:0)),thin=hp<2&&(j%3!==0);
        b.rect(wx-1,y-4,2,5,0x1f4a44);
        if(thin)continue;                                              // (v5.0: broad leaves in two tones, lit from above, to one side and the other: a curtain, not a ladder)
        const s=(j+i)%2?-1:1,w=5+hsh%3,x0=s<0?wx-1-w:wx+1;
        b.rect(x0,y-2,w,2,hsh<4?0x285850:0x3f6f5a);b.rect(s<0?x0+2:x0,y-4,w-2,2,hsh<3?0x6ca676:0x3f6f5a);
        if(hsh===0){b.style(styles.leafBud);b.rect(s<0?x0-2:x0+w,y-4,2,2,0x8fc7a8);b.style(styles.leaf);}
      }
      fx.style(FX_AIR);
      for(let k=0;k<7;k++){const q=(t*.25+k*.143+i*.3)%1,x=sx-50+((k*29+i*11)%100),y=sy-10-((k*17)%56)-Math.round(q*8);fx.rect(x+Math.round(Math.sin(t*.6+k)*4),y,4+(k%3),2,0xa5d7bd,.09*(1-Math.abs(q-.5)*2));}
    }
  }
}
/** (v3.9) What the three roads home share: the great roots every garden hangs on, as thick as pillars; and in the last of
 *  them, far off, the round window of home. */
function wayDressing(p,room,FL){
  const seed=room.seed,r=rng(seed*3+7),ramp=room.theme==='snow'?HAZE:WOOD,W=p.w;
  for(let x=40,i=0;x<W+60;x+=150+Math.floor(r()*50),i++){
    const s=i%2?1:-1,w=15+Math.floor(r()*7);
    root(p,[[x-s*46,-14],[x-s*12,54],[x+s*16,132],[x+s*2,206],[x+s*34,FL+18]],[w,w-6],.6,seed+x,ramp,3);
    root(p,[[x+s*12,120],[x+s*58,158],[x+s*96,FL+14]],[7,2],.598,seed+x+1,ramp,4);
    root(p,[[x-s*10,56],[x-s*70,88],[x-s*128,70]],[6,2],.599,seed+x+2,ramp,3);
  }
  for(let x=-30;x<W;x+=210)root(p,[[x,20+r()*14],[x+80,34+r()*12],[x+160,18+r()*12],[x+240,30]],[9,7],.602,seed+x+9,ramp,2);
  if(room.way===3){
    const cx=W-176,cy=108;roseWindow(p,cx,cy,58,seed);              // (home's own window, far off; its middle still holds a spark)
    surface(p,shapeEllipse(cx,cy,4,4),plain(GOLD,5,{emis:120}),.59,formFlat());
  }
}
const FX_DARK={blend:'alpha',lit:false,z:.03};
/** (v3.9) The dark on the way home: weather, not a creature (the art bot): nothing in it looks back. Its body is shut, its
 *  edge a slow wave with a cold rim; what floats before it is drawn into it. c: chase.js. A lantern lit in its way turns
 *  the rim to gold while it stands. */
export function drawDark(r,c,hx,hy,t,camY=0){
  const fx=r.fx,cx=Math.floor(r.camera.x)-2,X=Math.round(c.x),top=Math.max(0,Math.floor(camY)-4),still=c.hold>0,ph=still?0:t;
  const near=Math.max(0,Math.min(1,1-(cx-X)/170));                     // (off the glass it is a dusk at the left edge that deepens as it comes)
  fx.style(FX_DARK);
  if(near>0&&X<cx+60)for(let i=0;i<12;i++)fx.rect(cx+i*5,top,5,280,0x04090f,.5*near*(1-i/12));
  if(X+40<cx)return;
  const rim=still?(Math.floor(t*6)%2?0xffe6ad:0xd8b373):0x5f7482,rim2=still?0x8a5a2c:0x3b4b58,tk=still?0:Math.floor(t*9);
  // the body: shut, but for what the lantern still holds open round a keeper it has reached
  const body=(x,y,w,h,col,a)=>{
    const x0=Math.max(cx,x),x1=x+w;if(x1<=x0)return;
    const d=Math.abs(y+h/2-hy),q=d<36?Math.sqrt(1296-d*d):0,l=hx-q,g=hx+q;
    if(!q||l>=x1||g<=x0){fx.rect(x0,y,x1-x0,h,col,a);return;}
    if(l>x0)fx.rect(x0,y,Math.round(l)-x0,h,col,a);
    const m0=Math.max(x0,Math.round(l)),m1=Math.min(x1,Math.round(g));fx.rect(m0,y,m1-m0,h,col,a*(q>28?.42:.7));
    if(x1>g)fx.rect(Math.round(g),y,x1-Math.round(g),h,col,a);
  };
  for(let y=top&~1,j=y>>1;y<top+280;y+=2,j++){
    // a slow swell with a torn hem on it: every few rows a tooth, and the teeth work as it moves (rows of two: rows of
    // four read as a zip, a smooth edge as a tube)
    const n=((j>>1)*73+((tk+j*3)>>2)*31)%11,o=Math.round(Math.sin(y*.031+ph*1.3)*9+Math.sin(y*.083-ph*2.1)*4)+((j*17)%3-1)+(n<2?n*2-5:n>8?(n-7)*2+(j&1):0),e=X+o;
    if(e+2<cx)continue;
    body(cx,y,e-22-cx-(j%2)*3,2,0x04090f,1);
    body(e-22-(j%2)*3,y,12+(j%2)*3,2,0x07111a,.96);body(e-10,y,6-(j%3),2,0x0d202c,.86);body(e-4-(j%3),y,4+(j%3),2,j%4?0x16323c:0x0d202c,.7);
    if(still){fx.part(e-2,y,2,2,rim,.9);fx.part(e-4,y,2,2,rim2,.6);}
    else if(n%4)fx.rect(e-1,y,n>8?3:1,2,n%3?rim2:rim,.9);
  }
  // rolls inside it, a shade apart, so that it is seen to move even where it fills the glass
  for(let i=0;i<14;i++){const q=(ph*.22+i*.0714)%1,y=top+((i*61)%256),x=X-26-Math.round(q*150),w=14+(i%4)*8,a=.6*Math.sin(q*Math.PI);body(x,y,w,2,0x0d202c,a);body(x+5,y+2,w-9,2,0x0d202c,a*.8);body(x+3,y-2,w>>1,2,0x07111a,a);}
  // tongues that lick ahead, and what is drawn in
  if(!still)for(let i=0;i<9;i++){const u=t*1.1+i*.111,q=u%1,y=top+14+((i*47+Math.floor(u)*29)%240),w=Math.round((10+(i%3)*7)*Math.sin(q*Math.PI));fx.rect(X,y,w,2,0x0d202c,.85);fx.rect(X,y+2,w>>1,1,0x0d202c,.7);fx.rect(X+w,y,2,1,0x3b4b58,.9);}
  if(c.touch){const q=.5+.5*Math.sin(t*14);for(let i=0;i<14;i++)fx.rect(cx+480-i*3,top,3,280,0x4a1a18,(.2+.14*q)*(1-i/14));}   // (at the side still open: the other is the dark itself)
  fx.style(FX_ADD);
  if(c.touch)for(let i=0;i<7;i++){const q=(t*2.2+i*.143)%1;fx.rect(Math.round(hx-4-q*46),Math.round(hy+2-((i*5)%9)-q*(i%3)*5),2,1+(i&1),i%2?0xebad6d:0xffe6ad,.95*(1-q));}   // the fire torn off the lantern
  if(!still)for(let i=0;i<18;i++){const q=(t*1.1+i*.0556)%1,y=top+10+((i*53)%256),x=X+6+Math.round((1-q)*(1-q)*(30+(i%5)*9));fx.rect(x,Math.round(y+Math.sin(i+q*4)*3),q>.6?3:2,1,i%3?0x5f8c80:0xa5d7bd,.75*q);}
}
/** (v3.9) The far lighthouses that answer the one who passes: small fires beyond the roots. Where the window was opened
 *  only the three relit ones do. */
export function drawAnswers(r,room,t,ages,open){
  const fx=r.fx,cx=Math.floor(r.camera.x);fx.style(FX_FAR);
  for(const [i,ax] of room.answers.entries()){
    if(open&&i!==1)continue;
    const x=Math.round(cx+290+(ax-cx-240)*.4),y=58+((i*37+room.way*19)%46),age=ages[i];
    if(x<cx-10||x>cx+490)continue;
    if(age<0){fx.rect(x,y,2,3,0x3b6664,.8);continue;}
    const k=Math.min(1,age/.35);
    fx.rect(x-1,y-1,4,5,0xe8c788,.5*k);fx.rect(x,y,2,3,0xfff4c2,k);fx.rect(x-6,y+1,14,1,0xffe6ad,(.3+.12*Math.sin(t*3+i))*k);fx.rect(x,y-5,2,13,0xffe6ad,.28*k);
    if(age<1.1){drawArcs(r,x+1,y+1,6+Math.round(age*34),0xffe6ad,.8*(1-age/1.1),Math.floor(age*10));fx.style(FX_FAR);}
  }
}
/** (v3.9) The home beacon on the night it was failing: a spark between two hands (age under 0), then, fed again, the fire
 *  that grows by what was brought (n: 1..5 cells). */
const HOME_LIGHT={x:0,y:0,color:LAMP,radius:26,intensity:1,kind:'point',name:'home-beacon',important:true};
function drawHomeFire_(r,x,y,t,age,n){
  const b=r.batch,cy=y-55;
  if(age>=.9){                                                       // settled: the garden's own beacon, with a flame over it as tall as what was brought
    drawBeacon(r,x,y,t,['leaf','tide'],true);const h=5+n*2+(Math.floor(t*7)%2);b.style(styles.glow);
    b.rect(x-3,cy+5-h,6,h,0xffc782);b.rect(x-2,cy+4-h,4,h,0xffe6ad);b.rect(x-1,cy+2-h,2,h,0xfffbe8);
    HOME_LIGHT.radius=70+n*16;HOME_LIGHT.intensity=.5+n*.14;HOME_LIGHT.x=x;HOME_LIGHT.y=cy;r.addLight(HOME_LIGHT);return;
  }
  b.style(styles.glow);
  if(age<0){                                                         // the lantern room is cold: what is left of the fire is in his hands (drawIanPerson)
    r.fx.style(FX_ADD);for(let i=0;i<2;i++){const p=(t*.5+i*.5)%1;r.fx.rect(x+(i?1:-1),Math.round(cy-3-p*14),1,1,0x5c7b7d,.5*(1-p));}
    return;
  }else{
    const k=age/.9,h=Math.round(3+k*6);b.rect(x-3,cy+4-h,6,h,0xffc782);b.rect(x-2,cy+4-h,4,h-1,0xffe6ad);b.rect(x-1,cy+3-h,2,h-1,0xfffbe8);
    HOME_LIGHT.radius=40+k*(90+n*14);HOME_LIGHT.intensity=1.1+k*1.2;
  }
  HOME_LIGHT.x=x;HOME_LIGHT.y=cy;r.addLight(HOME_LIGHT);
}
export const drawHomeFire=held(drawHomeFire_,(x,y,t,age,n)=>[x,y]);
/** A hanging lantern of the long night: an ember that breathes while it is out, a flame once it is kindled. */
function drawLamp_(r,lamp,lit,t,i,dx=0,dim=false){
  const b=r.batch,x=lamp.x+dx,y=lamp.y;                             // dx: how far the lantern hangs from rest (it swings when struck)
  if(lit&&dim){b.style(styles.lampEmber);b.rect(x-1,y+1,2,2,Math.floor(t*5+i)%2?0xb86b42:0x7a5632);r.addLight(lamp);}   // (v3.4: the duel's dimmed lanterns)
  else if(lit){
    b.style(styles.lampFlame);b.rect(x-1,y-2+(Math.floor(t*6+i)%2),2,3,0xfff4c2);b.rect(x-1,y+1,2,2,0xffd27a);
    r.addLight(lamp);
  }else if(Math.floor(t*1.6+i*1.3)%3){b.style(styles.lampEmber);b.rect(x-1,y+1,2,2,0x7a5632);}
}
export const drawLamp=held(drawLamp_,(lamp,lit,t,i,dx,dim)=>[lamp.x,lamp.y+4]);
/** The gloom moth: a torn cloak with one eye. It folds before it strikes, when a new light stuns it, and while it sits
 *  by a curtain of the mint hill. */
function drawGloom_(r,e,t){
  if(e.state==='gone'||e.state==='away')return;
  const folded=e.state==='fold'||e.state==='stun'||e.state==='sit',E=eased(e,t,e.state,e.state==='sit'?'s':folded?'c':'w',e.state==='sit'?SPR.GLOOM_S:folded?SPR.GLOOM_C:SPR['GLOOM'+beatOf(t,e.state==='charge'?20:13,e.phase)],e.face<0),sprite=E[0];
  const solid=e.flash>0?styles.flash:e.state==='sit'?styles.gloomSit:styles.sprite;
  if(e.state==='form'&&Math.floor(t*10)%2)return;                    // re-forming: it flickers in
  const x=Math.round(e.x),y=Math.round(e.y);
  drawRuns(r.batch,sprite,x,y+10,E[1],solid,(e.state==='stun'&&Math.floor(t*4)%2)||(e.state==='sit'&&(t*.7+e.phase*.37)%1<.12)?styles.sprite:styles.gloomEye);   // (one that sits only blinks)
  // the harsh night: a moth that has struck once carries gold at its wing tips until the blade finds it (its next
  // touch takes two hearts)
  if(e.marked){
    r.fx.style(FX_ADD);const up=folded?6:sprite===SPR.GLOOM_A?-9:sprite===SPR.GLOOM_M?-6:0,far=folded?5:12,p=Math.floor(t*6)%3?.95:.6;
    for(const s of [-far-1,far-1]){r.fx.part(x+s,y+up,2,2,0xffe6ad,p);r.fx.part(x+s,y+up+2,2,2,0xebad6d,p*.5);}
  }
  // what the dark cannot hide: the eye flares while it folds to strike, and the strike leaves a short wake
  if(e.state==='fold'){r.fx.style(FX_ADD);r.fx.star(x-1,y,2+(Math.floor(t*16)%2)*2,0x8af0e0,.9,2);}
  if(e.state==='charge'){
    r.fx.style(FX_ADD);
    const l=Math.hypot(e.vx,e.vy)||1,ux=e.vx/l,uy=e.vy/l;
    for(let k=1;k<4;k++)r.fx.rect(Math.round(x-ux*k*6),Math.round(y-uy*k*6),2,2,0x8af0e0,.5-k*.12);
  }
}
export const drawGloom=held(drawGloom_,(e,t)=>[e.x,e.y]);
/** (v5.5) The dry wings under the shut window: they come out of the dark of both sides, hang themselves up on its bars, and
 *  stay the night. `at`: the middle of the window. The frost behind them gives a little light, or they were black on black. */
const WING={x:0,y:0,face:1,flash:0,phase:0,state:'orbit',vx:0,vy:0},PANE_LIGHT={x:0,y:0,color:hexToLinear(0x7fb8a8),radius:120,intensity:.35,kind:'spark',gi:0,name:'frost-pane'};
export function drawFlock(r,at,age,gone,t){
  let n=0;
  for(let i=0;i<WINGS;i++){
    const w=wingAt(i,age,gone);if(!w)continue;n++;
    WING.x=at[0]+w.x;WING.y=at[1]+w.y;WING.face=w.face;WING.phase=i*1.7;WING.state=w.sit?'sit':'orbit';drawGloom(r,WING,t);
  }
  if(n){PANE_LIGHT.x=at[0];PANE_LIGHT.y=at[1]-20;PANE_LIGHT.intensity=.35*n/WINGS;r.addLight(PANE_LIGHT);}
}
/** What each room does by itself: the fall from the broken channel, light through the greenhouse glass. */
export function drawRoomFx(r,room,t,dark=0,asleep=false,age=-1){
  const ph=Math.floor(t*12);
  // (v4.6: in the first journey the fall comes from the far end of the broken span, down into the stream it feeds)
  const X=room.works?487:345,foot=room.works?276:306;
  if(room.theme==='aqueduct'&&asleep){
    // while the room sleeps in the long night the channel only drips
    const b=r.batch;b.style(styles.trickle);b.rect(X+1,131,2,foot-129,0x3f7f7a);
    for(let y=131;y<foot;y+=14){const k=(((y/14)|0)*3+ph)%7;if(k<2)b.rect(X+1,y,1,5,0x8fd0c2);}
  }else if(room.theme==='aqueduct'){
    const b=r.batch,third=Math.round((foot-129)/3);
    b.style(styles.water);b.rect(X,131,4,third,0x4f9a94);b.rect(X-1,131+third,6,third,0x4f9a94);b.rect(X-2,131+third*2,8,foot+2-131-third*2,0x4f9a94);
    b.style(styles.foam);
    for(let y=131;y<foot;y+=7){const i=(y/7)|0,k=(i*i*3+i*5+ph)%7;if(k<2)b.rect(X+(k?2:0),y,2,6,0xcfeede);else if(k===4)b.rect(X+2,y,1,5,0x8fd0c2);}
    for(let i=0;i<7;i++){const k=(ph+i*3)%8;if(k<6)b.rect(X-9+i*4-(k>>1),foot-k,2,2,0xcfeede);}
    b.rect(X-6,foot+1,16,2,0xcfeede);b.rect(X-3,foot-1,10,2,0x8fd0c2);
  }
  if(room.theme==='canopy'){
    r.fx.style(FX_AIR);
    // by day it is sun through the glass; while the room sleeps in the long night it is thin, cool moonlight
    // ... and when the room wakes the three columns flare gold once, in held steps
    const flare=age>=0&&age<1.6?1+2*(1-Math.floor(age/1.6*6)/6):1;
    const a=(.03+((ph>>2)%2)*.004)*(1-.72*dark)*flare,c=flare>1?0xffe6ad:dark>.3?0xbcdcd6:0xe8f2c2;
    r.fx.band(250,0,180,FLOOR,38,70,c,a*.45);r.fx.band(520,0,438,ROOM_HEIGHT-12,48,82,c,a*.45);r.fx.band(720,0,650,FLOOR,34,66,c,a*.45);
    r.fx.band(250,0,180,FLOOR,22,46,c,a*.7);r.fx.band(520,0,438,ROOM_HEIGHT-12,30,56,c,a*.7);r.fx.band(720,0,650,FLOOR,18,42,c,a*.7);
  }
}
const FX_FAR={blend:'add',lit:false,z:.6},WALL_P=.72,BLOOMS=new Map();
/** Where the blooms of a woken room stand: a few per stretch of ground, fixed by the room's seed. */
function bloomsOf(room){
  let list=BLOOMS.get(room);
  if(!list){
    list=[];const random=rng(room.seed*53+9);
    for(const g of geometry(room))if(g.kind==='ground')for(let x=g.x+18+Math.floor(random()*30);x<g.x+g.w-18;x+=52+Math.floor(random()*60))list.push(x,g.y,Math.floor(random()*3));
    BLOOMS.set(room,list);
  }
  return list;
}
const SPILL=[[352,3],[446,2],[458,4]];
/**
 * A room that is awake does something of its own (v2.1; the seven events are Gemini's, and v2.2 gives each the weight
 * Gemini asked for after seeing them at 1x): the rose window sends out light, the basin runs over, the dew jars light
 * in turn, the fall swells, the bell rings, the wheel turns. `age` is the seconds since it woke (large when it was
 * awake already); under 0 nothing is drawn. `dawn` (0..1) is the morning after the long night: warm air under the
 * ceiling in every room, and the rose window lit. Setpieces live on the wall layer, so their px are followed at that
 * layer's parallax; everything here is unlit fx or small emissive marks.
 */
export function drawWake(r,room,t,age,dawn=0){
  const T=room.theme,fx=r.fx,b=r.batch,cx=Math.floor(r.camera.x),cy=Math.floor(r.camera.y);
  const ox=drift(r.camera.x,WALL_P),oy=drift(r.camera.y,WALL_P),ph=Math.floor(t*12);
  if(dawn>0){
    // The morning itself is the room's light (dawnEnvironment: a warm key and warm haze). Flat bands of colour over
    // the wall were tried and read as stickers through the palette snap; only the rose window takes a little light.
    fx.style(FX_FAR);
    if(T==='atrium'){
      const x=500+ox,y=137+oy;
      fx.ring(x,y,72,72,0xffe7b3,.07*dawn);
      for(let i=0;i<3;i++)fx.band(x-18+i*22,y+10,x-150+i*46,FLOOR,12,30,0xffe7b3,.04*dawn);
    }
  }
  if(age<0)return;
  // blooms open along the ground and stay open
  const list=bloomsOf(room),open=Math.min(1,age/.5);
  b.style(styles.bloom);
  for(let k=0;k<list.length;k+=3){
    const x=list[k],y=list[k+1],c=list[k+2]?0xe8c788:0xb7d48e;
    if(open<1)b.rect(x,y-3,2,2,c);else{b.rect(x-1,y-4,4,2,c);b.rect(x,y-5,2,1,0xfff4c2);}
  }
  fx.style(FX_FAR);
  if(T==='atrium'){
    const x=500+ox,y=137+oy;
    if(age<1.8){
      const k=age/1.8,len=Math.round((24+62*k)/4)*4,turn=Math.floor(age*6)*.09;
      for(let i=0;i<12;i++){const a=i*Math.PI/6+.13+turn,c=Math.cos(a),s=Math.sin(a);fx.band(x+c*12,y+s*12,x+c*len,y+s*len,2,6,i%2?0xffd9a0:0xffe6ad,.38*(1-k*.6));}
    }
    if(age<.9){const k=age/.9;for(let i=0;i<3;i++)fx.band(x+58+i*26,y-74,x+150+i*30,y+84,8,10,0xffe8b0,.11*(1-k));}   // three rays break out of the circle
    fx.ring(x,y,18,18,0xfff2c6,.13);fx.ring(x,y,10,10,0xfff2c6,.16);     // what stays: a warm heart in the glass,
    fx.ring(x,y,79,2,0xffe6ad,.15+(Math.floor(t*1.5)%2)*.05);          // gold round it, and its glint in the pool
    fx.rect(462+((ph>>2)%3)*4,277,64,1,0xffe6ad,.22);
  }
  if(T==='garden'){
    const grow=Math.min(1,age/1.6),h=Math.round(108*grow/4)*4,by=150+oy;
    // the water stands at the brim: glints along it, never one ruled bar (Gemini: bar and streams read as a goalpost)
    for(let i=0;i<13;i++){const g=(i*5+(ph>>2))%7;if(g<5)fx.rect(338+ox+i*9+(g&1),by-3,3+g,g<2?2:1,0xb8e8d8,age<1.6?.6:.38);}
    for(let k=0;k<3;k++){
      if(k===1&&age>1.6)continue;                                      // the middle spill is the overflow of the first moment
      const sx=SPILL[k][0]+ox,w=SPILL[k][1];
      // a soft sheet with a broken thread of light running down it, down to where it lands (the two over the gap fall on into it)
      const hh=grow>=1&&k?h+36:h;
      for(let y=0;y<hh;y+=6){
        const seg=(y/6)|0,q=(seg*3+ph)%5,mx=sx+((seg+k*2+(ph>>3))%4===0?1:(seg+k)%5===0?-1:0);          // it wavers a px here and there
        if((seg*7+k*3+(ph>>2))%9===0)continue;                                                           // and breaks
        fx.rect(mx,by+y,w,6,0x8fd0c2,.2);
        if(q<3)fx.rect(mx+(w>>1),by+y,1,q?4:6,0xe6fff6,.5);else if(q===3)fx.rect(mx,by+y,w,3,0xcfeede,.26);
      }
      if(grow>=1){const s=(ph>>1)%3;fx.rect(sx-5+s,by+hh-2,w+10,2,0xe6fff6,.4);fx.rect(sx-3,by+hh-5-s,w+6,2,0xcfeede,.28);fx.rect(sx-8+s*2,by+hh-4,2,2,0xcfeede,.25);fx.rect(sx+w+4-s,by+hh-6,2,2,0xcfeede,.25);fx.rect(sx-11+s*3,by+hh-1,3,1,0xcfeede,.2);fx.rect(sx+w+7-s*2,by+hh-2,3,1,0xcfeede,.2);}   // where it lands: a low mist
    }
  }
  if(T==='archive'){
    for(let k=0;k<8;k++){
      if(age<k*.12)continue;                                           // left to right, one after another
      const x=140+12+(k%4)*39+15+ox,y=72+12+(k<4?0:2)*46+24+oy,p=Math.floor(t*2+k)%3;
      // the niche fills with its jar's light: a small heart and dotted rings round it (v2.10, after Gemini twice: one
      // flat disc of amber read as a sticker through the palette snap, even rings as a bullseye)
      fx.ring(x+1,y+1,3,3,0xd8b86a,.2+p*.05);
      for(let j=0;j<8;j++){const a=j*Math.PI/4+k*.4+(p?.2:0);fx.rect(Math.round(x+1+Math.cos(a)*6),Math.round(y+1+Math.sin(a)*6),2,2,0xd8b86a,.12);if(j%2===p%2)fx.rect(Math.round(x+1+Math.cos(a+.39)*10),Math.round(y+1+Math.sin(a+.39)*10),1,1,0xd8b86a,.14);}
      fx.rect(x,y,2,3,0xffe6a3,.95);
    }
    if(age>1.2){const k=Math.min(1,(age-1.2)/.5),top=FLOOR-26-Math.round(44*k/4)*4;fx.style(FX_AIR);fx.band(250,FLOOR-26,250,top,11,23,0xfff4c2,.05);fx.band(250,FLOOR-26,250,top,5,11,0xfff4c2,.09);fx.style(FX_FAR);}
  }
  if(T==='aqueduct'){
    b.style(styles.water);b.rect(343,131,2,60,0x4f9a94);b.rect(349,131,2,60,0x4f9a94);   // the fall runs wider than it did
    fx.style(FX_AIR);
    const m=Math.floor(t/.3)%2,off=Math.floor(t*90)%24;
    fx.rect(338-m*2,301,18+m*4,3,0xd6f7ee,.55);fx.rect(341,297+m,12,4,0xd6f7ee,.3);      // mist where it lands
    for(let y=131+off;y<300;y+=24)fx.rect(346+((y>>3)%3),y,1,7,0xffffff,.45);          // and streaks falling inside it
    if(age<1.5)for(let i=0;i<9;i++){const k=age/1.5-i*.05;if(k>0&&k<1)fx.rect(Math.round(347+(i-4)*7*k),Math.round(306-56*Math.sin(k*Math.PI)),2,2,0xcfeede,.7*(1-k));}
    fx.style(FX_FAR);
  }
  if(T==='belfry'){
    const x=(room.hangs??528)+ox,y=90+oy;
    // three tolls, each two waves .22 s apart, as broken arcs that stop at the stone (v2.10: unbroken circles round
    // the bell read as a targeting mark: Gemini's review of v2.9)
    if(age<2.6)for(let n=0;n<3;n++)for(let k=0;k<2;k++){const a=age-n*.75-k*.22;if(a>0&&a<.8){const q=Math.floor(a/.8*8)/8;drawArcs(r,x,y,14+70*q,0xffe2a8,.6*(1-q)*(1-n*.25),n+k);}}
    const p=age<.25?.75:age>3.4?.22+(Math.floor(t*1.2)%3)*.07:0;     // the crack flashes, then (once the bell hangs still) keeps a little light
    if(p){const c=age<.25?0xfff0c2:0xffe6ad;fx.rect(x+3,y-24,1,10,c,p);fx.rect(x+4,y-14,1,10,c,p);fx.rect(x+3,y-4,1,12,c,p);fx.rect(x+5,y+8,1,14,c,p);}
  }
  if(T==='depths'){
    const x=400+ox,y=236+oy,a0=-Math.floor(t*10)/10*.14;                // the wheel turns: 8 degrees a second, against the clock
    fx.ring(x,y,67,2,0x6aa094,.4);
    for(let i=0;i<4;i++){const a=a0+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);fx.band(x+c*12,y+s*12,x+c*58,y+s*58,2,2,0x6aa094,.42);}
    for(let i=0;i<12;i++){const a=a0+i*Math.PI/6,u=(t/.45+i/12)%1;fx.rect(Math.round(x+Math.cos(a)*66),Math.round(y+Math.sin(a)*66+u*9),2,2,0xc6f0e4,.8*(1-u));}
    if(age<2.2)for(let i=0;i<12;i++){const k=age*1.3-i*.07;if(k>0&&k<1)fx.rect(Math.round(x+Math.cos(i*.52)*(34+50*k)),Math.round(y-24+Math.sin(i*.52)*24*k+64*k*k),2,2,0xcfeede,.7*(1-k));}
    for(let i=0;i<3;i++)fx.rect(x-52+i*47,y+46+((ph+i*4)%10)*2,1,5,0x8fd0c2,.4);
  }
}
/** The stone of the night's words: a small rune that can be found in the dark. */
/** (v4.5, decision 0035) The one sign of what the keeper has not read or heard yet, on a stone, over an echo and by a memory
 *  alike: dew. Pale grains rise off it one after another, and nothing gold (gold is light one can carry: the design bot). */
const DEW=[0x6ea692,0x8fc6ad,0xc9ecd6,0xe6fff0];
const DEW_X=[-1,1,0];
function drawDew_(r,x,y,t,a=1,spread=5){
  const fx=r.fx;fx.style(FX_ADD);
  for(let k=0;k<3;k++){
    const p=((t+k*.9)%2.7)/2.7,q=Math.floor(p*9)/9,gx=Math.round(x)+DEW_X[k]*spread-(k===1?1:0)+(Math.floor(t*1.2+k)%2);
    fx.rect(gx,Math.round(y)-Math.round(q*16),2,2,DEW[q<.5?3:2],a*(q<.12?.5:1-q)*.85);
  }
}
export const drawDew=held(drawDew_,(x,y,t,a,spread)=>[x,y]);
/** What was written down in the garden stands on a stone (v4.5: until now the words had no stone at all). Not read yet, its
 *  three lines breathe pale light and give off dew; read, they lie cut in the stone, dark and quiet. In the wall's grain:
 *  2 px blocks, lit from the upper left, no outline, moss at the foot of it. */
const STELE=['....aaaaa...','..aaabbbbb..','.aabbbbbbbc.','.abbbbbbbbcc','abbbbbbbbbc.','abbbbbbbbbcc','abbbbbbbbbbc','abbbbbbbbbbc','bbbbbbbbbbcc','bbbbbbbbbbcc','bbbbbbbbbbcc','cbbbbbbbbbcc'];
// a drop with an eye in it, and two short lines under it, never the same length: [x, y, w, h] from the top left of the face
const SIGIL=[[10,4,4,2],[8,6,2,4],[14,6,2,4],[10,10,4,2]],LINES_CUT=[[[6,14,4,2],[12,14,6,2],[8,18,8,2]],[[6,14,8,2],[16,14,2,2],[6,18,4,2],[12,18,2,2]],[[8,14,8,2],[6,18,2,2],[10,18,6,2]]];
const MARKS=LINES_CUT.map(l=>[...SIGIL,...l]),STELE_INK={a:STONE[9],b:STONE[7],c:STONE[4]};
const STELE_LIGHT={x:0,y:0,color:hexToLinear(0xa5d7bd),radius:44,intensity:0,kind:'point',name:'stele',gi:0};
const MOSS_AT=[[-2,8,4,7],[6,4,2,5],[14,8,2,6],[18,8,4,5]];
function drawStele_(r,x,y,t,read=false,near=0,seed=0,cover=MOSS,bare=false){
  if(x+30<r.camera.x||x-30>r.camera.x+480)return;
  const b=r.batch,x0=Math.round(x)-12,y0=Math.round(y)-24+(bare?3:0);
  if(!bare){                                                         // (the two seals' own pedestals carry their words themselves)
    const ink=STELE_INK;b.style(styles.stele);
    for(let j=0;j<STELE.length;j++)for(let i=0;i<12;){const c=STELE[j][i];if(c==='.'){i++;continue;}let n=1;while(i+n<12&&STELE[j][i+n]===c)n++;b.rect(x0+i*2,y0+j*2,n*2,2,ink[c]);i+=n;}
    b.rect(x0+6,y0+2,4,2,cover[Math.min(cover.length-1,6)]);
    for(const [dx,w,h,k] of MOSS_AT)b.rect(x0+dx,y-h,w,h,cover[Math.min(cover.length-1,k)]);
  }
  // the light goes up and down as a breath does, in held steps; close by it is a step fuller
  const breath=read?0:Math.max(near>.5?1:0,Math.floor((.5-.5*Math.cos(t*Math.PI*2/3.2))*2.99)),marks=bare?SIGIL:MARKS[seed%3];
  b.style(read?styles.stele:styles.steleInk);
  for(let i=0;i<marks.length;i++){const m=marks[i];b.rect(x0+m[0],y0+m[1],m[2],m[3],read?STONE[4]:DEW[Math.max(0,Math.min(3,breath-(i<4?0:1)))]);}
  if(read)return;
  const f=r.fx;f.style(FX_ADD);f.rect(x0+6,y0+4,12,8,0x6ea692,.04+.02*breath);f.rect(x0+8,y0+2,8,12,0x6ea692,.03+.02*breath);
  STELE_LIGHT.x=x;STELE_LIGHT.y=y-16;STELE_LIGHT.intensity=.1+.05*breath;r.addLight(STELE_LIGHT);
  drawDew(r,x-1,y0-1,t+seed,1,7);
}
export const drawStele=held(drawStele_,(x,y,t,read,near,seed,cover,bare)=>[x,y]);
/** The dawn the keeper calls at the end of the long night (the finale blends the room's light toward it). */
export function dawnEnvironment(room){
  // (v5.0) the morning reaches the home rooms; what lies under them keeps its own dusk, and the glass over them its own cold light
  if(room.deep||room.path||room.high)return environment(room,!!room.high,true,0);
  const e=environment(room,true,true,0);
  e.sky={top:[.06,.11,.12],bottom:[.24,.28,.20]};e.sun.color=hexToLinear(0xffe6ad);e.sun.intensity=1.15;e.shafts.intensity=.36;
  e.fog={...e.fog,near:[.03,.032,.024],far:[.105,.09,.058]};          // warm haze on the far planes against the cool stone near by
  return e;
}
/** (v5.10) Light that stands in an opening: it was one flat wedge with a ruled end. Now it is soft at its sides, dies out along its length
 *  in many short steps, and rays of their own width and length stand in it, each breathing by itself. From (x, y0) to y1. */
function lightWell(fx,x,y0,y1,w0,w1,c,a,t,seed){
  const L=y1-y0;fx.style(FX_AIR);
  for(let i=0;i<12;i++){const q=1-i/12*.86,w=w0+(w1-w0)*q,s=1-(i%3)*.17;fx.band(x,y0,x,y0+L*q,w0*s,w*s,c,a/12*(.7+i*.05));}
  for(let k=0;k<5;k++){
    const u=((k*37+seed*7)%100)/100-.5,h=.55+((k*53+seed)%45)/100,w=2+(k*3+seed)%4,b=.6+.4*Math.sin(Math.floor(t*4)/4*(.7+k*.13)+k*2);
    for(let j=0;j<3;j++){const q=h*(1-j*.27);fx.band(x+u*w0*.86,y0,x+u*(w0+(w1-w0)*q)*.9,y0+L*q,w,w*1.5,c,a*.16*b);}
  }
}
/** The ways out of a room, live (v3.6): light that rises out of a hole that leads down and falls from a shaft that leads
 *  up, light at an open side; a sluice while it is shut, and the two chevrons of a way that wants the wings. */
export function drawWays(r,room,pits,t,can,dark=0,shut=null){
  const fx=r.fx,b=r.batch,k=1-dark*.62,warm=room.theme==='canopy'||room.theme==='belfry',c=warm?0xe6cf95:0xbbe4ce,ph=Math.floor(t*8);
  for(const p of pits)if(p.way&&!(shut&&shut(p))){
    const m=p.x+p.w/2,a=(.085+((ph>>2)%2)*.008)*k;
    lightWell(fx,m,ROOM_HEIGHT,FLOOR-74,p.w-6,p.w*.62,c,a*2.1,t,p.x);
    fx.style(FX_ADD);                                                  // and the shaft itself is lit from below: a way is bright inside, a choked hole is not
    for(let i=0;i<8;i++){const y=FLOOR+(i?i*6:-1),q=Math.max(0,5-i)*2;fx.rect(p.x+1+q,y,p.w-2-q*2,ROOM_HEIGHT-y,c,.005*k);}
    for(let i=0;i<6;i++){const q=(t*.16+i*.171)%1,x=Math.round(p.x+6+((i*37+Math.floor(p.x))%Math.max(8,p.w-12))+Math.sin(t+i*2)*2),y=Math.round(ROOM_HEIGHT-6-q*84);fx.rect(x,y,i%3?1:2,i%3?1:2,i%2?c:0xeddfb6,.75*Math.sin(q*Math.PI));}
  }
  for(const d of room.doors){
    const open=can(d);
    if(d.side==='up'){
      const m=(d.at[0]+d.at[1])/2,w=d.at[1]-d.at[0],a=(open?.075:.03)*k;
      lightWell(fx,m,-6,d.top+52,w*.6,w*1.02,c,a*2.6,t,d.at[0]);
      fx.style(FX_ADD);                                                // two chevrons: rising while the way is open, dim and still while it is not
      for(let j=0;j<2;j++){const y=Math.round(d.top+6+j*7-(open?(t*7)%7:0)),q=open?.6*(j?Math.min(1,1.2-((t*7)%7)/9):1-((t*7)%7)/8):.3;for(let i=0;i<5;i++){fx.part(Math.round(m)-1-i,y+i,2,1,c,q);if(i)fx.part(Math.round(m)-1+i,y+i,2,1,c,q);}}
    }else if(d.side!=='down'){
      const L=d.side==='left',X=x=>L?x:room.width-x;
      if(open){
        fx.style(FX_AIR);for(let i=0;i<10;i++)for(let j=0;j<4;j++){const h=34+j*13-i*(1+j*.4);fx.rect(L?i*4:room.width-(i+1)*4,Math.round(FLOOR-h),4,Math.round(h),c,(.034-i*.0034)*k);}
        fx.style(FX_ADD);for(let i=0;i<3;i++){const q=(t*.2+i*.34)%1;fx.rect(Math.round(X(4+q*34)),FLOOR-18-i*17,2,1,c,.6*Math.sin(q*Math.PI));}
      }else if(!d.dawn){                                   // the sluice: bronze bars from the ceiling to the floor
        const x0=L?4:room.width-16;b.style(styles.prop);
        for(let i=0;i<3;i++){b.rect(x0+i*5,0,2,FLOOR,0x5b6e5e);b.rect(x0+i*5,0,1,FLOOR,0x8eaa8a);}
        for(const y of [30,70,110,150,186,222,262])b.rect(x0-2,y,16,3,0x6d5b34);
        b.style(styles.glow);b.rect(x0+4,204,4,4,0x5b8ea0);b.rect(x0+5,203,2,6,0x7fb2b0);
      }
    }
  }
}
/** The legs of a beetle under its body: [from its middle, px, how light] (facing right). They step by the ground it covers: a
 *  foot that is down stays on its px while the body goes over it, 4 units, then it is lifted and set down ahead. The knee stands out behind. */
const HIPS={crawler:[[-13,.18],[-5,.5],[1,.18],[8,.5]],shell:[[-15,.18],[-8,.5],[1,.18],[7,.5]]};
function drawWalk(r,kind,x,footY,flip,wide,rows,style){
  const b=r.batch.raw,dir=flip?-1:1,X=RX(x),Y=RY(footY),h=Math.round(rows*PER)+3,ramp=kind==='shell'?STONE:BRONZE,W=kind==='shell'?5:4;b.style(style);
  for(const [i,[hip,c]] of HIPS[kind==='shell'?'shell':'crawler'].entries()){
    const p=((x*dir/11+i*.37)%1+1)%1,down=p<.625,off=(down?3-p*11:(p-.625)/.375*7-4)*PER,lift=down?0:2,x0=X+dir*Math.round(hip*wide),n=h-lift,col=k=>ramp[Math.round((c+k)*(ramp.length-1))];
    for(let j=0;j<n;j++){const q=n>1?j/(n-1):1,X1=x0+dir*Math.round(off*q-3*Math.sin(q*Math.PI)),w=j<n-2?W-(q>.5?1:0):W+1;b.rect(dir<0?X1-w+1:X1,Y-h+j,w,1,col(j<n-2?0:.14));}
  }
}
/** A creature of the garden. The tells (v3.6): it hops under a mark when it has seen the keeper; folded and drawn back,
 *  its eye flares, before it throws itself; spent, its eye is out. */
function drawEnemy_(r,e,t){
  if(e.hp<=0)return;
  const S=e.state,low=S==='windup'||S==='lunge',solid=e.flash>0?styles.flash:styles.sprite;
  if(e.kind==='pod'){drawPod(r,e,t,solid);return;}
  if(e.kind==='bellow'){drawBellow(r,e,t,solid);return;}
  if(e.kind==='dart'){drawDart(r,e,t,solid);return;}
  if(e.kind==='skim'){drawSkim(r,e,t,solid);return;}
  if(e.kind==='hang'){drawHang(r,e,t,solid);return;}
  if(e.kind==='mole'){drawMole(r,e,t,solid);return;}
  const fwd=e.fly&&low?Math.sign(e.vx)||1:e.face,glow=S==='rest'?styles.sprite:styles.spriteGlow;let x=e.x,y=e.fly?e.y+9:e.y;
  const body=e.fly?SPR['MOTH'+(low?'_C':beatOf(t,S==='chase'?20:S==='notice'?24:S==='rest'?9:13,e.phase))]:e.kind==='shell'?SPR.SHELL_T:SPR.CRAWLER_T;
  const E=eased(e,t,S,e.fly&&low?'c':'w',body,fwd<0),q=E[2],arc=(n,s)=>-Math.round(n*Math.sin(Math.min(1,q/s)*Math.PI));
  if(S==='flip'){                                                     // thrown over, then on its back, legs going, until the last moment it rocks to get up
    const up=e.timer<.35&&Math.floor(t*20)%2;drawRuns(r.batch,q<.06?SPR.SHELL_C:Math.floor(t*9)%2?SPR.SHELL_G:SPR.SHELL_F,e.x+(up?1:0),e.y-(up?1:0)+arc(7,.2),fwd<0,solid,styles.sprite);return;
  }
  // drawn back as it folds, thrown forward as it goes, and it comes to rest where it is
  x+=S==='windup'?-4*fwd*Math.min(1,q/.1)+(e.timer<.15&&Math.floor(t*30)%2?1:0):S==='lunge'?fwd*(-4+6*Math.min(1,q/.06)):S==='rest'&&E[3]==='lunge'?2*fwd*(1-Math.min(1,q/.1)):0;
  if(S==='notice')y+=arc(3,.2);
  if(e.fly)drawRuns(r.batch,E[0],x,y,E[1],solid,glow);
  else{
    if(S==='lunge')y+=arc(3,FOE.ground.lungeFor);
    // how far its body is let down on its legs, px: it folds in three drawings, and spent it heaves
    const sink=S==='windup'?q<.04?1:q<.08?2:3:S==='lunge'?3:S==='rest'?(q<.08&&E[3]==='lunge'?2:e.timer<.12?0:1+Math.floor(t*3)%2):S==='chase'&&E[3]==='flip'&&q<.12?2:0;
    if(sink===3)drawRuns(r.batch,SPR[(e.kind==='shell'?'SHELL':'CRAWLER')+(S==='lunge'?'_L':'_C')],x,y,fwd<0,solid,glow);
    else{
      const X=Math.round(x),bob=!sink&&(S==='walk'||S==='chase')&&((X%8)+8)%8>3?1:0;
      drawWalk(r,e.kind,X,Math.round(y),E[1],E[0].w/body.w,3-sink+bob,solid);drawRuns(r.batch,E[0],X,y+sink-bob,E[1],solid,glow);
    }
  }
  const X=Math.round(x),Y=Math.round(y);
  if(S==='notice'){
    noticed(r,X,Y-(e.fly?34:33)-(e.timer>.22?3:0));
  }
  if(S==='windup'){r.fx.style(FX_ADD);const at=eyeOf(e.fly?SPR.MOTH_C:e.kind==='shell'?SPR.SHELL_C:SPR.CRAWLER_C);r.fx.star(X+fwd*at[0],Y+at[1],2+(Math.floor(t*16)%2)*2,0xe65c3e,.95,2);if(e.fly){const l=Math.hypot(e.vx,e.vy)||1;for(let k=2;k<5;k++)r.fx.rect(Math.round(X+e.vx/l*k*4),Math.round(Y-6+e.vy/l*k*4),2,2,0xe65c3e,.6);}}
  if(S==='lunge'){r.fx.style(FX_ADD);const l=Math.hypot(e.vx,e.vy)||1;for(let k=1;k<4;k++)r.fx.rect(Math.round(X-e.vx/l*(6+k*6)),Math.round(Y-5-e.vy/l*(4+k*6)),e.fly?2:6,2,0xebad6d,(e.fly?.75:.6)-k*.14);}
}
/** (v5.7, docs/decisions/0050) The water skimmer: low and long, oars for legs; it draws itself flat, and goes. */
function drawSkim(r,e,t,solid){
  const S=e.state,X=Math.round(e.x),f=e.face,fx=r.fx,fold=S==='windup'||S==='lunge',step=Math.floor((S==='walk'?e.x/5:t*7))&1;
  if(S==='flip'){const rock=e.timer<.35&&Math.floor(t*20)%2;drawRuns(r.batch,Math.floor(t*8)%2?SPR.SKIM_G:SPR.SKIM_F,X+(rock?1:0),e.y-(e.timer>FOE_FLIP-.08?4:0),f<0,solid,styles.sprite);return;}
  const back=S==='windup'?-Math.min(5,Math.round((.6-e.timer)*20))*f+(e.timer<.15&&Math.floor(t*30)%2?1:0):0;
  drawRuns(r.batch,S==='lunge'?SPR.SKIM_L:fold||S==='rest'&&e.timer>.7?SPR.SKIM_C:step?SPR.SKIM_B:SPR.SKIM_A,X+back,e.y,f<0,solid,S==='rest'?styles.sprite:styles.spriteGlow);
  if(S==='notice')noticed(r,X,e.y-29);
  fx.style(FX_ADD);
  if(S==='walk'||S==='notice')fx.rect(X-f*(2+Math.floor(t*3+e.phase)%4*2)-4,e.y-11,8,2,0xa5d7bd,.4);   // water on its back: the floor of the ways is as dark as it is
  if(S==='windup'){fx.star(X+f*eyeOf(SPR.SKIM_C)[0]+back,e.y+eyeOf(SPR.SKIM_C)[1],2+(Math.floor(t*16)%2)*2,0xe65c3e,.95,2);for(let k=0;k<3;k++)fx.rect(X-f*(12+k*5)+back,e.y-3-((Math.floor(t*14)+k)%3)*2,2,2,0xa5d7bd,.5);}   // water shaken off as it draws back
  if(S==='lunge')for(let k=0;k<5;k++)fx.rect(X-f*(16+k*7),e.y-2-(Math.floor(t*20)+k*2)%3*2,4,2,k%2?0x8eaa8a:0xa5d7bd,.6-k*.1);
}
/** The hung bell: something asleep in a bell on a chain. Awake it sways, and there is a light in its mouth. */
function drawHang(r,e,t,solid){
  const S=e.state,b=r.batch,X=Math.round(e.x),down=S==='stuck',sway=S==='windup'?[0,2,0,-2][Math.floor(t*14)&3]:S==='walk'&&!e.still?[0,0,1,1,0,0,-1,-1][Math.floor(t*2+e.phase)&7]:0,tall=down?16:21;
  if(S==='windup'||S==='lunge'){r.fx.style(FX_ADD);if(S==='windup'){const k=.45+.45*(1-e.timer/FOE.hang.windup);for(let q=-2;q<3;q++)if(q)r.fx.rect(X+q*6-2,Math.round(e.ground)-3,4,3,0xe65c3e,k);}}   // where it will come down
  if(S!=='lunge'&&!down||S==='lift'){                                 // the chain it hangs on
    b.style(styles.leaf);const n=Math.ceil((e.y+8-tall)/6);
    for(let k=0;k<n;k++){const y=Math.round(e.y)-tall-6-k*6,s=Math.round(sway*(1-k/n));b.rect(X-1+s,y,2,6,k%2?0x6d5b34:0x3b3420);if(k%2)b.rect(X-2+s,y+2,4,2,0x6d5b34);}
  }
  drawRuns(b,down?SPR.HANG_C:S==='walk'||S==='lift'?SPR.HANG_A:SPR.HANG_B,X+sway,e.y,false,solid,styles.spriteGlow);
  if(S==='walk'||S==='lift'){r.fx.style(FX_ADD);r.fx.rect(X-2+sway,Math.round(e.y)-5,4,2,0xd88c4a,.35+.15*Math.sin(t*2+e.phase));}   // something asleep in it: the bells of the place have none
  if(S==='windup'){r.fx.style(FX_ADD);r.fx.star(X+sway,e.y-5,2+(Math.floor(t*16)%2)*2,0xe65c3e,.9,2);}
  if(S==='lunge'){r.fx.style(FX_ADD);for(let k=0;k<4;k++)for(const s of [-9,7])r.fx.rect(X+s,Math.round(e.y)-32-k*8,2,6,0xebad6d,.55-k*.12);}
}
/** The mole: a mound that moves; then what was under it. */
function drawMole(r,e,t,solid){
  const S=e.state,X=Math.round(e.x),fx=r.fx,f=e.face,moving=!e.still&&(S==='walk'||S==='chase');
  if(S==='flip'){const rock=e.timer<.35&&Math.floor(t*20)%2;drawRuns(r.batch,Math.floor(t*8)%2?SPR.MOLE_G:SPR.MOLE_F,X+(rock?1:0),e.y,f<0,solid,styles.sprite);return;}
  if(S==='lunge'||S==='rest'){
    const q=S==='lunge'?1-e.timer/FOE.mole.lungeFor:1,up=S==='lunge'?Math.round(7*Math.sin(Math.min(1,q)*Math.PI*.8)):Math.floor(t*3)%2;
    drawRuns(r.batch,SPR.MOLE_A,X,e.y-(S==='lunge'?up:-up),f<0,solid,styles.spriteGlow);
    if(S==='lunge'){fx.style(FX_ADD);for(let k=0;k<6;k++)fx.rect(X+(k-3)*6+2,Math.round(e.y-6-q*(8+(k*5)%9)),2,2,0xebad6d,.7*(1-q*.6));}
    return;
  }
  const shake=S==='windup'?(Math.floor(t*26)%2?2:0):0,low=S==='dig'?Math.round(4*(e.timer/FOE.mole.dig)):0;
  if(S==='dig'&&e.timer>.1)drawRuns(r.batch,SPR.MOLE_D,X,e.y+1,f<0,solid,styles.sprite);
  else drawRuns(r.batch,moving&&Math.floor(t*(S==='chase'?12:5))%2?SPR.MOLE_N:SPR.MOLE_M,X+shake,e.y+1-low,f<0,solid,styles.sprite);
  const b=r.batch;b.style(styles.leaf);
  if(moving||S==='windup')for(let k=0;k<(S==='walk'?2:4);k++){const p=(t*(S==='walk'?2:5)+k*.27)%1,s=S==='windup'?(k%2?1:-1):-f;b.rect(Math.round(X+s*(10+p*9+k*2)),Math.round(e.y-2-Math.sin(p*Math.PI)*(4+k*2)),2,2,k%2?0x957752:0x785e49);}   // crumbs of earth
  if(S==='notice')noticed(r,X,e.y-20);
  if(S==='windup'){fx.style(FX_ADD);fx.star(X+shake,e.y-10,2+(Math.floor(t*16)%2)*2,0xe65c3e,.95,2);}
}
export const drawEnemy=held(drawEnemy_,(e,t)=>[e.x,e.y]);
/** The mark over the head of what has seen the keeper: a wedge and a point, in the wall's grain (v5.0: two px and more). */
function noticed(r,X,my){
  const b=r.batch;b.style(styles.dark);b.rect(X-3,my-2,6,14,0x07111a);
  b.style(styles.blade);b.rect(X-2,my,4,2,0xf7d98c);b.rect(X-2,my+2,4,2,0xebad6d);b.rect(X-1,my+4,2,2,0xe07b42);b.rect(X-1,my+8,2,2,0xe07b42);
}
/** The seed pod: it stands, swells and quivers before it spits, and hangs its head after. */
function drawPod(r,e,t,solid){
  const S=e.state,X=Math.round(e.x),flip=e.face<0,swell=S==='windup'&&e.timer<.42,shake=S==='windup'&&e.timer<.2&&Math.floor(t*30)%2?1:0;
  const spr=S==='flip'||S==='rest'&&e.timer>.75?SPR.POD_C:swell?SPR.POD_B:SPR.POD_A,sway=S==='walk'&&Math.floor(t*1.6+e.phase)%2?1:0;
  drawRuns(r.batch,spr,X+shake+sway,e.y+1,flip,e.flash>0?solid:styles.pod,styles.spriteGlow);
  if(S==='notice')noticed(r,X,e.y-36);
  if(S==='windup'){
    const fx=r.fx;fx.style(FX_ADD);fx.star(X+e.face*eyeOf(SPR.POD_B)[0],e.y+1+eyeOf(SPR.POD_B)[1],2+(Math.floor(t*16)%2)*2,0xe65c3e,.95,2);
    if(e.aim)for(let k=-2;k<3;k++)if(k)fx.rect(Math.round(e.aim[0])+k*6-2,Math.round(e.aim[1])+4,4,2,0xe65c3e,.35+.35*(1-e.timer/.6));   // where it will come down
  }
}
/** A seed in the air: hot while it flies at the keeper, mint and gold once the blade has turned it. */
function drawSeed_(r,q,t){
  const x=Math.round(q.x),y=Math.round(q.y),b=r.batch,a=q.back?0xbbe4ce:0xf7d98c,c=q.back?0xeddfb6:0xe65c3e,l=Math.hypot(q.vx,q.vy)||1;
  b.style(styles.dark);b.rect(x-3,y-3,6,6,0x07111a);b.style(styles.blade);b.rect(x-2,y-2,4,4,c);b.rect(x-1,y-2,2,2,a);
  r.fx.style(FX_ADD);for(let k=1;k<5;k++)r.fx.rect(Math.round(x-q.vx/l*(2+k*4))-1,Math.round(y-q.vy/l*(2+k*4))-1,2,2,a,.6-k*.12);
}
export const drawSeed=held(drawSeed_,(q,t)=>[q.x,q.y]);
/** (v4.0) The bellowbloom: a bladder of frosted skin on a stalk. It fills, then blows; no red in it: it hurts no one. */
function drawBellow(r,e,t,solid){
  const S=e.state,X=Math.round(e.x),flip=e.face<0,full=S==='windup'&&e.timer<.5,blow=S==='lunge',sway=S==='walk'&&Math.floor(t*1.4+e.phase)%2?1:0,shake=full&&e.timer<.2&&Math.floor(t*30)%2?1:0;
  drawRuns(r.batch,blow||S==='flip'?SPR.BELLOW_C:full?SPR.BELLOW_B:SPR.BELLOW_A,X+sway+shake,e.y+1,flip,e.flash>0?solid:styles.pod,styles.spriteGlow);
  const fx=r.fx,f=e.face;fx.style(FX_ADD);
  // at rest it already breathes, or it is one more flower in the grass (the design bot)
  if(S==='walk'||S==='rest'||S==='notice'){const q=.5+.5*Math.sin(t*2.2+e.phase);for(let k=0;k<4;k++){const a=k*Math.PI/2+.5+Math.floor(t*3)*.35,R=11+Math.round(q)*2;fx.rect(Math.round(X+Math.cos(a)*R)-1,Math.round(e.y-13+Math.sin(a)*R*.8)-1,2,2,FROST[6],.35+.35*q);}for(let k=0;k<3;k++){const p=(t*.5+k/3)%1;fx.rect(Math.round(X+Math.sin(p*6+k*2)*5),Math.round(e.y-17-p*16),2,2,FROST[7],.75*(1-p));}}
  if(S==='windup')for(let k=0;k<7;k++){const q=(t*1.9+k/7)%1,a=(k-3)*.28,d=46*(1-q)+8;fx.rect(Math.round(X+f*(8+Math.cos(a)*d)),Math.round(e.y-12+Math.sin(a)*d),4,2,FROST[6],.6*q);}
  if(blow){
    const on=Math.min(1,(.9-e.timer)*5),off=Math.min(1,e.timer*6);
    // how far it reaches, whole from the first tick, as it pushes (the balance bot): its upper edge and its end; the wind inside spreads after
    const edge=(.3+.45*(1-on))*off,hi=d=>BREATH.high+BREATH.fan*d;
    for(let d=4;d<BREATH.reach;d+=9)fx.rect(Math.round(X+f*d-(f<0?4:0)),Math.round(e.y-14-hi(d)),4,2,FROST[7],edge*.8);
    for(let y=e.y-14-hi(BREATH.reach);y<e.y-3;y+=9)fx.rect(Math.round(X+f*BREATH.reach),Math.round(y),2,4,FROST[7],edge*.8);
    for(let k=0;k<11;k++){const q=(t*1.6+k*.37)%1,d=10+q*158*on,y=Math.min(e.y-3,e.y-14+((k*17)%66/66-.62)*2*(14+.62*d)+Math.sin(t*7+k)*2),len=8+(k%3)*6;fx.rect(Math.round(X+f*d-(f<0?len:0)),Math.round(y),len,2,k%3?FROST[6]:FROST[7],.46*(1-q*.8)*off);}
    for(let k=0;k<4;k++){const q=(t*1.1+k*.25)%1;fx.rect(Math.round(X+f*(12+q*150*on)),Math.round(e.y-14+Math.sin(q*9+k*2)*14),2,2,MOSS[10],.9*(1-q)*off);}
  }
}
/** (v4.0) The glasswing: it hangs, draws its line in the red of what hurts, comes down it, and sticks with its beak in. */
function drawDart(r,e,t,solid){
  const S=e.state,X=Math.round(e.x),Y=Math.round(e.y),fx=r.fx,b=r.batch,right=S==='windup'||S==='lunge'||S==='stuck'?e.vx>=0:e.face>0,dive=S==='lunge'||S==='stuck'||S==='windup'&&e.timer<.3;
  const beat=beatOf(t,S==='lift'?20:14,e.phase),pull=S==='windup'?Math.round(3*Math.min(1,(.6-e.timer)*4)):0,l=Math.hypot(e.vx,e.vy)||1,quake=S==='stuck'&&(e.timer>1.05||e.timer<.3)&&Math.floor(t*30)%2?1:0;
  const E=eased(e,t,S,dive?'c':'w',dive?SPR.GLASS_C:SPR['GLASS'+beat],!right),sp=E[0],x=X-Math.round(e.vx/l*pull)*(S==='windup'?1:0)+quake,y=Y+9-(S==='windup'?Math.round(e.vy/l*pull):0)-(S==='stuck'?3:0);
  drawRuns(b,sp,x,y,E[1],solid===styles.flash?solid:styles.pod,styles.spriteGlow);
  if(S==='notice')noticed(r,X,Y-27);
  fx.style(FX_ADD);
  if(S==='windup'&&e.aim){                                            // the line it will take, to the place where it ends
    const L=Math.hypot(e.aim[0]-e.x,e.aim[1]-e.y),n=Math.floor(L/5),k=e.locked?1:.12+.3*(1-(e.timer-.2)/.4);
    for(let i=2;i<n;i++)if((i+Math.floor(t*14))%2)fx.rect(Math.round(e.x+e.vx/l*i*5),Math.round(e.y+e.vy/l*i*5),2,2,BRIAR[i%3?5:6],.2+.75*k);
    if(e.locked)fx.star(Math.round(e.aim[0]),Math.round(e.aim[1])-1,4+(Math.floor(t*16)%2)*2,BRIAR[6],.95,2);
  }
  if(S==='lunge')for(let k=1;k<6;k++)fx.rect(Math.round(e.x-e.vx/l*k*7),Math.round(e.y-e.vy/l*k*7),2,2,k<3?FROST[7]:FROST[5],.8-k*.13);
  if(S==='stuck'){for(let k=0;k<3;k++){const q=(t*1.3+k*.33)%1;fx.rect(X+(k-1)*5+(right?3:-3),Math.round(Y+2-q*8),2,2,IVORY[4],.8*(1-q));}if(Math.floor(t*6)%2)fx.star(X-(right?6:-6),Y-12,4,FROST[7],.8,2);}
}
/** (v4.0, the art bot) Columns of rising wind: a thin band of frost, seven streaks climbing in it and leaves riding up. */
const PANE_DAY={x:62,y:52,color:hexToLinear(0xffdc9a),radius:150,intensity:0,kind:'point',name:'the-pane',gi:0},PANE_DEEP={...PANE_DAY,color:hexToLinear(0x7fa8d8),radius:110};
const FX_VEIL={blend:'alpha',lit:false,z:.39};
export function drawPane(r,at,open,near=1,left=false){
  if(at<0){if(left)palm(r,open,false);return;}const L=open?PANE_DAY:PANE_DEEP;L.intensity=(open?1.5:.8)*Math.min(1,at/2.8);r.addLight(L);
  paneAt(r,at,open,FX_WIND,FX_VEIL,near);if(left&&at>1)palm(r,open,true);
}
export function drawWinds(r,winds,t){
  const fx=r.fx;
  for(const [x0,x1,top,bottom] of winds){
    const w=x1-x0,H=bottom-top,end=Math.min(bottom,FLOOR+10),dim=w<40?.6:1;   // (a narrow one out of a grate is as bright as the wide ones, not brighter than what it leads to)
    if(x1<r.camera.x-8||x0>r.camera.x+488)continue;
    fx.style(FX_WIND);
    // the air itself: soft at its sides and its head, and it sways; never a slab (the art bot)
    for(let y=top-14;y<end;y+=4){
      const q=(y-top)/H,head=Math.max(0,Math.min(1,(y-top+16)/44)),sway=Math.sin(y*.035+t*1.7)*3,m=(x0+x1)/2+sway;
      for(let k=0;k<5;k++){const hw=(w/2+3)*(1-k*.19)*(.72+.28*Math.min(1,(1-q)*1.6+.2));fx.rect(Math.round(m-hw),y,Math.round(hw*2),4,FROST[4],.024*head*(1+.35*Math.sin(t*3+y*.05)));}
    }
    for(let k=0;k<5;k++){                                             // threads of it that curl as they climb
      const ph=k*1.7,q0=(t*.34+k*.2)%1;for(let j=0;j<26;j++){const q=q0-j*.011;if(q<0||q>1)continue;const y=end-q*(end-top+10),x=(x0+x1)/2+Math.sin(y*.04+ph+t*.6)*(w/2-5);fx.part(2*Math.round(x/2),Math.round(y),2,2,FROST[6],.4*dim*(1-j/26)*Math.min(1,q*7)*Math.min(1,(1-q)*5));}
    }
    for(let k=0;k<6;k++){
      const v=112+(k*29)%44,q=((t*v+k*61)%(H+34))/(H+34),y=end-q*(H+34)*(end-top)/H,len=12+(k*7)%15,x=x0+3+((k*13)%Math.max(1,w-6))+Math.sin(y*.045+k)*2;
      if(y>top-8)fx.rect(Math.round(x),Math.round(y),2,Math.max(2,Math.min(len,Math.round(end-y))),FROST[k%3?6:7],.42*dim*Math.min(1,q*6)*Math.min(1,(1-q)*5));
    }
    for(let k=0;k<6;k++){const q=(t*.42+k/6)%1,y=end-q*(end-top),x=(x0+x1)/2+Math.sin(q*11+k*2)*(w/2-3);fx.rect(Math.round(x),Math.round(y),2,2,MOSS[k%2?10:9],.95*dim*Math.min(1,(1-q)*5));}
    for(let k=0;k<5;k++){const q=(t*.9+k*.2)%1;fx.rect(Math.round((x0+x1)/2+(k-2)*(w/5)*(1+q*.5)),Math.round(top-2-q*7),2,2,FROST[6],.5*(1-q));}   // it spills over at its head
  }
}
const CHIME_SPOT={x:0,y:0,color:COOL,radius:40,intensity:.8,kind:'point',name:'wind-chime',gi:0};
/** (v4.0) The five chimes. The next one breathes in the pale light of the wind and says so; one that has rung swings and keeps its light; the
 *  others are cold bronze. A thread of wind runs from the last to the next (Gemini). */
export function drawChimes(r,list,t,S,age){
  const b=r.batch,fx=r.fx;
  for(let i=0;i<list.length;i++){
    const [x,y]=list[i],now=i===S.next,rung=i<S.rung,a=age[i],sw=a<2.4?Math.sin(a*11)*5*(1-a/2.4):Math.sin(t*1.3+i*1.7)*(now?1.2:.6),dx=k=>Math.round(sw*k/18);
    b.style(styles.slab);b.rect(x-1,-4,2,y-8,STONE[6]);
    b.style(rung||now?styles.chime:styles.sprite);const B=rung?a<1.4?[BRONZE[5],BRONZE[7],BRONZE[9]]:[BRONZE[3],BRONZE[5],BRONZE[7]]:now?Math.sin(t*4)>-.2?[BRONZE[5],BRONZE[7],BRONZE[9]]:[BRONZE[4],BRONZE[6],BRONZE[8]]:[BRONZE[1],BRONZE[2],BRONZE[3]];
    b.rect(x-8+dx(2),y-12,16,2,B[2]);b.rect(x-6+dx(2),y-10,12,2,B[1]);b.rect(x-2+dx(2),y-14,4,2,B[1]);
    for(let k=0;k<4;k++){const h=k===1||k===2?14:10,X=x-7+k*4+dx(8);b.rect(X,y-8,2,h,B[k<2?1:0]);b.rect(X,y-8+h,2,2,B[2]);}
    const lx=x+dx(20),V=rung||now?VERDIGRIS:VERDIGRIS.slice(0,3).concat(VERDIGRIS.slice(0,3));b.rect(x-1+dx(14),y+8,2,4,B[0]);b.rect(lx-3,y+12,6,2,V[3]);b.rect(lx-2,y+14,4,2,V[4]);b.rect(lx-1,y+16,2,2,V[2]);
    fx.style(FX_ADD);
    if(now){
      const q=(t*.8)%1;drawArcs(r,x,y,16,FROST[6],.45+.15*Math.sin(t*4),Math.floor(t*3));drawArcs(r,x,y,16+Math.round(q*5)*2,FROST[7],.7*(1-q),1);
      CHIME_SPOT.x=x;CHIME_SPOT.y=y;CHIME_SPOT.intensity=.7+.25*Math.sin(t*4);r.addLight(CHIME_SPOT);
      if(i>0&&S.rung===i&&age[i-1]<30)for(let k=1;k<16;k++){const q2=k/16,px=list[i-1][0]+(x-list[i-1][0])*q2,py=list[i-1][1]+(y-list[i-1][1])*q2+Math.sin(q2*Math.PI)*26;if((k+Math.floor(t*12))%3)fx.rect(Math.round(px),Math.round(py+Math.sin(t*5+k)*1.5),2,2,k%2?FROST[7]:FROST[6],.95);}
    }else if(rung){fx.rect(x-6,y-12,12,2,FROST[6],.25+.15*Math.sin(t*2+i));if(a<.5)fx.star(x,y,8,FROST[7],1-a*2,2);}
  }
}
/** What holds the seal of the leaf until the chimes have rung: bands of wind about it, one gone with each act. */
function drawSealWind_(r,x,y,t,left){
  const yy=y-158+Math.round(Math.sin(t*2)*3),s=SPR.SEAL_LEAF;drawRuns(r.batch,s,x,yy+Math.ceil(s.h/PER/2),false,styles.relic,styles.relicGlow);
  r.fx.style(FX_ADD);
  // (v5.0: for each act that is left one band, and in it three short curls of wind, strongest in front: a cloud of dots hid the seal)
  for(let j=0;j<left;j++){
    const R=16+j*8,sp=(j%2?-1:1)*(2.2-j*.3);
    for(let c=0;c<3;c++)for(let k=0;k<5;k++){const a=c*Math.PI*2/3+j+t*sp-Math.sign(sp)*k*4/R;r.fx.rect(Math.round(x+Math.cos(a)*R)-2,2*Math.round((yy+Math.sin(a)*R*.5)/2),4,2,k?FROST[6]:FROST[7],(.75-k*.13)*(Math.sin(a)>-.2?1:.5));}
  }
}
export const drawSealWind=held(drawSealWind_,(x,y,t,left)=>[x,y]);
const FX_WIND={blend:'add',lit:false,z:.4};
/** A stone that a stomp breaks (v4.8.2): baked by the very code that bakes the stone beside it. The two neighbours and
 *  what lies between them are painted once more as one mass, on a sheet of their own, so the courses, the wear, the moss
 *  and the light run on through it; the slab is cut out of that sheet along its cracks. The pieces at the ends reach
 *  over the neighbours' bevelled edges by `over` px, and give them back when the slab is broken. What tells it is its
 *  shape: the line of light on top stops at each gap, the pieces between have sunk, lumps of the foot are gone.
 *  Answers {parts:[{art,x,y,loose}], in px, gaps:[x of each crack at the foot, in units]}; living.js lays them in the room. */
export function slabPieces(room,slab){
  let [x,y,w,h]=slab;
  const all=geometry(room),L=all.find(g=>g.x+g.w===x&&g.y===y),R=all.find(g=>g.x===x+w&&g.y===y),floor=y===FLOOR;
  const x0=L?Math.max(L.x,x-160):x,x1=R?Math.min(R.x+R.w,x+w+160):x+w,over=floor?0:4,seed=room.seed+Math.max(0,all.indexOf(L));
  const S=createSprite(room.width,ROOM_HEIGHT),g={x:x0,y,w:x1-x0,h:floor?ROOM_HEIGHT-y:h,kind:floor?'ground':'mass'};
  paintSolid(S,room,g,seed,BARE.has(room.theme)?null:coverOf(room));
  // (v5.2) from here on it is px of the picture
  const p=S.sheet,k=rng(x*7+w),n=Math.max(3,Math.round(w/16)),cuts=[],lb=L?RY(L.y+L.h):0,rb=R?RY(R.y+R.h):0;w=RX(x+w)-RX(x);h=RY(y+h)-RY(y);x=RX(x);y=RY(y);
  for(let v=1;v<n;v++){                                                // a crack: a staircase of one px steps, three px wide at the mouth, one at the foot
    let cx=Math.round(v*w/n+(k()-.5)*8),run=0,dir=k()<.5?-1:1;const c=[];
    for(let j=0;j<h;j++){if(--run<0&&j>1){run=1+Math.floor(k()*4);if(k()<.3)dir=-dir;cx=Math.max(4,Math.min(w-5,Math.max(Math.round(v*w/n)-6,Math.min(Math.round(v*w/n)+6,cx+dir))));}c.push([x+cx,j<3?3:j<h*.6?2:1]);}
    cuts.push(c);
  }
  // the lip of a crack that faces the light, and hairlines that run off it
  brushAt(p,.4066);for(const c of cuts)c.forEach(([cx,cw],j)=>{if(j>1&&j<h-3)p.rect(cx+cw,y+j,1,1,STONE[j<9?10:7]);});
  for(const c of cuts){const j=5+Math.floor(k()*(h/3)),s=k()<.5?-1:1;let X=c[j][0]+(s<0?-1:c[j][1]),Y=y+j;brushAt(p,.4064);for(let q=0,m=2+Math.floor(k()*3);q<m;q++){const l=2+Math.floor(k()*2);p.rect(s<0?X-l+1:X,Y,l,1,STONE[2]);X+=s*l;Y++;}}
  const foot=[];for(let q=0;q<w;){const l=3+Math.floor(k()*5),d=k()<.5?1+Math.floor(k()*3):0;for(let e=0;e<l;e++)foot[q+e]=d;q+=l;}
  const gone=(px,py)=>px>=x&&px<x+w&&py>=y+h-foot[px-x];
  const parts=[];
  for(let v=0;v<n;v++){
    const a=v?cuts[v-1]:null,b=v<n-1?cuts[v]:null,ax=v?x+Math.round(v*w/n)-8:x-over,bx=b?x+Math.round((v+1)*w/n)+8:x+w+over;
    const art=pxLift(p,ax,y-3,bx-ax,h+3,{keep:true,where(px,py){
      const j=Math.max(0,py-y);if(a&&px<a[j][0]+a[j][1]||b&&px>=b[j][0]||gone(px,py))return false;
      return !(px<x&&L&&py>=lb)&&!(px>=x+w&&R&&py>=rb);
    }});
    parts.push({art,x:ax,y:y-3,loose:v>0&&v<n-1?1+v%2:0});              // (the ends hold to their neighbours; what lies between has sunk by two, or by one)
  }
  // the dark inside the cracks
  const deep=pxSprite(w,h,{z:.4215});for(const c of cuts)c.forEach(([cx,cw],j)=>{if(!gone(cx,y+j))deep.rect(cx-x,j,cw,1,STONE[j<4?1:0]);});
  parts.unshift({art:deep,x,y,loose:0});
  return {parts,gaps:cuts.map(c=>c[h-1][0]/PER)};
}
/** (v4.9, docs/decisions/0039) The roots that hold each other over a way until it is the hour for it: made by the painter of the
 *  roots in the walls, a layer of thick ones over a layer of thin ones, with the moss of the place at their foot. */
export function rootGate(room,side,over=-1){
  const W=36,k=rng(room.seed*7+(side==='left'?1:2)),p=createSprite(W,ROOM_HEIGHT),X=x=>side==='left'?x:W-x,H=FLOOR+3;
  const strand=(x,w,z,body,seed)=>{const pts=[];for(let y=over<0?-6:over+3;y<=H;y+=34)pts.push([X(x+(k()-.5)*9),y]);pts.push([X(x+(k()-.5)*6),H]);root(p,pts,w,z,seed,WOOD,body);};
  strand(4,5,.412,3,3);strand(13,5,.411,3,4);strand(20,3,.411,2,5);
  strand(2,9,.408,4,6);strand(10,8,.407,5,7);strand(17,6,.408,4,8);
  for(const y of [58,131,204])if(y>over+12)root(p,[[X(-2),y+k()*8],[X(9),y+10+k()*6],[X(22),y+3+k()*8]],[5,3],.4055,Math.round(y),WOOD,5);
  return {art:p.sheet,x:side==='left'?0:RX(room.width)-p.sheet.w,y:0};
}
/** (v5.0) The same roots over a shaft in the roof: wound across it from both sides, thick over thin, sagging a little. */
export function shaftGate(room,d){
  const x0=d.at[0]-10,W=d.at[1]-d.at[0]+20,H=d.top+10,p=createSprite(W,H),k=rng(room.seed*11);
  const across=(y,w,z,body,seed,sag)=>{const pts=[];for(let i=0;i<=5;i++)pts.push([-2+i*(W+4)/5,y+Math.sin(i/5*Math.PI)*sag+(k()-.5)*5]);root(p,pts,w,z,seed,WOOD,body);};
  for(let i=0;i<4;i++)across(d.top-52+i*15,3+i%2,.412,3,3+i,4);
  for(let i=0;i<3;i++)across(d.top-44+i*17,6+(i===2?1:0),.408,4+i%2,7+i,6);
  for(const e of [.24,.55,.8])root(p,[[W*e+(k()-.5)*8,d.top-60],[W*e+(k()-.5)*14,d.top-24],[W*(e+.06),d.top+2+k()*6]],[4,2],.4055,Math.round(e*90),WOOD,5);
  return {art:p.sheet,x:RX(x0),y:0};
}
/** (v5.0) And over a hole in the floor: thick ones lie across at the floor's own height, thinner ones hang under them. */
export function holeGate(room,d){
  const x0=d.at[0]-12,W=d.at[1]-d.at[0]+24,y0=FLOOR-8,H=ROOM_HEIGHT-y0,p=createSprite(W,H),k=rng(room.seed*13);
  const across=(y,w,z,body,seed,sag)=>{const pts=[];for(let i=0;i<=5;i++)pts.push([-2+i*(W+4)/5,y+Math.sin(i/5*Math.PI)*sag+(i%5?(k()-.5)*3:0)]);root(p,pts,w,z,seed,WOOD,body);};
  for(let i=0;i<3;i++)across(24+i*9,3+i%2,.412,3,3+i,3);
  for(const e of [.27,.52,.78])root(p,[[W*e,14],[W*e+(k()-.5)*8,28],[W*(e+.04),44+k()*6]],[4,2],.4085,Math.round(e*90),WOOD,5);
  across(20,6,.4075,4,8,2);across(12,7,.407,5,7,0);
  return {art:p.sheet,x:RX(x0),y:RY(y0)};
}
/** Now and then a grain falls out of one gap of a cracked slab, then out of another. `gaps`: living.js slab(id). */
export function drawSlabGrain(r,[x,y,,h],gaps,t){
  const T=t/2+x*.13,q=T%1;if(!gaps||q>=.36)return;
  const u=q*2,b=r.batch;b.style(styles.slab);b.rect(gaps[Math.floor(T)%gaps.length],Math.round(y+h+130*u*u),q<.2?2:1,q<.2?2:1,STONE[q<.22?10:8]);
}
/** (v4.0) The skylight of the wind nest: panes in a bronze frame, a leaf worked into the middle; shut until the leaf is won. */
export function drawLid(r,[x,y,w,h],t){
  const b=r.batch;b.style(styles.slab);
  b.rect(x-2,y,w+4,2,0x8eaa8a);b.rect(x-2,y+2,w+4,1,0x5b6e5e);b.rect(x,y+3,w,h-5,0x24413f);b.rect(x-2,y+h-2,w+4,2,0x3a4a40);
  for(let i=0;i<=4;i++)b.rect(x+Math.round(i*(w-2)/4),y+2,2,h-3,0x6d5b34);
  for(let i=0;i<4;i++){const px=x+3+Math.round(i*(w-2)/4);b.rect(px+2,y+4,5,1,0x5b8ea0);b.rect(px+1,y+5,2,1,0x466f7a);}
  const m=x+(w>>1),q=.5+.5*Math.sin(t*2);b.style(styles.slabVein);
  b.rect(m-1,y-3,2,2,0x9fc58b);b.rect(m-3,y-2,6,2,0x7fa86f);b.rect(m-2,y,4,1,0x5f8a58);
  r.fx.style(FX_ADD);r.fx.rect(m-5,y-3,10,4,0x9fc58b,.08+.06*q);
}
const CHIME_LIGHT={x:0,y:0,color:LAMP,radius:46,intensity:.8,kind:'point',name:'chime',gi:0};
/** A shard of the bell. While it sounds, rings of dots leave it and it shivers; stilled, it is cold bronze. */
function drawChime_(r,x,y,t,still,k=0){
  const shiver=!still&&Math.floor(t*14+k)%2?1:0;
  drawRuns(r.batch,SPR.CHIME,x+shiver,y,k%2===1,styles.sprite,still?styles.sprite:styles.spriteGlow);
  if(still)return;
  CHIME_LIGHT.x=x;CHIME_LIGHT.y=y-10;CHIME_LIGHT.intensity=.6+.25*Math.sin(t*4+k);r.addLight(CHIME_LIGHT);
  r.fx.style(FX_ADD);
  for(let j=0;j<2;j++){const q=(t*.55+j*.5+k*.3)%1,R=8+q*26,n=14;for(let i=0;i<n;i++){const a=(i+j*.5)/n*Math.PI*2,yy=y-8+Math.sin(a)*R*.8;if(yy<y)r.fx.rect(Math.round(x+Math.cos(a)*R),Math.round(yy),2,2,0xeddfb6,.55*(1-q));}}
}
export const drawChime=held(drawChime_,(x,y,t,still,k)=>[x,y]);
/** What holds the seal while a shard still sounds: roots grown shut round it, one gone for each shard at rest. */
function drawCage_(r,x,y,t,left){
  const b=r.batch;b.style(styles.leaf);
  for(let i=0;i<left*2;i++){const s=i%2?1:-1,o=3+Math.floor(i/2)*5;for(let k=0;k<13;k++){const bend=Math.round(Math.sin(k/12*Math.PI)*o),yy=y-20-k*3;b.rect(x+s*bend-2,yy,4,3,WOOD[4]);b.rect(x+s*bend-2,yy,2,3,WOOD[7]);}}
  r.fx.style(FX_ADD);r.fx.rect(x-1,y-40,2,2,0x7fb2b0,.5+.3*Math.sin(t*3));
}
export const drawCage=held(drawCage_,(x,y,t,left)=>[x,y]);
/** The short way home, open: roots bent to an arch, the far side of it lit cool, the lighthouse's gold on its keystone. */
function drawReturn_(r,x,y,t){
  const b=r.batch,H=46;b.style(styles.slab);
  for(let k=0;k<H;k+=2){const q=k/H,w=Math.round(12*Math.sqrt(Math.max(0,1-q**3)));if(w)b.rect(x-w,y-k-2,w*2,2,q>.7?0x0d2429:q>.35?0x123237:0x174246);}
  b.style(styles.slabVein);
  for(let i=0;i<3;i++)for(let k=2;k<H-10;k+=2){const X=x-6+i*6+Math.round(Math.sin(k*.16+t*1.3+i*2)*2),q=(k/H+t*.12+i*.33)%1;if(q<.5)b.rect(X,y-k-2,2,2,q<.2?0x9fd6c8:0x4f8f8a);}
  b.style(styles.slab);
  for(const s of [-1,1])for(let j=0;j<2;j++)for(let k=0;k<H+5-j*4;k+=2){
    const q=k/(H+5-j*4),X=Math.round(x+s*((14+j*4)*Math.sqrt(Math.max(0,1-q**3))+(k<5?(5-k)*.8:0)+Math.sin(k*.3+j*2)*.8)),w=k<6?6:4;
    b.rect(X-2,y-k-2,w,2,WOOD[4+j]);b.rect(X-2,y-k-2,2,2,WOOD[(k>>1)%5<3?7:6]);
  }
  for(let i=0;i<9;i++)b.rect(x-20+i*5,y-2-(i*5)%3,4,2+(i*5)%3,RAMPS.MOSS[3+i%3]);
  b.style(styles.slabVein);b.rect(x-1,y-H-6,2,6,0xf7d98c);b.rect(x-3,y-H-4,6,2,0xe8c788);
  BACK.x=x;BACK.y=y-20;BACK.intensity=.55+.1*Math.sin(t*2);r.addLight(BACK);
}
export const drawReturn=held(drawReturn_,(x,y,t)=>[x,y]);
const BACK={x:0,y:0,color:COOL,radius:52,intensity:.6,kind:'point',name:'the-way-home'};
/** A light shard: it bobs in held steps and glows by itself. */
function drawShard_(r,x,y,t,i){
  drawRuns(r.batch,SPR.SHARD,x,y+5+Math.round(Math.sin(Math.floor(t*8)/8*2+i)*2),false,styles.relic,styles.relicGlow);
}
export const drawShard=held(drawShard_,(x,y,t,i)=>[x,y]);
/** (v5.10) Where a shard was: four motes that keep its place, so that an opened cell tells whoever has it already that it was this. */
export const drawTaken=held((r,x,y,t,i)=>{
  const q=.2+.08*Math.sin(Math.floor(t*4)/4*1.6+i);r.fx.style(FX_ADD);
  for(const [dx,dy] of [[0,-8],[-6,-2],[6,-2],[0,4]])r.fx.rect(x+dx-1,y+dy,2,2,FROST[6],q);
},(x,y)=>[x,y]);
/** The resting light is a baked stone lantern (bakeRoom); only its flame and its light are drawn here. */
function drawCheckpoint_(r,x,y,t,active,asleep=false,k=1){
  const b=r.batch;b.style(styles.glow);
  b.rect(x-1,y-25,2,4,active?0xfff4c2:0x9ac4b0);
  if(active)b.rect(x-2,y-24-(Math.floor(t*5)%2),4,2,0xffda93);
  // in a room of the long night that still sleeps it is a small mark in the dark, not a pool of light
  REST.x=x;REST.y=y-24;REST.color=active?LAMP:COOL;REST.radius=(asleep?28:60)*Math.max(.4,k);REST.intensity=(asleep?.5:active?1.2:.6)*k;   // (k: the duel dims it, 60 to 24 px)
  r.addLight(REST);
}
export const drawCheckpoint=held(drawCheckpoint_,(x,y,t,active,asleep,k)=>[x,y]);
const REST={x:0,y:0,color:COOL,radius:60,intensity:.6,kind:'point',name:'resting-light'};
const BEACON_LIGHT={x:0,y:0,color:COOL,radius:75,intensity:1,kind:'point',name:'beacon',important:true};
function drawBeacon_(r,x,y,t,seals,ended,D=null){
  if(D){drawBeaconSteps(r,x,y,t,D);return;}
  const b=r.batch,pulse=Math.floor(t*3)%2;
  b.style(styles.glow);                                             // the core between the cage posts: a stepped diamond
  const c=ended?0xffe7a1:0x95cdb2,h=ended?0xfffbe8:0xd6f2e2;
  b.rect(x-1,y-60,2,2,c);b.rect(x-2,y-58,4,2,c);b.rect(x-3,y-56,6,4,c);b.rect(x-2,y-52,4,2,c);b.rect(x-1,y-50,2,2,c);
  b.rect(x-1,y-57+pulse,2,4,h);
  for(let i=0;i<2;i++){
    if(!seals.includes(i?'tide':'leaf'))continue;
    const cx=x+(i?27:-27),g=i?0x9cddcf:0xe0cd85;
    b.rect(cx-1,y-48,2,2,g);b.rect(cx-2,y-46,4,2,g);b.rect(cx-3,y-44,6,4,g);b.rect(cx-2,y-40,4,2,g);b.rect(cx-1,y-38,2,2,g);
    b.rect(cx-1,y-44,2,2,0xfffbe8);
  }
  BEACON_LIGHT.x=x;BEACON_LIGHT.y=y-55;BEACON_LIGHT.color=ended?LAMP:COOL;BEACON_LIGHT.radius=ended?160:75;BEACON_LIGHT.intensity=ended?2:1;
  r.addLight(BEACON_LIGHT);
}
export const drawBeacon=held(drawBeacon_,(x,y,t,seals,ended,D)=>[x,y]);
export const RELIC_SPRITE={salt:'GIFT_REED',snow:'GIFT_DEW',mint:'GIFT_SEEDS',glide:'RELIC_LEAF',lantern:'RELIC_FOOT',ember:'RELIC_EMBER',bellheart:'RELIC_HEART',dewheart:'RELIC_HEART',seedheart:'RELIC_HEART',stomp:'RELIC_BELL',heart:'RELIC_HEART',dash:'RELIC_WIND',double:'RELIC_WINGS',leaf:'SEAL_LEAF',tide:'SEAL_TIDE'};
function drawPickup_(r,x,y,t,kind){
  const yy=y-38+Math.round(Math.sin(Math.floor(t*10)/10*2.3)*3),sprite=SPR[RELIC_SPRITE[kind]];
  drawRuns(r.batch,sprite,x,yy+Math.ceil(sprite.h/PER/2),false,styles.relic,styles.relicGlow);
  r.addLight({x,y:y-8,color:['dash','leaf','stomp','heart','seedheart','lantern','ember'].includes(kind)?LAMP:COOL,radius:56,intensity:.5,kind:'point',name:'relic'});
  r.fx.style(FX_ADD);r.fx.star(x+15,yy-9,2+Math.floor(t*3)%2*2,0xd6dec0,.8,2);
}
/** (v5.9) A far keeper's thing in the finder's hands: at their shoulder, on the side they came from. */
function drawBorne_(r,x,y,t,kind){
  const s=SPR[RELIC_SPRITE[kind]],yy=y+Math.round(Math.sin(t*3)*2);
  drawRuns(r.batch,s,x,yy,false,styles.relic,styles.relicGlow);r.fx.style(FX_ADD);r.fx.star(x+6,yy-14,2+Math.floor(t*3)%2*2,0xd6dec0,.7,2);
}
export const drawBorne=held(drawBorne_,(x,y)=>[x,y]);
/** What was brought from the far gardens stands by the home beacon; as the last fire catches, each gives its own light. */
const GIFT_AT={salt:-62,snow:52,mint:70},GIFT_LIGHT={salt:0xffe6ad,snow:0xc7ebff,mint:0xc9ecd6};
function drawGifts_(r,x,y,list,t,age){
  for(const id of list){
    const s=SPR[RELIC_SPRITE[id]],gx=x+GIFT_AT[id];drawRuns(r.batch,s,gx,y,false,styles.relic,styles.relicGlow);
    const i=Object.keys(GIFT_AT).indexOf(id),q=age-1.2-i*.6;
    r.fx.style(FX_ADD);
    if(q>=0&&q<2.4)for(let k=0;k<7;k++){const u=(q*.6+k/7)%1;r.fx.rect(gx-6+k*2,Math.round(y-14-u*70),2,2,GIFT_LIGHT[id],.9*(1-u)*(1-q/2.4));}
    else if((t*.35+i*.37)%1<.08)r.fx.rect(gx+2,y-14,2,2,GIFT_LIGHT[id],.7);
  }
}
export const drawGifts=held(drawGifts_,(x,y)=>[x,y]);
export const drawPickup=held(drawPickup_,(x,y,t,kind)=>[x,y]);

// ---- the story (v2.8). The look is the art bot's: mist, never gold; nothing here casts a light of its own.
const FX_ECHO={blend:'add',lit:false,z:.36};
/**
 * An echo: the faint shape of one who kept the garden, seated where they were last and still at what they did there
 * (people.js, v5.1). It is drawn as light added to the room, so the wall shows through it: half of itself, more while
 * the keeper is near (`glow` 0..1), when it leaves its work and looks up. The upper body rises and settles 1 px (3.6 s
 * a breath), the last three rows thin out like smoke, and every 2.4 s a mote leaves each shoulder in turn. `vis`
 * (0..1) is how much of it the dark lets through.
 */
function drawEcho_(r,who,x,footY,t,glow,face,vis,rest=false,call=false){
  if(vis<=.02||x+20<r.camera.x||x-20>r.camera.x+480)return;       // (out of sight: nothing is drawn)
  const s=echoPose(who,t,glow>.5),neck=ECHO_NECK[who],R=s.runs,fx=r.fx,flip=face<0,left=Math.round(x-s.w/2),top=Math.round(footY)-s.h;
  // An echo at rest (v2.9, the art bot: every memory of its room is found and its last word said) holds its head 1 px
  // higher, breathes slower (4.8 s), shows more of itself, and what was palest in it (the face, the hands, what it
  // carries) has turned to gold over a thin rim of light on the floor.
  const a=((rest?.6:.52)+(rest?.2:.26)*glow)*vis,bob=Math.floor(t/(rest?2.4:1.8))%2;
  const put=(px,y,n,h,c,k)=>fx.rect(flip?left+s.w-px-n:left+px,y,n,h,c,k);
  fx.style(FX_ECHO);
  if(rest)fx.rect(Math.round(x)-10,Math.round(footY)-1,20,2,0xffe6ad,.25*vis);
  for(let k=0;k<R.length;k+=4){
    const row=R[k+1],c=R[k+3],pale=rest&&c===0xe6fff0;
    // (the row at the waist and at the neck is drawn twice when what is over it has gone up, or a slit shows the wall)
    const up=(row<s.h-9?bob:0)+(rest&&row<neck?1:0),tall=1+(row===s.h-10?bob:0)+(rest&&row===neck-1?1:0);
    put(R[k],top+row-up,R[k+2],tall,pale?0xffe0a0:c,a*(row>=s.h-3?(s.h-row)/4:1)*(pale?1.15:1));
  }
  const m=echoMote(who,t);if(m)put(m[0],top+m[1],2,2,rest||who==='sera'?0xfff4c2:0xe6fff0,m[2]*vis);
  const every=rest?1.8:2.4,p=(t%every)/every;
  if(p<.5)put(Math.round(s.w/2)+(Math.floor(t/every)%2?5:-6),top+12-Math.round(p*12),2,2,rest?0xfff4c2:0xe6fff0,vis*(1-p*2)*.8);
  // it has something to say that was not heard yet: the same dew as over an unread stone
  if(call)drawDew(r,x,toUnit(top-4,footY),t,vis,4);
}
export const drawEcho=held(drawEcho_,(who,x,footY,t,glow,face,vis,rest,call)=>[x,footY],native);
// ---- the crest of the seven rooms, in pieces (v2.9; where each piece is set is the art bot's). A small bronze plate
// on each room's setpiece (the basin's column, the lintel of the niches, the first pier east of the gap, the bell's
// beam, the greenhouse's middle bar) carries seven sockets in an arch, and this room's own is raised. In the
// reservoir the wheel's hub already has six studs: the seventh, its own, is set in the middle. When the room's three
// memories are all found, its own point burns.
// (A round form swells toward the eye: the column, the pier and the hub are cylinders and a sphere, so a plate on one
// of them sits well in front of its surface's own depth, or its middle is behind the swell.)
// (Gemini's review: a plate that glows evenly floats like a badge, and the greenhouse's hung over glass. They keep
// only as much light as holds the bronze, cast a 1 px recess under themselves, and the greenhouse's is on a column.)
const CREST={garden:['wall',401,200,15,9,.585],archive:['wall',219,66,15,7,.6],aqueduct:['play',527,144,15,9,.5],belfry:['wall',521,34,15,9,.58],canopy:['wall',424,126,15,9,.6],depths:['wall',399,235,2,2,.57]};
const crestSocket=(x,y,w,h,k)=>[x+1+Math.round(k*(w-3)/6),y+h-3-Math.round((h-5)*Math.sin(Math.PI*k/6))];
function crestPlate(p,theme){const [,x,y]=CREST[theme];around(x,y,()=>crestPx(p,theme));}
function crestPx(p,theme){
  const [,x,y,w,h,z]=CREST[theme],own=STAR_ROOMS.indexOf(theme),B=i=>BRONZE[Math.round(i*(BRONZE.length-1)/9)];
  // (bronze this far back and in this cool light snapped to the stone's own teal: the plate carries a little light of
  // its own, enough to stay bronze, and its sockets none)
  brushAt(p,z,22);
  if(theme==='depths'){p.rect(x,y,w,h,B(8));brushAt(p,z);return;}
  p.rect(x+1,y,w-2,1,B(7));p.rect(x,y+1,w,h-2,B(5));p.rect(x+1,y+h-1,w-2,1,B(3));p.rect(x,y+1,1,h-2,B(6));p.rect(x+w-1,y+1,1,h-2,B(4));
  for(let k=0;k<7;k++){const [sx,sy]=crestSocket(x,y,w,h,k);if(k===own){brushAt(p,z-.001,60);p.rect(sx,sy-1,2,2,B(9));}else{brushAt(p,z-.001);p.rect(sx,sy,1,1,B(0));}}
  brushAt(p,z);p.rect(x+1,y+h,w-1,1,HAZE[0]);
}
const CREST_POINT=Object.fromEntries(Object.entries(CREST).map(([theme,c])=>{const p=theme==='depths'?[c[1],c[2]+1]:crestSocket(c[1],c[2],c[3],c[4],STAR_ROOMS.indexOf(theme));return [theme,[p[0],p[1]-1]];}));
/** This room's own point of the crest, burning: every memory of the room is found. */
export function drawCrestLight(r,theme,t){
  const c=CREST[theme];if(!c)return;
  let x=CREST_POINT[theme][0],y=CREST_POINT[theme][1];
  if(c[0]==='wall'){x+=drift(r.camera.x,WALL_P);y+=drift(r.camera.y,WALL_P);}
  r.fx.style(c[0]==='wall'?FX_FAR:FX_AIR);
  r.fx.rect(x,y,2,2,0xffe6ad,Math.floor(t*1.5)%3?.95:.7);
}
// ---- the living memory (v2.9): a vision's standing figures and what else it shows
const FX_SHADE={blend:'add',lit:false,z:.37},FX_SHADE_FAR={blend:'add',lit:false,z:.62};
/** How tall a standing figure is, in units (without what it wears on its head). */
export const shadeHeight=who=>heightOf(who)/PER;
/**
 * One standing figure of a vision, or of what lingers after it: light added to the room like an echo, tall and
 * slender. `a` is how much of it shows (a vision's figure .72, one that lingers .25, one on the far plane .38), `lift`
 * 0..1 how far its arm is raised, `far` sets it on the wall plane (x and footY are then that plane's), `ember` is the
 * figure of a memory of "that night" seen in a dark room: dim, with one warm point at the chest, and `walked` how many
 * px it has gone, when it walks. (v4.0.1) It is a posed body (folk.js), each breathing in its own time.
 */
export function drawShade(r,who,x,footY,t,a,flip,lift=0,far=false,ember=false,walked=null){
  if(a<=.02)return;const own=Math.floor(x*.37);
  if(far){x+=drift(r.camera.x,WALL_P);footY+=drift(r.camera.y,WALL_P);}
  if(x+20<r.camera.x||x-20>r.camera.x+480)return;
  inPx(x,footY,()=>shadePx(r,poseOf(who,t,{lift,walked:walked===null?null:walked*PER,own}),who,x,footY,a,flip,lift,far,ember));
}
function shadePx(r,R,who,x,footY,a,flip,lift,far,ember){
  const fx=r.fx,X=Math.round(x),Y=Math.round(footY),k0=ember?a*1.5:a;
  fx.style(far?FX_SHADE_FAR:FX_SHADE);
  for(let k=0;k<R.length;k+=4){
    const y=R[k+1],n=R[k+2],c=R[k+3];
    fx.rect(flip?X-R[k]-n:X+R[k],Y+y,n,1,ember?(c===MIST[4]?MIST[2]:MIST[1]):c,y>=-1?k0*.55:y===-2?k0*.8:k0);   // (the feet go into the floor's own light)
  }
  if(ember)fx.rect(X-1,Y-Math.round(heightOf(who)*.66),2,2,0xffe6ad,Math.min(1,a*2.2));
  if(lift>=.99){const h=folk(who).hand;if(h)fx.rect(flip?X-h[0]-1:X+h[0],Y+h[1],1,1,ember?0xffe6ad:MIST[4],Math.min(1,a*1.6));}
}
/**
 * What else a vision shows (the world bot names them for each memory, the art bot gives their numbers), `q` seconds
 * into it, round (x, footY): light rising from the floor ('rise', 12 grains, 10 px/s), sparks falling from a raised
 * hand ('embers', 10), water falling ('drops', 10), a ring of light opening ('ring', 8 to 76 px in .7 s and on) or
 * drawing shut ('close'), a shaft of light going up ('beam'), coming down ('fall'), or breaking off ('cut'): grains,
 * never a band.
 */
/** A ring of light as broken arcs: 2 px dashes that leave every third place empty and stop at the stone (v2.9, after
 *  Gemini's review: an unbroken 1 px circle read as a targeting mark, and it cut across the floor). */
/** `whole`: three long arcs of a stroke that is heard, instead of scattered marks. */
export function drawArcs(r,x,y,rad,color,a,turn=0,whole=false){
  const fx=r.fx,n=Math.max(12,Math.round(rad*(whole?4.4:.8)));
  for(let i=0;i<n;i++){
    if(whole?(i*9/n+turn)%3>=2.2:(i+turn)%3===2)continue;
    const ang=i*Math.PI*2/n,px=Math.round(x+Math.cos(ang)*rad),py=Math.round(y+Math.sin(ang)*rad);
    if(!inSolid(px,py))fx.rect(px,py,2,2,color,a);
  }
}
export function drawVisionMarks(r,marks,x,footY,q,color,k){
  const fx=r.fx;fx.style(FX_ADD);
  for(let m=0;m<marks.length;m++){
    const mark=marks[m];
    if(mark==='rise')for(let i=0;i<12;i++){
      const u=(q*.5+i*.083)%1;
      fx.rect(x-46+(i*37)%92,footY-3-Math.round(u*20)-(i%3)*5,i%4?1:2,i%4?1:2,i%2?0xfff4c2:color,k*(1-u)*.85);
    }
    else if(mark==='embers')for(let i=0;i<10;i++){
      const u=(q-.55-i*.05)/1.5;if(u<=0||u>=1)continue;
      const a=i*.63+.5;
      fx.rect(Math.round(x+10+Math.cos(a)*26*u),Math.round(footY-34+Math.sin(a)*10*u+30*u*u),i%3?1:2,i%3?1:2,0xebad6d,k*(1-u));
    }
    else if(mark==='drops')for(let i=0;i<10;i++){
      const u=(q*.9+i*.17)%1;
      fx.rect(x-38+(i*29)%76,Math.round(footY-74+u*66),1,3,0xcfeede,k*.7*(1-u*.5));
    }
    else if(mark==='ring'){const u=Math.min(1,q/1.6),s=Math.floor(u*10)/10;if(u<1)drawArcs(r,x,footY-15,8+68*s,color,k*.42*(1-s),Math.floor(q*4));}
    else if(mark==='close'){const u=Math.min(1,Math.max(0,(q-.4)/1.5)),s=Math.floor(u*10)/10;if(u<1)drawArcs(r,x,footY-15,62-54*s,color,k*(.16+.24*s),-Math.floor(q*4));else if(q<2.2)fx.rect(x-1,footY-16,2,2,color,k*(2.2-q)*2.5);}
    else{
      // A shaft of light is a column of grains, rising, coming down or breaking off. (A band of colour, thin or wide,
      // hard or feathered, snapped to one flat ramp step in this palette: a spear, then a post. Gemini's review, and
      // the look after it. Grains are what the palette keeps as light.)
      if(q<.45)continue;
      const up=mark!=='fall',broke=mark==='cut'&&q>1.8,d=q-1.8;
      if(broke&&d>.5)continue;
      for(let i=0;i<14;i++){
        const u=(q*.6+i/14)%1,px=x-3+(i*5)%7,py=up?footY-32-u*68:footY-112+u*68,big=i%4===0?2:1;
        if(broke)fx.rect(px+Math.round((i%2?1:-1)*d*16),Math.round(py+d*d*44),big,big,color,k*(1-d*2)*.9);   // it breaks: the grains fall apart
        else fx.rect(px,Math.round(py),big,big,i%3?color:0xfff4c2,k*(up?1-u*.8:.3+.7*u)*.9);
      }
    }
  }
}
/** The room's light in the last story's scenes (v2.10, the art bot): 1 sinks a quarter while the flower opens and the
 *  keepers gather, 2 is the mist's own mint as the moths come home, 3 the gold of dawn as the far lights answer. */
export function truthEnvironment(base,stage){
  const e=structuredClone(base),to=(c,hex,k)=>{const t=hexToLinear(hex);return c.map((v,i)=>v+(t[i]-v)*k);},dim=(c,k)=>c.map(v=>v*k);
  if(stage===1){e.sky.top=dim(e.sky.top,.75);e.sky.bottom=dim(e.sky.bottom,.75);e.ambient.near=dim(e.ambient.near,.75);e.ambient.far=dim(e.ambient.far,.75);e.sun.intensity*=.8;}
  else if(stage===2)e.sun.color=to(e.sun.color,0xa5d7bd,.2);
  // (a quarter over the day's own sun, the art bot: over the sun of a garden that is awake, 1.05, whatever this room's is now)
  else if(stage===3){
    e.sun.color=to(e.sun.color,0xffe6ad,.8);e.sun.intensity=Math.max(e.sun.intensity*1.25,1.31);e.shafts.intensity=Math.max(e.shafts.intensity*1.4,.42);
    e.sky.top=[.06,.11,.12];e.sky.bottom=[.24,.28,.20];e.fog={...e.fog,near:[.03,.032,.024],far:[.105,.09,.058]};   // (the dawn's own sky and warm haze: dawnEnvironment)
  }
  // (v3.1) the rose window opened again: the morning borrowed from above. Whiter and stronger than any light the garden
  // makes for itself, with long shafts: it is meant to look like more than the garden's own, and to cost something.
  else if(stage===4){
    // (the room is lifted only a little: the light is the window's own, drawn by drawOpenWindow. Gemini: lifted all
    // over, the room read as brighter but not as lit from the window)
    e.sun.color=to(e.sun.color,0xfff2d0,.92);e.sun.intensity=1.36;e.shafts.intensity=.5;   // (set, not multiplied: a replay starts from a room already open, Codex)
    e.sky.top=[.09,.15,.16];e.sky.bottom=[.34,.36,.26];e.fog={...e.fog,near:[.03,.032,.024],far:[.105,.1,.07]};
  }
  return e;
}
/** The room's light as a vision turns it (the art bot): long ago is warm and brighter, that night sinks toward bronze,
 *  after is the mist's own mint. Only the sun, the sky and the fill are touched: the shapes of the far light stay. */
export function visionEnvironment(base,era){
  const e=structuredClone(base),to=(c,hex,k)=>{const t=hexToLinear(hex);return c.map((v,i)=>v+(t[i]-v)*k);},dim=(c,k)=>c.map(v=>v*k);
  if(era==='ago'){e.sun.color=to(e.sun.color,0xffd48a,.6);e.sun.intensity*=1.3;e.shafts.intensity*=2;}
  else if(era==='night'){e.sky.top=dim(e.sky.top,.65);e.sky.bottom=dim(e.sky.bottom,.65);e.ambient.near=dim(e.ambient.near,.65);e.ambient.far=dim(e.ambient.far,.65);e.sun.color=to(e.sun.color,0xd8b373,.6);e.sun.intensity*=.72;}
  else{e.sun.color=to(e.sun.color,0x86e0cc,.6);e.sun.intensity*=1.15;}
  return e;
}
/** A memory: a hollow crescent ring with a dew core. It drifts in a lying figure of eight (2 px wide, 1 px tall,
 *  3.2 s) and a thin ring breathes round it (2.4 s). */
function drawMemory_(r,x,y,t){
  if(x+16<r.camera.x||x-16>r.camera.x+480)return;
  const a=Math.floor(t*10)/10*(Math.PI*2/3.2),dx=Math.round(Math.sin(a)*2),dy=Math.round(Math.sin(a*2));
  drawRuns(r.batch,SPR.MEMORY,x+dx,y+6+dy,false,styles.memory,styles.memoryGlow);
  const p=Math.floor((t%2.4)/2.4*6)/6;
  r.fx.style(FX_ADD);drawArcs(r,x+dx,y+dy,8,0x6ea692,.14+.3*(p<.5?p*2:2-p*2),Math.floor(t*1.2));
  drawDew(r,x+dx,y+dy-7,t,1,6);
}
export const drawMemory=held(drawMemory_,(x,y,t)=>[x,y]);
const FAR_ORDER=[0,5,9,2,7,11,4,1,8,3,10,6];
/**
 * Through the rose window (v2.8): twelve far lighthouses between the bars of the tracery, dark marks until a journey
 * ends (`lit` of them answer, in a scattered order), and round the window's heart the seven stars of the garden's
 * crest, one for each room that is awake (`stars`). The window is on the wall layer, so its px follow that parallax.
 * `since` and `glow` belong to the last story's scene (v2.10): the lights answer one by one, then all of it glows.
 */
const OPEN_LIGHT={x:0,y:0,color:hexToLinear(0xfff2d0),radius:250,intensity:0,kind:'point',name:'open-window',important:true};
/**
 * The rose window opened (v3.1): the morning borrowed from above comes in through it. Its panes are the brightest thing
 * in the room (grains of ivory over the glass), a light stands in it, and shafts of grains fall from its lower half
 * toward the floor below and to the left, where the keeper stands. `a` 0..1.
 */
export function drawOpenWindow(r,t,a){
  if(a<=0)return;
  const fx=r.fx,cx=Math.floor(r.camera.x),cy=Math.floor(r.camera.y),x0=500+drift(r.camera.x,WALL_P),y0=137+drift(r.camera.y,WALL_P),tk=Math.floor(t*10);
  OPEN_LIGHT.x=x0-18;OPEN_LIGHT.y=y0+46;OPEN_LIGHT.intensity=1.7*a;r.addLight(OPEN_LIGHT);
  fx.style(FX_FAR);
  for(let j=-74;j<=74;j++){const w=Math.floor(Math.sqrt(74*74-j*j));fx.rect(x0-w,y0+j,w*2+1,1,0xffe6ad,a*.16);}
  for(let j=-50;j<=50;j++){const w=Math.floor(Math.sqrt(50*50-j*j));fx.rect(x0-w,y0+j,w*2+1,1,0xfff6dc,a*.14);}
  drawArcs(r,x0,y0,77,0xfff6dc,.7*a,tk>>2);
  fx.style(FX_AIR);
  for(let s=0;s<7;s++){
    // a shaft: from a point on the window's lower arc, down and to the left at about 35 degrees, to the floor
    const an=Math.PI*(.32+s*.07),sx=x0+Math.cos(an)*62,sy=y0+Math.sin(an)*62,len=FLOOR-sy,w=5+(s%3)*2;
    for(let k=0;k<len;k++){
      const p=k/len,x=sx-k*.62,y=sy+k,edge=(Math.floor(k/2)*7+s*13+tk)%9;
      fx.rect(Math.round(x),Math.round(y),w,1,s%2?0xfff6dc:0xffe6ad,a*.12*(1-p*.6)*(edge<3?.82:1));   // (Gemini) no staircase gaps
      if(edge===4)fx.rect(Math.round(x+w+1),Math.round(y),1,1,0xfff6dc,a*.3*(1-p));
    }
  }
}
export function drawFarLights(r,t,lit,stars,since=null,glow=0,low=null){
  const fx=r.fx,cx=Math.floor(r.camera.x),cy=Math.floor(r.camera.y),x0=500+drift(r.camera.x,WALL_P),y0=137+drift(r.camera.y,WALL_P);
  fx.style(FX_FAR);
  if(glow>0)for(let i=0;i<12;i++){
    // the last story: light runs out along the window's upper bars, in grains (a ring of even dashes read as beads)
    const a=i*Math.PI/6+.13,sn=Math.sin(a);if(sn>.35)continue;
    for(let j=0;j<4;j++){const rad=46+j*9+((Math.floor(t*6)+i*3+j)%3)*2;fx.rect(Math.round(x0+Math.cos(a)*rad),Math.round(y0+sn*rad),j%2?1:2,j%2?1:2,j%2?0xfff4c2:0xffe6ad,(.75-j*.12)*glow);}
  }
  for(let k=0;k<12;k++){
    const i=FAR_ORDER[k],a=i*Math.PI/6+.13+Math.PI/12,x=Math.round(x0+Math.cos(a)*57),y=Math.round(y0+Math.sin(a)*57);
    // (the last story lights them one by one: `since[k]` is the seconds since the k-th answered, and its arcs open for .35 s)
    if(since&&k<lit&&since[k]<.35)drawArcs(r,x+1,y+1,5+Math.floor(since[k]/.35*3)*2,0xffe6ad,.6*(1-since[k]/.35),k);
    if(low&&k<low.length&&low[k]>=0&&k<lit){                         // (v5.5) one of the three that wait for the keeper: it gutters, and burns low
      const q=low[k];if(q<.7){drawArcs(r,x+1,y+1,5+Math.floor(q/.7*4)*4,q<.35?0xffe6ad:0xb86b42,1-q/.9,k);if(Math.floor(q*12)%2===0){fx.part(x-3,y,8,2,0xffe6ad,.9);fx.part(x,y-3,2,8,0xffe6ad,.9);}}
      if(q<.7)fx.part(x,y,2,2,0xffe6ad,1);else fx.part(x,y,2,2,0xb86b42,Math.floor(t*1.6+k*1.3)%4?.75:.4);
      continue;
    }
    if(k<lit){
      const tw=Math.floor(t*2+i*1.7)%4?1:.6;
      fx.part(x,y,2,2,0xe6fff0,.95*tw);fx.part(x-1-(i%2),y,1+(i%2),1,0xffe6ad,.7*tw);fx.part(x+2,y+1,1+((i+1)%2),1,0xffe6ad,.7*tw);fx.part(x+(i%2),y-1-((i>>1)%2),1,1+((i>>1)%2),0xffe6ad,.7*tw);fx.part(x+1-(i%2),y+2,1,1,0xffe6ad,.6*tw);
    }
    else fx.rect(x,y,1,1,0x6ea692,.22);
  }
  for(let k=0;k<7;k++){
    const a=k*Math.PI*2/7-Math.PI/2,x=Math.round(x0+Math.cos(a)*28),y=Math.round(y0+Math.sin(a)*28);
    if(stars[k]){fx.rect(x-1,y,3,1,0xfff2c6,.75);fx.rect(x,y-1,1,3,0xfff2c6,.75);if(glow>0&&Math.floor(t*4)%2)fx.rect(x-2,y-2,5,5,0xffe6ad,.18*glow);}
    else fx.rect(x,y,1,1,0x8da89a,.2);
  }
}

// ---- v3.4: the duel under the rose window (the art bot's plan, docs/decisions/0010)
/** The beacon in the duel: its fire in steps (3, 2, 1, out), in the two sockets and the glass between them. While he
 *  folds to run at it (M3) the wick shakes away from him and its light wavers. */
function drawBeaconSteps(r,x,y,t,D){
  const b=r.batch,st=D.step,tk=Math.floor(t*20),warn=D.warn,lean=warn?(tk%2?-warn:-warn*2):0,cx=x+lean,cy=y-55;
  b.style(styles.glow);
  // the sockets (the night's two buds): both burn at three; the left is an empty frame at two; both at one
  for(let i=0;i<2;i++){
    const sx=x+(i?27:-27),sy=y-43,on=st>=3||st===2&&i===1;
    if(on){b.rect(sx-3,sy-3,6,7,0xe8c788);b.rect(sx-2,sy-2,4,4,0xfff4c2);}
    else{b.style(styles.prop);b.rect(sx-3,sy-3,6,1,0x16323c);b.rect(sx-3,sy+3,6,1,0x16323c);b.rect(sx-3,sy-3,1,7,0x16323c);b.rect(sx+2,sy-3,1,7,0x16323c);b.style(styles.glow);if(Math.floor(t*2+i)%3)b.rect(sx,sy+1,1,1,0x6e3a28);}
  }
  if(st>=3){b.rect(cx-3,cy-4,6,9,0xffc782);b.rect(cx-2,cy-3,4,7,0xffe6ad);b.rect(cx-1,cy-2,2,4,0xfffbe8);}
  else if(st===2){b.rect(cx-2,cy-3,4,6,0xebad6d);b.rect(cx-1,cy-1,2,2,0xffe6ad);}
  else if(st===1){if(Math.floor(t*8)%2){b.rect(cx-1,cy-2,3,4,0xb86b42);}else{b.rect(cx-1,cy-1,3,3,0xebad6d);}}
  else b.rect(cx,cy,1,2,0x6e3a28);
  const fx=r.fx;fx.style(FX_ADD);
  if(st>=1)for(let i=0;i<(st>=3?4:2);i++){const p=(t*.9+i*.27)%1;fx.rect(cx-1+(i%3)-1,Math.round(cy-5-p*12),1,1,st>=2?0xffe6ad:0xebad6d,.8*(1-p));}
  if(st===1)for(let i=0;i<2;i++){const p=(t*.5+i*.5)%1;fx.rect(cx+(i?1:-1),Math.round(cy-6-p*16),1,1,0x5c7b7d,.5*(1-p));}
  if(warn)for(let i=0;i<4;i++){const p=(t*3+i*.25)%1;fx.rect(Math.round(cx-warn*(2+p*10)),cy-2+(i%2)*3,1,1,0xebad6d,.9*(1-p));}
  BEACON_LIGHT.x=x;BEACON_LIGHT.y=cy;
  BEACON_LIGHT.color=st>=2?LAMP:EMBER_LIGHT;BEACON_LIGHT.radius=st>=3?155:st===2?105:st===1?58:20;
  BEACON_LIGHT.intensity=(st>=3?1.85:st===2?1.35:st===1?.9:.2)*(warn?(tk%4<2?1.2:.8):1);
  r.addLight(BEACON_LIGHT);
}
const EMBER_LIGHT=hexToLinear(0xebad6d);
const STAR=(fx,x,y,rad,c,a)=>{fx.rect(x-rad,y,rad*2+1,1,c,a*.7);fx.rect(x,y-rad,1,rad*2+1,c,a*.7);fx.rect(x-1,y-1,3,3,c,a);};
/**
 * Him, in the duel and in the meeting: the cloak he still has (three layers, each smaller and more of a person under
 * it), folded while he folds, beating fast while he charges. What his fold says (the art bot's signals): M1, the eye
 * flares cyan and the dark is drawn into it; M2, he folds high and mint grains rise under him; his second fold, gold
 * and cyan by turns; M3, he faces the beacon and his eye takes its fire, sparks flowing from the wick to him. At the end
 * of every fold the eye flashes white: that is when to cut (the balance bot). o: { cue, fade (0..1), debug }.
 */
/** (v4.0.1) A cut throws him 24 to 36 px in one tick (duel.js), and there he is at once for the rules; what is seen of
 *  him gets there in .16 s. */
const THROWN=new WeakMap(),NEAR=[0,0];
/** (v4.4) How he holds the cloak: shut in .1 s and open again in .14, his foot trailing by how fast he goes; about he
 *  turns while the wings are half shut. Nothing here is in the rules. */
const MOTHS=new WeakMap();
function mothPose(d,t,folded,charging,x,room,layer){
  let S=MOTHS.get(d);const dt=S?t-S.t:-1,shut=folded?1:charging?.62:0;   // (he charges half shut: what is seen of him is then no wider than what his touch covers, the design bot)
  if(dt<0||dt>.25)MOTHS.set(d,S={t,x,fold:shut,turn:d.face,lean:0,tilt:0,beat:0,face:d.face,flap:0});
  else if(dt>0){
    const v=Math.min(1,Math.abs(x-S.x)/dt/160);S.fold+=Math.max(-dt/.14,Math.min(dt/.1,shut-S.fold));
    S.turn=Math.max(-1,Math.min(1,S.turn+Math.sign(d.face-S.turn)*dt/.06));S.lean+=((charging?layer===2?.75:1.05:v*.3)-S.lean)*Math.min(1,dt*12);S.beat+=dt*(charging?5:3.1);S.t=t;S.x=x;
  }
  S.tilt=Math.max(S.lean,Math.acos(Math.max(.2,Math.min(1,(room-5)/(layer===2?21:26)))));   // (near the floor he lies along it)
  S.face=S.turn<0?-1:S.turn>0?1:d.face;const c=Math.cos(S.beat*Math.PI*2);
  S.flap=c>0?c:c*.8;return S;
}
function knocked(d,t){
  let K=THROWN.get(d);if(!K)THROWN.set(d,K={x:d.x,y:d.y,ox:0,oy:0,at:-9,phase:d.phase});
  const far=Math.hypot(d.x-K.x,d.y-K.y);if(d.flash>.05&&far>12&&far<70){K.ox=K.x-d.x;K.oy=K.y-d.y;K.at=t;}
  K.x=d.x;K.y=d.y;const q=Math.max(0,Math.min(1,(t-K.at)/.16)),k=(1-q)**3;NEAR[0]=K.ox*k;NEAR[1]=K.oy*k;return NEAR;
}
function drawIan_(r,d,t,o={}){
  const fade=o.fade??1;
  if(fade<1&&((Math.floor(t*30)%7)/7)>=fade)return;                  // (he comes and goes in flickers, as the moths form)
  const K0=THROWN.get(d);if(K0){if(d.phase==='intro'&&K0.phase!=='intro'){MOTHS.delete(d);THROWN.delete(d);}else K0.phase=d.phase;}   // begun again: nothing of how he was last seen (Codex)
  const layer=Math.min(2,d.layer),folded=d.leg==='fold'||d.leg==='fold2'||d.phase==='won'||d.phase==='gone';
  const charging=d.leg==='charge'||d.leg==='charge2',at=knocked(d,t),x=Math.round(d.x+at[0]),y=Math.round(d.y+at[1])-Math.max(0,Math.min(4,Math.round((18-(FLOOR-d.y))/3)));   // (a little over where the rules have him when he is all but on the floor)
  const hot=o.cue&&d.phase==='fight'&&(d.leg==='fold'||d.leg==='fold2'||charging);
  const tone=d.leg==='fold2'||d.move==='m2'?0xa5d7bd:d.move==='m3'?0xebad6d:0x7fb8a8;          // M1 haze, M2 blade, M3 rust (the art bot)
  const S=mothPose(d,t,folded,charging,x,FLOOR-y,layer);
  if(d.late&&d.leg==='fold'){S.flap=1;S.fold=Math.min(S.fold,.5);}      // (v5.7) held a breath longer: the mantle stays up, from the first moment
  drawMothFigure(r,x,y,{layer,flap:S.flap,fold:S.fold,face:S.face,tilt:S.tilt,room:FLOOR-y,t,lead:hot?d.late&&d.leg==='fold'?0xebad6d:tone:0},d.flash>0?styles.flash:styles.ianBody,styles.ianEye,styles.ianRimHot);
  const fx=r.fx;fx.style(FX_ADD);
  if(o.cue&&d.phase==='fight'){
    const total=d.leg==='fold2'?d.R.m2[1]:d.R.fold+(d.late&&d.leg==='fold'?DUEL_LATE:0),p=Math.max(0,Math.min(1,1-d.timer/total)),ex=x-(d.face<0?0:1),go=(d.leg==='fold'||d.leg==='fold2')&&d.timer<.12;
    if(d.leg==='fold'&&d.move==='m1'){
      if(d.late)for(let i=0;i<3;i++)fx.rect(x-9+i*8,y-26-(i===1?3:0),2,p>i/3?4:2,p>i/3?0xffe6ad:0x5f8c80,.85);   // three breaths over him, one after another
      STAR(fx,ex,y,3+(Math.floor(t*16)%2)*2,0x8af0e0,.9);
      for(let i=0;i<4;i++){const a=i*1.57+.4,k=(1-p)*6;fx.rect(Math.round(ex+Math.cos(a)*k),Math.round(y+Math.sin(a)*k),1,1,0x5f8c80,.85);}
      if(!d.late||p>.3){const n=6+Math.round(p*4);for(let i=0;i<n;i++)fx.part(ex+d.face*(14+i*2),y,2,2,i>n-4?0xa5d7bd:0x6ea692,.8);}   // (Gemini, twice) aimed straight at the keeper, from outside his rim
    }else if(d.leg==='fold'&&d.move==='m2'){
      fx.rect(ex,y-4-(Math.floor(t*16)%2),1,9+(Math.floor(t*16)%2)*2,0x8af0e0,.85);fx.rect(ex-1,y-1,3,3,0x8af0e0,.8);   // (Gemini, twice) no cross: the eye only upright
      for(let i=0;i<3;i++){const q=(p*1.4+i/3)%1,side=i!==1;fx.rect(side?x-13+i*12:x-1,side?Math.round(y-10-q*8):Math.round(y-18-q*12),2,4,i%2?0x6ea692:0xa5d7bd,.85*(1-q*(side?.5:1)));}   // up and over: two beside the cowl, one above it
      for(let i=0;i<10;i++){if(i%3===2)continue;const a=Math.PI+i*Math.PI/9;fx.rect(Math.round(x+Math.cos(a)*18),Math.round(y+Math.sin(a)*20),2,2,0xa5d7bd,.6);}
    }else if(d.leg==='fold2'){
      STAR(fx,ex,y,4+(Math.floor(t*16)%2)*2,Math.floor(t*12)%2?0xffe6ad:0x8af0e0,.95);
    }else if(d.leg==='fold'&&d.move==='m3'){
      STAR(fx,ex,y,4+(Math.floor(t*16)%2)*2,Math.floor(t*10)%2?0xebad6d:0xffe6ad,.95);
      const bx=500,by=217;for(let i=0;i<4;i++){const q=(p*1.5+i/4)%1;fx.rect(Math.round(bx+(x-bx)*q)-1,Math.round(by+(y-by)*q-Math.sin(q*Math.PI)*8),3,1,i%2?0xebad6d:0xd8b373,.9*(1-q*.4));}   // (Gemini) embers pulled from the wick, 3 px
    }else if(d.leg==='charge'&&d.move==='m2'){
      for(let i=1;i<=5;i++)fx.rect(x-d.face*(16+i*6),y+2,4,2,0xa5d7bd,.6-i*.1);
    }
    if(go)STAR(fx,ex,y,6,0xfffbe8,1);                                 // the eye flashes: he goes now
    if(charging)for(let i=1;i<=3;i++)fx.rect(x-d.face*(16+i*7),y+(i%2)*6-2,5,2,0x5f8c80,.5-i*.12);
  }
  if(o.debug&&charging){fx.rect(x-14,y-17,28,1,0xff4060,.8);fx.rect(x-14,y+16,28,1,0xff4060,.8);fx.rect(x-14,y-17,1,34,0xff4060,.8);fx.rect(x+13,y-17,1,34,0xff4060,.8);}   // (?duelbox: his touch while it can hurt)
}
export const drawIan=held(drawIan_,(d,t,o)=>[d.x,d.y]);
const FX_HEAVY={blend:'alpha',lit:false,z:.37},FX_BLADE={blend:'alpha',lit:false,z:.37,gain:1.2},SINK=[0,.2,.5,.9];
/** (v3.4.1, the design bot: the weight of a miss had a sound and a line but nothing to look at) The blade between strokes
 *  while he is in the room. Heavy (1..3: how many misses in a row) it trails behind the keeper, its light gone out, its
 *  point nearer the floor each time, and ash falls from it; pressed for then, the point stirs and falls back (tug: seconds
 *  left). It lights up, a star at its point, as it is light again (glint: seconds left), and a last few grains fall until
 *  the misses are forgotten (settle: 1..0). Light, there is nothing to see: the blade is there only in the stroke, as everywhere. */
function drawBladeHand_(r,t,heavy,glint,tug=0,settle=0){
  const fx=r.fx,face=faceNow(),x=Math.round(explorer.x)-face*12,y=Math.round(explorer.y)-11,floor=Math.round(explorer.y)-1;
  if(heavy){
    const m=SINK[heavy],L=Math.round(15/Math.hypot(1,m)),lift=tug>0?2*Math.sin(Math.PI*tug/.16):0;
    const at=i=>Math.min(floor,y+Math.round(i*m))-Math.round(lift*i/L);
    fx.style(FX_HEAVY);                                              // (behind the keeper: over the coat it read as a strap)
    for(let i=0;i<L;i++){const px=x-face*i,py=at(i);fx.rect(px,py,1,i<L-2?2:1,0x0d202c,1);fx.rect(px,py-1,1,1,i<L-3?0x7b8c96:0x8fa0aa,1);}   // (the art bot: cold iron, apart from the grass and the dark)
    for(let i=0;i<heavy*2;i++){const q=(t*1.1+i/(heavy*2))%1,k=L-1-(i*3)%8;fx.rect(x-face*k,Math.min(floor+1,Math.round(at(k)+2+q*10)),1,1,i%2?0x5f8c80:0x24484f,1-q*q);}
    if(tug>0)fx.rect(x-face*(L-1),Math.min(floor+1,at(L-1)+2+Math.round((.16-tug)*50)),1,1,0x8fa0aa,1);
    return;
  }
  if(settle>0){fx.style(FX_HEAVY);for(let i=0;i<3;i++){const q=(t*1.1+i/3)%1;fx.rect(x-face*(5+i*2),Math.min(floor+1,Math.round(y+2+q*10)),1,1,i%2?0x7b8c96:0x5f8c80,settle*(1-q*q));}}
  if(glint>0){                                                       // (Gemini: at the hand the star was lost in the lantern) the blade that trailed lights up where it lies
    const a=Math.min(1,glint/.14),L=15,at=i=>y+Math.round(i*SINK[1]);fx.style(FX_BLADE);
    for(let i=0;i<L;i++)fx.rect(x-face*i,at(i)-1,1,i<L-2?2:1,i<L/2?0xbfe3c4:0xf4ffe8,a);
    fx.style(FX_ADD);STAR(fx,x-face*(L-1),at(L-1),3,0xf4ffe8,a);
  }
}
export const drawBladeHand=held(drawBladeHand_,(t,heavy,glint,tug,settle)=>[explorer.x,explorer.y],native);
/** His first glimpse (the art bot's section 7): folded at the edge of the new light, the eye first, the cloak a moment
 *  later; he breathes, then draws back 18 px unfolding and goes to ash and bronze grains. g: { x, y (the eye), face, t } */
function drawIanGlimpse_(r,g,t){
  const q=g.t;if(q>=2.6)return;
  const fx=r.fx,out=q>2?(q-2)/.6:0,x=Math.round(g.x-g.face*18*out),y=Math.round(g.y-(Math.floor(q*1.6)%2)*(out?0:2));
  if(q>=.35&&out<.7)drawMothFigure(r,x,y,{layer:0,flap:.9,fold:Math.max(0,1-out*5),face:g.face<0?-1:1,tilt:out*.5,t,lead:0},styles.ianFaint,styles.ianEye);
  else if(q<.35){fx.style(FX_ADD);fx.rect(x-(g.face<0?0:1),y,1,2,0xffe6ad,Math.min(1,q/.2));}
  if(out>0){fx.style(FX_ADD);for(let i=0;i<8;i++){const a=i*.785+.3,k=out*16;fx.rect(Math.round(x+Math.cos(a)*k),Math.round(y+Math.sin(a)*k*.6-out*6),1,1,i%2?0xa98a4e:0x3b6664,.85*(1-out));}}
}
export const drawIanGlimpse=held(drawIanGlimpse_,(g,t)=>[g.x,g.y]);
/** (v3.4) CLOAK_SCRAP, the art bot's 7x4: a torn strip of his cloak (navy-teal-black folds, 0x16323c to 0x3b6664,
 *  with a 2 px bronze hem at its end, 0xa98a4e and 0xd8b373) that the blade took in the meeting. It comes down in .7 s
 *  as a leaf does, swinging ±3 px, and lies on the floor for the rest of the night, drawn as a moth that sits (it is
 *  read on a dark floor); every 2.2 s one grain of 0x6ea692 rises from it. fall: 0..1 */
function drawScrap_(r,s,t){
  const b=r.batch,k=Math.min(1,s.fall),down=k>=1,sw=down?0:Math.round(Math.sin(k*Math.PI*3)*3);
  const at=s.x0!=null&&!down?s.x0+(s.x-s.x0)*(1-(1-k)*(1-k)):s.x;   // (the map bot: blown from where the blade met him to where it lands)
  const x=Math.round(at)-4+sw,y=Math.round(s.y0+(s.floor-3-s.y0)*k),flip=!down&&Math.floor(k*6)%2,m=(dx,w)=>flip?x+9-dx-w:x+dx;
  if(down){b.style(styles.dark);b.rect(x+1,y+5,7,1,0x0b1614);}                                       // on the stone lip, its torn foot over the edge
  b.style(styles.scrap);
  b.rect(m(4,4),y,4,1,0x24484f);b.rect(m(2,6),y+1,6,1,0x16323c);b.rect(m(2,6),y+2,6,1,0x16323c);b.rect(m(1,7),y+3,7,1,0x0d202c);
  b.rect(m(0,1),y+4,1,1,0x0d202c);b.rect(m(2,3),y+4,3,1,0x0d202c);b.rect(m(6,3),y+4,3,1,0x0d202c);   // darker than any grass, torn at the foot
  b.style(styles.scrapHem);b.rect(m(2,1),y+1,1,1,0xd8b373);b.rect(m(3,1),y+1,1,1,0xd8b373);b.rect(m(4,1),y+2,1,1,0xd8b373);b.rect(m(5,1),y+2,1,1,0xffe6ad);   // the bronze crease
  if(down){const q=((t+s.x*.37)%2.2)/1.1;if(q<1){r.fx.style(FX_ADD);r.fx.rect(x+4,Math.round(y-1-q*9),1,1,0x6ea692,.8*(1-q));}}
}
export const drawScrap=held(drawScrap_,s=>[s.x,s.floor]);
/** Him once the cloak is gone (the art bot's section 1): the engine's biped rig, bare-headed, a hood of haze and a
 *  bronze tabard, kneeling to the beacon as the light breaks, then rising; by the answer he sits (the window kept shut)
 *  or stands looking up at it (opened). pose: { k: 'fold' | 'kneel' | 'stand' | 'sit' | 'look', a, rise } */
// What is seen of him is drawn over the rig's joints (ian.js, v4.3), as the keeper is.
export const ianFigure=createHero({
  H:31,skin:VOID,top:TUNIC,outline:0x15282b,head:.25,build:.92,hem:.36,name:'ian',
  ground:(x,y)=>(groundProbe?groundProbe(x,y):NaN),
});
const IAN_ANIM={x:0,y:0,vx:0,vy:0,facing:1,grounded:true},IAN_AT={x:NaN,t:-1,crouch:0,bow:0,sit:0,wrap:0};
function drawIanPerson_(r,x,footY,t,pose,night=false){
  if(pose.a<.3)return;                                               // (in a room still dark he is seen only by a light)
  const face=x<500?1:-1;                                             // (toward the beacon at x 500, from either side of it)
  if(pose.k==='fold'){IAN_AT.x=NaN;drawMothFigure(r,Math.round(x),Math.round(footY)-35,{layer:2,flap:0,fold:1,face:face<0?-1:1,tilt:0,t:0,lead:0},styles.ianBody,styles.ianEye);return;}
  const want=pose.k==='kneel'?[1+5*(1-(pose.rise||0)),.10+.18*(1-(pose.rise||0))]:pose.k==='sit'?[0,.16]:pose.k==='look'?[0,-.12]:pose.k==='shield'?[4.5,.42]:[1,.10];   // (Gemini: risen, a little of the bow stays)
  const since=t-IAN_AT.t,dt=IAN_AT.t<0?1/60:Math.max(0,Math.min(.05,since));IAN_AT.t=t;
  if(IAN_AT.x!==x||since<0||since>.25){                              // seen anew (another place, out of the cloak, back in the room): already as he is
    IAN_AT.x=x;ianFigure.reset(x,footY,face);IAN_AT.crouch=want[0];IAN_AT.bow=want[1];IAN_AT.sit=pose.k==='sit'?1:0;IAN_AT.wrap=pose.k==='shield'?1:0;}
  IAN_ANIM.x=x;IAN_ANIM.y=footY;IAN_ANIM.facing=face;
  ianFigure.update(dt,IAN_ANIM);
  const g=Math.min(1,dt*10),D=ianFigure.R.dims,P=ianFigure.R.pose;    // (eased: nothing snaps, and since v4.3 neither sitting down nor the cloak)
  IAN_AT.crouch+=(want[0]-IAN_AT.crouch)*g;IAN_AT.bow+=(want[1]-IAN_AT.bow)*g;IAN_AT.sit+=((pose.k==='sit'?1:0)-IAN_AT.sit)*g;IAN_AT.wrap+=((pose.k==='shield'?1:0)-IAN_AT.wrap)*g;
  const s=IAN_AT.sit,q=Math.min(1,Math.max(0,(IAN_AT.crouch-1)/5)),w=IAN_AT.wrap;
  P.crouch+=IAN_AT.crouch+(D.hipV-D.H*.15)*s;P.bow+=IAN_AT.bow;P.legs='stand';
  // the near hand out toward the fire, off the body (the art bot); the far one on the knee he gets up by, on both when he sits,
  // and never behind his back like a wing (Gemini); both round the last spark (v3.9)
  P.hands[0]=4.2+3.3*w;P.hands[1]=13.5-2.5*s-2*w;P.hands[2]=4+2.5*q+3.5*s;P.hands[3]=12.5-3*q-4*s;
  ianFigure.R.build();
  drawIanFigure(r,ianFigure.R,x,footY,pose.k==='look',IAN_AT,t,night,!!pose.spark,styles.keeper);
  if(pose.k==='shield'&&pose.spark)drawSpark(r,x,footY,face,t);
}
export const drawIanPerson=held(drawIanPerson_,(x,footY,t,pose,night)=>[x,footY],native);
/** (v3.9, the art bot) In the hollow of his cloak, the last of the home fire. */
function drawSpark(r,x,footY,face,t){
  const b=r.batch,tk=Math.floor(t*8);
  const sx=x+face*12,sy=footY-10;
  b.style(styles.glow);b.rect(sx-1,sy,3,2,0xb86b42);b.rect(sx-(tk%3?1:0),sy-2,2,3,0xebad6d);b.rect(sx,sy-1,1,2,0xffe6ad);
  r.fx.style(FX_ADD);for(let i=0;i<3;i++){const q=(t*.6+i*.333)%1;r.fx.rect(sx+(i-1)*2,Math.round(sy-3-q*12),1,1,0xebad6d,.6*(1-q));}
  HOME_LIGHT.x=sx;HOME_LIGHT.y=sy-2;HOME_LIGHT.radius=46+tk%3;HOME_LIGHT.intensity=1.25;r.addLight(HOME_LIGHT);
}
/** The frozen sky's frost, falling slowly inside the window (FX on the wall plane), and the breath of cold when the sky
 *  answers in the duel (burst: seconds left). a: 0 when the window has been opened. */
/** (v3.4, Gemini) the far road where the window was opened: thin streaks of a cold wind drift through the dark air. */
export function drawColdDrift(r,t){
  const fx=r.fx,cx=r.camera.x,cy=r.camera.y;fx.style(FX_FAR);
  for(let i=0;i<16;i++){const v=34+(i%4)*9,x=Math.round(cx+((i*137+t*v)%560)-40),y=Math.round(cy+22+((i*53)%190)+Math.sin(t*.7+i)*3);fx.rect(x,y,3,1,i%3?0x5f8c80:0xa5d7bd,.35*(.6+.4*Math.sin(t*1.3+i*2.1)));}
}
export function drawFrost(r,t,a,burst=0){
  if(a<=0&&burst<=0)return;
  const fx=r.fx,cx=Math.floor(r.camera.x),cy=Math.floor(r.camera.y),x0=500+drift(r.camera.x,WALL_P),y0=137+drift(r.camera.y,WALL_P);
  fx.style(burst>0?FX_ADD:FX_FAR);                                   // (Gemini) the burst over the dark and the tracery
  const n=burst>0?22:7;
  for(let i=0;i<n;i++){
    const ang=i*2.39996,rad=8+((i*37)%60),y=Math.round(y0+Math.sin(ang)*rad*.8+((t*4+i*13)%24)-12),x=Math.round(x0+Math.cos(ang)*rad);
    if(Math.hypot(x-x0,y-y0)<68)fx.rect(x,y,burst>0&&i%2?2:1,burst>0&&!(i%2)?2:1,i%3?0xeae3c5:0xa5d7bd,(burst>0?.65:.28)*(a>0?a:1));
  }
  if(burst>0){const k=1-burst/1.6,grow=Math.min(1,k*3),hold=Math.min(1,(1-k)*1.8)*.85;
    for(let i=0;i<10;i++){const an=i*Math.PI/5+.3,L=Math.round((10+i%3)*grow),c=Math.cos(an),s=Math.sin(an),flat=Math.abs(c)>Math.abs(s);
      for(let j=0;j<L;j++){const th=Math.max(1,Math.round(3*(1-j/L))),px=Math.round(x0+c*(66-j)),py=Math.round(y0+s*(66-j));
        if(flat)fx.rect(px,py-(th>>1),1,th,j%3?0xa5d7bd:0xe6fff0,hold);else fx.rect(px-(th>>1),py,th,1,j%3?0xa5d7bd:0xe6fff0,hold);}}   // the window freezes in from its ring, 3 px tapering to 1
  fx.style(FX_FAR);drawArcs(r,x0,y0,Math.round(70-28*k),0xe6fff0,.5*(1-k),Math.floor(k*6));}
}
