// 별 쓰는 곳: 차와 버스 타는 값, 뽑기 기계, 흔들흔들 놀이차, 간식 수레, 불꽃놀이, 별나무
/* 돈을 내는 놀이는 모두 pay()를 부른다. 별이 별 상자에서 하나씩 날아가고 숫자가 줄어드는 것이 보인다. 물어보는 화면은 askPay(), 별이 모자랄 때는 needStars().
   걸어 다니기, 배, 직접 만든 차와 그림, 별로 산 탈것, 내 공룡은 공짜. 할 일을 하는 동안에는 모두 공짜라서 별이 없어도 미션이 막히지 않는다 */
(() => {
share({ pay, askPay, askOn, askStep, needStars, costOf, payInit, BUSFARE: 2 });
const TAU = Math.PI * 2, W = '#ffffff', quiet = matchMedia('(prefers-reduced-motion:reduce)');
// tree: 별나무에 준 별 모두, fig: 뽑은 장난감마다 몇 개인지, slot: 뽑기 기계에 넣어 두고 아직 안 돌린 별
S.pay = { tree: 0, fig: {}, slot: 0, ...load('pay', {}) }; const paySave = () => save('pay', S.pay);

/* ---------- 별 내기 ---------- */
// 놀이 안에서는 별 상자가 안 보이므로 오른쪽 위에 지금 가진 별을 보여 준다
let pb = null, pbn = 0; const starBox = on => { if (!on) { pb?.remove(); pb = null; return } if (!pb) { pb = document.createElement('div'); pb.id = 'paybox'; pb.innerHTML = `${ico('star')}<b></b>`; document.body.append(pb) } pb.lastChild.textContent = S.stars };
const spotOf = at => { const q = typeof at === 'function' ? at() : at, r = gl.getBoundingClientRect(); if (q.getBoundingClientRect) { const b = q.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] } const v = new T.Vector3(...q).project(cam); return [r.left + clamp((v.x + 1) / 2, .04, .96) * r.width, r.top + clamp((1 - v.y) / 2, .04, .96) * r.height] };
function flyStar(at, i = 0, big = 38) { // 별 하나가 별 상자에서 at으로 날아간다
  const b = pb || $('starbox'), r = b.getBoundingClientRect(), [x, y] = r.width ? [r.left + 28, r.top + r.height / 2] : [60, 40], [X, Y] = spotOf(at); if (quiet.matches) return; const e = document.createElement('div'); e.className = 'payst'; e.innerHTML = ico('star'); e.style.cssText = `left:${x}px;top:${y}px;width:${big}px`; document.body.append(e);
  const a = e.animate([{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: `translate(calc(-50% + ${(X - x) * .45}px),calc(-50% + ${(Y - y) * .45 - 70}px)) scale(1.5) rotate(160deg)`, offset: .5 }, { transform: `translate(calc(-50% + ${X - x}px),calc(-50% + ${Y - y}px)) scale(.5) rotate(360deg)` }], { duration: 620, delay: i * 110, fill: 'both', easing: 'ease-in-out' }); a.onfinish = a.oncancel = () => e.remove(); setTimeout(() => e.remove(), 1500 + i * 110);
}
/* pay(값, 별이 날아갈 곳, 다 내고 나서 할 일). 곳은 마을이나 놀이 안의 자리 [x, y, z], 화면의 단추, 또는 그것을 돌려주는 함수. 별이 모자라면 아무것도 하지 않고 false */
function pay(n, at, then) {
  if (S.stars < n) return false; const was = S.stars; stars(-n); const show = v => { if (S.stars !== was - n) v = S.stars; $('stars').textContent = v; if (pb) pb.lastChild.textContent = v }, k = Math.min(n, 10); show(was);
  for (let i = 0; i < k; i++) { flyStar(at, i); setTimeout(() => { show(was - Math.round(n * (i + 1) / k)); tone(880 + i * 60, 1320 + i * 60, 0, .09, 'square', .05) }, 560 + i * 110) } if (then) setTimeout(then, 650 + k * 110); return true;
}
const starPic = () => thumb('paystar', () => mk(g => add(g, starGeo(.8, .2), '#ffc52e', 0, 1, 0, { r: [0, 1.57, 0] })));
// 가까운 별을 주우러 걸어간다
function needStars(n, go) {
  const l = V.stars.filter(s => s.visible && !s.air && onSun(s.position.x, s.position.z) === onSun() && Math.hypot(s.position.x - P.x, s.position.z - P.z) < 90).sort((a, b) => Math.hypot(a.position.x - P.x, a.position.z - P.z) - Math.hypot(b.position.x - P.x, b.position.z - P.z))[0];
  if (!l || mode !== 'town') return talk('별이 더 있어야 해! 미션을 해 보자!'); if (go) return autoGo({ x: l.position.x, z: l.position.z, pic: starPic(), say: '별을 주우러 가자!', run: () => talk('별을 주웠다! 또 찾아보자!') });
}
/* askPay({ name: 이름, pic: 그림 주소, n: 값, q: '탈까?', then: 내겠다고 했을 때, act: 마을에 놓인 그것(없으면 at이나 이름으로 가까운 것을 찾는다), say: [별이 있을 때 할 말, 모자랄 때 할 말], mute: 1이면 별이 있을 때는 말없이 그림으로만 묻는다 })
   마을이 그대로 보이게, 그 물건 바로 옆에 작은 말풍선으로 묻는다. 걸어서 멀어지거나 다른 일이 시작되면 저절로 닫힌다.
   잘못 눌러 별을 쓰지 않게: 뜨고 나서 0.5초 동안 누른 것과, 말풍선 위에서 밀기 시작한 것은 대답으로 치지 않는다 */
let ASK = null; function askOn() { return !!ASK } const askB = $('askbox'), AWAY = 2.2;
const askShut = () => { ASK = null; askB.hidden = true };
function askPay(o) {
  const ok = S.stars >= o.n, a = o.act || V.acts.filter(a => a.name === (o.at || o.name) && Math.hypot(a.x - P.x, a.z - P.z) < 12).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
  P.tx = null; ASK = { ...o, x: P.x, z: P.z, t: now, was: M.cur, g: null, key: a || {}, obj: o.obj || a?.obj };
  askB.innerHTML = `<img alt="" src="${o.pic}"><div class="pr"><small>${o.name}</small>${starTag(o.n)}${ok ? '' : `<small>별이 ${o.n - S.stars}개 더 필요해요</small>`}</div><button data-pay="no" aria-label="안 할래요">${ico('x')}</button>${ok ? `<button data-pay="yes" class="ok" aria-label="좋아요">${ico('check')}</button>` : `<button data-pay="star" class="ok" aria-label="별 주우러 가기"><img alt="" src="${starPic()}"></button>`}`;
  askB.hidden = false; askB.style.animation = 'none'; askB.offsetWidth; askB.style.animation = ''; askStep(0); if (!ok || !o.mute) say(o.say ? o.say[ok ? 0 : 1] : `${o.name}! 별 ${o.n}개! ${ok ? o.q : '별이 모자라! 별을 주우러 갈까?'}`, { must: 1 });
}
function askStep(dt) { // 카메라가 움직인 다음에 부른다(main.js)
  const o = ASK; if (!o) return; if (mode !== 'town' || busy || P.ride || edit || TGO || RC || RAID?.on || M.cur !== o.was || document.body.matches('.cover,.putting') || Math.hypot(P.x - o.x, P.z - o.z) > AWAY) return askShut();
  o.g = goAside(askB, o, o.g);
}
askB.addEventListener('click', e => {
  const k = e.target.closest('[data-pay]')?.dataset.pay, o = ASK; if (!k || !o || GO.drag || now - o.t < .5) return; askShut(); snd.tap(); if (k === 'star') return needStars(o.n, 1); if (k === 'yes' && S.stars >= o.n) o.then();
});

/* ---------- 타는 값 ---------- */
const FARE = { car: 2, truck: 3, amb: 3, dino: 3, rex: 4, plane: 5 }, AGAIN = 180; // 내린 지 3분 안에 다시 타면 공짜
const mine1 = o => o === V.mine || o === pet.o || o.free || o.ufo || (o.kind === 'car' && o.siren), fare = o => !FARE[o.kind] || mine1(o) || M.cur || RC || RAID?.on || (o.paid && now - o.paid < AGAIN) ? 0 : FARE[o.kind];
// 가까이 가면 뜨는 단추(joy.js)에 적을 값. 값이 없으면 0
function costOf(a) { const o = V.rides.find(r => r.act === a); return o ? fare(o) : a.cost || 0 }
const ridePic = o => thumb('fare' + o.name, () => { const u = []; o.g.traverse(q => { u.push([q, q.userData]); q.userData = {} }); const c = o.g.clone(); for (const [q, d] of u) q.userData = d; c.position.set(0, 0, 0); c.rotation.set(0, .5, 0); return c }, null, 440);
const mount0 = mount; mount = o => {
  const n = P.ride ? 0 : fare(o); if (!n) return mount0(o);
  askPay({ name: o.name, act: o.act, obj: o.g, pic: ridePic(o), n, q: '탈까?', mute: 1, then: () => { if (P.ride || busy || mode !== 'town') return; mount0(o); o.paid = now; pay(n, () => [P.x, P.y + 2.4, P.z]) } });
};

/* ---------- 놀이 함께 쓰는 것 ---------- */
const info = t => { $('mini-info').textContent = t }, wait = (m, s, f) => setTimeout(() => MINI === m && f(), s * 1000);
const bar = h => { const b = $('minibar'); b.innerHTML = h; b.hidden = !h; b.classList.remove('many') }; let payM = null;
$('minibar').addEventListener('click', e => { const k = e.target.closest('[data-pm]')?.dataset.pm; if (k && payM && MINI === payM) { snd.tap(); payM.pick(k) } });
// 마을에서 값을 내고 나서 놀이를 연다. 별이 날아가는 동안은 가만히 기다린다
const payOpen = (n, at, f) => { P.tx = null; pay(n, at); chain([1 + Math.min(n, 10) * .1], [.01, () => setTimeout(f, 0)]) };

/* ================= 뽑기 기계 ================= */
// 마을마다 나오는 장난감이 다르다. [이름, 모양]. 차례를 바꾸지 말고 뒤에만 더한다
const FIG = {
  m: [['티라노', () => makeRex().g], ['소방차', () => makeTruck().g], ['로봇', () => makeRobot().g], ['비행기', () => makePlane().g], ['초록 공룡', () => makeBrachio().g], ['경찰차', () => makePolice().g], ['우주선', () => makeUfo().g], ['구급차', () => makeAmb().g]],
  r: [...['bam', 'chum', 'dubu', 'gil'].map(k => [ANIM[k][0], () => makeAnim(k).g]), ...DOGS.slice(0, 3).map(d => [d.name, () => makeDog(d).g]), ['무지개', () => makeRainbow()]],
  s: ['꽃게', '문어', '아기 거북이', '아기 상어', '분홍 해파리', '해마', '무지개 물고기', '복어'].map(n => [n, () => FISH.find(f => f[0] === n)[2]()])
}, /* m은 처음에 아준이네 마을에 있던 기계. 공룡 마을로 옮겼고, 모은 장난감이 이 글자로 저장되어 있어서 이름은 그대로 둔다 */ GACHA = { m: [-51.5, 8, '#ff5a48'], r: [-2, -117, '#b98af0'], s: [138.5, 24.2, '#3f9df5'] };
const CAPC = ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76', '#b98af0', '#ff9a3d'], GOLDM = () => mat('#ffc52e', { metalness: .35, roughness: .3, emissive: '#ff9d00', emissiveIntensity: .25 });
// 장난감: 모양을 작게 줄여 동그란 받침에 세운다. 두 번째로 모은 것은 금색
function figM(s, i, gold) {
  const g = grp(), q = FIG[s][i][1](), b = new T.Box3().setFromObject(q), z = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = Math.min(2 / Math.max(z.x, z.z), 2 / z.y), h = grp(g); q.position.set(q.position.x - c.x, q.position.y - b.min.y, q.position.z - c.z); h.add(q); h.scale.setScalar(k); h.position.y = .22; h.rotation.y = .5; if (gold) q.traverse(m => { if (m.isMesh) m.material = GOLDM() }); add(g, cyl(.8, .88, .2, 32), gold ? '#fff3b8' : CAPC[i % 6], 0, .1); return g;
}
const figPic = (s, i, gold) => thumb('fig' + s + i + (gold ? 'g' : ''), () => figM(s, i, gold));
const loB = (w, h, d, r = .15) => rbox(w, h, d, r + .001, 2); // 마을에 세워 두는 것에 쓰는 가벼운 상자
function gachaM(col, far) { // far: 마을에 세워 두는 것. 멀리서 보므로 알을 단순하게 그린다
  // 앞(+z)에 손잡이와 나오는 구멍이 있다
  const BX = far ? loB : rbox, g = grp(), o = { g, caps: [] }; add(g, BX(2.7, 2.5, 2.1, .28), col, 0, 1.25); add(g, BX(2.9, .3, 2.3, .12), W, 0, 2.55); add(g, BX(2.2, .24, 1.8, .1), '#5b6180', 0, .06); add(g, BX(2, 1.25, .1, .1), '#fff6e0', 0, 1.62, 1.05); add(g, BX(1.15, .66, .14, .12), '#3b3d4f', 0, .55, 1.03); add(g, BX(1.3, .12, .6, .05), W, 0, .2, 1.3);
  if (far) for (let i = 0; i < 15; i++) { const r = i < 9 ? .9 : .5, a = i * 2.4; add(g, ball(.36, 10), i % 4 === 3 ? W : CAPC[i % 6], Math.cos(a) * r, 3.1 + (i < 9 ? 0 : .6), Math.sin(a) * r, { flat: 1 }) } else for (let i = 0; i < 26; i++) { const r = i < 12 ? .92 : i < 21 ? .68 : .3, a = i * 2.4, q = grp(g, Math.cos(a) * r, 3.05 + (i < 12 ? 0 : i < 21 ? .5 : .95) + (i % 3) * .05, Math.sin(a) * r); add(q, dome(.3), CAPC[i % 6], 0, 0, 0, { flat: 1 }); add(q, dome(.3), W, 0, 0, 0, { r: [Math.PI, 0, 0], flat: 1 }); q.rotation.set(a, i, 0); q.y0 = q.position.y; o.caps.push(q) }
  add(g, ball(1.42, far ? 14 : 36), mat('#dff4ff', { transparent: true, opacity: .26, roughness: .08, depthWrite: false }), 0, 3.75, 0, { s: [1, .95, 1], flat: 1 }); add(g, cyl(.5, .95, .34, 30), col, 0, 5.1); add(g, starGeo(.5, .16), '#ffd93b', 0, 5.65, 0, { r: [0, 1.57, 0] });
  const k = o.knob = grp(g, 0, 1.55, 1.16); add(k, cyl(.5, .5, .14, 32), '#ffc52e', 0, 0, 0, { r: [1.57, 0, 0] }); add(k, BX(.96, .26, .24, .1), '#ff7a59', 0, 0, .16); add(k, ball(.09, 10), W, .34, 0, .3, { flat: 1 }); o.slot = add(g, BX(.34, .5, .08, .04), '#8b93b8', .76, 1.62, 1.12); add(g, BX(.07, .34, .1, .02), K, .76, 1.62, 1.14, { flat: 1 }); return o;
}
const capM = c => { const g = grp(), t = grp(g), b = grp(g); add(t, dome(.55), c); add(b, dome(.55), mat('#eef8ff', { transparent: true, opacity: .75 }), 0, 0, 0, { r: [Math.PI, 0, 0] }); add(g, torus(.55, .04), W, 0, 0, 0, { r: [1.57, 0, 0] }); return { g, t, b } };
const GC = 3; // 한 번 뽑는 값
function openGacha(s) {
  const [hx, hz, col] = GACHA[s], sc = new T.Scene(), m = { sc, home: [hx, hz + 2.6, '또 뽑으러 오자!'], bar: 1, tune: 'play' }, L = FIG[s], M1 = gachaM(col), tray = []; sc.background = canvasTex(8, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffd6ea'); g.addColorStop(1, '#fff3cf'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
  add(sc, cyl(14, 14, .2, 60), '#ffe9c2', 0, -.16, 0, { flat: 1 }); add(sc, cyl(3.4, 3.4, .06, 48), '#ffc9dd', 0, -.02, 0, { flat: 1 }); sc.add(M1.g); const table = grp(sc, 3, 0, 1); add(table, rbox(2.3, .26, 1.5, .12), W, 0, 1.15); for (const x of [-.8, .8]) add(table, cyl(.1, .1, 1.1), '#ffb3cf', x, .55, 0); for (let i = 0; i < GC; i++) { const q = grp(table, (i - 1) * .68, 1.62, .1); add(q, starGeo(.34, .12), mat('#ffcf2e', { emissive: '#ffb300', emissiveIntensity: .35 }), 0, 0, 0, { r: [0, 1.57, 0] }); q.userData.gs = 1; tray.push(q) }
  let ph = 'pay', held = false, last = 0, turn = 0, tick = 0, shake = 0, cap = null, fig = null, t = 0, won = null, idle = 0;
  const show = () => info(`모은 장난감 ${L.filter((_, i) => S.pay.fig[s + i]).length} / ${L.length}`), btns = more => bar(`<button data-pm="shelf" aria-label="모은 장난감 보기"><img alt="" src="${thumb('capsule', () => capM('#ff5a80').g)}"></button>${more ? `<button data-pm="more" class="ok pm1" aria-label="또 뽑기">${starTag(GC)}</button>` : ''}`);
  const toPay = () => { ph = S.pay.slot >= GC ? 'turn' : 'pay'; turn = 0; if (cap) sc.remove(cap.g); if (fig) sc.remove(fig); cap = fig = null; won = null; tray.forEach((q, i) => { q.visible = i >= S.pay.slot && i < S.pay.slot + S.stars; q.fly = null }); show(); btns(); idle = 0; if (ph === 'turn') talk('손잡이를 빙글빙글 돌려 봐!'); else if (S.stars < GC - S.pay.slot) talk('별이 모자라! 별을 더 모아서 오자!'); else talk('별 세 개를 눌러서 넣어 봐!') };
  m.cam = a => [0.7, 2.9, clamp(8.9 / 2 / Math.tan(.314) / Math.min(a, 1.25), 11.5, 27), .7, 2.62, 0];
  m.start = () => { starBox(1); sc.add(kid.g); kid.g.position.set(-3.1, 0, .6); kid.g.rotation.set(0, .5, 0); kid.pose = 'stand'; toPay() }; m.stop = () => { starBox(); bar(''); hideHow() };
  const coin = () => { const i = S.pay.slot, q = tray[i]; if (!q || q.fly || !pay(1, () => spotOf3(q))) return; S.pay.slot++; paySave(); q.fly = { t: 0, x: q.position.x, y: q.position.y, z: q.position.z }; idle = 0; say(NUMK[S.pay.slot] + '!'); if (S.pay.slot >= GC) { ph = 'x'; wait(m, 1.1, () => { ph = 'turn'; talk('손잡이를 빙글빙글 돌려 봐!') }) } };
  const spotOf3 = q => { const v = new T.Vector3(); q.getWorldPosition(v); return [v.x, v.y, v.z] }, fing = () => { const c = onScreen(0, 1.55, 1.3), f = fingerAt(); return Math.atan2(f[0] - c[0], f[1] - c[1]) };
  const choose1 = () => { const l = L.map((_, i) => i), c = i => S.pay.fig[s + i] || 0, lo = Math.min(...l.map(c)), r = lo < 2 ? l.filter(i => c(i) === lo) : l; return pick(r) }; // 다 모을 때까지 같은 것이 나오지 않는다. 그다음 한 바퀴는 금색
  const drop = () => { ph = 'x'; S.pay.slot = 0; const i = choose1(), n = S.pay.fig[s + i] = (S.pay.fig[s + i] || 0) + 1; paySave(); won = { i, gold: n === 2, n }; cap = capM(CAPC[i % 6]); cap.g.position.set(0, .6, 1); cap.g.scale.setScalar(.5); sc.add(cap.g); cap.t0 = 0; noise(0, .3, 500, .2, 300); tone(300, 160, .1, .2, 'sine', .2); say('데굴데굴! 나왔다!') };
  const pop = () => { ph = 'x'; fig = figM(s, won.i, won.gold); fig.position.copy(cap.g.position); fig.scale.setScalar(.1); sc.add(fig); cap.open = .01; snd.yay(); burst(sc, 0, 3, 2.6, undefined, 40, 7); kid.pose = 'cheer'; kid.feel('wow', 3); wait(m, .3, () => { const all = L.every((_, i) => S.pay.fig[s + i]); talk(won.gold ? `반짝반짝 황금 ${L[won.i][0]}!` : `${L[won.i][0]}! 새 장난감이 나왔다!`.replace(won.n > 2 ? '새 장난감이 나왔다!' : '\0', '또 만났네!')); show(); if (all && won.n === 1 && L.filter((_, i) => S.pay.fig[s + i] === 1).length === L.length) wait(m, 3, () => { snd.yay(); burst(sc, 0, 4, 2, undefined, 60, 8); talk('장난감을 다 모았다! 이제 황금 장난감이 나와!') }) }); wait(m, 2.2, () => { ph = 'end'; kid.pose = 'stand'; btns(1) }) };
  m.down = () => { idle = 0; if (ph === 'pay' && find([...tray.filter(q => q.visible && !q.fly), M1.g], 'gs')) return coin(); if (ph === 'turn') { const c = onScreen(0, 1.55, 1.3), f = fingerAt(); if (Math.hypot(f[0] - c[0], f[1] - c[1]) < .75) { held = true; last = fing(); snd.tap() } } if (ph === 'pop') pop() };
  m.move = () => { if (!held || ph !== 'turn') return; const a = fing(), d = angle(a - last); last = a; turn += Math.abs(d); M1.knob.rotation.z -= d; shake = Math.min(1, shake + Math.abs(d) * .5); if ((tick += Math.abs(d)) > .5) { tick = 0; noise(0, .05, 1800, .2); tone(210, 150, 0, .05, 'square', .06) } if (turn > TAU * 1.4) { held = false; drop() } };
  m.pick = k => { if (k === 'more' && ph === 'end') toPay(); if (k === 'shelf') { panel('모은 장난감', `<div class="figs">${Object.keys(FIG).map(q => `<div>${FIG[q].map(([n], i) => { const c = S.pay.fig[q + i] || 0; return `<button data-fig="${c ? n : ''}" class="${c ? '' : 'no'}" aria-label="${c ? n : '아직 못 뽑았어'}"><img alt="" src="${figPic(q, i, c > 1)}"></button>` }).join('')}</div>`).join('')}</div>`, 'bus'); say('내가 모은 장난감이야!') } };
  m.how = () => ph === 'pay' ? S.stars ? [spotOf3(tray[Math.min(S.pay.slot, 2)]), [.76, 1.62, 1.2]] : null : ph === 'turn' ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [Math.sin(i * .785) * .6, 1.55 + Math.cos(i * .785) * .6, 1.4]) : ph === 'pop' ? [[0, 2.6, 3]] : ph === 'end' ? [barBtn('.ok')] : null;
  m.step = dt => {
    t += dt; kid.step(dt, 0); if (held && pid === null) held = false; shake = Math.max(0, shake - dt * 1.5); M1.caps.forEach((q, i) => { q.position.y = q.y0 + Math.abs(Math.sin(t * 17 + i * 1.7)) * .22 * shake; q.rotation.x += dt * shake * 5 });
    tray.forEach((q, i) => { if (!q.fly) { q.rotation.y = Math.sin(t * 2 + i) * .5; q.position.set((i - 1) * .68, 1.62 + (ph === 'pay' && i === S.pay.slot ? Math.abs(Math.sin(t * 4)) * .2 : 0), .1); q.scale.setScalar(1); return } const f = q.fly, k = Math.min(1, f.t += dt * 2.2); q.position.set(lerp(f.x, -2.24, k), lerp(f.y, 1.62, k) + Math.sin(k * 3.14) * 1.1, lerp(f.z, .2, k)); q.rotation.y += dt * 9; q.scale.setScalar(1 - k * .55); if (k === 1 && q.visible) { q.visible = false; jelly(M1.g, .5); tone(1300, 1900, 0, .14, 'triangle', .14) } });
    if (cap && !cap.open) { const k = Math.min(1, cap.t0 += dt * .8), e = k * k * (3 - 2 * k); cap.g.position.set(0, k < .35 ? .6 : lerp(.6, 2.5, (k - .35) / .65), lerp(1, 3, e)); cap.g.rotation.x = e * 9.42; cap.g.scale.setScalar(lerp(.5, 1.25, e)); if (k === 1) { cap.g.rotation.set(0, 0, Math.sin(t * 14) * .08); if (ph === 'x' && !fig) { ph = 'pop'; talk('동그란 알을 콕 눌러서 열어 봐!') } } }
    if (cap?.open) { const k = cap.open = Math.min(1, cap.open + dt * 1.8); cap.t.position.y = k * 2.4; cap.t.rotation.x = -k * 2; cap.b.position.y = -k * 1.2; cap.g.children.at(-1).visible = false; cap.g.scale.setScalar(1.25 * Math.max(.01, 1 - Math.max(0, k - .4) * 1.66)) } if (fig) { const k = Math.min(1, fig.k = (fig.k || 0) + dt * 1.7); fig.scale.setScalar(.1 + k * 1.1 + Math.sin(k * 3.14) * .25); fig.position.set(0, 2.5 - k * .6, 3.1); fig.rotation.y += dt * 1.4 }
    if (['pay', 'turn', 'pop'].includes(ph) && !held && (idle += dt) > 10) { idle = 0; if (ph !== 'pay' || S.stars) say({ pay: '별 세 개를 눌러서 넣어 봐!', turn: '손잡이를 빙글빙글 돌려 봐!', pop: '동그란 알을 콕 눌러서 열어 봐!' }[ph]) }
  }; payM = m; openMini(m);
}
$('pbody').addEventListener('click', e => { const b = e.target.closest('[data-fig]'); if (!b) return; if (!b.dataset.fig) { snd.no(); return say('아직 못 뽑았어!') } snd.star(); say(b.dataset.fig + '!') });

/* ================= 흔들흔들 놀이차: 별 하나를 넣으면 노래가 나오며 흔들린다. 누를수록 더 신나게 흔들린다 ================= */
function rockDino() { // 타는 공룡은 삼각형이 3만 개라서, 놀이차에는 가볍게 만든 공룡을 쓴다
  const g = grp(), b = grp(g), c = '#7cc8f0', d = '#4f9fd0', B = (r, x, y, z, s, k = c, q = 12) => add(b, ball(r, q), k, x, y, z, { s }); B(1, 0, 1.75, -.2, [1, .95, 1.5]); B(.8, 0, 1.55, -.1, [.95, .85, 1.5], '#e6f6ff');
  for (let i = 0; i < 6; i++) B(.52 - i * .03, 0, 2.1 + i * .42, 1 + Math.sin(i * .42) * .5 + i * .05, [1, 1, 1], c, 9); B(.62, 0, 4.55, 1.85, [.9, .82, 1.15]); B(.4, 0, 4.4, 2.35, [1, .75, .9]); for (const s of [-1, 1]) { B(.13, s * .42, 4.75, 2.15, [1, 1.2, 1], K, 10); B(.1, s * .46, 4.42, 2.3, [1, .7, 1], '#ff9cc6', 8); for (const z of [-1, .6]) add(b, cyl(.3, .36, 1.2, 14), c, s * .6, .6, z) }
  for (let i = 0; i < 5; i++) B(.6 - i * .11, 0, 1.6 - i * .1, -1.5 - i * .5, [1, 1, 1.2], c, 9); for (let i = 0; i < 4; i++) add(b, cyl(0, .2, .42, 8), '#ffd93b', 0, [4, 3.2, 1.95, 1.6][i], [1.1, .75, -2.1, -2.9][i], { r: [-.5, 0, 0] }); add(b, loB(1.15, .24, 1, .1), '#ff7a59', 0, 2.72, -.3); return { g, b, seat: [0, 2.3, -.25] };
}
const ROCK = { m: [-195.6, 34.4, () => makeCar('#ffb01f'), .5, '#58a6ff', '흔들흔들 자동차'], r: [-37.7, 24.4, rockDino, .4, '#ff9cc6', '흔들흔들 공룡'], s: [199.8, 26.2, () => makeBoat(), .52, '#5ccf76', '흔들흔들 배'] };
function rockM(k) { const [x, z, f, s, col, name] = ROCK[k], g = grp(V.sc, x, 0, z), base = grp(g), o = f(), sw = grp(g, 0, 1.1, 0); add(base, loB(2.9, .6, 2.3, .22), col, 0, .3); add(base, loB(2.5, .12, 1.9, .05), W, 0, .63); add(base, cyl(.2, .26, .6, 16), '#5b6180', 0, .9); add(base, loB(.6, 1.1, .5, .12), '#ffd93b', 1.75, .55, .7); add(base, loB(.1, .3, .05, .02), K, 1.75, .85, .96, { flat: 1 }); add(base, starGeo(.17, .06), '#ff7a59', 1.75, .5, .97, { r: [0, 1.57, 0], flat: 1 }); bake([base], stillMat); base.traverse(q => { q.castShadow = false }); const o0 = (o.b || o.g.children[0]).position.clone(); bake([o.g]); o.g.traverse(q => { q.castShadow = false }); o.g.scale.setScalar(s); o.g.position.y = k === 's' ? .52 : .05; o.g.rotation.y = Math.PI / 2.6; sw.add(o.g); V.obs.push({ x, z, w: 1.6, d: 1.15 }); const a = V.act(g, name, x, z + 2.3, 1.2, () => openRock(k), 4); a.v = '타 보기'; a.cost = 1; return { g, o, o0, sw, s, x, z, name } }
function openRock(k) {
  const r = ROCKS[k]; if (!r) return; const again = () => askPay({ name: r.name, pic: thumb('rock' + k, () => { const o = ROCK[k][2](); o.g.rotation.y = .6; return o.g }, null, 440), n: 1, q: '탈까?', then: () => payOpen(1, [r.x + 1.75, .9, r.z + 1], () => rideRock(k, r)) }); again();
}
function rideRock(k, r) {
  const m = { home: [r.x, r.z + 2.5, '재미있었다! 또 타자!'], eye: [r.x - 1.6, 3.1, r.z + 8.2, r.x, 2.1, r.z, 44] }; let t = 0, amp = .12, n = 0, off; const end = 16;
  m.start = () => { info(r.name); r.o.g.add(kid.g); kid.g.position.set(...r.o.seat).add(r.o0); if (k === 's') kid.g.position.y -= .28; kid.g.rotation.set(0, 0, 0); kid.g.scale.setScalar(.62 / r.s); kid.pose = 'sit'; kid.feel('joy', 16); if (!song) { playSong('star'); off = () => song === 'star' && stopSong() } talk('흔들흔들! 화면을 누르면 더 신나게 흔들려!') };
  m.stop = () => { off?.(); r.sw.rotation.set(0, 0, 0); r.sw.position.y = 1.1 };
  m.down = () => { if (t > end) return; n++; amp = Math.min(.42, amp + .07); [() => snd.horn(), () => snd.bubble(), () => tone(600, 1100, 0, .2, 'triangle', .15)][n % 3](); burst(V.sc, r.x + rnd(-1, 1), 3.4, r.z + .6, undefined, 10, 5) };
  m.how = () => t < end ? [[r.x, 2, r.z + 1]] : null;
  m.step = dt => { t += dt; kid.step(dt, 0); amp = Math.max(.12, amp - dt * .05); const e = t < end ? 1 : Math.max(0, 1 - (t - end) * 1.2), a = amp * e; r.sw.rotation.z = Math.sin(t * 4.6) * a; r.sw.rotation.x = Math.sin(t * 4.6 + 1.2) * a * .6; r.sw.position.y = 1.1 + Math.abs(Math.sin(t * 4.6)) * a * .8; gauge(1 - t / end, '#ffd93b'); if (t > end + 1 && !m.out) { m.out = 1; gauge(); snd.yay(); closeMini(...m.home) } };
  eyeMini(m, 'none');
}
let ROCKS = {};

/* ================= 간식 수레: 먹으면 한동안 걸을 때마다 반짝이가 따라온다 ================= */
const SNACK = {
  star: ['별사탕', '#fff3b8', g => { add(g, cyl(.05, .05, 1.1, 8), W, 0, .3); add(g, starGeo(.55, .2), '#ffd93b', 0, 1.15, 0, { r: [0, 1.57, 0] }) }, ['#ffd93b', '#fff3b8'], '걸을 때마다 별이 나와!'],
  heart: ['하트 솜사탕', '#ffe1ef', g => { add(g, cyl(.05, .05, 1.1, 8), W, 0, .3); for (const s of [-1, 1]) { add(g, ball(.36, 18), '#ff9cc6', s * .24, 1.28); add(g, ball(.3, 18), '#ff9cc6', s * .12, 1, 0) } add(g, ball(.24, 16), '#ff9cc6', 0, .82) }, ['#ff5a80', '#ff9cc6'], '걸을 때마다 하트가 나와!'],
  bow: ['무지개 주스', '#d3e8ff', g => { ['#ff4b3e', '#ffb01f', '#ffe24a', '#5ccf76', '#58a6ff'].forEach((c, i) => add(g, cyl(.36 + i * .03, .33 + i * .03, .2, 24), c, 0, .1 + i * .2)); add(g, cyl(.04, .04, 1, 8), W, .12, 1.2, 0, { r: [0, 0, -.2] }) }, ['#ff4b3e', '#ffb01f', '#ffe24a', '#5ccf76', '#58a6ff', '#9a63e0'], '걸을 때마다 무지개가 나와!']
}, SC = 2, TRAIL = { t: 0, c: null, x: 0, z: 0 }, CARTS = { c: [-130.6, -97], s: [212.4, 28] };
const snackPic = k => thumb('snk' + k, () => mk(SNACK[k][2]));
function cartM(x, z) { const g = grp(V.sc, x, 0, z), b = grp(g); add(b, loB(3.2, 1.3, 1.6, .2), '#ff86b5', 0, 1.1); add(b, loB(3.5, .18, 1.9, .07), W, 0, 1.84); for (const s of [-1, 1]) { add(b, cyl(.5, .5, .16, 26), '#5b6180', s * 1.05, .5, .88, { r: [1.57, 0, 0] }); add(b, cyl(.2, .2, .2, 18), '#ffd93b', s * 1.05, .5, .9, { r: [1.57, 0, 0] }); add(b, cyl(.07, .07, 2.3), W, s * 1.5, 3, 0) } for (let i = 0; i < 7; i++) add(b, loB(.52, .2, 2.3, .09), i % 2 ? W : '#ff5a80', -1.56 + i * .52, 4.2, 0, { r: [.12, 0, 0] }); Object.keys(SNACK).forEach((k, i) => { const q = grp(b, i - 1, 1.95, .2); q.scale.setScalar(.72); SNACK[k][2](q) }); bake([b], stillMat); V.obs.push({ x, z, w: 1.8, d: 1 }); const a = V.act(g, '간식 수레', x, z + 2.5, 1.2, openSnack, 5.2); a.v = '사 먹기'; a.cost = SC }
function openSnack() { panel('간식 수레', `<div class="cards snks">${Object.entries(SNACK).map(([k, s]) => `<button data-snk="${k}" style="background:${s[1]}"><img alt="" src="${snackPic(k)}"><b>${s[0]}</b><span>${starTag(SC)}</span></button>`).join('')}</div>`, 'bus', true); say('무엇을 먹을까? 하나에 별 2개!') }
$('pbody').addEventListener('click', e => { const k = e.target.closest('[data-snk]')?.dataset.snk; if (!k) return; const s = SNACK[k]; closePanel(true); askPay({ name: s[0], at: '간식 수레', pic: snackPic(k), n: SC, q: '먹을까?', then: () => eatSnack(k) }) });
function eatSnack(k) {
  const s = SNACK[k]; if (busy) return; P.tx = null; P.h = 0; pay(SC, [P.x, 2.6, P.z - 2.4]); const g = grp(null); s[2](g); g.scale.setScalar(.01);
  chain([1.1], [.4, q => { if (!g.parent) { kid.b.add(g); g.position.set(0, 1.15, .78); kid.pose = 'work'; kid.g.rotation.y = 0; talk(s[0] + '! 냠냠냠!'); kid.feel('yum', 3) } g.scale.setScalar(.01 + q * .6) }], ...[0, 1, 2].map(i => [.55, q => { if (g.n !== i) { g.n = i; snd.bite(); burst(V.sc, P.x, 2, P.z + .8, s[3], 7, 3) } g.scale.setScalar(.61 - (i + q) * .19) }]), [.01, () => { kid.b.remove(g); kid.pose = 'stand'; cheer(1.6); snd.star(); TRAIL.t = 90; TRAIL.c = s[3]; TRAIL.x = P.x; TRAIL.z = P.z; talk('맛있다! ' + s[4]) }]);
}
function trailStep(dt) { if (TRAIL.t <= 0) return; TRAIL.t -= dt; const d = Math.hypot(P.x - TRAIL.x, P.z - TRAIL.z); if (d < 1.1) return; TRAIL.x = P.x; TRAIL.z = P.z; if (d < 12) burst(V.sc, P.x - Math.sin(P.h) * .5, P.y + .7, P.z - Math.cos(P.h) * .5, TRAIL.c, P.ride ? 7 : 4, 4, 7) }

/* ================= 불꽃놀이: 밤하늘을 누르면 그 자리에서 불꽃이 터진다 ================= */
const FX = -163, FZ = 36, SKX = -170, FAR = 76, FC = 10, FN = 10; // 놀이공원 문 밖 바닷가. SKX: 불꽃이 퍼지는 하늘의 가운데
function shellM(x, y, z, kind) { // 불꽃 하나: 점 백여 개가 사방으로 퍼지며 떨어진다. 그리는 묶음은 하나
  const n = 240, g = new T.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), d = [], pal = [['#ff5a80', '#ffd6e4'], ['#ffd93b', '#fff6c8'], ['#58c6ff', '#e0f6ff'], ['#7dff9b', '#f0ffe8'], ['#c79bff', '#ffd6ff'], ['#ff5a48', '#ffd93b', '#58a6ff', '#5ccf76', '#ff9cc6']][kind % 6], q = new T.Color();
  for (let i = 0; i < n; i++) { const a = i / n * TAU; let v; if (kind % 4 === 1) { const s = Math.abs(((a / TAU * 5) % 1) - .5) * 2, r = lerp(.48, 1.15, s); v = [Math.sin(a) * r, Math.cos(a) * r, rnd(-.1, .1)] } else if (kind % 4 === 2) v = [16 * Math.sin(a) ** 3 / 15, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15, rnd(-.1, .1)]; else { const u = rnd(-1, 1), b = rnd(0, TAU), w = Math.sqrt(1 - u * u), r = i % 3 ? 1 : .55; v = [Math.cos(b) * w * r, u * r, Math.sin(b) * w * r] } d.push(v); q.set(pick(pal)); c.set([q.r, q.g, q.b], i * 3) }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); const mt = new T.PointsMaterial({ size: 1, map: DOT(), vertexColors: true, transparent: true, depthWrite: false, fog: false }), o = new T.Points(g, mt); o.frustumCulled = false; o.raycast = () => { }; let t = 0; const R = 9.5;
  o.tick = dt => { t += dt; const k = R * (1 - Math.exp(-2.6 * t)), f = 1.5 * t * t; for (let i = 0; i < n; i++) p.set([x + d[i][0] * k, y + d[i][1] * k - f, z + d[i][2] * k], i * 3); g.attributes.position.needsUpdate = true; mt.opacity = clamp(2.1 - t * .95, 0, 1); mt.size = 1.3 * clamp(1.25 - t * .35, .2, 1.1); return t < 2.2 }; o.tick(.01); o.end = () => { o.parent?.remove(o); g.dispose(); mt.dispose() }; return o;
}
let dot = null; const DOT = () => dot ??= canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) });
const firePic = () => thumb('firew', () => mk(rocketsM));
function askFire() { askPay({ name: '불꽃놀이', pic: firePic(), n: FC, q: '할까?', then: () => payOpen(FC, [FX, 1.6, FZ], openFire) }) }
const rocketsM = g => [[-.75, '#ff5a80', 0], [0, '#58a6ff', .5], [.75, '#ffd93b', .1]].forEach(([x, c, y], i) => { add(g, cyl(.045, .045, 2.2, 8), '#a5673f', x, 1.1 + y, 0); add(g, cyl(.26, .26, 1, 20), c, x, 2.1 + y, .1); add(g, cyl(.02, .36, .6, 20), W, x, 2.9 + y, .1); add(g, cyl(.27, .27, .16, 20), W, x, 1.9 + y, .1) });
function openFire() {
  const was = weather, m = { home: [FX, FZ + 2.6, '불꽃이 정말 예뻤다!'], eye: [SKX + .5, 3.2, 37.4, SKX + .5, 12, 67, 62] }, up = [], sh = []; let n = 0, t = 0, fin = 0, out = 0;
  const show = () => info(`불꽃놀이 ${n} / ${FN}`), shoot = (x, y) => { const o = add(V.sc, ball(.3, 10), glow('#fff3b8', 1), SKX + (x - SKX) * .3, 1, FAR, { flat: 1 }); up.push({ o, x0: o.position.x, x, y, t: 0, k: n + fin }); tone(500, 1700, 0, .75, 'sine', .07); noise(0, .6, 900, .05, 2600) };
  // 친구와 함께(duo.js): 친구가 쏘아 올린 불꽃도 내 하늘에서 터진다. 마지막 세 발의 자리를 알려서 소식이 한 번 빠져도 놓치지 않는다
  const LAST = [0, 0, 0], mem = {}; m.at = () => ({ x: SKX - .5, y: 0, z: 44.5, h: .2, r: 35, s: DUO.code('fire2', [n, ...LAST]) });
  m.pal = (r, dt) => { if (DUO.kindOf(r) !== 'fire2') return false; const i = DUO.pals('fire2').indexOf(r); r.tag.visible = true; DUO.put(r, SKX - .5 + [1.8, -1.8, 3.6][i % 3], 0, 44.5, .2 - i * .1, now < (r.fireT || 0) ? 'cheer' : 'stand', dt); return true };
  const palStep = () => { DUO.hello(m, 'fire2'); for (const r of DUO.pals('fire2')) { const [k, ...l] = DUO.read(r, 'fire2'), o = mem[r.id] ??= { k }; for (let i = Math.min(3, k - o.k); i-- > 0;) { shoot(SKX - 30 + Math.floor(l[i] / 24) * 60 / 63, 9 + l[i] % 24); r.fireT = now + 2.4 } o.k = k } };
  m.start = () => { WX.hold = nowS() + 300000; setWeather('night'); show(); V.sc.add(kid.g); kid.g.position.set(SKX - .5, 0, 44.5); kid.g.rotation.set(0, .2, 0); kid.pose = 'stand'; talk('깜깜한 밤하늘이야! 하늘을 콕 누르면 불꽃이 올라가!') };
  m.stop = () => { for (const u of up) V.sc.remove(u.o); for (const s of sh) s.end(); WX.hold = nowS() + 20000; setWeather(was) };
  m.down = () => { if (n >= FN || up.length > 4) return; const [x, y] = onPlane(FAR); n++; show(); LAST.unshift(Math.round((clamp(x, SKX - 30, SKX + 30) - SKX + 30) / 60 * 63) * 24 + Math.round(clamp(y, 9, 31) - 9)); LAST.length = 3; shoot(clamp(x, SKX - 30, SKX + 30), clamp(y, 9, 31)); if (n === FN) setTimeout(() => MINI === m && finale(), 1500) };
  const finale = () => { talk('마지막이야! 펑펑 터진다!'); for (let i = 0; i < 9; i++) setTimeout(() => { if (MINI !== m) return; fin++; shoot(SKX + [-20, 20, -10, 10, 0, -24, 24, -12, 12][i], [20, 20, 26, 26, 29, 13, 13, 17, 17][i]) }, 500 + i * 330); wait(m, 6.6, () => { if (!m.out) { m.out = 1; closeMini(...m.home) } }) };
  m.how = () => n < FN ? [onSky(n)] : null; const onSky = i => [SKX + [0, -12, 12][i % 3], 20, FAR];
  m.step = dt => {
    palStep(); t += dt; kid.step(dt, 0); for (const u of [...up]) { u.t += dt * 1.25; const k = Math.min(1, u.t), e = 1 - (1 - k) ** 2; u.o.position.set(lerp(u.x0, u.x, e), lerp(1, u.y, e), FAR); if (Math.random() < .7) burst(V.sc, u.o.position.x, u.o.position.y - .5, FAR, ['#ffd93b', '#fff3b8'], 1, 1, 5); if (k === 1) { V.sc.remove(u.o); up.splice(up.indexOf(u), 1); const s = shellM(u.x, u.y, FAR, u.k); V.sc.add(s); sh.push(s); noise(0, .9, 220, .45, 70); noise(.1, .9, 3600, .07, 1600); tone(90, 40, 0, .4, 'sine', .35); kid.pose = 'cheer'; kid.feel(u.k % 2 ? 'joy' : 'wow', 1.6); if (n === 3) say('우와! 정말 예쁘다!') } }
    for (const s of [...sh]) if (!s.tick(dt)) { s.end(); sh.splice(sh.indexOf(s), 1) }
  };
  eyeMini(m, 'play');
}

