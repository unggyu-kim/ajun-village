// 티라노 타기: 공룡 마을의 커다란 티라노. 쿵쿵 걸을 때마다 발자국이 찍히고, 단추를 누르면 크게 으르렁한다. 친구가 탄 티라노도 똑같이 움직인다
(() => {
share({ rexRide, rexPut, rexFeet });
const HOME = [-47, 12], calm = matchMedia('(prefers-reduced-motion: reduce)'), LIFE = 9, MAX = 32;
let shake = 0, feet = null; const prints = [], far = o => Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z);
Object.assign(IC, { roar: '<path d="M5 20Q6 7 20 7h15q8 0 9 8v6H24l-3 6 22 3q-2 10-13 10H16Q4 38 5 20z" fill="#8a55cf"/><path d="M26 21l2.500 5 2.500-5zM33 21l2.500 5 2.500-5zM26 31l2.500-4.500 2.500 4.800z" fill="#fff"/><circle cx="23" cy="14" r="3.600" fill="#fff"/><circle cx="24" cy="14.500" r="1.900" fill="#2f3550"/>' });

/* ---------- 탈 수 있는 티라노 ---------- */
function rexRide() {
  const o = makeRex(), b = o.g.children[0], base = o.step; let n0 = null, lean = 0;
  Object.assign(o, { b, seat: [0, 2.3, -.5], speed: 9, n: 0, heard: 0 }); o.g.scale.setScalar(1.45);
  // 등에 얹은 안장과 고삐. 등의 뿔은 안장 자리만 비운다
  for (const m of [...b.children]) if (m.isMesh && m.position.x === 0 && m.position.y > 2.7 && m.position.y < 3.8 && m.position.z < 0) b.remove(m);
  const sad = grp(b, 0, 2.56, -.6); sad.rotation.x = -.5; add(sad, rbox(1, .2, 1, .1), '#ff5a48'); add(sad, rbox(.84, .42, .2, .1), '#ffd93b', 0, .14, -.48); add(b, torus(.92, .09), '#ff5a48', 0, 1.78, -.42, { r: [-.42, 0, 0], s: [1.02, 1, 1.6] });
  // 으르렁: 몸을 젖히고 입을 쩍 벌린다
  o.cry = () => {
    o.roar = 1.7; o.n = o.n % 9000 + 1; const d = far(o); if (d > 45) return; snd.roar(); if (d < 24) { tone(120, 38, .05, 1.3, 'sawtooth', .17); tone(78, 30, .1, 1.5, 'square', .07); noise(.05, 1.3, 420, .24, 70) }
    const h = o.g.rotation.y, x = o.g.position.x + Math.sin(h) * 4, z = o.g.position.z + Math.cos(h) * 4; burst(V.sc, x, 6, z, ['#ffd93b', '#ff9a3d'], 22, 6); if (d < 20) shake = Math.max(shake, .34);
    for (const q of DINOS) if (Math.hypot(q.x - o.g.position.x, q.z - o.g.position.z) < 22) setTimeout(() => { q.hop = 1; q.o.roar = 1; tone(420, 210, 0, .4, 'sawtooth', .06) }, 1100 + Math.random() * 500); // 꼬마 공룡들이 대답한다
  };
  o.hear = n => { if (n !== o.heard) { o.heard = n; o.cry() } };
  o.step = (dt, sp = 0) => {
    const t0 = o.t || 0; base(dt, sp); if (sp) o.t = t0 + dt * clamp(sp * .68, 2.4, 6); const s = Math.sin(o.t);
    if (sp) o.legs.forEach((l, i) => l.rotation.x = Math.sin(o.t + i * 3.14) * Math.min(.62, .25 + sp * .05));
    b.position.y = sp ? (1 - Math.abs(s)) * .16 : 0; b.rotation.z = sp ? Math.cos(o.t) * .05 : 0; // 발을 딛는 순간 몸이 내려앉는다
    const k = o.roar ? Math.min(1, (1.7 - o.roar) * 5, o.roar * 4) : 0; lean = lerp(lean, k, Math.min(1, dt * 12)); b.rotation.x = -.16 * lean; if (k > 0) { o.jaw.rotation.x = .15 + .6 * k; o.head.rotation.x = -.38 * k; o.head.rotation.y = Math.sin(now * 16) * .09 * k } else o.head.rotation.y = lerp(o.head.rotation.y, sp ? 0 : Math.sin(o.t * .35) * .3, Math.min(1, dt * 3));
    const n = Math.floor(o.t / Math.PI - .5); if (sp && n0 !== null && n !== n0) foot(o, n & 1, sp); n0 = n;
  };
  return o;
}
function foot(o, i, sp) { // 한 발 디딜 때마다: 쿵 소리, 흙먼지, 발자국
  const g = o.g, d = far(o), h = g.rotation.y, q = i ? -1 : 1, x = g.position.x + Math.cos(h) * q * .8 + Math.sin(h) * 1, z = g.position.z - Math.sin(h) * q * .8 + Math.cos(h) * 1;
  if (g.parent !== V.sc || d > 40 || sp < 1.2) return; prints.push({ x, z, h, t: 0 }); if (prints.length > MAX) prints.shift();
  const v = clamp(1 - d / 24, 0, 1) * (sp > 3 ? 1 : .45); if (!v) return; tone(88, 36, 0, .24, 'sine', .34 * v); noise(0, .13, 190, .22 * v, 70); if (sp > 3) { burst(V.sc, x, .25, z, ['#e9d7a8', '#d9c08a'], 5, 1.8); shake = Math.max(shake, .11 * v) }
}
const rexShake = () => { if (shake < .005 || calm.matches) return 0; return Math.sin(now * 46) * shake };
share({ rexShake });
function rexFeet(dt) { // 발자국은 잠깐 남았다가 작아지며 사라진다
  shake *= Math.max(0, 1 - dt * 5); if (!prints.length) { if (feet) feet.visible = false; return }
  if (!feet) { const s = new T.Shape(); s.absellipse(0, -.1, .34, .4, 0, 6.283); const l = [s]; for (const a of [-.55, 0, .55]) { const t = new T.Shape(), c = Math.cos(a), n = Math.sin(a), p = (x, y) => [x * c + y * n, y * c - x * n]; t.moveTo(...p(-.17, .1)); t.lineTo(...p(.17, .1)); t.lineTo(...p(.13, .72)); t.lineTo(...p(0, .98)); t.lineTo(...p(-.13, .72)); l.push(t) }
    const g = new T.ShapeGeometry(l, 10); g.rotateX(Math.PI / 2); g.scale(1, -1, 1); feet = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: '#5a4630', transparent: true, opacity: .34, depthWrite: false, side: 2 }), MAX); feet.frustumCulled = false; V.sc.add(feet) }
  for (const p of prints) p.t += dt; while (prints.length && prints[0].t > LIFE) prints.shift();
  const m = new T.Object3D(); prints.forEach((p, i) => { m.position.set(p.x, .11 + i * .0004, p.z); m.rotation.y = p.h; m.scale.setScalar(Math.min(1, (LIFE - p.t) / 1.5) * 1.25); m.updateMatrix(); feet.setMatrixAt(i, m.matrix) }); feet.count = prints.length; feet.visible = prints.length > 0; feet.instanceMatrix.needsUpdate = true;
}

