// 가방: 모은 재료, 먹을 것과 물고기, 가구, 보물을 한곳에서 그림으로 본다. 누르면 이름을 읽어 주고 할 수 있는 일을 보여 준다
/* 가방에만 따로 저장하는 것은 없다. 재료(S.nt.it), 장 본 것(S.food), 물고기(S.sea), 산 것과 만든 것(S.own), 창고(집의 st)를 모아서 보여 줄 뿐이라, 전에 모은 것도 그대로 들어 있다 */
(() => {
share({ openBag, bagFly });
Object.assign(IC, {
  bag: '<path d="M16 14V11a8 8 0 0 1 16 0v3" fill="none" stroke="#a5673f" stroke-width="4"/><path d="M9 20q0-8 9-8h12q9 0 9 8v17q0 6-6 6H15q-6 0-6-6z" fill="#ff7a59"/><path d="M9 21h30v6q-15 7-30 0z" fill="#e8583a"/><rect x="14" y="29" width="20" height="10" rx="4" fill="#ffc52e"/><rect x="21" y="23" width="6" height="8" rx="2.500" fill="#fff3d6"/>',
  eat: '<path d="M15 5v13q0 4-3 4v21h-4V22q-3 0-3-4V5M10 5v12" fill="none" stroke="#8b93b8" stroke-width="3.500"/><path d="M30 24h13q0 15-6.500 19Q30 39 30 24z" fill="#fff3dc"/><circle cx="36.500" cy="17" r="8" fill="#ff4b3e"/><path d="M36 9q1-5 6-5" fill="none" stroke="#3fae67" stroke-width="3"/>',
  pot: '<path d="M8 20h32v14q0 8-8 8H16q-8 0-8-8z" fill="#ff5a48"/><path d="M3 24h6M39 24h6" stroke="#ff5a48" stroke-width="5"/><rect x="6" y="14" width="36" height="7" rx="3.500" fill="#8b93b8"/><circle cx="24" cy="10" r="4" fill="#ffc52e"/>',
  hammer: '<path d="M21 20L8 41l5 3 14-20z" fill="#d99a5b"/><path d="M14 9l20-4 9 9-5 6-8-3-5 6-11-6z" fill="#8b93b8"/>',
  vase: '<path d="M16 24h16q-3 6 2 11 2 9-10 9t-10-9q5-5 2-11z" fill="#58a6ff"/><path d="M24 24V13M22 24L14 14M26 24l8-9" stroke="#3fae67" stroke-width="3"/><circle cx="24" cy="9" r="6" fill="#ff5a80"/><circle cx="12" cy="12" r="5" fill="#ffd93b"/><circle cx="36" cy="13" r="5" fill="#b98af0"/>',
  museum: '<path d="M4 17L24 5l20 12z" fill="#ffc52e"/><path d="M8 19h6v17H8zM21 19h6v17h-6zM34 19h6v17h-6z" fill="#fff3d6" stroke="#d9b27c" stroke-width="2"/><path d="M4 37h40v6H4z" fill="#d9b27c"/>'
});
// 그대로 먹을 수 있는 것
const RAW = new Set(['apple', 'banana', 'berry', 'carrot', 'tomato', 'milk', 'cheese', 'rice', 'orange', 'peach', 'pear', 'cherry', 'lemon', 'coco', 'popcorn', 'gum', 'rbow']);
const walkable = () => !busy && !P.ride && ['town', 'home'].includes(mode);
const home = f => () => { if (!atMine() || !H.p) return hpHome(f); f() };
const goBook = () => openBook(), make = () => openCraft(), cook = k => home(() => openCook(0, k));
const toVase = () => { const o = H.all.find(o => prop(o.t).k === 'vase' && (o.d || '').length < prop(o.t).v[2]); if (o) return openVase(o); startEdit(); if (edit && putNew('vase', firstCol('vase'))) say('꽃병을 놓았어! 이제 꽃을 꽂아 보자!') };
const SEAK = { 0: 'fish', ...Object.fromEntries(Object.entries(CATCH).map(([k, i]) => [i, k])) }; // 요리할 수 있는 물고기
// 칸: { id, n 이름, c 개수, p 그림, a 할 수 있는 일 [그림, 이름, 하는 일] }
const TAB = {
  mat: ['재료', '#ffe2bd', () => gItPic('wood'), () => Object.keys(GIT).filter(k => S.nt.it[k] > 0).map(k => ({ id: k, n: GIT[k][0], c: S.nt.it[k], p: gItPic(k), a: [['hammer', '만들기', make], ...(RAW.has(k) ? [['eat', '먹기', () => munch(k, 1)]] : [])] })).concat(Object.keys(FLW).filter(k => S.nt.fl[k] > 0).map(k => ({ id: 'fl' + k, n: FLW[k][0], c: S.nt.fl[k], p: flPic(k), a: [['vase', '꽃병에 꽂기', home(toVase)]] }))), '나무를 흔들고 바닷가를 걸으면 재료가 모여!'],
  food: ['먹을 것', '#ffd9d2', () => foodPic('apple'), () => [...Object.keys(FOOD).filter(k => S.food[k] > 0).map(k => ({ id: k, n: FOOD[k][0], c: S.food[k], p: foodPic(k), a: [['pot', '요리하기', cook(k)], ...(RAW.has(k) ? [['eat', '먹기', () => munch(k, 0)]] : [])] })), ...FISH.map((f, i) => ({ id: 'fish' + i, n: f[0], c: fishLeft(i), p: thumb('fish' + i, f[2]), a: [...(SEAK[i] ? [['pot', '요리하기', cook(SEAK[i])]] : []), ['album', '물고기 도감', goBook]] })).filter(q => q.c > 0)], '마트에서 장을 보거나 물고기를 잡으면 여기에 들어와!'],
  furn: ['가구', '#e6d8fb', () => thumb('fsofa', () => makeFurn('sofa', FCOL[1])), () => { const l = S.own.filter(k => k.startsWith('f:') && FURN[k.slice(2)]).map(k => k.slice(2)), st = store(); return [...l.map(k => ({ id: k, n: FURN[k][0], c: 0, p: thumb('f' + k, () => makeFurn(k, FCOL[firstCol(k)])), a: [['house', '집에 놓기', home(() => { startEdit(); edit && putNew(k, firstCol(k)) })], ...(putCan(k) ? [['town', '마을에 놓기', () => putStart(k)]] : [])] })), ...st.map(([k, c, s, n, c2], i) => ({ id: 'st' + i, n: FURN[k][0], c: n, p: thumb('f' + k + 'c' + c + (c2 ? 'd' + c2 : ''), () => furnOf(k, c, c2)), box: 1, a: [['box', '창고에서 꺼내기', home(() => { startEdit(); edit && deco('store') })]] }))] }, '가구를 만들거나 사면 여기에 들어와!'],
  gem: ['보물', '#cdeeff', () => ntFosPic(0), () => [
    ...FOSSILS.map((f, i) => ({ id: 'f' + i, n: f[0], c: S.nt.fos[i] || 0, p: ntFosPic(i), a: shown('f' + i) })), ...BUGS.map((b, i) => ({ id: 'b' + i, n: b[0], c: S.nt.bug[i] || 0, p: ntPic(i), a: shown('b' + i) })),
    ...TRE.map((f, i) => ({ id: 't' + i, n: f[0], c: S.sea.tre?.[i] || 0, p: trePic(i), a: shown('t' + i) })), ...FODD.map((f, i) => ({ id: 'o' + i, n: f[0], c: i === 1 ? lfStock('weed') : S.sea.odd?.[i] || 0, p: thumb('fodd' + i, f[1]), a: [...(i === 1 ? [['pot', '요리하기', cook('weed')]] : []), ['album', '물고기 도감', goBook]] })), ...Object.keys(TOYS).map(k => ({ id: 't' + k, n: TOYS[k][0], c: S.toys.got[k] ? 1 : 0, p: thumb('toy' + k, TOYS[k][1]), a: toHome('ft' + k) })), ...Object.keys(FIG).flatMap(s => FIG[s].map(([n], i) => ({ id: 'fg' + s + i, n, c: S.pay.fig[s + i] || 0, p: figPic(s, i, S.pay.fig[s + i] > 1), a: toHome('fg' + s + i) })))].filter(q => q.c > 0), '곤충과 화석과 장난감을 모으면 여기에 들어와!']
};
const toHome = k => [['house', '집에 놓기', home(() => { startEdit(); edit && putNew(k, 0) })]];
const shown = id => [['museum', S.nt.nw.includes(id) ? '전시하기' : '박물관 가기', () => openMuseum(id)]];
const store = () => { const k = myHouse(); return ((k ? HL[k] : mine0)?.L?.st || []).filter(q => FURN[q[0]]) };
let tab = 'mat', list = [];

function openBag(t) {
  if (typeof t === 'string') tab = t; list = TAB[tab][3](); const [, c, , , hint] = TAB[tab];
  panel('가방', `<div class="bagw"><div class="bagt">${Object.entries(TAB).map(([k, q]) => `<button data-bgt="${k}" aria-pressed="${k === tab}" style="background:${q[1]}"><img alt="" src="${q[2]()}"><b>${q[0]}</b></button>`).join('')}</div><div class="bagl" style="background:${c}">${list.length ? list.map((q, i) => `<button data-bg="${i}" aria-label="${q.n}${q.c ? ' ' + q.c + '개' : ''}"><img alt="" src="${q.p}">${q.c ? `<i>${q.c}</i>` : ''}${q.box ? `<u>${ico('box')}</u>` : ''}</button>`).join('') : `<p>${hint}</p>`}</div></div>`, 'bagp');
}
function pickOne(i) {
  const q = list[i]; if (!q) return; snd.tap(); $('pbody').querySelector('.ask')?.remove();
  $('pbody').insertAdjacentHTML('beforeend', `<div class="ask bagask"><div><img alt="" src="${q.p}"><b>${q.n}</b>${q.c > 1 ? `<p>${q.c}</p>` : ''}<div class="askrow"><button data-bgx aria-label="닫기">${ico('x')}</button>${q.a.map(([ic, n], j) => `<button data-bga="${i},${j}"><i>${ico(ic)}</i><b>${n}</b></button>`).join('')}</div></div></div>`); say(q.n + '!');
}
// 꺼내서 냠냠 먹기: 하나 줄어든다
function munch(k, wild) {
  if (!walkable()) return talk('먼저 땅에 내려 보자!'); if (wild) { if (!(S.nt.it[k] > 0)) return; S.nt.it[k]--; ntSave() } else { if (!(S.food[k] > 0)) return; S.food[k]--; save('food', S.food) }
  const g = grp(kid.b, 0, 1.3, .85), m = mk(wild ? GIT[k][1] : FOOD[k][1]); g.add(m); const b = new T.Box3().setFromObject(m), s = b.getSize(new T.Vector3()); g.scale.setScalar(.5 / (Math.max(s.x, s.y, s.z) || 1) * kid.g.scale.x); const z = g.scale.x; P.h = 0; kid.g.rotation.y = 0; kid.pose = 'work'; talk('냠냠냠! 정말 맛있다!'); setTimeout(snd.bite, 400);
  chain([.5, e => g.scale.setScalar(z * Math.max(.05, e))], [1.5, e => g.scale.setScalar(z * (1 - e * .85))], [.01, () => { kid.b.remove(g); kid.pose = 'stand'; cheer(1.5); snd.star(); burst(scene(), P.x, 2.4, P.z + .6) }]);
}
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!d) return; if (d.bgt) { snd.tap(); openBag(d.bgt); return say(list.length ? TAB[tab][0] + '!' : TAB[tab][4]) } if (d.bg != null) return pickOne(+d.bg);
  if (d.bgx != null) { snd.tap(); return b.closest('.ask').remove() } if (d.bga) { const [i, j] = d.bga.split(',').map(Number), f = list[i]?.a[j]?.[2]; if (!f) return; snd.tap(); closePanel(true); f() }
});
// 무언가 얻으면 가방 단추가 통통 튄다
/* 주운 것: 작은 그림이 통 튀어 올랐다가 가방으로 쏙 들어가고, 단추 밑에 +1이 나온다. 잇달아 주우면 숫자만 올라간다
   at: 주운 자리 [x, y, z]. name: 처음 찾은 것이면 그림 밑에 이름. 가방 단추가 안 보이면(놀이 안) 위로 떠오르며 사라진다 */
