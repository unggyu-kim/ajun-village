// 마을에 가끔 찾아오는 몬스터: 하루에 많아야 한 번, 분수대 둘레에서 장난을 친다. 가족과 이웃이 뿅망치를 들고 같이 막고, 지거나 잃는 것은 없다
/* 언제 오는지는 raidDue가 정하고 event.js가 불이나 아픈 공룡 대신 시작한다. 미션 하나(MISS.raid)라서 안내와 그만하기는 다른 미션과 같다.
   RAID = { w: 몇 번째 무리, mons: 몬스터, help: 같이 막는 사람들, on: 아이가 칼을 들고 싸우는 중, sor: 대장이 사과하기 시작한 뒤 지난 초 } */
let RAID = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ raidDue, raidNow, raidStep, raidTap, raidHelp, raidGot, raidCam });
S.raid = { n: 0, t: 0, off: 0, ...load('raid', {}) }; // n: 막아 낸 횟수, t: 이 시각이 지나야 다시 온다, off: 부모님이 꺼 둠
const AX = 0, AZ = 2, AR = 10, raidSave = () => save('raid', S.raid); let play = 0, soon = 0, tuned = 0; // tuned: 싸울 때 음악을 정해 두었는지(music.js는 이 파일보다 늦게 열린다)
const KINDS = [['jelly', '#6fdc8a'], ['mush', '#ff6a5a'], ['bat'], ['jelly', '#ffb3d1'], ['ghost', '#f4f7ff'], ['mush', '#58b8f5']];
const BOSS = [['jelly', 2, '#58c8f0', '젤리 대장'], ['mush', 2, '#9a63e0', '버섯 대장'], ['ghost', 1.9, '#ffd6ea', '유령 대장'], ['rock', 1.8, '#c99a6a', '돌멩이 대장']], bossOf = () => BOSS[S.raid.n % BOSS.length];
// 새벽 4시가 지나야 다음 날로 치고, 절반은 하루를 더 쉰다
function rest1() { const d = new Date(Date.now() - 144e5); d.setHours(4, 0, 0, 0); d.setDate(d.getDate() + (Math.random() < .5 ? 1 : 2)); S.raid.t = +d; soon = 0; raidSave() }
const atHome = () => Math.hypot(P.x, P.z) < 62 && P.z > -48;
function raidDue() { return !S.raid.off && Date.now() >= S.raid.t && (soon || play > 150) && (opAll() || S.opn.n >= 5) && weather !== 'night' && atHome() }
function raidNow() { S.raid.t = 0; S.raid.off = 0; soon = 1; raidSave(); if (started) EV.t = Math.min(EV.t, 4) } // 부모님 설정에서 부르기

