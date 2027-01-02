// 일터: 접속하지 않은 어른들이 평일 낮에 회사에 간다. 새 건물 넷(사무실, 방송국, 동물병원, 우체국)은 안에 들어가 볼 수 있고, 빵집처럼 전부터 있던 곳에서는 문 앞에서 일한다. 찾아가면 쉬운 일을 도와줄 수 있다
let openWork; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ wkStep, wkGoal, wkIn, wkInit, wkSpot, wkOpen, wkPic, wkLine, wkBtn, wkOf, wkSend });
Object.assign(IC, { bag2: '<path d="M17 15v-5h14v5" fill="none" stroke="#7a4a2c" stroke-width="4"/><path d="M5 15h38v25H5z" fill="#c9773f"/><path d="M5 26h38" stroke="#7a4a2c" stroke-width="3"/><path d="M20 23h8v7h-8z" fill="#ffd93b"/>' });
const HM = (w, r, o = {}) => ({ wall: w, roof: r, w: 8, ...o });
// 일터: n 이름, at 건물 한가운데(새 건물), door 문 앞, node 산책길의 점(family.js의 WALK), job 도와줄 일, c 카드 색, h 집 모양
const WK = {
  office: { n: '사무실', at: [23, -93], door: [23, -87.4], job: 'stamp', c: '#d3e8ff', h: HM('#eaf4ff', '#3f7df0', { kind: 'flat', up: 1, door: '#ffb01f' }), t: '컴퓨터로 타닥타닥 일하는 곳이야!' },
  tv: { n: '방송국', at: [-24, -98], door: [-24, -92.4], job: 'film', c: '#e6d8fb', h: HM('#f0e6ff', '#7a5be0', { kind: 'flat', door: '#ff86b5' }), t: '텔레비전에 나오는 걸 찍는 곳이야!' },
  vet: { n: '동물병원', at: [189, -24], door: [189, -18.4], job: 'cure', c: '#dff5d8', h: HM('#f3fff0', '#5ccf76', { door: '#ff9a3d' }), t: '아픈 동물을 돌봐 주는 곳이야!' },
  post: { n: '우체국', at: [124, 46], door: [124, 51.6], job: 'sort', c: '#ffd9d2', h: HM('#fff3e6', '#e8392c', { kind: 'flat', door: '#3f7df0' }), t: '편지를 나눠 주는 곳이야!' },
  bread: { n: '빵집', door: [-9, -116.4], job: 'bake', c: '#ffe2bd', h: HM('#ffe9d2', '#c9773f', { door: '#ff7a59' }), t: '빵을 굽는 곳이야!' },
  hosp: { n: '병원', door: [42, -25.6], job: 'cure', c: '#d6f3e8', h: HM('#ffffff', '#58b8f5', { kind: 'flat', door: '#5ccf76' }), t: '아픈 곳을 낫게 해 주는 곳이야!' },
  school: { n: '학교', door: [7, -133.4], job: 'stamp', c: '#fff0b3', t: '친구들이 공부하는 곳이야!' },
  pizza: { n: '피자 가게', door: [174, -19.8], job: 'bake', c: '#ffe1de', h: HM('#fff0c9', '#ff5a48', { door: '#2f9e6e' }), t: '피자를 굽는 곳이야!' }
};
// 건물마다 알아보기 쉬운 장식. 글을 몰라도 무엇을 하는 곳인지 보인다
const DECO = {
  office: g => { for (const x of [-3, 3]) for (const y of [2.4, 5.9]) { add(g, rbox(1.5, 1.7, .12, .05), '#8fd0ff', x, y, 3.08); add(g, rbox(.08, 1.7, .16, .02), W, x, y, 3.1) } const q = grp(g, 0, 10.1, .6); add(q, rbox(2.5, 1.7, .25, .12), '#2f3550'); add(q, rbox(2.2, 1.4, .1, .05), glow('#9fe0ff', .45), 0, 0, .12); add(q, rbox(.3, .6, .2, .05), '#8b93b8', 0, -1.1); add(q, starGeo(.45, .1), '#ffd93b', 0, 0, .22, { r: [0, Math.PI / 2, 0] }) },
  tv: g => { add(g, cyl(.1, .16, 2.6, 8), '#8b93b8', 2.4, 6.3, -.6); const d = grp(g, 2.4, 7.7, -.4); d.rotation.set(.9, .5, 0); add(d, dome(1.3, .32), W, 0, -.9, 0, { r: [Math.PI, 0, 0] }); add(d, cyl(.05, .05, 1.1, 6), '#8b93b8', 0, -.9); add(d, ball(.17, 10), '#ff5a48', 0, -.3); const q = grp(g, -2.3, 6.2, .5); add(q, rbox(1.7, 1.2, .9, .2), '#2f3550'); add(q, cyl(.42, .5, .7, 18), '#5b6180', 0, 0, .7, { r: [1.57, 0, 0] }); add(q, cyl(.34, .34, .08, 18), '#8fd6f5', 0, 0, 1.06, { r: [1.57, 0, 0] }); for (const x of [-.4, .4]) add(q, cyl(.42, .42, .3, 18), '#ff86b5', x, .95, -.1, { r: [1.57, 0, 0] }) },
  vet: g => { const q = grp(g, 0, 7.9, 3.1); add(q, cyl(1.15, 1.15, .18, 28), W, 0, 0, 0, { r: [1.57, 0, 0] }); add(q, ball(.42, 14), '#ff86b5', 0, -.2, .14, { s: [1.15, .95, .35] }); for (const [x, y] of [[-.55, .18], [-.2, .5], [.2, .5], [.55, .18]]) add(q, ball(.19, 10), '#ff86b5', x, y, .14, { s: [.9, 1.15, .4] }) },
  post: g => { const q = grp(g, 0, 7.3, .6); add(q, rbox(2.9, 1.9, .3, .1), W); add(q, prism(2.8, 1, .1), '#ffd2c9', 0, .9, .15, { r: [Math.PI, 0, 0] }); add(q, ball(.24, 12), '#ff5a48', 0, .05, .26, { s: [1, 1, .5] }); const b = grp(g, 3.1, 0, 4.3); add(b, rbox(.95, 1.5, .8, .2), '#e8392c', 0, 1.15); add(b, dome(.47, .5), '#e8392c', 0, 1.8, 0, { s: [1, .7, .85] }); add(b, rbox(.6, .1, .06, .02), K, 0, 1.6, .41); add(b, rbox(.3, .5, .3, .05), '#5b6180', 0, .22) }
};
const wkModel = k => { if (k === 'school') return makeSchool(); const g = makeHouse({ ...WK[k].h, name: WK[k].n }); DECO[k]?.(g); return g };
function wkPic(k) { return thumb('wk' + k, () => wkModel(k)) }
const wkBusy = (x, z) => Object.values(WK).some(w => w.at && Math.abs(x - w.at[0]) < 5.6 && z > w.at[1] - 4.5 && z < w.at[1] + 7.6) || (Math.abs(z + 87.2) < 2 && x > 7 && x < 29) || (Math.abs(z + 95.9) < 2 && x > -19 && x < -8) || (Math.abs(z + 18) < 2 && x > 175 && x < 191) || (Math.abs(z - 41) < 2 && x > 129 && x < 149) || (Math.abs(x - 131.6) < 2 && z > 39 && z < 54); // 꽃을 심지 않을 곳
function wkInit() {
  for (const k in WK) { const w = WK[k]; w.node = k; if (!w.at) continue; const [x, z] = w.at; TWN[x > 90 ? 'sun' : 'rain'].todo.push(() => { const g = V.build({ ...w.h, name: w.n }, x, z, w.n, () => openWork(k)), d = grp(g); DECO[k](d); bake([d], stillMat); if (k === 'post') V.obs.push({ x: x + 3.1, z: z + 4.3, r: .6 }) }) }
}

