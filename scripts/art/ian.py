# Ian once the cloak is gone, put together at full size out of the concept sheets (the neighbour in the coat, a kneeling and a sitting pair of legs) in the colours he has had since v4.3 -> ian-art.js
import sys,json;sys.path.insert(0,'shots/next/keep')
from bake import *
from PIL import ImageDraw
h=lambda *c:[[x>>16,x>>8&255,x&255] for x in c]
HAIR=h(0x33211a,0x553626,0x7d523a,0x8d6244);SKIN=h(0x66483a,0x9c775b,0xcfa984,0xe6c39a);SHIRT=h(0x52564c,0x767765,0x9c9b82);COAT=h(0x202f42,0x2f435b,0x425b78);TROU=h(0x38322a,0x52493c,0x6f6452);BOOT=h(0x3b271c,0x5c3b29);CLOAK=h(0x1a2e36,0x2d484f,0x456265);HEM=h(0x7c6639,0xb08a4c)
INK=[c for r in(HAIR,SKIN,SHIRT,COAT,TROU,BOOT,CLOAK,HEM) for c in r]+[[0x24,0x19,0x14]];EYE=len(INK)
def poly(shape,P,k=1):m=Image.new('L',(shape[1],shape[0]),0);ImageDraw.Draw(m).polygon([(a/k,b/k) for a,b in P],fill=255);return np.asarray(m)>0
def tint(c,l,m,ramp,lo=None,hi=None):              # a material's own tones by how light the drawing is there
    m=m&(c[...,3]>0)
    if not m.any():return
    a,b=np.quantile(l[m],[.06,.9]) if lo is None else(lo,hi);k=np.clip((l-a)/max(1,b-a)*len(ramp),0,len(ramp)-1).astype(int);c[m,:3]=np.array(ramp,float)[k][m]
def load(f,box):a=np.asarray(Image.open(f).convert('RGBA').crop(box)).astype(float).copy();a[...,3]=np.where(a[...,3]>128,255,0);return a
def rot(c,deg,piv):return np.asarray(Image.fromarray(c.astype('uint8'),'RGBA').rotate(deg,resample=Image.NEAREST,center=piv)).astype(float)
def lay(T,c,x,y,k=1.):
    if k!=1:c=np.asarray(Image.fromarray(c.astype('uint8'),'RGBA').resize((int(c.shape[1]*k),int(c.shape[0]*k)),Image.NEAREST)).astype(float)
    x,y=int(round(x)),int(round(y));H0,W0=c.shape[:2];y0,y1,x0,x1=max(0,y),min(T.shape[0],y+H0),max(0,x),min(T.shape[1],x+W0);q=c[y0-y:y1-y,x0-x:x1-x];m=q[...,3]>0;T[y0:y1,x0:x1][m]=q[m]
def man(head=0,cloak=True):
    c=load(K+'folk1.png',(1100,0,1240,250));l=c[...,:3]@[.3,.59,.11];S=l.shape;P=lambda p:poly(S,[(x+40,y) for x,y in p],4);yy=np.arange(S[0])[:,None]*4;xx=np.arange(S[1])[None]*4-40
    face=P([(258,96),(290,84),(330,165),(318,245),(255,240),(262,296),(200,268),(192,215),(160,205),(165,150),(212,158),(238,112)]);shirt=P([(232,282),(292,288),(332,505),(332,530),(282,530),(268,400)]);hand=P([(158,575),(222,565),(222,612),(185,640),(155,602)]);cuff=P([(100,560),(208,522),(222,568),(108,604)])
    legs=((xx>268)&(yy>528)&(yy<806)&(xx<318))|(yy>812);boots=yy>882;hair=(yy<240)&~face
    coat=~(face|shirt|hand|cuff|legs|boots|hair)
    for m,r in((coat,COAT),(hair,HAIR),(shirt,SHIRT),(cuff,SHIRT),(legs,TROU),(boots,BOOT),(face,SKIN),(hand,SKIN)):tint(c,l,m&(r is not TROU or ~boots),r)
    if cloak:
        k=P([(112,262),(170,226),(250,292),(262,330),(232,352),(205,400),(178,372),(150,440),(122,402),(96,492),(78,420)]);tint(c,l,k,CLOAK);e=k&~np.roll(k,-5,0)&(yy>340);c[e&(c[...,3]>0),:3]=HEM[0];e=k&~np.roll(k,-3,0)&(yy>340)&(xx<190);c[e&(c[...,3]>0),:3]=HEM[1]
    if head:
        m=(yy<248)|face;q=c.copy();q[~m]=0;c[m]=0;q=rot(q,head,(55+10,58));k=q[...,3]>0;c[k]=q[k]
    return c
def eyeat(c):return None
def kneel():
    c=load(K+'rest1.png',(1028,80,1278,350));im=c[...,:3];l=im@[.3,.59,.11];S=l.shape;y,x=np.mgrid[:S[0],:S[1]]
    c[(y<152)|(y<152+(196-x)*.42)]=0;gr=(im[...,1]>im[...,2]*1.12)&(im[...,1]>=im[...,0]*.97)&(l>40);dk=(l<60)&(x>170);te=~gr&~dk
    tint(c,l,te,CLOAK);tint(c,l,gr,COAT);tint(c,l,dk,TROU,14,60);tint(c,l,dk&(y>240),BOOT,14,60);iv=(im[...,0]>im[...,2]*1.1)&(l>120)&(x<165);c[iv]=0;return c
