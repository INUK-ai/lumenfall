import sys;sys.path.insert(0,'shots/next/keep')
from bake import *
from PIL import ImageDraw
SC=.139;W,H=66,56;GY=52;HX=48        # the ground's row, the column of the hood's right edge
A3=[(214,186),(252,192),(252,240),(200,264),(194,250),(222,222),(210,200)];A7=[(203,183),(247,198),(247,237),(190,299),(170,292),(180,262),(212,228),(200,205)]
A4=[(207,140),(268,158),(268,190),(190,262),(174,246),(186,212),(222,186),(200,166)]
LEG=[[(0,225),(199,225),(199,376),(0,376)],[(0,200),(196,200),(196,294),(0,294)],A3,A4,[(0,225),(199,225),(199,376),(0,376)],[(0,200),(196,200),(196,294),(0,294)],A7,A4]
def legs(c,i):
    im=c[...,:3];l=im@[.3,.59,.11];Hh,Ww=l.shape;y,x=np.mgrid[:Hh,:Ww]
    d=(l<62)&(c[...,3]>40)&(y>150)&(x<268)&(y>300-1.0*x*.0-150)&~((x>232)&(y<140))
    m=Image.new('L',(Ww,Hh),0);ImageDraw.Draw(m).polygon(LEG[i],fill=255);p=np.asarray(m)>0
    far=d&(p if i<4 else ~p);o=c.copy();o[d,:3]=o[d,:3]*.9+[24,18,17];o[far,:3]=[15,22,26];return o
def tones(c):
    im=c[...,:3];l=im@[.3,.59,.11];iv=(l>120)&(im[...,0]>im[...,2]*1.05)&(im[...,0]<im[...,2]*1.6)
    f=np.clip((l-196)/196*1.7+1.0,.45,1.12)*196/np.maximum(l,1);o=c.copy();o[iv,:3]=np.clip(im[iv]*f[iv][:,None],0,238)
    gr=(im[...,1]>im[...,2]*1.12)&(im[...,1]>=im[...,0]*.97)&(l>40)&(l<175);o[gr,:3]=l[gr][:,None]*np.array([.80,1.09,.86])
    if c.shape[1]<340:
        yy,xx=np.mgrid[:l.shape[0],:l.shape[1]];st=(im[...,0]>im[...,2]*1.6)&(l>38)&(l<200)&(yy<140)&(xx<236)&(c[...,3]>40);o[st,:3]=np.clip(im[st]*(150/np.maximum(l[st],60))[:,None],0,245)
    _,rb=cloth(im);y=np.arange(l.shape[0])[:,None];rb=rb&(y<140)&(np.arange(l.shape[1])[None]<205);o[rb,:3]=np.clip(im[rb]*[1.22,1.3,1.5],0,255);return o
def thick(c,x0):                       # the ribbon never thinner than a px
    _,rb=cloth(c[...,:3]);rb=rb&(c[...,3]>40)&(np.arange(c.shape[0])[:,None]<140)&(np.arange(c.shape[1])[None]<x0)
    o=c.copy()
    for k in(1,2):
        for s in(k,-k):
            t=np.roll(rb,s,0)&(o[...,3]<40);o[t]=np.roll(c,s,0)[t];o[t,3]=255
    return o
cs=cells(K+'run1.png',4,2);heads=[headat(c) for c in cs];G=336;fr=[]
for i,c in enumerate(cs):
    c=thick(tones(legs(c,i)),200);c=ripple(c,i/8,heads[i][0]-85,20);hx,hy=heads[i];up=round((G-hy)*SC)
    s,M=small(c,SC,hx-HX/SC,hy-(GY-up)/SC,W,H,sharp=.6);top=GY-up;s[top+6,HX-3]=[250,214,140];M[top+6,HX-3]=True;fr.append((s,M))

