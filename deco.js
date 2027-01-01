// 집 꾸미기 화면: 가구를 끌어 놓고, 벽에 걸고, 크기를 바꾸고, 방을 늘리고, 2층을 만든다. 집의 모양과 저장은 house.js
let decoTab = 'item', HIST = []; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ startEdit, endEdit, stash, deco, decoDown, decoMove, decoUp, decoStep, decoCam, hangArt, putNew });
let EC = { x: 0, z: 0, d: 1 }, CELL = [2, 0], marks = null, cellBox = null;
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
const SHELF = { mine: ['내 가구', 'toybox'], seat: ['의자', 'chair'], table: ['식탁', 'table'], bed: ['침대', 'bed'], light: ['불', 'lamp'], rug: ['깔개', 'rug'], plant: ['화분', 'plant'], etc: ['살림', 'cubeshelf'], out: ['바깥', 'swing'] };
const shelfOf = k => { const p = prop(k); return HANG.has(k) ? 'hang' : TOYF(k) ? 'toy' : p.out ? 'out' : p.k in SHELF ? p.k : p.k === 'vase' ? 'plant' : 'etc' }, SHK = ['mine', 'cook', ...Object.keys(SHELF).slice(1)]; let shelf = 'mine';
// 아직 없는 가구를 얻는 법: 뚝딱 만들기, 별가게, 편지, 동물 이웃
const howGet = k => GCRAFT.some(c => c[0] === 'f:' + k) ? 'craft' : SHOP.some(s => s[0] === 'f:' + k) ? 'shop' : /^nb/.test(k) ? 'folk' : 'mail', howPic = k => { const h = howGet(k); return h === 'shop' ? starTag(SHOP.find(s => s[0] === 'f:' + k)[4]) : ico(h === 'craft' ? 'hammer' : h === 'folk' ? 'gift' : 'mail') };
function furnList(t) {
  const all = Object.keys(FURN).filter(k => !FURN[k][3]), at = k => SHK.indexOf(shelfOf(k)), got = k => !locked('f:' + k); let l = all.filter(k => t === 'item' ? !['toy', 'hang'].includes(shelfOf(k)) : shelfOf(k) === t); if (t === 'item') l = shelf === 'mine' ? l.filter(got).sort((a, b) => at(a) - at(b)) : l.filter(k => shelfOf(k) === shelf);
  return (t === 'item' ? `<div class="fsh">${SHK.map(k => `<button data-sh="${k}" aria-label="${SHELF[k][0]}" aria-pressed="${k === shelf}"><img alt="" src="${furnPic(SHELF[k][1])}"></button>`).join('')}</div>` : '') + (t === 'item' && shelf === 'cook' ? kitSets(howPic) : '') + [...l.filter(got), ...l.filter(k => !got(k))].map(k => got(k) ? `<button data-k="${k}" aria-label="${FURN[k][0]}">${lazyPic(k)}<span>${FURN[k][0]}</span></button>` : `<button data-lk="${k}" class="lock" aria-label="${FURN[k][0]}">${lazyPic(k)}<i class="how">${howPic(k)}</i></button>`).join('');
}
function lockTap(k) {
  const h = howGet(k); snd.tap(); if (h === 'craft') return craftAsk(k); if (h === 'shop') { openShop(); return askBuy(SHOP.findIndex(s => s[0] === 'f:' + k)) } say(h === 'folk' ? '동물 이웃에게 선물을 주면 받을 수 있어!' : '착한 일을 하면 편지로 선물이 와!');
}
const two = () => H.p[1].some(Boolean), wide = p => p.every(d => !d || d === RMAX);

