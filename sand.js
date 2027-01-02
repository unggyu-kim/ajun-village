// 모래성: 모래밭에서 진짜로 모래를 퍼서 쌓는다. 모래는 바둑판처럼 나눈 칸의 높이(h)로 되어 있고, 가파르면 흘러내린다
let openSand; // 다른 파일도 읽고 바꾸는 값
(() => {
const SANDP = [204.5, 25.7]; // 햇살마을 바닷가. 모래성 앞에 서는 자리
share({ SANDP, sandTown });
/* 칸마다 h 높이, f 얼마나 단단히 다졌는지(0 마른 모래 ~ 1 틀로 찍은 모래), w 고인 물, c 젖은 정도.
   마른 모래는 산처럼 비스듬히만 쌓이고, 틀로 찍거나 손으로 다진 모래는 벽처럼 선다. 물은 낮은 데로 흐르고, 많이 부으면 모래가 물러진다 */
const DX = .08, NX = 126, NZ = 80, N = NX * NZ, SX = (NX - 1) * DX / 2, SZ = (NZ - 1) * DX / 2, BASE = .7, TOP = 4.6;
const idx = (i, j) => j * NX + i, cx = x => clamp(Math.round((x + SX) / DX), 0, NX - 1), cz = z => clamp(Math.round((z + SZ) / DX), 0, NZ - 1), SCOL = ['#f3d796', '#e6c27c', '#d9b069'];
const bed0 = () => { const s = { h: new Float32Array(N), f: new Float32Array(N), w: new Float32Array(N), c: new Float32Array(N), deco: [] }; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = i * DX - SX, z = j * DX - SZ, d = Math.hypot(x + 3.5, z + 1.1); s.h[idx(i, j)] = BASE + .035 * Math.sin(x * 2.1 + z) + .03 * Math.sin(z * 3.3 - x) + 1.15 * Math.exp(-d * d / 1.1) } return s };
// 저장: 높이 한 글자, 다진 정도와 젖은 정도 한 글자. 이 기기에만 둔다(lib.js의 PICS)
const pack = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s) }, unpack = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const keep = s => { const h = new Uint8Array(N), q = new Uint8Array(N); for (let i = 0; i < N; i++) { h[i] = clamp(Math.round(s.h[i] / TOP * 255), 0, 255); q[i] = Math.round(s.f[i] * 15) * 16 + Math.round(Math.min(1, s.c[i]) * 15) } save('sand', { v: 1, h: pack(h), q: pack(q), d: s.deco.map(o => [o.k, +o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2), +o.r.toFixed(2), +o.wall]), o: s.ops }) };
const read = () => { try { const q = load('sand', null), h = q && unpack(q.h), e = q && unpack(q.q); if (!q || h.length !== N || e.length !== N) return null; const s = bed0(); for (let i = 0; i < N; i++) { s.h[i] = h[i] / 255 * TOP; s.f[i] = (e[i] >> 4) / 15; s.c[i] = (e[i] & 15) / 15 } s.deco = q.d.filter(d => DECO[d[0]]).map(([k, x, y, z, r, wall]) => ({ k, x, y, z, r, wall: !!wall })); s.ops = q.o; return s } catch { return null } };

