// 꽃 따기와 꽃병: 마을에 핀 꽃을 손으로 따서 가방에 넣고, 집에 있는 꽃병에 직접 꽂는다. 꽂은 꽃은 집에 그대로 있고 놀러 온 친구에게도 보인다
(() => {
share({ flowerInit, flowerGet, openVase, vaseFill, vaseBack });
/* 모은 꽃은 S.nt.fl(꽃 글자: 개수)에 넣는다. 꽃병에 꽂은 꽃은 집의 그 가구에 d 글자로 적는다(예: 'tdd'는 튤립 하나와 데이지 둘). 글자의 뜻을 바꾸지 말고 새 꽃은 새 글자로 더한다 */
const G1 = '#3fae67', G2 = '#4cbb5f', stem = (g, h = 1) => { add(g, cyl(.035, .042, h, 8), G1, 0, h / 2); for (const [s, y] of [[-1, .34], [1, .5]]) add(g, ball(.17, 10), G2, s * .13, y * h, 0, { s: [1.15, .25, .55], r: [0, 0, s * .7] }) };
const ring = (g, n, R, r, c, y, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (o.a || 0); add(g, ball(r, 12), c, Math.cos(a) * R, y, Math.sin(a) * R, { s: o.s || [1.3, .4, .8], r: [0, -a, o.up || .25] }) } };
// 꽃: [이름, 가방 바탕색, 모양]. 줄기 맨 아래가 0이고 키는 1쯤
const FLW = {
  t: ['튤립', '#ffd9e4', g => { stem(g); for (let i = 0; i < 4; i++) add(g, ball(.17, 12), i % 2 ? '#ff5a80' : '#ff7a9a', Math.cos(i * 1.571) * .09, 1.12, Math.sin(i * 1.571) * .09, { s: [.85, 1.5, .85] }) }],
  d: ['데이지', '#e3f1ff', g => { stem(g); const q = grp(g, 0, 1.02, 0); q.rotation.x = .5; ring(q, 9, .2, .12, '#ffffff', 0); add(q, ball(.13, 12), '#ffc52e', 0, .06, 0, { s: [1, .6, 1] }) }],
  m: ['민들레', '#fff3c4', g => { stem(g, .8); for (const [n, R, y, k] of [[11, .2, .84, .1], [8, .12, .92, .09], [1, 0, .97, .1]]) ring(g, n, R, k, n === 8 ? '#ffe04a' : '#ffc928', y, { s: [1.5, .5, .6], up: .4 }) }],
  c: ['코스모스', '#ffe1f4', g => { stem(g, 1.1); const q = grp(g, 0, 1.12, 0); q.rotation.x = .6; ring(q, 8, .23, .15, '#ff8fd0', 0, { s: [1.25, .25, .8] }); ring(q, 8, .1, .07, '#d9499c', .04); add(q, ball(.09, 10), '#ffd93b', 0, .07) }],
  r: ['장미', '#ffd9d2', g => { stem(g); add(g, ball(.2, 16), '#e8203c', 0, 1.1, 0, { s: [1, .95, 1] }); ring(g, 5, .13, .16, '#ff4b5e', 1.07, { s: [.75, 1, 1], up: 0 }); ring(g, 3, .07, .12, '#ff7a86', 1.2, { s: [.7, 1, 1], up: 0, a: .5 }); ring(g, 5, .13, .08, G1, .93, { up: -.3 }) }],
  l: ['라벤더', '#e9dcff', g => { for (const [x, h, z] of [[0, 1, 0], [-.13, .82, .05], [.13, .86, .03]]) { add(g, cyl(.022, .028, h * .7, 6), G1, x * .7, h * .35, z); for (let i = 0; i < 6; i++) add(g, ball(.085 - i * .008, 8), i % 2 ? '#9a6bea' : '#b98af0', x, h * .66 + i * .09, z, { s: [1.25, .8, 1.25] }) } }],
  s: ['해바라기', '#ffeeb0', g => { stem(g, 1.15); const q = grp(g, 0, 1.25, .04); q.rotation.x = 1.05; ring(q, 13, .27, .13, '#ffc928', 0, { s: [1.5, .3, .7], up: .12 }); add(q, ball(.2, 16), '#7a4a2c', 0, .05, 0, { s: [1, .45, 1] }) }],
  b: ['초롱꽃', '#dbe6ff', g => { add(g, tube([[0, 0, 0], [0, .6, 0], [.06, .98, 0], [.24, 1.08, 0]], [.04, .035, .03, .02], 14, 8), G1); add(g, ball(.17, 10), G2, -.13, .3, 0, { s: [1.15, .25, .55], r: [0, 0, -.7] }); for (const [x, y, k] of [[.27, .95, 1], [.07, .78, .85], [-.1, .9, .75]]) { add(g, cyl(.05 * k, .15 * k, .2 * k, 12), '#7f9bff', x, y, 0); add(g, ball(.055 * k, 8), '#fff3b8', x, y - .11 * k, 0) } }]
};
// 마을마다 피는 꽃
const WHERE = { main: 'tdmcb', rain: 'rctdb', sun: 'slmd', dino: 'mbd', park: 'trc' }, BAGK = Object.keys(FLW);
const PROTO = {}, flM = k => (PROTO[k] ??= (() => { const g = mk(FLW[k][2]); bake([g]); return g })()).clone(), flPic = k => thumb('fl' + k, () => flM(k)), flN = k => S.nt.fl[k] || 0, flAll = () => BAGK.reduce((n, k) => n + flN(k), 0);
S.nt.fl = S.nt.fl || {};

/* ---------- 마을에 핀 꽃 ---------- */
const WF = []; let wt = 1, got = 0;
const okAt = (x, z) => { const t = townAt(x, z); if (t !== townAt(P.x, P.z) || onPu(x, z) || !ntClear(x, z, 1.5)) return false; if (t === 'rain' || t === 'sun') { const c = t === 'rain' ? [N2.x, N2.z, N2.r - 6] : [160, 12, 54]; return Math.hypot(x - c[0], z - c[1]) < c[2] && !onRoad(t, x, z, 6.5) } if (t === 'park') return Math.hypot(x + 178, z) < 40; return Math.hypot(x, z) < 56 && !ntRoad(x, z) };
function bloomAt(x, z, k) { const g = grp(V.sc, x, 0, z), m = flM(k); m.scale.setScalar(1.25); g.add(m); const f = { k, g, m, x, z, t: rnd(0, 6), up: 0 }; f.a = V.act(g, FLW[k][0], x, z, 1.2, () => pluck(f), 2); f.a.v = '꽃 따기'; f.a.calm = 1; f.a.small = 2; WF.push(f); return f }
function gone(f) { V.sc.remove(f.g); WF.splice(WF.indexOf(f), 1); const i = V.acts.indexOf(f.a), j = V.picks.indexOf(f.g); if (i >= 0) V.acts.splice(i, 1); if (j >= 0) V.picks.splice(j, 1) }
function sprout(r0 = 6, r1 = 20) { const l = WHERE[townAt(P.x, P.z)] || WHERE.main; for (let n = 0; n < 14; n++) { const a = rnd(0, 6.283), r = rnd(r0, r1), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; if (okAt(x, z) && !WF.some(f => Math.hypot(f.x - x, f.z - z) < 3)) return bloomAt(x, z, l[Math.random() * l.length | 0]) } return null }
function wildStep(dt) {
  const ok = started && mode === 'town' && !boatRide() && !atSea() && P.y < 2; if ((wt -= dt) < 0) { wt = 1.5; for (const f of [...WF]) if (!f.held && Math.hypot(f.x - P.x, f.z - P.z) > 36) gone(f); if (ok && WF.length < 7) sprout() }
  for (const f of WF) { f.t += dt; f.up = Math.min(1, f.up + dt * 1.6); if (!f.held) { f.g.scale.setScalar(Math.max(.02, f.up)); f.m.rotation.z = Math.sin(f.t * 1.7) * .09 } }
}
function flowerGet(k) { if (!FLW[k]) return; S.nt.fl[k] = flN(k) + 1; ntSave() }
// 줄기를 잡고 쏙 뽑아서 손에 든다
function pluck(f) {
  if (f.held || busy) return; f.held = 1; opMark('flower'); P.h = Math.atan2(f.x - P.x, f.z - P.z); kid.pose = 'work'; snd.tap(); noise(0, .12, 1800, .1);
  chain([.8, e => { f.m.rotation.z = Math.sin(e * 24) * .25; f.m.scale.y = 1.25 + e * .25 }], [.01, () => {
    const k = f.k, n = FLW[k][0]; burst(V.sc, f.x, .5, f.z, ['#5ccf76', '#a5673f', '#fff'], 12, 3); gone(f); flowerGet(k); const h = grp(kid.b, .36, .95, .5), m = flM(k); m.scale.setScalar(.8); m.position.y = -.25; h.add(m); kid.pose = 'stand'; cheer(1.4); snd.star(); starBit(); bagFly(flPic(k), [f.x, .8, f.z]); setTimeout(() => h.removeFromParent(), 2600);
    talk(got++ % 3 ? `${n}! 예쁜 꽃을 땄다!` : '예쁜 꽃을 땄다! 집에 있는 꽃병에 꽂아 보자!') }]);
}

/* ---------- 꽃병 ---------- */
// 꽃병의 종류 정보 v = [입구 높이, 입구 반지름, 꽂을 수 있는 수]. 꽃은 글자 차례(꽂은 순서)대로 놓는다
function vaseFill(g, d, v) {
  g.userData.fl?.removeFromParent(); const q = g.userData.fl = grp(g), l = [...(d || '')].filter(k => FLW[k]).slice(0, v[2]), n = l.length, [y, r] = v;
  const wide = Math.min(.95, .3 * (n - 1)); // 꽂은 순서대로 왼쪽부터 부채처럼 편다. 하나면 한가운데에 똑바로 선다
  l.forEach((k, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, z = n > 3 ? i % 2 ? -1 : 1 : 0, s = grp(q, u * r * .6, y - .42, z * r * .25), m = flM(k); s.rotation.set(z * .1, 0, -u * wide); m.scale.setScalar(n > 5 ? .86 : n > 3 ? .9 : .95); if (k === 'b') m.position.x = -.1; s.add(m); s.userData.slot = i + 1 }); return q;
}
function vaseBack(o) { const v = prop(o.t).v; if (!v || !o.d) return; for (const k of o.d) flowerGet(k); o.d = '' } // 꽃병을 치우면 꽃은 가방으로 돌아간다
let vaseM = null;
function openVase(o) {
  const v = prop(o.t).v; if (!H.mine) { hop(o); snd.star(); cheer(1.5); return talk('꽃이 참 예쁘다!') } if (!flAll() && !o.d) { hop(o); snd.no(); return talk('꽃병이 비었어! 밖에 나가서 꽃을 따 오자!') }
  const m = cameFrom({ sc: new T.Scene(), cam: funCam(11.6, 5, 2.6, 12), lum: [2.3, 1.8, [4, 12, 11], 9] }, 0, 0, ''), sc = m.sc, SV = 2.1, TY = 1.28, top = TY + v[0] * SV; funRoom(sc, '#dff0e6', ['#dba877', 'wood'], '#f3faf5'); m.house = 1;
  add(sc, rbox(9, .35, 3, .1), '#c98f5e', 0, 1.1); for (const x of [-4, 4]) for (const z of [-1.1, 1.1]) add(sc, rbox(.35, 1, .35, .08), '#a5673f', x, .5, z); add(sc, cyl(1.5, 1.5, .05, 40), W, 0, TY - .01, 0, { flat: 1 });
  const vs = makeFurn(o.t, FCOL[o.c]), at = [o.x, o.z, o.fl], bag = grp(sc), glow1 = add(sc, torus(v[1] * SV + .25, .07), mat('#ffd93b', { emissive: '#ffc52e', emissiveIntensity: .9 }), 0, top, 0, { r: [1.571, 0, 0], flat: 1 }); vs.scale.setScalar(SV); vs.position.set(0, TY, 0); sc.add(vs); glow1.visible = false;
  let d = [...(o.d || '')].filter(k => FLW[k]).join('').slice(0, v[2]), hold = null, idle = 0, full = 0, fly = null; const SX = [1.9, -1.9, 2.8, -2.8, 3.7, -3.7, 2.35, -2.35];
  const pad = (g, h = 1.2) => { const b = add(g, rbox(.75, h, .75, .1), G('flpad', () => new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), 0, h / 2); b.castShadow = b.receiveShadow = false };
  const info = () => $('mini-info').textContent = `꽃꽂이 ${d.length} / ${v[2]}`, keep = () => { const q = H.all.find(q => q.t === o.t && q.x === at[0] && q.z === at[1] && q.fl === at[2]); if (q) { q.d = d; vaseFill(q.m, d, v); H.save() } };
  const show = () => { bag.clear(); BAGK.filter(flN).forEach((k, i) => { const g = grp(bag, SX[i], TY, i > 5 ? -.7 : .7); g.userData.k = k; for (let j = 0; j < Math.min(3, flN(k)); j++) { const f = flM(k); f.scale.setScalar(1.35); f.position.set((j - 1) * .17 * (j ? 1 : 0), 0, -j * .12); f.rotation.z = [0, .22, -.22][j]; g.add(f) } add(g, cyl(.3, .24, .42, 20), FLW[k][1], 0, .21); pad(g, 1.9) }); const q = vaseFill(vs, d, v); for (const s of q.children) pad(s); info() };
  const pickAt = l => { ray.setFromCamera(ptr, cam); let h = ray.intersectObjects(l, true)[0]?.object; while (h && !h.userData.k && !h.userData.slot) h = h.parent; return h?.userData };
  const grab = (k, from, x, y) => { const g = flM(k); g.scale.setScalar(1.7); sc.add(g); hold = { k, g, from, x0: x, y0: y, far: 0 }; grabFx(g); move() }, move = () => { const [x, y] = onPlane(.9); hold.g.position.set(x, Math.max(TY - .2, y - .9), .9); hold.far = Math.max(hold.far, Math.hypot(x - hold.x0, y - hold.y0)); glow1.visible = d.length < v[2] };
  const put = (k, g) => { sc.remove(g); d += k; keep(); show(); jelly(vs, .6); snd.star(); burst(sc, 0, top + 1, .8, ['#ff9cc6', '#ffd93b', '#fff'], 14, 4); if (d.length === v[2] && !full) { full = 1; snd.yay(); kid.pose = 'cheer'; kid.feel('joy', 3); for (let i = 0; i < 4; i++) setTimeout(() => MINI === m && burst(sc, rnd(-2.5, 2.5), rnd(3.5, 5), 1, undefined, 22, 5, 6), i * 300); talk('꽃병이 가득 찼다! 정말 예쁘다!') } else talk(`${FLW[k][0]}! 쏙 꽂았다!`) };
  const drop = () => { const q = hold; hold = null; glow1.visible = false; idle = 0; const p = q.g.position, hit = Math.hypot(p.x, p.y + .9 - top - .6) < 2 && Math.abs(p.x) < 1.5, tap = q.far < .45, room = d.length < v[2]; if (q.from === 'vase') { if (hit && !tap) return put(q.k, q.g); sc.remove(q.g); flowerGet(q.k); keep(); show(); snd.tap(); return say('꽃을 가방에 다시 넣었어!') } if (!hit && !tap) { sc.remove(q.g); flowerGet(q.k); show(); snd.no(); return } if (!room) { sc.remove(q.g); flowerGet(q.k); show(); snd.no(); return talk('꽃병이 꽉 찼어! 하나를 꺼내 볼까?') } tap ? fly = { ...q, t: 0, a: p.clone() } : put(q.k, q.g) };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, .5, 0); kid.pose = 'wave'; show(); full = d.length === v[2] ? 1 : 0; talk(flAll() ? '꽃을 끌어서 꽃병에 쏙 꽂아 보자!' : '꽃이 예쁘게 피었네! 밖에서 꽃을 더 따 오자!') };
  m.how = () => { const g = bag.children[0]; return g && !hold && !fly && d.length < v[2] ? [[g.position.x, TY + 1.5, .7], [0, top + .7, .7]] : null };
  m.down = () => { if (hold || fly) return; idle = 0; const q = pickAt([bag, vs]); if (!q) return; const [x, y] = onPlane(.9); if (q.k) { S.nt.fl[q.k]--; if (!S.nt.fl[q.k]) delete S.nt.fl[q.k]; ntSave(); const k = q.k; show(); grab(k, 'bag', x, y) } else if (q.slot) { const k = d[q.slot - 1]; d = d.slice(0, q.slot - 1) + d.slice(q.slot); show(); grab(k, 'vase', x, y) } };
  m.move = () => hold && move();
  m.step = dt => {
    const w = cam.aspect > 1; kid.g.position.set(w ? -5.5 : -3.3, 0, w ? .6 : 3); if (kid.pose === 'cheer' && full && (idle > 3)) kid.pose = 'wave'; if (hold && pid === null) drop(); if (glow1.visible) glow1.scale.setScalar(1 + Math.sin(now * 7) * .07);
    if (fly) { fly.t += dt * 1.8; const e = Math.min(1, fly.t); fly.g.position.set(lerp(fly.a.x, 0, e), lerp(fly.a.y, top - .3, e) + Math.sin(e * 3.14) * 1.1, lerp(.9, .2, e)); if (e >= 1) { const q = fly; fly = null; put(q.k, q.g) } } idle += dt; vaseSway(vs, now);
  };
  m.stop = () => { for (const q of [hold, fly]) if (q) { flowerGet(q.k); sc.remove(q.g) } hold = fly = null; keep(); vaseM = null }; m.peek = () => ({ d, top }); vaseM = m; openMini(m);
}
const vaseSway = (g, t) => { g.userData.fl?.children.forEach((s, i) => { if (s.children[0]) s.children[0].rotation.z = Math.sin(t * 1.4 + i) * .04 }) };

