# 게임 목소리 만들기

대사를 새로 넣거나 고치면 목소리 파일도 만들어야 한다. 파일이 없는 대사는 기기의 기본 기계 음성으로 읽고, 브라우저 콘솔에 `목소리 없음`이 찍힌다.

목소리: Supertonic 3의 `F1`(내장 목소리), 한국어, 10단계. 비용이 들지 않는다.

```
pip install supertonic soundfile numpy     # 모델은 처음 한 번 huggingface.co에서 받음(약 400MB)
# 받기가 멈추면 HF_HUB_DISABLE_XET=1을 앞에 붙인다
python3 -m http.server 8123                # 저장소 폴더에서. enum.js가 게임을 열어 이름표와 숫자를 읽음
mkdir work && cd work                      # 아래는 작업 폴더에서
node ../tools/voice/enum.js                # data.json
python3 ../tools/voice/lines.py ..         # lines.json: 대사 전체. 이름/숫자가 바뀌는 대사는 여기에 직접 적는다
python3 ../tools/voice/plan.py ..          # clips.json: 필요한 조각 전체, new.json: 아직 파일이 없는 조각
python3 ../tools/voice/gen.py 0 1 1 new.json # w1/*.wav (조각번호, 나눌 수, 씨앗, 목록). 새 조각만 만든다
python3 ../tools/voice/pack.py ..          # say/*.mp3, say-list.js
```

- `pick.json`에 `{"대사": 씨앗}`을 적으면 그 대사는 다른 씨앗(w2, w3 ...)으로 만든 것을 쓴다. 지금 게임에 쓴 선택이 들어 있다.
- `check.py`는 만든 목소리를 받아쓰기(faster-whisper)로 확인한다.
- 이미 있는 대사의 목소리를 다시 만들면 `say.js`의 `say-1`을 `say-2`로 올려야 기기가 새로 받는다.
