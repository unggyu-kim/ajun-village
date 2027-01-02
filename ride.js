// 놀이터에서 몸으로 노는 것: 미끄럼틀 기어올라 내려오기, 그네 타고 별 따기, 로봇 춤 따라 하기, 축구공 차기
(() => {
share({ openSlide, openSwing, openDance, openKick });
// 탄 아이는 얼굴부터 발까지 다 보여 준다. 앉는 자리가 (x, y, z), 몸이 기운 정도가 a
const HIP = .5, sitAt = (x, y, z, a) => { const g = kid.g; g.position.set(x, y - Math.cos(a) * HIP, z - Math.sin(a) * HIP); g.rotation.set(a, 0, 0); kid.pose = 'sit'; kid.umb.visible = false; g.visible = true };
const smooth = (a, b, x) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q) }, arms = (x, z) => kid.arms.forEach(a => { a.rotation.x = x; a.rotation.z = a.s * z });

/* ---------- 미끄럼틀: 한 칸씩 콕콕 눌러 올라가고, 꼭대기에서 마을을 내려다본 다음 슈웅 ---------- */
function openSlide() {
  const [X, D] = [SQ.yard[0] - 2, SQ.yard[1] - 6], m = { home: [X, D + 11, '미끄럼틀 또 타자!'], eye: [X, 1.5, D + 1.6, X, 2.2, D + 4, 64] }; let phase = 'up', n = 0, y = 1.5, t = 0, v = 0, k = 0, rides = 0, idle = 0; const N = 5, info = () => $('mini-info').textContent = phase === 'up' ? `올라가기 ${n} / ${N}` : '미끄럼틀';
  const hint = () => { showHow([[X, y + .5, D + 3.6]], 3); say('콕콕 눌러서 한 칸씩 올라가자!') };
  m.start = () => { place(X, D + 1.6, 0); kid.g.visible = false; info(); setTimeout(() => MINI === m && hint(), 900) }; m.stop = () => { kid.pose = 'stand' };
  m.down = () => {
    if (m.busy()) return; idle = 0; if (phase === 'up') { n++; info(); tone(300 + n * 70, 380 + n * 80, 0, .13, 'triangle', .2); noise(0, .06, 500, .18); if (n <= N) say(['하나!', '둘!', '셋!', '넷!', '다섯!'][n - 1]); if (n === N) { phase = 'top'; t = 0; info() } }
    else if (phase === 'top' && t > 1.2) { phase = 'go'; k = 0; v = .12; t = 0; hideHow(); say('출발! 슈우웅!'); tone(420, 1100, 0, .7); kid.feel('joy', 4); m.cut = 1 }
  };
  m.step = dt => {
    t += dt; if (phase === 'up' || (phase === 'top' && t < 1)) { y = lerp(y, 1.5 + n * .5, Math.min(1, dt * 6)); const q = clamp(n / N, 0, 1), sway = Math.sin(y * 9) * .05; m.eye = [X + sway, y, D + lerp(1.6, 2.5, q), X + sway, y + lerp(.5, -.1, q), D + 5.5, 64]; if ((idle += dt) > 7 && phase === 'up') { idle = 0; hint() } }
    else if (phase === 'top') { if (!m.seen) { m.seen = 1; talk('우와, 높다! 마을이 다 보인다!'); setTimeout(() => MINI === m && phase === 'top' && (say('준비됐으면 콕 눌러! 슈웅 내려가자!'), showHow([[X, 2.2, D + 6.5]], 3)), 2600) } const a = Math.sin((t - 1) * .7) * .5; m.eye = [X, 4, D + 5.3, X + Math.sin(a) * 8, 2.6, D + 5.3 + Math.cos(a) * 8, 66] }
    else if (phase === 'go') { v += dt * (k < .92 ? 1.15 : -1); k = Math.min(1, k + v * dt); const e = lerp(5.1, 10.7, k), a = .53 * smooth(5.3, 5.9, e) * (1 - smooth(9.2, 9.9, e)), h = e < 5.6 ? 2.52 : Math.max(.12, 2.52 - (e - 5.6) * .586); sitAt(X, h, D + e, a * .6); kid.legs.forEach(l => { l.rotation.x = -1.45 + a * .4 }); arms(-2.5 + Math.sin(t * 16) * .15, .55); m.eye = [X - 1.5, h * .75 + 1.7, D + e + 6.2, X + .1, h + .75, D + e, 40 + Math.min(8, v * 7)]; if (Math.random() < dt * 14) noise(0, .2, 900 + v * 900, .07, 1500); if (k >= 1) { kid.g.rotation.x = 0; rides++; burst(V.sc, X, .4, D + 11, ['#e6c27c', '#fff3d6'], 20, 4); m.party({ text: '슈웅! 진짜 빠르다!', stars: 1, at: [X, D + 11.4], then: () => { phase = 'up'; n = 0; y = 1.5; k = v = 0; m.seen = 0; m.eye = [X, 1.5, D + 1.6, X, 2.2, D + 4, 64]; info(); idle = 4 } }) } }
  };
  eyeMini(m);
}

