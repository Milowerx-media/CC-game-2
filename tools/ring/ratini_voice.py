# Ratini's voice in the ring: every line a bit higher, so he never sounds like the Captain. python3 tools/ring/ratini_voice.py in.mp3 out.mp3 [half tones, default 4]
import subprocess,sys,re
i,o=sys.argv[1:3]; n=float(sys.argv[3]) if len(sys.argv)>3 else 4
f=f'rubberband=pitch={2**(n/12):.5f}:formant=shifted:pitchq=quality:transients=smooth,highpass=f=90'
e=subprocess.run(['ffmpeg','-hide_banner','-i',i,'-af',f+',apad=pad_dur=3,loudnorm=print_format=summary','-f','null','-'],capture_output=True).stderr.decode(); g=-16.3-float(re.search(r'Input Integrated:\s+(\S+)',e)[1])
subprocess.run(['ffmpeg','-v','error','-y','-i',i,'-af',f'{f},volume={g}dB,alimiter=limit=0.8:attack=3:release=60:level=disabled','-ar','48000','-ac','1','-b:a','128k',o],check=True)
