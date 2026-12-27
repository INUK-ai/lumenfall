// The garden answers the keeper (v2.1). pixelcore's living kits (references/life.md) on the play plane of each room:
// one wind, grass that parts round the keeper's feet, vines that lean away, a flock that flees and comes home, and
// fireflies that gather where a lantern burns. Everything is seeded per room and nothing is allocated per tick.
import { createWind, createCollider, createLife, createBlades, createStrands, createCritters, makeStyle, liftArt, createPainted, createSprite } from './engine/pixelcore.js';
import { geometry as unitsOf } from './world.js';
import { S, PX, RX, RY } from './grow.js';
import { regionOf } from './regions.js';
import { KITS } from './regions-art.js';
import { RAMPS, BARE, coverOf, rng, slabPieces, rootGate, shaftGate, holeGate } from './art.js';


const BIRD=[RAMPS.STONE[11],RAMPS.STONE[7],RAMPS.GOLD[4]],BAT=[RAMPS.HAZE[4],RAMPS.HAZE[7],RAMPS.HAZE[9]];
const FLY=makeStyle({z:.33,occ:0,emis:190,emisGI:null,outline:null,shade:'flat'});
const BOX={x:0,y:0,w:10*S,h:18*S};
/** fireflies of one burning lantern (Gemini's numbers): 3 round a lantern, 4 once the room is awake; ellipse px, px/s, blink s */
export const FIREFLY={count:4,rx:[10,22],ry:[6,13],speed:[14,24],blink:[1.6,2.6],core:0xfff2b8,halo:0xffd275};
const HALO={blend:'add',lit:false,z:.33};
/** A struck lantern swings (Gemini's numbers): px at the body, seconds of a swing, decay per second. A lantern that
 *  was just kindled swings its full width; one that already burns only rings. The last chain link moves half as far. */
export const SWING={kindled:4,lit:3,period:.9,decay:1.1,bell:5,bellPeriod:1.5,bellDecay:1.1};
export const DRAW_BACK={far:58,time:1.7};                         // (v5.0) the roots over a way the morning opened: how far they go, px, and in how long
const DARK_GLASS=[0x2f,0x27,0x1c];
/** The lantern's art with its glass out: the same px, no glow. */
function unlit(art){
  const d=createSprite(art.w,art.h);d.albedo.set(art.albedo);d.aux.set(art.aux);if(art.mat)d.needMat().set(art.mat);
  for(let p=0;p<d.aux.length;p+=4)if(d.aux[p+1]>0){d.aux[p+1]=0;d.albedo[p]=DARK_GLASS[0];d.albedo[p+1]=DARK_GLASS[1];d.albedo[p+2]=DARK_GLASS[2];}
  return d;
}
/** (v5.2, docs/decisions/0044) The kits live in the px of the picture: the solids of a room as they are drawn. */
const geometry=room=>unitsOf(room).map(g=>({...g,x:RX(g.x),y:RY(g.y),w:RX(g.x+g.w)-RX(g.x),h:g.kind==='ledge'?10:RY(g.y+g.h)-RY(g.y)}));
/**
 * @param {any} room a ROOMS entry
 * @param {{ asleep?: boolean, play?: any, wall?: any, night?: boolean, lit?: boolean[] }} [o] asleep: a room of the
 *   long night whose lanterns do not all burn (bats, not birds); play / wall: the baked buffers of those layers (the
 *   hanging lanterns and the belfry's bell are lifted out of them, so that they can move); night + lit: which burn
 */
