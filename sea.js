// 바다: 선착장과 배, 하나씩 열리는 섬, 보물찾기, 낚시와 물고기 도감, 같이 노 젓기, 돌고래와 고래
Object.assign(IC, {
  boat: '<path d="M5 29h38l-7 13H12z" fill="#ff5a48"/><path d="M23 5v22" stroke="#a06a43" stroke-width="3.500"/><path d="M26 6q14 8 12 19H26z" fill="#fff" stroke="#c9d3ea" stroke-width="1.500"/>',
  rod: '<path d="M7 42L31 7" stroke="#a06a43" stroke-width="4.500"/><path d="M31 7q8 6 7 20" fill="none" stroke="#6b6f86" stroke-width="2"/><circle cx="38" cy="31" r="5.500" fill="#ff5a48"/><path d="M32.500 31a5.500 5.500 0 0 0 11 0z" fill="#fff"/>',
  row: '<path d="M10 38L34 14" stroke="#a06a43" stroke-width="4.500"/><path d="M30 12q2-8 11-7 1 9-6 12z" fill="#ffb01f"/><path d="M5 43q5-5 10 0t10 0 10 0" fill="none" stroke="#35b7e0" stroke-width="3.500"/>',
  map: '<path d="M5 11l12-5 14 5 12-5v31l-12 5-14-5-12 5z" fill="#ffe9b8"/><path d="M17 6v31M31 11v31" stroke="#e0bd74" stroke-width="2"/><path d="M10 31q7-12 14-7t11-8" fill="none" stroke="#a06a43" stroke-width="2.500" stroke-dasharray="1 5"/><path d="M33 12l6 6m0-6l-6 6" stroke="#e8482c" stroke-width="3.500"/>'
});
const PIER = { x: -1, z0: 61, z1: 79 }, DOCK = { x: 2.9, z: 78.5, h: 0 };
const SEA = { isles: [], goal: null, cam: 0, boost: 0, rowed: -9, f: null, pod: null, whale: null, slot: 0, warn: 0 };
S.sea = Object.assign({ open: 1, fish: {}, done: 0 }, load('sea', {}));
const seaSave = () => save('sea', S.sea), boatRide = () => P.ride && (P.ride.kind === 'boat' || P.ride.boat) ? P.ride : null, boatOf = o => o.boat || o;
const isleAt = (x, z, m = 0) => SEA.isles.find(i => Math.hypot(x - i.x, z - i.z) < i.r + m), atSea = () => mode === 'town' && Math.hypot(P.x, P.z) > 70 && P.y < 3 && (P.z > -50 || !!boatRide());

/* ---------- 배 ---------- */
function makeBoat() {
  const g = grp(), b = grp(g, 0, -.72, 0), hull = G('hull', () => tube([[0, .55, -3.4], [0, .15, -2], [0, .1, .8], [0, .6, 3.7]], [.7, 1.4, 1.45, .08], 26, 20));
  add(b, hull, '#ff5a48'); add(b, ball(1.02, 20), '#ff5a48', 0, .45, -3.05, { s: [1, .8, .5] }); add(b, rbox(2.5, .16, 4.6, .07), W, 0, 1.18, -.5); add(b, rbox(2.1, .2, 4.1, .08), '#d99a5b', 0, 1.24, -.5); for (const z of [-1.5, .1, 1.3]) add(b, rbox(2.1, .22, .6, .08), '#a5673f', 0, 1.42, z);
  add(b, cyl(.08, .08, 3.6, 12), W, 1.05, 2.9, -2.6); const flag = add(b, rbox(1.3, .8, .07, .03), '#ffd93b', 1.75, 4.2, -2.6); add(b, ball(.13, 10), '#ff5a48', 1.05, 4.75, -2.6);
  const oars = [-1, 1].map(s => { const o = grp(b, s * 1.25, 1.5, -.2); const q = grp(o); add(q, cyl(.07, .07, 3.4, 10), '#d99a5b', s * 1.1, 0, 0, { r: [0, 0, Math.PI / 2] }); add(q, rbox(.9, .09, .5, .04), '#ffb01f', s * 2.9, 0, 0); q.s = s; return q });
  const rod = grp(b, .9, 1.7, -.9); add(rod, cyl(.035, .07, 3.6, 8), '#a06a43', .9, 1.3, .4, { r: [.25, 0, -.65] }); rod.visible = false;
  let t = rnd(0, 6), a = 0;
  return { g, b, rod, kind: 'boat', seat: [0, 1.32, -1.35], speed: 12, step(dt, sp) { t += dt; a += dt * (sp > .5 ? 2.2 + sp * .22 : 0); b.position.y = -.72 + Math.sin(t * 1.7) * .09; b.rotation.z = Math.sin(t * 1.3) * .035; b.rotation.x = Math.sin(t * 1.1) * .025 - Math.min(.06, sp * .004); flag.rotation.y = Math.sin(t * 5) * .25; for (const q of oars) { q.rotation.y = q.s * Math.sin(a) * .55 * (sp > .5 ? 1 : .2); q.rotation.z = q.s * (-.3 + Math.cos(a) * .16) } } };
}

