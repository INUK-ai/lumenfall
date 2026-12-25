// The figures of mist (v4.0.1): the four keepers and the garden's people, as they stand, walk and raise a hand in the
// memories. Until v4.0 each was one pixel map, a robe with no arms that slid along the floor and read as a headstone;
// now each is posed on the same kind of body as the keeper and Ian (engine/anim/body.js), baked once into runs of equal
// px, and drawn as light added to the room. Pure but for the engine: tests/folk.test.mjs builds them all.
import { createBiped } from './engine/pixelcore.js';

/** The mist's four tones, dark to light: a figure's soft edge, its cloth, its lit cloth and skin, what is brightest. */
export const MIST=[0x3b6664,0x6ea692,0xa5d7bd,0xe6fff0];
const [EDGE,CLOTH,LIT,PALE]=MIST;
// Tones each part may show. The far leg and sleeve are the dim one, or the legs close into one post.
const SKIN=[LIT,LIT],ROBE=[CLOTH,CLOTH,LIT],DARK=[EDGE,CLOTH];
// The heads are drawn px by px, looking right ('e' edge, 'c' cloth, 'l' lit, 'p' pale, '.' what is behind): at this size a
// face is four or five px, and which ones they are is not left to a rule. The last row is the neck. (v5.0: no line round
// them, patches of two px and more, an eye 1x2 as the keeper's.)
const HEADS={
  long:['..cccc..','.cccccc.','cccclll.','ccclell.','ccclell.','cccllll.','ccc.ll..','cc..ll..'],
  short:['..cccc..','.cccccc.','.ccclll.','.cclell.','.cclell.','..llll..','...ll...'],
  beard:['..cccc..','.cccccc.','.ccclll.','.cclell.','.cclell.','..cccc..','..cccc..','...cc...'],
  tied:['..cccc..','.cccccc.','cccclll.','ccclell.','.cclell.','..llll..','...ll...'],
  white:['..pppp..','.pppppp.','.ppllll.','.ppleel.','.ppleel.','..llll..','..pppp..','...pp...'],
  hood:['..cccc..','.cccccc.','ccccccc.','ccceepe.','ccceepe.','ccceeee.','.ccccc..','..cccc..'],
  cap:['.cccccc.','.cccccc.','.ccccccc','.cclell.','.cclell.','..llll..','...ll...'],
  small:['..cccc..','.ccccc..','.cclll..','.clell..','.clell..','..lll...','..ll....'],
};
/** H: how tall, px. hem: where the coat ends (share of H). What each carries is drawn in `tool`, from the hands. */
const WHO={
  sera:{H:31,hem:.1,build:.86,head:'long',tool:'crown'},
  mir:{H:29,hem:.13,build:.92,head:'short',tool:'tablet'},
  orin:{H:29,hem:.34,build:1.08,head:'beard',tool:'wheel'},
  taren:{H:31,hem:.2,build:1.04,head:'tied',tool:'striker'},
  folk:{H:28,hem:.22,build:.94,head:'short'},
  elder:{H:27,hem:.12,build:.96,head:'white',bow:.2,tool:'cane'},
  hooded:{H:28,hem:.14,build:.98,head:'hood',tool:'hood'},
  worker:{H:28,hem:.4,build:1.12,head:'cap',tool:'belt'},
  child:{H:20,hem:.26,build:1,share:.29,head:'small'},
  far:{H:22,hem:.16,build:.92,head:'short'},
};
export const FOLK=Object.keys(WHO);
export const heightOf=who=>WHO[who].H;
/** Drawings of an arm going up. A walk has one drawing to every px of ground, so a planted foot never slides. */
export const LIFTS=5;
const CARRY={tablet:[.2,.47],wheel:[.27,.44],striker:[.29,.45],cane:[.28,.42]};                 // where the far hand is held, shares of H
const CH=[];
const SIZE=52,ROOT=[24,44];                                           // the grid a figure is baked on, and where it stands in it

