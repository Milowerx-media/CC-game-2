import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from fit import *
import re
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/socrates/out/'
F={int(k):v for k,v in json.load(open(''+os.path.dirname(os.path.abspath(__file__))+'/fit.json')).items()}
B={0:(136,275),1:(136,280),2:(136,279),3:(129,277),4:(125,277),5:(125,277),6:(136,280),7:(72,296),8:(71,295),9:(70,296),10:(77,296),11:(70,288),12:(70,288),13:(71,295),14:(154,284),15:(154,288),17:(142,282),19:(157,287),20:(122,283),28:(133,298),30:(146,278),31:(119,282),32:(70,280),34:(131,296),35:(9,244),16:(168,331),18:(158,338),29:(149,341),56:(91,270),59:(118,288),69:(14,268),84:(12,272),85:(103,283),86:(56,220),88:(31,295),90:(18,274),92:(128,284),93:(115,284)}
P={}
def pic(p):
    if p not in P: P[p]=np.array(Image.open(G+p).convert('RGBA'))
    return P[p]
def nobutton(a,x,y,rx,ry,need=.985):
    """The clasp goes, cloth from right beside it (the best matching spot) comes over it, in the light of its new place."""
    q=int(rx*4.2)+2;pad=np.pad(a,((q,q),(q,q),(0,0)));X,Y=int(round(x))+q,int(round(y))+q;h=int(rx*1.5)+2
    yy,xx=np.mgrid[-h:h+1,-h:h+1];d=np.sqrt((xx/rx)**2+(yy/ry)**2);inn=d<1.0;ring=(d>=1.0)&(d<1.38)
    hs=cv2.cvtColor(pad[...,:3],cv2.COLOR_RGB2HSV);gr=(hs[...,0]>38)&(hs[...,0]<78)&(hs[...,1]>75)&(hs[...,2]>40)&(pad[...,3]>250)
    get=lambda z,dx,dy:z[Y+dy-h:Y+dy+h+1,X+dx-h:X+dx+h+1]
    T=get(pad,0,0)[...,:3].astype(np.float32);ok=ring&get(gr,0,0);best=None
    if ok.sum()<8: print('no cloth');return
    st=max(1,int(rx/8))
    for dy in range(-int(ry*1.6),int(ry*1.6)+1,st):
        for dx in range(-int(rx*2.6),int(rx*2.6)+1,st):
            if (dx/rx)**2+(dy/ry)**2<3.6: continue
            g=get(gr,dx,dy)
            if g.shape!=inn.shape or g[inn].mean()<need: continue
            S=get(pad,dx,dy)[...,:3].astype(np.float32);o=ok&g
            if o.sum()<ok.sum()*.6: continue
            D=(S-T)[o];m=D.mean(0);sc=np.abs(D-m).mean()+.25*np.abs(m).mean()+.004*np.hypot(dx,dy)/rx*10
            if best is None or sc<best[0]: best=(sc,dx,dy)
    if best is None:
        if need>.8: return nobutton(a,x,y,rx,ry,need-.06)
        print('no match',x,y);return
    S=get(pad,*best[1:])[...,:3].astype(np.float32);o=(ok&get(gr,*best[1:])).astype(np.float32)
    D=(T-S)*o[...,None];sg=max(1,rx*.45);L=cv2.GaussianBlur(D,(0,0),sg)/np.maximum(cv2.GaussianBlur(o,(0,0),sg),1e-3)[...,None]
    w=np.clip((1.22-d)/.22,0,1)[...,None];ap=get(pad,0,0)[...,3:]>8
    n=np.where(ap,T*(1-w)+(S+L)*w,T).clip(0,255).astype(np.uint8)
    pad[Y-h:Y+h+1,X-h:X+h+1,:3]=n;a[...]=pad[q:-q,q:-q]
C=crops();meta={}
def both(c): 
    p=c['p'];h=hi(p);return [(h,1.0)]+([(p,1/c['s'])] if h!=p else [])
for i,c in enumerate(C):
    k=c['r']/320
    for p,s in both(c):
        a=pic(p);to=lambda x,y:(((c['x']+x*k)+.5)*s-.5,((c['y']+y*k)+.5)*s-.5)
        if i in B: nobutton(a,*to(*B[i]),(27 if i==56 else 35 if i==29 else 26 if i in(16,18) else 21)*k*s,(27 if i==56 else 28 if i==29 else 21 if i in(16,18) else 17)*k*s)
        if i in F:
            x,y,rx,ry,t=F[i];e=[*to(x,y),rx*k*s,ry*k*s,t];put(a,e,gain=1.0 if rx*k*s>14 else 1.12);meta.setdefault(p,[]).append([round(v,2) for v in e])
