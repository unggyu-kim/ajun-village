// 움직이기: 화면을 누른 자리에 연한 조이스틱이 생기고, 밀면 그쪽으로 간다. 콕 누르기는 가까이 있는 것에 인사하거나 만질 때만 쓴다
let nearBy = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ nearStep, goStep });
const KEY = { on: new Set(), go: 0 }; // 컴퓨터의 방향키. on: 누르고 있는 키, go: 지금 방향키로 걷는 중
const JOY = { on: 0, x: 0, y: 0, m: 0, id: null, press: 0, tap: null, stop: -1e4 }; // stop: 밀다가 손을 뗀 때, x: 오른쪽, y: 화면 아래쪽(-1~1), m: 민 세기, press: 새로 밀기 시작했는지(전투용), tap: 콕 누른 것인지 가리는 중
{
  const el = $('joy'), knob = el.firstElementChild; let cx = 0, cy = 0, r = 50;
  const put = () => { el.style.left = cx + 'px'; el.style.top = cy + 'px' }, halt = () => { P.held = 0; P.tx = null; P.way = null };
  JOY.start = e => { JOY.id = e.pointerId; JOY.on = 0; const t = performance.now(); JOY.tap = { t, x: ptr.x, y: ptr.y, no: t - JOY.stop < 400 }; /* 걷다가 막 멈추고 톡 누른 것은 걷던 손버릇으로 보고 넘긴다 */ r = el.offsetWidth * .36 || 45; cx = e.clientX; cy = e.clientY; put(); knob.style.transform = ''; el.classList.add('on') };
  JOY.push = e => {
    let x = e.clientX - cx, y = e.clientY - cy, d = Math.hypot(x, y); if (d > r * 1.5) { const k = (d - r * 1.5) / d; cx += x * k; cy += y * k; put(); x -= x * k; y -= y * k; d = r * 1.5 } // 손가락이 멀리 가면 동그라미가 따라온다
    const m = Math.min(1, d / r), k = d ? m * r / d : 0; knob.style.transform = `translate(${x * k}px,${y * k}px)`; const on = m > .24 ? 1 : 0; if (on && JOY.tap) { JOY.tap = null; JOY.press = 1; JOY.used = 1; el.classList.remove('teach') } if (JOY.on && !on) halt(); JOY.on = on; if (on) { JOY.x = x / d; JOY.y = y / d; JOY.m = .45 + m * .55 }
  };
  JOY.end = () => { if (JOY.id === null) { if (KEY.go) { halt(); KEY.go = JOY.on = 0 } return null } if (JOY.on) halt(); const t = JOY.tap, n = performance.now(); if (!t) JOY.stop = n; JOY.id = null; JOY.on = 0; JOY.tap = null; el.classList.remove('on'); knob.style.transform = ''; return t && !t.no && n - t.t < 600 ? t : null };
  addEventListener('blur', JOY.end); document.addEventListener('visibilitychange', () => { if (document.hidden) JOY.end() });
  /* 방향키: 조이스틱을 그쪽으로 끝까지 민 것과 똑같다. 그래서 집 안, 탈것, 헤엄, 싸움에서도 따로 할 일이 없다. 조이스틱이 나오지 않는 때(글씨 쓰기, 창이 덮을 때, 꾸미기, 낚시, 나무 흔들기)에는 쉰다 */
  const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, typing = () => document.activeElement?.matches('input,textarea,select,[contenteditable]');
  const bare = () => [[.5, .5], [.25, .4], [.75, .4]].some(([x, y]) => document.elementFromPoint(innerWidth * x, innerHeight * y) === gl); // 손가락이 게임 화면에 닿을 수 있는지
  const keyOk = () => started && JOY.id === null && !busy && !edit && !typing() && (mode === 'mini' ? !$('fight').hidden || MINI?.joy : (mode === 'town' || mode === 'home') && !SH.t && !SEA.f && P.ride?.kind !== 'guest') && bare();
  addEventListener('keydown', e => { if (!ARROW[e.key]) return; if (e.ctrlKey || e.metaKey || e.altKey) return KEY.on.clear(); if (typing()) return; KEY.on.add(e.key); if (keyOk()) e.preventDefault() });
  addEventListener('keyup', e => { if (e.key === 'Meta') KEY.on.clear(); /* 맥은 command를 누른 동안 뗀 키를 알려 주지 않는다 */ KEY.on.delete(e.key) });
  addEventListener('blur', () => KEY.on.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) KEY.on.clear() });
  JOY.keys = () => { // 장면마다 걷기 전에 부른다(main.js)
    if (!KEY.on.size && !KEY.go) return; let x = 0, y = 0; for (const k of KEY.on) { x += ARROW[k][0]; y += ARROW[k][1] } const d = Math.hypot(x, y);
    if (!d || !keyOk()) { if (JOY.id === null) JOY.end(); KEY.go = 0; return } if (!KEY.go) { KEY.go = JOY.press = JOY.used = 1; el.classList.remove('teach'); $('skies').hidden = true } JOY.on = 1; JOY.x = x / d; JOY.y = y / d; JOY.m = 1
  };
  JOY.hint = () => { if (JOY.used) return; el.style.left = el.style.top = ''; el.classList.add('teach'); setTimeout(() => el.classList.remove('teach'), 12000) }; // 처음에는 어떻게 움직이는지 잠깐 보여 준다
}
// 조이스틱으로 갈 방향: 배에서는 화면이 배를 따라 돌기 때문에 보이는 쪽을 기준으로 삼는다
const joyWay = () => { const a = Math.atan2(camAt.x - cam.position.x, camAt.z - cam.position.z), s = Math.sin(a), c = Math.cos(a); return Math.atan2(-s * JOY.y - c * JOY.x, -c * JOY.y + s * JOY.x) };

