// LUMENFALL's story (v2.8): the garden's history, told in play. Five things carry it, and one record keeps it:
//   memories   21 fragments, three in every room of the garden. How one is reached is when it happened (the design
//              bot's rule): long ago -> where only the wind's step or the dawn's wings reach (by day); that night ->
//              shown only to a keeper who carries three shards or more (at night; the atrium's and the garden's are
//              simply touched, in the first minute); afterwards -> only in a room that has woken (at night)
//   echoes     the faint shapes of the four who kept the garden, one in every room; the same person says something
//              else by day, in the dark, and once the room is awake
//   words      two or three lines where one hour passes into the next (the only time control is taken)
//   far lights twelve other lighthouses, seen through the rose window: dark until the morning
//   the truth  the last story, told by the echo under the rose window once the journey is ended and all is remembered
// The chronicle is kept beside the journey's save (v5.0: one journey, docs/decisions/0041): beginning again never erases
// what was remembered.
import { ROOMS, FAR, FLOOR, geometry } from './world.js';
import { SCENES } from './scenes.js';

/** The chronicle's chapters (the world bot's), each holding the rooms whose memories it tells. */
export const CHAPTERS=[
  {id:'sun',name:'제1장 · 뿌리에 심은 해',rooms:['atrium','canopy']},
  {id:'dew',name:'제2장 · 깨진 그릇과 이슬병',rooms:['garden','archive']},
  {id:'water',name:'제3장 · 멈춘 물길과 깊은 바퀴',rooms:['aqueduct','depths']},
  {id:'bell',name:'제4장 · 금 간 종이 부르는 새벽',rooms:['belfry']},
];
/** What each room is called under its name. */
export const EPITHETS={leanstair:'주인 잃은 빛의 오름',hollowlamp:'지기를 기다린 등잔',shadecourt:'빛이 비켜 간 뜰',stiltway:'긴 그림자가 선 숲',coldnest:'온기를 기다린 둥지',silverhall:'아침을 건네던 거울',dawnwell:'빛이 내려가던 우물',crosspipe:'끊어 둔 바람길',riser:'되울리는 빈 계단',outerglass:'다시 닿지 못한 유리',windway:'거센 맞바람을 뚫는 길',frostway:'눈보라가 스미는 길',mistway:'고향 문턱 마지막 길',cellar:'저장고 밑 흙움',culvert:'수문 너머 물길',bellroot:'종탑 밑 뿌리굴',bellpit:'종 조각이 묻힌 터',deepdrain:'물길 아래 돌틈길',echoheart:'마지막 울림이 머문 터',seedroot:'뿌리 끝 씨앗의 틈',salt:'바닷바람이 머문 뜰',snow:'녹지 않는 첫눈의 땅',mint:'맑은 숨결이 잠든 언덕',atrium:'첫 불씨의 자리',garden:'봉오리가 잠든 땅',archive:'계절을 가둔 서고',aqueduct:'끊어진 물길의 골',belfry:'마지막 종의 탑',canopy:'남겨진 여름의 방',depths:'정원의 깊은 심장',glassroof:'바람 오르는 유리 틈',mistspan:'안개 위 높은 아치',windnest:'풍경이 매달린 둥지',seedloft:'서리빛 씨앗의 다락'};
/** (v6.0) A hand laid on the outer pane, by the answer that was given; and his voice, for one who called him by his name (he
 *  is at the beacon: it is the print that speaks). */
export const PANE={answer:'손끝에 차가운 서리가 묻어나요. 유리 너머 깊은 하늘이, 비로소 제 겨울을 고요히 쉬고 있어요.',open:'녹아내린 서리 사이로 눈부신 볕이 손등을 데워요. 따뜻하지만, 어딘가 시린 빛이에요.',
  named:'거기까지 닿았군. 내가 끝내 닿지 못한 유리야. 네 눈엔 뭐가 보였어.'};
/** The four who kept the garden. */
export const PEOPLE={sera:'세라 · 마지막 등대지기',mir:'미르 · 이슬과 기록의 서기관',orin:'오린 · 물길의 장인',taren:'타렌 · 종지기',
  // the keepers of the three far gardens (v3.0, the lore bot)
  naru:'나루 · 바닷바람을 엮던 돛지기',seola:'설아 · 첫눈을 재우던 서리지기',choa:'초아 · 박하 숨결을 돌보던 약초사'};
/** How many shards a keeper must carry for a memory of "that night" to show itself. */
export const LIGHT_NEEDED=3;
/**
 * The memories. `era`: 'ago' | 'night' | 'after' (their order in the chronicle). `gate`: how it is reached —
 * 'reach' (it floats where only an ability takes the keeper; first journey), 'touch' (first journey, on the way),
 * 'light' (the long night, with LIGHT_NEEDED shards in hand), 'awake' (the long night, in a room that has woken).
 */
