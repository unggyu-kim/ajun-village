// 햇살마을 놀이 네 가지: 피자 가게, 아이스크림 트럭, 해바라기 숨바꼭질, 바닷가 물놀이. 글을 몰라도 그림과 목소리로 하고, 틀려도 잃는 것이 없다
let openPizza, openIce, openHide, openSwim; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ sunInit });
const SNP = { pizza: [174, -19.8], bell: [146, 27.4], hide: [140, 59.6], swim: [202.6, 15] }; // 문 앞 자리
// 꽃을 심지 않을 곳(towns.js): 새 길, 가게, 꽃밭, 모래밭
const snBusy = (x, z) => Math.hypot(x - 208, z - 13) < 13.5 || (Math.abs(x - 174) < 6 && z > -23 && z < -16) || (Math.abs(x - 140) < 7 && z > 46 && z < 62) || (Math.abs(x - 148.5) < 2.2 && z > 36 && z < 62) || (Math.abs(z - 38.6) < 2 && x > 146 && x < 175);

/* ---------- 모양 ---------- */
const snShape = (n, r, d, w = .22) => G('snf' + [n, r, d, w], () => { const s = new T.Shape(); for (let i = 0; i <= n * 6; i++) { const a = i / (n * 6) * 6.2832, q = r * (1 - w + w * Math.cos(a * n)); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0) } return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }) });
const snFlower = (p, x, z, h, s = 1, face = 0) => { const g = grp(p, x, 0, z); add(g, cyl(.09 * s, .12 * s, h, 7), '#3fae67', 0, h / 2, 0); for (const q of [-1, 1]) add(g, ball(.5 * s, 8), '#5ccf76', q * .45 * s, h * (q > 0 ? .5 : .36), .05, { s: [1, .25, .55], r: [0, 0, q * .5], flat: 1 }); const e = grp(g, 0, h, .08); e.rotation.set(.12, face, 0); add(e, snShape(12, 1.05 * s, .08 * s), '#ffb01f', 0, 0, -.08 * s, { r: [0, 0, .26], flat: 1 }); add(e, snShape(12, 1 * s, .1 * s), '#ffd93b'); add(e, ball(.5 * s, 14), '#7a4a2c', 0, 0, .08 * s, { s: [1, 1, .4] }); g.e = e; return g };
const SNCONE = '#e2a35c', SNTRUCK = () => {
  const o = makeTruck('#ff9cc6'), b = o.b; b.clear(); o.lamps = null; add(b, rbox(2.5, 2.5, 4.2, .35), '#fff6ee', 0, 2, -.85); add(b, rbox(2.58, .75, 4.28, .2), '#ff9cc6', 0, 1.05, -.85); add(b, rbox(2.4, 1.75, 1.7, .35), '#ff9cc6', 0, 1.5, 1.95); add(b, rbox(2, .75, .1, .05), '#8fd6f5', 0, 1.95, 2.78); face(b, 1.15, 2.82, .8); add(b, rbox(2.45, .2, .2, .08), W, 0, .72, 2.8);
  for (const s of [-1, 1]) { add(b, rbox(.1, 1.05, 2.3, .05), '#7fd0f0', s * 1.25, 2.3, -.85); add(b, rbox(.5, .12, 2.5, .05), W, s * 1.4, 1.72, -.85); for (let i = 0; i < 6; i++) add(b, rbox(.85, .12, .44, .05), i % 2 ? W : '#ff6b8a', s * 1.5, 3, -1.95 + i * .44, { r: [0, 0, s * -.35] }); ['#ff9cc6', '#8a5230', '#9be0c4'].forEach((c, i) => add(b, ball(.2, 12), c, s * 1.45, 1.95, -1.5 + i * .65)) }
  add(b, cyl(.72, .12, 1.5, 20), SNCONE, 0, 4, -.9); add(b, ball(.82, 20), '#ff9cc6', 0, 4.95, -.9); add(b, ball(.66, 20), '#fff3d6', 0, 5.75, -.9); add(b, ball(.2, 12), '#e8392c', 0, 6.45, -.9); bake([b], stillMat); return o;
};
const snTape = (p, x0, x1, y, z, r) => { for (let i = 0; i <= 8; i++) add(p, new T.CircleGeometry(.42, 3), ['#ff5a48', '#ffb01f', '#5ccf76', '#58a6ff', '#ff86b5'][i % 5], lerp(x0, x1, i / 8), y - Math.sin(i / 8 * 3.14) * .5, z, { r: [0, 0, -1.57], flat: 1 }) };
// 놀이에 나오는 친구들. 키를 비슷하게 맞추고, 좋아하는 모습은 joy로 통일한다
const SNPAL = { bam: ['밤톨이', () => makeAnim('bam')], chum: ['첨벙이', () => makeAnim('chum')], dubu: ['두부', () => makeAnim('dubu')], gil: ['길쭉이', () => makeAnim('gil')], rex: ['티라노', () => makeRex()], dino: ['초록 공룡', () => makeBrachio()], pu: ['푸', () => makeDog(DOGS[0])], cheese: ['치즈', () => makeDog(DOGS[1])] };
function snPal(k, h = 2.5) { const o = SNPAL[k][1](), g = sized(o.g, h * ({ rex: 1.4, dino: 1.4 }[k] || 1), 0), p = { k, n: SNPAL[k][0], g, joy: 0, sp: 0, step(dt) { if (p.joy > 0) { p.joy -= dt; if ('joy' in o) o.joy = .2; if ('happy' in o) o.happy = Math.max(o.happy, 1) } o.step(dt, p.sp); p.y = p.joy > 0 && !('joy' in o) ? Math.abs(Math.sin(now * 8)) * .4 : 0 } }; return p }
// 놀이 안의 작은 움직임과 차례. 놀이가 끝나면 함께 멈춘다
function snRun() { const l = []; return { go(d, f, done) { l.push({ d, f, done, t: 0 }) }, wait(d, done) { l.push({ d, done, t: 0 }) }, step(dt) { for (const q of [...l]) { q.t += dt; const k = Math.min(1, q.t / q.d); q.f?.(k * k * (3 - 2 * k)); if (k >= 1) { l.splice(l.indexOf(q), 1); q.done?.() } } }, clear() { l.length = 0 }, get n() { return l.length } } }
const snCard = (k, n, c, p, cls = '') => `<button data-sn="${k}" class="${cls}" style="background:${c}"><img alt="" src="${p}"><span>${n}</span></button>`, snOk = `<button data-sn="ok" class="ok want" aria-label="다 했어요">${ico('check')}</button>`;
const snBar = h => { const b = $('minibar'); b.innerHTML = h; b.hidden = !h; b.classList.toggle('many', h.split('<button').length > 5) };
const snParty = (m, x, y, n = 5) => { for (let i = 0; i < n; i++) setTimeout(() => MINI === m && burst(m.sc, rnd(-x, x), rnd(y - 1.5, y + 1), 1, undefined, 24, 6, 6), i * 280) };
let snM = null; $('minibar').addEventListener('click', e => { const k = e.target.closest('[data-sn]')?.dataset.sn; if (k && snM && MINI === snM) snM.pick(k) });
const snKid = (m, r = .5) => { kid.wear(S.wear); m.sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, r, 0); kid.pose = 'wave' };
const snOpen = m => { m.bar = 1; const st = m.stop; m.stop = () => { snBar(''); st?.() }; snM = m; openMini(m) };

