// 화장실: 타일 벽과 타일 바닥, 거울, 샤워기, 수건걸이. 저장된 집은 벽지와 바닥을 번호로 적으므로 새것은 늘 목록 맨 뒤에 붙인다
(() => {
share({ bathGo });
const BW0 = WALLS.length, BF0 = FLOORS.length; // 여기부터 화장실 타일
WALLS.push(['#ffffff', 'Tone'], ['#ffffff', 'Tcheck', '#a9def5'], ['#ffffff', 'Tbrick'], ['#58b7e8', 'Tmos'], ['#dff4ff', 'Thalf', '#8fd6f5', 'drop'], ['#fff1f5', 'Thalf', '#ffb3cb', 'bubble'], ['#7fd0f2', 'Tsea'], ['#c8f0e2', 'Tduck']);
FLOORS.push(['#ffffff', 'Tdia', '#58a6ff'], ['#ffffff', 'Tcheck', '#a9def5'], ['#ffffff', 'Tcheck', '#ffc2d6'], ['#58b7e8', 'Tmos'], ['#d3f0fc', 'Tdrop'], ['#bfeadb', 'Tone'], ['#7fd0f2', 'Tsea'], ['#c9ced8', 'Tbig']);
const BPIC = {
  drop: (c, x, y, s) => { c.fillStyle = '#4fb4ee'; c.beginPath(); c.arc(x, y + s * .12, s * .24, -.5, 3.64); c.lineTo(x, y - s * .36); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - s * .08, y + s * .1, s * .06, 0, 7); c.fill() },
  bubble: (c, x, y, s) => { c.strokeStyle = '#ff9cc0'; c.fillStyle = '#ffffff'; c.lineWidth = s * .06; c.beginPath(); c.arc(x, y, s * .26, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y, s * .15, 3.4, 4.5); c.stroke() },
  fish: (c, x, y, s, q = '#ff8a3d') => { c.fillStyle = q; c.beginPath(); c.moveTo(x + s * .1, y); c.lineTo(x + s * .4, y - s * .2); c.lineTo(x + s * .4, y + s * .2); c.fill(); c.beginPath(); c.ellipse(x - s * .06, y, s * .28, s * .19, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - s * .18, y - s * .04, s * .07, 0, 7); c.fill(); c.fillStyle = '#2f3550'; c.beginPath(); c.arc(x - s * .19, y - s * .04, s * .035, 0, 7); c.fill() },
  duck: (c, x, y, s) => { c.fillStyle = '#ffd02e'; c.beginPath(); c.ellipse(x + s * .05, y + s * .13, s * .29, s * .18, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x - s * .12, y - s * .12, s * .17, 0, 7); c.fill(); c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(x - s * .26, y - s * .17); c.lineTo(x - s * .42, y - s * .08); c.lineTo(x - s * .26, y - s * .04); c.fill(); c.fillStyle = '#2f3550'; c.beginPath(); c.arc(x - s * .16, y - s * .16, s * .035, 0, 7); c.fill() }
};
// 타일 한 장: 색을 칠하고 왼쪽 위는 밝게, 오른쪽 아래는 어둡게. 타일 사이는 줄눈이 보인다
function bTile(c, x, y, w, h, q) { const g = Math.min(w, h) > 40 ? 2 : 1.5; c.fillStyle = q; c.fillRect(x + g, y + g, w - g * 2, h - g * 2); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + g, y + g, w - g * 2, g); c.fillRect(x + g, y + g, g, h - g * 2); c.fillStyle = 'rgba(40,70,110,.1)'; c.fillRect(x + g, y + h - g * 2, w - g * 2, g); c.fillRect(x + w - g * 2, y + g, g, h - g * 2) }
// 벽은 타일 14 x 9장, 바닥은 12 x 12장이라 옆방과 이어지고, 바닥을 한 칸씩 칠해도 타일이 잘리지 않는다
function bathTex([bg, k, q2, pic], X, Y) {
  const S = X > 12 ? 64 : 48, dark = bg === '#58b7e8' || bg === '#7fd0f2'; return canvasTex(X * S, Y * S, (c, w, h) => {
    c.fillStyle = dark ? '#e3f6ff' : k === 'Tbig' ? '#9aa1b2' : '#bccbd8'; c.fillRect(0, 0, w, h); const at = (x, y, n) => ((x * 7 + y * 13 + x * y * 5) % n + n) % n, M = ['#3f9fd8', '#58b7e8', '#7fd0f2', '#a8e2f7', '#4aa9df'];
    if (k === 'Tmos') { const s = S / 2; for (let y = 0; y < Y * 2; y++) for (let x = 0; x < X * 2; x++) bTile(c, x * s, y * s, s, s, at(x, y, 11) === 0 ? '#ffffff' : M[at(x, y, 5)]); return }
    if (k === 'Tbrick') { const H = S / 2, W2 = S * 2; for (let y = 0; y < Y * 2; y++) for (let x = -1; x < X / 2; x++) bTile(c, (x + y % 2 / 2) * W2, y * H, W2, H, bg); return }
    if (k === 'Tbig') { const s = S * 2; for (let y = 0; y < Y / 2; y++) for (let x = 0; x < X / 2; x++) { bTile(c, x * s, y * s, s, s, ['#d3d8e1', '#c9ced8', '#dde1e8'][at(x, y, 3)]); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) c.fillRect(x * s + 8 + (i * 37 + x * 11) % (s - 18), y * s + 8 + (i * 53 + y * 17) % (s - 18), 4, 4) } return }
    const mid = 3; if (k === 'Thalf') { c.fillStyle = bg; c.fillRect(0, 0, w, mid * S) } // 위는 벽지, 가운데는 띠, 아래는 타일
    for (let y = k === 'Thalf' ? mid : 0; y < Y; y++) for (let x = 0; x < X; x++) {
      let q = bg; if (k === 'Tcheck') q = (x + y) % 2 ? q2 : bg; if (k === 'Thalf') q = y === mid ? q2 : '#ffffff'; if (k === 'Tsea') q = ['#7fd0f2', '#8fd9f6', '#73c7ee'][at(x, y, 3)]; if (k === 'Tduck') q = (x + y) % 2 ? '#d9f6ec' : bg; bTile(c, x * S, y * S, S, S, q);
    }
    const put = (f, x, y, s = S, ...a) => BPIC[f](c, (x + .5) * S, (y + .5) * S, s, ...a);
    if (k === 'Thalf') for (let y = 0; y < mid; y++) for (let x = y % 2; x < X; x += 2) put(pic, x, y, S * .8);
    if (k === 'Tdrop') for (let y = 0; y < Y; y++) for (let x = y % 2 * 2; x < X; x += 4) y % 2 === 0 || x % 4 === 2 ? put('drop', x, y) : 0;
    if (k === 'Tduck') for (let y = 1; y < Y; y += 2) for (let x = (y >> 1) % 2 * 2; x < X - 1; x += 4) put('duck', x, y, S * 1.05);
    if (k === 'Tsea') for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const n = (x + y * 3) % 7; if (n === 0 && y % 2) put('fish', x, y, S * 1.05, ['#ff8a3d', '#ffd02e', '#ff86b5'][at(x, y, 3)]); if (n === 3 && y % 2 === 0) for (const [a, b, r] of [[.3, .65, .13], [.62, .35, .09], [.7, .72, .06]]) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.beginPath(); c.arc((x + a) * S, (y + b) * S, r * S, 0, 7); c.stroke() } }
    if (k === 'Tdia') for (let y = 0; y <= Y; y++) for (let x = 0; x <= X; x++) { const r = S * .24; c.fillStyle = (x + y) % 2 ? '#9fd4fb' : q2; c.beginPath(); c.moveTo(x * S - r, y * S); c.lineTo(x * S, y * S - r); c.lineTo(x * S + r, y * S); c.lineTo(x * S, y * S + r); c.fill() }
  });
}
const bathWall = w => bathTex(w, 14, 9), bathFloor = w => bathTex(w, 12, 12), isTile = w => w[1][0] === 'T';
// 벽지와 바닥 목록 맨 앞의 단추: 누르면 화장실 타일이 있는 곳으로 간다
const bathJump = t => `<button data-bath="${t === 'wall' ? BW0 : BF0}"><img alt="" src="${thumb('ftoilet', () => makeFurn('toilet', FCOL[firstCol('toilet')]))}"><span>화장실</span></button>`;
function bathGo(i) { const l = $('decolist'), b = l.querySelector(`[data-i="${i}"]`); snd.tap(); if (b) l.scrollTo({ left: l.scrollLeft + b.getBoundingClientRect().left - l.getBoundingClientRect().left - 6, behavior: 'smooth' }) }

