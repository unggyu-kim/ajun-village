// 아준이네 말티즈 푸, 치즈, 크림, 유나네 하얀 시골 강아지 종석이와 사람들이 다니는 산책길, 어른 머리 모양과 옷
/* ---------- 새 얼굴 ---------- */
(() => {
share({ dressUp, bake, makeDog, route, familyInit, outOf, strollHome, inRoom, familyStep, tapFolk });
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
function bake(joints, to = bakeMat) { // to: 움직이지 않는 것은 stillMat(눈이 쌓인다), 잎은 leafMat
  const keep = new Set(joints), made = [];
  for (const j of joints) {
    const kinds = new Map(), stay = [], walk = (o, m) => { for (const c of o.children) { if (keep.has(c)) { if (o === j) stay.push(c); continue } if (!c.visible) continue; c.updateMatrix(); const q = m.clone().multiply(c.matrix); if (c.isMesh) { const t = c.material, own = t !== leafMat && t !== stillMat && (t.map || t.transparent || t.side === 2 || t.emissive.getHex() || t.roughness !== .72), key = own ? t.uuid : 'all'; if (!kinds.has(key)) kinds.set(key, { mat: own ? t : to, cast: false, l: [] }); const n = kinds.get(key); n.cast ||= c.castShadow; n.l.push([c.geometry, q, t.color]) } walk(c, q) } };
    walk(j, new T.Matrix4()); j.clear(); for (const s of stay) j.add(s);
    for (const { mat: t, cast, l } of kinds.values()) {
      const pos = [], nor = [], uv = [], col = [], idx = [], v = new T.Vector3(), nm = new T.Matrix3();
      for (const [g, m, c] of l) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, k = g.attributes.color, at = pos.length / 3; nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); u ? uv.push(u.getX(i), u.getY(i)) : uv.push(0, 0); k ? col.push(c.r * k.getX(i), c.g * k.getY(i), c.b * k.getZ(i)) : col.push(c.r, c.g, c.b) } if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(at + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(at + i) }
      const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', pos, 3); f('normal', nor, 3); f('uv', uv, 2); if (t === to) f('color', col, 3); g.setIndex(idx); const m = new T.Mesh(g, t); m.castShadow = cast; m.receiveShadow = true; j.add(m); made.push(g);
    }
  }
  return () => made.forEach(g => g.dispose());
}

