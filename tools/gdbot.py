# Plays Grounded by itself: steers to the crossings, slows on loose rock, floors it on ramps. Usage: gdbot.py [start stop] [hero] [shots every n s]
import sys,time; sys.path.insert(0,'/home/claude'); from tw import *
stop=int(sys.argv[1]) if len(sys.argv)>1 else 0; hero=sys.argv[2] if len(sys.argv)>2 else 'cockatoo'; ev=float(sys.argv[3]) if len(sys.argv)>3 else 6; lim=float(sys.argv[4]) if len(sys.argv)>4 else 300
g=G(1280,720); g.level(0,hero); g.e(f"T.x('startGrounded({stop})')")
g.e("""(async()=>{const M=await import('/js/grounded.js?v='+(document.documentElement.innerHTML.match(/v=(\\d+)/)||[])[1]); const m=M._test; window.BOT={log:[],deaths:0};
const I=T.input; const tick=()=>{ requestAnimationFrame(tick); const s=T.state.sky; if(!s||!s.riders||!s.ride||T.state.mode!=='playing') return; const r=s.riders[0]; I.left=I.right=I.up=I.down=false; I.dashHeld=false; I.shoot=false; if(s.done) return;
 let tz=null, slow=false, fast=false, stop=false;
 for(const c of m.CRACKS){ if(r.x<c[1]+40&&c[0]-r.x<760){ if(c[2]) tz=(Math.max(0.03,c[2][0])+Math.min(0.97,c[2][1]))/2; else fast=true; if(tz!==null&&Math.abs(r.z-tz)>0.1&&c[0]-r.x<230&&r.x<c[0]) stop=true; break; } }
 const solid={barrels:56,boulder:84,bus:160,tree:26,barrier:80,mine:34,tower:60,tent:130};
 let z=tz===null?r.z:tz; if(tz===null){ if(z<0.12)z=0.2; if(z>0.88)z=0.8; for(const o of s.stuff){ const h=solid[o.kind]; if(!h||o.gone) continue; if(o.x+h+60>r.x&&o.x-h-r.x<480&&Math.abs(o.z-z)<0.17) z=o.z>0.5?o.z-0.26:o.z+0.26; } for(const e of s.foes) if(!e.on&&e.kind!=='buggy'&&e.x>r.x&&e.x-r.x<300&&Math.abs(e.z-z)<0.14) z=e.z>0.5?e.z-0.2:e.z+0.2; for(const b of s.bombs) if(Math.abs(b.x-r.x-r.vx*(b.fuse-b.t))<200&&Math.abs(b.z-z)<0.3) z=b.z>0.5?b.z-0.35:b.z+0.35; }
 if(z-r.z>0.03) I.up=true; else if(r.z-z>0.03) I.down=true;
 slow=r.rough||s.stuff.some(o=>['car','slab','tires','rocks'].includes(o.kind)&&o.x-r.x>-120&&o.x-r.x<230&&Math.abs(o.z-r.z)<0.2)||r.wob>0.2;
 for(const o of s.stuff) if(solid[o.kind]&&!o.gone&&o.x-solid[o.kind]-r.x<130&&o.x>r.x&&Math.abs(o.z-r.z)<0.14) stop=true;
 if(!s.free&&r.x>m.CAMP-560) { I.shoot=true; if(s.guards().length||r.x>m.CAMP-330) stop=true; }
 if(stop){ I.left=r.vx>20; I.shoot=true; if(r.vx<30&&s.t%6>4&&!(!s.free&&r.x>m.CAMP-560&&r.x<m.CAMP)) I.right=true; } else if(slow&&r.vx>195) {} else I.right=true; if((fast||s.free)&&!slow&&!stop) I.dashHeld=true;
 I.shoot=I.shoot||s.foes.some(e=>Math.abs(e.x-r.x)<800); if(r.p.hp<window.lastHp) BOT.log.push(['hit',Math.round(r.x),+r.z.toFixed(2),+s.t.toFixed(0),r.falling?'fell':'',s.lastText||'']); window.lastHp=r.p.hp; if(window.GOD) r.p.hp=r.p.maxHp; }; tick(); })()""")
g.e("window.GOD=1"); t0=time.time(); n=0; last=0; stuck=0
while time.time()-t0<lim:
    g.w(1000); q=g.e("(()=>{const s=T.state.sky;return s&&s.riders?[s.riders[0].x,s.riders[0].z,s.riders[0].vx,s.t,s.stop,s.clock,s.done,s.free,T.state.mode]:[0,0,0,0,0,0,'gone',0,T.state.mode,T.state.levelIndex]})()")
    if time.time()-t0>n*ev: g.shot(f'bot{n}'); print(n,[round(v,2) if isinstance(v,float) else v for v in q],flush=True); n+=1
    if q[6]=='gone' or q[8]!='playing': print('END',q); g.w(1500); g.shot('botend'); break
    if abs(q[0]-last)<5 and not q[6]: stuck+=1
    else: stuck=0
    if stuck==12: g.shot('botstuck'); print('STUCK',q); break
    last=q[0]
print(g.e("JSON.stringify(BOT.log)")); print(g.err[:5]); g.close()