/* ================= 1. 피자 가게 ================= */
const PZT = {
  pepper: ['페퍼로니', '#ffe1de', g => { add(g, cyl(.34, .34, .09, 22), '#e0452f', 0, .05); for (const [x, z] of [[.1, .12], [-.14, .05], [.06, -.15]]) add(g, ball(.05, 8), '#ff8d75', x, .1, z, { s: [1, .4, 1], flat: 1 }) }],
  mush: ['버섯', '#f4ead9', g => { add(g, cyl(.3, .3, .1, 20), '#e8cfa8', 0, .06, -.08, { s: [1.15, 1, .75] }); add(g, rbox(.2, .1, .36, .05), '#fff3dd', 0, .07, .16); add(g, cyl(.2, .2, .04, 16), '#c99a68', 0, .11, -.08, { s: [1.1, 1, .6], flat: 1 }) }],
  olive: ['올리브', '#e0e4ee', g => add(g, torus(.2, .09), '#3d3a4f', 0, .08, 0, { r: [1.57, 0, 0] })],
  corn: ['옥수수', '#fff3b8', g => { for (const [x, z] of [[0, 0], [.2, .1], [-.18, .12], [.05, -.2], [-.14, -.12]]) add(g, ball(.12, 10), '#ffc81f', x, .09, z, { s: [1, .8, 1.15] }) }],
  shrimp: ['새우', '#ffe6d9', g => { add(g, torus(.22, .1, 4.2), '#ff9a7a', 0, .1, 0, { r: [1.57, 0, .4] }); add(g, cyl(.02, .14, .2, 8), '#ff6f4f', .2, .1, .2, { r: [1.57, 0, -.6] }) }],
  pine: ['파인애플', '#fff0c4', g => { add(g, G('pinew', () => new T.CylinderGeometry(.42, .42, .13, 16, 1, false, 0, 1.25)), '#ffd84a', -.18, .08, -.2); add(g, G('pinew2', () => new T.CylinderGeometry(.44, .44, .1, 16, 1, false, .05, 1.15)), '#f0b429', -.18, .08, -.2) }]
};
const snPizza = () => { const g = grp(); add(g, cyl(1.9, 1.95, .2, 48), '#f0c884', 0, .1); add(g, torus(1.82, .2), '#e6ad62', 0, .18, 0, { r: [1.57, 0, 0] }); add(g, cyl(1.66, 1.66, .06, 44), '#ffdf7a', 0, .22); const ks = Object.keys(PZT); for (let i = 0; i < 9; i++) { const q = grp(g, Math.cos(i * 2.4) * (.4 + i * .11), .24, Math.sin(i * 2.4) * (.4 + i * .11)); PZT[ks[[0, 1, 2, 0, 3, 5][i % 6]]][2](q) } return g };
openPizza = function () {
  const m = cameFrom({ sc: new T.Scene(), cam: a => funCam(11, 6.2, a > 1.7 ? 1.75 : 2.15, 13, 30)(a), lum: [2.4, 1.6, [4, 12, 11], 10] }, ...SNP.pizza, '피자 또 만들자!'), sc = m.sc, run = snRun(); funRoom(sc, '#ffe3b8', ['#f2b27c', 'check'], '#fff0d2'); snTape(sc, -7, 7, 7.6, -4.3);
  // 화덕, 조리대, 피자 받침
  const ov = grp(sc, 0, 0, -3); add(ov, rbox(5.4, 2, 2.6, .3), '#c97a52', 0, 1, 0); add(ov, dome(2.5, .5), '#d98a5f', 0, 1.9, 0, { s: [1.05, 1.15, .75] }); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; add(ov, rbox(.55, .5, .5, .1), i % 2 ? '#f0b083' : '#e59a6c', Math.cos(a) * 1.55, 2.15 + Math.sin(a) * 1.5, 1.8, { r: [0, 0, a] }) } add(ov, G('ovm', () => new T.CircleGeometry(1.35, 30, 0, Math.PI)), '#4a2a22', 0, 2.1, 1.96, { flat: 1 }); const fire = add(ov, G('ovf', () => new T.CircleGeometry(1.15, 30, 0, Math.PI)), new T.MeshStandardMaterial({ color: '#ff8a2e', emissive: '#ff7a1e', emissiveIntensity: .7 }), 0, 2.1, 1.98, { flat: 1 }); add(ov, cyl(.4, .5, 2, 20), '#b86a45', 0, 5.3, -.3);
  add(sc, rbox(30, 1, 3.6, .14), '#d99a5b', 0, .5, 1.6); add(sc, rbox(30, .2, 3.9, .08), '#fff3dd', 0, 1.05, 1.6);
  const pz = grp(sc), home = [0, 2.5, 1.6], tilt = .95; pz.position.set(...home); pz.rotation.x = tilt; const board = add(sc, cyl(2.25, 2.25, .14, 44), '#b5743f', 0, 2.37, 1.52, { r: [tilt, 0, 0] });
  const dough = new T.MeshStandardMaterial({ roughness: .75 }), crust = new T.MeshStandardMaterial({ roughness: .75 }), melt = new T.MeshStandardMaterial({ roughness: .6 }), D0 = ['#fbe6bd', '#f6d9a2', '#fff0b0'].map(c => new T.Color(c)), D1 = ['#eebf78', '#d99a4e', '#ffc94a'].map(c => new T.Color(c)), tint = k => [dough, crust, melt].forEach((q, i) => q.color.lerpColors(D0[i], D1[i], k));
  const bub = grp(sc); let ph = 'x', fin = 0, want = [], sel = '', cnt = {}, sauce = [], cheese = null, guest = null, n = 0, idle = 0, rubT = 0, hold = 0, say9 = '', my = {}, my0 = 0, pos = [8, 8]; const PK = Object.keys(PZT), ask = s => { say9 = s; idle = 0; talk(s) }, need = () => want.filter(k => (cnt[k] || 0) < 3);
  const line = () => want.map(k => PZT[k][0]).join(', ') + ', 올려 주세요!';
  const bubble = () => { bub.clear(); const w = want.length * 1.5 + .5; add(bub, rbox(w, 1.75, .2, .5), W, 0, 0, 0, { flat: 1 }); add(bub, ball(.2, 12), W, -w / 2 + .35, -1.05, 0, { flat: 1 }); want.forEach((k, i) => { const q = grp(bub, (i - (want.length - 1) / 2) * 1.5, .05, .2); q.rotation.x = 1.25; q.scale.setScalar(1.45); PZT[k][2](q); const c = grp(bub, q.position.x, .05, .45); c.visible = false; add(c, torus(.62, .09), '#2fb35a', 0, 0, 0, { flat: 1 }); q.ck = c; q.k = k; bub[i] = q }) };
  const mark = () => want.forEach((k, i) => bub[i].ck.visible = (cnt[k] || 0) >= 3), cards = () => snBar(Object.entries(PZT).map(([k, c]) => snCard(k, c[0], c[1], thumb('pzt' + k, () => mk(c[2])), k === sel ? 'hint2' : need().includes(k) ? 'want' : '')).join('') + (need().length ? '' : snOk));
  const next = () => {
    run.clear(); if (guest) sc.remove(guest.g); my = {}; my0 = 0; fin = 0; n = D.R - 1; const f = D.rng(); kid.pose = n ? 'stand' : 'wave'; fire.material.emissiveIntensity = .7;
    pz.clear(); pz.position.set(...home); pz.scale.setScalar(1); cnt = {}; sauce = []; tint(0); add(pz, cyl(1.9, 1.95, .2, 48), dough, 0, .1); add(pz, torus(1.82, .2), crust, 0, .18, 0, { r: [1.57, 0, 0] }); pz.visible = board.visible = true; cheese = add(pz, snShape(9, 1.66, .07, .06), melt, 0, .2, 0, { r: [-1.57, 0, 0] }); cheese.visible = false;
    for (const [d, c] of [[0, 1], [.72, 6], [1.3, 11]]) for (let i = 0; i < c; i++) { const a = i / c * 6.283, s = add(pz, cyl(.44, .44, .03, 18), '#e0402a', Math.cos(a) * d, .205 + sauce.length % 4 * .003, Math.sin(a) * d, { flat: 1 }); s.visible = false; sauce.push(s) }
    want = DUO.mix(PK, f).slice(0, Math.min(3, 1 + n)); sel = ''; guest = snPal(DUO.mix(['bam', 'chum', 'dubu', 'gil', 'rex', 'dino', 'pu'], D.rng(-7))[n % 7], 2.6); sc.add(guest.g); guest.g.position.set(-10, 0, -1.6); guest.g.rotation.y = 1.5; guest.sp = 1; bub.visible = false; ph = 'come'; snBar('');
    run.go(1.5, k => guest.g.position.x = lerp(-10, -4.4, k), () => { guest.sp = 0; guest.g.rotation.y = .5; bubble(); mark(); bub.visible = true; bub.scale.setScalar(.01); run.go(.35, k => bub.scale.setScalar(Math.max(.01, k * bub.k))); snd.star(); ask(line()); run.wait(1.9 + want.length * .7, () => { ph = 'sauce'; ask('먼저 소스를 쓱쓱 발라 보자!') }) });
  };
  m.start = () => { snKid(m, -.5); $('mini-info').textContent = '피자 가게'; snBar(''); if (D.meet() && D.pals().some(r => DUO.read(r)[1] === 3)) D.up(); next() };
  const help = rubHelp(m, { part: () => sauce.filter(s => s.visible).length / (sauce.length - 2), left: () => sauce.filter(s => !s.visible).map(s => pz.localToWorld(s.position.clone().setY(.4)).toArray()), s: .9, c: '#ff6a4a' });
  const spread = () => {
    if (ph !== 'sauce') return; ray.setFromCamera(ptr, cam); const h = ray.intersectObject(pz, true)[0]; if (!h) return; pz.worldToLocal(v3.copy(h.point)); let hit = 0; for (const s of sauce) if (!s.visible && Math.hypot(s.position.x - v3.x, s.position.z - v3.z) < .62) { s.visible = true; my0 |= 1 << sauce.indexOf(s); hit = 1 } if (hit) { idle = 0; if (now - rubT > .1) { rubT = now; noise(0, .12, 700, .12, 400) } }
    spread2();
  };
  const spread2 = all => {
    if (ph === 'sauce' && (all || sauce.filter(s => !s.visible).length < 3)) { for (const s of sauce) s.visible = true; ph = 'x'; snd.star(); talk('치즈를 솔솔!'); cheese.visible = true; for (let i = 0; i < 26; i++) { const b = add(sc, ball(.1, 6), '#ffe27a', rnd(-1.4, 1.4), rnd(4.6, 6), rnd(1, 2.2), { flat: 1 }); b.v = new T.Vector3(0, -2, 0); b.g = 9; b.life = .75; bits.push(b) } run.go(.9, k => cheese.scale.set(Math.max(.01, k), Math.max(.01, k), 1), () => { ph = 'top'; sel = want[0]; cards(); ask(PZT[sel][0] + '! 피자를 콕콕 눌러 봐!') }) }
  };
  m.move = spread; m.down = () => { idle = 0; spread(); if (ph === 'top') lay() };
  const lay = () => {
    idle = 0; ray.setFromCamera(ptr, cam); const h = ray.intersectObject(pz, true)[0]; if (!h) return; pz.worldToLocal(v3.copy(h.point)); const r = Math.hypot(v3.x, v3.z), f = r > 1.5 ? 1.5 / r : 1; if (pz.children.length > 75) return talk('우와! 피자가 가득 찼어!');
    pos = [v3.x * f, v3.z * f].map(v => clamp(Math.round((v + 1.5) * 5), 0, 15)); my[sel] = Math.min(7, (my[sel] || 0) + 1); top1(sel, v3.x * f, v3.z * f);
  };
  // 재료 하나가 올라갔다. 내가 올렸든 친구(pal)가 올렸든 여기로 온다
  const top1 = (k, x, z, pal) => {
    const q = grp(pz, x, .26, z); q.rotation.y = rnd(0, 6); PZT[k][2](q); q.pop = 1; cnt[k] = (cnt[k] || 0) + 1; tone(420 + cnt[k] * 60, 640 + cnt[k] * 60, 0, .12, 'triangle', pal ? .07 : .14); if (!want.includes(k)) return;
    if (cnt[k] < 3) return pal || say(NUMK[cnt[k]] + '!'); if (cnt[k] > 3) return; mark(); snd.star(); guest.joy = .8; const l = need(); if (l.length) { if (need().includes(sel)) return cards(); sel = l[0]; cards(); ask(`${PZT[sel][0]}도 올려 보자!`) } else { cards(); ask('다 됐다! 초록 단추를 눌러서 구워 보자!') }
  };
  m.pull = ({ sn: k }) => ph === 'top' && PZT[k] ? { mk: () => { const g = mk(PZT[k][2]); g.rotation.x = .9; return g }, z: 2.4, s: 1.15, up: 0, take() { if (sel !== k) { sel = k; for (const b of $('minibar').children) b.classList.toggle('hint2', b.dataset.sn === k) } }, drop() { ray.setFromCamera(ptr, cam); return !!ray.intersectObject(pz, true)[0] && (lay(), true) } } : null;
  m.pick = k => { if (ph !== 'top' || pullOn()) return; if (PZT[k]) { snd.tap(); sel = k; cards(); idle = 0; return say(PZT[k][0] + '!') } if (k === 'ok' && !need().length) bakeIt() };
  const bakeIt = () => {
    ph = 'x'; fin = 1; snBar(''); board.visible = false; snd.door(); talk('화덕에 쏙! 지글지글!'); const at = [0, 2.75, -.7];
    run.go(1, k => { pz.position.set(0, lerp(home[1], at[1], k) + Math.sin(k * 3.14) * .8, lerp(home[2], at[2], k)); pz.scale.setScalar(lerp(1, .5, k)) }, () => { for (let i = 0; i < 9; i++) noise(i * .3, .28, 3200, .08, 2400); run.go(2.8, k => { tint(k); fire.material.emissiveIntensity = .7 + Math.sin(now * 18) * .4; if (Math.random() < .12) burst(sc, rnd(-.8, .8), 3.4, -1, ['#ffb01f', '#ff7a2e', '#fff'], 2, 3, 2) }, () => {
      fire.material.emissiveIntensity = .7; snd.star(); talk('땡! 피자가 다 구워졌다!'); run.go(1, k => { pz.position.set(0, lerp(at[1], home[1], k) + Math.sin(k * 3.14) * .8, lerp(at[2], home[2], k)); pz.scale.setScalar(lerp(.5, 1, k)) }, () => run.wait(.9, serve)) }) });
  };
  const serve = () => { run.go(.9, k => { pz.position.set(lerp(0, -3.6, k), lerp(home[1], 2.2, k) + Math.sin(k * 3.14), lerp(home[2], .5, k)); pz.scale.setScalar(lerp(1, .42, k)) }, () => { guest.joy = 4; snd.bite(); bub.visible = false; talkAs(voPlay(guest.k), '냠냠! 정말 맛있다! 고마워!'); run.go(1.8, k => pz.scale.setScalar(Math.max(.01, .42 * (1 - k))), () => { pz.visible = false; n++; kid.pose = 'cheer'; snd.yay(); const big = n % 3 === 0; stars(big ? 2 : 1); did('pizza'); snParty(m, 4, 5, big ? 8 : 4); talk(big ? '최고의 피자 요리사야! 별 두 개!' : '손님이 좋아해! 별 한 개!'); run.wait(3, () => { const o = guest; o.sp = 1; o.g.rotation.y = -1.5; kid.pose = 'stand'; run.go(1.2, k => o.g.position.x = lerp(-4.4, -11, k), () => { sc.remove(o.g); D.up(); next() }) }) }) }) };
  // 친구와 함께: 소스 바른 곳과 올린 재료를 합친다
  const D = DUO.co('pizza', m, { ph: () => ({ sauce: 1, top: 2 })[ph] || (fin ? 3 : 0), free: () => ph === 'sauce' || ph === 'top', jump: () => next(), spot: i => cam.aspect > 1 ? [6 + i * 1.5, -.9, -.5] : [4.3 + i * .9, -1.6, -.5], pose: (r, q) => q.ph === 1 || q.ph === 2 ? 'work' : 'stand',
    data: () => [ph === 'sauce' ? my0 : ph === 'top' ? PK.reduce((a, k) => a * 8 + (my[k] || 0), 0) : 0, ...pos],
    same(q, o) {
      if (ph === 'sauce') { if (q.ph > 1) return spread2(1); if (q.ph === 1) { let hit = 0; sauce.forEach((s, i) => { if (!s.visible && q.d[0] >> i & 1) { s.visible = true; hit = 1 } }); if (hit) { idle = 0; spread2() } } return }
      if (ph !== 'top') return; if (q.ph === 3) { for (const k of need()) while (cnt[k] < 3 || !cnt[k]) top1(k, rnd(-1, 1), rnd(-1, 1), 1); return bakeIt() } if (q.ph !== 2) return;
      DUO.open(q.d[0], PK.map(() => 8)).forEach((v, i) => { const k = PK[i]; for (let j = o[k] || 0; j < v; j++) { const x = q.d[1] / 5 - 1.5, z = q.d[2] / 5 - 1.5, last = j === v - 1; idle = 0; top1(k, last ? x : rnd(-1, 1), last ? z : rnd(-1, 1), 1) } o[k] = v });
    } });
  m.step = dt => {
    help(dt, ph === 'sauce'); run.step(dt); D.step(); const w = cam.aspect > 1; kid.g.position.set(w ? 4.4 : 3.2, 0, w ? -.9 : -1.2); guest?.step(dt); if (guest) guest.g.position.y = guest.y; bub.k = w ? .8 : .7; bub.position.set(w ? [-4.3, -4.3, -3.9, -3.3][want.length] : -2.2, 4.25 + Math.sin(now * 2) * .05, -.3); for (const q of pz.children) if (q.pop) { q.pop = Math.max(0, q.pop - dt * 4); q.scale.setScalar(1 + Math.sin(q.pop * 6.28) * .4 * q.pop) } if (ph === 'sauce' || ph === 'top') { if ((idle += dt) > 9) ask(say9) } if (bub.visible) want.forEach((k, i) => bub[i].scale.setScalar(1.45 * (k === sel && (cnt[k] || 0) < 3 ? 1 + Math.sin(now * 6) * .09 : 1)));
  };
  m.how = () => ph === 'sauce' ? [[-1, 2.9, 1.8], [1, 2.9, 1.8], [-.8, 2.1, 2.3], [.9, 2.1, 2.3]] : ph === 'top' ? need().length ? [barBtn('.hint2'), [.4, 2.8, 1.9]] : [barBtn('.ok')] : ph === 'end' ? [barBtn()] : null;
  m.peek = () => ({ R: D.R, seed: D.seed, who: guest?.k, ph, want, sel, cnt, n, left: sauce.filter(s => !s.visible).length }); m.air = 'kitchen'; snOpen(m);
};

