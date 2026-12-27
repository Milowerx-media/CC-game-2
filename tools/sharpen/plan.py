# Builds the pile of pictures for Draw Things: /home/claude/sharp/pack/in/*.png, jobs.tsv, and manifest.json (how to put them back).
import json,os,glob,re,math,shutil; import numpy as np; from PIL import Image
R='/home/claude/cc-tower/assets/'; P='/home/claude/sharp/pack/'; shutil.rmtree(P,ignore_errors=True); os.makedirs(P+'in'); BG=(250,20,250); jobs=[]; man={}
HEAD='Restore this blurry picture into a razor sharp, ultra detailed 3D animated film render. Keep exactly the same character, pose, expression, colors and framing. '
SHEET='Restore this blurry sprite sheet into a razor sharp, ultra detailed 3D animated film render. Keep everything in exactly the same place, same size, same pose, same shape and same colors. '
END='Flat solid magenta background, no shadows on the background.'
WHO={'cockatoo':'Crisp white feathers, clean round white eyes with solid black pupils and dark brows, smooth polished gold armor, plain green fabric. ','petra':'Smooth shiny blonde hair, smooth soft pink face, glossy purple eyes, neat green jacket. ','betto':'Soft blue feathers, smooth yellow beak, glossy brown eyes, neat green overalls with metal buckles. ','socrates':'Crisp red owl feathers, brass goggle over one eye, brass robot arm, olive green shirt, green cape. ','blackpaw':'Short brown dog fur, calm brown eyes, worn leather jacket, red shirt. ','caliban':'Soft gray blue cat fur, sly eyes, red outfit. ','milo':'Brown owl feathers, sleepy yellow eyes, red plaid jacket, gray hoodie. ','hobart':'Hawk feathers, fierce eyes, purple outfit. ','pinfeather':'Fine feathers, wild eyes. '}
up=lambda q,k:q.resize((max(1,round(q.width*k)),max(1,round(q.height*k))),3)
r64=lambda v:int(math.ceil(v/64)*64)
def prem(q):  # colour under see-through pixels = the nearest solid colour is not needed: paste on magenta
    return q
def emit(name,canvas,prompt,pieces,opaque=False):
    canvas.convert('RGB').save(P+f'in/{name}.png',compress_level=4); jobs.append((name,canvas.width,canvas.height,prompt)); man[name]=dict(w=canvas.width,h=canvas.height,opaque=opaque,pieces=pieces)
def content(a): ys,xs=np.where(a>8); return (xs.min(),ys.min(),xs.max()+1,ys.max()+1) if len(xs) else None
def split(a,x0,y0,k,mxw,mxh,mxa,out):
    b=content(a)
    if b is None: return
    a=a[b[1]:b[3],b[0]:b[2]]; x0+=b[0]; y0+=b[1]; h,w=a.shape
    if w*k<=mxw and h*k<=mxh and w*h*k*k<=mxa: out.append((int(x0),int(y0),int(w),int(h))); return
    best=None
    for ax,n in ((0,w),(1,h)):
        e=np.where((a>8).sum(ax)==0)[0]; e=e[(e>n*.12)&(e<n*.88)]
        if len(e): c=e[np.argmin(abs(e-n/2))]; s=(n*(1.0 if ax==0 else 1.0),c); 
        else: continue
        need=(w*k/mxw) if ax==0 else (h*k/mxh)
        if best is None or need>best[0]: best=(need,ax,int(c))
    if best is None: out.append((int(x0),int(y0),int(w),int(h))); return
    _,ax,c=best
    if ax==0: split(a[:,:c],x0,y0,k,mxw,mxh,mxa,out); split(a[:,c:],x0+c,y0,k,mxw,mxh,mxa,out)
    else: split(a[:c],x0,y0,k,mxw,mxh,mxa,out); split(a[c:],x0,y0+c,k,mxw,mxh,mxa,out)