/* ---------- 말티즈 ---------- */
function makeDog(d) { // fat: 1이 보통, 클수록 통통하다
  if (d.mutt) return makeMutt(d); const { fat, tall = 1, ear = '#fff6e8', collar } = d;
  const g = grp(), b = grp(g), F = '#fffdf8', o = { g, b, legs: [], t: rnd(0, 9), happy: 0 }, y = .52 * tall, w = .3 * fat, fluff = (p, n, r, R, h, z0, z1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, z = i % 2 ? z0 : z1; add(p, ball(r, 12), F, Math.sin(a) * R, h + Math.cos(a) * R * .85, z) } };
  add(b, ball(1, 26), F, 0, y, -.05, { s: [w, w * .95, .5 + fat * .06] }); fluff(b, 10, .13 * Math.sqrt(fat), w * .8, y, -.26, .16); add(b, ball(.24, 16), F, 0, y + .1, .36, { s: [.8 + fat * .25, 1.05, .9] });
  for (const x of [-1, 1]) for (const z of [-.3, .26]) { const l = grp(b, x * w * .58, y - w * .45, z), h = y - w * .45; add(l, capsule(.085 + fat * .015, Math.max(.05, h - .2)), F, 0, -h / 2 + .02); add(l, ball(.115, 12), F, 0, -h + .1, .04, { s: [1, .8, 1.25] }); o.legs.push(l) }
  const h = o.head = grp(b, 0, y + .4, .5); add(h, ball(.33, 24), F, 0, 0, 0, { s: [1.02 + (fat - 1) * .15, .96, .95] }); for (const [x, yy, z, r] of [[-.17, -.14, .2, .16], [.17, -.14, .2, .16], [0, -.2, .18, .15], [0, .27, .02, .18], [-.14, .23, .08, .14], [.14, .23, .08, .14]]) add(h, ball(r, 14), F, x, yy, z); add(h, ball(.15, 14), F, 0, -.07, .3, { s: [1.15, .85, .8] });
  add(h, ball(.062, 12), K, 0, 0, .425, { s: [1.2, .9, .8] }); o.mouth = grp(h, 0, -.135, .385); add(o.mouth, ball(.055, 10), '#ff8a96', 0, -.03, 0, { s: [1, 1.2, .5] }); o.eyes = [-1, 1].map(s => { const e = grp(h, s * .135, .075, .285); add(e, ball(.056, 12), K, 0, 0, 0, { flat: 1 }); add(e, ball(.02, 8), W, .015, .022, .045, { flat: 1 }); return e });
  o.ears = [-1, 1].map(s => { const e = grp(h, s * .27, .14, -.02); e.s = s; add(e, ball(.15, 14), ear, s * .05, -.16, 0, { s: [.7, 1.45, .95] }); return e });
  o.tail = grp(b, 0, y + w * .5, -.46 - fat * .05); for (const [yy, z, r] of [[.06, -.04, .1], [.2, -.06, .13], [.31, .04, .14]]) add(o.tail, ball(r, 14), F, 0, yy, z);
  add(b, torus(.205, .04), collar, 0, y + .2, .4, { r: [1.05, 0, 0] }); add(b, ball(.05, 10), '#ffc52e', 0, y + .06, .62); add(h, ball(.06, 10), collar, .16, .36, .06); add(h, ball(.06, 10), collar, .27, .3, .06);
  o.free = bake([b, ...o.legs, h, ...o.eyes, ...o.ears, o.tail, o.mouth]);
  return dogStep(o, fat);
}
function dogStep(o, fat) { // 걷기, 꼬리 흔들기, 눈 깜박이기: 모든 강아지가 같이 쓴다
  const { b } = o;
  let tk = 0; o.lip = v => { tk = Math.max(tk, v) }; const h = o.head; o.step = (dt, sp = 0) => { tk = Math.max(0, tk - dt * 6); o.mouth.scale.y = 1 + tk * 1.6; h.rotation.x = -tk * .3; o.happy = Math.max(0, o.happy - dt); o.t += dt * (sp ? 5 + sp * 2.2 : 2); const s = sp ? Math.sin(o.t * 1.7) : 0, j = o.happy ? Math.abs(Math.sin(now * 9)) : 0; o.legs.forEach((l, i) => l.rotation.x = s * .7 * (i === 0 || i === 3 ? 1 : -1)); b.position.y = j * .22 / fat + Math.abs(s) * .04; b.rotation.z = sp ? s * .05 * fat : 0; o.tail.rotation.z = Math.sin(now * (o.happy ? 22 : sp ? 13 : 6)) * (o.happy ? .8 : .45); h.rotation.z = sp ? 0 : Math.sin(o.t * .35) * .16; for (const e of o.ears) e.rotation.z = e.s * (.1 + Math.abs(s) * .25 + j * .4); const bl = o.t % 8 < .25 ? .12 : 1; for (const e of o.eyes) e.scale.y = bl }; return o;
}
/* ---------- 하얀 시골 강아지: 털이 짧고 다리와 주둥이가 길다. 귀 끝은 접히고 꼬리는 등 위로 말린다 ---------- */
function makeMutt({ fat = 1, collar }) {
  const g = grp(), b = grp(g), F = '#fffefa', C = '#f6e6cf', PK = '#f7c3bd', o = { g, b, legs: [], t: rnd(0, 9), happy: 0 }, y = .66;
  add(b, ball(1, 26), F, 0, y, -.08, { s: [.25 * fat, .25 * fat, .5] }); add(b, ball(.27 * fat, 20), F, 0, y + .03, .24, { s: [.95, 1.08, 1] }); add(b, ball(.25 * fat, 18), F, 0, y + .01, -.36); add(b, capsule(.15, .2), F, 0, y + .22, .38, { r: [.55, 0, 0] });
  for (const x of [-1, 1]) for (const z of [-.36, .27]) { const l = grp(b, x * .15, y - .08, z), h = y - .08; if (z < 0) add(l, ball(.14, 14), F, 0, -.05, 0, { s: [.8, 1.25, 1.1] }); add(l, capsule(.07, h - .2), F, 0, -h / 2 + .02); add(l, ball(.095, 12), F, 0, -h + .085, .045, { s: [1, .8, 1.35] }); o.legs.push(l) }
  const h = o.head = grp(b, 0, y + .5, .5); add(h, ball(.3, 24), F, 0, 0, 0, { s: [1.04, .95, .95] }); for (const s of [-1, 1]) add(h, ball(.13, 14), F, s * .15, -.1, .14);
  add(h, capsule(.115, .13), F, 0, -.085, .32, { r: [1.57, 0, 0], s: [1.12, 1, .9] }); add(h, ball(.066, 12), K, 0, -.035, .5, { s: [1.2, .85, .8] }); o.mouth = grp(h, 0, -.17, .4); add(o.mouth, ball(.05, 10), '#ff8a96', 0, -.02, 0, { s: [1, .5, 1.3] });
  o.eyes = [-1, 1].map(s => { const e = grp(h, s * .125, .06, .252); add(e, ball(.05, 12), K, 0, 0, 0, { flat: 1 }); add(e, ball(.018, 8), W, .014, .02, .04, { flat: 1 }); return e });
  o.ears = [-1, 1].map(s => { const e = grp(h, s * .19, .2, -.02); e.s = s; add(e, cyl(.062, .115, .2, 12), C, s * .02, .08, 0, { s: [1, 1, .55], r: [0, 0, -s * .2] }); add(e, cyl(.02, .07, .17, 12), C, s * .05, .125, .075, { s: [1, 1, .45], r: [2.75, 0, s * .12] }); add(e, ball(.066, 12), C, s * .042, .185, .025, { s: [1, .6, .75] }); add(e, ball(.06, 10), PK, s * .01, .07, .055, { s: [.8, 1.2, .35] }); return e });
  o.tail = grp(b, 0, y + .14, -.52); for (let i = 0; i < 9; i++) { const a = i / 8 * 4.3; add(o.tail, ball(.085 - i * .003, 12), F, 0, .17 - Math.cos(a) * .17, -Math.sin(a) * .17) }
  add(b, torus(.165, .035), collar, 0, y + .26, .41, { r: [1.05, 0, 0] }); add(b, ball(.045, 10), '#ffc52e', 0, y + .13, .575);
  o.free = bake([b, ...o.legs, h, ...o.eyes, ...o.ears, o.tail, o.mouth]); return dogStep(o, fat);
}
const bark = (p = 1) => { for (const t of [0, .22]) { tone(620 * p, 330 * p, t, .11, 'sawtooth', .07); noise(t, .08, 1300 * p, .1) } };

