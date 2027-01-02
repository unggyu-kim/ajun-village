// 집에서 사는 재미: 가족이 가구를 스스로 쓰고, 냉장고 재료로 요리해서 같이 먹고, 친구를 불러 파티를 연다
/* 벽과 문은 walls.js가 맡는다. 여기서는 gapWay(다음에 들를 자리)와 wallFree(사이에 벽이 없는지)만 불러 쓴다. 같은 집에 있는 친구 화면과 맞추는 일은 아래 lfSync 둘레에 있다 */
(() => {
share({ lfCenter, lfSpots, hpHome, lfSits, lfHere, lifeStep, lfFridge, lfTick, lfCam, lfNet, hpGot });
Object.assign(IC, {
  party: '<path d="M7 41L17 14 33 31z" fill="#ffb01f"/><path d="M13 25l9 11M16 17l13 14" stroke="#ff5a80" stroke-width="3.500"/><circle cx="34" cy="10" r="3.500" fill="#58a6ff"/><circle cx="42" cy="21" r="3" fill="#5ccf76"/><circle cx="24" cy="7" r="2.800" fill="#ff5a80"/><path d="M27 18q2-7 9-4t7-5M32 23q6-3 9 4" fill="none" stroke="#b765d9" stroke-width="3.500"/>',
  blow: '<path d="M5 17h23a6 6 0 1 0-6-6M5 26h32a6 6 0 1 1-6 6M5 35h15a5 5 0 1 1-5 5" fill="none" stroke="#3f9df5" stroke-width="4.500"/>'
});
const LF = { ev: null, t: 0, zz: null, zt: 0 }, lfFree = (x, z, a, b) => wallFree(x, z, a, b, H.segs?.[H.fl] || []);
share({ LF });

/* ---------- 집에 있는 사람 한 명의 움직임 ---------- */
// 마을 사람(FR의 f)과 동물 이웃(makeAnim)을 같은 방법으로 움직이게 감싼다
const lfAct = f => f.lf ??= { f, g: f.k.g, b: f.k.b, w: rnd(1, 4), fl: 0, sw: rnd(20, 40), home: null, v: f.old ? 2 : 2.7, get x() { return f.px }, set x(v) { f.px = v }, get z() { return f.pz }, set z(v) { f.pz = v }, get h() { return f.h }, set h(v) { f.h = v }, pose: p => { f.k.pose = p }, step: (dt, sp) => f.k.step(dt, sp) };
const lfAnim = k => { const o = makeAnim(k); return { an: k, o, g: o.g, b: o.b, v: 2.7, x: 0, z: 0, h: 0, pose: p => { o.cheer = p === 'cheer'; o.w = p === 'wave' }, step: (dt, sp) => { if (o.cheer) o.joy = .3; if (o.w) o.wave = .3; o.step(dt, sp) } } };
const lfWho = A => A.f ? byPal(A.f) : byAnim(A.an, () => [A.x, A.z], () => A.o);
const lfTurn = (A, h, dt) => { A.h += angle(h - A.h) * Math.min(1, dt * 8) };
function lfPut(A, y = 0, rx = 0) { A.g.position.set(A.x, y, A.z); A.g.rotation.order = 'YXZ'; A.g.rotation.set(rx, A.h, 0) }
// 한 걸음 걷는다. 가구에 부딪치면 비켜 가고, 거의 다 왔으면 그대로 다가간다
function lfWalk(A, x, z, dt, v = A.v) { const d = Math.hypot(x - A.x, z - A.z); if (d < .22) return 0; const q = { x: A.x, z: A.z, h: A.h }, sp = stepTo(q, ...kitWay(A.x, A.z, ...gapWay(A.x, A.z, x, z)), v, dt); if (d > 1.5) inRoom(q, .35); A.x = q.x; A.z = q.z; A.h = q.h; return Math.max(sp, .5) }
function lfFood(A, make, s = 1) { lfFood0(A); const g = A.food = grp(A.b, 0, A.an ? 1.1 : 1.35, A.an ? .75 : .85); make(g); g.scale.setScalar(s); g.s = s; return g }
function lfFood0(A) { if (A.food) { A.food.parent?.remove(A.food); A.food = null } }

/* ---------- 가구 쓰기 ---------- */
// s: 앉거나 눕는 자리들(없으면 가구 앞에 선다), p: 자세, d: 쓰는 시간, go: 시작할 때, beat: 몇 초마다 하는 일, w: 고를 확률
const puff = (o, c, x = 0, y = 2, z = .2, n = 3) => { const k = SIZE[o.s]; burst(H.sc, o.x + (x * Math.cos(o.r) + z * Math.sin(o.r)) * k, o.y + y * k, o.z + (-x * Math.sin(o.r) + z * Math.cos(o.r)) * k, c, n, 1.4, 1) };
const LFU = { // 침대, 의자, 깔개, 불, 인형은 아래에서 종류(props.js)를 보고 채운다
  bath: { s: [[-.3, .5, -.1]], p: 'sit', d: [9, 14], w: 1, beat: [1.1, (A, o) => puff(o, ['#fff', '#cdeeff', '#ffd9ec'], 0, 1.6, 0, 5)] },
  shower: { s: [[0, .24, .1]], p: 'stand', d: [6, 9], w: 1, beat: [.5, (A, o) => puff(o, ['#8fd6ff', '#cdeeff', '#fff'], 0, 3.3, 0, 6)] },
  fridge: { p: 'work', d: [7, 7], w: 4, go: (A, o) => { o.open = 3; A.pose('lift') }, beat: [1.3, (A, o, n) => { if (n === 1) { A.pose('work'); lfFood(A, pick(foods)[1]) } if (n > 2 && A.food) A.food.scale.setScalar(Math.max(.1, 1 - (n - 2) * .3)); if (n === 5) { lfFood0(A); A.pose('cheer') } }] },
  stove: { p: 'work', d: [9, 15], w: 3, beat: [.7, (A, o) => puff(o, ['#fff', '#f4f6ff'], -.65, 2.3, 0)] },
  sink: { p: 'work', d: [5, 7], w: 1, beat: [.8, (A, o) => puff(o, ['#fff', '#cdeeff'], 0, 2, .4, 4)] },
  kstove: { p: 'work', d: [9, 15], w: 3, beat: [.7, (A, o) => puff(o, ['#fff', '#f4f6ff'], 0, 2.3, 0)] }, koven: { p: 'work', d: [6, 9], w: 1, go: (A, o) => hop(o) }, kcount: { p: 'work', d: [6, 10], w: 1 }, ksink: { p: 'work', d: [6, 9], w: 2, beat: [.8, (A, o) => puff(o, ['#fff', '#cdeeff'], 0, 2, .2, 4)] },
  tv: { p: 'cheer', d: [8, 14], w: 3, far: .7, beat: [3, (A, o) => { const r = o.m.userData.robot; if (r) r.dance = 2.6 }], go: (A, o) => { const r = o.m.userData.robot; if (r) r.dance = 3 } },
  piano: { p: 'work', d: [9, 13], w: 2, beat: [.46, (A, o, n) => { const s = parse('star'), q = freq(s[n % s.length][0]); if (Math.hypot(P.x - o.x, P.z - o.z) < 9 && !song) tone(q, q, 0, .32, 'sine', .035); if (n % 3 === 0) puff(o, ['#ff86b5', '#ffd93b', '#58a6ff'], 0, 2.6, .3, 2) }] },
  desk: { p: 'work', d: [8, 13], w: 2 }, shelf: { p: 'work', d: [7, 11], w: 2 }, plant: { p: 'work', d: [4, 6], w: 2, beat: [.9, (A, o) => { puff(o, ['#8fd6ff', '#cdeeff'], 0, 2.4, .3, 6); hop(o) }] },
  aquarium: { p: 'wave', d: [5, 8], w: 2, go: (A, o) => hop(o) }, teddy: { p: 'cheer', d: [4, 6], w: 1 }, radio: { p: 'cheer', d: [6, 9], w: 2, go: (A, o) => { o.sing = 5 } }, drum: { p: 'work', d: [4, 6], w: 1, beat: [.5, (A, o) => hop(o)] },
  dinotoy: { p: 'cheer', d: [4, 7], w: 1, go: (A, o) => hop(o) }, robottoy: { p: 'cheer', d: [4, 7], w: 1, go: (A, o) => { o.m.userData.robot.dance = 4 } }, xmas: { p: 'cheer', d: [4, 7], w: 1, go: (A, o) => hop(o) }, castle: { p: 'wave', d: [4, 7], w: 1, go: (A, o) => hop(o) }
};
const LFK = { bed: p => ({ s: p.lie, p: 'sleep', d: [40, 70], w: 0 }), seat: p => ({ s: p.s, p: 'sit', d: p.s.length > 1 ? [14, 26] : [9, 16], w: p.s.length > 1 ? 4 : 2 }), rug: p => ({ s: p.s, p: 'sit', d: [9, 16], w: 1 }), light: () => ({ p: 'work', d: [2.5, 3.5], w: 1, go: (A, o) => { hop(o); propLight(o) } }), toy: () => ({ p: 'cheer', d: [4, 6], w: 1, go: (A, o) => hop(o) }), tree: () => ({ p: 'cheer', d: [4, 7], w: 1, go: (A, o) => hop(o) }), book: () => ({ p: 'work', d: [7, 11], w: 2 }), window: () => ({ p: 'wave', d: [4, 7], w: 1 }), deco: () => ({ p: 'wave', d: [4, 6], w: 1, go: (A, o) => hop(o) }), water: () => ({ p: 'cheer', d: [4, 7], w: 1, beat: [.9, (A, o) => puff(o, ['#8fd6ff', '#cdeeff', '#fff'], 0, 1.3, 0, 5)] }), music: () => ({ p: 'cheer', d: [6, 9], w: 2, go: (A, o) => hop(o) }) };
for (const t of Object.keys(FURN)) { const p = prop(t), f = LFK[p.k]; if (f && !LFU[t] && !p.own && !FURN[t][3]) LFU[t] = f(p) }
const lfSeat = (o, s) => { const k = SIZE[o.s]; return [o.x + (s[0] * Math.cos(o.r) + s[2] * Math.sin(o.r)) * k, o.y + s[1] * k, o.z + (-s[0] * Math.sin(o.r) + s[2] * Math.cos(o.r)) * k] };
const lfAll = () => Object.values(FR).map(f => f.lf).filter(Boolean), lfTaken = (o, i) => lfAll().some(A => A.u?.o === o && (i == null || A.u.i === i));
function lfSits(o, s) { return lfTaken(o, LFU[o.t]?.s?.indexOf(s)) }
function lfPick(A) { // 쓸 가구를 하나 고른다. 밤에는 침대부터
  const night = weather === 'night', l = []; let n = 0;
  for (const o of H.items) {
    const u = LFU[o.t]; if (!u || o.on || (o.hang && prop(o.t).k !== 'window') || A.last === o) continue; const w = u.p === 'sleep' ? night ? 60 : 0 : u.w; if (!w || (!u.s && lfTaken(o))) continue; const i = u.s ? u.s.findIndex((s, i) => !lfTaken(o, i) && !sitHas(o, s) && propPut(o, s)) : 0; if (i < 0) continue;
    const [x, z] = back(o); if (!busy && Math.hypot(P.x - x, P.z - z) < 1.6) continue; l.push([o, i, w]); n += w
  }
  let r = Math.random() * n; const q = l.find(e => (r -= e[2]) < 0); if (!q) return false; const [o, i] = q, u = LFU[o.t], [x, z] = back(o), e = u.far || 0, to = e ? inHome(x + Math.sin(o.r) * e, z + Math.cos(o.r) * e, .8, 1, 1) : [x, z];
  A.u = { o, i, H, to, st: 0, t: 0, n: 0, b: 0, d: rnd(...u.d) }; A.last = o; return true;
}
function lfStart(A) { const q = A.u, u = LFU[q.o.t]; q.st = 1; q.t = 0; q.from = [A.x, A.z]; A.pose(u.p); u.go?.(A, q.o); if (u.p === 'sleep') { q.quilt = bedQuilt(q.o, q.i) } }
// 하던 일을 그만두고 가구 앞에 선다
function lfEnd(A, w) {
  const u = A.u; lfFood0(A); if (!u) return; A.u = null; if (u.quilt) u.o.m.remove(u.quilt); if (u.st) { A.pose('stand'); if (mode === 'home' && H === u.H && LFU[u.o.t].s) [A.x, A.z] = back(u.o) } A.g.position.y = 0; A.g.rotation.x = 0; A.w = w ?? rnd(3, 9); if (A.f) A.f.ih = null;
}
function lfUse(A, dt) {
  const q = A.u, u = LFU[q.o.t], f = A.f; let sp = 0; q.t += dt;
  // 가구 사이에 갇혀 4초 동안 제자리면 폴짝 뛰어넘어 밥하러 간다
  if (!q.st && LF.ck?.A === A) { if (!q.at || Math.hypot(A.x - q.at[0], A.z - q.at[1]) > .6) q.at = [A.x, A.z, q.t]; else if (q.t - q.at[2] > 4) { burst(H.sc, A.x, 1, A.z, ['#fff'], 8, 3); [A.x, A.z] = q.to } }
  if (!q.st) { sp = lfWalk(A, ...q.to, dt); if (!sp) lfStart(A); else if (q.t > (LF.ck?.A === A ? 20 : 12)) return lfEnd(A, 1) }
  if (q.st) {
    if (u.beat && (q.b += dt) > u.beat[0]) { q.b = 0; u.beat[1](A, q.o, ++q.n) } if (q.t > q.d) return lfEnd(A);
    if (u.s) { const k = Math.min(1, q.t / .45), [x, y, z] = lfSeat(q.o, u.s[q.i]), lie = u.p === 'sleep'; A.x = lerp(q.from[0], x, k); A.z = lerp(q.from[1], z, k); lfTurn(A, q.o.r, k < 1 ? dt * 2 : 9); lfPut(A, lerp(0, y, k) + Math.sin(k * 3.14) * .5, lie ? -k * Math.PI / 2 : 0) }
    else { lfTurn(A, Math.atan2(q.o.x - A.x, q.o.z - A.z), dt); lfPut(A) }
  } else lfPut(A);
  A.step(dt, sp > .3 ? sp : 0); const lie = q.st && u.p === 'sleep'; f.tag.visible = !lie && started && !edit && !selfie && Math.hypot(P.x - A.x, P.z - A.z) < 8; f.bub.visible = false;
  if (lie && (LF.zt -= dt) < 0) { LF.zt = 1.5; lfZ(A) }
}
function lfZ(A) { const m = new T.Sprite(new T.SpriteMaterial({ transparent: true, map: LF.zz ??= canvasTex(96, 96, c => { c.font = '84px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#fff'; c.fillStyle = '#5a6bd8'; c.strokeText('Z', 48, 52); c.fillText('Z', 48, 52) }) })); m.position.set(A.x + .5, 2.5, A.z - .6); m.v = new T.Vector3(.25, .7, 0); m.g = 0; m.life = 2.4; H.sc.add(m); bits.push(m) }
/* 이 집 사람이 지금 보이는지: 이층이 있으면 사람마다 있는 층이 다르다. 안 보이는 사람은 가끔 계단으로 온다 */
function lfHere(f) {
  const A = lfAct(f); if (LF.ev && A.ev === LF.ev) return true; if ((H.who || 'home') !== f.house) return false; if (!H.p?.[1]?.some(Boolean)) return !H.fl;
  if (A.home !== H) { A.home = H; const up = H.all.filter(o => o.fl && LFU[o.t]); A.fl = up.length && Math.random() < (weather === 'night' && up.some(o => LFU[o.t].p === 'sleep') ? .65 : .35) ? 1 : 0 }
  if (A.fl !== H.fl && !busy && (A.sw -= lastDt) < 0) { A.sw = rnd(25, 45); const s = H.items.find(o => o.t === (H.fl ? 'stairdn' : 'stairs')); lfEnd(A); A.fl = H.fl; A.g.visible = false; H.sc.add(A.g); if (s) [A.x, A.z] = back(s) } return A.fl === H.fl;
}
// friendStep이 사람마다 부른다. 참을 돌려주면 이번에는 여기서 다 움직였다는 뜻이다
function lifeStep(f, dt) {
  const A = lfAct(f); if (mode !== 'home') { if (A.u) lfEnd(A); A.sc = null; return false } if (LF.ev && A.ev === LF.ev) { lfEvAct(A, dt); return true }
  if (A.u && (edit || A.u.H !== H || !H.items.includes(A.u.o) || f.join || pal === f)) lfEnd(A); if (edit || f.join || pal === f || !started || !H.p) return false;
  if (A.sc !== H) { A.sc = H; if (!A.u && Math.random() < .7 && lfPick(A)) { [A.x, A.z] = A.u.to; lfStart(A); A.u.t = .5 } } // 집에 들어왔을 때 벌써 무언가 하고 있는 사람이 있다
  if (!A.u) { if ((A.w -= dt) > 0) return false; if (!lfPick(A)) { A.w = rnd(3, 6); return false } } lfUse(A, dt); return true;
}
// 쓰고 있던 사람이 자리를 비켜 준다
const lfKick = o => { for (const A of lfAll()) if (A.u?.o === o && (!(LFU[o.t].s?.length > 1) || A.u.i === LFU[o.t].s.length - 1)) { lfEnd(A, 6); [A.x, A.z] = inHome(A.x + 1.7, A.z + .3, .8, 1, .8) } };
openPal = (o0 => f => { if (LF.ev || pal === f) return; const A = lfAct(f), z = A.u?.st && f.k.pose === 'sleep'; lfEnd(A); o0(f); if (z) chat(byPal(f), '하암, 잘 잤다!') })(openPal);

/* ---------- 냉장고 문: 쓰는 동안만 달아 두고 여닫는다 ---------- */
function lfDoor(o, dt) {
  if (o.open > 0) { o.open -= dt; if (o.dg && o.dg.parent !== o.m) o.dg = null; if (!o.dg) { const g = o.dg = grp(o.m), c = FCOL[o.c]; add(g, rbox(1.76, 2.3, .16, .06), glow('#fffbe6', .35), 0, 1.42, .81); for (const y of [1.15, 1.95]) add(g, rbox(1.6, .07, .3, .02), '#bfe0f5', 0, y, .95); ['apple', 'milk', 'carrot', 'egg', 'cheese', 'tomato'].forEach((k, i) => { const q = grp(g, (i % 3 - 1) * .5, i < 3 ? 2.05 : 1.25, .98); q.scale.setScalar(.27); FOOD[k][1](q); q.updateMatrixWorld(); const b = new T.Box3().setFromObject(q); q.position.y += Math.max(0, (i < 3 ? 1.99 : 1.19) - (b.min.y - o.g.position.y) / o.g.scale.x) }); const d = g.d = grp(g, 1, 1.42, .8); add(d, rbox(2, 2.46, .16, .07), c, -1, 0, .09); add(d, rbox(.12, 1, .12, .05), '#c9cfe6', -1.7, .38, .22); g.k = 0; snd.door() } }
  const g = o.dg; if (!g) return; g.k = clamp(g.k + (o.open > 0 ? dt : -dt) * 2.4, 0, 1); g.d.rotation.y = g.k * g.k * (3 - 2 * g.k) * 1.95; if (!g.k && !(o.open > 0)) { o.m.remove(g); o.dg = null }
}

/* ---------- 재료: 마트에서 산 것, 텃밭과 나무에서 얻은 것, 내가 잡은 물고기와 건진 미역 ---------- */
const fishUse = i => i ? 'sea' + i : 'sea', fishLeft = i => Math.max(0, (S.sea.fish[i] || 0) - (S.food[fishUse(i)] || 0)); // 잡은 물고기 가운데 아직 요리에 쓰지 않은 수
// S.food.sea: 잡은 고등어 가운데 요리에 쓴 수. 물고기 도감의 수는 줄지 않는다
const LFG = { berry: '텃밭에서 키운 딸기야!', carrot: '텃밭에서 키운 당근이야!', apple: '나무에서 딴 사과야!', fish: '내가 잡은 고등어야!', crab: '내가 잡은 꽃게야!', octo: '내가 잡은 문어야!', squid: '내가 잡은 오징어야!', eel: '내가 잡은 뱀장어야!', weed: '바다에서 건진 미역이야!' };
const SEAF = { fish: 0, ...CATCH }; // 미역만 낚시 도감의 엉뚱한 것에서 센다
const lfWild = k => k === 'weed' ? Math.max(0, (S.sea.odd?.[1] || 0) - (S.food.seaw || 0)) : k in SEAF ? fishLeft(SEAF[k]) : LFG[k] ? S.nt.it[k] || 0 : 0, lfStock = k => (S.food[k] || 0) + lfWild(k);
function lfSpend(k) { if (S.food[k] > 0) S.food[k]--; else if (k in SEAF) { const u = k === 'weed' ? 'seaw' : fishUse(SEAF[k]); if (lfWild(k)) S.food[u] = (S.food[u] || 0) + 1 } else if (lfWild(k)) { S.nt.it[k]--; ntSave() } }
/* 요리 첫 단계: 냉장고를 열고 그림과 같은 재료를 꺼낸다 */
let lfc = null;
function lfFridge(r, next) {
  const ks = RECIPE[r][1], l = Object.keys(FOOD).filter(k => lfStock(k)); lfc = { r, next, got: {} };
  panel('냉장고', `<div class="shelf">${l.map(k => `<button data-fg="${k}" aria-label="${FOOD[k][0]}"><img alt="" src="${foodPic(k)}">${!S.food[k] ? `<i class="wild">${ico(k in SEAF ? 'fishy' : 'leafy')}</i>` : ''}</button>`).join('')}</div><div class="martrow"><div id="list"><img class="dish" alt="${RECIPE[r][0]}" src="${dishPic(r)}">${ks.map(k => `<div data-need="${k}"><img alt="${FOOD[k][0]}" src="${foodPic(k)}"><span><i></i></span></div>`).join('')}</div></div>`, 'mart fridge'); snd.door(); say('냉장고에서 재료를 꺼내자!');
}
Object.assign(IC, { leafy: '<path d="M8 40Q4 12 40 8 44 42 14 40" fill="#5ccf76"/><path d="M8 42Q18 26 32 17" fill="none" stroke="#2f9e50" stroke-width="3.500"/>', fishy: '<path d="M4 24q14-17 29-3l10-8v22l-10-8Q18 41 4 24z" fill="#58a6ff"/><circle cx="14" cy="22" r="2.600" fill="#2f3550"/>' });
function lfTake(b) {
  const k = b.dataset.fg, c = lfc; if (!c) return; if (!RECIPE[c.r][1].includes(k) || c.got[k]) { snd.no(); b.classList.remove('nono'); void b.offsetWidth; b.classList.add('nono'); return say(FOOD[k][0] + '! 오늘은 다른 걸 찾아보자!') }
  c.got[k] = 1; snd.star(); say(S.food[k] ? FOOD[k][0] + '!' : LFG[k]); const d = $('list').querySelector(`[data-need="${k}"]`); flyTo(b.firstChild, d, () => { d.classList.add('full'); d.querySelector('i').classList.add('on') }); b.classList.add('took');
  if (Object.keys(c.got).length === 3) { lfc = null; setTimeout(() => !$('panel').hidden && $('pbody').querySelector('[data-fg]') && c.next(), 1500) }
}
$('pbody').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (d?.fg) lfTake(e.target.closest('button')); if (d?.hp) hpTap(e.target.closest('button')) });

