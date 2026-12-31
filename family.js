// 마을 식구들: 아무도 고르지 않은 등장인물은 스스로 돌아다닌다. 자기 집과 마을을 오가고, 말티즈 푸, 치즈, 크림은 식구를 따라다닌다
/* 새로 지은 두 집: 이모네는 마을 북쪽 풀밭, 미미네는 옆동네(next.js) */
const HOUSES = {
  aunt: { name: '이모', x: -7, z: -40, wall: '#e6dcff', roof: '#9a63e0', door: '#ff86b5', home: { w: [6, 1, 4, 3], f: [6, 1, 5, 3], items: [['bath', -15.4, -2.2, 0, 5], ['toilet', -12.2, -2.5, 0, 4], ['sink', -10.2, -2.9, 0, 5], ['bed', -7, -1.4, 0, 5], ['wardrobe', -3.6, -2.9, 0, 4], ['lamp', -1.4, -2.9, 0, 2], ['rug', 4.6, .5, 0, 4], ['tv', 2, -2.9, 0, 4], ['sofa', 6, -2.5, 0, 5], ['plant', 8.3, -2.9, 0, 0], ['stove', 11.4, -2.8, 0, 5], ['fridge', 14.9, -2.7, 0, 4], ['table', 14.6, .4, 0, 5], ['chair', 12.5, .7, 1.2, 4], ['plant', 17, -2.9, 0, 1]] } },
  mimi: { name: '미미', x: -12, z: -104, wall: '#ffe9d2', roof: '#d9824f', door: '#2f9e6e', home: { w: [0, 6, 2, 6], f: [0, 2, 1, 2], items: [['bath', -15.4, -2.2, 0, 1], ['toilet', -12.2, -2.5, 0, 3], ['sink', -10.2, -2.9, 0, 1], ['bed', -7, -1.4, 0, 3], ['shelf', -3.6, -2.9, 0, 2], ['plant', -1.4, -2.9, 0, 1], ['rug', 4.6, .5, 0, 3], ['tv', 2, -2.9, 0, 3], ['sofa', 6, -2.5, 0, 2], ['teddy', 7.9, .9, -.4, 7], ['stove', 11.4, -2.8, 0, 3], ['fridge', 14.9, -2.7, 0, 1], ['table', 14.6, .4, 0, 3], ['chair', 12.5, .7, 1.2, 3], ['lamp', 17, -2.9, 0, 4]] } }
};
const houseOf = k => FR[k] || HOUSES[k];
function familyHouses(build, strip) {
  for (const k in HOUSES) { const h = HOUSES[k]; build({ wall: h.wall, roof: h.roof, name: k === 'aunt' ? '이모네 집' : '미미네 집', door: h.door, w: 8.6 }, h.x, h.z, h.name + '네 집', () => enterHouse(k)).userData.act.back = k === 'aunt' } for (const x of [-7, 7]) strip(x, -27.3, 2.4, 17, '#f3e3bd');
  strip(0, -34.4, 16.4, 2.4, '#f3e3bd', .025);
}

