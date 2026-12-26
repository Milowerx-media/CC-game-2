# Hero poses with both feet in exactly the same place, so somebody can change pose without sliding around.
# Reads assets/poses/<hero>, bends only the legs (belt to ankles) and writes assets/poses/planted/<hero>_<n>.webp plus js/planted.js.
# Everybody is already turned the way he stands in the war room, so these are never flipped.
import numpy as np,cv2,glob,json,re,os
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC=open('js/poses.js').read()
WANT={'cockatoo':(1,['03','17','09','12','16','20','02','15']),'socrates':(1,['01','03','06','10']),'petra':(-1,['01','06','09','18','03']),'betto':(-1,['20','10','09','15'])}  # first one is the stance everybody else copies
FACE={'cockatoo':{'09':-1},'petra':{'09':-1,'06':-1,'03':-1},'socrates':{'03':1},'betto':{'10':-1}}
def info(h,n):
    blk=re.search(r'\n  '+h+r': \{(.*?)\n  \}',SRC,re.S)[1]; m=re.search(r'"'+n+r'": \{ f: "[^"]+", face: (-?1)(?:, line: (\[\[.*?\]\]), chin: (\[.*?\]))?',blk)
    return (int(m[1]),json.loads(m[2]) if m[2] else None,json.loads(m[3]) if m[3] else None) if m else (FACE[h].get(n,1),None,None)
def feet(a):
    H,W=a.shape[:2]; al=(a[...,3]>120).astype(np.uint8)
    for cut in (.955,.945,.935,.925,.965,.915):
        k,l,st,c=cv2.connectedComponentsWithStats(al[int(H*cut):]); f=sorted([(st[i,0]+st[i,2]/2,st[i,1]+st[i,3]+int(H*cut)) for i in range(1,k) if st[i,4]>18 and st[i,2]>10])
        if len(f)==2: return [(float(x),float(y)) for x,y in f]
    raise SystemExit(('feet',f))
PAD=70; os.makedirs('assets/poses/planted',exist_ok=True); out={}
for h,(way,ns) in WANT.items():
    base=None; out[h]={}
    for n in ns:
        a=np.asarray(Image.open(glob.glob(f'assets/poses/{h}/{n}_*')[0]).convert('RGBA')); face,line,chin=info(h,n); H,W=a.shape[:2]
        if face!=way:
            a=a[:,::-1]; line=[[W-x,y] for x,y in reversed(line)] if line else None; chin=[W-chin[0],chin[1]] if chin else None
        f=feet(a)
        if base is None: base=dict(f=f,H=H); CW=460; CH=400; ax=CW/2; ay=CH-10; mid=(f[0][0]+f[1][0])/2; low=max(f[0][1],f[1][1]); T=[(x-mid+ax,y-low+ay) for x,y in f]
        mx=(f[0][0]+f[1][0])/2; ly=max(f[0][1],f[1][1]); ox=ax-mx; oy=ay-ly  # the whole drawing first
        S=[(T[i][0]-(f[i][0]+ox),T[i][1]-(f[i][1]+oy)) for i in (0,1)]        # then what each foot still needs
        yy,xx=np.mgrid[:CH,:CW].astype(np.float32); belt=oy+H*.70; ank=oy+H*.90; w=np.clip((yy-belt)/(ank-belt),0,1); w=w*w*(3-2*w)
        x0,x1=T[0][0],T[1][0]; t=np.clip((xx-x0)/(x1-x0),0,1); t=t*t*(3-2*t); dx=(S[0][0]*(1-t)+S[1][0]*t)*w; dy=(S[0][1]*(1-t)+S[1][1]*t)*w
        p=a.astype(np.float32).copy(); p[...,:3]*=p[...,3:]/255; q=cv2.remap(p,xx-ox-dx,yy-oy-dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT); al=np.clip(q[...,3:],0,255); q=np.dstack([np.clip(q[...,:3]*255/np.maximum(al,1),0,255),al]).astype(np.uint8)
        Image.fromarray(q).save(f'assets/poses/planted/{h}_{n}.webp',quality=92,method=6); r=lambda v:round(float(v),1)
        e={} 
        if line: e={'line':[[r(x+ox),r(y+oy)] for x,y in line],'chin':[r(chin[0]+ox),r(chin[1]+oy)]}
        out[h][n]=e; g=feet(q[...,:]) ; print(h,n,'moved',[tuple(round(v,1) for v in s) for s in S],'off by',[(round(g[i][0]-T[i][0],1),round(g[i][1]-T[i][1],1)) for i in (0,1)])
open('js/planted.js','w').write('// Written by tools/plant_feet.py. Don\'t edit by hand. Mouths are in pixels of assets/poses/planted/<hero>_<n>.webp (460 x 400, feet at 230, 390).\nexport const PLANTED = '+json.dumps(out)+';\n')
