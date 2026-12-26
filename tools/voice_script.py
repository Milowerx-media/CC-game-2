# Makes VOICE_SCRIPT.txt and VOICE_SCRIPT.pdf: every line still to record, straight from the game. Input: a json dump of the lines (see HANDOFF).
import json,os,re,sys
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,KeepTogether
from reportlab.lib.styles import ParagraphStyle as PS
d=json.load(open(sys.argv[1])); have={f[:-4] for f in os.listdir('assets/voices')}
G=open('js/game.js').read()
HN={'cockatoo':'CAPTAIN COCKATOO','petra':'AGENT PETRA','socrates':'SGT. SOCRATES','betto':'BETTO','blackpaw':'GENERAL BLACKPAW','human':'THE HUMAN VOICE ON THE RADIO','vespera':'VESPERA VERMIN (CALIBAN FM)','villain':'EMPEROR CALIBAN','all':'EVERYBODY SHOUTS TOGETHER','ratini':'RATINI','pinf':'DR. PINFEATHER'}
HOW={'blackpaw':'A big old bulldog. Low, slow, solid. A man of honor who never has to raise his voice.','human':'Tired, warm, a long way off. Slightly broken up, like a bad signal.','villain':'Cold and grand. He thinks he already won.','vespera':'Silky late night radio host. Sweet on top, nasty underneath.','ratini':'High, fast and sneaky.','pinf':'Giggling dynamite nut.','all':'All four heroes at once, big and loud.'}
C={}; seen={}
def add(who,sec,i,t,cue=None):
    t=re.sub(r'\s*[—–]\s*',', ',t); t=re.sub(r'\*','',t)
    if i in seen: assert seen[i]==t,(i,seen[i],t); return
    seen[i]=t; C.setdefault(who,[]).append((sec,i,t,cue))
WHERE={'1':'Level 1: the opening of the game','2':'Before Level 2','3':'Before Level 3','4':'Before Level 4','climb':'Before the climb','5':'Before Level 5','6':'Before Level 6','7':'Before Level 7','8':'Before the last battle','rescue':'Falling out of the sky','end':'The ending'}
C['blackpaw']=[]
for k in ['1','2','3','4','climb','5','rescue','6','7','8','end']:
    prev=None; pw=None
    for b in d['B'][k]:
        if b['text']:
            add(b['who'],WHERE[k],b['id'],b['text'],prev if pw!=b['who'] else None); pw=b['who']; prev=f"{HN[b['who']].title() if b['who']!='all' else 'Everybody'}: {b['text']}"
KN={'start':'Starting a level','kill':'Knocking somebody out','combo':'On a roll','hurt':'Getting hurt','powerup':'Picking up a power-up','super':'Super move','miniboss':'A mini boss shows up','boss':'The boss shows up','victory':'Winning the level'}
for h in ['cockatoo','petra','socrates','betto']:
    for n,f in d['F'].items():
        if f['who']==h: add(h,'Riding between levels',f"{'boat' if f.get('boat') else 'flight'}_{n}",f['line'])
    for k,v in d['Q'][h].items():
        for q in v: add(h,KN[k],q['id'],q['text'])
R=dict(re.findall(r'(cockatoo|petra|socrates|betto): "([^"]+)"',re.search(r'const rescueLines = \{(.*?)\};',G,re.S).group(1))); assert len(R)==4,R
for h,t in R.items(): add(h,'Bringing help to a teammate',f'rescue_{h}',t)
for s,w in (('','that overgrown rat'),('_2','that Syndicate brute')):
    add('socrates','Bringing help to a teammate','rescue_bazooka_socrates'+s,f'Hold the line, soldier! Catch this BAZOOKA and extra BOMBS, blow {w} sky-high!')
    add('cockatoo','Bringing help to a teammate','rescue_bazooka_cockatoo'+s,f'Socrates sent over his heavy BAZOOKA and extra BOMBS, light {w} up!')
for h in R: add(h,'Bringing help to a teammate',f'squad_relief_{h}','Freedom Fighters, converge on the boss! Drop supplies and lay down covering fire!')
for n,t in d['W'].items(): add('human','Whispers on the pocket radio during a level',f'whisper_{int(n)+1}',t)
S=open('js/skyrun.js').read()
for i,t in re.findall(r'hooks\.say\("(caliban_\w+)", "([^"]+)"',S)[::-1]: add('villain','The last battle',i,t)
add('villain','When he is beaten','defeat_caliban','NO!! MY EMPIRE!!')
add('ratini','When he is beaten','defeat_ratini','Eek! My mech! You haven\'t seen the last of me!')
for i,t in re.findall(r'(\d): "([^"]+)"',re.search(r'PINFEATHER_LINES = \{(.*?)\}',G).group(1)): add('pinf','During the climb',f'climb_{i}',t)
for i,t in re.findall(r'\{ id: "(ratini_\d+)", text: "([^"]+)"',G): add('ratini','In the scrap mech, and on the rides',i,t)
add('pinf','During the climb','climb_boom',re.search(r'"climb_boom", "([^"]+)"',G).group(1))
BN={'gator':'SLUDGE GATOR','tarantula':'CABLE-WHIP TARANTULA','fang':'GENERAL FANG','wasp':'SPARKS-WELDER WASP','ratchet':'LORD RATCHET','bruiser':'TIRE-ROLLER BRUISER','grizz':'OVERLORD GRIZZ','toad':'BARREL-CHUCKER TOAD','tortoise':'MORTAR-BACK TORTOISE','lynx':'RIOT-SHIELD LYNX','hobart':'HOBART'}
for k,t in re.findall(r'imgKey: "boss(\w+)", drawH: \d+, line: "([^"]+)"',G):
    k=k.lower(); add('pinf' if k=='pinfeather' else 'bosses','When he is beaten' if k=='pinfeather' else BN[k],f'defeat_{k}',t)
