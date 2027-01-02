// 마을에 놓기: 만들거나 얻은 물건을 들고 다니다가 마을 잔디밭에 내려놓는다. 모든 기기에서 똑같이 보이고, 누구나 앉고 쓸 수 있고, 옮기고 치우는 것은 놓은 사람만 한다
/* 서버: 물건 하나가 town/c의 기록 하나다. 이름표는 kp로 시작하고 d = { p: 가구, x, z, r: 돌린 수(45도씩), c: 색, s: 크기, b: 놓은 캐릭터 }.
   town.js의 원래 캐릭터 집(kb)과 가족 카드(kf)처럼 지금 규칙을 그대로 쓴다. 규칙이 놓은 기기나 계정만 고치게 지켜 주고, 이름이 없는 기록이라 readTown은 지나친다.
   기기에는 plc(지금 놓인 것 모두), plcp(아직 못 올린 것)로 들고 있어서 인터넷이 끊겨도 놓을 수 있고, 이어지면 올린다
   놓을 수 있는 자리: 잔디밭이고, 길과 문 앞과 사람들이 걷는 줄에서 떨어져 있고, 다른 것과의 사이로 아이가 지나갈 수 있는 곳(putWhy) */
(() => {
share({ putIn, putPush, putStep, putNear, putAsk, putStart, openPut });
const PID = /^kp[a-z0-9]{6,10}$/, MINE = 15, CAP = { main: 30, dino: 20 }, CAP0 = 60, NEAR = 55, MAIN = 6; // 한 사람이 놓는 수, 마을마다 모두 합친 수, 아준이네 마을에 한 사람이 놓는 수
const PUT = { hold: null, sit: null }, LIVE = {}; let ALL = {}, WAIT = raw('plcp', {}), TRY = {};
Object.assign(IC, {
  putdown: '<path d="M24 4v20m-9-8l9 10 9-10" fill="none" stroke="#2f9e6e" stroke-width="6"/><path d="M4 34q20-9 40 0v9H4z" fill="#5ccf76"/>', pickup: '<path d="M24 30V8m-9 9l9-10 9 10" fill="none" stroke="#3f7df0" stroke-width="6"/><path d="M4 36q20-8 40 0v8H4z" fill="#5ccf76"/>',
  push: '<path d="M10 4v22M26 4v22" stroke="#a5673f" stroke-width="4"/><path d="M5 26h26v6H5z" fill="#ffc52e"/><path d="M34 40q9-4 8-15m-8 2l8-4 4 8" fill="none" stroke="#ff7a59" stroke-width="4.500"/>'
});

/* ---------- 무엇을 놓을 수 있나 ---------- */
const OUTK = new Set(['seat', 'table', 'light', 'plant', 'toy', 'deco', 'water', 'music', 'tree']);
const putCan = k => !!FURN[k] && !FURN[k][3] && !HANG.has(k) && (!!prop(k).out || OUTK.has(prop(k).k)) && FURN[k][1] > 0;
const radOf = (k, s = 1) => Math.max(.6, FURN[k][1] * SIZE[s]), ids = () => [N.uid, ACCT?.g].filter(Boolean);
/* 놀이공원이 다리로 걸어올 수 있게 가까이 옮겨 왔다(1.143.0). 서버와 기기에는 옮기기 전 자리로 적어 두어서, 전에 놓은 것이 그대로 있고 아직 새 버전이 아닌 기기에도 맞게 보인다.
   old0: 옮기기 전 놀이공원 가운데. 예전 자리와 새 자리가 조금 겹치므로 읽을 때와 적을 때를 꼭 나누어 쓴다 */
const old0 = { x: -178, z: 0 }, r2 = v => Math.round(v * 100) / 100, inOld = (x, z) => onIsle(PKC, x - old0.x + PKC.x, z - old0.z + PKC.z, 1);
const putIns = c => inOld(c.x, c.z) ? { ...c, x: r2(c.x + PKC.x - old0.x), z: r2(c.z + PKC.z - old0.z) } : c, putOuts = c => onPark(c.x, c.z) ? { ...c, x: r2(c.x - PKC.x + old0.x), z: r2(c.z - PKC.z + old0.z) } : c;
function readPut(v) { // 다른 기기에서 온 값은 하나하나 확인하고 쓴다
  try {
    const d = typeof v.d === 'string' ? JSON.parse(v.d) : v; if (typeof d.p !== 'string' || !Object.hasOwn(FURN, d.p) || !putCan(d.p) || ![d.x, d.z].every(q => Number.isFinite(q) && Math.abs(q) < 400)) return null; const n = (q, m, e) => Number.isInteger(q) && q >= 0 && q < m ? q : e;
    return putIns({ p: d.p, x: d.x, z: d.z, r: n(d.r, 8, 0), c: n(d.c, FCOL.length, firstCol(d.p)), s: n(d.s, SIZE.length, 1), b: isB(d.b) || CID.test(d.b) ? d.b : 0, o: String(v.o || ''), t: +v.t || 0, m: v.m ? 1 : 0 });
  } catch { return null }
}
const readAllPut = l => Object.fromEntries(Object.entries(l || {}).filter(([k]) => PID.test(k)).map(([k, v]) => [k, readPut(v)]).filter(q => q[1]));
const keep = () => { rawSave('plc', Object.fromEntries(Object.entries(ALL).map(([k, c]) => [k, putOuts(c)]))); rawSave('plcp', WAIT) }, own = id => !!ALL[id]?.m, mineN = (t, no) => Object.keys(ALL).filter(k => k !== no && ALL[k].m && (!t || townAt(ALL[k].x, ALL[k].z) === t)).length;
// 마을마다 정한 수까지만 그린다. 오래된 것이 먼저다
function shownIds() { const n = {}, by = {}; return new Set(Object.keys(ALL).sort((a, b) => ALL[a].t - ALL[b].t || (a < b ? -1 : 1)).filter(k => { const t = townAt(ALL[k].x, ALL[k].z), o = ALL[k].o; by[o] = (by[o] || 0) + 1; n[t] = (n[t] || 0) + 1; return ALL[k].m || (by[o] <= MINE && n[t] <= (CAP[t] || CAP0)) })) }

/* ---------- 여러 기기와 함께 보기 ---------- */
function putIn(l) { // town.js가 마을 기록을 받을 때마다 부른다
  const q = readAllPut(l), my = ids(); for (const id in WAIT) ALL[id] ? q[id] = ALL[id] : delete q[id]; for (const id in q) { q[id].m = WAIT[id] || my.includes(q[id].o) ? 1 : 0; if (ACCT && !ACCT.stale && N.uid && q[id].o === N.uid && N.uid !== ACCT.g) { q[id].o = ACCT.g; WAIT[id] = 1 } } // 로그인하기 전에 놓은 것은 계정 것으로 바꿔 다른 기기에서도 옮길 수 있게 한다
  ALL = q; keep(); sync(); if (Object.keys(WAIT).length) later(300);
}
let pushT = 0; const later = (ms = 400) => { clearTimeout(pushT); pushT = setTimeout(putPush, ms) };
const dataOf = c0 => { const c = putOuts(c0); return JSON.stringify({ p: c.p, x: c.x, z: c.z, r: c.r, c: c.c, s: c.s, b: c.b }) };
async function putPush() {
  if (!N.ext || !N.db || putPush.on) return; putPush.on = 1;
  for (const id of Object.keys(WAIT)) {
    const c = ALL[id], ref = N.db.ref('town/c/' + id), sent = c && dataOf(c);
    try { if (c) { c.o = ACCT && !ACCT.stale ? ACCT.g : N.uid; await Promise.race([ref.set({ o: c.o, h: '', d: sent, t: firebase.database.ServerValue.TIMESTAMP }), new Promise((_, no) => setTimeout(() => no(Error('timeout')), 15000))]) } else await ref.remove(); if (!ALL[id] ? !c : dataOf(ALL[id]) === sent) delete WAIT[id]; delete TRY[id] }
    catch (e) { console.warn('town put', e?.code || e?.message); if (isNo(e) && (TRY[id] = (TRY[id] || 0) + 1) > 2) { delete WAIT[id]; if (c) delete ALL[id]; sync() } }
  }
  keep(); putPush.on = 0; if (Object.keys(WAIT).length) later(20000);
}
function change(id, c) { if (c) ALL[id] = c; else delete ALL[id]; WAIT[id] = 1; keep(); sync(); later() }

/* ---------- 마을에 세우기 ---------- */
const at = (o, s) => { const k = SIZE[o.s], a = o.g.rotation.y; return [o.x + (s[0] * Math.cos(a) + s[2] * Math.sin(a)) * k, o.z + (-s[0] * Math.sin(a) + s[2] * Math.cos(a)) * k] };
const par = (x, z) => TWN[townAt(x, z)]?.g || V.sc, built = (x, z) => !TWN[townAt(x, z)]?.todo.length;
const sig = c => [c.p, c.x, c.z, c.r, c.c, c.s].join(), VERB = { seat: '앉기', table: '냠냠 먹기', light: '불 켜기', plant: '물 주기', toy: '안아 주기', deco: '살펴보기', water: '물장구치기', music: '틀어 보기', tree: '살펴보기' };
let shownNow = new Set(), fresh = new Set();
function sync() { if (!V?.hs) return; shownNow = shownIds(); for (const id in LIVE) if (!shownNow.has(id) || LIVE[id].sig !== sig(ALL[id])) { if (ALL[id]) fresh.add(id); drop(id) } }
function drop(id) {
  const o = LIVE[id]; if (!o) return; if (PUT.sit?.o === o) stand(); delete LIVE[id]; o.g.parent?.remove(o.g); for (const [l, q] of [[V.acts, o.a], [V.picks, o.g], [V.obs, o.ob]]) { const i = l.indexOf(q); if (i >= 0) l.splice(i, 1) } if (nearBy?.key === o.a) nearBy = null;
}
function make(id) {
  const c = spotOf(id), p = prop(c.p), rad = radOf(c.p, c.s), g = grp(par(c.x, c.z), c.x, 0, c.z), o = LIVE[id] = { id, t: c.p, x: c.x, z: c.z, s: c.s, rad, g, sig: sig(c), fan: 1 }; g.rotation.y = c.r * Math.PI / 4; o.m = makeFurn(c.p, FCOL[c.c]); o.m.scale.setScalar(SIZE[c.s]); g.add(o.m); o.sway = o.m.userData.sway;
  const [ax, az] = [c.x + Math.sin(g.rotation.y) * (rad + .7), c.z + Math.cos(g.rotation.y) * (rad + .7)]; o.a = V.act(g, FURN[c.p][0], ax, az, .9, () => use(o), 3); Object.assign(o.a, { v: o.sway ? '그네 타기' : VERB[p.k] || '살펴보기', calm: 1, put: o });
  if (c.p !== 'flowerarch') { o.ob = { x: c.x, z: c.z, r: rad < .85 ? .4 : rad * .66, put: 1 }; V.obs.push(o.ob) } // 꽃 문은 지나다닐 수 있고, 가는 것에는 걸리지 않는다
  if (fresh.has(id)) { fresh.delete(id); if (Math.hypot(c.x - P.x, c.z - P.z) < 24 && started) { o.pop = 1; burst(V.sc, c.x, 1.6, c.z, undefined, 20, 5) } } return o;
}
// 새 건물이 지어져서 겹친 것: 아무에게도 보이지 않고, 놓은 사람에게는 되돌아온다
const under = (x, z) => V.obs.some(o => !o.r && o.w > 2 && o.d > 1.5 && !o.put && Math.abs(x - o.x) < o.w - .2 && Math.abs(z - o.z) < o.d - .2);

/* 아준이네 마을의 길과 건물을 다시 놓으면(square.js) 전에 놓은 것이 길이나 꽃밭, 건물에 걸릴 수 있다. 그러면 가장 가까운 잔디밭으로 비켜 세운다.
   놓은 사람의 기기는 옮긴 자리를 기록에도 적고, 다른 기기는 그때까지 비켜 세워서 보여 주기만 한다 */
const SHIFT = {}, hitNew = (x, z) => townAt(x, z) === 'main' && (sqFull(x, z, .2) || V.obs.some(o => !o.put && (o.r ? o.r > .5 && Math.hypot(x - o.x, z - o.z) < o.r + .3 : o.w > 1 && Math.abs(x - o.x) < o.w + .3 && Math.abs(z - o.z) < o.d + .3)));
function spotOf(id) {
  const c = ALL[id], h = SHIFT[id]; if (h?.sig === sig(c)) return h.to; if (!hitNew(c.x, c.z)) return c; FLAT = null; CELLS.clear(); let to = c;
  find: for (let R = 1; R < 26; R += 1) for (let i = 0, n = Math.ceil(R * 5); i < n; i++) { const x = Math.round((c.x + Math.cos(i / n * 6.283) * R) * 10) / 10, z = Math.round((c.z + Math.sin(i / n * 6.283) * R) * 10) / 10; if (townAt(x, z) === 'main' && !putWhy(c.p, c.s, x, z, c.r, id)) { to = { ...c, x, z }; break find } }
  SHIFT[id] = { sig: sig(c), to }; return to;
}

/* ---------- 놓을 수 있는 자리인지 ---------- */
const RC2 = new T.Raycaster(), DOWN = new T.Vector3(0, -1, 0), FROM = new T.Vector3(), CELLS = new Map(); let FLAT = null, FKEY = '';
// 땅에 깔린 것(잔디, 길, 광장, 모래, 꽃밭)만 미리 골라 둔다. 들 때마다 새로 고르고(putStart), 사람 발이나 작은 꽃은 넣지 않는다
// 길이 매표소나 나무처럼 높은 것과 한 덩어리로 묶여 있으면(bake) 바닥에 누운 면만 떼어 낸다. 덩어리째 살피면 느리다
const LOW = new WeakMap();
function low(o) {
  if (LOW.has(o)) return LOW.get(o); const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, out = [], v = [0, 1, 2].map(() => new T.Vector3()); for (let i = 0; i < n; i += 3) { let ok = 1; for (let j = 0; j < 3 && ok; j++) { v[j].fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(o.matrixWorld); ok = v[j].y < .13 && v[j].y > -.05 } if (ok) for (const q of v) out.push(q.x, q.y, q.z) }
  let m = null; if (out.length) { m = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(out, 3)), o.material); m.updateMatrixWorld() } LOW.set(o, m); return m;
}
function flats() {
  const skip = new Set([kid.g, V.white, V.mark, V.arrow, V.bus, PUT.hold?.g, PUT.hold?.ring, ...V.rides.map(r => r.g), ...Object.values(LIVE).map(o => o.g), ...Object.values(FR).map(f => f.k?.g), ...Object.values(N.R).flatMap(r => [r.g, r.ro?.g])]), l = [], bx = new T.Box3(); V.sc.updateMatrixWorld();
  const walk = o => { if (!o || skip.has(o)) return; if (o.isMesh && !o.isInstancedMesh) { const g = o.geometry; g.boundingBox || g.computeBoundingBox(); bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (bx.min.y < .13 && bx.max.y > -.6 && Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z) > 1.2) { const q = bx.max.y < 1 ? o : low(o); if (q) l.push([q, bx.min.x, bx.max.x, bx.min.z, bx.max.z]) } } for (const c of o.children) walk(c) }; walk(V.sc); return l;
}
function grass(x, z) { // 그 자리의 맨 위가 잔디인지: 길, 광장, 모래, 꽃밭이면 아니다
  const t = Object.values(TWN).map(q => +!q.todo.length + (q.on ? 2 : 0)).join(); if (FKEY !== t) { FKEY = t; FLAT = null; CELLS.clear() } // 마을이 다 지어지거나, 멀어서 꺼 두었던 마을이 켜지면 다시 고른다
  const k = Math.round(x * 2) + ',' + Math.round(z * 2); if (CELLS.has(k)) return CELLS.get(k); FLAT ??= flats(); x = Math.round(x * 2) / 2; z = Math.round(z * 2) / 2;
  const G0 = V.ground[0].material; RC2.camera = cam; RC2.near = 0; RC2.far = .7; RC2.set(FROM.set(x, .35, z), DOWN); let g = 0, road = 0;
  for (const h of RC2.intersectObjects(FLAT.filter(f => x >= f[1] && x <= f[2] && z >= f[3] && z <= f[4]).map(f => f[0]), false)) { const m = h.object, mt = m.material; if (h.point.y > .13) continue; if (mt === G0) g = 1; else if (h.point.y > .003 && !mt.transparent && m.visible) road = 1 }
  const ok = !!g && !road; CELLS.set(k, ok); return ok;
}
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) };
let EDGES = null;
function putWhy(k, s, x, z, r, me) { // 놓아도 되면 '', 아니면 왜 안 되는지
  const t = townAt(x, z), R0 = radOf(k, s), [fx, fz] = [x + Math.sin(r * Math.PI / 4) * (R0 + .7), z + Math.cos(r * Math.PI / 4) * (R0 + .7)]; if (!V.ground || atSea() || !built(x, z)) return 'grass'; if (t === 'candy') return 'city'; // 과자 도시는 건물이 들어설 자리라 비워 둔다
  if (!grass(x, z) || (t === 'main' && sqFull(x, z, R0 + .35))) return 'road'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; if (!grass(x + Math.cos(a) * (R0 + .35), z + Math.sin(a) * (R0 + .35))) return 'road' }
  for (const a of V.acts) if (a.door && segD(x, z, [a.x, a.z - 4], [a.x, a.z + 3.5]) < R0 + 1.9) return 'door';
  EDGES ??= Object.keys(WALKTO).flatMap(a => WALKTO[a].filter(b => a < b).map(b => [WALK[a], WALK[b]])); if (EDGES.some(([a, b]) => segD(x, z, a, b) < R0 + 1.1)) return 'road';
  const gap = t === 'main' ? 1.7 : 1.3, skip = me && LIVE[me]?.ob; for (const o of V.obs) { if (o === skip) continue; const g = o.r && o.r <= .5 ? .8 : gap; if (o.r ? Math.hypot(x - o.x, z - o.z) < o.r + R0 + g : Math.abs(x - o.x) < o.w + R0 + g && Math.abs(z - o.z) < o.d + R0 + g) return 'near' }
  for (const a of V.acts) { if (a.small || (me && a.put?.id === me) || !a.obj.visible) continue; if (Math.hypot(x - a.x, z - a.z) < R0 + (a.put ? .7 : 1.5)) return 'near' } for (const o of V.rides) if (Math.hypot(x - o.x0, z - o.z0) < R0 + 3.2 || Math.hypot(x - o.x, z - o.z) < R0 + 2.6) return 'near';
  for (const m of V.stars) if (!m.air && Math.hypot(x - m.position.x, z - m.position.z) < R0 + 1) return 'near'; if (!openAt(fx, fz) && V.obs.some(o => o !== skip && o.r !== .4 && (o.r ? Math.hypot(fx - o.x, fz - o.z) < o.r + .6 : Math.abs(fx - o.x) < o.w + .6 && Math.abs(fz - o.z) < o.d + .6))) return 'near'; return '';
}
const WHY = { road: '길은 비워 두자! 잔디밭에 놓아 보자!', grass: '잔디밭에 놓아 보자!', door: '문 앞은 비워 두자!', near: '여기는 좁아! 넓은 데로 가 보자!', city: '여기는 과자 도시를 짓는 곳이야! 다른 마을에 놓아 보자!' };

