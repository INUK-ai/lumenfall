// The works of the garden (v4.6, docs/decisions/0036): what the wind's step moves. Pinwheels that spin for a while and hold
// a shutter open while all of theirs spin; water wheels that let the reservoir fill and fall; a raft that sails on the
// keeper's own wind. Pure rules, no drawing and no sound: main.js moves the keeper and the solids by them, art.js draws
// them, tests/works.test.mjs proves them. Of the first journey alone. Nothing here hurts: a miss is only begun again.

/** The reach of a pinwheel's or a wheel's sails; how long a shutter takes to go up and to come down; how near its back opens it. */
export const NUDGE=.3,VANE_R=11,WHEEL_R=13,SHUTTER={up:.22,down:.3,back:34,solidUnder:.55};
/** The raft: its deck stands `ride` px over the water, `h` px thick. In the wind's step it goes with it at the same speed;
 *  a step taken over it, up to `near` px above the deck (any plain jump), drives it at `push`. What is left of the speed fades by `drag`. */
export const RAFT={w:56,h:8,ride:4,near:52,sail:460,glide:250,push:330,drag:2.6,settle:90};
/** How a body floats: the current it feels is the water's, whole. */
export const SWIM={SWIM:1,SWIM_DEPTH:9,SWIM_RUN_MAX:78,SWIM_JUMP:240,SWIM_RISE:90,SWIM_SINK:70,SWIM_ACCEL:1700};

const hits=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
/** Did a body 10 px wide, 18 high, that went from px to x at y, pass through sails round (cx, cy)? */
export function swept(px,x,y,cx,cy,r){
  const nx=Math.max(Math.min(px,x),Math.min(Math.max(px,x)+10,cx)),ny=Math.max(y,Math.min(y+18,cy));
  return (nx-cx)**2+(ny-cy)**2<=r*r;
}
/** The works of a room as they stand when the keeper comes in. `done`: what the journey has opened for good. */
export function createWorks(id,room,save){
  const w=room.works;if(!w||save.mode==='night'||save.mode==='far')return null;
  const done=save.works||[],flow=done.includes('flow');
  const W={id,flow,t:0,drains:0,events:[],
    vanes:(w.vanes||[]).map(v=>({x:v[0],y:v[1],hold:v[2],left:0,turn:0,dir:1,nudge:0})),
    shutters:(w.shutters||[]).map((s,i)=>({...s,id:`${id}:${i}`,open:done.includes(`${id}:${i}`)||s.flow&&flow?1:0,free:done.includes(`${id}:${i}`)||!!(s.flow&&flow),side:0})),
    wheels:(w.wheels||[]).map(v=>({x:v[0],y:v[1],kind:v[2],left:0,turn:0,dir:1,nudge:0})),
    blocks:room.platforms.filter(p=>!p.oneWay),water:null,raft:null};
  if(w.water&&(!w.water.needs||done.includes(w.water.needs)))W.water={...w.water,s:w.water.low,to:w.water.low,v:0};
  if(w.raft)W.raft={x:flow&&w.raft.after!==undefined?w.raft.after:w.raft.x,y:W.water&&!(w.raft.sits&&!flow)?W.water.s-RAFT.ride:w.raft.sits??w.raft.dry,v:0,sail:0,sailing:false,dir:1,afloat:!!W.water,dx:0,dy:0};
  return W;
}
/** Is the shutter in the way of a body now? */
export const shut=s=>s.open<SHUTTER.solidUnder;
const blocked=(W,x,y,w,h)=>W.blocks.some(b=>hits(x,y,w,h,b.x,b.y,b.w,b.h))||W.shutters.some(s=>shut(s)&&hits(x,y,w,h,s.x,s.y,s.w,s.h));
/** The blade knocks at what only the wind can turn: a sixth of a turn, a click, and it stands again. @returns whether it met one */
export function knock(W,meets,dir){
  let met=false;
  for(const v of [...W.vanes,...W.wheels])if(v.left<=0&&v.nudge<=0&&!(v.kind&&W.water&&W.water.s<v.y-4)&&meets([v.x,v.y])){v.nudge=NUDGE;v.dir=dir;met=true;}
  return met;
}
const nudged=(v,dt)=>{if(v.nudge>0){v.turn+=v.dir*Math.PI/3*Math.min(dt,v.nudge)/NUDGE;v.nudge=Math.max(0,v.nudge-dt);}};
/** Is there no water where a shutter needs it? Then nothing answers a pinwheel but a dull knock (and its studs stay dark). */
export const isDry=(W,s)=>!!s.wet&&!W.water;
/** Do all the pinwheels of a shutter spin? */
export const spinning=(W,s)=>!!s.by&&s.by.length>0&&s.by.every(i=>W.vanes[i].left>0);
/** One tick. k: the keeper {x, y (the body's corner), px (its x a tick ago), dash (the wind's step is on), start (it began
 *  in this tick), dir, riding, swimming}. What happened is left in W.events: {type, ...}. The raft's step is raft.dx/dy. */
