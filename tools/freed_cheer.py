# Freed citizens: 4 cheering drawings each (fist, jump, run A, run B), no weapons. One sheet, 256x272 cells, 13 across.
import sys,json; exec(open('/home/claude/bossbuild.py').read().split("def build(")[0])
NAMES=[['armadillo','badger2','barkington','boomer','buzzard','cricket','drill','ferret','grease'],['hound','lynx','mole','mongrel','newt','pigeon','pollen','saboteur','scout'],['static','tarantula','tire','toad','tomcat','tortoise','welder','wolf']]
P={'fist':['8b228567','54006938','983ef8af'],'jump':['4c5fdf8f','af519dc6','d4ada2c1'],'runA':['082fccc2','ec5a7772','9bc80c4b'],'runB':(sys.argv[1:] or ['082fccc2','ec5a7772','9bc80c4b'])}
def grid(im,n):
    a=np.asarray(im); k,l,st,c=cv2.connectedComponentsWithStats((a[...,3]>50).astype(np.uint8)); H,W=a.shape[:2]; edge=lambda i:(st[i,0]<20 or st[i,0]+st[i,2]>W-20) and (st[i,1]<20 or st[i,1]+st[i,3]>H-20) and st[i,2]<W*.1  # Gemini's rounded picture corners
    big=sorted([i for i in range(1,k) if not edge(i)],key=lambda i:-st[i,4])[:n]; assert min(st[i,4] for i in big)>9000,[int(st[i,4]) for i in big]
    slot={(int(c[i][1]//(H/3)),int(c[i][0]//(W/3))):i for i in big}; assert len(slot)==n,slot
    out=[]; own={i:i for i in big}
    for i in range(1,k):
        if i in own or st[i,4]<50 or edge(i): continue
        x,y,w,h=st[i,:4]; q=a[l==i]; 
        if q[:,3].mean()<120: continue
        d,m=min(((max(st[m,0]-x-w,x-st[m,0]-st[m,2],0)**2+max(st[m,1]-y-h,y-st[m,1]-st[m,3],0)**2),m) for m in big)
        if d<30**2: own[i]=m
    for s in sorted(slot):
        keep=np.isin(l,[i for i in own if own[i]==slot[s]]); keep=cv2.dilate(keep.astype(np.uint8),np.ones((3,3),np.uint8))>0
        b=a.copy(); b[~keep,3]=0; im2=Image.fromarray(b); out.append(im2.crop(im2.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()))
    return out
SH={'barkington': 'assets/hench_barkington_sheet.webp', 'hound': 'assets/hench_hound_sheet.webp', 'boomer': 'assets/hench_boomer_sheet.webp', 'brute': 'assets/hench_brute_sheet.png', 'ferret': 'assets/hench_ferret_sheet.png', 'saboteur': 'assets/hench_saboteur_sheet.png', 'scout': 'assets/hench_scout_sheet.png', 'mongrel': 'assets/hench_mongrel_sheet.png', 'cricket': 'assets/hench_cricket_sheet.png', 'tomcat': 'assets/hench_tomcat_sheet.png', 'welder': 'assets/hench_welder_sheet.png', 'toad': 'assets/hench_toad_sheet.png', 'mole': 'assets/hench_mole_sheet.png', 'buzzard': 'assets/hench_buzzard_sheet.png', 'tortoise': 'assets/hench_tortoise_sheet.png', 'static': 'assets/hench_static_sheet.png', 'wolf': 'assets/hench_wolf_sheet.png', 'tire': 'assets/hench_tire_sheet.png', 'pollen': 'assets/hench_pollen_sheet.png', 'lynx': 'assets/hench_lynx_sheet.png', 'drill': 'assets/hench_drill_sheet.png', 'newt': 'assets/hench_newt_sheet.png', 'grease': 'assets/hench_grease_sheet.png', 'pigeon': 'assets/hench_pigeon_sheet.png', 'armadillo': 'assets/hench_armadillo_sheet.png', 'tarantula': 'assets/hench_tarantula_sheet.png', 'badger2': 'assets/hench_badger2_sheet.png'}
CW,CH,SC,COLS=224,240,.88,16
def calm(b):  # the tarantula's eyes really are red: make them dark, so he doesn't look mind controlled
    a=np.asarray(b).copy(); h=int(a.shape[0]*.3); q=a[:h].astype(int); m=(q[...,0]>105)&(q[...,0]>q[...,1]*1.9)&(q[...,0]>q[...,2]*1.9)&(q[...,3]>100)
    m=cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8))>0; g=(q[...,:3].max(-1)*.24)[...,None]*np.array([1,.9,.8]); a[:h][m,:3]=g[m]; return Image.fromarray(a)
R={p:[grid(key(f(P[p][g])),len(NAMES[g])) for g in range(3)] for p in P}
S=Image.new('RGBA',(CW*COLS,CH*10)); n=0; names=[]
for g in range(3):
    for i,nm in enumerate(NAMES[g]):
        sh=Image.open('/home/claude/cc-tower/'+SH[nm]).convert('RGBA'); c=sh.crop((0,0,256,256)); bb=c.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); hh=bb[3]-bb[1]
        F={p:R[p][g][i] for p in P}
        if nm=='pollen': F['runA']=F['runB']
        if nm=='tarantula': F['runB']=F['runA']; F={p:calm(b) for p,b in F.items()}
        k0=hh/F['runA'].height*SC; ar=area(F['runA'])
        fr=[(F[p],k0*min(1.16,max(.94,ar/area(F[p])))) for p in ('fist','jump','runA','runB')]
        for q in (2,3):
            b,k=fr[q]; al=np.asarray(b)[...,3]>120; H=al.shape[0]; m=mid(b,.2,.6)/b.width
            low=np.where(al[int(H*.8):])[1]; foot=float((low.min()+low.max())/2)/b.width if nm!='static' else .5
            fr.append((swap(b,.66,m,foot,k=.3)[0],k))
        for b,k in fr:
            k=min(k,(CW-4)/b.width,(CH-4)/b.height); b=b.resize((round(b.width*k),round(b.height*k)),Image.LANCZOS)
            m=mid(b,.2,.6); x=int(min(max(2,CW/2-m),CW-2-b.width)); cx,cy=(n%COLS)*CW,(n//COLS)*CH; S.paste(b,(cx+x,cy+CH-2-b.height)); n+=1
        names.append(nm)
print(json.dumps(names)); S.save('/home/claude/cc-tower/assets/freed_cheer.webp',quality=90,method=6,alpha_quality=95)
z=Image.new('RGB',S.size,(120,140,120)); z.paste(S,(0,0),S); z.resize((1792,1200)).save('/tmp/cheer.jpg')
