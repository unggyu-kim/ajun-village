// 장난감 기차: 별가게에서 사서 집에 놓으면 기차놀이를 한다. 손가락으로 그은 대로 기찻길이 놓이고, 손잡이를 밀어 달리고, 역에 세워서 손님을 태워 준다
(() => {
share({ openRail, railTidy });
/* 판은 가로 6칸 세로 4칸. 놓은 길은 집의 그 가구에 d 글자로 적는다: o(이어진 길)나 l(끝이 있는 길) + 지나는 칸 a~x + '.' + 칸마다 놓인 것 24글자 + 기차 칸 수.
   칸에 놓인 것: 길이 없는 칸은 RD의 번호, 길이 있는 칸은 1 터널, 2 역. 마지막으로 놓은 길은 S.nt.tr에도 두어서, 가구를 치웠다가 다시 놓아도 이어서 논다 */
const GX = 6, GZ = 4, N = GX * GZ, AZ = 'abcdefghijklmnopqrstuvwx', GAP = .72, TOP = .13;
const cx = i => i % GX - 2.5, cz = i => (i / GX | 0) - 1.5, touch = (a, b) => Math.abs(cx(a) - cx(b)) + Math.abs(cz(a) - cz(b)) === 1;
const write = q => (q.o ? 'o' : 'l') + q.p.map(i => AZ[i]).join('') + '.' + q.k.join('') + q.n;
function read(d) {
  const m = /^([ol])([a-x]{4,24})\.(\d{24})([1-4])$/.exec(d || ''); if (!m) return null; const p = [...m[2]].map(c => AZ.indexOf(c)), o = m[1] === 'o';
  if (new Set(p).size !== p.length || p.some((c, i) => i && !touch(c, p[i - 1])) || (o && !touch(p[0], p.at(-1)))) return null; return { o, p, k: [...m[3]].map(Number), n: +m[4] };
}
const RING = [0, 1, 2, 3, 4, 5, 11, 17, 23, 22, 21, 20, 19, 18, 12, 6], first = () => { const k = Array(N).fill(0); k[2] = k[21] = 2; k[7] = 1; k[9] = 2; k[14] = 4; k[16] = 5; return { o: 1, p: [...RING], k, n: 2 } };
function railTidy(o) { if (o.d) { S.nt.tr = o.d; ntSave() } } // 가구를 치울 때 길을 기억해 둔다

/* ---------- 길과 둘레 ---------- */
// 칸마다 들어오는 곳, 나가는 곳, 굽은 칸이면 도는 가운데
function laid(q) {
  const n = q.p.length, l = [0], seg = q.p.map((c, i) => {
    const P = [cx(c), cz(c)], a = q.p[i - 1] ?? (q.o ? q.p[n - 1] : null), b = q.p[i + 1] ?? (q.o ? q.p[0] : null), half = k => [(cx(k) - P[0]) / 2, (cz(k) - P[1]) / 2]; let A = a == null ? null : half(a), B = b == null ? null : half(b); if (!A && !B) { A = [-.5, 0]; B = [.5, 0] } A ??= [-B[0], -B[1]]; B ??= [-A[0], -A[1]];
    const s = { c, P, A, B, bend: Math.abs(A[0] + B[0]) > .1 }; s.len = s.bend ? Math.PI / 4 : 1; l.push(l[i] + s.len); return s });
  const L = l[n]; return { seg, l, L, at(s) { s = q.o ? (s % L + L) % L : clamp(s, 0, L - .001); let i = 0; while (i < n - 1 && l[i + 1] <= s) i++; const g = seg[i], f = (s - l[i]) / g.len, { P, A, B } = g; if (!g.bend) { const d = [B[0] - A[0], B[1] - A[1]]; return [P[0] + A[0] + d[0] * f, P[1] + A[1] + d[1] * f, d[0], d[1], i] } const e = f * Math.PI / 2, c = Math.cos(e), z = Math.sin(e); return [P[0] + A[0] + B[0] - c * B[0] - z * A[0], P[1] + A[1] + B[1] - c * B[1] - z * A[1], z * B[0] - c * A[0], z * B[1] - c * A[1], i] } };
}
const WOODT = '#b9814f', IRON = '#8790ad';
function trackM(g, q, T0) {
  for (const s of T0.seg) {
    const h = grp(g, s.P[0], TOP, s.P[1]); if (!s.bend) { h.rotation.y = Math.atan2(s.B[0], s.B[1]); for (const z of [-.36, -.12, .12, .36]) add(h, rbox(.46, .04, .11, .02), WOODT, 0, .02, z); for (const x of [-.13, .13]) add(h, rbox(.045, .05, 1.01, .01), IRON, x, .06, 0); continue }
    const o = [s.A[0] + s.B[0], s.A[1] + s.B[1]], a = Math.atan2(-s.B[1], -s.B[0]), b = Math.atan2(-s.A[1], -s.A[0]), st = angle(b - a) > 0 ? a : b, e = grp(h, o[0], 0, o[1]); e.rotation.y = -st; for (const r of [.37, .63]) add(e, torus(r, .027, Math.PI / 2), IRON, 0, .06, 0, { r: [Math.PI / 2, 0, 0] }); for (const t of [.16, .5, .84]) { const w = t * Math.PI / 2; add(e, rbox(.46, .04, .11, .02), WOODT, Math.cos(w) * .5, .02, Math.sin(w) * .5, { r: [0, -w, 0] }) }
  }
  if (!q.o) for (const [s, k] of [[T0.seg[0], 'A'], [T0.seg.at(-1), 'B']]) { const v = s[k], e = grp(g, s.P[0] + v[0] * .92, TOP, s.P[1] + v[1] * .92); e.rotation.y = Math.atan2(v[0], v[1]); add(e, rbox(.42, .12, .07, .03), '#ff5a48', 0, .2, 0); for (const x of [-.14, .14]) add(e, rbox(.06, .2, .06, .02), W, x, .1, 0) }
}
// 길이 없는 칸에 놓는 것. 콕 누를 때마다 다음 것으로 바뀐다
const RD = [null,
  g => { tree(g, -.12, -.08, .2); tree(g, .2, .16, .14, '#7bdc90') },
  g => { add(g, rbox(.5, .36, .44, .04), '#fff3dc', 0, .18); const r = add(g, prism(2.6, 1.3, 2), '#ff7a59', 0, .38, -.2); r.scale.setScalar(.2); add(g, rbox(.12, .2, .03, .01), '#3f7df0', 0, .1, .225); for (const s of [-1, 1]) add(g, rbox(.1, .1, .03, .01), '#8edcff', s * .16, .22, .225) },
  g => { add(g, cyl(.36, .38, .06, 20), '#a5673f', 0, .03); ['#ff5a80', '#ffd93b', '#ffffff', '#b98af0', '#ff9a3d', '#ff86b5', '#ffd93b'].forEach((c, i) => { const a = i * 1.047, r = i ? .22 : 0; add(g, cyl(.015, .015, .2, 5), '#3fae67', Math.cos(a) * r, .14, Math.sin(a) * r); add(g, ball(.08, 10), c, Math.cos(a) * r, .26, Math.sin(a) * r, { s: [1, .7, 1] }) }) },
  g => { const d = makeBrachio('#6fd38a'); d.g.scale.setScalar(.15); d.g.rotation.y = .6; g.add(d.g) },
  g => { add(g, cyl(.42, .42, .04, 26), '#e2cf9c', 0, .02); add(g, cyl(.35, .35, .03, 26), mat('#54c8ef', { roughness: .2 }), 0, .035, 0, { flat: 1 }); const d = duckM(g); d.scale.setScalar(.26); d.position.set(.05, .05, 0); d.rotation.y = .7 }
];
const tunnelG = () => G('rltun', () => { const s = new T.Shape(); s.moveTo(-.44, 0); s.lineTo(-.44, .36); s.absarc(0, .36, .44, Math.PI, 0, true); s.lineTo(.44, 0); s.lineTo(.27, 0); s.lineTo(.27, .36); s.absarc(0, .36, .27, 0, Math.PI, false); s.lineTo(-.27, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .8, bevelEnabled: false, curveSegments: 16 }); g.translate(0, 0, -.4); return g });
function stationM(g, s, used) { // 옆 칸이 비어 있는 쪽에 놓는다. 손님이 설 자리를 돌려준다
  let d; if (s.bend) { const k = Math.hypot(s.A[0] + s.B[0], s.A[1] + s.B[1]); d = [-(s.A[0] + s.B[0]) / k, -(s.A[1] + s.B[1]) / k] } else { d = [s.B[1] * 2, -s.B[0] * 2]; const near = e => { const x = s.P[0] + e[0] + 2.5, z = s.P[1] + e[1] + 1.5; return x >= 0 && x < GX && z >= 0 && z < GZ && used.has(x + z * GX) }; if (near(d)) d = [-d[0], -d[1]] }
  const k = s.bend ? .32 : .4, q = grp(g, s.P[0] + d[0] * k, TOP - .03, s.P[1] + d[1] * k); q.rotation.y = Math.atan2(-d[0], -d[1]); add(q, rbox(.9, .16, .28, .03), '#e6d9c8', 0, .08, -.02); add(q, rbox(.92, .03, .06, .01), '#ffc52e', 0, .165, .09, { flat: 1 }); for (const x of [-.37, .37]) { add(q, cyl(.022, .022, .5, 8), W, x, .4, -.09); add(q, cyl(.11, .11, .035, 20), '#ff5a48', x, .68, -.09, { r: [1.571, 0, 0] }); for (const z of [-.115, -.065]) add(q, starGeo(.075, .02), W, x, .68, z, { r: [0, 1.571, 0], flat: 1 }) } return [s.P[0] + d[0] * k, TOP + .13, s.P[1] + d[1] * k];
}

/* ---------- 기차와 손님: 앞이 +z ---------- */
const wheels = (g, zs) => { for (const z of zs) for (const s of [-1, 1]) add(g, cyl(.09, .09, .06, 14), '#3b3d4f', s * .17, .1, z, { r: [0, 0, 1.571] }) };
function locoM(c) { const g = grp(); add(g, rbox(.34, .1, .64, .04), '#4a4f63', 0, .15, 0); add(g, cyl(.14, .14, .38, 20), c, 0, .33, .12, { r: [1.571, 0, 0] }); add(g, rbox(.34, .36, .26, .05), c, 0, .38, -.18); add(g, rbox(.42, .06, .34, .03), '#ffc52e', 0, .58, -.18); for (const s of [-1, 1]) add(g, rbox(.02, .15, .14, .01), '#bfe9ff', s * .17, .44, -.18, { flat: 1 }); add(g, cyl(.075, .045, .17, 14), '#4a4f63', 0, .53, .2); add(g, cyl(.13, .13, .03, 20), '#fff3dc', 0, .33, .32, { r: [1.571, 0, 0] }); for (const s of [-1, 1]) add(g, ball(.025, 8), K, s * .05, .36, .34, { flat: 1 }); add(g, ball(.03, 8), '#ff5a48', 0, .31, .345, { flat: 1 }); wheels(g, [-.2, .02, .22]); return g }
const WAG = ['#58a6ff', '#ffc52e', '#5ccf76', '#ff86b5'];
function wagonM(i) { const g = grp(); add(g, rbox(.32, .07, .58, .03), '#4a4f63', 0, .14, 0); for (const s of [-1, 1]) { add(g, rbox(.05, .17, .56, .02), WAG[i % 4], s * .145, .25, 0); add(g, rbox(.34, .17, .05, .02), WAG[i % 4], 0, .25, s * .255) } add(g, rbox(.05, .04, .18, .01), '#4a4f63', 0, .14, .36); wheels(g, [-.17, .17]); return g }
const PAS = [['곰', '#c98f5e', '#f0d2ae'], ['토끼', '#fff6f0', '#ffb3c8'], ['고양이', '#ffb04a', '#fff0d0'], ['오리', '#ffd93b', '#ff8a2e'], ['강아지', '#f0e2cd', '#a5673f']];
function pasM(i) {
  const [, c, d] = PAS[i], g = grp(); add(g, cyl(.06, .1, .2, 14), ['#ff5a48', '#58a6ff', '#5ccf76', '#8a6bf0', '#ff86b5'][i], 0, .1); add(g, ball(.12, 18), c, 0, .28); for (const s of [-1, 1]) { add(g, ball(.018, 8), K, s * .045, .3, .11, { flat: 1 }); if (i === 0) add(g, ball(.045, 10), c, s * .085, .38, 0); if (i === 1) add(g, capsule(.03, .12), c, s * .05, .44, 0); if (i === 2) add(g, cyl(.005, .045, .09, 4), c, s * .075, .395, 0); if (i === 4) add(g, ball(.05, 10), d, s * .115, .28, 0, { s: [.5, 1.3, .8] }) }
  add(g, ball(i === 3 ? .045 : .035, 10), i === 3 ? d : i === 4 ? K : d, 0, .265, .115, { s: [1.3, .6, 1], flat: 1 }); return g;
}
/* 판 하나. set(q)로 길을 놓고, 매 장면 run(dt, 빠르기)을 부른다. 집에 놓인 작은 것과 놀이 속의 큰 것이 같은 것을 쓴다 */
function railM(par, c) {
  const g = grp(par), set = grp(g), cars = grp(g), m = { g, s: 1.9, dir: 1, v: 0, stop: [], w: [] }; let free = null;
  m.set = (q, ghost) => {
    m.q = q; free?.(); set.clear(); m.stop = []; m.T = q.p.length ? laid(q) : null; const used = new Set(q.p); if (m.T) trackM(set, q, m.T);
    q.k.forEach((k, i) => { if (!k) return; if (!used.has(i)) { if (ghost || !RD[k]) return; const h = grp(set, cx(i), TOP - .02, cz(i)); RD[k](h); return } const j = q.p.indexOf(i), s = m.T.seg[j]; if (ghost) return; if (k === 2) m.stop.push({ i, s: m.T.l[j] + s.len / 2, at: stationM(set, s, used) }); else if (k === 1 && !s.bend) { const h = grp(set, s.P[0], TOP, s.P[1]); h.rotation.y = Math.atan2(s.B[0], s.B[1]); add(h, tunnelG(), '#9aa3bd'); for (const [x, y, r] of [[0, .78, .17], [.25, .68, .15], [-.26, .66, .15]]) add(h, ball(r, 12), '#5ccf76', x, y, 0, { s: [1, .6, 2] }) } });
    free = bake([set], stillMat); const most = m.T ? Math.max(1, Math.min(4, Math.floor((m.T.L - 1) / GAP))) : 0, n = ghost ? 0 : Math.min(q.n, most); if (m.w.length !== (n ? n + 1 : 0)) { const old = m.w; m.w = n ? [old[0] || m.load(locoM(c)), ...Array.from({ length: n }, (_, i) => old[i + 1] || m.load(wagonM(i)))] : []; cars.clear(); for (const w of m.w) cars.add(w) } m.most = most; if (m.w.length) m.run(0, 0);
  };
  m.load = o => { bake([o]); return o };
  m.run = (dt, v) => {
    if (!m.w.length) return; const L = m.T.L, tail = (m.w.length - 1) * GAP + .34; if (m.q.o) m.s = (m.s + v * dt) % L; else { m.s += v * dt * m.dir; if (m.s > L - .36) { m.s = L - .36; m.dir = -1; m.turn?.() } else if (m.s < tail) { m.s = tail; if (m.dir < 0) m.turn?.(); m.dir = 1 } }
    m.w.forEach((w, i) => { const [x, z, a, b] = m.T.at(m.s - i * GAP); w.position.set(x, TOP + .05, z); w.rotation.y = Math.atan2(a, b) });
  };
  return m;
}
// 나무 판: 테두리, 풀밭
function boardM(g, c) { for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, cyl(.16, .16, .1, 20), c, x * (GX / 2 + .22), .12, z * (GZ / 2 + .22)); add(g, rbox(GX + .7, .12, GZ + .7, .06), '#d9a066', 0, .06); add(g, rbox(GX + .4, .03, GZ + .4, .01), '#a5dd8d', 0, .118, 0, { flat: 1 }) }

