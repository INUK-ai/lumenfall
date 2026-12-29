// The mother of the cold nests (v6.8, docs/decisions/0069). Roots have closed over her three nests, and only light opens them: so she wants the
// lantern. She stoops at a keeper who carries it; one laid down she takes to a nest and settles there. Call it back from far enough off, or from
// behind stone, and the dark comes down on the nest with her in it: the roots hold her. Three times, and she is too tired to be afraid.
// She is never killed and never struck down. Pure: who draws, sounds and saves is main.js.
import { DARK, sees } from './dark.js';
/** units, s. `held`: how much of a nest's roots have to be over her; `startle`: how long she sits on after the light has gone. */
export const NEST={see:420,windup:[.75,.66,.60],dive:330,rest:[1.05,.95,.85],roam:[1.5,1.2,1.0],notice:.45,fly:230,settle:.5,sit:[4.2,3.6,3.2],startle:[.62,.58,.42],held:.55,bound:2.6,
  circle:[0,1.9,1.4],w:40,h:30,hitX:19,hitY:17,feather:{warn:.75,fall:300,w:9,apart:74},bold:150};
/** room.nest: {nests: [[x, y], …] (where she sits), roost: [x, y], arena: [x0, x1], beds: [the bed of each nest]}. */
export function createMother(def,seed=1){
  return {def,x:def.roost[0],y:def.roost[1],state:'sleep',t:0,done:0,spent:def.nests.map(()=>false),nest:-1,face:1,aim:null,from:null,feathers:[],drops:0,lost:0,rng:seed>>>0,events:[],over:false,fury:1};
}
/** Where she holds it: under her breast, over whatever she sits on. */
const HOLD=15;
const rnd=M=>{M.rng=Math.imul(M.rng,1664525)+1013904223>>>0;return M.rng/4294967296;};
const to=(M,s,E,type)=>{M.state=s;M.t=0;if(type)E.push({type,x:M.x,y:M.y});};
function fly(M,x,y,v,dt){const dx=x-M.x,dy=y-M.y,d=Math.hypot(dx,dy),s=v*dt;if(Math.abs(dx)>2)M.face=Math.sign(dx);if(d<=s){M.x=x;M.y=y;return true;}M.x+=dx/d*s;M.y+=dy/d*s;return false;}
/** Where she hangs while she waits: over the keeper's side of the room, never over the keeper. */
const post=(M,k)=>{const [a,b]=M.def.arena;return [Math.max(a+50,Math.min(b-50,k.x+(k.x>(a+b)/2?-120:120))),92];};
export const wakeMother=M=>{if(M.state==='sleep')to(M,'roam',M.events,'mother-wakes');};
/** How much of a nest is grown over (0..1). */
export const closed=b=>{let n=0;for(const g of b.g)if(g>=DARK.solid)n++;return n/b.g.length;};
/** One tick. k: {x, feet, busy}. L: the lantern. beds: the beds of roots of the nests, as W.dark.beds holds them. rects: what stops light. @returns events */
export function stepMother(M,dt,k,L,beds,rects){
  const E=M.events=[],r=Math.min(2,M.done),D=M.def,lying=!L.held&&!L.back&&!L.by&&L.vy===0;M.t+=dt;
  for(const f of M.feathers){f.t+=dt;if(f.t>NEST.feather.warn){f.y+=NEST.feather.fall*dt;if(f.y>=f.ground){f.y=f.ground;f.gone=(f.gone||0)+dt;if(!f.said){f.said=true;E.push({type:'feather-lands',x:f.x,y:f.y});}}}}
  if(M.feathers.length)M.feathers=M.feathers.filter(f=>!(f.gone>.5));
  const wants=lying&&!M.fury&&(r<2||Math.abs(k.x-L.x)>NEST.bold)&&M.spent.includes(false);
  if(M.over||M.state==='sleep')return E;
  if(M.state==='roam'||M.state==='draw'||M.state==='rise')M.nest=-1;
  if(M.state==='roam'){                                                 // over the room, looking
    const [x,y]=post(M,k);fly(M,x,y+Math.sin(M.t*3)*6,NEST.fly*.8,dt);
    if(wants&&M.t>.35){to(M,'notice',E,'mother-sees');return E;}
    if(M.t>=NEST.roam[r]){
      // one who is dark she does not see: she only lets feathers fall where she heard the last step
      if(r>0&&(M.drops++%2||!L.held)){for(const i of [-1,0,1])M.feathers.push({x:Math.max(D.arena[0]+8,Math.min(D.arena[1]-8,k.x+i*NEST.feather.apart+(rnd(M)-.5)*16)),y:40,t:-.09*Math.abs(i)-(i>0?.06:0),ground:272});to(M,'shake',E,'mother-shakes');}
      else if(L.held||M.fury)to(M,'draw',E,'mother-draws');else M.t=NEST.roam[r]*.5;
      if(M.fury&&M.state!=='roam')M.fury--;}
  }else if(M.state==='shake'){if(M.t>=.6)to(M,'roam',E);}
  else if(M.state==='notice'){const [x,y]=[M.x,M.y];M.face=Math.sign(L.x-x)||M.face;if(!wants&&!lying)to(M,'roam',E);else if(M.t>=NEST.notice)to(M,'fetch',E);}
  else if(M.state==='fetch'){if(!lying)to(M,'roam',E,'mother-misses');else if(fly(M,L.x,L.y-16,NEST.fly*1.25,dt)){
      L.by=M;let best=-1;D.nests.forEach(([x,y],i)=>{if(!M.spent[i]&&(best<0||Math.hypot(x-M.x,y-M.y)<Math.hypot(D.nests[best][0]-M.x,D.nests[best][1]-M.y)))best=i;});
      M.nest=best;to(M,NEST.circle[r]?'circle':'carry',E,'mother-takes');}}
  else if(M.state==='circle'){if(L.by!==M)to(M,'roam',E,'mother-misses');else{const [a,b]=D.arena,c=(a+b)/2,w=(b-a)*.32,p=M.t*2.4;fly(M,c+Math.cos(p)*w,104+Math.sin(p*2)*18,NEST.fly*1.5,dt);if(M.t>=NEST.circle[r])to(M,'carry',E);}}
  else if(M.state==='carry'){if(L.by!==M)to(M,'roam',E,'mother-misses');else if(fly(M,D.nests[M.nest][0],D.nests[M.nest][1]-14,NEST.fly,dt))to(M,'nest',E,'mother-sits');}
  else if(M.state==='nest'){
    if(L.by!==M){to(M,'startle',E,'mother-startles');}
    else if(M.t>=NEST.sit[r]){L.by=null;L.vy=0;L.x+=k.x>M.x?46:-46;L.age=0;to(M,'draw',E,'mother-tosses');}   // (it does not warm: she lets it fall, and is angry)
  }else if(M.state==='startle'){
    if(closed(beds[M.nest])>=NEST.held){M.spent[M.nest]=true;M.done++;M.lost=0;M.fury=M.done;to(M,'bound',E,'mother-bound');if(M.done>=D.nests.length){M.over=true;E.push({type:'mother-calm',x:M.x,y:M.y});}}
    else if(M.t>=NEST.startle[r]){M.lost++;to(M,'draw',E,'mother-breaks');}
  }else if(M.state==='bound'){if(M.t>=NEST.bound){to(M,'rise',E,'mother-tears');}}
  else if(M.state==='rise'){if(fly(M,M.x,92,NEST.fly,dt)||M.t>1)to(M,'roam',E);}
  else if(M.state==='draw'){                                            // she rises, folds, and it is seen where she will come down
    if(!M.aim){M.from=[M.x,M.y];M.aim=[k.x,k.feet-12];}
    if(M.t<NEST.windup[r]*.6)M.aim=[k.x,k.feet-12];
    M.face=Math.sign(M.aim[0]-M.x)||M.face;M.y+=(Math.max(60,M.from[1]-14)-M.y)*Math.min(1,dt*8);
    if(M.t>=NEST.windup[r]){const d=Math.hypot(M.aim[0]-M.x,M.aim[1]-M.y)||1;M.vx=(M.aim[0]-M.x)/d*NEST.dive;M.vy=(M.aim[1]-M.y)/d*NEST.dive;M.aim=null;to(M,'dive',E,'mother-dives');}
  }else if(M.state==='dive'){M.x+=M.vx*dt;M.y+=M.vy*dt;const [a,b]=D.arena;
    if(M.y>=272-14||M.x<=a+16||M.x>=b-16||M.t>1.6){M.y=Math.min(M.y,272-14);M.x=Math.max(a+16,Math.min(b-16,M.x));to(M,'skid',E,'mother-lands');}
  }else if(M.state==='skid'){M.vx*=1-Math.min(1,dt*6);M.x=Math.max(D.arena[0]+16,Math.min(D.arena[1]-16,M.x+M.vx*dt));if(M.t>=NEST.rest[r])to(M,'rise',E);}
  if(L.by===M){L.x=M.x;L.y=M.y+HOLD;L.vy=0;}                            // the light goes where she goes
  return E;
}
/** Does she touch the keeper now? Only the stoop hurts, and what falls. body: {x (middle), y (middle)}. @returns null or [x of the hurt] */
export function motherHurts(M,x,y){
  if(M.over)return null;
  if(M.state==='dive'&&Math.abs(M.x-x)<NEST.hitX&&Math.abs(M.y-y)<NEST.hitY)return [M.x];
  for(const f of M.feathers)if(f.t>NEST.feather.warn&&!f.gone&&Math.abs(f.x-x)<NEST.feather.w&&Math.abs(f.y-y)<13)return [f.x];
  return null;
}
/** The blade: on her as she skids it sends her up at once. She takes no wound of it. */
export function motherCut(M,meets){if(M.over||!meets([M.x,M.y]))return '';if(M.state==='skid'){M.t=9;return 'up';}return M.state==='nest'||M.state==='bound'||M.state==='startle'?'soft':'';}
export const lyingDark=(M,L,rects)=>!sees(L.x,L.y,M.x,M.y,rects);