/* ---------- 열고 닫기, 되돌리기 ---------- */
function startEdit() {
  if (busy || !H.p || !H.mine) return; JOY.end(); pid = null; drag = null; edit = 1; sel = null; swOn = true; HIST = []; P.act = null; P.tx = null; document.body.classList.add('edit'); EC = { x: P.x, z: P.z - 1.5, d: 1 }; eTilt = 0; hvReset(); kid.g.visible = false; marks = grp(H.sc);
  const m = mat('#ffc52e', { emissive: '#ffc52e', emissiveIntensity: .6 }); cellBox = grp(H.sc); for (const s of [-1, 1]) { add(cellBox, rbox(RW - .1, .12, .16, .05), m, 0, .12, s * (RD / 2 - .12), { flat: 1 }); add(cellBox, rbox(.16, .12, RD - .1, .05), m, s * (RW / 2 - .12), .12, 0, { flat: 1 }) }
  ecFit(); deco('item'); undoShow(); talk(load('roomhint', 0) ? '가구를 끌어서 옮겨 봐!' : '가구를 끌어서 옮겨 봐! 방 단추를 누르면 집이 넓어져!'); save('roomhint', 1)
}
function endEdit() { edit = null; WS = FS = null; let dn = 0; H.L.p.forEach((p, i) => { const a = wallArr(H.L.wl[i]), n = wallDoors(p, a); if (n) { H.L.wl[i] = wallStr(a); buildWalls(H, i); dn += n } }); kid.g.visible = true; drag = null; pinch = null; FPT.clear(); pickItem(null); outHide(); H.sc.remove(marks, cellBox); cam.clearViewOffset(); lift = 0; document.body.classList.remove('edit', 'dragging'); H.save(); storeys(); [P.x, P.z] = inHome(P.x, P.z); collide(.6); kid.g.position.set(P.x, 0, P.z); snd.yay(); cheer(); hud(); if (dn) talk('문이 없는 방에 문을 달아 줬어!') }
const mark0 = () => { HIST.push(JSON.stringify(H.data())); if (HIST.length > 40) HIST.shift(); undoShow() }, undoShow = () => $('e-undo').disabled = !HIST.length;
function undoDeco() { const s = HIST.pop(); if (!s) return; pickItem(null); H.open(JSON.parse(s), 1); H.save(); undoShow(); snd.no(); ecFit(); deco(decoTab) }
$('e-undo').onclick = undoDeco; $('deco-ok').onclick = endEdit;
$('e-zoom').onclick = () => { snd.tap(); EC.d > 1.3 ? EC.d = 1 : whole() }; $('e-floor').onclick = () => { snd.tap(); toFloor(1 - H.fl) };
// 치울 수 없는 것: 계단, 은우, 꽃동산 액자. 방이 없어지면 남은 방으로 옮기고, 고른 채로 층 단추를 누르면 같이 간다
const STAY = t => ['stairs', 'stairdn', BABY, GFRAME].includes(t), stayMove = (o, fl) => { o.fl = fl; [o.x, o[o.hang ? 'y' : 'z']] = H.free(o.t, o.x, o.hang ? o.y : o.z, fl); H.put(o) };
function toFloor(fl) { const b = (sel?.t === BABY || sel?.t === GFRAME) && sel; if (b) { mark0(); stayMove(b, fl) } pickItem(null); H.go(fl); if (b) { [EC.x, EC.z] = [b.x, b.z]; H.save() } ecFit(); deco(decoTab); if (b) pickItem(b); say(b ? b.t === BABY ? '은우도 같이 왔어!' : '액자도 같이 왔어!' : H.fl ? '이층!' : '일층!') }
function whole() { const b = H.box[H.fl], w = b.x1 - b.x0, d = b.z1 - RZ0, a = cam.aspect; EC.x = (b.x0 + b.x1) / 2; EC.z = (RZ0 + b.z1) / 2 - 1 - d * .06; EC.d = clamp(Math.max((w + 6) / (a < 1 ? 13.5 * a : 11 * a), (d + 11) / 12), 1, 5) }
function ecFit() { const b = H.box[H.fl]; EC.x = clamp(EC.x, b.x0 + 1, b.x1 - 1); EC.z = clamp(EC.z, RZ0 + 3, b.z1 - 3) }