def seat():
    a=np.asarray(Image.open('shots/next/people/c2.png').convert('RGB').crop((1172,405,1344,492))).astype(float);bg=np.asarray(Image.open('shots/next/people/c2.png').convert('RGB'))[20,20].astype(float);c=np.concatenate([a,np.where(np.sqrt(((a-bg)**2).sum(2))>30,255,0)[...,None]],-1);l=a@[.3,.59,.11];y,x=np.mgrid[:l.shape[0],:l.shape[1]]
    up=(x+0<60-0*y)&(y<22);foot=x>116+0*y;tint(c,l,~foot,TROU);tint(c,l,foot,BOOT);return c
def scene(kind):
    T=np.zeros((330,360,4));gy=300
    if kind in('stand','look'):lay(T,man({'stand':-9,'look':9}[kind]),180-70,gy-240);return T
    m=man({'sit':-14,'kneel':-16,'shield':-20,'rise':-10}[kind]);m=np.pad(m,((40,40),(80,80),(0,0)));yy=np.arange(m.shape[0])-40
    if kind=='sit':
        lay(T,seat(),168,gy-64,.78);m[yy>206]=0;m=rot(m,-4,(140,230));lay(T,m,24,gy-252);return T
    lo=kneel();m[yy>{'rise':196,'kneel':172,'shield':166}[kind]]=0;k=.76
    if kind=='rise':lo=np.asarray(Image.fromarray(lo.astype('uint8'),'RGBA').resize((250,int(270*1.12)),Image.NEAREST)).astype(float);m=rot(m,-10,(144,210));lay(T,lo,70,gy-270*k*1.12*.985,k);lay(T,m,50,gy-276);return T
    lay(T,lo,70,gy-270*k*.985,k);deg={'kneel':-14,'shield':-34}[kind];m=rot(m,deg,(144,212));lay(T,m,{'kneel':48,'shield':40}[kind],gy-{'kneel':258,'shield':248}[kind])
    if kind=='shield':                                # his cloak drawn round to the front over what he holds
        l=np.zeros(T.shape[:2]);P=[(196,196),(214,166),(240,168),(262,184),(272,220),(264,262),(246,284),(232,268),(212,290),(192,262)];q=poly(T.shape,P);yy,xx=np.mgrid[:330,:360];l=200-(xx-196)*1.3-(yy-166)*.25+18*np.sin(xx*.16+yy*.05);T[q,3]=255;tint(T,l,q,CLOAK);e=q&~np.roll(q,-7,1)&(yy>200)&(yy<240);T[e,:3]=[1,2,3]
    return T
if __name__=='__main__':
    SC=.186;W,Hh=60,56;OUT={}
    pal=np.array(INK,float);js=''
    for n in('stand','look','rise','kneel','shield','sit'):
        T=scene(n);edge=(np.abs(T[...,:3]-[1,2,3]).sum(-1)<.5)&(T[...,3]>0);T[edge,:3]=[255,0,255]
        s,M=small(T,SC,180-30/SC,300-54/SC,W,Hh,thr=.45,sharp=.15);E=(s[...,0]>150)&(s[...,2]>150)&(s[...,1]<90)&M;q=snap(s,M,pal);q[E]=EYE+1;r=np.where((q>0).any(1))[0][0]+{'look':4,'shield':6}.get(n,5);cc=np.where((q[r]>=5)&(q[r]<=8))[0]
        if len(cc):q[r,cc.max()-(2 if n in('stand','rise','sit') else 1)]=EYE
        OUT[n]=q
    eyes={'stand':None}
    CH='.ABCDEFGHIJKLMNOPQRSTUVWXYZ';js='// Generated from the concept art by shots/next/keep/ian.py: do not edit by hand. A letter is a colour of IAN_INKS; Z the edge of the cloak a spark lights.\nexport const IAN_INKS=[%s];\nexport const IAN_POSES={\n'%','.join('0x%02x%02x%02x'%tuple(c) for c in INK)
    print(EYE)
    for n,q in OUT.items():
        y,x=np.where(q>0);y0,x0,y1,x1=y.min(),x.min(),y.max(),x.max();LET=lambda v:'Z' if v==EYE+1 else CH[v];js+='%s:{at:[%d,%d],rows:%s},\n'%(n,x0-30,y0-y1-1,json.dumps([''.join(LET(v) for v in r).rstrip('.') for r in q[y0:y1+1,x0:x1+1]],separators=(',',':')))
    js+='};\n';open('ian-art.js','w',newline='\n').write(js)
    S=np.concatenate([np.concatenate([np.array([[58,78,82]]),pal,[[176,138,76]]])[q] for q in OUT.values()],1).astype('uint8');Image.fromarray(S).resize((S.shape[1]*5,S.shape[0]*5),0).save('shots/x-ian2.png');print({n:(q>0).any(1).sum() for n,q in OUT.items()})