/* ---------- 새 얼굴 ---------- */
const mustache = (g, c, w = .16) => { for (const s of [-1, 1]) add(g, capsule(.055, w), c, s * .11, -.125, .6, { r: [0, 0, s * 1.25] }) };
Object.assign(LOOKS, {
  7: (g, h) => { for (const s of [-1, 1]) h(capsule(.08, .16), s * .6, -.02, .16); h(ball(.3, 18), .12, .5, .34, { s: [1.5, .7, .8], r: [-.4, 0, -.25] }) },
  8: g => { const c = '#f1f1f5'; for (const s of [-1, 1]) for (const [x, y, z, r] of [[.58, .1, -.14, .2], [.56, -.1, -.24, .2], [.42, -.02, -.44, .22]]) add(g, ball(r, 16), c, s * x, y, z); add(g, ball(.24, 16), c, 0, -.06, -.52); mustache(g, c, .2); for (const s of [-1, 1]) add(g, capsule(.03, .13), c, s * .24, .24, .55, { r: [0, 0, 1.57 + s * .2] }) },
  9: (g, h) => { h(ball(.6), 0, -.12, -.2, { s: [1.12, 1, .75] }); for (const s of [-1, 1]) h(capsule(.17, .26), s * .56, -.2, .12) },
  10: (g, h) => { for (let i = -3; i < 4; i++) h(ball(.13, 14), Math.sin(i * .36) * .5, -.34 - Math.cos(i * .36) * .08, Math.cos(i * .36) * .46) },
  11: (g, h) => { h(ball(.3, 18), 0, .72, -.22); add(g, torus(.2, .06), '#5ccf76', 0, .56, -.18, { r: [1.3, 0, 0] }); for (const s of [-1, 1]) h(capsule(.07, .24), s * .6, -.06, .2) },
  12: (g, h) => { mustache(g, '#3a2a22', .1); for (const s of [-1, 1]) h(capsule(.08, .14), s * .6, .02, .14) }
});
const shirt = (bg, line, kind) => topTex(bg, (c, w, h) => { c.fillStyle = c.strokeStyle = line; if (kind === 'check') { c.globalAlpha = .45; for (let x = 0; x < w; x += 44) c.fillRect(x, 0, 18, h); for (let y = 6; y < h; y += 44) c.fillRect(0, y, w, 18) } else if (kind === 'line') for (let y = 20; y < h; y += 40) c.fillRect(0, y, w, 9); else { c.lineWidth = 7; c.beginPath(); c.moveTo(128, 30); c.lineTo(128, 220); c.stroke(); for (let y = 76; y < 210; y += 40) { c.beginPath(); c.arc(142, y, 7, 0, 7); c.fill() } } });
// 옷장에 없는 어른 옷. 옷장의 옷은 그대로 두고 색만 갈아입힌다
function dressUp(k, [bg, line, kind], pants, shoes) { k.b.children[1].material = shirt(bg, line, kind); k.b.children[2].material = mat(pants); for (const a of k.arms) a.sl.material = mat(bg); for (const l of k.legs) { l.pant.material = mat(pants); l.shoe.material = mat(shoes) } }

/* 그리는 횟수 줄이기: 같이 움직이는 조각을 한 덩어리로 합친다. 사람 한 명이 마흔 조각에서 열 조각쯤이 된다 */
const bakeMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 });
function bake(joints) {
  const keep = new Set(joints), made = [];
  for (const j of joints) {
    const kinds = new Map(), stay = [], walk = (o, m) => { for (const c of o.children) { if (keep.has(c)) { if (o === j) stay.push(c); continue } if (!c.visible) continue; c.updateMatrix(); const q = m.clone().multiply(c.matrix); if (c.isMesh) { const t = c.material, own = t.map || t.transparent || t.side === 2 || t.emissive.getHex() || t.roughness !== .72, key = own ? t.uuid : 'all'; if (!kinds.has(key)) kinds.set(key, { mat: own ? t : bakeMat, cast: false, l: [] }); const n = kinds.get(key); n.cast ||= c.castShadow; n.l.push([c.geometry, q, t.color]) } walk(c, q) } };
    walk(j, new T.Matrix4()); j.clear(); for (const s of stay) j.add(s);
    for (const { mat: t, cast, l } of kinds.values()) {
      const pos = [], nor = [], uv = [], col = [], idx = [], v = new T.Vector3(), nm = new T.Matrix3();
      for (const [g, m, c] of l) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, at = pos.length / 3; nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); u ? uv.push(u.getX(i), u.getY(i)) : uv.push(0, 0); col.push(c.r, c.g, c.b) } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(at + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(at + i) }
      const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', pos, 3); f('normal', nor, 3); f('uv', uv, 2); if (t === bakeMat) f('color', col, 3); g.setIndex(idx); const m = new T.Mesh(g, t); m.castShadow = cast; m.receiveShadow = true; j.add(m); made.push(g);
    }
  }
  return () => made.forEach(g => g.dispose());
}

