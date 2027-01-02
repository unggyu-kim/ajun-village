// 집 바깥 꾸미기: 지붕, 벽, 문 색과 우체통, 울타리, 마당 장식. 고른 것은 집 기록의 o에 번호로 적는다(0은 처음 모습)
let oRot = -.35; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ storeys, outShow, outHide, outList, outTap });
const OROOF = ['', '#ff5a48', '#3f7df0', '#5ccf76', '#9a63e0', '#ff86b5', '#ffb01f', '#8a5a3c', '#2f3a6b'], OWALL = ['', '#ffffff', '#fff0b8', '#cfe6ff', '#ffd9e4', '#d6f3cf', '#e6dcff', '#ffd1b8', '#d9a877'], ODOOR = ['', '#ff5a48', '#3f7df0', '#3fae67', '#9a63e0', '#ff86b5', '#ffb01f', '#8a5a3c', '#2f3a6b', '#e8392c', '#ffe36b', '#8fe3c8', '#9ad8ff', '#ffd3e2', '#fff1d6', '#ffffff', '#4a4f63'];
const post = g => add(g, cyl(.09, .11, 1.3, 10), '#a5673f', 0, .65);
const OMAIL = [null, g => { post(g); add(g, rbox(.75, .6, 1, .22), '#ff5a48', 0, 1.5); add(g, rbox(.5, .08, .05, .02), W, 0, 1.55, .51, { flat: 1 }); add(g, rbox(.06, .45, .2, .02), '#ffd93b', .42, 1.8, -.1) },
  g => { post(g); add(g, ball(.5, 22), '#5ccf76', 0, 1.6, 0, { s: [1, .85, 1.1] }); for (const s of [-1, 1]) { add(g, ball(.17, 14), W, s * .24, 2, .2); add(g, ball(.08, 10), K, s * .24, 2.03, .34, { flat: 1 }) } add(g, rbox(.62, .09, .1, .03), '#2f6b45', 0, 1.5, .5, { flat: 1 }); for (let i = 0; i < 3; i++) add(g, cyl(.01, .12, .25, 6), '#ffd93b', 0, 2.1 - i * .14, -.15 - i * .2, { r: [-.5, 0, 0] }) },
  g => { post(g); add(g, rbox(.85, .7, .7, .06), '#58a6ff', 0, 1.6); add(g, cyl(.02, .78, .5, 4), '#ffb01f', 0, 2.15, 0, { r: [0, .785, 0] }); add(g, cyl(.14, .14, .05, 18), '#3d3450', 0, 1.65, .36, { r: [1.57, 0, 0], flat: 1 }) }];
const flowerAt = (g, x, y, z, c) => { add(g, cyl(.03, .03, .45, 6), '#3fae67', x, y, z); for (let i = 0; i < 5; i++) add(g, ball(.1, 8), c, x + Math.cos(i * 1.257) * .11, y + .28, z + Math.sin(i * 1.257) * .11, { flat: 1 }); add(g, ball(.08, 8), '#ffc52e', x, y + .33, z, { flat: 1 }) };
const OFENCE = [null, (g, l) => { const n = Math.round(l / .5); for (let i = 0; i <= n; i++) { const x = -l / 2 + i * l / n; add(g, rbox(.24, .95, .12, .06), W, x, .5); add(g, cyl(.01, .15, .2, 4), W, x, 1.05, 0, { r: [0, .785, 0], s: [1, 1, .6] }) } for (const y of [.35, .72]) add(g, rbox(l, .1, .08, .03), W, 0, y, -.04) },
  (g, l) => { for (const x of [-l / 2, 0, l / 2]) { add(g, cyl(.16, .18, 1.1, 14), '#a5673f', x, .55); add(g, cyl(.15, .15, .05, 14), '#eec790', x, 1.11) } for (const y of [.4, .8]) add(g, cyl(.09, .09, l, 10), '#c98f5e', 0, y, 0, { r: [0, 0, 1.57] }) },
  (g, l) => { const n = Math.round(l / .6); for (let i = 0; i <= n; i++) { const x = -l / 2 + i * l / n; add(g, ball(.45, 14), i % 2 ? '#5cc979' : '#48b466', x, .42, 0, { s: [1, .95, .8] }); for (const [a, b] of [[-.15, .62], [.18, .42]]) add(g, ball(.1, 8), ['#ff86b5', '#ffd93b', '#ff5a48', W][i % 4], x + a, b, .34, { flat: 1 }) } }];
