// 마을마다 다른 나무: 모든 마을의 모든 나무를 흔들 수 있고, 마을마다 그곳에서만 나는 재료가 떨어진다
/* 나무 모양은 KIND, 마을에 어떤 나무를 심는지는 TPOOL, 새 재료는 WMAT에 있다. 새 마을에 나무를 심을 때는 makeTrees(roads.js)만 부르면 저절로 흔들 수 있다.
   나무는 합쳐서 그리므로(makeTrees) 한 그루씩 움직일 수 없다. 흔드는 것은 잎 재질이 그 자리만 흔들고(look.js의 lkShk), 열매는 가까운 나무 열 그루에만 매단다 */
(() => {
share({ woodAdd, woodGeo, woodInit, wdTown, woodSwap, openWoods });
const M4 = (...a) => atM(...a), C = c => new T.Color(c), RB = ['#ff5f78', '#ffa23d', '#ffe052', '#5fd07a', '#56a8ff', '#a77bf3', '#ff8fc4', '#4fd0d6'];
// 줄무늬 기둥: 높이마다 색이 번갈아 나온다
const post = (h, r0, r1, a, b, n) => { const g = new T.CylinderGeometry(r1, r0, h, 12, n * 4), ca = C(a), cb = C(b); return [g, (v, i, o) => o.copy(Math.floor(v.y / h * n * 2 - .01) % 2 ? cb : ca), M4(0, h / 2, 0)] };
// 마을 나무 모양. f: 떨어지는 재료, n: 이름, at: 열매가 매달리는 자리
const KIND = {
  rbow: { f: 'rbow', n: '무지개 나무', at: [[.8, 2.3, 1.2], [-.85, 2.6, 1.1]], geo: () => [trunkG(2.1, .27, .2), ...fluff([[0, 2.9, 0, 1.2, RB[3]], [.95, 2.4, .25, .9, RB[1]], [-.95, 2.45, .2, .9, RB[4]], [.1, 3.75, .15, .8, RB[0]], [-.65, 3.3, .1, .8, RB[5]], [.7, 3.2, .05, .82, RB[2]], [-.2, 2.2, .75, .7, RB[6]], [-.1, 2.5, -.85, .9, RB[7]]], RB[3], [0, 2.4, 0], 1.3, 4.3)] },
  lemon: { f: 'lemon', n: '레몬 나무', at: [[.65, 1.95, 1.15], [-.5, 3.75, .8]], geo: () => [trunkG(3.2, .2, .15), ...fluff([[0, 2.25, 0, 1.25], [.55, 2.05, .4, .8], [-.55, 2.1, .4, .8], [0, 2.05, -.6, .8], [0, 3.95, 0, .88], [.3, 3.85, .25, .6], [-.3, 3.9, .2, .6]], '#b9d93f', [0, 2.6, 0], 1, 4.7)] },
  amber: { f: 'amber', n: '공룡 나무', at: [[1.15, 3.05, 1], [-1.15, 3.1, .9]], geo: () => { const g = new T.CylinderGeometry(.42, .85, 3.4, 11, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 3.4 + .5, k = 1 + Math.sin(y * 3.14) * .22 + (1 - y) ** 5 * .3; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) } g.computeVertexNormals(); const a = C('#b98a5e'), b = C('#8a5f40'), br = (x, z, r) => { const q = new T.CylinderGeometry(.1, .2, 1.3, 7); return [q, '#a5784f', M4(x, 3.5, z, 1, 1, 1, r)] };
    return [[g, (v, i, o) => o.copy(Math.floor(v.y * 2.2) % 2 ? a : b), M4(0, 1.7, 0)], br(.5, 0, [0, 0, -.9]), br(-.5, 0, [0, 0, .9]), ...[[.3, 1.9, .78], [-.25, 1.2, .9], [.1, 2.6, .6]].map(([x, y, z]) => [new T.SphereGeometry(.16, 8, 6), C('#ffb52e'), M4(x, y, z, 1, 1.7, .6)]), ...fluff([[0, 4.15, 0, 1.05], [1.15, 3.95, .1, .85], [-1.15, 4, .1, .85], [0, 3.95, 1, .8], [0, 4, -1, .8], [1.75, 3.75, .1, .5], [-1.75, 3.8, .1, .5]].map(([x, y, z, r]) => [x, y, z, r]), '#3fa58a', [0, 3.2, 0], 3.1, 5)].map(([g, c, m, n]) => [g, typeof c === 'string' ? C(c) : c, m, n]) } },
  popcorn: { f: 'popcorn', n: '팝콘 나무', at: [[.75, 2.1, 1.15], [-.8, 2.3, 1.1]], geo: () => [post(2.2, .28, .22, '#ff5a5a', '#ffffff', 5), ...fluff([[0, 2.9, 0, 1.1, '#fff0c2'], ...Array.from({ length: 15 }, (_, i) => { const y = 1 - (i + .5) / 15 * 1.7, r = Math.sqrt(Math.max(.05, 1 - y * y)), a = i * 2.4; return [Math.cos(a) * r * 1.15, 2.85 + y * 1, Math.sin(a) * r * 1.15, .46 + i % 3 * .07, ['#fff6da', '#ffe28a', '#fffaf0'][i % 3]] })], '#fff0c2', [0, 2.5, 0], 1.4, 4.2, 8)] },
  gum: { f: 'gum', n: '사탕 나무', at: [[.95, 1.9, .95], [-.75, 2.75, .85]], geo: () => [post(1.7, .26, .22, '#8a5233', '#a8694a', 3), ...[[1.4, 1.75], [1.22, 2.3], [1, 2.84], [.74, 3.34], [.46, 3.78]].map(([r, y], i) => { const g = new T.SphereGeometry(r, 16, 8), a = C(i % 2 ? '#fff3f8' : '#ff9cc8'), b = C(i % 2 ? '#ffd3e6' : '#ff74b2'); return [g, (v, j, o) => o.copy(b).lerp(a, clamp((v.y - y) * 1.6 + .5, 0, 1)), M4(0, y, 0, 1, .36 / r, 1)] }), [new T.SphereGeometry(.24, 10, 8), C('#ffd93b'), M4(0, 4.12, 0)]] }
};
KIND.palm = { f: 'coco', n: '야자나무', at: [] };
// 그 마을의 나무: 세 그루 가운데 두 그루는 그 마을에만 있는 나무, 한 그루는 과일나무
const TPOOL = { rain: ['rbow', 'rbow', 'pear'], sun: ['lemon', 'lemon', 'orange'], park: ['popcorn', 'popcorn', 'peach'], candy: ['gum', 'gum', 'apple'], dino: ['amber'] };
// 그 열매가 나는 마을. 아직 지어지지 않은 마을도 알 수 있다
const treeTowns = f => Object.keys(TOWNS).filter(t => f === 'coco' ? t === 'main' || t === 'sun' : f === 'cone' ? t === 'main' : TPOOL[t] ? TPOOL[t].some(k => (KIND[k]?.f || k) === f) : NTKIND5.includes(f));
function woodGeo(k) { return G('wd' + k, () => weld(KIND[k].geo())) }
const swell = (g, c, r, y = 0, o = {}) => add(g, ball(r, 14), c, 0, y, 0, o);
/* ---------- 마을마다 나는 재료 ---------- */
// [이름, 모양, 어디서 얻는지, 마을]
const WMAT = {
  rbow: ['무지개 열매', g => { ['#ff5f78', '#ffb13d', '#ffe052', '#5fd07a', '#56a8ff', '#a77bf3'].forEach((c, i) => { const y = .25 - i * .1, r = Math.sqrt(Math.max(.02, .1 - y * y)) * 1.05; add(g, cyl(Math.max(.1, r - .02), r, .11, 12), c, 0, y) }); swell(g, '#ff5f78', .17, .27, { s: [1, .5, 1] }); add(g, cyl(.02, .025, .22, 6), wood2, 0, .42); add(g, ball(.12, 8), '#3fae67', .12, .44, 0, { s: [1.4, .3, .7], r: [0, 0, .4] }) }, '무지개마을 나무를 흔들어 보자!', 'rain'],
  lemon: ['레몬', g => { swell(g, '#ffe13d', .29, 0, { s: [.92, 1.08, .92] }); add(g, ball(.1, 10), '#ffe13d', 0, -.31); add(g, ball(.09, 10), '#ffe13d', 0, .3); add(g, ball(.12, 8), '#4cbb5f', .1, .38, 0, { s: [1.5, .3, .7], r: [0, 0, .4] }) }, '햇살마을 나무를 흔들어 보자!', 'sun'],
  coco: ['코코넛', g => { swell(g, '#8a5a3a', .32); for (const [x, y] of [[-.09, .1], [.09, .1], [0, -.05]]) add(g, ball(.045, 8), '#4a2e1e', x, y, .3, { flat: 1 }); for (let i = 0; i < 5; i++) add(g, capsule(.015, .12), '#b98a5e', Math.cos(i * 1.26) * .08, .34, Math.sin(i * 1.26) * .08, { r: [Math.sin(i) * .6, 0, Math.cos(i) * .6], flat: 1 }) }, '바닷가 야자나무를 흔들어 보자!', 'sun'],
  amber: ['꿀보석', g => { const m = mat('#ffae2b', { roughness: .15, emissive: '#ff9500', emissiveIntensity: .35 }); add(g, ball(.3, 9), m, 0, 0, 0, { s: [.95, 1.15, .8] }); add(g, ball(.12, 10), mat('#ffe9a8', { emissive: '#ffd76a', emissiveIntensity: .5 }), -.1, .14, .2, { s: [1, 1.3, .4], flat: 1 }); add(g, capsule(.03, .12), '#7a4a1c', .08, -.06, .23, { r: [0, 0, .7], flat: 1 }) }, '공룡 마을 나무를 흔들어 보자!', 'dino'],
  popcorn: ['팝콘', g => { for (const [x, y, z, r, c] of [[0, 0, 0, .22, '#fff3cf'], [.2, .1, .05, .17, '#fffaf0'], [-.19, .08, .06, .18, '#fffaf0'], [.02, .22, -.02, .18, '#ffe9a6'], [.05, .05, .2, .15, '#fffaf0'], [-.05, -.15, .08, .13, '#ffc94d']]) add(g, ball(r, 12), c, x, y, z) }, '놀이공원 나무를 흔들어 보자!', 'park'],
  gum: ['알사탕', g => { swell(g, '#ff6fae', .25); add(g, torus(.245, .035), '#ffffff', 0, 0, 0, { r: [1.57, 0, 0], flat: 1 }); for (const s of [-1, 1]) add(g, cyl(.05, .19, .24, 10), '#ffd1e6', s * .34, 0, 0, { r: [0, 0, s * 1.57] }) }, '과자 도시 나무를 흔들어 보자!', 'candy']
};
Object.assign(GIT, WMAT);
const FR = f => WMAT[f] || NTFRUIT[f], FM = {};
// 매달린 열매: 같은 열매는 합친 모양 하나를 함께 쓴다
function fruitM(f) { if (!FM[f]) { const g = mk(FR(f)[1]); bake([g]); g.traverse(o => o.castShadow = false); FM[f] = g } return FM[f].clone() }

/* ---------- 나무 적어 두기 ---------- */
const WOOD = [], SLOT = []; let wt = 0, shk = null;
// 마을에 나무를 한 그루 심을 때 부른다. t: 1이면 뾰족한 나무, 2면 꽃나무, 'palm'이면 야자나무. 어떤 모양으로 그릴지 돌려준다
function woodAdd(x, z, s = 1, t = 0, i = 0) {
  const town = townAt(x, z), k = t === 'palm' ? 'palm' : t === 1 ? 'cone' : t === 2 ? 'cherry' : (TPOOL[town] || NTKIND5)[i % (TPOOL[town] || NTKIND5).length], K0 = KIND[k];
  WOOD.push({ x, z, s, f: K0 ? K0.f : k, n: K0 ? K0.n : NTFRUIT[k][0] + ' 나무', at: K0 ? K0.at : HANGAT[k === 'cone' ? 1 : 0], kind: k, town, fr: 2, m: [], sh: 0, grow: 0, got: 0, far: 1, tall: k === 'palm' ? 4 : 3 }); return K0 && k !== 'palm' ? k : '';
}
const NTKIND5 = ['apple', 'orange', 'peach', 'pear', 'cherry'];
// 본 마을에 이미 선 나무를 그 마을 나무로 바꾼다(공룡 마을)
function woodSwap(t, k) { t.g.parent.remove(t.g); t.g = grp(V.sc, t.x, 0, t.z); t.g.scale.setScalar(t.s); add(t.g, woodGeo(k), leafMat); t.k = 0; t.f = KIND[k].f; t.at = KIND[k].at; t.n = KIND[k].n; t.kind = k }
// 나무에 달린 열매는 한 그루치를 한 덩어리로 굽는다(가까운 나무 열 그루가 열 번에 그려진다)
function fruits(t) { const k = t.kind + t.fr; if (!FM[k]) { const g = mk(g => { for (const p of t.at.slice(0, t.fr)) { const q = grp(g, ...p); q.scale.setScalar(1.15); FR(t.f)[1](q) } }); bake([g]); g.traverse(o => o.castShadow = false); FM[k] = g } return FM[k].clone() }
const hangOn = t => { for (const m of t.m) m.parent?.remove(m); t.m = []; if (t.fr && t.at.length) { const g = fruits(t); t.g.add(g); t.m = [g] } };
function slotFor(t) {
  let s = SLOT.find(q => !q.t); if (!s) { s = { g: grp(V.sc) }; const hit = add(s.g, cyl(1.5, 1.1, 4, 8), new T.MeshBasicMaterial({ visible: false }), 0, 2, 0, { flat: 1 }); hit.castShadow = hit.receiveShadow = false; s.a = V.act(s.g, '', 0, 0, 1.9, () => s.t && shStart(s.t), 4); s.a.v = '흔들기'; s.a.calm = 1; s.a.poke = () => shPoke(s.t); s.a.rest = () => !!s.t && s.t.fr > 0; s.g.userData.still3 = 1; SLOT.push(s) }
  s.t = t; t.g = s.g; s.g.visible = true; s.g.position.set(t.x, 0, t.z); s.g.scale.setScalar(t.s); s.g.rotation.z = 0; s.a.name = t.n; s.a.x = t.x; s.a.z = t.z; s.a.still = undefined; hangOn(t);
}
const free = s => { for (const m of s.t.m) s.g.remove(m); s.t.m = []; s.t.g = null; s.t = null; s.g.visible = false; s.g.position.x = s.a.x = 1e5 };
function woodStep(dt) {
  if (shk) { if (shk.sh <= 0) { shk = null; LOOK.shk.value.z = 0 } else { LOOK.shk.value.set(shk.x, shk.z, Math.sin(shk.sh * 34) * shk.sh * .11); if (shk.g) shk.g.rotation.z = -LOOK.shk.value.z } }
  for (const s of SLOT) if (s.t?.sh) { s.t.sh = Math.max(0, s.t.sh - dt * .9); shk = s.t }
  if ((wt -= dt) > 0) return; wt = .4; for (const t of WOOD) if (!t.fr && now > t.grow) { t.fr = 2; t.got = 0; if (t.g) hangOn(t) }
  const near = []; if (started) for (const t of WOOD) { const d = Math.hypot(t.x - P.x, t.z - P.z); if (d < 32) near.push([d, t]) } near.sort((a, b) => a[0] - b[0]); near.length = Math.min(10, near.length); const keep = new Set(near.map(q => q[1]));
  for (const s of SLOT) if (s.t && !keep.has(s.t) && !s.t.sh && SH.t !== s.t) free(s); for (const t of keep) if (!t.g) slotFor(t);
}
function woodInit() { for (const [x, z] of [[-12, 57], [15, 60], [20, 56], [36, 50], [28, 55], [63, 55], [55, 60], [65, 47], [216.5, 19.5], [216, 5]]) woodAdd(x, z, 1.2, 'palm'); for (const [i, l] of [[0, [[-7, -5], [7, -6], [8, 3]]], [1, [[-9, -4], [8, -7]]], [3, [[-9, -5], [10, 1], [-10, 4]]]]) for (const [x, z] of l) woodAdd(ISLES[i][1] + x, ISLES[i][2] + z, 1.1, 'palm'); V.steps.push(woodStep) }
// 지금 서 있는 마을. 바다 위나 집 안이면 ''
function wdTown() { return mode !== 'town' || boatRide() || onPu() || atSea() ? '' : townAt(P.x, P.z) }

/* ---------- 마을마다 무엇이 있을까: 그림으로 보고 바로 놀러 간다 ---------- */
const WHAT = [['main', 'apple', 'tree'], ['rain', 'rbow'], ['sun', 'lemon'], ['dino', 'amber'], ['park', 'popcorn'], ['candy', 'gum']];
const treePic = k => k === 'tree' ? treePic('apple') : thumb('wdt' + k, () => { const g = grp(), old = !KIND[k] || k === 'coco', q = old ? k === 'coco' ? palm(g, 0, 0) : (k === 'cone' ? pine : tree)(g, 0, 0) : add(g, woodGeo(k), leafMat); const f = KIND[k]?.f || k; for (const p of k === 'coco' ? [[.5, 2.9, .5], [-.45, 2.9, .6]] : KIND[k]?.at || HANGAT[k === 'cone' ? 1 : 0]) { const m = mk(FR(f)[1]); m.scale.setScalar(1.6); m.position.set(...p); g.add(m) } return q && g });
function openWoods() {
  opMark('woods'); panel('어느 마을에 갈까?', `<div class="cards wds">${WHAT.map(([t, f, tr]) => `<button data-wd="${t}" style="background:${TOWNS[t].c}"><i><img alt="" src="${treePic(tr || f)}"><img alt="" src="${gItPic(f)}"></i><b>${TOWNS[t].name}</b><i class="wb">${BUGS.map((b, i) => [b, i]).filter(([b]) => b[6] === t || (t === 'main' && !b[6])).sort((a, b) => !!S.nt.bug[a[1]] - !!S.nt.bug[b[1]]).slice(0, 3).map(([, i]) => `<img alt="" src="${ntPic(i)}" class="${S.nt.bug[i] ? '' : 'no'}">`).join('')}</i></button>`).join('')}</div>`, 'miss'); say('마을마다 나무랑 곤충이 달라! 어느 마을에 갈까?');
}
$('pbody').addEventListener('click', e => { const d = e.target.closest('[data-wd]')?.dataset, k = d?.wd; if (!k) return; snd.tap(); closePanel(true); if (edit) endEdit(); if (wdTown() === k) return talk('여기야! 나무를 흔들고 곤충도 찾아보자!'); goTown(k) });
BIG.woods = ['마을마다 재료 찾기', '#dff5d8', () => mk(g => { const a = add(g, woodGeo('rbow'), leafMat, -1.9, 0, 0), b = add(g, woodGeo('gum'), leafMat, 1.9, 0, 0); return a && b }), () => openWoods()];
share({ treePic, treeTowns, WMAT, WOOD, WSLOT: SLOT, woodHang: t => t.g && hangOn(t) });
})();
