// The keeper of the garden's light as it is drawn (v5.1): the pilgrim of the concept art itself, turned into px, one
// drawing for each part of a motion (keeper-art.js, made by a script from the pose sheets, never by hand). The rig (art.js
// `explorer`) says what the keeper is doing; this file says which drawing shows it, where its lantern hangs and where its
// free hand is. A drawing stays for three ticks at least, except where a hit, a cut, a dash or a plunge breaks in.
import { contactShadow, Z } from './engine/pixelcore.js';
import * as ART from './keeper-art.js';
import { S as PER, toUnit } from './grow.js';

const EYE=ART.KEEPER_EYE,GLOW=ART.KEEPER_GLOW;
const BOX=new Float64Array(4);
/** One drawing: px [column, row, ink, how many] from the feet, and the px of the lantern's glass. */
const runs=f=>{
  const out=[],glass=[];
  f.rows.forEach((s,j)=>{for(let i=0;i<s.length;){const c=s.charCodeAt(i);let n=1;while(s.charCodeAt(i+n)===c)n++;if(c!==46){const v=c>96?c-70:c-64;out.push(f.at[0]+i,f.at[1]+j,v,n);if(GLOW.includes(v))for(let k=0;k<n;k++)glass.push(f.at[0]+i+k,f.at[1]+j,v);}i+=n;}});
  const x0=f.at[0],w=Math.max(...f.rows.map(s=>s.length));
  return {box:[x0,f.at[1],w,f.rows.length],lamp:f.lamp,hand:f.hand||null,tip:f.tip,px:Int16Array.from(out),glass:Int16Array.from(glass)};
};
/** Every drawing by the name of its motion. */
export const POSES=Object.fromEntries(Object.entries(ART.POSES).map(([k,v])=>[k,v.map(runs)]));
// (v6.0) a hand laid on the glass: the drawing that looks up, and the arm of the one that cuts upwards, set to its shoulder
const ARM=[[-44,12,'WY'],[-43,12,'WYW'],[-42,10,'WYYY'],[-41,8,'WWY'],[-40,7,'YYY'],[-39,5,'LLWY'],[-38,3,'LQQQY'],[-37,3,'LLL'],[-36,2,'HQQ']];
POSES.touch=POSES.look.map(f=>({...f,px:Int16Array.from([...f.px,...ARM.flatMap(([y,x,s])=>[...s].flatMap((c,i)=>[x+i,y,c.charCodeAt(0)-64,1]))]),box:[f.box[0],f.box[1],Math.max(f.box[2],16-f.box[0]),f.box[3]]}));
/** Whether the hand is on the glass. */
export const TOUCH={on:false};
const INK=[0,...ART.KEEPER_INK];
// at night the lantern is all the light there is and hangs a hand away: the same cloth, deeper, or it washes out
const NIGHT=INK.map((c,i)=>i===EYE||GLOW.includes(i)?c:[[16,.42],[8,.52],[0,.72]].reduce((a,[q,m])=>a|Math.round((c>>q&255)*m)<<q,0));
const CYCLE=80;                                                      // px the keeper covers in the eight drawings of the run, ten to each: three ticks at a full run (v5.2; the planted foot gives way by one px a drawing)
/** (v6.4) How many times a foot has come down in the run: the second and the sixth drawing. */
export const FOOT={n:0};
const TIP=new Int32Array(2),LAMP=[0,0],HAND=[0,0];
/** The hood's highest point (where the bud of the last story opens), px from the feet. */
export const hoodTip=TIP;
/** Where the lantern of the present drawing hangs, and the free hand where the drawing shows one, world px. */
export const lampAt=LAMP,handAt=HAND;

/** (v5.4) Before the first light: kneeling, eyes shut, the glass of the lantern dark. */
export const FIRST={kneel:false,shut:false,out:false};
/** (v6.8) The lantern laid down: `away`, it does not hang there; k (0..1), how little light falls on the one who left it. */
export const DIM={k:0,away:false};const LAMP_INK=new Set([4,6,9,16,22,25,26]);
const COLD=INK.map((c,i)=>i===EYE?c:[[16,.34],[8,.48],[0,.68]].reduce((a,[q,m])=>a|Math.round((c>>q&255)*m)<<q,0));

