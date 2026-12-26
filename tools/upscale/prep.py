exec(open('/home/claude/cheer.py').read().split("CW,CH,SC,COLS=")[0].replace("sys.argv[1:]","[]"))
import os; os.makedirs('/home/claude/up/in',exist_ok=True)
def save(n,im):
    im=im.convert('RGBA'); p=Image.new('RGBA',(im.width+16+(-im.width)%4,im.height+16+(-im.height)%4)); p.paste(im,(8,8)); a=np.asarray(p).copy(); al=a[...,3]
    # spread the edge colours outward so no dark or pink fringe gets into the enlargement
    solid=al>200; rgb=a[...,:3].astype(np.float32)*solid[...,None]; w=solid.astype(np.float32); out=rgb.copy(); done=solid.copy()
    for _ in range(14):
        c=cv2.blur(out*done[...,None],(3,3)); q=cv2.blur(done.astype(np.float32),(3,3)); new=(~done)&(q>0); out[new]=(c/np.maximum(q,1e-6)[...,None])[new]; done|=new
    mid_=rgb[solid].mean(0); out[~done]=mid_
    out.round().clip(0,255).astype(np.uint8).tofile(f'/home/claude/up/in/{n}.rgb'); Image.fromarray(al).save(f'/home/claude/up/in/{n}_a.png'); M[n]=[p.width,p.height]
M={}
for s in ('boomer','lynx','wolf'):
    save('bad_'+s,Image.open('/home/claude/cc-tower/'+SH[s]).convert('RGBA').crop((256,0,512,256)))
    for g in range(3):
        if s in NAMES[g]:
            for p in ('fist','jump'): save(f'{p}_{s}',grid(key(f(P[p][g])),len(NAMES[g]))[NAMES[g].index(s)])
json.dump(M,open('/home/claude/up/in/m.json','w')); print(M)
