// 요리하기: 우리 집 주방에서 아이 눈높이로 재료를 씻고, 썰고, 불에 익히고, 접시에 담는다. 주방 가구는 kitchen.js, 냉장고와 다 같이 먹기는 life.js
let openKitchen; // 다른 파일도 읽고 바꾸는 값
(() => {
const H2 = Math.PI / 2, TOP = 1.69, DARK = '#33313f', STEEL = '#aab2c8';
/* ---------- 재료 ----------
   w: 물에 씻는다, cut: 썬다, len: 도마 위의 길이, rot: 눕히는 각, p: 썬 조각 [겉, 속, 반지름, 두께, 네모].
   얼굴이 있는 바다 친구들(문어, 꽃게...)은 썰지 않고 그대로 넣는다 */
const F = {
  leek: { w: 1, cut: 1, len: 1.7, rot: -H2, p: ['#5cc979', '#eef8d8', .12, .09] }, carrot: { w: 1, cut: 1, len: 1.7, rot: H2, p: ['#ff8a2e', '#ffb56b', .14, .08] }, lemon: { w: 1, cut: 1, len: 1.15, p: ['#ffd21f', '#fff6b0', .19, .07] }, tomato: { w: 1, cut: 1, len: 1, p: ['#ff4b3e', '#ff9a86', .19, .07] },
  mushroom: { w: 1, cut: 1, len: 1, p: ['#d9a06a', '#fff3dd', .17, .07] }, berry: { w: 1, cut: 1, len: 1.05, rot: -H2, p: ['#ff4b5e', '#ffc2c8', .15, .08] }, weed: { w: 1, cut: 1, len: 1.3, p: ['#2f8f5b', '#57b97e', .17, .05] }, meat: { cut: 1, len: 1.5, p: ['#e0685c', '#ffb3a6', .2, .09, 1] }, cheese: { cut: 1, len: 1.1, p: ['#ffcf3a', '#ffe48a', .16, .09, 1] },
  fish: { w: 1, len: 1.1 }, crab: { w: 1, len: 1.1 }, octo: { w: 1, len: .95 }, squid: { w: 1, len: 1.1, lay: -1.3 }, eel: { w: 1, len: 1.1 }, noodle: { len: .95 }, rice: { len: .8 }, egg: { crack: 1, len: .62 }, milk: { pour: 1, len: .95 }
};
/* ---------- 요리 ----------
   by: 냄비 pot, 프라이팬 pan, 오븐 oven. in: 넣고 익히는 것, side: 접시에 곁들이는 것, c: 국물 색 [처음, 다 됐을 때] */
const COOK = {
  noodle: { by: 'pot', in: ['noodle', 'meat', 'leek'], c: ['#cdeaf7', '#f2bd84'] }, weed: { by: 'pot', in: ['meat', 'weed'], side: ['rice'], c: ['#cdeaf7', '#bcd69a'] }, crab: { by: 'pot', in: ['crab'], side: ['lemon', 'rice'], c: ['#cdeaf7', '#ffcba6'] }, sea: { by: 'pot', in: ['noodle', 'squid', 'crab'], c: ['#cdeaf7', '#ffb27a'] },
  fish: { by: 'pan', in: ['fish'], side: ['lemon', 'rice'] }, meat: { by: 'pan', in: ['meat', 'mushroom'], side: ['rice'] }, octo: { by: 'pan', in: ['rice', 'carrot', 'octo'] }, squid: { by: 'pan', in: ['egg', 'squid'], side: ['lemon'] }, eel: { by: 'pan', in: ['egg', 'eel'], side: ['rice'] },
  pizza: { by: 'oven', in: ['tomato', 'cheese', 'mushroom'] }, cake: { by: 'oven', mix: ['egg', 'milk'], in: [], side: ['berry'] }
};
const box3 = new T.Box3(), vS = new T.Vector3(), vA = new T.Vector3();
// 재료를 눕히고 길이를 맞추어 바닥을 0에 둔다
function whole(k, len = F[k].len) { const g = grp(), q = grp(g); FOOD[k][1](q); q.rotation.set(F[k].lay || 0, 0, F[k].rot || 0); g.updateMatrixWorld(true); box3.setFromObject(q).getSize(vS); const s = len / Math.max(vS.x, vS.z, vS.y * .9); q.scale.setScalar(s); g.updateMatrixWorld(true); box3.setFromObject(q); q.position.set(-(box3.min.x + box3.max.x) / 2, -box3.min.y, -(box3.min.z + box3.max.z) / 2); return g }
const slice = ([c, c2, r, h, sq]) => { const g = grp(); if (sq) { add(g, rbox(r * 2, h, r * 1.5, .03), c, 0, h / 2); add(g, rbox(r * 1.5, .01, r * 1.05, .005), c2, 0, h + .004, 0, { flat: 1 }) } else { add(g, cyl(r, r, h, 20), c, 0, h / 2); add(g, cyl(r * .8, r * .8, .012, 20), c2, 0, h + .004, 0, { flat: 1 }) } return g };
const yolk = () => { const g = grp(); add(g, ball(.26, 20), '#fffdf4', 0, .03, 0, { s: [1.15, .2, 1], flat: 1 }); add(g, ball(.14, 18), '#ffb52e', 0, .08, 0, { s: [1, .7, 1] }); return g };
// 그릇에 담긴 모습을 이루는 조각들
function bits_(k) {
  const f = F[k]; if (f.cut) return Array.from({ length: 7 }, (_, i) => { const q = slice(f.p), a = i * 2.4; q.position.set(Math.cos(a) * (i ? .2 : 0), .06 + i * .035, Math.sin(a) * (i ? .2 : 0)); q.rotation.set(.25 * Math.sin(i * 3), a, .25 * Math.cos(i * 5)); return q });
  if (f.crack) return [yolk()]; if (k === 'rice') return Array.from({ length: 7 }, (_, i) => { const q = grp(null, Math.cos(i * 2.4) * (i ? .17 : 0), .1 + (i ? 0 : .1), Math.sin(i * 2.4) * (i ? .17 : 0)); add(q, ball(.14, 14), W, 0, 0, 0, { s: [1, .75, 1] }); return q }); const g = whole(k, k === 'noodle' ? .75 : .85); g.position.y = .05; return [g];
}
function dishOf(k, c = W) { const g = grp(); add(g, cyl(.42, .26, .2, 30), c, 0, .1); add(g, cyl(.37, .37, .02, 28), '#f0eee8', 0, .2, 0, { flat: 1 }); g.in = grp(g, 0, .14, 0); for (const q of bits_(k)) g.in.add(q); g.k = k; return g }
// 속이 빈 그릇. 통으로 막힌 원기둥을 쓰면 윗면이 국물과 재료를 가린다
const shell = (g, a, b, h, c) => { add(g, new T.CylinderGeometry(a, b, h, 40, 1, true), mat(c, { side: 2 }), 0, h / 2); add(g, cyl(b, b, .03, 40), c, 0, .015) };
const potM = () => { const g = grp(); shell(g, .74, .68, .5, '#ff6b57'); add(g, torus(.74, .045), '#dfe4f5', 0, .5, 0, { r: [H2, 0, 0] }); add(g, cyl(.69, .69, .02, 40), DARK, 0, .33, 0, { flat: 1 }); for (const s of [-1, 1]) add(g, torus(.16, .05), DARK, s * .84, .36, 0, { r: [H2, 0, 0] }); return g };
const panM = () => { const g = grp(); shell(g, .8, .66, .16, DARK); add(g, torus(.79, .035), '#5b6180', 0, .16, 0, { r: [H2, 0, 0] }); add(g, cyl(.69, .66, .02, 40), '#4a4d63', 0, .1, 0, { flat: 1 }); add(g, capsule(.07, .7), '#a5673f', .78, .17, .78, { r: [0, 0, H2] }).rotation.set(0, -.785, H2, 'YXZ'); return g };
const bowlM = () => { const g = grp(); shell(g, .78, .46, .42, '#8fd6f5'); add(g, torus(.78, .04), W, 0, .42, 0, { r: [H2, 0, 0] }); add(g, cyl(.68, .68, .02, 36), '#dff3fc', 0, .3, 0, { flat: 1 }); return g };
const knifeM = () => { const g = grp(); add(g, rbox(.035, .32, 1, .015), '#dfe6f5', 0, .16, -.1); add(g, rbox(.04, .05, 1, .015), '#f8fbff', 0, .02, -.1, { flat: 1 }); add(g, capsule(.07, .34), '#ff7a59', 0, .25, .68, { r: [H2, 0, 0] }); return g };
const ladleM = c => { const g = grp(); add(g, cyl(.035, .035, 1.5, 10), c, 0, .85, 0); add(g, ball(.17, 18), c, 0, .1, 0, { s: [1, .7, 1] }); g.rotation.x = .3; return g };
// 문이 열리는 오븐. 안이 비어 있어 구워지는 모습이 보인다
function ovenM(c) {
  const g = grp(); for (const s of [-1, 1]) add(g, rbox(.12, 1.5, 1.44, .03), c, s * .84, .8, -.06); add(g, rbox(1.8, .16, 1.6, .025), '#fff4dd', 0, TOP - .08, 0); add(g, rbox(1.78, .26, 1.44, .03), c, 0, 1.42, -.06); add(g, rbox(1.78, .22, 1.44, .03), c, 0, .12, -.06); add(g, rbox(1.6, 1.1, .06, .02), '#4a2a22', 0, .76, -.7); add(g, rbox(1.56, .04, 1.3, .01), '#5a3a30', 0, .25, -.05); for (let i = 0; i < 9; i++) add(g, cyl(.018, .018, 1.25, 6), STEEL, -.68 + i * .17, .5, -.05, { r: [H2, 0, 0] });
  g.glow = new T.MeshStandardMaterial({ color: '#ff8a2e', emissive: '#ff7a1e', emissiveIntensity: .25 }); for (const y of [.3, 1.24]) add(g, capsule(.03, 1.3), g.glow, 0, y, -.4, { r: [0, 0, H2] }); for (const x of [-.55, -.25]) add(g, cyl(.075, .075, .07, 18), '#ffc52e', x, 1.42, .69, { r: [H2, 0, 0] }); add(g, rbox(.5, .14, .04, .02), glow('#3fd98a', .6), .42, 1.42, .67, { flat: 1 });
  const d = g.door = grp(g, 0, .24, .68); for (const s of [-1, 1]) add(d, rbox(.16, 1.06, .08, .03), DARK, s * .75, .53, 0); add(d, rbox(1.66, .18, .08, .03), DARK, 0, .09, 0); add(d, rbox(1.66, .22, .08, .03), DARK, 0, .96, 0); add(d, rbox(1.36, .72, .03, .01), mat('#ffd9a0', { transparent: true, opacity: .25, roughness: .1 }), 0, .52, 0, { flat: 1 }); add(d, capsule(.05, 1.1), '#dfe4f5', 0, .96, .12, { r: [0, 0, H2] }); return g;
}
function run_() { const l = []; return { go(d, f, done) { l.push({ d, f, done, t: 0 }) }, wait(d, done) { l.push({ d, done, t: 0 }) }, step(dt) { for (const q of [...l]) { q.t += dt; const k = Math.min(1, q.t / q.d); q.f?.(k * k * (3 - 2 * k)); if (k >= 1) { l.splice(l.indexOf(q), 1); q.done?.() } } } } }

/* ---------- 우리 집 주방 모양 그대로 ----------
   집에 이어 놓은 조각의 모서리가 둘이면 ㄷ자, 하나면 ㄱ자, 없으면 일자. 색과 벽지, 바닥도 집에서 가져온다.
   자리마다 [가로, 뒷벽에서 나온 거리, 돌린 각]: 개수대, 도마, 불, 오븐 */
const PLACE = {
  u: { sink: [-2.6, 1.7, H2], board: [0, 0, 0], fire: [2.6, 1.7, -H2], oven: [2.6, 3.5, -H2], more: [['kcorner', -2.6, 0, 0], ['kcorner', 2.6, 0, 0], ['kdraw', -2.6, 3.5, H2]] },
  l: { sink: [-2.6, 1.7, H2], board: [0, 0, 0], fire: [2.7, 0, 0], oven: [4.5, 0, 0], more: [['kcorner', -2.6, 0, 0], ['kdraw', -2.6, 3.5, H2], ['kcount', 6.3, 0, 0]] },
  i: { sink: [-2.7, 0, 0], board: [0, 0, 0], fire: [2.7, 0, 0], oven: [4.5, 0, 0], more: [['kdraw', -4.5, 0, 0], ['kcount', 6.3, 0, 0]] }
};
function myKitchen() {
  const o = { shape: 'i', c: 11, wall: WALLS[3][0], floor: FLOORS[1] }; if (mode !== 'home' || !H.L?.w) return o; const kit = H.items.filter(q => prop(q.t).fit).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0], st = kit || H.items.find(q => q.t === 'stove');
  if (st) o.c = st.c; if (kit) { const n = kitMates(kit).filter(q => q.t === 'kcorner').length; o.shape = n > 1 ? 'u' : n ? 'l' : 'i' } const c = clamp(Math.floor(((st?.x ?? P.x) - RX0) / RW), 0, 3); o.wall = WALLS[H.L.w[H.fl * 4 + c]]?.[0] || o.wall; o.floor = FLOORS[H.L.f[H.fl * 12 + c]] || o.floor; return o;
}

/* ================= 놀이 ================= */
openKitchen = function (r, done) {
  const C = COOK[r], K = myKitchen(), L = PLACE[K.shape], col = FCOL[K.c], m = { sc: new T.Scene(), lum: [2.3, 1.7, [4, 12, 9], 9], house: mode === 'home' ? 1 : 0, home: [P.x, P.z, '다음에 또 요리하자!'] }, sc = m.sc, run = run_(), all = RECIPE[r][1]; funRoom(sc, K.wall, K.floor, '#ffffff');
  const room = grp(sc, 0, 0, -3.05), put = (t, x, z, a) => { const q = makeFurn(t, col); q.position.set(x, 0, z); q.rotation.y = a; room.add(q); return q }; for (const q of L.more) put(...q); put('ksink', ...L.sink); put('kcount', -.9, 0, 0); put('kcount', .9, 0, 0); put('kstove', ...L.fire); const oven = ovenM(col); oven.position.set(L.oven[0], 0, L.oven[1]); oven.rotation.y = L.oven[2]; room.add(oven);
  for (const x of [-2.5, 2.5]) { const q = makeFurn('kcup', col); q.position.set(x, 4.3, -.86); room.add(q) } { const q = makeFurn('ktools', col); q.position.set(0, 3.7, -.86); room.add(q) }
  // 자리마다 제 좌표를 쓴다: 조리대 가운데가 0, 아이 쪽이 +z
  const st = {}; for (const k of ['sink', 'board', 'fire', 'oven']) { const g = st[k] = grp(room, L[k][0], 0, L[k][1]); g.rotation.y = L[k][2] } sc.updateMatrixWorld(true);
  let cur = 'board', ph = 'x', say9 = '', idle = 0, hold = null, k0 = 0, prog = 0, lastA = null, lastP = null, beat = 0, q0 = null, target = null, left = [], bowls = {}, vessel = null, food = null, main = null; const at = (x, y, z, s = cur) => { vA.set(x, y, z); st[s].localToWorld(vA); return [vA.x, vA.y, vA.z] };
  const ask = t => { say9 = t; idle = 0; talk(t) }, hit = y => { const p = groundHit(y); if (!p) return null; vA.set(p[0], y, p[1]); st[cur].worldToLocal(vA); return [vA.x, vA.z] }, pop = (x, y, z, c, n = 12, v = 3) => burst(sc, ...at(x, y, z), c, Math.ceil(n * .6), v, v * .8);
  const EYE = { sink: [0, 4.3, 2.7, 0, 1.75, 0, 40], board: [0, 4.5, 2.7, 0, 1.72, .02, 42], fire: [0, 4.7, 2.8, 0, 1.85, 0, 42], oven: [0, 3, 5, 0, 1.38, 0, 38] };
  let eye = [0, 3.2, 8.6, 0, 1.9, -1, 38]; m.cam = a => { const f = a < 1.25 ? 1.25 / a : 1, e = [...eye]; for (let i = 0; i < 3; i++) e[i] = e[i + 3] + (e[i] - e[i + 3]) * f; return e };
  const look_ = s => { cur = s; const e = EYE[s]; eye = [...at(e[0], e[1], e[2], s), ...at(e[3], e[4], e[5], s), e[6]] };
  m.start = () => { R.localClippingEnabled = true; kid.wear({ ...S.wear, hat: 'chefh', top: 'chef' }); sc.add(kid.g); kid.g.position.set(0, 0, .2); kid.g.scale.setScalar(1); kid.g.rotation.set(0, 0, 0); kid.pose = 'wave'; $('mini-info').textContent = RECIPE[r][0]; talk('나는 꼬마 요리사!'); run.wait(2.1, () => { kid.g.visible = false; wash() }) };
  m.stop = () => { R.localClippingEnabled = false; kid.g.visible = true; kid.g.rotation.set(0, 0, 0); hideHow(); gauge() };

  /* ---------- 1. 씻기 ---------- */
  const water = grp(st.sink), dirt = []; add(water, cyl(.07, .09, .92, 14), mat('#8fdcff', { transparent: true, opacity: .7, roughness: .1 }), 0, 1.92, -.06, { flat: 1 }); add(water, rbox(1.28, .02, .88, .01), mat('#9fe2ff', { transparent: true, opacity: .6, roughness: .08 }), 0, 1.52, .07, { flat: 1 }); water.visible = false; const foam = [];
  const wash = () => { look_('sink'); left = all.filter(k => F[k].w); run.wait(.7, () => { ph = 'tap'; ask('수도꼭지를 눌러서 물을 틀자!') }) };
  const washNext = () => {
    const k = left.shift(); if (!k) { water.visible = false; snd.tap(); ph = 'x'; return run.wait(.5, prep) } q0 = whole(k, Math.min(1.05, F[k].len)); q0.k = k; st.sink.add(q0); q0.position.set(-1.35, TOP, .1); ph = 'x';
    run.go(.55, e => q0.position.set(lerp(-1.35, 0, e), lerp(TOP, 1.5, e) + Math.sin(e * 3.14) * .5, .12), () => {
      q0.updateMatrixWorld(true); const rc = new T.Raycaster(), n = st.sink.getWorldQuaternion(new T.Quaternion()), ms = []; q0.traverse(o => o.isMesh && ms.push(o)); dirt.length = 0; const dn = new T.Vector3(0, -1, 0); // 위에서 내려다본 겉면에 흙을 묻힌다
      for (let i = 0; i < 40 && dirt.length < 7; i++) { const a = i * 2.4, d = Math.sqrt(i / 40), x = Math.cos(a) * d * .5, z = .12 + Math.sin(a) * d * .34; vA.set(x, 3.5, z); st.sink.localToWorld(vA); rc.set(vA, dn); const h = rc.intersectObjects(ms, false)[0]; if (!h || dirt.some(e => Math.hypot(e.x - x, e.z - z) < .15)) continue; const g = add(st.sink, ball(.085, 12), ['#8a5a34', '#a06a3e'][i % 2], x, h.point.y, z, { s: [1.2, .45, 1], flat: 1 }); dirt.push({ g, x, z, hp: 1 }) }
      ph = 'wash'; snd.water(); ask('손으로 쓱쓱 문질러서 씻자!'); if (!dirt.length) clean()
    });
  };
  const soiled = () => dirt.filter(e => e.hp > 0), off1 = e => { e.hp = 0; st.sink.remove(e.g); snd.bubble(); pop(e.x, 2, e.z, ['#fff', '#cdeeff'], 5, 2) };
  const help = rubHelp(m, { part: () => 1 - dirt.reduce((a, e) => a + e.hp, 0) / dirt.length, left: () => soiled().map(e => at(e.x, e.g.position.y + .1, e.z, 'sink')), s: .42, c: '#58c8f5' });
  const rub = () => {
    const p = hit(1.75); if (!p) return; const d = lastP ? Math.hypot(p[0] - lastP[0], p[1] - lastP[1]) : .05; lastP = p; if (Math.abs(p[0]) > .9 || Math.abs(p[1] - .1) > .8) return; idle = 0; q0.rotation.z = Math.sin(now * 20) * .05; if (now - beat > .12) { beat = now; noise(0, .08, 1500, .09, 700); if (foam.length < 26) { const f = add(st.sink, ball(rnd(.05, .11), 10), '#ffffff', p[0] + rnd(-.12, .12), 1.95 + rnd(-.1, .05), p[1] + rnd(-.1, .1), { flat: 1 }); foam.push(f) } }
    for (const e of dirt) if (e.hp > 0 && Math.hypot(e.x - p[0], e.z - p[1]) < .26) { e.hp -= d * 1.5 + .03; e.g.scale.set(1.2 * Math.max(.3, e.hp), .45, Math.max(.3, e.hp)); if (e.hp <= .3) off1(e) }
    if (soiled().length > dirt.length * (1 - RUBBED + .03)) return; ph = 'x'; const l = soiled(); l.forEach((e, i) => run.wait(.15 + i * .15, () => { off1(e); pop(e.x, 2, e.z, ['#ffd93b', '#fff'], 9, 3) })); run.wait(.2 + l.length * .15, clean) // 거의 다 씻었으면 나머지는 저절로
  };
  const clean = () => { ph = 'x'; lastP = null; const q = q0; q.rotation.z = 0; snd.water(); run.go(.5, e => foam.forEach(f => f.scale.setScalar(Math.max(.01, 1 - e))), () => { for (const f of foam) st.sink.remove(f); foam.length = 0; snd.star(); pop(0, 2.1, .1, ['#fff', '#8fd6ff', '#ffd93b'], 16, 3); say('뽀득뽀득! 깨끗해!'); run.go(.5, e => { q.position.set(lerp(0, 1.4, e), lerp(1.5, TOP, e) + Math.sin(e * 3.14) * .7, .1); q.scale.setScalar(1 - e * .3) }, () => { run.wait(.25, () => { st.sink.remove(q); washNext() }) }) }) };

  /* ---------- 2. 썰고 깨고 따르기 ---------- */
  const B = st.board, plank = grp(B); add(plank, rbox(2.05, .1, 1.15, .06), '#d9a066', 0, TOP + .05, .12); add(plank, rbox(1.85, .012, .95, .005), '#e6b680', 0, TOP + .102, .12, { flat: 1 }); const BY = TOP + .11, knife = knifeM(); knife.visible = false; B.add(knife); plank.visible = false; const line_ = grp(B); for (let i = 0; i < 5; i++) add(line_, rbox(.03, .02, .1, .005), glow('#ff3b30', .6), 0, BY + .012, -.42 + i * .27, { flat: 1 }); line_.visible = false;
  let mix = null, cutN = 0, cs = [], parts = [], eggN = 0; const home = k => { const i = all.indexOf(k); return [-1.15 + i * 1.15, TOP, -.56] };
  const store = k => { const b = bowls[k] ??= dishOf(k, ['#ffd1dc', '#cfe8ff', '#fff0b3'][all.indexOf(k)]); B.add(b); b.position.set(...home(k)); b.scale.setScalar(.01); run.go(.35, e => b.scale.setScalar(.85 * Math.max(.01, e))); return b };
  const prep = () => { look_('board'); for (const k of all) if (!F[k].cut && !F[k].crack && !F[k].pour) store(k); left = [...all.filter(k => F[k].cut), ...all.filter(k => F[k].crack || F[k].pour)]; if (C.mix) { mix = bowlM(); mix.in = grp(mix, 0, .32, 0) } run.wait(.8, prepNext) };
  const prepNext = () => { const k = left.shift(); ph = 'x'; if (!k) { plank.visible = knife.visible = false; return run.wait(.5, C.by === 'oven' ? dough : heat) } F[k].cut ? cutStart(k) : crackStart(k) };
  const cutStart = k => {
    plank.visible = knife.visible = true; knife.position.set(-.5, BY + .85, .2); q0 = whole(k); q0.k = k; B.add(q0); q0.position.set(0, BY, .1); q0.updateMatrixWorld(true); box3.setFromObject(q0).getSize(vS); const len = F[k].rot ? F[k].len : Math.min(F[k].len, Math.max(vS.x, .6)); cs = [-.5, -.24, .02, .27].slice(0, 4).map(v => v * len).slice(0, len > 1.3 ? 4 : 3); if (cs.length === 3) cs = [-.24, 0, .24].map(v => v * len); cutN = 0; const src = q0; B.remove(src); parts = []; const ax = new T.Vector3(1, 0, 0).applyQuaternion(B.getWorldQuaternion(new T.Quaternion())), ed = [-9, ...cs, 9], o = at(0, 0, 0), a0 = ax.x * o[0] + ax.y * o[1] + ax.z * o[2];
    // 한 조각마다 재료를 통째로 그리고 두 평면으로 잘라 보여 준다. 그래서 자른 자리에서 정말로 갈라진다
    for (let i = 0; i < ed.length - 1; i++) { const g = src.clone(true), pl = [new T.Plane(ax.clone(), 0), new T.Plane(ax.clone().negate(), 0)], e = { g, a: ed[i], b: ed[i + 1], off: 0, to: 0, pl }; e.fit = () => { g.position.x = e.off; pl[0].constant = -(a0 + e.a + e.off); pl[1].constant = a0 + e.b + e.off }; g.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.material.side = T.DoubleSide; q.material.clippingPlanes = pl; q.material.clipShadows = true } }); e.fit(); B.add(g); parts.push(e) }
    q0 = { k, caps: cs.map(x => { let y = .1, z = .1; src.updateMatrixWorld(true); src.traverse(q => { if (!q.isMesh) return; const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { vS.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld); if (Math.abs(vS.x - x) < .1) { y = Math.max(y, vS.y - BY); z = Math.max(z, Math.abs(vS.z - .1)) } } }); return [y / 2, z] }) };
    pop(0, BY + .3, .1, ['#fff', '#ffd93b'], 8, 2); snd.tap(); lineAt(); ph = 'cut'; k0 = 0; ask('칼을 아래로 쓱! 조심조심 썰어 보자!')
  };
  const lineAt = () => { const x = cs[cutN]; line_.visible = x != null; if (x != null) line_.position.x = x + parts[cutN].to };
  const chop = () => {
    const i = cutN++, n = parts.length; noise(0, .05, 2600, .35); tone(220, 160, 0, .06, 'square', .08); knife.y1 = BY; knife.hit = .16; k0 = 0; for (let j = 0; j < n; j++) parts[j].to += j <= i ? -.055 : .055; const [y, z] = q0.caps[i], c = F[q0.k].p[1]; // 자른 면에 속살을 붙인다
    for (const [e, s] of [[parts[i], 1], [parts[i + 1], -1]]) add(e.g, cyl(1, 1, .012, 24), c, (s > 0 ? e.b : e.a) - s * .004, y, 0, { r: [0, 0, H2], s: [y * .93, 1, z * .93], flat: 1 }); pop(cs[i], BY + .3, .1, [F[q0.k].p[0], c, '#fff'], 7, 2); say(['썩둑!', '톡!', '탁!'][i % 3]); idle = 0; if (cutN < cs.length) return lineAt(); line_.visible = false; ph = 'x'; const k = q0.k;
    run.wait(.55, () => { const h = home(k); snd.star(); run.go(.45, e => { for (const p of parts) { p.g.position.y = BY + Math.sin(e * 3.14) * .5; p.g.scale.setScalar(Math.max(.01, 1 - e)); p.g.position.z = lerp(.1, h[2], e) } }, () => { for (const p of parts) B.remove(p.g); parts = []; store(k); say(FOOD[k][0] + '!'); run.wait(.4, prepNext) }) });
  };
  const crackStart = k => {
    plank.visible = knife.visible = false; ph = 'x'; let t = mix; if (!t) { t = bowlM(); t.scale.setScalar(.8); t.in = grp(t, 0, .32, 0); t.tmp = 1 } B.add(t); t.position.set(0, TOP, .12); q0 = { k, t, g: whole(k) }; B.add(q0.g); q0.g.position.set(0, 2.55, .12); if (F[k].crack) { eggN = 0; ph = 'egg'; ask('달걀을 톡톡톡 깨 보자!') } else { q0.g.position.set(.8, 2.1, .1); prog = 0; q0.liq = add(t.in, cyl(.66, .66, .03, 36), '#fffdf6', 0, -.06, 0, { flat: 1, s: .2 }); ph = 'milk'; ask('우유를 꾹 눌러서 부어 보자!') }
  };
  const eggTap = () => {
    if (++eggN > 3) return; const g = q0.g, n = eggN; idle = 0; run.go(.16, e => g.position.y = 2.55 - Math.sin(e * 3.14) * .42, () => { tone(900, 500, 0, .06, 'square', .1); noise(0, .05, 3000, .3); g.rotation.z = n % 2 ? .12 : -.12; for (let i = 0; i < 3; i++) add(g, rbox(.02, .13, .02, .005), '#9a6a48', (i - 1) * .09 + n * .03 - .05, .28 + n * .04 + i % 2 * .05, .24, { r: [0, 0, i % 2 ? .7 : -.7], flat: 1 }) });
    if (n < 3) return say(NUMK[n] + '!'); ph = 'x'; run.wait(.3, () => { B.remove(g); const hs = [-1, 1].map(s => { const h = grp(B, 0, 2.55, .12); add(h, dome(.25, .5), mat('#ffe6cc', { side: 2 }), 0, 0, 0, { r: [0, 0, -s * H2] }); h.s = s; return h }), y = yolk(); B.add(y); snd.bubble(); run.go(.5, e => { for (const h of hs) { h.position.x = h.s * e * .55; h.rotation.z = -h.s * e * .5 } y.position.set(0, lerp(2.5, TOP + .28, e * e), .12) }, () => { for (const h of hs) B.remove(h); B.remove(y); snd.star(); if (q0.t.tmp) { B.remove(q0.t); store(q0.k) } else { q0.t.in.add(y); y.position.set(0, 0, 0); y.scale.setScalar(1.3) } say('와! 노른자가 나왔다!'); run.wait(.8, prepNext) }) });
  };
  const milkStream = add(B, cyl(.05, .07, 1, 12), '#fffdf6', .2, 2.15, .12, { flat: 1 }); milkStream.visible = false;

  /* ---------- 3. 불에 익히기 ---------- */
  const fl = grp(st.fire, 0, TOP + .1, -.05), flames = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; flames.push(add(fl, cyl(.005, .065, .17, 8), glow(i % 2 ? '#ff8a2e' : '#ffc52e', 1), Math.cos(a) * .72, 0, Math.sin(a) * .72, { flat: 1 })) } fl.visible = false; const knob = grp(st.fire, 0, TOP + .05, .68); add(knob, cyl(.17, .19, .1, 26), '#ff5a48'); add(knob, rbox(.05, .05, .3, .02), W, 0, .06, 0, { flat: 1 }); knob.visible = C.by !== 'oven';
  const ladle = ladleM(C.by === 'oven' ? W : '#d99a5b'); ladle.visible = false; let soup = null, swirl = null;
  const bring = (s, l, r0) => l.forEach((k, i) => { const b = bowls[k] ??= dishOf(k); st[s].add(b); const x = l.length === 1 ? -1.3 : [-1.32, 1.32, -1.32][i], z = l.length === 3 ? [.42, 0, -.42][i] : 0; b.home = [x, TOP, z]; b.position.set(...b.home); b.scale.setScalar(r0); b.visible = true });
  const heat = () => {
    look_('fire'); vessel = C.by === 'pot' ? potM() : panM(); st.fire.add(vessel); vessel.position.set(0, TOP + .12, -.05); food = grp(vessel, 0, C.by === 'pot' ? .36 : .13, 0); if (C.by === 'pot') { soup = new T.MeshStandardMaterial({ color: C.c[0], roughness: .2 }); add(vessel, cyl(.69, .69, .03, 40), soup, 0, .38, 0, { flat: 1 }); swirl = grp(vessel, 0, .4, 0); for (let i = 0; i < 3; i++) add(swirl, torus(.22 + i * .16, .012, 1.9), W, 0, 0, 0, { r: [H2, 0, i * 2.1], flat: 1 }); swirl.visible = false }
    bring('fire', C.in, .85); run.wait(.8, () => { ph = 'fire'; ask('빨간 손잡이를 눌러서 불을 켜자! 불은 뜨거우니까 조심조심!') });
  };
  const ignite = () => { ph = 'x'; run.go(.35, e => knob.rotation.y = -e * H2); [0, .12, .24].forEach(t => tone(1800, 1800, t, .03, 'square', .06)); run.wait(.4, () => { fl.visible = true; noise(0, .5, 300, .25, 700); snd.star(); adds(C.in, { s: 'fire', x: 0, z: -.05, rad: .8, y: TOP + .55, lift: C.by === 'pot' ? .35 : .15, drop: k => { const pot = C.by === 'pot', b = bowls[k]; if (k === 'noodle') { b.in.clear(); for (let i = 0; i < 9; i++) { const q = grp(b.in); add(q, torus(.13 + i % 3 * .06, .026), i % 2 ? '#ffe9a8' : '#ffdf8a', 0, .02, 0, { r: [H2 + rnd(-.2, .2), rnd(-.15, .15), 0] }) } } /* 국수는 물에 들어가면 풀어진다 */ for (const q of [...b.in.children]) { food.add(q); const a = rnd(0, 6.3), d = b.in.children.length || q.children.length === 2 ? rnd(.1, .5) : rnd(0, .22); q.position.set(Math.cos(a) * d, pot ? .02 : .04 + rnd(0, .05), Math.sin(a) * d); q.y0 = q.position.y; if (!F[k].cut && !['egg', 'rice', 'noodle'].includes(k)) { q.scale.setScalar(1.35); q.position.x *= .5; q.position.z *= .5 } q.rotation.x *= .5; q.rotation.z *= .5; own(q) } if (pot) { snd.water(); pop(0, TOP + .7, 0, ['#cdeeff', '#fff'], 14, 3) } else { sizzle(.9); pop(0, TOP + .5, 0, ['#fff', '#ffe7a3'], 10, 2.5) } } }, C.by === 'pot' ? '그릇을 끌어서 냄비에 퐁당 넣어 보자!' : '그릇을 끌어서 프라이팬에 넣어 보자!', C.by === 'pot' ? stirStart : flipStart) }) };
  const own = q => { q.cols = []; q.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); if (o.material.color) q.cols.push([o.material, o.material.color.clone()]) } }) }, BROWN = new T.Color('#9a5524'), brown = (g, k) => { for (const q of g.children) for (const [mt, c] of q.cols || []) mt.color.copy(c).lerp(BROWN, k) };
  const sizzle = (d = .5) => { for (let i = 0; i < d * 6; i++) noise(i * .15, .16, 4200, .06, 3000) };
  // 그릇을 끌어다 쏟아 넣는 차례: 냄비, 프라이팬, 반죽, 접시가 모두 이것을 쓴다
  const ring = add(sc, torus(.8, .035), glow('#ffd93b', .9), 0, 0, 0, { r: [H2, 0, 0], flat: 1 }); ring.visible = false; // 그릇을 들면 넣을 곳에 노란 동그라미가 뜨고, 그 위에 오면 커진다
  const over = q => Math.hypot(q[0] - target.x, q[2] - target.z) < target.rad;
  const adds = (l, t, text, then) => { left = [...l]; target = { ...t, then }; ring.position.set(...at(t.x, TOP + .2 + t.lift, t.z)); if (!left.length) return then(); ph = 'add'; ask(text) };
  const drop = b => {
    const t = target, k = b.k; ph = 'x'; hold = null; left.splice(left.indexOf(k), 1); const p = b.position.clone(), s = b.scale.x; idle = 0; run.go(.3, e => b.position.set(lerp(p.x, t.x - .5, e), lerp(p.y, t.y + .5, e), lerp(p.z, t.z, e)), () => run.go(.3, e => b.rotation.z = -e * 1.9, () => { t.drop(k, b); dropFx(b); say(b.word || FOOD[k][0] + '!'); run.go(.3, e => b.scale.setScalar(Math.max(.01, s * (1 - e))), () => { b.parent?.remove(b); left.length ? ph = 'add' : run.wait(.6, t.then) }) }))
  };
  const stirStart = (s = 'fire', c = st.fire, y = TOP + .5) => { c.add(ladle); ladle.visible = true; ladle.position.set(.3, y, -.05); ladle.y = y; prog = 0; lastA = null; if (swirl) swirl.visible = true; ph = 'stir'; gauge(0, '#ffb01f'); ask('동글동글 저어 보자!') };
  const stir = () => {
    const p = hit(ladle.y); if (!p) return; const z0 = C.mix ? .12 : -.05, x = p[0], z = p[1] - z0, d = Math.hypot(x, z), q = Math.min(1, .46 / (d || 1)); ladle.position.set(x * q, ladle.y, z0 + z * q); if (d < .08) return; const a = Math.atan2(z, x); if (lastA !== null) { const e = angle(a - lastA), n = Math.min(Math.abs(e), .5); prog += n / 17; idle = 0; (food || mix.in).rotation.y -= e * .7; if (swirl) swirl.rotation.y -= e; if ((beat += n) > 1.6) { beat = 0; tone(rnd(300, 500), rnd(600, 900), 0, .1); pop(x * q, ladle.y, z, ['#fff'], 2, 1) } gauge(prog, '#ffb01f'); if (soup) soup.color.set(C.c[0]).lerp(new T.Color(C.c[1]), Math.min(1, prog)); if (mix) { mix.bat.visible = true; mix.bat.material.color.set('#fffdf6').lerp(new T.Color('#ffe3a0'), Math.min(1, prog)); for (const o of mix.in.children) if (o !== mix.bat) o.scale.setScalar(Math.max(.01, 1.3 * (1 - prog * 1.3))) } } lastA = a; if (prog >= 1) { ph = 'x'; gauge(); ladle.visible = false; snd.yay(); mix ? (say('반죽이 됐다!'), run.wait(.7, tin)) : (say('보글보글! 다 익었다!'), run.wait(1.1, () => plateUp(vessel))) }
  };
  let flipN = 0, cook0 = 0; const flipStart = () => { flipN = 0; cook0 = 0; ph = 'flip'; sizzle(1); ask('위로 휙! 밀어서 뒤집어 보자!') };
  const flip = () => { ph = 'x'; const n = ++flipN, q = food.children.map(o => [o, rnd(.5, 1.05), rnd(.8, 1.1), o.rotation.x]); tone(300, 800, 0, .25, 'sine', .15); run.go(.25, e => vessel.rotation.x = Math.sin(e * 3.14) * .35); run.go(.85, e => { for (const [o, h, , x] of q) { o.position.y = o.y0 + Math.sin(Math.min(1, e) * 3.14) * h; o.rotation.x = x + e * Math.PI * 2 } brown(food, (n - 1 + e) * .15) }, () => { sizzle(.9); pop(0, TOP + .5, 0, ['#fff', '#ffe7a3'], 8, 2); say(NUMK[n] + '!'); if (n < 3) return run.wait(.35, () => ph = 'flip'); snd.yay(); say('노릇노릇! 다 구웠다!'); run.wait(1.1, () => plateUp(vessel)) }) };

  /* ---------- 오븐에 굽기 ---------- */
  const tray = () => { const g = grp(); add(g, cyl(.86, .82, .05, 40), STEEL, 0, .025); return g };
  const dough = () => {
    if (C.mix) { B.add(mix); mix.position.set(0, TOP, .12); mix.bat = add(mix.in, cyl(.67, .67, .05, 36), new T.MeshStandardMaterial({ color: '#fffdf6', roughness: .5 }), 0, -.02, 0, { flat: 1 }); return stirStart('board', B, TOP + .5) }
    vessel = tray(); B.add(vessel); vessel.position.set(0, TOP, .12); food = grp(vessel, 0, .06, 0); const d = grp(food); add(d, cyl(.74, .76, .09, 44), '#fbe6bd', 0, .05); add(d, torus(.71, .075), '#f6d9a2', 0, .09, 0, { r: [H2, 0, 0] }); own(d); for (const k of all) bowls[k].visible = false; bring('board', C.in, .85); pop(0, TOP + .4, .1, ['#fff', '#ffe7c2'], 14, 3); snd.star();
    run.wait(.5, () => adds(C.in, { s: 'board', x: 0, z: .12, rad: .8, y: TOP + .3, lift: 0, drop: k => { let i = 0; for (const q of [...bowls[k].in.children]) { food.add(q); const a = i * 2.4 + C.in.indexOf(k), e = .14 + .17 * Math.sqrt(i++); q.position.set(Math.cos(a) * e, .1 + C.in.indexOf(k) * .05, Math.sin(a) * e); q.rotation.set(0, a, 0); own(q) } snd.boing() } }, '그릇을 끌어서 피자 반죽에 올려 보자!', toOven));
  };
  const tin = () => { const b = mix; vessel = tray(); B.add(vessel); vessel.position.set(0, TOP, .12); add(vessel, cyl(.58, .55, .34, 36), '#8b93b8', 0, .2); food = grp(vessel, 0, .36, 0); const q = grp(food); q.bat = add(q, cyl(.53, .53, .06, 36), '#ffe3a0', 0, 0, 0); own(q); food.visible = false; vessel.visible = false; run.go(.5, e => b.position.set(-1.15 * e, TOP + e * .9, .12), () => { vessel.visible = true; snd.tap(); run.go(.3, e => vessel.scale.setScalar(Math.max(.01, e)), () => run.go(.5, e => { b.position.x = -1.15 + e * .3; b.rotation.z = -e * 1.3 }, () => { snd.water(); food.visible = true; run.go(.5, e => food.scale.setScalar(Math.max(.05, e)), () => { B.remove(b); mix = null; run.wait(.4, toOven) }) })) }) };
  const toOven = () => { look_('oven'); const g = vessel; st.oven.add(g); g.scale.setScalar(.8); g.position.set(0, 2.1, 1.35); run.wait(.8, () => { ph = 'door'; k0 = 0; m.got = 0; ask('오븐 문을 아래로 당겨서 열자!') }) };
  const doorSet = e => oven.door.rotation.x = e * 1.45;
  const doorOpen = () => { ph = 'x'; snd.door(); doorSet(1); const g = vessel, out = m.got; if (!out) run.go(.8, e => g.position.set(0, lerp(2.1, .52, e) + Math.sin(e * 3.14) * .15, lerp(1.35, -.05, e)), () => run.go(.4, e => doorSet(1 - e), () => { snd.door(); ph = 'bake'; prog = 0; talk('지글지글! 오븐이 구워 줄 거야! 조금만 기다리자!') })); else run.go(.9, e => g.position.set(0, lerp(.52, 2.1, e), lerp(-.05, 1.5, e)), () => { snd.yay(); say('따끈따끈! 냄새가 좋아!'); run.wait(1, () => plateUp(vessel)) }) };
  const baked = () => { ph = 'x'; gauge(); oven.glow.emissiveIntensity = .25; tone(1568, 1568, 0, .5, 'sine', .2); tone(2093, 2093, .12, .6, 'sine', .14); m.got = 1; k0 = 0; run.wait(.4, () => { ph = 'door'; ask('땡! 다 됐다! 오븐 문을 열어 보자!') }) };

  /* ---------- 4. 접시에 담기 ---------- */
  const plateUp = v => {
    fl.visible = false; look_('board'); for (const b of Object.values(bowls)) b.visible = false; plank.visible = false; main = grp(B, -1.28, TOP, .05); main.k = 'main'; main.word = '쏙!'; main.home = [-1.28, TOP, .05]; doorSet(0); main.add(v); v.scale.setScalar(1); v.position.set(0, 0, 0); v.rotation.set(0, 0, 0); main.scale.setScalar(.72); const pl = grp(B, 0, TOP, .12), side = C.side || []; plate(pl); pl.scale.setScalar(.62); const heap = grp(pl, 0, .2, 0);
    side.forEach((k, i) => { const b = bowls[k] ??= dishOf(k); B.add(b); b.visible = true; b.rotation.set(0, 0, 0); b.home = [1.32, TOP, side.length > 1 ? .42 - i * .8 : .05]; b.position.set(...b.home); b.scale.setScalar(.85) }); m.pl = pl;
    run.wait(.8, () => adds(['main', ...side], { s: 'board', x: 0, z: .12, rad: .8, y: TOP + .25, lift: 0, drop: (k, b) => { snd.boing(); if (k === 'main') { heap.add(food); food.position.set(0, 0, 0); food.scale.setScalar(C.by === 'oven' ? 1.15 : 1.2) } else [...b.in.children].forEach((q, i, l) => { heap.add(q); const a = (side.indexOf(k) ? 2.6 : .5) + i * .25; q.position.set(Math.cos(a) * .85, .05 + i * .02, Math.sin(a) * .85) }); pop(0, TOP + .5, .1, ['#fff', '#ffd93b'], 10, 3) } }, '끌어서 접시에 예쁘게 담아 보자!', () => {
      ph = 'x'; const d = mk(RECIPE[r][3]); B.add(d); d.position.copy(pl.position); d.scale.setScalar(.01); snd.star(); run.go(.5, e => { heap.scale.setScalar(Math.max(.01, 1 - e)); d.scale.setScalar(Math.max(.01, .66 * e * (1 + Math.sin(e * 3.14) * .25))); d.rotation.y = (1 - e) * 5 }, () => { pl.visible = false; pop(0, TOP + .8, .1, undefined, 30, 5); run.wait(1, () => finish(d)) })
    }));
  };
  const finish = d => { ph = 'end'; B.remove(d); eye = [0, 2.9, 7.6, 0, 1.75, 0, 34]; m.cut = 1; kid.g.visible = true; kid.g.position.set(0, 0, .6); kid.pose = 'lift'; kid.feel('joy', 4); const g = grp(kid.b, 0, .8, 1); g.add(mk(RECIPE[r][3])); g.scale.setScalar(.5); g.rotation.x = .2; m.dish = g; snd.yay(); talk('짜잔! 내가 만들었다!'); for (let i = 0; i < 5; i++) run.wait(.1 + i * .4, () => burst(sc, rnd(-3, 3), rnd(3, 4.5), .5, undefined, 24, 5, 5)); run.wait(3.2, () => { const h = m.home; closeMini(h[0], h[1]); setTimeout(() => { kid.b.remove(g); if (!MINI && $('panel').hidden) done(r) }, 900) }) };
  const stop0 = m.stop; m.stop = () => { if (m.dish) kid.b.remove(m.dish); stop0() };

  /* ---------- 손가락 ---------- */
  let px = null, far = 0; const path = () => { const p = fingerAt(), d = px ? Math.hypot(p[0] - px[0], p[1] - px[1]) : 0, dy = px ? p[1] - px[1] : 0; px = p; far += d; return [d, dy] };
  m.down = () => {
    px = null; far = 0; path(); idle = 0; lastP = null; lastA = null; if (ph === 'tap') { water.visible = true; snd.water(); pop(0, 1.9, 0, ['#8fd6ff', '#fff'], 12, 2); return washNext() } if (ph === 'wash') return rub(); if (ph === 'cut') { k0 = Math.min(1, k0 + .34); return k0 >= 1 ? chop() : tone(700, 600, 0, .04, 'triangle', .06) } if (ph === 'egg') return eggTap(); if (ph === 'fire') return ignite(); if (ph === 'flip') m.up0 = 0; if (ph === 'door') { k0 += .2; return }
    if (ph === 'add') { const p = hit(TOP + .15); if (!p) return; let b = null, bd = .75; for (const k of left) { const q = k === 'main' ? main : bowls[k], d = Math.hypot(q.position.x - p[0], q.position.z - p[1]); if (d < bd) { bd = d; b = q } } if (b) { hold = b; grabFx(b); snd.tap() } }
  };
  m.move = () => {
    const [d, dy] = path(); if (ph === 'wash') return rub(); if (ph === 'cut') { k0 += d * .9; idle = 0; if (k0 >= 1) chop() } else if (ph === 'stir') stir(); else if (ph === 'flip') { m.up0 = Math.max(0, (m.up0 || 0) + dy); vessel.rotation.x = -Math.min(.15, m.up0 * .4); if (m.up0 > .34) { m.up0 = 0; flip() } } else if (ph === 'door') { k0 = clamp(k0 - dy * 1.5, 0, 1); if (k0 >= 1) doorOpen() } else if (hold) { const p = hit(TOP + .5); if (p) { const q = hold.to = [clamp(p[0], -1.6, 1.6), TOP + .4, clamp(p[1], -.8, .9)]; q[1] += target.lift * clamp(2 - Math.hypot(q[0] - target.x, q[2] - target.z) / target.rad, 0, 1) } }
  };
  // 손을 떼면: 냄비나 접시 위면 쏙, 아니면 제자리로. 콕 누르기만 하면 들어가지 않고, 손가락 그림이 끄는 길을 보여 준다
  const release = () => { const b = hold; hold = null; if (!b) return; const p = b.position, to = b.to; b.to = null; if (ph === 'add' && to && over(to)) return drop(b); dropFx(b); const q = p.clone(), tap = far < .06; run.go(.3, e => p.set(lerp(q.x, b.home[0], e), lerp(q.y, b.home[1], e) + (tap ? Math.sin(e * 3.14) * .25 : 0), lerp(q.z, b.home[2], e))); if (tap) say('꾹 누르고 쭉 끌어 보자!'); run.wait(.35, () => { if (ph === 'add' && !hold && left.includes(b.k)) showHow(way(b), 2) }) };
  const way = b => [at(b.home[0], TOP + .15, b.home[2]), at(target.x, TOP + .3 + target.lift, target.z)];
  m.step = dt => {
    ring.visible = !!hold; if (hold) ring.scale.setScalar((hold.to && over(hold.to) ? 1.12 : .96) + Math.sin(now * 7) * .03);
    run.step(dt); const on = pid !== null && !!drag?.mini; kid.step(dt, 0); if (hold) { if (hold.to) for (const [i, c] of ['x', 'y', 'z'].entries()) hold.position[c] = lerp(hold.position[c], hold.to[i], Math.min(1, dt * 16)); if (!on) release() } if (ph !== 'x' && ph !== 'end' && ph !== 'bake' && (idle += dt) > 10) ask(say9);
    if (water.visible) { water.children[0].scale.x = water.children[0].scale.z = 1 + Math.sin(now * 30) * .1; if (Math.random() < dt * 14) pop(rnd(-.1, .1), 1.6, 0, ['#cdeeff', '#fff'], 1, 1.4) } if (fl.visible) { flames.forEach((f, i) => f.scale.y = 1 + Math.sin(now * 17 + i * 2.1) * .35); if (Math.random() < dt * 5) pop(rnd(-.3, .3), TOP + .7, 0, ['#fff'], 1, .9) }
    if (knife.visible) { knife.hit = Math.max(0, (knife.hit || 0) - dt); const x = cs[cutN] != null && parts[cutN] ? cs[cutN] + parts[cutN].to : knife.position.x; if (!knife.hit) knife.position.x = lerp(knife.position.x, x, Math.min(1, dt * 12)); knife.position.y = lerp(knife.position.y, knife.hit ? BY : lerp(BY + .85, BY + .12, clamp(k0, 0, 1)), Math.min(1, dt * 22)); knife.rotation.x = lerp(knife.rotation.x, knife.hit ? 0 : -.18 * (1 - k0), Math.min(1, dt * 14)); if (ph === 'cut' && !on) k0 = Math.max(0, k0 - dt * .12); line_.visible = ph === 'cut' && now % .9 < .6 } for (const p of parts) { p.off = lerp(p.off, p.to, Math.min(1, dt * 14)); if (ph !== 'x' || cutN < cs.length || p.g.scale.x === 1) p.fit() }
    help(dt, ph === 'wash'); if (ph === 'milk') { const g = q0.g; g.rotation.z = lerp(g.rotation.z, on ? 1.75 : 0, Math.min(1, dt * 8)); milkStream.visible = on && g.rotation.z > 1.3; if (milkStream.visible) { prog += dt / 1.6; idle = 0; gauge(prog, '#8fd6ff'); q0.liq.scale.set(Math.min(1, .2 + prog), 1, Math.min(1, .2 + prog)); if (Math.random() < dt * 8) tone(rnd(400, 600), rnd(600, 900), 0, .06); if (prog >= 1) { ph = 'x'; gauge(); milkStream.visible = false; B.remove(g); snd.star(); say('우유가 콸콸콸!'); run.wait(.9, prepNext) } } }
    if (ph === 'flip' && (beat += dt) > .5) { beat = 0; sizzle(.2) } if (ph === 'door') doorSet(clamp(k0, 0, 1)); if (ph === 'bake') { prog += dt / 5; gauge(prog, '#ff8a2e'); oven.glow.emissiveIntensity = .9 + Math.sin(now * 9) * .3; brown(food, prog * .32); if (C.mix) { food.children[0].scale.y = 1 + prog * 5; food.position.y = .36 + prog * .12 } if ((beat += dt) > .7) { beat = 0; sizzle(.15); pop(0, 1.2, .9, ['#fff'], 1, 1) } if (prog >= 1) baked() }
  };
  m.how = () => { const z = C.mix ? .12 : -.05, y = TOP + .5; if (ph === 'tap') return [at(.1, 2.2, -.4)]; if (ph === 'wash') { const d = dirt.filter(e => e.hp > 0); return d.length ? [...d, d[0]].map(e => at(e.x, 1.75, e.z)) : null } if (ph === 'cut') return [at(cs[cutN], BY + .5, -.3), at(cs[cutN], BY, .75)]; if (ph === 'egg') return [at(0, 2.6, .12)]; if (ph === 'milk') return [at(.75, 2.6, .1)]; if (ph === 'fire') return [at(0, TOP + .1, .68)]; if (ph === 'stir') return Array.from({ length: 9 }, (_, i) => at(Math.cos(i * .785) * .42, y, z + Math.sin(i * .785) * .42)); if (ph === 'flip') return [at(0, TOP + .2, .5), at(0, TOP + .9, -.9)]; if (ph === 'door') return [at(0, 1.25, .8), at(0, .45, 1.3)]; if (ph === 'add') return way(left[0] === 'main' ? main : bowls[left[0]]); return null };
  m.peek = () => ({ ph, left: [...left], prog, shape: K.shape }); m.air = 'kitchen'; openMini(m);
};
share({ COOKF: F, COOK });
})();
