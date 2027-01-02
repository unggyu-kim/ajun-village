// 생활 놀이 네 가지: 신호등 보고 길 건너기, 하루 시계, 분리수거, 친구 마음 알아맞히기. 모두 손으로 직접 하고, 어려움은 study.js의 단계를 따른다. 틀려도 잃는 것은 없다
let openRoad, openDay, openBin, openHeart; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ lesson, dragKit, meadow });
stAdd('road', '안전하게 길 건너기', ['빨간불에 멈추고 초록불에 건너기', '건너기 전에 왼쪽 오른쪽 살피기', '깜빡이는 초록불에는 다음을 기다리기', '신호등이 없는 길에서 차가 멈추면 건너기', '공이 굴러가도 뛰어나가지 않기']);
stAdd('clock', '시계 보기', ['짧은 바늘로 몇 시 만들기', '긴 바늘을 한 바퀴 돌려 몇 시 만들기', '시계를 보고 몇 시인지 알기', '몇 시 반 만들기', '10분씩 맞추기', '시계를 보고 몇 시 몇 분인지 알기']);
stAdd('bin', '분리수거', ['종이와 플라스틱', '캔까지 셋으로 나누기', '유리까지 넷으로 나누기', '라벨 떼고 납작하게 해서 버리기', '재활용이 안 되는 쓰레기까지 다섯으로 나누기']);
stAdd('heart', '친구 마음 알기', ['기쁨과 슬픔', '화남과 졸림까지', '무서움과 놀람까지', '얼굴을 안 보고 무슨 일인지로 알기', '어떻게 도와줄지 고르기']);
Object.assign(IC, {
  handup: '<circle cx="21" cy="11" r="7" fill="#ffd3ae"/><path d="M14 20h14v14H14z" fill="#5ccf76"/><path d="M17 34v10M25 34v10" stroke="#3f7df0" stroke-width="5"/><path d="M27 22L36 6" stroke="#ffd3ae" stroke-width="5"/><path d="M14 22l-5 9" stroke="#ffd3ae" stroke-width="5"/>',
  waitr: '<rect x="12" y="2" width="24" height="44" rx="7" fill="#2f3550"/><circle cx="24" cy="14" r="8" fill="#ff5146"/><circle cx="24" cy="34" r="8" fill="#4a5270"/>',
  again2: '<path d="M38 24a14 14 0 1 1-5-11" fill="none" stroke="#5ccf76" stroke-width="6"/><path d="M36 4v12H24z" fill="#5ccf76"/>'
});

/* ================= 함께 쓰는 틀 =================
   L = lesson(m, 과목, 제목, 문제 내기(단계), 몇 문제). 놀이는 m.start에서 L.begin(), m.step에서 L.step(dt)를 부른다
   L.ask(글): 할 일을 말하고, 한참 가만히 있으면 다시 말한다. L.right(이름, 글, 초): 하나 해냄. L.oops(글): 다시 해 보기
   L.wait(초, 할 일), L.go(초, 매 장면(0~1), 끝나면): 차례대로 움직이기. L.bar(단추들): 아래 단추. 누르면 m.pick(이름) */
const dyBtn = (k, h, c = '#eaf6ff', cls = '', lab = '') => `<button data-dy="${k}" class="${cls}" style="background:${c}"${lab ? ` aria-label="${lab}"` : ''}>${h}</button>`;
share({ dyBtn });
function lesson(m, k, title, ask, n = 5) {
  const run = [], L = { q: 0, on: 0, miss: 0, lv: 1, up: 0, idle: 0, line: '', over: 0 }, end0 = m.stop;
  L.wait = (d, f) => { run.push({ d, t: 0, f }) }; L.go = (d, tick, f) => { run.push({ d, t: 0, tick, f }) };
  L.ask = (t, f) => { L.line = t; L.re = f; L.idle = 0; f ? f() : talk(t) };
  L.bar = (h = '') => { const b = $('minibar'); b.innerHTML = h; b.hidden = !h; b.classList.toggle('many', h.split('<button').length > 5) };
  L.show = (h = '') => { $('numq').innerHTML = h; $('numq').hidden = !h };
  L.info = () => { $('mini-info').textContent = `${title} ${Math.min(L.q, n)} / ${n}` };
  L.next = () => { if (L.q >= n) return L.end(); L.q++; L.miss = 0; L.lv = stQ(k); L.info(); L.on = 1; ask(L.lv) };
  L.begin = () => { L.q = L.up = L.over = 0; L.bar(); L.show(); L.next() };
  L.right = (name, t, d = 2.8) => { if (!L.on) return; L.on = 0; L.line = ''; if (stEnd(k, name, L.miss, L.lv)) L.up = 1; snd.star(); kid.pose = 'cheer'; if (t) talk(t); L.wait(d, () => { kid.pose = 'stand'; L.next() }) };
  L.oops = t => { L.miss++; L.idle = 0; snd.no(); if (t) talk(t) };
  L.end = () => { L.over = 1; L.bar(); L.show(); stars(3); did('study'); snd.yay(); kid.pose = 'cheer'; for (let i = 0; i < 6; i++) setTimeout(() => MINI === m && burst(m.sc, rnd(-5, 5), rnd(3, 5.5), 0, undefined, 26, 7, 6), i * 300); talk(L.up ? '정말 잘했어! 이제 새로운 문제도 나와! 별 세 개!' : '정말 잘했어! 별 세 개!'); m.fin?.(); L.wait(m.fin ? 6 : 4, () => { kid.pose = 'stand'; L.bar(dyBtn('re', ico('again2'), '#e8fbe9', 'want', '또 하기')); talk('또 해 볼까?') }) };
  L.step = dt => { for (const q of [...run]) { q.t += dt; const e = Math.min(1, q.t / q.d); q.tick?.(e * e * (3 - 2 * e)); if (e >= 1) { run.splice(run.indexOf(q), 1); q.f?.() } } if (L.line && L.on && !run.length && pid === null && (L.idle += dt) > 10) L.ask(L.line, L.re) };
  L.busy = () => run.length > 0; m.stop = () => { L.bar(); L.show(); end0?.() }; m.bar = 1; m.L = L; return L;
}
$('minibar').addEventListener('click', e => { const b = e.target.closest('[data-dy]'), m = MINI; if (!b || !m?.L) return; if (b.dataset.dy === 're') { if (m.L.over) { snd.tap(); m.again1?.(); m.L.begin() } } else m.pick?.(b.dataset.dy, b) });
/* 끌어다 놓기. 물건 = { g, x, y, z: 제자리, mid: 가운데 높이, fix: 움직이지 않음 }. o = { z: 끌고 다니는 깊이, list(), lift(물건), drop(물건, x, y) } */
function dragKit(m, L, o) {
  let h = null; const K = {
    get held() { return h },
    down() { if (!L.on || h) return; let b = null, bd = .26; for (const q of o.list()) { if (q.fix) continue; v3.set(q.g.position.x, q.g.position.y + q.mid, q.g.position.z).project(cam); const d = Math.hypot((v3.x - ptr.x) * cam.aspect, v3.y - ptr.y); if (d < bd) { bd = d; b = q } } if (!b) return; h = b; L.idle = 0; grabFx(b.g); o.lift?.(b); K.move(); return b },
    move() { if (!h) return; const [x, y] = onPlane(o.z); h.tx = x; h.ty = Math.max(.1, y - h.mid) },
    step(dt) { const k = Math.min(1, dt * 14); if (h && pid === null) { const q = h; h = null; o.drop(q, q.tx, q.ty + q.mid) } for (const q of o.list()) { if (q.fix) continue; if (q === h) { q.g.position.lerp(v3.set(q.tx, q.ty, o.z), k); q.g.rotation.z = Math.sin(now * 6) * .05 } else { q.g.position.lerp(v3.set(q.x, q.y, q.z), k * .6); q.g.rotation.z = 0 } } }
  }; return K;
}
const near2 = (x, y, z) => { v3.set(x, y, z).project(cam); return Math.hypot((v3.x - ptr.x) * cam.aspect, v3.y - ptr.y) }; // 손가락과 그 자리가 화면에서 얼마나 떨어졌는지
function meadow(sc, z = -9) { sc.background = V.sky.sun; add(sc, new T.PlaneGeometry(140, 80), '#93d279', 0, -.02, -8, { r: [-1.57, 0, 0], flat: 1 }); for (const [x, q, s] of [[-13, 0, 1.5], [-8.5, -2, 1.3], [9, -1.6, 1.4], [14, 0, 1.6], [-19, -3, 1.7], [20, -3, 1.7]]) tree(sc, x, z + q, s, '#62cf7d') }
const fitG = (o, s) => fitTo(o, s), flatTex = (w, h, f) => new T.MeshBasicMaterial({ map: canvasTex(w, h, f), toneMapped: false });
const hintNow = () => { if (!MINI?.how) return; const p = (MINI.how() || []).filter(Boolean); if (p.length) showHow(p, 2) };

/* ================= 1. 길 건너기 =================
   아이 눈높이로 길 앞에 선다. 고개를 돌려 차를 보고, 초록불이 켜지면 손을 들고 건너간다. 잘못 눌러도 발이 나가지 않는다 */
