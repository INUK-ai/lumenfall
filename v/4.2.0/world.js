// World units are art pixels. Every visible solid is also collision geometry.
export const ROOM_HEIGHT = 320;
export const FLOOR = 272;
const floor = (x,w,y=FLOOR) => ({x,y,w,h:ROOM_HEIGHT-y,kind:'ground'});
const ledge = (x,y,w) => ({x:Math.round(x/8)*8,y:Math.round(y/8)*8,w:Math.round(w/8)*8,h:8,kind:'ledge',oneWay:true});
// (v3.6, docs/decisions/0024) The ways out of a room are its own edges, not doors: walk off the west or east side, drop
// through a hole of the floor, leap up through a shaft. `land` is where a keeper who comes back through it stands:
// [x of the body's middle, y of the ground]. `at` is the span of x of a hole or a shaft, `top` the height the feet pass.
/** (v3.7) Living rock: solid from every side, for the walls and roofs of the deep rooms. */
const mass = (x,y,w,h) => ({x,y,w,h,kind:'mass'});
const west = (to,label,more={}) => ({side:'left',x:0,y:FLOOR,to,label,land:[32,FLOOR],...more});
const east = (to,label,more={}) => ({side:'right',x:0,y:FLOOR,to,label,land:null,...more});          // (x and land: from the room's width, below)
const down = (at,to,label,land,more={}) => ({side:'down',x:(at[0]+at[1])/2,y:ROOM_HEIGHT,at,to,label,land,...more});
const up = (at,top,to,label,land,more={}) => ({side:'up',x:(at[0]+at[1])/2,y:top,at,top,to,label,land,...more});
export const ROOMS = {
  atrium: {name:'고요한 등대',english:'THE QUIET ATRIUM',width:960,seed:11,theme:'atrium',map:[2,1],spawn:[390,254],
    platforms:[floor(0,960),ledge(192,232,72),ledge(690,232,80),ledge(748,192,56)],
    doors:[west('garden','이끼 묘상'),east('aqueduct','마른 수로'),up([440,528],152,'canopy','유리 온실',[484,192],{requires:'double'})],
    checkpoint:[378,272],beacon:[500,272],gems:[[220,218]],enemies:[],
    lore:[{x:588,y:272,text:'두 인장을 등대에 돌려주세요. 서쪽의 바람이 첫 번째 길을 알고 있어요.'}],
    elevatedGate:{x:440,y:192,w:88,h:8},
  },
  garden: {name:'이끼 묘상',english:'THE MOSSBOUND GARDEN',width:960,seed:23,theme:'garden',map:[1,1],spawn:[880,254],
    platforms:[floor(0,440),floor(496,464),ledge(168,232,80),ledge(312,200,64),ledge(640,232,64),ledge(760,200,88)],
    doors:[west('archive','이슬 저장고'),east('atrium','고요한 등대'),down([440,496],'depths','잠긴 저수조',[376,272])],
    checkpoint:[812,272],gems:[[190,217],[338,185],[666,217]],enemies:[{x:570,y:272,min:520,max:730},{x:160,y:272,min:136,max:268}],
    lore:[{x:716,y:272,text:'바람은 서쪽에 잠들어 있어요. 끊어진 길도, 가벼운 몸으로는 건널 수 있겠죠.'}],
  },
  archive: {name:'이슬 저장고',english:'THE DEW ARCHIVE',width:800,seed:37,theme:'archive',map:[0,1],spawn:[730,254],
    // the stacks: three steps up from the east floor; the far shelf (16..96) is 144 px away and wants the dash the relic below gives
    platforms:[floor(0,368),floor(416,384),ledge(424,240,104),ledge(336,208,72),ledge(240,176,80),ledge(16,176,80)],lamps:[[120,208],[600,208]],
    doors:[east('garden','이끼 묘상'),down([368,416],'cellar','묵은 뿌리 움',[304,272])],checkpoint:[664,272],upgrade:{id:'dash',x:210,y:272,name:'바람의 걸음',label:'ABILITY DISCOVERED',text:'{dash} 키로 대시 · 공중에서도 앞으로 질주합니다. 동쪽의 끊어진 수로를 건너보세요.'},
    gems:[[72,160],[280,160],[472,224],[352,192],[168,160],[700,176]],enemies:[{x:510,y:272,min:440,max:580}],lore:[],
  },
  aqueduct: {name:'마른 수로',english:'THE BROKEN AQUEDUCT',width:1120,seed:43,theme:'aqueduct',map:[3,1],spawn:[52,254],
    platforms:[floor(0,344),floor(496,520),floor(1064,56),ledge(172,232,64),ledge(656,232,72),ledge(808,200,64),ledge(936,232,64)],
    doors:[west('atrium','고요한 등대'),east('belfry','뿌리 종탑'),down([1016,1064],'culvert','숨은 지하 물길',[950,272])],
    checkpoint:[564,272],gems:[[198,217]],enemies:[{x:810,y:272,min:752,max:850}],
    lore:[{x:278,y:272,text:'물길이 끊어졌어요. 달리며 뛰어오른 뒤, {dash} 키로 바람을 타세요.'}],gateHint:[310,272,'dash'],
  },
  belfry: {name:'뿌리 종탑',english:'THE ROOT BELFRY',width:800,seed:59,theme:'belfry',map:[4,1],spawn:[52,254],
    // the belfry: two steps to the east floor and the relic; with the wings the keeper climbs back over the bell to a hidden loft
    platforms:[floor(0,456),floor(504,296),ledge(392,240,88),ledge(480,208,80),ledge(528,144,96),ledge(416,112,88),ledge(312,112,80)],lamps:[[368,208],[712,216]],
    doors:[west('aqueduct','마른 수로'),down([456,504],'bellroot','메아리 뿌리굴',[392,272]),up([312,392],40,'windnest','바람 둥지',[440,112],{requires:'glide',shortcut:'leaf',day:true})],checkpoint:[108,272],upgrade:{id:'double',x:548,y:272,name:'새벽의 날개',label:'ABILITY DISCOVERED',text:'공중에서 {jump} 키를 한 번 더 · 등대 위 유리 온실로 뛰어오르고, 종탑 아래 울리는 뿌리굴도 살펴보세요.'},
    gems:[[416,224],[520,192],[344,96],[592,128],[180,176],[660,176]],enemies:[{x:290,y:272,min:196,max:288}],lore:[],
  },
  canopy: {name:'유리 온실',english:'THE GLASS CANOPY',width:880,seed:67,theme:'canopy',map:[2,0],spawn:[52,254],
    // the greenhouse: over the top and across (a dash from the second step), back along the floor; a low shelf hides past the way home
    platforms:[floor(0,384),floor(504,376),ledge(168,232,96),ledge(272,200,112),ledge(512,232,80),ledge(584,200,80),ledge(704,152,128),ledge(832,184,48)],lamps:[[144,208],[680,208]],
    // (v4.0, docs/decisions/0028) the seal that lay on the top ledge was borne up through the broken roof; its stone says so
    doors:[down([384,504],'atrium','고요한 등대',[320,272]),up([712,800],76,'glassroof','유리 속지붕',[684,272],{requires:'double',day:true})],checkpoint:[104,272],pedestal:[758,152],
    gems:[[192,216],[320,184],[856,168],[444,188],[548,216],[624,184],[768,136]],enemies:[{x:480,y:218,min:376,max:690,fly:true}],
    lore:[{x:758,y:152,text:'세라가 빚은 잎의 인장은 마지막 온기에 실려 위로 떠올랐어요. 깨진 속지붕 너머를 살펴보세요.',after:'잎의 인장이 놓여 있던 자리예요. 시든 잎 사이로 따뜻한 숨결이 다시 돌아와요.',of:'leaf'}],shortcut:[812,152,'atrium','leaf'],
  },
  depths: {name:'잠긴 저수조',english:'THE SUBMERGED RESERVOIR',width:960,seed:79,theme:'depths',map:[1,2],spawn:[52,254],
    platforms:[floor(0,560),floor(624,336),ledge(176,216,96),ledge(392,176,96),ledge(648,216,96),ledge(792,160,96)],
    doors:[west('cellar','묵은 뿌리 움'),east('culvert','숨은 지하 물길',{shortcut:'tide'}),down([560,624],'echoheart','깊은 울림터',[440,272],{crack:0}),up([392,488],104,'garden','이끼 묘상',[344,272],{requires:'double'})],
    checkpoint:[112,272],pedestal:[836,160],gems:[],
    enemies:[{x:716,y:272,min:690,max:744},{x:800,y:212,min:745,max:840,fly:true}],
    // (v3.7, docs/decisions/0025) the seal that stood on this ledge sank; its stone says where
    lore:[{x:836,y:160,text:'축에 끼워 둔 물결의 인장은 종이 울던 밤 아래로 가라앉았어요. 종탑 아래, 울리는 뿌리를 따라가세요.',after:'물결의 인장이 놓여 있던 자리예요. 멈춘 물이 다시 당신을 따라 흘러요.',of:'tide'}],shortcut:[880,160,'atrium','tide'],
  },
};
/** (v3.6) The root ways under the garden: what the holes of the upper rooms lead to. They are ways, not gardens: no
 *  lantern, no shard, no memory and no echo, so the seven rooms, the fifteen lanterns and the twenty-one memories of the
 *  story stay what they are. Every one can be climbed out of with a plain jump. The stairs are the map bot's. */