/* ---------- 아준이네 강아지들 ---------- */
const DOGS = [
  { id: 'pu', name: '푸', fat: 1.75, ear: '#fff3df', collar: '#3f9df5', v: 2.6, pitch: .75, say: ['푸야, 안녕!', '통통한 푸가 꼬리를 살랑살랑 흔들어!'] },
  { id: 'cheese', name: '치즈', fat: 1.25, ear: '#ffe2ae', collar: '#ffb01f', v: 3.4, pitch: 1, say: ['치즈야, 안녕!', '치즈가 꼬리를 살랑살랑 흔들어!'] },
  { id: 'cream', name: '크림', fat: .72, tall: 1.12, ear: '#fffaf0', collar: '#ff86b5', v: 4.4, pitch: 1.3, say: ['크림아, 안녕!', '날씬한 크림이가 꼬리를 살랑살랑 흔들어!'] }
];

// 유나네 강아지. 케이크 손님이나 강아지 목욕처럼 DOGS를 차례로 쓰는 곳이 있어서 따로 둔다
const JONG = { id: 'jong', name: '종석', mutt: 1, fat: 1, collar: '#ff5a48', v: 3.8, pitch: 1.1, owner: '유나', say: ['종석아, 안녕!', '하얀 종석이가 꼬리를 살랑살랑 흔들어!'] }, PUPS = [...DOGS, JONG];
// 주인은 이름으로 찾는다(직접 만든 캐릭터라 번호를 미리 알 수 없다). "유나"가 먼저고, 없으면 "하유나", "유나야"처럼 적은 이름도 본다. 같은 이름이 여럿이면 지금 노는 캐릭터, 집이 있는 캐릭터 순서다
function ownersOf(f) { const nm = k => TOWN[k].nm.replace(/ /g, ''), all = Object.keys(TOWN), same = all.filter(k => nm(k) === f.owner), l = same.length ? same : all.filter(k => nm(k).endsWith(f.owner) || [f.owner + '이', f.owner + '야'].includes(nm(k))); return l.sort((a, b) => played(b) - played(a) || !!TOWN[b].h - !!TOWN[a].h || (a < b ? -1 : 1)) }
// 주인이 사는 집. 주인을 못 찾거나 주인이 집을 아직 안 골랐으면 빈 글자다(아준이네 집으로 가지 않는다)
const dogHouse = f => { if (!f.owner) return 'home'; const k = ownersOf(f)[0]; return k ? TOWN[k].h : '' };
// 주인이 곁에 없을 때 지내는 자리: 주인집 문 앞, 집이 없으면 주인을 마지막으로 본 자리, 그것도 없으면 공원
const dogDoor = f => { const k = dogHouse(f), h = HOUSES[k]; return h ? [h.x, h.z + 6.2] : k ? [-14, -19.2] : f.at || [4.5, 13] };
const onLand = (x, z) => onIsle(LAND.main, x, z, 3) || z < -50 || onSun(x, z) || !!brOn(x, z);
function ownerAt(f) {
  const l = ownersOf(f); let o = null; if (l.includes(N.me)) o = P; else for (const k of l) { const r = Object.values(N.R).find(q => q.d.n === k), q = FR[k]; if (r) { if (r.d.m === 0 && r.py < 1) o = { x: r.px, z: r.pz } } else if (q && !q.away && !q.on && q.k.g.parent === V.sc) o = { x: q.px, z: q.pz }; if (o) break }
  if (o && !onLand(o.x, o.z)) return o === P ? P : null; if (o && !(o === P && P.y > 2)) f.at = [o.x, o.z]; return o;
}