/* ---------- 섬 ---------- */
const candy = (g, x, z, c, h = 3.4) => { add(g, cyl(.13, .13, h, 12), W, x, h / 2, z); add(g, cyl(1.15, 1.15, .4, 28), c, x, h + .9, z, { r: [Math.PI / 2, 0, 0] }); add(g, torus(.72, .13), W, x, h + .9, z + .2); add(g, ball(.27, 12), W, x, h + .9, z + .16) };
const bush = (g, x, z, c = '#5cc979', s = 1) => { for (const [a, b, r] of [[0, 0, .8], [.75, .1, .58], [-.7, .15, .6]]) add(g, ball(r * s, 14), c, x + a * s, r * .6 * s, z + b * s) };
// 섬마다 [이름, 크기, 모래색, 풀색, 꾸미기(g) -> 누르면 노는 물건들, 카드색]
const ISLES = [
  ['거북이 섬', 50, 125, 12, '#ffe2a3', '#86d66a', '#d6f3cf', g => {
    palm(g, -7, -5, 1.1); palm(g, 7, -6, 1.25); palm(g, 8, 3, .9); bush(g, -8, 2); bush(g, 3, -8, '#6fd38a');
    const t = grp(g, 0, 0, -4); add(t, dome(2.6), '#3fae67', 0, .6); add(t, cyl(2.75, 2.6, .5, 30), '#ffe08a', 0, .55); for (const [x, z] of [[0, 0], [1.25, .3], [-1.25, .3], [.6, -1.1], [-.6, -1.1], [.6, 1.25], [-.6, 1.25]]) add(t, ball(.55, 12), '#2f9e6e', x, .6 + Math.sqrt(Math.max(.1, 6.7 - x * x - z * z)) * .93, z, { s: [1, .35, 1] }); const h = grp(t, 0, 1.2, 2.9); add(h, ball(.95), '#a8df7e', 0, .1, .2); for (const s of [-1, 1]) { add(h, ball(.17, 10), K, s * .4, .35, .95); add(t, ball(.7, 14), '#a8df7e', s * 2.2, .35, 1.6, { s: [1.2, .5, 1] }); add(t, ball(.6, 14), '#a8df7e', s * 2.1, .35, -1.6, { s: [1.2, .5, 1] }) }
    return [[t, '큰 거북이', 0, 0, 2.4, 4, () => { h.nod = 1; snd.star(); cheer(); talk(pick(['안녕! 나는 백 살 거북이야!', '보물은 모래 속에 숨어 있단다!', '천천히, 천천히 놀다 가렴!'])) }, dt => { h.nod = Math.max(0, (h.nod || 0) - dt * .5); h.rotation.x = Math.sin(h.nod * 18) * .25 * h.nod; h.position.z = 2.9 + Math.sin(now * .8) * .15 }, 3]] }],
  ['공룡 뼈 섬', -62, 128, 13, '#ecd6a0', '#a9c96a', '#fff0c4', g => {
    const bone = '#fffaf0'; bush(g, -9, 3, '#8fbf57'); bush(g, 9, -2, '#8fbf57', 1.1); palm(g, -9, -4, 1.1); palm(g, 8, -7, 1); for (const [x, z, r] of [[9, 3, 1], [-5, -9, 1.3], [5, -9, .9]]) add(g, ball(r, 10), '#b9b3a4', x, r * .4, z, { s: [1.1, .8, 1] });
    const s = grp(g, 0, 0, -4); for (let i = 0; i < 9; i++) add(s, ball(.42, 12), bone, -4.4 + i * 1.05, 2.5 + Math.sin(i * .45) * .6, 0); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) add(s, torus(1.15, .13, 2.3), bone, -2 + i * .95, 1.9, q * .05, { r: [q > 0 ? 0 : Math.PI, Math.PI / 2, 0] }); for (const x of [-2.2, 2]) for (const z of [-.9, .9]) add(s, capsule(.2, 1.5), bone, x, 1, z); const h = grp(s, 5, 3.4, 0); add(h, rbox(2.1, 1.1, 1.3, .4), bone, .3, .2); add(h, rbox(1.8, .4, 1.1, .18), bone, .4, -.6); for (const z of [-1, 1]) add(h, ball(.26, 10), K, .1, .4, z * .6); for (let i = 0; i < 5; i++) add(h, cyl(.1, .01, .3, 6), W, .1 + i * .3, -.3, .55, { r: [Math.PI, 0, 0] });
    return [[s, '공룡 뼈', 0, 0, 1.6, 4, () => { h.nod = 1; snd.roar(); talk(pick(['크앙! 티라노사우루스 뼈다!', '와! 정말 커다란 공룡이었네!', '덜그럭덜그럭! 뼈가 움직였어!'])) }, dt => { h.nod = Math.max(0, (h.nod || 0) - dt * .6); h.rotation.z = Math.abs(Math.sin(h.nod * 14)) * .35 * h.nod }, 5]] }],
  ['사탕 섬', -5, 178, 12, '#ffd6ea', '#c9f0d8', '#ffe1ef', g => {
    candy(g, -7, -5, '#ff6fae', 4); candy(g, 7.5, -5, '#8b7bff', 3.4); candy(g, -8.5, 2, '#ffb01f', 2.8); candy(g, 8.5, 2, '#35c9c0', 2.6); for (const [x, z, c] of [[-4, -8, '#ff9cc6'], [4, -8, '#b98af0'], [0, 9.500, '#ffd93b'], [-6, 6.500, '#8fd6f5']]) { add(g, ball(.75, 16), c, x, .55, z, { s: [1, .8, 1] }) }
    const c = grp(g, 0, 0, -4); add(c, cyl(1.7, .9, 3, 24), '#e2a35c', 0, 1.5); for (let i = 0; i < 4; i++) add(c, torus(1.05 + i * .2, .07), '#b97a3a', 0, .5 + i * .7, 0, { r: [Math.PI / 2, 0, 0] }); add(c, ball(1.75), '#ff9cc6', 0, 3.7); add(c, ball(1.4), '#fff6e0', 0, 5.2); add(c, ball(1), '#a8e6cf', 0, 6.4); add(c, ball(.36, 12), '#e8392c', 0, 7.5);
    return [[c, '큰 아이스크림', 0, 0, .4, 3.6, () => { hop3(c); snd.bite(); cheer(); burst(V.sc, P.x, 3, P.z, ['#ff9cc6', '#fff', '#a8e6cf'], 24, 5); talk(pick(['냠냠! 딸기 맛이다!', '차갑고 달콤해!', '사탕 섬 최고!'])) }, null, 9]] }],
  ['해적 섬', 95, 165, 14, '#f1d18b', '#9fcf6a', '#d9d3ff', g => {
    palm(g, -9, -5, 1.2); palm(g, 10, 1, 1); palm(g, -10, 4, .9); bush(g, 4, -10);
    const s = grp(g, 0, 0, -5.5); s.rotation.z = -.08; add(s, G('ship', () => tube([[-5.5, 2.2, 0], [-3.5, 1, 0], [2.5, .9, 0], [6, 2.6, 0]], [1.2, 2, 2, .2], 26, 18)), '#8a5a35'); add(s, rbox(9, .3, 3, .1), '#c98f5e', -.4, 2.5, 0); add(s, rbox(2.8, 1.5, 3, .15), '#a5673f', -4, 3.3, 0); add(s, cyl(.2, .26, 8, 14), '#a5673f', 1, 6, 0); add(s, rbox(5, 3.4, .12, .05), '#2f3550', 1, 7.3, .2); add(s, ball(.72), W, 1, 7.6, .32, { s: [1, .95, .25] }); for (const q of [-1, 1]) { add(s, ball(.18, 10), '#2f3550', 1 + q * .27, 7.65, .52, { s: [1, 1, .3] }); add(s, capsule(.1, 1.5), W, 1, 6.6, .3, { r: [0, 0, q * 1.1] }) }
    const k = grp(g, -5.500, 0, 1.5); add(k, cyl(.42, .5, 2.2, 18), '#3c4257', 0, 1.1, .4, { r: [1.05, 0, 0] }); for (const q of [-1, 1]) add(k, cyl(.55, .55, .22, 18), '#a5673f', q * .62, .55, 0, { r: [0, 0, Math.PI / 2] });
    const r = grp(g, 6.5, 0, 1); add(r, cyl(.12, .14, 2.4, 12), '#a5673f', 0, 1.2); const p = grp(r, 0, 2.4, 0); add(p, ball(.5), '#e8392c', 0, .5, 0, { s: [.85, 1.15, .85] }); add(p, ball(.38), '#e8392c', 0, 1.2, .05); add(p, cyl(.02, .17, .35, 10), '#ffd93b', 0, 1.15, .5, { r: [1.5, 0, 0] }); for (const q of [-1, 1]) { add(p, ball(.09, 8), K, q * .2, 1.3, .32); add(p, ball(.32, 12), '#3f7df0', q * .42, .5, -.05, { s: [.35, 1.1, .8] }) }
    return [[s, '해적선', 0, 0, .9, 4, () => { hop3(s); snd.yay(); talk(pick(['나는 바다의 해적 왕이다!', '닻을 올려라! 출발!'])) }, null, 10], [k, '대포', 0, 0, 3, 2.6, () => { tone(120, 40, 0, .5, 'square', .16); noise(0, .5, 700, .3, 100); for (let i = 0; i < 4; i++) setTimeout(() => { snd.star(); burst(V.sc, SEA.isles[3].x - 6 + rnd(-4, 4), rnd(7, 11), SEA.isles[3].z + 6 + rnd(-3, 3), undefined, 34, 7, 6) }, 350 + i * 330); talk('펑! 불꽃놀이다!') }, null, 4], [p, '앵무새', 0, 0, 3, 2.6, () => { hop3(p); tone(900, 1500, 0, .12, 'square', .05); tone(1400, 800, .16, .16, 'square', .05); talk(pick(['안녕! 안녕! 나는 앵무새!', '보물! 보물! 모래를 파 봐!', '아준이 최고! 최고!'])) }, null, 5]] }]
];
const hop3 = o => { o.hp = 1 };
function makeIsle(i) { const [, , , r, sand, green, , deco] = ISLES[i], g = grp(); add(g, cyl(r, r + 3.2, 1.7, 48), sand, 0, -1); add(g, cyl(r * .72, r * .76, .3, 40), green, 0, -.14); return { g, play: deco(g) } }
const showAct = (a, on) => { for (const [l, v] of [[V.acts, a], [V.picks, a.obj]]) { const i = l.indexOf(v); if (on && i < 0) l.push(v); if (!on && i >= 0) l.splice(i, 1) } a.obj.visible = on };
function mound() { const g = grp(); add(g, ball(1, 20), '#e9b96a', 0, -.12, 0, { s: [1.15, .5, 1.15] }); for (const q of [-1, 1]) add(g, rbox(1.25, .1, .3, .05), '#e8392c', 0, .44, 0, { r: [0, q * .78, 0], flat: 1 }); return g }
function makeChest() { const g = grp(); add(g, rbox(1.9, .95, 1.25, .1), '#a5673f', 0, .5); for (const x of [-.7, .7]) add(g, rbox(.2, 1, 1.32, .05), '#ffcf2e', x, .5); add(g, ball(.6, 16), glow('#ffcf2e', .5), 0, .85, 0, { s: [1.3, .5, .85] }); const lid = grp(g, 0, 1, -.62); add(lid, rbox(1.95, .5, 1.3, .2), '#b97a4a', 0, .2, .65); for (const x of [-.7, .7]) add(lid, rbox(.2, .54, 1.36, .1), '#ffcf2e', x, .2, .65); add(lid, rbox(.36, .42, .14, .05), '#ffcf2e', 0, 0, 1.32); g.lid = lid; return g }
const MARKS = [[-4.5, 4], [4.5, 5], [0, 8], [6.8, -1.5]], JUNK = ['조개껍데기가 나왔어!', '꽃게가 까꿍! 다른 곳을 파 보자!', '빈 병이다! 다른 곳을 파 보자!', '반짝이는 돌이다! 다른 곳도 파 보자!'];

