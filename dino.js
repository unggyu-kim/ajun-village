// 공룡 마을: 내 공룡은 따라다니지 않고 여기 살면서 기다린다. 만나러 와서 돌보고, 다 크면 타고 나간다
(() => {
share({ dinoInit, dinoStep, petAct, petHome, petStep });
const PETAT = [-46, -3], DINOS = [];
share({ DINOS });
// 알처럼 둥근 공룡 집. 앞(+z)에 문이 있다
function dinoHut(c, d, s) {
  const g = grp(); add(g, ball(2.1, 26), c, 0, 1.5, 0, { s: [1, 1.12, .9] }); add(g, cyl(2.15, 2.3, .5, 30), '#c9a06a', 0, .2, 0, { s: [1, 1, .9] });
  add(g, ball(1.05, 22), '#6b4a3a', 0, 1.1, 1.32, { s: [1, 1.25, .55], flat: 1 }); add(g, torus(1.08, .16), '#fff4d6', 0, 1.15, 1.72, { s: [1, 1.2, 1] });
  for (const [a, y, r] of [[1.2, 2.3, .34], [-1.2, 2, .4], [.75, 3, .26], [-.6, 3.15, .3]]) add(g, ball(r, 14), d, Math.sin(a) * Math.sqrt(Math.max(.2, 4.2 - (y - 1.5) ** 2 * .9)) * .97, y, Math.cos(a) * Math.sqrt(Math.max(.2, 4.2 - (y - 1.5) ** 2 * .9)) * .88, { s: [1, 1, .5], r: [0, a, 0] });
  for (let i = -2; i < 3; i++) add(g, cyl(.01, .32, .62, 4), d, 0, 3.75 - Math.abs(i) * .3, i * .62, { s: [.5, 1, 1], r: [i * .32, 0, 0] }); g.scale.setScalar(s); return g;
}
const boneM = (p, x, y, z, l, rz) => { const g = grp(p, x, y, z); g.rotation.z = rz; add(g, cyl(.17, .17, l), '#fff8e6'); for (const e of [-1, 1]) for (const s of [-1, 1]) add(g, ball(.25, 14), '#fff8e6', s * .17, e * l / 2, 0); return g };
function dinoInit() {
  const sc = V.sc, g = grp(sc);
  // 들어가는 문 위의 뼈 장식
  boneM(g, -34.5, 4.75, 19, 5.4, 1.57); for (const s of [-1, 1]) add(g, cyl(.02, .5, 1, 5), '#5ccf76', -34.5 + s * 2.5, 4.4, 19);
  // 공룡 집 세 채
  for (const [x, z, c, d, s, r, w] of [[-46.4, -8.4, '#ffd76e', '#ff9a3d', 1.15, 0, 3], [-56, -5, '#8fdca3', '#3fae67', .95, .5, 2.6], [-45.5, 22.4, '#c9adf5', '#8a55cf', 1.1, 0, 3]]) { const h = dinoHut(c, d, s); h.position.set(x, 0, z); h.rotation.y = r; g.add(h); V.obs.push({ x, z, r: 2.2 * s }); V.tall.push({ g: h, w, d: 2 * s }) }
  // 내 공룡이 사는 마당: 모래 바닥, 이름판, 물그릇, 나뭇잎 더미, 뼈 울타리
  add(g, cyl(4.6, 4.6, .06, 44), '#f3dfae', PETAT[0], .03, PETAT[1], { flat: 1, s: [1, 1, .8] }); const b = grp(g, PETAT[0] + 5, 0, -5.6); add(b, cyl(.12, .14, 2), '#a06a43', 0, 1); sign(b, '내 공룡', '#ff8a3d', 2.6, 0, 2.1, .1); V.obs.push({ x: PETAT[0] + 5, z: -5.6, r: .5 });
  add(g, cyl(.85, .65, .4, 26), '#58a6ff', PETAT[0] - 4.3, .2, -5.2); add(g, cyl(.7, .7, .06, 26), '#bfeeff', PETAT[0] - 4.3, .39, -5.2); V.obs.push({ x: PETAT[0] - 4.3, z: -5.2, r: .8 });
  for (const [x, y, z, r] of [[0, .3, 0, .5], [.6, .22, .2, .4], [-.55, .22, .15, .42], [.1, .65, 0, .36]]) add(g, ball(r, 12), '#5cc979', PETAT[0] + 2.7 + x, y, -6.3 + z, { s: [1.1, .7, 1] });
  for (const i of [0, 1, 2]) boneM(g, -52.6 + i * 1.25, .55, -6.6 + i * .1, .8, 0);
  // 같이 사는 꼬마 공룡 둘
  for (const [o, s, x, z, h, name, who, lines] of [[makeRex('#ff9a5c', '#e0702e'), .5, -41.6, 21.6, .3, '꼬마 티라노', 'rexkid', ['크앙! 나는 꼬마 티라노야!', '우리 공룡 마을에 잘 왔어!']], [bakeRide(makeBrachio('#8fd6f5', '#4f9fd0', '#ffd93b')), .34, -52.8, -3.6, .7, '꼬마 공룡', 'dinokid', ['안녕! 나는 꼬마 공룡이야!', '우리는 사이좋은 공룡 친구들이야!']]]) {
    o.head.scale.setScalar(1.35); o.g.scale.setScalar(s); o.g.position.set(x, 0, z); o.g.rotation.y = h; g.add(o.g); const q = { o, x, z, h, hop: 0 }; DINOS.push(q); V.obs.push({ x, z, r: .8 });
    V.act(o.g, name, x + .6, z + 2, 1.1, () => { q.hop = 1; o.roar = 1; snd.roar(); burst(sc, x, 2.4, z, ['#ffd93b', '#5ccf76'], 12, 4); chat(byKey(who, () => [x, z]), pick(lines)) }, 3);
  }
}
function dinoStep(dt) {
  if (mode !== 'town' || P.x > -15 || P.z < -40) return;
  for (const q of DINOS) { const near = Math.hypot(P.x - q.x, P.z - q.z) < 7; q.o.g.rotation.y += angle((near ? Math.atan2(P.x - q.x, P.z - q.z) : q.h) - q.o.g.rotation.y) * Math.min(1, dt * 4); q.hop = Math.max(0, q.hop - dt); q.o.g.position.y = Math.abs(Math.sin(q.hop * 9.42)) * .7 * q.hop; q.o.step(dt, 0) }
}

/* ---------- 내 공룡이 마을에서 지내기 ---------- */
const petObs = { x: 0, z: 0, r: 0 };
// 공룡이나 알을 새로 만들 때마다 누를 수 있게 이어 준다
function petAct() {
  const a = pet.a ??= V.act(pet.g, '', 0, 0, 2, () => { hopPet(); tapPet() }, 3); V.picks.splice(V.picks.indexOf(a.obj), 1, pet.g); a.obj = pet.g; pet.g.userData.act = a; if (!V.obs.includes(petObs)) V.obs.push(petObs);
  const lv = S.pet.lv; a.name = lv ? '내 공룡' : '내 공룡 알'; a.v = lv ? '돌보기' : '톡톡 깨우기'; a.h = 2.6 + PS[lv] * 6; petPut();
}
function petPut() { const r = petObs.r = P.ride && P.ride === pet.o ? 0 : S.pet.lv ? .35 + PS[S.pet.lv] * 1.6 : 1; petObs.x = pet.x; petObs.z = pet.z; if (pet.a) { pet.a.x = pet.x; pet.a.z = pet.z + r + 1.1; pet.a.still = !r || !$('petbar').hidden } }
function petHome() { V.sc.add(pet.g); if (pet.o) { pet.g.add(pet.o.g); pet.o.g.position.set(0, 0, 0); pet.o.g.rotation.set(0, 0, 0) } pet.g.visible = true; [pet.x, pet.z] = PETAT; pet.h = .4; pet.sp = 0; pet.to = null; pet.out = 0; pet.g.position.set(pet.x, 0, pet.z); pet.g.rotation.y = pet.h; petPut(); closePet() }
function petStep(dt) {
  if (mode !== 'town' || !S.pet) return; const o = pet.o;
  if (!pet.told && started && !P.ride && !busy && !M.cur && (pet.wait = (pet.wait || 0) + dt) > 14) { pet.told = 1; if (!load('dinomv', 0)) { save('dinomv', 1); if (Math.hypot(P.x - pet.x, P.z - pet.z) > 14 && !farOff() && !onPu()) talk(S.pet.lv ? '내 공룡은 이제 공룡 마을에 살아! 만나러 가 볼까?' : '공룡 마을에 내 공룡 알이 있어! 깨우러 가 볼까?') } }
  if (!o) return petPut(); if (P.ride === o) { pet.out = 1; return petPut() }
  if (!pet.g.visible) { const x = o.x ?? P.x, z = o.z ?? P.z, h = o.h || 0; petHome(); pet.x = x; pet.z = z; pet.h = h; pet.out = Math.hypot(x - PETAT[0], z - PETAT[1]) > 13; if (pet.out && Math.hypot(x - P.x, z - P.z) < 6) chat(byKey('mydino', () => [pet.x, pet.z]), '태워 줘서 재밌었지? 나는 이따가 공룡 마을로 돌아갈게!') } // 내린 자리에 잠깐 있다가, 멀어지면 공룡 마을로 돌아간다
  const dx = P.x - pet.x, dz = P.z - pet.z, d = Math.hypot(dx, dz); if (pet.out && d > 24) petHome(); if (!$('petbar').hidden && d > 9) closePet();
  if (!pet.stay) {
    const open = !$('petbar').hidden, near = d < 4 + PS[S.pet.lv] * 3; let v = 0;
    if (open) pet.h += angle(.5 - pet.h) * Math.min(1, dt * 3); else if (near && !P.ride) pet.h += angle(Math.atan2(dx, dz) - pet.h) * Math.min(1, dt * 3);
    else if (!pet.out || Math.hypot(pet.x - PETAT[0], pet.z - PETAT[1]) < 13) { pet.rest = (pet.rest ?? 2) - dt; if (!pet.to && pet.rest < 0) pet.to = [PETAT[0] + rnd(-2.2, 2.2), PETAT[1] + rnd(-.8, 1)]; if (pet.to) { const ax = pet.to[0] - pet.x, az = pet.to[1] - pet.z; if (Math.hypot(ax, az) < .3) { pet.to = null; pet.rest = rnd(2, 6) } else { v = 1.1; pet.h += angle(Math.atan2(ax, az) - pet.h) * Math.min(1, dt * 3); pet.x += ax / Math.hypot(ax, az) * v * dt; pet.z += az / Math.hypot(ax, az) * v * dt } } }
    pet.sp = v;
  }
  pet.g.position.set(pet.x, 0, pet.z); pet.g.rotation.y = pet.h; o.step(dt, pet.sp); petPut();
}
})();