/* ---------- 누가 어디서 일할까 ---------- */
const raw0 = () => raw('job', {}), NOJOB = ['엄마', '할머니', '할아버지', '이모']; // 고르지 않았으면 집에서 지내는 사람
// 고른 일터가 있으면 그곳, 없으면 아빠는 사무실, 엄마와 할머니는 집. 직접 만든 다른 어른은 사람마다 늘 같은 곳
function wkOf(id) {
  if (!oldOf(id)) return ''; const mine = CARDS[ACCT ? cardId(ACCT.g) : '']?.j?.[id], j = isB(id) ? mine || raw0()[id] || Object.values(CARDS).find(c => c.b.includes(id) && c.j?.[id])?.j[id] : TOWN[id]?.j; if (j) return WK[j] ? j : '';
  const r = relOf(id)?.[1]; if (id === 4 || r === '아빠') return 'office'; if (NOJOB.includes(r)) return ''; let n = 7; for (const c of String(id)) n = n * 31 + c.charCodeAt(0) | 0; return Object.keys(WK)[Math.abs(n) % 8];
}
function wkSave(id, j) { if (typeof id === 'string') { TOWN[id].j = j; chPush(id) } else { rawSave('job', { ...raw0(), [id]: j }); wkCard(id, j) } for (const k in FR) FR[k].jt = 0 }
// 평일 아홉 시쯤 나가서 여섯 시쯤 돌아온다. 사람마다 몇 분씩 다르다. 주말에는 집에 있다
function wkTime(f) { const d = new Date(), t = d.getHours() * 60 + d.getMinutes(), s = String(f.id).split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 6 * 5; return d.getDay() % 6 > 0 && t >= 530 + s && t < 1080 + s }
// 내가 일터에 들어가면 밤이든 주말이든 그곳에 다니는 사람이 와 있다. 내가 멀리 갈 때까지는 집이나 마을에 보이지 않는다
const VISIT = new Map();
function wkStaff(k) { // 지금 일하는 사람, 우리 가족, 다른 사람 순서. 접속해 있는 사람도 들어간다
  const me = N.me ?? 0, on = n => Object.values(FR).some(f => f.id === n && f.work === k), fam = n => isB(n) || isMine(n);
  const l = [...new Set([4, ...Object.values(FR).map(f => f.id), ...Object.values(N.R).map(r => r.d.n)])].filter(n => n !== me && n !== 13 && wkOf(n) === k); return l.sort((a, b) => on(b) - on(a) || fam(b) - fam(a)).slice(0, 2);
}
function wkCall(k, l) { for (const n of l) { const f = Object.values(FR).find(f => f.id === n); if (!f || f.join || f.racing || ER.q?.who === n) continue; VISIT.set(n, k); f.jt = 0; if (pal === f) closePal(); if (!f.work) { if (f.basket) wkBasket(f, 0); wkSet(f, wkOn(f)) } } }
function wkBye() { if (!VISIT.size || MINI) return; for (const [n, k] of VISIT) { const [x, z] = WK[k].door; if (mode === 'town' && Math.hypot(P.x - x, P.z - z) < 45) continue; VISIT.delete(n); for (const i in FR) if (FR[i].id === n) FR[i].jt = 0 } }
const SEND = new Set(); // 도시락을 가져다줄 사람: 시각과 상관없이 회사에 있는다(lunch.js)
function wkOn(f) { if (!((f.jt ||= 0) > now)) { f.jt = now + 1; f.job = wkOf(f.id); f.jo = !!f.job && (wkTime(f) || SEND.has(f.id) || VISIT.has(f.id)) } return f.jo && !f.join && ER.q?.who !== f.id ? f.job : '' }
function wkSend(id, on) { on ? SEND.add(id) : SEND.delete(id); const f = FR[id]; if (!f) return; f.jt = 0; if (on) { f.join = 0; if (pal === f) closePal(); if (f.work !== wkOn(f)) { if (f.work) wkOut(f); wkSet(f, f.job) } } }
const inside = f => !!WK[f.work]?.at;
function wkSpot(f) { const [x, z] = WK[f.work].door; return [x + (f.work === 'school' ? 5.6 : 3.1), z + .5] }
function wkSet(f, k) { if (!k) return; f.work = k; f.back = 0; f.come = 0; f.stay = 0; f.way = []; f.leg = null; f.node = k; if (inside(f)) { f.away = 3; [f.px, f.pz] = WK[k].door } else if (Math.hypot(f.px - WK[k].door[0], f.pz - WK[k].door[1]) > 9) [f.px, f.pz] = wkSpot(f); f.wx = f.px; f.wz = f.pz }
function wkOut(f) { if (inside(f)) f.away = 0; f.work = ''; f.back = 1; f.rest = 0 } // 일이 끝나면 집으로 간다
function wkGoal(f) {
  const j = wkOn(f); if (j) return f.node === j ? null : j; if (f.back && WALK[f.house] && f.node !== f.house) return f.house; f.back = 0;
  if (f.old && f.basket && WALK[f.house] && f.node !== f.house) return f.house; // 장을 봤으면 집으로
  if (wkHomer(f) && !f.basket && f.node !== 's3' && Math.random() < .22 && Math.abs(WALK[f.node][0]) < 40) return 's3'; return null;
}
const wkGo = f => !f.work && (f.back || (f.jo && !f.join)); // 출퇴근하는 길에는 내 앞에서 멈춰 서지 않는다
const wkHomer = f => f.id === 3 || relOf(f.id)?.[1] === '엄마' ? !wkOf(f.id) : false; // 집안일을 하고 장을 보러 다니는 사람
function wkBasket(f, on) { f.basket = on; f.bk?.parent?.remove(f.bk); f.bk = null; if (on) { const g = f.bk = grp(f.k.b, .66, .5, .28); g.scale.setScalar(.6); basketM(g); for (const [k, x, y, z] of [['leek', -.2, .3, 0], ['apple', .2, .45, .15], ['carrot', .1, .3, -.25]]) { const q = grp(g, x, y, z); q.scale.setScalar(.45); FOOD[k][1](q) } } }
// 걸어서 도착했을 때. 참이면 여기서 다 했다는 뜻이다
function wkIn(f, n) {
  const j = wkOn(f); if (j && n === j) { wkSet(f, j); return true } if (n === f.house) { if (f.back) { f.back = 0; f.away = rnd(60, 140); f.rest = 1; return true } if (f.basket) wkBasket(f, 0) }
  if (n === 's3' && wkHomer(f) && !f.basket && ER.q?.who !== f.id) { f.away = rnd(6, 10); f.rest = .5; wkBasket(f, 1); return true } return false;
}
let wkBoot = 0;
function wkStep(dt) {
  wkBoot += dt; wkBye();
  for (const k in FR) {
    const f = FR[k], on = wkOn(f); if (f.basket && !f.bk?.parent) wkBasket(f, 1); if (f.basket && f.join) wkBasket(f, 0);
    if (f.work) { if (on !== f.work || f.on || f.join || f.come) { wkOut(f); if (f.join || f.come) f.back = 0; continue } if (inside(f)) { f.away = 3; continue } const d = Math.hypot(P.x - f.px, P.z - f.pz); if (mode === 'town' && d < 40 && (f.wt = (f.wt || 0) - dt) < 0 && !f.pt) { f.wt = rnd(4, 7); f.k.pose = d < 8 ? 'wave' : 'work'; f.pt = 2.4; if (d > 3.6) f.h = d < 8 ? Math.atan2(P.x - f.px, P.z - f.pz) : 0 } }
    else if (on && !f.wk0 && wkBoot < 3) wkSet(f, on); // 게임을 켰을 때 낮이면 벌써 일하고 있다
    f.wk0 = 1;
  }
}

