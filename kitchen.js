// 주방: 옆에 대면 착 붙는 조리대, 개수대, 가스레인지, 오븐과 ㄷ자, ㄱ자, 일자 주방 한 번에 놓기. 요리하는 놀이는 cook.js
(() => {
const NEW = NEWF;
share({ kitWay, kitTurn, kitSnap, kitPut, kitMates, kitSet, kitSets });
/* ---------- 모양 ----------
   한 칸은 가로 1.8, 깊이 1.6, 높이 1.7. 모서리 칸만 가로도 1.6이다. 옆 칸과 틈 없이 이어지도록 윗판을 끝까지 채운다.
   fit: 가로 반. 이 값이 있는 가구끼리 서로 붙는다.
   조리대, 개수대, 가스레인지만 처음부터 쓴다(이것으로 일자 주방이 된다). 나머지는 만들거나 별로 산다 */
const D = .8, TOP = 1.69, CREAM = '#fff4dd', GREY = '#aab2c8', DARK = '#33313f', H2 = Math.PI / 2;
const box = (g, c, w = 1.8) => { add(g, rbox(w - .02, 1.42, 1.44, .03), c, 0, .85, -.06); add(g, rbox(w - .02, .16, 1.3, .02), '#6b6f86', 0, .08, -.1); add(g, rbox(w, .16, 1.6, .025), CREAM, 0, TOP - .08, 0) };
const door = (g, x, w, y = .84, h = 1.16) => { add(g, rbox(w, h, .07, .06), W, x, y, .68); add(g, rbox(w - .2, h - .2, .05, .05), '#f3efe6', x, y, .7, { flat: 1 }) }, grip = (g, x, y, w = .34) => add(g, capsule(.035, w), '#ffb93b', x, y, .76, { r: [0, 0, H2] });
const jar = (g, x, z) => { add(g, cyl(.17, .14, .36, 20), '#58a6ff', x, TOP + .18, z); for (const [a, q] of [[-.25, '#d99a5b'], [.05, '#c98f5e'], [.3, '#e0b07a']]) { add(g, cyl(.025, .025, .5, 8), q, x + a * .3, TOP + .5, z, { r: [0, 0, -a] }); add(g, ball(.075, 12), q, x + a * .62, TOP + .76, z, { s: [1, 1.3, .5] }) } };
const KIT = (w = .9, o) => ({ k: 'cook', fit: w, top: [TOP, w, .75], c: 11, ...o }), KHANG = { k: 'cook', hang: 1, c: 11 };
NEW('kcount', '조리대', 1, KIT(), undefined, (g, c) => { box(g, c); for (const s of [-1, 1]) { door(g, s * .44, .82); grip(g, s * .44, 1.3) } });
NEW('kdraw', '서랍 조리대', 1, KIT(), { wood: 6, cone: 3, shell: 2 }, (g, c) => { box(g, c); for (const [y, h] of [[1.24, .34], [.85, .34], [.42, .42]]) { door(g, 0, 1.68, y, h); grip(g, 0, y, .5) } });
NEW('kcorner', '모서리 조리대', .9, KIT(.8), { wood: 6, stone: 4, leaf: 2 }, (g, c) => { box(g, c, 1.6); door(g, 0, 1.4); grip(g, 0, 1.3); jar(g, -.3, -.35) });
NEW('ksink', '개수대', 1, KIT(.9, { top: 0 }), undefined, (g, c) => {
  add(g, rbox(1.78, 1.42, 1.44, .03), c, 0, .7, -.06); add(g, rbox(1.78, .16, 1.3, .02), '#6b6f86', 0, .08, -.1); for (const s of [-1, 1]) { door(g, s * .44, .82); grip(g, s * .44, 1.3) }
  // 물이 담기는 움푹한 곳: 윗판을 네 조각으로 두르고 가운데를 비운다
  for (const s of [-1, 1]) { add(g, rbox(.25, .28, 1.6, .025), CREAM, s * .775, TOP - .14, 0); add(g, rbox(1.32, .28, s > 0 ? .28 : .42, .025), CREAM, 0, TOP - .14, s > 0 ? .66 : -.59) } add(g, rbox(1.34, .04, .94, .02), '#cfd8ea', 0, TOP - .25, .07, { flat: 1 }); add(g, cyl(.09, .09, .05, 18), '#8b93b8', 0, TOP - .23, .1, { flat: 1 });
  add(g, cyl(.11, .13, .12, 20), '#c9d1e2', 0, TOP + .05, -.58); add(g, tube([[0, TOP, -.58], [0, TOP + .75, -.58], [0, TOP + .95, -.3], [0, TOP + .66, -.06]], [.06, .06, .06, .07], 24, 12), '#c9d1e2'); add(g, rbox(.34, .08, .1, .03), '#ff7a59', .28, TOP + .12, -.58, { r: [0, 0, .25] });
});
NEW('kstove', '가스레인지', 1, KIT(.9, { top: 0 }), undefined, (g, c) => {
  box(g, c); door(g, 0, 1.68, .72, .92); grip(g, 0, 1.08, .8); add(g, rbox(1.6, .05, 1.16, .03), DARK, 0, TOP + .02, -.12); for (const s of [-1, 1]) { add(g, torus(.3, .035), GREY, s * .41, TOP + .09, -.12, { r: [H2, 0, 0] }); add(g, cyl(.13, .16, .05, 18), '#8b93b8', s * .41, TOP + .06, -.12); for (let i = 0; i < 4; i++) add(g, rbox(.24, .035, .05, .01), GREY, s * .41 + Math.cos(i * H2) * .27, TOP + .1, -.12 + Math.sin(i * H2) * .27, { r: [0, -i * H2, 0] }) }
  for (const s of [-1, 1]) { add(g, cyl(.11, .11, .09, 20), '#ff5a48', s * .45, 1.38, .73, { r: [H2, 0, 0] }); add(g, rbox(.03, .14, .03, .01), W, s * .45, 1.38, .79, { flat: 1 }) }
});
NEW('koven', '오븐', 1, KIT(), 80, (g, c) => {
  box(g, c); add(g, rbox(1.66, 1.2, .08, .08), DARK, 0, .84, .68); add(g, rbox(1.3, .66, .05, .06), mat('#ffb45e', { emissive: '#ff8a2e', emissiveIntensity: .45 }), 0, .72, .72, { flat: 1 }); for (const y of [.58, .82]) add(g, rbox(1.26, .025, .03, .01), GREY, 0, y, .755, { flat: 1 }); add(g, capsule(.045, 1.1), '#dfe4f5', 0, 1.16, .8, { r: [0, 0, H2] });
  for (const x of [-.55, -.25]) add(g, cyl(.075, .075, .07, 18), '#ffc52e', x, 1.34, .73, { r: [H2, 0, 0] }); add(g, rbox(.5, .14, .04, .02), mat('#7ff0b4', { emissive: '#3fd98a', emissiveIntensity: .6 }), .42, 1.34, .73, { flat: 1 });
});
NEW('kcup', '벽 찬장', .9, KHANG, { wood: 5, flower: 3, cotton: 2 }, (g, c) => { add(g, rbox(1.8, 1.2, .7, .06), c, 0, 0, .36); for (const s of [-1, 1]) { add(g, rbox(.78, 1.02, .06, .05), W, s * .43, 0, .72); add(g, ball(.06, 12), '#ffb93b', s * .12, -.3, .78) } });
NEW('khood', '환풍기', .9, KHANG, 40, (g, c) => { add(g, rbox(.7, .9, .5, .05), c, 0, .42, .28); { const q = grp(g, 0, -.22, .42); q.scale.z = .58; add(q, cyl(.5, 1.18, .5, 4), c, 0, 0, 0, { r: [0, .785, 0] }) } add(g, rbox(1.7, .14, .92, .04), W, 0, -.5, .44); add(g, rbox(1.1, .04, .5, .01), lightM(), 0, -.58, .44, { flat: 1 }) });
NEW('ktools', '국자 걸이', .9, KHANG, { wood: 3, stone: 3 }, (g, c) => { add(g, capsule(.05, 1.6), c, 0, .45, .16, { r: [0, 0, H2] }); for (const [x, q, k] of [[-.6, GREY, 0], [-.2, '#d99a5b', 1], [.2, GREY, 2], [.6, '#ff7a59', 1]]) { add(g, cyl(.03, .03, .62, 8), q, x, .1, .18); k === 0 ? add(g, dome(.17, .5), q, x, -.3, .2, { r: [Math.PI, 0, 0] }) : k === 1 ? add(g, rbox(.24, .36, .05, .05), q, x, -.34, .18) : add(g, ball(.14, 16), q, x, -.34, .18, { s: [1, 1.35, .7] }) } });
function lightM() { return mat('#fff3b8', { emissive: '#ffe28a', emissiveIntensity: .7 }) }
IC.kit = '<path d="M5 6h12v26h14V6h12v36H5z" fill="#58c7a8"/><path d="M5 6h12v6H5zM31 6h12v6H31z" fill="#fff3d6"/><circle cx="11" cy="21" r="3.500" fill="#33313f"/><path d="M34 18h6v9h-6z" fill="#8fd6f5"/>';
SHELF.cook = ['주방', 'kstove'];

/* ---------- 아이와 가족이 쓰기 ---------- */
for (const t of ['kcount', 'kdraw', 'kcorner', 'kstove', 'koven']) { HOMEACT[t] = () => openCook(); HVERB[t] = [FURN[t][0], '요리하기'] }
HOMEACT.ksink = () => openWash('dish'); HVERB.ksink = ['개수대', '설거지하기'];
HOMEACT.kcup = o => { hop(o); snd.door(); burst(H.sc, o.x, o.y, o.z + .9, ['#fff', '#8fd6f5', '#ffd93b'], 16, 3); cheer(1.6); talk('찬장에 그릇이 가득해!') };
HOMEACT.khood = o => { hop(o); noise(0, 1.8, 420, .12, 900); for (let i = 0; i < 6; i++) setTimeout(() => mode === 'home' && burst(H.sc, o.x, o.y - 1.1, o.z + .5, ['#fff', '#eef3ff'], 3, 1.6, 2), i * 240); talk('위이잉! 연기를 쏙 빨아들여!') };
HOMEACT.ktools = o => { hop(o); [880, 1175, 988, 1318].forEach((f, i) => tone(f, f, i * .13, .2, 'triangle', .12)); cheer(1.6); talk('달그락달그락! 국자랑 뒤집개야!') };

/* ---------- 서로 붙이기 ---------- */
const half = t => prop(t).fit || 0, loc = (q, x, z) => [q.x + x * Math.cos(q.r) + z * Math.sin(q.r), q.z - x * Math.sin(q.r) + z * Math.cos(q.r)];
const fits = (q, o) => q !== o && !q.hang && half(q.t) && q.fl === H.fl && q.s === o.s, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// 모서리 칸의 옆에 조리대가 이어져 있으면 그쪽을 바라보게 꺾는다(그래야 가운데가 비는 ㄷ자가 된다)
function elbow(q, o) { const k = SIZE[q.s]; for (const s of [1, -1]) { const [x, z] = loc(q, s * (half(q.t) + .9) * k, 0); if (H.items.some(n => n !== o && fits(n, q) && Math.hypot(n.x - x, n.z - z) < .3)) return [s] } return [1, -1] }
// o가 붙을 수 있는 자리 모두: [x, z, 돌린 각]
function spots(o) {
  const l = [], k = SIZE[o.s], a = half(o.t), room = (x, z) => { const q = inHome(x, z, .5, .5, .5); return Math.hypot(q[0] - x, q[1] - z) < .12 }, put = (x, z, r) => { if (room(x, z) && !H.items.some(n => fits(n, o) && Math.hypot(n.x - x, n.z - z) < k)) l.push([x, z, r]) };
  for (const q of H.items) if (fits(q, o)) { for (const s of [1, -1]) put(...loc(q, s * (half(q.t) + a) * k, 0), q.r); if (q.t === 'kcorner' && o.t !== 'kcorner') for (const s of elbow(q, o)) put(...loc(q, 0, (D + a) * k), (q.r + s * H2 + Math.PI * 4) % (Math.PI * 2)) } return l;
}
// 조각을 r만큼 돌려 세운다. 위에 올려 둔 것(kids: [가구, 떨어진 거리 x, z])도 같이 돈다
function kitTurn(o, r, kids) { const a = r - o.r; o.r = r; if (a) for (const q of kids) { const [, x, z] = q; q[1] = x * Math.cos(a) + z * Math.sin(a); q[2] = -x * Math.sin(a) + z * Math.cos(a); q[0].r += a } }
// 끌고 있는 조각이 가까우면 착 붙인다. 위에 올려 둔 것(kids)도 같이 돈다
function kitSnap(o, kids = []) {
  if (o.hang || !half(o.t)) return; let b = null, bd = 1.05 * SIZE[o.s]; for (const p of spots(o)) { const d = Math.hypot(p[0] - o.x, p[1] - o.z); if (d < bd) { bd = d; b = p } }
  const key = b ? b.map(v => v.toFixed(1)).join() : ''; if (b) { [o.x, o.z] = b; kitTurn(o, b[2], kids); if (o.kitKey !== key) { tone(520, 780, 0, .09, 'triangle', .16); noise(0, .05, 1800, .2) } } o.kitKey = key;
}
// 새 조각은 있던 주방의 가까운 끝에 바로 붙여서 놓는다
function kitPut(t, s, x, z) {
  if (!half(t) || HANG.has(t)) return null; const o = { t, s, x, z, r: 0, fl: H.fl }, rad = FURN[t][1] * SIZE[s];
  return spots(o).filter(p => H.items.every(n => n.hang || n.on || !n.rad || half(n.t) || Math.hypot(n.x - p[0], n.z - p[1]) > (n.rad + rad) * .72)).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0] || null;
}
// 이어져 있는 조각 모두. 색은 한꺼번에 바뀐다
function kitMates(o) { if (o.hang || !half(o.t)) return [o]; const l = [o]; for (const a of l) for (const n of H.items) if (!l.includes(n) && fits(n, a) && dist(n, a) < 1.9 * SIZE[a.s]) l.push(n); return l }

/* ---------- 조리대를 돌아서 걷기 ----------
   가족은 목적지로 곧게 걷기 때문에, ㄷ자 안쪽으로 가려면 옆면에 걸려 멈춘다. 가는 길이 조리대에 막히면 조리대 모서리 바깥을 징검다리처럼 이어 가장 짧은 길을 찾고,
   다음에 디딜 곳을 돌려준다. 안 막혔으면 그대로 간다 */
let GR = null;
const hits = (q, ax, az, bx, bz) => { // 선이 조리대 네모(.3만큼 부풀림)를 지나는지. 처음부터 그 안에 있으면 나가게 둔다
  const c = Math.cos(q.r), s = Math.sin(q.r), k = SIZE[q.s], f = (x, z) => [(x - q.x) * c - (z - q.z) * s, (x - q.x) * s + (z - q.z) * c], [x0, z0] = f(ax, az), [x1, z1] = f(bx, bz), is = (x, z, w, d) => Math.abs(x) < w && Math.abs(z) < d; let w = half(q.t) * k + .3, d = D * k + .3;
  // 바짝 붙어 서 있으면(부딪힘은 동그라미로 재서, 조각 사이 틈에서는 몸통 안쪽까지 들어간다) 가운데 몸통만 본다. 그래야 바깥으로는 나가고, 조리대를 뚫고 건너편으로 가려다 멈춰 서지 않는다
  if (is(x0, z0, w, d) || is(x1, z1, w, d)) { w -= .35; d -= .6; if (is(x0, z0, w, d) || is(x1, z1, w, d)) return false }
  let a = 0, b = 1; for (const [p, v, e] of [[x0, x1 - x0, w], [z0, z1 - z0, d]]) { if (Math.abs(v) < 1e-6) { if (Math.abs(p) >= e) return false; continue } const t = [(-e - p) / v, (e - p) / v].sort((m, n) => m - n); a = Math.max(a, t[0]); b = Math.min(b, t[1]) } return a < b;
};
function kitWay(x, z, tx, tz) {
  const l = H.items.filter(o => !o.hang && half(o.t) && o.fl === H.fl); if (!l.length || !l.some(q => hits(q, x, z, tx, tz))) return [tx, tz]; const segs = H.segs?.[H.fl] || [], see = (a, b) => !l.some(q => hits(q, a[0], a[1], b[0], b[1])) && wallFree(a[0], a[1], b[0], b[1], segs), key = H.fl + segs.length + l.map(o => [o.x, o.z, o.r, o.s].join()).join('|');
  if (GR?.key !== key) { const n = []; for (const q of l) { const k = SIZE[q.s]; for (const a of [-1, 1]) for (const b of [-1, 1]) { const [u, v] = loc(q, a * (half(q.t) * k + .5), b * (D * k + .5)), e = inHome(u, v, .5, .5, .5); if (Math.hypot(e[0] - u, e[1] - v) < .1 && !l.some(o => { const c = Math.cos(o.r), s = Math.sin(o.r), y = SIZE[o.s]; return Math.abs((u - o.x) * c - (v - o.z) * s) < half(o.t) * y + .32 && Math.abs((u - o.x) * s + (v - o.z) * c) < D * y + .32 })) n.push([u, v]) } } GR = { key, n, e: n.map(a => n.map(b => a !== b && see(a, b) ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0)) } }
  const { n, e } = GR, to = n.map(a => see(a, [tx, tz]) ? Math.hypot(a[0] - tx, a[1] - tz) : 1e9); for (let i = 0; i < n.length; i++) { let ch = 0; for (let a = 0; a < n.length; a++) for (let b = 0; b < n.length; b++) if (e[a][b] && to[b] + e[a][b] < to[a] - .001) { to[a] = to[b] + e[a][b]; ch = 1 } if (!ch) break } // 목적지에서 거꾸로 센 거리
  let best = null, bd = 1e8; n.forEach((a, i) => { const d = Math.hypot(a[0] - x, a[1] - z); if (d > .25 && to[i] + d < bd && see([x, z], a)) { bd = to[i] + d; best = a } }); return best || [tx, tz];
}

/* ---------- ㄷ자, ㄱ자, 일자 주방 ----------
   [가구, 가로, 뒷벽에서 나온 거리, 돌린 각]. 벽에 거는 것은 둘째 숫자가 높이다.
   꺾인 주방은 모서리 조리대를 만들어야 놓는다. 아직 없는 서랍장과 오븐 자리에는 조리대를 놓고, 없는 벽걸이는 뺀다 */
const L_ = H2, R_ = -H2, SETS = {
  u: ['ㄷ자 주방', [['kcorner', -2.6, 0, 0], ['ksink', -.9, 0, 0], ['kcount', .9, 0, 0], ['kcorner', 2.6, 0, 0], ['kdraw', -2.6, 1.7, L_], ['kcount', -2.6, 3.5, L_], ['kstove', 2.6, 1.7, R_], ['koven', 2.6, 3.5, R_]], [['kcup', -2.5, 4.3], ['ktools', .9, 3.9], ['kcup', 2.5, 4.3]], [[0, 1.9], [0, 3.6]]],
  l: ['ㄱ자 주방', [['kcorner', -2.6, 0, 0], ['ksink', -.9, 0, 0], ['kstove', .9, 0, 0], ['koven', 2.7, 0, 0], ['kdraw', -2.6, 1.7, L_], ['kcount', -2.6, 3.5, L_]], [['kcup', -2.5, 4.3], ['khood', .9, 4.1], ['kcup', 2.7, 4.3]], [[-.3, 1.9], [1.6, 1.9]]],
  i: ['일자 주방', [['kdraw', -2.7, 0, 0], ['ksink', -.9, 0, 0], ['kstove', .9, 0, 0], ['koven', 2.7, 0, 0]], [['kcup', -2.6, 4.3], ['khood', .9, 4.1], ['kcup', 2.7, 4.3]], [[-.9, 1.9], [.9, 1.9]]]
}, BZ = -2.98;
const own = t => !locked('f:' + t), setLock = k => SETS[k][1].some(p => p[0] === 'kcorner') && !own('kcorner') ? 'kcorner' : '';
// 지금 가진 것으로 놓으면 나올 모습: [바닥에 놓는 것, 벽에 거는 것]
const setNow = k => [SETS[k][1].map(([t, ...q]) => [own(t) ? t : 'kcount', ...q]), SETS[k][2].filter(q => own(q[0]))];
const setPic = k => { const s = setLock(k) ? [SETS[k][1], SETS[k][2]] : setNow(k); return thumb('kit' + k + s.flat().map(q => q[0]).join(), () => mk(g => { for (const [t, x, z, r] of s[0]) { const q = makeFurn(t, FCOL[11]); q.position.set(x, 0, z); q.rotation.y = r; g.add(q) } for (const [t, x, y] of s[1]) { const q = makeFurn(t, FCOL[11]); q.position.set(x, y, -.86); g.add(q) } })) };
function kitSets(how) { return Object.keys(SETS).map(k => { const n = setLock(k); return `<button ${n ? `data-lk="${n}"` : `data-ks="${k}"`} class="kset${n ? ' lock' : ''}" aria-label="${SETS[k][0]}"><img alt="" src="${setPic(k)}">${n ? `<i class="how">${how(n)}</i>` : `<span>${SETS[k][0]}</span>`}</button>` }).join('') }
const STAY = new Set(['stairs', 'stairdn', 'eunwoo']);
/* 뒷벽을 따라 가장 알맞은 자리를 찾는다. 전에 쓰던 부엌이 있으면 그 자리부터. 그 자리에 있던 가구는 가까운 빈자리로 옮기고,
   자리가 없거나 새 주방과 겹치는 옛 부엌은 창고에 넣는다. 아무것도 없어지지 않고 되돌리기도 된다 */
function kitSet(k) {
  const [name, , , aisle] = SETS[k], [ps, hs] = setNow(k), fl = H.fl, segs = H.segs?.[fl] || [], floor = H.all.filter(o => o.fl === fl && !o.hang && !o.on && o.rad), old = floor.find(o => o.t === 'stove' || o.t === 'kstove'), b = H.box[fl], set = old && half(old.t) ? kitMates(old) : old ? [old] : [], ox = set.length ? set.reduce((a, o) => a + o.x, 0) / set.length : cam.position.x;
  const spot = (o, x0) => ps.some(([, x, z]) => Math.hypot(o.x - x0 - x, o.z - BZ - z) < o.rad * .78 + .9) || aisle.some(([x, z]) => Math.hypot(o.x - x0 - x, o.z - BZ - z) < o.rad * .7 + 1.1); let best = null, bc = 1e9;
  for (let x0 = b.x0 + 3.4; x0 <= b.x1 - 3.4; x0 += .25) {
    if (!ps.every(([t, x, z]) => { const e = half(t) + .02, q = clampIn(H.p[fl], x0 + x, BZ + z, .8, .5, .9); return Math.hypot(q[0] - x0 - x, q[1] - BZ - z) < .02 && wallFree(x0, BZ + 1, x0 + x, BZ + z, segs) && wallFree(x0 + x - e, BZ + z, x0 + x + e, BZ + z, segs) })) continue;
    const hit = floor.filter(o => spot(o, x0)); if (hit.some(o => STAY.has(o.t))) continue; const c = hit.filter(o => o !== old && !half(o.t)).length * 4 + Math.abs(x0 - ox); if (c < bc) { bc = c; best = [x0, hit] }
  }
  if (!best) { snd.no(); talk('놓을 자리가 없어! 방을 넓혀 보자!'); return null }
  const [x0, hit] = best, on = new Map(hit.map(o => [o, H.all.filter(q => q.on === o)])), gone = [...new Set(hit.flatMap(o => half(o.t) ? kitMates(o) : o.t === 'stove' ? [o] : []))], move = hit.filter(o => !gone.includes(o)), n = H.items.length - gone.length + ps.length; if (n > ITEMMAX) { snd.no(); talk('집이 꽉 찼어! 하나를 치워 볼까?'); return null }
  mark0(); const c = (gone.find(o => half(o.t)) || gone[0])?.c ?? 11; let kept = 0; for (const o of gone) { for (const q of H.all.filter(q => q.on === o)) { kept = 1; stash(q) } half(o.t) ? H.del(o) : (kept = 1, stash(o)) } /* 주방 조각은 언제든 다시 꺼낼 수 있어서 창고에 쌓지 않는다 */ for (const o of move) { o.rad0 = o.rad; o.rad = 0 }
  for (const [t, x, z, r] of ps) H.add([t, x0 + x, BZ + z, r, c, 1, fl]); for (const [t, x, y] of hs) if (H.items.length < ITEMMAX && H.all.every(o => o.fl !== fl || !o.hang || Math.hypot(o.x - x0 - x, o.y - y) > o.rad + .75)) H.add([t, x0 + x, y, 0, c, 1, fl]);
  const block = aisle.map(([x, z]) => ({ t: 'kcount', fl, hang: false, rad: 1.3, x: x0 + x, z: BZ + z })); H.all.push(...block);
  for (const o of move) {
    const q = o.t === 'fridge' && [4.5, -4.5].map(x => [x0 + x, BZ + .2]).find(([x, z]) => Math.hypot(clampIn(H.p[fl], x, z)[0] - x) < .05 && H.all.every(n => n === o || n.fl !== fl || n.hang || !n.rad || half(n.t) || Math.hypot(n.x - x, n.z - z) > n.rad * .8 + .9)); const [x, z] = q || H.free(o.t, o.x, o.z, fl), ok = q || H.all.every(n => n === o || n.fl !== fl || n.hang || n.on || !n.rad || Math.hypot(n.x - x, n.z - z) > (n.rad + o.rad0) * .72);
    o.rad = o.rad0; if (!ok) { kept = 1; for (const q of on.get(o)) stash(q); stash(o); continue } for (const q of on.get(o)) { q.x += x - o.x; q.z += z - o.z } if (q) o.r = 0; o.x = x; o.z = z;
  }
  H.all = H.all.filter(o => !block.includes(o)); H.settle(); H.go(fl); H.items.forEach(o => { if (half(o.t)) o.hop = 1 }); snd.yay(); for (let i = 0; i < 4; i++) setTimeout(() => edit && burst(H.sc, x0 + rnd(-3, 3), 2.6, BZ + rnd(1, 3), undefined, 20, 5), i * 180);
  H.save(); talk(kept ? '주방이 생겼다! 있던 가구는 창고에 넣었어!' : '주방이 생겼다! 여기서 요리하자!'); return [x0, BZ + 1.8, name];
}
share({ KITSETS: SETS });
})();
