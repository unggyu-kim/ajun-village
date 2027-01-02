# 말하는 대사 전체 목록. 숫자와 이름이 바뀌는 대사는 가능한 값을 모두 넣는다.
import re,json,sys,os
G=sys.argv[1]; D=json.load(open('data.json')); L=[]; tp=lambda w:w+('은' if (ord(w[-1])-44032)%28 else '는'); add=lambda *a:L.extend(a)
UI=set("하루에 많아야 한 번 와서 장난을 치고, 가족과 함께 막아요. 다치거나 잃는 것은 없어요.|마을에서 놀고 있으면 1분 안에 와요. 밤이거나 다른 놀이를 하는 중이면 끝난 다음에 와요.|가끔 오기|오지 않기|지금 불러 보기|아래 글을 길게 눌러 복사하세요|복사했어요!|숫자를 4개 이상 넣어 주세요.|여러 번 틀렸어요. 10분 뒤에 다시 넣어 주세요.|비밀번호가 달라요. 다시 넣어 주세요.|오늘은 너무 여러 번 틀려서 잠겼어요. 내일 다시 넣어 주세요.|연결이 잘 안 돼요. 잠시 뒤에 다시 넣어 주세요.|답이 달라요. 다시 넣어 주세요.|지금은 혼자 놀기야. 곧 다시 연결해 볼게!|목소리는 암호화해서 친구 기기로만 보내고 저장하지 않아요. 글자와 사진은 보내지 않아요.|글자, 사진, 목소리는 보내지 않아요.|오늘은 무슨 일을 할까?|버스 타고 어디 갈까?|무엇을 만들까?|삑! 어린이입니다!|나는 누구?|준비!|별을 모으며 달까지!|시작!|선물!|새 곤충!|새 화석!|누구를 삭제할까요?|이대로 바꿀까요?|이대로 만들까요?|캐릭터를 삭제하려면 부모님이 답을 넣어 주세요.".split('|'))
skipped=[]; src=lambda f:re.sub(r'(?m)^ *stAdd\(.*$|\bn: \'[^\']*\', d1','',open(f'{G}/{f}').read().split('/* ---------- 부모님 설정')[0]) # 공부 단계 설명과 부모님 설정 아래는 부모님만 본다
for f in "real sand jet ride sights seatown dive tank models models2 village house bath walls baby main deco draw play friends bus phone mini race net voice sea ring num hero event stack family town kin next school joy yard fun dino errand raid menu open parent coop bed nature grow animal out visit cloth clothshop map fish sunny mail pay life view props bag put furn2 kitchen cook woods gather cost where roads news park hop work lunch candy candy2 timer sci think daily eng furn3 flower rail guide pet toys bell learn learn2".split():
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`",src(f+".js")):
        t=(m.group(1) or m.group(2) or '').replace('\\u2060','\u2060')
        if not re.search('[가-힣]',t) or '<' in t or '${' in t: continue
        if re.match(r'^[ ,:!]',t) or re.match(r'^(는|에|네|입니다|랑|한테|으로)( |도|집|로|으|\.)',t): skipped.append(t); continue
        if t in UI: skipped.append(t); continue
        if re.search(r'[!?.]$',t) or t in('저장 공간이 꽉 찼어',): add(t)
        else: skipped.append(t)
add(*[x+' 조각 남았어!' for x in '두 세 네 다섯 여섯 일곱 여덟 아홉 열'.split()],'어른!','아이!','어른이에요, 아이예요?') # 학교 시간의 피자 시계(bell.js), 캐릭터 만들기(kin.js)
# 이름표처럼 짧게 읽는 말
add(*D['FURN'],*D['TPL'],*D['CN'],*D['TOOLS'],*D['LABN'],*D['P2'],*D['SLOTS'],*D['NUM'],'물고기 도감','시작!')
add(*[x+'!' for x in D['NK'][1:13]],*D['NK'][1:11],'일','이','삼','사','오',*[f'하나{x}' for x in ()])
# 화면에 나오는 글씨(read.js가 읽는다): 이름표, 단추 글, 제목, aria-label. 따옴표 안의 글과 HTML 조각에서 저절로 모은다
W=[]; GARAM=re.compile(r'^(는|은|이|가|을|를|에|에도|네|이네|야|이야|랑|이랑|과|와|입니다|한테|으로|으로 .*|개|대|아|배달하자!)$')
def word(s):
    s=re.sub(r'\s+',' ',re.sub(r'[\u2b50+\u2212·×]',' ',s.replace('\u2060','').replace('\\u2060',''))).strip()
    if re.match(r'(play|miss|place|town|furn|at):',s): return # 그림이나 가는 곳(news.js)
    if re.search('[가-힣]',s) and not GARAM.match(s) and not re.match(r'^(에 |입니다|한테 |로$|버전|누르고 밀면|아준이네 마을\.)',s) and not re.match(r'^[,:!?.)]',s) and not re.search(r'[\\{}<>=;$|_]',s) and len(s)<50 and not (len(s)>14 and ' ' not in s): W.append(s)
for s in [*skipped,*UI]:
    if not s.startswith((' ',',','!')) and not s.endswith(' '): word(s)
html=re.sub(r'<script[\s\S]*?</script>','',open(G+'/index.html').read()); srcs=[html]
for f in sorted(os.listdir(G)):
    if f.endswith('.js') and not re.match(r'firebase|three|say|sw\.|acct|backup|parent|study|garden|notes|speed',f): srcs.append(src(f))
for i,s in enumerate(srcs):
    s=re.sub(r'\$\{ico\([^}]*\)\}','',s)
    for m in re.findall(r'aria-label="([^"$<]*)"',s): word(m)
    for q in ([s] if i==0 else re.findall(r'`(?:[^`\\]|\\.)*`|\'(?:[^\'\\\n]|\\.)*\'',s)):
        for m in re.findall(r'>([^<>`$]*[가-힣][^<>`$]*)(?=<)',q): word(m)
    if i: # 새 파일에 든 한글 이름표도 함께(위의 파일 이름 목록에 없어도 된다)
        for m in re.findall(r"'((?:[^'\\\n])*[가-힣](?:[^'\\\n])*)'",s):
            if '<' not in m and not m.startswith((' ',',','!')) and not m.endswith(' '): word(m)
