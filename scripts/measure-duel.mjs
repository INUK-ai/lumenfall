// How far does swinging alone get a keeper in the duel (risk R1)? Plays the bots of tests/duel-bots.mjs over many seeds
// and habits of the press, against the rules alone. Bot seconds, not a person's. Losing (no hearts, or the beacon out)
// ends a try: "first try" is a duel won without losing once.
//   node scripts/measure-duel.mjs [seeds=40] [habits=8] [harsh|normal|gentle ...] [--from=1] [--flat]
// --from: the first seed (other numbers than the ones the rule was tuned on); --flat: the blade of v3.4.0, whose misses
// never grow heavier (his rests still vary).
import { play, cueBot, turnMash, fixedMash, homeThumb, chaseThumb, learner } from '../tests/duel-bots.mjs';
import { swingReady } from '../duel.js';
import { DUEL_RULES } from '../world.js';

const args=process.argv.slice(2),nums=args.filter(a=>/^\d+$/.test(a)).map(Number),SEEDS=nums[0]||40,HABITS=nums[1]||8;
const FROM=+(args.find(a=>a.startsWith('--from='))||'').slice(7)||1,FLAT=args.includes('--flat');
const nights=args.filter(a=>DUEL_RULES[a]);
const avg=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
const every=s=>[s,s];                                   // an even press
const BOTS={
  cue:()=>cueBot,learner,
  'home thumb':homeThumb,'chase thumb':chaseThumb,
  ...Object.fromEntries([.10,.14,.18,.5,.7,.95].flatMap(s=>[['home',homeThumb],['chase',chaseThumb]].map(([n,mk])=>[`${n} ${s}`,seed=>mk(seed,...every(s))]))),
  'chase exact':()=>turnMash,'one way':()=>fixedMash,
};
console.log(`seeds ${FROM}-${FROM+SEEDS-1} x ${HABITS} habits, 5 hearts, the first try${FLAT?', misses never heavier':''}`);
for(const rules of nights.length?nights:['gentle','normal','harsh'])for(const [name,make] of Object.entries(BOTS)){
  const runs=[];
  for(let seed=FROM;seed<FROM+SEEDS;seed++)for(let p=0;p<HABITS;p++)
    runs.push(play(rules,make(seed*31+p),240,{seed,phase:p*DUEL_RULES[rules].whiff/HABITS,firstTry:true,ready:FLAT?((d,since,parried)=>swingReady(d,since,parried)):undefined}));
  const won=runs.filter(r=>r.won),pct=n=>`${(100*n/runs.length).toFixed(0).padStart(3)}%`;
  console.log(`${rules.padEnd(7)}${name.padEnd(12)} won ${pct(won.length)} (with 0-1 hurts ${pct(won.filter(r=>r.hit+r.block<=1).length)})  ${won.length?avg(won.map(r=>r.t)).toFixed(0).padStart(3):'  -'} s  hurt ${avg(runs.map(r=>r.hit+r.block)).toFixed(1)}`);
}
