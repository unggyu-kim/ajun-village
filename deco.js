// 집 꾸미기 화면: 가구를 끌어 놓고, 벽에 걸고, 크기를 바꾸고, 방을 늘리고, 2층을 만든다. 집의 모양과 저장은 house.js
let decoTab = 'item', HIST = []; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ showMarks, startEdit, endEdit, stash, deco, decoDown, decoMove, decoUp, decoStep, decoCam, hangArt, putNew, decoTurn, hangSlant, stairAt, stairGo });
const HY = 2.4; // EC: 보는 곳의 가운데. 바닥을 따라 가다가(z) 뒷벽에 닿으면 벽을 타고 올라간다(y). h: 벽걸이 칸에서 보는 높이, d: 거리, s: 옆벽을 볼 때 벽을 따라간 자리(z)
let EC = { x: 0, z: 0, d: 1, y: 0, h: HY }, CELL = [2, 0], marks = null, cellBox = null, paperBox = null, PF = 0, PS = null; // 벽지를 바를 벽. PF: 0 뒷벽, 1 앞벽, PS: 옆벽이면 { b, r, right }
const FPT = new Map(); let pinch = null, moved = 0;
Object.assign(IC, {
  size: '<path d="M7 41V25l16 16zM41 7v16L25 7z" fill="#ff8a3d"/><path d="M14 34L34 14" stroke="#ff8a3d" stroke-width="5"/>',
  copy: '<rect x="6" y="6" width="25" height="25" rx="6" fill="#bfe0ff"/><rect x="16" y="16" width="26" height="26" rx="6" fill="#58a6ff"/><path d="M29 22v14M22 29h14" stroke="#fff" stroke-width="4.500"/>',
  zoom: '<circle cx="21" cy="21" r="14" fill="#dff1ff" stroke="#5a6bd8" stroke-width="5"/><path d="M32 32l10 10" stroke="#5a6bd8" stroke-width="7"/><path d="M14 23l7-6 7 6v6H14z" fill="#ff7a59"/>',
  up: '<path d="M5 42V33h10v-8h10v-8h10V9h8v33z" fill="#c98f5e"/><path d="M8 22V8m-6 6l6-7 6 7" fill="none" stroke="#5ccf76" stroke-width="5"/>',
  down: '<path d="M5 42V9h8v8h10v8h10v8h10v9z" fill="#c98f5e"/><path d="M38 7v14m-6-6l6 7 6-7" fill="none" stroke="#58a6ff" stroke-width="5"/>',
  box: '<path d="M6 17h36v25H6z" fill="#d9a066"/><path d="M4 9h40v10H4z" fill="#b87c50"/><path d="M18 25h12v5H18z" fill="#fff3d6"/>',
  widen: '<path d="M14 14h20v20H14z" fill="#ffc52e"/><path d="M24 11V3M24 37v8M11 24H3M37 24h8M20 6l4-4 4 4M20 42l4 4 4-4M6 20l-4 4 4 4M42 20l4 4-4 4" fill="none" stroke="#5ccf76" stroke-width="4"/>'
});
const TOYF = t => ['teddy', 'dinotoy', 'rextoy', 'cartoy', 'robottoy', 'toybox', 'balloon', 'tent', 'drum', 'rocket', 'xmas', 'castle', 'aquarium', 'conetree'].includes(t) || /^nb/.test(t) || !!prop(t).toy;
const firstCol = k => prop(k).c ?? (k === 'teddy' || k === 'frame' ? 7 : k === 'wallclock' ? 0 : ['bed', 'sofa', 'fridge', 'window'].includes(k) ? 1 : Object.keys(FURN).indexOf(k) % 6);
const furnPic = (k, c = firstCol(k)) => thumb('f' + k + (c === firstCol(k) ? '' : 'c' + c), () => makeFurn(k, FCOL[c]));
// 가구 그림은 눈에 보이는 것부터 몇 장씩 그린다. 백 가지가 넘어도 화면이 멈칫하지 않는다
const PQ = [], pEye = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { pEye.unobserve(e.target); PQ.push(e.target) } }, { rootMargin: '160px' });
const lazyPic = k => `<img alt="" data-lz="${k}"${thumbs['f' + k] ? ` src="${thumbs['f' + k]}"` : ''}>`, lazyPics = box => { for (const i of box.querySelectorAll('[data-lz]:not([src])')) pEye.observe(i) };
setInterval(() => { for (let i = 0; i < 4 && PQ.length; i++) { const q = PQ.shift(); if (q.isConnected) q.src = furnPic(q.dataset.lz) } }, 40);
// 가구 칸: 모아 보는 단추 { 이름, 대표 그림 }
const SHELF = { mine: ['내 가구', 'toybox'], seat: ['의자', 'chair'], table: ['식탁', 'table'], bed: ['침대', 'bed'], light: ['불', 'lamp'], rug: ['깔개', 'rug'], plant: ['화분', 'plant'], etc: ['살림', 'cubeshelf'], out: ['바깥', 'swing'], pet: ['강아지', 'doghouse'] };
const shelfOf = k => { const p = prop(k); return HANG.has(k) ? 'hang' : TOYF(k) ? 'toy' : p.out ? 'out' : p.k in SHELF ? p.k : p.k === 'vase' ? 'plant' : 'etc' }, SHK = ['mine', 'cook', ...Object.keys(SHELF).slice(1)]; let shelf = 'mine';
// 아직 없는 가구를 얻는 법: 뚝딱 만들기, 별가게, 편지, 동물 이웃
const howGet = k => GCRAFT.some(c => c[0] === 'f:' + k) ? 'craft' : SHOP.some(s => s[0] === 'f:' + k) ? 'shop' : /^nb/.test(k) ? 'folk' : prop(k).from || 'mail', howPic = k => { const h = howGet(k); return h === 'gacha' ? `<img alt="" src="${thumb('capsule', capPic)}">` : h === 'egg' ? `<img alt="" src="${thumb('Begg2', BIG.egg2[2])}">` : h === 'shop' ? starTag(SHOP.find(s => s[0] === 'f:' + k)[4]) : ico(h === 'craft' ? 'hammer' : h === 'folk' ? 'gift' : 'mail') };
function furnList(t) {
  const all = Object.keys(FURN).filter(k => !FURN[k][3] && !(prop(k).rare && locked('f:' + k))), at = k => SHK.indexOf(shelfOf(k)), got = k => !locked('f:' + k); let l = all.filter(k => t === 'item' ? !['toy', 'hang'].includes(shelfOf(k)) : shelfOf(k) === t); if (t === 'item') l = shelf === 'mine' ? l.filter(got).sort((a, b) => at(a) - at(b)) : l.filter(k => shelfOf(k) === shelf);
  return (t === 'item' ? `<div class="fsh">${SHK.map(k => `<button data-sh="${k}" aria-label="${SHELF[k][0]}" aria-pressed="${k === shelf}"><img alt="" src="${furnPic(SHELF[k][1])}"></button>`).join('')}</div>` : '') + (t === 'item' && shelf === 'cook' ? kitSets(howPic) : '') + [...l.filter(got), ...l.filter(k => !got(k))].map(k => got(k) ? `<button data-k="${k}" aria-label="${FURN[k][0]}">${lazyPic(k)}<span>${FURN[k][0]}</span></button>` : `<button data-lk="${k}" class="lock" aria-label="${FURN[k][0]}">${lazyPic(k)}<i class="how">${howPic(k)}</i></button>`).join('');
}
function lockTap(k) {
  const h = howGet(k); snd.tap(); if (h === 'craft') return craftAsk(k); if (h === 'shop') { openShop(); return askBuy(SHOP.findIndex(s => s[0] === 'f:' + k)) } say(h === 'gacha' ? '뽑기 기계에서 이 장난감을 뽑으면 집에 놓을 수 있어!' : h === 'egg' ? '깜짝 알에서 이 장난감이 나오면 집에 놓을 수 있어!' : h === 'folk' ? '동물 이웃에게 선물을 주면 받을 수 있어!' : '착한 일을 하면 편지로 선물이 와!');
}
const small = () => innerHeight <= 500, fold = v => { document.body.classList.toggle('fold', !!v); $('d-fold').setAttribute('aria-label', v ? '아래 칸 펴기' : '아래 칸 접기') };
const two = () => H.p[1].some(Boolean), wide = p => p.every(d => !d || d === RMAX);