const stairs=(x,step)=>[232,192,152,112,72].map((y,i)=>ledge(x+step*i,y,96));
export const PATHS = {
  cellar: {name:'묵은 뿌리 움',english:'THE OLD ROOT CELLAR',width:800,seed:131,theme:'cellar',path:true,map:[0,2],spawn:[772,254],
    platforms:[floor(0,216),floor(272,528),...stairs(448,40)],
    doors:[east('depths','잠긴 저수조'),down([216,272],'seedroot','깊은 씨앗굴',[330,272],{crack:0}),up([608,704],40,'archive','이슬 저장고',[392,272])],
    checkpoint:[312,272],gems:[],enemies:[{x:600,y:272,min:544,max:650}],
    lore:[{x:112,y:272,text:'일곱 방 밖의 뿌리 움이에요. 등불은 없지만, 동쪽 발판이 저장고의 빛으로 이어져요.'}],
    nightLore:{x:112,y:FLOOR,text:'위에서 켠 불빛이 흙틈으로 스며요. 긴 밤에도 뿌리 길은 빛을 기억해요.'}},
  culvert: {name:'숨은 지하 물길',english:'THE HIDDEN CONDUIT',width:1600,seed:149,theme:'culvert',path:true,map:[2,2],span:2,spawn:[1059,254],
    // (its hole lies past the aqueduct's own gate of thorns, so whoever falls here has the wind's step: the design bot)
    platforms:[floor(0,232),floor(296,288),floor(640,640),floor(1432,168),ledge(376,232,96),...stairs(640,40)],
    doors:[west('depths','잠긴 저수조',{shortcut:'tide'}),east('bellroot','메아리 뿌리굴'),down([584,640],'deepdrain','깊은 돌수로',[544,272],{crack:0}),up([800,896],40,'aqueduct','마른 수로',[1056,272])],
    checkpoint:[968,272],gems:[],enemies:[{x:390,y:272,min:360,max:436},{x:1190,y:272,min:1160,max:1216},{x:560,y:190,min:500,max:600,fly:true}],
    lore:[{x:1136,y:272,text:'등불 없이 이어진 물길이에요. 동쪽 가시밭은 바람의 걸음으로 건너고, 서쪽 끝 수문은 물결의 인장으로 열려요.'}],
    nightLore:{x:1136,y:FLOOR,text:'위의 불빛이 늘수록, 마른 물길의 깊은 곳도 훤해져요.'}},
  bellroot: {name:'메아리 뿌리굴',english:'THE ECHO ROOT HOLLOW',width:800,seed:163,theme:'bellroot',path:true,map:[4,2],spawn:[475,254],
    platforms:[floor(0,280),floor(336,464),...stairs(344,-40)],
    doors:[west('culvert','숨은 지하 물길'),down([280,336],'bellpit','청동 뿌리터',[424,272],{day:true}),up([184,280],40,'belfry','뿌리 종탑',[480,272])],
    checkpoint:[552,272],gems:[],enemies:[{x:174,y:272,min:136,max:216},{x:690,y:206,min:640,max:750,fly:true}],
    lore:[{x:728,y:272,text:'금 간 종의 울림만 뿌리 끝에 맴돌아요. 서쪽 발판이 종탑으로 이어져요.'}],
    nightLore:{x:728,y:FLOOR,text:'일곱 방의 불빛이 종탑 아래까지 닿아요. 침묵하던 뿌리굴도 서서히 밝아 와요.'}},
};
/** (v3.7, docs/decisions/0025) The deep: four rooms under the ways, of the first journey alone. The bell pit teaches the
 *  stomp, the stoneway asks for it, the chime bed holds the tide's seal, the seed hollow is a way one may choose. The
 *  names are the world bot's. `mass` is rock, `cracks` are the slabs a stomp breaks [x, y, w, h], `bell` where the
 *  cracked toll stands [x, y of the ground], which holds the seal until it is quieted. */
