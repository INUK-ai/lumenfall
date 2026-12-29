// The light behind the play plane (v5.10, docs/decisions/0054). Until then every wall and every far plane took one and the same
// fill and key: nothing in a room was nearer the light than anything else, and all of it read as one dark sheet. Now a
// room has a story of its light: where it comes in, what stands in it, what is left in the dark. It is laid into the free byte
// of a far px while the room is baked (its occluder byte, which behind the play plane occludes nothing), so it belongs to the layer
// and never slides over it. The compositor reads it (garden-composite.glsl.js): 0 is as it was, up to 127 is
// shade, from 128 on is light in the colour of env.back.
import { S } from './grow.js';
const VIEW=480,STEPS=8;
/** A slow unevenness, 46 by 20 units to a wave: a pool of light is let in through holes, it is no lamp's circle. */
const LW=64,LH=24,lattice=s=>{const t=new Float64Array(LW*LH);for(let j=0;j<LH;j++)for(let i=0;i<LW;i++)t[j*LW+i]=hash(i,j,s);return t;};
const wave=(x,y,t)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g),o=j*LW+i;return (t[o]*(1-a)+t[o+1]*a)*(1-b)+(t[o+LW]*(1-a)+t[o+LW+1]*a)*b-.5;};
const hash=(x,y,s)=>{let h=Math.imul(x*374761393+y*668265263+s*1274126177|0,1103515245);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return (h>>>0)/4294967296;};
/** Where a place of the room is on a plane that moves by `p`, seen with that place in the middle of the picture. */
export const onPlane=(x,p)=>VIEW/2+p*(x-VIEW/2);
// The marks, in units of the room. pool [cx, cy, rx, ry, g]: an ellipse, whole in its middle · beam [x, y0, y1, w0, w1, lean, g]: what falls
// in at an opening at x, `lean` units aside for each unit down, wider and weaker as it falls · band [y0, y1, g]: whole at y0, nothing at
// y1. g is from -1 (shade) to 1 (light).
/** Lay the marks on a baked layer. Far off its steps end in long flat strokes, as mist lies; on what is built they end on whole
 *  blocks. Never in rings, and a beam keeps its straight edges. (Only what a mark reaches is asked: a door waits for this.) */
