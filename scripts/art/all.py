# Every motion of the keeper out of the pose sheets, at the run's scale and in the run's own 28 inks. python all.py [view]
import sys,json;sys.path.insert(0,'shots/next/keep')
from bake import *
from PIL import ImageDraw
W,H,RX,RY=96,84,50,68
Z_=np.load(K+'run.npz');PAL=Z_['pal'].copy();EYE=28;OLD=Z_['ix']
GLOW=[k+1 for k,p in enumerate(PAL[:27]) if p[0]>225 and p[0]-p[2]>100]
def parts(n):                                      # a figure belongs to the cell its middle lies in, also where it reaches over the edge
    a=np.asarray(Image.open(K+n+'.png').convert('RGBA')).astype(float);a[...,3]=np.where(a[...,3]>128,255,0);q=a[::4,::4,3]>0;L,k=nd.label(q);h,w=q.shape;out=[np.zeros((376,496,4)) for _ in range(8)]
    big=np.kron(L,np.ones((4,4),int))[:a.shape[0],:a.shape[1]]
    for j in range(1,k+1):
        y,x=np.where(L==j)
        if len(y)<12:continue
        c=min(3,int(x.mean()*4)//336)+4*min(1,int(y.mean()*4)//376);m=(big==j)&(a[...,3]>0);Y,X=np.where(m);yy,xx=Y-376*(c//4),X-336*(c%4)+80;ok=(yy>=0)&(yy<376)&(xx>=0)&(xx<496);out[c][yy[ok],xx[ok]]=a[Y[ok],X[ok]]
    return out
lum=lambda im:im@[.3,.59,.11]
def dress(c,head,far):                             # the materials brought to the run's own tones
    im=c[...,:3];l=lum(im);al=c[...,3]>0;o=c.copy();y,x=np.mgrid[:c.shape[0],:c.shape[1]]
    iv=(l>112)&(im[...,0]>im[...,2]*1.05)&(im[...,0]<im[...,2]*1.6)&al;f=np.clip((l-196)/196*1.7+1.0,.45,1.12)*196/np.maximum(l,1);o[iv,:3]=np.clip(im[iv]*f[iv][:,None],0,238)
    gr=(im[...,1]>im[...,2]*1.12)&(im[...,1]>=im[...,0]*.97)&(l>40)&(l<175)&al;o[gr,:3]=l[gr][:,None]*np.array([.80,1.09,.86])
    te=(im[...,2]>im[...,0]*1.18)&(l>34)&~gr&al
    if te.any():o[te,:3]=np.clip(im[te]*(np.array([64,117,120])/np.median(im[te],0)),0,255)
    hx,hy=head;hd=(x>hx-105)&(x<hx+12)&(y<hy+100)
    dk=(l<66)&(im.max(-1)-im.min(-1)<34)&al&~hd&~te;o[dk,:3]=im[dk]*.9+[24,18,17]
    if far:m=Image.new('L',(c.shape[1],c.shape[0]),0);ImageDraw.Draw(m).polygon([(a+80,b) for a,b in far],fill=255);o[dk&(np.asarray(m)>0),:3]=[15,22,26]
    st=(im[...,0]>im[...,2]*1.6)&(l>38)&(l<200)&(im[...,0]>im[...,1]*1.25)&hd&al&(y>hy+72);o[st,:3]=np.clip(im[st]*(150/np.maximum(l[st],60))[:,None],0,245)
    rb=(im[...,0]>im[...,2]*2.6)&(im[...,0]>im[...,1]*1.55)&(im[...,0]>130)&(l<175)&al;o[rb,:3]=[214,112,16]
    return o,rb&~((x>hx-20)&(x<hx+12))
def fat(c,rb,n=2):
    o=c.copy();m=rb.copy()
    for _ in range(n):
        for s,a in((1,0),(-1,0),(1,1),(-1,1)):
            t=np.roll(m,s,a)&(o[...,3]==0);o[t]=[214,112,16,255]
        m|=(o[...,3]>0)&(np.abs(o[...,:3]-[214,112,16]).sum(-1)<1)
    return o
def biglamp(c,box,k):                              # the lantern grows about its ring
    x0,y0,x1,y1=box;x0+=80;x1+=80;p=c[y0:y1,x0:x1].copy();c=c.copy();c[y0:y1,x0:x1]=0;im=Image.fromarray(p.astype('uint8')).resize((int((x1-x0)*k),int((y1-y0)*k)),Image.BICUBIC);q=np.asarray(im).astype(float);cx=(x0+x1)//2;X=cx-q.shape[1]//2
    m=q[...,3]>128;q[...,3]=np.where(m,255,0);h=min(q.shape[0],c.shape[0]-y0);r=c[y0:y0+h,X:X+q.shape[1]];r[m[:h]]=q[:h][m[:h]];return c
def wave(c,ph,x0,amp,up=False):                    # cloth behind x0 (or above/below in a fall) waves, trunk and legs stay
    return ripple(c,ph,x0+80,amp) if not up else ripple(c.transpose(1,0,2)[::-1],ph,up,amp)[::-1].transpose(1,0,2)
def sway(c,ph,y0,y1,amp=11):
    o=c.copy();im=c[...,:3];l=lum(im);leg=(l<52)&(im.max(-1)-im.min(-1)<30)|(im[...,0]>im[...,2]*1.6)&(np.arange(c.shape[1])[None]>80+232);leg&=c[...,3]>0
    for q in range(y0,min(y1+1,c.shape[0])):
        s=int(round(np.clip((q-y0)/(y1-y0),0,1)**1.4*amp*np.sin(2*np.pi*ph-1.2*(q-y0)/(y1-y0))));row=np.roll(c[q],s,0);row[leg[q]]=c[q][leg[q]];o[q]=row
    return o
SH={n:parts(n) for n in('air1','cut1','dash1','rest1')}
A,C,D,R=.148,.148,.150,.137
# name: sheet, cell, scale, root x, y of the feet's line, hood (right edge, top), eyes, hand, far leg, more
S={
 'gather':('air1',0,A,178,315,(257,84),[(236,126)],None,[(60,240),(172,240),(150,330),(60,330)]),
 'rise':('air1',1,A,166,341,(245,11),[(225,50)],None,[(110,195),(172,190),(178,215),(150,350),(100,350)]),
 'rise2':('air1',2,A,180,325,(256,24),[(233,64)],None,[(90,310),(183,160),(206,190),(150,310)]),
 'apex':('air1',3,A,186,296,(261,11),[(236,51)],None,[(120,205),(158,180),(153,248),(125,248)]),
 'fall':('air1',4,A,190,322,(254,35),[(232,77)],None,[(130,310),(160,210),(192,190),(202,215),(172,262),(160,310)]),
 'drop':('air1',5,A,184,336,(245,31),[(222,74)],None,[(150,150),(185,150),(184,345),(150,345)]),
 'land':('air1',6,A,176,328,(248,113),[(225,157)],None,[(125,332),(160,268),(182,272),(172,332)]),
 'up':('air1',7,A,182,328,(262,88),[(238,132)],None,[(105,332),(145,232),(192,232),(160,332)]),
 'down0':('cut1',0,C,180,333,(207,25),[(190,64)],(116,46),[(95,338),(170,232),(208,232),(142,338)]),
 'down1':('cut1',1,C,190,333,(285,69),[(260,111)],(307,232),[(15,338),(15,300),(120,240),(145,250),(60,338)]),
 'rise0':('cut1',2,C,190,333,(268,83),[(244,125)],(261,246),None),
 'rise1':('cut1',3,C,160,333,(226,26),[(210,64)],(287,44),[(55,338),(150,240),(196,240),(105,338)]),
 'thrust0':('cut1',4,C,180,335,(206,16),[(188,58)],(118,146),[(85,340),(160,230),(192,250),(135,340)]),
 'thrust1':('cut1',5,C,172,335,(254,87),[(237,132)],(316,164),[(-10,340),(-10,300),(90,235),(150,240),(40,340)]),
 'air0':('cut1',6,C,172,300,(242,16),[(216,52)],(139,29),None),
 'air1':('cut1',7,C,192,322,(280,67),[(250,115)],(260,229),None),
 'dash0':('dash1',0,D,207,303,(297,64),[(279,102)],None,[(170,190),(252,185),(242,215),(205,278),(168,272)]),
 'dash1':('dash1',1,D,211,270,(311,59),[(290,101)],None,None),
 'skid':('dash1',2,D,196,304,(233,37),[(210,76)],None,[(70,310),(80,265),(150,250),(160,275),(110,310)]),
 'glide':('dash1',4,D,216,331,(236,30),[(217,65)],(257,24),None),
 'hurt':('dash1',5,D,168,276,(146,35),[(127,66)],None,None),
 'stomp':('dash1',6,D,186,342,(244,54),[(219,116)],(173,275),None),
 'slam':('dash1',7,D,200,318,(263,123),[(236,189)],(195,309),None),
 'idle':('rest1',0,R,196,355,(231,16),[(213,50)],None,[(178,225),(209,225),(210,360),(178,360)],((244,166,280,235),1.4)),
 'front':('rest1',1,R,177,355,(210,16),[(166,47),(188,47)],None,None,((200,196,231,257),1.4)),
 'look':('rest1',2,R,180,355,(182,16),[(169,43)],None,[(160,225),(186,225),(187,360),(160,360)],((201,214,237,284),1.4)),
 'kneel':('rest1',3,R*1.06,212,344,(243,84),[],None,None,((212,160,249,227),1.25)),
 'wing0':('rest1',4,A,185,342,(221,29),[(204,58)],None,None,((230,523-376,263,594-376),1.35)),
 'wing1':('rest1',5,A,175,342,(203,20),[(185,52)],None,None,((218,523-376,251,594-376),1.35)),
 'swim0':('rest1',6,A,180,318,(253,42),[(230,74)],None,[(150,190),(170,172),(235,180),(175,268),(150,268)],((246,496-376,286,576-376),1.15)),
 'swim1':('rest1',7,A,190,318,(266,42),[(242,73)],None,None,((260,496-376,300,576-376),1.15)),
}
def one(n,fx=None):
    s=S[n];sh,i,sc,rx,ry,hd,eyes,hand,far=s[:9];c=SH[sh][i];c,rb=dress(c,(hd[0]+80,hd[1]),far);c=fat(c,rb)
    if len(s)>9:c=biglamp(c,*s[9])
    if fx:c=fx(c)
    t,M=small(c,sc,rx+80-(RX+.5)/sc,ry-RY/sc,W,H,sharp=.6);q=snap(t,M,PAL[:27])
    at=lambda p:(int(np.floor((p[0]-rx)*sc+RX+.5)),int(np.floor((p[1]-ry)*sc+RY)))
    g=np.isin(q,GLOW);y,x=np.where(g);ly,lx=lampof(c,sc,rx,ry)
    bad=g&~((np.abs(np.arange(W)[None]-lx)<6)&(np.abs(np.arange(H)[:,None]-ly)<8))
    if bad.any():P2=PAL[:27].copy();P2[[k-1 for k in GLOW]]=[999,999,999];q[bad]=snap(t,M,P2)[bad]
    for e in eyes:X,Y=at(e);q[Y,X]=EYE
    q[RY:]=np.where(q[RY:]>0,q[RY:],0);h=at(hand) if hand else None
    return dict(q=q,lamp=(lx-RX,ly-RY),hand=(h[0]-RX,h[1]-RY) if h else None,tip=tipof(q,at((hd[0],hd[1]))))
def tipof(q,h):                                    # the hood's highest px
    x0,x1=h[0]-12,h[0]+1;b=q[max(0,h[1]-3):h[1]+5,x0:x1]>0;y=np.where(b.any(1))[0][0];return int(round(np.where(b[y])[0].mean()))+x0-RX,int(y)+max(0,h[1]-3)-RY
def lampof(c,sc,rx,ry):
    im=c[...,:3];m=(im[...,0]>225)&(im[...,0]-im[...,2]>100)&(c[...,3]>0);y,x=np.where(m);y0,x0=np.median(y),np.median(x);k=(abs(y-y0)<45)&(abs(x-x0)<30);return int(round((y[k].mean()-ry)*sc+RY)),int(round((x[k].mean()-80-rx)*sc+RX))
def many(n,k,f):return [one(n,lambda c,i=i:f(c,i/k)) for i in range(k)]
MORE={'idle':(8,lambda c,p:sway(c,p,130,355)),'look':(4,lambda c,p:sway(c,p,130,355,8)),'kneel':(4,lambda c,p:sway(c,p,220,344,6)),'drop':(4,lambda c,p:wave(c,p,175,20)),'glide':(4,lambda c,p:wave(c,p,165,16)),'dash1':(3,lambda c,p:wave(c,p,235,16)),'swim0':(2,lambda c,p:wave(c,p,165,14) if p else c),'swim1':(2,lambda c,p:wave(c,p,165,14) if p else c)}
def job(a):n,i,k=a;return one(n,(lambda c:MORE[n][1](c,i/k)) if k>1 else None)
import os
from multiprocessing import Pool
if __name__=='__main__':
    J=[(n,i,MORE.get(n,(1,))[0]) for n in S for i in range(MORE.get(n,(1,))[0])]
    with Pool(6) as P_:out=P_.map(job,J,chunksize=2)
    F={}
    for (n,i,k),f in zip(J,out):F.setdefault(n,[]).append(f)
    F['swim']=F.pop('swim0')+F.pop('swim1')
    def old(q,i):                                      # the run as it was approved, on the larger frame
        g=np.zeros((H,W),int);g[RY-52:RY-52+56,RX-37:RX-37+66]=q;y,x=np.where(np.isin(g,GLOW)&(np.arange(H)[:,None]>34)&(np.arange(W)[None]>56));g2=np.isin(g,GLOW)&~((np.arange(H)[:,None]>34)&(np.arange(W)[None]>56));t=np.where(g.any(1))[0]
        e=np.where(g==EYE);g[g2]=[k+1 for k in range(27) if k+1 not in GLOW][int(np.argmin([((PAL[k]-PAL[GLOW[0]-1])**2).sum() for k in range(27) if k+1 not in GLOW]))]
        return dict(q=g,lamp=(int(round(x.mean()))-RX,int(round(y.mean()))-RY),hand=None,tip=tipof(g,(int(e[1][0])+3,int(e[0][0])-6)))
    F['run']=[old(OLD[i],i) for i in range(8)]
    # falling fast, the sheet has both legs in one straight pole: from the hem down they are those of the fall
    L=F['fall'][0]['q'];leg=lambda q:np.isin(q,[25,26,27]);Y_,X_=np.mgrid[:H,:W];X_=X_-RX;Y_=Y_-RY
    for f in F['drop']:q=f['q'];q[(Y_>=-17)&(X_<5)]=0;k=leg(L)&(Y_>=-17)&((Y_>-14)|(X_<7));q[k]=L[k]
    ORDER=['run','idle','front','look','kneel','gather','rise','rise2','apex','fall','drop','land','up','down0','down1','rise0','rise1','thrust0','thrust1','air0','air1','dash0','dash1','skid','glide','hurt','stomp','slam','wing0','wing1','swim']
    CH='.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefgh'
    js='// Generated from the concept art by shots/next/keep/all.py: do not edit by hand. A letter is a colour of KEEPER_INK.\n// at: where the drawing\'s corner lies from the feet; lamp, hand: the lantern\'s glass and the free fist, from the feet; tip: the top of the hood.\n'
    js+='export const KEEPER_W=%d,KEEPER_H=%d,KEEPER_ROOT=[%d,%d],KEEPER_EYE=28,KEEPER_SHUT=%d,KEEPER_GLOW=%s;\n'%(W,H,RX,RY,int(np.argmin(((PAL[:27]-[64,44,24])**2).sum(1)))+1,json.dumps(GLOW))
    js+='export const KEEPER_INK=[%s];\nexport const POSES={\n'%','.join('0x%02x%02x%02x'%tuple(int(v) for v in p) for p in PAL)
    for n in ORDER:
        js+=n+':['
        for f in F[n]:
            y,x=np.where(f['q']>0);y0,y1,x0,x1=y.min(),y.max(),x.min(),x.max();r=[''.join(CH[v] for v in row).rstrip('.') for row in f['q'][y0:y1+1,x0:x1+1]]
            js+='{at:[%d,%d],lamp:[%d,%d],%stip:[%d,%d],rows:%s},\n'%(x0-RX,y0-RY,*f['lamp'],'hand:[%d,%d],'%f['hand'] if f['hand'] else '',*f['tip'],json.dumps(r,separators=(',',':')))
        js+='],\n'
    js+='};\n';open('keeper-art.js','w',newline='\n').write(js);print(len(js),sum(len(v) for v in F.values()))
    # a look at all of them
    bg=np.array([58,78,82]);c=11;fr=[(n,f) for n in ORDER for f in F[n][:8 if n in('run',) else 1]];rows=-(-len(fr)//c);O=np.zeros((rows*H,c*W,3),'uint8')+bg.astype('uint8');O[RY::H]=(44,60,64)
    for i,(n,f) in enumerate(fr):
        P=O[i//c*H:i//c*H+H,i%c*W:i%c*W+W];q=f['q'];P[q>0]=PAL[q[q>0]-1]
        if f['hand'] and 'h' in sys.argv:P[RY+f['hand'][1],RX+f['hand'][0]]=(255,0,255)
    Image.fromarray(O).resize((c*W*2,rows*H*2),0).save('shots/x-all.png')