export const MEMORIES=[
  {id:'atrium:a',room:'atrium',era:'ago',gate:'reach',x:500,y:170,title:'하늘의 색을 기억한 유리',text:'장미창 아래엔 늘 한 이웃이 앉아 푸른 유리를 올려다보며, 해가 진 뒤에도 한참을 머물렀다.'},
  {id:'atrium:b',room:'atrium',era:'night',gate:'touch',x:300,y:244,title:'열다섯 갈래의 불씨',text:'마지막 밤, 세라는 등대의 남은 불씨를 열다섯 갈래로 나누어 일곱 방의 등불에 숨겼다.'},
  {id:'atrium:c',room:'atrium',era:'after',gate:'awake',x:560,y:240,title:'비로소 열린 이름',text:'작은 불이 등대 아래 모이자, 봉오리 아래 접혀 있던 마지막 등대지기의 이름이 비로소 열렸다.'},
  {id:'garden:a',room:'garden',era:'ago',gate:'reach',x:412,y:106,title:'첫 이슬을 마신 싹',text:'정원의 모든 싹은 이끼 덮인 수반에서 첫 이슬을 마신 뒤에야 제 뿌리를 내렸다.'},
  {id:'garden:b',room:'garden',era:'night',gate:'touch',x:840,y:244,title:'깨진 틈에 묻은 씨앗',text:'물이 마르던 날 수반이 반으로 갈라졌고, 미르는 깨진 틈에 작은 두건 모양 씨앗을 묻었다.'},
  {id:'garden:c',room:'garden',era:'after',gate:'awake',x:408,y:238,title:'초록으로 돋은 손자국',text:'수반에서 맑은 물이 넘쳐흐르자, 돌 틈마다 "이…" 하고 첫 글자만 남은 손자국이 초록으로 돋았다.'},
  {id:'archive:a',room:'archive',era:'ago',gate:'reach',x:36,y:156,title:'병에 봉한 아침',text:'벽감마다 놓인 유리병에는 비 오던 아침과 맑은 정오의 빛이 한 방울씩 봉해져 있었다.'},
  {id:'archive:b',room:'archive',era:'night',gate:'light',x:560,y:240,title:'접어 둔 마지막 쪽지',text:'독서대 위 마지막 쪽지는 잉크가 마르기 전에 접혔다. 읽을 이가 돌아올 때까지 빛을 아끼려고.'},
  {id:'archive:c',room:'archive',era:'after',gate:'awake',x:250,y:238,title:'떠오르는 계절의 이름',text:'이슬병이 일제히 밝아지자, 명부 끝줄에서 앞글자가 번진 채 "…안" 한 자만 겨우 떠올랐다.'},
  {id:'aqueduct:a',room:'aqueduct',era:'ago',gate:'reach',x:470,y:214,title:'옷자락의 푸른 이슬',text:'옛날엔 다리 아래 물안개가 자욱해, 늘 맨 앞에서 건너던 이웃의 낡은 망토엔 푸른 이슬이 맺혔다.'},
  {id:'aqueduct:b',room:'aqueduct',era:'night',gate:'light',x:520,y:240,title:'스스로 끊은 다리',text:'위쪽 수문이 닫히자 폭포가 먼저 멎었고, 오린은 물이 돌아올 자리를 지키려 다리 끝을 끊었다.'},
  {id:'aqueduct:c',room:'aqueduct',era:'after',gate:'awake',x:762,y:240,title:'첫날의 노래',text:'절벽에서 물줄기가 쏟아지자, 오래 비어 있던 돌바닥이 첫날의 노래처럼 낮게 울리기 시작했다.'},
  {id:'belfry:a',room:'belfry',era:'ago',gate:'reach',x:676,y:84,title:'뿌리 끝까지 번진 울림',text:'청동 종이 한 번 울릴 때마다 뿌리 끝까지 진동이 번져, 잠든 잎들이 일제히 고개를 들었다.'},
  {id:'belfry:b',room:'belfry',era:'night',gate:'light',x:350,y:240,title:'갈라질 때까지 친 종',text:'긴 밤이 시작되던 날, 종 아래서 "왜냐"고 묻던 이웃의 목소리를 덮듯 타렌의 종이 갈라질 때까지 울렸다.'},
  {id:'belfry:c',room:'belfry',era:'after',gate:'awake',x:548,y:238,title:'금 간 자장가',text:'금 간 청동 종이 다시 울리자, 그 갈라진 소리마저 어둠 속 나방들을 잠재우는 자장가가 되었다.'},
  {id:'canopy:a',room:'canopy',era:'ago',gate:'reach',x:470,y:168,title:'식지 않는 초록',text:'지상의 겨울이 길어질수록 사람들은 이 유리 지붕 아래 모여 식지 않는 초록을 나누어 보았다.'},
  {id:'canopy:b',room:'canopy',era:'night',gate:'light',x:740,y:240,title:'따뜻한 잎맥 하나',text:'유리가 서리에 덮이던 날, 세라는 시든 잎 사이에서 아직 따뜻한 잎맥 하나를 골라 인장을 빚었다.'},
  {id:'canopy:c',room:'canopy',era:'after',gate:'awake',x:706,y:240,title:'유리에 비친 웃음',text:'온실 가득 금빛이 차오르자, 유리창 너머로 낡은 망토를 여민 이웃이 웃던 얼굴이 고요히 비쳤다.'},
  {id:'depths:a',room:'depths',era:'ago',gate:'reach',x:540,y:164,title:'거꾸로 오르는 물',text:'수차가 돌던 시절, 한 이웃이 돌계단에 앉아 "이 물은 어디서 오느냐"고 오린에게 자주 물었다.'},
  {id:'depths:b',room:'depths',era:'night',gate:'light',x:500,y:244,title:'축에 끼운 인장',text:'수문이 잠기고 바퀴가 멈춘 뒤에도, 오린은 물결의 인장을 수차 축에 끼워 둔 채 자리를 지켰다.'},
  {id:'depths:c',room:'depths',era:'after',gate:'awake',x:340,y:244,title:'되살아난 깊은 물',text:'수차가 천천히 돌기 시작하자, 잠겨 있던 깊은 물이 빛을 머금고 일곱 방의 뿌리로 되살아났다.'},
];
/** The echoes: who sits in each room, where, and what they say: on the first journey, in the dark of the long
 *  night, and once the room is awake (two lines each: a second word to the keeper who asks again). */