const GRAIN=[[9,1,.34],[5,1,.3],[5,1,.3]];
export function layLight(sheet,p,plane,marks,seed){
  const pb=sheet.sheet||sheet,a=pb.albedo,W=pb.w,H=pb.h,[cw,ch,amp]=GRAIN[plane],n2=Math.ceil(W/2);
  const live=marks.map(m=>({m,w:m.on?m.on[plane]:1})).filter(q=>q.w).map(({m,w})=>{
    const k=m.pool||m.beam||m.band,c=m.band?0:onPlane(k[0],p);
    return {t:m.pool?0:m.beam?1:2,k,c,w,y0:m.pool?k[1]-k[3]:m.beam?k[1]:Math.min(k[0],k[1]),y1:m.pool?k[1]+k[3]:m.beam?k[2]:Math.max(k[0],k[1])};});
  const up=new Float32Array(n2),down=new Float32Array(n2),ray=new Float32Array(n2);
  const W0=lattice(seed+plane*9);
  for(let i=3;i<a.length;i+=4)a[i]=0;
  for(let y=0;y<H;y+=2){
    const Y=(y+1)/S,row=Math.floor(y/2/ch),off=hash(row,7,seed)*cw;let any=false;
    for(const {t,k,c,w,y0,y1} of live){
      if(Y<=y0||Y>=y1)continue;
      if(!any){up.fill(0);down.fill(0);ray.fill(0);any=true;}
      if(t===1){                                                       // what falls in: it keeps its straight sides
        const q=(Y-y0)/(y1-y0),hw=(k[3]+(k[4]-k[3])*q)/2,m=c+k[5]*(Y-y0),g=w*k[6]*(1-q*.7);
        for(let i=Math.max(0,Math.floor((m-hw)*S/2)),e=Math.min(n2,Math.ceil((m+hw)*S/2)+1);i<e;i++){const d=Math.abs((i*2+1)/S-m)/hw;if(d<1)ray[i]=Math.max(ray[i],g*(d<.62-hash(i>>1,row,seed)*.12?1:.5));}
        continue;
      }
      let from=0,to=n2,dy=0,flat=0;
      if(t===0){dy=(Y-k[1])/k[3];const r=k[2]*Math.sqrt(Math.max(0,1-dy*dy));from=Math.max(0,Math.floor((c-r)*S/2));to=Math.min(n2,Math.ceil((c+r)*S/2)+1);dy*=dy;}
      else flat=k[2]*(1-(Y-k[0])/(k[1]-k[0]))*w;
      for(let i=from;i<to;i++){
        let v=flat;if(t===0){const X=(i*2+1)/S,dx=(X-c)/k[2],e=dx*dx+dy,d=e*(1+wave(X/46,Y/20,W0)*.8);if(d>=1)continue;v=k[4]*Math.min(1,(1-Math.sqrt(d))*1.5)*w;}
        if(v>0)up[i]=Math.max(up[i],v)+Math.min(up[i],v)*.35;else down[i]=Math.min(down[i],v)+Math.max(down[i],v)*.35;
      }
    }
    if(!any)continue;
    let cell=-1,n=0;
    for(let i=0;i<n2;i++){
      const mist=up[i]+down[i];if(!mist&&!ray[i])continue;
      const at=Math.floor((i+off)/cw);if(at!==cell){cell=at;n=(hash(at,row,seed+plane)-.5)*amp*2;}
      const q=Math.max(-STEPS,Math.min(STEPS,Math.round(mist*STEPS+(mist?n:0))+Math.round(ray[i]*STEPS)));if(!q)continue;
      const b=q<0?Math.round(-q/STEPS*127):128+Math.round(q/STEPS*127),x=i*2,o=(y*W+x)*4+3,o2=o+W*4,wide=x+1<W;
      a[o]=b;if(wide)a[o+4]=b;if(y+1<H){a[o2]=b;if(wide)a[o2+4]=b;}
    }
  }
}
// ---- the stories. `on`: how much of a mark lies on the far plane, on the ruins and on the wall. A pale distance, and what stands
// before it dark, is what makes a room deep; so the pools lie mostly far off, and the shade mostly near. `color`: what a far plane is
// where the light lies whole. No two rooms of a region have their light in the same place, and none lies on a way or on an answer.
const FAR=[1,.15,0],MID=[.35,1,.35],NEAR=[0,.4,1],ALL=[.4,.9,1];
const far=(cx,cy,rx,ry,g=1)=>({pool:[cx,cy,rx,ry,g],on:FAR}),mid=(cx,cy,rx,ry,g=1)=>({pool:[cx,cy,rx,ry,g],on:MID}),near=(cx,cy,rx,ry,g=1)=>({pool:[cx,cy,rx,ry,g],on:NEAR});
const beam=(x,y1,w0,w1,lean,g=.75,y0=0)=>({beam:[x,y0,y1,w0,w1,lean,g],on:MID}),roof=(y1,g=-.85,y0=0)=>({band:[y0,y1,g],on:ALL});
export const PLANS={
  // the court: a hall whose roof has come down in places; the day falls in there, green through the leaves
  atrium:{air:'court',color:0x86b09c,marks:[far(500,140,170,130),far(150,190,120,80,.55),far(850,180,120,90,.6),beam(392,240,40,96,.34,.62),beam(800,262,18,54,.3,.45),near(500,140,120,110,.25),roof(90),near(230,220,130,110,-.75),near(700,230,120,110,-.75)]},
  garden:{air:'court',color:0x7fae92,marks:[far(405,150,180,120,.95),far(90,170,110,90,.5),far(770,165,150,95,.65),beam(330,240,46,110,.42,.58),beam(705,262,24,74,.42,.45),roof(110),near(215,240,120,80,-.7),near(600,240,130,90,-.7)]},
  // the archive: lamplight kept between the shelves, and one cold line of day let down among them
  archive:{air:'book',color:0x9c8a60,marks:[near(118,196,96,84,.42),near(604,190,130,110,.5),mid(228,150,140,110,.4),beam(500,266,16,70,-.26,.7),roof(120),near(400,190,90,120,-.6),near(770,180,90,150,-.8)]},
  // the waterways: the light is low, it lies on the water a long way off and comes up under the vaults
  aqueduct:{air:'water',color:0x7fb0b4,marks:[far(330,110,250,110,.72),far(820,130,230,110,.62),beam(560,266,26,90,.36,.5),{band:[0,60,-.5],on:NEAR},near(120,230,130,90,-.7),near(640,220,120,110,-.7),near(1010,230,120,90,-.7)]},
  depths:{air:'water',color:0x5f93a4,marks:[far(420,200,200,80,.95),far(800,210,130,60,.6),far(60,205,110,55,.45),beam(632,262,30,80,-.16,.55),near(400,236,96,92,.35),roof(150,-.95),near(200,220,120,120,-.8),near(700,200,120,130,-.8)]},
  culvert:{air:'water',color:0x6b9aa6,marks:[far(250,205,170,66,.7),far(850,190,210,90,.95),far(1080,170,190,110,.8),beam(848,266,34,84,.12,.7),roof(140,-.95),near(540,220,150,120,-.8),near(1330,220,150,120,-.8),near(60,220,110,120,-.7)]},
  deepdrain:{air:'water',color:0x5b8ea0,marks:[far(480,205,220,66,.85),far(960,170,200,110,.8),far(100,205,120,52,.4),far(1480,205,130,52,.5),beam(828,266,26,72,-.14,.6),roof(160,-1),near(300,240,160,110,-.8),near(740,240,120,110,-.6),near(1240,230,190,120,-.9)]},
  // the bell and its roots: dust in an evening light that comes from the one side the timber leaves open
  belfry:{air:'bell',color:0xa8946a,marks:[far(520,120,240,120,.74),far(120,160,130,110,.5),beam(352,268,40,110,.5,.5),near(528,100,90,90,.2),roof(70,-.7),near(260,220,120,110,-.75),near(740,200,110,140,-.8)]},
  bellroot:{air:'bell',color:0xa08a62,marks:[far(360,130,160,110,.95),far(690,200,130,80,.55),beam(232,268,40,100,.3,.6),roof(90),near(110,200,150,130,-.8),near(560,120,130,110,-.6)]},
  bellpit:{air:'bell',color:0x9a7f58,marks:[far(620,130,230,110,.76),far(220,205,190,66,.55),beam(704,268,40,120,-.42,.55),roof(110,-.9),near(420,190,130,140,-.8),near(40,180,120,140,-.8)]},
  echoheart:{air:'bell',color:0x967b52,marks:[far(504,140,250,130,.8),near(504,170,150,110,.35),beam(188,268,36,100,.3,.45),roof(80,-.8),near(200,190,150,150,-.9),near(830,190,150,150,-.9)]},
  // under the earth: no day comes down here. What light there is lies low in the hollows, where something grows
  cellar:{air:'root',color:0x76935f,marks:[far(420,200,160,80,.85),far(110,190,110,80,.5),far(700,180,110,90,.55),beam(656,262,34,74,-.14,.45),roof(140,-.95),near(260,200,110,120,-.8),near(570,210,100,110,-.75)]},
  seedroot:{air:'root',color:0x86a266,marks:[far(150,195,170,76,.6),far(480,180,190,100,.8),beam(252,266,30,80,.16,.55),roof(140,-.95),near(380,190,120,130,-.85),near(690,190,140,140,-.85)]},
  // the glass: the light stands in it from the roof to the floor, and only the iron is dark
  canopy:{air:'glass',color:0x78a886,marks:[far(300,130,210,150,.95),far(740,140,160,130,.75),beam(180,268,50,110,.36,.7),beam(560,268,34,90,.36,.55),{band:[0,50,-.5],on:NEAR},near(470,230,110,90,-.6),near(860,220,90,110,-.6)]},
  glassroof:{air:'glass',color:0x86aca2,marks:[far(480,90,240,120,.75),far(120,100,140,110,.5),far(860,100,140,110,.6),beam(560,268,46,120,.3,.55),near(330,230,140,90,-.6),near(720,230,110,90,-.6),{band:[320,190,-.6],on:ALL}]},
  mistspan:{air:'pale',color:0x76989a,marks:[far(300,84,220,100,.5),far(900,78,280,110,.62),far(1500,84,220,100,.55),beam(1010,268,40,120,.34,.5),near(600,220,170,110,-.65),near(1250,220,150,110,-.65),{band:[320,165,-.75],on:ALL}]},
  windnest:{air:'glass',color:0x97a884,marks:[far(560,95,260,125,.6),far(80,120,150,110,.5),beam(690,268,40,110,-.36,.5),near(250,210,140,120,-.6),near(900,210,160,130,-.7),{band:[320,200,-.5],on:ALL}]},
  pipeway:{air:'water',color:0x7c9ea2,marks:[far(548,170,120,120,.9),far(120,110,170,90,.4),far(960,110,170,90,.4),beam(800,268,34,110,.3,.5),roof(110,-.8),near(330,210,140,120,-.75),near(980,200,120,130,-.75)]},
  stair:{air:'glass',color:0x9aa684,marks:[far(250,110,200,110,.62),far(840,160,200,110,.45),beam(700,268,34,120,.3,.5),roof(100,-.75),{band:[320,200,-.7],on:ALL},near(110,200,130,140,-.7),near(560,220,130,120,-.6),near(1010,220,120,120,-.6)]},
  pane:{air:'pale',color:0xa4a88c,marks:[far(480,150,210,150,.6),far(980,130,150,110,.4),beam(500,268,50,140,.2,.4),near(60,220,110,150,-.7),near(1010,220,130,130,-.6),{band:[320,215,-.5],on:ALL}]},
  seedloft:{air:'water',color:0x6e93aa,marks:[far(560,130,180,120,.85),far(180,140,130,110,.6),beam(96,262,34,80,.24,.5),roof(60,-.7),near(380,210,130,130,-.75),near(740,210,110,130,-.75)]},
  // the silver way: one cold breath of indigo behind the glass; what is warm there is the ray and nothing else
  silverhall:{air:'silver',color:0x545f8c,marks:[far(674,130,190,120,.8),far(174,170,140,100,.6),mid(444,110,110,90,.35),roof(90,-.6),near(564,220,110,120,-.7),near(94,200,110,130,-.7),near(884,210,100,120,-.6)]},
  dawnwell:{air:'silver',color:0x586391,marks:[far(520,120,230,130,.8),far(1000,170,160,100,.5),far(180,190,130,110,.7),beam(232,300,40,96,0,.5),roof(80,-.6),near(720,220,130,120,-.7),near(1080,200,120,130,-.7),near(400,220,90,110,-.6)]},
  // the shade: dusk behind the cloths, never two pools alike, and the ground in the dark
  shadecourt:{air:'shade',color:0x6a5b6e,marks:[far(840,130,150,120,.65),far(420,110,190,110,.75),far(90,170,110,90,.45),mid(560,120,80,90,.3),roof(80,-.6),near(700,220,130,110,-.7),near(260,210,120,130,-.7)]},
  stiltway:{air:'shade',color:0x5d5874,marks:[far(1080,120,190,110,.6),far(560,140,240,110,.8),far(160,120,120,120,.5),roof(70,-.6),near(860,220,140,110,-.7),near(360,220,150,110,-.65)]},
  coldnest:{air:'shade',color:0x735a66,marks:[far(384,110,260,120,.85),mid(384,100,130,80,.35),roof(50,-.5),near(70,200,110,140,-.7),near(700,200,110,140,-.7)]},
  // the lighthouse nobody keeps: what is left of the evening on the brick, low down, and the dark up where the lamp should be
  leanstair:{air:'tower',color:0x74564a,marks:[far(1300,170,180,100,.5),far(860,130,170,100,.55),far(400,150,190,110,.5),far(100,120,110,110,.4),roof(80,-.7),near(1120,220,120,120,-.7),near(720,210,150,130,-.75),near(200,220,130,120,-.7)]},
  hollowlamp:{air:'tower',color:0x7c5a4a,marks:[far(130,110,200,140,.7),far(520,150,180,100,.4),mid(110,100,120,90,.3),roof(60,-.6),near(360,220,170,120,-.65),near(690,210,90,140,-.75)]},
  // the far gardens lie open: the light is the sky's own, low over the sea, over the snow, behind the hill
  salt:{air:'pale',color:0xb8ac86,shade:.5,marks:[far(480,150,260,90,.6),far(1330,150,280,90,.6),near(900,220,220,110,-.6),near(200,230,150,90,-.6)]},
  snow:{air:'pale',color:0xa9c4d6,shade:.5,marks:[far(520,120,240,110,.6),near(200,220,150,110,-.55),near(800,220,150,110,-.55)]},
  mint:{air:'glass',color:0x8fcfa4,shade:.5,marks:[far(420,140,240,110,.6),far(1080,130,220,100,.6),near(740,220,180,120,-.6),near(120,230,120,90,-.6)]},
  // the ways home: a tunnel of roots with the light at its end
  road:{air:'court',color:0x5f8c86,marks:[far(1130,160,260,120,.8),far(520,190,190,80,.55),roof(130,-.9),near(260,210,180,130,-.8),near(820,210,160,130,-.8)]},
};
export const planOf=room=>PLANS[room.way?'road':room.theme];
