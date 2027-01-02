// 마을 볼거리에서 진짜로 해 보는 것: 오리 밥 주기, 시계 돌리기, 꽃에 물 주기, 풍차 돌리기, 등대로 배 찾기, 화산 깨우기
(() => {
share({ openDucks, openClock, openBloom, openMill, openLight, openVolcano });
const later = (m, s, f) => setTimeout(() => MINI === m && !m.busy() && f(), s * 1000), info = t => { $('mini-info').textContent = t };

/* ---------- 오리 연못: 물 위를 누르면 빵 조각이 날아가고, 가까운 오리가 헤엄쳐 와서 먹는다 ---------- */
function openDucks(X, Z, q, l) {
  const EYE = [X + 5.9, 2, Z, X - .4, .1, Z, 58], m = { home: [X + 5.4, Z, '오리야, 또 올게!'], eye: EYE }, bread = [], D = l.map((d, i) => ({ d, x: d.position.x, z: d.position.z, a: i * 1.6, v: 0, hop: 0, busy: null })), ring = add(V.sc, torus(.5, .05), mat('#fff', { transparent: true, opacity: .7 }), 0, -9, 0, { r: [1.57, 0, 0], flat: 1 }); let ate = 0, t = 0, idle = 0, rt = 9; q.held = 1;
  const show = () => info(`오리 밥 주기 ${ate} / 8`), hint = () => { showHow([[X + .6, .2, Z - .8]], 2); say('물 위를 콕 누르면 빵을 던져 줄 수 있어!') };
  m.start = () => { kid.g.visible = false; show(); later(m, .9, hint) }; m.stop = () => { q.held = 0; bread.forEach(b => V.sc.remove(b.g)); V.sc.remove(ring) };
  m.down = () => { if (m.busy() || ate >= 8 || bread.length > 4) return; const h = groundHit(.15); if (!h) return; idle = 0; let x = h[0] - X, z = h[1] - Z; const r = Math.hypot(x, z); if (r > 3.1) { x *= 3.1 / r; z *= 3.1 / r } const g = add(V.sc, ball(.13, 10), '#e2a35c', EYE[0] - .8, 1.4, Z, { s: [1.3, .8, 1], flat: 1 }); bread.push({ g, x, z, t: 0 }); noise(0, .15, 1600, .08, 2600); tone(500, 900, 0, .2, 'sine', .06) };
  m.step = dt => {
    t += dt; if (rt < 1) { rt += dt; ring.scale.setScalar(.4 + rt * 2); ring.material.opacity = .7 * (1 - rt); if (rt >= 1) ring.position.y = -9 }
    for (const b of bread) { b.t += dt * 1.7; const k = Math.min(1, b.t); b.g.position.set(lerp(EYE[0] - .8, X + b.x, k), lerp(1.4, .2, k) + Math.sin(k * 3.14) * 1.3 + (k === 1 ? Math.sin(t * 4) * .03 : 0), lerp(Z, Z + b.z, k)); if (k === 1 && !b.in) { b.in = 1; rt = 0; ring.position.set(X + b.x, .16, Z + b.z); noise(0, .18, 1500, .14, 600); tone(700, 300, 0, .1, 'sine', .1); burst(V.sc, X + b.x, .2, Z + b.z, ['#8fe3ff', '#fff'], 7, 3) } }
    for (const o of D) {
      if (o.busy && !bread.includes(o.busy)) o.busy = null; if (!o.busy) { const f = bread.filter(b => b.in && !D.some(e => e.busy === b)).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; if (f && !D.some(e => !e.busy && Math.hypot(f.x - e.x, f.z - e.z) < Math.hypot(f.x - o.x, f.z - o.z) - .01)) o.busy = f }
      let tx, tz, sp; if (o.busy) { tx = o.busy.x; tz = o.busy.z; sp = 2.6 } else { const a = t * .25 + o.a; tx = Math.cos(a) * 2.2; tz = Math.sin(a) * 2.2; sp = .7 } const dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz);
      if (o.busy && d < .5) { V.sc.remove(o.busy.g); bread.splice(bread.indexOf(o.busy), 1); o.busy = null; o.hop = 1; ate++; show(); tone(430, 300, 0, .13, 'square', .07); tone(430, 300, .16, .13, 'square', .07); snd.star(); burst(V.sc, X + o.x, 1, Z + o.z, ['#ff5a80', '#ff9cc6'], 7, 3); if (ate === 1) talk('꽥꽥! 오리가 냠냠 먹었다!'); else if (ate === 8) later(m, 1, () => m.party({ text: '꽥꽥! 오리 가족이 배불리 먹었다!', at: [X + 5.3, Z], a: 1.57, tick: k => D.forEach((o, i) => { o.d.position.y = .1 + Math.abs(Math.sin(now * 8 + i)) * .5 }), then: () => { ate = 0; show(); m.eye = EYE } })) }
      if (d > .1) { o.v = lerp(o.v, Math.min(sp, d * 3), Math.min(1, dt * 3)); o.x += dx / d * o.v * dt; o.z += dz / d * o.v * dt; o.d.rotation.y += angle(Math.atan2(dx, dz) - o.d.rotation.y) * Math.min(1, dt * 5) }
      for (const e of D) if (e !== o) { const ax = o.x - e.x, az = o.z - e.z, r = Math.hypot(ax, az) || .1; if (r < .8) { o.x += ax / r * (.8 - r) * .5; o.z += az / r * (.8 - r) * .5 } } o.hop = Math.max(0, o.hop - dt * 1.6); o.d.position.set(o.x, .1 + Math.sin(t * 2 + o.a) * .03 + Math.abs(Math.sin(o.hop * 6.28)) * .35, o.z); o.d.rotation.x = Math.sin(t * 2.4 + o.a) * .04;
    } if ((idle += dt) > 7 && !bread.length && ate < 8) { idle = 0; hint() }
  };
  eyeMini(m, 'rain');
}

/* ---------- 시계탑: 바늘을 손가락으로 돌려 말한 시각을 맞추면 종이 그만큼 울린다 ---------- */
const HN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'];
function openClock(x, z, { hh, mh, hold, ring }) {
  const Y = 8.8, m = { home: [x, z + 3.6, '시계탑아, 또 만나자!'], eye: [x, Y, z + 7, x, Y, z, 44] }; let h = new Date().getHours() % 12 || 12, want = 0, n = 0, held = false, last = 0, done = 0, left = 0, bt = 0, miss = 0, idle = 0, tk = 0; hold(true);
  const spot = k => [x + Math.sin(k * .5236) * .8, Y + Math.cos(k * .5236) * .8, z + 1.5], ask = () => { let k; do k = n < 2 ? 1 + Math.random() * 6 | 0 : 1 + Math.random() * 12 | 0; while (k === want || k === Math.round(h)); want = k; done = 0; miss = 0; idle = 0; info(`시계 돌리기 ${n} / 3`); $('numq').hidden = false; $('numq').innerHTML = `<b>${want}</b>`; talk(`빨간 바늘을 ${HN[want]} 시로 돌려 봐!`) }, hint = () => { const a = h, d = ((want - a + 18) % 12) - 6; showHow([0, .33, .66, 1].map(k => spot(a + d * k)), 2) };
  const fing = () => { const c = onScreen(x, Y, z + 1.4), f = fingerAt(); return Math.atan2(f[0] - c[0], f[1] - c[1]) / .5236 };
  m.start = () => { kid.g.visible = false; h = Math.round(h) || 12; say('시계탑 꼭대기까지 올라왔다!'); ask(); later(m, 2.2, hint) }; m.stop = () => { hold(false); $('numq').hidden = true; $('numq').innerHTML = '' };
  m.down = () => { if (m.busy() || done) return; held = true; last = fing(); idle = 0; snd.tap() }; m.move = () => { if (!held || done) return; const f = fing(), d = ((f - last + 18) % 12 + 12) % 12 - 6; last = f; h = ((h + d) % 12 + 12) % 12; tk += Math.abs(d); if (tk > .2) { tk = 0; tone(1500, 1200, 0, .03, 'square', .05) } };
  const drop = () => { held = false; h = Math.round(h) % 12 || 12; snd.tap(); if (h === want) { done = 1; left = want; bt = .5; snd.star(); ring() } else if (++miss > 1) hint(); else say('조금만 더 돌려 봐!') };
  m.step = dt => {
    if (held && pid === null) drop(); hh.rotation.z = -h * .5236; mh.rotation.z = -(h % 1) * 6.283; hh.scale.setScalar(held ? 1.12 : 1);
    if (done === 1 && (bt -= dt) < 0) { if (left) { bt = .85; ring(); const k = want - left + 1; tone(392, 388, 0, 1.1, 'triangle', .22); tone(784, 778, 0, .7, 'sine', .1); tone(1176, 1170, 0, .35, 'sine', .05); say(['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘'][k] + '!'); burst(V.sc, x + rnd(-2, 2), Y + 2, z + 2, ['#ffd93b', '#fff3b8'], 6, 3); left-- } else { done = 2; n++; info(`시계 돌리기 ${n} / 3`); talk(`댕댕댕! ${HN[want]} 시가 됐다!`); later(m, 2, () => { if (n < 3) ask(); else { $('numq').hidden = true; m.party({ text: '시계를 세 번이나 맞췄다!', at: [x, z + 4.6], then: () => { n = 0; m.eye = [x, Y, z + 7, x, Y, z, 44]; ask() } }) } }) } }
    if (!held && !done && (idle += dt) > 9) { idle = 0; hint(); say(`빨간 바늘을 ${HN[want]} 시로 돌려 봐!`) }
  };
  eyeMini(m, 'rain');
}

/* ---------- 무지개 꽃밭: 물뿌리개로 물을 준 자리의 봉오리만 쑥쑥 자라 핀다 ---------- */
function openBloom(x, z, { n, put, col, grow, wave }) {
  const EYE = [x, 3.1, z + 7.6, x, .2, z - .4, 62], m = { home: [x + 1.5, z + 5.7, '꽃들아, 안녕!'], eye: EYE }, g = new Float32Array(n).fill(.34), w = new Float32Array(n), at = Array.from({ length: n }, (_, i) => [x - 5.3 + i % 12 * .96 + (i / 12 | 0) % 2 * .2, z - 3.3 + (i / 12 | 0) * 1.1]), can = grp(V.sc, x, 2, z + 2), c = grp(can); let down = false, p = [x, z], idle = 0, done = 0, st = 0, seen = 0;
  add(c, cyl(.34, .38, .62, 20), '#3f9df5'); add(c, torus(.28, .05, 3.6), '#ffd93b', .36, .05, 0, { r: [0, 0, -1.8] }); add(c, cyl(.05, .08, .75, 10), '#3f9df5', -.58, .06, 0, { r: [0, 0, 1] }); add(c, cyl(.17, .08, .12, 14), '#ffd93b', -.9, .26, 0, { r: [0, 0, 1] });
  const rain = sprayM(V.sc, [[0, 0, 90, .5]]); rain.m.visible = false; const open = () => g.reduce((a, v) => a + (v > .9), 0), show = () => info('꽃 피우기'), help = rubHelp(m, { part: () => open() / (n * .9), left: () => at.filter((_, i) => g[i] <= .9 && w[i] < .5).filter((_, i, l) => i % Math.ceil(l.length / 4) === 0).map(([a, b]) => [a, .9, b]), c: '#ff8fb8' }), hint = () => { showHow([[x - 3.5, .4, z + 1], [x, .4, z], [x + 3.5, .4, z + 1]], 2); say('손가락으로 쓱쓱 문질러서 꽃에 물을 주자!') };
  m.start = () => { kid.g.visible = false; grow(g); show(); later(m, .9, hint) }; m.stop = () => { help(0); grow(null); V.sc.remove(can, rain.m); rain.m.geometry.dispose() };
  const aim = () => { const h = groundHit(.3); if (h) p = [clamp(h[0], x - 5.8, x + 5.8), clamp(h[1], z - 3.9, z + 3.9)] }; m.down = () => { if (m.busy() || done) return; down = true; idle = 0; aim() }; m.move = () => down && aim();
  m.step = dt => {
    if (down && pid === null) down = false; can.position.lerp(v3.set(p[0] + .9, 1.9, p[1]), Math.min(1, dt * 12)); c.rotation.z = lerp(c.rotation.z, down ? .65 : .1, Math.min(1, dt * 9)); rain.m.visible = down; rain.m.position.set(can.position.x - .85, .4, can.position.z); rain.h[0] = 1.1; rain.step(dt * 1.6);
    if (down) { if ((st -= dt) < 0) { st = .2; noise(0, .28, 2300, .07, 1400) } for (let i = 0; i < n; i++) { const d = Math.hypot(at[i][0] - p[0], at[i][1] - p[1]); if (d < 1.35) w[i] = Math.min(1, w[i] + dt * 3.2) } }
    let moved = 0; for (let i = 0; i < n; i++) if (w[i] > .12 && g[i] < 1) { const o = g[i]; g[i] = Math.min(1, o + dt * 1.5 * w[i]); moved = 1; if (o < .9 && g[i] >= .9) { const r = i / 12 | 0; tone(523.25 * 2 ** ([0, 2, 4, 5, 7, 9, 11][6 - r] / 12), 523.25 * 2 ** ([0, 2, 4, 5, 7, 9, 11][6 - r] / 12), 0, .18, 'triangle', .07); if (Math.random() < .35) burst(V.sc, at[i][0], .9, at[i][1], [col[r], '#fff'], 4, 3) } } if (moved) { put(0); show() }
    const k = open(); if (k > n / 2 && !seen) { seen = 1; say('꽃이 반이나 피었다! 조금만 더!') } if (!done && k >= n * .9) { done = 1; down = false; for (let i = 0; i < n; i++) g[i] = 1; put(0); show(); wave(); later(m, .8, () => m.party({ text: '빨강, 주황, 노랑, 초록! 무지개 꽃이 활짝 피었다!', at: [x, z + 5.4], tick: () => wave(), then: () => { g.fill(.34); w.fill(0); done = seen = 0; put(0); show(); m.eye = EYE } })) }
    help(dt, !done && !m.busy()); if (!down && !done && (idle += dt) > 7) { idle = 0; hint() }
  };
  eyeMini(m, 'rain');
}

/* ---------- 풍차: 손가락을 빙글빙글 돌린 만큼 날개가 돌고, 밀가루 자루가 하나씩 찬다 ---------- */
function openMill(x, z, w, turn) {
  const Y = 7.3, EYE = [x, 2.2, z + 13.5, x, 5.3, z, 60], m = { home: [x, z + 5, '풍차야, 또 만나자!'], eye: EYE }, sacks = [0, 1, 2].map(i => { const g = grp(V.sc, x + 2.6 + i * 1.15, 0, z + 4.6 - i * .35); add(g, ball(.55, 16), '#fff3dc', 0, .5, 0, { s: [1, 1.05, .85] }); add(g, cyl(.2, .34, .3, 14), '#fff3dc', 0, 1.1); add(g, torus(.22, .05), '#ff7a59', 0, 1, 0, { r: [1.57, 0, 0] }); g.scale.setScalar(.01); return g }); let v = .5, f = 0, held = false, last = 0, idle = 0, n = 0, wt = 0, done = 0;
  const fing = () => { const c = onScreen(x, Y, z + 2.5), q = fingerAt(); return Math.atan2(q[0] - c[0], q[1] - c[1]) }, hint = () => { showHow([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [x + Math.sin(i * .785) * 2.9, Y + Math.cos(i * .785) * 2.9, z + 2.6]), 2); say('손가락으로 빙글빙글 돌려 봐!') }, show = () => info(`밀가루 만들기 ${n} / 3`);
  m.start = () => { kid.g.visible = false; show(); later(m, .9, hint) }; m.stop = () => { sacks.forEach(s => V.sc.remove(s)); turn(.5) }; m.down = () => { if (m.busy() || done) return; held = true; last = fing(); idle = 0; v = Math.min(9, v + .5) }; m.move = () => { if (!held) return; const a = fing(), d = angle(a - last); last = a; v = Math.min(9, v + Math.abs(d) * .55) };
  m.step = dt => {
    if (held && pid === null) held = false; v = Math.max(.5, v - dt * (held ? .9 : 1.6)); turn(v); if (v > 1.5 && (wt -= dt) < 0) { wt = .7 - v * .05; noise(0, .5, 300 + v * 90, .03 + v * .012, 700 + v * 120) }
    if (!done) { f += Math.max(0, v - 1.2) * dt * .035; gauge(f * 3 - n, '#ffd27a'); sacks.forEach((s, i) => s.scale.setScalar(clamp(f * 3 - i, .01, 1))); if (f * 3 >= n + 1) { jelly(sacks[n]); n++; show(); snd.star(); burst(V.sc, x + 2.6 + n, 1.2, z + 4.6, ['#fff', '#fff3dc'], 16, 4); say(['한 자루!', '두 자루!', '세 자루!'][n - 1]); if (n === 3) { done = 1; later(m, 1, () => m.party({ text: '풍차가 쌩쌩! 밀가루가 세 자루나 생겼다!', at: [x + .6, z + 6], tick: () => { turn(6); if (Math.random() < .2) burst(V.sc, x + rnd(-4, 4), 8, z + 3, ['#ff9cc6', '#ffe27a', '#9be0c4', '#8fd0ff', '#fff'], 3, 2, 2) }, then: () => { f = n = done = 0; v = .5; show(); m.eye = EYE } })) } } }
    if (v > 6 && !m.fast) { m.fast = 1; say('쌩쌩 돈다! 더 빨리!') } if (!held && !done && (idle += dt) > 7) { idle = 0; hint() }
  };
  eyeMini(m, 'sun');
}

/* ---------- 등대: 밤바다에서 길을 잃은 배를 불빛으로 비춰 집으로 데려온다 ---------- */
function openLight(x, z, lit) {
  const TY = 9.6, SY = -1, EYE = [x + 2.4, 10.9, z, x + 30, 1.5, z, 62], m = { home: [x, z + 4, '등대야, 잘 자!'], eye: EYE }, was = weather, boats = [[23, -15], [36, 7], [28, 17], [42, -9]].map(([a, b], i) => { const o = makeBoat(); o.g.position.set(x + a, SY + .75, z + b); o.g.rotation.y = i * 1.7; o.g.scale.setScalar(1.15); V.sc.add(o.g); return { o, x: x + a, z: z + b, t: 0, home: 0 } });
  const bm = new T.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: .13, depthWrite: false, fog: false }), beam = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 32, 1, true), bm), sm = new T.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .34, depthWrite: false, fog: false }), disc = new T.Mesh(new T.CircleGeometry(4.6, 40).rotateX(-Math.PI / 2), sm); beam.raycast = disc.raycast = () => { }; beam.frustumCulled = false; const bp = beam.geometry.attributes.position, top = Array.from({ length: bp.count }, (_, i) => bp.getY(i) > 0), ca = Array.from({ length: bp.count }, (_, i) => [bp.getX(i), bp.getZ(i)]); let p = [x + 26, z], q = [...p], n = 0, idle = 0, done = 0; // 불빛은 아이 발아래 창에서 나와 물 위의 동그라미에 딱 맞게 닿는다
  const from = [x + 4.2, TY - 1.2, z];
  const show = () => info(`배 찾기 ${n} / 4`), hint = () => { showHow([[x + 26, SY, z + 4], [x + 27, SY, z], [x + 23, SY, z - 14]], 2); say('손가락을 밀어서 불빛으로 배를 찾아 봐!') };
  m.start = () => { kid.g.visible = false; WX.hold = nowS() + 300000; setWeather('night'); V.sc.add(beam, disc); show(); talk('깜깜한 밤이야! 배들이 길을 잃었대!'); later(m, 2.6, hint) }; m.stop = () => { V.sc.remove(beam, disc); boats.forEach(b => V.sc.remove(b.o.g)); beam.geometry.dispose(); disc.geometry.dispose(); bm.dispose(); sm.dispose(); WX.hold = nowS() + 20000; setWeather(was); lit() };
  m.down = m.move = () => { if (m.busy() || done) return; const h = groundHit(SY); idle = 0; if (!h) return; const a = clamp(Math.atan2(h[1] - z, h[0] - x), -.85, .85), d = clamp(Math.hypot(h[0] - x, h[1] - z), 14, 50); p = [x + Math.cos(a) * d, z + Math.sin(a) * d] };
  m.step = dt => {
    q = q.map((v, i) => lerp(v, p[i], Math.min(1, dt * 6))); disc.position.set(q[0], SY + .12, q[1]); ca.forEach(([a, b], i) => top[i] ? bp.setXYZ(i, from[0], from[1] + a * .25, from[2] + b * .25) : bp.setXYZ(i, q[0] + a * 4.6, SY + .12, q[1] + b * 4.6)); bp.needsUpdate = true;
    boats.forEach((b, i) => { b.o.step(dt, b.home === 1 ? 5 : 0); if (!b.home) { const on = Math.hypot(b.x - q[0], b.z - q[1]) < 4.6; if (on && !b.t) tone(600, 900, 0, .15, 'triangle', .12); b.t = on ? b.t + dt : Math.max(0, b.t - dt); if (b.t > .9) { b.home = 1; n++; show(); snd.star(); for (const k of [0, .35]) tone(196, 192, k, .3, 'sawtooth', .07); burst(V.sc, b.x, 3.5, b.z, ['#ffd93b', '#fff3b8'], 20, 5); say(['뿌우! 배 한 척을 찾았다!', '두 척!', '세 척! 잘 비춘다!', '네 척! 다 찾았다!'][n - 1]); if (n === 4) { done = 1; later(m, 3.4, () => m.party({ text: '배들이 모두 집으로 돌아왔다!', at: [x - .5, z + 4.6], tick: () => { }, then: () => { n = done = 0; p = [x + 30, z]; boats.forEach((b, j) => { b.home = b.t = 0; b.x = x + [26, 40, 24, 33][j]; b.z = z + [13, -12, -11, 6][j]; b.o.g.position.set(b.x, SY + .75, b.z) }); show(); m.eye = EYE } })) } } } else { const tx = x + 15, tz = z - 7 + i * 4.6, dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz); if (d > .4) { b.x += dx / d * Math.min(d, dt * 7); b.z += dz / d * Math.min(d, dt * 7); b.o.g.rotation.y += angle(Math.atan2(dx, dz) - b.o.g.rotation.y) * Math.min(1, dt * 3); b.o.g.position.set(b.x, SY + .75, b.z) } else b.home = 2 } });
    if (!done && (idle += dt) > 8) { idle = 0; hint() }
  };
  eyeMini(m, 'sun');
}