/* ---------- 일터 고르기: 가족 화면에서 어른을 누르면(kin.js) ---------- */
const wkMine = n => oldOf(n) && (typeof n === 'string' ? isMine(n) : inAcct(n)); // 내 계정의 어른만 바꿀 수 있다
function wkLine(n) { if (!oldOf(n)) return ''; const k = wkOf(n); return `<p class="line">${ico('bag2')}<span>${k ? WK[k].n + '에서 일해요' : '집에서 지내요'}</span></p>` }
function wkBtn(n) { return wkMine(n) ? `<button data-wkjob="${n}">${ico('bag2')} 일터 고르기</button>` : '' }
function wkChoose(n) { const now0 = wkOf(n); panel(`${whoIs(n)} 일터 고르기`, `<div class="cards">${Object.keys(WK).map(k => `<button data-wkset="${k}" data-n="${n}" class="${k === now0 ? 'wkon' : ''}" style="background:${WK[k].c}"><img alt="" src="${wkPic(k)}"><b>${WK[k].n}</b></button>`).join('')}<button data-wkset="none" data-n="${n}" class="${now0 ? '' : 'wkon'}" style="background:#ffe9d2"><img alt="" src="${housePic('home')}"><b>집에 있기</b></button></div>`, 'wkjob'); say('어디에서 일할까?') }
function openJobs() { panel('어디로 일하러 갈까?', `<div class="cards">${Object.keys(WK).map(k => { const l = wkStaff(k); return `<button data-wk="${k}" style="background:${WK[k].c}"><img alt="" src="${wkPic(k)}"><b>${WK[k].n}</b>${l.length ? `<i class="wkf">${l.map(n => `<img alt="" src="${faceFor(n, wkWear(n))}">`).join('')}</i>` : ''}</button>` }).join('')}</div>`, 'wkjob'); say('어디로 일하러 갈까?') }
$('pbody').addEventListener('click', e => {
  const d = e.target.closest('[data-wk],[data-wkjob],[data-wkset]')?.dataset; if (!d) return; const n = /^\d$/.test(d.n || d.wkjob) ? +(d.n || d.wkjob) : d.n || d.wkjob; snd.tap(); if (d.wk) { closePanel(true); return openWork(d.wk) } if (d.wkjob) return wkChoose(n);
  wkSave(n, d.wkset); snd.yay(); openSee(n); say(d.wkset === 'none' ? '집에 있기!' : WK[d.wkset].n + '!');
});
BIG.job = ['회사 놀이', '#d3e8ff', () => mk(g => deskM(g, 0, 0, '#58a6ff')), () => openJobs()];