iyo=lambda w:w+('이에요' if (ord(w[-1])-44032)%28 else '예요')
# 글자 사이에 이름이나 숫자가 끼는 이름표
W+=D['WORDS']+[f'{n} 환자' for n in ('곰돌이','로봇','티라노','고래','공룡','아기 공룡')]+[f'{n}쌓기' for n in ('동전','공룡','블럭','자동차')]+[f'{s} 근처' for s in D['ISLES']]+[iyo(r) for r in D['RELS']]+[f'{f} 자르기' for f in D['FOOD']]+[f'{i}등' for i in range(1,12)]+['흙 싣기','바퀴','푸의 꽃동산 가기','더 필요해요','꽃을 한 송이 심었어요','마리째','방 만들기 방 치우기','1층 가기','2층 가기']
# 숫자: 0~100, 몇백, 그리고 세는 말. 241개는 "200" + "41개"로 이어 읽는다(say.js의 numPlan)
W+=['중에서','별','개',*map(str,range(0,101)),*map(str,range(200,1000,100)),*map(str,range(1000,10000,1000)),*[f'{n}개' for n in range(0,101)],*[f'별 {n}개' for n in range(1,101)],*[f'{n}마리' for n in range(1,31)],*[f'{n}층' for n in range(1,10)],*[f'{n}마리째' for n in range(1,51)]]
json.dump(list(dict.fromkeys(W)),open('ui.json','w'),ensure_ascii=False)
json.dump([*L],open('static.json','w'),ensure_ascii=False)
# 일터와 도시락(work.js, lunch.js)
WKN=['사무실','방송국','동물병원','우체국','빵집','병원','학교','피자 가게']; add('우와! 회사까지 와 줬구나!','회사에 도시락 가져왔어! 맛있게 먹어!','도시락 배달 끝! 정말 잘했어!','도시락 배달 끝! 정말 잘했어! 별 세 개!','어서 와!','집에 있기!','별!','하트!','꽃!','웃는 얼굴!','주먹밥!','문어 소시지!','달걀말이!',*[w+'!' for w in WKN],*[f'{f}!' for f in D['FOOD']]); W+=[w+'에서 일해요' for w in WKN]+['일터 고르기','집에서 지내요']
# 길 안내(guide.js)
add(*[f'{b} {t}' for b in ('멍멍!','짹짹!') for t in ('나를 따라와!','이쪽이야!','지도를 눌러 봐!','다 왔다!')],'강아지를 따라가자!','파랑새를 따라가자!','꽃을 따 보자!','텃밭으로 가자!','곤충을 잡아 보자!','마을에 꽃이 피었어!','오늘은 특별한 날이야!')
# 시계탑(sights.js)과 로봇 춤(ride.js)
HN='한 두 세 네 다섯 여섯 일곱 여덟 아홉 열 열한 열두'.split()
for h in HN: add(f'빨간 바늘을 {h} 시로 돌려 봐!',f'{h} 시가 됐다!')
add('댕댕댕!',*[f'{x}!' for x in '하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열 열하나 열둘 만세 빙글빙글 폴짝 갸우뚱'.split()],*[f'별 {x} 개!' for x in '한 두 세 네 다섯'.split()],'출발! 슈우웅!')
# 생활 놀이(daily.js)
add('빵집에 가자!','마트에 가자!','꽃집에 가자!','유치원에 가자!','길을 건너야 해!','어느 통에 넣을까?','노란 단추를 눌러 보자!','빨간 바늘을 돌려 보자!','파란 긴 바늘을 돌려 보자!')
MI=['','십 분','이십 분','반','사십 분','오십 분']
for h in HN:
    for x in MI: add(f'{h} 시 {x}'.strip()+'!')