/* ---------- 고른 가구 ---------- */
function selRing() { if (!sel) return; H.sel.scale.setScalar(Math.max(.9, sel.rad)); sel.hang ? (H.sel.position.set(sel.x, sel.y, WALLZ + .3), H.sel.rotation.x = 0) : (H.sel.position.set(sel.x, .15 + sel.y, sel.z), H.sel.rotation.x = Math.PI / 2) }
function pickItem(o) { if (o !== sel) SP = 0; sel = o; H.sel.visible = !!o; selRing(); $('itemtools').hidden = !o; if (!o) return swShow(); const st = STAY(o.t); $('i-turn').hidden = o.hang; $('i-color').hidden = !canColor(o.t); swShow(); $('i-del').hidden = $('i-copy').hidden = st; $('i-size').hidden = st && o.t !== GFRAME }
// 치운 가구는 색과 크기 그대로 창고에 들어간다. 예순 가지가 넘으면 가장 오래된 것부터 비운다
function stash(o) { const l = H.L.st, i = l.findIndex(q => q[0] === o.t && q[1] === o.c && q[2] === o.s && (q[4] || 0) === o.c2), e = i < 0 ? [o.t, o.c, o.s, 0, ...(o.c2 ? [o.c2] : [])] : l.splice(i, 1)[0]; e[3] = Math.min(99, e[3] + 1); l.unshift(e); l.length = Math.min(l.length, STMAX2); vaseBack(o); if (o.t === 'trainset') railTidy(o); H.del(o) }
const carry = o => H.all.filter(q => q.on === o); // 위에 올려 둔 것은 함께 움직인다
const act0 = f => () => { if (!sel) return; mark0(); f(sel); H.settle(); selRing(); H.save() };
$('i-turn').onclick = act0(o => { const l = carry(o).map(q => [q, q.x - o.x, q.z - o.z]), a = prop(o.t).fit ? Math.PI / 2 : Math.PI / 4; o.r = (o.r + a) % (Math.PI * 2); for (const [q, x, z] of l) { q.x = o.x + x * Math.cos(a) + z * Math.sin(a); q.z = o.z - x * Math.sin(a) + z * Math.cos(a); q.r = (q.r + a) % (Math.PI * 2) } snd.tap() });
// 색 고르기: 가구를 고르면 물감이 줄지어 나오고, 누르면 그 색이 된다. 제 색이 있는 가구는 첫 칸이 원래 색이다
let swOn = true, SP = 0; // SP: 지금 칠하는 곳. 0 첫째, 1 둘째(models.js의 part2)
const partName = (t, i) => { const p = prop(t); return p.k === 'bed' ? (p.qc ? !i : i) ? '침대' : '이불' : i ? '저쪽 색' : '이쪽 색' }, partPic = (o, i) => thumb(`p${i}${o.t}c${o.c}d${o.c2}`, () => paint(o.t, FCOL[o.c], o.c2 ? FCOL[o.c2 - 1] : 0, i + 1));
function swShow() {
  const o = sel, b = $('swatch'), on = !!o && swOn && canColor(o.t); b.hidden = !on; $('i-color').setAttribute('aria-pressed', on); if (!on) return; const own = ownCol(o.t), two = part2(o.t), tabs = two ? `<div class="swp">${[0, 1].map(i => `<button data-sp="${i}" aria-label="${partName(o.t, i)}" aria-pressed="${SP === i}"><img alt="" src="${partPic(o, i)}"></button>`).join('')}</div>` : '';
  if (two && SP) return void (b.innerHTML = tabs + `<button data-sw="-1" class="own" aria-label="원래 색" aria-pressed="${!o.c2}"><img alt="" src="${furnPic(o.t)}"></button>` + SWORD.map(i => `<button data-sw="${i}" aria-label="색" aria-pressed="${o.c2 === i + 1}" style="--c:${FCOL[i]}"></button>`).join(''));
  b.innerHTML = tabs + (own ? `<button data-sw="${firstCol(o.t)}" class="own" aria-label="원래 색" aria-pressed="${o.c < 8}"><img alt="" src="${furnPic(o.t)}"></button>` : '') + SWORD.filter(i => !own || i > 7).map(i => `<button data-sw="${i}" aria-label="색" aria-pressed="${o.c === i}" style="--c:${FCOL[i]}"></button>`).join('');
}
const SWORD = [8, 0, 9, 2, 10, 3, 11, 12, 13, 1, 14, 4, 15, 16, 5, 17, 6, 18, 7, 19];
$('swatch').onclick = e => { const p = e.target.closest('[data-sp]')?.dataset.sp; if (p != null && sel) { SP = +p; snd.tap(); swShow(); return say(prop(sel.t).k === 'bed' ? partName(sel.t, SP) + '!' : '여기는 무슨 색이 좋을까?') } const i = e.target.closest('[data-sw]')?.dataset.sw; if (i == null || !sel) return; act0(p => { for (const o of kitMates(p)) { if (SP) o.c2 = +i + 1; else o.c = +i; H.make(o); o.hop = 1; burst(H.sc, o.x, o.y + 1.5, o.z + .4, [FCOL[+i] || '#ffd93b', '#fff'], 14, 3) } snd.star() })(); swShow() };
$('i-color').onclick = () => { if (!sel) return; swOn = !swOn; snd.tap(); swShow(); if (swOn) say('어떤 색이 좋을까?') };
$('i-size').onclick = act0(o => { o.s = (o.s + 1) % SIZE.length; H.make(o); tone(...[[700, 500], [500, 620], [320, 480]][o.s], 0, .16, 'triangle', .2); say(['작게!', '보통!', '크게!'][o.s]) });
$('i-del').onclick = () => { if (!sel) return; mark0(); burst(H.sc, sel.x, sel.y + 1.5, sel.z, ['#fff', '#cfd3df']); stash(sel); pickItem(null); snd.no(); say('창고에 넣었어!'); H.save() };
$('i-copy').onclick = () => sel && putNew(sel.t, sel.c, sel.s, sel.r, sel.x, sel.hang ? sel.y : sel.z, sel.c2);
function putNew(t, c, s = 1, r = 0, x = EC.x, z = HANG.has(t) ? 3.6 : EC.z, c2 = 0) {
  if (H.items.length >= ITEMMAX) { snd.no(); talk('집이 꽉 찼어! 하나를 치워 볼까?'); return null } mark0(); const fit = kitPut(t, s, x, z), [a, b] = fit || H.free(t, x, z), o = H.add([t, a, b, fit ? fit[2] : r, c, s, H.fl, c2]); H.settle(); o.hop = 1; snd.star(); pickItem(o); EC.x = lerp(EC.x, a, .7); if (!o.hang) EC.z = lerp(EC.z, b, .7); ecFit(); say(FURN[t][0]); H.save(); return o
}

