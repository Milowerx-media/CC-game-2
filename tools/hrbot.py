# A bot climbs every skyscraper by itself. usage: hrbot.py [level index] [god 0/1]
import sys; sys.path.insert(0,'/home/claude'); from tw import *
g=G(1280,720); lv=[int(sys.argv[1])] if len(sys.argv)>1 else [0,2,5,6]; god=int(sys.argv[2]) if len(sys.argv)>2 else 1
BOT="""(()=>{ clearInterval(window.BOT); window.LOG={hits:0,wob:0,got:0,kos:0,row:0}; let jt=0;
window.BOT=setInterval(()=>{ const s=T.state.sky,I=T.input,p=T.state.player; if(!s||!s.plats||s.done){I.left=I.right=I.up=I.down=I.spaceJumpHeld=false;return}
 if(%d)p.hp=4; if(GOD2)s.items=s.items.filter(q=>q.t<0); const r=s.riders[0]; if(r.tum>.4)LOG.hits++; if(r.wob>.4)LOG.wob++;
 I.left=I.right=I.up=I.shoot=false; const x=p.footX,y=p.footY,row=Math.floor((-y+6)/196); LOG.row=Math.max(LOG.row,row); jt--; if(jt<=0)I.spaceJumpHeld=false;
 if(row<s.T.rows&&s.foes.some(e=>!e.dead&&Math.abs(e.y-y)<60&&(e.x-x)*p.facing>0&&Math.abs(e.x-x)<420))I.shoot=true;
 if(r.lad){I.up=true;return}
 if(r.hook){ const h=r.hook,row0=Math.floor((-(h.y+h.L+100)+6)/196),d0=row0%%2===0?1:-1; I[d0>0?'right':'left']=true; if(r.snap<=0&&h.vx*d0>60&&(h.tx-640)*d0>90&&jt<-4){I.spaceJumpHeld=true;jt=10} return }
 if(row>=s.T.rows){ I.shoot=true; const f=s.foes.filter(e=>e.top)[0]; window.TK=(window.TK||0)+1; const tx=f?Math.max(280,Math.min(1010,f.x+(f.x>x?-200:200))):1140; if(f){ if(TK%%6===0)I[f.x>x?'right':'left']=true; else if(Math.abs(tx-x)>60)I[tx>x?'right':'left']=true } else I.right=true; return }
 const Y=-row*196, L=s.ladders.find(l=>l[1]===Y), S=s.stepList.find(q=>q[1]===Y-98), ex=L?L[0]:S?S[0]:x, on=S&&Math.abs(y-(Y-98))<4;
 if(on){ if(jt<-4){I.spaceJumpHeld=true;jt=14} return }
 const d=ex-x; if(Math.abs(d)>12)I[d>0?'right':'left']=true;
 if(L&&Math.abs(d)<24)I.up=true; if(S&&Math.abs(d)<40&&p.onGround&&jt<-4){I.spaceJumpHeld=true;jt=14}
 const dir=Math.sign(d), ps=[...s.plats,...s.planks.filter(k=>k.fall<=0).map(k=>[k.x,k.x+44,k.y])].filter(f=>f[2]===Y); const hk=s.hooks.find(h=>Math.abs(h.y+h.L+100-Y)<4); if(hk&&(x-640)*dir<0){ const edge=dir>0?484:796; if((edge-x)*dir<22&&p.onGround){ I.left=I.right=false; if(Math.abs(hk.tx-x)<135&&s.coming(hk,r)&&jt<-4){I.spaceJumpHeld=true;jt=14;I[dir>0?'right':'left']=true} return } if(!p.onGround){I[dir>0?'right':'left']=true;return} } if(row>0&&p.onGround){ const f=ps.find(f=>x>=f[0]-14&&x<=f[1]+14); if(f){ const e=dir>0?f[1]:f[0]; if(Math.abs(e-x)<26&&!(ex>f[0]&&ex<f[1])&&jt<-4){I.spaceJumpHeld=true;jt=14} } }
},33)})()""".replace('GOD2','true' if god==2 else 'false')%god
for i in lv:
    g.level(i,'cockatoo'); g.e(f"(()=>{{T.state.enemies=[];T.x('startTower(0)')}})()"); g.e(BOT); t=time.time(); n=0; last=0
    while time.time()-t<(420 if i==6 else 200):
        g.w(400)
        if i==lv[0] and time.time()-last>4: last=time.time(); g.shot(f'b{n}'); n+=1
        st=g.e("[!!T.state.sky,T.state.mode]")
        if not st[0] or st[1]!='playing': break
    print('level',i,'done' if not st[0] else 'STUCK '+st[1],round(time.time()-t),'s',g.e("[LOG,T.state.player.hp,T.state.player.footX]"),g.err[:3],flush=True)
g.close()