function seaInit() {
  const sc = V.sc; { // 선착장
    const g = grp(sc, PIER.x, 0, (PIER.z0 + PIER.z1) / 2), L = PIER.z1 - PIER.z0; for (let i = 0; i < L; i++) add(g, rbox(3.1, .2, .92, .05), i % 2 ? '#d99a5b' : '#cf8f50', 0, -.1, i - L / 2 + .5); for (let z = -L / 2 + 5; z < L / 2 + 1; z += 5) for (const s of [-1, 1]) { add(g, cyl(.17, .19, 2.6, 12), '#a5673f', s * 1.5, -.5, z - .3); add(g, ball(.24, 12), W, s * 1.5, .85, z - .3) }
    const s = grp(sc, PIER.x - 4.2, 0, 61.5); for (const q of [-1, 1]) add(s, cyl(.12, .14, 3, 12), '#a5673f', q * 1.5, 1.5); sign(s, '배 타는 곳', '#3f7df0', 4, 0, 2.7, .1); g.userData.isle = 'pier'; SEA.pier = g }
  V.boat = V.ride(makeBoat(), DOCK.x, DOCK.z, DOCK.h, '배', '배 출발! 바다로 나가자!'); V.boat.act.r = 5.7; V.boat.act.via = 1; V.boat.at = 'pier';
  ISLES.forEach(([name, x, z, r], i) => {
    const m = makeIsle(i), g = m.g, is = { i, name, x, z, r, g, marks: [] }; g.position.set(x, 0, z); g.userData.isle = is; sc.add(g); SEA.isles.push(is);
    const foam = [r + 2.6, r + 4.4].map((q, k) => add(g, new T.RingGeometry(q, q + .6, 56), mat('#ffffff', { transparent: true, opacity: .75 - k * .3 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 })); V.steps.push(() => { if (g.visible) for (const f of foam) f.scale.setScalar(1 + Math.sin(now + f.id) * .012) });
    for (const [o, n, dx, , dz, ar, run, tick, h] of m.play) { const wp = o.position; V.act(o, n, x + wp.x + dx, z + wp.z + dz, ar, run, h); V.obs.push({ x: x + wp.x, z: z + wp.z, r: Math.min(2.4, n === '앵무새' || n === '대포' ? .8 : 2.2) }); const y0 = wp.y; V.steps.push(dt => { if (!g.visible) return; tick?.(dt); if (o.hp) { o.hp = Math.max(0, o.hp - dt * 1.6); o.position.y = y0 + Math.abs(Math.sin(o.hp * 9)) * o.hp * .7 } }) }
    for (const [mx, mz] of MARKS) { const o = mound(); o.position.set(mx, 0, mz); g.add(o); const a = V.act(o, '보물 자리', x + mx, z + mz, 1.5, () => dig(is, a), 2.6); is.marks.push(a) }
    is.chest = makeChest(); g.add(is.chest); is.chest.visible = false; hideChest(is);
    if (i >= S.sea.open) { const c = is.mist = grp(sc, x, 0, z), f = mat('#eef6ff', { transparent: true, opacity: .93 }); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, q = k % 2 ? r + 1 : r * .55; add(c, ball(k % 3 ? 5.5 : 7, 14), f, Math.cos(a) * q, 1.5 + k % 3 * 2.4, Math.sin(a) * q, { flat: 1 }).castShadow = false } add(c, ball(8, 14), f, 0, 6, 0, { flat: 1 }); c.userData.isle = is }
  });
  monInit(); SEA.near = add(sc, ball(.32, 14), '#ff5a48', 0, -40, 0); add(SEA.near, dome(.33), W, 0, .01, 0); // 찌
}
const isOpen = is => !!is.mon || is.i < S.sea.open; // 몬스터 섬(hero.js)은 처음부터 열려 있다
function openIsle(n) { if (n <= S.sea.open) return; for (let i = S.sea.open; i < n; i++) { const m = SEA.isles[i].mist; if (m) m.fade = 1 } S.sea.open = n; seaSave() }