/* ---------- 가구 ---------- */
NEWF('trainset', '장난감 기차', 2.2, { k: 'play', toy: 1, c: 8 }, 60, (g, c) => {
  const b = grp(g); b.scale.setScalar(.7); boardM(b, c); const q = grp(g); q.userData.live = 1; q.scale.setScalar(.7); const m = railM(q, c); m.set(first()); g.userData.fill = d => m.set(read(d) || first()); g.userData.tick = dt => m.run(dt, .9) });
HVERB.trainset = ['장난감 기차', '기차놀이'];
HOMEACT.trainset = o => openRail(o);

/* ---------- 기차놀이 ---------- */
Object.assign(IC, { rhorn: '<path d="M7 20h9L34 9v30L16 28H7z" fill="#ffb01f"/><path d="M12 28h6l3 12h-6z" fill="#a06a43"/><path d="M39 17v14M44 13v22" stroke="#ff7a59" stroke-width="3.500"/>', reye: '<path d="M3 24Q24 2 45 24 24 46 3 24z" fill="#fff" stroke="#3f4a7a" stroke-width="3.500"/><circle cx="24" cy="24" r="9" fill="#58a6ff"/><circle cx="24" cy="24" r="4.500" fill="#2f3550"/><circle cx="27" cy="20" r="2" fill="#fff"/>' });
const lever = document.createElement('div'); lever.id = 'rl-lever'; lever.hidden = true; lever.setAttribute('role', 'slider'); lever.setAttribute('aria-label', '기차 손잡이'); lever.setAttribute('aria-valuemin', 0); lever.setAttribute('aria-valuemax', 100); lever.innerHTML = '<i class="hi"></i><i class="lo"></i><b></b>'; document.body.append(lever);
let railRun = null, lid = null; const levTo = e => { const r = lever.getBoundingClientRect(), k = lever.querySelector('b').offsetHeight / 2; railRun?.lev(clamp(1 - (e.clientY - r.top - k) / (r.height - k * 2), 0, 1)) };
lever.addEventListener('pointerdown', e => { lid = e.pointerId; try { lever.setPointerCapture(lid) } catch { } snd.tap(); levTo(e) }); lever.addEventListener('pointermove', e => { if (e.pointerId === lid) levTo(e) }); for (const k of ['pointerup', 'pointercancel']) lever.addEventListener(k, () => lid = null);
$('minibar').addEventListener('click', e => { const k = e.target.closest('[data-rl]')?.dataset.rl; if (k && railRun && MINI === railRun) railRun.pick(k) });

