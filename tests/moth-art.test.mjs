// The cloak that still has him, moulded (v5.16, docs/decisions/0060).
import test from 'node:test';import assert from 'node:assert/strict';
import { mothMade, FOOT, LEAD } from '../moth-art.js';

const box=m=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let k=0;k<m.runs.length;k+=5){x0=Math.min(x0,m.runs[k]);x1=Math.max(x1,m.runs[k]+m.runs[k+2]);y0=Math.min(y0,m.runs[k+1]);y1=Math.max(y1,m.runs[k+1]);}return [x0-m.w/2,x1-m.w/2,y0+FOOT-m.h,y1+FOOT-m.h];};
const share=(m,f)=>{let n=0,all=0;for(let k=0;k<m.runs.length;k+=5){all+=m.runs[k+2];if(f(m.runs[k+3]))n+=m.runs[k+2];}return n/all;};
test('every way he holds the cloak is made once, and the same way each time',()=>{
  assert.equal(mothMade(0,.5,0,0,1),mothMade(0,.52,.01,.02,1));
  for(const L of [0,1,2])for(const q of [0,.5,1])for(const f of [1,-1]){const m=mothMade(L,0,q,0,f);assert.ok(m.runs.length>300,`${L} ${q}`);}
});
test('each layer is less of a moth than the one before',()=>{
  const w=[0,1,2].map(L=>{const b=box(mothMade(L,0,0,0,1));return b[1]-b[0];});assert.ok(w[0]>w[1]&&w[1]>w[2],w.join());
});
test('the light stays where it is whichever way he faces, and the edge that leads is there on both',()=>{
  const lum=c=>(c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11;
  for(const f of [1,-1]){
    const m=mothMade(0,0,0,0,f),side=[[0,0],[0,0]];
    for(let k=0;k<m.runs.length;k+=5){const x=m.runs[k]+m.runs[k+2]/2-m.w/2,c=m.runs[k+3];if(Math.abs(x)<16||c===LEAD)continue;const s=side[x<0?0:1];s[0]+=lum(c)*m.runs[k+2];s[1]+=m.runs[k+2];}
    assert.ok(side[0][1]>200&&side[1][1]>200);assert.ok(share(m,c=>c===LEAD)>.01,`facing ${f}`);
  }
});