/* ---------- 아래 판 ---------- */
const cellAt = (x, z) => { const p = H.p[H.fl]; let b = null, bd = 1e9; p.forEach((n, c) => { for (let r = 0; r < n; r++) { const d = Math.hypot(Math.max(0, Math.abs(x - colX(c)) - RW / 2), Math.max(0, Math.abs(z - rowZ(r)) - RD / 2)) * 9 + Math.hypot(x - colX(c), z - rowZ(r)) * .01; if (d < bd) { bd = d; b = [c, r] } } }); return b };
function deco(t) {
  const far = q => q === 'room' || q === 'build' || q === 'floor'; if (far(t) && !far(decoTab)) whole(); else if (!far(t) && far(decoTab)) EC.d = 1; decoTab = t; pickItem(null); for (const b of $('decotabs').children) b.setAttribute('aria-pressed', b.dataset.t === t); const box = $('decolist'); document.body.dataset.deco = t; t === 'out' ? outShow() : outHide(); $('e-floor').hidden = !two() || t === 'out'; $('e-zoom').hidden = t === 'out'; $('e-floor').innerHTML = ico(H.fl ? 'down' : 'up') + `<b>${H.fl + 1}층</b>`;
  if (['item', 'toy', 'hang'].includes(t)) { box.innerHTML = furnList(t); lazyPics(box) }
  else if (t === 'out') box.innerHTML = outList();
  else if (t === 'build') box.innerHTML = wallList();
  else if (t === 'store') box.innerHTML = H.L.st.length ? H.L.st.map(([k, c, s, n, c2], i) => `<button data-st="${i}" aria-label="${FURN[k][0]}"><img alt="" style="scale:${[.75, .9, 1.05][s]}" src="${thumb('f' + k + 'c' + c + (c2 ? 'd' + c2 : ''), () => furnOf(k, c, c2))}"><span>${FURN[k][0]}</span>${n > 1 ? `<em>${n}</em>` : ''}</button>`).join('') : `<p>${ico('box')} 가구를 치우면 여기에 들어와요</p>`;
  else if (t === 'room') box.innerHTML = `<button data-rm="wide" ${wide(H.p[H.fl]) ? 'disabled' : ''}>${ico('widen')}<span>한꺼번에 넓히기</span></button><button data-rm="up">${ico(H.fl ? 'down' : 'up')}<span>${two() ? H.fl ? '1층 가기' : '2층 가기' : '2층 만들기'}</span></button><p><b class="k1">+</b> 방 만들기 <b class="k2">−</b> 방 치우기</p>`;
  else if (t === 'floor') box.innerHTML = floorList();
  else if (t === 'wall') box.innerHTML = bathJump() + WALLS.map((w, i) => `<button data-i="${i}" aria-label="벽지 ${i + 1}"><i style="background-image:url(${thumbs[t + i] ??= wallTex(w).image.toDataURL('image/jpeg', .7)})"></i></button>`).join('');
  box.scrollLeft = 0; CELL = cellAt(EC.x, EC.z); showMarks();
}
$('decotabs').onclick = e => { const t = e.target.closest('[data-t]')?.dataset.t; if (!t) return; snd.tap(); deco(t); say(t === 'room' ? '초록색 더하기를 누르면 방이 생겨!' : t === 'hang' ? '벽에 걸어 보자!' : t === 'wall' ? '방을 누르고 골라 봐!' : t === 'floor' ? FHINT[FM] : t === 'build' ? WHINT[WT] : t === 'toy' ? '장난감!' : t === 'out' ? '집 바깥을 예쁘게 꾸며 보자!' : t === 'store' ? H.L.st.length ? '무엇을 꺼낼까?' : '창고가 비었어!' : '가구!') };
$('decolist').onclick = e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!b) return; if (d.bath) return bathGo(+d.bath); if (d.oc != null || d.ov != null) return outTap(d); if (d.wt != null) return wallPick(+d.wt); if (d.dc != null) return doorPick(+d.dc); if (decoTab === 'floor') return floorPick(d); if (d.st != null) { const [k, c, s, , c2] = H.L.st[+d.st]; if (putNew(k, c, s, 0, undefined, undefined, c2)) { const e = H.L.st[+d.st]; --e[3] || H.L.st.splice(+d.st, 1); H.save(); const x = $('decolist').scrollLeft, o = sel; deco('store'); pickItem(o); $('decolist').scrollLeft = x } return } if (d.sh) { shelf = d.sh; snd.tap(); deco('item'); return say(SHELF[shelf][0] + '!') } if (d.ks) { pickItem(null); const p = kitSet(d.ks); if (p) { [EC.x, EC.z] = p; EC.d = 1.15; ecFit() } return } if (d.lk) return lockTap(d.lk); if (d.k) return putNew(d.k, firstCol(d.k)); if (d.rm === 'wide') return widen(); if (d.rm === 'up') return two() ? toFloor(1 - H.fl) : makeUp();
  mark0(); H.L.w[H.fl * 4 + CELL[0]] = +d.i; H.build(); snd.star(); H.save();
};

