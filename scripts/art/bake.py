# Concept art -> px. Each sheet cell is shrunk at one scale, its head laid on the same part of the px grid, one palette for all.
import sys,json,numpy as np
from PIL import Image
import nd
K='shots/next/keep/'
def cloth(im):
    R,G,B=im[...,0],im[...,1],im[...,2];l=im@[.3,.59,.11]
    teal=(B>R*1.12)&(l>30);green=(G>B*1.12)&(G>=R*.97)&(l>40)&(l<175);rib=(R>B*2.1)&(R>120)&(l<190)
    return teal|green,rib
def cells(f,cols,rows):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float);H,W=a.shape[:2];w,h=W//cols,H//rows
    return [a[j*h:(j+1)*h,i*w:(i+1)*w] for j in range(rows) for i in range(cols)]
def headat(c):                                    # the hood: the ivory above everything; its right-hand top
    im,al=c[...,:3],c[...,3]>128;l=im@[.3,.59,.11];iv=(l>150)&al&(im[...,0]>im[...,2]*1.05)
    lab,n=nd.label(iv);ys=np.where(iv.any(1))[0];y0=ys[0];xs=np.where(iv[y0:y0+60].any(0))[0];return xs[-1],y0
def ripple(c,ph,x0,amp,L=190,rx=None):
    """What trails behind x0 waves: cloth and ribbon only, the legs and the trunk are laid back over it."""
    im=c.copy();cl,rb=cloth(im[...,:3]);al=im[...,3]>40;H,W=al.shape
    X=np.arange(W);out=np.zeros_like(im);yy=np.arange(H)
    for m,a,sp,lag in((cl&al,amp,1.0,0),(rb&al&(np.arange(H)[:,None]<140),amp*.7,1.6,1.1)):
        m=nd.binary_closing(m,iterations=2)&al
        lay=im*m[...,None]
        s=np.clip((x0-X)/L,0,1.2)**1.25*a;d=s*np.sin(2*np.pi*(ph-sp*np.clip((x0-X)/L,0,2)*.75)-lag)
        for x in range(W):
            if m[:,x].any():
                src=np.clip(np.round(yy-d[x]).astype(int),0,H-1);col=lay[src,x];k=col[:,3]>40;out[k,x]=col[k]
        im[m&(X[None,:]<x0)]=0
    k=im[...,3]>40;out[k]=im[k];return out
def small(c,sc,ox,oy,w,h,thr=.42,sharp=.5):
    """c shrunk by sc; source px (ox,oy) is the corner of the small frame w x h."""
    out=np.zeros((h,w,3));A=np.zeros((h,w));H,W=c.shape[:2]
    for j in range(h):
        y0,y1=int(round(oy+j/sc)),int(round(oy+(j+1)/sc))
        if y1<=0 or y0>=H:continue
        for i in range(w):
            x0,x1=int(round(ox+i/sc)),int(round(ox+(i+1)/sc))
            if x1<=0 or x0>=W:continue
            p=c[max(0,y0):y1,max(0,x0):x1].reshape(-1,4)
            if not len(p):continue
            q=p[:,3]/255;A[j,i]=q.sum()/((y1-y0)*(x1-x0))
            k=q>.5
            if k.any():
                v=p[k,:3];l=v@[.3,.59,.11];d=np.abs(l-np.median(l));out[j,i]=.3*v.mean(0)+.7*v[d<=np.quantile(d,.55)].mean(0)
    M=A>=thr;n=nd.uniform_filter(M.astype(float),3)*9
    bl=np.stack([nd.uniform_filter(out[...,q]*M,3)*9/np.maximum(n,1) for q in range(3)],-1)
    lab,k=nd.label(M,np.ones((3,3)))              # a lone px or two is no part of anybody
    for q in range(1,k+1):
        if (lab==q).sum()<4:M[lab==q]=False
    return np.clip(out+sharp*(out-bl),0,255),M
def palette(fr,k):
    px=np.concatenate([s[M] for s,M in fr]).astype('uint8');im=Image.fromarray(px[None]).quantize(k,method=Image.MEDIANCUT,kmeans=6,dither=0)
    return np.array(im.getpalette()[:3*k]).reshape(-1,3).astype(float)
def snap(s,M,pal):
    w=np.array([.3,.59,.11])**.5;d=(((s[:,:,None]-pal[None,None])*w)**2).sum(-1);ix=d.argmin(-1)+1;ix[~M]=0;return ix
