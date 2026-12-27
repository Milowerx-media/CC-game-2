import sys; exec(open('/home/claude/bossbuild.py').read().split("def build(")[0])
def key3(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32); H,W=a.shape[:2]; b=np.concatenate([a[8:26,20:-20].reshape(-1,3),a[-26:-8,20:-20].reshape(-1,3)]); bg=np.median(b,0); print('bg',bg)
    mgb=min(bg[0],bg[2])-bg[1]; mg=np.minimum(a[...,0],a[...,2])-a[...,1]
    if mgb>150:   # real magenta
        al=1-np.clip((mg-48)/(mgb-48-22),0,1); out=al<.03; reach=5
    else:         # Gemini's hot pink: by colour distance, only where it is connected or a real gap
        lab=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32); bl=cv2.cvtColor(np.uint8([[bg]]),cv2.COLOR_RGB2LAB).astype(np.float32)[0,0]; d=np.sqrt(((lab-bl)[...,1:]**2).sum(-1)+((lab-bl)[...,0]*.35)**2)
        core=(d<20).astype(np.uint8); k,l,st,_=cv2.connectedComponentsWithStats(core); ok=st[:,4]>14; ok[0]=False; out=ok[l]&(core>0); near=cv2.dilate(out.astype(np.uint8),np.ones((9,9),np.uint8))>0
        al=np.ones((H,W),np.float32); al[near]=np.clip((d[near]-16)/44,0,1); al[out]=0; reach=5
    al[:6]=0; al[-6:]=0; al[:,:6]=0; al[:,-6:]=0
    A=al[...,None]; c=np.where(A>.05,(a-bg*(1-A))/np.maximum(A,.05),a); c=np.clip(c,0,255)
    # leftover tint on the rim: borrow the colour from just inside
    inner=cv2.erode((al>.97).astype(np.uint8),np.ones((reach,reach),np.uint8)); rim=(al>0)&(inner==0); src=c.copy(); w=inner.astype(np.float32); s=src*w[...,None]
    for _ in range(26): s2=cv2.blur(s,(3,3)); w2=cv2.blur(w,(3,3)); s=np.where(w[...,None]>0,s,s2/np.maximum(w2,1e-6)[...,None]); w=np.where(w>0,1,(w2>0).astype(np.float32))
    lum=lambda z:z.mean(-1,keepdims=True)+1; q=s*np.clip(lum(c)/lum(s),.45,1.15); rim&=w>0; c[rim]=np.clip(q[rim],0,255); sp=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1]-70,0,None)*(al<1); c[...,0]-=sp; c[...,2]-=sp; al=np.clip((al-.18)/.72,0,1)
    return Image.fromarray(np.dstack([c,al*255]).clip(0,255).astype(np.uint8),'RGBA')
def cells3(im,n=8):
    a=np.asarray(im); k,l,st,c=cv2.connectedComponentsWithStats((a[...,3]>90).astype(np.uint8)); main=sorted(range(1,k),key=lambda i:-st[i,4])[:n]; H=a.shape[0]; rows=[sorted([i for i in main if (c[i][1]>H/2)==bool(r)],key=lambda i:c[i][0]) for r in(0,1)]; assert len(rows[0])==4,[len(r) for r in rows]
    own={i:i for i in main}
    for i in range(1,k):
        if i in own or st[i,4]<25: continue
        x,y,w,h=st[i,:4]; q=min((max(st[m,0]-x-w,x-st[m,0]-st[m,2],0)**2+max(st[m,1]-y-h,y-st[m,1]-st[m,3],0)**2,m) for m in main); own[i]=q[1] if q[0]<1600 else -1
    o=[]; BX=[]
    for m in sum(rows,[]):
        keep=cv2.dilate(np.isin(l,[i for i in own if own[i]==m]).astype(np.uint8),np.ones((5,5),np.uint8))>0; b=a.copy(); b[~keep,3]=0; q=Image.fromarray(b); bb=q.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); BX.append(bb); o.append(q.crop(bb))
    cells3.boxes=BX; return o
if __name__=='__main__':
    for n,i in zip(sys.argv[1::2],sys.argv[2::2]):
        C=cells3(key3(f(i))); print(n,[c.size for c in C]); Z=Image.new('RGB',(1900,760),(60,150,110))
        for j,c in enumerate(C): c.save(f'/tmp/{n}{j}.png'); Z.paste(c,(j%4*470,j//4*375),c)
        Z.save(f'/tmp/{n}_k.png')
