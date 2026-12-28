import os,re,json,sys,numpy as np,cv2; from PIL import Image
G='/home/claude/cc-game-2/'; A=G+'assets/'; NEW='/home/claude/work/new/'; H='/home/claude/work/heads/'
exec(open('/home/claude/work/onehead.py').read().split("if __name__")[0].replace("S,G,O=sys.argv[1:4]","S,G,O='/home/claude/sharp','/home/claude/cc-game-2','/home/claude/work/heads'"))
G='/home/claude/cc-game-2/'
def save(im,f,q=88): os.makedirs(os.path.dirname(f),exist_ok=True); im.save(f,quality=q,alpha_quality=92,method=5)
F3=lambda z:Image.fromarray(np.clip(z,0,255).round().astype(np.uint8),'RGBA')
T=json.load(open(H+'talk.json')); T.pop('cockatoo_12',None)
P=open(G+'js/poses.js').read(); files={}
for who in('cockatoo','petra','socrates','betto'):
    blk=P[P.index('  '+who+': {'):]; blk=blk[:blk.index('\n  }')]
    for n,f in re.findall(r'"(\d\d)": \{ f: "(\w+)"',blk): files[who+'_'+n]=f'poses/{who}/{n}_{f}'
# 1. mouths and blinks, and the lens in Socrates's close-ups
for n in T:
    save(Image.open(H+f'talk_{n}.png'),A+f'story/talk_{n}.webp')
    if n in GOG and n!='socrates_06':
        im=Image.open(A+f'story/close_{n}.webp').convert('RGBA'); s=im.width/C[n][0]; k=T[n][2]*s/640; b=Image.open(H+f'base_{n}.png').convert('RGBA'); w=round(640*k); x0,y0=round(T[n][0]*s),round(T[n][1]*s); cx,cy,rx,ry=IN[n]
        Y,X=np.mgrid[:w,:w]; m=bl(np.ones((w,w))-(np.minimum(np.minimum(X,Y+(9999 if T[n][1]<1 else 0)),np.minimum(w-1-X,w-1-Y))<9),2.5) if n in BUTTON else bl(((X/k-cx)/(rx+1))**2+((Y/k-cy)/(ry+1))**2<1,1.2); b=b.resize((w,w),1); im.paste(b,(x0,y0),Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8))); save(im,A+f'story/close_{n}.webp',90)
# 2. bodies, three times the size, with the close-up's head on them
BAD={'poses/planted/petra_09','poses/planted/cockatoo_09',files['betto_07'],files['betto_02'],files['betto_19']}
FD=open(G+'js/facedata.js').read(); SH=json.loads(re.search(r'SHIFT = (\{.*?\});',FD)[1]); hi3=[]; done=[]
def headon(body,n,at,q):
    """body = premultiplied, q = its scale; at = where the pose sits [x, y, mirrored]"""
    side=T[n][2]; S0=round(side*q); h=np.asarray(Image.open(H+f'base_{n}.png').convert('RGBa').resize((S0,S0),Image.LANCZOS)).astype(np.float32); x0,y0=T[n][0],T[n][1]
    if at[2]<0: h=h[:,::-1]; x=at[0]-x0-side
    else: x=at[0]+x0
    y=at[1]+y0; X,Y=round(x*q),round(y*q); p=S0//2; big=np.pad(body,((p,p),(p,p),(0,0))); R=big[Y+p:Y+p+S0,X+p:X+p+S0]; g=lambda z:bl(cv2.cvtColor(np.clip(z[...,:3]+110*(1-z[...,3:]/255),0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY).astype(np.float32),1.5)
    ed=np.zeros((S0,S0),np.uint8); b=int(S0*.2); ed[:]=1; ed[b:-b,b:-b]=0; M=np.eye(2,3,dtype=np.float32)
    try: c,M=cv2.findTransformECC(g(R),g(h),M,cv2.MOTION_TRANSLATION,(3,80,1e-5),None,3)
    except cv2.error: c=0
    if abs(M[0,2])>8 or abs(M[1,2])>8: M=np.eye(2,3,dtype=np.float32)
    e=np.minimum(np.arange(S0),np.arange(S0)[::-1]); e=np.clip((e-3)/(S0*.09),0,1); m=(np.minimum(e[None],e[:,None]))
    if y*q<S0*.02+3: m=np.minimum(np.where(np.arange(S0)[:,None]<S0//2,1,e[:,None]),e[None])  # the top of the picture: nothing above to fade into
    m=(m*m*(3-2*m))[...,None]; R[:]=R*(1-m)+h*m; return big[p:-p,p:-p],round(float(c),3),M[:,2].round(1).tolist()
def un(z): return np.dstack([np.where(z[...,3:]>.5,z[...,:3]*255/np.maximum(z[...,3:],.5),0),z[...,3]])
GL={'poses/planted/socrates_01':(665.7,320.3,38.3,39.7),'poses/planted/socrates_03':(697.3,345.5,36.5,39),'poses/socrates/01_arms_crossed_frown':(296.7,164.3,38.3,39.7),'poses/socrates/05_eyes_closed_disapprove':(371.7,166.5,31,34.5)}
def glass(z,g):
    b=np.asarray(Image.open(H+'base_socrates_06.png').convert('RGBa')).astype(np.float32); X,Y,RX,RY=IN['socrates_06']; x,y,rx,ry=g; h,w=z.shape[:2]; kx,ky=rx/RX,ry/RY; sm=cv2.GaussianBlur(b,(0,0),.45/kx)
    src=cv2.warpAffine(sm,np.float32([[1/kx,0,X-x/kx],[0,1/ky,Y-y/ky]]),(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); yy,xx=np.mgrid[:h,:w]; m=bl(((xx-x)/rx)**2+((yy-y)/ry)**2<1,.8)[...,None]; return z*(1-m)+src*m
def tidy(z):
    n,l,st,_=cv2.connectedComponentsWithStats((z[...,3]>20).astype(np.uint8)); k=1+np.argmax(st[1:,4])
    for i in range(1,n):
        if i!=k and st[i,4]<.02*st[k,4]: z[cv2.dilate((l==i).astype(np.uint8),np.ones((5,5)))>0]=0
    return z
OLD={'poses/planted/cockatoo_03','poses/planted/cockatoo_20'} # the old body, the new head
def body(f,n,at):
    src=NEW+f+'.png'
    if f in OLD: z=np.asarray(Image.open(G+'assets/hi/'+f+'.webp').convert('RGBa').resize((1380,1200),3)).astype(np.float32)
    else: z=np.asarray(Image.open(src).convert('RGBa')).astype(np.float32)
    z=tidy(z)
    if n.startswith('petra'): el5=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)); o=cv2.dilate(cv2.morphologyEx((z[...,3]>90).astype(np.uint8),cv2.MORPH_OPEN,el5),np.ones((5,5),np.uint8)); z=z*np.clip(bl(o,.8),0,1)[...,None]  # thin outlines floating off her hair
    if f in GL: z=glass(z,GL[f])
    if '05_eyes_closed' in f: m=np.zeros(z.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32([(280+x/4,80+y/4) for x,y in ((530,285),(652,268),(666,322),(630,330),(600,322),(565,362),(545,390),(533,340))])],1); z=cover(z,m,20)
    info=''
    if n in T: z,c,d=headon(z,n,at,3); info=(c,d)
    save(F3(un(z)),A+'hi/'+f+'.webp',88); hi3.append(f'assets/{f}.webp'); print(f,info)