export const ECHOES={
  atrium:{who:'sera',x:440,day:['장미창 너머가 오래전부터 얼어붙어 있구나.','꺼진 자리마다 아직 손끝의 온기가 남아 있다.'],night:['꺼진 자리마다 아직 손끝의 온기가 남아 있다.','봉오리는 서두르지 않는다. 빛이 돌아올 때 피니까.'],awake:['작은 불이 등대 아래 다시 모였구나.','네가 건너온 밤이 이제 정원의 첫 문장이 되었다.']},
  garden:{who:'mir',x:390,day:['수반에 금이 간 뒤로 새싹이 하나도 돋지 않았어요.','세라가 빚어 건넨 작은 숨 하나를, 부서진 돌 아래 묻어 두었지요.'],night:['세라가 빚어 건넨 작은 숨 하나를, 부서진 돌 아래 묻어 두었지요.','젖지 않은 이끼는 아직 지난봄의 이름을 외우고 있어요.'],awake:['물결이 깨진 턱을 넘었네요. 이제 뿌리가 숨을 쉬어요.','당신이 그날 묻은 봉오리였군요. 무사히 자라 주었어요.']},
  archive:{who:'mir',x:290,day:['병마다 다른 아침이 담겨 있어요. 지금은 다 식었지만.','독서대 위의 문장은 끝을 맺지 못한 채 접어 두었지요.'],night:['독서대 위의 문장은 끝을 맺지 못한 채 접어 두었지요.','이름을 잊었는데 불러 줄 이도 없으면, 결국 날개가 되고 말아요.'],awake:['병 속 이슬이 다시 빛나요. 잊힌 계절이 돌아왔어요.','이제 독서대의 마지막 줄은 당신의 발자국으로 채워지겠네요.']},
  aqueduct:{who:'orin',x:620,day:['다리 아래가 저리 고요한 건 영 익숙해지질 않는군.','아무도 안 다치게, 물 돌아올 자리도 지킬 겸 다리 끝을 끊었지.'],night:['아무도 안 다치게, 물 돌아올 자리도 지킬 겸 다리 끝을 끊었지.','마른 돌에 귀를 대 보게. 아직 물소리가 뼈에 남아 있네.'],awake:['하, 저 폭포 소리 좀 들어 보게. 정원 맥박이 다시 뛰는구먼.','다리가 끊겼어도 빛을 든 발걸음은 끝내 건너오는 법이지.']},
  belfry:{who:'taren',x:564,day:['종에 금이 간 날부터 정원엔 아침도 밤도 없어졌지.','마지막으로 한 번만 더 치려다, 소리를 너무 세게 실었나 봐.'],night:['마지막으로 한 번만 더 치려다, 소리를 너무 세게 실었나 봐.','귀를 기울여 보아라. 뿌리 밑바닥엔 아직 여운이 고여 있다.'],awake:['금 간 종도 제 할 일을 잊지 않았구나. 참 고운 울림이야.','저 소리가 닿는 곳마다, 헤매던 그림자들도 이제 쉬게 될 거다.']},
  canopy:{who:'sera',x:350,day:['여기선 늘 한 계절이 더 머물다 가곤 했다.','잎이 다 진 뒤에도 유리창엔 햇볕의 자리가 남아 있었지.'],night:['잎이 다 진 뒤에도 유리창엔 햇볕의 자리가 남아 있었지.','네 두건 모양을 보니, 그때 남긴 싹이 헛되지 않았구나.'],awake:['금빛이 유리를 채우니 비로소 이 방이 제 이름을 찾았다.','떠난 이들도 이 온기만은 오래 기억하고 있을 것이다.']},
  depths:{who:'orin',x:862,day:['저 바퀴가 멈춘 날, 정원 전체가 숨을 참기 시작했지.','수문 너머로 물이 얼마나 남았는진 나도 오래전부터 모르네.'],night:['수문 너머로 물이 얼마나 남았는진 나도 오래전부터 모르네.','그래도 축은 녹슬지 않았어. 누군가 다시 돌릴 날을 기다렸거든.'],awake:['돌아간다, 마침내! 깊은 물이 뿌리를 타고 올라가는군.','이제 이 정원은 네 발걸음과 함께 숨을 쉴 게다.']},
};
// (v3.0) the three far keepers: two lines while their lighthouse is dark, two after it burns
Object.assign(ECHOES,{
  salt:{who:'naru',x:1648,day:['약속을 지켜 줬구려. 답신을 보낸 뒤 돌풍에 마지막 심지마저 꺼졌소.','바람막이 벽 뒤에 숨어 쉬며 가시오. 예전 오린이 쌓아 준 돌벽이오.'],night:['약속을 지켜 줬구려. 답신을 보낸 뒤 돌풍에 마지막 심지마저 꺼졌소.','바람막이 벽 뒤에 숨어 쉬며 가시오. 예전 오린이 쌓아 준 돌벽이오.'],awake:['허, 드디어 바닷바람이 제 숨을 찾았구려. 멀리서 불씨를 잘 날랐소.','바람이 잦아드니, 저 너머 타렌의 금 간 종소리까지 실려 오는구려.']},
  snow:{who:'seola',x:176,day:['같은 밤을 골라 주셨군요. 답신 뒤에 화로가 식어 눈밭이 매섭습니다.','미르가 보내 준 이슬병 편지 덕분에, 그쪽 아침을 오래 기다렸습니다.'],night:['같은 밤을 골라 주셨군요. 답신 뒤에 화로가 식어 눈밭이 매섭습니다.','미르가 보내 준 이슬병 편지 덕분에, 그쪽 아침을 오래 기다렸습니다.'],awake:['고맙습니다. 이제야 첫눈이 차갑기만 한 얼음이 아니라 포근해졌습니다.','세라가 남긴 불씨답군요. 식어 있던 돌들까지 온기를 기억해 냈습니다.']},
  mint:{who:'choa',x:98,day:['우리 약속 안 잊었구나! 답신 보냈다가 안개가 덮쳐서 불이 꺼졌어.','옛날에 미르한테 빌린 씨앗이 아직 여기 숨어 있는데, 깨워 줘야 해.'],night:['우리 약속 안 잊었구나! 답신 보냈다가 안개가 덮쳐서 불이 꺼졌어.','옛날에 미르한테 빌린 씨앗이 아직 여기 숨어 있는데, 깨워 줘야 해.'],awake:['와, 이제야 숨통이 탁 트인다! 박하 향이 이렇게 맑았던가 싶어.','세라의 등대가 먼저 불을 밝혀 준 덕분이야. 이 향기, 꼭 전해 줘!']},
});
/** The words that rise at the beginning and the end of each journey, and the last story (the fourth line of the
 *  truth is the one new thing it tells: the garden was one of many — the design bot's far lighthouses). */
export const LINES={
  // (v3.1, the lore bot: the same story on the surface; read again, there is a crack in every one of them)
  dayPrologue:['땅 밑 깊은 곳에, 위쪽의 아침을 품어 기르던 정원이 있었다.','어느 밤 하늘이 닫혔다고 했고, 뿌리는 오래 빛을 잊었다.','갈라진 수반 곁에서 *작은 봉오리* 하나가 움튼다.'],
  // (v5.0, the lore bot) the two seals are home: what wakes the garden is what calls the night down on it
  nightPrologue:['두 인장이 돌아와, 잠들었던 *작은 불*이 마침내 눈을 뜬다.','온기를 맡은 마른 날개가 몰려들고, 모은 빛은 *제자리로* 흩어진다.','흩어진 빛으로 *열다섯 등불*을 켜야, 이 밤의 까닭을 마주한다.'],
  nightEpilogue:['열다섯 *작은 불*이 모두 켜졌고, 이제 장미창만 남았다.','어둠 속 날개들이 닫힌 유리 아래로 모여, 답을 기다린다.'],
  truthTitle:'빛이 내려앉은 정원 — 오래된 봉오리의 아침',
  // the far road (v3.0, the lore bot). What the rose window showed was one answer, sent with a last wick: the three
  // gardens that answered first have been dark since.
  farPrologue:['약속에 답한 *세 정원*이 마지막 심지를 태운 채 흔들리고, 정원 끝을 막던 뿌리가 비로소 열린다.','함께 밤을 견디기로 한 그곳들에, 이제 우리가 불을 돌려줄 차례다.','등지기는 고향의 *작은 불씨*를 품고, 열린 *세 갈래 길*로 발을 뗀다.'],
  farPrologueOpen:['창이 열리자 아홉 등대가 침묵했고, 찬 기운 속 *세 정원*만 희미하게 떨린다.','정원 끝을 막던 뿌리가 걷히지만, 위쪽의 냉기가 스며 그곳의 밤은 더욱 매섭다.','등지기는 식어 가는 *불씨*를 품고, 열린 *세 갈래 길*로 발을 뗀다.'],
  farEpilogue:['어둠을 앞질러 돌아온 불씨가, 꺼져 가던 *고향 봉화*를 다시 살린다.','세 정원에서 깨어난 빛이 한 뿌리로 모여, 남은 *아홉 등대*까지 이어진다.'],
  farEpilogueOpen:['매서운 어둠을 뚫고 돌아온 불씨가, 식어 가던 *고향 봉화*를 끝내 지킨다.','침묵한 아홉 등대 너머로, 손으로 나른 *불씨* 셋이 고향과 함께 남는다.'],
};
// ---- v3.1: the story underneath ------------------------------------------------------------------------------
// The garden's morning was not grown: the rose window, the greenhouse and the wheel drew it down from the world above,
// and the world above grew colder for it. The four keepers closed it themselves, rightly, and told no one: that is
// the one wrong in it. The neighbours, never told why, went after warmth in the dark until they had wings.
/** What each keeper kept back about that night, in their own words: one line under the night's memory of each room.
 *  It opens in the chronicle when that room's echo is at rest (every memory found, every word heard). */
