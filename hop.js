// 점프 놀이: 알록달록 발판을 폴짝폴짝 건너 깃발까지 간 다음, 튜브를 타고 워터 슬라이드로 바다에 풍덩. 떨어지면 물방울을 타고 바로 그 발판으로 돌아온다
let openHop; // 놀이공원(park.js)에서 연다
(() => {
const HOPM = 38; // 점프 놀이에 있다는 번호(net.js의 where). 18은 바닷속, 19는 키즈카페, 0~17과 20~37은 마을과 집. 같이 들어온 친구가 서로 보인다
share({ hopTown, hopPic, HOPM });
const W = '#ffffff', CH = ['#ff5a80', '#ffb01f', '#5ccf76', '#58a6ff', '#b98af0'], SEAY = -1.6;
/* 발판: [x, y, z, 반지름, 종류, 움직이는 폭]. 종류: flag 깃발(쉬는 곳), side 옆으로, lift 위아래로, mush 통통 버섯, cloud 구름, top 꼭대기 */
const HP = [[0, 0, 0, 3, 'flag'], [4.7, .3, .2, 1.6], [8.6, .6, -1.2, 1.6], [12.5, 1, .5, 1.6], [16.9, 1.3, -.6, 2.3, 'flag'], [21.4, 1.6, -.6, 1.7, 'side', 1.5], [25.7, 2, -.6, 1.6], [29.8, 2.4, -.6, 1.7, 'lift', .7], [34.4, 2.6, -.6, 2.3, 'flag'], [38.6, 2.6, -.6, 1.6, 'mush'], [43.2, 5.9, -1.2, 2.1], [47.5, 5.6, -.6, 1.6, 'mush'], [52.2, 9, -.8, 2.3, 'flag'], [56.6, 9.3, .7, 1.7, 'cloud'], [60.7, 9.9, -1, 1.7, 'cloud'], [64.8, 10.5, .6, 1.7, 'cloud'], [70.2, 11, -.4, 3.3, 'top']];
const SL = [[72.6, 11.5, -.4], [76.5, 11.3, -.4], [81, 10.4, -2.6], [84.4, 9.5, -8], [82.5, 8.7, -14], [76.5, 8, -16], [71, 7.3, -19.5], [71.5, 6.6, -26], [77.5, 5.9, -29], [84, 5.1, -26.5], [89.5, 4.2, -21.5], [96, 3.3, -19.5], [102.5, 2.4, -22.5], [105.5, 1.6, -29], [106, .6, -36], [106, .5, -41]], R1 = 1.9;
const qd = new T.Vector3(), qr = new T.Vector3(), qu = new T.Vector3(), qp = new T.Vector3();
function slideMade() { const c = new T.CatmullRomCurve3(SL.map(p => new T.Vector3(...p)), false, 'catmullrom', .5); c.arcLengthDivisions = 800; return { c, L: c.getLength() } }
const SLC = slideMade();
function slideAt(u) { SLC.c.getPointAt(clamp(u, 0, 1), qp); SLC.c.getTangentAt(clamp(u, 0, 1), qd); qr.set(0, 1, 0).cross(qd).normalize(); qu.crossVectors(qd, qr).normalize() }
const slideGeo = () => G('hopslide', () => { // 반으로 자른 관. 여덟 칸마다 색이 바뀐다
  const n = 200, m = 14, pos = [], col = [], idx = [], a0 = 1.75, A = new T.Color('#46c8ee'), B = new T.Color('#ff86b5'), C = new T.Color('#ffd93b'); for (let i = 0; i <= n; i++) { slideAt(i / n); for (let j = 0; j <= m; j++) { const a = lerp(-a0, a0, j / m), q = qp.clone().addScaledVector(qr, Math.sin(a) * R1).addScaledVector(qu, R1 * (1 - Math.cos(a)) - .1), c = j < 1 || j > m - 1 ? C : (i >> 3) % 4 === 0 ? B : A; pos.push(q.x, q.y, q.z); col.push(c.r, c.g, c.b) } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = i * (m + 1) + j; idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g });
const slideMat = new T.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .35 });
function slideM(p) { add(p, slideGeo(), slideMat); for (let i = 1; i < 11; i++) { slideAt(i / 11); const h = qp.y - SEAY; if (h > 1.6) { add(p, cyl(.2, .26, h, 10), W, qp.x, SEAY + h / 2 - .15, qp.z); add(p, ball(.34, 12), '#ffd93b', qp.x, qp.y - .25, qp.z) } } }
function flagM(p, x, y, z, c) { const g = grp(p, x, y, z); add(g, cyl(.06, .07, 2.6, 8), W, 0, 1.3); add(g, ball(.14, 10), '#ffd93b', 0, 2.65); add(g, rbox(1, .62, .07, .03), c, .52, 2.2, 0); return g }
function plateM(p, i) {
  const [x, y, z, r, t] = HP[i], g = grp(p, x, y, z), c = CH[i % 5];
  if (t === 'mush') { add(g, cyl(.5, .72, 1.5, 20), '#fff3d6', 0, -1.15); const h = add(g, dome(r, .5), '#ff5a48', 0, -.62, 0, { s: [1, .42, 1] }); add(g, cyl(r, r * .8, .2, 30), '#fff3d6', 0, -.66); for (let k = 0; k < 6; k++) add(g, ball(.24, 12), W, Math.cos(k * 1.047) * r * .62, -.14, Math.sin(k * 1.047) * r * .62, { s: [1, .35, 1], flat: 1 }); add(g, ball(.3, 12), W, 0, .02, 0, { s: [1, .3, 1], flat: 1 }); h.castShadow = true }
  else if (t === 'cloud') { add(g, cyl(r, r * .9, .3, 30), W, 0, -.15); for (let k = 0; k < 8; k++) { const a = k * .785; add(g, ball(.6 + k % 2 * .16, 14), k % 2 ? '#f1f7ff' : W, Math.cos(a) * r * .78, -.52, Math.sin(a) * r * .78, { s: [1, .75, 1] }) } }
  else { add(g, cyl(r, r - .14, .5, 36), c, 0, -.25); add(g, cyl(r * .8, r * .8, .04, 32), W, 0, .01, 0, { flat: 1 }); add(g, cyl(r * .62, r * .62, .05, 32), c, 0, .02, 0, { flat: 1 }); add(g, cyl(r * .5, r * .2, .5, 20), c, 0, -.7); if (t === 'flag' || t === 'top') add(g, starGeo(r * .26, .03), '#ffd93b', 0, .06, 0, { r: [0, 0, 1.57], flat: 1 }) }
  if (t === 'flag' && i) flagM(g, r * .45, 0, -r * .7, CH[(i + 2) % 5]); if (t === 'top') { for (const s of [-1, 1]) add(g, cyl(.15, .18, 4, 12), s > 0 ? '#ffd93b' : '#58a6ff', .5, 2, s * 2.5); for (let k = 0; k < 9; k++) add(g, ball(.24, 12), CH[k % 5], .5, 4 + Math.sin(k / 8 * 3.14) * .7, -2.5 + k * .625) }
  bake([g]); return g;
}
const tubeM = () => { const g = grp(); for (let i = 0; i < 8; i++) add(g, torus(.78, .3, .8), i % 2 ? W : '#ff5a80', 0, .3, 0, { r: [1.57, 0, i * .785] }); bake([g]); return g };
share({ tubeM });
function hopPic() { return mk(g => { const a = plateM(g, 1), b = plateM(g, 4); a.position.set(-1.6, 0, 0); b.position.set(1.7, 1.3, -.6); const k = tubeM(); k.position.set(-1.4, .1, .4); g.add(k) }) }

/* ---------- 마을에서 보이는 탑과 미끄럼틀: 놀이 속 모양을 줄여서 놓는다 ---------- */
function hopTown(X, Z, obs) {
  const g = grp(V.sc, X - 34, 0, Z + 11), b = grp(g); add(b, cyl(2.5, 2.9, .5, 30), '#ffd9a8', 0, .2); [[0, '#58a6ff'], [2.6, '#ffd93b'], [5.2, '#ff86b5']].forEach(([y, c], i) => { add(b, cyl(1.5 - i * .16, 1.62 - i * .16, 2.5, 26), c, 0, y + 1.7); add(b, torus(1.56 - i * .16, .14), W, 0, y + 2.95, 0, { r: [1.57, 0, 0] }) }); add(b, cyl(2.1, 1.7, .35, 28), '#fff3d6', 0, 8.3); for (let k = 0; k < 6; k++) add(b, cyl(.08, .08, 2, 8), W, Math.cos(k * 1.047) * 1.7, 9.4, Math.sin(k * 1.047) * 1.7); add(b, cyl(.05, 2.5, 1.9, 24), '#ff5a48', 0, 11.3); add(b, ball(.3, 12), '#ffd93b', 0, 12.4);
  for (let i = 0; i < 9; i++) { const a = 1.2 - i * .62, r = 3.1; add(b, cyl(.72, .62, .28, 20), CH[i % 5], Math.cos(a) * r, .9 + i * .85, Math.sin(a) * r); add(b, cyl(.07, .07, 1.7, 6), W, Math.cos(a) * 2.2, .8 + i * .85, Math.sin(a) * 2.2, { r: [0, -a, 1.57] }) } bake([b]);
  const s = grp(g, .4, -.4, 0); s.rotation.y = Math.PI * .86; s.scale.setScalar(.34); s.position.set(-.34 * 72 * Math.cos(Math.PI * .86) * 1 - 1.2, 4.55, .34 * 72 * Math.sin(Math.PI * .86) * 1); add(s, slideGeo(), slideMat); const p = grp(g); for (let i = 1; i < 9; i++) { slideAt(i / 9); qp.multiplyScalar(.34).applyAxisAngle(qu.set(0, 1, 0), Math.PI * .86).add(s.position); if (qp.y > .6) add(p, cyl(.09, .12, qp.y + 1, 8), W, qp.x, (qp.y - 1) / 2, qp.z) } bake([p]);
  sign(g, '점프 놀이', '#ff8a2e', 3.4, 3.2, 3.4, 3.1); obs(-34, 11, { r: 4 }); V.tall.push({ g: b, w: 4, d: 3 }); V.act(g, '점프 놀이', X - 28, Z + 17.4, 1.5, () => pkTicket() ? openHop() : talk('먼저 입구에서 표를 사자!'), 6).v = '하기';
}

/* ---------- 놀이 ---------- */
const jb = document.createElement('button'); jb.id = 'hopj'; jb.hidden = true; jb.setAttribute('aria-label', '점프'); jb.innerHTML = ico('jump'); document.body.append(jb); let hopM = null;
jb.addEventListener('pointerdown', e => { e.preventDefault(); if (hopM && MINI === hopM) hopM.jump() });
$('minibar').addEventListener('click', e => { if (e.target.closest('[data-hop]') && hopM && MINI === hopM) { snd.tap(); hopM.again() } });
openHop = function () {
  const sc = new T.Scene(), m = hopM = { sc, joy: 1, lum: [2.4, 1.9, [5, 16, 12], 15], home: [PKC.x - 28, PKC.z + 17.4, '점프 놀이 또 하자!'] }; sc.background = V.sky.sun;
  add(sc, new T.PlaneGeometry(420, 260), '#43c4ea', 50, SEAY, -40, { r: [-1.57, 0, 0], flat: 1 }); { const g = grp(sc); for (let i = 0; i < 40; i++) add(g, rbox(rnd(1.2, 2.6), .03, .16, .01, 2), '#9fe4f7', rnd(-16, 116), SEAY + .04, rnd(-60, 9), { flat: 1 }); for (const [x, z, s] of [[-4, -26, 1], [24, -34, 1.5], [56, -40, 1.2], [44, -52, 2], [120, -44, 1.4]]) { add(g, cyl(5 * s, 7 * s, 1.4, 30), '#ffe2a3', x, SEAY + .2, z); add(g, ball(3.6 * s, 20), '#8edb72', x, SEAY + .7, z, { s: [1, .45, 1] }) } for (let i = 0; i < 12; i++) { const x = i * 11 - 12, y = rnd(13, 19), z = rnd(-60, -42); for (const [a, b, r] of [[0, 0, 2.2], [2.3, -.4, 1.6], [-2.3, -.4, 1.7]]) add(g, ball(r, 14), W, x + a, y + b, z, { s: [1, .7, .6], flat: 1 }) } bake([g]) }
  slideM(sc); const PL = HP.map(([x, y, z, r, t, w], i) => ({ i, x, y, z, r, t, w, x0: x, y0: y, z0: z, g: plateM(sc, i), dip: 0 })), ring = add(sc, torus(1, .1), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9 }), 0, 0, 0, { r: [1.57, 0, 0], flat: 1 }), arrow = grp(sc); add(arrow, cyl(.02, .5, .8, 20), '#ff5a48', 0, 0, 0, { r: [Math.PI, 0, 0] }); add(arrow, cyl(.2, .2, .6, 14), '#ff5a48', 0, .65); bake([arrow]);
  const shade = add(sc, new T.CircleGeometry(.5, 24), new T.MeshBasicMaterial({ color: '#1f2a4a', transparent: true, opacity: .28, depthWrite: false }), 0, 0, 0, { r: [-1.57, 0, 0], flat: 1 }), bub = add(sc, ball(1.7, 24), mat('#bfeaff', { transparent: true, opacity: .4, roughness: .1 }), 0, 0, 0, { flat: 1 }); bub.visible = false; shade.castShadow = false;
  const tube = tubeM(); tube.position.set(72.3, 11.3, -.4); sc.add(tube); const gold = Array.from({ length: 10 }, (_, i) => { const s = add(sc, starGeo(.42, .14), '#ffd93b'); s.u = .1 + i * .082; s.a = [0, .6, -.6, .3, -.3, .7, 0, -.7, .5, 0][i]; slideAt(s.u); s.position.copy(qp).addScaledVector(qr, Math.sin(s.a) * 1.3).addScaledVector(qu, R1 - Math.cos(s.a) * 1.2 + .1); return s });
  let ph = 'hop', on = PL[0], far = 0, vx = 0, vy = 0, vz = 0, air = 0, coy = 0, want = 0, falls = {}, idle = 0, t = 0, u = 0, v = 0, a = 0, av = 0, got = 0, hd = 1.57, cm = null, from = null; const k = kid.g.position, info = s => $('mini-info').textContent = s, flags = () => info(`깃발 ${PL.filter(p => p.t === 'flag' && p.i && p.i <= far).length} / 3`);
  const begin = () => { ph = 'hop'; on = PL[0]; far = 0; vx = vy = vz = air = want = u = v = a = av = got = 0; falls = {}; hd = 1.57; kid.pose = 'stand'; sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, hd, 0); k.set(0, 0, 0); if (Object.values(N.R).some(r => r.d.m === HOPM && Math.hypot(r.d.x, r.d.z) < 1.5)) k.z = 1.7; /* 친구가 서 있으면 그 옆에서 */ tube.position.set(72.3, 11.3, -.4); tube.rotation.set(0, 0, 0); for (const s of gold) s.visible = true; for (const p of PL) { p.big = 0; p.g.scale.setScalar(1) } jb.hidden = false; $('minibar').hidden = true; flags(); cm = null; talk('폴짝폴짝! 발판을 건너서 깃발까지 가자!') };
  m.start = () => { kid.wear(S.wear); begin() }; m.again = () => wipe(begin); m.stop = () => { jb.hidden = true; $('minibar').hidden = true; $('minibar').innerHTML = ''; hopM = null };
  m.jump = () => { if (ph === 'hop') { want = .18; idle = 0 } else if (ph === 'slide') hopTone() }; m.tap2 = m.tapUp = () => { if (ph === 'hop') m.jump() };
  const hopTone = () => tone(320, 760, 0, .16, 'sine', .16), land = p => {
    on = p; air = 0; vy = 0; idle = 0; p.dip = 1; kid.bounce(.14); tone(200 + p.i * 14, 130, 0, .09, 'sine', .18);
    if (p.i > far) { far = p.i; snd.star(); if (p.t === 'flag') { snd.yay(); burst(sc, p.x, p.y + 2, p.z, undefined, 30, 6); kid.pose = 'cheer'; setTimeout(() => kid.pose === 'cheer' && ph === 'hop' && (kid.pose = 'stand'), 900); talk(['깃발에 왔다! 잘했어!', '와! 벌써 두 번째 깃발이야!', '거의 다 왔어! 힘내!'][PL.filter(q => q.t === 'flag' && q.i && q.i <= far).length - 1]) } flags() }
    if (p.t === 'mush') { back0 = p.i; vy = 14.6; air = 1; on = null; coy = 0; p.dip = 1.6; tone(260, 1100, 0, .3, 'sine', .2); kid.feel('wow', 1); say('통통!') } if (p.t === 'top') ride0();
  };
  const ride0 = () => { ph = 'get'; t = 0; jb.hidden = true; from = k.clone(); kid.pose = 'stand'; snd.yay(); talk('꼭대기다! 튜브를 타고 내려가자!') };
  const fall = () => { ph = 'up'; t = 0; const p = PL[back0]; falls[far] = (falls[far] || 0) + 1; snd.water(); burst(sc, k.x, k.y + .4, k.z, ['#8fe3ff', '#cdeeff', '#fff'], 22, 6); from = k.clone(); kid.pose = 'sit'; kid.feel('wow', 1.4); bub.visible = true; say(falls[far] > 2 ? '괜찮아! 발판을 더 크게 해 줄게!' : pick(['괜찮아! 다시 해 보자!', '앗, 퐁당! 다시 뛰어 보자!'])); if (falls[far] > 2) { const n = PL[p.i + 1]; if (n && !n.big) { n.big = 1; n.g.scale.set(1.4, 1, 1.4) } } };
  let back0 = 0; const rad = p => p.r * (p.big ? 1.4 : 1);
  m.cam = asp => { if (!cm) return [6, 7, 19, 4, 1, 0]; return cm }; const look2 = (dt, asp) => {
    if (ph === 'slide' || ph === 'fly') { slideAt(u); const b = ph === 'fly' ? qd.set(0, 0, -1) : qd; const h = Math.hypot(b.x, b.z) || 1, x = b.x / h, z = b.z / h; cm = [k.x - x * 9, k.y + 5.2, k.z - z * 9, k.x + x * 5, k.y + .2, k.z + z * 5] }
    else if (ph === 'sea') cm = [k.x + 7, 4.4, k.z + 11.5, k.x, .4, k.z]; else { const d = asp > 1 ? 1 : 1.5, y = ph === 'up' ? PL[back0].y : on ? on.y : Math.max(k.y, PL[back0].y); cm = [k.x + 3.4, y + 7.6 * d, k.z * .4 + 16.5 * d, k.x + 3.2, y + 1.1, -.5] }
  };
  m.step = dt => {
    t += dt; for (const p of PL) { const ox = p.x, oy = p.y, oz = p.z; if (p.t === 'side') p.z = p.z0 + Math.sin(now * .9) * p.w; if (p.t === 'lift') p.y = p.y0 + Math.sin(now * 1.1) * p.w; if (p.t === 'cloud') p.y = p.y0 + Math.sin(now * 1.4 + p.i) * .1; p.dip = Math.max(0, p.dip - dt * 3); p.g.position.set(p.x, p.y - Math.sin(p.dip * 3.14) * .16, p.z); if (on === p && ph === 'hop') { k.x += p.x - ox; k.z += p.z - oz; k.y = p.y } }
    for (const s of gold) s.rotation.y += dt * 2.4; const next = PL[Math.min((on ? on.i : back0) + 1, 16)]; ring.visible = arrow.visible = ph === 'hop'; ring.position.set(next.x, next.y + .1, next.z); ring.scale.setScalar(rad(next) * (.9 + Math.sin(now * 5) * .08)); arrow.position.set(next.x, next.y + 3 + Math.sin(now * 5) * .25, next.z); let sp = 0;
    if (ph === 'hop') {
      want -= dt; const mx = JOY.on ? JOY.x * JOY.m : 0, mz = JOY.on ? JOY.y * JOY.m : 0, mv = Math.hypot(mx, mz); if (mv > .1) { hd += angle(Math.atan2(mx, mz) - hd) * Math.min(1, dt * 12); idle = 0 }
      if (on) { // 발판 위: 끝에서는 멈추고, 점프해야만 떠난다
        back0 = on.i; vx = mx * 5.6; vz = mz * 5.6; k.x += vx * dt; k.z += vz * dt; const dx = k.x - on.x, dz = k.z - on.z, d = Math.hypot(dx, dz), R = rad(on) - .15; if (d > R) { k.x = on.x + dx / d * R; k.z = on.z + dz / d * R } sp = mv > .1 ? 5.6 * mv : 0;
        if (want > 0) { want = 0; vy = 10.2; air = 1; on.dip = .6; on = null; hopTone(); kid.bounce(-.12) } else if ((idle += dt) > 7) { idle = -4; talk(far ? '빨간 화살표 쪽으로 밀면서 점프 단추를 눌러 봐!' : '화면을 밀면서 점프 단추를 누르면 멀리 뛰어!') }
      } else { // 공중: 가려는 쪽에 발판이 있으면 살짝 도와준다
        vy -= 24 * dt; let ax = mx * 5.9, az = mz * 5.9; const l = PL[back0 + 1], tg = mv > .1 || PL[back0].t === 'mush' ? PL.filter(p => Math.abs(p.i - back0) < 2 && (p === l || p.i === back0 || p.i === back0 - 1)).map(p => [((p.x - k.x) * mx + (p.z - k.z) * mz) / (Math.hypot(p.x - k.x, p.z - k.z) || 1), p]).filter(q => q[1].i !== back0 && (q[0] > mv * .55 || (PL[back0].t === 'mush' && q[1] === l))).sort((a, b) => b[0] - a[0])[0]?.[1] : null;
        if (tg) { const dx = tg.x - k.x, dz = tg.z - k.z, d = Math.hypot(dx, dz) || 1, q = PL[back0].t === 'mush' ? 4.6 : 5.9 * Math.max(mv, .6), s = Math.min(1, d / 1.2); ax = lerp(ax, dx / d * q * s, .75); az = lerp(az, dz / d * q * s, .75) } const q = Math.min(1, dt * 9); vx = lerp(vx, ax, q); vz = lerp(vz, az, q); const y0 = k.y; k.x += vx * dt; k.y += vy * dt; k.z += vz * dt; kid.pose = vy > 0 ? 'cheer' : 'stand';
        if (vy <= 0) for (const p of PL) if (y0 >= p.y - .35 && k.y <= p.y + .02 && Math.hypot(k.x - p.x, k.z - p.z) < rad(p) + .25) { k.y = p.y; kid.pose = 'stand'; land(p); break } if (!on && ph === 'hop' && k.y < Math.max(SEAY, PL[back0].y - 5)) fall();
      } kid.g.rotation.y = hd;
    } else if (ph === 'up') { const p = PL[back0], q = Math.min(1, t / 1.15), e = q * q * (3 - 2 * q); k.set(lerp(from.x, p.x, e), lerp(from.y, p.y + 1.2, e) + Math.sin(e * 3.14) * 1.6, lerp(from.z, p.z, e)); bub.position.set(k.x, k.y + 1.2, k.z); if (q >= 1) { ph = 'hop'; bub.visible = false; snd.bubble(); burst(sc, k.x, k.y + 1.2, k.z, ['#cdeeff', '#fff'], 14, 4); kid.pose = 'stand'; on = null; vy = -1; vx = vz = 0; air = 1 } }
    else if (ph === 'get') { const q = clamp((t - .9) / .9, 0, 1); k.set(lerp(from.x, 72.3, q), lerp(from.y, 11.45, q) + Math.sin(q * 3.14) * 1.1, lerp(from.z, -.4, q)); kid.g.rotation.y = 1.57; if (q > .6) kid.pose = 'sit'; if (t > 2.2) { ph = 'slide'; t = 0; u = 0; v = 3; info('별 0 / 10'); snd.water(); talk('슈우웅! 밀어서 별을 모아 봐!') } }
    else if (ph === 'slide') {
      v = lerp(v, 13, Math.min(1, dt * .7)); const u0 = u; u += v * dt / SLC.L; slideAt(u0); const d0x = qd.x, d0z = qd.z; slideAt(u); const turn = (d0z * qd.x - d0x * qd.z) / Math.max(dt, .001); av += (-(JOY.on ? JOY.x : 0) * 9 - turn * 1.5 - Math.sin(a) * 6 - av * 2.6) * dt; a = clamp(a + av * dt, -1.15, 1.15);
      k.copy(qp).addScaledVector(qr, Math.sin(a) * 1.25).addScaledVector(qu, R1 - Math.cos(a) * 1.45 - .3); tube.position.copy(k); kid.g.rotation.order = 'YXZ'; kid.g.rotation.set(-Math.asin(clamp(qd.y, -1, 1)), Math.atan2(qd.x, qd.z), a * .7); tube.rotation.copy(kid.g.rotation); k.addScaledVector(qu, .05); kid.pose = 'sit';
      for (const s of gold) if (s.visible && Math.abs(s.u - u) * SLC.L < 1.5 && Math.abs(s.a - a) < .62) { s.visible = false; got++; info(`별 ${got} / 10`); snd.star(); burst(sc, s.position.x, s.position.y, s.position.z, ['#ffd93b', '#fff3b8'], 12, 4) } if (t > .25) { t = 0; noise(0, .35, 1500, .07, 900); burst(sc, k.x - qd.x, k.y + .2, k.z - qd.z, ['#cdeeff', '#fff'], 5, 2.5) } if (u >= 1) { ph = 'fly'; vx = qd.x * 10; vz = qd.z * 10; vy = 6.5; kid.feel('wow', 1.5); tone(300, 900, 0, .5, 'sine', .14) }
    } else if (ph === 'fly') { vy -= 15 * dt; k.x += vx * dt; k.y += vy * dt; k.z += vz * dt; tube.position.copy(k); kid.pose = 'sit'; if (k.y < SEAY + .1) splash() }
    else if (ph === 'sea') { k.y = SEAY - .05 + Math.sin(now * 2.2) * .1; kid.g.rotation.set(0, lerp(kid.g.rotation.y, .5, Math.min(1, dt * 2)), Math.sin(now * 1.7) * .06); tube.position.copy(k); tube.rotation.copy(kid.g.rotation); k.z = lerp(k.z, m.sz, Math.min(1, dt)) }
    const und = PL.filter(p => p.y <= k.y + .3 && Math.hypot(k.x - p.x, k.z - p.z) < rad(p)).sort((a, b) => b.y - a.y)[0]; shade.visible = !!und && (ph === 'hop' || ph === 'up'); if (und) { shade.position.set(k.x, und.y + .06, k.z); shade.scale.setScalar(clamp(1.1 - (k.y - und.y) * .12, .5, 1.1)) } look2(dt, cam.aspect); m.sp = sp;
    const L = m.light; if (L) { L.position.set(k.x + L.off[0], k.y + L.off[1], k.z + L.off[2]); L.target.position.set(k.x, k.y, k.z) }
  };
  const splash = () => {
    ph = 'sea'; m.sz = k.z - 2.5; snd.water(); noise(0, .9, 900, .3, 300); for (let i = 0; i < 4; i++) setTimeout(() => MINI === m && burst(sc, k.x + rnd(-1, 1), SEAY + .5, k.z + rnd(-1, 1), ['#8fe3ff', '#cdeeff', '#fff'], 30, 10 - i * 1.5), i * 90); kid.feel('joy', 4);
    setTimeout(() => { if (MINI !== m || ph !== 'sea') return; const first = !S.park.day.includes('hop'), n = first ? 3 : 1; if (first) { S.park.day.push('hop'); save('park', S.park) } snd.yay(); stars(n); talk(first ? '풍덩! 끝까지 해냈다! 별 세 개!' : '풍덩! 또 해냈다! 별 한 개!'); pkStamp('hop') }, 900);
    setTimeout(() => { if (MINI !== m || ph !== 'sea') return; $('minibar').innerHTML = `<button data-hop="1" class="ok want" aria-label="한 번 더">${ico('again')}</button>`; $('minibar').hidden = false }, 4200);
  };
  m.nm = HOPM; m.net = () => ({ x: k.x, y: k.y, z: k.z, h: ph === 'slide' ? Math.atan2(qd.x, qd.z) : kid.g.rotation.y, r: ph === 'slide' || ph === 'fly' || ph === 'sea' ? 31 : 0 });
  m.peek = () => ({ ph, far, on: on?.i, back0, x: k.x, y: k.y, z: k.z, u, got, next: PL[Math.min(back0 + 1, 16)] }); m.air = 'park'; openMini(m);
};
BIG.hop = ['점프 놀이', '#c9eefc', hopPic, () => openHop(), 1]; // 놀이공원 안에서 연다
BIG.park = ['놀이공원', '#ffe1ef', () => mk(g => { const w = TOWNS.park.mk(); g.add(w) }), () => townAt(P.x, P.z) === 'park' ? talk('여기가 놀이공원이야!') : goTown('park')];
})();