/* ---------- 걷는 길: 점과 점을 잇는 산책길. 찻길은 횡단보도로만 건넌다 ---------- */
const WALK = {
  ps: [0, 11.2], pw: [-7, 2.5], pn: [0, -5], pe: [7.2, 0], a1: [-12, -9.5], a2: [12, -9.5], b1: [-12, -19.2], b2: [12, -19.2], c1: [-12, 13], c2: [12, 13], d1: [-12, 25.5], d2: [12, 26.2], m0: [0, 26.3], m1: [20, 26.3], s0: [0, 38.8], s1: [20, 38.8], s2: [11, 38.8], s3: [9, -19.4], s4: [36, 38.8],
  e1: [14, 44], e2: [14, 53], e3: [-8.6, 55], e4: [-8.6, 44], w1: [-24, 24.2], w2: [-34.5, 22.5], w3: [-34.5, 15], w4: [-36.2, 6], n1: [-7, -20], n2: [17.5, -20], n3: [-7, -33.8], n4: [17.5, -33.8], n5: [-22, -34], n6: [7, -33.8],
  n7: [7, -46], n8: [7, -59], r1: [7, -70], r2: [7, -82], t0: [7, -90], t1: [7, -101.5], t4: [7, -114.5], t5: [2, -121], t6: [12, -121], t7: [7, -128.6], t8: [16, -117.4], bread: [-9, -115.8], flower: [23, -115.8], t2: [-2.8, -129.6], garden: [-9.4, -135], t3: [18, -132.6], field: [20, -135], pond: [-5.8, -92.4], n0: [-3, -149.6], n9: [-3, -162], jet: [20.6, -163.4], cafe: [8.5, -163.4], school: [7, -132.8], kg: [33, 38.4], kg2: [36.4, 39.6], yard: [-4, 31], yard2: [-10, 37.6],
  v1: [-20, -163.4], v8: [-20, -172.4], art: [-33, -172.2], v2: [-20, -187.6], v3: [-5, -187.6], v4: [10, -187.6], v5: [25, -187.6], v6: [37, -187.6], v7: [37, -163.4], aunt2: [-20, -190.8], rain1: [-5, -190.8], rain2: [10, -190.8], rain3: [25, -190.8],
  home: [-14, -19.4], mimi: [-10, -161.6], s5: [29, 38.8],
  aunt: [128, -17.8], north1: [143, -17.8], north2: [158, -17.8], haechan: [134, 11.4], juwoo: [174, 11.4], h1: [128, -15.8], h2: [143, -15.8], h3: [158, -15.8], hp: [171, -16.4], x0: [151, -15.8], x1: [151, -6], h4: [154, 5.6], sun: [149.4, 13.5], sun2: [158.6, 13.5], h5: [140.6, 13.5], h6: [167.4, 13.5], h7: [181, 14.5], sq: [154, 17.6], h8: [154, 25.8], h9: [154, 38.2],
  y1: [148.5, 42], y2: [148.5, 58.5], hide: [142, 60.4], y3: [169, 39.2], y4: [182.6, 38.6], y5: [182.6, 48.5], cloth: [191, 48.6], mill: [173, 55.4], office: [23, -86.8], tv1: [-10, -96], tv2: [-17.2, -94.4], tv: [-24, -91.8], vet: [189, -17.8], post1: [131.6, 41], post2: [131.6, 52], post: [124, 52.4], hosp1: [35, -19.2], hosp: [42, -24.6], pizza: [174, -18.6], sea0: [199, 15], sea1: [204, 18.4]
};
const WALKTO = {}, CROSS = new Set('a1 b1 a2 b2 c1 d1 c2 d2 t1 t4 n0 n9 x0 x1 h8 h9 h7 sea0'.split(' ').flatMap((a, i, l) => i % 2 ? [] : [a + l[i + 1], l[i + 1] + a]));
for (const e of 'ps-pw pw-pn pn-pe pe-ps ps-c1 ps-c2 pn-a1 pn-a2 a1-b1 a2-b2 c1-d1 c2-d2 d1-m0 m0-d2 d2-m1 m0-s0 m1-s1 b2-s3 s0-s2 s2-s1 s1-s5 s5-s4 s2-e1 e1-e2 e2-e3 e3-e4 e4-s0 yard2-s0 d1-w1 w1-w2 w2-w3 w3-w4 b1-home b1-n1 b2-n2 n1-n3 n2-n4 n3-n6 n6-n4 n3-n5 n6-n7 n7-n8 n8-r1 r1-r2 r2-t0 t0-t1 t0-pond t1-t4 t4-t5 t4-t6 t4-bread t5-t7 t6-t7 t6-t8 t8-flower t7-school t7-t2 t2-garden t7-t3 t3-field t2-n0 n0-n9 n9-mimi n9-v1 n9-cafe cafe-jet v1-v8 v8-v2 v8-art v2-v3 v3-v4 v4-v5 v5-v6 v6-v7 v7-jet v2-aunt2 v3-rain1 v4-rain2 v5-rain3 n9-jet s4-kg s5-kg kg-kg2 m0-yard yard-s0 aunt-h1 north1-h2 north2-h3 h1-h2 h2-x0 x0-h3 h3-hp x0-x1 x1-h4 h4-sun h4-sun2 sun-h5 h5-haechan sun2-h6 h6-juwoo h6-h7 h7-sea0 sea0-sea1 sun-sq sun2-sq sq-h8 h8-h9 h9-y1 y1-y2 y2-hide h9-y3 y3-mill y3-y4 y4-y5 y5-cloth t0-office pond-tv1 tv1-tv2 tv2-tv hp-pizza pizza-vet y1-post1 post1-post2 post2-post n2-hosp1 hosp1-hosp'.split(' ')) { const [a, b] = e.split('-');(WALKTO[a] ??= []).push(b);(WALKTO[b] ??= []).push(a) }
function route(from, to) { const prev = { [from]: from }, q = [from]; while (q.length) { const a = q.shift(); if (a === to) break; for (const b of WALKTO[a]) if (!prev[b]) { prev[b] = a; q.push(b) } } const l = []; for (let a = to; a !== from; a = prev[a]) l.unshift(a); return l }
const strolls = Object.keys(WALK).filter(k => !['home', ...Object.keys(HOUSES)].includes(k)), nearNode = (x, z) => Object.keys(WALK).reduce((a, b) => Math.hypot(WALK[a][0] - x, WALK[a][1] - z) <= Math.hypot(WALK[b][0] - x, WALK[b][1] - z) ? a : b);

