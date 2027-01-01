// 자연 놀이: 나무 흔들기, 곤충 잡기, 화석 캐기, 모은 것을 직접 전시하는 박물관, 밤에 별똥별 소원 빌기
let openMuseum; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ ntCard, ntHang, ntShake, makeMuseum, natureInit, ntLead, ntStop, ntGuide });
Object.assign(IC, {
  wish: '<path d="M4 40L24 22" stroke="#ffe27a" stroke-width="6"/><path d="M10 26l10-8M20 42l10-10" stroke="#fff0b8" stroke-width="3.500"/><path d="M31 5l3.500 8 8.500 1-6.500 6 2 8.500-7.500-4.500-7.500 4.500 2-8.500-6.500-6 8.500-1z" fill="#ffc52e"/>'
});
// nt = { bug: 잡은 곤충 수, fos: 캔 화석 수, it: 모은 재료, d: 마지막으로 화석을 캔 날, dug: 그날 캔 자리, nw: 모았지만 아직 박물관에 전시하지 않은 것(b곤충 f화석 s물고기 + 번호) }
S.nt = { bug: {}, fos: {}, it: {}, d: '', dug: [], nw: [], ...load('nt', {}) };
const ntSave = () => save('nt', S.nt), NT = { bugs: [], drops: [], spots: [], t: 2, find: 0, wishT: 14, sky: 0, l: [] };

