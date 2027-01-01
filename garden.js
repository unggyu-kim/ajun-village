// 푸의 꽃동산: 아준이네 집의 액자를 누르고 부모님 확인을 지나야 가는 조용한 섬. 긴 의자에 앉으면 강아지들이 곁으로 오고 잔잔한 음악이 흐른다. 말소리와 폭죽은 일부러 넣지 않았다
(() => {
share({ puAsk, leavePu, gardenInit, frameHome });
const GD = { x: -116, z: 60, r: 12, sit: 0, tune: 0, i: 0, ph: {}, o: null, on: 0, err: 0, big: null }, GMAX = 40, GPIC = 7; // 사진 0번은 한가운데 큰 액자, 1~6번은 옆 사진 걸이
S.garden = load('garden', 0); // 심은 꽃의 수. 캐릭터마다 따로 쌓인다
const GPOS = (() => { const l = []; for (let y = 1.5; y > -1.6; y -= .3) for (let x = -1.8; x <= 1.8; x += .36) { const q = x / 1.35, w = -y / 1.2 + .22, k = q * q + w * w - 1; if (k * k * k - q * q * w * w * w < -.03 && !(Math.hypot(x, y - .05) < .72)) l.push([x + Math.sin(y * 9 + x * 5) * .06, y + Math.sin(x * 7) * .05]) } return l.sort((a, b) => Math.sin(a[0] * 91 + a[1] * 37) - Math.sin(b[0] * 91 + b[1] * 37)) })();
const GCOL = ['#7db4ff', '#ffffff', '#a9cbff', '#fff0b3', '#ffc4dc', '#5f98f0', '#d9c8ff'];
function flowerM(p, x, z, c, s = 1) { const g = grp(p, x, 0, z); g.scale.setScalar(s); add(g, cyl(.025, .03, .42, 6), '#4fae5c', 0, .21); for (let i = 0; i < 5; i++) { const a = i * 1.2566; add(g, ball(.085, 10), c, Math.sin(a) * .1, .45, Math.cos(a) * .1, { s: [1, .6, 1] }) } add(g, ball(.06, 10), c === '#fff0b3' ? '#ff9a3d' : '#ffd24a', 0, .49, 0); return g }
const pawAt = (c, x, y, r) => { for (const [a, b, q, h] of [[0, .32, .5, .42], [-.62, -.22, .2, .27], [-.23, -.58, .21, .29], [.23, -.58, .21, .29], [.62, -.22, .2, .27]]) { c.beginPath(); c.ellipse(x + a * r, y + b * r, q * r, h * r, 0, 0, 7); c.fill() } };
// 사진 한 장: 흰 테두리 카드. 사진이 없는 자리에는 작은 그림을 둔다
function gCard(img, i) {
  return canvasTex(256, 296, (c, w) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, 296); c.fillStyle = ['#dcebff', '#fff1cf', '#ffe3ec', '#e2f4dc', '#ebe3ff', '#d9f1f4'][i]; c.fillRect(16, 16, 224, 224);
    if (img) { const s = Math.min(img.width, img.height); c.drawImage(img, (img.width - s) / 2, (img.height - s) * .4, s, s, 16, 16, 224, 224) }
    else { c.fillStyle = ['#8bb8f5', '#f0c263', '#f5a3bf', '#93cf86', '#b7a0ec', '#7fc6cf'][i]; if (i % 2 === 0) pawAt(c, 128, 134, 74); else { for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(128 + Math.sin(k * 1.047) * 44, 128 + Math.cos(k * 1.047) * 44, 30, 0, 7); c.fill() } c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(128, 128, 24, 0, 7); c.fill() } }
  });
}
// 큰 액자는 사진 모양(가로, 세로)에 맞춰 크기가 바뀌어서 사진이 잘리지 않는다
function gMain(img) {
  const f = GD.main, k = img ? Math.min(3.3 / img.width, 2.75 / img.height) : 0, w = img ? img.width * k : 2.6, h = img ? img.height * k : 2.6, m = f.m.material; m.map?.dispose();
  m.map = m.emissiveMap = canvasTex(img ? img.width : 256, img ? img.height : 256, (c, W0, H0) => { if (img) return c.drawImage(img, 0, 0, W0, H0); c.fillStyle = '#dcebff'; c.fillRect(0, 0, W0, H0); c.fillStyle = '#8bb8f5'; pawAt(c, 128, 134, 84) }); m.needsUpdate = true; GD.fw = w; GD.fh = h; for (const o of mine0?.all || []) o.m.userData.fit?.();
  f.m.scale.set(w, h, 1); f.fr.scale.set(w + .36, h + .36, 1); f.m.position.y = f.fr.position.y = h / 2; f.top.position.y = h + .2;
}
// 섬 바탕. 보물도 안개도 없고, 배로는 내릴 수 없다
function gIsleM() { const g = grp(), r = GD.r; add(g, cyl(r, r + 3.2, 1.7, 48), '#ffecc9', 0, -1); add(g, cyl(r * .76, r * .8, .3, 44), '#93d97a', 0, -.14); return g }
function gIsleCard() { const g = gIsleM(); add(g, cyl(.6, .8, 5, 12), '#8f6248', 0, 2.5, -3); for (const [x, y, z, r] of [[0, 7.4, -3, 3], [2.7, 6.2, -2.8, 2.2], [-2.7, 6.2, -2.8, 2.2]]) add(g, ball(r, 16), '#ffc3d8', x, y, z); for (let i = 0; i < 9; i++) flowerM(g, (i % 5 - 2) * 2.6, 2 + (i > 4 ? 3 : 0), GCOL[i % 7], 3.4); return g }
function gIsle() {
  const m = gIsleM(), is = GD.is = { i: SEA.isles.length, name: '푸의 꽃동산', x: GD.x, z: GD.z, r: GD.r, calm: 1, col: '#dcebff', marks: [], chest: { visible: false }, g: m, mk: gIsleCard }; m.position.set(GD.x, 0, GD.z); m.userData.isle = is; V.sc.add(m); SEA.isles.push(is);
  const foam = [2.6, 4.4].map((q, k) => add(m, new T.RingGeometry(GD.r + q, GD.r + q + .6, 56), mat('#ffffff', { transparent: true, opacity: .75 - k * .3 }), 0, -1.02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 })); V.steps.push(() => { if (m.visible) for (const f of foam) f.scale.setScalar(1 + Math.sin(now + f.id) * .012) });
  for (const [x, z, s] of [[-7.4, -5.2, .8], [6.9, -5.8, .9], [-8.6, .4, .6]]) { bush(m, x, z, '#79cc85', s); V.obs.push({ x: GD.x + x, z: GD.z + z, r: s }) }
  for (let i = 0; i < 20; i++) { const a = .5 + i * .27, q = 8.1 + Math.sin(i * 3.1) * .7; flowerM(m, Math.sin(a) * q, Math.cos(a) * q, GCOL[i % 7], 1.15) }
}
const onPu = (x = P.x, z = P.z) => Math.hypot(x - GD.x, z - GD.z) < GD.r + 1;
const puDogs = () => DOGS.forEach((f, i) => { const a = Math.atan2(GD.x - P.x, GD.z - P.z) + (i - 1) * .7; f.x = P.x + Math.sin(a) * 2.6; f.z = P.z + Math.cos(a) * 2.6; f.h = a + Math.PI; f.fan = 9 }); // 강아지들도 같이 온다
/* ---------- 집에 걸린 액자: 꽃동산으로 가는 하나뿐인 길 ----------
   아준이네 집(mine0)에만 있고, 처음부터 걸려 있다. 옮기고 크기를 바꿀 수는 있어도 치우거나 하나 더 만들 수는 없다(deco.js의 STAY).
   집 기록에 없으면(예전에 저장한 집이나 예전 버전이 저장한 집) 펼칠 때마다 빈 벽에 다시 건다. 그렇게 건 것은 auto라서, 누가 집을 꾸밀 때까지는 기록에 적지 않는다.
   FURN에 보이지 않게 넣어서 가구 목록과 가구의 처음 색(차례로 정한다)은 그대로다 */