/* ---------- 공룡 마을에서 지내기 ---------- */
function rexPut(V, ride) { // 둥글게 걸어 다니다가, 아이가 다가가면 서서 바라본다
  const o = rexRide(), b0 = o.step; let a = 0, was = 0, out = 0, sp = 0; ride(o, HOME[0] + 6.5, HOME[1], 0, '티라노', '티라노를 탔다! 쿵! 쿵! 쿵!'); o.act.r = 3.6; o.act.h = 8.4;
  const put = () => { o.g.position.set(o.x, 0, o.z); o.g.rotation.y = o.h; o.act.x = o.x; o.act.z = o.z };
  o.step = (dt, v) => {
    if (P.ride === o) { was = 1; return b0(dt, v) }
    if (was) { was = 0; out = Math.hypot(o.x - HOME[0], o.z - HOME[1]) > 14; if (out && mode === 'town') chat(byKey('rex', () => [o.x, o.z]), '크앙! 재밌었지? 나는 이따가 공룡 마을로 돌아갈게!') }
    const d = Math.hypot(P.x - o.x, P.z - o.z); if (out && d > 30) { out = 0; o.x = HOME[0] + Math.cos(a) * 6.5; o.z = HOME[1] + Math.sin(a) * 6 } // 멀어지면 공룡 마을로 돌아가 있다
    const wait = out || o.roar || d < 5.5 && !P.ride; if (!wait) { let tx = HOME[0] + Math.cos(a) * 6.5 - o.x, tz = HOME[1] + Math.sin(a) * 6 - o.z; if (Math.hypot(tx, tz) < 2.6) a += dt * .6; const w = angle(Math.atan2(tx, tz) - o.h); o.h += clamp(w, -1, 1) * dt * 1.8; sp = lerp(sp, 1.7 * clamp(Math.cos(w), .2, 1), Math.min(1, dt * 3)); o.x += Math.sin(o.h) * sp * dt; o.z += Math.cos(o.h) * sp * dt }
    else { sp = 0; if (d < 12 && d > .5) o.h += angle(Math.atan2(P.x - o.x, P.z - o.z) - o.h) * Math.min(1, dt * 3) } put(); b0(dt, sp);
  };
  return o;
}
})();
