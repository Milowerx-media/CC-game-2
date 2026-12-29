# How far every mouth is open, 20 times a second (0 shut, 1 half, 2 open), for each recorded line the ring uses. Run after adding clips to assets/voices: a line without lips here is caption only.
import re,os,json,subprocess,numpy as np
src=open('js/ring.js').read()+open('ring.html').read(); ids=sorted(set(re.findall(r'"((?:ring_|cockatoo_)[a-z0-9_]+)"',src))|{f'ring_ref_n{i}' for i in range(1,11)}); out={}
for i in ids:
    p=f'assets/voices/{i}.mp3'
    if not os.path.exists(p): continue
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar','16000','-ac','1','-af','highpass=f=150,lowpass=f=4000','-f','f32le','-'],capture_output=True).stdout,'float32'); n=len(a)//800+1; a=np.pad(a,(0,n*800-len(a))); e=np.sqrt((a.reshape(n,800)**2).mean(1)); q=e/np.percentile(e[e>e.max()*.05],90); l=np.where(q<.14,0,np.where(q<.58,1,2))
    for k in range(2,n-1): # no mouth stays wide open for long while he talks
        if l[k]==l[k-1]==l[k-2]==2 and q[k]<q[k-1]: l[k]=1
    out[i]=''.join(map(str,l))
open('js/ringlips.js','w').write('// Made by tools/ring/lips.py\nexport const LIPS = '+json.dumps(out,indent=0)+';\n'); print(len(out),'clips, still to record:',[i for i in ids if i not in out and not i.endswith('_n')])