const GFRAME = 'gframe';
Object.defineProperty(FURN, GFRAME, { value: ['액자', 1.25, g => {
  const fr = add(g, rbox(1, 1, .16, .05), '#fffdf6', 0, 0, .04), m = add(g, new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ roughness: .8 }), 0, 0, .13, { flat: 1 }), top = grp(g);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .17; add(top, ball(i % 2 ? .08 : .11, 10), GCOL[(i * 2) % 7], Math.sin(a) * 1.1, Math.cos(a) * .4 - .4, .12, { flat: 1 }) }
  (g.userData.fit = () => { const k = Math.min(2 / (GD.fw || 2.6), 1.75 / (GD.fh || 2.6)), w = (GD.fw || 2.6) * k, h = (GD.fh || 2.6) * k; m.material.map = GD.main?.m.material.map || null; m.material.needsUpdate = true; m.scale.set(w, h, 1); fr.scale.set(w + .26, h + .26, 1); top.position.y = h / 2 + .13 })();
}, 1] }); HANG.add(GFRAME);
// 걸 자리: 다른 벽걸이와 겹치지 않고, 앞에 선 키 큰 가구에 가리지 않는 벽
function frameSpot(h) {
  const q = new T.Box3(), L = h.all.filter(o => !o.fl).map(o => { if (o.hang) return [o.x, o.y, o.rad]; q.setFromObject(o.g); return o.z < -1 && q.max.y > 1.9 ? [(q.min.x + q.max.x) / 2, 0, (q.max.x - q.min.x) / 2, q.max.y] : null }).filter(Boolean); let b = [0, 3.4], bd = 1e9;
  for (const r of h.L.p[0].map((d, c) => d ? colX(c) : null).filter(x => x !== null)) for (let x = r - 3.2; x <= r + 3.21; x += .4) for (const y of [3.3, 3.8, 4.3]) {
    let c = Math.abs(x - 2.5) * .25 + Math.abs(y - 3.3); for (const [X, Y, R, top] of L) c += 20 * (top ? Math.max(0, Math.min(1, R + 1.2 - Math.abs(X - x))) * Math.max(0, top - y + 1.1) : Math.max(0, R + 1.35 - Math.hypot(X - x, Y - y))); if (c < bd - 1e-6) { bd = c; b = [x, y] }
  } return b;
}
function frameHome(h) { // 집을 펼칠 때마다 부른다(house.js의 H.open). 가구보다 앞에 두어 집이 꽉 차도 빠지지 않는다
  const l = h.all.filter(o => o.t === GFRAME); l.slice(h.own ? 1 : 0).forEach(h.del); if (!h.own || l.length) return; h.add([GFRAME, ...frameSpot(h), 0, 0, 1, 0]).auto = 1; h.all.unshift(h.all.pop());
}
HOMEACT[GFRAME] = () => puAsk(); HVERB[GFRAME] = ['액자', '꽃동산 가기'];
/* ---------- 가고 오기 ---------- */
const PUAT = [GD.x + .3, GD.z + 8.6], puNew = () => [rnd(6, 10) | 0, rnd(6, 10) | 0];
function puAsk(msg = '') { GB.q ??= puNew(); panel('부모님 확인', `<div class="gp"><p class="note big">${GB.q[0]} × ${GB.q[1]} = ?</p><input id="gbq" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="답"><p class="note" role="status">${msg || '부모님이 답을 넣어 주세요.'}</p><div class="netrow"><button data-pu="back">뒤로</button><button data-pu="go" class="ok">가기</button></div></div>`, 'gpics') }
$('pbody').addEventListener('click', e => {
  const k = e.target.closest('[data-pu]')?.dataset.pu; if (!k) return; snd.tap(); if (k === 'back') return closePanel(); const ok = +$('gbq').value === GB.q[0] * GB.q[1]; GB.q = null; if (!ok) return puAsk('답이 달라요. 다시 넣어 주세요.'); GB.ok = 1; closePanel(true); goPu();
});
function goPu() {
  if (mode === 'town' && onPu()) return; if (RC) endRace(); endMission(); const land = () => { puDogs(); for (const c of ['b-off', 'b-miss']) $(c).classList.remove('hint'); hud(); talk('푸의 꽃동산이에요', true) };
  if (mode === 'home') { lastTown = [...PUAT]; exitHouse(); return void setTimeout(() => { P.h = Math.PI; land() }, 620) }
  wipe(() => { if (P.ride) dismount(); place(...PUAT, Math.PI); land() });
}
function leavePu() { gStand(); GB.ok = 0; wipe(() => { place(-14, -16, 0); hud(); talk('마을로 돌아왔어요', true) }) }
function gardenInit() {
  gIsle(); const sc = V.sc, g = GD.g = grp(sc, GD.x, 0, GD.z), O = (x, z, r) => V.obs.push({ x: GD.x + x, z: GD.z + z, r });
  GD.lawn = add(g, cyl(6.7, 6.7, .04, 60), '#a5e08a', 0, .02, 0, { flat: 1 });
  // 디딤돌 길: 남쪽 물가에서 꽃밭까지
  for (const [x, z, r] of [[.3, 10.3, .8], [-.25, 8.8, .74], [.2, 7.3, .82], [-.15, 5.8, .74], [.2, 4.4, .8], [0, 3, .72]]) add(g, cyl(r, r + .05, .09, 20), '#efe6d2', x, z > 9 ? -.1 : .045, z, { s: [1, 1, .8], r: [0, z, 0], flat: 1 });
  // 벚나무
  { const t = grp(g, -.4, 0, -5.4); t.scale.setScalar(1.14); add(t, G('gtrunk', () => tube([[0, 0, 0], [.12, 1.2, 0], [-.1, 2.4, .1], [.1, 3.6, 0]], [.52, .36, .32, .2], 24, 14)), '#8f6248'); add(t, G('gbr1', () => tube([[0, 0, 0], [.8, .8, .1], [1.6, 1.3, .1]], [.2, .15, .08], 14, 10)), '#8f6248', 0, 2.2); add(t, G('gbr2', () => tube([[0, 0, 0], [-.8, .7, .1], [-1.5, 1.1, .1]], [.2, .15, .08], 14, 10)), '#8f6248', 0, 2.3);
    for (const [x, y, z, r, c] of [[0, 4.9, 0, 1.6, 0], [1.6, 4.2, .1, 1.2, 1], [-1.6, 4.1, .1, 1.25, 1], [.8, 5.6, -.2, 1.1, 2], [-.9, 5.5, -.1, 1.15, 1], [2.4, 3.7, .2, .8, 2], [-2.4, 3.5, .2, .85, 0], [.2, 4.2, .95, 1.05, 2], [-.9, 4.6, .8, .8, 0], [1.1, 4.9, .8, .8, 0]]) add(t, ball(r, 18), ['#ffd3e2', '#ffc3d8', '#ffe3ec'][c], x, y, z); O(-.4, -5.4, 1) }
  // 낮은 꽃 울타리: 뒤쪽 반만 둘러서 앞은 열려 있다
  for (let i = 0; i < 19; i++) { const a = -2.02 + i * .2244, x = Math.sin(a) * 6.3, z = -Math.cos(a) * 6.3; add(g, ball(.62, 14), i % 2 ? '#6fc47a' : '#62b96f', x, .36, z, { s: [1.05, .85, .95] }); for (let k = 0; k < 4; k++) { const b = k * 1.7 + i; add(g, ball(.11, 8), GCOL[(i + k * 2) % 7], x + Math.sin(b) * .42, .72 + Math.sin(b * 3) * .12, z + Math.cos(b) * .34 + .1, { flat: 1 }) } if (i % 2 === 0) O(x, z, .75) }
  // 하트 꽃밭과 발자국 돌
  { const b = grp(g, 0, 0, -.5), sh = new T.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, x = Math.sin(a) ** 3 * 2.05, y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * 1.95; i ? sh.lineTo(x, y) : sh.moveTo(x, y) }
    add(b, new T.ExtrudeGeometry(sh, { depth: .12, bevelSize: .06, bevelThickness: .05, bevelSegments: 2 }), '#9a6b4c', 0, .02, 0, { r: [-Math.PI / 2, 0, 0], flat: 1 }); sh.getSpacedPoints(34).forEach((p, i) => add(b, ball(.17, 10), i % 2 ? '#f7f3ea' : '#e6ecf7', p.x * 1.07, .13, -p.y * 1.07, { s: [1, .8, 1] }));
    const st = grp(b, 0, .2, .1); st.rotation.x = .3; add(st, ball(.72, 28), '#f4f1ea', 0, .1, 0, { s: [1, .42, .86] }); const face = canvasTex(256, 256, c => { c.clearRect(0, 0, 256, 256); c.fillStyle = '#7f9fd6'; pawAt(c, 128, 92, 62); c.font = '84px Jua,sans-serif'; c.textAlign = 'center'; c.fillText('푸', 128, 226) }); const m = add(st, new T.PlaneGeometry(1.02, 1.02), new T.MeshStandardMaterial({ map: face, transparent: true, roughness: .8 }), 0, .425, .06, { r: [-Math.PI / 2 + .1, 0, 0], flat: 1 }); m.castShadow = false;
    GD.bed = grp(b, 0, .14, 0); for (let i = 0; i < 12; i++) flowerM(GD.bed, GPOS[i][0], -GPOS[i][1], GCOL[i % 7], 1); gPlanted(); O(0, -.5, 1.9) }
  // 사진 걸이
  { const p = grp(g, -4.1, 0, -1.5); p.rotation.y = .42; for (const s of [-1, 1]) { add(p, cyl(.1, .12, 3.7, 12), '#c69467', s * 2.05, 1.85); add(p, ball(.16, 12), '#fffdf6', s * 2.05, 3.75) } for (const y of [3.45, 1.95]) add(p, cyl(.05, .05, 4.1, 8), '#c69467', 0, y, 0, { r: [0, 0, Math.PI / 2] }); for (let i = 0; i < 9; i++) add(p, ball(.13, 10), GCOL[i % 7], -2 + i * .5, 3.55 + Math.sin(i * 2) * .06, .04, { flat: 1 });
    GD.cards = Array.from({ length: GPIC - 1 }, (_, i) => { const q = grp(p, (i % 3 - 1) * 1.28, i < 3 ? 3.4 : 1.9, .07); add(q, rbox(.1, .2, .1, .03), '#7db4ff', 0, -.05, .03); const m = add(q, new T.PlaneGeometry(1.12, 1.295), new T.MeshStandardMaterial({ map: gCard(null, i), roughness: .85, side: 2 }), 0, -.75, 0); q.rotation.z = Math.sin(i * 2.3) * .05; q.m = m; return q }); O(-4.9, -1.1, .7); O(-4.1, -1.5, .7); O(-3.2, -1.9, .7); GD.board = p }
  // 한가운데 큰 액자
  { const p = grp(g, 0, 0, -2.75); for (const s of [-1, 1]) add(p, cyl(.09, .12, 1.4, 12), '#fffdf6', s * .8, .65, -.08); const f = GD.main = grp(p, 0, .95, 0); f.rotation.x = -.06; f.fr = add(f, rbox(1, 1, .16, .05), '#fffdf6'); f.m = add(f, new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ roughness: .8, emissive: '#ffffff', emissiveIntensity: 0 }), 0, 0, .09, { flat: 1 }); f.top = grp(f); for (let i = 0; i < 11; i++) { const a = (i - 5) * .16; add(f.top, ball(i % 2 ? .13 : .17, 10), GCOL[(i * 2) % 7], Math.sin(a) * 1.5, Math.cos(a) * .5 - .5, .1, { flat: 1 }) } gMain(null); O(0, -2.9, .8); O(-.9, -2.9, .5); O(.9, -2.9, .5) }
  // 긴 의자
  { const b = GD.bench = grp(g, 4, 0, -.9); b.rotation.y = -.45; add(b, rbox(2.9, .16, .95, .07), '#e9c79b', 0, .72); for (const y of [1.12, 1.45]) add(b, rbox(2.9, .24, .12, .05), '#e9c79b', 0, y, -.45, { r: [-.1, 0, 0] }); for (const s of [-1, 1]) { add(b, rbox(.16, .7, .8, .05), '#fffdf6', s * 1.2, .36); add(b, rbox(.14, .9, .14, .05), '#fffdf6', s * 1.36, 1.1, -.42) } add(b, rbox(.62, .56, .2, .1), '#7db4ff', .95, 1.08, -.26, { r: [-.25, 0, .1] }); O(4, -.9, 1.15) }
  // 한마디 책
  { const p = GD.book = grp(g, -4.2, 0, 3.4); p.rotation.y = .35; add(p, cyl(.1, .14, 1, 12), '#fffdf6', 0, .5); add(p, cyl(.4, .45, .1, 20), '#fffdf6', 0, .05); const q = grp(p, 0, 1.08, 0); q.rotation.x = .5; add(q, rbox(1.5, .1, 1.05, .04), '#6f9fe8'); for (const s of [-1, 1]) { const m = add(q, rbox(.68, .1, .92, .04), '#fffdf6', s * .35, .08, 0, { r: [0, 0, s * .08] }); for (let i = 0; i < 4; i++) add(q, rbox(.46, .01, .035, .004), '#b9c8e6', s * .35, .14 + .003 * i, -.27 + i * .17, { r: [0, 0, s * .08], flat: 1 }) } add(q, rbox(.07, .015, 1.15, .005), '#ff9cbf', 0, .13, .08, { flat: 1 }); O(-4.2, 3.4, .75) }
  // 이름표와 등불
  { const s = grp(g, 7, 0, 3.6); add(s, cyl(.09, .11, 1.7, 10), '#c69467', 0, .8); sign(s, '푸의 꽃동산', '#6f9fe8', 2.7, 0, 1.75, .12); O(7, 3.6, .4) }
  for (const [x, z] of [[-5.4, 1.9], [2.1, -4.4], [-2.9, -4], [5.6, -3]]) { const l = grp(g, x, 0, z); add(l, cyl(.05, .07, 1.1, 8), '#fffdf6', 0, .55); add(l, ball(.2, 14), mat('#fff3c4', { emissive: '#ffe28a', emissiveIntensity: .5 }), 0, 1.25, 0, { flat: 1 }); add(l, cyl(.02, .24, .16, 12), '#fffdf6', 0, 1.48); const m = V.pools.children[0].clone(); m.scale.setScalar(.75); m.position.set(GD.x + x, .16, GD.z + z); V.pools.add(m) }
  // 천천히 떨어지는 꽃잎, 나비, 밤의 반딧불
  GD.pet = Array.from({ length: 16 }, (_, i) => { const m = add(g, G('gpet', () => new T.CircleGeometry(.11, 8).scale(1, .65, 1)), mat('#ffd3e2', { side: 2 }), 0, 0, 0, { flat: 1 }); m.p = i / 16; m.a = i * 2.4; return m });
  GD.fly = ['#8fbaff', '#fff0b3', '#ffc4dc'].map((c, i) => { const b = grp(g); b.w = [-1, 1].map(s => { const w = grp(b); add(w, ball(.13, 10), c, s * .12, 0, 0, { s: [1, .12, 1.3], flat: 1 }); return w }); b.i = i; return b });
  GD.bug = Array.from({ length: 12 }, (_, i) => { const m = add(g, ball(.06, 8), glow('#fff2a0', 1.3), 0, 0, 0, { flat: 1 }); m.i = i; return m });
  const act = (o, n, v, x, z, r, run) => { const a = V.act(o, n, GD.x + x, GD.z + z, r, run, 4); a.v = v; a.calm = 1; return a }; act(GD.bench, '긴 의자', '앉아 쉬기', 3.3, .9, .5, gSit); act(GD.bed.parent, '꽃밭', '꽃 심기', 0, 2.2, .6, gPlant); act(GD.board, '푸의 사진', '사진 보기', -3.3, 1, .6, () => openGPics()); GD.main.userData.act = GD.board.userData.act; V.picks.push(GD.main); act(GD.book, '푸에게 한마디', '책 펼치기', -3.5, 4.7, .5, () => openGBook()); V.steps.push(gardenStep);
}
/* ---------- 꽃 심기 ---------- */
function gPlanted() { for (let i = GD.n ?? 0; i < Math.min(GMAX, S.garden, GPOS.length - 12); i++) { flowerM(GD.bed, GPOS[i + 12][0], -GPOS[i + 12][1], GCOL[(i * 3 + 1) % 7]); GD.n = i + 1 } }
function gPlant() {
  kid.pose = 'work'; [659, 784, 988].forEach((f, i) => tone(f, f, .5 + i * .22, .9, 'sine', .07)); let f = null;
  if (S.garden < GMAX) { S.garden++; save('garden', S.garden); gPlanted(); f = GD.bed.children.at(-1) } const l = f ? [f] : GD.bed.children;
  chain([1.5, k => { for (const q of l) q.scale.setScalar(f ? Math.max(.01, k * k * (3 - 2 * k)) : 1 + Math.sin(k * 3.14) * .15) }], [.01, () => { kid.pose = 'stand'; talk(f ? '꽃을 한 송이 심었어요' : '꽃밭에 꽃이 가득해요', true) }]);
}
/* ---------- 앉아서 쉬기: 조이스틱을 밀 때까지 앉아 있는다 ---------- */
function gSit() { GD.sit = 1; GD.tune = 1.2; GD.i = 0; for (const f of DOGS) f.fan = 9 }
function gStand() { if (!GD.sit) return; GD.sit = 0; if (kid.pose === 'sit') kid.pose = 'stand' }
const GTUNE = [[659, 0], [784, 1], [988, 2], [880, 3.5], [784, 4], [659, 5], [587, 6], [659, 8], [784, 9], [880, 10], [784, 11.5], [659, 12], [587, 13], [523, 14], [587, 16], [659, 17], [784, 18], [659, 19.5], [587, 20], [494, 21], [523, 22]], GBASS = [262, 220, 175, 196, 262, 220, 175, 196, 220, 196, 175, 262];
function gardenStep(dt, t) {
  const near = Math.hypot(P.x - GD.x, P.z - GD.z) < 48; GD.g.visible = near || Math.hypot(P.x - GD.x, P.z - GD.z) < 115; if (!near) return gStand(); GD.lawn.visible = weather !== 'snow'; GD.main.m.material.emissiveIntensity = weather === 'night' ? .55 : .12; if (started) gWatch();
  for (const m of GD.pet) { m.p = (m.p + dt * .07) % 1; const a = m.a + m.p * 2.5; m.position.set(-.4 + Math.sin(a) * (1.6 + m.p * 1.6), 4.6 - m.p * 4.5, -4 + Math.cos(a) * 1.3 + m.p * 1.8); m.rotation.set(t * .9 + m.a, m.a, t * .7) }
  const dark = weather === 'night', dry = weather === 'sun'; for (const b of GD.fly) { b.visible = dry; const a = t * .35 + b.i * 2.1; b.position.set(Math.sin(a) * (2.2 + b.i * .5), 1.3 + Math.sin(t * 1.3 + b.i) * .35, -.4 + Math.cos(a * 1.3) * 1.8); b.rotation.y = a + 1.57; b.w.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.2 + Math.abs(Math.sin(t * 7 + b.i)) * .9)) }
  for (const m of GD.bug) { m.visible = dark; m.position.set(Math.sin(t * .23 + m.i * 1.9) * 5, 1 + Math.sin(t * .6 + m.i * 2.3) * .7, Math.cos(t * .19 + m.i * 2.7) * 4 - .5); m.scale.setScalar(.6 + Math.sin(t * 2 + m.i * 1.7) * .4) }
  if (!GD.sit) return; if (JOY.on || P.tx !== null || P.ride || busy || selfie || P.act) return gStand();
  const b = GD.bench, r = b.rotation.y; P.h = r; kid.pose = 'sit'; kid.umb.visible = false; for (const f of DOGS) f.fan = Math.max(f.fan, 2); kid.g.position.set(GD.x + b.position.x + Math.sin(r) * .12 - Math.cos(r) * .45, .3, GD.z + b.position.z + Math.cos(r) * .12 + Math.sin(r) * .45);
  if ((GD.tune -= dt) <= 0) { const k = .62; if (!inCall() && !document.hidden) { for (const [f, s] of GTUNE) { tone(f, f, s * k, 1.7, 'sine', .055); tone(f * 2, f * 2, s * k, .7, 'sine', .014) } GBASS.forEach((f, i) => tone(f, f, i * 2 * k, 2.1, 'sine', .035)) } GD.tune = 24 * k + 2.4 }
}
/* ---------- 사진: 마을 비밀번호를 넣은 사람은 모두 본다. '사진 관리하기'를 맨 처음 누른 구글 계정만 더 올리거나 내릴 수 있다(Firebase 규칙이 지킨다) ---------- */
const GOK = v => v && typeof v.d === 'string' && v.d.length < 150000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v.d);
function gWatch() {
  if (GD.on || !N.db || now < (GD.wait || 0)) return; GD.on = 1;
  N.db.ref('garden').on('value', s => { const v = s.val() || {}; GD.err = 0; GD.ready = 1; GD.o = typeof v.o === 'string' ? v.o : null; for (let i = 0; i < GPIC; i++) { const d = GOK(v.p?.['p' + i]) ? v.p['p' + i].d : null; if (d === (GD.ph[i] || null)) continue; if (d) GD.ph[i] = d; else delete GD.ph[i]; gHang(i, d) } gNotes(v.b); if (gOpen()) openGPics(); if (gbOpen()) openGBook() }, e => { console.warn('garden', e?.code || e?.message); GD.on = 0; GD.err = 1; GD.wait = now + 30; if (gOpen()) openGPics(); if (gbOpen()) openGBook() });
}
function gHang(i, d) { const put = img => { if ((GD.ph[i] || null) !== d) return; if (!i) return gMain(img); const m = GD.cards[i - 1].m.material; m.map.dispose(); m.map = gCard(img, i - 1); m.needsUpdate = true }; if (!d) return put(null); const im = new Image(); im.onload = () => put(im); im.src = d }
const gOpen = () => !$('panel').hidden && $('panel').className === 'gpics' && !GD.busy && GD.big === null, gAcct = () => ACCT && !ACCT.stale && GD.ready, gMine = () => gAcct() && GD.o === ACCT.g;
const gWhy = e => isNo(e) ? '저장할 수 없었어요. 마을 비밀번호와 Firebase의 새 규칙을 확인해 주세요.' : '연결이 잘 안 돼요. 잠시 뒤에 다시 해 주세요.';
function openGPics(msg = '', sure) {
  GD.big = null; const l = Object.keys(GD.ph), free = l.length < GPIC; panel('푸의 사진', `<div class="gp">${l.length ? `<div class="gprow">${l.map(i => `<button data-gp="${i}" aria-label="사진 크게 보기"><img alt="" src="${GD.ph[i]}"></button>`).join('')}</div>` : `<p class="note big">${GD.err || !N.db ? '지금은 사진을 볼 수 없어요' : !GD.ready ? '사진을 가져오고 있어요' : '아직 사진이 없어요'}</p>`}<p class="note" role="status">${msg || (GD.err && ACCT ? '마을 비밀번호를 넣었는지, Firebase에 새 규칙을 넣었는지 확인해 주세요.' : '')}</p>${gMine() ? `<div class="netrow">${free ? `<label class="linkb ok">${ico('plus')} 사진 올리기<input id="gfile" type="file" accept="image/*"></label>` : ''}</div><p class="note">올린 사진은 마을 비밀번호를 넣은 사람 모두가 봐요. ${GPIC}장까지 걸 수 있고, 이 계정만 올리거나 내릴 수 있어요.</p>` : gAcct() && !GD.o ? '<div class="netrow">' + (sure ? '<button data-gp="list">다음에</button><button data-gp="claim" class="ok">이 계정으로 정하기</button>' : '<button data-gp="own">푸네 가족이에요. 사진 관리하기</button>') + '</div>' : ''}</div>`, 'gpics');
}
function openGBig(i, ask) { GD.big = i; panel('푸의 사진', `<div class="gp"><img class="gbig" alt="푸의 사진" src="${GD.ph[i]}">${ask ? '<p class="note big">이 사진을 내릴까요?</p>' : ''}<div class="netrow"><button data-gp="list">${ask ? '그대로 두기' : '사진 모두 보기'}</button>${gMine() ? `${!ask && i !== '0' ? '<button data-gp="top" class="ok">가운데 큰 액자에 걸기</button>' : ''}<button data-gp="${ask ? 'rm' : 'ask'}">사진 내리기</button>` : ''}</div></div>`, 'gpics') }
// 작게 줄여서 새로 그린다. 이렇게 하면 찍은 곳 같은 정보도 함께 지워진다
async function gShrink(file) {
  const u = URL.createObjectURL(file); try { const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u }); for (const [px, q] of [[1024, .8], [800, .8], [720, .7], [600, .65], [480, .6]]) { const k = Math.min(1, px / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (GOK({ d })) return d } } finally { URL.revokeObjectURL(u) } throw Error('size');
}
async function gUpload(file) {
  if (!file || GD.busy || !gMine()) return; GD.busy = 1; openGPics('사진을 올리고 있어요'); let msg = '사진을 걸었어요';
  try { const d = await gShrink(file).catch(() => { throw Error('pic') }), R0 = N.db.ref('garden'); const i = [0, 1, 2, 3, 4, 5, 6].find(k => !GD.ph[k]); await slow(R0.child('p/p' + i).set({ d, t: firebase.database.ServerValue.TIMESTAMP })) }
  catch (e) { console.warn('garden', e?.code || e?.message); msg = e.message === 'pic' ? '이 사진은 열 수 없어요. 다른 사진을 골라 주세요.' : gWhy(e) }
  GD.busy = 0; if (!$('panel').hidden && $('panel').className === 'gpics') openGPics(msg);
}
$('pbody').addEventListener('change', e => { if (e.target.id === 'gfile') gUpload(e.target.files[0]) });
$('pbody').addEventListener('click', async e => {
  const k = e.target.closest('[data-gp]')?.dataset.gp; if (k === undefined) return; snd.tap(); if (k === 'list') return openGPics(); if (k === 'ask') return openGBig(GD.big, 1); if (k === 'own') return openGPics('푸의 가족만 눌러 주세요. 한 번 정하면 이 구글 계정만 사진을 올리거나 내릴 수 있어요.', 1);
  if (k === 'claim') { try { await slow(N.db.ref('garden/o').set(ACCT.g)); return openGPics('이제 이 계정으로 사진을 관리해요') } catch (x) { return openGPics(gWhy(x)) } } if (k !== 'rm' && k !== 'top') return openGBig(k); const i = GD.big;
  if (k === 'top') { const t = firebase.database.ServerValue.TIMESTAMP; try { await slow(N.db.ref('garden/p').update({ p0: { d: GD.ph[i], t }, ['p' + i]: GD.ph[0] ? { d: GD.ph[0], t } : null })); return openGPics('가운데 큰 액자에 걸었어요') } catch { return openGPics('연결이 잘 안 돼요. 잠시 뒤에 다시 해 주세요.') } }
  try { await slow(N.db.ref('garden/p/p' + i).remove()); openGPics('사진을 내렸어요') } catch { openGPics('연결이 잘 안 돼요. 잠시 뒤에 다시 해 주세요.') }
});

