// 집 안의 벽: 손가락으로 그어서 세우고, 문과 창문을 달고, 가리는 벽은 낮춘다. 방 모양은 house.js, 꾸미기 화면은 deco.js
/* 방 하나(9 x 8.4)를 가로세로 세 칸으로 나눈 바닥 칸 사이의 금마다 벽 하나가 선다. 층마다 글자 하나가 금 하나: 0 없음 1 벽 2 문 3 창문.
   앞의 99개는 앞뒤로 뻗은 금((c-1)*9+r), 뒤의 96개는 옆으로 뻗은 금(99+(r-1)*12+c). 끝의 0은 줄여서 적는다 */
const WNX = 12, WZ = 9, WV = (WNX - 1) * WZ, WNUM = WV + WNX * (WZ - 1), TW = 3, TD = 2.8, DOORW = 1.1, WALLH = 5.9, WLOW = .15;
const edgeOf = k => k < WV ? { v: 1, c: (k / WZ | 0) + 1, r: k % WZ } : { v: 0, c: (k - WV) % WNX, r: ((k - WV) / WNX | 0) + 1 };
const edgeV = (c, r) => c > 0 && c < WNX && r >= 0 && r < WZ ? (c - 1) * WZ + r : -1, edgeH = (c, r) => r > 0 && r < WZ && c >= 0 && c < WNX ? WV + (r - 1) * WNX + c : -1;
const tileOn = (p, c, r) => c >= 0 && c < WNX && r >= 0 && p[c / 3 | 0] * 3 > r, tilesOf = k => { const e = edgeOf(k); return e.v ? [[e.c - 1, e.r], [e.c, e.r]] : [[e.c, e.r - 1], [e.c, e.r]] }, edgeOn = (p, k) => tilesOf(k).every(t => tileOn(p, ...t));
const edgeXZ = k => { const e = edgeOf(k); return e.v ? [RX0 + TW * e.c, RZ0 + TD * (e.r + .5)] : [RX0 + TW * (e.c + .5), RZ0 + TD * e.r] }, edgeBy = (c, r, d, e) => d ? edgeV(c + (d > 0), r) : edgeH(c, r + (e > 0));
const wallStr = a => a.join('').replace(/0+$/, ''), wallArr = s => Array.from({ length: WNUM }, (_, i) => +(s[i] || 0));

// 1.55.0까지의 칸막이 기록 g를 벽으로 옮긴다. 줄마다 0 없음, 1 짧게(맨 뒤 칸만), 2 문, 3 막힘
function gapKinds(p, g, c) { const l = []; for (let r = 0; Math.min(p[c], p[c + 1]) > r; r++) { const k = g[r * 3 + c]; l.push(r && k === 1 ? 3 : k) } if (l.length && l.every(k => k === 3)) l[l.length - 1] = 2; return l }
function wallsFrom(p, g) { const a = Array(WNUM).fill(0); for (let c = 0; c < 3; c++) gapKinds(p, g, c).forEach((k, r) => { [[], [1, 0, 0], [1, 2, 1], [1, 1, 1]][k].forEach?.((v, i) => a[edgeV((c + 1) * 3, r * 3 + i)] = v) }); return wallStr(a) }
const wallRead = (s, p, g) => typeof s === 'string' && s.length <= WNUM && /^[0-3]*$/.test(s) ? s : wallsFrom(p, g);

