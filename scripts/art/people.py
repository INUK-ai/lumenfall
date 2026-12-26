# The echoes (c2), the people of the memories (folk1, folk2) and the portraits (c1) out of the concept sheets -> people-art.js
import sys,json,math;sys.path.insert(0,'shots/next/keep')
from bake import *
from PIL import ImageDraw
P='shots/next/people/'
MIST=np.array([[0x1b,0x36,0x38],[0x3b,0x66,0x64],[0x6e,0xa6,0x92],[0xa5,0xd7,0xbd],[0xe6,0xff,0xf0]],float)
def sheet(f,key=None):
    if key:
        a=np.asarray(Image.open(f).convert('RGB')).astype(float);bg=a[20,20];d=np.sqrt(((a-bg)**2).sum(2));return np.concatenate([a,np.where(d>30,255,0)[...,None]],-1)
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float);a[...,3]=np.where(a[...,3]>128,255,0);return a
def turn(c,poly,piv,deg,move=(0,0),clear=True):    # a part of the picture turned about a joint (counterclockwise up)
    H0,W0=c.shape[:2];m=Image.new('L',(W0,H0),0);ImageDraw.Draw(m).polygon(poly,fill=255);m=np.asarray(m)>0
    p=c.copy();p[~m]=0;o=c.copy()
    if clear:o[m]=0
    im=Image.fromarray(p.astype('uint8'),'RGBA').rotate(deg,resample=Image.BICUBIC,center=piv,translate=move);q=np.asarray(im).astype(float);k=q[...,3]>128;o[k]=q[k];o[k,3]=255;return o
def rect(a,b,c,d):return [(a,b),(c,b),(c,d),(a,d)]
def shrink(c,box,sc,root):                         # -> luminance at px, mask; root: source x of the middle
    x0,y0,x1,y1=box;W=2*int(math.ceil(max(x1-root,root-x0)*sc))+4;Hh=int(round((y1-y0)*sc))+2;ox=root-(W/2)/sc;t,M=small(c,sc,ox,y1-Hh/sc,W,Hh,thr=.45,sharp=1.3);return t@[.3,.59,.11],M
def tones(L,M,cut=(.16,.38,.68,.9)):
    v=np.sort(L[M]);q=[v[int(len(v)*k)] for k in cut];o=np.zeros(L.shape,int);o[M]=1;[o.__setitem__(M&(L>k),i+2) for i,k in enumerate(q)];
    n=np.stack([nd.uniform_filter((o==k).astype(float),3)*9 for k in range(6)],-1)   # a tone alone among others takes theirs, but for the palest
    al=np.take_along_axis(n,o[...,None],-1)[...,0]<1.5;b=n[...,1:].argmax(-1)+1;o[al&M&(o<5)]=b[al&M&(o<5)];return o
CH='.01369'
def rows(o):
    while not (o[-1]>0).any():o=o[:-1]
    return [''.join(CH[v] for v in r).rstrip('.') for r in o]
C2=None
E_={'sera':((0,215,200,488),100,rect(70,218,168,325),(105,325),9,lambda c:turn(c,rect(0,330,70,488),(75,340),-2)),
 'mir':((203,268,362,488),285,rect(248,270,336,345),(290,345),10,lambda c:turn(c,rect(312,372,340,408),(326,390),0,(-9,5),False)),
 'orin':((368,220,556,490),462,rect(436,222,520,330),(472,318),7,lambda c:turn(c,[(518+30*math.cos(k*.3),349+30*math.sin(k*.3)) for k in range(21)],(518,349),20,(0,0),False)),
 'taren':((576,225,720,490),650,rect(610,228,702,316),(655,316),12,lambda c:turn(c,rect(610,228,702,316),(655,316),-4)),
 'naru':((738,245,932,490),815,rect(758,248,852,318),(805,318),9,lambda c:turn(c,rect(852,266,932,340),(852,315),-14)),
 'seola':((915,214,1122,490),1010,rect(968,216,1056,302),(1010,302),6,lambda c:turn(c,rect(1078,248,1122,300),(1098,275),20,(0,-9))),
 'choa':((1112,280,1344,488),1228,rect(1140,282,1222,352),(1185,350),-9,lambda c:turn(c,rect(1284,412,1344,490),(1288,475),9))}
