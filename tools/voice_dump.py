import sys,json; sys.path.insert(0,'/home/claude')
from tw import *; g=G()
d=g.e("""(async()=>{const q=(f)=>import('/js/'+f+'.js?v=532');const B=(await q('briefing')).BRIEFINGS,V=await q('voices'),I=await q('interior'),T_=await q('tower'),S=await q('skyrun');
const npcs=[];const H=['cockatoo','petra','socrates','betto'];const defs=Object.values(I).filter(x=>x&&typeof x==='object'&&Object.values(x).some(y=>y&&y.npcs))[0];
for(const [k,d] of Object.entries(defs))for(const n of d.npcs||[]){(n.chats||[]).forEach((c,a)=>c.forEach((t,i)=>H.forEach(h=>npcs.push([k,n.id,n.name,n.role,h,true,i,t,`npc_${n.id}_chat_${a+1}_${i+1}`]))))}
for(const [k,d] of Object.entries(defs))for(const n of d.npcs||[])for(const gift of [false,true])for(const h of H){n.giftGiven=gift;let r;try{r=n.getDialogue(h,gift)}catch(e){npcs.push(['ERR',n.id,''+e]);continue}r.lines.forEach((t,i)=>npcs.push([k,n.id,n.name,n.role,h,gift,i,t,T.x('npcLineId')(n,h,i)]))}
return {B,Q:V.COMBAT_QUIPS,npcs,W:T_.WHISPERS,F:S.FLIGHTS,keys:Object.keys(I)}})()""")
json.dump(d,open('/tmp/dump.json','w')); print(d['keys'],len(d['npcs']),[n for n in d['npcs'] if n[0]=='ERR'],g.err[:3]); g.close()