/* ---------- 모래 다루기 ---------- */
// 둥근 자리 안의 칸을 돈다: fn(칸, 가운데에서 떨어진 거리)
const each = (x, z, r, fn) => { const a = cx(x - r), b = cx(x + r), c = cz(z - r), d = cz(z + r); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const e = Math.hypot(i * DX - SX - x, j * DX - SZ - z); if (e <= r) fn(idx(i, j), e, i * DX - SX - x, j * DX - SZ - z) } };
const dig = (s, x, z) => { let v = 0; each(x, z, .66, (k, e) => { const d = Math.min(s.h[k] - .1, .5 * (1 - (e / .66) ** 2)); if (d > 0) { s.h[k] -= d; s.f[k] *= .35; v += d } }); return v };
const heap = (s, x, z, v, r = .42) => { let t = 0; each(x, z, r * 2, (k, e) => t += Math.exp(-e * e / r / r)); each(x, z, r * 2, (k, e) => { const a = v * Math.exp(-e * e / r / r) / (t || 1); if (s.h[k] + a > TOP - .2) return; s.h[k] += a; s.f[k] *= 1 - Math.min(1, a * 5); s.c[k] *= 1 - Math.min(1, a * 3) }) };
const pat = (s, x, z, dt) => { const r = .62; let t = 0, n = 0; each(x, z, r, k => { t += s.h[k]; n++ }); const m = t / n, q = Math.min(1, dt * 7); each(x, z, r, (k, e) => { const a = q * (1 - (e / r) ** 2); s.h[k] = lerp(s.h[k], m, a * .55); s.f[k] = Math.min(.55, s.f[k] + a * .5) }) };
// 틀: 모양(가운데에서 dx, dz) -> 0이면 바깥, 아니면 [높이, 가장자리에서 1로 차오르는 정도]
const edge = (d, r) => clamp((r - d) / .09, 0, 1);
const MOLD = {
  round: { r: .8, h: (x, z) => { const d = Math.hypot(x, z), a = Math.atan2(z, x); return [1.3 + (d > .48 ? Math.cos(a * 6) > 0 ? .2 : 0 : -.02), edge(d, .76)] } },
  wall: { r: 1.25, h: (x, z, t) => { if (t) [x, z] = [z, x]; return [.85 + (Math.cos(x * 7.9) > 0 ? .2 : 0), Math.min(edge(Math.abs(x), 1.18), edge(Math.abs(z), .34))] } },
  cone: { r: .74, h: (x, z) => { const d = Math.hypot(x, z); return [Math.max(0, 1.15 * (1 - d / .72)), edge(d, .72)] } }
};
const baseOf = (s, k, x, z) => { let t = 0, n = 0, m = 0; each(x, z, MOLD[k].r * .7, i => { t += s.h[i]; n++; m = Math.max(m, s.h[i]) }); return Math.min(t / n * .4 + m * .6, 3.2) };
const stamp = (s, k, x, z, turn) => { const b = baseOf(s, k, x, z); each(x, z, MOLD[k].r, (i, e, dx, dz) => { const [h, a] = MOLD[k].h(dx, dz, turn); if (a <= 0) return; s.h[i] = Math.min(TOP - .1, Math.max(s.h[i], lerp(s.h[i], b + h, a))); s.f[i] = 1; s.c[i] = Math.max(s.c[i], .55) }); return b };
// 흘러내리기와 물 흐르기. 움직인 것이 있으면 true
// 매 장면 만 칸을 돌기 때문에 배열을 새로 만들지 않고 숫자로만 쓴다
const fall1 = (h, f, k, q, l) => { let hi = k, lo = q, d = h[k] - h[q]; if (d < 0) { hi = q; lo = k; d = -d } if (d < l * .7) return 0; const e = f[hi], o = d - l * (.7 + (e > .8 ? 40 : e * 3)); if (o < .004) return 0; const m = o * .24; h[hi] -= m; h[lo] += m; f[lo] *= 1 - Math.min(.5, m * 3); return 1 };
function settle(s, dt) {
  const { h, f, w, c } = s, D = DX * 1.414; let any = 0, wet = 0;
  for (let n = 0; n < 2; n++) for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) { const r = i < NX - 1, b = j < NZ - 1; if (r) any |= fall1(h, f, k, k + 1, DX); if (b) { any |= fall1(h, f, k, k + NX, DX); if (r) any |= fall1(h, f, k, k + NX + 1, D); if (i) any |= fall1(h, f, k, k + NX - 1, D) } }
  const run = (k, q) => { const d = h[k] + w[k] - h[q] - w[q]; if (d > 0) { const m = Math.min(w[k], d) * .24; w[k] -= m; w[q] += m } };
  for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) { if (w[k] < .001) { w[k] = 0; continue } wet = 1; c[k] = 1; if (w[k] > .025) f[k] = Math.max(.12, f[k] - dt * .35); if (i < NX - 1) run(k, k + 1); if (i) run(k, k - 1); if (j < NZ - 1) run(k, k + NX); if (j) run(k, k - NX); w[k] = Math.max(0, w[k] - dt * .006) }
  return !!(any || wet);
}

