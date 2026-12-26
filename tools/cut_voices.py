import json,sys,re,subprocess,numpy as np
from faster_whisper import WhisperModel
M=WhisperModel('/tmp/asr/m/w',device='cpu',compute_type='int8',cpu_threads=2)
J=json.load(open('/tmp/hum/out.json')); w8=[w for o in J if 153<o['s']<155 for w in o['w']]; print([(w[2],w[0]) for w in w8][:6]); hs=[w[0] for w in w8 if w[2].lower().startswith('hello')][0]
RADIO=',highpass=f=230:poles=2,lowpass=f=4200:poles=2,equalizer=f=1700:t=q:w=0.9:g=4,acompressor=threshold=0.08:ratio=3:attack=4:release=90,volume=2,asoftclip=type=tanh:threshold=0.8'
S={'hum':(RADIO,{'tower_2_2':[(39.5,40.9)],'tower_3_2':[(53.4,55.1)],'tower_4_1':[(66.0,69.1)],'tower_climb_2':[(80.5,82.0)],'rescue_6':[(98.6,100.4)],'tower_6_2':[(111.6,113.8)],'tower_7_1':[(122.1,125.9)],'tower_8_2':[(hs-.12,164.6)],'tower_end_5':[(198.3,203.0)],'tower_end_7':[(250.7,260.8)],'tower_end_8':[(366.2,367.2)],'tower_end_10':[(376.4,377.7)],'tower_end_11':[(385.2,387.6)],'whisper_2':[(396.1,396.9)],'whisper_3':[(406.2,407.1)],'whisper_4':[(411.6,412.5)],'whisper_5':[(444.7,446.5)],'whisper_6':[(455.4,457.1)],'whisper_7':[(468.7,470.8)]}),
'plu':('',{'npc_bazaar_lion_hello_1_cockatoo':[(28.0,38.4)],'npc_bazaar_lion_hello_2':[(63.7,71.0)],'npc_bazaar_lion_hello_1_petra':[(96.2,105.8)],'npc_bazaar_lion_hello_1_socrates':[(110.0,120.1)],'npc_bazaar_lion_hello_1_betto':[(171.4,181.1)],'npc_bazaar_lion_again_1':[(215.8,224.4)]}),
'pin':('',{'climb_1':[(10.9,13.9)],'climb_2':[(16.2,19.1)],'climb_3':[(43.2,47.5)],'climb_4':[(61.6,64.3)],'climb_boom':[(78.8,82.8)],'defeat_pinfeather':[(90.8,93.4)]})}
h=480
for k,(fx,D) in S.items():
    a=np.fromfile(f'/tmp/{k}/raw48','float32'); n=len(a)//h; db=20*np.log10(np.sqrt((a[:n*h].reshape(n,h)**2).mean(1))+1e-7); allv=[]
    print(k,'floor',np.percentile(db,[2,10,50,95]).round())
    for i,[(s,e)] in D.items():
        s=int(s*100);e=min(n-1,int(e*100)); TH=max(-50,db[s:e].max()-38); on=np.where(db[s:e]>TH)[0]; s2=max(0,s+on[0]-6); e2=s+on[-1]+18; b=a[s2*h:e2*h].copy(); d=db[s2:e2]
        # shorten long silences inside a line
        keep=np.ones(len(d),bool); q=0
        for j,x in enumerate(list(d<TH)+[False]):
            if x: q+=1
            else:
                if q>65 and j<len(d) and j-q>8: keep[j-q+30:j-30]=False
                q=0
        cutn=int((~keep).sum()); b=np.concatenate([b[j*h:(j+1)*h] for j in range(len(d)) if keep[j]]); fade=h*(3 if i=='tower_8_2' else 12); b[:480]*=np.linspace(0,1,480); b[-fade:]*=np.linspace(1,0,fade); clip=int(np.sum(np.convolve(abs(b)>.99,np.ones(3),'valid')==3))
        r=['-f','f32le','-ar','48000','-ac','1','-i','-']; f='highpass=f=70'+fx; E=subprocess.run(['ffmpeg','-hide_banner',*r,'-af',f+',apad=pad_dur=3,loudnorm=print_format=summary','-f','null','-'],input=b.tobytes(),capture_output=True).stderr.decode(); g=-16.3-float(re.search(r'Input Integrated:\s+(\S+)',E)[1])
        o=f'/tmp/{k}/mp3/{i}.mp3'; subprocess.run(['ffmpeg','-v','error','-y',*r,'-af',f'{f},volume={g}dB,alimiter=limit=0.8:attack=3:release=60:level=disabled','-ar','48000','-b:a','128k',o],input=b.tobytes(),check=True)
        P=lambda sr:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',o,'-ar',str(sr),'-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
        t=' '.join(x.text.strip() for x in M.transcribe(np.pad(P(16000),4000),language='en',initial_prompt="Grand Wasteland Bazaar, Madam Plume, Betto, Ellay, dynamite.")[0]); print(' ',i,round(len(b)/48000,1),'gap cut',cutn/100,'clip',clip,'gain',round(g),'|',t,flush=True); allv+=[P(48000),np.zeros(33600,'float32')]
    np.concatenate(allv).tofile(f'/tmp/{k}/all.raw')
