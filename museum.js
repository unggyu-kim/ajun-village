// 박물관 안: 조이스틱으로 방을 걸어 다니며 구경하고, 전시품을 누르면 크게 돌려 본다. 모은 것은 직접 들고 가서 놓는다
/* 방 다섯 개가 옆으로 이어져 있고 앞쪽은 트여 있다(왼쪽부터 마을 곤충, 곤충, 공룡, 바다, 보물). 들어오는 문은 공룡 방 앞이다.
   전시품 번호 k: b곤충 f화석 s물고기 t보물 + 번호. 못 찾은 것은 그림자, 찾았지만 안 놓은 것(S.nt.nw)은 빛나는 그림자, 놓은 것은 제 모습이다.
   확대와 기울이기는 집과 같은 손짓이고 view.js가 맡는다(m.zoom). 움직이지 않는 것은 방마다 합쳐 두고 다시 열 때 그대로 쓴다 */
let openMuseum; // 다른 파일도 읽고 바꾸는 값
(() => {
const HW = 17, ZB = -6.4, ZF = 6.9, X1 = HW * 2.5, FZ = -4.5; // 방 너비, 뒷벽, 앞 난간, 양쪽 끝, 어항 가운데
// [이름, 가운데 x, 벽 색, 바닥, 간판 색, 들어가면 하는 말]
const HALL = [['곤충', -HW, '#cfeecb', ['#bfe6c4', 'check'], '#3fae67', '곤충 전시관이야!'], ['공룡', 0, '#ffe3b8', ['#f0dcb8', 'tile'], '#ff8a3d', '공룡 전시관이야!'], ['바다', HW, '#bfe6fb', ['#c3dcff', 'tile'], '#3f7df0', '바다 전시관이야!'], ['보물', HW * 2, '#dccdf7', ['#b79bff', 'carpet'], '#8b5cf0', '보물 전시관이야!'], ['마을 곤충', -HW * 2, '#c6ecdc', ['#dba877', 'wood'], '#2f9e8e', '다른 마을에 사는 곤충이야!']];
const BTOWN = ['rain', 'sun', 'dino', 'park', 'candy'], TREX = /^f[0-4]$/, FSIDE = new Set([4, 5, 10]), FUP = new Set([3, 12]), FLOW = new Set([4, 6, 16]); // 물고기: 앞을 보는 것, 서 있는 것(둥근 어항), 바닥에 사는 것
const hallOf = k => k[0] === 'b' && +k.slice(1) > 11 ? 4 : 'bfst'.indexOf(k[0]), SHC = '#59627f';
const OBS = [], BOX = []; // 부딪히는 것: 둥근 것 [x, z, r], 네모 [x, z, w, d]
let SET = null, musM = null;

/* ---------- 모양: 한 번 합친 것을 계속 나눠 쓴다 ---------- */
const RAW = { b: i => { const g = BUGS[i][3](); g.rotation.set(BUGS[i][1] === 'air' ? .5 : .15, .35, 0); return g }, f: i => FOSSILS[i][1](), s: i => FISH[i][2](), t: i => mk(TRE[i][1]) };
const DONE = {}, once = (k, f) => (DONE[k] ??= f()).clone(), num = k => +k.slice(1);
function model(k) { if (k[0] === 'b') { const g = bugM(num(k)), q = BUGS[num(k)][1] === 'air' ? .5 : .15; g.rotation.set(q, .35, 0); return g } return once(k, () => { const o = grp(), g = RAW[k[0]](num(k)); o.add(g); bake([o]); return o }) }
function shadow(k, m) { const g = once('x' + k, () => { const o = grp(), g = RAW[k[0]](num(k)), skip = []; o.add(g); g.traverse(q => { if (!q.isMesh) return; if (q.material.isMeshBasicMaterial) skip.push(q); q.material = mat(SHC); q.castShadow = false }); for (const q of skip) q.visible = false; bake([o]); return o }); g.traverse(q => { if (q.isMesh) q.material = m }); return g }
const shadeM = mat(SHC, { roughness: 1, transparent: true, opacity: .5 });

/* ---------- 방 ---------- */
function build() {
  const all = grp();
  HALL.forEach(([n, x, wall, fl, sg], i) => {
    const g = grp(all, x), t = floorTex(fl); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 2.5); // 벽, 걸레받이, 천장 띠
    add(g, rbox(HW, 9, .4, .05), wall, 0, 4.5, ZB - .3); add(g, rbox(HW, .5, .2, .06), W, 0, .25, ZB); add(g, rbox(HW, .35, .3, .08), W, 0, 7.3, ZB);
    for (const s of i === 4 ? [-1] : i === 3 ? [1] : []) add(g, rbox(.5, 9, 13.6, .05), wall, s * (HW / 2 + .2), 4.5, .3);
    if (x < 30) { const X = HW / 2; add(g, rbox(.5, 7.5, 6.2, .08), W, X, 3.75, -3.3); add(g, rbox(.62, .5, 6.3, .08), sg, X, .25, -3.3); add(g, cyl(.42, .5, 7.5, 20), '#fff4e0', X, 3.75, -.1); add(g, cyl(.62, .62, .4, 20), sg, X, .2, -.1); add(g, torus(.44, .09), '#ffcf3a', X, 3, -.1, { r: [1.57, 0, 0] }) }
    for (let q = -3; q < 4; q++) if (i !== 1 || Math.abs(q) > 1) { add(g, cyl(.13, .17, 1, 12), '#ffcf3a', q * 2.6, .5, ZF); add(g, ball(.19, 12), '#ffcf3a', q * 2.6, 1.05, ZF) } for (const s of i === 1 ? [-1, 1] : [0]) add(g, rbox(s ? 4 : HW, .16, .12, .05), '#e8486a', s * 6.5, .82, ZF);
    for (const s of [-1, 1]) if (i !== 2) { add(g, cyl(.5, .38, .8, 18), sg, s * 7.5, .4, ZB + .9); for (let q = 0; q < 6; q++) add(g, ball(.42, 12), q % 2 ? '#3fae67' : '#5ccf76', s * 7.5 + Math.sin(q * 1.05) * .38, 1.15 + q % 3 * .36, ZB + .9 + Math.cos(q * 1.05) * .32) }
    DECO[i](g, x); bake([g]); const f = add(all, new T.PlaneGeometry(HW, 14), texMat(t), x, 0, .2, { r: [-1.57, 0, 0], flat: 1 }); f.userData.still3 = 1; sign(all, n, sg, 3.4, x, 5.75, ZB + .15);
  });
  add(all, new T.PlaneGeometry(130, 40), '#e9d3ad', 0, -.04, 20, { r: [-1.57, 0, 0], flat: 1 }); BOX.push(...[-1.5, -.5, .5, 1.5].map(q => [q * HW, -3.3, .25, 3.1]), ...[-1.5, -.5, .5, 1.5].map(q => [q * HW, -.1, .4, .4]));
  add(all, rbox(4.4, .08, 1.8, .04), '#e8705a', 0, .03, 6.2, { flat: 1 }); add(all, rbox(4, .09, 1.4, .03), '#ffd9b8', 0, .035, 6.2, { flat: 1 }); return all;
}
const stand = (g, x, X, z, h, c, sq) => { if (sq) { add(g, rbox(1.7, h, 1.5, .1), '#fffaf0', x, h / 2, z); add(g, rbox(1.84, .18, 1.64, .07), c, x, h, z) } else { add(g, cyl(.74, .84, h, 26), '#fffaf0', x, h / 2, z); add(g, cyl(.84, .84, .16, 26), c, x, h, z); add(g, cyl(.9, .94, .14, 26), c, x, .07, z) } OBS.push([X + x, z, sq ? 1 : .88]) };
const BUGAT = Array.from({ length: 12 }, (_, i) => [(i % 6 - 2.5) * 2.55, i < 6 ? -4.3 : .1, i < 6 ? 1.7 : .95]), TREAT = i => [(i % 5 - 2) * 3, i < 5 ? -4.3 : .1, i < 5 ? 1.6 : .9], TOWNAT = (f, r) => [(f - 2) * 3.05, [-4.3, -1, 2.3][r], [1.8, 1.25, .75][r]], FOSAT = { 5: -5.2, 6: 0, 7: 5.2 };
const DECO = [
  (g, x) => { for (const [a, h, r] of [[-6.6, 3.4, 1.3], [-3.6, 4.2, 1.6], [3.8, 4, 1.5], [6.8, 3.2, 1.2]]) { add(g, rbox(.5, h, .14, .05), '#b98a5c', a, h / 2, ZB - .05); for (const [p, q, k] of [[0, 0, 1], [-.8, -.4, .7], [.8, -.3, .75]]) add(g, ball(r * k, 20), '#8fd68a', a + p * r, h + q * r, ZB - .05, { s: [1, 1, .1] }) } for (let i = 0; i < 9; i++) { const a = (i - 4) * 1.8; for (let p = 0; p < 5; p++) add(g, ball(.16, 10), ['#ff9cc6', '#fff', '#ffd93b'][i % 3], a + Math.sin(p * 1.257) * .2, 1 + i % 2 * .5 + Math.cos(p * 1.257) * .2, ZB, { s: [1, 1, .3] }); add(g, ball(.13, 10), '#ff9a2e', a, 1 + i % 2 * .5, ZB + .05, { s: [1, 1, .4] }) } BUGAT.forEach(([a, z, h], i) => stand(g, a, x, z, h, i < 6 ? '#5ccf76' : '#ffcf3a')) },
  (g, x) => { for (const [a, h, w, c] of [[-5.4, 4.2, 3.4, '#d9a06a'], [5.6, 4.8, 3.8, '#cf8f5c'], [0, 3.2, 4.6, '#e8b884']]) add(g, cyl(.7, w, h, 24), c, a, h / 2, ZB, { s: [1, 1, .05] }); add(g, cyl(.72, .95, .5, 20), '#ff6a3d', 5.6, 4.75, ZB + .04, { s: [1, 1, .06] }); for (const [a, y, r] of [[5.4, 5.6, .5], [5.9, 6.1, .6], [5.2, 6.5, .45]]) add(g, ball(r, 14), '#fff6ea', a, y, ZB, { s: [1, .8, .15] }); add(g, rbox(11.6, .5, 3.5, .2), W, 0, .25, -2.9); add(g, rbox(11.2, .14, 3.1, .06), '#c99b62', 0, .53, -2.9); for (let i = 0; i < 16; i++) add(g, ball(.16 + i % 3 * .06, 8), ['#a57a4b', '#e0bd8c'][i % 2], (i * 3.7 % 10.4) - 5.2, .58, -2.9 + (i * 1.9 % 2.6) - 1.3, { s: [1, .5, 1] }); BOX.push([0, -2.9, 5.8, 1.75]); for (const i in FOSAT) stand(g, FOSAT[i], x, 1.6, .9, '#ff9a3d') },
  (g, x) => { // 큰 어항: 앞 유리는 비치는 재질이라 tankGlass에서 따로 만든다
    add(g, rbox(15.6, 5.4, .2, .05), '#2b86c4', 0, 2.9, ZB + .1); add(g, rbox(15.8, .6, 3.6, .12), W, 0, .3, FZ - .1); add(g, rbox(15.3, .22, 3.3, .08), '#ffe2a3', 0, .68, FZ - .1); add(g, rbox(15.8, .36, 3.6, .1), '#3f7df0', 0, 5.3, FZ - .1); for (const s of [-1, 1]) add(g, rbox(.3, 4.9, 3.5, .1), '#3f7df0', s * 7.75, 2.9, FZ - .1); BOX.push([x, FZ - .1, 7.9, 1.8]);
    for (const [k, c, a, z, s] of [['branch', '#ff6f8f', -6.6, -5.4, .9], ['fan', '#8b7bff', -3.6, -5.6, .9], ['sponge', '#ffb01f', -.9, -5.5, .7], ['rock', '', 2.2, -5.4, .8], ['branch', '#ff9a3d', 4.6, -5.6, .8], ['brain', '#ff8a3d', 6.6, -5.1, .5], ['anem', '#b98af0', -5.2, -3.6, .4], ['anem', '#ff86b5', 3.6, -3.5, .4]]) { const q = grp(g, a, .76, z); q.scale.setScalar(s); DVD[k](q, c) }
    add(g, cyl(1.75, 1.9, .9, 34), W, 0, .45, 1.2); add(g, cyl(1.6, 1.6, .12, 34), '#ffe2a3', 0, .92, 1.2); add(g, cyl(1.72, 1.72, .26, 34), '#3f7df0', 0, 4.1, 1.2); for (let q = 0; q < 4; q++) add(g, cyl(.07, .07, 3.2, 10), '#3f7df0', Math.cos(q * 1.571 + .785) * 1.64, 2.5, 1.2 + Math.sin(q * 1.571 + .785) * 1.64); { const q = grp(g, .7, .95, 1); q.scale.setScalar(.4); DVD.branch(q, '#ff6f8f') } OBS.push([x, 1.2, 1.95]);
    add(g, cyl(.55, .7, 1.1, 20), '#ffcf3a', 6.3, .55, .4); add(g, cyl(.5, .36, .6, 20), '#ff5a48', 6.3, 1.4, .4); add(g, cyl(.44, .44, .06, 20), '#b97a4a', 6.3, 1.7, .4); OBS.push([x + 6.3, .4, .75]) },
  (g, x) => { for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) add(g, cyl(.5, .6, 6.6, 14), i % 2 ? '#8b5cf0' : '#a47bf5', (i - 4) * 1.9, 3.5, ZB, { s: [1.9, 1, .22] }); add(g, rbox(HW - .6, .7, .5, .15), '#ffcf3a', 0, 6.9, ZB + .1); for (let i = 0; i < 10; i++) { const [a, z, h] = TREAT(i); stand(g, a, x, z, h, '#8b5cf0', 1) } },
  (g, x) => { BTOWN.forEach((t, f) => { const [a] = TOWNAT(f, 0); add(g, rbox(2.3, 2.1, .16, .12), W, a, 4.25, ZB + .05); add(g, rbox(2.06, 1.86, .16, .1), TOWNS[t].c, a, 4.25, ZB + .1); for (let r = 0; r < 3; r++) { const [b, z, h] = TOWNAT(f, r); stand(g, b, x, z, h, TOWNS[t].c) } }) }
];

