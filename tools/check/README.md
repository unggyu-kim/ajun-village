# 내보내기 전 검사와 새 놀이 만들기

## 검사

```
cd tools/check && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci      # 처음 한 번(브라우저가 없는 컴퓨터면 npx playwright install chromium도)
node names.js      # 몇 초. 이름 겹침, 없는 이름, 저장 자리, 버전 번호
node plays.js      # 1분. 놀이를 모두 열어 눌러 보고 마을로 돌아온다. 일부만: node plays.js big:pizza town:
node saves.js      # 30초. 예전 기록이 그대로 열리는지, 백업과 되돌리기
node speed.js      # 1분. 곳마다 얼마나 무거운지
node server.js     # 20초. 계정 기록과 백업을 진짜 규칙으로(아래 연습용 Firebase가 켜져 있을 때만)
```

PR을 올리거나 main이 바뀌면 GitHub Actions(`.github/workflows/check.yml`)가 모두 저절로 돌린다. **PR을 main의 최신 상태와 합친 다음, 검사가 모두 초록색일 때만 합친다.** main에 들어가면 바로 아이 기기에 나간다.

연습용 Firebase: 빈 폴더에 `firebase.json`(`{"database":{"rules":"rules.json"},"emulators":{"auth":{"port":9099},"database":{"port":9000},"ui":{"enabled":false}}}`)과 `__PASSWORD__`를 `1234`로 바꾼 `rules.json`(`database.rules.json`의 사본)을 두고 `npx firebase-tools@14 emulators:start --project ajun-village`.

진짜 기기의 속도는 게임 주소 뒤에 `?speed`를 붙여 열면 화면 왼쪽 아래에 나온다.

## 이름 규칙

파일은 모두 `index.html`이 차례로 읽는 보통 스크립트이고, 파일 하나가 통째로 `(() => { ... })()` 안에 있다. 그 안의 이름은 다른 파일과 겹쳐도 된다.

```js
// 놀이동산: 무엇을 하는 파일인지 한 줄
let parkOn = 0; // 괄호 밖의 let: 다른 파일이 값을 바꾸기까지 하는 이름만
(() => {
share({ openPark });            // function은 맨 위에서 내놓아도 된다
const RIDES = { ... };          // 이 파일에서만 쓴다
function openPark() { ... }
share({ RIDES });               // const는 만든 다음에 내놓는다. 다른 파일이 쓸 때만
})();
```

- 다른 파일의 이름은 그쪽에서 `share`했으면 그냥 쓴다. `names.js`가 빠뜨린 것과 겹친 것을 알려 준다.
- 다른 파일의 함수를 감싸서 바꾸려면(`openNum = w('num', openNum)`처럼) 그 이름이 괄호 밖의 `let`이어야 한다.

## 새 놀이를 더할 때

1. 새 파일을 만들고 `index.html`에 `<script>`를 더한다. 기대는 파일보다 뒤, `boot()`보다 앞에 둔다.
2. 할 일 화면에 나올 놀이는 `BIG.이름 = [제목, 색, 그림 만드는 함수, 시작하는 함수]`로 넣는다. 그러면 `plays.js`가 저절로 검사한다. 마을에 놓는 것은 `V.act`, 집 가구는 `FURN`과 `HOMEACT`, 마을은 `TOWNS`에 넣으면 역시 저절로 검사된다.
3. 나가는 단추의 id는 `-x`로 끝낸다. 검사 도구가 그 단추로 놀이에서 나온다.
4. 새로 저장할 것은 `lib.js`의 `PERCH`(캐릭터마다, 계정에도)나 `PICS`(캐릭터마다, 기기에만)에 넣는다. 그래야 캐릭터끼리 섞이지 않고 백업에도 들어간다. 지금 있는 저장 자리의 이름이나 모양은 바꾸지 않는다.
5. 화면에 3D가 많은 새 마을이나 놀이는 `speed.js`의 `AT`에 더하고 `node speed.js --save`.
6. 새 대사와 새 글씨는 `tools/voice/README.md`대로 목소리를 만든다. 화면 글씨는 `read.js`가 저절로 읽어 준다. `plays.js`가 목소리 파일이 없는 글을 끝에 알려 준다(고장으로 치지는 않는다).
7. `index.html`의 버전(`VER`, `?v=`, `#ver`), `version.json`을 함께 올리고 `CHANGELOG.md` 맨 위에 적는다. 여러 작업이 함께 진행될 때는 합치기 직전에 번호를 정한다.