/* ================= 별나무: 꾹 누르고 있으면 별이 나무로 쏟아진다. 별을 먹을수록 커지고 새로운 것이 생긴다 ================= */
const TX = -37, TZ = -151, GROW = [5, 10, 10, 15, 20, 20, 25, 30, 30, 35], FULL = GROW.reduce((a, b) => a + b), RAIN = 20;
const GSAY = ['나무가 쑥 자랐다!', '잎이 몽글몽글 자랐다!', '꽃이 활짝 피었다!', '등불이 반짝반짝 켜졌다!', '그네가 생겼다!', '무지개가 떴다!', '작은 집이 생겼다!', '별 열매가 열렸다!', '반짝이 띠를 둘렀다!', '꼭대기에 왕별이 떴다! 별나무가 다 자랐다!'];
const stageOf = n => { let i = 0, a = 0; while (i < GROW.length && n >= a + GROW[i]) a += GROW[i++]; return [i, n - a] }, TR = { g: null, top: null, s: -1 };
function starTree(s) { // s: 자란 만큼 0~10
  const g = grp(), b = grp(g), h = 1.2 + s * .34, k = .55 + s * .055, leaf = ['#8be3a0', '#6fd39a', '#a9ecaa']; add(b, cyl(1.9, 2.1, .3, 40), W, 0, .12); add(b, cyl(1.7, 1.7, .1, 40), '#a06a43', 0, .28); add(b, cyl(.2 * k + .05, .5 * k, h, 18), '#a5744c', 0, .3 + h / 2); for (let i = 0; i < 4; i++) add(b, capsule(.13 * k, .5 * k), '#a5744c', Math.cos(i * 1.57 + .5) * .5 * k, .38, Math.sin(i * 1.57 + .5) * .5 * k, { r: [Math.sin(i * 1.57 + .5) * 1.1, 0, -Math.cos(i * 1.57 + .5) * 1.1] });
  const Y = .3 + h + .9 * k, R = (s < 1 ? .55 : 1.05 + s * .15), blobs = s < 2 ? [[0, 0, 0, 1]] : [[0, .15, 0, 1], [-.95, -.2, .1, .72], [.95, -.2, .1, .72], [0, -.15, .75, .7], [0, -.1, -.7, .7], [0, .85, 0, .72]]; blobs.forEach(([x, y, z, r], i) => add(b, ball(1, 20), leaf[i % 3], x * R, Y + y * R, z * R, { s: [r * R, r * R * .9, r * R] }));
  const skin = (a, e, o = 1) => { const i = e > .6 ? 5 : a < 1.2 ? 2 : a > 1.9 ? 1 : 3, q = blobs[i]; return [q[0] * R + Math.cos(a) * q[3] * R * o, Y + q[1] * R + (e - .5) * q[3] * R, q[2] * R + Math.abs(Math.sin(a)) * q[3] * R * o] };
  if (s > 2) for (let i = 0; i < 42; i++) { const a = i * 2.4, q = blobs[i % blobs.length], e = Math.sin(i * 1.7) * .6, c = Math.sqrt(1 - e * e); add(b, ball(.2, 10), ['#ff9cc6', W, '#ffd93b', '#ff86b5'][i % 4], q[0] * R + Math.cos(a) * c * q[3] * R, Y + q[1] * R + e * q[3] * R * .9, q[2] * R + Math.sin(a) * c * q[3] * R, { s: [1.2, 1, 1.2], flat: 1 }) }
  if (s > 3) for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .62 * R; add(b, cyl(.02, .02, .5, 6), '#5b6180', x, Y - .75 * R, .95 * R); add(b, ball(.22, 14), glow(['#ffb01f', '#ff5a80', '#58a6ff'][i % 3], .8), x, Y - .75 * R - .4, .95 * R) }
  if (s > 4) { const x = 1.35 * R; for (const d of [-.3, .3]) add(b, cyl(.03, .03, Y - .9, 6), W, x + d, (Y + .9) / 2, .35); add(b, rbox(.9, .12, .45, .05), '#ff7a59', x, .9, .35) }
  if (s > 5) ['#ff4b3e', '#ffb01f', '#ffe24a', '#5ccf76', '#58a6ff', '#9a63e0'].forEach((c, i) => add(b, torus(3.5 - i * .17, .09, Math.PI), c, 0, Y - .8, -1.6));
  if (s > 6) { const q = grp(b, -.9 * R, Y - 1.05 * R, 1.05 * R); add(q, rbox(1.2, 1, 1, .1), '#fff0c9', 0, .5); add(q, cyl(.05, 1.02, .7, 4), '#ff6b57', 0, 1.35, 0, { r: [0, .785, 0] }); add(q, rbox(.36, .6, .06, .03), '#3f7df0', 0, .36, .5); add(q, rbox(1.5, .12, 1.3, .05), '#a5673f', 0, -.02, .05) }
  if (s > 7) for (let i = 0; i < 10; i++) { const a = i * .63 + .2, [x, y, z] = [Math.cos(a) * 1.55 * R, Y + Math.sin(i * 2.1) * .55 * R + .2, .95 * R + Math.sin(i * 1.3) * .2]; add(b, starGeo(.24, .09), glow('#ffcf2e', .6), x * .8, y, z, { r: [0, 1.57, 0] }) }
  if (s > 8) for (let i = 0; i < 40; i++) { const a = i * .47, y = i / 40, r = (1.75 - y * 1) * R; add(b, ball(.1, 8), glow(['#fff3b8', '#ffd93b', '#ffb3cf', '#bfe9ff'][i % 4], .9), Math.cos(a) * r, Y - .7 * R + y * 1.9 * R, Math.sin(a) * r * .95, { flat: 1 }) }
  bake([b], stillMat); const top = grp(g, 0, Y + R * (s < 2 ? 1 : 1.5) + .7, 0); add(top, starGeo(s > 9 ? 1 : .34, s > 9 ? .3 : .12), glow('#ffcf2e', .6), 0, 0, 0, { r: [0, 1.57, 0] }); g.top = top; g.yy = Y; g.R = R; return g;
}
function treeShow() { const [s] = stageOf(S.pay.tree); if (TR.s === s) return; TR.s = s; if (TR.g) TR.at.remove(TR.g); TR.g = starTree(s); TR.at.add(TR.g) }
function openTree() {
  if (!TR.g) townNow(TX, TZ);
  const m = { home: [TX, TZ + 4.6, '별나무야, 또 올게!'] }; let held = false, tk = 0, n = 0, grow = 0, idle = 0, next = false, rain = 0;
  const eye = () => { const h = TR.g.yy; return [TX + .4, 2.2 + h * .25, TZ + 9.5 + h * 1.35, TX, h * .62 + .5, TZ, 50] }, need = () => { const [s, q] = stageOf(S.pay.tree); return s < GROW.length ? [q, GROW[s]] : [(S.pay.tree - FULL) % RAIN, RAIN] }, show = () => { const [a, b] = need(); info(`별나무 ${a} / ${b}`); gauge(a / b, '#ffd93b') };
  m.eye = eye(); const ask = () => talk(S.stars ? '화면을 꾹 누르면 별나무가 별을 먹어!' : '별이 다 떨어졌어! 별을 더 모아서 오자!');
  m.start = () => { starBox(1); V.sc.add(kid.g); kid.g.position.set(TX - 2.9, 0, TZ + 2.6); kid.g.rotation.set(0, 1.9, 0); kid.pose = 'stand'; show(); ask() }; m.stop = () => { starBox(); gauge(); treeShow() };
  m.down = () => { if (grow) { next = true; return } held = true; tk = 0; idle = 0; kid.pose = 'work'; if (!S.stars) { held = false; snd.no(); ask() } }; m.how = () => !grow && S.stars ? [[TX, TR.g.yy * .7, TZ + 2]] : null;
  const up = () => {
    const [s, q] = stageOf(S.pay.tree), full = s >= GROW.length && S.pay.tree > FULL; held = false; grow = .01; kid.pose = 'cheer'; kid.feel('joy', 4); snd.yay(); if (!full) { treeShow(); talk(GSAY[s - 1]); [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, i * .12, .35, 'triangle', .15)) } else { rain = 3.4; talk('우와! 별비가 내린다!') }
    for (let i = 0; i < 5; i++) setTimeout(() => MINI === m && burst(V.sc, TX + rnd(-2, 2), TR.g.yy + rnd(0, 2), TZ + 1.6, undefined, 26, 7), i * 260);
  };
  m.step = dt => {
    kid.step(dt, 0); if (held && pid === null) { held = false; if (!grow) kid.pose = 'stand' }
    if (held && (tk -= dt) < 0) { tk = Math.max(.1, .24 - n * .006); if (!S.stars) { held = false; kid.pose = 'stand'; snd.no(); ask() } else { stars(-1); S.pay.tree++; paySave(); n++; pb.lastChild.textContent = S.stars; flyStar([TX + rnd(-1, 1), TR.g.yy + rnd(-.4, .6), TZ + 1.5], 0, 34); const [a, b] = need(); tone(440 * 2 ** ((a || b) / b), 620 * 2 ** ((a || b) / b), .1, .12, 'triangle', .1); jelly(TR.g, .25); show(); if (!a) up() } }
    if (grow) { grow += dt; const k = Math.min(1, grow / .9); TR.g.scale.setScalar(rain ? 1 : .8 + .2 * k + Math.sin(k * 9) * .09 * (1 - k)); if (grow > 3.2) { grow = 0; n = 0; TR.g.scale.setScalar(1); kid.pose = 'stand'; show(); if (!S.stars) ask(); else if (next && pid !== null) m.down(); next = false } }
    if (rain > 0) { rain -= dt; for (let i = 0; i < 2; i++) burst(V.sc, TX + rnd(-7, 7), rnd(8, 12), TZ + rnd(-1, 5), ['#ffd93b', '#fff3b8'], 1, 1, 5) } const e = eye(); m.eye = m.eye.map((v, i) => lerp(v, e[i], Math.min(1, dt * 2))); if (!held && !grow && (idle += dt) > 9) { idle = 0; if (S.stars) ask() }
  };
  eyeMini(m, 'main');
}

