// 키즈카페: 무지개마을에 있는 커다란 실내 놀이터. 걸어 들어가서 볼풀장을 헤치고, 미끄럼틀을 타고, 트램펄린을 뛰고, 인형을 뽑는다
/* 안은 박물관(museum.js)처럼 앞이 트인 방 하나다. 왼쪽부터 볼풀장과 미끄럼틀, 인형 뽑기(claw.js), 놀이 탁자 둘, 트램펄린.
   zn이 지금 있는 곳이다: floor 바닥, pit 공 속, lane 계단과 미끄럼틀 위, tramp 트램펄린, claw 뽑기 기계 앞, duck 흔들 오리.
   볼풀의 공은 하나하나 부딪히는 진짜 공이라서 아이와 친구가 지나가면 밀린다. 접속한 친구는 CAFEM 번호로 안에서 만난다(net.js). 들어가는 것은 공짜이고 인형 뽑기만 별을 낸다 */
let openCafe; // 다른 파일도 읽고 바꾸는 값
(() => {
const CAFEM = 19, CX = 8.5, CZ = -172, AT = [CX, -165]; // net.js의 where와 겹치지 않는 번호, 마을에서 건물 자리와 문 앞
const X1 = 25, ZB = -7.5, ZF = 7.4, PX = -18, PZ = -2, PW = 4.8, PD = 3.6, RIM = 1, LZ = -3.6, LX0 = -4.6, LX1 = -7.8, LX2 = -10.4, LY = 2.6; // 방, 볼풀, 계단(LX0~LX1)과 꼭대기(LX1~LX2)
const TX = 16.8, TZ = -1.6, TW = 5, TD = 4, TY = .6, GR = 15, DX = 12.2, DZ = 5.3, COL = ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76', '#ff9a3d', '#b98af0'];
const OBS = [[5.6, 5.3, 1.3], [DX, DZ, 1.2], [-9.6, 5.8, .9], [22.4, 5.4, .8]], BOX = [[-7.5, -6.1, 3, 1.45], [.2, -5.1, 2.95, 2.2], [6, -6, 1.5, 1.2], [9.4, -6, 1.5, 1.2]];
let SET = null, cafeM = null;
const TAB = { stack: [6, '블럭쌓기'], keeper: [9.4, '가게 놀이'] };

/* ---------- 마을에 있는 건물 ---------- */
function cafeTown() {
  const g = V.build({ wall: '#fff1d6', roof: '#ff86b5', name: '키즈카페', door: '#58a6ff', w: 13, d: 7, kind: 'flat' }, CX, CZ, '키즈카페', () => openCafe()), q = grp(g); g.userData.act.v = '들어가기';
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) add(q, ball(.42, 14), COL[(i + (s > 0 ? 3 : 0)) % 6], s * (2.2 - Math.max(0, i - 4) * .55), .4 + i * .72 - Math.max(0, i - 4) * .22, 4.1); add(q, rbox(2.2, .5, 1.1, .2), '#58a6ff', s * 4.7, .25, 4.1); for (let i = 0; i < 9; i++) add(q, ball(.24, 10), COL[(i * 5 + 2) % 6], s * 4.7 + (i % 5 - 2) * .4, .6 + (i > 4 ? .2 : 0), 4.1 + (i % 2 - .5) * .4) }
  add(q, tube([[5.6, 5.4, -1], [7.4, 5, -.4], [7.7, 3.6, .8], [7.3, 2, 1.8], [7.4, .9, 3.2]], [.75, .75, .75, .75, .75], 30, 18), '#ffb01f'); add(q, torus(.78, .16), '#ff7a59', 7.4, .95, 3.2, { r: [.25, 0, 0] }); for (const [x, c, h] of [[-4.6, '#ff5a80', 7.6], [-3.9, '#58a6ff', 8.4], [-5.3, '#ffd93b', 8.2]]) { add(q, cyl(.03, .03, h - 5.2, 6), W, x, (h + 5.2) / 2, 0); add(q, ball(.55, 16), c, x, h, 0, { s: [1, 1.15, 1] }) } bake([q], stillMat);
  makePaths([[CX, -163.6, 3.4, 5]]); KEEP.push([CX, CZ + 1, 10, 7]);
}

