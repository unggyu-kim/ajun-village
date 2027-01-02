// 버스 타기: 정류장에서 갈 곳을 고르고, 버스 안에 앉아서 간다
let BUS = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ rideAway, busStops, openBus, busTap, busStep, busPal });
const STOPS = {
  haechan: ['파란 지붕 집', '#cfe6ff', 134, 13.6, () => housePic('haechan')], juwoo: ['초록 지붕 집', '#d6f3cf', 174, 13.6, () => housePic('juwoo')], home: ['우리 집', '#ffd9d2', -14, -17.4, () => thumb('bh', () => makeHouse({ wall: '#fff0c9', roof: '#ff6b57', name: '우리 집', w: 9 }))],
  school: ['학교', '#d3e8ff', 7, -131.4, () => thumb('bsc', () => makeSchool())], kinder: ['유치원', '#ffe1ef', 33, 40.4, () => thumb('bkg', () => makeHouse({ wall: '#fff0f5', roof: '#ff9a3d', name: '유치원', door: '#5ccf76', w: 8.6 }))],
  dino: ['공룡 마을', '#dff5d8', -37, 9, () => faceOf('dino')], air: ['공항', '#e3e7f6', 37, 7, () => thumb('bp', () => makePlane().g)], mart: ['마트', '#ffe2bd', 9, -17.4, () => thumb('bm', () => makeHouse({ wall: '#d9f7d0', roof: '#ff8a3d', name: '마트', w: 8.4 }))],
  office: ['사무실', '#d3e8ff', 23, -86.2, () => wkPic('office')], post: ['우체국', '#ffd9d2', 124, 52.8, () => wkPic('post')]
};
let trip = null;
function busStops(V, sc, l = [[-3.4, -19.2], [6.5, 23.6], [-33.2, 9], [31.6, 26]]) {
  for (const [x, z] of l) { const g = grp(sc, x, 0, z); add(g, cyl(.09, .09, 3.4), TONE.iron, -1.6, 1.7); add(g, cyl(.75, .75, .14, 30), '#3f7df0', -1.6, 3.5, 0, { r: [1.57, 0, 0] }); add(g, rbox(.75, .42, .18, .1), '#ffd93b', -1.6, 3.55, .05); for (const q of [-.2, .2]) add(g, cyl(.09, .09, .2), K, -1.6 + q, 3.33, .06, { r: [1.57, 0, 0] }); for (const q of [-.7, 1.7]) add(g, cyl(.07, .07, 2.7), '#8b93b8', q, 1.35, -.6); add(g, rbox(3, .16, 1.7, .07), '#ff5a48', .5, 2.75, -.1); add(g, rbox(2.5, 1.7, .08, .04), glass(), .5, 1.5, -.62, { flat: 1 }); add(g, rbox(2.2, .16, .6, .06), '#d99a5b', .5, .7, -.25); for (const q of [-.3, 1.3]) add(g, rbox(.12, .65, .5, .04), TONE.iron, q, .34, -.25); V.obs.push({ x: x + .4, z: z - .3, r: 1.2 }); (V.stops ??= []).push({ x: x - .15, z: z - .1, w: 2.85, d: 1.6 }); bake([g], stillMat); V.act(g, '버스 정류장', x, z + 1.7, 1.3, () => openBus(), 4.6) }
}
// 탈것은 팻말까지 통째로 피해 간다(V.stops, main.js의 collide와 map.js의 길찾기). 걸을 때는 전처럼 의자 둘레만 막는다
// 내릴 때 정류장이나 기다리는 자리에 걸쳐 있으면 가장 가까운 빈자리로 비켜 세운다
function rideAway(o) {
  if (o.kind === 'plane' || o.kind === 'boat' || o.kind === 'guest') return;
  const L = ['truck', 'amb', 'dino', 'rex'].includes(o.kind) ? 3.3 : 2.5, s = Math.abs(Math.sin(P.h)), c = Math.abs(Math.cos(P.h)), ex = s * L + c * 1.6, ez = c * L + s * 1.6;
  const q = (V.stops || []).find(q => Math.abs(P.x - q.x) < 2.2 + ex && P.z > q.z - 1 - ez && P.z < q.z + 3.2 + ez); if (!q) return;
  const free = ([x, z]) => V.obs.every(b => b.r && b.r <= .5 || Math.abs(x - b.x) > (b.r || b.w) + ex || Math.abs(z - b.z) > (b.r || b.d) + ez), far = ([x, z]) => Math.hypot(x - P.x, z - P.z);
  const l = [[q.x - 2.3 - ex, P.z], [q.x + 2.3 + ex, P.z], [P.x, q.z - 1.1 - ez], [P.x, q.z + 3.3 + ez]].sort((a, b) => far(a) - far(b)), [x, z] = l.find(free) || l[0], x0 = P.x, z0 = P.z; P.x = x; P.z = z;
  let t = 0; const f = dt => { t = Math.min(1, t + dt * 2.2); if (P.ride === o) t = 1; else { const k = t * t * (3 - 2 * t); o.g.position.x = lerp(x0, x, k); o.g.position.z = lerp(z0, z, k) } if (t === 1) setTimeout(() => V.steps.splice(V.steps.indexOf(f), 1)) }; V.steps.push(f);
}
function openBus() { if (P.ride?.kind === 'guest' || RC) return; if (M.cur) return talk('지금은 할 일을 하는 중이야!'); if (P.ride) { if (P.y > .3) return; dismount() } snd.horn(); panel('버스 타고 어디 갈까?', `<div class="cards stops">${Object.entries(STOPS).map(([k, s]) => `<button data-stop="${k}" style="background:${s[1]}"><img alt="" src="${s[4]()}"><b>${s[0]}</b><span class="far1">${starTag(BUSFARE)}</span></button>`).join('')}</div>`, 'bus', true); say('버스를 타고 어디로 갈까?') }
$('pbody').addEventListener('click', e => { const k = e.target.closest('[data-stop]')?.dataset.stop; if (!k) return; snd.tap(); closePanel(true); if (S.stars >= BUSFARE) return rideBus(k); askPay({ name: '버스', at: '버스 정류장', pic: STOPS[k][4](), n: BUSFARE, q: '탈까?', then: () => rideBus(k) }) });