/* ---------- 열고 닫기, 되돌리기 ---------- */
function startEdit() {
  if (busy || !H.p || !H.mine || !lockFree()) return; lockOn(); JOY.end(); pid = null; drag = null; edit = 1; sel = null; swOn = true; HIST = []; P.act = null; P.tx = null; document.body.classList.add('edit'); EC = { x: P.x, z: P.z - 1.5, d: 1, y: 0, h: HY }; eTilt = 0; swOn = !small(); fold(0); hvReset(1); kid.g.visible = false; marks = grp(H.sc);
  const m = mat('#ffc52e', { emissive: '#ffc52e', emissiveIntensity: .6 }); cellBox = grp(H.sc); for (const s of [-1, 1]) { add(cellBox, rbox(RW - .1, .12, .16, .05), m, 0, .12, s * (RD / 2 - .12), { flat: 1 }); add(cellBox, rbox(.16, .12, RD - .1, .05), m, s * (RW / 2 - .12), .12, 0, { flat: 1 }) }
  paperBox = grp(cellBox); for (const s of [-1, 1]) add(paperBox, rbox(.2, 5.3, .12, .05), m, s * (RW / 2 - .2), 3.1, .08, { flat: 1 }); for (const y of [.6, 5.55]) add(paperBox, rbox(RW - .3, .2, .12, .05), m, 0, y, .08, { flat: 1 }); // 고른 벽의 테두리
  ecFit(); deco('item'); undoShow(); talk(load('roomhint', 0) ? '가구를 콕 누르고 끌어 봐!' : '가구를 콕 누르고 끌어 봐! 방 단추를 누르면 집이 넓어져!'); save('roomhint', 1)
}
function endEdit() { edit = null; askOff(); stDel = 0; lockOff(); WS = FS = null; let dn = 0; H.L.p.forEach((p, i) => { const a = wallArr(H.L.wl[i]), n = wallDoors(p, a); if (n) { H.L.wl[i] = wallStr(a); buildWalls(H, i); dn += n } }); if (dn) hangOff(); kid.g.visible = true; for (const g of HID) g.visible = true; HID.clear(); drag = null; pinch = null; FPT.clear(); pickItem(null); outHide(); H.sc.remove(marks, cellBox); cam.clearViewOffset(); lift = 0; document.body.classList.remove('edit', 'dragging', 'fold'); H.save(); storeys(); [P.x, P.z] = inHome(P.x, P.z); collide(.6); kid.g.position.set(P.x, 0, P.z); snd.yay(); cheer(); hud(); if (dn) talk('문이 없는 방에 문을 달아 줬어!') }
const mark0 = () => { HIST.push(JSON.stringify(H.data())); if (HIST.length > 40) HIST.shift(); undoShow() }, undoShow = () => $('e-undo').disabled = !HIST.length;
function undoDeco() { const s = HIST.pop(), x = $('decolist').scrollLeft; if (!s) return; pickItem(null); H.open(JSON.parse(s), 1); H.save(); undoShow(); snd.no(); ecFit(); deco(decoTab); $('decolist').scrollLeft = x }
$('e-undo').onclick = undoDeco; $('deco-ok').onclick = endEdit;
$('e-zoom').onclick = () => { snd.tap(); if (decoTab === 'out') return outFit(); EC.d > 1.3 ? (EC.d = 1, ecFit()) : whole() }; $('e-floor').onclick = () => { snd.tap(); toFloor(1 - H.fl) };
// 치울 수 없는 것: 계단, 은우, 꽃동산 액자. 방이 없어지면 남은 방으로 옮기고, 고른 채로 층 단추를 누르면 같이 간다
const STAY = t => ['stairs', 'stairdn', BABY, GFRAME].includes(t), stayMove = (o, fl) => { o.fl = fl; if (o.hang) { o.w = ''; o.r = 0; o.z = WALLZ } [o.x, o[o.hang ? 'y' : 'z']] = H.free(o.t, o.x, o.hang ? o.y : o.z, fl); H.put(o) };
function toFloor(fl) { const b = (sel?.t === BABY || sel?.t === GFRAME) && sel; if (b) { mark0(); stayMove(b, fl) } pickItem(null); H.go(fl); if (b) { [EC.x, EC.z] = [b.x, b.z]; H.save() } ecFit(); deco(decoTab); if (b) pickItem(b); say(b ? b.t === BABY ? '은우도 같이 왔어!' : '액자도 같이 왔어!' : H.fl ? '이층!' : '일층!') }
function whole() { EC.y = 0; EC.h = HY; const b = H.box[H.fl], w = b.x1 - b.x0, d = b.z1 - RZ0, a = cam.aspect; const A = homeYaw(), s = Math.abs(Math.sin(A)), c = Math.abs(Math.cos(A)), W = c * w + s * d, D = s * w + c * d; EC.x = (b.x0 + b.x1) / 2; EC.z = (RZ0 + b.z1) / 2 - (1 + d * .06) * Math.cos(A); EC.d = clamp(Math.max((W + 6) / (a < 1 ? 13.5 * a : 11 * a), (D + 11) / 12), 1, 5) }
// 화면 한 점이 집에서 얼마만 한지(per), 아래 판과 위 단추에 가리지 않는 곳의 반(up, dn). 벽 위쪽 끝과 방 앞쪽 끝까지 볼 수 있게 한다
const FREE = { f: .4, k: .98 }; // 아래 판의 높이, 거리. decoCam이 고쳐 적는다
/* 벽걸이 칸에서 마주 보는 벽. null이면 뒷벽. 각도 단추로 왼쪽, 현관 쪽, 오른쪽, 안쪽 벽을 차례로 본다 */
let WF = null, EH = 0, HA = 0; /* HA: 벽걸이 칸에서 지금 돌아가 있는 각. yaw()까지 둥글게 따라간다 */ const wyaw = () => ({ l: .95, r: -.95, f: Math.PI })[WF?.w] || 0, sideOn = () => !!WF && hangSide(WF.w), yaw = () => low() ? wyaw() + EH : homeYaw(); // EH: 벽걸이 칸에서 마주 본 벽을 비스듬히 본 각
function hangSlant() { return Math.abs(EH) > .15 }
// 돌리기 단추. 벽걸이 칸에서는 뒷벽, 왼쪽 벽, 현관 쪽 벽, 오른쪽 벽으로 한 바퀴 돈다. 걸 자리가 없는 벽은 건너뛴다
function decoTurn(s) { if (decoTab === 'out') { oRot -= s * Math.PI / 4; return snd.tap() } if (!low()) { turnHome(s); hideSel(); return ecFit() } const L = ['', 'l', 'f', 'r']; let i = Math.max(0, L.indexOf(WF?.w)), f; do { i = (i + s + 4) % 4; f = i ? nearWall(L[i]) : null } while (i && !f); snd.tap(); wallSee(f) }
// 두 손가락을 비틀거나 마우스 오른쪽 단추로 돌린다
function spinBy(d) { if (decoTab === 'out') return; if (low()) spinWall(d); else { viewTurn(HV.a + d, 1); hideSel() } ecFit() }
// 벽걸이 칸에서 손가락으로 돌리기: 벽을 비스듬히 보다가 더 돌리면 옆의 벽으로 넘어간다. 각은 이어지고 보는 곳만 바뀐다
function spinWall(d) {
  const e = EH + d, w = WF?.w || '', a = yawNear(wyaw() + e); let n = w; if (w === 'l' || w === 'r') { const m = w === 'l' ? a : -a; if (m < .5 && m > -1) n = ''; else if (m > Math.PI - .5 || m <= -1) n = 'f' } else if (w !== 'h' && Math.abs(e) > .6) n = (e > 0) === !w ? 'l' : 'r';
  const f = n && n !== w ? nearWall(n) : n ? WF : null; if (n === w || (n && !f)) { const k = sideOn() ? 1.7 : .6; EH = clamp(e, -k, k); return } wallSee(f); EH = yawNear(a - wyaw());
}
// 뒤로 돌아가 안 보이게 된 벽걸이는 고른 것을 푼다
function hideSel() { const a = HV.t; if (sel?.hang && (!sel.w && Math.cos(a) < .3 || sel.w === 'f' && Math.cos(a) > -.3)) pickItem(null) }
const nearWall = w => { if (w === 'f') return hangFront(H, H.fl, EC.x); const d = w === 'l' ? 1 : -1; return facesOf(H, H.fl).filter(f => f.w === w).sort((a, b) => (d * (EC.x - a.at) < 0) - (d * (EC.x - b.at) < 0) || Math.abs(a.at - EC.x) - Math.abs(b.at - EC.x) || a.s - b.s)[0] || null };
function wallSee(f) { WF = f; EH = 0; if (sideOn()) EC.s = (WF.s + WF.e) / 2; pickItem(null); ecFit(); say(WF ? { l: '왼쪽 벽!', r: '오른쪽 벽!', h: '안쪽 벽!', f: '현관 쪽 벽!' }[WF.w] : '앞쪽 벽!') }
function wallTurn() {
  const l = facesOf(H, H.fl), L = [null, nearWall('l') || undefined, nearWall('f') || undefined, nearWall('r') || undefined, ...[...new Set(l.filter(f => f.w === 'h').map(f => f.at))].map(z => l.filter(f => f.w === 'h' && f.at === z).sort((a, b) => Math.abs(a.s + a.e - 2 * EC.x) - Math.abs(b.s + b.e - 2 * EC.x))[0])].filter(f => f !== undefined);
  const key = f => f ? f.w + f.at : '', i = L.findIndex(f => key(f) === key(WF)); wallSee(L[(i + 1) % L.length]);
}
// 벽걸이 칸에서 보는 벽을 가리는 벽은 낮춘다
function hangLow(g) { const { x, z } = g.position; const w = WF?.w; if (!g.userData.v) return w === 'f' ? z < WF.at - .3 : sideOn() && Math.cos(yaw()) < 0 ? z < EC.s - .3 : z > (w === 'h' ? WF.at : sideOn() ? EC.s : RZ0) + .3; return w === 'l' ? x > WF.at + .4 : w === 'r' ? x < WF.at - .4 : hangSlant() && !g.userData.dir && (x - EC.x) * EH * (w === 'f' ? -1 : 1) > 0 }
const hangOff = () => hangCheck(o => STAY(o.t) ? stayMove(o, o.fl) : stash(o));
const low = () => decoTab === 'hang', pitch = () => low() ? wyaw() ? .42 : .28 : ePitch() || .731, dist = () => (low() ? 17.6 : 19.5) * EC.d * (cam.aspect < 1 ? 1.7 : 1) * FREE.k;
function area() { const h = gl.clientHeight, per = .65 * dist() / h, half = h * (1 - FREE.f) / 2, bar = $('editbar').offsetTop + $('editbar').offsetHeight; return { per, mid: half, up: (half - bar) * per, dn: half * per } }
function ecFit() {
  const b = H.box[H.fl], p = pitch(), s = Math.sin(p), c = Math.cos(p), a = area(); EC.x = clamp(EC.x, b.x0 + 1, b.x1 - 1); if (low() && WF?.w === 'f') WF = nearWall('f'); else if (low() && WF) { const k = hangSide(WF.w) ? 's' : 'x'; EC[k] = clamp(EC[k], WF.s + .6, WF.e - .6) } EC.h = clamp(EC.h, Math.min(HY, a.dn / c - .5), Math.max(HY, 6.1 - a.up / c)); if (low()) return;
  if (Math.abs(yawNear(yaw())) > .01) return ecTurned(b, a, c);
  const lo = Math.min(3 * s, a.up - 6.1 * c), u = clamp(ecU(), lo, Math.max(lo, (b.z1 - 3 - RZ0) * s, (b.z1 + .6 - RZ0) * s - a.dn)); ecSet(u);
}
// 바닥과 벽을 이어진 하나의 길로 보고 그 위의 자리를 수 하나로 나타낸다. 0보다 크면 바닥, 작으면 벽
const ecU = () => EC.y > 0 ? -EC.y * Math.cos(pitch()) : (EC.z - RZ0) * Math.sin(pitch()), ecSet = u => { EC.y = Math.max(0, -u / Math.cos(pitch())); EC.z = RZ0 + Math.max(0, u / Math.sin(pitch())) };
// 돌려서 볼 때: 바닥에서는 방 안, 먼 벽에 닿은 다음에는 벽을 타고 위로(y) 간다
const ecTurned = (b, a, c) => { EC.x = clamp(EC.x, b.x0 + 1, b.x1 - 1); EC.z = clamp(EC.z, RZ0 + 1, b.z1 - 1); EC.y = clamp(EC.y, 0, Math.max(0, 6.1 - a.up / c)) };
function panTurned(dx, dy) { const A = yaw(), s = Math.sin(A), c = Math.cos(A), p = pitch(); EC.x += dx * c; EC.z -= dx * s; if (dy > 0 && EC.y > 0) { const u = Math.min(EC.y, dy / Math.cos(p)); EC.y -= u; dy -= u * Math.cos(p) } const d = dy / Math.sin(p); EC.x += d * s; EC.z += d * c; if (dy < 0) { const b = H.box[H.fl], X = clamp(EC.x, b.x0 + 1, b.x1 - 1), Z = clamp(EC.z, RZ0 + 1, b.z1 - 1), over = (X - EC.x) * s + (Z - EC.z) * c; if (over > 0) EC.y += over * Math.tan(p) } ecFit() }
function pan(dx, dy) { if (!low() && Math.abs(yawNear(yaw())) > .01) return panTurned(dx, dy); if (low() && sideOn()) EC.s -= dx / Math.sin(yaw()); else EC.x += dx / (low() ? Math.cos(yaw()) : 1); if (low()) EC.h -= dy / Math.cos(pitch()); else ecSet(ecU() + dy); ecFit() }

