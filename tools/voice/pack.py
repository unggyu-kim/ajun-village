# 조각마다 고른 wav를 mp3로 만들고 목록(say-list.js)을 쓴다
import json,os,sys,hashlib,subprocess
from concurrent.futures import ThreadPoolExecutor
G=sys.argv[1];C=json.load(open('clips.json'));P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'pick.json');pick=json.load(open(P)) if os.path.exists(P) else {}
def key(t):
    h=2166136261
    for c in t.encode():h=((h^c)*16777619)&0xffffffff
    s=''
    while h:s='0123456789abcdefghijklmnopqrstuvwxyz'[h%36]+s;h//=36
    return s.rjust(7,'0')
K=[key(c) for c in C];assert len(set(K))==len(K);os.makedirs(G+'/say',exist_ok=True)
for f in os.listdir(G+'/say'):
    if f[:-4] not in K:os.remove(f'{G}/say/{f}')
def go(a):
    c,k=a;f=f'w{pick.get(c,1)}/'+hashlib.md5(c.encode()).hexdigest()[:12]+'.wav'
    if not os.path.exists(f):
        assert os.path.exists(f'{G}/say/{k}.mp3'),c
        return # 전에 만든 목소리는 그대로 둔다
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-map_metadata','-1','-ac','1','-ar','24000','-b:a','48k','-write_xing','1',f'{G}/say/{k}.mp3'],check=True)
list(ThreadPoolExecutor(4).map(go,zip(C,K)))
open(G+'/say-list.js','w').write('// say/ 폴더에 있는 목소리 파일 이름. 대사 글자로 만든 번호이며 say.js가 찾아 쓴다. 여러 작업을 합칠 때 부딪치지 않게 한 줄에 하나씩 적는다\n(() => {\nconst SAY_LIST = `\n'+'\n'.join(sorted(K))+'\n`;\nshare({ SAY_LIST });\n})();\n')
