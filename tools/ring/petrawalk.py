# Petra strolling, from her walk sheet in the game, with the blaster taken out of her hands. Out: assets/ring/petra_walk.webp (6 steps, looking right; feet at 1/2 width, 820/840 height)
import numpy as np,cv2,sys
from PIL import Image,ImageDraw
S=Image.open('assets/hi/petra_side_sheet.webp').convert('RGBA'); FW,FH=800,840; fr=[]
A0=np.asarray(S.crop((0,0,FW,FH))); face=cv2.cvtColor(A0[180:285,350:480,:3],cv2.COLOR_RGB2GRAY)
def mask(pts,dx,dy): m=np.zeros((FH,FW),'uint8'); cv2.fillPoly(m,[(np.array(pts)+[dx,dy]).astype('int32')],255); return m
for i in range(6):
    a=np.asarray(S.crop((i*FW,0,i*FW+FW,FH))).copy(); q=cv2.matchTemplate(cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2GRAY),face,cv2.TM_CCOEFF_NORMED); _,sc,_,(x,y)=cv2.minMaxLoc(q); dx,dy=x-350,y-180
    f=a.astype(int); r,g,b=f[...,0],f[...,1],f[...,2]; skin=((r>150)&(r>b+25)&(r>g+20))
    zone=mask([(388,365),(470,318),(720,318),(720,470),(462,470),(462,408),(388,408)],dx,dy)>0            # everything the blaster and the far arm take up
    hand=mask([(452,404),(478,396),(500,400),(507,412),(500,430),(478,436),(452,438)],dx,dy)>0            # her near hand stays, without the trigger finger
    torso=mask([(388,360),(440,322),(452,330),(463,352),(470,380),(470,408),(388,410)],dx,dy)>0; hip=mask([(440,436),(474,436),(474,470),(440,470)],dx,dy)>0
    green=(g>r*1.12)&(g>b*1.12); keep=(hand&(skin|green))|(torso&green&~cv2.erode((torso&~green).astype('uint8'),np.ones((3,3))).astype(bool)); belt=hip&(f[...,3]>0)&~((abs(r-g)<16)&(abs(g-b)<22)&(r>45))
    o=a.copy(); gone=zone&~(hand&skin)&~belt; o[gone&~torso]=0
    hole=cv2.dilate((torso&~green&~(hand&skin)).astype('uint8'),np.ones((7,7)))*torso.astype('uint8')*(~(hand&skin)).astype('uint8')
    rgb=o[...,:3].copy(); ref=a[...,:3][green&(mask([(375,330),(420,340),(420,362),(385,400)],dx,dy)>0)]; yy,xx=np.mgrid[0:FH,0:FW]; base=np.median(ref,0); shade=np.clip(1.06-.0028*(xx-dx-388)-.0016*(yy-dy-360),.72,1.1)[...,None]
    soft=cv2.GaussianBlur((hole*255).astype('uint8'),(0,0),1.6)[...,None]/255.*torso[...,None]; rgb=(rgb*(1-soft)+base*shade*soft).clip(0,255).astype('uint8'); o[...,:3]=np.where(torso[...,None],rgb,o[...,:3]); o[...,3]=np.where(torso&(hole>0),255,o[...,3])
    o[(mask([(473,433),(530,433),(530,485),(473,485)],dx,dy)>0)&~skin]=0 # last bits of the grip
    n,lab,st,_=cv2.connectedComponentsWithStats((o[...,3]>60).astype('uint8')); k=1+int(np.argmax(st[1:,4])); o[cv2.dilate((lab==k).astype('uint8'),np.ones((3,3)))==0]=0
    al=cv2.GaussianBlur(o[...,3],(0,0),.9); edge=cv2.dilate((gone&~torso).astype('uint8'),np.ones((5,5)))>0; o[...,3]=np.where(edge,np.minimum(o[...,3],al),o[...,3]); fr.append(Image.fromarray(o,'RGBA')); print(i,round(sc,3),dx,dy)
w,h=400,420; sh=Image.new('RGBA',(w*6,h))
for i,f in enumerate(fr): sh.paste(f.resize((w,h),3),(i*w,0))
sh.save('assets/ring/petra_walk.webp',quality=90,method=6)
if len(sys.argv)>1:
    o=Image.new('RGB',(1800,1000),(40,34,34))
    for i in range(3): k=fr[i].crop((230,40,730,540)).resize((600,600),3); o.paste(k,(i*600,0),k)
    k=sh.resize((1800,315),3); o.paste(k,(0,640),k); o.save(sys.argv[1])