/* ---------- 가까이 가면 뜨는 단추: 건물은 들어가기, 탈것은 타기, 나머지는 해 보기 ---------- */

// 나무(act.rest)는 지나갈 때마다 단추가 뜨지 않게, 그 앞에 잠깐 멈춰 섰을 때만 뜬다
let sx = 0, sz = 0, st = 0;
function nearest1() {
  if (SH.t) return { key: SH, name: SH.t.n || NTFRUIT[SH.t.f][0] + ' 나무', v: '그만하기', i: 'x', run: () => shStop(1) };
  if (Math.hypot(P.x - sx, P.z - sz) > .04) { sx = P.x; sz = P.z; st = now }
  if (!started || busy || SEA.f || CO?.held || GD.sit || edit || selfie || tag || TGO || N.tag || RC || RAID?.on || (mode !== 'town' && mode !== 'home')) return null; const held = putNear(); if (held !== undefined) return held; const o = P.ride; let best = null, bd = 9;
  if (mode === 'home') { if (o) return null; for (const i of H.items) { if (!HOMEACT[i.t] || prop(i.t).k === 'rug') continue; const [x, z] = stairAt(i) || back(i), d = Math.min(Math.hypot(i.x - P.x, i.z - P.z) - i.rad, Math.hypot(x - P.x, z - P.z)); if (d < 1.15 && d < bd) { bd = d; best = { key: i, name: HVERB[i.t]?.[0] || FURN[i.t][0], v: HVERB[i.t]?.[1] || '해 보기', i: 'hand', run: () => { hop(i); stairGo(i) || go(x, z, { run: () => HOMEACT[i.t](i), r: .7 }) } } } } return best }
  if (o && (o.kind === 'plane' || o.kind === 'guest' || P.y > .3)) return null; if (boatRide()) return diveAt();
  for (const a of V.acts) { if (a.still || (o && (!a.door || M.cur)) || (a.rest && (now - st < .3 || !a.rest()))) continue; let d = Math.hypot(a.x - P.x, a.z - P.z) - a.r - (o ? 2.4 : 0); if (d < 2.4 && d < bd) { bd = d; const c = V.rides.some(r => r.act === a); best = { key: a, name: a.name, v: a.v || (c ? '타기' : a.door ? '들어가기' : a.name === '버스 정류장' ? '버스 타기' : '해 보기'), i: c ? 'join' : a.door ? 'house' : a.name === '버스 정류장' ? 'join' : 'hand', run: () => go(a.x, a.z, a) } } }
  return best || diveAt();
}
function nearStep() { if (GO.down && nearBy && !busy) return; /* 누르고 있는 동안에는 다른 단추로 바뀌지 않는다 */ const n = nearest1(); if (n) n.p = mode === 'town' ? costOf(n.key) : 0; if (n?.key === nearBy?.key && n?.v === nearBy?.v && n?.p === nearBy?.p) { if (n) nearBy = n; return } nearBy = n; const b = $('b-go'); b.hidden = !n; $('b-put').hidden = !n || !!P.ride || artOf(n.key) < 0; if (n) { b.innerHTML = `${ico(n.i)}<span><small>${n.name}</small><b>${n.v}${n.p ? starTag(n.p) : ''}</b></span>`; b.setAttribute('aria-label', n.name + ' ' + n.v + (n.p ? ` 별 ${n.p}개` : '')) } }
$('b-go').onclick = () => { if (busy || !nearBy || GO.drag) return; snd.tap(); nearBy.run() };
/* ---------- 단추 자리: 누르면 쓰게 되는 문이나 물건 바로 옆. 아이와 다른 단추를 가리지 않는 쪽을 고르고, 한번 고른 쪽은 되도록 지킨다 ---------- */
const GO = { down: 0, drag: 0, key: null, side: '', t: 0, w: 0, h: 0, box: new T.Box3(), at: new T.Vector3(), off: new T.Vector3(), dx: 0, dy: 0, hit: [], in: [0, 0, 0, 0] }, gB = new T.Box3(), gV = new T.Vector3();
const goObj = n => { const k = n.key; return n.obj || k?.obj || k?.m || k?.o?.g || null };
// 물건이 차지하는 자리. 건물처럼 큰 것은 아이가 서는 쪽의 문 크기만큼만 본다. 물건이 움직여도 따라가게 물건에서 떨어진 만큼(off)으로 적어 둔다
function goBox(n) {
  const k = n.key, o = goObj(n); GO.o = o; if (!o) return; o.updateWorldMatrix(true, true); /* 멀리 있다가 막 보이기 시작한 곳은 자리가 아직 계산되지 않았다 */ const b = GO.box.setFromObject(o); if (b.isEmpty()) b.setFromCenterAndSize(o.getWorldPosition(gV), gV.clone().setScalar(1)); b.max.y = Math.min(b.max.y, b.min.y + 3.2);
  if (k.door || b.max.x - b.min.x > 5 || b.max.z - b.min.z > 5) { const x = k.x ?? (b.min.x + b.max.x) / 2, z = Math.min(b.max.z, k.z === undefined ? 1e9 : k.z - (k.door ? k.r || 0 : 0)), w = k.door ? 1.1 : 1.5; b.min.x = x - w; b.max.x = x + w; b.min.z = z - .2; b.max.z = z }
  o.getWorldPosition(GO.at); GO.off.copy(GO.at)
}
function goRect(b, W, H) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { gV.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam); const x = (gV.x + 1) / 2 * W, y = (1 - gV.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return [x0, y0, x1, y1] }
const goLap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
const GOHIT = '#hud>.left,#hud>.right,#hud .low button,#chip,.bar,#b-mic,#b-msg,#msgbox,#tmnow,#toast.on,#b-wish,#autochip,#racehud';
function goStep(dt) { // 카메라가 움직인 다음에 부른다(main.js)
  const b = $('b-go'); if (b.hidden || !nearBy || SH.t || !b.offsetWidth) { GO.key = null; return } const n = nearBy, W = innerWidth, H = innerHeight, sub = [$('b-put'), $('b-pick')].find(e => e?.offsetWidth);
  const fresh = GO.key !== n.key; if (fresh) { GO.key = n.key; GO.side = ''; GO.t = 0; GO.dx = GO.dy = 0; goBox(n); b.style.animation = 'none'; b.offsetWidth; b.style.animation = '' } if (GO.down) return;
  const me = P.ride ? 2 : .6, top = P.ride ? 2.6 : 2.1; gB.min.set(P.x - me, P.y, P.z - .3); gB.max.set(P.x + me, P.y + top, P.z + .3); const K = goRect(gB, W, H); let A = K;
  if (GO.o) { const l = Math.min(1, dt * 7); GO.at.lerp(GO.o.getWorldPosition(gV), l); gB.copy(GO.box).translate(gV.copy(GO.at).sub(GO.off)); A = goRect(gB, W, H) }
  if ((GO.t -= dt) < 0) { // 화면의 다른 단추 자리는 가끔만 다시 잰다
    GO.t = .25; GO.w = b.offsetWidth; GO.h = b.offsetHeight; const c = getComputedStyle(b); GO.in = [c.scrollMarginLeft, c.scrollMarginTop, c.scrollMarginRight, c.scrollMarginBottom].map(parseFloat); // 노치와 아래 막대를 비킨 가장자리(style.css)
    GO.hit = [...document.querySelectorAll(GOHIT)].filter(e => e.offsetWidth && !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [r.left - 8, r.top - 8, r.right + 8, r.bottom + 8] }); for (const e of document.querySelectorAll('#hud>.left,#hud>.right')) if (e.offsetWidth) GO.in[1] = Math.max(GO.in[1], e.getBoundingClientRect().bottom + 8); /* 위쪽 단추 줄은 언제나 비워 둔다 */ GO.look = 1
  }
  const w = GO.w, h = GO.h, sw = sub?.offsetWidth || 0, sh = sub ? sub.offsetHeight + 8 : 0, g = 16, cy = (A[1] + A[3]) / 2, U = [Math.min(A[0], K[0]), 0, Math.max(A[2], K[2])], bw = Math.max(w, sw), bh = h + sh;
  const AT = { r: [A[2] + g, cy - h / 2], l: [A[0] - g - w, cy - h / 2], u: [(A[0] + A[2] - w) / 2, A[1] - g - bh], R: [U[2] + g, cy - h / 2], L: [U[0] - g - w, cy - h / 2], d: [(A[0] + A[2] - w) / 2, Math.max(A[3], K[3]) + g] };
  const fit = s => { const [x, y] = AT[s]; return [clamp(x, GO.in[0], W - GO.in[2] - bw), clamp(y, GO.in[1], H - GO.in[3] - bh)] };
  if (GO.look || !GO.side) { GO.look = 0; let bs = GO.side, bc = 1e9; const q = w * h; for (const s in AT) { const [x, y] = fit(s), r = [x, y, x + bw, y + bh]; let c = goLap(r, A) / q * .8 + goLap(r, K) / ((K[2] - K[0]) * (K[3] - K[1]) || 1) * 4 + Math.hypot(x - AT[s][0], y - AT[s][1]) / 220 + { r: 0, l: .05, u: .15, R: .2, L: .25, d: .5 }[s] - (s === GO.side ? .35 : 0); for (const o of GO.hit) c += goLap(r, o) / q * 6; if (c < bc) { bc = c; bs = s } }
    if (bs !== GO.side) { if (GO.side) { const [x, y] = fit(bs); GO.dx += GO.x - GO.dx - x; GO.dy += GO.y - GO.dy - y } GO.side = bs } }
  const e = Math.exp(-dt * 9), [x, y] = fit(GO.side); GO.dx *= e; GO.dy *= e; if (Math.hypot(GO.dx, GO.dy) < .5) GO.dx = GO.dy = 0; GO.x = x + GO.dx; GO.y = y + GO.dy; const X = Math.round(GO.x * 2) / 2, Y = Math.round(GO.y * 2) / 2;
  b.style.translate = `${X}px ${Y}px`; if (sub) sub.style.translate = `${Math.round(X + (w - sw) / 2)}px ${Math.round(Y + h + 8)}px`;
  const s = { R: 'r', L: 'l' }[GO.side] || GO.side; if (b.dataset.s !== s) b.dataset.s = s; b.style.setProperty('--tp', Math.round(s === 'r' || s === 'l' ? clamp(cy - Y, h * .4, h * .6) : clamp((A[0] + A[2]) / 2 - X, 34, w - 34)) + 'px') // 꼬리는 물건을 가리킨다
}
// 단추 위에서 밀기 시작하면 걷는 것으로 보고 조이스틱에 넘긴다. 단추가 화면 가운데에 떠도 걷기를 막지 않는다
{
  const b = $('b-go'), end = () => { GO.down = 0; GO.id = null }; b.addEventListener('pointerdown', e => { GO.down = 1; GO.drag = 0; GO.id = e.pointerId; GO.px = e.clientX; GO.py = e.clientY });
  b.addEventListener('pointermove', e => { if (GO.id !== e.pointerId || Math.hypot(e.clientX - GO.px, e.clientY - GO.py) < 26) return; GO.drag = 1; end(); gl.dispatchEvent(new PointerEvent('pointerdown', { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: GO.px, clientY: GO.py, button: 0, buttons: 1, bubbles: true })); gl.dispatchEvent(new PointerEvent('pointermove', { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: e.clientX, clientY: e.clientY, buttons: 1, bubbles: true })) });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, end);
}
share({ JOY, joyWay, GO });
})();