export const UNDER={
  'atrium:b':'모두 끄자고 넷이 서명한 불이었다. 나는 끝내 밟아 끄지 못하고, 열다섯으로 나눠 숨겼다.',
  'canopy:b':'위쪽으로 이어진 관이 끊긴 다음 날 서리가 왔다. 위쪽 겨울이 짧아지길 빌며, 나는 놔두었다.',
  'garden:b':'수반은 마른 게 아니에요. 우리가 깼어요. 그 틈에, 우리 대신 다시 고를 아이를 묻었지요.',
  'archive:b':'끝내 이웃들 앞에서 읽지 못한 쪽지예요. 위쪽의 아침을 더는 빌릴 수 없어, 우리가 닫았다고.',
  'aqueduct:b':'물 돌아올 자리를 지키려던 게 아닐세. 이웃들이 올라가 수문을 열까 봐, 이를 악물고 끊었지.',
  'belfry:b':'종 아래로 몰려온 이웃들이 왜냐고 물었어. 답할 낯이 없어서, 종이 갈라질 때까지 치고 말았지.',
  'depths:b':'그날 밤 위쪽으로 이어진 관은 끊어 냈네. 인장을 남겨 둔 건, 남은 불로라도 정원을 돌리라고.',
};
/** (v3.4, docs/decisions/0013) the neighbour who asked "why" under Taren's bell and became a moth. He half remembers
 *  his name: he is "이…" until the keeper, who has found all 21 memories, calls him by it (Q7). */
export const IAN={veiled:'이… · 반쯤 잊힌 이웃',named:'이안 · 종 아래서 물었던 이웃'};
/** Before the duel: one line at the first lantern of the night, and the meeting after seven (Q5, D4). */
export const ENCOUNTER={
  firstLantern:'그 불씨는 어디서 났지. 우리한테는 끝내 안 꺼내 주더니.',
  meet:'이름마저 다 잊기 전에 물어봐야겠어. 그 불, 누구 몫이야.',
  retreat:'…내 이름이 이, 뭐였지. 장미창 아래로 와. 거기서 끝내자.',
  teach:'장미창 아래에선, 내가 뛰어들 때 피하지 말고 마주 베어.',   // (v4.5, the design bot: the duel's one rule is his to say, not the screen's)
  // (the design bot) when the light holds him off in the meeting, and the scrap of cloak he leaves when parried
  light:'그 빛 뒤에 숨는군. 장미창 아래에도 그런 빛이 있을까.',
  scrap:'망토 자락에 청동빛 가루 한 점. 금 간 종 아래 서 있던 흔적 같다.',   // (the world bot: a rope reads as Taren the bell-ringer; he stood under the bell)
};
/** The duel under the rose window (Q4): after each layer of cloak he accuses, and the frozen sky above or a keeper
 *  answers. who: 'sky' is told, not spoken. The words show the first time in a night only (Q6). */
export const DUEL={
  start:'창 너머를 보면서도 모른 척하는군. 네가 지킴이라면, 이제 대답해.',
  dim:'등불들이 일제히 흔들리며 어두워진다. 처음으로 빛이 지켜 주지 않는다.',
  lunge:'그 불부터 꺼 버리겠어! 우리한테 숨겼던 불이잖아!',
  layers:[
    {accuse:'하늘이 닫힌 게 아니야. 네 지킴이가 우리 몰래 창을 잠갔어.',who:'sky',reply:'창 너머, 햇빛을 빼앗겨 얼어붙은 위쪽 하늘이 서리로 답한다.'},
    {accuse:'종 아래서 왜냐고 물었어. 돌아온 건 대답이 아니라 종소리뿐이었지.',who:'taren',reply:'답할 낯이 없었어. 네 목소리를 덮으려고 종이 갈라질 때까지 쳤지.'},
    {accuse:'다 끄기로 해 놓고, 세라는 불을 열다섯으로 숨겨 너만 깨웠잖아.',who:'sera',reply:'약속을 어긴 건 나다. 다 꺼 버리면, 다시 고를 손마저 사라질까 봐.'},
  ],
  question:'…이름은 끝내 안 떠오르는군. 이제 말해. 저 창을, 다시 열 건가.',
  callName:'등지기가 기억 속에서 맞춰 낸 이름을 부른다. "이안."',
  questionNamed:'…이안. 그래, 내 이름이었지. 이제 말해. 저 창을, 다시 열 건가.',
};
/** The two answers to the question at the end of the last story. Neither is the right one: each gives and takes. */
export const CHOICE={
  answer:{label:'창을 닫아 둔 채 나눈다',cost:'열두 등대는 이어지고, 이웃은 작은 불에 기댄다',title:'빛을 닫아 둔 정원 — 작은 불씨들의 밤',line:'창을 닫고 작은 불을 나눈 밤, 열두 등대가 같은 약속으로 답했다.'},
  open:{label:'장미창을 다시 연다',cost:'이웃은 아침을 되찾고, 아홉 등대가 닫힌다',title:'빛을 다시 연 정원 — 빌려 온 아침의 무게',line:'다시 열린 창으로 아침이 쏟아졌고, 약속이 깨진 아홉 등대는 침묵했다.'},
};
/** The last line of the last story, after the answer. */
export const TRUTH_END={answer:'닫힌 창 너머, 같은 약속을 지킨 *열두 등대*가 작은 불로 답한다.',open:'열린 창으로 아침이 쏟아지고, *옛 이웃들*이 사람으로 남는다.'};
/** (v3.4, Q7) once the keeper has called him by his name: the last line names him, and one more line follows either answer. */
export const NAMED_END={answer:TRUTH_END.answer,open:'열린 창으로 아침이 쏟아지고, *이안과 이웃들*이 사람으로 남는다.'};
export const NAMED_MORE={answer:'이안은 작은 불 곁에 앉아, 날개 없이도 제 이름을 지킨다.',open:'이안은 볕 아래 서서, 이 아침의 값을 제 이름으로 기억한다.'};
/** The keepers were not of one mind: Sera (her small fire) and Orin (the bridge he cut) would keep the window shut;
 *  Mir (the confession she never read) and Taren (the questions his bell drowned) would give the neighbours their
 *  morning back. After the answer, the two who would have answered otherwise each say so once, at their echo. */