/* ---------- 모래 모양(3D) ---------- */
const grain = () => { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { c.fillStyle = pick(['#e9dcc0', '#ffffff', '#cdb78d', '#fff6e0', '#b79a68']); c.globalAlpha = rnd(.25, .8); c.fillRect(rnd(0, w), rnd(0, h), rnd(.8, 2.2), rnd(.8, 2.2)) } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t };
let grains = null;
function sandMesh(nx, nz) { const g = new T.PlaneGeometry(SX * 2, SZ * 2, nx - 1, nz - 1); g.rotateX(-Math.PI / 2); g.setAttribute('color', new T.BufferAttribute(new Float32Array(nx * nz * 3), 3)); grains ??= grain(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: grains, bumpMap: grains, bumpScale: 1.2, vertexColors: true, roughness: .95 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m }
const DRY = new T.Color('#f7d897'), WET = new T.Color('#b98549');
function shape(m, s, st = 1) { // 높이를 그림으로. st: 몇 칸씩 건너뛸지(마을의 작은 모래밭)
  const g = m.geometry, p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array, uv = g.attributes.uv.array, h = s.h; let o = 0, e2 = 0;
  for (let j = 0; j < NZ; j += st) for (let i = 0; i < NX; i += st, o += 3) { const k = idx(i, j), l = h[i ? k - 1 : k], r = h[i < NX - 1 ? k + 1 : k], u = h[j ? k - NX : k], d = h[j < NZ - 1 ? k + NX : k], a = (l - r) / (2 * DX), b = (u - d) / (2 * DX), e = 1 / Math.sqrt(a * a + b * b + 1), q = Math.min(1, Math.max(s.c[k], s.f[k] * .42)); p[o] = i * DX - SX; p[o + 2] = j * DX - SZ; p[o + 1] = h[k]; uv[e2++] = (p[o] + h[k] * .8) * .7; uv[e2++] = (p[o + 2] - h[k]) * .7; n[o] = a * e; n[o + 1] = e; n[o + 2] = b * e; c[o] = lerp(DRY.r, WET.r, q); c[o + 1] = lerp(DRY.g, WET.g, q); c[o + 2] = lerp(DRY.b, WET.b, q) }
  for (const k of ['position', 'normal', 'color', 'uv']) g.attributes[k].needsUpdate = true;
}
const frameM = g => { for (const s of [-1, 1]) { add(g, rbox(SX * 2 + 1, .95, .45, .16), '#ff9a3d', 0, .42, s * (SZ + .2)); add(g, rbox(.45, .95, SZ * 2 + .1, .16), '#ffb54f', s * (SX + .2), .42, 0) } for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, cyl(.42, .46, 1.15, 20), '#58a6ff', x * (SX + .2), .55, z * (SZ + .2)) };
const DECO = { // 이름, 모양. 앞이 z+
  flag: ['깃발', g => { add(g, cyl(.03, .035, 1, 8), '#fff8e6', 0, .5); g.flag = grp(g, .03, .82, 0); add(g.flag, G('sflag', () => new T.ShapeGeometry(new T.Shape([new T.Vector2(0, .19), new T.Vector2(.56, 0), new T.Vector2(0, -.19)]))), mat('#ff5a48', { side: 2 }), 0, 0, 0) }],
  shell: ['조개', g => { add(g, ball(.2, 16), '#ffc9d6', 0, .07, 0, { s: [1, .55, .9] }); for (let i = -2; i < 3; i++) add(g, capsule(.03, .22), '#ff9db5', i * .07, .15, .02, { r: [1.35, 0, -i * .3] }) }],
  window: ['창문', g => { add(g, rbox(.34, .44, .08, .04), '#fff8e6', 0, 0, 0); add(g, rbox(.24, .34, .1, .03), '#4a6fc4', 0, 0, .01); add(g, rbox(.03, .34, .12, .01), '#fff8e6', 0, 0, .01); add(g, rbox(.24, .03, .12, .01), '#fff8e6', 0, 0, .01) }],
  star: ['불가사리', g => add(g, starGeo(.24, .09), '#ff9a3d', 0, .07, 0, { r: [0, .6, 0] })],
  door: ['문', g => { add(g, rbox(.5, .72, .08, .1), '#8a5a34', 0, .3, 0); add(g, rbox(.4, .6, .1, .08), '#b5743f', 0, .3, .01); add(g, ball(.04, 10), '#ffd93b', .12, .28, .09) }],
  stone: ['조약돌', g => { for (const [x, z, r, c] of [[0, 0, .15, '#b9c2d6'], [.2, .08, .1, '#8fd0c0'], [-.16, .1, .11, '#e6e0d2']]) add(g, ball(r, 12), c, x, r * .4, z, { s: [1, .6, .9] }) }]
}, ONTOP = ['flag', 'shell', 'star', 'stone'], ONWALL = ['window', 'door'];
const decoM = (par, d) => { const g = grp(par, d.x, d.y, d.z); DECO[d.k][1](g); g.rotation.y = d.r; return g };
const shovelM = g => { add(g, cyl(.07, .07, 1.3, 12), '#ffd93b', 0, 1.05); add(g, rbox(.5, .14, .14, .06), '#ffd93b', 0, 1.72); add(g, G('shv', () => { const q = new T.SphereGeometry(.42, 20, 12, 0, 7, Math.PI / 2, Math.PI / 2); q.scale(.9, .5, 1.15); return q }), mat('#ff5a48', { side: 2 }), 0, .32, .25); g.load = add(g, ball(.38, 16), SCOL[1], 0, .36, .25, { s: [.88, .62, 1.1] }); g.load.visible = false };
const moldM = (g, k, turn) => { const q = grp(g), c = { round: '#3f9df5', wall: '#5ccf76', cone: '#ff86b5' }[k]; if (k === 'round') { add(q, cyl(.72, .8, 1.35, 28), c, 0, .7); add(q, torus(.8, .07), '#fff', 0, .06, 0, { r: [1.57, 0, 0] }); add(q, torus(.45, .05, Math.PI), '#fff', 0, 1.36) } else if (k === 'wall') { add(q, rbox(2.45, 1, .76, .1), c, 0, .52); add(q, rbox(2.6, .14, .9, .06), '#fff', 0, .08); add(q, torus(.3, .06, Math.PI), '#fff', 0, 1) } else { add(q, cyl(.08, .78, 1.25, 28), c, 0, .64); add(q, torus(.78, .07), '#fff', 0, .05, 0, { r: [1.57, 0, 0] }); add(q, ball(.14, 14), '#fff', 0, 1.3) } q.rotation.y = turn ? Math.PI / 2 : 0 };
const canM = g => { const q = grp(g, .75, 1.35, 0); q.rotation.z = .5; add(q, cyl(.42, .46, .8, 24), '#4aa3ff'); add(q, torus(.34, .06, 3.6), '#ffd93b', .45, .05, 0, { r: [0, 0, -1.8] }); add(q, cyl(.07, .1, .9, 12), '#4aa3ff', -.72, .08, 0, { r: [0, 0, 1.0] }); add(q, cyl(.2, .1, .14, 16), '#ffd93b', -1.1, .32, 0, { r: [0, 0, 1.0] }) };
const handM = g => { add(g, rbox(.62, .2, .58, .1), '#ffd3b0', 0, .16); for (let i = 0; i < 4; i++) add(g, capsule(.075, .24), '#ffd3b0', -.24 + i * .16, .15, -.42, { r: [1.57, 0, 0] }); add(g, capsule(.08, .2), '#ffd3b0', .38, .15, -.05, { r: [1.57, 0, -.9] }); add(g, cyl(.2, .22, .4, 16), '#3f7df0', 0, .22, .45, { r: [1.57, 0, 0] }) };
const castle0 = () => { const s = bed0(); stamp(s, 'wall', 0, 1.1); stamp(s, 'round', -1.5, .6); stamp(s, 'round', 1.5, .6); stamp(s, 'round', 0, -.7); stamp(s, 'cone', 0, -.7); settle(s, .05); s.deco = [{ k: 'flag', x: 0, y: s.h[idx(cx(0), cz(-.7))], z: -.7, r: 0 }, { k: 'shell', x: -1.5, y: s.h[idx(cx(-1.5), cz(.6))], z: .6, r: 0 }]; return s };
const sandPic = () => mk(g => { const m = sandMesh(NX / 2, NZ / 2); const s = castle0(); shape(m, s, 2); g.add(m); frameM(g); s.deco.forEach(d => decoM(g, d)) });
BIG.sand = ['모래성', '#ffe9b8', sandPic, () => openSand()];