const OYARD = [null, g => { add(g, rbox(2, .3, 1.8, .12), '#a06a43', 0, .12); for (let i = 0; i < 9; i++) flowerAt(g, (i % 3 - 1) * .58, .45, (Math.floor(i / 3) - 1) * .5, ['#ff5a48', '#ff9cc6', '#ffd93b', W][i % 4]) },
  g => { add(g, ball(.8, 24), W, 0, .7); add(g, ball(.55, 22), W, 0, 1.75); for (const s of [-1, 1]) { add(g, ball(.06, 8), K, s * .18, 1.85, .5, { flat: 1 }); add(g, cyl(.03, .04, .8, 6), '#8a5a3c', s * .95, 1.1, 0, { r: [0, 0, -s * 1] }) } add(g, cyl(.01, .07, .35, 8), '#ff8a2e', 0, 1.72, .66, { r: [1.57, 0, 0] }); add(g, torus(.43, .1), '#ff5a48', 0, 1.35, 0, { r: [1.57, 0, 0] }); add(g, cyl(.34, .34, .4, 20), '#2f3a6b', 0, 2.4); add(g, cyl(.52, .52, .07, 20), '#2f3a6b', 0, 2.2) },
  g => { add(g, cyl(.07, .09, 2.6, 10), W, 0, 1.3); const q = grp(g, 0, 2.5, .15); for (let i = 0; i < 6; i++) { const a = i * 1.047; add(q, ball(.34, 12), ['#ff5a48', '#ffd93b', '#58a6ff'][i % 3], Math.cos(a) * .52, Math.sin(a) * .52, 0, { s: [1.25, .6, .25], r: [0, 0, a + .5] }) } add(q, ball(.15, 12), W, 0, 0, .1); g.userData.spin = q },
  g => { add(g, rbox(1.7, 1.2, 1.6, .08), '#ffd9a0', 0, .62); add(g, prism(2, .9, 1.7), '#ff5a48', 0, 1.25); add(g, cyl(.42, .42, .1, 24), '#5b3524', 0, .6, .8, { r: [1.57, 0, 0], flat: 1 }); add(g, ball(.17, 10), W, -.12, 1.5, .98, { flat: 1 }); add(g, ball(.17, 10), W, .12, 1.5, .98, { flat: 1 }); add(g, cyl(.3, .36, .18, 20), '#58a6ff', 1, .1, 1) },
  g => { add(g, cyl(1.15, 1.2, .16, 32), '#cfd3df', 0, .08); add(g, cyl(.98, .98, .05, 32), '#54c8ef', 0, .16, 0, { flat: 1 }); add(g, ball(.28, 14), '#ffd93b', .1, .34, 0, { s: [1.3, .8, 1] }); add(g, ball(.19, 14), '#ffd93b', .38, .64, 0); add(g, cyl(.01, .07, .18, 8), '#ff8a2e', .62, .62, 0, { r: [0, 0, -1.57] }); add(g, ball(.03, 8), K, .47, .7, .15, { flat: 1 }); add(g, cyl(.28, .28, .03, 16), '#5cc979', -.55, .2, .35, { flat: 1 }); add(g, ball(.1, 8), '#ff9cc6', -.55, .28, .35) },
  g => { add(g, cyl(.42, .55, 1.3, 20), '#fff3d6', 0, .65); add(g, dome(1.05), '#ff5a48', 0, 1.2, 0, { s: [1, .85, 1] }); for (const [x, y, z, r] of [[.45, 1.75, .65, .17], [-.5, 1.6, .7, .2], [0, 2.02, .2, .18], [.05, 1.45, .95, .12]]) add(g, ball(r, 12), W, x, y, z, { s: [1, 1, .5], flat: 1 }); add(g, rbox(.45, .7, .12, .1), '#8a5a3c', 0, .4, .5) }];
