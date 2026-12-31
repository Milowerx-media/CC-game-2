"""Keep the sharpener honest on background paintings.
usage: truecolor.py <game assets> <putback folder> <out folder> [regex]
Takes the fine detail from the sharpened picture and the broad light and colour from the original,
and goes back to the original wherever the sharpener painted something that was never there
(blue skies, extra windows, neon vines, smears) or where the original is plain smooth sky."""
import sys,os,re,glob,cv2,numpy as np
G,N,O=sys.argv[1:4];rx=sys.argv[4] if len(sys.argv)>4 else '.'
B=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
for p in sorted(glob.glob(N+'/**/*.png',recursive=True)):
    k=os.path.relpath(p,N)[:-4]
    if not re.search(rx,k): continue
    src=[G+'/'+k+e for e in ('.png','.jpg','.webp') if os.path.exists(G+'/'+k+e)]
    if not src: continue
    n=cv2.imread(p)[:,:,:3].astype(np.float32);h,w=n.shape[:2];u=h/1080
    o=cv2.resize(cv2.imread(src[0])[:,:,:3],(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    f=n+B(o,22*u)-B(n,22*u)
    # all the colour is the original's; brightness may not stray outside what the original had close by (no halos)
    y=cv2.cvtColor(np.clip(f,0,255).astype(np.uint8),cv2.COLOR_BGR2YCrCb).astype(np.float32); c=cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_BGR2YCrCb).astype(np.float32)
    e=np.ones((int(9*u)|1,)*2,np.uint8); y[...,0]=np.clip(y[...,0],cv2.erode(c[...,0],e)-14,cv2.dilate(c[...,0],e)+14); y[...,1:]=c[...,1:]
    f=cv2.cvtColor(np.clip(y,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR).astype(np.float32)
    # invented things: still different once fine detail is ignored
    d=np.abs(B(f,5*u)-B(o,5*u)).max(2); bad=B(sm(B(d,5*u),16,28),5*u)
    g=cv2.cvtColor(o.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
    flat=1-sm(np.sqrt(np.maximum(B(g*g,9*u)-B(g,9*u)**2,0)),2.0,5.0)
    bright=sm(B(g,9*u),95,130)
    m=np.maximum(np.clip(bad*1.3,0,1),B(flat*bright,4*u))[...,None]
    r=f*(1-m)+o*m
    q=O+'/'+k+'.png';os.makedirs(os.path.dirname(q),exist_ok=True);cv2.imwrite(q,np.clip(r,0,255).astype(np.uint8))
    print(k,'kept original on %.1f%%'%(100*m.mean()),flush=True)
