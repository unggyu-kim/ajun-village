// 놀이공원: 표를 사면 하루 종일 타는 마을. 롤러코스터, 대관람차, 찻잔, 범퍼카, 회전목마, 퍼레이드가 있고, 점프 놀이와 워터 슬라이드는 hop.js에 있다
/* 놀이기구는 마을 장면 그대로에서 탄다(MINI.town). 그래서 탄 채로 다른 기기의 친구도 보이고, 친구 화면에도 내가 타고 있는 모습이 나온다.
   놀이기구의 움직임은 모두 "출발한 서버 시각에서 몇 초 지났는지"로만 정한다. 그래서 친구와 같은 차에 나란히 앉아 같이 출발하고, 모든 기기에서 같은 자리에 있다.
   누가 어느 자리에 언제 출발해서 타는지는 team.js가 맞춘다. 같이 다니는 가족은 친구가 앉고 남은 자리에 태운다 */
(() => {
share({ parkInit, parkStep, pkPal, pkStamp });
const X = PKC.x, Z = PKC.z, FEE = 20, CY = ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76', '#b98af0'], W = '#ffffff';
// d: 표를 산 날, n: 온 날 수, st: 타 본 놀이기구 도장, day: 오늘 별을 받은 놀이, ref: 본 마을 회전목마 값을 돌려받았는지
S.park = { d: '', n: 0, st: [], day: [], ref: 0, ...load('park', {}) }; const pkSave = () => save('park', S.park);
const pkTicket = () => S.park.d === today(), PK = { gate: null, open: 0, bar: null, slot: 0, crew: [] };
const ps = () => nowS() / 1000, pkObs = (x, z, o) => V.obs.push({ x: X + x, z: Z + z, ...o });
Object.assign(IC, { ticket: '<path d="M4 14h40v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8z" fill="#ffd93b"/><path d="M33 14v22" stroke="#fff" stroke-width="3" stroke-dasharray="4 3"/><path d="M18 17l2.500 5.200 5.500.8-4 4 1 5.500-5-2.600-5 2.600 1-5.500-4-4 5.500-.8z" fill="#ff5a80"/>', again: '<path d="M37 16A15 15 0 1 0 39 27" fill="none" stroke="#2f9e6e" stroke-width="6"/><path d="M41 5v15H26z" fill="#2f9e6e"/>' });

/* ---------- 도장과 선물 ---------- */
const STAMP = { coaster: ['롤러코스터', '#ffd9d2', () => pkPic('coaster')], ferris: ['대관람차', '#d3e8ff', () => pkPic('ferris')], cups: ['빙글빙글 찻잔', '#ffe1ef', () => pkPic('cups')], bump: ['범퍼카', '#e6dcff', () => pkPic('bump')], merry: ['회전목마', '#fff0b8', () => pkPic('merry')], float: ['퍼레이드', '#dff5d8', () => pkPic('float')], hop: ['점프 놀이', '#c9eefc', () => pkPic('hop')] };
const pkPic = k => thumb('pk' + k, () => ({ coaster: () => mk(g => { const c = coasterCar('#ff5a48'); c.rotation.y = .5; g.add(c) }), ferris: () => mk(g => ferrisM(g)), cups: () => cupM('#ff86b5'), bump: () => bumpCar('#58a6ff'), merry: () => makeCarousel().g, float: () => floatM(0), hop: () => hopPic() })[k]());
HATS.park = ['놀이공원 머리띠', g => { add(g, torus(.64, .05, Math.PI), '#ff5a80', 0, .02, -.02); for (const s of [-1, 1]) { add(g, ball(.25, 18), '#7a4a2c', s * .45, .62, -.02, { s: [1, 1, .55] }); add(g, ball(.15, 14), '#ffb3c8', s * .45, .62, .1, { s: [1, 1, .4] }) } add(g, ball(.1, 12), '#ffd93b', 0, .7, .05); for (const s of [-1, 1]) add(g, ball(.16, 14), '#ff5a80', s * .16, .7, .03, { s: [1.2, .8, .5] }) }, 'open']; HCLOTH['hat:park'] = 999; // 도장을 다 모으면 받는다
function pkStamp(k) {
  if (S.park.st.includes(k)) return; S.park.st.push(k); pkSave(); const n = S.park.st.length, all = n === Object.keys(STAMP).length;
  setTimeout(() => { snd.star(); burst(V.sc, P.x, 3.4, P.z, ['#ff5a80', '#ff9cc6'], 20, 5); if (!all) return talk(`도장 쾅! 도장 ${n}개!`); if (!has('hat:park')) { S.own.push('hat:park'); save('own', S.own) } snd.yay(); cheer(3); talk('도장을 다 모았다! 곰돌이 머리띠를 받았어!') }, 2800);
}
function openStamps() { const n = S.park.st.length; panel('도장판', `<div class="cards pkst">${Object.entries(STAMP).map(([k, s]) => { const g = S.park.st.includes(k); return `<button data-pks="${k}" class="${g ? 'on' : ''}" style="background:${s[1]}"><img alt="" src="${s[2]()}"><b>${s[0]}</b>${g ? '<i aria-hidden="true">쾅!</i>' : ''}</button>` }).join('')}</div>`, 'bus'); say(n < 7 ? '놀이기구를 모두 타면 선물이 있어!' : '도장을 다 모았어!') }
// 도장판에서 누르면 그 놀이기구까지 걸어간다
const SPOT = { coaster: [-21, -3.6], ferris: [0, -21.5], cups: [-20, 20.4], bump: [22.5, 19], merry: [0, 20.6], float: [-8.4, 24.6], hop: [-28, 17.4] };
MPL.park.unshift(...Object.entries(SPOT).map(([k, [x, z]]) => [STAMP[k][0], X + x, Z + z, Z + z - 4, STAMP[k][2]])); // 지도에 나오는 곳(map.js)
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('[data-pks]'); if (!b) return; const k = b.dataset.pks; snd.tap(); closePanel(true);
  const [x, z] = SPOT[k]; pkTicket() ? autoGo({ x: X + x, z: Z + z, pic: STAMP[k][2](), name: STAMP[k][0] }) : talk('먼저 표를 사자!');
});

