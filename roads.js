// 무지개마을과 햇살마을의 큰길: 마을을 한 바퀴 도는 찻길과 인도, 횡단보도, 가로등, 나무, 길을 도는 자동차
let CARS = []; // 지금 길을 도는 자동차들 [{ x, z, t: 마을 }]. 다른 파일도 읽는다
(() => {
/* 찻길은 모서리가 둥근 네모다. x, z는 가운데, w, d는 가운데에서 길 한가운데까지, r은 모서리.
   찻길은 길 한가운데에서 양쪽으로 3.1, 인도는 5까지다. 새 건물은 인도 바깥쪽이나 안쪽에 문이 길을 보게 놓는다 */
const ROADS = { rain: { x: 7, z: -132, w: 30, d: 24, r: 10 }, sun: { x: 154, z: 10, w: 36, d: 22, r: 10 } };
const roBox = (w, h, r, S = T.Shape) => { const s = new S(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s };
// 길 한가운데에서 얼마나 떨어져 있는지. 안쪽이면 음수
function roadGap(k, x, z) { const q = ROADS[k], a = Math.abs(x - q.x) - q.w + q.r, b = Math.abs(z - q.z) - q.d + q.r; return (a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b)) - q.r }
const onRoad = (k, x, z, m = 5.4) => Math.abs(roadGap(k, x, z)) < m;
// 차가 다니는 줄. off가 양수면 바깥 줄(시계 반대 방향), 음수면 안쪽 줄(시계 방향). 둘 다 오른쪽으로 달린다
function roadLane(k, off) {
  const q = ROADS[k], l = roBox(q.w + off, q.d + off, q.r + off, T.Path).getSpacedPoints(120).slice(0, 120).map(p => new T.Vector3(q.x + p.x, 0, q.z - p.y)); if (off < 0) l.reverse(); const c = new T.CatmullRomCurve3(l, true); c.arcLengthDivisions = 400; c.updateArcLengths(); return c;
}
const laneAt = (c, x, z) => { const v = new T.Vector3(); let b = 0, d = 1e9; for (let i = 0; i < 400; i++) { c.getPointAt(i / 400, v); const e = Math.hypot(v.x - x, v.z - z); if (e < d) { d = e; b = i / 400 } } return b };
// 찻길 만들기. zebra: 횡단보도 [x, z, 가로로 뻗은 길이면 1]
function makeRoads(k, zebra) {
  const q = ROADS[k], g = grp(V.sc), ring = (a, b, y, c) => { const s = roBox(q.w + a, q.d + a, q.r + a); s.holes.push(roBox(q.w - b, q.d - b, q.r - b, T.Path)); add(g, new T.ShapeGeometry(s, 12), c, q.x, y, q.z, { r: [-Math.PI / 2, 0, 0], flat: 1 }) };
  ring(5, 5, .025, pave('#f0e2c6')); ring(3.45, 3.45, .04, '#ffffff'); ring(3.1, 3.1, .055, TONE.road);
  const p = roBox(q.w, q.d, q.r, T.Path).getSpacedPoints(90); for (let i = 0; i < 90; i++) { const a = p[i], b = p[i + 1], x = q.x + (a.x + b.x) / 2, z = q.z - (a.y + b.y) / 2; if (zebra.some(([u, v]) => Math.hypot(u - x, v - z) < 4.2)) continue; const m = add(g, new T.PlaneGeometry(.26, 1.35).rotateX(-Math.PI / 2), '#fff4c4', x, .07, z, { flat: 1 }); m.rotation.y = Math.atan2(b.x - a.x, -(b.y - a.y)) }
  for (const [x, z, v] of zebra) for (let i = -2; i < 3; i++) add(g, new T.PlaneGeometry(v ? 5.6 : .68, v ? .68 : 5.6).rotateX(-Math.PI / 2), '#ffffff', x + (v ? 0 : i * 1.2), .072, z + (v ? i * 1.2 : 0), { flat: 1 });
  bake([g], stillMat); return g;
}
// 걷는 길: [x, z, 너비, 길이] 여러 개를 한 덩어리로
function makePaths(l, c = pave('#f3e3bd')) { const g = grp(V.sc); l.forEach(([x, z, w, d], i) => add(g, new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), c, x, .018 + i % 5 * .0015, z, { flat: 1 })); bake([g], stillMat) }
// 가로등: 불빛은 밤에도 밝다
function makeLamps(l, c = TONE.iron) { const g = grp(V.sc), m = mat('#fff3c4', { emissive: '#ffe28a', emissiveIntensity: .6 }); for (const [x, z] of l) { add(g, cyl(.11, .18, 3.9, 8), c, x, 1.95, z); add(g, ball(.42, 10), m, x, 4.15, z, { flat: 1 }); add(g, cyl(.1, .52, .3, 10), c, x, 4.55, z); V.obs.push({ x, z, r: .5 }) } bake([g], stillMat) }
// 나무 여러 그루를 한 덩어리로. [x, z, 크기, 1이면 뾰족한 나무, 2면 꽃나무]. 마을마다 다른 나무가 서고, 모두 흔들 수 있다(woods.js)
function makeTrees(l) {
  const g = grp(V.sc), co = ['#62cf7d', '#4dbb6c', '#7bd37f'], pk = ['#ffb3d1', '#ff9cc6', '#ffd0e2'];
  l.forEach(([x, z, s = 1, t = 0], i) => { const q = grp(g, x, 0, z); q.scale.setScalar(s); q.rotation.y = i * 1.3; V.obs.push({ x, z, r: .8 }); const w = woodAdd(x, z, s, t, i); add(q, w ? woodGeo(w) : t === 1 ? pineGeo('') : treeGeo((t === 2 ? pk : co)[i % 3], ''), leafMat) }); bake([g], leafMat);
}
function makeBenches(l) { const g = grp(V.sc); for (const [x, z, h] of l) { const k = grp(g, x, 0, z); k.rotation.y = h; add(k, rbox(2.6, .18, .9, .07), '#d99a5b', 0, .75); add(k, rbox(2.6, .7, .16, .07), '#d99a5b', 0, 1.3, -.42); for (const s of [-1, 1]) add(k, rbox(.16, .75, .7, .05), TONE.iron, s, .38); V.obs.push({ x, z, r: 1.1 }) } bake([g], stillMat) }
const KEEP = []; // 꽃이 피지 않게 비워 두는 자리. 새로 놓는 곳에서 더한다(spread.js)
// 꽃 뿌리기: no(x, z)가 참인 자리에는 심지 않는다
function makeFlowers(c, n, cols, no) {
  const m = new T.InstancedMesh(bloom(), new T.MeshStandardMaterial({ roughness: .8, vertexColors: true }), n), o = new T.Object3D(), q = new T.Color(); let i = 0, t = 0;
  while (i < n && t++ < n * 40) { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * (c.r - 7), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (no(x, z) || !openAt(x, z) || KEEP.some(k => Math.abs(x - k[0]) < k[2] && Math.abs(z - k[1]) < k[3])) continue; o.position.set(x, .16, z); o.scale.setScalar(rnd(.7, 1.2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q.set(pick(cols))); i++ } m.count = i; m.receiveShadow = true; V.sc.add(m);
}
function townStars(l) { for (const [x, z] of l) { const m = V.stars[0].clone(); m.position.set(x, 1.3, z); m.y0 = 1.3; m.air = false; m.off = 0; m.visible = true; V.sc.add(m); V.stars.push(m) } }

/* ---------- 길을 도는 자동차. 앞에 누가 있거나 건널목 불이 켜지면 선다 ---------- */
const ahead = (c, u, L, m) => { const v = new T.Vector3(); c.getPointAt((u + m / L) % 1, v); return v };
// 앞길이 막혔는지: 나, 친구, 길을 건너는 마을 사람, 다른 차
const roBusy = (a, b, me) => (P.y < 3 && [a, b].some(v => Math.hypot(P.x - v.x, P.z - v.z) < 4.2)) || folkOnRoad(b.x, b.z) || Object.values(N.R).some(q => q.d.m % 20 === 0 && Math.hypot(q.d.x - b.x, q.d.z - b.z) < 5) || CARS.some(q => q !== me && Math.hypot(q.x - b.x, q.z - b.z) < 4);
function roadCar(k, off, o, u, v) {
  const c = roadLane(k, off), L = c.getLength(), a = new T.Vector3(), me = { x: 0, z: 0, t: k }, ob = { x: 0, z: 0, r: 1.4 }; let sp = 0, horn = 0; CARS.push(me); V.obs.push(ob); bakeRide(o); V.sc.add(o.g); o.g.scale.setScalar(.85);
  V.steps.push(dt => { dt = Math.min(dt, .1); c.getPointAt(u, a); const b = ahead(c, u, L, 1.5), f = ahead(c, u, L, 5), stop = roBusy(f, b, me) || stopSoon(k, a, f); sp = lerp(sp, stop ? 0 : v, Math.min(1, dt * 4)); if (sp < .05) sp = 0; u = (u + sp * dt / L) % 1; if (stop && (horn -= dt) < 0 && Math.hypot(P.x - a.x, P.z - a.z) < 7 && !stopSoon(k, a, f)) { horn = 14; snd.horn() } o.g.position.set(a.x, 0, a.z); o.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); o.step(dt, sp); me.x = ob.x = a.x; me.z = ob.z = a.z });
}
/* ---------- 누르는 건널목: 단추를 누르면 초록불이 켜지고 차가 멈춘다 ---------- */
const ZEB = []; // 신호등이 있는 건널목. t는 초록불이 남은 시간
const zebra = (k, x, z) => { const q = { k, x, z, t: 0 }; ZEB.push(q); return q }, stopSoon = (k, a, f) => ZEB.some(z => z.k === k && z.t > 0 && Math.hypot(f.x - z.x, f.z - z.z) < 5.4 && Math.hypot(a.x - z.x, a.z - z.z) > 3.6);
function makeSignal(k, x, z, cx, cz) { // x, z: 신호등 자리, cx, cz: 건널목 가운데
  const g = grp(V.sc, x, 0, z), b = grp(g), Q = zebra(k, cx, cz); add(b, cyl(.1, .14, 4, 10), TONE.iron, 0, 2); add(b, rbox(.95, 1.9, .5, .16), '#2f3550', 0, 4.1); add(b, rbox(.6, .8, .34, .1), '#ffd93b', 0, 1.35, .14); add(b, cyl(.19, .19, .12, 16), '#ff5a48', 0, 1.35, .34, { r: [1.57, 0, 0] }); bake([b], stillMat);
  const mk = (c, y) => { const m = add(g, ball(.34, 14), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .1, roughness: .5 }), 0, y, .2, { s: [1, 1, .55], flat: 1 }); return m }, red = mk('#ff3b30', 4.52), gr = mk('#39d86a', 3.68); V.obs.push({ x, z, r: .4 }); let tick = 0;
  const a = V.act(g, '건널목', x, z + (z > cz ? .9 : -.9), 1.2, () => { if (Q.t > 2) return talk('초록불이야! 손을 들고 건너자!'); snd.star(); Q.t = 11; kid.pose = 'cheer'; talk('초록불이 켜졌다! 손을 들고 건너자!') }, 5); a.v = '단추 누르기';
  V.steps.push(dt => { const on = Q.t > 0; if (on) { Q.t = Math.max(0, Q.t - dt); if ((tick -= dt) < 0) { tick = .5; if (Math.hypot(P.x - x, P.z - z) < 16) tone(1180, 1180, 0, .09, 'sine', .05) } } const bl = on && Q.t < 3 && Math.sin(now * 14) < 0; gr.material.emissiveIntensity = on && !bl ? 1.1 : .05; red.material.emissiveIntensity = on ? .05 : 1 }); return a;
}
share({ KEEP, ROADS, roadGap, onRoad, roadLane, laneAt, makeRoads, makePaths, makeLamps, makeTrees, makeBenches, makeFlowers, townStars, roadCar, makeSignal, zebra, roBusy });
})();