/* ---------- 놀이터의 모래밭: 아이가 마지막으로 만든 모래성이 그대로 서 있다 ---------- */
let toy = null;
function sandToy(par, x, z) { toy = { g: grp(par, x, 0, z) }; toy.g.scale.setScalar(.41); const q = grp(toy.g); frameM(q); bake([q]); toy.m = sandMesh(NX / 2, NZ / 2); toy.d = grp(toy.g); toy.g.add(toy.m); toyShow(); return toy.g }
function sandTown() { const [x, z] = SANDP, q = sandToy(V.sc, x, z - 3.1); V.obs.push({ x, z: z - 3.1, w: 2.2, d: 1.45 }); V.act(q, '모래 놀이터', x, z, 1.1, () => openSand(), 2.6).v = '모래성 만들기' }
function toyShow() { if (!toy) return; toy.who = keyOf('sand'); const s = read() || castle0(); shape(toy.m, s, 2); toy.d.clear(); const q = grp(); s.deco.forEach(d => decoM(q, d)); if (q.children.length) { bake([q]); toy.d.add(q) } }

/* ---------- 놀이 ---------- */
const TOOLS = { dig: '삽', round: '둥근 탑', wall: '성벽', cone: '지붕', pat: '손', water: '물', deco: '꾸미기' }, TSAY = { dig: '모래를 푹 퍼서, 옮겨 부어 보자!', round: '모래 위를 꾹 눌러서 탑을 찍자!', wall: '꾹 누르면 성벽이 생겨! 한 번 더 고르면 옆으로 돌아가!', cone: '탑 위에 뾰족한 지붕을 올려 보자!', pat: '손으로 토닥토닥 다져 보자!', water: '물을 부어 보자! 구덩이를 파면 물이 고여!', deco: '조개랑 깃발이랑 창문으로 꾸며 보자!' };
const toolPic = k => thumb('snd' + k, () => mk(g => { if (k === 'dig') { shovelM(g); g.load.visible = true; g.rotation.set(.3, .5, -.35) } else if (k === 'pat') { handM(g); g.rotation.x = .9 } else if (k === 'water') canM(g); else if (k === 'deco') { DECO.flag[1](g); DECO.shell[1](grp(g, .35, 0, .25)); DECO.star[1](grp(g, -.3, 0, .2)) } else moldM(g, k) }), null, 200);
let sandM = null;
openSand = function (guest) {
  const m = sandM = { sc: new T.Scene(), home: [...SANDP, '모래성을 또 만들자!'], lum: [1.75, 2.5, [-7, 12, 7], 9] }, sc = m.sc; sc.background = V.sky.sun;
  add(sc, new T.CircleGeometry(40, 50), '#8fd977', 0, -.02, 0, { r: [-1.57, 0, 0], flat: 1 }); add(sc, new T.CircleGeometry(9, 50), '#ffd9b8', 0, 0, 0, { r: [-1.57, 0, 0], s: [1.25, 1, 1], flat: 1 }); for (const [x, z, s] of [[-13, -9, 1.5], [-7, -12, 1.3], [9, -11, 1.4], [14, -8, 1.6]]) tree(sc, x, z, s); frameM(sc);
  const mesh = sandMesh(NX, NZ), wm = new T.Mesh(new T.PlaneGeometry(SX * 2, SZ * 2, NX - 1, NZ - 1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#4fb8ee', transparent: true, opacity: .74, roughness: .12, metalness: .1 })); sc.add(mesh, wm); wm.visible = false; wm.frustumCulled = false; wm.receiveShadow = true;
  let s = read(), old = !!s, tool = 'dig', turn = 0, phase = 'play', hot = 1, t = 0, idle = 0, load1 = 0, from = null, at = [0, BASE, 0], down = false, moved = 0, pour = [], press = null, nDeco = 0, did1 = {}, made = 0, paid = 0, orbit = 0, peak = [0, 2, 0], patT = 0, wT = 0; if (guest) { s = null; old = false } s ??= Object.assign(bed0(), { ops: [] }); const deco = [], tools = {}, tg = grp(sc), last = {};
  // 떨어지는 모래알과 물방울: 점 한 덩어리
  const MAXG = 320, gp = new Float32Array(MAXG * 3).fill(-99), gc = new Float32Array(MAXG * 3), gv = new Float32Array(MAXG * 3), gg = new T.BufferGeometry(); let gi = 0; gg.setAttribute('position', new T.BufferAttribute(gp, 3)); gg.setAttribute('color', new T.BufferAttribute(gc, 3)); const gm = new T.Points(gg, new T.PointsMaterial({ size: .1, vertexColors: true })); gm.frustumCulled = false; gm.raycast = () => { }; sc.add(gm); const GC = [...SCOL, '#8fdcff', '#d8f4ff'].map(c => new T.Color(c));
  const drop = (x, y, z, n, w = 0, r = .2) => { for (let i = 0; i < n; i++) { const k = gi = (gi + 1) % MAXG, c = GC[w ? 3 + (i & 1) : i % 3]; gp.set([x + rnd(-r, r), y + rnd(-.1, .3), z + rnd(-r, r)], k * 3); gv.set([rnd(-.4, .4), rnd(-1.5, 0), rnd(-.4, .4)], k * 3); gc.set([c.r, c.g, c.b], k * 3) } };
  const hAt = (x, z) => s.h[idx(cx(x), cz(z))];
  m.cam = a => { if (phase === 'show') { const r = 6.4, y = 1.5 + Math.sin(orbit * .9) * .35; return [peak[0] * .5 + Math.sin(orbit) * r, y, peak[2] * .5 + Math.cos(orbit) * r, peak[0] * .7, Math.max(1.3, peak[1] * .66), peak[2] * .7, 44] } const d = clamp(6.1 / .325 / a, 10.4, 30); return [0, 1.3 + d * .6, d * .84, 0, .95, .35] };
  const hit = () => { ray.setFromCamera(ptr, cam); const o = ray.ray.origin, d = ray.ray.direction, p = [0, 0, 0], set = q => { p[0] = o.x + d.x * q; p[1] = o.y + d.y * q; p[2] = o.z + d.z * q }; let a = (TOP + .2 - o.y) / d.y, b = (.05 - o.y) / d.y; const st = .05; for (let q = Math.max(0, a); q < b; q += st) { set(q); if (Math.abs(p[0]) <= SX && Math.abs(p[2]) <= SZ && p[1] <= hAt(p[0], p[2])) { const n = (k, e) => hAt(p[0] + k, p[2] + e), gx = (n(-.16, 0) - n(.16, 0)) / .32, gz = (n(0, -.16) - n(0, .16)) / .32; return [p[0], p[1], p[2], gx, gz] } } set((BASE - o.y) / d.y); return [clamp(p[0], -SX + .2, SX - .2), BASE, clamp(p[2], -SZ + .2, SZ - .2), 0, 0] };
  // 지금 무엇을 해 볼 차례인지 알려 주되, 다른 것을 해도 막지 않는다
  const GUIDE = [['dig', 3], ['round', 2], ['cone', 1], ['deco', 2]], guide = () => GUIDE.find(([k, n]) => (did1[k] || 0) < n), bar = () => {
    const b = $('minibar'), want = guide()?.[0]; b.hidden = phase === 'show'; if (phase === 'again') b.innerHTML = `<button data-sd="more"><img alt="" src="${toolPic('dig')}"><span>더 만들기</span></button><button data-sd="new"><img alt="" src="${thumb('sndnew', () => mk(g => { const q = sandMesh(NX / 2, NZ / 2); shape(q, bed0(), 2); g.add(q); frameM(g) }))}"><span>새 모래밭</span></button>`;
    else b.innerHTML = Object.entries(TOOLS).map(([k, n]) => `<button data-sd="${k}" class="${k === tool ? 'on' : ''} ${k === want && k !== tool ? 'want' : ''}" aria-pressed="${k === tool}"><img alt="" src="${toolPic(k)}"><span>${n}</span></button>`).join('') + `<button class="ok${want ? '' : ' want'}" data-sd="done">${ico('check')}<span>다 했다!</span></button>`;
    const q = guide(); $('mini-info').textContent = phase === 'show' ? '모래성 완성!' : !q || old ? '모래성 만들기' : { dig: '모래 퍼서 쌓기', round: '탑 만들기', cone: '지붕 올리기', deco: '꾸미기' }[q[0]] + ` ${did1[q[0]] || 0} / ${q[1]}`;
  };
  const note = k => { const g = guide(); did1[k] = (did1[k] || 0) + 1; made++; idle = 0; const g2 = guide(); bar(); if (g && g !== g2) { snd.star(); kid.act('clap'); talk(g2 ? { round: '모래가 많이 쌓였다! 이제 탑을 찍어 볼까?', cone: '멋진 탑이다! 뾰족 지붕도 올려 보자!', deco: '진짜 성 같아! 조개랑 깃발로 꾸며 보자!' }[g2[0]] : '다 만들었으면 다 했다를 눌러 봐!') } };
  const demo = () => { const k = tool; if (k === 'dig') showHow([[-3.5, 1.7, -1.1], [-1.5, 2, 0], [.3, .9, .3]], 3); else showHow([k === 'cone' && last.round ? [last.round[0], hAt(...last.round), last.round[1]] : [.3, 1, .3]], 2) };
  const choose = k => { snd.tap(); if (k === tool && k === 'wall') turn = 1 - turn; if (load1) { pour.push({ x: at[0], z: at[2], v: load1, n: 10 }); tell('heap', at[0], at[2]); load1 = 0 } tool = k; for (const q in tools) tools[q].visible = false; const id = k === 'wall' ? k + turn : k; tools[id] ??= (() => { const g = grp(tg); k === 'dig' ? shovelM(g) : k === 'pat' ? handM(g) : k === 'water' ? canM(g) : k === 'deco' ? 0 : moldM(g, k, turn); return g })(); m.tool = tools[id]; m.tool.visible = k !== 'deco'; press = null; bar(); idle = 0; say(TSAY[k]) };
  /* 친구와 함께(duo.js): 모래밭을 통째로 보내지 않고, 무엇을 어디에 했는지(ops)를 차례대로 보내서 친구 화면에서도 똑같이 하게 한다.
     부른 친구의 모래밭에서 같이 논다. 처음부터 한 일을 모두 보내므로 나중에 온 친구에게도 성이 차례차례 세워진다. 상대가 몇 개를 받았는지(got) 듣고 그다음 둘을 보내서, 소식이 빠져도 어긋나지 않는다.
     부름을 받고 온 친구(guest)의 기기에는 저장하지 않아 제 모래성이 그대로 남는다. 예전에 저장한 모래성은 한 일이 적혀 있지 않아서, 그다음부터 한 것만 보인다 */
  const KS = ['dig', 'heap', 'round', 'wall', 'cone', 'pat', 'water', 'deco', 'new'], DK = Object.keys(DECO), OX = 63, OZ = 36, tell = (k, x, z, n = 0) => { const o = 1 + ((KS.indexOf(k) * OX + Math.round((clamp(x, -SX, SX) + SX) / SX / 2 * (OX - 1))) * OZ + Math.round((clamp(z, -SZ, SZ) + SZ) / SZ / 2 * (OZ - 1))) * 6 + n; (s.ops ??= []).push(o); if (s.ops.length > 480) s.ops.splice(0, 40); if (mate) mine.push(o) };
  let mate = null, mine = [], sent = 0, got = 0, lone = 0, load2 = 2, patN = 0;
  const redo = c => { if (!c) return; c--; const n = c % 6, z = (Math.floor(c / 6) % OZ) / (OZ - 1) * SZ * 2 - SZ, x = (Math.floor(c / 6 / OZ) % OX) / (OX - 1) * SX * 2 - SX, k = KS[Math.floor(c / 6 / OZ / OX)], y = hAt(x, z); (s.ops ??= []).push(c + 1); hot = Math.max(hot, 1.5); idle = 0;
    if (k === 'dig') { load2 = Math.max(2, dig(s, x, z)); drop(x, y + .3, z, 10, 0, .35) } if (k === 'heap') pour.push({ x, z, v: load2 * 1.5, n: 14 }); if (MOLD[k]) { stamp(s, k, x, z, n); drop(x, y + .5, z, 12, 0, .7); noise(0, .07, 700, .12); if (k !== 'wall') { (s.tow ??= []).push([x, z]); last[k] = [x, z] } burst(sc, x, y + 1.3, z, ['#8fd0f5', '#fff'], 7, 3) } if (k === 'pat') for (let i = 0; i < 6; i++) pat(s, x, z, .04); if (k === 'water') { each(x, z, .3, k => { s.w[k] += .1; s.c[k] = 1 }); drop(x, y + 2, z, 8, 1, .16); hot = 4 }
    if (k === 'deco') { const [gx, gz] = [(hAt(x - .16, z) - hAt(x + .16, z)) / .32, (hAt(x, z - .16) - hAt(x, z + .16)) / .32], wall = ONWALL.includes(DK[n]); putDeco({ k: DK[n], x, y: wall ? Math.max(BASE, y - .35) : y, z, r: wall ? Math.atan2(gx, gz) : 0, wall }); burst(sc, x, y + .3, z, ['#ffd93b', '#fff'], 8, 3) } if (k === 'new') { fresh(bed0()); s.ops = [] } made += .5 };
  const ahead = (a, b) => (a - b + 512) % 512, palStep = () => { DUO.hello(m, 'sand'); const r = DUO.pals('sand')[0]; if (mate && (!r || r.id !== mate)) { mate = null; if (guest) lone = 1 } if (!r || lone) return; const [g, ack, pos, a, b] = DUO.read(r, 'sand'); if (!!g === !!guest) return; // 저마다 따로 시작했으면 따로 논다
    if (!mate) { mate = r.id; mine = guest ? [] : [...(s.ops || [])]; sent = got = 0 } if (ahead(ack, sent % 512) <= 2) sent += ahead(ack, sent % 512); for (const [i, o] of [a, b].entries()) if (o && (pos + i) % 512 === got % 512) { got++; redo(o); r.sandT = now + .8 } };
  m.nm = 139; m.hail = () => { }; m.net = () => ({ x: kid.g.position.x, y: 0, z: kid.g.position.z, h: 0, s: DUO.code('sand', [guest ? 1 : 0, got % 512, sent % 512, mate ? mine[sent] || 0 : 0, mate ? mine[sent + 1] || 0 : 0]) });
  m.pal = (r, dt) => { r.tag.visible = phase !== 'show'; DUO.put(r, 1.1, 0, -SZ - 1.1, 0, now < (r.sandT || 0) ? 'work' : 'stand', dt, 0, 1.2); return true };
  const wipeDeco = () => { deco.forEach(d => sc.remove(d.g)); deco.length = 0 }, putDeco = d => { d.g = decoM(sc, d); d.h0 = d.wall ? 0 : hAt(d.x, d.z); deco.push(d); s.deco = deco; if (deco.length > 60) { const o = deco.shift(); sc.remove(o.g) } };
  const fresh = q => { wipeDeco(); const l = q.deco; s = q; s.deco = deco; l.forEach(putDeco); hot = 1; shape(mesh, s); wm.visible = false };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.position.set(-.9, 0, -SZ - 1.1); kid.g.rotation.set(0, 0, 0); kid.g.scale.setScalar(1.2); kid.pose = 'stand'; fresh(s); if (old) { did1 = { dig: 9, round: 9, cone: 9, deco: 9 }; phase = 'again'; bar(); talk('지난번에 만든 모래성이야! 더 만들까, 새로 만들까?'); return } choose('dig'); setTimeout(() => sandM === m && MINI === m && demo(), 900) };
  m.stop = () => { DUO.tags(); hideHow(); if (made && !guest) { keep(s); toyShow() } $('minibar').innerHTML = ''; mesh.geometry.dispose(); wm.geometry.dispose(); gg.dispose(); sandM = null };
  m.pick = k => {
    if (k === 'done') { if (phase !== 'play') return; if (!made) { snd.no(); return talk('모래를 먼저 쌓아 보자!') } return finish() } if (k === 'more' || k === 'new') { phase = 'play'; old = k === 'more'; if (k === 'new') { fresh(bed0()); s.ops = []; if (mate) { tell('new', 0, 0); s.ops = [] } did1 = {}; made = 1; noise(0, .7, 900, .2, 400) } choose('dig'); if (k === 'new') setTimeout(() => MINI === m && demo(), 600); return } if (phase === 'play' && TOOLS[k]) { choose(k); if (!did1[k]) demo() }
  };
  const finish = () => { phase = 'show'; bar(); m.tool.visible = false; let b = 0; for (let i = 0; i < N; i++) if (s.h[i] > b && (i % NX) * DX - SX > -2.6) { b = s.h[i]; peak = [(i % NX) * DX - SX, b, (i / NX | 0) * DX - SZ] } orbit = -.9; t = 0; if (!guest) { keep(s); toyShow() } snd.yay(); kid.pose = 'cheer'; if (made >= 4 && !paid) { paid = 1; stars(2); talk('우와! 커다란 모래성이다! 내가 만들었어! 별 두 개!') } else talk('우와! 커다란 모래성이다! 내가 만들었어!'); did('sand'); for (let i = 0; i < 5; i++) setTimeout(() => MINI === m && burst(sc, peak[0] + rnd(-2, 2), peak[1] + rnd(.5, 2), peak[2], undefined, 22, 5, 6), i * 600) };
  const stampAt = () => { let [x, , z] = at; if (tool === 'cone' || tool === 'round') for (const q of Object.values(s.tow ??= [])) if (Math.hypot(q[0] - x, q[1] - z) < .75 && hAt(...q) > BASE + .6) [x, z] = q; const r = tool === 'wall' ? .5 : .78, rx = tool === 'wall' && !turn ? 1.22 : r, rz = tool === 'wall' && turn ? 1.22 : r; return [clamp(x, rx - SX, SX - rx), clamp(z, rz - SZ, SZ - rz)] };
  m.down = () => {
    if (phase !== 'play') return; down = true; moved = 0; idle = 0; at = hit(); from = at;
    if (tool === 'dig' && !load1) { load1 = dig(s, at[0], at[2]); tell('dig', at[0], at[2]); if (load1 < 2) load1 = 2; noise(0, .22, 1500, .28, 700); drop(at[0], at[1] + .3, at[2], 14, 0, .35); m.tool.load.visible = true; grabFx(m.tool); hot = 1.5; m.fresh1 = 1 } else m.fresh1 = 0;
    if (tool === 'deco') { const wall = Math.hypot(at[3], at[4]) > 1.6, l = wall ? ONWALL : ONTOP, k = l[nDeco++ % l.length], d = { k, x: at[0], y: at[1], z: at[2], r: wall ? Math.atan2(at[3], at[4]) : k === 'flag' ? 0 : rnd(-.5, .5), wall }; if (wall && k === 'door') d.y = Math.max(hAt(at[0] + Math.sin(d.r) * .3, at[2] + Math.cos(d.r) * .3), at[1] - .3); putDeco(d); tell('deco', d.x, d.z, DK.indexOf(k)); dropFx(d.g); burst(sc, d.x, d.y + .3, d.z, ['#ffd93b', '#fff'], 8, 3); say(DECO[k][0] + '!'); note('deco') }
  };
  m.move = () => { if (!down || phase !== 'play') return; at = hit(); moved = Math.max(moved, Math.hypot(at[0] - from[0], at[2] - from[2])); idle = 0 };
  const up = () => {
    if (!down) return; down = false; if (phase !== 'play') return; if (tool === 'dig' && load1 && (moved > .7 || !m.fresh1)) { pour.push({ x: at[0], z: at[2], v: load1 * 1.5, n: 14 }); tell('heap', at[0], at[2]); load1 = 0; m.tool.load.visible = false; dropFx(m.tool); note('dig') } else if (tool === 'dig' && load1 && !did1.dig) talk('이제 모래를 부을 곳을 눌러 봐!');
    if (MOLD[tool] && !press) { const [x, z] = stampAt(); press = { k: tool, x, z, turn, t: 0, b: baseOf(s, tool, x, z), n: 0 } }
  };
  m.step = dt => {
    dt = Math.min(dt, .05); t += dt; palStep(); if (down && pid === null) up(); kid.look([at[0], at[2]]);
    if (phase === 'show') { orbit += dt * .42; if (t > 5.2) { phase = 'again'; kid.pose = 'wave'; bar(); talk('더 만들까, 새로 만들까?') } }
    for (const p of pour) { p.n -= dt * 30; heap(s, p.x, p.z, p.v * dt * 30 / 14); drop(p.x, hAt(p.x, p.z) + 1.1, p.z, 5, 0, .24); hot = 1.5; if ((p.s = (p.s || 0) - dt) < 0) { p.s = .09; noise(0, .16, 2100, .1, 1300) } } pour = pour.filter(p => p.n > 0);
    const g = m.tool; if (phase === 'play' && g) {
      if (tool === 'dig') { const y = hAt(at[0], at[2]) + (load1 ? .75 : .12); g.position.lerp(v3.set(at[0], y, at[2]), Math.min(1, dt * 16)); g.rotation.x = lerp(g.rotation.x, load1 ? -.15 : .5, Math.min(1, dt * 10)); g.rotation.z = Math.sin(t * 3) * .04; if (load1 && down && Math.random() < dt * 9) drop(g.position.x, g.position.y + .2, g.position.z + .2, 1) }
      else if (tool === 'pat') { const y = hAt(at[0], at[2]); g.position.lerp(v3.set(at[0], y + (down ? .04 + Math.abs(Math.sin(t * 13)) * .22 : .3), at[2] + .1), Math.min(1, dt * 20)); if (down) { pat(s, at[0], at[2], dt); hot = 1; if ((patT -= dt) < 0) { patT = .24; tell('pat', at[0], at[2]); tone(150, 90, 0, .09, 'sine', .2); noise(0, .05, 800, .12); did1.pat = (did1.pat || 0) + 1; made += .2 } } }
      else if (tool === 'water') { const y = hAt(at[0], at[2]); g.position.lerp(v3.set(at[0] + .35, y + .9 + (down ? 0 : .3), at[2]), Math.min(1, dt * 14)); if (down) { each(at[0], at[2], .3, k => { s.w[k] += dt * .34; s.c[k] = 1 }); drop(at[0], y + 2.2, at[2], 4, 1, .16); hot = 4; if ((wT -= dt) < 0) { wT = .3; tell('water', at[0], at[2]); noise(0, .3, 1900, .09, 1200) } made += dt; did1.water = 1 } }
      else if (MOLD[tool]) {
        if (press) { const p = press; p.t += dt; const k = p.t; if (k < .22) g.position.set(p.x, lerp(p.b + .9, p.b, k / .22), p.z); else if (k < .8) { g.position.y = p.b + Math.abs(Math.sin((k - .22) * 16)) * .1; if (k - .22 > p.n * .19 && p.n < 3) { p.n++; tone(140, 80, 0, .1, 'square', .1); noise(0, .07, 700, .2); drop(p.x, p.b + .3, p.z, 8, 0, .7) } if (!p.done && k > .6) { p.done = 1; stamp(s, p.k, p.x, p.z, p.turn); tell(p.k, p.x, p.z, p.turn ? 1 : 0); if (p.k !== 'wall') { (s.tow ??= []).push([p.x, p.z]); last[p.k] = [p.x, p.z] } hot = 1.2 } } else { g.position.y += dt * (2 + (k - .8) * 9); if (!p.up) { p.up = 1; tone(300, 720, 0, .16, 'sine', .14); kid.feel('wow', 1.2) } if (k > 1.25) { press = null; note(p.k); burst(sc, p.x, p.b + 1.3, p.z, ['#ffd93b', '#fff'], 9, 4) } } }
        else { const [x, z] = stampAt(); g.position.lerp(v3.set(x, baseOf(s, tool, x, z) + (down ? .25 : .9) + Math.sin(t * 4) * .05, z), Math.min(1, dt * 14)) }
      }
      if ((idle += dt) > 11 && !down) { idle = 0; const q = guide(); if (q && q[0] !== tool) say({ round: '둥근 틀을 골라서 탑을 찍어 볼까?', cone: '탑 위에 지붕을 올려 볼까?', deco: '이제 예쁘게 꾸며 볼까?' }[q[0]] || TSAY[tool]); else { demo(); say(q ? TSAY[tool] : '다 만들었으면 다 했다를 눌러 봐!') } }
    }
    if (hot > 0) { hot -= dt; if (settle(s, dt)) hot = Math.max(hot, .3); shape(mesh, s); let any = false; const p = wm.geometry.attributes.position; for (let i = 0; i < N; i++) { const w = s.w[i]; if (w > .012) any = true; p.array[i * 3 + 1] = s.h[i] + (w > .012 ? w : -.07) } wm.visible = any; if (any) { p.needsUpdate = true } for (let i = deco.length; i--;) { const d = deco[i]; if (d.wall) { if (hAt(d.x - Math.sin(d.r) * .2, d.z - Math.cos(d.r) * .2) < d.y - .1) { d.wall = false; d.g.rotation.x = -1.4 } } else d.y = lerp(d.y, hAt(d.x, d.z), Math.min(1, dt * 9)); d.g.position.y = d.y } }
    for (const d of deco) if (d.g.flag) d.g.flag.rotation.y = Math.sin(t * 3.4 + d.x) * .4;
    for (let i = 0; i < MAXG; i++) { const k = i * 3; if (gp[k + 1] < -50) continue; gv[k + 1] -= dt * 13; gp[k] += gv[k] * dt; gp[k + 1] += gv[k + 1] * dt; gp[k + 2] += gv[k + 2] * dt; if (gp[k + 1] < hAt(gp[k], gp[k + 2])) gp[k + 1] = -99 } gg.attributes.position.needsUpdate = gg.attributes.color.needsUpdate = true;
  };
  m.test = () => ({ mate, got, sent, mine, s, tool, made, did1, deco, phase }); m.air = 'beach'; openMini(m);
};
$('minibar').addEventListener('click', e => { const k = e.target.closest('[data-sd]')?.dataset.sd; if (k && sandM && MINI === sandM) sandM.pick(k) });
})();
