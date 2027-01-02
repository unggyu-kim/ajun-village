// 무지개마을(전 이름 옆동네): 마을 북쪽 다리 건너에 있는 동네. 찻길이 마을을 한 바퀴 돌고, 학교, 시계탑, 빵집, 꽃집, 운동장, 꽃밭, 분수, 오리 연못, 북쪽 골목의 이모네 집과 빈집들, 동물 이웃 둘의 집이 있다. 땅과 다리만 처음에 짓고 나머지는 다가갔을 때 짓는다(towns.js). 기존 마을의 유치원도 여기서 짓는다
let bakery; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ nextClamp, nextWay, makeSchool, nextInit, palWalk });
const N2 = { x: 7, z: -148, r: 70 }, BRW = 2.6; // 가운데와 크기, 다리에서 걸을 수 있는 폭
const nextDoor = () => mode === 'town' && P.z < -62 && P.y < 3 && !boatRide(), farOff = () => atSea() || nextDoor() || onSun() || !!brOn();
const nextGround = (x, z) => Math.hypot(x - N2.x, z - N2.z) < N2.r || (Math.abs(x - N2.x) < 4 && z < -50 && z > -90);
function nextClamp() { // 마을, 다리, 옆동네 밖으로는 못 나간다. 벗어나면 가장 가까운 땅으로
  const o = P.ride, A = o ? 60 : 67, B = N2.r - (o ? 3.5 : 1), w = o ? 1.6 : BRW, dx = P.x - N2.x, dz = P.z - N2.z, d = Math.hypot(P.x, P.z), e = Math.hypot(dx, dz); if (d <= A || e <= B || (Math.abs(dx) <= w && P.z < -50 && P.z > -90)) return;
  [P.x, P.z] = [[P.x * A / d, P.z * A / d], [N2.x + dx / e * B, N2.z + dz / e * B], [clamp(P.x, N2.x - w, N2.x + w), clamp(P.z, -90, -50)]].sort((a, b) => Math.hypot(a[0] - P.x, a[1] - P.z) - Math.hypot(b[0] - P.x, b[1] - P.z))[0];
}
// 다리를 건너는 길. 건너지 않아도 되면 null
function nextWay(x, z) {
  const a = P.z < -72, b = z < -72; if (a === b) return null; const gx = q => [0, 20, 36].reduce((m, k) => Math.abs(k - q) < Math.abs(m - q) ? k : m);
  if (b) return [...(P.z > 36 ? [[gx(P.x), 38.6], [gx(P.x), 26]] : []), ...(P.z > -21 ? [[17.5, -18.5]] : []), ...(P.z > -31 ? [[17.5, -30]] : []), ...(P.z > -36 ? [[7, -33]] : []), ...(P.z > -62 ? [[7, -58]] : []), [7, -84]];
  return [[7, -84], [7, -58], ...(z > -36 ? [[7, -33]] : []), ...(z > -31 ? [[17.5, -30]] : []), ...(z > -21 ? [[17.5, -18.5]] : []), ...(z > 29 ? [[gx(x), 26], [gx(x), 38.6]] : [])];
}

