// 인형 뽑기: 키즈카페(cafe.js) 안에 있는 커다란 뽑기 기계. 화면을 밀어 집게를 움직이고, 빨간 단추로 내려서 바로 그 인형을 집어 온다
/* 인형은 pay.js의 FIG.k에 들어가서, 뽑기 기계 장난감처럼 S.pay.fig에 몇 개 뽑았는지 쌓이고 집과 장식장에도 저절로 놓을 수 있다(toys.js). DOLLS는 뒤에만 더한다.
   별 세 개를 내면 하나 뽑을 때까지 몇 번이든 다시 할 수 있다(S.pay.claw). 놓칠 때마다 집게가 조금씩 더 잘 집는다. 한 번 뽑은 인형은 기계 안에서 금색으로 바뀐다 */
(() => {
const B = (r, q = 18) => ball(r, q);
// 인형 몸: 앉아 있는 봉제 인형. 앞이 +z, 키 2.3쯤
function doll(c, c2, more) {
  const g = grp(); add(g, B(.64), c, 0, .7, 0, { s: [1, 1.02, .9] }); add(g, B(.45), c2, 0, .68, .24, { s: [1, 1.05, .9] }); add(g, B(.66, 22), c, 0, 1.66, .02, { s: [1.06, .96, .96] });
  for (const s of [-1, 1]) { add(g, B(.27), c, s * .42, .28, .5, { s: [1, .95, 1.35] }); add(g, B(.17), c2, s * .43, .29, .78, { s: [1, 1, .4] }); add(g, B(.2), c, s * .62, .92, .2, { s: [.85, 1.45, .9], r: [-.5, 0, s * .5] }); add(g, B(.085), K, s * .25, 1.74, .6, { s: [1, 1.15, .6] }); add(g, B(.03), W, s * .25 + .025, 1.775, .655); add(g, B(.1), '#ff9d92', s * .45, 1.52, .5, { s: [1, .7, .4] }) }
  more(g, c, c2); return g;
}
const snout = (g, c, n = K, y = 1.52) => { add(g, B(.25), c, 0, y, .56, { s: [1.15, .85, .8] }); add(g, B(.085), n, 0, y + .1, .76, { s: [1.3, .9, .7] }) }, ears = (g, c, c2, r, x, y) => { for (const s of [-1, 1]) { add(g, B(r), c, s * x, y, 0, { s: [1, 1, .55] }); add(g, B(r * .6), c2, s * x, y, .09, { s: [1, 1, .5] }) } };
const bowT = (g, c) => { for (const s of [-1, 1]) add(g, B(.16), c, s * .17, 1.12, .52, { s: [1.2, .85, .5] }); add(g, B(.085), '#ffd93b', 0, 1.12, .6) }, cone = (r, h) => cyl(.02, r, h, 14);
const DOLLS = [
  ['곰 인형', () => doll('#c98a52', '#f6dfb8', (g, c, d) => { ears(g, c, d, .25, .5, 2.2); snout(g, d); bowT(g, '#ff5a48') })],
  ['토끼 인형', () => doll('#fff4f6', '#ffd3e0', (g, c, d) => { for (const s of [-1, 1]) { add(g, B(.2), c, s * .26, 2.55, 0, { s: [.9, 2.5, .6], r: [0, 0, -s * .14] }); add(g, B(.12), '#ffb3cc', s * .26, 2.55, .09, { s: [.9, 2.9, .5], r: [0, 0, -s * .14] }) } snout(g, '#ffffff', '#ff7a9c'); bowT(g, '#58a6ff') })],
  ['고양이 인형', () => doll('#ffb04d', '#fff1d6', (g, c, d) => { for (const s of [-1, 1]) { add(g, cone(.27, .5), c, s * .42, 2.28, 0, { r: [0, 0, -s * .32] }); add(g, cone(.15, .32), '#ff9cc6', s * .42, 2.26, .11, { r: [0, 0, -s * .32] }) } for (const x of [-.2, 0, .2]) add(g, B(.07), '#e07f2a', x, 2.2, .3, { s: [.8, 2.2, .8], r: [-.75, 0, 0] }); snout(g, d, '#ff7a9c'); bowT(g, '#3fae67') })],
  ['펭귄 인형', () => doll('#3d5a9e', '#ffffff', (g) => { add(g, B(.5), W, 0, 1.6, .26, { s: [1, .95, .75] }); for (const s of [-1, 1]) { add(g, B(.085), K, s * .22, 1.74, .63, { s: [1, 1.15, .6] }); add(g, B(.25), '#ff9a2e', s * .36, .14, .62, { s: [1, .5, 1.4] }) } add(g, B(.15), '#ff9a2e', 0, 1.55, .68, { s: [1.3, .7, 1.1] }); add(g, torus(.5, .12), '#ff5a48', 0, 1.14, .02, { r: [1.57, 0, 0] }); add(g, rbox(.2, .5, .12, .05), '#ff5a48', .25, .86, .56) })],
  ['돼지 인형', () => doll('#ffb0c8', '#ffd9e5', (g, c) => { for (const s of [-1, 1]) add(g, cone(.23, .36), '#ff8fb0', s * .4, 2.24, .12, { r: [.5, 0, -s * .5] }); add(g, cyl(.24, .24, .2, 20), '#ff8fb0', 0, 1.54, .66, { r: [1.57, 0, 0], s: [1.15, 1, .85] }); for (const s of [-1, 1]) add(g, B(.05), '#c9486e', s * .09, 1.54, .765); bowT(g, '#b98af0') })],
  ['병아리 인형', () => doll('#ffe04d', '#fff3b0', (g) => { add(g, B(.15), '#ff9a2e', 0, 1.56, .68, { s: [1.2, .75, 1.1] }); for (const s of [-1, 0, 1]) add(g, B(.1), '#ffc52e', s * .12, 2.34, 0, { s: [.7, 1.8, .7], r: [0, 0, -s * .5] }); for (const s of [-1, 1]) add(g, B(.24), '#ff9a2e', s * .36, .12, .62, { s: [1, .45, 1.4] }); bowT(g, '#ff7a59') })],
  ['판다 인형', () => doll('#ffffff', '#f3f3f7', (g) => { const k = '#3b3d4f'; ears(g, k, k, .25, .48, 2.18); for (const s of [-1, 1]) { add(g, B(.17), k, s * .26, 1.72, .5, { s: [1, 1.25, .6], r: [0, 0, s * .4] }); add(g, B(.07), W, s * .25, 1.75, .6); add(g, B(.045), K, s * .25, 1.75, .66); add(g, B(.285), k, s * .42, .28, .5, { s: [1, .95, 1.3] }); add(g, B(.215), k, s * .62, .92, .2, { s: [.9, 1.45, .95], r: [-.5, 0, s * .5] }) } snout(g, W); bowT(g, '#5ccf76') })],
  ['코끼리 인형', () => doll('#9fb8e0', '#dbe7fb', (g, c) => { for (const s of [-1, 1]) { add(g, B(.42), c, s * .8, 1.74, -.05, { s: [1, 1.1, .35] }); add(g, B(.28), '#ffc2d6', s * .8, 1.74, .06, { s: [1, 1.1, .3] }) } add(g, tube([[0, 1.55, .55], [0, 1.36, .84], [0, 1.14, .88], [0, 1.1, 1.1]], [.18, .15, .13, .14], 14, 12), c); bowT(g, '#ffb01f') })],
  ['사자 인형', () => doll('#ffc861', '#fff0cc', (g, c, d) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(g, B(.25, 14), i % 2 ? '#e8762c' : '#f08a3a', Math.sin(a) * .68, 1.66 + Math.cos(a) * .66, -.12) } ears(g, c, d, .18, .44, 2.16); snout(g, d); bowT(g, '#ff5a80') })],
  ['개구리 인형', () => doll('#6fd06a', '#dff7c4', (g, c) => { for (const s of [-1, 1]) { add(g, B(.25), c, s * .36, 2.2, .14); add(g, B(.17), W, s * .36, 2.24, .28); add(g, B(.1), K, s * .36, 2.24, .41) } add(g, tube([[-.3, 1.52, .58], [-.14, 1.43, .67], [.14, 1.43, .67], [.3, 1.52, .58]], [.028, .03, .03, .028], 14, 8), '#2f8a46'); bowT(g, '#58a6ff') })]
];
FIG.k = DOLLS; S.pay.claw = S.pay.claw || 0;
const PRICE = 3, HX = 2.5, HZ = 1.55, FY = 1.55, TOP = 5.15, CHX = -1.85, CHZ = .95; // 기계 안 너비와 깊이의 반, 바닥과 천장 높이, 나오는 구멍
const SPOTS = [[-1.75, -.9], [-.58, -.9], [.58, -.9], [1.75, -.9], [-.62, .05], [.58, .05], [1.75, .05], [-.58, .98], [.62, .98], [1.78, .98]], DS = .5;
const dollG = (i, gold) => { const g = grp(), m = new T.Mesh(liteG('k', i, .06), gold ? toyMats.gold : toyMats.plain); m.castShadow = m.receiveShadow = true; g.add(m); return g };

