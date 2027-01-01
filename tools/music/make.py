# 배경 음악 만들기: songs.py의 악보를 FluidR3 악기 소리로 연주해 tune/*.mp3로 만든다. 쓰는 법은 README.md
import os, struct, subprocess, sys, tempfile, wave
import numpy as np
from songs import SONGS
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../tune'); SF = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
RATE, PAD, TPQ = 32000, .1, 480  # PAD: 앞뒤로 덧붙이는 이음매(초). music.js의 PAD와 같아야 한다
NOTE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
CHORD = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'M7': (0, 4, 7, 11)}

def pitch(s):  # 'F#5' -> 78
    n = NOTE[s[0]]; i = 1
    while s[i] in '#b': n += 1 if s[i] == '#' else -1; i += 1
    return n + 12 * (int(s[i:]) + 1)
def chord(s):
    i = 2 if len(s) > 1 and s[1] in '#b' else 1
    return pitch(s[:i] + '4') % 12, CHORD[s[i:]]
def near(pc, lo): return lo + (pc - lo) % 12  # lo 바로 위에 있는 그 음

def melody(text, beats, name):  # '마디 | 마디', 마디는 '음 길이 음 길이 ...'. r은 쉼표
    l, t = [], 0
    for i, bar in enumerate(text.split('|')):
        w = bar.split(); n = 0
        for p, d in zip(w[::2], w[1::2]):
            if p != 'r': l.append((t + n, float(d), pitch(p)))
            n += float(d)
        assert abs(n - beats) < 1e-6, f'{name}: {i + 1}번째 마디의 길이가 {n}박'
        t += beats
    return l, t

def vlq(n):
    b = [n & 127]; n >>= 7
    while n: b.append(n & 127 | 128); n >>= 7
    return bytes(b[::-1])

def build(name, s):
    rng = np.random.RandomState(len(name) * 7 + ord(name[0])); beats = s['beats']; ev = []; t0 = 0
    chans = {}; order = [c for c in range(16) if c != 9]
    def ch(inst):
        if inst == 'drum': return 9
        if inst not in chans: chans[inst] = order[len(chans)]
        return chans[inst]
    def put(t, d, p, v, c):
        v = int(np.clip(v + rng.randint(-5, 6), 1, 127)); t += abs(rng.normal(0, .008)); ev.append((t, 1, 0x90 | c, p, v)); ev.append((t + max(.05, d), 0, 0x80 | c, p, 0))
    for sec in s['form']:
        part = s['parts'][sec['p']]; mel, n = melody(part['mel'], beats, name + ' ' + sec['p']); bars = [b.split() for b in part['ch'].split('|')]
        assert len(bars) * beats == n, f'{name} {sec["p"]}: 가락은 {n / beats}마디, 화음은 {len(bars)}마디'
        for inst, octv, vel in sec['lead']:
            for t, d, p in mel: put(t0 + t, d * .94, p + 12 * octv, vel + (6 if t % beats == 0 else 0), ch(inst))
        if 'low' in sec:  # 가락 아래 3도나 6도쯤의 화음 속 음
            inst, vel = sec['low']
            for t, d, p in mel:
                b = bars[int(t // beats)]; r, k = chord(b[int((t % beats) / beats * len(b))]); q = next(x for x in range(p - 3, p - 13, -1) if (x - r) % 12 in k)
                if d >= 1: put(t0 + t, d * .94, q, vel, ch(inst))
        for i, b in enumerate(bars):
            for j, c in enumerate(b):
                r, k = chord(c); span = beats / len(b); at = t0 + i * beats + j * span
                for inst, pat, vel, lo in s['comp'] + sec.get('comp', []):
                    tones = sorted(near((r + x) % 12, lo) for x in k); bass = near(r, lo); fifth = near((r + 7) % 12, lo)
                    for step in pat.split():  # 시각:길이:무엇(c 화음, b 으뜸음, f 5도, 0~9 펼친 화음)
                        a, d, w = step.split(':'); a, d = float(a), float(d)
                        if a >= span - 1e-6: continue
                        if w == 'c':
                            for q, x in enumerate(tones): put(at + a + q * .012, d, x, vel, ch(inst))
                        else: put(at + a, d, bass if w == 'b' else fifth if w == 'f' else tones[int(w) % len(tones)] + 12 * (int(w) // len(tones)), vel, ch(inst))
            for key, pat, vel in s.get('drum', []) + sec.get('drum', []):
                for a in pat.split(): put(t0 + i * beats + float(a), .2, key, vel, 9)
        t0 += n
    return ev, t0, chans

def midi(ev, total, chans, s, times=3):
    l = [(0, 0, 0xC0 | c, int(i), None) for i, c in chans.items()]
    for i, c in chans.items(): l += [(0, 0, 0xB0 | c, 91, s.get('rev', 52)), (0, 0, 0xB0 | c, 93, 8), (0, 0, 0xB0 | c, 7, 100)]
    l += [(0, 0, 0xB9, 91, 40), (0, 0, 0xB9, 7, 88)]
    for n in range(times): l += [(t + n * total, *x) for t, *x in ev]
    l.sort(key=lambda e: (round(e[0] * TPQ), e[1])); b = b'\0\xff\x51\x03' + int(6e7 / s['bpm']).to_bytes(3, 'big'); last = 0
    for t, _, st, a, v in l: q = round(t * TPQ); b += vlq(q - last) + bytes([st, a] if v is None else [st, a, v]); last = q
    b += b'\0\xff\x2f\0'; return b'MThd' + struct.pack('>IHHH', 6, 0, 1, TPQ) + b'MTrk' + struct.pack('>I', len(b)) + b

def make(name):
    s = SONGS[name]; ev, total, chans = build(name, s); sec = total * 60 / s['bpm']
    with tempfile.TemporaryDirectory() as d:
        m, w, o = [os.path.join(d, x) for x in ('a.mid', 'a.wav', 'b.wav')]; open(m, 'wb').write(midi(ev, total, chans, s))
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-r', '44100', '-F', w, SF, m], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        f = wave.open(w); x = np.frombuffer(f.readframes(f.getnframes()), np.int16).reshape(-1, 2).mean(1) / 32768
        # 세 번 이어 연주한 것의 가운데를 잘라 앞 연주의 울림이 처음에 겹치게 하고, 끝과 처음을 부드럽게 섞는다. 그래서 되풀이해도 끊긴 자리가 들리지 않는다
        n, q = round(sec * 44100), round(PAD * 44100); k = np.linspace(0, 1, q); y = x[n:2 * n].copy(); y[:q] = y[:q] * k + x[2 * n:2 * n + q] * (1 - k)
        x = np.concatenate([y[-q:], y, y[:q]]); x = x - x.mean()
        x = x * 10 ** (-20 / 20) / np.sqrt((x ** 2).mean()); x = np.where(np.abs(x) > .7, np.sign(x) * (.7 + .25 * np.tanh((np.abs(x) - .7) / .25)), x)
        f = wave.open(o, 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100); f.writeframes((x * 32767).astype(np.int16).tobytes()); f.close()
        os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, name + '.mp3')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', o, '-ar', str(RATE), '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', p], check=True)
    print(f"  {name}: {{ len: {sec:.5f} }},   // {os.path.getsize(p) // 1024}KB, 가장 큰 소리 {np.abs(x).max():.2f}")

if __name__ == '__main__':
    for k in sys.argv[1:] or SONGS: make(k)