const RDTO = [['빵집에 가자! 길을 건너야 해!', '빵집', '#ffe9d2', '#c9773f'], ['마트에 가자! 길을 건너야 해!', '마트', '#d9f7d0', '#ff8a3d'], ['꽃집에 가자! 길을 건너야 해!', '꽃집', '#fff6fb', '#ff86b5'], ['유치원에 가자! 길을 건너야 해!', '유치원', '#fff0f5', '#58a6ff']];
const manTex = (go, c) => flatTex(128, 128, g => { g.fillStyle = '#171c2b'; g.fillRect(0, 0, 128, 128); g.strokeStyle = g.fillStyle = c; g.lineCap = 'round'; g.lineWidth = 15; g.beginPath(); g.arc(64, 24, 14, 0, 7); g.fill(); const l = go ? [[64, 48, 60, 78], [60, 78, 86, 114], [60, 78, 34, 110], [62, 50, 92, 72], [62, 50, 34, 70]] : [[64, 48, 64, 78], [56, 78, 56, 114], [72, 78, 72, 114], [50, 48, 46, 80], [78, 48, 82, 80]]; for (const [a, b, d, e] of l) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke() } });
function signalM() {
  const g = grp(); add(g, cyl(.13, .17, 4.6, 12), TONE.iron, 0, 2.3); add(g, rbox(1.45, 2.8, .6, .2), '#2f3550', 0, 5); const o = { g }, mk = (go, c, y) => { const q = [manTex(go, c), manTex(go, '#39405a')], p = new T.Mesh(new T.PlaneGeometry(1.15, 1.15), q[1]); p.position.set(0, y, .32); g.add(p); return on => { p.material = q[on ? 0 : 1] } };
  const r = mk(0, '#ff5146', 5.65), w = mk(1, '#45ea7c', 4.35); o.set = (a, b) => { r(a); w(b) }; return o;
}
const zebraSign = g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 160, 160); g.fillStyle = '#3f7df0'; g.beginPath(); g.roundRect(0, 0, 160, 160, 26); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(80, 16); g.lineTo(146, 138); g.lineTo(14, 138); g.fill(); g.strokeStyle = g.fillStyle = '#2f3550'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(80, 58, 9, 0, 7); g.fill(); for (const l of [[80, 74, 78, 96], [78, 96, 94, 124], [78, 96, 62, 124], [79, 78, 98, 90], [79, 78, 62, 92]]) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke() } }; // 파란 횡단보도 표지판
openRoad = function () {
  const m = cameFrom({ sc: new T.Scene(), lum: [2.4, 2, [7, 16, 12], 16] }, -4.6, -150.6, '길은 언제나 조심조심 건너자!'), sc = m.sc; m.eye = [0, 1.75, 6.2, 0, 2.2, -6, 58]; m.cam = () => m.eye; meadow(sc, -17);
  add(sc, rbox(90, .08, 6.8, .02), TONE.road, 0, 0, 0, { flat: 1 }); for (const s of [-1, 1]) { add(sc, rbox(90, .24, 3.4, .08), '#f0e2c6', 0, .04, s * 5.1, { flat: 1 }); add(sc, rbox(90, .28, .3, .08), W, 0, .04, s * 3.5, { flat: 1 }) } for (let x = -42; x < 44; x += 3) if (Math.abs(x) > 3) add(sc, rbox(1.6, .02, .18, .01), '#fff4c4', x, .055, 0, { flat: 1 }); for (let i = -2; i < 3; i++) add(sc, rbox(.62, .02, 6.2, .01), W, i * 1.05, .06, 0, { flat: 1 });
  for (const [x, w, r] of [[-12, '#d3f1ff', '#58a6ff'], [12, '#ffe9a8', '#ff7a59'], [-23, '#ffe1ef', '#a877ee'], [23, '#d9f7d0', '#3fae67']]) { const h = makeHouse({ wall: w, roof: r, name: '', door: '#3f7df0' }); bake([h], stillMat); h.position.set(x, 0, -11); sc.add(h) }
  const sg = signalM(); sg.g.position.set(-2.9, 0, -4.1); sc.add(sg.g); const pole = grp(sc, 1.5, 0, 3.5); add(pole, cyl(.07, .09, 2, 10), TONE.iron, 0, 1); add(pole, rbox(.5, .62, .24, .08), '#ffd93b', 0, 1.62, .02); const knob = add(pole, cyl(.15, .15, .12, 18), '#ff5a48', 0, 1.62, .18, { r: [1.57, 0, 0] });
  const zs = grp(sc, -2.9, 0, -4.1); add(zs, cyl(.09, .12, 3.4, 10), '#5b6180', 0, 1.7); { const p = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), flatTex(160, 160, zebraSign)); p.position.set(0, 3.9, .1); zs.add(p); add(zs, rbox(1.85, 1.85, .12, .1), W, 0, 3.9, 0) }
  const ballM = grp(sc); add(ballM, ball(.42, 20), '#ff5a48'); add(ballM, torus(.42, .05), W, 0, 0, 0, { r: [1.2, .3, 0] });
  let home = null, cars = [], st = 'red', t = 0, ph = 'x', yaw = 0, seen = [0, 0], z = 6.2, hold = 0, push = 0, spawn = [0, 0], lx = 0, told = 0, to = null, cols = ['#ff4b3e', '#3f9df5', '#ffc52e', '#5ccf76', '#ffffff', '#a877ee'];
  const sig = () => L.lv < 4, L = lesson(m, 'road', '길 건너기', lv => {
    to = RDTO[(L.q - 1 + (m.r0 ??= Math.random() * 4 | 0)) % 4]; if (home) sc.remove(home); home = makeHouse({ wall: to[2], roof: to[3], name: to[1], door: '#3f7df0' }); bake([home], stillMat); home.position.set(0, 0, -11.4); sc.add(home);
    z = 6.2; yaw = 0; seen = [0, 0]; hold = push = told = 0; kid.g.visible = false; m.cut = 1; m.sp = 0; sg.g.visible = pole.visible = sig(); zs.visible = !sig(); ballM.visible = lv === 5; ballM.position.set(-.7, .45, 3.1); st = sig() ? lv === 3 ? 'blink' : 'red' : 'none'; t = lv === 3 ? 99 : 0; for (const c of cars) sc.remove(c.o.g); cars = []; for (const q of [-1, 1]) for (const a of [9, 19]) car(q, -q * a); ph = sig() && lv !== 3 ? 'push' : lv === 3 ? 'blink' : 'look'; bar(); eyes2();
    L.ask(lv === 5 ? '공이 찻길로 굴러갔어! 뛰어가면 안 돼! 먼저 멈추고 왼쪽, 오른쪽을 보자!' : lv === 4 ? '신호등이 없는 길이야! 왼쪽, 오른쪽을 먼저 보자!' : lv === 3 ? '초록불이 깜빡깜빡해! 지금 건너도 될까?' : to[0] + ' 노란 단추를 눌러 보자!'); L.wait(lv < 3 ? 3.4 : 4.4, () => ph === 'push' || ph === 'look' ? hintNow() : 0);
  }, 4);
  const need = () => L.lv > 1, bar = () => L.bar((L.lv === 3 && ph === 'blink' ? dyBtn('stay', ico('waitr'), '#fff3c4', '', '기다리기') : '') + dyBtn('go', ico('handup'), '#dff5d8', ok() ? 'want' : '', '손 들고 건너기')), ok = () => ph === 'walk' || (ph === 'go' && safe());
  const eyes2 = () => L.show(need() && ph !== 'walk' ? `${[0, 1].map(i => `<svg class="dyar" viewBox="0 0 48 48" aria-hidden="true"${i ? ' style="scale:-1 1"' : ''}><path d="M44 24H8M22 8L6 24l16 16" fill="none" stroke="${seen[i] ? '#3fae67' : '#ff7a59'}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`).join('')}` : ''), looked = () => !need() || (seen[0] && seen[1]);
  const safe = () => sig() ? st === 'green' : !cars.some(c => { const d = -c.x * c.d; return d > -3 && d < 17 && c.v > .4 });
  // 가까운 줄의 차는 왼쪽에서, 먼 줄의 차는 오른쪽에서 온다
  function car(d, x) { const o = Math.random() < .2 ? makeTruck(pick(['#58a6ff', '#ff8a2e'])) : makeCar(pick(cols)); bakeRide(o); o.g.rotation.y = d * Math.PI / 2; o.g.position.set(x, 0, d * 1.75); sc.add(o.g); cars.push({ o, d, x, v: 7 }) }
  const halt = () => ph === 'walk' || ph === 'end' || st === 'green' || st === 'blink' || (!sig() && ph === 'go');
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, Math.PI, 0); kid.pose = 'stand'; L.begin() }; const stop0 = m.stop; m.stop = () => { kid.g.visible = true; m.sp = 0; if (L.over && RZ) RZ.t = 16; stop0() }; m.again1 = () => { m.cut = 1 };
  m.how = () => ph === 'push' ? [[1.5, 1.62, 3.7]] : ph === 'look' ? seen[0] ? [[2.4, 1.6, -2], [0, 1.6, -2], [-2.6, 1.6, -2]] : [[-2.4, 1.6, -2], [0, 1.6, -2], [2.6, 1.6, -2]] : ok() ? [barBtn('[data-dy=go]')] : null;
  m.down = () => { lx = ptr.x; L.idle = 0; if (ph === 'push' && near2(1.5, 1.62, 3.7) < .42) { ph = 'wait'; t = 0; jelly(pole); knob.position.z = .13; snd.tap(); tone(1180, 1180, 0, .12, 'sine', .12); L.ask('빨간불이야! 멈춰서 기다리자!'); setTimeout(() => knob.position.z = .18, 250) } };
  m.move = () => { if (ph === 'walk' || ph === 'end' || ph === 'push') return; yaw = clamp(yaw + (ptr.x - lx) * 1.5, -1.25, 1.25); lx = ptr.x; const i = yaw > .62 ? 0 : yaw < -.62 ? 1 : -1; if (i >= 0 && !seen[i] && need()) { seen[i] = 1; snd.star(); eyes2(); say(i ? '오른쪽을 봤어!' : '왼쪽을 봤어!'); if (looked()) L.wait(1.3, lookDone); else L.wait(1.5, () => { if (ph !== 'walk' && !looked()) talk(i ? '이제 왼쪽도 보자!' : '이제 오른쪽도 보자!') }) } };
  const lookDone = () => { if (!L.on) return; if (ph === 'look') { ph = 'go'; bar(); told = 0; if (!safe()) L.ask('차가 멈출 때까지 기다리자!') } };
  const tryGo = () => {
    if (!L.on || ph === 'end') return false; if (ph === 'walk') return true; L.idle = 0;
    if (ph === 'push') { L.oops('빨간불이야! 먼저 노란 단추를 눌러 보자!'); hintNow(); return false } if (ph === 'blink') { L.oops('깜빡이면 곧 빨간불이 돼! 다음 초록불에 건너자!'); waitRed(); return false } if (sig() && st !== 'green') { L.oops('빨간불이야! 아직 건너면 안 돼!'); return false }
    if (!looked()) { L.oops('건너기 전에 왼쪽, 오른쪽을 보자!'); hintNow(); return false } if (!safe()) { L.oops('차가 아직 오고 있어! 멈출 때까지 기다리자!'); return false }
    ph = 'walk'; L.line = ''; eyes2(); bar(); kid.g.visible = true; kid.pose = 'cross'; kid.g.rotation.y = Math.PI; snd.star(); talk('손을 번쩍 들고 건너자!'); return true;
  };
  const waitRed = () => { ph = 'wait'; t = 0; st = 'red'; bar() };
  m.hold = v => { if (v) { if (tryGo()) hold = 1 } else hold = 0 }; m.pick = k => { if (k === 'go' && tryGo()) push = Math.max(push, .9); if (k === 'stay' && ph === 'blink') { snd.star(); waitRed(); L.ask('맞아! 다음 초록불을 기다리자!') } };
  m.step = dt => {
    L.step(dt); t += dt; push = Math.max(0, push - dt);
    if (ph === 'wait') { if (st === 'red' && t > 4.2) { st = 'green'; t = 0; [0, .2].forEach(q => tone(1180, 1180, q, .12, 'sine', .1)); ph = 'go'; bar(); L.ask(looked() ? '초록불이야! 손 들고 건너기를 꾹 눌러!' : '초록불이야! 건너기 전에 왼쪽, 오른쪽을 보자!'); if (!looked()) L.wait(2.5, () => !looked() && hintNow()) } }
    if (!sig() && ph === 'go' && !told && safe()) { told = 1; bar(); L.ask('차가 멈췄어! 손 들고 건너기를 꾹 눌러!') }
    sg.set(st === 'red', st === 'green' || (st === 'blink' && Math.sin(now * 9) > 0)); if (st === 'green' && ph !== 'end' && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) tone(1180, 1180, 0, .07, 'sine', .03);
    // 차: 사람이 건널 때와 빨간불일 때(차에게) 멈춤 줄 앞에 선다
    for (const d of [-1, 1]) { const i = (d + 1) / 2; if ((spawn[i] -= dt) < 0) { spawn[i] = rnd(2.6, 4.6); if (!cars.some(c => c.d === d && c.x * d < -24)) car(d, -d * 32) } } const H0 = halt();
    for (const c of [...cars]) { const gap = (-c.d * 5.4 - c.x) * c.d, lead = cars.filter(q => q !== c && q.d === c.d && (q.x - c.x) * c.d > 0).reduce((a, q) => Math.min(a, (q.x - c.x) * c.d), 99); let v = 7.5; if (H0 && gap > -1) v = Math.min(v, Math.max(0, gap * 1.3)); v = Math.min(v, Math.max(0, (lead - 6) * 1.5)); c.v = v < c.v ? Math.max(v, c.v - dt * 16) : lerp(c.v, v, Math.min(1, dt * 1.6)); if (c.v < .05) c.v = 0; c.x += c.d * c.v * dt; c.o.g.position.x = c.x; c.o.step(dt, c.v); if (c.x * c.d > 36) { sc.remove(c.o.g); cars.splice(cars.indexOf(c), 1) } }
    if (ballM.visible && ph !== 'end') { const b = ballM.position; b.z = lerp(b.z, -4.3, Math.min(1, dt * .55)); ballM.rotation.x = b.z * 2.2 }
    if (ph === 'walk') {
      const on = hold || push > 0; m.sp = on ? 3.2 : 0; if (on) { z -= dt * 2.5; L.idle = 0 } else if ((L.idle += dt) > 3.5) { L.idle = 0; talk('멈추지 말고 끝까지 건너자! 꾹 누르고 있어!') } kid.g.position.set(0, z > 3.4 || z < -3.4 ? .16 : .06, z); m.eye = [-4.4, 4.1, z + 8.2, 0, 1.5, z - 2.2, 44];
      if (z < -5) { ph = 'end'; m.sp = 0; hold = 0; L.bar(); kid.g.rotation.y = .3; m.eye = [1.6, 2.7, 1.8, .2, 1.7, -6, 48]; for (const c of cars) c.v = Math.max(c.v, .1); burst(sc, 0, 2.6, -5, undefined, 26, 6, 6); if (ballM.visible) { ballM.position.set(.7, .6, -4.6); L.right('공이 굴러갈 때', '안전하게 건너서 공을 찾았다!', 3.4) } else L.right(['', '신호등', '양쪽 살피기', '깜빡이는 불', '신호등 없는 길'][L.lv], '안전하게 건넜다! 정말 멋져!', 3.4); setTimeout(() => { if (MINI === m && ph === 'end' && sig()) { st = 'red' } }, 1500) }
    } else if (ph !== 'end') { if (pid === null) yaw = lerp(yaw, 0, Math.min(1, dt * 1.6)); m.eye = [-Math.sin(yaw) * .2, 1.75, 6.2, -Math.sin(yaw) * 10, 1.95, 6.2 - Math.cos(yaw) * 10, 58] }
  };
  m.peek = () => ({ ph, st, z, seen, safe: safe(), lv: L.lv, q: L.q, over: L.over }); m.air = 'road'; openMini(m);
};
addEventListener('pointerdown', e => { if (e.target.closest?.('[data-dy=go]')) MINI?.hold?.(1) }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => MINI?.hold?.(0));