/* ---------- 안: 한 번 만들어 두고 다시 열 때 그대로 쓴다 ---------- */
function build() {
  const all = grp(), g = grp(all), t = floorTex(['#ffe0b0', 'check']); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 2.2);
  add(g, rbox(X1 * 2, 9.6, .4, .05), '#bfe4ff', 0, 4.8, ZB - .3); add(g, rbox(X1 * 2, 2.2, .14, .05), '#ffd7e6', 0, 1.1, ZB - .06); add(g, rbox(X1 * 2, .22, .24, .06), W, 0, 2.25, ZB - .04); add(g, rbox(X1 * 2, .4, .3, .1), W, 0, 8.6, ZB); for (const s of [-1, 1]) { add(g, rbox(.5, 9.6, 15, .05), s < 0 ? '#d6f3cf' : '#e6dcff', s * (X1 + .2), 4.8, 0); add(g, rbox(.3, .5, 14.6, .06), W, s * X1, .25, 0) }
  for (let i = 0; i < 26; i++) add(g, G('bunt', () => new T.ConeGeometry(.42, .8, 3)), COL[i % 6], -23.5 + i * 1.88, 7.9 - Math.abs(Math.sin(i * .6)) * .35, ZB + .1, { r: [Math.PI, 0, 0], s: [1, 1, .3] });
  for (const [x, y, s] of [[-21, 5.6, 1], [-12.8, 6.4, .8], [13, 6.2, .9], [21.4, 5.4, 1]]) for (const [a, b, r] of [[0, 0, .9], [-.9, -.2, .65], [.9, -.2, .7], [.35, .4, .6]]) add(g, ball(r * s, 18), W, x + a * s, y + b * s, ZB - .05, { s: [1, .8, .12] });
  for (let q = -12; q < 13; q++) if (Math.abs(q) > 1) { add(g, cyl(.13, .16, .9, 12), W, q * 2, .45, ZF + .2); add(g, ball(.2, 12), COL[(q + 12) % 6], q * 2, .98, ZF + .2) } for (const s of [-1, 1]) add(g, rbox(21.4, .18, .14, .06), '#ff9cc6', s * 14.5, .62, ZF + .2);
  add(g, rbox(4.4, .08, 2, .04), '#58a6ff', 0, .03, 6.5, { flat: 1 }); add(g, rbox(4, .1, 1.6, .03), '#cfe8ff', 0, .035, 6.5, { flat: 1 });
  // 볼풀장 울타리: 푹신한 통나무 네 개와 모서리 공
  for (const [x, z, w, d, c] of [[PX, PZ + PD + .25, PW * 2 + 1, .5, '#58a6ff'], [PX, PZ - PD - .25, PW * 2 + 1, .5, '#58a6ff'], [PX - PW - .25, PZ, .5, PD * 2, '#ff9a3d'], [PX + PW + .25, PZ, .5, PD * 2, '#ff9a3d']]) { add(g, rbox(w, RIM, d, .18), c, x, RIM / 2, z); add(g, rbox(w - .1, .14, d + .06, .06), W, x, RIM * .5, z) } for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, ball(.48, 18), '#ffd93b', PX + a * (PW + .25), RIM + .1, PZ + b * (PD + .25)); add(g, rbox(PW * 2, .06, PD * 2, .02), '#bfe0ff', PX, .03, PZ, { flat: 1 });
  // 계단과 미끄럼틀
  for (let i = 0; i < 6; i++) { const h = LY * (i + 1) / 6, w = (LX0 - LX1) / 6; add(g, rbox(w + .04, h, 2.1, .08), COL[i], LX0 - w * (i + .5), h / 2, LZ) } add(g, rbox(LX1 - LX2, LY, 2.1, .12), '#7c6bf0', (LX1 + LX2) / 2, LY / 2, LZ); add(g, rbox(1.3, 1.5, .1, .3), '#4b3db0', (LX1 + LX2) / 2, .85, LZ + 1.05);
  for (const s of [-1, 1]) { for (const x of [LX1, LX2]) { add(g, cyl(.12, .12, s < 0 ? 3.4 : 1.1, 12), '#ffd93b', x, LY + (s < 0 ? 1.7 : .55), LZ + s * 1.05) } add(g, rbox(LX1 - LX2, .14, .12, .05), '#ffd93b', (LX1 + LX2) / 2, LY + 1, LZ + s * 1.05); add(g, tube([[LX0, 1, LZ + s * 1.06], [LX1, LY + 1, LZ + s * 1.06]], [.08, .08], 6, 10), '#ffd93b'); add(g, cyl(.08, .08, 1, 10), '#ffd93b', LX0, .5, LZ + s * 1.06) }
  add(g, cyl(.02, 1.9, 1.5, 4), '#ff5a80', (LX1 + LX2) / 2, LY + 4.1, LZ - .7, { r: [0, .785, 0] }); for (const x of [LX1, LX2]) add(g, cyl(.1, .1, 3.4, 10), '#ffd93b', x, LY + 1.7, LZ - 1.9);
  { const q = grp(g, -12.05, 1.86, LZ); q.rotation.z = .4; add(q, rbox(3.9, .16, 1.5, .06), '#ffb01f'); for (const s of [-1, 1]) add(q, rbox(3.9, .5, .18, .08), '#ff7a59', 0, .18, s * .8); add(g, rbox(.9, .16, 1.5, .06), '#ffb01f', -14.1, 1.08, LZ); for (const s of [-1, 1]) add(g, rbox(.9, .4, .18, .08), '#ff7a59', -14.1, 1.2, LZ + s * .8) }
  add(g, rbox(6, 4.4, .3, .12), '#8fd68a', -7.6, 2.2, ZB + .2); for (let i = 0; i < 14; i++) add(g, ball(.2, 10), COL[i % 6], -10.1 + i % 7 * .84, 2.9 + (i / 7 | 0) * .8, ZB + .4, { s: [1.2, .9, .7] });
  // 트램펄린 테두리
  for (const [x, z, w, d] of [[TX, TZ + TD + .3, TW * 2 + 1.4, .8], [TX, TZ - TD - .3, TW * 2 + 1.4, .8], [TX - TW - .3, TZ, .8, TD * 2], [TX + TW + .3, TZ, .8, TD * 2]]) { add(g, rbox(w, .26, d, .12), '#5ccf76', x, TY, z); add(g, rbox(w - .3, TY, d - .5, .05), '#3b6fd8', x, TY / 2, z) } for (const a of [-1, 1]) { add(g, cyl(.16, .16, 6.4, 14), '#ffb01f', TX + a * (TW + .5), 3.2, TZ - TD - .5); add(g, ball(.3, 14), '#ff5a80', TX + a * (TW + .5), 6.5, TZ - TD - .5) } add(g, rbox(TW * 2 + 1, .16, .16, .06), '#ffb01f', TX, 6.3, TZ - TD - .5);
  // 놀이 탁자, 신발장, 계산대, 화분, 의자
  for (const k in TAB) { const [x] = TAB[k], c = k === 'stack' ? '#58a6ff' : '#ff9a3d'; add(g, cyl(1.25, 1.25, .18, 30), '#fff8ea', x, 1.15, -6); add(g, cyl(1.28, 1.28, .09, 30), c, x, 1.06, -6); add(g, cyl(.22, .5, 1.05, 18), c, x, .52, -6); for (const s of [-1, 1]) add(g, cyl(.42, .36, .6, 18), COL[s > 0 ? 3 : 0], x + s * 1.5, .3, -5.1) }
  { const b = stackToy(); b.scale.setScalar(.4); b.position.set(6, 1.24, -6); g.add(b) } ['apple', 'banana', 'berry', 'carrot'].forEach((k, i) => { const f = mk(FOOD[k][1]); f.scale.multiplyScalar(.42); f.position.set(8.8 + i * .42, 1.45, -5.9 + i % 2 * .35); g.add(f) });
  add(g, rbox(3, 1.3, .9, .12), '#c98a52', -4.6, .65, 6.1); for (let i = 0; i < 3; i++) { add(g, rbox(.84, .9, .1, .04), '#fff3dc', -5.55 + i * .95, .7, 5.68); add(g, rbox(.84, .9, .1, .04), '#fff3dc', -5.55 + i * .95, .7, 6.52); for (const s of [-.17, .17]) add(g, rbox(.26, .2, .44, .09), COL[i * 2], -5.55 + i * .95 + s, 1.42, 6.1) }
  add(g, rbox(2.4, 1.2, 1, .16), '#ff86b5', 5.6, .6, 5.4); add(g, rbox(2.6, .16, 1.2, .07), W, 5.6, 1.26, 5.4); add(g, ball(.3, 16), '#ffd93b', 4.9, 1.5, 5.4); for (const [x, z] of [[-9.6, 5.8], [22.4, 5.4]]) { add(g, cyl(.62, .46, .9, 20), '#58a6ff', x, .45, z); for (let i = 0; i < 8; i++) add(g, ball(.46, 12), i % 2 ? '#3fae67' : '#5ccf76', x + Math.sin(i * .9) * .42, 1.2 + i % 3 * .42, z + Math.cos(i * .9) * .36) }
  bake([g]); const f = add(all, new T.PlaneGeometry(X1 * 2, 15.4), texMat(t), 0, 0, .1, { r: [-1.57, 0, 0], flat: 1 }); f.userData.still3 = 1; add(all, new T.PlaneGeometry(150, 40), '#f3d9b0', 0, -.04, 20, { r: [-1.57, 0, 0], flat: 1 }); sign(all, '볼풀장', '#58a6ff', 3.4, PX, 7, ZB + .2); sign(all, '트램펄린', '#5ccf76', 3.8, TX, 7.4, ZB + .2); return all;
}