/* ---------- 고른 가구 ---------- */
const box3 = new T.Box3();
function selRing() { if (!sel) return; if (!sel.rad) { box3.setFromObject(sel.g); box3.getSize(v3) } H.sel.scale.setScalar(Math.max(.9, sel.rad || Math.min(v3.x, v3.z) / 2)); H.sel.renderOrder = 9; H.sel.material.depthTest = false; H.sel.material.transparent = true; H.sel.rotation.y = sel.hang ? sel.r : 0; sel.hang ? (H.sel.position.set(sel.x + Math.sin(sel.r) * .44, sel.y, sel.z + Math.cos(sel.r) * .44), H.sel.rotation.x = 0) : (H.sel.position.set(sel.x, .15 + sel.y, sel.z), H.sel.rotation.x = Math.PI / 2) }
function pickItem(o) { if (o !== sel) SP = 0; sel = o; H.sel.visible = !!o; selRing(); $('itemtools').hidden = !o; if (!o) return swShow(); const st = STAY(o.t); $('i-turn').hidden = o.hang; $('i-color').hidden = !canColor(o.t); swShow(); $('i-del').hidden = $('i-copy').hidden = st; $('i-size').hidden = st && o.t !== GFRAME }
// 치운 가구는 색과 크기 그대로 창고에 들어간다. 예순 가지가 넘으면 가장 오래된 것부터 비운다
function stash(o) { const l = H.L.st, i = l.findIndex(q => q[0] === o.t && q[1] === o.c && q[2] === o.s && (q[4] || 0) === o.c2), e = i < 0 ? [o.t, o.c, o.s, 0, ...(o.c2 ? [o.c2] : [])] : l.splice(i, 1)[0]; e[3] = Math.min(99, e[3] + 1); l.unshift(e); l.length = Math.min(l.length, STMAX2); vaseBack(o); if (o.t === 'trainset') railTidy(o); H.del(o) }
const carry = o => H.all.filter(q => q.on === o); // 위에 올려 둔 것은 함께 움직인다
const act0 = f => () => { if (!sel) return; mark0(); f(sel); H.settle(); selRing(); H.save() };
$('i-turn').onclick = act0(o => { const l = carry(o).map(q => [q, q.x - o.x, q.z - o.z]), a = prop(o.t).fit ? Math.PI / 2 : Math.PI / 4; o.r = (o.r + a) % (Math.PI * 2); for (const [q, x, z] of l) { q.x = o.x + x * Math.cos(a) + z * Math.sin(a); q.z = o.z - x * Math.sin(a) + z * Math.cos(a); q.r = (q.r + a) % (Math.PI * 2) } snd.tap() });
// 색 고르기: 가구를 고르면 물감이 줄지어 나오고, 누르면 그 색이 된다. 제 색이 있는 가구는 첫 칸이 원래 색이다
let swOn = true, SP = 0; // SP: 지금 칠하는 곳. 0 첫째, 1 둘째(models.js의 part2), 2 셋째(props.js의 c3)
const sp2 = o => SP > 1 ? o.c2 / 100 | 0 : o.c2 % 100, sp2Set = (o, v) => o.c2 = SP > 1 ? o.c2 % 100 + v * 100 : o.c2 - o.c2 % 100 + v;
const partName = (t, i) => { const p = prop(t); return p.k === 'bed' ? i > 1 ? '베개' : (p.qc ? !i : i) ? '침대' : '이불' : i ? '저쪽 색' : '이쪽 색' }, partPic = (o, i) => thumb(`p${i}${o.t}c${o.c}d${o.c2}`, () => paint(o.t, FCOL[o.c], FCOL[o.c2 % 100 - 1] || 0, i + 1, FCOL[(o.c2 / 100 | 0) - 1] || 0));
function swShow() {
  const o = sel, b = $('swatch'), on = !!o && swOn && canColor(o.t); b.hidden = !on; $('i-color').setAttribute('aria-pressed', on); if (!on) return; const own = ownCol(o.t), two = part2(o.t), n3 = prop(o.t).c3 ? [0, 1, 2] : [0, 1]; if (SP >= n3.length) SP = 0; const tabs = two ? `<div class="swp">${n3.map(i => `<button data-sp="${i}" aria-label="${partName(o.t, i)}" aria-pressed="${SP === i}"><img alt="" src="${partPic(o, i)}"></button>`).join('')}</div>` : '';
  if (two && SP) return void (b.innerHTML = tabs + `<button data-sw="-1" class="own" aria-label="원래 색" aria-pressed="${!sp2(o)}"><img alt="" src="${furnPic(o.t)}"></button>` + SWORD.map(i => `<button data-sw="${i}" aria-label="색" aria-pressed="${sp2(o) === i + 1}" style="--c:${FCOL[i]}"></button>`).join(''));
  b.innerHTML = tabs + (own ? `<button data-sw="${firstCol(o.t)}" class="own" aria-label="원래 색" aria-pressed="${o.c < 8}"><img alt="" src="${furnPic(o.t)}"></button>` : '') + SWORD.filter(i => !own || i > 7).map(i => `<button data-sw="${i}" aria-label="색" aria-pressed="${o.c === i}" style="--c:${FCOL[i]}"></button>`).join('');
}
const SWORD = [8, 0, 9, 2, 10, 3, 11, 12, 13, 1, 14, 4, 15, 16, 5, 17, 6, 18, 7, 19];
$('swatch').onclick = e => { const p = e.target.closest('[data-sp]')?.dataset.sp; if (p != null && sel) { SP = +p; snd.tap(); swShow(); return say(prop(sel.t).k === 'bed' ? partName(sel.t, SP) + '!' : '여기는 무슨 색이 좋을까?') } const i = e.target.closest('[data-sw]')?.dataset.sw; if (i == null || !sel) return; act0(p => { for (const o of kitMates(p)) { if (SP) sp2Set(o, +i + 1); else o.c = +i; H.make(o); o.hop = 1; burst(H.sc, o.x, o.y + 1.5, o.z + .4, [FCOL[+i] || '#ffd93b', '#fff'], 14, 3) } snd.star() })(); swShow() };
$('i-color').onclick = () => { if (!sel) return; swOn = !swOn; snd.tap(); swShow(); if (swOn) say('어떤 색이 좋을까?') };
$('i-size').onclick = act0(o => { o.s = (o.s + 1) % SIZE.length; H.make(o); tone(...[[700, 500], [500, 620], [320, 480]][o.s], 0, .16, 'triangle', .2); say(['작게!', '보통!', '크게!'][o.s]) });
$('i-del').onclick = () => { if (!sel) return; mark0(); burst(H.sc, sel.x, sel.y + 1.5, sel.z, ['#fff', '#cfd3df']); stash(sel); pickItem(null); snd.no(); say('창고에 넣었어!'); H.save() };
$('i-copy').onclick = () => sel && putNew(sel.t, sel.c, sel.s, sel.r, sel.x, sel.hang ? sel.y : sel.z, sel.c2);
function putNew(t, c, s = 1, r = 0, x = EC.x, z = HANG.has(t) ? 3.6 : EC.z, c2 = 0) {
  if (H.items.length >= ITEMMAX) { snd.no(); talk('집이 꽉 찼어! 하나를 치워 볼까?'); return null } const fw = HANG.has(t) && !low() && !sel?.w && Math.cos(HV.t) < -.3 ? nearWall('f') : null; /* 뒤에서 보고 있으면 보이는 현관 쪽 벽에 건다 */ if (HANG.has(t) && !low() && !fw && sel?.w !== 'f' && Math.cos(HV.t) < .3) viewTurn(0); /* 뒷벽에 거는데 옆에서 보고 있으면 앞으로 돌아온다 */ mark0(); const f = HANG.has(t) && (low() ? WF : sel?.w ? faceAt(facesOf(H, H.fl), sel.w, sel.x, sel.z) : fw), sd = f?.w; let a, b, d = '', fit = null; if (sd) { const q = hangPlace(f, t, low() ? hangSide(sd) ? EC.s : x : sel?.w ? hangAlong(sel) : EC.x, z), v = { hang: true, x: 0, z: 0, rad: FURN[t][1] }; hangSet(v, f, ...q); a = v.x; b = v.y; d = hangStr(v) } else { fit = kitPut(t, s, x, z); [a, b] = fit || H.free(t, x, z) } const o = H.add([t, a, b, fit ? fit[2] : r, c, s, H.fl, c2, ...(d ? [d] : [])]); H.settle(); o.hop = 1; snd.star(); pickItem(o); const near = EC.d < .8 ? 1 : .7; if (low() && hangSide(sd)) EC.s = lerp(EC.s, o.z, near); else EC.x = lerp(EC.x, a, near); if (!o.hang) { EC.y = 0; EC.z = lerp(EC.z, b, near) } else if (low()) EC.h = lerp(EC.h, b, near); ecFit(); say(FURN[t][0]); H.save(); return o
}

