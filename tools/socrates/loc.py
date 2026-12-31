import numpy as np,cv2,os,glob,json
from PIL import Image
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
def rd(p): return np.asarray(Image.open(G+p).convert('RGBA'))
def hi(p):
    h='assets/hi/'+p[7:].rsplit('.',1)[0]+'.webp'
    return h if os.path.exists(G+h) else p
J=[]
for n,k in dict(socrates_3q_sheet=7,socrates_front_sheet=7,socrates_side_sheet=7,socrates_side_left_sheet=7,socrates_act_sheet=8,socrates_punch_sheet=5,socrates_rocket_sheet=5,socrates_stance_sheet=5,socrates_stop_sheet=5,socrates_crouch=1,socrates_crouch_left=1,socrates_portrait=1).items(): J.append((f'assets/{n}.png',k))
J+=[('assets/portrait_socrates.jpg',1),('assets/sky/ride_socrates.webp',6),('assets/sky/turn_socrates.webp',3),('assets/story/cheer_socrates.webp',1)]
J+=[(p[len(G):],1) for p in sorted(glob.glob(G+'assets/poses/planted/socrates*')+glob.glob(G+'assets/poses/socrates/*')+glob.glob(G+'assets/story/close_socrates_*'))]
BIG={17,37,53,54,55,77,81,83,95}
def head(a,big=0):
    H=a.shape[0];h=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV);m=((h[...,0]<8)|(h[...,0]>174))&(h[...,1]>140)&(h[...,2]>70)&(a[...,3]>200)
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((max(3,H//(22 if big else 70)),)*2,np.uint8))
    n,l,s,c=cv2.connectedComponentsWithStats(m);b=None
    for i in range(1,n):
        if s[i,4]>.002*m.size and (b is None or s[i,1]+.0*s[i,4]<s[b,1]) : b=i
    x,y,w,hh=s[b][:4];r=int(max(w,hh)*1.12);return int(x+w/2-r/2),int(y+hh/2-r/2),r
def crops():
    out=[]
    for p,k in J:
        a=rd(hi(p));w=a.shape[1]//k;s=a.shape[1]/Image.open(G+p).width
        for f in range(k):
            c=a[:,f*w:(f+1)*w];x,y,r=head(c,len(out) in BIG);x+=f*w
            M=np.float32([[320/r,0,-x*320/r],[0,320/r,-y*320/r]]);z=cv2.warpAffine(a,M,(320,320),flags=cv2.INTER_AREA if r>320 else cv2.INTER_CUBIC,borderValue=(0,0,0,0)).astype(np.float32)
            al=z[...,3:]/255;z=(z[...,:3]*al+np.array([120,140,120])*(1-al)).clip(0,255).astype(np.uint8)
            out.append(dict(p=p,f=f,x=x,y=y,r=r,s=s,z=z))
    return out
