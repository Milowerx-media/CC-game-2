#!/usr/bin/env python3
"""One head per close-up: the eyes, brows, goggle and feathers always come from the close-up itself. Only the beak (talking) or the eyelids (blinking)
are taken from the sharpened mouth drawings, after lining them up. Writes assets/story/talk_*.webp.  onehead.py <sharpen folder> <game folder> <out folder>"""
import sys,os,json,re,numpy as np,cv2; from PIL import Image
S,G,O=sys.argv[1:4]; P=open(G+'/js/poses.js').read(); C=json.loads(re.search(r'CLOSE_UP = (\{.*?\})',P)[1]); man=json.load(open(S+'/manifest.json'))
FD=open(G+'/js/facedata.js').read(); FACES=json.loads(re.sub(r',\s*}\s*$','}',FD[FD.index('{'):FD.index('};')]+'}')); N=640; os.makedirs(O,exist_ok=True)
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)); dil=lambda m,r:cv2.dilate(m.astype(np.uint8),el(r))>0; ero=lambda m,r:cv2.erode(m.astype(np.uint8),el(r))>0
bl=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def bmean(img,m,s): return bl(img*m[...,None],s)/np.maximum(bl(m,s),1e-4)[...,None]
def beak(rgb,a,box,who,seed=None):
    h=cv2.cvtColor(np.clip(rgb,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV); m=(h[...,0]>4)&(h[...,0]<31)&(h[...,1]>(120 if who!='socrates' else 135))&(h[...,2]>(100 if who=='petra' else 75))&(a>.5)
    if who=='blackpaw': m[:]=False; 
    R=np.zeros((N,N),bool); x,y,w,hh=box; gx,gy=(.10,.10) if who=='socrates' else (.2,.5) if who=='betto' else (.12,.12) if who=='petra' else (.22,.2); R[max(0,int(y-hh*gy)):int(y+hh*(1.12+gy)),max(0,int(x-w*gx)):int(x+w*(1+gx))]=True; m&=R
    if who=='petra': # her hair is as yellow as her beak: keep to a funnel under the bill
        Y,X=np.mgrid[:N,:N]; q=np.clip((Y-(y+.25*hh))/hh,0,1.2); m&=abs(X-(x+w*.5))<w*(.62-.42*q)
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,el(2)); n,l,st,ce=cv2.connectedComponentsWithStats(m); 
    if n<2: return R
    k=1+np.argmax(st[1:,4]); keep=np.zeros((N,N),bool)
    for i in range(1,n):
        if (i==k or st[i,4]>.12*st[k,4]) and (seed is None or (seed&(l==i)).sum()>.15*st[i,4]): keep|=l==i
    keep=cv2.morphologyEx(keep.astype(np.uint8),cv2.MORPH_CLOSE,el(9 if who=='petra' else 16)); cs,_=cv2.findContours(keep,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); f=np.zeros((N,N),np.uint8); cv2.drawContours(f,cs,-1,1,-1); return f>0
def cutout(b):
    bg=np.array([250,20,250.]); c=np.concatenate([b[:30,:30].reshape(-1,3),b[:30,-30:].reshape(-1,3)]); mg=np.minimum(b[...,0],b[...,2])-b[...,1]; lum=np.maximum(b[...,0],b[...,2]); sh=np.clip(mg/np.maximum(lum,40)/.93,0,1); a=1-np.clip((sh-.6)/.35,0,1); return a.astype(np.float32),sh