export const DEEP = {
  bellpit: {name:'청동 뿌리터',english:'THE BRONZE ROOTBED',width:800,seed:181,theme:'bellpit',map:[4,3],spawn:[395,254],
    // (the terrace is a double jump over the floor: whoever has no wings yet climbs back up the stairs)
    platforms:[floor(0,800),mass(0,0,24,216),mass(24,184,48,32),mass(120,184,128,32),mass(232,216,16,56),ledge(456,232,80),ledge(560,192,72),ledge(664,152,80),ledge(568,112,72),ledge(656,72,96)],cracks:[[72,184,48,32]],
    doors:[west('deepdrain','깊은 돌수로'),up([656,752],40,'bellroot','메아리 뿌리굴',[400,272])],
    checkpoint:[332,272],upgrade:{id:'stomp',needs:'double',asleep:['잠든 종 파편 살펴보기','NOT YET AWAKE','파편은 아직 잠들어 있어요','바로 위 뿌리 종탑에서 새벽의 날개를 얻은 뒤에 다시 오세요.'],x:184,y:184,name:'울림 내려찍기',label:'ABILITY DISCOVERED',text:'공중에서 {stomp} 내려찍기 · 금 간 바닥을 깨고, 단단한 등껍질을 뒤집습니다.'},gems:[],enemies:[],
    lore:[{x:752,y:272,text:'타렌은 종의 떨림을 굳은 흙과 뿌리 끝까지 내려 보내 잠든 싹을 깨우곤 했어요. 그 울림이 아직 이 아래 남아 있어요.'}]},
  deepdrain: {name:'깊은 돌수로',english:'THE DEEP STONEWAY',width:1600,seed:191,theme:'deepdrain',map:[2,3],span:2,spawn:[1555,254],
    // (its west end is shut by rock: over it, down through its roof, and out below)
    platforms:[floor(0,520),floor(640,416),floor(1120,480),mass(120,0,24,216),mass(144,184,48,32),mass(240,184,64,32),mass(288,216,16,56),ledge(1184,232,80),ledge(752,208,72),ledge(872,144,64),ledge(784,80,88)],cracks:[[192,184,48,32]],
    doors:[west('echoheart','깊은 울림터'),east('bellpit','청동 뿌리터'),up([784,872],40,'culvert','숨은 지하 물길',[964,272])],
    checkpoint:[1500,272],gems:[],enemies:[{x:1340,y:272,min:1220,max:1390,kind:'shell'},{x:720,y:272,min:720,max:720,kind:'pod'},{x:400,y:272,min:350,max:440,kind:'shell'},{x:284,y:184,min:284,max:284,kind:'pod'}],
    lore:[{x:1452,y:272,text:'돌등벌레의 앞은 바위 같고 배는 무르대요. 씨앗꼬투리가 뱉은 건, 칼로 치면 온 길로 돌아가고요.'}]},
  echoheart: {name:'깊은 울림터',english:'THE SUNKEN CHIMEBED',width:960,seed:197,theme:'echoheart',map:[1,3],spawn:[915,254],
    platforms:[floor(0,960),ledge(168,216,64),ledge(272,152,64),ledge(144,88,88)],
    // (v3.8) who falls in from the reservoir lands beside the bell's ground, not in it
    doors:[west('seedroot','깊은 씨앗굴'),east('deepdrain','깊은 돌수로'),up([144,232],40,'depths','잠긴 저수조',[360,272])],
    checkpoint:[888,272],seal:{id:'tide',x:504,y:272,name:'물결의 인장',text:'고요해진 뿌리 틈으로 물결이 돌아옵니다. 저수조의 동쪽 수문도 열렸어요.'},shortcut:[560,272,'atrium','tide'],
    // (v3.8, docs/decisions/0026) the cracked toll stands before the seal: bell.js has its ground and its rules
    bell:[620,272],gems:[],enemies:[],
    lore:[{x:930,y:272,text:'너무 세게 울린 종은 스스로 멎지 못해요. 뿌리에 엉긴 그 여운을, 누군가 위에서 끝까지 눌러 재워야 해요.'}]},
  seedroot: {name:'깊은 씨앗굴',english:'THE DEEP SEEDHOLLOW',width:800,seed:211,theme:'seedroot',map:[0,3],spawn:[755,254],
    platforms:[floor(0,800),mass(16,200,40,24),mass(104,200,32,24),mass(120,224,16,48),ledge(592,216,72),ledge(216,208,56),ledge(304,152,64),ledge(208,88,88)],cracks:[[56,200,48,24]],
    doors:[east('echoheart','깊은 울림터'),up([208,296],40,'cellar','묵은 뿌리 움',[448,272])],
    checkpoint:[496,272],upgrade:{id:'heart',x:76,y:272,name:'뿌리 심장',label:'A HEART OF THE ROOTS',text:'하트가 한 칸 늘었습니다. 가장 깊은 씨앗이 당신과 함께 뛰어요.'},gems:[],
    enemies:[{x:632,y:216,min:632,max:632,kind:'pod'},{x:640,y:272,min:570,max:660,kind:'shell'}],
    lore:[{x:552,y:272,text:'봄마다 가장 튼튼한 씨앗 하나는 심지 않고 여기 묻어 두었대요. 언젠가 정원을 처음부터 다시 시작할 수 있도록.'}]},
};
for(const r of Object.values(DEEP)){r.path=true;r.deep=true;r.lamps=[];r.gloom=0;}
/** (v4.0, docs/decisions/0028) The high rooms: the closed space between the greenhouse's own broken roof and the great
 *  outer pane, of the first journey alone. Not the sky: that is shut (the world bot). Under the garden is fighting, over
 *  it is flying. The names are the world bot's. `winds` are columns of rising air [x0, x1, top, bottom], where the feet
 *  are; `windchimes` the five of the trial and `columns` the wind that wakes under each (sky.js). */
export const HIGH={
  glassroof:{name:'유리 속지붕',english:'THE SHATTERED EAVES',width:960,seed:223,theme:'glassroof',map:[2,-1],spawn:[395,254],
    // (the leaf lies on the west side, whole in the picture of one who comes up; the wall in the east is 168 px, and nothing but the wind goes over it)
    platforms:[floor(0,440),floor(520,440),ledge(136,232,88),mass(776,104,24,168),ledge(704,104,72)],
    doors:[west('seedloft','별씨 다락'),east('mistspan','안개 구름다리'),down([440,520],'canopy','유리 온실',[400,272])],
    winds:[[624,672,80,272],[856,904,80,272]],
    checkpoint:[568,272],upgrade:{id:'glide',x:180,y:232,name:'잎새 활공',label:'ABILITY DISCOVERED',text:'이단 점프 뒤 {jump} 키를 누르고 있으면 천천히 내려와요. 오르는 바람기둥 안에서는 높이 떠올라요.'},gems:[],enemies:[],
    lore:[{x:300,y:272,text:'바깥을 가린 높은 유리 천장 아래예요. 세라는 잎을 펴고 오르는 바람을 타며 이곳을 오갔대요.'}]},
  mistspan:{name:'안개 구름다리',english:'THE HIGH MISTBRIDGE',width:1760,seed:227,theme:'mistspan',map:[3,-1],spawn:[27,254],
    // three gaps, one thing each (the design bot): the first is where the leaf is tried (a long chain of dash and wings also makes it: the map bot; left as a shortcut); over the second the bellowbloom's breath and a
    // step help, and are not needed; behind the third stands a wall of 120 px, and only the wind goes over it (steps on its far side)
    platforms:[floor(0,216),floor(536,344),floor(1240,136),mass(1592,152,24,120),floor(1592,168),ledge(976,192,72),ledge(1616,208,56)],
    doors:[west('glassroof','유리 속지붕'),east('windnest','바람 둥지')],
    winds:[[352,400,112,300],[1096,1144,120,300],[1468,1516,88,300]],
    checkpoint:[1308,272],gems:[],enemies:[{x:800,y:272,min:800,max:800,kind:'bellow'},{x:1020,y:92,min:980,max:1060,fly:true,kind:'dart'},{x:1540,y:84,min:1524,max:1556,fly:true,kind:'dart'}],
    lore:[{x:132,y:272,text:'유리깃새는 바닥에 박힌 틈이 약하대요. 풀무꽃의 바람은 잎을 펴 등으로 받으면 더 멀리 날아갈 수 있어요.'}]},
  windnest:{name:'바람 둥지',english:'THE HIGH WIND NEST',width:1120,seed:229,theme:'windnest',map:[4,-1],spawn:[27,254],
    platforms:[floor(0,984),floor(1048,72)],
    doors:[west('mistspan','안개 구름다리'),down([984,1048],'belfry','뿌리 종탑',[940,272],{shortcut:'leaf'})],
    // the way down is shut by a skylight until the seal is won: the nest is come to over the bridge, never from the belfry (the map bot)
    lid:[984,FLOOR,64,10,'leaf'],
    // the five in an arch round the seal, all of them in one picture (Gemini); each act crosses it. The
    // last is the tightest: up from the lowest to the highest, into a wind that does not reach the ground (the design bot)
    windchimes:[[384,160],[624,112],[472,112],[736,160],[560,72]],columns:[[360,408,182,272],[600,648,134,272],[448,496,134,272],[712,760,182,272],[536,584,94,248]],arena:[320,800],
    checkpoint:[232,272],seal:{id:'leaf',x:560,y:272,name:'잎의 인장',text:'바람이 잦아들고, 잎의 인장이 깨어납니다. 동쪽 종탑으로 내려가는 지붕창이 열렸어요.'},shortcut:[640,272,'atrium','leaf'],gems:[],enemies:[],
    lore:[{x:140,y:272,text:'다섯 풍경은 땅을 딛지 않고 이어 울려야 답해요. 하나를 치면 다음 바람기둥이 일어요.'}]},
  seedloft:{name:'별씨 다락',english:'THE STARSEED LOFT',width:800,seed:233,theme:'seedloft',map:[1,-1],spawn:[763,254],
    platforms:[floor(0,160),floor(576,224),ledge(40,144,96),ledge(352,200,64)],
    doors:[east('glassroof','유리 속지붕')],
    winds:[[440,484,136,300],[272,316,64,300]],
    checkpoint:[688,272],upgrade:{id:'seedheart',needs:'glide',asleep:['잠든 별씨 살펴보기','NOT YET AWAKE','별씨는 아직 잠들어 있어요','잎새 활공을 익힌 뒤 별씨에 닿으세요. 잎은 동쪽 유리 속지붕에 있어요.'],x:88,y:144,name:'별씨의 온기',label:'A HEART STILL WARM',text:'하트가 한 칸 늘었습니다. 말려 둔 별씨 하나가 아직 따뜻해요.'},gems:[],
    enemies:[{x:380,y:84,min:350,max:410,fly:true,kind:'dart'},{x:608,y:272,min:608,max:608,kind:'bellow'}],
    lore:[{x:744,y:272,text:'서리 낀 천장빛을 머금은 별씨를 말려 두던 다락이에요. 하나는 아직 따뜻해서, 품으면 숨이 한 칸 늘어요.'}]},
};
for(const r of Object.values(HIGH)){r.path=true;r.high=true;r.lamps=[];r.gloom=0;}
// a way down that is cracked is shut by a slab of the floor itself, until it is broken (the first journey's alone)
for(const r of [ROOMS.depths,PATHS.cellar,PATHS.culvert]){const d=r.doors.find(d=>d.crack===0);d.day=true;r.cracks=[[d.at[0],FLOOR,d.at[1]-d.at[0],16]];}
/** Every place of the home garden: its seven rooms, the ways under them, the deep under those and the high rooms over them. */
export const GARDEN = {...ROOMS,...PATHS,...DEEP,...HIGH};
const settle=r=>{for(const d of r.doors)if(d.side==='right'){d.x=r.width;d.land??=[r.width-32,FLOOR];}};
for(const r of Object.values(GARDEN))settle(r);
for(const r of Object.values(PATHS)){r.lamps=[];r.gloom=1;}
/** The holes of a room's floor: {x, w, way}. `way` is the way down it is, or null: then it is full of thorns. */
export function pitsOf(room){
  const g=room.platforms.filter(p=>p.kind==='ground').sort((a,b)=>a.x-b.x),out=[];
  for(let i=1;i<g.length;i++){const x=g[i-1].x+g[i-1].w,w=g[i].x-x;if(w>0)out.push({x,w,way:room.doors.find(d=>d.side==='down'&&d.at[0]<x+w&&d.at[1]>x)||null});}
  return out;
}
/** Their tips stand this far over the floor's line (a wide window shows only 22 px under it), and the feet touch them
 *  this far below it: a step short of the far lip is still a step on it. */