/* ---------- 말티즈 ---------- */
function makeDog({ fat, tall = 1, ear = '#fff6e8', collar }) { // fat: 1이 보통, 클수록 통통하다
  const g = grp(), b = grp(g), F = '#fffdf8', o = { g, b, legs: [], t: rnd(0, 9), happy: 0 }, y = .52 * tall, w = .3 * fat, fluff = (p, n, r, R, h, z0, z1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, z = i % 2 ? z0 : z1; add(p, ball(r, 12), F, Math.sin(a) * R, h + Math.cos(a) * R * .85, z) } };
  add(b, ball(1, 26), F, 0, y, -.05, { s: [w, w * .95, .5 + fat * .06] }); fluff(b, 10, .13 * Math.sqrt(fat), w * .8, y, -.26, .16); add(b, ball(.24, 16), F, 0, y + .1, .36, { s: [.8 + fat * .25, 1.05, .9] });
  for (const x of [-1, 1]) for (const z of [-.3, .26]) { const l = grp(b, x * w * .58, y - w * .45, z), h = y - w * .45; add(l, capsule(.085 + fat * .015, Math.max(.05, h - .2)), F, 0, -h / 2 + .02); add(l, ball(.115, 12), F, 0, -h + .1, .04, { s: [1, .8, 1.25] }); o.legs.push(l) }
  const h = o.head = grp(b, 0, y + .4, .5); add(h, ball(.33, 24), F, 0, 0, 0, { s: [1.02 + (fat - 1) * .15, .96, .95] }); for (const [x, yy, z, r] of [[-.17, -.14, .2, .16], [.17, -.14, .2, .16], [0, -.2, .18, .15], [0, .27, .02, .18], [-.14, .23, .08, .14], [.14, .23, .08, .14]]) add(h, ball(r, 14), F, x, yy, z); add(h, ball(.15, 14), F, 0, -.07, .3, { s: [1.15, .85, .8] });
  add(h, ball(.062, 12), K, 0, 0, .425, { s: [1.2, .9, .8] }); add(h, ball(.055, 10), '#ff8a96', 0, -.165, .385, { s: [1, 1.2, .5] }); o.eyes = [-1, 1].map(s => { const e = grp(h, s * .135, .075, .285); add(e, ball(.056, 12), K, 0, 0, 0, { flat: 1 }); add(e, ball(.02, 8), W, .015, .022, .045, { flat: 1 }); return e });
  o.ears = [-1, 1].map(s => { const e = grp(h, s * .27, .14, -.02); e.s = s; add(e, ball(.15, 14), ear, s * .05, -.16, 0, { s: [.7, 1.45, .95] }); return e });
  o.tail = grp(b, 0, y + w * .5, -.46 - fat * .05); for (const [yy, z, r] of [[.06, -.04, .1], [.2, -.06, .13], [.31, .04, .14]]) add(o.tail, ball(r, 14), F, 0, yy, z);
  add(b, torus(.205, .04), collar, 0, y + .2, .4, { r: [1.05, 0, 0] }); add(b, ball(.05, 10), '#ffc52e', 0, y + .06, .62); add(h, ball(.06, 10), collar, .16, .36, .06); add(h, ball(.06, 10), collar, .27, .3, .06);
  o.free = bake([b, ...o.legs, h, ...o.eyes, ...o.ears, o.tail]);
  o.step = (dt, sp = 0) => { o.happy = Math.max(0, o.happy - dt); o.t += dt * (sp ? 5 + sp * 2.2 : 2); const s = sp ? Math.sin(o.t * 1.7) : 0, j = o.happy ? Math.abs(Math.sin(now * 9)) : 0; o.legs.forEach((l, i) => l.rotation.x = s * .7 * (i === 0 || i === 3 ? 1 : -1)); b.position.y = j * .22 / fat + Math.abs(s) * .04; b.rotation.z = sp ? s * .05 * fat : 0; o.tail.rotation.z = Math.sin(now * (o.happy ? 22 : sp ? 13 : 6)) * (o.happy ? .8 : .45); h.rotation.z = sp ? 0 : Math.sin(o.t * .35) * .16; for (const e of o.ears) e.rotation.z = e.s * (.1 + Math.abs(s) * .25 + j * .4); const bl = o.t % 8 < .25 ? .12 : 1; for (const e of o.eyes) e.scale.y = bl };
  return o;
}
const bark = (p = 1) => { for (const t of [0, .22]) { tone(620 * p, 330 * p, t, .11, 'sawtooth', .07); noise(t, .08, 1300 * p, .1) } };

