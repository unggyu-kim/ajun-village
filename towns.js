// 마을 여럿: 마을마다 이름이 있고, 표지판이나 메뉴의 "마을 놀러가기"로 오간다. 다른 마을은 처음부터 짓지 않고 다가가거나 놀러 갈 때 짓는다
(() => {
share({ townLazy, townNow, townStep, goSign, openTowns, goTown, townsInit });
Object.assign(IC, { towns: '<path d="M4 25L15 14l11 11v17H4z" fill="#ff7a59"/><path d="M22 27l11-11 11 11v15H22z" fill="#3f9df5"/><path d="M11 42V31h8v11zM29 42V32h8v10z" fill="#fff"/><path d="M6 12q18-14 36 0" fill="none" stroke="#ffc52e" stroke-width="4"/>' });
/* ---------- 필요할 때 짓기 ----------
   townLazy(마을, [짓는 일들]): 걸어서 다가가면 한 장면에 하나씩 짓고, 놀러 가면 화면이 가려진 동안 한꺼번에 짓는다.
   지은 것은 그 마을 묶음 g에 모은다. 멀어지면 묶음을 통째로 빼서 그리지도 움직이지도 않고, 돌아오면 다시 끼운다 */
const N3 = { x: 148, z: 12, r: 50 }, PKC = { x: -178, z: 0, r: 46 }, onPark = (x = P.x, z = P.z) => Math.hypot(x - PKC.x, z - PKC.z) < PKC.r + 1;
const onSun = (x = P.x, z = P.z) => Math.hypot(x - N3.x, z - N3.z) < N3.r + 1 || onPark(x, z); // 걸어서 이어지지 않은 마을: 햇살마을과 놀이공원
const TWN = {}, TWC = { rain: () => N2, sun: () => N3, park: () => PKC }, twFar = (t, x, z) => Math.hypot(x - t.c.x, z - t.c.z) - t.c.r;
function townLazy(k, todo) { TWN[k] = { c: TWC[k](), todo, steps: [], g: grp(), on: false } }
function townPart(t) { // 하나 짓고, 새로 생긴 것과 움직임을 묶음으로 옮긴다
  const l = V.sc.children, n = l.length, m = V.steps.length; t.todo.shift()(); for (const o of l.slice(n)) t.g.add(o); t.steps.push(...V.steps.splice(m)); if (!t.todo.length) signs();
}
const townOn = (t, on) => { if (t.on === on) return; t.on = on; on ? V.sc.add(t.g) : V.sc.remove(t.g) };
function townNow(x, z) { for (const k in TWN) { const t = TWN[k]; if (twFar(t, x, z) > 45) continue; while (t.todo.length) townPart(t); townOn(t, true) } } // place()에서 부른다
function townStep() {
  if (mode !== 'town' && !MINI?.town) return; for (const k in TWN) { const t = TWN[k], d = started ? twFar(t, P.x, P.z) : 999; if (d < 45 && t.todo.length) townPart(t); townOn(t, d < (t.on ? 60 : 45)); if (t.on) for (const f of t.steps) f(lastDt, now) }
}

/* ---------- 마을 이름과 도착하는 자리 ---------- */
const TOWNS = {
  main: { name: '아준이네 마을', c: '#ffd9d2', at: [1, -18.3], pic: () => housePic('home'), hi: '아준이네 마을에 왔다!' },
  rain: { name: '무지개마을', c: '#d3e8ff', at: [7, -87], pic: () => thumb('twr', () => { const g = grp(), r = makeRainbow(); r.scale.setScalar(.34); r.position.z = -3; g.add(r, makeSchool()); return g }), hi: '무지개마을에 놀러 왔다!' },
  sun: { name: '햇살마을', c: '#fff0b8', at: [134, 32], pic: () => thumb('tws', () => { const g = grp(); ['haechan', 'juwoo'].forEach((k, i) => { const h = makeHouse({ ...HOUSES[k], name: '햇살', w: 8 }); h.position.x = i ? 5 : -5; h.position.z = i ? 0 : -3; g.add(h) }); sunM(g, 0, 9.5, 2, 1.7); return g }), hi: '햇살마을에 놀러 왔다!' },
  park: { name: '놀이공원', c: '#ffe1ef', at: [PKC.x, PKC.z + 38], mk: () => { const g = grp(), c = makeCarousel().g; c.position.set(-4, 0, 2); g.add(c); const w = grp(g, 4, 7, -4); for (let i = 0; i < 8; i++) { const a = i * .785; add(w, cyl(.09, .09, 6, 8), W, Math.cos(a) * 3, Math.sin(a) * 3, 0, { r: [0, 0, a + 1.57] }); add(w, ball(.95, 14), ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76'][i % 4], Math.cos(a) * 6, Math.sin(a) * 6, .2) } add(w, torus(6, .22), '#58a6ff'); for (const s of [-1, 1]) add(g, cyl(.25, .3, 8, 10), W, 4 + s * 1.9, 3.5, -4.4, { r: [0, 0, s * .5] }); return g }, pic: () => thumb('twp', () => TOWNS.park.mk()), hi: '놀이공원에 왔다! 표를 사러 가자!' },
  dino: { name: '공룡 마을', c: '#dff5d8', at: [-36.5, 9], pic: () => faceOf('dino'), hi: '공룡 마을에 놀러 왔다!' }
};
const SIGNS = { main: [1, -24], rain: [1.5, -91], sun: [141, 30] }; // 놀러가기 표지판
const townAt = (x, z) => onPark(x, z) ? 'park' : onSun(x, z) ? 'sun' : z < -76 && Math.hypot(x - N2.x, z - N2.z) < N2.r + 3 ? 'rain' : x < -33 && Math.hypot(x, z) < 68 && z > -14 && z < 27 ? 'dino' : 'main';
// 심부름처럼 햇살마을을 오가야 할 때는 지금 있는 마을의 표지판을 가리킨다
function goSign(p) { if (onSun(p.x, p.z) === onSun()) return null; const [x, z] = SIGNS[townAt(P.x, P.z)] || SIGNS.main; return { x, z } }
const sunM = (g, x, y, z, s = 1) => { const q = grp(g, x, y, z), c = mat('#ffd93b', { emissive: '#ffb300', emissiveIntensity: .25 }); q.scale.setScalar(s); add(q, ball(.8, 26), c, 0, 0, 0, { s: [1, 1, .6] }); for (let i = 0; i < 10; i++) { const a = i * .6283; add(q, capsule(.13, .3), c, Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0, { r: [0, 0, a + 1.57] }) } for (const s of [-1, 1]) { add(q, ball(.09, 10), K, s * .27, .12, .46, { flat: 1 }); add(q, ball(.11, 10), '#ff9a6b', s * .46, -.12, .38, { s: [1, .7, .5], flat: 1 }) } add(q, torus(.2, .035, Math.PI), K, 0, -.08, .48, { r: [0, 0, Math.PI], flat: 1 }); return q };
function goBoard(x, z) { // 놀러가기 표지판: 이정표에 마을 색 화살표가 달려 있다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(1.5, 1.6, .18, 32), '#f6e6c3', 0, .06, 0, { flat: 1 }); add(b, cyl(.17, .2, 4.4, 14), '#a06a43', 0, 2.2); add(b, ball(.3, 16), '#ffd93b', 0, 4.5);
  [['#ff7a59', 1, 1.9], ['#3f9df5', -1, 1.3]].forEach(([c, s, y]) => { add(b, rbox(1.9, .5, .2, .08), c, s * .55, y, .12); add(b, cyl(.36, .36, .2, 3), c, s * 1.55, y, .12, { r: [1.57, s > 0 ? 1.57 : -1.57, 0] }); for (const q of [-.3, .1, .5]) add(b, ball(.07, 8), W, s * .55 + q * s, y, .24, { flat: 1 }) }); bake([b]);
  sign(g, '마을 놀러가기', '#2f9e6e', 3.6, 0, 3.2, .2); V.obs.push({ x, z, r: .7 }); const a = V.act(g, '마을 놀러가기', x, z + 2, 1.4, () => openTowns(), 5); a.v = '놀러가기'; return a;
}

/* ---------- 놀러가기 ---------- */
// 친구가 지금 있는 마을. 집 안에 있으면 그 집이 있는 마을(net.js의 where)
const palTown = r => { const m = r.d.m % 20; return m === 0 ? townAt(r.px, r.pz) : [2, 3, 6, 8, 9].includes(m) ? 'sun' : m === 7 ? 'rain' : 'main' };
const hereTown = () => mode === 'home' ? (H.who && HOUSES[H.who] ? townAt(HOUSES[H.who].x, HOUSES[H.who].z) : H.nbk ? townAt(...ANIM[H.nbk][2]) : 'main') : townAt(P.x, P.z);
const noTrip = () => busy || RC || TGO || N.tag || (M.cur && M.cur !== 'errand');
function openTowns() {
  if (busy) return; if (noTrip()) return talk('지금은 할 일을 하는 중이야!'); if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!'); const here = hereTown(), pals = Object.values(N.R);
  panel('마을 놀러가기', `<div class="cards towns">${Object.entries(TOWNS).map(([k, t]) => { const l = pals.filter(r => palTown(r) === k).slice(0, 4); return `<button data-town="${k}" class="${k === here ? 'here' : ''}" style="background:${t.c}"><img alt="" src="${t.pic()}"><b>${t.name}</b><span>${k === here ? '지금 여기' : ''}${l.map(r => `<img class="twpal" alt="${nmOf(r.d)}" src="${remoteFace(r)}">`).join('')}</span></button>` }).join('')}</div>`, 'bus'); say('어느 마을에 놀러 갈까?');
}
$('pbody').addEventListener('click', e => { const k = e.target.closest('[data-town]')?.dataset.town; if (!k) return; snd.tap(); closePanel(true); goTown(k) });
function goTown(k) {
  if (noTrip() || (P.ride && P.y > .3)) return; const t = TOWNS[k], [x, z] = t.at, land = () => { P.h = 0; kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 1800); gather(); hud(); snd.yay(); burst(V.sc, x, 4, z, undefined, 30, 6, 6); talk(t.hi) };
  closePal(5); closePet(); if (mode === 'home') { lastTown = [x, z]; exitHouse(); return void setTimeout(land, 620) } snd.door(); wipe(() => { if (P.ride) boatRide() ? ashore() : dismount(); setMode('town'); place(x, z, 0); land() });
}

/* ---------- 햇살마을: 집 다섯 채가 널찍하게 모여 있는 동네. 동쪽의 가게, 꽃밭, 바닷가는 sunny.js ---------- */
function townsInit() {
  const sc = V.sc, { x: CX, z: Z, r } = N3, X = 134, g = grp(sc, CX, 0, Z); add(g, cyl(r, r + 3, 1.6, 70), '#ffe2a3', 0, -.95); add(g, cyl(r - 5, r - 4, .5, 70), V.ground[0].material, 0, -.25); for (const q of [r + 2.6, r + 5]) add(g, new T.RingGeometry(q, q + .7, 70), mat('#ffffff', { transparent: true, opacity: .6 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 });
  { const m = new T.Mesh(new T.CircleGeometry(r - 5, 60), V.white.material); m.position.set(CX, -Z, .01); m.receiveShadow = true; V.white.add(m) }
  SEA.isles.push({ i: SEA.isles.length, name: '햇살마을', x: CX, z: Z, r, calm: 1, col: '#fff0b8', marks: [], chest: { visible: false }, g, mk: () => grp() }); goBoard(...SIGNS.main);
  TWN.rain.todo.push(() => goBoard(...SIGNS.rain)); const strip = (x, z, w, d, y = .03) => add(sc, rbox(w, .06, d, .03), '#f3e3bd', x, y, z, { flat: 1 });
  townLazy('sun', [() => {
    strip(X, 19, 3, 31); strip(X, 3.9, 45, 2.6, .025); strip(X, 25, 43, 2.6, .025); add(sc, cyl(6.4, 6.4, .08, 50), '#f6e6c3', X, .035, 14.5, { flat: 1 }); add(sc, cyl(4.9, 4.9, .09, 50), '#ffe08a', X, .04, 14.5, { flat: 1 }); goBoard(...SIGNS.sun); busStops(V, sc, [[126.5, 31]]);
    const q = grp(sc, X, 0, 28), b = grp(q); for (const s of [-1, 1]) { add(b, cyl(.24, .3, 5.4, 14), '#a06a43', s * 3.9, 2.7, 0); add(b, ball(.42, 16), '#ffd93b', s * 3.9, 5.5); V.obs.push({ x: X + s * 3.9, z: 28, r: .4 }) } add(b, rbox(8.6, .36, .4, .12), '#a06a43', 0, 5.3, 0); sunM(b, 0, 6.7, 0, .8); bake([b]); sign(q, '햇살마을', '#ff9a3d', 4.6, 0, 4.5, .3); V.tall.push({ g: q, w: 5, d: .4 });
  }, () => houseAt('haechan'), () => houseAt('juwoo'), () => houseAt('aunt'), () => houseAt('north1'), () => houseAt('north2'), () => {
    // 광장의 해바라기 꽃밭과 긴 의자
    const q = grp(sc, X, 0, 14.5); add(q, cyl(2.3, 2.5, .5, 36), '#ffffff', 0, .25); add(q, cyl(2.05, 2.05, .1, 36), '#a06a43', 0, .5); for (const [a, d, s] of [[0, 0, 1.5], [0, 1.25, 1.05], [1.26, 1.25, 1.15], [2.51, 1.25, 1], [3.77, 1.25, 1.15], [5.03, 1.25, 1.05]]) { const f = grp(q, Math.sin(a) * d, .5, Math.cos(a) * d); f.scale.setScalar(s); GSEED.sun[3](f) } bake([q]); V.obs.push({ x: X, z: 14.5, r: 2.7 });
    const a = V.act(grp(sc, X, 0, 14.5), '해바라기 꽃밭', X, 18.2, 1.3, () => { snd.star(); cheer(); burst(V.sc, X, 3, 15.5, ['#ffd93b', '#ffc52e', '#fff3b8'], 26, 5, 5); talk('해바라기야, 안녕!') }, 4.6); a.v = '인사하기';
    for (const [x, z, h] of [[-5.4, 11, .7], [5.4, 11, -.7]]) { const k = grp(sc, X + x, 0, z); k.rotation.y = h; add(k, rbox(2.6, .18, .9, .07), '#d99a5b', 0, .75); add(k, rbox(2.6, .7, .16, .07), '#d99a5b', 0, 1.3, -.42); for (const s of [-1, 1]) add(k, rbox(.16, .75, .7, .05), '#5b6180', s, .38); bake([k]); V.obs.push({ x: X + x, z, r: 1.1 }) }
  }, () => { for (const [x, z, s, k] of [[-10, -12, 1.1], [10.5, -12, 1.2, 1], [-22, -23, 1.1, 1], [22, -22, 1.1], [0, -28.5, 1.3], [-10, -25, 1.1, 1], [11, -25, 1], [-28.5, -3, 1], [36, -12, 1.1, 1], [-8.6, 7, .9], [10.5, 6, .9], [-27, 17, 1, 1], [23, 19, 1], [-14, 26, 1], [16, 26, 1, 1], [25, -34, 1.2], [52, -24, 1.1, 1], [40, 12, 1], [34, 40, 1.1, 1], [50, 22, 1]]) { (k ? pine : tree)(sc, X + x, Z + z, s, '#62cf7d'); V.obs.push({ x: X + x, z: Z + z, r: .8 }) } },
  () => {
    const cols = ['#ffd93b', '#ffb01f', '#ffffff', '#ff9cc6'], n = 170, m = new T.InstancedMesh(ball(.2, 8), new T.MeshStandardMaterial({ roughness: .8 }), n), o = new T.Object3D(), c = new T.Color(); let i = 0; while (i < n) { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * (r - 7), x = CX + Math.cos(a) * d, z = Z + Math.sin(a) * d; if (snBusy(x, z) || Math.abs(x - X) < 2.4 || Math.hypot(x - X, z - 14.5) < 7 || Math.abs(z - 3.9) < 2 || Math.abs(z - 25) < 2 || !openAt(x, z)) continue; o.position.set(x, .16, z); o.scale.setScalar(rnd(.7, 1.2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(pick(cols))); i++ } sc.add(m);
    for (const [x, z] of [[X, 35.5], [X - 12, 25], [X + 12, 25], [X - 11, 4], [X + 11, 4], [X, 4]]) { const m = V.stars[0].clone(); m.position.set(x, 1.3, z); m.y0 = 1.3; m.air = false; m.off = 0; m.visible = true; sc.add(m); V.stars.push(m) }
  }]);
}
share({ N3, PKC, onPark, onSun, TWN, TOWNS, townAt, sunM, noTrip });
})();