/* ================= 2. 하루 시계 =================
   바늘을 돌리면 창밖의 해와 달이 움직이고, 맞추면 그 시간에 하는 일을 한다 */
const HRS = ['열두', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'], MNT = { 10: '십 분', 20: '이십 분', 30: '반', 40: '사십 분', 50: '오십 분' };
const timeW = (h, mi = 0) => `${HRS[h % 12]} 시${mi ? ' ' + MNT[mi] : ''}`;
const DAYS = [[7, '아침', '일어날 시간이야!', 'wake'], [8, '아침', '아침밥 먹을 시간이야!', 'eat'], [9, '아침', '유치원에 갈 시간이야!', 'bag'], [12, '낮', '점심 먹을 시간이야!', 'eat'], [15, '낮', '간식 먹을 시간이야!', 'snack'], [16, '낮', '밖에서 놀 시간이야!', 'play'], [18, '저녁', '저녁밥 먹을 시간이야!', 'eat'], [19, '저녁', '목욕할 시간이야!', 'bath'], [21, '밤', '코 잘 시간이야!', 'sleep']];
const daySay = (d, mi) => `${d[1]} ${timeW(d[0], mi)}! ${d[2]}`, clockFace = () => flatTex(512, 512, c => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { const a = i * .10472, r = i % 5 ? 236 : 226; c.strokeStyle = i % 5 ? '#c9d0e4' : '#3f7df0'; c.lineWidth = i % 5 ? 3 : 8; c.beginPath(); c.moveTo(256 + Math.sin(a) * r, 256 - Math.cos(a) * r); c.lineTo(256 + Math.sin(a) * 246, 256 - Math.cos(a) * 246); c.stroke() } c.fillStyle = '#2f3550'; c.font = '68px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i < 13; i++) c.fillText(i, 256 + Math.sin(i * .5236) * 186, 262 - Math.cos(i * .5236) * 186) });
const clockM = () => mk(g => { add(g, cyl(1.5, 1.5, .3, 36), '#ff7a59', 0, 1.5, 0, { r: [1.57, 0, 0] }); add(g, cyl(1.28, 1.28, .32, 36), '#fffdf6', 0, 1.5, .02, { r: [1.57, 0, 0] }); for (let i = 0; i < 12; i++) add(g, ball(.08, 8), '#3f7df0', Math.sin(i * .5236) * 1.05, 1.5 + Math.cos(i * .5236) * 1.05, .2, { flat: 1 }); add(g, rbox(.2, .75, .1, .05), '#ff5a48', -.25, 1.72, .24, { r: [0, 0, .9] }); add(g, rbox(.14, 1, .1, .05), '#2f3550', 0, 1.95, .24); for (const s of [-1, 1]) add(g, ball(.4, 14), '#ffd93b', s * .95, 2.85, 0, { s: [1, .8, .8] }) });
openDay = function () {
  const m = cameFrom({ sc: new T.Scene(), cam: funCam(15.4, 3.7, 3, 13.5, 36), lum: [2.4, 1.6, [4, 12, 11], 12] }, 7, -132.8, '시계를 보면 몇 시인지 알 수 있어!'), sc = m.sc; funRoom(sc, '#fff0cf', ['#e2b27d', 'wood'], '#fff7e2'); const X = -3.7, Y = 3.55, RR = 2.75;
  const ck = grp(sc, X, Y, -.4); add(ck, cyl(RR + .3, RR + .3, .4, 60), '#ff7a59', 0, 0, 0, { r: [1.57, 0, 0] }); { const f = new T.Mesh(new T.CircleGeometry(RR, 60), clockFace()); f.position.z = .22; f.userData.still3 = 1; ck.add(f) } for (const s of [-1, 1]) add(ck, ball(.62, 20), '#ffd93b', s * 1.9, RR + .25, -.1, { s: [1, .8, .7] });
  const hand = (w, l, c, q) => { const p = grp(ck, 0, 0, q); add(p, rbox(w, l, .1, .04), c, 0, l / 2 - .2, 0, { flat: 1 }); add(p, cyl(.02, w * 1.15, .5, 3), c, 0, l - .1, 0, { flat: 1, s: [1, 1, .3] }); return p }, hh = hand(.36, 1.25, '#ff5a48', .34), mh = hand(.24, 1.8, '#3f6be0', .48); add(ck, ball(.2, 14), '#ffd93b', 0, 0, .56, { flat: 1 });
  // 오른쪽: 창문과 하루 무대
  const win = grp(sc, 4.1, 5.35, -4.3), skyM = new T.MeshBasicMaterial({ color: '#8fd8ff' }); add(win, rbox(5.4, 3.1, .2, .1), W); { const p = new T.Mesh(new T.PlaneGeometry(5, 2.7), skyM); p.position.z = .12; win.add(p) } const sun = grp(win, 0, 0, .16), moon = grp(win, 0, 0, .16); add(sun, new T.CircleGeometry(.5, 30), new T.MeshBasicMaterial({ color: '#ffd02e' })); add(moon, new T.CircleGeometry(.45, 30), new T.MeshBasicMaterial({ color: '#fff6c9' })); const stm = grp(win, 0, 0, .14); for (const [x, y] of [[-2, .8], [-1.1, .2], [.2, 1], [1.2, .5], [2, .9], [-1.7, -.5], [1.7, -.3]]) add(stm, starGeo(.11, .02), new T.MeshBasicMaterial({ color: '#fff3a8' }), x, y, 0, { r: [0, 1.57, 0] });
  add(win, rbox(.1, 2.7, .1, .03), W, 0, 0, .22); add(win, rbox(5.6, .2, .6, .08), '#ffd9a8', 0, -1.6, .2); add(sc, cyl(3, 3, .12, 48), '#ffb3c8', 4.1, .06, 0, { flat: 1 }); add(sc, cyl(2.7, 2.7, .13, 48), '#ffd4e0', 4.1, .07, 0, { flat: 1 }); const set = grp(sc, 4.1, .13, 0);
  let t = 7, want = 7, held = 0, last = 0, tk = 0, d = null, mi = 0, lock = 1, show = '', t0 = 0, opts = []; const SKY = [[0, '#1b2452'], [5, '#2c3a78'], [6.5, '#ffb98a'], [8, '#8fd8ff'], [16.5, '#8fd8ff'], [18.3, '#ff9f6b'], [20, '#2c3a78'], [24, '#1b2452']], cA = new T.Color(), cB = new T.Color();
  const wrap = a => ((a % 12) + 18) % 12 - 6, h24 = () => ((d[0] + mi / 60 + wrap(t - want)) + 24) % 24, spot = (k, r = 1.6) => [X + Math.sin(k * .5236) * r, Y + Math.cos(k * .5236) * r, .2], fing = () => { const [x, y] = onPlane(.1); return Math.atan2(x - X, y - Y) / .5236 };
  const act = k => {
    set.clear(); show = k; kid.g.rotation.set(0, 0, 0); kid.g.position.set(4.1, .13, .4); kid.g.visible = true; sc.add(kid.g); kid.g.scale.setScalar(1.25); kid.pose = 'stand'; t0 = now; const tbl = f => { const g = grp(set, 0, 0, 1.15); add(g, rbox(2.6, .16, 1.1, .07), '#e0a566', 0, 1, 0); for (const s of [-1, 1]) add(g, rbox(.16, 1, .9, .05), '#c98a4e', s * 1.1, .5, 0); const q = grp(g, 0, 1.08, 0); q.scale.setScalar(.62); f(q) };
    if (k === 'eat') { tbl(q => { const a = grp(q, -.9); FOOD.rice[1](a); const b = grp(q, .9); FOOD[pick(['fish', 'egg'])][1](b) }); kid.pose = 'sit'; kid.g.position.set(4.1, .45, 0) } if (k === 'snack') { tbl(q => { const a = grp(q, -.9); FOOD.banana[1](a); const b = grp(q, .9); FOOD.milk[1](b) }); kid.pose = 'sit'; kid.g.position.set(4.1, .45, 0) }
    if (k === 'wake' || k === 'sleep') { const b = makeFurn('bed', FCOL[5]); b.rotation.y = 1.57; b.scale.setScalar(.95); set.add(b); if (k === 'sleep') { kid.g.position.set(2.5, 1.35, 0); kid.g.rotation.set(-1.57, 0, -1.57, 'XYZ'); kid.g.rotation.set(0, 1.57, 0); kid.g.rotateX(-1.57); kid.pose = 'sleep' } else { kid.g.position.set(4.3, 1, 0); kid.pose = 'cheer' } }
    if (k === 'bag') { const b = grp(set, 1.5, 0, .3); add(b, rbox(.9, 1, .5, .2), '#ffc52e', 0, .55, 0); add(b, rbox(.6, .4, .2, .08), '#ff8a2e', 0, .38, .28); kid.wear({ ...S.wear, acc: 'bag' }); kid.pose = 'wave'; b.visible = false }
    if (k === 'bath') { const b = makeFurn('bath', FCOL[7] || FCOL[0]); set.add(b); b.position.z = .5; kid.g.position.set(4, .75, .3); kid.pose = 'cheer' } if (k === 'play') { const b = m.toy = grp(set, 1.3, .5, .9); add(b, ball(.45, 20), '#ff5a48'); add(b, torus(.45, .05), W, 0, 0, 0, { r: [1.2, .3, 0] }); kid.pose = 'cheer' }
  };
  const idleAct = () => { set.clear(); show = ''; kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1.25); kid.g.rotation.set(0, -.35, 0); kid.g.position.set(4.1, .13, .6); kid.pose = 'stand' };
  const L = lesson(m, 'clock', '하루 시계', lv => {
    d = stItem('clock', DAYS, x => `${timeW(x[0])}`); mi = lv === 4 ? 30 : lv === 5 || lv === 6 ? pick([10, 20, 30, 40, 50]) : 0; want = (d[0] % 12) + mi / 60; lock = lv === 1; idleAct(); L.bar(); L.show(); held = 0;
    if (lv === 3 || lv === 6) { t = want; const a = [d[0] % 12, mi], l = [a]; while (l.length < 3) { const x = [(a[0] + (lv === 3 || Math.random() < .5 ? 1 + Math.random() * 10 | 0 : 0)) % 12, lv === 3 ? 0 : pick([10, 20, 30, 40, 50])]; if (!l.some(q => q + '' === x + '')) l.push(x) } opts = shuf(l); L.bar(opts.map(x => dyBtn(x.join('_'), `<span>${x[0] || 12}${x[1] ? ':' + x[1] : '시'}</span>`, '#fff3c4', 'nm wd', timeW(...x))).join('')); return L.ask(lv === 3 ? '빨간 짧은 바늘이 가리키는 숫자를 봐! 지금 몇 시일까?' : '지금 몇 시 몇 분일까?') }
    t = lv === 1 ? ((want + pick([-3, -2, 2, 3, 4])) % 12 + 12) % 12 : ((want - (lv === 2 ? pick([1, 2]) : lv === 4 ? pick([.5, 1]) : pick([1 / 6, 1 / 3, .5]))) % 12 + 12) % 12; L.show(`<b>${(d[0] % 12) || 12}${mi ? ':' + mi : '시'}</b>`);
    L.ask(daySay(d, mi) + (lv === 1 ? ' 빨간 바늘을 돌려 보자!' : ' 파란 긴 바늘을 돌려 보자!')); L.wait(4.5, () => L.on && !held && hintNow());
  });
  m.start = () => { m.says = null; L.begin() };
  m.how = () => { if (!L.on || L.lv === 3 || L.lv === 6) return null; const e = wrap(want - t); return lock ? [0, .33, .66, 1].map(k => spot(t + e * k, 1.1)) : [0, .25, .5, .75, 1].map(k => spot((t % 1) * 12 + clamp(e, -.9, .9) * 12 * k, 1.9)) };
  m.down = () => { if (!L.on || L.lv === 3 || L.lv === 6) return; const [x, y] = onPlane(.1); if (Math.hypot(x - X, y - Y) > RR + .9) return; held = 1; last = fing(); L.idle = 0; snd.tap() };
  m.move = () => { if (!held) return; const f = fing(), e = wrap(f - last); last = f; t = (((t + (lock ? e : e / 12)) % 12) + 12) % 12; tk += Math.abs(e); if (tk > (lock ? .25 : 1)) { tk = 0; tone(1500, 1200, 0, .03, 'square', .05) } L.idle = 0 };
  const win1 = () => { t = want; const dy = d, x = mi; L.show(`<b class="qy">${(d[0] % 12) || 12}${mi ? ':' + mi : '시'}</b>`); jelly(ck, 1.4); [0, .35].forEach(q => tone(1046, 1040, q, .5, 'triangle', .14)); act(d[3]); const wr = kid.pose; L.right(timeW(d[0]), `맞았어! ${timeW(dy[0], x)}!`, 4.2); kid.pose = wr; kid.feel(d[3] === 'eat' || d[3] === 'snack' ? 'yum' : d[3] === 'sleep' ? 'sleep' : 'joy', 4) };
  const drop = () => { held = 0; const u = lock || L.lv === 2 ? 1 : L.lv === 4 ? .5 : 1 / 6, r = Math.round(t / u) * u; if (Math.abs(wrap(want - t)) < (lock ? .5 : L.lv === 2 ? .14 : .07)) return win1(); if (lock) t = r % 12; if (Math.abs(wrap(want - t)) > (lock ? 0 : 1.2)) L.oops('조금 더 돌려 볼까?'); else say('조금만 더!'); if (L.miss >= 2) hintNow() };
  m.pick = (k, el) => { if (!L.on || k.indexOf('_') < 0) return; const [h, n] = k.split('_').map(Number); if (h === d[0] % 12 && n === mi) { L.bar(); return win1() } el.disabled = true; el.classList.add('did'); L.oops(timeW(h, n) + '! 바늘을 다시 잘 봐!'); if (L.miss >= 2) $('minibar').querySelector(`[data-dy="${d[0] % 12}_${mi}"]`)?.classList.add('want') };
  m.step = dt => {
    L.step(dt); if (held && pid === null) drop(); hh.rotation.z = -t * .5236; mh.rotation.z = lock ? 0 : -(t % 1) * 6.2832; (lock ? hh : mh).scale.setScalar(held ? 1.1 : L.on && L.lv !== 3 && L.lv !== 6 ? 1 + Math.sin(now * 5) * .035 : 1);
    if (d) { const h = h24(); let i = 0; while (SKY[i + 1][0] < h) i++; skyM.color.lerpColors(cA.set(SKY[i][1]), cB.set(SKY[i + 1][1]), (h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])); const a = (h - 6) / 12 * Math.PI, b = (h - 18 + (h < 12 ? 24 : 0)) / 12 * Math.PI; sun.visible = h > 6 && h < 18.8; moon.visible = h >= 18.8 || h <= 6; stm.visible = h > 19.3 || h < 5.3; sun.position.set(-Math.cos(a) * 2, Math.sin(a) * 1.5 - .75, .16); moon.position.set(-Math.cos(b) * 2, Math.sin(b) * 1.4 - .7, .16) }
    const e = now - t0; if (show === 'play' && m.toy) { m.toy.position.y = .5 + Math.abs(Math.sin(e * 4)) * 1.3; m.toy.rotation.x = e * 4 } if (show === 'bag') kid.g.position.x = 4.1 + Math.sin(e * 1.6) * .9; if (show === 'bath' && Math.random() < .08) burst(sc, 4 + rnd(-1, 1), 2, 1, ['#dff5ff', '#fff'], 3, 3, 3); m.sp = show === 'bag' ? 2 : 0;
  };
  m.peek = () => ({ t, want, lv: L.lv, q: L.q, over: L.over, on: L.on, lock, d }); openMini(m);
};

