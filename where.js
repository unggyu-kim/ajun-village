// 재료 찾기 안내: 모자란 재료를 누르면 어느 마을 어디에서 나는지 그림과 목소리로 알려 주고, 누르면 그 마을에 가서 강아지나 파랑새가 데려다준다(guide.js)
/* 새 재료를 GIT에 넣으면 여기 FROM에도 어디서 나는지 꼭 적는다(없으면 plays.js의 where: 검사가 실패한다). 자리를 숫자로 적지 않고 그때그때 찾으므로, 나무나 텃밭이나 놀이가 다른 마을로 옮겨 가도 저절로 따라간다 */
(() => {
share({ whereOpen, whereOf, whereGo });
// 어디서 나는지: [방법, 무엇]. 쉬운 것부터 적는다
const TREE = f => [['tree', f]], FARM = [['farm']], SEA = [['dive']];
const FROM = {
  wood: TREE(''), leaf: TREE(''), ...Object.fromEntries(['apple', 'orange', 'peach', 'pear', 'cherry', 'cone', 'rbow', 'lemon', 'coco', 'amber', 'popcorn', 'gum'].map(f => [f, TREE(f)])),
  shell: [['beach']], stone: [['beach']], pearl: [['beach'], ['dive']], flower: FARM, pumpkin: FARM, berry: FARM, carrot: FARM, cotton: FARM,
  gem: [['dig'], ['boat']], seastar: SEA, conch: SEA, coral: SEA, seagem: SEA, goldcoin: SEA
};
const close = l => l.reduce((a, q) => !a || Math.hypot(q[0] - P.x, q[1] - P.z) < Math.hypot(a[0] - P.x, a[1] - P.z) ? q : a, null);
const trees = (f, t) => [...WOOD, ...V.trees].filter(q => (!f || q.f === f) && townAt(q.x, q.z) === t);
// 방법마다: how 말, pic 그림, towns 나는 마을, at(무엇, 마을) 갈 자리, run 바로 여는 놀이
const HOW = {
  tree: { how: '나무를 흔들어 보자!', pic: f => treePic(f || 'apple'), towns: f => f ? treeTowns(f) : [hereTown()],
    at: (f, t) => { const l = trees(f, t), r = l.filter(q => q.fr > 0); return close((r.length ? r : l).map(q => [q.x, q.z])) } },
  beach: { how: '바닷가를 걸어 보자!', pic: () => thumb('whbeach', () => mk(g => { add(g, rbox(4.4, .3, 3, .15), '#ffe2a3', 0, 0, 0); add(g, rbox(4.4, .24, 1.3, .12), '#54c8ef', 0, .08, -1); add(g, rbox(4.4, .1, .2, .05), W, 0, .18, -.34); for (const [k, x, z] of [['shell', -1.1, .6], ['stone', .2, .9], ['pearl', 1.3, .45]]) { const q = grp(g, x, .16, z); q.scale.setScalar(1.2); GIT[k][1](q) } })), towns: () => ['main'],
    at: () => { const l = []; for (let a = 0; a < 6.28; a += .2) { const x = Math.sin(a) * 61, z = Math.cos(a) * 61; if (townAt(x, z) === 'main' && ntClear(x, z, 1.5)) l.push([x, z]) } return close(l) } },
  farm: { how: '텃밭에 심어 보자!', pic: () => thumb('mpfarm', BIG.farm[2]), towns: () => [townAt(GF.x, GF.z)], at: () => [GF.x, GF.z + 4] },
  dig: { how: '반짝이는 땅을 파 보자!', pic: () => thumb('whdig', () => { const g = grp(), c = ntCrack(); c.scale.setScalar(1.5); g.add(c); const q = grp(g, 0, .5, 0); GIT.gem[1](q); return g }), towns: () => [...new Set(NT.spots.map(s => townAt(s.a.x, s.a.z)))], at: (_, t) => close(NT.spots.filter(s => townAt(s.a.x, s.a.z) === t).map(s => [s.a.x, s.a.z])) },
  boat: { how: '배를 타고 몬스터 섬에 가 보자!', pic: () => stagePic(0), towns: () => [townAt(PIER.x, 57)], run: () => goMon() },
  dive: { how: '바다에 잠수해서 캐 보자!', pic: () => thumb('Bdive', BIG.dive[2]), towns: () => ['sea'], run: () => BIG.dive[3]() }
};
const ORDER = ['main', 'dino', 'rain', 'sun', 'park', 'candy', 'sea'], near1 = t => t === hereTown() ? -1 : ORDER.indexOf(t);
// 그 재료가 나는 곳들. 지금 있는 마을이 먼저, 그다음은 가까운 마을. 세 곳까지만 보여 준다
function whereOf(k) { return (FROM[k] || []).flatMap(([w, f]) => [...HOW[w].towns(f)].sort((a, b) => near1(a) - near1(b)).map(t => ({ w, f, t }))).slice(0, 3) }
const whereAt = s => HOW[s.w].at?.(s.f, s.t) || null, isle = t => t === 'sea' ? '바닷속' : TOWNS[t].name;
const line = (k, s) => `${topic(GIT[k][0])} ${isle(s.t)}에 있어! ${HOW[s.w].how}`;
// 목소리를 만들 글(tools/voice). 놀이가 다른 마을로 옮겨 가면 목소리를 새로 만든다
const whereLines = () => [...new Set([...Object.entries(FROM).flatMap(([k, l]) => l.flatMap(([w, f]) => w === 'tree' && !f ? ORDER.slice(0, 6) : w === 'dig' ? ['main'] : HOW[w].towns(f)).map(t => `${topic(GIT[k][0])} ${isle(t)}에 있어!`)), ...Object.values(HOW).map(h => h.how)])];
let last = null;
function whereOpen(k, back) {
  const l = whereOf(k); if (!l.length) return say(`${GIT[k][0]}! ${GIT[k][2]}`); last = { k, l, back };
  panel(GIT[k][0], `<div class="wh"><div><img class="it" alt="" src="${gItPic(k)}">${back ? `<button class="whb" data-whb="1" aria-label="뒤로">${ico('wback')}</button>` : ''}</div><div class="whl">${l.map((s, i) => `<button data-wh="${i}" style="background:${s.t === 'sea' ? '#bfe9fb' : TOWNS[s.t].c}" aria-label="${isle(s.t)}"><i><img alt="" src="${HOW[s.w].pic(s.f)}">${s.t === 'sea' ? '' : `<img class="tw" alt="" src="${TOWNS[s.t].pic()}">`}</i><b>${isle(s.t)}</b><em>${ico('goto')}</em></button>`).join('')}</div></div>`, 'craftp'); say(line(k, l[0]));
}
let wait = 0;
function whereGo(k, s) {
  if (noTrip()) return talk('지금은 할 일을 하는 중이야!'); if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!');
  closePanel(true); if (edit) endEdit(); const h = HOW[s.w]; clearTimeout(wait);
  if (s.t === 'sea') { ashore(); if (mode === 'home') { exitHouse(); wait = setTimeout(h.run, 1100) } else h.run(); return }
  // 마을은 다가가야 지어지므로, 갈 자리가 생길 때까지 잠깐 기다린다
  let n = 0; const go = () => { if (mode !== 'town' || busy || townAt(P.x, P.z) !== s.t) { if (++n < 30) wait = setTimeout(go, 300); return } if (h.run) return h.run(); const a = whereAt(s); if (!a) { if (++n < 30) wait = setTimeout(go, 300); return } ntLead('woods', a, [GIT[k][0], gItPic(k)]); talk(`${leadSay()} ${h.how}`) };
  if (mode === 'town' && !boatRide() && !atSea() && townAt(P.x, P.z) === s.t) return go();
  goTown(s.t); wait = setTimeout(go, 2600);
}
$('pbody').addEventListener('click', e => { const d = e.target.closest('[data-wh],[data-whb]')?.dataset; if (!d || !last) return; snd.tap(); if (d.whb) return last.back(); whereGo(last.k, last.l[+d.wh]) });
share({ whereAt, whereLines, FROM });
Object.assign(IC, { goto: '<circle cx="24" cy="24" r="21" fill="#ff5a48"/><path d="M12 24h20M23 13l11 11-11 11" fill="none" stroke="#fff" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/>', wback: '<path d="M38 24H12M23 12L11 24l12 12" fill="none" stroke="#8a6a45" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' });
})();
