// 움직임, 카메라, 화면 버튼
let mode = 'town', started = false, busy = null, V, H, stage, kid, edit = null, sel = null, lastTown, selfie = false, now = 0, setMode, mount, spin = 0,
  spinV = 0, tr, tsc, tcam, drag = null, pid = null, hud, lastDt = .016; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ lightUp, place, attach, detach, snapCam, wipe, enterHouse, exitHouse, dismount, special, playSlide, gotStar, eat, clothPic, thumbKit, thumb, go,
  showMark, collide, size, boot });
const gl = $('gl'), R = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
const cam = new T.PerspectiveCamera(36, 1, .5, 420), camAt = new T.Vector3(), ray = new T.Raycaster(), floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0), v3 = new T.Vector3(), v2 = new T.Vector2();
// 놀이가 ray로 찾은 물건을 feel.js에 알려 주어, 누른 물건이 저절로 말랑하게 튄다
for (const k of ['intersectObject', 'intersectObjects']) { const f = ray[k].bind(ray); ray[k] = (l, ...a) => { const r = f(l, ...a), own = new Set([l].flat()); let o = r[0]?.object; while (o && !own.has(o)) o = o.parent; feelHit(o); return r } }
const S = { wear: { ...WEAR0, ...load(wearKey(), {}) }, stars: load('stars', 0) };
const P = { x: -6, y: 0, z: -10, h: .4, tx: null, tz: null, held: 0, act: null, wait: 0, lim: 0, ride: null, stuck: 0 };
lastTown = [-14, -18.4];
const lights = {};
function lightUp(sc, k, hemi, sun, pos, span) { if (k !== 'town') { hemi *= .95; sun *= 1.2 } const hemi0 = new T.HemisphereLight(k === 'town' ? '#d9ecff' : '#f6f8ff', k === 'town' ? '#c2c596' : '#f2cfae', hemi); sc.add(hemi0); const d = new T.DirectionalLight('#ffe9c4', sun); d.position.set(...pos); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = c.bottom = -span; c.right = c.top = span; c.near = 1; c.far = 110; d.shadow.bias = -.0006; d.shadow.normalBias = .05; d.shadow.radius = 4; sc.add(d, d.target); d.off = pos; lights[k] = d; d.hemi = hemi0 }
const scene = () => mode === 'town' ? V.sc : mode === 'home' ? H.sc : mode === 'lab' ? labScene : mode === 'bus' ? BUS.sc : mode === 'mini' ? MINI.sc : stage, onStage = () => ['stage', 'lab', 'bus', 'mini'].includes(mode);

/* ---------- 장면 진행 ---------- */
const anim = (dur, fn, done) => { busy = { t: 0, dur, fn, done } };
const chain = (...a) => { const n = () => { const s = a.shift(); if (s) anim(s[0], s[1] || (() => { }), n); else busy = null }; n() };
const turnTo = (g, x, z, dt) => { const w = Math.atan2(x - g.position.x, z - g.position.z); g.rotation.y += Math.atan2(Math.sin(w - g.rotation.y), Math.cos(w - g.rotation.y)) * Math.min(1, dt * 6) };
const cheer = (t = 1.8) => { kid.pose = 'cheer'; clearTimeout(cheer.t); cheer.t = setTimeout(() => { if (kid.pose === 'cheer') kid.pose = 'stand' }, t * 1000) };
function place(x, z, h) { if (mode === 'town') townNow(x, z); P.x = x; P.z = z; P.y = 0; P.tx = null; P.act = null; if (h != null) P.h = h; kid.g.position.set(x, 0, z); kid.g.rotation.set(0, P.h, 0) }
function attach(par, x, y, z, pose, rot = [0, 0, 0]) { par.add(kid.g); kid.g.position.set(x, y, z); kid.g.rotation.set(...rot); kid.pose = pose; kid.umb.visible = false }
function detach(x, z, h = 0) { scene().add(kid.g); kid.pose = 'stand'; kid.g.scale.setScalar(1); place(x, z, h) }
function snapCam() { camera(1) }
// 장면 바꾸기: 살짝 어두워졌다가(door면 문이 닫혔다가) 새 장면이 그려진 다음 밝아진다. 덮여 있는 동안에는 눌러도 아무 일이 없다. 바꾸다 오류가 나도 막은 꼭 걷는다
let wipeN = 0;
function wipe(fn, door) {
  const w = $('wipe'), id = ++wipeN, off = () => { if (id === wipeN) w.classList.remove('on') }; w.classList.toggle('door', !!door); w.classList.add('on'); // 겹쳐 부르면 마지막 것이 걷는다
  setTimeout(() => { try { fn(); snapCam() } finally { requestAnimationFrame(() => requestAnimationFrame(off)); setTimeout(off, 500) } }, 340);
}
setMode = function (m) { JOY.end(); shStop(); mode = m; document.body.dataset.mode = m; P.held = 0; hud() };

function enterHouse(who) { if (P.ride) dismount(); snd.door(); lastTown = who ? [HOUSES[who].x, HOUSES[who].z + 6.4] : [-14, -18]; wipe(() => { useHome(who); setMode('home'); H.sc.add(kid.g); kid.umb.visible = false; place(...entrySpot(), 0); petHome(); kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 1600); hud(); talk(atMine() ? '우리 집에 왔다!' : who && !liveIn(who).length ? claimable() ? '빈집이야! 우리 집으로 할까?' : '빈집이야!' : houseName(who || 'home') + '에 놀러 왔다!') }, 1) }
function exitHouse() { if (edit) endEdit(); snd.door(); wipe(() => { if (H.who === 'moon') kid.wear(S.wear); setMode('town'); V.sc.add(kid.g); kid.pose = 'stand'; place(...lastTown, 0); petHome() }, H.who !== 'moon') }
// 집 단추. 탈것을 타고 있으면 내려서 간다: 비행기는 공항에 내린 다음, 배는 선착장에 대 놓고, 경주는 그만두고
function goHome() { if (busy) return; const go = () => enterHouse(myHouse()); if (RC) endRace(); if (!P.ride) return go(); if (boatRide()) { seaHome(); return go() } dismount(go, 1) }
let stageFrom = 'town';
function openCloset() { if (P.ride) dismount(); snd.door(); stageFrom = mode; const at = [P.x, P.z]; wipe(() => { setMode('stage'); stage.add(kid.g); kid.pose = 'stand'; place(0, 0, 0); kid.g.position.y = .04; stageFrom = [stageFrom, at]; tab(curTab); talk('무슨 옷을 입을까?') }) }
function closeCloset() { snd.tap(); wipe(() => { setMode(stageFrom[0]); scene().add(kid.g); place(stageFrom[1][0], stageFrom[1][1], 0); cheer(); talk('멋지다!') }) }