/* ---------- 볼풀의 공: 자리만 기억하고 서로 밀어내는 셈 ---------- */
function makeBalls(par) {
  const N0 = 340, R = .27, D = R * 2, x = new Float32Array(N0), y = x.slice(), z = x.slice(), a = x.slice(), b = x.slice(), c = x.slice(), nx = Math.ceil(PW * 2 / D), nz = Math.ceil(PD * 2 / D), ny = 8, hd = new Int16Array(nx * ny * nz), nt = new Int16Array(N0), dm = new T.Object3D(), col = new T.Color(), im = new T.InstancedMesh(ball(R, 12), new T.MeshStandardMaterial({ roughness: .45 }), N0); let hot = 2, acc = 0;
  for (let i = 0; i < N0; i++) { a[i] = x[i] = PX + rnd(-1, 1) * (PW - .4); b[i] = y[i] = .3 + i / N0 * 1.8; c[i] = z[i] = PZ + rnd(-1, 1) * (PD - .4); im.setColorAt(i, col.set(COL[i % 6])) } im.receiveShadow = true; im.frustumCulled = false; im.raycast = () => { }; par.add(im);
  const cl = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v | 0, at = i => cl((x[i] - PX + PW) / D, nx) + nx * (cl(y[i] / D, ny) + ny * cl((z[i] - PZ + PD) / D, nz));
  const one = push => {
    for (let i = 0; i < N0; i++) { const u = x[i] - a[i], v = Math.min(y[i] - b[i], .2), w = z[i] - c[i]; /* 갑자기 밀린 공이 천장까지 솟지 않게 */ a[i] = x[i]; b[i] = y[i]; c[i] = z[i]; const q = u * u + v * v + w * w < 9e-6 ? .5 : .975; x[i] += u * q; y[i] += v * q - .0042; z[i] += w * q }
    for (let n = 0; n < 3; n++) {
      hd.fill(-1); for (let i = 0; i < N0; i++) { const q = at(i); nt[i] = hd[q]; hd[q] = i }
      for (let i = 0; i < N0; i++) {
        const gx = cl((x[i] - PX + PW) / D, nx), gy = cl(y[i] / D, ny), gz = cl((z[i] - PZ + PD) / D, nz);
        for (let p = Math.max(0, gz - 1); p < nz && p < gz + 2; p++) for (let q = Math.max(0, gy - 1); q < ny && q < gy + 2; q++) for (let r = Math.max(0, gx - 1); r < nx && r < gx + 2; r++) for (let j = hd[r + nx * (q + ny * p)]; j >= 0; j = nt[j]) { if (j <= i) continue; const u = x[j] - x[i], v = y[j] - y[i], w = z[j] - z[i], e = u * u + v * v + w * w; if (e >= D * D || e < 1e-8) continue; const s = Math.sqrt(e), k = (D - s) / s * .5; x[i] -= u * k; y[i] -= v * k; z[i] -= w * k; x[j] += u * k; y[j] += v * k; z[j] += w * k }
        for (const [u0, v0, w0, r0] of push) { const u = x[i] - u0, v = y[i] - v0, w = z[i] - w0, e = u * u + v * v + w * w, r = r0 + R; if (e < r * r && e > 1e-8) { const k = (r - Math.sqrt(e)) / Math.sqrt(e); x[i] += u * k; y[i] += v * k; z[i] += w * k } }
        x[i] = clamp(x[i], PX - PW + R, PX + PW - R); z[i] = clamp(z[i], PZ - PD + R, PZ + PD - R); if (y[i] < R) { y[i] = R; a[i] += (x[i] - a[i]) * .1; c[i] += (z[i] - c[i]) * .1 }
      }
    }
  };
  const show = () => { for (let i = 0; i < N0; i++) { dm.position.set(x[i], y[i], z[i]); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix) } im.instanceMatrix.needsUpdate = true };
  for (let i = 0; i < 60; i++) one([]); show();
  return { x, y, z, im, wake(t = 2) { hot = Math.max(hot, t) }, kick(u, w, r, v, up = 1) { hot = 2.5; for (let i = 0; i < N0; i++) { const p = x[i] - u, q = z[i] - w, e = Math.hypot(p, q); if (e < r) { const s = v * (1 - e / r) / 60; b[i] = y[i] - s * up * rnd(.6, 1.2); a[i] = x[i] - p / (e + .1) * s * .5; c[i] = z[i] - q / (e + .1) * s * .5 } } },
    step(dt, push) { if ((hot -= dt) < 0) return; acc = Math.min(acc + dt, .034); let n = 0; while (acc >= 1 / 60) { acc -= 1 / 60; one(push); n = 1 } if (n) show() } };
}

