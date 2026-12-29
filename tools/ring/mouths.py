# Bakes the talking mouths for Ratini's Ring: small patches laid over the art in assets/ring (half open, open). Run from the repo root.
# Out: assets/ring/mouths.webp, assets/ring/talkers.webp (faces for the caption box: shut, half, open) and js/ringmouths.js. If ringart changes, run it again.
import json,re,sys,numpy as np
from scipy import ndimage
from PIL import Image,ImageDraw,ImageFilter
src=open('js/ringart.js').read()
T={n:json.loads(re.search(r'export const '+n+r' = (\{.*?\n?\});',src,re.S).group(1)) for n in ('RATBOX','CAPVIEW')}
S={'RATBOX':Image.open('assets/ring/ratini_box.webp').convert('RGBA'),'CAPVIEW':Image.open('assets/ring/captain_views.webp').convert('RGBA')}
def cut(t,k): v=T[t][k]; return S[t].crop((v['x'],v['y'],v['x']+v['w'],v['y']+v['h']))
Q=4
def poly(size,pts,blur=0):
    m=Image.new('L',(size[0]*Q,size[1]*Q));ImageDraw.Draw(m).polygon([(x*Q,y*Q) for x,y in pts],fill=255); m=m.resize(size,3)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
def curve(p,n=60): # smooth line through points
    p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.linspace(0,t[-1],n)
    from scipy.interpolate import PchipInterpolator as I
    return [tuple(q) for q in np.c_[I(t,p[:,0])(u),I(t,p[:,1])(u)]]
OUT={}
def diff(name,base,frames):
    # keep only what changed
    A=[np.asarray(f).astype(int) for f in frames]; b=np.asarray(base).astype(int); ch=np.any([np.abs(a-b).sum(2)>6 for a in A],0); y,x=np.where(ch); box=(max(0,x.min()-1),max(0,y.min()-1),min(base.width,x.max()+2),min(base.height,y.max()+2)); OUT[name]=(box,[f.crop(box) for f in frames])

