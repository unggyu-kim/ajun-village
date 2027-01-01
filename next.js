// 무지개마을(전 이름 옆동네): 마을 북쪽 다리 건너에 있는 동네. 학교, 빵집, 운동장, 오리 연못, 빈집 하나, 동물 이웃 둘의 집이 있다. 땅과 다리만 처음에 짓고 나머지는 다가갔을 때 짓는다(towns.js). 기존 마을의 유치원도 여기서 짓는다
let bakery; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ nextClamp, nextWay, makeSchool, nextInit, palWalk });
const N2 = { x: 7, z: -114, r: 36 }, BRW = 2.6; // 가운데와 크기, 다리에서 걸을 수 있는 폭
const nextDoor = () => mode === 'town' && P.z < -62 && P.y < 3 && !boatRide(), farOff = () => atSea() || nextDoor() || onSun();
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
  const g = grp(), Y = '#ffe6a8', R1 = '#e8604c'; add(g, rbox(15, .5, 7.4, .15), '#d8cdb8', 0, .15); add(g, rbox(14, 6.4, 6.4, .25), Y, 0, 3.4); add(g, rbox(14.8, .5, 7.2, .2), R1, 0, 6.75);
  for (const x of [-5.4, -2.9, 2.9, 5.4]) for (const y of [2.1, 4.9]) { add(g, rbox(1.7, 1.6, .16, .06), W, x, y, 3.2); add(g, rbox(1.4, 1.3, .14, .04), '#9fe0ff', x, y, 3.26); add(g, rbox(.08, 1.3, .1, .03), W, x, y, 3.34) } for (const x of [-4.1, 4.1]) add(g, rbox(5.6, .18, .3, .06), R1, x, 3.5, 3.3);
  add(g, rbox(3.6, 8.6, 1.2, .2), '#fff6df', 0, 4.4, 2.9); add(g, prism(4.4, 1.9, 2.2), R1, 0, 8.65, 2.9); add(g, cyl(.95, .95, .2, 30), W, 0, 7.3, 3.55, { r: [Math.PI / 2, 0, 0] }); add(g, torus(.95, .1), R1, 0, 7.3, 3.62); add(g, rbox(.1, .6, .06, .02), K, 0, 7.55, 3.7, { flat: 1 }); add(g, rbox(.45, .1, .06, .02), K, .2, 7.3, 3.7, { flat: 1 });
  for (const s of [-1, 1]) add(g, rbox(1.15, 2.7, .16, .06), '#3f7df0', s * .6, 1.6, 3.55); for (const s of [-1, 1]) { add(g, rbox(.7, .8, .1, .04), '#9fe0ff', s * .6, 2.2, 3.64); add(g, ball(.09, 10), '#ffd93b', s * .16, 1.5, 3.68) } add(g, rbox(4, .3, 1.8, .1), '#cfc4ae', 0, .12, 4.1); sign(g, '학교', '#3f7df0', 3.3, 0, 4.35, 3.65);
  const f = grp(g, -6.6, 0, 5); add(f, cyl(.07, .09, 7, 10), '#e9edf8', 0, 3.5); add(f, ball(.16, 10), '#ffd93b', 0, 7.05); add(f, rbox(1.9, 1.15, .06, .02), '#5ccf76', 1, 6.2, 0); add(f, starGeo(.36, .1), '#ffd93b', 1, 6.2, 0, { r: [0, Math.PI / 2, 0] });
  for (const x of [-5.4, -3.6, 3.6, 5.4]) add(g, ball(.6, 14), '#5cc979', x, .5, 3.9, { s: [1.2, .8, .9] }); return g;
}
const duckM = p => { const g = grp(p), c = '#ffd93b'; add(g, ball(.42, 18), c, 0, .3, 0, { s: [1, .75, 1.3] }); add(g, ball(.27, 16), c, 0, .78, .38); add(g, ball(.13, 10), '#ff8a2e', 0, .73, .66, { s: [1.2, .5, 1] }); add(g, ball(.2, 10), c, 0, .45, -.5, { s: [.8, .8, 1.2] }); for (const s of [-1, 1]) { add(g, ball(.045, 8), K, s * .13, .86, .58); add(g, ball(.24, 12), '#ffc52e', s * .36, .35, -.05, { s: [.4, .7, 1.2] }) } return g };