/* ================= 2. 아이스크림 ================= */
const SNCUP = {
  cone: ['콘', '#ffe9c4', g => { add(g, cyl(.82, .1, 1.9, 24), SNCONE, 0, .95); for (let i = 0; i < 3; i++) add(g, torus(.3 + i * .2, .035), '#c78540', 0, .55 + i * .47, 0, { r: [1.57, 0, 0], flat: 1 }); add(g, torus(.8, .1), '#efb974', 0, 1.88, 0, { r: [1.57, 0, 0] }) }, 1.9],
  cup: ['컵', '#d9f0ff', g => { add(g, cyl(.98, .68, 1.2, 30), '#8fd6f5', 0, .6); add(g, torus(.97, .09), W, 0, 1.2, 0, { r: [1.57, 0, 0] }); add(g, starGeo(.36, .1), '#ffd93b', 0, .6, .84, { r: [-.2, 1.57, 0] }) }, 1.2],
  dino: ['공룡 컵', '#dff5d8', g => { add(g, cyl(1, .8, 1.2, 30), '#6fd38a', 0, .75); for (const x of [-.5, .5]) for (const z of [-.4, .4]) add(g, cyl(.2, .24, .35), '#3fae67', x, .15, z); add(g, ball(.46, 20), '#6fd38a', 1.25, 1.1, .35); for (const s of [-1, 1]) { add(g, ball(.12, 10), W, 1.3 + s * .17, 1.24, .74, { flat: 1 }); add(g, ball(.07, 8), K, 1.3 + s * .17, 1.24, .84, { flat: 1 }) } add(g, cyl(.03, .25, .9, 12), '#6fd38a', -1.25, .85, 0, { r: [0, 0, 1.1] }) }, 1.35]
};
const ICF = { berry: ['딸기 맛', '#ff9cc6', '#ff5a80'], choco: ['초코 맛', '#8a5230', '#5a3522'], milk: ['우유 맛', '#fff8ea', '#ffe6b0'], mint: ['민트 맛', '#9be8cf', '#5a3522'], lemon: ['레몬 맛', '#ffe65a', '#fff8c9'], grape: ['포도 맛', '#b99af5', '#8a55cf'], soda: ['소다 맛', '#8fd0ff', '#ffffff'] };
const snScoop = k => { const g = grp(), [, c, d] = ICF[k]; add(g, ball(.86, 30), c, 0, .55, 0, { s: [1, .86, 1] }); for (let i = 0; i < 10; i++) { const a = i * .628; add(g, ball(.24 + i % 3 * .04, 12), c, Math.cos(a) * .72, .12, Math.sin(a) * .72, { s: [1, .7, 1] }) } for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .35 + i * .09, r = Math.sqrt(Math.max(0, 1 - ((y - .55) / .74) ** 2)) * .86; add(g, ball(.06, 6), d, Math.cos(a) * r, y, Math.sin(a) * r, { flat: 1 }) } return g };
const ICT = { cherry: ['체리', '#ffe1de', g => { add(g, ball(.27, 18), '#e8273c', 0, .24); add(g, ball(.06, 8), W, -.08, .36, .2, { flat: 1 }); add(g, cyl(.025, .025, .5, 6), '#4a8f4a', .08, .65, 0, { r: [0, 0, -.3] }) }], star: ['별사탕', '#fff3b8', g => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .2 + i * .07; add(g, starGeo(.15, .08), ['#ffd93b', '#ff6fae', '#58a6ff', '#5ccf76'][i % 4], Math.cos(a) * r, .2 - r * r * .55, Math.sin(a) * r, { r: [0, a, 0] }) } }], stick: ['초코 과자', '#f4e3d0', g => { add(g, cyl(.09, .09, 1.5, 12), '#e6b070', .2, .6, 0, { r: [0, 0, -.35] }); add(g, cyl(.11, .11, .95, 12), '#6b3d22', .3, .88, 0, { r: [0, 0, -.35] }) }], syrup: ['초코 시럽', '#eadccf', g => { add(g, dome(.62, .5), '#5a3522', 0, -.26, 0, { s: [1, .62, 1] }); for (let i = 0; i < 7; i++) add(g, capsule(.1, .12 + i % 3 * .14), '#5a3522', Math.cos(i * .9) * .6, -.32 - i % 3 * .05, Math.sin(i * .9) * .6) }] };
const snIce = () => { const g = grp(); SNCUP.cone[2](g); ['milk', 'berry'].forEach((k, i) => { const s = snScoop(k); s.position.y = 1.75 + i * 1.05; g.add(s) }); const t = grp(g, 0, 4.05, 0); ICT.cherry[2](t); return g };
openIce = function () {
  const MAXS = 6, m = cameFrom({ sc: new T.Scene(), lum: [2.4, 1.8, [5, 14, 12], 13] }, CT.a?.x ?? SNP.bell[0], (CT.a?.z ?? SNP.bell[1]) + 1, '아이스크림 또 먹자!'), sc = m.sc, run = snRun(); sc.background = V.sky.sun;
  add(sc, new T.PlaneGeometry(120, 60), '#93d279', 0, -.02, 0, { r: [-1.57, 0, 0], flat: 1 }); add(sc, cyl(3.4, 3.4, .06, 50), '#ffe9b8', 0, .02, .4, { flat: 1 }); for (const [x, z, s] of [[-12, -11, 1.4], [-17, -14, 1.5], [13, -11, 1.5], [18, -14, 1.3]]) tree(sc, x, z, s, '#62cf7d'); for (const [x, h] of [[-8.5, 2.4], [-7.2, 3], [8.2, 2.8], [9.6, 2.2]]) snFlower(sc, x, -5, h, .9); { const t = SNTRUCK(); t.g.position.set(0, 0, -6); t.g.rotation.y = 1.25; t.g.scale.setScalar(1.25); sc.add(t.g) }
  add(sc, cyl(1.15, 1.3, .5, 40), W, 0, .25, .6); add(sc, cyl(1.2, 1.2, .1, 40), '#ff9cc6', 0, .5, .6);
  const ic = grp(sc, 0, .55, .6); let ph = 'x', base = 'cone', L = [], tops = [], idle = 0, say9 = '', view = 6, sw = 0, pal = null, made = 0, pn = 0, cup = 0, myL = [], myT = [], bites = 0; const CK = Object.keys(SNCUP), FK = Object.keys(ICF), TK = Object.keys(ICT), ask = s => { say9 = s; idle = 0; talk(s) }, top = () => SNCUP[base][3] - .1 + L.length * 1.02;
  m.cam = a => { const H = Math.max(6.4, view), d = clamp(H / .65 * 1.3, clamp(9.5 / .65 / a, 11, 30), 36); return [0, H * .5 + .9, d, 0, H * .5 - H * .2, 0] };
  // pn 단계(0 그릇, 1 쌓기, 2 올리기, 3 먹기, 4 다 먹음), cup, myL, myT, bites는 내가 고른 그릇, 쌓은 맛, 올린 것, 먹은 횟수
  const begin1 = () => { run.clear(); pn = cup = bites = 0; myL = []; myT = []; ic.clear(); L = []; tops = []; if (pal) { sc.remove(pal.g); pal = null } ph = 'base'; kid.pose = 'wave'; $('mini-info').textContent = '아이스크림'; snBar(Object.entries(SNCUP).map(([k, c]) => snCard(k, c[0], c[1], thumb('snb' + k, () => mk(c[2])))).join('')); ask('어디에 담을까?') };
  const scoopBar = () => snBar(Object.entries(ICF).map(([k, c]) => snCard(k, c[0], '#fff6ee', thumb('sns' + k, () => snScoop(k)))).join('') + (L.length ? snOk : '')), topBar = () => snBar(Object.entries(ICT).map(([k, c]) => snCard(k, c[0], c[1], thumb('snt' + k, () => mk(c[2])))).join('') + snOk);
  m.start = () => { snKid(m, .5); if (D.meet() && D.pals().every(r => DUO.read(r)[1] > 2)) D.up(); begin1() };
  const landed = (g, y, k) => { g.pop = 1; sw = 1; tone(200 + L.length * 30, 120, 0, .14, 'sine', .25); burst(sc, 0, y + 1, 1.6, [ICF[k][1], '#fff'], 8, 3) }, said = k => { idle = 0; myL.push(FK.indexOf(k) + 1); talk(ICF[k][0] + '! ' + NUMK[L.length] + '!'); if (L.length === 1 || L.length === MAXS) scoopBar() };
  // 숟가락으로 떠서 얹기: 끌고 갈수록 동그랗게 커진다
  const spoonM = k => mk(g => { const b = grp(g); b.name = 'ball'; b.add(snScoop(k)); add(g, dome(.92, .5), '#c9cfe6', 0, .62, 0); add(g, cyl(.11, .13, 1.7, 14), '#ff7a59', .95, 1.5, 0, { r: [0, 0, -.75] }) });
  const bottleM = () => mk(g => { add(g, cyl(.42, .46, 1.1, 24), '#5a3522', 0, 1.15); add(g, cyl(.12, .4, .4, 20), '#ffd93b', 0, .42); add(g, cyl(.05, .12, .25, 14), '#ffd93b', 0, .12); add(g, rbox(.5, .5, .06, .03), '#fff3dd', 0, 1.2, .43) });
  const drip = gs => { ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(L, true)[0]; if (!h) return 0; const p = ic.worldToLocal(h.point.clone()); if (gs.last && gs.last.distanceTo(p) < .12) return 0; gs.last = p; const q = add(gs, ball(.15, 10), '#5a3522', p.x, p.y, p.z, { s: [1, .75, .7] }); q.s0 = 1; gs.n++; return 1 };
  m.pull = ({ sn: k }) => {
    if (run.n && ph !== 'scoop') return null;
    if (ph === 'scoop' && ICF[k] && L.length < MAXS) { let far = 0, last = null; return { mk: () => spoonM(k), z: 1, up: 0, take() { noise(0, .3, 900, .12, 400) }, tick(g) { const p = g.position; if (last) far += p.distanceTo(last); last = p.clone(); const b = g.getObjectByName('ball'), s = clamp(.3 + far / 3.2, .3, 1); if (Math.floor(s * 7) > Math.floor(b.scale.x * 7)) noise(0, .09, 800, .08, 500); b.scale.setScalar(s) }, drop(g) { const y = top(), p = g.position; if (Math.abs(p.x) > 1.7 || p.y < y - 1.7) return false; const q = snScoop(k), x = clamp(p.x * .2, -.2, .2), y1 = Math.max(p.y, y + .3) - .55, n = L.length; q.position.set(x, y1, 0); ic.add(q); L.push(q); run.go(.18, e => q.position.y = lerp(y1, y, e), () => landed(q, y, k)); said(k); return true } } }
    if (ph === 'top' && k === 'syrup' && tops.length < 8) { let gs = null; return { mk: bottleM, z: 1.6, up: .25, take() { gs = grp(ic); gs.n = 0 }, tick() { if (gs.n < 60 && drip(gs)) { idle = 0; if (gs.n % 3 === 1) noise(0, .1, 420, .1, 260) } }, drop() { if (gs.n > 2) { tops.push(gs); myT.push(TK.indexOf('syrup') + 1); say(ICT.syrup[0] + '!') } else ic.remove(gs); return false } } }
    if (ph === 'top' && ICT[k] && tops.length < 8) return { mk: () => mk(ICT[k][2]), z: 1.2, up: 0, drop(g) { const p = g.position; if (Math.abs(p.x) > 1.3 || p.y < top() - 1.2) return false; topOn(k, clamp(p.x, -.45, .45)); myT.push(TK.indexOf(k) + 1); return true } };
    return null
  };
  const topOn = (k, x = rnd(-.25, .25), pal) => { const g = grp(ic, k === 'syrup' ? 0 : x, top() + .2 - (k === 'syrup' ? 0 : x * x * .5), k === 'syrup' ? 0 : rnd(.05, .3)); ICT[k][2](g); g.pop = 1; tops.push(g); idle = 0; tone(700, 1000, 0, .12, 'triangle', .14); pal || say(ICT[k][0] + '!') };
  // 친구가 해도 똑같이 일어나는 일들
  const baseOn = k => { base = k; cup = CK.indexOf(k) + 1; snd.star(); const g = grp(ic); SNCUP[k][2](g); g.pop = 1; ph = 'scoop'; pn = 1; kid.pose = 'stand'; scoopBar(); ask('무슨 맛을 쌓아 볼까?') };
  const fall = k => { const g = snScoop(k), y = top(); g.position.y = y + 3; ic.add(g); L.push(g); tone(600, 300, 0, .25, 'sine', .1); run.go(.35, q => g.position.y = y + 3 * (1 - q * q), () => landed(g, y, k)) };
  const toTop = () => { if (pullOn()) pullEnd(); snd.star(); ph = 'top'; pn = 2; topBar(); ask('위에 무엇을 올릴까?') };
  const served = () => { if (pullOn()) pullEnd(); snBar(''); ph = 'x'; pn = 3; snd.yay(); kid.pose = 'cheer'; pal = snPal(DUO.mix(['bam', 'chum', 'dubu', 'gil'], D.rng(-7))[D.R % 4], 2.5); sc.add(pal.g); pal.g.rotation.y = -1.4; pal.sp = 1; talk('완성! 친구랑 같이 먹자!'); run.go(1.6, q => pal.g.position.set(lerp(11, cam.aspect > 1 ? 3.6 : 2.5, q), 0, 1), () => { pal.sp = 0; pal.g.rotation.y = -.5; ph = 'eat'; kid.pose = 'stand'; ask('콕콕 눌러서 냠냠 먹자!') }) };
  const list = (v, n) => { const o = []; for (; v > 0; v = Math.floor(v / n)) o.unshift(v % n - 1); return o }, num = (l, n) => l.reduce((a, v) => a * n + v, 0);
  const D = DUO.co('ice', m, { ph: () => pn, free: () => ph === 'base' || ph === 'end', jump: begin1, spot: i => [(cam.aspect > 1 ? -5.1 : -3.9) - i * 1.5, 1, .5], pose: (r, q) => q.ph === 4 ? 'cheer' : q.ph === 3 ? 'work' : 'stand', data: () => [cup, num(myL.slice(0, 6), 8), num(myT.slice(0, 6), 5), bites],
    same(q, o) {
      const S = list(q.d[1], 8), T = list(q.d[2], 5); if (ph === 'base' && q.ph && q.d[0]) baseOn(CK[q.d[0] - 1]);
      if (ph === 'scoop' || (ph === 'top' && !tops.length)) { for (let i = o.s || 0; i < S.length && L.length < MAXS; i++) { fall(FK[S[i]]); idle = 0; if (ph === 'scoop') scoopBar() } o.s = S.length; if (ph === 'scoop' && q.ph > 1 && L.length && !run.n) toTop() }
      else if (ph === 'top') { for (let i = o.t || 0; i < T.length && tops.length < 8; i++) { topOn(TK[T[i]], undefined, 1) } o.t = T.length }
      if (ph === 'top') { if (!tops.length && T.length) { topOn(TK[T[0]], undefined, 1); o.t = 1 } if (q.ph > 2 && !run.n) served() }
      if (ph === 'eat' && !run.n && (q.d[3] > (o.b || 0) || q.ph > 3)) { o.b = (o.b || 0) + 1; eat() }
    } });
  m.pick = k => {
    if (pullOn()) return; if (ph === 'base' && SNCUP[k]) baseOn(k)
    else if (ph === 'scoop' && ICF[k]) { if (L.length >= MAXS) return ask('우와! 정말 높다! 초록 단추를 눌러 봐!'); fall(k); said(k) }
    else if (ph === 'scoop' && k === 'ok' && L.length && !run.n) toTop()
    else if (ph === 'top' && ICT[k]) { if (tops.length >= 8) return ask('다 됐다! 초록 단추를 눌러 봐!'); topOn(k); myT.push(TK.indexOf(k) + 1) }
    else if (ph === 'top' && k === 'ok') served()
    else if (ph === 'end' && k === 'ok') { D.up(); begin1() }
  };
  m.down = () => { if (ph === 'eat' && !run.n) { bites = Math.min(7, bites + 1); eat() } };
  const eat = () => {
    idle = 0; const g = tops.length ? null : L.pop(); noise(0, .09, 2200, .22); noise(.16, .09, 2000, .18); pal.joy = .8; kid.pose = 'work';
    if (!g && tops.length) { for (const t of tops.splice(0)) run.go(.3, q => t.scale.setScalar(Math.max(.01, 1 - q)), () => ic.remove(t)); return say('냠냠!') }
    if (g) { const y = g.position.y; sw = .7; burst(sc, 0, y + 1.2, 1.5, ['#fff', '#ff9cc6'], 7, 3); run.go(.35, q => g.scale.setScalar(Math.max(.01, 1 - q)), () => ic.remove(g)); return say(pick(['냠냠!', '아이 시원해!', '달콤해!'])) }
    ph = 'x'; pn = 4; run.go(.35, q => ic.children[0]?.scale.setScalar(Math.max(.01, 1 - q)), () => { ic.clear(); made++; stars(1); did('ice'); snd.yay(); kid.pose = 'cheer'; pal.joy = 4; snParty(m, 4, 4.5); talk('다 먹었다! 정말 맛있었어! 별 한 개!'); run.wait(3.6, () => { ph = 'end'; snBar(snOk); ask('또 만들어 볼까?') }) })
  };
  m.step = dt => { run.step(dt); D.step(); pal?.step(dt); if (pal) pal.g.position.y = pal.y; const w = cam.aspect > 1; kid.g.position.set(w ? -3.4 : -2.5, 0, 1); view = lerp(view, top() + 3.2, Math.min(1, dt * 3)); sw = Math.max(0, sw - dt); ic.children.forEach((g, i) => { if (g.pop) { g.pop = Math.max(0, g.pop - dt * 3); const k = Math.sin(g.pop * 9) * g.pop * .16; g.scale.set(1 + k, 1 - k, 1 + k) } }); ic.rotation.z = Math.sin(now * 9) * sw * .035; if (['base', 'scoop', 'top', 'eat'].includes(ph) && (idle += dt) > 10) ask(say9) };
  m.how = () => ph === 'base' || ph === 'end' ? [barBtn()] : ph === 'scoop' ? L.length > 3 ? [barBtn('.ok')] : [barBtn(), [0, top() + .9, 1]] : ph === 'top' ? tops.length > 2 ? [barBtn('.ok')] : [barBtn(tops.length ? '[data-sn=syrup]' : ''), [-.3, top() + .6, 1], [.3, top() + .6, 1]] : ph === 'eat' ? [[0, top(), 1]] : null;
  m.peek = () => ({ R: D.R, who: pal?.k, base, pn, ph, n: L.length, tops: tops.length, made, busy: run.n, top: top() }); m.air = 'field'; snOpen(m);
};

