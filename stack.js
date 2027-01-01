// 블럭쌓기: 좌우로 움직이는 것을 콕 눌러 떨어뜨려 쌓는다. 가운데가 맞으면 별, 한쪽으로 치우치면 흔들리다가 와르르. 서른 개까지
let openStack; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ stackTown });
S.stack = load('stack', {}); // 종류마다 가장 높이 쌓은 수
const STMAX = 30, STN = n => n <= 10 ? NK[n] : ['', '열', '스물', '서른'][n / 10 | 0] + (n % 10 ? NK[n % 10] : ''), STC = n => n === 20 ? '스무' : n <= 10 ? NC[n] : ['', '열', '스물', '서른'][n / 10 | 0] + (n % 10 ? NC[n % 10] : '');
const STCOL = ['#ff5a48', '#ffb01f', '#5ccf76', '#3f9df5', '#b98af0', '#ff86b5'];
// 이름, 단추 색, 너비, 높이, 모양(아래가 0, 앞이 z+)
const STK = {
  coin: ['동전', '#fff0b3', 2.9, .72, i => { const g = grp(), [a, b] = [['#ffc52e', '#ffe27a'], ['#cfd6e6', '#f2f5fc'], ['#e0955a', '#f7bd8a']][i % 3], m = mat(a, { roughness: .35, flatShading: true }); add(g, cyl(1.45, 1.45, .56, 30), m, 0, .36); for (const y of [.07, .65]) add(g, cyl(1.42, 1.42, .14, 36), b, 0, y); add(g, cyl(1.15, 1.15, .02, 36), a, 0, .725); add(g, starGeo(.75, .04), b, 0, .74, 0, { r: [0, 0, 1.57] }); return g }],
  block: ['블럭', '#ffe1de', 2.6, 1.25, i => { const g = grp(), c = STCOL[i % 6]; add(g, rbox(2.6, 1.25, 2.3, .12), c, 0, .625); for (const x of [-.65, .65]) for (const z of [-.55, .55]) add(g, cyl(.36, .36, .24), c, x, 1.34, z); return g }],
  dino: ['공룡', '#d6f3cf', 2.7, 1.3, i => { const g = grp(), [c, d] = DC[i % 5]; add(g, rbox(2.7, 1.1, 1.9, .5), c, 0, .75); add(g, rbox(1.7, .55, .3, .15), '#fff6dc', -.1, .62, .86); for (const x of [-.85, .85]) for (const z of [-.6, .6]) add(g, cyl(.3, .34, .42), d, x, .21, z); add(g, cyl(.04, .42, 1.3), c, -1.75, .95, 0, { r: [0, 0, 1.15] }); const h = grp(g, 1.55, .95, .75); add(h, ball(.62), c, 0, 0, 0, { s: [1.05, .95, 1] }); add(h, ball(.4), c, .12, -.16, .4, { s: [1.15, .8, 1] }); for (const s of [-1, 1]) { add(h, ball(.17, 14), W, s * .26, .2, .5); add(h, ball(.1, 12), K, s * .26, .2, .63, { flat: 1 }); add(h, ball(.035, 8), d, .12 + s * .13, -.05, .8, { flat: 1 }) } for (const x of [-.7, 0, .7]) add(g, cyl(.02, .2, .3, 4), d, x, .95, .97, { r: [1.57, 0, 0] }); return g }],
  car: ['자동차', '#d3e8ff', 2.6, 1.3, i => { const g = grp(), o = makeCar(STCOL[i % 6]), b = new T.Box3().setFromObject(o.g), s = b.getSize(new T.Vector3()); o.g.rotation.y = Math.PI / 2; o.g.scale.set(1.36 / s.y, 1.36 / s.y, 2.75 / s.z); o.g.position.y = -b.min.y * 1.36 / s.y; g.add(o.g); return g }]
};
BIG.stack = ['블럭쌓기', '#ffe1de', () => stackToy(), () => openStack()];
const stackToy = () => { const g = grp(); [0, .3, -.2, .15].forEach((x, i) => { const b = STK.block[4](i); b.position.set(x, i * 1.25, 0); g.add(b) }); return g };
const STAT = [-170, -127]; // 과자 도시 서쪽
function stackTown() { const g = grp(V.sc, STAT[0], 0, STAT[1]); add(g, cyl(1.7, 1.8, .16, 32), '#3f9df5', 0, .08); const b = stackToy(); b.scale.setScalar(.62); b.position.y = .16; b.rotation.y = .25; g.add(b); V.obs.push({ x: STAT[0], z: STAT[1], r: 1.6 }); V.act(g, '블럭쌓기', STAT[0], STAT[1] + 3, 1.2, () => openStack(), 4.6) }

