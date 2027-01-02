// 연달아 누르던 손가락 지키기: 콕콕 누르던 단추가 사라진 자리에 다른 단추가 나타나도, 손가락이 한 번 쉴 때까지는 눌리지 않는다
/* 아이는 "당겨!"를 마구 누르다가 물고기가 올라온 줄도 모르고 몇 번 더 누른다. 그 자리에 새로 나온 단추(그만하기, 다시 던지기, 나가기)가 그때 눌리면 놀이가 제멋대로 넘어간다.
   그래서 같은 것을 빠르게 세 번 넘게 누르고 있었는데 그것이 없어졌으면, 이어지는 누르기 가운데 단추에 닿는 것만 흘려보낸다. 모든 놀이에 저절로 적용된다.
   마을에서는 단추를 누르던 손가락이 단추 뒤에 있던 배나 자동차를 눌러 타 버리는 것도 함께 막는다.
   원래 있던 옆 단추로 옮겨 누르는 것은 막지 않는다. 새 단추를 막는 것은 가장 길게 5초까지다 */
(() => {
const GAP = 600, NEAR = () => Math.max(130, innerHeight * .24), MAX = 5000, R = { k: null, n: 0, t: -1e9, x: 0, y: 0, x0: 0, y0: 0, at: 0, eat: 0 };
const keyOf1 = e => { const b = e?.closest?.('button,[role=button],a'); return b ? b.id || JSON.stringify({ ...b.dataset }) + b.className.split(' ')[0] : e?.tagName === 'CANVAS' ? 'gl' : '' };
const still = () => keyOf1(document.elementFromPoint(R.x0, R.y0)) === R.k; // 누르던 것이 그 자리에 아직 있는지
addEventListener('pointerdown', e => {
  const t = performance.now(), k = keyOf1(e.target), run = t - R.t < GAP && Math.hypot(e.clientX - R.x, e.clientY - R.y) < NEAR(); R.eat = 0;
  if (!run) Object.assign(R, { k, n: 1, at: 0, x0: e.clientX, y0: e.clientY });
  else if (k === R.k) { R.n++; R.at = 0; R.x0 = e.clientX; R.y0 = e.clientY }
  else if (R.n > 2 && !still()) { if (k && (k !== 'gl' || R.k !== 'gl' && mode === 'town' && !SEA?.f) && t - (R.at ||= t) < MAX) { R.eat = 1; e.stopImmediatePropagation(); e.preventDefault() } }
  else Object.assign(R, { k, n: 1, at: 0, x0: e.clientX, y0: e.clientY });
  R.t = t; R.x = e.clientX; R.y = e.clientY;
}, true);
// 흘려보낸 누르기에서 이어지는 click도 함께 흘려보낸다. 코드가 부르는 click()과 자판은 그대로 둔다
addEventListener('click', e => { if (R.eat && e.detail && performance.now() - R.t < 900) { e.stopImmediatePropagation(); e.preventDefault() } }, true);
})();