/* ---------- 창고에서 아주 지우기 ---------- */
// 지우기를 켜고 물건을 누르면 한 번 물어본다. 없어지는 것은 창고에 든 것뿐이고, 산 것과 받은 것(S.own)은 그대로라서 가구 칸에서 다시 놓을 수 있다
let stDel = 0; const askOff = () => $('stask')?.remove();
const stDraw = () => { const x = $('decolist').scrollLeft; if (!H.L.st.length) stDel = 0; deco('store'); $('decolist').scrollLeft = x };
function stAsk(i) {
  const e = H.L.st[i]; if (!e) return; const [k, c, , n, c2] = e; askOff(); snd.tap(); const b = document.createElement('div'); b.id = 'stask'; b.className = 'ask';
  b.innerHTML = `<div><img alt="" src="${thumb('f' + k + 'c' + c + (c2 ? 'd' + c2 : ''), () => furnOf(k, c, c2))}"><b>정말 지울까?</b><small>${FURN[k][3] || locked('f:' + k) ? '다시 얻어야 놓을 수 있어요' : '가구는 나중에 다시 놓을 수 있어요'}</small><div class="askrow"><button id="sd-x" aria-label="안 지우기">${ico('x')}</button>${n > 1 ? `<button data-sdn="1" aria-label="하나만 지우기">하나만 지우기</button><button data-sdn="99" aria-label="모두 지우기">모두 지우기</button>` : '<button data-sdn="1">지우기</button>'}</div></div>`;
  b.onclick = q => { const t = q.target.closest('button'); if (!t) return; askOff(); const j = H.L.st.indexOf(e); if (!t.dataset.sdn || !edit || j < 0) return snd.tap(); mark0(); e[3] -= +t.dataset.sdn; if (e[3] < 1) H.L.st.splice(j, 1); H.save(); snd.no(); stDraw(); say('지웠어! 되돌리기를 누르면 다시 생겨!') };
  document.body.append(b); say('정말 지울까?');
}