/* ---------- 일터 안 모양 ---------- */
// 책상과 컴퓨터. 화면이 비스듬히 보인다
let scrT; const scrM = () => scrT ??= new T.MeshStandardMaterial({ map: canvasTex(192, 128, c => { c.fillStyle = '#dff1ff'; c.fillRect(0, 0, 192, 128); c.fillStyle = '#3f7df0'; c.fillRect(0, 0, 192, 20); ['#ff5a48', '#ffb01f', '#5ccf76', '#58a6ff'].forEach((q, i) => { c.fillStyle = q; c.fillRect(18 + i * 24, 110 - [34, 52, 44, 72][i], 17, [34, 52, 44, 72][i]) }); c.fillStyle = '#9fb4cf'; for (let i = 0; i < 4; i++) c.fillRect(124, 40 + i * 18, [54, 40, 50, 30][i], 8) }), emissive: '#8fbfff', emissiveIntensity: .25 });
function deskM(g, x, z, c) { const d = grp(g, x, 0, z); add(d, rbox(3.3, .2, 1.5, .08), '#e0a868', 0, 1.35); for (const s of [-1, 1]) add(d, rbox(.2, 1.3, 1.3, .06), '#c98f5e', s * 1.5, .67); add(d, rbox(2.9, .8, .1, .04), c, 0, .9, .62); const m = grp(d, 1.1, 1.46, .05); m.rotation.y = -.62; m.scale.setScalar(.88); add(m, cyl(.34, .38, .06, 18), '#5b6180'); add(m, rbox(.14, .5, .12, .04), '#5b6180', 0, .25); add(m, rbox(1.5, 1.05, .12, .06), '#2f3550', 0, .9); const s = new T.Mesh(new T.PlaneGeometry(1.34, .89), scrM()); s.position.set(0, .9, .07); m.add(s); add(d, rbox(1.1, .07, .42, .03), W, -.3, 1.49, .2); add(d, cyl(.15, .13, .3, 14), '#ff7a59', -1.3, 1.6, .2); return d }
const shelfM = (g, x, z, cols) => { const s = grp(g, x, 0, z); add(s, rbox(2.6, 4.2, .7, .1), '#c98f5e', 0, 2.1); for (let j = 0; j < 3; j++) { add(s, rbox(2.3, 1.05, .1, .03), '#fff3dd', 0, .9 + j * 1.25, .33); for (let i = 0; i < 5; i++) add(s, rbox(.34, .6 + (i * 7 + j * 3) % 4 * .08, .3, .04), cols[(i + j * 2) % cols.length], -.85 + i * .42, .75 + j * 1.25, .42) } };
const bigPic = (g, x, y, z, w, c, f) => { const q = grp(g, x, y, z); add(q, rbox(w, w * .72, .14, .06), c); add(q, rbox(w - .3, w * .72 - .3, .1, .03), W, 0, 0, .05); const p = grp(q, 0, 0, .2); f(p) };
const ROOM = {
  office: [['#dcecfb', ['#b9c6de', 'check'], '#cfe2f5'], g => { shelfM(g, 2.7, -3.9, ['#ff7a59', '#58a6ff', '#ffc52e', '#5ccf76']); bigPic(g, -1.2, 5.6, -4.4, 3, '#3f7df0', p => ['#ff5a48', '#ffb01f', '#5ccf76', '#58a6ff'].forEach((c, i) => add(p, rbox(.38, .4 + i * .3, .1, .04), c, -.9 + i * .58, -.65 + i * .15, 0))); deskM(g, -4.3, -.9, '#58a6ff'); deskM(g, -.2, -2.3, '#ff9cc6') }],
  school: [['#fff0c9', ['#e2b27c', 'wood'], '#ffe6a8'], g => { const b = grp(g, 0, 4.6, -4.3); add(b, rbox(6.6, 3, .2, .1), '#c98f5e'); add(b, rbox(6.2, 2.6, .12, .04), '#2f8a5e', 0, 0, .08); ['#fff', '#ffd93b', '#ff9cc6'].forEach((c, i) => add(b, [ball(.5, 16), rbox(.9, .9, .1, .08), cyl(.02, .6, .1, 3)][i], c, -2 + i * 2, 0, .2, { s: i ? [1, 1, 1] : [1, 1, .15], ...(i === 2 ? { r: [1.57, 0, 0], s: [1, 1, 1] } : {}) })); deskM(g, -4.3, -.9, '#ffb01f'); shelfM(g, 5.6, -3.9, ['#ff7a59', '#58a6ff', '#ffc52e', '#5ccf76']) }],
  tv: [['#4a4079', ['#5f5596', 'check'], '#5a4f8d'], g => { const s = grp(g, 1.4, 0, -2.5); add(s, cyl(4.3, 4.4, .5, 40), '#ffb3d1', 0, .25); add(s, torus(4.3, .12), '#ffd93b', 0, .5, 0, { r: [1.57, 0, 0] }); for (const x of [-1, 1]) for (let i = 0; i < 4; i++) add(g, cyl(.34, .42, 7.5, 12), i % 2 ? '#ff5a7a' : '#e8395c', 1.4 + x * (4.1 + i * .6), 3.75, -4); add(g, rbox(12.5, 1, .8, .2), '#e8395c', 1.4, 7.6, -4); for (let i = 0; i < 9; i++) add(g, ball(.17, 10), glow('#ffe98a', .9), -3.6 + i * 1.25, 7.5, -3.5) }],
  vet: [['#e4f7df', ['#bfe3c4', 'check'], '#d3efcd'], g => { shelfM(g, 5.2, -3.9, ['#ffffff', '#ff9cc6', '#9be0c4', '#ffe27a']); bigPic(g, 1, 5.6, -4.4, 2.8, '#5ccf76', p => { add(p, ball(.42, 14), '#ff86b5', 0, -.25, 0, { s: [1.15, .95, .35] }); for (const [x, y] of [[-.55, .15], [-.2, .48], [.2, .48], [.55, .15]]) add(p, ball(.19, 10), '#ff86b5', x, y, 0, { s: [.9, 1.15, .4] }) }) }],
  hosp: [['#e0f4fb', ['#c0dfee', 'check'], '#cdebf7'], g => { shelfM(g, 5.2, -3.9, ['#ffffff', '#ff9cc6', '#9be0c4', '#ffe27a']); bigPic(g, 1, 5.6, -4.4, 2.8, '#58b8f5', p => { add(p, rbox(.45, 1.4, .12, .06), '#ff5a48'); add(p, rbox(1.4, .45, .12, .06), '#ff5a48') }) }],
  post: [['#ffe9d9', ['#e0b48c', 'wood'], '#ffdcc4'], g => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = grp(g, 2.6 + i * 1.7, 2 + j * 1.5, -4.1); add(q, rbox(1.6, 1.4, .7, .08), '#c98f5e'); add(q, rbox(1.3, 1.1, .1, .04), '#8a5d3b', 0, 0, .33); if ((i + j) % 2) add(q, rbox(.95, .6, .1, .04), W, 0, -.2, .42, { r: [0, 0, .1] }) } bigPic(g, -1.6, 5.8, -4.4, 2.6, '#e8392c', p => { add(p, rbox(1.6, 1, .08, .04), '#ffe6c9'); add(p, ball(.18, 12), '#ff5a48', 0, 0, .06, { s: [1, 1, .5] }) }) }],
  bread: [['#ffe6c4', ['#dba46a', 'check'], '#ffdbb0'], g => ovenM(g)], pizza: [['#ffdcc9', ['#e0a070', 'check'], '#ffcdb5'], g => ovenM(g)]
};
function ovenM(g) { const o = g.ov = grp(g, 1.2, 0, -3.1); add(o, rbox(4.6, 4.2, 2, .3), '#c97a52', 0, 2.1); add(o, rbox(3.5, 2, .2, .2), '#5a3324', 0, 2.5, .98); o.fire = add(o, rbox(3.1, 1.6, .1, .14), new T.MeshStandardMaterial({ color: '#ff9a3d', emissive: '#ff7a1e', emissiveIntensity: .6 }), 0, 2.5, 1.06); for (const [x, c] of [[-1.3, '#ff5a48'], [0, '#ffd93b'], [1.3, '#5ccf76']]) add(o, ball(.2, 12), c, x, .9, 1); add(o, cyl(.45, .55, 2.6, 18), '#b86a45', 1.1, 5.3, -.2) }
const counter = (g, c = '#d99a5b') => { add(g, rbox(30, 1, 3.4, .14), c, 0, .5, 1.7); add(g, rbox(30, .2, 3.7, .08), '#fff3dd', 0, 1.05, 1.7) };
const wkApron = (k, c) => { add(k.b, rbox(.62, .72, .1, .08), c, 0, .84, .37, { r: [-.06, 0, 0] }); add(k.b, rbox(.3, .22, .05, .03), W, 0, .8, .44) };
const chefHat = k => { add(k.head, cyl(.44, .4, .34, 20), W, 0, .68, -.05); for (let i = 0; i < 5; i++) add(k.head, ball(.27, 12), W, Math.cos(i * 1.257) * .26, .98, Math.sin(i * 1.257) * .26 - .05) };

