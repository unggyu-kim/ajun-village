// 길 안내: 할 일이 있는 곳까지 강아지가 앞장서서 뛰어간다. 강아지가 없는 사람에게는 파랑새가 날아온다. 빨간 화살표 대신이다
/* 놀이와 미션은 전처럼 target(곳)이나 ntLead(놀이, [x, z])만 부르면 된다. 여기서 길(map.js의 mapPath)을 찾아 건물과 물을 피해 앞서간다.
   - 아이보다 조금 앞에서 뛰고, 아이가 서면 같이 서서 돌아본다. 한참 서 있거나 다른 데로 가면 제자리에서 폴짝폴짝 뛰며 부른다
   - 누구를 따라갈지 잘 보이게: 커다란 몸, 분홍과 흰색 두 겹 테두리(건물 뒤에 있어도 보인다. 마을에 노란 것이 많아서 노랑은 묻힌다), 발밑의 빛나는 동그라미, 아이에게서 이어지는 분홍 발자국, 빨간 목도리
   - 화면도 안내하는 쪽으로 조금 옮겨 가서(LEAD.cx, cz, cd를 main.js의 camera가 쓴다) 앞이 더 넓게 보인다
   - 내 화면에서만 안내한다. 다른 기기의 강아지는 그대로다. 끝나면 강아지는 하던 대로 돌아간다
   - 배, 비행기, 경주, 바다에서는 길이 없어서 전처럼 화살표가 나온다(leadTo가 false를 돌려준다) */
