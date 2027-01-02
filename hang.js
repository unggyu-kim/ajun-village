// 벽에 거는 자리: 뒷벽, 현관 쪽 앞벽, 왼쪽 벽, 오른쪽 벽, 손으로 세운 안쪽 벽. 벽 모양은 walls.js, 끌어서 거는 화면은 deco.js
/* 벽걸이는 뒷벽이 아니면 o.w에 벽의 종류를 적는다: l 왼쪽 벽(오른쪽을 봄), r 오른쪽 벽(왼쪽을 봄), h 옆으로 누운 안쪽 벽(앞을 봄), f 현관이 있는 앞벽(뒤를 봄. 집을 뒤에서 볼 때만 보인다).
   저장할 때는 덧붙인 글자(items의 아홉째 칸)에 'l3.42'처럼 종류와 뒷벽에서부터의 거리를 적는다. 예전 버전은 이것을 모르고 뒷벽에 보여 주지만 지우지는 않는다.
   앞벽에는 처음부터 방마다 창문이 하나씩 그려져 있다(house.js). 누르면 진짜 창문으로 바뀌고 L.fw에 그 방(층*4+c)의 자리가 1로 적힌다. 그 위에 다른 것을 걸면 숨는다 */
(() => {
share({ hangFaces, hangSet, hangRead, hangFix, hangPlace, hangCheck, hangHit, hangShow, hangOwnWin });
const ROT = { l: Math.PI / 2, r: -Math.PI / 2, h: 0, f: Math.PI }, side = w => w === 'l' || w === 'r', TOP = 5.9;
// 걸 수 있는 벽면 { w, at: 면의 x(또는 z), s~e: 벽을 따라간 처음과 끝 }. 문과 창문이 있는 곳은 빼고, 이어진 곳은 하나로 합친다
function hangFaces(p, a, ow, en = '') { // en: 그 층에 있는 현관의 자리. 거기에는 걸지 않는다
  const at = +en.slice(1), B = en[0] === 'b' ? at : -1, F = en[0] === 'f' ? at : -1, S = en[0] === 's' ? at : -1;
  const l = [], run = (n, size, zero, ok, face) => { let s = null; for (let i = 0; i <= n; i++) { const v = i < n && ok(i); if (v && s === null) s = i; if (!v && s !== null) { face(zero + s * size, zero + i * size); s = null } } };
  run(WNX, TW, RX0, c => p[c / 3 | 0] > 0 && c !== B, (s, e) => l.push({ w: '', at: WALLZ, s, e }));
  for (let d = 1; d <= RMAX; d++) run(WNX, TW, RX0, c => p[c / 3 | 0] === d && c !== F, (s, e) => l.push({ w: 'f', at: RZ0 + RD * d - .09, s, e })); // 방마다 깊이가 다르면 앞벽도 따로
  for (let b = 0; b < 5; b++) for (const w of ['l', 'r']) run(WZ, TD, RZ0, r => { const A = (p[b - 1] || 0) * 3 > r, B = (p[b] || 0) * 3 > r; return (w === 'l' ? B && !A : A && !B) && !ow[b * WZ + r] && b * WZ + r !== S }, (s, e) => l.push({ w, out: 1, at: RX0 + RW * b + (w === 'l' ? .09 : -.09), s, e }));
  for (let c = 1; c < WNX; c++) for (const w of ['l', 'r']) run(WZ, TD, RZ0, r => { const k = (c - 1) * WZ + r; return a[k] === 1 && tileOn(p, c - 1, r) && tileOn(p, c, r) }, (s, e) => l.push({ w, at: RX0 + TW * c + (w === 'l' ? .19 : -.19), s, e }));
  for (let r = 1; r < WZ; r++) run(WNX, TW, RX0, c => a[WV + (r - 1) * WNX + c] === 1 && tileOn(p, c, r - 1) && tileOn(p, c, r), (s, e) => l.push({ w: 'h', at: RZ0 + TD * r + .19, s, e }));
  return l;
}
const facesOf = (h, fl) => hangFaces(h.L.p[fl], h.wl[fl], h.ow[fl], fl ? '' : entryOf(h.L));
// 앞벽에서 x에 가장 가까운 면
function hangFront(h, fl, x) { const far = f => Math.max(f.s - x, x - f.e, 0); return facesOf(h, fl).filter(f => f.w === 'f').sort((a, b) => far(a) - far(b))[0] || null }
const along = (o, w = o.w) => side(w) ? o.z : o.x, plane = (o, w = o.w) => side(w) ? o.x : o.z;
// 그 벽면에서 벽 끝을 넘지 않는 자리
const hangFit = (f, rad, v) => { const m = Math.min(f.w ? rad * .9 : .4 + rad * .5, (f.e - f.s) / 2); return clamp(v, f.s + m, f.e - m) };
function hangSet(o, f, v, y) { o.w = f.w; o.r = ROT[f.w] || 0; v = hangFit(f, o.rad ?? 1, v); [o.x, o.z] = side(f.w) ? [f.at, v] : [v, f.at]; o.y = clamp(y, .8, 5.3) }
const hangStr = o => o.hang && o.w ? o.w + Math.max(0, o.z - RZ0).toFixed(2) : o.d;
function hangRead(o) { const m = /^([lrhf])(\d+(?:\.\d+)?)$/.exec(o.d || ''); o.w = m ? m[1] : ''; o.d = ''; o.r = m ? ROT[m[1]] : 0; o.z = m ? RZ0 + +m[2] : WALLZ }
// 앞벽은 x만 맞으면 된다. 방을 앞으로 넓히거나 줄이면 걸린 것이 새 앞벽으로 따라간다
const faceAt = (l, w, x, z) => l.find(f => f.w === w && (w === 'f' || Math.abs(f.at - (side(w) ? x : z)) < .5) && (side(w) ? z : x) > f.s - .2 && (side(w) ? z : x) < f.e + .2);
// 저장된 기록: 걸려 있던 벽이 없으면 뒷벽으로 옮긴다
function hangFix(L) { for (const i of L.items) { if (!HANG.has(i[0])) continue; const m = /^([lrhf])(\d+(?:\.\d+)?)$/.exec(i[8] || ''), fl = i[6] || 0, f = m && faceAt(hangFaces(L.p[fl], wallArr(L.wl[fl]), outArr(L.ow[fl]), fl ? '' : entryOf(L)), m[1], i[1], RZ0 + +m[2]); if (f) { if (f.w === 'f') i[8] = 'f' + (f.at - RZ0).toFixed(2); continue } i.length = Math.min(i.length, 8); i[1] = clampIn(L.p[fl], i[1], 0, .4)[0] } }
// 그 벽면에서 가까운 빈자리
function hangPlace(f, t, v, y) {
  const rad = FURN[t][1]; let b = [hangFit(f, rad, v), y], bd = 1e9; for (let i = f.s + .2; i < f.e; i += .5) for (let j = 1.6; j <= 4.6; j += .6) { const q = hangFit(f, rad, i); let c = Math.hypot(q - v, (j - y) * .6); for (const o of f.w === 'f' ? [...H.items, ...ownWins(H)] : H.items) if (o.hang && o.w === f.w && Math.abs(plane(o) - f.at) < .5) { const d = Math.hypot(q - along(o), o.own ? 0 : j - o.y), e = (rad + o.rad) * .85; if (d < e) c += 12 + (e - d) * 20 } if (c < bd) { bd = c; b = [q, j] } } return b;
}
// 벽을 고치거나 방을 없앤 다음: 걸 벽이 없어진 것은 창고에 넣는다(꽃동산 액자는 뒷벽으로)
function hangCheck(keep) { for (const fl of [0, 1]) { const l = facesOf(H, fl); for (const o of H.all.filter(o => o.fl === fl && o.w)) { const f = faceAt(l, o.w, o.x, o.z); if (!f) keep(o); else if (f.w === 'f' && o.z !== f.at) { o.z = f.at; H.put(o) } } } }
// 손가락이 가리키는 벽면. 낮춰 둔 벽은 지나간다
function hangHit(r, now) {
  let b = null; const q = new T.Vector3(), P0 = new T.Plane(); for (const f of facesOf(H, H.fl)) { if (f.w && !stands(H, f)) continue; const n = side(f.w) ? new T.Vector3(f.w === 'l' ? 1 : -1, 0, 0) : new T.Vector3(0, 0, f.w === 'f' ? -1 : 1); if (r.direction.dot(n) > -.05) continue; P0.set(n, -(n.x + n.z) * f.at); if (!r.intersectPlane(P0, q)) continue; const v = side(f.w) ? q.z : q.x, d = q.distanceTo(r.origin), ok = v >= f.s && v <= f.e && q.y > 0 && q.y < TOP; if (ok ? !b || !b.ok || d < b.d : now && !b?.ok && f.w === now.w && Math.abs(f.at - now.at) < .1 && f.s === now.s) b = { f, v, y: q.y, d, ok } } return b;
}
const wallAt = (h, w, at, v) => h.wallG[h.fl].children.find(g => g.userData.v === side(w) && Math.abs((side(w) ? g.position.x : g.position.z) - at) < .5 && Math.abs((side(w) ? g.position.z : g.position.x) - v) <= g.userData.half + .05), stands = (h, f) => f.w === 'f' ? cam.position.z < f.at - .3 : (wallAt(h, f.w, f.at, (f.s + f.e) / 2) || wallAt(h, f.w, f.at, f.s + 1))?.scale.y > .7;
// 벽이 낮아져 있는 동안이나 카메라가 뒷벽 너머로 돌아간 동안에는 걸린 것도 숨는다(walls.js의 wallStep이 부른다)
function hangShow(h) { const back = cam.position.z > WALLZ; for (const o of h.items) if (o.hang && !o.w) o.g.visible = back; else if (o.w === 'f') o.g.visible = cam.position.z < o.z - .3; else if (o.w) o.g.visible = !((wallAt(h, o.w, plane(o), along(o))?.scale.y ?? 1) < .7); for (const t of h.trim[h.fl]) if (t.win) t.win.visible = !h.items.some(o => o.w === 'f' && Math.hypot(o.x - t.win.position.x - colX(t.c), o.y - 4) < (o.rad + 1.3) * .85) }
// 앞벽에 처음부터 그려진 창문들. 걸린 것처럼 비켜 간다
const ownWins = h => h.trim[h.fl].filter(t => t.win?.visible).map(t => ({ own: 1, hang: true, w: 'f', x: colX(t.c), y: 4, z: t.z - .04, rad: 1.3 }));
// 손가락(ray)이 가리키는 그려진 창문을 진짜 창문으로 바꾼다. keep이 거짓이면 떼기만 한다. 부르기 전에 되돌리기 기록을 남긴다
function hangOwnWin(keep, before) {
  const t = H.trim[H.fl].find(t => t.g.visible && t.win?.visible && ray.intersectObject(t.win, true)[0]); if (!t) return null; if (keep && H.items.length >= ITEMMAX) { snd.no(); talk('집이 꽉 찼어! 하나를 치워 볼까?'); return null } before?.();
  H.L.fw = H.L.fw | 1 << H.fl * 4 + t.c; t.g.remove(t.win); t.win = null; return keep ? H.add(['window', colX(t.c), 4, 0, (t.c + 1) % 8, 1, H.fl, 0, 'f' + (t.z - .04 - RZ0).toFixed(2)]) : { x: colX(t.c), y: 4, z: t.z };
}
share({ hangStr, facesOf, faceAt, hangAlong: along, hangSide: side, hangFront });
})();