export const THORN_TOP=-7,THORN_TOUCH=11;
/** The side of a room that leads nowhere is a fallen wall this wide. */
export const WALL=16;
// Hanging lanterns: bronze that art.js bakes and main.js lights. On the first journey they always burn; in the long
// night every one is out and is kindled with a light shard. The gloom moths are the night's own creature.
for(const r of Object.values(ROOMS)){
  r.lamps??=r.theme==='atrium'?[[270,204],[666,172],[850,216]]:r.theme==='belfry'?[[144,211],[716,214]]:[[144,211],[r.width-196,205]];
  r.gloom=r.theme==='aqueduct'||r.theme==='depths'?2:1;
}
export const LAMP_TOTAL=Object.values(ROOMS).reduce((n,r)=>n+r.lamps.length,0);
export const GEM_TOTAL=Object.values(ROOMS).reduce((n,r)=>n+r.gems.length,0);
// The night's words: one stone per room (v2.1; the lines are Gemini's). Each names one rule or one room.
const NIGHT_LORE={
  atrium:[588,'조각을 품으면 멀리 보이고, 나누면 등불이 깨어나요.'],
  garden:[716,'어둠 나방은 등불 곁을 두려워해, 빛의 둘레를 넘지 못해요.'],
  archive:[330,'놓친 빛은 사라지지 않아요. 처음 잠들었던 자리로 돌아갈 뿐.'],
  aqueduct:[278,'끊어진 물길 너머 종탑에도 두 불씨가 기다려요. 지름길은 열려 있어요.'],
  belfry:[430,'방의 등불이 모두 타오르면 어둠이 물러나고, 지친 숨도 돌아와요.'],
  canopy:[300,'유리 천장 아래 달빛이 얇아질 때, 위쪽 길은 늘 등대로 이어져요.'],
  depths:[200,'멈춘 수차 아래 가장 깊은 밤이 고여 있어요. 불을 밝히면 물이 흘러요.'],
};
for(const [id,[x,text]] of Object.entries(NIGHT_LORE))ROOMS[id].nightLore={x,y:FLOOR,text};
/** The garden as the long night has it: no deep, no slabs; the holes that led there are full of thorns, as they were. (Made
 *  here, when the rooms have their lanterns and the night's words.) */
