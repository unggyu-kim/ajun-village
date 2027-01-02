// 화면 오른쪽 위의 작은 지도: 걸어 다니는 동안 내 둘레의 땅과 건물, 다리, 우리 집, 친구가 그림으로 보인다. 누르면 큰 지도(map.js)가 열린다
/* - 마을에서는 화면이 돌아가지 않아서(main.js의 camera) 작은 지도도 늘 위가 북쪽이다. 화면에서 오른쪽에 있는 것은 지도에서도 오른쪽에 있다
   - 글을 모르는 아이가 보는 것이라 글씨는 없다. 우리 집, 친구, 안내하는 곳(분홍)은 멀리 있어도 그쪽 가장자리에 붙어서 어느 쪽인지 알려 준다
   - 다리 한가운데에는 건너면 나오는 마을의 그림이 있다
   - 가볍게: 땅 그림(map.js의 MPG)은 처음 한 번만 종이 한 장에 그려 두고 내 둘레만 오려 붙인다. 1초에 12번까지만, 바뀐 것이 있을 때만 그린다. 건물 그림은 한 번에 하나씩, 큰 지도와 같은 것을 나누어 쓴다
   건물을 더하거나 옮길 때 map.js의 MPL만 고치면 여기에도 나온다 */
(() => {
const B = [-184, -224, 416, 322]; // 땅 그림의 범위 [왼쪽, 위, 너비, 높이]. 모든 마을이 든다. 섬은 그때그때 동그라미로 그린다
const el = $('mmap'), cv = el.querySelector('canvas'), c = cv.getContext('2d'), pics = {}, SEAC = '#8ad4f0';
let base = null, t = 0, tp = 0, w = 0, px = 0, view = 36, last = '', home = '', bump = 0;
// 그림 주소를 그릴 수 있는 그림으로. 다 읽히면 다시 그린다
const img = s => { if (!s) return null; let i = pics[s]; if (!i) { i = pics[s] = new Image(); i.onload = () => { i.ok = 1; bump++ }; i.src = s } return i.ok ? i : null };
function paintBase(k) { // k: 1미터를 몇 점으로 그릴지
  base = { k }; const i = new Image(), W = Math.round(B[2] * k), H = Math.round(B[3] * k);
  i.onload = () => { const q = document.createElement('canvas'); q.width = W; q.height = H; q.getContext('2d').drawImage(i, 0, 0, W, H); base.cv = q; bump++ };
  i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${B.join(' ')}">${Object.keys(TOWNS).filter(k => k !== 'dino').map(mpBridge).join('')}${['main', 'rain', 'sun', 'candy', 'park'].map(k => MPG[k]()).join('')}</svg>`);
}
/* ---------- 건물 그림 ---------- */
const spots = () => { const l = []; for (const k in MPL) if (k !== 'dino') for (const q of MPL[k]) l.push(q); return l }, icon = new Map();
let all = null;
function wantPic(R) { // 내 둘레에 아직 그림이 없는 건물 하나만 만든다
  let b = null, bd = R + 12; for (const q of all) { if (icon.has(q)) continue; const d = Math.hypot(q[1] - P.x, q[3] - P.z); if (d < bd) { bd = d; b = q } } if (b) { icon.set(b, (b[4] || (() => housePic(b[0])))()); bump++ } return !!b;
}
/* ---------- 그리기 ---------- */
const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() };
function face(s, x, y, r, ring) { disc(x, y, r + 2.2 * px, ring); disc(x, y, r, '#fff6df'); const i = img(s); if (!i) return; c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.drawImage(i, x - r, y - r, r * 2, r * 2); c.restore() }
// 멀리 있는 것은 둥근 가장자리로 당겨 온다 [x, y, 밖에 있는지]
function rim(x, z, s, m) { const X = (x - P.x) * s, Y = (z - P.z) * s, d = Math.hypot(X, Y), R = w / 2 - m; return d > R ? [w / 2 + X / d * R, w / 2 + Y / d * R, 1] : [w / 2 + X, w / 2 + Y, 0] }
function nib(x, y, r, col) { const a = Math.atan2(y - w / 2, x - w / 2); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(r + 6.5 * px, 0); c.lineTo(r - .5 * px, -5.5 * px); c.lineTo(r - .5 * px, 5.5 * px); c.fill(); c.restore() } // 그쪽으로 더 가라는 뾰족이
function draw(goal, pals) {
  const s = w / 2 / view, k = base.k, m = w / 2, at = (x, z) => [m + (x - P.x) * s, m + (z - P.z) * s], far = (x, z, r = 0) => Math.hypot(x - P.x, z - P.z) > view + r, pic = (i, x, y, r) => i && c.drawImage(i, x - r, y - r, r * 2, r * 2);
  c.fillStyle = SEAC; c.fillRect(0, 0, w, w);
  for (const i of SEA.isles) { if (i.calm || far(i.x, i.z, i.r + 3)) continue; const [x, y] = at(i.x, i.z), o = isOpen(i); disc(x, y, (i.r + 2) * s, '#ffffff73'); disc(x, y, i.r * s, o ? '#ffe2a3' : '#dfe6ee'); if (o) disc(x, y, i.r * .7 * s, '#8edb72') }
  if (base.cv) { // 종이 밖으로 나간 쪽은 바다. 사파리는 그림 밖을 오려 달라고 하면 아무것도 안 그린다
    const x0 = Math.max(B[0], P.x - view), z0 = Math.max(B[1], P.z - view), x1 = Math.min(B[0] + B[2], P.x + view), z1 = Math.min(B[1] + B[3], P.z + view);
    if (x1 > x0 && z1 > z0) c.drawImage(base.cv, (x0 - B[0]) * k, (z0 - B[1]) * k, (x1 - x0) * k, (z1 - z0) * k, ...at(x0, z0), (x1 - x0) * s, (z1 - z0) * s);
  }
  const hs = home && HOUSES[home], hm = hs ? [hs.x, hs.z] : [-14, -24]; for (const [q, u] of icon) if (!far(q[1], q[3], 4) && q[0] !== (home || 'home')) { const [x, y] = at(q[1], q[3]); pic(img(u), x, y, 10.5 * px) }
  const here = townAt(P.x, P.z); for (const [a, b, x, z] of ways) { if (far(x, z, 4)) continue; const [X, Y] = at(x, z), to = here === b ? a : b; disc(X, Y, 11 * px, '#fff'); pic(img(TOWNS[to].pic()), X, Y, 10 * px) }
  const put = []; { const [x, y, out] = rim(...hm, s, 19 * px); put.push([x, y, 12]); if (out) nib(x, y, 11 * px, '#3f9df5'); disc(x, y, 12 * px, '#3f9df5'); disc(x, y, 10 * px, '#eaf6ff'); pic(img(housePic(home || 'home')), x, y, 9.5 * px) } // 우리 집은 파란 동그라미
  if (goal) { const [x, y, out] = rim(goal.x, goal.z, s, 15 * px), q = (now * 1.1) % 1; c.globalAlpha = 1 - q; disc(x, y, (7 + q * 10) * px, '#ff2d8a'); c.globalAlpha = 1; if (out) nib(x, y, 7 * px, '#ff2d8a'); disc(x, y, 7.5 * px, '#fff'); disc(x, y, 5.5 * px, '#ff2d8a') }
  for (const [x0, z0, u] of pals) {
    let [x, y, out] = rim(x0, z0, s, 16 * px); if (out) for (let n = 1; n < 9 && put.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + 8) * px); n++) { const a = Math.atan2(z0 - P.z, x0 - P.x) + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .42, R = m - 16 * px; x = m + Math.cos(a) * R; y = m + Math.sin(a) * R } // 같은 쪽에 있으면 옆으로 나란히
    put.push([x, y, 8.5]); if (out) nib(x, y, 8.5 * px, '#4fbf6b'); face(u, x, y, 8.5 * px, '#4fbf6b')
  }
  const h = P.ride?.h ?? P.h; c.save(); c.translate(m, m); c.rotate(Math.PI - h); c.fillStyle = '#ff5a48'; c.strokeStyle = '#fff'; c.lineWidth = 2 * px; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -20 * px); c.lineTo(8 * px, -8 * px); c.lineTo(-8 * px, -8 * px); c.closePath(); c.stroke(); c.fill(); c.restore(); face(myFace(), m, m, 10 * px, '#ff5a48'); // 나: 보는 쪽으로 뾰족한 빨간 동그라미
}
const ways = []; // 다리 [이쪽 마을, 저쪽 마을, 가운데 x, z]
function mmStep(dt) { // main.js의 장면마다
  if ((t -= dt) > 0) return; t = .08; if (!started || mode !== 'town' || !el.offsetWidth) return;
  if (!all) { all = spots(); ways.push(['main', 'rain', 7, -71], ...BRS.map(b => [b.home, b.k, (b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2])) }
  const d = Math.min(2, Math.max(1, devicePixelRatio || 1)), W = Math.round(cv.clientWidth * d); if (!W) return; if (W !== w) { cv.width = cv.height = w = W; px = d * cv.clientWidth / 112; last = '' } if (!base || (base.cv && base.k < W / 72 * .7)) paintBase(Math.min(3, W / 72));
  const wide = P.ride?.kind === 'plane' || boatRide() ? 62 : P.ride ? 44 : 36; view = Math.abs(view - wide) < .3 ? wide : lerp(view, wide, .15); home = myHouse() || '';
  if ((tp -= .08) < 0) tp = wantPic(view) ? (JOY.on || P.ride ? 1.2 : .4) : 1.5; // 건물 그림은 가끔 하나씩. 걷는 동안에는 더 드물게 만들어 끊기지 않게
  const goal = LEAD.f && LEAD.want && now - LEAD.at < .35 && !LEAD.map ? LEAD.want : null, pals = Object.values(N.R).map(r => [...palAt(r), remoteFace(r)]).sort((a, b) => Math.hypot(b[0] - P.x, b[1] - P.z) - Math.hypot(a[0] - P.x, a[1] - P.z)).slice(-8); // 가까운 친구가 위에 오게
  const key = [P.x.toFixed(1), P.z.toFixed(1), (P.ride?.h ?? P.h).toFixed(1), view.toFixed(1), bump, home, myFace().length, S.sea.open, goal ? now.toFixed(1) : '', ...pals.map(p => [p[0].toFixed(1), p[1].toFixed(1), p[2].length])].join(); if (key === last) return; last = key; draw(goal, pals);
}
el.onclick = () => { if (GO.drag) return; snd.tap(); openMap() };
share({ mmStep });
})();
