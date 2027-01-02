// 집 안에서 크게 보기, 작게 보기, 기울이기, 돌리기: 두 손가락을 벌리고 오므리면 커지고 작아지고, 함께 위아래로 밀면 기울어지고, 옆으로 밀거나 비틀면 집이 돌아간다. 꾸미는 동안의 확대는 deco.js가 맡는다
let hvG = null, eTilt = 0; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ hvReset, homeView, hvDown, homeYaw, hvTurn, turnHome, yawNear, viewTurn });
Object.assign(IC, {
  turnl: '<path d="M14 30h20v12H14z" fill="#ffe3b0"/><path d="M10 31l14-12 14 12z" fill="#ff7a59"/><path d="M41 25C41 8 14 5 8 17" fill="none" stroke="#5a6bd8" stroke-width="4.500" stroke-linecap="round"/><path d="M3 11l4 13 11-7z" fill="#5a6bd8"/>',
  turnr: '<path d="M14 30h20v12H14z" fill="#ffe3b0"/><path d="M10 31l14-12 14 12z" fill="#ff7a59"/><path d="M7 25C7 8 34 5 40 17" fill="none" stroke="#5a6bd8" stroke-width="4.500" stroke-linecap="round"/><path d="M45 11l-4 13-11-7z" fill="#5a6bd8"/>',
  vback: '<path d="M6 25L24 8l18 17v17H6z" fill="#fff3d6" stroke="#ffc52e" stroke-width="3"/><path d="M15 31a9 9 0 1 0 3-8" fill="none" stroke="#5a6bd8" stroke-width="4.500" stroke-linecap="round"/><path d="M12 19l8 1-4 8z" fill="#5a6bd8"/>',
  tilt: '<path d="M7 31l10-9h24l-8 9z" fill="#ffc52e"/><path d="M7 31h26v5H7z" fill="#e0a860"/><path d="M12 15a20 20 0 0 1 22-6" fill="none" stroke="#5a6bd8" stroke-width="4.500" stroke-linecap="round"/><path d="M32 3l9 9-12 3z" fill="#5a6bd8"/>'
});
const PMIN = .09, PMAX = 1.33, HV = { d: 1, p: 0, a: 0, t: 0, base: .5, lo: .35, hi: 2, k: 1 }; // d: 카메라 거리 배수, p: 더 기울인 각, a: 집을 돌린 각(0이면 앞에서, +면 카메라가 오른쪽으로 감), t: 돌아갈 각, base: 원래 각, lo~hi: 거리의 끝
const HF = new Map(); let hvT = 0; // HF: 화면에 닿은 손가락, hvG: 두 손가락 조작 중
const hvOn = () => started && (mode === 'mini' ? !!MINI?.zoom : mode === 'home' && !edit && !selfie), /* 놀이는 m.zoom = 1이면 된다(museum.js) */ hvMoved = () => Math.abs(HV.d - 1) > .04 || Math.abs(HV.p) > .03 || Math.abs(yawNear(HV.t)) > .05;
function hvSet(d, p) { HV.d = clamp(d, HV.lo, HV.hi); HV.p = clamp(p, PMIN - HV.base, PMAX - HV.base); hvShow() }
function hvShow() { const v = $('b-view'), h = !(mode === 'home' && hvMoved()); if (v.hidden !== h) v.hidden = h }
function hvReset(keep) { HV.d = 1; HV.p = 0; if (!keep) { HV.t = 0; HV.a = yawNear(HV.a) } hvG = null; hvShow() } // keep: 돌린 각은 그대로(꾸미기를 시작할 때)
/* ---------- 집 돌리기 ---------- */
function yawNear(a) { return Math.atan2(Math.sin(a), Math.cos(a)) } // -180도에서 180도 사이로
function homeYaw() { return mode === 'home' && H.p ? HV.a : 0 } // 지금 돌아가 있는 각. 조이스틱, 벽, 꾸미기가 모두 이 값을 본다. 달나라는 돌리지 않는다
function viewTurn(t, now) { HV.t = t; if (now) HV.a = t; hvShow() }
// 단추 한 번에 45도씩. s가 1이면 집의 앞쪽이 왼쪽으로 돈다
function turnHome(s) { if (mode !== 'home' || !H.p || busy) return; snd.tap(); viewTurn((Math.round(HV.t / (Math.PI / 4)) + s) * Math.PI / 4); say('빙글빙글!') }
// 매 장면 카메라보다 먼저 부른다. 도는 중이면 참이라 카메라가 바짝 따라온다
function hvTurn(k) { const d = HV.t - HV.a; if (!d) return false; HV.a = k >= 1 || Math.abs(d) < .004 ? HV.t : HV.a + d * Math.min(1, lastDt * 8); return true }
// 정해진 카메라 자리(want, look)를 확대와 기울기에 맞춰 옮긴다. walk: 평소처럼 나를 따라다니는 화면인지(모여서 먹을 때는 아니다)
function homeView(walk) {
  const b = H.box?.[H.fl] || { x0: -18, x1: 18, z1: 4.4 }, v = v3.subVectors(want, look), D = v.length(), a = homeYaw(), s = Math.sin(a), c = Math.cos(a), W = b.x1 - b.x0, Z = b.z1 - RZ0, w = Math.abs(c) * W + Math.abs(s) * Z, dp = Math.abs(s) * W + Math.abs(c) * Z, q = Math.min(1, Math.abs(yawNear(a)) / .6); HV.base = Math.asin(v.y / D); HV.base = lerp(HV.base, Math.max(HV.base, .68), q); // 돌리면 가구 너머가 보이게 조금 위에서 본다
  const p = clamp(HV.base + HV.p, PMIN, PMAX);
  HV.lo = Math.min(.8, 6.5 / D); HV.hi = Math.max(1.35, ((w + 2) / cam.aspect / .65 + dp / 2 * Math.cos(p)) / D, (dp * Math.sin(p) + 6 * Math.cos(p) + 3) / .65 / D); // 가장 작게 하면 집이 다 보인다
  const d = clamp(HV.d, HV.lo, HV.hi); if (d === 1 && !HV.p && !a) return; if (walk && q) { look.x = lerp(look.x, clamp(P.x, b.x0 + 2.5, b.x1 - 2.5), q * Math.abs(s)); look.z = lerp(look.z, clamp(P.z, RZ0 + 2.5, b.z1 - 2.5), q) } const t = clamp((1 - d) / (1 - HV.lo), 0, 1), u = clamp((d - 1) / (HV.hi - 1), 0, 1);
  if (walk) { look.x = lerp(look.x, P.x, t); look.y = lerp(look.y, P.y + 1.6, t); look.z = lerp(look.z, P.z - .2, t) } look.x = lerp(look.x, (b.x0 + b.x1) / 2, u); look.z = lerp(look.z, (RZ0 + b.z1) / 2, u);
  const r = Math.cos(p) * D * d; want.set(look.x + s * r, Math.max(.9, look.y + Math.sin(p) * D * d), look.z + c * r);
}
/* ---------- 손가락 ---------- */
// 화면을 누를 때 main.js가 먼저 물어본다. 참이면 두 손가락 조작이라 조이스틱과 콕 누르기는 쉰다
function hvDown(e) {
  if (!hvOn()) return false; if (e.pointerType === 'mouse') { if (e.button !== 2) return false; hvG = { ms: e.pointerId, x: e.clientX, y: e.clientY, p: HV.p, a: HV.a }; try { gl.setPointerCapture(e.pointerId) } catch { } return true }
  const t = performance.now(); if (!HF.size) hvT = t; HF.set(e.pointerId, [e.clientX, e.clientY]); if (HF.size < 2) return false; try { gl.setPointerCapture(e.pointerId) } catch { }
  if (HF.size > 2 || (JOY.on && t - hvT > 300)) return true; // 이미 걷고 있을 때 다른 손이 닿은 것은 넘긴다
  JOY.end(); pid = null; drag = null; P.held = 0; hvG = hvStart(); return true;
}
const hvTwo = () => { const [a, b] = [...HF.values()]; return { a: [...a], b: [...b], s: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, r: Math.atan2(b[1] - a[1], b[0] - a[0]) } }, hvStart = () => ({ ...hvTwo(), d: HV.d, p: HV.p, y0: HV.a, z: 0, t: 0, h: 0, w: 0 }); // z 확대, t 기울이기, h 옆으로 밀기, w 비틀기를 시작한 값
const hvHome = () => mode === 'home' && H.p; // 놀이(박물관) 안에서는 돌리지 않는다
function hvMove(e) {
  if (HF.has(e.pointerId)) HF.set(e.pointerId, [e.clientX, e.clientY]); const g = hvG; if (!g) return; if (!hvOn()) return void (hvG = null); const h = gl.clientHeight;
  if (g.ms != null) { if (g.ms === e.pointerId) { hvSet(HV.d, g.p + (e.clientY - g.y) / h * 2.2); const x = e.clientX - g.x; if (hvHome() && Math.abs(x) > 6) viewTurn(g.a - (x - Math.sign(x) * 6) / gl.clientWidth * 3.6, 1) } return } if (HF.size !== 2 || !HF.has(e.pointerId)) return;
  const q = hvTwo(), ya = q.a[1] - g.a[1], yb = q.b[1] - g.b[1], y = (ya + yb) / 2, xa = q.a[0] - g.a[0], xb = q.b[0] - g.b[0], x = (xa + xb) / 2, side = xa * xb > 0 && Math.min(Math.abs(xa), Math.abs(xb)) > 8, r = yawNear(q.r - g.r), same = ya * yb > 0 && Math.min(Math.abs(ya), Math.abs(yb)) > 8;
  // 손이 조금 흔들려도 한 가지만 되게, 먼저 뚜렷해진 쪽을 시작하고 다른 쪽은 더 크게 움직여야 시작한다
  if (!g.z && Math.abs(q.s - g.s) > (g.t ? 60 : 16)) g.z = q.s; if (!g.t && same && Math.abs(y) > Math.abs(x) && Math.abs(y) > (g.z || g.h ? 60 : 14)) g.t = y; if (hvHome() && !g.h && side && Math.abs(x) > Math.abs(y) && Math.abs(x) > (g.z || g.t ? 60 : 14)) g.h = x; if (hvHome() && !g.w && !g.h && Math.abs(r) > .24) g.w = r;
  if (g.h || g.w) viewTurn(g.y0 - (g.h ? (x - g.h) / gl.clientWidth * 3.6 : 0) + (g.w ? r - g.w : 0), 1);
  if (g.z || g.t) hvSet(g.z ? g.d * g.z / q.s : HV.d, g.t ? g.p + (y - g.t) / h * 2.2 : HV.p);
}
function hvUp(e) { HF.delete(e.pointerId); if (hvG && (hvG.ms != null ? hvG.ms === e.pointerId : HF.size < 2)) { hvG = null; const n = Math.round(HV.t / (Math.PI / 2)) * Math.PI / 2; if (HV.t !== n && Math.abs(HV.t - n) < .14) viewTurn(n) } } // 거의 똑바로 돌려놓았으면 딱 맞춘다
gl.addEventListener('pointermove', hvMove); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, hvUp, true); addEventListener('blur', () => { HF.clear(); hvG = null });
gl.addEventListener('wheel', e => { if (!hvOn()) return; e.preventDefault(); if (hvHome() && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return viewTurn(HV.a + clamp(e.deltaX, -120, 120) * .003, 1); hvSet(clamp(HV.d, HV.lo, HV.hi) * Math.exp(clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .01 : .0015)), HV.p) }, { passive: false });
$('b-tl').onclick = () => turnHome(1); $('b-tr').onclick = () => turnHome(-1);
$('b-view').onclick = () => { snd.tap(); hvReset(); say('원래대로!') };
// 집에 들어올 때마다 원래 화면으로 시작하고, 처음 두 번은 어떻게 하는지 알려 준다
setMode = (f => m => { f(m); hvReset(); if (m === 'home' && navigator.maxTouchPoints > 1 && load('viewhint', 0) < 2) setTimeout(() => { if (!hvOn() || busy || CHAT.on || hvMoved()) return; save('viewhint', load('viewhint', 0) + 1); talk('두 손가락을 벌리면 크게 보여! 옆으로 밀면 집이 돌아가!') }, 6000) })(setMode);
/* ---------- 꾸미는 동안의 각도: 단추로 보통, 위에서, 옆에서 ---------- */
const ETILT = [0, 1.25, .3];  // 0은 원래 각
$('e-tilt').onclick = () => { snd.tap(); if (decoTab === 'hang') return wallTurn(); if (decoTab === 'out') return outTilt(); eTilt = (eTilt + 1) % 3; say(['원래대로!', '위에서 보기!', '옆에서 보기!'][eTilt]) };
const ePitch = () => decoTab === 'hang' || decoTab === 'out' ? 0 : ETILT[eTilt];
$('e-tl').onclick = () => decoTurn(1); $('e-tr').onclick = () => decoTurn(-1);
share({ HV, hvSet, hvMoved, ePitch });
})();
