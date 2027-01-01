# say/ 폴더에 있는 파일로 say-list.js를 다시 쓴다. 다른 작업과 합치다가 say-list.js가 부딪치면 이것만 돌리면 된다. 사용: python3 tools/voice/list.py [저장소폴더]
import os,sys
G=sys.argv[1] if len(sys.argv)>1 else '.'
K=sorted(f[:-4] for f in os.listdir(G+'/say') if f.endswith('.mp3'))
assert all(len(k)==7 for k in K)
open(G+'/say-list.js','w').write("// say/ 폴더에 있는 목소리 파일 이름. 대사 글자로 만든 번호이며 say.js가 찾아 쓴다. 여러 작업을 합칠 때 덜 부딪치게 한 줄에 하나씩 적는다(tools/voice/list.py가 쓴다)\n(() => {\nconst SAY_LIST = `\n"+'\n'.join(K)+'\n`;\nshare({ SAY_LIST });\n})();\n')
print('목소리',len(K),'개')