for a,h in [('아침','일곱'),('아침','여덟'),('아침','아홉'),('낮','열두'),('낮','세'),('낮','네'),('저녁','여섯'),('저녁','일곱'),('밤','아홉')]:
    for x in MI: add(f'{a} {h} 시 {x}'.strip()+'!')
add('맞았어!','다시 찾아보자!')
for b in ('종이','플라스틱','캔','유리','일반 쓰레기'): add(f'{b}!',f'{b} 통은 아니야!')
for t in re.findall(r"^  \w+: \['([^']+)', '(?:paper|plastic|can|glass|trash)'",src('daily.js'),re.M): add(t+'!')
for x in ('기뻐','슬퍼','화가 났어','졸려','무서워','깜짝 놀랐어'): add(f'친구는 지금 {x}!',x+'?')
add('무슨 일이 있었는지 다시 보자!')
# 영어 친구 코코(eng.js). 대문자로 시작하는 영어는 코코의 목소리로 만든다(gen.py)
EW='apple banana carrot milk tomato egg cake car star balloon train boat robot rabbit'.split(); EC='red blue yellow green'.split()
add("Hello! I'm Coco!",'Thank you! Yummy!','I love it!','Good job!','No, thank you!','One more, please!','Too many!','You are my best friend!')
add(*[f'{w}!' for w in EW],*[f'{w.capitalize()}, please!' for w in EW],*[f'{n}!' for n in 'one two three four five six'.split()])
for w in ('apple','banana','carrot','egg','star'): add(*[f'{n} {w}s, please!' for n in ('Two','Three','Four','Five')])
for w in ('ball','car','star','hat','balloon'):
    for c in EC: add(f'{c} {w}!',f'{c.capitalize()} {w}, please!')
for w in ('ball','star','hat'):
    for c in EC: add(*[f'{z} {c} {w}!' for z in ('big','small')],*[f'{z} {c} {w}, please!' for z in ('Big','Small')])
for a,b in re.findall(r"\['(\w+)', '(\w+)'\]",re.search(r'PAIRS = (\[\[.*?\]\])',src('eng.js'))[1]): add(f'{a.capitalize()} and {b}, please!')
for w in ('apple','banana','star','car'): add(*[f'Put the {w} {p}!' for p in ('in the box','on the table','under the table')])
add('상자 안에 놓아 보자!','탁자 위에 놓아 보자!','탁자 아래에 놓아 보자!','사과!','바나나!','별!','자동차!')
N=[n for n,_ in D['NAMES']]+['친구']; NN=[n.replace('아준','아\u2060준') for n in N]
NP=['아\u2060준이 엄마','아\u2060준이 아빠'] # 부모 이름(town.js의 whoIs). 다른 아이의 부모는 '엄마', '아빠'로 읽는다
for s in D['STOPS']: add(f'이번 정류장은 {s}입니다. 빨간 벨을 눌러 봐!',f'{s}에 도착했다!',f'{s}에 도착했다! 문을 누르면 들어갈 수 있어!')
OWNH=['해찬이네 집','주우네 집','엄마네 집','아빠네 집','이모네 집','미미네 집'] # 처음부터 있던 캐릭터가 이사 간 집
add(*[f'{n}으로 가자!' for n in OWNH])
for n in D['HOUSES']+OWNH+['친구 집']: # 직접 지은 이름이 든 말은 이름을 빼거나 '친구'로 바꿔 읽는다(say.js의 noName)
    add(f'{n}에 놀러 왔다!',f'이번 정류장은 {n}입니다. 빨간 벨을 눌러 봐!',f'{n}에 도착했다!',f'{n}에 도착했다! 문을 누르면 들어갈 수 있어!')
