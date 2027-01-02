# 배경 음악 만들기

곡은 모두 이 게임을 위해 새로 지었고, FluidR3 악기 소리(Frank Wen, MIT)로 연주한다. 비용이 들지 않는다. 사람이 연주하거나 녹음한 것은 없다.

```
apt-get install fluidsynth fluid-soundfont-gm ffmpeg && pip install numpy    # 처음 한 번
cd tools/music && python3 make.py            # 전부. 한 곡만: python3 make.py sun
```

나온 줄의 `len`을 `music.js`의 `TUNES`에 적는다. 길이가 다르면 되풀이할 때 튄다. 이미 있는 곡을 고쳤으면 `music.js`의 `tune-1`을 `tune-2`로 올려야 기기가 새로 받는다.

## 새 마을이나 놀이에 음악 넣기

1. `songs.py`에 곡을 더한다. 여덟 마디짜리 A와 B만 지으면 악기를 바꿔 가며 1분쯤으로 늘려 준다. 가락은 `C5 1 E5 .5`처럼 음과 길이(박)이고, 마디 길이가 안 맞으면 알려 준다.
2. `python3 make.py 이름`을 하고 `TUNES`에 `이름: { len: 나온 숫자 }`를 넣는다.
3. 언제 나올지:
   - 마을: 곡 이름을 `TOWNS`의 이름과 같게 짓는다. 그러면 끝이다. 있는 곡을 같이 쓰려면 `TOWNS.이름.tune = 'sun'`. 둘 다 없으면 아준이네 마을 곡이 나온다.
   - 놀이 화면(`openMini(m)`): `m.tune = '이름'`, 음악이 없어야 하면 `'none'`. 적지 않으면 `play`.
   - 그 밖(물속, 몬스터가 쳐들어온 동안): `tuneAt(() => 그때인가 && '이름')`.
4. 장소의 소리: 놀이 화면은 `m.air = 'hospital'`, 마을의 한 곳은 `music.js`의 `SPOT`에 `[x, z, 들리는 거리, { kids: .26 }]`. 아이들 웃음(`tune/kids.mp3`)과 웅성거림(`tune/crowd.mp3`)은 `python3 crowd.py`로 만든다. 음악을 끈 채 잰 크기는 평균 -37dB쯤이고, 말하는 동안에는 반으로 줄어든다. 더 크게 하지 않는다.
5. 그 마을의 새소리는 `TOWNS.이름.birds = 'sun'`처럼 고른다. 파도 소리와 발소리(길, 돌, 풀, 모래, 나무, 눈)는 저절로 난다. 길은 `castShadow`가 없는 납작한 판이면 알아본다.
