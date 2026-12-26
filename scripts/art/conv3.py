import sys;sys.path.insert(0,'shots/next/people')
from conv import *
from conv2 import fillkey,loc
import colorsys
# side view of the pilgrim, made ready for a small size before it is shrunk: head and lantern larger, the skirt off the wall's own tone
im=load(kc,KB);a=fillkey(im,loc,11);H,W=a.shape
S=Image.fromarray(im.astype('uint8'));A=Image.fromarray((a*255).astype('uint8'))
def bigger(S,A,box,k,anchor):
    x0,y0,x1,y1=box;w,h=x1-x0,y1-y0;p=S.crop(box).resize((int(w*k),int(h*k)),Image.LANCZOS);q=A.crop(box).resize(p.size,Image.LANCZOS)
    ax,ay=anchor;X=int(ax-(ax-x0)*k);Y=int(ay-(ay-y0)*k)
    S.paste(p,(X,Y),q);A.paste(255,(X,Y),q)
T=Image.new('RGB',(W+60,H+60),tuple(int(v) for v in loc));B=Image.new('L',T.size,0);T.paste(S,(30,50));B.paste(A,(30,50))
bigger(T,B,(30+140,50,30+302,50+140),1.28,(30+225,50+138));bigger(T,B,(30+300,50+282,30+356,50+402),1.5,(30+328,50+284))
im=np.asarray(T).astype(float);a=np.asarray(B)/255.
R,G,Bl=im[...,0],im[...,1],im[...,2];l=im@[.3,.59,.11]
teal=(Bl>R*1.25)&(l>25)&(l<120);im[teal]=np.clip(im[teal]*[1.15,1.42,1.45]+[4,12,14],0,255)
green=(G>R)&(R>Bl*1.05)&~teal;im[green]=np.clip(im[green]*1.25,0,255)
dark=(l<=40)&(a>.5);im[dark]=im[dark]*1.0+[10,12,18]
def keep(h):
    s,M=shrink(im,a,h,thr=.42,k=26,sharp=.55);return s,M
if __name__=='__main__':
    out=[]
    for h in (36,44,50):
        P=plate.copy();s,M=keep(h)
        P[245-h:245,64:64+M.shape[1]][M]=s[M];out.append(Image.fromarray(P.astype('uint8')).crop((45,182,117,254)).resize((432,432),0));print(h,M.shape)
    s,M=shrink(load(kc,KB),fillkey(load(kc,KB),loc,11),44,thr=.42,k=22,sharp=.45);P=plate.copy();P[201:245,64:64+M.shape[1]][M]=s[M];out.insert(0,Image.fromarray(P.astype('uint8')).crop((45,182,117,254)).resize((432,432),0))
    now=Image.open('shots/w-t-garden.png').convert('RGB').resize((480,270),0).crop((205,182,277,254)).resize((432,432),0);out.insert(0,now)
    S=Image.new('RGB',(432*5+16,432))
    for i,o in enumerate(out):S.paste(o,(i*436,0))
    S.save('shots/x-keep.png')
