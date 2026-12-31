# 아준이네 마을

아이패드 가로 화면용 3D 놀이 페이지. 빌드 없이 `index.html`을 열면 됩니다.

사진, 그림, 꾸민 집은 서버로 보내지 않고 쓰는 기기의 브라우저에만 저장됩니다. 친구 접속을 켜면 캐릭터 위치, 옷 번호, 정해진 인사만 Firebase로 주고받습니다. 목소리는 기기끼리 암호화해 주고받으며(WebRTC) 저장하지 않습니다. 바로 이어지지 않으면 Open Relay 무료 중계 서버를 거칩니다. Firebase에는 연결 신호만 잠깐 남습니다.

Firebase 보안 규칙은 `database.rules.json`(게시할 때 `__PASSWORD__`를 실제 비밀번호로 바꾸며, 바꾼 파일은 공개 저장소에 올리지 않음), 버전별 수정사항은 `CHANGELOG.md`에 있습니다.

3D: three.js 0.160.0 (MIT, `three-LICENSE.txt`)

목소리: 게임이 읽어 주는 말은 사람이 녹음한 것이 아니라 AI로 만든 음성입니다. [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)(OpenRAIL-M)의 내장 목소리로 만들었고, 만드는 방법은 `tools/voice/README.md`에 있습니다.
