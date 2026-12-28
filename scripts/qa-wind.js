// The hands that solve the rooms of wind and water (v4.6): the same steps drive the headless keeper of tests/works.test.mjs
// and the real game's inputs (qa-works.js, qa-play-day.js). They read positions and speeds, as a bot does; they take
// nothing the game does not give a player: runs, jumps, the wind's step.
//   a: { t, x (the middle), feet, vy, grounded, riding, swimming, cool, dashing, raft [x, y, v] | null, s, to, flow,
//        vanes: [seconds left], free: [bool], tick(keys) }
const DT=1/60;
export function makeWind(a){
  const until=(f,sec)=>{const end=a.t+sec;while(a.t<end){if(f()===true)return true;}return false;};
  const to=(x,tol=2)=>Math.abs(a.x-x)>tol?{[a.x<x?'right':'left']:1}:{};
  const rest=(sec=.05)=>until(()=>{a.tick({});},sec);
  /** Run to x on what is underfoot. */
  const run=(x,sec=8,tol=4)=>until(()=>{if(Math.abs(a.x-x)<=tol&&a.grounded)return true;a.tick(to(x));},sec);
  /** From x0 onto the ledge at (tx, feet). */
  function hop(x0,tx,feet,tries=4){
    for(let i=0;i<tries;i++){
      if(!run(x0,8,3))continue;
      rest(.06);let n=0;
      until(()=>{a.tick({...to(tx),jump:n<22});return ++n>8&&a.grounded;},2);rest(.05);
      if(Math.abs(a.feet-feet)<=1)return true;
    }
    return false;
  }
  /** Out of the water onto the bank at x. */
  const ashore=(x,sec=5)=>a.grounded&&!a.riding?true:until(()=>{a.tick({...to(x),jump:Math.floor(a.t*3)%2===0});return a.grounded&&!a.riding&&!a.swimming;},sec);
  /** The wind's step toward `dir` once it is there again. */
  function step(dir,sec=1){
    if(!until(()=>{if(a.cool<=0)return true;a.tick({});},sec))return false;
    a.tick({[dir]:1});a.tick({[dir]:1,dash:1});until(()=>{a.tick({[dir]:1});return !a.dashing;},.3);return true;
  }
  /** Down through the ledges to the floor. */
  const down=()=>{for(let i=0;i<6&&a.feet<272;i++){const f=a.feet;a.tick({down:1});until(()=>{a.tick({down:1,jump:1});},.05);until(()=>{a.tick({});return a.grounded;},1.5);if(a.feet===f)until(()=>{a.tick({right:1});return a.feet>f;},.3);until(()=>{a.tick({});return a.grounded;},1.5);}   // (a plate is not dropped through: off its side)
   return a.feet===272;};

  /** The archive: up the shelves of the east and over the wall to the relic (nothing but legs). */
  function archiveIn(){
    for(let i=0;i<4;i++){
      if(hop(616,616,232)&&hop(590,524,200)&&hop(512,476,208)&&hop(430,372,208)&&hop(340,300,176)){until(()=>{a.tick({left:1});return a.x<232&&a.grounded;},3);return down();}
      if(a.feet<272)down();
    }
    return false;
  }
  /** ... and out again with what was found there. */
  function archiveOut(){
    for(let i=0;i<4&&!a.free[0];i++){if(!run(190))continue;step('left');until(()=>{a.tick({right:1});return a.x>350;},3);}
    if(a.x<350)until(()=>{a.tick({right:1});return a.x>350;},4);
    return a.free[0]&&a.x>340;
  }
  /** The cellar's way east: the far pinwheel first, then the near one, and through. */
  function cellarEast(){
    for(let i=0;i<5&&!a.free[0];i++){
      if(a.feet<232&&!down())continue;
      if(a.feet!==232&&!hop(496,496,232))continue;
      if(!run(470,3))continue;
      until(()=>{a.tick({left:1,jump:a.x<452&&a.x>370});return a.feet<196&&a.x<430;},1.2);
      step('left',.1);if(!(a.vanes[0]>0))continue;
      step('right',.3);                                                  // (the wind it gave back, still in the air)
      until(()=>{a.tick({right:1});return a.x>574;},4);step('right',.6);
      until(()=>{a.tick({right:1});return a.x>752;},1.5);
    }
    return a.free[0];
  }
  /** The cellar's way west: three pinwheels in one flight from the top of the stairs. */
  function cellarWest(tries=8){
    for(let i=0;i<tries&&!a.free[1];i++){
      if(a.feet>72||!a.grounded){
        if(a.feet<272&&a.grounded)down();
        if(!(hop(500,500,232)&&hop(520,520,192)&&hop(560,560,152)&&hop(600,600,112)&&hop(640,640,72)))continue;
      }
      run(660,3);until(()=>{a.tick({left:1});return a.x<612;},2);step('left',.1);
      if(!(a.vanes[2]>0))continue;
      // falling, always to the left: the second at its height, the third just over the floor
      const late=[0,4,-4,8,-8,12][i%6];
      until(()=>{a.tick({left:1});return a.feet>=166+late||a.grounded;},1);step('left',.05);
      until(()=>{a.tick({left:1});return a.feet>=226||a.grounded;},1);
      step('left',.1);until(()=>{a.tick({left:1});return a.x<110;},1.5);
    }
    return a.free[1];
  }
  /** Onto the raft from where the keeper stands or swims. */
  function board(sec=8){
    let j=0;
    return until(()=>{
      if(a.riding&&Math.abs(a.x-a.raft[0]-28)<18)return true;
      const c=a.raft[0]+28,near=Math.abs(a.x-c)<58,k=to(c,3);
      if(a.grounded&&!a.riding&&near&&j<=0)j=16;else if(a.swimming&&Math.abs(a.x-c)<44&&j<=-6)j=14;
      j--;a.tick({...k,jump:j>0});
    },sec);
  }
  /** The reservoir: the water up, the raft before the window; down again and through with it; up once more, to the far wall and the last wheel. */
  function reservoir(){
    for(let i=0;i<9&&!a.flow;i++){
      if(a.raft[0]>=430){lastWall();continue;}
      if(a.to<200){if(!until(()=>{a.tick({});return a.s<153;},7))continue;drainAndSail();continue;}
      if(!until(()=>{a.tick({});return a.s>262;},9)||!cross(150)||!run(150,8))continue;
      step('right');
    }
    return a.flow;
  }
  /** To the side of the middle wall that x is on: over it when the water is high, through its window when it is low. */
  const cross=x=>(a.x<400)===(x<400)&&(a.x<400||a.x>436)?true:until(()=>{a.tick({...to(x),jump:Math.floor(a.t*3)%2===0});return x<400?a.x<396:a.x>446;},10);
  function drainAndSail(){
    if(a.raft[0]<340&&cross(300)&&board())for(let k=0;k<8&&a.raft[0]<346;k++)step('right');   // (beside the wall first)
    if(a.x>398&&a.x<442&&a.feet>165)until(()=>{a.tick({right:1});return a.x>446;},3);
    if(!until(()=>{a.tick({...to(420),jump:Math.floor(a.t*4)%2===0});return a.grounded&&a.feet===144;},8))return false;
    run(427,2,2);step('left');                                         // (the wheel over the wall, on the way back to the raft)
    if(!board())return false;
    until(()=>{a.tick(to(a.raft[0]+28,4));return a.s>184;},8);
    for(let k=0;k<3&&a.raft[0]<436&&a.s<211;k++)step('right');
    return a.raft[0]>=430;
  }
  /** The raft is in the eastern water: up with it, and over. */
  function lastWall(){
    for(let i=0;i<4&&!a.flow;i++){
      if(a.to>200){                                                    // it went down with the water: fill it again
        if(!until(()=>{a.tick({});return a.s>262;},9)||!cross(150)||!run(150,8))continue;step('right');cross(460);
      }
      if(!cross(460)||!a.riding&&!board(10))continue;
      for(let k=0;k<4&&a.raft[0]<615;k++){run(a.raft[0]+28,1);step('right');}
      if(!until(()=>{a.tick(to(a.raft[0]+40,3));return a.s<=152.5;},7))continue;
      rest(.2);let n=0;until(()=>{a.tick({...to(696),jump:n<24});return ++n>8&&a.grounded&&a.feet===112;},1.5);
      if(a.feet!==112)continue;
      run(690,2,3);until(()=>{a.tick({});return a.cool<=0;},1);step('right');
    }
    return a.flow;
  }
  /** The channel: the raft on ahead, the pinwheel from the ledge, down on the raft and away with it. */
  function channel(){
    for(let i=0;i<6&&!(a.x>508&&a.grounded);i++){
      if(!a.free[0]){
        if(a.raft[0]<240){                                             // send it on, and back to the bank
          if(!ashore(150)||!run(150,8))continue;until(()=>{a.tick({right:1,jump:a.x>184});return a.x>206;},2);step('right',.1);
        }
        until(()=>{a.tick({left:1,jump:a.x<216&&(a.swimming?Math.floor(a.t*3)%2===0:a.vy<0)});return a.grounded&&a.x<198&&a.feet===272&&!a.riding;},5);
        if(!hop(188,190,232,2))continue;
        until(()=>{a.tick({right:1,jump:a.x>222});return a.x>234&&a.feet<200;},2);step('right',.1);
        if(!(a.vanes[0]>0))continue;
      }
      let q=0;until(()=>{
        const c=a.raft[0]+28;
        if(a.riding&&a.raft[0]>=432)return true;
        if(a.riding&&a.cool<=0&&Math.abs(a.x-c)<26){a.tick({right:1});a.tick({right:1,dash:1});return;}
        a.tick({...(a.riding?to(c,4):to(a.free[0]?c:Math.min(c,346),4)),jump:a.swimming&&Math.abs(a.x-c)<40&&(q++%24)<12});
      },a.free[0]?8:4);
      if(!(a.riding&&a.raft[0]>=425))continue;
      let n=0;until(()=>{a.tick({right:1,jump:n<24});n++;return a.x>512&&a.grounded;},2);
    }
    return a.x>500;
  }
  /** From the top of the far wall of the reservoir up into the shaft of light (the hand of the real game says when it is out). */
  function shaft(){
    for(let i=0;i<5;i++){
      if(a.feet>232&&!hop(924,924,232)||a.feet===232&&!hop(900,872,192)||a.feet===192&&!hop(848,848,160)||a.feet===160&&!hop(800,770,128))continue;
      if(a.feet===128&&!hop(748,704,112))continue;
      run(694,2,3);rest(.1);let n=0;until(()=>{a.tick({...(n<4?{}:to(640)),jump:n<24});return ++n>8&&a.grounded;},2);
    }
    return false;
  }
  /** (v4.7) Leap from where one stands and beat the wings over the bud at (tx, deck); down on its leaf. */
  function bloom(tx,deck,dash=false){
    let n=0,f=0;
    return until(()=>{
      const over=Math.abs(a.x-tx)<=17&&a.feet<=deck+5,k=to(tx,3);
      if(!f&&n<19)k.jump=1;else if(!f&&n>19&&over)f=1;
      if(f&&f<18){k.jump=1;f++;}
      if(dash&&!f&&n===9)k.dash=1;
      a.tick(k);n++;return n>8&&a.grounded;
    },2)&&a.feet===deck;
  }
  /** A leap with the wings after it: `late` ticks after the first press. */
  const soar=(tx,feet,late=20,sec=2)=>{let n=0;until(()=>{a.tick({...to(tx,3),jump:n<late-1||n>=late&&n<late+18});return ++n>late+4&&a.grounded;},sec);return Math.abs(a.feet-feet)<=1;};
  /** The belfry: over the wall into the well (nothing but legs). */
  function wellIn(){
    for(let i=0;i<4;i++){if(a.x>540)return true;if(hop(240,264,232)&&hop(306,340,192)&&hop(386,420,152)&&hop(470,520,112)){until(()=>{a.tick({right:1});return a.x>560&&a.grounded;},3);return a.feet===272;}if(a.feet<272)down();}
    return false;
  }
  /** Just after the stroke has gone by. */
  const beat=(at=1.1)=>until(()=>{a.tick({});return a.beat<0||a.beat>at&&a.beat<at+.1;},5);
  /** ... and out of it again on the buds, in one breath of the bell. */
  function wellOut(){
    for(let i=0;i<6;i++){
      if(a.x<536&&a.grounded)return true;
      if(a.feet!==272&&!down()||!run(640,5,3))continue;beat();
      if(!bloom(664,232)||!bloom(592,192))continue;
      run(576,1);if(soar(526,112))return true;
    }
    return false;
  }
  /** The well's steep side: all four in one breath, and up to the loft in the corner. */
  function wellLoft(){
    for(let i=0;i<8;i++){
      if(a.feet===40&&a.x>745)return true;
      if(a.feet!==272&&!down()||!run(642,5,3))continue;beat(.86+.04*(i%4));
      if(!bloom(664,232)||!bloom(592,192)||!bloom(640,152)||!bloom(712,112))continue;
      if(soar(768,40))return true;
    }
    return false;
  }
  /** The greenhouse: the upper leaf of the eastern vine first; then the flight to the pinwheel, under the pane, and up beside the
   *  lower bud, never over it. */
  function vine(){
    for(let i=0;i<8;i++){
      if(a.free[0]&&a.x>765)return true;
      if(a.feet!==272&&!down())continue;
      if(!a.buds[3]){if(!run(710,8,3)||!bloom(688,232)||!bloom(616,192)||!down())continue;}
      if(!run(226,8,3)||!bloom(248,232)||!bloom(320,192))continue;
      run(336,1);if(!soar(390,120))continue;
      run(396,2,3);until(()=>{a.tick({});return a.cool<=0;},1);
      let n=0;until(()=>{a.tick({left:n>14,jump:n<18||n>=20&&n<38});n++;return n>24&&a.feet<=44||n>60;},1.2);step('left',.05);if(!(a.vanes[0]>0))continue;
      step('right',.3);if(a.vanes[0]>3.4)step('right',.3);               // (gone back through it, it gives once more)
      until(()=>{a.tick({right:1});return a.grounded&&a.feet===272;},1.8);run(600,1.2,6);
      if(!soar(614,192))continue;
      n=0;until(()=>{a.tick({right:1,jump:n<19||n>=21&&n<40});n++;return n>16&&a.grounded;},1.6);until(()=>{a.tick({right:1});return a.x>780;},.8);
    }
    return a.free[0]&&a.x>750;
  }
  /** (v5.0) Up beside the eastern vine to the loft under the greenhouse's roof, its gate being open: the leaves alone. */
  function loft(){
    for(let i=0;i<8;i++){
      if(a.x>765&&a.feet<=120)return true;
      if(a.feet!==272&&!down()||!run(600,8,4)||!soar(614,192))continue;
      run(622,1.2,3);let n=0;until(()=>{a.tick({right:1,jump:n<19||n>=21&&n<40});n++;return n>16&&a.grounded;},1.6);until(()=>{a.tick({right:1});return a.x>780;},.8);
    }
    return false;
  }
  /** (v4.8) A leap and straight down: on the plate at x, or on whatever is there. In the air again, thrown up, when it returns true. */
  function strike(x,when=null){
    if(!run(x,6,3))return false;rest(.05);const foot=a.feet;
    if(when&&!until(()=>{if(when())return true;a.tick(to(x,3));},6))return false;
    let n=0;until(()=>{a.tick({jump:n<8});return ++n>=9;},1);a.tick({stomp:1});
    return until(()=>{a.tick({});return a.vy<-100||a.grounded||a.feet>foot+2;},1);
  }
  /** Up a stair of things that stand a while: [x, feet] one after another, the wind's step while on the ground for as long as `hurry`. */
  function climb(P,last=()=>false){
    for(const [x,feet] of P){
      let n=0;const from=a.feet,dir=Math.sign(x-a.x);
      const ok=until(()=>{const gap=Math.abs(a.x-x),k=to(x,4);k.jump=a.grounded&&gap<78||!a.grounded&&a.vy<0&&n++<24;a.tick(k);return a.grounded&&Math.abs(a.feet-feet)<=2&&Math.abs(a.x-x)<18||last();},2.2);
      if(!ok)return false;
    }
    return true;
  }
  /** The tunnel under the terrace: the plate, and out by what its ring holds. */
  function tunnel(){for(let i=0;i<5&&!a.free[0];i++){if(!strike(176))continue;until(()=>{a.tick({left:1});return a.x<30;},1.6);}return a.free[0];}
  /** The stoneway's east: behind one's own sound, up the stones and through the gate at the top. */
  function chimes(tries=6,note=null){
    for(let i=0;i<tries&&!a.free[0];i++){
      if(a.feet!==272&&!down()||!strike(1488))continue;const t0=a.t;
      if(!climb([[1424,232],[1360,192],[1296,152],[1224,112]]))continue;
      until(()=>{a.tick(a.x>1218?{left:1}:{});return a.shut[0]>=.8;},1.6);let n=0;until(()=>{a.tick({left:1,jump:n++<20});return a.x<1130;},1.6);if(a.free[0]&&note)note(a.t-t0);
    }
    return a.free[0]&&a.x<1140;
  }
  /** ... its west: the flower from the long ledge, down and back to the plate, an answer to the bell, the pinwheel, the leaf, the gate. */
  function answer(tries=8,note=null){
    for(let i=0;i<tries&&!a.free[1];i++){
      if(a.feet!==120){if(a.feet!==272&&!down()||!run(790,8,4)||!soar(784,208))continue;if(!run(756,2,3)||!soar(628,120))continue;}
      if(!run(470,5,3))continue;
      if(a.beat>=0)until(()=>{a.tick({});return a.beat>2.12&&a.beat<2.22;},8);
      const t0=a.t;let f=0;until(()=>{const over=Math.abs(a.x-376)<=18&&a.feet<=196&&a.feet>=150;if(!f&&over)f=1;a.tick({left:a.x>380,jump:f>0&&f++<16});return a.grounded&&a.feet>120;},2.5);
      if(!a.buds[0])continue;
      until(()=>{a.tick({right:1});return a.grounded&&a.feet===272;},1.5);step('right',.4);
      if(!strike(664,()=>a.beat<0||a.beat<1.2&&a.beat>.35))continue;
      until(()=>{a.tick({left:1});return a.x<530;},2);step('left',.6);if(!(a.vanes[0]>0))continue;
      until(()=>{a.tick({left:1});return a.x<432;},1);
      if(!soar(376,184,14)||!a.buds[0])continue;until(()=>{a.tick({});return a.shut[1]>=.8||!a.buds[0];},4);
      let n=0;until(()=>{a.tick({left:1,jump:n<16||n>=18&&n<36});n++;return a.x<270;},1.6);if(a.free[1]&&note)note(a.t-t0);
    }
    return a.free[1];
  }
  /** The seed hollow: the far plate, ahead of its ring to the near one, the two together at the gate, and through. */
  function chord(tries=8,wait=4.3,note=null){
    for(let i=0;i<tries&&!a.free[0];i++){
      if(a.feet!==272&&!down()||!strike(712))continue;const t0=a.t;
      until(()=>{a.tick({left:1});return a.x<700&&a.grounded;},1);step('left',.6);until(()=>{a.tick({left:1});return a.cool<=0&&a.grounded;},1);step('left',.6);
      if(!run(376,3,5)||!soar(330,208)||!soar(256,152)){continue;}
      if(note)note(a.t-t0);
      if(!run(256,1,4)||!strike(256,()=>a.t-t0>wait))continue;
      until(()=>{a.tick({left:1});return a.x<200;},1);step('left',.4);until(()=>{a.tick({left:1});return a.x<126;},1.5);
    }
    return a.free[0];
  }
  return {cross,strike,tunnel,chimes,answer,chord,bloom,soar,beat,wellIn,wellOut,wellLoft,vine,loft,shaft,until,to,run,hop,step,down,rest,archiveIn,archiveOut,cellarEast,cellarWest,board,reservoir,channel};
}
/** The headless keeper of tests/keeper.mjs as such a body. */
export const handOf=o=>({get t(){return o.t;},get x(){return o.x;},get feet(){return o.feet;},get vy(){return o.hero.vy;},get grounded(){return o.hero.grounded;},get riding(){return o.riding;},get swimming(){return o.swimming;},
  get cool(){return o.cool;},get dashing(){return o.dash>0;},get raft(){const R=o.W.raft;return R?[R.x,R.y,R.v]:null;},get s(){return o.W.water?o.W.water.s:0;},get to(){return o.W.water?o.W.water.to:0;},get flow(){return o.W.flow;},
  get vanes(){return o.W.vanes.map(v=>v.left);},get buds(){return o.W.buds.map(b=>b.on);},get beat(){return o.W.still?-1:o.W.beat;},get free(){return o.W.shutters.map(s=>s.free);},get shut(){return o.W.shutters.map(s=>s.open);},tick:k=>o.tick(k)});
/** The keeper of the real game: `step(n)` steps it one tick and returns nothing, `S()` its state. */
export const handIn=(step,S)=>{
  const I=__px.input,keys=['left','right','up','jump','dash'];let t=0,s=S();
  return {get t(){return t;},get x(){return s.x+5;},get feet(){return s.y+18;},get vy(){return s.vy;},get grounded(){return s.grounded;},get riding(){return s.works.riding;},get swimming(){return s.works.swimming;},
    get cool(){return s.works.cool;},get dashing(){return s.works.dash;},get raft(){return s.works.raft;},get s(){return s.works.s;},get to(){return s.works.to;},get flow(){return s.works.flow;},get vanes(){return s.works.vanes;},get buds(){return s.works.buds;},get beat(){return s.works.beat;},get free(){return s.works.free;},get shut(){return s.works.open;},
    tick(k){for(const a of keys){if(k[a])I.hold(a);else I.release(a);}for(const a of ['down','attack']){if(k.stomp||a==='down'&&k.down)I.hold(a);else I.release(a);}step(1);t+=1/60;s=S();if(!s.works)throw new Error('left '+s.room);},
    refresh(){s=S();}};
};