const bubM = g => { add(g, cyl(1.3, 1.3, .16, 40), W, 0, 0, 0, { r: [1.57, 0, 0], flat: 1 }); add(g, ball(.24, 12), W, -.95, -1.35, 0, { flat: 1 }); add(g, ball(.14, 10), W, -1.3, -1.8, 0, { flat: 1 }) };
/* ---------- 도와줄 일 다섯 가지 ---------- */
const canPic = (w, h, f) => { const t = canvasTex(w, h, f); return new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 }) };
// 도장 모양: [이름, 색, 그리기]
const STAMP = {
  star: ['별', '#ff5a48', c => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 46; c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r) } c.closePath(); c.fill() }],
  heart: ['하트', '#ff5a90', c => { c.beginPath(); c.moveTo(64, 106); c.bezierCurveTo(-4, 62, 26, 10, 64, 42); c.bezierCurveTo(102, 10, 132, 62, 64, 106); c.fill() }],
  flower: ['꽃', '#9a63e0', c => { for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(64 + Math.cos(i * 1.047) * 25, 64 + Math.sin(i * 1.047) * 25, 19, 0, 7); c.fill() } c.fillStyle = '#ffd93b'; c.beginPath(); c.arc(64, 64, 15, 0, 7); c.fill() }],
  smile: ['웃는 얼굴', '#3f7df0', c => { c.lineWidth = 9; c.beginPath(); c.arc(64, 64, 43, 0, 7); c.stroke(); for (const x of [47, 81]) { c.beginPath(); c.arc(x, 54, 7, 0, 7); c.fill() } c.beginPath(); c.arc(64, 66, 23, .3, 2.84); c.stroke() }]
};
const stMat = {}, stampMat = k => stMat[k] ??= canPic(128, 128, c => { c.fillStyle = c.strokeStyle = STAMP[k][1]; STAMP[k][2](c) }), stampPic = k => thumb('wkst' + k, () => mk(g => { add(g, new T.PlaneGeometry(2, 2), stampMat(k), 0, 0, 0, { flat: 1 }) }));
const ringG = () => G('wkring', () => new T.RingGeometry(.4, .48, 32));
const PATS = ['pu', 'bam', 'dubu', 'cheese', 'gil', 'chum'];
const CURE = { steth: ['청진기', '#d9f0ff', g => { add(g, torus(.5, .07, Math.PI), '#3f5a9f', 0, .6, 0); for (const s of [-1, 1]) add(g, cyl(.07, .07, .5), '#3f5a9f', s * .5, .36); add(g, cyl(.3, .3, .14, 20), '#c9cfe6', -.5, .05, .05, { r: [1.2, 0, 0] }); add(g, ball(.1), '#8b93b8', .5, .1) }, '청진기로 콩닥콩닥 들어 보자!'], plaster: ['반창고', '#ffe9d2', ERI.plaster[2], '반창고를 붙여 주자!'], vita: ['비타민', '#fff0b3', ERI.vita[2], '비타민을 주자!'], temp: ['체온계', '#ffe1ef', g => { const q = grp(g, 0, .6, 0); q.rotation.z = -.7; add(q, capsule(.13, 1), W); add(q, ball(.2, 14), '#ff5a48', 0, -.62); add(q, rbox(.1, .7, .1, .03), '#ff5a48', 0, -.2, .1) }, '체온계로 열이 나는지 보자!'] };
const FILM = { bam: '밤톨이를 찍어 줘!', chum: '첨벙이를 찍어 줘!', dubu: '두부를 찍어 줘!', gil: '길쭉이를 찍어 줘!', rex: '티라노를 찍어 줘!', pu: '푸를 찍어 줘!', cheese: '치즈를 찍어 줘!' };
const BOXC = [['빨강', '#ff5a48'], ['노랑', '#ffc52e'], ['파랑', '#3f9df5']];
const JOBS = {
  // 종이에 도장 찍기. 사무실과 학교
  stamp(a) {
    const { sc, run, m } = a, pg = grp(sc), tray = grp(sc, 3.5, 1.15, 1.9); add(tray, rbox(2.1, .16, 1.6, .06), '#8b93b8'); let page = 0, sel = 'star', dots = [], on = 0; const st = grp(sc); add(st, cyl(.5, .5, .3, 24), '#ff7a59', 0, .15); add(st, cyl(.16, .22, .6, 14), '#a5673f', 0, .55); add(st, ball(.3, 16), '#a5673f', 0, .95); st.visible = false;
    const bar = () => snBar(Object.keys(STAMP).map(k => snCard(k, STAMP[k][0], '#fff', stampPic(k), k === sel ? 'hint2' : '')).join(''));
    const sheet = () => { const n = page + 2; pg.clear(); dots = []; pg.position.set(-9, 2.4, 1.6); pg.rotation.set(.95, 0, 0); add(pg, rbox(4.5, .1, 3.3, .05), W); add(pg, rbox(3.5, .02, .2, .01), '#c3d3ea', 0, .07, -1.25, { flat: 1 }); for (const z of [1.1, 1.35]) add(pg, rbox(3.5, .02, .1, .01), '#dbe5f3', 0, .07, z, { flat: 1 }); for (let i = 0; i < n; i++) { const d = grp(pg, (i - (n - 1) / 2) * (n < 4 ? 1.4 : 1.08), .08, 0); d.rotation.x = -1.57; d.scale.setScalar(n < 4 ? 1.3 : 1); d.r = add(d, ringG(), '#8fa4c6', 0, 0, 0, { flat: 1 }); d.q = add(d, new T.CircleGeometry(.52, 20), '#f3f8ff', 0, 0, -.01, { flat: 1 }); dots.push(d) } on = 0; run.go(.7, k => pg.position.x = lerp(-9, 0, k), () => { on = 1; bar(); a.ask('동그라미에 도장을 꾹꾹 찍어 줘!') }) };
    const hit = () => {
      if (!on) return; ray.setFromCamera(ptr, cam); const o = ray.intersectObjects(dots.filter(d => !d.did).map(d => d.q), false)[0]?.object, d = o && o.parent; if (!d) return; d.did = 1; a.wake(); const p = d.getWorldPosition(new T.Vector3()), k = sel; st.visible = true; run.go(.13, q => { st.position.set(p.x, p.y + 1.6 * (1 - q), p.z + .9 * (1 - q)); st.rotation.x = .95 }, () => { d.r.visible = false; add(d, new T.PlaneGeometry(1, 1), stampMat(k), 0, 0, .012, { r: [0, 0, rnd(-.2, .2)], flat: 1 }); noise(0, .1, 420, .3); snd.star(); const n = dots.filter(q => q.did).length; say(NUMK[n] + '!'); run.go(.2, q => st.position.y = p.y + q * 1.6, () => st.visible = false); if (n === dots.length) { on = 0; run.wait(.8, () => run.go(.7, q => { pg.position.set(lerp(0, 3.5, q), lerp(2.4, 1.3 + page * .08, q) + Math.sin(q * 3.14), lerp(1.6, 1.9, q)); pg.rotation.x = .95 * (1 - q); pg.scale.setScalar(lerp(1, .42, q)) }, () => { const c = pg.clone(); sc.add(c); a.trash.push(c); pg.scale.setScalar(1); if (++page < 3) sheet(); else { pg.clear(); page = 0; a.done() } })) } });
    };
    return { start: sheet, down: hit, pick: k => { if (STAMP[k]) { sel = k; snd.tap(); bar(); say(STAMP[k][0] + '!') } }, step() { } };
  },
  // 편지를 같은 색 통에 넣기. 우체국
  sort(a) {
    const { sc, run } = a, box = BOXC.map(([n, c], i) => { const g = grp(sc, (i - 1) * 2.5, 1.1, .5); add(g, rbox(1.9, 1.7, 1.2, .2), c, 0, .85); add(g, rbox(1.3, .2, .1, .04), K, 0, 1.3, .6); add(g, rbox(1, .6, .08, .04), W, 0, .65, .62); g.c = i; return g }), L = grp(sc); let n = 0, c = 0, on = 0, last = -1; const home = [0, 4.6, 2.2];
    const next = () => { do c = Math.random() * 3 | 0; while (c === last); last = c; L.clear(); add(L, rbox(1.9, 1.25, .1, .05), W); add(L, G('wkflap', () => { const s = new T.Shape(); s.moveTo(-.94, .6); s.lineTo(.94, .6); s.lineTo(0, -.12); s.closePath(); return new T.ShapeGeometry(s) }), '#e3eaf6', 0, 0, .06, { flat: 1 }); add(L, ball(.36, 16), BOXC[c][1], 0, -.05, .09, { s: [1, 1, .35] }); L.visible = true; L.scale.setScalar(1); run.go(.4, k => L.position.set(home[0], lerp(8, home[1], k), home[2]), () => { on = 1; a.ask('같은 색 통에 편지를 쏙 넣어 줘!', n > 0) }) };
    const drop = b => { on = 0; if (b.c !== c) { snd.no(); say('다른 색이네! 다시 찾아보자!'); jelly(b, .3); const x = L.position.x, y = L.position.y; return run.go(.3, k => L.position.set(lerp(x, home[0], k), lerp(y, home[1], k), home[2]), () => on = 1) } a.wake(); const x = L.position.x, y = L.position.y, z = L.position.z; run.go(.35, k => { L.position.set(lerp(x, b.position.x, k), lerp(y, 2.4, k) + Math.sin(k * 3.14) * .8, lerp(z, 1, k)); L.scale.setScalar(1 - k * .7) }, () => { L.visible = false; snd.star(); jelly(b, 1); burst(sc, b.position.x, 2.9, 1.3, ['#ffd93b', '#fff', BOXC[c][1]], 10, 3); say(NUMK[++n] + '!'); run.wait(.45, () => { if (n < 6) next(); else { n = 0; a.done() } }) }) };
    const at = () => { ray.setFromCamera(ptr, cam); let o = ray.intersectObjects(box, true)[0]?.object; while (o && o.c === undefined) o = o.parent; return o }, pl = new T.Plane(new T.Vector3(0, 0, 1), -2.2);
    return { start: next, down() { if (on) { const b = at(); if (b) drop(b); else grabFx(L) } }, move() { if (!on) return; a.wake(); ray.setFromCamera(ptr, cam); if (ray.ray.intersectPlane(pl, v3)) { L.position.x = clamp(v3.x, -5, 5); L.position.y = clamp(v3.y, 1.8, 5.4) } const b = at(); if (b && b.c === c) drop(b) }, pick() { }, step() { if (on) L.rotation.z = Math.sin(now * 3) * .06 }, says: () => a.boss };
  },
  // 반죽을 주물러 굽기. 빵집과 피자 가게
  bake(a) {
    const { sc, run } = a, pizza = a.k === 'pizza', MK = pizza ? [RECIPE.pizza[3], RECIPE.pizza[3], RECIPE.pizza[3]] : [ERI.bread[2], ERI.donut[2], ERI.cookie[2]], tr = grp(sc), ov = a.room.ov; let l = [], on = 0; const home = [0, 1.2, 1.9];
    const next = () => { tr.clear(); l = []; tr.scale.setScalar(1); add(tr, rbox(7, .16, 2.5, .08), '#8b93b8', 0, .1); add(tr, rbox(6.7, .1, 2.2, .06), '#b9c0d6', 0, .2); for (let i = 0; i < 3; i++) { const g = grp(tr, (i - 1) * 2.2, .25, 0); g.d = grp(g); add(g.d, ball(.85, 22), '#fbe6bd', 0, .6, 0, { s: [1, .8, 1] }); g.n = 0; g.i = i; l.push(g) } run.go(.5, k => tr.position.set(lerp(-11, 0, k), home[1], home[2]), () => { on = 1; a.ask('반죽을 쓱쓱 주물러 줘!') }) };
    const bakeIt = () => { on = 0; talk('오븐에 쏙! 노릇노릇 구워지는 중이야!'); snd.door(); run.go(.9, k => { tr.position.set(lerp(0, ov.position.x, k), lerp(home[1], 2, k) + Math.sin(k * 3.14) * .9, lerp(home[2], -2, k)); tr.scale.setScalar(lerp(1, .42, k)) }, () => { for (let i = 0; i < 8; i++) noise(i * .3, .28, 3200, .07, 2400); run.go(2.5, () => ov.fire.material.emissiveIntensity = .8 + Math.sin(now * 16) * .4, () => { ov.fire.material.emissiveIntensity = .6; for (const g of l) { g.clear(); const q = grp(g); MK[g.i](q); q.scale.setScalar(pizza ? .85 : 1.35) } snd.star(); talk('땡! 맛있게 구워졌다!'); run.go(.9, k => { tr.position.set(lerp(ov.position.x, 0, k), lerp(2, home[1], k) + Math.sin(k * 3.14) * .9, lerp(-2, home[2], k)); tr.scale.setScalar(lerp(.42, 1, k)) }, () => { l.forEach(g => jelly(g, .3)); run.wait(1, a.done) }) }) }) };
    // 반죽을 누르거나 쓱쓱 문지르면 점점 납작해진다
    let rub = null; const under = () => { ray.setFromCamera(ptr, cam); let o = ray.intersectObjects(l, true)[0]?.object; while (o && o.n === undefined) o = o.parent; return o && o.n < 3 ? o : null }, knead = o => { a.wake(); o.n++; noise(0, .08, 500, .2); tone(260 + o.n * 70, 200 + o.n * 70, 0, .1, 'sine', .15); o.d.scale.set(1 + o.n * .1, 1 - o.n * .2, 1 + o.n * .08); if (o.n === 3) { snd.star(); o.d.children[0].material = mat('#f6d9a2'); say(NUMK[l.filter(g => g.n > 2).length] + '!') } if (l.every(g => g.n > 2)) return run.wait(.6, bakeIt), on = 0; if (part() < RUBBED) return; /* 마지막 한 번은 저절로 */ on = 0; const q = l.find(g => g.n < 3); run.wait(.3, () => { burst(sc, ...top1(q), ['#ffd93b', '#fff'], 9, 3, 3); knead(q) }) },
      part = () => l.reduce((a, g) => a + Math.min(3, g.n), 0) / 9, top1 = g => [g.position.x, 2.5, 2.3], help = rubHelp(a.m, { part, left: () => l.filter(g => g.n < 3).map(top1) });
    return { start: next, down() { rub = null; if (!on) return; const o = under(); if (o) { knead(o); rub = [ptr.x, ptr.y] } }, move() { if (!on) return; const o = under(); if (!o) return rub = null; if (!rub) return rub = [ptr.x, ptr.y]; const dx = (ptr.x - rub[0]) * cam.aspect, q = Math.hypot(dx, ptr.y - rub[1]); o.d.rotation.z = clamp(dx * .9, -.25, .25); if (q > .2) { rub = [ptr.x, ptr.y]; knead(o) } }, how: () => { const o = on && l.find(g => g.n < 3); if (!o) return null; const x = o.position.x; return [[x - .5, 2.1, 2.5], [x + .5, 2.1, 2.5], [x - .5, 2.1, 2.5]] }, pick() { }, step(dt) { help(dt, on); if (on) for (const g of l) if (g.n < 3) g.rotation.z = Math.sin(now * 4 + g.i) * .05; else { g.rotation.z = 0; g.d.rotation.z = 0 } } };
  },
  // 아픈 친구 돌보기. 동물병원과 병원
  cure(a) {
    const { sc, run } = a, bub = grp(sc); let pt = null, want = [], i = 0, on = 0, c = 0, ps = shuf(PATS); const bed = grp(sc, 0, 1.1, 1.1); add(bed, rbox(4.4, .3, 2.2, .12), W, 0, .15); add(bed, rbox(4.2, .2, 2, .1), '#9be0c4', 0, .36); bub.visible = false;
    const show = () => { bub.clear(); const k = want[i]; bubM(bub); const q = grp(bub, 0, -.5, .25); CURE[k][2](q); bub.visible = true; snBar(Object.keys(CURE).map(j => snCard(j, CURE[j][0], CURE[j][1], thumb('wkcu' + j, () => mk(CURE[j][2])), j === k ? 'want' : '')).join('')); on = 1; a.ask(CURE[k][3]) };
    const next = () => { pt?.g.parent?.remove(pt.g); if (!ps.length) ps = shuf(PATS); pt = snPal(ps.pop(), 2.3); sc.add(pt.g); pt.sp = 1; pt.g.rotation.y = -1.5; want = shuf(Object.keys(CURE)).slice(0, 2 + c); i = 0; run.go(1.1, k => pt.g.position.set(lerp(9, 0, k), k > .7 ? 1.5 * (k - .7) / .3 : 0, lerp(-1, 1.1, k)), () => { pt.sp = 0; pt.g.rotation.y = 0; pt.up = 1.5; talkAs(voPlay(pt.k), '아야! 도와주세요!'); run.wait(1.6, show) }) };
    const AT = { steth: [0, 2.5], plaster: [.1, 2.2], vita: [0, 3.5], temp: [0, 3.6] }, LONG = { steth: 1.8, temp: 1.5, vita: .5, plaster: 0 };
    // 하나가 끝났을 때. 눌러서 하든, 끌어다 대든 여기로 온다. 반창고는 댄 자리에 붙는다
    const cured = (k, q) => {
      snd.star(); pt.joy = 1; burst(sc, 0, 3.4, 2, ['#ff9cc6', '#fff', '#9be0c4'], 12, 4, 4); run.wait(.9, () => { if (k !== 'plaster') q?.parent?.remove(q); else { if (!q.stuck) { q.scale.setScalar(.5); q.position.set(.1, 2, 2.2) } pt.pl = q } if (++i < want.length) return show(); snBar(''); pt.joy = 3; talkAs(voPlay(pt.k), '다 나았다! 고마워!'); run.wait(2, () => { pt.pl?.parent?.remove(pt.pl); pt.up = 0; pt.sp = 1; pt.g.rotation.y = -1.5; const p = pt; run.go(1, e => p.g.position.set(lerp(0, -10, e), p.y, lerp(1.1, -.5, e)), () => { if (++c < 2) next(); else { c = 0; p.g.parent?.remove(p.g); pt = null; a.done() } }) }) })
    };
    return { start: next, down() { }, step(dt) { if (pt) { pt.step(dt); if (pt.up) pt.g.position.y = pt.up + pt.y } bub.position.set(2.7, 5 + Math.sin(now * 2) * .05, 1) }, how: () => on ? [barBtn('.want'), [...AT[want[i]], 2.2]] : null, pick(k) {
      if (!on || !CURE[k]) return; if (k !== want[i]) { snd.no(); return say('다른 걸 찾아보자!') } on = 0; a.wake(); bub.visible = false; const q = grp(sc); CURE[k][2](q); run.go(.5, e => q.position.set(lerp(0, .3, e), lerp(.5, 2.9, e), lerp(4.5, 2.3, e)), () => cured(k, q))
    }, pull(k) {
      if (!on || !CURE[k]) return null; let t = 0, n = 0, no = 0; return { mk: () => mk(CURE[k][2]), z: 2.3, up: .1, tick(g, dt) {
        const [x, y] = AT[k]; if (Math.hypot(g.position.x - x, g.position.y + .4 - y) > (k === 'plaster' ? 1 : 1.15)) return; a.wake(); if (k !== want[i]) { if (!no) { no = 1; snd.no(); say('다른 걸 찾아보자!') } return }
        if ((n -= dt) < 0) { n = k === 'steth' ? .7 : .3; if (k === 'steth') { tone(75, 55, 0, .14, 'sine', .5); tone(65, 50, .2, .16, 'sine', .4); burst(sc, g.position.x, g.position.y + .6, 2.5, ['#ff5a80'], 4, 3, 2) } if (k === 'temp') tone(1100, 1100, 0, .05, 'square', .05) } if (k === 'steth') g.children[0].scale.setScalar(1 + Math.abs(Math.sin(t * 4.5)) * .12);
        if ((t += dt) < LONG[k]) return; on = 0; bub.visible = false; let q = null; if (k === 'plaster') { q = grp(sc); CURE[k][2](q); q.scale.setScalar(.5); q.position.set(clamp(g.position.x, -.45, .45), clamp(g.position.y, 1.9, 3), 2.2); q.stuck = 1; jelly(q, 1); snd.tap() } if (k === 'vita') snd.bite(); pullEnd(); cured(k, q)
      } } 
    } };
  },
  // 말한 친구를 카메라로 찍기. 방송국
  film(a) {
    const { sc, run } = a, cam0 = grp(sc, -1.4, 0, 2.6), l = [], bub = grp(sc); for (const s of [-1, 0, 1]) add(cam0, cyl(.05, .07, 2, 8), '#8b93b8', s * .35, .95, s ? .2 : -.3, { r: [s ? -.15 : .2, 0, s * .2] }); const hd = grp(cam0, 0, 2.3, 0); hd.rotation.y = 2.6; add(hd, rbox(.9, .75, 1.2, .15), '#2f3550'); add(hd, cyl(.28, .36, .5, 16), '#5b6180', 0, 0, .8, { r: [1.57, 0, 0] }); for (const z of [-.3, .3]) add(hd, cyl(.32, .32, .2, 18), '#ff86b5', 0, .68, z, { r: [0, 0, 1.57] }); const red = add(hd, ball(.1, 10), glow('#ff3b30', .8), .3, .45, .5); let c = 0, last = -1, n = 0, on = 0, fl = 0; const lamp = new T.PointLight('#ffffff', 0, 30); lamp.position.set(0, 5, 3); sc.add(lamp);
    const ask = () => { do c = Math.random() * 3 | 0; while (c === last); last = c; on = 1; bub.clear(); bubM(bub); const f = new T.Mesh(new T.PlaneGeometry(1.6, 1.6), l[c].face); f.position.z = .13; bub.add(f); bub.visible = true; a.ask(FILM[l[c].k]) };
    return { start() { for (const o of l) sc.remove(o.g); l.length = 0; shuf(Object.keys(FILM)).slice(0, 3).forEach((k, i) => { const o = snPal(k, 2.3); o.k = k; o.i = i; o.g.position.set(-1.1 + i * 2.5, .5, -2.1 + (i === 1 ? -.3 : 0)); o.face = new T.MeshBasicMaterial({ map: new T.TextureLoader().load(thumb('wkfi' + k, () => SNPAL[k][1]().g)), transparent: true }); sc.add(o.g); l.push(o) }); n = 0; ask() }, down() {
      if (!on) return; ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(l.map(o => o.g), true)[0]?.object; if (!h) return; const o = l.find(o => { let q = h; while (q) { if (q === o.g) return true; q = q.parent } return false }); if (o !== l[c]) { snd.no(); o.joy = .6; return say('다른 친구야! 다시 찾아보자!') } on = 0; a.wake(); tone(1400, 1400, 0, .04, 'square', .12); noise(.05, .12, 3000, .2); fl = 1; o.joy = 1.6; snd.star(); say('찰칵!'); bub.visible = false; n++; run.wait(1.2, () => { if (n < 5) ask(); else a.done() })
    }, pick() { }, step(dt) { l.forEach(o => { o.step(dt); o.g.position.y = .5 + o.y; o.g.rotation.y = Math.sin(now * 2 + o.i * 2) * .35 }); fl = Math.max(0, fl - dt * 3); lamp.intensity = fl * 160; red.visible = Math.sin(now * 6) > 0; bub.position.set(-3.2, 5 + Math.sin(now * 2) * .05, 0); hd.rotation.y = lerp(hd.rotation.y, Math.PI - Math.atan2((l[c]?.g.position.x || 0) + 1.4, 4.7), Math.min(1, dt * 5)) } };
  }
};

