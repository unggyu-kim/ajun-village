// 진짜 기기에서 얼마나 부드러운지 보기: 게임 주소 뒤에 ?speed를 붙여 열었을 때만 읽는다. 왼쪽 아래에 숫자가 나오고, 곳마다 잰 값이 쌓인다
(() => {
const el = document.createElement('div'), G = {}, l = []; let at = performance.now(), n = 0; el.style.cssText = 'position:fixed;left:calc(8px + var(--sl,0px));bottom:8px;z-index:99;background:#000b;color:#fff;font:13px/1.45 monospace;padding:6px 10px;border-radius:8px;pointer-events:none;white-space:pre'; document.body.append(el);
const gpu = () => { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)).slice(0, 48) }, spot = () => mode === 'town' ? TOWNS[townAt(P.x, P.z)].name : mode === 'home' ? '집 안' : '놀이 안';
function tick(t) {
  requestAnimationFrame(tick); l.push(t - at); at = t; if (!started || document.hidden) return void (l.length = 0); if (l.length < 90) return; const s = [...l].sort((a, b) => a - b), fps = Math.round(1000 * l.length / l.reduce((a, b) => a + b)), slow = Math.round(s[Math.floor(s.length * .95)]); l.length = 0; if (slow > 400) return;
  const k = spot(), q = G[k] ??= { f: [], s: 0 }; q.f.push(fps); if (q.f.length > 20) q.f.shift(); q.s = Math.max(q.s * .9, slow);
  el.textContent = `버전 ${VER}  화면 ${R.domElement.width}x${R.domElement.height}\n${gpu()}\n지금 초당 ${fps}장면, 느린 장면 ${slow}ms, 묶음 ${R.info.render.calls}\n` + Object.entries(G).map(([k, q]) => `${k}: 초당 ${Math.round(q.f.reduce((a, b) => a + b) / q.f.length)}장면, 느릴 때 ${Math.round(q.s)}ms`).join('\n'); if (!n++) console.info('speed view');
}
requestAnimationFrame(tick);
})();