/* ---------- 몬스터 ---------- */
const live = () => RAID.mons.filter(o => o.s !== 'out' && o.s !== 'sorry'), far = o => Math.hypot(o.x - P.x, o.z - P.z), hit0 = () => heroPow();
function monster([k, sz = 1, col], x, z, hp, boss) {
  const d = HMON[k], g = grp(V.sc, x, 0, z), b = grp(g), wings = []; d[5](b, col); if (boss) crownM(b, { jelly: 1.15, mush: 1.8, ghost: 1.68, rock: 1.95 }[k]); b.traverse(q => { if (q.wing) wings.push(q) });
  const top = 1.9 * sz + d[3] + (boss ? .5 : 0), o = { g, b, k, sz, r: d[2] * sz, fly: d[3], hp: hp * monUp(), x, z, h: rnd(0, 6), s: 'in', t: -rnd(0, .9), sq: 0, kx: 0, kz: 0, hits: 0, boss, top, wings, n: 0, ph: rnd(0, 6), free: bake([b, ...wings]) }; o.max = o.hp;
  const w = o.w = boss ? 2.4 : 1.2; o.bar = grp(g, 0, top, 0); add(o.bar, rbox(w + .14, .28, .05, .02), new T.MeshBasicMaterial({ color: '#fff' }), 0, 0, 0, { flat: 1 }); o.life = add(o.bar, new T.PlaneGeometry(w, .17), new T.MeshBasicMaterial({ color: '#ff4b5e' }), 0, 0, .04, { flat: 1 });
  o.mark = new T.Sprite(new T.SpriteMaterial({ map: markTex(), depthTest: false })); o.mark.scale.setScalar(boss ? 1.6 : 1.1); o.mark.position.y = top + (boss ? 1.2 : .9); o.mark.visible = false; o.mark.renderOrder = 9; g.add(o.mark); g.userData.rd = o; b.visible = o.bar.visible = false; RAID.mons.push(o); return o;
}
const gone = o => { o.g.parent?.remove(o.g); o.ring?.parent?.remove(o.ring); o.ring = null; o.free() };
const ringAt = (i, n, r = 7.4) => { const a = i / n * 6.283 + .5; return [AX + Math.sin(a) * r, AZ + Math.cos(a) * r] };
function wave(w) {
  const R = RAID; R.w = w; R.cool = 3; if (w === 1) { const n = S.raid.n > 2 ? 5 : 4, at = S.raid.n * 2; for (let i = 0; i < n; i++) { const [k, c] = KINDS[(at + i) % KINDS.length]; monster([k, 1, c], ...ringAt(i, n), 5) } return }
  const q = bossOf(); monster(q, AX, AZ + 7, 26, q); for (let i = 1; i < 3; i++) monster([q[0], .75, q[2]], ...ringAt(i, 3), 3);
}
const calm1 = o => { o.s = 'idle'; o.t = 0; o.mark.visible = false; if (o.ring) { V.sc.remove(o.ring); o.ring = null } };
function keep(o) { const c = Math.hypot(o.x - AX, o.z - AZ), L = o.boss ? 8 : AR - o.r * .4; if (c > L) { o.x = AX + (o.x - AX) * L / c; o.z = AZ + (o.z - AZ) * L / c } outOf(o, o.r * .8) }
// 누가 때렸는지: who가 없으면 아이. 마지막 한 대는 아이 몫으로 남겨 두되, 아이가 오래 쉬고 있으면 가족이 마무리한다
function smack(o, n, x, z, who) {
  if (['out', 'sorry', 'in'].includes(o.s)) return; if (o.s === 'dizzy' && !who) n *= 2; o.hp = who && RAID.idle < 14 ? Math.max(Math.min(o.hp, hit0() * .6), o.hp - n) : o.hp - n; o.life.scale.x = Math.max(.001, o.hp / o.max); o.life.position.x = -(1 - o.life.scale.x) * o.w / 2;
  const d = Math.hypot(o.x - x, o.z - z) || 1, q = who || o.boss ? 1.4 : 5; o.kx = (o.x - x) / d * q; o.kz = (o.z - z) / d * q; o.sq = Math.max(o.sq, who ? .5 : 1); if (who) { if (far(o) < 11) { tone(900, 1500, 0, .07, 'square', .035); burst(V.sc, o.x, o.fly + o.r * 1.4, o.z, ['#ffd93b'], 3, 3) } } else { tone(260, 120, 0, .12, 'square', .1); noise(0, .1, 1800, .25); shakeIt(o.g); kid.bounce(.06); burst(V.sc, o.x, o.fly + o.r, o.z, ['#fff', '#ffd93b'], 9, 4) }
  if (o.hp <= 0) return beat(o); if (who) return; if (o.s === 'wind' && !o.boss) { calm1(o); RAID.cool = Math.max(RAID.cool, 1.2) } if (++o.hits > (o.boss ? 7 : 2) && o.s === 'idle') away(o);
}
function away(o) { // 몇 대 맞으면 폴짝 피한다
  const a = Math.atan2(o.x - AX, o.z - AZ) + pick([-1, 1]) * rnd(.7, 1.3), q = clamp(Math.hypot(o.x - AX, o.z - AZ), 5.5, 8.5); o.hits = o.kx = o.kz = 0; o.fx = o.x; o.fz = o.z; o.ax = AX + Math.sin(a) * q; o.az = AZ + Math.cos(a) * q; o.s = 'dodge'; o.t = 0; tone(380, 900, 0, .2, 'sine', .1);
}
function beat(o) {
  calm1(o); o.hp = 0; o.bar.visible = false; if (RAID.tgt === o) RAID.tgt = null; gainXp(o.boss ? 6 : 1); snd.star(); burst(V.sc, o.x, 1.5, o.z, ['#ff5a80', '#ff9cc6'], o.boss ? 40 : 16, o.boss ? 8 : 5);
  if (!o.boss) { o.s = 'out'; o.t = 0; return } o.s = 'sorry'; o.t = 0; RAID.sor = .01; for (const q of live()) { q.hp = 0; q.s = 'out'; q.t = -rnd(0, .5); q.mark.visible = q.bar.visible = false; if (q.ring) { V.sc.remove(q.ring); q.ring = null } } snd.yay();
  if (!RAID.net) tell(2301);
}
function think(o, dt) {
  const R = RAID; o.t += dt; o.sq = Math.max(0, o.sq - dt * 4); let y = 0, sx = 1, sy = 1; const aim = o.at && o.at.g.visible ? o.at.g.position : kid.g.position, dx = aim.x - o.x, dz = aim.z - o.z, d = Math.hypot(dx, dz) || .01, face = Math.atan2(dx, dz);
  if (o.s === 'in') { if (o.t < 0) return; o.b.visible = true; const k = Math.min(1, o.t / .7); y = (1 - k * k) * 9; if (k >= 1) { calm1(o); o.bar.visible = true; o.sq = 1; if (far(o) < 30) { tone(150, 60, 0, .2, 'sine', .2); burst(V.sc, o.x, .3, o.z, ['#fff', '#f6e6c3'], 10, 3) } } }
  else if (o.s === 'out') { if (o.t < 0) return; const k = Math.min(1, o.t / .7); o.h += dt * 14; sx = sy = Math.max(.01, k < .3 ? 1 + k : 1.3 * (1 - (k - .3) / .7)); y = k * 3; if (k >= 1) o.dead = 1 }
  else if (o.s === 'sorry') { // 대장은 꾸벅 사과하고, 풍선을 타고 집에 간다
    o.h += angle(Math.atan2(P.x - o.x, P.z - o.z) - o.h) * Math.min(1, dt * 6); if (o.up) { o.up += dt; y = o.up * o.up * .42; o.z -= dt * Math.min(4, o.up * 2); o.b.rotation.z = Math.sin(now * 2) * .12; if (o.up > 7) o.dead = 1 } else { o.b.rotation.x = Math.max(0, Math.sin(o.t * 2.6)) * .28; sy = 1 + Math.sin(now * 4) * .03 }
  }
  else if (o.s === 'dodge') { const k = Math.min(1, o.t / .45); o.x = lerp(o.fx, o.ax, k); o.z = lerp(o.fz, o.az, k); y = Math.sin(k * 3.14) * 2; if (k >= 1) { calm1(o); o.sq = .6 } }
  else if (o.s === 'dizzy') { o.b.rotation.z = Math.sin(now * 9) * .16; o.h += dt * 2; if (Math.random() < dt * 7) burst(V.sc, o.x, o.top - .2, o.z, ['#ffd93b'], 1, 2, 4); if (o.t > 2.4) { o.b.rotation.z = 0; calm1(o) } }
  else if (o.s === 'wind') {
    const k = Math.min(1, o.t / o.wt); o.h += angle(face - o.h) * Math.min(1, dt * 8); sy = 1 - k * .28 + Math.sin(now * 40) * .02 * k; sx = 1 + k * .18; o.mark.visible = true; o.mark.material.rotation = Math.sin(now * 18) * .15; if (o.ring) o.ring.children[1].scale.setScalar(Math.max(.01, k));
    if (k >= 1) { o.mark.visible = false; o.s = 'go'; o.t = 0; o.fx = o.x; o.fz = o.z; if (!o.ring) { const q = Math.max(0, d - .7) / d; o.ax = o.x + dx * q; o.az = o.z + dz * q } }
  }
  else if (o.s === 'go') {
    const k = Math.min(1, o.t / (o.boss ? .62 : .36)); o.x = lerp(o.fx, o.ax, k); o.z = lerp(o.fz, o.az, k); y = Math.sin(k * 3.14) * (o.boss ? 3.4 : 1);
    if (k >= 1) { const big = o.ring ? o.R + .4 : o.r + 1, w = o.at; if (o.boss) { tone(110, 45, 0, .4, 'square', .16); noise(0, .35, 300, .35, 90); burst(V.sc, o.x, .3, o.z, ['#f6e6c3', '#fff'], 22, 5); R.shake = .3 } calm1(o); o.sq = 1; if (w) { w.k.bounce?.(.2); w.k.feel?.('wow', .8) } else if (Math.hypot(P.x - o.x, P.z - o.z) < big) land(o); o.kx = -Math.sin(face) * 4; o.kz = -Math.cos(face) * 4; o.at = null }
  }
  else { // 평소에는 분수 둘레를 통통 뛰어다니며 까분다
    const a = Math.atan2(o.x - AX, o.z - AZ) + (o.ph > 3 ? 1 : -1) * .5, r = 6.6 + Math.sin(o.ph) * (o.boss ? .5 : 1.4), close = R.on && far(o) < 5 + o.r, x = AX + Math.sin(a) * r - o.x, z = AZ + Math.cos(a) * r - o.z, e = Math.hypot(x, z) || 1, v = close || (o.t + o.ph) % 5 < 2 ? 0 : o.boss ? 1.1 : 1.7; o.h += angle((v ? Math.atan2(x, z) : Math.atan2(P.x - o.x, P.z - o.z)) - o.h) * Math.min(1, dt * 5); o.x += x / e * v * dt; o.z += z / e * v * dt;
    const j = Math.sin(now * 6 + o.ph); y = o.fly ? 0 : Math.max(0, j) * (o.boss ? .2 : .4); sy = 1 + j * .07; sx = 1 - j * .05; if (!v && !close) o.h += Math.sin(now * 8) * .05;
  }
  if (!['in', 'out', 'sorry', 'go', 'dodge'].includes(o.s)) { o.x += o.kx * dt; o.z += o.kz * dt; o.kx *= 1 - Math.min(1, dt * 7); o.kz *= 1 - Math.min(1, dt * 7); for (const q of R.mons) if (q !== o && q.s === 'idle') { const ex = o.x - q.x, ez = o.z - q.z, e = Math.hypot(ex, ez) || .01, w = o.r + q.r + .3; if (e < w) { o.x += ex / e * (w - e) * .5; o.z += ez / e * (w - e) * .5 } } keep(o) }
  const w = Math.sin(o.sq * 12) * o.sq; o.b.scale.set(o.sz * (sx + w * .22), o.sz * (sy - w * .22), o.sz * (sx + w * .22)); o.g.position.set(o.x, 0, o.z); o.b.position.y = y + o.fly + (o.fly ? Math.sin(now * 3 + o.ph) * .15 : 0); o.b.rotation.y = o.h; for (const q of o.wings) q.rotation.z = q.wing * Math.sin(now * 16) * .5; o.bar.quaternion.copy(cam.quaternion);
}
function attack(dt) { // 한 번에 한 마리씩, 느낌표로 미리 알려 주고 달려든다. 가끔은 가족에게 달려들었다가 튕겨 나온다
  const R = RAID, l = live(); if (!R.on || (R.cool -= dt) > 0 || busy || l.some(o => o.s === 'wind' || o.s === 'go')) return; const o = l.filter(q => q.s === 'idle' && far(q) < 9).sort((a, b) => a.n - b.n || far(a) - far(b))[0]; if (!o) return;
  const pal = !o.boss && Math.random() < .4 && R.help.find(h => h.m === o && h.k.feel); o.at = pal ? { g: pal.g, k: pal.k } : null; o.n++; o.s = 'wind'; o.t = 0; o.wt = o.boss ? 1.7 : 1.3; R.cool = o.boss ? 5 : 3.6; tone(420, 840, 0, .3, 'triangle', .1);
  if (o.boss) { o.R = 2; o.ax = P.x; o.az = P.z; const g = o.ring = grp(V.sc, P.x, .1, P.z); for (const [i, op] of [[0, .3], [1, .5]]) add(g, cyl(o.R, o.R, .02, 40), mat('#ff3b30', { transparent: true, opacity: op }), 0, i * .02, 0, { flat: 1 }) } if (!pal && R.told < 2) { R.told++; talk('느낌표가 뜨면 방패를 눌러 막아 봐!') }
}
function land(o) { // 아이에게 부딪쳤을 때: 막으면 몬스터가 어질어질, 못 막으면 엉덩방아만 찧는다
  const R = RAID; if (R.guard > 0) { R.gauge = Math.min(6, R.gauge + 2); knob(); tone(1300, 900, 0, .14, 'square', .1); tone(1900, 1500, .04, .22, 'triangle', .14); burst(V.sc, P.x + Math.sin(P.h), 1.3, P.z + Math.cos(P.h), ['#58a6ff', '#fff', '#ffd93b'], 14, 5); o.s = 'dizzy'; o.t = 0; return say('막았다!') }
  if (R.inv > 0 || busy || !R.on) return; R.inv = 3; R.tgt = null; P.tx = null; snd.boing(); kid.feel('wow', 1); kid.pose = 'sit'; burst(V.sc, P.x, 1.8, P.z, ['#ffd93b', '#fff'], 10, 4); const x = P.x, z = P.z, d = Math.hypot(x - o.x, z - o.z) || 1, ux = (x - o.x) / d, uz = (z - o.z) / d;
  chain([.25, k => { P.x = x + ux * k * 1.5; P.z = z + uz * k * 1.5; collide(.6) }], [.65], [.01, () => { if (kid.pose === 'sit') kid.pose = 'stand' }]); if (R.oops++ < 2) say('괜찮아! 다시 해 보자!');
}

