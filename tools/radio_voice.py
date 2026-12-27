# The human voice comes out of an old radio: thin, boxy, overdriven, drifting in and out, crackling. Originals from git.
import subprocess,numpy as np,re,sys
from scipy.signal import butter,sosfiltfilt,sosfilt
V='/home/claude/cc-tower/assets/voices/'
C={'tower_1_x':0}
names=[l.strip() for l in open('/tmp/human.txt')]
def load(n):
    raw=subprocess.run(['git','-C','/home/claude/cc-tower','show',f'c03d03c:assets/voices/{n}.mp3'],capture_output=True).stdout
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-ar','48000','-ac','1','-f','f32le','-'],input=raw,capture_output=True).stdout,'float32').astype(np.float64)
def drift(n,rng,lo,hi,step):  # slow random curve
    k=max(4,int(n/48000/step)+4); p=rng.uniform(lo,hi,k); x=np.linspace(0,k-3.01,n); i=x.astype(int); f=x-i; f=f*f*(3-2*f); return p[i]*(1-f)+p[i+1]*f
for n,clean in (l.split() for l in names):
    clean=float(clean); a=load(n); rng=np.random.default_rng(sum(map(ord,n))); a=np.concatenate([np.zeros(9000),a,np.zeros(14000)]); N=len(a); a/=np.sqrt((a[np.abs(a)>.01]**2).mean())
    lo,hi=430-90*clean,2300+900*clean
    b=sosfilt(butter(4,[lo,hi],'band',fs=48000,output='sos'),a)
    b+=1.1*sosfilt(butter(2,[950,1500],'band',fs=48000,output='sos'),a)      # little cone speaker honk
    b=np.tanh(b*(2.6-.8*clean))*.62                                       # cheap amplifier
    # tuning drifts: a wandering delay (wow) and the signal sinks and comes back
    t=np.arange(N); wow=drift(N,rng,0,150*(1.15-clean),.55); b=np.interp(t-wow,t,b)
    fade=drift(N,rng,.28+.42*clean,1.0,.42); near=sosfilt(butter(2,1150,'low',fs=48000,output='sos'),b); b=(b*fade+near*(1-fade)*.75)*(.55+.45*fade)
    # ghost of itself from a second station path
    e=np.zeros(N); d=int(48000*.043); e[d:]=b[:-d]; b=b+e*.28*(1-clean*.5)
    hiss=sosfilt(butter(2,[700,3800],'band',fs=48000,output='sos'),rng.standard_normal(N))*(.05+.1*(1-clean)); hiss*=(1.5-fade)
    hum=(np.sin(2*np.pi*120*t/48000)+.4*np.sin(2*np.pi*240*t/48000))*.012
    crack=np.zeros(N); R=int(N/48000*(26-15*clean))
    for p in rng.integers(0,N-900,R):
        L=int(rng.integers(30,420)); crack[p:p+L]+=rng.standard_normal(L)*np.exp(-np.arange(L)/(L*.25))*rng.uniform(.12,.65)*(1.1-clean*.55)
    crack=sosfilt(butter(2,[900,5200],'band',fs=48000,output='sos'),crack)
    env=np.minimum(1,np.minimum(t/4000,(N-t)/9000)); o=(b+(hiss+crack+hum)*env)
    r=['-f','f32le','-ar','48000','-ac','1','-i','-']; x=o.astype('float32').tobytes()
    E=subprocess.run(['ffmpeg','-hide_banner',*r,'-af','apad=pad_dur=3,loudnorm=print_format=summary','-f','null','-'],input=x,capture_output=True).stderr.decode(); g=-16.8-float(re.search(r'Input Integrated:\s+(\S+)',E)[1])
    subprocess.run(['ffmpeg','-v','error','-y',*r,'-af',f'volume={g}dB,alimiter=limit=0.8:attack=3:release=60:level=disabled','-b:a','128k',V+n+'.mp3'],input=x,check=True); print(n,clean,round(N/48000,1))