/* ---------- 보물찾기 ---------- */
function hideChest(is) { is.key = Math.floor(rnd(0, MARKS.length)); is.found = 0; is.chest.visible = false; for (const a of is.marks) showAct(a, true) }
function dig(is, a) {
  const k = is.marks.indexOf(a), [x, z] = MARKS[k]; P.h = Math.atan2(is.x + x - P.x, is.z + z - P.z); kid.pose = 'work'; talk('영차, 영차! 파 보자!'); [0, .4, .8].forEach(t => noise(t, .16, 900, .2)); const o = a.obj;
  chain([1.3, q => { o.position.y = -q * .55; if (Math.random() < .25) burst(V.sc, is.x + x, .4, is.z + z, ['#e9b96a', '#ffe2a3'], 3, 3.5) }], [.01, () => {
    showAct(a, false); o.position.y = 0; kid.pose = 'stand'; if (k !== is.key) { snd.no(); return talk(pick(JUNK)) }
    is.found = 1; const c = is.chest; c.visible = true; c.position.set(x, 0, z); c.t = 0; c.lid.rotation.x = 0; for (const m of is.marks) showAct(m, false); snd.yay(); cheer(3); for (let i = 0; i < 4; i++) setTimeout(() => burst(V.sc, is.x + x, 1.8, is.z + z, ['#ffd93b', '#fff3b8', '#ffb01f'], 26, 8), i * 280);
    const fresh = is.i + 1 === S.sea.open, last = is.i === ISLES.length - 1, first = fresh && !(last && S.sea.done); if (first) { stars(5); if (last) { S.sea.done = 1; seaSave(); talk('해적의 보물이다! 바다 탐험 대성공! 별 다섯 개!') } else { openIsle(is.i + 2); talk(`보물이다! 지도 조각을 찾았어! ${ISLES[is.i + 1][0]}이 열렸어!`) } } else { stars(2); talk('보물이다! 별 두 개!') }
  }]);
}

/* ---------- 배 몰기 ---------- */
function headTo(gx, gz, skip) { // 마을이나 다른 섬이 길을 막으면 옆으로 돌아간다
  let best = null, bd = 1e9; const dx = gx - P.x, dz = gz - P.z, L = Math.hypot(dx, dz) || .01;
  for (const c of [{ x: 0, z: 0, R: 80, pier: 1 }, { x: N2.x, z: N2.z, R: N2.r + 8 }, ...SEA.isles.map(i => ({ x: i.x, z: i.z, R: i.r + (isOpen(i) ? 5 : 11), i }))]) { if (c.i && c.i === skip) continue; const cx = c.x - P.x, cz = c.z - P.z, D = Math.hypot(cx, cz), al = (cx * dx + cz * dz) / L, off = (cx * dz - cz * dx) / L; if (al < 0 || al > L + (c.pier ? -4 : 0) || Math.abs(off) > c.R - .5 || D > bd) continue; if (c.pier && skip === 'pier' && L < 12) continue; bd = D; const s = off > 0 ? -1 : 1; best = Math.atan2(cx, cz) + s * (D > c.R ? Math.asin(c.R / D) : 1.65) }
  return best ?? Math.atan2(dx, dz);
}
function boatHit() {
  const push = (x, z, q) => { const dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz) || .01; if (d >= q) return false; P.x = x + dx / d * q; P.z = z + dz / d * q; return true }; let hit = null;
  if (push(N2.x, N2.z, N2.r + 5)) hit = 'pier'; if (push(0, 0, 76.5)) hit = 'pier'; { const dx = P.x - PIER.x; if (Math.abs(dx) < 3.4 && P.z > 60 && P.z < PIER.z1 + 1.6) { if (P.z > PIER.z1 && Math.abs(dx) < 2) P.z = PIER.z1 + 1.6; else P.x = PIER.x + (Math.sign(dx) || 1) * 3.4; hit = 'pier' } }
  for (const i of SEA.isles) if (push(i.x, i.z, isOpen(i) ? i.r + 4 : i.r + 9)) { hit = i; if (!isOpen(i)) { SEA.goal = null; if (now - SEA.warn > 6) { SEA.warn = now; snd.no(); talk(`안개가 가득해! ${ISLES[S.sea.open - 1][0]}에서 지도 조각을 먼저 찾자!`) } } }
  const d = Math.hypot(P.x, P.z); if (d > 212) { P.x *= 212 / d; P.z *= 212 / d; if (now - SEA.warn > 6) { SEA.warn = now; talk('여기부터는 너무 먼 바다야! 돌아가자!') } } return hit;
}
function boatMove(dt) {
  const o = P.ride; SEA.boost = Math.max(0, SEA.boost - dt); let w = null; const push = SEA.boost > 0, G0 = SEA.goal;
  if (SEA.f) { SEA.goal = null; P.held = 0 }
  else if (JOY.on) { SEA.goal = null; w = joyWay() }
  else if (P.held && !drag) { SEA.goal = null; ray.setFromCamera(ptr, cam); const g = groundAt(ptr), q = ray.ray.direction; w = g && Math.hypot(g.x - P.x, g.z - P.z) < 120 ? Math.atan2(g.x - P.x, g.z - P.z) : Math.atan2(q.x, q.z); if (g && Math.hypot(g.x - P.x, g.z - P.z) < 2.5) w = null }
  else if (G0) { const p = G0 === 'pier' ? DOCK : G0, d = Math.hypot(p.x - P.x, p.z - P.z); if (d < (G0 === 'pier' ? 5 : G0.r + 6) || (G0 === 'pier' && Math.abs(P.x - PIER.x) < 5.5 && P.z > 66 && P.z < PIER.z1 + 4)) { SEA.goal = null; seaOff(o); return 0 } w = headTo(p.x, p.z, G0) }
  if (w !== null) { const da = angle(w - P.h); P.h += clamp(da, -1, 1) * dt * 2.1; o.v = lerp(o.v, o.speed * (push ? 1.75 : 1) * clamp(Math.cos(da), .35, 1), dt * 1.8) } else o.v = lerp(o.v, push && !SEA.f ? o.speed * 1.2 : 0, dt * (push ? 1.8 : SEA.f ? 4 : 1.2));
  P.x += Math.sin(P.h) * o.v * dt; P.z += Math.cos(P.h) * o.v * dt; const hit = boatHit(); if (hit) o.v = Math.min(o.v, 6); const s = nearShore(7); if (!s) o.at = null; $('b-off').classList.toggle('hint', !!s && s !== o.at && !SEA.goal && !SEA.f);
  o.g.position.set(P.x, 0, P.z); o.g.rotation.y = P.h; o.x = P.x; o.z = P.z; P.y = 0; return o.v > .3 ? o.v : 0;
}
function shores() { return [{ s: 'pier', d: Math.hypot(P.x - DOCK.x, P.z - DOCK.z) - 2 }, ...SEA.isles.filter(isOpen).map(i => ({ s: i, d: Math.hypot(P.x - i.x, P.z - i.z) - i.r }))].sort((a, b) => a.d - b.d) }
const nearShore = m => { const q = shores()[0]; return q.d < m ? q.s : null };
function park(s, a) { const o = V.boat; o.at = s; if (s === 'pier') Object.assign(o, DOCK); else { a ??= Math.atan2(DOCK.x - s.x, DOCK.z - s.z); o.x = s.x + Math.sin(a) * (s.r + 4); o.z = s.z + Math.cos(a) * (s.r + 4); o.h = a } o.v = 0; o.g.position.set(o.x, 0, o.z); o.g.rotation.y = o.h; o.act.x = o.x; o.act.z = o.z }
function seaOff(o, cb) { // 가장 가까운 땅에 내린다
  stopFish(); SEA.goal = null; SEA.boost = 0; if (o.kind !== 'boat') { const q = isleAt(P.x, P.z, 13); if (q && !isOpen(q)) openIsle(q.i + 1) } const s = shores()[0].s, own = o.kind === 'boat'; P.ride = null; P.y = 0; P.tx = null; P.held = 0; $('b-off').classList.remove('hint');
  if (s === 'pier') { if (own) park(s); detach(PIER.x + (own ? .4 : -.4), PIER.z1 - (own ? 1.6 : 3), Math.PI) } else { const a = Math.atan2(P.x - s.x, P.z - s.z), b = a + (own ? 0 : .14); if (own) park(s, a); if (s.found) hideChest(s); detach(s.x + Math.sin(b) * (s.r - 1.3), s.z + Math.cos(b) * (s.r - 1.3), a + Math.PI) }
  collide(.6); snapSea(); hud(); snd.water(); if (s === 'pier') talk('마을에 도착! 재미있었다!'); else if (s.mon) { snd.yay(); landMon() } else { snd.yay(); talk(`${s.name}에 도착! 빨간 표시를 파 보자!`) } cb?.();
}
const snapSea = () => { SEA.cam = P.h };
function sailTo(s) { stopFish(); if (s !== 'pier' && !isOpen(s)) { snd.no(); return talk(`안개가 가득해! ${ISLES[S.sea.open - 1][0]}에서 지도 조각을 먼저 찾자!`) } SEA.goal = s; talk(s === 'pier' ? '마을로 돌아가자!' : s.name + '으로 출발!') }
function softOff() { if (SEA.f) stopFish(); const s = nearShore(11); if (P.ride.kind !== 'boat') { if (s) seaOff(P.ride); else talk('섬에 도착하면 내리자!'); return } if (s) return seaOff(P.ride); sailTo(shores()[0].s) }
function seaTap() { // 배에서 화면을 눌렀을 때
  if (!boatRide()) return false; if (SEA.f) { fishTap(); return true } if (SEA.pod?.on && find(SEA.pod.l, 'dol')) { snd.star(); burst(V.sc, P.x, 3, P.z, ['#ffd93b', '#fff'], 14, 5); talk('돌고래야, 안녕!'); SEA.pod.hi = 1; return true }
  if (P.ride.kind !== 'boat') return true; if (find([V.boat.g], 'act')) { special(); return true } const s = find([SEA.pier, ...SEA.isles.map(i => i.mist || i.g), ...SEA.isles.filter(i => i.mist).map(i => i.g)], 'isle') || (ray.intersectObjects(V.ground, true)[0] ? 'pier' : null); if (!s) return false; snd.tap(); if (s !== 'pier' || Math.hypot(P.x - DOCK.x, P.z - DOCK.z) > 9) sailTo(s); else seaOff(P.ride); return true;
}
function seaWalk() { // 걸어 다닐 때: 섬에서는 섬 안에, 선착장에서는 다리 위에
  const s = isleAt(P.x, P.z, 5); if (s) { const dx = P.x - s.x, dz = P.z - s.z, d = Math.hypot(dx, dz); if (d > s.r - .9) { P.x = s.x + dx / d * (s.r - .9); P.z = s.z + dz / d * (s.r - .9) } return true }
  if (!P.ride && P.z > 0 && Math.abs(P.x - PIER.x) < 3.2 && Math.hypot(P.x, P.z) > 66.5) { P.x = clamp(P.x, PIER.x - 1.2, PIER.x + 1.2); P.z = Math.min(P.z, PIER.z1 - .6); return true } return false;
}
const seaGround = (x, z) => !!isleAt(x, z) || nextGround(x, z) || (!P.ride && z > 0 && Math.abs(x - PIER.x) < 3 && z < PIER.z1 + 2);
function seaCam(tall) { const o = P.ride, d = 21 * (tall > 1 ? 1.3 : 1); SEA.cam += angle(P.h - SEA.cam) * .02; const s = Math.sin(SEA.cam), c = Math.cos(SEA.cam); want.set(P.x - s * d, d * .4 + 1.5, P.z - c * d); look.set(P.x + s * 7, 1.2, P.z + c * 7) }
function ashore() { if (boatRide()) dismount(); if (atSea()) { place(PIER.x, 57, Math.PI); collide(.6) } }

