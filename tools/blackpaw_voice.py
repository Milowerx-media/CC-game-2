import sys,subprocess,re,os
sys.path.insert(0,'/tmp/asr'); from pick import L
import numpy as np
def make(i,semi,out,shelf):
    r=['-f','f32le','-ar','48000','-ac','1','-i',f'/tmp/asr/clips/{i}.raw']
    f=f'highpass=f=45,rubberband=pitch={2**(-semi/12):.5f}:formant=shifted:pitchq=quality:window=standard,bass=g={shelf}:f=130:w=0.7,equalizer=f=3200:t=q:w=1:g=1.5' if semi else 'highpass=f=60'
    e=subprocess.run(['ffmpeg','-hide_banner',*r,'-af',f+',loudnorm=print_format=summary','-f','null','-'],capture_output=True,text=True).stderr
    g=-16.3-float(re.search(r'Input Integrated:\s+(\S+)',e)[1])
    subprocess.run(['ffmpeg','-v','error','-y',*r,'-af',f'{f},volume={g}dB,alimiter=limit=0.8:attack=3:release=60:level=disabled','-ar','48000','-b:a','128k',out],check=True)
def pcm(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ar','48000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32')
def f0(x):
    v=[]
    for k in range(0,len(x)-2400,960):
        b=x[k:k+2400]-x[k:k+2400].mean()
        if np.sqrt((b**2).mean())<.03: continue
        c=np.fft.irfft(abs(np.fft.rfft(b*np.hanning(2400),8192))**2); lo,hi=48000//260,48000//45; j=lo+c[lo:hi].argmax()
        if c[j]>.45*c[0]: v.append(48000/j)
    return round(float(np.median(v)))
for s,sh in((0,0),(1.5,1.5),(2.5,2),(4,2.5)):
    b=[]
    for i in('brief_1_1','tower_mind_3'):
        o=f'{i}_{s}.mp3'; make(i,s,o,sh); x=pcm(o); b+=[x,np.zeros(33600,'float32')]
    x=np.concatenate(b); x.tofile(f'v{s}.raw'); print(s,'semitones, pitch',f0(x),'Hz',round(len(x)/48000,1))
