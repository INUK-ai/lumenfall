// The way over the glass (v6.0, docs/decisions/0061): what stands behind the play in its three rooms. Each has one great thing
// that says what the place was: the pipe that was cut, the long bells it rang through, the pane at the end of it. All of it is
// darker than what is walked on, has no line of light along its top, and nothing here can be stood on.
import { RAMPS } from './ramps.js';
import { rng, plain, surface, root, brushAt, stone, foliage, vines } from './art.js';
import { shapeRect, shapePoly, shapeEllipse, shapeOp, shapeCurve, formFlat, formRound, formBevel, patternOf } from './grow.js';
import { ROOM_HEIGHT } from './world.js';

const {STONE,WOOD,BRONZE,HAZE,VERDIGRIS,FROST,GOLD,IVORY}=RAMPS;
const cut=(a,...b)=>b.reduce((q,s)=>shapeOp(q,s,'sub'),a),both=(a,b)=>shapeOp(a,b,'and');
const metal=(seed,body=1)=>plain(VERDIGRIS,body,{wear:.35,vary:.6,seed,detail:.6});
/** A torn end: teeth down the line x, everything on the `s` side of it. */
function torn(x,y0,y1,s,seed,amp=10){const r=rng(seed),pts=[x+s*120,y0-6];for(let y=y0-6;y<=y1+6;y+=5+r()*6)pts.push(x+s*(r()*amp),y);pts.push(x+s*120,y1+6);return shapePoly(pts);}
/** A lying pipe between two x, `R` its half height, with the rings that held its lengths together. */
function lying(p,x0,x1,y,R,z,seed,{tearA=false,tearB=false,every=132}={}){
  let s=shapeRect(x0,y-R,x1-x0,R*2);if(tearA)s=cut(s,torn(x0+12,y-R,y+R,-1,seed+1));if(tearB)s=cut(s,torn(x1-12,y-R,y+R,1,seed+2));
  surface(p,s,metal(seed),z,formBevel(s,{width:R,profile:'round'}));
  const r=rng(seed*3+1);
  for(let x=x0+(tearA?58:20);x<x1-(tearB?46:8);x+=every){
    const f=shapeRect(x-6,y-R-5,12,R*2+10);surface(p,f,metal(seed+x,2),z-.002,formBevel(f,{width:4,profile:'round'}));
    brushAt(p,z-.003);for(let k=0;k<4;k++){const by=y-R+3+k*(R*2-8)/3;p.rect(x-2,by,3,3,BRONZE[4]);p.rect(x-2,by+3,3,2,BRONZE[1]);}
  }
  brushAt(p,z-.001);for(let k=0;k<(x1-x0)/26;k++){const x=x0+16+r()*(x1-x0-32);p.rect(x,y+R*.2+r()*R*.5,2,6+r()*R*.4,VERDIGRIS[r()<.4?3:0]);}
}
/** Icicles and rime along the under side of a thing. */
function hanging(p,x0,x1,y,z,seed){const r=rng(seed);brushAt(p,z);for(let x=x0+3;x<x1-3;x+=4+Math.floor(r()*12)){const h=3+Math.floor(r()*r()*18);p.rect(x,y,3,h*.5,FROST[3]);p.rect(x+.75,y+h*.5,1.5,h*.5,FROST[4]);}}

