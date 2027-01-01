// 움직이기: 화면을 누른 자리에 연한 조이스틱이 생기고, 밀면 그쪽으로 간다. 콕 누르기는 가까이 있는 것에 인사하거나 만질 때만 쓴다
let nearBy = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ nearStep });
const JOY = { on: 0, x: 0, y: 0, m: 0, id: null, press: 0, tap: null, stop: -1e4 }; // stop: 밀다가 손을 뗀 때, x: 오른쪽, y: 화면 아래쪽(-1~1), m: 민 세기, press: 새로 밀기 시작했는지(전투용), tap: 콕 누른 것인지 가리는 중
{
  const el = $('joy'), knob = el.firstElementChild; let cx = 0, cy = 0, r = 50;
  const put = () => { el.style.left = cx + 'px'; el.style.top = cy + 'px' }, halt = () => { P.held = 0; P.tx = null; P.way = null };
  JOY.start = e => { JOY.id = e.pointerId; JOY.on = 0; const t = performance.now(); JOY.tap = { t, x: ptr.x, y: ptr.y, no: t - JOY.stop < 400 }; /* 걷다가 막 멈추고 톡 누른 것은 걷던 손버릇으로 보고 넘긴다 */ r = el.offsetWidth * .36 || 45; cx = e.clientX; cy = e.clientY; put(); knob.style.transform = ''; el.classList.add('on') };
  JOY.push = e => {
    let x = e.clientX - cx, y = e.clientY - cy, d = Math.hypot(x, y); if (d > r * 1.5) { const k = (d - r * 1.5) / d; cx += x * k; cy += y * k; put(); x -= x * k; y -= y * k; d = r * 1.5 } // 손가락이 멀리 가면 동그라미가 따라온다
    const m = Math.min(1, d / r), k = d ? m * r / d : 0; knob.style.transform = `translate(${x * k}px,${y * k}px)`; const on = m > .24 ? 1 : 0; if (on && JOY.tap) { JOY.tap = null; JOY.press = 1; JOY.used = 1; el.classList.remove('teach') } if (JOY.on && !on) halt(); JOY.on = on; if (on) { JOY.x = x / d; JOY.y = y / d; JOY.m = .45 + m * .55 }
  };
  JOY.end = () => { if (JOY.id === null) return null; if (JOY.on) halt(); const t = JOY.tap, n = performance.now(); if (!t) JOY.stop = n; JOY.id = null; JOY.on = 0; JOY.tap = null; el.classList.remove('on'); knob.style.transform = ''; return t && !t.no && n - t.t < 600 ? t : null };
  addEventListener('blur', JOY.end); document.addEventListener('visibilitychange', () => { if (document.hidden) JOY.end() });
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
  for (const a of V.acts) { if (a.still || (o && (!a.door || M.cur)) || (a.rest && (now - st < .3 || !a.rest()))) continue; let d = Math.hypot(a.x - P.x, a.z - P.z) - a.r - (o ? 2.4 : 0); if (d < 2.4 && a.first) d -= 3; /* 떨어진 것 줍기가 나무 흔들기보다 먼저 */ if (d < 2.4 && d < bd) { bd = d; const c = V.rides.some(r => r.act === a); best = { key: a, name: a.name, v: a.v || (c ? '타기' : a.door ? '들어가기' : a.name === '버스 정류장' ? '버스 타기' : '해 보기'), i: c ? 'join' : a.door ? 'house' : a.name === '버스 정류장' ? 'join' : 'hand', run: () => go(a.x, a.z, a) } } }
  return best || diveAt();
}
function nearStep() { const n = nearest1(); if (n) n.p = mode === 'town' ? costOf(n.key) : 0; if (n?.key === nearBy?.key && n?.v === nearBy?.v && n?.p === nearBy?.p) { if (n) nearBy = n; return } nearBy = n; const b = $('b-go'); b.hidden = !n; $('b-put').hidden = !n || !!P.ride || artOf(n.key) < 0; if (n) { b.innerHTML = `${ico(n.i)}<span><small>${n.name}</small><b>${n.v}${n.p ? starTag(n.p) : ''}</b></span>`; b.setAttribute('aria-label', n.name + ' ' + n.v + (n.p ? ` 별 ${n.p}개` : '')) } }
$('b-go').onclick = () => { if (busy || !nearBy) return; snd.tap(); nearBy.run() };
share({ JOY, joyWay });
})();
