# 게임 목소리 만들기

대사를 새로 넣거나 고치면 목소리 파일도 만들어야 한다. 파일이 없는 대사는 기기의 기본 기계 음성으로 읽고, 브라우저 콘솔에 `목소리 없음`이 찍힌다.

안내와 칭찬의 목소리: Supertonic 3의 `F1`(내장 목소리), 한국어, 10단계. 대문자로 시작하는 영어 말은 영어 친구 코코의 말이라 `F3`으로 만든다(낱말만 읽을 때는 소문자로 적어 `F1`). 비용이 들지 않는다.

```
pip install supertonic soundfile numpy     # 모델은 처음 한 번 huggingface.co에서 받음(약 400MB)
# 받기가 멈추면 HF_HUB_DISABLE_XET=1을 앞에 붙인다
python3 -m http.server 8123                # 저장소 폴더에서. enum.js가 게임을 열어 이름표와 숫자를 읽음
mkdir work && cd work                      # 아래는 작업 폴더에서
node ../tools/voice/enum.js                # data.json
python3 ../tools/voice/lines.py ..         # lines.json: 대사 전체. 이름/숫자가 바뀌는 대사는 여기에 직접 적는다
python3 ../tools/voice/cast.py ..          # cast.json: 캐릭터마다 다른 목소리로 읽을 대사
python3 ../tools/voice/plan.py ..          # clips.json: 필요한 조각 전체, new.json: 아직 파일이 없는 조각
python3 ../tools/voice/gen.py 0 1 1 new.json # w1/*.wav (조각번호, 나눌 수, 씨앗, 목록). 새 조각만 만든다
python3 ../tools/voice/kid.py new.json     # 아이 목소리(boy, girl)만. 아래 '아이 목소리' 참고
python3 ../tools/voice/pack.py ..          # say/*.mp3, say-list.js
```

- `pick.json`에 `{"대사": 씨앗}`을 적으면 그 대사는 다른 씨앗(w2, w3 ...)으로 만든 것을 쓴다. 지금 게임에 쓴 선택이 들어 있다.
- `check.py`는 만든 목소리를 받아쓰기(faster-whisper)로 확인한다.
- 없는 것만 만든다. 이미 있는 대사의 목소리를 다시 만들면 `say.js`의 `say-1`을 `say-2`로 올려야 기기가 새로 받는다.

## 캐릭터마다 다른 목소리 (cast.js, cast.py)

캐릭터가 하는 말은 그 캐릭터의 목소리로 나온다. 안내, 미션, 칭찬, 숫자는 전과 같은 `F1`이다. 글 채팅(`raw`)은 기기 목소리 그대로다.

- 아이 목소리는 남자아이 `boy`와 여자아이 `girl` 둘이고, 규 님이 견본을 듣고 골랐다. 어른 목소리를 올려 만든 아이 목소리는 이상하게 들려서 쓰지 않는다. `kid.py`가 VoxCPM2(Apache 2.0)로 만들고, `kid/*.flac`에 맞춰 만들어서 늘 같은 아이로 들린다. 실제 아이 목소리를 본뜨지 않는다. 필요한 것은 `kid.py` 맨 위에 있고, 다시 확인할 말은 `kid-bad.json`에 남는다. 영어(캠핑장 손님, camp.js)는 같은 아이가 영어로 말한 `kid/*-en.flac`에 맞춘다. 한국어 견본에 맞추면 짧은 영어 넷 가운데 하나가 다른 말로 들렸다.
- 누가 어떤 목소리인지는 `cast.js`(사람은 `voOf`, 나머지는 `voPlay`), 어떤 소리인지는 `cast.py`의 `VOICE`: 바탕 목소리, 몸집(아이와 작은 동물은 위로, 티라노는 아래로), 높이, 빠르기, 효과.
- 파일 이름은 `목소리|글`로 만든 번호라서 같은 글도 목소리마다 따로 있다. 안내 목소리는 전처럼 글만으로 만든다.
- 새 대사: `chat(byPal(f), '글')`, `chat(byKey('rex'), '글')`은 그대로 쓰면 된다. 대화창이 아닌 곳은 `talkAs('robot', '글', '이어서 안내가 할 말')`이나 `sayAs('robot', '글', { soft: 1 })`. 따옴표로 쓴 글은 `cast.py`가 저절로 모으고, 이름이나 숫자가 끼는 글만 `cast.py`에 적는다.
- 그 캐릭터의 파일이 없으면 말 전체를 안내 목소리로 읽는다. 놀이는 멈추지 않는다.
- 새 캐릭터: `cast.js`의 `VOKEYS`에 이름을, `cast.py`의 `VOICE`에 소리를 더한다. 한 캐릭터의 소리를 바꾸면 그 캐릭터의 파일을 지우고 다시 만든 다음 `say.js`의 `say-1`을 올린다.

## 글씨 읽어 주기 (read.js)

아이가 글씨를 못 읽어서, 화면에 나오는 글씨를 모두 읽어 준다. 새 화면을 만들 때 읽는 코드를 따로 넣을 필요는 없다.

- `panel()`로 연 화면은 제목과 `.note`를 읽고, 위의 스피커 단추가 글씨를 차례로 읽는다. 글씨나 단추를 누르면 그 글씨를 읽는다. 게임이 그 자리에서 `say`나 `talk`로 말했으면 그 말만 나온다.
- 미션이나 부탁처럼 꼭 들어야 하는 말은 `say(글, { keep: 1, must: 1 })`. 하던 말이 끝나면 읽고, 다른 말이 끊지 못하고, 친구가 말하는 중에도 읽는다.
- 별 값은 별 그림(`ico('star')`) 바로 뒤에 숫자를 쓰거나 `⭐×15`로 쓴다. "별 15개"로 읽는다. `3 / 40`은 "40개 중에서 3개"로 읽는다.
- 읽으면 안 되는 곳에는 `data-noread`를 붙인다. 그림만 있는 단추에는 `aria-label`을 쉬운 말로 적는다(그 말을 읽는다).
- `lines.py`가 게임 파일의 이름표, 단추 글, `aria-label`을 저절로 모은다. 그래서 새 글씨는 위의 순서대로 돌리기만 하면 목소리가 생긴다. 이름이나 숫자가 글 가운데에 끼는 것만 `lines.py`에 직접 적는다.
- 빠진 것 찾기: `DUMB=/tmp/dumb.json node tools/check/plays.js`. 놀이를 모두 열어 보고 목소리 파일이 없는 글을 적어 준다. 없어도 기계 음성으로는 읽는다.
- 합칠 때 `say-list.js`가 부딪치면 `python3 tools/voice/list.py`.
