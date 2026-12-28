#!/usr/bin/env python3
"""Socrates on the bike: one goggle only (the art had two in the turnaround), with the same eye behind it as everywhere else. socbike.py <game> <folder with the rebuilt sheets> <heads folder>"""
import sys,numpy as np,cv2; from PIL import Image
G,N,HD=sys.argv[1:4]
P=lambda f:np.asarray(Image.open(f).convert('RGBa')).astype(np.float32)
def un(z): return Image.fromarray(np.clip(np.dstack([np.where(z[...,3:]>.5,z[...,:3]*255/np.maximum(z[...,3:],.5),0),z[...,3]]),0,255).round().astype(np.uint8),'RGBA')
bl=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
B=P(HD+'/base_socrates_06.png'); X,Y,RX,RY=180,275.5,57,61.5
def glass(z,x,y,rx,ry,flip=1):
    kx,ky=rx/RX,ry/RY; sm=cv2.GaussianBlur(B,(0,0),sigmaX=.45/kx,sigmaY=.45/ky); h,w=z.shape[:2]; src=cv2.warpAffine(sm,np.float32([[flip/kx,0,X-flip*x/kx],[0,1/ky,Y-y/ky]]),(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); yy,xx=np.mgrid[:h,:w]; m=bl(((xx-x)/rx)**2+((yy-y)/ry)**2<1,.8)[...,None]; z[:]=z*(1-m)+src*m
r=P(N+'/sky/ride_socrates.png').copy()
for i in range(6): glass(r[:,i*1120:(i+1)*1120],651,206,14.5,24)
un(r).save(N+'/sky/ride_socrates.png',compress_level=1)
b=P(N+'/sky/bikes.png').copy(); glass(b[:744,2240:3360],651,206,14.5,24); glass(b[:,2240:3360],402.5,955.3,11.2,24); un(b).save(N+'/sky/bikes.png',compress_level=1)
def parts(z):
    a=z[...,3]>128; h=cv2.cvtColor(np.asarray(un(z).convert('RGB')),cv2.COLOR_RGB2HSV); green=a&(h[...,0]>40)&(h[...,0]<90)&(h[...,1]>70); red=a&((h[...,0]<9)|(h[...,0]>168))&(h[...,1]>100); return a,green,red
def head(z,low=9999):
    a,g,red=parts(z); a[low:]=0; red[low:]=0; g=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); m=(a&(g==0)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(m); k=max(range(1,n),key=lambda i:(red&(l==i))[:z.shape[0]*6//10].sum()); return (l==k)
t=P(N+'/sky/turn_socrates.png').copy(); out=t.copy()
for i,(who,dx,dy,grow) in enumerate((('06',2,2,1.05),('10',0,4,1.06),('14',0,2,1.05))):
    c=t[:,i*660:(i+1)*660].copy(); top=c[:520].copy(); om=head(top); ys,xs=np.where(om); bot=ys.max(); row=slice(bot-85,bot-55); w0=[(np.where(om[y])[0].min(),np.where(om[y])[0].max()) for y in range(row.start,row.stop)]; ox=np.mean(w0); ow=np.mean([q-p for p,q in w0])
    s=P(f'{G}/assets/story/close_socrates_{who}.webp'); nm=head(s,415); yy,_=np.where(nm); nb=yy.max(); hh=nb-yy.min(); q=[(np.where(nm[y])[0].min(),np.where(nm[y])[0].max()) for y in range(nb-int(hh*.36),nb-int(hh*.24))]; nx=np.mean(q); nw=np.mean([v-u for u,v in q]); k=ow*grow/nw
    print(who,'old',round(ox),bot,round(ow),'new',round(nx),nb,round(nw),'k',round(k,3))
    gr=cv2.dilate(((s[...,1]>s[...,0]*1.04)&(s[...,1]>s[...,2]*1.12)&(s[...,1]>45)&(np.arange(s.shape[0])[:,None]>nb-190)).astype(np.uint8),np.ones((5,5),np.uint8)); nm=cv2.dilate(nm.astype(np.uint8),np.ones((3,3),np.uint8))*(gr==0); n_,l_,st_,_=cv2.connectedComponentsWithStats(nm.astype(np.uint8)); nm=l_==1+np.argmax(st_[1:,4])  # none of the old scarf
    s=s*bl(nm,1)[...,None]; s=cv2.GaussianBlur(s,(0,0),.4/k); M=np.float32([[1/k,0,nx-(ox+dx)/k],[0,1/k,nb-(bot+dy)/k]]); h=cv2.warpAffine(s,M,(660,800),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); h=np.clip(h,0,255)
    d=cv2.dilate(om.astype(np.uint8),np.ones((7,7),np.uint8)); keep=np.zeros(c.shape[:2],np.float32); keep[:520]=d; ramp=np.clip((np.arange(800)-(bot-62))/12,0,1)[:,None]; keep=bl(keep*(1-ramp),.8)[...,None]
    _,g,_=parts(c); g=cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); g[:bot-95]=0; sc=bl(g,.8)[...,None]; base=c*(1-keep*(1-sc)); scr=cv2.dilate(om.astype(np.uint8),np.ones((9,9),np.uint8)); z=h+base*(1-h[...,3:]/255); z=z*(1-sc)+c*sc; out[:,i*660:(i+1)*660]=z
un(out).save(N+'/sky/turn_socrates.png',compress_level=1)