for n,f in files.items():
    if f not in BAD: body(f,n,[0,0,1])
for f in sorted(os.listdir(NEW+'poses/planted')):
    n=f[:-4]; g='poses/planted/'+n
    if g not in BAD: body(g,n,SH.get(n.replace('_','')))
# 3. the same mouths for the full figures
fx=json.loads(json.dumps(FACES)); W=384
for n in T:
    k=n.replace('_','').replace('blackpaw','blackpawp'); 
    if n.startswith('blackpaw'): continue
    t=np.asarray(Image.open(H+f'talk_{n}.png').convert('RGBA').resize((W*T[n][4],W),Image.LANCZOS)).astype(np.float32); b=np.asarray(Image.open(H+f'base_{n}.png').convert('RGBA').resize((W,W),Image.LANCZOS)).astype(np.float32); e=np.minimum(np.arange(W),np.arange(W)[::-1]); e=np.clip((e-3)/(W*.09),0,1); m=np.minimum(e[None],e[:,None])
    if T[n][1]<1: m=np.minimum(np.where(np.arange(W)[:,None]<W//2,1,e[:,None]),e[None])
    m=m*m*(3-2*m); out=np.zeros((W,W*5,4),np.float32); out[:,:W,3]=255*m; fr=[b,t[:,:W],t[:,W:2*W]]
    for i,z in enumerate(fr): z=z.copy(); z[...,3]*=m; out[:,(i+1)*W:(i+2)*W]=z
    side=T[n][2]; fx[k]={'m':[round(T[n][0],2),round(T[n][1],2),round(side,2),round(side,2)],'mp':[W,W]}
    if T[n][4]>2:
        l=t[:,2*W:3*W].copy(); pr=lambda z:z[...,:3]*z[...,3:]/255; d=bl(np.abs(pr(l)-pr(b)).max(2),2.5); w=np.clip(bl(d>5,3)*1.6-.1,0,1); l[...,3]*=w; out[:,4*W:]=l; fx[k]['e']=fx[k]['m']; fx[k]['ep']=[W,W]
    save(F3(out),A+f'faces/{k}.webp',88)
a=FD.index('{'); z=FD.index('};'); open(G+'js/facedata.js','w').write(FD[:a]+'{\n'+',\n'.join(f'  "{k}": {json.dumps(v,separators=(",",":"))}' for k,v in fx.items())+'\n'+FD[z:])
# 4. story pictures and three flyers
for f in ('captain_brave','captain_radio','captain_shrug','captain_worried','credit_code','credit_director','credit_hollywood','credit_voices','victory'): save(Image.open(NEW+f'story/{f}.png').convert('RGB'),A+f'story/{f}.webp',86); done.append(f)
for f in ('cheer_cockatoo','cheer_petra','cheer_socrates','chopper_front','chopper_side'): save(Image.open(NEW+f'story/{f}.png'),A+f'story/{f}.webp',88)
for f in ('v_gator','v_tortoise'): save(Image.open(NEW+f'sky/{f}.png'),A+f'hi/sky/{f}.webp',88)
hi=set(re.findall(r'"(assets/[^"]+)"',open(G+'js/hiart.js').read()))|set(hi3)
open(G+'js/hiart.js','w').write('// Written by tools/make_hires.py and tools/sharpen/apply.py. Do not edit by hand.\nexport const HI_ART = new Set([\n'+',\n'.join(f'"{n}"' for n in sorted(hi))+'\n]);\n// These are three times the size of the original instead of twice\nexport const HI_3 = new Set([\n'+',\n'.join(f'"{n}"' for n in sorted(hi3))+'\n]);\n')
json.dump(T,open('/home/claude/work/talk_table.json','w')); print(len(hi3),'bodies')