/* ---------- 만들기 ---------- */
const nameTag = t => { const w = 70 + t.length * 54, s = new T.Sprite(new T.SpriteMaterial({ depthTest: false, map: canvasTex(w, 96, (c, W0, h) => { c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, W0 - 8, h - 8, 44) : c.rect(4, 4, W0 - 8, h - 8); c.fill(); c.fillStyle = '#5b3524'; c.font = '56px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, W0 / 2, h / 2 + 4) }) })); s.scale.set(w / 96 * .52, .52, 1); s.renderOrder = 8; s.visible = false; return s };
function bodyOf(f) { // 강아지 몸
  if (f.k) return; const k = f.k = makeDog(f); k.g.userData.folk = f; f.tag = nameTag(f.name); f.tag.position.y = 1.75; k.g.add(f.tag);
  const hit = add(k.g, ball(.95, 8), W, 0, .6, 0); hit.visible = false; // 작은 손가락으로도 잘 눌리게
}
function familyInit() { PUPS.forEach((f, i) => { [f.x, f.z] = f.owner ? dogDoor(f) : [-14 + i * 1.6 - 1.6, -19]; f.h = 0; f.i = i; f.rest = 0; f.fan = 0 }) }
const homeNow = () => mode === 'home' ? H.who || 'home' : null;

/* ---------- 움직이기 ---------- */
const stepTo = (f, x, z, v, dt) => { const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d < .12) return 0; const s = Math.min(v, d * 5); f.h += angle(Math.atan2(dx, dz) - f.h) * Math.min(1, dt * 8); f.x += dx / d * Math.min(d, s * dt); f.z += dz / d * Math.min(d, s * dt); return s };
const faceMe = (f, dt) => f.h += angle(Math.atan2(P.x - f.x, P.z - f.z) - f.h) * Math.min(1, dt * 7);
function outOf(f, r) { for (const o of V.obs) { const dx = f.x - o.x, dz = f.z - o.z; if (o.r) { const e = Math.hypot(dx, dz) || .01, q = o.r + r; if (e < q) { f.x = o.x + dx / e * q; f.z = o.z + dz / e * q } } else { const a = o.w + r - Math.abs(dx), b = o.d + r - Math.abs(dz); if (a > 0 && b > 0) a < b ? f.x += Math.sign(dx || 1) * a : f.z += Math.sign(dz || 1) * b } } }
const busy2 = n => { const q = V.bus.position, w = WALK[n]; return !!RC || (V.bus.visible && Math.hypot(q.x - w[0], q.z - w[1]) < 11) || CARS.some(c => Math.hypot(c.x - w[0], c.z - w[1]) < 9) || (P.ride && P.y < 2 && Math.hypot(P.x - w[0], P.z - w[1]) < 10) }; // 차가 오면 건너지 않고 기다린다
function strollHome(f, dt) { // 집 안에서는 방 사이를 왔다 갔다
  if ((f.rest -= dt) > 0) return 0; if (f.hx == null) { [f.hx, f.hz] = inHome(f.x + rnd(-7, 7), rnd(.2, (H.box?.[0].z1 || 4.4) - 1.3), 2, 4.2, 1.3); f.ht = 0 } const q = gapWay(f.x, f.z, f.hx, f.hz), sp = stepTo(f, ...q, f.v, dt); f.ht += dt; if ((sp < .6 && q[0] === f.hx) || f.ht > 9) { f.hx = null; f.rest = rnd(2, 6) } return sp;
}
function inRoom(f, r) { for (const o of H.items) { const q = o.rad * .72; if (!q || o.y) continue; const dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz) || .01; if (d < q + r) { f.x = o.x + dx / d * (q + r); f.z = o.z + dz / d * (q + r) } } gapStop(f, r); [f.x, f.z] = inHome(f.x, f.z, 1, 2.4, 1) }
const seat0 = (f, i) => { f.x = [6.6, 2.4, 8, 1, 7.4, 3.2][i % 6]; f.z = [1.4, 2.4, 2.8, .8, .4, 3.2][i % 6]; f.h = 0; f.hx = null; f.rest = rnd(1, 4) };
let inside = null;
// 강아지가 따라갈 사람: 아준이네 집에 사는 사람. 나, 마을을 돌아다니는 사람, 친구 순서로 찾는다
function leader() { if (homeOf(N.me ?? 0) === 'home') return P; const f = Object.values(FR).find(q => q.house === 'home' && !q.away && q.k.g.visible && !q.on && q.k.g.parent === V.sc); if (f) return { x: f.px, z: f.pz }; const r = Object.values(N.R).find(q => homeOf(q.d.n) === 'home' && q.d.m === 0); return r ? { x: r.px, z: r.pz } : null }
function dogTown(f, dt) {
  const own = f.owner && ownerAt(f), [bx, bz] = dogDoor(f), pu = onPu() && !P.ride && (!f.owner || own === P); if (onPu(f.x, f.z) && !pu) { if (Math.hypot(P.x - f.x, P.z - f.z) < 40) return 0; f.x = bx + (f.owner ? 1 : f.i); f.z = bz } if (pu && !onPu(f.x, f.z)) { const a = P.h + (f.i - 1) * .7; f.x = P.x + Math.sin(a) * 2.6; f.z = P.z + Math.cos(a) * 2.6 } // 꽃동산 섬에서 내가 떠나면 강아지들은 마을로 돌아와 있다
  f.fan = Math.max(0, f.fan - dt); let L = pu ? P : f.fan && !atSea() && P.y < 2 ? P : f.owner ? own : leader(); if (L === P && !pu && (atSea() || P.y > 2)) L = null; if ((f.rest -= dt) < 0) { f.rest = rnd(1.5, 4.5); const a = rnd(0, 6.283), r = rnd(1.3, 2.6) + f.i * .3; f.ox = Math.sin(a) * r; f.oz = Math.cos(a) * r }
  if (L === P && !pu && onSun() !== onSun(f.x, f.z) && Math.hypot(P.x - f.x, P.z - f.z) > 22) { f.x = P.x - 2 + f.i * 1.4; f.z = P.z + 1.8 } if (f.owner && L === P && !pu && Math.hypot(P.x - f.x, P.z - f.z) > 30) { f.x = P.x - Math.sin(P.h) * 3; f.z = P.z - Math.cos(P.h) * 3 } let x = (L ? L.x : bx) + (f.ox || 0) * (L ? 1 : 1.6), z = L ? L.z + (f.oz || 0) : bz + (f.oz || 0) * .3; if (onSun(f.x, f.z) !== onSun(x, z) && Math.hypot(x - f.x, z - f.z) > 22) { f.x = x; f.z = z } if (pu) { const k = Math.min(1, (GD.r - 1.5) / (Math.hypot(x - GD.x, z - GD.z) || 1)); x = GD.x + (x - GD.x) * k; z = GD.z + (z - GD.z) * k } const d = Math.hypot(x - f.x, z - f.z); if (d > 24 && Math.hypot(P.x - f.x, P.z - f.z) > 26 && Math.hypot(P.x - x, P.z - z) > 26) { f.x = x; f.z = z } if (d < .7) return 0; { const q = apart({ x, z }, .5, bodies(null, 1)); x = q.x; z = q.z } return stepTo(f, x, z, d > 5 ? f.v * 1.9 : f.v * clamp(d / 2.5, .45, 1), dt);
}
function dodge(f, dt) { if (!P.ride || P.y > 2 || boatRide()) return; const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz) || .01; if (d < 3.6) { f.x += dx / d * dt * 11; f.z += dz / d * dt * 11 } }
function familyStep(dt) {
  if (mode !== 'town' && mode !== 'home') return; const at = homeNow(), town = mode === 'town'; if (!town && H.items) { petShow(); toyStep(dt) }
  if (at !== inside) { if (inside === dogHouse(JONG)) { const [x, z] = dogDoor(JONG); JONG.x = x + 1.8; JONG.z = z; JONG.fan = Math.max(JONG.fan, 6) } if (at === dogHouse(JONG)) seat0(JONG, 0); if (inside === 'home') DOGS.forEach((f, i) => { f.x = -16 + i * 2; f.z = -19.2; f.fan = Math.max(f.fan, 6) }); if (at === 'home') DOGS.forEach((f, i) => seat0(f, i + 1)); inside = at }
  for (const f of PUPS) {
    bodyOf(f); const g = f.k.g, show = town || (at === dogHouse(f) && !H.fl); g.visible = show; if (!show) continue; if (g.parent !== scene()) scene().add(g); if (town && leadsNow(f)) continue; // 길을 안내하는 중(guide.js)
    const d = Math.hypot(P.x - f.x, P.z - f.z); f.hold = Math.max(0, (f.hold || 0) - dt); let sp = 0;
    const bx = f.x, bz = f.z; if (f.pt && town) f.pt = null; if (f.hold) { petOff(f); faceMe(f, dt) } else sp = town ? dogTown(f, dt) : pupStep(f, dt) ?? strollHome(f, dt); if (d < 40 && !f.pt?.st) { apart(f, .5, [...bodies(null, 1), ...PUPS.filter(q => q !== f && q.k?.g.visible && q.k.g.parent === g.parent).map(q => ({ x: q.x, z: q.z, r: .5 }))], dt * 7); if (sp) sp = Math.min(sp, Math.hypot(f.x - bx, f.z - bz) / Math.max(dt, .001)) } if (town) { dodge(f, dt); outOf(f, .4); brKeep(f) } else if (!petRoom(f)) inRoom(f, .4);
    f.k.step(dt, sp > .35 ? sp : 0); petPose(f, dt); g.position.set(f.x, f.y || 0, f.z); g.rotation.y = f.h; f.tag.visible = started && !selfie && !edit && d < 8 && !P.ride && !GD.sit;
  }
}
const folkOnRoad = (x, z) => Object.values(FR).some(f => !f.away && f.leg && now - f.pw < .5 && CROSS.has(f.node + f.leg) && Math.hypot(f.px - x, f.pz - z) < 6.5); // 버스가 멈출 때 쓴다

/* ---------- 누르면 인사 ---------- */
function greet(f) {
  if (!f.k || busy) return; P.h = Math.atan2(f.x - P.x, f.z - P.z); f.hold = 3; f.quiet = 25; f.hi = ((f.hi ?? -1) + 1) % f.say.length; kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 1800);
  f.k.happy = 3; f.fan = 25; bark(f.pitch); burst(scene(), f.x, 1.5, f.z, ['#ff5a80', '#ff9cc6'], 14, 4, 3); setTimeout(() => chat(byMe(), f.say[f.hi], { next: () => { bark(f.pitch); f.k.happy = 2; chat(byDog(f), '멍멍! 멍!', { say: false }) } }), 380);
}
function tapFolk() {
  const l = PUPS.filter(f => f.k && f.k.g.visible && f.k.g.parent === scene()); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(l.map(f => f.k.g), true).filter(q => !q.object.isSprite)[0]; if (!h) return false; if (mode === 'town') { const b = ray.intersectObjects(V.picks, true)[0]; if (b && b.distance < h.distance) return false }
  let o = h.object; while (!o.userData.folk) o = o.parent; const f = o.userData.folk; snd.tap(); if (Math.hypot(P.x - f.x, P.z - f.z) < 3.6) greet(f); else { f.hold = 6; const a = Math.atan2(P.x - f.x, P.z - f.z); go(f.x + Math.sin(a) * 1.9, f.z + Math.cos(a) * 1.9, { r: 1, run: () => greet(f) }) } return true;
}
share({ ownersOf, JONG, bark, DOGS, PUPS, WALK, WALKTO, CROSS, strolls, nearNode, nameTag, stepTo, faceMe, busy2, folkOnRoad });
})();