/* ---------- 누가 어디 사나 ---------- */
// n: 첫 화면에서 고를 수 있는 번호(누가 그 사람으로 놀고 있으면 여기서는 사라진다), look: 얼굴, at: 사는 집(home은 아준이네)
const PEOPLE = [
  { id: 'mom', name: '엄마', n: 3, at: 'home', say: ['사랑해! 재미있게 놀아!', '강아지들이랑 산책하고 있어!'] },
  { id: 'dad', name: '아빠', n: 4, at: 'home', say: ['우와, 정말 씩씩하다!', '아빠는 산책하는 게 제일 좋아!'] },
  { id: 'ajun', name: '아준이', n: 0, at: 'home', say: ['안녕! 나는 아\u2060준이야!', '우리 집 강아지들 봤어? 정말 귀여워!'] },
  { id: 'aunt', name: '이모', n: 5, at: 'aunt', say: ['이모 집에 놀러 와!', '오늘도 정말 멋지다!'] },
  { id: 'uncle', name: '이모부', look: 7, at: 'aunt', hair: 'black', wear: [['#4f9fd0', '#ffffff', 'check'], '#e8dcc0', '#8a5230'], say: ['안녕! 이모부야! 반가워!', '이모부랑 하이파이브! 짝!'] },
  { id: 'mimi', name: '미미', n: 6, at: 'mimi', say: ['미미 집에 놀러 와! 맛있는 거 줄게!', '아이고, 예쁘다!'] },
  { id: 'grandpa', name: '할부지', look: 8, at: 'mimi', hair: 'gray', acc: 'glasses', bald: 1, slow: 1, wear: [['#8a6a4f', '#f3e3bd', 'button'], '#6b6f86', '#3b3a4a'], say: ['어서 와! 할부지야!', '할부지랑 천천히 걸을까?'] },
  { id: 'jmom', name: '주우 엄마', look: 9, at: 'juwoo', hair: 'brown', wear: [['#5ccf76', '#e9ffe9', 'line'], '#eef1ff', '#ff9a3d'], say: ['안녕! 주우 엄마야!', '주우랑 사이좋게 놀아 줘서 고마워!'] },
  { id: 'jdad', name: '주우 아빠', look: 10, at: 'juwoo', hair: 'brown', wear: [['#ff9a3d', '#fff3dd', 'button'], '#3c5a9e', '#3b3a4a'], say: ['안녕! 주우 아빠야!', '차 조심하고 재미있게 놀아!'] },
  { id: 'hmom', name: '해찬이 엄마', look: 11, at: 'haechan', hair: 'black', wear: [['#ff86b5', '#ffffff', 'button'], '#5a6bd8', '#f4f6ff'], say: ['안녕! 해찬이 엄마야!', '해찬이랑 사이좋게 놀아 줘서 고마워!'] },
  { id: 'hdad', name: '해찬이 아빠', look: 12, at: 'haechan', hair: 'black', wear: [['#e8482c', '#ffd9d2', 'check'], '#3b3a4a', '#f4f6ff'], say: ['안녕! 해찬이 아빠야!', '심심하면 언제든지 놀러 와!'] }
];
const DOGS = [
  { id: 'pu', name: '푸', fat: 1.75, ear: '#fff3df', collar: '#3f9df5', v: 2.6, pitch: .75, say: ['푸야, 안녕!', '통통한 푸가 꼬리를 살랑살랑 흔들어!'] },
  { id: 'cheese', name: '치즈', fat: 1.25, ear: '#ffe2ae', collar: '#ffb01f', v: 3.4, pitch: 1, say: ['치즈야, 안녕!', '치즈가 꼬리를 살랑살랑 흔들어!'] },
  { id: 'cream', name: '크림', fat: .72, tall: 1.12, ear: '#fffaf0', collar: '#ff86b5', v: 4.4, pitch: 1.3, say: ['크림아, 안녕!', '날씬한 크림이가 꼬리를 살랑살랑 흔들어!'] }
];