/* ---------- 곤충 모양: 앞이 +z ---------- */
const thin = (r, l) => G('th' + r + ',' + l, () => new T.CapsuleGeometry(r, l, 2, 7)); // 다리와 더듬이: 가늘어서 각이 적어도 된다
const ntWing = (p, s, c, d, k = 1) => { const w = grp(p, s * .06, .1, 0); add(w, ball(.5, 13), c, s * .46 * k, 0, .2, { s: [.95 * k, .1, .8], r: [0, s * .5, 0], flat: 1 }); add(w, ball(.38, 12), d, s * .36 * k, 0, -.36, { s: [.9 * k, .1, .85], r: [0, s * -.4, 0], flat: 1 }); add(w, ball(.13, 10), W, s * .58 * k, .05, .26, { s: [1, .3, 1], flat: 1 }); w.s = s; return w };
const ntEyes = (g, x, y, z, r) => { for (const s of [-1, 1]) { add(g, ball(r, 9), W, s * x, y, z, { flat: 1 }); add(g, ball(r * .62, 8), K, s * x, y + r * .1, z + r * .55, { flat: 1 }) } };
const ntLegs = (g, c, w = .5, y = .16) => { for (const s of [-1, 1]) for (const z of [-.3, 0, .3]) add(g, thin(.035, .32), c, s * w, y, z, { r: [0, 0, s * 1], flat: 1 }) };
function ntFly(c, d, body = '#4a3a4f', k = 1) { return () => { const g = grp(), l = [-1, 1].map(s => ntWing(g, s, c, d, k)); add(g, capsule(.09, .62), body, 0, .1, 0, { r: [1.57, 0, 0] }); add(g, ball(.17, 14), body, 0, .15, .46); ntEyes(g, .09, .22, .56, .065); for (const s of [-1, 1]) { add(g, thin(.016, .32), body, s * .12, .36, .66, { r: [.7, 0, s * -.35], flat: 1 }); add(g, ball(.045, 8), body, s * .19, .5, .78, { flat: 1 }) } g.tick = (t, on) => { for (const w of l) w.rotation.z = w.s * (.25 + Math.sin(t * (on ? 17 : 3)) * (on ? .8 : .35)) }; return g } }
const ntBeetle = (c, horn) => () => { const g = grp(); add(g, ball(.55, 24), c, 0, .34, -.18, { s: [.95, .62, 1.2] }); add(g, rbox(.035, .1, 1, .015), '#1d1512', 0, .66, -.22, { flat: 1 }); add(g, ball(.4, 20), c, 0, .34, .42, { s: [1.1, .68, .7] }); add(g, ball(.25, 16), c, 0, .3, .76); ntEyes(g, .2, .38, .86, .075); horn(g); ntLegs(g, '#2a1d18', .56); return g };
const ntRain = () => { const g = grp(), cs = ['#ff5a80', '#ffb01f', '#ffe95c', '#5ccf76', '#58a6ff', '#b98af0'], l = [-1, 1].map(s => { const w = grp(g, s * .06, .1, 0); w.s = s; cs.forEach((c, i) => { const q = 1 - i * .15; add(w, ball(.62, 13), c, s * .52, i * .02, .1, { s: [q, .06, q * 1.15], flat: 1 }) }); return w }); add(g, capsule(.1, .66), '#5a3f8f', 0, .1, 0, { r: [1.57, 0, 0] }); add(g, ball(.18, 14), '#5a3f8f', 0, .15, .5); ntEyes(g, .09, .22, .6, .065); g.tick = (t, on) => { for (const w of l) w.rotation.z = w.s * (.25 + Math.sin(t * (on ? 13 : 3)) * (on ? .75 : .35)) }; return g };
// [이름, 사는 곳(air: 날기, ground: 풀밭, tree: 나무를 흔들면), 나오는 날씨, 모양, 아직 못 찾았을 때 알려 줄 말, 얼마나 자주, 사는 마을(없으면 아준이네 마을)]. 새 곤충은 맨 아래에 더한다
const ALLW = ['sun', 'rain', 'snow', 'night'];
const BUGS = [
  ['노랑나비', 'air', ['sun'], ntFly('#ffd93b', '#ffb01f'), '맑은 날 풀밭을 살펴보자!', 4],
  ['파랑나비', 'air', ['sun'], ntFly('#58a6ff', '#8fd6f5'), '맑은 날 풀밭을 살펴보자!', 3],
  ['무당벌레', 'ground', ['sun', 'rain'], () => { const g = grp(); add(g, ball(.55, 26), '#ff4b3e', 0, .3, -.08, { s: [1, .75, 1.05] }); add(g, rbox(.04, .1, .95, .015), K, 0, .68, -.1, { flat: 1 }); for (const s of [-1, 1]) for (const [x, y, z, r] of [[.27, .64, .12, .1], [.36, .5, -.3, .11], [.16, .66, -.42, .08]]) add(g, ball(r, 12), K, s * x, y, z, { s: [1, .4, 1], r: [0, 0, s * -.7], flat: 1 }); add(g, ball(.27, 18), K, 0, .3, .48); ntEyes(g, .13, .42, .66, .08); ntLegs(g, K, .5); return g }, '풀밭을 살펴보자!', 3],
  ['메뚜기', 'ground', ['sun'], () => { const g = grp(), c = '#7ccf4f'; add(g, ball(.26, 18), c, 0, .34, -.15, { s: [.85, .9, 2.5] }); add(g, ball(.25, 16), '#94de66', 0, .44, .52, { s: [.9, 1.1, .9] }); ntEyes(g, .15, .54, .66, .08); for (const s of [-1, 1]) { add(g, capsule(.07, .55), '#5fae38', s * .3, .52, -.3, { r: [.8, 0, 0] }); add(g, thin(.045, .6), '#5fae38', s * .33, .36, -.62, { r: [-.7, 0, 0] }); add(g, thin(.016, .45), '#5fae38', s * .14, .84, .8, { r: [.6, 0, s * -.3], flat: 1 }) } ntLegs(g, '#5fae38', .28); return g }, '맑은 날 풀밭을 살펴보자!', 3],
  ['잠자리', 'air', ['sun'], () => { const g = grp(), m = mat('#d9f2ff', { transparent: true, opacity: .8 }), l = []; add(g, capsule(.08, 1.15), '#ff5a48', 0, .1, -.4, { r: [1.57, 0, 0] }); add(g, ball(.2, 16), '#e8482c', 0, .13, .25, { s: [.9, .9, 1.3] }); for (const s of [-1, 1]) { add(g, ball(.15, 14), '#2f9e6e', s * .12, .18, .55); for (const z of [.02, .32]) { const w = grp(g, s * .08, .22, z); w.s = s; add(w, ball(.5, 16), m, s * .55, 0, 0, { s: [1.1, .05, .26], flat: 1 }); l.push(w) } } g.tick = (t, on) => { l.forEach((w, i) => w.rotation.z = w.s * Math.sin(t * (on ? 30 : 4) + i) * .28) }; return g }, '맑은 날 풀밭을 살펴보자!', 3],
  ['매미', 'tree', null, () => { const g = grp(), m = mat('#e6f7e0', { transparent: true, opacity: .75 }); add(g, ball(.4, 22), '#5b6b3f', 0, .3, -.1, { s: [.85, .75, 1.5] }); add(g, ball(.34, 18), '#3f4c2c', 0, .34, .5, { s: [1.15, .8, .7] }); for (const s of [-1, 1]) { add(g, ball(.12, 12), '#ff8a48', s * .34, .42, .6); add(g, ball(.5, 16), m, s * .3, .46, -.42, { s: [.55, .1, 1.5], r: [0, s * -.22, s * -.4], flat: 1 }) } ntLegs(g, '#3f4c2c', .4); return g }, '나무를 흔들어 보자!', 3],
  ['사슴벌레', 'tree', null, ntBeetle('#3a2620', g => { for (const s of [-1, 1]) add(g, tube([[s * .1, .32, .92], [s * .34, .36, 1.2], [s * .28, .4, 1.5], [s * .08, .42, 1.66]], [.09, .08, .06, .02], 12, 8), '#5a3426') }), '나무를 흔들어 보자!', 2],
  ['장수풍뎅이', 'tree', null, ntBeetle('#6b3a22', g => { add(g, tube([[0, .4, .9], [0, .66, 1.2], [0, 1.02, 1.36]], [.1, .08, .06], 12, 8), '#4c2817'); for (const s of [-1, 1]) add(g, tube([[0, .98, 1.35], [s * .16, 1.12, 1.42], [s * .24, 1.28, 1.44]], [.06, .05, .02], 8, 8), '#4c2817'); add(g, tube([[0, .56, .5], [0, .8, .72]], [.09, .02], 8, 8), '#4c2817') }), '나무를 흔들어 보자!', 2],
  ['반딧불이', 'air', ['night'], () => { const g = grp(), l = glow('#e4ff5a', 1), w = [-1, 1].map(s => { const q = grp(g, s * .1, .3, .05); q.s = s; add(q, ball(.36, 14), mat('#c9d3ea', { transparent: true, opacity: .8 }), s * .26, 0, -.1, { s: [1, .1, .7], flat: 1 }); return q }); add(g, ball(.24, 16), '#3a3347', 0, .2, .15, { s: [.9, .8, 1.3] }); add(g, ball(.16, 14), '#ff7a59', 0, .24, .5); ntEyes(g, .1, .3, .6, .06); add(g, ball(.27, 18), l, 0, .18, -.32, { flat: 1 }); const h = add(g, ball(.5, 16), new T.MeshBasicMaterial({ color: '#e4ff5a', transparent: true, opacity: .28, depthWrite: false }), 0, .18, -.32, { flat: 1 }); h.castShadow = h.receiveShadow = false; g.own = 1; g.tick = (t, on) => { h.scale.setScalar(1 + Math.sin(t * 2.6) * .35); for (const q of w) q.rotation.z = q.s * (.3 + Math.sin(t * (on ? 26 : 4)) * .4) }; return g }, '밤에 풀밭을 살펴보자!', 5],
  ['달팽이', 'ground', ['rain'], () => { const g = grp(), c = '#f2c58f'; add(g, capsule(.17, .95), c, 0, .16, .1, { r: [1.57, 0, 0] }); add(g, ball(.46, 26), '#d9824f', 0, .62, -.12, { s: [.62, 1, 1] }); for (const s of [-1, 1]) { add(g, torus(.27, .055), '#a5573a', s * .22, .62, -.12, { r: [0, 1.57, 0], flat: 1 }); add(g, torus(.11, .05), '#a5573a', s * .28, .62, -.12, { r: [0, 1.57, 0], flat: 1 }); add(g, thin(.03, .28), c, s * .1, .48, .7, { r: [.25, 0, s * -.2] }); add(g, ball(.08, 10), W, s * .14, .68, .75, { flat: 1 }); add(g, ball(.05, 8), K, s * .14, .69, .81, { flat: 1 }) } add(g, ball(.2, 16), c, 0, .28, .66); return g }, '비 오는 날 풀밭을 살펴보자!', 5],
  ['겨울나방', 'air', ['snow'], ntFly('#eef3fb', '#b9c6e6', '#8b93b8'), '눈 오는 날 살펴보자!', 5],
  ['무지개나비', 'air', ['sun', 'rain', 'snow', 'night'], ntRain, '아주 가끔 나타나! 잘 살펴보자!', .5, 'main rain'],
  // 무지개마을
  ['하늘나비', 'air', ALLW, ntFly('#9fe8ff', '#c9b4ff', '#5566a8'), '무지개마을에 살아!', 4, 'rain'],
  ['꽃사마귀', 'ground', ALLW, () => { const g = grp(), c = '#ffb3d1', d = '#ff8fbd'; add(g, capsule(.15, .9), c, 0, .42, -.25, { r: [1.3, 0, 0] }); for (const s of [-1, 1]) { add(g, ball(.3, 14), d, s * .2, .46, -.5, { s: [.6, .18, 1.5], r: [.1, s * .2, s * -.3], flat: 1 }); add(g, tube([[s * .12, .6, .2], [s * .4, .78, .42], [s * .34, .4, .62], [s * .2, .62, .78]], [.06, .08, .07, .03], 12, 8), d); add(g, thin(.018, .35), d, s * .12, 1.16, .55, { r: [.5, 0, s * -.35], flat: 1 }) } add(g, capsule(.11, .3), c, 0, .68, .26, { r: [.5, 0, 0] }); add(g, ball(.23, 16), c, 0, .93, .46, { s: [1.25, .85, .85] }); ntEyes(g, .2, 1, .56, .085); ntLegs(g, d, .36, .2); return g }, '무지개마을에 살아!', 3, 'rain'],
  ['비단벌레', 'tree', null, ntBeetle('#2fbf8f', g => { for (const s of [-1, 1]) { add(g, ball(.16, 14), '#ff5f78', s * .24, .52, -.16, { s: [.55, .5, 4.2], flat: 1 }); add(g, ball(.14, 12), '#ffd93b', s * .24, .57, .42, { s: [.6, .5, 1.4], flat: 1 }); add(g, thin(.018, .4), '#1e6e6a', s * .2, .5, 1.05, { r: [1.1, 0, s * -.5], flat: 1 }) } }), '무지개마을 나무에 살아!', 3, 'rain'],
  // 햇살마을
  ['꿀벌', 'air', ALLW, () => { const g = grp(), m = mat('#eaf8ff', { transparent: true, opacity: .8 }), l = []; add(g, ball(.34, 20), '#ffc52e', 0, .2, -.1, { s: [.95, .9, 1.35] }); for (const z of [-.3, -.02]) add(g, torus(z < -.1 ? .27 : .32, .06), '#4a3322', 0, .2, z, { s: [.98, .94, 1], flat: 1 }); add(g, ball(.25, 16), '#ffd966', 0, .24, .44); ntEyes(g, .12, .3, .62, .08); add(g, cyl(.005, .05, .18, 8), '#4a3322', 0, .18, -.62, { r: [-1.57, 0, 0] }); for (const s of [-1, 1]) { const w = grp(g, s * .12, .46, .02); w.s = s; add(w, ball(.32, 14), m, s * .28, 0, -.05, { s: [1.1, .1, .75], flat: 1 }); l.push(w); add(g, thin(.02, .22), '#4a3322', s * .1, .56, .58, { r: [.5, 0, s * -.4], flat: 1 }) } g.tick = (t, on) => { for (const w of l) w.rotation.z = w.s * (.25 + Math.sin(t * (on ? 40 : 6)) * .35) }; return g }, '햇살마을에 살아!', 4, 'sun'],
  ['노랑무당벌레', 'ground', ALLW, () => { const g = BUGS[2][3](); g.traverse(o => { if (o.isMesh && o.material === mat('#ff4b3e')) o.material = mat('#ffcb2e') }); return g }, '햇살마을에 살아!', 3, 'sun'],
  ['하늘소', 'tree', null, ntBeetle('#3a4a8c', g => { for (const s of [-1, 1]) { for (const [x, z] of [[.22, -.5], [.3, -.1], [.18, .2]]) add(g, ball(.09, 10), W, s * x, .62, z, { s: [1, .5, 1], flat: 1 }); add(g, tube([[s * .12, .42, .9], [s * .5, .7, 1.1], [s * .95, .75, .6], [s * 1.2, .6, -.2]], [.045, .04, .035, .02], 16, 8), '#25305e') } }), '햇살마을 나무에 살아!', 3, 'sun'],
  // 공룡 마을
  ['왕잠자리', 'air', ALLW, () => { const g = BUGS[4][3](), t = g.tick; g.traverse(o => { if (o.isMesh && o.material === mat('#ff5a48')) o.material = mat('#3fae67'); else if (o.isMesh && o.material === mat('#e8482c')) o.material = mat('#58a6ff') }); g.children.forEach(o => { o.scale.multiplyScalar(1.5); o.position.multiplyScalar(1.5) }); g.tick = t; return g }, '공룡 마을에 살아!', 3, 'dino'],
  ['공벌레', 'ground', ALLW, () => { const g = grp(); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .4; add(g, ball(.42 - Math.abs(i - 2.5) * .03, 18), i % 2 ? '#7d86a8' : '#98a1c2', 0, .06 + Math.cos(a) * .3, Math.sin(a) * .8, { s: [1.1, .85, .42], r: [a, 0, 0] }) } add(g, ball(.24, 14), '#98a1c2', 0, .26, .8); ntEyes(g, .13, .34, .95, .075); for (const s of [-1, 1]) add(g, thin(.018, .25), '#5f6788', s * .12, .48, 1.02, { r: [.8, 0, s * -.5], flat: 1 }); ntLegs(g, '#5f6788', .42, .1); return g }, '공룡 마을에 살아!', 4, 'dino'],
  ['세뿔풍뎅이', 'tree', null, ntBeetle('#5d8f3a', g => { add(g, ball(.5, 16), '#7fb552', 0, .58, .5, { s: [1.15, .9, .22], r: [-.5, 0, 0] }); for (const s of [-1, 1]) add(g, tube([[s * .24, .5, .8], [s * .32, .8, 1.15], [s * .3, 1.05, 1.5]], [.09, .07, .02], 12, 8), '#fff0d0'); add(g, tube([[0, .36, .95], [0, .5, 1.15], [0, .72, 1.25]], [.08, .06, .02], 10, 8), '#fff0d0') }), '공룡 마을 나무에 살아!', 3, 'dino'],
  // 놀이공원
  ['반짝나비', 'air', ALLW, ntFly('#ffd93b', '#ff5a80', '#8b5cf0'), '놀이공원에 살아!', 4, 'park'],
  ['줄무늬달팽이', 'ground', ALLW, () => { const g = BUGS[9][3](); g.traverse(o => { if (o.isMesh && o.material === mat('#d9824f')) o.material = mat('#ff5a5a'); else if (o.isMesh && o.material === mat('#a5573a')) o.material = mat('#ffffff'); else if (o.isMesh && o.material === mat('#f2c58f')) o.material = mat('#ffe08a') }); return g }, '놀이공원에 살아!', 3, 'park'],
  ['별풍뎅이', 'tree', null, ntBeetle('#ff6b5e', g => { for (const s of [-1, 1]) for (const [x, y, z, r] of [[.25, .64, -.5, .15], [.28, .68, .02, .18]]) add(g, starGeo(r, .05), '#ffe052', s * x, y, z, { r: [0, 1.57, 1.57 + s * .3], flat: 1 }); add(g, ball(.14, 12), '#58a6ff', 0, .62, .84); }), '놀이공원 나무에 살아!', 3, 'park'],
  // 과자 도시
  ['솜사탕나비', 'air', ALLW, () => { const g = grp(), l = [-1, 1].map(s => { const w = grp(g, s * .06, .1, 0); w.s = s; for (const [x, z, r, c] of [[.35, .25, .3, '#ffb3d9'], [.66, .32, .27, '#ffd0e8'], [.5, .05, .28, '#ffc2e0'], [.32, -.3, .26, '#bfe3ff'], [.55, -.35, .22, '#d6eeff']]) add(w, ball(r, 14), c, s * x, 0, z, { s: [1, .45, 1], flat: 1 }); return w }); add(g, capsule(.1, .6), '#a5673f', 0, .1, 0, { r: [1.57, 0, 0] }); add(g, ball(.18, 14), '#a5673f', 0, .15, .46); ntEyes(g, .09, .22, .58, .065); g.tick = (t, on) => { for (const w of l) w.rotation.z = w.s * (.25 + Math.sin(t * (on ? 13 : 3)) * (on ? .7 : .3)) }; return g }, '과자 도시에 살아!', 4, 'candy'],
  ['젤리애벌레', 'ground', ALLW, () => { const g = grp(), cs = ['#ff7a90', '#ffb04a', '#ffe25c', '#6fd68a', '#6fbcff'], l = cs.map((c, i) => add(g, ball(.32 - i * .025, 18), mat(c, { roughness: .2, transparent: true, opacity: .9 }), 0, .3, .55 - i * .38)); ntEyes(g, .13, .4, .82, .08); for (const s of [-1, 1]) { add(g, thin(.02, .2), '#e0556f', s * .12, .66, .62, { r: [.2, 0, s * -.4], flat: 1 }); add(g, ball(.06, 10), '#ffd93b', s * .17, .8, .66, { flat: 1 }) } g.own = 1; g.tick = t => l.forEach((m, i) => m.position.y = .3 + Math.max(0, Math.sin(t * 3 - i * .8)) * .1); return g }, '과자 도시에 살아!', 3, 'candy'],
  ['초코풍뎅이', 'tree', null, ntBeetle('#6b3f28', g => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .12 + i * .035; add(g, thin(.03, .09), ['#ff8fc4', '#ffe052', '#8fe3ff', '#ffffff'][i % 4], Math.sin(a) * r, .67 - r * r * .5, -.2 + Math.cos(a) * r * 1.3, { r: [1.57, 0, i], flat: 1 }) } add(g, ball(.3, 14), '#fff3e0', 0, .5, .44, { s: [1.1, .5, .6] }) }), '과자 도시 나무에 살아!', 3, 'candy']
];
const bugIn = (i, t) => (BUGS[i][6] || 'main').split(' ').includes(t); // 그 마을에 사는 곤충인지
const ntPic = i => thumb('bug' + i, () => { const g = BUGS[i][3](); g.tick?.(1.2, 0); g.rotation.set(BUGS[i][1] === 'air' ? .75 : .2, BUGS[i][1] === 'air' ? 0 : .7, 0); return g });

