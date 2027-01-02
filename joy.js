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

// 나무(act.rest)는 지나갈 때마다 단추가 뜨지 않게, 그 앞에 멈춰 섰을 때만 뜬다. 멈추면 바로 뜬다
let sx = 0, sz = 0, st = 0;
// 가까운 것부터 셋까지. 첫째는 큰 단추(#b-go), 나머지 둘은 작은 단추(#b-go2, #b-go3)가 된다. 이미 단추가 떠 있는 것을 조금 더 가깝게 쳐서, 두 물건 사이에 서 있을 때 큰 단추와 작은 단추가 자꾸 바뀌지 않는다
let lx = 0, lz = 0, also = []; const GOS = ['b-go', 'b-go2', 'b-go3'];
function nearList() {
  if (SH.t) return [{ key: SH, name: SH.t.n || NTFRUIT[SH.t.f][0] + ' 나무', v: '그만하기', i: 'x', run: () => shStop() }];
  if (Math.hypot(P.x - sx, P.z - sz) > .04) { sx = P.x; sz = P.z; st = now } const jump = Math.hypot(P.x - lx, P.z - lz) > 1.5; lx = P.x; lz = P.z;
  if (!started || busy || askOn() || SEA.f || CO?.held || edit || selfie || tag || TGO || N.tag || RC || RAID?.on || (mode !== 'town' && mode !== 'home')) return []; const held = sitNear() ?? putNear(); if (held !== undefined) return [held].flat().filter(Boolean); const o = P.ride, l = [], one = n => n ? [n] : [];
  const pin = k => jump ? 0 : k === nearBy?.key ? .5 : also.some(n => n.key === k) ? .25 : 0;
  // 첫째는 near 안에 있을 때만, 나머지는 첫째가 있을 때 조금 더 멀리 있어도
  const pick = (near, more) => { l.sort((a, b) => a.q - b.q); const k = l.findIndex(n => n.d < near); if (k < 0) return []; const r = l.splice(k, 1); for (const n of l) if (r.length < 3 && n.d < more && !r.some(m => m.name === n.name && m.v === n.v)) r.push(n); return r }; // 똑같은 꽃이나 나무가 여럿이면 가장 가까운 하나만
  if (mode === 'home') { if (o) return []; for (const i of H.items) { if (!HOMEACT[i.t] || prop(i.t).k === 'rug') continue; const [x, z] = stairAt(i) || back(i), d = Math.min(Math.hypot(i.x - P.x, i.z - P.z) - i.rad, Math.hypot(x - P.x, z - P.z)); if (d < 2) l.push({ d, q: d - pin(i), key: i, name: HVERB[i.t]?.[0] || FURN[i.t][0], v: HVERB[i.t]?.[1] || '해 보기', i: 'hand', run: () => { hop(i); stairGo(i) || go(x, z, { run: () => HOMEACT[i.t](i), r: .7 }) } }) } const cn = campNear(); if (cn) l.push({ ...cn, q: cn.d - pin(cn.key) }); const en = entryNear(); if (en) l.push({ ...en, q: en.d - pin(en.key) }); return pick(1.15, 2) }
  if (o && (o.kind === 'plane' || o.kind === 'guest' || P.y > .3)) return []; if (boatRide()) return one(diveAt());
  for (const a of V.acts) { if (a.still || (o && (!a.door || M.cur)) || (a.rest && (now - st < .06 || !a.rest()))) continue; const d = Math.hypot(a.x - P.x, a.z - P.z) - a.r - (o ? 2.4 : 0); if (d < 3) { const c = V.rides.some(r => r.act === a); l.push({ d, q: d - pin(a), key: a, name: a.name, v: a.v || (c ? '타기' : a.door ? '들어가기' : a.name === '버스 정류장' ? '버스 타기' : '해 보기'), i: c ? 'join' : a.door ? 'house' : a.name === '버스 정류장' ? 'join' : 'hand', run: () => go(a.x, a.z, a) }) } }
  const r = pick(2.4, 3); return r.length ? r : one(diveAt());
}
/* ---------- 단추 그림: 글을 못 읽는 아이가 그림만 보고 고르게, 그 물건을 작게 찍어 넣는다. 처음 한 번만 찍고 다시 쓴다 ---------- */
const GOPIC = { 그네: () => furnPic('swing') }, GOMAP = '숨바꼭질 꽃밭,해바라기 꽃밭,바닷가,막대사탕 문,사탕 가로등 길,초콜릿 강,쿠키 집,솜사탕 가게,젤리 동산,과자 기차,케이크 성,공사장,롤러코스터,표 사는 곳,점프 놀이,범퍼카,빙글빙글 찻잔'.split(','); // GOMAP: 지도에 있는 그림을 쓰는 곳
share({ GOPIC }); const goQ = []; let goQt = 0; // GOPIC: 물건만 찍어서는 알아보기 어려운 것
const goId = n => n.key?.t && mode === 'home' ? 'h:' + n.key.t + ':' + (n.key.c ?? '') : `${n.name}|${n.v}|${townAt(P.x, P.z)}|${n.key?.door ? n.key.x | 0 : ''}`, goPics = {};
// 동물 이웃의 집: 문 앞에는 글씨만 적힌 문패뿐이라, 집 앞에 그 동물이 서 있는 그림을 쓴다
const goHut = k => thumb('gohut' + k, () => { const g = new T.Group(), h = makeHouse({ wall: '#fff3dc', roof: ANIM[k][5], door: '#c98a4b', name: ANIM[k][0], w: 7 }), a = makeAnim(k).g; a.scale.multiplyScalar(1.7); a.position.set(2.2, 0, 5.4); a.rotation.y = .3; g.add(h, a); return g }, null, 144);
function goShot(n, id = goId(n)) {
  const k = n.key; if (!V.acts.includes(k) && FURN[k?.t]) return furnPic(k.t, k.c); if (GOPIC[n.name]) return GOPIC[n.name]();
  const nb = k?.door && NBK.find(q => n.name === ANIM[q][0] + '네 집'); if (nb) return goHut(nb); const bug = BUGS.findIndex(b => b[0] === n.name), wd = WSLOT.find(q => q.a === k)?.t; if (bug >= 0) return ntPic(bug); if (wd) return treePic(wd.kind);
  if (GOMAP.includes(n.name)) for (const t of [townAt(P.x, P.z), ...Object.keys(MPL)]) { const l = MPL[t]?.find(l => l[0] === n.name && l[4]); if (l) return l[4]() }
  const o = goObj(n), up = o?.parent; if (!o || !up) return ''; const at = up.children.indexOf(o), see = o.visible, ry = o.rotation.y, car = V.rides.some(r => r.act === k);
  // 베끼지 않고 물건을 잠깐 사진관으로 옮겨 찍고 바로 제자리에 돌려놓는다. 탈것은 어느 쪽을 보고 서 있든 옆모습으로 찍는다
  try { o.visible = true; if (car) o.rotation.y = goCarY(o); else if (k.calm && /인사|선물|쓰다듬/.test(n.v) || /^꼬마 /.test(n.name)) o.rotation.y = .1; return thumb('go' + id, () => { up.children.splice(at, 1); o.parent = null; return o }, goBox, 144) }
  finally { o.visible = see; o.rotation.y = ry; o.parent?.remove(o); if (!up.children.includes(o)) up.children.splice(at, 0, o); o.parent = up; o.updateWorldMatrix(true, true) }
}
// 눈에 보이는 것만 잰다. 숨겨 둔 것이나 머리 위 말풍선까지 재면 물건이 콩알만 하게 찍힌다
function goBox(o) {
  const b = new T.Box3(), q = new T.Box3(), see = m => { if (!m.visible) return; if (m.isSprite) return; if (m.isMesh && !(m.material.transparent && m.material.opacity < .3)) { if (m.isInstancedMesh) { m.computeBoundingBox(); q.copy(m.boundingBox) } else { m.geometry.boundingBox || m.geometry.computeBoundingBox(); q.copy(m.geometry.boundingBox) } b.union(q.applyMatrix4(m.matrixWorld)) } for (const c of m.children) see(c) };
  o.updateWorldMatrix(true, true); see(o); return b.isEmpty() ? b.setFromObject(o) : b
}
const goCarY = o => { const y = o.rotation.y; o.rotation.y = 0; o.updateWorldMatrix(true, true); const b = new T.Box3().setFromObject(o); o.rotation.y = y; return b.max.z - b.min.z > b.max.x - b.min.x ? Math.PI / 2 : 0 };
function goDraw() { goQt = 0; const [n, id] = goQ.shift() || []; if (!n) return; if (goPics[id] === undefined) { try { goPics[id] = goShot(n, id) || '' } catch (e) { goPics[id] = '' } } for (const i of document.querySelectorAll('.gopic')) if (i.dataset.g === id) i.innerHTML = goImg(id, n); if (goQ.length) goQt = setTimeout(goDraw, 60) }
const goImg = (id, n) => goPics[id] ? `<img alt="" src="${goPics[id]}">` : ico(n.i);
function goFace(n) { if (!['hand', 'house', 'join'].includes(n.i)) return ico(n.i); const id = goId(n), ok = goPics[id] !== undefined; if (!ok) { goQ.push([n, id]); goQt ||= setTimeout(goDraw, 30) } return `<i class="gopic" data-g="${id}">${ok ? goImg(id, n) : ''}</i>` }
function nearStep() {
  if (GO.down && nearBy && !busy) return; /* 누르고 있는 동안에는 다른 단추로 바뀌지 않는다 */ const l = nearList(), same = (a, b) => a?.key === b?.key && a?.v === b?.v && a?.p === b?.p;
  GOS.forEach((id, i) => { const n = l[i] || null, was = i ? also[i - 1] : nearBy; if (n) n.p = mode === 'town' ? costOf(n.key) : 0; if (!i) { nearBy = n; if (!same(n, was)) $('b-put').hidden = !n || !!P.ride || artOf(n.key) < 0 } const b = $(id); if (same(n, was) && b.hidden === !n) return; b.hidden = !n; if (n) { b.innerHTML = `${goFace(n)}<span><small>${n.name}</small><b>${n.v}${n.p ? starTag(n.p) : ''}</b></span>`; b.setAttribute('aria-label', n.name + ' ' + n.v + (n.p ? ` 별 ${n.p}개` : '')) } });
  also = l.slice(1);
}
GOS.forEach((id, i) => { $(id).onclick = () => { const n = i ? also[i - 1] : nearBy; if (busy || !n || GO.drag) return; snd.tap(); n.key?.poke?.(); n.run() } }); // poke: 걸어가는 동안에도 누르자마자 보이는 반응(나무가 바스락)
/* ---------- 단추 자리: 누르면 쓰게 되는 문이나 물건 바로 옆. 아이와 다른 단추를 가리지 않는 쪽을 고르고, 한번 고른 쪽은 되도록 지킨다 ---------- */
const GO = { down: 0, drag: 0, t: 0, hit: [], in: [0, 0, 0, 0], on: new Map() }, gB = new T.Box3(), gV = new T.Vector3(); // on: 단추가 떠 있는 물건마다 고른 쪽과 자리
const goObj = n => { const k = n.key; return n.obj || k?.obj || k?.m || k?.o?.g || null };
// 물건이 차지하는 자리. 건물처럼 큰 것은 아이가 서는 쪽의 문 크기만큼만 본다. 물건이 움직여도 따라가게 물건에서 떨어진 만큼(off)으로 적어 둔다
function goNew(n) {
  const k = n.key, o = goObj(n), g = { o, side: '', dx: 0, dy: 0, x: 0, y: 0, no: 0, box: new T.Box3(), at: new T.Vector3(), off: new T.Vector3() }; if (!o) return g; o.updateWorldMatrix(true, true); /* 멀리 있다가 막 보이기 시작한 곳은 자리가 아직 계산되지 않았다 */ const b = g.box.setFromObject(o); if (b.isEmpty()) b.setFromCenterAndSize(o.getWorldPosition(gV), gV.clone().setScalar(1)); b.max.y = Math.min(b.max.y, b.min.y + 3.2);
  if (k.door || b.max.x - b.min.x > 5 || b.max.z - b.min.z > 5) { const x = k.x ?? (b.min.x + b.max.x) / 2, z = Math.min(b.max.z, k.z === undefined ? 1e9 : k.z - (k.door ? k.r || 0 : 0)), w = k.door ? 1.1 : 1.5; b.min.x = x - w; b.max.x = x + w; b.min.z = z - .2; b.max.z = z }
  o.getWorldPosition(g.at); g.off.copy(g.at); return g
}
function goRect(b, W, H) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { gV.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam); const x = (gV.x + 1) / 2 * W, y = (1 - gV.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return [x0, y0, x1, y1] }
const goLap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
const GOHIT = '#hud>.left,#hud>.right,#hud .low button,#chip,.bar,#b-mic,#b-msg,#msgbox,#tmnow,#toast.on,#b-wish,#autochip,#hdchip,#racehud,#mmap,#bosswant';
function goStep(dt) { // 카메라가 움직인 다음에 부른다(main.js)
  const main = $('b-go'); if (main.hidden || !nearBy || SH.t || !main.offsetWidth) { GO.on.clear(); GO.t = 0; return } if (GO.down) return;
  const W = innerWidth, H = innerHeight, sub = [$('b-put'), $('b-pick')].find(e => e?.offsetWidth), L = [nearBy, ...also].map((n, i) => ({ n, i, b: $(GOS[i]) }));
  for (const k of GO.on.keys()) if (!L.some(l => l.n.key === k)) GO.on.delete(k);
  let look = 0; for (const l of L) { l.g = GO.on.get(l.n.key); if (!l.g) { GO.on.set(l.n.key, l.g = goNew(l.n)); look = 1 } if (l.b.goKey !== l.n.key || l.g.slot !== l.i) { l.b.goKey = l.n.key; l.g.slot = l.i; look = 1; l.b.style.animation = 'none'; l.b.offsetWidth; l.b.style.animation = '' } } if (look) GO.t = 0;
  const me = P.ride ? 2 : .6, top = P.ride ? 2.6 : 2.1; gB.min.set(P.x - me, P.y, P.z - .3); gB.max.set(P.x + me, P.y + top, P.z + .3); const K = goRect(gB, W, H), Kq = (K[2] - K[0]) * (K[3] - K[1]) || 1;
  for (const { g } of L) { g.A = K; if (g.o) { g.at.lerp(g.o.getWorldPosition(gV), Math.min(1, dt * 7)); gB.copy(g.box).translate(gV.copy(g.at).sub(g.off)); g.A = goRect(gB, W, H) } }
  if ((GO.t -= dt) < 0) { // 화면의 다른 단추 자리는 가끔만 다시 잰다
    GO.t = .25; look = 1; for (const { b, g } of L) { g.w = b.offsetWidth; g.h = b.offsetHeight } const c = getComputedStyle(main); GO.in = [c.scrollMarginLeft, c.scrollMarginTop, c.scrollMarginRight, c.scrollMarginBottom].map(parseFloat); // 노치와 아래 막대를 비킨 가장자리(style.css)
    GO.hit = [...document.querySelectorAll(GOHIT)].filter(e => e.offsetWidth && !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [r.left - 8, r.top - 8, r.right + 8, r.bottom + 8] }); for (const e of document.querySelectorAll('#hud>.left,#hud>.right')) if (e.offsetWidth) GO.in[1] = Math.max(GO.in[1], e.getBoundingClientRect().bottom + 8); /* 위쪽 단추 줄은 언제나 비워 둔다 */
    const sg = SG.b; if (sg?.visible) { const w = sg.scale.x * .4; gB.min.set(sg.position.x - w, sg.position.y + .2, sg.position.z); gB.max.set(sg.position.x + w, sg.position.y + sg.scale.y, sg.position.z); GO.hit.push(goRect(gB, W, H)) } // 심부름 때 머리 위에 뜨는 그림(errand.js)
    const ld = LEAD.f; if (ld && mode === 'town') { const w = LEAD.big * .8; gB.min.set(ld.x - w, 0, ld.z - w * .5); gB.max.set(ld.x + w, (ld.y || 0) + LEAD.big * 1.5, ld.z + w * .5); GO.hit.push(goRect(gB, W, H)) } // 길을 안내하는 강아지와 파랑새(guide.js)를 가리지 않는다
  }
  const done = []; // 먼저 자리를 잡은 단추들. 큰 단추가 먼저 고르고, 작은 단추는 그것을 비켜 간다
  for (const { i, b, g } of L) {
    const A = g.A, w = g.w, h = g.h, sw = !i && sub?.offsetWidth || 0, sh = sw ? sub.offsetHeight + 8 : 0, m = 16, cy = (A[1] + A[3]) / 2, cx = (A[0] + A[2] - w) / 2, bw = Math.max(w, sw), bh = h + sh, x0 = Math.min(A[0], K[0]), x1 = Math.max(A[2], K[2]);
    const AT = { r: [A[2] + m, cy - h / 2], l: [A[0] - m - w, cy - h / 2], u: [cx, A[1] - m - bh], R: [x1 + m, cy - h / 2], L: [x0 - m - w, cy - h / 2], d: [cx, Math.max(A[3], K[3]) + m] }; if (i) AT.D = [cx, A[3] + m];
    const fit = s => { const [x, y] = AT[s]; return [clamp(x, GO.in[0], W - GO.in[2] - bw), clamp(y, GO.in[1], H - GO.in[3] - bh)] };
    if (look || !AT[g.side]) { let bs = '', bc = 1e9, bn = 0; const q = w * h; for (const s in AT) { const [x, y] = fit(s), r = [x, y, x + bw, y + bh], off = Math.hypot(x - AT[s][0], y - AT[s][1]); let no = goLap(r, K) / Kq * 4; for (const o of GO.hit) no += goLap(r, o) / q * 6; for (const o of done) no += goLap(r, o) / q * 12; let c = no + goLap(r, A) / q * .8 + off / 220 + { r: 0, l: .05, u: .15, D: .2, R: .2, L: .25, d: .5 }[s] - (s === g.side ? .35 : 0); for (const o of L) if (o.g !== g) c += goLap(r, o.g.A) / q * (i ? 1 : .5); if (c < bc) { bc = c; bs = s; bn = no + Math.max(0, off - 40) / 60 } }
      if (bs !== g.side) { if (g.side) { const [x, y] = fit(bs); g.dx = g.x - x; g.dy = g.y - y } g.side = bs } g.no = i && bn > (g.no ? .05 : .3) ? 1 : 0; if (b.classList.contains('no') !== !!g.no) b.classList.toggle('no', !!g.no) } // 작은 단추는 놓을 자리가 없으면 나오지 않는다
    const e = Math.exp(-dt * 9), [x, y] = fit(g.side); g.dx *= e; g.dy *= e; if (Math.hypot(g.dx, g.dy) < .5) g.dx = g.dy = 0; g.x = x + g.dx; g.y = y + g.dy; const X = Math.round(g.x * 2) / 2, Y = Math.round(g.y * 2) / 2; if (!g.no) done.push([x - 8, y - 8, x + bw + 8, y + bh + 8]);
    b.style.translate = `${X}px ${Y}px`; if (sw) sub.style.translate = `${Math.round(X + (w - sw) / 2)}px ${Math.round(Y + h + 8)}px`;
    const s = { R: 'r', L: 'l', D: 'd' }[g.side] || g.side; if (b.dataset.s !== s) b.dataset.s = s; b.style.setProperty('--tp', Math.round(s === 'r' || s === 'l' ? clamp(cy - Y, h * .4, h * .6) : clamp((A[0] + A[2]) / 2 - X, 30, w - 30)) + 'px') // 꼬리는 물건을 가리킨다
  }
}
/* 값을 묻는 말풍선(pay.js)의 자리: 단추와 같은 방법으로 물건 옆에 놓는다. 한번 고른 쪽은 닫힐 때까지 지켜서, 누르려는 단추가 손가락 밑에서 달아나지 않는다 */
function goAside(b, n, g) {
  const W = innerWidth, H = innerHeight, w = b.offsetWidth, h = b.offsetHeight, fresh = !g; if (!w) return g; g ??= goNew(n);
  gB.min.set(P.x - .6, P.y, P.z - .3); gB.max.set(P.x + .6, P.y + 2.1, P.z + .3); const K = goRect(gB, W, H); let A = K; if (g.o) { g.at.copy(g.o.getWorldPosition(gV)); gB.copy(g.box).translate(gV.copy(g.at).sub(g.off)); A = goRect(gB, W, H) }
  if (fresh) { const c = getComputedStyle(b); g.in = [c.scrollMarginLeft, c.scrollMarginTop, c.scrollMarginRight, c.scrollMarginBottom].map(parseFloat); for (const e of document.querySelectorAll('#hud>.left,#hud>.right')) if (e.offsetWidth) g.in[1] = Math.max(g.in[1], e.getBoundingClientRect().bottom + 8); g.hit = [...document.querySelectorAll(GOHIT)].filter(e => e.offsetWidth && !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [r.left - 8, r.top - 8, r.right + 8, r.bottom + 8] }) }
  const m = 16, cy = (A[1] + A[3]) / 2, cx = (A[0] + A[2]) / 2, AT = { r: [A[2] + m, cy - h / 2], l: [A[0] - m - w, cy - h / 2], u: [cx - w / 2, A[1] - m - h], R: [Math.max(A[2], K[2]) + m, cy - h / 2], L: [Math.min(A[0], K[0]) - m - w, cy - h / 2], d: [cx - w / 2, Math.max(A[3], K[3]) + m] };
  const fit = s => [clamp(AT[s][0], g.in[0], W - g.in[2] - w), clamp(AT[s][1], g.in[1], H - g.in[3] - h)];
  if (fresh) { let bc = 1e9; for (const s in AT) { const [x, y] = fit(s), r = [x, y, x + w, y + h], q = w * h; let c = goLap(r, K) / q * 12 + goLap(r, A) / q * 4 + Math.hypot(x - AT[s][0], y - AT[s][1]) / 220 + { r: 0, l: .05, u: .1, R: .2, L: .25, d: .4 }[s]; for (const o of g.hit) c += goLap(r, o) / q * 8; if (c < bc) { bc = c; g.side = s } } }
  const [x, y] = fit(g.side), s = g.side.toLowerCase(); b.style.translate = `${Math.round(x * 2) / 2}px ${Math.round(y * 2) / 2}px`; b.dataset.s = s; b.style.setProperty('--tp', Math.round(s === 'r' || s === 'l' ? clamp(cy - y, 26, h - 26) : clamp(cx - x, 30, w - 30)) + 'px'); return g;
}
// 단추 위에서 밀기 시작하면 걷는 것으로 보고 조이스틱에 넘긴다. 단추가 화면 가운데에 떠도 걷기를 막지 않는다
{
  const end = () => { GO.down = 0; GO.id = null }; for (const b of [...GOS, 'askbox', 'mmap'].map($)) { b.addEventListener('pointerdown', e => { GO.down = 1; GO.drag = 0; GO.id = e.pointerId; GO.px = e.clientX; GO.py = e.clientY });
  b.addEventListener('pointermove', e => { if (GO.id !== e.pointerId || Math.hypot(e.clientX - GO.px, e.clientY - GO.py) < 26) return; GO.drag = 1; end(); gl.dispatchEvent(new PointerEvent('pointerdown', { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: GO.px, clientY: GO.py, button: 0, buttons: 1, bubbles: true })); gl.dispatchEvent(new PointerEvent('pointermove', { pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, clientX: e.clientX, clientY: e.clientY, buttons: 1, bubbles: true })) }) }
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, end);
  addEventListener('pointerup', () => setTimeout(() => { if (!GO.down) GO.drag = 0 }, 60)); // 손을 뗀 뒤에 오는 click까지만 막는다
}
share({ JOY, joyWay, GO, goShot, goAside, goAlso: () => also });
})();
