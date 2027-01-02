# 여러 조각을 이어서 한 번에 받아쓰고, 조각마다 글자가 순서대로 나오는지 본다
import json,sys,hashlib,re,librosa,numpy as np,random
from faster_whisper import WhisperModel
i,n,seed=map(int,sys.argv[1:4]);C=json.load(open(sys.argv[4] if len(sys.argv)>4 else 'clips.json'));random.Random(5).shuffle(C)
sz=int(sys.argv[5]) if len(sys.argv)>5 else 7;B=[C[a:a+sz] for a in range(0,len(C),sz)]
m=WhisperModel('small',compute_type='int8',cpu_threads=1);o=open(f'asrb{seed}-{sz}-{i}.jsonl','w')
for k,b in enumerate(B):
    if k%n!=i:continue
    ys=[]
    for c in b: ys+=[librosa.load(f'w{seed}/'+hashlib.md5(c.encode()).hexdigest()[:12]+'.wav',sr=16000)[0],np.zeros(14000,np.float32)]
    b=[c.split('|')[-1] for c in b];t=''.join(s.text for s in m.transcribe(np.concatenate(ys),language='ko',beam_size=1,temperature=0,condition_on_previous_text=False)[0])
    o.write(json.dumps([b,t],ensure_ascii=False)+'\n');o.flush()