/* ---------- 아래 판 ---------- */
const cellAt = (x, z) => { const p = H.p[H.fl]; let b = null, bd = 1e9; p.forEach((n, c) => { for (let r = 0; r < n; r++) { const d = Math.hypot(Math.max(0, Math.abs(x - colX(c)) - RW / 2), Math.max(0, Math.abs(z - rowZ(r)) - RD / 2)) * 9 + Math.hypot(x - colX(c), z - rowZ(r)) * .01; if (d < bd) { bd = d; b = [c, r] } } }); return b };
function deco(t) {
  const far = q => q === 'room' || q === 'build' || q === 'floor'; if (far(t) && !far(decoTab)) whole(); else if (!far(t) && far(decoTab)) EC.d = 1; if (t === 'hang' && decoTab !== t) { EC.h = 9; WF = null; EH = 0; const q = Math.sin(homeYaw()); if (Math.abs(q) > .6) { WF = nearWall(q > 0 ? 'l' : 'r'); if (WF) EC.s = (WF.s + WF.e) / 2 } else if (Math.cos(homeYaw()) < 0) WF = nearWall('f') } else if (t !== 'hang' && decoTab === 'hang') EC.y = 0; decoTab = t; pickItem(null); for (const b of $('decotabs').children) b.setAttribute('aria-pressed', b.dataset.t === t); const box = $('decolist'); document.body.dataset.deco = t; t === 'out' ? outShow() : outHide(); $('e-floor').hidden = !two() || t === 'out'; $('e-floor').innerHTML = ico(H.fl ? 'down' : 'up') + `<b>${H.fl + 1}층</b>`;
  if (['item', 'toy', 'hang'].includes(t)) { box.innerHTML = furnList(t); lazyPics(box) }
  else if (t === 'out') box.innerHTML = outList();
  else if (t === 'build') { if (WT === 4 && H.fl) WT = 1; box.innerHTML = wallList() } // 현관은 일층에만
  else if (t === 'store') box.innerHTML = H.L.st.length ? `<button data-sd aria-pressed="${!!stDel}">${ico('trash')}<span>지우기</span></button>` + H.L.st.map(([k, c, s, n, c2], i) => `<button data-st="${i}" aria-label="${FURN[k][0]}">${stDel ? `<u>${ico('x')}</u>` : ''}<img alt="" style="scale:${[.75, .9, 1.05][s]}" src="${thumb('f' + k + 'c' + c + (c2 ? 'd' + c2 : ''), () => furnOf(k, c, c2))}"><span>${FURN[k][0]}</span>${n > 1 ? `<em>${n}</em>` : ''}</button>`).join('') : `<p>${ico('box')} 가구를 치우면 여기에 들어와요</p>`;
  else if (t === 'room') box.innerHTML = `<button data-rm="wide" ${wide(H.p[H.fl]) ? 'disabled' : ''}>${ico('widen')}<span>한꺼번에 넓히기</span></button><button data-rm="up">${ico(H.fl ? 'down' : 'up')}<span>${two() ? H.fl ? '1층 가기' : '2층 가기' : '2층 만들기'}</span></button><p><b class="k1">+</b> 방 만들기 <b class="k2">−</b> 방 치우기</p>`;
  else if (t === 'floor') box.innerHTML = floorList();
  else if (t === 'wall') box.innerHTML = bathJump() + WALLS.map((w, i) => `<button data-i="${i}" aria-label="벽지 ${i + 1}"><i style="background-image:url(${thumbs[t + i] ??= wallTex(w).image.toDataURL('image/jpeg', .7)})"></i></button>`).join('');
  box.scrollLeft = 0; if (!far(t) && t !== 'out') ecFit(); CELL = cellAt(EC.x, EC.z); PS = null; showMarks();
}
$('decotabs').onclick = e => { const t = e.target.closest('[data-t]')?.dataset.t; if (!t) return; stDel = 0; snd.tap(); fold(0); deco(t); say(t === 'room' ? '초록색 더하기를 누르면 방이 생겨!' : t === 'hang' ? '벽에 걸어 보자!' : t === 'wall' ? '바꿀 벽을 누르고 골라 봐!' : t === 'floor' ? FHINT[FM] : t === 'build' ? WHINT[WT] : t === 'toy' ? '장난감!' : t === 'out' ? '집 바깥을 예쁘게 꾸며 보자!' : t === 'store' ? H.L.st.length ? '무엇을 꺼낼까?' : '창고가 비었어!' : '가구!') };
$('d-fold').onclick = () => { snd.tap(); fold(!document.body.classList.contains('fold')) };
$('decolist').onclick = e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!b) return; if (d.bath) return bathGo(+d.bath); if (d.oc != null || d.ov != null) return outTap(d); if (d.wt != null) return wallPick(+d.wt); if (d.dc != null) return doorPick(+d.dc); if (d.dp != null) return doorPart(+d.dp); if (decoTab === 'floor') return floorPick(d); if (d.sd != null) { stDel = 1 - stDel; snd.tap(); stDraw(); return say(stDel ? '무엇을 지울까?' : '무엇을 꺼낼까?') } if (d.st != null && stDel) return stAsk(+d.st); if (d.st != null) { const [k, c, s, , c2] = H.L.st[+d.st]; if (putNew(k, c, s, 0, undefined, undefined, c2)) { const e = H.L.st[+d.st]; --e[3] || H.L.st.splice(+d.st, 1); H.save(); const x = $('decolist').scrollLeft, o = sel; deco('store'); pickItem(o); $('decolist').scrollLeft = x } return } if (d.sh) { shelf = d.sh; snd.tap(); deco('item'); return say(SHELF[shelf][0] + '!') } if (d.ks) { pickItem(null); const p = kitSet(d.ks); if (p) { [EC.x, EC.z] = p; EC.y = 0; EC.d = 1.15; ecFit() } return } if (d.lk) return lockTap(d.lk); if (d.k) return putNew(d.k, firstCol(d.k)); if (d.rm === 'wide') return widen(); if (d.rm === 'up') return two() ? toFloor(1 - H.fl) : makeUp();
  mark0(); const f = paperSide(); if (PS) H.L.ws[H.fl][PS.b * 3 + PS.r] = +d.i + 1; else H.L[f ? 'wf' : 'w'][H.fl * 4 + CELL[0]] = +d.i; H.build(); snd.star(); H.save();
};

/* ---------- 벽지: 방마다 앞벽, 뒷벽, 왼쪽과 오른쪽 바깥벽을 따로 바른다 ----------
   집을 돌리면 카메라 쪽 벽은 숨는다(walls.js의 wallStep). 한쪽만 보이면 보이는 벽, 옆에서 봐서 둘 다 보이면 마지막에 누른 벽에 바른다. 옆벽은 누른 동안만 고르고, 카메라가 넘어가서 낮아지면 놓는다 */
const papers = () => H.trim[H.fl].filter(t => t.g.visible);
const sideWalls = () => H.wallG[H.fl].children.filter(g => g.userData.dir && !g.userData.low && g.scale.y > .7), sideOf = (g, z) => { const [b, t, n] = g.userData.edge.slice(1).split('.').map(Number); return { b, r: clamp(Math.floor((z - RZ0) / TD), t, t + n - 1) / 3 | 0, right: g.userData.dir > 0 } };
function paperSide() { if (PS && !sideWalls().some(g => { const s = sideOf(g, rowZ(PS.r)); return s.b === PS.b && s.right === PS.right && Math.abs(g.position.z - rowZ(PS.r)) < g.userData.half + RD / 2 })) PS = null; const l = papers().filter(t => t.c === CELL[0]); if (l.length === 1) PF = l[0].f ? 1 : 0; return PF }
function paperHit() { const l = papers(), s = sideWalls(), h = ray.intersectObjects([...l.map(t => t.g), ...s], true)[0]; for (let q = h?.object; q; q = q.parent) { const t = l.find(t => t.g === q); if (t) return t; if (s.includes(q)) return { side: sideOf(q, h.point.z) } } }
function paperShow() { if (decoTab !== 'wall') return; const f = paperSide(); paperBox.scale.x = PS ? RD / RW : 1; if (PS) { paperBox.position.set((PS.right ? 1 : -1) * (RW / 2 - .06), 0, 0); paperBox.rotation.y = (PS.right ? -1 : 1) * Math.PI / 2; return } paperBox.position.x = 0; paperBox.position.z = (f ? RZ0 + RD * H.p[H.fl][CELL[0]] - .05 : -3.9) - cellBox.position.z; paperBox.rotation.y = f ? Math.PI : 0 }