/* ---------- 모두 모이는 일(같이 먹기, 파티) ---------- */
const lfTables = () => H.items.filter(o => prop(o.t).k === 'table' && !o.on), lfAtT = o => ({ o, x: o.x, z: o.z, y: TOPH[o.t][0] * SIZE[o.s], r: 1.4 * SIZE[o.s] }), lfSnap = c => { if (!c.o) { c.x = Math.round(c.x * 4) / 4; c.z = Math.round(c.z * 4) / 4 } return c }; // 식탁이 아니면 0.25칸에 맞춘다. 친구 화면에 그대로 전하려고
// 긴 식탁은 가운데 한 점이 아니라 가운데 줄에서 잰다. 그 줄에서 (x, z)에 가장 가까운 곳(네모나 동그란 탁자는 한가운데)
function lfMid(c, x, z) { const o = c.o, t = o && TOPH[o.t]; if (!t) return [c.x, c.z]; const k = SIZE[o.s], l = (t[1] - t[2]) * k, cs = Math.cos(o.r), sn = Math.sin(o.r), dx = x - c.x, dz = z - c.z; if (l > 0) { const a = clamp(dx * cs - dz * sn, -l, l); return [c.x + a * cs, c.z - a * sn] } const b = clamp(dx * sn + dz * cs, l, -l); return [c.x + b * sn, c.z + b * cs] }
const lfOff = (c, x, z) => { const [a, b] = lfMid(c, x, z); return Math.hypot(x - a, z - b) }, lfNear = (c, x, z) => lfOff(c, x, z) < c.r + 1.9 && lfFree(c.x, c.z, x, z);
// 밥 먹는 큰 식탁: 내가 어디에 있든 둘레에 의자가 많고 넓은 것. 의자 하나는 가장 가까운 식탁에만 친다. 똑같으면 가까운 것
function lfMain() {
  const l = lfTables().map(o => { const t = TOPH[o.t], k = SIZE[o.s]; return { c: lfAtT(o), n: t[1] * t[2] * 4 * k * k, d: Math.hypot(o.x - P.x, o.z - P.z) } });
  for (const o of H.items) { const p = prop(o.t); if (p.k !== 'seat' || p.own || p.s.length !== 1) continue; const q = l.filter(t => lfNear(t.c, o.x, o.z)).sort((a, b) => lfOff(a.c, o.x, o.z) - lfOff(b.c, o.x, o.z))[0]; if (q) q.n++ }
  return l.sort((a, b) => Math.abs(a.n - b.n) > .01 ? b.n - a.n : a.d - b.d)[0]?.c;
}
function lfCenter() { // 식탁이 있으면 큰 식탁, 없으면 가까운 빈 바닥에 돗자리를 편다
  const c = lfMain(); if (c) return c;
  let best = null, bs = 1e9; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = i * .16, [x, z] = inHome(P.x + Math.cos(a) * r, P.z + Math.sin(a) * r, 2.4, 2.4, 2), s = r + H.items.reduce((q, t) => q + (t.hang || !t.rad ? 0 : Math.max(0, t.rad + 2 - Math.hypot(t.x - x, t.z - z)) * 4), 0) + (lfFree(P.x, P.z, x, z) ? 0 : 20); if (s < bs) { bs = s; best = [x, z] } } return { x: best[0], z: best[1], y: .09, r: 1.3 };
}
function hpCenter(n) { // 파티는 사람이 많으니 모두 둘러설 수 있는 가장 넓은 곳에 잔칫상을 편다
  let best = null, bs = -1e9; const b = H.box[H.fl]; for (let x = b.x0 + 2.6; x < b.x1 - 2; x += 1.3) for (const z of [-.6, .6, 1.8, 5, 8, 12]) {
    const q = inHome(x, z, 2.3, 2.6, 2.2); if (Math.hypot(q[0] - x, q[1] - z) > .05 || H.items.some(t => !t.hang && !t.on && t.rad && Math.hypot(t.x - x, t.z - z) < t.rad * .8 + 1.5)) continue;
    const c = { x, z, y: 1.16, r: 1.4, party: 1 }, s = Math.min(n, lfSpots(c, n).filter(p => Math.hypot(p.x - x, p.z - z) < 5.2).length) - Math.hypot(P.x - x, P.z - z) * .07; if (s > bs) { bs = s; best = c } } return best || lfCenter();
}
function lfSpots(c, n) { // 둘레에 설 자리. 카메라를 가리지 않게 옆과 뒤부터 채운다
  const l = [], ok = (x, z) => { const q = inHome(x, z, .7, .9, .8); return Math.hypot(q[0] - x, q[1] - z) < .05 && lfFree(c.x, c.z, x, z) && (!c.o || lfOff(c, x, z) > c.r + .5) && H.items.every(t => t === c.o || t.hang || t.on || !t.rad || Math.hypot(t.x - x, t.z - z) > t.rad * .72 + .4) && l.every(s => Math.hypot(s.x - x, s.z - z) > gap) }; let gap = 1.75;
  if (c.o) for (const o of H.items) if (prop(o.t).k === 'seat' && !prop(o.t).own) for (const s of prop(o.t).s) { const one = prop(o.t).s.length === 1, m = lfMid(c, o.x, o.z), h = one ? Math.atan2(m[0] - o.x, m[1] - o.z) : o.r, [x, y, z] = lfSeat({ ...o, r: h }, s); if (lfNear(c, x, z)) l.push({ x, y, z, h, sit: 1, one, o }) } // 혼자 앉는 의자는 먹는 동안 식탁 쪽으로 돌려 둔다
  const chairs = l.length; for (gap of [1.75, 1.3]) for (const [r, hi] of [[c.r + .8, 1], [c.r + 2.2, 1], [c.r + .9, 0], [c.r + 3.6, 1], [c.r + 2.3, 0], [c.r + 5, 1], [c.r + 6.5, 1]]) for (const a of [1.57, -1.57, 2.2, -2.2, 2.85, -2.85, 1.05, -1.05, 1.9, -1.9, 2.5, -2.5]) { const q = hi ? a : a * .5, x = c.x + Math.sin(q) * r, z = c.z + Math.cos(q) * r; if (l.length < n + chairs && ok(x, z)) l.push({ x, z, y: 0, h: Math.atan2(c.x - x, c.z - z) }) }
  return l;
}
const lfMat = g => { add(g, cyl(2.5, 2.5, .05, 40), '#ff8f7a', 0, .03, 0, { flat: 1 }); add(g, cyl(2.15, 2.15, .06, 40), '#fff3dc', 0, .035, 0, { flat: 1 }); for (let i = 0; i < 12; i++) add(g, cyl(.16, .16, .07, 14), '#ff8f7a', Math.cos(i * .5236) * 1.85, .04, Math.sin(i * .5236) * 1.85, { flat: 1 }) };
// 같이 먹을 사람: 이 집 사람과 같이 다니는 사람. 일하러 나간 사람(f.work)은 빠진다
const lfFolk = () => Object.values(FR).filter(f => !f.on && !f.racing && !f.work && (f.join || (H.who || 'home') === f.house));
// 사람이 서는 순서와 자리는 기기마다 똑같이 정한다: 앞의 R 자리는 접속한 사람들, 다음은 이 집 사람, 손님, 같이 온 사람. o: 친구가 연 모임을 따라 그릴 때만(from, R, late)
function lfBegin(k, more = [], at, o = {}) {
  lfStop(); LF.ck = null; if (pal) closePal(2); gstOut(); GST.next = now + 240; const c = at || lfSnap(lfCenter()), ev = LF.ev = { k, H, fl: H.fl, c, st: '', t: 0, from: o.from || null, join: !o.from, came: !o.from, slot: 0, rf: new Map(), as: [], g: grp(H.sc, c.x, 0, c.z), hid: [], turn: [] }; if (c.party) { const t = ev.desk = grp(ev.g); add(t, cyl(1.5, 1.5, .14, 40), W, 0, 1.08); add(t, cyl(1.53, 1.4, .5, 40), '#ff9cc6', 0, .84); add(t, cyl(.24, .5, .8, 20), '#d99a5b', 0, .35) } else if (!c.o) lfMat(ev.g); else { lfKick(c.o); ev.hid = H.items.filter(o => o.on === c.o); for (const o of ev.hid) o.g.visible = false }
  const here = H.who || 'home', gs = more.filter(Boolean), all = lfFolk().filter(f => !gs.includes(f.lf)).sort((a, b) => lfIdx(lfAct(a)) - lfIdx(lfAct(b))).map(lfAct), res = all.filter(A => A.f.house === here).slice(0, 9), jn = all.filter(A => A.f.house !== here).slice(0, 9 - res.length), stair = H.items.find(o => o.t === (H.fl ? 'stairdn' : 'stairs'));
  for (const A of [...res, ...jn]) { const g = A.f.k.g, seen = g.visible && g.parent === H.sc; lfEnd(A); if (!seen) { [A.x, A.z] = stair ? back(stair) : inHome(c.x + 5, c.z + 3); A.fl = H.fl; H.sc.add(g) } }
  let who; if (o.from) who = [...res, ...more, ...jn]; else { const p = [...gs, ...jn], e = p.filter(A => lfIdx(A) < 64).slice(0, 7).sort((a, b) => lfIdx(a) - lfIdx(b)); ev.set = e.map(lfIdx); who = [...res, ...e, ...p.filter(A => !e.includes(A))] }
  const s = lfSpots(c, 40), sit = s.filter(q => q.sit), up = s.filter(q => !q.sit); ev.Q = k === 'meal' ? [...sit, ...up] : [...up, ...sit]; ev.R = o.R || Math.min(4, 1 + lfMates().length); ev.n0 = ev.R + who.length; ev.me = ev.join ? lfSpot(ev, 0) : null;
  for (const t of sit) { lfKick(t.o); if (t.one) { ev.turn.push(t.o); t.o.g.rotation.y = t.h } }
  who.forEach((A, i) => { if (!A) return; A.ev = ev; A.guest = gs.includes(A) ? 1 : 0; A.in = 0; A.wt = 0; A.ph = i * 1.7; A.pose('stand'); const q = inHome(c.x + rnd(-5, 5), c.z + rnd(1, 3)); A.sp = ev.Q[ev.R + i] || { x: q[0], z: q[1], y: 0, h: 0 }; if (o.late) { A.hold = 0; A.in = 1; A.x = A.sp.x; A.z = A.sp.z; A.h = A.sp.h; A.g.visible = true } ev.as.push(A) });
  if (k === 'meal') for (const d of PUPS) if (d.k?.g.visible && d.k.g.parent === H.sc) { [d.hx, d.hz] = inHome(c.x + rnd(-3, 3), c.z + c.r + 1.6, 1, 2, .8); d.ht = 0; d.rest = 0 }
  hud(); return ev;
}
const lfGo = (ev, st) => { ev.st = st; ev.t = 0; ev.n = 0 };
// 나는 저절로 내 자리로 걸어간다. 그동안은 다른 것을 누를 수 없다
function lfLead(ev) {
  P.tx = null; P.act = null; P.ev = 0; kid.pose = 'stand'; const b = anim(200, () => {
    if (LF.ev !== ev) return; const s = ev.me; if (!P.ev) { const q = { x: P.x, z: P.z, h: P.h }, d = Math.hypot(s.x - P.x, s.z - P.z); if (d > .2 && ev.lt < 6) { ev.lt += lastDt; stepTo(q, ...kitWay(P.x, P.z, ...gapWay(P.x, P.z, s.x, s.z)), 4.6, lastDt); P.x = q.x; P.z = q.z; P.h = q.h } else { P.x = s.x; P.z = s.z; P.ev = 1; P.y = s.sit ? s.y : 0; kid.pose = s.sit ? 'sit' : 'wave' } } else { P.h += angle(s.h - P.h) * Math.min(1, lastDt * 8); kid.pose = s.sit && ev.st !== 'yum' ? 'sit' : { blown: ev.t < .7 ? 'work' : 'cheer', eat: 'work', yum: 'cheer' }[ev.st] || 'wave' } kid.g.rotation.y = P.h
  }); ev.lt = 0; ev.busy = busy; return b;
}
function lfFreeMe(ev) { if (!ev.me) return; if (ev.busy && busy === ev.busy) busy = null; ev.busy = null; if (kid.pose !== 'stand') kid.pose = 'stand'; if (ev.me?.sit && P.ev) { P.y = 0; if (mode === 'home' && H === ev.H) { [P.x, P.z] = inHome(ev.me.x + (ev.me.x < ev.c.x ? -.9 : .9), ev.me.z + .9, .8, 1, 1); P.h = 0 } } }
function lfEvAct(A, dt) { // 모임에 온 사람 한 명
  const ev = A.ev, s = A.sp, c = ev.c; let sp = 0, y = 0; A.wt += dt;
  if (A.hold > 0) { A.hold -= dt; A.g.visible = false; A.wt = 0; if (A.hold > 0) return; A.g.visible = true; snd.door(); burst(H.sc, A.x, 1.6, A.z, ['#ffd93b', '#fff'], 10, 3) }
  if (A.bye) { A.pose('stand'); sp = lfWalk(A, ...ev.door, dt, 4.2); if (!sp || A.wt > 5) { lfLeave(A); return } }
  else if (!A.in) { A.pose('stand'); const d = Math.hypot(s.x - A.x, s.z - A.z); sp = lfWalk(A, s.x, s.z, dt, 4.2); if (!sp || (s.sit && d < .7) || A.wt > 7) { A.in = 1; A.x = s.x; A.z = s.z; A.pose(s.sit ? 'sit' : 'wave') } }
  else if (ev.st === 'dance') { const k = A.ph ??= rnd(0, 6), a = s.h + Math.sin(now * 1.3 + k) * .9, q = inHome(s.x + Math.sin(now * 1.6 + k) * .35, s.z + Math.cos(now * 1.9 + k) * .3, .7, .9, .7); A.x = q[0]; A.z = q[1]; A.h = Math.sin(now * .55 + k) > .8 ? A.h + dt * 9 : A.h + angle(a * .5 - A.h) * Math.min(1, dt * 6); A.pose(Math.sin(now * .9 + k * 2) > -.2 ? 'cheer' : 'wave') }
  else { y = s.sit ? s.y : 0; lfTurn(A, s.h, dt); A.pose(s.sit && ev.st !== 'yum' ? 'sit' : ev.st === 'eat' ? 'work' : ev.st === 'yum' || ev.st === 'blown' ? 'cheer' : ev.t % 5 < 2.5 ? 'wave' : 'stand') }
  lfPut(A, y); A.step(dt, sp > .3 ? sp : 0); if (A.f) { A.f.tag.visible = started && !selfie && Math.hypot(P.x - A.x, P.z - A.z) < 8 && ev.st !== 'eat'; A.f.bub.visible = false }
}
function lfLeave(A) { lfFood0(A); A.pose('stand'); const ev = A.ev; A.ev = null; A.guest = A.bye = 0; A.hold = 0; ev.as = ev.as.filter(q => q !== A); if (A.an) { A.g.parent?.remove(A.g) } else A.g.visible = false }
// 모임을 마친다. 집을 나가거나 층을 옮겨도 여기로 온다
function lfStop() {
  const ev = LF.ev; if (!ev) return; LF.ev = null; lfFreeMe(ev); lfClean(ev); if (ev.meal) ev.meal.parent?.remove(ev.meal); ev.H.sc.remove(ev.g); for (const o of ev.turn) o.g.rotation.y = o.r; for (const o of ev.hid) if (ev.H.all.includes(o)) o.g.visible = o.fl === ev.H.fl;
  for (const A of ev.as) { lfFood0(A); A.ev = null; A.hold = 0; A.pose('stand'); if (A.sp?.sit && A.in) [A.x, A.z] = [A.x, A.z + .9]; if (A.guest && !A.f?.join) { if (A.an) A.g.parent?.remove(A.g); else A.g.visible = false } A.guest = A.bye = 0; A.w = rnd(2, 8); A.g.position.y = 0; if (A.f) { A.f.ih = null; A.f.met = 1; A.f.quiet = 8 } }
  if (ev.song && song === ev.song) stopSong(); lfBar(''); if (ev.k === 'party' && ev.won && ev.came && !ev.paid) stars(2); hud();
}
const lfBox = document.createElement('div'); lfBox.id = 'lfbar'; lfBox.className = 'bar'; lfBox.hidden = true; $('palbar').before(lfBox);
function lfBar(i, n) { lfBox.hidden = !i; lfBox.innerHTML = i ? `<button aria-label="${n}">${ico(i)}</button>` : '' }
lfBox.onclick = e => { const ev = LF.ev; if (!ev || !e.target.closest('button')) return; if (ev.bar === 'join') lfJoin(ev); else if (ev.bar === 'blow') { if (ev.from) { emote(2500, ev.from); ev.ahead = now + 4 } lfTo(ev, 'blown') } else if (ev.bar === 'dance') { ev.came = 1; N.em = { ek: 2501, et: Math.round(nowS()), eto: null }; snd.star(); cheer(2.4); burst(H.sc, P.x, 2.8, P.z, undefined, 22, 6); for (const A of ev.as) if (A.an) A.pose('cheer') } };
const lfParty = (ev, n = 1) => { for (let i = 0; i < n; i++) setTimeout(() => LF.ev === ev && burst(H.sc, ev.c.x + rnd(-4, 4), rnd(3.4, 5), ev.c.z + rnd(-1, 1.5), undefined, 26, 6, 6), i * 280) };
// 모두 한 접시씩 들고 먹는다
function lfPlate(k, make, s) { const g = grp(k.b, 0, 1.3, .9); make(g); g.scale.setScalar(s); return g }
function lfEat(ev, make, s) { lfGo(ev, 'eat'); ev.dish = [make, s]; for (const A of ev.as) if (A.in) lfFood(A, make, s); for (const t of [500, 1700, 2900, 4100]) setTimeout(() => LF.ev === ev && snd.bite(), t) }
function lfEating(ev, s) { // 나와 친구는 자리에 오면 그때 접시를 든다
  if (ev.t >= 5) { lfClean(ev); return true } const k = Math.max(.12, 1 - ev.t / 5); if (ev.join && P.ev) ev.mine ??= lfPlate(kid, ...ev.dish); for (const r of lfMates()) if (!ev.rf.has(r) && lfWith(ev, r)) ev.rf.set(r, lfPlate(r.k, ...ev.dish));
  for (const A of ev.as) A.food?.scale.setScalar(s * k); for (const g of [ev.mine, ...ev.rf.values()]) g?.scale.setScalar(s * k); return false;
}
function lfClean(ev) { for (const A of ev.as) lfFood0(A); for (const g of [ev.mine, ...ev.rf.values()]) g?.parent?.remove(g); ev.mine = null; ev.rf.clear() }
// 친구가 같이 하러 오는 동안은 조금(8초까지) 기다려 준다
const lfReady = (ev, max) => P.ev && (ev.as.every(A => A.in) || ev.t > max) && (ev.t > 8 || lfMates().every(r => lfWith(ev, r) && lfStill(r)));
function lfTick(dt) { // friendStep이 매 순간 한 번 부른다
  if (mode === 'home') for (const o of H.items) if (o.open > 0 || o.dg) lfDoor(o, dt);
  lfSync(); if (!LF.ev) lfCall(dt); const ev = LF.ev; if (!ev) return; if (mode !== 'home' || H !== ev.H || H.fl !== ev.fl || edit || (ev.c.o && !H.items.includes(ev.c.o)) || (ev.busy && busy !== ev.busy)) return lfStop();
  ev.t += dt; for (const A of ev.as) if (A.an) lfEvAct(A, dt); (ev.k === 'party' ? hpStep : mealStep)(ev, dt); if (LF.ev === ev) { lfBars(ev); lfPoses(ev) }
}