/* ---------- 들어가기: want를 주면 그 전시품을 바로 든다(가방에서 전시하기) ---------- */
openMuseum = function (want) {
  const sc = new T.Scene(), m = { sc, lum: [2.4, 1.5, [5, 15, 11], 13], home: [MUS.x, MUS.z + 6.6, '박물관에 또 오자!'], joy: 1, zoom: 1, tune: 'play' }, L = [], k = kid.g.position, world = grp(sc), gone = []; musM = m; sc.background = new T.Color('#f3e2c4');
  let at = -1, idle = 0, sel = null, fly = null, see = null, near = null, hd = Math.PI, step0 = 0, view0 = [1, 0], tip = 0, hid = 0; if (!SET) SET = build(); world.add(SET);
  const own = (c, o) => { const q = new T.MeshStandardMaterial({ color: c, ...o }); gone.push(q); return q };

  /* 전시품 */
  const show = (k, name, hint, got, x, y, z, s, at2) => {
    const p = { k, name, hint, s, hall: hallOf(k), g: grp(world, x, y, z), held: !!got && S.nt.nw.includes(k), pop: 0, at: at2 || [x, z + 1.6], id: L.length }; p.on = !!got && !p.held; p.g.userData.mu = p; p.g.scale.setScalar(s); fill(p); L.push(p); return p;
  };
  const fill = p => { p.g.clear(); p.m = null; if (p.on) p.m = model(p.k); else { if (p.held) { p.sh = own(SHC, { roughness: 1, transparent: true, opacity: .6 }) } p.m = shadow(p.k, p.held ? p.sh : shadeM) } p.g.add(p.m); const b = new T.Box3().setFromObject(p.g); p.c = b.getCenter(new T.Vector3()); p.top = b.max.y };
  BUGS.forEach((b, i) => { let x, z, h, hx = 0; if (i < 12) { [x, z, h] = BUGAT[i]; hx = 0 } else { const f = BTOWN.findIndex(t => bugIn(i, t)), r = BUGS.map((_, j) => j).filter(j => j > 11 && bugIn(j, BTOWN[f])).indexOf(i); if (f < 0 || r > 2) return; [x, z, h] = TOWNAT(f, r); hx = 4 } show('b' + i, b[0], b[4], S.nt.bug[i], HALL[hx][1] + x, h + .32, z, .88) });
  FOSSILS.forEach((f, i) => i < 5 ? show('f' + i, f[0], '반짝이는 땅을 파 보자!', S.nt.fos[i], 0, .55, -2.9, .92, [[3.9, .8, -.4, -1.6, -4.2][i], -.3]) : show('f' + i, f[0], '반짝이는 땅을 파 보자!', S.nt.fos[i], FOSAT[i], .98, 1.6, .6, [FOSAT[i], 3.2]));
  TRE.forEach((t, i) => { const [x, z, h] = TREAT(i); show('t' + i, t[0], '바다에 잠수해서 보물 상자를 찾아보자!', S.sea.tre?.[i], HALL[3][1] + x, h + .1, z, .78) });
  // 물고기: 놓은 것은 어항 안을 헤엄친다. 아직 안 놓은 것은 제자리에서 빛나며 기다린다
  const big = FISH.map((_, i) => i).filter(i => !FUP.has(i)), cols = Math.ceil(big.length / 3), FX = HALL[2][1];
  FISH.forEach((f, i) => {
    const up = FUP.has(i), n = big.indexOf(i), b = new T.Box3().setFromObject(f[2]()).getSize(new T.Vector3()), s = (up ? 1.35 : FLOW.has(i) ? 1.25 : 1.6) / Math.max(b.x, b.y, b.z), x = up ? FX + (i === 3 ? -.5 : .5) : FX + ((n % cols) - (cols - 1) / 2) * (14 / cols), y = up ? (i === 3 ? 3.1 : 2) : FLOW.has(i) ? 1.3 : 1.5 + (n / cols | 0) * 1.25, z = up ? 1.2 : FZ + .1;
    const p = show('s' + i, f[0], '배를 타고 낚시해 보자!', S.sea.fish[i], x, y, z, s, up ? [FX, 3.9] : [x, -1.7]); Object.assign(p, { fish: 1, up, i, x, y, z, tx: x, ty: y, tz: z, t: rnd(0, 4), dir: i % 2 ? 1 : -1, ry: 0 });
  });
  const wet = (s, x, y, z) => { const q = add(world, rbox(...s, .05), glassM, x, y, z, { flat: 1 }); q.castShadow = false; q.raycast = () => { } }, glassM = own('#bdeaff', { transparent: true, opacity: .2, roughness: .05, depthWrite: false }), waterM = own('#58bdf0', { transparent: true, opacity: .34, roughness: .05, depthWrite: false }); wet([15.3, 4.5, .1], FX, 3, FZ + 1.6); { const q = add(world, cyl(1.58, 1.58, 3.1, 36), waterM, FX, 2.5, 1.2, { flat: 1 }); q.castShadow = false; q.raycast = () => { } }
  const bub = new T.InstancedMesh(ball(.1, 8), own('#eefbff', { transparent: true, opacity: .75 }), 26), dm = new T.Object3D(), BB = Array.from({ length: 26 }, (_, i) => ({ x: i < 18 ? FX + (i * 3.7 % 14) - 7 : FX + Math.sin(i * 2) * 1.1, z: i < 18 ? FZ - .8 : 1.2 + Math.cos(i * 2) * 1.1, p: i * .137 % 1, s: .6 + i % 4 * .3, v: .1 + i % 3 * .04 })); bub.frustumCulled = false; bub.raycast = () => { }; world.add(bub);
  for (const [f, t] of BTOWN.entries()) { const im = new T.Mesh(new T.PlaneGeometry(1.8, 1.8), new T.MeshBasicMaterial({ map: townTex(t), transparent: true })); im.position.set(HALL[4][1] + TOWNAT(f, 0)[0], 4.25, ZB + .22); world.add(im) }
  // 안내하는 두부와 구경 온 이웃 둘
  const guide = snPal('dubu', 2.5); world.add(guide.g); guide.g.position.set(3.6, 0, 4.7); guide.g.rotation.y = -.35; const vis = ['chum', 'gil'].map((n, i) => { const o = snPal(n, 2.3); world.add(o.g); return Object.assign(o, { x: i ? 20 : -14, z: 5.5, tx: i ? 30 : -24, w: 3 + i * 2, h: 0 }) }); for (const o of [guide, ...vis]) o.g.userData.mu = o;

  /* 고르고 놓기: 가방 그림을 누르면 머리 위로 들고, 반짝이는 길을 따라가서 놓는다 */
  const bag = () => L.filter(p => p.held), hand = grp(sc), arrow = grp(world), ym = glow('#ffcf2e', .7), dots = new T.InstancedMesh(ball(.17, 10), ym, 30); add(arrow, cyl(.34, .01, .5, 20), ym, 0, .25, 0, { flat: 1 }); add(arrow, cyl(.13, .13, .45, 14), ym, 0, .7, 0, { flat: 1 }); arrow.visible = hand.visible = dots.visible = false; dots.frustumCulled = false; dots.raycast = () => { }; world.add(dots);
  const ring = add(world, torus(1, .09), ym, 0, .06, 0, { r: [1.57, 0, 0], flat: 1 }); ring.visible = false; ring.raycast = () => { };
  const shine = (p, on) => { if (!p?.sh) return; p.sh.color.set(on ? '#ffd93b' : SHC); p.sh.emissive.set(on ? '#ffb800' : '#000000'); p.sh.opacity = .6 };
  const fit1 = (g, size) => { const o = grp(); o.add(g); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), q = size / Math.max(z.x, z.y, z.z); g.position.sub(c); o.scale.setScalar(q); return o };
  const choose = p => { shine(sel, 0); sel = p; hand.clear(); arrow.visible = hand.visible = dots.visible = !!p; kid.pose = p ? 'lift' : 'stand'; if (p) { shine(p, 1); hand.add(fit1(model(p.k), 1.3)); arrow.position.set(p.c.x, p.top + .2, p.c.z) } };
  const close = p => Math.hypot(p.at[0] - k.x, p.at[1] - k.z) < 3.2;
  const put = p => { if (fly) return; if (!close(p)) { snd.tap(); return talk('반짝이는 길을 따라가 보자!') } arrow.visible = dots.visible = false; hd = Math.atan2(p.c.x - k.x, p.c.z - k.z); fly = { p, t: 0, a: hand.position.clone() }; grabFx(); snd.whoosh() };
  const placed = p => {
    fly = null; choose(null); S.nt.nw = S.nt.nw.filter(q => q !== p.k); ntSave(); p.held = false; p.on = true; fill(p); p.pop = 1; p.up1 = 1; kid.pose = 'cheer'; setTimeout(() => MINI === m && !sel && kid.pose === 'cheer' && (kid.pose = 'stand'), 1500); snd.yay(); burst(sc, p.c.x, p.c.y, p.c.z + .8, undefined, 26, 5); guide.joy = 1.5; near = null; bar(); info();
    if (TREX.test(p.k) && rexAll()) { snd.roar(); for (const q of L) if (TREX.test(q.k)) q.pop = .6; talk('티라노 뼈가 모두 이어졌어! 크앙!') } else talk(p.name + '! ' + (bag().length ? '전시했다!' : '모두 전시했어!'));
  };
  const rexAll = () => L.every(q => q.on || !TREX.test(q.k));
  const pic = k => { const i = num(k); return k[0] === 'b' ? ntPic(i) : k[0] === 'f' ? ntFosPic(i) : k[0] === 't' ? trePic(i) : thumb('fish' + i, FISH[i][2]) };

  /* 단추와 글씨 */
  const info = () => { const l = L.filter(p => p.hall === at); $('mini-info').textContent = see ? see.p.name : `${HALL[at][0]} ${l.filter(p => p.on).length} / ${l.length}` };
  const bar = () => {
    const b = $('minibar'), l = bag(), x = $('mubag')?.scrollLeft || 0, n = near; b.classList.add('sider', 'mus');
    const act = see || fly ? '' : n === 'tank' ? `<button data-mu="tank" class="want" aria-label="수족관"><img alt="" src="${thumb('Btank', BIG.tank[2])}"><span>먹이 주기</span></button>` : n === 'door' ? `<button data-mu="door" class="want">${ico('exit')}<span>밖으로</span></button>` : n && n === sel ? `<button data-mu="put" class="want"><img alt="" src="${pic(n.k)}"><span>여기 놓기</span></button>` : n?.on ? `<button data-mu="see" class="want"><img alt="" src="${pic(n.k)}"><span>크게 보기</span></button>` : '';
    b.innerHTML = see ? '' : (l.length ? `<div id="mubag" aria-label="가방">${l.map(p => `<button data-mub="${p.k}" aria-label="${p.name}" class="${p === sel ? 'hint2' : ''}"><img alt="" src="${pic(p.k)}"></button>`).join('')}</div>` : '') + act; b.hidden = !b.innerHTML; if ($('mubag')) $('mubag').scrollLeft = x;
  };
  /* 크게 보기: 밝은 받침 위에 올려놓고, 밀면 돌아가고 두 손가락으로 커진다 */
  const stageG = grp(sc); stageG.visible = false; add(stageG, cyl(1.5, 1.7, .3, 44), W, 0, -.15, 0); add(stageG, cyl(1.34, 1.34, .06, 44), '#ffcf3a', 0, .02, 0); for (let i = 0; i < 14; i++) add(stageG, ball(.07, 10), glow('#fff0a8', 1), Math.sin(i * .449) * 1.5, .04, Math.cos(i * .449) * 1.5, { flat: 1 }); add(stageG, cyl(30, 30, .1, 40), '#fff6e6', 0, -.4, 0, { flat: 1 }); bake([stageG]);
  const openSee = p => { if (see || fly) return; if (sel) choose(null); const g = grp(sc), q = model(p.k), o = fit1(q, 2.5), h = new T.Box3().setFromObject(o).getSize(v3).y; g.add(o); o.position.y = h / 2 + .12; g.rotation.y = p.fish && !FSIDE.has(p.i) && !p.up ? -.5 : TREX.test(p.k) ? -.6 : 0; see = { p, g, m: q, h, t: 0, free: 0, pop: 1 }; JOY.end(); view0 = [HV.d, HV.p]; hvReset(); world.visible = hand.visible = false; kid.g.visible = false; stageG.visible = true; sc.background.set(HALL[p.hall][2]); m.joy = 0; m.locked = 1; m.cut = 1; m.sp = 0; snd.star(); burst(sc, 0, 1.6, .5, ['#ffd93b', '#fff'], 16, 4); talk(p.name + '!'); if (TREX.test(p.k) && rexAll()) snd.roar(); bar(); info() };
  const shut = () => { if (!see) return; sc.remove(see.g); see = null; world.visible = kid.g.visible = true; stageG.visible = false; sc.background.set('#f3e2c4'); m.joy = 1; m.locked = 0; m.cut = 1; drag = null; hvReset(); hvSet(...view0); idle = 0; snd.tap(); bar(); info() };
  // 친구와 함께(duo.js): 서로 걸어 다니는 모습이 보이고, 친구가 크게 보는 전시품은 내 화면에서도 반짝인다
  const D = DUO.roam('museum', m, { data: () => [see ? see.p.id % 99 + 1 : 0], seen: () => !see, pose: r => D.read(r)[0] ? 'wave' : 'stand' }), look = {};
  const palStep = () => { D.step(); for (const r of D.pals()) { const i = D.read(r)[0]; if (i && look[r.id] !== i && !see) { const p = L.find(p => p.id % 99 + 1 === i && Math.hypot(p.c.x - r.px, p.c.z - r.pz) < 9); if (p) { p.pop = 1; burst(sc, p.c.x, p.c.y, p.c.z + .6, ['#ffd93b', '#fff'], 14, 3) } } look[r.id] = i } };
  m.back = shut;
  m.pick = q => { idle = 0; if (q === 'see') return near?.on && openSee(near); if (q === 'put') return sel && put(sel); if (q === 'door') return closeMini(...m.home); if (q === 'tank') { const h = [...m.home]; snd.tap(); m.stop(); return openTank(h) } const p = L.find(o => o.k === q); if (!p?.held || fly || see) return; if (p === sel) return put(p); choose(p); near = null; bar(); snd.star(); talk(p.name + '! ' + (close(p) ? '반짝이는 자리에 놓아 보자!' : '반짝이는 길을 따라가 보자!')) };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); k.set(0, 0, 4.9); kid.g.rotation.set(0, hd, 0); kid.pose = 'stand'; zb.innerHTML = `<i>${ico('mag')}</i><i>${ico('vback')}</i>`; zb.hidden = false; m.cut = 1; hall(1, 1); bar(); const l = bag(), p = l.find(p => p.k === want); if (p) m.pick(want); else talk(l.length ? '직접 전시해 보자! 아래 그림을 하나 골라 봐!' : '박물관에 왔다! 밀면서 걸어 다녀 봐!') };
  m.stop = () => { zb.hidden = true; $('minibar').classList.remove('sider', 'mus'); $('minibar').innerHTML = ''; kid.g.visible = true; hvReset(); world.remove(SET); for (const q of gone) q.dispose(); for (const q of [bub, dots]) q.dispose() };
  const hall = (i, quiet) => { if (i === at) return; at = i; info(); if (!quiet && !sel && now - hid > 1.5) { hid = now; talk(HALL[i][5]) } };

  /* 손가락: 밀면 걷고, 콕 누르면 그 전시품을 본다. 크게 볼 때는 밀어서 돌린다 */
  let drag = null; m.down = () => { idle = 0; if (see) drag = [ptr.x, ptr.y] };
  m.move = () => { if (!see || !drag) return; see.free = 2.5; see.g.rotation.y += (ptr.x - drag[0]) * 3.4; see.g.rotation.x = clamp(see.g.rotation.x - (ptr.y - drag[1]) * 1.6, -.5, .9); drag = [ptr.x, ptr.y]; idle = 0 };
  m.tapUp = () => {
    if (see || fly) return; v2.copy(ptr); const p = find([...L.map(p => p.g), ...[guide, ...vis].map(o => o.g)], 'mu'); if (sel) { v3.copy(sel.c).project(cam); if (p === sel || Math.hypot((v3.x - v2.x) * cam.aspect, v3.y - v2.y) < .25) return put(sel) } if (!p) return;
    if (!p.g.userData.mu.k || SNPAL[p.k]) { p.joy = 1.5; snd.star(); return talk(p === guide ? bag().length ? '아래 그림을 하나 골라 봐!' : '전시품을 콕 누르면 크게 볼 수 있어!' : pick(['우와, 멋지다!', '나도 구경하러 왔어!'])) }
    p.pop = 1; if (p.held) return m.pick(p.k); if (p.on) return openSee(p); snd.tap(); talk(p.hint);
  };
  // 어느 쪽을 보여 줄지: 앞에 놓기, 가방에서 고르기, 가까운 전시품 단추, 걸어가기
  m.how = () => { if (see) return [[-1, 1.4, 1], [1, 1.4, 1]]; if (fly) return null; if (sel) return close(sel) ? [[sel.c.x, sel.c.y, sel.c.z]] : [[k.x, .2, k.z], [k.x + clamp(sel.at[0] - k.x, -4, 4), .2, k.z]]; if (bag().length) return [barBtn('#mubag button')]; if (near?.on) return [barBtn('[data-mu=see]')]; return [[k.x, .2, k.z], [k.x - (k.x > 0 ? 4 : -4), .2, k.z]] };

  m.cam = a => {
    const wide = a > 1, D = see ? wide ? 7.4 : 10.5 : wide ? 15.5 : 23; HV.base = see ? .2 : .38; HV.lo = see ? .42 : .34; HV.hi = see ? 1.4 : 2; const d = clamp(HV.d, HV.lo, HV.hi), p = clamp(HV.base + HV.p, .09, 1.33), t = clamp((1 - d) / (1 - HV.lo), 0, 1); let x = 0, y = see ? Math.max(.9, see.h / 2) : 0, z = 0;
    if (!see) { const e = Math.min(X1 - 1, D * d * .325 * a - 1), c = clamp(k.x, -X1 + e, X1 - e); x = lerp(c, k.x, t); y = lerp(1.9, 1.7, t); z = lerp(clamp(k.z - 1.8, -3.4, 2.6), k.z - 1.1, t) } return [x, y + Math.sin(p) * D * d, z + Math.cos(p) * D * d, x, y, z];
  };
  const bump = () => { for (let n = 0; n < 2; n++) { for (const [x, z, r] of OBS) { const dx = k.x - x, dz = k.z - z, d = Math.hypot(dx, dz) || .01, R = r + .38; if (d < R) { k.x = x + dx / d * R; k.z = z + dz / d * R } } for (const [x, z, w, e] of BOX) { const dx = k.x - x, dz = k.z - z, a = w + .38 - Math.abs(dx), b = e + .38 - Math.abs(dz); if (a > 0 && b > 0) a < b ? k.x += Math.sign(dx || 1) * a : k.z += Math.sign(dz || 1) * b } } k.x = clamp(k.x, -X1 + .7, X1 - .7); k.z = clamp(k.z, ZB + .9, ZF - .5) };
  const trail = () => { // 나에게서 놓을 자리까지: 넓은 앞 통로로 나가서, 그 앞에서 들어간다
    const [x, z] = sel.at, far = Math.abs(x - k.x) > 2.4, pt = far ? [[k.x, k.z], [k.x, 4.7], [x, 4.7], [x, z]] : [[k.x, k.z], [x, z]], seg = pt.slice(1).map((q, i) => Math.hypot(q[0] - pt[i][0], q[1] - pt[i][1])); let n = 0; const go = now * 1.6 % 1.1;
    for (let i = 0, s = go + .7; i < 30; i++, s += 1.1) { let u = s, j = 0; while (j < seg.length && u > seg[j]) u -= seg[j++]; if (j >= seg.length) break; const e = u / seg[j]; dm.position.set(lerp(pt[j][0], pt[j + 1][0], e), .14, lerp(pt[j][1], pt[j + 1][1], e)); dm.scale.set(1, .4, 1); dm.updateMatrix(); dots.setMatrixAt(n++, dm.matrix) } dots.count = n; dots.instanceMatrix.needsUpdate = true;
  };
  const swim = (p, dt) => { p.t -= dt; if (p.t < 0) { p.t = rnd(3, 7); if (p.up) { p.tx = FX + rnd(-.7, .7); p.ty = rnd(1.7, 3.3) } else { p.tx = FX + rnd(-6.8, 6.8); p.ty = FLOW.has(p.i) ? rnd(1.15, 1.5) : rnd(1.6, 4.5); p.tz = FZ + rnd(-.5, .9) } } const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), v = Math.min(.8, d); if (d > .05) { p.x += dx / d * v * dt; p.y += dy / d * v * dt } p.z = lerp(p.z, p.tz, Math.min(1, dt * .6)); if (Math.abs(dx) > .3) p.dir = Math.sign(dx); const w = FSIDE.has(p.i) ? p.dir * 1.1 : FUP.has(p.i) ? p.dir > 0 ? 0 : Math.PI : p.dir > 0 ? -.2 : Math.PI + .2; p.ry += angle(w - p.ry) * Math.min(1, dt * 4); p.g.position.set(p.x, p.y + Math.sin(now * 1.6 + p.id) * .07, p.z); p.g.rotation.y = p.ry + Math.sin(now * 5 + p.id) * .1; p.c.set(p.x, p.y, p.z); p.at[0] = p.up ? FX : p.x };
  m.step = dt => { palStep();
    zb.classList.toggle('on', hvMoved()); const L1 = m.light, fx = see ? 0 : k.x; if (L1) { L1.position.set(fx + L1.off[0], L1.off[1], (see ? 0 : -1) + L1.off[2]); L1.target.position.set(fx, 0, see ? 0 : -1) } idle += dt;
    if (see) { const s = see; s.t += dt; s.pop = Math.max(0, s.pop - dt * 1.8); s.g.scale.setScalar(Math.max(.05, 1 - s.pop * s.pop + Math.sin(s.pop * 9) * s.pop * .12)); if ((s.free -= dt) < 0) { s.g.rotation.y += dt * .5; s.g.rotation.x = lerp(s.g.rotation.x, 0, Math.min(1, dt * 2)) } s.m.tick?.(now, 0); if (idle > 12) { idle = 0; talk('손가락으로 밀면 빙글빙글 돌아가!') } return }
    const v = JOY.on && !fly ? JOY.m : 0; m.sp = v * 6.6; if (v) { const w = joyWay(); hd += angle(w - hd) * Math.min(1, dt * 12); k.x += Math.sin(w) * m.sp * dt; k.z += Math.cos(w) * m.sp * dt; bump(); idle = 0; if ((step0 += dt) > .32) { step0 = 0; snd.step() } } k.y = 0; kid.g.rotation.y += angle(hd - kid.g.rotation.y) * Math.min(1, dt * 14);
    const h = HALL.findIndex(q => Math.abs(k.x - q[1]) < HW / 2 - .4); if (h >= 0) hall(h);
    // 가까운 것 하나에 동그라미와 단추. 바뀔 때만 단추를 다시 만든다
    let n = null, bd = 1.9; for (const p of L) { const d = p.hall === at ? Math.min(Math.hypot(p.at[0] - k.x, p.at[1] - k.z), Math.hypot(p.g.position.x - k.x, p.g.position.z - k.z) - .2) : 9; if (d < (p === near ? bd + .35 : bd) && (sel ? p === sel : p.on)) { bd = d; n = p } } if (sel && close(sel)) n = sel; if (!sel && Math.hypot(k.x - FX - 6.3, k.z - .4) < 1.9) n = 'tank'; if (!sel && k.z > 5.7 && Math.abs(k.x) < 2) n = 'door'; if (n !== near) { near = n; bar() }
    ring.visible = !!n?.k && !n.fish && !TREX.test(n.k); if (ring.visible) { ring.position.set(n.g.position.x, .1, n.g.position.z); ring.scale.setScalar(1.12 + Math.sin(now * 4) * .05) } kid.g.visible = HV.d > .56; // 아주 가까이 보면 아이 눈으로 보는 것처럼, 아이가 전시품을 가리지 않는다
    if (sel) { sel.sh.opacity = .7 + Math.sin(now * 6) * .25; arrow.position.y = sel.top + .1 + Math.abs(Math.sin(now * 4)) * .35; hand.rotation.y = Math.sin(now * 1.6) * .5; if (!fly) { hand.position.set(k.x, 3.3, k.z); trail() } }
    if (fly) { const q = Math.min(1, fly.t += dt * 1.5), e = q * q * (3 - 2 * q); hand.position.lerpVectors(fly.a, fly.p.c, e); hand.position.y += Math.sin(q * 3.14) * 1.3; if (q >= 1) placed(fly.p) }
    for (const p of L) { if (p.pop) { p.pop = Math.max(0, p.pop - dt * 1.7); const s = p.s * (p.up1 && p.pop > .6 ? (1 - p.pop) * 2.5 : 1 + Math.sin(p.pop * 12) * p.pop * .13); p.g.scale.setScalar(Math.max(.01, s)); if (!p.pop) p.up1 = 0 } if (Math.abs(p.g.position.x - k.x) > 26) continue; if (p.on) p.m.tick?.(now + p.id, 0); if (p.fish && !p.held) swim(p, dt) }
    if (at === 2 || Math.abs(k.x - FX) < 22) { BB.forEach((b, i) => { b.p = (b.p + dt * b.v) % 1; dm.position.set(b.x + Math.sin(b.p * 14 + i) * .1, (i < 18 ? .9 : 1.05) + b.p * (i < 18 ? 4 : 2.8), b.z); dm.scale.setScalar(b.s); dm.updateMatrix(); bub.setMatrixAt(i, dm.matrix) }); bub.instanceMatrix.needsUpdate = true }
    guide.step(dt); guide.g.position.y = guide.y; for (const o of vis) { const d = o.tx - o.x; if (Math.abs(d) > .1) { o.sp = 2; o.x += Math.sign(d) * 1.9 * dt; o.h = Math.sign(d) * 1.57 } else { o.sp = 0; o.h = 2.7; if ((o.w -= dt) < 0) { o.w = rnd(4, 8); o.tx = pick(HALL)[1] + rnd(-6, 6) } } o.step(dt); o.g.position.set(o.x, o.y, o.z); o.g.rotation.y += angle(o.h - o.g.rotation.y) * Math.min(1, dt * 6) }
    if (idle > 14) { idle = 0; const l = bag().length; talk(sel ? close(sel) ? '반짝이는 자리에 놓아 보자!' : '반짝이는 길을 따라가 보자!' : l ? '아래 그림을 하나 골라 봐!' : ++tip % 2 && navigator.maxTouchPoints > 1 ? '두 손가락을 벌리면 크게 보여!' : '전시품을 콕 누르면 크게 볼 수 있어!') }
  };
  m.peek = () => ({ at, sel, fly, L, see, near, k, go: (x, z) => { k.x = x; k.z = z; bump() } }); m.bar = 1; m.air = 'museum'; openMini(m);
};
IC.mag = '<circle cx="20" cy="20" r="14" fill="#dff1ff" stroke="#5a6bd8" stroke-width="5"/><path d="M31 31l11 11" stroke="#5a6bd8" stroke-width="7"/><path d="M20 13v14M13 20h14" stroke="#ff7a59" stroke-width="5"/>';
const TTX = {}, townTex = t => { if (!TTX[t]) { TTX[t] = new T.TextureLoader().load(TOWNS[t].pic()); TTX[t].colorSpace = T.SRGBColorSpace } return TTX[t] };
// 돋보기 단추: 누르면 가까이, 다시 누르면 원래대로. 두 손가락이나 마우스 바퀴로 바꾼 것도 되돌린다
const zb = document.createElement('button'); zb.id = 'mu-zoom'; zb.hidden = true; zb.setAttribute('aria-label', '크게 보기, 원래대로'); document.body.append(zb);
zb.onclick = () => { if (!musM || MINI !== musM) return; snd.tap(); if (hvMoved()) { hvReset(); say('원래대로!') } else { hvSet(.5, 0); say('크게 보기!') } };
$('minibar').addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d || !musM || MINI !== musM) return; if (d.mub || d.mu) musM.pick(d.mub || d.mu) });
$('mini-x').addEventListener('click', () => { if (musM && MINI === musM && musM.locked) musM.back() }); // 크게 보는 동안의 뒤로 단추는 방으로 돌아간다
})();
