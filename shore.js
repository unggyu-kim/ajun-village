// 마을 땅의 모양: 마을마다 바닷가가 다르게 생겼다. 땅인지 바다인지 묻는 곳은 모두 여기에 묻고, 걸어 다니는 땅도 지도도 이 모양 하나로 그린다
/* LAND[마을] = 가운데 x, z와 바탕 동그라미 r, 거기에 덧붙인 땅 add [[dx, dz, 반지름], ...], 베어 먹은 자리 bite(같은 꼴), soft: 이음새를 둥글리는 정도.
   - 땅은 바탕 동그라미보다 커지기만 한다. 길, 건물, 아이가 놓아둔 물건이 모두 그 안에 있어서, 모양을 바꿔도 바다에 빠지는 것이 없다. 베어 먹은 자리도 바탕까지만 들어간다
   - 가운데에서 어느 쪽으로 가도 바닷가를 한 번만 만나는 모양이라, 바닷가에 부딪히면 가운데 쪽으로 밀기만 하면 된다. 모퉁이에 끼지 않는다
   - 다리가 닿는 쪽(bridge.js의 BRS)과 선착장, 이웃 마을이 가까운 쪽은 늘리지 않는다. 검사: node plays.js shore:
   in: 바닷가에서 잔디밭까지의 모래밭 너비, sand: 걸을 수 있는 데보다 모래를 더 그리는 만큼
   lx/ln: 가운데에서 가장 먼, 가장 가까운 바닷가까지의 거리 */
(() => {
const N = 720, TAU = Math.PI * 2;
const LAND = {
  // 아준이네 마을: 남동쪽으로 길게 나온 곶과 올록볼록한 바닷가. 남쪽의 작은 만에 선착장이 있다
  main: { x: 0, z: 0, r: 67, in: 6, sand: 2, soft: 5, add: [[40, 36, 21], [62, 52, 13], [-34, 50, 18], [-56, 32, 10], [-18, 59, 10], [34, -50, 15], [-50, -36, 11]] },
  // 무지개마을: 북쪽으로 길쭉하다
  rain: { x: 7, z: -148, r: 70, in: 5, soft: 9, add: [[4, -60, 40], [-4, -36, 54]] },
  // 햇살마을: 동쪽 바닷가가 초승달처럼 휘었다. 길게 나온 두 끝은 거의 모래밭이다
  sun: { x: 160, z: 12, r: 62, in: 5, soft: 4, add: [[36, -45, 26], [62, -40, 18], [36, 45, 26], [62, 40, 18]] },
  // 놀이공원: 뭉게구름
  park: { x: -116, z: -38, r: 46, in: 4, soft: 1, add: [[-7, 38, 15], [-29, 31, 17], [-42, 9, 17], [-38, -17, 16], [-20, -36, 13], [3, -39, 11], [25, -33, 12], [40, -15, 10]] },
  // 과자 도시: 한 입 베어 문 과자
  candy: { x: -128, z: -146, r: 46, in: 4, soft: 1, add: [[-7, -6, 55]], bite: [[-31, -50, 10], [-43, -43, 10], [-52, -31, 10]] }
};
// 가운데에서 (c, s) 쪽으로 나갈 때 동그라미를 만나는 거리 [들어가는 곳, 나오는 곳]
const hit = ([x, z, r], c, s) => { const b = x * c + z * s, d = r * r - x * x - z * z + b * b; return d < 0 || b + Math.sqrt(d) < 0 ? null : [b - Math.sqrt(d), b + Math.sqrt(d)] };
for (const L of Object.values(LAND)) {
  let t = new Float32Array(N); for (let i = 0; i < N; i++) { const c = Math.cos(i / N * TAU), s = Math.sin(i / N * TAU); let R = L.r; for (const a of L.add) { const h = hit(a, c, s); if (h) R = Math.max(R, h[1]) } for (const a of L.bite || []) { const h = hit(a, c, s); if (h) R = Math.min(R, h[0]) } t[i] = Math.max(R, L.r) }
  const w = Math.round(L.soft / 360 * N); for (let k = 0; k < 2; k++) { const q = t; t = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 0; for (let j = -w; j <= w; j++) a += q[(i + j + N) % N]; t[i] = a / (w * 2 + 1) } }
  L.R = t; L.lx = Math.max(...t); L.ln = Math.min(...t);
}
/* ---------- 물어보기. c: LAND의 마을이나 { x, z, r }인 동그란 섬 ---------- */
// (x, z) 쪽 바닷가까지의 거리
function landR(c, x, z) { if (!c.R) return c.r; const a = Math.atan2(z - c.z, x - c.x) / TAU * N + N, i = Math.floor(a), f = a - i; return c.R[i % N] * (1 - f) + c.R[(i + 1) % N] * f }
// 바닷가에서 얼마나 나갔는지. 땅 위면 음수
const landGap = (c, x, z) => Math.hypot(x - c.x, z - c.z) - landR(c, x, z);
// 바닷가에서 m만큼 더 나간 데까지를 땅으로 칠 때 그 안인지(m이 음수면 안쪽으로)
function onIsle(c, x, z, m = 0) { const d = Math.hypot(x - c.x, z - c.z); return d < (c.ln ?? c.r) + m || (d < (c.lx ?? c.r) + m && d < landR(c, x, z) + m) }
// (x, z)를 바닷가에서 m만큼 나간 선 위로 옮긴 자리
function toShore(c, x, z, m = 0) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || .01, q = (landR(c, x, z) + m) / d; return [c.x + dx * q, c.z + dz * q] }
// 땅 안의 아무 자리(바닷가에서 m만큼 안쪽까지)
function landSpot(c, m = 0) { for (;;) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * ((c.lx ?? c.r) - m), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d; if (onIsle(c, x, z, -m)) return [x, z] } }