/* ---------- 마을에 놓기 ---------- */
function gachaAt(s) { const [x, z, c] = GACHA[s], g = grp(V.sc, x, 0, z), o = gachaM(c, 1); g.add(o.g); o.g.scale.setScalar(.82); bake([o.g], stillMat); o.g.traverse(q => { if (q.isMesh) q.castShadow = false }); V.obs.push({ x, z, w: 1.2, d: 1 }); const a = V.act(g, '뽑기 기계', x, z + 2.3, 1.2, () => openGacha(s), 5.8); a.v = '뽑아 보기'; a.cost = GC }
// 별 쓰는 곳은 마을마다 나누어 둔다. 공룡 마을은 아준이네 마을과 이어진 땅이라 처음부터 짓고, 나머지는 그 마을을 지을 때 짓는다
function payInit() {
  gachaAt('m'); ROCKS.r = rockM('r'); TWN.sun.todo.push(() => { gachaAt('s'); ROCKS.s = rockM('s'); cartM(...CARTS.s) }); TWN.candy.todo.push(() => { cartM(...CARTS.c); townStars([[-150, -104], [-141, -119], [-159, -119]]) });
  TWN.park.todo.push(() => {
    ROCKS.m = rockM('m'); townStars([[-178, 24], [-190, 41], [-168, 41]]);
    const g = grp(V.sc, FX, 0, FZ), b = grp(g); add(b, rbox(3.4, 1.1, 1.5, .18), '#3f4fa8', 0, .6); add(b, rbox(3.7, .16, 1.8, .06), '#ffd93b', 0, 1.2); const q = grp(b, 0, 1.1, 0); q.scale.setScalar(.72); rocketsM(q); for (const s of [-1, 1]) add(b, cyl(.08, .08, 4.2), W, s * 1.6, 2.1, -.5); bake([b], stillMat); sign(g, '불꽃놀이', '#3f4fa8', 3.4, 0, 4.2, -.4); V.obs.push({ x: FX, z: FZ, w: 1.9, d: .95 }); const a = V.act(g, '불꽃놀이', FX, FZ + 2.5, 1.2, askFire, 5.6); a.v = '해 보기'; a.cost = FC
  });
  TWN.rain.todo.push(() => {
    gachaAt('r'); TR.at = grp(V.sc, TX, 0, TZ); treeShow(); V.obs.push({ x: TX, z: TZ, r: 2 }); const a = V.act(TR.at, '별나무', TX, TZ + 3.7, 1.4, openTree, 7); a.v = '별 주기'; V.steps.push((dt, t) => { TR.g.top.rotation.y += dt * 1.3; TR.g.top.position.y += Math.sin(t * 2.4) * dt * .25 })
  });
  V.steps.push(dt => { if (P.ride?.paid) P.ride.paid = now; trailStep(dt) });
}
const mpGac = s => ['뽑기 기계', GACHA[s][0], GACHA[s][1] + 2.4, GACHA[s][1], () => thumb('mpgac' + s, () => gachaM(GACHA[s][2]).g)], mpRock = k => [ROCK[k][5], ROCK[k][0], ROCK[k][1] + 2.5, ROCK[k][1], () => thumb('mprock' + k, () => ROCK[k][2]().g)], mpCart = k => ['간식 수레', CARTS[k][0], CARTS[k][1] + 2.5, CARTS[k][1], () => snackPic('heart')];
MPL.rain.push(['별나무', TX, TZ + 3.9, TZ, () => thumb('mptree', () => starTree(10))], mpGac('r')); MPL.sun.push(mpGac('s'), mpRock('s'), mpCart('s')); MPL.dino.push(mpGac('m'), mpRock('r')); MPL.candy.push(mpCart('c'));
MPL.park.push(['불꽃놀이', FX, FZ + 2.7, FZ, () => thumb('firew', () => mk(rocketsM))], mpRock('m'));
share({ FIG, figPic, capPic: () => capM('#ff5a80').g, openGacha, rideRock, openFire, firePic, openTree, SNACK, payLines: () => [...Object.values(FIG).flat().flatMap(([n]) => [n + '!', `반짝반짝 황금 ${n}!`]), ...Object.values(ROCK).map(r => r[5] + '!'), ...Object.values(SNACK).flatMap(s => [s[0] + '!', s[4]]), ...GSAY.flatMap(s => s.match(/[^!]+!/g).map(q => q.trim()))] });
})();
