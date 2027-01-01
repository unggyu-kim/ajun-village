// 옷가게: 걸려 있는 옷을 눌러 입어 보고 별로 산다. 산 옷은 옷장에 걸리고, 지금 입은 옷은 그대로다
/* 글과 숫자를 몰라도 되게, 값은 별 그림으로 줄 세운다. 가진 별만큼 노랗게 차고 모자란 만큼 빈 별로 남는다 */
(() => {
share({ openCloth, csPics });
Object.assign(IC, {
  shopbag: '<path d="M9 16h30l3 27H6z" fill="#ff5a80"/><path d="M16 21v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#7a2444" stroke-width="3.500"/><path d="M24 24l2.800 5.700 6.200.900-4.500 4.400 1.100 6.200-5.600-3-5.600 3 1.100-6.200-4.500-4.400 6.200-.900z" fill="#ffd93b"/>',
  hanger: '<path d="M24 19v-3a5 5 0 1 0-5-5" fill="none" stroke="#5a6bd8" stroke-width="4"/><path d="M24 19L5 33q-2 5 3 5h32q5 0 3-5z" fill="#fff" stroke="#5a6bd8" stroke-width="4"/>'
});
const CS = { on: 0, tab: 'top', k: null, face: 0, base: null, clerk: null, q: [] }, CTAB = { top: ['윗옷', 'bear'], pants: ['바지', 'pinksk'], shoes: ['신발', 'duckboot'], hat: ['모자', 'frogh'], acc: ['소품', 'butter'] };
document.body.insertAdjacentHTML('beforeend', `<div id="cshop"><div id="cs-tabs"></div><div id="cs-list"></div><div id="cs-pay"><button id="cs-x" aria-label="밖으로 나가기">${ico('out')}</button><div id="cs-cost"></div><button id="cs-buy" aria-label="별로 사기">${ico('shopbag')}</button></div></div><div id="cs-stars">${ico('star')}<b></b></div>`);
const csStars = (n, full = S.stars) => { let h = ''; for (let i = 0; i < n; i++) h += `<i class="${i < full ? 'f' : ''}">${ico('star')}</i>`; return h };

/* ---------- 가게 안 ---------- */
function makeShopRoom() {
  const sc = new T.Scene(); sc.background = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c9ecff'); g.addColorStop(1, '#fff6dc'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
  add(sc, cyl(40, 40, .2, 60), '#e0b184', 0, -.16, 0, { flat: 1 }); add(sc, cyl(2, 2, .08, 50), '#ff9c83', 0, -.03, .1, { flat: 1 }); add(sc, cyl(1.6, 1.6, .09, 50), '#fff1d6', 0, -.025, .1, { flat: 1 }); add(sc, rbox(40, 9, .3, .05), mat('#bfe6f7'), 0, 4, -4.6, { flat: 1 });
  for (let i = -9; i < 10; i++) add(sc, rbox(.5, 9, .06, .02), '#d9f2fb', i * 1.9, 4, -4.43, { flat: 1 }); for (let i = -12; i < 13; i++) add(sc, cyl(.5, .5, .9, 16), i % 2 ? '#ff7a9c' : '#fff', i * .98, 5.5, -3.9, { r: [RX - .5, 0, 0], flat: 1 });
  const rail = (x, y, w, l) => { add(sc, cyl(.05, .05, w, 10), '#8b93b8', x, y, -3.5, { r: [0, 0, RX] }); l.forEach((c, i) => { const g = grp(sc, x + (i - (l.length - 1) / 2) * (w / l.length), y - .12, -3.5); g.rotation.y = .5; add(g, torus(.07, .02, 4.4), '#8b93b8', 0, .1); add(g, rbox(.72, .9, .2, .1), c, 0, -.55); for (const s of [-1, 1]) add(g, rbox(.24, .46, .18, .08), c, s * .44, -.34, 0, { r: [0, 0, s * .5] }); add(g, starGeo(.15, .04), i % 2 ? '#fff' : '#ffe27a', 0, -.5, .1, { r: [0, -RX, 0] }) }) };
  rail(-3.3, 4.1, 4.4, ['#ff5a48', '#58a6ff', '#5ccf76', '#b98af0', '#ffb01f']); rail(2.4, 3.9, 4.6, ['#ff86b5', '#2f9e6e', '#ff8a3d', '#3f7df0', '#ffd93b']); rail(2.4, 2.2, 4.6, ['#9a63e0', '#ffc52e', '#49b8e8', '#e8392c', '#8fdc9c']);
  { const g = grp(sc, -2.25, 0, -2.2); add(g, rbox(2.1, 1.05, .9, .12), '#ff9a3d', 0, .5); add(g, rbox(2.3, .14, 1.05, .06), '#fff3dc', 0, 1.08); add(g, starGeo(.26, .08), '#ffe27a', 0, .55, .48, { r: [0, -RX, 0] }); add(g, rbox(.5, .36, .36, .06), '#8b93b8', .65, 1.32); add(g, rbox(.34, .16, .04, .02), glow('#a5f0c0', .6), .65, 1.38, .19) }
  const k = CS.clerk = makeKid({ hat: 'ribbon', top: 'hanbok', pants: 'pink', shoes: 'pink', acc: 'none', hair: 'orange' }, 3); k.g.position.set(-2.4, .1, -3); k.g.rotation.y = .35; k.pose = 'wave'; sc.add(k.g); return sc;
}

/* ---------- 들어가고 나오기 ---------- */
function openCloth() {
  if (P.ride) dismount(); snd.door(); const at = [P.x, P.z];
  wipe(() => {
    if (!CS.room) lightUp(CS.room = makeShopRoom(), 'cstage', 2.2, 1.8, [4, 9, 9], 8); CS.base = { stage, from: mode, at }; stage = CS.room; CS.on = 1; CS.k = null; CS.face = 0; document.body.dataset.cs = 1; setMode('stage'); stage.add(kid.g); kid.pose = 'stand'; if (kid.umb) kid.umb.visible = false; place(0, 0, 0); kid.g.position.y = .04; spin = spinV = 0;
    csTab(CS.tab); csPay(); CS.clerk.pose = 'wave'; talk('옷가게에 어서 와! 별로 옷을 살 수 있어!');
  });
}
function closeCloth() {
  if (!CS.on || CS.out) return; CS.out = 1; snd.door(); const b = CS.base; wipe(() => { CS.on = CS.out = 0; CS.q = []; delete document.body.dataset.cs; kid.wear(S.wear); stage = b.stage; setMode(b.from); scene().add(kid.g); place(...b.at, 0); cheer(); talk(CS.got ? '옷장에서 새 옷을 입어 보자!' : '다음에 또 놀러 와!'); CS.got = 0 });
}

/* ---------- 옷 고르기 ---------- */
// 그림은 눈에 보이는 것부터 한 번에 두 장씩 찍는다. 백 벌이 넘어도 가게가 멈칫하지 않는다
const csEye = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { csEye.unobserve(e.target); CS.q.push(e.target) } }, { rootMargin: '200px' });
function csPics() { if (!CS.on) return; for (let i = 0; i < 2 && CS.q.length; i++) { const b = CS.q.shift(); if (b.isConnected) { b.querySelector('img').src = clothPic(CS.tab, b.dataset.c); csFree(CS.tab, b.dataset.c) } } }
// 입지 않은 옷의 천은 그림만 찍고 그래픽 메모리에서 내린다. 다시 입으면 저절로 올라간다
function csFree(t, k) { for (const q of t === 'top' ? [k] : t === 'pants' ? ['p:' + k, 'l:' + k] : []) topMats[q]?.map.dispose() }
function csTab(t) {
  CS.tab = t; CS.q = []; csEye.disconnect(); $('cs-tabs').innerHTML = Object.keys(CTAB).map(k => `<button data-ct="${k}" aria-label="${CTAB[k][0]}" aria-pressed="${k === t}"><img alt="" src="${clothPic(k, CTAB[k][1])}"></button>`).join('');
  $('cs-list').innerHTML = Object.keys(CL[t]).filter(k => CPRICE[t + ':' + k]).map(k => `<button data-c="${k}" aria-label="${CL[t][k][0]}"><img alt=""><span></span></button>`).join(''); $('cs-list').scrollTop = 0; csMarks(); for (const b of $('cs-list').children) csEye.observe(b);
}
function csMarks() { for (const b of $('cs-list').children) { const id = CS.tab + ':' + b.dataset.c, got = has(id); b.className = got ? 'got' : ''; b.setAttribute('aria-pressed', CS.k === id); const h = got ? ico('check') : csStars(CPRICE[id]), s = b.lastElementChild; if (s.dataset.h !== (got ? 'g' : S.stars)) { s.dataset.h = got ? 'g' : S.stars; s.innerHTML = h } } $('cs-stars').lastElementChild.textContent = S.stars }
function csPay() { const id = CS.k, n = CPRICE[id], got = id && has(id); $('cs-cost').innerHTML = !id ? `<em>${ico('hanger')}</em>` : got ? `<em>${ico('check')}</em>` : csStars(n); $('cs-buy').className = !id || got ? 'none' : S.stars >= n ? 'can' : 'far' }
$('cs-tabs').onclick = e => { const t = e.target.closest('[data-ct]')?.dataset.ct; if (!t) return; snd.tap(); say(CTAB[t][0]); csTab(t) };
$('cs-list').onclick = e => {
  const b = e.target.closest('[data-c]'); if (!b || CS.out) return; const k = b.dataset.c, t = CS.tab, id = t + ':' + k, n = CL[t][k][0]; CS.k = id; snd.star(); const w = { ...S.wear, [t]: k };
  if (t === 'pants' && CL.pants[k][3] && TOPS[w.top][4] && CWIDE.has(w.top)) w.top = WEAR0.top; kid.wear(w); kid.pose = 'stand'; spin = angle(spin); spinV = 9; CS.face = t === 'acc' && CBACK(k) ? 2.6 : 0; burst(stage, 0, 2, .6, undefined, 10, 4); csMarks(); csPay(); say(has(id) ? n + '! 벌써 샀어!' : S.stars >= CPRICE[id] ? n + '! 살까?' : n + '!');
};
$('cs-x').onclick = closeCloth;
$('cs-buy').onclick = () => {
  const id = CS.k, n = CPRICE[id]; if (CS.out) return; if (!id) { snd.tap(); return say('마음에 드는 옷을 골라 봐!') } if (has(id)) { snd.tap(); return say('벌써 샀어!') }
  if (S.stars < n) { snd.no(); return say(`별이 ${n - S.stars}개 더 있어야 해! 미션을 해 보자!`) }
  stars(-n); S.own.push(id); save('own', S.own); CS.got = 1; snd.yay(); spinV = 16; CS.face = 0; kid.pose = CS.clerk.pose = 'cheer'; setTimeout(() => { if (CS.on) { kid.pose = 'stand'; CS.clerk.pose = 'wave' } }, 2200); for (let i = 0; i < 3; i++) setTimeout(() => CS.on && burst(stage, rnd(-1, 1), rnd(2, 3.4), .6, undefined, 24, 6), i * 260); csMarks(); csPay(); const [t, k] = id.split(':'); talk(CL[t][k][0] + '! 샀다! 옷장에 있어!');
};
share({ CS });
})();
