# 내보내기 전 검사와 새 놀이 만들기

## 검사

```
cd tools/check && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci      # 처음 한 번(브라우저가 없는 컴퓨터면 npx playwright install chromium도)
node names.js      # 몇 초. 이름 겹침, 없는 이름, 저장 자리, 버전 번호
node plays.js      # 1분. 놀이를 모두 열어 눌러 보고 마을로 돌아온다. 일부만: node plays.js big:pizza town:
node saves.js      # 30초. 예전 기록이 그대로 열리는지, 백업과 되돌리기
node speed.js      # 1분. 곳마다 얼마나 무거운지
node place.js      # 30초. 마을에 놓은 물건이 다른 기기에도 똑같이 보이는지, 놓은 사람만 옮기는지(연습용 Firebase가 켜져 있을 때만)
node server.js     # 20초. 계정 기록과 백업을 진짜 규칙으로(아래 연습용 Firebase가 켜져 있을 때만)
node together.js   # 1분. 친구와 함께 보는 집 파티와 식사를 두세 화면으로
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
7. 음악은 저절로 나온다. 새 마을이나 놀이에 제 음악을 주려면 `tools/music/README.md`.
8. `index.html`의 버전(`VER`, `?v=`, `#ver`), `version.json`을 함께 올리고 `CHANGELOG.md` 맨 위에 적는다. 여러 작업이 함께 진행될 때는 합치기 직전에 번호를 정한다.
8. 마을 게시판에 올릴 새 소식을 `news.js`의 `NEWS` 맨 위에 `[버전, 날짜, [[그림, 글]]]`로 한두 줄 더한다. 네 살 아이도 알아듣는 쉬운 말로 쓰고, 지난 소식은 지우지 않는다. 글을 읽어 주므로 목소리도 만든다. 맨 위 소식의 버전이 다르면 `names.js`에서 걸린다.

## 마을에 건물을 놓을 때 (roads.js, next.js, towns.js)

- 무지개마을과 햇살마을의 찻길은 `ROADS`의 둥근 네모다. 새 건물은 인도 바깥이나 안쪽에 문이 화면 앞(+z)을 보게 놓고, `onRoad(마을, x, z)`가 참인 자리는 피한다. 마을이 짓는 일은 `townLazy`의 목록에 더한다. 탈것(`V.ride`)만은 그 밖에서 만든다(`parkCar`).
- 길, 가로등, 나무, 긴 의자, 꽃은 `makePaths`, `makeLamps`, `makeTrees`, `makeBenches`, `makeFlowers`에 자리만 적으면 한 덩어리로 그린다.
- 건물을 더하거나 옮기면 `map.js`의 `MPL`(문 앞 자리)과 `MPD`(그림 자리), 사람들이 걷는 `family.js`의 `WALK`, 버스가 서는 `bus.js`의 `STOPS`도 함께 고친다.
- 비워 둔 빈터 [x, z]: 무지개마을 (23, -93), (8, -168), (-24, -98), (34, -95). 햇살마을 (189, -24), (124, 46), (156, 52). 집 하나(약 9×7)가 들어간다.

## 여러 기기에서 같은 장면 보기 (life.js의 lfSync)

한 번 알리면 되는 일은 `emote(번호, 받을 기기)`, 늦게 온 친구도 봐야 하는 장면은 자리 정보의 `s`에 숫자 하나로 계속 적어 둔다(집 안에서는 탈것이 없어 비어 있다). 숫자 하나에 53비트까지만 들어간다. 쓰고 있는 `emote` 번호: 1~10, 21~23, 1000부터(심부름), 2000~2203(같이 들기), 2300(몬스터), 2500과 2501(파티).

## 그림 분위기와 속도 (look.js)

- 빛, 그늘, 가장자리 하늘빛은 `mat()`, `texMat()`으로 만든 것에 저절로 들어간다. 새 놀이에서 따로 할 일은 없다.
- 움직이지 않는 것은 다 만든 뒤 `bake([묶음], stillMat)`으로 합친다. 그리는 묶음이 하나로 줄고, 눈 오는 날 위에 눈이 쌓인다. 움직이는 부분은 `bake([묶음, 움직이는 묶음...])`처럼 목록에 넣는다. 탈것은 `bakeRide(o)`.
- 나무 `tree`, `pine`, `palm`, 덤불 `shrub(묶음, x, y, z, 크기, 색)`, 기와지붕 `roofTiles`, 벽돌 길 색 `pave('#f3e3bd')`, 풀밭 `V.ground[0].material`. 나무를 여러 그루 심을 때는 `makeTrees`.
- `mat(색).color`를 바꿔 색을 바꾸는 방법은 합친 물건에는 듣지 않는다.
- three.js를 새 판으로 바꾸면 고칠 자리를 못 찾을 때 look.js가 바로 오류를 낸다.

