// a keeper as main.js moves one (run, jump, wings, wind's step, water), in a room with its works: for the tests and the bots
import { GARDEN, makeGrid, sanitizeSave, slabsOf } from '../world.js';
import { parseGrid, createTilemap, createMoverWorld, createPlatformer, createVirtualInput } from '../engine/pixelcore.js';
import { createWorks, mountWorks, runWorks, carried, moored, riding, ring, heard, SWIM } from '../works.js';
export function rig(id,{abilities=['dash'],works=[],broken=[],at=null,dt=1/60}={}){
  const save=sanitizeSave({abilities,works,broken}),room=GARDEN[id],world=createMoverWorld(createTilemap(parseGrid(makeGrid(room)),{walls:false}));
  const W=createWorks(id,room,save);mountWorks(W,world);const slabs=slabsOf(id,save).map(c=>[...c,world.addSolid(c[0],c[1],c[2],c[3])]);const p0=at||room.spawn;
  const hero=createPlatformer(world,p0[0],p0[1],{feel:{BODY_W:10,BODY_H:18,RUN_MAX:150,RUN_ACCEL:1500,RUN_DECEL:1800,RUN_TURN:2100,JUMP_SPEED:300,GRAVITY:950,COYOTE_TIME:.11,INPUT_BUFFER:.12,MAX_FALL:330,STEP_UP:1,...SWIM},onEvent(t){if(t==='jump')o.jumped=true;}});
  const input=createVirtualInput(['left','right','up','down','jump','dash','stomp']);
  const o={W,world,hero,input,save,room,t:0,dash:0,cool:0,used:false,air:0,wing:false,flap:false,jumped:false,log:[],stomp:0,lag:0,stompT:0,
    get x(){return hero.body.x+5;},get feet(){return hero.body.y+18;},get riding(){return riding(W,hero);},get swimming(){return !!hero.swimming;},
    tick(k={}){
      for(const a of ['left','right','up','down','jump','dash','stomp']){if(k[a])input.hold(a);else input.release(a);}
      input.update();o.t+=dt;o.cool=Math.max(0,o.cool-dt);world.update(dt);
      if(hero.grounded||hero.swimming){o.wing=false;o.used=!hero.grounded;o.air=0;o.jumped=false;}else o.air++;
      let start=false;
      if(input.pressed('dash')&&abilities.includes('dash')&&o.cool<=0&&!o.used&&!hero.swimming){o.dash=.2;o.cool=.55;o.used=true;start=true;hero.vy=0;const ax=input.axisX();if(ax)hero.facing=Math.sign(ax);}
      const dashing=o.dash>0;for(const e of runWorks(W,world,hero,dt,{dash:dashing,start,flap:o.flap,wings:abilities.includes('double')&&!o.wing})){o.log.push([+o.t.toFixed(2),e.type,e.i??e.id??e.kind??'']);if(e.type==='vane'){o.used=false;o.cool=Math.min(o.cool,.2);}}
      o.flap=false;o.lag=Math.max(0,o.lag-dt);
      // (the stomp as main.js has it: a breath in the air, straight down; a slab gives way, a plate rings and throws the keeper up)
      if(!o.stomp&&!dashing&&!hero.grounded&&input.pressed('stomp')&&abilities.includes('stomp')){o.stomp=1;o.stompT=0;hero.vx=hero.vy=0;}
      if(o.stomp){
        o.stompT+=dt;hero.vx=0;
        if(o.stomp===1){hero.vy=0;if(o.stompT>=.07)o.stomp=2;}
        else{
          let stopped=false,got='';hero.vy=520;hero.body.moveY(520*dt,()=>{stopped=true;});hero.body.updateContacts();
          if(stopped){
            o.stomp=0;o.lag=.13;hero.vy=0;const i=slabs.findIndex(c=>o.feet===c[1]&&o.x>c[0]-4&&o.x<c[0]+c[2]+4);
            if(i>=0){world.removeSolid(slabs[i][5]);o.broke=slabs[i][4];slabs.splice(i,1);o.lag=0;hero.body.updateContacts();}
            else if((got=ring(W,o.x,o.feet))){o.lag=0;if(got==='ring')o.rung=(o.rung||0)+1;hero.spring(300);o.jumped=true;hero.body.updateContacts();}
          }
        }
      }else if(dashing){
        o.dash=Math.max(0,o.dash-dt);hero.vx=hero.facing*460;hero.vy=0;
        if(moored(W))o.dash=0;
        if(!carried(W))hero.body.moveX(hero.vx*dt,()=>{o.dash=0;hero.vx=0;});
        hero.body.updateContacts();if(o.dash===0)hero.vx=carried(W)?0:hero.facing*150;
      }else{
        if(input.pressed('jump')&&!hero.grounded&&!hero.swimming&&(o.jumped||o.air>7)&&!o.wing&&abilities.includes('double')){o.wing=true;o.flap=true;hero.vy=-315;input.consume('jump');}
        const from=hero.body.x;hero.update(dt,heard(W,hero,input));if(o.lag>0&&hero.grounded){hero.body.place(from,hero.body.y);hero.vx=0;}
      }
      if(hero.body.x<2)hero.body.place(2,hero.body.y);if(hero.body.x>room.width-12)hero.body.place(room.width-12,hero.body.y);
      if(hero.body.y>330){hero.body.place(p0[0],p0[1]);hero.vx=hero.vy=0;}   // (a hole is another room: come in again)
      return o;
    }};
  return o;
}
