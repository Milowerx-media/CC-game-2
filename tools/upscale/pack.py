import numpy as np, json, cv2, re; from PIL import Image, ImageFilter
M=json.load(open('in/m.json')); T='/home/claude/cc-tower/'
def big(n):
    w,h=M[n]; rgb=np.fromfile(f'in/{n}.out',np.uint8).reshape(h*4,w*4,3)
    al=cv2.imread(f'in/{n}_a.png',0); a=cv2.resize(cv2.GaussianBlur(al,(0,0),1.3).astype(np.float32),(w*4,h*4),interpolation=cv2.INTER_CUBIC); a=np.clip((a-150)*2.6+128,0,255) # smooth, crisp edge, a hair inside the old one
    if not n.startswith('bad'): # magenta left over from the cutout: pull it back to a neutral dark, near the outline only
        c=rgb.astype(np.float32); d=cv2.distanceTransform((a>100).astype(np.uint8),cv2.DIST_L2,5); q=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,None)*np.clip((34-d)/14,0,1); c[...,0]-=q; c[...,2]-=q; rgb=c.clip(0,255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb,a.astype(np.uint8)]),'RGBA')
def shrink(im,sz): return im.convert('RGBa').resize(sz,Image.LANCZOS).convert('RGBA')
bb=lambda im:im.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox()
CH=["armadillo","badger2","barkington","boomer","buzzard","cricket","drill","ferret","grease","hound","lynx","mole","mongrel","newt","pigeon","pollen","saboteur","scout","static","tarantula","tire","toad","tomcat","tortoise","welder","wolf"]
S=Image.open(T+'assets/freed_cheer.webp').convert('RGBA'); K=2.7; cw,ch=round(224*K),round(240*K); W,H=640*3,640+ch
O=Image.new('RGBA',(W,H))
for i,s in enumerate(('boomer','lynx','wolf')):
    b=big('bad_'+s).crop((32,32,32+1024,32+1024)); O.paste(shrink(b,(640,640)),(640*i,0))
O2=Image.new('RGBA',(cw*6,ch))
for i,s in enumerate(('boomer','lynx','wolf')):
    for j,p in enumerate(('fist','jump')):
        n=CH.index(s)*6+j; c=S.crop(((n%16)*224,n//16*240,(n%16)*224+224,n//16*240+240)); x0,y0,x1,y1=bb(c); b=big(f'{p}_{s}'); b=b.crop(bb(b))
        O2.paste(shrink(b,(round((x1-x0)*K),round((y1-y0)*K))),(cw*(i*2+j)+round(x0*K),round(y0*K)))
o=T+'assets/story/'
O.crop((0,0,1920,640)).save(o+'thugs_big.webp',quality=90,method=6,alpha_quality=95); O2.save(o+'thugs_free_big.webp',quality=90,method=6,alpha_quality=95); print(O2.size,cw,ch)
