# 사용: plan.py 저장소폴더. clips.json(전체), new.json(아직 목소리 파일이 없는 것)
import json,re,sys,os
L=json.load(open('lines.json'));D=json.load(open('data.json'))
sent=lambda t:[x.strip() for x in re.findall(r'[^!?.]+[!?.]*',t)]
def mine(t,i):
    n,c=D['NAMES'][i]
    if i==0:return t
    t=re.sub(r'아준이가(?=\s)',n+'가',t);t=re.sub(r'아준이(?!네)',n,t);return t.replace('아준아',c)
key=lambda t:t.replace('\u2060','')
static=set(json.load(open('static.json')))
clips={}
for t in L:
    if t in static and '아준' not in t: clips[key(t)]=1
def have(t): # 게임(lib.js)의 찾기와 같은 규칙
    f=lambda x: x if x in clips else (x[:-1] if x[-1:] in '!' and x[:-1] in clips else x+'!' if x+'!' in clips else None)
    if f(t):return [f(t)]
    o=[]
    for s in sent(t):
        if f(s):o.append(f(s));continue
        for c in [q.strip() for q in s.split(',')]:
            if not f(c):return None
            o.append(f(c))
    return o
for t in L:
    for i in range(7):
        k=key(mine(t,i))
        if have(k):continue
        for s in sent(k):
            parts=[q.strip() for q in s.split(',')] if ' 개, ' in s else [s]
            for q in parts:
                if q not in clips and q+'!' not in clips: clips[q]=1
# 화면 글씨는 맨 나중에: 이미 있는 대사(느낌표가 붙은 것도)로 읽을 수 있으면 새로 만들지 않는다
U=json.load(open('ui.json'))
for t in U:
    for i in range(7):
        k=key(mine(t,i))
        if not have(k): clips[k]=1
allk=sorted({key(mine(t,i)) for t in L+U for i in range(7)})
assert all(have(k) for k in allk)
for c in json.load(open('cast.json')): clips[c]=1 # 캐릭터 목소리(cast.py): '목소리|글'
C=list(clips);print(len(allk),len(C),sum(map(len,C)))
json.dump(C,open('clips.json','w'),ensure_ascii=False,indent=0);json.dump(allk,open('all.json','w'),ensure_ascii=False)
def num(t):
    h=2166136261
    for c in t.encode():h=((h^c)*16777619)&0xffffffff
    s=''
    while h:s='0123456789abcdefghijklmnopqrstuvwxyz'[h%36]+s;h//=36
    return s.rjust(7,'0')
new=[c for c in C if not os.path.exists(f'{sys.argv[1]}/say/{num(c)}.mp3')];print('new',len(new));json.dump(new,open('new.json','w'),ensure_ascii=False,indent=0)