/* ---------- 탈것 ---------- */
mount = function (o) { // 탈 때는 부릉, 크앙 같은 소리만 낸다. 말은 하지 않는다(o.hello는 이제 쓰지 않는다)
  if (P.ride) return; P.ride = o; attach(o.b || o.g.children[0], ...o.seat, 'sit'); kid.g.scale.setScalar(1 / o.g.scale.x); o.v = 0; P.x = o.x; P.z = o.z; P.h = o.h; P.tx = null; P.act = null; P.air = 0;
  ({ car: o.siren ? snd.siren : snd.engine, truck: snd.siren, amb: snd.siren, plane: snd.plane, dino: snd.roar, pet: snd.roar, rex: o.cry }[o.kind] || snd.yay)(); closePet(); jelly(o.b || o.g.children[0], .9); hud(); if (o.kind === 'rex') { $('b-horn').classList.add('hint'); setTimeout(() => $('b-horn').classList.remove('hint'), 6000); setTimeout(() => P.ride === o && !M.cur && o.n < 3 && talk('단추를 누르면 크게 으르렁해!'), 4200) }
};
function dismount(cb, leap) { // leap: 친구 비행기가 하늘에 있어도 내린다(집으로 갈 때만)
  const o = P.ride; if (!o || busy) return; if (boatRide()) return seaOff(o, cb); if (o.kind === 'guest' && P.y > .5 && !leap) return talk('친구가 땅에 내리면 내리자!');
  const off = () => { P.ride = null; P.y = 0; rideAway(o); o.x = P.x; o.z = P.z; o.h = P.h; o.v = 0; const s = o.kind === 'plane' ? 5.4 : o.kind === 'rex' ? 3.6 : 2.6; const c = [[Math.cos(P.h) * s, -Math.sin(P.h) * s], [-Math.cos(P.h) * s, Math.sin(P.h) * s]].map(d => [P.x + d[0], P.z + d[1]]).sort((a, b) => o.kind === 'plane' || Math.abs(a[1] - b[1]) < 1 ? Math.hypot(...a) - Math.hypot(...b) : b[1] - a[1])[0]; detach(...c, 0); o.act.x = o.x; o.act.z = o.z; collide(.6); kid.bounce(.16); hud(); cb?.() };
  if (o.kind !== 'plane' || P.y < .3) return off();
  snd.plane(); const x = P.x, y = P.y, z = P.z, far = clamp(Math.hypot(x - 44, z - 30) / 16, 1.6, 6); let px = x, pz = z;
  if (o.ufo) { const cx = o.x0, cz = o.z0; return anim(far + 1.5, k => { const a = Math.min(1, k / .65), e = a * a * (3 - 2 * a), q = Math.max(0, (k - .65) / .35); P.x = lerp(x, cx, e); P.z = lerp(z, cz, e); P.y = lerp(y, 0, q * q * (3 - 2 * q)); o.g.position.set(P.x, P.y, P.z); o.g.rotation.y = P.h += .03; o.b.rotation.set(0, 0, 0) }, () => { busy = null; P.h = Math.PI; o.g.rotation.y = P.h; off() }) }
  const c = new T.CatmullRomCurve3([[x, y, z], [x + Math.sin(P.h) * 12, y, z + Math.cos(P.h) * 12], [lerp(x, 44, .7), y * .9, 52], [44, 5, 40], [44, .4, 26], [44, 0, 17]].map(p => new T.Vector3(...p)));
  anim(far + 2.5, k => { const q = c.getPointAt(1 - (1 - k) ** 1.4), w = Math.atan2(q.x - px, q.z - pz); if (Math.hypot(q.x - px, q.z - pz) > .02) P.h += Math.atan2(Math.sin(w - P.h), Math.cos(w - P.h)) * .12; px = q.x; pz = q.z; P.x = q.x; P.y = q.y; P.z = q.z; if (k > .96) P.h = lerp(P.h, P.h > 0 ? Math.PI : -Math.PI, .2); o.g.position.set(P.x, P.y, P.z); o.g.rotation.y = P.h; o.b.rotation.z *= .94 }, () => { busy = null; P.h = Math.PI; o.g.rotation.y = P.h; o.b.rotation.set(0, 0, 0); off() });
}
function special() {
  const o = P.ride; if (!o) return; const f = (o.kind === 'truck' && aimWater()) || [Math.sin(P.h), Math.cos(P.h)];
  if (o.kind === 'boat') { tone(150, 150, 0, .8, 'sawtooth', .1); tone(190, 190, 0, .8, 'sawtooth', .07); } if (o.kind === 'amb') snd.siren(); if (o.kind === 'art') { snd.yay(); burst(V.sc, P.x, 4, P.z, undefined, 30, 6) } if (o.kind === 'car') { o.siren ? snd.siren() : snd.horn(); burst(V.sc, P.x + f[0] * 2, 2, P.z + f[1] * 2, ['#ffd93b', '#fff'], 10, 5) }
  if (o.kind === 'truck') { snd.water(); for (let i = 0; i < 8; i++) setTimeout(() => { for (let j = 0; j < 7; j++) { const m = add(V.sc, ball(.16, 8), '#8fe3ff', P.x + f[0] * 2, 2.8, P.z + f[1] * 2, { flat: 1 }); m.v = new T.Vector3(f[0] * 13 + rnd(-1.2, 1.2), rnd(5, 7), f[1] * 13 + rnd(-1.2, 1.2)); m.life = 1.3; m.g = 12; bits.push(m) } }, i * 90) }
  if (o.kind === 'plane') { snd.yay(); burst(V.sc, P.x, P.y + 1, P.z, undefined, 46, 8, 5) }
  if (o.kind === 'rex') o.cry();
  if (o.kind === 'dino' || o.kind === 'pet') { snd.roar(); burst(V.sc, P.x + f[0] * 3, 5.5, P.z + f[1] * 3, ['#5ccf76', '#ffd93b'], 16) }
}
function playSlide() { snd.tap(); kid.g.rotation.y = 0; chain([.5, k => { P.x = lerp(-16, -17.3, k); P.z = lerp(11, 6, k) }], [.4, k => { P.x = lerp(-17.3, -16, k); P.z = lerp(6, 3.2, k) }], [1.1, k => { P.y = k * 2.55; P.z = lerp(3.2, 4.7, k) }], [.25, () => { kid.pose = 'sit' }], [.9, k => { const q = k * k; P.z = lerp(4.7, 10.2, q); P.y = lerp(2.3, 0, q); if (k < .1) tone(400, 1100, 0, .7) }], [.1, k => { P.y = 0; cheer(); if (k >= 1) { burst(V.sc, P.x, 1, P.z); talk('슈웅! 재밌다!') } }]) }
function gotStar(s) { stars(1); snd.star(); burst(V.sc, s.position.x, s.position.y, s.position.z, ['#ffd93b', '#fff3b8'], 14, 4); if (S.stars % 10 === 0) { talk(`우와! 별을 ${S.stars}개 모았어!`); snd.yay(); for (let i = 0; i < 5; i++) setTimeout(() => burst(V.sc, P.x + rnd(-6, 6), P.y + rnd(5, 9), P.z - 3, undefined, 34, 7, 6), i * 350); if (!P.ride) cheer(3) } }

