// 강아지 가구: 강아지 집, 방석, 배변판, 물그릇, 밥그릇. 집에 있는 강아지들이 스스로 와서 쓰고, 아이가 누르면 밥과 물을 담아 주거나 강아지를 부른다
/* 강아지(f)가 가구를 쓰는 동안 f.pt = { o: 가구, st: 0 걸어가기 1 올라가기 2 쓰기 3 내려오기, sp: 쓰기 전에 서는 자리, ... }.
   family.js가 집 안에서 pupStep(걸음), petRoom(부딪침), petPose(자세)를 부른다. 강아지 집(family.js의 dogHouse)이 아닌 곳이나 이층에는 강아지가 없으므로 가구만 반응한다.
   밥과 물의 양(o.lv), 배변판의 얼룩(o.pee)은 저장하지 않는다. 집에 들어오면 늘 가득 차 있고 깨끗하다 */
(() => {
share({ petUse, pupStep, petRoom, petPose, petOff });
const H2 = Math.PI / 2, CR = '#fff3dc', { face } = FKIT, flat = { flat: 1 }, FULL = 6;
const live = (g, x = 0, y = 0, z = 0) => { const q = grp(g, x, y, z); q.userData.live = 1; return q };
const bone = (g, c, x, y, z, s = 1, r = [0, 0, 0]) => { const q = grp(g, x, y, z); q.rotation.set(...r); q.scale.setScalar(s); add(q, rbox(.5, .15, .1, .05), c); for (const a of [-1, 1]) for (const b of [-1, 1]) add(q, ball(.12, 14), c, a * .27, b * .08, 0, { s: [1, 1, .55] }) };
const paw = (g, c, x, y, z, s = 1) => { const q = grp(g, x, y, z); q.scale.setScalar(s); add(q, cyl(.2, .2, .03, 22), c, 0, 0, .08, { s: [1.15, 1, .9], flat: 1 }); for (const [a, b] of [[-.24, -.1], [-.09, -.24], [.09, -.24], [.24, -.1]]) add(q, cyl(.08, .08, .03, 14), c, a, 0, b, flat) };
const PET = (k, n, r, verb, info, f) => NEWF(k, n, r, { k: 'pet', verb, ...info }, undefined, f);
PET('doghouse', '강아지 집', 1.35, '강아지 부르기', { c: 10, c2: '#ff7a59' }, (g, c) => {
  add(g, rbox(2.3, .16, 2.3, .06), '#b87c50', 0, .08); add(g, rbox(.14, 1.5, 2.05, .05), c, -1, .88); add(g, rbox(.14, 1.5, 2.05, .05), c, 1, .88); add(g, rbox(2.1, 1.5, .14, .05), c, 0, .88, -.97);
  const wall = (hole, z) => { const s = new T.Shape(); s.moveTo(-1.06, 0); s.lineTo(1.06, 0); s.lineTo(1.06, 1.5); s.lineTo(0, 2.42); s.lineTo(-1.06, 1.5); if (hole) { const h = new T.Path(); h.moveTo(-.72, .02); h.lineTo(-.72, .78); h.absarc(0, .78, .72, Math.PI, 0, true); h.lineTo(.72, .02); s.holes.push(h) } const q = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 24 }); add(g, q, c, 0, .14, z) }; wall(1, .93); wall(0, -1.06);
  for (const s of [-1, 1]) add(g, rbox(1.72, .16, 2.6, .07), '#ff7a59', s * .66, 2.12, 0, { r: [0, 0, -s * .715] }); add(g, cyl(.11, .11, 2.64, 14), '#ff7a59', 0, 2.68, 0, { r: [H2, 0, 0] }); add(g, torus(.74, .06, Math.PI), W, 0, .92, 1.06); for (const s of [-1, 1]) add(g, rbox(.12, .78, .12, .04), W, s * .74, .53, 1.06); bone(g, W, 0, 2.0, 1.1, .95);
  add(g, rbox(1.8, .1, 1.8, .05), '#8d6650', 0, .2, 0, flat);
});
PET('dogbed', '강아지 방석', 1, '강아지 부르기', { c: 5, c2: CR }, (g, c) => { add(g, torus(.78, .27), c, 0, .26, 0, { r: [H2, 0, 0], s: [1.1, 1, .95] }); add(g, cyl(.82, .86, .22, 36), CR, 0, .14, 0, { s: [1.1, 1, 1] }); paw(g, c, 0, .26, 0, 1.2); for (let i = 0; i < 8; i++) { const a = i * .785 + .39; add(g, ball(.06, 10), CR, Math.cos(a) * .86, .5, Math.sin(a) * .78, flat) } });
PET('peepad', '강아지 배변판', .85, '강아지 부르기', { c: 13, c2: '#f4f8ff' }, (g, c) => {
  add(g, rbox(1.7, .12, 1.4, .05), c, 0, .06); add(g, rbox(1.46, .06, 1.16, .02), '#f4f8ff', 0, .115, 0, flat); for (const [w, d, x, z] of [[1.7, .1, 0, .66], [1.7, .1, 0, -.66], [.1, 1.4, .81, 0], [.1, 1.4, -.81, 0]]) add(g, rbox(w, .2, d, .04), c, x, .11, z); for (let i = -3; i < 4; i++) for (let j = -2; j < 3; j++) add(g, cyl(.035, .035, .01, 8), '#cfdcee', i * .19, .15, j * .21, flat);
  const q = live(g, .05, .152, -.08); for (const [x, z, r] of [[0, 0, .26], [.2, .1, .18], [-.2, .06, .15], [.05, -.18, .15]]) add(q, cyl(r, r, .012, 24), '#ffe45c', x, 0, z, flat); q.visible = false; g.userData.pee = q;
});
const bowl = (g, c) => { add(g, cyl(.42, .56, .3, 34), c, 0, .15); add(g, torus(.42, .06), c, 0, .3, 0, { r: [H2, 0, 0] }); add(g, cyl(.38, .38, .02, 30), '#f2f5fb', 0, .296, 0, flat) };
PET('waterbowl', '강아지 물그릇', .6, '물 담아 주기', { c: 2, c2: CR }, (g, c) => { bowl(g, c); add(g, ball(.1, 14), CR, 0, .13, .5, { s: [1, 1.1, .45] }); add(g, cyl(.005, .07, .13, 12), CR, 0, .25, .475, { s: [1, 1, .5] }); const q = live(g, 0, .3, 0); add(q, cyl(.39, .39, .05, 30), mat('#6fcbff', { roughness: .12 }), 0, 0, 0, flat); add(q, ball(.07, 10), W, -.14, .03, -.1, { s: [1.5, .2, .8], flat: 1 }); g.userData.fills = q });
PET('foodbowl', '강아지 밥그릇', .6, '밥 담아 주기', { c: 8, c2: CR }, (g, c) => { bowl(g, c); bone(g, CR, 0, .16, .5, .62, [-.42, 0, 0]); const q = live(g, 0, .3, 0); for (let i = 0; i < 26; i++) { const a = i * 2.4, R = Math.sqrt(i / 26) * .34; add(q, ball(.075, 8), i % 3 ? '#b5743f' : '#d9964f', Math.cos(a) * R, .15 * (1 - R * 2.3), Math.sin(a) * R, { s: [1.1, .8, 1.1] }) } g.userData.fills = q });
/* ---------- 협탁: 침대 옆에 두고 작은 것을 올려놓는다 ---------- */
const knob = (g, x, y, z) => add(g, ball(.08, 14), '#ffc52e', x, y, z);
NEWF('nightstand', '협탁', .8, { k: 'drawer', c: 3, top: [1.25, .62, .5] }, undefined, (g, c) => { for (const x of [-.5, .5]) for (const z of [-.38, .38]) add(g, cyl(.07, .05, .3, 12), wood2, x, .15, z); add(g, rbox(1.3, .9, 1.05, .1), c, 0, .72); add(g, rbox(1.42, .12, 1.15, .05), wood, 0, 1.19); for (const y of [.52, .92]) { add(g, rbox(1.1, .34, .06, .04), CR, 0, y, .53); knob(g, 0, y, .6) } });
NEWF('roundstand', '동그란 협탁', .75, { k: 'drawer', c: 11, top: [1.23, .48, .48], say: '여기에 무엇을 올려놓을까?' }, { wood: 3, leaf: 2 }, (g, c) => { add(g, cyl(.68, .68, .12, 36), c, 0, 1.17); add(g, cyl(.52, .52, .08, 32), wood, 0, .42); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .52; add(g, cyl(.06, .05, 1.16, 12), wood2, Math.cos(a) * .48, .58, Math.sin(a) * .48, { r: [Math.sin(a) * -.07, 0, Math.cos(a) * .07] }) } for (const [q, y] of [['#ff7a9a', .5], ['#58a6ff', .6]]) add(g, rbox(.55, .1, .4, .03), q, 0, y, 0, { r: [0, y * 3, 0] }) });
NEWF('cloudstand', '구름 협탁', .8, { k: 'drawer', c: 13, top: [1.25, .55, .45] }, { cotton: 4, popcorn: 2 }, (g, c) => { for (const [x, y, z, r] of [[-.42, .36, .1, .36], [.42, .36, .1, .36], [0, .34, .3, .36], [0, .36, -.25, .4]]) add(g, ball(r, 22), W, x, y, z); add(g, rbox(1.05, .5, .85, .14), c, 0, .85); add(g, cyl(.66, .66, .12, 36), W, 0, 1.19, 0, { s: [1.05, 1, .85] }); add(g, rbox(.8, .28, .06, .04), CR, 0, .86, .43); knob(g, 0, .86, .5) });
NEWF('starstand', '별 협탁', .85, { k: 'drawer', c: 14, c2: '#ffe27a', top: [1.25, .5, .45] }, 40, (g, c) => { add(g, starGeo(.95, .1), c, 0, 1.18, 0, { r: [0, 0, H2] }); add(g, rbox(.85, .72, .75, .14), c, 0, .72); add(g, rbox(.66, .4, .06, .05), CR, 0, .72, .38); knob(g, 0, .72, .45); add(g, cyl(.5, .56, .14, 30), '#ffe27a', 0, .09); add(g, cyl(.2, .26, .3, 20), '#ffe27a', 0, .28); for (const s of [-1, 1]) add(g, starGeo(.15, .06), '#ffe27a', s * .44, .75, .1, flat) });

