# Cuts the full body Blackpaw pose sheets (5 across) into assets/poses/blackpaw. dogcut.py <first number> <capture id> [y]
import sys; exec(open('/home/claude/bossbuild.py').read().split("def mid(")[0])
import glob,os
O='/home/claude/cc-tower/assets/poses/blackpaw/'
SPLIT={'3453ce77':[[(577,0),(577,322),(528,328),(524,380),(562,398),(578,410),(578,800)],[(853,0),(853,800)]],'11287065':[[(572,0),(572,800)],[(856,0),(856,800)]]}
def cut(first,cid,N=5,H=640):
    src=f(cid); src=src.resize((src.width*2,src.height*2),Image.LANCZOS) if src.width<1500 else src; im=key(src); a=np.asarray(im).copy()
    for pts in SPLIT.get(cid,[]):  # where two dogs touch, cut along this line (pixels of the capture)
        m=np.zeros(a.shape[:2],np.uint8); cv2.polylines(m,[np.array(pts,np.int32)*2],False,1,3); a[m>0,3]=0
    k,l,st,c=cv2.connectedComponentsWithStats((a[...,3]>50).astype(np.uint8))
    big=sorted(sorted(range(1,k),key=lambda i:-st[i,4])[:N],key=lambda i:c[i][0]); assert st[big[-1],4]>9000; print([st[i].tolist() for i in big])
    hs=sorted(st[i,3] for i in big); s=H/hs[N//2]
    for n,i in enumerate(big):
        keep=l==i; b=a.copy(); b[~(cv2.dilate(keep.astype(np.uint8),np.ones((3,3),np.uint8))>0),3]=0; g=Image.fromarray(b); g=g.crop(g.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
        q=np.asarray(g).copy(); al=np.pad(q[...,3],3); al=cv2.GaussianBlur(cv2.erode(al,np.ones((3,3),np.uint8)),(0,0),.7)[3:-3,3:-3]; q[...,3]=al; g=Image.fromarray(q)
        g=g.resize((round(g.width*s),round(g.height*s)),Image.LANCZOS); old=glob.glob(O+f'{first+n:02d}_*.webp')[0]; g.save(old,quality=90,method=6); print(os.path.basename(old),g.size,os.path.getsize(old)//1024)
if __name__=='__main__': cut(int(sys.argv[1]),sys.argv[2],int((sys.argv+[5])[3]))