/* ---------- 방 늘리기와 2층 ---------- */
const canAdd = (p, c, r) => r < RMAX && p[c] === r && (r > 0 || p[c - 1] > 0 || p[c + 1] > 0), canCut = (p, c, r) => p[c] === r + 1 && (r > 0 || (runOk(p.map((d, i) => i === c ? 0 : d)) && (H.fl > 0 || p.filter(Boolean).length > 1)));
function showMarks() {
  if (!marks) return; marks.clear(); cellBox.visible = decoTab === 'wall'; cellBox.position.set(colX(CELL[0]), 0, rowZ(CELL[1])); paperShow(); if (decoTab === 'build' && WT === 4) entryMarks(marks); else if (decoTab === 'build' || decoTab === 'floor') wallGrid(marks, decoTab === 'floor'); if (decoTab !== 'room') return; const p = H.p[H.fl];
  const plus = (g, c, w = 1) => { add(g, rbox(2 * w, .22, .55 * w, .1), c, 0, 0, 0, { flat: 1 }); return g };
  for (let c = 0; c < 4; c++) for (let r = 0; r < RMAX; r++) {
    if (canAdd(p, c, r)) { const g = grp(marks, colX(c), 0, rowZ(r)); g.userData.mark = { k: 'add', c, r }; add(g, rbox(RW - .5, .14, RD - .5, .07), mat('#5ccf76', { transparent: true, opacity: .45 }), 0, .02, 0, { flat: 1 }); const q = grp(g, 0, .3, 0); add(q, cyl(1.7, 1.7, .2, 40), '#3fae67', 0, -.05, 0, { flat: 1 }); plus(q, W); plus(grp(q), W).rotation.y = Math.PI / 2; g.userData.q = q }
    if (canCut(p, c, r)) { const g = grp(marks, colX(c) + 3.1, .35, rowZ(r) + 2.9); g.userData.mark = { k: 'cut', c, r }; add(g, cyl(1.05, 1.05, .25, 32), '#ff5a48', 0, 0, 0, { flat: 1 }); plus(grp(g, 0, .15, 0), W, .62) }
  }
}
// 방 모양을 바꾼 다음: 다시 그리고, 없어진 방의 가구는 치우고, 계단은 남은 방으로 옮긴다
function reshape(p, fl = H.fl) {
  H.L.p[fl] = p; const onP = o => { if (o.w) return true; const c = clamp(Math.floor((o.x - RX0) / RW), 0, 3); return o.hang ? p[c] > 0 : o.z < RZ0 + RD * p[c] }; H.build(); for (const o of H.all.filter(o => o.fl === fl && !onP(o))) STAY(o.t) ? stayMove(o, fl) : stash(o); hangOff(); H.settle();
}
function done(t) { H.go(H.fl); H.save(); storeys(); snd.yay(); talk(t); deco('room') }
const newWin = (c, fl) => H.add(['window', colX(c), 4.4, 0, 1 + c, 1, fl]);
function addRoom(c, r, fl = H.fl) { const p = [...H.p[fl]], near = p[c - 1] > 0 ? c - 1 : c + 1; p[c] = r + 1; if (!r && H.L.fw) H.L.fw &= ~(1 << fl * 4 + c); floorPlain(H.L, fl, c, r); if (r) H.L.f[fl * 12 + r * 4 + c] = H.L.f[fl * 12 + (r - 1) * 4 + c]; else if (p[near]) { for (const k of ['w', 'wf']) H.L[k][fl * 4 + c] = H.L[k][fl * 4 + near]; H.L.f[fl * 12 + c] = H.L.f[fl * 12 + near] } reshape(p, fl); if (!r) newWin(c, fl) }
function useMark(m) {
  mark0(); const p = H.p[H.fl]; if (m.k === 'add') { addRoom(m.c, m.r); burst(H.sc, colX(m.c), 2, rowZ(m.r), undefined, 30, 7); return done('방이 생겼다! 집이 넓어졌어!') }
  const q = [...p]; q[m.c]--; burst(H.sc, colX(m.c), 1, rowZ(m.r), ['#fff', '#cfd3df'], 26, 5); if (!q.some(Boolean)) { H.fl = 0; H.L.p[1] = q; for (const o of H.all.filter(o => o.fl || o.t === 'stairs')) o.t.startsWith('stair') ? H.del(o) : STAY(o.t) || stash(o); H.build(); H.all.filter(o => STAY(o.t) && o.fl).forEach(o => stayMove(o, 0)) } else reshape(q); done('방을 치웠어! 되돌리기를 누르면 다시 생겨!'); whole();
}
function widen() { if (wide(H.p[H.fl])) return; mark0(); H.p[H.fl].forEach((d, c) => d && d < RMAX && addRoom(c, d)); for (let i = 0; i < 4; i++) setTimeout(() => edit && burst(H.sc, rnd(-9, 9), 3, rnd(0, 8), undefined, 24, 6), i * 200); done('우와! 집이 아주 넓어졌어!'); whole() }
function makeUp() { // 계단을 놓을 자리 위에 방 두 칸을 만든다
  mark0(); const [x, z] = H.free('stairs', EC.x, .8, 0), p = [0, 0, 0, 0], c = clamp(Math.floor((x - RX0) / RW), 0, 3), n = H.p[0][c + 1] ? c + 1 : H.p[0][c - 1] ? c - 1 : c; p[c] = p[n] = 1; for (const i of [c, n]) { H.L.w[4 + i] = H.L.wf[4 + i] = 5; H.L.f[12 + i] = 1; floorPlain(H.L, 1, i, 0) } H.L.p[1] = p; H.build(); H.add(['stairs', x, z, 0, 2, 1, 0]); for (const i of new Set([c, n])) newWin(i, 1); const d = H.free('stairdn', x, 1, 1); H.add(['stairdn', ...d, 0, 2, 1, 1]); H.settle(); H.fl = 1; done('이층이 생겼다! 계단으로 오르락내리락해 보자!'); whole();
}