function nextInit() {
  const sc = V.sc, g = grp(sc, N2.x, 0, N2.z), strip = (x, z, w, d, c = '#f3e3bd', y = .03) => add(sc, rbox(w, .06, d, .03), c, x, y, z, { flat: 1 });
  add(g, cyl(N2.r, N2.r + 3, 1.6, 70), '#ffe2a3', 0, -.95); add(g, cyl(N2.r - 5, N2.r - 4, .5, 70), V.ground[0].material, 0, -.25); for (const r of [N2.r + 2.6, N2.r + 5]) add(g, new T.RingGeometry(r, r + .7, 70), mat('#ffffff', { transparent: true, opacity: .6 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 });
  { const m = new T.Mesh(new T.CircleGeometry(N2.r - 5, 60), V.white.material); m.position.set(N2.x, -N2.z, .01); m.receiveShadow = true; V.white.add(m) } // 눈 오는 날
  // 다리와 문
  strip(7, -47, 3, 27); const sc0 = sc, br = grp(sc0); { const sc = br; for (let z = -61; z > -82; z -= 1) add(sc, rbox(6.6, .2, .94, .05), z % 2 ? '#d99a5b' : '#cf8f50', N2.x, -.06, z, { flat: 1 }); for (const s of [-1, 1]) { for (let z = -61; z >= -81; z -= 4) { add(sc, cyl(.17, .2, 3, 12), '#a5673f', N2.x + s * 3.25, -.1, z); add(sc, ball(.26, 12), W, N2.x + s * 3.25, 1.5, z) } add(sc, rbox(.16, .2, 20.4, .06), '#ff7a59', N2.x + s * 3.25, 1.1, -71) } bake([br]) }
  { const q = grp(sc, N2.x, 0, -57); for (const s of [-1, 1]) { add(q, cyl(.24, .3, 5.4, 14), '#a06a43', s * 3.9, 2.7, 0); V.obs.push({ x: N2.x + s * 3.9, z: -57, r: .4 }) } add(q, rbox(8.6, .36, .4, .12), '#a06a43', 0, 5.3, 0); sign(q, '무지개마을', '#3f7df0', 5.4, 0, 4.5, .3); V.tall.push({ g: q, w: 5, d: .4 }) }
  townLazy('rain', [() => {
  // 길과 광장
  strip(7, -98, 3, 28); strip(7, -115, 3, 14); strip(-2.5, -98.6, 19, 2.6, '#f3e3bd', .025); strip(16.5, -101.4, 19, 2.6, '#f3e3bd', .025); add(sc, cyl(5.6, 5.6, .08, 50), '#f6e6c3', 7, .035, -106, { flat: 1 }); add(sc, cyl(4, 4, .09, 50), '#ffd7a8', 7, .04, -106, { flat: 1 }); { const s = new T.Mesh(starGeo(2, .05), mat('#fff3d6')); s.rotation.z = Math.PI / 2; s.rotation.y = Math.PI / 2; s.rotation.order = 'YXZ'; s.position.set(7, .09, -106); sc.add(s) }
  }, () => {
  // 학교
  { const q = makeSchool(); q.position.set(7, 0, -128); sc.add(q); V.obs.push({ x: 7, z: -127.8, w: 7.6, d: 4.6 }); V.act(q, '학교', 7, -121.8, 1.3, () => openSchool(), 11).door = 1; V.tall.push({ g: q, w: 9.5, d: 3.2 }); const b = blocks3(['가', 'A', '1']); b.scale.setScalar(.8); b.position.set(16.6, .47, -123.6); b.rotation.y = -.3; sc.add(b); V.obs.push({ x: 16.6, z: -123.6, r: 1.5 }) }
  }, () => {
  V.build({ wall: '#ffe9d2', roof: '#c9773f', name: '빵집', door: '#ff7a59', w: 7.6 }, 26, -107, '빵집', () => bakery());
  houseAt('mimi'); busStops(V, sc, [[12.6, -89.6]]); }, () => {
  // 운동장
  { const q = grp(sc, 21, 0, -92); add(q, rbox(12, .1, 9, .05), '#e9c48a', 0, .02, 0, { flat: 1 }); for (const s of [-1, 1]) { add(q, rbox(12, .04, .16, .01), W, 0, .09, s * 4.3, { flat: 1 }); add(q, rbox(.16, .04, 8.8, .01), W, s * 5.8, .09, 0, { flat: 1 }) } add(q, torus(1.5, .08), W, 0, .08, 0, { r: [Math.PI / 2, 0, 0], flat: 1 });
    for (const z of [-1.7, 1.7]) add(q, cyl(.11, .11, 2.4, 12), W, 5.4, 1.2, z); add(q, cyl(.11, .11, 3.6, 12), W, 5.4, 2.4, 0, { r: [Math.PI / 2, 0, 0] }); for (let i = -3; i < 4; i++) add(q, cyl(.03, .03, 2.3, 6), W, 6.1, 1.15, i * .5, { flat: 1 }); for (let i = 0; i < 4; i++) add(q, cyl(.03, .03, 3.3, 6), W, 6.1, .3 + i * .6, 0, { r: [Math.PI / 2, 0, 0], flat: 1 });
    const b = grp(q, 0, .5, 0); add(b, ball(.5, 20), W); for (const [x, y, z] of [[0, 0, 1], [.85, .3, .4], [-.85, .3, .4], [0, .95, .25], [0, -.3, -.95], [.6, .5, -.65], [-.6, .5, -.65]]) add(b, ball(.17, 10), '#2f3550', x * .4, y * .4, z * .4); V.act(b, '축구공', 19.2, -91.6, 1.2, () => kick(b), 2.6); b.wx = 21; b.wz = -92 }
  }, () => {
  // 오리 연못
  { const q = grp(sc, -9, 0, -88.5); add(q, cyl(4.3, 4.4, .12, 40), '#e2cf9c', 0, .02, 0, { flat: 1 }); add(q, cyl(3.7, 3.7, .1, 40), mat('#54c8ef', { roughness: .2 }), 0, .06, 0, { flat: 1 }); for (const [x, z] of [[-3.4, -2.2], [3, -2.8], [-2.6, 3.1]]) add(q, ball(.55, 10), '#b9bfce', x, .2, z, { s: [1.2, .7, 1] }); for (const [x, z] of [[-1.5, -1.9], [1.6, 1.8]]) add(q, cyl(.6, .6, .05, 20), '#5ccf76', x, .13, z, { flat: 1 }); V.obs.push({ x: -9, z: -88.5, r: 3.9 });
    const l = [1, .6, .6, .6].map(s => { const d = duckM(q); d.scale.setScalar(s); return d }); q.t = 0; q.hop = 0; V.steps.push(dt => { q.t += dt * (q.hop ? 1.1 : .4); q.hop = Math.max(0, q.hop - dt); l.forEach((d, i) => { const a = q.t - i * .42 - (i ? .15 : 0); d.position.set(Math.cos(a) * 2.2, .1 + (q.hop ? Math.abs(Math.sin(now * 9 + i)) * .5 : 0), Math.sin(a) * 2.2); d.rotation.y = -a }) });
    V.act(q, '오리 연못', -3.8, -88.5, 1.2, () => { q.hop = 2.5; for (const t of [0, .25, .5]) tone(420, 300, t, .16, 'square', .06); burst(sc, -9, 1, -88.5, ['#8fe3ff', '#ffffff'], 18, 4); talk(pick(['꽥꽥! 오리 가족이야!', '아기 오리가 졸졸 따라가네!'])) }, 3) }
  }, () => { const r = makeRainbow(); r.position.set(N2.x, -2, N2.z - 41); sc.add(r);
  for (const [x, z, s, k] of [[-20, -116, 1.2], [-14, -122, 1.3, 1], [-6, -126, 1.2], [21, -126, 1.3, 1], [28, -120, 1.2], [33, -112, 1, 1], [-21, -100, 1.1, 1], [-4, -134, 1.3, 1], [18, -135, 1.3], [-2, -114, .9], [15, -114, .9], [-17, -92, 1]]) { (k ? pine : tree)(sc, x, z, s, '#62cf7d'); V.obs.push({ x, z, r: .8 }) }
  for (const [x, z] of [[1.6, -110.6], [12.4, -110.6]]) { const q = grp(sc, x, 0, z); q.rotation.y = x < 7 ? .6 : -.6; add(q, rbox(2.6, .18, .9, .07), '#d99a5b', 0, .75); add(q, rbox(2.6, .7, .16, .07), '#d99a5b', 0, 1.3, -.42); for (const s of [-1, 1]) add(q, rbox(.16, .75, .7, .05), '#5b6180', s, .38); V.obs.push({ x, z, r: 1.1 }) }
  }, () => {
  { const cols = ['#ff86b5', '#ffffff', '#ffd93b', '#ff7a59', '#c9a4f5'], n = 90, m = new T.InstancedMesh(ball(.2, 8), new T.MeshStandardMaterial({ roughness: .8 }), n), o = new T.Object3D(), c = new T.Color(); let i = 0; while (i < n) { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * (N2.r - 7), x = N2.x + Math.cos(a) * r, z = N2.z + Math.sin(a) * r; if (Math.abs(x - 7) < 2.4 || Math.hypot(x - 7, z + 106) < 6.4 || !openAt(x, z) || (Math.abs(z + 100) < 3.4 && x > -14) || (Math.abs(x - 21) < 7 && Math.abs(z + 92) < 5.4)) continue; o.position.set(x, .16, z); o.scale.setScalar(rnd(.7, 1.2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(pick(cols))); i++ } sc.add(m) }
  for (const [x, z] of [[7, -52], [7, -71], [7, -94], [-6, -98.6], [21, -92], [12, -119]]) { const m = V.stars[0].clone(); m.position.set(x, 1.3, z); m.y0 = 1.3; m.air = false; m.off = 0; m.visible = true; sc.add(m); V.stars.push(m) }
  }, () => animHut('dubu'), () => animHut('gil')]);
  // 유치원
  const kg = V.build({ wall: '#fff0f5', roof: '#ff9a3d', name: '유치원', door: '#5ccf76', w: 8.6 }, 33, 32, '유치원', () => openKinder()); kg.userData.act.via = 1; ['#ff5a48', '#ffb01f', '#ffd93b', '#5ccf76', '#58a6ff'].forEach((c, i) => add(kg, torus(1.9 - i * .24, .13, Math.PI), c, 0, 6.6, 3.5));
}
const hopT = o => { let t = 0; const y = o.position.y, f = dt => { t += dt; o.position.y = y + Math.abs(Math.sin(Math.min(t, 1) * 6.283)) * .5; if (t >= 1) { o.position.y = y; V.steps.splice(V.steps.indexOf(f), 1) } }; setTimeout(() => V.steps.push(f)) };
function kick(b) { if (b.on) return; b.on = 1; tone(160, 70, 0, .16, 'sine', .3); kid.pose = 'stand'; chain([1.1, k => { b.position.x = k * 5.6; b.position.y = .5 + Math.sin(k * 3.14) * 1.3; b.rotation.z = -k * 12 }], [.01, () => { snd.yay(); cheer(); burst(V.sc, b.wx + 5, 2, b.wz); talk('슛! 골인!') }]); setTimeout(() => { b.position.set(0, .5, 0); b.on = 0 }, 4200) }
bakery = function () { const g = grp(kid.b, 0, 1.45, .85); add(g, ball(.3, 16), '#e2a35c', 0, 0, 0, { s: [1.4, .85, .9] }); for (const x of [-.18, 0, .18]) add(g, rbox(.05, .05, .36, .02), '#fff0c9', x, .22, .05); kid.pose = 'work'; P.h = 0; talk('갓 구운 빵이야! 냠냠!'); setTimeout(snd.bite, 400); chain([.4, k => g.scale.setScalar(k)], [1.6, k => g.scale.setScalar(1 - k * .85)], [.01, () => { kid.b.remove(g); kid.pose = 'stand'; cheer(1.5); snd.star() }]) };

/* ---------- 아이들이 노는 곳 ---------- */
const KIDSPOT = ['sun', 'sun2', 'yard', 'yard2', 'kg', 'kg2', 'school', 'field', 'pond'];
const NEARBY = strolls.filter(k => WALK[k][0] > -30 && WALK[k][0] < 30 && WALK[k][1] > -25 && WALK[k][1] < 40); // 처음부터 있는 어른들은 우리 마을 안을 걷는다. 그래야 엄마, 아빠를 금방 찾는다
const kidPick = f => {
  if (WALK[f.house] && f.node !== f.house && Math.random() < .3) return f.house; if (HOUSES[f.house] && isB(f.id) && Math.random() < .6) { const [x, z] = WALK[f.house], q = strolls.filter(k => k !== f.node && Math.hypot(WALK[k][0] - x, WALK[k][1] - z) < 34); if (q.length && Math.hypot(WALK[f.node][0] - x, WALK[f.node][1] - z) < 34) return pick(q) } // 이사 간 사람은 자기 집 둘레에서 더 오래 논다
  if (typeof f.id === 'number' && f.old) return pick(NEARBY.filter(k => k !== f.node)); // 가끔 자기 집에 들어간다
  const l = strolls.filter(k => k !== f.node && Math.hypot(WALK[k][0] - WALK[f.node][0], WALK[k][1] - WALK[f.node][1]) < 34); return Math.random() < .5 ? pick(KIDSPOT.filter(k => k !== f.node)) : pick(l);
};
const goIn = (f, n) => { if (n === f.house && ER.q?.who !== f.id) { f.away = rnd(10, 25); f.rest = 1 } }; // 집에 들어가 있다가 다시 문 앞으로 나온다
// 해찬이와 주우: 마을, 유치원, 옆동네 학교를 오가며 논다. 다음에 갈 자리를 돌려준다
function palWalk(f, dt) {
  if (!f.node || now - (f.pw || -9) > .5) { f.node = nearNode(f.px, f.pz); f.way = []; f.rest = Math.min(f.rest || 0, 2); f.legT = 0; f.off ??= [rnd(-.7, .7), rnd(-.5, .5)] } f.pw = now;
  if (!f.way.length) { if ((f.rest = (f.rest || 0) - dt) > 0) return null; const to = kidPick(f); if (WALK[to][0] > 90 !== WALK[f.node][0] > 90) { const [x, z] = WALK[to]; f.rest = 2; if (Math.hypot(P.x - f.px, P.z - f.pz) > 26 && Math.hypot(P.x - x, P.z - z) > 26) { f.px = x; f.pz = z; f.node = to; goIn(f, to) } return null } f.way = route(f.node, to); f.legT = 0; f.leg = null } // 햇살마을은 길이 이어지지 않으므로 아무도 안 볼 때 건너간다
  const n = f.way[0], [x, z] = WALK[n]; if (f.leg !== n) { if (CROSS.has(f.node + n) && busy2(n)) return null; f.leg = n; f.legT = 0 } f.legT += dt;
  if (Math.hypot(x + f.off[0] - f.px, z + f.off[1] - f.pz) < .6 || (f.legT > 16 && Math.hypot(P.x - f.px, P.z - f.pz) > 22)) { if (f.legT > 16) { f.px = x; f.pz = z } f.node = n; f.leg = null; f.legT = 0; f.way.shift(); if (!f.way.length) { const s = KIDSPOT.includes(n); f.rest = s ? rnd(6, 13) : rnd(1.5, 5); if (s) { f.k.pose = 'cheer'; f.pt = 3 } goIn(f, n) } }
  return [x + f.off[0], z + f.off[1]];
}
share({ N2, farOff, nextGround, blocks3, duckM, hopT });
})();
