#!/usr/bin/env python3
"""Puts the sharpened pictures (Draw Things, "Sharpen art") back into the game's art.
putback.py <sharpen folder> <game folder> <output folder> [name filter]
Per piece: line it up with the original, take the original's broad colours, cut the magenta away, paste at q times the size."""
import sys,os,json,re,math
import numpy as np, cv2
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
S,G,O=sys.argv[1:4]; FL=re.compile(sys.argv[4]) if len(sys.argv)>4 else None
A=G+'/assets/'; man=json.load(open(S+'/manifest.json')); BG=np.array([250,20,250],np.float32)
def load(f): return np.asarray(Image.open(A+f).convert('RGBA')).astype(np.float32)
def rs(a,w,h): 
    i=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC
    return cv2.resize(a,(w,h),interpolation=i)
def blurm(img,m,s):
    d=max(1,int(s/4)); h,w=m.shape; sm=lambda x:cv2.resize(x,(max(1,w//d),max(1,h//d)),interpolation=cv2.INTER_AREA)
    a=cv2.GaussianBlur(sm(img*m[...,None]),(0,0),s/d); b=cv2.GaussianBlur(sm(m),(0,0),s/d)
    return cv2.resize(a/np.maximum(b,1e-3)[...,None],(w,h),interpolation=cv2.INTER_LINEAR)
def align(ref,out,mask=None):
    """affine that moves out onto ref"""
    k=min(1,700/max(ref.shape[:2])); sz=(max(8,int(ref.shape[1]*k)),max(8,int(ref.shape[0]*k)))
    g=lambda x:cv2.GaussianBlur(cv2.cvtColor(cv2.resize(x,sz,interpolation=cv2.INTER_AREA)/255,cv2.COLOR_RGB2GRAY),(0,0),1.2)
    M=np.eye(2,3,dtype=np.float32)
    try: c,M=cv2.findTransformECC(g(ref),g(out),M,cv2.MOTION_AFFINE,(3,120,1e-6),None,3)
    except cv2.error: return np.eye(2,3,dtype=np.float32),0
    M[:,2]/=k
    drift=max(abs(M[0,2]+(M[0,0]-1)*ref.shape[1]/2+M[0,1]*ref.shape[0]/2),abs(M[1,2]+(M[1,1]-1)*ref.shape[0]/2+M[1,0]*ref.shape[1]/2))
    if drift>28 or abs(M[0,0]-1)>.05 or abs(M[1,1]-1)>.05: return np.eye(2,3,dtype=np.float32),-1
    return M,c
def cut(p,o,img):
    x,y,w,h=p['b']; k=p['k']; W,H=round(w*k),round(h*k); X,Y=p['at']; pad=20
    src=o[y:y+h,x:x+w]; al=np.clip(rs(src[...,3],W,H)/255,0,1); pre=rs(src[...,:3]*src[...,3:]/255,W,H); 
    ref=np.empty((H+2*pad,W+2*pad,3),np.float32); ref[:]=BG; ref[pad:-pad,pad:-pad]=pre+BG*(1-al[...,None]); a0=np.zeros(ref.shape[:2],np.float32); a0[pad:-pad,pad:-pad]=al
    big=cv2.copyMakeBorder(img,pad,pad,pad,pad,cv2.BORDER_REPLICATE)[Y:Y+H+2*pad,X:X+W+2*pad]
    bgc=np.median(big[(a0<.01)],0) if (a0<.01).sum()>500 else BG
    if big.shape!=ref.shape: big=cv2.copyMakeBorder(big,0,ref.shape[0]-big.shape[0],0,ref.shape[1]-big.shape[1],cv2.BORDER_REPLICATE)
    M,c=align(np.clip(ref,0,255),big); big=cv2.warpAffine(big,M,(big.shape[1],big.shape[0]),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); big=np.clip(big,0,255)
    # how magenta: 1 = pure background (dark shadows on it count too)
    mg=np.minimum(big[...,0],big[...,2])-big[...,1]; b0=min(bgc[0],bgc[2])-bgc[1]; lum=np.maximum(big[...,0],big[...,2]); shade=np.clip(mg/np.maximum(lum,40)/(b0/max(bgc[0],bgc[2])),0,1)
    diff=np.clip(np.abs(big-bgc).max(2)/110,0,1); hue=1-np.clip((shade-.55)/.4,0,1); key=np.minimum(np.maximum(hue,0),1)
    key=np.where(shade>.9,np.minimum(hue,diff),key)
    solid=cv2.erode((a0>.97).astype(np.uint8),np.ones((3,3),np.uint8),iterations=max(2,round(2.2*k)))
    near=cv2.dilate((a0>.35).astype(np.uint8),np.ones((3,3),np.uint8),iterations=max(1,round(1.2*k)))
    soft=(a0>.03)&(a0<.97); wide=cv2.erode(soft.astype(np.uint8),np.ones((3,3),np.uint8),iterations=max(2,round(2*k)))  # real glows and glass keep their own see-through
    wide=cv2.GaussianBlur(cv2.dilate(wide,np.ones((3,3),np.uint8),iterations=max(3,round(3*k))).astype(np.float32),(0,0),k)
    a=key*near; a=np.maximum(a,solid); a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.7); a=a*(1-wide)+a0*wide
    # take the magenta out of the edges: borrow the nearest clean colour
    clean=((shade<.12)|(solid>0))&(a>.9); clean=clean|((solid>0)); m=clean.astype(np.float32)
    fill=blurm(big,m,2.0*k); m2=cv2.GaussianBlur(m,(0,0),2.0*k); fill=np.where((m2>.02)[...,None],fill,blurm(big,m,10*k))
    e=np.clip(cv2.GaussianBlur((~clean).astype(np.float32),(0,0),.8)*1.3,0,1); e=np.maximum(e,(~clean)); col=big*(1-e[...,None])+fill*e[...,None]
    # broad colours from the original
    un=np.where(a0[...,None]>.02,(ref-BG*(1-a0[...,None]))/np.maximum(a0,.02)[...,None],0); mo=((a0>.9)&(a>.9)).astype(np.float32)
    if mo.sum()>200: s=max(10,.05*max(W,H)); d=blurm(np.clip(un,0,255),mo,s)-blurm(col,mo,s); col=col+np.clip(d,-45,45)
    o_mg=np.clip(np.minimum(un[...,0],un[...,2])-un[...,1],0,255)/np.maximum(np.maximum(un[...,0],un[...,2]),40)
    leak=cv2.dilate(((shade>.62)&(solid>0)&(o_mg<.35)).astype(np.uint8),np.ones((5,5),np.uint8)); leak=cv2.GaussianBlur(leak.astype(np.float32),(0,0),1.2)[...,None]; col=col*(1-leak)+np.clip(un,0,255)*leak  # it painted background where there is picture
    w1=np.clip(wide,0,1)[...,None]; col=col*(1-w1)+np.clip(un,0,255)*w1
    return np.clip(col[pad:-pad,pad:-pad],0,255),np.clip(a[pad:-pad,pad:-pad],0,1),c
def do(job):
    f,ps,q=job; o=load(f); H,W=o.shape[:2]; qw,qh=round(W*q),round(H*q); C=np.zeros((qh,qw,3),np.float32); AA=np.zeros((qh,qw),np.float32); cs=[]
    if 'tile' in ps[0][1]:
        TW,TH=ps[0][1]['size']; ref=np.clip(rs(o[...,:3],TW,TH),0,255); acc=np.zeros((TH,TW,3),np.float32); wt=np.zeros((TH,TW,1),np.float32)
        for n,p in ps:
            X,_,w,h=p['tile']; img=np.asarray(Image.open(f'{S}/out/{n}.png').convert('RGB')).astype(np.float32)[:h,:w]; r=ref[:,X:X+w]; M,c=align(r,img); cs.append(round(float(c),3))
            img=cv2.warpAffine(img,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); on=np.ones((h,w),np.float32); s=26; img=img+np.clip(blurm(r,on,s)-blurm(img,on,s),-100,100)
            g=np.ones(w,np.float32); m=70
            if X>0: g*=np.clip((np.arange(w)-10)/m,1e-4,1)
            if X+w<TW: g*=np.clip((w-10-np.arange(w))/m,1e-4,1)
            acc[:,X:X+w]+=img*g[None,:,None]; wt[:,X:X+w]+=g[None,:,None]
        im=Image.fromarray(np.clip(acc/wt,0,255).round().astype(np.uint8))
        if o[...,3].min()<250: im.putalpha(Image.fromarray(np.clip(rs(o[...,3],TW,TH),0,255).astype(np.uint8)))
    else:
        for n,p in ps:
            img=np.asarray(Image.open(f'{S}/out/{n}.png').convert('RGB')).astype(np.float32); col,a,c=cut(p,o,img); cs.append(round(float(c),3))
            x,y,w,h=p['b']; x0,y0=round(x*q),round(y*q); w1,h1=round((x+w)*q)-x0,round((y+h)*q)-y0
            pr=rs(np.dstack([col*a[...,None],a]),w1,h1); a1=np.clip(pr[...,3],0,1); T=C[y0:y0+h1,x0:x0+w1]; B=AA[y0:y0+h1,x0:x0+w1]
            T[:]=np.clip(pr[...,:3],0,255)+T*(1-a1[...,None]); B[:]=a1+B*(1-a1)
        rgb=np.where(AA[...,None]>1/255,C/np.maximum(AA,1/255)[...,None],0); im=Image.fromarray(np.dstack([np.clip(rgb,0,255),AA*255]).round().astype(np.uint8),'RGBA')
    t=f'{O}/{os.path.splitext(f)[0]}.png'; os.makedirs(os.path.dirname(t),exist_ok=True); im.save(t,compress_level=1); return f,im.size,min(cs),[c for c in cs if c<.9]
def qof(f): return 3 if f.startswith('poses/') else 1 if re.match(r'story/(boat|chopper|thugs)',f) else 2
if __name__=='__main__':
    by={}
    for n,v in man.items():
        for p in v['pieces']:
            if 'f' in p and n[0] in 'cdefghijklm': by.setdefault(p['f'],[]).append((n,p))
    jobs=[(f,ps,qof(f)) for f,ps in by.items() if n and all(os.path.exists(f'{S}/out/{n}.png') for n,_ in ps) and (not FL or FL.search(f))]
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(do,jobs): print(*r,flush=True)