/* ---------- 같이 막는 사람들: 마을에 있는 가족과 이웃. 모자라면 집에서 뛰어나온다 ---------- */
let hamG = null; const HCOL = ['#ff5a48', '#ffc52e', '#58a6ff', '#5ccf76', '#ff86b5'];
const hammer = i => { const t = hamG ??= HCOL.map(c => { const g = grp(); add(g, cyl(.05, .05, .8, 8), '#ffe08a', 0, 0, .3, { r: [Math.PI / 2, 0, 0] }); add(g, cyl(.2, .2, .62, 16), c, 0, 0, .72); for (const s of [-1, 1]) add(g, cyl(.26, .26, .1, 16), W, 0, s * .31, .72); bake([g]); return g }), g = t[i % t.length].clone(); g.position.set(0, -.48, .05); return g };
// px, pz: 자리 이름이 사람(FR)은 px, pz이고 동물 이웃은 x, z라서 따로 적어 둔다
function helper(o, k, X, Z, more = {}) { const i = RAID.help.length, h = { o, k, g: k.g, X, Z, i, cd: rnd(.6, 2), sw: 0, a: i * 1.3, m: null, slow: 0, ham: hammer(i), ...more }; k.arms[0].add(h.ham); RAID.help.push(h); return h }
function callAll() {
  const l = Object.values(FR).filter(f => !f.away && !f.on && !f.racing && !f.work && f.k.g.parent).sort((a, b) => !!b.join - !!a.join || isFam(b.id) - isFam(a.id) || Math.hypot(a.px - AX, a.pz - AZ) - Math.hypot(b.px - AX, b.pz - AZ)).slice(0, 5); for (const f of l) { f.stay = f.come = 0; helper(f, f.k, 'px', 'pz') }
  for (const n of [3, 4, 6, 5].filter(n => n !== (N.me ?? 0) && !played(n) && !FR[n]).slice(0, Math.max(0, 2 - l.length))) { const k = makeKid(npcWear(n), n), free = bake(k.parts()), o = { id: n, x: 0, z: 0, h: 0, tag: nameTag(whoIs(n)) }; k.umb = grp(); [o.x, o.z] = WALK[l.length ? 'b1' : n % 2 ? 'a1' : 'a2']; o.tag.position.y = 3.5; k.g.add(o.tag); V.sc.add(k.g); helper(o, k, 'x', 'z', { tmp: free }) }
  for (const n of NBR) if (n.z > -48 && RAID.help.length < 7) helper(n, n.o, 'x', 'z', { nb: 1 });
}
function raidHelp(o, dt) { const h = RAID?.help.find(h => h.o === o); if (!h || mode !== 'town') return false; lend(h, dt); return true } // friends.js와 animal.js가 그 사람을 움직이기 전에 묻는다
function lend(h, dt) {
  const R = RAID, { o, X, Z } = h, l = live(), cx = o[X] - AX, cz = o[Z] - AZ, D = Math.hypot(cx, cz); if (!l.includes(h.m)) h.m = l.slice().sort((a, b) => R.help.filter(q => q.m === a).length - R.help.filter(q => q.m === b).length || Math.hypot(a.x - o[X], a.z - o[Z]) - Math.hypot(b.x - o[X], b.z - o[Z]))[0] || null;
  // 너무 멀거나 길이 막히면 아이 눈에 안 띄는 쪽 길목에서 나온다
  if (D > 13 && (h.slow += dt) > (D > 34 ? .1 : 5)) { h.slow = 0; const w = ['a1', 'a2', 'c1', 'c2', 'pn', 'ps'].map(k => WALK[k]).sort((a, b) => Math.hypot(b[0] - P.x, b[1] - P.z) - Math.hypot(a[0] - P.x, a[1] - P.z))[h.i % 3]; if (Math.hypot(w[0] - P.x, w[1] - P.z) > 13) { o[X] = w[0]; o[Z] = w[1] } }
  const m = h.m; let sp = 0, tx, tz, want = .3; if (m) { const l2 = R.help.filter(q => q.m === m), a = Math.PI + (l2.indexOf(h) - (l2.length - 1) / 2) * Math.min(.95, 3.6 / l2.length) + Math.sin(h.a + now * .4) * .2; /* 카메라를 가리지 않게 몬스터 뒤쪽 반 바퀴에 늘어선다 */ tx = m.x + Math.sin(a) * (m.r + 1.15); tz = m.z + Math.cos(a) * (m.r + 1.15) } else { const a = h.i * .8 - 2; tx = P.x + Math.sin(a) * 3.2; tz = P.z + Math.cos(a) * 3.2; want = .8 }
  const ex = tx - o[X], ez = tz - o[Z], e = Math.hypot(ex, ez); if (e > want && m?.s !== 'go') { sp = Math.min(6.4, e * 3); o[X] += ex / e * sp * dt; o[Z] += ez / e * sp * dt } const fx = (m || P).x - o[X], fz = (m || P).z - o[Z]; o.h += angle((sp > 2 ? Math.atan2(ex, ez) : Math.atan2(fx, fz)) - o.h) * Math.min(1, dt * 9);
  const q = { x: o[X], z: o[Z] }; apart(q, .7, [{ x: P.x, z: P.z, r: .8 }, ...R.help.filter(b => b !== h).map(b => ({ x: b.o[b.X], z: b.o[b.Z], r: .7 }))], dt * 5); outOf(q, .5); o[X] = q.x; o[Z] = q.z;
  h.cd -= dt; h.sw = Math.max(0, h.sw - dt); if (m && e < 1.2 && h.cd < 0 && ['idle', 'dizzy', 'wind'].includes(m.s)) { h.cd = rnd(1.3, 2.3); h.sw = .42; h.hit = 1 } if (h.hit && h.sw < .2) { h.hit = 0; if (m && M.i > 0) smack(m, monUp() * .12, o[X], o[Z], h) }
  const k = h.k; if (k.umb) k.umb.visible = false; if (!h.nb && k.pose !== 'stand') k.pose = 'stand'; if (R.sor && !h.joy) { h.joy = 1; if (h.nb) k.joy = 3; else k.act(pick(['hop', 'clap'])) } h.g.position.set(o[X], 0, o[Z]); h.g.rotation.y = o.h; k.step(dt, sp > .5 ? sp : 0); if (!R.sor) { const s = h.sw ? 1 - h.sw / .42 : 0; k.arms[0].rotation.x = h.sw ? s < .35 ? lerp(-.9, -2.8, s / .35) : lerp(-2.8, -.2, Math.min(1, (s - .35) / .3)) : -.9 + (sp ? Math.sin(now * 13) * .2 : 0) }
  if (o.wx != null) { o.wx = o[X]; o.wz = o[Z] } if (o.a) { o.a.x = o[X]; o.a.z = o[Z] } if (o.bub) o.bub.visible = false; if (o.tag) o.tag.visible = !R.on && started && !selfie && Math.hypot(o[X] - P.x, o[Z] - P.z) < 8;
}

