// 학교와 유치원 놀이. 학교: 숫자(num.js), 한글, 영어, 모양, 순서, 크기 비교. 유치원: 율동, 짝 맞추기. 틀려도 잃는 것은 없고 다시 고른다
// 그림 낱말: [한글, 영어, 모양]
const EDU = {
  apple: ['사과', 'apple', () => foodM('apple')], banana: ['바나나', 'banana', () => foodM('banana')], carrot: ['당근', 'carrot', () => foodM('carrot')], berry: ['딸기', 'strawberry', () => foodM('berry')], milk: ['우유', 'milk', () => foodM('milk')], tomato: ['토마토', 'tomato', () => foodM('tomato')], mushroom: ['버섯', 'mushroom', () => foodM('mushroom')],
  car: ['자동차', 'car', () => makeCar().g], plane: ['비행기', 'airplane', () => makePlane().g], dino: ['공룡', 'dinosaur', () => makeBrachio().g], robot: ['로봇', 'robot', () => makeRobot().g], dog: ['강아지', 'dog', () => makeDog({ fat: 1.1, collar: '#3f9df5' }).g], tree: ['나무', 'tree', () => tree(grp(), 0, 0)], star: ['별', 'star', () => { const g = grp(); add(g, starGeo(1, .3), '#ffc52e', 0, 0, 0, { r: [0, Math.PI / 2, 0] }); return g }], house: ['집', 'house', () => makeHouse({ wall: '#fff0c9', roof: '#ff6b57', name: '집', door: '#3f7df0' })]
};
const foodM = k => { const g = grp(); FOOD[k][1](g); return g }, eduPic = k => `<img alt="" src="${thumb('edu' + k, EDU[k][2])}">`;
const HANW = ['apple', 'banana', 'carrot', 'berry', 'milk', 'tomato', 'mushroom', 'car', 'plane', 'dino', 'robot', 'dog', 'tree'], ENGW = ['apple', 'banana', 'carrot', 'milk', 'tomato', 'car', 'plane', 'dino', 'robot', 'dog', 'tree', 'star', 'house'], SEQW = ['apple', 'banana', 'berry', 'carrot', 'tomato', 'milk'];
const SHP = { circle: ['동그라미를', '<circle cx="50" cy="50" r="41"/>'], tri: ['세모를', '<path d="M50 10L93 87H7z"/>'], sq: ['네모를', '<path d="M12 12h76v76H12z"/>'], star: ['별을', '<path d="M50 6l13 29 31 3-23 21 6 31-27-16-27 16 6-31L6 38l31-3z"/>'], heart: ['하트를', '<path d="M50 89C-14 46 18-2 50 27 82-2 114 46 50 89z"/>'] };
const SHC = [['빨간', '#ff5a48'], ['파란', '#3f9df5'], ['노란', '#ffc52e'], ['초록', '#5ccf76'], ['보라', '#a877ee']], shapeSvg = (k, c) => `<svg class="shp" viewBox="0 0 100 100" aria-hidden="true"><g fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round">${SHP[k][1]}</g></svg>`;
const fitTo = (o, s) => { const g = grp(), b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), k = s / Math.max(z.x, z.y, z.z); o.scale.multiplyScalar(k); o.position.sub(c.multiplyScalar(k)); o.position.y += z.y * k / 2; g.add(o); return g };
const shuf = l => { const a = [...l]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const SUBJ = {
  num: ['숫자 공부', '#fff0b3', () => blocks3(['1', '2', '3'])], han: ['한글 공부', '#ffe1de', () => blocks3(['가', '나', '다'])], eng: ['영어 공부', '#d3e8ff', () => blocks3(['A', 'B', 'C'])],
  shape: ['모양 공부', '#ffe1ef', () => { const g = grp(); add(g, ball(.62), '#ff5a48', -1.2, .62, 0); add(g, rbox(1.1, 1.1, 1.1, .1), '#3f9df5', .2, .55, 0); add(g, starGeo(.75, .3), '#ffc52e', 1.6, .7, 0, { r: [0, Math.PI / 2, 0] }); return g }],
  seq: ['순서 공부', '#d6f3cf', () => { const g = grp(); ['apple', 'banana', 'apple'].forEach((k, i) => { const o = fitTo(EDU[k][2](), 1.1); o.position.x = (i - 1) * 1.25; g.add(o) }); return g }], cmp: ['크기 비교', '#e6dcff', () => { const g = grp(); [[.7, -1.4], [.35, 1.4]].forEach(([s, x], i) => { const o = makeBrachio(...DC[i]).g; o.scale.setScalar(s); o.position.x = x; g.add(o) }); return g }]
};
const KIND = {
  dance: ['율동 시간', '#ffe1ef', () => { const k = makeKid(WEAR0); k.pose = 'cheer'; for (let i = 0; i < 20; i++) k.step(.05); return k.g }],
  pair: ['짝 맞추기', '#d3e8ff', () => { const g = grp(); for (const [x, r, c] of [[-.7, .15, '#ff86b5'], [.7, -.15, '#58a6ff']]) { const q = grp(g, x, 0, 0); q.rotation.z = r; add(q, rbox(1.4, 1.9, .16, .08), W); add(q, rbox(1.15, 1.6, .06, .03), c, 0, 0, .08); add(q, starGeo(.4, .1), '#ffd93b', 0, 0, .16, { r: [0, Math.PI / 2, 0] }) } return g }]
};
const MOVES = { wave: '손 흔들기!', cheer: '만세!', sit: '앉기!', turn: '빙글빙글!', jump: '점프!' };
// 율동은 팔을 옆으로 크게 벌려 멀리서도 동작이 보이게 한다
const bigArms = (k, mv, t) => k.arms.forEach((a, i) => { if (mv === 'cheer' || mv === 'jump' || (mv === 'wave' && i)) { a.rotation.x = 0; a.rotation.z = a.s * (mv === 'wave' ? 1.75 + Math.sin(t * 14) * .4 : 1.8 + Math.sin(t * 9) * .2) } });
const movePic = k => { const q = makeKid(FR.juwoo.wear); q.pose = k === 'turn' ? 'stand' : k === 'jump' ? 'cheer' : k; for (let i = 0; i < 24; i++) q.step(.05); bigArms(q, k, 0); if (k === 'turn') { q.g.rotation.y = 2.6; const g = grp(); g.add(q.g); add(g, torus(1.25, .1, 4.6), '#ff7a59', 0, 1, 0, { r: [1.45, 0, .4] }); return g } if (k === 'jump') { const g = grp(); g.add(q.g); q.g.position.y = 1; add(g, cyl(.8, .8, .06), '#8b93b8', 0, 0, 0); for (const x of [-.6, .6]) add(g, capsule(.07, .5), '#ff7a59', x, .55, 0); return g } return q.g };

let classM = null;
const openSchool = () => openClass(SUBJ, '학교', [7, -120.4, '학교에 또 오자!'], '어떤 공부를 할까?');
const openKinder = () => openClass(KIND, '유치원', [26, 52, '유치원에 또 오자!'], '유치원에서 무엇을 하고 놀까?');
BIG.school = ['학교', '#d3e8ff', () => makeSchool(), () => openSchool()]; BIG.kinder = ['유치원', '#ffe1ef', () => KIND.pair[2](), () => openKinder()];
function openClass(cards, title, home, ask0) {
  const kin = cards === KIND, wide = () => cam.aspect > 1, m = { sc: new T.Scene(), cam: a => { const d = clamp((a > 1 ? 15.5 : 11.5) / 2 / Math.tan(.314) / a, 12, 46); return [0, 3.2 + d * (a > 1 ? .16 : .2), d, 0, a > 1 ? 1.5 : 1, -.8] }, home, lum: [2.4, 1.7, [5, 15, 11], 13] }, sc = m.sc, qbox = $('numq'); sc.background = new T.Color(kin ? '#ffe9f1' : '#e3f1fb');
  // 교실
  add(sc, new T.PlaneGeometry(60, 60), texMat((() => { const t = floorTex([kin ? '#ffd9a8' : '#e2b27d', 'wood']); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(5, 5); return t })()), 0, 0, 0, { r: [-1.57, 0, 0], flat: 1 }); add(sc, new T.PlaneGeometry(60, 24), kin ? '#ffe3ee' : '#d5ebfa', 0, 12, -6.5, { flat: 1 }); add(sc, rbox(60, .5, .2, .06), W, 0, .25, -6.4);
  add(sc, rbox(9.6, 4.6, .3, .12), '#c98f5e', 0, 3.7, -6.3); add(sc, rbox(9, 4, .2, .04), kin ? '#5a8ee0' : '#3d7a5e', 0, 3.7, -6.15); add(sc, rbox(9, .2, .5, .06), '#a5673f', 0, 1.5, -6); for (const x of [-8.6, 8.6]) { add(sc, rbox(3.4, 3, .2, .08), W, x, 4.2, -6.35); add(sc, rbox(3, 2.6, .14, .04), mat('#8edcff', { emissive: '#7fd6f7', emissiveIntensity: .5 }), x, 4.2, -6.28); add(sc, rbox(.12, 2.6, .1, .03), W, x, 4.2, -6.2) } ['#ff5a48', '#ffb01f', '#ffd93b', '#5ccf76', '#58a6ff', '#b98af0'].forEach((c, i) => add(sc, new T.CircleGeometry(.42, 3), c, -4.2 + i * 1.7, 6.35, -6, { r: [0, 0, -Math.PI / 2], flat: 1 }));
  const tc = makeKid({ ...WEAR0, hat: 'none', acc: 'none', pants: 'jean', hair: 'black' }, 9); dressUp(tc, ['#a877ee', '#ffffff', 'button'], '#fff3dd', '#ff7a59'); tc.tuft.visible = false; tc.g.scale.setScalar(1.12); sc.add(tc.g);
  const mates = kin ? [['haechan', 1], ['juwoo', 2], ['ajun', 0]].filter(([, n]) => !played(n)).map(([k, n]) => { const q = makeKid(n ? FR[k].wear : { ...WEAR0, ...load('wear', {}) }, n); sc.add(q.g); return q }) : [];
  const actors = [tc, ...mates], acts = new Map(); let set = grp(sc), kind = null, q = 0, on = 0, miss = 0, cur = null, items = [], bag = [], round = 0, later = (s, f) => chain([s], [.01, () => MINI === m && f()]);
  const bar = h => { $('minibar').innerHTML = h; $('minibar').hidden = !h; $('minibar').classList.toggle('many', h.split('<button').length > 5) }, info = t => $('mini-info').textContent = t, show = h => { qbox.innerHTML = h; qbox.hidden = !h };
  const clear = () => { sc.remove(set); set = grp(sc); items = []; cur = null; on = 0; show(''); bar('') };
  const menu = () => { clear(); kind = null; info(title); bar(Object.entries(cards).map(([k, c]) => `<button data-cls="${k}" style="background:${c[1]}"><img alt="" src="${thumb('cls' + k, c[2])}"><span>${c[0]}</span></button>`).join('')); kid.pose = tc.pose = 'wave'; talk(ask0) };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, .45, 0); menu() }; m.stop = () => { show(''); $('minibar').classList.remove('many') };
  m.pick = k => { if (busy || kind) return; snd.tap(); if (k === 'num') { m.stop(); return openNum() } kind = k; q = 0; round = 0; bag = []; kid.pose = tc.pose = 'stand'; next() };
  const draw = l => { if (!bag.length) bag = shuf(l); return bag.pop() }; // 다섯 문제 안에서는 같은 것이 또 나오지 않는다
  const next = () => { clear(); if (q >= 5) return finish(); q++; miss = 0; info(`${cards[kind][0]} ${q} / 5`); if (kind === 'pair') return pairs(); if (kind === 'dance') return dance(); cur = ({ han: qHan, eng: qEng, shape: qShape, seq: qSeq, cmp: qCmp })[kind](); on = 1; if (cur.q) show(cur.q + `<i class="again">${ico('sound')}</i>`); bar((cur.o || []).map(([h, v, c]) => `<button class="nm ${c || ''}" data-pickv="${v}">${h}</button>`).join('')); cur.ask ? cur.ask() : talk(cur.say) };
  const finish = () => { stars(5); snd.yay(); for (const a of [kid, ...actors]) a.pose = 'cheer'; for (let i = 0; i < 6; i++) setTimeout(() => MINI === m && burst(sc, rnd(-6, 6), rnd(3, 6), 0, undefined, 28, 7, 6), i * 300); talk('정말 잘했어! 별 다섯 개!'); later(3.6, menu) };
  const right = t => { on = 0; stars(1); snd.star(); kid.pose = tc.pose = 'cheer'; burst(sc, 0, 4, 1, undefined, 34, 7, 6); talk(t); later(2.8, () => { kid.pose = tc.pose = 'stand'; next() }) }, wrong = t => { miss++; snd.no(); talk(t) };
  m.answer = (v, el) => { if (!on || busy || !cur) return; if (v !== String(cur.a)) { el.disabled = true; el.classList.add('did'); return wrong(cur.no?.(v) || '다시 찾아볼까?') } for (const b of $('minibar').children) if (b !== el) b.style.visibility = 'hidden'; cur.done?.(); right(cur.ok) };
  m.again = () => { if (on && !busy && cur) { snd.tap(); cur.ask ? cur.ask() : talk(cur.say) } };
  const big = (k, s = 3.4) => { const g = fitTo(EDU[k][2](), wide() ? s : s * 1.45); set.add(g); g.position.set(0, .1, wide() ? -.6 : 1.5); items.push({ g, spin: 1 }); return g };

  /* 한글: 그림 이름의 첫 글자 찾기 */
  const qHan = () => { const k = draw(HANW), w = EDU[k][0], a = w[0]; big(k); return { a, q: `<b class="qm">?</b><b>${w.slice(1)}</b>`, say: `${w}! 어떤 글자로 시작할까?`, o: shuf([a, ...shuf(HANW.map(x => EDU[x][0][0]).filter(x => x !== a)).slice(0, 2)]).map(x => [x, x]), no: v => v + '! 다시 찾아볼까?', ok: `맞았어! ${w}!`, done: () => show(`<b class="qy">${a}</b><b>${w.slice(1)}</b>`) } };
  /* 영어: 들은 낱말의 그림 찾기 */
  const qEng = () => { const k = draw(ENGW), w = EDU[k][1]; return { a: k, q: `<b class="en">${w}</b>`, say: `${w}! 어느 그림일까?`, o: shuf([k, ...shuf(ENGW.filter(x => x !== k)).slice(0, 2)]).map(x => [eduPic(x), x, 'pic']), no: v => EDU[v][1] + '! 다시 찾아볼까?', ok: `맞았어! ${w}!`, done: () => { big(k); show(`<b class="en">${w}</b><b class="qy ko">${EDU[k][0]}</b>`) } } };
  /* 모양: 처음 두 문제는 같은 모양, 다음은 색깔까지 */
  const qShape = () => {
    const k = draw(Object.keys(SHP)), l = Object.keys(SHP).filter(x => x !== k); if (q < 3) return { a: k, q: shapeSvg(k, '#aab2cc'), say: `${SHP[k][0]} 찾아봐!`, o: shuf([k, ...shuf(l).slice(0, 2)]).map((x, i) => [shapeSvg(x, SHC[(i + q) % 5][1]), x]), ok: '맞았어! 정말 잘 찾았어!' };
    const [c, d] = shuf(SHC), s = shuf(l)[0]; return { a: k + c[1], q: `<b class="tx" style="color:${c[1]}">${c[0]}</b><b class="tx">${SHP[k][0].slice(0, -1)}</b>`, say: `${c[0]} ${SHP[k][0]} 찾아봐!`, o: shuf([[k, c], [k, d], [s, c]]).map(([x, e]) => [shapeSvg(x, e[1]), x + e[1]]), ok: '맞았어! 정말 잘 찾았어!' }
  };
  /* 순서: 되풀이되는 규칙 찾기 */
  const qSeq = () => {
    const [A, B, C] = shuf(SEQW), l = (q < 3 ? [A, B, A, B, A] : q === 3 ? pick([[A, A, B, A, A], [A, B, B, A, B]]) : [A, B, C, A, B]), a = q < 3 || q === 3 ? B : C, x = i => (i - 2.5) * 1.95; add(set, rbox(12.4, .3, 2.6, .12), '#d99a5b', 0, .75, -.6); for (const e of [-5.6, 5.6]) add(set, cyl(.18, .15, .7, 12), '#a5673f', e, .35, -.6);
    l.forEach((k, i) => { const g = fitTo(EDU[k][2](), 1.45); g.position.set(x(i), .92, -.6); set.add(g); items.push({ g, y0: .92, k }) }); const box = grp(set, x(5), 1.7, -.6); add(box, rbox(1.4, 1.4, 1.4, .2), '#5a6bd8'); { const t = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ transparent: true, map: canvasTex(96, 96, c => { c.fillStyle = '#fff'; c.font = '80px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 48, 52) }) })); t.position.z = .72; box.add(t) }
    return { a, ask: () => { on = 0; chain(...items.filter(o => o.k).map((o, i) => { let d = 0; return [.72, () => { if (!d) { d = 1; o.j = 1; tone(500 + i * 40, 620 + i * 40, 0, .12); say(EDU[o.k][0] + '!') } }] }), [.1], [.01, () => { if (MINI === m) { on = 1; talk('다음에는 무엇이 올까?') } }]) }, o: shuf([...new Set([A, B, C])]).map(k => [eduPic(k), k, 'pic']), ok: '맞았어! 순서를 잘 찾았어!', done: () => { set.remove(box); const g = fitTo(EDU[a][2](), 1.45); g.position.set(x(5), .92, -.6); set.add(g); items.push({ g, y0: .92, j: 1 }) } }
  };
  /* 크기 비교: 3D 그림을 바로 누른다 */
  const pencilM = (h, c) => { const g = grp(); add(g, cyl(.36, .36, h, 6), c, 0, h / 2 + .6); add(g, cyl(.36, .02, .6, 6), '#ffe3bd', 0, .3); add(g, cyl(.13, .02, .22, 6), c, 0, .11); add(g, cyl(.37, .37, .3, 12), '#ff9cc6', 0, h + .7); return g };
  const heapM = n => { const g = grp(); add(g, cyl(1.9, 1.6, .3, 32), '#58a6ff', 0, .15); for (let i = 0; i < n; i++) { const o = appleM(g); o.position.set(n < 3 ? (i - (n - 1) / 2) * 1.2 : Math.cos(i / n * 6.283) * 1.1, .3, n < 3 ? 0 : Math.sin(i / n * 6.283) * 1); o.scale.setScalar(.9) } return g };
  const dinoB = (s, i) => { const o = makeBrachio(...DC[i]); o.g.scale.setScalar(s); o.g.rotation.y = .5; const g = grp(); g.add(o.g); return g }, treeB = s => { const g = grp(); tree(g, 0, 0, s); return g };
  const CMP = [['더 큰 공룡을 찾아봐!', i => dinoB(i ? .4 : .82, 0), '맞았어! 이 공룡이 더 커!'], ['더 작은 공룡을 찾아봐!', i => dinoB(i ? .82 : .4, 1), '맞았어! 이 공룡이 더 작아!'], ['더 긴 연필을 찾아봐!', i => pencilM(i ? 1.2 : 3, i ? '#ff7a59' : '#ffc52e'), '맞았어! 이 연필이 더 길어!'], ['더 짧은 연필을 찾아봐!', i => pencilM(i ? 3 : 1.2, i ? '#58a6ff' : '#5ccf76'), '맞았어! 이 연필이 더 짧아!'], ['사과가 더 많은 쪽을 찾아봐!', i => heapM(i ? 2 : 5), '맞았어! 여기 사과가 더 많아!'], ['사과가 더 적은 쪽을 찾아봐!', i => heapM(i ? 6 : 1), '맞았어! 여기 사과가 더 적어!'], ['키가 더 큰 나무를 찾아봐!', i => treeB(i ? .55 : 1.05), '맞았어! 이 나무가 키가 더 커!']];
  const qCmp = () => { const c = draw(CMP), l = shuf([0, 1]); l.forEach((v, i) => { const g = c[1](v); g.position.set(i ? 2.6 : -2.6, 0, 0); set.add(g); add(g, cyl(2.1, 2.1, .06, 40), i ? '#ffd9a0' : '#bfe3ff', 0, .02, 0, { flat: 1 }); items.push({ g, y0: 0, v }) }); return { say: c[0], tap: o => { if (o.v) { o.j = 1; return wrong('다시 찾아볼까?') } o.j = 1; o.win = 1; right(c[2]) }, q: '' } };
  const hitItem = () => { ray.setFromCamera(ptr, cam); const l = items.filter(o => o.v != null || o.card), h = ray.intersectObjects(l.map(o => o.g), true)[0]; if (h) return l.find(o => { let g = h.object; while (g && g !== o.g) g = g.parent; return !!g }); const n = l.map(o => { v3.copy(o.g.position).setY(o.g.position.y + (o.card ? 0 : 1.2)).project(cam); return [Math.hypot((v3.x - ptr.x) * cam.aspect, v3.y - ptr.y), o] }).sort((a, b) => a[0] - b[0])[0]; return n && n[0] < (o => o.card ? .16 : .45)(n[1]) ? n[1] : null };
  m.down = () => { if (!on || busy) return; const o = hitItem(); if (!o) return; o.card ? flip(o) : cur?.tap?.(o) };

  /* 짝 맞추기: 세 쌍, 네 쌍, 다섯 쌍. 한 판이 한 문제가 아니라 세 판이면 끝난다 */
  let open1 = null; const pairs = () => {
    round++; if (round > 3) { q = 5; return next() } info(`${cards.pair[0]} ${round} / 3`); open1 = null; const n = 2 + round, w = wide(), cols = w ? n : [3, 4, 4][round - 1], gap = w ? 1.95 : 2.2, l = shuf([...shuf(ENGW).slice(0, n)].flatMap(k => [k, k])), rows = Math.ceil(l.length / cols);
    l.forEach((k, i) => { const g = grp(set, (i % cols - (Math.min(cols, l.length - (i / cols | 0) * cols) - 1) / 2) * gap, (w ? 1.35 : 1.6) + (rows - 1 - (i / cols | 0)) * (w ? 2.15 : 2.75), w ? .6 : 2), t = new T.TextureLoader().load(thumb('edu' + k, EDU[k][2])); t.colorSpace = T.SRGBColorSpace; add(g, rbox(1.6, 1.95, .14, .07), W); add(g, rbox(1.4, 1.75, .06, .03), '#58a6ff', 0, 0, -.07); add(g, starGeo(.45, .06), '#ffd93b', 0, 0, -.13, { r: [0, Math.PI / 2, 0] }); const p = new T.Mesh(new T.PlaneGeometry(1.4, 1.4), new T.MeshBasicMaterial({ map: t, transparent: true })); p.position.z = .09; g.add(p); g.rotation.y = Math.PI; if (!w) g.scale.setScalar(1.25); items.push({ g, card: 1, k, r: Math.PI, y0: g.position.y }) }); on = 1; talk('같은 그림 두 장을 찾아봐!')
  };
  const flip = o => {
    if (o.up || o.got) return; o.up = 1; o.r = 0; snd.tap(); say(EDU[o.k][0] + '!'); if (!open1) { open1 = o; return } const a = open1; open1 = null; on = 0;
    if (a.k === o.k) later(.8, () => { a.got = o.got = 1; a.j = o.j = 1; on = 1; snd.star(); for (const c of [a, o]) burst(sc, c.g.position.x, c.g.position.y, 1, undefined, 12, 4); if (items.every(c => c.got)) right('짝을 다 찾았어!'); else talk('짝을 찾았다!') }); else later(1.3, () => { a.up = o.up = 0; a.r = o.r = Math.PI; on = 1 })
  };

  /* 율동: 선생님 동작을 보고 같은 순서로 누르기 */
  let steps = [], got = 0; const doMove = (k, l) => { for (const a of l) acts.set(a, { k, t: 0 }); tone({ wave: 523, cheer: 659, sit: 392, turn: 784, jump: 880 }[k], undefined, 0, .25, 'triangle', .2) };
  const danceShow = () => { on = 0; bar(''); got = 0; dots(); chain(...steps.map(k => { let d = 0; return [1.35, () => { if (!d) { d = 1; doMove(k, actors); talk(MOVES[k]) } }] }), [.2], [.01, () => { if (MINI !== m) return; on = 1; talk('이제 똑같이 따라 해 봐!'); bar(Object.keys(MOVES).map(k => `<button class="nm pic" data-mv="${k}" aria-label="${MOVES[k]}"><img alt="" src="${thumb('mv' + k, () => movePic(k))}"></button>`).join('')) }]) };
  const dots = () => show(steps.map((_, i) => `<b class="dot ${i < got ? 'on' : ''}"></b>`).join('') + `<i class="again">${ico('sound')}</i>`);
  const dance = () => { const n = [2, 2, 3, 3, 4][q - 1], l = Object.keys(MOVES); steps = []; while (steps.length < n) { const k = pick(l); if (k !== steps.at(-1)) steps.push(k) } cur = { ask: danceShow }; talk('선생님을 잘 봐!'); later(1.5, danceShow) };
  m.move = k => { if (!on || busy) return; doMove(k, [kid]); if (k !== steps[got]) { miss++; on = 0; snd.no(); talk('다시 잘 보자!'); return later(1.5, danceShow) } got++; dots(); if (got < steps.length) return say(MOVES[k]); on = 0; later(.9, () => { for (const a of mates) a.pose = 'cheer'; right('우와! 똑같이 했어!'); setTimeout(() => { for (const a of mates) a.pose = 'stand' }, 2600) }) };

  m.step = dt => {
    const w = wide(); kid.g.position.set(w ? -6.4 : -3.1, 0, w ? .6 : kind === 'pair' ? 9 : 6.2); tc.g.position.set(w ? 6.2 : 3.4, 0, w ? -2.4 : -3); tc.g.rotation.y = w ? -.5 : -.3; mates.forEach((a, i) => { a.g.position.set(kind === 'dance' ? (i - (mates.length - 1) / 2) * 2.5 : (w ? -8.2 : -3.6) + i * 1.9, 0, kind === 'dance' ? -.6 : -4.4); a.g.rotation.y = kind === 'dance' ? 0 : .3; a.g.visible = kind === 'dance' || w }); kid.g.rotation.y = .45;
    for (const a of [...actors, kid]) { const c = acts.get(a); if (c) { c.t += dt; const e = Math.min(1, c.t / .95); a.pose = c.k === 'turn' || e >= 1 ? 'stand' : c.k === 'jump' ? 'cheer' : c.k; if (c.k === 'turn') a.g.rotation.y += e * 6.283; if (c.k === 'jump') a.g.position.y = Math.sin(e * 3.14) * 1.2; if (c.k === 'sit' && e < 1) a.g.position.y = -.38; if (e >= 1) acts.delete(a) } if (a !== kid) a.step(dt, 0); if (c && acts.has(a)) bigArms(a, c.k, c.t) }
    for (const o of items) { if (o.spin) o.g.rotation.y += dt * .8; if (o.card) o.g.rotation.y = lerp(o.g.rotation.y, o.r, Math.min(1, dt * 10)); if (o.j) { o.j = Math.max(0, o.j - dt * (o.win ? .5 : 1.8)); o.g.position.y = o.y0 + Math.abs(Math.sin(o.j * (o.win ? 9.42 : 3.1416))) * .7 } }
  };
  m.bar = 1; classM = m; openMini(m);
}
$('minibar').addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d || !classM || MINI !== classM) return; if (d.cls) classM.pick(d.cls); if (d.pickv) classM.answer(d.pickv, b); if (d.mv) classM.move(d.mv) });
$('numq').addEventListener('click', () => { if (classM && MINI === classM) classM.again() });