## 손맛과 표정 (feel.js, models.js의 makeKid)

새 놀이는 아래만 부르면 다른 놀이와 같은 수준이 된다.

- 누름 `snd.tap()`, 하나 맞힘 `snd.star()`, 끝까지 해냄 `snd.yay()`, 다시 해 보기 `snd.no()`. 별이 튀고, 물건이 통통 튀고, 색종이가 쏟아지고, 아이가 웃거나 갸우뚱하는 것은 저절로 따라온다.
- 3D 물건을 누르는 놀이는 main.js의 `ray`나 `find`로 찾는다. 그래야 누른 물건이 저절로 튄다. 튀면 안 되는 것(바닥, 벽)에는 `userData.still3 = 1`.
- 3D 반짝이 `burst(장면, x, y, z, 색들, 개수, 높이)`. 색을 주지 않으면 색종이와 별, 노란색이면 별, 분홍색이면 하트, 물과 흙 색이면 동그라미. 조각을 직접 만들어 던지지 않는다(그리는 묶음이 는다).
- 끌어다 놓는 놀이는 집을 때 `grabFx(물건)`, 놓을 때 `dropFx(물건)`. 더 튀기려면 `jelly(물건 또는 단추, 세기)`.
- 사람: `k.feel('joy' | 'wow' | 'hmm' | 'sad' | 'sleep' | 'yum', 초)`, `k.act('hop' | 'wow' | 'clap' | 'nod' | 'tilt' | 'laugh')`, `k.look([x, z])`. 매 장면 `k.step(dt, 빠르기)`를 불러야 움직인다. 조각을 합칠 때는 `bake(k.parts())`.
- 말하는 입은 `chat(누구, 대사)`면 저절로 움직인다. 미니게임에서 아이가 아닌 누가 말하면 `m.says = () => 그 사람`. 새 등장인물은 `lip(0~1)`이 있으면 입을 움직인다.

## 진짜처럼 해 보는 놀이 (real.js)

누르면 상만 주는 놀이는 만들지 않는다. 아이가 손으로 직접 하고, 한 만큼 눈앞에서 달라져야 한다.

- 그림 설명: `showHow([[x, y, z], ...])`. 커다란 손가락이 첫 점을 누르고 나머지 점으로 끌고 간다. 점이 하나면 꾹 누르는 모습. 화면을 누르면 저절로 사라진다.
- 마을 안에서 아이 눈높이로: `m.eye = [눈 x, y, z, 보는 곳 x, y, z, 넓이(도)]`를 두고 `eyeMini(m, 음악)`. 놀이가 `m.eye`를 바꾸면 카메라가 따라간다. 눈으로 볼 때는 `kid.g.visible = false`, 나올 때는 저절로 다시 보인다.
- 물줄기 `sprayM(부모, [[x, z, 물방울 수, 너비]])`, 눈앞의 물방울 `lensDrops(개수)`, 세로 막대 `gauge(0~1)`(값 없이 부르면 사라짐).
- 저절로 나오는 그림 설명: 놀이에 `m.how = () => [점들]`을 두면 시작할 때와 가만히 있을 때마다 지금 할 일을 손가락이 보여 준다. 점은 `[x, y, z]`나 단추(`barBtn()`, `barBtn('.ok')`). 보여 줄 것이 없으면 `null`. 모든 새 놀이에 넣는다.
- 축하 장면 `m.party({ text, stars, at: [x, z], a, then, tick })`. 화면이 밖으로 나와 만세 하는 아이를 보여 준다. 별은 들어와서 처음 끝냈을 때만 준다. 그동안 `m.busy()`가 참이다. 글 뒤에 "별 다섯 개!"가 저절로 붙는다.
- 손가락 자리: `groundHit(y)`는 그 높이의 땅 `[x, z]`, `onScreen(x, y, z)`와 `fingerAt()`은 화면 자리(돌리기, 밀어서 차기). 화면을 확 바꿀 때는 `m.cut = 1`.
- 본보기: ride.js(미끄럼틀, 그네, 로봇 춤, 축구), sights.js(오리, 시계, 꽃밭, 풍차, 등대, 화산).
- 모래(sand.js)는 칸마다 높이를 가진다. `dig`, `heap`, `pat`, `stamp`로 바꾸고 `settle`이 흘러내리게 한다.