yap=lambda w:w+('이야' if (ord(w[-1])-44032)%28 else '야')
for r in D['RELS']: add(f'안녕! {yap(r)}!',f'안녕! 나는 네 {yap(r)}!',f'우리 {r} 왔구나!')
add(*[f'{i}분 남았습니다.' for i in range(1,61)],*[f'{i}분!' for i in range(5,61,5)]) # 놀이 시계(timer.js)
add('안녕!','오늘 뭐 하고 놀까?','같이 춤추자!','받아!','같이 가자! 차도 같이 타자!','이따가 또 만나자!','친구랑 같이 영차, 영차!','같이 놀자!','다음에 또 만나!','이 집을 우리 집으로 할까?')
for i in range(10,501,10): add(f'우와! 별을 {i}개 모았어!')
add('별을 아주 많이 모았어!')
for f in D['foods']: add(f'{f}! 냠냠냠!')
add(*[f'도장 쾅! 도장 {i}개!' for i in range(1,7)]) # 놀이공원(park.js)
add(*[f'{n}!' for n in ('놀이공원','공룡 마을')],*[f'{n}로 출발!' for n in ('아준이네 마을','무지개마을','햇살마을','공룡 마을')],'놀이공원으로 출발!')
for k,n,_ in D['SHOP']: add(f'{tp(n)} 벌써 샀어!',f'{n}! 살까?',f'{n}! 샀다! '+('집 꾸미기에서 놓아 보자!' if k=='가구' else '마을에 나가 보자!'))
# 옷가게(clothshop.js): 옷 이름은 SLOTS에서 온다
add('살까?','샀다!','옷장에 있어!','벌써 샀어!')
for f in D['FOOD']: add(f'{f}! 오늘은 다른 걸 찾아보자!',f'{tp(f)} 다 담았어!')
import itertools
for r,ks in D['RECIPE']:
    add(f'{r} 완성! 별 한 개!')
    for c in itertools.product(('한','두','세'),repeat=len(ks)): add(f'오늘은 {r} 재료를 사자! '+', '.join(f'{k} {q} 개' for k,q in zip(ks,c)))
for p in ('로봇 친구','우리 집','공룡 마을','마트','병원'): add(f'{p}에 배달하자!',f'{p}에도 배달하자!')
for e in ('불을 다 껐어! 최고의 소방관!','공룡이 다 나았어! 고마워!','택배 배달 끝! 정말 잘했어!','알 다섯 개를 다 찾았어!','둘이 힘을 합쳤어! 최고의 팀이야!','마을을 지켰어! 모두 힘을 합쳤어!'): add(e+' 별 세 개!')
for s in D['SONGS']: add(f'{s}! 반짝이는 건반을 눌러 봐!')
for b in D['BUILDS']: add(f'이제 크레인으로 {b}! 짓자!',f'{b}! 완성! 별 네 개!')
for n in N[:7]+NP: add(n+'!',f'안녕! 나는 {yap(n)}!',n+('이랑' if (ord(n[-1])-44032)%28 else '랑')+' 같이 영차, 영차!') # 돌아다니는 원래 캐릭터들
for c in ('아준아','해찬아','주우야'): add(c+'!')
iga=lambda w:w+('이' if (ord(w[-1])-44032)%28 else '가')
for n in NN+NP: add(f'{iga(n)} 놀러 왔어!',f'{n}, 다음에 또 만나!',f'{iga(n)} 술래야! 멀리 떨어지고 시작!',f'{iga(n)} 경주하재! 같이 할까?',f'{n}한테 전화 왔어!',f'{iga(n)} 집을 꾸미고 있어! 조금만 기다리자!',f'{iga(n)} 먼저 꾸미고 있어! 조금만 기다리자!')
add('로봇 경주하재! 같이 할까?')
add('일등이다! 별 3개!'); 
for r in range(2,11): add(f'{r}등! 정말 잘 달렸어! 별 {[3,2,1][r-1] if r<4 else 1}개!')
I=D['ISLES']
for s in I: add(f'보물이다! 지도 조각을 찾았어! {s}이 열렸어!',f'안개가 가득해! {s}에서 지도 조각을 먼저 찾자!',f'{s}에 도착! 빨간 표시를 파 보자!',f'{s}으로 출발!')
for f in D['FISH']: add(f'{f}, 또 만났네!',f'{f}! 새 물고기를 잡았다!')
for f in D["FODD"]: add(f"{f}! 물고기가 아니네!")
for b in D['BUGN']: add(f'{b}!',f'{b}, 또 잡았네!',f'{b}! 새 곤충을 잡았다!')
for b in D['FOSN']: add(f'{b}!',f'{b}! 화석을 찾았다!')
add(*[f+'!' for f in D['FISH']])
add(*[f'{x}!' for x in D['FOOD']+D['ANIMN']]) # 냉장고에서 꺼낸 재료, 파티에 부른 동물 이웃(life.js)
for a in D['ANIMN']:
    add(f'안녕! 나는 {a}!',f'{a} 집에 놀러 가자!',f'{a} 인형')
    for g,o,w in D['GITO']: add(f'안녕! 나는 {a}! {o} 갖고 싶어!')
