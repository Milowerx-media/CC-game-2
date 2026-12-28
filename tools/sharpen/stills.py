#!/usr/bin/env python3
"""Animation sheets: whatever doesn't move in the original comes from ONE sharpened frame, so nothing flickers. stills.py <game> <folder with the rebuilt sheets>"""
import sys,numpy as np,cv2; from PIL import Image
G,N=sys.argv[1:3]; A=G+'/assets/sky/'
pr=lambda z:z[...,:3].astype(np.float32)*z[...,3:].astype(np.float32)/255
L=lambda f:np.asarray(Image.open(f).convert('RGBA')); P=lambda f:np.asarray(Image.open(f).convert('RGBa')).astype(np.float32)
def un(z): return Image.fromarray(np.clip(np.dstack([np.where(z[...,3:]>.5,z[...,:3]*255/np.maximum(z[...,3:],.5),0),z[...,3]]),0,255).round().astype(np.uint8),'RGBA')
def lock(o,o0,n,n0,t=9):
    """o, o0 = this frame and the reference in the original; n, n0 = the same, sharpened (premultiplied, 2x)"""
    d=np.maximum(np.abs(pr(o)-pr(o0)).max(2),np.abs(o[...,3].astype(np.float32)-o0[...,3])); m=cv2.morphologyEx((cv2.GaussianBlur(d,(0,0),1)>t).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    w=np.clip(cv2.GaussianBlur(cv2.resize(m.astype(np.float32),(n.shape[1],n.shape[0]),interpolation=cv2.INTER_LINEAR),(0,0),3),0,1)[...,None]; return n0*(1-w)+n*w,float(w.mean())
W,H=560,372; bo=L(A+'bikes.webp'); bn=P(N+'/sky/bikes.png').copy()
for i,who in enumerate(('cockatoo','petra','socrates','betto')):
    o=L(A+f'ride_{who}.webp'); n=P(N+f'/sky/ride_{who}.png').copy(); o0,n0=o[:,:W],n[:,:2*W].copy(); r=[]
    for j in range(1,6): n[:,2*j*W:2*(j+1)*W],w=lock(o[:,j*W:(j+1)*W],o0,n[:,2*j*W:2*(j+1)*W],n0); r.append(round(w,2))
    un(n).save(N+f'/sky/ride_{who}.png',compress_level=1); bn[:2*H,2*i*W:2*(i+1)*W],w=lock(bo[:H,i*W:(i+1)*W],o0,bn[:2*H,2*i*W:2*(i+1)*W],n0); print(who,r,round(w,2))
un(bn).save(N+'/sky/bikes.png',compress_level=1)