export const NIGHT_GARDEN = Object.fromEntries(Object.entries({...ROOMS,...PATHS}).map(([id,r])=>[id,r.doors.some(d=>d.day)?{...r,doors:r.doors.filter(d=>!d.day),cracks:undefined}:r]));
/** How many moths a dark room holds: in the harsh night every room holds two. (The far road keeps its own, apart.) */
export const gloomCount=(room,save)=>save.mode==='far'?0:room.path?1:save.harsh?Math.max(2,room.gloom):room.gloom;
// ---------------------------------------------------------------------------------------------------------------
// The far road (v3.0): the third journey. The three far lighthouses that answered first (the salt-wind court, the
// court of first snow, the mint hill) spent their last wick on that one answer and went dark. The keeper carries the
// home fire to each of them. Home is the quiet atrium itself (the design bot: no corridor that asks nothing), and
// its three ways out lead to the three gardens, in any order. The rooms are the map bot's.
//   breaks  [x0, x1): where a wall keeps the gusts off (salt)      stones  warm stones [x, y of the ground] (snow)
//   stems   the mint curtains that close the way until they are cut [x, y of the ground] (mint)
//   lighthouse  where the fire is carried to                        moths  how many cling to warmth here, in all
export const FAR={
  atrium:{...ROOMS.atrium,far:true,map:[1,1],gems:[],enemies:[],lore:[],
    doors:[west('salt','소금바람 뜰'),up([440,528],152,'snow','첫눈의 마당',[484,192]),east('mint','박하 언덕')],
    nightLore:{x:588,y:FLOOR,text:'모든 정원은 땅 밑 한 뿌리로 이어져, 한 등대가 깨면 나머지도 숨을 쉰다.'}},
  salt:{name:'소금바람 뜰',english:'THE SALT-WIND COURT',width:1760,seed:101,theme:'salt',far:true,map:[0,1],spawn:[48,254],
    // (the first five floors are the map bot's; the court was made half as long again after the first bot run, which
    // crossed it in 14 s without waiting for the wind once)
    platforms:[floor(0,200),floor(264,136),floor(504,96),floor(736,120),floor(960,160),floor(1200,136),floor(1472,88),floor(1624,136),ledge(176,248,48),ledge(424,248,48)],
    doors:[west('atrium','고요한 등대')],checkpoint:[72,272],lighthouse:[1720,272],lamps:[[320,214],[1040,214]],
    // (the first wall covers the door too: a keeper who stops to look on arriving is not blown against the room's edge)
    breaks:[[0,144],[280,368],[520,584],[752,832],[992,1088],[1216,1296],[1488,1544],[1640,1744]],gems:[],enemies:[],lore:[],gloom:0},
  snow:{name:'첫눈의 마당',english:'THE COURT OF FIRST SNOW',width:960,seed:113,theme:'snow',far:true,map:[1,0],spawn:[48,254],
    platforms:[floor(0,304),floor(368,216),floor(664,296),ledge(104,216,88),ledge(160,160,88),ledge(264,112,112),ledge(456,88,88),ledge(640,96,176),ledge(904,200,56),ledge(848,144,88)],
    doors:[west('atrium','고요한 등대')],checkpoint:[64,272],lighthouse:[720,96],lamps:[[480,214],[892,86]],
    stones:[[208,272],[440,272],[536,272],[720,272],[896,272],[336,112]],gems:[],enemies:[],lore:[],gloom:0},
  mint:{name:'박하 언덕',english:'THE MINT HILL',width:1440,seed:127,theme:'mint',far:true,map:[2,1],spawn:[48,254],
    // (up the slope as the map bot drew it, then down its far side to the lighthouse: the hill was made half as long
    // again after the first bot run, which was over it in 17 s)
    platforms:[floor(0,216),floor(296,168),floor(560,136),floor(800,160),floor(1240,200),ledge(152,240,144),ledge(312,208,136),ledge(480,176,128),ledge(648,144,112),ledge(808,112,152),ledge(1000,144,120),ledge(1160,176,120)],
    doors:[west('atrium','고요한 등대')],checkpoint:[64,272],lighthouse:[1400,272],lamps:[[380,150],[880,54]],
    stems:[[128,272],[256,240],[408,208],[568,176],[728,144],[864,112],[1064,144],[1224,176],[1330,272]],moths:8,gems:[],enemies:[],lore:[],gloom:0},
  // (v3.9, docs/decisions/0027) the way home: three roads through the roots, from left to right, walked once and in one
  // direction, with the dark behind (chase.js). `way`: which of the three. They have no way back (nothing on their left
  // side) and are reached from the third lighthouse only. `answers`: where a far light answers the keeper who passes.
  //   From one wall's shelter to the next is never more than 272 px; the lantern hangs in the middle one; a curtain stands in the lee of a wall.
  windway:{name:'해풍 뿌리 길',english:'THE GALE ROOTWAY',width:1280,seed:211,theme:'salt',far:true,way:1,map:[1,2],spawn:[27,254],
    platforms:[floor(0,208),floor(280,248),floor(600,192),floor(880,400),ledge(216,240,56),ledge(808,232,56)],
    doors:[east('frostway','눈바람 뿌리 길')],checkpoint:[56,272],lamps:[[688,214]],
    nightLore:{x:104,y:FLOOR,text:'불을 아끼면 어둠이 따라붙고, 등불에 나누면 밤이 잠시 멈춰 선다.'},
    breaks:[[0,120],[384,488],[632,744],[1016,1120],[1208,1280]],answers:[340,800,1180],gems:[],enemies:[],lore:[],gloom:0},
  frostway:{name:'눈바람 뿌리 길',english:'THE FROST-WIND ROOTWAY',width:1280,seed:223,theme:'snow',far:true,way:2,map:[2,2],spawn:[27,254],
    // (the long steps over the thorns, here and in the last of them, are the map bot's)
    platforms:[floor(0,216),floor(496,272),floor(976,304),ledge(248,240,240),ledge(800,232,144)],
    doors:[east('mistway','안개 끝 뿌리 길')],checkpoint:[56,272],lamps:[[656,214]],
    breaks:[[0,120],[344,440],[608,728],[832,912],[1040,1136],[1208,1280]],stones:[[176,272],[544,272],[872,232]],answers:[300,800,1160],gems:[],enemies:[],lore:[],gloom:0},
  mistway:{name:'안개 끝 뿌리 길',english:'THE LAST MIST ROOTWAY',width:1280,seed:227,theme:'mint',far:true,way:3,map:[3,2],spawn:[27,254],
    platforms:[floor(0,192),floor(592,232),floor(912,368),ledge(224,240,144),ledge(400,208,160)],
    doors:[east('atrium','고요한 등대')],checkpoint:[56,272],lamps:[[672,214]],
    breaks:[[0,120],[272,344],[432,536],[632,760],[1008,1120],[1208,1280]],stems:[[504,208],[736,272],[1088,272]],answers:[320,820,1170],gems:[],enemies:[],lore:[],gloom:0},
};
for(const r of Object.values(FAR))settle(r);
export const FAR_COURTS=['salt','snow','mint'],WAY_HOME=['windway','frostway','mistway'];
/** The rooms a journey is played in. */
export const roomsOf=mode=>mode==='far'?FAR:mode==='night'?NIGHT_GARDEN:GARDEN;
/** The fire that is carried (0..100) and what the far road does to it, per second unless said otherwise. The shape of
 *  the rules is the design bot's; the numbers lie between its and the balance bot's and were set by the play bot. */
export const EMBER={full:100,relight:60,lampCost:20,lampGain:15,restGain:60,hit:25,mothHit:20,
  // salt: 2 s still, 1 s of warning, 2 s of wind (the balance bot's 2 on / 3 off). In the open the wind is as fast as
  // the keeper runs and takes four fifths of the fire in one gust: the walls are not a comfort, they are the way.
  gustCycle:5,gustLead:1,gustBlow:2,gustPush:150,gustDrain:40,
  snowDrain:16,stoneGain:30,stoneMax:50,stoneCold:12,                                            // snow: open ground cools it; a warm stone gives 50 and is cold for 12 s
  // mint: the mist by an uncut curtain, and the moths that cling: two of them empty the fire in under four seconds,
  // so they are answered with the blade or not at all
  mistDrain:6,mistReach:56,clingReach:28,clingDrain:13,bushCuts:2,mothWake:140,mothAwake:2};
/** (v3.4, docs/decisions/0008) where the window under the rose was opened again, the far gardens are darker and the
 *  fire cools faster: the cold of the sky above seeps down the root road, and nine lights withdrew. The balance bot's. */
export const EMBER_OPEN={...EMBER,gustDrain:48,snowDrain:17,mothHit:25};   // (snow 20 left the stone-to-stone way no fire to spare, 18 left 4: the far bot; 17, the balance bot, v3.4)
export const FAR_DARK={answer:.92,open:.95};
export const emberFor=choice=>choice==='open'?EMBER_OPEN:EMBER;
/** (v3.4, docs/decisions/0010) the duel under the rose window, one row per night (the balance bot's numbers, the moves
 *  the design bot's). Distances px, speeds px/s, times s.
 *  orbit: the radius he circles at; reach: M1 folds within this many px across (and 18 up or down) of the keeper;
 *  fold: the first fold of every move; charge / m1: M1's speed and time; high / m2Reach: M2 folds 40 px over the
 *  keeper's head, 36 px across; m2: its first charge, second fold, second charge; m3Reach: M3 folds this near the
 *  beacon; m3: its charge at most; beacon: the beacon's fire steps when full; rest: circling between two moves. */