/* ================= 3. 분리수거 =================
   하나씩 손으로 집어서 알맞은 통에 넣는다. 라벨은 문질러 떼고, 상자와 캔은 눌러서 납작하게 한다 */
const BINS = {
  paper: ['종이', '#4b8df0', (c) => { c.fillRect(38, 22, 52, 84); c.fillStyle = '#4b8df0'; for (let i = 0; i < 4; i++) c.fillRect(48, 38 + i * 16, 32, 6) }, '종이 통에 넣어 보자!'],
  plastic: ['플라스틱', '#ff9a2e', c => { c.fillRect(54, 14, 20, 12); c.beginPath(); c.moveTo(54, 30); c.lineTo(74, 30); c.lineTo(88, 50); c.lineTo(88, 112); c.lineTo(40, 112); c.lineTo(40, 50); c.fill(); c.fillStyle = '#ff9a2e'; c.fillRect(40, 64, 48, 22) }, '플라스틱 통에 넣어 보자!'],
  can: ['캔', '#8a94ad', c => { c.beginPath(); c.roundRect(40, 22, 48, 86, 10); c.fill(); c.fillStyle = '#8a94ad'; c.fillRect(40, 36, 48, 5); c.fillRect(40, 90, 48, 5); c.beginPath(); c.arc(64, 64, 12, 0, 7); c.fill() }, '캔 통에 넣어 보자!'],
  glass: ['유리', '#35b27a', c => { c.fillRect(56, 12, 16, 34); c.beginPath(); c.roundRect(42, 44, 44, 68, 12); c.fill(); c.fillStyle = '#35b27a'; c.fillRect(50, 56, 7, 40) }, '유리 통에 넣어 보자!'],
  trash: ['일반 쓰레기', '#6b6076', c => { c.beginPath(); c.moveTo(64, 20); c.quadraticCurveTo(46, 30, 54, 42); c.quadraticCurveTo(24, 70, 34, 110); c.lineTo(94, 110); c.quadraticCurveTo(104, 70, 74, 42); c.quadraticCurveTo(82, 30, 64, 20); c.fill() }, '일반 쓰레기 통에 넣어 보자!']
};
const clearM = c => mat(c, { transparent: true, opacity: .62, roughness: .12 });
// [이름, 통, 모양, 미리 할 일]
const TRASH = {
  news: ['신문지', 'paper', g => { for (let i = 0; i < 3; i++) add(g, rbox(1.5, .09, 1.1, .03), i % 2 ? '#dcd8cc' : '#f3f0e6', i * .04, .1 + i * .1, i * .03); for (const [x, z, w] of [[-.35, -.3, .55], [.35, -.1, .5], [-.35, .1, .55], [.35, .28, .5]]) add(g, rbox(w, .02, .1, .01), '#8b8f9e', x, .36, z, { flat: 1 }); add(g, rbox(1.1, .02, .16, .01), '#2f3550', 0, .36, -.42, { flat: 1 }) }],
  box: ['종이 상자', 'paper', g => { add(g, rbox(1.4, 1.1, 1.1, .04), '#c9955c', 0, .55); add(g, rbox(.24, 1.12, 1.12, .02), '#e8c48d', 0, .56, 0); for (const s of [-1, 1]) add(g, rbox(.66, .05, 1, .02), '#b98148', s * .78, 1.28, 0, { r: [0, 0, s * .5] }) }, 'fold'],
  note: ['다 쓴 공책', 'paper', g => { add(g, rbox(1, .2, 1.35, .04), '#fff', .04, .14); add(g, rbox(1.06, .05, 1.4, .02), '#ff7a9c', 0, .26); add(g, rbox(.6, .03, .3, .01), W, .05, .3, -.25, { flat: 1 }); for (let i = 0; i < 6; i++) add(g, torus(.08, .02), '#8b93b8', -.5, .18, -.5 + i * .2, { r: [0, 0, 0] }) }],
  roll: ['휴지 심', 'paper', g => { add(g, G('tprl', () => new T.CylinderGeometry(.36, .36, 1.2, 26, 1, true)), mat('#c9a173', { side: 2 }), 0, .6); add(g, torus(.36, .03), '#b58c5e', 0, 1.2, 0, { r: [1.57, 0, 0] }) }],
  pet: ['물병', 'plastic', g => { add(g, cyl(.42, .42, 1.05, 24), clearM('#a8dcf7'), 0, .55); add(g, cyl(.16, .42, .4, 24), clearM('#a8dcf7'), 0, 1.27); add(g, cyl(.17, .17, .2, 16), '#3f7df0', 0, 1.56); const l = g.userData.lab = grp(g, 0, .62, 0); add(l, cyl(.435, .435, .46, 24), '#ff5a80'); add(l, cyl(.44, .44, .1, 24), W) }, 'peel'],
  yog: ['요구르트 통', 'plastic', g => { add(g, cyl(.33, .3, .5, 22), '#fff0d8', 0, .27); add(g, cyl(.26, .33, .14, 22), '#fff0d8', 0, .58); add(g, cyl(.33, .33, .36, 22), '#fff0d8', 0, .83); add(g, cyl(.335, .31, .24, 22), '#ff8a3d', 0, .3) }],
  sham: ['샴푸 통', 'plastic', g => { add(g, rbox(.85, 1.15, .5, .18), '#b98af0', 0, .6); add(g, cyl(.14, .18, .24, 14), W, 0, 1.28); add(g, rbox(.44, .14, .22, .06), W, .1, 1.46); add(g, ball(.2, 14), '#fff', 0, .6, .2, { s: [1, 1, .5] }) }],
  cup: ['플라스틱 컵', 'plastic', g => { add(g, cyl(.48, .34, 1, 26), clearM('#ffd0dd'), 0, .52); add(g, torus(.48, .04), W, 0, 1.02, 0, { r: [1.57, 0, 0] }) }],
  cola: ['음료수 캔', 'can', g => { add(g, cyl(.38, .38, 1, 28), '#ff4b3e', 0, .55); for (const y of [.05, 1.05]) add(g, cyl(.33, .36, .08, 28), '#dfe4f5', 0, y); add(g, cyl(.385, .385, .22, 28), W, 0, .58); add(g, torus(.1, .025), '#9aa3bd', 0, 1.11, .08, { r: [1.57, 0, 0] }) }, 'crush'],
  tuna: ['통조림 캔', 'can', g => { add(g, cyl(.6, .6, .5, 32), '#c9d0e0', 0, .27); add(g, cyl(.61, .61, .28, 32), '#3f9df5', 0, .27); add(g, torus(.56, .04), '#eef1f8', 0, .52, 0, { r: [1.57, 0, 0] }); add(g, ball(.2, 14), '#ffd93b', 0, .28, .52, { s: [1.4, .7, .4] }) }],
  spray: ['콩 통조림', 'can', g => { add(g, cyl(.44, .44, .95, 30), '#dfe4f0', 0, .5); add(g, cyl(.45, .45, .62, 30), '#5ccf76', 0, .5); add(g, torus(.42, .035), '#f3f5fb', 0, .98, 0, { r: [1.57, 0, 0] }); for (const x of [-.14, .12]) add(g, ball(.13, 12), '#e8f7c9', x, .5, .4, { s: [1, 1, .5] }) }],
  jar: ['유리병', 'glass', g => { add(g, cyl(.48, .48, .95, 28), clearM('#c5f2de'), 0, .5); add(g, cyl(.4, .48, .14, 28), clearM('#c5f2de'), 0, 1.04); add(g, torus(.4, .05), clearM('#9fe3c5'), 0, 1.13, 0, { r: [1.57, 0, 0] }) }],
  juice: ['초록 유리병', 'glass', g => { add(g, cyl(.36, .36, .95, 26), clearM('#4fbf7f'), 0, .5); add(g, cyl(.13, .36, .36, 26), clearM('#4fbf7f'), 0, 1.14); add(g, cyl(.13, .13, .36, 18), clearM('#4fbf7f'), 0, 1.48); add(g, torus(.14, .035), '#3aa368', 0, 1.62, 0, { r: [1.57, 0, 0] }) }],
  tiss: ['코 푼 휴지', 'trash', g => { for (const [x, y, z, r] of [[0, .35, 0, .38], [.3, .25, .1, .26], [-.28, .27, .05, .28], [.05, .55, -.1, .25], [0, .25, .28, .24]]) add(g, G('ts' + r, () => new T.DodecahedronGeometry(r, 0)), '#fbfbff', x, y, z) }],
  tooth: ['헌 칫솔', 'trash', g => { add(g, rbox(1.6, .14, .2, .06), '#58a6ff', 0, .3); for (let i = 0; i < 5; i++) add(g, rbox(.08, .24, .17, .02), W, .42 + i * .1, .46, 0, { r: [0, 0, i % 2 ? .25 : -.2] }) }],
  cray: ['부러진 크레파스', 'trash', g => { for (const [x, r, c] of [[-.38, .3, '#ff5a48'], [.38, -.2, '#ff5a48']]) { const q = grp(g, x, .2, 0); q.rotation.set(0, r, 1.57); add(q, cyl(.14, .14, .6, 16), c); add(q, cyl(.145, .145, .3, 16), W) } add(g, cyl(.02, .14, .24, 14), '#ff5a48', -.84, .2, .14, { r: [0, 0, 1.57] }) }]
};
const binM = k => { const [, c, f] = BINS[k], g = grp(), o = { g, k, op: 0 }; add(g, rbox(2, 2, 1.7, .2), c, 0, 1.05); add(g, rbox(1.7, .1, 1.4, .05), '#2b2f40', 0, 2.05, 0, { flat: 1 }); add(g, rbox(2.1, .2, 1.8, .08), c, 0, .16); o.lid = grp(g, 0, 2.08, -.85); add(o.lid, rbox(2.15, .2, 1.85, .09), c, 0, .1, .88); add(o.lid, rbox(.6, .12, .14, .05), W, 0, .16, 1.84); const p = new T.Mesh(new T.PlaneGeometry(1.35, 1.35), flatTex(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = '#fff'; f(x) })); p.position.set(0, 1.1, .87); g.add(p); return o };
const MADE = { paper: ['공책', () => mk(TRASH.note[2])], plastic: ['장난감 차', () => makeFurn('cartoy', FCOL[1])], can: ['로봇', () => makeRobot('#58a6ff').g], glass: ['꽃병', () => mk(g => { TRASH.juice[2](g); add(g, cyl(.03, .03, .6, 6), '#3fae67', 0, 1.9); add(g, ball(.24, 12), '#ff86b5', 0, 2.25) })] };
openBin = function () {
  const m = cameFrom({ sc: new T.Scene(), cam: funCam(15.5, 5.6, 2.35, 14, 36), lum: [2.4, 1.9, [5, 14, 12], 13] }, 2.5, -189.6, '쓰레기는 언제나 나눠서 버리자!'), sc = m.sc; meadow(sc); add(sc, rbox(17, .1, 4, .05), '#cfd6e6', 0, 0, -2.3, { flat: 1 }); add(sc, cyl(1.3, 1.45, .5, 36), '#f4c987', 0, .25, 3); add(sc, cyl(1.3, 1.3, .08, 36), '#fff0d2', 0, .52, 3);
  let bins = [], it = null, prep = '', pn = 0, rub = 0, lx = 0, ly = 0, made = null; const Z = 1.4, used = new Set();
  const L = lesson(m, 'bin', '분리수거', lv => {
    const bk = Object.keys(BINS).slice(0, [2, 3, 4, 4, 5][lv - 1]); if (bins.map(b => b.k).join() !== bk.join()) { for (const b of bins) sc.remove(b.g); bins = bk.map((k, i) => { const b = binM(k); b.x = (i - (bk.length - 1) / 2) * (bk.length > 4 ? 2.75 : 3.1); b.g.position.set(b.x, .05, -2.2); sc.add(b.g); return b }) }
    if (made) { sc.remove(made); made = null } const l = Object.keys(TRASH).filter(k => bk.includes(TRASH[k][1]) && (lv !== 4 || TRASH[k][3]) && (lv !== 5 || L.q % 2 || TRASH[k][1] === 'trash')), k = stItem('bin', l, x => TRASH[x][0]), c = TRASH[k];
    it = { k, g: grp(sc), x: 0, y: .56, z: 3, mid: .5, c }; const sh = it.sh = grp(it.g); c[2](sh); sh.scale.setScalar(1.25); it.g.position.set(0, 5, 3); prep = lv > 3 && c[3] || ''; pn = rub = 0; it.fix = !!prep;
    L.ask(prep ? `${c[0]}! ` + { peel: '먼저 라벨을 쓱쓱 문질러서 떼자!', fold: '콕콕 눌러서 납작하게 접자!', crush: '콕콕 눌러서 찌그러뜨리자!' }[prep] : `${c[0]}! 어느 통에 넣을까?`); L.wait(L.q === 1 ? 3 : 5, () => L.on && it && !D.held && hintNow());
  }, 6), D = dragKit(m, L, {
    z: Z, list: () => it && !it.out ? [it] : [], lift: q => say(q.c[0] + '!'), drop: (q, x, y) => {
      const b = over(x, y); if (!b) return; if (b.k !== q.c[1]) { shakeIt(b.g); L.oops(`${BINS[b.k][0]} 통은 아니야! 다시 찾아보자!`); if (L.miss >= 2) { jelly(right().g, 2); L.ask(BINS[q.c[1]][3]); hintNow() } return }
      q.out = 1; L.line = ''; used.add(b.k); const p0 = q.g.position.clone(); L.go(.55, k => { q.g.position.set(lerp(p0.x, b.x, k), lerp(p0.y, 1.3, k) + Math.sin(k * 3.14) * 2.6, lerp(p0.z, -2.2, k)); q.g.rotation.z = k * 2; q.g.scale.setScalar(1 - k * .45) }, () => { sc.remove(q.g); it = null; dropFx(b.g); noise(0, .15, { paper: 1800, can: 4200, glass: 5200 }[b.k] || 1100, .2); if (b.k === 'can' || b.k === 'glass') tone(2100, 1900, 0, .2, 'triangle', .1); burst(sc, b.x, 2.6, -1.6, undefined, 20, 5, 7); L.right(q.c[0], `맞았어! ${BINS[b.k][0]}!`, 1.9) });
    }
  });
  const right = () => bins.find(b => b.k === it?.c[1]), over = (x, y) => { const [bx] = onPlaneAt(x, y, -1.2); return y > 1.1 || L.lv ? bins.find(b => Math.abs(b.x - bx) < 1.45 && y > .95) : null };
  // 끌고 있는 깊이에서 본 자리를 통이 있는 깊이의 자리로
  const onPlaneAt = (x, y, z) => { const c = cam.position, k = (z - c.z) / (Z - c.z); return [c.x + (x - c.x) * k, c.y + (y - c.y) * k] };
  const ready = () => { prep = ''; it.fix = 0; snd.star(); L.ask('잘했어! 이제 어느 통에 넣을까?'); L.wait(3.5, () => L.on && it && !D.held && hintNow()) };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1.15); kid.g.rotation.set(0, .6, 0); kid.g.position.set(-5.6, 0, 3); kid.pose = 'stand'; L.begin() };
  m.how = () => !L.on || !it ? null : prep === 'peel' ? [[-.5, 1.3, 3.4], [.6, 1.3, 3.4], [-.5, 1.1, 3.4]] : prep ? [[0, 1.6, 3.4]] : L.miss >= 2 || L.q === 1 ? [[0, 1.2, 3], [right().x * .7, 3, Z], [right().x, 2.4, -1]] : [[0, 1.2, 3], [0, 3, Z]];
  m.down = () => { lx = ptr.x; ly = ptr.y; if (prep && it && L.on) { if (near2(0, 1.2, 3) > .4) return; L.idle = 0; if (prep === 'peel') return; pn++; snd.tap(); noise(0, .1, prep === 'crush' ? 3600 : 900, .22); jelly(it.g, 1.4); it.sh.scale.y = 1.25 * (1 - pn * (prep === 'crush' ? .2 : .29)); it.sh.scale.x = it.sh.scale.z = 1.25 * (1 + pn * .05); if (pn >= 3) ready(); else say(NUMK[pn] + '!'); return } D.down() };
  m.move = () => { if (prep === 'peel' && it) { const d = Math.hypot((ptr.x - lx) * cam.aspect, ptr.y - ly); lx = ptr.x; ly = ptr.y; if (near2(0, 1.2, 3) > .45) return; rub += d; L.idle = 0; if (Math.random() < .3) noise(0, .05, 2400, .1); const l = it.sh.userData.lab || it.lab; if (l) { l.rotation.y = rub * 1.5; l.scale.setScalar(1 + Math.min(1, rub / 1.6) * .22) } if (rub > 1.7) { l?.parent.remove(l); burst(sc, 0, 1.8, 3.4, ['#ff5a80', '#ffffff'], 12, 5, 9); ready() } return } D.move() };
  // 다 나눠서 버리면 새 물건이 되어 통에서 튀어나온다
  m.fin = () => { const ks = [...used].filter(k => MADE[k]); made = grp(sc); bins.filter(b => ks.includes(b.k)).forEach((b, i) => { const o = fitG(MADE[b.k][1](), 1.7); o.position.set(b.x, 1, -2.2); o.visible = false; made.add(o); L.wait(1.6 + i * .5, () => { o.visible = true; b.show = 1; snd.pop(); L.go(.6, k => o.position.set(b.x, 1 + k * 1.5 + Math.sin(k * 3.14) * 1.4, -2.2 + k * .2), () => { o.spin = 1 }) }) }); L.wait(3.6, () => talk('나눠서 버린 것들이 새 물건으로 다시 태어났어!')) };
  m.again1 = () => { for (const b of bins) b.show = 0; used.clear() };
  m.step = dt => { L.step(dt); D.step(dt); const h = D.held, q = h && over(h.tx, h.ty + h.mid); for (const b of bins) { const w = b === q || b.show || (it?.out && it.c[1] === b.k) || (L.miss >= 2 && b === right()) ? 1 : 0; b.op = lerp(b.op, w, Math.min(1, dt * 10)); b.lid.rotation.x = -b.op * 1.25 } if (it && it.fix) it.g.position.lerp(v3.set(0, .56, 3), Math.min(1, dt * 7)); if (made) for (const o of made.children) if (o.spin) o.rotation.y += dt * 1.5 };
  m.peek = () => ({ k: it?.k, to: it?.c[1], prep, lv: L.lv, q: L.q, over: L.over, on: L.on, bins: bins.map(b => [b.k, b.x]) }); openMini(m);
};