/* ---------- 손가락: 끌어서 놓기, 화면 밀기, 두 손가락으로 크게 작게 ---------- */
const wallPlane = new T.Plane(new T.Vector3(0, 0, 1), -WALLZ), upPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
const spotAt = o => { ray.setFromCamera(ptr, cam); upPlane.constant = -(o.hang ? 0 : drag?.y ?? o.y); const g = ray.ray.intersectPlane(o.hang ? wallPlane : upPlane, v3); return g ? [g.x, o.hang ? g.y : g.z] : null };
// 고른 가구를 눌렀는지: 다른 것에 가려 있어도 되고, 작은 것은 손가락만 하게 넉넉히 본다
const px = new T.Vector3(); let hinted = 0; const HID = new Set();
function rectOf(o) { box3.setFromObject(o.m); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < 8; i++) { px.set(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z).project(cam); const x = (px.x + 1) / 2 * gl.clientWidth, y = (1 - px.y) / 2 * gl.clientHeight; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) } return [a, b, c, d] }
const offRect = ([a, b, c, d], x, y) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d)), ptrPx = () => [(ptr.x + 1) / 2 * gl.clientWidth, (1 - ptr.y) / 2 * gl.clientHeight];
const padOf = r => Math.max(6, (64 - Math.min(r[2] - r[0], r[3] - r[1])) / 2);
function onSel() { if (!sel) return false; ray.setFromCamera(ptr, cam); if (ray.intersectObject(sel.g, true)[0]) return true; const r = rectOf(sel); return Math.min(r[2] - r[0], r[3] - r[1]) < 90 && offRect(r, ...ptrPx()) < padOf(r) }
// 콕 누른 가구. 빈 바닥이나 깔개를 눌렀는데 바로 옆에 작은 것이 있으면 그것을 고른다
function tapItem() {
  const o = find(H.items.filter(i => i.g.visible).map(i => i.g), 'item'); if (o && o.rad) return o; let b = null, bd = 22; for (const q of H.items) { if (!q.rad || !q.g.visible) continue; const r = rectOf(q); if (Math.min(r[2] - r[0], r[3] - r[1]) > 60) continue; const d = offRect(r, ...ptrPx()); if (d < bd) { bd = d; b = q } } return b || o;
}
function decoDown(e) {
  if (busy) return; if (e.isPrimary && FPT.size) { FPT.clear(); pinch = null; pid = null; dropItem(); drag = null } // 손을 뗀 것을 기기가 알려 주지 않은 손가락은 잊는다
  FPT.set(e.pointerId, [e.clientX, e.clientY]); try { gl.setPointerCapture(e.pointerId) } catch { } if (e.pointerType === 'mouse' && e.button === 2 && FPT.size === 1 && decoTab !== 'out') { pid = e.pointerId; drag = { spin: e.clientX }; return }
  if (FPT.size === 2) { dropItem(now - (drag?.t ?? 0) < .45); wallUp(); floorUp(); drag = null; pid = null; pinch = mids(); return } if (FPT.size > 2) return; pid = e.pointerId; moved = 0; ptr.copy(xy(e));
  if (decoTab === 'build') { drag = { wall: 1 }; return wallDown() } if (decoTab === 'floor') { drag = { floor: 1 }; return floorDown() }
  if (decoTab === 'out') { drag = { rot: e.clientX, r: oRot, y: e.clientY }; return }
  const at = [e.clientX, e.clientY]; drag = { at, pan: at, m: decoTab === 'room' ? find(marks.children, 'mark') : null }; if (!['wall', 'room'].includes(decoTab)) { drag.tap = tapItem(); if (onSel()) drag.o = sel }
}
const mids = () => { const [a, b] = [...FPT.values()]; return { s: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r: Math.atan2(b[1] - a[1], b[0] - a[0]), w: 0, tw: 0, f: [[...a], [...b]] } };
// 고른 가구를 손가락만큼 끌었을 때부터 들린다
function liftItem(e) {
  const o = drag.o, g = o.hang ? null : spotAt(o), v = o.hang ? o.y : o.z; moved = 1; if (o.hang) { ray.setFromCamera(ptr, cam); const h = hangHit(ray.ray, drag.f = o.w ? faceAt(facesOf(H, H.fl), o.w, o.x, o.z) : facesOf(H, H.fl).find(f => !f.w)); if (h && h.f.w === drag.f?.w && h.f.at === drag.f.at) { drag.da = hangAlong(o) - h.v; drag.dy = o.y - h.y } } Object.assign(drag, { y: o.y, t: now, dx: g ? o.x - g[0] : 0, dz: g ? v - g[1] : 0, p: [ptr.x, ptr.y], was: JSON.stringify(H.data()), from: [o.x, v, o.z, o.w, o.r], kids: carry(o).map(q => [q, q.x - o.x, q.z - o.z]) });
  document.body.classList.add('dragging'); grabFx(o.m);
}
function slide() {
  const o = drag.o; if (o.hang) { ray.setFromCamera(ptr, cam); const h = hangHit(ray.ray, drag.f); if (!h) return; const was = drag.f, same = was && h.f.w === was.w && h.f.at === was.at; if (!same) { drag.da = 0; drag.dy = 0; snd.tap() } drag.f = h.f; hangSet(o, h.f, h.v + (drag.da || 0), h.y + (drag.dy || 0)); H.put(o); return selRing() }
  const g = spotAt(o); if (!g) return; const x = g[0] + drag.dx, z = g[1] + drag.dz; { let at = null; if (isSmall(o.t)) for (const q of H.items) { const t = q !== o && TOPH[q.t], k = SIZE[q.s]; if (!t || (at && at[2] > t[0] * k)) continue; upPlane.constant = -(t[0] * k + .06); const h = ray.ray.intersectPlane(upPlane, v3); if (!h) continue; const X = h.x + drag.dx, Z = h.z + drag.dz, a = (X - q.x) * Math.cos(q.r) - (Z - q.z) * Math.sin(q.r), b = (X - q.x) * Math.sin(q.r) + (Z - q.z) * Math.cos(q.r); if (Math.abs(a) < t[1] * k && Math.abs(b) < t[2] * k) at = [X, Z, t[0] * k] } [o.x, o.z] = at || clampIn(H.p[H.fl], x, z, .6, .5 + Math.min(1, o.rad * .5), .8); kitSnap(o, drag.kids); for (const [q, a, b] of drag.kids) { q.x = o.x + a; q.z = o.z + b } }
  H.put(o); for (const [q] of drag.kids) H.put(q); selRing(); // 지나가는 자리의 다른 가구는 건드리지 않는다
}
function decoMove(e) {
  if (!FPT.has(e.pointerId)) return; FPT.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch) { // 두 손가락 사이에 있던 곳이 손가락을 따라온다. 그래서 벌린 자리가 크게 보인다
    if (FPT.size !== 2) return; if (decoTab === 'out') return outTwo(pinch, mids(), gl.clientWidth / 2, area().mid); const q = mids(), a = area(), was = a.per, X = gl.clientWidth / 2; EC.d = clamp(EC.d * pinch.s / q.s, .4, 5); const per = area().per; pan((pinch.m[0] - X) * was - (q.m[0] - X) * per, (pinch.m[1] - a.mid) * was - (q.m[1] - a.mid) * per);
    const r = yawNear(q.r - pinch.r); q.w = pinch.w + r; q.tw = pinch.tw || Math.abs(q.w) > .24; if (q.tw) spinBy(r); pinch = q; return // 두 손가락을 조금 비튼 것은 확대로만 본다
  }
  if (e.pointerId !== pid || !drag) return; ptr.copy(xy(e)); if (drag.spin != null) { spinBy((drag.spin - e.clientX) / gl.clientWidth * 3.6); drag.spin = e.clientX; return } if (drag.wall) return wallMove(); if (drag.floor) return floorMove(); if (drag.rot != null) return outDrag(drag, e);
  if (!moved) { if (Math.hypot(e.clientX - drag.at[0], e.clientY - drag.at[1]) < 9) return; if (drag.o) return liftItem(e); moved = 1; drag.pan = [e.clientX, e.clientY]; if (drag.tap && !sel && !hinted && load('pickhint', 0) < 3) { hinted = 1; save('pickhint', load('pickhint', 0) + 1); say('가구를 먼저 콕 눌러 봐!') } return }
  if (drag.o) return slide(); const k = area().per; pan((drag.pan[0] - e.clientX) * k, (drag.pan[1] - e.clientY) * k); drag.pan = [e.clientX, e.clientY];
}
// 내려놓기. back: 두 손가락으로 보려다 살짝 끌렸거나 기기가 끊은 것이라 있던 자리로 돌려놓는다
function dropItem(back) {
  const d = drag; document.body.classList.remove('dragging'); if (!d?.o || !moved) return; const o = d.o; if (back) { if (!o.hang) kitTurn(o, d.from[4], d.kids); o.x = d.from[0]; o[o.hang ? 'y' : 'z'] = d.from[1]; if (o.hang) [o.z, o.w, o.r] = d.from.slice(2); for (const [q, a, b] of d.kids) { q.x = o.x + a; q.z = o.z + b } H.settle(); return selRing() }
  H.settle(); if (entryKeep(o)) { for (const [q, a, b] of d.kids) { q.x = o.x + a; q.z = o.z + b } H.settle(); talk('현관 앞은 비워 두자!') } selRing(); if (o.x !== d.from[0] || o.z !== (o.hang ? d.from[2] : d.from[1]) || (o.hang && o.y !== d.from[1])) { HIST.push(d.was); if (HIST.length > 40) HIST.shift(); undoShow(); H.save() } dropFx(o.m);
}
function decoUp(e) {
  if (!FPT.delete(e.pointerId)) return; if (pinch) { if (!FPT.size) pinch = null; return } if (e.pointerId !== pid) return; pid = null; const d = drag; dropItem(e.type !== 'pointerup'); drag = null; if (d?.wall) return wallUp(e.type === 'pointerup'); if (d?.floor) return floorUp(e.type === 'pointerup'); if (!d || d.rot != null || d.spin != null || moved || e.type !== 'pointerup') return;
  if (!d.tap && !d.m && ['item', 'toy', 'hang'].includes(decoTab)) { ray.setFromCamera(ptr, cam); const o = hangOwnWin(1, mark0); if (o) { snd.tap(); jelly(o.m, .6); H.save(); return pickItem(o) } } // 앞벽에 그려진 창문도 누르면 고를 수 있다
  if (d.m) return useMark(d.m); if (decoTab === 'wall') { ray.setFromCamera(ptr, cam); const w = paperHit(); if (w) { PS = w.side || null; if (PS) CELL = [PS.right ? PS.b - 1 : PS.b, PS.r]; else { PF = w.f ? 1 : 0; CELL = [w.c, PF ? H.p[H.fl][w.c] - 1 : 0] } EC.x = colX(CELL[0]); EC.z = rowZ(CELL[1]); ecFit(); snd.tap(); return showMarks() } upPlane.constant = 0; const g = ray.ray.intersectPlane(upPlane, v3); if (!g) return; const z = Math.max(g.z, RZ0 + .1); CELL = cellAt(g.z < RZ0 ? lerp(cam.position.x, g.x, (cam.position.z - RZ0) / (cam.position.z - g.z)) : g.x, z); EC.x = colX(CELL[0]); EC.z = rowZ(CELL[1]); PF = z > RZ0 + RD * H.p[H.fl][CELL[0]] / 2 ? 1 : 0; PS = null; ecFit(); snd.tap(); showMarks() } else { if (d.tap && d.tap !== sel) { snd.tap(); jelly(d.tap.m, .6) } pickItem(d.tap || null); if (!d.tap && ['item', 'toy', 'hang'].includes(decoTab) && !H.fl && (ray.setFromCamera(ptr, cam), ray.intersectObject(H.door.g, true)[0])) { deco('build'); wallPick(4) } }
}
gl.addEventListener('wheel', e => { if (edit) { e.preventDefault(); if (decoTab === 'out') { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) oRot -= clamp(e.deltaX, -120, 120) * .003; else outZoom(Math.exp(clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .01 : .0015)), e.clientX - gl.clientWidth / 2, e.clientY - area().mid); return } if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return spinBy(clamp(e.deltaX, -120, 120) * .003); EC.d = clamp(EC.d * (1 + e.deltaY * .001), .4, 5); ecFit() } }, { passive: false });
function decoStep(dt) {
  if (drag?.o && moved) { // 가장자리로 끌고 가면 화면이 따라간다. 처음부터 가장자리에 있던 것은 그쪽으로 더 밀어야 따라간다
    const out = (v, p, m) => Math.abs(v) > m && (v - p) * Math.sign(v) > .08 ? Math.sign(v) : 0, a = out(ptr.x, drag.p[0], .84), b = out(ptr.y, drag.p[1], .8), s = dt * 7 * EC.d; if (a || (b && (drag.o.hang || b < 0 || homeYaw() || ecU() > 1))) pan(a * s, -b * s); slide()
  }
  // 꾸미는 동안에는 가족과 강아지가 돌아다니지 않는다(숨긴다)
  for (const g of [...Object.values(FR).map(f => f.k?.g), ...PUPS.map(d => d.k?.g), ...Object.values(N.R).map(r => r.g), ...V.rides.filter(r => r.pet).map(r => r.g)]) if (g?.visible && g.parent === H.sc) { g.visible = false; HID.add(g) }
  for (const g of marks.children) if (g.userData.q) g.userData.q.position.y = .35 + Math.sin(now * 4 + g.position.x) * .12;
}
// 아래 판에 가리지 않는 곳의 한가운데에 방이 오게 한다
let lift = 0;
function decoCam(tall) {
  const h = gl.clientHeight, f = Math.min(.5, $('deco').offsetHeight / h), D = dist(), p = pitch(); FREE.f = f; if (!document.body.classList.contains('fold')) FREE.k = .62 + f * .9;
  if (decoTab === 'out') outCam(tall * (.62 + f * .9), tall, f); else { const a = low() ? HA += yawNear(yaw() - HA) * Math.min(1, lastDt * 7) : HA = homeYaw(); if (low() && sideOn()) look.set(WF.at, EC.h, EC.s); else look.set(EC.x, low() ? EC.h : .4 + EC.y, low() ? WF?.at ?? RZ0 : EC.z); want.set(look.x + Math.sin(a) * Math.cos(p) * D, look.y + Math.sin(p) * D, look.z + Math.cos(a) * Math.cos(p) * D) }
  paperShow(); lift = lerp(lift, f * h / 2, .2); cam.setViewOffset(gl.clientWidth, h, 0, lift, gl.clientWidth, h);
}

