// 집 안의 벽: 손가락으로 그어서 세우고, 문과 창문을 달고, 가리는 벽은 낮춘다. 방 모양은 house.js, 꾸미기 화면은 deco.js
/* 방 하나(9 x 8.4)를 가로세로 세 칸으로 나눈 바닥 칸 사이의 금마다 벽 하나가 선다. 층마다 글자 하나가 금 하나: 0 없음 1 벽 2 문 3 창문.
   앞의 99개는 앞뒤로 뻗은 금((c-1)*9+r), 뒤의 96개는 옆으로 뻗은 금(99+(r-1)*12+c). 끝의 0은 줄여서 적는다 */
let FBR = 1, FM = 0, FS = null, WT = 1, WS = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ doorArr, doorStr, doorPick, doorPart, wallDoors, gapStop, gapWay, floorPlain, buildFloor, floorPick, floorDown, floorMove, floorUp, buildWalls, wallStep, wallPick, wallDown, wallMove, wallUp,
  wallGrid });
const WNX = 12, WZ = 9, WV = (WNX - 1) * WZ, WNUM = WV + WNX * (WZ - 1), TW = 3, TD = 2.8, DOORW = 1.1, WALLH = 5.9, WLOW = .15;
const edgeOf = k => k < WV ? { v: 1, c: (k / WZ | 0) + 1, r: k % WZ } : { v: 0, c: (k - WV) % WNX, r: ((k - WV) / WNX | 0) + 1 };
const edgeV = (c, r) => c > 0 && c < WNX && r >= 0 && r < WZ ? (c - 1) * WZ + r : -1, edgeH = (c, r) => r > 0 && r < WZ && c >= 0 && c < WNX ? WV + (r - 1) * WNX + c : -1;
const tileOn = (p, c, r) => c >= 0 && c < WNX && r >= 0 && p[c / 3 | 0] * 3 > r, tilesOf = k => { const e = edgeOf(k); return e.v ? [[e.c - 1, e.r], [e.c, e.r]] : [[e.c, e.r - 1], [e.c, e.r]] }, edgeOn = (p, k) => tilesOf(k).every(t => tileOn(p, ...t));
const edgeXZ = k => { const e = edgeOf(k); return e.v ? [RX0 + TW * e.c, RZ0 + TD * (e.r + .5)] : [RX0 + TW * (e.c + .5), RZ0 + TD * e.r] }, edgeBy = (c, r, d, e) => d ? edgeV(c + (d > 0), r) : edgeH(c, r + (e > 0));
const wallStr = a => a.join('').replace(/0+$/, ''), wallArr = s => Array.from({ length: WNUM }, (_, i) => +(s[i] || 0));

// 1.55.0까지의 칸막이 기록 g를 벽으로 옮긴다. 줄마다 0 없음, 1 짧게(맨 뒤 칸만), 2 문, 3 막힘
function gapKinds(p, g, c) { const l = []; for (let r = 0; Math.min(p[c], p[c + 1]) > r; r++) { const k = g[r * 3 + c]; l.push(r && k === 1 ? 3 : k) } if (l.length && l.every(k => k === 3)) l[l.length - 1] = 2; return l }
function wallsFrom(p, g) { const a = Array(WNUM).fill(0); for (let c = 0; c < 3; c++) gapKinds(p, g, c).forEach((k, r) => { [[], [1, 0, 0], [1, 2, 1], [1, 1, 1]][k].forEach?.((v, i) => a[edgeV((c + 1) * 3, r * 3 + i)] = v) }); return wallStr(a) }
const outArr = s => Array.from({ length: 5 * WZ }, (_, i) => +(s?.[i] || 0)), outOn = (p, b, r) => tileOn(p, b * 3 - 1, r) !== tileOn(p, b * 3, r);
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

/* ---------- 바닥 ----------
   방마다 바닥재 f가 있고, 다르게 칠한 칸만 ft에 적는다. 층마다 글자 하나가 칸 하나(r*12+c): 점은 방과 같음, 나머지는 DIG에서의 차례가 번호 */
