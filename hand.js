// 같이 이동하기: 접속한 친구 둘이 손을 잡고 다닌다. 물어본 사람이 앞장서고, 좋다고 한 친구는 저절로 옆을 따라간다
// 집 안, 다른 마을, 차와 배에도 함께 간다. 따라가던 친구가 직접 걷거나 다른 데로 가거나, 둘 중 누구든 손 놓기를 누르면 끝난다
let HD = null; // 다른 파일도 읽는 값. { id: 손잡은 기기, lead: 내가 앞장서는지, at: 지금 있는 곳(where), ... }
(() => {
share({ hdAsk, hdGot, hdMove, hdStep, hdOff, handWith });
Object.assign(IC, {
  hands: '<circle cx="13" cy="10" r="6.500" fill="#ffb47a"/><circle cx="35" cy="10" r="6.500" fill="#ffb47a"/><path d="M13 19v14M35 19v14" stroke="#3f9df5" stroke-width="10"/><path d="M35 19v14" stroke="#ff6f91" stroke-width="10"/><path d="M15 21l9 8 9-8" fill="none" stroke="#ffb47a" stroke-width="5"/><path d="M10 37v7M16 37v7M32 37v7M38 37v7" stroke="#2f3550" stroke-width="5"/>',
  feels: '<circle cx="20" cy="25" r="17" fill="#ffd34d"/><path d="M11 22q3-5 6 0M23 22q3-5 6 0" fill="none" stroke="#6b4a35" stroke-width="3"/><path d="M12 28h16q-2 9-8 9t-8-9z" fill="#e8604c"/><path d="M37 21c-12-8-9-16-4-16q3 0 4 3 1-3 4-3c5 0 8 8-4 16z" fill="#ff5a80" stroke="#fff" stroke-width="2"/>'
});
/* 신호(emote)는 2700 같이 갈래, 2701 좋아, 2702 다음에, 2703 손 놓기. 나머지는 늘 오가는 자리(x, z, m, r)만 보고 따라가므로 Firebase 규칙은 그대로다 */
const SIDE = 1.3, FAR = 18, ASK = { id: null, t: 0 };
const chip = document.createElement('div'); chip.id = 'hdchip'; chip.hidden = true; $('autochip').after(chip);
chip.onclick = e => { if (e.target.closest('button')) { snd.tap(); hdOff() } };
const gap = r => Math.hypot(r.px - P.x, r.pz - P.z), still = () => $('wipe').classList.contains('on') || HD.go > now;
function start(id, lead) {
  const r = N.R[id]; if (!r) return; if (HD) hdOff(1); ASK.id = null; closeBar(); closePal(5); P.tx = null; P.act = null; P.way = null;
  HD = { id, lead, at: where(), go: 0, push: 0, jam: 0, t: 0 }; chip.innerHTML = `<img alt="" src="${remoteFace(r)}">${ico('hands')}<button aria-label="손 놓기">${ico('x')}</button>`; chip.hidden = false;
  snd.yay(); cheer(1.2); talk('좋아! 손잡고 같이 가자!');
}
function end(t) { const r = N.R[HD.id]; HD = null; chip.hidden = true; kid.hand = 0; if (r) r.k.hand = 0; if (t) { snd.pop(); talk(t) } }
function handWith(id) { return HD?.id === id } // 이 친구와 손을 잡고 있는지(놀이기구를 같이 탈 때 묻는다). 한쪽이 놀이 중이어도 손잡은 것은 그대로다
function hdOff(quiet) { if (!HD) return; if (N.R[HD.id]) emote(2703, HD.id); end(!quiet && '손을 놓았어! 또 같이 가자!') }
function hdAsk(id) { closeBar(); if (HD) hdOff(1); ASK.id = id; ASK.t = 25; emote(2700, id); snd.star(); talk('같이 가자고 물어볼게!') }
function hdGot(r, k) { // 처리했으면 true
  if (k < 2700 || k > 2703) return false;
  if (k === 2701) { if (ASK.id === r.id) { $('invite').hidden = true; start(r.id, 1) } else if (HD?.id !== r.id) emote(2703, r.id); return true }
  if (k === 2702) { if (ASK.id === r.id) { ASK.id = null; talk('다음에 한대!') } return true }
  if (k === 2703) { if (HD?.id === r.id) end('손을 놓았어! 또 같이 가자!'); return true }
  if (!started || RC || CALL || N.tag || tag || TGO || edit || !['town', 'home'].includes(mode) || (P.ride && P.ride.kind !== 'guest' && P.y > .3) || !$('invite').hidden || !$('draw').hidden) { emote(2702, r.id); return true }
  const v = $('invite'); v.innerHTML = `<div class="hdi"><div><img alt="" src="${remoteFace(r)}">${ico('hands')}<img alt="" src="${myFace()}"></div><b>손잡고 같이 갈까?</b><div class="askrow"><button data-hd="0" aria-label="다음에">${ico('x')}</button><button data-hd="1" class="ok" aria-label="좋아">${ico('check')}</button></div></div>`; v.hidden = false; snd.horn(); say('손잡고 같이 갈까?', { keep: 1, must: 1 });
  const out = () => { clearTimeout(t); v.hidden = true }, t = setTimeout(() => { if (v.querySelector('.hdi')) v.hidden = true }, 20000);
  v.onclick = e => { const b = e.target.closest('[data-hd]'); if (!b) return; snd.tap(); out(); if (!N.R[r.id]) return talk('친구가 나갔나 봐!'); if (b.dataset.hd === '0') return emote(2702, r.id); if (!$('panel').hidden) closePanel(true); if (P.ride && P.ride.from !== r.id) dismount(); start(r.id, 0); emote(2701, r.id) }; return true;
}
// 친구가 내가 따라갈 수 없는 곳에 있는지: 놀이 화면, 바닷속, 달나라, 놀이기구 위. 푸의 꽃동산은 부모님 확인이 있어야 가는 곳이라 따라 들어가지 않는다
const houseOf = m => { const k = MPM[m % 20], n = NBK[m % 20 - 10]; return k ? () => useHome(k === 'home' ? undefined : k) : n ? () => nbHome(n) : null };
const inCafe = () => mode === 'mini' && MINI?.nm === CAFEM, away = r => r.d.m ? r.d.m !== CAFEM && !houseOf(r.d.m) : r.d.r > 20 || onPu(r.px, r.pz);
// 친구 옆자리. 친구가 보는 쪽의 왼쪽과 오른쪽 가운데 내게 가까운 쪽이라, 친구가 돌아서도 자리를 바꾸지 않는다. 화면 옆쪽으로 걸을 때는 서로 가리지 않게 비스듬히 뒤에서 따라간다
function beside(r) { const a = Math.cos(r.h), b = -Math.sin(r.h), s = (P.x - r.px) * a + (P.z - r.pz) * b < 0 ? -1 : 1, t = b * b * 1.05, c = Math.cos(t) * s * SIDE, k = Math.sin(t) * SIDE; return [r.px + a * c - Math.sin(r.h) * k, r.pz + b * c - Math.cos(r.h) * k] }
// 따라가는 걸음. move()가 묻고, 따라가는 중이 아니면 null
function hdMove(dt) {
  const r = HD && !HD.lead && N.R[HD.id]; if (!r || P.ride || !['town', 'home'].includes(mode)) return null;
  if (P.tx !== null) { hdOff(); return null } if (JOY.on) { if ((HD.push += dt) > .3) { hdOff(); return null } } else HD.push = 0; // 살짝 스친 것으로는 손을 놓지 않는다
  if (still() || kid.g.parent !== scene() || away(r) || where() !== r.d.m || HD.at !== where()) return 0;
  const [x, z] = beside(r), dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d < .12) { HD.jam = 0; P.h += angle(r.h - P.h) * Math.min(1, dt * 8); return 0 }
  const v = Math.min(13, Math.max(1.5, d * 7)), m = Math.min(d, v * dt), ox = P.x, oz = P.z; P.h += angle((d > 1.2 ? Math.atan2(dx, dz) : r.h) - P.h) * Math.min(1, dt * 10); P.x += dx / d * m; P.z += dz / d * m; collide(.6);
  const w = Math.hypot(P.x - ox, P.z - oz); HD.jam = d > 2.6 && w < m * .5 ? HD.jam + dt : 0; HD.x = P.x; HD.z = P.z; if (w > .01 && (P.foot = (P.foot || 0) + dt) > .32) { P.foot = 0; if (!swimming()) snd.step() } return w > .01 ? Math.min(8, w / dt) : 0;
}
// 친구 곁으로 옮겨 간다: 집에 드나들 때, 다른 마을로 갔을 때, 길이 막혔을 때
function jump(r) {
  const h = HD, m = r.d.m; h.go = now + 2.5; if (m === CAFEM) { closePet(); closePal(5); [P.x, P.z] = CAFEAT; return openCafe([1.6, 5.2, 1]) } snd.door(); closePet(); closePal(5); if (!$('panel').hidden) closePanel(true);
  wipe(() => {
    if (HD !== h || !N.R[h.id] || r.d.m !== m) { h.go = 0; return } if (mode === 'home' && H.who === 'moon') kid.wear(S.wear); const in0 = mode === 'home';
    if (m) { const [x, z] = palAt(r); lastTown = [x, z]; houseOf(m)(); if (m >= 20) H.go(1); setMode('home'); H.sc.add(kid.g); kid.umb.visible = false } else { setMode('town'); V.sc.add(kid.g) }
    kid.pose = 'stand'; const [x, z] = beside(r); if (m) place(...inHome(x, z), r.h); else { place(x, z, r.h); collide(.6) } if (m || in0) petHome(); gather(); hud(); h.at = where(); h.x = P.x; h.z = P.z; h.jam = 0; h.go = 0;
  }, !!m);
}
// 키즈카페에는 같이 들어가서 저마다 마음껏 놀고, 앞장선 친구가 마을로 나가면 하던 것을 마치고 따라 나간다
function cafeStep(h, r) {
  h.x = null; if (still()) return; h.in = 1; if (r.d.m === 4 || r.d.m === CAFEM || !MINI.free()) { h.t = 0; return } if ((h.t += 1) < 20) return; // 잠깐 어긋난 소식으로 나가지 않게
  h.in = 0; h.t = 0; h.at = 0; h.go = now + 2.5; closeMini(...MINI.home.slice(0, 2), '친구랑 같이 나왔어!');
}
function hdStep(dt) {
  if (ASK.id && (ASK.t -= dt) < 0) { ASK.id = null; talk('친구가 지금은 바쁜가 봐!') }
  const h = HD; if (!h) return; const r = N.R[h.id]; if (!r) return end(); if (RC || N.tag || tag || TGO) return hdOff();
  const walk = ['town', 'home'].includes(mode), together = walk && r.d.m === where() && !P.ride && !r.ro && !r.att && r.g.visible && gap(r) < 2.3 && kid.g.parent === scene();
  const arm = (a, x, z) => { const d = Math.hypot(x, z) || 1, u = (x * Math.cos(a) - z * Math.sin(a)) / d, w = (x * Math.sin(a) + z * Math.cos(a)) / d, s = u < 0 ? -1 : 1; return [s, -w * .95, s * (.25 + Math.abs(u) * .85)] }; kid.hand = together ? arm(P.h, r.px - P.x, r.pz - P.z) : 0; r.k.hand = together ? arm(r.h, P.x - r.px, P.z - r.pz) : 0; // 안쪽 손을 서로에게 뻗는다: [어느 팔, 앞뒤, 옆] (models.js)
  if (h.lead) return; if (inCafe()) return cafeStep(h, r); if (!walk || busy || edit) { h.x = null; return } if (still()) return; if (h.in) return hdOff(); // 키즈카페에서 나 혼자 먼저 나왔다
  if (!r.d.m && where() === 0 && onPark(r.px, r.pz) && pkIn(r.px, r.pz) && !pkTicket()) giveTicket('친구랑 손잡고 와서 공짜야! 문이 열렸어!');
  if (P.ride) { if (P.ride.from !== h.id) return hdOff(); h.rid = 1; h.at = where(); h.x = null; return }
  if (h.rid) { h.rid = 0; if (r.ro) return hdOff() } // 친구는 타고 있는데 내가 먼저 내렸다
  if (where() !== h.at || (h.x != null && Math.hypot(P.x - h.x, P.z - h.z) > 12)) return hdOff(); h.x = P.x; h.z = P.z; // 내가 스스로 다른 데로 갔다
  if (kid.g.parent !== scene()) return; // 의자나 그네에 앉아 있으면 일어날 때까지 기다린다
  if (away(r)) { if ((h.t += dt) > 2 && !h.told) { h.told = 1; talk('친구가 놀고 있어! 조금만 기다리자!') } return } h.t = 0; h.told = 0;
  if (r.d.m !== where() || gap(r) > FAR || h.jam > 1.2) return jump(r);
  if (r.ro && gap(r) < 9) board(r);
}
})();
