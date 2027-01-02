// 현관: 일층 바깥벽 어디로든 옮기고, 그 문으로 걸어 나간다. 벽 모양은 walls.js, 꾸미기 화면은 deco.js
/* 현관의 자리 L.en은 글자 하나와 번호: f3 앞벽의 왼쪽에서 네 번째 칸, b3 뒷벽, s12 옆벽(walls.js의 바깥벽 창문 ow와 같은 번호: 줄 * 9 + 칸).
   en이 없거나 그 벽이 없어지면 처음 자리(앞벽 한가운데)라서 현관이 없는 집은 없다. 1.155.0까지의 기기는 en을 모르므로, 거기서 꾸미고 저장하면 처음 자리로 돌아간다 */
(() => {
share({ entryMid, entryOk, entryBuild, entryStep, entrySpot, entryNear, entryTap, entryPush, entryGap, entryKeep, entryDown, entryMove, entryUp, entryMarks, entryOf });
const first = p => 'f' + ((p[2] ? 2 : p.findIndex(Boolean)) * 3 + 1), part = k => [k[0], +k.slice(1)];
function entryOk(k, p) { if (typeof k !== 'string' || !/^[fbs]\d{1,2}$/.test(k)) return false; const [w, n] = part(k); return w === 's' ? n < 5 * WZ && outSide(p, n) : n < WNX && p[n / 3 | 0] > 0 }
const outSide = (p, n) => { const b = n / WZ | 0, r = n % WZ; return tileOn(p, b * 3 - 1, r) !== tileOn(p, b * 3, r) };
// 문의 자리 { x, z, n: 집 안쪽으로 향하는 쪽 }
function at(k, p) { const [w, n] = part(k); if (w === 's') { const b = n / WZ | 0, r = n % WZ, s = tileOn(p, b * 3, r) ? 1 : -1; return { x: RX0 + RW * b + s * .05, z: RZ0 + TD * (r + .5), n: [s, 0] } } const x = RX0 + TW * (n + .5); return w === 'f' ? { x, z: RZ0 + RD * p[n / 3 | 0] - .05, n: [0, -1] } : { x, z: -3.9, n: [0, 1] } }
const all = p => { const l = []; for (let i = 0; i < WNX; i++) l.push('f' + i, 'b' + i); for (let i = 0; i < 5 * WZ; i++) l.push('s' + i); return l.filter(k => entryOk(k, p)) };
// 문에서 본 자리: v는 문에서 집 안으로 들어온 만큼, u는 옆으로
const uv = (d, x, z) => { const a = x - d.x, b = z - d.z; return [a * d.n[1] - b * d.n[0], a * d.n[0] + b * d.n[1]] }, xz = (d, u, v) => [d.x + d.n[0] * v + d.n[1] * u, d.z + d.n[1] * v - d.n[0] * u];

function entryOf(L) { return entryOk(L.en, L.p[0]) ? L.en : first(L.p[0]) }
function entryMid(L) { const [w, n] = part(entryOf(L)); return w === 'f' && n % 3 === 1 ? n / 3 | 0 : -1 } // 현관이 앞벽 한가운데에 있는 방. 없으면 -1

/* ---------- 그리기 ---------- */
const matTex = () => canvasTex(192, 128, (c, w, h) => { c.fillStyle = '#3fb765'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8f5df'; c.lineWidth = 8; c.setLineDash([16, 10]); c.strokeRect(11, 11, w - 22, h - 22); c.setLineDash([]); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(96, 104); c.lineTo(52, 62); c.lineTo(80, 62); c.lineTo(80, 26); c.lineTo(112, 26); c.lineTo(112, 62); c.lineTo(140, 62); c.fill() });
function makeEntry(q) { // +z가 집 안쪽
  const g = new T.Group(), up = g.userData.up = grp(g), leaf = g.userData.leaf = grp(up, -1.2, 0, .1);
  add(up, rbox(3, 4.7, .2, .1), '#c98a4b', 0, 2.35, .06, { flat: 1 }); add(up, rbox(2.4, 4.3, .2, .08), glow('#dff6ff', .5), 0, 2.15, .08, { flat: 1 });
  add(leaf, rbox(2.4, 4.3, .24, .08), q, 1.2, 2.15, 0, { flat: 1 }); add(leaf, rbox(1.4, 1.3, .28, .08), '#bfe3ff', 1.2, 3.1, 0, { flat: 1 }); add(leaf, ball(.16, 12), '#ffc52e', 2.05, 1.95, .18, { flat: 1 });
  add(g, rbox(2.5, .1, 1.5, .04), '#2f9a53', 0, .11, 1.25, { flat: 1 }); add(g, G('enm', () => new T.PlaneGeometry(2.4, 1.4)), G('enmt', () => texMat(matTex())), 0, .175, 1.25, { r: [-Math.PI / 2, 0, Math.PI], flat: 1 }); return g;
}
// 집을 그릴 때마다(house.js의 H.build) 문을 다시 단다
function entryBuild(h) {
  const p = h.L.p[0]; if (!entryOk(h.L.en, p)) delete h.L.en; const k = h.L.en || first(p), d = at(k, p), g = makeEntry(ODOOR[h.L.o?.[2]] || '#58a6ff'), was = h.door; g.position.set(d.x, 0, d.z); g.rotation.y = Math.atan2(...d.n); if (k !== first(p)) g.userData.up.scale.x = .93;
  if (was) g.parent === was.g.parent || was.g.parent?.remove(was.g); h.rooms[0].add(g); h.door = { k, ...d, g, obj: g, t: '', push: 0, open: 0 };
}
// 벽이 숨거나 낮아지면 문도 문턱만 남기고 낮춘다. 바닥의 초록 깔개는 어느 쪽에서 봐도 남아서 문을 찾을 수 있다
function entryStep(h, dt) {
  const d = h.door; if (!d || h.fl) return; const up = d.g.userData.up, leaf = d.g.userData.leaf, side = d.n[0]; let q = 1;
  if (side) q = h.wallG[0].children.find(g => g.userData.dir && Math.abs(g.position.x - d.x) < .5 && Math.abs(g.position.z - d.z) <= g.userData.half + .05)?.scale.y ?? 1; else if ((cam.position.z - d.z) * d.n[1] < .3) q = .05;
  up.scale.y = side ? q : lerp(up.scale.y, q, Math.min(1, dt * 12)); const o = Math.max(d.open, Math.min(1, d.push * .9)); leaf.rotation.y = lerp(leaf.rotation.y, -1.8 * o, Math.min(1, dt * 12));
}

/* ---------- 드나들기 ---------- */
const blocked = (x, z) => H.items.some(o => !o.hang && o.rad && !o.y && Math.hypot(o.x - x, o.z - z) < o.rad * .72 + .3);
// 문 바로 안쪽에 서는 자리. 가구가 있으면 가까운 빈 곳. 집에 들어올 때와 문으로 갈 때 쓴다
function entrySpot(v = 1.9) { const d = H.door; if (!d) return inHome(4.6, 2.2); const l = []; for (const a of [v, v + .8, 1.1, v + 1.6]) for (const u of [0, .8, -.8, 1.6, -1.6, 2.6, -2.6]) { const [x, z] = xz(d, u, a), q = inHome(x, z); if (Math.hypot(q[0] - x, q[1] - z) < .05 && wallFree(x, z, ...xz(d, 0, .6), H.segs?.[0] || [])) l.push([x, z]) } return l.find(q => !blocked(...q)) || l[0] || inHome(...xz(d, 0, v)) }
const here = () => mode === 'home' && H.door && !H.fl && !edit;
// 가까이 가면 뜨는 나가기 단추(joy.js)
function entryNear() { if (!here()) return null; const d = H.door, [u, v] = uv(d, P.x, P.z), q = Math.hypot(Math.max(0, Math.abs(u) - .7), Math.max(0, v - 1.5)); return q < 2 && wallFree(P.x, P.z, ...xz(d, 0, .6), H.segs?.[0] || []) ? { d: q, key: d, name: '현관', v: '나가기', i: 'exit', run: leave } : null }
// 문이나 깔개를 콕 눌렀을 때(main.js의 tapDo. ray는 이미 맞춰져 있다)
function entryTap() { if (!here() || !ray.intersectObject(H.door.g, true)[0]) return false; snd.tap(); if (entryNear()) leave(); else go(...entrySpot(1.3), { run: leave, r: .8 }); return true }
// 문 쪽으로 계속 걸으면 문이 열리면서 나간다. 지나가다 스친 것은 문만 살짝 열렸다 닫힌다
function entryPush(dt) {
  const d = H.door; if (!d) return; let on = 0; if (JOY.on && here() && !busy && !P.ride) { const [u, v] = uv(d, P.x, P.z), a = homeYaw(), s = Math.sin(a), c = Math.cos(a), x = JOY.x * c + JOY.y * s, z = JOY.y * c - JOY.x * s; on = Math.abs(u) < 1 && v < 1.2 && -(x * d.n[0] + z * d.n[1]) > .8 }
  d.push = on ? d.push + dt / .7 : Math.max(0, d.push - dt * 3); if (d.push >= 1) leave();
}
function leave() {
  const d = H.door; if (busy || !d) return; JOY.end(); P.tx = null; P.act = null; d.push = 0; snd.door(); const a = [P.x, P.z], b = xz(d, 0, 1.1), c = xz(d, 0, -1.1), L = Math.hypot(a[0] - b[0], a[1] - b[1]), w = (p, q, e) => { P.x = lerp(p[0], q[0], e); P.z = lerp(p[1], q[1], e); const t = Math.atan2(q[0] - p[0], q[1] - p[1]) - P.h; P.h += Math.atan2(Math.sin(t), Math.cos(t)) * .25; kid.g.rotation.y = P.h };
  chain([Math.max(.05, L / 5), e => { d.open = Math.min(1, e * 1.3); if (L > .1) w(a, b, e) }], [.6, e => { d.open = 1; w(b, c, e) }], [.01, e => { if (e === 1 && !d.out) { d.out = 1; exitHouse() } }], [.37, () => { }], [.01, () => { d.open = d.out = 0 }]);
}

/* ---------- 문 앞 비워 두기 ---------- */
const DW = 1.1, DV = 1.9, hits = (d, x, z, r) => { const [u, v] = uv(d, x, z); return v > -1 && Math.hypot(Math.max(0, Math.abs(u) - DW), Math.max(0, v - DV)) < r };
const onWall = (k, o) => { const [w] = part(k), d = at(k, H.L.p[0]); return w === 'b' ? !o.w && Math.abs(o.x - d.x) < 1.4 + o.rad * .85 : w === 'f' ? o.w === 'f' && Math.abs(o.x - d.x) < 1.4 + o.rad * .85 : w === 's' && o.w === (d.n[0] > 0 ? 'l' : 'r') && Math.abs(o.x - d.x) < .5 && Math.abs(o.z - d.z) < 1.3 + o.rad * .85 };
// 새 물건의 빈자리를 찾을 때(H.free) 현관 자리인지
function entryGap(h, fl, hang, x, z, rad) { const d = !fl && h.door; return !!d && (hang ? d.k[0] === 'b' && Math.abs(x - d.x) < 1.4 + rad * .85 : hits(d, x, z, rad * .85)) }
// 가구를 문 앞에 내려놓으면 가장 가까운 옆자리로 비켜 놓는다. 비켰으면 참
function entryKeep(o) {
  const d = H.door; if (!d || o.fl || o.hang || !o.rad || o.y || !hits(d, o.x, o.z, o.rad * .85)) return false; const [u, v] = uv(d, o.x, o.z), r = o.rad * .85 + .02; let b = null, bd = 1e9;
  for (const [a, e] of [[DW + r, v], [-DW - r, v], [u, DV + r], [DW + r, DV + r], [-DW - r, DV + r]]) { const [x, z] = xz(d, a, e), q = clampIn(H.p[0], x, z, .6, .5 + Math.min(1, o.rad * .5), .8), c = Math.hypot(q[0] - o.x, q[1] - o.z); if (!hits(d, ...q, o.rad * .85) && c < bd) { bd = c; b = q } } if (!b) return false; [o.x, o.z] = b; return true;
}
// 옮길 수 있는 자리인지: 앞에 가구나 계단이 없고, 그 벽에 창문이나 벽걸이가 없어야 한다
function why(k) { const d = at(k, H.L.p[0]), [w, n] = part(k); if (w === 's' && H.ow[0][n]) return '창문이 있는 자리야! 다른 곳에 놓아 볼까?'; for (const o of H.all) if (!o.fl && o.rad && (o.hang ? onWall(k, o) : !o.y && hits(d, o.x, o.z, o.rad * .85))) return o.hang ? '벽에 물건이 걸려 있어! 다른 곳에 놓아 볼까?' : '가구가 있는 자리야! 다른 곳에 놓아 볼까?'; return '' }

/* ---------- 꾸미기: 벽 칸의 현관 도구 ---------- */
let ES = null; // 옮기는 중 { was: 되돌릴 기록, n: 옮겼는지, no: 못 놓는 까닭 }
function spot() { // 손가락이 가리키는 벽이나 바닥의 자리. 서 있는 벽을 누르면 그 벽
  ray.setFromCamera(ptr, cam); const h = ray.intersectObjects([...H.trim[0].filter(t => t.g.visible).map(t => t.g), ...H.wallG[0].children.filter(g => g.userData.dir), H.door.g], true)[0]; if (h) return [h.point.x, h.point.z]; const o = ray.ray.origin, v = ray.ray.direction; if (v.y > -.01) return null; const t = -o.y / v.y; return [o.x + v.x * t, o.z + v.z * t];
}
function aim(start) {
  const g = spot(); if (!g || !ES) return; let b = null, bd = start ? 3.4 : 6; for (const k of all(H.L.p[0])) { const d = at(k, H.L.p[0]), c = Math.hypot(d.x + d.n[0] * .6 - g[0], d.z + d.n[1] * .6 - g[1]); if (c < bd) { bd = c; b = k } }
  if (!b) return; if (b === H.door.k) return void (ES.no = ''); if ((ES.no = why(b))) return; b === first(H.L.p[0]) ? delete H.L.en : H.L.en = b; ES.n++; entryBuild(H); snd.tap(); burst(H.sc, H.door.x + H.door.n[0], 1.2, H.door.z + H.door.n[1], ['#3fb765', '#ffd93b', '#fff'], 8, 3); marksShow();
}
function entryDown() { ES = { was: JSON.stringify(H.data()), n: 0, k: H.door.k, no: '' }; aim(1) }
function entryMove() { aim() }
function entryUp(ok) { // 참이면 되돌리기에 넣을 것이 있다
  const s = ES; ES = null; if (!s) return null; if (!ok) { if (s.n) H.open(JSON.parse(s.was), 1); return null } if (H.door.k === s.k) { if (s.no) { snd.no(); talk(s.no) } return null } snd.star(); talk('현관을 여기로 옮겼어!'); return s.was;
}
// 놓을 수 있는 자리를 바닥에 초록 동그라미로 보여 준다
let dots = null; function entryMarks(g) { dots = grp(g); marksShow() }
function marksShow() { if (!dots) return; dots.clear(); for (const k of all(H.L.p[0])) if (k !== H.door.k && !why(k)) { const d = at(k, H.L.p[0]); add(dots, G('end', () => new T.CylinderGeometry(.55, .55, .1, 28)), G('endm', () => new T.MeshBasicMaterial({ color: '#3fb765', transparent: true, opacity: .75 })), d.x + d.n[0] * .8, .14, d.z + d.n[1] * .8, { flat: 1 }) } }
Object.assign(IC, { wentry: '<path d="M4 44V5h28v39z" fill="#c98a4b"/><path d="M9 10h18v34H9z" fill="#3fb765"/><path d="M13 14h10v9H13z" fill="#d8f5df"/><circle cx="23" cy="30" r="2" fill="#ffc52e"/><path d="M29 33l8-7v4h8v6h-8v4z" fill="#ff8a3d" stroke="#fff" stroke-width="1.500"/>' });
})();