# knocked out: he had no goggle at all. The one from the cheer picture, turned with his head, behind the beak.
c=C[35];d=C[69];src=pic(d['p']);es=meta[d['p']][0]
for p,s in both(c):
    a=pic(p);k=c['r']/320*s;x,y=((c['x']+76*c['r']/320)+.5)*s-.5,((c['y']+150*c['r']/320)+.5)*s-.5;z=k*24/es[2];t=.26
    M=np.float32([[z*np.cos(t),-z*np.sin(t),0],[z*np.sin(t),z*np.cos(t),0]]);M[:,2]=[x-M[0,0]*es[0]-M[0,1]*es[1],y-M[1,0]*es[0]-M[1,1]*es[1]]
    yy,xx=np.mgrid[:src.shape[0],:src.shape[1]];r=np.sqrt(((xx-es[0])/es[2])**2+((yy-es[1])/es[3])**2)
    q=src.astype(np.float32);q[...,3]*=cv2.GaussianBlur((r<1.30).astype(np.float32),(0,0),1.2);q[...,:3]*=q[...,3:]/255
    sm=cv2.GaussianBlur(q,(0,0),.42/z) if z<1 else q;w=cv2.warpAffine(sm,M,a.shape[1::-1],flags=cv2.INTER_LINEAR);A=w[...,3:]/255
    h=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV);bk=((h[...,0]>13)&(h[...,0]<32)&(h[...,1]>120)&(h[...,2]>110)).astype(np.uint8);yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]
    bk[(xx<x+16*k)|(abs(xx-x)>60*k)|(abs(yy-y)>80*k)]=0;bk=cv2.morphologyEx(bk,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));K=cv2.GaussianBlur(bk.astype(np.float32),(0,0),.7)[...,None];A=A*(1-K);w=w[...,:3]*(1-K)
    al=a[...,3:]/255.;na=A+al*(1-A);rgb=np.where(na>0,(w+a[...,:3]*al*(1-A))/np.maximum(na,1e-3),a[...,:3]);a[...,:3]=rgb.clip(0,255).astype(np.uint8);a[...,3:]=(na*255).round().astype(np.uint8)
# talking heads: same lens as the close-up, to the pixel
T=json.loads(re.search(r'const TALK = (\{.*?\})',open(G+'js/poses.js').read())[1]);CU=json.loads(re.search(r'CLOSE_UP = (\{.*?\})',open(G+'js/poses.js').read())[1])
FD=open(G+'js/facedata.js').read()
def cells(p,n0,n1,side,e): 
    a=pic(p)
    for j in range(n0,n1): put(a,[e[0]+j*side,*e[1:]],gain=1)
for n in ('06','10','14','18'):
    id='socrates_'+n;ce=meta[f'assets/story/close_{id}.webp'][0];s=pic(f'assets/story/close_{id}.webp').shape[1]/CU[id][0]
    x0,y0,tw=T[id][:3]
    def m(side,x0=x0,y0=y0,tw=tw): u=side/(tw*s);return [((ce[0]+.5)-x0*s)*u-.5,((ce[1]+.5)-y0*s)*u-.5,ce[2]*u,ce[3]*u,ce[4]]
    cells(f'assets/story/talk_{id}.webp',0,3,640,m(640))
    fm=json.loads(re.search(rf'"socrates{n}": *(\{{.*?\}})',FD)[1])['m'];cells(f'assets/faces/socrates{n}.webp',1,4,384,m(384,*fm[:3]))
    if n=='06':
        a=pic('assets/ring/talkers.webp');e=m(220)
        for j in range(3): put(a,[e[0]+220*j,e[1]+440,*e[2:]])
for n,w in (('01',153),('03',125)): pic(f'assets/faces/socrates{n}.webp')[:,4*w:4*w+150]=0   # no eyelid over the clockwork any more
CARD=dict(level_1=(590,320,238,310,33,42),level_2=(435,295,186,366,26,30),level_3=(550,360,244,248,27,33),level_4=(265,360,234,174,36,42),level_5=(430,370,111,358,40,43),level_6=(420,410,219,191,29,31),level_7=(510,430,218,22,30,36),level_8=(1140,660,360,244,23,36),level_grounded=(890,570,345,117,19,28))
for n,(ox,oy,*e0) in CARD.items():
    a=pic(f'assets/cards/{n}.webp');q=400/140;ox-=30;oy-=30;z=cv2.resize(a[oy:oy+200,ox:ox+200,:3],None,fx=q,fy=q,interpolation=cv2.INTER_CUBIC);e0[0]+=30*q;e0[1]+=30*q
    e,f=refine(z,e0);print(n,np.round(e-np.array([*e0,0]),1),round(f));put(a,[(e[0]+.5)/q-.5+ox,(e[1]+.5)/q-.5+oy,e[2]/q,e[3]/q,e[4]],gain=1.12)
for p,a in P.items():
    o=OUT+p;os.makedirs(os.path.dirname(o),exist_ok=True);src=Image.open(G+p);im=Image.fromarray(a)
    if src.mode!='RGBA': im=im.convert('RGB')
    if p.endswith('png'): im.save(o,optimize=True)
    elif p.endswith('jpg'): im.save(o,quality=94)
    else: im.save(o,quality=94,method=5,alpha_quality=100)
print(len(P),sum(os.path.getsize(G+p) for p in P)/1e6,sum(os.path.getsize(OUT+p) for p in P)/1e6)