ES=.135
def echo(who):
    c=sheet(P+'c2.png',1);box,root,head,piv,up,act=E_[who];out=[]
    for near in(0,1):
        for a in(0,1):
            q=act(c) if a else c
            if near:q=turn(q,head,piv,up)
            m=np.zeros(q.shape[:2],bool);m[max(0,box[1]-20):box[3],max(0,box[0]):box[2]]=True;q=q.copy();q[~m]=0
            L,M=shrink(q,(box[0],box[1]-14,box[2],box[3]),ES,root);out.append((L,M))
    v=np.concatenate([L[M] for L,M in out]);return who,[tones(L,M) for L,M in out]
# standing: column, row in folk1, scale; raised: column, row, arm, joint
F1={'sera':(0,0,.2,(0,2),[(178,606),(172,565),(203,498),(236,488),(244,520),(218,580),(212,632)],(184,582)),'mir':(1,0,.196,(1,2),[(424,582),(452,500),(486,488),(494,520),(464,574),(444,596)],(432,580)),
 'orin':(2,0,.2,(4,1),[(1180,322),(1180,292),(1208,245),(1246,238),(1252,275),(1207,332)],(1186,312)),'taren':(3,0,.2,(2,2),[(666,584),(698,495),(732,486),(736,520),(702,584),(682,604)],(672,582)),
 'folk':(4,0,.192,(3,2),[(922,584),(948,498),(984,488),(988,520),(952,580),(936,604)],(930,578)),'elder':(0,1,.187,None),'hooded':(1,1,.195,None),'worker':(2,1,.194,(4,2),[(1180,592),(1180,562),(1208,492),(1248,484),(1252,520),(1204,588)],(1186,574)),'child':(3,1,.165,None),'far':(4,0,.132,None)}
F2={'mir':(0,.238),'orin':(1,.24),'worker':(2,.239),'child':(3,.17)}
def cell(a,i,j,cols,rws):
    H0,W0=a.shape[:2];w,h=W0/cols,H0/rws;q=np.zeros_like(a);x0,x1,y0,y1=int(i*w),int((i+1)*w),int(j*h),int((j+1)*h);q[y0:y1,x0:x1]=a[y0:y1,x0:x1];y,x=np.where(q[...,3]>0);return q,(x.min(),y.min(),x.max()+1,y.max()+1)
def person(who):
    a=sheet(K+'folk1.png');s=F1[who];i,j,sc,up=s[:4];q,b=cell(a,i,j,5,3);foot=lambda q,b:(lambda x:(x.min()+x.max())/2)(np.where((q[b[3]-14:b[3],:,3]>0).any(0))[0])
    rt=foot(q,b) if who not in('sera','taren','elder') else {'sera':168,'taren':908,'elder':165}[who];d={'stand':[]}
    if who=='elder':rt=165
    L,M=shrink(q,b,sc,rt);d['stand']=[tones(L,M)]
    if up:
        q,b=cell(a,up[0],up[1],5,3);q[b[1]:b[3]]=q[b[1]:b[3]];arm,jt=s[4],s[5];r2={'sera':158,'taren':655}.get(who) or foot(q,b);d['lift']=[]
        for deg in(-112,-78,-46,-20,0):
            z=turn(q,arm,jt,deg) if deg else q;L,M=shrink(z,b,sc,r2);d['lift'].append(tones(L,M))
        hx,hy=max(((x,y) for x,y in arm),key=lambda p:-p[1]);d['hand']=[int(round((hx-10-r2)*sc)),-int(round((b[3]-hy-12)*sc))]
    if who in F2:
        a=sheet(K+'folk2.png');r,sc=F2[who];d['walk']=[]
        ref=None
        for i in range(4):
            q,b=cell(a,i,r,4,4);l=np.where((q[b[1]:b[1]+70,:,3]>0).any(0))[0];hd=(l.min()+l.max())/2   # the head keeps its place over the ground
            L,M=shrink(q,b,sc,hd);d['walk'].append(tones(L,M))
    return who,d
