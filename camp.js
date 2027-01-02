// 무지개마을 캠핑장: 영어만 하는 아이들이 한 명씩 캠핑카를 타고 놀러 온다. 세 가지를 같이 놀면 단짝이 되고, 캠핑장 둘레의 작은 빈집으로 이사 온다. 놀이는 camp2.js
/* S.camp = { g: { 손님: { m: 만났는지, p: { 같이 한 놀이: 1 }, in: 이사 왔는지 } }, cur: 지금 온 손님, d: 마지막으로 이사 온 날 }. 캐릭터마다, 계정에도 쌓인다
   - 손님은 한 번에 한 명. 이사 오면 다음 손님은 다음 날(새벽 4시부터) 온다. 모두 이사 오면 더 오지 않고 친구들과 논다
   - 손님과 집은 내 화면에서만 보인다. 다른 사람이 고르는 빈집(town.js)은 쓰지 않는다
   새 손님: CAMPERS 맨 뒤에 한 줄, 집 자리 LOT에 한 칸, 목소리는 voiceC */
(() => {
share({ campTown, campWho, campDone, campPlay, campMoved, campHint, campLines, campBonfire, campMate, campGift });
Object.defineProperty(HAIR, 'blond', { value: ['노란 머리', '#f2c14e'] }); // 옷장에는 나오지 않는 머리색
// [이름, 영어 이름, 머리 모양, 살색, 옷, 캠핑카 색 둘, 하고 싶은 놀이 셋]
const CAMPERS = {
  ben: ['벤', 'Ben', 6, 4, { top: 'dots', pants: 'jean', shoes: 'red', hair: 'black' }, ['#ff9a3d', '#3f7df0'], ['cfire', 'cball', 'ctent']],
  ruby: ['루비', 'Ruby', 5, 0, { top: 'star', pants: 'jean', shoes: 'boots', hair: 'orange' }, ['#ff7a9c', '#ffc52e'], ['cband', 'clight', 'cfire']],
  leo: ['리오', 'Leo', 0, 0, { hat: 'cap', top: 'stripe', pants: 'short', shoes: 'blue', hair: 'blond' }, ['#58a6ff', '#ff5a48'], ['cball', 'ctent', 'clight']],
  zoe: ['조이', 'Zoe', 11, 3, { top: 'hoodie', pants: 'green', shoes: 'red', hair: 'black' }, ['#9a63e0', '#ffd93b'], ['clight', 'cband', 'cball']],
  max: ['맥스', 'Max', 0, 1, { top: 'dino', pants: 'short', shoes: 'green', acc: 'glasses', hair: 'black' }, ['#5ccf76', '#ff9a3d'], ['ctent', 'cfire', 'cband']],
  lily: ['릴리', 'Lily', 3, 1, { top: 'dots', pants: 'red', shoes: 'red', hair: 'blond' }, ['#3cc9ae', '#ff86b5'], ['cband', 'cball', 'cfire']]
}, IDS = Object.keys(CAMPERS);
for (const k of IDS) FOLK[k] = [CAMPERS[k][2], 'b', CAMPERS[k][3], CAMPERS[k][4]];
const voiceC = k => ['ruby', 'zoe', 'lily'].includes(k) ? 'girl' : 'boy'; // 규 님이 고른 아이 목소리 둘(cast.js)
const wearC = k => ({ hat: 'none', top: 'stripe', pants: 'jean', shoes: 'red', acc: 'none', hair: 'brown', ...CAMPERS[k][4] }), kidC = k => makeKid(wearC(k), '~' + k), faceC = (k, v = '', o = 0) => faceFor('~' + k, wearC(k), undefined, v, o);
const CX = 56, CZ = -162, VAN = [57, -170.2], LOT = { ben: [42.5, -181], ruby: [48.2, -181], leo: [53.9, -181], zoe: [59.6, -180.6], max: [64.9, -175], lily: [68.2, -167] };
const ROOF = { ben: ['#fff1c9', '#ff9a3d', '#3f7df0'], ruby: ['#ffe9ef', '#ff7a9c', '#ffb01f'], leo: ['#e3f4ff', '#58a6ff', '#ff5a48'], zoe: ['#efe6ff', '#9a63e0', '#ffb01f'], max: ['#e9f6dc', '#5ccf76', '#ff9a3d'], lily: ['#dff7f0', '#3cc9ae', '#ff86b5'] };
// 놀이마다 시작하는 자리 [x, z, 단추에 나오는 말]
const SPOTC = { cfire: [CX, CZ + 3.4], ctent: [47.6, -165.2], cball: [63, -155.6], cband: [49.4, -155.6], clight: [63.4, -162.4], csleep: [68.4, -157.6] };
share({ CAMPC: [CX, CZ], VANAT: VAN, CLOT: LOT, CSLEEP: SPOTC.csleep, ROOFC: ROOF });

/* ---------- 손님이 오고 가는 것 ---------- */
S.camp = load('camp', {});
const st = k => ((S.camp.g ??= {})[k] ??= { p: {} }), keep = () => save('camp', S.camp), dayC = () => { const d = new Date(Date.now() - 144e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` };
const campIn = () => IDS.filter(k => S.camp.g?.[k]?.in);
function campCur() { // 지금 온 손님. 없고 올 때가 됐으면 새로 부른다
  const c = S.camp; if (c.cur && (!CAMPERS[c.cur] || c.g?.[c.cur]?.in)) c.cur = ''; if (!c.cur && c.d !== dayC()) { const k = IDS.find(k => !c.g?.[k]?.in); if (k) { c.cur = k; keep() } } return c.cur || '';
}
const needs = k => { const s = st(k), n = CAMPERS[k][6].find(p => !s.p[p]); return !s.m ? 'chi' : s.in ? '' : hearts(k) > 2 ? 'cmove' : n }; // 그 손님이 지금 하고 싶은 것
let mate = ''; // 말을 건 친구. 놀이는 이 친구와 한다
function campMate() { const c = campCur(), l = campIn(); if (mate && (mate === c || l.includes(mate))) return mate; return c || pick(l) || IDS[0] }
function campWho(k = campMate(), at) { const [n] = CAMPERS[k]; return { k, name: n, en: CAMPERS[k][1], look: ROOF[k], van: CAMPERS[k][5], voice: voiceC(k), make: () => kidC(k), chat: { v: voiceC(k), n, c: ROOF[k][1], pic: (v, o) => faceC(k, v, o), m: () => NPC[k]?.o, at } } }
// 놀이 하나를 끝까지 같이 했다. 지금까지 모은 하트 수(0~3)를 돌려준다
function campDone(k, p) { const s = st(k); if (p === 'chi') s.m = 1; else s.p[p] = 1; keep(); return hearts(k) }
const hearts = k => st(k).in ? 3 : Math.min(3, Object.keys(SPOTC).filter(p => st(k).p[p]).length);
function campMoved(k) { const s = st(k); if (s.in) return; s.in = 1; S.camp.cur = ''; S.camp.d = dayC(); keep(); mate = ''; fresh = 1 }
// 친구 집에서 물건을 다 찾아 주면 하루에 한 번 별을 받는다. d: 마지막으로 받은 날
function campGift(k) { const s = st(k); if (s.d === dayC()) return; s.d = dayC(); keep(); stars(2) }
const campDoneM = k => st(k).m || st(k).in; share({ campDoneM });
// 놀이를 연다. 아직 인사를 안 한 손님이면 인사부터 한다
function campPlay(p) { const k = campMate(); if (!st(k).m) p = 'chi'; mate = k; return CPLAY[p](campWho(k)) }
function campHint() { // 코코와 놀고 나오면 한 번, 코코가 캠핑장에 온 친구를 알려 준다(eng.js)
  const k = campCur(); if (S.camp.co || !k || st(k).m) return; S.camp.co = 1; keep(); setTimeout(() => { if (mode !== 'town' || busy || MINI) return; say('My friend is at the camp! Let\'s go!'); ntLead('camp', [VAN[0] - 1, CZ + 2]) }, 3600);
}

/* ---------- 마을에 짓기 ---------- */
function flameM(p, s = 1) { const g = grp(p), l = [['#ff7a2e', .62, 1.7, 0, 0], ['#ffb01f', .42, 1.25, -.28, .16], ['#ffb01f', .4, 1.1, .3, .1], ['#fff0a0', .26, .8, 0, .3]].map(([c, r, h, x, z], i) => { const m = add(g, cyl(.02, r, h, 12), glow(c, .9), x, h / 2 + .15, z, { flat: 1 }); m.t = i * 1.9; m.h = h; return m }); g.scale.setScalar(s); g.burn = t => { for (const m of l) { const k = .85 + Math.sin(t * 9 + m.t) * .16 + Math.sin(t * 14 + m.t * 2) * .1; m.scale.set(1.1 - k * .12, k, 1.1 - k * .12); m.position.y = m.h * k / 2 + .15; m.rotation.z = Math.sin(t * 6 + m.t) * .09 } }; return g }
function campBonfire(p) { const g = grp(p), b = grp(g); for (let i = 0; i < 9; i++) { const a = i * .698; add(b, ball(.34, 12), i % 2 ? '#c3c8d6' : '#aab0c2', Math.cos(a) * 1.25, .16, Math.sin(a) * 1.25, { s: [1, .75, 1] }) } for (let i = 0; i < 4; i++) add(b, capsule(.14, 1.3), i % 2 ? '#a5673f' : '#8f5d3a', 0, .22 + i * .05, 0, { r: [1.57, 0, i * .785] }); bake([b], stillMat); g.fire = flameM(g); return g }
const NPC = {}, vanG = { k: '', g: null, x: 0, o: null }, huts = {}; let root = null, fresh = 0;
function hut(k) { // 빈집. 친구가 이사 오면 이름과 깃발, 꽃이 생기고 창문에 불이 켜진다
  const [x, z] = LOT[k], [wall, roof, door] = ROOF[k], g = grp(root, x, 0, z), h = makeHouse({ name: '', w: 7, wall, roof, door }); g.scale.setScalar(.58); h.userData.sg.clear(); g.add(h); bake([h], stillMat); const a = grp(g), b = grp(g); sign(a, '빈집', '#a9b0c4', 3.2, 0, 4.1, 3.2); b.visible = false;
  sign(b, CAMPERS[k][0] + '네 집', roof, 3.4, 0, 4.1, 3.2); const f = grp(b); for (let i = 0; i < 9; i++) add(f, cyl(.01, .26, .5, 3), ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76'][i % 4], (i - 4) * .8, 5 - Math.cos((i - 4) * .36) * .5, 3.5, { r: [3.14, 0, 0], s: [1, 1, .3] });
  for (const s of [-1, 1]) { add(f, rbox(.9, .8, .1, .04), glow('#ffe49a', .7), s * 2.35, 2.45, 3.1, { flat: 1 }); add(f, cyl(.42, .32, .6, 12), '#a06a43', s * 1.55, .45, 4.3); for (let i = 0; i < 4; i++) add(f, ball(.2, 10), ['#ff86b5', '#ffd93b', '#ffffff', '#c9a4f5'][i], s * 1.55 + Math.cos(i * 1.57) * .24, .92, 4.3 + Math.sin(i * 1.57) * .24) } bake([f]);
  V.obs.push({ x, z, w: 2.15, d: 1.9 }); V.tall.push({ g, w: 2.6, d: 1.9 }); const q = grp(root, x, 0, z); hitC(q, 3.6, 3, 3); huts[k] = { a, b, g, d: V.act(q, CAMPERS[k][0] + '네 집', x, z + 3.1, .6, () => enterCamp(k), 4.4) }; huts[k].d.door = 1; showAct(huts[k].d, false);
}
function campTown() {
  root = grp(V.sc); const s = grp(root), sc = s; makePaths([[44.6, CZ - .4, 13, 3], [51, -176.2, 26, 2.6]], '#c79a69');
  campSite(root);
  // 텐트
  { const q = grp(s, 47.6, 0, -169); for (const e of [-1, 1]) add(q, rbox(4, .1, 3.5, .04), e > 0 ? '#ffb01f' : '#ff7a59', e * .98, 1.4, 0, { r: [0, 0, e * 2.18] }).scale.x = .87; add(q, prism(3.5, 2.5, .1), '#ffe2b0', 0, .05, -1.5); add(q, rbox(3.5, .08, 3.3, .04), '#c98649', 0, .05, 0); add(q, cyl(.07, .07, 3.7, 8), '#8b93b8', 0, 2.95, 0, { r: [1.57, 0, 0] }); V.obs.push({ x: 47.6, z: -169, w: 2.1, d: 1.8 }); V.tall.push({ g: q, w: 2.4, d: 1.8 }) }
  // 공 바구니, 북, 손전등 걸린 표지판
  { const q = grp(s, SPOTC.cball[0], 0, SPOTC.cball[1] - 2.2); add(q, cyl(1, .8, .9, 24), '#d99a5b', 0, .45); add(q, torus(1, .1), '#c07f44', 0, .9, 0, { r: [1.57, 0, 0] }); for (const [x, z, c] of [[-.4, .2, '#ff4b3e'], [.42, .15, '#3f8df5'], [0, -.4, '#ffcf2e']]) { add(q, ball(.46, 18), c, x, 1.15, z); add(q, torus(.46, .045), W, x, 1.15, z, { r: [1.1, .4, 0] }) } V.obs.push({ x: q.position.x, z: q.position.z, r: 1 }) }
  { const q = grp(s, SPOTC.cband[0], 0, SPOTC.cband[1] - 2.2); drumC(q); V.obs.push({ x: q.position.x, z: q.position.z, r: 1.1 }) }
  { const q = grp(s, SPOTC.clight[0], 0, SPOTC.clight[1] - 2.2); add(q, cyl(.13, .16, 2.7, 10), '#a06a43', 0, 1.35); add(q, rbox(1.3, .16, .2, .06), '#a06a43', .45, 2.55); add(q, cyl(.34, .34, .6, 14), glow('#ffe28a', .8), .9, 2); add(q, cyl(.4, .4, .12, 14), '#e8482c', .9, 2.34); add(q, cyl(.4, .4, .12, 14), '#e8482c', .9, 1.68); for (const [x, z, r] of [[-1.1, -.6, .8], [.6, -1.2, 1], [1.9, -.8, .7]]) add(q, ball(r, 14), '#3f9f5c', x, r * .6, z); V.obs.push({ x: q.position.x + .3, z: q.position.z - .5, r: 1.3 }) }
  bake([s], stillMat); const f = campBonfire(root); f.position.set(CX, 0, CZ); V.obs.push({ x: CX, z: CZ, r: 1.5 }); IDS.forEach(hut);
  const spot = (p, n, o, h) => { const [x, z] = SPOTC[p], g = grp(root, x, 0, z - 2.2); V.act(g, n, x, z, 1.1, () => campPlay(p), h).v = o; hitC(g, 2.4, h - 1, 2) }; spot('cfire', '모닥불', '마시멜로 굽기', 3); spot('ctent', '캠핑 텐트', '텐트 치기', 4); spot('cball', '공 바구니', '공놀이 하기', 2.8); spot('cband', '캠핑 북', '북 치기', 3); spot('clight', '손전등', '밤 숲 탐험', 3.8); spot('csleep', '별 보는 텐트', '텐트에서 자기', 3.4);
  { const g = grp(root, VAN[0] - 1.9, 0, VAN[1] + 1.2); hitC(g, 1.4, 3, .8); vanG.a = V.act(g, '캠핑카', VAN[0] - 1.9, VAN[1] + 3, .6, () => enterCamp(vanG.k, 1), 4); vanG.a.v = '구경하기'; vanG.a.door = 1; showAct(vanG.a, false) }
  let t = 9; V.steps.push((dt, now) => { const d = Math.hypot(P.x - CX, P.z - CZ); if (d > 60) return; f.fire.burn(now); if ((t += dt) > .7) { t = 0; campLook(d) } vanStep(dt); for (const k in NPC) npcStep(NPC[k], dt, d) });
}
const hitC = (g, w, h, d) => add(g, rbox(w, h, d), new T.MeshBasicMaterial({ visible: false }), 0, h / 2, 0, { flat: 1 });
function drumC(q) { add(q, cyl(.95, .85, 1.15, 28), '#ff5a48', 0, .7); add(q, cyl(.93, .93, .1, 28), '#fff8e6', 0, 1.3); for (const y of [.2, 1.24]) add(q, torus(.95, .09), '#ffc52e', 0, y, 0, { r: [1.57, 0, 0] }); for (let i = 0; i < 8; i++) add(q, cyl(.035, .035, 1.05, 6), W, Math.cos(i * .785) * .93, .72, Math.sin(i * .785) * .93, { r: [0, 0, i % 2 ? .18 : -.18] }) }
share({ drumC, flameM });

/* ---------- 사람들 ---------- */
function npcAdd(k, x, z) {
  npcDel(k); const o = kidC(k), n = NPC[k] = { k, o, x, z, hx: x, hz: z, h: 0, rest: rnd(1, 3), hold: 0, want: null }; bake(o.parts()); root.add(o.g); n.tag = nameTag(CAMPERS[k][0]); n.tag.position.y = -.05; n.tag.position.z = .9; o.g.add(n.tag); n.bub = new T.Sprite(new T.SpriteMaterial({ transparent: true })); n.bub.scale.set(1.35, 1.48, 1); n.bub.position.y = 3.6; n.bub.visible = false; o.g.add(n.bub); hitC(o.g, 1.5, 2.6, 1.3);
  n.a = V.act(o.g, CAMPERS[k][0], x, z, 1, () => campMeet(n), 3.8); n.a.v = '같이 놀기'; return n;
}
const npcDel = k => { const n = NPC[k]; if (!n) return; showAct(n.a, false); root.remove(n.o.g); n.bub.material.map?.dispose(); delete NPC[k]; nearBy = null };
function bubC(n, w) { // 하고 싶은 놀이가 머리 위에 그림으로 뜬다
  if (n.want === w) return; n.want = w; n.bub.visible = !!w; if (!w) return; const im = new Image(); im.onload = () => { if (n.want !== w) return; n.bub.material.map?.dispose(); n.bub.material.map = canvasTex(160, 176, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(80, 78, 74, 0, 7); c.fill(); c.beginPath(); c.moveTo(56, 140); c.lineTo(80, 174); c.lineTo(104, 140); c.fill(); c.drawImage(im, 20, 18, 120, 120) }); n.bub.material.needsUpdate = true }; im.src = thumb('B' + w, BIG[w][2]);
}
function campLook(d) { // 누가 있어야 하는지 맞춘다
  const c = campCur(), l = campIn(); for (const k of IDS) { const on = l.includes(k); huts[k].a.visible = !on; huts[k].b.visible = on; if (huts[k].on !== on) showAct(huts[k].d, huts[k].on = on) } { const on = !!c && vanG.k === c && vanG.t >= 1 && !!st(c).m; if (vanG.on !== on) showAct(vanG.a, vanG.on = on) } for (const k in NPC) if (k !== c && !l.includes(k)) npcDel(k);
  for (const k of l) { const [x, z] = LOT[k]; if (!NPC[k]) { const n = npcAdd(k, x + .9, z + 3.6); n.hx = x; n.hz = z + 3.8 } else if (NPC[k].guest) { const n = NPC[k]; n.guest = 0; n.to = null; n.hx = x; n.hz = z + 3.8; n.x = x + .9; n.z = z + 3.6 } bubC(NPC[k], '') }
  if (vanG.k !== c) { if (vanG.g) { root.remove(vanG.g); V.obs.splice(V.obs.indexOf(vanG.o), 1); V.tall.splice(V.tall.indexOf(vanG.tl), 1); vanG.g = null } vanG.k = ''; if (c && d < 34 && mode === 'town') vanIn(c) } if (c && NPC[c]) bubC(NPC[c], needs(c));
}
function vanIn(k) { // 캠핑카가 들어온다. 이미 만난 손님이면 벌써 와 있다
  const g = vanG.g = grp(root, 0, 0, VAN[1]), v = camper(...CAMPERS[k][5]); g.add(v); bake([v]); vanG.k = k; vanG.o = { x: VAN[0], z: VAN[1], w: 3.3, d: 1.5 }; V.obs.push(vanG.o); vanG.tl = { g, w: 3.4, d: 1.6 }; V.tall.push(vanG.tl); vanG.t = st(k).m ? 1 : 0; g.position.x = VAN[0]; if (!vanG.t) { g.position.x = 39; snd.horn() } else campGuest(k);
}
function campGuest(k) { const n = npcAdd(k, VAN[0] - 2, VAN[1] + 3); n.guest = 1; n.hx = VAN[0] - 1.2; n.hz = VAN[1] + 3.7; if (!st(k).m) { n.o.act('hop'); n.hi = 1 } return n }
function vanStep(dt) { if (!vanG.g || vanG.t >= 1) return; vanG.t = Math.min(1, vanG.t + dt / 3.4); const e = 1 - (1 - vanG.t) ** 2; vanG.g.position.x = lerp(39, VAN[0], e); vanG.g.position.y = Math.abs(Math.sin(now * 13)) * .06 * (1 - vanG.t); if (vanG.t === 1) { vanG.g.position.y = 0; snd.door(); campGuest(vanG.k); burst(V.sc, VAN[0] - 2, 2, VAN[1] + 2.6, undefined, 20, 4) } }
function npcStep(n, dt, far) {
  const d = Math.hypot(P.x - n.x, P.z - n.z); n.o.g.visible = far < 48; if (!n.o.g.visible) return; n.tag.visible = started && d < 8 && !P.ride && !selfie; let sp = 0; n.hold = Math.max(0, n.hold - dt);
  if (n.hi && d < 11 && mode === 'town' && !busy) { n.hi = 0; n.hold = 3; n.o.pose = 'wave'; n.pt = 3; sayAs(voiceC(n.k), 'Hello!', { soft: 1 }) }
  if (n.pt && (n.pt -= dt) <= 0) { n.pt = 0; n.o.pose = 'stand' }
  if (n.hold || (d < 4.5 && !P.ride)) { n.h += angle(Math.atan2(P.x - n.x, P.z - n.z) - n.h) * Math.min(1, dt * 6); if (!n.near) { n.near = 1; n.o.pose = 'wave'; n.pt = 2 } }
  else { if (d > 7) n.near = 0; if ((n.rest -= dt) < 0) { n.to ??= [n.hx + rnd(-2, 2), n.hz + rnd(-.4, 1)]; sp = stepTo(n, ...n.to, 1.7, dt); if (sp < .3 || n.rest < -4) { n.to = null; n.rest = rnd(2, 6) } outOf(n, .5) } }
  n.a.x = n.x; n.a.z = n.z; n.o.g.position.set(n.x, 0, n.z); n.o.g.rotation.y = n.h; n.o.step(dt, sp > .3 ? sp : 0); n.bub.position.y = 3.6 + Math.sin(now * 2.4) * .07;
}
function campMeet(n) { // 친구에게 말을 걸면 하고 싶은 놀이를 바로 같이 한다
  if (busy) return; mate = n.k; P.h = Math.atan2(n.x - P.x, n.z - P.z); n.hold = 6; kid.pose = 'wave'; n.o.pose = 'wave'; n.pt = 2; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 1500); const w = needs(n.k), c = campWho(n.k, () => [n.x, n.z]).chat; if (w === 'chi') return campPlay('chi');
  chat(c, w === 'cmove' ? 'I want to live here!' : w ? 'Let\'s play!' : 'Hello, my friend! Let\'s play!', { next: () => { chatOff(); if (mode === 'town' && !busy) campPlay(w || pick(Object.keys(SPOTC))) } });
}

/* ---------- 지도, 목소리 ---------- */
MPL.rain.push(['캠핑장', CX - 4, CZ + 4.5, CZ, () => thumb('mpcamp', () => mk(g => { const t = grp(g, -.9, 0, -.6); for (const e of [-1, 1]) add(t, rbox(2.9, .1, 2.4, .04), e > 0 ? '#ffb01f' : '#ff7a59', e * .72, 1.03, 0, { r: [0, 0, e * 2.18] }); const f = campBonfire(g); f.position.set(1.7, 0, .7); f.scale.setScalar(.8) }))]);
Object.assign(MPD, { 캠핑장: [61, -165] }); KEEP.push([CX, CZ, 13, 9], [53, -179, 17, 5], [66, -170, 5, 9], [44, CZ, 7, 2.4]);
const ANIMC = ['owl', 'rabbit', 'fox', 'bear', 'frog', 'cat'], THING = ['bed', 'chair', 'lamp', 'table', 'teddy bear', 'piano'];
const campSay = ['Hello!', 'Nice to meet you!', 'High five!', 'Jump! Jump!', 'Let\'s play!', 'Hello, my friend! Let\'s play!', 'I want to live here!', 'Good job!', 'That was fun!', 'Thank you!', 'No, thank you!', 'You are my best friend!',
  'Pull! Pull!', 'Up! Up!', 'Hit it!', 'Hit the red one!', 'Hit the blue one!', 'Hit the yellow one!', 'Open the door!', 'Come in!', 'Marshmallow, please!', 'Yellow, please!', 'Brown, please!', 'Not yet!', 'Stop! It\'s ready!', 'Hot! Hot! Blow!', 'Yummy!', 'Oh no! Too hot!',
  ...ANIMC.flatMap(a => [`Where is the ${a}?`, `The ${a}!`]), ...['owl', 'rabbit', 'bear'].flatMap(a => [`Where is the big ${a}?`, `Where is the small ${a}?`]), 'You found it!', 'Catch!', 'Good catch!', 'Try again!', 'Throw it!', 'Roll it!', ...['red', 'blue', 'yellow'].flatMap(c => [`Throw the ${c} ball!`, `Roll the ${c} ball!`]),
  'Fast! Fast!', 'Slow! Slow!', 'Stop!', 'Two times!', 'Three times!', 'Four times!', 'Great music!', ...THING.map(t => `The ${t}, please!`), 'The bed and the lamp, please!', 'The chair and the table, please!', 'The teddy bear and the piano, please!', 'This is my home! Thank you!',
  'Close the door!', 'Turn off the light!', 'Look at the stars!', 'Touch the star!', ...['red', 'blue', 'yellow'].map(c => `Touch the ${c} star!`), 'Good night!', 'Sweet dreams!', 'Good morning!', 'So warm!', 'Welcome to my camper!'];
// 집에서 하는 말: 그 집 친구의 목소리로만. 캠핑카는 누구나
const homeSay = () => ['boy', 'girl'].flatMap(v => { const l = IDS.filter(k => voiceC(k) === v), w = new Set([...l, 'van'].flatMap(k => Object.values(ROOMC[k].say))); return ['Welcome to my home!', ...[...w].flatMap(x => [`Where ${x === 'blocks' ? 'are' : 'is'} my ${x}?`, `My ${x}!`])].map(t => v + '|' + t) });
function campLines() { return [...['boy', 'girl'].flatMap(v => campSay.map(t => v + '|' + t)), ...IDS.map(k => `${voiceC(k)}|Hello! I'm ${CAMPERS[k][1]}!`), ...homeSay()] } // 누구와든 모든 놀이를 할 수 있어서 두 목소리 모두 같은 말을 한다
share({ CAMPERS, CSAY: campSay });
if (BIG.pal) BIG.camp = ['캠핑장', '#ffe9c4', () => mk(g => { const a = kidC('ben'), b = kidC('ruby'); for (const [o, x] of [[a, -.6], [b, .6]]) { o.g.position.x = x; o.pose = 'wave'; for (let i = 0; i < 20; i++) o.step(.05); g.add(o.g) } }), () => { ntLead('camp', [CX - 4, CZ + 4.5]); talk('캠핑장에 영어 친구가 놀러 왔어! ' + leadSay()) }];
})();
