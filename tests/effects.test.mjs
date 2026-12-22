import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrame, clearFrame, createFx } from '../pixelfx/core/index.js';
import * as heal from '../pixelfx/fx/holy/heal.js';
import { makeFx, KEEPER } from '../effects.js';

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
  assert.equal(KEEPER.h,26,'the outline is as tall as the keeper (art.js: H 26)');
});

test('every effect that wraps a character is given the keeper',()=>{
  for(const kind of ['slash','spark','poof','collect','heal','mana','bloom']){
    const fx=makeFx(kind,0,0);assert.ok(fx,kind);
    if(fx.meta.actor)assert.equal(fx.options.actor,KEEPER,`${kind} wraps the stock figure`);
  }
});