export const CAMP={sera:'answer',orin:'answer',mir:'open',taren:'open'};
export const DISSENT={
  answer:{mir:'이웃들에게 끝내 아침을 돌려주지 못했네요. 이번엔 제가 다 말할게요.',taren:'종으로 덮은 물음에 또 작은 불로만 답하는구나. 그래, 네가 고른 거야.'},
  open:{sera:'빌린 아침이 또 흘러내리는구나. 내가 숨긴 작은 불은 이제 쉬겠지.',orin:'끊은 다리가 헛일이 됐군. 위쪽이 다시 얼겠지만, 이제 자네 몫일세.'},
};
/** A keeper who would have answered otherwise and has not yet said so. */
export const dissentOf=(who,story)=>story.choice&&DISSENT[story.choice][who]&&!story.spoke.includes(who)?DISSENT[story.choice][who]:null;
/** The far road's ending panel (`home`: its first line since v3.9, for one who ran the road home) and what each garden does when its lighthouse burns again. */
export const FAR_ENDING={title:'이어진 불씨',home:'세 정원의 계절을 깨우고 어둠을 앞질러 돌아온 불씨가, 꺼져 가던 고향 봉화를 다시 살렸다.',lines:['고향에서 건너간 작은 불씨가, 세 정원의 계절과 숨결을 다시 깨웠다.','뿌리 길 너머로, 같은 약속을 지킨 아홉 등대가 조용히 함께 빛난다.']};
export const FAR_ENDING_OPEN={title:'꺼지지 않은 셋',home:'차가워진 뿌리 길을 넘어 돌아온 불씨가, 세 정원의 숨결과 식어 가던 고향 봉화를 끝내 지켰다.',last:'아홉 등대는 끝내 침묵했지만, 손으로 나른 세 불빛만은 고향과 함께 어둠에 남았다.',lines:['차가워진 뿌리 길을 건너, 고향의 불씨가 세 정원의 숨결을 되살렸다.','아홉 등대는 끝내 침묵했지만, 손으로 나른 세 불빛만은 어둠에 남았다.']};
/** (v3.4, Q8) where the window was opened again, a far keeper's first line and one line of the mint hill are other. */
export const FAR_OPEN={salt:{day0:'창을 열었구려. 아홉이 입을 닫은 뒤로, 이곳 바람이 유독 차갑소.'},snow:{day0:'창이 열린 뒤로 냉기가 깊어졌습니다. 불씨가 전보다 빨리 식을 겁니다.'},
  mint:{day0:'창을 열었구나… 아홉 정원이 꺼진 뒤로 안개가 너무 차가워졌어.',awake1:'차가운 안개 뚫고 여기까지 와 준 덕분이야. 이 향기, 꼭 전해 줘!'}};
export const FAR_WAKE={salt:'거친 돌풍이 잔잔한 해풍으로 잦아들고, 갈대밭에 소금 향이 번집니다.',snow:'얼어붙은 돌들이 온기를 되찾고, 녹지 않던 눈송이가 부드럽게 흩날립니다.',mint:'무거운 안개가 맑게 걷히고, 언덕 가득 서늘하고 맑은 박하 향이 돕니다.'};
/** (v3.9, docs/decisions/0027; the world bot's words) The way home. [label, title, text] of each message; what he says when
 *  the fire is back, by the answer that was given and by whether his name was called. */
export const HOMEWARD={
  fades:['THE HOME FIRE FADES','고향의 불이 꺼져 갑니다','세 정원에서 밀려난 어둠이 뿌리를 타고 고향으로 쏟아져요. 등대에서 서둘러 돌아가세요.'],
  prompt:'뿌리 길로 서둘러 돌아가기',give:'고향 봉화에 불씨 돌려주기',
  caught:(lamp,why='dark')=>[...(why==='fall'?['THE KEEPER FELL','가시에 쓰러졌습니다']:why==='cold'?['THE FIRE WENT OUT','불씨가 다 꺼졌습니다']:['THE DARK CAUGHT UP','어둠이 불씨를 삼켰습니다']),lamp?'마지막 등불에서 다시 달려요.':'길 어귀에서 다시 · 등불을 켜면 거기서 다시 달려요.'],
  ian:story=>['THE ONE WHO KEPT THE LAST SPARK',story.named?'이안':'마지막 불씨를 지킨 이웃',story.choice==='open'
    ?'잘 돌아왔어. 창을 열어도 뿌리 끝은 시리더군. '+(story.named?'이 아침의 값은 내 이름으로 지켰어.':'네가 옮겨 온 불이 끊기게 둘 순 없었어.')
    :story.named?'늦지 않았군. 네가 불러 준 이름값을 하느라, 이 불만큼은 끝까지 안 놓았어.':'늦지 않았군. 이름은 끝내 못 찾았지만, 이 작은 불 하나는 꺼뜨리지 않았어.'],
};
export const FAR_CHAPTER='제5장 · 뿌리 너머 이어진 불씨';
/** One memory in each far garden (found by reaching it; it has no vision: these are other keepers' days). */
export const FAR_MEMORIES=[
  {id:'salt:m',far:true,room:'salt',era:'ago',gate:'reach',x:1312,y:236,title:'돌벽 너머의 뱃노래',text:'오린이 바람막이 돌벽을 세워 주던 날, 나루는 감사의 뜻으로 소금 냄새 밴 갈대 피리를 깎아 건넸다.'},
  {id:'snow:m',far:true,room:'snow',era:'ago',gate:'reach',x:892,y:132,title:'이슬병에 담긴 겨울',text:'설아는 해마다 첫눈 한 줌을 유리병에 담아 미르에게 보냈고, 답장으로는 늘 따뜻한 봄의 이슬이 돌아왔다.'},
  {id:'mint:m',far:true,room:'mint',era:'ago',gate:'reach',x:350,y:258,title:'안개 속의 빌린 씨앗',text:'긴 밤이 닥치기 전, 초아는 미르에게 빌린 박하 씨앗을 등대 아래 묻고 세라의 불빛이 닿길 기다렸다.'},
];
const FAR_IDS=new Set(FAR_MEMORIES.map(m=>m.id));
/** The far road opens when both journeys of the home garden have ended and the question under the rose window has
 *  been answered (v3.4: the road splits by that answer, Q8). */
export const farOpen=story=>story.ended.day&&story.ended.night&&story.truth;
export const MEMORY_TOTAL=MEMORIES.length,FAR_LIGHTS=12;
const IDS=new Set(MEMORIES.map(m=>m.id)),ERA={ago:0,night:1,after:2};
export const defaultStory=()=>({choice:null,spoke:[],memories:[],farMem:[],seen:[],met:[],heard:[],rested:[],owed:[],ended:{day:false,night:false,far:false},turn:0,truth:false,named:false});
/** What a stored chronicle may hold: real memory ids once each, known flags, booleans. `owed` names a journey whose
 *  ending was reached but whose last panel was not shown yet (the page was left during the words before it). */