function openRail(o) {
  const SC = 1.62, own = H.mine, m = cameFrom({ sc: new T.Scene(), lum: [2.4, 1.8, [-5, 14, 8], 10] }, 0, 0, '기차놀이 또 하자!'), sc = m.sc, at = [o.x, o.z, o.fl]; funRoom(sc, '#d7e8ff', ['#e8bf8c', 'wood'], '#eaf3ff'); m.house = 1;
  const big = grp(sc); big.scale.setScalar(SC); boardM(big, FCOL[o.c]); const R = railM(big, FCOL[o.c]), dots = grp(big), mark = grp(big); for (let i = 0; i < N; i++) add(dots, cyl(.1, .1, .02, 16), '#d9f5c0', cx(i), TOP + .01, cz(i), { flat: 1 }); bake([dots]); add(mark, torus(.3, .045), mat('#ffc52e', { emissive: '#ffb01f', emissiveIntensity: .8 }), 0, TOP + .12, 0, { r: [1.571, 0, 0], flat: 1 });
  let old = read(o.d) || (own && read(S.nt.tr)), q = old || { o: 0, p: [], k: first().k.map((k, i) => RING.includes(i) ? 0 : k), n: 2 }, ph = '', lev = 0, want = 0, v = 0, ride = 0, idle = 0, t = 0, done = 0, paid = 0, chuff = 0, pas = null, pi = Math.random() * 5 | 0, miss = 0, told = 0, soon = 0, dragOn = 0, cam0 = null, lastC = -1, count = 0;
  const bar = h => { $('minibar').innerHTML = h; $('minibar').hidden = !h }, info = s => $('mini-info').textContent = s, btn = (k, n, p, c, x = '') => `<button data-rl="${k}" class="${x}" style="background:${c}">${p}<span>${n}</span></button>`;
  const keep = () => { if (!own || ph !== 'run') return; const d = write(q), f = H.all.find(f => f.t === 'trainset' && f.x === at[0] && f.z === at[1] && f.fl === at[2]); S.nt.tr = d; ntSave(); if (f) { f.d = d; f.m.userData.fill?.(d); H.save() } };

  /* 1. 기찻길 놓기 */
  const layBar = () => { const ok = q.p.length >= 4; bar(btn('clear', '지우기', ico('trash'), '#eef1f8') + (ok ? `<button data-rl="go" class="ok want">${ico('check')}<span>출발!</span></button>` : '')); info('기찻길 놓기') };
  const nexts = () => { const e = q.p.at(-1); return e == null ? [] : [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([a, b]) => { const x = e % GX + a, z = (e / GX | 0) + b; return x >= 0 && x < GX && z >= 0 && z < GZ ? x + z * GX : -1 }).filter(i => i >= 0 && !q.p.includes(i)) };
  const draw = () => { R.set(q, 1); const e = q.p.at(-1); mark.visible = e != null && !q.o; if (e != null) mark.position.set(cx(e), 0, cz(e)) };
  const lay = clear => { ph = 'lay'; ride = 0; lev = want = v = 0; lever.hidden = true; pasOut(); if (clear) { q = { ...q, o: 0, p: [] } } dots.visible = true; kid.g.visible = true; kid.pose = 'work'; draw(); layBar(); idle = 0; talk('손가락으로 쭉 그어서 기찻길을 놓아 보자!') };
  const cell = () => { const p = groundHit(TOP * SC); if (!p) return -1; const x = Math.floor(p[0] / SC + 3), z = Math.floor(p[1] / SC + 2); return x >= 0 && x < GX && z >= 0 && z < GZ ? x + z * GX : -1 };
  const closeUp = () => { q.o = 1; draw(); layBar(); snd.yay(); kid.act('clap'); burst(sc, cx(q.p[0]) * SC, .8, cz(q.p[0]) * SC, undefined, 26, 5); dragOn = 0; talk('기찻길이 동그랗게 이어졌다!'); const p = q.p; setTimeout(() => { if (MINI === m && ph === 'lay' && q.p === p && q.o) go() }, 1900) };
  const step1 = c => { const e = q.p.at(-1); if (c === q.p.at(-2)) { q.p.pop(); tone(500, 380, 0, .08, 'triangle', .14); return true } if (c === q.p[0] && q.p.length >= 4 && touch(c, e)) { closeUp(); return false } if (q.p.includes(c) || !touch(c, e)) return false; q.p.push(c); tone(420 + q.p.length * 26, 420 + q.p.length * 26, 0, .09, 'triangle', .18); noise(0, .05, 2400, .1); return true };
  const toward = c => { let n = 0; if (q.o) return; while (q.p.at(-1) !== c && n++ < 9) { const e = q.p.at(-1), dx = cx(c) - cx(e), dz = cz(c) - cz(e), a = e + Math.sign(dx), b = e + Math.sign(dz) * GX, l = Math.abs(dx) >= Math.abs(dz) ? [dx && a, dz && b] : [dz && b, dx && a]; if (!l.some((k, i) => (i ? dx && dz : 1) && typeof k === 'number' && k !== e && (Math.abs(i ? Math.min(Math.abs(dx), Math.abs(dz)) : 1) > 0) && step1(k))) break; if (q.o) return } draw(); layBar() };

  /* 2. 달리기 */
  const pic = (k, f) => `<img alt="" src="${thumb('rl' + k, f)}">`, runBar = () => bar((q.n < R.most ? btn('car', '칸 붙이기', pic('car' + q.n, () => wagonM(q.n)), '#e3f1ff') : '') + btn('horn', '빵빵', ico('rhorn'), '#fff0c4') + btn('ride', ride ? '밖에서 보기' : '타 보기', ico('reye'), '#dff5e4') + btn('new', '새 길 놓기', pic('new', () => mk(g => { const q = { o: 0, p: [6, 7, 1], k: Array(N).fill(0), n: 1 }; trackM(g, q, laid(q)) })), '#ffe4d6')), score = () => info(`손님 ${count} / 3`);
  const go = () => {
    if (q.p.length < 4) return; q.k = q.k.map((k, i) => q.p.includes(i) && !old?.p.includes(i) ? 0 : k); ph = 'run'; dots.visible = mark.visible = false; const L = laid(q), sts = q.p.filter(i => q.k[i] === 2);
    if (sts.length < 2) { for (const i of sts) q.k[i] = 0; const n = q.p.length, w = L.seg.map((s, i) => i).filter(i => q.o || (i > 0 && i < n - 1)), far = (a, b) => { const d = Math.abs(L.l[a] - L.l[b]); return q.o ? Math.min(d, L.L - d) : d }, sc1 = (a, b) => far(a, b) - (L.seg[a].bend ? 1.6 : 0) - (L.seg[b].bend ? 1.6 : 0); let b = null; for (const i of w) for (const j of w) if (i < j && (!b || sc1(i, j) > sc1(...b) + .01)) b = [i, j]; for (const i of b || []) q.k[q.p[i]] = 2 }
    old = q; R.s = q.o ? 0 : 99; R.dir = 1; R.set(q); R.s = (R.stop[0]?.s ?? 2) - 1.2 + (q.o ? L.L : 0); R.run(0, 0); m.lev(0); lever.hidden = false; ride = 0; told = miss = 0; kid.pose = 'stand'; keep(); runBar(); score(); nextPas(0); idle = 2;
  };
  const say1 = (s, x) => talk(s, x);
  const pasOut = () => { if (pas) pas.g.removeFromParent(); pas = null; flag.visible = false }, flag = grp(big); add(flag, cyl(.16, .01, .3, 4), mat('#ff5a48', { emissive: '#ff5a48', emissiveIntensity: .4 }), 0, 0, 0, { flat: 1 }); flag.visible = false;
  const nextPas = i => { if (!R.stop.length) return; pi = (pi + 1) % PAS.length; const g = pasM(pi); bake([g]); const st = R.stop[i % R.stop.length]; big.add(g); g.position.set(...st.at); g.rotation.y = 0; g.scale.setScalar(1.25); pas = { g, i: i % R.stop.length, st: 'wait', t: 0, n: PAS[pi][0] }; told = miss = 0; say1(`${iga(pas.n)} 역에서 기다려! 태우러 가자!`) };
  const goal = () => pas && (pas.st === 'wait' ? R.stop[pas.i] : pas.st === 'ride' ? R.stop[pas.to] : null);
  // 역까지 남은 길. 기차의 어느 칸이든 역 앞에 있으면 0
  const gapTo = st => { const tail = (R.w.length - 1) * GAP + .45; if (q.o) { const d = ((st.s - R.s) % R.T.L + R.T.L) % R.T.L; return d < .45 ? 0 : R.T.L - d < tail ? 0 : d - .45 } return R.s + .45 >= st.s && R.s - tail <= st.s ? 0 : R.dir > 0 ? (st.s > R.s ? st.s - R.s : 9) : (st.s < R.s ? R.s - tail - st.s : 9) };
  const seat = () => { const w = R.w[1] || R.w[0]; return w };
  const hopTo = (a, f, after) => { pas.st = 'hop'; pas.t = 0; pas.a = a; pas.f = f; pas.after = after; snd.door() };
  const inBig = (w, y) => { const e = w.rotation.y; return [w.position.x, w.position.y + y, w.position.z] };
  const arrive = () => {
    if (pas.st === 'wait') { hopTo(pas.g.position.toArray(), () => inBig(seat(), .2), () => { const w = seat(); w.add(pas.g); pas.g.position.set(0, .2, 0); pas.g.rotation.y = 0; pas.st = 'ride'; pas.to = (pas.i + 1) % R.stop.length; told = miss = 0; snd.star(); say1(`${iga(pas.n)} 탔다! 다음 역으로 가자!`) }) }
    else if (pas.st === 'ride') { const to = pas.to, g = pas.g, from = inBig(seat(), .2); big.add(g); g.position.set(...from); hopTo(from, () => R.stop[to].at, () => { count++; score(); snd.star(); burst(sc, g.position.x * SC, 1.4, g.position.z * SC, ['#ff9cc6', '#ffd93b', '#fff'], 18, 4, 3); pas.st = 'bye'; pas.t = 0; if (count >= 3) { count = 0; done++; snd.yay(); kid.pose = 'cheer'; kid.feel('joy', 4); for (let i = 0; i < 5; i++) setTimeout(() => MINI === m && burst(sc, rnd(-4, 4), rnd(2, 4), rnd(-2, 2), undefined, 24, 6, 6), i * 280); if (!paid) { paid = 1; stars(5); say1('손님을 모두 데려다줬다! 멋진 기관사야! 별 다섯 개!') } else say1('손님을 모두 데려다줬다! 멋진 기관사야!'); pas.long = 1 } else say1(`${iga(pas.n)} 내렸다! 태워 줘서 고마워!`) }) }
  };
  m.lev = k => { want = k < .08 ? 0 : k; lever.style.setProperty('--k', want); lever.setAttribute('aria-valuenow', Math.round(want * 100)); if (want !== lev) idle = 0; lev = want };
  m.pick = k => {
    idle = 0; if (k === 'clear') { snd.no(); q = { ...q, o: 0, p: [] }; draw(); layBar(); return say('다시 그려 보자!') } if (k === 'go') { snd.tap(); return go() } if (k === 'new') { snd.tap(); return lay(1) } if (ph !== 'run') return;
    if (k === 'car') { q.n = Math.min(4, q.n + 1); R.set(q); keep(); runBar(); snd.star(); jelly(R.w.at(-1), .8); return talk('찰칵! 기차가 길어졌다!') } if (k === 'horn') { for (const t of [0, .28]) { tone(523, 523, t, .22, 'square', .07); tone(659, 659, t, .22, 'square', .06) } jelly(R.w[0], .5); puff(8); return kid.act('hop') } if (k === 'ride') { ride = 1 - ride; snd.tap(); m.cut = 1; runBar(); kid.g.visible = !ride; if (ride) talk('기차에 탔다! 손잡이를 밀어 보자!') }
  };
  const puff = n => { const w = R.w[0], a = w.rotation.y; burst(sc, (w.position.x + Math.sin(a) * .2) * SC, (w.position.y + .68) * SC, (w.position.z + Math.cos(a) * .2) * SC, ['#ffffff', '#e8ecf5'], n, 1.6, -1) };
  m.turn = R.turn = () => { if (v > .3) { noise(0, .12, 500, .2); jelly(R.w[0], .4) } };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1.15); if (old) go(); else lay() };
  m.how = () => {
    if (ph === 'lay') { if (q.o || dragOn) return null; const P = i => [cx(i) * SC, TOP * SC, cz(i) * SC]; if (!q.p.length) return [6, 7, 8, 9, 10, 16, 15, 14, 13].map(P); const n = nexts(); return q.p.length >= 4 && !n.length ? [barBtn('.ok')] : n.length ? [P(q.p.at(-1)), P(n[0])] : [barBtn()] }
    const s = goal(), a = lever.querySelector('.hi'), b = lever.querySelector('.lo'); return !s || lid !== null ? null : gapTo(s) ? want ? null : [b, a] : want ? [a, b] : null;
  };
  m.down = () => {
    idle = 0; const c = cell(); if (c < 0) return; if (ph === 'lay') { if (q.o) return; if (!q.p.length) { q.p = [c]; dragOn = 1; snd.tap(); draw(); return layBar() } if (c === q.p[0] && q.p.length > 1 && !(q.p.length >= 4 && touch(c, q.p.at(-1)))) q.p = [...q.p].reverse(); dragOn = 1; lastC = c; if (c !== q.p.at(-1)) { if (q.p.includes(c) && c !== q.p[0]) { dragOn = 0; snd.tap(); return say('반짝이는 곳에서 이어서 그려 봐!') } toward(c) } else draw(); return }
    if (ride) return; const i = q.p.indexOf(c), x = cx(c) * SC, z = cz(c) * SC; if (i < 0) { q.k[c] = (q.k[c] + 1) % RD.length; snd.star(); burst(sc, x, .7, z, ['#5ccf76', '#fff', '#ffd93b'], 10, 3) } else { if (q.k[c] === 2) { snd.tap(); return say('여기는 기차역이야!') } if (laid(q).seg[i].bend) return; q.k[c] = q.k[c] ? 0 : 1; snd.star(); burst(sc, x, 1, z, ['#9aa3bd', '#fff'], 10, 3); if (q.k[c]) say('터널이 생겼다!') } R.set(q); keep();
  };
  m.move = () => { if (ph !== 'lay' || !dragOn || q.o || !q.p.length) return; const c = cell(); if (c < 0 || c === lastC) return; lastC = c; toward(c) };
  m.step = dt => {
    t += dt; idle += dt; const w = cam.aspect > 1; kid.g.position.set(w ? -5.95 : -2.8, 0, w ? -1.3 : -4.1); kid.g.rotation.y = w ? .75 : 0; if (pid === null && dragOn) { dragOn = 0; lastC = -1; if (ph === 'lay' && !q.o && q.p.length >= 4) say('더 이어도 되고, 출발해도 돼!') } if (mark.visible) mark.scale.setScalar(1 + Math.sin(t * 6) * .13);
    if (ph !== 'run') return; v += (want * 2.5 - v) * Math.min(1, dt * (want ? 1.6 : 3.4)); if (v < .04 && !want) v = 0; R.run(dt, v); if (v && (chuff -= v * dt) < 0) { chuff = .62; noise(0, .09, 700, .07 + v * .02, 300); ride || puff(2) }
    const s = goal(); flag.visible = !!s; if (s) { flag.position.set(s.at[0], 1.35 + Math.sin(t * 5) * .1, s.at[2]); flag.rotation.y = t * 2; const d = gapTo(s), slow = want > 0 && (d === 0 || d < .5 + v * .7); lever.classList.toggle('now', slow); if (slow && !soon) { soon = 1; if (told++ < 3) say('역이야! 손잡이를 내려서 멈추자!') } if (soon && d > 1.6) { soon = 0; miss++ } if (d === 0 && v < .05 && pas.st !== 'hop') { soon = 0; arrive() } else if (d === 0 && miss >= 2 && want && lid === null) { m.lev(0) } } else lever.classList.remove('now');
    lever.classList.toggle('push', !!s && !want && v === 0 && gapTo(s) > 0);
    if (pas) { pas.t += dt; const g = pas.g; if (pas.st === 'wait') g.position.y = R.stop[pas.i].at[1] + Math.abs(Math.sin(t * 5)) * .09; else if (pas.st === 'hop') { const e = Math.min(1, pas.t * 1.6), b = pas.f(); g.position.set(lerp(pas.a[0], b[0], e), lerp(pas.a[1], b[1], e) + Math.sin(e * 3.14) * .5, lerp(pas.a[2], b[2], e)); if (want) m.lev(0); if (e >= 1) pas.after() } else if (pas.st === 'bye') { g.position.y = R.stop[pas.to].at[1] + Math.abs(Math.sin(t * 9)) * .14; if (pas.t > (pas.long ? 4.6 : 2.6)) { const i = pas.to; pasOut(); if (kid.pose === 'cheer') kid.pose = 'stand'; score(); nextPas(i + 1) } } }
  };
  m.cam = a => {
    if (ride && R.w.length) { const p = R.T.at(R.s - .62 * (R.q.o ? 1 : 1)), f = R.T.at(R.s + .75), n = Math.hypot(f[0] - p[0], f[1] - p[1]) || 1, l = R.w[0].rotation.y, h = [Math.sin(l), Math.cos(l)], e = n < .5 ? h : [(f[0] - p[0]) / n, (f[1] - p[1]) / n], w = R.w[0].position; m.cut = 1; return [(w.x - e[0] * .95) * SC, 1.28 * SC, (w.z - e[1] * .95) * SC, (w.x + e[0] * 1.5) * SC, .34 * SC, (w.z + e[1] * 1.5) * SC, 66] }
    const d = clamp((a > 1 ? 7.5 : 6.2) / .325 / a, 12.8, 36); return [0, d * .74, d * .68 + .8, 0, .1, a > 1 ? .75 : 1.2, 36];
  };
  m.stop = () => { keep(); hideHow(); pasOut(); lever.hidden = true; $('minibar').innerHTML = ''; kid.g.visible = true; railRun = null }; m.peek = () => ({ ph, q, R, pas, count, v, goal: goal(), gap: goal() && gapTo(goal()) }); railRun = m; openMini(m);
}

/* ---------- 할 일 ---------- */
BIG.rail = ['기차놀이', '#d7e8ff', () => makeFurn('trainset', FCOL[8]), () => {
  if (!has('f:trainset')) { openShop(); return askBuy(SHOP.findIndex(s => s[0] === 'f:trainset')) }
  const f = () => { const o = H.all.find(o => o.t === 'trainset'); if (o) return openRail(o); startEdit(); if (edit) { putNew('trainset', firstCol('trainset')); say('기차를 집에 놓았어! 이제 기차놀이를 해 보자!') } }; atMine() && H.p ? f() : hpHome(f) }];
})();