/* ---------- 화석 ---------- */
const NTB = '#fbf0d6', NTB2 = '#e6d3a8';
// 티라노 뼈 다섯 조각은 박물관에서 하나로 이어진다(앞이 +x)
const RBONE = {
  skull: g => { const h = grp(g, 3.1, 4.9, 0); add(h, rbox(1.5, 1, 1, .36), NTB, 0, .15, 0); add(h, rbox(1.4, .6, .8, .22), NTB, .95, 0, 0); add(h, rbox(2, .3, .78, .13), NTB2, .6, -.62, 0, { r: [0, 0, -.16] }); for (const z of [-1, 1]) { add(h, ball(.25, 16), K, .15, .34, z * .42, { s: [1, 1, .5], flat: 1 }); add(h, ball(.1, 10), K, 1.4, .18, z * .36, { flat: 1 }); for (let i = 0; i < 5; i++) add(h, cyl(.085, .005, .24, 6), W, .5 + i * .25, -.36, z * .32) } },
  spine: g => { [[2.3, 4.35], [1.75, 3.95], [1.15, 3.7], [.5, 3.55], [-.15, 3.45], [-.8, 3.35]].forEach(([x, y], i) => { add(g, ball(.27, 14), NTB, x, y, 0, { s: [1.05, .9, .9] }); add(g, cyl(.02, .12, .4, 6), NTB2, x, y + .34, 0, { s: [1, 1, .5] }) }) },
  rib: g => { for (let i = 0; i < 4; i++) for (const s of [-1, 1]) add(g, tube([[1.4 - i * .55, 3.65 - i * .06, 0], [1.45 - i * .55, 3.2, s * .72], [1.55 - i * .55, 2.6, s * .7], [1.7 - i * .5, 2.2, s * .2]], [.09, .1, .09, .05], 14, 8), NTB); for (const s of [-1, 1]) add(g, capsule(.09, .5), NTB, 2, 3.15, s * .6, { r: [0, 0, .8] }) },
  leg: g => { for (const s of [-1, 1]) { add(g, capsule(.2, 1), NTB, -.5, 2.65, s * .6, { r: [0, 0, .5] }); add(g, ball(.27, 14), NTB, -.18, 2.05, s * .6); add(g, capsule(.15, 1), NTB, -.45, 1.4, s * .6, { r: [0, 0, -.5] }); add(g, ball(.2, 12), NTB, -.7, .8, s * .6); add(g, capsule(.13, .5), NTB, -.6, .5, s * .6, { r: [0, 0, .2] }); for (const t of [-.2, 0, .2]) add(g, capsule(.09, .4), NTB, -.2, .16, s * .6 + t, { r: [0, t * -1.5, 1.57] }) } add(g, rbox(1, .5, 1.3, .2), NTB2, -.75, 3.2, 0) },
  tail: g => { for (let i = 0; i < 8; i++) add(g, ball(.25 - i * .022, 12), NTB, -1.35 - i * .5, 3.25 - Math.sin(i * .3) * .5 + i * .02, 0, { s: [1.2, .9, .9] }) }
};
const FOSSILS = [
  ['티라노 머리뼈', () => mk(RBONE.skull), 'skull'], ['티라노 등뼈', () => mk(RBONE.spine), 'spine'], ['티라노 갈비뼈', () => mk(RBONE.rib), 'rib'], ['티라노 다리뼈', () => mk(RBONE.leg), 'leg'], ['티라노 꼬리뼈', () => mk(RBONE.tail), 'tail'],
  ['암모나이트', () => mk(g => { add(g, ball(1, 30), '#c9a57a', 0, 1, 0, { s: [1, 1, .42] }); for (const z of [-1, 1]) for (let i = 0; i < 3; i++) add(g, torus(.82 - i * .27, .13 - i * .015), i % 2 ? '#a57f55' : '#b8925f', 0, 1, z * (.2 + i * .1), { flat: 1 }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; add(g, capsule(.035, .3), '#8f6b45', Math.cos(a) * .82, 1 + Math.sin(a) * .82, .32, { r: [0, 0, a + 1.57], flat: 1 }) } })],
  ['공룡 알 화석', () => mk(g => { for (const [x, z, s, c] of [[0, .25, 1, '#d8c3a0'], [-.9, -.2, .82, '#c7ad86'], [.85, -.25, .86, '#cdb691']]) { add(g, ball(.72 * s, 24), c, x, .8 * s, z, { s: [.86, 1.2, .86] }); for (const [a, y] of [[0, .95], [.6, .5], [-.6, .7]]) add(g, ball(.09, 8), '#9d8360', x + Math.sin(a) * .58 * s, y * s, z + Math.cos(a) * .6 * s, { flat: 1 }) } add(g, cyl(1.7, 1.8, .22, 30), '#a88a63', 0, .1) })],
  ['공룡 발자국', () => mk(g => { const q = grp(g, 0, 1.15, 0); q.rotation.x = 1.15; add(q, cyl(1.35, 1.4, .3, 9), '#c2a57c', 0, 0, 0); add(q, ball(.42, 18), '#6b5236', 0, .14, .3, { s: [1, .25, 1], flat: 1 }); for (const a of [-.55, 0, .55]) add(q, ball(.24, 14), '#6b5236', Math.sin(a) * .85, .14, .3 - Math.cos(a) * .85, { s: [.8, .3, 1.9], r: [0, -a, 0], flat: 1 }) })]
];
const ntFosPic = i => thumb('fos' + i, () => { const g = FOSSILS[i][1](); g.rotation.y = i < 5 ? -.5 : .2; return g });

