// 이모네 집 아기 은우: 아기 침대에 누워 있는 신생아. 침대와 아기가 가구 하나라서 꾸미기에서 함께 끌어 옮긴다
/* 이모가 사는 집에만 있다. 창고에 넣거나 하나 더 만들거나 다른 집에 놓을 수 없고, 이모가 이사하면 따라간다.
   자리는 그 집의 가구 기록에 함께 적힌다. 기록에 없으면(처음이거나 예전 버전이 저장했을 때) 빈자리에 다시 놓는다.
   FURN에 보이지 않게 넣어서 가구 목록과 가구의 처음 색(차례로 정한다)은 그대로다 */
(() => {
share({ babyHome, babyMove, babyPat });
const BABY = 'eunwoo';
Object.defineProperty(FURN, BABY, { value: ['은우', 1.4, (g, c) => {
  const w = '#fff4e2', skin = '#ffdcc6', quilt = c === W ? '#bfe0ff' : c, line = '#6b4a3f';
  // 침대: 앞쪽 난간은 낮아서 얼굴이 잘 보인다
  for (const x of [-1, 1]) for (const z of [-1.4, 1.4]) { const h = z < 0 ? 2 : 1.3; add(g, rbox(.18, h, .18, .07), w, x, h / 2 + .05, z); add(g, ball(.14, 14), '#ffd93b', x, h + .12, z) }
  add(g, rbox(2, .2, 2.8, .08), w, 0, .78); add(g, rbox(1.85, .28, 2.65, .12), W, 0, 1.02, 0); const bb = grp(g, 0, .2, 0);
  add(g, rbox(2, .14, .14, .05), w, 0, 1.9, -1.4); add(g, rbox(2, .14, .14, .05), w, 0, 1.22, 1.4); for (const x of [-1, 1]) add(g, rbox(.14, .14, 2.8, .05), w, x, 1.22);
  for (let i = 0; i < 5; i++) { const q = -.66 + i * .33; add(g, cyl(.045, .045, 1.2, 8), w, q, 1.3, -1.4); add(g, cyl(.045, .045, .7, 8), w, q, .9, 1.4) } for (const x of [-1, 1]) for (let i = 0; i < 6; i++) add(g, cyl(.045, .045, .7, 8), w, x, .9, -1.05 + i * .42);
  // 모빌
  add(g, cyl(.04, .04, 1.5, 8), w, .95, 2.6, -1.4); add(g, cyl(.035, .035, .8, 8), w, .56, 3.33, -1.4, { r: [0, 0, 1.57] }); const mob = grp(g, .2, 3.28, -1.4);
  [['#ffd93b', 1], ['#8fd0ff', 0], ['#ff9cc6', 1], ['#8fe0a8', 0]].forEach(([q, s], i) => { const a = i * 1.571, x = Math.cos(a) * .42, z = Math.sin(a) * .42; add(mob, cyl(.015, .015, .42, 5), W, x, -.21, z); s ? add(mob, starGeo(.17, .07), q, x, -.5, z, { r: [0, 1.57, 0], flat: 1 }) : add(mob, ball(.13, 14), q, x, -.5, z) }); add(mob, torus(.42, .03), w, 0, 0, 0, { r: [1.57, 0, 0] });
  // 은우: 머리를 안쪽에 두고 바로 누워 있다
  add(bb, rbox(1.15, .16, .75, .08), '#fff0b8', 0, 1.02, -.82); const head = grp(bb, 0, 1.38, -.72); head.rotation.x = -.95; // 얼굴은 +z쪽을 보게 만들고 뒤로 눕힌다
  add(head, ball(.44, 28), skin, 0, 0, 0, { s: [1.06, 1, .95] }); for (const s of [-1, 1]) { add(head, ball(.1, 14), skin, s * .46, -.03, 0); add(head, ball(.085, 14), '#ffb3ac', s * .25, -.13, .345, { s: [1, .7, .35], flat: 1 }) }
  add(head, ball(.4, 20), '#5a4034', 0, .12, -.07, { s: [1.03, .93, .93] }); add(head, torus(.07, .022, 4.2), '#5a4034', .02, .47, .12, { r: [0, 0, -.4] }); add(head, ball(.04, 10), '#ffc4b0', 0, -.07, .43);
  const shut = grp(head), open = grp(head), smile = add(head, torus(.085, .02, Math.PI), '#d9655f', 0, -.17, .405, { r: [0, 0, Math.PI], flat: 1 }), mouth = add(head, ball(.045, 12), '#e88a80', 0, -.21, .385, { s: [1, .8, .4], flat: 1 });
  for (const s of [-1, 1]) { add(shut, torus(.065, .016, Math.PI), line, s * .17, .03, .395, { r: [0, s * .3, Math.PI], flat: 1 }); add(open, ball(.062, 14), K, s * .17, .02, .385, { s: [1, 1.15, .5], flat: 1 }); add(open, ball(.022, 8), W, s * .17 + .02, .05, .415, { flat: 1 }) }
  const body = grp(bb, 0, 1.02, .28); add(body, ball(.5, 24), quilt, 0, 0, .1, { s: [1.15, .62, 1.65] }); add(body, rbox(1.72, .12, 1.7, .06), quilt, 0, -.02, .25); add(body, rbox(1.74, .15, .3, .07), W, 0, .02, -.58); add(body, starGeo(.2, .06), '#fff6c9', 0, .33, .2, { r: [0, 0, 1.57], flat: 1 });
  const arms = [-1, 1].map(s => { const a = grp(bb, s * .42, 1.2, -.32); add(a, rbox(.2, .2, .42, .1), W, s * .1, .02, -.12, { r: [0, -s * .6, 0] }); add(a, ball(.125, 14), skin, s * .24, .05, -.33); return a });
  let t = rnd(0, 9); const me = { up: 0, step(dt) { t += dt; me.up = Math.max(0, me.up - dt); const u = me.up > 0; shut.visible = mouth.visible = !u; open.visible = smile.visible = u; mob.rotation.y += dt * (u ? 1.6 : .35); body.scale.y = 1 + Math.sin(t * (u ? 3 : 1.7)) * .05; head.rotation.z = u ? Math.sin(t * 2.4) * .16 : 0; arms.forEach((a, i) => a.rotation.x = u ? -.35 + Math.sin(t * 9 + i * 2) * .35 : 0) } }; me.step(0); g.userData.robot = me;
}, 1] });
// 은우가 있을 집: 이모 캐릭터가 사는 집. 처음부터 있던 이모가 아무 집도 안 골랐으면 직접 만든 이모의 집
function babyIn(k) { const b = Object.values(BH).filter(c => c.b === 5), l = b.length ? b : Object.values(TOWN).filter(c => c.nm === '이모' || c.as === '이모'); return !!HOUSES[k] && l.some(c => c.h === k) }
function babyHome(h, k) { // 집에 들어갈 때마다 맞춘다(friends.js의 useHome)
  const l = h.all.filter(o => o.t === BABY), on = babyIn(k); l.slice(on ? 1 : 0).forEach(h.del); if (!on || l.length) return;
  const bed = h.all.find(o => o.t === 'bed'), fl = bed?.fl || 0; h.add([BABY, ...h.free(BABY, bed ? bed.x + 2.8 : 0, bed ? bed.z + 1.2 : 0, fl), 0, 1, 1, fl]); h.all.unshift(h.all.pop()); h.settle(); // 맨 앞에 두어 가구가 꽉 차도 빠지지 않는다
}
// 꾸미기: 은우는 치울 수 없어서, 방이 없어지면 남은 방으로 옮긴다
function babyMove(o, fl) { o.fl = fl; [o.x, o.z] = H.free(BABY, o.x, o.z, fl); H.put(o) }
// 토닥이면 깨서 웃고, 한 번 더 토닥이면 잠든다. 앞에 서면 은우를 가리니까 침대 옆으로 비켜선다
function babySide(o) {
  const bad = ([x, z]) => Math.hypot(x - o.x, z - o.z) < 1.6 ? 9 : H.items.reduce((n, q) => n + (q !== o && !q.hang && !q.on && q.rad ? Math.max(0, q.rad * .72 + .3 - Math.hypot(q.x - x, q.z - z)) : 0), 0), d = P.x < o.x ? -1 : 1;
  const [x, z] = [d, -d].map(s => inHome(o.x + s * 2, o.z + .5)).sort((a, b) => bad(a) - bad(b))[0], a = [P.x, P.z]; chain([.35, k => { P.x = lerp(a[0], x, k); P.z = lerp(a[1], z, k); P.h = Math.atan2(o.x - P.x, o.z - P.z); kid.g.rotation.y = P.h }], [.01, () => { }]);
}
function babyPat(o) {
  babySide(o); const m = o.m.userData.robot; hop(o); if (m.up > 0) { m.up = 0; [523, 440, 392, 330, 349, 330, 294, 262].forEach((f, i) => tone(f, f, i * .36, .5, 'sine', .1)); return talk('토닥토닥, 은우야 잘 자!') }
  m.up = 14; cheer(2); [[620, 880, 0], [700, 980, .28], [660, 1040, .56]].forEach(([a, b, t]) => tone(a, b, t, .2, 'sine', .14)); burst(H.sc, o.x, 2.4, o.z, ['#ff9cc6', '#ffd93b', '#fff'], 16, 3); talk('은우가 방긋 웃었어!');
}
share({ BABY });
})();
