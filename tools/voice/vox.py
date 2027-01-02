# 아이 목소리(boy, girl) 만들기. 규 님이 고른 견본 둘을 그대로 따라 하게 한다(VoxCPM2, Apache 2.0). 그래픽 장치 없이 한 마디에 12~30초
# 사용: vox.py 견본폴더 모델폴더 조각번호 나눌수 씨앗 [목록파일] (w씨앗/*.wav를 만든다). 견본폴더에는 v_boy7_2.wav, v_girl5_2.wav, 영어 견본 en_boy.wav, en_girl.wav. 다음은 pack.py
# 준비: pip install voxcpm torch==2.11.0 torchaudio==2.11.0 torchvision==0.26.0 (더 새 torch에서는 안 된다)
import sys,os,json,re,hashlib,torch,numpy as np,soundfile as sf
REF='안녕! 나는 아준이야! 우리 같이 놀자! 미끄럼틀 타러 갈래?';CLIP={'boy':'v_boy7_2.wav','girl':'v_girl5_2.wav'}
# 영어는 같은 아이가 영어로 말한 견본을 따라 해야 발음이 또렷하다
EN={'boy':('en_boy.wav',"Hi! I'm Ajun! Do you want to play with me?"),'girl':('en_girl.wav',"Hi! I'm Yuna! Do you want to play with me?")}
if __name__=='__main__':
    from voxcpm import VoxCPM
    src,md=sys.argv[1:3];i,n,seed=map(int,sys.argv[3:6]);torch.set_num_threads(max(1,os.cpu_count()//n));os.makedirs(f'w{seed}',exist_ok=True)
    C=[c for c in json.load(open(sys.argv[6] if len(sys.argv)>6 else 'new.json')) if c.split('|')[0] in CLIP][i::n];m=VoxCPM.from_pretrained(md,load_denoiser=False,optimize=False);sr=m.tts_model.sample_rate
    for c in C:
        f=f'w{seed}/'+hashlib.md5(c.encode()).hexdigest()[:12]+'.wav'
        if os.path.exists(f):continue
        who,x=c.split('|');f0,ref=(CLIP[who],REF) if re.search('[가-힣]',x) else EN[who];p=f'{src}/{f0}';torch.manual_seed(seed);w=np.asarray(m.generate(text=x,prompt_wav_path=p,prompt_text=ref,reference_wav_path=p,cfg_value=2.0,inference_timesteps=10),np.float32).reshape(-1)
        h=sr//100;e=np.sqrt(np.convolve(w**2,np.ones(h)/h,'same'));on=np.where(e>max(e.max()*.02,.002))[0];w=w[max(0,on[0]-int(.03*sr)):on[-1]+int(.08*sr)].copy();fade=int(.02*sr);w[-fade:]*=np.linspace(1,0,fade)
        q=e[e>e.max()*.1];w*=.13/np.sqrt((q**2).mean());w*=min(1,.95/abs(w).max());sf.write(f,w,sr);print(c,round(len(w)/sr,1),flush=True)
