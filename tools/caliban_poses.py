import cv2,numpy as np; from PIL import Image
D='/home/claude/cc-tower/assets/'; W,H=470,360; OX,OY=56,30
def put(im,dx,dy): o=Image.new('RGBA',(W,H)); o.paste(im,(OX+dx,OY+dy)); return np.asarray(o).astype(np.float32)
c=Image.open(D+'caliban_hover_chair.png').convert('RGBA'); f=Image.open(D+'caliban_hover_fire.png').convert('RGBA'); f=f.resize((int(f.width*325/378),325),Image.LANCZOS)
C=put(c,0,0); F=put(f,-8,0)
# F2: the shouting face without the emblem firing. The top of the chair comes from the calm picture.
yy,xx=np.mgrid[:H,:W].astype(np.float32); m=np.clip((OY+52-yy)/10,0,1)[...,None]; F2=F*(1-m)+C*m
poly=np.array([(166,84),(180,50),(196,62),(222,64),(243,55),(247,78),(262,112),(258,135),(280,143),(318,140),(318,190),(240,192),(236,216),(172,216),(150,200),(170,165),(150,152),(125,162),(112,200),(83,190),(75,160),(92,108),(120,92),(152,84)],np.int32)
def cut(P,dx):
    k=np.zeros((H,W),np.uint8); cv2.fillPoly(k,[poly+np.array([OX+dx,OY+(2 if dx else 0)])],255); soft=cv2.GaussianBlur(k,(5,5),0).astype(np.float32)/255
    big=cv2.dilate(k,np.ones((7,7),np.uint8)); bgr=cv2.inpaint(P[...,:3].clip(0,255).astype(np.uint8),big,5,cv2.INPAINT_TELEA).astype(np.float32)
    # behind him: only chair, never empty air. Where the chair ends the hole stays see-through.
    a=P[...,3].copy(); chair=np.zeros((H,W),np.uint8); cv2.fillPoly(chair,[np.array([(110,2),(150,50),(182,120),(262,190),(275,205),(60,200),(60,60)],np.int32)+np.array([OX,OY])],255); a=np.where(big>0,np.minimum(P[...,3],cv2.GaussianBlur(chair,(5,5),0)),a)
    fig=P.copy(); fig[...,3]=P[...,3]*soft; return np.dstack([bgr,a]),fig
def pose(P,dx,ang,tx,ty,breath=0):
    bg,fig=cut(P,dx); w=np.clip((OY+198-yy)/72,0,1); w=w*w*(3-2*w); w*=np.clip((OX+286-xx)/26,0,1); px,py=OX+185+dx,OY+175; t=np.radians(ang)
    # where each output pixel comes from
    X=xx-px-tx; Y=yy-py-ty; sx=px+np.cos(t)*X+np.sin(t)*Y; sy=py-np.sin(t)*X+np.cos(t)*Y; mx=xx+(sx-xx)*w; my=yy+(sy-yy)*w+breath*w
    pre=fig.copy(); pre[...,:3]*=pre[...,3:]/255; q=cv2.remap(pre,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderValue=(0,0,0,0)).clip(0,255); A=q[...,3:]/255; B=bg[...,3:]/255; o=A+B*(1-A); rgb0=(q[...,:3]+bg[...,:3]*B*(1-A))/np.maximum(o,1e-3)
    k=np.clip(w/.1,0,1)[...,None]; near=cv2.dilate((fig[...,3]>0).astype(np.uint8),np.ones((25,25),np.uint8))[...,None]>0; k=np.where(near,k,0); rgb=rgb0*k+P[...,:3]*(1-k); o=o*k+P[...,3:]/255*(1-k)
    return Image.fromarray(np.dstack([rgb,o*255]).clip(0,255).astype(np.uint8),'RGBA')
fr=[Image.fromarray(C.clip(0,255).astype(np.uint8)),pose(C,0,-7,-5,1),pose(C,0,6,5,4),pose(F2,8,-11,-6,0),pose(F2,8,-3,-1,8),pose(F,8,7,6,3),pose(F2,8,-10,-7,2),pose(F2,8,11,10,8)]
O=Image.new('RGBA',(W*4,H*2))
for i,q in enumerate(fr): O.paste(q,(i%4*W,i//4*H))
O.save(D+'sky/p_caliban.webp',quality=92,method=6); z=Image.new('RGB',O.size,(120,130,140)); z.paste(O,(0,0),O); z.save('/tmp/calp.png')
