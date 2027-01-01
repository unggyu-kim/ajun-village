// 게시판: 마을마다 서 있고, 누르면 새 소식(업데이트 기록)이 나온다. 열면 새 소식의 제목만 읽어 주고, 소식을 누르면 그림으로 한 걸음씩 어떻게 하는지 보여 준다
(() => {
share({ noticeBoard, openNews, newsGo });
Object.assign(IC, {
  news: '<path d="M8 14h32v24H8z" fill="#d99a5b"/><path d="M12 18h11v9H12zM26 18h10v7H26zM13 30h9v5h-9zM26 28h10v7H26z" fill="#fff"/><path d="M5 15L24 5l19 10" fill="none" stroke="#ff5a48" stroke-width="5"/><path d="M13 38v6M35 38v6" stroke="#a06a43" stroke-width="4"/>',
  zebra: '<path d="M3 8h42v32H3z" fill="#5d6078"/><path d="M9 11v26M17 11v26M25 11v26" stroke="#fff" stroke-width="5" stroke-linecap="butt"/><path d="M33 12h10v24H33z" fill="#2f3550"/><circle cx="38" cy="18" r="4" fill="#8b4a4a"/><circle cx="38" cy="29" r="4.200" fill="#39d86a"/>',
  ear: '<path d="M8 19h8l11-9v28l-11-9H8z" fill="#3f9df5"/><path d="M32 17q5 7 0 14M37 12q9 12 0 24" fill="none" stroke="#3f9df5" stroke-width="4"/>'
});
/* ---------- 소식 ----------
   새 버전을 올릴 때마다 맨 위에 [버전, 날짜, [[그림, 글], ...]]를 더한다. 지난 소식은 지우지 않고 쌓아 둔다.
   네 살 아이도 알아듣게 쉬운 말로 짧게 쓴다. 그림은 IC에 있는 이름이나 그림 주소를 돌려주는 함수. 새 글은 목소리도 만든다(tools/voice/README.md) */
const NEWS = [
  ['1.81.0', '2027-01-01', [[() => thumb('Bpal', BIG.pal[2]), '영어로 말하는 코알라 코코가 캠핑카를 타고 왔어!'], [() => thumb('Broad', BIG.road[2]), '신호등을 보고 손 들고 길을 건너 보자!'], [() => thumb('Bbin', BIG.bin[2]), '쓰레기를 나눠서 버리면 새 물건이 돼!'], [() => thumb('Bclock', BIG.clock[2]), '시계 바늘을 돌리면 해도 뜨고 달도 떠!'], [() => thumb('Bheart', BIG.heart[2]), '친구 마음을 알아맞히고 꼭 안아 주자!']]],
  ['1.79.0', '2027-01-01', [['clock', '우리 집 앞에 큰 놀이 시계가 생겼어! 몇 분 놀지 정하고 시작을 눌러 봐!'], ['run', '자동차랑 버스 정류장이 이제 안 부딪혀!'], ['album', '내가 그린 탈것을 치울 수 있어! 그림은 사진첩에 들어가!'], ['house', '아준이네 집 벽에 액자가 생겼어! 꾸미기에서 옮길 수 있어!']]],
  ['1.78.0', '2027-01-01', [[() => TOWNS.candy.pic(), '과자 도시를 짓고 있어! 재료를 모아서 갖다줘!'], ['gift', '건물이 다 지어지면 바로 놀 수 있어! 초콜릿에 과일을 퐁당!'], ['star', '도시가 완성되면 불꽃놀이 축제를 열자!'], ['putdown', '이제 물건을 마을에도 놓을 수 있어! 그네랑 의자를 놓아 봐!'], ['push', '마을에 놓은 그네를 타고 힘껏 밀어 봐! 슝! 높이 올라가!'], ['net', '내가 놓은 것은 친구들한테도 보여! 모두 함께 놀자!']]],
  ['1.77.0', '2027-01-01', [[() => thumb('mlunch', MISS.lunch.make), '도시락을 싸서 아빠 회사에 갖다줄 수 있어!'], [() => wkPic('office'), '사무실이랑 방송국이 생겼어! 놀러 가서 일을 도와주자!'], [() => wkPic('post'), '햇살마을에 우체국이랑 동물병원이 생겼어!'], [() => thumb('Bschool', BIG.school[2]), '학교랑 유치원에 새 문제가 아주 많이 생겼어!'], ['star', '잘하면 더 멋진 문제가 나와!'], ['news', '게시판에서 소식을 누르면 어떻게 하는지 그림으로 알려 줘!']]],
  ['1.76.0', '2027-01-01', [[() => thumb('Bsand', BIG.sand[2]), '모래성 놀이가 진짜 모래가 됐어! 삽으로 퍼서 높이 쌓아 봐!'], [() => TOWNS.rain.pic(), '무지개마을 분수를 꾹 눌러 봐! 물이 하늘까지 올라가!'], [() => TOWNS.sun.pic(), '등대에 올라가서 길 잃은 배를 불빛으로 찾아 줘!'], [() => thumb('Bstack', BIG.stack[2]), '그네, 시계탑, 꽃밭, 오리 연못! 이제 진짜로 해 볼 수 있어!'], [() => thumb('Bdig', BIG.dig[2]), '어떻게 하는지 모르겠으면 기다려 봐! 손가락이 보여 줄 거야!'], ['party', '친구랑 같은 집에 있으면 파티를 같이 할 수 있어! 촛불도 같이 불자!'], ['snack', '친구랑 식탁에 앉아서 같이 밥 먹을 수 있어!'], ['shelln', '진주를 세 개 캐면 바닷속 마을 문이 열려!'], ['gift', '인어 루루에게 선물을 주면 인어로 변신할 수 있어!']]],
  ['1.75.1', '2027-01-01', [['town', '밤에 가로등 불빛이 더 예뻐졌어!']]],
  ['1.75.0', '2027-01-01', [[() => TOWNS.park.pic(), '놀이공원이 생겼어! 롤러코스터랑 대관람차를 타자!'], ['jump', '폴짝폴짝 발판을 건너서 물 미끄럼틀을 타 봐!'], ['ticket', '처음 온 날은 표가 공짜야!']]],
  ['1.74.0', '2027-01-01', [[() => stagePic(0), '가끔 몬스터가 마을에 놀러 와! 가족이랑 다 같이 막아 보자!'], ['sword', '몬스터를 톡톡 누르면 돼! 대장은 풍선을 타고 집에 가!']]],
  ['1.73.0', '2027-01-01', [['town', '나무가 몽글몽글해졌어! 바람이 불면 살랑살랑 흔들려!'], ['snow', '눈이 오면 지붕에도 눈이 소복소복 쌓여!']]],
  ['1.72.0', '2027-01-01', [['dive', '바다로 걸어 들어가면 튜브를 타고 헤엄칠 수 있어!'], ['spade', '바닷속에 잠수해서 보물을 캐 보자!'], ['fishy', '수족관에 물고기를 넣고 먹이를 줄 수 있어!']]],
  ['1.71.0', '2027-01-01', [['house', '한 가족에 집은 하나씩! 온 가족이 한집에 모여 살아!']]],
  ['1.70.0', '2027-01-01', [['gift', '새 가구가 아주 많이 생겼어! 재료를 모아서 뚝딱 만들어 봐!'], ['color', '가구를 누르면 색깔을 바꿀 수 있어!'], ['star', '별을 많이 모으면 로켓 침대도 살 수 있어!'], ['pot', '밥때가 되면 엄마 아빠가 밥을 차리고 불러! 식탁에 앉아서 같이 먹자!'], ['fishy', '잡은 물고기로 맛있는 요리를 만들 수 있어!']]],
  ['1.69.0', '2027-01-01', [['tune', '마을마다 다른 음악이 나와! 어떤 음악이 제일 좋아?'], ['ear', '바닷가에 가면 파도 소리가 들려! 새소리도 찾아봐!']]],
  ['1.68.0', '2027-01-01', [[() => TOWNS.rain.pic(), '무지개마을이 아주 커졌어! 시계탑도 있고 꽃집도 있어!'], [() => TOWNS.sun.pic(), '햇살마을도 커졌어! 빙글빙글 풍차랑 등대를 찾아봐!'], ['zebra', '찻길이 생겼어! 건널목 단추를 누르면 초록불이 켜져!'], ['tmap', '지도에서 마을을 누르면 바로 놀러 갈 수 있어!'], ['news', '마을마다 게시판이 생겼어! 새 소식을 읽어 줄게!']]],
  ['1.67.0', '2027-01-01', [['ear', '글씨를 누르면 소리로 읽어 줘!']]],
  ['1.66.0', '2027-01-01', [['gift', '가방이 생겼어! 모은 걸 모두 볼 수 있어!']]],
  ['1.65.0', '2027-01-01', [['star', '잘하면 별이 팡팡 터지고 색종이가 내려와!'], ['heart', '사람들이 웃고 놀라고 입을 움직이며 말해!']]],
  ['1.64.0', '2027-01-01', [['zzz', '침대에 누워 보고 의자에 앉고 불도 켤 수 있어!']]],
  ['1.63.1', '2027-01-01', [['run', '길이 넓어졌어! 이제 씽씽 걸어도 안 부딪혀!']]],
  ['1.63.0', '2027-01-01', [['gift', '모은 별이랑 꾸민 집을 꼭꼭 지켜 줄게!']]],
  ['1.62.0', '2027-01-01', [['heart', '이모네 집에 아기 은우가 태어났어! 토닥토닥 재워 줘!']]],
  ['1.61.0', '2027-01-01', [['bath', '화장실에 예쁜 타일을 붙일 수 있어!']]],
  ['1.60.0', '2027-01-01', [['rod', '낚시할 때 물고기가 더 힘껏 당겨! 영차!'], ['sword', '몬스터가 더 튼튼해졌어! 힘을 모아 보자!']]],
  ['1.59.0', '2027-01-01', [['zoom', '집 안을 두 손가락으로 크게 볼 수 있어!']]],
  ['1.57.0', '2027-01-01', [['house', '가족이랑 같이 요리하고 밥을 먹을 수 있어!'], ['party', '집에서 파티도 열 수 있어!']]],
  ['1.51.0', '2027-01-01', [['sun', '햇살마을에 피자 가게랑 아이스크림 트럭이 생겼어!'], ['water', '바닷가에서 물놀이도 하고 숨바꼭질도 하자!']]],
  ['1.50.0', '2027-01-01', [['mail', '착한 일을 하면 선물 편지가 와!']]],
  ['1.48.0', '2027-01-01', [['fishy', '물고기 그림자를 보고 낚시할 수 있어!']]],
  ['1.47.0', '2027-01-01', [['shirt', '옷가게에 새 옷이 아주 많이 들어왔어!']]],
  ['1.46.0', '2027-01-01', [['tmap', '마을 지도가 생겼어! 누르면 거기까지 걸어가!']]],
  ['1.41.0', '2027-01-01', [['phone', '화면을 옆으로 크게 볼 수 있어!']]],
  ['1.38.0', '2027-01-01', [['home1', '집이 커지고 이층도 생겼어!']]],
  ['1.36.0', '2027-01-01', [['leafy', '동물 친구들이 마을에 이사 왔어!']]],
  ['1.34.0', '2027-01-01', [['leaf', '곤충도 잡고 화석도 캐서 박물관에 모을 수 있어!']]],
  ['1.33.0', '2027-01-01', [['zzz', '자기 전에 이 닦고 코 자는 놀이가 생겼어!']]],
  ['1.30.0', '2027-01-01', [['basket', '가족 심부름을 할 수 있어!']]],
  ['1.29.0', '2027-01-01', [['ball', '내가 키운 공룡이 공룡 마을에 살아!']]],
  ['1.20.0', '2026-12-31', [['hand', '화면을 누르고 밀면 걸어갈 수 있어!']]],
  ['1.18.0', '2026-12-31', [['color', '무지개마을이랑 학교가 생겼어!']]],
  ['1.16.0', '2026-12-31', [['net', '가족이랑 강아지들이 마을을 걸어 다녀!']]],
  ['1.13.0', '2026-12-31', [['shield', '몬스터 섬이 나타났어!']]],
  ['1.9.0', '2026-12-31', [['boat', '배를 타고 섬으로 갈 수 있어!']]],
  ['1.7.0', '2026-12-31', [['mic', '친구랑 말하면서 놀 수 있어!']]],
  ['1.0.0', '2026-12-31', [['star', '아준이네 마을이 문을 열었어!']]]
];
/* ---------- 어떻게 하는지 ----------
   소식 글: [제목, [[그림, 글, 손짓], ...], 가는 곳]. NEWS의 글을 그대로 적으면 그 소식에 붙는다. 없어도 되고, 없으면 게시판에 소식 글이 그대로 제목으로 나온다
   제목은 게시판을 열 때 읽는 짧은 말. 걸음은 두세 개가 알맞고, 소식 글이 첫 장이 되므로 그 다음부터 적는다. 새 글이니 목소리도 만든다
   그림과 가는 곳은 같은 말로 적는다: 'play:dive'(BIG), 'miss:errand'(MISS), 'place:옷가게'(map.js의 MPL), 'town:rain'(TOWNS). 그림은 IC 이름, 'furn:rocketbed'(FURN), 함수도 된다. 가는 곳은 'home', 'map', 'bag', 'mail', 'at:x,z'(마을의 아무 자리)도 된다
   손짓은 'tap'(콕 누르기), 'push'(누르고 밀기). 적지 않아도 된다 */
const HOW = {
  '영어로 말하는 코알라 코코가 캠핑카를 타고 왔어!': ['영어 친구 코코', [['place:코코네 캠핑카', '무지개마을에 있는 코코한테 가 봐!'], ['ear', '코코가 영어로 말하면 잘 들어 봐!'], ['play:pal', '코코가 달라고 한 것을 끌어다 줘!', 'push']], 'play:pal'],
  '신호등을 보고 손 들고 길을 건너 보자!': ['안전하게 길 건너기', [['zebra', '먼저 노란 단추를 누르고 기다려!', 'tap'], ['play:road', '초록불이 켜지면 왼쪽, 오른쪽을 봐!', 'push'], ['handup', '손 들고 건너기를 꾹 누르면 건너가!', 'tap']], 'play:road'],
  '쓰레기를 나눠서 버리면 새 물건이 돼!': ['분리수거 놀이', [['hand', '라벨은 쓱쓱 떼고 상자는 콕콕 눌러서 접어!', 'tap'], ['play:bin', '그림이 같은 통에 끌어다 넣어!', 'push']], 'play:bin'],
  '시계 바늘을 돌리면 해도 뜨고 달도 떠!': ['하루 시계 놀이', [['play:clock', '바늘을 손가락으로 빙글빙글 돌려 봐!', 'push'], ['clock', '시간이 맞으면 밥도 먹고 잠도 자!']], 'play:clock'],
  '친구 마음을 알아맞히고 꼭 안아 주자!': ['친구 마음 놀이', [['play:heart', '친구 얼굴을 보고 마음을 골라!', 'tap'], ['heart', '눈물도 닦아 주고 꼭 안아 줘!', 'push']], 'play:heart'],
  '도시락을 싸서 아빠 회사에 갖다줄 수 있어!': ['아빠 도시락', [[() => lbPic('octo0'), '냉장고에서 먹을 것을 골라서 도시락통에 담아!', 'tap'], [() => wkPic('office'), '도시락을 들고 아빠 회사까지 걸어가!', 'push'], ['heart', '아빠가 꼭 안아 주고 냠냠 맛있게 먹어!']], 'miss:lunch'],
  '사무실이랑 방송국이 생겼어! 놀러 가서 일을 도와주자!': ['회사 놀이', [[() => wkPic('office'), '회사 문으로 들어가면 일하는 사람이 있어!'], ['hand', '도장도 찍고 사진도 찍으면서 일을 도와줘!', 'tap']], 'play:job'],
  '햇살마을에 우체국이랑 동물병원이 생겼어!': ['우체국과 동물병원', [[() => wkPic('post'), '색이 같은 통에 편지를 쏙 넣어!', 'tap'], [() => wkPic('vet'), '아픈 동물 친구를 돌봐 줘!', 'tap']], 'place:우체국'],
  '게시판에서 소식을 누르면 어떻게 하는지 그림으로 알려 줘!': ['친절한 게시판', [['hand', '궁금한 소식을 콕 눌러 봐!', 'tap'], ['run', '다 보고 나서 해 보러 가기를 누르면 바로 놀 수 있어!', 'tap']]],
  '바다로 걸어 들어가면 튜브를 타고 헤엄칠 수 있어!': ['바다 수영', [['run', '바닷가에서 바다 쪽으로 걸어가 봐!'], ['water', '화면을 누르고 밀면 첨벙첨벙 헤엄쳐!', 'push']], 'at:26,58'],
  '바닷속에 잠수해서 보물을 캐 보자!': ['바닷속 보물 캐기', [['dive', '헤엄치다가 잠수하기 단추를 눌러!', 'tap'], ['star', '반짝이는 모래를 찾아서 헤엄쳐 가!', 'push'], ['play:dive', '삽 단추를 콕콕 누르면 보물이 나와!', 'tap']], 'play:dive'],
  '수족관에 물고기를 넣고 먹이를 줄 수 있어!': ['내 수족관', [['fishy', '내가 잡은 물고기를 골라서 수족관에 넣어!', 'tap'], ['feed', '먹이를 주면 물고기가 냠냠 먹고 쑥쑥 커!', 'tap']], 'play:tank'],
  '새 가구가 아주 많이 생겼어! 재료를 모아서 뚝딱 만들어 봐!': ['가구 뚝딱 만들기', [['leaf', '나무를 흔들고 조개를 주워서 재료를 모아!'], ['furn:cloudsofa', '만들고 싶은 가구를 골라!', 'tap'], ['hammer', '망치를 콕콕 누르면 완성!', 'tap']], 'play:craft'],
  '가구를 누르면 색깔을 바꿀 수 있어!': ['가구 색깔 바꾸기', [['roller', '우리 집에서 집 꾸미기 단추를 눌러!', 'tap'], ['furn:sofa', '색을 바꿀 가구를 콕 눌러!', 'tap'], ['color', '좋아하는 색을 골라!', 'tap']], 'home'],
  '별을 많이 모으면 로켓 침대도 살 수 있어!': ['로켓 침대', [['star', '놀이를 하면 별을 받아! 별을 모아 보자!'], ['place:별가게', '별을 많이 모았으면 별가게로 가!'], ['furn:rocketbed', '로켓 침대를 골라서 별로 사자!', 'tap']], 'place:별가게'],
  '밥때가 되면 엄마 아빠가 밥을 차리고 불러! 식탁에 앉아서 같이 먹자!': ['가족이랑 밥 먹기', [['house', '아침, 점심, 저녁에 우리 집에 있어 봐!'], ['furn:table', '배가 고프면 식탁을 눌러도 돼!', 'tap']], 'home'],
  '잡은 물고기로 맛있는 요리를 만들 수 있어!': ['물고기 요리', [['rod', '먼저 낚시를 해서 물고기를 잡아!'], ['furn:fridge', '우리 집 냉장고를 눌러서 요리하기를 골라!', 'tap']], 'home'],
  '무지개마을이 아주 커졌어! 시계탑도 있고 꽃집도 있어!': ['커진 무지개마을', [['place:시계탑', '시계탑을 누르면 몇 시인지 말해 줘!', 'tap'], ['place:꽃집', '예쁜 꽃집도 찾아봐!']], 'town:rain'],
  '햇살마을도 커졌어! 빙글빙글 풍차랑 등대를 찾아봐!': ['커진 햇살마을', [['place:풍차', '빙글빙글 도는 풍차를 찾아봐!'], ['place:등대', '등대는 밤이 되면 불이 켜져!']], 'town:sun'],
  '찻길이 생겼어! 건널목 단추를 누르면 초록불이 켜져!': ['건널목 건너기', [['hand', '건널목 옆에 가서 단추를 눌러!', 'tap'], ['zebra', '초록불이 켜지면 차가 멈춰! 이제 건너가자!']], 'town:rain'],
  '지도에서 마을을 누르면 바로 놀러 갈 수 있어!': ['지도로 놀러 가기', [['tmap', '위에 있는 지도 단추를 눌러!', 'tap'], [() => TOWNS.sun.pic(), '가고 싶은 마을을 누르고 출발을 눌러!', 'tap']], 'map'],
  '글씨를 누르면 소리로 읽어 줘!': ['글씨 읽어 주기', [['hand', '궁금한 글씨를 콕 눌러 봐!', 'tap'], ['sound', '스피커 단추를 누르면 모두 다 읽어 줘!', 'tap']]],
  '가방이 생겼어! 모은 걸 모두 볼 수 있어!': ['내 가방', [['bag', '위에 있는 빨간 가방을 눌러!', 'tap'], ['eat', '그림을 누르면 무엇을 할 수 있는지 나와!', 'tap']], 'bag'],
  '이모네 집에 아기 은우가 태어났어! 토닥토닥 재워 줘!': ['아기 은우', [['place:aunt', '이모네 집에 들어가서 아기 침대 옆으로 가!'], ['hand', '토닥토닥을 누르면 은우가 방긋 웃어!', 'tap'], ['zzz', '한 번 더 누르면 새근새근 잠들어!', 'tap']], 'place:aunt'],
  '집 안을 두 손가락으로 크게 볼 수 있어!': ['집 안 크게 보기', [['zoom', '두 손가락을 대고 벌리면 크게 보여!'], ['home1', '집 모양 단추를 누르면 처음처럼 돌아와!', 'tap']], 'home'],
  '집에서 파티도 열 수 있어!': ['우리 집 파티', [['play:folk', '초대할 친구 얼굴을 콕콕 눌러!', 'tap'], ['play:party', '촛불을 끄고 케이크를 나눠 먹자!']], 'play:hparty'],
  '햇살마을에 피자 가게랑 아이스크림 트럭이 생겼어!': ['피자 만들기', [['play:pizza', '손님이 먹고 싶은 피자를 그림으로 보여 줘!'], ['hand', '소스를 문지르고 재료를 콕콕 올려!', 'push'], ['eat', '화덕에 구우면 맛있는 피자 완성!']], 'play:pizza'],
  '착한 일을 하면 선물 편지가 와!': ['선물 편지', [['mail', '편지가 오면 편지 단추를 눌러!', 'tap'], ['gift', '편지를 열고 선물 상자를 눌러!', 'tap']], 'mail'],
  '물고기 그림자를 보고 낚시할 수 있어!': ['물고기 낚시', [['fishy', '물고기 그림자를 콕 눌러!', 'tap'], ['rod', '지금 단추가 나오면 얼른 눌러!', 'tap'], ['hand', '콕콕 눌러서 영차영차 당겨!', 'tap']], 'place:배 타는 곳'],
  '옷가게에 새 옷이 아주 많이 들어왔어!': ['새 옷 입어 보기', [['shirt', '옷을 누르면 바로 입어 볼 수 있어!', 'tap'], ['shopbag', '마음에 들면 장바구니를 눌러서 별로 사자!', 'tap']], 'place:옷가게'],
  '곤충도 잡고 화석도 캐서 박물관에 모을 수 있어!': ['곤충 잡기', [['play:bug', '곤충이 보이면 살금살금 가서 잡아!', 'tap'], ['play:museum', '잡은 곤충은 박물관에 전시하자!']], 'play:bug'],
  '자기 전에 이 닦고 코 자는 놀이가 생겼어!': ['잠자리 놀이', [['play:brush', '쓱쓱 문질러서 이를 닦고 목욕도 해!', 'push'], ['play:bed', '이야기를 듣고 불을 끄면 코 자는 거야!']], 'play:bed'],
  '가족 심부름을 할 수 있어!': ['가족 심부름', [['miss:errand', '가족이 무엇을 사 올지 그림으로 말해 줘!'], ['basket', '가게에서 바구니에 담아서 가져다주자!', 'tap']], 'miss:errand'],
  '내가 키운 공룡이 공룡 마을에 살아!': ['내 공룡 돌보기', [['place:공룡 마을', '공룡 마을에서 내 공룡 옆으로 가!'], ['feed', '돌보기를 누르고 밥도 주고 목욕도 시켜!', 'tap']], 'place:공룡 마을']
};
const nwSpot = n => { for (const t in MPL) { const l = MPL[t].find(q => q[0] === n); if (l) return l } return null }, nwSpotPic = l => (l[4] || (() => housePic(l[0])))();
const nwSrc = p => { if (typeof p === 'function') return p(); const [k, v] = p.split(':'); return !v ? '' : k === 'play' ? thumb('B' + v, BIG[v][2]) : k === 'miss' ? thumb('m' + v, MISS[v].make) : k === 'furn' ? thumb('f' + v, () => makeFurn(v, FCOL[firstCol(v)])) : k === 'town' ? TOWNS[v].pic() : nwSpotPic(nwSpot(v)) };
const nwPic = p => { const s = nwSrc(p); return s ? `<img alt="" src="${s}">` : ico(IC[p] ? p : 'star') }, nwDay = d => { const [, m, q] = d.split('-'); return `${+m}월 ${+q}일` }, unread = () => raw('newsv') !== NEWS[0][0];
const nwTitle = t => HOW[t]?.[0] || t;

/* ---------- 게시판: 제목만 차례로 읽어 준다 ---------- */
let nwOn = null; // 지금 제목을 읽는 중이면 그 표시. 다른 것을 누르거나 닫으면 멈춘다
const nwStop = () => { nwOn = null; hush() };
function newsList(top = 0) {
  panel('새 소식', `<div class="news">${NEWS.map(([v, d, l], i) => `<section${i ? '' : ' class="new"'}><h3 data-noread>${i ? '' : '<i>새 소식</i>'}<b>${nwDay(d)}</b><small>버전 ${v}</small></h3><div>${l.map(([p, t], j) => `<button data-news="${i},${j}">${nwPic(p)}<span>${nwTitle(t)}</span>${ico('hand')}</button>`).join('')}</div></section>`).join('')}</div>`, 'newsp'); panelClose = nwStop; $('pbody').scrollTop = top;
}
function openNews() {
  const first = unread(); rawSave('newsv', NEWS[0][0]); newsList(); if (first) snd.star();
  const me = nwOn = {}, l = [...$('pbody').querySelectorAll('.new [data-news]')], go = i => { for (const b of l) b.classList.toggle('on', nwOn === me && b === l[i]); if (nwOn !== me || !l[i]) return; l[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (l[i + 1]) sayReady(l[i + 1].textContent); say(l[i].textContent, { must: 1, done: ok => setTimeout(() => { if (nwOn !== me) return; if (!ok) nwOn = null; go(i + 1) }, 250) }) }; go(0);
}

/* ---------- 소식 하나: 그림으로 한 걸음씩 ---------- */
const NW = { i: 0, j: 0, n: 0, top: 0 };
function newsPage(n) {
  const [p, t] = NEWS[NW.i][2][NW.j], [name, more = [], to] = HOW[t] || ['새 소식'], l = [[p, t], ...more], [pic, text, hand] = l[NW.n = clamp(n, 0, l.length - 1)], end = NW.n === l.length - 1; nwOn = null;
  panel(name, `<div class="nwg"><div class="nwpic">${nwPic(pic)}${hand ? `<i class="nwhand ${hand}">${ico('hand')}</i>` : ''}</div><div class="nwtxt"><p>${text}</p>${l.length > 1 ? `<div class="nwdots" aria-hidden="true">${l.map((_, i) => `<i class="${i === NW.n ? 'on' : i < NW.n ? 'did' : ''}">${i + 1}</i>`).join('')}</div>` : ''}<div class="nwbtn"><button data-nws="${NW.n - 1}" aria-label="${NW.n ? '이전 그림' : '게시판으로'}">${ico(NW.n ? 'back' : 'news')}</button><button data-nws="${NW.n}" aria-label="다시 듣기">${ico('ear')}</button>${!end ? `<button class="nx" data-nws="${NW.n + 1}"><b>다음</b>${ico('back')}</button>` : to ? `<button class="go" data-nwgo="${to}"><b>해 보러 가기</b></button>` : ''}</div></div></div>`, 'newsp one'); panelClose = nwStop;
  if (l[NW.n + 1]) sayReady(l[NW.n + 1][1]); const b = $('pbody').querySelector('.nx,.go'); say(text, { must: 1, done: () => b?.classList.add('now') }); // 다 읽으면 다음 단추가 통통 뛴다
}
// 소식에서 그 놀이나 그 자리로 바로 간다
function newsGo(s) {
  const [k, v] = s.split(':'), wait = f => { closePanel(true); f() }; if (k !== 'map' && k !== 'bag' && noTrip()) return talk('지금은 할 일을 하는 중이야!'); if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!');
  if (k === 'miss') return startMission(v); if (k === 'map') return wait(openMap); if (k === 'bag' || k === 'mail') return wait(() => $('b-' + k).click()); if (k === 'town') return wait(() => goTown(v));
  if (k === 'home') return wait(() => { if (mode === 'town') { ashore(); enterHouse(myHouse()) } }); if (k === 'at') { const [x, z] = v.split(',').map(Number); return wait(() => autoGo({ x, z })) }
  if (k === 'place') { const l = nwSpot(v); return wait(() => autoGo({ x: l[1], z: l[2], face: l[3], pic: nwSpotPic(l), name: HOUSES[v] ? houseName(v) : v })) }
  wait(() => { ashore(); if (mode === 'home') { exitHouse(); setTimeout(BIG[v][3], 1100) } else BIG[v][3]() });
}
$('pbody').addEventListener('click', e => {
  const d = e.target.closest('[data-news],[data-nws],[data-nwgo]')?.dataset; if (!d) return; snd.tap(); if (d.nwgo) return newsGo(d.nwgo); if (d.nws) return +d.nws < 0 ? (nwStop(), newsList(NW.top)) : newsPage(+d.nws);
  [NW.i, NW.j] = d.news.split(',').map(Number); NW.top = $('pbody').scrollTop; newsPage(0);
});
function noticeBoard(x, z) { // 지붕이 있는 나무 게시판. 안 읽은 소식이 있으면 빨간 공이 통통 뛴다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(2.3, 2.4, .1, 30), '#f6e6c3', 0, .03, .3, { flat: 1 }); for (const s of [-1, 1]) add(b, cyl(.14, .17, 3.9, 10), '#a06a43', s * 1.75, 1.95); add(b, rbox(3.9, 2.3, .24, .1), '#a06a43', 0, 2.2); add(b, rbox(3.5, 1.9, .2, .06), '#f0cf9a', 0, 2.2, .06); add(b, rbox(4.6, .26, 1.3, .1), '#ff5a48', 0, 4, .1); add(b, rbox(3.9, .24, .9, .1), '#ff7a59', 0, 4.22, .1);
  [[-1.15, 2.6, .8, .8, W, '#3f9df5'], [-.15, 2.55, .85, .95, '#fff3b8', '#ff7a59'], [1, 2.65, .95, .7, '#dff5d8', '#2f9e6e'], [-1.05, 1.68, .95, .68, '#ffe1ef', '#ff5a80'], [.1, 1.6, .8, .6, W, '#8a6bf0'], [1.1, 1.72, .8, .85, '#d9f0ff', '#3f9df5']].forEach(([X, Y, w, h, c, q], i) => { const p = grp(b, X, Y, .18); p.rotation.z = (i % 3 - 1) * .06; add(p, rbox(w, h, .04, .02), c, 0, 0, 0, { flat: 1 }); add(p, ball(.07, 8), '#ff5a48', 0, h / 2 - .08, .05); add(p, rbox(w * .7, .1, .03, .01), q, 0, .08, .03, { flat: 1 }); add(p, rbox(w * .5, .08, .03, .01), q, -w * .08, -.12, .03, { flat: 1 }) }); bake([b]);
  sign(g, '게시판', '#2f9e6e', 2.4, 0, 3.45, .2); const n = grp(g, 2.1, 4.9, .3); add(n, ball(.42, 16), mat('#ff3b30', { emissive: '#ff3b30', emissiveIntensity: .4 })); add(n, rbox(.13, .34, .1, .04), W, 0, .08, .4, { flat: 1 }); add(n, ball(.075, 8), W, 0, -.2, .38, { flat: 1 }); V.obs.push({ x, z, w: 1.9, d: .3 }); let t = 0, on = false;
  V.steps.push(dt => { if ((t -= dt) < 0) { t = 1; on = unread() } n.visible = on; if (on) n.position.y = 4.9 + Math.abs(Math.sin(now * 3.4)) * .5 }); const a = V.act(g, '게시판', x, z + 2, 1.4, () => openNews(), 5); a.v = '새 소식 보기'; return a;
}
share({ NEWS, HOW });
})();
