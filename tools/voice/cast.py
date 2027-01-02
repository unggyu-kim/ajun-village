# 캐릭터마다 다른 목소리(cast.js). 누가 어떤 소리로(VOICE), 무슨 말을(아래) 하는지 모아 cast.json에 '목소리|글'로 적는다. 사용: cast.py 저장소폴더 (data.json이 있는 작업 폴더에서)
# 게임 파일의 chat(byPal(f), '글'), talkAs('robot', '글'), sayAs('robot', '글')은 저절로 모은다. 이름이나 숫자가 끼는 말만 아래에 직접 적는다
import re,json,sys,os
ROBOT='aecho=0.8:0.7:9|17:0.45|0.3'
VOICE={ # [바탕 목소리, 몸집(반음), 높이(반음), 빠르기, 효과(ffmpeg 필터, 또는 떨림 vib빠르기:세기)]
 'ajun':['M1',4,3,1.0,''],'hae':['F4',2,-2,1.0,''],'joo':['F3',4,2,1.0,''],'gina':['F2',3,2,1.0,''],'yuna':['F4',4,0,1.03,''],
 'mom':['F5',0,1.5,1.0,''],'aunt':['F2',0,0,1.04,''],'mimi':['F3',-1,-1,.9,''],'woman':['F4',-1,-2,1.0,''],
 'dad':['M5',0,0,1.0,''],'man':['M3',0,0,1.0,''],'grandpa':['M2',0,0,.88,''],
 'bam':['F1',6,2,1.08,''],'chum':['M4',5,5,1.1,''],'dubu':['M5',-1,-2,.88,''],'gil':['M4',0,3,.92,''],
 'robot':['M3',0,2,.98,ROBOT],'myrobot':['F4',3,0,1.0,ROBOT],'driver':['M1',0,0,1.0,ROBOT],
 'rex':['M2',-3,-1,.94,''],'rexkid':['M1',3,1,1.05,''],'dinokid':['F5',6,1,1.0,''],'mydino':['M4',2,2,.96,''],
 'turtle':['M2',-1,1,.8,''],'parrot':['F4',6,2,1.1,''],'alien':['F2',5,0,1.05,'vib8:.035'],'cookie':['M1',-2,1,1.0,''],
 'boy':['',0,0,1,''],'girl':['',0,0,1,''], # 아이 목소리는 VoxCPM2로 따로 만든다(vox.py)
 'lulu':['F2',1,2,.97,'aecho=0.8:0.6:60:0.2'],'octo':['M3',-3,0,.95,''],'ghost':['M1',5,0,.98,'vib6:.025'],'dog':['M1',6,1,1.06,''],'bird':['F4',7,2,1.08,'']
}
BASE=['ajun','hae','joo','mom','dad','aunt','mimi'];KID=['ajun','hae','joo','gina','yuna'];ADULT=['mom','dad','aunt','mimi','woman','man','grandpa'];PEOPLE=KID+ADULT;ANIM=['bam','chum','dubu','gil'];SICK={'티라노':'rex','로봇':'robot','아기 공룡':'dinokid','곰돌이':'dubu','고래':'turtle'}
if __name__=='__main__':
    G=sys.argv[1];D=json.load(open('data.json'));O={};sent=lambda t:[x.strip() for x in re.findall(r'[^!?.]+[!?.]*',t)]
    ga=lambda w,a,b:w+(a if (ord(w[-1])-44032)%28 else b)
    def mine(t,i): # net.js의 mine
        n,c=D['NAMES'][i]
        if i==0:return t
        J={'가':'이','는':'은','를':'을','야':'이야','랑':'이랑','와':'과'};b=(ord(n[-1])-44032)%28>0
        return re.sub(r'아준이(?!네)(가(?=\s)|는|를|야|랑|와)?',lambda m:n+((J[m[1]] if b else m[1]) if m[1] else ''),t).replace('아준아',c)
    def put(vs,*ts):
        for v in [vs] if isinstance(vs,str) else vs:
            assert v in VOICE,v
            for t in ts:
                t=t.strip(' ,')
                if '아준' not in t or '우리 아준' in t: O[f'{v}|{t}']=1;continue
                for i,b in enumerate(BASE):
                    if v==b or '나는' not in t: O[f'{v}|{mine(t,i)}']=1 # 자기소개는 자기 목소리로만
                for s in sent(t):
                    if '아준' not in s: O[f'{v}|{s}']=1 # 직접 만든 이름은 빼고 읽는다(say.js의 noName)
    def args(s,i): # s[i]가 여는 괄호일 때 쉼표로 나눈 안쪽
        r=[];d=0;q='';a=i+1
        while i<len(s):
            c=s[i]
            if q:
                if c=='\\':i+=1
                elif c==q:q=''
            elif c in '\'"`':q=c
            elif c in '([{':d+=1
            elif c in ')]}':
                d-=1
                if d==0:return r+[s[a:i]]
            elif c==',' and d==1:r.append(s[a:i]);a=i+1
            i+=1
        return r
    lit=lambda a:[x for x in re.findall(r"'((?:[^'\\]|\\.)*)'",re.sub(r'`(?:[^`\\]|\\.)*`','',a)) if re.search('[가-힣]',x)]
    for f in sorted(os.listdir(G)):
        if not f.endswith('.js') or re.match('three|firebase|say|chat|cast',f):continue
        s=open(f'{G}/{f}').read()
        for m in re.finditer(r'\b(chat|talkAs|sayAs)\(',s):
            a=args(s,m.end()-1)
            if len(a)<2:continue
            w=a[0].strip();k=re.match(r"(?:byKey\()?'(\w+)'",w);vs=k[1] if k else PEOPLE if re.match(r'by(Pal|Net|Me)|lfWho|w$|voOf\(N',w) else ADULT if w.startswith('voOf(boss') else ANIM if w.startswith('byAnim') else 'cookie' if w=='byBoss()' else 'robot' if f=='park.js' else 'ghost' if f=='raid.js' else list(SICK.values()) if 'who[0]' in w else ['dog',*ANIM] if 'pt.k' in w else [*ANIM,'rex','mydino','dog'] if 'guest.k' in w else 'robot' if f=='ride.js' else []
            if isinstance(vs,str) and vs not in VOICE: vs=[]
            put(vs,*lit(a[1]))
            if 'lfWho' in w or w=='w': put(ANIM,*lit(a[1])) # 집에서는 동물 이웃도 같은 말을 한다
    src=lambda f:open(f'{G}/{f}').read();grab=lambda f,a:lit(re.search(a+r'.*',src(f))[0])
    # 사람: 인사, 부르는 말, 가족
    put(PEOPLE,'안녕!','오늘 뭐 하고 놀까?','만나서 반가워!','같이 춤추자!','받아!','같이 가자! 차도 같이 타자!','이따가 또 만나자!','안녕! 만나서 반가워!','우리는 친구!','폴짝폴짝!','좋아해!','폴짝!',*[c+'!' for _,c in D['NAMES']],'친구!')
    for i,(n,_) in enumerate(D['NAMES']): put(BASE[i],'안녕! 나는 '+ga(n,'이야!','야!'))
    O['mom|안녕! 나는 아준이 엄마야!']=O['dad|안녕! 나는 아준이 아빠야!']=1 # 내 이름으로 바꾸지 않는다
    REL={'엄마':['mom'],'아빠':['dad'],'할머니':['mimi'],'할아버지':['grandpa'],'이모':['aunt']};F='누나 언니 딸 고모 숙모 손녀 아내'.split()
    for r in D['RELS']:
        if r=='친구':continue
        put(REL.get(r) or (['gina','yuna','woman'] if r in F else PEOPLE if r in('동생','사촌','조카') else ['hae','joo','man']),f"안녕! {ga(r,'이야!','야!')}",f"안녕! 나는 네 {ga(r,'이야!','야!')}"); put(PEOPLE,f'우리 {r} 왔구나!')
    put('hae','안녕! 나는 네 친구야!');put(PEOPLE,*[x for m in re.findall(r"say: \[('[^\]]*)\]",src('family.js')) for x in lit(m)])
    # 심부름(errand.js)
    C=D['NC'];put(ADULT,*[f'{x} {C[i]} 개 사다 줄래?' for x in D['ERI'] for i in range(1,11)],*[x for x in grab('errand.js','const ERJ = ') if x.endswith('?')])
    # 일터와 도시락(work.js, lunch.js)
    put(ADULT,'어서 와!',*[x for x in re.findall(r"\bt: '([^']*)'",src('work.js'))],*[x for x in grab('work.js','const WHI = ')+grab('work.js','const FILM = ')+grab('work.js','const CURE = ') if re.search('[!?]$',x)],*[x for m in re.finditer(r'\ba\.ask\(',src('work.js')) for x in lit(args(src('work.js'),m.end()-1)[0])],*grab('lunch.js','const SEE = '))
    # 동물 이웃(animal.js, visit.js)
    for a,n in zip(ANIM,D['ANIMN']): put(a,f'안녕! 나는 {n}!',*[x for w in D['ANIMW'][a] for x in (f'{w} 갖고 싶어!',f'{w} 줘서 고마워!')],*[g[2] for g in D['GITO'] if g[1] in D['ANIMW'][a]],'이건 내 선물이야!',*[g[0]+'!' for g in D['GITO']],'정말 예쁘다!',*grab('visit.js','NBHI = '))
    # 공룡, 로봇, 인어, 환자
    for w,k in (('rexkid','rexkid'),('dinokid','dinokid')): put(k,*lit(re.search(w+r"', \[([^\]]*)\]",src('dino.js'))[1]))
    for k,v in (('dino','mydino'),('rex','rex'),('robot','robot'),('truck','man')): put(v,*[x for x in lit(re.search(r"\b"+k+r": \['.*?(\[[^\]]*\])\]",src('phone.js'))[1])])
    put('robot','로봇 친구입니다!',*[x+'!' for x in '만세 빙글빙글 폴짝 갸우뚱'.split()])
    put('lulu',*['안녕! 나는 인어 루루야!'],*re.findall(r"'(\S+ 갖고 싶어!)'",src('seatown.js')))
    for n,l in re.findall(r"\['([가-힣 ]+)', \(\) => .*?, [\d.]+, \[('[^\]]*')\]\]",re.search(r'const SICK = .*',src('mini.js'))[0]): put(SICK[n],*lit(l))
    for b in ('dog','bird'): put(b,*[f"{'멍멍!' if b=='dog' else '짹짹!'} {t}" for t in ('나를 따라와!','이쪽이야!','지도를 눌러 봐!','다 왔다!')])
    for k in D['CAMP']: O[k]=2 # 캠핑장의 영어 친구들(camp.js)
    L=[k for k in O if O[k]==2 or re.search('[가-힣]',k)];json.dump(L,open('cast.json','w'),ensure_ascii=False,indent=0);print('캐릭터 목소리',len(L),{v:sum(k.startswith(v+'|') for k in L) for v in VOICE})