def portrait(i,n=56):
    a=np.asarray(Image.open(P+'c1.png').convert('RGB')).astype(float);x0,y0=[(4,4),(346,4),(680,4),(1012,4),(4,378),(342,378),(676,378),(1006,378)][i];c=a[y0:y0+358,x0:x0+332].copy();c[:,{1:312}.get(i,332):]=a[2,340];bg=a[2,340];k=358/n;ox=13
    out=np.zeros((n,n,3))
    for j in range(n):
        for q in range(n):
            u0,u1=int(q*k-ox),int((q+1)*k-ox);p=c[int(j*k):int((j+1)*k),max(0,u0):max(1,u1)].reshape(-1,3)
            if not len(p) or u0>=332:out[j,q]=out[j,q-1] if q else bg;continue
            l=p@[.3,.59,.11];d=np.abs(l-np.median(l));out[j,q]=.25*p.mean(0)+.75*p[d<=np.quantile(d,.5)].mean(0)
    bl=np.stack([nd.uniform_filter(np.pad(out[...,q],1,'edge'),3)[1:-1,1:-1] for q in range(3)],-1);out=np.clip(out+.7*(out-bl),0,255);l=out@[.3,.59,.11];sat=(out.max(-1)-out.min(-1))
    mist=(out[...,1]>=out[...,0]*1.02)&(out[...,1]>=out[...,2]*.96)&~((out[...,1]>out[...,2]*1.7)&(l>60));ground=l<56
    own=~mist&~ground;return out,l,ground,own
RAMP=[[0x10,0x20,0x22],[0x1a,0x36,0x38],[0x2a,0x4c,0x4c],[0x3b,0x66,0x64],[0x54,0x87,0x7a],[0x6e,0xa6,0x92],[0x8a,0xc0,0xa8],[0xa5,0xd7,0xbd],[0xc8,0xec,0xd6],[0xe6,0xff,0xf0]]
LIVE=None
def paint(i):
    out,l,ground,own=portrait(i);n=len(l);R=np.array(RAMP,float);o=np.zeros((n,n),int);v=l[~ground&~own];lo,hi=np.quantile(v,.02),np.quantile(v,.985);k=np.clip((l-lo)/(hi-lo),0,1);o=np.where(ground,0,np.clip(1+np.round(k*8.4),1,9)).astype(int)
    cols=[]
    if own.sum()>4:
        px=out[own].astype('uint8');im=Image.fromarray(px[None]).quantize(5,method=Image.MEDIANCUT,kmeans=6,dither=0);cols=np.array(im.getpalette()[:15]).reshape(-1,3).tolist();o[own]=10+np.asarray(im)[0]
    return i,o,cols