/* ---------- 들고 다니다가 놓기 ---------- */
const COLW = [8, 0, 9, 2, 10, 3, 11, 12, 13, 1, 14, 4, 15, 16, 5, 17, 6, 18, 7, 19];
const bar = document.createElement('div'); bar.id = 'putbar'; bar.className = 'bar'; bar.hidden = true; $('petbar').before(bar); const pick2 = document.createElement('button'); pick2.id = 'b-pick'; pick2.hidden = true; pick2.setAttribute('aria-label', '옮기기'); $('b-go').after(pick2); 
function look2() { const h = PUT.hold; h.m?.parent?.remove(h.m); h.m = makeFurn(h.p, FCOL[h.c]); h.m.scale.setScalar(SIZE[h.s]); h.g.add(h.m) }
function putStart(k, id) {
  if (!putCan(k)) return; if (busy || RC || TGO || N.tag || M.cur || SEA.f || RAID || swimming()) return talk(M.cur ? '하던 일을 먼저 끝내자!' : '조금 이따 다시 해 보자!'); if (P.ride && (P.y > .3 || boatRide())) return talk('먼저 땅에 내려 보자!');
  if (mode === 'home') { exitHouse(); return void setTimeout(() => mode === 'town' && putStart(k, id), 900) } if (mode !== 'town') return; if (P.ride) dismount(); stand(); cancel(); if (!id && mineN() >= MINE) return talk('마을에 많이 놓았어! 하나를 치우고 놓아 보자!');
  FLAT = null; CELLS.clear(); closePanel(true); closePal(5); closePet(); const c = id && ALL[id], g = grp(V.sc), ring = add(V.sc, torus(1, .09), mat('#39d86a', { emissive: '#39d86a', emissiveIntensity: .5 }), 0, .14, 0, { r: [Math.PI / 2, 0, 0], flat: 1 });
  PUT.hold = { p: k, c: c ? c.c : firstCol(k), s: c ? c.s : 1, r: c ? c.r : 0, id, g, ring, why: 'near', t: 9, qx: 0, qz: 0, x: P.x, z: P.z, d: P.h }; look2(); if (id) { LIVE[id] && (LIVE[id].g.visible = false) } grabFx(g); document.body.classList.add('putting');
  bar.innerHTML = `<button id="put-x" aria-label="그만하기">${ico('x')}</button><button data-pu="turn" aria-label="돌리기">${ico('turn')}</button>${canColor(k) ? `<button data-pu="color" aria-label="색 바꾸기">${ico('color')}</button>` : ''}${id ? `<button data-pu="box" aria-label="치우기">${ico('box')}</button>` : ''}<button data-pu="ok" class="ok" aria-label="여기에 놓기">${ico('putdown')}</button>`; bar.hidden = false;
  talk('걸어가서 좋은 자리를 찾아보자! 초록색이면 놓을 수 있어!');
}
function cancel() { const h = PUT.hold; if (!h) return; PUT.hold = null; h.g.parent?.remove(h.g); h.ring.parent?.remove(h.ring); if (h.id && LIVE[h.id]) LIVE[h.id].g.visible = true; bar.hidden = true; document.body.classList.remove('putting') }
function setDown() {
  const h = PUT.hold, t = townAt(h.x, h.z); h.why = putWhy(h.p, h.s, h.x, h.z, h.r, h.id); if (h.why) { snd.no(); shakeIt(h.g); return talk(WHY[h.why]) }
  if (t === 'main' && mineN('main', h.id) >= MAIN) { snd.no(); return talk('아준이네 마을은 꽉 찼어! 다른 마을에 놓아 보자!') } if (Object.keys(ALL).filter(k => k !== h.id && townAt(ALL[k].x, ALL[k].z) === t).length >= (CAP[t] || CAP0)) { snd.no(); return talk('이 마을은 꽉 찼어! 다른 마을에 놓아 보자!') }
  const id = h.id || 'kp' + Array.from(crypto.getRandomValues(new Uint8Array(9)), x => (x % 36).toString(36)).join(''), f = v => Math.round(v * 100) / 100, was = ALL[h.id]; cancel(); drop(id); fresh.add(id);
  change(id, { p: h.p, x: f(h.x), z: f(h.z), r: h.r, c: h.c, s: h.s, b: N.me ?? 0, o: was?.o || ACCT?.g || N.uid || '', t: was?.t || nowS(), m: 1 }); make(id); dropFx(LIVE[id].m); snd.yay(); cheer(2); talk(was ? '자리를 옮겼어!' : '마을에 놓았다! 모두 함께 쓸 수 있어!');
}
bar.onclick = e => {
  const b = e.target.closest('button'), h = PUT.hold, k = b?.dataset.pu; if (!b || !h) return; if (b.id === 'put-x') { snd.tap(); return cancel() } if (k === 'ok') return setDown(); snd.tap(); if (k === 'turn') { h.r = (h.r + 1) % 8; jelly(h.m); h.t = 9 }
  if (k === 'color') { h.c = COLW[(COLW.indexOf(h.c) + 1) % COLW.length]; look2(); jelly(h.m); burst(V.sc, h.x, 1.8, h.z, [FCOL[h.c], '#fff'], 12, 3) } if (k === 'box') { const id = h.id; burst(V.sc, h.x, 1.5, h.z, ['#fff', '#cfd3df']); cancel(); change(id, null); talk('가방에 다시 넣었어!') }
};
pick2.onclick = () => { const o = LIVE[pick2.dataset.id]; if (!o || busy || !own(o.id)) return; snd.tap(); putStart(o.t, o.id) };