export function sanitizeStory(raw){
  const s=raw&&typeof raw==='object'?raw:{},e=s.ended&&typeof s.ended==='object'?s.ended:{};
  const memories=[...new Set(Array.isArray(s.memories)?s.memories.filter(id=>IDS.has(id)):[])];
  const seen=[...new Set(Array.isArray(s.seen)?s.seen.filter(k=>typeof k==='string'&&(Object.hasOwn(LINES,k)||SCENES.includes(k)||k==='pane')):[])];   // ('pane', v6.0: a hand was laid on the outer glass; its print stays)
  const met=[...new Set(Array.isArray(s.met)?s.met.filter(k=>typeof k==='string'&&Object.hasOwn(PEOPLE,k)):[])];
  // what an echo has said of a memory (only of one that was found), and the rooms whose echo has said its last word
  // (only a room whose three memories are all found and all spoken of: the last word comes after them)
  const heard=[...new Set(Array.isArray(s.heard)?s.heard.filter(id=>memories.includes(id)):[])];
  const rested=[...new Set(Array.isArray(s.rested)?s.rested.filter(r=>typeof r==='string'&&Object.hasOwn(ECHOES,r)&&'abc'.split('').every(k=>memories.includes(`${r}:${k}`)&&heard.includes(`${r}:${k}`))):[])];
  const ended={day:e.day===true,night:e.night===true,far:e.far===true&&e.day===true&&e.night===true};   // (the far road is only ever walked after both)
  const owed=[...new Set(Array.isArray(s.owed)?s.owed.filter(k=>k==='far'&&ended[k]):[])];
  const farMem=[...new Set(Array.isArray(s.farMem)?s.farMem.filter(id=>FAR_IDS.has(id)):[])];
  // (v3.1) the answer at the end of the last story: a story told before there was a question kept the night the keepers
  // chose. (v3.4) It is given at the end of the duel that ends the long night, whatever has been remembered: the long
  // night is ended in the same breath, so an answer without an ended night was not written by the game.
  const truth=s.truth===true&&ended.night;
  // (v3.4, Q7) the keeper called him by his name: only with all twenty-one memories, and only once he had his answer
  const named=s.named===true&&truth&&memories.length===MEMORY_TOTAL;
  const choice=truth?(s.choice==='open'?'open':'answer'):null;
  const spoke=choice?[...new Set(Array.isArray(s.spoke)?s.spoke.filter(w=>typeof w==='string'&&Object.hasOwn(DISSENT[choice],w)):[])]:[];
  return {turn:Number.isSafeInteger(s.turn)&&s.turn>0?s.turn:0,choice,spoke,memories,farMem,seen,met,heard,rested,owed,ended,truth,named};
}
/** The memories of a room that are there to be found now. ctx: { night, awake (this room has woken), held (shards
 *  carried) }. A memory of that night shows itself only to enough carried light. */
export function memoriesHere(room,ctx,story){
  return MEMORIES.filter(m=>m.room===room&&!story.memories.includes(m.id)&&(
    m.gate==='awake'?ctx.far||ctx.night&&ctx.awake:m.gate==='light'?ctx.far||ctx.night&&ctx.held>=LIGHT_NEEDED:true));
}
/** (v4.6) What Orin says over the channel once its water is back, on the first journey. */
/** (v4.7) ... and Taren under his bell, when the stroke he could not end has been quieted below. */
const QUIET={belfry:['…이제야 발밑 떨림이 멎었구나. 끝맺지 못한 소리를 아래에서 잠재워 주었어.','종탑의 꽃들도 더는 놀라 움츠리지 않겠지. 오래 묶여 있던 숨을 이제야 놓는군.']};
const FLOWING={aqueduct:['허, 물소리군. 저 아래 물레를 도로 돌린 게 자네인가.','뗏목은 그냥 두게. 건널 사람이 또 올지 누가 아나.']};
/** What an echo says now: on the first journey, in a dark room of the long night, or in a room that is awake. */
export function echoOf(room,ctx){
  const e=ctx.open&&ECHOES_OPEN[room]||ECHOES[room];if(!e)return null;
  const after=ctx.truth&&(ctx.open?AFTER_OPEN_LINES:AFTER_LINES)[room];
  return {who:e.who,name:PEOPLE[e.who],x:e.x,y:FLOOR,lines:after||(ctx.awake?e.awake:ctx.night?e.night:ctx.flow&&FLOWING[room]||ctx.quiet&&QUIET[room]||e.day)};
}
/** (v3.4, Q8) The far keepers where the window was opened: built once, so that the lines an echo is saying keep
 *  their identity (main.js starts an echo over only when its lines change). */
const ECHOES_OPEN=Object.fromEntries(Object.entries(FAR_OPEN).map(([room,o])=>{
  const e=ECHOES[room],first=l=>o.day0?[o.day0,...l.slice(1)]:l;
  return [room,{...e,day:first(e.day),night:first(e.night),awake:o.awake1?[e.awake[0],o.awake1,...e.awake.slice(2)]:e.awake}];
}));
/** (v3.4) The question under the rose window waits for its answer: the duel at the end of the long night asks it. */
export const needsAnswer=story=>!story.truth;
/** All twenty-one memories found and his name not yet called: the keeper can call it (in the duel, or at the beacon
 *  once the question has been answered). */
export const canName=story=>story.memories.length===MEMORY_TOTAL&&!story.named;
/** How many of the twelve far lighthouses answer: one for the first journey, two more for the long night, all at the truth. */
export function farLit(story){return story.truth?(story.choice==='open'?3:FAR_LIGHTS):(story.ended.day?1:0)+(story.ended.night?2:0);}
/** When a memory happened, as the chronicle names it. */
export const ERA_NAME={ago:'오래전',night:'그날 밤',after:'그 후'};
/** The rooms in the order of the seven stars of the crest (the rose window, the chronicle). */
export const STAR_ROOMS=['atrium','canopy','aqueduct','belfry','depths','garden','archive'];
/** What must be done to find a memory, as a mark and a word (never where it is). */
export const GATE_HINT={
  reach:['↟','바람의 걸음이나 새벽의 날개로 닿는 곳에 떠 있습니다.'],
  touch:['·','정원의 걷는 길 위에 떠 있습니다.'],
  light:['✧',`밤이 내린 뒤 · 빛 조각 ${LIGHT_NEEDED}개 이상을 품으면 모습을 드러냅니다.`],
  awake:['◌','밤이 내린 뒤 · 방의 등불이 모두 깨어나면 나타납니다.'],
};
/** The chronicle as it is read: chapters, their rooms in order, each room's three memories in the order they happened. */
export function chronicle(story){
  return [...homeChapters(story),...(farOpen(story)?[{id:'far',name:FAR_CHAPTER,entries:FAR_MEMORIES.map(m=>({id:m.id,roomId:m.room,room:FAR[m.room].name,era:m.era,title:m.title,text:m.text,gate:m.gate,found:story.farMem.includes(m.id),far:true}))}]:[])];
}
function homeChapters(story){
  return CHAPTERS.map(c=>({id:c.id,name:c.name,entries:c.rooms.flatMap(room=>MEMORIES.filter(m=>m.room===room).sort((a,b)=>ERA[a.era]-ERA[b.era]).map(m=>({id:m.id,roomId:room,room:ROOMS[room].name,era:m.era,title:m.title,text:m.text,gate:m.gate,found:story.memories.includes(m.id)})))}));
}

