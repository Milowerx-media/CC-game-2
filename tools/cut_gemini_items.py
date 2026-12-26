exec(open('/home/claude/bossbuild.py').read().split("def build(")[0])
T='/home/claude/cc-tower/assets/'
def cut(im,box): c=im.crop(box); return c.crop(c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
def biggest(c,keep=2,minfrac=.004):
    a=np.asarray(c).copy(); k,l,st,_=cv2.connectedComponentsWithStats((a[...,3]>50).astype(np.uint8)); A=a.shape[0]*a.shape[1]
    for i in range(1,k):
        if st[i,4]<A*minfrac: a[l==i,3]=0
    return Image.fromarray(a)
it=key(f('vf4qd2'))
sq={}
for n,b in dict(bazooka=(20,70,500,360),flamethrower=(510,70,990,360),repulsor_core=(1020,60,1340,370),bobby_pins=(60,410,440,775),medkit_pack=(520,455,910,745),energy_cell=(1000,450,1360,740)).items():
    c=biggest(cut(it,b)); c=c.crop(c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox()); s=246/max(c.size); c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS); o=Image.new('RGBA',(256,256)); o.paste(c,((256-c.width)//2,(256-c.height)//2)); sq[n]=o
for n in('bazooka','flamethrower','repulsor_core','bobby_pins'): sq[n].save(T+f'items/{n}.png')
cr=key(f('tdrzuw')); S=Image.new('RGBA',(5*160,160))
for i,b in enumerate([(140,50,480,390),(540,50,880,390),(945,50,1285,390),(340,420,680,755),(745,420,1080,755)]):
    c=biggest(cut(cr,b),minfrac=.05); c=c.crop(c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox()); print(c.size); S.paste(c.resize((160,160),Image.LANCZOS),(i*160,0))
S.save(T+'crates.webp',quality=92,method=6)
w=np.asarray(f('hvtbl4')).astype(np.float32); O=[]
for cx in (180,535,889,1242):
    x0=cx-172; c=np.zeros((730,344,3),np.float32); a,b=max(3,x0),min(1418,x0+344); c[:,a-x0:b-x0]=w[66:796,a:b]
    c=np.clip(c-14,0,255); lum=c.max(-1); al=np.clip(lum/255*1.35,0,1)**.85; col=np.clip(c/np.maximum(al,.02)[...,None]*1.06,0,255)
    e=np.minimum(np.arange(344),343-np.arange(344)); al*=np.clip(e/34,0,1)[None]; al*=np.clip(np.arange(730)/12,0,1)[:,None]
    O.append(Image.fromarray(np.dstack([col,al*255]).astype(np.uint8),'RGBA').convert('RGBa').resize((230,488),Image.LANCZOS).convert('RGBA'))
W=Image.new('RGBA',(920,488)); [W.paste(o,(i*230,0)) for i,o in enumerate(O)]; W.save(T+'hydrant_water.webp',quality=88,method=6)
z=Image.new('RGB',(1300,900),(96,104,98)); [z.paste(sq[n].resize((200,200)),(j*205,0),sq[n].resize((200,200))) for j,n in enumerate(sq)]; z.paste(S,(0,210),S); z.paste(W,(0,385),W); z.save('/tmp/g3.jpg')