/* ---------- 아이: 몬스터를 누르거나 칼 단추를 누르면 다가가서 때린다 ---------- */
const knob = () => { const b = $('f-spin'); b.style.setProperty('--g', RAID.gauge / 6 * 100 + '%'); b.classList.toggle('full', RAID.gauge >= 6) };
function arm(on) { const R = RAID; if (on) { R.on = 1; R.dress = heroDress(kid); R.cool = Math.max(R.cool, 2.5); document.body.classList.add('raid'); $('fight').hidden = false; knob(); closePal(5); closeBar() } else { R.on = 0; R.dress.off(); R.dress = R.tgt = null; kid.wear(S.wear); document.body.classList.remove('raid'); if (mode !== 'mini') $('fight').hidden = true; for (const k of ['sword', 'shield']) $('f-' + k).classList.remove('hint', 'wait') } }
function blow(k) {
  const R = RAID; if (!R?.on || busy) return; R.idle = 0; if (k === 'shield') { if (R.gcool > 0) return; R.guard = .9 + HGEAR.shield[S.hero.on.shield][2] * .3; R.gcool = R.guard + .35; R.tgt = null; P.tx = null; const o = live().find(o => o.s === 'wind' || o.s === 'go'); if (o) P.h = Math.atan2(o.x - P.x, o.z - P.z); return tone(500, 700, 0, .1, 'triangle', .12) }
  if (k === 'spin') { if (R.gauge < 6) { snd.tap(); return say('몬스터를 때리면 별이 차올라!') } R.gauge = 0; knob(); R.spin = .8; R.guard = 0; noise(0, .8, 700, .3, 2600); say('빙글빙글 회오리!'); for (const o of live()) if (far(o) < o.r + 4.2) smack(o, hit0() * 3, P.x, P.z); return }
  R.guard = 0; const o = R.tgt || live().filter(o => o.s !== 'in').sort((a, b) => far(a) - far(b))[0]; if (o) R.tgt = o; else if (R.swing <= 0) R.swing = .34;
}
for (const k of ['sword', 'shield', 'spin']) $('f-' + k).addEventListener('pointerdown', e => { if (RAID?.on) { e.preventDefault(); blow(k) } });
function raidTap() { // 싸우는 동안 콕 누르기는 모두 몬스터 고르기다
  if (!RAID?.on) return false; RAID.idle = 0; const l = live(); ray.setFromCamera(v2, cam); let o = ray.intersectObjects(l.map(q => q.g), true)[0]?.object; while (o && !o.userData.rd) o = o.parent; o = o?.userData.rd;
  if (!o) { const c = l.map(q => { v3.set(q.x, q.fly + q.r * .8, q.z).project(cam); return [Math.hypot((v3.x - v2.x) * cam.aspect, v3.y - v2.y) - q.r * .05, q] }).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < .16) o = c[1] } if (o) { RAID.guard = 0; RAID.tgt = o; jelly(o.g, .6) } return true;
}
function hero1(dt) {
  const R = RAID, l = live(); kid.umb.visible = false; // 우산이 몬스터를 가리지 않게 잠깐 접는다
  R.idle += dt; R.guard = Math.max(0, R.guard - dt); R.gcool = Math.max(0, R.gcool - dt); R.inv = Math.max(0, R.inv - dt); R.swing = Math.max(0, R.swing - dt); R.spin = Math.max(0, R.spin - dt);
  if (JOY.on) { R.idle = 0; if (JOY.press) { JOY.press = 0; R.tgt = null } } const o = l.includes(R.tgt) ? R.tgt : R.tgt = null;
  if (o && !busy && !R.guard && !R.spin) { const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz) || .01, q = o.r + 1.25; P.act = null; P.way = null; if (d > q) { P.tx = o.x - dx / d * (q - .35); P.tz = o.z - dz / d * (q - .35) } else if (o.s !== 'in') { P.tx = null; P.h = Math.atan2(dx, dz); if (R.swing <= 0) { R.swing = .34; R.hit = o; R.tgt = null; noise(0, .12, 2400, .14, 900) } } }
  if (R.hit && R.swing <= .2) { const q = R.hit; R.hit = null; if (live().includes(q) && far(q) < q.r + 2.3) { R.gauge = Math.min(6, R.gauge + 1); knob(); smack(q, hit0(), P.x, P.z) } }
  if (!busy) for (const q of l) { const d = far(q) || .01, w = q.r + .55; if (d < w && !['go', 'in', 'dodge'].includes(q.s)) { P.x = q.x + (P.x - q.x) / d * w; P.z = q.z + (P.z - q.z) / d * w } }
  const a = R.dress.arm, g = R.dress.shield, on = R.guard > 0, k = Math.min(1, dt * 18); kid.g.position.x = P.x; kid.g.position.z = P.z; if (R.spin) { a.rotation.set(-1.5, 0, -1.2); kid.g.rotation.y = P.h + (.8 - R.spin) * 24 } else if (kid.pose !== 'sit') { const s = 1 - R.swing / .34; a.rotation.x = R.swing ? s < .3 ? lerp(-.7, -2.9, s / .3) : lerp(-2.9, -.1, Math.min(1, (s - .3) / .4)) : -.75 }
  g.position.set(lerp(g.position.x, on ? .05 : .6, k), lerp(g.position.y, on ? 1 : .86, k), lerp(g.position.z, on ? .8 : .2, k)); g.rotation.y = lerp(g.rotation.y, on ? 0 : .9, k); g.scale.setScalar(lerp(g.scale.x, on ? 1.7 : 1, k)); if (on) R.dress.arm2.rotation.x = -1.3;
  const danger = l.some(q => q.s === 'wind' && !q.at); $('f-shield').classList.toggle('hint', danger && !on); $('f-sword').classList.toggle('hint', !danger && R.idle > 5 && l.length > 0); $('f-shield').classList.toggle('wait', R.gcool > 0 && !on);
  // 접속한 가족이 몬스터 옆에 서 있으면 그 사람도 같이 때린다
  if ((R.nt -= dt) < 0) { R.nt = .9; for (const id in N.R) { const r = N.R[id]; if (r.d.m !== 0 || r.py > 1 || r.d.r) continue; const q = l.find(q => Math.hypot(q.x - r.px, q.z - r.pz) < q.r + 2.4); if (q) smack(q, monUp() * .3, r.px, r.pz, r) } }
}

