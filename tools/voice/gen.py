# 사용: gen.py 조각번호 전체조각 씨앗 [목록파일]
import json,re,sys,os,subprocess,io,numpy as np,soundfile as sf
os.environ['OMP_NUM_THREADS']='1'
from supertonic import TTS
from cast import VOICE
i,n,seed=map(int,sys.argv[1:4]);C=json.load(open(sys.argv[4] if len(sys.argv)>4 else 'clips.json'))
t=TTS(auto_download=False,intra_op_num_threads=1);v=t.get_voice_style(voice_name='F1');v2=t.get_voice_style(voice_name='F3') # 영어 친구 코코(eng.js)
S='영 일 이 삼 사 오 육 칠 팔 구'.split();T=['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'];O=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉']
def sino(n):
    r=''
    for u,w in((1000,'천'),(100,'백'),(10,'십')):
        q=n//u;n%=u
        if q:r+=('' if q==1 else S[q])+w
    return r+(S[n] if n or not r else '')
def nat(n):
    if n==0:return '영'
    if n==100:return '백'
    if n==20:return '스무'
    return T[n//10]+O[n%10]
def norm(x):
    x=x.replace('ㄷ자 ','디귿자 ').replace('ㄱ자 ','기역자 ') # 주방 모양
    x=re.sub(r'^(\S) (더하기|빼기) (\S+) (\S!)$',r'\1, \2 \3, \4',x) # 식은 또박또박 끊어 읽는다
    x=re.sub(r'(\d+)개',lambda m:(nat(int(m[1])) if int(m[1])<=100 else sino(int(m[1])))+' 개',x)
    x=re.sub(r'(\d+)마리',lambda m:(nat(int(m[1])) if int(m[1])<=100 else sino(int(m[1])))+' 마리',x)
    x=re.sub(r'(\d+)도',lambda m:sino(int(m[1]))+' 도',x)
    return re.sub(r'\d+',lambda m:sino(int(m[0])),x)
def shape(w,sr,B): # 몸집: 목의 길이까지 바뀐 것처럼 통째로 올리고 내린다(아이, 작은 동물). 높이: 목소리 색은 두고 높낮이만 바꾼다
    _,size,pitch,speed,fx=B;k=2**(size/12)
    if fx.startswith('vib'): # ffmpeg의 vibrato는 깨진 값을 내서 직접 떨리게 한다
        f,d=map(float,fx[3:].split(':'));fx='';n=np.arange(len(w));w=np.interp(n+sr*d/(6.2832*f)*np.sin(6.2832*f*n/sr),n,w).astype(np.float32)
    a=f'asetrate={round(sr*k)},aresample={sr},rubberband=tempo={speed/k:.5f}:pitch={2**(pitch/12):.5f}:formant=preserved'+(','+fx if fx else '')
    b=io.BytesIO();sf.write(b,np.concatenate([w,np.zeros(sr//8,w.dtype)]),sr,format='WAV',subtype='FLOAT')
    o=subprocess.run(['ffmpeg','-v','error','-i','-','-af',a,'-ar',str(sr),'-ac','1','-f','f32le','-'],input=b.getvalue(),stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(o,np.float32).copy()
if __name__=='__main__':
    os.makedirs(f'w{seed}',exist_ok=True)
    for k,c in enumerate(C):
        if k%n!=i:continue
        f=f'w{seed}/'+__import__('hashlib').md5(c.encode()).hexdigest()[:12]+'.wav'
        if os.path.exists(f):continue
        who,_,c0=c.rpartition('|')
        if VOICE.get(who)=='kid':continue # kid.py가 만든다
        np.random.seed(seed*1000+7);x=norm(c0);en=not re.search('[가-힣]',x)
        if not re.search(r'[!?.]$',x):x+='.'
        B=VOICE.get(who) # [바탕 목소리, 몸집(반음), 높이(반음), 빠르기, 효과]
        w,_=t.synthesize(x,voice_style=t.get_voice_style(voice_name=B[0]) if B else v2 if en and re.match('[A-Z][a-z\']',x) else v,lang='en' if en else 'ko',total_steps=10);w=np.asarray(w).reshape(-1);sr=t.sample_rate
        if B:w=shape(w,sr,B)
        h=sr//100;e=np.sqrt(np.convolve(w**2,np.ones(h)/h,'same'));on=np.where(e>max(e.max()*.02,.002))[0]
        w=w[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)];fade=int(.02*sr);w[-fade:]*=np.linspace(1,0,fade)
        fr=e[e>e.max()*.1];g=.13/np.sqrt((fr**2).mean());w=w*g;p=abs(w).max();w=w*min(1,.95/p)
        sf.write(f,w,sr)