const DIG = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허고노도로모보소오조초코토포호'; // 바닥재가 더 많아지면 뒤에 글자를 더한다. 차례는 바꾸지 않는다
const floorRead = s => typeof s === 'string' && s.length <= WNX * WZ ? [...s].map(q => { const i = DIG.indexOf(q); return i >= 0 && i < FLOORS.length ? q : '.' }).join('').replace(/[.]+$/, '') : '';
const floorTile = (L, fl, c, r) => { const q = L.ft?.[fl]?.[r * WNX + c]; return q && q !== '.' ? DIG.indexOf(q) : L.f[fl * 12 + (r / 3 | 0) * 4 + (c / 3 | 0)] };
const floorArr = (L, fl) => Array.from({ length: WNX * WZ }, (_, i) => floorTile(L, fl, i % WNX, i / WNX | 0));
// 칸마다의 바닥재를 적는다. 방에서 가장 많은 것이 그 방의 f가 된다
function floorPut(L, fl, a) { const s = Array(WNX * WZ).fill('.'); for (let R = 0; R < RMAX; R++) for (let C = 0; C < 4; C++) { const n = {}, at = []; for (let i = 0; i < 9; i++) at.push((R * 3 + (i / 3 | 0)) * WNX + C * 3 + i % 3); for (const i of at) n[a[i]] = (n[a[i]] || 0) + 1; const k = fl * 12 + R * 4 + C, old = L.f[k]; let f = old; for (const q in n) if (n[q] > (n[f] || 0)) f = +q; L.f[k] = f; for (const i of at) if (a[i] !== f) s[i] = DIG[a[i]] } (L.ft ??= ['', ''])[fl] = s.join('').replace(/[.]+$/, '') }
function floorPlain(L, fl, C, R) { const a = [...(L.ft?.[fl] || '').padEnd(WNX * WZ, '.')]; for (let i = 0; i < 9; i++) a[(R * 3 + (i / 3 | 0)) * WNX + C * 3 + i % 3] = '.'; (L.ft ??= ['', ''])[fl] = a.join('').replace(/[.]+$/, '') } // 새로 만든 방은 한 가지 바닥으로 시작한다
const tileGeo = (i, j) => G('ft' + i + j, () => { const g = new T.PlaneGeometry(TW, TD), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (i + u.getX(k)) / 3, (2 - j + u.getY(k)) / 3); return g });
function buildFloor(h, fl) {
  const R = h.floorG[fl], p = h.L.p[fl], o = { r: [-Math.PI / 2, 0, 0], flat: 1 }; R.clear();
  for (let c = 0; c < 4; c++) for (let r = 0; r < p[c]; r++) { const l = []; for (let i = 0; i < 9; i++) l.push(floorTile(h.L, fl, c * 3 + i % 3, r * 3 + (i / 3 | 0))); if (l.every(q => q === l[0])) add(R, G('flp', () => new T.PlaneGeometry(RW, RD)), floorMat(l[0]), colX(c), .05, rowZ(r), o); else l.forEach((q, i) => add(R, tileGeo(i % 3, i / 3 | 0), floorMat(q), RX0 + RW * c + TW * (i % 3 + .5), .05, RZ0 + RD * r + TD * ((i / 3 | 0) + .5), o)) }
}
 // 고른 바닥재, 0 한 칸씩 1 이어진 곳 모두, 칠하는 중