for g,o,w in D['GITO']: add(f'{o} 갖고 싶어! {w}',f'{o} 줘서 고마워!',f'이건 내 선물이야! {g}!')
add(*D['EVL']); add(*[f'{g} 두 개를 받았어! 별 두 개!' for g in D['EVI']])
for g in D['GSEEDN']: add(f'{g}! 다 자랐다!',f'{g}! 잘 키웠다! 별 한 개!')
for c in D['CRAFTN']: add(f'{c}! 완성! 별 두 개!')
for x in '튤립 데이지 민들레 코스모스 장미 라벤더 해바라기 초롱꽃'.split(): add(f'{x}! 예쁜 꽃을 땄다!',f'{x}! 쏙 꽂았다!',x+'!') # flower.js
add(*D['TOYL']) # toys.js
for x in '곰이 토끼가 고양이가 오리가 강아지가'.split(): add(f'{x} 역에서 기다려! 태우러 가자!',f'{x} 탔다! 다음 역으로 가자!',f'{x} 내렸다! 태워 줘서 고마워!') # rail.js
add('손님','꽃꽂이')
for g,w in D['GITN']: add(f'{g} 더 있어야 해! {w}')
C,S=D['NC'],D['NS']
for a in range(6,11): add(f'다 맞혔어! 이제 {a}까지 해 보자! 별 다섯 개!')
for a in range(1,13):
    add(f'{C[a]} 마리가 더 탔었네! 이제 {C[min(a,10)]} 마리야. 출발을 눌러 봐!',f'지금 {C[a]} 마리야. {C[min(a,10)]} 마리까지 더 태우자!')
    if a>10: continue
    add(f'공룡 {C[a]} 마리를 버스에 태워 줘!',f'{C[a]} 마리 출발! 정말 잘 셌어!',f'{C[a]} 마리까지 더 태우자!',f'자동차 {C[a]} 대가 있어!',f'{C[a]} 대가 더 왔어!',f'사과가 {C[a]} 개 있어!',f'공룡이 {C[a]} 개를 냠냠 먹었어!')
    for b in range(1,11):
        if a+b<=10: add(f'맞았어! {S[a]} 더하기 {D["NJ"][b]} {S[a+b]}!')
        if b<=a: add(f'맞았어! {S[a]} 빼기 {D["NJ"][b]} {S[a-b]}!')