/* ---------- 나무 열매 ---------- */
const NTFRUIT = {
  apple: ['사과', g => { add(g, ball(.3, 18), '#ff4b3e', 0, 0, 0, { s: [1, .92, 1] }); add(g, cyl(.02, .02, .2, 6), wood2, 0, .32) }], orange: ['귤', g => { add(g, ball(.28, 18), '#ff9a2e', 0, 0, 0, { s: [1, .85, 1] }); add(g, ball(.09, 8), '#3fae67', 0, .23, 0, { s: [1, .4, 1] }) }],
  peach: ['복숭아', g => { add(g, ball(.31, 18), '#ffa8b8'); add(g, ball(.2, 14), '#ff7f98', .12, .05, .14); add(g, ball(.13, 8), '#3fae67', .1, .3, 0, { s: [1.4, .3, .7], r: [0, 0, .5] }) }], pear: ['배', g => { add(g, ball(.29, 18), '#e8d36a'); add(g, ball(.19, 14), '#e8d36a', 0, .26); add(g, cyl(.02, .02, .2, 6), wood2, 0, .5) }],
  cherry: ['체리', g => { for (const s of [-1, 1]) { add(g, ball(.18, 14), '#e8203c', s * .17, -.05); add(g, cyl(.015, .015, .4, 6), '#3fae67', s * .09, .22, 0, { r: [0, 0, s * .45] }) } }], cone: ['솔방울', g => { add(g, ball(.24, 14), '#9a6238', 0, 0, 0, { s: [.9, 1.2, .9] }); for (let i = 0; i < 4; i++) add(g, cyl(.05, .27 - Math.abs(i - 1.2) * .05, .1, 9), i % 2 ? '#7d4c29' : '#b5784a', 0, .2 - i * .14) }]
};
const NTKIND = ['apple', 'orange', 'peach', 'pear', 'cherry'];
// 나무에 달린 열매 자리: 둥근 나무, 뾰족한 나무. 마을마다 다른 나무는 woods.js
const HANGAT = [[[.75, 2.35, 1.22], [-.8, 2.45, 1.08]], [[.95, 1.7, .75], [-.75, 1.95, .95]]];
function ntHang(t) { t.fr = 2; t.m = (t.at || HANGAT[t.k ? 1 : 0]).map(p => { const g = grp(t.g, ...p); (WMAT[t.f] || NTFRUIT[t.f])[1](g); g.traverse(o => o.castShadow = false); g.scale.setScalar(.01); g.to = (t.k ? 1 : 1.15) / t.s; return g }) }
const FELL = { apple: '사과가 떨어졌다! 주워 보자!', orange: '귤이 떨어졌다! 주워 보자!', peach: '복숭아가 떨어졌다! 주워 보자!', pear: '배가 떨어졌다! 주워 보자!', cherry: '체리가 떨어졌다! 주워 보자!', cone: '솔방울이 떨어졌다! 주워 보자!', rbow: '무지개 열매가 떨어졌다! 주워 보자!', lemon: '레몬이 떨어졌다! 주워 보자!', coco: '코코넛이 떨어졌다! 주워 보자!', amber: '꿀보석이 떨어졌다! 주워 보자!', popcorn: '팝콘이 떨어졌다! 주워 보자!', gum: '알사탕이 떨어졌다! 주워 보자!' };
// 한 번 흔들 때마다 열매가 하나씩 떨어진다. 두 개를 다 떨어뜨리면 5~7분 뒤에 다시 열린다. 가지와 잎은 가끔 함께 떨어진다
function ntShake(t) {
  const ta = Math.atan2(P.x - t.x, P.z - t.z), top = (t.tall || 3) * t.s, fall = (g, k, a, r, y) => { g.scale.setScalar(1.25); g.position.set(t.x, y, t.z); V.sc.add(g); ntDrop(g, k, t.x + Math.sin(a) * r, t.z + Math.cos(a) * r, WMAT[k] || NTFRUIT[k] ? t : null) };
  t.sh = 1; P.h = Math.atan2(t.x - P.x, t.z - P.z); kid.pose = 'work'; snd.step(); for (const d of [0, .18, .36]) noise(d, .16, 2600, .14, 1500);
  burst(V.sc, t.x, top, t.z, weather === 'snow' ? ['#fff', '#e6f4ff'] : { rbow: undefined, lemon: ['#c8e24a', '#ffe13d'], popcorn: ['#fff6da', '#ffe28a'], gum: ['#ff9cc8', '#fff3f8'] }[t.kind] || ['#54c274', '#7bdc90', '#3fae67'], 14, 3); talk('흔들흔들!');
  chain([.75], [.01, () => {
    kid.pose = 'stand'; const n = t.fr; if (n) { const g = t.far ? 0 : t.m.pop(); t.fr--; if (!t.fr) t.grow = (t.far ? now : 0) + rnd(300, 420); let y = top; if (t.far) { y = t.at[t.fr] ? t.at[t.fr][1] * t.s : top; woodHang(t) } else if (g) { g.getWorldPosition(v3); y = v3.y; g.parent?.remove(g) } const f = mk((WMAT[t.f] || NTFRUIT[t.f])[1]); fall(f, t.f, ta + pick([-1, 1]) * rnd(.7, 1.2), rnd(2.2, 2.8), y); if (Math.random() < .35) fall(mk(woodM), 'wood', ta + 1.9, 2.1, top * .8); if (Math.random() < .35) fall(mk(leafM), 'leaf', ta - 1.8, 2.1, top * .9) }
    const q = Math.random(), a = ta + pick([-1, 1]) * 1.2, x = t.x + Math.sin(a) * 2.2, z = t.z + Math.cos(a) * 2.2, l = BUGS.map((b, i) => i).filter(i => BUGS[i][1] === 'tree' && bugIn(i, townAt(t.x, t.z)));
    if (l.length && (q < (n ? .2 : .08) || (n && !l.some(i => S.nt.bug[i]) && q < .45))) { ntPut(ntPickOf(l), x, z, top); setTimeout(() => talk('나무에서 곤충이 떨어졌어! 살금살금 가 보자!'), 500) }
    else if (n && q > .94) { const g = mk(giftM); fall(g, 'gift', a, 2.2, top); g.scale.setScalar(.34); setTimeout(() => talk('우와, 선물 상자도 떨어졌어!'), 500) }
    else talk(n ? FELL[t.f] : '열매가 자라고 있어! 조금만 기다리자!')
  }]);
}
function ntDrop(g, k, x, z, t) { const q = { x, z }; ntFree(q, .5); NT.drops.push({ g, k, t, x0: g.position.x, y0: g.position.y, z0: g.position.z, x: q.x, z: q.z, a: 0, life: 240 }) }
function ntTake(d) {
  V.sc.remove(d.g); NT.drops.splice(NT.drops.indexOf(d), 1); burst(V.sc, d.x, .8, d.z, ['#ffd93b', '#fff3b8'], 10, 4); if (d.k === 'gift') { snd.yay(); cheer(); stars(5); return talk('선물이다! 별 다섯 개!') }
  S.nt.it[d.k] = (S.nt.it[d.k] || 0) + 1; ntSave(); snd.star(); if (!d.t) return talk(d.k === 'leaf' ? '나뭇잎을 주웠다!' : '나뭇가지를 주웠다!'); if ((d.t.got = (d.t.got || 0) + 1) < 2) return say((WMAT[d.k] || NTFRUIT[d.k])[0] + '!'); d.t.got = 0; stars(2); cheer(); talk('다 주웠어! 별 두 개!');
}