/* ---------- 친구 화면과 맞추기 ----------
   모임을 연 기기(lead)가 지금 어느 단계인지를 제 자리 정보의 s에 숫자 하나로 계속 적어 둔다. s는 탈것의 모양을 적는 자리라 집 안에서는 늘 비어 있고, 규칙은 숫자면 받아 준다.
   같은 집의 다른 기기는 그 숫자를 보고 같은 모임을 그린다. 늦게 들어와도 숫자가 남아 있어 바로 보인다. 같이 하는 친구는 자기 s에 몇 번째 자리인지를 적는다.
   연 사람이 나가면 같이 하던 친구가 이어서 진행하고, 둘이 한꺼번에 열면 uid가 앞서는 쪽을 따른다. emote 2500: 내가 촛불을 껐다, 2501: 춤춘다 */
const LFS = ['pcome', 'pcandle', 'pblown', 'peat', 'pdance', 'pbye', 'mcook', 'mcome', 'meat', 'myum'], lfSt = ev => LFS.indexOf((ev.k === 'party' ? 'p' : 'm') + ev.st);
// 손님이 될 수 있는 모두를 한 줄로 세운 번호. 어느 기기에서나 같다(뒤에만 더한다)
const lfAllIds = () => [...NBK.map(k => 'a' + k), ...[0, 1, 2, 3, 4, 5, 6].map(i => 'f' + i), ...Object.keys(TOWN).sort().map(k => 'f' + k)], lfIdx = A => { const i = lfAllIds().indexOf(A.f ? 'f' + A.f.id : 'a' + A.an); return i < 0 ? 999 : i };
// 64명 가운데 일곱까지 고른 것을 수 하나로(조합 번호). 비트로 적으면 53비트를 넘는다
const nCr = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return n < k ? 0 : Math.round(r) };
const setNo = l => { let v = 0; for (let i = 0; i < l.length; i++) v += nCr(64, i) + nCr(l[i], i + 1); return v };
function noSet(v) { let n = 0; while (n < 7 && v >= nCr(64, n)) v -= nCr(64, n++); const l = []; for (let k = n; k > 0; k--) { let c = k - 1; while (c < 63 && nCr(c + 1, k) <= v) c++; l.unshift(c); v -= nCr(c, k) } return l }
const lfCode = (st, R, x, z, v) => 1 + st + 11 * (R - 1 + 4 * (clamp(Math.round(x * 4) + 128, 0, 255) + 256 * (clamp(Math.round(z * 4) + 64, 0, 255) + 256 * v)));
function lfNet() { // publish가 부른다
  if (mode !== 'home') return 0; const ev = LF.ev, c = LF.ck, by = A => { const i = A ? lfIdx(A) : 999; return i < 64 ? i + 1 : 0 };
  if (ev && !ev.from) return lfCode(lfSt(ev), ev.R, ev.c.x, ev.c.z, ev.k === 'party' ? setNo(ev.set) : ev.dn * 65 + by(ev.by)); if (ev) return ev.join ? 11 + 11 * ev.slot : 0; return c && !c.from ? lfCode(6, 1, 0, 0, by(c.A)) : 0;
}
function lfRead(r) { // 친구가 적은 숫자를 푼다
  const s = r.d.r ? 0 : r.d.s; if (r.lfs === s) return r.lfq; r.lfs = s; r.lfq = null; if (!Number.isSafeInteger(s) || s < 1) return null; let v = s - 1; const cut = n => { const q = v % n; v = Math.floor(v / n); return q }, i = cut(11);
  if (i === 10) return r.lfq = v < 200 ? { slot: v } : null; const q = { i, k: i < 6 ? 'party' : 'meal', st: LFS[i].slice(1), R: cut(4) + 1, x: (cut(256) - 128) / 4, z: (cut(256) - 64) / 4, v }; q.key = [q.k, q.x, q.z, v].join(); if (q.k === 'meal' && Math.floor(v / 65) > Object.keys(RECIPE).length) return null; return r.lfq = q;
}
const lfMates = () => mode === 'home' ? Object.values(N.R).filter(r => r.d.m === where() && !r.d.r).sort((a, b) => a.id < b.id ? -1 : 1) : [];
const lfWith = (ev, r) => r.id === ev.from || lfRead(r)?.slot != null, lfStill = r => Math.hypot(r.d.x - r.px, r.d.z - r.pz) < .15;
const lfSpot = (ev, i) => ev.Q[i] || { x: P.x, z: P.z, y: 0, h: Math.atan2(ev.c.x - P.x, ev.c.z - P.z) };
// 비워 둔 앞자리부터, 다 찼으면 모두가 선 다음 자리. 다른 친구가 선 자리는 고르지 않는다
function lfSlot(ev) { const no = new Set(lfMates().map(r => lfRead(r)?.slot)); for (let i = 1; i < ev.R; i++) if (!no.has(i)) return i; let i = ev.n0; while (no.has(i)) i++; return i }
function lfJoin(ev) {
  if (busy || edit || ev.join) return; snd.star(); ev.slot = lfSlot(ev); ev.me = lfSpot(ev, ev.slot); ev.join = ev.came = 1; lfLead(ev); if (ev.k === 'meal') { const no = mealNo(); if (no && ev.dn) { S.food.meal = no; save('food', S.food) } talk('잘 먹겠습니다!') }
}
function lfBars(ev) { // 지금 누를 수 있는 단추 하나
  const end = ev.st === 'bye' || ev.st === 'yum', b = end ? '' : ev.st === 'dance' ? 'dance' : !ev.join ? busy ? '' : 'join' : ev.st === 'candle' ? 'blow' : ''; if (b === ev.bar) return; ev.bar = b;
  b === 'join' ? lfBar(ev.k === 'party' ? 'party' : 'snack', ev.k === 'party' ? '같이 파티하기' : '같이 먹기') : b === 'blow' ? lfBar('blow', '촛불 끄기') : b ? lfBar('dance', '춤추기') : lfBar('');
}
function lfPoses(ev) { // 같이 하는 친구의 자세
  for (const r of lfMates()) { if (!lfWith(ev, r) || !lfStill(r) || ev.st === 'bye') continue; r.k.pose = ev.st === 'dance' ? 'cheer' : r.py > .1 && ev.st !== 'yum' ? 'sit' : { blown: 'cheer', eat: 'work', yum: 'cheer' }[ev.st] || 'wave'; r.pt = .3 }
}
// 다음 단계로. 연 기기는 때가 되면, 따라 그리는 기기는 숫자가 바뀌면 부른다
function lfTo(ev, st) {
  lfClean(ev); if (ev.k === 'party' && ['eat', 'dance'].includes(st)) for (const f of ev.fire) f.visible = false;
  if (ev.k === 'meal') return st === 'eat' ? (ev.join && ev.as.length && talk('잘 먹겠습니다!'), lfEat(ev, ev.mk, .32)) : mealYum(ev);
  if (st === 'candle') { lfGo(ev, st); talk('촛불을 후 불어 보자!') } else if (st === 'blown') hpBlow(ev); else if (st === 'eat') { talk('케이크를 나누어 먹자!'); lfEat(ev, hpSlice, .5) } else if (st === 'dance') hpDance(ev); else if (st === 'bye') hpBye(ev);
}
function lfFollow(r, q) { // 친구가 연 모임을 이 화면에도 그린다
  if (q.st === 'cook') { if (LF.ck?.from === r.id) return; if (LF.ev) lfStop(); const A = Object.values(FR).map(lfAct).find(A => lfIdx(A) === q.v % 65 - 1); if (A && lfFolk().includes(A.f)) lfCooks(A, 0, r.id); return }
  const was = LF.ev; if (q.st === 'bye' || q.st === 'yum') return; if (was && was.key === q.key) { was.from = r.id; was.slot ||= lfSlot(was); was.me = was.join ? lfSpot(was, was.slot) : null; P.ev = was.busy ? 0 : P.ev; return }
  const late = q.st !== 'come', t = lfTables().find(o => Math.hypot(o.x - q.x, o.z - q.z) < .3), o = { from: r.id, R: q.R, late }, c = t ? lfAtT(t) : q.k === 'party' ? { x: q.x, z: q.z, y: 1.16, r: 1.4, party: 1 } : { x: q.x, z: q.z, y: .09, r: 1.3 }; let ev;
  if (q.k === 'party') { const ids = lfAllIds(); ev = hpSet(noSet(q.v).map(i => ids[i] || 'f-'), c, o) } else ev = mealSet(Math.floor(q.v / 65), Object.values(FR).map(lfAct).find(A => lfIdx(A) === q.v % 65 - 1), c, o);
  ev.key = q.key; if (q.k === 'party') ev.set = noSet(q.v); lfGo(ev, 'come'); if (q.st !== 'come') lfTo(ev, q.st); if (ev.st !== 'dance') talk(q.k === 'party' ? '파티가 열렸어! 같이 하자!' : '맛있는 밥이 나왔어! 같이 먹자!'); if (q.k === 'party' && !late) hpBell();
}
function lfSync() {
  if (mode !== 'home' || !started || !H.p || edit || !N.on) { if (LF.ev?.from && !N.on) LF.ev.join ? LF.ev.from = null : lfStop(); return } const l = lfMates(), ev = LF.ev, ck = LF.ck;
  if (ck?.from && lfRead(l.find(r => r.id === ck.from) || { d: {} })?.st !== 'cook') LF.ck = null;
  if (ev?.from) {
    const r = l.find(r => r.id === ev.from), q = r && lfRead(r); if (!q || q.slot != null) { if (!ev.join || ev.st === 'bye' || ev.st === 'yum') return lfStop(); ev.from = null; return } // 연 친구가 나갔다: 내가 이어서 한다
    if (q.key !== ev.key) { lfStop(); return lfFollow(r, q) } const j = lfSt(ev); if (q.i > j) return lfTo(ev, q.st); if (q.i < j && now > (ev.ahead || 0)) { if (ev.st === 'blown' && q.st === 'candle') { emote(2500, r.id); ev.ahead = now + 4 } else { lfStop(); lfFollow(r, q) } return }
    if (ev.join && ev.busy && l.some(r => r.id < N.uid && lfRead(r)?.slot === ev.slot)) { ev.slot = lfSlot(ev); ev.me = lfSpot(ev, ev.slot); ev.lt = P.ev = 0; P.y = 0 } return; // 같은 자리를 골랐으면 한 사람이 비켜 선다
  }
  const r = l.find(r => lfRead(r)?.st), own = ev || (ck && !ck.from); if (r && (!own || r.id < N.uid) && !(ev && (ev.st === 'bye' || ev.st === 'yum'))) lfFollow(r, lfRead(r));
}
function hpGot(r, k) { // 친구가 누른 단추
  if (k !== 2500 && k !== 2501) return false; const ev = LF.ev; if (!ev || ev.k !== 'party' || r.d.m !== where()) return true;
  if (k === 2500) { if (!ev.from && ev.st === 'candle') lfTo(ev, 'blown') } else if (ev.st === 'dance') { snd.star(); r.k.act('hop'); burst(H.sc, r.px, 2.8, r.pz, undefined, 22, 6) } return true;
}

