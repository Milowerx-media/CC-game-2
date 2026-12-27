# The posters carry their number in the picture. This repaints the number plate for the 11 level order.
import cv2,numpy as np; from PIL import Image,ImageDraw,ImageFont,ImageFilter
SRC='/tmp/fnt/'; OUT='/home/claude/cc-tower/assets/cards/'
# text box on a 1280 wide picture, new number, colours top/mid/bottom, edge colour, glow
B={3:((549,51,731,91),4,[(150,255,255),(90,235,250),(60,200,225)],(8,40,60),(40,220,255)),4:((567,51,713,81),5,[(255,236,170),(226,178,84),(168,112,44)],(52,30,12),None),5:((569,45,711,78),7,[(250,250,250),(205,205,208),(150,148,150)],(50,8,8),None),
6:((571,72,709,99),8,[(214,255,130),(172,226,72),(120,176,44)],(12,34,10),None),7:((569,57,711,90),10,[(255,240,170),(232,190,84),(176,124,40)],(40,36,16),None),8:((597,37,683,62),11,None,None,None)}
def lay(sz,s,font,cx,cy,maxw):
    while True:
        F=ImageFont.truetype(font,sz); b=F.getbbox(s)
        if b[2]-b[0]<=maxw: return F,(cx-(b[2]+b[0])/2,cy-(b[3]+b[1])/2),b
        sz-=1
for n,(bx,new,col,edge,glow) in B.items():
    im=Image.open(f'{SRC}level_{n}.webp').convert('RGB'); k=im.width/1280; a=np.asarray(im).copy(); x0,y0,x1,y1=[int(v*k) for v in bx]
    # find the letters inside the box
    pad=int(3*k); R=a[y0-pad:y1+pad,x0-pad:x1+pad]; g=cv2.cvtColor(R,cv2.COLOR_RGB2GRAY).astype(int); bg=np.percentile(g,25 if n!=5 else 30); m=((g>bg+38)|(g<bg-30)).astype(np.uint8)*255 if n!=3 else ((R[...,2].astype(int)>120)).astype(np.uint8)*255
    m=cv2.dilate(m,np.ones((int(5*k),int(5*k)),np.uint8)); M=np.zeros(a.shape[:2],np.uint8); M[y0-pad:y1+pad,x0-pad:x1+pad]=m
    if n==3: M=cv2.dilate(M,np.ones((9,9),np.uint8))
    clean=cv2.inpaint(a,M,5,cv2.INPAINT_TELEA); im=Image.fromarray(clean).convert('RGBA'); 
    if col is None: col,edge=[(255,226,150)]*3,(52,20,16)
    s=f'LEVEL {new}'; F,(tx,ty),b=lay(int((y1-y0)*1.42),s,'/tmp/fnt/bebas.ttf',(x0+x1)/2,(y0+y1)/2,(x1-x0)*1.12)
    L=Image.new('L',im.size,0); ImageDraw.Draw(L).text((tx,ty),s,fill=255,font=F,stroke_width=1); 
    E=Image.new('L',im.size,0); ImageDraw.Draw(E).text((tx,ty+1.5*k),s,fill=255,font=F,stroke_width=max(2,int(2.2*k)))
    if glow: G=Image.new('RGBA',im.size,glow+(0,)); G.putalpha(E.filter(ImageFilter.GaussianBlur(9*k)).point(lambda v:int(v*.8))); im.alpha_composite(G)
    D=Image.new('RGBA',im.size,edge+(0,)); D.putalpha(E.filter(ImageFilter.GaussianBlur(.6*k)).point(lambda v:int(v*.85))); im.alpha_composite(D)
    top,bot=ty+b[1],ty+b[3]; yy=np.clip((np.arange(im.height)-top)/(bot-top),0,1); c=np.array(col,float); grad=np.stack([np.interp(yy,[0,.5,1],c[:,i]) for i in range(3)],-1)[:,None,:].repeat(im.width,1); rng=np.random.default_rng(1); noise=cv2.GaussianBlur(rng.normal(0,1,(im.height,im.width)).astype(np.float32),(0,0),1.2)*22; 
    T=Image.fromarray(np.dstack([(grad+noise[...,None]*(n not in(3,8))).clip(0,255),np.asarray(L)]).astype(np.uint8),'RGBA'); im.alpha_composite(T); im.convert('RGB').save(f'{OUT}level_{n}.webp',quality=90,method=5)
S=Image.new('RGB',(1300,700))
for i in range(3,9): q=Image.open(f'{OUT}level_{i}.webp'); k=q.width/1280; S.paste(q.crop((int(440*k),int(20*k),int(840*k),int(160*k))).resize((640,224)),((i-3)%2*650,(i-3)//2*230))
S.save('/tmp/c.jpg')