/* ---------- 표 사는 곳과 문 ---------- */
function giveTicket(t) { S.park.d = today(); S.park.n++; S.park.day = []; pkSave(); gateShow(); snd.yay(); cheer(2.4); burst(V.sc, X, 4, Z + 30, undefined, 40, 7); talk(t) }
function askTicket() {
  const who = byKey('robot', () => [X + 7, Z + 31]); if (pkTicket()) return chat(who, '표가 있구나! 어서 들어가!'); if (!S.park.n) { chat(who, '처음 온 친구는 공짜야! 자, 표 받아!'); return void giveTicket('놀이공원 표를 받았다! 문이 열렸어!') }
  askPay({ name: '놀이공원 표', at: '표 사는 곳', pic: 'data:image/svg+xml,' + encodeURIComponent(ico('ticket').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')), n: FEE, say: ['놀이공원 표는 별 스무 개! 살까?', '별이 더 있어야 해! 미션을 해 보자!'], then: () => { if (pkTicket()) return; stars(-FEE); giveTicket('표를 샀다! 오늘은 마음껏 타자!') } });
}
const pkIn = (x = P.x, z = P.z) => onPark(x, z) && z < Z + 29.6;
function gateShow() { const on = pkTicket() || (PK.open && pkIn()); if (on === !!PK.open || !PK.bar) return; PK.open = on; const i = V.obs.indexOf(PK.bar); if (on) { if (i >= 0) V.obs.splice(i, 1) } else if (i < 0) V.obs.push(PK.bar) }

/* ---------- 놀이기구 공통 ---------- */
const sitIn = (g, par, x, y, z, ry = 0, s = 1) => { par.add(g); g.position.set(x, y, z); g.rotation.set(0, ry, 0); g.scale.setScalar(s) };
/* 놀이기구마다 자리를 찾는 법. n: 자리 수, spot(자리, 옆이 비었는지, 친구, 그 친구가 탄 것): [앉힐 물건, x, y, z, 돌린 각, 크기], pair: 자리 둘씩 나란히,
   line: 떠나기 전에 줄 서는 곳(자리는 떠날 때 first(출발 시각)부터 정한다), pose: 앉는 대신 할 몸짓, tap: 친구가 화면을 눌렀을 때, ready: 다 지어졌는지, open: 타기 */
const RIDE = {};
function pkGo(k, m) {
  if (!pkTicket() && !TM.with(k)) return talk('먼저 입구에서 표를 사자!'); if (P.ride) return; const { start, step, stop, go, down } = m, [x, z] = SPOT[k], dn = m.end || '재미있었다! 또 타자!', name = () => $('mini-info').textContent = STAMP[k][0];
  Object.assign(m, { sc: V.sc, town: 1, light: lights.town, k, t: 0, on: 0, home: [X + x, Z + z, '다음에 또 타자!'] });
  m.start = () => { V.arrow.visible = V.mark.visible = false; PK.crew = Object.values(FR).filter(f => f.join && !f.racing && f.k.g.visible); for (const f of PK.crew) { if (f.tag) f.tag.visible = false; if (f.bub) f.bub.visible = false } name(); PK.sig = ''; TM.begin(k); start?.call(m); if (TM.wait() > 0) pkSeats(m); if (TM.mates(k).length) talk('친구랑 같이 타자! 곧 출발해!'); else if (TM.wait() > 4) { talk('친구를 기다리자! 같이 타자!'); $('mini-info').textContent = '친구를 기다려요' } else if (m.hi) talk(m.hi) };
  m.step = dt => {
    for (const f of PK.crew) f.k.step(dt, 0); TM.tick(); if (!m.on && TM.wait() <= 0) { m.on = 1; TM.start(k); name(); pkSeats(m); m.mates = TM.mates(k).length; go?.call(m) } m.t = Math.max(0, -TM.wait()); pkSeats(m); step.call(m, dt); if (MINI !== m) return;
    const g = kid.g; g.getWorldPosition(v3); P.x = v3.x; P.y = v3.y; P.z = v3.z; const L = lights.town; L.position.set(P.x + L.off[0], L.off[1], P.z - 5 + L.off[2]); L.target.position.set(P.x, 0, P.z - 5)
  };
  m.down = () => { if (!m.on) { snd.star(); burst(V.sc, P.x, P.y + 2.6, P.z, undefined, 10, 4); return } TM.tap(); down?.call(m) };
  m.stop = () => { m.home[0] = X + x + side; stop?.call(m); TM.end(); P.ph = 0; P.x = m.home[0]; P.y = 0; P.z = m.home[1]; for (const f of PK.crew) { f.k.pose = 'stand'; V.sc.add(f.k.g); f.k.g.scale.setScalar(1); f.k.g.rotation.set(0, 0, 0); f.k.g.visible = true } PK.crew = []; PK.taken = null; PK.re = 1 }; let side = 0;
  m.fin = (t = dn) => { if (MINI !== m || m.locked) return; m.locked = 1; const n = RIDE[k].own ? TM.place() : TM.mates(k).length ? TM.order() : 0; side = (n % 2 ? 1 : -1) * (n + 1 >> 1) * 1.7; pkStamp(k); closeMini(m.home[0] + side, m.home[1], t); setTimeout(() => cheer(), 500) }; openMini(m); // 같이 내리면 옆으로 나란히 선다
}
// 나와 가족을 자리에 앉힌다. 누가 타거나 내려서 자리가 달라졌을 때만 다시 앉힌다
function pkSeats(m) {
  const R = RIDE[m.k], me = TM.place(), held = TM.held(m.k), sig = [m.on, me, held, TM.mates(m.k).length].join(); if (PK.sig === sig) return; PK.sig = sig; const taken = new Set([me, ...held]), got = [[kid, me]];
  if (me === TM.LINE) { const w = R.line, put = (k, n, pose) => { V.sc.add(k.g); k.g.position.set(X + w[0] + (n % 2 ? 1 : -1) * (n + 1 >> 1) * 1.7, 0, Z + w[1]); k.g.rotation.set(0, 0, 0); k.g.scale.setScalar(1); k.pose = pose }, n = TM.mates(m.k).length; put(kid, TM.order(), 'wave'); P.h = 0; PK.crew.forEach((f, i) => put(f.k, n + 1 + i, 'stand')); return }
  if (!R.own) for (const f of PK.crew) { let p = -1; for (let i = 1; i <= R.n && p < 0; i++) { const q = i === 1 && R.pair ? me ^ 1 : (me + i) % R.n; if (!taken.has(q)) p = q } f.k.g.visible = p >= 0; if (p >= 0) { taken.add(p); got.push([f.k, p]) } }
  PK.taken = taken; for (const [k, p] of got) { const [o, x, y, z, ry, s] = R.spot(p, !taken.has(p ^ 1)); sitIn(k.g, o, x, y, z, ry, s); k.pose = R.pose || 'sit' }
}
const seatsOn = (k, at) => MINI?.k === k && PK.taken ? PK.taken : new Set(TM.held(k, at)); // 지금 누가 앉아 있는 자리들
// 이 놀이기구를 움직이는 출발 시각: 내가 타면 내 것, 아니면 가장 먼저 떠난 친구의 것
const rideAt = k => MINI?.k === k ? TM.at() : TM.on(k).reduce((a, [, t]) => a == null || t.at < a ? t.at : a, null);
const tune = s => { if (!song) { playSong(s); return () => song === s && stopSong() } return () => { } };
const pkCode = () => !MINI?.town || !STAMP[MINI.k] ? null : MINI.k === 'bump' && MINI.on ? [22, BU.sent] : TM.code(MINI.k); // 범퍼카는 달리는 동안 마지막으로 누구를 어느 쪽으로 얼마나 세게 밀었는지(bumpSend)를 보낸다
/* 다른 기기의 친구가 놀이기구에 타고 있으면 이 화면의 진짜 자리에 앉힌다(참을 돌려준다). 범퍼카는 저마다 제 차를 타므로 차를 같이 그린다 */
function pkPal(r, dt) {
  const t = TM.of(r), c = r.d.r === 22 || t?.k === 'bump' ? 22 : r.d.r === 31 ? 31 : 0, R = t && RIDE[t.k]; if (c !== (r.pk || 0)) { r.pkv?.parent?.remove(r.pkv); r.pkv = null; r.pk = c; if (c === 22) { r.g.add(r.pkv = bumpCar('#ff9cc6')); r.pkv.position.set(0, -.3, .3); r.bs = r.bx = null } if (c === 31) { r.g.add(r.pkv = tubeM()); r.pkv.position.y = -.05 } }
  r.line = t?.p === TM.LINE; if (!R || c || r.line || !R.ready()) { pkOff(r); return false }
  const [o, x, y, z, ry = 0, s = 1] = R.spot(t.p, !seatsOn(t.k, t.at).has(t.p ^ 1), r, t); if (r.g.parent !== o) { o.add(r.g); r.g.rotation.set(0, ry, 0); r.seat = 1; r.tap = t.n } r.g.position.set(x, y, z); r.g.scale.setScalar(s); if (!r.pt) r.k.pose = R.pose || 'sit';
  if (t.n !== r.tap) { const n = (t.n - r.tap + 100) % 100; r.tap = t.n; if (n < 20) { r.g.getWorldPosition(qa); burst(V.sc, qa.x, qa.y + 2.6, qa.z, undefined, 10, 4); r.k.feel?.('joy', 1); R.tap?.(t, n) } } r.k.step(dt, 0); return true;
}
function pkOff(r) { if (r.cart) { r.cart.parent?.remove(r.cart); r.cart = null } if (r.seat) { r.seat = 0; V.sc.add(r.g); r.g.scale.setScalar(1); r.g.rotation.set(0, r.h, 0); r.k.pose = 'stand' } }
// 떠난 지 몇 초면 어디까지 갔는지 미리 셈해 둔다. 모든 기기가 같은 표를 보므로 같은 자리에 있다
function rideTable(f) { const l = [0]; let v = 0, s = 0; for (let i = 0; i < 9000; i++) { v = f(s, v, 1 / 60); if (v == null) break; s += v / 60; l.push(s) } const end = (l.length - 1) / 60; return { end, at: t => { const i = clamp(t, 0, end) * 60, a = Math.floor(i); return lerp(l[a], l[Math.min(a + 1, l.length - 1)], i - a) } } }
const since = at => (nowS() / 100 - at) / 10;

/* ================= 롤러코스터 ================= */
const TRK = [[-14, 1.5, -8], [-22, 1.5, -8], [-29, 1.5, -8], [-35, 1.9, -11], [-37, 4, -17], [-34.5, 8, -23.5], [-29, 12, -28.5], [-23, 13.6, -32], [-17, 8.5, -34.6], [-11, 3.4, -36.6], [-5, 3.6, -38.3], [1, 7, -38.8], [7, 5, -38.2], [11.5, 2.5, -37.6], ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [16 + 4.2 * Math.sin(a), 2.4 + 4.2 * (1 - Math.cos(a)), -37.2 + 2.6 * i / 8, -Math.sin(a), Math.cos(a)] }), [21, 2.5, -33], [27, 4.4, -29.5], [32, 7.5, -23.5], [34, 8.4, -16], [31.5, 7.8, -9], [25.5, 8, -6.6], [18, 8.6, -8.6], [10, 9.6, -12], [2, 9.3, -13.8], [-5.5, 5.6, -12.4]];
const TK = { n: 720, p: [], d: [], u: [] };
function trackMake() {
  const c = new T.CatmullRomCurve3(TRK.map(([x, y, z]) => new T.Vector3(x, y, z)), true, 'catmullrom', .5), up = new T.CatmullRomCurve3(TRK.map(([, , , a = 0, b = 1]) => new T.Vector3(a, b, 0)), true, 'catmullrom', .5), n = TK.n, N1 = TRK.length; c.arcLengthDivisions = 2400; c.updateArcLengths(); TK.L = c.getLength();
  for (let i = 0; i < n; i++) { const t = c.getUtoTmapping(i / n); TK.p.push(c.getPoint(t)); TK.d.push(c.getTangent(t)); TK.u.push(up.getPoint(t).normalize()); if (TK.top == null && t * N1 > 7.1) TK.top = i / n * TK.L; if (TK.s0 == null && t * N1 > 1.85) TK.s0 = i / n * TK.L; if (TK.a == null && t * N1 > 13.2) TK.a = i / n * TK.L; if (TK.b == null && t * N1 > 22.6) TK.b = i / n * TK.L }
  const e = 9; for (let i = 0; i < n; i++) { const s = i / n * TK.L; if (s > TK.a - 4 && s < TK.b + 4) continue; const a = TK.d[(i + n - e) % n], b = TK.d[(i + e) % n]; TK.u[i].add(v3.set(b.x - a.x, 0, b.z - a.z).multiplyScalar(.75)) } // 도는 쪽으로 기울인다
  for (let i = 0; i < n; i++) { const d = TK.d[i], r = v3.crossVectors(TK.u[i], d).normalize(); TK.u[i].crossVectors(d, r).normalize() }
}
const qa = new T.Vector3(), qb = new T.Vector3(), qc = new T.Vector3(), qr = new T.Vector3(), qm = new T.Matrix4();
function trk(s) { const k = ((s / TK.L % 1) + 1) % 1 * TK.n, i = Math.floor(k) % TK.n, j = (i + 1) % TK.n, f = k - Math.floor(k); qa.lerpVectors(TK.p[i], TK.p[j], f); qb.lerpVectors(TK.d[i], TK.d[j], f).normalize(); qc.lerpVectors(TK.u[i], TK.u[j], f).normalize(); qr.crossVectors(qc, qb).normalize() }
function setCar(g, s) { trk(s); qm.makeBasis(qr, qc, qb); g.quaternion.setFromRotationMatrix(qm); g.position.copy(qa).addScaledVector(qc, .18) }
function coasterCar(c, head) { const o = grp(), g = grp(o); add(g, rbox(1.5, .36, 2.1, .16), c, 0, .3, 0); for (const s of [-1, 1]) { add(g, rbox(.18, .7, 2, .08), c, s * .72, .72, 0); add(g, ball(.11, 10), '#ffd93b', s * .82, .72, .5); add(g, ball(.11, 10), '#ffd93b', s * .82, .72, -.4); for (const z of [-.65, .65]) add(g, cyl(.2, .2, .2, 14), '#3b3d4f', s * .55, .12, z, { r: [0, 0, 1.57] }) } add(g, rbox(1.3, 1.1, .2, .1), '#fff3d6', 0, 1, -.86); add(g, cyl(.05, .05, 1.3, 8), '#ffd93b', 0, 1.12, .62, { r: [0, 0, 1.57] }); if (head) { add(g, ball(.72, 22), c, 0, .68, 1, { s: [1.05, .75, .95] }); for (const s of [-1, 1]) { add(g, ball(.2, 14), W, s * .32, .98, 1.46, { flat: 1 }); add(g, ball(.11, 12), '#2b2d42', s * .32, 1, 1.61, { flat: 1 }); add(g, cyl(.01, .13, .4, 10), '#ffd93b', s * .34, 1.4, .95) } } else add(g, rbox(1.4, .5, .2, .1), c, 0, .7, .98); bake([g]); return o }
const CO = { cars: [], pals: [], s: 0, v: 0, on: 0 };
function coasterBuild() {
  trackMake(); const g = grp(V.sc, X, 0, Z), rail = (w, h, r, c) => { const q = new T.Curve(); q.getPoint = (u, o = new T.Vector3()) => { trk(u * TK.L); return o.copy(qa).addScaledVector(qr, w).addScaledVector(qc, h) }; add(g, new T.TubeGeometry(q, 400, r, 6, true), c) }; rail(-.5, 0, .09, '#ff5a80'); rail(.5, 0, .09, '#ff5a80'); rail(0, -.34, .19, '#ffb01f');
  const o = new T.Object3D(), many = (geo, c, l) => { const m = new T.InstancedMesh(geo, mat(c), l.length); l.forEach((f, i) => { f(o); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m) };
  const ties = Math.round(TK.L / 1.5); many(rbox(1.25, .1, .2, .04, 2), '#ffe08a', Array.from({ length: ties }, (_, i) => o => { setCar(o, i / ties * TK.L); o.position.addScaledVector(qc, -.3); o.scale.set(1, 1, 1) }));
  const legs = []; for (let s = 4; s < TK.L; s += 5.2) { trk(s); const { x, y, z } = qa; if (y < 1.9 || qc.y < .6 || (Math.abs(x) < 4 && z > -20)) continue; legs.push(o => { o.position.set(x, (y - .4) / 2, z); o.rotation.set(0, 0, 0); o.scale.set(1, y - .4, 1) }) } many(cyl(.15, .2, 1, 10), W, legs);
  // 타는 곳
  const q = grp(g, -21, 0, -8); add(q, rbox(15, .5, 2.4, .16), '#ffd9a8', 0, .25, 2.3); add(q, rbox(15, .18, .3, .06), '#ff5a80', 0, .58, 1.3); for (const x of [-6.8, 0, 6.8]) add(q, cyl(.16, .2, 5.4, 12), '#58a6ff', x, 2.7, -2); for (let i = 0; i < 10; i++) add(q, rbox(1.56, .22, 3.2, .1), i % 2 ? W : '#ff5a80', -7 + i * 1.56, 5.4, -1.4, { r: [.24, 0, 0] }); bake([q]); sign(q, '롤러코스터', '#ff5a48', 5, 0, 6.6, -.6); pkObs(-21, -5.7, { w: 7.5, d: 1.1 });
  ['#ff5a48', '#ffb01f', '#5ccf76', '#58a6ff', '#b98af0', '#ff86b5', '#3fd0c9', '#ff9a3d'].forEach((c, i) => { const a = coasterCar(c, !i); g.add(a); CO.cars.push(a) }); /* 한 칸에 한 명씩, 여덟 명까지 */ ['bam', 'chum', 'dubu', 'gil', 'bam'].forEach((k, i) => { const a = makeAnim(k); a.g.position.set(0, .3, -.15); CO.cars[i + 1].add(a.g); CO.pals.push(a) }); coasterAt(CO.s = TK.s0);
  { let up = 1; CO.T = rideTable((d, v, dt) => { const s = TK.s0 + d, left = TK.L - d; if (left <= .1) return null; if (up && s > TK.top) up = 0; if (up) return lerp(v, 5, dt * 1.5); trk(s); v = lerp(v, Math.sqrt(20 + 14 * Math.max(0, 13.6 - qa.y)), dt * 2.5); return left < 15 ? Math.min(v, 1.6 + left * .75) : v }) } V.steps.push(coasterStep);
  V.act(q, '롤러코스터', X - 21, Z - 3.6, 1.5, openCoaster, 7.6).v = '타기';
}
const coasterAt = s => CO.cars.forEach((c, i) => setCar(c, s - i * 2.5));
function coasterStep(dt) { // 기차는 타고 있는 사람의 출발 시각대로 달린다. 떠난 때가 다른 친구의 기차는 RIDE.coaster가 따로 그린다
  const at = CO.own = rideAt('coaster'), e = at == null ? -1 : since(at), on = at == null ? null : seatsOn('coaster', at); CO.s = TK.s0 + (e > 0 && e < CO.T.end ? CO.T.at(e) : 0); coasterAt(CO.s);
  CO.pals.forEach((a, i) => { a.g.visible = !on || !on.has(i + 1); a.step(dt, 0); if (e > 5) a.joy = .3 });
}
RIDE.coaster = {
  n: 8, ready: () => !!CO.T, open: openCoaster, spot(i, _, r, t) {
    if (!r || TM.same(t.at, CO.own)) { if (r?.cart) { r.cart.parent?.remove(r.cart); r.cart = null } return [CO.cars[i], 0, .12, -.1] }
    if (!r.cart) V.sc.add(r.cart = coasterCar('#58a6ff')); setCar(r.cart, TK.s0 + CO.T.at(since(t.at)) - i * 2.5); r.cart.position.x += X; r.cart.position.z += Z; return [r.cart, 0, .12, -.1]
  }
};
function openCoaster() {
  let v = 0, top = 0, clk = 0, said = 0, stop = null, hx = -1, hz = 0, wow = 0, last = 0;
  const eye = { w: 0, t: 0, p: new T.Vector3(), q: new T.Quaternion() }; // 한 바퀴 도는 동안은 아이 눈으로 본다
  const see = (dt, s) => { eye.t = clamp(eye.t + (s > TK.a - 9 && s < TK.b + 2 ? dt : -dt) / .55, 0, 1); eye.w = eye.t * eye.t * (3 - 2 * eye.t); kid.g.visible = eye.w < .55; trk(s); eye.p.set(X, 0, Z).add(qa).addScaledVector(qc, 2.15 + (1 - eye.w) * 5).addScaledVector(qb, -.1); eye.q.setFromRotationMatrix(qm.makeBasis(qr.negate(), qc, qb.negate())) };
  pkGo('coaster', {
    eye, hi: '안전바를 내리고, 출발 준비!',
    cam(a) { const w = a > 1 ? 1 : 1.5; if (!this.on || this.locked || (this.t < 9 && P.x - X > -27.5 && P.x - X < -5 && P.y < 3.4 && P.z - Z > -12)) return [X - 22, 5.6, Z + 7 * w, X - 22, 2.4, Z - 8]; /* 뒤 칸은 지붕 밑을 벗어난 다음에 따라간다 */ return [P.x - hx * 9 * w - hz * 4.4, P.y + 5.8 * w, P.z - hz * 9 * w + hx * 4.4, P.x + hx * 3.4, P.y + 1, P.z + hz * 3.4] },
    start() { stop = tune('joy') }, go() { if (!this.mates) snd.horn(); talk('출발! 천천히 올라간다!') },
    step(dt) {
      if (!this.on || this.locked) return; const e = this.t, s0 = TK.s0 + CO.T.at(e), i = TM.place() === TM.LINE ? 0 : TM.place(), s = s0 - i * 2.5; v = lerp(v, dt ? (s0 - last) / dt : v, .2); last = s0;
      if (!top) { if ((clk -= dt) < 0) { clk = .2; tone(190, 150, 0, .04, 'square', .05) } if (s0 > TK.top) { top = 1; talk('꽉 잡아! 내려간다!'); kid.feel('wow', 2); noise(0, 2.2, 500, .18, 1800) } }
      else if ((clk -= dt) < 0) { clk = .5; noise(0, .5, 400 + v * 60, .02 + v * .004, 300 + v * 40) }
      if (!said && s > TK.a - 2) { said = 1; talk('빙그르르! 한 바퀴 돈다!'); snd.yay() } if (v > 9 && (wow -= dt) < 0) { wow = 2.4; kid.feel('joy', 2); kid.pose = 'sit' }
      if (e >= CO.T.end) { snd.yay(); eye.w = 0; kid.g.visible = true; return this.fin('슈웅! 진짜 빨랐다! 또 타자!') }
      trk(s); const h = Math.hypot(qb.x, qb.z); if (h > .35 && qc.y > .3) { const k = Math.min(1, dt * 3); hx = lerp(hx, qb.x / h, k); hz = lerp(hz, qb.z / h, k) } P.h = Math.atan2(qb.x, qb.z); see(dt, s);
    },
    down: () => { snd.star(); burst(V.sc, P.x, P.y + 2.6, P.z, undefined, 14, 4); }, stop() { stop?.(); eye.w = 0; kid.g.visible = true }
  });
}

/* ================= 대관람차: 30초에 한 바퀴 ================= */
const FE = { n: 10, r: 9, y: 12.3, z: -27, cabs: [], T: 30 };
function ferrisM(g) { const { r } = FE, w = grp(g); for (const z of [-1.25, 1.25]) { add(w, torus(r, .17), '#58a6ff', 0, 0, z); add(w, torus(r * .62, .1), '#ffd93b', 0, 0, z); for (let i = 0; i < 10; i++) { const a = i * .6283; add(w, cyl(.07, .07, r, 8), W, Math.cos(a) * r / 2, Math.sin(a) * r / 2, z, { r: [0, 0, a + 1.57] }); add(w, ball(.24, 10), CY[i % 5], Math.cos(a + .314) * r, Math.sin(a + .314) * r, z + Math.sign(z) * .15) } } add(w, cyl(.9, .9, 3, 24), '#ff5a80', 0, 0, 0, { r: [1.57, 0, 0] }); add(w, starGeo(1, .2), '#ffd93b', 0, 0, 1.6, { r: [0, 1.57, 0] }); return w }
function cabin(c) { const g = grp(); add(g, rbox(2.5, .2, 1.9, .08), c, 0, -2.85, 0); add(g, rbox(2.5, .75, .16, .06), c, 0, -2.4, -.88); add(g, rbox(2.5, .5, .16, .06), c, 0, -2.55, .88); for (const s of [-1, 1]) { add(g, rbox(.16, .75, 1.8, .06), c, s * 1.2, -2.4, 0); add(g, cyl(.05, .05, 2.5, 8), W, s * 1.15, -1.3, 0) } add(g, cyl(.15, 1.75, .8, 20), W, 0, .25, 0); add(g, cyl(1.72, 1.78, .16, 20), c, 0, -.16, 0); add(g, rbox(2.2, .16, .6, .06), '#ffe2a3', 0, -2.3, -.5); bake([g]); return g }
const ferA = i => -Math.PI / 2 + (i / FE.n + ps() / FE.T % 1) * Math.PI * 2;
function ferrisBuild() {
  const g = FE.g = grp(V.sc, X, 0, Z + FE.z), b = grp(g); for (const z of [-2.1, 2.1]) for (const s of [-1, 1]) add(b, cyl(.24, .34, 13.6, 14), W, s * 2.9, 6.2, z, { r: [0, 0, s * .46] }); for (const z of [-2.1, 2.1]) add(b, ball(.6, 18), '#ffd93b', 0, FE.y, z); add(b, rbox(9, .5, 6, .16), '#ffd9e8', 0, .2, 0); bake([b]);
  const w = FE.w = ferrisM(g); w.position.y = FE.y; bake([w]); for (let i = 0; i < FE.n; i++) { const c = cabin(CY[i % 5]); g.add(c); FE.cabs.push(c) } const q = grp(g, 8.6, 0, 2.6); for (const s of [-1, 1]) add(q, cyl(.1, .12, 2.6, 10), '#a06a43', s * 1.6, 1.3); bake([q]); sign(q, '대관람차', '#3f9df5', 3.7, 0, 2.7, .1); pkObs(0, FE.z, { w: 4.8, d: 3.2 }); V.tall.push({ g, w: 7, d: 3 });
  V.act(g, '대관람차', X, Z - 21.5, 1.5, openFerris, 5).v = '타기'; V.steps.push(ferrisStep);
}
function ferrisStep() { FE.w.rotation.z = ps() / FE.T % 1 * Math.PI * 2; FE.cabs.forEach((c, i) => { const a = ferA(i); c.position.set(Math.cos(a) * FE.r, FE.y + Math.sin(a) * FE.r, 0); c.rotation.z = Math.sin(now * 1.3 + i) * .03 }) }
RIDE.ferris = { n: FE.n * 2, pair: 1, line: [0, -21.6], ready: () => FE.cabs.length > 0, open: openFerris, first: at => ((Math.round(-at / 10 / FE.T * FE.n) % FE.n + FE.n) % FE.n) * 2, spot: (p, alone) => [FE.cabs[p >> 1], alone ? 0 : p % 2 ? .5 : -.5, -2.75, -.3] };
function openFerris() {
  let i = 0, said = 0, stop = null, fw = 0; const up = () => (Math.sin(ferA(i)) + 1) / 2;
  pkGo('ferris', {
    end: '하늘에서 다 봤다! 또 타자!', cam(a) { if (!this.on) return [X, 5, Z - 21 + (a > 1 ? 15 : 22), X, 3.4, Z - 22]; const k = up(), q = k * k * (3 - 2 * k) * Math.PI, f = Math.cos(ferA(i)) < 0 ? -q : q, d = (a > 1 ? 14 : 20) - k * 1.5; return [P.x + Math.sin(f) * d, P.y + 2.6 + k * 2.4, P.z + Math.cos(f) * d, P.x, P.y + 1.4 - k * .8, P.z] },
    start() { FE.g.scale.y = 1; stop = tune('star') }, go() { i = TM.place() >> 1; talk('두둥실! 하늘로 올라가자!') },
    step() { if (!this.on) return; i = TM.place() >> 1; P.h = 0; if (!said && up() > .9) { said = 1; kid.feel('wow', 2.5); snd.star(); talk('우와! 제일 높다! 마을이 다 보여!') } if (this.t > FE.T * .75 && up() < .03) this.fin() },
    down() { if (now - fw < .5) return; fw = now; tone(300, 900, 0, .35, 'sine', .1); setTimeout(() => { if (MINI !== this) return; snd.star(); burst(V.sc, P.x + rnd(-5, 5), P.y + rnd(3, 6), P.z + rnd(-3, 3), undefined, 40, 7, 6) }, 380) }, stop: () => stop?.()
  });
}

/* ================= 빙글빙글 찻잔 ================= */
const CU = { x: -20, z: 13, l: [] };
function cupM(c) { const g = grp(); add(g, cyl(1.95, 1.7, .16, 30), W, 0, .1); add(g, cyl(1.5, 1.05, 1.15, 30, 1), c, 0, .75); add(g, torus(1.5, .1), W, 0, 1.33, 0, { r: [1.57, 0, 0] }); add(g, cyl(1.34, 1.34, .06, 26), '#fff3d6', 0, 1.29); add(g, torus(.42, .12), c, 1.75, .8, 0); for (let i = 0; i < 6; i++) add(g, ball(.17, 10), W, Math.cos(i * 1.047 + .5) * 1.36, .85, Math.sin(i * 1.047 + .5) * 1.36, { s: [1, 1, 1] }); add(g, cyl(.12, .12, .6, 10), '#ffd93b', 0, 1.5); add(g, cyl(.5, .5, .1, 20), '#ffd93b', 0, 1.82); bake([g]); return g }
function cupsBuild() {
  const g = grp(V.sc, X + CU.x, 0, Z + CU.z); add(g, cyl(5.6, 5.8, .3, 50), '#ffd9e8', 0, .1); const p = CU.p = grp(g, 0, .25, 0); add(p, cyl(5.3, 5.3, .12, 50), '#ffb3cf', 0, .05); for (let i = 0; i < 10; i++) add(p, cyl(.35, .35, .03, 16), W, Math.cos(i * .628) * 4.9, .12, Math.sin(i * .628) * 4.9, { flat: 1 }); const pot = grp(p); add(pot, ball(1, 24), '#8fd6f5', 0, .95, 0, { s: [1, .9, 1] }); add(pot, cyl(.55, .7, .2, 20), W, 0, 1.75); add(pot, ball(.2, 12), '#ffd93b', 0, 1.98); add(pot, capsule(.16, .7), '#8fd6f5', 1.15, 1.2, 0, { r: [0, 0, -.8] }); add(pot, torus(.45, .11), '#8fd6f5', -1.05, 1, 0); bake([p]);
  CY.forEach((c, i) => { const q = cupM(c), a = i * 1.2566; q.position.set(Math.cos(a) * 3.35, .1, Math.sin(a) * 3.35); p.add(q); q.v = .5; CU.l.push(q) }); const s = grp(g, 0, 0, -5.9); for (const k of [-1, 1]) add(s, cyl(.1, .12, 3.4, 10), '#a06a43', k * 2, 1.7); bake([s]); sign(s, '빙글빙글 찻잔', '#ff86b5', 4.6, 0, 3.6, .1);
  pkObs(CU.x, CU.z, { r: 5.7 }); V.act(g, '빙글빙글 찻잔', X + CU.x, Z + 20.4, 1.5, openCups, 5).v = '타기'; V.steps.push(dt => { p.rotation.y = -(ps() * .45 % 6.2832); for (const q of CU.l) { q.v = lerp(q.v, .5, Math.min(1, dt * .45)); q.rotation.y += q.v * dt } });
}
RIDE.cups = { n: 10, pair: 1, line: [CU.x, 20.2], ready: () => CU.l.length > 0, open: openCups, first: at => ((Math.round((Math.PI / 2 - at / 10 * .45 % 6.2832) / 1.2566) % 5 + 5) % 5) * 2, spot: (p, alone) => [CU.l[p >> 1], alone ? 0 : p % 2 ? .55 : -.55, .7, -.45], tap: (t, n) => { const c = CU.l[t.p >> 1]; c.v = Math.min(11, c.v + 1.9 * n) } }; // 친구가 눌러도 같은 찻잔이 빨라진다
function openCups() {
  let stop = null; const cup = () => CU.l[TM.place() >> 1];
  pkGo('cups', {
    cam(a) { const w = this.on ? 0 : 6; return [X + CU.x, 8.4 - w / 3, Z + CU.z + w + (a > 1 ? 14.5 : 23), X + CU.x, .9 + w / 6, Z + CU.z + w / 2] },
    start() { stop = tune('bell') }, go: () => talk('콕콕 누르면 더 빨리 돌아!'),
    step() { if (!this.on) return; P.h = angle(cup().rotation.y + CU.p.rotation.y); if (this.t > 22) this.fin('아이 어지러워! 그래도 재밌다!') },
    down() { const c = cup(); c.v = Math.min(11, c.v + 1.9); idleTone(c.v); burst(V.sc, P.x, 3.2, P.z, ['#ff9cc6', '#fff'], 8, 4); kid.feel(c.v > 8 ? 'wow' : 'joy', 1) }, stop: () => stop?.()
  });
}
const idleTone = v => tone(380 + v * 50, 560 + v * 70, 0, .14, 'triangle', .14);

/* ================= 범퍼카 ================= */
const BU = { seq: 0, sent: 0, x: 25.5, z: 7, w: 11, d: 8.6, l: [], me: null, hit: 0 }; // 섬의 동쪽. 친구 여럿이 타도 넉넉한 크기
const BST = [[-2, 5.6], [2, 5.6], [-6, 5], [6, 5], [-9, 0], [9, 0], [-5, -5], [5, -5]]; // 출발하는 자리
function bumpCar(c) { const g = grp(); add(g, cyl(1.22, 1.3, .34, 30), '#3b3d4f', 0, .32, 0, { s: [1, 1, 1.15] }); add(g, cyl(1.02, 1.16, .5, 30), c, 0, .62, 0, { s: [1, 1, 1.15] }); add(g, ball(.62, 18), c, 0, .82, .72, { s: [1.3, .6, .8] }); add(g, rbox(1.2, .95, .22, .1), '#fff3d6', 0, 1.1, -.82); add(g, torus(.26, .05), '#2b2d42', 0, 1.3, .38, { r: [-.7, 0, 0] }); for (const s of [-1, 1]) add(g, ball(.15, 12), '#fff3b8', s * .5, .82, 1.15); add(g, cyl(.03, .03, 2.1, 6), '#c9d3e6', .5, 1.9, -.9); add(g, starGeo(.26, .08), '#ffd93b', .5, 3, -.9, { r: [0, 1.57, 0] }); bake([g]); return g }
function bumpBuild() {
  const g = grp(V.sc, X + BU.x, 0, Z + BU.z), b = grp(g), { w, d } = BU; add(b, rbox(w * 2 + 1.4, .2, d * 2 + 1.4, .08), '#7d86b8', 0, .06, 0); { const nx = 11, nz = 9, q = w * 2 / nx, e = d * 2 / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if ((i + j) % 2) add(b, rbox(q, .02, e, .01, 2), '#8f99cc', -w + q * (i + .5), .17, -d + e * (j + .5), { flat: 1 }) }
  for (const s of [-1, 1]) { add(b, rbox(w * 2 + 1.6, .75, .5, .2), '#ff5a80', 0, .45, s * (d + .5)); add(b, rbox(.5, .75, d * 2 + 1.4, .2), '#ffd93b', s * (w + .6), .45, 0); for (const z of [-1, 1]) add(b, cyl(.16, .2, 4.6, 12), W, s * (w + .6), 2.3, z * (d + .5)) } for (let i = 0; i < 23; i++) add(b, ball(.2, 10), CY[i % 5], -w - .5 + i * (w * 2 + 1) / 22, 4.3 + Math.cos((i / 22 - .5) * 6.28) * -.35, -d - .5); bake([b]); sign(g, '범퍼카', '#8a6bf0', 3.8, 0, 5.3, -d - .5);
  [['#ff5a48', null], ['#58a6ff', 'gil'], ['#5ccf76', 'dubu'], ['#ffb01f', 'bam'], ['#b98af0', 'chum'], ['#3fd0c9', 'dubu'], ['#ff9a3d', 'bam']].forEach(([c, k], i) => { const q = { g: bumpCar(c), x: [0, -7, 7, -4, 4, -8, 8][i], z: [5.6, -3, -3.4, 1, .6, 3.5, 3][i], h: i ? rnd(0, 6) : Math.PI, vx: 0, vz: 0, t: 0, tx: 0, tz: 0 }; if (k) { q.a = makeAnim(k); q.a.g.position.set(0, .5, -.2); q.g.add(q.a.g) } g.add(q.g); BU.l.push(q) }); BU.me = BU.l[0];
  pkObs(BU.x, BU.z, { w: w + .8, d: d + .8 }); V.act(g, '범퍼카', X + SPOT.bump[0], Z + SPOT.bump[1], 1.5, openBump, 6).v = '타기'; V.steps.push(bumpStep);
}
// 다른 기기의 친구가 탄 차. 기기마다 제 차만 밀고, 민 일은 s 숫자 하나에 담아 보내서 늦게 도착해도 두 화면에서 모두 튕긴다
const uidN = id => { let n = 7; for (const c of id || '') n = (n * 31 + c.charCodeAt(0)) % 997; return n };
function bumpSend(id, nx, nz, im) { BU.seq = BU.seq % 99 + 1; BU.sent = ((BU.seq * 1000 + uidN(id)) * 100 + Math.round((Math.atan2(nx, nz) + Math.PI) / 6.2832 * 99)) * 100 + clamp(Math.round(im * 5), 1, 99) }
function bumpPals(dt, on) {
  const { w, d, me } = BU;
  for (const id in N.R) {
    const r = N.R[id]; if (r.pk !== 22 || !r.g.visible) continue; const x = r.px + Math.sin(r.h) * .3 - X - BU.x, z = r.pz + Math.cos(r.h) * .3 - Z - BU.z, c = { g: r.pkv, x, z };
    if (r.bx == null) { r.bvx = r.bvz = 0; r.bt = r.bt || 0 } else if (dt > 0) { const k = Math.min(1, dt * 12); r.bvx = lerp(r.bvx, clamp((x - r.bx) / dt, -9, 9), k); r.bvz = lerp(r.bvz, clamp((z - r.bz) / dt, -9, 9), k) } r.bx = x; r.bz = z;
    if (r.d.r !== 22) r.bs = null; else if (r.bs == null) r.bs = r.d.s || 0; else if ((r.d.s || 0) !== r.bs) { const s = r.bs = r.d.s || 0; if (on && s && Math.floor(s / 1e4) % 1000 === uidN(N.uid) && now > r.bt) { const a = Math.floor(s / 100) % 100 / 99 * 6.2832 - Math.PI, im = s % 100 / 5; r.bt = now + .6; me.vx += Math.sin(a) * im; me.vz += Math.cos(a) * im; BU.bump?.(c) } }
    if (Math.abs(x) > w || Math.abs(z) > d) continue;
    for (const q of BU.l) {
      const dx = x - q.x, dz = z - q.z, e = Math.hypot(dx, dz) || .01; if (e > 2.5) continue; const nx = dx / e, nz = dz / e, o = (2.5 - e) * Math.min(1, dt * 14), rv = (q.vx - r.bvx) * nx + (q.vz - r.bvz) * nz; q.x -= nx * o; q.z -= nz * o; const mine = on && q === me; if (rv < .2 || (mine && now < r.bt)) continue;
      const im = rv * .9 + 1.6; q.vx -= nx * im; q.vz -= nz * im; if (mine) { r.bt = now + .6; bumpSend(id, nx, nz, im); if (rv > .9) BU.bump?.(c) }
    }
  }
}
// 기다리는 동안에는 서로 다른 출발 자리에 서 있고, 친구가 이미 달리고 있으면 가장 먼 자리에서 시작한다
function bumpSpot(p) { const me = BU.me, l = Object.values(N.R).filter(r => r.d.r === 22).map(r => [r.d.x - X - BU.x, r.d.z - Z - BU.z]), far = ([x, z]) => Math.min(9, ...l.map(q => Math.hypot(q[0] - x, q[1] - z))); [me.x, me.z] = l.length ? BST.reduce((a, b) => far(b) > far(a) + .01 ? b : a, BST[p % 8]) : BST[p % 8]; me.vx = me.vz = 0; me.h = Math.PI }
RIDE.bump = { n: 8, own: 1, ready: () => BU.l.length > 0, open: openBump, spot: p => { if (BU.p !== p) { BU.p = p; if (!MINI.on) bumpSpot(p) } return [BU.me.g, 0, .3, -.3] } };
/* 동물이 모는 차: 경기장을 넓게 나눠 쓴다. 저마다 다른 차가 없는 빈 쪽으로 가고, 가까운 차는 옆으로 비켜 간다.
   아이에게 오는 차는 한 번에 한 대뿐이고, 한 번 부딪히거나 시간이 지나면 다른 차에게 차례가 넘어간다. 친구가 탄 차도 똑같이 비켜 간다 */
const BH = { q: null, t: 2, last: null };
const bumpCars = () => { const l = BU.l.map(q => [q.x, q.z, q]); for (const id in N.R) { const r = N.R[id]; if (r.pk === 22 && r.g.visible && r.bx != null) l.push([r.bx, r.bz, r]) } return l };
function bumpTurn(dt, on) { // 누가 아이에게 갈 차례인지
  if (!on) { BH.q = null; BH.t = 2; return } const { me } = BU, q = BH.q; BH.t -= dt;
  if (q && (BH.t < 0 || Math.hypot(q.x - me.x, q.z - me.z) < 2.7)) { BH.last = q; BH.q = null; BH.t = rnd(1.2, 2.4); q.t = 0 } else if (!q && BH.t < 0) { BH.q = BU.l.filter(c => c !== me && c !== BH.last).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[Math.floor(rnd(0, 3))]; BH.t = 5 }
}
function bumpMind(q, dt, on) {
  const { w, d, me } = BU, cars = bumpCars(), hunt = on && q === BH.q; q.t -= dt;
  if (hunt) { q.tx = me.x; q.tz = me.z } else if (q.t < 0 || Math.hypot(q.tx - q.x, q.tz - q.z) < 1.4) { // 아무 데나 여덟 곳을 떠올리고, 다른 차와 다른 차가 가려는 곳에서 가장 먼 데로
    q.t = rnd(2.5, 4.5); let best = -1; for (let i = 0; i < 8; i++) { const x = rnd(-w + 1.8, w - 1.8), z = rnd(-d + 1.8, d - 1.8); let m = Math.min(9, Math.hypot(x - q.x, z - q.z) + 3); for (const [cx, cz, c] of cars) if (c !== q) { m = Math.min(m, Math.hypot(x - cx, z - cz)); if (c.a) m = Math.min(m, Math.hypot(x - c.tx, z - c.tz)) } if (m > best) { best = m; q.tx = x; q.tz = z } }
  }
  const e = Math.hypot(q.tx - q.x, q.tz - q.z) || 1; let ax = (q.tx - q.x) / e, az = (q.tz - q.z) / e;
  for (const [cx, cz, c] of cars) { if (c === q || (hunt && c === me)) continue; const dx = q.x - cx, dz = q.z - cz, m = Math.hypot(dx, dz) || .01; if (m > 5.5) continue; const k = (5.5 - m) / 3 * 1.5, s = dx * az - dz * ax > 0 ? 1 : -1; ax += dx / m * k + az * s * k * .35; az += dz / m * k - ax * s * k * .35 } // 밀려나면서 조금 옆으로 돌아간다
  const n = Math.hypot(ax, az) || 1; return [ax / n * .55, az / n * .55];
}
function bumpStep(dt) {
  const on = MINI?.k === 'bump', { w, d, me } = BU; bumpTurn(dt, on && MINI.on);
  for (const q of BU.l) {
    let ax = 0, az = 0; if (q === me) { if (on && !MINI.on) { q.vx = q.vz = 0 } else if (on && JOY.on && !MINI.locked) { ax = JOY.x * JOY.m; az = JOY.y * JOY.m } } else [ax, az] = bumpMind(q, dt, on && MINI.on);
    if (ax || az) { q.h += angle(Math.atan2(ax, az) - q.h) * Math.min(1, dt * 5); q.vx += ax * 17 * dt; q.vz += az * 17 * dt } const f = Math.exp(-2.1 * dt); q.vx *= f; q.vz *= f; q.x += q.vx * dt; q.z += q.vz * dt;
    if (Math.abs(q.x) > w - 1.1) { const s = Math.sign(q.x); q.x = s * (w - 1.1); if (q.vx * s > 2 && q === me && on) tone(160, 90, 0, .1, 'sine', .15); q.vx = -s * Math.abs(q.vx) * .7 } if (Math.abs(q.z) > d - 1.1) { const s = Math.sign(q.z); q.z = s * (d - 1.1); if (q.vz * s > 2 && q === me && on) tone(160, 90, 0, .1, 'sine', .15); q.vz = -s * Math.abs(q.vz) * .7 }
    q.a?.step(dt, 0);
  }
  bumpPals(dt, on);
  const nc = BU.l.length; for (let i = 0; i < nc; i++) for (let j = i + 1; j < nc; j++) { const a = BU.l[i], b = BU.l[j], dx = b.x - a.x, dz = b.z - a.z, e = Math.hypot(dx, dz) || .01; if (e > 2.5) continue; const nx = dx / e, nz = dz / e, o = (2.5 - e) / 2, rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; if (rv < .2) continue; const im = rv * .9 + 1.6; a.vx -= nx * im; a.vz -= nz * im; b.vx += nx * im; b.vz += nz * im; if (on && a === me && rv > .9) BU.bump?.(b) }
  for (const q of BU.l) { q.g.position.set(q.x, .16, q.z); q.g.rotation.y = q.h }
}
function openBump() {
  const GOAL = 10; let n = 0, last = 0, idle = 0, stop = null, end = 0; const info = () => $('mini-info').textContent = `콩콩 ${n} / ${GOAL}`, bye = () => { end = 1; for (const c of BU.l) if (c.a) c.a.joy = 3 };
  pkGo('bump', {
    joy: 1, long: 60, end: '콩콩 범퍼카! 또 타자!', cam(a) { const q = BU.me, k = a > 1 ? 1 : 1.5, x = clamp(q.x * .7, -6, 6), z = clamp(q.z * .6, -3.4, 3.4); return [X + BU.x + x, 14 * k, Z + BU.z + z + 15 * k, X + BU.x + x, .4, Z + BU.z + z + .6] },
    start() { BU.sent = 0; BU.p = null; PK.crew.slice(0, 6).forEach((f, i) => { const q = BU.l[i + 1]; q.a.g.visible = false; sitIn(f.k.g, q.g, 0, .3, -.3); f.k.pose = 'sit' }); for (const f of PK.crew.slice(6)) f.k.g.visible = false; stop = tune('joy'); BU.bump = b => this.hit(b) },
    go() { info(); talk('화면을 밀어서 친구 차에 콩! 부딪혀 봐!') },
    hit(b) { if (!this.on || now - last < .45 || end) return; last = now; idle = 0; n++; if (n <= GOAL) info(); else $('mini-info').textContent = `콩콩 ${n}`; tone(180, 70, 0, .16, 'sine', .3); tone(620, 300, 0, .1, 'square', .05); noise(0, .07, 900, .16); const q = BU.me; burst(V.sc, X + BU.x + (q.x + b.x) / 2, 1.8, Z + BU.z + (q.z + b.z) / 2, ['#ffd93b', '#fff3b8'], 12, 4); jelly(b.g, 1.4); jelly(q.g, 1.2); kid.feel('joy', 1); if (b.a) b.a.joy = .9; if (n !== GOAL) return n < GOAL ? say(NUMK[n] + '!') : undefined; snd.yay(); const first = !S.park.day.includes('bump'); if (first) { S.park.day.push('bump'); pkSave(); stars(1) } talk(first ? '열 번 콩콩! 별 한 개!' : '열 번 콩콩! 잘했다!'); if (!this.pals()) { bye(); setTimeout(() => this.fin(), 3200) } },
    pals() { return this.mates && Object.values(N.R).some(r => r.d.r === 22) }, // 같이 떠난 친구가 아직 달리는 동안에는 열 번을 채워도 더 놀고, 1분이 되면 함께 내린다
    step(dt) { P.h = BU.me.h; if (!this.on || end) return; if (this.mates && (this.t > this.long || (n >= GOAL && !this.pals()))) { bye(); snd.yay(); return this.fin() } if ((idle += dt) > 9) { idle = 0; talk('화면을 밀어서 친구 차에 콩! 부딪혀 봐!') } }, stop() { stop?.(); BU.bump = null; for (const q of BU.l) if (q.a) q.a.g.visible = true }
  });
}

/* ================= 회전목마: 본 마을에서 이사 왔다 ================= */
const ME = { c: null };
function merryBuild() { const c = ME.c = makeCarousel(), g = c.g; g.scale.setScalar(1.25); g.position.set(X, 0, Z + 13); V.sc.add(g); pkObs(0, 13, { r: 5.6 }); V.act(g, '회전목마', X, Z + 20.6, 1.5, openMerry, 10).v = '타기'; V.steps.push(() => { const t = ps(); c.rot.rotation.y = -(t * .5 % 6.2832); /* 말 코가 앞으로 가는 쪽 */ c.horses.forEach((h, i) => h.position.y = 1.8 + Math.sin(t * 2.4 % 6.2832 + i * 1.7) * .4) }) }
RIDE.merry = { n: 6, line: [0, 20.2], ready: () => !!ME.c, open: openMerry, first: at => (Math.round((Math.PI / 2 - at / 10 * .5 % 6.2832) / 1.0472) % 6 + 6) % 6, spot: p => [ME.c.horses[p], 0, -.1, -.05, 0, .8], tap: t => jelly(ME.c.horses[t.p], 1.6) };
function openMerry() {
  let stop = null, nei = 0; const horse = () => ME.c.horses[TM.place()];
  pkGo('merry', {
    end: '빙글빙글! 말아, 고마워!', cam(a) { const w = this.on ? 0 : 5; return [X, 6.6, Z + 13 + w + (a > 1 ? 15.5 : 25), X, 3, Z + 13 + w / 2] },
    start() { stop = tune('star') }, go: () => talk('빙글빙글! 회전목마다!'),
    step() { if (!this.on) return; horse().getWorldDirection(qb); P.h = Math.atan2(qb.x, qb.z); if (this.t > 21) this.fin() }, down() { if (now - nei < .7) return; nei = now; for (let i = 0; i < 5; i++) tone(900 - i * 70, 700 - i * 60, i * .07, .08, 'sawtooth', .05); jelly(horse(), 1.6); burst(V.sc, P.x, P.y + 2.6, P.z, ['#ff9cc6', '#ff5a80'], 8, 3); kid.feel('joy', 1.4); }, stop: () => stop?.()
  });
}

/* ================= 퍼레이드: 4분마다 저절로, 종을 쳐도 시작 ================= */
const PA = { l: [], left: 0, s: 0, GAP: 5.6, v: 0 };
function floatM(i) {
  const g = grp(), c = ['#ff86b5', '#58a6ff', '#ffb01f'][i]; add(g, rbox(2.7, .9, 4.4, .3), c, 0, .75, 0); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) add(g, ball(.3, 12), W, s * 1.3, .45, -1.9 + k * .63, { s: [.5, 1, 1] }); add(g, rbox(2.5, .12, 4.2, .05), W, 0, 1.24, 0);
  if (i === 0) { add(g, cyl(1.05, 1.1, .85, 30), '#fff3d6', 0, 1.7, -.7); add(g, torus(1.05, .14), '#ff5a80', 0, 2.1, -.7, { r: [1.57, 0, 0] }); add(g, cyl(.68, .72, .7, 26), '#ffb3cf', 0, 2.5, -.7); for (const k of [0, 1, 2, 3]) { const a = k * 1.57; add(g, cyl(.06, .06, .5, 8), CY[k], Math.cos(a) * .38, 3.05, -.7 + Math.sin(a) * .38); add(g, ball(.09, 8), '#ffb01f', Math.cos(a) * .38, 3.38, -.7 + Math.sin(a) * .38) } }
  if (i === 1) { ['#ff5a48', '#ffb01f', '#5ccf76', '#b98af0'].forEach((q, k) => add(g, torus(1.25 - k * .2, .11, Math.PI), q, 0, 1.3, -1.2)); for (const s of [-1, 1]) for (const [x, y, r] of [[0, 0, .42], [.3, -.1, .3], [-.3, -.1, .3]]) add(g, ball(r, 12), W, s * 1.05 + x * .8, 1.6 + y, -1.1) }
  if (i === 2) { for (const s of [-1, 1]) { add(g, cyl(.4, .44, 1.9, 18), '#fff3d6', s * .8, 2.1, -1); add(g, cyl(.02, .56, .9, 18), '#8a6bf0', s * .8, 3.5, -1) } add(g, rbox(1.4, 1.2, .8, .1), '#fff3d6', 0, 1.8, -1); add(g, starGeo(.55, .2), '#ffd93b', 0, 3.1, -1, { r: [0, 1.57, 0] }) } bake([g]); return g;
}
function paradeBuild() {
  const pts = [], x = 11.2, z0 = 3, z1 = 24, r = 4; for (const [cx, cz, a0] of [[-x + r, z0 + r, Math.PI], [x - r, z0 + r, 1.5 * Math.PI], [x - r, z1 - r, 0], [-x + r, z1 - r, .5 * Math.PI]]) for (let k = 0; k < 5; k++) { const a = a0 + k / 4 * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]) }
  const all = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = d > 4 ? Math.round(d / 3) : 1; for (let j = 0; j < n; j++) all.push(new T.Vector3(lerp(p[0], q[0], j / n), 0, lerp(p[1], q[1], j / n))) }); PA.c = new T.CatmullRomCurve3(all, true); PA.L = PA.c.getLength(); PA.s = PA.L - 2;
  ['gil', 'dubu', 'chum'].forEach((k, i) => { const g = floatM(i), a = makeAnim(k); a.g.position.set(.1, 1.3, .9); g.add(a.g); g.scale.setScalar(.86); V.sc.add(g); const ob = { x: 0, z: 0, r: 1.5 }; V.obs.push(ob); PA.l.push({ g, a, ob }) }); PA.act = V.act(PA.l[0].g, '퍼레이드 차', 0, 0, 1.6, openFloat, 4.6); PA.act.v = '타기';
  const b = grp(V.sc, X - 5.6, 0, Z + 27.4); for (const s of [-1, 1]) add(b, cyl(.12, .14, 2.9, 10), '#a06a43', s * .8, 1.45); add(b, rbox(2.1, .2, .3, .08), '#a06a43', 0, 2.9); const k = grp(b, 0, 2.75, 0); add(k, cyl(.16, .52, .75, 20), '#ffc52e', 0, -.5); add(k, ball(.15, 10), '#e0a020', 0, -.95); bake([b, k]); PA.k = k; V.act(b, '퍼레이드 종', X - 5.6, Z + 28.9, 1.2, () => { k.sw = 1; [0, .3, .6].forEach(t => { tone(1180, 1160, t, .5, 'triangle', .14); tone(1770, 1750, t, .3, 'sine', .05) }); parade() }, 4).v = '종 치기'; V.steps.push(paradeStep); PA.slot = Math.floor(nowS() / 240000); PA.T = rideTable((d, v, dt) => PA.L - d <= .05 ? null : lerp(v, Math.min(3.3, .8 + PA.L - d), dt * 3)); paradeAt(0);
}
function parade() { if (PA.left > 0) return talk('퍼레이드다! 손을 흔들어 보자!'); PA.left = PA.L; PA.stop = tune('joy'); snd.yay(); if (mode === 'town') { kid.pose = 'wave'; setTimeout(() => kid.pose === 'wave' && (kid.pose = 'stand'), 3000) } talk('퍼레이드다! 손을 흔들어 보자!') }
function paradeAt(dt) { PA.l.forEach((f, i) => { const u = ((PA.s - i * PA.GAP) / PA.L % 1 + 1) % 1, p = PA.c.getPointAt(u, qa), d = PA.c.getTangentAt(u, qb); f.g.position.set(X + p.x, PA.v > .3 ? Math.abs(Math.sin(now * 5 + i)) * .07 : 0, Z + p.z); f.g.rotation.y = Math.atan2(d.x, d.z); f.ob.x = f.g.position.x; f.ob.z = f.g.position.z; if (PA.left > 0) { f.a.wave = .3; if (Math.random() < dt * .7) burst(V.sc, f.g.position.x, 4, f.g.position.z, undefined, 9, 4, 4) } f.a.step(dt, 0) }); const q = PA.l[0].g, a = q.rotation.y, s = (P.x - q.position.x) * Math.cos(a) - (P.z - q.position.z) * Math.sin(a) > 0 ? 1 : -1; PA.act.x = q.position.x + Math.cos(a) * 2.7 * s; PA.act.z = q.position.z - Math.sin(a) * 2.7 * s }
function paradeStep(dt) {
  const n = Math.floor(nowS() / 240000); if (n !== PA.slot) { PA.slot = n; if (pkIn() && mode === 'town' && !busy && PA.left <= 0) parade() } const k = PA.k; if (k.sw > 0) { k.sw = Math.max(0, k.sw - dt * .7); k.rotation.z = Math.sin(k.sw * 26) * k.sw * .6 }
  const near = mode === 'town' && PA.l.some(f => { const a = f.g.rotation.y, dx = P.x - f.g.position.x, dz = P.z - f.g.position.z, z = dx * Math.sin(a) + dz * Math.cos(a), x = dx * Math.cos(a) - dz * Math.sin(a); return z > 0 && z < 4.4 && Math.abs(x) < 1.9 }); // 앞에 아이가 있으면 멈춰서 기다린다
  // 누가 차에 타면 그 사람이 떠난 시각대로 달린다. 그래서 친구와 같은 차에 있다
  const at = rideAt('float'), e = at == null ? null : since(at), on = at == null ? null : seatsOn('float', at), a0 = PA.l[0].a.g.position; a0.z = on?.has(0) || on?.has(1) ? -.05 : .9;
  if (e != null && e < PA.T.end) { const d = PA.T.at(e); PA.s = PA.L - 2 + d; PA.v = e > 0 ? 3.3 : 0; PA.left = e > 0 ? PA.L - d : 0; if (e > 0 && !PA.ride) { PA.ride = 1; PA.stop?.(); if (pkIn()) { PA.stop = tune('joy'); snd.yay() } } } else if (PA.ride) { PA.ride = 0; PA.left = PA.v = 0; PA.stop?.(); PA.stop = null }
  else if (PA.left > 0) { PA.v = lerp(PA.v, near ? 0 : Math.min(3.3, .8 + PA.left), Math.min(1, dt * 3)); const d = Math.min(PA.left, PA.v * dt); PA.left -= d; PA.s += d; if (PA.left <= 0) { PA.v = 0; PA.stop?.() } } paradeAt(dt);
}
RIDE.float = { n: 6, pair: 1, pose: 'wave', ready: () => PA.l.length > 0, open: openFloat, spot: (p, alone) => { const f = p >> 1; return [PA.l[f].g, alone && !f ? 0 : p % 2 ? .8 : -.75, 1.3, f ? .2 : 1.1, 0, 1 / .86] } };
function openFloat() {
  const q = PA.l[0].g; let wav = 0;
  pkGo('float', {
    end: '퍼레이드 최고! 또 타자!', hi: '퍼레이드 차에 탔다! 손을 흔들자!', cam: a => { const x = P.x - X, z = P.z - Z - 13, d = Math.hypot(x, z) || 1, k = a > 1 ? 13 : 21; return [P.x + x / d * k, 7.6, P.z + z / d * k, P.x, 2.2, P.z] }, // 회전목마에 가리지 않게 바깥쪽에서 본다
    go() { talk('퍼레이드다! 손을 흔들어 보자!') },
    step(dt) { P.h = q.rotation.y; if (kid.pose === 'stand') kid.pose = 'wave'; if (!this.on) return; if ((wav += dt) > 4) { wav = 0; burst(V.sc, P.x, 5, P.z, undefined, 16, 5, 4) } if (this.t >= PA.T.end) this.fin() }, down() { snd.star(); burst(V.sc, P.x, P.y + 3, P.z, undefined, 20, 6); kid.feel('joy', 1) }
  });
}