/* ---------- 방 늘리기와 2층 ---------- */
const canAdd = (p, c, r) => r < RMAX && p[c] === r && (r > 0 || p[c - 1] > 0 || p[c + 1] > 0), canCut = (p, c, r) => p[c] === r + 1 && (r > 0 || (runOk(p.map((d, i) => i === c ? 0 : d)) && (H.fl > 0 || p.filter(Boolean).length > 1)));
function showMarks() {
  marks.clear(); cellBox.visible = decoTab === 'wall'; cellBox.position.set(colX(CELL[0]), 0, rowZ(CELL[1])); if (decoTab === 'build' || decoTab === 'floor') wallGrid(marks, decoTab === 'floor'); if (decoTab !== 'room') return; const p = H.p[H.fl];
  const plus = (g, c, w = 1) => { add(g, rbox(2 * w, .22, .55 * w, .1), c, 0, 0, 0, { flat: 1 }); return g };
  for (let c = 0; c < 4; c++) for (let r = 0; r < RMAX; r++) {
    if (canAdd(p, c, r)) { const g = grp(marks, colX(c), 0, rowZ(r)); g.userData.mark = { k: 'add', c, r }; add(g, rbox(RW - .5, .14, RD - .5, .07), mat('#5ccf76', { transparent: true, opacity: .45 }), 0, .02, 0, { flat: 1 }); const q = grp(g, 0, .3, 0); add(q, cyl(1.7, 1.7, .2, 40), '#3fae67', 0, -.05, 0, { flat: 1 }); plus(q, W); plus(grp(q), W).rotation.y = Math.PI / 2; g.userData.q = q }
    if (canCut(p, c, r)) { const g = grp(marks, colX(c) + 3.1, .35, rowZ(r) + 2.9); g.userData.mark = { k: 'cut', c, r }; add(g, cyl(1.05, 1.05, .25, 32), '#ff5a48', 0, 0, 0, { flat: 1 }); plus(grp(g, 0, .15, 0), W, .62) }
  }
}
// 방 모양을 바꾼 다음: 다시 그리고, 없어진 방의 가구는 치우고, 계단은 남은 방으로 옮긴다
function reshape(p, fl = H.fl) {
  H.L.p[fl] = p; const onP = o => { const c = clamp(Math.floor((o.x - RX0) / RW), 0, 3); return o.hang ? p[c] > 0 : o.z < RZ0 + RD * p[c] }; H.build(); for (const o of H.all.filter(o => o.fl === fl && !onP(o))) STAY(o.t) ? stayMove(o, fl) : stash(o); H.settle();
}
function done(t) { H.go(H.fl); H.save(); storeys(); snd.yay(); talk(t); deco('room') }
const newWin = (c, fl) => H.add(['window', colX(c), 4.4, 0, 1 + c, 1, fl]);
function addRoom(c, r, fl = H.fl) { const p = [...H.p[fl]], near = p[c - 1] > 0 ? c - 1 : c + 1; p[c] = r + 1; floorPlain(H.L, fl, c, r); if (r) H.L.f[fl * 12 + r * 4 + c] = H.L.f[fl * 12 + (r - 1) * 4 + c]; else if (p[near]) { H.L.w[fl * 4 + c] = H.L.w[fl * 4 + near]; H.L.f[fl * 12 + c] = H.L.f[fl * 12 + near] } reshape(p, fl); if (!r) newWin(c, fl) }
function useMark(m) {
  mark0(); const p = H.p[H.fl]; if (m.k === 'add') { addRoom(m.c, m.r); burst(H.sc, colX(m.c), 2, rowZ(m.r), undefined, 30, 7); return done('방이 생겼다! 집이 넓어졌어!') }
  const q = [...p]; q[m.c]--; burst(H.sc, colX(m.c), 1, rowZ(m.r), ['#fff', '#cfd3df'], 26, 5); if (!q.some(Boolean)) { H.fl = 0; H.L.p[1] = q; for (const o of H.all.filter(o => o.fl || o.t === 'stairs')) o.t.startsWith('stair') ? H.del(o) : STAY(o.t) || stash(o); H.build(); H.all.filter(o => STAY(o.t) && o.fl).forEach(o => stayMove(o, 0)) } else reshape(q); done('방을 치웠어! 되돌리기를 누르면 다시 생겨!'); whole();
}
function widen() { if (wide(H.p[H.fl])) return; mark0(); H.p[H.fl].forEach((d, c) => d && d < RMAX && addRoom(c, d)); for (let i = 0; i < 4; i++) setTimeout(() => edit && burst(H.sc, rnd(-9, 9), 3, rnd(0, 8), undefined, 24, 6), i * 200); done('우와! 집이 아주 넓어졌어!'); whole() }
function makeUp() { // 계단을 놓을 자리 위에 방 두 칸을 만든다
  mark0(); const [x, z] = H.free('stairs', EC.x, .8, 0), p = [0, 0, 0, 0], c = clamp(Math.floor((x - RX0) / RW), 0, 3), n = H.p[0][c + 1] ? c + 1 : H.p[0][c - 1] ? c - 1 : c; p[c] = p[n] = 1; for (const i of [c, n]) { H.L.w[4 + i] = 5; H.L.f[12 + i] = 1; floorPlain(H.L, 1, i, 0) } H.L.p[1] = p; H.build(); H.add(['stairs', x, z, 0, 2, 1, 0]); for (const i of new Set([c, n])) newWin(i, 1); const d = H.free('stairdn', x, 1, 1); H.add(['stairdn', ...d, 0, 2, 1, 1]); H.settle(); H.fl = 1; done('이층이 생겼다! 계단으로 오르락내리락해 보자!'); whole();
}