// 번호마다: [이름, 아이콘 색, 고를 것, 종류]
const OCAT = [['지붕', '<path d="M4 30L24 9l20 21z" fill="#ff5a48"/><path d="M11 30h26v10H11z" fill="#fff0c9"/>', OROOF], ['벽', '<path d="M7 9h34v30H7z" fill="#ffd1b8"/><path d="M7 19h34M7 29h34M18 9v10M30 9v10M13 19v10M25 19v10M36 19v10M18 29v10M30 29v10" stroke="#fff" stroke-width="2.500"/>', OWALL], ['문', '<path d="M13 6h22v37H13z" fill="#3f7df0"/><circle cx="30" cy="26" r="2.500" fill="#ffd93b"/>', ODOOR], ['우체통', '', OMAIL], ['울타리', '', OFENCE], ['왼쪽 마당', '', OYARD], ['오른쪽 마당', '', OYARD]];
const houseBase = k => k === 'home' ? { ...V.home.userData.o } : { wall: HOUSES[k].wall, roof: HOUSES[k].roof, name: '빈집', door: HOUSES[k].door, w: 8.6 };
function houseOut(k, L) { // 꾸민 집 한 채. spots: 부딪히는 자리
  const b = houseBase(k), o = L?.o || [], up = !!L?.p?.[1]?.some(Boolean), g = makeHouse({ ...b, up, roof: OROOF[o[0]] || b.roof, wall: OWALL[o[1]] || b.wall, door: ODOOR[o[2]] || b.door }), w = b.w / 2, spots = g.userData.spots = [], spin = g.userData.spin = [];
  if (o[3]) { const q = grp(g, 2.15, 0, 4.3); OMAIL[o[3]](q); spots.push({ x: 2.15, z: 4.3, r: .25 }) }
  if (o[4]) for (const s of [-1, 1]) { const a = s > 0 && o[3] ? 2.8 : 1.7, l = w + .5 - a; OFENCE[o[4]](grp(g, s * (a + l / 2), 0, 4.15), l); spots.push({ x: s * (a + l / 2), z: 4.15, w: l / 2, d: .12 }) }
  [o[5], o[6]].forEach((n, i) => { if (!n) return; const x = (i ? 1 : -1) * (w + 1.75), q = grp(g, x, 0, 1.9); OYARD[n](q); if (q.userData.spin) spin.push(q.userData.spin); spots.push({ x, z: 1.9, r: 1 }) }); return g;
}
/* 마을에 있는 집에 입히기. 2층을 만든 집은 2층집으로 보이고, 받은 하트 수가 지붕 위에 뜬다 */
function storeys() {
  if (!V?.home || !mine0) return; const one = (k, L) => {
    const h = k === 'home' ? { x: -14, z: -24 } : HOUSES[k], g = k === 'home' ? V.home : V.hs[k], up = !!L?.p?.[1]?.some(Boolean), plain = !L || (!up && !L.o.some(Boolean)), sig = plain ? '' : JSON.stringify([up, L.o]), u = g.userData;
    if ((u.sig || '') !== sig) { const n = houseOut(k, plain ? null : L); if (!n.userData.spin.length) bake([n, n.userData.sg], stillMat); for (const o of u.obs || []) V.obs.splice(V.obs.indexOf(o), 1); u.obs = n.userData.spots.map(s => ({ ...s, x: s.x + h.x, z: s.z + h.z })); V.obs.push(...u.obs); g.clear(); g.add(...n.children); Object.assign(u, { sig, sg: n.userData.sg, resign: n.userData.resign, spin: n.userData.spin }); if (u.t) u.resign(u.t) }
    const t = hearts(k, L); if (u.hn !== t) { u.hn = t; u.hs?.parent?.remove(u.hs); u.hs = null; if (t) { const s = u.hs = nameTag(`♥ ${t}`); s.position.set(h.x, 9.2, h.z + 4); s.scale.multiplyScalar(2); s.visible = true; g.parent.add(s) } } if (u.hs) u.hs.position.y = up ? 12 : 9.2;
  }; one('home', mine0.L); for (const k in V.hs) one(k, liveIn(k).length ? HL[k]?.L : null);
}