// 드나들 수 없는 방이 있으면 문을 단다. 몇 개 달았는지 돌려준다
function wallDoors(p, a) {
  for (let n = 0; ; n++) {
    const id = {}, key = (c, r) => r * WNX + c; let m = 0; for (let r = 0; r < WZ; r++) for (let c = 0; c < WNX; c++) if (tileOn(p, c, r) && id[key(c, r)] == null) { const q = [[c, r]]; id[key(c, r)] = m; while (q.length) { const [x, z] = q.pop(); for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + d, Z = z + e, k = edgeBy(x, z, d, e); if (tileOn(p, X, Z) && id[key(X, Z)] == null && (a[k] === 0 || a[k] === 2)) { id[key(X, Z)] = m; q.push([X, Z]) } } } m++ }
    if (m < 2) return n; let b = -1, bs = -1; for (let k = 0; k < WNUM; k++) if (a[k] && a[k] !== 2 && edgeOn(p, k)) { const [s, t] = tilesOf(k); if (id[key(...s)] === id[key(...t)]) continue; const e = edgeOf(k), side = e.v ? [edgeV(e.c, e.r - 1), edgeV(e.c, e.r + 1)] : [edgeH(e.c - 1, e.r), edgeH(e.c + 1, e.r)], v = side.filter(i => i >= 0 && a[i]).length * 2 + (a[k] === 1); if (v > bs) { bs = v; b = k } } if (b < 0) return n; a[b] = 2;
  }
}
// 부딪히는 벽들 [x0, z0, x1, z1]. 한 줄로 이어진 벽은 하나로 합쳐서 모서리에 걸리지 않게 한다
function wallSegs(p, a) {
  const l = [], run = (ks, at, n) => { let s = null; const end = e => { if (s !== null) l.push(at(s, e)); s = null }; ks.forEach((k, i) => { const v = k >= 0 && edgeOn(p, k) ? a[k] : 0, m = (i + .5) * n; if (!v) return end(i * n); s ??= i * n; if (v === 2) { end(m - DOORW); s = m + DOORW } }); end(ks.length * n) };
  for (let c = 1; c < WNX; c++) { const x = RX0 + TW * c; run(Array.from({ length: WZ }, (_, r) => edgeV(c, r)), (s, e) => [x, RZ0 + s, x, RZ0 + e], TD) }
  for (let r = 1; r < WZ; r++) { const z = RZ0 + TD * r; run(Array.from({ length: WNX }, (_, c) => edgeH(c, r)), (s, e) => [RX0 + s, z, RX0 + e, z], TW) } return l;
}
function gapStop(o, r) { for (const [a, b, c, d] of H.segs?.[H.fl] || []) { const dx = o.x - (a + c) / 2, dz = o.z - (b + d) / 2, p = r + .15 + (c - a) / 2 - Math.abs(dx), q = r + .15 + (d - b) / 2 - Math.abs(dz); if (p > 0 && q > 0) p < q ? o.x += (dx < 0 ? -1 : 1) * p : o.z += (dz < 0 ? -1 : 1) * q } }
const wallFree = (x, z, X, Z, S) => !S.some(([a, b, c, d]) => { let s = 0, e = 1; for (const [o, t, l, h] of [[x, X, a - .38, c + .38], [z, Z, b - .38, d + .38]]) { const v = t - o; if (Math.abs(v) < 1e-6) { if (o < l || o > h) return false; continue } const i = (l - o) / v, j = (h - o) / v; s = Math.max(s, Math.min(i, j)); e = Math.min(e, Math.max(i, j)) } return s <= e });
// 벽 너머로 걸어갈 때 지금 향할 곳: 문과 빈 금을 따라 칸을 짚어 가며 길을 찾는다
function gapWay(x, z, tx, tz) {
  const S = H.segs?.[H.fl]; if (!S?.length || wallFree(x, z, tx, tz, S)) return [tx, tz]; const p = H.p[H.fl], a = H.wl[H.fl], at = (x, z) => [clamp(Math.floor((x - RX0) / TW), 0, WNX - 1), clamp(Math.floor((z - RZ0) / TD), 0, WZ - 1)], s = at(x, z), t = at(tx, tz), key = (c, r) => r * WNX + c, from = { [key(...t)]: -1 }, q = [t];
  for (let i = 0; i < q.length && from[key(...s)] == null; i++) { const [c, r] = q[i]; for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const C = c + d, R = r + e, k = edgeBy(c, r, d, e); if (tileOn(p, C, R) && from[key(C, R)] == null && (a[k] === 0 || a[k] === 2)) { from[key(C, R)] = [k, c, r]; q.push([C, R]) } } }
  const l = []; for (let n = from[key(...s)]; n && n !== -1; n = from[key(n[1], n[2])]) l.push(edgeXZ(n[0])); if (!l.length) return [tx, tz]; l.push([tx, tz]);
  if (Math.hypot(l[0][0] - x, l[0][1] - z) < .35) return l[1]; for (let i = Math.min(l.length - 1, 8); i > 0; i--) if (wallFree(x, z, ...l[i], S)) return l[i]; return l[0];
}