/* ---------- 마을을 도는 트럭. 가까이 가면 서고, 광장의 종을 치면 종 앞으로 온다 ---------- */
const CT = { u: .1, v: 0, call: 0, stay: 0, t: 0, a: null };
function snTruckInit() {
  const o = SNTRUCK(), sc = V.sc, c = roadLane('sun', -1.55), L = CT.L = c.getLength(), a = new T.Vector3(), b = new T.Vector3(), me = { x: 0, z: 0, t: 'sun' }; CARS.push(me); CT.bell = laneAt(c, 142.4, 30.45); // 종을 친 아이를 가리지 않게 조금 옆에 선다
  o.g.scale.setScalar(.82); sc.add(o.g); CT.o = o; const ob = { x: 0, z: 0, r: 1.5 }; V.obs.push(ob); CT.a = V.act(o.g, '아이스크림 트럭', 0, 0, 1.6, () => openIce(), 6.4); CT.a.v = '아이스크림 만들기';
  V.steps.push(dt => {
    c.getPointAt(CT.u, a); c.getPointAt((CT.u + .012) % 1, b); dt = Math.min(dt, .1); const gap = (CT.bell - CT.u + 1) % 1 * L, near = Math.hypot(P.x - a.x, P.z - a.z) < 8 && P.y < 3, ax = a.x + (b.x - a.x) * 2.5, az = a.z + (b.z - a.z) * 2.5, block = folkOnRoad(ax, az) || Object.values(N.R).some(q => q.d.m % 20 === 0 && Math.hypot(q.d.x - a.x, q.d.z - a.z) < 6) || CARS.some(q => q !== me && Math.hypot(q.x - ax, q.z - az) < 3);
    if (CT.call && gap < .8) { CT.call = 0; CT.stay = 14; CT.v = 0; snd.horn(); if (P.x > 118 && onSun() && mode === 'town') talk('아이스크림 트럭이 왔어!') } CT.stay = Math.max(0, CT.stay - dt); const to = CT.stay || (!CT.call && (near || block)) ? 0 : CT.call ? Math.min(16, 2 + gap * 1.6) : 3.6; CT.v = lerp(CT.v, to, Math.min(1, dt * 4)); if (CT.v < .05) CT.v = 0; CT.u = (CT.u + CT.v * dt / L) % 1;
    o.g.position.copy(a); o.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); o.step(dt, CT.v > .3 ? CT.v : 0); const s = P.z < a.z - 1 ? -1 : 1, side = Math.abs(b.x - a.x) > Math.abs(b.z - a.z); CT.a.x = side ? a.x : a.x + (P.x < a.x ? -3 : 3); CT.a.z = side ? a.z + s * 3 : a.z; me.x = ob.x = a.x; me.z = ob.z = a.z;
    if ((CT.t -= dt) < 0) { CT.t = 13; if (mode === 'town' && started && CT.v > .5 && !CALL && Math.hypot(P.x - a.x, P.z - a.z) < 26) [4, 6, 8, 6, 4, 6, 8].forEach((n, i) => tone(freq(n), freq(n), i * .22, .3, 'sine', .035)) }
  });
}
const snCall = () => { const g = CT.g; g.sw = 1; [0, .28, .56].forEach(t => { tone(1320, 1300, t, .5, 'triangle', .14); tone(1980, 1960, t, .3, 'sine', .05) }); if (CT.stay || (CT.bell - CT.u + 1) % 1 * CT.L < 1) { CT.stay = 14; return talk('아이스크림 트럭이 왔어!') } CT.call = 1; talk('딸랑딸랑! 아이스크림 트럭아, 이리 와!') };