add('모두 몇 대일까? 다시 골라 봐!','남은 사과는 몇 개일까? 다시 골라 봐!')
# 장비
for g in D['HGEAR']: add(f'{g}!')
add('작게!','보통!','크게!','이층!','일층!','장난감!','가구!')
add('정말 예쁘다!',*[x+'!' for x in ('지붕','벽','문','우체통','울타리','왼쪽 마당','오른쪽 마당')])
add('가족이 모두 함께 이사해요')
# 블럭쌓기: 서른까지 세기
for n in range(1,31): add(D['STN'][n]+'!')
for n in range(1,30): add(f"{D['STC'][n]} 개 쌓았어!")
add('와르르!','새 기록이야!','딱 맞았다!','흔들흔들!','조심조심!','우와, 정말 높다!','별 다섯 개!')
# 학교와 유치원: 그림 낱말, 영어 낱말(gen.py가 영어로 읽는다), 모양과 색
for w,_ in D['EDU']: add(w+'!')
for w in D['HANW']: add(f'{w}! 어떤 글자로 시작할까?',f'{w[0]}! 다시 찾아볼까?',f'맞았어! {w}!')
for en in D['ENGW']: add(f'{en}! 어느 그림일까?',f'{en}! 다시 찾아볼까?',f'맞았어! {en}!')
for s in D['SHP']: add(f'{s} 찾아봐!')
for s in D['SH1']:
    for c in D['SHC']: add(f'{c} {s} 찾아봐!',f'큰 {c} {s} 찾아봐!',f'작은 {c} {s} 찾아봐!')
# 공부 단계가 오르면 나오는 것(school.js, num.js): 새 낱말, 자음과 모음 소리, 합친 글자, 낱말의 글자, 색과 수가 붙은 영어
for ko,en in D['EDU']: add(f'{ko}! 글자를 찾아봐!',f'{ko}! 다시 찾아볼까?',f'맞았어! {ko}!',f'{en}!',f'맞았어! {en}!',f'다 맞췄다! {ko}!',*[c+'!' for c in ko])
add(*[c for c in D['CONS']],*[v+'!' for v in D['VOWS']],*[c+'!' for c in D['SYL']],*[f'맞았어! {c}!' for c in D['SYL']],'만나면 무슨 글자가 될까?','글자를 찾아봐!','맞았어!','다시 찾아볼까?')
for x in D['ENX']: add(x+'!',f'맞았어! {x}!')
for a in range(1,21): add(*[f'{S[a]} 더하기',f'{S[a]} 빼기',D['NJ'][a],S[a]+'!',D['NK'][a]+'!'])
for a in range(11,21): add(f'자동차 {C[a]} 대가 있어!',f'사과가 {C[a]} 개 있어!')
for n in range(1,100): add(D['SINO'][n]+'!')
add('지금은','블록 열 개가 막대 하나가 됐어!','막대와 블록으로 만들어 봐!','더 놓아 보자!','조금 빼 보자!')
for n in range(1,100): add(f'지금은 {D["SINO"][n]}!')
for n in range(1,10): add(f'막대 {C[n]} 개',f'블록 {C[n]} 개!',f'막대 {C[n]} 개!')
for a in range(2,6):
    add(f'접시마다 사과가 {C[a]} 개씩 있어!')
    for b in range(2,7): add(f'맞았어! {S[a]} {S[b]}',f'{S[a]} {S[b]}')
