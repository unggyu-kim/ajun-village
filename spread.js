// 마을마다 나누어 놓은 놀이와 가게. 아준이네 마을에 몰려 있던 것을 옮겨 왔다(1.90.1). 놀이 자체는 저마다의 파일에 있고, 여기는 놓는 자리와 길만 있다
(() => {
share({ spreadInit });
function spreadInit() {
  const sc = V.sc, act = V.act, strip = (x, z, w, d, c, y = .03) => add(V.sc, rbox(w, .06, d, .03), c, x, y, z, { flat: 1 });
  TWN.rain.todo.push(() => { // 그림방은 서쪽 안길, 세차장은 동쪽 찻길 옆
    V.build({ wall: '#d3f1ff', roof: '#ffb01f', name: '그림방', door: '#2f9e6e', w: 8 }, -33, -178, '그림방', () => openDraw());
    makePaths([[-27.5, -172.4, 15, 2.6], [43.6, WASHAT[1], 7, 2.6]]); washTown();
  });
  TWN.rain.todo.push(() => campTown()); // 영어 친구들이 오는 캠핑장(camp.js)
  TWN.sun.todo.push(() => { // 옷가게는 풍차 옆 골목, 로켓은 과학관 옆, 모래 놀이터는 바닷가
    V.build({ wall: '#ffd1e3', roof: '#ff86b5', name: '옷가게', door: '#ff7a59', kind: 'flat', w: 8 }, 191, 43, '옷가게', () => openCloth());
    makePaths([[177.8, 38.6, 10, 2.6], [182.6, 43.6, 2.6, 12.4], [187.6, 48.5, 12.6, 2.6], [163.4, 58.4, 12, 2.6]]); rocketTown(V, { sc, act });
    sandTown();
  });
  TWN.candy.todo.push(() => { siteTown(V, { sc, act, strip }); stackTown() }); // 과자 도시를 짓기 전부터 놀 수 있다
}
// 꽃이 피지 않게 비워 두는 자리 [x, z, 너비의 반, 길이의 반]
KEEP.push([-33, -178, 5.5, 5], [-27.5, -172.4, 8, 2], [WASHAT[0], WASHAT[1] - 3, 4.2, 5], [43.6, WASHAT[1], 4, 2], [191, 43, 5.5, 5], [177.8, 38.6, 5.5, 2], [182.6, 43.6, 2, 7], [187.6, 48.5, 7, 2], [ROCKP[0], ROCKP[1] - 3, 3.4, 5.5], [163.4, 58.4, 6.5, 2], [DIGP[0] - 4.4, DIGP[1] - 5.4, 7.2, 6.2], [STAT[0], STAT[1] + 1, 2.4, 4]);
MPL.rain.push(['그림방', -33, -172.6, -178, mpHouse('그림방', { wall: '#d3f1ff', roof: '#ffb01f', door: '#2f9e6e' })], ['세차장', ...WASHAT, WASHAT[1] - 4, () => thumb('mpwash', washArch)]);
MPL.sun.push(['옷가게', 191, 48.4, 43, mpHouse('옷가게', { wall: '#ffd1e3', roof: '#ff86b5', door: '#ff7a59', kind: 'flat' })], ['우주 로켓', ...ROCKP, ROCKP[1] - 4, () => thumb('mpfly', BIG.fly[2])], ['모래 놀이터', ...SANDP, SANDP[1] - 3, () => thumb('Bsand', BIG.sand[2])]);
MPL.candy.push(['공사장', ...DIGP, DIGP[1] - 5, () => thumb('mpdig', BIG.dig[2])], ['블럭쌓기', STAT[0], STAT[1] + 3, STAT[1], () => thumb('mpstk', stackToy)]);
Object.assign(MPD, { 그림방: [-36, -177], 세차장: [50, -140], 옷가게: [193, 44], '우주 로켓': [166, 55], '모래 놀이터': [201, 19], '흔들흔들 배': [197, 29], 공사장: [-105, -144], 블럭쌓기: [-150, -143] });
})();