/* ---------- 곤충 잡기 ---------- */
const ntRoad = (x, z) => (Math.abs(Math.abs(x) - 27) < 5.5 && Math.abs(z - 2) < 21.5) || (Math.abs(Math.abs(z - 2) - 16) < 5.5 && Math.abs(x) < 32) || (x > 37 && x < 51 && z > -23 && z < 27) || Math.hypot(x, z - 2) < 9;
const ntClear = (x, z, m) => V.obs.every(o => o.r ? Math.hypot(x - o.x, z - o.z) > o.r + m : Math.abs(x - o.x) > o.w + m || Math.abs(z - o.z) > o.d + m);
function ntFree(q, r) { for (let i = 0; i < 3; i++) for (const o of V.obs) { const dx = q.x - o.x, dz = q.z - o.z; if (o.r) { const d = Math.hypot(dx, dz) || .01; if (d < o.r + r) { q.x = o.x + dx / d * (o.r + r); q.z = o.z + dz / d * (o.r + r) } } else { const a = o.w + r - Math.abs(dx), b = o.d + r - Math.abs(dz); if (a > 0 && b > 0) a < b ? q.x += Math.sign(dx || 1) * a : q.z += Math.sign(dz || 1) * b } } }
const ntPickOf = l => { let r = Math.random() * l.reduce((a, i) => a + BUGS[i][5] * (S.nt.bug[i] ? 1 : 2), 0); return l.find(i => (r -= BUGS[i][5] * (S.nt.bug[i] ? 1 : 2)) < 0) ?? l[0] };
// 돌아다니는 곤충은 몸과 날개를 한 덩어리씩 굽는다. 구운 모양은 같은 곤충끼리 함께 쓴다. 날개 말고 다른 조각이 따로 움직이는 곤충은 own을 적는다
const BUGG = {};
function bugM(i) { const m = BUGS[i][3](); if (m.own) return m; const l = [m, ...m.children.filter(c => c.s)]; if (!BUGG[i]) { bake(l); BUGG[i] = l.map(j => j.children.filter(c => c.isMesh)); return m } const w = l.slice(1); l.forEach((j, n) => { j.clear(); for (const c of BUGG[i][n]) j.add(c.clone()) }); for (const c of w) m.add(c); return m }
function ntPut(i, x, z, y = 0) {
  const g = grp(V.sc, x, y, z), m = bugM(i); m.scale.setScalar(BUGS[i][1] === 'air' ? .85 : .72); m.traverse(o => o.castShadow = o.castShadow && BUGS[i][1] !== 'air'); g.add(m); const b = { i, g, m, x, z, hx: x, hz: z, h: rnd(0, 6), t: rnd(0, 6), s: 0, kind: BUGS[i][1] === 'air' ? 'air' : 'ground', fall: y, rest: rnd(.5, 2) };
  b.a = V.act(g, BUGS[i][0], x, z, 1.25, () => ntSwing(b), 2.6); b.a.v = '잡기'; b.a.calm = 1; b.a.small = 2; NT.bugs.push(b); return b;
}
function ntGone(b) { V.sc.remove(b.g); NT.bugs.splice(NT.bugs.indexOf(b), 1); V.acts.splice(V.acts.indexOf(b.a), 1); V.picks.splice(V.picks.indexOf(b.g), 1) }
const ntIsle = t => ({ rain: N2, sun: N3, park: PKC, candy: CDC })[t] || { x: 0, z: 0, r: 64 };
function ntSpawn(w) { const c = ntIsle(w); for (let n = 0; n < 12; n++) { const a = rnd(0, 6.283), r = rnd(8, 18), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r; const t = townAt(x, z), l = BUGS.map((b, i) => i).filter(i => BUGS[i][2]?.includes(weather) && bugIn(i, t)); if (!l.length || Math.hypot(x - c.x, z - c.z) > c.r - 7 || (c.r === 64 && ntRoad(x, z)) || (ROADS[t] && onRoad(t, x, z)) || !ntClear(x, z, 1.3) || NT.bugs.some(b => Math.hypot(b.x - x, b.z - z) < 5)) continue; return ntPut(ntPickOf(l), x, z) } }
function ntNet() { if (!NT.net) { const g = NT.net = grp(null, 0, -.45, .02); add(g, cyl(.035, .045, 1.5, 8), '#d99a5b', 0, -.55); add(g, torus(.42, .045), '#58a6ff', 0, -1.7, 0); add(g, G('ntbag', () => new T.SphereGeometry(.42, 16, 10, 0, 6.3, 0, 1.6)), mat('#dff5ff', { transparent: true, opacity: .55, side: 2 }), 0, -1.7, 0, { r: [-1.57, 0, 0], s: [1, 1.3, 1], flat: 1 }) } kid.arms[1].add(NT.net); NT.net.visible = true }
function ntSwing(b) {
  if (!NT.bugs.includes(b)) return; b.held = 1; P.h = Math.atan2(b.x - P.x, b.z - P.z); kid.g.rotation.y = P.h; ntNet(); kid.pose = 'lift'; opMark('bug');
  const slip = !b.slip && b.kind === 'air' && Object.keys(S.nt.bug).length && Math.random() < .3;
  chain([.5], [.3, () => { kid.pose = 'sit'; if (!b.w) { b.w = 1; noise(0, .2, 1200, .2, 3000) } }], [.01, () => {
    b.held = 0; b.w = 0; NT.net.visible = false; kid.pose = 'stand'; if (slip) { b.slip = 1; b.dash = 1; const a = P.h + rnd(-.8, .8); const c = ntIsle(townAt(b.x, b.z)), e = (c.r - 9) * .7; b.hx = clamp(b.x + Math.sin(a) * 6, c.x - e, c.x + e); b.hz = clamp(b.z + Math.cos(a) * 6, c.z - e, c.z + e); snd.no(); return talk('앗, 날아갔다! 살금살금 다시 가 보자!') } ntGot(b)
  }]);
}
function ntCard(pic, name, sub, n) { chatOff(); const c = $('catch'); c.innerHTML = `<img alt="" src="${pic}"><b>${name}</b><span>${sub} ${ico('star')}${n}</span>`; c.hidden = false; $('toast').classList.remove('on'); clearTimeout(SEA.ct); SEA.ct = setTimeout(() => c.hidden = true, 2800) }
function ntGot(b) {
  const i = b.i, n = S.nt.bug[i] || 0; S.nt.bug[i] = n + 1; if (!n) S.nt.nw.push('b' + i); ntSave(); did('bug'); ntGone(b); if (NT.find) ntStop(); snd.yay(); cheer(2.2); burst(V.sc, b.x, 1.4, b.z, undefined, 24, 6); stars(n ? 1 : 3); ntCard(ntPic(i), BUGS[i][0], n ? `${n + 1}마리째!` : '새 곤충!', n ? 1 : 3); say(n ? `${BUGS[i][0]}, 또 잡았네!` : `${BUGS[i][0]}! 새 곤충을 잡았다!`); if (!n) ntAll('ab', BUGS, S.nt.bug, 20, '곤충을 모두 모았어! 별 스무 개!') || ntTell()
}
function ntAll(k, l, got, s, t) { if (S.nt[k] || !l.every((_, i) => got[i])) return 0; S.nt[k] = 1; ntSave(); setTimeout(() => { stars(s); snd.yay(); talk(t) }, 3000); return 1 }
const ntTell = () => { if (!S.nt.told2) { S.nt.told2 = 1; ntSave(); setTimeout(() => mode === 'town' && talk('박물관에 가면 직접 전시할 수 있어! 다리 가는 길 옆에 있어!'), 3200) } };
// 물고기도 처음 잡으면 전시할 것이 된다. fish.js의 gotFish가 적는 S.sea.fish를 앞뒤로 견줘 알아낸다
gotFish = (f => (...a) => { const had = { ...S.sea.fish }, r = f(...a), l = Object.keys(S.sea.fish).filter(i => S.sea.fish[i] && !had[i]).map(i => 's' + i).filter(k => !S.nt.nw.includes(k)); if (l.length) { S.nt.nw.push(...l); ntSave(); ntTell() } return r })(gotFish);
function ntBugs(dt) {
  const ok = started && wdTown(); if (ok && P.y < 6 && (NT.t -= dt) < 0) { NT.t = 2.5; if (NT.bugs.length < 5) ntSpawn(ok) }
  for (const b of [...NT.bugs]) {
    const d = Math.hypot(P.x - b.x, P.z - b.z), w = BUGS[b.i][2]; if ((d > 34 || (w && !w.includes(weather) && d > 9)) && !b.held) { ntGone(b); continue } b.t += dt; let y = 0, v = 0;
    if (b.held) { b.m.tick?.(b.t, 0); continue } if (b.fall > 0) { b.fall = Math.max(0, b.fall - dt * 5); b.g.position.y = b.fall; continue }
    if (b.kind === 'air') { const a = b.t * .7, k = b.dash ? 7 : 1.5, tx = b.hx + Math.sin(a) * 2, tz = b.hz + Math.sin(a * 1.6) * 1.5, dx = tx - b.x, dz = tz - b.z, e = Math.hypot(dx, dz) || .01; if (b.dash && e < 1.2) b.dash = 0; const m = Math.min(e, k * dt * (d < 2.6 && !b.dash ? .15 : 1)); b.x += dx / e * m; b.z += dz / e * m; b.h += angle(Math.atan2(dx, dz) - b.h) * Math.min(1, dt * 3); y = 1.25 + Math.sin(b.t * 2.2) * .25; v = 1; if (BUGS[b.i][0] === '무지개나비' && Math.random() < dt * 5) burst(V.sc, b.x, y, b.z, undefined, 1, 1.5, 3) }
    else if ((b.rest -= dt) < 0 && d > 2.6) { if (!b.go) { b.go = 1; b.h = rnd(0, 6.283); if (Math.hypot(b.x - b.hx, b.z - b.hz) > 2.5) b.h = Math.atan2(b.hx - b.x, b.hz - b.z); b.gt = BUGS[b.i][0] === '메뚜기' ? .5 : 1.6; b.g0 = b.gt } b.gt -= dt; const hop = b.g0 < 1, sp = hop ? 4 : BUGS[b.i][0] === '달팽이' ? .3 : .9; b.x += Math.sin(b.h) * sp * dt; b.z += Math.cos(b.h) * sp * dt; ntFree(b, .7); if (hop) y = Math.sin((1 - b.gt / b.g0) * 3.14) * 1.1; if (b.gt <= 0) { b.go = 0; b.rest = rnd(1, 3) } }
    b.m.tick?.(b.t, v); b.g.position.set(b.x, y, b.z); b.g.rotation.y = b.h; b.a.x = b.x; b.a.z = b.z;
  }
}

/* ---------- 화석 캐기: 날마다 세 곳이 반짝인다 ---------- */
const DIGAT = [[-24, -33], [30, -36], [-39, -34], [18, 6], [-20, 24], [-23, 30], [37, 48], [-52, 14], [54, 14], [-1, -50], [36, 20], [-32, -4], [24, -52], [3, 53], [-33, 33], [16, -8]];
const ntDay = () => { const t = today(); if (S.nt.d !== t) { S.nt.d = t; S.nt.dug = [] } let h = +t.replace(/-/g, ''); const l = DIGAT.map((_, i) => i), o = []; for (let i = 0; i < 3; i++) o.push(l.splice(Math.floor(wxRand(h * 7 + i) * l.length), 1)[0]); return o };
function ntCrack() { const g = grp(), m = mat('#6b4a2c', { roughness: 1 }); add(g, cyl(1.05, 1.05, .04, 26), '#c99b62', 0, .05, 0, { flat: 1 }); for (let i = 0; i < 5; i++) add(g, rbox(.17, .05, 1.5, .02), m, Math.sin(i * 1.2566) * .42, .08, Math.cos(i * 1.2566) * .42, { r: [0, i * 1.2566, 0], s: [1, 1, .6], flat: 1 }); g.sp = [0, 1, 2].map(i => add(g, starGeo(.16, .06), glow('#ffe27a', 1), 0, .5, 0, { flat: 1 })); return g }
function ntSpots() { for (const s of NT.spots) { V.sc.remove(s.g); V.acts.splice(V.acts.indexOf(s.a), 1); V.picks.splice(V.picks.indexOf(s.g), 1) } NT.day = today(); NT.spots = ntDay().filter(i => !S.nt.dug.includes(i)).map(i => { const [x, z] = DIGAT[i], q = { x, z }; ntFree(q, 1.6); const g = ntCrack(); g.position.set(q.x, 0, q.z); V.sc.add(g); const s = { i, g }; s.a = V.act(g, '반짝이는 땅', q.x, q.z, 1.2, () => ntDig(s), 2.4); s.a.v = '파 보기'; s.a.small = 1; return s }) }
function ntShovel() { if (!NT.sv) { const g = NT.sv = grp(null, 0, -.45, 0); add(g, cyl(.04, .04, 1, 8), '#d99a5b', 0, -.4); add(g, rbox(.36, .5, .08, .06), '#aab2d0', 0, -1.08, 0); add(g, rbox(.34, .08, .08, .03), '#ff5a48', 0, .1, 0) } kid.arms[1].add(NT.sv); NT.sv.visible = true }
function ntDig(s) {
  if (!NT.spots.includes(s)) return; const { x, z } = s.a; P.h = Math.atan2(x - P.x, z - P.z); ntShovel(); kid.pose = 'work'; talk('영차, 영차! 파 보자!'); for (const t of [0, .4, .8, 1.2]) noise(t, .16, 900, .2);
  chain([1.6, () => { if (Math.random() < .3) burst(V.sc, x, .4, z, ['#c99b62', '#8a6238'], 3, 4) }], [.01, () => {
    NT.sv.visible = false; kid.pose = 'stand'; S.nt.dug.push(s.i); const l = FOSSILS.map((_, i) => i), nw = l.filter(i => !S.nt.fos[i]), i = pick(nw.length ? nw : l), n = S.nt.fos[i] || 0; S.nt.fos[i] = n + 1; if (!n) S.nt.nw.push('f' + i); ntSave(); did('fos'); ntSpots();
    snd.yay(); cheer(2.4); burst(V.sc, x, 1.4, z, ['#ffd93b', '#fff3b8', '#c99b62'], 30, 7); stars(n ? 2 : 5); ntCard(ntFosPic(i), FOSSILS[i][0], n ? `${n + 1}개째!` : '새 화석!', n ? 2 : 5); if (Math.random() < .7) { gGet('gem'); setTimeout(() => talk('반짝이는 보석도 나왔다!'), n ? 2600 : 7000) } say(`${FOSSILS[i][0]}! 화석을 찾았다!`);
    if (!n) (i < 5 ? S.nt.ar ? 0 : [0, 1, 2, 3, 4].every(q => S.nt.fos[q]) && (S.nt.ar = 1, ntSave(), setTimeout(() => { stars(20); snd.yay(); talk('티라노 뼈를 다 모았어! 박물관에 가 보자! 별 스무 개!') }, 3000), 1) : 0) || ntTell();
  }]);
}

