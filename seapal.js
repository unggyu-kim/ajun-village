// 바닷속에서 친구 만나기: 잠수한 친구가 서로 보이고, 눌러서 인사하고, 멀리 있으면 얼굴 단추를 눌러 헤엄쳐 간다. 접속은 net.js, 바닷속은 dive.js
/* 자리: 바닷속에 있으면 m이 SEAM이고 x, y가 잠수 장면의 자리다. 규칙(database.rules.json)은 그대로 쓴다. 모래와 보물과 물고기는 기기마다 따로라서, 같은 것을 두고 다투지 않는다 */
(() => {
const SEAM = 18, TAG = 2.3; // net.js의 where와 겹치지 않는 번호(0~17, 20~37은 마을과 집)
const seaPals = () => where() === SEAM ? Object.values(N.R).filter(r => r.d.m === SEAM) : [];

/* ---------- 친구의 모습 ---------- */
function seaPalOff(r) { // 물 밖으로 나가면 처음 모습으로
  const s = r.sea; if (!s) return; r.sea = null; s.suit.off(); s.tail?.off(); s.g.parent?.remove(s.g); V.sc.add(r.g); r.g.position.set(r.px, r.py, r.pz); r.g.rotation.set(0, r.h, 0); r.k.up = r.k.lean = 0; r.k.pose = 'stand'; r.pt = 0; r.tag.position.set(0, 3.15, 0); r.spk?.position.set(0, 3.8, 0);
}
const turtle = par => { const g = grp(par), t = FISH[5][2](); bake([t]); t.scale.setScalar(1.5); g.add(t); g.top = new T.Box3().setFromObject(t).max.y; return g }, UP = new T.Vector3(), QI = new T.Quaternion();
function seaPal(r, dt) { // netStep이 장면마다 부른다
  const sc = scene(), k = r.k, d = r.d, f = d.s || 0; if (r.sea && r.sea.g.parent !== sc) seaPalOff(r);
  if (!r.sea) { const g = grp(sc); g.rotation.order = 'YXZ'; r.att = null; swimRing(k, 0); g.add(r.g); r.g.position.set(0, -1.15, 0); r.g.rotation.set(0, 0, 0); r.g.scale.setScalar(1); r.sea = { g, suit: diveSuit(k), vx: 0, vy: 0, pit: .3, t: 0 } }
  const s = r.sea, q = Math.min(1, dt * 6), ride = f & 2, dig = f & 4; s.vx = lerp(s.vx, (d.x - r.px) * 6, q); s.vy = lerp(s.vy, ((d.y || 0) - r.py) * 6, q); const mv = Math.hypot(s.vx, s.vy) > .9 && !ride && !dig;
  if (!!(f & 1) !== !!s.tail) { if (s.tail) { s.tail.off(); s.tail = null } else s.tail = tailOn(k); for (const o of s.suit.fins) o.visible = !s.tail; burst(sc, r.px, r.py, 1, ['#8ffff0', '#fff', '#ffe27a'], 20, 4) } s.tail?.wave(now * (mv ? 9 : 3), mv ? .7 : .35);
  if (ride && !s.tur) s.tur = turtle(s.g); if (s.tur) { s.tur.visible = !!ride; s.tur.position.y = -.45 - s.tur.top * .8; s.tur.rotation.y = (r.h < 0 ? -1.3 : 1.3) - r.h }
  // 여럿이 같은 곳에 있어도 겹치지 않게 조금씩 뒤에 선다
  const i = seaPals().indexOf(r); s.g.position.set(r.px, r.py + (ride ? .75 : mv ? 0 : Math.sin(now * 1.7 + i) * .1), -1.1 - i % 3 * .7); s.pit = lerp(s.pit, ride ? 0 : dig ? .35 : mv ? Math.min(2.5, Math.atan2(Math.abs(s.vx), s.vy)) : .3, q); s.g.rotation.set(s.pit, r.h, 0);
  k.up = ride ? 0 : lerp(k.up || 0, mv ? clamp(s.pit - .5, 0, 1) * .85 : 0, q); k.kick = mv ? 1 : .25; k.lean = 0; s.suit.tool.visible = !!dig; r.pt = Math.max(0, (r.pt || 0) - dt); if (!r.pt || ride || dig) k.pose = ride ? 'sit' : dig ? 'work' : 'swim'; k.step(dt, 0);
  // 이름표는 몸이 누워도 머리 위에 바로 선다
  s.g.updateMatrixWorld(); QI.copy(s.g.quaternion).invert(); const top = (o, y) => { if (o) { UP.set(0, y, 0).applyQuaternion(QI); o.position.set(UP.x, UP.y + 1.15, UP.z) } }; top(r.tag, TAG); top(r.spk, TAG + .65);
  if ((s.t -= dt) < 0) { s.t = dig ? .35 : mv ? .5 : 1.3; dig ? burst(sc, r.px + Math.sin(r.h) * 1.2, r.py - .7, .4, ['#e8c27e', '#c99b62', '#eafaff'], 5, 2.4, 2.5) : burst(sc, r.px + Math.sin(r.h) * .6, r.py + .7, -.6, ['#eafaff', '#fff'], 2, .6, -3.4) }
}

/* ---------- 화면 밖에 있는 친구: 그쪽 가장자리에 얼굴이 나오고, 누르면 그 친구한테 헤엄쳐 간다 ---------- */
const side = [-1, 1].map(s => { const b = document.createElement('button'); b.className = 'seafr ' + (s < 0 ? 'l' : 'r'); b.hidden = true; b.innerHTML = '<img alt=""><i></i>'; b.setAttribute('aria-label', '친구한테 가기'); b.onclick = () => { const r = N.R[b.pal]; if (!r || !MINI?.goPal) return; snd.tap(); MINI.goPal(r); talk('친구한테 헤엄쳐 가자!') }; document.body.append(b); return b });
function seaSide(m, cx, cy) { // 잠수하는 동안 장면마다. 빈손으로 부르면 모두 치운다
  const l = m ? seaPals() : [], w = .325 * (cam.aspect > 1 ? 17.5 : 24), out2 = r => Math.abs(r.px - cx) > w * cam.aspect - .6 || Math.abs(r.py - cy - .5) > w + .4;
  side.forEach((b, i) => {
    const r = l.filter(r => out2(r) && (r.px < cx ? 0 : 1) === i).sort((a, b) => Math.abs(a.px - cx) - Math.abs(b.px - cx))[0]; if (!r) { b.hidden = true; b.pal = null; return }
    const sig = r.id + r.d.n + r.d.w; if (b.sig !== sig) { b.sig = sig; b.firstChild.src = remoteFace(r) } b.pal = r.id; if (b.hidden) { b.hidden = false; snd.star() } b.lastChild.style.rotate = Math.atan2(cy - r.py, r.px - cx) + 'rad';
    if (!m.tell) { m.tell = 1; talk('친구가 바닷속에 있어! 얼굴을 누르면 친구한테 갈 수 있어!') }
  });
  if (m && !m.met && l.some(r => !out2(r))) { m.met = m.tell = 1; snd.yay(); talk('바닷속에서 친구를 만났다! 친구를 눌러서 인사해 보자!') }
}
share({ SEAM, seaPals, seaPal, seaPalOff, seaSide });
})();