# The goggle, as a circle in the 640 square (x, y, r): never touched by the beak or a blink. 06 has the lens the others borrow.
GOG={'socrates_10':(161,228,80),'socrates_06':(173,278,80),'socrates_14':(190,232,82),'socrates_18':(272,213,82)}
BLINK={'socrates_10','socrates_06','socrates_14','socrates_18','betto_09','betto_20','petra_01','petra_06','petra_18','petra_12','cockatoo_03','blackpaw_01','blackpaw_02'} # the others came out wrong: no blink
def disc(c,g=0): Y,X=np.mgrid[:N,:N]; return (X-c[0])**2+(Y-c[1])**2<(c[2]+g)**2
def warp(z,M): return cv2.warpAffine(z,M,(N,N),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
LENS={}
def lens(z,n):
    """z = premultiplied 640 square. Everybody gets the lens (and the eye behind it) of drawing 06."""
    x,y,rx,ry=IN[n]; X,Y,RX,RY=IN['socrates_06']; kx,ky=rx/RX,ry/RY; M=np.float32([[1/kx,0,X-x/kx],[0,1/ky,Y-y/ky]]); src=cv2.warpAffine(LENS['z'],M,(N,N),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
    yy,xx=np.mgrid[:N,:N]; m=np.clip(bl(((xx-x)/(rx-1))**2+((yy-y)/(ry-1))**2<1,1.3),0,1)[...,None]; return z*(1-m)+src*m
# the glass itself: middle x, y and half width, half height
IN={'socrates_10':(171,223.5,56,59),'socrates_06':(180,275.5,57,61.5),'socrates_14':(190,229,61,65),'socrates_18':(279.5,210,62.5,60)}
# The strap between goggle and eye is only in some drawings: feathers from just above go over it. And the button on his cape, the same.
BRIDGE={'socrates_18':([(346,176),(396,164),(400,180),(409,203),(396,193),(366,200),(355,209),(350,194)],33),'socrates_10':([(240,195),(297,195),(297,252),(240,262)],0)}
BUTTON={'socrates_14':(247,524,54,46,100,50),'socrates_18':(273,458,46,36,92,10)}
def poly(p,s=N): m=np.zeros((s,s),np.uint8); cv2.fillPoly(m,[np.int32(p)],1); return m
def cover(z,p,dy):
    m=cv2.dilate(poly(p,z.shape[0]) if z.shape[0]==z.shape[1] else p,np.ones((3,3),np.uint8)); w=bl(m,1.3)[...,None]; w=np.clip(w*1.3,0,1); return z*(1-w)+np.roll(z,dy,0)*w
def button(z,b):
    x,y,rx,ry,sx,sy=b; yy,xx=np.mgrid[:N,:N]; w=np.clip(bl(((xx-x)/rx)**2+((yy-y)/ry)**2<1,3)*1.25,0,1)[...,None]; return z*(1-w)+np.roll(z,(-sy,-sx),(0,1))*w
bl2=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def make(n):
    who=n.split('_')[0]; key=n.replace('_','').replace('blackpaw','blackpawp'); F=FACES[key]; mm=man.get(f'b_face_{n}_0'); 
    if not mm: return None
    bx=mm['pieces'][0]['box']; side=bx[2]-bx[0]; u=N/side; im=Image.open(f'{G}/assets/story/close_{n}.webp').convert('RGBA'); s=im.width/C[n][0]
    B=np.asarray(im.convert('RGBa').transform((N,N),Image.AFFINE,(side*s/N,0,bx[0]*s,0,side*s/N,bx[1]*s),Image.BICUBIC)).astype(np.float32); 
    if n in GOG:
        if n=='socrates_06': LENS['z']=B.copy()
        else: B=lens(B,n)
        if n=='socrates_18': B=cover(B,*BRIDGE[n])
        if n in BUTTON: B=button(B,BUTTON[n])
    ba=B[...,3]/255; bp=B[...,:3]; base=np.where(ba[...,None]>.02,bp/np.maximum(ba,.02)[...,None],128); basem=bp+np.array([250,20,250.])*(1-ba[...,None])
    rc=lambda r:[(r[0]-bx[0])*u,(r[1]-bx[1])*u,r[2]*u,r[3]*u]; mbox=rc(F['m']); b0=beak(base,ba,mbox,who)
    eye=np.zeros((N,N),np.float32)
    if 'e' in F: x,y,w,h=rc(F['e'])
    else: x,y,w,h=mbox[0]-mbox[2]*.2,mbox[1]-mbox[3]*.75,mbox[2]*1.2,mbox[3]*.8
    eye[max(0,int(y)):int(y+h),max(0,int(x)):int(x+w)]=1
    fr=[]; info=[]
    for v in (1,2,3):
        if v==3 and n not in BLINK: continue
        p=f'{S}/out/b_face_{n}_{v}.png'
        if not os.path.exists(p): continue
        r=cv2.resize(np.asarray(Image.open(p).convert('RGB')).astype(np.float32),(N,N),interpolation=cv2.INTER_AREA); M=np.eye(2,3,dtype=np.float32); a,_=cutout(r); bk=beak(r,a,mbox,who,dil(b0,14))
        use=(~dil(b0|bk,14)).astype(np.uint8)
        if v==3: use[eye>0]=0
        g=lambda z:bl(cv2.cvtColor(np.clip(z,0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32),1.5)
        # the eyes and brows count most
        wide=use.copy(); 
        try: cc,M=cv2.findTransformECC(g(basem),g(r),M,cv2.MOTION_AFFINE,(3,200,1e-6),wide,5)
        except cv2.error: cc=-1
        near=np.zeros((N,N),np.uint8); near[max(0,int(mbox[1]-mbox[3]*1.6)):int(mbox[1]+mbox[3]*2),max(0,int(mbox[0]-mbox[2]*.9)):int(mbox[0]+mbox[2]*1.9)]=1
        try: cc,M=cv2.findTransformECC(g(basem),g(r),M,cv2.MOTION_AFFINE,(3,200,1e-6),use&near,5)
        except cv2.error: pass
        r=np.clip(warp(r,M),0,255); a,sh=cutout(r); bk=beak(r,a,mbox,who,dil(b0,14)); info.append((v,round(float(cc),3),round(float(M[0,2]),1),round(float(M[1,2]),1)))
        if v<3:
            m=dil(bk,7)|dil(b0,24)&(a<.9)&(ba<.999)|dil(b0,15)&(a<.9)|dil(b0,7); ek=(eye>0)&~dil(bk,4)&~dil(b0,2); m&=~ek; m&=~((poly(BRIDGE[n][0])>0)&~dil(bk,1)) if n=='socrates_18' else np.ones((N,N),bool); m&=~(disc(GOG[n],3)&~ero(bk|b0,3) if n in GOG else np.zeros((N,N),bool))
            #  # never touch the eyes, only what the beak itself covers
            w=np.clip(bl(m,3.0)*1.6-.3,0,1); w[dil(bk,1)]=np.maximum(w[dil(bk,1)],1)
            alpha=a.copy(); inside=ero(ba>.98,3)&(~dil(b0,10) if who in('betto','cockatoo') else True); alpha=np.where(inside,1,alpha)
        else:
            x,y,ww,h=[int(t) for t in (x,y,w_,h_)] if False else [int(t) for t in rc(F['e'])] if 'e' in F else [0,0,1,1]
            e=np.zeros((N,N),bool); pad=10; e[max(0,y-pad):y+h+pad,max(0,x-pad):x+ww+pad]=True; m=e&~dil(b0,3)&ero(ba>.98,2)&((a>.98) if who=="socrates" else True); m&=(~disc(GOG[n],8))&(np.arange(N)[None]>GOG[n][0]) if n in GOG else True; m&=~dil(poly(BRIDGE[n][0]),5) if n in BRIDGE else np.ones((N,N),bool); w=np.clip(bl(ero(m,4),4.0)*1.3-.1,0,1); alpha=ba
        # same light: skin from around the patch, beak from the beak
        ok=((a>.97)&(ba>.97)&~dil(bk|b0,6)&((eye==0)|(v==3))).astype(np.float32); d=np.clip(bmean(base,ok,45)-bmean(r,ok,45),-40,40); col=r+d
        hv=lambda z,k:cv2.cvtColor(np.clip(z,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV)
        ya=b0&(hv(base,0)[...,0]<31)&(hv(base,0)[...,1]>120)&(hv(base,0)[...,2]>130); yb=bk&(hv(r,0)[...,0]<31)&(hv(r,0)[...,1]>120)&(hv(r,0)[...,2]>130)
        if v<3 and who!='petra' and ya.sum()>300 and yb.sum()>300:
            gain=np.clip(np.median(base[ya],0)/np.maximum(np.median(r[yb],0),1),.75,1.35); bw=bl(bk,2)[...,None]; col=col*(1-bw)+r*gain*bw
        # magenta out of the edges
        cl=((sh<.12)&(a>.97)).astype(np.float32); q=np.clip((sh-.12)/.2,0,1)*(1-ero(ba>.98,8)) if v<3 else np.zeros((N,N)); col=col*(1-q[...,None])+bmean(col,cl,5)*q[...,None]; col=np.clip(col,0,255)
        W=w[...,None]; prem=bp*(1-W)+col*alpha[...,None]*W; A=ba*(1-w)+alpha*w; fr.append(np.dstack([np.where(A[...,None]>1/255,prem/np.maximum(A,1/255)[...,None],0),A*255]))
    z=np.clip(np.hstack(fr),0,255).round().astype(np.uint8); Image.fromarray(z,'RGBA').save(f'{O}/talk_{n}.png',compress_level=1); Image.fromarray(np.dstack([np.where(ba[...,None]>1/255,base,0),ba*255]).clip(0,255).astype(np.uint8),'RGBA').save(f'{O}/base_{n}.png'); return bx,side,len(fr),info
if __name__=='__main__':
    meta={}
    for n in sorted(C,key=lambda k:k!='socrates_06'):
        r=make(n); print(n,r)
        if r: meta[n]=[r[0][0],r[0][1],r[1],r[1],r[2]]
    json.dump(meta,open(O+'/talk.json','w'))