/* ---------- 그리기 ---------- */
const wbox = (w, h, d) => G('wb' + [w, h, d], () => new T.BoxGeometry(w, h, d)), WC = '#fff4dd';
function makeWall(k, len) { // 금을 따라 누운 벽 하나. 바닥이 0이라 세로로만 눌러서 낮춘다
  const g = new T.Group(), L = len + .3, side = (L - DOORW * 2) / 2, post = (a, b) => { for (const s of [-1, 1]) add(g, wbox(side, b - a, .3), WC, s * (DOORW + side / 2), (a + b) / 2, 0) }, F = '#c98a4b';
  if (k === 1) add(g, wbox(L, WALLH, .3), WC, 0, WALLH / 2, 0);
  if (k === 2) { post(0, WALLH); add(g, wbox(DOORW * 2, WALLH - 4.3, .3), WC, 0, (WALLH + 4.3) / 2, 0); for (const s of [-1, 1]) add(g, rbox(.24, 4.5, .56, .07), F, s * DOORW, 2.25, 0); add(g, rbox(DOORW * 2 + .5, .3, .56, .07), F, 0, 4.4, 0); const d = grp(g, -DOORW + .1, 0, .2); d.rotation.y = -1.9; add(d, rbox(1.9, 4.05, .14, .05), '#58a6ff', .98, 2.08, 0); add(d, rbox(1.1, 1.2, .18, .05), '#bfe3ff', .98, 3, 0); for (const s of [-1, 1]) add(d, ball(.13, 12), '#ffc52e', 1.7, 1.9, s * .13) }
  if (k === 3) { post(0, WALLH); add(g, wbox(DOORW * 2, 1.7, .3), WC, 0, .85, 0); add(g, wbox(DOORW * 2, WALLH - 4.5, .3), WC, 0, (WALLH + 4.5) / 2, 0); add(g, wbox(DOORW * 2, 2.8, .08), glass(), 0, 3.1, 0, { flat: 1 }); for (const s of [-1, 1]) add(g, rbox(.2, 3, .46, .06), W, s * DOORW, 3.1, 0); for (const y of [1.7, 4.5]) add(g, rbox(DOORW * 2 + .4, .2, y < 2 ? .7 : .46, .06), W, 0, y, 0); add(g, wbox(.12, 2.8, .16), W, 0, 3.1, 0); add(g, wbox(DOORW * 2, .12, .16), W, 0, 3.1, 0) }
  return g;
}
function buildWalls(h, fl) { // h는 집(H). 다시 그려도 낮춰 둔 벽은 낮춘 그대로 둔다
  const p = h.L.p[fl], a = h.wl[fl] = wallArr(h.L.wl[fl]), R = h.wallG[fl], was = new Map(R.children.map(g => [g.userData.edge + ':' + g.userData.kind, g.scale.y])); R.clear(); h.segs[fl] = wallSegs(p, a); h.wide[fl] = a.some((v, k) => v && k >= WV && edgeOn(p, k));
  const put = (k, kind, x, z, v) => { const g = makeWall(kind, v ? TD : TW); g.position.set(x, 0, z); if (v) g.rotation.y = Math.PI / 2; Object.assign(g.userData, { edge: k, kind, v, w: k }); g.scale.y = was.get(k + ':' + kind) ?? 1; R.add(g) };
  a.forEach((v, k) => v && edgeOn(p, k) && put(k, v, ...edgeXZ(k), k < WV));
  for (let c = 1; c < 4; c++) { const l = Math.min(p[c - 1], p[c]), m = Math.max(p[c - 1], p[c]); if (l) for (let r = l * 3; r < m * 3; r++) put('o' + c + '.' + r, 1, RX0 + RW * c + (p[c - 1] > p[c] ? .1 : -.1), RZ0 + TD * (r + .5), true) } // 옆방보다 튀어나온 방의 바깥벽
}
// 나를 가리는 벽은 낮추고, 지나가면 다시 세운다. 꾸밀 때는 모두 낮춘다
function wallStep(h, dt) {
  const C = cam.position; for (const g of h.wallG[h.fl].children) {
    const { v, kind } = g.userData, { x, z } = g.position; let low = false;
    if (edit) low = !(decoTab === 'build' && kind > 1); else {
      low = z > P.z + (g.userData.low ? .7 : 1.1); const n = v ? C.x - P.x : C.z - P.z; if (!low && Math.abs(n) > .05) for (const s of [-.6, 0, .6]) { const px = P.x + s, t = v ? (x - px) / (C.x - px) : (z - P.z) / (C.z - P.z); if (!(t > 0 && t < 1)) continue; const o = v ? lerp(P.z, C.z, t) - z : lerp(px, C.x, t) - x; if (Math.abs(o) < (v ? TD : TW) / 2 + .1 && lerp(1, C.y, t) < WALLH) low = true }
    }
    g.userData.low = low; const q = low ? WLOW : 1; g.scale.y = Math.abs(g.scale.y - q) < .01 ? q : lerp(g.scale.y, q, Math.min(1, dt * 9));
  }
}