export const DUEL_RULES={
  gentle:{orbit:64,reach:64,whiff:.40,heavier:0,fold:.85,charge:120,m1:.60,high:40,m2Reach:52,m2:[.60,.72,.65],m3Reach:96,m3:.65,beacon:3,rest:3.2},
  normal:{orbit:72,reach:64,whiff:.62,heavier:.35,fold:.65,charge:150,m1:.55,high:40,m2Reach:52,m2:[.48,.56,.55],m3Reach:88,m3:.62,beacon:3,rest:2.6},
  harsh: {orbit:80,reach:56,whiff:.68,heavier:.35,fold:.55,charge:180,m1:.50,high:40,m2Reach:36,m2:[.40,.46,.50],m3Reach:104,m3:.60,beacon:2,rest:2.1},
};
/** (v3.4.1, docs/decisions/0014) Strokes that miss one after another grow heavier by `heavier` each, up to `max` times the
 *  first; a parry, or waiting `calm` seconds once the blade is light again, starts over. His rests vary by `DUEL_SWAY`
 *  either way, so that a blade swung in an even beat does not fall into step with him. */
export const DUEL_HEAVY={max:2,calm:.6},DUEL_SWAY=.15;
/** Which moves a layer may choose from, and the one it opens with (D2). */
export const DUEL_LAYERS=[{moves:['m1'],opens:'m1'},{moves:['m1','m2'],opens:'m2'},{moves:['m1','m2','m3'],opens:'m3'}];
export const DUEL_HEARTS=5,DUEL_GRACE=1.5,DUEL_GENTLE_AFTER=3;           // hearts at each start; the gap after a layer's words; losses before the gentle night is offered
/** The meeting after seven lanterns (D4): M1 only, as the duel's first layer, he says his line circling for 4 s, and
 *  goes by himself after three charges. */
export const MEETING={after:7,talk:4,charges:3};
/** Where the keeper stands again when the fire has gone out: under the lantern lit last in this garden, or by its
 *  brazier. [x, y of the body's top-left] */
export function farSpawn(save,id){
  const r=FAR[id];let last=-1;
  for(const l of save.lamps)if(l.startsWith(id+':'))last=Number(l.slice(id.length+1));
  return last>=0?[r.lamps[last][0]-5,r.lamps[last][1]+40]:[r.checkpoint[0]-5,r.checkpoint[1]-18];
}
export const LAMP_SAFE=92;                                       // px round a burning lantern that the gloom cannot enter
/** What a stomp can break or still, by the id it is saved under: the slabs `room:0`, the sounding shards `room:c0`. */
export const BREAKABLE=new Set(Object.entries(GARDEN).flatMap(([id,r])=>[...(r.cracks||[]).map((_,i)=>`${id}:${i}`),...(r.bell?[`${id}:bell`]:[])]));
/** (v3.7) three shards rang there, each stilled by itself: who had stilled them all has the seal free; one or two of them
 *  count for nothing now, the bell is met from its start. */
const OLD_SHARDS=[0,1,2].map(i=>`echoheart:c${i}`),TOLL='echoheart:bell';
/** The slabs of a room that still hold: [x, y, w, h, id]. */
export const slabsOf=(id,save)=>(GARDEN[id]?.cracks||[]).map((c,i)=>[...c,`${id}:${i}`]).filter(c=>save.mode!=='night'&&save.mode!=='far'&&!(save.broken||[]).includes(c[4]));
/** The seal lies free: what stands before it is quiet, or the seal was won before anything stood there. */
export const sealFree=(room,id,save)=>room.windchimes?(save.seals||[]).includes(room.seal.id)||!!save.chimed:!room.bell||(save.seals||[]).includes(room.seal.id)||(save.broken||[]).includes(`${id}:bell`);
/** The skylight over a way down, while the seal that opens it is not won: [x, y, w, h, seal] or null. */
export const lidOf=(room,save)=>room.lid&&!isNight(save)&&!save.seals.includes(room.lid[4])?room.lid:null;
/** (v4.0, Codex) A page of v3.9 that is still about reads a record of v4.0, drops what it does not know, and writes it
 *  back. So what the sky gave is kept once more beside it, with enough of the record to know it again. */
const SKY_KEPT=['glide','seedheart'];
export const skyOf=save=>save.mode==='day'&&save.abilities.some(a=>SKY_KEPT.includes(a))?{sky:save.abilities.filter(a=>SKY_KEPT.includes(a)),chimed:!!save.chimed,seconds:save.seconds,has:[...save.abilities.filter(a=>!SKY_KEPT.includes(a)),...save.seals,...save.gems,...save.broken]}:null;
/** The record with the sky given back, if it is the same journey, further on; else the record as it was. */
export function withSky(raw,kept){
  if(!raw||typeof raw!=='object'||!kept||!Array.isArray(kept.sky)||!Array.isArray(kept.has))return raw;
  const all=[raw.abilities,raw.seals,raw.gems,raw.broken].flatMap(v=>Array.isArray(v)?v:[]);
  if(!(Number(raw.seconds)>=Number(kept.seconds))||!kept.has.every(v=>all.includes(v))||kept.sky.every(a=>all.includes(a)))return raw;
  return {...raw,abilities:[...(Array.isArray(raw.abilities)?raw.abilities:[]),...kept.sky.filter(a=>SKY_KEPT.includes(a)&&!all.includes(a))],chimed:raw.chimed===true||kept.chimed===true};
}
export const HEARTS=5;
export const heartsOf=save=>HEARTS+['heart','seedheart'].filter(h=>save.abilities?.includes(h)).length;
/** Everything the first journey can carry. */
export const ABILITIES=['dash','double','stomp','heart','glide','seedheart'];
export function geometry(room){return room.elevatedGate ? [...room.platforms,{...room.elevatedGate,kind:'ledge',oneWay:true}] : room.platforms;}
export function makeGrid(room){
  const cols = Math.ceil(room.width/8),rows = ROOM_HEIGHT/8;
  const grid = Array.from({length:rows},()=>Array(cols).fill('.'));
  for(const p of geometry(room)) for(let y=Math.ceil(p.y/8);y<Math.ceil((p.y+p.h)/8);y++) for(let x=Math.floor(p.x/8);x<Math.ceil((p.x+p.w)/8);x++) {
    if(y>=0&&y<rows&&x>=0&&x<cols) grid[y][x]=p.oneWay?'-':'#';
  }
  return grid.map(row=>row.join(''));
}
export const DEFAULT_SAVE = {room:'atrium',checkpoint:[390,254],abilities:[],seals:[],broken:[],chimed:false,gems:[],visited:['atrium'],ended:false,seconds:0,rev:0};
/** The two journeys keep separate saves. 'night' (the long night) has no abilities or seals to find: it has lanterns. */
export const JOURNEYS=['day','night','far'];
export const defaultSave=mode=>mode==='far'?{mode:'far',room:'atrium',checkpoint:[390,254],gems:[],lamps:[],lit:[],way:0,cut:[],freed:0,freedAt:[],outs:0,falls:0,visited:['atrium'],ended:false,seconds:0,rev:0}:mode==='night'?{room:'atrium',checkpoint:[390,254],gems:[],lamps:[],visited:['atrium'],ended:false,seconds:0,rev:0}:DEFAULT_SAVE;
// only the one spelling of an id counts ("atrium:0", never "atrium:00"): a second spelling would be a second shard
const realId=(v,key)=>{const m=typeof v==='string'&&/^([a-z]+):(0|[1-9]\d*)$/.exec(v);return !!m&&Object.hasOwn(ROOMS,m[1])&&Number(m[2])<ROOMS[m[1]][key].length;};
/** The far road's save: which far lighthouses burn, which of the gardens' lanterns, which curtains are cut, how many
 *  moths were let go, how often the fire went out. Nothing in it can be more than the gardens hold. */
