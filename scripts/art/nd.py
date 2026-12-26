import numpy as np
def _sh(m,v=0):
    p=np.pad(m,1,constant_values=v);H,W=m.shape
    return [p[1+a:1+a+H,1+b:1+b+W] for a in(-1,0,1) for b in(-1,0,1)]
def uniform_filter(a,n=3):return sum(_sh(a))/9
def binary_closing(m,iterations=1):
    for _ in range(iterations):m=np.logical_or.reduce(_sh(m))
    for _ in range(iterations):m=np.logical_and.reduce(_sh(m,1))
    return m
def label(m,s=None):
    H,W=m.shape;L=np.zeros((H,W),int);n=0
    for y,x in zip(*np.where(m)):
        if L[y,x]:continue
        n+=1;st=[(y,x)];L[y,x]=n
        while st:
            a,b=st.pop()
            for c in(-1,0,1):
                for d in(-1,0,1):
                    p,q=a+c,b+d
                    if 0<=p<H and 0<=q<W and m[p,q] and not L[p,q]:L[p,q]=n;st.append((p,q))
    return L,n
