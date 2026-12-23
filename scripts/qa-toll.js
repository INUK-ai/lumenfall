// The bot that knows what each sign of the cracked toll asks for (qa-bell.js, qa-play-day.js): real inputs, one call a move.
export function makeKnow({S,I,step,B}){
  const walk=(x,s)=>{const d=x-s.x-5;I.release(d>0?'left':'right');if(Math.abs(d)>3)I.hold(d>0?'right':'left');else{I.release('left');I.release('right');}return Math.abs(d)<=5;};
  /** One tick of the bot that knows what each sign asks. M: its own memory. */
  function know(M){
    const s=S(),T=s.toll,hx=s.x+5,feet=s.y+18;M.t++;
    if(!T){walk(700,s);step(1);return;}
    if(M.plan==='stomp'){                                              // in the air: down as soon as the height is enough
      if(!s.stomp&&s.vy>-60&&M.high&&!M.air){I.release('jump');step(1);I.hold('jump');M.air=1;step(12);I.release('jump');return;}
      if(!s.stomp&&(M.high?feet<190&&s.vy>-40:feet<238&&s.vy>-90)){I.release('jump');I.hold('down');I.tap('attack',2);step(3);I.release('down');M.plan='land';return;}
      if(s.grounded&&M.t-M.at>8)M.plan='';
      if(M.to!==undefined)walk(M.to,s);step(1);return;
    }
    if(M.plan==='land'){if(s.grounded||M.t-M.at>90)M.plan='';step(1);return;}
    const leap=(to,high=false)=>{M.plan='stomp';M.high=high;M.air=0;M.to=to;M.at=M.t;I.hold('jump');step(high?16:10);if(!high)I.release('jump');};
    // what is coming
    const ring=T.rings.find(q=>(hx-q.x)*q.dir>0&&Math.abs(hx-q.x)<26);
    if(ring&&s.grounded){I.release('left');I.release('right');I.tap('jump',14);step(2);return;}
    if(T.mode==='act'&&T.move==='roll'&&(hx-T.x)*T.dir>0){
      I.release('left');I.release('right');if(Math.abs(hx-T.x)<78&&s.grounded){I.tap('jump',14);step(16);I.tap('jump',16);step(4);return;}
      step(1);return;
    }
    if(T.mode==='high'&&T.move==='ring'&&T.timer<.07&&Math.abs(hx-T.x)<34&&s.grounded){I.tap('jump',14);step(2);return;}
    if(T.mode==='tell'&&T.move==='shards'||T.mode==='act'&&T.move==='shards'){
      const near=T.shards.filter(q=>!q.lit&&Math.abs(q.x-hx)<18)[0];
      if(near){const d=hx>=near.x&&hx<815||hx<425?1:-1;walk(near.x+d*30,s);step(1);return;}
      I.release('left');I.release('right');step(1);return;
    }
    if(T.mode==='tell'&&T.move==='root'||T.root){I.release('left');I.release('right');step(1);return;}
    const orb=T.orbs.find(q=>!q.back);
    if(orb){
      if(s.facing*(orb.x-hx)<-6){I.release('left');I.release('right');I.tap(orb.x>hx?'right':'left',1);step(1);return;}
      I.release('left');I.release('right');
      if(Math.abs(orb.x-hx)<34&&Math.abs(orb.y-s.y-9)<40&&M.t-(M.cut||-99)>18){I.tap('attack',2);M.cut=M.t;}
      step(1);return;
    }
    // what it opens
    if(T.mode==='open'){const [mx]=B.lyingAt(T);if(walk(mx,s)&&s.grounded)leap(mx);else step(1);return;}
    if(T.mode==='stuck'){const x=T.x-T.dir*30;if(Math.abs(hx-x)<34&&s.grounded)leap(x);else{walk(x,s);step(1);}return;}
    if(T.mode==='high'){if(walk(T.x,s)&&s.grounded&&!T.rings.length&&T.timer>.35)leap(T.x,true);else step(1);return;}
    const lit=T.shards.find(q=>q.lit);
    if(lit&&!T.rings.length&&!(T.mode==='tell'&&T.timer<.5)){if(walk(lit.x,s)&&s.grounded)leap(lit.x);else step(1);return;}
    walk(hx<620?510:730,s);step(1);
  }
  return {know,walk};
}