/* ---------- 그네: 앞으로 갈 때 누르면 더 높이. 하늘에 뜬 별을 발로 딴다 ---------- */
function openSwing() {
  const X = SQ.yard[0] + 1.9, Y = 3.8, Z = SQ.yard[1] - 1, L = 2.8, s = V.swings[0], EYE = [X - 2.2, 2.5, Z + 8.6, X + .1, 2.2, Z + .9, 33], board = V.acts.find(a => a.name === '놀이터 알림판')?.obj, m = { home: [X + .8, Z + 2.9, '그네 또 타자!'], eye: EYE }, got = [], ST = [.5, .78, 1.02]; let a = .25, w = 0, t = 0, idle = 0, star = [], done = 0; s.held = 1;
  const lay = () => { star.forEach(q => V.sc.remove(q)); star = ST.map((r, i) => { const g = add(V.sc, starGeo(.34, .14), glow('#ffd93b', .5), X, Y - Math.cos(r) * (L + .1) + .1, Z + Math.sin(r) * (L + .1) + 1, { flat: 1 }); return g }); got.length = 0; done = 0; $('mini-info').textContent = `별 따기 0 / 3` };
  // 그네 바로 앞의 알림판이 아이를 가려서, 타는 동안만 치운다
  const ride = () => { s.add(kid.g); sitAt(0, -2.72, 0, 0); kid.feel('joy', 1e3) };
  const hint = () => { showHow([[X, 2.1, Z + 1]], 2); say('앞으로 갈 때 콕 눌러 봐! 더 높이 올라가!') };
  // 친구와 함께(duo.js): 친구는 옆 그네에 탄다. 흔들리는 각도와 빠르기를 받아 그 사이는 같은 셈으로 이어 흔든다
  const s2 = V.swings[1], F2 = { a: 0, w: 0, s: -1 }; let mate = null; m.at = () => ({ x: X, y: 0, z: Z + .8, h: 0, r: 36, s: DUO.code('swing', [(a + 1.28) * 100, (w + 4) * 32, got.filter(Boolean).length]) });
  m.pal = (r, dt) => { if (DUO.kindOf(r) !== 'swing' || DUO.pals('swing')[0] !== r) { if (mate === r) off2(); return false } if (r.d.s !== F2.s) { const [p, q] = DUO.read(r, 'swing'); F2.s = r.d.s; F2.w = q / 32 - 4; F2.a += (p / 100 - 1.28 - F2.a) * (mate ? .5 : 1) } mate = r; s2.held = 1; const n = Math.ceil(dt / .012); for (let i = 0; i < n; i++) { F2.w += -Math.sin(F2.a) * 3.6 * dt / n; F2.a = clamp(F2.a + F2.w * dt / n, -1.25, 1.25) } s2.rotation.x = F2.a;
    r.tag.visible = true; DUO.put(r, X + 1.3, Y - Math.cos(F2.a) * 2.72, Z - Math.sin(F2.a) * 2.72, 0, 'sit', dt); r.g.rotation.x = F2.a; r.k.arms.forEach(q => q.rotation.set(-2.3, 0, q.rotation.z)); return true };
  const off2 = () => { if (mate) mate.g.rotation.x = 0; mate = null; s2.held = 0 };
  const palStep = () => { DUO.hello(m, 'swing'); if (mate && DUO.pals('swing')[0] !== mate) { off2() } };
  m.start = () => { if (board) board.visible = false; ride(); lay(); setTimeout(() => MINI === m && hint(), 900) }; m.stop = () => { if (board) board.visible = true; s.held = 0; off2(); V.sc.add(kid.g); kid.pose = 'stand'; star.forEach(q => V.sc.remove(q)) };
  m.down = () => { if (m.busy() || done) return; idle = 0; const fwd = w < 0; w += fwd ? -.7 : .1; tone(fwd ? 420 : 260, fwd ? 680 : 280, 0, .14, 'triangle', .18); noise(0, .3, fwd ? 1200 : 600, .12); };
  m.step = dt => {
    palStep(); t += dt; const n = Math.ceil(dt / .012); for (let i = 0; i < n; i++) { w += -Math.sin(a) * 3.6 * dt / n; w *= 1 - .06 * dt / n; a += w * dt / n } if (Math.abs(a) > 1.25) { a = Math.sign(a) * 1.25; w *= .5 } s.rotation.x = a; // a가 음수면 앞(+z)으로 나간 것
    const f = -a; if (!m.busy()) { kid.umb.visible = false; arms(-2.3, .2); kid.head.rotation.x -= s.rotation.x * .7; kid.legs.forEach(l => { l.rotation.x = -1.15 + clamp(w * .3, -.5, .7) }) } star.forEach((g, i) => { if (got[i]) return; g.rotation.y = t * 2 + i; if (f > ST[i] - .06 && i === got.filter(Boolean).length) { got[i] = 1; g.visible = false; snd.star(); burst(V.sc, g.position.x, g.position.y, g.position.z, ['#ffd93b', '#fff3b8'], 18, 4); const k = got.filter(Boolean).length; $('mini-info').textContent = `별 따기 ${k} / 3`; say(['하나!', '둘!', '셋!'][k - 1]); if (k === 3) { done = 1; setTimeout(() => MINI === m && m.party({ text: '하늘까지 날았다! 별을 다 땄다!', at: [X + .8, Z + 3.2], then: () => { a = .25; w = 0; ride(); lay(); m.eye = EYE } }), 1500) } } });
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
  const act1 = (k, who) => { cur = { k, who }; ct = 0; const f = MOVES[k][2]; tone(f, f, 0, .3, who ? 'triangle' : 'square', who ? .2 : .07); tone(f * 1.5, f * 1.5, .16, .3, 'triangle', .1); sayAs(who ? '' : 'robot', MOVES[k][0] + '!') };
  const show = () => { phase = 'show'; i = 0; t = .5; bar(0) };
  m.start = () => { kid.g.position.set(KX, 0, KZ); kid.g.rotation.set(0, .25, 0); kid.g.visible = true; seq = [pick(ks)]; info(); talkAs('robot', '삐리삐리! 내 춤을 잘 보고 따라 해 봐!'); t = 2.6 }; m.stop = () => { bar(0); ro.g.position.y = 0; ro.g.rotation.set(0, 0, 0); kid.g.position.y = 0; danceM = null };
  m.pick = k => { if (phase !== 'turn' || (cur && ct < .35)) return; act1(k, 1); if (k === seq[i]) { i++; miss = 0; if (i === seq.length) { phase = 'good'; t = 1.1; level++; info() } } else { miss++; phase = 'oops'; t = 1.4; snd.no() } };
  m.step = dt => {
    t -= dt; ct += dt; if (cur) { cur.who ? (pose1(cur.k, ct, kid.g), cur.k === 'up' ? kid.pose = ct < .7 ? 'lift' : 'stand' : 0) : pose1(cur.k, ct, ro.g, e => ro.arms.forEach(a => { if (e) a.rotation.x = -2.9 * e })); if (ct > .8) { const g = cur.who ? kid.g : ro.g; g.position.y = 0; g.rotation.set(0, cur.who ? .25 : 0, 0); cur = null } }
    if (phase === 'wait' && t < 0) show(); if (phase === 'show' && t < 0 && !cur) { if (i < seq.length) { act1(seq[i++], 0); t = 1.05 } else { phase = 'turn'; i = 0; bar(1); sayAs('robot', '이제 네 차례야!'); t = 9 } }
    if (phase === 'turn' && t < 0) { say('로봇이 한 춤을 골라 봐!'); document.querySelector(`[data-mv="${seq[i]}"]`)?.classList.add('want'); t = 9 }
    if (phase === 'good' && t < 0) { snd.star(); if (level === 4) { bar(0); phase = 'end'; ro.dance = 5; m.party({ text: '로봇이랑 똑같이 췄다! 최고의 춤이야!', at: [KX + 1, KZ + .6], then: () => { seq = [pick(ks)]; level = 0; info(); kid.g.visible = true; kid.g.position.set(KX, 0, KZ); m.eye = [RX - 1, 2.5, 13.4, RX - .1, 1.75, 5.5, 46]; phase = 'wait'; t = 1 } }) } else { seq.push(pick(ks.filter(k => k !== seq.at(-1)))); kid.feel('joy', 1); phase = 'wait'; t = .5 } }
    if (phase === 'oops' && t < 0) { sayAs('robot', '괜찮아! 다시 보여 줄게!'); phase = 'wait'; t = 1.4 }
  };
  eyeMini(m);
}
$('minibar').addEventListener('click', e => { const k = e.target.closest('[data-mv]')?.dataset.mv; if (k && danceM && MINI === danceM) danceM.pick(k) });

/* ---------- 축구: 공을 골대 쪽으로 휙 밀어서 찬다. 판다가 골키퍼 ----------
   친구가 오면 한 명은 차고 한 명은 막는다. 세 번 차면 서로 바꾼다. 막았는지는 막는 사람의 기기가 정하고, 찬 사람의 화면에서는 공이 조금 더 천천히 날아가서 그 소식을 기다린다 */
function openKick(b, late) { // late: 친구가 불러서 왔다
  if (MINI) return;
  const QX = 22.5, QZ = -141, BX = -.6, m = { home: [20.7, -140.6, '축구 또 하자!'], eye: [QX - 5.6, 1.9, QZ, QX + 5, 1.1, QZ, 56] }, gk = makeAnim('dubu'), v = [0, 0, 0]; let phase = 'aim', from = null, goals = 0, shots = 0, t = 0, idle = 0, gz = 0, dive = 0, held = false;
  /* 둘이 할 때. role 1이면 차는 사람, 0이면 막는 사람. T는 몇 번째 차례인지, n은 이번 차례에 몇 번 찼는지, res는 막은 사람이 알리는 결과(1 막음, 2 골) */
  let mate = null, role = 1, T = 0, n = 0, aim = 0, arc = 0, res = 0, kz = 0, tg = 0, seen = 0, fl = null, lone = 0, kicked = 0; const LZ = 1.5, K0 = BX, GX = 5;
  const st = r => { const [T, role, n, a, p, res, q] = DUO.read(r, 'kick'); return { T, role, n, tz: (a - 50) / 50 * LZ, arc: p / 10, res, q } }, ring = add(grp(V.sc, QX + GX - .5, 0, QZ), torus(.8, .1), mat('#ffd93b', { emissive: '#ffb300', emissiveIntensity: .8 }), 0, .14, 0, { r: [1.57, 0, 0], flat: 1 }); ring.visible = false;
  const pick1 = () => { const l = DUO.pals('kick'), me = DUO.hash(N.uid); return l.find(r => r.id === mate) || l.find(r => [0, me].includes(st(r).q)) || null }; // 이미 짝이 있는 친구와는 짝이 되지 않는다
  const turn = first => { n = res = seen = lone = 0; fl = null; held = false; phase = 'aim'; t = 0; idle = 3; b.position.set(BX, .5, 0); b.rotation.set(0, 0, 0); ring.visible = false; kid.g.visible = !role; hideHow(); gk.g.visible = false; $('mini-info').textContent = role ? '내가 찰 차례' : '내가 막을 차례'; talk(role ? '네가 찰 차례야! 공을 골대 쪽으로 휙 밀어 봐!' : '네가 골키퍼야! 손가락으로 움직여서 막아 봐!') };
  const both = () => { m.party({ text: '둘이 같이 하니까 더 재미있다! 정말 잘했어!', at: [QX - .5, QZ + .4], a: -1.2, then: () => turn() }) };
  const swap = (T1, r1) => { T = T1; role = r1; if (T > 1 && T % 2) both(); else turn() };
  const solo = () => { mate = null; role = 1; T = 0; goals = 0; ring.visible = false; kid.g.visible = false; gk.g.visible = true; m.hit = m.blk = 0; info(); put(); talk('친구가 갔어! 판다랑 하자!') };
  m.at = () => ({ x: QX + (role ? BX - 1.3 : GX), y: 0, z: QZ + (role ? .25 : kz), h: role ? 1.57 : -1.57, r: 32, s: DUO.code('kick', [T, role, n, aim, arc, res, mate ? DUO.hash(mate) : 0]) });
  m.pal = (r, dt) => { if (r.id !== mate) return false; const q = st(r); if (m.busy()) DUO.put(r, QX - .5 + 1.9, 0, QZ - 1.1, -1.2, 'cheer', dt); else if (q.role) DUO.put(r, QX + BX - 1.3 + (fl && fl.k < .2 ? .7 : 0), 0, QZ + .25, 1.57, 'stand', dt, fl && fl.k < .2 ? 6 : 0); else DUO.put(r, QX + GX, 0, r.pz, -1.57, now < kicked ? 'cheer' : 'wave', dt, Math.abs(r.d.z - r.pz) > .1 ? 4 : 0); return true };
  const win1 = (save, z) => { kicked = now + 1.4; if (save) { snd.yay(); tone(150, 60, 0, .15, 'sine', .35); burst(V.sc, QX + GX - .3, 1.3, QZ + z, ['#fff', '#8fe3ff', '#ffd93b'], 22, 5) } else { snd.star(); noise(0, .5, 1800, .2, 700); burst(V.sc, QX + 5.6, 1.6, QZ + z, undefined, 30, 6) } talk(save ? role ? '친구가 막았다! 또 차 보자!' : '막았다! 정말 잘 막네!' : role ? pick(['슛! 골인!', '골! 골! 골!']) : '골이 들어갔네! 다음엔 막아 보자!'); if (save && !role || !save && role) goals++ };
  // 공이 나는 길: k가 0에서 1이면 발 앞에서 골대까지
  const fly = k => b.position.set(lerp(K0, GX, k), .5 + fl.arc * k + Math.sin(Math.min(1, k) * 3.14) * .9, fl.tz * k);
  const shoot2 = () => { held = false; const q = fingerAt(), dx = q[0] - from[0], dy = q[1] - from[1]; if (Math.hypot(dx, dy) < .12 || dy < -.1) return say('더 길게 휙 밀어 봐!'); aim = Math.round(50 + clamp(dx / Math.max(.25, dy), -1, 1) * 49); arc = Math.round(clamp(Math.hypot(dx, dy), .1, 1.1) * 10); n++; fl = { k: 0, tz: (aim - 50) / 50 * LZ, arc: arc / 10, w: 0 }; phase = 'fly'; t = 0; tone(150, 60, 0, .18, 'sine', .4); noise(0, .09, 900, .3) };
  function duo(dt) {
    const r = N.R[mate], q = st(r); t += dt; if (m.busy()) return;
    if (role && q.role && (q.T > T || q.T === T && r.id < N.uid)) { role = 0; T = Math.max(1, q.T); return turn() } // 둘 다 차려고 하면 한 사람이 막는다
    if (!role && !q.role) { if (q.T > T) return swap(q.T, 1); if ((lone += dt) > 2.5 && N.uid < r.id) { role = 1; T++; return turn() } } else lone = 0;
    if (!role && q.role && q.T > T) { T = q.T; return turn() }
    if (fl) { // 공이 날아가는 중
      fl.w += dt; if (!fl.end) {
        const F = role ? 1.75 : 1.2, mine = role && q.role === 0 && q.T === T && q.n === n ? q.res : 0; fl.k = Math.min(1, fl.w / F); if (role && !mine && fl.k > .86 && fl.w < F + 1.6) fl.k = .86 + .1 * (1 - Math.exp(-(fl.w - F * .86) * 2)); fly(fl.k); b.rotation.z -= dt * 11;
        if (fl.k >= 1) { const save = role ? mine === 1 : Math.abs(kz - fl.tz) < .95; if (!role) { n = seen; res = save ? 1 : 2 } fl.end = save ? 1 : 2; fl.w = 0; fl.y = b.position.y; win1(save, fl.tz) }
      } else { const e = fl.w; if (fl.end === 1) b.position.set(GX - .5 - e * 2.6, Math.max(.5, fl.y + 2.2 * e - 4.5 * e * e), fl.tz * (1 - e * .2)); else b.position.set(Math.min(5.8, GX + e * 5), Math.max(.5, fl.y - 4 * e * e), fl.tz); if (e > 1.9) { fl = null; phase = 'aim'; t = 0; b.position.set(BX, .5, 0); ring.visible = false; if (role && n >= 3) return swap(T + 1, 0) } }
    } else if (role) { if (held && pid === null) shoot2(); if (!held && (idle += dt) > 6) { idle = 0; hint() } }
    else if (q.role && q.T === T && q.n > seen) { seen = q.n; res = 0; fl = { k: 0, tz: q.tz, arc: q.arc, w: 0 }; ring.visible = true; ring.position.z = q.tz; idle = 0; tone(150, 60, 0, .18, 'sine', .4) }
    else if ((idle += dt) > 9) { idle = 0; if (pid === null) showHow([[QX + GX, 1, QZ + 1.2], [QX + GX, 1, QZ - 1.2]], 2) }
    if (!role) { if (pid !== null) tg = clamp(-fingerAt()[0] * 2.4, -1.6, 1.6); kz += clamp(tg - kz, -5.5 * dt, 5.5 * dt); kid.g.position.set(QX + GX, 0, QZ + kz); kid.g.rotation.y = -1.57; kid.pose = now < kicked && fl?.end === 1 ? 'cheer' : 'stand'; ring.scale.setScalar(1 + Math.sin(now * 9) * .08); m.eye = [QX + GX + 5.2, 5.6, QZ + kz * .3, QX + 1.5, .2, QZ, 50] } else m.eye = [QX - 5.6, 1.9, QZ, QX + 5, 1.1, QZ, 56];
  }
  m.peek = () => ({ mate, role, T, n, kz, end: fl?.end || 0, tz: fl?.tz });
  const info = () => $('mini-info').textContent = `골 ${goals} / 3`, put = () => { b.position.set(BX, .5, 0); b.rotation.set(0, 0, 0); phase = 'aim'; t = 0 }, hint = () => { showHow([[QX + BX, .6, QZ], [QX + 3, 1.3, QZ + .9]], 3); say('공을 누르고 골대 쪽으로 휙 밀어 봐!') };
  m.start = () => { kid.g.visible = false; b.held = 1; gk.g.position.set(QX + 5, 0, QZ); gk.g.rotation.y = -Math.PI / 2; gk.g.scale.setScalar(1.15); V.sc.add(gk.g); put(); info(); if (late && pick1()) { mate = pick1().id; role = 0; T = Math.max(1, st(N.R[mate]).T); return turn() } setTimeout(() => MINI === m && !mate && hint(), 900) }; m.stop = () => { V.sc.remove(gk.g, ring.parent); b.position.set(0, .5, 0); b.rotation.set(0, 0, 0) };
  m.down = () => { if (m.busy() || phase !== 'aim') return; idle = 0; held = true; from = fingerAt(); grabFx(b) };
  const shoot = () => { held = false; const q = fingerAt(), dx = q[0] - from[0], dy = q[1] - from[1]; if (Math.hypot(dx, dy) < .12 || dy < -.1) { say('더 길게 휙 밀어 봐!'); return } const pw = clamp(Math.hypot(dx, dy) * 1.2, .6, 1.25); phase = 'fly'; t = 0; shots++; v[0] = 10.5 * (.75 + pw * .3); v[2] = clamp(dx / Math.max(.25, dy), -1.2, 1.2) * v[0] * .34; v[1] = 1.5 + pw * 2.2; tone(150, 60, 0, .18, 'sine', .4); noise(0, .09, 900, .3); dive = m.blk ? -1 : Math.random() < .4 ? 1 : 0 };
  m.step = dt => {
    const r = pick1(); if (mate && r?.id !== mate) { if (!m.busy()) return solo() } else if (!mate && r && phase !== 'fly' && !m.busy()) { mate = r.id; role = st(r).role ? N.uid < mate && !late ? 1 : 0 : 1; T = Math.max(1, st(r).T); goals = 0; snd.yay(); return turn() } if (mate) return duo(dt);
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