// (v6.5, docs/decisions/0066) While the keys lead the keeper, what is drawn follows the body itself and not the rig, which
// comes three ticks behind it: the game says here, before each tick of the figure, which way it is to be seen (`face`), which
// way is asked for (`ax`) and how fast it really goes, units/s. A scene leaves it alone, and the rig leads as before.
export const WILL={on:false,face:1,ax:0,vx:0,vy:0,ground:true,met:0};   // (met: how fast the ground was met, told by the body itself)
/** Coming down as fast as this is hard: a leap on the level is not, a fall from a high shelf is. The drawing, the dust and the sound all ask here. */
export const HARD=310;
/** What the feet did in this tick, for the dust under them: 'start', 'stop', 'turn' or '', and which way they were going. */
export const GAIT={said:'',dir:1};

const FRESH={g:'still',gt:0,tf:1,tried:0,off:0,top:0,mid:.095,white:0};
const S={t:0,f:1,phase:0,name:'idle',i:0,held:9,push:0,air:false,vy:0,down:0,flap:0,slam:0,still:0,skid:0,shown:POSES.idle[0],...FRESH};
// what breaks into any drawing at once
const SHARP=new Set(['hurt','down0','down1','rise0','rise1','thrust0','thrust1','air0','air1','dash0','dash1','stomp','slam','wing0','wing1','glide']);
/** (v6.5) The drawing of the blow itself, now. */
export function strikeNow(E,kind){S.name=(POSES[kind+'1']?kind:'air')+'1';S.i=0;S.held=0;S.shown=POSES[S.name][0];place(E);}
/** (v6.5) Struck: the keeper is thrown back in the tick it happens, not after the stillness, and is all light for so many ticks. */
export function flinch(){S.name='hurt';S.i=0;S.held=0;S.shown=POSES.hurt[0];S.white=3;}
/** One tick of the stillness of a blow. */
export function heldStill(){if(S.white>0)S.white--;}
// (two tones, so that it is still the keeper and not a white cut-out: the art bot)
const PALE=INK.map((c,i)=>i===EYE?0x0d202c:(c>>16)*.3+(c>>8&255)*.59+(c&255)*.11>92?0xf4ffe8:0xcbc5a7);
/** Up from the knee, by the drawing a landing ends with. */
export function stand(){S.down=.1;S.mid=.095;S.held=9;}
const loop=(name,fps)=>[name,Math.floor(S.t*fps)%POSES[name].length];
const LAND=.17;
const enter=(g,said)=>{S.g=g;S.gt=0;if(g==='run')S.phase=5/8;if(said){GAIT.said=said;GAIT.dir=Math.sign(WILL.vx)||WILL.face;}};
/** The feet on the ground, a tick at a time: still, go (off the mark), run, stop (heels first, for as long as the body really
 *  slides and two ticks more), up, ease (a step or two let go again), turn (heels first the old way until the body itself has
 *  turned), about (down over the foot, the new way), touch (come down on the run). */