function sanitizeFar(source){
  const unique=(v,valid)=>[...new Set(Array.isArray(v)?v.filter(valid):[])],count=(v,max)=>{const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(max,Math.floor(n)):0;};
  let room=Object.hasOwn(FAR,source.room)?source.room:'atrium';
  const id=key=>v=>{const m=typeof v==='string'&&/^([a-z]+):(0|[1-9]\d*)$/.exec(v);return !!m&&m[1]!=='atrium'&&Object.hasOwn(FAR,m[1])&&Array.isArray(FAR[m[1]][key])&&Number(m[2])<FAR[m[1]][key].length;};
  const visited=unique(['atrium',...(Array.isArray(source.visited)?source.visited:[])],v=>Object.hasOwn(FAR,v));
  // (Codex, v3.0) a lighthouse lit in a garden that was never entered does not count; a count of outs that is missing
  // or broken is not "never" once anything is lit; three lit lighthouses are the end, whatever the record says
  const lit=unique(source.lit,v=>FAR_COURTS.includes(v)&&visited.includes(v)),lamps=unique(source.lamps,id('lamps')),cut=unique(source.cut,id('stems'));
  const oc=source.outs,outs=typeof oc==='number'&&Number.isFinite(oc)&&oc>=0?Math.min(9999,Math.floor(oc)):lit.length?1:0;
  // (v3.9) `way`: 0 before the road home and in every record of before v3.9; 1 on it; 2 to 6 home, with 1 to 5 cells of
  // fire. It counts only with the three lit. A record of three lit lighthouses and no such field is one that ended there.
  const way=lit.length===FAR_COURTS.length?count(source.way,6):0;
  if(FAR[room].way&&way!==1)room='atrium';
  if(way===1&&room==='atrium'&&!visited.includes('mistway'))room=WAY_HOME[0];   // (home before the road was walked: it is walked)
  const checkpoint=FAR[room].spawn.slice();
  if(Array.isArray(source.checkpoint)&&source.checkpoint.length===2&&source.checkpoint.every(Number.isFinite)){
    const [x,y]=source.checkpoint,g=geometry(FAR[room]);
    const clear=!g.some(p=>!p.oneWay&&x<p.x+p.w&&x+10>p.x&&y<p.y+p.h&&y+18>p.y),held=g.some(p=>x<p.x+p.w&&x+10>p.x&&p.y>=y+18&&p.y<=y+20);
    if(x>=8&&x<FAR[room].width-18&&y>=0&&y<ROOM_HEIGHT-30&&clear&&held){checkpoint[0]=Math.round(x);checkpoint[1]=Math.round(y);}
  }
  // the hill's moths let go, by the curtain each sat by (v3.3); a record from before kept only how many: the lowest seats
  const S0=FAR.mint.stems.length-FAR.mint.moths,seat=v=>id('stems')(v)&&v.startsWith('mint:')&&Number(v.slice(5))>=S0;
  const freedAt=Array.isArray(source.freedAt)?unique(source.freedAt,seat):Array.from({length:count(source.freed,FAR.mint.moths)},(_,k)=>'mint:'+(S0+k));
  const gentle=source.gentle===true,eased=source.eased===true||gentle;
  return {mode:'far',gentle,eased,harsh:false,falls:count(source.falls,9999),outs,freed:freedAt.length,freedAt,room,checkpoint,
    abilities:[],seals:[],gems:[],lamps,lit,cut,visited,way,fire:way===1?count(source.fire,100):0,
    answered:way===1?unique(source.answered,id('answers')):[],               // (the balance bot: each far light gives its fire once, whatever the page does)
    wayOuts:Object.fromEntries(WAY_HOME.map(w=>[w,way===1?count(source.wayOuts?.[w],3):0])),   // (Codex: how often the fire went out in each room of the road: it slows the dark there)
    ended:lit.length===FAR_COURTS.length&&way!==1,rev:Math.max(0,Math.floor(Number(source.rev)||0)),seconds:Math.max(0,Math.min(864000,Number(source.seconds)||0))};
}
export function sanitizeSave(raw,mode='day'){
  const source=raw&&typeof raw==='object'?raw:{};
  if(mode==='far')return sanitizeFar(source);
  const G=roomsOf(mode),room=Object.hasOwn(G,source.room)?source.room:'atrium';
  const unique=(v,valid)=>[...new Set(Array.isArray(v)?v.filter(valid):[])];
  const night=mode==='night';
  const abilities=night?[]:unique(source.abilities,v=>ABILITIES.includes(v));
  const seals=night?[]:unique(source.seals,v=>v==='leaf'||v==='tide');
  const gems=unique(source.gems,v=>realId(v,'gems'));
  // a lantern costs a shard: a save can never hold more burning lanterns than shards found
  const lamps=night?unique(source.lamps,v=>realId(v,'lamps')).slice(0,gems.length):[];
  if((abilities.includes('stomp')||abilities.includes('glide')||abilities.includes('seedheart'))&&!abilities.includes('double')) abilities.unshift('double');
  if(abilities.includes('seedheart')&&!abilities.includes('glide')) abilities.push('glide');
  if(abilities.includes('double')&&!abilities.includes('dash')) abilities.unshift('dash');
  // (v3.7) a slab or a shard is broken only by one who has the stomp
  const broken=night||!abilities.includes('stomp')?[]:unique(Array.isArray(source.broken)&&OLD_SHARDS.every(c=>source.broken.includes(c))?[...source.broken,TOLL]:source.broken,v=>BREAKABLE.has(v));
  const checkpoint=G[room].spawn.slice();
  if(Array.isArray(source.checkpoint)&&source.checkpoint.length===2&&source.checkpoint.every(Number.isFinite)){
    const [x,y]=source.checkpoint;
    const clear=!geometry(G[room]).some(p=>!p.oneWay&&x<p.x+p.w&&x+10>p.x&&y<p.y+p.h&&y+18>p.y);
    // a floor or a ledge directly under the feet: a point over a pit would kill the explorer on every return
    const held=geometry(G[room]).some(p=>x<p.x+p.w&&x+10>p.x&&p.y>=y+18&&p.y<=y+20);
    if(x>=8&&x<G[room].width-18&&y>=0&&y<ROOM_HEIGHT-30&&clear&&held) {checkpoint[0]=Math.round(x);checkpoint[1]=Math.round(y);}
  }
  // (v3.8) a save of v3.7 may rest where the bell now stands: it wakes beside that ground, on the side it was on, not in the fight (the QA bot)
  const bell=G[room].bell;if(!night&&bell&&Math.abs(checkpoint[0]+5-bell[0])<215&&!sealFree(G[room],room,{abilities,seals,broken})){checkpoint[0]=checkpoint[0]+5<bell[0]?355:883;checkpoint[1]=254;}
  const ended=source.ended===true&&(night?lamps.length===LAMP_TOTAL:seals.length===2);
  // the gentler night belongs to this night's record: on now, and whether it was ever on (its time is kept apart)
  const gentle=night&&source.gentle===true,eased=night&&(source.eased===true||gentle);
  // the harsh night (v2.11) is the other choice: never a night that was eased, and it counts the keeper's falls
  // (a harsh night whose count of falls is missing or not a number was not written by the game: it counts as fallen)
  const harsh=night&&source.harsh===true&&!eased,fr=source.falls,counted=typeof fr==='number'&&Number.isFinite(fr)&&fr>=0;
  const falls=!night?0:counted?Math.min(9999,Math.floor(fr)):harsh?1:0;
  // (v3.4) the night's side of the duel: whether he was met after seven lanterns, which of the duel's words were shown
  // (a mask: the opening and the three layers), how often it was lost, whether it was won (the answer may still be owed),
  // and the night's clock as it stood when the duel began (the record is that time: the duel is not raced)
  const count=(v,max)=>{const n=Number(v);return Number.isFinite(n)&&n>=0?Math.min(max,Math.floor(n)):0;};
  const all=lamps.length===LAMP_TOTAL,met=night&&source.met===true&&lamps.length>=MEETING.after;
  const duelSeen=night&&all?count(source.duelSeen,15):0,duelLost=night&&all?count(source.duelLost,9999):0;
  const duelWon=night&&all&&(source.duelWon===true||ended),stopped=night&&all?Math.min(count(source.stopped,864000),864000):0;
  // a night of v3.3 reopened for its duel is counted already (main.js readSave); the scrap of his cloak lies where it fell
  const tallied=night&&all&&source.tallied===true,sc=source.scrap;
  const scrap=met&&sc&&typeof sc==='object'&&typeof sc.room==='string'&&sc.room!=='atrium'&&Object.hasOwn(ROOMS,sc.room)&&Number.isFinite(sc.x)&&sc.x>=0&&sc.x<=ROOMS[sc.room].width?{room:sc.room,x:Math.round(sc.x),read:sc.read===true}:null;
  const duel=night?{met,duelSeen,duelLost,duelWon,stopped,tallied,scrap}:{};
  return {mode:night?'night':'day',gentle,eased,harsh,falls,...duel,room,checkpoint,abilities,seals,...(night?{}:{broken,chimed:source.chimed===true&&abilities.includes('glide')}),gems,lamps,visited:unique(['atrium',...(Array.isArray(source.visited)?source.visited:[])],v=>Object.hasOwn(G,v)),ended,rev:Math.max(0,Math.floor(Number(source.rev)||0)),seconds:Math.max(0,Math.min(864000,Number(source.seconds)||0))};
}
const isNight=save=>save.mode==='night'||save.mode==='far';                           // (the keeper of the far road, too, carries the wind and the wings)
/** The keeper of the long night already moves like the wind and the dawn; on the first journey both are found. */
export function can(save,ability){return isNight(save)?ability==='dash'||ability==='double':save.abilities.includes(ability);}
export function canEnter(door,save){return isNight(save)||((!door.requires||save.abilities.includes(door.requires))&&(!door.shortcut||save.seals.includes(door.shortcut)));}
/** The way back to the beacon from a seal's ledge: opened by that seal, always open in the long night. */
export function returnOpen(room,save){return !!room.shortcut&&(isNight(save)||save.seals.includes(room.shortcut[3]));}
/** Shards found and not yet spent on a lantern. */
export function shardsHeld(save){return save.mode==='far'?0:save.gems.length-(save.lamps?save.lamps.length:0);}   // (the far road has no shards: its lanterns cost fire)
/** Does a cut by the keeper (body top-left at bx, by; facing ±1) reach the lantern hanging at [x, y]? One rule for
 *  the game and for the test that proves every lantern can be reached. */
