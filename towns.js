// 마을 여럿: 마을마다 이름이 있고, 지도(map.js)로 오간다. 다른 마을은 처음부터 짓지 않고 다가가거나 놀러 갈 때 짓는다
(() => {
share({ townLazy, townNow, townStep, goTown, townsInit });
Object.assign(IC, { towns: '<path d="M4 25L15 14l11 11v17H4z" fill="#ff7a59"/><path d="M22 27l11-11 11 11v15H22z" fill="#3f9df5"/><path d="M11 42V31h8v11zM29 42V32h8v10z" fill="#fff"/><path d="M6 12q18-14 36 0" fill="none" stroke="#ffc52e" stroke-width="4"/>' });
/* ---------- 필요할 때 짓기 ----------
   townLazy(마을, [짓는 일들]): 걸어서 다가가면 한 장면에 하나씩 짓고, 놀러 가면 화면이 가려진 동안 한꺼번에 짓는다.
   지은 것은 그 마을 묶음 g에 모은다. 멀어지면 묶음을 통째로 빼서 그리지도 움직이지도 않고, 돌아오면 다시 끼운다 */
const N3 = { x: 160, z: 12, r: 62 }, PKC = { x: -116, z: -38, r: 46 }, onPark = (x = P.x, z = P.z) => Math.hypot(x - PKC.x, z - PKC.z) < PKC.r + 1, CDC = { x: -128, z: -146, r: 46 }, inCandy = (x = P.x, z = P.z) => Math.hypot(x - CDC.x, z - CDC.z) < CDC.r + 1;
const onSun = (x = P.x, z = P.z) => Math.hypot(x - N3.x, z - N3.z) < N3.r + 1 || onPark(x, z) || inCandy(x, z); // 다리(bridge.js) 건너에 따로 떨어진 마을: 햇살마을, 놀이공원, 과자 도시
const TWN = {}, TWC = { rain: () => N2, sun: () => N3, park: () => PKC, candy: () => CDC }, twFar = (t, x, z) => Math.hypot(x - t.c.x, z - t.c.z) - t.c.r;
function townLazy(k, todo) { TWN[k] = { c: TWC[k](), todo, steps: [], g: grp(), on: false } }
function townPart(t) { // 하나 짓고, 새로 생긴 것과 움직임을 묶음으로 옮긴다
  const l = V.sc.children, n = l.length, m = V.steps.length; t.todo.shift()(); for (const o of l.slice(n)) t.g.add(o); t.steps.push(...V.steps.splice(m)); if (!t.todo.length) signs();
}
const townOn = (t, on) => { if (t.on === on) return; t.on = on; on ? V.sc.add(t.g) : V.sc.remove(t.g) };
function townNow(x, z) { for (const k in TWN) { const t = TWN[k]; if (twFar(t, x, z) > 12) continue; while (t.todo.length) townPart(t); townOn(t, true) } } // place()에서 부른다. 그 마을에 바로 나타날 때만 한꺼번에 짓는다
// 다리를 건너는 동안 끊기지 않게, 한 가지를 지은 다음에는 몇 장면 쉰다. 오래 걸린 것 다음에는 더 쉰다. 다 왔는데 아직 남았으면 쉬지 않는다
const NEAR = { rain: 45, sun: 42 }; let rest = 0;
function townStep() {
  rest -= lastDt;  if (mode !== 'town' && !MINI?.town) return; for (const k in TWN) { const t = TWN[k], d = started ? twFar(t, P.x, P.z) : 999; const r = NEAR[k] || 32; if (d < r && t.todo.length && (rest <= 0 || d < 5)) { const t0 = performance.now(); townPart(t); rest = Math.min(.3, .03 + (performance.now() - t0) * .006) } townOn(t, d < (t.on ? r + 14 : r)); if (t.on) for (const f of t.steps) f(lastDt, now) }
}

/* ---------- 마을 이름과 도착하는 자리 ---------- */
const TOWNS = {
  main: { name: '아준이네 마을', c: '#ffd9d2', at: [1, -18.3], pic: () => housePic('home'), hi: '아준이네 마을에 왔다!' },
  rain: { name: '무지개마을', c: '#d3e8ff', at: [7, -87.5], pic: () => thumb('twr', () => { const g = grp(), r = makeRainbow(); r.scale.setScalar(.34); r.position.z = -3; g.add(r, makeSchool()); return g }), hi: '무지개마을에 놀러 왔다!' },
  sun: { name: '햇살마을', c: '#fff0b8', at: [154, 26], pic: () => thumb('tws', () => { const g = grp(); ['haechan', 'juwoo'].forEach((k, i) => { const h = makeHouse({ ...HOUSES[k], name: '햇살', w: 8 }); h.position.x = i ? 5 : -5; h.position.z = i ? 0 : -3; g.add(h) }); sunM(g, 0, 9.5, 2, 1.7); return g }), hi: '햇살마을에 놀러 왔다!' },
  park: { name: '놀이공원', c: '#ffe1ef', at: [PKC.x, PKC.z + 38], mk: () => { const g = grp(), c = makeCarousel().g; c.position.set(-4, 0, 2); g.add(c); const w = grp(g, 4, 7, -4); for (let i = 0; i < 8; i++) { const a = i * .785; add(w, cyl(.09, .09, 6, 8), W, Math.cos(a) * 3, Math.sin(a) * 3, 0, { r: [0, 0, a + 1.57] }); add(w, ball(.95, 14), ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76'][i % 4], Math.cos(a) * 6, Math.sin(a) * 6, .2) } add(w, torus(6, .22), '#58a6ff'); for (const s of [-1, 1]) add(g, cyl(.25, .3, 8, 10), W, 4 + s * 1.9, 3.5, -4.4, { r: [0, 0, s * .5] }); return g }, pic: () => thumb('twp', () => TOWNS.park.mk()), hi: '놀이공원에 왔다! 표를 사러 가자!' },
  candy: { name: '과자 도시', c: '#ffe1ef', at: [CDC.x, CDC.z + 38.5], pic: () => '', hi: '과자 도시에 왔다! 재료를 갖다주면 조금씩 지어져!' },
  dino: { name: '공룡 마을', c: '#dff5d8', at: [-36.5, 9], pic: () => faceOf('dino'), hi: '공룡 마을에 놀러 왔다!' }
};
const townAt = (x, z) => { const q = brOn(x, z, 2); return q ? (q.t < q.b.L / 2 ? q.b.home : q.b.k) : town0(x, z) }; // 다리 위에서는 가까운 쪽 마을
const town0 = (x, z) => onPark(x, z) ? 'park' : inCandy(x, z) ? 'candy' : onSun(x, z) ? 'sun' : z < -76 && Math.hypot(x - N2.x, z - N2.z) < N2.r + 3 ? 'rain' : x < -33 && Math.hypot(x, z) < 68 && z > -14 && z < 27 ? 'dino' : 'main';
const sunM = (g, x, y, z, s = 1) => { const q = grp(g, x, y, z), c = mat('#ffd93b', { emissive: '#ffb300', emissiveIntensity: .25 }); q.scale.setScalar(s); add(q, ball(.8, 26), c, 0, 0, 0, { s: [1, 1, .6] }); for (let i = 0; i < 10; i++) { const a = i * .6283; add(q, capsule(.13, .3), c, Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0, { r: [0, 0, a + 1.57] }) } for (const s of [-1, 1]) { add(q, ball(.09, 10), K, s * .27, .12, .46, { flat: 1 }); add(q, ball(.11, 10), '#ff9a6b', s * .46, -.12, .38, { s: [1, .7, .5], flat: 1 }) } add(q, torus(.2, .035, Math.PI), K, 0, -.08, .48, { r: [0, 0, Math.PI], flat: 1 }); return q };

/* ---------- 놀러가기 ---------- */
const hereTown = () => mode === 'home' ? (H.who && HOUSES[H.who] ? townAt(HOUSES[H.who].x, HOUSES[H.who].z) : H.nbk ? townAt(...ANIM[H.nbk][2]) : 'main') : townAt(P.x, P.z);
const noTrip = () => busy || RC || TGO || N.tag || (M.cur && !['errand', 'lunch'].includes(M.cur));
function goTown(k) {
  if (noTrip() || (P.ride && P.y > .3)) return; const t = TOWNS[k], [x, z] = t.at, land = () => { P.h = 0; kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 1800); gather(); hud(); snd.yay(); burst(V.sc, x, 4, z, undefined, 30, 6, 6); talk(t.hi) };
  closePal(5); closePet(); if (mode === 'home') { lastTown = [x, z]; exitHouse(); return void setTimeout(land, 620) } snd.door(); wipe(() => { if (P.ride) boatRide() ? ashore() : dismount(); setMode('town'); place(x, z, 0); land() });
}

/* ---------- 햇살마을: 찻길 안팎에 집 다섯 채와 광장, 풍차, 등대가 있는 동네. 피자 가게, 숨바꼭질 꽃밭, 바닷가는 sunny.js ---------- */
function townsInit() {
  const sc = V.sc, { x: CX, z: Z, r } = N3, X = 154, g = grp(sc, CX, 0, Z); add(g, cyl(r, r + 3, 1.6, 70), '#ffe2a3', 0, -.95); add(g, cyl(r - 5, r - 4, .5, 70), V.ground[0].material, 0, -.25); for (const q of [r + 2.6, r + 5]) add(g, new T.RingGeometry(q, q + .7, 70), mat('#ffffff', { transparent: true, opacity: .6 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 });
  { const m = new T.Mesh(new T.CircleGeometry(r - 5, 60), V.white.material); m.position.set(CX, -Z, .01); m.receiveShadow = true; V.white.add(m) }
  SEA.isles.push({ i: SEA.isles.length, name: '햇살마을', x: CX, z: Z, r, calm: 1, col: '#fff0b8', marks: [], chest: { visible: false }, g, mk: () => grp() }); noticeBoard(1, -24);
  TWN.rain.todo.push(() => noticeBoard(13.6, -91.4));
  townLazy('sun', [() => {
    makeRoads('sun', [[151, -12], [154, 32], [190, 14.5, 1], [118, 12.5, 1]]); makePaths([[X, 13.5, 62, 3], [X, -1, 3, 14], [151, -3.5, 5, 7], [X, 23, 5, 9], [134, 11.6, 4, 3], [174, 11.6, 4, 3], [128, -18, 4, 3], [143, -18, 4, 3], [158, -18, 4, 3], [174, -18.4, 8, 3], [197, 14.5, 6, 4], [148.5, 48, 3, 24], [144.5, 60, 11, 3], [161, 38.6, 24, 3], [171.5, 42, 3, 10], [178, 27.2, 5, 1.2], [183, -18, 14, 2.6], [139.5, 41, 18, 2.6], [131.6, 46, 2.6, 12], [127.6, 52.4, 8, 2.6]]);
    const p = grp(sc); add(p, cyl(7, 7, .06, 48), '#f6e6c3', X, .035, 12, { flat: 1 }); add(p, cyl(5.4, 5.4, .07, 48), '#ffe08a', X, .04, 12, { flat: 1 }); bake([p], stillMat); noticeBoard(163.5, 22.6); busStops(V, sc, [[170.5, 23.6]]);
    const q = grp(sc, X, 0, 22), b = grp(q); for (const s of [-1, 1]) { add(b, cyl(.24, .3, 5.4, 14), '#a06a43', s * 3.9, 2.7, 0); add(b, ball(.42, 16), '#ffd93b', s * 3.9, 5.5); V.obs.push({ x: X + s * 3.9, z: 22, r: .4 }) } add(b, rbox(8.6, .36, .4, .12), '#a06a43', 0, 5.3, 0); sunM(b, 0, 6.7, 0, .8); bake([b], stillMat); sign(q, '햇살마을', '#ff9a3d', 4.6, 0, 4.5, .3); V.tall.push({ g: q, w: 5, d: .4 });
  }, () => houseAt('haechan'), () => houseAt('juwoo'), () => houseAt('aunt'), () => houseAt('north1'), () => houseAt('north2'), () => {
    // 광장의 해바라기 꽃밭
    const q = grp(sc, X, 0, 12); add(q, cyl(2.3, 2.5, .5, 36), '#ffffff', 0, .25); add(q, cyl(2.05, 2.05, .1, 36), '#a06a43', 0, .5); for (const [a, d, s] of [[0, 0, 1.5], [0, 1.25, 1.05], [1.26, 1.25, 1.15], [2.51, 1.25, 1], [3.77, 1.25, 1.15], [5.03, 1.25, 1.05]]) { const f = grp(q, Math.sin(a) * d, .5, Math.cos(a) * d); f.scale.setScalar(s); GSEED.sun[3](f) } bake([q], stillMat); V.obs.push({ x: X, z: 12, r: 2.7 });
    const a = V.act(grp(sc, X, 0, 12), '해바라기 꽃밭', X, 15.7, 1.3, () => { snd.star(); cheer(); burst(V.sc, X, 3, 13, ['#ffd93b', '#ffc52e', '#fff3b8'], 26, 5, 5); talk('해바라기야, 안녕!') }, 4.6); a.v = '인사하기';
  }, () => { windmill(176, 50); lighthouse(209, -15) }, () => {
    makeTrees([[146, 1.5, .9], [162, 1.5, .9], [126, -3.5, .9, 1], [182, -3.5, .9, 1], [143.5, 7, .8, 2], [164.5, 7, .8, 2], [127, 20, .9], [134, 23.5, .9, 2], [142, 22.5, .8, 1], [184, 20, .8, 2], [119, -28, 1.1, 1], [135.6, -28, 1, 1], [150.5, -29, 1.1], [166, -30, 1.1, 1], [183, -29, 1], [139, -38, 1.2], [152, -41, 1.1, 1], [168, -40, 1.2], [182, -39, 1, 1], [108, -12, 1.1], [104, 1, 1.1, 1], [107, 12, 1, 2], [104, 24, 1.2], [110, 36, 1, 1], [118, 43, .9], [129, 58, 1, 1], [134, 43.5, .9, 2], [158, 66, 1.1, 1], [180, 61, 1.1], [186, 58, 1, 1], [201, 44, 1.1], [197, 35, 1, 2], [205, 33, 1, 1], [199, -4, .9, 2], [199, -22, 1.1], [196, -33, 1, 1]]);
    makeLamps([[147.4, -6.2], [160.6, -6.2], [121.9, 2], [121.9, 20], [158.8, 27.9], [149.2, 27.9], [132, 27.9], [180.5, 27.9], [186.1, 8], [135.5, -17.9], [154.6, -17.9], [166, -17.9], [112.1, 6], [195.9, 8], [163, 36.3], [136, 37.9]]); makeBenches([[147.6, 9.4, .8], [160.4, 9.4, -.8], [166.5, 46.6, .4], [157, 41.5, .2], [199.5, 20, 1]]);
  }, () => {
    makeFlowers(N3, 210, ['#ffd93b', '#ffb01f', '#ffffff', '#ff9cc6'], (x, z) => onRoad('sun', x, z) || snBusy(x, z) || wkBusy(x, z) || Math.hypot(x - X, z - 12) < 7.5 || (Math.abs(z - 13.5) < 2 && Math.abs(x - X) < 32) || (Math.abs(x - X) < 3 && Math.abs(z - 8) < 18) || (Math.abs(x - 178) < 5 && Math.abs(z - 23) < 3.2));
    townStars([[X, 2], [141, 13.5], [167, 13.5], [151, -12], [128, 32], [182, 32], [X, 37.5], [148.5, 52], [190, 14.5], [118, 2]]);
  }, () => roadCar('sun', 1.55, makeCar('#ff86b5'), .55, 5)]);
  parkCar('sun', 178, 23, '노랑 자동차');
}
function windmill(x, z) { // 풍차: 누르면 쌩쌩 돈다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(1.9, 2.9, 7.4, 12), '#fff6e6', 0, 3.7); add(b, cyl(.2, 2.3, 2.2, 12), '#ff7a59', 0, 8.5); add(b, rbox(1.5, 2.3, .3, .1), '#a5673f', 0, 1.2, 2.65); add(b, ball(.1, 8), '#ffd93b', .45, 1.2, 2.84); for (const y of [3.9, 5.8]) { add(b, rbox(.9, .9, .3, .08), W, 0, y, 2.35 - (y - 3.9) * .14); add(b, rbox(.66, .66, .3, .06), '#9fe0ff', 0, y, 2.4 - (y - 3.9) * .14) } add(b, cyl(3.1, 3.3, .3, 20), '#cfc4ae', 0, .1); for (let i = 0; i < 8; i++) add(b, ball(.5, 9), i % 2 ? '#5cc979' : '#48b466', Math.cos(i * .785 + .4) * 3.1, .35, Math.sin(i * .785 + .4) * 3.1, { s: [1, .8, 1] }); bake([b], stillMat);
  const w = grp(g, 0, 7.3, 2.5), k = grp(w); add(k, cyl(.34, .34, .5, 14), '#ffd93b', 0, 0, 0, { r: [1.57, 0, 0] }); for (let i = 0; i < 4; i++) { const q = grp(k); q.rotation.z = i * 1.5708; add(q, rbox(.2, 4.6, .12, .04), '#a06a43', 0, 2.3, 0); add(q, rbox(1.15, 3.5, .08, .04), ['#ff9cc6', '#ffe27a', '#9be0c4', '#8fd0ff'][i], .66, 2.7, 0) } bake([k], stillMat); let v = .5;
  V.obs.push({ x, z, r: 3.1 }); V.tall.push({ g, w: 4.5, d: 2.4 }); V.steps.push(dt => { v = lerp(v, .5, dt * .5); w.rotation.z -= v * dt }); const a = V.act(g, '풍차', x, z + 4.6, 1.4, () => openMill(x, z, w, q => { v = q }), 8); a.v = '풍차 돌리기';
}
function lighthouse(x, z) { // 등대: 누르면 불빛이 빙 돈다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(1.4, 2.3, 8.5, 24), W, 0, 4.2); for (const [y, r] of [[1.6, 2.1], [4.2, 1.83], [6.8, 1.55]]) add(b, cyl(r - .02, r + .12, 1.2, 24), '#3f9df5', 0, y); add(b, cyl(2, 2, .35, 24), TONE.iron, 0, 8.5); add(b, cyl(1.1, 1.1, 1.5, 20), mat('#fff3b8', { emissive: '#ffe28a', emissiveIntensity: .8 }), 0, 9.4); add(b, cyl(.1, 1.6, 1.3, 20), '#ff5a48', 0, 10.8); add(b, rbox(1.1, 1.9, .3, .1), '#a5673f', 0, 1, 2.16); bake([b], stillMat);
  const r = grp(g, 0, 9.4, 0), m = new T.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0, depthWrite: false }); for (const s of [-1, 1]) add(r, cyl(.3, 1.7, 9, 14), m, s * 5, 0, 0, { r: [0, 0, s * 1.5708], flat: 1 }).castShadow = false; r.visible = false; let on = 0;
  V.obs.push({ x, z, r: 2.4 }); V.tall.push({ g, w: 3.5, d: 1.8 }); V.steps.push(dt => { const k = weather === 'night' ? 1 : 0; on = Math.max(k, on - dt); r.visible = on > 0; if (on) { r.rotation.y += dt * 1.6; m.opacity = Math.min(1, on) * .38 } }); const a = V.act(g, '등대', x, z + 3.8, 1.4, () => openLight(x, z, () => { on = 9 }), 8); a.v = '등대 켜기';
}
share({ N3, PKC, CDC, inCandy, onPark, onSun, TWN, TOWNS, townAt, hereTown, sunM, noTrip });
})();