/* ---------- 손가락: 끌어서 놓기, 화면 밀기, 두 손가락으로 크게 작게 ---------- */
const wallPlane = new T.Plane(new T.Vector3(0, 0, 1), -WALLZ), upPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
const spotAt = o => { ray.setFromCamera(ptr, cam); upPlane.constant = -(o.hang ? 0 : drag?.y ?? o.y); const g = ray.ray.intersectPlane(o.hang ? wallPlane : upPlane, v3); return g ? [g.x, o.hang ? g.y : g.z] : null };
function decoDown(e) {
  if (busy) return; FPT.set(e.pointerId, [e.clientX, e.clientY]); try { gl.setPointerCapture(e.pointerId) } catch { }
  if (FPT.size === 2) { dropItem(); wallUp(); floorUp(); drag = null; pid = null; const [a, b] = [...FPT.values()]; pinch = { s: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, d: EC.d, x: EC.x, z: EC.z, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return } if (FPT.size > 2) return; pid = e.pointerId; moved = 0; ptr.copy(xy(e));
  if (decoTab === 'build') { drag = { wall: 1 }; return wallDown() } if (decoTab === 'floor') { drag = { floor: 1 }; return floorDown() }
  if (decoTab === 'out') { drag = { rot: e.clientX, r: oRot }; return } if (!['wall', 'floor', 'room'].includes(decoTab)) { const o = find(H.items.map(i => i.g), 'item'); if (o) { pickItem(o); const g = spotAt(o), v = o.hang ? o.y : o.z; drag = { o, y: o.y, dx: g ? o.x - g[0] : 0, dz: g ? v - g[1] : 0, was: JSON.stringify(H.data()), kids: carry(o).map(q => [q, q.x - o.x, q.z - o.z]) }; snd.tap(); return } }
  const m = decoTab === 'room' ? find(marks.children, 'mark') : null; drag = { pan: [e.clientX, e.clientY], c: [EC.x, EC.z], m };
}
function slide() {
  const o = drag.o, g = spotAt(o); if (!g) return; const x = g[0] + drag.dx, z = g[1] + drag.dz; if (o.hang) { o.x = clampIn(H.p[H.fl], x, 0, .4 + o.rad * .5)[0]; o.y = clamp(z, .8, 5.3) } else { let at = null; if (isSmall(o.t)) for (const q of H.items) { const t = q !== o && TOPH[q.t], k = SIZE[q.s]; if (!t || (at && at[2] > t[0] * k)) continue; upPlane.constant = -(t[0] * k + .06); const h = ray.ray.intersectPlane(upPlane, v3); if (!h) continue; const X = h.x + drag.dx, Z = h.z + drag.dz, a = (X - q.x) * Math.cos(q.r) - (Z - q.z) * Math.sin(q.r), b = (X - q.x) * Math.sin(q.r) + (Z - q.z) * Math.cos(q.r); if (Math.abs(a) < t[1] * k && Math.abs(b) < t[2] * k) at = [X, Z, t[0] * k] } [o.x, o.z] = at || clampIn(H.p[H.fl], x, z, .6, .5 + Math.min(1, o.rad * .5), .8); kitSnap(o, drag.kids); for (const [q, a, b] of drag.kids) { q.x = o.x + a; q.z = o.z + b } }
  H.settle(); selRing();
}
function decoMove(e) {
  if (!FPT.has(e.pointerId)) return; FPT.set(e.pointerId, [e.clientX, e.clientY]); if (pinch) { if (FPT.size > 1) { const [a, b] = [...FPT.values()]; EC.d = clamp(pinch.d * pinch.s / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1), .4, 5); const k = 11.5 * EC.d / gl.clientHeight; EC.x = pinch.x - ((a[0] + b[0]) / 2 - pinch.m[0]) * k; EC.z = pinch.z - ((a[1] + b[1]) / 2 - pinch.m[1]) * k * ePan(); ecFit() } return } if (e.pointerId !== pid || !drag) return; ptr.copy(xy(e)); if (drag.wall) return wallMove(); if (drag.floor) return floorMove();
  if (drag.rot != null) { oRot = drag.r + (e.clientX - drag.rot) * .01; return } if (drag.o) { if (!moved) { if (Math.hypot(e.movementX || 0, e.movementY || 0) < .5) return; moved = 1; document.body.classList.add('dragging'); grabFx(drag.o.m) } return slide() }
  const dx = e.clientX - drag.pan[0], dy = e.clientY - drag.pan[1]; if (!moved && Math.hypot(dx, dy) < 9) return; moved = 1; const k = 11.5 * EC.d * (cam.aspect < 1 ? 1.7 : 1) / gl.clientHeight; EC.x = drag.c[0] - dx * k; EC.z = drag.c[1] - dy * k * ePan(); ecFit();
}
function dropItem() { if (drag?.o && moved) { HIST.push(drag.was); undoShow(); H.save(); dropFx(drag.o.m) } document.body.classList.remove('dragging') }
function decoUp(e) {
  if (!FPT.delete(e.pointerId)) return; if (pinch) { if (!FPT.size) pinch = null; return } if (e.pointerId !== pid) return; pid = null; const d = drag; dropItem(); drag = null; if (d?.wall) return wallUp(e.type === 'pointerup'); if (d?.floor) return floorUp(e.type === 'pointerup'); if (!d || d.o || d.rot != null || moved || e.type !== 'pointerup') return;
  if (d.m) return useMark(d.m); if (decoTab === 'wall') { ray.setFromCamera(ptr, cam); upPlane.constant = 0; const g = ray.ray.intersectPlane(upPlane, v3); if (!g) return; const z = Math.max(g.z, RZ0 + .1); CELL = cellAt(g.z < RZ0 ? lerp(cam.position.x, g.x, (cam.position.z - RZ0) / (cam.position.z - g.z)) : g.x, z); EC.x = colX(CELL[0]); EC.z = rowZ(CELL[1]); ecFit(); snd.tap(); showMarks() } else pickItem(null);
}
gl.addEventListener('wheel', e => { if (edit) { e.preventDefault(); EC.d = clamp(EC.d * (1 + e.deltaY * .001), .4, 5) } }, { passive: false });
function decoStep(dt) {
  if (drag?.o && moved) { const a = Math.abs(ptr.x) > .84 ? Math.sign(ptr.x) : 0, b = drag.o.hang ? 0 : ptr.y > .8 ? -1 : ptr.y < -.82 ? 1 : 0; if (a || b) { EC.x += a * dt * 8 * EC.d; EC.z += b * dt * 7 * EC.d; ecFit() } slide() }
  for (const g of marks.children) if (g.userData.q) g.userData.q.position.y = .35 + Math.sin(now * 4 + g.position.x) * .12;
}
// 아래 판에 가리지 않는 곳의 한가운데에 방이 오게 한다
let lift = 0;
function decoCam(tall) { const h = gl.clientHeight, f = Math.min(.5, $('deco').offsetHeight / h), low = decoTab === 'hang', k = EC.d * tall * (.62 + f * .9); if (decoTab === 'out') outCam(tall * (.62 + f * .9), tall); else want.set(EC.x, (low ? 7 : 13) * k, (low ? RZ0 + 2 : EC.z) + (low ? 17 : 14.5) * k); decoTab === 'out' || look.set(EC.x, low ? 2.4 : .4, low ? RZ0 : EC.z); editView(); lift = lerp(lift, document.body.classList.contains('dragging') ? 0 : f * h / 2, .2); cam.setViewOffset(gl.clientWidth, h, 0, lift, gl.clientWidth, h) }

