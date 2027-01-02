// 마을을 잇는 다리: 조이스틱만으로 모든 마을에 걸어간다. 아준이네 마을에서 햇살마을과 놀이공원으로, 무지개마을에서 과자 도시로 놓여 있다(아준이네 마을과 무지개마을 사이의 다리는 next.js)
/* - 다리 입구마다 그 마을을 나타내는 커다란 모형(해바라기 해, 회전목마와 관람차, 케이크, 집, 무지개)과 화살표가 있어서, 글을 몰라도 어디로 가는지 안다
   - 다리 위에서는 조금 빨리 걷는다. 길어도 지루하지 않게
   - 다리는 토막으로 되어 있어서 배가 오면 그 토막만 위로 올라간다. 배는 어디로든 지나간다
   - 건너는 동안 다음 마을을 조금씩 짓는다(towns.js의 townStep)
   새 다리는 BRS에 한 줄. a는 home 쪽, b는 k 마을 쪽 끝이고, 둘 다 땅 안쪽(자동차도 설 수 있게 가장자리에서 9쯤 안)이어야 한다. 사이에 배가 다니지 않는 길인지가 아니라, 혼자 떠다니는 돛단배의 길(village.js의 way)이 지나지 않는지만 보면 된다 */
(() => {
share({ bridgeInit, bridgeStep, brAt, brOn, brWalk, brKeep, brLegs, brPace });
const BRS = [
  { k: 'sun', home: 'main', a: [58, 1], b: [106, 6.5], c: ['#e8b062', '#d99a5b'], rail: '#ffc52e', spit: 9 },
  { k: 'park', home: 'main', a: [-55, 1.6], b: [-95, .2], c: ['#ffb3cf', '#ffe08a', '#a8e6cf', '#a9d6ff'], rail: '#ff6f9f' },
  { k: 'candy', home: 'rain', a: [-54, -143], b: [-89, -155.6], c: ['#e3aa62', '#d4954c'], rail: '#ff9cc6' }
];
const BW = 2.6, discs = { main: () => ({ x: 0, z: 0, r: 67 }), rain: () => N2, sun: () => N3, park: () => PKC, candy: () => CDC };
for (const b of BRS) { const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1]; b.L = Math.hypot(dx, dz); b.ux = dx / b.L; b.uz = dz / b.L }
const inDisc = (k, x, z, m = 0) => { const c = discs[k](); return Math.hypot(x - c.x, z - c.z) < c.r - m };
// 다리 길 위의 자리 { b: 다리, t: 집 쪽 끝에서 온 거리, s: 가운데에서 옆으로 벗어난 만큼 }. 땅 위로 이어진 부분도 든다
function brAt(x, z, m = .6) {
  for (const b of BRS) { const dx = x - b.a[0], dz = z - b.a[1], t = dx * b.ux + dz * b.uz, s = dz * b.ux - dx * b.uz; if (t > 0 && t < b.L && Math.abs(s) < BW + m) return { b, t, s } } return null;
}
// 바다 위의 다리에 있는지(땅 위면 null)
function brOn(x = P.x, z = P.z, m) { const q = brAt(x, z, m); return q && !inDisc(q.b.home, x, z) && !inDisc(q.b.k, x, z) ? q : null }
const put = (o, q, s, x = 'x', z = 'z') => { o[x] = q.b.a[0] + q.b.ux * q.t - q.b.uz * s; o[z] = q.b.a[1] + q.b.uz * q.t + q.b.ux * s };
// 걸을 때(main.js의 collide): 다리 옆으로 떨어지지 않게 잡아 준다. 입구는 조금 비껴가도 들어간다
function brWalk() {
  if (boatRide() || P.y > 1) return false; const q = brAt(P.x, P.z, 1.4); if (!q) return false; const o = P.ride, { b } = q;
  if (inDisc(b.home, P.x, P.z, o ? (b.home === 'main' ? 7 : 3.5) : b.home === 'main' ? 0 : 1) || inDisc(b.k, P.x, P.z, .9)) return false; const w = o ? 1.6 : BW; if (Math.abs(q.s) > w) put(P, q, clamp(q.s, -w, w)); return true;
}
// 따라오는 가족, 친구, 강아지가 물 위로 걷지 않게
function brKeep(f, x = 'x', z = 'z') { const q = brOn(f[x], f[z], 5); if (q && Math.abs(q.s) > 2.3) put(f, q, clamp(q.s, -2.3, 2.3), x, z) }
function brPace() { const q = !P.ride && brAt(P.x, P.z); return q ? lerp(1, 1.4, clamp(Math.min(q.t, q.b.L - q.t) / 8, 0, 1)) : 1 }

/* ---------- 길 찾기에 쓰는 마을과 마을 사이 ----------
   무지개마을은 아준이네 마을과 한 땅('land')이다. 길을 [땅, 시작, 끝] 또는 [null, 끝](다리 건너기)으로 나누어 돌려준다 */
const landOf = (x, z) => ['sun', 'park', 'candy'].find(k => inDisc(k, x, z, -1)) || 'land', way = k => BRS.find(b => b.k === k);
function brLegs(x0, z0, x1, z1) {
  const l = [], to = [x1, z1], q1 = brOn(x1, z1); let at = [x0, z0], k = landOf(x0, z0); const q0 = brOn(x0, z0), goal = q1 ? null : landOf(x1, z1);
  const walk = p => { l.push([k, at, p]); at = p }, cross = (p, n) => { l.push([null, at, p]); at = p; k = n };
  if (q0) { if (q1?.b === q0.b) return [[null, at, to]]; goal === q0.b.k ? cross(q0.b.b, q0.b.k) : cross(q0.b.a, 'land') }
  const end = q1 ? q1.b.k : goal; // 다리 위로 갈 때는 그 다리에 닿는 땅이면 된다
  if (q1 && k === q1.b.k) { walk(q1.b.b); l.push([null, at, to]); return l }
  if (k !== end && k !== 'land') { const b = way(k); walk(b.b); cross(b.a, 'land') }
  if (q1) { walk(q1.b.a); l.push([null, at, to]); return l }
  if (k !== end) { const b = way(end); walk(b.a); cross(b.b, end) } walk(to); return l;
}

/* ---------- 입구의 모형 ---------- */
const cane = (g, x, z, h, c) => { add(g, cyl(.09, .09, h, 10), W, x, h / 2, z); add(g, cyl(.6, .6, .22, 24), c, x, h + .5, z, { r: [Math.PI / 2, 0, 0] }); add(g, torus(.36, .08), W, x, h + .5, z + .12) };
const MINI3 = {
  main: () => makeHouse({ name: '', w: 8, wall: '#fff1c9', roof: '#e8482c', door: '#3f7df0' }),
  rain: () => makeRainbow(),
  sun: () => { const g = grp(); add(g, cyl(.16, .2, 2.6, 12), '#4dbb6c', 0, 1.3); for (const s of [-1, 1]) add(g, ball(.55, 14), '#4dbb6c', s * .6, .9, 0, { s: [1.2, .3, .6], r: [0, 0, s * .5] }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; add(g, ball(.42, 12), i % 2 ? '#ffd93b' : '#ffc02e', Math.cos(a) * 1.15, 3.5 + Math.sin(a) * 1.15, 0, { s: [1.25, .62, .4], r: [0, 0, a] }) } add(g, ball(.95, 24), '#a5673f', 0, 3.5, .05, { s: [1, 1, .45] }); for (const s of [-1, 1]) add(g, ball(.11, 10), K, s * .32, 3.65, .46); add(g, torus(.34, .06, Math.PI), K, 0, 3.4, .44, { r: [0, 0, Math.PI] }); return g },
  park: () => TOWNS.park.mk(),
  candy: () => { const g = grp(); [[1.7, 1.1, '#ffd0e2'], [1.25, 1, '#fff4e0'], [.8, .9, '#ff9cc6']].reduce((y, [r, h, c]) => { add(g, cyl(r, r, h, 32), c, 0, y + h / 2, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832; add(g, ball(.24, 10), W, Math.cos(a) * r, y + h - .08, Math.sin(a) * r, { s: [1, 1.3, 1] }) } return y + h }, 0); add(g, ball(.36, 14), '#e8392c', 0, 3.25, 0); cane(g, -2.5, .2, 2.5, '#8b7bff'); cane(g, 2.5, .2, 2.1, '#35c9c0'); return g }
};
const bx = new T.Box3(), sz = new T.Vector3(), mid = new T.Vector3();
function totem(k, x, z, dir) { // dir: 화살표가 가리키는 쪽(오른쪽 1, 왼쪽 -1)
  const g = grp(V.sc, x, 0, z), b = grp(g), c = { main: '#e8604c', rain: '#3f7df0', sun: '#ff9a2e', park: '#ff5a80', candy: '#e86fa4' }[k]; const o = MINI3[k](), h = grp(); bx.setFromObject(o); bx.getSize(sz); h.add(o); b.add(h); const s = Math.min(3.5 / sz.y, 4.6 / sz.x); bx.getCenter(mid); h.scale.setScalar(s); h.position.set(-mid.x * s, 1.55 - bx.min.y * s, -mid.z * s);
  add(b, rbox(4.8, 1.3, 1.7, .25), '#fff6df', 0, .75, 0); add(b, rbox(5.1, .26, 2, .1), c, 0, 1.45, 0); add(b, rbox(5.1, .3, 2, .1), c, 0, .12, 0);
  const a = grp(b, dir * 3.9, 1, .5); add(a, rbox(1.5, .62, .36, .12), c, -dir * .2, 0, 0); add(a, cyl(.95, .95, .36, 3), c, dir * .85, 0, 0, { r: [Math.PI / 2, dir * Math.PI / 2, 0] }); bake([b]);
  sign(g, TOWNS[k].name, c, 3.5, 0, .78, .9); V.obs.push({ x, z, w: 2.5, d: .9 }); return g;
}

/* ---------- 다리 만들기 ---------- */
function bridgeInit() {
  for (const b of BRS) {
    const H = discs[b.home](), I = discs[b.k](), cross = (c, r, far) => { let t = far ? b.L : 0; while (t > 0 && t < b.L + .1 || !far) { const x = b.a[0] + b.ux * t, z = b.a[1] + b.uz * t; if (Math.hypot(x - c.x, z - c.z) > r || t > b.L) break; t += far ? -.25 : .25 } return t };
    const sp = b.spit || 0, t0 = cross(H, H.r - 5, 0) + sp, t1 = cross(I, I.r - 4, 1) - sp, n = Math.round((t1 - t0) / 6), sl = (t1 - t0) / n, ry = Math.atan2(-b.uz, b.ux), pos = t => [b.a[0] + b.ux * t, b.a[1] + b.uz * t];
    const g = b.g = grp(V.sc); b.segs = []; b.t0 = t0; b.t1 = t1;
    // 한 토막: 널빤지, 난간, 북쪽 난간의 장식. 모양은 하나를 만들어 같이 쓴다
    const q = grp(), m = Math.round(sl), w = sl / m; for (let i = 0; i < m; i++) add(q, rbox(w - .06, .2, BW * 2 + 1.2, .05), b.c[i % b.c.length], (i + .5) * w - sl / 2, -.06, 0, { flat: 1 });
    for (const s of [-1, 1]) { add(q, cyl(.17, .2, 2.8, 12), W, -sl / 2 + .3, 0, s * (BW + .65)); add(q, ball(.27, 12), b.rail, -sl / 2 + .3, 1.5, s * (BW + .65)); add(q, rbox(sl, .2, .16, .06), b.rail, 0, 1.05, s * (BW + .65)) }
    if (b.k === 'sun') { const f = grp(q, sl / 4, 0, -BW - .7); f.scale.setScalar(.5); f.add(MINI3.sun()) } else if (b.k === 'candy') cane(q, sl / 4, -BW - .7, 2.2, '#ff7fb0'); else ['#ff5a80', '#ffd93b', '#58a6ff'].forEach((c, i) => { add(q, cyl(.02, .02, 2, 5), W, sl / 4 + (i - 1) * .28, 2, -BW - .7, { r: [0, 0, (1 - i) * .28] }); add(q, ball(.42, 16), c, sl / 4 + (i - 1) * .62, 3.15 + (i === 1 ? .4 : 0), -BW - .7, { s: [1, 1.18, 1] }) });
    bake([q], stillMat);
    for (let i = 0; i < n; i++) { const t = t0 + (i + .5) * sl, [x, z] = pos(t), o = i ? q.clone() : q; o.position.set(x, 0, z); o.rotation.set(0, Math.atan(-b.uz / b.ux), 0); g.add(o); b.segs.push({ o, t, x, z, up: 0 }) }
    if (sp) for (const t of [t0 - sp / 2, t1 + sp / 2]) { const [x, z] = pos(t), k = add(g, cyl(1, 1.12, 1.6, 40), '#ffe2a3', x, -.95, z, { s: [sp / 2 + 5, 1, 6.8] }); k.rotation.y = ry; k.castShadow = false } // 바닷가가 길게 나와서 다리가 짧다
    // 다리로 들어가는 길과 바닥의 화살표
    const p = grp(V.sc), pad = (ta, tb, dir) => { const t = (ta + tb) / 2, [x, z] = pos(t), k = grp(p, x, 0, z); k.rotation.y = ry; add(k, new T.PlaneGeometry(Math.abs(tb - ta) + .6, 4.4).rotateX(-Math.PI / 2), pave('#f3e3bd'), 0, .03, 0, { flat: 1 }); for (let i = -1; i < 2; i++) { const s = new T.Shape(); s.moveTo(-.5, -.9); s.lineTo(.1, -.9); s.lineTo(.8, 0); s.lineTo(.1, .9); s.lineTo(-.5, .9); s.lineTo(.2, 0); add(k, new T.ShapeGeometry(s).rotateX(-Math.PI / 2), b.rail, i * 1.5, .06, 0, { flat: 1, r: [0, dir > 0 ? 0 : Math.PI, 0] }) } };
    pad(0, t0, 1); pad(t1, b.L, -1); bake([p], stillMat);
    const side = Math.sign(b.ux), [ax, az] = pos(t0 - (sp && 2.5)), [cx, cz] = pos(t1 + (sp && 2.5)); totem(b.k, ax, az - 4.9, side); totem(b.home, cx, cz - 4.9, -side);
    const k = Math.max(1, Math.round(b.L / 36)); townStars(Array.from({ length: k }, (_, i) => pos(t0 + (t1 - t0) * (i + .5) / k)));
  }
  const g = grp(V.sc, N2.x, 5.35, -57), r = makeRainbow(); r.scale.setScalar(.085); g.add(r); bake([g]); // 무지개마을 가는 문 위에는 무지개
  // 마을 안의 길과 이어 준다
  TWN.sun.todo.push(() => makePaths([[109, 6.5, 8, 3]])); TWN.park.todo.push(() => makePaths([[-102, .6, 15, 3]], pave(TONE.path))); TWN.candy.todo.push(() => makePaths([[-97, -156.4, 18, 3]])); TWN.rain.todo.push(() => makePaths([[-41, -143.2, 26, 2.8]]));
}
KEEP.push([109, 6.5, 5, 3], [-41, -143.2, 14, 2.4]);

/* ---------- 매 장면: 배가 오면 그 토막이 올라간다 ---------- */
function bridgeStep(dt) {
  if (mode !== 'town' || !V.sc) return; const own = boatRide(), me = !own && brOn(), l = [];
  for (const b of BRS) { const t = clamp((P.x - b.a[0]) * b.ux + (P.z - b.a[1]) * b.uz, 0, b.L); b.g.visible = Math.hypot(P.x - b.a[0] - b.ux * t, P.z - b.a[1] - b.uz * t) < (P.y > 3 ? 150 : 75) }
  if (own) l.push(P); for (const id in N.R) { const r = N.R[id]; if (r.d.m % 20 === 0 && r.d.r === 12) l.push({ x: r.px, z: r.pz }) }
  for (const b of BRS) for (const s of b.segs) { // 내가 건너는 다리는 그대로 둔다. 올라가면 아이가 물 위를 걷게 된다
    const on = (!me || me.b !== b) && l.some(p => Math.hypot(p.x - s.x, p.z - s.z) < 15); if (on && !s.on && own) snd.water(); s.on = on; if (!on && !s.up) continue; s.up = clamp(s.up + (on ? dt * 1.6 : -dt * .8), 0, 1); s.o.position.y = s.up * s.up * (3 - 2 * s.up) * 6;
  }
}
share({ BRS });
})();