/* ---------- 걷는 길: 점과 점을 잇는 산책길. 찻길은 횡단보도로만 건넌다 ---------- */
const WALK = {
  ps: [0, 11.2], pw: [-7, 2.5], pn: [0, -5], pe: [7.2, 0], a1: [-12, -9.5], a2: [12, -9.5], b1: [-12, -19.2], b2: [12, -19.2], c1: [-12, 13], c2: [12, 13], d1: [-12, 25.5], d2: [12, 26.2], m0: [0, 26.3], m1: [20, 26.3], s0: [0, 38.8], s1: [20, 38.8], s2: [11, 38.8], s3: [-11, 38.8], s4: [36, 38.8],
  e1: [14, 44], e2: [14, 53], e3: [-8.6, 55], e4: [-8.6, 44], w1: [-24, 24.2], w2: [-34.5, 22.5], w3: [-34.5, 15], w4: [-36.2, 6], n1: [-7, -20], n2: [7, -20], n3: [-7, -33.8], n4: [7, -33.8], n5: [-15.5, -35.5], n6: [15.5, -35.5],
  n7: [7, -46], n8: [7, -59], r1: [7, -70], r2: [7, -82], t0: [7, -91], t1: [7, -99], t2: [-3, -98.6], t3: [16, -101.4], t4: [7, -112], field: [15.6, -96], pond: [-4, -92], bread: [26, -100.8], school: [7, -121], kg: [26, 52], kg2: [30.4, 52.4], yard: [-8.4, .6], yard2: [-13, 12],
  home: [-14, -19.4], aunt: [-7, -35.2], mimi: [-12, -98.4], haechan: [29, 37.4], juwoo: [43, 37.4], s5: [29, 38.8], s6: [43, 38.8]
};
const WALKTO = {}, CROSS = new Set(['a1b1', 'b1a1', 'a2b2', 'b2a2', 'c1d1', 'd1c1', 'c2d2', 'd2c2']);
for (const e of 'ps-pw pw-pn pn-pe pe-ps ps-c1 ps-c2 pn-a1 pn-a2 a1-b1 a2-b2 c1-d1 c2-d2 d1-m0 m0-d2 d2-m1 m0-s0 m1-s1 s0-s3 s0-s2 s2-s1 s1-s5 s5-s4 s4-s6 s2-e1 e1-e2 e2-e3 e3-e4 e4-s0 d1-w1 w1-w2 w2-w3 w3-w4 b1-home b1-n1 b2-n2 n1-n3 n2-n4 n3-n4 n3-n5 n4-n6 n3-aunt n4-n7 n7-n8 n8-r1 r1-r2 r2-t0 t0-t1 t1-t2 t1-t3 t1-t4 t0-field t3-field t0-pond t2-pond t3-bread t4-school e2-kg kg-kg2 pw-yard yard2-c1 t2-mimi s5-haechan s6-juwoo'.split(' ')) { const [a, b] = e.split('-');(WALKTO[a] ??= []).push(b);(WALKTO[b] ??= []).push(a) }
function route(from, to) { const prev = { [from]: from }, q = [from]; while (q.length) { const a = q.shift(); if (a === to) break; for (const b of WALKTO[a]) if (!prev[b]) { prev[b] = a; q.push(b) } } const l = []; for (let a = to; a !== from; a = prev[a]) l.unshift(a); return l }
const strolls = Object.keys(WALK).filter(k => !['home', 'aunt', 'mimi', 'haechan', 'juwoo'].includes(k)), nearNode = (x, z) => Object.keys(WALK).reduce((a, b) => Math.hypot(WALK[a][0] - x, WALK[a][1] - z) <= Math.hypot(WALK[b][0] - x, WALK[b][1] - z) ? a : b);