/* ---------- 쓰기: 앉고, 그네를 타고, 불을 켜고, 물을 준다 ---------- */
const PIV = 3.55; // 그네 줄이 매달린 높이(furn2.js)
const seatsOf = o => prop(o.t).s || [], taken = (o, s) => { const [x, z] = at(o, s); return Object.values(N.R).some(r => r.d.m === 0 && Math.hypot(r.d.x - x, r.d.z - z) < .3) };
function sit(o) {
  const l = seatsOf(o), s = [...l].sort((a, b) => Math.hypot(at(o, a)[0] - P.x, at(o, a)[1] - P.z) - Math.hypot(at(o, b)[0] - P.x, at(o, b)[1] - P.z)).find(s => !taken(o, s)); if (!s) return talk('친구가 앉아 있어! 조금 기다리자!');
  const q = o.sway; attach(q || o.m, s[0], s[1] - (q ? q.position.y : 0), s[2], 'sit'); kid.g.scale.setScalar(1 / SIZE[o.s]); const [x, z] = at(o, s); P.x = x; P.z = z; P.y = s[1] * SIZE[o.s]; P.h = angle(o.g.rotation.y); P.tx = null; P.act = null; P.way = null; PUT.sit = { o, s, x, z, par: kid.g.parent, a: q ? .3 : 0, w: 0, top: 0 }; snd.tap(); jelly(o.m, .6);
  if (q) talk('콕콕 눌러서 힘껏 밀어 보자!');
}
function stand() {
  const q = PUT.sit; if (!q) return; PUT.sit = null; if (q.o.sway) q.o.sway.rotation.x = 0; if (kid.g.parent !== q.par) return; const moved = mode !== 'town' || Math.hypot(P.x - q.x, P.z - q.z) > 1.5, x = P.x, z = P.z; scene().add(kid.g); kid.g.scale.setScalar(1); kid.pose = 'stand'; kid.g.rotation.set(0, P.h, 0); if (moved) { P.y = 0; kid.g.position.set(x, 0, z); return }
  const o = q.o, d = o.rad + .75; P.x = o.x + Math.sin(o.g.rotation.y) * d; P.z = o.z + Math.cos(o.g.rotation.y) * d; P.y = 0; kid.g.position.set(P.x, 0, P.z);
}
PUT.stand = stand;
function push() { const q = PUT.sit; if (!q?.o.sway) return; q.a = Math.min(1.05, q.a + .16); snd.whoosh(); if (q.a > .95 && !q.top) { q.top = 1; snd.yay(); kid.feel('joy', 3); burst(V.sc, q.o.x, 4.4, q.o.z, undefined, 30, 5); talk('슝! 슝! 높이 올라간다!') } else kid.feel('joy', 1.2) }
const drops = (o, y, n = 24) => burst(V.sc, o.x, y, o.z, ['#8fd6ff', '#cdeeff', '#fff'], n, 4);
function use(o) {
  const p = prop(o.t), say2 = d => talk(p.say || d); P.h = Math.atan2(o.x - P.x, o.z - P.z); if (p.k === 'seat') return sit(o); jelly(o.m, 1.2);
  if (p.k === 'light') { snd.tap(); const l = propLight(o); o.hand = weather; if (l) snd.star(); return talk(l ? p.say || '불을 켰다! 환하다!' : '불을 껐다!') }
  if (p.k === 'plant') return pourPlay({ n: '화분에 물 주기', ask: '물뿌리개를 들고 화분에 물을 줘!', out: 1, mk: () => sized(makeFurn(o.t, FCOL[spotOf(o.id)?.c] || FCOL[0]), 2.3, 0), top: 2, text: '쑥쑥 자라라!', then: () => { jelly(o.m, 1.8); snd.star(); cheer(1.6); burst(V.sc, o.x, 1.6, o.z, ['#ff86b5', '#ffd93b', '#fff', '#b98af0', '#ff9cc6'], 26, 5) } });
  if (p.k === 'table') { const [n, f] = pick(foods), g = grp(kid.b, 0, 1.45, .85); f(g); kid.pose = 'work'; talk(n + '! 냠냠냠!'); setTimeout(snd.bite, 400); return chain([.5, k => g.scale.setScalar(Math.max(.01, k))], [1.5, k => g.scale.setScalar(1 - k * .85)], [.01, () => { kid.b.remove(g); kid.pose = 'stand'; cheer(1.5); snd.star() }]) }
  if (p.k === 'water') { snd.water(); for (let i = 0; i < 3; i++) setTimeout(() => LIVE[o.id] === o && drops(o, 1.2, 16), i * 260); cheer(1.8); return talk('퐁당! 물이 시원하다!') }
  if (p.k === 'music') { [523, 659, 784, 659, 880, 784, 659, 1047].forEach((f, i) => tone(f, f, i * .22, .3, 'triangle', .14)); cheer(2.4); return say2('딩동댕! 노래가 나온다!') }
  if (p.k === 'toy') { snd.star(); cheer(2); burst(V.sc, o.x, 2, o.z, ['#ff5a80', '#ff9cc6'], 14, 4); return say2('꼬옥! 안아 주자!') }
  o.fan = 14; if (o.t === 'dinostatue') snd.roar(); else snd.star(); cheer(1.6); burst(V.sc, o.x, 2.2, o.z, ['#ffd93b', '#fff', '#ff9cc6'], 18, 4); say2('반짝반짝 예쁘다!');
}
const putTap = () => { if (PUT.hold) return true; if (!PUT.sit?.o.sway) return false; push(); return true }; // main.js의 tapDo가 먼저 부른다
function putNear() { const q = PUT.sit; if (PUT.hold || (q && !q.o.sway)) return null; return q ? q.key ??= { key: q, name: FURN[q.o.t][0], v: '힘껏 밀기', i: 'push', run: push } : undefined } // joy.js의 가까이 가면 뜨는 단추