/* ---------- 같이 노 젓기 ---------- */
function rowPush() {
  const o = boatRide(); if (!o) return; if (SEA.f) stopFish(); snd.water(); tone(300, 520, 0, .16, 'triangle', .12); if (o.kind !== 'boat') { emote(7, o.from); return talk('영차!') } if (pulled('me')) return; const f = Object.values(FR).find(q => q.on === o); talk(f ? f.name + '랑 같이 영차, 영차!' : '영차!'); if (f) SEA.boost = Math.max(SEA.boost, 2.6);
}
function pulled(who) { // 배 주인 화면에서 힘을 모은다. 둘이 2.5초 안에 저으면 더 빨라진다
  const both = SEA.by && SEA.by !== who && now - SEA.rowed < 2.5; SEA.by = who; SEA.rowed = now; SEA.boost = both ? 4 : Math.max(SEA.boost, 1.6); if (both) { snd.star(); burst(V.sc, P.x, 2.5, P.z, undefined, 24, 6); talk('같이 영차영차! 정말 빠르다!') } return both;
}
function rowed(r) { if (P.ride?.kind !== 'boat' || r.d.c !== N.uid) return; snd.water(); if (!pulled(r.id)) talk(nmOf(r.d) + ': 영차!', true) }

/* ---------- 낚시와 도감 ---------- */
function fishM(c, d, { s = [1.25, .8, .5], tail = d, stripe, spike, eye = .16 } = {}) { const g = grp(); add(g, ball(1), c, 0, 0, 0, { s }); add(g, cyl(.02, .62, .8, 4), tail, -s[0] - .32, 0, 0, { r: [0, 0, -Math.PI / 2], s: [1, 1, .28] }); add(g, cyl(.02, .5, .6, 4), tail, -.1, s[1] + .12, 0, { r: [0, 0, .5], s: [1, 1, .2] }); for (const q of [-1, 1]) { add(g, ball(eye * 1.5, 12), W, s[0] * .6, s[1] * .28, q * s[2] * .74); add(g, ball(eye, 10), K, s[0] * .66, s[1] * .28, q * s[2] * .9); add(g, ball(.3, 10), tail, 0, -.15, q * s[2], { s: [1, .6, .3] }) } if (stripe) for (const x of [-.45, .3]) add(g, ball(1), stripe, x, 0, 0, { s: [.13, s[1] * .98, s[2] * 1.12] }); if (spike) for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y), m = add(g, cyl(.01, .07, .3, 5), spike, Math.cos(a) * r * s[0], y * s[1], Math.sin(a) * r * s[2]); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)) } return g }
function octo(c, n, squid) { const g = grp(); add(g, ball(.85), c, 0, .5, 0, { s: squid ? [.62, 1.35, .62] : [1, 1.05, 1] }); if (squid) for (const s of [-1, 1]) add(g, cyl(.02, .5, .8, 4), c, s * .5, 1.4, 0, { r: [0, 0, s * -.8], s: [1, 1, .2] }); for (const s of [-1, 1]) { add(g, ball(.2, 12), W, s * .3, .42, squid ? .52 : .76); add(g, ball(.12, 10), K, s * .3, .42, squid ? .68 : .92) } for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a), z = Math.sin(a); add(g, tube([[x * .4, -.1, z * .4], [x * .7, -.7, z * .7], [x * 1.05, -.95, z * 1.05]], [.2, .16, .05], 8, 8), c) } return g }
const FISH = [ // 이름, 사는 곳(섬 번호, 없으면 어디나), 모양
  ['고등어', null, () => fishM('#4a86c9', '#2f5f9e', { s: [1.5, .62, .42], stripe: '#2f5f9e' })], ['흰동가리', null, () => fishM('#ff8a2e', '#ff6a1f', { stripe: W })], ['복어', null, () => fishM('#ffe08a', '#e0a93e', { s: [1.05, 1, 1], spike: '#e0a93e' })], ['분홍 해파리', null, () => { const g = grp(); add(g, dome(1), mat('#ff9cc6', { transparent: true, opacity: .85 }), 0, .2); for (let i = 0; i < 6; i++) { const a = i * 1.05; add(g, tube([[Math.cos(a) * .6, .2, Math.sin(a) * .6], [Math.cos(a) * .7, -.4, Math.sin(a) * .5], [Math.cos(a) * .5, -1.1, Math.sin(a) * .6]], [.1, .09, .03], 8, 6), '#ffc3dd') } for (const s of [-1, 1]) add(g, ball(.12, 10), K, s * .3, .5, .85); return g }],
  ['꽃게', 0, () => { const g = grp(); add(g, ball(.9), '#ff5a48', 0, 0, 0, { s: [1.25, .7, .8] }); for (const s of [-1, 1]) { add(g, cyl(.05, .05, .5, 8), '#ff5a48', s * .35, .7, .3); add(g, ball(.17, 10), W, s * .35, .98, .3); add(g, ball(.1, 8), K, s * .35, 1, .43); add(g, ball(.42, 14), '#ff7a59', s * 1.55, .55, .3); add(g, capsule(.12, .5), '#ff5a48', s * 1.25, .15, .2, { r: [0, 0, s * -.8] }); for (let i = 0; i < 3; i++) add(g, capsule(.08, .6), '#e8482c', s * 1.15, -.5, -.4 + i * .35, { r: [0, 0, s * .8] }) } return g }], ['아기 거북이', 0, () => { const g = grp(); add(g, dome(1), '#3fae67', 0, -.1); add(g, cyl(1.05, 1, .22, 24), '#ffe08a', 0, -.15); add(g, ball(.4), '#a8df7e', 0, .1, 1.25); for (const s of [-1, 1]) { add(g, ball(.08, 8), K, s * .18, .2, 1.6); for (const z of [-.6, .7]) add(g, ball(.38, 12), '#a8df7e', s * .95, -.2, z, { s: [1.2, .4, .7] }) } g.rotation.x = .3; return g }],
  ['문어', 1, () => octo('#e8605a', 8)], ['오징어', 1, () => octo('#ffc7b0', 7, 1)], ['무지개 물고기', 2, () => { const g = fishM('#8b7bff', '#ff6fae', { tail: '#ffd93b' }); for (const [x, c] of [[-.6, '#ff5a80'], [-.25, '#ffb01f'], [.1, '#ffe95c'], [.42, '#5ccf76']]) add(g, ball(1), c, x, 0, 0, { s: [.16, .82 - Math.abs(x) * .3, .53 - Math.abs(x) * .1] }); return g }], ['불가사리', 2, () => { const g = grp(); for (let i = 0; i < 5; i++) { const a = i * 1.2566; add(g, tube([[0, 0, 0], [Math.sin(a) * .7, Math.cos(a) * .7, 0], [Math.sin(a) * 1.35, Math.cos(a) * 1.35, 0]], [.42, .32, .1], 10, 10), '#ffb01f') } for (const s of [-1, 1]) add(g, ball(.11, 8), K, s * .18, .12, .42); return g }],
  ['가오리', 3, () => { const g = grp(); add(g, ball(1), '#6d7fb8', 0, 0, 0, { s: [1.7, .3, 1.1] }); add(g, tube([[0, 0, -.9], [0, .1, -1.8], [.2, 0, -2.6]], [.14, .08, .02], 10, 8), '#6d7fb8'); for (const s of [-1, 1]) { add(g, ball(.2, 12), W, s * .36, .3, .72); add(g, ball(.12, 10), K, s * .36, .36, .86) } g.rotation.x = .5; return g }], ['황금 물고기', 3, () => { const g = fishM('#ffcf2e', '#ffb01f'); add(g, cyl(.35, .28, .35, 6), glow('#ffe95c', .5), .3, 1, 0); return g }]
];
const MEET = [['돌고래', makeDolphin], ['고래', makeWhale]];
function startFish() { const o = boatRide(); if (!o) return; if (SEA.f) return stopFish(1); SEA.goal = null; SEA.f = { ph: 'go', t: 0, bite: rnd(1.6, 3.4) }; boatOf(o).rod && (boatOf(o).rod.visible = true); snd.tap(); tone(700, 200, .1, .35, 'sine', .1); setTimeout(() => SEA.f && snd.bubble(), 450); talk('낚싯대를 던졌다! 기다려 보자!'); hud() }
function stopFish(q) { if (!SEA.f) return; SEA.f = null; SEA.near.position.y = -40; $('now').hidden = true; const o = boatRide(); if (o && boatOf(o).rod) boatOf(o).rod.visible = false; if (q) talk('낚시 끝!'); hud() }
function fishTap() { const f = SEA.f; if (!f) return; if (f.ph !== 'bite') { if (f.t > 1) { snd.tap(); talk('쉿! 물고기가 올 때까지 기다리자!') } return } gotFish() }
function gotFish(k) {
  const isle = SEA.isles.filter(i => Math.hypot(P.x - i.x, P.z - i.z) < i.r + 34).map(i => i.i), l = []; FISH.forEach((f, i) => { if (f[1] === null || isle.includes(f[1])) for (let n = (S.sea.fish[i] ? 1 : 4) * (f[1] === null ? 1 : 2); n--;) l.push(i) }); k ??= pick(l); const n = S.sea.fish[k] || 0, f = FISH[k];
  S.sea.fish[k] = n + 1; seaSave(); $('now').hidden = true; const b = SEA.near.position; burst(V.sc, b.x, .2, b.z, ['#bfeeff', '#fff'], 26, 7); snd.water(); snd.yay(); stars(n ? 1 : 3);
  const c = $('catch'); c.innerHTML = `<img alt="" src="${thumb('fish' + k, f[2])}"><b>${f[0]}</b><span>${n ? `${n + 1}마리째!` : '새 물고기!'} ${ico('star')}${n ? 1 : 3}</span>`; c.hidden = false; $('toast').classList.remove('on'); clearTimeout(SEA.ct); SEA.ct = setTimeout(() => c.hidden = true, 2600); say(n ? `${f[0]}, 또 만났네!` : `${f[0]}! 새 물고기를 잡았다!`);
  if (!S.sea.all && FISH.every((_, i) => S.sea.fish[i])) { S.sea.all = 1; seaSave(); setTimeout(() => { stars(20); snd.yay(); talk('물고기 도감을 다 채웠어! 별 스무 개!') }, 2800) } SEA.f = { ph: 'rest', t: 0, bite: 0 };
}
function fishStep(dt) {
  const f = SEA.f, o = boatRide(); if (!f) return; if (!o || mode !== 'town') return stopFish(); f.t += dt; const b = SEA.near.position, s = Math.sin(P.h + 1.15), c = Math.cos(P.h + 1.15); b.x = P.x + s * 4.6; b.z = P.z + c * 4.6;
  if (f.ph === 'go') { const k = Math.min(1, f.t / .5); b.x = lerp(P.x, b.x, k); b.z = lerp(P.z, b.z, k); b.y = Math.sin(k * 3.14) * 3 - .85 * k; if (k >= 1) { f.ph = 'wait'; f.t = 0 } }
  else if (f.ph === 'wait') { b.y = -.85 + Math.sin(now * 3) * .07; if (f.t > f.bite) { f.ph = 'bite'; f.t = 0; $('now').hidden = false; $('toast').classList.remove('on'); tone(700, 1100, 0, .14, 'square', .07); tone(900, 1400, .16, .16, 'square', .07); say('지금이야!') } }
  else if (f.ph === 'bite') { b.y = -1.05 + Math.sin(now * 22) * .16; if (Math.random() < dt * 9) burst(V.sc, b.x, -.8, b.z, ['#fff', '#bfeeff'], 3, 3); if (f.t > 4.5) { $('now').hidden = true; snd.no(); talk('앗, 도망갔다! 다시 기다려 보자!'); f.ph = 'wait'; f.t = 0; f.bite = rnd(1.4, 2.6) } }
  else { b.y = -40; if (f.t > 2.4) stopFish() }
}
const bookCard = (img, name, on, sub) => `<div class="fi ${on ? 'on' : ''}"><img alt="" src="${img}"><b>${on ? name : '?'}</b><span>${sub}</span></div>`;
function openBook() { stopFish(); const n = FISH.filter((_, i) => S.sea.fish[i]).length; panel(`물고기 도감 ${n} / ${FISH.length}`, `<div class="book">${FISH.map((f, i) => bookCard(thumb('fish' + i, f[2]), f[0], S.sea.fish[i], S.sea.fish[i] ? S.sea.fish[i] + '마리' : f[1] === null ? '바다 어디나' : isOpen(SEA.isles[f[1]]) ? ISLES[f[1]][0] + ' 근처' : '먼 섬 근처')).join('')}${MEET.map(([m, f], i) => bookCard(thumb('meet' + i, () => f()), m, S.sea['m' + i], S.sea['m' + i] ? '만났어요' : '바다에서 만나요')).join('')}</div>`, 'sea'); say('물고기 도감') }
function openSea() { stopFish(); panel('어디로 갈까?', `<div class="cards"><button data-sea="pier" style="background:#ffe9c7"><img alt="" src="${thumb('seahome', () => { const g = grp(); add(g, rbox(3, 2.2, 2.6, .15), '#fff1c9', 0, 1.1); add(g, cyl(.1, 2.6, 1.7, 4), '#e8482c', 0, 3, 0, { r: [0, .785, 0] }); add(g, rbox(.8, 1.3, .1, .05), '#3f7df0', 0, .7, 1.3); return g })}"><b>우리 마을</b></button>${SEA.isles.map(i => `<button data-sea="${i.i}" class="${isOpen(i) ? '' : 'shut'}" style="background:${i.col || ISLES[i.i][6]}"><img alt="" src="${thumb('isle' + i.i, () => i.mk ? i.mk() : makeIsle(i.i).g)}"><b>${isOpen(i) ? i.name : '???'}</b></button>`).join('')}<button data-sea="book" style="background:#cdeeff"><img alt="" src="${thumb('fish1', FISH[1][2])}"><b>물고기 도감</b></button></div>`, 'sea'); say('어디로 갈까?') }
const seaCard = () => `<button data-sea="go" style="background:#c9eefc"><img alt="" src="${thumb('boat', () => makeBoat().g)}"><b>배 타고 바다로</b></button>`;
$('pbody').addEventListener('click', e => {
  const k = e.target.closest('[data-sea]')?.dataset.sea; if (!k) return; snd.tap(); if (k === 'book') return openBook(); closePanel(true); const o = boatRide();
  if (k === 'go') { if (o) return o.kind === 'boat' ? openSea() : talk('벌써 배를 타고 있어!'); if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!'); if (RC) endRace(); endMission(); const f = () => { if (P.ride) dismount(); talk('선착장으로 가자! 배가 기다리고 있어!'); go(V.boat.act.x, V.boat.act.z, V.boat.act) }; if (mode === 'home') { exitHouse(); return void setTimeout(f, 1100) } return f() }
  if (o?.kind === 'boat') sailTo(k === 'pier' ? k : SEA.isles[+k]);
});
$('b-map').onclick = () => { snd.tap(); openSea() }; $('b-fish').onclick = () => SEA.f?.ph === 'bite' ? gotFish() : startFish(); $('b-row').onclick = rowPush; $('now').onclick = () => fishTap();

/* ---------- 돌고래와 고래 ---------- */
function makeDolphin() { const g = grp(); add(g, G('dol', () => tube([[0, 0, -2.1], [0, .12, -1], [0, .15, .4], [0, 0, 1.5], [0, -.12, 2.2]], [.1, .42, .62, .4, .1], 26, 16)), '#6fa8dc'); add(g, ball(.5, 14), '#f4fbff', 0, -.18, .5, { s: [.85, .7, 1.9] }); add(g, cyl(.02, .42, .75, 4), '#5b93c9', 0, .85, 0, { r: [-.5, .785, 0], s: [.35, 1, 1] }); for (const s of [-1, 1]) { add(g, ball(.42, 10), '#5b93c9', s * .62, -.15, .55, { s: [1, .18, .5], r: [0, s * -.5, s * -.4] }); add(g, ball(.42, 10), '#5b93c9', s * .4, 0, -2.2, { s: [1, .18, .55], r: [0, s * .5, 0] }); add(g, ball(.09, 8), K, s * .36, .14, 1.45) } return g }
function makeWhale() { const g = grp(); add(g, G('wha', () => tube([[0, .8, -7.5], [0, .3, -4.5], [0, 0, 0], [0, .1, 3.5], [0, .2, 5.2]], [.25, 1.3, 2.7, 2.6, .9], 30, 22)), '#3f6fb5'); add(g, ball(2.35), '#dbeaff', 0, -.8, .7, { s: [.95, .8, 1.5] }); for (const s of [-1, 1]) { add(g, ball(1.5, 14), '#355f9e', s * 2.8, -.6, 1, { s: [1, .16, .5], r: [0, s * -.5, s * -.25] }); add(g, ball(1.5, 14), '#355f9e', s * 1.3, .9, -7.8, { s: [1, .16, .55], r: [0, s * .45, 0] }); add(g, ball(.3, 12), W, s * 2.25, .35, 3.3); add(g, ball(.19, 10), K, s * 2.4, .38, 3.42) } add(g, cyl(.3, .4, .25, 14), '#2f558e', 0, 2.65, 1.5); return g }
const seaTime = () => N.on ? nowS() / 1000 : now, meet = i => { if (!S.sea['m' + i]) { S.sea['m' + i] = 1; seaSave(); stars(3) } };
function guests(dt) { // 같은 배에 탄 두 화면에서 같은 때에 나타나도록 시간으로 정한다
  const o = boatRide(), T0 = Math.floor(seaTime() / 17), far = Math.hypot(P.x, P.z) > 92;
  if (o && far && !SEA.f && T0 !== SEA.slot && !SEA.pod?.on && !SEA.whale?.on) { const first = !SEA.slot; SEA.slot = T0; const q = Math.abs(Math.sin(T0 * 12.9898) * 43758.5453) % 1, s = q * 100 % 1 < .5 ? -1 : 1; if (q < .3) callWhale(s); else if (q < .85 || first) callPod(s) }
  const p = SEA.pod; if (p?.on) { p.t += dt; if (p.t > 8 || !o) { p.on = 0; for (const g of p.l) g.visible = false } else p.l.forEach((g, i) => { const a = p.t * 2.1 - i * .7, k = Math.sin(a), f = Math.sin(P.h), c = Math.cos(P.h), al = -5 + p.t * 1.5 + i * 2.2, sd = p.s * (5.6 + i * 1.6); g.visible = a > 0; g.position.set(P.x + f * al + c * sd, -1.7 + k * 3.3, P.z + c * al - f * sd); g.rotation.set(-Math.cos(a) * .85, P.h, p.hi ? p.t * 6 : 0, 'YXZ'); const up = k > .1; if (up !== g.up) { g.up = up; burst(V.sc, g.position.x, -.9, g.position.z, ['#fff', '#bfeeff'], 9, 4.5) } }) }
  const w = SEA.whale; if (w?.on) { w.t += dt; const k = clamp(Math.min(w.t / 1.8, (9 - w.t) / 1.8), 0, 1), e = k * k * (3 - 2 * k); w.g.position.y = -5.2 + e * 4.6 + Math.sin(now * 1.4) * .15; w.g.rotation.x = (1 - e) * .35; if (w.t > 2 && w.t < 6.5 && Math.random() < dt * 30) for (let i = 0; i < 3; i++) { const m = add(V.sc, ball(.22, 8), pick(['#d9f4ff', '#fff', '#a8e4ff']), w.g.position.x + Math.sin(w.h) * 1.5, w.g.position.y + 2.9, w.g.position.z + Math.cos(w.h) * 1.5, { flat: 1 }); m.v = new T.Vector3(rnd(-2, 2), rnd(8, 11), rnd(-2, 2)); m.life = 1.7; m.g = 11; bits.push(m) } if (w.t > 2 && !w.said) { w.said = 1; snd.water(); tone(180, 320, 0, 1.2, 'sine', .16); tone(320, 210, 1.2, 1, 'sine', .14) } if (w.t > 9) { w.on = 0; w.g.visible = false } }
}
function callPod(s) { const p = SEA.pod ??= { l: [0, 1, 2].map(() => { const g = makeDolphin(); g.userData.dol = 1; V.sc.add(g); return g }) }; Object.assign(p, { on: 1, t: 0, s, hi: 0 }); meet(0); tone(1800, 2600, 0, .12, 'sine', .08); tone(2300, 3000, .16, .12, 'sine', .08); tone(2000, 2800, .34, .16, 'sine', .08); talk(pick(['우와! 돌고래다!', '돌고래들이 같이 놀자고 해!', '돌고래가 폴짝폴짝 뛰어!'])) }
function callWhale(s) { const f = Math.sin(P.h), c = Math.cos(P.h), x = P.x + f * 27 + c * s * 11, z = P.z + c * 27 - f * s * 11; if (Math.hypot(x, z) < 92 || Math.hypot(x - N2.x, z - N2.z) < N2.r + 14 || isleAt(x, z, 13)) return callPod(s); const w = SEA.whale ??= { g: makeWhale() }; V.sc.add(w.g); Object.assign(w, { on: 1, t: 0, said: 0, h: P.h - s * 1.9 }); w.g.visible = true; w.g.position.set(x, -6, z); w.g.rotation.set(0, w.h, 0, 'YXZ'); meet(1); talk('저기 봐! 커다란 고래다!') }

let wakeT = 0;
function seaStep(dt) {
  if (mode !== 'town') { if (SEA.f) stopFish(); return } const o = boatRide();
  for (const i of SEA.isles) { i.g.visible = Math.hypot(i.x - P.x, i.z - P.z) < 175; if (i.mist) { i.mist.rotation.y += dt * .05; if (i.mist.fade) { i.mist.fade -= dt * .45; i.mist.scale.setScalar(Math.max(.01, i.mist.fade)); if (i.mist.fade <= 0) { V.sc.remove(i.mist); i.mist = null } } } const c = i.chest; if (c.visible) { c.t += dt; c.scale.setScalar(Math.min(1, c.t * 3)); c.lid.rotation.x = -Math.min(1, Math.max(0, c.t - .4) * 2) * 1.8 } }
  if (o) {
    if (o.kind !== 'boat') { const s = isleAt(P.x, P.z, 7); if (s && !isOpen(s)) openIsle(s.i + 1) } // 친구 배로 온 섬도 열린다
    const v = o.kind === 'boat' ? o.v : Math.hypot(P.x - (SEA.px ?? P.x), P.z - (SEA.pz ?? P.z)) / Math.max(dt, .001); SEA.px = P.x; SEA.pz = P.z; if (v > 4 && (wakeT -= dt) < 0) { wakeT = .09; for (const s of [-1, 1]) { const m = add(V.sc, ball(.3, 8), mat('#ffffff', { transparent: true, opacity: .7 }), P.x - Math.sin(P.h) * 3 + Math.cos(P.h) * s, -.95, P.z - Math.cos(P.h) * 3 - Math.sin(P.h) * s, { flat: 1 }); m.v = new T.Vector3(Math.cos(P.h) * s * 1.6, .25, -Math.sin(P.h) * s * 1.6); m.g = 0; m.life = 1.3; bits.push(m) } }
    const n = SEA.isles[S.sea.open - 1]; if (o.kind === 'boat' && !SEA.f && !SEA.goal && !S.sea.done && !n.found && Math.hypot(P.x - n.x, P.z - n.z) > n.r + 9) { target({ x: n.x, z: n.z, kind: 1 }); V.arrow.position.y += 9 }
  } else {
    const s = isleAt(P.x, P.z, 1), w = s || 'pier'; if (V.boat.at !== w && !busy) park(w); if (atSea()) for (const q of [...Object.values(FR).filter(f => f.join && !f.on).map(f => [f, 'px', 'pz']), ...(S.pet?.lv ? [[pet, 'x', 'z']] : [])]) { const [f, a, b] = q; if (s) { const dx = f[a] - s.x, dz = f[b] - s.z, d = Math.hypot(dx, dz) || .01; if (d > s.r - 1) { f[a] = s.x + dx / d * (s.r - 1); f[b] = s.z + dz / d * (s.r - 1) } } else if (f[b] > 66) { f[a] = clamp(f[a], PIER.x - 1, PIER.x + 1); f[b] = Math.min(f[b], PIER.z1 - 1) } }
  }
  fishStep(dt); guests(dt);
}