/* ---------- 꾸미기 화면의 "바깥" ---------- */
const OZ = -300; let outG = null, outM = null, oCat = -1;
function outShow() { // 집 안 장면의 먼 곳에 집을 세워 두고 본다
  if (!outG) { outG = grp(null, 0, 0, OZ); add(outG, cyl(11, 11.4, .5, 60), '#8fd68a', 0, -.25, 0, { flat: 1 }); add(outG, rbox(2.2, .06, 5.5, .02), '#f3e3bd', 0, .02, 6, { flat: 1 }) } if (outG.parent !== H.sc) H.sc.add(outG); const k = H.who || 'home'; if (outM) outG.remove(outM); outM = houseOut(k, H.L); outM.userData.resign(houseName(k)); outG.add(outM); H.sc.background.set('#bfe9ff');
}
function outHide() { if (!outG?.parent) return; outG.parent.remove(outG); oCat = -1; OV.x = OV.y = 0; outSee(1, 0); H.go(H.fl) }
/* 바깥을 크게, 작게, 위에서, 아래에서 보기. d: 거리 배수, p: 더 기울인 각, x y: 크게 볼 때 가운데에서 벗어난 만큼(화면의 오른쪽, 위쪽), b: 원래 각, D: 원래 거리 */
const OV = { d: 1, p: 0, x: 0, y: 0, b: .3, D: 24 }, OPMIN = .04, OPMAX = 1.4;
function outSee(d, p) { OV.d = clamp(d, .35, 2); OV.p = clamp(p, OPMIN - OV.b, OPMAX - OV.b); const t = clamp((1 - OV.d) * 2, 0, 1); OV.x = clamp(OV.x, -8 * t, 8 * t); OV.y = clamp(OV.y, -6 * t, 6 * t) }
const outMoved = () => Math.abs(OV.d - 1) > .04 || Math.abs(OV.p) > .03;
// 손가락 사이에 있던 곳이 그 자리에서 커진다. x, y: 보이는 곳의 한가운데에서 잰 점
function outZoom(s, x, y) { const d = clamp(OV.d * s, .35, 2), q = .65 * OV.D / gl.clientHeight * (OV.d - d); OV.x += x * q; OV.y -= y * q; outSee(d, OV.p) }
// 두 손가락: 벌리고 오므리면 확대, 함께 위아래로 밀면 기울기, 옆으로 밀거나 비틀면 돌리기. 집 안(view.js)과 같다. g: 처음 닿은 자리, q: 지금 자리
function outTwo(g, q, mx, my) {
  const ya = q.f[0][1] - g.f[0][1], yb = q.f[1][1] - g.f[1][1], xa = q.f[0][0] - g.f[0][0], xb = q.f[1][0] - g.f[1][0], x = (xa + xb) / 2, y = (ya + yb) / 2, both = (a, b) => a * b > 0 && Math.min(Math.abs(a), Math.abs(b)) > 8, r = yawNear(q.r - g.r);
  if (g.oz) { outZoom(g.oz / q.s, q.m[0] - mx, q.m[1] - my); g.oz = q.s } else if (Math.abs(q.s - g.s) > (g.ot != null ? 60 : 16)) g.oz = q.s;
  if (g.ot != null) { outSee(OV.d, OV.p + (y - g.ot) / gl.clientHeight * 2.2); g.ot = y } else if (both(ya, yb) && Math.abs(y) > Math.abs(x) && Math.abs(y) > (g.oz || g.oh != null ? 60 : 14)) g.ot = y;
  if (g.oh != null) { oRot += (x - g.oh) * .01; g.oh = x } else if (both(xa, xb) && Math.abs(x) > Math.abs(y) && Math.abs(x) > (g.oz || g.ot != null ? 60 : 14)) g.oh = x;
  if (g.ow != null) { oRot -= yawNear(r - g.ow); g.ow = r } else if (g.oh == null && Math.abs(r) > .24) g.ow = r;
}
// 한 손가락: 옆으로 밀면 돌아가고, 위아래로 밀면 기울어진다
function outDrag(g, e) { oRot = g.r + (e.clientX - g.rot) * .01; const y = e.clientY - g.y; if (g.v == null && Math.abs(y) > 14 && Math.abs(y) > Math.abs(e.clientX - g.rot)) g.v = y; if (g.v != null) { outSee(OV.d, OV.p + (y - g.v) / gl.clientHeight * 2.2); g.v = y } }
// 단추: 보통, 위에서, 옆에서 / 집 전체, 원래대로
function outTilt() { const i = OV.p > .3 ? 2 : OV.p < -.1 ? 0 : 1; outSee(OV.d, [0, 1.15 - OV.b, .06 - OV.b][i]); say(['원래대로!', '위에서 보기!', '옆에서 보기!'][i]) }
function outFit() { if (outMoved()) { outSee(1, 0); say('원래대로!') } else outSee(1.6, 0) }
const outCam = (k, tall, f) => { // f: 아래 판이 가린 만큼. 처음에는 판 위로 집이 다 보이는 거리에서 시작한다
  const up = H.p[1].some(v => v); if (up) k *= 1.3; want.set(0, 9 * k * 1.05, OZ + 23 * k); look.set(0, up ? 5 : 3.2, OZ + 1); const v = v3.subVectors(want, look); OV.b = Math.asin(v.y / v.length()); OV.D = Math.max(v.length(), (up ? 17 : 13) / .65 / (1 - f));
  const p = clamp(OV.b + OV.p, OPMIN, OPMAX), s = Math.sin(p), c = Math.cos(p), d = OV.D * OV.d; look.x = OV.x; look.y += OV.y * c; look.z -= OV.y * s; want.set(look.x, Math.max(.7, look.y + s * d), look.z + c * d); outG.rotation.y += angle(oRot - outG.rotation.y) * .2; for (const q of outM.userData.spin) q.rotation.z += .05
};
function outList() {
  if (oCat < 0) return OCAT.map(([n, s, l], i) => `<button data-oc="${i}">${s ? `<svg viewBox="0 0 48 48">${s}</svg>` : `<img alt="" src="${oPic(i, i === 4 ? 1 : i === 3 ? 1 : i - 4)}">`}<span>${n}</span></button>`).join('');
  const [n, , l] = OCAT[oCat], on = H.L.o[oCat]; return `<button data-oc="-1" aria-label="뒤로">${ico('back')}<span>뒤로</span></button>` + l.map((c, i) => `<button data-ov="${i}" aria-label="${n} ${i}" aria-pressed="${on === i}">${oCat < 3 ? `<i style="background:${c || [houseBase(H.who || 'home').roof, houseBase(H.who || 'home').wall, houseBase(H.who || 'home').door][oCat]}"></i>` : i ? `<img alt="" src="${oPic(oCat, i)}">` : ico('x')}</button>`).join('');
}
const oPic = (c, i) => thumb('o' + Math.min(c, 5) + '-' + i, () => mk(g => c === 3 ? OMAIL[i](g) : c === 4 ? OFENCE[i](g, 2.4) : OYARD[i](g)));
function outTap(d) {
  if (d.oc != null) { oCat = +d.oc; snd.tap(); if (oCat >= 0) say(OCAT[oCat][0] + '!'); if (oCat > 4) oRot = oCat === 5 ? .45 : -.45; $('decolist').innerHTML = outList(); $('decolist').scrollLeft = 0; return }
  mark0(); H.L.o[oCat] = +d.ov; H.save(); outShow(); snd.star(); burst(H.sc, 0, 5, OZ + 6, undefined, 24, 6); for (const b of $('decolist').children) b.setAttribute('aria-pressed', b.dataset.ov === d.ov);
}
share({ OROOF, OWALL, ODOOR, post, OMAIL, OFENCE, OYARD, OZ, OV, outCam, outZoom, outTwo, outDrag, outTilt, outFit });
})();