const blocks3 = l => { const g = grp(); l.forEach((t, i) => { const b = grp(g, [-1.25, 0, 1.25][i], i === 1 ? 1.25 : 0, 0); add(b, rbox(1.15, 1.15, 1.15, .14), ['#ff5a48', '#ffb01f', '#3f9df5'][i]); const m = new T.Mesh(new T.PlaneGeometry(.95, .95), new T.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 128, k => { k.fillStyle = '#fff'; k.font = '96px Jua,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(t, 64, 70) }) })); m.position.z = .59; b.add(m) }); return g };
function makeSchool() {
  const g = grp(), Y = '#ffe6a8', R1 = '#e8604c'; add(g, rbox(15, .5, 7.4, .15), '#d8cdb8', 0, .15); add(g, rbox(14, 6.4, 6.4, .25), Y, 0, 3.4); add(g, rbox(14.8, .5, 7.2, .2), R1, 0, 6.75); add(g, rbox(13.3, .3, 5.7, .1), '#f3ead8', 0, 7.02); // 지붕 위는 다른 가게처럼 크림색
  for (const x of [-5.4, -2.9, 2.9, 5.4]) for (const y of [2.1, 4.9]) { add(g, rbox(1.7, 1.6, .16, .06), W, x, y, 3.2); add(g, rbox(1.4, 1.3, .14, .04), '#9fe0ff', x, y, 3.26); add(g, rbox(.08, 1.3, .1, .03), W, x, y, 3.34) } for (const x of [-4.1, 4.1]) add(g, rbox(5.6, .18, .3, .06), R1, x, 3.5, 3.3);
  add(g, rbox(3.6, 8.6, 1.2, .2), '#fff6df', 0, 4.4, 2.9); add(g, prism(4.4, 1.9, 2.2), R1, 0, 8.65, 2.9); roofTiles(g, 4.4, 1.9, 2.3, 8.65, R1); g.children.at(-1).position.z = 2.9; add(g, cyl(.95, .95, .2, 30), W, 0, 7.3, 3.55, { r: [Math.PI / 2, 0, 0] }); add(g, torus(.95, .1), R1, 0, 7.3, 3.62); add(g, rbox(.1, .6, .06, .02), K, 0, 7.55, 3.7, { flat: 1 }); add(g, rbox(.45, .1, .06, .02), K, .2, 7.3, 3.7, { flat: 1 });
  for (const s of [-1, 1]) add(g, rbox(1.15, 2.7, .16, .06), '#3f7df0', s * .6, 1.6, 3.55); for (const s of [-1, 1]) { add(g, rbox(.7, .8, .1, .04), '#9fe0ff', s * .6, 2.2, 3.64); add(g, ball(.09, 10), '#ffd93b', s * .16, 1.5, 3.68) } add(g, rbox(4, .3, 1.8, .1), '#cfc4ae', 0, .12, 4.1); sign(g, '학교', '#3f7df0', 3.3, 0, 4.35, 3.65);
  const f = grp(g, -6.6, 0, 5); add(f, cyl(.07, .09, 7, 10), '#e9edf8', 0, 3.5); add(f, ball(.16, 10), '#ffd93b', 0, 7.05); add(f, rbox(1.9, 1.15, .06, .02), '#5ccf76', 1, 6.2, 0); add(f, starGeo(.36, .1), '#ffd93b', 1, 6.2, 0, { r: [0, Math.PI / 2, 0] });
  for (const x of [-5.4, -3.6, 3.6, 5.4]) add(g, ball(.6, 14), '#5cc979', x, .5, 3.9, { s: [1.2, .8, .9] }); return g;
}
const duckM = p => { const g = grp(p), c = '#ffd93b'; add(g, ball(.42, 18), c, 0, .3, 0, { s: [1, .75, 1.3] }); add(g, ball(.27, 16), c, 0, .78, .38); add(g, ball(.13, 10), '#ff8a2e', 0, .73, .66, { s: [1.2, .5, 1] }); add(g, ball(.2, 10), c, 0, .45, -.5, { s: [.8, .8, 1.2] }); for (const s of [-1, 1]) { add(g, ball(.045, 8), K, s * .13, .86, .58); add(g, ball(.24, 12), '#ffc52e', s * .36, .35, -.05, { s: [.4, .7, 1.2] }) } return g };

// 북쪽 골목의 집: 멀리 있을 때는 그리지 않는다
function laneHouse(k) { houseAt(k); const g = V.hs[k], { x, z } = HOUSES[k]; V.steps.push(() => { g.visible = P.y > 3 || Math.hypot(P.x - x, P.z - z) < 75 }) }

function nextInit() {
  const sc = V.sc, g = grp(sc, N2.x, 0, N2.z), strip = (x, z, w, d, c = pave('#f3e3bd'), y = .03) => add(sc, rbox(w, .06, d, .03), c, x, y, z, { flat: 1 });
  add(g, cyl(N2.r, N2.r + 3, 1.6, 70), '#ffe2a3', 0, -.95); add(g, cyl(N2.r - 5, N2.r - 4, .5, 70), V.ground[0].material, 0, -.25); for (const r of [N2.r + 2.6, N2.r + 5]) add(g, new T.RingGeometry(r, r + .7, 70), mat('#ffffff', { transparent: true, opacity: .6 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 });
  { const m = new T.Mesh(new T.CircleGeometry(N2.r - 5, 60), V.white.material); m.position.set(N2.x, -N2.z, .01); m.receiveShadow = true; V.white.add(m) } // 눈 오는 날
  // 다리와 문
  strip(7, -47, 3, 27); const sc0 = sc, br = grp(sc0); { const sc = br; for (let z = -61; z > -82; z -= 1) add(sc, rbox(6.6, .2, .94, .05), z % 2 ? '#d99a5b' : '#cf8f50', N2.x, -.06, z, { flat: 1 }); for (const s of [-1, 1]) { for (let z = -61; z >= -81; z -= 4) { add(sc, cyl(.17, .2, 3, 12), '#a5673f', N2.x + s * 3.25, -.1, z); add(sc, ball(.26, 12), W, N2.x + s * 3.25, 1.5, z) } add(sc, rbox(.16, .2, 20.4, .06), '#ff7a59', N2.x + s * 3.25, 1.1, -71) } bake([br], stillMat) }
  { const q = grp(sc, N2.x, 0, -57); for (const s of [-1, 1]) { add(q, cyl(.24, .3, 5.4, 14), '#a06a43', s * 3.9, 2.7, 0); V.obs.push({ x: N2.x + s * 3.9, z: -57, r: .4 }) } add(q, rbox(8.6, .36, .4, .12), '#a06a43', 0, 5.3, 0); sign(q, '무지개마을', '#3f7df0', 5.4, 0, 4.5, .3); V.tall.push({ g: q, w: 5, d: .4 }) }
  townLazy('rain', [() => {
  // 마을을 도는 찻길, 다리에서 광장까지 이어지는 꽃길
  makeRoads('rain', [[7, -108], [-3, -156], [-23, -128, 1], [37, -128, 1]]); makePaths([[7, -94, 6, 20], [7, -115, 5, 6], [7, -131, 5, 8], [-.5, -91.5, 10, 3], [13, -91.5, 8, 3], [-6.5, -96.5, 3, 11], [-9, -115.6, 4, 4], [23, -115.6, 4, 4], [0, -119, 14, 3], [15, -119, 14, 3], [-2.8, -140, 3, 24], [-1, -129.5, 11, 3], [17, -132.6, 18, 3], [-10, -161.4, 4, 3], [26, -161.6, 5, 5], [-31, -124.6, 8, 3], [45, -118.6, 8, 3], [18, -87.2, 20, 2.6], [-13.4, -95.9, 10, 2.6], [-21, -92.4, 9, 2.6], [-32.6, -146.6, 9, 2.6],
    [-20, -174.5, 3, 27], [37, -174.5, 3, 27], [8.5, -187.6, 60, 3.4], [-20, -190.4, 4, 3], [-5, -190.4, 4, 3], [10, -190.4, 4, 3], [25, -190.4, 4, 3]]);
  const q = grp(sc); add(q, cyl(7.6, 7.6, .06, 48), '#f6e6c3', 7, .035, -122, { flat: 1 }); add(q, cyl(6, 6, .07, 48), '#ffd7a8', 7, .04, -122, { flat: 1 }); ['#ff5a48', '#ff9a3d', '#ffd93b', '#5ccf76', '#58a6ff', '#8a6bf0'].forEach((c, i) => add(q, torus(5.4 - i * .42, .17), c, 7, .02, -122, { r: [Math.PI / 2, 0, 0], flat: 1 })); bake([q], stillMat);
  }, () => {
  // 학교
  { const q = makeSchool(); bake([q], stillMat); q.position.set(7, 0, -140); sc.add(q); V.obs.push({ x: 7, z: -139.8, w: 7.6, d: 4.6 }); V.act(q, '학교', 7, -133.8, 1.3, () => openSchool(), 11).door = 1; V.tall.push({ g: q, w: 9.5, d: 3.2 }); const b = blocks3(['가', 'A', '1']); b.scale.setScalar(.8); b.position.set(28.6, .47, -131.6); b.rotation.y = -.3; sc.add(b); V.obs.push({ x: 28.6, z: -131.6, r: 1.5 }) }
  }, () => clockTower(7, -122), () => {
  V.build({ wall: '#ffe9d2', roof: '#c9773f', name: '빵집', door: '#ff7a59', w: 7.6 }, -9, -122, '빵집', () => bakery());
  const f = V.build({ wall: '#fff6fb', roof: '#ff86b5', name: '꽃집', door: '#5ccf76', w: 7.6, kind: 'flat' }, 23, -122, '꽃집', () => flowerShop()), q = grp(f); [-3.2, -2.3, 2.3, 3.2].forEach((x, i) => { add(q, cyl(.42, .32, .6, 12), '#a06a43', x, .3, 4.5); [['#ff5a80', '#ffb3d1'], ['#ffd93b', '#fff3b8'], ['#c9a4f5', '#8a6bf0'], ['#ffffff', '#ff9cc6']][i].forEach((c, n) => { for (let j = 0; j < 3; j++) add(q, ball(.17, 8), c, x + Math.cos(j * 2.1 + n) * .26, .78 + n * .16, 4.5 + Math.sin(j * 2.1 + n) * .26) }) }); bake([q], stillMat);
  }, ...['aunt2', 'rain1', 'rain2', 'rain3'].map(k => () => laneHouse(k)), () => { houseAt('mimi'); busStops(V, sc, [[16, -113.4]]) }, () => {
  // 운동장
  { const q = grp(sc, 22.5, 0, -141), s = grp(q); add(s, rbox(12, .1, 9, .05), '#e9c48a', 0, .02, 0, { flat: 1 }); for (const e of [-1, 1]) { add(s, rbox(12, .04, .16, .01), W, 0, .09, e * 4.3, { flat: 1 }); add(s, rbox(.16, .04, 8.8, .01), W, e * 5.8, .09, 0, { flat: 1 }) } add(s, torus(1.5, .08), W, 0, .08, 0, { r: [Math.PI / 2, 0, 0], flat: 1 });
    for (const z of [-1.7, 1.7]) add(s, cyl(.11, .11, 2.4, 12), W, 5.4, 1.2, z); add(s, cyl(.11, .11, 3.6, 12), W, 5.4, 2.4, 0, { r: [Math.PI / 2, 0, 0] }); for (let i = -3; i < 4; i++) add(s, cyl(.03, .03, 2.3, 6), W, 6.1, 1.15, i * .5, { flat: 1 }); for (let i = 0; i < 4; i++) add(s, cyl(.03, .03, 3.3, 6), W, 6.1, .3 + i * .6, 0, { r: [Math.PI / 2, 0, 0], flat: 1 }); bake([s], stillMat);
    const b = grp(q, 0, .5, 0), k = grp(b); add(k, ball(.5, 20), W); for (const [x, y, z] of [[0, 0, 1], [.85, .3, .4], [-.85, .3, .4], [0, .95, .25], [0, -.3, -.95], [.6, .5, -.65], [-.6, .5, -.65]]) add(k, ball(.17, 10), '#2f3550', x * .4, y * .4, z * .4); bake([k], stillMat); V.act(b, '축구공', 20.7, -140.6, 1.2, () => openKick(b), 2.6).v = '공 차기'; V.kick = b; b.wx = 22.5; b.wz = -141 }
  }, () => {
  // 오리 연못
  { const X = -12, Z = -91, q = grp(sc, X, 0, Z), s = grp(q); add(s, cyl(4.3, 4.4, .12, 40), '#e2cf9c', 0, .02, 0, { flat: 1 }); add(s, cyl(3.7, 3.7, .1, 40), mat('#54c8ef', { roughness: .2 }), 0, .06, 0, { flat: 1 }); for (const [x, z] of [[-3.4, -2.2], [3, -2.8], [-2.6, 3.1]]) add(s, ball(.55, 10), '#b9bfce', x, .2, z, { s: [1.2, .7, 1] }); for (const [x, z] of [[-1.5, -1.9], [1.6, 1.8]]) add(s, cyl(.6, .6, .05, 20), '#5ccf76', x, .13, z, { flat: 1 }); bake([s], stillMat); V.obs.push({ x: X, z: Z, r: 3.9 });
    const l = [1, .6, .6, .6].map(s => { const g = grp(q), d = duckM(g); bake([d], stillMat); g.scale.setScalar(s); return g }); q.t = 0; q.hop = 0; V.steps.push(dt => { if (q.held) return; q.t += dt * (q.hop ? 1.1 : .4); q.hop = Math.max(0, q.hop - dt); l.forEach((d, i) => { const a = q.t - i * .42 - (i ? .15 : 0); d.position.set(Math.cos(a) * 2.2, .1 + (q.hop ? Math.abs(Math.sin(now * 9 + i)) * .5 : 0), Math.sin(a) * 2.2); d.rotation.y = -a }) });
    V.act(q, '오리 연못', X + 5.2, Z, 1.2, () => openDucks(X, Z, q, l), 3).v = '오리 밥 주기' }
  }, () => rainbowBed(-11.5, -141), () => jetPark(26, -169), () => cafeTown(), () => roadSpot(-3, -156), () => binSpot(2.5, -193.4), () => cocoCamp(34, -95), () => { makeSignal('rain', 11.4, -102.4, 7, -108); roadCar('rain', 1.55, makeCar('#5ccf76'), .1, 5) }, () => { const r = makeRainbow(); r.scale.setScalar(1.7); r.position.set(N2.x, -2, N2.z - N2.r - 8); sc.add(r);
  makeTrees([[1.8, -87.5, .9, 2], [1.8, -95, .9, 2], [1.8, -101.5, .9, 2], [12.4, -97, .9, 2], [-33.6, -96.4, 1.1, 1], [-34, -103, 1.1], [40.6, -89, 1.1, 1], [43, -99, 1.2], [47, -106, 1, 1], [-38, -114, 1.1, 1], [-43, -122, 1], [-44, -138, 1.2], [-47, -148, 1.1, 1], [-42, -164, 1.2], [-43, -170, 1.1, 1], [-27.5, -186, 1.1], [-41, -186, 1, 1], [42.6, -187.4, 1.1], [43, -171.6, 1.1, 1], [43.6, -151.6, 1.2], [51, -146, 1, 1], [55, -134, 1.1], [-15, -148.6, .9], [-15.6, -132, .9, 2], [12, -148.8, .95, 1], [1, -148.8, .95, 1], [29.5, -149, .9], [-16, -115.5, .8, 2], [30, -115.5, .8, 2], [29.6, -125, .8], [-15.5, -125, .8],
    [-12.5, -199, .8, 2], [2.5, -199, .8, 2], [17.5, -199, .8, 2], [-34, -192, 1.1, 1], [-29, -204, 1.1], [-12, -209, 1.1, 1], [9, -210, 1.2], [26, -208, 1.1, 1], [39, -201, 1.2], [50, -189, 1.1, 1], [72.4, -158, 1.1], [-47, -176, 1.2], [-54, -160, 1.1, 1], [69.5, -151, 1.1, 1]]);
  makeLamps([[1.6, -98.2], [12.6, -101], [.6, -112.3], [13.4, -112.3], [-18.9, -119], [-18.9, -140], [32.9, -138], [32.9, -119], [-15.6, -161.8], [5, -160.2], [18, -160.2], [33, -161.8], [-28.9, -134], [42.9, -130], [-12.5, -185], [6.4, -185], [17.5, -185], [33, -185]]); makeBenches([[.2, -125.6, .8], [13.8, -125.6, -.8], [20.6, -165.4, .7], [31.4, -165.4, -.7], [-6.4, -86, -.9]]);
  }, () => {
  makeFlowers(N2, 250, ['#ff86b5', '#ffffff', '#ffd93b', '#ff7a59', '#c9a4f5'], (x, z) => onRoad('rain', x, z) || (z < -184 && z > -202 && x > -26 && x < 40) || (z < -160 && z > -190 && (Math.abs(x + 20) < 2.4 || Math.abs(x - 37) < 2.4)) || (Math.abs(x - 7) < 3.4 && z > -136) || Math.hypot(x - 7, z + 122) < 8 || (Math.abs(x - 22.5) < 7 && Math.abs(z + 141) < 5.4) || (Math.abs(x + 11.5) < 6.6 && Math.abs(z + 141) < 4.8) || (Math.abs(x + 7) < 5 && Math.abs(z + 99.5) < 3.4) || wkBusy(x, z) || (Math.abs(x - 8.5) < 10.5 && Math.abs(z + 169.5) < 7.5) || Math.hypot(x - 34, z + 94) < 5.4 || Math.hypot(x - 26, z + 169) < 7 || Math.hypot(x + 37, z + 150) < 4.4 || (x < -27 && x > -38 && Math.abs(z + 146.6) < 2));
  townStars([[7, -52], [7, -71], [7, -90], [7, -117], [-3, -153], [20, -108], [-23, -140], [37, -145], [-6.4, -95], [20, -135]]);
  }, () => animHut('dubu'), () => animHut('gil')]);
  parkCar('rain', -7, -99.5, '노랑 자동차');
  // 유치원
  const kg = V.build({ wall: '#fff0f5', roof: '#ff9a3d', name: '유치원', door: '#5ccf76', w: 8.6 }, 33, 32, '유치원', () => openKinder()); kg.userData.act.via = 1; ['#ff5a48', '#ffb01f', '#ffd93b', '#5ccf76', '#58a6ff'].forEach((c, i) => add(kg, torus(1.9 - i * .24, .13, Math.PI), c, 0, 6.6, 3.5));
}
const hopT = o => { let t = 0; const y = o.position.y, f = dt => { t += dt; o.position.y = y + Math.abs(Math.sin(Math.min(t, 1) * 6.283)) * .5; if (t >= 1) { o.position.y = y; V.steps.splice(V.steps.indexOf(f), 1) } }; setTimeout(() => V.steps.push(f)) };
bakery = function () { const g = grp(kid.b, 0, 1.45, .85); add(g, ball(.3, 16), '#e2a35c', 0, 0, 0, { s: [1.4, .85, .9] }); for (const x of [-.18, 0, .18]) add(g, rbox(.05, .05, .36, .02), '#fff0c9', x, .22, .05); kid.pose = 'work'; P.h = 0; talk('갓 구운 빵이야! 냠냠!'); setTimeout(snd.bite, 400); chain([.4, k => g.scale.setScalar(k)], [1.6, k => g.scale.setScalar(1 - k * .85)], [.01, () => { kid.b.remove(g); kid.pose = 'stand'; cheer(1.5); snd.star() }]) };

/* ---------- 무지개마을 볼거리 ---------- */
const HOURK = ['열두', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'];
function clockTower(x, z) { // 시계탑: 진짜 시각을 가리키고, 누르면 몇 시인지 말해 준다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(1.9, 2.1, .7, 28), '#e9edf8', 0, .35); add(b, rbox(2.3, 7, 2.3, .2), '#fff3d6', 0, 4.1); for (const y of [1.3, 7.2]) add(b, rbox(2.6, .3, 2.6, .1), '#ff7a59', 0, y); add(b, rbox(3.1, 3.1, 2.7, .25), '#58a6ff', 0, 8.8); add(b, cyl(.1, 2.5, 2.1, 4), '#ff5a48', 0, 11.4, 0, { r: [0, Math.PI / 4, 0] }); add(b, ball(.28, 12), '#ffd93b', 0, 12.6); add(b, rbox(1, 1.7, .1, .05), '#a5673f', 0, 2.3, 1.16); add(b, ball(.08, 8), '#ffd93b', .3, 2.2, 1.24);
  for (const y of [4.4, 6]) { add(b, rbox(.8, .9, .1, .05), W, 0, y, 1.14); add(b, rbox(.6, .7, .1, .04), '#9fe0ff', 0, y, 1.18) } bake([b], stillMat);
  const d = new T.Mesh(new T.CircleGeometry(1.32, 40), texMat(canvasTex(256, 256, c => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#2f3550'; c.font = '42px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i < 13; i++) c.fillText(i, 128 + Math.sin(i * .5236) * 98, 132 - Math.cos(i * .5236) * 98) }))); d.position.set(0, 8.8, 1.37); g.add(d);
  const hand = (w, l, c, q) => { const p = grp(g, 0, 8.8, q); add(p, rbox(w, l, .05, .02), c, 0, l / 2 - .12, 0, { flat: 1 }); return p }, hh = hand(.17, .78, '#ff5a48', 1.42), mh = hand(.11, 1.08, '#2f3550', 1.47); add(g, ball(.1, 10), '#ffd93b', 0, 8.8, 1.5, { flat: 1 }); let t = 0, ring = 0, held = false;
  V.obs.push({ x, z, r: 2 }); V.tall.push({ g, w: 3, d: 1.4 }); V.steps.push(dt => { if (held) t = 0; else if ((t -= dt) < 0) { t = 5; const n = new Date(), m = n.getMinutes(); hh.rotation.z = -((n.getHours() % 12) + m / 60) * .5236; mh.rotation.z = -m * .10472 } ring = Math.max(0, ring - dt); d.scale.setScalar(1 + Math.sin(now * 16) * ring * .03) });
  const a = V.act(g, '시계탑', x, z + 3.4, 1.2, () => openClock(x, z, { hh, mh, hold: v => { held = v }, ring: () => { ring = 1.6 } }), 8); a.v = '시계 돌리기';
}
const RBCOL = ['#ff4b3e', '#ff9a3d', '#ffd93b', '#4fc46b', '#4aa3ff', '#3a55c9', '#9a63e0'];
function rainbowBed(x, z) { // 무지개 꽃밭: 일곱 빛깔 꽃이 한 줄씩 피어 있다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, rbox(12, .14, 8, .06), '#a5744c', 0, .04, 0, { flat: 1 }); for (const s of [-1, 1]) { add(b, rbox(12.4, .4, .3, .1), W, 0, .16, s * 4.1); add(b, rbox(.3, .4, 8.4, .1), W, s * 6.1, .16, 0) } bake([b], stillMat); V.obs.push({ x, z, w: 6.1, d: 4.1 });
  const n = 7 * 12, st = new T.InstancedMesh(cyl(.05, .07, .7, 5), mat('#3fae67'), n), fl = new T.InstancedMesh(bedBloom(), new T.MeshStandardMaterial({ roughness: .8, vertexColors: true }), n), o = new T.Object3D(), c = new T.Color(); fl.castShadow = true; let wave = 0, grow = null; const put = t => { for (let r = 0, i = 0; r < 7; r++) for (let k = 0; k < 12; k++, i++) { const h = .62 + (wave ? Math.max(0, Math.sin(t * 7 - r * .9)) * .9 * Math.min(1, wave) : 0), G0 = grow ? grow[i] : 1, X = -5.3 + k * .96 + (r % 2) * .2, Z = -3.3 + r * 1.1; o.position.set(X, h * G0 / 2, Z); o.scale.set(1, h * G0 / .7, 1); o.updateMatrix(); st.setMatrixAt(i, o.matrix); o.position.y = h * G0 + .1; o.scale.set(1.15 * G0, .8 * G0, 1.15 * G0); o.updateMatrix(); fl.setMatrixAt(i, o.matrix) } st.instanceMatrix.needsUpdate = fl.instanceMatrix.needsUpdate = true };
  for (let i = 0; i < n; i++) fl.setColorAt(i, c.set(RBCOL[i / 12 | 0])); put(0); g.add(st, fl); V.steps.push((dt, t) => { if (wave) { wave = Math.max(0, wave - dt); put(t) } });
  const a = V.act(g, '무지개 꽃밭', x + 1.5, z + 5.7, 1.4, () => openBloom(x, z, { n, put, col: RBCOL, grow: v => { grow = v; put(0) }, wave: () => { wave = 5 } }), 4); a.v = '꽃에 물 주기';
}
function jetPark(x, z) { // 물놀이 분수: 누르면 아이 눈높이로 들어가서 물을 쏘아 올린다(jet.js)
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(5.6, 5.6, .06, 44), '#cfe6ff', 0, .03, 0, { flat: 1 }); add(b, cyl(4.4, 4.4, .07, 44), '#a9dcf7', 0, .035, 0, { flat: 1 }); for (let i = 0; i < 8; i++) add(b, cyl(.3, .36, .14, 12), '#e9edf8', Math.cos(i * .785 + .393) * 3, .09, Math.sin(i * .785 + .393) * 3); add(b, cyl(.45, .55, .2, 14), '#e9edf8', 0, .1); bake([b], stillMat);
  const at = Array.from({ length: 8 }, (_, i) => [Math.cos(i * .785 + .393) * 3, Math.sin(i * .785 + .393) * 3, 70, .16]), s = sprayM(g, [...at, [0, 0, 420, .5]]);
  V.steps.push((dt, t) => { s.m.visible = Math.hypot(P.x - x, P.z - z) < 48; if (!s.m.visible) return; if (!s.held) for (let j = 0; j < 9; j++) s.h[j] = lerp(s.h[j], j === 8 ? 3.2 : 1.8 + Math.sin(t * 1.3 + j) * .7, Math.min(1, dt * 2)); s.step(dt) });
  V.act(g, '춤추는 분수', x, z + 5, 1.5, () => openJet(x, z, s, at), 4).v = '물 쏘아 올리기';
}
function flowerShop() { const g = grp(kid.b, 0, 1.35, .8), c = ['#ff5a80', '#ffd93b', '#c9a4f5', '#ffffff', '#ff9a3d', '#ff9cc6']; add(g, cyl(.42, .08, .75, 14), '#fff3d6', 0, 0, 0); add(g, torus(.2, .05), '#ff86b5', 0, -.1, 0, { r: [1.57, 0, 0] }); c.forEach((q, i) => add(g, ball(.2, 10), q, i ? Math.cos(i * 1.256) * .27 : 0, .48 + (i ? 0 : .14), i ? Math.sin(i * 1.256) * .27 : 0)); bake([g], stillMat); kid.pose = 'work'; P.h = 0; snd.star(); talk('예쁜 꽃다발이야! 향기가 솔솔!'); chain([.4, k => g.scale.setScalar(Math.max(.01, k))], [2, k => { g.rotation.z = Math.sin(k * 12) * .15 }], [.01, () => { burst(V.sc, P.x, 2.6, P.z + .5, c, 26, 5, 5); kid.pose = 'stand'; cheer(1.5) }], [.9, k => g.scale.setScalar(Math.max(.01, 1 - k))], [.01, () => kid.b.remove(g)]) }
// 마을마다 세워 둔 탈 수 있는 자동차. 탈것은 짓는 묶음 밖에 두고, 멀리 있을 때만 숨긴다
function parkCar(k, x, z, name) {
  const s = grp(V.sc); add(s, rbox(9.4, .06, 5, .03), TONE.road, x, .03, z, { flat: 1 }); for (const q of [-4.4, 0, 4.4]) add(s, rbox(.18, .03, 4.4, .01), W, x + q, .07, z, { flat: 1 }); bake([s], stillMat); const o = V.ride(makeCar('#ffd93b'), x + 2.2, z, 0, name, '노랑 자동차 출발!'); o.net = [11, 0]; o.g.scale.setScalar(.95);
  V.steps.push(() => { s.visible = Math.hypot(P.x - x, P.z - z) < 90; if (P.ride !== o) o.g.visible = Math.hypot(P.x - o.g.position.x, P.z - o.g.position.z) < 90 });
}

/* ---------- 아이들이 노는 곳 ---------- */
const KIDSPOT = ['sun', 'sun2', 'hide', 'sea1', 'yard', 'yard2', 'kg', 'kg2', 'school', 'field', 'pond', 'garden', 'jet'];
const NEARBY = strolls.filter(k => WALK[k][0] > -30 && WALK[k][0] < 30 && WALK[k][1] > -25 && WALK[k][1] < 40); // 처음부터 있는 어른들은 우리 마을 안을 걷는다. 그래야 엄마, 아빠를 금방 찾는다
const kidPick = f => {
  const job = wkGoal(f); if (job) return job; // 출근하거나 퇴근하는 길(work.js)
  if (WALK[f.house] && f.node !== f.house && Math.random() < .3) return f.house; if (HOUSES[f.house] && isB(f.id) && Math.random() < .6) { const [x, z] = WALK[f.house], q = strolls.filter(k => k !== f.node && Math.hypot(WALK[k][0] - x, WALK[k][1] - z) < 34); if (q.length && Math.hypot(WALK[f.node][0] - x, WALK[f.node][1] - z) < 34) return pick(q) } // 이사 간 사람은 자기 집 둘레에서 더 오래 논다
  if (typeof f.id === 'number' && f.old) return pick(NEARBY.filter(k => k !== f.node)); // 가끔 자기 집에 들어간다
  const l = strolls.filter(k => k !== f.node && Math.hypot(WALK[k][0] - WALK[f.node][0], WALK[k][1] - WALK[f.node][1]) < 34); return Math.random() < .5 ? pick(KIDSPOT.filter(k => k !== f.node)) : pick(l);
};
const goIn = (f, n) => { if (wkIn(f, n)) return; if (n === f.house && ER.q?.who !== f.id) { f.away = rnd(10, 25); f.rest = 1 } }; // 집에 들어가 있다가 다시 문 앞으로 나온다
// 해찬이와 주우: 마을, 유치원, 옆동네 학교를 오가며 논다. 다음에 갈 자리를 돌려준다
function palWalk(f, dt) {
  if (f.work) return wkSpot(f);
  if (!f.node || now - (f.pw || -9) > .5) { f.node = nearNode(f.px, f.pz); f.way = []; f.rest = Math.min(f.rest || 0, 2); f.legT = 0; f.off ??= [rnd(-.7, .7), rnd(-.5, .5)] } f.pw = now;
  if (!f.way.length) { if ((f.rest = (f.rest || 0) - dt) > 0) return null; const to = kidPick(f); if (WALK[to][0] > 90 !== WALK[f.node][0] > 90) { const [x, z] = WALK[to]; f.rest = 2; if (Math.hypot(P.x - f.px, P.z - f.pz) > 26 && Math.hypot(P.x - x, P.z - z) > 26) { f.px = x; f.pz = z; f.node = to; goIn(f, to) } return null } f.way = route(f.node, to); f.legT = 0; f.leg = null } // 햇살마을은 길이 이어지지 않으므로 아무도 안 볼 때 건너간다
  const n = f.way[0], [x, z] = WALK[n]; if (f.leg !== n) { if (CROSS.has(f.node + n) && busy2(n)) return null; f.leg = n; f.legT = 0 } f.legT += dt;
  if (Math.hypot(x + f.off[0] - f.px, z + f.off[1] - f.pz) < .6 || (f.legT > 16 && Math.hypot(P.x - f.px, P.z - f.pz) > 22)) { if (f.legT > 16) { f.px = x; f.pz = z } f.node = n; f.leg = null; f.legT = 0; f.way.shift(); if (!f.way.length) { const s = KIDSPOT.includes(n); f.rest = s ? rnd(6, 13) : rnd(1.5, 5); if (s) { f.k.pose = 'cheer'; f.pt = 3 } goIn(f, n) } }
  return [x + f.off[0], z + f.off[1]];
}
share({ parkCar, N2, farOff, nextGround, blocks3, duckM, hopT });
})();
