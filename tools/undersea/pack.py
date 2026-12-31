import cv2,numpy as np,json,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C='/tmp/undersea_cut/';O=R+'/assets/undersea/';os.makedirs(O,exist_ok=True)
rd=lambda p:np.asarray(Image.open(C+p+'.png')).astype(np.float32)
def small(a,k):
    p=a.copy();p[...,:3]*=p[...,3:]/255;h,w=a.shape[:2];q=cv2.resize(p,(round(w*k),round(h*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);al=q[...,3:].clip(0,255);return np.dstack([(q[...,:3]*255/np.maximum(al,1)).clip(0,255),al])
def crop(a,ax,ay):
    ys,xs=np.where(a[...,3]>6);x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3;return a[y0:y1,x0:x1],ax-x0,ay-y0
def match(ref,a,box):
    x0,y0,x1,y1=box;g=lambda z:cv2.cvtColor((z[...,:3]*z[...,3:]/255).astype(np.uint8),cv2.COLOR_RGB2GRAY);k=.25;R=cv2.resize(g(ref),None,fx=k,fy=k,interpolation=3);A=cv2.resize(g(a),None,fx=k,fy=k,interpolation=3);t=R[int(y0*k):int(y1*k),int(x0*k):int(x1*k)];m=cv2.matchTemplate(A,t,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(m);return p[0]/k-x0,p[1]/k-y0,v
def atlas(name,items,W):
    items=sorted(items,key=lambda t:-t[1].shape[0]);x=y=h=0;pos=[];T={}
    for n,a,ax,ay in items:
        if x+a.shape[1]>W: x=0;y+=h+4;h=0
        pos.append((x,y));T[n]=[x,y,a.shape[1],a.shape[0],round(float(ax),1),round(float(ay),1)];x+=a.shape[1]+4;h=max(h,a.shape[0])
    S=np.zeros((y+h,W,4),np.uint8)
    for (n,a,_,_),(x,y) in zip(items,pos): S[y:y+a.shape[0],x:x+a.shape[1]]=a.round().astype(np.uint8)
    Image.fromarray(S).save(O+name+'.webp',quality=92,method=5,alpha_quality=100);print(name,S.shape,os.path.getsize(O+name+'.webp')//1000,'kB');return T
A={}
def hero(d,k,names,swim,anchor,box,extra):
    ref=rd(f'{d}/{names[swim[0]]}');it=[]
    for s in swim:
        a=rd(f'{d}/{names[s]}');dx,dy,v=match(ref,a,box);print(d,s,dx,dy,round(float(v),3));b=small(a,k);it.append((s,*crop(b,(anchor[0]+dx)*k,(anchor[1]+dy)*k)))
    for s,(n,ax,ay,cl,*z) in extra.items():
        a=rd(f'{d}/{n}').copy()
        if cl: a[:,:cl[0],3]=0;a[:,cl[1]:,3]=0
        q=k*(z[0] if z else 1);b=small(a,q);it.append((s,*crop(b,ax*q,ay*q)))
    return atlas(d,it,1400)
A['captain']=hero('captain',.24,{'s1':'swim_1_wide_near_leg_up','s2':'swim_2_small_near_leg_up','s3':'swim_3_near_leg_down','punch':'punch'},['s1','s2','s3','punch'],(1319,734),(1040,180,1860,620),dict(hit=('hit',1152,760,None),air=('out_of_air',1253,580,None),down=('out_face_down',1385,738,None),up=('out_face_up',1429,760,None)))
A['petra']=hero('petra',.46,{'s1':'swim_1_wide_near_leg_up','s2':'swim_2_legs_together'},['s1','s2'],(745,387),(590,90,960,360),dict(air=('REDO_out_of_air_and_face_up',1009,273,(690,1344)),up=('REDO_out_of_air_and_face_up',424,365,(0,655),1.75),down=('REDO_face_down_eyes_open',760,380,None)))
K=2576/533;it=[]
for n,f,x,y,s in [('swim','swim_2_level',304,141,1),('wind','bite_1_wind_up',272,113,1.2),('bite1','bite_2_jaws_open',303,148,1),('bite2','bite_3_jaws_widest',304,148,1),('rest','bite_4_recover',300,146,1),('dive','dive',308,154,1),('dizzy','dizzy',304,144,1),('hurt','hurt',283,142,1),('out','knocked_out',308,167,1),('rear','rear_up',293,128,1),('slam','tail_slam',293,143,1)]:
    k=.42*s;b=small(rd('orca/'+f),k);it.append((n,*crop(b,x*K*k,y*K*k)))
A['orca']=atlas('orca',it,2048)
it=[]
for n in 'abyssal_guppy angler_brute barnacle_gulper brine_stalker clamator coral_troll_fish deep_eelian kelp_wraith puffer_rex reef_gulper urchin_fish'.split():
    a=small(rd('creatures/'+n),.56);b,_,_=crop(a,0,0);it.append((n.split('_')[0] if n!='reef_gulper' else 'gulper',b,b.shape[1]*.5,b.shape[0]*.5))
W={t[0]:t[1].shape for t in it}
for n,f in (('angler','angler_brute_mouth_closed'),('gulper','reef_gulper_mouth_closed')):
    a=rd('creatures/'+f);b,_,_=crop(a,0,0);b=small(b,W[n][1]/b.shape[1]);it.append((n+'2',b,b.shape[1]*.5,b.shape[0]*.5))
m=rd('creatures/manta_wings_up_mid_down');cols=np.where((m[...,3]>10).any(0))[0];cut=np.where(np.diff(cols)>4)[0];print('manta gaps',[(cols[i],cols[i+1]) for i in cut])
edges=[0]+[int((cols[i]+cols[i+1])/2) for i in cut]+[m.shape[1]]
if len(edges)==4:
    for j,(hx,hy) in enumerate(((180,165),(440,168),(688,165))):
        a=m[:,edges[j]:edges[j+1]];k=.42;b=small(a,k);it.append((f'manta{j}',*crop(b,(hx*2576/770-edges[j])*k,hy*3.345*k)))
A['fish']=atlas('fish',it,2048)
open(R+'/js/seaart.js','w').write('// Written by tools/undersea/pack.py. Where each drawing sits in assets/undersea/*.webp: [x, y, width, height, middle x, middle y].\nexport const SEA_ART = '+json.dumps(A)+';\n')

I=''+__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))+'/art-source/undersea/socrates_infirmary/';g=lambda n:np.asarray(Image.open(I+n+'.webp').convert('RGB').crop((560,60,1760,960))).astype(np.float32)
base=g('mouth_closed');q=1200/498;Y,X=np.mgrid[:900,:1200];out=[base]
def mix(o,cx,cy,rx,ry):
    d=np.sqrt(((X-cx*q)/(rx*q))**2+((Y-cy*q)/(ry*q))**2);w=np.clip((1.25-d)/.25,0,1)[...,None];return base*(1-w)+o*w
out+=[mix(g('mouth_half'),252,205,26,33),mix(g('mouth_wide'),252,203,26,36),mix(g('asleep'),276,162,26,25)]
x0,y0,w,h=[int(v*q) for v in (60,40,360,270)];S=np.hstack([cv2.resize(o[y0:y0+h,x0:x0+w],(480,360),interpolation=cv2.INTER_AREA) for o in out]);Image.fromarray(S.clip(0,255).astype(np.uint8)).save(O+'infirmary.webp',quality=90,method=5)