/* 기계 하나. at은 놓인 자리. 놀이(cafe.js)가 on으로 시작하고 매 장면 step을 부른다 */
function clawM(par, X, Z) {
  const g = grp(par, X, 0, Z), o = { g, X, Z, ph: '', fails: 0 }, s = grp(g), P1 = '#ff6fa3', P2 = '#7c6bf0'; let cx = 0, cz = .2, y = TOP - .75, open = 1, t = 0, hold = null, won = null, got = null, hint = 0, sway = 0, sv = 0, mot = 0, on = null, last = -1;
  // 몸통, 기둥, 지붕, 간판 전구, 조작대
  add(s, rbox(5.6, 1.5, 3.7, .18), P1, 0, .75); add(s, rbox(5.7, .18, 3.8, .08), W, 0, 1.47); add(s, rbox(5.3, .3, 3.5, .1), '#5b4bc4', 0, .1); for (const a of [-1, 1]) for (const b of [-1, 1]) add(s, rbox(.26, 4, .26, .08), P2, a * 2.62, 3.4, b * 1.68); add(s, rbox(5.6, 3.6, .14, .05), '#ffe3f0', 0, 3.3, -1.68); add(s, rbox(5.8, 1.05, 3.9, .22), P2, 0, 5.75); add(s, rbox(5.9, .16, 4, .07), '#ffd93b', 0, 5.28);
  for (let i = 0; i < 5; i++) { const q = grp(s, -2 + i, 3.9 + i % 2 * .7, -1.58); add(q, starGeo(.24, .05), '#ffd93b', 0, 0, 0, { r: [0, 1.57, 0], flat: 1 }) } add(s, rbox(5, .1, 3.1, .04), '#fff6d8', 0, FY - .02, 0); for (const [x, z, w, d] of [[CHX + .62, CHZ + .05, .07, 1.35], [CHX, CHZ - .62, 1.3, .07]]) add(s, rbox(w, .8, d, .03), '#ffd93b', x, FY + .38, z); add(s, rbox(1.16, .06, 1.16, .03), '#3b2f6b', CHX, FY + .03, CHZ);
  add(s, rbox(1.35, .95, .2, .12), '#3b2f6b', CHX, .68, 1.84); add(s, rbox(1.6, .14, .5, .05), W, CHX, .2, 1.98); add(s, rbox(2.5, .34, .95, .12), '#ffd93b', .95, 1.36, 2.1, { r: [.22, 0, 0] }); add(s, cyl(.5, .6, .14, 26), W, 1.6, 1.52, 2.12, { r: [.22, 0, 0] }); sign(g, '인형 뽑기', '#ff4f8b', 3.3, 0, 5.78, 2); bake([s]);
  const stick = grp(g, .5, 1.5, 2.12); add(stick, cyl(.07, .07, .5, 12), '#5b6180', 0, .25); add(stick, B(.2), '#ff4b3e', 0, .56); const btn = add(g, cyl(.38, .42, .2, 26), glow('#ff3b30', .45), 1.6, 1.64, 2.12, { r: [.22, 0, 0] });
  const lampOn = glow('#fff2a0', 1), lampOff = mat('#e8a23a'), lamps = Array.from({ length: 12 }, (_, i) => add(g, B(.1, 10), lampOff, -2.6 + i * .473, 5.28, 2.02, { flat: 1 }));
  const gl2 = mat('#d8f3ff', { transparent: true, opacity: .13, roughness: .05, depthWrite: false }); for (const [w, d, x, z] of [[5, .05, 0, 1.72], [.05, 3.2, 2.66, 0], [.05, 3.2, -2.66, 0]]) { const q = add(g, rbox(w, 3.7, d, .02), gl2, x, 3.4, z, { flat: 1 }); q.castShadow = q.receiveShadow = false; q.raycast = () => { } }
  const flap = grp(g, CHX, 1.1, 1.96); add(flap, rbox(1.16, .78, .06, .05), mat('#bfe9ff', { transparent: true, opacity: .55 }), 0, -.4, 0, { flat: 1 });
  // 집게: 천장의 대들보, 줄, 손가락 셋
  const bar = grp(g, 0, TOP - .05, 0), cart = grp(g), rope = add(g, cyl(.035, .035, 1, 8), '#8b93b8'), head = grp(g), fing = []; add(bar, rbox(5, .12, .16, .04), '#c9cfe6'); add(cart, rbox(.62, .22, .62, .08), '#8b93b8'); bake([bar]); bake([cart]);
  const iron = mat('#dfe4f5', { metalness: .45, roughness: .3 }); add(head, cyl(.2, .26, .3, 20), '#ff4b3e', 0, .12); add(head, B(.2), iron, 0, -.05); for (let i = 0; i < 3; i++) { const a = grp(head), f = grp(a, 0, -.06, .16); a.rotation.y = i * 2.094 + .52; add(f, tube([[0, 0, 0], [0, -.2, .3], [0, -.52, .36], [0, -.78, .1]], [.06, .06, .055, .04], 14, 8), iron); fing.push(f) }
  // 집게가 내려갈 자리: 비치는 빛기둥과 그 밑의 동그라미
  const beam = add(g, cyl(.16, .34, 1, 20), mat('#fff3a0', { transparent: true, opacity: .3, depthWrite: false, emissive: '#ffe27a', emissiveIntensity: .8 }), 0, 0, 0, { flat: 1 }); beam.castShadow = beam.receiveShadow = false; beam.raycast = () => { };
  const L = SPOTS.map(([x, z], n) => ({ n, x, z, i: -1, g: null, r: [0, .25, -.3, .12, .2, -.15, -.35, .1, -.2, .3][n] }));
  const set = q => { q.g?.removeFromParent(); q.gold = (S.pay.fig['k' + q.i] || 0) > 0; q.g = dollG(q.i, q.gold); q.g.scale.setScalar(DS); q.g.position.set(q.x, FY, q.z); q.g.rotation.y = q.r; q.g.userData.cw = q; q.w = 0; g.add(q.g) }, stock = () => { const l = DOLLS.map((_, i) => i).sort((a, b) => (a * 7 + 3) % 10 - (b * 7 + 3) % 10); L.forEach((q, n) => { q.i = l[n % l.length]; set(q) }) };
  const under = () => { let b = null, d = 9; for (const q of L) if (q.g) { const e = Math.hypot(q.x - cx, q.z - cz); if (e < d) { d = e; b = q } } return [b, d] }, reach = () => Math.min(.85, .4 + o.fails * .15), hY = q => FY + 2 * DS * .86;
  const say1 = (a, s) => { hint = 0; talk(a, false, s ?? a) };
  o.price = PRICE; o.ready = () => S.pay.claw > 0;
  o.on = h => { on = h; hint = 0; o.fails = 0; cx = .1; cz = .3; if (o.ready()) go(); else { o.ph = 'pay'; say1('별 세 개를 넣으면 시작해!') } };
  o.off = () => { on = null; o.ph = ''; if (hold) { set(hold); hold = null } if (got) { got.removeFromParent(); got = null } head.rotation.set(0, 0, 0) };
  const go = () => { o.ph = 'move'; open = 1; on?.bar(); say1('손가락으로 밀어서 집게를 움직여 봐!') };
  o.coin = () => { if (o.ph !== 'pay' && o.ph !== 'end') return; if (S.stars < PRICE) { snd.no(); return say1('별이 모자라! 별을 더 모아서 오자!') } if (got) { got.removeFromParent(); got = null; on.give(null) } o.ph = 'x'; on.bar(); const v = [X + .5, 1.6, Z + 2.2]; pay(PRICE, v, () => { if (on) go() }); S.pay.claw = 1; save('pay', S.pay) };
  o.drop = () => { if (o.ph !== 'move') return false; o.ph = 'down'; t = 0; hint = 0; snd.tap(); jelly(btn); on.bar(); tone(520, 180, 0, .7, 'sawtooth', .05); return true };
  const win = () => { const q = won, n = S.pay.fig['k' + q.i] = (S.pay.fig['k' + q.i] || 0) + 1; S.pay.claw = 0; save('pay', S.pay); o.fails = 0; o.ph = 'show'; t = 0; snd.yay(); got = dollG(q.i, n > 1); got.scale.setScalar(.62); par.add(got); got.p0 = [X + CHX, .7, Z + 2.2]; burst(par, X + CHX, 1.3, Z + 2.4, undefined, 30, 6); const nm = DOLLS[q.i][0]; talk(n === 2 ? `반짝반짝 황금 ${nm}!` : nm + '! 내가 뽑았다!'); won = null; q.back = 2.4 };
  o.tap = find2 => { const q = find2(L.filter(q => q.g).map(q => q.g), 'cw'); if (!q) return false; q.w = 1; snd.tap(); say((q.gold ? '황금 ' : '') + DOLLS[q.i][0] + '!'); return true };
  o.step = (dt, jx, jz) => {
    const v = Math.hypot(jx, jz), mv = o.ph === 'move' && v > .05; lamps.forEach((l, i) => { l.material = (on ? (now * 7 + i | 0) % 3 === 0 : (now * 1.5 + i | 0) % 4 === 0) ? lampOn : lampOff });
    if (!L[0].g) stock(); for (const q of L) { if (q.back > 0 && (q.back -= dt) <= 0) { set(q); q.pop = 1 } if (!q.g || q === hold) continue; q.w = Math.max(0, q.w - dt); q.pop = Math.max(0, (q.pop || 0) - dt * 2); q.g.rotation.z = Math.sin(now * 13) * q.w * .22; q.g.scale.setScalar(DS * (1 - q.pop)) }
    let ty = TOP - .75; const [u, d] = under(), hit = u && d < .6;
    if (o.ph === 'move') { if (mv) { cx = clamp(cx + jx * 2.5 * dt, -1.95, 1.95); cz = clamp(cz + jz * 2.1 * dt, -1.05, 1.1); hint = 0; if ((mot -= dt) < 0) { mot = .12; tone(150, 165, 0, .1, 'sawtooth', .018) } } else hint += dt; if (hit && u.n !== last) { last = u.n; u.w = .35; tone(700, 900, 0, .07, 'sine', .07) } if (!hit) last = -1; if (hint > 9) { hint = 0; say1(hit ? '빨간 단추를 눌러서 집게를 내려 봐!' : '인형 위로 집게를 움직여 봐!') } }
    stick.rotation.set(mv ? jz * .45 : 0, 0, mv ? -jx * .45 : 0);
    if (o.ph === 'down') { ty = (u && d < .85 ? hY(u) : FY + .4) + .42; if (y - ty < .03) { o.ph = 'grip'; t = 0; noise(0, .08, 900, .14) } }
    if (o.ph === 'grip') { ty = y; open = Math.max(0, open - dt * 2.6); if ((t += dt) > .55) { t = 0; o.ph = 'up'; if (u && d < reach()) { hold = u; grabFx(); say1('잡았다! 올라온다!', ''); hold.dx = (u.x - cx) * .5; hold.dz = (u.z - cz) * .5 } else { o.fails++; if (u && d < .95) { u.w = 1.2; snd.no() } sv += .05; say1(d < .95 ? '앗, 미끄러졌다! 한 번 더 해 보자!' : '앗, 아무것도 없네! 인형 위에서 눌러 보자!') } } }
    if (o.ph === 'up' && TOP - .75 - y < .05) { if (hold) { o.ph = 'carry'; t = 0 } else { o.ph = 'move'; open = 1; on?.bar() } }
    if (o.ph === 'carry') { const ex = CHX - cx, ez = CHZ - cz, e = Math.hypot(ex, ez), k = Math.min(e, 1.9 * dt); if (e > .02) { cx += ex / e * k; cz += ez / e * k; if ((mot -= dt) < 0) { mot = .12; tone(165, 180, 0, .1, 'sawtooth', .018) } } else if ((t += dt) > .45) { o.ph = 'fall'; t = 0; won = hold; hold = null; snd.whoosh() } }
    if (o.ph === 'fall') { open = Math.min(1, open + dt * 5); t += dt; const g1 = won.g; g1.position.y -= t * 9 * dt + .02; g1.rotation.x += dt * 2; if (g1.position.y < FY - .9) g1.visible = false; if (t > .95) { g1.removeFromParent(); won.g = null; flap.sw = 1; win() } }
    if (o.ph === 'show') { t += dt; const k = Math.min(1, t / .9), e = k * k * (3 - 2 * k), [a, b, c] = on.hand(); got.position.set(lerp(got.p0[0], a, e), lerp(got.p0[1], b, e) + Math.sin(k * 3.14) * 1.6, lerp(got.p0[2], c, e)); got.rotation.y = k < 1 ? e * 6.283 : Math.sin(now * 1.3) * .5; if (k >= 1 && !got.in) { got.in = 1; on.give(got); dropFx(got) } if (t > 3.4) { o.ph = 'end'; on.bar(); say1('집에 가면 인형을 놓을 수 있어!') } } else if (got) { const [a, b, c] = on.hand(); got.position.set(a, b, c); got.rotation.y = Math.sin(now * 1.3) * .5 }
    if (o.ph === 'pay' && (hint += dt) > 11) { hint = 0; say1('별 세 개를 넣으면 시작해!') }
    y += clamp(ty - y, -2.3 * dt, 1.9 * dt); // 줄이 길수록 조금씩 흔들린다
    sv += (-sway * 22 - sv * 2.2 + (mv ? -jx * 1.6 : o.ph === 'carry' ? 1.1 : 0)) * dt; sway += sv * dt; bar.position.z = cz; cart.position.set(cx, TOP - .18, cz); head.position.set(cx + sway * .5, y, cz); head.rotation.z = sway * .8; rope.position.set(cx + sway * .25, (TOP - .2 + y + .25) / 2, cz); rope.scale.y = Math.max(.05, TOP - .2 - y - .25); rope.rotation.z = sway * .5 / Math.max(.6, TOP - y); for (const f of fing) f.rotation.x = lerp(hold ? .12 : .3, -.42, open);
    if (hold) { hold.g.position.set(head.position.x + (hold.dx *= 1 - dt * 2), y - .42 - 2 * DS * .86, cz + (hold.dz *= 1 - dt * 2)); hold.g.rotation.set(0, hold.r + Math.sin(now * 1.5) * .2, sway * .9) }
    const low = hit ? hY(u) : FY + .05, hi = y - .9; beam.visible = o.ph === 'move' && hi > low; if (beam.visible) { beam.position.set(cx, (hi + low) / 2, cz); beam.scale.set(1, hi - low, 1) } flap.sw = Math.max(0, (flap.sw || 0) - dt * .8); flap.rotation.x = -Math.sin(flap.sw * 9) * flap.sw * .9;
  };
  o.how = () => o.ph === 'pay' || o.ph === 'end' ? [barBtn('.ok')] : o.ph === 'move' ? under()[1] < reach() ? [barBtn('.ok')] : (() => { const q = L.filter(q => q.g).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz))[0]; return q && [[X + cx, 3.2, Z + cz + 1.6], [X + q.x, 3.2 - (q.z - cz) * .6, Z + cz + 1.6]] })() : null;
  o.peek = () => ({ cx, cz, y, L, hold, fails: o.fails, set: (a, b) => { cx = a; cz = b } }); return o;
}
share({ clawM, DOLLS, clLines: () => [...DOLLS.flatMap(([n]) => [n + '! 내가 뽑았다!', `황금 ${n}!`]), ...['두', '세', '네'].map(n => `오리 ${n} 마리!`), ...[['모은 인형', DOLLS.length], ['숨은 오리', 5], ['풍선', 7]].flatMap(([t, n]) => Array.from({ length: n + 1 }, (_, i) => `${t} ${n}개 중에서 ${i}개`))] });
})();