/* ---------- 밤: 별똥별 소원 ---------- */
const ntMeteor = (sc, x, y, z, vx, vy, s = 1, life = 1.6) => { const g = grp(sc, x, y, z); add(g, starGeo(.55 * s, .16), glow('#fff3a8', 1), 0, 0, 0, { r: [0, 1.57, 0], flat: 1 }); const t = add(g, G('ntail', () => { const q = new T.CylinderGeometry(.02, .3, 4.6, 10); q.translate(0, 2.3, 0); return q }), new T.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .55 }), 0, 0, 0, { s, flat: 1 }); t.castShadow = false; t.rotation.z = Math.atan2(vx, -vy); g.v = new T.Vector3(vx, vy, 0); g.g = 0; g.life = life; bits.push(g) };
function ntWish() {
  if (busy || mode !== 'town' || P.ride) return; $('b-wish').hidden = true; NT.wishT = rnd(45, 80); NT.sky = 1; P.tx = null; P.h = Math.PI; kid.g.rotation.y = P.h; kid.pose = 'lift'; talk('별똥별이다! 소원을 빌어 보자!'); let n = 0;
  chain([6, k => { if (k * 9 > n) { n++; const s = rnd(.7, 1.3); ntMeteor(V.sc, P.x - rnd(4, 13), rnd(13, 19), P.z - rnd(12, 18), rnd(8, 12), -rnd(5, 8), s, 2.2); tone(1200 + n * 90, 2000, 0, .5, 'sine', .05) } }], [.01, () => { NT.sky = 0; kid.pose = 'stand'; P.h = 0; cheer(); snd.star(); stars(2); burst(V.sc, P.x, 3, P.z, ['#ffe27a', '#fff'], 24, 5); talk('소원이 꼭 이루어질 거야! 별 두 개!') }]);
}
{ const b = document.createElement('button'); b.id = 'b-wish'; b.hidden = true; b.innerHTML = ico('wish') + '<b>소원 빌기</b>'; b.onclick = () => { snd.tap(); ntWish() }; document.body.append(b) }
function ntNight(dt) {
  const b = $('b-wish'), ok = started && weather === 'night' && !farOff() && !onPu() && !P.ride && !busy && !M.cur && !RC && !tag && !N.tag && !CALL && !edit && !GD.sit; if (!ok) { b.hidden = true; if (weather !== 'night') NT.wishT = Math.min(NT.wishT, 14); return }
  if ((NT.wishT -= dt) < 0) { NT.wishT = rnd(45, 80); NT.wishOn = 12; b.hidden = false; tone(1500, 2400, 0, .4, 'sine', .08); ntMeteor(V.sc, P.x - 12, 8, P.z - 13, 13, -2.4); if (!CHAT.on && !$('toast').classList.contains('on')) talk('별똥별이다! 소원 빌기를 눌러 봐!') } if (!b.hidden && (NT.wishOn -= dt) < 0) b.hidden = true;
}