let FSH = ''; const fPic = i => thumbs['floor' + i] ??= floorTex(FLOORS[i]).image.toDataURL('image/jpeg', .7);
const floorList = () => { FSH ||= FINFO[FBR][1]; const l = FLOORS.map((_, i) => i).filter(i => FINFO[i][1] === FSH); return floorTool() + `<div class="fsh">${Object.entries(FSHELF).map(([k, [n, i]]) => `<button data-fs="${k}" aria-label="${n}" aria-pressed="${k === FSH}"><i style="background-image:url(${fPic(i)})"></i></button>`).join('')}</div>` + l.map(i => `<button data-i="${i}" class="flo" aria-pressed="${FBR === i}" aria-label="${FINFO[i][0]}"><i style="background-image:url(${fPic(i)})"></i></button>`).join('') };
const floorTool = () => [['tile1', '한 칸씩'], ['tileall', '한꺼번에']].map(([i, n], k) => `<button data-fm="${k}" aria-pressed="${FM === k}">${ico(i)}<span>${n}</span></button>`).join('');
const FHINT = ['바닥을 손가락으로 칠해 봐!', '바닥을 누르면 한꺼번에 바뀌어!'];
function floorPick(d) { if (d.fs) { FSH = d.fs; snd.tap(); deco('floor'); return say(FSHELF[FSH][0] + '!') } if (d.fm != null) FM = +d.fm; else FBR = +d.i; snd.tap(); for (const b of $('decolist').children) b.setAttribute('aria-pressed', b.dataset.fm != null ? +b.dataset.fm === FM : +b.dataset.i === FBR); if (d.fm != null) talk(FHINT[FM]) }
const tileAt = (x, z) => { const c = Math.floor((x - RX0) / TW), r = Math.floor((z - RZ0) / TD); return tileOn(H.p[H.fl], c, r) ? r * WNX + c : -1 };
function floorDown() { const g = floorAt(); FS = { was: JSON.stringify(H.data()), a: floorArr(H.L, H.fl), at: g, n: 0 }; if (g) floorDab(tileAt(...g)) }
function floorDab(i) {
  const a = FS.a, v = a[i]; if (i < 0 || v === FBR) return; const l = [i]; a[i] = FBR;
  if (FM) for (const q of l) for (const [d, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = q % WNX, r = q / WNX | 0, j = (r + e) * WNX + c + d; if (tileOn(H.p[H.fl], c + d, r + e) && a[j] === v && !H.wl[H.fl][edgeBy(c, r, d, e)]) { a[j] = FBR; l.push(j) } } // 벽과 다른 바닥에서 멈춘다
  FS.n += l.length; floorPut(H.L, H.fl, a); buildFloor(H, H.fl); FM ? snd.star() : snd.tap(); burst(H.sc, RX0 + TW * (i % WNX + .5), .6, RZ0 + TD * ((i / WNX | 0) + .5), undefined, 8, 3);
}
function floorMove() { if (!FS || FM) return; const g = floorAt(), o = FS.at || g; if (!g) return; const n = Math.ceil(Math.hypot(g[0] - o[0], g[1] - o[1]) / .7); for (let i = 1; i <= n; i++) floorDab(tileAt(lerp(o[0], g[0], i / n), lerp(o[1], g[1], i / n))); FS.at = g }
function floorUp(ok) { const s = FS; FS = null; if (!s?.n) return; if (!ok) return H.open(JSON.parse(s.was), 1); HIST.push(s.was); if (HIST.length > 40) HIST.shift(); undoShow(); H.save() }

/* ---------- 그리기 ---------- */
const wbox = (w, h, d) => G('wb' + [w, h, d], () => new T.BoxGeometry(w, h, d)), WC = '#fff4dd';
function makeWall(k, len, c = 0, f = 0) { // 금을 따라 누운 벽 하나. 바닥이 0이라 세로로만 눌러서 낮춘다
  const g = new T.Group(), L = len + .3, side = (L - DOORW * 2) / 2, post = (a, b) => { for (const s of [-1, 1]) add(g, wbox(side, b - a, .3), WC, s * (DOORW + side / 2), (a + b) / 2, 0) }, F = f ? FCOL[f - 1] : '#c98a4b';
  if (k === 1) add(g, wbox(L, WALLH, .3), WC, 0, WALLH / 2, 0);
  if (k === 2) { post(0, WALLH); add(g, wbox(DOORW * 2, WALLH - 4.3, .3), WC, 0, (WALLH + 4.3) / 2, 0); for (const s of [-1, 1]) add(g, rbox(.24, 4.5, .56, .07), F, s * DOORW, 2.25, 0); add(g, rbox(DOORW * 2 + .5, .3, .56, .07), F, 0, 4.4, 0); const d = grp(g, -DOORW + .1, 0, .2); d.rotation.y = -1.9; const [q, e] = doorCol(c); add(d, rbox(1.9, 4.05, .14, .05), q, .98, 2.08, 0); add(d, rbox(1.1, 1.2, .18, .05), e, .98, 3, 0); for (const s of [-1, 1]) add(d, ball(.13, 12), '#ffc52e', 1.7, 1.9, s * .13) }
  if (k === 3) { post(0, WALLH); add(g, wbox(DOORW * 2, 1.7, .3), WC, 0, .85, 0); add(g, wbox(DOORW * 2, WALLH - 4.5, .3), WC, 0, (WALLH + 4.5) / 2, 0); add(g, wbox(DOORW * 2, 2.8, .08), glass(), 0, 3.1, 0, { flat: 1 }); for (const s of [-1, 1]) add(g, rbox(.2, 3, .46, .06), W, s * DOORW, 3.1, 0); for (const y of [1.7, 4.5]) add(g, rbox(DOORW * 2 + .4, .2, y < 2 ? .7 : .46, .06), W, 0, y, 0); add(g, wbox(.12, 2.8, .16), W, 0, 3.1, 0); add(g, wbox(DOORW * 2, .12, .16), W, 0, 3.1, 0) }
  return g;
}
// 왼쪽, 오른쪽 바깥벽의 안쪽 면에 벽지를 바른다. 방 벽 하나(세 칸)가 벽지 한 장이고 창문 자리는 비운다. 무늬 크기는 뒷벽과 같다
const RH = 5.8, rag = (u0, u1, y0, y1) => G('sp' + [u0, u1, y0, y1].map(v => v.toFixed(2)), () => { const g = new T.PlaneGeometry(u1 - u0, y1 - y0), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, (u0 + u.getX(k) * (u1 - u0)) / RW, (y0 + u.getY(k) * (y1 - y0)) / RH); return g });
function sidePaper(h, fl, g, b, r, n, kind) {
  const right = g.userData.dir > 0, q = grp(g, 0, 0, right ? -.16 : .16), mid = r + n / 2; if (right) q.rotation.y = Math.PI; // q의 +x는 방 안에서 벽을 볼 때의 오른쪽
  for (let t = r; t < r + n;) {
    const R = t / 3 | 0, e = Math.min(r + n, (R + 1) * 3), v = h.L.ws?.[fl]?.[b * 3 + R]; if (v) {
      const at = z => (right ? 1 : -1) * (z - mid) * TD, a = Math.min(at(t), at(e)), w = (e - t) * TD, o = (right ? t - R * 3 : (R + 1) * 3 - e) * TD, put = (x0, x1, y0, y1) => add(q, rag(o + x0, o + x1, y0, y1), wallMat(v - 1), a + (x0 + x1) / 2, (y0 + y1) / 2, 0, { flat: 1 }), m = w / 2;
      if (kind === 3) { put(0, m - DOORW, 0, RH); put(m + DOORW, w, 0, RH); put(m - DOORW, m + DOORW, 0, 1.7); put(m - DOORW, m + DOORW, 4.5, RH) } else put(0, w, 0, RH); add(q, rbox(w, .45, .12, .04), W, a + m, .25, .02, { flat: 1 }); add(q, rbox(w, .3, .2, .06), W, a + m, 5.8, .03, { flat: 1 })
    } t = e;
  }
}
function buildWalls(h, fl) { // h는 집(H). 다시 그려도 낮춰 둔 벽은 낮춘 그대로 둔다
  const p = h.L.p[fl], a = h.wl[fl] = wallArr(h.L.wl[fl]), R = h.wallG[fl], was = new Map(R.children.map(g => [g.userData.edge + ':' + g.userData.kind, g.scale.y])); R.clear(); h.segs[fl] = wallSegs(p, a); const dc = doorArr(h.L.dc?.[fl]), df = doorArr(h.L.df?.[fl]); h.wide[fl] = a.some((v, k) => v && k >= WV && edgeOn(p, k));
  const put = (k, kind, x, z, v) => { const g = makeWall(kind, v ? TD : TW, dc[k], df[k]); g.position.set(x, 0, z); if (v) g.rotation.y = Math.PI / 2; Object.assign(g.userData, { edge: k, kind, v, w: k, half: (v ? TD : TW) / 2 }); g.scale.y = was.get(k + ':' + kind) ?? 1; R.add(g) };
  a.forEach((v, k) => v && edgeOn(p, k) && put(k, v, ...edgeXZ(k), k < WV));
  // 바깥벽: b번 줄(x = 9b)의 한쪽에만 방이 있는 칸. 이어진 벽은 한 장으로, 창문이 있는 칸은 따로. 옆방보다 튀어나온 곳은 가리면 낮아져야 해서 칸마다 나눈다
  const o = h.ow[fl] = outArr(h.L.ow[fl]); for (let b = 0; b < 5; b++) {
    const A = p[b - 1] || 0, B = p[b] || 0, x = RX0 + RW * b + (A > B ? .1 : -.1), lo = Math.min(A, B) * 3, hi = Math.max(A, B) * 3, out = (kind, r, n) => { const e = r + n === hi ? .3 : 0, g = kind === 3 ? makeWall(3, TD) : new T.Group(), id = `o${b}.${r}.${n}`; if (kind === 3) add(g, wbox(DOORW * 2, 2.8, .06), '#a5e6ff', 0, 3.1, 0, { flat: 1 }); else add(g, wbox(TD * n + .2 + e, WALLH, .3), WC, -e / 2, WALLH / 2, 0); g.position.set(x, 0, RZ0 + TD * (r + n / 2)); g.rotation.y = Math.PI / 2; Object.assign(g.userData, { edge: id, kind, v: true, w: 'o' + b, tall: !lo, dir: A > B ? 1 : -1, half: TD * n / 2 }); g.scale.y = was.get(id + ':' + kind) ?? 1; sidePaper(h, fl, g, b, r, n, kind); R.add(g) };
    for (let r = lo; r < hi;) { if (o[b * WZ + r]) { out(3, r++, 1); continue } let n = 1; while (!lo && r + n < hi && !o[b * WZ + r + n]) n++; out(1, r, n); r += n }
  }
}
// 나를 가리는 벽은 낮추고, 지나가면 다시 세운다. 꾸밀 때는 모두 낮춘다
function wallStep(h, dt) {
  const C = cam.position, a = homeYaw(), sn = Math.sin(a), cs = Math.cos(a), hangs = edit && decoTab === 'hang', paper = edit && decoTab === 'wall', turned = Math.abs(yawNear(a)) > .05 || (hangs && hangSlant()); // turned: 집을 돌려서 보는 중
  for (const t of h.trim?.[h.fl] || []) t.g.visible = t.f ? C.z < t.z - .3 : C.z > t.z + .3;
  for (const g of h.wallG[h.fl].children) {
    const out = (turned || (paper && !g.userData.tall)) && g.userData.dir && (C.x - g.position.x) * g.userData.dir > .5; // 바깥벽은 카메라가 그 벽 밖으로 나가면 낮춘다
    if (g.userData.tall && !hangs && !out && g.scale.y === 1) continue; const { v, kind, tall } = g.userData, { x, z } = g.position; let low = false;
    if (edit) low = out || (hangs ? hangLow(g) : !tall && !(decoTab === 'build' && kind > 1) && !(paper && g.userData.dir)); else if (tall) low = out; else {
      low = out || (x - P.x) * sn + (z - P.z) * cs > (g.userData.low ? .7 : 1.1); const n = v ? C.x - P.x : C.z - P.z; if (!low && Math.abs(n) > .05) for (const s of [-.6, 0, .6]) { const px = P.x + s * cs, pz = P.z - s * sn, t = v ? (x - px) / (C.x - px) : (z - pz) / (C.z - pz); if (!(t > 0 && t < 1)) continue; const o = v ? lerp(pz, C.z, t) - z : lerp(px, C.x, t) - x; if (Math.abs(o) < (v ? TD : TW) / 2 + .1 && lerp(1, C.y, t) < WALLH) low = true }
    }
    g.userData.low = low; const q = low ? (!edit && HV.p < -.1 ? .06 : WLOW) : 1; g.scale.y = Math.abs(g.scale.y - q) < .01 ? q : lerp(g.scale.y, q, Math.min(1, dt * 9));
  }
  entryStep(h, dt); hangShow(h);
}

