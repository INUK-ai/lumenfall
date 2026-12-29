/**
 * What the page says without words (v5.3, docs/decisions/0045): the sign over a thing (a key and what it does there), the
 * strips of the keeper in small, the pictures of what is carried and of what is asked for. Pure markup: main.js gives the
 * keys and the state, and puts it where it belongs. The words are still there for whoever hears the page and does not see it.
 */
import { icon } from './icons.js';
export const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
export const sr=t=>`<span class="sr">${esc(t)}</span>`;
const pose=n=>icon('pose:'+n),no=()=>icon('lost',{cls:'small'}),next='<i class="then" aria-hidden="true"></i>';
/** A key that is held, not pressed: a bar under it fills. */
export const held=html=>`<span class="held">${html}</span>`;
/** A strip of pictures for each thing that can be come up against. `k`: {key(id), stomp, hold} as markup, or '' for what is known. A rule that is no
 *  motion of the keeper's keeps a few words beside its picture (Gemini, the design bot). */
/** (v6.6) A key that is known is not said again (`k` gives nothing for it): the two pictures stand with a step between them. */
const by=cap=>cap||next,DOWN=k=>pose('apex')+by(k.stomp)+pose('stomp'),GLIDE=k=>pose('apex')+by(k.hold)+pose('glide');
export const STRIPS={
  'trial-air':()=>`<span class="pair">${pose('down1')}${no()}</span>${next}<span class="pair">${pose('air0')}${icon('bell')}</span>`,
  moth:()=>`<span class="pair">${icon('moth')}${no()}</span>${icon('lamp')}${icon('rest')}<b>나방은 빛 곁에 오지 못해요</b>`,
  mothHold:k=>`${k.key('attack')}${icon('moth')}<b>나방부터</b>`,
  upJump:k=>k.key('jump')+pose('rise'),
  first:k=>[[k.key('left')+k.key('right'),'run'],[k.key('jump'),'rise'],[k.cut,'down1']].filter(([c])=>c).map(([c,p])=>`<span class="pair">${c}${pose(p)}</span>`).join(''),
  foe:k=>k.key('attack')+pose('down1'),
  ledge:k=>k.drop+pose('apex'),
};
/** What a new skill looks like, with its keys: a pose, a key, a pose. Shown when it is found, and after that only where one looks for it (the rest,
 *  the key settings): v6.9, the user. */
export const SKILL={dash:k=>pose('idle')+by(k.key('dash'))+pose('dash1'),double:k=>pose('apex')+by(k.leap)+pose('wing0'),stomp:DOWN,glide:GLIDE,lantern:k=>pose('idle')+by(k.key('interact'))+icon('foot'),ember:k=>icon('foot')+by(k.key('interact'))+icon('ember')};
/** ... and what it does, in a line. What it opens in the garden is not said. */
export const SKILL_SAY={dash:'앞으로 짧게 내달려요. 내달리는 동안에는 다치지 않아요.',double:'공중에서 한 번 더 날아올라요.',stomp:'아래로 곧게 내리꽂혀, 발밑의 금 간 것을 깨뜨려요.',glide:'누르고 있는 동안 천천히 내려와요. 바람을 만나면 그 위에 실려요.',
  lantern:'등불을 그 자리에 내려놓고, 다시 눌러 불러요. 살펴볼 것 곁에서는 길게 눌러요.',ember:'등불을 부르면, 있던 자리에 작은 불씨가 잠시 남아요.'};
/** The picture that stands for a thing found. */
export const RELIC={salt:'reed',snow:'dewJar',mint:'seeds',dash:'dashRelic',double:'wings',stomp:'bellRelic',glide:'glide',lantern:'foot',ember:'ember',heart:'heart',seedheart:'heart',dewheart:'heart',bellheart:'heart',leaf:'leaf',tide:'tide'};
/** What the garden asks for at this hour, in pictures: only of the hour in hand, and never where it is. */
export function goalPics({hour,seals=[],lamps=0,all=15,courts=[],homeward=false,ended=false}){
  if(hour==='day')return ['leaf','tide'].map(s=>icon(s,{empty:!seals.includes(s)})).join('');
  if(hour==='night')return lamps>=all?icon('beacon'):`${icon('lamp')}<b>${lamps}<small>/${all}</small></b>`;
  if(homeward&&!ended)return icon('fire')+next+icon('title');
  return courts.map(on=>icon('beacon',{empty:!on})).join('');
}