/* ================= 3. 해바라기 숨바꼭질 =================
   친구가 오면 한 명이 술래가 되고 나머지는 동물 둘과 함께 숨는다. 다 찾으면 다음 친구가 술래다. 어디에 누가 숨었는지는 술래가 알리는 씨앗과 찾은 꽃 번호로 모두 똑같이 만든다 */
const snField = () => mk(g => { snFlower(g, -1.5, -.5, 2.6, 1); snFlower(g, 1.5, -.5, 2.9, 1); snFlower(g, 0, .4, 2.2, 1.1); const p = makeAnim('dubu'); p.g.position.set(.9, .9, -.3); g.add(p.g) });
openHide = function (late) { // late: 친구가 불러서 왔다
  if (MINI) return;
  const eye = funCam(15, 6.6, 2.1, 14, 34); let du = null; // 친구와 할 때의 판. 혼자면 null
  const m = cameFrom({ sc: new T.Scene(), cam: a => { const c = [...eye(a)]; if (du && du.role && du.ph === 0) c[4] += 15; return c }, lum: [2.4, 1.9, [5, 14, 12], 15] }, ...SNP.hide, '숨바꼭질 또 하자!'), sc = m.sc, run = snRun(); sc.background = V.sky.sun; add(sc, new T.PlaneGeometry(140, 70), '#93d279', 0, -.02, -10, { r: [-1.57, 0, 0], flat: 1 }); add(sc, rbox(40, .05, 11, .02), '#d9a66b', 0, 0, -2.4, { flat: 1 }); sunM(sc, 8.5, 12.5, -16, 1.6);
  { const b = grp(sc); for (let i = 0; i < 17; i++) snFlower(b, -16 + i * 2, -9.6 - i % 2 * 1.3, 3.1 + i % 3 * .5, 1.1); bake([b], stillMat) } for (const [x, s] of [[-17, 1.8], [-11, 1.5], [13, 1.7], [18, 1.5]]) tree(sc, x, -14, s, '#62cf7d');
  const F = []; for (const [z, xs, h] of [[-5.6, [-5.6, -1.9, 1.9, 5.6], 2.75], [-2.6, [-4, 0, 4], 2.5], [.2, [-5.4, -1.9, 1.9, 5.4], 2.2]]) for (const x of xs) { const g = snFlower(sc, x, z, h, 1.12), e = g.e; for (const [a, b, r] of [[-.55, .42, .55], [.55, .4, .58], [0, .5, .65]]) add(g, ball(r, 12), '#4bb868', a, b, .12, { s: [1, .95, .7] }); bake([g, e], stillMat); F.push({ g, e, x, z, h, sh: 0, pal: null, seen: 0 }) }
  let ph = 'x', hid = [], got = [], round = 0, idle = 0, tipT = 2, pool = []; const names = Object.keys(SNPAL), info = () => $('mini-info').innerHTML = `숨바꼭질 ${got.length} / ${got.length + hid.length}`;
  const row = i => [(i - (Math.min(5, 3 + round) - 1) / 2) * 1.8 + .9, 3.1];
  const begin1 = () => { for (const p of got) sc.remove(p.g); got = []; hid = []; for (const f of F) { f.pal = null; f.seen = 0 } const n = Math.min(5, 3 + round); snBar(''); ph = 'x'; kid.pose = 'work'; kid.g.rotation.y = .3; if (pool.length < n) pool = shuf(names); const spots = shuf(F).slice(0, n); spots.forEach((f, i) => { const p = snPal(pool.pop(), 2.15); p.f = f; p.back = ['rex', 'dino'].includes(p.k) ? 1.55 : .75; f.pal = p; sc.add(p.g); hid.push(p); const [x, z] = row(i); p.g.position.set(x, 0, z); p.sp = 1; run.go(1.9, k => { p.g.position.set(lerp(x, f.x, k), Math.abs(Math.sin(k * 16)) * .25, lerp(z, f.z - p.back, k)); p.g.rotation.y = Math.atan2(f.x - x, f.z - z) }, () => { p.sp = 0; p.g.rotation.y = 0 }) }); info(); talk('친구들이 꽃밭에 숨는대! 하나, 둘, 셋!'); run.wait(3, () => { ph = 'seek'; idle = 0; tipT = 1.5; kid.pose = 'wave'; talk('이제 찾는다! 흔들리는 꽃을 눌러 봐!') }) };
  /* du: T 몇 번째 판, role 1이면 술래, ph 0 숨는 중 1 찾는 중 2 다 찾음, got 찾은 꽃들(비트), seed 씨앗, spot 내가 숨은 꽃(1부터), sh 꽃을 흔든 횟수 */
  const st = r => { const [T, role, ph, got, seed, spot, sh] = DUO.read(r, 'hide'); return { T, role, ph, got, seed, spot, sh } }, pals = () => DUO.pals('hide'), has = (g, i) => g >> i & 1, SIZE = .68;
  m.nm = 58; m.net = () => ({ x: kid.g.position.x, y: 0, z: kid.g.position.z, h: kid.g.rotation.y, s: DUO.code('hide', du ? [du.T, du.role, du.ph, du.got, du.seed, du.spot, du.sh] : [0, late ? 0 : 1]) }); m.hail = () => { };
  const here = grp(sc); { add(here, new T.ConeGeometry(.34, .6, 20), glow('#ff5a80', .5), 0, 0, 0, { r: [Math.PI, 0, 0], flat: 1 }); here.visible = false } // 숨은 아이에게만 보이는, 내가 어디 있는지 알려 주는 화살표
  const clear = () => { for (const p of [...got, ...hid]) sc.remove(p.g); got = []; hid = []; for (const f of F) { f.pal = null; f.seen = 0; f.sh = 0 } run.clear(); snBar('') };
  const behind = f => [f.x, f.z - .75], line = i => [i * 1.7 - 1.4, 3.1], spots = () => pals().map(r => [r, st(r)]).filter(([, q]) => q.T === du.T && !q.role && q.spot);
  // 새 판. 동물 둘은 씨앗대로 숨는다. 술래가 아니면 남은 꽃 가운데 하나를 눌러 숨는다
  const deal = (T, role, seed, mask = 0) => {
    clear(); du = { T, role, ph: 0, got: 0, seed, spot: 0, sh: 0, t: 0, say: 0, lost: 0, auto: 6, me: -1, late: mask, pals: {} }; ph = 'duo'; kid.g.scale.setScalar(1); const f = DUO.rng(seed * 97 + 5), names = DUO.mix(['bam', 'chum', 'dubu', 'gil', 'pu', 'cheese'], f), at = DUO.mix(F.map((_, i) => i), f).slice(0, 2);
    at.forEach((i, j) => { const q = F[i], p = snPal(names[j], 2.15); p.f = q; p.i = i; p.back = .75; q.pal = p; sc.add(p.g); hid.push(p); const [x, z] = line(j + 2.4); p.g.position.set(x, 0, z); p.sp = 1; run.go(1.9, k => { p.g.position.set(lerp(x, q.x, k), Math.abs(Math.sin(k * 16)) * .25, lerp(z, q.z - .75, k)); p.g.rotation.y = Math.atan2(q.x - x, q.z - z) }, () => { p.sp = 0; p.g.rotation.y = 0 }) });
    label2(); hideHow(); talk(role ? '네가 술래야! 눈을 감고 열까지 셀게!' : '친구가 술래야! 꽃을 눌러서 뒤에 숨어 봐!');
  };
  const label2 = () => $('mini-info').textContent = du.role ? '내가 술래' : '꼭꼭 숨어라', total = () => hid.length + got.length + spots().length, hideAt = i => { const f = F[i]; du.spot = i + 1; du.me = i; f.sh = 1; noise(0, .2, 2600, .12); snd.pop(); const [x, z] = behind(f), x0 = kid.g.position.x, z0 = kid.g.position.z; du.run = 1; run.go(1, k => { kid.g.position.set(lerp(x0, x, k), Math.abs(Math.sin(k * 12)) * .2, lerp(z0, z, k)); kid.g.scale.setScalar(lerp(1, SIZE, k)) }, () => { du.run = 0; talk('쉿! 꼭꼭 숨었다! 꽃을 누르면 살랑살랑 흔들려!') }) };
  const near1 = () => { let f = -1, bd = .24; F.forEach((q, i) => { for (const y of [q.h, q.h * .45]) { v3.set(q.x, y, q.z).project(cam); const d = Math.hypot((v3.x - ptr.x) * cam.aspect, v3.y - ptr.y); if (d < bd) { bd = d; f = i } } }); return f };
  const shake = () => { if (du.run || now < (du.cool || 0)) return; du.cool = now + .7; du.auto = 7; du.sh = (du.sh + 1) % 50; F[du.me].sh = 1; noise(0, .2, 2600, .1) };
  const tap2 = () => {
    idle = 0; if (!du.role) { if (du.late) return; if (!du.spot) { const i = near1(); if (i < 0) return; if (F[i].pal) { F[i].sh = 1; return talk('거기는 벌써 숨었어! 다른 꽃을 눌러 봐!') } return hideAt(i) } if (!has(du.got, du.me)) shake(); return }
    if (du.ph !== 1) return; const i = near1(); if (i < 0) return; const f = F[i]; f.sh = 1; noise(0, .2, 2600, .12); if (has(du.got, i)) return; const l = spots().filter(([, q]) => q.spot === i + 1); if (!f.pal && !l.length) { tone(500, 700, 0, .12, 'sine', .1); return talk(pick(['여기는 없네!', '어디 숨었을까?'])) } du.got |= 1 << i; if (l.length) talk('찾았다! 친구가 여기 있었네!');
  };
  // 찾은 꽃의 동물이 뛰어나온다. 술래의 화면과 숨은 친구의 화면에서 똑같이
  const popOut = mask => { for (const p of [...hid]) if (has(mask, p.i)) { hid.splice(hid.indexOf(p), 1); got.push(p); p.f.pal = null; const [x, z] = line(got.length + 1.4), x0 = p.g.position.x, z0 = p.g.position.z; p.joy = 2.5; snd.star(); burst(sc, p.f.x, p.f.h + .5, p.f.z + 1, undefined, 18, 5); if (du.role) talk(`찾았다! ${p.n}!`); p.sp = 1; run.go(1, k => { p.g.position.set(lerp(x0, x, k), Math.sin(k * 3.14) * 3.2, lerp(z0, z, k)) }, () => { p.sp = 0; p.g.rotation.y = 0 }) } };
  const won = () => { du.t = 0; for (const q of got) q.joy = 5; kid.pose = 'cheer'; snd.yay(); stars(3); did('hide'); snParty(m, 5, 6, 7); talk('모두 찾았다! 잘 숨고 잘 찾았어! 별 세 개!') };
  const WAITP = () => cam.aspect > 1 ? [-4.5, 4.5] : [-2.6, 4.5];
  function duo(dt) {
    const l = pals(), q = l.map(r => [r, st(r)]), boss = q.filter(([, s]) => s.role && s.T).sort((a, b) => b[1].T - a[1].T || (a[0].id < b[0].id ? -1 : 1))[0]; du.t += dt; const b = boss?.[1];
    if (b && (b.T > du.T || b.T === du.T && (!du.role || boss[0].id < N.uid)) && (b.T !== du.T || du.role || b.seed !== du.seed)) return deal(b.T, 0, b.seed, b.ph ? 1 : 0); // 다른 친구가 술래인 판으로
    if (du.role) {
      const mine = spots(), all = mine.length + q.filter(([, s]) => s.T !== du.T || !s.spot).length; if (du.ph === 0) { const s = Math.floor(du.t - 1.6); if (s > du.say && s <= 10) { du.say = s; say(NUMK[s] + '!'); tone(440, 440, 0, .1, 'sine', .08) } $('count').hidden = !(du.say > 0); $('count').textContent = du.say || ''; if (du.t > 15 || (du.t > 6.8 && mine.length === all)) { du.ph = 1; du.t = 0; idle = 0; tipT = 2; $('count').hidden = true; talk('이제 찾는다! 흔들리는 꽃을 눌러 봐!') } }
      else if (du.ph === 1) { if (!hid.length && mine.every(([, s]) => has(du.got, s.spot - 1))) { du.ph = 2; won() } else if ((tipT -= dt) < 0) { tipT = 2.6; const p = pick(hid); if (p) { p.f.sh = .8; p.pk = 1; p.side = pick([-1, 1]) } } }
    } else if (b) { du.lost = 0; if (b.ph !== du.ph) { du.ph = b.ph; du.t = 0; if (b.ph === 2 && !du.late) won(); if (b.ph === 1) talk(du.late ? '친구들이 하고 있어! 다음 판에 같이 하자!' : '친구가 찾으러 온다! 쉿!') } du.got = b.got; if (!du.spot && !du.late && b.ph === 0 && du.t > 11) { const f = F.map((_, i) => i).filter(i => !F[i].pal); hideAt(pick(f)) } if (!du.spot && b.ph === 1) du.late = 1; if (du.spot && b.ph === 1 && !has(du.got, du.me) && (du.auto -= dt) < 0) shake() }
    popOut(du.got);
    // 다음 술래: 지금 술래 다음 차례인 친구. 아무도 나서지 않으면 번호가 가장 빠른 친구가 한다
    const ids = [N.uid, ...l.map(r => r.id)].sort(), cur = du.role ? N.uid : boss?.[0].id, next = ids[(ids.indexOf(cur) + 1) % ids.length], go1 = () => deal(Math.max(du.T, ...q.map(([, s]) => s.T)) % 99 + 1, 1, Math.floor(Math.random() * 1000));
    if (du.ph === 2 && du.t > 5.5 && next === N.uid) return go1(); if (!du.role && !b && (du.lost += dt) > 3 && ids[0] === N.uid) return go1(); if (du.ph === 2 && du.role && du.t > 12) return go1();
    { const f = F[du.me], on = f && !du.role && !has(du.got, du.me) && du.ph < 2; here.visible = !!on; if (on) here.position.set(f.x, f.h + 1.75 + Math.sin(now * 5) * .15, f.z + .3) }
    // 내 모습
    if (!du.run) { const f = F[du.me]; if (du.role || !f) { const [x, z] = WAITP(); kid.g.position.set(du.role ? x : x + 1.7, 0, z); kid.g.scale.setScalar(1); kid.g.rotation.y = .4; kid.pose = du.ph === 2 ? 'cheer' : 'wave' } else if (has(du.got, du.me)) { const [x, z] = line(-.2); if (!du.out) { du.out = 1; snd.star(); burst(sc, f.x, f.h + .5, f.z + 1, undefined, 24, 5); talk('찾았다! 하하, 들켰네!'); const x0 = kid.g.position.x, z0 = kid.g.position.z; du.run = 1; run.go(1, k => { kid.g.position.set(lerp(x0, x, k), Math.sin(k * 3.14) * 3.2, lerp(z0, z, k)); kid.g.scale.setScalar(lerp(SIZE, 1, k)) }, () => du.run = 0) } kid.pose = 'cheer'; kid.g.rotation.y = 0 } else { const k = Math.sin(Math.min(1, f.sh) * 3.14); kid.g.position.set(f.x + k * .5, 0, f.z - .75); kid.pose = 'stand'; kid.g.rotation.y = 0 } }
  }
  // 친구의 모습. 숨는 동안에는 술래의 화면에 보이지 않고, 찾으면 뛰어나온다
  m.pal = (r, dt) => {
    const q = st(r), o = du?.pals[r.id] ?? {}, i = pals().indexOf(r), [wx, wz] = WAITP(); if (du) du.pals[r.id] = o; r.tag.visible = true; if (!du || q.T !== du.T || q.role || !q.spot) { DUO.put(r, wx + (q.role ? 0 : 1.7 + i * 1.5), 0, wz, .4, du?.ph === 2 ? 'cheer' : q.role && q.ph === 0 ? 'work' : 'wave', dt); return true }
    const f = F[q.spot - 1], [bx, bz] = behind(f); if (o.sh != null && o.sh !== q.sh) { f.sh = 1; if (du.ph) noise(0, .16, 2400, .05) } o.sh = q.sh;
    if (has(du.got, q.spot - 1)) { o.k = Math.min(1, (o.k || 0) + dt); const [x, z] = line(-1.2 - i); DUO.put(r, lerp(bx, x, o.k), Math.sin(o.k * 3.14) * 3.2, lerp(bz, z, o.k), 0, 'cheer', dt, 0, lerp(SIZE, 1, o.k)); if (!o.out) { o.out = 1; snd.star(); burst(sc, f.x, f.h + .5, f.z + 1, undefined, 24, 5) } }
    else { DUO.put(r, bx + Math.sin(Math.min(1, f.sh) * 3.14) * .5, 0, bz, 0, 'stand', dt, 0, SIZE); r.tag.visible = false; if (du.role && du.ph === 0) r.g.visible = false }
    return true;
  };
  m.start = () => { snKid(m, .4); if (pals().length) { late = 1; du = { T: 0, role: 0, ph: 0, got: 0, seed: 0, spot: 0, sh: 0, t: 0, lost: 0, auto: 6, me: -1, pals: {} }; ph = 'duo'; $('mini-info').textContent = '숨바꼭질'; return talk('친구랑 숨바꼭질하자!') } begin1() }; const end0 = m.stop; m.stop = () => { end0?.(); DUO.tags(); $('count').hidden = true }; m.pick = k => { if (k === 'ok' && ph === 'end') begin1() };
  m.down = () => {
    if (du) return tap2(); if (ph !== 'seek') return; let f = null, bd = .24; for (const q of F) { for (const y of [q.h, q.h * .45]) { v3.set(q.x, y, q.z).project(cam); const d = Math.hypot((v3.x - ptr.x) * cam.aspect, v3.y - ptr.y); if (d < bd) { bd = d; f = q } } } if (!f) return; idle = 0; f.sh = 1; noise(0, .2, 2600, .12); const p = f.pal;
    if (!p) { f.seen++; tone(500, 700, 0, .12, 'sine', .1); for (let i = 0; i < 5; i++) { const b = add(sc, ball(.13, 8), pick(['#ffd93b', '#58a6ff', '#ff9cc6']), f.x, f.h, f.z + .5, { flat: 1, s: [1.5, .4, 1] }); b.v = new T.Vector3(rnd(-2, 2), rnd(2, 4), rnd(0, 1)); b.g = -1; b.life = 1.3; bits.push(b) } return talk(pick(['여기는 없네!', '나비가 나왔다!', '어디 숨었을까?'])) }
    f.pal = null; hid.splice(hid.indexOf(p), 1); got.push(p); info(); const i = got.length - 1, [x, z] = row(i), x0 = p.g.position.x, z0 = p.g.position.z, last = !hid.length; p.joy = 2.5; snd.star(); burst(sc, f.x, f.h + .5, f.z + 1, undefined, 18, 5); talk(`찾았다! ${p.n}!`); p.sp = 1; run.go(1, k => { p.g.position.set(lerp(x0, x, k), Math.sin(k * 3.14) * 3.2, lerp(z0, z, k)) }, () => { p.sp = 0; p.g.rotation.y = 0 });
    if (last) { ph = 'x'; run.wait(1.9, () => { for (const q of got) q.joy = 5; kid.pose = 'cheer'; snd.yay(); stars(3); did('hide'); snParty(m, 5, 6, 7); talk('모두 찾았다! 정말 잘 찾네! 별 세 개!'); round++; run.wait(3.8, () => { ph = 'end'; snBar(snOk); talk('또 숨어 볼까?') }) }) }
  };
  m.step = dt => {
    run.step(dt); const w = cam.aspect > 1; if (du) { if (pals().length) duo(dt); else { du = null; here.visible = false; $('count').hidden = true; clear(); kid.g.scale.setScalar(1); late = 0; talk('친구가 갔어! 동물 친구들이랑 하자!'); begin1() } } else if (pals().length) { late = 0; snd.yay(); deal(Math.max(0, ...pals().map(r => st(r).T)) % 99 + 1, 1, Math.floor(Math.random() * 1000)) }
    if (!du) kid.g.position.set(w ? -4.5 : -2.6, 0, 4.5); if (ph === 'seek') { idle += dt; if ((tipT -= dt) < 0) { tipT = idle > 7 ? 1 : 2.3; const p = pick(hid); if (p) { p.f.sh = .8; p.pk = 1; p.side = pick([-1, 1]); noise(0, .16, 2400, .05) } } if (idle > 12) { idle = 7.5; talk('흔들리는 꽃을 눌러 봐!') } }
    for (const f of F) { f.sh = Math.max(0, f.sh - dt * .9); f.g.rotation.z = Math.sin(now * 1.3 + f.x) * .03 + Math.sin(now * 20) * f.sh * .11 } for (const p of got) { p.step(dt); if (p.joy > 0 && !run.n) p.g.position.y = p.y } for (const p of hid) { p.step(dt); if (ph === 'seek' || du?.ph === 1) { p.pk = Math.max(0, (p.pk || 0) - dt * .7); const k = Math.sin(Math.min(1, p.pk * 1.2) * 3.14); p.g.position.x = p.f.x + (p.side || 1) * k * .95; p.g.position.y = 0 } }
  };
  m.how = () => ph === 'end' ? [barBtn()] : null; // 숨은 자리는 알려 주지 않는다
  m.peek = () => ({ du: du && { ...du, pals: 0, run: !!du.run, F: F.map((f, i) => { v3.set(f.x, f.h, f.z).project(cam); return [v3.x, v3.y, f.pal ? 1 : 0] }) }, ph, left: hid.length, round, at: hid.map(p => { v3.set(p.f.x, p.f.h, p.f.z).project(cam); return [v3.x, v3.y] }), no: F.filter(f => !f.pal).map(f => { v3.set(f.x, f.h, f.z).project(cam); return [v3.x, v3.y] }) }); m.air = 'field'; snOpen(m);
};