/* ---------- 없던 가구 ---------- */
const bathHang = {
  mirror: ['거울', .9, (g, c) => { add(g, rbox(1.7, 2.2, .16, .3), c, 0, 0, .03); add(g, rbox(1.4, 1.9, .1, .22), mat('#d5f1ff', { roughness: .2, emissive: '#9fdcf7', emissiveIntensity: .35 }), 0, 0, .09, { flat: 1 }); for (const [x, h] of [[-.28, .9], [-.05, .5]]) add(g, rbox(.1, h, .04, .02), mat('#ffffff', { transparent: true, opacity: .75 }), x, .25, .15, { r: [0, 0, -.6], flat: 1 }) }],
  towel: ['수건걸이', 1, (g, c) => { add(g, cyl(.06, .06, 2, 14), '#aeb6cc', 0, .7, .32, { r: [0, 0, 1.57] }); for (const s of [-1, 1]) { add(g, cyl(.05, .05, .3, 10), '#aeb6cc', s * .95, .7, .17, { r: [1.57, 0, 0] }); add(g, cyl(.14, .14, .06, 18), '#aeb6cc', s * .95, .7, .04, { r: [1.57, 0, 0] }) } add(g, rbox(.85, 1.45, .2, .08), c, -.4, .05, .32); add(g, rbox(.87, .12, .22, .04), W, -.4, -.45, .32); add(g, rbox(.6, 1, .2, .08), c === W ? '#8fd6f5' : W, .48, .27, .32); add(g, rbox(.62, .1, .22, .04), c === W ? W : c, .48, -.05, .32) }]
};
Object.assign(FURN, bathHang, {
  shower: ['샤워기', 1.1, (g, c) => { const q = '#aeb6cc', m = mat('#bfeaff', { transparent: true, opacity: .35, roughness: .1 }); add(g, rbox(2.2, .22, 2, .1), W, 0, .12); add(g, cyl(.16, .16, .04, 18), q, 0, .25, .2); add(g, rbox(2.18, 3.8, .1, .04), c, 0, 2.1, -.95); add(g, rbox(1.9, 3.5, .06, .03), W, 0, 2.1, -.9); add(g, rbox(.08, 3.7, 1.8, .03), m, -1.04, 2.1, 0, { flat: 1 }); add(g, cyl(.06, .06, 3, 12), q, 0, 2.3, -.78); add(g, cyl(.05, .05, .75, 12), q, 0, 3.8, -.45, { r: [1.57, 0, 0] }); add(g, cyl(.14, .42, .22, 24), q, 0, 3.7, -.1); add(g, cyl(.18, .18, .14, 18), c === W ? '#58a6ff' : c, 0, 1.6, -.74, { r: [1.57, 0, 0] }); add(g, rbox(.5, .08, .28, .03), q, .65, 2, -.75); add(g, rbox(.18, .36, .18, .05), '#ffd93b', .55, 2.2, -.75); add(g, rbox(.18, .28, .18, .05), '#ff86b5', .78, 2.17, -.75) }]
});
for (const k in bathHang) HANG.add(k);
const bathAct = {
  mirror: o => { hop(o); kid.pose = 'work'; P.h = Math.PI; kid.g.rotation.y = Math.PI; snd.star(); burst(H.sc, o.x, o.y, o.z + .6, ['#fff', '#cdeeff', '#ffe28a'], 16, 3); talk('멋지다!'); chain([1.5], [.01, () => { place(P.x, P.z, 0); cheer() }]) },
  towel: o => { hop(o); snd.tap(); burst(H.sc, o.x, o.y, o.z + .6, ['#fff', '#ffd9ec'], 12, 3); cheer(); talk('뽀송뽀송! 깨끗해졌어!') },
  shower: o => { attach(o.m, 0, .24, .1, 'stand'); kid.g.scale.setScalar(1 / o.g.scale.x); snd.water(); talk('아이 시원해!'); for (let i = 0; i < 9; i++) setTimeout(() => { if (mode !== 'home') return; if (i % 2) snd.bubble(); const a = H.sc, k = SIZE[o.s]; burst(a, o.x, .06 + 3.4 * k, o.z, ['#8fd6ff', '#cdeeff', '#fff'], 12, 1.6, 0) }, i * 380); chain([3.6], [.01, () => { detach(...back(o), 0); cheer(2); snd.yay() }]) }
};
share({ bathWall, bathFloor, isTile, bathJump, bathAct });
})();