/* ---------- 박물관 ---------- */
const MUS = { x: -6, z: -53.5 };
function makeMuseum() {
  const g = grp(), c = '#fff4e0', r = '#4f9fb8'; add(g, rbox(12, .5, 8.4, .15), '#d8cdb8', 0, .15, .3); add(g, rbox(10.8, 5, 6, .25), c, 0, 2.9, -.4); add(g, rbox(11.6, .5, 7.2, .15), W, 0, 5.5, 0); add(g, prism(11.4, 2.2, 6.6), r, 0, 5.75, 0); add(g, prism(8.6, 1.5, 6.8), c, 0, 5.9, 0);
  for (const x of [-4.6, -2.3, 2.3, 4.6]) { add(g, cyl(.38, .44, 4.6, 20), W, x, 2.8, 3); add(g, rbox(1.1, .35, 1.1, .1), W, x, 5.2, 3); add(g, rbox(1.1, .3, 1.1, .1), W, x, .5, 3) }
  for (const s of [-1, 1]) { add(g, rbox(.95, 2.9, .16, .08), r, s * .5, 1.9, 2.62); add(g, ball(.1, 10), '#ffd93b', s * .14, 1.8, 2.76); windowAt(g, s * 3.45, 2.6, 2.6, 1.1) } add(g, rbox(3.4, .28, 1.5, .1), '#cfc4ae', 0, .5, 3.6); add(g, rbox(4.2, .24, 2.2, .1), '#e0d5be', 0, .24, 3.9);
  const h = mk(RBONE.skull); h.scale.setScalar(.62); h.position.set(-2.2, 4, 3.6); g.add(h); sign(g, '박물관', '#e8705a', 3.6, 0, 4.35, 3.1); return g;
}
const MHALL = [['곤충', -14, '#d6f3cf', () => ntPic(0)], ['공룡', 0, '#ffe9c7', () => ntFosPic(0)], ['바다', 14, '#cdeeff', () => thumb('fish1', FISH[1][2])], ['보물', 28, '#e6d8fb', () => trePic(0)], ['마을 곤충', 42, '#d3f3e8', () => ntPic(14)]];
const ntShade = (g, m = mat('#59627f', { roughness: 1, transparent: true, opacity: .55 })) => { g.traverse(o => { if (o.isMesh) { o.material = m; o.castShadow = false } }); return g };
let musM = null; const BTOWN = ['rain', 'sun', 'dino', 'park', 'candy'], TTX = {}, townTex = t => { if (!TTX[t]) { TTX[t] = new T.TextureLoader().load(TOWNS[t].pic()); TTX[t].colorSpace = T.SRGBColorSpace } return TTX[t] };
openMuseum = function () {
  const m = { sc: new T.Scene(), lum: [2.3, 1.5, [6, 14, 13], 13], home: [MUS.x, MUS.z + 6.6, '박물관에 또 오자!'] }, sc = m.sc, L = [], TR = /^f[0-4]$/; let at = 1, cx = 0, idle = 0, sel = null, fly = null; sc.background = new T.Color('#f3e2c4');
  m.cam = a => { const w = a > 1, d = clamp((w ? 16.6 : 12.6) / 2 / Math.tan(.314) / a, 15.5, 46); return [cx, w ? 5.2 : 6, d, cx, w ? 2.35 : 2.6, 0] };
  const fl = texMat((() => { const t = floorTex(['#f0dcb8', 'tile']); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 8); return t })()); add(sc, new T.PlaneGeometry(112, 60), fl, 7, 0, 22, { r: [-1.57, 0, 0], flat: 1 });
  MHALL.forEach(([n, x], i) => { const c = ['#cfeecb', '#ffe3b8', '#bfe6fb', '#dccdf7', '#c6ecdc'][i]; add(sc, new T.PlaneGeometry(13.6, 22), c, x, 11, -4.2, { flat: 1 }); add(sc, rbox(13.7, .5, .24, .08), W, x, .25, -4.1); add(sc, rbox(13.7, .4, .3, .1), W, x, 9, -4.1); sign(sc, n, ['#3fae67', '#ff8a3d', '#3f7df0', '#8b5cf0', '#2f9e8e'][i], 3, x, 8, -3.95); for (const s of [-1, 1]) { add(sc, cyl(.36, .42, 22, 20), W, x + s * 7, 11, -3.4) } });
  // 모은 것 가운데 S.nt.nw에 있는 것은 아직 전시하지 않은 것(held)이라 그림자로 두고, 가방에서 골라 직접 놓으면 전시된다
  const show = (f, k, name, hint, got, x, y, z, big = 1) => { const p = grp(sc, x, y, z), held = !!got && S.nt.nw.includes(k), on = !!got && !held, g = f(); p.add(on ? g : held ? ntShade(g, p.sh = mat('#59627f', { roughness: 1, transparent: true, opacity: .55 }).clone()) : ntShade(g)); p.userData.mu = p; Object.assign(p, { k, name, hint, on, held, mk: f, y0: y, s: big, pop: 0, m: g }); p.scale.setScalar(big); const b = new T.Box3().setFromObject(p); p.c = b.getCenter(new T.Vector3()); p.top = b.max.y; L.push(p); return p };
  BUGS.slice(0, 12).forEach((b, i) => { const f = i % 6, r = i < 6 ? 0 : 1, x = -14 + (f - 2.5) * 2, h = r ? .9 : 2.5, z = r ? 1.1 : -1.7, f2 = () => { const g = b[3](); g.rotation.set(b[1] === 'air' ? .5 : .15, .35, 0); return g }; add(sc, cyl(.72, .8, h, 26), r ? '#ffffff' : '#f7f2e6', x, h / 2, z); add(sc, cyl(.8, .8, .14, 26), '#5ccf76', x, h, z); show(f2, 'b' + i, b[0], b[4], !!S.nt.bug[i], x, h + .4, z, .92) });
  // 다른 마을 곤충: 한 줄이 한 마을이고, 줄마다 위에 어느 마을인지 그림이 걸려 있다
  BTOWN.forEach((t, f) => { const x = 42 + (f - 2) * 2.5; add(sc, rbox(2, 1.9, .16, .12), W, x, 6.45, -3.9); add(sc, rbox(1.8, 1.7, .16, .1), TOWNS[t].c, x, 6.45, -3.84, { flat: 1 }); const im = new T.Mesh(new T.PlaneGeometry(1.6, 1.6), new T.MeshBasicMaterial({ map: townTex(t), transparent: true })); im.position.set(x, 6.45, -3.7); sc.add(im); BUGS.map((b, i) => i).filter(i => i > 11 && bugIn(i, t)).forEach((i, r) => { const h = [3.5, 2.45, 1.45][r], z = [-2.2, -.4, 1.5][r], b = BUGS[i]; add(sc, cyl(.72, .8, h, 26), r % 2 ? '#f7f2e6' : '#ffffff', x, h / 2, z); add(sc, cyl(.8, .8, .14, 26), TOWNS[t].c, x, h, z); show(() => { const g = b[3](); g.rotation.set(b[1] === 'air' ? .5 : .15, .35, 0); return g }, 'b' + i, b[0], b[4], !!S.nt.bug[i], x, h + .35, z, .8) }) });
  { add(sc, rbox(9.6, .5, 3, .18), W, 0, .25, -1.6); add(sc, rbox(9.2, .12, 2.7, .05), '#c99b62', 0, .52, -1.6); Object.keys(RBONE).forEach((k, i) => { show(() => mk(RBONE[k]), 'f' + i, FOSSILS[i][0], '반짝이는 땅을 파 보자!', !!S.nt.fos[i], .2, .5, -1.6) }); [5, 6, 7].forEach((i, n) => { const x = (n - 1) * 3; add(sc, cyl(.85, .95, .9, 26), W, x, .45, 1.9); add(sc, cyl(.93, .93, .12, 26), '#ff9a3d', x, .9, 1.9); show(FOSSILS[i][1], 'f' + i, FOSSILS[i][0], '반짝이는 땅을 파 보자!', !!S.nt.fos[i], x, .95, 1.9, .55) }) }
  { const x = 14; add(sc, rbox(12.4, 7, .3, .1), '#2b86c4', x, 3.9, -3.4); add(sc, rbox(12.8, .8, 2.6, .15), W, x, .4, -2.2); add(sc, rbox(12.4, .3, 2, .1), '#ffe2a3', x, .92, -2.3); add(sc, rbox(12.8, .4, .5, .12), W, x, 7.3, -3); for (const [a, h, c] of [[-5.4, 1.6, '#3fae67'], [-4.9, 1.1, '#5ccf76'], [5.2, 1.8, '#3fae67'], [4.7, 1.1, '#ff86b5'], [.8, .8, '#ff9a3d']]) add(sc, tube([[x + a, 1, -2.7], [x + a + .2, 1 + h * .5, -2.7], [x + a - .1, 1 + h, -2.7]], [.16, .13, .04], 10, 8), c); m.bub = Array.from({ length: 12 }, (_, i) => { const b = add(sc, ball(.09, 10), mat('#e6f8ff', { transparent: true, opacity: .7 }), x + (i * 3.7 % 11) - 5.5, 1, -2.4, { flat: 1 }); b.p = i / 12; return b });
    const n = FISH.length, nc = n <= 12 ? 4 : Math.ceil(Math.sqrt(n * 1.65)), cw = 11.4 / nc, ch = 5.55 / Math.max(3, Math.ceil(n / nc)); // 물고기가 늘면 칸을 더 촘촘히 나눈다
    FISH.forEach((f, i) => { const b = new T.Box3().setFromObject(f[2]()).getSize(v3), k = Math.min(Math.min(1.45, cw * .78) / b.x, Math.min(1.45, ch * .784) / b.y); const p = show(f[2], 's' + i, f[0], '배를 타고 낚시해 보자!', !!S.sea.fish[i], x + (i % nc - (nc - 1) / 2) * cw, 6.825 - ((i / nc | 0) + .5) * ch, -2.2, k); p.fish = 1 }) }
  // 바닷속에서 캔 옛 보물(dive.js)
  TRE.forEach((t, i) => { const r = i < 5 ? 0 : 1, x = 28 + (i % 5 - 2) * 2.4, h = r ? .9 : 2.7, z = r ? 1.1 : -1.7; add(sc, rbox(1.7, h, 1.5, .1), r ? '#ffffff' : '#f7f2e6', x, h / 2, z); add(sc, rbox(1.8, .16, 1.6, .06), '#8b5cf0', x, h, z); show(() => mk(t[1]), 't' + i, t[0], '바다에 잠수해서 보물 상자를 찾아보자!', !!S.sea.tre?.[i], x, h + .1, z, .72) });
  const hallOf = p => p.k[0] === 'b' && +p.k.slice(1) > 11 ? 4 : 'bfst'.indexOf(p.k[0]), pic = p => { const i = +p.k.slice(1); return p.k[0] === 'b' ? ntPic(i) : p.k[0] === 'f' ? ntFosPic(i) : p.k[0] === 't' ? trePic(i) : thumb('fish' + i, FISH[i][2]) }, bag = () => L.filter(p => p.held);
  const inf = () => { const l = L.filter(p => hallOf(p) === at); $('mini-info').textContent = `${MHALL[at][0]} ${l.filter(p => p.on).length} / ${l.length}` };
  const bar = () => { const l = bag(), x = $('mubag')?.scrollLeft || 0; $('minibar').innerHTML = MHALL.map(([n, , c, p], i) => `<button data-mu="${i}" class="${i === at ? 'hint2' : ''}" style="background:${c}"><img alt="" src="${p()}"><span>${n}</span></button>`).join('') + (l.length ? `<div id="mubag" aria-label="가방">${l.map(p => `<button data-mub="${p.k}" aria-label="${p.name}" class="${p === sel ? 'hint2' : ''}"><img alt="" src="${pic(p)}"></button>`).join('')}</div>` : ''); if (at === 2) $('minibar').insertAdjacentHTML('beforeend', `<button data-mutank aria-label="수족관" style="background:#9fe6ff"><img alt="" src="${thumb('Btank', BIG.tank[2])}"><span>수족관</span></button>`); if (l.length) $('mubag').scrollLeft = x; inf() };
  // 고른 것은 아이 머리 위에 들고, 놓을 자리는 노랗게 반짝이고 화살표가 콩콩 뛴다
  const arrow = grp(sc), hand = grp(sc), ym = glow('#ffcf2e', .7); add(arrow, cyl(.34, .01, .5, 20), ym, 0, .25, 0, { flat: 1 }); add(arrow, cyl(.13, .13, .45, 14), ym, 0, .7, 0, { flat: 1 }); arrow.scale.setScalar(.7); arrow.visible = false; hand.visible = false;
  const shine = (p, on) => { if (p?.sh) { p.sh.color.set(on ? '#ffd93b' : '#59627f'); p.sh.emissive.set(on ? '#ffb800' : '#000000'); p.sh.opacity = .55 } };
  const choose = p => { shine(sel); sel = p; hand.clear(); arrow.visible = hand.visible = !!p; kid.pose = p ? 'lift' : 'stand'; if (!p) return; shine(p, 1); const g = p.mk(), b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), k = 1.5 / Math.max(z.x, z.y, z.z); g.scale.multiplyScalar(k); g.position.sub(c.multiplyScalar(k)); hand.add(g); arrow.position.set(p.c.x, p.top + .2, p.c.z) };
  const put = p => { if (fly) return; if (p !== sel) choose(p); arrow.visible = false; fly = { p, t: 0, a: hand.position.clone() }; grabFx(); snd.whoosh() };
  const placed = p => {
    fly = null; choose(null); S.nt.nw = S.nt.nw.filter(k => k !== p.k); ntSave(); p.held = 0; p.on = 1; p.clear(); p.add(p.m = p.mk()); p.pop = 1; p.up = 1; kid.pose = 'cheer'; setTimeout(() => MINI === m && !sel && (kid.pose = 'stand'), 1500); snd.yay(); burst(sc, p.c.x, p.c.y, p.c.z + 1, undefined, 26, 5); bar();
    if (TR.test(p.k) && L.every(q => q.on || !TR.test(q.k))) { snd.roar(); for (const q of L) if (TR.test(q.k)) q.pop = .6; talk('티라노 뼈가 모두 이어졌어! 크앙!') } else talk(p.name + '! ' + (bag().length ? '전시했다!' : '모두 전시했어!'));
  };
  const near = p => { v3.copy(p.c).project(cam); return Math.hypot((v3.x - v2.x) * cam.aspect, v3.y - v2.y) < .36 };
  m.pick = k => { const p = L.find(q => q.k === k); idle = 0; if (!p?.held || fly) return; if (p === sel) return put(p); at = hallOf(p); choose(p); bar(); snd.star(); talk(p.name + '! ' + '반짝이는 자리에 놓아 보자!') };
  m.hall = i => { at = i; idle = 0; if (!fly && sel && hallOf(sel) !== i) choose(null); bar(); snd.tap(); talk(['곤충 전시관이야!', '공룡 전시관이야!', '바다 전시관이야!', '보물 전시관이야!', '다른 마을에 사는 곤충이야!'][i]) };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.pose = 'wave'; const l = bag(); if (l.length) { at = hallOf(l[0]); talk('직접 전시해 보자! 아래 그림을 하나 골라 봐!') } else talk('박물관에 왔다! 전시품을 콕콕 눌러 봐!'); cx = MHALL[at][1]; bar() };
  m.stop = () => { $('minibar').innerHTML = '' };
  m.down = () => { idle = 0; if (fly) return; const p = find(L, 'mu'); if (sel && (p === sel || near(sel))) return put(sel); if (!p) return; if (p.held) return put(p); p.pop = 1; if (p.on) { snd.star(); burst(sc, p.c.x, p.c.y, p.c.z + 1, ['#ffd93b', '#fff'], 9, 3); talk(p.name + '!'); if (TR.test(p.k) && L.every(q => q.on || !TR.test(q.k))) snd.roar() } else { snd.tap(); talk(p.hint) } };
  m.step = dt => {
    cx = lerp(cx, MHALL[at][1], Math.min(1, dt * 4.5)); const w = cam.aspect > 1; kid.g.position.set(cx + (w ? -6.3 : -4), 0, w ? 2.6 : 4.4); kid.g.rotation.y = .6; if (kid.pose === 'wave' && idle > 1.6) kid.pose = 'stand';
    if (sel) { sel.sh.opacity = .7 + Math.sin(now * 6) * .25; arrow.position.y = sel.top - .1 + Math.abs(Math.sin(now * 4)) * .35; hand.rotation.y = Math.sin(now * 1.6) * .5; if (!fly) hand.position.set(kid.g.position.x, 4.1, kid.g.position.z) }
    if (fly) { const k = Math.min(1, fly.t += dt * 1.5), e = k * k * (3 - 2 * k); hand.position.lerpVectors(fly.a, fly.p.c, e); hand.position.y += Math.sin(k * 3.14) * 1.3; if (k >= 1) placed(fly.p) }
    for (const p of L) { p.pop = Math.max(0, p.pop - dt * 1.7); const s = p.s * (p.up && p.pop > .6 ? (1 - p.pop) * 2.5 : 1 + Math.sin(p.pop * 12) * p.pop * .13); p.scale.setScalar(Math.max(.01, s)); if (p.on) p.m.tick?.(now + p.id, 0); if (p.fish && p.on) { p.position.y = p.y0 + Math.sin(now * 1.1 + p.id) * .13; p.rotation.y = Math.sin(now * .8 + p.id) * .35 } }
    for (const b of m.bub) { b.p = (b.p + dt * .16) % 1; b.position.y = 1.2 + b.p * 5.7 } if ((idle += dt) > 14) { idle = 0; talk(sel ? '반짝이는 자리에 놓아 보자!' : bag().length ? '아래 그림을 하나 골라 봐!' : '전시품을 콕콕 눌러 봐!') }
  };
  m.peek = () => ({ at, sel, fly, L }); m.bar = 1; musM = m; openMini(m);
};
$('minibar').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d || !musM || MINI !== musM) return; if (d.mutank != null) { const h = [...musM.home]; snd.tap(); musM.stop(); return openTank(h) } if (d.mub) musM.pick(d.mub); else if (d.mu) musM.hall(+d.mu) });
BIG.bug = ['곤충 잡기', '#d6f3cf', () => { const g = BUGS[0][3](); g.tick(1.2, 0); g.rotation.x = .75; return g }, () => { ntLead('bug'); talk('화살표를 따라가서 곤충을 잡아 보자!') }]; BIG.museum = ['박물관', '#ffe9c7', makeMuseum, () => openMuseum()];
STOPS.museum = ['박물관', '#ffe9c7', MUS.x, MUS.z + 7.4, () => thumb('bmus', makeMuseum)];