/* ================= 4. 바닷가 물놀이 ================= */
const snTube = (g, a = '#ff5a80', b = W, r = 1) => { for (let i = 0; i < 8; i++) add(g, G('sntb' + r, () => new T.TorusGeometry(r, .34, 12, 8, .7854)), i % 2 ? a : b, 0, 0, 0, { r: [1.57, 0, i * .7854] }) };
const snBall = (r = .8) => { const g = grp(); for (let i = 0; i < 6; i++) add(g, G('snbl' + r, () => new T.SphereGeometry(r, 8, 18, 0, Math.PI / 3)), ['#ff5a48', W, '#ffd93b', W, '#3f9df5', W][i], 0, 0, 0, { r: [0, i * Math.PI / 3, 0] }); add(g, cyl(r * .2, r * .2, .05, 16), W, 0, r, 0); return g };
const snSea = () => mk(g => { snTube(g, '#ff5a80', W, 1.2); const b = snBall(.85); b.position.set(.3, .9, 0); b.rotation.z = .4; g.add(b) });
openSwim = function () {
  const m = cameFrom({ sc: new T.Scene(), cam: funCam(13.5, 5.6, 1.7, 13, 32), lum: [2.5, 2, [5, 14, 12], 14] }, ...SNP.swim, '물놀이 또 하자!'), sc = m.sc, run = snRun(); sc.background = V.sky.sun; const sea = add(sc, new T.PlaneGeometry(240, 90), mat('#43c4ea', { roughness: .3 }), 0, 0, -34, { r: [-1.57, 0, 0], flat: 1 }), foam = []; for (let i = 0; i < 12; i++) foam.push(add(sc, rbox(rnd(1.6, 3.4), .05, .18, .02), mat('#ffffff', { transparent: true, opacity: .55 }), rnd(-12, 12), .02, -12 + i * 1.3, { flat: 1 }));
  for (const [x, z, r] of [[-15, -20, 5], [17, -24, 6]]) { add(sc, cyl(r, r + 1, 1, 40), '#ffe2a3', x, .1, z); palm(sc, x - 1.5, z, 1.5); palm(sc, x + 2, z + 1, 1.2) }
  const me = grp(sc), gun = grp(), F = [], drum = []; snTube(me, '#ffb01f', W, .78); add(gun, rbox(.3, .34, 1, .1), '#5ccf76', 0, 0, .2); add(gun, cyl(.1, .1, .5, 12), '#ff7a2e', 0, .04, .9, { r: [1.57, 0, 0] }); add(gun, ball(.24, 14), '#58a6ff', 0, .3, .05); add(gun, rbox(.18, .4, .2, .06), '#3fae67', 0, -.28, -.05);
  let ph = 'x', n = 0, t = 0, idle = 0, held = 0, waT = 0, bt = 0, bd = 1, from = 0, to = 0, done = 0, dol = null, bow = null; const ball1 = snBall(.72), ring = add(sc, torus(1.15, .1), glow('#ffd93b', .7), 0, .1, 0, { r: [1.57, 0, 0], flat: 1 }); ring.visible = ball1.visible = false; sc.add(ball1);
  const begin1 = () => { for (const f of F.splice(0)) sc.remove(f.g); ph = 'gun'; n = 0; snBar(''); gun.visible = true; ball1.visible = ring.visible = false; kid.pose = 'stand'; $('mini-info').textContent = '물총 놀이'; shuf(['bam', 'chum', 'dubu', 'gil', 'rex', 'dino', 'pu']).slice(0, 3).forEach((k, i) => { const g = grp(sc), p = snPal(k, 2.4), tb = grp(g, 0, .1, 0); snTube(tb, ['#58a6ff', '#b98af0', '#5ccf76'][i], W, 1); p.g.position.y = -.35; g.add(p.g); const d = grp(g, 0, 2.75, 0), l = []; for (let j = 0; j < 4; j++) { const q = add(d, ball(.17, 12), new T.MeshStandardMaterial({ color: '#ffffff' }), (j - 1.5) * .44, 0, 0, { s: [1, 1.25, 1], flat: 1 }); l.push(q) } F.push({ g, p, d, l, w: 0, i, sh: 0 }) }); talk('친구를 꾹 누르면 물총이 나가!') };
  m.start = () => { snKid(m, 0); me.add(kid.g); kid.g.position.set(0, -.5, 0); me.add(gun); gun.position.set(.55, .85, .45); begin1() }; m.pick = k => { if (k === 'ok' && ph === 'end') begin1() };
  const where1 = i => [[-2.7, .6, 4.2][i] * (cam.aspect > 1 ? 1 : .75), [-2.2, -4, -1.6][i]], mine = () => cam.aspect > 1 ? [-4.1, 2.3] : [-2.3, 3.6];
  const squirt = tap => {
    if (ph !== 'gun') return; idle = 0; let f = null, b = 1.9; for (const q of F) { const [x, y] = onPlane(q.g.position.z), d = Math.hypot(x - q.g.position.x, y - 1.2); if (d < b) { b = d; f = q } } const [tx, ty] = f ? [f.g.position.x, 1.3] : onPlane(-2), tz = f ? f.g.position.z : -2; m.aim = Math.atan2(tx - me.position.x, tz - me.position.z); me.rotation.y = lerp(me.rotation.y, m.aim, .35);
    if (now - waT > .05 || tap) { waT = now; const k = .5; gun.getWorldPosition(v3); const sx = v3.x + Math.sin(me.rotation.y) * .9, sy = v3.y + .05, sz = v3.z + Math.cos(me.rotation.y) * .9; for (let i = 0; i < (tap ? 9 : 3); i++) { const d = add(sc, ball(.13, 7), pick(['#d8f5ff', '#9fe3ff', '#fff']), sx, sy, sz, { flat: 1 }); d.v = new T.Vector3((tx - sx) / k + rnd(-.6, .6), (clamp(ty, .2, 5) - sy) / k + 11 * k / 2 + rnd(-.5, .5), (tz - sz) / k); d.g = 11; d.life = k + rnd(0, .12); bits.push(d) } noise(0, .12, 1700, .07, 1100) }
    if (f && f.w < 1) { f.w = Math.min(1, f.w + (tap ? .14 : lastDt * .5)); f.sh = 1; if (f.w >= 1) { f.p.joy = 3; snd.star(); burst(sc, f.g.position.x, 2.4, f.g.position.z + .6, ['#fff', '#8fe3ff', '#ffd93b'], 22, 5); talk(pick(['하하하! 시원해!', '첨벙첨벙! 재미있다!', '우와! 흠뻑 젖었어!'])); if (F.every(q => q.w >= 1)) { ph = 'x'; run.wait(2.6, volley) } } }
  };
  const volley = () => { ph = 'ball'; n = 0; for (const f of F) f.d.visible = false; gun.visible = false; $('mini-info').textContent = '비치볼 놀이'; ball1.visible = true; idle = 0; from = pick([0, 1, 2]); toss(1); talk('비치볼이 온다! 콕 눌러서 통통 쳐 보자!') }, toss = mineTo => { m.to = mineTo; bt = 0; bd = mineTo ? 2.1 : 1; snd.bubble() };
  const hit = () => { n++; idle = 0; to = pick([0, 1, 2].filter(i => i !== from)); m.sx = ball1.position.clone(); tone(180 + n * 22, 90, 0, .16, 'sine', .3); noise(0, .07, 900, .2); tone(520 + n * 40, 760 + n * 40, .03, .16, 'triangle', .13); burst(sc, ball1.position.x, ball1.position.y, ball1.position.z + .6, ['#fff', '#8fe3ff'], 10, 4); kid.pose = 'cheer'; run.wait(.5, () => kid.pose = ph === 'ball' ? 'stand' : kid.pose); say(NUMK[n] + '!'); toss(0) };
  m.move = () => { held = 1 }; m.down = () => { held = 1; idle = 0; if (ph === 'gun') return squirt(1); if (ph === 'ball' && m.to && bt > bd * .5) hit() };
  const end = () => { ph = 'x'; ball1.visible = ring.visible = false; kid.pose = 'cheer'; snd.yay(); stars(3); did('swim'); for (const f of F) f.p.joy = 6; bow = makeRainbow(); bow.scale.setScalar(.42); bow.position.set(0, -2, -17); sc.add(bow); dol = [0, 1].map(i => { const d = makeDolphin(); d.scale.setScalar(1.15); d.rotation.order = 'YXZ'; sc.add(d); run.go(3.6, k => { const u = clamp(k * 1.35 - i * .3, 0, 1); d.position.set(lerp(-9, 9, u), -2 + Math.sin(u * 3.14) * 6.4, -6 - i * 1.5); d.rotation.y = 1.57; d.rotation.x = lerp(-1.1, 1.1, u); d.visible = u > 0 && u < 1 }); return d }); snd.water(); snParty(m, 5, 5.5, 7); talk('열 번! 돌고래도 축하해 줘! 별 세 개!'); run.wait(4.8, () => { for (const d of dol) sc.remove(d); sc.remove(bow); ph = 'end'; done++; snBar(snOk); talk('또 놀아 볼까?') }) };
  m.step = dt => {
    run.step(dt); if (pid === null) held = 0; if (held && ph === 'gun') squirt(0); const [mx, mz] = mine(); me.position.set(mx, .35 + Math.sin(now * 1.7) * .1, mz); me.rotation.z = Math.sin(now * 1.4) * .05; if (!held || ph !== 'gun') me.rotation.y = lerp(me.rotation.y, ph === 'gun' ? 2 : .9, Math.min(1, dt * 2)); foam.forEach((f, i) => { f.position.x += dt * (.35 + i % 3 * .15); if (f.position.x > 13) f.position.x = -13 });
    for (const f of F) { const [x, z] = where1(f.i); f.sh = Math.max(0, f.sh - dt * 3); f.p.step(dt); f.g.position.set(x + Math.sin(now * .7 + f.i * 2) * .25, .2 + Math.sin(now * 1.6 + f.i * 2) * .1 + f.p.y, z); f.g.rotation.z = Math.sin(now * 30) * f.sh * .05; f.l.forEach((q, j) => { q.material.color.set(f.w * 4 > j + .05 ? '#2f9df5' : '#ffffff'); q.scale.setScalar(f.w < 1 && Math.floor(f.w * 4) === j ? 1 + Math.sin(now * 7) * .14 : 1) }) }
    if (ph === 'gun' && (idle += dt) > 9) { idle = 0; talk('친구를 꾹 누르면 물총이 나가!') }
    if (ph === 'ball') {
      bt += dt; const k = Math.min(1, bt / bd), tx = mx + 1.5, tz = mz - .2; ball1.rotation.x += dt * 4; ball1.rotation.z += dt * 2;
      if (m.to) { const f = F[from].g.position; ball1.position.set(lerp(f.x, tx, k), lerp(2.6, .75, k) + Math.sin(k * 3.14) * 2.6, lerp(f.z, tz, k)); ring.visible = true; ring.position.set(tx, .08, tz); ring.scale.setScalar((k > .5 ? .9 : 1.7 - k * 1.5) * (1 + Math.sin(now * 9) * .07)); if (k >= 1) { ball1.position.y = .7 + Math.sin(now * 2.4) * .14; if (bt - dt < bd) { noise(0, .2, 1300, .14); burst(sc, tx, .4, tz + .4, ['#fff', '#8fe3ff'], 10, 3) } if ((idle += dt) > 5) { idle = 0; talk('비치볼을 콕 눌러 봐!') } } }
      else { const f = F[to].g.position, s = m.sx; ring.visible = false; ball1.position.set(lerp(s.x, f.x, k), lerp(s.y, 2.6, k) + Math.sin(k * 3.14) * 2.8, lerp(s.z, f.z, k)); if (k >= 1) { F[to].p.joy = .9; tone(300, 180, 0, .12, 'sine', .2); from = to; if (n >= 10) end(); else toss(1) } }
    }
  };
  m.how = () => { if (ph === 'end') return [barBtn()]; if (ph === 'ball') return m.to ? [[ring.position.x, .8, ring.position.z]] : null; const f = ph === 'gun' && F.find(f => f.w < 1); return f && [[f.g.position.x, 1.3, f.g.position.z]] };
  m.peek = () => ({ ph, n, done, w: F.map(f => f.w), hit: !!m.to && bt > bd * .5, at: F.map(f => { v3.set(f.g.position.x, 1.3, f.g.position.z).project(cam); return [v3.x, v3.y] }) }); m.air = 'beach'; snOpen(m);
};