/* ---------- 집 안에서 하는 일 ---------- */
const back = o => { if (o.hang && !o.w) return inHome(o.x, -1.6, .8, 1, 1); const b = o.on || o, d = b.rad + .8; return inHome(b.x + Math.sin(b.r) * d, b.z + Math.cos(b.r) * d, .8, 1, 1) };
const sitOn = (o, p, dur, text, fx, rot) => { attach(o.m, ...p, 'sit', rot); kid.g.scale.setScalar(1 / o.g.scale.x); sitFx(o.g, 1); talk(text); fx?.(); chain([dur], [.01, () => detach(...back(o), 0)]) };
const foods = [['사과', p => { add(p, ball(.24), '#ff4b3e'); add(p, cyl(.02, .02, .14), wood2, 0, .27) }], ['바나나', p => add(p, torus(.28, .09, 2.4), '#ffd93b')], ['당근', p => add(p, cyl(.13, .02, .55), '#ff8a2e', 0, 0, 0, { r: [0, 0, 1.2] })], ['생선구이', p => { add(p, ball(.26), '#8fa9c9', 0, 0, 0, { s: [1.3, .7, .4] }); add(p, cyl(.01, .2, .25, 4), '#8fa9c9', -.4, 0, 0, { r: [0, 0, -1.57], s: [1, 1, .3] }) }], ['딸기', p => { add(p, ball(.22), '#ff4b5e', 0, 0, 0, { s: [1, 1.2, 1] }); add(p, cyl(.02, .16, .1, 6), '#3fae67', 0, .25) }]];
const HOMEACT = {
  bed: o => { const p = prop(o.t); attach(o.m, ...p.lie.at(-1), 'sleep', [-Math.PI / 2, 0, 0]); kid.g.scale.setScalar(1 / o.g.scale.x); const b = bedQuilt(o, p.lie.length - 1); $('night').classList.add('on'); talk('아이 졸려. 잘 자!'); [523, 440, 392, 330, 349, 330, 294, 262].forEach((f, i) => tone(f, f, .8 + i * .42, .6, 'sine', .1)); chain([5.2], [.01, () => { $('night').classList.remove('on'); o.m.remove(b); detach(...back(o), 0); cheer(2); snd.yay(); talk('좋은 아침!') }]) },
  piano: () => openPiano(), desk: () => openDraw(), wardrobe: () => openCloset(),
  /* 소파와 의자는 props.js에서 종류로 */
  toilet: o => sitOn(o, [0, .42, .25], 3, '쉬이이! 응가도 했다!', () => { noise(.3, 1.4, 2600, .05); setTimeout(() => { snd.water(); talk('물 내리고, 손 씻으러 가자!') }, 2700) }),
  sink: o => { kid.pose = 'work'; kid.g.rotation.y = o.r + Math.PI; talk('치카치카! 뽀득뽀득!'); snd.water(); const n = [0, 1, 2, 3, 4].map(i => setTimeout(() => { snd.bubble(); burst(H.sc, o.x, 2.2, o.z + .4, ['#fff', '#cdeeff', '#e6f8ff'], 9, 2.5, 1.5) }, i * 480)); chain([2.7], [.01, () => { place(P.x, P.z, 0); cheer(); talk('깨끗해졌다!') }]) },
  bath: o => sitOn(o, [-.3, .5, -.1], 4, '첨벙첨벙! 거품 목욕!', () => { snd.water(); for (let i = 0; i < 6; i++) setTimeout(() => { snd.bubble(); burst(H.sc, o.x, 1.8, o.z, ['#fff', '#cdeeff', '#ffd9ec'], 10, 3, 1.5) }, i * 600) }),
  tv: o => { const r = o.m.userData.robot; r.dance = 5; snd.robot(); talk('로봇 만화다!'); cheer(2.5) }, robottoy: o => { o.m.userData.robot.dance = 4; snd.robot(); talk('삐리삐리! 춤춰라!'); cheer(2.5) },
  fridge: () => eat(), table: () => eat(), stove: () => openCook(), drum: o => { [0, .2, .4, .5, .6, .9].forEach(t => { tone(140, 60, t, .2, 'sine', .35); noise(t, .08, 400, .2) }); hop(o); cheer(); talk('둥둥 딱! 북을 치자!') }, aquarium: o => { snd.bubble(); hop(o); talk('물고기야, 안녕!') }, rocket: o => { snd.plane(); hop(o); burst(H.sc, o.x, .4, o.z + .5, ['#ff9a2e', '#ffd93b'], 26, 4); talk('삼, 이, 일, 발사!') }, xmas: o => { snd.star(); hop(o); burst(H.sc, o.x, 3, o.z + .6, undefined, 26, 5); talk('반짝반짝 트리다!') }, castle: o => { snd.yay(); hop(o); cheer(); talk('나는 이 성의 왕이다!') },
  lamp: o => { snd.tap(); const m = o.m.children[2]; m.material = m.material.clone(); m.material.emissiveIntensity = m.lit ? .45 : 1.3; m.lit = !m.lit }, teddy: () => { cheer(); snd.star(); talk('곰돌아, 사랑해!') },
  dinotoy: o => { snd.roar(); hop(o); talk('공룡이다! 크앙!') }, rextoy: o => { snd.roar(); hop(o); talk('나는 티라노다!') }, cartoy: o => { snd.horn(); hop(o); talk('빵빵!') }, balloon: o => { hop(o); snd.star(); talk('풍선이 둥실둥실!') }, shelf: () => { snd.tap(); cheer(); talk(pick(['무슨 책을 읽을까? 공룡 책!', '옛날 옛날에, 아기 공룡이 살았어요!'])) }, plant: o => pourPlay({ n: '화분에 물 주기', ask: '물뿌리개를 들고 화분에 물을 줘!', mk: () => sized(furnOf(o.t, o.c, o.c2), 2.3, 0), top: 2, text: '쑥쑥 자라라!', then: () => { hop(o); snd.star(); cheer(1.6); burst(H.sc, o.x, 2, o.z, ['#ff86b5', '#ffd93b', '#fff'], 18, 4) } }), frame: () => { snd.star(); cheer(); talk('내가 그린 그림이야!') }
};
const bedQuilt = (o, i = 0) => { const p = prop(o.t), [w, h, d, x, y, z] = p.q, a = p.lie[i], b = p.lie[0]; return add(o.m, rbox(w, h, d, .4), p.qc ? o.c2 ? FCOL[o.c2 - 1] : p.qc : FCOL[o.c], x + a[0] - b[0], y + a[1] - b[1], z + a[2] - b[2]) }; // 누운 사람 위에 덮는 이불
const hop = o => { o.hop = 1 };
function eat() { const [n, f] = pick(foods), g = grp(kid.b, 0, 1.45, .85); f(g); P.h = 0; kid.g.rotation.y = 0; kid.pose = 'work'; talk(n + '! 냠냠냠!'); setTimeout(snd.bite, 400); chain([.5, k => g.scale.setScalar(k)], [1.5, k => g.scale.setScalar(1 - k * .85)], [.01, () => { kid.b.remove(g); kid.pose = 'stand'; cheer(1.5); snd.star(); burst(H.sc, P.x, 2.4, P.z + .6) }]) }