function lfCam(tall) { // 모인 자리를 모두 보이게 잡는다. 춤추는 동안 멀리 걸어가면 평소처럼 나를 따라온다
  const ev = LF.ev, c = ev?.c, b = H.box?.[H.fl]; if (!ev || !b || (!ev.busy && Math.hypot(P.x - c.x, P.z - c.z) > 7)) return false; const w = ev.k === 'party' ? 15.5 : 12.5, x = b.x1 - b.x0 > 9 ? clamp(c.x, b.x0 + 4, b.x1 - 4) : (b.x0 + b.x1) / 2;
  want.set(x, 6.6 * tall, c.z + w * tall); look.set(x, 1.5, c.z - .6); return true;
}

/* ---------- 만든 요리를 가족과 같이 먹기 ---------- */
// 간식 접시. 식탁이나 냉장고에서 간식을 먹을 때도 모두 부른다
const lfSnack = g => { plate(g); [['apple', -.5, -.25], ['berry', .45, -.35], ['banana', .05, .5], ['orange', -.6, .5]].forEach(([k, x, z]) => { const q = grp(g, x, .15, z); if (FOOD[k]) { q.scale.setScalar(.5); FOOD[k][1](q) } else { q.position.y = .42; GIT[k][1](q) } }) };
// n: 몇 번째 요리인지(0은 간식)
function mealSet(n, by, c, o) { const ev = lfBegin('meal', [], c, o); ev.dn = n; ev.mk = n ? Object.values(RECIPE)[n - 1][3] : lfSnack; ev.by = by; ev.meal = grp(H.sc, ev.c.x, ev.c.y, ev.c.z); ev.mk(ev.meal); const s = .85 * ev.c.r / 1.4; ev.meal.scale.setScalar(s); ev.ms = s; return ev }
// r: 요리 이름(없으면 간식), by: 저녁밥처럼 스스로 밥을 차려 준 사람
function lfMeal(r, by) {
  const no = mealNo(); if (r && no) { S.food.meal = no; save('food', S.food) } // 내가 차린 밥도 그 끼니로 친다
  const ev = mealSet(r ? Object.keys(RECIPE).indexOf(r) + 1 : 0, by); lfGo(ev, 'come'); lfLead(ev); talk(!ev.as.length ? '잘 먹겠습니다!' : r ? '밥 먹자! 모두 모여라!' : '간식 먹자! 모두 모여라!');
}
/* ---------- 밥때가 되면 어른이 밥을 차리고 부른다 ----------
   진짜 시계로 아침, 점심, 저녁에 한 번씩. 집에 들어와서 조금 지나면 시작하고, 재료는 줄지 않는다 */