// ---- v2.9: the living memory. A memory is no longer only its title: the room shows it for a moment (a vision), and
// the echo of that room has something to say of it afterwards. Every sentence and every vision's content is the
// world bot's; where the figures stand is chosen here, beside the keeper who has just taken the memory.
/** What the room's echo says of a memory once it is found (said once, before anything else it would say). */
export const REMARKS={
  'atrium:a':'해 질 녘이면 그 푸른빛 아래서 늘 다음 날 날씨를 점쳤다.',
  'atrium:b':'마지막 불씨를 떼어 낼 때, 손바닥이 한동안 시큰거렸다.',
  'atrium:c':'내 이름을 다시 불러 줄 이가 올 줄은, 사실 반쯤 접고 있었다.',
  'garden:a':'첫 이슬을 먹인 날마다, 작은 잎 끝을 몰래 세어 보곤 했어요.',
  'garden:b':'흙을 덮어 주던 손이 떨려서, 몇 번이나 다시 다독여 주었지요.',
  'garden:c':'다들 떠난 뒤에도, 수반을 닦던 손길만큼은 돌이 기억해 주었네요.',
  'archive:a':'유독 예쁜 소나기가 오면, 병 하나를 꼭 맨 위 칸에 두었어요.',
  'archive:b':'마지막 줄엔 안부 대신, 봄이 오면 피는 꽃 이름만 적어 두었지요.',
  'archive:c':'번진 잉크 사이로 그해 여름 냄새까지 같이 살아난 것 같아요.',
  'aqueduct:a':'다들 젖은 옷자락을 털며 웃곤 했지. 난 그 소리가 제일 좋았네.',
  'aqueduct:b':'제 손으로 놓은 돌을 깨던 밤엔, 망치 자루가 유독 무거웠거든.',
  'aqueduct:c':'물소리가 돌틈에 닿는 걸 보니, 내가 맞춘 각도가 아직 안 틀렸군.',
  'belfry:a':'종을 치고 나면, 발바닥으로 어린 잎들이 기지개 켜는 게 느껴졌지.',
  'belfry:b':'귀가 먹먹해질 때까지 쳤어. 어둠 너머로 한 번만 더 닿으라고.',
  'belfry:c':'갈라진 틈으로 새는 소리도, 들어 보니 나쁘지 않구나.',
  'canopy:a':'눈 오는 날이면 아무도 말하지 않고, 그저 유리 천장만 올려다보았다.',
  'canopy:b':'손끝이 얼어붙은 줄도 모르고, 그 잎맥이 식을까 봐 품에 안았다.',
  'canopy:c':'다들 잘 지내느냐고 묻고 싶었지만, 웃는 얼굴이면 그걸로 충분하다.',
  'depths:a':'이 바닥에서 바퀴가 돌면, 저 위 온실까지 숨이 닿는 게 신기했지.',
  'depths:b':'언젠가 다시 돌릴 날을 믿고, 축에 기름을 한 번 더 칠해 두었네.',
  'depths:c':'삐걱거리지도 않고 잘 도는군. 오래 기다린 보람이 있구먼.',
};
/** The echo's last word, once all three memories of its room are found. After it the echo is at rest. */
export const CLOSING={
  atrium:'이제 등대의 불씨는 네 몫이다. 나도 잠시 쉬어도 되겠구나.',
  garden:'이 수반의 이야기도 다 전해졌네요. 이제 마음 놓고 웃을 수 있어요.',
  archive:'빈 페이지가 모두 채워졌어요. 서고의 밤도 이제 끝이네요.',
  aqueduct:'물길도, 옛이야기도 다 이어졌네. 내 일은 이걸로 끝난 셈이야.',
  belfry:'마지막 울림까지 네가 들어 주었구나. 이제 종탑도 고요히 쉬련다.',
  canopy:'식지 않던 계절을 네가 기억해 주었다. 이 온실은 이제 외롭지 않다.',
  depths:'바퀴도 돌고 기억도 깨어났으니, 이제 두 다리 뻗고 쉬어도 되겠군.',
};
/**
 * What a vision shows. cast: who stands in it, each [who, x, footY, act] with who a keeper ('sera' | 'mir' | 'orin' |
 * 'taren') or one of the garden's people ('folk' | 'elder' | 'child'), and act 'stand' | 'raise' (an arm lifted) |
 * 'walk' (a few steps and back); a fifth entry 'far' sets the figure on the wall plane, small, behind the glass (its
 * x and footY are then that plane's). event: the room's own waking is seen for as long as the vision lasts (the rose
 * window's rays, the basin running over, the jars, the fall, the bell, the wheel, the greenhouse's light). marks: what
 * else is seen, from 'rise' (light rising from the floor), 'embers' (sparks scattering from a raised hand), 'drops'
 * (water falling), 'ring' (a ring of light opening), 'close' (a ring of light drawing shut), 'beam' (a shaft of light
 * upward), 'fall' (a shaft coming down), 'cut' (a shaft that breaks off). light: the colour the room's light turns
 * to, and dim: whether it sinks (a memory of that night) instead of rising. spot: where the vision can be seen again,
 * when its first figure stands where the keeper cannot (on the old bridge, behind the glass). A memory of "after" shows no waking of its
 * own: the room woke a moment ago, before the keeper's eyes (the design bot).
 */
export const VISIONS={
  'atrium:a':{cast:[['sera',516,192,'raise']],event:true,marks:['rise'],light:0x6f8fd0},
  'atrium:b':{cast:[['sera',332,FLOOR,'raise']],marks:['embers','beam'],light:0xe8a060,dim:true},
  'atrium:c':{cast:[['sera',606,FLOOR,'stand']],marks:['ring'],light:0xffe6ad},
  'garden:a':{cast:[['folk',344,FLOOR,'raise'],['worker',510,FLOOR,'raise']],event:true,marks:['drops'],light:0xf0e0b0},
  'garden:b':{cast:[['mir',868,FLOOR,'raise']],marks:['embers'],light:0x6a7cc0,dim:true},
  'garden:c':{cast:[['folk',310,FLOOR,'stand'],['child',327,FLOOR,'stand']],marks:['rise'],light:0xd8eea0},
  'archive:a':{cast:[['mir',112,FLOOR,'walk']],event:true,marks:['rise'],light:0xc8e8e0},
  'archive:b':{cast:[['mir',530,FLOOR,'raise']],marks:['close'],light:0x8088a8,dim:true},
  'archive:c':{cast:[['mir',172,FLOOR,'stand']],marks:['rise'],light:0xf0c070},
  'aqueduct:a':{cast:[['worker',520,118,'walk'],['child',552,118,'walk']],event:true,marks:['drops'],light:0x9fd0c8,spot:[528,FLOOR]},
  'aqueduct:b':{cast:[['orin',514,118,'raise']],marks:['embers','cut'],light:0x7088a0,dim:true,spot:[548,FLOOR]},
  'aqueduct:c':{cast:[['orin',800,FLOOR,'raise']],marks:['ring'],light:0xb8ecec},
  'belfry:a':{cast:[['taren',652,FLOOR,'raise']],event:true,marks:['rise'],light:0xf0d8a0},
  'belfry:b':{cast:[['taren',300,FLOOR,'raise']],event:true,marks:['embers'],light:0xc07850,dim:true},
  'belfry:c':{cast:[['taren',624,FLOOR,'stand']],marks:['ring'],light:0xe8e0c0},
  'canopy:a':{cast:[['folk',530,FLOOR,'stand'],['child',552,FLOOR,'stand'],['elder',574,FLOOR,'stand']],event:true,marks:['rise'],light:0xe0f0a8},
  'canopy:b':{cast:[['sera',778,FLOOR,'raise']],marks:['embers'],light:0x88a8e0,dim:true},
  'canopy:c':{cast:[['far',664,258,'stand','far'],['far',690,258,'stand','far']],marks:['fall'],light:0xffdc90,spot:[722,FLOOR]},
  'depths:a':{cast:[['orin',512,FLOOR,'raise']],event:true,marks:['rise'],light:0x80d8c8},
  'depths:b':{cast:[['orin',546,FLOOR,'raise']],marks:['close'],light:0x5068a0,dim:true},
  'depths:c':{cast:[['orin',296,FLOOR,'walk']],marks:['beam'],light:0xc8f0c0},
};
/** How long a vision lasts (the design bot: two beats of a figure's gesture, and over before the memory's title is),
 *  and how long its light takes to come and to go. */
