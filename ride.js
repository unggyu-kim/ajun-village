// 놀이터에서 몸으로 노는 것: 미끄럼틀 기어올라 내려오기, 그네 타고 별 따기, 로봇 춤 따라 하기, 축구공 차기
(() => {
share({ openSlide, openSwing, openDance, openKick });
const pants = () => (PANTS[S.wear.pants] || [0, '#3c5a9e'])[1], shoe = () => (SHOES[S.wear.shoes] || [0, '#e8482c'])[1];
const feetM = p => { const g = grp(p); for (const s of [-1, 1]) { add(g, capsule(.13, .55), pants(), s * .19, 0, .35, { r: [1.5, 0, 0], flat: 1 }); add(g, ball(.17, 14), shoe(), s * .19, .06, .8, { s: [.85, 1.05, 1.1], flat: 1 }) } return g };

/* ---------- 미끄럼틀: 한 칸씩 콕콕 눌러 올라가고, 꼭대기에서 마을을 내려다본 다음 슈웅 ---------- */
function openSlide() {
  const [X, D] = [SQ.yard[0] - 2, SQ.yard[1] - 6], m = { home: [X, D + 11, '미끄럼틀 또 타자!'], eye: [X, 1.5, D + 1.6, X, 2.2, D + 4, 64] }; let phase = 'up', n = 0, y = 1.5, t = 0, v = 0, k = 0, rides = 0, idle = 0, feet = null; const N = 5, info = () => $('mini-info').textContent = phase === 'up' ? `올라가기 ${n} / ${N}` : '미끄럼틀';
  const hint = () => { showHow([[X, y + .5, D + 3.6]], 3); say('콕콕 눌러서 한 칸씩 올라가자!') };
  m.start = () => { place(X, D + 1.6, 0); kid.g.visible = false; feet = feetM(V.sc); feet.visible = false; info(); setTimeout(() => MINI === m && hint(), 900) }; m.stop = () => V.sc.remove(feet);
  m.down = () => {
    if (m.busy()) return; idle = 0; if (phase === 'up') { n++; info(); tone(300 + n * 70, 380 + n * 80, 0, .13, 'triangle', .2); noise(0, .06, 500, .18); if (n <= N) say(['하나!', '둘!', '셋!', '넷!', '다섯!'][n - 1]); if (n === N) { phase = 'top'; t = 0; info() } }
    else if (phase === 'top' && t > 1.2) { phase = 'go'; k = 0; v = .12; t = 0; hideHow(); say('출발! 슈우웅!'); tone(420, 1100, 0, .7); feet.visible = true }
  };
  m.step = dt => {
    t += dt; if (phase === 'up' || (phase === 'top' && t < 1)) { y = lerp(y, 1.5 + n * .5, Math.min(1, dt * 6)); const q = clamp(n / N, 0, 1), sway = Math.sin(y * 9) * .05; m.eye = [X + sway, y, D + lerp(1.6, 2.5, q), X + sway, y + lerp(.5, -.1, q), D + 5.5, 64]; if ((idle += dt) > 7 && phase === 'up') { idle = 0; hint() } }
    else if (phase === 'top') { if (!m.seen) { m.seen = 1; talk('우와, 높다! 마을이 다 보인다!'); setTimeout(() => MINI === m && phase === 'top' && (say('준비됐으면 콕 눌러! 슈웅 내려가자!'), showHow([[X, 2.2, D + 6.5]], 3)), 2600) } const a = Math.sin((t - 1) * .7) * .5; m.eye = [X, 4, D + 5.3, X + Math.sin(a) * 8, 2.6, D + 5.3 + Math.cos(a) * 8, 66] }
    else if (phase === 'go') { v += dt * (k < .92 ? 1.15 : -1); k = Math.min(1, k + v * dt); const z = D + lerp(4.9, 10.6, k), h = k < .86 ? lerp(2.55, .28, k / .86) : .28; m.eye = [X, h + 1.05, z - .5, X, h + .2 + k * .55, z + 3.2, 66 + Math.min(26, v * 24)]; feet.position.set(X, h + .25, z + .1); feet.rotation.x = k < .86 ? .5 : 0; if (Math.random() < dt * 14) noise(0, .2, 900 + v * 900, .07, 1500); if (k >= 1) { feet.visible = false; rides++; burst(V.sc, X, .4, D + 11, ['#e6c27c', '#fff3d6'], 20, 4); m.party({ text: '슈웅! 진짜 빠르다!', stars: 3, at: [X, D + 11.4], then: () => { phase = 'up'; n = 0; y = 1.5; k = v = 0; m.seen = 0; m.eye = [X, 1.5, D + 1.6, X, 2.2, D + 4, 64]; info(); idle = 4 } }) } }
  };
  eyeMini(m);
}

/* ---------- 그네: 앞으로 갈 때 누르면 더 높이. 하늘에 뜬 별을 발로 딴다 ---------- */
function openSwing() {
  const X = SQ.yard[0] + 1.9, Y = 3.8, Z = SQ.yard[1] - 1, L = 2.8, s = V.swings[0], m = { home: [X + .8, Z + 2.9, '그네 또 타자!'], eye: [X, 2, Z, X, 2, Z + 6, 66] }, got = [], ST = [.5, .78, 1.02]; let a = .25, w = 0, t = 0, idle = 0, pushes = 0, feet, star = [], done = 0; s.held = 1;
  const lay = () => { star.forEach(q => V.sc.remove(q)); star = ST.map((r, i) => { const g = add(V.sc, starGeo(.34, .14), glow('#ffd93b', .5), X, Y - Math.cos(r) * (L + .1) + .1, Z + Math.sin(r) * (L + .1) + 1, { flat: 1 }); return g }); got.length = 0; done = 0; $('mini-info').textContent = `별 따기 0 / 3` };
  const hint = () => { showHow([[X, 2.1, Z + 4]], 2); say('앞으로 갈 때 콕 눌러 봐! 더 높이 올라가!') };
  m.start = () => { kid.g.visible = false; feet = feetM(s); feet.position.set(0, -2.66, .05); lay(); setTimeout(() => MINI === m && hint(), 900) }; m.stop = () => { s.held = 0; s.remove(feet); star.forEach(q => V.sc.remove(q)) };
  m.down = () => { if (m.busy() || done) return; idle = 0; pushes++; const fwd = w < 0; w += fwd ? -.7 : .1; tone(fwd ? 420 : 260, fwd ? 680 : 280, 0, .14, 'triangle', .18); noise(0, .3, fwd ? 1200 : 600, .12); if (fwd && pushes % 3 === 1) say(pick(['영차!', '높이, 더 높이!', '잘한다!'])) };
  m.step = dt => {
    t += dt; const n = Math.ceil(dt / .012); for (let i = 0; i < n; i++) { w += -Math.sin(a) * 3.6 * dt / n; w *= 1 - .06 * dt / n; a += w * dt / n } if (Math.abs(a) > 1.25) { a = Math.sign(a) * 1.25; w *= .5 } s.rotation.x = a; // a가 음수면 앞(+z)으로 나간 것
    const f = -a, ex = Math.sin(f) * (L - 1.25), ey = Y - Math.cos(f) * (L - 1.25), q = f * .75; m.eye = [X, ey, Z + ex, X, ey + Math.sin(q) * 5 - .5, Z + ex + Math.cos(q) * 5, 70]; feet.rotation.x = clamp(w * .25, -.5, .6); m.cut = 1;
    star.forEach((g, i) => { if (got[i]) return; g.rotation.y = t * 2 + i; if (f > ST[i] - .06 && i === got.filter(Boolean).length) { got[i] = 1; g.visible = false; snd.star(); burst(V.sc, g.position.x, g.position.y, g.position.z, ['#ffd93b', '#fff3b8'], 18, 4); const k = got.filter(Boolean).length; $('mini-info').textContent = `별 따기 ${k} / 3`; say(['하나!', '둘!', '셋!'][k - 1]); if (k === 3) { done = 1; setTimeout(() => MINI === m && m.party({ text: '하늘까지 날았다! 별을 다 땄다!', at: [X + .8, Z + 3.2], then: () => { a = .25; w = 0; lay() } }), 1500) } } });
    if ((idle += dt) > 7 && !done) { idle = 0; hint() }
  };
  eyeMini(m);
}

/* ---------- 로봇 춤: 로봇이 보여 준 동작을 차례대로 따라 한다. 맞히면 하나씩 길어진다 ---------- */
const MOVES = { up: ['만세', '#ffe27a', 523], spin: ['빙글빙글', '#cdeeff', 659], jump: ['폴짝', '#dff5d8', 784], lean: ['갸우뚱', '#ffe1ef', 440] };
const pose1 = (k, t, g, arm) => { const e = Math.sin(Math.min(1, t / .75) * Math.PI); g.position.y = k === 'jump' ? e * 1.1 : 0; g.rotation.y = k === 'spin' ? Math.min(1, t / .75) * 6.283 : 0; g.rotation.z = k === 'lean' ? Math.sin(Math.min(1, t / .75) * 6.283) * .4 : 0; if (arm) arm(k === 'up' ? e : 0) };
const movePic = k => thumb('mv' + k, () => mk(g => { const r = makeRobot(); r.step(.01); if (k === 'up') r.arms.forEach(a => { a.rotation.x = -2.9 }); if (k === 'lean') r.g.rotation.z = -.4; if (k === 'jump') { r.g.position.y = .9; add(g, cyl(.9, .9, .06, 24), '#b9c6dc', 0, 0, 0); r.arms.forEach(a => { a.rotation.z = a.s * 1.2 }) } if (k === 'spin') { r.g.rotation.y = .9; add(g, torus(1.5, .1, 4.6), '#3f9df5', 0, .5, 0, { r: [1.57, 0, .6] }); add(g, cyl(.01, .3, .5, 12), '#3f9df5', 1.47, .5, -.55, { r: [1.57, 0, 0] }) } g.add(r.g) }));
let danceM = null;
function openDance(ro) {
  const RX = 11.5, RZ = 5, m = danceM = { home: [RX, 8.2, '또 같이 춤추자!'], eye: [RX - 1, 2.5, 13.4, RX - .1, 1.75, 5.5, 46], says: () => ro }; let seq = [], i = 0, phase = 'wait', t = 1.6, cur = null, ct = 0, level = 0, miss = 0; const KX = RX - 2.3, KZ = 7.6, ks = Object.keys(MOVES);
  const bar = on => { $('minibar').innerHTML = on ? ks.map(k => `<button data-mv="${k}" style="background:${MOVES[k][1]}"><img alt="" src="${movePic(k)}"><span>${MOVES[k][0]}</span></button>`).join('') : ''; $('minibar').hidden = !on }, info = () => $('mini-info').textContent = `로봇 춤 ${level} / 4`;
  const act1 = (k, who) => { cur = { k, who }; ct = 0; const f = MOVES[k][2]; tone(f, f, 0, .3, who ? 'triangle' : 'square', who ? .2 : .07); tone(f * 1.5, f * 1.5, .16, .3, 'triangle', .1); say(MOVES[k][0] + '!') };
  const show = () => { phase = 'show'; i = 0; t = .5; bar(0) };
  m.start = () => { kid.g.position.set(KX, 0, KZ); kid.g.rotation.set(0, .25, 0); kid.g.visible = true; seq = [pick(ks)]; info(); talk('삐리삐리! 내 춤을 잘 보고 따라 해 봐!'); t = 2.6 }; m.stop = () => { bar(0); ro.g.position.y = 0; ro.g.rotation.set(0, 0, 0); kid.g.position.y = 0; danceM = null };
  m.pick = k => { if (phase !== 'turn' || (cur && ct < .35)) return; act1(k, 1); if (k === seq[i]) { i++; miss = 0; if (i === seq.length) { phase = 'good'; t = 1.1; level++; info() } } else { miss++; phase = 'oops'; t = 1.4; snd.no() } };
  m.step = dt => {
    t -= dt; ct += dt; if (cur) { cur.who ? (pose1(cur.k, ct, kid.g), cur.k === 'up' ? kid.pose = ct < .7 ? 'lift' : 'stand' : 0) : pose1(cur.k, ct, ro.g, e => ro.arms.forEach(a => { if (e) a.rotation.x = -2.9 * e })); if (ct > .8) { const g = cur.who ? kid.g : ro.g; g.position.y = 0; g.rotation.set(0, cur.who ? .25 : 0, 0); cur = null } }
    if (phase === 'wait' && t < 0) show(); if (phase === 'show' && t < 0 && !cur) { if (i < seq.length) { act1(seq[i++], 0); t = 1.05 } else { phase = 'turn'; i = 0; bar(1); say('이제 네 차례야!'); t = 9 } }
    if (phase === 'turn' && t < 0) { say('로봇이 한 춤을 골라 봐!'); document.querySelector(`[data-mv="${seq[i]}"]`)?.classList.add('want'); t = 9 }
    if (phase === 'good' && t < 0) { snd.star(); if (level === 4) { bar(0); phase = 'end'; ro.dance = 5; m.party({ text: '로봇이랑 똑같이 췄다! 최고의 춤이야!', at: [KX + 1, KZ + .6], then: () => { seq = [pick(ks)]; level = 0; info(); kid.g.visible = true; kid.g.position.set(KX, 0, KZ); m.eye = [RX - 1, 2.5, 13.4, RX - .1, 1.75, 5.5, 46]; phase = 'wait'; t = 1 } }) } else { seq.push(pick(ks.filter(k => k !== seq.at(-1)))); kid.feel('joy', 1); phase = 'wait'; t = .5 } }
    if (phase === 'oops' && t < 0) { say('괜찮아! 다시 보여 줄게!'); phase = 'wait'; t = 1.4 }
  };
  eyeMini(m);
}
$('minibar').addEventListener('click', e => { const k = e.target.closest('[data-mv]')?.dataset.mv; if (k && danceM && MINI === danceM) danceM.pick(k) });

/* ---------- 축구: 공을 골대 쪽으로 휙 밀어서 찬다. 판다가 골키퍼 ---------- */
function openKick(b) {
  const QX = 22.5, QZ = -141, BX = -.6, m = { home: [20.7, -140.6, '축구 또 하자!'], eye: [QX - 5.6, 1.9, QZ, QX + 5, 1.1, QZ, 56] }, gk = makeAnim('dubu'), v = [0, 0, 0]; let phase = 'aim', from = null, goals = 0, shots = 0, t = 0, idle = 0, gz = 0, dive = 0, held = false;
  const info = () => $('mini-info').textContent = `골 ${goals} / 3`, put = () => { b.position.set(BX, .5, 0); b.rotation.set(0, 0, 0); phase = 'aim'; t = 0 }, hint = () => { showHow([[QX + BX, .6, QZ], [QX + 3, 1.3, QZ + .9]], 3); say('공을 누르고 골대 쪽으로 휙 밀어 봐!') };
  m.start = () => { kid.g.visible = false; b.held = 1; gk.g.position.set(QX + 5, 0, QZ); gk.g.rotation.y = -Math.PI / 2; gk.g.scale.setScalar(1.15); V.sc.add(gk.g); put(); info(); setTimeout(() => MINI === m && hint(), 900) }; m.stop = () => { V.sc.remove(gk.g); b.position.set(0, .5, 0); b.rotation.set(0, 0, 0) };
  m.down = () => { if (m.busy() || phase !== 'aim') return; idle = 0; held = true; from = fingerAt(); grabFx(b) };
  const shoot = () => { held = false; const q = fingerAt(), dx = q[0] - from[0], dy = q[1] - from[1]; if (Math.hypot(dx, dy) < .12 || dy < -.1) { say('더 길게 휙 밀어 봐!'); return } const pw = clamp(Math.hypot(dx, dy) * 1.2, .6, 1.25); phase = 'fly'; t = 0; shots++; v[0] = 10.5 * (.75 + pw * .3); v[2] = clamp(dx / Math.max(.25, dy), -1.2, 1.2) * v[0] * .34; v[1] = 1.5 + pw * 2.2; tone(150, 60, 0, .18, 'sine', .4); noise(0, .09, 900, .3); dive = m.blk ? -1 : Math.random() < .4 ? 1 : 0 };
  m.step = dt => {
    t += dt; if (held && pid === null) shoot(); gk.step(dt, phase === 'aim' ? 1 : 0);
    if (phase === 'aim') { gz = Math.sin(now * 1.1) * 1.1; if (!held && (idle += dt) > 7) { idle = 0; hint() } }
    else if (phase === 'fly') {
      if (dive) gz = lerp(gz, dive > 0 ? clamp(v[2] * .3, -1.2, 1.2) : v[2] > 0 ? -1.3 : 1.3, Math.min(1, dt * 2)); v[1] -= 9 * dt; const p = b.position; p.x += v[0] * dt; p.y += v[1] * dt; p.z += v[2] * dt; b.rotation.z -= v[0] * dt * 1.6; if (p.y < .5) { p.y = .5; v[1] = Math.abs(v[1]) * .5; if (v[1] > .6) tone(120, 80, 0, .08, 'sine', .2) }
      if (!m.hit && p.x > 4.7 && p.x < 5.3) { if (Math.abs(p.z - gz) < .72 && p.y < 1.9) { m.hit = 1; m.blk = 1; v[0] = -3.5; v[1] = 2.5; gk.joy = 1; jelly(gk.g); snd.no(); talk('판다가 막았다! 다시 차 보자!') } else if (Math.abs(p.z) > 1.75 || p.y > 2.35) { m.hit = 1; snd.no(); talk(Math.abs(p.z) > 1.75 ? '아깝다! 골대 안으로 차 보자!' : '너무 높았다! 다시 차 보자!') } }
      if (!m.hit && p.x > 5.75) { m.hit = 2; m.blk = 0; v[0] = .2; v[2] *= .1; goals++; info(); snd.star(); noise(0, .5, 1800, .2, 700); burst(V.sc, QX + 5.6, 1.6, QZ + p.z, undefined, 30, 6); talk(['슛! 골인!', '또 골인! 잘한다!', '골! 골! 골!'][goals - 1]) }
      if (t > 2.3 && m.hit || t > 3.4) { m.hit = 0; if (goals >= 3) { phase = 'end'; m.party({ text: '세 골이나 넣었다! 축구 선수 같아!', at: [QX - .5, QZ + .4], a: -1.2, then: () => { goals = 0; info(); m.eye = [QX - 5.6, 1.9, QZ, QX + 5, 1.1, QZ, 56]; put() } }) } else put() }
    } gk.g.position.z = QZ + gz; const bx = phase === 'fly' ? clamp(b.position.x - BX, 0, 4) * .5 : 0; if (!m.busy() && phase !== 'end') m.eye = [QX - 5.6 + bx, 1.9, QZ, QX + 5, 1.1, QZ, 56];
  };
  eyeMini(m);
}
})();