(() => {
share({ leadTo, leadMap, leadStep, leadsNow, leadSay });
const LEAD = { at: -9, f: null, want: null, to: null, map: 0, l: null, s: 0, sd: 0, joy: 0, cx: 0, cz: 0, cd: 1 }, pos = new T.Vector3();

/* ---------- 누가 안내할까 ---------- */
const myDog = () => { const me = N.me ?? 0, l = ownersOf(JONG).includes(me) ? [JONG] : homeOf(me) === 'home' ? DOGS : [], far = f => Math.hypot(f.x - P.x, f.z - P.z); return l.filter(f => f !== ER.dog).sort((a, b) => far(a) - far(b))[0] || null };
function leadSay() { const f = LEAD.f; return (f ? !f.bird : !!myDog()) ? '강아지를 따라가자!' : '파랑새를 따라가자!' }
function leadsNow(f) { return LEAD.f === f && mode === 'town' } // family.js가 강아지를 움직이기 전에 묻는다

/* ---------- 파랑새 ---------- */
function makeBird() {
  const g = grp(), b = grp(g), B = '#4fb0ff', D = '#2f86ee', o = { g, b, t: 0, happy: 0, neck: [.16, .2, .25] };
  add(b, ball(.42, 24), B, 0, 0, 0, { s: [.95, .92, 1.15] }); add(b, ball(.35, 20), '#fff3dc', 0, -.1, .1, { s: [.9, .85, 1.05] }); add(b, ball(.33, 24), B, 0, .4, .3); add(b, ball(.2, 16), '#eaf6ff', 0, .31, .42, { s: [1.15, .8, .8] });
  add(b, cyl(.005, .1, .26, 12), '#ff9a2e', 0, .36, .68, { r: [1.57, 0, 0] }); for (const s of [-1, 1]) { add(b, ball(.07, 12), K, s * .15, .46, .55, { flat: 1 }); add(b, ball(.026, 8), W, s * .14, .485, .61, { flat: 1 }); add(b, ball(.07, 10), '#ff9cb0', s * .24, .33, .5, { s: [1, .7, .6], flat: 1 }); add(b, capsule(.03, .1), '#ff9a2e', s * .12, -.42, .05) }
  for (const [x, r] of [[0, 0], [-.1, .4], [.1, -.4]]) add(b, capsule(.05, .16), D, x, .74, .22, { r: [-.5, 0, r] }); for (const x of [-.13, 0, .13]) add(b, capsule(.085, .36), D, x, .06, -.62, { r: [1.35, 0, x * 2] });
  const w = [-1, 1].map(s => { const q = grp(b, s * .36, .1, .02); q.s = s; add(q, ball(.36, 18), D, s * .3, 0, -.06, { s: [1.15, .2, .8] }); add(q, ball(.2, 14), B, s * .6, 0, -.14, { s: [1.1, .2, .8] }); return q }); bake([b, ...w]);
  o.step = (dt, sp = 0) => { o.t += dt; o.happy = Math.max(0, o.happy - dt); const v = sp > .5 || o.happy ? 21 : 12; for (const q of w) q.rotation.z = q.s * (.15 + Math.sin(o.t * v) * .75); b.rotation.x = clamp(sp * .03, 0, .3); b.rotation.z = o.happy ? Math.sin(o.t * 11) * .22 : 0 }; return o;
}
const chirp = () => { for (const t of [0, .16, .3]) tone(1900, 2900, t, .09, 'sine', .09) };

/* ---------- 눈에 잘 띄게: 목도리, 두 겹 테두리, 발밑의 빛, 발자국 ---------- */
// 테두리는 몸을 조금 부풀려 먼저 그리고 그 위에 몸을 그린다. 테두리만 가리는 것 없이 그려서, 건물이나 나무 뒤에서는 분홍 모습이 비쳐 보인다
const rim = (color, fat) => { const m = new T.MeshBasicMaterial({ color, side: T.BackSide, depthTest: false, depthWrite: false }); m.onBeforeCompile = s => { s.uniforms.ldW = fat; s.vertexShader = 'uniform float ldW;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize( normal ) * ldW;') }; return m };
const fat = { value: .1 }, fat2 = { value: .1 }, RIMS = [rim('#ffffff', fat2), rim('#ff2d8a', fat)], HOT = '#ff2d8a';
function dress(k, neck) {
  const [y, z, r] = neck, s = k.scarf = grp(k.b, 0, y, z), R1 = '#ff3b30'; add(s, torus(r, r * .36), R1, 0, 0, 0, { r: [1.15, 0, 0] }); add(s, cyl(r * .95, .02, r * 1.5, 3), R1, 0, -r * .75, r * .95, { s: [1, 1, .35], r: [-.25, 0, 0] }); for (const q of [-1, 1]) add(s, ball(r * .4, 10), R1, q * r * .5, r * .3, -r * .95, { s: [1.3, .8, .6] }); bake([s]);
  k.rims = []; k.g.traverse(m => { if (!m.isMesh || !m.visible || m.userData.rim) return; m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); m.renderOrder = 2; if (m.geometry.boundingSphere.radius > .09) k.rims.push(m) });
  k.rims = k.rims.flatMap(m => RIMS.map((w, i) => { const q = new T.Mesh(m.geometry, w); q.renderOrder = 1 + i * .5; q.userData.rim = 1; q.raycast = () => { }; m.add(q); return q }));
}
function undress(k) { for (const q of k.rims || []) { q.parent.renderOrder = 0; q.parent.remove(q) } k.rims = null; if (k.scarf) { k.scarf.parent.remove(k.scarf); k.scarf = null } k.g.traverse(m => { if (m.isMesh) m.renderOrder = 0 }); k.g.scale.setScalar(1) }
// 발밑에서 퍼지는 동그라미와, 아이에게서 안내하는 친구까지 길을 따라 흘러가는 발자국(파랑새는 꺾쇠)
const PAWS = 8, flat = () => G('ldflat', () => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).rotateY(Math.PI)), decal = (sc, map) => { const m = new T.Mesh(flat(), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.raycast = () => { }; m.visible = false; sc.add(m); return m };
const paint = (w, f) => canvasTex(128, 128, c => { c.lineCap = c.lineJoin = 'round'; for (const [col, e] of [['#fff', w], [HOT, 0]]) { c.fillStyle = c.strokeStyle = col; f(c, e) } });
function makeGlow() {
  const dot = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill() }, ring = (c, e) => { c.lineWidth = 9 + e; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke() };
  const paw = paint(8, (c, e) => { dot(c, 64, 82, 27 + e, 22 + e); for (const [x, y] of [[26, 54], [49, 30], [79, 30], [102, 54]]) dot(c, x, y, 11 + e, 14 + e) }), go = paint(14, (c, e) => { c.lineWidth = 22 + e; c.beginPath(); c.moveTo(24, 86); c.lineTo(64, 42); c.lineTo(104, 86); c.stroke() });
  const halo = canvasTex(128, 128, c => { const q = c.createRadialGradient(64, 64, 8, 64, 64, 64); q.addColorStop(0, 'rgba(255,120,185,.75)'); q.addColorStop(.6, 'rgba(255,150,205,.5)'); q.addColorStop(1, 'rgba(255,190,225,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128) });
  return { halo: decal(V.sc, halo), rings: [0, 1].map(() => decal(V.sc, paint(10, ring))), paws: Array.from({ length: PAWS }, () => decal(V.sc, paw)), tex: [paw, go] };
}
function glow(f) {
  const o = LEAD.glow; if (!f || mode !== 'town') { if (o) for (const m of [o.halo, ...o.rings, ...o.paws]) m.visible = false; return }
  const { halo, rings, paws, tex } = LEAD.glow ??= makeGlow(), big = LEAD.big; halo.visible = true; halo.position.set(f.x, .1, f.z); halo.scale.setScalar(big * 2.3);
  rings.forEach((m, i) => { const k = (now * .8 + i / 2) % 1; m.visible = true; m.position.set(f.x, .12, f.z); m.scale.setScalar(big * (1.3 + k * 1.9)); m.material.opacity = Math.min(1, (1 - k) * 1.8) });
  const a = LEAD.s + (P.ride ? 3.4 : 1.5), b = LEAD.sd - big * .9, gap = P.ride ? 1.9 : 1.45, ph = now * 1.6 % 1; // 발자국은 아이 쪽에서 안내하는 쪽으로 흘러간다
  paws.forEach((m, i) => { const s = a + (i + ph) * gap; m.visible = !!LEAD.l && LEAD.l.length > 1 && s < b; if (!m.visible) return; const p = spot(s), q = spot(s + .4); m.material.map = tex[f.bird ? 1 : 0]; const h = Math.atan2(q[0] - p[0], q[1] - p[1]); m.position.set(p[0], .11, p[1]); m.rotation.y = h; m.scale.setScalar(P.ride ? 1.7 : 1.3); m.material.opacity = clamp(Math.min(s - a, b - s) * 4, 0, 1) });
}
// 아이와 탈것은 테두리보다 나중에 그려서, 안내하는 친구가 뒤로 지나가도 테두리가 아이를 덮지 않는다
const top3 = on => { const n = on ? 3 : 0; for (const g of [kid.g, P.ride?.g, LEAD.ride?.g, ...Object.values(FR).filter(f => f.join).map(f => f.k.g)]) g?.traverse(m => { if (m.isMesh && m.renderOrder !== n && m.renderOrder < 4) m.renderOrder = n }); LEAD.ride = on ? P.ride : null };

/* ---------- 어디로 ---------- */
const canLead = () => mode === 'town' && started && !RC && !SEA.f && !boatRide() && !onPu() && !RAID?.on && !RAID?.sor && P.y < .8 && !['plane', 'guest'].includes(P.ride?.kind) && !!mpLand(P.x, P.z);
// play.js의 target이 먼저 묻는다. 내가 안내하면 true(화살표는 안 나온다). way: 이미 찾아 둔 길(지도에서 눌러 스스로 걸어갈 때)
function leadTo(a) {
  if (!canLead()) return false; if (AUTO && !a.way) return true; const q = a.to || a, to = mpLand(q.x, q.z); if (!to) return false; if (to !== mpLand(P.x, P.z)) { mapTip(q); leadMap(q); return true }
  LEAD.want = { x: q.x, z: q.z, way: a.way }; LEAD.map = 0; LEAD.at = now; return true;
}
function leadMap(q) { if (AUTO || !canLead()) return; LEAD.want = { x: q.x, z: q.z }; LEAD.map = 1; LEAD.at = now } // 걸어갈 수 없어서 지도로 가야 할 때: 곁에서 지도를 누르라고 알려 준다
function plan() {
  const w = LEAD.want, l = w.way || mapPath(P.x, P.z, w.x, w.z, !!P.ride, 1) || [[w.x, w.z]]; LEAD.to = { x: w.x, z: w.z }; LEAD.way = w.way; LEAD.l = [[P.x, P.z], ...l]; LEAD.pt = now; LEAD.obs = V.obs.length; LEAD.car = !!P.ride; LEAD.s = LEAD.best = 0;
  let n = 0; LEAD.n = LEAD.l.map((p, i) => n += i ? Math.hypot(p[0] - LEAD.l[i - 1][0], p[1] - LEAD.l[i - 1][1]) : 0); LEAD.len = n; LEAD.sd = clamp(along(LEAD.f.x, LEAD.f.z)[0], 0, 6);
}
function spot(s) { const { l, n } = LEAD; let i = 1; while (i < l.length - 1 && n[i] < s) i++; const d = n[i] - n[i - 1] || 1, k = clamp((s - n[i - 1]) / d, 0, 1); return [lerp(l[i - 1][0], l[i][0], k), lerp(l[i - 1][1], l[i][1], k)] }
function along(x, z) { // 길에서 가장 가까운 자리 [길을 따라온 거리, 길에서 벗어난 거리]
  const { l, n } = LEAD; let b = [0, 1e9], bs = 1e9; for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], dx = l[i][0] - ax, dz = l[i][1] - az, q = dx * dx + dz * dz || 1, k = clamp(((x - ax) * dx + (z - az) * dz) / q, 0, 1), d = Math.hypot(ax + dx * k - x, az + dz * k - z), s = n[i - 1] + Math.sqrt(q) * k, sc = d + Math.abs(s - LEAD.s) * .05; if (sc < bs) { bs = sc; b = [s, d] } } return b;
}
const inView = ([x, z]) => { pos.set(x, 0, z).project(cam); if (Math.abs(pos.x) > .78 || pos.y < -.72) return false; pos.set(x, 2.8, z).project(cam); return pos.y < (Math.abs(pos.x) < .34 ? LEAD.top : .7) }; // 머리부터 발끝까지 화면 안에, 위에 뜬 놀이 이름에 가리지 않게

/* ---------- 부르고, 기뻐하고, 헤어지기 ---------- */
const voice = f => f.bird ? chirp() : bark(f.pitch), word = (f, t) => (f.bird ? '짹짹! ' : '멍멍! ') + t;
function call(f) {
  const t = LEAD.map ? '지도를 눌러 봐!' : LEAD.hi ? '이쪽이야!' : '나를 따라와!'; f.k.happy = 1.5; LEAD.hop = 1.5; voice(f); LEAD.next = now + 2.5; // 다른 말이 나오는 중이면 조금 뒤에 다시
  setTimeout(() => LEAD.f === f && sayAs(f.bird ? 'bird' : 'dog', word(f, t), { soft: 1, done: ok => { if (!ok) return; LEAD.hi = 1; LEAD.calls++; LEAD.next = now + [6, 10, 16, 25][Math.min(LEAD.calls, 3)] } }), 420);
}
function arrive(f) { LEAD.joy = 2.2; f.k.happy = 2.2; LEAD.hop = 1.6; voice(f); burst(V.sc, f.x, 1.6 + (f.y || 0), f.z, ['#ff5a80', '#ff9cc6'], 14, 4, 3); setTimeout(() => sayAs(f.bird ? 'bird' : 'dog', word(f, '다 왔다!'), { soft: 1 }), 700) }
function start() {
  const d = myDog(), turn = P.h + Math.PI; let f = d?.k ? d : null;
  if (!f) { f = LEAD.bird ??= { bird: 1, k: makeBird() }; f.x = P.x + 8; f.z = P.z - 7; f.y = 8; f.h = -1; V.sc.add(f.k.g); f.k.g.visible = true }
  else if (Math.hypot(f.x - P.x, f.z - P.z) > 15) { f.x = P.x + Math.sin(turn) * 3; f.z = P.z + Math.cos(turn) * 3; outOf(f, .5); burst(V.sc, f.x, .8, f.z, ['#ffd93b', '#fff3b8'], 10, 3) }
  LEAD.f = f; LEAD.bye = null; if (!f.k.rims) dress(f.k, f.bird ? f.k.neck : f.mutt ? [.94, .4, .19] : [.52 * (f.tall || 1) + .22, .38, .22]); Object.assign(LEAD, { l: null, to: null, hi: 0, calls: 0, next: now + 1.2, idle: 0, joy: 0, hop: 0, lead: 4, top: .6, big: 1, lost: 0, tt: 0 }); voice(f);
}
function stop() { const f = LEAD.f; glow(0); LEAD.f = null; LEAD.l = LEAD.to = null; top3(0); if (f.bird) LEAD.bye = 1.8; else { undress(f.k); f.k.g.position.y = 0; f.fan = Math.max(f.fan, 5); f.rest = 0; f.hold = 0 } }

/* ---------- 매 장면 ---------- */
function leadStep(dt) { // main.js에서 familyStep 바로 앞에
  { const f = mode === 'town' && LEAD.f && LEAD.l && LEAD.l.length > 1, q = f ? spot(Math.min(LEAD.s + (P.ride ? 13 : 9.5), LEAD.len)) : 0, k = Math.min(1, dt * 1.8); LEAD.cx = lerp(LEAD.cx, f ? clamp((q[0] - P.x) * .42, -6, 6) : 0, k); LEAD.cz = lerp(LEAD.cz, f ? clamp((q[1] - P.z) * .6, -6.5, 7) : 0, k); LEAD.cd = lerp(LEAD.cd, f ? 1.12 : 1, k); if (mode !== 'town') glow(0) }
  const B = LEAD.bird; if (B) B.k.g.visible = mode === 'town' && (LEAD.f === B || LEAD.bye > 0); if (mode !== 'town') { if (LEAD.f) LEAD.at = Math.max(LEAD.at, now - .2); return }
  if (LEAD.bye > 0 && B) { LEAD.bye -= dt; B.y += dt * 7; B.x += dt * 4; B.z -= dt * 5; B.h = 2.4; B.k.step(dt, 6); B.k.g.position.set(B.x, B.y, B.z); B.k.g.rotation.y = B.h; if (LEAD.bye <= 0) undress(B.k) }
  const on = !!LEAD.want && now - LEAD.at < .35 && canLead(), was = LEAD.to, ride = !!P.ride; let f = LEAD.f; if (!f) { if (!on) return; start(); f = LEAD.f } if (LEAD.f === f && f === ER.dog) { stop(); return }
  // 다 왔는지, 갈 곳이 바뀌었는지
  const close = was && !LEAD.map && Math.hypot(P.x - was.x, P.z - was.z) < (ride ? 13 : 6.5);
  if (!on) { if (close && !LEAD.joy) arrive(f); if (LEAD.joy > 0) { LEAD.joy -= dt; LEAD.l = null } if (LEAD.joy <= 0) return stop() }
  else {
    LEAD.joy = Math.max(0, LEAD.joy - dt); const w = LEAD.want, j = was ? Math.hypot(w.x - was.x, w.z - was.z) : 99; if (was && j > 4 && close && !LEAD.joy) arrive(f);
    if (LEAD.map) { LEAD.l = null; LEAD.to = null } else { const age = now - (LEAD.pt ?? -9); if (!LEAD.l || j > 6 || (j > 1.5 && age > 1) || w.way !== LEAD.way || (age > 1 && !w.way && (LEAD.obs !== V.obs.length || LEAD.car !== ride || LEAD.lost > .6))) plan() }
  }
  V.arrow.visible = V.guide.visible = false; if ((LEAD.tt -= dt) < 0) { LEAD.tt = .5; top3(1); LEAD.top = Math.min(.6, 1 - 2 * ($('chip').hidden ? 0 : $('chip').getBoundingClientRect().bottom + 14) / innerHeight) } // 위에 뜬 놀이 이름에 가려지지 않게
  // 어디에 서 있을까
  const pv = Math.hypot(P.x - (LEAD.px ?? P.x), P.z - (LEAD.pz ?? P.z)) / Math.max(dt, .001), x0 = f.x, z0 = f.z, max = Math.max(12, Math.min(pv, 26) * 1.5); LEAD.px = P.x; LEAD.pz = P.z; let tx = f.x, tz = f.z, hold = LEAD.joy > 1.1, near = false;
  if (LEAD.l && !hold) {
    const [s, off] = along(P.x, P.z), left = LEAD.len - s; LEAD.s = s; near = left < (ride ? 8 : 4.5); LEAD.lost = off > (ride ? 9 : 5) ? LEAD.lost + dt : 0;
    let L = ride ? 12.4 : 8.4; L += Math.min(pv, 16) * (ride ? .14 : .2); while (L > 2.6 && !inView(spot(Math.min(s + L, LEAD.len)))) L -= .7; LEAD.lead = lerp(LEAD.lead, L, Math.min(1, dt * 3));
    const q = spot(LEAD.sd); if (Math.hypot(q[0] - f.x, q[1] - f.z) < 3) LEAD.sd += clamp((clamp(s + LEAD.lead, 0, Math.max(0, LEAD.len - 1)) - LEAD.sd) * 4, -max, max) * dt; [tx, tz] = spot(LEAD.sd);
    if (s > LEAD.best + .4) { LEAD.best = s; LEAD.idle = 0 } else LEAD.idle += dt * (s < LEAD.best - 2 ? 2 : 1);
    if (AUTO) LEAD.idle = Math.min(LEAD.idle, LEAD.hi ? 0 : 9);
  } else if (!LEAD.l && LEAD.map && on) { const r = ride ? 4.6 : 2.1; tx = P.x + r; tz = P.z + .5; LEAD.idle = 9 } else LEAD.idle = 0;
  if (on && !near && now > LEAD.next && (!LEAD.hi || LEAD.idle > 2.5)) call(f);
  // 그리로 뛰어가기. 길 위에서는 막힐 것이 없고, 길로 들어설 때만 건물을 돌아간다
  const d = Math.hypot(tx - f.x, tz - f.z); if (d > .05) { const v = Math.min(d, max * 1.3 * dt); f.x += (tx - f.x) / d * v; f.z += (tz - f.z) / d * v } if (!f.bird && (d > 1 || !LEAD.l)) outOf(f, .4);
  LEAD.jam = d > 2.5 ? (LEAD.jam || 0) + dt : 0; if (d > 24 || (LEAD.jam > 2.2 && !f.bird)) { f.x = tx; f.z = tz; LEAD.jam = 0; burst(V.sc, f.x, .8, f.z, ['#ffd93b', '#fff3b8'], 10, 3) }
  const sp = Math.min(Math.hypot(f.x - x0, f.z - z0) / Math.max(dt, .001), 14), run = sp > 1; f.h += angle((run ? Math.atan2(f.x - x0, f.z - z0) : Math.atan2(P.x - f.x, P.z - f.z)) - f.h) * Math.min(1, dt * (run ? 10 : 7));
  // 모습
  const g = f.k.g, far = cam.position.distanceTo(g.position); LEAD.hop = Math.max(0, LEAD.hop - dt); if (near && !run) f.k.happy = Math.max(f.k.happy, .2); const hop = LEAD.hop && !run ? Math.abs(Math.sin(LEAD.hop * 8)) * .6 : 0; LEAD.big = lerp(LEAD.big, (ride ? 2.6 : 2.1), Math.min(1, dt * 5)); g.scale.setScalar(LEAD.big);
  if (f.bird) f.y = lerp(f.y, (ride ? 3.2 : 2.3) + Math.sin(now * 2.6) * .15, Math.min(1, dt * 3)); g.position.set(f.x, (f.y || 0) + hop, f.z); g.rotation.y = f.h; f.k.step(dt, run ? sp * .7 : 0); fat.value = far * .0062 * (1 + Math.sin(now * 4.5) * .2) / LEAD.big; fat2.value = fat.value + far * .0034 / LEAD.big; glow(f); if (f.tag) f.tag.visible = false;
  if (run && (LEAD.tr = (LEAD.tr || 0) + dt) > .09) { LEAD.tr = 0; burst(V.sc, x0, (f.y || .3) + .2, z0, [HOT], 1, 1.6, 2.5) }
}
share({ LEAD, makeBird });
})();