/** A hand that felt its way along the stone, and the moss that has grown in it since. */
const PRINT=['..#.#......','..#.#.#....','..#.#.#.#..','..#.#.#.#..','#.#.#.#.#..','##.#######.','.#########.','..########.','...######..','....#####..'];
export function crownPrints(p,room,M=RAMPS.MOSS){
  (room.prints||[]).forEach(([x,y],i)=>{const r=rng(room.seed+x),flip=i%2,at=(k,j)=>PRINT[j]?.[flip?10-k:k]==='#',c=1.5;
    brushAt(p,.3915);PRINT.forEach((row,j)=>{for(let k=0;k<11;k++)if(at(k,j))p.rect(x+k*c,y+j*c,c,c,M[!at(k,j-1)?8:!at(k-1,j)?7:j>7?5:r()<.25?5:6]);});
    brushAt(p,.392);for(let k=0;k<2;k++){const w=x+6+k*4.5;p.rect(w,y+15,c,3+Math.floor(r()*2)*c,M[k%2?3:4]);}});   // (it hangs a little way down from the palm)
}
/** (v6.0) The end of it: a leaf of the pane itself, frosted over, close enough to touch. Its iron stands before what comes through it. */
export function crownPane(p,room){
  const seed=room.seed,iron=plain(HAZE,2,{vary:.4,seed}),glass=shapePoly([6,16,112,16,112,92,50,92,50,212,6,212]),r=rng(seed*7);
  surface(p,glass,plain(FROST,0,{light:{gloss:.3,receive:.38},detail:.4,vary:.5,seed,pattern:patternOf('cells',{cell:[23,31],cracks:.35,seed})}),.47,formFlat());
  brushAt(p,.4695);
  for(let k=0;k<54;k++){const x=8+r()*100,y=18+r()*(x<46?188:68),e=Math.min(Math.abs((x-10)%34-17),17);p.rect(x,y,3+Math.floor(r()*4)*1.5,1.5,FROST[r()<.3?1:0]);if(e>12)p.rect(x,y+3,3,1.5,FROST[1]);}
  for(const [x,y] of [[12,18],[46,18],[80,18],[12,132],[80,60]])for(let k=0;k<9;k++){const q=(8-k)*1.5;p.rect(x,y+k*1.5,q,1.5,FROST[k<3?2:1]);}      // rime gathers in the corners first
  const bar=(x,y,w,h)=>{const b=shapeRect(x,y,w,h);surface(p,b,iron,.396,formBevel(b,{width:2,profile:'round'}));};
  for(const x of [42,76])bar(x,16,4,x<50?196:74);bar(108,16,6,72);bar(6,16,5,196);
  for(const y of [52,128,170])bar(6,y,y<60?104:40,4);bar(6,16,106,4);
  brushAt(p,.3955);for(const [x,y] of [[42,52],[76,52],[42,16],[76,16],[108,52],[42,128],[42,170]]){p.rect(x,y,4.5,4.5,BRONZE[4]);p.rect(x,y+3,4.5,1.5,BRONZE[2]);p.rect(x,y,1.5,1.5,BRONZE[6]);}
}
/** The hand on the glass. The frost goes from under it, patch by patch, and what is on the other side comes through: hills under a
 *  low winter sun, where the window was opened; where it was kept shut the deep sky at rest, and along the same hills, far and
 *  near, the twelve fires that go on. `at`: s since. */
const inPane=(x,y)=>x>=10.5&&x<108&&y>=20&&(y<88||x<48&&y<211),CELL=3;
const HILLS=[x=>66+3*Math.sin(x*.075+1)+2*Math.sin(x*.19),x=>82+5*Math.sin(x*.05+2.6)+2*Math.sin(x*.23+1),x=>112+6*Math.sin(x*.07+.4)],SUNAT=[28,54];
// what is seen through each px of it, for either answer: 0 to 2 the sky, 3 to 5 the hills, 6 the sun, 7 a cloud's under side
const MELT=(()=>{const r=rng(907),l=[];for(let y=20;y<211;y+=CELL)for(let x=10.5;x<108;x+=CELL){if(!inPane(x,y))continue;const h=Math.hypot(x-60,(y-56)*1.15)/74,q=(Math.sin((y/CELL|0)*127.1+(x/(CELL*5)|0)*311.7)*43758.5%1)*9;
  const land=y>HILLS[2](x)?5:y>HILLS[1](x)?4:y>HILLS[0](x)?3:-1,s=Math.hypot(x+1.5-SUNAT[0],y+1.5-SUNAT[1]);
  const cloud=Math.abs(y-(31+(x>60?7:0)))<3&&Math.sin(x*.13+y)>.1;
  l.push([x,y,Math.min(1.45,h)+r()*.26,land>=0?land:(y+q>34)+(y+q>52),land>=0?(x<14&&r()<.4?8:land):(x<14||x>103||y<23||y>205)&&r()<.55?8:s<8?6:cloud?7:(s+q>20)+(s+q>44)]);}return l;})();