HN['bosses']='THE BOSSES, ONE LINE EACH WHEN THEY ARE BEATEN'
for place,nid,name,role,h,gift,i,t,lid in d['npcs']:
    HN['n_'+nid]=f'{name}, {role.upper()}'
    add('n_'+nid,('After you take the gift' if gift else 'When you meet'),lid,t)
order=['blackpaw','cockatoo','petra','socrates','betto','human','villain','vespera','ratini','pinf','bosses','all']+[k for k in C if k.startswith('n_')]
todo={k:[x for x in C[k] if x[1] not in have] for k in order}; order=[k for k in order if todo[k]]
tot=sum(len(todo[k]) for k in order); done=len([i for i in seen if i in have]); chk=set(have)-set(seen)
print('to record',tot,'done',done,'clips with no line',chk); [print(' ',HN[k],len(todo[k])) for k in order]
INTRO=["General Blackpaw is first, starting with the opening of the game.",
"Easiest way: do one character at a time as one long recording, in this order, with about two seconds of quiet between lines. Say the number if you skip one. The file can then be cut into the separate lines.",
"Or save each line by itself with the small name under it, like brief_1_1.mp3.",
"The gray line above a line is what somebody says just before it, so you know what he is answering. Do not record the gray lines."]
o=['CAPTAIN COCKATOO: LINES TO RECORD','',f'{tot} lines to record. {done} are already recorded and are not listed.','']+sum([[x,''] for x in INTRO],[])
for k in order: o.append(f'  {HN[k]}: {len(todo[k])}')
st=dict(fontName='Helvetica',textColor='#111111')
H1=PS('a',fontSize=20,leading=24,spaceAfter=6,**{**st,'fontName':'Helvetica-Bold'}); H2=PS('b',fontSize=12,leading=15,spaceBefore=14,spaceAfter=6,**{**st,'fontName':'Helvetica-Bold','textColor':'#a8471a'})
P=PS('p',fontSize=11.5,leading=16,spaceAfter=7,**st); L=PS('l',fontSize=15,leading=20,leftIndent=30,firstLineIndent=-30,**st); Q=PS('q',fontSize=9.5,leading=12,leftIndent=30,**{**st,'textColor':'#777777','fontName':'Helvetica-Oblique'}); N=PS('n',fontSize=8.5,leading=11,leftIndent=30,spaceAfter=13,**{**st,'fontName':'Courier','textColor':'#666666'})
X=lambda t:t.replace('&','&amp;').replace('<','&lt;')
f=[Paragraph('Captain Cockatoo: lines to record',H1),Paragraph(f'{tot} lines to record. {done} are already recorded and are not listed.',P)]+[Paragraph(x,P) for x in INTRO]+[Spacer(1,6)]+[Paragraph(f'{X(HN[k])}: <b>{len(todo[k])}</b>',PS('c',parent=P,spaceAfter=1)) for k in order]
big=True
for k in order:
    o+=['','='*50,f'{HN[k]}: {len(todo[k])} LINES','='*50]; npc=k.startswith('n_')
    f.append(PageBreak() if not npc or big else Spacer(1,22)); big=not npc and big
    if npc: big=False
    f.append(Paragraph(f'{X(HN[k])}',H1)); 
    if k in HOW: f.append(Paragraph(HOW[k],P)); o.append(HOW[k])
    sec=None
    for n,(s,i,t,cue) in enumerate(todo[k],1):
        g=[]
        if s!=sec: sec=s; g.append(Paragraph(s,H2)); o+=['',f'--- {s} ---']
        if cue: g.append(Paragraph(X(cue),Q))
        g+=[Paragraph(f'<b>{n}.</b>&nbsp;&nbsp;{X(t)}',L),Paragraph(i,N)]; f.append(KeepTogether(g)); o+=['']+([f'     ({cue})'] if cue else [])+[f'{n}. {t}',f'     {i}.mp3']
open('VOICE_SCRIPT.txt','w').write('\n'.join(o)+'\n')
pg=lambda c,doc:(c.setFont('Helvetica',9),c.drawRightString(letter[0]-50,28,str(doc.page)))
SimpleDocTemplate(sys.argv[2],pagesize=letter,leftMargin=50,rightMargin=50,topMargin=46,bottomMargin=48,title='Captain Cockatoo: lines to record').build(f,onFirstPage=pg,onLaterPages=pg)