/* ================= 4. 친구 마음 =================
   친구에게 일이 생기는 것을 보고 마음을 알아맞힌 다음, 눈물을 닦아 주거나 꼭 안아 주면서 직접 도와준다 */
const MIND = { joy: ['기뻐', '#fff3b8', 'clap'], sad: ['슬퍼', '#d9e9ff', 'wipe'], mad: ['화가 났어', '#ffd9d2', 'breath'], sleep: ['졸려', '#dcdcfa', 'cover'], scare: ['무서워', '#e6dcff', 'hug'], wow: ['깜짝 놀랐어', '#dff5d8', 'clap'] };
const HELP = { clap: ['같이 손뼉을 치자! 화면을 콕콕 눌러!', '손뼉 치기', () => mk(g => { for (const s of [-1, 1]) { const q = grp(g, s * .35, 1, 0); q.rotation.z = s * .35; add(q, rbox(.5, .9, .3, .14), '#ffd3ae'); for (let i = 0; i < 4; i++) add(q, capsule(.07, .35), '#ffd3ae', -.18 + i * .12, .62, 0) } for (const [x, y] of [[-1, 2], [0, 2.3], [1, 2]]) add(g, starGeo(.2, .06), '#ffc52e', x, y, 0, { r: [0, 1.57, 0] }) })], wipe: ['눈물을 쓱쓱 닦아 주자!', '눈물 닦아 주기', () => mk(g => { add(g, rbox(1.6, .8, 1, .12), '#8fd0ff', 0, .4); add(g, cyl(.05, .5, 1, 5), W, 0, 1.2, 0, { r: [3.14, 0, 0] }); add(g, ball(.28, 14), '#58b8f5', 1, 1.5, .3, { s: [.8, 1.2, .8] }) })], breath: ['꾹 누르면 숨을 들이마시고, 떼면 후 내쉬어!', '천천히 숨쉬기', () => mk(g => { for (const [y, w] of [[.5, 1.3], [1, 1.9], [1.5, 1.4]]) { add(g, capsule(.1, w), '#7fd0f0', 0, y, 0, { r: [0, 0, 1.57] }); add(g, torus(.22, .1, 4.4), '#7fd0f0', w / 2, y + .22, 0, { r: [0, 0, -1.57] }) } })], hug: ['무서울 때는 꼭 안아 주자! 나를 친구한테 끌어다 줘!', '꼭 안아 주기', () => mk(g => { add(g, G('hhrt', () => { const s = new T.Shape(); s.moveTo(0, -.9); s.bezierCurveTo(-1.6, .2, -.9, 1.2, 0, .45); s.bezierCurveTo(.9, 1.2, 1.6, .2, 0, -.9); return new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .1, bevelThickness: .1 }) }), '#ff5a80', 0, 1.1, 0) })], cover: ['이불을 끌어다 덮어 주자!', '이불 덮어 주기', () => mk(g => { add(g, rbox(2, .5, 1.5, .2), '#8a9cf0', 0, .3); add(g, rbox(2, .2, .5, .09), W, 0, .55, -.5); add(g, starGeo(.25, .06), '#ffd93b', 0, .6, .3, { r: [0, 0, 1.57] }) })] };
// [마음, 무슨 일인지, 준비(p), 벌어지는 일(p, 0~1, 친구)]
const EVS = {
  gift: ['joy', '친구가 선물을 받았어!', p => { p.b = grp(p); add(p.b, rbox(1.5, 1.1, 1.5, .1), '#ff7a9c', 0, .55); add(p.b, rbox(.3, 1.12, 1.52, .04), '#ffd93b', 0, .56); p.l = grp(p, 0, 1.15, 0); add(p.l, rbox(1.7, .3, 1.7, .1), '#ff5a80'); add(p.l, ball(.28, 12), '#ffd93b', 0, .28, 0); p.t = fitG(makeFurn('teddy', FCOL[0]), 1.5); p.add(p.t) }, (p, k) => { p.l.position.set(k * 1.6, 1.15 + Math.sin(Math.min(1, k * 1.3) * 3.14) * 1.8, -k); p.l.rotation.z = -k * 2; p.t.position.y = .1 + Math.max(0, k - .25) * 1.5; p.t.rotation.y = k * 6.28 }],
  cake: ['joy', '생일 케이크가 나왔어!', p => { p.t = grp(p, 0, .9, 0); add(p, cyl(1, 1, .9, 30), '#ffe1ef', 0, .45); RECIPE.cake[3](p.t); p.t.scale.setScalar(.9) }, (p, k) => { p.t.position.y = .9 + (1 - k) * 3; p.t.rotation.y = k * 3 }],
  cone: ['sad', '아이스크림이 바닥에 떨어졌어!', p => { p.c = grp(p, -.9, 1.4, .3); add(p.c, cyl(.34, .05, .9, 18), '#e2a35c', 0, .45); p.s = grp(p, -.9, 2.45, .3); add(p.s, ball(.42, 20), '#ff9cc6'); add(p.s, ball(.34, 18), '#fff3d6', 0, .5) }, (p, k) => { const q = Math.min(1, k * 1.5); p.c.rotation.z = -q * .9; p.s.position.set(-.9 + q * 1.1, 2.45 - q * q * 2.2, .3); p.s.scale.set(1 + Math.max(0, q - .8) * 2.5, 1 - Math.max(0, q - .8) * 3, 1 + Math.max(0, q - .8) * 2.5) }],
  loon: ['sad', '풍선이 하늘로 날아가 버렸어!', p => { p.b = grp(p, -.6, 2.6, .2); add(p.b, ball(.62, 22), mat('#ff5a48', { roughness: .25 }), 0, 0, 0, { s: [1, 1.18, 1] }); add(p.b, cyl(.015, .015, 1.7, 6), W, 0, -1.5) }, (p, k) => { p.b.position.set(-.6 + Math.sin(k * 5) * .6 + k * 1.5, 2.6 + k * k * 6, .2) }],
  tower: ['mad', '열심히 쌓은 탑을 누가 무너뜨렸어!', p => { p.b = ['#ff5a48', '#ffc52e', '#5ccf76', '#58a6ff'].map((c, i) => { const q = grp(p, 0, .4 + i * .8, 0); add(q, rbox(.8, .8, .8, .1), c); return q }); p.d = makeDog(DOGS[0]); sized(p.d.g, 1.6, 0); p.dg = grp(p, 5, 0, .8); p.dg.add(p.d.g); p.dg.rotation.y = -1.57 }, (p, k) => { p.dg.position.x = 5 - k * 9; p.b.forEach((q, i) => { const e = clamp((k - .42 - i * .02) * 2.4, 0, 1); q.position.set(-e * (.5 + i * .55), lerp(.4 + i * .8, .4, e * e), e * (i % 2 ? .8 : -.3)); q.rotation.z = e * (1.57 + i * .3) }) }],
  grab: ['mad', '누가 말도 없이 장난감을 가져갔어!', p => { p.c = grp(p, -.7, .1, .6); p.c.add(fitG(makeFurn('cartoy', FCOL[0]), 1.3)); p.k = makeKid(NWEAR[1], 1); p.kg = grp(p, 5.5, 0, .2); p.k.g.scale.setScalar(1.2); p.kg.add(p.k.g) }, (p, k, dt) => { const a = k < .45; p.kg.position.x = a ? lerp(5.5, .5, k / .45) : lerp(.5, 7, (k - .45) / .55); p.kg.rotation.y = a ? -1.57 : 1.57; p.k.step(dt, 4); if (!a) p.c.position.set(p.kg.position.x + .5, 1.5, .5) }],
  storm: ['scare', '우르릉 쾅! 천둥이 쳤어!', p => { p.c = grp(p, .6, 4.6, -1); for (const [x, y, r] of [[-1, 0, .8], [0, .3, 1.05], [1.1, 0, .85]]) add(p.c, ball(r, 18), '#7b849c', x, y); p.z = add(p.c, G('bolt', () => { const s = new T.Shape(); [[0, 0], [.7, 0], [.35, -.9], [.8, -.9], [-.3, -2.5], [0, -1.3], [-.4, -1.3]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return new T.ExtrudeGeometry(s, { depth: .15, bevelEnabled: false }) }), glow('#ffe14d', 1), 0, -.7, .3, { flat: 1 }) }, (p, k) => { p.z.visible = k > .3 && Math.sin(k * 40) > -.3; p.c.position.x = .6 + Math.sin(k * 60) * .08; if (k > .3 && !p.n) { p.n = 1; noise(0, 1.1, 200, .4, 60); tone(70, 40, 0, .9, 'sawtooth', .12) } }, '#7d8bb0'],
  dark: ['scare', '깜깜한 데서 이상한 소리가 났어!', p => { p.e = grp(p, .8, 1.7, -1.4); for (const s of [-1, 1]) { add(p.e, ball(.34, 18), glow('#fff6a8', .9), s * .5, 0, 0, { flat: 1, s: [1, 1, .4] }); add(p.e, ball(.15, 12), K, s * .5, 0, .16, { flat: 1, s: [1, 1, .5] }) } add(p, ball(1.5, 20), '#2a2f52', .8, 1.2, -2.2, { s: [1, 1.2, .5] }) }, (p, k) => { p.e.scale.set(1, Math.sin(k * 19) > .9 ? .1 : 1, 1); p.e.visible = k > .15; if (k > .3 && !p.n) { p.n = 1; tone(240, 130, 0, 1, 'sine', .16); tone(250, 140, .5, .9, 'sine', .12) } }, '#3b4677'],
  jack: ['wow', '상자에서 토끼 인형이 튀어나왔어!', p => { add(p, rbox(1.5, 1.3, 1.5, .1), '#58a6ff', 0, .65); p.l = grp(p, 0, 1.3, -.75); add(p.l, rbox(1.6, .16, 1.6, .06), '#3f7df0', 0, .08, .75); p.t = grp(p, 0, .2, 0); p.t.add(fitG(makeFurn('bunnytoy', FCOL[0]), 1.4)); for (let i = 0; i < 5; i++) add(p.t, torus(.3, .05), '#ffc52e', 0, -.2 - i * .2, 0, { r: [1.57, 0, 0] }) }, (p, k) => { const e = clamp((k - .35) * 5, 0, 1); p.l.rotation.x = -e * 2; p.t.visible = e > 0; p.t.position.y = .2 + e * 1.7 + Math.sin(k * 30) * .25 * (1 - k) * e; if (e > 0 && !p.n) { p.n = 1; snd.boing() } }],
  night: ['sleep', '밤이 깊었어! 하품이 나와!', p => { const c = grp(p, .6, 4.9, -2); add(c, ball(.9, 24), glow('#fff3b0', .7)); p.s = [[-3.4, 5.6], [-1.6, 4.6], [2.6, 5.9], [3.4, 4.3]].map(([x, y]) => add(p, starGeo(.22, .05), glow('#ffe98a', .8), x, y, -2.4, { r: [0, 1.57, 0] })) }, (p, k) => p.s.forEach((q, i) => q.scale.setScalar(1 + Math.sin(k * 14 + i * 2) * .3)), '#2c3768']
};
// 마음이 한눈에 보이게 얼굴 둘레에 붙는 것: 눈물, 김, 식은땀, 쿨쿨, 느낌표
function moodFx(h) {
  const o = { k: '', g: {}, tears: [] }, mkG = (k, f) => { const q = o.g[k] = grp(h); q.visible = false; f(q) };
  mkG('sad', q => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const t = add(q, ball(.1, 12), '#4fb4f7', s * .29, -.06 - i * .2, .6, { s: [.8, 1.3, .6], flat: 1 }); t.y0 = t.position.y; t.ph = i * .5; o.tears.push(t) } });
  mkG('mad', q => { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) add(q, ball(.1 + i * .05, 12), W, s * (.78 + i * .17), .18 + i * .16, 0, { flat: 1 }); add(q, ball(.2, 14), glow('#ff5a48', .35), s * .4, -.16, .48, { s: [1, .7, .35], flat: 1 }); add(q, rbox(.3, .085, .06, .03), '#4a2a1c', s * .24, .27, .6, { r: [0, s * .3, s * .5], flat: 1 }) } });
  mkG('scare', q => { for (const [x, y, r] of [[-.62, .34, .3], [.62, .34, -.3], [.74, .02, -.5]]) add(q, ball(.1, 12), '#7fd0f0', x, y, .32, { s: [.75, 1.4, .6], r: [0, 0, r], flat: 1 }); for (const s of [-1, 1]) add(q, rbox(.24, .07, .06, .03), '#4a2a1c', s * .25, .33, .58, { r: [0, s * .3, -s * .45], flat: 1 }); for (let i = 0; i < 4; i++) add(q, rbox(.13, .05, .05, .02), '#8a2b33', -.15 + i * .1, -.3, .6, { r: [0, 0, i % 2 ? .8 : -.8], flat: 1 }) });
  mkG('sleep', q => { for (let i = 0; i < 2; i++) { const s = .2 + i * .12, z = grp(q, .7 + i * .3, .36 + i * .36, .1); for (const [x, y, w, r] of [[0, s, s * 2, 0], [0, -s, s * 2, 0], [0, 0, s * 2.5, .78]]) add(z, rbox(w, .09, .08, .03), '#8a9cf0', x, y, 0, { r: [0, 0, r], flat: 1 }) } add(q, ball(.15, 16), new T.MeshBasicMaterial({ color: '#d8f1ff', transparent: true, opacity: .8 }), .14, -.14, .72) });
  mkG('wow', q => { for (const s of [-1, 1]) { const z = grp(q, s * .86, .4, .1); z.rotation.z = -s * .3; add(z, capsule(.07, .24), '#ffb020', 0, .16, 0, { flat: 1 }); add(z, ball(.08, 12), '#ffb020', 0, -.16, 0, { flat: 1 }) } });
  o.set = v => { o.k = v; for (const k in o.g) o.g[k].visible = k === v; for (const t of o.tears) t.visible = true };
  o.step = () => { const q = o.g[o.k]; if (o.k === 'sad') for (const t of o.tears) { const q = (now * .7 + t.ph) % 1; t.position.y = t.y0 - q * .16; t.scale.set(.8, 1.3, .6).multiplyScalar(.7 + Math.sin(q * 3.14) * .5) } else if (q) q.scale.setScalar(1 + Math.sin(now * (o.k === 'sleep' ? 2 : 9)) * .03) };
  return o;
}
const HWEAR = { 1: { ...NWEAR[1], hat: 'none' }, 2: { ...NWEAR[2], acc: 'none' }, 7: { ...NWEAR[1], hat: 'none', top: 'dots', pants: 'red', hair: 'orange' } };
const moodPic = (id, v) => thumb('mood' + id + v, () => { const k = makeKid(HWEAR[id], id === 7 ? 1 : id), f = moodFx(k.head); k.feel(v, 99); for (let i = 0; i < 14; i++) k.step(.03); f.set(v); k.head.rotation.set(0, 0, 0); const g = grp(); k.head.position.set(0, 0, 0); g.add(k.head); return g }, [.06, 1.95]);
openHeart = function () {
  const m = cameFrom({ sc: new T.Scene(), cam: funCam(13, 3.5, 2.5, 11.5, 32), lum: [2.4, 1.9, [5, 14, 12], 12] }, 7, -132.8, '친구 마음을 잘 알아주는 네가 최고야!'), sc = m.sc; meadow(sc); add(sc, cyl(6.6, 6.6, .06, 56), '#f4dfb4', 0, .01, -.4, { flat: 1 }); const sky0 = sc.background;
  let fr = null, fx = null, fid = 1, ev = null, pr = null, ph = 'x', ek = 0, hp = '', hn = 0, tears = [], rub = 0, lx = 0, ly = 0, holdT = 0, air = 0, tip = 0, blank = null, kx = -4.2, night = 0; const FX = -1.2, FS = 1.5, who = () => [1, 2, 7][(L.q + (m.r0 ??= Math.random() * 3 | 0)) % 3];
  const mood = (v, s = 60) => { fr.feel(v, s); fx.set(v) }, play = () => { ek = 0; if (pr) pr.n = 0; ph = 'ev' }, card = k => dyBtn(k, `<img alt="" src="${moodPic(fid, k)}"><span>${MIND[k][0]}</span>`, MIND[k][1], 'dyw');
  const L = lesson(m, 'heart', '친구 마음', lv => {
    if (fr) sc.remove(fr.g); fid = who(); fr = makeKid(HWEAR[fid], fid === 7 ? 1 : fid); fx = moodFx(fr.head); fr.g.scale.setScalar(FS); fr.g.position.set(FX, 0, 0); sc.add(fr.g); if (pr) sc.remove(pr); if (blank) { sc.remove(blank.g); blank = null } tears = []; hp = ''; hn = rub = air = tip = 0; kx = -4.6; L.bar(); gauge();
    const ms = [['joy', 'sad'], ['joy', 'sad', 'mad', 'sleep'], ['joy', 'sad', 'mad', 'sleep', 'scare', 'wow']][Math.min(lv, 3) - 1], k = stItem('heart', Object.keys(EVS).filter(k => ms.includes(EVS[k][0]) && (lv < 5 || EVS[k][0] !== 'wow')), x => MIND[EVS[x][0]][0]); ev = EVS[k]; m.ev = k; pr = grp(sc, 2.4, 0, 0); ev[2](pr); night = ev[4] ? 1 : 0; sc.background = ev[4] ? new T.Color(ev[4]) : sky0; ev[3](pr, 0, .016, fr);
    L.ms = ms; fr.g.rotation.y = .55; L.line = ''; play(); L.wait(.3, () => talk(ev[1]));
  }, 4);
  const asked = () => { ph = 'ask'; const a = ev[0], o = shuf([a, ...shuf(L.ms.filter(x => x !== a)).slice(0, L.lv < 2 ? 1 : 2)]); if (L.lv === 4) fr.g.rotation.y = Math.PI - .25; else { mood(a); react(a); fr.g.rotation.y = .12 } L.bar(o.map(card).join('')); L.ask(L.lv === 4 ? '얼굴이 안 보여! 친구 마음이 어떨까?' : '얼굴을 잘 봐! 친구 마음이 어떨까?') };
  const react = a => { if (a === 'sad') tears = [...fx.tears]; if (a === 'joy') fr.act('hop'); if (a === 'wow') fr.act('wow') };
  const help = k => { ph = 'help'; hp = k; hn = rub = 0; L.bar(); if (k === 'cover') { blank = { g: grp(sc, 3.2, 0, 2), x: 3.2, y: 0, z: 2, mid: .4 }; const b = HELP.cover[2](); b.scale.setScalar(1.15); blank.g.add(b) } L.ask(HELP[k][0]); L.wait(2.6, () => L.on && ph === 'help' && hintNow()) };
  const good = () => { if (ph !== 'help') return; ph = 'end'; gauge(); mood(hp === 'cover' ? 'sleep' : 'joy', 5); if (hp !== 'cover') fr.act('hop'); for (let i = 0; i < 3; i++) L.wait(.2 + i * .4, () => burst(sc, FX + rnd(-1, 1), 3.6, .8, ['#ff5a80', '#ff9cc6'], 12, 4, 3)); if (night && hp === 'hug') { sc.background = sky0; pr.visible = false } L.right(MIND[ev[0]][0], hp === 'cover' ? '포근하대! 친구가 코 잠들었어!' : ev[0] === 'joy' || ev[0] === 'wow' ? '친구랑 같이 웃으니까 더 신난다!' : '고마워! 친구가 다시 웃었어!', 3.6) };
  m.says = () => null; m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1.35); kid.g.rotation.set(0, .7, 0); kid.pose = 'stand'; L.begin() }; { const s0 = m.stop; m.stop = () => { gauge(); s0() } }
  m.pick = (k, el) => {
    if (!L.on) return; L.idle = 0; if (ph === 'ask' && MIND[k]) {
      if (k === ev[0]) { snd.star(); fr.g.rotation.y = .12; mood(k); if (L.lv === 4) react(k); L.bar(); ph = 'mid'; L.line = ''; talk(`맞았어! 친구는 지금 ${MIND[k][0]}!`); return L.wait(2.3, () => { if (L.lv < 5) return help(MIND[k][2]); ph = 'how'; const a = MIND[k][2]; L.bar(shuf([a, ...shuf(Object.keys(HELP).filter(x => x !== a)).slice(0, 2)]).map(x => dyBtn(x, `<img alt="" src="${thumb('hlp' + x, HELP[x][2])}"><span>${HELP[x][1]}</span>`, '#fff6e4', 'dyw')).join('')); L.ask('친구에게 어떻게 해 주면 좋을까?') }) }
      el.disabled = true; el.classList.add('did'); L.oops(`${MIND[k][0]}? 무슨 일이 있었는지 다시 보자!`); if (L.miss >= 2) $('minibar').querySelector(`[data-dy="${ev[0]}"]`)?.classList.add('want'); L.wait(1.6, () => { if (ph === 'ask') { play(); ph = 're' } });
    } else if (ph === 'how' && HELP[k]) { if (k === MIND[ev[0]][2]) { snd.star(); return help(k) } el.disabled = true; el.classList.add('did'); L.oops('다른 방법으로 도와주자!'); if (L.miss >= 2) $('minibar').querySelector(`[data-dy="${MIND[ev[0]][2]}"]`)?.classList.add('want') }
  };
  const D = dragKit(m, L, { z: 2, list: () => blank && !blank.out ? [blank] : [], drop: (q, x) => { if (Math.abs(x - FX) > 1.8) return; q.out = 1; L.go(.5, k => { q.g.position.set(lerp(x, FX, k), lerp(q.ty, .75, k), lerp(2, .55, k)); q.g.rotation.x = k * 1.15 }, good) } });
  m.how = () => ph !== 'help' || !L.on ? null : hp === 'wipe' ? [[FX - .8, 2.8, 1], [FX + .8, 2.6, 1], [FX - .8, 2.5, 1]] : hp === 'hug' ? [[kx, 1.6, .5], [FX - 1.2, 1.8, .5]] : hp === 'cover' ? [[3.2, .5, 2], [FX, 1.6, 2]] : [[FX, 2, 1]];
  m.down = () => { if (!L.on || ph !== 'help') return; L.idle = 0; lx = ptr.x; ly = ptr.y; if (hp === 'clap') { hn++; fr.act('clap'); kid.act('clap'); noise(0, .05, 1700, .35); noise(.01, .07, 2600, .2); burst(sc, rnd(-3, 1), rnd(2.5, 4), 1, ['#ffd93b', '#ffe9a8'], 6, 4, 4); if (hn < 6) say(NUMK[hn] + '!'); else good() } if (hp === 'breath') holdT = 1; if (hp === 'hug' && near2(kx, 1.5, .5) < .4) { tip = 1; grabFx(kid.g) } D.down() };
  m.move = () => { if (ph !== 'help') return; if (hp === 'wipe') { const d = Math.hypot((ptr.x - lx) * cam.aspect, ptr.y - ly); lx = ptr.x; ly = ptr.y; if (near2(FX, 2.6, 1) < .36) { rub += d; L.idle = 0; if (Math.random() < .25) noise(0, .06, 1500, .07); const n = Math.ceil((1 - rub / 2.4) * 4); while (tears.length > Math.max(0, n)) { tears.pop().visible = false } if (rub > 2.4) good() } } if (tip) kx = clamp(onPlane(.5)[0], -5, FX - 1.15); D.move() };
  m.step = dt => {
    L.step(dt); D.step(dt); if (!fr) return; if (ph === 'ev' || ph === 're') { ek = Math.min(1, ek + dt / 2.6); ev[3](pr, ek, dt, fr); if (ek >= 1) { if (ph === 'ev') { ph = 'x'; L.wait(.7, asked) } else { ph = 'ask'; L.ask('친구 마음이 어떨까?') } } else if (ek > .5 && L.lv !== 4) mood(ev[0]) }
    if (ph !== 'end' && ev && !['joy', 'wow'].includes(ev[0])) kid.feel(hp ? 'hmm' : 'sad', .3); fr.step(dt); fx.step(); if (ev?.[0] === 'scare' && ph !== 'end' && ph !== 'x' && L.lv !== 4) fr.g.position.x = FX + Math.sin(now * 38) * .03; if (ev?.[0] === 'mad' && ph !== 'end' && ph !== 'ev') fr.g.position.x = FX + Math.sin(now * 20) * .025;
    if (hp === 'breath' && ph === 'help') { if (holdT && pid === null) { holdT = 0; if (air > .75) { hn++; noise(0, .9, 900, .18, 300); burst(sc, FX + .6, 2.4, 1.2, ['#dff5ff', '#ffffff'], 14, 2, 1); say(hn < 3 ? '후! 한 번 더!' : '후!'); if (hn >= 3) good(); else if (hn === 2) mood('hmm') } else say('더 꾹 누르고 있어 봐!') } air = clamp(air + dt * (holdT ? .75 : -1.6), 0, 1); if (ph === 'help') gauge(air, '#7fd0f0'); fr.g.scale.set(FS * (1 + air * .13), FS * (1 + air * .05), FS * (1 + air * .13)) } else fr.g.scale.setScalar(FS);
    if (tip && pid === null) tip = 0; if (hp === 'hug' && ph === 'help' && kx > FX - 1.5) { tip = 0; kx = FX - 1.15; good() } if (ph !== 'help' && ph !== 'end') kx = lerp(kx, -4.6, Math.min(1, dt * 2)); kid.g.position.set(kx, 0, .5); m.sp = tip ? 2 : 0; if (hp === 'hug' && ph === 'end') { kid.g.rotation.y = 1.2; fr.g.rotation.y = -.5 } else kid.g.rotation.y = .7;
  };
  m.peek = () => ({ ph, hp, ev: m.ev, mood: ev?.[0], lv: L.lv, q: L.q, over: L.over, on: L.on, kx, FX }); openMini(m);
};