/* ---------- 강아지가 쓰는 법 ---------- */
// at: 가구 안에서 지내는 자리(없으면 가구 둘레에 선다), y: 그 높이, far: 둘레에 서는 거리, n: 함께 쓰는 수, d: 쓰는 시간, p: 자세, w: 스스로 고를 확률
const USE = {
  foodbowl: { far: 1.02, n: 3, d: [5, 7], p: 'eat', w: 3 }, waterbowl: { far: 1.02, n: 3, d: [4, 6], p: 'eat', w: 3 }, peepad: { at: 0, y: .14, far: 1.35, n: 1, d: [3.4, 3.8], p: 'pee', w: 1.2 },
  dogbed: { at: 0, y: .25, far: 1.45, n: 1, d: [16, 26], p: 'sleep', w: 3 }, doghouse: { at: .42, y: .2, far: 1.95, n: 1, d: [12, 20], p: 'lie', w: 3, front: 1 }
};
const here = () => PUPS.filter(f => f.k?.g.visible && f.k.g.parent === H.sc), users = o => PUPS.filter(f => f.pt?.o === o), lvOf = o => o.lv ??= FULL, isBowl = o => o.t === 'foodbowl' || o.t === 'waterbowl';
const clearAt = (x, z, no) => { const c = inHome(x, z, .75, .75, .75); return Math.hypot(c[0] - x, c[1] - z) < .03 && H.items.every(q => q === no || q.hang || q.y || !q.rad || Math.hypot(q.x - x, q.z - z) > q.rad * .72 + .3) };
// 강아지가 가구를 쓰려고 설 자리. 벽이나 다른 가구에 막히지 않은 쪽에서 가까운 곳을 고른다
function spotOf(f, o, u) {
  const R = u.far * SIZE[o.s] + (u.at == null && o.s ? 0 : .12), used = users(o).filter(q => q !== f).map(q => q.pt.sp); let b = null, bd = 1e9;
  for (let i = 0; i < (u.front ? 1 : 14); i++) { const a = o.r + i / 14 * 6.283, x = o.x + Math.sin(a) * R, z = o.z + Math.cos(a) * R; if (!clearAt(x, z, o) || !wallFree(o.x, o.z, x, z, H.segs?.[H.fl] || []) || used.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.05)) continue; const d = Math.hypot(f.x - x, f.z - z) + (u.front ? 0 : Math.hypot(P.x - x, P.z - z) < 1 ? 3 : 0); if (d < bd) { bd = d; b = [x, z] } } return b;
}
function send(f, o, call) { const u = USE[o.t], sp = spotOf(f, o, u); if (!sp) return false; if (f.pt) leave(f); f.pt = { o, u, sp, st: 0, t: 0, n: 0, call, d: rnd(...u.d) }; f.hold = 0; f.hx = null; return true }
function leave(f) { const q = f.pt; f.pt = null; f.pw = rnd(7, 15); f.rest = .6; if (q?.st) { [f.x, f.z] = q.sp; f.hx = null } }
function petOff(f) { if (f.pt) leave(f) } // 아이가 강아지를 누르면 하던 일을 그만두고 아이를 본다
const free = o => users(o).length < USE[o.t].n && !(o.t === 'peepad' && o.pee);
let hintT = 0; const hint = t => { if (now < hintT || busy || CHAT.on || Math.hypot(P.x, P.z) > 1e3) return; hintT = now + 100; talk(t) };
// 한 걸음. 가구를 쓰고 있지 않으면 undefined를 돌려주어 family.js가 평소처럼 돌아다니게 한다
function pupStep(f, dt) {
  let q = f.pt; if (q && (edit || !H.items.includes(q.o))) { f.pt = q = null }
  if (!q) { if (edit || (f.pw = (f.pw ?? rnd(3, 9)) - dt) > 0) return; f.pw = rnd(4, 9); const l = H.items.filter(o => USE[o.t] && o !== f.last && free(o)); let r = Math.random() * l.reduce((n, o) => n + USE[o.t].w, 1); for (const o of l) if ((r -= USE[o.t].w) < 0) { send(f, o); f.last = o; break } return }
  const { o, u, sp } = q, k = SIZE[o.s]; q.t += dt;
  if (q.st === 0) { const [x, z] = gapWay(f.x, f.z, ...sp), last = x === sp[0] && z === sp[1], d = Math.hypot(sp[0] - f.x, sp[1] - f.z); if (d < .3 || (last && d < .7 && q.t > 6)) { q.st = u.at == null ? 2 : 1; q.t = 0; q.from = [f.x, f.z]; return 0 } if (q.t > 16) { f.pt = null; return 0 } return Math.max(.4, stepTo(f, x, z, f.v * (q.call ? 1.5 : 1), dt)) }
  const inn = u.at == null ? sp : [o.x + Math.sin(o.r) * u.at * k, o.z + Math.cos(o.r) * u.at * k], turn = (h, v = 9) => f.h += angle(h - f.h) * Math.min(1, dt * v);
  if (q.st === 1) { const deep = u.front ? [o.x - Math.sin(o.r) * .15 * k, o.z - Math.cos(o.r) * .15 * k] : inn, e = Math.min(1, q.t / (u.front ? 1.1 : .55)), a = e; turn(Math.atan2(o.x - sp[0], o.z - sp[1]), 14); f.x = lerp(q.from[0], deep[0], a); f.z = lerp(q.from[1], deep[1], a); f.y = u.y * k * Math.min(1, e * 2) + (u.front ? 0 : Math.sin(e * 3.14) * .3); if (e === 1) { q.st = 2; q.t = 0; q.from = [f.x, f.z] } return 1.6 }
  if (q.st === 2) {
    if (u.at == null) turn(Math.atan2(o.x - f.x, o.z - f.z)); else { f.y = u.y * k; const e = Math.min(1, q.t / .8); f.x = lerp(q.from[0], inn[0], e); f.z = lerp(q.from[1], inn[1], e); if (o.t !== 'peepad') turn(o.r, 5) }
    if (isBowl(o) && !lvOf(o)) { q.p = 'sit'; if (!q.n) { q.n = 1; turn(Math.atan2(P.x - f.x, P.z - f.z)); if (Math.hypot(P.x - f.x, P.z - f.z) < 14) { bark(f.pitch); hint(o.t === 'foodbowl' ? '강아지가 배고픈가 봐! 밥그릇을 눌러 보자!' : '강아지가 목마른가 봐! 물그릇을 눌러 보자!') } } if (q.t > 5) leave(f); return 0 }
    q.p = u.p; if (q.t < .5) return 0; const b = Math.floor(q.t / .55), near = Math.hypot(P.x - f.x, P.z - f.z) < 10;
    if (b !== q.b) { q.b = b; if (isBowl(o)) { burst(H.sc, o.x, .45, o.z, o.t === 'foodbowl' ? ['#b5743f', '#d9964f'] : ['#8fd6ff', '#fff'], 2, 1.5, 1); if (near) noise(0, .05, o.t === 'foodbowl' ? 2400 : 900, .05) } if (o.t === 'dogbed' && b % 5 === 3) burst(H.sc, f.x, 1.1, f.z, ['#cfe0ff'], 2, 1, 1) }
    if (o.t === 'peepad' && q.t > 1.6 && !q.did) { q.did = o.pee = 1; if (near) tone(900, 1300, 0, .25, 'sine', .05) }
    if (q.t > q.d) { q.t = 0; f.k.happy = 1.6; if (isBowl(o)) { o.lv = Math.max(0, lvOf(o) - 1); bark(f.pitch); leave(f) } else { q.st = 3; q.from = [f.x, f.z]; if (o.t === 'peepad') hint('쉬했다! 배변판을 눌러서 치워 주자!') } } return 0;
  }
  const e = Math.min(1, q.t / .7); q.p = null; turn(Math.atan2(sp[0] - o.x, sp[1] - o.z), 12); f.x = lerp(q.from[0], sp[0], e); f.z = lerp(q.from[1], sp[1], e); f.y = u.y * k * (1 - e); if (e === 1) leave(f); return 1.6;
}
// 가구를 쓰러 가는 강아지의 부딪침: 쓰려는 가구는 지나치고 나머지는 비켜 간다. 평소보다 벽 가까이까지 간다
function petRoom(f) { const q = f.pt; if (!q) return false; if (q.st) return true; for (const o of H.items) { const r = o.rad * .72; if (o === q.o || !r || o.y || o.hang) continue; const dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz) || .01; if (d < r + .28) { f.x = o.x + dx / d * (r + .28); f.z = o.z + dz / d * (r + .28) } } gapStop(f, .35); [f.x, f.z] = inHome(f.x, f.z, .7, .7, .7); return true }
// 자세: 걷기(dogStep)가 끝난 다음에 덧입힌다
function petPose(f, dt) {
  const k = f.k, p = f.pt?.p, b = k.b, h = k.head, w = f.pp ??= { eat: 0, low: 0, pee: 0, sit: 0 }; if (!p && !w.on) { f.y = f.pt ? f.y || 0 : 0; return } k.h0 ??= [h.position.y, h.position.z]; w.on = 0; for (const [n, v] of [['eat', p === 'eat'], ['low', p === 'sleep' || p === 'lie'], ['pee', p === 'pee'], ['sit', p === 'sit']]) { w[n] += ((v ? 1 : 0) - w[n]) * Math.min(1, dt * 7); if (w[n] > .01) w.on = 1; else w[n] = 0 }
  h.position.y = k.h0[0] - w.eat * .4 - w.low * .1; h.position.z = k.h0[1] + w.eat * .1 + w.low * .04; h.rotation.x += w.eat * (.55 + Math.sin(now * 12 + f.i) * .16) + (p === 'sleep' ? w.low * .35 : 0) - w.sit * .3; b.rotation.x = w.eat * .1 - (w.pee + w.sit) * .3; b.position.y -= w.low * .27 + (w.pee + w.sit) * .08; for (const l of k.legs) l.scale.y = 1 - w.low * .6; if (p === 'sleep') { h.rotation.z = .12; for (const e of k.eyes) e.scale.y = .12 } if (!f.pt) f.y = 0;
}
// 밥과 물이 줄어든 만큼, 배변판의 얼룩을 그린다
function petShow() { for (const o of H.items || []) { const d = o.m.userData; if (d.fills) { const v = lvOf(o) / FULL; d.fills.visible = v > 0; d.fills.scale.set(.75 + v * .25, .4 + v * .6, .75 + v * .25); d.fills.position.y = .22 + v * .08 } else if (d.pee) d.pee.visible = !!o.pee } }

