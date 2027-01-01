// 나무 흔들기 게이지와 줍기: 화면을 좌우로 문지르거나 단추를 톡톡 누르면 게이지가 차고, 다 차면 열매가 떨어진다. 떨어진 것은 눌러야 줍는다
(() => {
share({ shStart, shTap, shMove, shStop, layOut, layOff });
/* 흔드는 중인 나무는 SH.t. 게이지를 다 채우면 nature.js의 ntShake(t)가 열매를 떨어뜨린다.
   NEED: 몇 번 눌러야 다 차는지. 멈추면 HOLD초 뒤부터 1초에 DOWN만큼 내려간다. 오래 걸리면 조금씩 세져서 누구나 끝까지 할 수 있다 */
const SH = { t: null }, NEED = 12, HOLD = .6, DOWN = .17, RUB = .11;
const bar = () => $('fgauge'), pic = document.createElement('img'); pic.alt = ''; pic.className = 'ff'; bar().append(pic);
function shStart(t) {
  if (busy || SH.t || P.ride) return; if (!t.fr) { t.sh = .5; snd.tap(); return talk('열매가 자라고 있어! 조금만 기다리자!') }
  Object.assign(SH, { t, g: 0, gs: 0, idle: 0, tot: 0, x: null, dir: 0, way: 1, run: 0, px: P.x, pz: P.z }); P.tx = null; P.act = null; P.h = Math.atan2(t.x - P.x, t.z - P.z); kid.pose = 'work'; document.body.classList.add('shaking');
  const b = $('now'); b.innerHTML = '흔들어!'; b.classList.remove('hit'); b.classList.add('pull'); b.hidden = false; pic.src = gItPic(t.f); bar().className = 'n2'; bar().hidden = false; draw(); $('toast').classList.remove('on'); say('나무를 흔들어 보자! 흔들흔들!'); hud();
}
function shStop(q) {
  if (!SH.t) return; SH.t = null; document.body.classList.remove('shaking'); $('now').hidden = bar().hidden = true; $('now').classList.remove('pull', 'hit'); if (kid.pose === 'work') kid.pose = 'stand'; if (q) talk('나무야, 이따 또 만나!');
}
const draw = () => { bar().style.setProperty('--g', SH.gs.toFixed(3)); bar().classList.toggle('full', SH.gs > .75) };
// 한 번 흔들기. w: 힘
function hit(w = 1) {
  const t = SH.t; SH.g = Math.min(1, SH.g + w * (1 + clamp((SH.tot - 10) / 6, 0, 2)) / NEED); SH.idle = 0; SH.way = -SH.way; t.sh = Math.max(t.sh, .35 + SH.g * .4); const k = SH.g; tone(240 + k * 380, 300 + k * 480, 0, .09, 'triangle', .1); noise(0, .1, 2600, .1, 1500);
  if (Math.random() < .5) burst(V.sc, t.x + rnd(-.8, .8), (t.tall || 3) * t.s, t.z + rnd(-.5, .5), ['#54c274', '#7bdc90'], 2, 2); const b = $('now'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
  if (SH.g >= .999) { shStop(); try { navigator.vibrate?.(60) } catch { } snd.star(); ntShake(t) }
}
function shTap() { if (!SH.t) return false; SH.x = null; SH.run = 0; hit(); return true }
// 문지르기: 화면 너비의 RUB만큼 움직일 때마다, 그리고 방향을 바꿀 때 한 번 흔든 것으로 친다
function shMove(e) {
  if (!SH.t) return false; if (SH.x === null) { SH.x = e.clientX; return true } const d = e.clientX - SH.x; SH.x = e.clientX; const s = Math.sign(d); if (s && s !== SH.dir) { SH.dir = s; SH.run = Math.max(SH.run, innerWidth * RUB * .4) } SH.run += Math.abs(d); if (SH.run > innerWidth * RUB) { SH.run = 0; hit(.8) } return true;
}
function shStep(dt) {
  const t = SH.t; if (!t) return; if (mode !== 'town' || busy || P.ride || !$('panel').hidden || Math.hypot(P.x - SH.px, P.z - SH.pz) > .9) return shStop();
  SH.tot += dt; SH.idle += dt; if (SH.idle > HOLD) SH.g = Math.max(0, SH.g - DOWN * dt); SH.gs = lerp(SH.gs, SH.g, Math.min(1, dt * 10)); draw(); P.h = Math.atan2(t.x - P.x, t.z - P.z); kid.pose = 'work';
  if (SH.idle > 3 && !SH.said) { SH.said = 1; say('멈추면 내려가! 단추를 톡톡 누르거나 화면을 문질러 봐!') } if (SH.idle < 1) SH.said = 0; if (SH.idle > 9) shStop(1);
}
$('now').addEventListener('pointerdown', e => { if (SH.t) { e.preventDefault(); e.stopImmediatePropagation(); shTap() } }, true);

/* ---------- 땅에 떨어진 것 줍기 ----------
   o = { g 모양, x, z }. layOut(o, 이름, 주운 다음 할 일)을 부르면 누를 수 있게 된다. 걷는 길은 막지 않고, 손가락이 조금 빗나가도 잡힌다 */
const LAY = new Set(); let layT = 0;
function layStep(dt) { if ((layT -= dt) > 0) return; layT = 1.6; for (const o of LAY) if (Math.hypot(o.x - P.x, o.z - P.z) < 9) jelly(o.g, 1.6) } // 가까이 있으면 말랑말랑 움직여서 눌러 보고 싶게 한다
function layOut(o, name, got) { o.a = V.act(o.g, name, o.x, o.z, .9, () => take(o, got), 1); o.a.v = '줍기'; o.a.calm = 1; o.a.small = 2; o.a.wide = 1.7; o.a.first = 1; LAY.add(o) }
function layOff(o) { LAY.delete(o); if (!o.a) return; for (const [l, v] of [[V.acts, o.a], [V.picks, o.g]]) { const i = l.indexOf(v); if (i >= 0) l.splice(i, 1) } o.a = null }
function take(o, got) {
  if (busy || !o.a) return; layOff(o); P.h = Math.atan2(o.x - P.x, o.z - P.z); kid.pose = 'pick'; snd.tap(); const g = o.g, s = g.scale.x, a = new T.Vector3(), b = new T.Vector3();
  chain([.38], [.5, k => { if (k < .02 || !a.y) { a.copy(g.position); a.y = Math.max(.05, a.y) } if (k > .25 && kid.pose === 'pick') kid.pose = 'stand'; b.set(P.x - Math.sin(P.h) * .35, 1.35, P.z - Math.cos(P.h) * .35); g.position.lerpVectors(a, b, k); g.position.y += Math.sin(k * 3.14) * 1.1; g.scale.setScalar(s * (1 - k * k * .75)) }],
    [.01, () => { kid.pose = 'stand'; V.sc.remove(g); jelly($('b-bag')); burst(V.sc, P.x, 1.6, P.z, ['#ffd93b', '#fff3b8'], 10, 4); got() }]);
}
share({ SH, shInit: () => V.steps.push(shStep, layStep) });
})();