/* ---------- 놀이 목록 ---------- */
BIG.road = ['길 건너기', '#dff5d8', () => mk(g => { const s = signalM(); s.set(0, 1); g.add(s.g); for (let i = -2; i < 3; i++) add(g, rbox(.5, .06, 2.6, .02), i % 2 ? TONE.road : W, i * .5, .03, .8) }), () => openRoad()];
BIG.clock = ['하루 시계', '#ffe2bd', clockM, () => openDay()];
BIG.bin = ['분리수거', '#d9ecff', () => mk(g => ['paper', 'plastic'].forEach((k, i) => { const b = binM(k); b.g.position.x = (i - .5) * 2.3; b.lid.rotation.x = -.7; g.add(b.g) })), () => openBin()];
BIG.heart = ['친구 마음', '#ffe1ef', () => mk(g => ['joy', 'sad'].forEach((v, i) => { const k = makeKid(HWEAR[i + 1], i + 1); moodFx(k.head).set(v); k.feel(v, 9); for (let j = 0; j < 20; j++) k.step(.05); k.g.position.x = (i - .5) * 1.7; g.add(k.g) })), () => openHeart()];

/* ---------- 마을에서 시작하는 자리. 하루 시계와 친구 마음은 학교 안에 있다(school.js) ---------- */
// 진짜 건널목: 노란 단추를 누르면 놀이가 시작되고, 다 하고 나오면 이 건널목에도 초록불이 켜져서 차가 서 준다
let RZ = null;
const hitBox = (g, w, h, d) => add(g, rbox(w, h, d), new T.MeshBasicMaterial({ visible: false }), 0, h / 2, 0, { flat: 1 });
function roadSpot(x, z) {
  RZ = zebra('rain', x, z); const far = signalM(); far.g.scale.setScalar(.72); far.g.position.set(x - 3.5, 0, z - 4.7); V.sc.add(far.g); bake([far.g.children[0], far.g.children[1]].map(m => { const g = grp(far.g); g.add(m); return g }), stillMat); far.set(1, 0);
  const g = grp(V.sc, x - 3.5, 0, z + 4.7), b = grp(g); add(b, cyl(.11, .15, 2.9, 10), TONE.iron, 0, 1.45); add(b, rbox(.74, .96, .36, .12), '#ffd93b', 0, 1.35, .1); add(b, cyl(.23, .23, .14, 20), '#ff5a48', 0, 1.35, .32, { r: [1.57, 0, 0] }); bake([b], stillMat);
  { const p = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), flatTex(160, 160, zebraSign)); p.position.set(0, 3.35, .09); g.add(p); add(g, rbox(1.66, 1.66, .14, .1), W, 0, 3.35, 0) }
  for (const q of [far.g, g]) V.obs.push({ x: q.position.x, z: q.position.z, r: .4 }); hitBox(g, 1.9, 4.2, 1); V.act(g, '신호등 건널목', x - 1.6, z + 5.4, 1.3, () => openRoad(), 4).v = '길 건너기';
  let was = 0; V.steps.push(dt => { RZ.t = Math.max(0, RZ.t - dt); const on = RZ.t > 0 ? RZ.t < 3 && Math.sin(now * 14) < 0 ? 2 : 1 : 0; if (on !== was) { was = on; far.set(!on, on === 1) } });
}
// 분리수거장: 집과 집 사이. 뒤에 재활용 그림판이 서 있다
function binSpot(x, z) {
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, rbox(6, .1, 3, .04), pave('#e3e6ee'), 0, .02, .5, { flat: 1 }); add(b, rbox(5.6, 2.5, .2, .1), '#8ed3a4', 0, 1.35, -.95); add(b, rbox(5.9, .24, .5, .1), '#3fae67', 0, 2.68, -.9); for (const s of [-1, 1]) add(b, cyl(.1, .1, 2.7, 10), W, s * 2.8, 1.35, -.8);
  ['paper', 'plastic', 'can'].forEach((k, i) => { const q = binM(k); q.g.scale.setScalar(.7); q.g.position.set((i - 1) * 1.72, .06, .1); b.add(q.g) }); bake([b], stillMat); { const p = new T.Mesh(new T.CircleGeometry(.9, 36), flatTex(200, 200, reMark)); p.position.set(0, 3.7, -.78); g.add(p); add(g, cyl(1.02, 1.02, .14, 36), W, 0, 3.7, -.88, { r: [1.57, 0, 0] }) }
  V.obs.push({ x, z: z - .2, w: 3, d: 1.1 }); hitBox(g, 5.8, 4.4, 2); KEEP.push([x, z + .4, 3.6, 2.6]); V.act(g, '분리수거장', x, z + 3.3, 1.4, () => openBin(), 4.6).v = '분리수거 하기';
}
const reMark = c => { c.fillStyle = '#3fae67'; c.beginPath(); c.arc(100, 100, 99, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 17; for (let i = 0; i < 3; i++) { c.save(); c.translate(100, 100); c.rotate(i * 2.0944); c.beginPath(); c.arc(0, 0, 54, -2.35, -1.0); c.stroke(); c.translate(Math.cos(-.95) * 54, Math.sin(-.95) * 54); c.rotate(.62); c.beginPath(); c.moveTo(-6, -24); c.lineTo(27, 2); c.lineTo(-10, 22); c.fill(); c.restore() } };
share({ roadSpot, binSpot });
})();
