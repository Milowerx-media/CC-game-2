# The referee: cuts Gemini's seven poses (blue background) and gives every pose three mouths, borrowed from each other. usage: refs.py <folder with stand talk point raise shrug yawn call .jpg> [preview.png]
# Out: assets/ring/referee.webp (one row per pose: shut, half, open), js/ringref.js (where they are; ox, oy = top left corner from the spot between his feet, in game units), and his row in talkers.webp
import sys,json,numpy as np,cv2
from PIL import Image
D=sys.argv[1]; N=['stand','talk','shrug','call','point','raise','yawn']; I={n:np.asarray(Image.open(f'{D}/{n}.jpg').convert('RGB')) for n in N}; F=I['stand'].shape[1]/2576
P=lambda x,y:(x*F,y*F)
NOSE={'stand':P(1227,283),'talk':P(1250,282),'shrug':P(1241,272),'call':P(1229,314),'point':P(1082,427),'raise':P(1138,405)}; TILT={'stand':0,'talk':0,'shrug':0,'call':0,'point':-12.5,'raise':-10}
def fit(dst,src): # exact place of one head on the other: eyes, nose and hair line, not the mouth
    a,b=[cv2.GaussianBlur(cv2.cvtColor(I[n],cv2.COLOR_RGB2GRAY),(0,0),3*F).astype('float32') for n in (dst,src)]; t=np.radians(TILT[src]-TILT[dst]); R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]); d=np.array(NOSE[dst]); s=np.array(NOSE[src]); M=np.c_[R,s-R@d].astype('float32')
    m=np.zeros(a.shape,'uint8'); c=np.radians(TILT[dst]); up=np.array([np.sin(c),-np.cos(c)]); q=d+up*35*F+np.array([25*F,0]); cv2.ellipse(m,(int(q[0]),int(q[1])),(int(95*F),int(48*F)),TILT[dst],0,360,255,-1)
    try: e,M=cv2.findTransformECC(a,b,M,cv2.MOTION_AFFINE,(3,200,1e-6),m,5)
    except cv2.error as x: e=-1
    print(dst,'<-',src,round(float(e),3)); return M
def mouth(dst,src):
    if dst==src: return I[dst]
    if dst=='raise' and src=='wide': return I['wide']
    M=fit(dst,src); h,w=I[dst].shape[:2]; o=cv2.warpAffine(I[src],M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); t=np.radians(TILT[dst]); R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])
    pts=np.array([(-46,30),(-20,22),(18,26),(62,18),(96,20),(104,48),(88,82),(52,104),(12,104),(-22,84),(-42,58)],float)*F; pts=(pts@R.T+np.array(NOSE[dst])).astype('int32'); m=np.zeros((h,w),'uint8'); cv2.fillPoly(m,[pts],255)
    x,y,bw,bh=cv2.boundingRect(pts); soft=cv2.GaussianBlur(m,(0,0),5*F).astype(float)[...,None]/255
    # same light: match the colour along the edge of the patch
    ring=(cv2.dilate(m,np.ones((9,9)))>0)&(cv2.erode(m,np.ones((9,9)))==0)&(I[dst][...,2]<150)&(o[...,2]<np.maximum(o[...,0],o[...,1])); gain=I[dst][ring].mean(0)/np.maximum(o[ring].mean(0),1); o=np.clip(o*gain,0,255)
    sky=((o[...,2]>np.maximum(o[...,0],o[...,1])+12)*255).astype('uint8'); sky=cv2.GaussianBlur(cv2.dilate(sky,np.ones((15,15))),(0,0),3*F).astype(float)[...,None]/255; soft=soft*(1-sky) # never copy the blue behind his chin
    return (I[dst]*(1-soft)+o*soft).clip(0,255).astype('uint8')
def wider(n,a,b,d,u0,u1): # opens a half open mouth further: the lower lip (b) drops by d, the upper lip (a) stays. Measured along the tilt of the head, from the nose
    img=I[n]; h,w=img.shape[:2]; t=np.radians(TILT[n]); X,Y=np.meshgrid(np.arange(w),np.arange(h)); dx,dy=(X-NOSE[n][0])/F,(Y-NOSE[n][1])/F; u=dx*np.cos(t)+dy*np.sin(t); v=-dx*np.sin(t)+dy*np.cos(t)
    q=np.clip((u-u0)/(u1-u0),0,1); D=d*np.sin(np.pi*q)**.6*(u>u0)*(u<u1); D=cv2.GaussianBlur(D.astype('float32'),(0,0),5*F); end=b+75
    V=np.where(v<a,v,np.where(v<b+D,a+(v-a)*(b-a)/(b-a+D),np.where(v<end,b+(v-b-D)*(end-b)/(end-b-D),v))); mx=(NOSE[n][0]+F*(u*np.cos(t)-V*np.sin(t))).astype('float32'); my=(NOSE[n][1]+F*(u*np.sin(t)+V*np.cos(t))).astype('float32'); return cv2.remap(img,mx,my,cv2.INTER_CUBIC)