/* ---------- 손가락으로 긋기 ---------- */
Object.assign(IC, {
  wdraw: '<path d="M4 15h27v20H4z" fill="#ffe3b0"/><path d="M4 25h27M13 15v10M23 15v10M9 25v10M18 25v10M27 25v10" stroke="#e0a860" stroke-width="2.500"/><path d="M4 41h24" stroke="#ff5a48" stroke-width="5"/><path d="M29 41l3-9 9-9 6 6-9 9z" fill="#ffc52e"/><path d="M29 41l3-9 6 6z" fill="#7a4a2c"/>',
  wdoor: '<path d="M9 5h30v39H9z" fill="#c98a4b"/><path d="M14 10h20v34H14z" fill="#58a6ff"/><path d="M18 14h12v10H18z" fill="#bfe3ff"/><circle cx="30" cy="30" r="2.500" fill="#ffc52e"/>',
  wwin: '<path d="M6 8h36v32H6z" fill="#fff" stroke="#d9c49a" stroke-width="3"/><path d="M11 13h26v22H11z" fill="#9fe3ff"/><path d="M24 13v22M11 24h26" stroke="#fff" stroke-width="4"/>',
  wrub: '<path d="M17 41L5 29 27 7l15 15-19 19z" fill="#ff86b5"/><path d="M17 41L5 29l9-9 15 15-6 6z" fill="#fff3f7"/><path d="M12 43h31" stroke="#b9bfd6" stroke-width="4"/>'
});
const WTOOLS = [['wdraw', '벽', 1], ['wdoor', '문', 2], ['wwin', '창문', 3], ['wrub', '지우개', 0]]; let WT = 1, WS = null;
const wallList = () => WTOOLS.map(([i, n, k]) => `<button data-wt="${k}" aria-pressed="${WT === k}">${ico(i)}<span>${n}</span></button>`).join('');
const WHINT = ['지울 벽을 문질러 봐!', '손가락으로 죽 그으면 벽이 생겨!', '문을 달 벽을 눌러 봐!', '창문을 달 벽을 눌러 봐!'];
function wallPick(k) { WT = k; snd.tap(); for (const b of $('decolist').children) b.setAttribute('aria-pressed', +b.dataset.wt === k); talk(WHINT[k]) }
const floorAt = () => { ray.setFromCamera(ptr, cam); upPlane.constant = 0; const g = ray.ray.intersectPlane(upPlane, v3); return g ? [g.x, g.z] : null };
const wallSet = a => { H.L.wl[H.fl] = wallStr(a); buildWalls(H, H.fl) };
function edgeNear(x, z, max, ok) { let b = -1, bd = max; for (let k = 0; k < WNUM; k++) { if (!edgeOn(H.p[H.fl], k) || !ok(k)) continue; const [X, Z] = edgeXZ(k), v = k < WV, d = Math.hypot(Math.max(0, Math.abs(x - X) - (v ? 0 : TW / 2 - .3)), Math.max(0, Math.abs(z - Z) - (v ? TD / 2 - .3 : 0))); if (d < bd) { bd = d; b = k } } return b }
function wallHit(max) { const k = find(H.wallG[H.fl].children, 'w'); if (Number.isInteger(k)) return k; const g = floorAt(); return g ? edgeNear(...g, max, k => H.wl[H.fl][k] > 0) : -1 }
function wallDown() {
  const g = floorAt(); if (!g) return; WS = { was: JSON.stringify(H.data()), base: [...H.wl[H.fl]], at: g, path: [], n: 0 }; const a = WS.base;
  if (WT === 1) { WS.c = clamp(Math.round((g[0] - RX0) / TW), 0, WNX); WS.r = clamp(Math.round((g[1] - RZ0) / TD), 0, WZ) }
  else { const k = wallHit(WT ? 1.8 : 1.2); if (WT === 0) return rub(k); WS.done = 1; if (k < 0) { snd.no(); return talk('벽을 먼저 그어 볼까?') } const b = [...a]; b[k] = b[k] === WT ? 1 : WT; WS.n = 1; wallSet(b); snd.star(); const [x, z] = edgeXZ(k); burst(H.sc, x, 2, z, undefined, 14, 4); say(b[k] === 2 ? '문!' : b[k] === 3 ? '창문!' : '벽!') }
}
function rub(k) { if (k < 0 || !H.wl[H.fl][k]) return; const a = [...H.wl[H.fl]], [x, z] = edgeXZ(k); a[k] = 0; WS.n++; wallSet(a); snd.tap(); burst(H.sc, x, 1, z, ['#fff4dd', '#e8d3a8'], 8, 3) }
function wallMove() {
  const g = WS && !WS.done && floorAt(); if (!g) return; if (!WT) { const [x, z] = WS.at, n = Math.ceil(Math.hypot(g[0] - x, g[1] - z) / .5); for (let i = 1; i <= n; i++) rub(edgeNear(lerp(x, g[0], i / n), lerp(z, g[1], i / n), .7, k => H.wl[H.fl][k] > 0)); WS.at = g; return }
  const fc = clamp((g[0] - RX0) / TW, 0, WNX), fr = clamp((g[1] - RZ0) / TD, 0, WZ), l = WS.path, was = l.length + ':' + l[l.length - 1]; for (let i = 0; i < 40; i++) { const dc = fc - WS.c, dr = fr - WS.r, h = Math.abs(dc) >= Math.abs(dr); if (Math.max(Math.abs(dc), Math.abs(dr)) < .62) break; const s = Math.sign(h ? dc : dr), k = h ? edgeH(Math.min(WS.c, WS.c + s), WS.r) : edgeV(WS.c, Math.min(WS.r, WS.r + s)); h ? WS.c += s : WS.r += s; l.length && l[l.length - 1] === k && k >= 0 ? l.pop() : l.push(k) }
  if (was !== l.length + ':' + l[l.length - 1]) wallDraw();
}
function wallDraw() { const a = [...WS.base]; WS.n = 0; for (const k of WS.path) if (k >= 0 && !a[k] && edgeOn(H.p[H.fl], k)) { a[k] = 1; WS.n++ } wallSet(a); tone(420 + WS.path.length * 30, 520 + WS.path.length * 30, 0, .08, 'triangle', .15) }
function wallUp(ok) {
  const s = WS; WS = null; if (!s) return; if (!ok) return s.n ? wallSet(s.base) : undefined; if (WT === 1 && !s.path.length) { const k = edgeNear(...s.at, 1.5, k => !s.base[k]); if (k >= 0) { WS = s; s.path = [k]; wallDraw(); WS = null } }
  if (!s.n) return; HIST.push(s.was); if (HIST.length > 40) HIST.shift(); undoShow(); H.save(); if (WT === 1) { snd.star(); say('벽!') }
}
function wallGrid(g) { // 벽을 세울 수 있는 금을 바닥에 점선처럼 보여 준다
  const p = H.p[H.fl], l = [], dots = new Set(); for (let k = 0; k < WNUM; k++) if (edgeOn(p, k)) { const [x, z] = edgeXZ(k), v = k < WV, d = v ? TD / 2 : TW / 2; l.push(x - (v ? 0 : d), .1, z - (v ? d : 0), x + (v ? 0 : d), .1, z + (v ? d : 0)); for (const s of [-1, 1]) dots.add((x + (v ? 0 : s * d)).toFixed(1) + ',' + (z + (v ? s * d : 0)).toFixed(1)) }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(l, 3)); g.add(new T.LineSegments(b, G('wgl', () => new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 })))); const m = new T.InstancedMesh(G('wgd', () => new T.CylinderGeometry(.2, .2, .06, 16)), G('wgm', () => new T.MeshBasicMaterial({ color: '#ff8a3d' })), dots.size); let i = 0; for (const q of dots) { const [x, z] = q.split(','); m.setMatrixAt(i++, new T.Matrix4().makeTranslation(+x, .12, +z)) } g.add(m);
}