function frames(who){
  const o=WHO[who],H=o.H,steps=Math.round(.6*H),half=steps/4;   // two steps cover .6 of its height
  const R=createBiped({H,skin:SKIN,top:ROBE,legs:DARK,shoes:DARK,head:o.share??.22,drawHead:()=>{},eyes:false,build:o.build,hem:o.hem,folds:1,outline:EDGE,shadow:false});
  const px=new Int32Array(SIZE*SIZE);
  const put=(x,y,w,h,c)=>{for(let j=Math.max(0,y);j<Math.min(SIZE,y+h);j++)for(let i=Math.max(0,x);i<Math.min(SIZE,x+w);i++)px[j*SIZE+i]=c;};
  const none=()=>{},pen={batch:{style:none,rect:(x,y,w,h,c)=>put(Math.round(x),Math.round(y),Math.round(w),Math.round(h),c)},fx:{style:none,rect:none,ellipse:none},addLight:none,camera:{x:0,y:0}};
  const Q=new Float64Array(2),at=(u,v)=>{R.at(u,v,Q);return [Math.round(ROOT[0]+Q[0]),Math.round(ROOT[1]+Q[1])];};
  const TONE={e:EDGE,c:CLOTH,l:LIT,p:PALE};
  function finish(){
    const J=R.J,[hx,hy]=at(J.headU,J.headV),M=HEADS[o.head],x0=hx-4,y0=hy-3,kind=o.tool;
    M.forEach((row,j)=>[...row].forEach((c,i)=>{if(TONE[c])put(x0+i,y0+j,1,1,TONE[c]);}));
    if(kind==='crown')for(const [bx,by,sx] of [[-1,-3,0],[3,-4,3],[7,-3,6]]){put(x0+sx,y0+by+2,2,2,LIT);put(x0+bx,y0+by,2,2,PALE);}   // twigs, tipped with buds
    if(kind==='belt'){const [bx,by]=at(J.hipU,J.hipV+1);put(bx-4,by,8,2,EDGE);put(bx,by,2,2,PALE);}
    if(!CARRY[kind])return;
    // the far arm comes out before the body to what it holds, and the hand is seen on it
    const [fx,fy]=at(J.handU[1],J.handV[1]),[sx,sy]=at(.09*H,.55*H),n=Math.max(1,fx-sx);
    for(let i=0;i<=n;i++){const y=Math.round(sy+(fy-sy)*i/n);put(sx+i,y,1,2,CLOTH);put(sx+i,y+2,1,2,EDGE);}
    if(kind==='tablet'){put(fx-3,fy-4,11,4,LIT);put(fx-3,fy,11,2,EDGE);put(fx,fy-4,4,2,CLOTH);}
    else if(kind==='wheel'){put(fx-2,fy-5,6,2,LIT);put(fx-2,fy+5,6,2,LIT);put(fx-5,fy-2,2,6,LIT);put(fx+5,fy-2,2,6,LIT);for(const [a,b] of [[-4,-4],[4,-4],[-4,4],[4,4]])put(fx+a,fy+b,2,2,LIT);put(fx,fy-3,2,8,CLOTH);put(fx-3,fy,8,2,CLOTH);}
    else if(kind==='striker'){put(fx,fy-13,2,ROOT[1]-fy+13,CLOTH);put(fx-1,fy-16,4,4,LIT);put(fx-1,fy-16,4,2,PALE);}
    else if(kind==='cane'){put(fx,fy-1,2,ROOT[1]-fy+1,CLOTH);put(fx-2,fy-2,4,2,LIT);}
    put(fx-1,fy,2,2,PALE);
  }
  /** (v5.0) The grain of the walls, as the keeper and Ian have it (docs/decisions/0032): no line round the figure, nothing
   *  thinner than two px, a tone in patches of 2x2 and more, its shade down the side away from the light. */
  const was=new Int32Array(SIZE*SIZE),full=(x,y,ok)=>{for(let k=0;k<4;k++){const a=x-(k&1),b=y-(k>>1);if(a>=0&&b>=0&&a<SIZE-1&&b<SIZE-1&&ok(px[b*SIZE+a])&&ok(px[b*SIZE+a+1])&&ok(px[b*SIZE+a+SIZE])&&ok(px[b*SIZE+a+SIZE+1]))return true;}return false;};
  function grain(){
    const N=SIZE,at=(x,y)=>x<0||y<0||x>=N||y>=N?0:px[y*N+x];
    for(let y=0;y<ROOT[1];y++)for(let x=0;x<N;){                       // the line round it: cloth where the light is, shade on the other side
      if(!px[y*N+x]){x++;continue;}
      let n=1;while(x+n<N&&px[y*N+x+n])n++;
      for(let i=0;i<n;i++){const c=px[y*N+x+i];if(c===EDGE&&(i<2||!at(x+i,y-1)))px[y*N+x+i]=CLOTH;if(n>=6&&i>=n-2&&c!==PALE&&c!==LIT)px[y*N+x+i]=EDGE;}
      x+=n;
    }
    for(let y=0;y<ROOT[1];y++)for(let x=0;x<N-1;x++){const c=px[y*N+x];if(c&&!full(x,y,v=>v>0)){const y1=y+1<ROOT[1]?y+1:y-1;for(const [a,b] of [[x+1,y],[x,y1],[x+1,y1]])if(!px[b*N+a])px[b*N+a]=c;}}
    for(let pass=0;pass<8;pass++){                                    // (the last ones settle px by px: two patches could trade places for ever)
      was.set(px);let ch=0;
      for(let y=0;y<ROOT[1];y++)for(let x=0;x<N;x++){
        const c=was[y*N+x];if(!c||c===PALE)continue;
        if(full(x,y,v=>v===c))continue;
        const n=new Map();for(const [a,b,w] of [[-1,0,3],[1,0,3],[0,-1,3],[0,1,3],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]]){const v=x+a<0||x+a>=N||y+b<0||y+b>=N?0:was[(y+b)*N+x+a];if(v&&v!==PALE)n.set(v,(n.get(v)||0)+w);}
        let best=c,most=0;for(const [v,w] of n)if(v!==c&&w>most){most=w;best=v;}
        if(best!==c&&pass>4)was[y*N+x]=px[y*N+x]=best;
        else if(best!==c)(CH[ch++]=(y*N+x)*4+[EDGE,CLOTH,LIT,PALE].indexOf(best));
      }
      for(let k=0;k<ch;k++)px[CH[k]>>2]=[EDGE,CLOTH,LIT,PALE][CH[k]&3];
      if(!ch&&pass<5)pass=4;
    }
  }
  /** pose → [x from the root, row from the ground up, length, colour]… */
  function bake(set){
    px.fill(0);const P=R.pose;P.legs='stand';P.stride=0;P.halfStride=half;P.hands.fill(NaN);P.feet.fill(NaN);P.bow=o.bow||0;P.bob=0;P.breath=0;P.nod=0;P.turn=1;P.crouch=0;P.lean=0;
    // the far hand holds what is carried before the body; the near one hangs
    const C=CARRY[o.tool];if(C){P.hands[2]=C[0]*H;P.hands[3]=C[1]*H;}
    set(P);if(C&&o.tool==='striker'&&P.nod<-.01)P.hands[2]+=.05*H*Math.min(1,P.nod/-.1);R.build();R.draw(pen,ROOT[0],ROOT[1]);grain();finish();
    const runs=[];for(let y=0;y<ROOT[1];y++)for(let x=0;x<SIZE;){const c=px[y*SIZE+x];if(!c){x++;continue;}let n=1;while(x+n<SIZE&&px[y*SIZE+x+n]===c)n++;runs.push(x-ROOT[0],y-ROOT[1],n,c);x+=n;}
    return Int32Array.from(runs);
  }
  const ease=k=>k*k*(3-2*k);let walk=null;
  return {
    H,steps,
    stand:[0,1,2,3].map(k=>bake(P=>{P.breath=[0,.5,1,.5][k]-.25;P.nod=(o.nod||0)+(k===2?.03:0);})),
    get walk(){return walk??=Array.from({length:steps},(_,k)=>bake(P=>{P.legs='walk';P.stride=k/steps;P.bow=(o.bow||0)+.06;P.bob=.4-.4*Math.cos(k/steps*Math.PI*4);}));},   // (few of them ever walk)
    // the near arm from the side, out and up over the head: a gesture the whole body goes with
    lift:Array.from({length:LIFTS+1},(_,k)=>bake(P=>{const q=ease(k/LIFTS),a=-1.45+2.5*q;P.hands[0]=.02*H+Math.cos(a)*.33*H;P.hands[1]=.72*H+Math.sin(a)*.33*H;P.bow=(o.bow||0)-.1*q;P.nod=-.18*q;})),
    /** where the raised hand is, from the root */
    hand:[Math.round(.02*H+Math.cos(1.05)*.33*H),-Math.round(.72*H+Math.sin(1.05)*.33*H)],
  };
}
const MADE=new Map();
export function folk(who){let F=MADE.get(who);if(!F)MADE.set(who,F=frames(who));return F;}
/** The runs to draw. lift: 0..1; walked: px it has gone (the feet keep to the ground), or null when it stands. */
export function poseOf(who,t,{lift=0,walked=null,own=0}={}){
  const F=folk(who);
  if(walked!==null)return F.walk[((Math.floor(walked)%F.steps)+F.steps)%F.steps];
  if(lift>0)return F.lift[Math.min(LIFTS,Math.max(0,Math.round(lift*LIFTS)))];
  return F.stand[Math.floor(t/.8+own)%4];
}