def living(o,own):                                 # Ian once he is called by his name: skin, hair and a cloak of the colours he has in the room
    n=len(o);S=356/n;m=Image.new('L',(n,n),0);d=ImageDraw.Draw(m);f=lambda P:[((x-1006+13)/S,(y-378)/S) for x,y in P]
    d.polygon(f([(1160,470),(1190,432),(1270,440),(1300,500),(1296,560),(1262,560),(1180,600),(1165,540)]),fill=2)
    d.polygon(f([(1192,500),(1210,478),(1262,484),(1277,528),(1262,582),(1232,600),(1236,628),(1200,622),(1192,570)]),fill=1);m=np.asarray(m)
    skin=[0x4a3128,0x6f4c3c,0x94694f,0xbd9874,0xd8b48c,0xe6c39a,0xf2d9b6];hair=[0x1f1512,0x33211a,0x4a3024,0x684631,0x7d5639,0x8d6244,0xa67a55];cloak=[0x121c24,0x1f2d3a,0x2f435b,0x425b78,0x5f7d92,0x8ba3a8,0xc4cfc4]
    top=np.arange(n)[:,None]<13;o=np.where(top&(o>=10)|(np.arange(n)[:,None]<7),0,o)                # the feelers were the moth's: they went with its name
    P_=skin+hair+cloak+[int('%02x%02x%02x'%tuple(c),16) for c in own];q=np.zeros((n,n),int);k=np.clip(((o-1)/8*6).round(),0,6).astype(int)
    q=np.where(m==1,np.clip(k+1,0,6),np.where(m==2,7+np.clip(k,0,6),14+k))+1;q[o==0]=0;w=o>=10;q[w]=21+o[w]-10+1;return q,P_
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(6) as pool:
        r1=pool.map_async(echo,list(E_),chunksize=1);r2=pool.map_async(person,list(F1),chunksize=1);r3=pool.map_async(paint,range(8),chunksize=1);EC=dict(r1.get());FO=dict(r2.get());FA=[(o,c) for _,o,c in r3.get()]
    NAMES=['sera','mir','orin','taren','naru','seola','choa','ianveiled'];FL='.ABCDEFGHIabcde'
    js='// Generated from the concept art by shots/next/keep/people.py: do not edit by hand. Tones of the mist: 0 1 3 6 9 (people.js).\n// ECHOES: at work, at work (moved), looking up, looking up (moved). FOLK: standing, an arm going up, walking; the last row is on the ground.\nexport const ECHOES={\n'
    for w,f in EC.items():js+=w+':{w:%d,poses:%s},\n'%(f[0].shape[1],json.dumps([rows(o) for o in f],separators=(',',':')))
    js+='};\nexport const FOLK_ART={\n'
    for w,d in FO.items():
        js+=w+':{'+''.join('%s:[%s],'%(k,','.join('{x:%d,rows:%s}'%(-o.shape[1]//2,json.dumps(rows(o),separators=(',',':'))) for o in v)) for k,v in d.items() if k!='hand')+('hand:%s'%json.dumps(d['hand']) if 'hand' in d else '')+'},\n'
    js+='};\nexport const FACE_RAMP=[%s];\n// a portrait: its own colours (a to e), then its rows; A to I the mist, dark to light\nexport const PORTRAITS={\n'%','.join('0x%02x%02x%02x'%tuple(c) for c in RAMP)
    for w,(o,c) in zip(NAMES,FA):js+=w+':{own:[%s],rows:%s},\n'%(','.join('0x%02x%02x%02x'%tuple(q) for q in c),json.dumps([''.join(FL[v] for v in r).rstrip('.') for r in o],separators=(',',':')))
    q,P_=living(*FA[7]);LL='.abcdefghijklmnopqrstuvwxyz';js+='ian:{own:[%s],rows:%s},\n'%(','.join('0x%06x'%c for c in P_),json.dumps([''.join(LL[v] for v in r).rstrip('.') for r in q],separators=(',',':')))
    js+='};\n';open('people-art.js','w',newline='\n').write(js);print(len(js),{w:f[0].shape for w,f in EC.items()},{w:(d['stand'][0].shape,d.get('hand')) for w,d in FO.items()})
    # a look
    plate=np.asarray(Image.open('shots/w-q-plate.png').convert('RGB').resize((480,270),0)).astype(float)
    def put(T,o,x,foot,a=.66):
        h,w=o.shape;x=int(x-w//2);R=T[foot-h:foot,x:x+w];m=o>0;R[m]=np.clip(R[m]+MIST[o[m]-1]*a,0,255)
    T=np.concatenate([plate[150:250]]*5);x=30
    for r,k in((0,0),(1,3)):
        x=36
        for w in EC:put(T,EC[w][k],x,100*r+95);x+=64
    x=24
    for w in FO:put(T,FO[w]['stand'][0],x,295);x+=46
    x=20
    for w in('sera','orin'):
        for o in FO[w]['lift']:put(T,o,x,395);x+=46
    x=24
    for w in F2:
        for o in FO[w]['walk']:put(T,o,x,495) if x<460 else None;x+=29
    Image.fromarray(T.astype('uint8')).resize((1920,T.shape[0]*4),0).save('shots/x-people.png')
    T2=np.array([[16,32,34]]+[[c>>16,c>>8&255,c&255] for c in P_])[q]
    S=np.concatenate([np.array(RAMP+[[0,0,0]]*0)[np.minimum(o,9)]*(o<10)[...,None]+np.array(c+[[0,0,0]]*(5-len(c)))[np.maximum(0,o-10)]*(o>=10)[...,None] for o,c in FA]+[T2],1).astype('uint8');Image.fromarray(S).resize((S.shape[1]*4,S.shape[0]*4),0).save('shots/x-faces.png')