add(*D['HGL'],'첫 글자를 찾아서 끼워 봐!','블록을 붙여서 만들어 보자!','다시 읽어 볼까?')
add('모두 몇 개일까? 다시 골라 봐!')
add(*D['MOVES'],'다시 찾아볼까?','어떤 글자로 시작할까?','어느 그림일까?','맞았어!')
# 그림자, 퍼즐, 따라 쓰기, 깜짝 알
for w in D['ENGK']: add(f'{w}! 다시 찾아볼까?',f'맞았어! {w}!',f'다 맞췄다! {w}!')
for w in D['TRN']: add(f'{w}! 반짝이는 점을 따라가 봐!',f'{w}! 정말 잘 썼어!')
for w in D['TOYS']: add(f'{w}! 깜짝 선물이 나왔다! 별 한 개!')
# 시계탑(next.js)
for h in ('한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'): add(f'지금은 {h} 시야!',f'지금은 {h} 시 반이 넘었어!')
# 마을 놀러가기(towns.js)
add('아준이네 마을에 왔다!','무지개마을에 놀러 왔다!','햇살마을에 놀러 왔다!','공룡 마을에 놀러 왔다!')
# 마을 지도(map.js)
add(*[f'{n} 가자!' for n in D['MAPN']],'친구 집으로 가자!','친구한테 가자!','무지개마을!','햇살마을!','아준이네 마을!','놀이공원!','과자 도시!','공룡 마을!')
# 햇살마을 놀이(sunny.js)
add('올려 주세요!','하나, 둘, 셋!','아이스크림 트럭이 왔어!','딸랑딸랑!','아이스크림 트럭아, 이리 와!','피자를 콕콕 눌러 봐!','찾았다!')
for x in D['PZTN']: add(f'{x}!',f'{x}도 올려 보자!')
add(*[f'{x}!' for x in D['ICFN']+D['ICTN']+D['SNPN']])
# 과자 도시(candy.js, candy2.js)
for x in D['CDS']: add(f'{x}!',f'지금은 {x}!',f'여기에는 {x}!')
add(*[f'{x}!' for x in D['CDW']],'완성!','어서 타!','반짝이는 곳에 끼우자!','재료를 모아서 갖다주자!','앞에 있는 것부터 짓자!','이런 재료가 필요해!','모아서 가져다줘!','별 두 개!','별 다섯 개!')
for x in D['SNPN']+['푸','치즈','크림']: add(f'{x}!',f'{x} 입에 쏙 넣어 주자!')
# 별 쓰는 곳(pay.js)
add(*D['PAY'],*[f'{n}!' for n in D['RIDEN']],'버스!','불꽃놀이!','탈까?','먹을까?','할까?','별이 모자라!','별을 주우러 갈까?','삑!','하나에 별 2개!','무엇을 먹을까?','새 장난감이 나왔다!','또 만났네!','냠냠냠!','맛있다!','별 세 개를 눌러서 넣어 봐!','손잡이를 빙글빙글 돌려 봐!','동그란 알을 콕 눌러서 열어 봐!'); W+=['별나무','뽑기 기계','뽑아 보기','사 먹기','별 주기','타 보기']; add(*[f'별이 {n}개 더 필요해요' for n in range(1,11)])
# 재료 찾기 안내(where.js)
add(*D['WHERE'])
# 편지(mail.js)
add(*D['MAIL'],'선물을 열어 봐!','선물이야!','옷장에 있어!')
# 게시판(news.js)
add('해 보러 가기','다음')
# 가방(bag.js)
add('재료!','먹을 것!','보물!',*[f'{x}!' for x in D['FODD']+D['TOYS']],*[f'{g[0]}!' for g in D['GITO']])
# 만들고 얻는 가구(furn2.js, deco.js, grow.js)
add(*[f'{x}!' for x in ('내 가구','의자','식탁','침대','불','깔개','화분','살림','바깥','지금 만들 것','벽걸이','장난감')],'집에 놓아 보자!',*[f'{w}' for g,o,w in D['GITO']])
# 잠수(dive.js)
add(*[f'{g[0]}! 캤다!' for g in D['GITO']],*[y for t in D['TREN'] for y in (f'{t}!',f'{t}! 옛날 보물을 찾았다!',f'{t}! 또 찾았네!')])
# 과학관(sci.js, think.js)
add(*D['SCI'],*[f'{n} {m}개 중에서 {i}개' for n,m in (('물에 퐁당',5),('색 섞기',5),('로봇',5),('자석 놀이',4),('미로 찾기',3)) for i in range(1,m+1)])
# 가족 심부름
for n in [*NN[:7],*NP,'가족']: add(f'{iga(n)} 부탁이 있대!',f'{n}한테 가져다주자!',f'{n}한테 가자!')
for x in D['ERI']:
    add(f'{x}! 오늘은 다른 걸 찾아보자!')
    for i in range(1,11): add(f'{x} {C[i]} 개 사다 줄래?')
for i in range(1,11): add(f'{C[i]} 개를 담자!')
# 케이크 크림 바르기(fun.js)
add(*[f'{x} 크림! 쓱쓱 발라 보자!' for x in ('하얀','분홍','하늘','연두')],'반짝반짝! 깨끗해졌다! 별 한 개!')
add('치즈, 어디 있니? 찾아보자!','크림, 어디 있니? 찾아보자!','우리 집으로 가져가자!','우리 집으로 가자!','가족에게 가져다주자!','가족에게 가자!','심부름 끝! 정말 잘했어! 별 세 개!')
add('새 놀이가 열렸어! 강아지를 따라가자!','새 놀이가 열렸어! 파랑새를 따라가자!')
L=list(dict.fromkeys(L)); json.dump(L,open('lines.json','w'),ensure_ascii=False); print(len(L)); print('SKIPPED',' | '.join(dict.fromkeys(skipped)))