/* ================= 마을 짓기 ================= */
function parkInit() {
  const sc = V.sc, r = PKC.r, g = grp(sc, X, 0, Z); add(g, cyl(r, r + 3, 1.6, 70), '#ffe2a3', 0, -.95); add(g, cyl(r - 4, r - 3, .5, 70), V.ground[0].material, 0, -.25); for (const q of [r + 2.6, r + 5]) add(g, new T.RingGeometry(q, q + .7, 70), mat('#ffffff', { transparent: true, opacity: .6 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 });
  { const m = new T.Mesh(new T.CircleGeometry(r - 4, 60), V.white.material); m.position.set(X, -Z, .01); m.receiveShadow = true; V.white.add(m) } SEA.isles.push({ i: SEA.isles.length, name: '놀이공원', x: X, z: Z, r, calm: 1, col: '#ffe1ef', marks: [], chest: { visible: false }, g, mk: () => grp() });
  const tr = (l) => () => makeTrees(l.map(([x, z, s, k]) => [X + x, Z + z, s, k]));
  townLazy('park', [() => { // 길, 문, 표 사는 곳
    const q = grp(sc, X, 0, Z), PV = pave(TONE.path), p = (x, z, w, d, y = .05) => add(q, new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), PV, x, y, z, { flat: 1 }); p(0, 32, 5, 14); p(0, 37.5, 15, 7); add(q, new T.CircleGeometry(9.8, 50).rotateX(-Math.PI / 2), PV, 0, .042, 13, { flat: 1 }); p(0, 13.5, 24.6, 23.2, .035); p(0, -8, 4, 24); p(0, -20.6, 12, 4); p(-12, -3.4, 24, 3.2); p(-20, 20.4, 16, 3); p(-29, 17.5, 3, 7); p(18, 19, 16, 3); for (let i = 0; i < 9; i++) add(q, cyl(.5, .5, .03, 20), CY[i % 5], 0, .08, 36 - i * 1.3, { flat: 1 });
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.2832; add(q, cyl(.28, .28, .03, 14), CY[i % 5], Math.cos(a) * 7.4, .07, 13 + Math.sin(a) * 7.4, { flat: 1 }) } // 가운데 길의 알록달록 점
    const fe = (x0, x1) => { const n = Math.round(Math.abs(x1 - x0) / 1.3); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); add(q, rbox(.34, 1.5, .2, .1, 2), i % 2 ? W : '#ff86b5', x, .75, 30); add(q, ball(.2, 8), i % 2 ? '#ffd93b' : W, x, 1.55, 30) } add(q, rbox(Math.abs(x1 - x0), .16, .12, .05, 2), '#ffd93b', (x0 + x1) / 2, 1, 30); pkObs((x0 + x1) / 2, 30, { w: Math.abs(x1 - x0) / 2, d: .3 }) }; fe(-34, -4.6); fe(4.6, 34);
    const gt = grp(sc, X, 0, Z + 30);
    for (const s of [-1, 1]) { add(gt, cyl(.95, 1.1, 5.6, 24), '#fff3d6', s * 3.9, 2.8, 0); for (const y of [1.4, 3.2]) add(gt, cyl(1.04, 1.08, .35, 24), s > 0 ? '#58a6ff' : '#ff5a80', s * 3.9, y, 0); add(gt, cyl(.04, 1.4, 2.1, 24), s > 0 ? '#ff5a80' : '#58a6ff', s * 3.9, 6.6, 0); add(gt, ball(.24, 12), '#ffd93b', s * 3.9, 7.8, 0); pkObs(s * 3.9, 30, { r: 1.1 }) } for (let i = 0; i < 4; i++) add(gt, torus(3.6 - i * .32, .17, Math.PI), ['#ff5a48', '#ffd93b', '#5ccf76', '#58a6ff'][i], 0, 5, 0); add(gt, starGeo(.9, .25), '#ffd93b', 0, 9.3, 0, { r: [0, 1.57, 0] }); bake([gt]); sign(gt, '놀이공원', '#ff5a80', 5, 0, 6.2, .5); V.tall.push({ g: gt, w: 5.4, d: .6 });
    const b = grp(q, 7.4, 0, 32.4); add(b, rbox(3, 1.5, 2, .16), '#ff86b5', 0, .75, 0); add(b, rbox(3.3, .18, 2.3, .07), W, 0, 1.55, 0); for (const s of [-1, 1]) add(b, cyl(.1, .1, 3.6, 10), W, s * 1.4, 1.8, .9); for (let i = 0; i < 6; i++) add(b, rbox(.58, .18, 2.9, .08, 2), i % 2 ? W : '#ff5a80', -1.45 + i * .58, 3.7, .2, { r: [.14, 0, 0] }); pkObs(7.4, 32.4, { w: 1.6, d: 1.1 }); bake([q]);
    const k = grp(sc, X + 7.4, 0, Z + 32.4); sign(k, '표 사는 곳', '#3f9df5', 3.2, 0, 4.5, 1.1); const ro = makeRobot('#ff86b5'); ro.g.scale.setScalar(.7); ro.g.position.set(X + 7.4, .5, Z + 31.6); sc.add(ro.g); V.steps.push(dt => ro.step(dt)); V.act(k, '표 사는 곳', X + 7.4, Z + 35, 1.5, askTicket, 5.6).v = '표 사기';
    // 막대 두 개가 길을 막고 있다가 표를 사면 올라간다
    const bars = [-1, 1].map(s => { const a = grp(sc, X + s * 2.9, 1.15, Z + 30); add(a, cyl(.13, .13, 2.7, 12), '#ff5a48', -s * 1.35, 0, 0, { r: [0, 0, 1.57] }); for (const i of [.5, 1.3, 2.1]) add(a, cyl(.14, .14, .36, 12), W, -s * i, 0, 0, { r: [0, 0, 1.57] }); bake([a]); a.s = s; return a }); PK.bar = { x: X, z: Z + 30, w: 3, d: .3 }; V.obs.push(PK.bar); PK.open = false; gateShow(); V.steps.push(dt => { for (const a of bars) a.rotation.z = lerp(a.rotation.z, PK.open ? -a.s * 1.35 : 0, Math.min(1, dt * 4)) });
  }, coasterBuild, ferrisBuild, cupsBuild, bumpBuild, merryBuild, paradeBuild, () => hopTown(X, Z, pkObs), () => { // 도장판, 솜사탕, 꽃, 전구
    noticeBoard(X - 9, Z + 36); const b = grp(sc, X + 5.8, 0, Z + 27.4), q = grp(b); for (const s of [-1, 1]) add(q, cyl(.12, .14, 2.9, 10), '#a06a43', s * 1.45, 1.45); add(q, rbox(3.3, 1.9, .22, .1), '#fff3d6', 0, 2, 0); for (let i = 0; i < 7; i++) add(q, cyl(.3, .3, .06, 18), CY[i % 5], -1.05 + (i % 4) * .7 + (i > 3 ? .35 : 0), i > 3 ? 1.55 : 2.35, .13, { r: [1.57, 0, 0], flat: 1 }); bake([q]); V.act(b, '도장판', X + 5.8, Z + 29, 1.2, openStamps, 4).v = '보기';
    const c = grp(sc, X + 14.6, 0, Z + 25.4), k = grp(c); add(k, rbox(2.6, 1.4, 1.6, .2), '#8fd6f5', 0, .9); for (const s of [-1, 1]) { add(k, cyl(.4, .4, .2, 20), '#ffd93b', s * .9, .4, .85, { r: [1.57, 0, 0] }); add(k, cyl(.06, .06, 2.4, 8), W, s * 1.1, 2.4, 0) } add(k, cyl(.1, 1.8, .9, 20), '#ff86b5', 0, 3.9); CY.slice(0, 3).forEach((q, i) => { add(k, cyl(.04, .04, .8, 6), W, -.8 + i * .8, 1.9, .2); for (const [x, y, r] of [[0, 0, .34], [.2, -.1, .24], [-.2, -.1, .24], [0, .22, .24]]) add(k, ball(r, 12), ['#ffb3cf', '#bfe3ff', '#fff0b3'][i], -.8 + i * .8 + x, 2.4 + y, .2) }); bake([k]); pkObs(14.6, 25.4, { r: 1.5 }); V.act(c, '솜사탕 가게', X + 14.6, Z + 28, 1.3, candyEat, 5).v = '먹기';
    const n = 150, m = new T.InstancedMesh(ball(.2, 8), new T.MeshStandardMaterial({ roughness: .8 }), n), o = new T.Object3D(), w = new T.Color(); let i = 0, z9 = 0; while (i < n && z9++ < 4000) { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * (r - 6), x = Math.cos(a) * d, z = Math.sin(a) * d; if ((Math.abs(x) < 13.5 && z > -24) || (z < -1 && z > -10 && x < 0) || z > 30 || Math.abs(z - 20) < 2.5 || !openAt(X + x, Z + z)) continue; o.position.set(X + x, .16, Z + z); o.scale.setScalar(rnd(.7, 1.2)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, w.set(pick(['#ff9cc6', '#ffffff', '#ffd93b', '#b98af0']))); i++ } m.count = i; sc.add(m);
    const l = grp(sc, X, 0, Z); for (const [x0, z0, x1, z1] of [[-12.8, 25, -12.8, 2], [12.8, 25, 12.8, 2], [-2.8, 0, -2.8, -18], [2.8, 0, 2.8, -18]]) { for (const [x, z] of [[x0, z0], [x1, z1]]) { add(l, cyl(.1, .13, 4.4, 8), W, x, 2.2, z); add(l, ball(.3, 12), '#fff3b8', x, 4.5, z) } for (let i = 1; i < 15; i++) { const t = i / 15; add(l, ball(.17, 7), CY[i % 5], lerp(x0, x1, t), 4.3 - Math.sin(t * Math.PI) * 1, lerp(z0, z1, t), { flat: 1 }) } } bake([l]);
  }, tr([[-38, 24, 1.2], [33, 25.5, 1.1, 1], [40.3, 9, 1.1], [39.6, -4.6, 1.2, 1], [19, -18, 1.1], [26, -16, 1.2, 1], [12, -25, 1]]), tr([[-20, -19, 1.2], [-26, -17, 1, 1], [-12, -22, 1.1], [-39, 2, 1.1, 1], [-36, -4, 1], [9, -4, 1], [13.6, -6.2, 1], [-30, 27.5, 1], [30, 31.8, 1.1, 1], [-24, 34, 1, 1], [25, 34, 1]])]);
}
function candyEat() { if (!pkTicket()) return talk('먼저 입구에서 표를 사자!'); const c = grp(kid.arms[1], 0, -.5, .1), k = pick(['#ffb3cf', '#bfe3ff', '#fff0b3']); add(c, cyl(.03, .03, .7, 6), W, 0, 0, .2, { r: [1.57, 0, 0] }); const q = grp(c, 0, 0, .7); for (const [x, y, r] of [[0, 0, .34], [.2, -.1, .25], [-.2, -.1, .25], [0, .22, .25]]) add(q, ball(r, 14), k, x, y, 0); kid.pose = 'work'; P.h = kid.g.rotation.y = 0; talk('폭신폭신 솜사탕! 냠냠!'); kid.feel('yum', 3.4); snd.bite(); setTimeout(snd.bite, 1400); chain([3.2, t => q.scale.setScalar(Math.max(.05, 1 - t * .95))], [.01, () => { kid.arms[1].remove(c); kid.pose = 'stand'; cheer(); snd.star() }]) }

/* ---------- 매 순간: 내린 뒤 가족을 곁에 모으고, 문을 살피고, 본 마을 회전목마 값을 한 번 돌려준다 ---------- */
let refT = 0;
function parkStep(dt) {
  TM.call(); if (mode !== 'town' || !started) return; if (PK.re && !$('wipe').classList.contains('on')) { PK.re = 0; gather() } if (PK.bar) gateShow();
  if (has('t-car') && !S.park.ref && !busy && !M.cur && $('panel').hidden && (refT += dt) > 9) { S.park.ref = 1; pkSave(); S.stars += 40; stars(0); starFly(40); snd.star(); talk('회전목마가 놀이공원으로 이사 갔어! 별 마흔 개를 돌려받았어!') }
}
share({ pkIn, pkCode, pkTicket, giveTicket, PK, RIDE, STAMP, pkOff });
})();