export const VISION_SECONDS=3,VISION_IN=.4,VISION_OUT=.6;
/** What the echo of a room says next: of a memory that was found and not yet spoken of (the one found last first: an
 *  answer to what the keeper has just done, the design bot), then its last word once all three are found, else nothing
 *  (it speaks as it always did). */
export function echoWord(room,story){
  for(let i=story.memories.length-1;i>=0;i--){const id=story.memories[i];if(id.startsWith(room+':')&&!story.heard.includes(id))return {kind:'remark',id,line:REMARKS[id]};}
  if(CLOSING[room]&&MEMORIES.every(m=>m.room!==room||story.memories.includes(m.id))&&!story.rested.includes(room))return {kind:'closing',room,line:CLOSING[room]};   // (a far garden's echo has no last word)
  return null;
}
/**
 * Where a memory that was found can be seen again: beside the first of the figures that linger from it (they stand
 * clear of the echo, the doors and the resting light by the art bot's rules, so the place is its own), or the place
 * the vision names when that figure stands where no keeper can. [x, y of the surface].
 */
export function replaySpot(m){const v=VISIONS[m.id];return v.spot||[v.cast[0][1],v.cast[0][2]];}

// ---- v2.10: the last story is a scene, and the world after it. Every name and sentence is the world bot's.
/** The twelve far lighthouses that answer: other gardens, each of which grew one thing (in the order they light). */
export const FAR_GARDENS=[
  ['소금바람 뜰','짭짤한 바닷바람 냄새를 기르던 곳'],['첫눈의 마당','녹지 않는 첫눈의 서늘함을 기르던 곳'],['박하 언덕','숨을 틔우는 박하 향기를 기르던 곳'],
  ['모래시계 골','고운 모래 흐르는 소리를 기르던 곳'],['살구 과수원','잘 익은 살구의 단맛을 기르던 곳'],['솜털 풀밭','맨발에 닿는 보드라운 풀을 기르던 곳'],
  ['풀벌레 둔덕','초가을 밤의 풀벌레 소리를 기르던 곳'],['군밤 화로터','화롯가처럼 고소한 흙내를 기르던 곳'],['갈대 마루','바람에 스치는 마른 잎 소리를 기르던 곳'],
  ['꿀풀 골짜기','혀끝에 감도는 야생 꿀을 기르던 곳'],['따뜻한 돌밭','낮볕이 스민 둥근 자갈을 기르던 곳'],['매화 서리터','늦겨울 찬 공기 속 매향을 기르던 곳'],
];
/** What each echo says once the last story is told (then, asked again, what it said in the woken room). */
const AFTER={
  atrium:'저 멀리 답한 불빛들을 보아라. 우리가 혼자가 아니었구나.',
  garden:'꽃잎이 참 곱게 피었네요. 수반 옆에 오래오래 머물다 가세요.',
  archive:'이제 먼 정원들의 이름도 새로 적어 둘 종이를 꺼내야겠어요.',
  aqueduct:'이웃들 발소리까지 돌아오니, 다리 밑 울림이 한결 푸근하군.',
  belfry:'먼 등대들까지 닿은 모양이야. 이제 종을 세게 칠 일은 없겠지.',
  canopy:'유리 너머로 반짝이는 별빛이, 오늘은 유독 가깝게 느껴진다.',
  depths:'저 밑 뿌리들이 먼 정원까지 닿아 있었나 보네. 참 대단한 물길이야.',
};
const AFTER_OPEN={
  atrium:'창이 열리니 눈이 부시구나. 이 볕의 값은 이제 우리 모두가 진다.',
  garden:'수반에 다시 위쪽 이슬이 고여요. 이번엔 장부에 다 적어 둘게요.',
  archive:'먼 정원들 이름은 비워 둘게요. 언젠가 답이 오면 적으려고요.',
  aqueduct:'이웃들 발소리가 돌아왔군. 다만 위쪽 물소리가 잦아든 게 마음에 걸리네.',
  belfry:'종을 다시 쳐도 되겠어. 이번엔 물음을 덮으려고가 아니라 부르려고.',
  canopy:'유리 너머가 환하구나. 위쪽 겨울이 길어질 걸 알면서도, 따뜻하다.',
  depths:'바퀴는 이제 작은 불로만 돌지만, 창에서 쏟아진 볕이 여기까지 닿는군.',
};
const AFTER_LINES=Object.fromEntries(Object.entries(AFTER).map(([room,line])=>[room,[line,...ECHOES[room].awake]]));
const AFTER_OPEN_LINES=Object.fromEntries(Object.entries(AFTER_OPEN).map(([room,line])=>[room,[line,...ECHOES[room].awake]]));
export {AFTER,AFTER_OPEN};
/** What the old neighbours, who were the moths, say by the beacon once they have come home. */
// (v3.1, the lore bot) what the old neighbours say once they know: where the window was left shut, and where it was opened
export const NEIGHBOURS=['이제야 알겠네요. 말 안 해 준 게 제일 서운했어요.','큰 아침은 아니어도, 이 작은 불 곁에 앉아 있을게요.','먼 등대들도 같은 밤을 견뎠다니, 조금 덜 외롭네요.'];
export const NEIGHBOURS_OPEN=['눈부실 만큼 밝은데, 왜인지 조금 미안한 기분이 들어요.','다시 얼굴을 마주 보니 반가워요. 이 볕은 아껴 쓸게요.','창 너머가 참 조용하네요. 다른 정원은 아직 밤인가 봐요.'];
/** What belongs to one journey (the answer, what was said on it, which hours ended) is taken only from the newer `turn`:
 *  a window left behind by a restart must not write the old journey's answer back into the new one (Gemini). */
/** (v5.5) What was seen of the scenes stays seen: they are not told twice, in a new journey either. */
const NEW_TURN={choice:null,spoke:[],owed:[],ended:{},truth:false,named:false};
export const joinStories=(x,y,shown=new Set())=>{const turn=Math.max(x.turn||0,y.turn||0),of=s=>(s.turn||0)===turn?s:{...s,...NEW_TURN},a=of(x),b=of(y);return sanitizeStory({turn,choice:a.choice||b.choice,spoke:[...a.spoke,...b.spoke],farMem:[...a.farMem,...b.farMem],memories:[...a.memories,...b.memories],seen:[...a.seen,...b.seen],met:[...a.met,...b.met],heard:[...a.heard,...b.heard],rested:[...a.rested,...b.rested],owed:[...a.owed,...b.owed].filter(k=>!shown.has(k)),ended:{day:a.ended.day||b.ended.day,night:a.ended.night||b.ended.night,far:a.ended.far||b.ended.far},truth:a.truth||b.truth,named:a.named||b.named});};
