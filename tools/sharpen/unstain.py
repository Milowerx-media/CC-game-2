"""Characters and props: where the sharpener stained something (green hand, pink knee), take the colour back from the original. Keeps the new sharpness.
usage: unstain.py <game assets> <putback folder> <out folder> file [file...]"""
import sys,os,cv2,numpy as np
from PIL import Image
G,N,O=sys.argv[1:4]; B=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
for f in sys.argv[4:]:
    k=os.path.splitext(f)[0]; n=np.asarray(Image.open(f'{N}/{k}.png').convert('RGBA')); h,w=n.shape[:2]; oi=Image.open(f'{G}/{f}').convert('RGBA'); oa=np.asarray(oi.resize((w,h),Image.BICUBIC))
    L=lambda a:cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2LAB).astype(np.float32); a,b=L(n.copy()),L(oa.copy())
    inn=cv2.erode(((n[...,3]>240)&(oa[...,3]>240)).astype(np.uint8),np.ones((3,3),np.uint8),iterations=3).astype(np.float32); m=B(inn,3)+1e-3
    d=[B((a[...,i]-b[...,i])*inn,3)/m for i in (1,2)]; dist=np.hypot(*d); s=np.clip((dist-9)/9,0,1); s=B(cv2.dilate(s,np.ones((7,7),np.uint8)),2)*np.clip(m*1.5,0,1)
    for i in (1,2): a[...,i]=a[...,i]*(1-s)+b[...,i]*s
    r=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB); q=f'{O}/{k}.png'; os.makedirs(os.path.dirname(q),exist_ok=True); Image.fromarray(np.dstack([r,n[...,3]])).save(q,compress_level=1); print(f,'%.1f%%'%(100*(s*(n[...,3]>0)).sum()/max(1,(n[...,3]>0).sum())))
