"""Repaints the level number on the title cards (order of v3.0.65: 14 levels). Run from the game folder with the cards as they were in v3.0.64.
Needs /tmp/fnt/bebas.ttf (Bebas Neue, open font). To renumber again: change NEW, and the boxes still fit."""
import cv2,numpy as np,sys; from PIL import Image,ImageDraw,ImageFont,ImageFilter
D='assets/cards/';OUT=sys.argv[1] if len(sys.argv)>1 else D
# file: crop it was measured in (fractions), box of the letters inside a 490 wide view of that crop, new number, colours top/mid/bottom, edge, glow, flat plate?
C={'level_3':((.4,.06,.62),(100,4,345,90),5,[(150,255,255),(90,235,250),(60,200,225)],(8,40,60),(40,220,255),0),
'level_4':((.4,.06,.62),(130,8,318,74),6,[(255,236,170),(226,178,84),(168,112,44)],(52,30,12),None,0),
'level_5':((.4,.05,.62),(120,8,324,80),8,[(250,250,250),(205,205,208),(150,148,150)],(50,8,8),None,0),
'level_6':((.4,.08,.62),(142,16,306,78),9,[(214,255,130),(172,226,72),(120,176,44)],(12,34,10),None,0),
'level_7':((.4,.06,.62),(104,16,340,90),12,[(255,240,170),(232,190,84),(176,124,40)],(40,36,16),None,0),
'level_8':((.42,.03,.58),(122,28,366,104),13,[(255,226,150)]*3,(52,20,16),None,1),
'level_grounded':((.4,.02,.6),(152,28,338,94),11,[(255,226,150)]*3,(52,20,16),None,1),
'level_grounded_b':((.4,.02,.6),(152,28,338,94),11,[(255,226,150)]*3,(52,20,16),None,1),
'level_showdown':((.42,.66,.58),(124,56,366,130),14,[(255,226,150)]*3,(42,14,10),None,1)}
for n,((fx,fy,fx2),bx,new,col,edge,glow,flat) in C.items():
    im=Image.open(f'{D}{n}.webp').convert('RGB');W,H=im.size;q=(fx2-fx)*W/490;x0,x1=[int(fx*W+v*q) for v in bx[::2]];y0,y1=[int(fy*H+v*q) for v in bx[1::2]];k=W/1280;a=np.asarray(im).copy();R=a[y0:y1,x0:x1]
    if flat: a[y0:y1,x0:x1]=np.median(np.concatenate([R[:2].reshape(-1,3),R[-2:].reshape(-1,3)]),0)
    else:
        g=cv2.cvtColor(R,cv2.COLOR_RGB2GRAY).astype(int);bg=np.median(np.concatenate([g[:,:3].ravel(),g[:,-3:].ravel(),g[:2].ravel(),g[-2:].ravel()]));m=((R[...,2].astype(int)>95) if n=='level_3' else (g>bg+30)).astype(np.uint8)
        m=cv2.dilate(m,np.ones((int(7*k)|1,)*2,np.uint8));M=np.zeros(a.shape[:2],np.uint8);M[y0:y1,x0:x1]=m*255
        if n=='level_3': M[y0:y1,x0:x1]=255
        a=cv2.inpaint(a,M,5,cv2.INPAINT_TELEA)
    im=Image.fromarray(a).convert('RGBA');s=f'LEVEL {new}';cx,cy=(x0+x1)/2,(y0+y1)/2;sz=int((y1-y0)*(1.13 if not flat else 1.08))
    while True:
        F=ImageFont.truetype('/tmp/fnt/bebas.ttf',sz);b=F.getbbox(s)
        if b[2]-b[0]<=(x1-x0)*1.06: break
        sz-=1
    tx,ty=cx-(b[2]+b[0])/2,cy-(b[3]+b[1])/2;L=Image.new('L',im.size,0);ImageDraw.Draw(L).text((tx,ty),s,fill=255,font=F,stroke_width=1);E=Image.new('L',im.size,0);ImageDraw.Draw(E).text((tx,ty+1.5*k),s,fill=255,font=F,stroke_width=max(2,int(2.2*k)))
    if glow: G=Image.new('RGBA',im.size,glow+(0,));G.putalpha(E.filter(ImageFilter.GaussianBlur(9*k)).point(lambda v:int(v*.8)));im.alpha_composite(G)
    if not flat: S=Image.new('RGBA',im.size,edge+(0,));S.putalpha(E.filter(ImageFilter.GaussianBlur(.6*k)).point(lambda v:int(v*.85)));im.alpha_composite(S)
    top,bot=ty+b[1],ty+b[3];yy=np.clip((np.arange(H)-top)/(bot-top),0,1);c=np.array(col,float);gr=np.stack([np.interp(yy,[0,.5,1],c[:,i]) for i in range(3)],-1)[:,None,:].repeat(W,1);no=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32),(0,0),1.2)*(0 if flat or n=='level_3' else 22)
    im.alpha_composite(Image.fromarray(np.dstack([(gr+no[...,None]).clip(0,255),np.asarray(L)]).astype(np.uint8),'RGBA'));im.convert('RGB').save(f'{OUT}{n}.webp',quality=94,method=5)