/* ---------- 내 그림 걸기, 층 오르내리기 ---------- */
function hangArt(u) { const k = myHouse(), h = k ? homes[k] : mine0; if (!h) return; h.hang(u); if (!h.all.some(o => o.t === 'frame')) { const [x, y] = h.free('frame', 6.2, 4.2, 0); h.add(['frame', x, y, 0, 7, 1, 0]); h.save() } }
// 계단의 자리: 놓인 쪽(r)과 크기에 맞춘 점. x는 계단을 따라(-가 아래 칸), z는 옆
const onStair = (o, x, z) => { const k = SIZE[o.s]; return [o.x + (x * Math.cos(o.r) + z * Math.sin(o.r)) * k, o.z + (-x * Math.sin(o.r) + z * Math.cos(o.r)) * k] }, isStair = o => o.t === 'stairs' || o.t === 'stairdn';
// 계단에 오르기 전에 서는 곳: 첫 칸 바로 앞. 거기가 벽이나 방 밖이면 첫 칸의 앞쪽 옆, 뒤쪽 옆. 계단이 아니면 null
function stairAt(o) {
  if (!isStair(o)) return null; const e = onStair(o, -1.5, 0), S = H.segs?.[H.fl] || [], l = [[-2.55, 0], [-1.7, 1.5], [-1.7, -1.5]].map(q => onStair(o, ...q)), ok = l.filter(([x, z]) => { const [a, b] = inHome(x, z, .5, .5, .5); return Math.hypot(a - x, b - z) < .05 && wallFree(x, z, ...e, S) });
  return ok.find(([x, z]) => !H.items.some(i => i !== o && i.rad && !i.y && !i.hang && Math.hypot(i.x - x, i.z - z) < i.rad * .72 + .2)) || ok[0] || l[1];
}
// 가까이 있으면 그 자리에서 바로 오른다. 멀거나 벽이 막고 있으면 거짓(걸어간 다음에 오른다)
function stairGo(o) { if (!isStair(o) || busy || Math.hypot(o.x - P.x, o.z - P.z) > o.rad + 3 || !wallFree(P.x, P.z, ...stairAt(o), H.segs?.[H.fl] || [])) return false; JOY.end(); climb(o); return true }
function climb(o) {
  const up = o.t === 'stairs', k = SIZE[o.s], in0 = onStair(o, up ? -1.7 : -1.3, 0), end = onStair(o, up ? 1.5 : 1.1, 0), c = Math.cos(o.r), s = Math.sin(o.r); snd.tap(); talk(up ? '이층으로 올라가자!' : '일층으로 내려가자!'); P.tx = null; P.act = null;
  // 걸어갈 길: 아래쪽 끝에 있으면 곧장 첫 칸으로, 옆에 있으면 난간이 없는 첫 칸 옆으로 들어간다. 지나쳤다가 되돌아오지 않는다
  const lx = ((P.x - o.x) * c - (P.z - o.z) * s) / k, lz = ((P.x - o.x) * s + (P.z - o.z) * c) / k, pts = [[P.x, P.z]], q = Math.sign(lz) || 1, by = (x, z) => inHome(...onStair(o, x, z), .5, .5, .5);
  if (lx > -1.9) { if (lx > 1.9 && Math.abs(lz) < 1.2) pts.push(by(2.2, q * 1.4)); if (lx > -1 || Math.abs(lz) > 1.6) pts.push(by(up ? -1.35 : -1.1, q * 1.35)) } pts.push(in0);
  const way = pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > .12), v = p => new T.Vector3(p[0], 0, p[1]), curve = way.length > 1 ? new T.CatmullRomCurve3(way.map(v), false, 'catmullrom', .25) : null, len = curve?.getLength() || 0;
  const face = (x, z, e = .25) => { const d = angle(Math.atan2(x, z) - P.h); P.h += d * e; kid.g.rotation.y = P.h }, high = x => up ? Math.max(0, .5 + (x + 1.7) * 1.087) * k : -Math.max(0, x + 1.3);
  const walk = e => { if (!curve) return; const a = curve.getPointAt(e), t = curve.getTangentAt(e); P.x = a.x; P.z = a.z; P.y = high(x0) * clamp(1 - (1 - e) * len / .6, 0, 1); face(t.x, t.z) }, x0 = up ? -1.7 : -1.3, x1 = up ? 1.5 : 1.1;
  const rise = e => { const x = lerp(x0, x1, e); P.x = lerp(in0[0], end[0], e); P.z = lerp(in0[1], end[1], e); P.y = high(x) + (up ? Math.abs(Math.sin(e * 7 * Math.PI)) * .07 : 0); face(c, -s, .4) };
  chain([Math.max(.05, len / 5), walk], [1.3, rise], [.02, () => { wipe(() => { }); }], [.37], [.01, e => {
    if (e < 1) return; H.go(up ? 1 : 0); const q = H.items.find(i => i.t === (up ? 'stairdn' : 'stairs')); // 도착한 층에서도 계단 첫 칸 앞에 서서 방 쪽을 본다
    if (q) { const [x, z] = stairAt(q); place(x, z, Math.atan2(x - q.x, z - q.z)); collide(.6); kid.g.position.set(P.x, 0, P.z) } else place(...inHome(P.x, P.z), 0); gather(); hud(); setTimeout(() => talk(H.fl ? '여기는 이층이야!' : '일층에 왔다!'), 500);
  }]);
}
Object.assign(HOMEACT, { stairs: climb, stairdn: climb, toybox: o => { snd.star(); hop(o); burst(H.sc, o.x, 1.8, o.z + .5, undefined, 20, 5); talk('장난감이 가득해!') }, cake: o => { const f = o.m.userData.fire; hop(o); if (f.visible) { f.visible = false; noise(0, .35, 1800, .2); cheer(2); burst(H.sc, o.x, o.y + 1.2, o.z, undefined, 24, 5); talk('후! 촛불을 껐다!') } else { f.visible = true; snd.star(); talk('촛불을 켰다!') } },
  radio: o => { o.sing = 5; cheer(4); const l = pick([[523, 659, 784, 659, 523, 659, 784, 1047], [392, 392, 440, 392, 523, 494, 392, 523], [659, 587, 523, 587, 659, 659, 659, 784]]); [...l, ...l].forEach((f, i) => { tone(f, f, i * .28, .24, 'triangle', .16); if (i % 2 === 0) tone(f / 4, f / 4, i * .28, .2, 'sine', .16) }); talk('신나는 음악이다! 같이 춤추자!') },
  wallbow: o => { hop(o); [523, 587, 659, 784, 880].forEach((f, i) => tone(f, f, i * .12, .3, 'sine', .14)); talk('알록달록 무지개다!') }, flags: o => { hop(o); snd.yay(); talk('오늘은 신나는 잔치날!') },
  wallclock: o => { hop(o); [0, .5, 1, 1.5].forEach((t, i) => tone(i % 2 ? 900 : 1200, i % 2 ? 900 : 1200, t, .06, 'square', .1)); talk('똑딱똑딱! 시계가 간다!') }, starlight: o => { hop(o); snd.star(); burst(H.sc, o.x, o.y, o.z + .5, ['#ffd93b', '#fff2b8'], 18, 4); talk('반짝반짝 별이다!') }, dinopic: o => { hop(o); snd.roar(); talk('공룡이다! 크앙!') } });
Object.assign(HOMEACT, bathAct); // 거울, 샤워기, 수건걸이(bath.js)
const HVERB = { stairs: ['계단', '올라가기'], stairdn: ['계단', '내려가기'] };
share({ pickItem, wallTurn, hangLow, hangOff, SWORD, TOYF, SHELF, shelfOf, furnPic, lazyPic, lazyPics, firstCol, mark0, undoShow, wallPlane, upPlane, HVERB });
})();