/* ---------- 마을에 놓기 ---------- */
function natureInit() {
  const g = makeMuseum(); g.position.set(MUS.x, 0, MUS.z); V.sc.add(g); V.obs.push({ x: MUS.x, z: MUS.z, w: 5.9, d: 4 }); V.act(g, '박물관', MUS.x, MUS.z + 6.3, 1.4, () => openMuseum(), 9.5).door = 1; V.tall.push({ g, w: 8, d: 3.6 });
  add(V.sc, rbox(13, .06, 2.4, .03), '#f3e3bd', .3, .03, MUS.z + 6.3, { flat: 1 });
  V.trees.forEach((t, i) => { t.f = t.k ? 'cone' : NTKIND[i % 5]; t.sh = 0; if (townAt(t.x, t.z) === 'dino') woodSwap(t, 'amber'); ntHang(t); const a = V.act(t.g, t.n || NTFRUIT[t.f][0] + ' 나무', t.x, t.z, 1.9, () => shStart(t), 4); a.v = '흔들기'; a.calm = 1; a.rest = () => t.fr > 0 }); woodInit(); shInit();
  ntSpots(); V.steps.push(ntStep);
}
function ntStep(dt) {
  for (const t of V.trees) { if (t.sh) { t.sh = Math.max(0, t.sh - dt * .9); t.g.rotation.z = Math.sin(t.sh * 34) * t.sh * .11 } if (!t.fr && (t.grow -= dt) < 0) ntHang(t); for (const m of t.m) if (m.scale.x < m.to) m.scale.setScalar(Math.min(m.to, m.scale.x + dt * 1.2)) }
  for (const d of [...NT.drops]) { if (d.a < 1) { d.a = Math.min(1, d.a + dt * 1.7); const k = d.a, b = k < .7 ? 1 - (k / .7) ** 2 : 0; d.g.position.set(lerp(d.x0, d.x, k), .3 + b * (d.y0 - .3) + (k >= .7 ? Math.sin((k - .7) / .3 * 3.14) * .5 : 0), lerp(d.z0, d.z, k)); if (k >= .7 && !d.th) { d.th = 1; noise(0, .06, 400, .15) } } else { if (!d.a1) { d.a1 = 1; layOut(d, ({ gift: ['선물'], wood: ['나뭇가지'], leaf: ['나뭇잎'] }[d.k] || WMAT[d.k] || NTFRUIT[d.k])[0], () => ntTake(d)) } if (d.a) d.g.rotation.y += dt * 1.5; if (d.a && (d.life -= dt) < 0) { layOff(d); V.sc.remove(d.g); NT.drops.splice(NT.drops.indexOf(d), 1) } } }
  if (NT.day !== today()) ntSpots(); for (const s of NT.spots) s.g.sp.forEach((q, i) => { const k = (now * .5 + i / 3) % 1; q.position.set(Math.sin(i * 2.1 + 1) * .6, .2 + k * 1.3, Math.cos(i * 2.1 + 1) * .6); q.rotation.y = 1.57 + Math.sin(now * 3) * .6; q.scale.setScalar(Math.sin(k * 3.14) + .01) }); ntBugs(dt); ntNight(dt);
}
// 할 일에서 고른 놀이까지 화살표로 알려 준다. 안내하는 동안에는 위에 놀이 이름과 X가 떠서 언제든 그만둘 수 있다
const ntOn = () => !!(NT.go || NT.find);
function ntLead(k, go, chip) { NT.k = k; NT.chip = chip || null; NT.go = go || null; NT.find = go ? 0 : 60; NT.lim = 180; NT.aim = null; opMark(k); ntChip() } // go가 없으면 가까운 곤충을 따라간다(60초). 있으면 도착하거나 3분이 지나면 끝난다
function ntStop() { if (!ntOn()) return; NT.go = NT.aim = null; NT.find = 0; if (!M.cur) $('chip').hidden = true }
function ntChip() { const c = $('chip'); c.querySelector('img')?.remove(); $('chiptext').textContent = NT.chip?.[0] || BIG[NT.k][0]; $('chiptext').insertAdjacentHTML('beforebegin', `<img alt="" src="${NT.chip?.[1] || thumb('B' + NT.k, BIG[NT.k][2])}">`); c.hidden = mode !== 'town' }
function ntGuide(dt) { // playStep 끝에서 불린다
  if (!ntOn()) return; if (M.cur || onPu()) return ntStop();
  if (NT.go) return atSea() || near(...NT.go, 4) || (NT.lim -= dt) <= 0 ? ntStop() : (q => target(q && { ...q, kind: 1 }))(erVia({ x: NT.go[0], z: NT.go[1] }));
  if ((NT.find -= dt) <= 0 || !wdTown()) { NT.find = NT.find || 1; return ntStop() }
  // 한 마리를 정하면 그 곤충만 따라간다. 다른 곤충이 훨씬 가까울 때만 바꿔서 화살표가 왔다 갔다 하지 않는다
  const far = q => Math.hypot(q.x - P.x, q.z - P.z), b = NT.bugs.reduce((a, q) => !a || far(q) < far(a) ? q : a, null); if (!NT.bugs.includes(NT.aim) || (b !== NT.aim && far(b) < far(NT.aim) * .5 - 1)) NT.aim = b;
  if (NT.aim) target({ x: NT.aim.x, z: NT.aim.z }); else NT.t = Math.min(NT.t, .2)
}
share({ ntCrack, ntSave, ntRoad, bugIn, HANGAT, NT, BUGS, ntPic, FOSSILS, ntFosPic, NTFRUIT, ntClear, ntOn });
})();