/* ---------- 옷장 화면 ---------- */
const SLOTS = { hat: ['모자', HATS], top: ['윗옷', TOPS], pants: ['바지', PANTS], shoes: ['신발', SHOES], acc: ['소품', ACCS], hair: ['머리색', HAIR] }; let curTab = 'hat', tkid;
$('tabs').innerHTML = Object.entries(SLOTS).map(([k, v]) => `<button data-t="${k}">${v[0]}</button>`).join('');
function clothPic(t, k) { tkid ??= makeKid(WEAR0); return thumb('w' + t + k, () => { tkid.wear({ ...WEAR0, [t]: k }); tkid.g.rotation.y = t === 'acc' && CBACK(k) ? 2.5 : t === 'shoes' && (k === 'wing' || k === 'jet') ? -1.2 : -.3; return tkid.g }, { hat: [CTALL.has(k) ? 2.35 : 2.05, CTALL.has(k) ? 2.7 : 2.1], hair: [1.8, 1.7], top: [CWIDE.has(k) ? .8 : 1, CWIDE.has(k) ? 1.95 : 1.5], pants: [.5, 1.45], shoes: [.2, .95], acc: k === 'balloon' ? [1.9, 4.2] : k === 'dragonw' ? [1.2, 3.1] : CFACE.has(k) ? [1.75, 1.7] : [1.2, 2.7] }[t]) }
function tab(t) {
  curTab = t; for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.t === t); tkid ??= makeKid(WEAR0); const set = SLOTS[t][1];
  $('clothes').innerHTML = Object.keys(set).filter(k => !locked(t + ':' + k)).map(k => `<button data-k="${k}" aria-label="${set[k][0]}" aria-pressed="${S.wear[t] === k}">${k === 'none' ? ico('x') : `<img alt="" src="${clothPic(t, k)}">`}</button>`).join('');
}
$('tabs').onclick = e => { const t = e.target.dataset.t; if (t) { snd.tap(); say(SLOTS[t][0]); tab(t) } };
$('clothes').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; S.wear[curTab] = k; save(wearKey(), S.wear); kid.wear(S.wear); spinV = 9; snd.star(); say(SLOTS[curTab][1][k][0]); burst(stage, 0, 2, .6, undefined, 14, 4); for (const q of $('clothes').children) q.setAttribute('aria-pressed', q === b) };
$('wear-ok').onclick = closeCloset; $('wear-mix').onclick = () => { for (const t in SLOTS) S.wear[t] = pick(Object.keys(SLOTS[t][1]).filter(k => !locked(t + ':' + k))); save(wearKey(), S.wear); kid.wear(S.wear); spinV = 12; snd.yay(); burst(stage, 0, 2, .6); tab(curTab) };

/* ---------- 작은 그림 만들기 ---------- */
const thumbs = {}; 
function thumbKit() { if (tr) return; tr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); tsc = new T.Scene(); tsc.add(new T.HemisphereLight('#fff', '#e8d2c0', 2.3)); const d = new T.DirectionalLight('#fff3dd', 2); d.position.set(3, 6, 6); tsc.add(d); tcam = new T.PerspectiveCamera(24, 1, .1, 200) }
// (project를 쓰지 않는 까닭: cover.js가 누르는 순간의 project를 만질 자리로 적는다) 그림틀에 꽉 차게: 화면에 비친 너비와 높이를 재서 카메라를 가운데로 옮기고 당긴다. 그래서 납작하거나 길쭉한 것도 다른 그림과 크기가 비슷하다
function fitPic(o) {
  o.updateWorldMatrix(true, true); tcam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const v = new T.Vector3();
  o.traverseVisible(m => { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh) return; const p = g.attributes.position, n = Math.max(1, p.count / 700 | 0); for (let i = 0; i < p.count; i += n) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(tcam.matrixWorldInverse).applyMatrix4(tcam.projectionMatrix); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y) } });
  const k = Math.max(x1 - x0, y1 - y0) / 2; if (!(k > .05)) return; const z = k / .9, e = tcam.projectionMatrix.elements; // 화면을 밀고 키우는 것은 투영만 고쳐서 보는 각도는 그대로다
  e[8] += (x0 + x1) / 2; e[9] += (y0 + y1) / 2; for (const i of [0, 4, 8, 12]) e[i] /= z; for (const i of [1, 5, 9, 13]) e[i] /= z; tcam.projectionMatrixInverse.copy(tcam.projectionMatrix).invert();
}
function thumb(key, make, frame, px = 220) { if (thumbs[key]) return thumbs[key]; thumbKit(); tr.setSize(px, px, false); tcam.aspect = 1; const o = make(); tsc.add(o); if (typeof frame === 'function') frame = frame(o); const fb = frame?.isBox3 ? frame : 0, b = fb || new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); if (fb) frame = 0; let r = Math.max(s.x, s.y, s.z) * 1.12; if (frame) { c.set(0, frame[0], 0); r = frame[1] } const d = r / 2 / Math.tan(.2094) + (frame ? 0 : s.z * .3); tcam.position.set(c.x + d * (frame ? 0 : .35), c.y + d * (frame ? .06 : .3), c.z + d * .93); tcam.lookAt(c); tcam.updateProjectionMatrix(); if (!frame && !fb) fitPic(o); tr.render(tsc, tcam); tsc.remove(o); return thumbs[key] = tr.domElement.toDataURL() }

/* ---------- 손가락과 마우스 ---------- */
const xy = e => { const r = gl.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); return v2 };
const groundAt = p => { ray.setFromCamera(p, cam); return ray.ray.intersectPlane(floorPlane, v3) ? v3 : null };
const find = (list, key) => { ray.setFromCamera(v2, cam); const h = ray.intersectObjects(list, true)[0]; let o = h?.object; while (o && !o.userData[key]) o = o.parent; return o?.userData[key] };
 const ptr = new T.Vector2();