export function bladeReaches(lamp,bx,by,facing){const dx=lamp[0]-(bx+5),dy=lamp[1]-4-(by+9);return Math.abs(dx)<36&&Math.abs(dy)<30&&dx*facing>-10;}
export function litIn(save,id){let n=0;for(const l of save.lamps||[])if(l.startsWith(id+':'))n++;return n;}
/** [burning, of how many] that decide how light a place is at night: a room's own lanterns; for a way under the garden,
 *  all of them: each one that burns above lets a little more down to the roots. */
export function lightOf(save,id){return PATHS[id]?[(save.lamps||[]).length,LAMP_TOTAL]:[litIn(save,id),ROOMS[id].lamps.length];}
/** (v3.9) On the way home: the three lighthouses burn, the home fire is going out. */
export const homeward=save=>save.mode==='far'&&save.way===1;
export function awake(save,id){if(save.mode==='far')return FAR[id].way||homeward(save)&&id==='atrium'?false:!FAR[id].lighthouse||save.lit.includes(id);const [n,of]=lightOf(save,id);return n===of;}
export function objective(save,named=false){
  if(save.mode==='far'){
    const left=FAR_COURTS.length-save.lit.length,here=FAR[save.room];
    if(save.ended)return (save.way?'고향과 세 등대가':'세 등대가')+' 다시 탑니다 · 깨어난 정원들을 거닐어 보세요';
    if(homeward(save))return here.way?'어둠보다 먼저 고향으로 · 돌풍은 벽 뒤에서, 등불을 켜면 어둠이 잠시 멎어요':save.room==='atrium'?'고향 봉화에 불씨를 돌려주세요':'고향의 불이 꺼져 갑니다 · 등대에서 뿌리 길로 돌아가세요';
    if(!here.lighthouse)return `꺼진 먼 등대 ${left}곳 · 길을 골라 고향의 불씨를 나르세요`;
    if(save.lit.includes(save.room))return '등대가 탑니다 · 등대에서 고향으로 돌아갈 수 있어요';
    return '불씨를 지켜 등대까지 · 꺼진 등불은 칼날로 켜 둘 수 있어요 (불씨 한 칸)';
  }
  if(isNight(save)){
    const lit=save.lamps.length,rooms=Object.keys(ROOMS).filter(id=>awake(save,id)).length;
    if(save.ended)return '긴 밤이 끝났습니다 · 새벽의 정원을 거닐어 보세요';
    if(lit===LAMP_TOTAL&&save.duelWon)return (named?'이안이':'그가')+' 답을 기다립니다 · 고요한 등대의 봉화 앞에서 답하세요';   // (v3.4: won, not yet answered)
    if(lit===LAMP_TOTAL)return '모든 등불이 탑니다 · 고요한 등대, 장미창 아래 봉화에서 그가 기다립니다';   // (the world bot: he was met; one place, not two)
    // a room whose own shards are gone and whose lanterns are not all lit wants light from elsewhere
    const here=GARDEN[save.room];
    if(!here.path&&!shardsHeld(save)&&litIn(save,save.room)<here.lamps.length&&here.gems.every((_,i)=>save.gems.includes(`${save.room}:${i}`)))return '이 방의 빛은 모자랍니다 · 다른 방에서 빛 조각을 가져오세요';
    if(!lit)return shardsHeld(save)?'뛰어올라 빛의 칼날로 꺼진 등불을 깨우세요':'어둠 속 빛 조각을 모아 꺼진 등불을 깨우세요';
    return `꺼진 등불 ${LAMP_TOTAL-lit}개 · 깨어난 방 ${rooms} / ${Object.keys(ROOMS).length}`;
  }
  if(save.ended)return '정원이 다시 깨어났습니다 · 남은 빛 조각을 찾아보세요';
  if(save.seals.length===2)return '두 인장이 모였습니다 · 고요한 등대를 복원하세요';
  if(!save.abilities.includes('dash'))return '서쪽 이슬 저장고에서 바람의 걸음을 찾으세요';
  if(!save.abilities.includes('double'))return '동쪽 수로를 건너 뿌리 종탑의 빛을 찾으세요';
  const leaf=save.seals.includes('leaf');
  const up=save.abilities.includes('glide')?'구름다리 너머 바람 둥지에서 잎의 인장을 찾으세요':'유리 온실의 깨진 지붕 위로 잎의 인장을 찾아 오르세요';
  if(save.seals.includes('tide'))return up;
  const deep=save.abilities.includes('stomp')?'청동 뿌리터 서쪽, 깊은 울림터에서 물결의 인장을 찾으세요':'종탑 아래 메아리 뿌리굴에서 울리는 소리를 따라 내려가세요';
  return leaf?deep:save.abilities.includes('glide')&&!save.abilities.includes('stomp')?up:deep.replace(/세요$/,save.abilities.includes('glide')?'세요 · 잎의 인장은 바람 둥지에':'세요 · 잎의 인장은 온실 위에');
}
