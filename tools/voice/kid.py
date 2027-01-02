# 아이 목소리(cast.py의 VOICE가 'kid'인 boy, girl)를 만든다. 사용: kid.py new.json (작업 폴더에서, gen.py와 pack.py 사이에)
# VoxCPM2(openbmb, Apache 2.0). kid/*.flac은 "일곱 살 남자아이", "다섯 살 여자아이"라는 설명만으로 만든 가상의 목소리이고, 규 님이 견본을 듣고 골랐다. 모든 말을 이 짧은 소리에 맞춰 만들어서 늘 같은 아이로 들린다
# 필요한 것: pip install voxcpm faster-whisper librosa torch==2.11.0 torchaudio==2.11.0 torchvision==0.26.0 (더 새 torch에서는 열리지 않는다). 그래픽 장치가 없으면 한 마디에 10~30초
# 짧은 말은 가끔 다르게 읽으므로 받아쓰기, 길이, 높이를 보고 나쁘면 다른 씨앗으로 다시 한다. 끝까지 애매한 말은 kid-bad.json에 적는다
import json,re,sys,os,hashlib,difflib,unicodedata,numpy as np,soundfile as sf,librosa,torch
from voxcpm import VoxCPM
from faster_whisper import WhisperModel
H=os.path.dirname(os.path.abspath(__file__));SAID='안녕! 나는 아준이야! 우리 같이 놀자! 미끄럼틀 타러 갈래?';EN={'boy':"Hi! I'm Ajun! Do you want to play with me?",'girl':"Hi! I'm Yuna! Do you want to play with me?"};TRY=5
C=[c for c in json.load(open(sys.argv[1])) if re.match(r'(boy|girl)\|',c)];os.makedirs('w1',exist_ok=True)
m=VoxCPM.from_pretrained(os.environ.get('VOX','openbmb/VoxCPM2'),load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate;asr=WhisperModel('small',device='cpu',compute_type='int8')
def f0(w):
    f=librosa.pyin(librosa.resample(w,orig_sr=sr,target_sr=16000),fmin=120,fmax=650,sr=16000)[0];return float(np.nanmedian(f)) if np.isfinite(f).any() else 0
def trim(w): # gen.py와 같은 다듬기와 크기
    h=sr//100;e=np.sqrt(np.convolve(w**2,np.ones(h)/h,'same'));on=np.where(e>max(e.max()*.02,.002))[0];w=w[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)].copy();n=int(.02*sr);w[-n:]*=np.linspace(1,0,n)
    fr=e[e>e.max()*.1];w=w*.13/np.sqrt((fr**2).mean());return w*min(1,.95/abs(w).max())
REF={v:f0(librosa.load(f'{H}/kid/{v}.flac',sr=sr)[0]) for v in('boy','girl')};bad=[]
for i,c in enumerate(C):
    f='w1/'+hashlib.md5(c.encode()).hexdigest()[:12]+'.wav'
    if os.path.exists(f):continue
    v,_,t=c.partition('|');en=not re.search('[가-힣]',t);r=f'{H}/kid/{v}-en.flac' if en else f'{H}/kid/{v}.flac';n=len(re.sub(r'[^가-힣a-zA-Z]','',t))/(3 if en else 1);best=None
    for s in range(1,TRY+1):
        torch.manual_seed(s);w=trim(np.asarray(m.generate(text=t,prompt_wav_path=r,prompt_text=EN[v] if en else SAID,reference_wav_path=r,cfg_value=2.0,inference_timesteps=10),np.float32).reshape(-1));d=len(w)/sr;p=f0(w)/REF[v]
        x=' '.join(q.text for q in asr.transcribe(librosa.resample(w,orig_sr=sr,target_sr=16000),language='en' if en else 'ko',beam_size=3)[0]);cl=lambda q:unicodedata.normalize('NFD',re.sub(r'[^가-힣a-z]','',q.lower())) # 자음과 모음으로 견준다: '받아'는 '바다'로 들리는 것이 맞다
        like=difflib.SequenceMatcher(None,cl(t),cl(x)).ratio();ok=.11*n<d<.33*n+1 and .72<p<1.5;k=like+(0 if ok else -.5)
        if not best or k>best[0]:best=(k,w,s,round(d,1),round(p,2),x)
        if k>.84:break
    sf.write(f,best[1],sr)
    if best[0]<.8:bad.append([c,*best[2:],round(best[0],2)]);json.dump(bad,open('kid-bad.json','w'),ensure_ascii=False,indent=0)
    print(i+1,len(C),c,*best[2:],round(best[0],2),flush=True)