const MEALT = [[7, 10], [11.5, 14], [17, 20]], mealNo = (d = new Date()) => { const h = d.getHours() + d.getMinutes() / 60, i = MEALT.findIndex(([a, b]) => h >= a && h < b); return i < 0 ? 0 : (d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate()) * 10 + i };
const lfIdle = () => started && mode === 'home' && H.p && !busy && !edit && !selfie && !M.cur && !CHAT.on && !CALL && !pal && $('panel').hidden && $('draw').hidden;
function lfCooks(A, no, from) { // A가 부엌에서 밥을 차린다. from: 친구 화면에서 시작했으면 그 친구
  const o = H.items.find(q => q.t === 'kstove') || H.items.find(q => q.t === 'stove'); LF.ck = { A, H, fl: H.fl, no, t: 0, from }; lfEnd(A, 99); if (o) { if (lfTaken(o)) lfKick(o); A.u = { o, i: 0, H, to: back(o), st: 0, t: 0, n: 0, b: 0, d: 7 }; A.last = o } talk('맛있는 냄새가 나! 누가 밥을 하고 있나 봐!');
}
function lfCall(dt) {
  const c = LF.ck; if (mode !== 'home' || edit || (c && (c.H !== H || c.fl !== H.fl))) { LF.ck = null; LF.mt = 0; return } const no = mealNo();
  if (!c) { if (!no || S.food.meal === no || !lfIdle()) { LF.mt = 0; return } if ((LF.mt = (LF.mt || 0) + dt) < 8 + 4 * lfMates().filter(r => r.id < N.uid).length) return; LF.mt = 0;
    const A = lfFolk().filter(f => f.old && !f.join && f.k.g.visible && f.k.g.parent === H.sc).map(lfAct).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!A) return;
    return lfCooks(A, no) }
  const A = c.A; c.t += dt; if (c.from) return; if (!lfFolk().includes(A.f)) { LF.ck = null; return } if (A.u && c.t < 22) return; if (c.say || !lfIdle()) return; const mv = c.x !== P.x || c.z !== P.z; c.x = P.x; c.z = P.z; c.still = mv ? 0 : (c.still || 0) + dt; if (c.still < .6 && c.t < 30) return;
  c.say = 1; const go = () => { if (LF.ck !== c) return; LF.ck = null; if (mode !== 'home' || H !== c.H || H.fl !== c.fl || edit || LF.ev || busy || !$('panel').hidden) return; lfMeal(pick(['noodle', 'fish', 'meat', 'eel', 'weed', 'octo']), A) };
  chat(lfWho(A), '밥 다 됐어! 같이 먹자!', { next: () => { chatOff(); go() } });
}
function mealStep(ev, dt) {
  const lead = !ev.from;
  if (ev.st === 'come') { if (Math.random() < dt * 5) burst(H.sc, ev.c.x, ev.c.y + .9, ev.c.z, ['#fff'], 1, .8, .5); if (lead && ev.t > 1.6 && lfReady(ev, 9)) lfTo(ev, 'eat') }
  else if (ev.st === 'eat') { ev.meal.scale.setScalar(ev.ms * Math.max(.3, 1 - ev.t / 6)); if (lfEating(ev, .32) && lead) lfTo(ev, 'yum') }
  else if (ev.st === 'yum' && ev.t > 3) lfStop();
}
function mealYum(ev) {
  lfGo(ev, 'yum'); ev.meal.visible = false; if (ev.join) { kid.pose = 'cheer'; snd.star() } for (const A of ev.as) burst(H.sc, A.x, 2.9, A.z, ['#ff5a80', '#ff9cc6'], 8, 3.5); if (!ev.join) return;
  const by = ev.as.includes(ev.by) && ev.by, A = by || ev.as.find(a => a.f && !a.f.join) || ev.as[0]; if (A) chat(lfWho(A), by ? '맛있게 먹었니? 또 해 줄게!' : '정말 맛있다! 고마워!'); else talk('냠냠냠! 정말 맛있다!');
}
eatDish = (e0 => r => { if (mode !== 'home' || !H.p || busy || edit || LF.ev) return e0(r); closePanel(true); lfMeal(r) })(eatDish);