function makeBusIn() {
  const sc = new T.Scene(), B = { sc, far: [], seats: [], handles: [], who: [] }; sc.background = V.sky.sun; const b = B.b = grp(sc);
  // 창밖
  add(sc, new T.PlaneGeometry(160, 60), '#86d66a', 0, -1.4, -26, { r: [-1.57, 0, 0], flat: 1 }); add(sc, new T.PlaneGeometry(160, 5), TONE.road, 0, -1.36, -6, { r: [-1.57, 0, 0], flat: 1 }); B.dash = Array.from({ length: 14 }, (_, i) => { const m = add(sc, new T.PlaneGeometry(2.4, .25), W, i * 5 - 35, -1.33, -6, { r: [-1.57, 0, 0], flat: 1 }); return m });
  for (let i = 0; i < 16; i++) { const g = grp(sc, i * 6 - 48 + rnd(-1, 1), -1.4, i % 3 ? rnd(-15, -11) : -17); i % 3 ? (i % 2 ? tree : pine)(g, 0, 0, rnd(.9, 1.3)) : g.add(makeHouse({ wall: pick(['#fff0c9', '#ffd1e3', '#d3f1ff', '#d9f7d0']), roof: pick(['#ff6b57', '#3f7df0', '#ffb01f', '#5ccf76']), name: pick(['빵집', '꽃집', '책방', '학교']), door: '#3f7df0' })); B.far.push([g, 1]) }
  for (let i = 0; i < 6; i++) { const g = grp(sc, i * 18 - 50, rnd(8, 12), -34); for (const [x, y, r] of [[0, 0, 2.2], [2.2, -.3, 1.6], [-2.2, -.4, 1.7]]) add(g, ball(r, 14), W, x, y, 0, { s: [1, .8, .6], flat: 1 }); B.far.push([g, .25]) }
  // 버스 안
  const Y = '#ffc52e'; add(b, rbox(17, .3, 5.4, .1), '#8f97b5', 0, -.15, 0); add(b, rbox(17, .04, 1.5, .02), '#ffd93b', 0, .02, 1.5, { flat: 1 }); add(b, rbox(17, 1.5, .3, .1), Y, 0, .75, -2.6); add(b, rbox(17, 1.1, .3, .1), Y, 0, 4.85, -2.6); add(b, rbox(17, .3, .36, .1), W, 0, 1.55, -2.55); add(b, rbox(17.2, .3, 5.6, .14), '#fff3d6', 0, 5.4, 0);
  for (let i = 0; i < 6; i++) add(b, rbox(.34, 2.8, .32, .08), Y, -8.2 + i * 3.05, 3, -2.6); add(b, rbox(3.05, 2.7, .06, .02), mat('#bfe9ff', { transparent: true, opacity: .16 }), 0, 3, -2.62, { flat: 1 }); add(b, rbox(.3, 5.4, 5.4, .1), Y, -8.5, 2.6, 0);
  // 앞쪽: 운전석, 앞유리, 문
  add(b, rbox(.3, 1.6, 5.4, .1), Y, 8.5, .8, 0); add(b, rbox(.3, .6, 5.4, .1), Y, 8.5, 5.1, 0); add(b, rbox(.7, .9, 3, .2), '#5b6180', 8, 1.6, -.9); B.wheel = add(b, torus(.55, .08), K, 7.35, 2.05, -1, { r: [0, 1.57, 0] }); B.wheel.rotation.order = 'YXZ'; add(b, rbox(1.2, .7, 1.4, .18), '#5b6180', 5.9, .45, -1.2); add(b, rbox(.3, 1.7, 1.4, .14), '#5b6180', 5.3, 1.4, -1.2);
  const dr = B.driver = makeRobot('#5ccf76'); dr.g.scale.setScalar(.72); dr.g.position.set(5.95, .55, -1.2); dr.g.rotation.y = 1.57; b.add(dr.g); add(dr.head, cyl(.75, .62, .28, 30), '#26407f', 0, .66); add(dr.head, cyl(.4, .4, .05), '#15203f', 0, .54, .55);
  const cr = B.card = grp(b, 6.6, 0, .9); add(cr, cyl(.07, .07, 1.6), '#8b93b8', 0, .8); add(cr, rbox(.7, .85, .3, .1), '#3f7df0', 0, 1.9); add(cr, rbox(.5, .4, .06, .02), glow('#8ff5a8', .7), 0, 2.02, .16); cr.userData.bus = 'card';
  // 좌석과 손잡이
  for (let i = 0; i < 4; i++) { const g = grp(b, -6.6 + i * 2.85, 0, -1.35), c = ['#58a6ff', '#ff7a59'][i % 2]; add(g, rbox(1.25, .32, 1.8, .14), c, 0, .85); add(g, rbox(.32, 1.6, 1.8, .15), c, -.6, 1.55); add(g, rbox(.9, .7, 1.4, .1), '#5b6180', 0, .38); add(g, torus(.5, .05, Math.PI), W, -.62, 2.35, 0, { r: [0, 1.57, 0] }); B.seats.push(g) }
  add(b, cyl(.05, .05, 13, 10), '#dfe4f5', -1.6, 4.75, .5, { r: [0, 0, 1.57] }); for (let i = 0; i < 6; i++) { const h = grp(b, -6.6 + i * 2.1, 4.75, .5); add(h, rbox(.09, .6, .05, .02), '#5b6180', 0, -.3); add(h, torus(.2, .045), ['#ff5a48', '#fff', '#58a6ff'][i % 3], 0, -.78); B.handles.push(h) } for (const x of [-5.2, .5, 4.2]) add(b, cyl(.06, .06, 5.3), '#ffd93b', x, 2.6, .9);
  B.bells = [-5.15, .95, 3.98].map(x => { const g = grp(b, x, 2.75, -2.36); add(g, rbox(.62, .72, .16, .08), W); g.lamp = add(g, cyl(.2, .2, .14), mat('#e8392c', { emissive: '#ff2a1a', emissiveIntensity: .15 }), 0, -.04, .1, { r: [1.57, 0, 0] }); g.userData.bus = 'bell'; return g });
  const sg = canvasTex(1024, 128, () => { }); B.sign = sg; add(b, rbox(5.6, .8, .16, .08), '#2f3550', 0, 4.75, -2.38); const pl = new T.Mesh(new T.PlaneGeometry(5.3, .66), new T.MeshBasicMaterial({ map: sg })); pl.position.set(0, 4.75, -2.28); b.add(pl); return B;
}
function busSign(t) { const c = BUS.sign.image, x = c.getContext('2d'); x.fillStyle = '#1d2136'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#ffd93b'; x.font = '76px Jua,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 512, 68); BUS.sign.needsUpdate = true }
/* 친구와 같이 타기: 버스를 타면 정류장 가까이 있는 친구에게 초대장이 뜨고, 길어야 12초 기다린다. 모두 타거나 안 탄다고 하면 3초 뒤에 출발.
   trip.at은 출발하는 서버 시각(0.1초). 모두 가장 이른 시각에 맞추므로 같이 출발하고, 벨을 누르면 그 시각을 당겨서 같이 빨리 내린다 */
const M7 = 1e7, KS = Object.keys(STOPS), t10 = () => Math.round(nowS() / 100), stB = r => { const [k, card, bell, v] = DUO.read(r, 'bus'), n = t10(), b = Math.floor(n / M7) * M7 + v, at = [b, b - M7, b + M7].reduce((a, q) => Math.abs(q - n) < Math.abs(a - n) ? q : a); return { k: KS[k], card, bell, at } };
const busWait = r => stB(r).at > t10() + 15, mates = () => trip ? DUO.pals('bus').filter(r => { const q = stB(r); return q.k === trip.k && Math.abs(q.at - trip.at) < 350 }) : [];
const busNet = () => ({ x: P.x, y: 0, z: P.z, h: P.h, s: trip ? DUO.code('bus', [KS.indexOf(trip.k), trip.card, trip.bell, (trip.at ?? t10()) % M7]) : 0 }), busJoin = r => { const q = stB(r); STOPS[q.k] ? rideBus(q.k, q.at) : 0 };
const BSEAT = [2, 3, 1, 0]; // 앞뒤로 한 명씩 앉는다. 나란히 앉으면 창가 쪽 친구가 가려서 안 보인다
function busPal(r, dt) { const i = mates().indexOf(r); if (i < 0 || trip.out) { r.g.visible = false; return true } const o = [N.uid, ...mates().map(q => q.id)].sort().indexOf(r.id), n = BSEAT[o], g = r.g; if (g.parent !== BUS.seats[n]) { BUS.seats[n].add(g); r.att = null; snd.pop() } g.visible = true; g.position.set(.05, .36, .15); g.rotation.set(0, 1.57, 0); g.scale.setScalar(1); if (!r.pt) r.k.pose = 'sit'; r.k.step(dt, 0); return true }
function busSeats() { // 사람이 늘거나 줄면 차례대로 다시 앉는다. 같이 다니는 가족은 남은 자리에 앉거나 통로에 서고, 공룡들은 자리를 비켜 준다
  const l = [N.uid, ...mates().map(r => r.id)].sort(), used = l.map((_, i) => BSEAT[i]), left = [3, 1].filter(n => !used.includes(n)); BUS.seats[l.length > 1 ? BSEAT[l.indexOf(N.uid)] : 2].add(kid.g); kid.g.position.set(.05, .36, .15);
  Object.values(FR).filter(f => f.join).forEach((f, n) => { const g = f.k.g, b = left.shift(); if (b != null) { BUS.seats[b].add(g); g.position.set(.05, .36, .1); g.rotation.set(0, 1.57, 0); f.k.pose = 'sit' } else { BUS.b.add(g); g.position.set([-2.4, .6, -5.2, 3.3][n % 4], .04, 1.5); g.rotation.set(0, .5, 0); f.k.pose = 'stand' } }); BUS.who.forEach((w, i) => w.g.visible = !used.includes(i) && !(i === 1 && BUS.seats[1].children.includes(Object.values(FR).find(f => f.join && f.k.g.parent === BUS.seats[1])?.k.g)));
}
function rideBus(k, at) {
  const s = STOPS[k]; snd.door(); const kids = DUO.near('bus').map(r => r.id); for (const id of kids) TM.ask(id); wipe(() => {
    if (!BUS) { BUS = makeBusIn(); lightUp(BUS.sc, 'bus', 2.4, 1.5, [5, 12, 14], 13) } BUS.sc.background = V.sky[weather]; closePal(5); closePet(); setMode('bus'); trip = { k, t: 0, v: 0, bell: 0, card: 0, n: 0, kids, inv: !!at, at: at || (kids.length ? t10() + 120 : null), c: 9 };
    for (const w of BUS.who) w.g.parent?.remove(w.g); BUS.who = []; const seat = (o, i, y, z, sc = 1) => { BUS.seats[i].add(o.g); o.g.position.set(.05, y, z); o.g.rotation.set(0, 1.57, 0); o.g.scale.setScalar(sc) };
    seat({ g: kid.g }, 2, .36, .15); kid.pose = 'sit'; const pals = Object.values(FR).filter(f => f.join); pals.forEach((f, n) => { // 앞뒤 자리에 한 명씩 앉고, 더 많으면 통로에 선다
      const g = f.k.g; f.bub.visible = f.tag.visible = false; g.visible = n < 6; if (n < 2) { seat({ g }, n ? 1 : 3, .36, .1); f.k.pose = 'sit' } else { BUS.b.add(g); g.position.set([-2.4, .6, -5.2, 3.3][(n - 2) % 4], .04, 1.5); g.rotation.set(0, .5, 0); g.scale.setScalar(1); f.k.pose = 'stand' } }); const r = makeRex('#ff9a5c', '#e0702e'); seat(r, 0, .95, 0, .42); r.g.userData.bus = 'rex'; BUS.who.push(r); if (pals.length < 2) { const d = makeBrachio('#8fd6f5', '#4f9fd0', '#ffd93b'); d.head.scale.setScalar(1.3); seat(d, 1, .95, 0, .34); d.g.userData.bus = 'baby'; BUS.who.push(d) }
    for (const b of BUS.bells) b.lamp.material.emissiveIntensity = .15; busSign('다음 정류장  ' + s[0]); BUS.card.userData.hint = 1; talk('카드를 찍어 볼까? 삑!'); snd.engine();
  })
}
function busTap() { if (!trip || trip.out) return; const k = find([BUS.card, ...BUS.bells, ...BUS.who.map(w => w.g), BUS.driver.g], 'bus') || (find([BUS.driver.g], 'x'), null); const hit = k || (() => { ray.setFromCamera(v2, cam); return ray.intersectObject(BUS.driver.g, true)[0] ? 'driver' : ray.intersectObject(kid.g, true)[0] ? 'kid' : null })();
  if (hit === 'card') payCard();
  if (hit === 'bell') { [880, 698].forEach((f, i) => tone(f, f, i * .22, .4, 'triangle', .2)); for (const b of BUS.bells) b.lamp.material.emissiveIntensity = 1.3; if (!trip.bell) { trip.bell = 1; if (trip.at && trip.t > 1.5 && trip.t < 13) trip.at -= Math.round((13 - trip.t) * 10); trip.t = Math.max(trip.t, 13); talk('딩동! 다음에 내려요!') } }
  if (hit === 'rex') { BUS.who[0].roar = 1; snd.roar(); chat(byKey('rexkid'), pick(['크앙! 나도 버스 탔어!', '안녕! 어디 가니?'])) } if (hit === 'baby') { snd.star(); chat(byKey('dinokid'), pick(['버스가 부릉부릉! 재밌다!', '창밖에 나무가 지나가!'])) } if (hit === 'driver') { snd.horn(); BUS.driver.dance = 1.4; chat(byKey('driver'), '안녕하세요! 안전하게 모시겠습니다!') } if (hit === 'kid') { kid.pose = 'wave'; setTimeout(() => mode === 'bus' && (kid.pose = 'sit'), 1500); snd.star() }
}
// 카드를 찍으면 처음 한 번만 버스값을 낸다
function payCard() { if (!trip.card && !trip.inv /* 친구가 불러서 탄 버스는 공짜 */) { pay(BUSFARE, [6.6, 2.1, 1]) } tone(1320, 1320, 0, .13, 'square', .08); trip.card = 1; burst(BUS.b, 6.6, 2.6, 1.2, ['#8ff5a8', '#fff'], 12, 3); talk('삑! 어린이입니다!', true); say('어린이입니다!') }
function busStep(dt) {
  if (mode !== 'bus' || !trip) return; const B = BUS, t = trip, fr = mates(); if (fr.length !== t.n) { if (fr.length > t.n) { snd.yay(); talk('친구가 탔다! 같이 가자!') } t.n = fr.length; busSeats() }
  if (t.at) { // 친구를 기다리거나 친구와 같이 가는 중
    for (const r of fr) { const q = stB(r); if (q.at < t.at) t.at = q.at; if (q.bell && !t.bell && t.t > 1.5) { t.bell = 1; for (const b of B.bells) b.lamp.material.emissiveIntensity = 1.3; [880, 698].forEach((f, i) => tone(f, f, i * .22, .4, 'triangle', .2)); talk('딩동! 다음에 내려요!') } }
    const left = (t.at - nowS() / 100) / 10; if (left > 3.3 && t.card && fr.every(r => stB(r).card) && !t.kids.some(id => { const r = N.R[id]; return r && !TM.said(id) && !fr.includes(r) && (r.d.m === 0 || r.d.m === 78) })) t.at = t10() + 32;
    if (left > 0) { t.t = Math.min(t.t + dt, 1.4); const s = Math.ceil(left); if (fr.length && s <= 3 && s < t.c) { t.c = s; $('count').hidden = false; $('count').textContent = s; tone(440, 440, 0, .2, 'square', .06); say(['', '하나', '둘', '셋'][s]) } if (!t.card && left < 4) payCard() }
    else { if (t.c < 9) { t.c = 9; $('count').hidden = true; snd.horn() } if (!t.card) payCard(); t.t = 1.5 - left }
  } else t.t += dt; if (!t.at && !t.card && t.t > 1.4) { t.t = 1.4; if ((t.w = (t.w || 0) + dt) > 5 && !t.say) { t.say = 1; talk('카드를 찍어야 버스가 출발해! 삑!') } if (t.w > 10) payCard() } /* 카드를 찍어 별을 내야 출발한다. 오래 가만히 있으면 저절로 찍힌다 */ const go = t.t > 1.5 && t.t < 18; t.v = lerp(t.v, go ? 9 : 0, dt * 1.6);
  for (const [g, k] of B.far) { g.position.x -= t.v * dt * k; if (g.position.x < -50) g.position.x += k < 1 ? 108 : 96 } for (const d of B.dash) { d.position.x -= t.v * dt; if (d.position.x < -35) d.position.x += 70 }
  B.b.position.y = Math.sin(now * 13) * .018 * t.v / 9 + Math.sin(now * 2.3) * .03; B.b.rotation.z = Math.sin(now * 1.4) * .006; B.handles.forEach((h, i) => { h.rotation.z = Math.sin(now * 3 + i * .4) * .1 * (t.v / 9) + (go && t.v < 7 ? -.2 : 0) }); B.wheel.rotation.z = Math.sin(now * .9) * .5; B.driver.step(dt); for (const w of B.who) w.step(dt, 0); for (const f in FR) if (FR[f].join) FR[f].k.step(dt, 0); B.card.scale.setScalar(t.card ? 1 : 1 + Math.sin(now * 6) * .07); for (const b of B.bells) b.scale.setScalar(t.t > 7 && !t.bell ? 1 + Math.sin(now * 7) * .09 : 1);
  if (t.t > 7 && !t.a) { t.a = 1; if (!t.bell) talk('이번 정류장은 ' + STOPS[t.k][0] + '입니다. 빨간 벨을 눌러 봐!') } if ((t.eng = (t.eng || 0) - dt) < 0 && go) { t.eng = .55; tone(62, 74, 0, .55, 'sawtooth', .025) } if (t.t > 18 && !t.b) { t.b = 1; noise(0, .7, 2400, .08, 600) } if (t.t > 19.6 && !t.out) { t.out = 1; getOff() }
}
const peekBus = () => trip && { k: trip.k, t: trip.t, n: trip.n, card: trip.card, bell: trip.bell, at: trip.at };
function getOff() { const o = [N.uid, ...mates().map(r => r.id)].sort().indexOf(N.uid); $('count').hidden = true; const k = trip.k, s = STOPS[k]; snd.door(); wipe(() => { setMode('town'); V.sc.add(kid.g); kid.g.scale.setScalar(1); kid.pose = 'stand'; place(s[2] + (o + 1 >> 1) * (o % 2 ? 1.6 : -1.6), s[3], Math.PI); for (const q in FR) if (FR[q].join) { FR[q].k.pose = 'stand'; V.sc.add(FR[q].k.g) } gather(); trip = null; petHome(); const f = FR[k]; if (f && !f.join) { f.px = s[2] + 2.6; f.pz = s[3] - 1; f.met = 0; f.quiet = 0; f.k.pose = 'wave'; f.pt = 2.5; f.stay = 14 } talk(s[0] + '에 도착했다!' + (f ? ' 문을 누르면 들어갈 수 있어!' : '')) }) }
share({ STOPS, busNet, busJoin, busWait, peekBus });
})();
