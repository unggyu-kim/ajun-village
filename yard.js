// 놀이터: 노는 것을 한곳에 모은다. 블럭쌓기, 모래 놀이터, 회전목마(사면), 그리고 모든 놀이를 고르는 알림판
(() => {
share({ yardInit });
const YARD = { x: -14, z: 6 };
function yardInit() {
  const sc = V.sc; add(sc, rbox(15.4, .06, 20.4, .03), '#ffd9b8', -16, .012, 2.2, { flat: 1 });
  ['#ff5a48', '#ffb01f', '#5ccf76', '#58a6ff', '#b98af0'].forEach((c, i) => add(sc, cyl(.42, .42, .05, 24), c, -9.4, .06, 4.6 - i * 1.15, { flat: 1 })); // 폴짝폴짝 동그라미
  { const q = grp(sc, -21, 0, 6.2); add(q, cyl(2, 2.1, .4, 32), '#ff9a3d', 0, .16); add(q, cyl(1.75, 1.75, .1, 32), '#ffe2a3', 0, .36); const c = grp(q, .4, .4, -.4); add(c, cyl(.45, .55, .7, 16), '#ecc67e', 0, .3); add(c, cyl(.02, .4, .5, 16), '#ecc67e', 0, .85); add(c, rbox(.4, .25, .03, .01), '#ff5a48', .2, 1.3, 0); add(q, cyl(.28, .2, .45, 14), '#58a6ff', -.8, .6, .5); V.obs.push({ x: -21, z: 6.2, r: 1.9 }); V.act(q, '모래 놀이터', -21, 9.3, 1.1, () => { hopT(c); snd.star(); cheer(); burst(sc, -21, 1, 6.2, ['#ffe2a3', '#ecc67e'], 16, 4); talk('모래성을 쌓았다!') }, 2.6) }
  { const b = grp(sc, -8.6, 0, 8.4); for (const s of [-1, 1]) add(b, cyl(.14, .16, 3), '#b5743f', s * 1.5, 1.5); add(b, rbox(3.7, 1.9, .24, .12), '#b5743f', 0, 2.1); sign(b, '놀이터', '#ff6b57', 3.3, 0, 2.6, .15); [['#ffb01f', -1.1], ['#5ccf76', 0], ['#58a6ff', 1.1]].forEach(([c, x], i) => add(b, i === 1 ? ball(.3) : i ? starGeo(.36, .12) : rbox(.52, .52, .3, .08), c, x, 1.62, .2)); for (const s of [-1, 1]) add(b, rbox(2.3, .16, .8, .06), '#ffd93b', s * 1, 3.42, 0, { r: [0, 0, s * -.3] }); V.obs.push({ x: -8.6, z: 8.4, w: 1.9, d: .4 }); V.act(b, '놀이터 알림판', -8.6, 10.2, 1.3, openYard, 4.6) }
}
function yardFriend() { const l = Object.values(FR).filter(f => !f.away && !f.racing).sort((a, b) => Math.hypot(a.px - P.x, a.pz - P.z) - Math.hypot(b.px - P.x, b.pz - P.z)); return l[0] }
function openYard() {
  const c = (d, col, pic, n) => `<button ${d} style="background:${col}"><img alt="" src="${pic}"><b>${n}</b></button>`, big = k => c(`data-big="${k}"`, BIG[k][1], thumb('B' + k, BIG[k][2]), BIG[k][0]);
  panel('놀이터에서 뭐 하고 놀까?', `<div class="cards">${big('stack')}${yardFriend() ? c('data-yard="tag"', '#dff5d8', palFace(yardFriend().id), '술래잡기') : ''}${c('data-race="1"', '#e3e7f6', thumb('mrace', () => makeMyCar({ body: 'rocket', wheel: 'normal', deco: 'flag', color: 1 }).g), '자동차 경주')}${c('data-m="egg"', MISS.egg.c, thumb('megg', MISS.egg.make), MISS.egg.name)}${['bug', 'museum', 'farm', 'craft', 'folk', 'party', 'car', 'tub', 'brush', 'bed', 'egg2', 'dig', 'fly', 'doc', 'kinder', 'pizza', 'ice', 'hide', 'swim'].map(big).join('')}</div>`, 'miss'); say('놀이터에서 뭐 하고 놀까?');
}
$('pbody').addEventListener('click', e => { if (!e.target.closest('[data-yard]')) return; snd.tap(); closePanel(true); const f = yardFriend(); if (!f) return talk('친구 가까이 가서 술래잡기를 눌러 봐!'); f.on = null; f.px = P.x + 2.4; f.pz = P.z + 1.4; f.met = 1; startTag(f) });
})();