let stackM = null;
openStack = function () {
  const A = 3.7, m = { sc: new T.Scene(), home: [STAT[0], STAT[1] + 3, '블럭 또 쌓자!'], lum: [2.4, 1.9, [5, 14, 12], 12] }, sc = m.sc, sky = [new T.Color('#8fd6f5'), new T.Color('#5a7fe0'), new T.Color('#1c2358')]; sc.background = sky[0].clone();
  // 땅, 높이마다 보이는 구름과 별과 달
  add(sc, new T.CircleGeometry(20, 60), '#93d279', 0, -.02, 0, { r: [-1.57, 0, 0], s: [2.6, 1, 1], flat: 1 }); for (const [x, z, s] of [[-12, -11, 1.4], [-7, -14, 1.2], [8, -13, 1.3], [13, -10, 1.5]]) tree(sc, x, z, s); add(sc, cyl(2.6, 2.9, .4, 40), '#d99a5b', 0, .2);
  const puff = (p, x, y, z, s) => { const g = grp(p, x, y, z); for (const [a, b, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.15, .8], [.4, .4, .7]]) add(g, ball(r, 16), mat('#fff', { emissive: '#dff2ff', emissiveIntensity: .35 }), a, b, 0, { s: [1, .75, .7], flat: 1 }); g.scale.setScalar(s); return g };
  for (let i = 0; i < 11; i++) puff(sc, (i % 2 ? 1 : -1) * (5 + i * 37 % 6), 8 + i * 2.3, -7 - i % 3 * 2, 1 + i % 3 * .3); const night = grp(sc); for (let i = 0; i < 46; i++) add(night, ball(.06 + i % 3 * .035, 6), glow('#fff6c4', 1), i * 53 % 34 - 17, i * 29 % 30 - 16, -13, { flat: 1 }); add(night, ball(2, 28), glow('#fff0b0', .5), 4.2, 2.4, -9, { flat: 1 });
  const seat = puff(sc, 0, 0, 0, .8), hook = grp(sc), rope = add(hook, cyl(.05, .05, 14, 8), '#5b6180', 0, 7.6); add(hook, rbox(1.5, .22, .5, .1), '#ff5a48', 0, .5); for (const s of [-1, 1]) add(hook, rbox(.16, .6, .4, .07), '#ff5a48', s * .7, .22); rope.castShadow = false;
  const beamM = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .3, depthWrite: false }), beam = new T.Mesh(new T.PlaneGeometry(1, 1), beamM); sc.add(beam); beam.visible = hook.visible = false;
  let kind = 'block', phase = 'wait', L = [], loose = [], cur = null, x = 0, dir = 1, t = 0, view = 3.2, shake = 0, tilt = 0, slips = 0, warned = 0, idle = 0, high = 0; const qbox = $('numq'), w = () => STK[kind][2], hh = () => STK[kind][3], top = () => .4 + L.length * hh(), tx = () => L.at(-1)?.x ?? 0;
  m.cam = a => { const d = clamp((a > 1 ? 11 : 10) / .65 / a, 17, 40), y = view + (a > 1 ? 0 : 1); return [0, y + 2.6, d, 0, y - .1, 0] };
  const count = n => { qbox.innerHTML = `<b>${n}</b>`; qbox.hidden = !n }, info = () => $('mini-info').textContent = `${STK[kind][0]}쌓기` + (S.stack[kind] ? ` 최고 ${S.stack[kind]}` : '');
  const cards = on => { $('minibar').innerHTML = on ? Object.entries(STK).map(([k, s]) => `<button data-stk="${k}" class="${on === k ? 'hint2' : ''}" style="background:${s[1]}"><img alt="" src="${thumb('stk' + k, () => s[4](k === 'car' ? 0 : k === 'block' ? 3 : 0))}"><span>${s[0]}</span></button>`).join('') : ''; $('minibar').hidden = !on };
  const wipeAll = () => { for (const o of [...L, ...loose]) sc.remove(o.g); if (cur) sc.remove(cur.g); L = []; loose = []; cur = null; hook.visible = beam.visible = false; count(0) };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, .5, 0); kid.pose = 'wave'; phase = 'menu'; $('mini-info').textContent = '블럭쌓기'; cards(1); talk('무엇을 쌓아 볼까?') }; m.stop = () => { qbox.hidden = true; $('minibar').innerHTML = '' };
  m.pick = k => { if (phase !== 'menu' && phase !== 'again') return; snd.tap(); kind = k; wipeAll(); night.position.y = STMAX * hh(); cards(0); kid.pose = 'stand'; slips = warned = tilt = shake = 0; info(); fresh(.9); talk('초록빛이 되면 콕 눌러 봐!') };
  const fresh = s => { phase = 'wait'; t = s }, hang = () => { const g = STK[kind][4](L.length); sc.add(g); cur = { g, x: 0, y: 0, k: 0 }; dir = -dir; x = -dir * A; phase = 'move'; idle = 0 };
  const near = () => slips > 1 ? .62 : .44; // 이만큼 가까우면 초록빛과 별. 두 번 놓치면 더 쉽게
  m.how = () => phase === 'menu' ? [barBtn()] : phase === 'move' ? [[tx(), top() + .3, 0]] : null;
  m.down = () => { if (phase === 'again' && t <= 0) return m.pick(kind); if (phase !== 'move') return; phase = 'drop'; cur.v = 0; beam.visible = false; tone(620, 300, 0, .22, 'sine', .1) };
  // 위에 얹힌 것들의 무게 중심이 받치는 것 밖으로 나가면 무너진다. 돌려주는 값: 가장 위태로운 정도(1이면 무너짐)와 방향
  const lean = () => { let r = 0, s = 0, sum = 0; for (let i = L.length - 1, n = 1; i > 0; i--, n++) { sum += L[i].x; const d = (sum / n - L[i - 1].x) / (w() / 2); if (Math.abs(d) > r) { r = Math.abs(d); s = Math.sign(d) } } return [r, s] };
  const toss = (o, s, k) => { o.vx = s * k; o.vy = rnd(.5, 2); o.vz = rnd(-.6, 1.6); o.w = -s * rnd(1.5, 3.5); o.life = 5; loose.push(o) };
  const land = () => {
    const d = cur.x - tx(), n = L.length + 1, o = cur; cur = null; hook.visible = false; o.y = top();
    if (Math.abs(d) > w() / 2) { slips++; toss(o, Math.sign(d), Math.abs(d) > w() ? 0 : 2.6); if (!o.vx) o.vy = -9; snd.no(); talk(slips > 1 ? '괜찮아! 천천히 다시 해 보자!' : '아이쿠! 미끄러졌다!'); return fresh(.9) }
    slips = 0; did('stack'); // 자리는 고쳐 주지 않는다. 떨어진 그대로(o.x) 쌓인다
    const hit = n > 1 && Math.abs(d) < near(); o.sq = 1; L.push(o); kid.bounce(.07); count(n); tone(150, 70, 0, .18, 'square', .12); noise(0, .12, 600, .22); tone(380 + n * 18, 420 + n * 22, .04, .16, 'triangle', .12); const [r, s] = lean(); tilt = r; shake = Math.max(.25, r);
    if (r > 1) return fall(s); if (hit) { stars(1); snd.star(); cheer(1); burst(sc, o.x, o.y + .3, 1.4, ['#ffd93b', '#fff', '#5ccf76'], 16, 4) }
    if (n === STMAX) return win(); if (n % 10 === 0) { snd.yay(); stars(5); cheer(2); for (let i = 0; i < 4; i++) setTimeout(() => MINI === m && burst(sc, rnd(-4, 4), top() + rnd(0, 3), 0, undefined, 26, 6, 6), i * 250); talk(`${STN(n)}! 우와, 정말 높다! 별 다섯 개!`); return fresh(2.6) }
    if (r > .7 && warned < n - 3) { warned = n; kid.feel('wow', 2); talk(`${STN(n)}! 흔들흔들! 조심조심!`) } else if (hit && Math.abs(d) < .15) talk(`${STN(n)}! 딱 맞았다!`); else say(STN(n) + '!'); fresh(.55);
  };
  const best = n => { const up = n > (S.stack[kind] || 0); if (up) { S.stack[kind] = n; save('stack', S.stack) } info(); return up };
  const fall = s => { const n = L.length - 1; count(n); const had = S.stack[kind], up = best(n); L.forEach((o, i) => toss(o, s, .5 + i * .22 + rnd(0, .8))); L = []; phase = 'again'; t = 2.2; m.show = 1; snd.no(); for (let i = 0; i < 6; i++) { noise(i * .13, .16, 500 + i * 60, .28); tone(200 - i * 14, 80, i * .13, .14, 'square', .08) } kid.pose = 'stand'; talk(`와르르! ${STC(n)} 개 쌓았어!` + (up && had ? ' 새 기록이야!' : '')) };
  const win = () => { best(STMAX); phase = 'again'; t = 6; m.show = 1; stars(10); snd.yay(); kid.pose = 'cheer'; for (let i = 0; i < 10; i++) setTimeout(() => MINI === m && burst(sc, rnd(-5, 5), top() + rnd(-3, 3), 0, undefined, 30, 7, 6), i * 350); talk('서른! 달까지 닿았어! 최고야! 별 열 개!') };
  m.step = dt => {
    dt = Math.min(dt, .05); t -= dt; if (phase === 'wait' && t <= 0) hang(); if (phase === 'again' && t <= 0 && m.show) { m.show = 0; cards(kind); kid.pose = 'wave'; talk('또 쌓아 볼까?') }
    const T0 = top(), my = T0 + 2.6; view = lerp(view, phase === 'again' && !L.length ? 3.2 : Math.max(3.2, T0 + 1), Math.min(1, dt * (phase === 'again' ? 1.6 : 3)));
    if (cur) {
      if (phase === 'move') { x += dir * dt * (1.9 + L.length * .06) * (slips > 1 ? .65 : 1); if (Math.abs(x) > A) { x = Math.sign(x) * A; dir = -Math.sign(x) } cur.k = Math.min(1, cur.k + dt * 4); cur.x = clamp(tx(), -1.5, 1.5) + x; cur.y = my + (1 - cur.k) * 3; const ok = Math.abs(cur.x - tx()) < near(); beam.visible = true; beamM.color.set(ok ? '#2fd35a' : '#ffffff'); beamM.opacity = ok ? .6 : .28; beam.scale.set(w() * .92, cur.y - T0, 1); beam.position.set(cur.x, (cur.y + T0) / 2, 0); if ((idle += dt) > 9) { idle = -6; talk('초록빛이 되면 콕 눌러 봐!') } hook.visible = true; hook.position.set(cur.x, cur.y + hh(), 0) }
      else { cur.v += dt * 34; cur.y -= cur.v * dt; hook.position.y += dt * 5; if (cur.y <= T0) { cur.y = T0; land() } }
      if (cur) cur.g.position.set(cur.x, cur.y, 0)
    }
    shake = Math.max(tilt > .55 ? tilt * .4 : 0, shake - dt * .7); const sw = Math.sin(now * 5) * shake * .3; for (const o of L) { const f = L.length > 1 ? (o.y / T0) ** 1.5 : 0; o.sq = Math.max(0, (o.sq || 0) - dt * 4); const q = Math.sin(o.sq * 6.3) * o.sq * .16; o.g.visible = o.y > view - 16; o.g.position.set(o.x + sw * f, o.y, 0); o.g.rotation.z = -sw * f * .12; o.g.scale.set(1 + q, 1 - q, 1 + q) }
    for (let i = loose.length; i--;) { const o = loose[i]; o.vy -= dt * 16; o.g.visible = true; o.x += o.vx * dt; o.y += o.vy * dt; o.g.rotation.z += o.w * dt; o.g.position.set(o.x, o.y, o.g.position.z + o.vz * dt); if (o.y < .35 && o.vy < 0) { o.y = .35; if (o.vy < -4) noise(0, .06, 500, .08); o.vy *= -.38; o.vx *= .6; o.vz *= .6; o.w *= .5; if (o.vy < 1) o.vy = 0 } if ((o.life -= dt) < 0 && (phase !== 'again')) { sc.remove(o.g); loose.splice(i, 1) } }
    const wide = cam.aspect > 1, ky = Math.max(0, view - (wide ? 3.6 : Math.min(6.4, camP.z * .325 - 2.1))); kid.g.position.set(wide ? -5.6 : -3.4, ky, wide ? .5 : 1.5); seat.visible = ky > .05; seat.position.set(kid.g.position.x, ky - .5, kid.g.position.z);
    high = lerp(high, L.length / STMAX, Math.min(1, dt * 1.5)); const h = clamp(high * 1.25 - .2, 0, 1); night.visible = h > .3; h < .5 ? sc.background.lerpColors(sky[0], sky[1], h * 2) : sc.background.lerpColors(sky[1], sky[2], h * 2 - 1); if (m.light) { const y = view - 3.2; m.light.position.set(5, 14 + y, 12); m.light.target.position.set(0, y, 0) }
  };
  m.peek = () => ({ phase, n: L.length, x: cur ? cur.x - tx() : null, xs: L.map(o => o.x), near: near(), t, r: lean()[0], best: S.stack[kind], loose: loose.length }); m.bar = 1; stackM = m; openMini(m);
};
$('minibar').addEventListener('click', e => { const k = e.target.closest('button')?.dataset.stk; if (k && stackM && MINI === stackM) stackM.pick(k) });
// 다른 손가락이 화면에 닿아 있어도 누를 수 있게
gl.addEventListener('pointerdown', e => { if (stackM && MINI === stackM && pid !== null && e.pointerId !== pid) stackM.down() });
share({ STAT, STN, STC, stackToy });
})();