# --- the Captain from the side: the lower beak swings open on its hinge
def beak(k,line,low,ang=(11,21)):
    b=cut('CAPVIEW',k); L=curve(line); hinge=L[0]; jaw=L+list(reversed(curve(low))); out=[]
    white=b.copy(); m=poly(b.size,jaw,.6)
    # feathers where the lower beak was
    a=np.asarray(b).astype(float); fx,fy=low[len(low)//2]; col=a[int(fy)+7:int(fy)+13,int(fx)-10:int(fx)-2,:3].reshape(-1,3).mean(0); grow=poly(b.size,jaw,0).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)); alpha=b.getchannel('A')
    white.paste(Image.new('RGBA',b.size,(*[int(c) for c in col],255)),(0,0),grow); white.putalpha(alpha)
    piece=b.copy(); piece.putalpha(Image.fromarray((np.asarray(poly(b.size,jaw,.5)).astype(int)*np.asarray(alpha)//255).astype('uint8')))
    up=poly(b.size,L+[(L[-1][0]+3,L[-1][1]-60),(L[0][0]-30,L[0][1]-60),(L[0][0]-3,L[0][1])],.5) # everything above the lip line stays as painted
    for deg in ang:
        f=white.copy(); r=np.radians(deg); R=lambda p:(hinge[0]+(p[0]-hinge[0])*np.cos(r)-(p[1]-hinge[1])*np.sin(r),hinge[1]+(p[0]-hinge[0])*np.sin(r)+(p[1]-hinge[1])*np.cos(r))
        gap=L[:56]+list(reversed([R(p) for p in L[:50]])); g=Image.new('RGBA',b.size,(70,14,18,255)); f.paste(g,(0,0),poly(b.size,gap,.4))
        ti=[R(L[i]) for i in range(12,44)]; n=len(ti); tip=[(x+0.5,y-(deg/21)*7*np.sin(np.pi*i/(n-1))) for i,(x,y) in enumerate(ti)]; f.paste(Image.new('RGBA',b.size,(201,92,96,255)),(0,0),Image.fromarray(np.minimum(np.asarray(poly(b.size,ti+tip[::-1],.5)),np.asarray(poly(b.size,gap,.4)))))
        f.alpha_composite(piece.rotate(-deg,3,center=hinge)); f.paste(b,(0,0),up); f.putalpha(Image.fromarray(np.maximum(np.asarray(alpha),np.asarray(piece.rotate(-deg,3,center=hinge).getchannel('A'))))); out.append(f)
    diff('CAPVIEW '+k,b,out)
beak('guard',[(204,150),(210,154),(219,157),(230,163),(238,172),(242,177)],[(203,150),(207,165),(212,177),(219,184),(227,184),(235,179),(242,177)])
beak('jab',[(248,151),(255,157),(266,161),(276,168),(283,176),(286,179)],[(247,151),(250,165),(256,178),(262,186),(270,186),(279,181),(286,179)])
beak('body',[(292,142),(300,150),(309,155),(318,163),(324,172),(327,177)],[(291,142),(293,158),(297,171),(304,181),(312,181),(320,179),(327,177)])
# --- from the front: the lower beak drops out from under the upper one
def front(k,rim,d=(7,14)):
    b=cut('CAPVIEW',k); out=[]
    for q in d:
        f=b.copy(); R=curve(rim,80); low=[(x+(168-x)*0.06,y+q*np.sin(np.pi*i/79)**.7) for i,(x,y) in enumerate(R)]
        edge=[(x,y+3+5*np.sin(np.pi*i/79)) for i,(x,y) in enumerate(low)]
        f.paste(Image.new('RGBA',b.size,(120,60,14,255)),(0,0),poly(b.size,R+[(x,y+1.3) for x,y in edge][::-1],.6)); f.paste(Image.new('RGBA',b.size,(214,124,30,255)),(0,0),poly(b.size,R+edge[::-1],.5)); f.paste(Image.new('RGBA',b.size,(70,14,18,255)),(0,0),poly(b.size,R+low[::-1],.5))
        t=[(x,y) for x,y in low[26:54]]; f.paste(Image.new('RGBA',b.size,(201,92,96,255)),(0,0),poly(b.size,t+[(x,y-q*.42*np.sin(np.pi*i/27)) for i,(x,y) in enumerate(t)][::-1],.5)); f.putalpha(b.getchannel('A')); out.append(f)
    diff('CAPVIEW '+k,b,out)
front('Fguard',[(147,166),(153,178),(160,190),(167,196),(174,194),(182,185),(189,173),(193,162)])

# --- Ratini: he already has painted half open and open mouths in his punches. Same head, so lay them over the guard, behind the gloves
def eyes(k): v=T['RATBOX'][k]; return np.mean([((e[0]-v['ox'])*2,(e[1]-v['oy'])*2) for e in v['e']],0)
def best(b,o,s,box): # line the two heads up exactly on eyes and nose
    A=np.asarray(b.convert('L')).astype(float); B=np.asarray(o.convert('L')).astype(float); x0,y0,x1,y1=box; w=A[y0:y1,x0:x1]; c=(9e9,)
    for dy in range(-14,15):
        for dx in range(-14,15):
            sx,sy=int(round(s[0]))+dx,int(round(s[1]))+dy; q=B[y0+sy:y1+sy,x0+sx:x1+sx]
            if q.shape==w.shape: c=min(c,(np.abs(q-w).mean(),sx,sy))
    return c
def muzzle(k,parts,box,area,cutx=999):
    b=cut('RATBOX',k); a=np.asarray(b).astype(int); r,g,bl=a[...,0],a[...,1],a[...,2]; yy=np.arange(a.shape[0])[:,None]
    red=((r>70)&(r>1.9*g)&(r>1.7*bl)&(yy>area[0][1]+6))
    from scipy import ndimage as N
    lab,n=N.label(red); sz=N.sum(red,lab,range(1,n+1)); red=np.isin(lab,[i+1 for i,q in enumerate(sz) if q>900]); red=N.binary_fill_holes(N.binary_dilation(red,iterations=3)); keep=Image.fromarray((~red*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)); out=[]
    for p in parts:
        o=cut('RATBOX',p); e,sx,sy=best(b,o,eyes(p)-eyes(k),box); print(k,p,'fit',round(e,1),sx,sy); o=o.crop((sx,sy,sx+b.width,sy+b.height)); m=np.minimum(np.asarray(poly(b.size,area,2.5)),np.asarray(keep)); oa=np.asarray(o).astype(int); gl=N.binary_dilation((oa[...,0]>60)&(oa[...,0]>2.2*oa[...,1])&(oa[...,0]>1.9*oa[...,2])&(oa[...,0]<999)&(oa[...,1]<75)&(np.arange(b.width)[None,:]>cutx),iterations=4); gl=np.asarray(Image.fromarray((~gl*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))); m=np.minimum(np.minimum(m,np.asarray(o.getchannel('A'))),gl); f=b.copy(); f.paste(o,(0,0),Image.fromarray(m)); f.putalpha(Image.fromarray(np.maximum(np.asarray(b.getchannel('A')),m))); out.append(f)
    diff('RATBOX '+k,b,out)
muzzle('guard',['jab','swing'],(70,90,200,190),[(84,196),(120,184),(150,172),(196,172),(212,196),(206,222),(170,236),(110,236),(84,222)],188)
muzzle('Fguard',['Fpunch','Fpunch'],(120,90,280,190),[(150,184),(176,190),(200,190),(236,182),(262,176),(262,214),(236,236),(176,236),(152,214)])

# --- close-ups in the corner: the jaw drops, the upper teeth stay
def jaw(name,img,lip,chin,base,d,w=.26):
    a=np.asarray(img).astype(float); L=np.array(lip,float); x0,x1=int(L[0,0]),int(L[-1,0]); out=[]
    for q in d:
        o=a.copy(); cx=(x0+x1)/2
        for x in range(x0,x1+1):
            y=np.interp(x,L[:,0],L[:,1]); s=q*max(0,np.sin(np.pi*(x-x0)/(x1-x0)))**.9; Y=np.arange(int(y),base); 
            if s<.3: continue
            srcy=np.where(Y<chin+s,Y-s,chin+(Y-chin-s)*(base-chin)/(base-chin-s)); i=np.clip(np.floor(srcy).astype(int),0,a.shape[0]-2); fr=(srcy-i)[:,None]; v=a[i,x]*(1-fr)+a[i+1,x]*fr
            gap=np.clip(y+s-Y,0,1)[:,None]; dep=np.clip((Y-y)/max(s,1),0,1)[:,None]; tong=np.clip(1-((x-cx)/((x1-x0)*w))**2,0,1)**.5; ton=np.clip((dep[:,0]-(1-.38*tong))*s,0,1)[:,None]*(tong>0)
            dark=np.array([44,10,14,255.])*(.75+.25*dep)+[0,0,0,0]; dark[:,3]=255; dark=dark*(1-ton)+np.array([150,62,68,255.])*ton; o[Y,x]=v*(1-gap)+dark*gap
        f=Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA'); soft=f.filter(ImageFilter.GaussianBlur(1.1)); G=np.array(L.tolist()+[[x,y+q*max(0,np.sin(np.pi*(x-x0)/(x1-x0)))**.9] for x,y in L[::-1]]); f.paste(soft,(0,0),poly(img.size,[tuple(z) for z in G],1).filter(ImageFilter.MaxFilter(3))); out.append(f)
    diff(name,img,out)
rc=Image.open('assets/ring/ratini_corner.webp').convert('RGBA')
jaw('smug',rc,curve([(316,354),(338,378),(360,397),(388,403),(415,397),(441,377),(463,350)],150),432,474,(12,25))
jaw('mad',rc,[(1064,372),(1120,372),(1127,398),(1133,402),(1172,402),(1178,396),(1184,372),(1238,372)],436,474,(12,25))
# Petra is painted shouting: shut and half shut are that mouth pushed together
pt=Image.open('assets/ring/corner_petra.webp').convert('RGBA'); a=np.asarray(pt).astype(float); fr=[]
for q in (.42,.72):
    o=a.copy(); top=np.array([(128,226),(140,227),(152,229),(163,235),(172,243)],float); bot=np.array([(128,254),(134,259),(146,262),(158,258),(166,250),(172,244)],float)
    for x in range(129,172):
        t,b=np.interp(x,top[:,0],top[:,1]),np.interp(x,bot[:,0],bot[:,1]); 
        if b-t<2: continue
        e=min(1,(x-128)/5); z=1-(1-q)*e; end=290; Y=np.arange(int(np.ceil(t)),end); nb=t+(b-t)*z; lipw=7*min(1,(b-t)/12)  # the lower beak keeps its thickness
        sy=np.where(Y<nb-lipw,t+(Y-t)*(b-lipw-t)/max(nb-lipw-t,.5),np.where(Y<nb,b-(nb-Y),b+(Y-nb)*(end-b)/(end-nb))); i=np.clip(np.floor(sy).astype(int),0,a.shape[0]-2); f=(sy-i)[:,None]; o[Y,x]=a[i,x]*(1-f)+a[i+1,x]*f; k=(Y>=nb); sk=a[Y[k],174:181].mean(1)*[*([1-.10*(172-x)/44]*3),1]; w=np.clip((b+7-Y[k])/6,0,1)[:,None]; w=w*(a[Y[k],x,3:]>250); o[Y[k],x]=a[Y[k],x]*(1-w)+sk*w; o[Y[k],x,3]=a[Y[k],x,3]
    f=Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA'); f.paste(f.filter(ImageFilter.GaussianBlur(1)),(0,0),poly(pt.size,[(134,236),(170,238),(172,246),(160,266),(136,266)],1.5)); f.putalpha(pt.getchannel('A')); fr.append(f)
diff('petra',pt,fr)

tu=Image.open('assets/hi/npc_turtle.webp').convert('RGBA'); sp=Image.open('assets/faces/folkturtle.webp').convert('RGBA'); K=tu.width/106; RF=[]
for n in (1,2,3):
    c=np.asarray(sp.crop((n*212,0,n*212+212,124)).resize((round(46.49*K),round(27.19*K)),3)).astype(float); f=np.asarray(tu).astype(float); X,Y=round(18.03*K),round(62.69*K); h,w=c.shape[:2]; al=c[...,3:]/255; f[Y:Y+h,X:X+w]=c*al+f[Y:Y+h,X:X+w]*(1-al); f[...,3]=np.asarray(tu)[...,3]; RF.append(Image.fromarray(f.clip(0,255).astype('uint8'),'RGBA'))
diff('ref',tu,RF[1:])

# Petra at ringside and in the corner: her painted mouths (assets/faces/petra*.webp), only the beak itself
import json as _j
FD=_j.loads('{'+','.join(l.strip().rstrip(',') for l in open('js/facedata.js') if l.strip().startswith('"petra'))+'}')
PETS={'01':'hi/poses/petra/01_hands_on_hips_smirk','06':'hi/poses/petra/06_tap_temple_clever','12':'hi/poses/petra/12_surprised_gasp_back','18':'hi/poses/petra/18_beckon_daring_smirk','03':'poses/petra/03_decisive_point_call','09':'poses/petra/09_unimpressed_eye_roll'}; PB={}
for n,f in PETS.items():
    b=Image.open(f'assets/{f}.webp').convert('RGBA'); PB['petra'+n]=b; st=Image.open(f'assets/faces/petra{n}.webp').convert('RGBA'); F=FD['petra'+n]; k=3 if f.startswith('hi') else 1; mw,mh=F['mp']; x,y,w,h=[v*k for v in F['m']]; fr=[]
    c=[np.asarray(st.crop((i*mw,0,i*mw+mw,mh)).resize((round(w),round(h)),3)).astype(float) for i in (1,2,3)]
    for i in (1,2):
        d=np.abs(c[i][...,:3]-c[0][...,:3]).sum(2)*(np.minimum(c[i][...,3],c[0][...,3])>200); m=ndimage.binary_opening(d>45,iterations=k); lab,q=ndimage.label(ndimage.binary_dilation(m,iterations=2*k)); sz=ndimage.sum(m,lab,range(1,q+1)); m=ndimage.binary_fill_holes(lab==1+int(np.argmax(sz))); m=ndimage.gaussian_filter(ndimage.binary_dilation(m,iterations=k).astype(float),.7*k)[...,None]
        a=np.asarray(b).astype(float); X,Y=round(x),round(y); t=a[Y:Y+c[i].shape[0],X:X+c[i].shape[1]]; o=c[i][:t.shape[0],:t.shape[1]]; m=m[:t.shape[0],:t.shape[1]]*(o[...,3:]/255); t[...,:3]=t[...,:3]*(1-m)+o[...,:3]*m; fr.append(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA'))
    diff('petra'+n,b,fr)

# --- write the sheet
W=1200; x=y=row=0; pos={}; sheet=Image.new('RGBA',(W,3000))
for n,(box,fs) in OUT.items():
    w,h=fs[0].size; pos[n]={'at':[int(v) for v in box],'p':[]}
    for f in fs:
        if x+w>W: x=0;y+=row+2;row=0
        sheet.paste(f,(x,y)); pos[n]['p'].append([x,y]); x+=w+2; row=max(row,h)
sheet.crop((0,0,W,y+row)).save('assets/ring/mouths.webp',quality=90,method=6)
# --- faces for the caption box
C=220; tk=Image.new('RGBA',(C*3,C*5))
CL={'cockatoo_03':[52.64,55.2,93.13],'petra_01':[38.96,48.74,122.12],'socrates_06':[86.65,0,128.56]}
for r,(n,(bx,by,bs)) in enumerate(CL.items()):
    c=Image.open(f'assets/story/close_{n}.webp').convert('RGBA'); k=c.height/190; fs=[c.crop([round(v*k) for v in (bx,by,bx+bs,by+bs)])]; s=Image.open(f'assets/story/talk_{n}.webp').convert('RGBA'); fs+=[s.crop((i*640,0,i*640+640,640)) for i in (0,1)]
    for i,f in enumerate(fs): tk.paste(f.resize((C,C),3),(i*C,r*C))
e0=eyes('wind'); X,Y=(e0-[108,112]).round().astype(int); wd=cut('RATBOX','wind')
for i,k in enumerate(('wind','jab','swing')):
    f=wd.copy()
    if i: # only the muzzle changes, the rest of the head stays put
        _,sx,sy=best(wd,cut('RATBOX',k),eyes(k)-e0,(40,90,180,190)); o=cut('RATBOX',k); o=o.crop((sx,sy,sx+f.width,sy+f.height)); cx,cy=e0; m=poly(f.size,[(cx-46,cy+68),(cx-30,cy+58),(cx+10,cy+38),(cx+52,cy+38),(cx+66,cy+70),(cx+58,cy+106),(cx-8,cy+116),(cx-40,cy+98)],3)
        q=np.asarray(o).astype(int); red=(q[...,0]>110)&(q[...,1]<70)&(q[...,2]<75)&(np.arange(f.width)[None,:]>cx+48); from scipy import ndimage as N; red=N.binary_dilation(red,iterations=5); m=Image.fromarray(np.minimum(np.minimum(np.asarray(m),np.asarray(o.getchannel('A'))),(~red*255).astype('uint8'))).filter(ImageFilter.GaussianBlur(1)); f.paste(o,(0,0),m); f.putalpha(Image.fromarray(np.maximum(np.asarray(wd.getchannel('A')),np.minimum(np.asarray(m),np.asarray(o.getchannel('A'))))))
    tk.paste(f.crop((X,Y,X+250,Y+250)).resize((C,C),3),(i*C,3*C))
for i,f in enumerate(RF): tk.paste(f.crop((-4,0,212,216)).resize((C,C),3),(i*C,4*C))
tk.save('assets/ring/talkers.webp',quality=90,method=6)
open('js/ringmouths.js','w').write('// Made by tools/ring/mouths.py. at = the patch inside its picture, p = where the half open and the open mouth are in assets/ring/mouths.webp\nexport const MOUTHS = '+json.dumps(pos)+';\n')
if len(sys.argv)>1: # contact sheet to look at
    o=Image.new('RGB',(2000,2300),(90,110,140)); x=y=0
    for n,(box,fs) in OUT.items():
        base=cut(*n.split()) if ' ' in n else {'smug':rc,'mad':rc,'petra':pt,'ref':tu,**PB}[n]; cx,cy=(box[0]+box[2])//2,(box[1]+box[3])//2; R=max(75,(box[2]-box[0])*.75)
        for i in (-1,0,1):
            f=base.copy(); 
            if i>=0: f.paste(fs[i],box[:2])
            f=f.crop((int(cx-R),int(cy-R),int(cx+R),int(cy+R))).resize((220,220),3)
            if x+220>2000: x=0;y+=225
            o.paste(f,(x,y),f); x+=221
        x+=4
    y+=230; t=tk.resize((495,825),3); o.paste(t,(0,y),t); o.save(sys.argv[1])