def pack(tag,items,prompt,W=1408,MA=1.62e6,gap=44):
    """items: (asset, box, k). Fills canvases row by row."""
    n=0; cur=[]
    def flush():
        nonlocal n,cur
        if not cur: return
        w=r64(max(X+z.width for _,_,_,X,Y,z in cur)+gap//2); h=r64(max(Y+z.height for _,_,_,X,Y,z in cur)+gap//2); c=Image.new('RGBA',(max(w,512),max(h,512)),BG+(255,))
        for f,b,k,X,Y,z in cur: c.alpha_composite(z,(X,Y))
        emit(f'{tag}_{n:02d}',c,prompt,[dict(f=f,b=list(b),k=k,at=[X,Y]) for f,b,k,X,Y,z in cur]); n+=1; cur=[]
    x=y=gap//2; rowh=0; mw=0
    for f,b,k in items:
        q=IM(f).crop((b[0],b[1],b[0]+b[2],b[1]+b[3])); z=up(q,k)
        if x+z.width+gap//2>max(W,z.width+gap) and x>gap//2: x=gap//2; y+=rowh+gap; rowh=0
        ww=max(mw,x+z.width+gap//2); hh=y+max(rowh,z.height)+gap//2
        if cur and r64(ww)*r64(hh)>MA: flush(); x=y=gap//2; rowh=0; mw=0
        cur.append((f,b,k,x,y,z)); x+=z.width+gap; rowh=max(rowh,z.height); mw=max(mw,x-gap//2)
    flush()
C={}
def IM(f):
    if f not in C: C[f]=Image.open(R+f).convert('RGBA')
    return C[f]
def art(f,k,mxw=1360,mxh=1360,mxa=1.5e6):
    a=np.asarray(IM(f))[...,3]; o=[]; split(a,0,0,k,mxw,mxh,mxa,o); its=[]
    for b in o:
        kk=min(k,mxw/b[2],mxh/b[3]); its.append((f,b,kk))
    return its
nm=lambda f:re.sub(r'[^A-Za-z0-9]+','_',os.path.splitext(f)[0])
def sheet(f,k,prompt=SHEET+END,tag=None): pack((tag or 'z')+'_'+nm(f),art(f,k),prompt)
def bg(f,extra='',pri='x'):
    q=IM(f).convert('RGB'); W,H=q.size; K=max(1,1080/H); W2,H2=round(W*K),round(H*K); q2=q.resize((W2,H2),3); hh=r64(H2) if H2%64 else H2; n=1 if W2*hh<=1.75e6 else math.ceil((W2-160)/(1.62e6/hh-160)); step=(W2-(tw:=r64((W2+160*(n-1))/n)))/max(1,n-1) if n>1 else 0; tw=r64(W2) if n==1 else tw
    for i in range(n):
        X=round(i*step); c=Image.new('RGB',(tw,hh)); s=q2.crop((X,0,min(W2,X+tw),H2)); c.paste(s.resize((s.width,H2)),(0,0))
        if hh>H2: c.paste(s.crop((0,H2-1,s.width,H2)).resize((s.width,hh-H2)),(0,H2))
        if tw>s.width: c.paste(s.crop((s.width-1,0,s.width,H2)).resize((tw-s.width,H2)),(s.width,0))
        emit(f'{pri}_{nm(f)}_{i:02d}',c,'Restore this soft, blurry background painting into a razor sharp, ultra detailed 3D animated film environment. Keep everything in exactly the same place, with the same colors, same time of day, same lighting and same framing. '+extra,[dict(f=f,tile=[X,0,s.width,H2],size=[W2,H2])],True)

FD=open('/home/claude/cc-tower/js/facedata.js').read(); FACES=json.loads(re.sub(r',\s*}\s*$','}',FD[FD.index('{'):FD.index('};')]+'}')) 
CU=json.loads(re.search(r'CLOSE_UP = (\{.*?\})',open('/home/claude/cc-tower/js/poses.js').read())[1])
have={'petra_01','petra_06','petra_18','betto_09','betto_20','cockatoo_03','blackpaw_01','blackpaw_02'}
# 1. close-ups, and their mouths and eyelids
for f in sorted(glob.glob(R+'story/close_*.webp')):
    n=os.path.basename(f)[6:-5]; who=n.split('_')[0]; g='story/'+os.path.basename(f); q=IM(g); L=q.width>q.height*1.05; W,H=(1408,1088) if L else (1024,1280); k=min((W-24)/q.width,(H-24)/q.height); z=up(q,k); c=Image.new('RGBA',(W,H),BG+(255,)); X,Y=(W-z.width)//2,H-z.height; c.alpha_composite(z,(X,Y)); pc=[dict(f=g,b=[0,0,q.width,q.height],k=k,at=[X,Y])]
    if n in have: c1=Image.new('RGBA',(1024,1280)); W,H=1024,1280; k=min((W-24)/q.width,(H-24)/q.height); man['have_'+n]=dict(w=W,h=H,opaque=False,pieces=[dict(f=g,b=[0,0,q.width,q.height],k=k,at=[(W-round(q.width*k))//2,H-round(q.height*k)])]); 
    else: emit('a_close_'+n,c,HEAD+WHO[who]+END,pc)
    key=n.replace('_','').replace('blackpaw','blackpawp')
    if key in FACES and n in CU:
        F=FACES[key]; st=Image.open(R+f'faces/{key}.webp').convert('RGBA'); w,h=CU[n]; s=q.width/w; mw,mh=F['mp']; xs=[F['m'][0],F['m'][0]+F['m'][2]]; ys=[F['m'][1],F['m'][1]+F['m'][3]]
        if 'e' in F: xs+=[F['e'][0],F['e'][0]+F['e'][2]]; ys+=[F['e'][1],F['e'][1]+F['e'][3]]
        cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; hw=max((max(xs)-min(xs))/2+16,30); hh2=max((max(ys)-min(ys))/2+18,36); bx=(max(0,cx-hw),max(0,cy-hh2),min(w,cx+hw),min(h,cy+hh2)); kk=min(680/((bx[2]-bx[0])*s),680/((bx[3]-bx[1])*s)); cw,ch=round((bx[2]-bx[0])*s*kk),round((bx[3]-bx[1])*s*kk); V=[0,1,2]+([3] if 'e' in F else []); c=Image.new('RGBA',(r64(cw*2+66),r64(ch*2+66)),BG+(255,)); pcs=[]
        for j,v in enumerate(V):
            z=q.copy()
            if v<3: p=st.crop(((v+1)*mw,0,(v+2)*mw,mh)); r=[F['m'][0]*s,F['m'][1]*s,F['m'][2]*s,F['m'][3]*s]
            else: p=st.crop((4*mw,0,4*mw+F['ep'][0],F['ep'][1])); r=[t*s for t in F['e']]
            p=p.resize((round(r[2]),round(r[3])),3); z.alpha_composite(p,(round(r[0]),round(r[1]))); z=z.crop([round(t*s) for t in bx]).resize((cw,ch),3); X,Y=22+(j%2)*(cw+22),22+(j//2)*(ch+22); c.alpha_composite(z,(X,Y)); pcs.append(dict(face=key,v=v,box=bx,at=[X,Y],size=[cw,ch]))
        emit('b_mouth_'+n,c,'Restore this blurry sheet into a razor sharp, ultra detailed 3D animated film render. It shows the same face with different mouths. Keep every face, mouth shape and eyelid exactly as it is, same place, same colors. '+WHO[who]+END,pcs)
# 2. full figure poses in the cutscenes
for who in ('cockatoo','petra','socrates','betto'):
    its=[]
    for d,pat in (('poses/planted',f'{who}_*'),(f'poses/{who}','*')):
        for f in sorted(glob.glob(R+d+'/'+pat)): g=os.path.relpath(f,R); its+=[(g,b,k) for g,b,k in art(g,3.1,1360,1230)]
    pack('c_pose_'+who,its,HEAD.replace('character, pose','characters, poses')+WHO[who]+END,W=1536,MA=1.9e6)
for f in ('captain_brave','captain_radio','captain_shrug','captain_worried','cheer_betto','cheer_cockatoo','cheer_petra','cheer_socrates','vespera','thugs_big','thugs_free_big','boat_hero','boat_enemy','chopper_front','chopper_side'): 
    q=IM(f'story/{f}.webp'); k=min(2,1500/max(q.size))
    if np.asarray(q)[...,3].min()>250: bg(f'story/{f}.webp',pri='c')
    else: sheet(f'story/{f}.webp',k,tag='c')
for f in ('credit_code','credit_director','credit_hollywood','credit_voices','medals','victory'): bg(f'story/{f}.webp','Keep any lettering exactly the same.','d')
# 3. rides and bosses
for f in ('bikes','ride_cockatoo','ride_petra','ride_socrates','ride_betto','turn_cockatoo','turn_petra','turn_socrates','turn_betto','v_fang','v_gator','v_grizz','v_lynx','v_ratchet','v_ratini','v_tortoise','p_hobart','p_pinfeather','p_caliban'): sheet(f'sky/{f}.webp',2,tag='e')
for f in sorted(glob.glob(R+'boss_*')+glob.glob(R+'ratini_*')+[R+'caliban_hover_chair.png',R+'caliban_hover_fire.png']): sheet(os.path.basename(f),2,tag='f')
# 4. thugs, townsfolk, shopkeepers, insects
for f in sorted(glob.glob(R+'hench_*')+[R+x for x in('rat_sheet.png','cat_sheet.png','panther_sheet.png','spider_sheet.png','enemy_drone.png','freed_cheer.webp')]+glob.glob(R+'insect_*')): sheet(os.path.basename(f),1.5 if 'freed' in f else 2,tag='g')
for f in sorted(glob.glob(R+'npc_*')+glob.glob(R+'mouse_*')+[R+'raid_hostages.webp']): 
    q=Image.open(f); sheet(os.path.basename(f),1 if max(q.size)>2000 else 2,tag='h')
# 5. the heroes you play
for f in sorted(sum([glob.glob(R+p) for p in('hero_*','petra_*','socrates_*','betto_*')],[])): sheet(os.path.basename(f),2,SHEET+END,tag='i')
# 6. things you pick up, props, wrecks
its=[]
for f in sorted(glob.glob(R+'items/*')): g=os.path.relpath(f,R); its+=art(g,2)[:1] if len(art(g,2))==1 else art(g,2)
pack('j_items',its,'Restore this blurry sheet of video game items into razor sharp, ultra detailed 3D renders. Keep every item in exactly the same place, same size, same shape, same colors, and keep any lettering the same. '+END)
for f in sorted(glob.glob(R+'prop_*')+glob.glob(R+'weapon_*')+[R+x for x in('crates.webp','turret.webp','gun_barrels.webp','safe_syndicate.png')]): sheet(os.path.basename(f),2,tag='j')
# 7. places
for f in sorted(glob.glob(R+'briefing/room_*.webp')):
    if 'arm' not in f: bg(os.path.relpath(f,R),'Keep the brown dog in the leather jacket exactly the same.','k')
for p in ('hall_*','ext_*','interior_*','pano_*'):
    for f in sorted(glob.glob(R+p)): bg(os.path.basename(f),pri='l' if p!='pano_*' else 'm')
seen={}; 
open(P+'jobs.tsv','w').write(''.join(f'{n}\t{w}\t{h}\t{p}\n' for n,w,h,p in jobs)); json.dump(man,open('/home/claude/sharp/manifest.json','w'))
from collections import Counter
sec=lambda w,h:w*h/1.31e6*140; T=Counter(); N=Counter()
for n,w,h,p in jobs: T[n[0]]+=sec(w,h)/3600; N[n[0]]+=1
print(len(jobs),'jobs',{k:(N[k],round(T[k],1)) for k in N},'hours',round(sum(T.values()),1),'max',max(w*h for _,w,h,_ in jobs)/1e6)