/* ---------- 화산: 쿵쿵 발을 구르면 땅이 울리고, 많이 구르면 펑 하고 터진다 ---------- */
function openVolcano(x, z) {
  const C = [x + 9, 1.6, z + 13.2], m = { home: [-40, -6, '화산아, 잘 자!'], eye: [...C, x, 8.6, z, 62] }, lava = sprayM(V.sc, [[x, z, 560, .9]], ['#ff5a1f', '#ffb52e']); lava.m.position.y = 10.8; lava.big = 2.6; let p = 0, t = 0, shake = 0, boom = 0, idle = 0, n = 0, foot = 0;
  const hint = () => { showHow([[x + 5.4, 1, z + 9]], 3); say('콕콕 빨리 눌러서 쿵쿵 발을 굴러 봐!') }; m.start = () => { kid.g.visible = false; info('화산 깨우기'); lava.h[0] = .3; later(m, .9, hint) }; m.stop = () => { V.sc.remove(lava.m); lava.m.geometry.dispose() };
  m.down = () => { if (m.busy() || boom) return; idle = 0; n++; foot = 1; p = Math.min(1, p + .085); shake = .18 + p * .25; tone(95 + p * 20, 45, 0, .22, 'sine', .4); noise(0, .14, 260, .3); burst(V.sc, C[0] - 1.4, .2, C[2] - 2.6, ['#c9a06c', '#e6c27c'], 6, 3); if (n === 4) say('우르르! 땅이 흔들린다!') };
  m.step = dt => {
    t += dt; shake = Math.max(boom ? .22 : 0, shake - dt * .9); foot = Math.max(0, foot - dt * 5); if (!boom) { p = Math.max(0, p - dt * .05); gauge(p, '#ff7a2e'); lava.h[0] = lerp(lava.h[0], .3 + p * 3.2, Math.min(1, dt * 4)); if (p > .6 && !m.warn) { m.warn = 1; say('부글부글! 이제 곧 터진다!') } if (p > .25 && Math.random() < dt * 3) noise(0, .5, 160, .12 + p * .15, 90); if (p > .96) { boom = 1; t = 0; gauge(); hideHow(); snd.roar(); noise(0, 2.4, 420, .4, 90); talk('펑! 화산이 터졌다! 우와아!') } if ((idle += dt) > 6) { idle = 0; hint() } }
    else { lava.h[0] = lerp(lava.h[0], t < 3.6 ? 13 : 1, Math.min(1, dt * 4)); lava.wide = lerp(lava.wide, 2.6, dt); if (t < 3.6 && Math.random() < dt * 9) burst(V.sc, x + rnd(-3, 3), rnd(13, 22), z + rnd(-1, 3), ['#ff5a1f', '#ffb01f', '#ffd93b'], 10, 9, 9); if (t > 4.4 && boom === 1) { boom = 2; m.party({ text: '화산을 깨웠다! 별님까지 놀랐겠다!', at: [-40, -5.4], then: () => { boom = p = n = 0; m.warn = 0; lava.wide = 1; m.eye = [...C, x, 8.6, z, 62] } }) } }
    lava.step(dt); if (!m.busy() && boom < 2) { const up = boom ? clamp(t, 0, 1) * 5 : p * 2; m.eye = [C[0] + rnd(-shake, shake), C[1] + rnd(-shake, shake) - foot * .12, C[2], x + rnd(-shake, shake), 8.6 + up, z, 62 + up * 1.5] }
  };
  eyeMini(m, 'dino');
}
})();