export function stepWorks(W,dt,k){
  const E=W.events;E.length=0;W.t+=dt;
  const dashing=k.dash&&!k.swimming;
  for(let i=0;i<W.vanes.length;i++){
    const v=W.vanes[i],was=v.left;nudged(v,dt);
    if(dashing&&swept(k.px,k.x,k.y,v.x,v.y,VANE_R)){if(v.left<v.hold-.25){E.push({type:'vane',i,first:v.left<=0});if(v.left<=0&&W.shutters.some(s=>isDry(W,s)&&s.by.includes(i)))E.push({type:'dry',i});v.dir=k.dir;}v.left=v.hold;}
    else v.left=Math.max(0,v.left-dt);
    // it slows as it runs out: a turn and a half a second at first, a third at the end
    v.turn+=v.dir*dt*(v.left>0?3+9*Math.min(1,v.left/v.hold):0);
    if(was>0&&v.left<=0)E.push({type:'vane-stop',i});
    else if(v.left>0&&v.left<1.2&&Math.floor(v.left/.2)!==Math.floor(was/.2))E.push({type:'vane-tick',i,k:v.left/1.2});
  }
  for(const s of W.shutters){
    const mid=k.x+5,cx=s.x+s.w/2,in_=mid>s.x-9&&mid<s.x+s.w+9&&k.y+18>s.y&&k.y<s.y+s.h,side=Math.sign(mid-cx)||1,at=k.y+18>s.y-2&&k.y<s.y+s.h;
    if(!s.free&&s.flow&&W.flow){s.free=true;E.push({type:'free',id:s.id});}
    // gone through in the pinwheels' own time it stays up for good (over water: once the raft is through); to one who comes
    // from its back it only gives way, and falls shut again
    const through=s.raft?!!W.raft&&(W.raft.x>s.x+s.w)===(s.back<0?false:true):s.side&&side!==s.side&&side===(s.back||side)&&at&&Math.abs(mid-cx)<60&&!shut(s)&&spinning(W,s);
    if(!s.free&&through){s.free=true;E.push({type:'free',id:s.id});}
    s.side=side;
    const behind=!!s.back&&at&&(side===s.back?Math.abs(mid-cx)<SHUTTER.back:in_&&!shut(s)),want=s.free||behind||spinning(W,s)&&!isDry(W,s),was=s.open;
    if(want)s.open=Math.min(1,s.open+dt/SHUTTER.up);
    else if(!(in_&&s.open>=SHUTTER.solidUnder)&&!raftUnder(W,s))s.open=Math.max(0,s.open-dt/SHUTTER.down);
    if(want&&was<=0)E.push({type:'open',id:s.id});else if(!want&&was>0&&s.open<=0)E.push({type:'close',id:s.id});
  }
  const A=W.water;
  for(let i=0;i<W.wheels.length;i++){
    const v=W.wheels[i];nudged(v,dt);
    if(dashing&&v.left<.35&&!(A&&A.s<v.y-4)&&swept(k.px,k.x,k.y,v.x,v.y,WHEEL_R)){
      v.left=1.1;v.dir=k.dir;E.push({type:'wheel',i,kind:v.kind});
      if(A&&!W.flow){
        if(v.kind==='fill'&&A.to!==A.high){A.to=A.high;E.push({type:'fill'});}
        else if(v.kind==='drain'&&A.to!==A.low){A.to=A.low;E.push({type:'drain'});if(++W.drains===5)A.down*=.75;}   // (missed four times: it falls a little slower, and nobody is told)
        else if(v.kind==='send'){W.flow=true;A.to=A.low;E.push({type:'flow'});}
      }
    }else v.left=Math.max(0,v.left-dt);
    v.turn+=v.dir*dt*9*Math.min(1,v.left/.8);
  }
  if(A){
    const was=A.s,rate=(W.flow?A.up*1.6:A.to<A.s?A.up:A.down)*(A.band&&(A.s<A.band[0]||A.s>A.band[1])?2:1);   // (no one waits for water that decides nothing: the design bot)
    A.s+=Math.max(-rate*dt,Math.min(rate*dt,A.to-A.s));A.v=(A.s-was)/dt;
    if(was!==A.to&&A.s===A.to)E.push({type:'level',high:A.s===A.high});
  }
  if(W.raft&&A)stepRaft(W,dt,k,dashing);
  return E;
}
const raftUnder=(W,s)=>!!W.raft&&W.raft.afloat&&hits(W.raft.x,W.raft.y-1,RAFT.w,RAFT.h+2,s.x,s.y,s.w,s.h);
function stepRaft(W,dt,k,dashing){
  // (it goes only where water carries it: not over its shelf, nor over a sill the water has left)
  const R=W.raft,A=W.water,x0=R.x,y0=R.y,floats=Math.abs(R.y-(A.s-RAFT.ride))<=6;
  if(!k.dash)R.sailing=false;
  if(dashing&&k.start&&k.riding&&floats){R.sailing=true;R.sail=.2;R.dir=k.dir;W.events.push({type:'sail'});}
  else if(dashing&&!k.riding&&floats&&R.sail<=0&&k.x+10>R.x&&k.x<R.x+RAFT.w&&k.y+18<=R.y+2&&k.y+18>=R.y-RAFT.near&&R.v*k.dir<RAFT.push*.8){R.v=k.dir*RAFT.push;W.events.push({type:'push'});}
  if(R.sail>0){R.sail=Math.max(0,R.sail-dt);R.v=R.dir*(R.sail>0?RAFT.sail:RAFT.glide);}
  else{const flow=A.flow||0;R.v=flow+(R.v-flow)*Math.exp(-RAFT.drag*dt);}
  // sideways in steps of a pixel at most, up to what stands in the way
  let left=R.v*dt;const s=Math.sign(left);
  while(Math.abs(left)>1e-9){
    const d=s*Math.min(1,Math.abs(left)),nx=R.x+d;
    if(nx<A.x0||nx+RAFT.w>A.x1||blocked(W,nx,R.y,RAFT.w,RAFT.h)){if(Math.abs(R.v)>60)W.events.push({type:'bump',v:Math.abs(R.v)});R.v=0;R.sail=0;break;}
    R.x=nx;left-=d;
  }
  // with the water, as far as the stone and the head of the one who rides it let it
  const to=A.s-RAFT.ride,step=Math.max(-RAFT.settle*dt,Math.min(RAFT.settle*dt,to-R.y));
  if(step){
    const ny=R.y+step;
    const snag=step>0&&R.x===x0&&blocked(W,R.x+2,R.y,RAFT.w,RAFT.h);
    if(!blocked(W,R.x,ny,RAFT.w,RAFT.h)&&!(step<0&&k.riding&&blocked(W,k.x,k.y+step,10,18)))R.y=ny;
    if(snag&&!blocked(W,R.x+2,R.y,RAFT.w,RAFT.h))W.events.push({type:'loose'});   // the wood comes free under the stone
  }
  R.dx=R.x-x0;R.dy=R.y-y0;
}
/** What the current does to one who swims in it (px/s). */
export const currentAt=(W,x)=>W&&W.water&&W.water.drift&&x>W.water.x0&&x<W.water.x1?W.water.drift:0;
// ---- in the world of the engine: the solids and the water that go with the rules (main.js and the tests share this) ----
/** Put the works of a room into its world. */
export function mountWorks(W,world){
  for(const s of W.shutters)s.solid=null;                              // (each comes down in the first tick, unless someone stands in it)
  if(W.water)W.box=world.addWater({x:W.water.x0,y:Math.round(W.water.s),w:W.water.x1-W.water.x0,h:340-Math.round(W.water.s)});
  if(W.raft)W.raft.solid=world.addSolid(W.raft.x,W.raft.y,RAFT.w,RAFT.h,{oneWay:true});
}
/** Does the keeper stand on the raft? */
export const riding=(W,hero)=>!!(W&&W.raft&&W.raft.solid&&hero.grounded&&hero.body.y+18===W.raft.solid.y&&hero.body.x+10>W.raft.solid.x&&hero.body.x<W.raft.solid.x+RAFT.w);
/** One tick of the works before the keeper moves. `start`: the wind's step began now. @returns W.events */
export function runWorks(W,world,hero,dt,{dash,start}){
  const b=hero.body,on=riding(W,hero);
  stepWorks(W,dt,{x:b.x,y:b.y,px:W.px??b.x,dash,start,dir:hero.facing,riding:on,swimming:!!hero.swimming});
  W.px=b.x;
  for(const s of W.shutters){
    const want=shut(s);
    if(want&&!s.solid&&!hits(b.x,b.y,10,18,s.x,s.y,s.w,s.h))s.solid=world.addSolid(s.x,s.y,s.w,s.h);
    else if(!want&&s.solid){world.removeSolid(s.solid);s.solid=null;}
  }
  if(W.box){W.box.y=Math.round(W.water.s);W.box.h=340-W.box.y;}
  const R=W.raft;
  if(R&&R.solid){
    R.solid.moveTo(R.x,R.y);
    if(on){b.liftVx=Math.max(-60,Math.min(60,b.liftVx));   // (a leap off it takes a little of its way along and no more: Gemini)
      b.updateContacts();hero.anim.x=b.x+5;hero.anim.y=b.y+18;}
  }
  if(hero.swimming){
    const push=currentAt(W,b.x+5)*dt;if(push){b.moveX(push,()=>{});b.updateContacts();}
  }
  return W.events;
}
/** In the wind's step on the raft the raft is the one that goes: the keeper stands on it. */
export const carried=W=>!!(W&&W.raft&&W.raft.sailing);
/** ... and has it knocked against something? Then the step is over too, and a leap pressed now is heard. */
export const moored=W=>carried(W)&&W.raft.sail<=0;
