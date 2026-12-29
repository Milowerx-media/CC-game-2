# Puts the clockwork lens from the reference picture into the infirmary drawings and takes the button off the cape. Paths are from the chat it was made in.
from PIL import Image
import numpy as np, cv2
U='/mnt/user-data/uploads/'
F=dict(mouth_closed='46ca2780',mouth_wide='dc76eeff',mouth_half='34de65d7',asleep='228eda0e',thumbs_up='a29be3a7',pointing='f9723c69')
r=cv2.imread(U+'c0c4f338-image.jpg')
cx,cy,rx,ry=994,355,69,90
S=4;W,H=60,65
M=np.float32([[W*S/rx,0,W*S-cx*W*S/rx],[0,H*S/ry,H*S-cy*H*S/ry]])
L=cv2.warpAffine(r,M,(2*W*S,2*H*S),flags=cv2.INTER_CUBIC);L=cv2.resize(L,(2*W,2*H),interpolation=cv2.INTER_AREA)
m=np.zeros((2*H*S,2*W*S),np.uint8);cv2.ellipse(m,(W*S,H*S),(int(57*S),int(62*S)),0,0,360,255,-1);m=cv2.GaussianBlur(cv2.resize(m,(2*W,2*H),interpolation=cv2.INTER_AREA),(0,0),1.1).astype(np.float32)[...,None]/255
yy,xx=np.mgrid[0:2*H,0:2*W];d=np.sqrt(((xx-W)/57)**2+((yy-H)/62)**2);sh=np.clip(1-np.clip((d-.72)/.28,0,1)**2*.55,0,1)[...,None]
L=np.clip(L*np.array([.92,.98,1.05])*sh,0,255)
P=[]
for k,f in F.items():
    i=cv2.imread(U+f+'-image.jpg');x0,y0=1048-W,490-H
    q=i[y0:y0+2*H,x0:x0+2*W].astype(np.float32);i[y0:y0+2*H,x0:x0+2*W]=(q*(1-m)+L*m).astype(np.uint8)
    bx,by,a,b=1104,696,62,46;Y,X=np.mgrid[by-b:by+b,bx-a:bx+a]
    l=i[by-b+4:by+b+4,bx-a-94:bx+a-94].astype(np.float32);rr=i[by-b-6:by+b-6,bx-a+94:bx+a+94].astype(np.float32);t=((X-bx+a)/(2*a))[...,None];t=t*t*(3-2*t)
    e=np.sqrt(((X-bx)/42)**2+((Y-by)/32)**2);w=np.clip((1.42-e)/.42,0,1)[...,None]
    q=i[by-b:by+b,bx-a:bx+a].astype(np.float32);i[by-b:by+b,bx-a:bx+a]=(q*(1-w)+(l*(1-t)+rr*t)*w).astype(np.uint8)
    cv2.imwrite(f'/home/claude/out/infirmary/Socrates_{k}.png',i);P.append(i[380:780,850:1400])
cv2.imwrite('/home/claude/l.png',np.vstack([np.hstack(P[:3]),np.hstack(P[3:])]))
