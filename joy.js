// 조이스틱: 왼쪽 아래 동그라미를 밀면 그쪽으로 간다. 화면을 눌러 움직이는 것도 그대로 된다
const JOY = { on: 0, x: 0, y: 0, m: 0, id: null, press: 0 }; // x: 오른쪽, y: 화면 아래쪽(-1~1), m: 민 세기, press: 새로 눌렀는지(전투용)
{
  const el = $('joy'), knob = el.firstElementChild; let cx = 0, cy = 0, r = 1;
  const push = e => { let x = (e.clientX - cx) / r, y = (e.clientY - cy) / r; const d = Math.hypot(x, y), k = d > 1 ? 1 / d : 1; x *= k; y *= k; knob.style.transform = `translate(${x * r}px,${y * r}px)`; const m = Math.min(1, d), on = m > .22 ? 1 : 0; if (JOY.on && !on) halt(); JOY.on = on; if (on) { JOY.x = x / m; JOY.y = y / m; JOY.m = .45 + m * .55 } };
  const halt = () => { P.held = 0; P.tx = null; P.way = null };
  const drop0 = () => { if (JOY.id === null) return; if (JOY.on) halt(); JOY.id = null; JOY.on = 0; el.classList.remove('on'); knob.style.transform = '' };
  el.addEventListener('pointerdown', e => { e.preventDefault(); if (JOY.id !== null || !started) return; JOY.id = e.pointerId; JOY.press = 1; try { el.setPointerCapture(e.pointerId) } catch { } const b = el.getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2; r = b.width * .34; el.classList.add('on'); $('skies').hidden = true; push(e) });
  el.addEventListener('pointermove', e => { if (e.pointerId === JOY.id) push(e) });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, e => { if (e.pointerId === JOY.id) drop0() });
  addEventListener('blur', drop0); document.addEventListener('visibilitychange', () => { if (document.hidden) drop0() });
  new MutationObserver(() => { if (JOY.id !== null && getComputedStyle(el).display === 'none') drop0() }).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-mode', 'data-ride'] }); // 창이 열려 가려지면 멈춘다
}
// 조이스틱으로 갈 방향: 배에서는 화면이 배를 따라 돌기 때문에 보이는 쪽을 기준으로 삼는다
const joyWay = () => { const a = Math.atan2(camAt.x - cam.position.x, camAt.z - cam.position.z), s = Math.sin(a), c = Math.cos(a); return Math.atan2(-s * JOY.y - c * JOY.x, -c * JOY.y + s * JOY.x) };
