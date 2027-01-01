// 마을 지도: 그림으로 그린 지도에 건물, 나, 지금 접속한 친구를 보여 준다. 지도에서 건물, 친구, 빈 땅을 누르면 거기까지 스스로 걸어간다
let AUTO = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ openMap, mapTip, autoGo, autoStop, autoStep });
Object.assign(IC, { tmap: '<path d="M4 13l13-5 14 5 13-5v29l-13 5-14-5-13 5z" fill="#a9e08f"/><path d="M17 8v29l14 5V13z" fill="#8fd0f5"/><path d="M5 33q9-9 16-5t12 0 11-6" fill="none" stroke="#fff6df" stroke-width="4"/><path d="M26 31q-10-12-10-18a10 10 0 0 1 20 0q0 6-10 18z" fill="#ff5a48"/><circle cx="26" cy="13" r="4.200" fill="#fff"/>' });

/* ---------- 지도에 나오는 곳: [이름, x, z(문 앞), 건물 가운데 z, 그림] ---------- */
const mpHouse = (k, o) => () => thumb('mp' + k, () => makeHouse({ name: k, w: 8, ...o }));
const MPL = {
  main: [
    ['박물관', -6, -46.6, -52, () => thumb('mpmus', () => makeMuseum())], ['별가게', -24, -34.6, -40, mpHouse('별가게', { wall: '#fff3c4', roof: '#7a5be0', door: '#ffb01f', kind: 'flat' })], ['그림방', 21, -34.6, -40, mpHouse('그림방', { wall: '#d3f1ff', roof: '#ffb01f', door: '#2f9e6e' })],
    ['home', -14, -18.6, -24, () => housePic('home')], ['옷가게', 9, -18.6, -24, mpHouse('옷가게', { wall: '#ffd1e3', roof: '#ff86b5', door: '#ff7a59', kind: 'flat' })], ['소방서', 28, -19.4, -25, mpHouse('소방서', { wall: '#ffdccb', roof: '#e8392c', garage: 1, kind: 'flat', w: 9 })], ['병원', 42, -25.6, -31, mpHouse('병원', { wall: '#ffffff', roof: '#58b8f5', door: '#5ccf76', kind: 'flat' })],
    ['화산', -40, -9.5, -20, () => thumb('mpvol', () => mk(g => { add(g, cyl(2.4, 9.5, 11, 30), '#b5694c', 0, 5.4); add(g, cyl(2.42, 3.6, 1.6, 30), '#8f4c38', 0, 10.2); add(g, ball(2.3, 20), glow('#ff7a2e', .7), 0, 11, 0, { s: [1, .5, 1] }); add(g, capsule(.6, 4), glow('#ff7a2e', .6), 2.6, 8.4, 2.6, { r: [-.5, 0, .5] }) }))], ['공룡 마을', -36.5, 9, 9, () => faceOf('rex')],
    ['놀이터', -8.6, 11.4, 6, () => thumb('mpslide', () => mk(g => { for (const x of [-.9, .9]) for (const z of [-2.2, -.4]) add(g, cyl(.14, .14, 5), '#3f7df0', x, 2.5, z); add(g, rbox(2.2, .2, 2.2, .08), '#ffd93b', 0, 2.4, -1.3); add(g, cyl(.05, 2, 1.5, 4), '#ff5a48', 0, 5.6, -1.3, { r: [0, Math.PI / 4, 0] }); add(g, rbox(1.3, .14, 4.6, .07), '#ff7a59', 0, 1.3, 1.6, { r: [.53, 0, 0] }); for (const s of [-1, 1]) add(g, rbox(.16, .45, 4.6, .07), '#ffb01f', s * .65, 1.45, 1.6, { r: [.53, 0, 0] }) }))], ['블럭쌓기', -11, .4, -2, () => thumb('mpstk', stackToy)], ['세차장', 17, 5.4, 1, () => thumb('mpwash', washArch)], ['우주 로켓', 35.4, -3.4, -7.6, () => thumb('mpfly', BIG.fly[2])], ['비행기', 44, 21, 17, () => thumb('bp', () => makePlane().g)],
    ['공사장', -39.6, 41.4, 35, () => thumb('mpdig', BIG.dig[2])], ['텃밭', GF.x, GF.z + 5, GF.z, () => thumb('mpfarm', BIG.farm[2])], ['마트', -11, 37.4, 32, mpHouse('마트', { wall: '#d9f7d0', roof: '#ff8a3d', door: '#e8392c' })], ['공작소', 11, 37.4, 32, mpHouse('공작소', { wall: '#dfe4f5', roof: '#ff5a48', door: '#ffc52e', kind: 'flat' })], ['유치원', 33, 37.4, 32, () => STOPS.kinder[4]()],
    ['대장간', -18, 53.9, 48.5, mpHouse('대장간', { wall: '#efe3cf', roof: '#5b6180', door: '#ff8a2e' })], ['배 타는 곳', PIER.x, 77, 74, () => thumb('boat', () => makeBoat().g)]
  ],
  rain: [
    ['학교', 7, -133.4, -140, () => STOPS.school[4]()], ['빵집', -9, -116.4, -122, mpHouse('빵집', { wall: '#ffe9d2', roof: '#c9773f', door: '#ff7a59' })], ['꽃집', 23, -116.4, -122, mpHouse('꽃집', { wall: '#fff6fb', roof: '#ff86b5', door: '#5ccf76', kind: 'flat' })], ['mimi', -10, -161.4, -167],
    ['시계탑', 7, -118.4, -122, () => thumb('mpclock', () => mk(g => { add(g, rbox(2.3, 7, 2.3, .2), '#fff3d6', 0, 3.5); add(g, rbox(3.3, 3.3, 2.7, .25), '#58a6ff', 0, 8.3); add(g, cyl(.1, 2.6, 2.1, 4), '#ff5a48', 0, 11, 0, { r: [0, Math.PI / 4, 0] }); add(g, cyl(1.3, 1.3, .1, 30), W, 0, 8.3, 1.4, { r: [1.57, 0, 0] }); add(g, rbox(.16, 1, .1, .03), K, 0, 8.7, 1.5); add(g, rbox(.7, .16, .1, .03), '#ff5a48', .3, 8.3, 1.5) }))],
    ['무지개 꽃밭', -10, -135.3, -141, () => thumb('mpbow', () => mk(g => ['#ff4b3e', '#ff9a3d', '#ffd93b', '#4fc46b', '#4aa3ff', '#9a63e0'].forEach((c, r) => { for (let i = 0; i < 6; i++) { add(g, cyl(.06, .06, .8, 6), '#3fae67', i - 2.5, .4, r - 2.5); add(g, ball(.42, 10), c, i - 2.5, .95, r - 2.5) } })))], ['춤추는 분수', 26, -164, -169, () => thumb('mpjet', () => mk(g => { add(g, cyl(2, 2, .2, 30), '#54c8ef', 0, .1); for (const [x, h] of [[-1.2, 1.8], [0, 3], [1.2, 1.8]]) { add(g, capsule(.16, h), '#bdeaff', x, h / 2, 0); add(g, ball(.34, 12), '#e6f8ff', x, h + .2, 0) } }))],
    ['오리 연못', -6.6, -91, -91, () => thumb('mpduck', () => mk(g => { add(g, cyl(1.5, 1.5, .1, 30), '#54c8ef'); duckM(g) }))], ['운동장', 19, -135.4, -141, () => thumb('mpball', () => mk(g => { add(g, ball(1, 24), W); for (const [x, y, z] of [[0, 0, 1], [.85, .3, .4], [-.85, .3, .4], [0, .95, .25], [.6, -.7, .4], [-.6, -.7, .4]]) add(g, ball(.3, 12), '#2f3550', x * .78, y * .78, z * .78) }))]
  ],
  sun: [...['aunt', 'north1', 'north2', 'haechan', 'juwoo'].map(k => [k, HOUSES[k].x, HOUSES[k].z + 5.4, HOUSES[k].z]), ['해바라기 꽃밭', 154, 15.9, 12, () => thumb('mpsun', () => mk(g => GSEED.sun[3](g)))],
    ['풍차', 176, 55, 50, () => thumb('mpmill', () => mk(g => { add(g, cyl(1.2, 2, 5.4, 14), '#fff6e6', 0, 2.7); add(g, cyl(.1, 1.6, 1.6, 14), '#ff7a59', 0, 6.2); for (let i = 0; i < 4; i++) { const q = grp(g, 0, 5, 1.7); q.rotation.z = i * 1.5708 + .5; add(q, rbox(1, 3, .1, .04), ['#ff9cc6', '#ffe27a', '#9be0c4', '#8fd0ff'][i], .3, 1.9, 0) } }))], ['등대', 209, -10.8, -15, () => thumb('mplight', () => mk(g => { add(g, cyl(1.1, 1.7, 6, 20), W, 0, 3); for (const y of [1.3, 3.6]) add(g, cyl(1.3, 1.6, 1, 20), '#3f9df5', 0, y); add(g, cyl(.9, .9, 1.1, 16), '#ffe98a', 0, 6.6); add(g, cyl(.1, 1.3, 1, 16), '#ff5a48', 0, 7.6) }))]],
  candy: [['과자 공장', CDC.x + 9.6, CDC.z + 36.7, CDC.z + 33, () => cityPic('gate')]],
  park: [['표 사는 곳', PKC.x + 7.4, PKC.z + 35, PKC.z + 32.4, () => thumb('mpgate', () => mk(g => { for (const s of [-1, 1]) { add(g, cyl(.8, 1, 4.6, 20), '#fff3d6', s * 2.8, 2.3); add(g, cyl(.04, 1.2, 1.8, 20), s > 0 ? '#ff5a80' : '#58a6ff', s * 2.8, 5.4) } ['#ff5a48', '#ffd93b', '#5ccf76', '#58a6ff'].forEach((c, i) => add(g, torus(2.6 - i * .32, .17, Math.PI), c, 0, 4.2)) }))], ['솜사탕 가게', PKC.x + 14.6, PKC.z + 28, PKC.z + 25.4, () => thumb('mpcandy', () => mk(g => { add(g, cyl(.06, .06, 1.6, 8), W, 0, .2); for (const [x, y, q] of [[0, 1.5, .7], [.45, 1.25, .5], [-.45, 1.25, .5], [0, 1.95, .5]]) add(g, ball(q, 16), '#ffb3cf', x, y) }))]]
};
for (const k of NBK) { const [x, z] = ANIM[k][2];(z < -72 ? MPL.rain : MPL.main).push([ANIM[k][0] + '네 집', x - 2, z + 2, z, () => animPic(k)]) }
MPL.dino = MPL.main.filter(l => ['공룡 마을', '화산', '밤톨이네 집', '첨벙이네 집'].includes(l[0])); // 공룡 마을은 아준이네 마을 서쪽을 크게 본 것
const animPic = k => thumb('mpan' + k, () => makeAnim(k).g, [1.5, 2.6]);
const mpName = k => k === 'home' || HOUSES[k] ? houseName(k) : k, euro = w => { const c = (w.charCodeAt(w.length - 1) - 44032) % 28; return w + (c > 0 && c !== 8 ? '으로' : '로') };
// 지도에서 그림이 겹치지 않게 조금 옮겨 그리는 곳
const MPD = { 그림방: [18, -41], 소방서: [31, -23], 병원: [47, -31], 화산: [-51, -17], '공룡 마을': [-41, 16], 놀이터: [-19, 9], 블럭쌓기: [-8.5, -3], 세차장: [17, 4], '우주 로켓': [36, -3], 공사장: [-46, 34], 텃밭: [-33, 43], 대장간: [-20, 53], '배 타는 곳': [-1, 67], '밤톨이네 집': [-36, -5], '첨벙이네 집': [-55, 5], '오리 연못': [-12, -91], 운동장: [23, -141], '무지개 꽃밭': [-12, -141], '춤추는 분수': [26, -168], 시계탑: [7, -120], 학교: [7, -141], 롤러코스터: [PKC.x - 27, PKC.z - 22], 대관람차: [PKC.x, PKC.z - 27], '빙글빙글 찻잔': [PKC.x - 19, PKC.z + 11], 범퍼카: [PKC.x + 23, PKC.z + 9], 회전목마: [PKC.x, PKC.z + 9], 퍼레이드: [PKC.x - 11, PKC.z + 25], '점프 놀이': [PKC.x - 35, PKC.z + 10], '표 사는 곳': [PKC.x + 3, PKC.z + 37], '솜사탕 가게': [PKC.x + 17, PKC.z + 25] };
// 마을마다 보이는 범위 [왼쪽, 위, 너비, 높이]
const MPV = { main: [-71, -69, 142, 146], rain: [-54, -194, 122, 122], sun: [94, -54, 132, 132], park: [PKC.x - 50, PKC.z - 50, 100, 100], candy: [CDC.x - 50, CDC.z - 50, 100, 100], dino: [-70, -28, 56, 56] };
const mpTown = (x, z) => onPark(x, z) ? 'park' : inCandy(x, z) ? 'candy' : onSun(x, z) ? 'sun' : z < -72 && Math.hypot(x - N2.x, z - N2.z) < N2.r + 4 ? 'rain' : 'main';
const mpRing = k => { const q = ROADS[k], r = (c, w, e = '') => `<rect x="${q.x - q.w}" y="${q.z - q.d}" width="${q.w * 2}" height="${q.d * 2}" rx="${q.r}" fill="none" stroke="${c}" stroke-width="${w}" ${e}/>`; return r('#f0e2c6', 10) + r('#5d6078', 6.4) + r('#fff4c4', .5, 'stroke-dasharray="2 2"') }, mpZeb = l => l.map(([x, z, v]) => [-2, -1, 0, 1, 2].map(i => v ? `<rect x="${x - 2.8}" y="${z + i * 1.2 - .35}" width="5.6" height=".7" fill="#fff"/>` : `<rect x="${x + i * 1.2 - .35}" y="${z - 2.8}" width=".7" height="5.6" fill="#fff"/>`).join('')).join('');
const mpRoad = (d, c = '#f6e6c3', w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, mpIsle = (x, z, r) => `<circle cx="${x}" cy="${z}" r="${r + 3}" fill="#fff" opacity=".45"/><circle cx="${x}" cy="${z}" r="${r}" fill="#ffe2a3"/><circle cx="${x}" cy="${z}" r="${r - 5}" fill="#8edb72"/>`;
const MPG = { // 땅과 길 그림
  main: () => mpRoad('M7 -82V-58', '#cf8f50', 6) + mpRoad('M-1 60V79', '#cf8f50', 4) + mpIsle(0, 0, 66) + '<ellipse cx="-44" cy="6" rx="14" ry="19" fill="#c9e08a"/><path d="M39 -21h10v46h-10z" fill="#5d6078"/><path d="M44 -18V22" stroke="#fff" stroke-width=".6" stroke-dasharray="3 2.500"/>' + mpRoad('M-7 -18V-34M17.500 -18V-34M-26 -34.400H24M7 -34V-62M-14 -18V-16M9 -18V-16M28 -18V-16M0 18V39M20 18V39M-11 38.800H37M14 39V53L-9 55V39M-26 24H-34V8') + '<rect x="-27" y="-14" width="54" height="32" rx="9" fill="none" stroke="#5d6078" stroke-width="6"/><rect x="-27" y="-14" width="54" height="32" rx="9" fill="none" stroke="#fff4c4" stroke-width=".5" stroke-dasharray="2 2"/><circle cx="0" cy="2" r="8.500" fill="#f6e6c3"/><circle cx="0" cy="2" r="3.600" fill="#e9edf8"/><circle cx="0" cy="2" r="2.700" fill="#54c8ef"/>',
  rain: () => mpRoad('M7 -90V-70', '#cf8f50', 6) + mpIsle(N2.x, N2.z, N2.r) + mpRoad('M7 -80V-130M-.500 -91.500H17M-9 -113V-117M23 -113V-117M-3 -130V-153M-3 -130H24M-10 -159V-163M-28 -124.600H-34M42 -118.600H48M0 -119H14') + mpRing('rain') + mpZeb([[7, -108], [-3, -156], [-23, -128, 1], [37, -128, 1]]) + '<rect x="16.500" y="-145.500" width="12" height="9" fill="#e9c48a"/><rect x="-17.500" y="-145" width="12" height="8" fill="#a5744c"/><circle cx="-12" cy="-91" r="4.300" fill="#54c8ef"/><circle cx="7" cy="-122" r="7.500" fill="#f6e6c3"/><circle cx="7" cy="-122" r="5.800" fill="#ffd7a8"/><circle cx="26" cy="-169" r="5.500" fill="#a9dcf7"/><rect x="-11.700" y="-102" width="9.400" height="5" fill="#5d6078"/>',
  sun: () => mpIsle(N3.x, N3.z, N3.r) + '<circle cx="208" cy="13" r="12.500" fill="#ffe9b5"/><circle cx="211" cy="11" r="5.200" fill="#43c4ea"/><rect x="133.500" y="47.300" width="13" height="9.400" rx="1.500" fill="#c99560"/>' + mpRoad('M123 13.500H185M154 -7V27M151 -7V0M195 14.500H200M128 -17V-20M143 -17V-20M158 -17V-20M174 -17V-20M148.500 37V60H140M149 38.600H172V47') + mpRing('sun') + mpZeb([[151, -12], [154, 32], [190, 14.500, 1], [118, 12.500, 1]]) + '<circle cx="154" cy="12" r="7" fill="#f6e6c3"/><circle cx="154" cy="12" r="5.400" fill="#ffe08a"/><rect x="173.300" y="20.500" width="9.400" height="5" fill="#5d6078"/>',
  candy: () => mpIsle(CDC.x, CDC.z, CDC.r) + `<g transform="translate(${CDC.x} ${CDC.z})">` + mpRoad('M0 41V-12M-20 20.500H20M-22 -10.600H24', '#ffe9c9', 4) + '<ellipse cy="-2" rx="37" ry="30" fill="none" stroke="#8a5a34" stroke-width="1.800" stroke-dasharray="2 1.200"/><path d="M-31 -6H31" stroke="#6e4128" stroke-width="4.500" stroke-linecap="round"/><path d="M0 -9V-3" stroke="#ecc07c" stroke-width="5"/><circle cy="12" r="8.500" fill="#ffe9c9"/><circle cy="12" r="5" fill="#ff9cc6"/></g>',
  park: () => mpIsle(PKC.x, PKC.z, PKC.r) + `<g transform="translate(${PKC.x} ${PKC.z})">` + mpRoad('M0 41V-20M-4 41H9M-22 -3.400H0M-28 20H24M-29 20V16', '#ffe9c9', 4) + '<circle cy="13" r="10" fill="#ffe9c9"/><circle cy="13" r="5" fill="#ffb3cf"/><path d="M-34 30H-4M4 30H34" stroke="#ff86b5" stroke-width="1.600"/><path d="M-29 -8H-14Q-4 -9 2 -14T26 -7Q36 -8 33 -20T18 -37T-8 -38T-29 -28T-37 -15T-29 -8z" fill="none" stroke="#ff5a80" stroke-width="2"/><rect x="15" y="6" width="15" height="10" rx="1.500" fill="#8f99cc" stroke="#ffd93b"/><circle cx="-20" cy="13" r="5.500" fill="#ffd9e8"/></g>',
  dino: () => MPG.main()
};

/* ---------- 친구와 내가 있는 자리 ---------- */
// 집 안에 있으면 그 집 자리. 놀이 안에 들어가 있으면 마지막으로 마을에 있던 자리(net.js가 lt에 적어 둔다)
const MPM = { 1: 'home', 2: 'haechan', 3: 'juwoo', 6: 'aunt', 7: 'mimi', 8: 'north1', 9: 'north2' };
function palAt(r) { const d = r.d, m = d.m % 20, h = MPM[m], n = ANIM[NBK[m - 10]]; return m === 0 ? [d.x, d.z] : h === 'home' ? [-14, -18.6] : h ? [HOUSES[h].x, HOUSES[h].z + 5.4] : n ? [n[2][0] - 2, n[2][1] + 2] : r.lt || [1, -18.3] }
const mpMe = () => mode === 'home' ? lastTown : [P.x, P.z];
// 걸어서 이어진 땅: land(아준이네 마을, 다리, 무지개마을, 선착장), sun(햇살마을), park(놀이공원), candy(과자 도시). 바다와 다른 섬은 null
const mpLand = (x, z) => onPark(x, z) ? 'park' : inCandy(x, z) ? 'candy' : onSun(x, z) ? 'sun' : Math.hypot(x, z) < 68.5 || nextGround(x, z) || (Math.abs(x - PIER.x) < 3 && z > 0 && z < PIER.z1 + 1) ? 'land' : null;
const palFar = r => r.d.m % 20 === 0 && ((r.d.y || 0) > 3 || r.d.r === 12 || !mpLand(r.d.x, r.d.z));

/* ---------- 지도 화면 ---------- */
const MP = { k: 'main', t: 0, to: null, tt: -9 };
const mpSee = (k, x, z) => k === 'dino' ? townAt(x, z) === 'dino' : mpTown(x, z) === k; // 이 지도에 보이는 자리인지
const mpFar = () => hereTown() !== MP.k && !(MP.k === 'main' && hereTown() === 'dino');
// 바다 건너에 갈 일이 있으면 지도 단추와 그 마을, 그 자리가 반짝인다(errand.js). 지도에서 누르면 거기까지 간다
function mapTip(p) { const sea = (x, z) => onSun(x, z) ? mpTown(x, z) : 'land'; if (sea(p.x, p.z) === sea(P.x, P.z)) return false; MP.to = p; MP.tt = now; $('b-tmap').classList.add('tip'); return true }
setInterval(() => now - MP.tt > 1.5 && $('b-tmap').classList.remove('tip'), 1000);
function openMap(k) {
  if (busy || edit) return; if (RC || TGO || N.tag || tag) return talk('지금은 할 일을 하는 중이야!'); if (now - MP.tt > 1.5 && !k) MP.to = null; MP.k = k || mpTown(...mpMe()); const v = MPV[MP.k], tip = MP.to, tt = TOWNS[MP.k];
  panel('마을 지도', `<div class="tmap"><div class="mtabs">${Object.keys(TOWNS).map(t => `<button data-mt="${t}" class="${tip && t !== MP.k && mpTown(tip.x, tip.z) === t ? 'tip' : ''}" aria-label="${TOWNS[t].name}" aria-pressed="${t === MP.k}" style="background:${TOWNS[t].c}"><img alt="" src="${TOWNS[t].pic()}"><b>${TOWNS[t].name}</b><span></span></button>`).join('')}</div><div class="mbox" data-mbox="1"><svg viewBox="${v.join(' ')}" preserveAspectRatio="none" aria-hidden="true">${MPG[MP.k]()}</svg>${MPL[MP.k].map(([n, x0, , z0], i) => { const [x, z] = MPD[n] || [x0, z0]; return `<button class="mpl${tip && Math.hypot(tip.x - x0, tip.z - z0) < 9 ? ' tip' : ''}" data-mp="${i}" aria-label="${mpName(n)}" style="left:${(x - v[0]) / v[2] * 100}%;top:${(z - v[1]) / v[3] * 100}%"><img alt=""><b>${mpName(n)}</b></button>` }).join('')}<div class="mpins"></div>${mpFar() ? `<button class="mgo" data-mgo="${MP.k}" style="background:${tt.c}"><img alt="" src="${tt.pic()}"><b>${euro(tt.name)} 출발!</b></button>` : ''}</div></div>`, 'mapp');
  clearInterval(MP.t); MP.t = setInterval(mapPins, 250); mapPins(); mapPics(0); if (!k) say('어디로 갈까?');
}
// 건물 그림은 한 번에 만들면 멈칫하므로 두 장씩 만든다
function mapPics(i) { const box = $('pbody').querySelector('.mbox'); if (!box) return; const l = MPL[MP.k], q = [...box.querySelectorAll('.mpl img')]; for (let n = 0; n < 2 && i < l.length; n++, i++) q[i].src = (l[i][4] || (() => housePic(l[i][0])))(); if (i < l.length) requestAnimationFrame(() => box.isConnected && mapPics(i)) }
function mapPins() {
  const box = $('pbody').querySelector('.mpins'); if (!box || $('panel').hidden) return clearInterval(MP.t); const v = MPV[MP.k], seen = new Set(), pals = Object.values(N.R), spots = {};
  const pin = (id, x, z, face, name, cls) => {
    seen.add(id); let e = [...box.children].find(q => q.dataset.id === id); if (!e) { e = document.createElement(id === 'me' ? 'div' : 'button'); e.dataset.id = id; if (id !== 'me') e.dataset.mpal = id; e.innerHTML = '<img alt=""><b></b>'; box.append(e) } const img = e.firstChild, n = e.lastChild; e.className = 'mpin ' + cls; if (img.src !== face) img.src = face; if (n.textContent !== name) n.textContent = name; e.setAttribute('aria-label', name);
    const s = `${Math.round(x / 7)},${Math.round(z / 7)}`, i = spots[s] = (spots[s] ?? -1) + 1; e.style.left = clamp((x - v[0]) / v[2] * 100, 3, 97) + '%'; e.style.top = clamp((z - v[1]) / v[3] * 100, 15, 99) + '%'; e.style.setProperty('--n', i) // 한곳에 모여 있으면 옆으로 나란히
  };
  const [x, z] = mpMe(); if (mpSee(MP.k, x, z)) pin('me', x, z, myFace(), '나', 'me'); for (const r of pals) { const [x, z] = palAt(r); if (mpSee(MP.k, x, z)) pin(r.id, x, z, remoteFace(r), nmOf(r.d), r.d.m % 20 === 0 ? '' : 'in') }
  for (const e of [...box.children]) if (!seen.has(e.dataset.id)) e.remove();
  for (const b of $('pbody').querySelectorAll('[data-mt]')) { const t = b.dataset.mt, l = [...(mpSee(t, x, z) ? [myFace()] : []), ...pals.filter(r => mpSee(t, ...palAt(r))).slice(0, 4).map(remoteFace)], h = l.map(s => `<img class="twpal" alt="" src="${s}">`).join(''), q = b.lastElementChild; if (q.dataset.n !== l.join('')) { q.dataset.n = l.join(''); q.innerHTML = h } }
}
$('b-tmap').onclick = () => { snd.tap(); openMap() };
$('pbody').addEventListener('click', e => {
  const d = e.target.closest('[data-mt],[data-mp],[data-mpal],[data-mgo],[data-mbox]')?.dataset; if (!d) return; snd.tap(); if (d.mgo) { if (noTrip()) return talk('지금은 할 일을 하는 중이야!'); if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!'); closePanel(true); return goTown(d.mgo) } if (d.mt) return d.mt !== MP.k && (openMap(d.mt), say(TOWNS[d.mt].name + '!'));
  if (d.mp) { const [n, x, z, cz, pic] = MPL[MP.k][d.mp]; closePanel(true); return autoGo({ x, z, face: cz, pic: (pic || (() => housePic(n)))(), name: mpName(n) }) }
  if (d.mpal) { const r = N.R[d.mpal]; if (!r) return; if (palFar(r)) return talk('친구가 바다나 하늘에 있어! 조금 기다려 보자!'); closePanel(true); const [x, z] = palAt(r); return autoGo({ x, z, pal: r.id, pic: remoteFace(r), name: nmOf(r.d) }) }
  const b = e.target.closest('.mbox').getBoundingClientRect(), q = [e.clientX, e.clientY], v = MPV[MP.k]; let x = v[0] + (q[0] - b.left) / b.width * v[2], z = v[1] + (q[1] - b.top) / b.height * v[3]; const c = { rain: N2, sun: N3, park: PKC, candy: CDC }[MP.k] || { x: 0, z: 0, r: 67 }, k = Math.hypot(x - c.x, z - c.z); if (k > c.r - 4) { x = c.x + (x - c.x) / k * (c.r - 4); z = c.z + (z - c.z) / k * (c.r - 4) } closePanel(true); autoGo({ x, z });
});

/* ---------- 길 찾기: 한 칸이 1인 모눈 위에서 막힌 곳을 피해 가장 짧은 길을 찾고, 곧게 편다 ---------- */
function mapPath(x0, z0, x1, z1, car) {
  const I = { sun: N3, park: PKC, candy: CDC }[mpLand(x0, z0)], sun = !!I, X0 = sun ? I.x - I.r - 1 : -68, Z0 = sun ? I.z - I.r - 1 : N2.z - N2.r - 1, w = sun ? I.r * 2 + 3 : 137, h = sun ? I.r * 2 + 3 : 80 - N2.z + N2.r + 1, no = new Uint8Array(w * h), R1 = car ? 59 : 66, R2 = car ? N2.r - 4 : N2.r - 1.5, R3 = car ? (I || N3).r - 2 : (I || N3).r - 1.5, B = car ? 1.2 : 2.2, m = car ? 2 : .8;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + i, z = Z0 + j; if (!(sun ? Math.hypot(x - I.x, z - I.z) < R3 : Math.hypot(x, z) < R1 || Math.hypot(x - N2.x, z - N2.z) < R2 || (Math.abs(x - N2.x) <= B && z < -50 && z > -90) || (!car && Math.abs(x - PIER.x) <= 1 && z > 60 && z < PIER.z1 - 1))) no[j * w + i] = 1 }
  for (const o of car && V.stops ? V.obs.concat(V.stops) : V.obs) { const a = (o.r || o.w) + m, b = (o.r || o.d) + m; for (let j = Math.max(0, Math.ceil(o.z - b - Z0)); j <= Math.min(h - 1, o.z + b - Z0); j++) for (let i = Math.max(0, Math.ceil(o.x - a - X0)); i <= Math.min(w - 1, o.x + a - X0); i++) if (!o.r || Math.hypot(X0 + i - o.x, Z0 + j - o.z) < a) no[j * w + i] = 1 }
  const at = (x, z) => clamp(Math.round(z - Z0), 0, h - 1) * w + clamp(Math.round(x - X0), 0, w - 1), far = (c, x, z) => Math.hypot(X0 + c % w - x, Z0 + (c / w | 0) - z);
  let s = at(x0, z0); if (no[s]) { let b = -1, bd = 9; for (let j = -8; j < 9; j++) for (let i = -8; i < 9; i++) { const c = at(x0 + i, z0 + j), d = far(c, x0, z0); if (!no[c] && d < bd) { bd = d; b = c } } if (b < 0) return null; s = b }
  const g = new Float32Array(w * h).fill(1e9), from = new Int32Array(w * h).fill(-1), H = [], put = (c, f) => { let i = H.push([f, c]) - 1; while (i) { const p = i - 1 >> 1; if (H[p][0] <= f) break; H[i] = H[p]; i = p } H[i] = [f, c] }, take = () => { const t = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let k = i * 2 + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[k][0] >= l[0]) break; H[i] = H[k]; i = k } H[i] = l } return t[1] };
  g[s] = 0; put(s, far(s, x1, z1)); let best = s, bd = far(s, x1, z1); const end = at(x1, z1), done = new Uint8Array(w * h);
  while (H.length) { const c = take(); if (done[c]) continue; done[c] = 1; const d = far(c, x1, z1); if (d < bd) { bd = d; best = c } if (c === end) break; const ci = c % w, cj = c / w | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = ci + i, b = cj + j; if ((!i && !j) || a < 0 || b < 0 || a >= w || b >= h) continue; const q = b * w + a; if (no[q] || done[q] || (i && j && (no[cj * w + a] || no[b * w + ci]))) continue; const f = g[c] + (i && j ? 1.414 : 1); if (f < g[q]) { g[q] = f; from[q] = c; put(q, f + far(q, x1, z1)) } } }
  if (bd > (car ? 9 : 6)) return null; const l = []; for (let c = best; c >= 0; c = from[c]) l.unshift([X0 + c % w, Z0 + (c / w | 0)]); if (bd < .8) l[l.length - 1] = [x1, z1];
  const see = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.5); for (let i = 1; i < n; i++) if (no[at(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))]) return false; return true }, r = []; let i = 0; while (i < l.length - 1) { let j = Math.min(l.length - 1, i + 60); while (j > i + 1 && !see(l[i], l[j])) j--; r.push(l[j]); i = j } return r.length ? r : [l[0]];
}

