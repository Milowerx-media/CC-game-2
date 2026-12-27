import sys; exec(open('/home/claude/bossbuild.py').read().split("def build(")[0])
import cv2,json
OUT='/home/claude/cc-tower/assets/'
def feet(b): al=np.asarray(b)[...,3]>120; H=al.shape[0]; xs=np.where(al[int(H*.9):])[1]; return float((xs.min()+xs.max())/2)
def pack(C,ax,out,tallof=0):
    L=int(max(ax))+4; R=int(max(c.width-a for c,a in zip(C,ax)))+4; H=max(c.height for c in C)+6; W=L+R; O=Image.new('RGBA',(W*4,H*((len(C)+3)//4))); off=[]
    for i,(c,a) in enumerate(zip(C,ax)): x,y=int(L-a),H-3-c.height; O.paste(c,(i%4*W+x,i//4*H+y)); off.append((x,y))
    O.save(OUT+out,quality=92,method=6); return dict(w=W,h=H,ax=L,foot=H-3,tall=C[tallof].height,off=off)
I=lambda n,i:Image.open(f'/tmp/{n}{i}.png')
def lip(p,chin,d=5.5,beak=False): return dict(lip=p,chin=chin,base=chin+9,d=d,**({'beak':True} if beak else {}))
M={}
M['doc']=('doc3','npc_featherstone_poses.webp',{4:lip([[58,80],[64,86.5],[74,89.5],[84,87.5],[91,81]],99),5:lip([[63,82],[70,88],[81,89.5],[90,86],[97,78.5]],99),6:lip([[84,88],[91,89.5],[99,88],[108.5,82]],100),7:lip([[67,88],[75,91.5],[85,90],[95,82.5]],101)})
M['clinic_doc']=('hoot3','npc_hoot_poses.webp',{4:lip([[101,78],[107,81],[113,90],[119,81],[126,78]],99,7,1),5:lip([[102.5,78],[108.5,81],[114.5,90],[120.5,81],[127.5,78]],99,7,1),6:lip([[137,76],[138.5,82],[142,89.5],[149,80.5],[160,78]],98,7,1),7:lip([[95,89],[97,96],[100.5,104],[106,95],[114,91]],112,7,1)})
M['chip']=('chip3','npc_chip_poses.webp',{4:lip([[37,63],[47,68],[59,70],[72,69],[80,68],[89,64]],78,4.5,1),5:lip([[50,61],[60,66],[70,70.5],[79,72],[89,71],[98,68]],80,4.5,1),6:lip([[77,71],[86,70],[95,67],[102,62.5]],82,4.5,1),7:lip([[57,71],[67,71],[78,68],[86,66],[92,62]],80,4.5,1)})
M['roxie']=('rox3','npc_roxie_poses.webp',{0:lip([[55,80],[62,82.5],[70,82.5],[77,79],[83,73]],90),1:lip([[51,73],[57,80],[67,83],[77,81],[85,75]],90),2:lip([[34,84.5],[42,86],[50,84.5],[58,80],[64,75]],94),3:lip([[91,81],[99,83],[106,82],[113,78],[118,74.5]],90),4:lip([[36,73],[43,79],[52,81.5],[62,79.5],[70,73.5]],90),5:lip([[91,73],[98,82],[109,85],[119,83.5],[127,79]],95),6:lip([[65,80],[72,82.5],[79,83],[88,80.5],[96,75]],91),7:lip([[34,80],[42,82.3],[49,82.3],[59,79.5],[65.5,74]],90)})
def sw(low,n,s=-0.2): return dict(swing=s,hinge=low[0],low=low,gap=[low[i] for i in n])
b0=[[40.7,33],[29.5,37],[20.7,42],[16.5,49.5],[17,57],[20.7,60.5],[22,56],[25.7,50],[32,47.7],[41.5,48]]
sh=lambda dx,dy:[[round(x+dx,1),round(y+dy,1)] for x,y in b0]
b1=[[88.7,40],[78,44.5],[68,53],[66.5,61],[70,68],[73.5,68],[74,61],[81,52.5],[96,51]]
b2=[[41.5,38],[33,44.5],[26.5,52],[26,61],[30,69],[32.5,68],[32.5,61],[38,52.5],[50,49.5]]
b3=[[84.5,40],[76.5,44.5],[68,53],[66,61],[70,70],[73,69],[73.5,61],[79,52],[91.5,49]]
b4=[[63.5,36],[54,41.5],[48,47.5],[46,54],[49,61],[51.5,60],[52,55],[54,51],[63.5,51]]
g=(0,1,2,-3,-2)
M['bazaar_lion']=('plume3','npc_plume_poses.webp',{0:sw(b0,g),1:sw(b1,g),2:sw(b2,g),3:sw(b3,g),4:sw(b4,g),5:sw(sh(79.8,.5),g),6:sw(sh(98.8,1.7),g),7:sw(sh(115.8,0),g)})
def mv(v,o):
    dx,dy=o; P=lambda p:[round(p[0]+dx,1),round(p[1]+dy,1)]; q={}
    for k,x in v.items(): q[k]=[P(p) for p in x] if k in('lip','low','gap') else P(x) if k=='hinge' else round(x+dy,1) if k in('chin','base') else x
    return q
if __name__=='__main__':
    src=open('/home/claude/cc-tower/js/folkposes.js').read(); import re
    for id,(n,out,m) in M.items():
        C=[I(n,i) for i in range(8)]
        if id=='doc': C[2],_=swap(C[2],.62,.52,.5); C[2].save('/tmp/docs.png')
        if id=='bazaar_lion': C+= [I('plw',i) for i in(0,1,2)]
        r=pack(C,[feet(c) for c in C],out); J=[mv(m[i],r['off'][i]) if i in m else None for i in range(8)]
        s=src.index(f"  {id}: {{ src:"); e=src.index("\n",src.index("mouths:",s)); block=src[s:e]
        block=re.sub(r"w: \d+, h: \d+, ax: \d+, foot: \d+, tall: \d+",f"w: {r['w']}, h: {r['h']}, ax: {r['ax']}, foot: {r['foot']}, tall: {r['tall']}",block); tail=' },' if block.rstrip().endswith(',') else ' }'
        block=block[:block.index("mouths:")]+"mouths: "+json.dumps(J,separators=(',',':'))+tail; src=src[:s]+block+src[e:]; print(id,r)
    src=src.replace("front: 4, wave: 5, idle: [4, 7, 4], talk: [6, 7, 6, 4], near: 4, walk: [0, 1, 2, 3]","front: 4, wave: 5, idle: [0, 1, 3, 2, 3], talk: [6, 2, 7, 4], near: 4, walk: [8, 9, 10]")
    src=src.replace("// 0-3 walk, 4 stands, 5 waves, 6 explains, 7 holds up a bottle. Madam Plume of the Bazaar","// 0 stands, 1 pocket watch, 2 wing on hip, 3 polishes a lamp, 4 stands, 5 waves, 6 explains, 7 welcome, 8-10 walk. Madam Plume of the Bazaar").replace("near: 4, walk: [0, 1, 2, 3],\n    mouths: [null,null,null,null,{\"lip\":[[","near: 4, walk: [0, 1, 2, 3],\n    mouths: [null,null,null,null,{\"lip\":[[")
    open('/home/claude/cc-tower/js/folkposes.js','w').write(src)