/* ---------- 마을에 놓기 ---------- */
BIG.pizza = ['피자 가게', '#ffe1de', () => mk(g => { const p = snPizza(); p.rotation.x = .9; p.position.y = 1.6; g.add(p) }), () => openPizza(), 1];
BIG.ice = ['아이스크림', '#ffe1ef', snIce, () => openIce(), 1]; BIG.hide = ['숨바꼭질', '#fff3b8', snField, () => openHide(), 1]; BIG.swim = ['물놀이', '#cdeeff', snSea, () => openSwim(), 1];
MPL.sun.push(['피자 가게', ...SNP.pizza, -25, () => thumb('Bpizza', BIG.pizza[2])], ['아이스크림 종', ...SNP.bell, 25, () => thumb('mpice', () => SNTRUCK().g)], ['숨바꼭질 꽃밭', ...SNP.hide, 52, () => thumb('Bhide', BIG.hide[2])], ['바닷가', SNP.swim[0], SNP.swim[1], 12, () => thumb('Bswim', BIG.swim[2])]);
Object.assign(MPD, { '아이스크림 종': [143, 25], 바닷가: [209, 12], '숨바꼭질 꽃밭': [139, 53], '피자 가게': [176, -25] });
function sunInit() {
  const sc = V.sc, l = TWN.sun.todo, box = (x, z, w, d) => V.obs.push({ x, z, w: w / 2, d: d / 2 });
  l.splice(1, 0, () => { // 피자 가게
    const g = makeHouse({ wall: '#fff3dc', roof: '#e8482c', name: '피자 가게', door: '#3fae67', kind: 'flat', w: 9 }), p = snPizza(); p.scale.setScalar(1.15); p.position.set(0, 8.3, .6); p.rotation.x = 1.25; g.add(p); add(g, cyl(.14, .14, 1.8, 10), '#a06a43', 0, 6, .3); for (const s of [-1, 1]) { const q = grp(g, s * 3.5, 0, 5.3); add(q, cyl(.85, .85, .14, 26), W, 0, 1.2); add(q, cyl(.1, .1, 1.2, 10), '#a06a43', 0, .6); for (const e of [-1, 1]) add(q, cyl(.34, .3, .6, 16), '#3fae67', e * 1.15, .32) } bake([g, g.userData.sg], stillMat); g.position.set(174, 0, -25); sc.add(g); box(174, -25, 9.8, 7.2); for (const s of [-1, 1]) V.obs.push({ x: 174 + s * 3.5, z: -19.7, r: 1.2 }); V.act(g, '피자 가게', ...SNP.pizza, 1.3, () => openPizza(), 9.6).door = 1; V.tall.push({ g, w: 7, d: 3 });
  }, () => { // 종과 아이스크림 트럭
    const g = CT.g = grp(sc, 146, 0, 25); add(g, cyl(.14, .18, 3, 12), '#a06a43', -.8, 1.5); add(g, cyl(.14, .18, 3, 12), '#a06a43', .8, 1.5); add(g, rbox(2.2, .24, .3, .1), '#ff86b5', 0, 3.05); const b = CT.b = grp(g, 0, 2.9, 0); add(b, cyl(.2, .5, .7, 20), '#ffc52e', 0, -.45); add(b, ball(.2, 12), '#ffc52e', 0, -.12); add(b, ball(.13, 10), '#a5673f', 0, -.85); const c = snIce(); c.scale.setScalar(.34); c.position.set(0, 3.1, 0); g.add(c); bake([g, b], stillMat); V.obs.push({ x: 146, z: 25, w: 1, d: .3 });
    const a = V.act(g, '아이스크림 종', ...SNP.bell, 1, () => CT.here ? openIce() : snCall(), 5.6); a.v = '종 치기'; V.steps.push(dt => { const h = CT.stay > 0; if (h !== !!CT.here) { CT.here = h; a.v = h ? '아이스크림 만들기' : '종 치기'; if (nearBy?.key === a) nearBy = null } g.sw = Math.max(0, (g.sw || 0) - dt * .7); b.rotation.z = Math.sin(now * 13) * g.sw * .7 }); snTruckInit();
  }, () => { // 숨바꼭질 꽃밭
    const g = grp(sc, 140, 0, 52); add(g, rbox(13, .1, 9.4, .05), '#c99560', 0, .03, 0, { flat: 1 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) snFlower(g, (i - 2.5) * 2 + r % 2 * .6 - .3, -3.5 + r * 2.1, 2.9 - r * .28 + (i * 7 % 3) * .18, .86); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) add(g, rbox(.24, .9, .16, .06), W, -6 + i * 2, .45, s * 4.7); bake([g], stillMat); V.obs.push({ x: 140, z: 52, w: 6.4, d: 4.7 }); V.tall.push({ g, w: 8, d: 4.6 });
    const b = grp(sc, 135.6, 0, 58.2); for (const s of [-1, 1]) add(b, cyl(.1, .12, 1.6), '#a06a43', s * .9, .8); bake([b], stillMat); sign(b, '숨바꼭질 꽃밭', '#ff9a3d', 2.9, 0, 1.75, .1); V.obs.push({ x: 135.6, z: 58.2, w: 1.5, d: .3 }); const h = grp(sc, 140, 0, 52), p = snPal('dubu', 1.9); p.g.position.set(1.2, 0, 3.1); h.add(p.g); V.steps.push(dt => { p.step(dt); p.g.position.y = -2.1 + Math.max(0, Math.sin(now * .9)) * 2.6 }); const a = V.act(h, '숨바꼭질 꽃밭', ...SNP.hide, 1.4, () => openHide(), 5); a.v = '친구 찾기';
  }, () => { // 바닷가
    add(sc, cyl(12.5, 13.4, .3, 60), '#ffe9b5', 208, -.1, 13, { flat: 1 }); add(sc, cyl(5.6, 5.6, .06, 50), W, 211, .06, 11, { flat: 1 }); add(sc, cyl(5.2, 5.2, .08, 50), mat('#43c4ea', { roughness: .3 }), 211, .07, 11, { flat: 1 }); V.obs.push({ x: 211, z: 11, r: 4.9 }); const g = grp(sc, 211, 0, 11), d = grp(g, 1.6, .2, -1.6), t = grp(g, -1.6, .3, .8), b = snBall(.62), e = grp(d); e.add(duckM(grp())); e.scale.setScalar(1.3); snTube(t, '#ff5a80', W, .9); bake([d, t], stillMat); g.add(b); V.steps.push(() => { d.position.y = .12 + Math.sin(now * 1.5) * .07; d.rotation.y = now * .25; t.rotation.z = Math.sin(now * 1.2) * .06; b.position.set(.9 + Math.sin(now * .5) * .7, .62 + Math.sin(now * 1.7) * .08, 2); b.rotation.z = -Math.sin(now * .5) });
    for (const [x, z, c, f] of [[201.6, 7.4, '#ff7a59', '#ffd93b'], [209.5, 23, '#58a6ff', '#ff9cc6']]) { const p = grp(sc, x, 0, z), q = grp(p); add(q, cyl(.08, .08, 3.4), W, 0, 1.7); q.rotation.z = .12; for (let i = 0; i < 8; i++) add(q, G('para', () => new T.SphereGeometry(2.2, 6, 8, 0, Math.PI / 4, 0, Math.PI * .36)), mat(i % 2 ? W : c, { side: 2 }), 0, 1.5, 0, { r: [0, i * Math.PI / 4, 0] }); add(p, rbox(1.6, .1, 3, .04), f, 2.1, .1, .3); bake([p], stillMat); V.obs.push({ x, z, r: .4 }) } palm(sc, 216.5, 19.5, 1.3); palm(sc, 216, 5, 1.2); V.obs.push({ x: 216.5, z: 19.5, r: .6 });
    const s = grp(sc, 200.4, 0, 12); for (const q of [-1, 1]) add(s, cyl(.12, .14, 2.6), '#a06a43', q * 1.2, 1.3); bake([s], stillMat); sign(s, '바닷가', '#3f9df5', 3, 0, 2.5, .1); V.obs.push({ x: 200.4, z: 12, w: 1.6, d: .3 }); const a = V.act(g, '바닷가', ...SNP.swim, 1.4, () => openSwim(), 4.4); a.v = '물놀이 하기';
  });
}
share({ snTape, snPal, snRun, snCard, snOk, snBar, snParty, snKid, snOpen, snBusy, SNPAL, PZT, ICF, ICT });
})();