/* ---------- 스스로 걸어가기 ---------- */
 // { x, z: 갈 곳, face: 도착해서 바라볼 z, pal: 친구 기기, pic, name, n: 길을 찾을 때의 막힌 것 수, t, tries }
function autoGo(a) {
  const no = () => { talk('지금은 할 일을 하는 중이야!') }; if (busy || RC || TGO || N.tag || tag || CO?.held) return no(); if (P.ride && (P.y > .3 || P.ride.kind === 'plane')) return talk('먼저 땅에 내려 보자!'); const to = mpLand(a.x, a.z), here = mpLand(...mpMe()), t = mpTown(a.x, a.z);
  const start = () => { if (mode !== 'town' || busy) return; AUTO = { t: 0, tries: 0, ...a }; if (!autoPath()) return void (AUTO = null); autoChip(); talk(a.say || (a.pal ? a.name + '한테 가자!' : a.name ? euro(a.name) + ' 가자!' : '저기로 가자!')) };
  clearTimeout(autoT); autoStop(); if (!to) return; if (to !== here || boatRide()) { if (noTrip()) return no(); goTown(t); return void autoLater(start) } // 걸어서 이어지지 않은 마을은 놀러가기로 간 다음 걸어간다
  if (mode === 'home') { exitHouse(); return void autoLater(start) } if (P.ride?.kind === 'guest') return void dismount(start); start();
}
let autoT = 0; const autoLater = f => { autoT = setTimeout(f, 900) };
function autoPath() { const l = mapPath(P.x, P.z, AUTO.x, AUTO.z, !!P.ride); if (!l) return false; const e = l.at(-1); AUTO.n = V.obs.length; AUTO.ex = P.gx = e[0]; AUTO.ez = P.gz = e[1]; P.act = null; P.way = l; [P.tx, P.tz] = l[0]; P.stuck = 0; showMark(...e); return true }
function autoStop() { if (!AUTO) return; AUTO = null; P.tx = null; P.way = null; V.mark.visible = false; $('autochip').hidden = true }
function autoChip() { const c = $('autochip'); c.querySelector('img').src = AUTO.pic || myFace(); c.hidden = false }
$('auto-x').onclick = () => { snd.tap(); autoStop() };
function autoStep(dt) { // 조이스틱을 밀거나 다른 곳으로 가면 멈춘다
  const a = AUTO; if (!a) return; if (mode !== 'town' || JOY.on || busy || RC || TGO || N.tag || P.act || P.gx !== a.ex || P.gz !== a.ez || (P.ride && P.y > .3) || boatRide()) { const keep = P.act || (P.tx !== null && P.gx !== a.ex), q = [P.tx, P.tz, P.way]; autoStop(); if (keep || JOY.on) [P.tx, P.tz, P.way] = q; return }
  a.t += dt; if (V.mark.visible) V.mark.t = Math.min(V.mark.t, 4); const r = a.pal && N.R[a.pal]; if (a.pal) { if (!r || palFar(r)) return autoStop(); const [x, z] = palAt(r); if (r.d.m % 20 === 0 && Math.hypot(x - P.x, z - P.z) < (P.ride ? 6 : 3)) return autoDone(x, z); if (a.t > 1.5 && Math.hypot(x - a.x, z - a.z) > 3) { a.t = 0; a.x = x; a.z = z; if (mpLand(x, z) !== mpLand(P.x, P.z) || !autoPath()) return autoStop() } }
  if (V.obs.length !== a.n && a.t > .5) { a.t = 0; if (!autoPath()) return autoStop() } // 다가가면서 마을이 지어지면 길을 다시 찾는다
  if (P.tx === null) { if (Math.hypot(a.ex - P.x, a.ez - P.z) < (P.ride ? 5 : 2)) return autoDone(a.ex, a.face, a.run); if (++a.tries > 4 || !autoPath()) autoStop() }
}
function autoDone(x, z, run) { autoStop(); if (!P.ride && z != null) P.h = Math.atan2(x - P.x, z - P.z); if (run) return run(); snd.star(); burst(V.sc, P.x, 3, P.z, undefined, 16, 4); if (!P.ride) cheer(1.4); talk('도착했다!') }
share({ MPL, euro, MPD });
})();
