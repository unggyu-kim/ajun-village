import json,re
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
    if t in static and '아준' not in t: clips[t]=1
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
allk=sorted({key(mine(t,i)) for t in L for i in range(7)})
assert all(have(k) for k in allk)
C=list(clips);print(len(allk),len(C),sum(map(len,C)))
json.dump(C,open('clips.json','w'),ensure_ascii=False,indent=0);json.dump(allk,open('all.json','w'),ensure_ascii=False)