let flying = 0, got = 0, gotT = 0; const gotI = document.createElement('i'); gotI.className = 'got'; gotI.setAttribute('aria-hidden', 'true');
function bagFly(pic, at, name = '') {
  const bag = $('b-bag'), r = bag.getBoundingClientRect(), to = r.width > 4 && getComputedStyle(bag).visibility !== 'hidden' && !document.body.classList.contains('cover'), e = document.createElement('div'), im = document.createElement('img'), v = at && v3.set(...at).project(cam);
  const x = v ? clamp((v.x + 1) / 2, .12, .88) * innerWidth : innerWidth / 2, y = v ? clamp((1 - v.y) / 2, .25, .8) * innerHeight : innerHeight * .45; e.className = 'fly'; e.setAttribute('aria-hidden', 'true'); im.alt = ''; im.src = pic; e.append(im); if (name) { const b = document.createElement('b'); b.textContent = name; e.append(b) } if (!to) { const b = document.createElement('u'); b.textContent = '+1'; e.append(b) } document.body.append(e); flying++;
  const p = (a, b, s, o = 1) => ({ transform: `translate(${a}px,${b}px) translate(-50%,-50%) scale(${s})`, opacity: o }), up = Math.max(40, y - innerHeight * .13), hold = name ? 1100 : 260, fin = () => { e.remove(); flying--; if (to) { got++; gotI.textContent = '+' + got; if (!gotI.parentNode) bag.append(gotI); gotI.classList.remove('on'); void gotI.offsetWidth; gotI.classList.add('on'); clearTimeout(gotT); gotT = setTimeout(() => { got = 0; gotI.classList.remove('on') }, 1800); bagBump() } };
  const all = 280 + hold + 460, k = t => t / all; e.animate([{ ...p(x, y, .2, 0), easing: 'cubic-bezier(.3,1.6,.6,1)' }, { ...p(x, up, 1), offset: k(280) }, { ...p(x, up, 1), offset: k(280 + hold), easing: 'cubic-bezier(.5,0,.8,.6)' }, to ? p(r.left + r.width / 2, r.top + r.height / 2, .3) : p(x, up - 50, .9, 0)], { duration: all, fill: 'forwards' }); setTimeout(fin, all);
}
function bagBump() { const b = $('b-bag'); b.classList.remove('come'); void b.offsetWidth; b.classList.add('come') }
$('b-bag').onclick = () => { if (busy || SEA.f || GD.sit) return; snd.tap(); openBag(); say(list.length ? '무엇이 들어 있을까?' : TAB[tab][4]) };
const held = () => [S.nt.it, S.nt.fl, S.food, S.sea.fish].reduce((a, o) => a + Object.values(o).reduce((n, v) => n + (+v || 0), 0), S.own.length); let seen = held();
setInterval(() => { const n = held(); if (n > seen && started && !flying && !got) bagBump(); seen = n }, 700);
})();