// 싸울 때는 조금 뒤에서 높이 내려다보아 몬스터가 모두 보인다. 대장이 떠날 때는 대장을 올려다본다
function raidCam(tall) { const R = RAID; if (!R || P.ride || !R.on && !R.sor) return false; const o = R.mons.find(o => o.up), b = !o && R.mons.find(o => o.s === 'sorry'); if (b) { const x = (P.x + b.x) / 2, z = (P.z + b.z) / 2, d = 15 * tall; want.set(x, d * .85 + 1, z + d + 1.5); look.set(x, 1, z + 1.5); return true } const x = lerp(P.x, AX, .4), z = lerp(P.z, AZ, .4), d = 22 * tall; want.set(x, d * .8 + 1, z + d + (o ? 0 : 3)); look.set(x, 1.2 + (o ? Math.min(8, o.up * 2.2) : 0), z + (o ? -4 : 2.5)); return true }

/* ---------- 미션 ---------- */
const foe = () => { const l = live(), o = l.sort((a, b) => far(a) - far(b))[0]; return o ? { x: o.x, z: o.z, kind: 1 } : null }, pic1 = () => stagePic(0), pic2 = () => stagePic(HSTAGE.findIndex(s => s[6][0] === bossOf()[0]));
MISS.raid = {
  name: '마을 지키기', c: '#e6dcff', sur: 1, make: () => monM('jelly', '#58c8f0'), end: '마을을 지켰어! 모두 힘을 합쳤어!', // sur: 저절로만 시작하므로 할 일 화면에는 나오지 않는다
  begin() {
    RAID = { w: 0, mons: [], help: [], on: 0, age: 0, lost: 0, sor: 0, idle: 0, gauge: 0, guard: 0, gcool: 0, inv: 0, swing: 0, spin: 0, cool: 3, told: 0, oops: 0, nt: 1, tgt: null, hit: null, net: MISS.raid.net || 0 }; MISS.raid.net = 0; if (!tuned) { tuned = 1; tuneAt(() => RAID?.on && 'battle') } rest1(); wave(1); callAll(); for (const t of [0, .28, .56]) { tone(988, 980, t, .5, 'sine', .16); tone(1976, 1970, t, .3, 'sine', .05) } if (!RAID.net) tell(2300);
  },
  steps: [
    { t: '분수대로 가자!', pic: pic1, at: () => ({ x: AX, z: AZ, kind: 1 }), ok: () => RAID.age > 4.4 && P.y < 1 && near(AX, AZ, P.ride ? 15 : 12), done: () => P.ride && dismount() },
    { t: '몬스터를 톡톡 눌러서 막자!', pic: pic1, at: foe, ok: () => RAID.w === 1 && !RAID.mons.length, done: () => { wave(2); snd.roar() } },
    { t: '커다란 대장이 왔어! 다 같이 힘을 모으자!', pic: pic2, at: foe, ok: () => RAID.w === 2 && RAID.bye }
  ],
  off() {
    const R = RAID; if (!R) return; if (R.on) arm(0); document.body.classList.remove('raid'); RAID = null; for (const o of R.mons) { if (!R.bye && o.b.visible) burst(V.sc, o.x, 1.2, o.z, ['#fff', '#ffd93b'], 8, 4); gone(o) }
    for (const h of R.help) { h.ham.parent?.remove(h.ham); const { o, k } = h; if (h.tmp) { const end = () => { h.g.parent?.remove(h.g); h.tmp(); o.tag.material.map.dispose(); o.tag.material.dispose() }; if (!R.bye) { end(); continue } k.pose = 'cheer'; LEFT.push({ h, t: 6, end }); continue } if (!R.bye) continue; if (h.nb) { k.joy = 4; o.hold = 4 } else { k.pose = 'cheer'; o.pt = 4; o.stay = 5; o.quiet = 7 } }
    if (R.bye) { S.raid.n++; raidSave(); const f = R.help.find(h => h.o.px != null)?.o; setTimeout(() => { if (mode !== 'town' || M.cur || busy || CHAT.on) return; if (f && FR[f.id] === f && Math.hypot(f.px - P.x, f.pz - P.z) < 12) chat(byPal(f), '같이 해서 이겼다! 정말 멋졌어!'); else talk('같이 해서 이겼다! 정말 멋졌어!') }, 5600) }
  }
};
const LEFT = []; // 집에서 뛰어나왔던 사람은 만세를 하고 나서 들어간다
function sorry(dt) {
  const R = RAID, o = R.mons.find(o => o.s === 'sorry'), a = R.sor, b = R.sor += dt, at = t => a <= t && b > t; if (!o) { R.bye = 1; return } const who = { v: 'ghost', n: o.boss[3], c: '#8a55cf', pic: pic2, at: () => [o.x, o.z] };
  if (at(.9)) chat(who, '미안해! 나도 같이 놀고 싶었어!'); if (at(5)) chat(byMe(), '괜찮아! 다음에는 같이 놀자!'); if (at(8.4)) { chatOff(); o.up = .01; const c = grp(o.b, 0, 1.5, 0); c.scale.setScalar(.75); ['#ff5a48', '#ffd93b', '#58a6ff'].forEach((q, i) => { add(c, ball(.5, 16), q, (i - 1) * .7, 2 + (i % 2) * .5, 0, { s: [1, 1.2, 1] }); add(c, cyl(.02, .02, 1.9, 5), W, (i - 1) * .35, .9, 0, { r: [0, 0, -(i - 1) * .35], flat: 1 }) }); snd.pop(); tone(400, 1100, 0, .7); talkAs(voOf(N.me ?? 0), '안녕! 잘 가!') } if (at(10.2)) { gGet('gem', 1); bagFly(gItPic('gem'), [P.x, 2, P.z]); talk('반짝이는 보석도 얻었다!') } if (at(12.4)) R.bye = 1;
}
function raidStep(dt) {
  if (started && mode === 'town' && !document.hidden) play += dt; for (const q of [...LEFT]) { q.t -= dt; q.h.k.step(dt, 0); if (q.t < 0 || mode !== 'town') { q.end(); LEFT.splice(LEFT.indexOf(q), 1) } }
  const R = RAID; if (!R || M.cur !== 'raid') return; const here = mode === 'town' && near(AX, AZ, 24); R.lost = here ? 0 : R.lost + dt; if (R.lost > 75 && M.i > 0) { endMission(); if (mode === 'town') talk('가족이 몬스터를 집에 돌려보냈대!'); return }
  const on = here && M.i > 0 && !R.sor && !P.ride && !edit && !selfie; if (on !== !!R.on) arm(on); if (mode !== 'town') return; R.age += dt;
  R.help = R.help.filter(h => h.nb || h.tmp || FR[h.o.id] === h.o); for (const h of R.help) if (h.tmp) lend(h, dt); for (const o of R.mons) think(o, dt); for (const o of R.mons) if (o.dead) gone(o); R.mons = R.mons.filter(o => !o.dead); attack(dt); document.body.classList.toggle('raid', on || !!R.sor); if (on) hero1(dt); if (on || R.sor) V.arrow.visible = V.guide.visible = false; if (R.sor) sorry(dt);
}

/* ---------- 접속한 가족과 함께: 2300 같이 막자, 2301 대장을 이겼다. 몬스터는 기기마다 따로 있고 시작과 끝만 맞춘다 ---------- */
function tell(c) { if (!N.on) return; Object.values(N.R).filter(r => r.d.m === 0 && Math.hypot(r.px, r.pz) < 64).forEach((r, i) => setTimeout(() => N.R[r.id] && emote(c, r.id), i * 450)) }
function raidGot(r, k) {
  if (k !== 2300 && k !== 2301) return false; if (k === 2300) { if (!RAID && !S.raid.off && evFree() && atHome()) { MISS.raid.net = r.id; suddenly('raid') } return true }
  const o = RAID?.mons.find(o => o.boss && o.s !== 'sorry'); if (o && M.i === 2) { RAID.net = r.id; if (o.s === 'in') { o.b.visible = true; calm1(o) } beat(o) } return true;
}
})();
