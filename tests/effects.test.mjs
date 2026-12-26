import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrame, clearFrame, createFx } from '../pixelfx/core/index.js';
import * as heal from '../pixelfx/fx/holy/heal.js';
import { makeFx, KEEPER } from '../effects.js';
import { POSES } from '../keeper-art.js';
import { S } from '../grow.js';

// Opaque px an effect paints at t seconds over the upper body (14 to 36 px above the feet, across 24 px), where pixelfx's
// own 24 x 38 stand-in would stand and above the petals that bloom round the feet.
function painted(fx,t){
  const f=createFrame(80,104);fx.update(t);clearFrame(f);fx.draw(f,'back');fx.draw(f,'front');
  let n=0;for(let y=92-36;y<92-14;y++)for(let x=40-12;x<40+12;x++)if((f.color[y*80+x]>>>24)===255)n++;
  return n;
}

test('the rest at a lantern lights round the keeper and never paints a stand-in figure over it (v3.1.2)',()=>{
  const at={x:40,y:92};
  // the library's default (no character given) paints its grey test figure: the test sees it
  const stock=painted(createFx(heal,{palette:['#4a3a22','#8a6a3a','#b7955e','#e8c788','#ffe6ad','#fffbe8'],...at}),.1);
  assert.ok(stock>190,`the stand-in should be visible without a character: ${stock} px`);
  // the game gives the keeper's outline and no pixels: only the rising hoop and the motes pass there (measured 0..64)
  for(const t of [.1,.25,.4,.6,.8,1]){
    const ours=painted(makeFx('heal',at.x,at.y),t);
    assert.ok(ours<80,`t=${t}: ${ours} opaque px over the keeper`);
  }
  assert.equal(KEEPER.pixels,null);
  assert.equal(KEEPER.h,POSES.idle[0].rows.length,'the outline is as tall as the keeper is drawn (keeper-art.js)');
});

test('every effect that wraps a character is given the keeper',()=>{
  for(const kind of ['down','rise','thrust','air','spark','poof','collect','heal','mana','bloom']){
    const fx=makeFx(kind,0,0);assert.ok(fx,kind);
    if(fx.meta.actor)assert.equal(fx.options.actor,KEEPER,`${kind} wraps the stock figure`);
  }
});

// (v4.1) The four cuts have one rule (39 px ahead, 34 up and 26 down), so none of them may look longer than another or than it.
test('no cut paints its blade of light past what a cut can reach, and each begins with a shape of its own',async()=>{
  const cuts=await import('../cuts.js'),shapes=[];
  for(const kind of ['down','rise','thrust','air']){
    const W=190,H=160,f=createFrame(W,H),fx=createFx(cuts[kind],{...cuts[kind].meta.options,x:70,y:110,flip:false,seed:3});let ahead=0,behind=0,up=0,most=0;const seen=new Set();
    for(let i=0;i<9;i++){                                              // up to .15 s: later there are only shavings and sparks in flight
      fx.update(1/60);clearFrame(f);fx.draw(f,'front');let n=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if((f.color[y*W+x]>>>24)>200){n++;if(i<7){ahead=Math.max(ahead,(x-70)/S);behind=Math.max(behind,(70-x)/S);up=Math.max(up,(110-y)/S-9);}if(i<4)seen.add((x>>3)+','+(y>>3));}
      most=Math.max(most,n);
    }
    assert.ok(ahead>=28&&ahead<=42&&behind<=13&&up<=28,`${kind} reaches ${ahead} units, ${behind} behind, ${up} up`);assert.ok(most>40,`${kind}: ${most} px`);shapes.push(seen);
    for(let i=0;i<60;i++)fx.update(1/60);assert.ok(fx.done(),kind+' ends');
  }
  for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){const both=[...shapes[a]].filter(k=>shapes[b].has(k)).length,all=new Set([...shapes[a],...shapes[b]]).size;assert.ok(both/all<.75,`cuts ${a} and ${b} look alike: ${both}/${all}`);}
});