/* ---------- 파티: 초대하기, 촛불 끄기, 케이크 먹기, 춤추기 ---------- */
const HPMAX = 6, hpFolk = () => Object.values(FR).filter(f => !f.join && !f.on && f.house !== (H.who || 'home')).slice(0, 12); let hpSel = [];
const hpCake = g => { const q = grp(g); q.scale.setScalar(.62); q.add(partyCake()) }, hpSlice = g => { add(g, G('slice', () => { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, 1, 1.15, 1.99); const e = new T.ExtrudeGeometry(s, { depth: .62, bevelSize: .05, bevelThickness: .05, curveSegments: 10 }); e.rotateX(-1.5708); return e }), '#ffb3cf', 0, 0, .5); add(g, G('slice2', () => { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, 1.03, 1.15, 1.99); const e = new T.ExtrudeGeometry(s, { depth: .1, bevelSize: .05, bevelThickness: .05, curveSegments: 10 }); e.rotateX(-1.5708); return e }), '#fff', 0, .66, .5); const b = grp(g, 0, 1.05, -.05); b.scale.setScalar(.35); b.rotation.x = Math.PI; FOOD.berry[1](b) };
function hpOpen() { // 얼굴을 눌러 부른다. 글을 몰라도 되게 얼굴과 이름 소리로만 고른다
  if (!atMine()) return hpHome(hpOpen); if (busy || edit || LF.ev || !H.p) return; hpSel = []; const l = [...hpFolk().map(f => ['f' + f.id, f.name, palFace(f.id)]), ...NBK.map(k => ['a' + k, ANIM[k][0], byAnim(k).pic()])];
  panel('누구를 초대할까?', `<div class="invl">${l.map(([k, n, p]) => `<button data-hp="${k}" aria-pressed="false"><img alt="" src="${p}"><b>${n}</b></button>`).join('')}</div><button class="ok hpgo" data-hp="go" aria-label="파티 시작하기">${ico('party')}</button>`, 'miss hparty'); say('누구를 초대할까? 얼굴을 눌러 봐!');
}
function hpTap(b) {
  const k = b.dataset.hp; if (k === 'go') { snd.yay(); closePanel(true); return hpStart(hpSel) } const i = hpSel.indexOf(k); if (i >= 0) { hpSel.splice(i, 1); snd.tap() } else { if (hpSel.length >= HPMAX) { snd.no(); return say('이제 파티를 시작하자!') } hpSel.push(k); snd.star(); say(b.lastElementChild.textContent + '!') }
  b.setAttribute('aria-pressed', i < 0); $('pbody').querySelector('.hpgo').classList.toggle('hint2', hpSel.length > 0);
}
// 마을이나 남의 집에 있으면 우리 집으로 데려간다
function hpHome(run) { if (busy) return; if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!'); if (mode === 'town') { ashore(); if (P.ride) dismount() } else if (mode !== 'home') return; if (M.cur) endMission(); snd.door(); const k = myHouse(); lastTown = k ? [HOUSES[k].x, HOUSES[k].z + 6.4] : [-14, -18]; wipe(() => { useHome(k); setMode('home'); H.sc.add(kid.g); kid.umb.visible = false; place(...entrySpot(), 0); petHome(); hud(); setTimeout(() => atMine() && run(), 600) }, mode === 'town') }
function hpStart(sel) {
  const ev = hpSet(sel, lfSnap(hpCenter(sel.length + 1 + lfMates().length + Object.values(FR).filter(f => f.join || (H.who || 'home') === f.house).length)));
  lfGo(ev, 'come'); lfLead(ev); talk(sel.length ? '딩동! 친구들이 왔어!' : '가족 파티를 시작하자!'); hpBell();
}
const hpBell = () => [784, 622].forEach((f, i) => tone(f, f, i * .3, .5, 'sine', .15));
function hpSet(sel, c0, o) { // 잔칫상, 깃발, 풍선을 차리고 손님을 문 앞에 세운다
  const b = H.box[H.fl], ds = [...(H.fl ? [] : [0]), -7, 7, -5, 5, 0].map(d => inHome(c0.x + d, b.z1, 1, 1, .7)).map((q, i) => i || H.fl ? q : entrySpot(1.1)).sort((p, q) => !lfFree(c0.x, c0.z, ...p) - !lfFree(c0.x, c0.z, ...q)), door = ds[0], more = [];
  sel.forEach((k, i) => { let A; if (k[0] === 'a') A = lfAnim(k.slice(1)); else { const f = FR[k.slice(1)]; if (!f) return more.push(null); A = lfAct(f); lfEnd(A); f.ih = null } H.sc.add(A.g); A.g.visible = false; [A.x, A.z] = door; A.h = Math.PI; A.hold = 1 + i * .9; more.push(A) });
  const ev = lfBegin('party', more, c0, o), c = ev.c; ev.door = door; ev.meal = grp(H.sc, c.x, c.y, c.z); hpCake(ev.meal); ev.meal.scale.setScalar(c.r / 1.4); ev.fl = H.fl; ev.fire = []; ev.meal.traverse(o => { if (o.fl) ev.fire.push(o.fl) });
  const z = Math.max(-3.5, c.z - 2.4) - c.z, col = ['#ff5a48', '#ffb01f', '#5ccf76', '#58a6ff', '#b98af0', '#ff86b5']; const wide = s => { let w = 1; while (w < 4.3 && lfFree(c.x, c.z + z, c.x + s * (w + .5), c.z + z) && c.x + s * w > b.x0 + .6 && c.x + s * w < b.x1 - .6) w += .2; return s * w }, wl = wide(-1), wr = wide(1); for (let i = 0; i < 13; i++) add(ev.g, G('tri', () => new T.CircleGeometry(.34, 3)), mat(col[i % 6], { side: 2 }), lerp(wl, wr, i / 12), 5 - Math.sin(i / 12 * 3.14) * .55, z, { r: [0, 0, -1.57], flat: 1 });
  ev.bal = [-1, 1].flatMap(s => [0, 1, 2].map(i => { const q = grp(ev.g, (s < 0 ? wl : wr) - s * i * .5, 2.9 + i % 2 * .75, z + .3); add(q, ball(.42, 20), mat(col[(i + (s > 0 ? 3 : 0)) % 6], { roughness: .25 }), 0, 0, 0, { s: [1, 1.18, 1] }); add(q, cyl(.014, .014, 2, 5), W, 0, -1.45); return q }));
  return ev;
}
function hpBlow(ev) { lfGo(ev, 'blown'); noise(0, .5, 900, .25, 400); if (ev.join) kid.pose = 'work'; setTimeout(() => { if (LF.ev !== ev) return; if (ev.join) kid.pose = 'cheer'; snd.yay(); lfParty(ev, 4) }, 700); talk('후! 촛불을 껐다!') }
function hpStep(ev, dt) {
  ev.bal.forEach((b, i) => { b.rotation.z = Math.sin(now * 1.4 + i) * .1 }); for (const f of ev.fire) if (f.visible) f.scale.set(1, 1 + Math.sin(now * 13 + f.id) * .16, 1); const g = ev.as.filter(A => A.guest), lead = !ev.from;
  if (ev.st === 'come') { if (!ev.hi && ev.join && g[0]?.in) { ev.hi = 1; chat(lfWho(g[0]), '초대해 줘서 고마워!') } if (lead && ev.t > 3 && lfReady(ev, 9 + g.length) && (!CHAT.on || ev.t > 16)) lfTo(ev, 'candle') }
  else if (ev.st === 'candle') { if (lead && ev.t > 14) lfTo(ev, 'blown') }
  else if (ev.st === 'blown') { ev.fire.forEach((f, i) => { if (f.visible && ev.t > .15 + i * .16) { f.visible = false; burst(H.sc, ev.c.x, ev.c.y + 1.9, ev.c.z, ['#dfe4f5', '#fff'], 5, 2, -1) } }); if (lead && ev.t > 3) lfTo(ev, 'eat') }
  else if (ev.st === 'eat') { ev.meal.children[0].scale.setScalar(.62 * Math.max(.45, 1 - ev.t / 9)); if (lfEating(ev, .5) && lead) lfTo(ev, 'dance') }
  else if (ev.st === 'dance') { ev.spot.forEach((s, i) => { const a = now * (.7 + i * .13) + i * 1.3; [s.position.x, s.position.z] = [Math.cos(a) * (2 + i * .5), Math.sin(a * 1.2) * 1.6 + .8]; s.visible = ev.t % .8 < .68 }); if ((ev.n += dt) > 2.6) { ev.n = 0; lfParty(ev) } if (lead && ev.t > 24) lfTo(ev, 'bye') }
  else if (ev.st === 'bye' && (ev.t > 7 || (ev.t > 3 && !g.length))) { lfStop() }
}
function hpDance(ev) {
  lfGo(ev, 'dance'); lfFreeMe(ev); ev.meal.visible = false; if (ev.desk) ev.desk.visible = false; ev.won = 1; if (!ev.from) did('hparty'); if (!song) { ev.song = 'joy'; playSong('joy') } ev.spot = ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76', '#b98af0'].map((c, i) => add(ev.g, cyl(.9, .9, .02, 30), mat(c, { transparent: true, opacity: .5, emissive: c, emissiveIntensity: .5 }), 0, .07 + i * .01, 0, { flat: 1 })); for (const s of ev.spot) s.castShadow = false; if (ev.join) cheer(4); talk('신나는 음악이다! 같이 춤추자!');
}
function hpBye(ev) { lfGo(ev, 'bye'); ev.paid = 1; if (ev.song && song === ev.song) stopSong(); for (const s of ev.spot) s.visible = false; if (ev.came) { stars(2); snd.yay(); if (!busy) cheer(3) } const g = ev.as.filter(A => A.guest); g.forEach((A, i) => { A.wt = -i * .4; A.bye = 1 }); if (!ev.came) return; if (g[0]) { const w = lfWho(g[0]); chat(w, '재미있었어! 또 초대해 줘!', { next: () => { chatOff(); talk('정말 신나는 파티였어! 별 두 개!') } }) } else talk('정말 신나는 파티였어! 별 두 개!') }

/* ---------- 누르는 곳들 ---------- */
const hpPic = () => mk(g => { hpCake(g); for (const s of [-1, 1]) { add(g, ball(.42, 20), s > 0 ? '#58a6ff' : '#ffd93b', s * 1.35, 2.2, -.2, { s: [1, 1.18, 1] }); add(g, cyl(.03, .03, 1.7, 5), '#8b93b8', s * 1.35, .95, -.2) } });
BIG.hparty = ['우리 집 파티', '#e6d8fb', hpPic, () => hpOpen()];
DEED.hparty = { t: [1, 4, 10], s: n => `우리 집 파티를 ${n} 번 열었구나!`, m: '우리 집 파티를 또 많이 열었구나!', h: '우리 집에서 파티를 열면 편지가 와!', p: () => thumb('Bhparty', hpPic), c: '#e6d8fb' };
{
  const cook = ['요리하기', '#ffd9d2', () => dishPic('fish'), () => openCook()], snack = o => ['간식 먹기', '#fff0b3', () => thumb('lfsnack', () => mk(FOOD.apple[1])), () => { if (o.t === 'fridge') o.open = 2.4; lfFolk().length && !LF.ev ? lfMeal() : eat() }], party = ['파티 열기', '#e6d8fb', () => thumb('Bhparty', hpPic), () => hpOpen()], put = l => l.map(([n, c, p, f]) => [n, c, p(), f]);
  HOMEACT.fridge = o => { o.open = 3; funPick('냉장고', '냉장고에서 무엇을 할까?', put([cook, ...(atMine() ? [lunchCard()] : []), snack(o)])) };
  const eatAt = o => funPick('식탁', '식탁에서 무엇을 할까?', put([cook, snack(o), ...(atMine() ? [party] : [])]));
  for (const t of Object.keys(FURN)) if (prop(t).k === 'table') { HOMEACT[t] = eatAt; HVERB[t] = [FURN[t][0], '밥 먹기'] }
  HOMEACT[BABY] = babyPat; HVERB[BABY] = ['은우', '토닥토닥'];
  for (const t in LFU) { const h = HOMEACT[t]; if (h) HOMEACT[t] = o => { lfKick(o); return h(o) } }
  Object.assign(HVERB, { fridge: ['냉장고', '열어 보기'], stove: ['부엌', '요리하기'] });
  const b = document.createElement('button'); b.id = 'b-party'; b.hidden = true; b.innerHTML = ico('party'); b.setAttribute('aria-label', '파티 열기'); b.onclick = () => { if (!busy) { snd.tap(); hpOpen() } }; $('b-deco').before(b);
  hud = (h0 => () => { h0(); b.hidden = !atMine() || !H.p || !!LF.ev; if (LF.ev) $('b-deco').hidden = true })(hud);
}
share({ LFU, fishLeft, lfStock, lfSpend, LFG, LFX: { ev: () => LF.ev, ck: () => LF.ck, party: hpStart, join: () => lfJoin(LF.ev), setNo, noSet, code: lfCode } }); // LFX: 검사 도구(tools/check/together.js)가 들여다보는 곳
})();
