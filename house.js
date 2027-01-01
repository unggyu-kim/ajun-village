// 집 안: 방 모양(가로 네 칸, 앞으로 세 칸, 두 층), 가구와 벽걸이, 벽지와 바닥. 꾸미는 화면은 deco.js
const wearKey = () => 'wear' + (load('me', 0) || '');
const WALLS = [['#cdeefa', 'drop'], ['#d9d3ff', 'star'], ['#ffe6b3', 'stripe'], ['#d6f3cf', 'dot'], ['#ffd6df', 'heart'], ['#bfe3ff', 'cloud'], ['#f6f1e4', 'plain'], ['#2f3a6b', 'star'], ['#c9f0d8', 'flower'], ['#fff0c9', 'flower'], ['#e9a58a', 'brick'], ['#cfe0ff', 'wave'], ['#ffd1b8', 'dot'], ['#e7d3ff', 'heart']];
const FLOORS = [['#eef6fa', 'tile'], ['#dba877', 'wood'], ['#b87c50', 'wood'], ['#ffe9c7', 'tile'], ['#bfe6c4', 'check'], ['#ffc9d6', 'check'], ['#c3d4ff', 'tile'], ['#8b93b8', 'wood'], ['#8fd68a', 'grass'], ['#ffe2a3', 'sand'], ['#ff9f9f', 'carpet'], ['#9fb4ff', 'carpet'], ['#f4f0ff', 'check']];
const wallTex = ([bg, k]) => canvasTex(512, 320, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.55)'; const dark = bg === '#2f3a6b'; if (dark) c.fillStyle = '#ffe28a'; for (let y = 0, r = 0; y < h; y += 52, r++)for (let x = r % 2 * 32; x < w; x += 64) { c.beginPath(); if (k === 'dot') c.arc(x + 16, y + 26, 9, 0, 7), c.fill(); if (k === 'drop') c.arc(x + 16, y + 30, 8, 0, 7), c.lineTo(x + 16, y + 10), c.fill(); if (k === 'star') starPath(c, x + 16, y + 26, 11); if (k === 'heart') c.moveTo(x + 16, y + 38), c.bezierCurveTo(x - 4, y + 22, x + 10, y + 10, x + 16, y + 22), c.bezierCurveTo(x + 22, y + 10, x + 36, y + 22, x + 16, y + 38), c.fill(); if (k === 'cloud') c.arc(x + 10, y + 26, 9, 0, 7), c.arc(x + 22, y + 22, 12, 0, 7), c.arc(x + 34, y + 27, 8, 0, 7), c.fill() } if (k === 'flower') for (let y = 20, r = 0; y < h; y += 58, r++) for (let x = 20 + r % 2 * 34; x < w; x += 68) { c.fillStyle = ['#ff9cc6', '#ffffff', '#ffc52e'][(r + (x / 68 | 0)) % 3]; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.257) * 9, y + Math.sin(i * 1.257) * 9, 6.5, 0, 7); c.fill() } c.fillStyle = '#ff8a3d'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill() } if (k === 'brick') { c.fillStyle = 'rgba(255,255,255,.4)'; for (let y = 0, r = 0; y < h; y += 40, r++) { c.fillRect(0, y, w, 4); for (let x = r % 2 * 42; x < w; x += 84) c.fillRect(x, y, 4, 40) } } if (k === 'wave') { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7; for (let y = 24; y < h; y += 44) { c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x / 512 * 6.2832 * 6) * 9); c.stroke() } } if (k === 'stripe') for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 30, h) });
const floorTex = ([bg, k]) => canvasTex(512, 512, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,40,40,.16)'; c.lineWidth = 3; if (k === 'wood') for (let y = 0, r = 0; y < h; y += 57, r++) { c.fillStyle = r % 2 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.03)'; c.fillRect(0, y, w, 57); c.strokeRect(-9, y, w + 18, 57); for (let x = r % 3 * 90 + 60; x < w; x += 250) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 57); c.stroke() } } else if (['grass', 'sand', 'carpet'].includes(k)) { const q = k === 'grass' ? 1500 : 2600; for (let i = 0; i < q; i++) { const x = (i * 197.3) % w, y = (i * 331.7 + i * i * .13) % h; c.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(30,60,30,.1)'; k === 'grass' ? c.fillRect(x, y, 3, 11) : c.fillRect(x, y, 4, 4) } if (k === 'carpet') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 9; c.strokeRect(22, 22, w - 44, h - 44) } } else for (let y = 0; y < 8; y++)for (let x = 0; x < 8; x++) { if (k === 'check' && (x + y) % 2) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x * 64, y * 64, 64, 64) } if (k === 'tile') c.strokeRect(x * 64, y * 64, 64, 64) } });

/* ---------- 집 모양 ----------
   집은 두 층이고, 한 층은 가로 네 칸(c), 앞으로 세 칸(r)까지다. 한 칸은 가로 9, 깊이 8.4. 모든 칸은 뒷벽에서부터 앞으로 이어진다.
   L = { v: 2, p: 층마다 칸 네 줄의 깊이, w: 벽지(층*4+c), f: 바닥(층*12+r*4+c), g: 층마다 칸막이 아홉(r*3+c, 뜻은 gapKinds), items: [가구, x, z, 돌린 각, 색, 크기, 층], o: 바깥 모습(out.js), st: 창고 [가구, 색, 크기, 개수], ht: 이웃이 남긴 하트 }. 벽에 거는 것은 z 자리에 높이를 적는다
   예전에 저장한 집(v 없음)은 네 칸이 옆으로 늘어선 1층짜리로 읽고, 늘 있던 창문 셋과 액자를 벽걸이로 넣는다 */
const RW = 9, RD = 8.4, RX0 = -18, RZ0 = -4, WALLZ = -3.86, RMAX = 3, ITEMMAX = 60, SIZE = [.75, 1, 1.35];
const WINS0 = [['window', -12.3, 4.4, 0, 1], ['window', -4.5, 4.4, 0, 5], ['window', 16.5, 4.3, 0, 2], ['frame', 6.2, 4.25, 0, 7]];
const LAYOUT0 = { w: [0, 1, 2, 3], f: [0, 1, 2, 3], items: [['bath', -15.6, -2.2, 0, 6], ['toilet', -12.3, -2.5, 0, 1], ['sink', -10.2, -2.9, 0, 3], ['bed', -7.1, -1.4, 0, 1], ['desk', -4, -2.8, 0, 2], ['wardrobe', -1.6, -2.9, 0, 5], ['rextoy', -4.6, .4, .5, 4], ['rug', 4.7, .3, 0, 0], ['piano', 1.8, -2.4, 0, 0], ['sofa', 5.3, -2.5, 0, 1], ['lamp', 7.8, -2.8, 0, 2], ['teddy', 3.4, 1.4, .4, 7], ['stove', 11.3, -2.8, 0, 3], ['fridge', 14.8, -2.7, 0, 1], ['table', 14.6, .4, 0, 6], ['chair', 12.6, .6, 1.2, 0], ['plant', 17, -2.9, 0, 0]] };
const colX = c => RX0 + RW * (c + .5), rowZ = r => RZ0 + RD * (r + .5);
// 그 층에서 걸어 다닐 수 있는 네모들: 깊이 r까지 나온 칸이 옆으로 이어진 만큼씩
function rectsOf(p) { const l = []; for (let r = 0; r < RMAX; r++) for (let c = 0; c < 4; c++) if (p[c] > r && !(p[c - 1] > r)) { let e = c; while (p[e + 1] > r) e++; l.push({ x0: RX0 + RW * c, x1: RX0 + RW * (e + 1), z1: RZ0 + RD * (r + 1) }) } return l }
function clampIn(p, x, z, ps = .8, pb = .8, pf = .8) { let b = [x, z], bd = 1e9; for (const q of rectsOf(p)) { const a = clamp(x, q.x0 + ps, q.x1 - ps), e = clamp(z, RZ0 + pb, q.z1 - pf), d = Math.hypot(a - x, e - z); if (d < bd) { bd = d; b = [a, e] } } return b }
// 칸막이: 방 사이에 세운 벽들 [x, 앞뒤 시작, 끝]. 기록의 수는 0 없음, 2 문 있는 벽, 맨 뒤 칸에서는 1 짧은 벽과 3 막힌 벽, 앞 칸에서는 1 막힌 벽
const DOOR = [4.2, 7.4], DOORH = 4.3, gapOn = (p, c, r) => Math.min(p[c], p[c + 1]) > r;
// 줄마다 실제로 세울 모양(0 없음, 1 짧게, 2 문, 3 막힘). 지나갈 곳이 하나도 없으면 맨 앞 칸에 문을 낸다
function gapKinds(p, g, c) { const l = []; for (let r = 0; gapOn(p, c, r); r++) { const k = g[r * 3 + c]; l.push(r && k === 1 ? 3 : k) } if (l.length && l.every(k => k === 3)) l[l.length - 1] = 2; return l }
function gapSegs(p, g) { const l = []; for (let c = 0; c < 3; c++) gapKinds(p, g, c).forEach((k, r) => { const x = RX0 + RW * (c + 1), z = RZ0 + RD * r, put = (a, b) => { const q = l[l.length - 1]; q && q[0] === x && Math.abs(q[2] - a) < .01 ? q[2] = b : l.push([x, a, b]) }; if (k === 1) put(z, z + 2.2); if (k === 2) { put(z, z + DOOR[0]); put(z + DOOR[1], z + RD) } if (k === 3) put(z, z + RD) }); return l }
// 벽 너머로 걸어갈 때 먼저 들를 곳: 가까운 문이나 빈 곳의 앞, 그다음 건너편
function gapWay(x, z, tx, tz) {
  const S = H.segs?.[H.fl]; if (!S?.length) return [tx, tz]; const s = Math.sign(tx - x), p = H.p[H.fl]; if (!s) return [tx, tz];
  for (const c of s > 0 ? [0, 1, 2] : [2, 1, 0]) {
    const w = RX0 + RW * (c + 1); if ((w - x) * s < -.55 || (tx - w) * s <= 0) continue; const l = S.filter(q => q[0] === w), at = Math.abs(tx - x) < .01 ? z : z + (tz - z) * clamp((w - x) / (tx - x), 0, 1); if (!l.some(q => at > q[1] - .55 && at < q[2] + .55)) continue;
    let a = RZ0, b = null; for (const [n, m] of [...l.map(q => [q[1], q[2]]), [RZ0 + RD * Math.min(p[c], p[c + 1]), 0]]) { if (n - a > 1.6) { const h = clamp(at, a + .8, n - .8); if (b === null || Math.abs(h - z) < Math.abs(b - z)) b = h } a = m } if (b === null) return [tx, tz];
    return Math.abs(z - b) < .3 ? [w + s * 1.1, b] : [Math.abs(x - w) < .9 ? x : w - s * .9, b];
  } return [tx, tz];
}
function gapStop(o, r) { for (const [x, a, b] of H.segs?.[H.fl] || []) { const dx = o.x - x, m = (a + b) / 2, dz = o.z - m, p = r + .15 - Math.abs(dx), q = r + (b - a) / 2 - Math.abs(dz); if (p > 0 && q > 0) p < q ? o.x += (dx < 0 ? -1 : 1) * p : o.z += (dz < 0 ? -1 : 1) * q } }
const inHome = (x, z, ps, pb, pf) => H.p ? clampIn(H.p[H.fl], x, z, ps, pb, pf) : [clamp(x, -17.2, 17.2), clamp(z, -3.2, 3.6)]; // 달나라(mini.js)에는 방 모양이 없다
const runOk = p => { const on = p.map((d, c) => d ? c : -1).filter(c => c >= 0); return !on.length || on.at(-1) - on[0] === on.length - 1 }; // 옆으로 끊기지 않고 이어졌는지
// 저장된 집을 확인해서 지금 모양으로 바꾼다. 다른 기기에서 온 값도 여기를 지난다
function normL(L) {
  const n = (v, m, d = 0) => Number.isInteger(v) && v >= 0 && v < m ? v : d, old = L.v !== 2, rd = (v, m) => Number.isInteger(v) && v >= 0 && v <= m ? v : 0;
  let p = old ? [[1, 1, 1, 1], [0, 0, 0, 0]] : [0, 1].map(k => [0, 1, 2, 3].map(c => rd(L.p?.[k]?.[c], RMAX))); if (!p[0].some(Boolean) || !runOk(p[0])) p[0] = p[0].map(d => d || 1); if (!runOk(p[1])) p[1] = p[1].map(d => d || 1);
  const w = Array.from({ length: 8 }, (_, i) => n(L.w?.[i], WALLS.length, i < 4 ? 0 : n(L.w?.[i - 4], WALLS.length))), f = []; for (let i = 0; i < 24; i++) f[i] = n(L.f?.[i], FLOORS.length, i >= 4 ? f[i % 12 >= 4 ? i - 4 : i - 12] : 0);
  const g = [0, 1].map(k => Array.from({ length: 9 }, (_, i) => n(L.g?.[k]?.[i], i < 3 ? 4 : 3, i < 3 ? 1 : 0))), cnt = [0, 0], items = [];
  for (const i of [...(Array.isArray(L.items) ? L.items : []), ...(old ? WINS0 : [])]) {
    if (!Array.isArray(i) || !Object.hasOwn(FURN, i[0]) || !i.slice(1, 4).every(Number.isFinite)) continue; const fl = i[6] === 1 && p[1].some(Boolean) ? 1 : 0, hang = HANG.has(i[0]); if (cnt[fl]++ >= ITEMMAX + 3) continue;
    let [, x, z] = i; if (hang) { x = clampIn(p[fl], x, 0, .4)[0]; z = clamp(z, .8, 5.3) } else if (old) { x = clamp(x, -17.4, 17.4); z = clamp(z, -3.5, 3.4) } else [x, z] = clampIn(p[fl], x, z, .6, .5, .8); items.push([i[0], x, z, i[3], n(i[4], FCOL.length), n(i[5], SIZE.length, 1), fl]);
  }
  if (p[1].some(Boolean)) for (const [t, fl] of [['stairs', 0], ['stairdn', 1]]) if (!items.some(i => i[0] === t && i[6] === fl)) { const c = p[fl].findIndex(Boolean); items.push([t, colX(c), 1, 0, 2, 1, fl]) }
  const o = [OROOF, OWALL, ODOOR, OMAIL, OFENCE, OYARD, OYARD].map((l, i) => n(L.o?.[i], l.length)), st = (Array.isArray(L.st) ? L.st : []).filter(i => Array.isArray(i) && Object.hasOwn(FURN, i[0])).slice(0, 30).map(i => [i[0], n(i[1], FCOL.length), n(i[2], SIZE.length, 1), clamp(i[3] | 0, 1, 99)]), ht = n(L.ht, 1e5);
  return { v: 2, p, w, f, g, items, o, st, ht };
}

/* ---------- 벽에 거는 것, 계단, 새 가구 ---------- */
const clothM = (g, c, w, h, y) => { for (const s of [-1, 1]) add(g, rbox(.55, h, .16, .08), c, s * w, y, .16) };
const artTex = () => canvasTex(300, 210, (c, w, h) => { c.fillStyle = '#bfe9ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fd68a'; c.fillRect(0, 150, w, 60); c.fillStyle = '#ffd93b'; c.beginPath(); c.arc(240, 48, 26, 0, 7); c.fill(); c.fillStyle = '#fff0c9'; c.fillRect(80, 95, 90, 75); c.fillStyle = '#ff5a48'; c.beginPath(); c.moveTo(66, 98); c.lineTo(125, 48); c.lineTo(184, 98); c.fill(); c.fillStyle = '#3f7df0'; c.fillRect(112, 125, 26, 45) });
const HANGF = {
  window: ['창문', 1.3, (g, c) => { add(g, rbox(2.3, 1.9, .2, .1), W); add(g, rbox(1.95, 1.55, .12, .05), mat('#8edcff', { emissive: '#7fd6f7', emissiveIntensity: .5 }), 0, 0, .06); add(g, ball(.3), mat('#fff'), -.3, .2, .13, { s: [1.3, .7, .2], flat: 1 }); add(g, rbox(.1, 1.55, .1, .03), W, 0, 0, .13); clothM(g, c, 1.15, 2.1, -.05) }],
  roundwin: ['둥근 창문', 1, (g, c) => { add(g, cyl(.95, .95, .12, 36), mat('#8edcff', { emissive: '#7fd6f7', emissiveIntensity: .5 }), 0, 0, .02, { r: [1.57, 0, 0], flat: 1 }); add(g, torus(.95, .13), c, 0, 0, .06); add(g, rbox(1.8, .09, .1, .03), c, 0, 0, .1); add(g, rbox(.09, 1.8, .1, .03), c, 0, 0, .1) }],
  frame: ['내 그림 액자', 1.4, (g, c) => { add(g, rbox(2.7, 2, .2, .1), c); g.userData.pic = add(g, new T.PlaneGeometry(2.35, 1.65), G('artm', () => texMat(artTex())), 0, 0, .12, { flat: 1 }) }],
  wallclock: ['벽시계', .8, (g, c) => { add(g, cyl(.8, .8, .16, 36), c, 0, 0, .02, { r: [1.57, 0, 0] }); add(g, cyl(.66, .66, .18, 36), W, 0, 0, .03, { r: [1.57, 0, 0], flat: 1 }); for (let i = 0; i < 12; i++) add(g, ball(i % 3 ? .035 : .06, 8), K, Math.sin(i * .5236) * .55, Math.cos(i * .5236) * .55, .13, { flat: 1 }); const hd = [[.3, .09], [.47, .06]].map(([l, w]) => { const q = grp(g, 0, 0, .15); add(q, rbox(w, l, .04, .01), K, 0, l / 2, 0, { flat: 1 }); return q }); add(g, ball(.07, 10), '#ff5a48', 0, 0, .17, { flat: 1 }); g.userData.clock = () => { const d = new Date(), m = d.getMinutes(); hd[1].rotation.z = -m / 60 * 6.2832; hd[0].rotation.z = -(d.getHours() % 12 + m / 60) / 12 * 6.2832 }; g.userData.clock() }],
  wallshelf: ['벽 선반', 1.2, (g, c) => { add(g, rbox(2.3, .14, .6, .05), c, 0, -.3, .3); for (const s of [-.8, .8]) add(g, rbox(.1, .35, .4, .03), wood2, s, -.5, .2); ['#ff5a48', '#58a6ff', '#ffc52e', '#5ccf76'].forEach((q, i) => add(g, rbox(.17, .6 + i % 2 * .12, .36, .03), q, -.9 + i * .2, .08 + i % 2 * .06, .3)); add(g, ball(.2), '#d79a63', .35, 0, .3); add(g, ball(.17), '#d79a63', .35, .3, .3); for (const s of [-1, 1]) add(g, ball(.07), '#d79a63', .35 + s * .13, .44, .3); add(g, cyl(.14, .1, .22), '#ff9cc6', .85, -.12, .3); add(g, ball(.2), '#5cc979', .85, .12, .3) }],
  flags: ['깃발 줄', 1.6, (g, c) => { const y = x => .22 * x * x / 2.2 - .3; for (let i = 0; i < 7; i++) { const x = (i - 3) * .56; add(g, G('flg', () => new T.CylinderGeometry(.26, .01, .5, 3)), [c, '#ffd93b', W, '#58a6ff'][i % 4], x, y(x) - .25, .06, { s: [1, 1, .18], flat: 1 }) } for (let i = -5; i < 5; i++) { const a = i * .36, b = a + .36; add(g, rbox(.4, .05, .05, .02), W, (a + b) / 2, (y(a) + y(b)) / 2, .05, { r: [0, 0, Math.atan2(y(b) - y(a), .36)], flat: 1 }) } }],
  starlight: ['별 전등', .8, (g, c) => { const q = c === W ? '#ffd93b' : c; add(g, starGeo(.75, .22), glow(q, .75), 0, 0, .15, { r: [0, 1.57, 0], flat: 1 }); for (const [x, y] of [[-.85, .6], [.85, .55], [.75, -.65]]) add(g, starGeo(.2, .08), glow('#fff2b8', .9), x, y, .1, { r: [0, 1.57, 0], flat: 1 }) }],
  wallbow: ['무지개 장식', 1.2, (g, c) => { ['#ff5a48', '#ff9a3d', '#ffd93b', '#5ccf76', '#58a6ff'].forEach((q, i) => add(g, torus(1.15 - i * .17, .09, Math.PI), q, 0, -.45, .1)); for (const s of [-1, 1]) for (const [x, y, r] of [[0, 0, .28], [.25, -.05, .2], [-.25, -.05, .2]]) add(g, ball(r, 14), W, s * .82 + x, -.5 + y, .18) }],
  dinopic: ['공룡 그림', 1.1, (g, c) => { add(g, rbox(2, 2, .18, .1), c); add(g, rbox(1.7, 1.7, .1, .03), '#fff6dc', 0, 0, .08, { flat: 1 }); const d = grp(g, -.1, -.5, .16); d.scale.set(.1, .1, .02); const o = makeBrachio('#6fd38a'); o.g.rotation.y = 1.57; d.add(o.g); d.scale.setScalar(.14); d.scale.z = .03 }]
};
const HANG = new Set(Object.keys(HANGF)); Object.assign(FURN, HANGF);
Object.assign(FURN, {
  screen: ['칸막이', 1.3, (g, c) => { for (let i = -1; i < 2; i++) { const q = grp(g, i * 1.02, 0, i % 2 ? .12 : -.12); q.rotation.y = i % 2 ? .24 * i : 0; add(q, rbox(1.02, 2.5, .12, .06), c, 0, 1.35); add(q, rbox(.78, 1.9, .14, .04), W, 0, 1.5); add(q, starGeo(.22, .1), '#ffd93b', 0, 1.7, .06, { r: [0, 1.57, 0], flat: 1 }); for (const s of [-.4, .4]) add(q, rbox(.1, .2, .2, .03), wood2, s, .1) } }],
  carpet: ['네모 깔개', 0, (g, c) => { add(g, rbox(4.6, .06, 3.2, .03), c, 0, .03); add(g, rbox(4, .07, 2.6, .03), W, 0, .035); add(g, rbox(3.5, .08, 2.1, .03), c, 0, .04); for (let i = -2; i < 3; i++) add(g, cyl(.22, .22, .09, 20), i % 2 ? '#ffd93b' : W, i * .7, .045, 0, { flat: 1 }) }],
  starrug: ['별 깔개', 0, (g, c) => { add(g, starGeo(2.4, .05), c, 0, .03, 0, { r: [0, 0, 1.57], flat: 1 }); add(g, cyl(.95, .95, .07, 36), W, 0, .035, 0, { flat: 1 }); add(g, cyl(.6, .6, .08, 30), c, 0, .04, 0, { flat: 1 }) }],
  bearrug: ['곰 깔개', 0, (g, c) => { const q = c === W ? '#d79a63' : c; add(g, cyl(1.7, 1.7, .05, 40), q, 0, .03, 0, { flat: 1 }); for (const s of [-1, 1]) { add(g, cyl(.6, .6, .05, 28), q, s * 1.25, .028, -1.3, { flat: 1 }); add(g, cyl(.33, .33, .06, 24), '#fff0d0', s * 1.25, .03, -1.3, { flat: 1 }); add(g, cyl(.16, .16, .08, 16), K, s * .6, .04, -.35, { flat: 1 }) } add(g, cyl(.75, .75, .07, 32), '#fff0d0', 0, .035, .45, { flat: 1 }); add(g, cyl(.2, .2, .09, 20), K, 0, .045, .2, { flat: 1 }) }],
  cake: ['케이크', .5, (g, c) => { add(g, cyl(.62, .55, .07, 30), W, 0, .04); add(g, cyl(.5, .5, .36, 30), c, 0, .26); add(g, cyl(.52, .52, .1, 30), W, 0, .46); for (let i = 0; i < 6; i++) add(g, ball(.08, 10), '#ff4b5e', Math.cos(i * 1.047) * .38, .55, Math.sin(i * 1.047) * .38); add(g, cyl(.035, .035, .28, 8), '#58a6ff', 0, .64); g.userData.fire = add(g, ball(.07, 10), glow('#ffb01f', 1), 0, .84, 0, { s: [.8, 1.4, .8], flat: 1 }) }],
  radio: ['라디오', .6, (g, c) => { add(g, rbox(1.15, .75, .45, .14), c, 0, .4); for (const s of [-1, 1]) { add(g, cyl(.22, .22, .06, 24), '#3d4260', s * .3, .36, .23, { r: [1.57, 0, 0], flat: 1 }); add(g, cyl(.1, .1, .07, 16), W, s * .3, .36, .24, { r: [1.57, 0, 0], flat: 1 }) } add(g, rbox(.5, .09, .05, .02), '#ffd93b', 0, .66, .23, { flat: 1 }); add(g, cyl(.02, .02, .6, 6), '#8b93b8', .4, 1, -.1, { r: [0, 0, -.4] }) }],
  toybox: ['장난감 상자', 1, (g, c) => { add(g, rbox(2, 1, 1.2, .12), c, 0, .55); add(g, rbox(2.1, .16, 1.3, .06), W, 0, 1.08); add(g, rbox(2, 1, .12, .05), c, 0, 1.55, -.6, { r: [-.2, 0, 0] }); add(g, ball(.34), '#ff5a48', -.5, 1.25, .05); add(g, rbox(.5, .5, .5, .06), '#58a6ff', .15, 1.25, .1, { r: [.3, .5, .1] }); add(g, ball(.26), '#ffd93b', .62, 1.25, .1); add(g, starGeo(.24, .1), '#ffd93b', 0, .6, .64, { r: [0, 1.57, 0], flat: 1 }) }],
  stairs: ['계단', 1.6, (g, c) => { for (let i = 0; i < 8; i++) { const h = (i + 1) * .5; add(g, rbox(.48, h, 1.5, .05), wood, -1.7 + i * .46, h / 2); add(g, rbox(.5, .1, 1.56, .04), c, -1.7 + i * .46, h + .03) } for (const z of [-.76, .76]) { add(g, cyl(.07, .07, 5.1, 10), W, 0, 3.35, z, { r: [0, 0, -.826] }); for (let i = 0; i < 8; i += 2) add(g, cyl(.045, .045, 1, 8), W, -1.7 + i * .46, (i + 1) * .5 + .55, z) } }, 1],
  stairdn: ['계단', 1.5, (g, c) => { add(g, rbox(3.3, .06, 1.7, .02), '#3d3450', 0, .03, 0, { flat: 1 }); for (let i = 0; i < 5; i++) add(g, rbox(.5, .05, 1.4, .02), ['#f0c48f', '#cf9d6b', '#a57a55', '#7c5c48', '#5b4642'][i], -1.25 + i * .56, .075, 0, { flat: 1 }); for (const z of [-.9, .9]) { add(g, cyl(.06, .06, 3.3, 10), c, .1, 1.15, z, { r: [0, 0, 1.57] }); for (let i = 0; i < 5; i++) add(g, cyl(.05, .05, 1.1, 8), W, -1.45 + i * .78, .58, z) } add(g, cyl(.06, .06, 1.8, 10), c, 1.68, 1.15, 0, { r: [1.57, 0, 0] }) }, 1]
});
// 작은 것은 탁자나 책장 위에 올라간다. [윗면 높이, 가로 반, 세로 반]
const TOPH = { table: [1.38, 1.15, 1.15], desk: [1.44, 1.3, .62], orangetable: [1.34, 1.1, 1.1], bed: [1.12, 1, 1.7], sofa: [1.18, 1.25, .7], peachsofa: [1.1, 1.15, .6], shelf: [3.35, 1, .45], drum: [1.38, .75, .75], stove: [1.69, 1.8, .65], chair: [.9, .5, .45], logseat: [.9, .6, .6], fridge: [3.95, .9, .65], wardrobe: [4.17, 1.2, .65], piano: [2.4, 1.5, .5] };
const canColor = t => /\bc\b/.test(FURN[t][2].toString().replace(/^[^>]*>/, '')); // 색을 바꿀 수 있게 만든 가구인지
const isSmall = t => ['teddy', 'dinotoy', 'rextoy', 'cartoy', 'robottoy', 'plant', 'lamp', 'balloon', 'pearlamp', 'cherryclock', 'pumplamp', 'cake', 'radio'].includes(t) || /^nb/.test(t);
const wallMat = k => G('wm' + k, () => texMat(wallTex(WALLS[k]))), floorMat = k => G('fm' + k, () => texMat(floorTex(FLOORS[k])));
function makeHome(guest, keep) { // guest: 처음 놓을 가구, keep: 바뀐 가구를 적어 두는 일(없으면 구경만 하는 집)
  const sc = new T.Scene(), H = { sc, all: [], items: [], steps: [], picks: [], fl: 0, rooms: [grp(sc), grp(sc)], mine: !guest || !!keep };
  // 방 모양 그리기
  H.build = () => {
    for (const fl of [0, 1]) {
      const R = H.rooms[fl], p = H.L.p[fl]; R.clear(); for (let c = 0; c < 4; c++) {
        for (let r = 0; r < p[c]; r++) { add(R, rbox(9.4, .8, r ? 8.8 : 9, .2), '#e8c08e', colX(c), -.46, rowZ(r) + (r ? .2 : .1)); add(R, G('flp', () => new T.PlaneGeometry(RW, RD)), floorMat(H.L.f[fl * 12 + r * 4 + c]), colX(c), .05, rowZ(r), { r: [-Math.PI / 2, 0, 0], flat: 1 }) }
        if (p[c]) { add(R, G('wlp', () => new T.PlaneGeometry(9, 5.8)), wallMat(H.L.w[fl * 4 + c]), colX(c), 2.9, -3.95, { flat: 1 }); add(R, rbox(9, .45, .16, .06), W, colX(c), .25, -3.88); add(R, rbox(9.1, .3, .4, .1), W, colX(c), 5.85, -3.85) }
      }
      for (let c = 0; c <= 4; c++) { const a = p[c - 1] || 0, b = p[c] || 0, x = RX0 + RW * c, lo = Math.min(a, b), hi = Math.max(a, b); if (!hi) continue; const wm = G('gapwall', () => new T.MeshStandardMaterial({ color: '#fff4dd', roughness: .75, transparent: true }));
        // 방 사이 벽은 끝까지 잇고, 문 자리에는 위쪽 벽과 문틀, 벽에 붙여 열어 둔 문짝을 단다
        if (c && lo) { for (const [q, z0, z1] of gapSegs(p, H.L.g[fl])) if (q === x) add(R, rbox(.3, 5.9, z1 - z0, .05), wm, x, 2.95, (z0 + z1) / 2); gapKinds(p, H.L.g[fl], c - 1).forEach((k, r) => { if (k !== 2) return; const z = RZ0 + RD * r, [d0, d1] = DOOR, m = z + (d0 + d1) / 2, w = d1 - d0, F = '#c98a4b'; add(R, rbox(.3, 5.9 - DOORH, w, .05), wm, x, (5.9 + DOORH) / 2, m); for (const s of [-1, 1]) add(R, rbox(.56, DOORH + .2, .3, .08), F, x, DOORH / 2 + .1, m + s * w / 2); add(R, rbox(.56, .34, w + .3, .08), F, x, DOORH + .05, m); add(R, rbox(.16, DOORH - .25, w - .3, .06), '#58a6ff', x + .32, DOORH / 2, z + d0 - w / 2); add(R, ball(.14, 12), '#ffc52e', x + .46, 2, z + d0 - w + .5) }) }
        // 바깥벽은 앞 끝까지 한 장으로 잇는다. 옆방보다 튀어나온 곳도 같다. 꾸밀 때는 wm이 비쳐서 가려진 방도 보인다
        const X = x + (a > b ? .1 : -.1), z0 = lo ? RZ0 + RD * lo : RZ0 - .1, len = RZ0 + RD * hi + .3 - z0, Z = z0 + len / 2; if (hi === lo) continue;
        add(R, rbox(.3, 5.9, len, .1), lo ? wm : '#fff4dd', X, 2.95, Z) }
    }
    H.p = H.L.p; H.segs = H.p.map((p, i) => gapSegs(p, H.L.g[i])); H.deep = H.p.map(p => Math.max(...p)); H.box = H.p.map(p => { const q = rectsOf(p); return q.length ? { x0: Math.min(...q.map(r => r.x0)), x1: Math.max(...q.map(r => r.x1)), z1: Math.max(...q.map(r => r.z1)) } : null });
  };
  H.data = () => { const r = n => +n.toFixed(2); return { ...H.L, items: H.all.map(o => { const l = [o.t, r(o.x), r(o.hang ? o.y : o.z), r(o.r), o.c]; if (o.s !== 1 || o.fl) l.push(o.s); if (o.fl) l.push(1); return l }) } };
  H.save = () => { if (guest && !keep) return; H.L = H.data(); keep ? keep(H.L) : homeSave(H.L) };
  const sift = () => { H.items = H.all.filter(o => o.fl === H.fl); H.picks = H.items.map(o => o.g); for (const o of H.all) o.g.visible = o.fl === H.fl };
  H.add = ([t, x, z, r = 0, c = 0, s = 1, fl = 0]) => { const hang = HANG.has(t), o = { t, x, z: hang ? WALLZ : z, y: hang ? z : 0, r: hang ? 0 : r, c, s, fl, hang }; o.g = grp(sc); H.all.push(o); H.make(o); sift(); return o };
  H.make = o => { if (o.m) o.g.remove(o.m); o.m = makeFurn(o.t, FCOL[o.c]); o.rad = FURN[o.t][1] * SIZE[o.s]; o.g.add(o.m); o.g.scale.setScalar(SIZE[o.s]); o.g.userData.item = o; if (o.m.userData.pic && H.art) o.m.userData.pic.material = H.art; H.put(o) };
  // 자리에 놓기: 작은 것은 아래에 탁자가 있으면 그 위로 올라간다
  H.put = o => {
    if (!o.hang) { o.on = null; o.y = 0; if (isSmall(o.t)) for (const q of H.all) { const t = q.fl === o.fl && q !== o && TOPH[q.t]; if (!t) continue; const k = SIZE[q.s], dx = o.x - q.x, dz = o.z - q.z, a = dx * Math.cos(q.r) - dz * Math.sin(q.r), b = dx * Math.sin(q.r) + dz * Math.cos(q.r); if (Math.abs(a) < t[1] * k && Math.abs(b) < t[2] * k && t[0] * k > o.y) { o.y = t[0] * k; o.on = q } } }
    o.g.position.set(o.x, o.hang ? o.y : .06 + o.y, o.z); o.g.rotation.y = o.r;
  };
  H.settle = () => H.all.forEach(H.put);
  H.del = o => { sc.remove(o.g); H.all.splice(H.all.indexOf(o), 1); sift(); H.settle() };
  H.go = fl => { H.fl = H.p[1].some(Boolean) ? fl : 0; H.rooms.forEach((g, i) => g.visible = i === H.fl); sift(); sc.background.set(H.fl ? '#bfe3ff' : '#f7d9b0') };
  H.open = L => { H.L = normL(JSON.parse(JSON.stringify(L))); for (const o of H.all) sc.remove(o.g); H.all = []; H.build(); H.L.items.forEach(H.add); H.settle(); H.go(H.fl) };
  // 가까운 빈자리 찾기
  H.free = (t, x, z, fl = H.fl) => {
    const rad = FURN[t][1], hang = HANG.has(t); let b = [x, z], bd = 1e9; for (const q of rectsOf(H.p[fl])) for (let i = q.x0 + Math.max(.8, rad); i <= q.x1 - Math.max(.8, rad) + .01; i += .6) for (let j = hang ? 1.6 : RZ0 + .6 + Math.min(1.4, rad); j <= (hang ? 4.6 : q.z1 - .7 - Math.min(1.2, rad)); j += .6) {
      let c = Math.hypot(i - x, (j - z) * (hang ? .6 : 1)); if (rad) for (const o of H.all) if (o.fl === fl && o.hang === hang && o.rad) { const d = Math.hypot(i - o.x, j - (hang ? o.y : o.z)), e = (rad + o.rad) * .85; if (d < e) c += 12 + (e - d) * 20 } if (c < bd) { bd = c; b = [i, j] }
    } return b;
  };
  H.hang = u => { if (!u) return; new T.TextureLoader().load(u, t => { t.colorSpace = T.SRGBColorSpace; H.art = new T.MeshBasicMaterial({ map: t }); for (const o of H.all) if (o.m.userData.pic) o.m.userData.pic.material = H.art }) };
  sc.background = new T.Color('#f7d9b0'); H.open(guest || homeLoad()); if (!guest) H.hang(load('art', null));
  H.sel = add(sc, torus(1, .07), mat('#ff5a48', { emissive: '#ff5a48', emissiveIntensity: .5 }), 0, .15, 0, { r: [Math.PI / 2, 0, 0], flat: 1 }); H.sel.visible = false;
  let tick = 0; H.steps.push(dt => { const min = (tick += dt) > 15; if (min) tick = 0; for (const o of H.items) { if (o.sing > 0) { o.sing -= dt; o.m.rotation.z = o.sing > 0 ? Math.sin(tick * 12) * .09 : 0 } o.m.userData.robot?.step(dt); if (min) o.m.userData.clock?.() } });
  return H;
}

/* 옷 갈아입는 무대 */
function makeStage() {
  const sc = new T.Scene(); sc.background = canvasTex(8, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffc2d9'); g.addColorStop(1, '#ffe7c2'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
  add(sc, cyl(40, 40, .2, 60), '#ffb9a3', 0, -.55, 0, { flat: 1 }); add(sc, cyl(2.1, 2.3, .45, 50), '#fff', 0, -.23); add(sc, cyl(1.85, 1.85, .06, 50), '#ff86b5', 0, .01);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(sc, ball(.12), mat('#ffe28a', { emissive: '#ffc52e', emissiveIntensity: .8 }), Math.cos(a) * 2.2, -.15, Math.sin(a) * 2.2, { flat: 1 }) }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) add(sc, cyl(.42, .5, 9, 16), i % 2 ? '#e8486a' : '#f56a86', s * (3.4 + i * .75), 3.6, -3.2 + Math.abs(i % 2) * .2);
  return sc;
}
