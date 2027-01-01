// 숫자 공부(옆동네 학교 안): 공룡 태우며 세기(10까지), 자동차 더하기, 사과 빼기. 더하기와 빼기는 5까지에서 시작해 잘하면 10까지 늘어난다
let openNum; // 다른 파일도 읽고 바꾸는 값
(() => {
S.num = Object.assign({ add: 5, sub: 5 }, load('num', {}));
const NK = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘'], NC = ['영', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'], NS = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'], NJ = n => NS[n] + ([2, 4, 5, 9].includes(n) ? '는' : '은');
const appleM = p => { const g = grp(p); add(g, ball(.52, 18), '#f0483e', 0, .5, 0, { s: [1, .92, 1] }); add(g, cyl(.04, .05, .3, 8), '#7a4a2c', 0, 1.05); add(g, ball(.17, 10), '#5ccf76', .17, 1.1, 0, { s: [1.4, .4, .7] }); return g };
const coreM = p => { const g = grp(p); add(g, cyl(.12, .12, .5, 10), '#fff3d0', 0, .3); for (const y of [.07, .56]) add(g, cyl(.27, .27, .12, 14), '#f0483e', 0, y); return g };
const DC = [['#6fd38a', '#3fae67'], ['#8fd6f5', '#4f9fd0'], ['#ffb3cf', '#ff7fae'], ['#ffd76e', '#f0a92e'], ['#c5a8f5', '#8f6fe0']], dinoM = i => { const o = makeBrachio(...DC[i % 5]); o.g.scale.setScalar(.36); return o };
const NUMG = { count: ['공룡 세기', '#d6f3cf', () => dinoM(0).g], add: ['더하기', '#d3e8ff', () => { const g = grp(); for (const [x, c] of [[-1.5, '#ff5a48'], [1.500, '#3f9df5']]) { const q = makeCar(c).g; q.scale.setScalar(.6); q.position.x = x; g.add(q) } return g }], sub: ['빼기', '#ffe1de', () => { const g = grp(); appleM(g).position.x = -.65; coreM(g).position.x = .65; return g }] };
BIG.num = ['숫자 공부', '#fff0b3', () => blocks3(['1', '2', '3']), () => openNum()];

openNum = function () {
  const m = { sc: new T.Scene(), cam: a => { const d = clamp((a > 1 ? 15.5 : 12.6) / 2 / Math.tan(.314) / a, 12, 46); return [0, 3.4 + d * (a > 1 ? .24 : .3), d, 0, a > 1 ? .75 : .2, -.8] }, home: [7, -120.4, '숫자 놀이 또 하자!'], lum: [2.4, 2, [5, 15, 11], 13] }, sc = m.sc; sc.background = V.sky.sun;
  add(sc, new T.PlaneGeometry(160, 160), '#8fd977', 0, -.02, 0, { r: [-1.57, 0, 0], flat: 1 }); for (const [x, z, s] of [[-13, -11, 1.4], [-7, -13, 1.2], [8, -13, 1.3], [14, -10, 1.5], [0, -15, 1.4]]) tree(sc, x, z, s); for (let i = 0; i < 12; i++) add(sc, rbox(2, 1.1, .16, .06), ['#ff9a8f', '#ffe08a', '#a9dcf7', '#c9f0b8'][i % 4], -13 + i * 2.4, .55, -8);
  let set = grp(sc), kind = null, q = 0, good = 0, items = [], ans = 0, on = 0, asked = 0, miss = 0, idle = 0, bus = null, last = ''; const qbox = $('numq'), later = (s, f) => chain([s], [.01, () => MINI === m && f()]);
  const clear = () => { sc.remove(set); set = grp(sc); items = []; bus = null; qbox.hidden = true; $('minibar').innerHTML = '' }, info = t => $('mini-info').textContent = t;
  const cell = i => [(i % 5 - 2) * 2.25, i < 5 ? .9 : -1.5], hop1 = o => { o.j = 1 }, bar = h => { $('minibar').innerHTML = h; $('minibar').hidden = !h };
  const menu = () => { clear(); kind = null; info('숫자 공부'); bar(Object.entries(NUMG).map(([k, g]) => `<button data-num="${k}" style="background:${g[1]}"><img alt="" src="${thumb('num' + k, g[2])}"><span>${g[0]}</span></button>`).join('')); kid.pose = 'wave'; talk('어떤 숫자 놀이를 할까?') };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.position.set(-6.5, 0, .6); kid.g.rotation.set(0, .45, 0); menu() }; m.stop = () => { qbox.hidden = true };
  m.pick = k => { if (busy || kind) return; snd.tap(); kind = k; q = good = 0; kid.pose = 'stand'; next() };
  const next = () => { clear(); if (q >= 5) return finish(); q++; miss = 0; idle = 0; info(`${NUMG[kind][0]} ${q} / 5`); ({ count: qCount, add: qAdd, sub: qSub })[kind]() };
  const finish = () => { const up = kind !== 'count' && good >= 4 && S.num[kind] < 10; if (up) { S.num[kind]++; save('num', S.num) } stars(5); did('study'); snd.yay(); kid.pose = 'cheer'; for (let i = 0; i < 6; i++) setTimeout(() => MINI === m && burst(sc, rnd(-6, 6), rnd(3, 6), 0, undefined, 28, 7, 6), i * 300); talk(up ? `다 맞혔어! 이제 ${S.num[kind]}까지 해 보자! 별 다섯 개!` : '다섯 문제를 다 풀었어! 별 다섯 개!'); later(3.6, menu) };
  const right = t => { on = 0; if (!miss) good++; stars(1); snd.star(); kid.pose = 'cheer'; burst(sc, 0, 4, 1, undefined, 34, 7, 6); talk(t); later(2.6, () => { kid.pose = 'stand'; next() }) };
  const pickNum = (lo, hi) => { let n, i = 0; do n = lo + Math.floor(Math.random() * (hi - lo + 1)); while (kind + n === last && ++i < 9 && hi > lo); last = kind + n; return n };

  // 1. 말한 수만큼 공룡을 버스에 태우기
  const qCount = () => {
    ans = pickNum([2, 3, 5, 6, 8][q - 1], [4, 5, 7, 9, 10][q - 1]); asked = 0; bus = makeTruck('#ffc52e', 1); set.add(bus.g); bus.g.position.set(0, 0, -4.6); bus.g.rotation.y = Math.PI / 2; bus.g.scale.setScalar(1.15); const N = Math.min(12, ans + 2);
    for (let i = 0; i < N; i++) { const o = dinoM(i), row = i < 6 ? 0 : 1; o.x0 = (i % 6 - (Math.min(6, N - row * 6) - 1) / 2) * 1.95; o.z0 = row ? -1.3 : 1.1; o.g.position.set(o.x0, 0, o.z0); o.g.rotation.y = .5; o.g.userData.dn = o; set.add(o.g); items.push(o) } on = 1; ride(); bar(`<button class="ok" data-numgo>${ico('check')}출발!</button>`); talk(`공룡 ${NC[ans]} 마리를 버스에 태워 줘!`);
  };
  const ride = () => { qbox.innerHTML = `<b>${ans}</b><small>탄 공룡 <i>${asked}</i></small>`; qbox.hidden = false };
  const board1 = o => { if (o.in) { o.in = 0; o.fly = 1; asked--; snd.tap(); ride(); return } o.in = 1; o.fly = 1; asked++; idle = 0; tone(500 + asked * 45, 700 + asked * 60, 0, .14); say(NK[asked] + '!'); ride() };
  m.depart = () => { if (!on || busy) return; snd.tap(); if (asked === ans) { snd.horn(); bus.go = 1; return right(`${NC[ans]} 마리 출발! 정말 잘 셌어!`) } miss++; idle = 0; snd.no(); if (asked < ans) talk(`지금 ${NC[asked]} 마리야. ${NC[ans]} 마리까지 더 태우자!`.replace('지금 영 마리야. ', '')); else { const x = items.filter(o => o.in).slice(ans); for (const o of x) { o.in = 0; o.fly = 1; asked-- } ride(); talk(`${NC[x.length]} 마리가 더 탔었네! 이제 ${NC[ans]} 마리야. 출발을 눌러 봐!`) } };
  m.down = () => { if (!on || busy || kind !== 'count') return; ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(items.filter(o => !o.in).map(o => o.g), true)[0]; let g = h?.object; while (g && !g.userData.dn) g = g.parent; if (g) return board1(g.userData.dn); const p = items.filter(o => !o.in).map(o => { v3.copy(o.g.position).setY(1).project(cam); return [Math.hypot((v3.x - ptr.x) * cam.aspect, v3.y - ptr.y), o] }).sort((a, b) => a[0] - b[0])[0]; if (p && p[0] < .16) return board1(p[1]); if (asked && ray.intersectObject(bus.g, true)[0]) { board1(items.filter(o => o.in).at(-1)); say('한 마리 내렸어!') } };

  // 2, 3. 답 고르기
  const choices = () => { const s = new Set([ans]); for (const d of [1, -1, 2, -2, 3].sort((a, b) => Math.abs(a) - Math.abs(b) || Math.random() - .5)) if (s.size < 3 && ans + d > 0 && ans + d <= 10) s.add(ans + d); bar([...s].sort((a, b) => a - b).map(n => `<button class="nm" data-ans="${n}">${n}</button>`).join('')); on = 1 };
  const sum = (a, o, b, r = '?') => { qbox.innerHTML = `<b>${a}</b><em>${o}</em><b>${b}</b><em>=</em><b class="${r === '?' ? 'qm' : 'qy'}">${r}</b>`; qbox.hidden = false };
  let A = 0, B = 0; const word = () => kind === 'add' ? '대' : '개';
  m.answer = (n, el) => { if (!on || busy) return; if (n === ans) { sum(A, kind === 'add' ? '+' : '−', B, ans); for (const b of $('minibar').children) if (b !== el) b.style.visibility = 'hidden'; return right(kind === 'add' ? `맞았어! ${NS[A]} 더하기 ${NJ(B)} ${NS[ans]}!` : `맞았어! ${NS[A]} 빼기 ${NJ(B)} ${NS[ans]}!`) } miss++; snd.no(); el.disabled = true; el.classList.add('did'); together() };
  const together = () => { on = 0; talk('같이 세어 볼까?'); const l = items.filter(o => !o.gone); chain([1.2], ...l.map((o, i) => [.62, k => { if (k > .05 && o.said !== miss) { o.said = miss; hop1(o); tone(500 + i * 45, 640 + i * 50, 0, .12); say(NK[i + 1] + '!'); float(o, i + 1) } }]), [.5], [.01, () => { if (MINI !== m) return; on = 1; talk(`${kind === 'add' ? '모두' : '남은 사과는'} 몇 ${word()}일까? 다시 골라 봐!`) }]) };
  const float = (o, n) => { const s = new T.Sprite(new T.SpriteMaterial({ depthTest: false, map: canvasTex(96, 96, c => { c.fillStyle = '#ff5a48'; c.beginPath(); c.arc(48, 48, 44, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '62px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 48, 52) }) })); s.scale.setScalar(1.1); s.position.copy(o.g.position); s.position.y += 1.9; s.renderOrder = 9; set.add(s); setTimeout(() => s.parent?.remove(s), 5200) };
  const qAdd = () => {
    const X = S.num.add, n = pickNum(clamp(q, 2, X - 1), Math.min(X, 3 + q + Math.max(0, X - 6))); A = 1 + Math.floor(Math.random() * (n - 1)); B = n - A; ans = n; add(set, rbox(12.2, .06, 5.4, .02), '#8b93a8', 0, .01, -.3, { flat: 1 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) add(set, rbox(.1, .08, 1.9, .02), W, (i - 2.5) * 2.25, .02, r ? -1.5 : .9, { flat: 1 });
    for (let i = 0; i < n; i++) { const o = makeCar(i < A ? '#ff5a48' : '#3f9df5'); o.g.scale.setScalar(.42); const [x, z] = cell(i); o.g.position.set(i < A ? x : 14 + (i - A) * 2.6, 0, z); o.g.rotation.y = i < A ? 0 : -Math.PI / 2; o.x0 = x; set.add(o.g); items.push(o) }
    sum(A, '+', B); talk(`자동차 ${NC[A]} 대가 있어!`); later(2, () => { snd.horn(); talk(`${NC[B]} 대가 더 왔어!`); const l = items.slice(A), x0 = l.map(o => o.g.position.x); chain([1.7, k => l.forEach((o, i) => { const e = k * k * (3 - 2 * k); o.g.position.x = lerp(x0[i], o.x0, e); o.g.rotation.y = -Math.PI / 2 * (1 - Math.max(0, k - .75) * 4); o.step(.03, 6) })], [.5], [.01, () => { if (MINI !== m) return; choices(); talk('모두 몇 대일까?') }]) });
  };
  const qSub = () => {
    const X = S.num.sub, a = pickNum(clamp(q, 2, X - 1), Math.min(X, 3 + q + Math.max(0, X - 6))); A = a; B = 1 + Math.floor(Math.random() * (a - 1)); ans = a - B; add(set, rbox(12, .3, 5, .12), '#d99a5b', 0, .75, -.3); for (const x of [-5.4, 5.4]) for (const z of [-2.3, 1.7]) add(set, cyl(.18, .15, .7, 12), '#a5673f', x, .35, z);
    for (let i = 0; i < a; i++) { const g = appleM(set), [x, z] = cell(i); g.position.set(x, .9, z); items.push({ g, y0: .9 }) } const d = makeBrachio(); d.g.scale.setScalar(.62); d.g.position.set(12, 0, -4.4); d.g.rotation.y = -Math.PI / 2; set.add(d.g); m.dino = d;
    sum(A, '−', B); talk(`사과가 ${NC[A]} 개 있어!`); const eat = items.slice(ans).reverse(), mouth = new T.Vector3();
    later(2, () => { talk(`공룡이 ${NC[B]} 개를 냠냠 먹었어!`); chain([1.1, k => { d.g.position.x = lerp(12, 5.4, k); d.walk = k < 1 }], ...eat.map(o => [.75, k => { if (!o.from) { o.from = o.g.position.clone(); d.head?.getWorldPosition(mouth) } const e = Math.min(1, k * 1.3); o.g.position.lerpVectors(o.from, mouth, e); o.g.position.y += Math.sin(e * 3.14) * 1.2; o.g.scale.setScalar(1 - e * .75); if (k >= 1 && !o.gone) { o.gone = 1; set.remove(o.g); const c = coreM(set); c.scale.setScalar(.7); c.position.copy(o.from); noise(0, .09, 2200, .22); noise(.13, .09, 2200, .2) } }]), [.5], [.01, () => { if (MINI !== m) return; choices(); talk('사과가 몇 개 남았을까?') }]) });
  };
  m.step = dt => {
    for (const o of items) { if (o.j) { o.j = Math.max(0, o.j - dt * 2.4); o.g.position.y = (o.y0 || 0) + Math.sin(o.j * 3.14) * .8 } if (o.fly) { o.k = clamp((o.k || 0) + (o.in ? dt : -dt) * 2.1, 0, 1); const e = o.k; o.g.position.set(lerp(o.x0, clamp(o.x0 * .5, -2.4, 2.4), e), Math.sin(e * 3.14) * 2.2 + e * 1.4, lerp(o.z0, -4.6, e)); o.g.scale.setScalar(.36 * (1 - e * .72)); o.g.visible = e < .97; if (e === (o.in ? 1 : 0)) { o.fly = 0; if (o.in) { bus.hop = 1; burst(sc, o.g.position.x, 3, -3, ['#ffd93b', '#fff'], 5, 3) } } } if (kind === 'count') o.step(dt, 0) }
    if (bus) { bus.hop = Math.max(0, (bus.hop || 0) - dt * 4); bus.g.position.y = Math.sin(bus.hop * 3.14) * .18; bus.step(dt, bus.go ? 8 : 0); if (bus.go) bus.g.position.x += dt * 9 } if (kind === 'sub') m.dino?.step(dt, m.dino.walk ? 4 : 0);
    kid.g.position.set(cam.aspect > 1 ? -6.5 : -3, 0, cam.aspect > 1 ? .6 : 9.5); idle += dt; const b = $('minibar').querySelector('[data-numgo]'); if (b) b.classList.toggle('hint', on && asked === ans && idle > 2.5);
  };
  m.bar = 1; numM = m; openMini(m);
};
let numM = null;
$('minibar').addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d || MINI !== numM || !numM) return; if (d.num) numM.pick(d.num); if ('numgo' in d) numM.depart(); if (d.ans) numM.answer(+d.ans, b) });
share({ NK, NC, NS, NJ, appleM, DC });
})();