/* ---------- 손가락으로 긋기 ---------- */
Object.assign(IC, {
  tile1: '<path d="M5 5h38v38H5z" fill="#ffe9c7"/><path d="M18 18h12v12H18z" fill="#ff8a3d"/><path d="M5 18h38M5 30h38M18 5v38M30 5v38" stroke="#d9b98a" stroke-width="2.500"/>',
  tileall: '<path d="M5 5h38v38H5z" fill="#ff8a3d"/><path d="M5 18h38M5 30h38M18 5v38M30 5v38" stroke="#ffd0a8" stroke-width="2.500"/>',
  wdraw: '<path d="M4 15h27v20H4z" fill="#ffe3b0"/><path d="M4 25h27M13 15v10M23 15v10M9 25v10M18 25v10M27 25v10" stroke="#e0a860" stroke-width="2.500"/><path d="M4 41h24" stroke="#ff5a48" stroke-width="5"/><path d="M29 41l3-9 9-9 6 6-9 9z" fill="#ffc52e"/><path d="M29 41l3-9 6 6z" fill="#7a4a2c"/>',
  wdoor: '<path d="M9 5h30v39H9z" fill="#c98a4b"/><path d="M14 10h20v34H14z" fill="#58a6ff"/><path d="M18 14h12v10H18z" fill="#bfe3ff"/><circle cx="30" cy="30" r="2.500" fill="#ffc52e"/>',
  wwin: '<path d="M6 8h36v32H6z" fill="#fff" stroke="#d9c49a" stroke-width="3"/><path d="M11 13h26v22H11z" fill="#9fe3ff"/><path d="M24 13v22M11 24h26" stroke="#fff" stroke-width="4"/>',
  wrub: '<path d="M17 41L5 29 27 7l15 15-19 19z" fill="#ff86b5"/><path d="M17 41L5 29l9-9 15 15-6 6z" fill="#fff3f7"/><path d="M12 43h31" stroke="#b9bfd6" stroke-width="4"/>'
});
const WTOOLS = [['wdraw', '벽', 1], ['wdoor', '문', 2], ['wwin', '창문', 3], ['wrub', '지우개', 0], ['wentry', '현관', 4]]; // 현관은 door.js