/* ---------- 일터에 들어가기 ---------- */
// 우리 가족이나 이웃이 아무도 다니지 않는 일터를 지키는 마을 어른: [머리 모양, 키, 피부, 옷]
const FOLK = {
  office: [11, 'd', 1, { top: 'stripe', hair: 'black', acc: 'glasses' }], tv: [12, 'e', 2, { top: 'hoodie', hat: 'headph', hair: 'brown' }], vet: [5, 'd', 0, { top: 'doctor', hair: 'orange' }], post: [10, 'e', 1, { top: 'overall', hat: 'cap', hair: 'brown' }],
  bread: [9, 'd', 1, { top: 'dots', pants: 'red', hair: 'brown' }], hosp: [7, 'e', 3, { top: 'doctor', acc: 'glasses', hair: 'black' }], school: [3, 'd', 0, { top: 'dots', acc: 'glasses', hair: 'black' }], pizza: [12, 'e', 2, { top: 'fire', hair: 'black' }]
};
share({ FOLK });
function wkLook(n) { const [s, z, k] = FOLK[n.slice(1)]; return { s, z, k } }
// 일하는 사람 한 명
// 접속해 있는 사람이면 지금 입은 옷 그대로
const wkWear = id => { const r = Object.values(N.R).find(r => r.d.n === id); return r ? wearOf(r.d.w) : npcWear(id) };
function wkMan(id, k) {
  const folk = typeof id === 'string' && id[0] === '~', q = makeKid(folk ? { hat: 'none', top: 'stripe', pants: 'jean', shoes: 'black', acc: 'none', hair: 'brown', ...FOLK[k][3] } : wkWear(id), id); if (k === 'bread' || k === 'pizza') { chefHat(q); wkApron(q, '#ff7a59') } if (k === 'hosp' || k === 'vet') wkApron(q, '#9be0c4'); return { id, n: folk ? '마을 어른' : whoIs(id), g: q.g, o: q, sp: 0, y: 0, step(dt) { q.pose = this.pose || (this.busy && !this.sp ? 'work' : 'stand'); q.step(dt, this.sp) }, mood(m, t) { q.feel(m, t); } };
}
const WHI = { stamp: '도장 찍는 일을 도와줄래?', sort: '편지 나누는 일을 도와줄래?', bake: '굽는 일을 도와줄래?', cure: '아픈 친구를 같이 도와줄래?', film: '사진 찍는 일을 도와줄래?' };
function wkOpen(k, o = {}) {
  const w = WK[k], m = cameFrom({ sc: new T.Scene(), cam: a => funCam(11.6, 6.3, a > 1.7 ? 2 : 2.5, 13, 31)(a), lum: [2.4, 1.6, [4, 12, 11], 10] }, ...w.door, '다음에 또 도와줘!'), sc = m.sc, run = snRun(), R = ROOM[k], room = grp(sc), trash = []; let n = 0, idle = 0, say9 = '', live = null, job = null;
  funRoom(sc, ...R[0]); R[1](room); const ct = grp(sc); if (w.job !== 'film') counter(ct, { office: '#8fb0dc', school: '#e0a868', post: '#d98a5f', vet: '#8fcfa0', hosp: '#8fc6e0' }[k]);
  const all = wkStaff(k), ids = (o.who !== undefined ? [o.who, ...all.filter(i => i !== o.who)] : all.length ? all : ['~' + k]).slice(0, 2), men = ids.map(i => wkMan(i, k)), SLOT = w.job === 'film' ? [[-5.4, .2], [-6.9, -1.6]] : ['office', 'school'].includes(k) ? [[-4.9, -2], [-.7, -3.4]] : [[-4.6, -1.4], [-2.6, -2.7]], boss = men[0];
  men.forEach((q, i) => { q.g.position.set(SLOT[i][0], 0, SLOT[i][1]); q.g.rotation.y = .25; q.busy = 1; sc.add(q.g) }); if (boss.id === 4 || k === 'office') boss.g.rotation.y = .35;
  const a = { sc, run, m, k, room, trash, boss: boss.o, ask(t, quiet) { say9 = t; idle = 0; if (!quiet) talkAs(voOf(boss.id), t) }, wake() { idle = 0 }, done() { n++; idle = 0; say9 = ''; snBar(''); for (const q of trash) sc.remove(q); trash.length = 0; kid.pose = 'cheer'; kid.feel?.('joy', 3); men.forEach(q => { q.mood('joy', 3); q.pose = 'cheer' }); snd.yay(); stars(2); did('work'); snParty(m, 4, 5, 5); talkAs(voOf(boss.id), '일을 도와줘서 고마워!', '별 두 개!'); run.wait(3.6, () => { kid.pose = 'stand'; men.forEach(q => q.pose = ''); if (o.once) return closeMini(...m.home); live = job; job.start() }) } };
  const begin = () => { job = JOBS[w.job](a); live = job; job.start() };
  m.start = () => { wkCall(k, ids); m.men = ids; snKid(m, -.5); opMark('job'); $('mini-info').textContent = w.n; snBar(''); if (o.scene) return o.scene({ m, ct, sc, run, men, boss, room, begin: () => { boss.busy = 1; talkAs(voOf(boss.id), WHI[w.job]); run.wait(2.4, begin) }, hold: q => m.hold = q }); kid.pose = 'wave'; boss.pose = 'wave'; boss.mood('joy', 2); talkAs(voOf(boss.id), '어서 와! ' + w.t); run.wait(3, () => { boss.pose = ''; kid.pose = 'stand'; talkAs(voOf(boss.id), WHI[w.job]); run.wait(2.2, begin) }) };
  m.says = () => boss.o; m.down = () => live?.down?.(); m.move = () => live?.move?.(); m.pick = q => { if (pullOn()) return; o.pick?.(q); live?.pick?.(q) }; m.pull = d => live?.pull?.(d.sn) || null; m.how = () => live?.how?.() || null;
  m.step = dt => { run.step(dt); const wide = cam.aspect > 1; if (!m.hold) kid.g.position.set(w.job === 'film' ? wide ? 6.3 : 3.6 : wide ? 4.7 : 3.3, 0, w.job === 'film' ? 1.2 : wide ? -.9 : -1.2); for (const q of men) { q.step(dt) } live?.step?.(dt); if (m.kidSp) kid.step(dt, m.kidSp); if (say9 && live && (idle += dt) > 9) { idle = 0; talk(say9) } };
  m.stop = () => { m.pack?.parent?.remove(m.pack); o.off?.() }; m.peek = () => ({ n, say9 }); m.air = { hosp: 'hospital', vet: 'vet', school: 'class', bread: 'kitchen', pizza: 'kitchen' }[k] || 'office'; if (k === 'hosp') m.tune = 'home'; snOpen(m);
}
openWork = function (k) { wkOpen(k) };
share({ WK, wkBusy, wkGo, wkWear, wkLook, wkStaff });
})();