function gait(landed){
  const v=WILL.vx,sp=Math.abs(v),ax=WILL.ax,dir=Math.sign(v),was=S.g;S.gt++;
  if(ax!==S.tried||sp>20)S.tried=0;
  if(landed){
    const hard=(WILL.met||S.vy)>=HARD;WILL.met=0;
    if(ax&&dir===ax&&sp>75){enter('touch');S.touch=hard?3:2;S.hard=hard;}else{enter('still');if(S.vy>120){S.down=hard?9/60:6/60;S.mid=hard?4.5/60:3.5/60;}}
  }
  if(S.g==='touch'){if(!ax||v*ax<0||S.gt>=S.touch)enter('run');else return;}
  if(!ax){
    if(sp>0){
      if(S.g==='run'||S.g==='about'||S.g==='go'||S.g==='turn')S.top>=100?enter('stop','stop'):enter('ease');
      else if(S.g==='still'&&sp>40)enter('stop');                   // (set moving by something else: thrown back, pushed)
    }else if(S.g==='stop'){if(!S.rest)S.rest=S.gt;if(S.gt>=S.rest+2)enter('still');}
    else if(S.g==='up'){if(S.gt>=3)enter('still');}
    else S.g='still';
  }else if(v*ax<0&&sp>=1){
    if(S.g!=='turn'){if(sp>60&&was!=='go'&&was!=='about'){S.tf=S.f===dir?dir:ax;enter('turn',sp>=100?'turn':'');}else if(S.g!=='about')enter('about');}
  }else if(S.g==='turn')enter('about');
  else if(S.g==='about'?S.gt>=2:S.g==='go'&&S.gt>=3){if(sp>0)enter('run');else{enter('still');S.tried=ax;}}   // (against a wall the keeper leans once and then stands)
  else if(S.g==='run'){if(sp<5){enter('still');S.tried=ax;}}
  else if(S.g!=='go'&&S.g!=='about'&&!S.tried)enter('go');
  if(S.g!=='stop')S.rest=0;
  if(S.g==='go'&&S.gt===2){GAIT.said='start';GAIT.dir=ax;}
  S.top=sp;
}
const STEPS={go:'gather',about:'gather',ease:'gather',stop:'skid',turn:'skid',up:'up'};
/** Which drawing now. o: what art.js knows of the moment. */
function choose(E,vx,vy,o,air,st){
  const turn=E.R.pose.turn,fast=Math.abs(vx);
  if(o.hurt)return ['hurt',0];
  if(o.dive&&air)return ['stomp',0];
  if(S.slam>0)return ['slam',0];
  if(o.swing>=0&&o.swing<.3){
    const k=o.kind==='down'||o.kind==='rise'||o.kind==='thrust'?o.kind:'air';
    if(o.swing<.24)return [k+(o.swing<(k==='down'?.07:.045)?'0':'1'),0];        // (from over the hood the fist comes down once the light is ahead of it)
    if(!air&&fast<40&&!(S.down>0))return ['thrust0',0];                            // the blade is put away, the lantern still behind
  }
  if(o.dash)return o.dashT<.05?['dash0',0]:loop('dash1',14);
  if(o.swim)return ['swim',Math.floor(S.t*(fast>20?4.5:2.4))%4];
  if(o.glide)return loop('glide',7);
  if(S.flap>0)return [S.flap>.11?'wing0':'wing1',0];
  if(air){
    if(vy<-140)return ['rise',0];if(vy<-50)return ['rise2',0];if(vy<60)return ['apex',0];if(vy<190)return ['fall',0];return loop('drop',11);
  }
  if(WILL.on){
    if(S.g==='run')return ['run',Math.floor(S.phase*8)%8];
    if(S.g==='touch')return [S.hard&&S.gt<2?'land':'gather',0];
    if(STEPS[S.g])return [STEPS[S.g],0];
  }
  if(st==='anticipate')return ['gather',0];
  if(st==='run'){
    if(vx*S.f<-15)return ['skid',0];                                  // turned about at speed: the heels first
    if(S.push>0)return ['gather',0];
    return ['run',Math.floor(S.phase*8)%8];
  }
  if(S.down>0)return [S.down>S.mid?'land':'up',0];
  if(S.skid>0)return ['skid',0];
  if(o.rest||FIRST.kneel)return loop('kneel',FIRST.shut?1.2:2.5);
  if(TOUCH.on)return loop('touch',1.4);
  if(!WILL.on&&Math.abs(turn)<.4)return ['front',0];
  const q=S.still%11;if(q>7.5&&q<10)return loop('look',1.4);          // left alone, the keeper looks up now and then
  return loop('idle',2.5);
}
/** Once per tick, after the rig has its pose. */
export function tickKeeper(E,dt,vx,vy,o){
  let st=E.states.state,air=st==='rise'||st==='apex'||st==='fall',run=st==='run',f=E.R.pose.turn<0?-1:1;
  S.t+=dt;S.held++;if(S.white>0)S.white--;GAIT.said='';let now=false;
  if(WILL.on){
    vx=WILL.vx;vy=WILL.vy;S.off=WILL.ground?0:S.off+1;air=!o.swim&&(S.off>1||S.off>0&&vy<-50);now=air!==S.air;
    if(air||o.swim||o.dash||o.dive){if(air||o.swim)S.g='still';S.gt=0;S.tried=0;S.top=Math.abs(vx);}
    else{
      if(S.dash){if(WILL.ax&&vx*WILL.ax>0)enter('run');else enter('stop','stop');}
      gait(S.air);now=now||S.g!=='still'||S.down>0;
    }
    run=!air&&S.g==='run';st=air?'fall':run?'run':S.g==='still'?'idle':'steps';f=S.g==='turn'&&!air&&!o.dash&&!(o.swing>=0&&o.swing<.24)?S.tf:WILL.face<0?-1:1;
    S.push=0;S.skid=0;if(run||air||S.g!=='still')S.down=0;else S.down=Math.max(0,S.down-dt);
  }
  else{
    if(run&&!S.run&&!S.air&&!o.dash&&!S.dash){S.push=.05;S.phase=5/8;}else S.push=Math.max(0,S.push-dt);
    if(!run&&S.run&&!air&&(S.fast>90||o.brake>.3))S.skid=.1;else S.skid=run||air?0:Math.max(0,S.skid-dt);
    if(S.dash&&!o.dash&&!air&&!run)S.skid=.12;
    if(S.air&&!air&&S.vy>120&&!run){S.down=LAND;S.mid=LAND-.075;}else S.down=run||air?0:Math.max(0,S.down-dt);
    S.g='still';
  }
  if(run)S.phase=(S.phase+Math.abs(vx)*PER*dt/CYCLE)%1;
  if(air&&S.air&&vy<S.vy-150&&!o.dash)S.flap=.2;else S.flap=air?Math.max(0,S.flap-dt):0;   // (v4.5) wings beaten in the air
  if(o.dive&&!air)S.slam=.14;else S.slam=run||air?0:Math.max(0,S.slam-dt);
  S.still=st==='idle'&&!o.rest&&!(o.swing>=0)&&!o.hurt?S.still+dt:0;
  S.run=run;S.air=air;S.vy=vy;S.fast=Math.abs(vx);S.dash=o.dash;S.blink=FIRST.shut||!!E.R.pose.blink;
  const [name,i]=choose(E,vx,vy,o,air,st),same=name===S.name;WILL.on=false;
  if(same||now||S.held>=3||SHARP.has(name)||f!==S.f){if(!same)S.held=0;S.name=name;S.i=i;}
  const foot=S.name==='run'&&(S.i===1||S.i===5)?S.i:0;if(foot&&foot!==S.foot)FOOT.n++;S.foot=foot;
  S.f=f;S.shown=POSES[S.name][S.i]||POSES[S.name][0];place(E);
}
function place(E){
  const F=S.shown,X=Math.round(E.x),Y=Math.round(E.y);
  LAMP[0]=X+S.f*F.lamp[0];LAMP[1]=Y+F.lamp[1];HAND[0]=X+S.f*(F.hand?F.hand[0]:4);HAND[1]=Y+(F.hand?F.hand[1]:-20);TIP[0]=S.f*F.tip[0];TIP[1]=F.tip[1];
}
/** Put down somewhere new: standing. */
export function resetKeeper(facing){Object.assign(S,{f:facing,phase:0,name:'idle',i:0,held:9,push:0,air:false,run:false,dash:false,vy:0,fast:0,down:0,flap:0,slam:0,still:0,skid:0,shown:POSES.idle[0]},FRESH);}
/** Which way the keeper is drawn: the blade, its light and what hangs on the keeper go by it. */
export const faceNow=()=>S.f;
/** The drawing shown now (for the tests and the film): its name and its number. */
export const poseNow=()=>[S.name,S.i,S.f];
/** Draw the keeper at the rig's drawn root. @param {any} cloth its own style @param {any} glow the style of the eye @param {any} flame the style of the lantern's glass @param {boolean} night by lantern light only */
export function drawKeeper(r,E,cloth,glow,flame,night=false){
  const F=S.shown,f=S.f,ink=S.white>0?PALE:FIRST.out||DIM.k>.7?COLD:night||DIM.k>.3?NIGHT:INK,away=DIM.away,lx=F.lamp?F.lamp[0]:0,ly=F.lamp?F.lamp[1]:0,X=Math.round(E.x),Y=Math.round(E.y),P=F.px,[bx,by,bw,bh]=F.box;place(E);
  r.batch.style(cloth);
  for(let k=0;k<P.length;k+=4){
    if(away&&LAMP_INK.has(P[k+2])&&Math.abs(P[k]+P[k+3]/2-lx)<8&&Math.abs(P[k+1]-ly)<10)continue;
    const n=P[k+3],v=P[k+2],eye=v===EYE,x=X+(f>0?P[k]:-P[k]-n);if(eye&&!S.blink)r.batch.style(glow);
    r.batch.rect(x,Y+P[k+1],n,1,ink[eye&&S.blink?ART.KEEPER_SHUT:v]);if(eye)r.batch.style(cloth);
  }
  if(!FIRST.out)r.batch.style(flame);if(!away)for(let k=0;k<F.glass.length;k+=3)r.batch.rect(X+(f>0?F.glass[k]:-1-F.glass[k]),Y+F.glass[k+1],1,1,INK[F.glass[k+2]]);
  BOX[0]=toUnit(X+(f>0?bx:-bx-bw),E.x);BOX[1]=toUnit(Y+by,E.y);BOX[2]=bw/PER;BOX[3]=bh/PER;
  const air=E.R.pose.air>0?Math.round(E.R.pose.air*PER):0;
  contactShadow(r.fx,X,Y+air,15,Z.HERO+.004,air);
}
/** The box drawn last, in the units of the room [x, y, w, h]. */
export const keeperBox=()=>BOX;