/* ---------- 들어가기: from은 안에서 다른 놀이를 하고 돌아올 때 설 자리 ---------- */
openCafe = function (from) { // from은 [x, z]. 다른 놀이를 하다 돌아온 자리이고, 세 번째 값이 있으면 친구와 손잡고 막 들어온 것
  const sc = new T.Scene(), m = cafeM = { sc, lum: [2.4, 1.5, [5, 15, 11], 13], home: [...AT, '키즈카페에 또 오자!'], joy: 1, zoom: 1, tune: 'play', air: 'cafe', bar: 1, nm: CAFEM }, k = kid.g.position, gone = []; sc.background = new T.Color('#f6e4c6'); SET ??= build(); sc.add(SET);
  let zn = 'floor', hd = from && !from[2] ? 0 : Math.PI, near = null, idle = 0, st = 0, hop1 = null, goal = null, camK = 0, rush = 0, told = {}, gy = 0;
  const once = (q, t) => { if (!told[q]) { told[q] = 1; talk(t) } };

  /* 볼풀장과 숨은 오리 */
  const B = makeBalls(sc), ducks = Array.from({ length: 5 }, (_, i) => { const g = grp(sc), q = duckM(g); bake([q]); g.scale.setScalar(.62); return { g, i, on: 0 } }); let got = 0, prize = 0, rest = 0, wob = 0;
  const hide = () => { got = 0; ducks.forEach((d, i) => { d.on = 0; d.x = PX - PW + 1 + (i + rnd(.15, .85)) * (PW * 2 - 2) / 5; d.z = PZ + rnd(-1, 1) * (PD - 1); d.g.visible = false }) }; hide();
  const find1 = d => { d.on = 1; d.t = 0; d.p = [d.x, .7, d.z]; d.g.visible = true; got++; B.kick(d.x, d.z, 1.5, 7); snd.star(); tone(720, 420, .05, .12, 'square', .07); tone(700, 400, .22, .14, 'square', .07); burst(sc, d.x, 1.5, d.z, ['#ffd93b', '#fff'], 12, 4); info(); if (got < 5) talk(got === 1 ? '꽥꽥! 오리를 찾았다!' : `오리 ${['두', '세', '네'][got - 2]} 마리!`); else { rest = 7; snd.yay(); kid.feel('joy', 3); talk('오리를 모두 찾았어!'); if (!prize) { prize = 1; stars(2) } } };

  /* 트램펄린: 출렁이는 천과 터뜨리는 풍선 */
  const mg = new T.PlaneGeometry(TW * 2, TD * 2, 22, 18); mg.rotateX(-Math.PI / 2); const matM = new T.MeshStandardMaterial({ color: '#3d55c9', roughness: .6 }), cloth = new T.Mesh(mg, matM); gone.push(mg, matM); cloth.position.set(TX, TY + .06, TZ); cloth.receiveShadow = true; cloth.userData.still3 = 1; sc.add(cloth); const star = add(sc, torus(1.3, .09), '#ffd93b', TX, TY + .1, TZ, { r: [1.57, 0, 0], flat: 1 });
  let vy = 0, air = 0, pow = 0, want = -9, dent = 0, dv = 0, spin = 0, over = 0, popN = 0, prize2 = 0, back = 0; const bal = Array.from({ length: 7 }, (_, i) => { const g = grp(sc, TX + (i - 3) * 1.35, [4.1, 5.3, 6.4, 4.7, 6.9, 5.7, 4.3][i], TZ + [-.8, .9, -.2, 1.3, .4, -1, .8][i]); add(g, ball(.52, 18), COL[i % 6], 0, 0, 0, { s: [1, 1.15, 1] }); add(g, cyl(.02, .09, .12, 8), COL[i % 6], 0, -.62); add(g, cyl(.012, .012, 1, 5), W, 0, -1.15); return { g, y: g.position.y, on: 1 } });
  const pop1 = b => { b.on = 0; b.g.visible = false; popN++; snd.pop(); noise(0, .07, 1800, .2); const p = b.g.position; burst(sc, p.x, p.y, p.z, undefined, 18, 5); info(); if (popN === 7) { back = 5; snd.yay(); talk('풍선을 모두 터뜨렸어!'); if (!prize2) { prize2 = 1; stars(2) } } else if (popN === 1) talk('펑! 더 높이 뛰어 보자!') };

  /* 인형 뽑기 기계, 흔들 오리, 일하는 밤톨이와 놀러 온 친구들 */
  const C = clawM(sc, .2, -5.1), prizeG = { g: null }, H = { bar: () => bar(), hand: () => [k.x, k.y + 2.85, k.z + .1], give: g => { prizeG.g = g; kid.pose = g ? 'lift' : 'stand'; if (g) kid.feel('joy', 3); info() } };
  const rk = grp(sc, DX, .1, DZ), rd = grp(rk); { const q = duckM(rd); q.scale.setScalar(2); q.position.y = .35; for (const s of [-1, 1]) add(rd, tube([[s * .5, .55, -1.5], [s * .5, .14, -.8], [s * .5, .02, 0], [s * .5, .14, .8], [s * .5, .55, 1.5]], [.1, .1, .1, .1, .1], 20, 10), '#ff7a59'); add(rd, rbox(1.1, .16, .9, .08), '#ff9cc6', 0, 1.55, -.15); bake([rd]) } let ra = 0, rv = 0, rhit = 0;
  const bam = snPal('bam', 2.5), vis = [['chum', 2.3, [[3, 2], [9, 3.6], [8, -3], [3, 4]]], ['gil', 2.4, [[-3, 4], [-7, 2], [-11, 3.6], [-2, 1]]]].map(([n, h, l], i) => { const o = snPal(n, h); return Object.assign(o, { x: l[0][0], z: l[0][1], l, i: 0, w: 2 + i * 3, h: 0 }) }); bam.g.position.set(5.6, 0, 6.2); bam.g.rotation.y = 0; for (const o of [bam, ...vis]) { sc.add(o.g); o.g.userData.cf = o } sc.add(bam.g); bam.g.position.set(7.6, 0, 5); bam.g.rotation.y = -.3;

  /* 단추와 글씨 */
  const info = () => $('mini-info').textContent = zn === 'pit' ? `숨은 오리 ${got} / 5` : zn === 'tramp' ? `풍선 ${popN} / 7` : zn === 'claw' ? `모은 인형 ${DOLLS.filter((_, i) => S.pay.fig['k' + i]).length} / ${DOLLS.length}` : '키즈카페';
  const btn = (k, pic, t, c = '') => `<button data-cf="${k}" class="want ${c}">${pic}<span>${t}</span></button>`, im = s => `<img alt="" src="${s}">`, jumpPic = () => thumb('cfjump', () => mk(g => { add(g, cyl(1.5, 1.5, .25, 30), '#5ccf76', 0, .1); add(g, cyl(1.2, 1.2, .28, 30), '#3d55c9', 0, .1); add(g, cyl(.02, .7, .8, 4), '#ffd93b', 0, 2.1); add(g, rbox(.5, .9, .5, .08), '#ffd93b', 0, 1.3) })), dropPic = () => thumb('cfdrop', () => mk(g => { add(g, cyl(1.5, 1.7, .5, 30), W, 0, .2); add(g, cyl(1.15, 1.25, .6, 30), glow('#ff3b30', .4), 0, .6) })), duckPic = () => thumb('cfduck', () => mk(g => duckM(g))), dollPic = i => thumb('cfdoll' + i, DOLLS[i][1]);
  const bar = () => { const b = $('minibar'), n = near; b.classList.add('sider', 'mus'); b.innerHTML = zn === 'claw' ? C.ph === 'pay' || C.ph === 'end' ? btn('coin', im(dropPic()), (C.ph === 'end' ? '한 번 더' : '시작') + '<br>' + starTag(C.price), 'ok') : C.ph === 'move' ? btn('drop', im(dropPic()), '잡기', 'ok') : '' : zn === 'tramp' ? btn('jump', im(jumpPic()), '점프!', 'ok') : zn === 'duck' ? btn('off', ico('exit'), '내리기') : zn !== 'floor' ? '' : n === 'claw' ? btn('claw', im(dollPic(0)), '인형 뽑기') : n === 'duck' ? btn('duck', im(duckPic()), '흔들 오리 타기') : n === 'door' ? btn('door', ico('exit'), '밖으로') : TAB[n] ? btn(n, im(thumb('B' + n, BIG[n][2])), TAB[n][1]) : ''; b.hidden = !b.innerHTML };
  const go1 = z => { zn = z; if (z !== 'tramp') { spin = air = 0; kid.g.rotation.x = 0 } idle = 0; near = null; bar(); info() };

  /* 폴짝 넘어가기: 울타리와 테두리 */
  const hopTo = (x, y, z, to) => { hop1 = { t: 0, a: [k.x, k.y, k.z], b: [x, y, z], to, d: .45 }; hd = Math.atan2(x - k.x, z - k.z); snd.boing(); goal = null; near = null };
  const land = h => { go1(h.to); if (h.to === 'pit') { B.kick(k.x, k.z, 2.2, 6); noise(0, .3, 900, .16); snd.pop(); once('pit', '공 속에 오리가 숨었어! 헤치고 찾아보자!') } else if (h.to === 'tramp') { vy = 0; air = 0; pow = 0; once('tr', '점프 단추를 눌러 봐! 점점 높이 뛰어!') } else snd.step() };
  const clawOn = () => { zn = 'claw'; JOY.end(); m.locked = 1; near = null; k.set(C.X + 4.35, 0, C.Z + 1.5); hd = -.35; C.on(H); bar(); info() }, clawOff = () => { C.off(); H.give(null); m.locked = 0; zn = 'floor'; k.set(C.X + 1, 0, C.Z + 3.4); hd = 0; near = null; bar(); info() };
  const duckOn = () => { go1('duck'); rv = 1.2; k.set(DX, 0, DZ); kid.pose = 'sit'; hd = 0; once('dk', '앞뒤로 밀면 흔들흔들!') }, duckOff = () => { kid.pose = 'stand'; kid.g.rotation.x = 0; k.set(DX - 2, 0, DZ); hd = -1.57; go1('floor'); snd.step() };
  m.back = () => { snd.tap(); if (zn === 'claw') clawOff() };
  m.pick = q => { idle = 0; if (q === 'coin') return C.coin(); if (q === 'drop') return C.drop(); if (q === 'claw') return snd.tap(), clawOn(); if (q === 'duck') return snd.tap(), duckOn(); if (q === 'off') return duckOff(); if (q === 'door') return closeMini(...m.home); if (TAB[q]) { snd.tap(); if (!opOn(q)) return talk('별을 모으면 리본이 풀려!'); const p = [k.x, k.z]; m.stop(); miniBack = () => openCafe(p); BIG[q][3](); miniBack = null; return } };
  const jump = () => { if (zn === 'tramp') { want = now; idle = 0 } }; m.jump = jump;
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.order = 'YXZ'; for (const l of kid.legs) { l.sx.clear(); l.shoe.material = mat('#ffffff') } k.set(...(from ? [from[0], 0, from[1]] : [0, 0, 5.2])); kid.g.rotation.set(0, hd, 0); kid.pose = 'stand'; m.cut = 1; bar(); info(); talk(from && !from[2] ? '또 뭐 하고 놀까?' : '신발을 벗고 들어왔어! 뭐 하고 놀까?') };
  m.stop = () => { C.off(); $('minibar').classList.remove('sider', 'mus'); $('minibar').innerHTML = ''; kid.g.rotation.order = 'XYZ'; kid.g.rotation.set(0, 0, 0); kid.pose = 'stand'; hvReset(); sc.remove(SET); for (const q of gone) q.dispose(); B.im.dispose(); B.im.material.dispose() };

  /* 접속한 친구: 자리와 하는 일을 보낸다. s: 1 앉음, 2 뛰는 중, 4 뽑기 */
  const pals = () => Object.values(N.R).filter(r => r.d.m === CAFEM); m.net = () => ({ x: k.x, y: k.y, z: k.z, h: kid.g.rotation.y, s: zn === 'duck' || zn === 'slide' ? 1 : zn === 'tramp' && air && vy > 0 ? 2 : zn === 'claw' ? 4 : 0 }); m.pose = r => r.d.s === 1 ? 'sit' : r.d.s === 2 ? 'cheer' : r.d.s === 4 ? 'work' : 'stand'; m.goPal = r => { if (zn === 'floor') goal = { r, t: 7 } }; m.hail = r => { hd = Math.atan2(r.px - k.x, r.pz - k.z) };

  /* 손가락: 밀면 걷고, 콕 누르면 그것에 반응한다 */
  m.down = () => { idle = 0; if (zn === 'claw') { v2.copy(ptr); if (C.tap(find)) JOY.end() } }; m.move = () => { if (zn === 'claw') C.drag() };
  m.tapUp = () => {
    if (hop1 || zn === 'claw') return; if (zn === 'duck') { rv += ra > 0 ? -1.4 : 1.4; return snd.boing() } v2.copy(ptr); const r = find(pals().map(r => r.g), 'net'); if (r) return void tapNet(N.R[r]); const o = find([bam, ...vis].map(o => o.g), 'cf'); if (o) { o.joy = 1.5; snd.star(); return o === bam ? talkAs('bam', '어서 와! 마음껏 놀다 가!') : o === vis[0] ? talkAs('chum', pick(['볼풀장 진짜 재밌어!', '같이 놀자!'])) : talkAs('gil', pick(['나도 인형 뽑을래!', '같이 놀자!'])) }
    ray.setFromCamera(v2, cam); const q = ray.ray, t = (.8 - q.origin.y) / q.direction.y, x = q.origin.x + q.direction.x * t, z = q.origin.z + q.direction.z * t; if (Math.abs(x - PX) < PW && Math.abs(z - PZ) < PD) { B.kick(x, z, 1.5, 9); snd.bubble(); return } if (zn === 'tramp') return jump();
  };
  m.how = () => { if (hop1) return null; if (zn === 'claw') return C.how(); if (zn === 'tramp') return [barBtn('.ok')]; if (zn === 'duck') return [[k.x, 2, k.z + .6], [k.x, 1, k.z + 1.6]]; if (near && near !== 'door') return [barBtn('.want')]; const d = zn === 'pit' && ducks.find(d => !d.on), x = d ? clamp(d.x - k.x, -3, 3) : zn === 'lane' ? -3 : k.x < 2 ? -4 : 4; return [[k.x, k.y + .3, k.z], [k.x + x, k.y + .3, k.z + (d ? clamp(d.z - k.z, -2, 2) : 0)]] };

  m.cam = a => {
    const cl = zn === 'claw', [vx, vy0, vd] = cl ? C.view(a) : [0, 0, 0], D = cl ? vd : a > 1 ? 15.5 : 23; HV.base = cl ? .36 : .4; HV.lo = .4; HV.hi = 1.7; const d = clamp(HV.d, HV.lo, HV.hi), p = clamp(HV.base + HV.p, .09, 1.33); if (cl) return [C.X + vx, vy0 + Math.sin(p) * D * d, C.Z + 1 + Math.cos(p) * D * d, C.X + vx, vy0, C.Z + 1];
    const t = clamp((1 - d) / (1 - HV.lo), 0, 1), e = Math.min(X1 - 1, D * d * .325 * a - 1), c = clamp(k.x, -X1 + e, X1 - e), x = lerp(c, k.x, t), y = 1.9 + camK * .62, z = lerp(clamp(k.z - 1.8, -3.4, 2.6), k.z - 1, t), F = D + camK * .9; return [x, y + Math.sin(p) * F * d, z + Math.cos(p) * F * d, x, y, z];
  };
  const bump = () => { for (let n = 0; n < 2; n++) { for (const [x, z, r] of OBS) { const dx = k.x - x, dz = k.z - z, d = Math.hypot(dx, dz) || .01, R = r + .38; if (d < R) { k.x = x + dx / d * R; k.z = z + dz / d * R } } for (const [x, z, w, e] of BOX) { const dx = k.x - x, dz = k.z - z, a = w + .38 - Math.abs(dx), b = e + .38 - Math.abs(dz); if (a > 0 && b > 0) a < b ? k.x += Math.sign(dx || 1) * a : k.z += Math.sign(dz || 1) * b } } k.x = clamp(k.x, -X1 + .7, X1 - .7); k.z = clamp(k.z, ZB + .8, ZF - .5) };
  const inBox = (x, z, cx, cz, w, d) => Math.abs(x - cx) < w && Math.abs(z - cz) < d;
  const walkOn = (w, v, dt) => { // 한 걸음 옮기고, 경계를 만나면 넘어간다
    const dx = Math.sin(w) * v * dt, dz = Math.cos(w) * v * dt, ox = k.x; k.x += dx; k.z += dz;
    if (zn === 'pit') { const ax = PW - .5, az = PD - .5; if (k.z > PZ + az && Math.cos(w) > .6) return hopTo(clamp(k.x, PX - PW + .5, PX + PW - .3), 0, PZ + PD + 1.5, 'floor'); if (k.x > PX + ax && Math.sin(w) > .6 && k.z > -1.9) return hopTo(PX + PW + 1.4, 0, k.z, 'floor'); k.x = clamp(k.x, PX - ax, PX + ax); k.z = clamp(k.z, PZ - az, PZ + az); return }
    if (zn === 'tramp') { const ax = TW - .3, az = TD - .3; if (!air) { if (k.z > TZ + az && Math.cos(w) > .6) return hopTo(k.x, 0, TZ + TD + 1.5, 'floor'); if (k.x < TX - ax && Math.sin(w) < -.6) return hopTo(TX - TW - 1.6, 0, k.z, 'floor') } k.x = clamp(k.x, TX - ax, TX + ax); k.z = clamp(k.z, TZ - az, TZ + az); return }
    if (zn === 'lane') { k.z = clamp(k.z, LZ - .6, LZ + .6); if (k.x > LX0 + .3) return go1('floor'); if (k.x < LX2 + .15) { go1('slide'); rush = 0; kid.pose = 'sit'; hd = -1.57; snd.whoosh(); talk('슝!') } return }
    if (inBox(k.x, k.z, PX, PZ, PW + .9, PD + .9)) { if (k.z > PZ + PD) return hopTo(clamp(k.x, PX - PW + .7, PX + PW - .7), 0, PZ + PD - 1.1, 'pit'); if (k.x > PX && k.z > -1.9) return hopTo(PX + PW - 1.1, 0, k.z, 'pit'); k.x = k.x < PX ? PX - PW - .9 : PX + PW + .9 }
    if (inBox(k.x, k.z, TX, TZ, TW + 1.1, TD + 1.1)) { if (k.z > TZ + TD) return hopTo(clamp(k.x, TX - TW + .8, TX + TW - .8), TY, TZ + TD - 1.1, 'tramp'); if (k.x < TX && k.z > TZ - TD) return hopTo(TX - TW + 1.1, TY, clamp(k.z, TZ - TD + .6, TZ + TD - .6), 'tramp'); if (k.x > TX) k.x = TX + TW + 1.1; else k.z = TZ - TD - 1.1 }
    if (inBox(k.x, k.z, (LX0 + LX2) / 2 - 1, LZ, (LX0 - LX2) / 2 + 1.35, 1.45)) { if (ox > LX0 && Math.abs(k.z - LZ) < 1.1) return go1('lane'); if (ox > LX0 + .3) k.x = ox; else k.z = k.z > LZ ? LZ + 1.45 : LZ - 1.45 } bump();
  };
  const hgt = x => x > LX1 ? clamp((LX0 - x) / (LX0 - LX1), 0, 1) * LY : LY;
  const bounce = dt => { // 트램펄린: 내려올 때 단추를 누르면 더 높이 뛴다
    if (!air) { k.y = TY + dent; if (now - want < .3) { want = -9; pow = 1; vy = 6; air = 1; dv = -2.5; snd.boing() } return }
    vy -= GR * dt; k.y += vy * dt; if (spin) kid.g.rotation.x = (spin = Math.min(6.283, spin + dt * 6.283 / over)) < 6.283 ? spin : 0; if (spin >= 6.283) spin = 0; for (const b of bal) if (b.on) { const p = b.g.position, h = clamp(p.y, k.y + .3, k.y + 2.6); if (Math.hypot(p.x - k.x, p.y - h, (p.z - k.z) * .7) < .95) pop1(b) }
    if (k.y <= TY && vy < 0) { k.y = TY; dv = vy * .55; spin = 0; kid.g.rotation.x = 0; if (now - want < .38) { want = -9; pow = Math.min(5, pow + 1); vy = [0, 6, 8, 9.6, 11, 12.2][pow]; snd.boing(); tone(200 + pow * 60, 500 + pow * 120, 0, .18, 'sine', .1); B.wake(0); if (pow > 3) { spin = .001; over = vy * 2 / GR * .86; snd.whoosh(); kid.feel('wow', 1) } if (pow === 5) once('hi', '우와! 제일 높이 뛰었어!') } else { pow = Math.max(0, pow - 2); vy = -vy * .55; if (vy < 2.4) { air = 0; vy = 0; pow = 0 } else snd.step() } }
  };
  m.step = dt => {
    if (k.fix) { k.x -= k.fix[0]; k.y -= k.fix[1]; k.z -= k.fix[2]; k.fix = null } // 공중제비는 배를 가운데로 돌게 몸을 옮겨 그린 것이라, 셈하기 전에 되돌린다
    const L1 = m.light; if (L1) { const fx = zn === 'claw' ? C.X : k.x; L1.position.set(fx + L1.off[0], L1.off[1], -1 + L1.off[2]); L1.target.position.set(fx, 0, -1) } idle += dt;
    const v = JOY.on && !hop1 ? JOY.m : 0, was = [k.x, k.z]; m.sp = 0; if (v) { idle = 0; goal = null }
    if (hop1) { const h = hop1, e = h.t = Math.min(1, h.t + dt / h.d); k.set(lerp(h.a[0], h.b[0], e), lerp(h.a[1], h.b[1], e) + Math.sin(e * 3.14) * 1.35, lerp(h.a[2], h.b[2], e)); if (e >= 1) { hop1 = null; land(h) } }
    else if (zn === 'claw') { k.y = 0 }
    else if (zn === 'duck') { const f = v ? JOY.y * 5.5 * v : 0; rv += (f - ra * 13 - rv * .5) * dt; ra = clamp(ra + rv * dt, -.5, .5); if (Math.sign(ra) !== rhit && Math.abs(rv) > .5) { rhit = Math.sign(ra); tone(300, 360, 0, .07, 'triangle', .05) } k.set(DX, .1 + 1.62 * Math.cos(ra), DZ - .15 + 1.6 * Math.sin(ra)) }
    else if (zn === 'slide') { rush = Math.min(1, rush + dt * (.5 + rush * 1.8)); const e = rush; k.set(lerp(LX2, -15.1, e), e < .82 ? lerp(LY + .1, 1.2, e / .82) : 1.2 - (e - .82) / .18 * .9, LZ); if (e >= 1) { k.y = 0; kid.pose = 'stand'; land({ to: 'pit' }); B.kick(k.x - .6, k.z, 3, 11); noise(0, .4, 700, .22); kid.feel('joy', 2); burst(sc, k.x, 1.6, k.z, COL, 16, 5) } }
    else { let w = hd, s = 0; if (v) { w = joyWay(); s = v * (zn === 'pit' ? 3.4 : zn === 'lane' ? 3.6 : zn === 'tramp' ? 5 : 6.6) } else if (goal) { const g = goal.r, dx = g.px - k.x, dz = g.pz - k.z; if (!N.R[g.id] || Math.hypot(dx, dz) < 3.4 || (goal.t -= dt) < 0) { goal = null; if (N.R[g.id]) tapNet(g) } else { w = Math.atan2(dx, dz); s = 6 } } if (s) { hd += angle(w - hd) * Math.min(1, dt * 12); walkOn(w, s, dt); m.sp = air ? 0 : s; if (!air && (st += dt) > .32) { st = 0; if (zn === 'pit') { noise(0, .12, rnd(700, 1300), .05); tone(rnd(300, 520), rnd(260, 400), 0, .05, 'sine', .05) } else snd.step() } } if (!hop1) { if (zn === 'floor' || zn === 'pit') k.y = 0; if (zn === 'lane') k.y = lerp(k.y, hgt(k.x), Math.min(1, dt * 16)); if (zn === 'tramp') bounce(dt) } }
    kid.g.rotation.y += angle(hd - kid.g.rotation.y) * Math.min(1, dt * 14); if (zn === 'duck') kid.g.rotation.x = ra; if (zn === 'tramp' && !hop1) kid.pose = air && vy > 1 && !spin ? 'cheer' : spin ? 'sit' : 'stand'; rk.children[0].rotation.x = ra; if (zn !== 'duck') { rv -= (ra * 13 + rv * 1.2) * dt; ra += rv * dt } if (spin) { const c0 = 1.3; k0.set(0, c0, 0).applyEuler(kid.g.rotation); k.fix = [k0.x, c0 - k0.y, k0.z] } else k.fix = null;
    if (k.fix) { k.x += k.fix[0]; k.y += k.fix[1]; k.z += k.fix[2] }
    // 천: 밟은 곳이 내려갔다가 출렁인다
    const on = zn === 'tramp' && !hop1; dv += (-(dent - (on && !air ? -.1 : 0)) * 190 - dv * 7) * dt; dent = clamp(dent + dv * dt, -.5, .3); if (Math.abs(dent) + Math.abs(dv) > .004 || gy) { gy = Math.abs(dent) + Math.abs(dv) > .004 ? 1 : 0; const q = mg.attributes.position, ux = (on ? k.x : TX) - TX, uz = (on ? k.z : TZ) - TZ; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), e = (x - ux) ** 2 + (z - uz) ** 2, f = Math.min(1, (TW - Math.abs(x)) * .8, (TD - Math.abs(z)) * .8); q.setY(i, dent * Math.exp(-e / 3.4) * f) } q.needsUpdate = true; mg.computeVertexNormals() } star.visible = Math.abs(dent) < .12;
    if (back > 0 && (back -= dt) <= 0) { popN = 0; for (const b of bal) { b.on = 1; b.g.visible = true; b.p = 1 } info(); if (zn === 'tramp') talk('풍선이 다시 나타났어!') } for (const [i, b] of bal.entries()) { b.p = Math.max(0, (b.p || 0) - dt * 2); b.g.scale.setScalar(1 - b.p); b.g.position.y = b.y + Math.sin(now * 1.4 + i) * .1; b.g.rotation.z = Math.sin(now * 1.1 + i * 2) * .1 }
    camK = lerp(camK, zn === 'claw' ? 0 : Math.max(0, k.y - .7), Math.min(1, dt * 5));
    // 볼풀: 아이와 친구가 공을 밀고, 숨은 오리 위의 공은 들썩인다
    const push = []; if (zn === 'pit') push.push([k.x, .45, k.z, .5], [k.x, 1.1, k.z, .5]); for (const r of pals()) if (inBox(r.px, r.pz, PX, PZ, PW, PD)) push.push([r.px, r.py + .45, r.pz, .5], [r.px, r.py + 1.1, r.pz, .5]); if (push.length) B.wake(1.5); if (zn === 'pit' && !rest && (wob -= dt) < 0) { wob = .7; const d = ducks.filter(d => !d.on).sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0]; if (d) { B.kick(d.x, d.z, .75, 2.6); if (Math.hypot(d.x - k.x, d.z - k.z) < 3) tone(560, 420, 0, .08, 'square', .025) } } B.step(dt, push);
    if (zn === 'pit') for (const d of ducks) if (!d.on && Math.hypot(d.x - k.x, d.z - k.z) < .8) find1(d); for (const d of ducks) if (d.on) { const e = d.t = Math.min(1, d.t + dt * 1.1), q = e * e * (3 - 2 * e); d.g.position.set(lerp(d.p[0], PX - 2.4 + d.i * 1.2, q), lerp(d.p[1], RIM, q) + Math.sin(e * 3.14) * 2, lerp(d.p[2], PZ + PD + .25, q)); d.g.rotation.y = (1 - q) * 9; if (rest && e >= 1) d.g.position.y += Math.abs(Math.sin(now * 7 + d.i)) * .25 } if (rest > 0 && (rest -= dt) <= 0) { rest = 0; hide(); info(); if (zn === 'pit') talk('오리가 또 숨었어! 찾아보자!') }
    C.step(dt, zn === 'claw' && v ? JOY.x * v : 0, zn === 'claw' && v ? JOY.y * v : 0); if (prizeG.g) kid.pose = 'lift';
    bam.step(dt); bam.g.position.y = bam.y; for (const o of vis) { const [tx, tz] = o.l[o.i], dx = tx - o.x, dz = tz - o.z, d = Math.hypot(dx, dz), sl = Math.hypot(o.x - k.x, o.z - k.z) < 1.5; if (d > .15 && !sl) { o.sp = 2; o.x += dx / d * 1.8 * dt; o.z += dz / d * 1.8 * dt; o.h = Math.atan2(dx, dz) } else { o.sp = 0; if (sl) o.h = Math.atan2(k.x - o.x, k.z - o.z); if ((o.w -= dt) < 0) { o.w = rnd(3, 7); o.i = (o.i + 1) % o.l.length } } o.step(dt); o.g.position.set(o.x, o.y, o.z); o.g.rotation.y += angle(o.h - o.g.rotation.y) * Math.min(1, dt * 6) }
    // 가까운 놀이의 단추
    if (zn === 'floor' && !hop1) { let n = null; if (Math.abs(k.x - C.X) < 2.8 && k.z < -1) n = 'claw'; else for (const q in TAB) if (Math.abs(k.x - TAB[q][0]) < 1.7 && k.z < -2.9) n = q; if (Math.hypot(k.x - DX, k.z - DZ) < 2.2) n = 'duck'; if (k.z > 5.9 && Math.abs(k.x) < 2.2) n = 'door'; if (n !== near) { near = n; bar() } }
    if (idle > 16) { idle = 0; talk(zn === 'pit' ? '공이 들썩이는 곳을 찾아봐!' : zn === 'tramp' ? '내려올 때 점프를 누르면 더 높이 뛰어!' : zn === 'claw' ? '' : '볼풀장이랑 트램펄린에서 놀아 보자!') }
  };
  m.free = () => zn === 'floor' && !hop1; // 뛰거나 뽑는 중이 아닌지. 손잡고 온 친구가 나가면 이때 따라 나간다(hand.js)
  m.peek = () => ({ zn, k, B, ducks, got, popN, bal, air, vy, pow, C, near, hop: hop1, pals: pals().length, go: (x, z) => { k.x = x; k.z = z; bump() }, ride: z => z === 'claw' ? clawOn() : land({ to: z }) }); openMini(m);
};
const k0 = new T.Vector3();
$('minibar').addEventListener('pointerdown', e => { if (cafeM && MINI === cafeM && e.target.closest('[data-cf=drop]')) return void cafeM.pick('drop'); /* 한 손은 조이스틱에 둔 채 눌러도 되게, 떼기를 기다리지 않는다 */  if (cafeM && MINI === cafeM && e.target.closest('[data-cf=jump]')) { cafeM.jump(); jelly0(e.target.closest('button')) } }); const jelly0 = b => b.animate?.([{ scale: .9 }, { scale: 1 }], 160);
$('minibar').addEventListener('click', e => { const q = e.target.closest('[data-cf]')?.dataset.cf; if (q && q !== 'jump' && cafeM && MINI === cafeM) cafeM.pick(q) });
for (const t of ['pointerup', 'pointercancel']) gl.addEventListener(t, () => { if (cafeM && MINI === cafeM) cafeM.peek().C.up() }); // 나오는 문에서 꺼내던 인형을 놓을 때
$('mini-x').addEventListener('click', () => { if (cafeM && MINI === cafeM && cafeM.locked) cafeM.back() }); // 뽑기 기계 앞에서는 한 걸음 물러난다
const cafePic = () => mk(g => { add(g, cyl(1.9, 2, .9, 36), '#58a6ff', 0, .1); add(g, cyl(1.95, 1.95, .2, 36), W, 0, .1); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 1.6; add(g, ball(.36, 14), COL[i % 6], Math.cos(a) * r, .68 + (1 - r / 1.6) * .5, Math.sin(a) * r) } const d = DOLLS[0][1](); d.scale.setScalar(.95); d.position.set(0, .7, 0); g.add(d) });
BIG.kcafe = ['키즈카페', '#ffe1ef', cafePic, () => openCafe()];
share({ cafeTown, CAFEM, CAFEAT: AT });
})();
