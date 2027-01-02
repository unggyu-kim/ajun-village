# 사람들 소리 만들기: 놀이터의 아이들 웃음(kids)과 가게의 웅성거림(crowd). 게임 목소리와 같은 Supertonic 3으로 만든 소리를 여러 겹 겹친다. 녹음한 사람은 없다
# 쓰는 법: pip install supertonic soundfile numpy && cd tools/music && python3 crowd.py   -> tune/kids.mp3, tune/crowd.mp3 (길이 24초, 끝과 처음이 이어진다)
import os, subprocess, tempfile, numpy as np, soundfile as sf
from supertonic import TTS
SR, LEN, PAD = 24000, 24, .1; N = SR * LEN; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tune'); R = np.random.default_rng(5)
tts = TTS(auto_download=True)
def voice(text, name, fast): # fast: 빨리 돌려서 높고 짧게(아이 목소리)
    np.random.seed(int(R.integers(1e6))); w, _ = tts.synthesize(text, voice_style=tts.get_voice_style(voice_name=name), lang='ko', total_steps=8); w = np.asarray(w).reshape(-1)
    k = np.ones(441) / 441; on = np.where(np.sqrt(np.convolve(w ** 2, k, 'same')) > abs(w).max() * .03)[0]; w = w[on[0]:on[-1]]
    n = int(len(w) * SR / tts.sample_rate / fast); F = np.fft.rfft(w); w = np.fft.irfft(np.pad(F, (0, max(0, n // 2 + 1 - len(F))))[:n // 2 + 1], n); f = SR // 50; w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f); return w / np.sqrt((w ** 2).mean())
def put(b, w, at, v): b[(int(at * SR) + np.arange(len(w))) % N] += w * v # 끝을 넘으면 처음으로 이어진다
def far(b, lo, hi, tail, wet): # 멀리서 들리게: 높고 낮은 소리를 깎고 울림을 더한다. 둥글게 이어서 계산하므로 이음매가 없다
    f = np.fft.rfftfreq(N, 1 / SR); H = 1 / (1 + (f / hi) ** 4) / (1 + (lo / np.maximum(f, 1)) ** 4); t = np.arange(int(SR * tail)) / SR; ir = R.standard_normal(len(t)) * np.exp(-t / tail * 5); ir /= np.sqrt((ir ** 2).sum())
    return np.fft.irfft(np.fft.rfft(b) * H * (1 - wet + wet * np.fft.rfft(ir, N)), N)
def save(b, name):
    b = b / np.sqrt((b ** 2).mean()) * .1; b = np.tanh(b / .5) * .5; p = int(SR * PAD); w = np.concatenate([b[-p:], b, b[:p]])
    with tempfile.NamedTemporaryFile(suffix='.wav') as t: sf.write(t.name, w, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-map_metadata', '-1', '-ac', '1', '-b:a', '40k', f'{G}/{name}.mp3'], check=True)
    print(name, 'rms', np.sqrt((b ** 2).mean()).round(3), 'max', abs(b).max().round(2))
TALK = ['오늘은 무엇을 하고 놀까 생각해 봤어.', '저기 가면 재미있는 게 아주 많이 있대.', '어제 산 사과가 참 달고 맛있더라.', '비가 그치면 같이 걸어서 가 보자.', '이거 하나하고 저거 두 개 주세요.', '우리 집 강아지가 요즘 많이 컸어.']
V = [f'F{i}' for i in range(1, 6)]; A = V + [f'M{i}' for i in range(1, 6)]
b = np.zeros(N); LAUGH = ['<laugh>', '<laugh> 하하하하!', '꺄하하하하!', '까르르르, 히히히!', '우와아!', '이야호!', '꺄아!', '하하하, 히히히히!']
for i in range(17): put(b, voice(LAUGH[i % 8], V[i * 3 % 5], R.uniform(1.25, 1.5)), i * LEN / 17 + R.uniform(-.4, .4), R.choice([.35, .5, .7, 1]))
for i in range(22): put(b, voice(TALK[i % 6], V[i % 5], R.uniform(1.25, 1.45)), R.uniform(0, LEN), .09)
save(far(b, 300, 3800, .7, .45), 'kids')
b = np.zeros(N)
for i in range(70): put(b, voice(TALK[i % 6], A[i * 3 % 10], R.uniform(.95, 1.15)), R.uniform(0, LEN), R.uniform(.5, 1))
save(far(b, 180, 1500, 1.1, .7), 'crowd')