/* ---------- 매 장면 ---------- */
let scan = 0, wx = '';
function putStep(dt) {
  if (!V?.hs) return; if (!shownNow.size && Object.keys(ALL).length) sync(); const q = PUT.sit, h = PUT.hold;
  if (q) { // 걷거나 다른 데로 가면 일어난다
    if (kid.g.parent !== q.par) { PUT.sit = null; if (mode === 'town') P.y = 0 } else if (mode !== 'town' || JOY.on || P.tx !== null || P.ride || RAID?.on || Math.hypot(P.x - q.x, P.z - q.z) > .5) stand(); else if (q.o.sway) { q.w += dt * 2.5; q.a = Math.max(.12, q.a - dt * .035); q.o.sway.rotation.x = Math.sin(q.w) * q.a; kid.g.rotation.x = Math.sin(q.w + .5) * q.a * .25 }
  }
  if (h) {
    if (mode !== 'town' || P.ride || RC || M.cur || atSea() || RAID || swimming()) cancel(); else {
      const R0 = radOf(h.p, h.s), d = R0 + 1.35; h.d += angle(P.h - h.d) * Math.min(1, dt * 7); const x = P.x + Math.sin(h.d) * d, z = P.z + Math.cos(h.d) * d; h.t += dt; if (h.t > .22 && (h.t > 2 || Math.hypot(x - h.qx, z - h.qz) > .1)) { h.t = 0; h.qx = x; h.qz = z; h.why = putWhy(h.p, h.s, x, z, h.r, h.id) } h.x = x; h.z = z;
      h.g.position.set(x, .3 + Math.sin(now * 4) * .1, z); h.g.rotation.y += angle(h.r * Math.PI / 4 - h.g.rotation.y) * Math.min(1, dt * 12); h.ring.position.set(x, .14, z); h.ring.scale.setScalar(R0 + .25 + Math.sin(now * 5) * .05); h.ring.material = h.why ? mat('#ff4b3e', { emissive: '#ff4b3e', emissiveIntensity: .5 }) : mat('#39d86a', { emissive: '#39d86a', emissiveIntensity: .5 }); const ok = bar.lastElementChild; if (ok.classList.contains('wait') !== !!h.why) ok.classList.toggle('wait', !!h.why)
    }
  }
  const nb = mode === 'town' && !h && !q && !busy && !P.ride && !$('b-go').hidden && nearBy?.key?.put, my = nb && own(nb.id); if (pick2.hidden === !!my) { pick2.hidden = !my; if (my) pick2.innerHTML = ico('pickup') } if (my) pick2.dataset.id = nb.id;
  if (mode !== 'town') return; if ((scan -= dt) < 0) { // 가까운 것만 세우고 보여 준다. 한 장면에 하나씩 만든다
    scan = .2; const day = wx !== weather; wx = weather; let one = 0;
    for (const id of shownNow) { const c = ALL[id], o = LIVE[id]; if (!c) continue; const d = started ? Math.hypot(c.x - P.x, c.z - P.z) : 999; if (!o) { if (d < NEAR && !one && built(c.x, c.z)) { one = 1; scan = 0; const q = spotOf(id); if (q !== c && own(id)) { change(id, { ...q }); break } if (under(q.x, q.z)) { shownNow.delete(id); if (c.m) { change(id, null); talk('새 건물이 생겨서 가방으로 돌아왔어!') } break } make(id) } continue } if (h?.id !== id) o.g.visible = d < NEAR; if (prop(o.t).k === 'light' && (o.hand !== weather) && !!o.m.userData.lit !== (weather === 'night')) propLight(o) } // 밤이 되면 저절로 켜진다
  }
  const seat = new Set(); for (const k in N.R) { // 앉아 있는 친구: 자리와 높이를 보고 알아본다
    const r = N.R[k]; if (r.d.m !== 0 || r.ro || !(r.d.y > .05) || !r.g.visible) continue; for (const id in LIVE) { const o = LIVE[id]; if (Math.abs(o.x - r.d.x) > 2 || Math.abs(o.z - r.d.z) > 2) continue; const s = seatsOf(o).find(s => { const [x, z] = at(o, s); return Math.hypot(x - r.d.x, z - r.d.z) < .25 }); if (!s) continue; r.k.pose = 'sit'; r.pt = .3; r.g.rotation.y = o.g.rotation.y; if (o.sway) { seat.add(id); o.sway.rotation.x = Math.sin(now * 2.5) * .6; v3.set(s[0], s[1] - o.sway.position.y, s[2]); o.sway.updateWorldMatrix(true, false); r.g.position.copy(o.sway.localToWorld(v3)) } break }
  }
  for (const id in LIVE) { const o = LIVE[id]; if (o.sway && PUT.sit?.o !== o && !seat.has(id) && o.sway.rotation.x) o.sway.rotation.x = Math.abs(o.sway.rotation.x) < .01 ? 0 : o.sway.rotation.x * (1 - dt * 2); if (o.m.userData.fan && o.g.visible) { o.fan = lerp(o.fan, 1, dt * .7); o.m.userData.fan.rotation.z -= dt * o.fan } if (o.pop) { o.pop = Math.max(0, o.pop - dt * 1.8); const k = 1 - o.pop; o.g.scale.setScalar(Math.max(.05, k * (1 + Math.sin(k * 3.14) * .3))); if (!o.pop) o.g.scale.setScalar(1) } }
}