/* 문 색: 처음 색이 아닌 문만 [금의 번호 36진수 두 글자, FCOL 번호 + 1 한 글자]로 이어 적는다 */
let DCOL = 0, FCOLN = 0, DPART = 0; /* DPART: 지금 칠하는 곳. 0 문, 1 문틀. 문틀 색은 df에 문 색과 똑같이 적는다 */ const doorCol = c => { if (!c) return ['#58a6ff', '#bfe3ff']; const q = new T.Color(FCOL[c - 1]), l = q.getHSL({}).l; return [FCOL[c - 1], l > .85 ? '#bfe3ff' : '#' + q.lerp(new T.Color('#fff'), .62).getHexString()] };
function doorArr(s) { const a = Array(WNUM).fill(0); if (typeof s === 'string' && s.length <= WNUM * 3 && /^([0-9a-z]{3})*$/.test(s)) for (let i = 0; i < s.length; i += 3) { const k = parseInt(s.slice(i, i + 2), 36), c = parseInt(s[i + 2], 36); if (k < WNUM && c <= FCOL.length) a[k] = c } return a }
function doorStr(d, a) { return d.map((c, k) => c && a[k] === 2 ? k.toString(36).padStart(2, '0') + c.toString(36) : '').join('') }
const doorSet = (k, c, key = 'dc') => { const d = doorArr(H.L[key]?.[H.fl]); d[k] = c; (H.L[key] ??= ['', ''])[H.fl] = doorStr(d, H.wl[H.fl].map((v, i) => i === k ? 2 : v)) };
const wallList = () => WTOOLS.map(([i, n, k]) => `<button data-wt="${k}" aria-pressed="${WT === k}">${ico(i)}<span>${n}</span></button>`).join('') + (WT === 2 ? `<div class="dps">${['문', '문틀'].map((n, i) => `<button data-dp="${i}" aria-label="${n}" aria-pressed="${DPART === i}"><svg viewBox="0 0 48 48" aria-hidden="true">${i ? `<path d="M7 45V4h34v41h-8V12H15v33z" fill="${frameCol(FCOLN)}"/><path d="M17 14h14v30H17z" fill="#d5dbe8"/>` : `<path d="M9 45V6h30v39h-5V11H14v34z" fill="#d5dbe8"/><path d="M14 11h20v34H14z" fill="${doorCol(DCOL)[0]}"/><circle cx="30" cy="29" r="2.500" fill="#ffc52e"/>`}</svg></button>`).join('')}</div><div class="dcs">${[0, ...SWORD.filter(i => DPART || i !== 1).map(i => i + 1)].map(c => `<button data-dc="${c}" aria-label="${DPART ? '문틀 색' : '문 색'}" aria-pressed="${(DPART ? FCOLN : DCOL) === c}" style="--c:${DPART ? frameCol(c) : doorCol(c)[0]}"></button>`).join('')}</div>` : '');
const frameCol = c => c ? FCOL[c - 1] : '#c98a4b', doorList = () => { const b = $('decolist'), x = b.scrollLeft; b.innerHTML = wallList(); b.scrollLeft = x };
function doorPart(i) { DPART = i; snd.tap(); doorList(); talk(i ? '문틀은 무슨 색이 좋을까? 색을 고르고 문을 눌러 봐!' : '문은 무슨 색이 좋을까? 색을 고르고 문을 눌러 봐!') }
function doorPick(c) { DPART ? FCOLN = c : DCOL = c; snd.tap(); doorList(); talk('색을 바꿀 문을 눌러 봐!') }
const WHINT = ['지울 벽을 문질러 봐!', '손가락으로 죽 그으면 벽이 생겨!', '색을 고르고 벽을 눌러 봐! 문이 생겨!', '창문을 달 벽을 눌러 봐!', '현관을 옮길 벽을 눌러 봐! 초록 동그라미에 놓을 수 있어!'];
function wallPick(k) { WT = k; if (k === 4 && H.fl) H.go(0), deco('build'); showMarks(); snd.tap(); $('decolist').innerHTML = wallList(); talk(WHINT[k]) }
const floorAt = () => { ray.setFromCamera(ptr, cam); upPlane.constant = 0; const g = ray.ray.intersectPlane(upPlane, v3); return g ? [g.x, g.z] : null };
const wallSet = a => { H.L.wl[H.fl] = wallStr(a); buildWalls(H, H.fl) };
function edgeNear(x, z, max, ok) { let b = -1, bd = max; for (let k = 0; k < WNUM; k++) { if (!edgeOn(H.p[H.fl], k) || !ok(k)) continue; const [X, Z] = edgeXZ(k), v = k < WV, d = Math.hypot(Math.max(0, Math.abs(x - X) - (v ? 0 : TW / 2 - .3)), Math.max(0, Math.abs(z - Z) - (v ? TD / 2 - .3 : 0))); if (d < bd) { bd = d; b = k } } return b }
// 누른 곳의 벽: { k } 안쪽 벽, { o } 바깥벽의 칸, { item } 뒷벽에 걸린 창문, { back: [x, 높이] } 뒷벽, { front: [x, 높이] } 집을 뒤에서 볼 때의 앞벽
const isWin = o => o.hang && ['window', 'roundwin'].includes(o.t);
function wallHit(max) {
  ray.setFromCamera(ptr, cam); const p = H.p[H.fl], h = ray.intersectObjects([...H.wallG[H.fl].children, ...H.items.filter(o => isWin(o) && o.g.visible).map(o => o.g)], true)[0]; let q = h?.object; while (q && q.userData.w == null && !q.userData.item) q = q.parent;
  if (q?.userData.item) return { item: q.userData.item }; const w = q?.userData.w, outer = (b, z) => { const r = clamp(Math.floor((z - RZ0) / TD), 0, WZ - 1); return outOn(p, b, r) ? { o: b * WZ + r } : null }; if (Number.isInteger(w)) return { k: w }; if (w) return outer(+w[1], h.point.z) || {};
  const t = ray.intersectObjects(H.trim[H.fl].filter(t => t.f && t.g.visible).map(t => t.g), true)[0]; if (t) return { front: [t.point.x, clamp(t.point.y, 2.4, 4.5)] };
  const g = floorAt(); if (!g) return {}; if (g[1] < RZ0) { const u = ray.ray.intersectPlane(wallPlane, v3); return u && u.y < WALLH && p[Math.floor((u.x - RX0) / RW)] ? { back: [u.x, clamp(u.y, 2.4, 4.5)] } : {} }
  const k = edgeNear(...g, max, k => H.wl[H.fl][k] > 0), [X, Z] = k < 0 ? [] : edgeXZ(k), dk = k < 0 ? max : k < WV ? Math.abs(g[0] - X) : Math.abs(g[1] - Z); let b = -1, bd = dk; for (let i = 0; i < 5; i++) { const d = Math.abs(g[0] - RX0 - RW * i); if (d < bd && outer(i, g[1])) { bd = d; b = i } }
  if (g[1] - RZ0 < Math.min(bd, 1) && p[Math.floor((g[0] - RX0) / RW)]) return { back: [g[0], 3.8] }; return b >= 0 ? outer(b, g[1]) : k < 0 ? {} : { k };
}
function winPut(h) { // 바깥벽과 뒷벽의 창문: 누르면 달리고, 달린 것을 누르면 떼어진다
  const s = WS; s.full = 1; let at; if (h.o != null && !H.fl && H.door.k === 's' + h.o) { snd.no(); return talk('여기는 현관이야!') } if (h.item) { const o = h.item; at = [o.x, o.y, o.z + Math.cos(o.r) * .5]; stash(o) } else if (h.front) { const o = hangOwnWin(0); if (o) at = [o.x, o.y, o.z - .5]; else { if (!WT) return; if (H.items.length >= ITEMMAX) { snd.no(); return talk('집이 꽉 찼어! 하나를 치워 볼까?') } const f = hangFront(H, H.fl, h.front[0]); if (!f) return; const [x, y] = hangPlace(f, 'window', ...h.front); H.add(['window', x, y, 0, 1, 1, H.fl, 0, 'f' + (f.at - RZ0).toFixed(2)]); at = [x, y, f.at - .5] } } else if (h.back) { if (!WT) return; if (H.items.length >= ITEMMAX) { snd.no(); return talk('집이 꽉 찼어! 하나를 치워 볼까?') } const [x, y] = H.free('window', ...h.back); H.add(['window', x, y, 0, 1, 1, H.fl]); at = [x, y, WALLZ + .5] }
  else { const a = [...H.ow[H.fl]]; if (!WT && !a[h.o]) return; a[h.o] = a[h.o] ? 0 : 3; H.L.ow[H.fl] = wallStr(a); buildWalls(H, H.fl); at = [RX0 + RW * (h.o / WZ | 0), 3, RZ0 + TD * (h.o % WZ + .5)] }
  s.n = 1; WT ? snd.star() : snd.tap(); burst(H.sc, ...at, undefined, 14, 4); if (WT && !h.item) say('창문!');
}
function wallDown() {
  if (WT === 4) return entryDown();
  const g = floorAt(); if (!g) return; WS = { was: JSON.stringify(H.data()), base: [...H.wl[H.fl]], at: g, path: [], n: 0 }; const a = WS.base;
  if (WT === 1) { WS.c = clamp(Math.round((g[0] - RX0) / TW), 0, WNX); WS.r = clamp(Math.round((g[1] - RZ0) / TD), 0, WZ) }
  else { const h = wallHit(WT ? 1.8 : 1.2), k = h.k ?? -1; if (h.item || h.back || h.front || h.o != null) { WS.done = !!WT || !!h.item; if (WT === 2) { snd.no(); return talk('문은 안쪽 벽에 달 수 있어!') } return winPut(h) } if (WT === 0) return rub(k); WS.done = 1; if (k < 0) { snd.no(); return talk('벽을 먼저 그어 볼까?') } const b = [...a], dye = WT === 2 && a[k] === 2 && (DPART || doorArr(H.L.dc?.[H.fl])[k] !== DCOL), old = a[k] === 2; b[k] = b[k] === WT && !dye ? 1 : WT; if (WT === 2) { if (!old || !DPART) doorSet(k, b[k] === 2 ? DCOL : 0); if (!old || DPART || b[k] !== 2) doorSet(k, b[k] === 2 ? FCOLN : 0, 'df') } WS.n = 1; wallSet(b); snd.star(); const [x, z] = edgeXZ(k); burst(H.sc, x, 2, z, undefined, 14, 4); say(b[k] === 2 ? '문!' : b[k] === 3 ? '창문!' : '벽!') }
}
function rub(k) { if (k < 0 || !H.wl[H.fl][k]) return; const a = [...H.wl[H.fl]], [x, z] = edgeXZ(k); a[k] = 0; WS.n++; wallSet(a); snd.tap(); burst(H.sc, x, 1, z, ['#fff4dd', '#e8d3a8'], 8, 3) }
function wallMove() {
  if (WT === 4) return entryMove();
  const g = WS && !WS.done && floorAt(); if (!g) return; if (!WT) { const [x, z] = WS.at, n = Math.ceil(Math.hypot(g[0] - x, g[1] - z) / .5); for (let i = 1; i <= n; i++) rub(edgeNear(lerp(x, g[0], i / n), lerp(z, g[1], i / n), .7, k => H.wl[H.fl][k] > 0)); WS.at = g; return }
  const fc = clamp((g[0] - RX0) / TW, 0, WNX), fr = clamp((g[1] - RZ0) / TD, 0, WZ), l = WS.path, was = l.length + ':' + l[l.length - 1]; for (let i = 0; i < 40; i++) { const dc = fc - WS.c, dr = fr - WS.r, h = Math.abs(dc) >= Math.abs(dr); if (Math.max(Math.abs(dc), Math.abs(dr)) < .62) break; const s = Math.sign(h ? dc : dr), k = h ? edgeH(Math.min(WS.c, WS.c + s), WS.r) : edgeV(WS.c, Math.min(WS.r, WS.r + s)); h ? WS.c += s : WS.r += s; l.length && l[l.length - 1] === k && k >= 0 ? l.pop() : l.push(k) }
  if (was !== l.length + ':' + l[l.length - 1]) wallDraw();
}
function wallDraw() { const a = [...WS.base]; WS.n = 0; for (const k of WS.path) if (k >= 0 && !a[k] && edgeOn(H.p[H.fl], k)) { a[k] = 1; WS.n++ } wallSet(a); tone(420 + WS.path.length * 30, 520 + WS.path.length * 30, 0, .08, 'triangle', .15) }
function wallUp(ok) {
  if (WT === 4) { const was = entryUp(ok); if (was) { HIST.push(was); if (HIST.length > 40) HIST.shift(); undoShow(); H.save() } return }
  const s = WS; WS = null; if (!s) return; if (!ok) return s.n ? H.open(JSON.parse(s.was), 1) : undefined; if (WT === 1 && !s.path.length) { const k = edgeNear(...s.at, 1.5, k => !s.base[k]); if (k >= 0) { WS = s; s.path = [k]; wallDraw(); WS = null } }
  if (!s.n) return; hangOff(); HIST.push(s.was); if (HIST.length > 40) HIST.shift(); undoShow(); H.save(); if (WT === 1) { snd.star(); say('벽!') }
}
function wallGrid(g, lines) { // 벽을 세울 수 있는 금을 바닥에 점선처럼 보여 준다
  const p = H.p[H.fl], l = [], dots = new Set(); for (let k = 0; k < WNUM; k++) if (edgeOn(p, k)) { const [x, z] = edgeXZ(k), v = k < WV, d = v ? TD / 2 : TW / 2; l.push(x - (v ? 0 : d), .1, z - (v ? d : 0), x + (v ? 0 : d), .1, z + (v ? d : 0)); for (const s of [-1, 1]) dots.add((x + (v ? 0 : s * d)).toFixed(1) + ',' + (z + (v ? s * d : 0)).toFixed(1)) }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(l, 3)); g.add(new T.LineSegments(b, G('wgl', () => new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75 })))); if (lines) return; const m = new T.InstancedMesh(G('wgd', () => new T.CylinderGeometry(.2, .2, .06, 16)), G('wgm', () => new T.MeshBasicMaterial({ color: '#ff8a3d' })), dots.size); let i = 0; for (const q of dots) { const [x, z] = q.split(','); m.setMatrixAt(i++, new T.Matrix4().makeTranslation(+x, .12, +z)) } g.add(m);
}
share({ WNX, WZ, WV, TW, TD, outArr, tileOn, wallStr, wallArr, wallRead, wallFree, floorRead, floorArr, floorList, FHINT, wallList, WHINT });
})();