gl.addEventListener('pointerdown', e => {
  if (edit) return decoDown(e); if (hvDown(e)) return; if (started && pid !== null && mode === 'mini') MINI.tap2?.(); if (!started || pid !== null) return; pid = e.pointerId; try { gl.setPointerCapture(pid) } catch { } ptr.copy(xy(e));
  if (onStage()) { if (mode === 'stage') drag = { x: e.clientX }; if (mode === 'bus') busTap(); if (mode === 'mini') { drag = { mini: 1 }; if (!$('fight').hidden || MINI.joy) JOY.start(e); MINI.down?.() } return } $('skies').hidden = true; if (busy) return; if (SH.t) return shTap(); if (!edit && SEA.f) return fishTap();
  if (P.ride?.kind !== 'guest') { if (!AUTO) { P.act = null; P.tx = null; P.way = null } JOY.start(e) } else tapAt();
});
gl.addEventListener('pointermove', e => { if (edit) return decoMove(e); if (e.pointerId !== pid) return; ptr.copy(xy(e)); if (shMove(e)) return; if (JOY.id === pid) return JOY.push(e); if (!drag) return; if (drag.mini) return MINI?.move?.(); if (mode === 'stage') { spin += (e.clientX - drag.x) * .012; drag.x = e.clientX } });
const up = e => { if (edit) return decoUp(e); if (e.pointerId !== pid) return; pid = null; P.held = 0; const t = JOY.end(); if (t && mode === 'mini') MINI.tapUp?.(); if (t && e.type === 'pointerup' && !busy && !edit && (mode === 'town' || mode === 'home')) { v2.set(t.x, t.y); ptr.copy(v2); tapAt() } drag = null };
gl.addEventListener('pointerup', up); gl.addEventListener('pointercancel', up);
// 콕 누르기: 가까이 있는 것만 만진다. 멀리 있으면 걸어가지 않고 가까이 가 보자고 알려 준다
let tapping = 0;
function tapAt() {
  { const r = gl.getBoundingClientRect(); tapRing(r.left + (v2.x + 1) / 2 * r.width, r.top + (1 - v2.y) / 2 * r.height) }
  tapping = 1; swiftSee(); try { tapDo() } finally { tapping = 0 }
}
function tapDo() {
  if (raidTap()) return; if (putTap() || hgTap() || seaTap() || playTap()) return; if (tapHost()) return; if (mode === 'home') { const o = find(H.picks.filter(g => g.visible), 'item'); if (o && HOMEACT[o.t]) { snd.tap(); hop(o); if (stairGo(o)) return; const [x, z] = stairAt(o) || back(o); go(x, z, { run: () => HOMEACT[o.t](o), r: .7 }); return } if (!o && entryTap()) return; signTap() }
  else { let a = find(V.picks, 'act'); a = tapSmall(a) || a; if (a) { snd.tap(); if (a.obj.parent && !a.still) jelly(V.rides.some(r => r.act === a) ? a.obj.children[0] : a.obj); if (P.ride && a === P.ride.act) return special(); if (a.still) return a.run(); if (P.ride?.kind !== 'plane' && !(((M.cur && !(M.i === 0 && step()?.at()?.act === a)) || RC || P.ride?.kind === 'guest') && P.ride)) { if (P.ride && V.rides.some(r => r.act === a)) { dismount(); } a.poke?.(); go(a.x, a.z, a); return } } else signTap() }
}
// 작은 것은 48픽셀까지 빗나가도 잡힌다. 곤충(small 2)은 나무나 건물과 겹쳐도 먼저, 나머지(small 1)는 다른 것을 누르지 않았을 때만. 누를 수 있는 거리는 go와 같다
function tapSmall(hit) {
  if (P.ride) return null; let best = null, bd = 48;
  for (const a of V.acts) { if (!a.small || (hit && a.small < 2) || !a.obj.visible || Math.hypot(a.x - P.x, a.z - P.z) > a.r + 4.5) continue; a.obj.getWorldPosition(v3); v3.y += .25; v3.project(cam); const d = Math.hypot((v3.x - v2.x) * gl.clientWidth, (v3.y - v2.y) * gl.clientHeight) / 2; if (d < bd) { bd = d; best = a } }
  return best;
}
let camX = 4.5;
function go(x, z, act) { if (tapping && Math.hypot(x - P.x, z - P.z) > (act?.r || 1) + (P.ride ? 7 : 4.5)) return talk('조금 더 가까이 가 보자!'); P.tx = x; P.tz = z; P.act = act || null; P.wait = 0; P.lim = 0; P.way = null; const over = mode === 'town' && nextWay(x, z); if (over) { P.way = over; P.lim = 26; P.gx = x; P.gz = z; return showMark(x, z) } const a = act?.via && P.z < 36, b = P.z > 36.4 && z < 29 && P.x > -17 && P.x < 49; if (mode === 'town' && (a || b)) { const gx = [0, 20, 36].reduce((m, q) => Math.abs(q - P.x) + Math.abs(q - x) < Math.abs(m - P.x) + Math.abs(m - x) ? q : m); P.way = a ? [[gx, 26], [gx, 38.6]] : [[gx, 38.6], [gx, 26]]; if (a && P.z > 26) P.way.shift(); P.gx = x; P.gz = z } if (mode === 'town' && !P.way && z > -62) { const gx = Math.abs(P.x + 7) + Math.abs(x + 7) < Math.abs(P.x - 17.5) + Math.abs(x - 17.5) ? -7 : 17.5, up = act?.back && P.z > -28, dn = P.z < -28 && z > -21; if (up || dn) { P.way = up ? [[act.x, -18.5], [act.x, -29.5]] : [[gx, -29.5], [gx, -18.5]]; if (up && P.z < -21) P.way = [[act.x, -29.5]]; P.gx = x; P.gz = z } } showMark(x, z) }
function showMark(x, z) { if (mode === 'town') { V.mark.visible = true; V.mark.position.set(x, .12, z); V.mark.t = 0 } }
function follow() { P.way = null; if (P.ride?.kind === 'plane') return; if (!JOY.on) return; const a = homeYaw(), s = Math.sin(a), c = Math.cos(a); let x = P.x + (JOY.x * c + JOY.y * s) * JOY.m * 7, z = P.z + (JOY.y * c - JOY.x * s) * JOY.m * 7; /* 집이 돌아가 있으면 화면에 보이는 쪽으로 */ if (mode === 'home') [x, z] = inHome(x, z, 1, 1, .8); else { const d = Math.hypot(x, z); if (d > 64 && P.z > -48 && !seaGround(x, z) && !isleAt(P.x, P.z, 1) && !onPier() && !brAt(P.x, P.z) && !swimCan(x, z) && !swimCan(P.x, P.z)) { x *= 64 / d; z *= 64 / d } } P.tx = x; P.tz = z }