export function createLiving(room,o={}){
  const WIDE=RX(room.width);
  const random=rng(room.seed*31+5),platforms=geometry(room),cover=coverOf(room),kit=KITS[regionOf(room)];
  const wind=createWind({x:room.theme==='canopy'?4:9,gust:room.theme==='aqueduct'?20:13,seed:room.seed});
  const life=createLife({wind,collider:createCollider({rects:platforms.map(g=>[g.x,g.y,g.w,g.h])}),view:PX,seed:room.seed});
  const flocks=[];
  let widest=null;
  for(const [i,g] of platforms.entries()){
    if(g.kind==='ground'&&room.theme==='snow')continue;
    if(g.kind==='ground'){
      // patches, never one lawn: the baked tufts stay between them
      for(let x=g.x+12+Math.floor(random()*40);x<g.x+g.w-44;x+=(128+Math.floor(random()*120))/Math.max(.4,kit.grass)){
        const w=Math.min(48+Math.floor(random()*68),g.x+g.w-10-x);
        life.add(createBlades({x,y:g.y,w,colors:cover.slice(3,9),preset:random()<.2?'sprouts':'grass',th:2,gap:5,z:.405,front:.3,seed:room.seed+i*7+x}));
      }
    }else{
      if(g.w>=74&&kit.hang&&!BARE.has(room.theme))life.add(createStrands({x:g.x+14,y:g.y+10,w:g.w-28,len:14,lenVar:.6,preset:'vine',colors:cover.slice(1,6),th:2,loops:0,density:.3,z:.416,seed:room.seed+i*13}));
      if(!widest||g.w>widest.w)widest=g;
    }
  }
  // long vines from above, away from the doors
  if(!BARE.has(room.theme)&&kit.hang)for(let k=0;k<3;k++){
    const x=Math.round(WIDE*(.2+.3*k)+(random()-.5)*60);
    life.add(createStrands({x,y:0,w:0,len:60+Math.floor(random()*58),preset:'vine',colors:cover.slice(2,8),th:2,z:.5,seed:room.seed+90+k}));
  }
  // one flock: birds on the widest ledge of a room that is awake, bats under it while the room sleeps
  // (v2.2: when the room wakes the bats leave for good and, once they are gone, the birds are there)
  let bats=null,leaving=-1;
  const birds=()=>{const x=widest.x+Math.round(widest.w*.3),step=Math.round(widest.w*.2);return createCritters({spots:[[x,widest.y],[x+9,widest.y],[x+step*2,widest.y]],preset:'birds',colors:BIRD,scare:80,seed:room.seed+3});};
  if(widest){
    const x=widest.x+Math.round(widest.w*.3),step=Math.round(widest.w*.2);
    if(o.asleep)bats=life.add(createCritters({spots:[[x,widest.y+8],[x+step,widest.y+8],[x+step*2,widest.y+8]],preset:'bats',perch:'under',colors:BAT,scare:85,seed:room.seed+3}));
    flocks.push(bats||life.add(birds()));
  }
  // The hanging lanterns are baked bronze. Each is cut out of the play layer in two pieces (the lantern, the last
  // link of its chain) and put back as painted art that moves in whole px: lit, shaded and occluded as it was baked.
  const hung=[];
  if(o.play)for(const [i,[ux,uy]] of room.lamps.entries()){
    const x=RX(ux),y=RY(uy),link=liftArt(o.play,x-3,y-38,7,22,{z:[.456,.464]}),bright=liftArt(o.play,x-7,y-20,14,31,{z:[.432,.455]});   // (.432: the glass is a cylinder and its middle is nearer; a narrower cut left it behind, lit)
    const lit=!o.night||!!(o.lit&&o.lit[i]);
    const h={x,y,t:9,amp:0,d:0,bright,dark:o.night?unlit(bright):null,body:null,
      link:life.add(createPainted({layer:o.play,name:'play',art:link,x:x-3,y:y-38,anchor:[0,0]}))};
    h.body=life.add(createPainted({layer:o.play,name:'play',art:lit?bright:h.dark,x:x-7,y:y-20,anchor:[0,0]}));
    hung.push(h);
  }
  // the belfry's bell, lifted out of the wall layer: it swings when its room wakes
  const bellX=RX((room.hangs??528)-34),bellY=RY(58),bell=room.theme==='belfry'&&o.wall?{t:9,d:0,kit:life.add(createPainted({layer:o.wall,name:'wall',art:liftArt(o.wall,bellX,bellY,RX((room.hangs??528)+34)-bellX,RY(121)-bellY,{z:[.5875,.5965]}),x:bellX,y:bellY,anchor:[0,0],plane:{parallax:.72,z:.65}}))}:null;
  // (v4.8.2) the cracked slabs that still hold, in pieces laid over the baked stone
  const slabs=new Map();let cleared=null;
  if(o.play)for(const s of o.slabs||[]){
    const {parts,gaps}=slabPieces(room,s);
    slabs.set(s[4],{gaps,parts:parts.map(q=>({...q,kit:life.add(createPainted({layer:o.play,name:'play',art:q.art,x:q.x,y:q.y+q.loose,anchor:[0,0],mode:'over'}))}))});
  }
  // (v4.9) roots over a way that is not open at this hour
  const gates=(o.play?room.doors:[]).filter(d=>o.rooted&&o.rooted(d)).map(d=>({d,kit:null,...(d.side==='up'?shaftGate(room,d):d.side==='down'?holeGate(room,d):rootGate(room,d.side,d.over))}));
  // every firefly's own orbit, fixed at load: rx, ry, angular speed, phase, blink period
  const flies=new Float32Array(room.lamps.length*FIREFLY.count*5),between=(r)=>r[0]+random()*(r[1]-r[0]);
  for(let k=0;k<flies.length;k+=5){
    flies[k]=between(FIREFLY.rx);flies[k+1]=between(FIREFLY.ry);flies[k+2]=between(FIREFLY.speed)/flies[k]*(random()<.5?-1:1);
    flies[k+3]=random()*Math.PI*2;flies[k+4]=between(FIREFLY.blink);
  }
  return {
    life,
    /** every tick: the keeper's body moves the kits */
    update(dt,body,vx,vy,cam){
      BOX.x=body.x*S;BOX.y=body.y*S;life.actor(BOX,vx*S,vy*S);life.update(dt,cam);
      if(leaving>0){leaving-=dt;if(leaving<=0&&bats){life.remove(bats);bats=null;flocks.length=0;flocks.push(life.add(birds()));}}
      for(const h of hung){
        if(h.t>3)continue;
        h.t+=dt;
        const d=h.t>3?0:Math.round(h.amp*Math.sin(h.t*Math.PI*2/SWING.period)*Math.exp(-SWING.decay*h.t));
        if(d!==h.d){h.d=d;h.body.moveTo(h.x-7+d,h.y-20);h.link.moveTo(h.x-3+Math.trunc(d/2),h.y-38);}
      }
      for(const g of gates)if(g.back>=0&&g.kit){                       // (v5.0) the roots draw back the way they came, in whole px
        g.back+=dt;const s=Math.round(DRAW_BACK.far*Math.min(1,g.back/DRAW_BACK.time)**2),[dx,dy]=g.d.side==='up'?[0,-1]:[g.d.side==='left'?-1:1,0];
        if(g.back>=DRAW_BACK.time){g.kit.remove();life.remove(g.kit);cleared=g.kit;g.kit=null;g.back=-1;}else g.kit.moveTo(g.x+dx*s,g.y+dy*s);
      }
      if(bell&&bell.t<=4){
        bell.t+=dt;
        const d=bell.t>4?0:Math.round(SWING.bell*Math.sin(bell.t*Math.PI*2/SWING.bellPeriod)*Math.exp(-SWING.bellDecay*bell.t));
        if(d!==bell.d){bell.d=d;bell.kit.moveTo(bellX+d,bellY);}
      }
    },
    /** the roots over a way give it free, or close over it */
    gate(open,slow=false){for(const g of gates){const shut=!open(g.d);if(!shut&&g.kit&&(slow||g.back>=0)){if(!(g.back>=0))g.back=0;continue;}if(shut&&!g.kit)g.kit=life.add(createPainted({layer:o.play,name:'play',art:g.art,x:g.x,y:g.y,anchor:[0,0],mode:'over'}));else if(!shut&&g.kit){g.kit.remove();life.remove(g.kit);cleared=g.kit;g.kit=null;}}},
    /** the blade reached lantern i from the side `dir` (±1): it swings; `wide` for the one that was just kindled */
    strike(i,dir,wide){const h=hung[i];if(h){h.t=0;h.amp=dir*(wide?SWING.kindled:SWING.lit);}},
    /** lantern i catches: its glass is the lit one from now on */
    kindle(i){this.glass(i,true);},
    /** (v3.4) lantern i's glass shows lit or dark: the duel turns it down and the dawn brings it back */
    glass(i,lit){
      const h=hung[i],art=h&&(lit?h.bright:h.dark||unlit(h.bright));if(!h||h.body.art===art)return;
      if(!lit&&!h.dark)h.dark=art;
      h.body.remove();life.remove(h.body);h.body=life.add(createPainted({layer:o.play,name:'play',art,x:h.x-7+h.d,y:h.y-20,anchor:[0,0]}));
    },
    /** how far lantern i hangs from its rest this tick, px (its flame is drawn there) */
    offset(i){return hung[i]?hung[i].d/S:0;},
    /** the room wakes: the bats take off and do not come back; birds take the ledge */
    wake(){if(bats){bats.scatter();leaving=2.4;}},
    /** which flock holds the ledge: 'bats' | 'birds' | 'none' */
    flock(){return bats?'bats':flocks.length?'birds':'none';},
    /** the x of each crack of a slab, at its foot */
    slab(id){return slabs.get(id)?.gaps;},
    /** the loose pieces of a slab shiver by a px while someone comes down on it (k 0..1) */
    stir(id,k,t){for(const q of slabs.get(id)?.parts||[])if(q.loose)q.kit.moveTo(q.x,q.y+q.loose-(k>.3&&Math.floor(t*20)%2?1:0));},
    /** a slab is gone: the stone beside it has its own edges back */
    breakSlab(id){const s=slabs.get(id);if(!s)return;for(const q of [...s.parts].reverse()){q.kit.remove();life.remove(q.kit);cleared=q.kit;}slabs.delete(id);},
    /** the belfry's bell is set swinging */
    ring(){if(bell)bell.t=0;},
    /** once a frame, before the frame ends: the art that moved is written into its layer and that rect re-uploaded */
    sync(r){r=r.raw||r;if(cleared){cleared.sync(r);cleared=null;}life.lights(r);},
    /** pass 0 behind the keeper, pass 1 in front */
    draw(r,pass){r=r.raw||r;life.draw(r.batch,pass,r.camera);},
    /** a landing, a cut that lands, a lantern that catches: the kits near it bend away */
    impact(x,y,radius,speed){life.impact(x*S,y*S,radius*S,speed*S);},
    scatter(x,y,radius){for(const f of flocks)f.scatter(x*S,y*S,radius*S);},
    /** `count` fireflies round the lantern at (x, y): three held steps of brightness, then dark; they never leave its light */
    fireflies(r,i,x,y,t,count){
      const b=r.batch,fx=r.fx;b.style(FLY);fx.style(HALO);
      for(let j=0;j<count&&j<FIREFLY.count;j++){
        const k=(i*FIREFLY.count+j)*5,a=flies[k+3]+t*flies[k+2],u=(t/flies[k+4]+flies[k+3])%1;
        if(u>=.8)continue;
        const px=RX(x+Math.cos(a)*flies[k]),py=RY(y+5+Math.sin(a)*flies[k+1]);
        b.raw.rect(px,py,1,1,FIREFLY.core);
        if(u<.5)fx.raw.rect(px-1,py-1,3,3,FIREFLY.halo,u<.2?.28:.16);
      }
    },
    stats(){return life.stats;},
  };
}