/* ---------- 만들기 ---------- */
const nameTag = t => { const w = 70 + t.length * 54, s = new T.Sprite(new T.SpriteMaterial({ depthTest: false, map: canvasTex(w, 96, (c, W0, h) => { c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, W0 - 8, h - 8, 44) : c.rect(4, 4, W0 - 8, h - 8); c.fill(); c.fillStyle = '#5b3524'; c.font = '56px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W0 / 2, h / 2 + 4) }) })); s.scale.set(w / 96 * .52, .52, 1); s.renderOrder = 8; s.visible = false; return s };
function bodyOf(f) {
  if (f.k) return; let k;
  if (f.dog) k = makeDog(f); else {
    k = makeKid(f.n != null ? { ...NWEAR[f.n], ...load(f.n ? 'wear' + f.n : 'wear', {}) } : { ...WEAR0, hair: f.hair, acc: f.acc || 'none', pants: 'jean' }, f.n ?? f.look);
    if (f.wear) dressUp(k, ...f.wear); if (f.bald) for (const h of k.hair) h.visible = false; k.t = rnd(0, 9); k.free = bake([k.b, k.head, ...k.legs, ...k.arms, ...k.eyes]);
  }
  f.k = k; k.g.userData.folk = f; f.tag = nameTag(f.name); f.tag.position.y = f.dog ? 1.75 : 3.1; k.g.add(f.tag);
  const hit = add(k.g, ball(f.dog ? .95 : 1.15, 8), W, 0, f.dog ? .6 : 1.3, 0); hit.visible = false; if (!f.dog) hit.scale.y = 1.25; // 작은 손가락으로도 잘 눌리게
}
function dropBody(f) { if (!f.k) return; f.k.g.parent?.remove(f.k.g); f.k.free(); f.tag.material.map.dispose(); f.tag.material.dispose(); f.k = null }
function familyInit() {
  PEOPLE.forEach((f, i) => { const same = PEOPLE.filter(q => q.at === f.at); f.out = same.indexOf(f) !== 1; f.v = f.slow ? 1.5 : 2.2; f.h = 0; f.off = [rnd(-.6, .6), rnd(-.5, .5)]; f.till = rnd(50, 120); f.way = []; f.rest = rnd(0, 3); f.node = f.out ? pick(['ps', 'pw', 'pe', 'pn', ...route(f.at, 'ps').slice(0, 5)]) : f.at; [f.x, f.z] = WALK[f.node]; f.x += f.off[0]; f.z += f.off[1]; f.s = 1 });
  DOGS.forEach((f, i) => { f.dog = 1; f.at = 'home'; f.x = -14 + i * 1.6 - 1.6; f.z = -19; f.h = 0; f.i = i; f.rest = 0; f.fan = 0; f.s = 1 });
}
const FOLK = [...PEOPLE, ...DOGS], played = n => n != null && ((N.me ?? 0) === n || Object.values(N.R).some(r => r.d.n === n)), homeNow = () => mode === 'home' ? H.who || 'home' : null;

/* ---------- 움직이기 ---------- */
const stepTo = (f, x, z, v, dt) => { const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d < .12) return 0; const s = Math.min(v, d * 5); f.h += angle(Math.atan2(dx, dz) - f.h) * Math.min(1, dt * 8); f.x += dx / d * Math.min(d, s * dt); f.z += dz / d * Math.min(d, s * dt); return s };
const faceMe = (f, dt) => f.h += angle(Math.atan2(P.x - f.x, P.z - f.z) - f.h) * Math.min(1, dt * 7);
function outOf(f, r) { for (const o of V.obs) { const dx = f.x - o.x, dz = f.z - o.z; if (o.r) { const e = Math.hypot(dx, dz) || .01, q = o.r + r; if (e < q) { f.x = o.x + dx / e * q; f.z = o.z + dz / e * q } } else { const a = o.w + r - Math.abs(dx), b = o.d + r - Math.abs(dz); if (a > 0 && b > 0) a < b ? f.x += Math.sign(dx || 1) * a : f.z += Math.sign(dz || 1) * b } } }
const busy2 = n => { const q = V.bus.position, w = WALK[n]; return !!RC || (V.bus.visible && Math.hypot(q.x - w[0], q.z - w[1]) < 11) || (P.ride && P.y < 2 && Math.hypot(P.x - w[0], P.z - w[1]) < 10) }; // 차가 오면 건너지 않고 기다린다
function strollTown(f, dt) {
  f.till -= dt; if (f.s < 1) f.s = Math.min(1, f.s + dt * 2);
  if (!f.way.length) {
    if (f.goHome && f.node === f.at) { f.out = false; f.goHome = 0; f.till = f.at === 'home' ? rnd(40, 90) : rnd(80, 160); return 0 }
    if ((f.rest -= dt) > 0) return 0; const l = f.till < 0 && !f.stayOut ? [f.at] : f.id === 'ajun' ? [kidPick(f)] : strolls.filter(k => k !== f.node && Math.hypot(WALK[k][0] - f.x, WALK[k][1] - f.z) < 34); f.goHome = l[0] === f.at; f.way = route(f.node, pick(l)); f.rest = rnd(2, 6); if (!f.way.length) return 0;
  }
  const n = f.way[0]; if (f.leg !== n) { if (CROSS.has(f.node + n) && busy2(n)) return 0; f.leg = n } const [x, z] = WALK[n], sp = stepTo(f, x + f.off[0], z + f.off[1], f.v, dt); if (Math.hypot(x + f.off[0] - f.x, z + f.off[1] - f.z) < .5) { f.node = n; f.way.shift(); f.leg = null } return sp;
}
function strollHome(f, dt) { // 집 안에서는 방 사이를 왔다 갔다
  if ((f.rest -= dt) > 0) return 0; if (f.hx == null) { f.hx = clamp(f.x + rnd(-7, 7), -16, 16); f.hz = rnd(.2, 3.1); f.ht = 0 } const sp = stepTo(f, f.hx, f.hz, f.v, dt); f.ht += dt; if (sp < .6 || f.ht > 6) { f.hx = null; f.rest = rnd(2, 6) } return sp;
}
function inRoom(f, r) { for (const o of H.items) { const q = o.rad * .72; if (!q || o.t === 'rug') continue; const dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz) || .01; if (d < q + r) { f.x = o.x + dx / d * (q + r); f.z = o.z + dz / d * (q + r) } } f.x = clamp(f.x, -17, 17); f.z = clamp(f.z, -1.6, 3.4) }
const kinOf = at => PEOPLE.filter(f => f.at === at && !f.away), seat0 = (f, i) => { f.x = [6.6, 2.4, 8, 1, 7.4, 3.2][i % 6]; f.z = [1.4, 2.4, 2.8, .8, .4, 3.2][i % 6]; f.h = 0; f.hx = null; f.rest = rnd(1, 4) };
// 집에 놀러 가면 식구들이 집에 있다. 방금 문 앞에서 본 사람만 밖에 남는다
let inside = null, leadN = null;
function comeHome(at) { const l = kinOf(at); let i = FR[at] ? 1 : 0; for (const f of l) if (Math.hypot(f.x - lastTown[0], f.z - lastTown[1]) > 11) f.out = false; if (l.length && !l.some(f => !f.out)) l[0].out = false; for (const f of l) if (!f.out) { f.goHome = 0; f.way = []; f.node = at; f.s = 1; seat0(f, i++) } if (at === 'home') DOGS.forEach(f => { seat0(f, i++); f.s = 1 }) }
function leaveHome(at) { for (const f of kinOf(at)) if (!f.out) { [f.x, f.z] = WALK[at]; f.node = at; f.till = Math.min(f.till, rnd(5, 40)) } if (at === 'home') DOGS.forEach((f, i) => { f.x = -16 + i * 2; f.z = -19.2; f.fan = Math.max(f.fan, 6) }) }
// 강아지가 따라갈 사람: 산책 나온 식구, 없으면 아준이네 식구로 놀고 있는 나나 친구
function leader() { const l = kinOf('home').filter(f => f.out && f.k); if (leadN && l.includes(leadN)) return leadN; leadN = l[0] || null; if (leadN) return leadN; if ([0, 3, 4].includes(N.me ?? 0)) return P; const r = Object.values(N.R).find(q => [0, 3, 4].includes(q.d.n) && q.d.m === 0); return r ? { x: r.px, z: r.pz } : null }
function dogTown(f, dt) {
  f.fan = Math.max(0, f.fan - dt); let L = f.fan && !atSea() && P.y < 2 ? P : leader(); if (L === P && (atSea() || P.y > 2)) L = null; if ((f.rest -= dt) < 0) { f.rest = rnd(1.5, 4.5); const a = rnd(0, 6.283), r = rnd(1.3, 2.6) + f.i * .3; f.ox = Math.sin(a) * r; f.oz = Math.cos(a) * r }
  const x = (L ? L.x : -14) + (f.ox || 0) * (L ? 1 : 1.6), z = L ? L.z + (f.oz || 0) : -19.2 + (f.oz || 0) * .3, d = Math.hypot(x - f.x, z - f.z); if (d > 24 && Math.hypot(P.x - f.x, P.z - f.z) > 26 && Math.hypot(P.x - x, P.z - z) > 26) { f.x = x; f.z = z } if (d < .7) return 0; return stepTo(f, x, z, d > 5 ? f.v * 1.9 : f.v * clamp(d / 2.5, .45, 1), dt);
}
function dodge(f, dt) { if (!P.ride || P.y > 2 || boatRide()) return; const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz) || .01; if (d < 3.6) { f.x += dx / d * dt * 11; f.z += dz / d * dt * 11 } }
function familyStep(dt) {
  if (mode !== 'town' && mode !== 'home') return; const at = homeNow(); if (at !== inside) { if (inside) leaveHome(inside); inside = at; for (const f of PEOPLE) f.away = played(f.n); if (at) comeHome(at) }
  const town = mode === 'town', out = {};
  for (const f of PEOPLE) { const a = played(f.n); if (a) { if (!f.away || f.k) dropBody(f); f.away = 1; continue } if (f.away) { f.away = 0; f.out = !at || at !== f.at; f.node = f.at; [f.x, f.z] = WALK[f.at]; f.way = []; f.leg = null; f.s = .1; if (!f.out) seat0(f, 1) } if (f.out) out[f.at] = (out[f.at] || 0) + 1 }
  for (const f of FOLK) {
    if (f.away) continue; bodyOf(f); const g = f.k.g, show = town ? f.dog || f.out : at === f.at && (f.dog || !f.out); g.visible = show;
    if (!f.dog && !f.out && at !== f.at) { f.till -= dt; if (f.till < 0 || (f.at === 'home' && !out.home && f.till < 60)) { f.out = true; out[f.at] = 1; [f.x, f.z] = WALK[f.at]; f.node = f.at; f.way = []; f.leg = null; f.s = .1; f.till = f.at === 'home' ? rnd(70, 150) : rnd(45, 100); f.rest = .5 } }
    f.stayOut = f.at === 'home' && !f.dog && town && out.home < 2 && kinOf(f.at).length > 1 && !kinOf(f.at).some(q => q !== f && !q.out && q.till < 8);
    if (!show) { if (at && !f.dog && f.out) strollTown(f, dt); continue } if (g.parent !== scene()) scene().add(g);
    const d = Math.hypot(P.x - f.x, P.z - f.z); f.hold = Math.max(0, (f.hold || 0) - dt); f.quiet = Math.max(0, (f.quiet || 0) - dt); let sp = 0;
    if (f.hold) faceMe(f, dt); else if (town) sp = f.dog ? dogTown(f, dt) : strollTown(f, dt); else sp = strollHome(f, dt);
    if (started && !f.dog && !f.quiet && !f.hold && d < 3 && !P.ride && !busy && !CROSS.has(f.node + f.leg)) { f.hold = 2.2; f.quiet = 25; f.k.pose = 'wave' } // 가까이 가면 손을 흔든다
    if (town) { dodge(f, dt); if (f.dog || !f.way.length) outOf(f, f.dog ? .4 : .45) } else inRoom(f, .4); if (!f.dog && !f.hold && f.k.pose !== 'stand') f.k.pose = 'stand';
    if (!f.dog && !f.out && town) { g.visible = false; continue } g.position.set(f.x, 0, f.z); g.rotation.y = f.h; g.scale.setScalar(f.s); f.k.step(dt, sp > .35 ? sp : 0); f.tag.visible = started && !selfie && !edit && d < 8 && !P.ride;
  }
}
const folkOnRoad = (x, z) => PEOPLE.some(f => f.out && !f.away && f.leg && CROSS.has(f.node + f.leg) && Math.hypot(f.x - x, f.z - z) < 6.5) || Object.values(FR).some(f => !f.away && f.leg && now - f.pw < .5 && CROSS.has(f.node + f.leg) && Math.hypot(f.px - x, f.pz - z) < 6.5); // 버스가 멈출 때 쓴다

/* ---------- 누르면 인사 ---------- */
function greet(f) {
  if (!f.k || busy) return; P.h = Math.atan2(f.x - P.x, f.z - P.z); f.hold = 3; f.quiet = 25; f.hi = ((f.hi ?? -1) + 1) % f.say.length; kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 1800);
  if (f.dog) { f.k.happy = 3; f.fan = 25; bark(f.pitch); burst(scene(), f.x, 1.5, f.z, ['#ff5a80', '#ff9cc6'], 14, 4, 3); setTimeout(() => talk(f.say[f.hi]), 380) } else { f.k.pose = f.hi ? 'cheer' : 'wave'; snd.star(); burst(scene(), f.x, 3, f.z, ['#ff5a80', '#ffd93b'], 12, 4, 3); talk(f.say[f.hi]) }
}
function tapFolk() {
  const l = FOLK.filter(f => f.k && !f.away && f.k.g.visible && f.k.g.parent === scene()); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(l.map(f => f.k.g), true).filter(q => !q.object.isSprite)[0]; if (!h) return false; if (mode === 'town') { const b = ray.intersectObjects(V.picks, true)[0]; if (b && b.distance < h.distance) return false }
  let o = h.object; while (!o.userData.folk) o = o.parent; const f = o.userData.folk; snd.tap(); if (Math.hypot(P.x - f.x, P.z - f.z) < 3.6) greet(f); else { f.hold = 6; const a = Math.atan2(P.x - f.x, P.z - f.z); go(f.x + Math.sin(a) * 1.9, f.z + Math.cos(a) * 1.9, { r: 1, run: () => greet(f) }) } return true;
}