/* ---------- 푸에게 한마디: 글은 읽어 주지 않는다. 쓰기는 부모님 확인을 지난 구글 계정만, 지우기는 쓴 계정과 사진을 관리하는 계정만 ---------- */
const GB = { l: [], view: '', ok: 0, q: null, del: null, txt: '', nm: null }, gEsc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), gCut = (t, n) => [...String(t).replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '')].slice(0, n).join('').trim();
const gbOpen = () => !$('panel').hidden && $('panel').className === 'gpics gbk' && GB.view === 'list';
function gNotes(b) { GB.l = Object.entries(b || {}).filter(([, v]) => v && typeof v.m === 'string' && typeof v.n === 'string').map(([k, v]) => ({ k, o: v.o, n: gCut(v.n, 12), m: gCut(v.m, 200), t: +v.t || 0 })).sort((a, b) => b.t - a.t) }
const gDay = t => { const d = new Date(t); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일` };
function openGBook(msg = '') {
  GB.view = 'list'; const y = $('panel').className === 'gpics gbk' ? $('pbody').scrollTop : 0, can = v => gAcct() && (v.o === ACCT.g || GD.o === ACCT.g);
  panel('푸에게 한마디', `<div class="gp"><div class="netrow">${gAcct() ? `<button data-gb="new" class="ok">${ico('plus')} 한마디 남기기</button>` : ''}</div><p class="note" role="status">${msg || (GD.err || !N.db ? '지금은 책을 볼 수 없어요. 마을 비밀번호를 넣었는지 확인해 주세요.' : !GD.ready ? '책을 가져오고 있어요' : !gAcct() ? '부모님이 구글로 로그인하면 한마디를 남길 수 있어요.' : '')}</p>${GB.l.length ? `<div class="gnotes">${GB.l.map(v => `<article><p>${gEsc(v.m)}</p><footer><b>${gEsc(v.n)}</b><span>${gDay(v.t)}</span>${can(v) ? GB.del === v.k ? `<button data-gb="no">그대로 두기</button><button data-gb="rm" data-k="${v.k}">지우기</button>` : `<button data-gb="del" data-k="${v.k}">지우기</button>` : ''}</footer></article>`).join('')}</div>` : GD.ready && !GD.err ? '<p class="note big">아직 남긴 말이 없어요</p>' : ''}</div>`, 'gpics gbk'); $('pbody').scrollTop = y;
}
function gbAsk(msg = '') { GB.view = 'ask'; GB.q ??= [rnd(6, 10) | 0, rnd(6, 10) | 0]; panel('부모님 확인', `<div class="gp"><p class="note big">${GB.q[0]} × ${GB.q[1]} = ?</p><input id="gbq" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="답"><p class="note" role="status">${msg || '부모님이 답을 넣어 주세요.'}</p><div class="netrow"><button data-gb="list">다음에</button><button data-gb="ans" class="ok">확인</button></div></div>`, 'gpics gbk') }
function gbWrite(msg = '') {
  GB.view = 'write'; GB.nm ??= N.me ? cleanName(whoIs(N.me)) : ''; panel('푸에게 한마디', `<div class="gp"><textarea id="gbm" maxlength="200" rows="4" placeholder="푸에게 하고 싶은 말" aria-label="푸에게 하고 싶은 말">${gEsc(GB.txt)}</textarea><input id="gbn" maxlength="12" placeholder="남기는 사람" aria-label="남기는 사람" autocomplete="off" value="${gEsc(GB.nm)}"><p class="note" role="status">${msg || '마을 비밀번호를 넣은 사람 모두가 볼 수 있어요. 200자까지 쓸 수 있어요.'}</p><div class="netrow"><button data-gb="list">다음에</button><button data-gb="send" class="ok">남기기</button></div></div>`, 'gpics gbk');
}
$('pbody').addEventListener('input', e => { if (e.target.id === 'gbm') GB.txt = e.target.value; if (e.target.id === 'gbn') GB.nm = e.target.value });
$('pbody').addEventListener('click', async e => {
  const b = e.target.closest('[data-gb]'), k = b?.dataset.gb; if (!k || GB.busy) return; snd.tap(); if (k === 'del') { GB.del = b.dataset.k; return openGBook() } GB.del = null; if (k === 'list' || k === 'no') return openGBook(); if (k === 'new') return GB.ok ? gbWrite() : gbAsk();
  if (k === 'ans') { if (+$('gbq').value === GB.q[0] * GB.q[1]) { GB.ok = 1; return gbWrite() } GB.q = null; return gbAsk('답이 달라요. 다시 넣어 주세요.') }
  if (k === 'send') {
    const m = gCut(GB.txt, 200), n = gCut(GB.nm, 12); if (!m) return gbWrite('푸에게 하고 싶은 말을 적어 주세요.'); if (!n) return gbWrite('누가 남기는지 적어 주세요.'); if (!gAcct()) return openGBook(); GB.busy = 1; b.disabled = true;
    try { await slow(N.db.ref('garden/b').push({ o: ACCT.g, n, m, t: firebase.database.ServerValue.TIMESTAMP })); GB.txt = ''; GB.busy = 0; if (GB.view === 'write' && !$('panel').hidden) openGBook('푸에게 한마디를 남겼어요') } catch (x) { console.warn('garden', x?.code || x?.message); GB.busy = 0; if (GB.view === 'write' && !$('panel').hidden) gbWrite(gWhy(x)) }
  }
  if (k === 'rm') try { await slow(N.db.ref('garden/b/' + b.dataset.k).remove()); openGBook('지웠어요') } catch (x) { openGBook(gWhy(x)) }
});
share({ GD, onPu, GFRAME, gWatch });
})();
