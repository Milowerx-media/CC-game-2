import cv2,numpy as np,glob,os,sys
from PIL import Image
G=''+__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))+'/art-source/undersea/';O='/tmp/undersea_cut/'
LAMP=None
def cut(p,tol,hole=400,label=False,holetol=None):
    a=np.asarray(Image.open(p).convert('RGB')).astype(np.int32)
    if label: # the painted name underneath goes
        a=a.copy();a[int(a.shape[0]*.79):]=255
    H,W=a.shape[:2];bg=np.median(np.concatenate([a[:20].reshape(-1,3),a[:,:20].reshape(-1,3),a[:,-20:].reshape(-1,3)]),0)
    d=np.abs(a-bg).max(-1);f=a.astype(np.uint8);b3=cv2.GaussianBlur(f,(0,0),1).astype(np.int32);db=np.abs(b3-bg).max(-1)
    if LAMP: # painted light around a lamp: out, the game draws its own
        x,y,r,k=LAMP;Y,X=np.mgrid[:H,:W];q=np.hypot(X-x,Y-y);d=np.where((q<r)&(q>k)&(a.min(-1)>120)&(a[...,2]>205),0,d);db=np.where((q<r)&(q>k)&(a.min(-1)>120)&(a[...,2]>205),0,db)
    near=((d<tol)&(db<tol)).astype(np.uint8);n,l,s,c=cv2.connectedComponentsWithStats(near,connectivity=4)
    edge=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0};B=np.isin(l,list(edge))
    ht=holetol or tol*.5
    for i in range(1,n):
        if i in edge or s[i,4]<hole: continue
        m=l==i
        if np.abs(a[m].mean(0)-bg).max()<ht and a[m].std(0).max()<(9 if hole<100 else 3.5): B|=m
    F=(~B).astype(np.uint8);n,l,s,c=cv2.connectedComponentsWithStats(F);big=s[1:,4].max();F=np.isin(l,[i for i in range(1,n) if s[i,4]>max(60,big*(.02 if hole>100 else .0006))])
    A=cv2.GaussianBlur(cv2.erode(F.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)
    # colour of the edge comes from just inside, so no pale rim
    ins=cv2.erode(F.astype(np.uint8),np.ones((7,7),np.uint8)).astype(np.float32);w=cv2.GaussianBlur(ins,(0,0),4);q=cv2.GaussianBlur(a.astype(np.float32)*ins[...,None],(0,0),4)/np.maximum(w,1e-4)[...,None]
    rim=np.clip(1-cv2.GaussianBlur(cv2.erode(F.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1),0,1)[...,None]*(w>.02)[...,None]
    c=a*(1-rim)+q*rim
    return np.dstack([c,A*255]).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    for d,tol in (('orca',9),('creatures',9),('captain',5),('petra',9)):
        os.makedirs(O+d,exist_ok=True)
        for p in sorted(glob.glob(G+d+'/*')):
            n=os.path.basename(p)[:-5];LAMP={'abyssal_guppy':(787,357,90,24),'angler_brute':(770,408,110,28)}.get(os.path.basename(p)[:-5])
            n=os.path.basename(p)[:-5];im=cut(p,(11 if n=='punch' else 7) if d=='captain' else tol,hole=30 if d=='creatures' else 400,holetol=16 if d=='creatures' else None,label=d=='creatures' and Image.open(p).height==1152)
            Image.fromarray(im).save(O+d+'/'+n+'.png',compress_level=1)
