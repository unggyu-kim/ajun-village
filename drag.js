// 아래 단추의 그림을 집어서 놀이 속으로 끌어다 놓기. 콕 누르기는 전처럼 단추가 맡고, 끌었을 때만 여기로 온다
/* 놀이에 m.pull = d => 물건 을 둔다. d는 누른 단추의 dataset. 끌 수 없는 단추면 빈 값을 돌려준다. 묻기만 하므로 여기서 놀이를 바꾸지 않는다.
   물건: { mk: () => 3D 그림, z: 끄는 자리의 앞뒤, s: 크기(1), up: 손가락 위로 띄우는 높이(.35),
     take(g): 집었을 때, tick(g, dt): 들고 있는 동안 매 장면, drop(g): 손을 뗐을 때. 참을 돌려주면 그 자리에서 사라지고, 아니면 단추로 돌아간다 }
   다 썼으면 손을 떼기 전이라도 pullEnd(). pullOn()은 무엇을 들고 있을 때 참 */
(() => {
share({ pullOn, pullEnd, pullStep, pullAt });
let H = null, back = [], hush1 = null;
const to = new T.Vector3();
function pullOn() { return !!H?.g }
// 지금 들고 있는 것이 (x, y)에 얼마나 가까운지
function pullAt(x, y) { return H?.g ? Math.hypot(H.g.position.x - x, H.g.position.y - y) : 99 }
const aim = e => { ptr.copy(xy(e)); const [x, y] = onPlane(H.o.z); to.set(x, y + (H.o.up ?? .35), H.o.z) };
function pullEnd() { const h = H; H = null; h?.b.classList.remove('lent'); if (h?.g) h.g.parent?.remove(h.g) }
// 쓰지 않고 놓으면 단추 쪽으로 작아지며 돌아간다
function away() { const h = H; H = null; if (!h?.g) return; h.b.classList.remove('lent'); dropFx(h.g); const r = h.b.isConnected ? h.b.getBoundingClientRect() : null, p = h.g.position.clone(), q = p.clone(); if (r) { const g = gl.getBoundingClientRect(), s = ptr.clone(); ptr.set((r.left + r.width / 2 - g.left) / g.width * 2 - 1, 1 - (r.top - g.top) / g.height * 2); const [x, y] = onPlane(h.o.z); q.set(x, y, h.o.z); ptr.copy(s) } back.push({ g: h.g, p, q, s: h.g.scale.x, t: 0 }) }
addEventListener('pointerdown', e => {
  if (H?.g && e.pointerId !== H.id) return e.stopPropagation(); // 들고 있는 동안 다른 손가락은 쉬기
  const b = e.target.closest?.('#minibar button'); if (!b || b.disabled || H || pid !== null || mode !== 'mini' || !MINI?.pull || MINI.locked || e.button > 0) return;
  const o = MINI.pull(b.dataset); if (o) H = { o, b, m: MINI, id: e.pointerId, x: e.clientX, y: e.clientY, g: null };
}, true);
addEventListener('pointermove', e => {
  if (!H || e.pointerId !== H.id) return; if (MINI !== H.m) return pullEnd();
  if (!H.g) { if (Math.hypot(e.clientX - H.x, e.clientY - H.y) < 12) return; if (!H.m.pull(H.b.dataset)) return H = null; const g = H.g = grp(H.m.sc); g.add(H.o.mk()); H.s = H.o.s ?? 1; aim(e); g.position.copy(to); g.scale.setScalar(H.s * .4); grabFx(g.children[0]); H.b.classList.add('lent'); hideHow(); H.o.take?.(g) }
  if (H) aim(e);
}, true);
const up = e => {
  if (!H || e.pointerId !== H.id) return; if (!H.g) return H = null; hush1 = H.b; setTimeout(() => hush1 = null, 60); if (MINI !== H.m) return pullEnd();
  if (e.type === 'pointerup') { aim(e); H.g.position.copy(to); if (H.o.drop?.(H.g)) return pullEnd() } away();
};
addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
addEventListener('click', e => { if (hush1 && hush1.contains(e.target)) { hush1 = null; e.stopPropagation(); e.preventDefault() } }, true); // 끌고 난 손을 단추 위에서 떼도 눌린 것이 아니다
function pullStep(dt) {
  for (const q of [...back]) { q.t += dt * 4; const k = Math.min(1, q.t); q.g.position.lerpVectors(q.p, q.q, k); q.g.scale.setScalar(Math.max(.01, q.s * (1 - k * .8))); if (k >= 1) { back.splice(back.indexOf(q), 1); q.g.parent?.remove(q.g) } }
  if (!H?.g) return; if (MINI !== H.m) return pullEnd(); const g = H.g; g.position.lerp(to, Math.min(1, dt * 20)); g.scale.setScalar(lerp(g.scale.x, H.s * (H.grow ?? 1), Math.min(1, dt * 10))); H.o.tick?.(g, dt);
}
})();