const runs=k=>{const l=[];for(const c of MELT){const b=l[l.length-1];if(b&&b[1]===c[1]&&b[3]===c[k]&&Math.abs(b[0]+b[2]-c[0])<.01)b[2]+=CELL;else l.push([c[0],c[1],CELL,c[k]]);}return l;};
const CLEAR=[runs(3),runs(4)],NIGHTS=[0x101f38,0x162e4a,0x1f4460,0x122a3c,0x0d1f2e,0x081521,0,0],DAYS=[0xffe3a8,0xf0c684,0xd8a868,0xb98d62,0x94704e,0x6c5340,0xfff6dc,0xe0ac74,0xc4dcd6];
// far ones are a px, near ones have rays
const FIRES=[[19.5,61.5,0],[34.5,64.5,0],[51,64.5,0],[85.5,61.5,0],[100.5,63,0],[27,76.5,1],[34.5,69,1],[88.5,75,1],[18,96,2],[37.5,103.5,2],[25.5,123,2],[19.5,157.5,2]];
const STARS=[[16.5,27],[31.5,39],[54,25.5],[66,36],[82.5,28.5],[93,42],[102,25.5],[24,45]];
const THROUGH={blend:'alpha',lit:false,z:.401};
const PALM=['#.#.#','#.#.#','#####','.####','.###.'];
/** The print the keeper left there: clear in the frost, and of frost once it is gone. */
export function palm(r,open,clear){r.fx.style(THROUGH);PALM.forEach((row,j)=>[...row].forEach((c,k)=>{if(c==='#')r.fx.rect(55.5+k*1.5,52.5+j*1.5,1.5,1.5,clear?0xd6e6de:open?0xe9bd78:0x2a5674,clear?.8:.9);}));}
export function drawPane(r,at,open,add,veil,near=1){
  const e=1-(1-Math.min(1,at/2.8))**2,out=1.75*e,fx=r.fx,C=open?DAYS:NIGHTS,k=open?1:0;fx.style(THROUGH);
  if(e===1)for(const [x,y,w,t] of CLEAR[k])fx.rect(x,y,w,CELL,C[t],.96);
  else for(const c of MELT)if(c[2]<=out){const edge=out-c[2]<.07;fx.rect(c[0],c[1],CELL,CELL,edge?(open?0xfff0c0:0x8fc4bc):C[c[3+k]],edge?.85:.96);}
  // the rest of the room steps back while it is looked at
  const dim=Math.min(1,at/2)*Math.max(0,Math.min(1,(13-at)/2))*near;if(dim>0){fx.style(veil);for(let n=0;n<5;n++)fx.rect(150+n*24,0,n<4?24:240,ROOM_HEIGHT,0x07141a,.09*(n+1)*dim);}
  fx.style(add);
  if(open){                                                           // the light comes in by the panes: three shafts across the ledge, their edges in steps
    for(let j=0;j<3;j++)for(let n=0;n<44;n++){const y=34+n*3,a=e*(1-n/45)*(.94+.06*Math.sin(at*.9+j*2)),x=19.5+j*33+Math.round(n*1.6)*1.5;fx.rect(x,y,21,3,0xffd890,.11*a);fx.rect(x+4.5,y,12,3,0xffe7b4,.09*a);}
    return;}
  for(const [x,y] of STARS)fx.rect(x,y,1.5,1.5,0x9fc4d4,.5*e);
  FIRES.forEach(([x,y,s],i)=>{const a=Math.min(1,Math.max(0,(at-2-i*.22)/.5));if(!a)return;const b=.78+.22*Math.sin(at*2.1+i*1.7),n=s?3:1.5;
    fx.rect(x,y,n,n,0xffe7a1,a*b);if(s)fx.rect(x-1.5,y-1.5,n+3,n+3,0xf2b36a,.3*a*b);if(s>1){fx.rect(x-3,y+.75,9,1.5,0xf2b36a,.4*a*b);fx.rect(x+.75,y-3,1.5,9,0xf2b36a,.4*a*b);fx.rect(x-1.5,y+6,6,1.5,0xf2b36a,.16*a*b);}});
}
export function crownRuin(p,room){
  const T=room.theme,seed=room.seed,r=rng(seed*5+3),mid=Math.round(p.w/2);
  if(T==='pipeway'){                                                  // the pipe the morning was borrowed through. Both its ends still point at each other
    const y=168,R=43;
    lying(p,-30,mid-66,y,R,.8,seed,{tearB:true});lying(p,mid+74,p.w+30,y+7,R,.8,seed+7,{tearA:true});
    for(const [x0,x1,yy] of [[mid-92,mid-68,y],[mid+76,mid+100,y+7]]){const s=shapeEllipse((x0+x1)/2,yy,9,R-9);surface(p,s,plain(HAZE,0),.7985,formFlat());}
    for(const x of [mid-250,mid-128,mid+150,mid+290]){surface(p,shapeRect(x-5,y+R,10,ROOM_HEIGHT),metal(seed+x,0),.803,formRound({of:'cylinder',box:[x-5,y+R,10,ROOM_HEIGHT-y-R],bands:3}));surface(p,shapeRect(x-18,y+R-2,36,7),metal(seed+x+1,1),.799,formFlat());}
    hanging(p,-20,mid-80,y+R,.797,seed+4);hanging(p,mid+92,p.w,y+R+7,.797,seed+5);
    vines(p,rng(seed*3+8),.794,seed,null,{step:170,reach:28,leaf:[5,3],body:2});
  }
  if(T==='stair'){                                                    // long bells, each shorter than the last: a stair for a sound and for nobody's feet
    // (the art bot: eleven alike in a saw's teeth read as bars. One flight now, that climbs the way the keeper goes)
    const n=8,step=p.w/n;
    const bar=shapeRect(-10,22,p.w+20,11);surface(p,bar,metal(seed,1),.804,formBevel(bar,{width:4,profile:'round'}));
    for(let i=0;i<n;i++){const x=Math.round(step*(i+.5)),h=54+i*20,w=16+i*3;
      brushAt(p,.803);for(const d of [-w/4,w/4])p.rect(x+d-1,32,3,16,BRONZE[2]);
      const tube=shapeOp(shapeRect(x-w/2,46,w,h),shapeEllipse(x,46+h,w/2,5),'or');
      surface(p,tube,plain(BRONZE,2,{wear:.4,vary:.6,seed:seed+i,detail:.5}),.8,formRound({of:'cylinder',box:[x-w/2,46,w,h],bands:5}));
      for(const [y,q] of [[50,5],[46+h*.62,4],[46+h-17,8]]){const ring=shapeRect(x-w/2-3,y,w+6,q);surface(p,ring,plain(BRONZE,3,{vary:.4,seed:seed+i}),.798,formBevel(ring,{width:2}));}
      const lip=both(tube,shapeRect(x-w/2-2,46+h-4,w+4,14));surface(p,lip,plain(BRONZE,4,{vary:.4,seed:seed+i}),.7978,formFlat());
      brushAt(p,.7975);p.rect(x-w/2+4,46+h,w-8,4,HAZE[0]);
      if(i%4===2){const s=cut(shapeRect(x-w/2-1,46+h*.45,w+2,5),shapeRect(x-1,46+h*.45,3,5));surface(p,s,plain(HAZE,0),.7972,formFlat());}   // (cracked through)
      hanging(p,x-w/2-2,x+w/2+2,46+h+4,.797,seed+i);}
    vines(p,rng(seed*3+8),.794,seed,null,{step:210,reach:24,leaf:[5,3],body:2});
  }
  if(T==='pane'){                                                     // the pane itself, as near as one can come: a wheel of iron as high as the room, and the morning shut out behind it
    const cx=Math.round(p.w*.42),cy=168,R=150,iron=plain(HAZE,0),glass=shapeEllipse(cx,cy,R,R);
    surface(p,glass,plain(FROST,0,{light:{gloss:.3},detail:.4,vary:.5,seed,pattern:patternOf('cells',{cell:[29,37],cracks:.4,seed})}),.806,formFlat());
    brushAt(p,.8055);for(let k=0;k<210;k++){const a=r()*Math.PI*2,d=R*(1-r()*r()*.85),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.99;if(Math.hypot(x-cx,y-cy)<R-3)p.rect(x,y,2+r()*5,2,FROST[d>R*.6?2:1]);}
    for(let k=0;k<16;k++){const a=k*Math.PI/8,c=Math.cos(a),s=Math.sin(a);surface(p,shapeCurve([[cx+c*36,cy+s*36],[cx+c*R*.6,cy+s*R*.6],[cx+c*R,cy+s*R]],{width:k%2?3:5,closed:false,tension:.5}),iron,.803,formFlat());}
    for(const [a,b] of [[R+9,R-1],[R*.63,R*.63-5],[38,31]]){const o=cut(shapeEllipse(cx,cy,a,a),shapeEllipse(cx,cy,b,b));surface(p,o,iron,.802,formBevel(o,{width:3}));}
    // the hand's breadth where somebody once wiped the frost away
    for(const [x,w] of [[cx-R-150,22],[cx+R+44,22],[cx+R+210,18]]){surface(p,shapeRect(x,-6,w,ROOM_HEIGHT),{...stone(seed+x,4,.6),vary:.7},.805,formRound({of:'cylinder',box:[x,-6,w,ROOM_HEIGHT],bands:4}));}
    // and the end of the pipe that came in through it
    lying(p,cx+R-22,p.w+30,96,30,.799,seed+9,{tearA:true,every:120});hanging(p,cx+R,p.w,126,.797,seed+5);
  }
}
export function crownWall(p,room,FL){
  const T=room.theme,seed=room.seed;
  if(T==='pipeway')for(let x=-20,i=0;x<p.w;x+=196,i++){              // brackets that carried lesser pipes under the ceiling
    surface(p,shapeRect(x,96+(i%2)*7,150,7),metal(seed+i,0),.652,formBevel(shapeRect(x,96+(i%2)*7,150,7),{width:3,profile:'round'}));
    root(p,[[x+30,88],[x+34,120],[x+26,150]],[5,2],.648,seed+i,WOOD,3);foliage(p,x+92,FL-2,46,16,.636,seed+i,4);}
  if(T==='stair'){for(const [i,x] of [[0,30],[1,Math.round(p.w)-48]]){const q=shapeRect(x,20,18,ROOM_HEIGHT);surface(p,q,metal(seed+i,0),.655,formRound({of:'cylinder',box:[x,20,18,ROOM_HEIGHT],bands:4}));for(let y=58+(i%2)*22;y<FL;y+=74)surface(p,shapeRect(x-5,y,28,8),metal(seed+i+y,1),.654,formFlat());}
    vines(p,rng(seed+10),.645,seed+50,null,{step:170,reach:34,leaf:[5,3],body:3});}
  if(T==='pane')for(const [x,s] of [[330,1],[640,-1],[930,1]]){const g=shapePoly([x,FL+12,x+s*8,FL-46,x+s*24,FL-30,x+s*22,FL+12]);surface(p,g,plain(FROST,2,{light:{gloss:.6},vary:.4,seed:seed+x}),.642,formFlat());brushAt(p,.6415);for(let k=0;k<4;k++)p.rect(x+s*(8+k*3),FL-34+k*9,1,8,FROST[4]);}
}