# standing: the side view of the concept itself, its head and lantern enlarged (conv3.py), at the same scale
import importlib;sys.path.insert(0,'shots/next/people');import conv3
im,a=conv3.im,conv3.a;c=np.concatenate([im,a[...,None]*255],-1);SI=44/650*.99
c=tones(c);ys=np.where((c[...,3]>128).any(1))[0];bot=ys[-1];l=c[...,:3]@[.3,.59,.11];iv=(l>150)&(c[...,3]>128);ytop=np.where(iv.any(1))[0][0];xr=np.where(iv[ytop:ytop+110].any(0))[0][-1]
dk=(l<62)&(c[...,3]>128)&(np.arange(l.shape[0])[:,None]>ytop+400);c[dk,:3]=c[dk,:3]*.9+[26,20,18]
tl=(c[...,2]>c[...,0]*1.25)&(l>25)&(c[...,3]>128);c[tl,:3]=np.clip(c[tl,:3]*(np.array([66,111,102])/c[tl,:3].mean(0)),0,255)
print('idle',c.shape,ytop,bot,xr);IUP=round((bot-ytop)*SI)
def sway(c,ph):                         # the hem and the ribbon breathe: sideways, more the lower
    o=np.zeros_like(c);H0,W0=l.shape;_,rb=cloth(c[...,:3]);y=np.arange(H0)
    for q in range(H0):
        s=np.clip((q-ytop-250)/400,0,1)**1.4*11*np.sin(2*np.pi*ph-1.2*(q-ytop)/650);sh=int(round(s));row=np.roll(c[q],sh,0);leg=dk[q]|((c[q,:,0]>c[q,:,2]*1.7)&(l[q]>60)&(np.arange(W0)>xr-20))
        row2=row.copy();keep=leg&(c[q,:,3]>128);row2[keep]=c[q][keep];o[q]=row2
    return o
idle=[]
for i in range(8):
    s,M=small(sway(c,i/8),SI,xr-HX/SI,bot+1-GY/SI,W,H,sharp=.6);idle.append((s,M))
EYE=[250,214,140];allf=fr+idle
pal=np.load(K+'run.npz')['pal'][:27];pal=np.concatenate([pal,[EYE]]);ix=[snap(s,M,pal[:27]) for s,M in allf]
rib=[k for k,p in enumerate(pal[:27]) if p[0]>195 and p[0]-p[2]>150 and p[0]-p[1]>60];print('ribbon',pal[rib]);pal[rib]=[214,112,16]
for i,(q,h) in enumerate(zip(ix,heads)):q[GY-round((G-h[1])*SC)+6,HX-3]=28
for q in ix[8:]:q[GY-IUP+6,HX-3]=28
np.savez(K+'run.npz',ix=np.array(ix),pal=pal)
plate=np.asarray(Image.open('shots/w-q-plate.png').convert('RGB').resize((480,270),0)).astype('uint8');out=[]
for i in ix:
    P=plate.copy()[178:254,20:100];R=P[67-GY:67-GY+H,4:4+W];R[i>0]=pal[i[i>0]-1].astype('uint8');out.append(P)
S=np.concatenate([np.concatenate(out[q:q+4],1) for q in(0,4,8)]);Image.fromarray(S).resize((S.shape[1]*5,S.shape[0]*5),0).save('shots/x-run2.png')

# into the game: one string a frame, two characters where a px is not empty would be long: a letter a colour, runs as they are
CH='.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefgh'
def lamp(q):
    g=[k+1 for k,p in enumerate(pal[:27]) if p[0]>225 and p[0]-p[2]>100];y,x=np.where(np.isin(q,g)&(np.arange(H)[:,None]>18)&(np.arange(W)[None]>44));return [int(round(x.mean())),int(round(y.mean()))]
top=[int(np.where((q>0)[:, HX-9:HX].any(1))[0][0]) for q in ix]
glow=[k+1 for k,p in enumerate(pal[:27]) if p[0]>225 and p[0]-p[2]>100]
def rows(q):
    r=[''.join(CH[v] for v in row) for row in q];return r
js='// Generated from the concept art by shots/next/keep/run.py: do not edit by hand. A letter is a colour of KEEPER_INK.\n'
js+='export const KEEPER_W=%d,KEEPER_H=%d,KEEPER_ROOT=[%d,%d],KEEPER_EYE=28,KEEPER_GLOW=%s;\n'%(W,H,37,GY,json.dumps(glow))
js+='export const KEEPER_INK=[%s];\n'%','.join('0x%02x%02x%02x'%tuple(int(v) for v in p) for p in pal)
for n,a,b in(('RUN',0,8),('IDLE',8,16)):
    js+='export const %s=[\n%s\n];\n'%(n,',\n'.join('{lamp:%s,top:%d,rows:%s}'%(json.dumps(lamp(ix[i])),top[i],json.dumps([r.rstrip('.') for r in rows(ix[i])],separators=(',',':'))) for i in range(a,b)))
print(len(js),glow,[lamp(q) for q in ix],top)