/* ---------- 내 그림 걸기, 층 오르내리기 ---------- */
function hangArt(u) { const k = myHouse(), h = k ? homes[k] : mine0; if (!h) return; h.hang(u); if (!h.all.some(o => o.t === 'frame')) { const [x, y] = h.free('frame', 6.2, 4.2, 0); h.add(['frame', x, y, 0, 7, 1, 0]); h.save() } }
function climb(o) {
  const up = o.t === 'stairs', k = SIZE[o.s], at = (x, z) => [o.x + (x * Math.cos(o.r) + z * Math.sin(o.r)) * k, o.z + (-x * Math.sin(o.r) + z * Math.cos(o.r)) * k], a = up ? at(-2.3, 0) : at(-1.5, 0), b = up ? at(1.5, 0) : at(1.1, 0), s = [P.x, P.z]; snd.tap(); talk(up ? '이층으로 올라가자!' : '일층으로 내려가자!'); P.tx = null;
  const walk = (p, q, y0, y1) => e => { P.x = lerp(p[0], q[0], e); P.z = lerp(p[1], q[1], e); P.y = lerp(y0, y1, e); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > .05) P.h = Math.atan2(q[0] - p[0], q[1] - p[1]); kid.g.rotation.y = P.h };
  chain([.35, walk(s, a, 0, 0)], [1.3, walk(a, b, up ? .3 : 0, up ? 4 : -2.6)], [.02, () => { wipe(() => { }); }], [.37], [.01, e => { if (e < 1) return; H.go(up ? 1 : 0); const q = H.items.find(i => i.t === (up ? 'stairdn' : 'stairs')); place(...(q ? back(q) : inHome(P.x, P.z)), 0); gather(); hud(); setTimeout(() => talk(H.fl ? '여기는 이층이야!' : '일층에 왔다!'), 500) }]);
}
Object.assign(HOMEACT, { stairs: climb, stairdn: climb, toybox: o => { snd.star(); hop(o); burst(H.sc, o.x, 1.8, o.z + .5, undefined, 20, 5); talk('장난감이 가득해!') }, cake: o => { const f = o.m.userData.fire; hop(o); if (f.visible) { f.visible = false; noise(0, .35, 1800, .2); cheer(2); burst(H.sc, o.x, o.y + 1.2, o.z, undefined, 24, 5); talk('후! 촛불을 껐다!') } else { f.visible = true; snd.star(); talk('촛불을 켰다!') } },
  radio: o => { o.sing = 5; cheer(4); const l = pick([[523, 659, 784, 659, 523, 659, 784, 1047], [392, 392, 440, 392, 523, 494, 392, 523], [659, 587, 523, 587, 659, 659, 659, 784]]); [...l, ...l].forEach((f, i) => { tone(f, f, i * .28, .24, 'triangle', .16); if (i % 2 === 0) tone(f / 4, f / 4, i * .28, .2, 'sine', .16) }); talk('신나는 음악이다! 같이 춤추자!') },
  wallbow: o => { hop(o); [523, 587, 659, 784, 880].forEach((f, i) => tone(f, f, i * .12, .3, 'sine', .14)); talk('알록달록 무지개다!') }, flags: o => { hop(o); snd.yay(); talk('오늘은 신나는 잔치날!') },
  wallclock: o => { hop(o); [0, .5, 1, 1.5].forEach((t, i) => tone(i % 2 ? 900 : 1200, i % 2 ? 900 : 1200, t, .06, 'square', .1)); talk('똑딱똑딱! 시계가 간다!') }, starlight: o => { hop(o); snd.star(); burst(H.sc, o.x, o.y, o.z + .5, ['#ffd93b', '#fff2b8'], 18, 4); talk('반짝반짝 별이다!') }, dinopic: o => { hop(o); snd.roar(); talk('공룡이다! 크앙!') } });
Object.assign(HOMEACT, bathAct); // 거울, 샤워기, 수건걸이(bath.js)
const HVERB = { stairs: ['계단', '올라가기'], stairdn: ['계단', '내려가기'] };
share({ SWORD, TOYF, SHELF, shelfOf, furnPic, lazyPic, lazyPics, firstCol, mark0, undoShow, wallPlane, upPlane, HVERB });
})();