I['wide']=wider('raise',55,66,19,-22,92); NOSE['wide']=NOSE['raise']; TILT['wide']=TILT['raise']
def key(a):
    a=a.astype(float); r,g,b=a[...,0],a[...,1],a[...,2]; ex=b-np.maximum(r,g); al=np.clip(1-(ex-14)/95,0,1); al=np.where(al<.06,0,al); bg=np.array([0,122,255.]); A=al[...,None]; c=np.where(A>0,(a-bg*(1-A))/np.maximum(A,.05),0).clip(0,255); c[...,2]=np.minimum(c[...,2],np.maximum(c[...,0],c[...,1])*1.03+4); return np.dstack([c,al*255]).clip(0,255).astype('uint8')
SET={**{n:['shrug','stand','talk'] for n in ('stand','talk','shrug','call')},**{n:['point','raise','wide'] for n in ('point','raise')},'yawn':['yawn']}
SET['call'][0]='call'; SET['call']=['call','stand','talk']
H=265/1330/F; RES=2; K=H*RES; rows=[]; T={}; y=0; FEET={}
for n in N:
    fr=[key(mouth(n,s)) for s in SET[n]]; al=fr[0][...,3]>40; nl,lab,st,_=cv2.connectedComponentsWithStats(al.astype('uint8')); k=1+int(np.argmax(st[1:,4])); keep=cv2.dilate((lab==k).astype('uint8'),np.ones((5,5))); ys,xs=np.where(lab==k); x0,y0,x1,y1=xs.min()-3,ys.min()-3,xs.max()+4,ys.max()+4
    foot=xs[ys>ys.max()-90*F]; fx=(foot.min()+foot.max())/2; fy=ys.max()-14*F; ims=[]
    for f in fr:
        f=f.copy(); f[...,3]=np.where(keep,f[...,3],0); p=f[y0:y1,x0:x1].astype(float); p[...,:3]*=p[...,3:]/255; w,h=round((x1-x0)*K),round((y1-y0)*K); p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); p[...,:3]/=np.maximum(p[...,3:]/255,1e-3); ims.append(Image.fromarray(p.clip(0,255).astype('uint8'),'RGBA'))
    T[n]={'y':y,'w':w,'h':h,'n':len(ims),'ox':round(float(x0-fx)*H,1),'oy':round(float(y0-fy)*H,1)}; rows.append(ims); y+=h+2; FEET[n]=(fr,)
W=max(sum(i.width+2 for i in r) for r in rows); S=Image.new('RGBA',(W,y)); 
for n,r in zip(N,rows):
    for i,im in enumerate(r): S.paste(im,(i*(im.width+2),T[n]['y']))
S.save('assets/ring/referee.webp',quality=90,method=6); print(S.size,T)
open('js/ringref.js','w').write('// Made by tools/ring/refs.py. The referee: y, w, h of each pose in assets/ring/referee.webp (mouth shut, half, open side by side), ox, oy from between his feet\nexport const REFS = '+json.dumps(T)+', REFRES = %d;\n'%RES)
tk=Image.open('assets/ring/talkers.webp').convert('RGBA'); C=220; X,Y=[int(v) for v in P(1055,45)]; Q=int(420*F)
for i,f in enumerate(FEET['stand'][0]):
    tk.paste(Image.new('RGBA',(C,C)),(i*C,4*C)); tk.paste(Image.fromarray(f[Y:Y+Q,X:X+Q],'RGBA').resize((C,C),3),(i*C,4*C))
tk.save('assets/ring/talkers.webp',quality=90,method=6)
if len(sys.argv)>2:
    o=Image.new('RGB',(2000,1300),(70,40,36)); x=0; c={'stand':(1250,230),'talk':(1275,230),'shrug':(1266,220),'call':(1255,262),'point':(1130,380),'raise':(1185,355)}
    for j,n in enumerate(c):
        for i,f in enumerate(FEET[n][0]):
            a,b=P(*c[n]); q=int(170*F); im=Image.fromarray(f[int(b)-q:int(b)+q,int(a)-q:int(a)+q],'RGBA').resize((325,325),3); o.paste(im,((j%2)*1000+i*327,j//2*328),im)
    s=S.copy(); s.thumbnail((2000,310)); x=0
    for n in N: im=rows[N.index(n)][0]; im=im.resize((round(im.width*.58),round(im.height*.58)),3); o.paste(im,(x,988),im); x+=im.width+8
    o.save(sys.argv[2])