/* ---------- 움직이기 ---------- */
function collide(r) {
  if (mode === 'home') { for (const o of H.items) { const q = o.rad * .72; if (!q || o.y) continue; const dx = P.x - o.x, dz = P.z - o.z, d = Math.hypot(dx, dz) || .01; if (d < q + .3) { P.x = o.x + dx / d * (q + .3); P.z = o.z + dz / d * (q + .3) } } gapStop(P, .45); [P.x, P.z] = inHome(P.x, P.z); return }
  // 걸을 때는 기둥, 가로등, 팻말처럼 가는 것에 걸리지 않고, 나무는 줄기만큼만 막는다
  const foot = r < 1; if (foot) r = .4; for (const o of P.ride && P.y < 1 && V.stops ? V.obs.concat(V.stops) : V.obs) { const dx = P.x - o.x, dz = P.z - o.z; if (o.r) { if (foot && o.r <= .5) continue; const d = Math.hypot(dx, dz) || .01, q = (foot && o.r === .8 ? .4 : o.r) + r; if (d < q) { P.x = o.x + dx / d * q; P.z = o.z + dz / d * q } } else { const px = o.w + r - Math.abs(dx), pz = o.d + r - Math.abs(dz); if (px > 0 && pz > 0) px < pz ? P.x += Math.sign(dx) * px : P.z += Math.sign(dz) * pz } }
  if (brWalk() || seaWalk() || swimPush()) return; if (P.z < -48) return nextClamp(); const d = Math.hypot(P.x, P.z), L = P.ride ? 60 : 67; if (d > L) { P.x *= L / d; P.z *= L / d }
}
// 조이스틱으로 걷다가 무엇에 부딪히면 멈추지 않고 가까운 쪽으로 돌아간다. 집 문 앞에서는 멈춰야 들어갈 수 있다
function skirt(bx, bz, l) {
  const px = P.x - bx, pz = P.z - bz, d = Math.hypot(px, pz); if (d < l * .25) { if (now - P.skT > .4) P.sk = 0; return }
  const tx = -pz / d, tz = px / d, a = tx * JOY.x + tz * JOY.y; if (!P.sk) { const b = V.obs.find(o => !o.r && Math.abs(bx - o.x) < o.w + .7 && Math.abs(bz - o.z) < o.d + .7); if (b && b.w > 3 && bz > b.z && pz > 0 && Math.abs(bx - b.x) < 1.8) return; const q = b && Math.abs(a) < .5 ? tx * (bx - b.x) + tz * (bz - b.z) : a; P.sk = q < 0 ? -1 : 1 }
  P.skT = now; if (a * P.sk > .75) return; const k = Math.min(1, d / l) * l * .85 * P.sk; P.x += tx * k; P.z += tz * k; collide(.6)
}
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
function move(dt) {
  const o = P.ride; if (o?.kind === 'guest') return guestMove(); const hw = hdMove(dt); if (hw !== null) return hw; if (o?.kind === 'boat') return boatMove(dt); if (JOY.on) { P.act = null; P.held = 1 } if (JOY.on) follow(); if (mode === 'home') entryPush(dt); let sp = 0;
  if (o?.kind === 'plane') {
    P.air += dt; o.v = lerp(o.v, o.speed, dt * .9); P.y = lerp(P.y, P.air > 1.3 ? 13 : 0, dt * .8); let turn = 0;
    if (P.air > 2) { let w = null; if (JOY.on) w = Math.atan2(JOY.x, JOY.y); else if (Math.hypot(P.x, P.z) > 72 && Math.hypot(P.x - N2.x, P.z - N2.z) > N2.r + 14 && Math.hypot(P.x - N3.x, P.z - N3.z) > N3.r + 14) w = Math.atan2(-P.x, -P.z); if (w !== null) turn = clamp(angle(w - P.h), -1, 1) } P.h += turn * dt * 1.5; P.x += Math.sin(P.h) * o.v * dt; P.z += Math.cos(P.h) * o.v * dt;
    o.g.position.set(P.x, P.y, P.z); o.g.rotation.y = P.h; o.b.rotation.z = lerp(o.b.rotation.z, -turn * .55, dt * 4); o.b.rotation.x = lerp(o.b.rotation.x, P.air > 1.3 && P.y < 11 ? -.22 : 0, dt * 3); if (Math.random() < dt * 9 && P.y > 2) { const m = add(V.sc, ball(.3, 10), mat('#ffffff', { transparent: true, opacity: .55 }), P.x - Math.sin(P.h) * 4.8 + rnd(-.5, .5), P.y + 1.4 + rnd(-.4, .4), P.z - Math.cos(P.h) * 4.5, { flat: 1 }); m.v = new T.Vector3(0, .3, 0); m.g = 0; m.life = 1.6; bits.push(m) } return o.v
  }
  if (P.tx !== null) {
    if (P.way) { const w = P.way[0]; if (w && Math.hypot(w[0] - P.x, w[1] - P.z) < (o ? 3 : 1)) P.way.shift(); if (P.way.length) [P.tx, P.tz] = P.way[0]; else { P.tx = P.gx; P.tz = P.gz; P.way = null } } else if (P.act && P.act.obj) { P.tx = P.act.x; P.tz = P.act.z } const dx = P.tx - P.x, dz = P.tz - P.z, d = Math.hypot(dx, dz), r = P.act ? (o ? P.act.r + 4 : P.act.r) : o ? 1.4 : .25; P.wait += dt;
    if ((!P.way && d < r) || (P.act && P.wait > (o ? 18 : 14) + P.lim)) { const a = P.act; P.tx = null; P.act = null; P.way = null; if (a) { if (o) dismount(); if (d > r && !o) place(a.x ?? P.x, a.z ?? P.z); P.h = Math.atan2(dx, dz); a.run() } }
    else {
      const [mx, mz] = !o && mode === 'home' && !JOY.on ? gapWay(P.x, P.z, P.tx, P.tz) : [P.tx, P.tz], ex = mx - P.x, ez = mz - P.z, e = Math.hypot(ex, ez) || .01, w = Math.atan2(ex, ez), da = angle(w - P.h); if (o) { P.h += clamp(da, -1, 1) * dt * 3; o.v = lerp(o.v, o.speed * clamp(Math.cos(da), .3, 1) * clamp(d / 5, .35, 1), dt * 3); sp = o.v; P.x += Math.sin(P.h) * sp * dt; P.z += Math.cos(P.h) * sp * dt } else { P.h += da * Math.min(1, dt * 12); sp = (mode === 'home' ? 5 : AUTO ? 10.5 : 7.5 * brPace()) * (JOY.on ? JOY.m : 1) * (CO?.held ? .62 : 1); P.x += ex / e * Math.min(e, sp * dt); P.z += ez / e * Math.min(e, sp * dt) }
      const bx = P.x, bz = P.z; collide(o ? 1.7 : .6); if (!o && JOY.on && mode === 'town' && !swimming() && !brOn()) skirt(bx, bz, sp * dt); if ((!P.held || (!o && mode === 'town' && isleAt(P.x, P.z, -1.5))) && Math.hypot(P.x - bx, P.z - bz) > sp * dt * .8) { P.stuck += dt; if (P.stuck > .5) { const s = P.side ??= pick([-1, 1]); P.x += Math.cos(w) * s * sp * dt * 1.3; P.z -= Math.sin(w) * s * sp * dt * 1.3 } if (!P.act && P.stuck > 1.6) P.tx = null } else { P.stuck = Math.max(0, P.stuck - dt * .7); if (!P.stuck) P.side = null }
      if (!o && (P.foot = (P.foot || 0) + dt) > .32) { P.foot = 0; if (!swimming()) snd.step() }
    }
  } else if (o) { o.v = lerp(o.v, 0, dt * 5); sp = o.v > .3 ? o.v : 0; P.x += Math.sin(P.h) * sp * dt; P.z += Math.cos(P.h) * sp * dt; collide(1.7) }
  if (o) { o.g.position.set(P.x, 0, P.z); o.g.rotation.y = P.h; o.x = P.x; o.z = P.z } return sp;
}
let fov0 = 36; const camP = new T.Vector3(), want = new T.Vector3(), look = new T.Vector3();
function camera(k) {
  const tall = cam.aspect < 1 ? 1.7 : 1, eye = mode === 'mini' && MINI.eye?.w ? MINI.eye : null; cam.fov = eye ? lerp(36, 70, eye.w) : 36; if (mode === 'home' && hvTurn(k)) k = Math.max(k, Math.min(1, lastDt * 16));
  if (mode === 'mini') { const c = MINI.cam(cam.aspect); want.set(c[0], c[1], c[2]); look.set(c[3], c[4], c[5]); if (c[6]) cam.fov = c[6]; if (MINI.cut) { MINI.cut = 0; k = 1 } if (hvG) k *= 2.5 }
  else if (mode === 'bus') { const a = cam.aspect; want.set(a > 1 ? .1 : 1.2, 3.1, a > 1.9 ? 10.6 : a > 1 ? 13 : 17); look.set(a > 1 ? .1 : 1.2, 2.55, -1) }
  else if (mode === 'lab') { const w = cam.aspect > 1; const s = cam.aspect > 1.8 ? 3.9 : 2.7; want.set(w ? s : 0, 3, w ? 13 : 16); look.set(w ? s : 0, w ? 1.75 : -.9, 0) }
  else if (mode === 'stage') { const w = cam.aspect > 1; want.set(0, 2, w ? 8.2 : 11.5); look.set(w ? 1.25 : 0, w ? 1.25 : -.4, 0); if (w) want.x = 1.25; if (w && CS.on) want.x = look.x = 1.75 }
  else if (mode === 'town' && GD.sit) { want.set(GD.x + .4, 5.4, GD.z + 13.5 * tall); look.set(GD.x + .4, 1.9, GD.z - 1); k *= .35 }
  else if (mode === 'town' && NT.sky) { want.set(P.x, 2.3, P.z + 11 * tall); look.set(P.x, 5.6, P.z - 8); k *= .6 }
  else if (selfie && !P.ride) { want.set(P.x + .5, P.y + 2.1, P.z + 4.4); look.set(P.x, P.y + 1.5, P.z) }
  else if (mode === 'home' && edit) decoCam(tall);
  else if (mode === 'home' && lfCam(tall)) { homeView(0); k *= hvG ? 2 : .7 }
  else if (mode === 'home') { const b = H.box?.[H.fl] || { x0: -18, x1: 18, z1: 4.4 }, m = cam.aspect < 1 ? 2 : 5, mid = (b.x0 + b.x1) / 2; camX = b.x1 - b.x0 > m * 2 ? clamp(P.x, b.x0 + m, b.x1 - m) : mid; if ((H.deep?.[H.fl] || 1) > 1 || H.wide?.[H.fl]) { const z = clamp(P.z, -1, b.z1 - 3); want.set(camX, 10.5 * tall, z + 16.5 * tall); look.set(camX, 1.3, z - .8) } else { want.set(camX, 5.2, 17.2 * tall); look.set(camX, 2.25, -.8) } homeView(1); if (hvG) k = Math.max(k, Math.min(1, lastDt * 16)) } // 앞으로 넓힌 집은 조금 위에서 내려다본다
  else if (SEA.f) { fishCam(tall); k *= .8 }
  else if (raidCam(tall)) k *= .7;
  else if (chatCam(tall)) k *= .7;
  else if (boatRide()) seaCam(tall);
  else { const o = P.ride, d = (o ? o.kind === 'plane' || o.high ? 29.5 : o.kind === 'rex' ? 27.5 : 25.5 : 20.5) * tall * LEAD.cd, e = o?.kind === 'plane' || o?.high ? .5 : .62; want.set(P.x, P.y + d * e + 1, P.z + d); look.set(P.x, P.y + (o?.kind === 'rex' ? 2.4 : 1.4), P.z - 2.2); for (const q of [want, look]) { q.x += LEAD.cx; q.z += LEAD.cz } if (!started) { const a = now * .06; want.set(Math.sin(a) * 34, 19, 30 + Math.cos(a) * 8); look.set(0, 0, -6) } }
  k = Math.min(1, k); camP.lerp(want, k); camAt.lerp(look, k); cam.position.copy(camP); if (mode === 'town') cam.position.y += rexShake(); cam.lookAt(camAt); if (cam.fov !== fov0) { fov0 = cam.fov; cam.updateProjectionMatrix() }
  if (eye) { cam.position.lerp(eye.p, eye.w); cam.quaternion.slerp(eye.q, eye.w) } // 놀이가 m.eye = { w, p, q }를 주면 w(0~1)만큼 1인칭 눈으로 옮겨 간다
}
let sw = 0, sh = 0; // 아이폰은 화면을 돌린 직후 크기를 늦게 알려 주므로 매 순간 실제 크기를 확인한다
function size() { const w = gl.clientWidth, h = gl.clientHeight; if (!w || !h || (w === sw && h === sh)) return; sw = w; sh = h; R.setPixelRatio(swiftNow(0)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() } addEventListener('resize', size);

hud = function () {
  const t = mode === 'town', o = P.ride; const pu = t && onPu(); $('b-home').hidden = !t || pu; $('b-out').hidden = mode !== 'home' && !pu; $('b-deco').hidden = !atMine() || !H.p; $('b-tl').hidden = $('b-tr').hidden = mode !== 'home' || !H.p; if (V.hs && typeof GST !== 'undefined') visitHud(); $('b-claim').hidden = !claimable(); $('b-miss').hidden = pu || !t && mode !== 'home'; $('b-net').hidden = !t && mode !== 'home'; $('b-mail').hidden = pu || !t && mode !== 'home'; $('b-tmap').hidden = pu || !t && mode !== 'home'; $('b-sky').hidden = !t; $('skies').hidden = true; $('chip').hidden = !t || !(M.cur || ntOn()); $('b-off').hidden = !o; $('b-horn').hidden = !o || !!boatRide(); $('b-map').hidden = o?.kind !== 'boat'; $('b-row').hidden = !boatRide(); $('b-fish').hidden = !boatRide() && !SEA.f; if (o) $('b-horn').innerHTML = ico(['plane', 'art'].includes(o.kind) ? 'star' : o.kind === 'truck' ? 'water' : ['dino', 'pet', 'rex'].includes(o.kind) ? 'roar' : 'horn'), $('b-horn').setAttribute('aria-label', ['dino', 'pet', 'rex'].includes(o.kind) ? '으르렁' : '빵빵'); document.body.dataset.ride = boatRide() ? 'boat' : o ? o.kind : '';
};
$('b-home').onclick = goHome; $('b-out').onclick = () => !busy && (mode === 'home' ? exitHouse() : leavePu()); $('b-deco').onclick = () => startEdit(); $('b-off').onclick = () => { snd.tap(); boatRide() ? softOff() : dismount() }; $('b-horn').onclick = special; $('b-wear').onclick = () => { if (boatRide()) return talk('배에서 내려서 갈아입자!'); if (!busy && !(P.ride && P.y > .3)) openCloset(); else talk('먼저 땅에 내려 보자!') }; $('b-draw').onclick = () => openDraw(); $('b-phone').onclick = () => openPhone();
const showSound = () => $('b-sound').classList.toggle('mute', !soundOn); $('b-sound').onclick = () => { soundOn = !soundOn; save('sound', soundOn); rainSound(); if (!soundOn) { hush(); stopSong() } else snd.tap(); showSound() };

let last = 0, dtMax = .05;
function frame(ts) {
  requestAnimationFrame(frame); size(); swiftNow(ts - last); const dt = Math.min(dtMax, (ts - last) / 1000 || .016); last = ts; lastDt = dt; now += dt; if (document.body.classList.contains('cover')) return; feelPre(); JOY.keys();
  let sp = 0; if (busy) { const b = busy; b.t += dt; const k = Math.min(1, b.t / b.dur); b.fn?.(k); if (k >= 1 && busy === b) { busy = null; b.done?.() } if (!P.ride && kid.g.parent === scene()) sp = kid.pose === 'stand' ? 5 : 0; if (P.ride) sp = 10 } else if (started && !edit && !onStage()) sp = move(dt);
  if (mode === 'mini') sp = MINI.sp ?? sp; if (!P.ride && kid.g.parent === scene() && !onStage()) { kid.g.position.set(P.x, P.y, P.z); if (!busy) kid.g.rotation.y += angle(P.h - kid.g.rotation.y) * Math.min(1, dt * 14) ; if (selfie) kid.g.rotation.y = P.h = 0 }
  if (mode === 'stage') { if (CS.on) { csPics(); CS.clerk.step(dt) } spin += spinV * dt; spinV *= .94; kid.g.rotation.y = spin; if (CS.on && !drag && Math.abs(spinV) < 3) spin = CS.face + angle(spin - CS.face) * (1 - Math.min(1, dt * 4)); else if (!drag && Math.abs(spinV) < .3) { spin = angle(spin); spin = lerp(spin, 0, dt * .8) } }
  if (sp && !P.ride && kid.pose === 'wave') kid.pose = 'stand'; kid.step(dt, P.ride ? 0 : sp); for (const o of V.rides) o === P.ride ? o.step(dt, sp) : mode === 'town' && o.step(dt, 0);
  if (mode === 'town') { rexFeet(dt); for (const f of V.steps) f(dt, now); if (V.mark.visible) { V.mark.t += dt; V.mark.scale.setScalar(1 + Math.sin(V.mark.t * 8) * .12); if (P.tx === null || V.mark.t > 5) V.mark.visible = false } let n = null, nd = 11; if (!P.ride && started) for (const a of V.acts) { if (a.still || a.calm) continue; const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < nd) { nd = d; n = a } } V.arrow.visible = !!n && !SEA.f && !selfie && !NT.sky; if (n) { const g = n.obj.position; V.arrow.position.set(n.obj.position.x, n.h + Math.sin(now * 5) * .3, g.z + (n.h > 8 ? 3 : 0)) } }
  if (mode === 'home') { for (const f of H.steps) f(dt); for (const o of H.items) if (o.hop) { o.hop = Math.max(0, o.hop - dt * 1.6); const t = (1 - o.hop) / 1.6, k = Math.exp(-6 * t) * Math.cos(18 * t) * .15; o.m.scale.set(1 + k * .6, 1 - k, 1 + k * .6); if (!o.hop) o.m.scale.set(1, 1, 1) } }
  if (JOY.id !== null && JOY.id !== pid) JOY.end(); townStep(); bridgeStep(dt); parkStep(dt); autoStep(dt); nearStep(); heroBack(); playStep(dt); friendStep(dt); leadStep(dt); familyStep(dt); visitStep(dt); busStep(dt); raceStep(dt); netStep(dt); hdStep(dt); seatStep(); putStep(dt); sitStep(); moonStep(dt); seaStep(dt); eventStep(dt); raidStep(dt); weatherStep(); if (mode === 'mini') { pullStep(dt); MINI.step?.(dt) } if (P.ride?.pet) P.ride.step(dt, sp);
  speakStep(dt); stepBits(dt); feelPost(dt); camera(Math.min(1, dt * (P.ride?.kind === 'plane' ? 5 : 4.2))); goStep(dt); askStep(dt);
  const L = lights[mode] || lights.stage; if (mode === 'town') { const x = started ? P.x : 0, z = started ? P.z - 5 : -5; L.position.set(x + L.off[0], L.off[1], z + L.off[2]); L.target.position.set(x, 0, z); } if (mode === 'home') { const z = edit && decoTab === 'out' ? OZ : (H.deep?.[H.fl] || 1) > 1 ? camAt.z : 0; L.position.set(camAt.x + L.off[0], L.off[1], z + L.off[2]); L.target.position.set(camAt.x, 0, z); if (edit) decoStep(dt) }
  lightSnap(L); LOOK.t.value = now; swiftDraw(scene(), cam); phoneFrame?.();
}
async function boot() {
  for (const b of document.querySelectorAll('[data-i]')) b.insertAdjacentHTML('afterbegin', ico(b.dataset.i)); showSound();
  try { await Promise.race([document.fonts.load('40px Jua', '아준이네집옷가게그림방소서공항룡원별마트작병해찬주우숫자놀터배타는곳대장간몬스섬레벨모미할부지엄빠푸치즈크블럭쌓기학교유옆동박물관곤충바텃밭뚝딱빵꽃산의나다무개햇살러ABC123판세차ㄱ종석피숨꼭질닷표사롤코람빙글찻잔범퍼카회전목점프도과탕문길초콜강쿠솜젤케성실송체불'), new Promise(r => setTimeout(r, 2500))]) } catch { }
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r)); // 느린 인터넷에서도 나머지 파일이 다 온 다음 시작
  await new Promise(r => setTimeout(r, 30)); S.wear = wearFor(N.me || 0); V = makeVillage(); H = makeHome(); stage = makeStage(); kid = makeKid(S.wear, N.me || 0); V.sc.add(kid.g); place(P.x, P.z, .4); playInit(); friendsInit(); familyInit(); seaInit(); nextInit(); yardInit(); tmInit(); funInit(); dinoInit(); gardenInit(); townsInit(); sunInit(); sciInit(); parkInit(); cityInit(); coInit(); natureInit(); growInit(); flowerInit(); animalInit(); visitInit(); wkInit(); mailInit(); payInit(); spreadInit(); bridgeInit();
  lightUp(V.sc, 'town', 2.1, 2.5, [22, 42, 26], 40); lightUp(H.sc, 'home', 2.5, 1.5, [6, 16, 16], 19); lightUp(stage, 'stage', 2.3, 1.7, [4, 9, 9], 8);
  $('stars').textContent = S.stars; size(); setMode('town'); setWeather('sun'); camera(1); requestAnimationFrame(frame); $('start').hidden = true; townSeen(); acctInit(); if (sessionStorage.getItem('go') && N.me !== null && !needLogin() && !ptOver()) { sessionStorage.removeItem('go'); begin() } else introWho(); for (const k of sayPlan(mine(hello())) || []) sayFile(k).catch(() => { });
}
// 깃발과 걷는 법은 캐릭터마다 맨 처음 한 번만 알려 주고(기록 'hi'), 그다음부터는 짧게 인사만 한다. 이 기능 전부터 놀던 캐릭터는 이미 아는 것으로 친다
const newbie = () => !load('hi', 0) && !opAll() && !S.opn.n && !S.stars, hello = () => newbie() ? '안녕! 나는 아준이야. 깃발을 누르면 할 일이 있어!' : '안녕! 나는 아준이야!';
const begin = () => { const first = newbie(), hi = hello(); save('hi', 1); try { ac() } catch { } started = true; $('panel').hidden || closePanel(true); $('intro').classList.add('gone'); document.body.classList.add('play'); snd.yay(); kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 2500); chat(byMe(), hi); setTimeout(sayWarm, 2500); JOY.hint(); first && setTimeout(() => JOY.used || busy || CHAT.on || mode !== 'town' || talk('화면을 누르고 밀면 걸어갈 수 있어!'), 6500); autoNet(); if (first) { $('b-miss').classList.add('hint'); setTimeout(() => $('b-miss').classList.remove('hint'), 9000) } };
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
share({ gl, R, cam, camAt, ray, v3, v2, S, P, lights, scene, onStage, anim, chain, turnTo, cheer, back, foods, HOMEACT, bedQuilt, hop, SLOTS, thumbs, xy, find, ptr, angle,
  camP, want, look, begin });
})();