/* ---------- 고르는 화면 ---------- */
const TABP = { out: '바깥', plant: '화분', seat: '의자', table: '식탁', light: '불', toy: '장난감', etc: '꾸미개' }, TABI = { out: 'swing', plant: 'plant', seat: 'chair', table: 'table', light: 'lamp', toy: 'bunnytoy', etc: 'conetree' }; let tab = 'out';
const tabOf = k => { const p = prop(k); return p.out ? 'out' : TABP[p.k] ? p.k : 'etc' };
function openPut(t) {
  if (PUT.hold) cancel(); if (typeof t === 'string') tab = t; const l = Object.keys(FURN).filter(k => putCan(k) && tabOf(k) === tab), got = k => !locked('f:' + k), n = mineN(), gi = k => GCRAFT.findIndex(c => c[0] === 'f:' + k), show = [...l.filter(got), ...l.filter(k => !got(k) && (gi(k) >= 0 || SHOP.some(s => s[0] === 'f:' + k)))];
  panel('마을에 놓기', `<div class="craft putp"><div class="gtabs">${Object.keys(TABP).map(k => `<button data-putt="${k}" aria-label="${TABP[k]}" aria-pressed="${k === tab}"><img alt="" src="${furnPic(TABI[k])}"></button>`).join('')}</div><div class="putn" data-noread><i style="width:${n / MINE * 100}%"></i><b>${n} / ${MINE}</b></div><div class="cards">${show.map(k => got(k) ? `<button data-putk="${k}" class="can">${lazyPic(k)}<b>${FURN[k][0]}</b></button>` : gi(k) >= 0 ? `<button data-gmk="${gi(k)}" class="far lock">${lazyPic(k)}<b>${FURN[k][0]}</b><u>${ico('hammer')}</u></button>` : `<button data-puts="1" class="far lock">${lazyPic(k)}<b>${FURN[k][0]}</b><u>${ico('star')}</u></button>`).join('')}</div></div>`, 'craftp'); lazyPics($('pbody')); if (typeof t !== 'string') say('마을에 무엇을 놓을까?');
}
// 뚝딱 만든 다음: 집에 놓을지 마을에 놓을지 고른다
function putAsk(k) { panel(FURN[k][0], `<div class="craft one putq"><img alt="" src="${furnPic(k)}"><div class="putw"><button data-putw="home" data-k="${k}" style="background:#ffe1dc">${ico('house')}<b>집에 놓기</b></button><button data-putw="town" data-k="${k}" style="background:#dff5d8">${ico('town')}<b>마을에 놓기</b></button></div></div>`, 'craftp'); say('어디에 놓을까?') }
$('pbody').addEventListener('click', e => {
  const d = e.target.closest('[data-putt],[data-putk],[data-puts],[data-putw]')?.dataset; if (!d) return; snd.tap(); if (d.putt) { openPut(d.putt); return say(TABP[d.putt] + '!') } if (d.puts) return openShop(); if (d.putk) { closePanel(true); return putStart(d.putk) }
  closePanel(true); if (d.putw === 'town') return putStart(d.k); const f = () => { startEdit(); edit && putNew(d.k, firstCol(d.k)) }; atMine() && H.p ? f() : hpHome(f);
});
BIG.put = ['마을에 놓기', '#dff5d8', () => makeFurn('flowerbox', FCOL[15]), () => openPut()];
ALL = readAllPut(raw('plc', {}));
Object.assign(PUT, { why: putWhy, live: LIVE, all: () => ALL, wait: () => WAIT }); // 검사 도구(tools/check)가 본다
share({ PUT, putTap, putCan });
})();