/* ---------- 꽃병 가구 ---------- */
const V3 = (y, r, n) => ({ k: 'vase', small: 1, v: [y, r, n] }), water = (g, y, r) => add(g, cyl(r, r, .03, 20), mat('#7fd0ff', { roughness: .15 }), 0, y, 0, { flat: 1 }), fillOf = (g, v) => { g.userData.fill = d => vaseFill(g, d, v) };
const VS = (k, n, v, c, how, f) => NEWF(k, n, .55, { ...V3(...v), c }, how, (g, q) => { f(g, q); fillOf(g, v) });
const turned = (g, c, l) => add(g, tube(l.map(([y]) => [0, y, 0]), l.map(q => q[1]), 28, 26), c);
VS('vase', '꽃병', [1.05, .24, 3], 1, undefined, (g, c) => { turned(g, c, [[.02, .3], [.3, .42], [.7, .3], [.9, .2], [1.05, .27]]); add(g, cyl(.3, .3, .04, 24), c, 0, .02); add(g, torus(.27, .035), W, 0, 1.05, 0, { r: [1.571, 0, 0] }); add(g, torus(.415, .03), W, 0, .36, 0, { r: [1.571, 0, 0] }); water(g, .95, .2) });
VS('bigvase', '큰 꽃병', [1.45, .34, 6], 14, { stone: 4, leaf: 2 }, (g, c) => { turned(g, c, [[.02, .36], [.45, .6], [.95, .5], [1.25, .28], [1.45, .4]]); add(g, cyl(.36, .36, .04, 24), c, 0, .02); add(g, torus(.4, .05), '#ffc52e', 0, 1.45, 0, { r: [1.571, 0, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.047; add(g, ball(.11, 12), W, Math.cos(a) * .58, .6, Math.sin(a) * .58, { s: [.6, 1, .6] }) } water(g, 1.34, .3) });
VS('jarvase', '유리병 꽃병', [.95, .26, 4], 13, { shell: 2, stone: 1 }, (g, c) => { add(g, cyl(.34, .34, .8, 26), mat('#d9f4ff', { transparent: true, opacity: .45, roughness: .08 }), 0, .44, 0, { flat: 1 }); add(g, cyl(.31, .31, .42, 24), mat('#8fd8ff', { transparent: true, opacity: .55, roughness: .1 }), 0, .27, 0, { flat: 1 }); add(g, torus(.3, .05), c, 0, .9, 0, { r: [1.571, 0, 0] }); for (const s of [-1, 1]) add(g, ball(.12, 12), c, s * .12, .72, .36, { s: [1.3, .8, .5], r: [0, 0, s * .4] }); add(g, ball(.06, 10), W, 0, .72, .4) });
VS('bootvase', '장화 꽃병', [1.1, .27, 4], 3, { leaf: 3, cotton: 1 }, (g, c) => { turned(g, c, [[.1, .3], [.45, .29], [.9, .3], [1.1, .34]]); add(g, ball(.34, 20), c, 0, .22, .3, { s: [.92, .68, 1.25] }); add(g, rbox(.68, .1, 1.12, .05), W, 0, .05, .2); add(g, torus(.33, .05), W, 0, 1.08, 0, { r: [1.571, 0, 0] }); add(g, ball(.1, 12), W, 0, .7, .29, { s: [1, 1, .4] }); water(g, 1, .28) });
VS('canvase', '물뿌리개 꽃병', [.85, .32, 5], 11, { stone: 3, flower: 1 }, (g, c) => { add(g, cyl(.38, .44, .8, 26), c, 0, .42); add(g, torus(.38, .05), W, 0, .83, 0, { r: [1.571, 0, 0] }); add(g, cyl(.06, .09, .75, 12), c, .62, .55, 0, { r: [0, 0, -.75] }); add(g, cyl(.17, .08, .14, 16), '#ffc52e', .9, .84, 0, { r: [0, 0, -.75] }); add(g, torus(.27, .05), c, -.45, .5, 0); water(g, .8, .34) });
VS('basketvase', '꽃바구니', [.62, .5, 7], 7, { wood: 2, leaf: 2 }, (g, c) => { for (let i = 0; i < 4; i++) add(g, torus(.46 + i * .035, .08), i % 2 ? c : '#e0b070', 0, .1 + i * .14, 0, { r: [1.571, 0, 0] }); add(g, cyl(.52, .44, .5, 26), c, 0, .28); add(g, torus(.56, .05, Math.PI), '#e0b070', 0, .6, -.02, { s: [1, 1.9, 1] }); for (const s of [-1, 1]) add(g, ball(.13, 12), '#ff86b5', s * .13, .42, .55, { s: [1.3, .8, .5], r: [0, 0, s * .35] }) });

/* ---------- 할 일 ---------- */
BIG.flower = ['꽃 따기', '#ffe1ef', () => mk(g => { for (const [k, x, z, r] of [['t', 0, 0, 0], ['d', -.4, .1, .3], ['c', .4, .05, -.3]]) { const f = flM(k); f.position.set(x, 0, z); f.rotation.z = r; g.add(f) } }), () => {
  if (atSea() || boatRide()) return talk('마을에 가면 꽃을 딸 수 있어!'); let b = null; const far = f => Math.hypot(f.x - P.x, f.z - P.z); for (let i = 0; i < 4; i++) sprout(6, 24); for (const f of WF) if (!b || far(f) < far(b)) b = f; if (!b) return talk('길가를 걸어 보자! 꽃이 피어 있을 거야!'); ntLead('flower', [b.x, b.z]); talk(`마을에 꽃이 피었어! ${leadSay()} 꽃을 따 보자!`) }];
function flowerInit() { V.steps.push(wildStep) }
share({ FLW, flPic });
})();