/* ---------- 그리기 ---------- */
// 바닷가 선의 점들. m: 바닷가에서 나간 만큼, n: 점의 수
const shoreLine = (c, m = 0, n = 240) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = (c.R ? c.R[Math.round(i / n * N) % N] : c.r) + m; return [Math.cos(a) * r, Math.sin(a) * r] });
// 윗면과 옆면만 있는 땅 덩어리. 가운데가 (0, 0)이고 윗면 높이가 0, 아래로 h
function landGeo(c, m0, m1, h) {
  const a = shoreLine(c, m0), b = shoreLine(c, m1), n = a.length, p = [0, 0, 0], q = [0, 1, 0], uv = [.5, .5], ix = [], k = c.r * 2; for (const [x, z] of a) { p.push(x, 0, z); q.push(0, 1, 0); uv.push(x / k + .5, .5 - z / k) }
  for (let i = 0; i < n; i++) ix.push(0, 1 + (i + 1) % n, 1 + i); for (let i = 0; i < n; i++) { const [u, w] = a[i], [x0, z0] = a[(i + n - 1) % n], [x1, z1] = a[(i + 1) % n], l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = (x0 - x1) / l; p.push(u, 0, w, b[i][0], -h, b[i][1]); q.push(nx, .6, nz, nx, .6, nz); uv.push(u / k + .5, .5 - w / k, b[i][0] / k + .5, .5 - b[i][1] / k); const s = n + 1 + i * 2, e = n + 1 + (i + 1) % n * 2; ix.push(s, e, s + 1, e, e + 1, s + 1) }
  const g = new THREE.BufferGeometry(), f = (k, v, s) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); f('position', p, 3); f('normal', q, 3); f('uv', uv, 2); g.setIndex(ix); return g;
}
// 바닷가를 따라 두른 띠(물거품). 바닥에 누워 있다
function bandGeo(c, m, w) { const n = 240, a = shoreLine(c, m, n), b = shoreLine(c, m + w, n), p = [], q = [], ix = []; for (let i = 0; i < n; i++) { p.push(a[i][0], 0, a[i][1], b[i][0], 0, b[i][1]); q.push(0, 1, 0, 0, 1, 0); const s = i * 2, e = (i + 1) % n * 2; ix.push(s, e, s + 1, e, e + 1, s + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix); return g }
// 지도(map.js)에 그리는 svg 길
const landSvg = (c, m = 0) => 'M' + shoreLine(c, m, 120).map(([x, z]) => (c.x + x).toFixed(1) + ' ' + (c.z + z).toFixed(1)).join('L') + 'z';
// 땅 하나: 모래밭, 잔디밭, 물거품, 눈 오는 날의 하얀 땅. 모래밭 묶음을 돌려준다. r을 준 둥근 섬에는 쓰지 않는다
function makeLand(k, sand, grass) {
  const c = LAND[k], g = grp(V.sc, c.x, 0, c.z); add(g, landGeo(c, c.sand || 0, (c.sand || 0) + 3, 1.6), sand, 0, -.15); add(g, landGeo(c, -c.in, 1 - c.in, .5), grass, 0, 0); foamAt(g, c);
  const m = add(V.white, whiteGeo(c), V.white.material, c.x, -c.z, .01, { flat: 1 }); return g;
}
const whiteGeo = c => landGeo(c, -c.in, -c.in, 0).rotateX(Math.PI / 2); // 눈 오는 날의 하얀 땅(V.white처럼 세워 둔 꼴)
const foamAt = (g, c) => [2.6, 5].map(m => add(g, bandGeo(c, m + (c.sand || 0) / 2, .7), mat('#ffffff', { transparent: true, opacity: .6 }), 0, -1.02, 0, { flat: 1 }));
share({ LAND, makeLand, foamAt, whiteGeo, landR, landGap, onIsle, toShore, landSpot, shoreLine, landGeo, bandGeo, landSvg });
})();