/* ---------- 아이가 누르면 ---------- */
function petUse(o) {
  const l = here().filter(f => f.pt?.o !== o).sort((a, b) => !!a.pt - !!b.pt || Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z)), any = here().length, on = users(o).filter(f => f.pt.st); P.h = Math.atan2(o.x - P.x, o.z - P.z); hop(o); snd.tap();
  const call = n => { let c = 0; for (const f of l) { if (c >= n) break; if (!free(o) || !send(f, o, 1)) continue; c++; f.k.happy = .8; setTimeout(() => bark(f.pitch), c * 260) } return c };
  if (isBowl(o)) {
    const food = o.t === 'foodbowl', v0 = lvOf(o) / FULL; let d = null;
    return pourPlay({ n: food ? '강아지 밥 주기' : '강아지 물 주기', ask: food ? '사료를 들고 밥그릇에 부어 줘!' : '물뿌리개를 들고 물그릇에 부어 줘!', food, mk: () => { const g = makeFurn(o.t, FCOL[o.c]); d = g.userData.fills; return sized(g, 2.6, 0) }, top: 1, text: food ? '밥이 가득!' : '물이 가득!',
      fill: k => { if (!d) return; const v = Math.max(k, v0 * .6); d.visible = v > 0; d.scale.set(.75 + v * .25, .4 + v * .6, .75 + v * .25); d.position.y = .22 + v * .08 }, then: () => { o.lv = FULL; kid.pose = 'stand'; cheer(1.4); snd.star(); const c = call(3) || users(o).length; talk(food ? c ? '밥을 담았다! 강아지들아, 맛있게 먹어!' : '밥을 담았다! 강아지가 오면 좋아하겠다!' : c ? '시원한 물을 담았다! 강아지들아, 물 마시자!' : '물을 담았다! 강아지가 오면 좋아하겠다!') } });
  }
  if (o.t === 'peepad') { if (o.pee) { kid.pose = 'work'; return chain([.9, () => { }], [.01, () => { o.pee = 0; kid.pose = 'stand'; cheer(1.6); snd.star(); burst(H.sc, o.x, .6, o.z, ['#fff', '#bfe9ff', '#ffd93b'], 18, 3); talk('깨끗하게 치웠다! 강아지가 좋아해!') }]) } return talk(on.length || call(1) ? '강아지 화장실이야! 쉬하러 올까?' : '여기는 강아지 화장실이야!') }
  if (o.t === 'dogbed') { if (on.length) return talk('쉿! 강아지가 자고 있어!'); return talk(call(1) ? '강아지야, 방석에서 쉬자!' : '폭신폭신한 강아지 방석이야!') }
  if (on.length) { const f = on[0]; f.k.happy = 1; bark(f.pitch); cheer(1.4); return talk('까꿍! 강아지가 집 안에 있네!') }
  if (!any) return talk('강아지가 사는 집이야!'); if (!call(1)) return talk('집 앞을 비워 주면 강아지가 들어갈 수 있어!'); talk('강아지야, 집에 들어가 보자!');
  const a = o.r + .95, R = o.rad + 1.1, [x, z] = inHome(o.x + Math.sin(a) * R, o.z + Math.cos(a) * R, .8, 1, 1), s = [P.x, P.z]; chain([.5, e => { P.x = lerp(s[0], x, e); P.z = lerp(s[1], z, e); P.h = Math.atan2(o.x - P.x, o.z + .8 - P.z); kid.g.rotation.y = P.h }]); // 문 앞을 비켜 준다
}
share({ petShow });
})();
