// 마을과 집에서 단추 한 번으로 끝나던 일을 가까이에서 손으로 직접 한다: 물과 밥 주기, 공룡 돌보기, 화석 캐기, 눈사람 굴리기, 불 끄기
/* 모두 { ..., then } 을 받는다. 끝까지 하면 있던 자리로 돌아온 다음 then()을 부른다. 중간에 나가면 부르지 않는다.
   끌거나 문지르는 대신 콕콕 눌러도 되고, 틀리는 것은 없다 */
(() => {
share({ pourPlay, carePlay, digPlay, snowPlay, firePlay });
const SKY = '#aee0fb';
function near1(e, l, x, y) { let b = null, d = e; for (const q of l) { const r = Math.hypot(q.position.x - x, q.position.y - y); if (r < d) { d = r; b = q } } return b }
// 가까이에서 하는 놀이의 틀. 손가락이 닿아 있으면 m.on, 손을 떼면 m.off(짧게 눌렀는지, 움직인 거리)
function close(name, ask, o, then) {
  const m = cameFrom({ sc: new T.Scene(), cam: funCam(...(o.cam || [9.5, 4, 2.1, 12])), lum: [2.3, 1.8, [4, 12, 11], 9] }, P.x, P.z, ''), sc = m.sc, run = []; let idle = 0, held = 0, t0 = 0, p0 = [0, 0], went = 0; m.tune = o.tune;
  if (o.out) { sc.background = new T.Color(o.sky || SKY); add(sc, new T.PlaneGeometry(140, 80), o.out, 0, 0, -10, { r: [-1.57, 0, 0], flat: 1 }); for (const [x, z, s] of [[-13, -14, 5], [-3, -17, 6], [8, -15, 5.4], [17, -16, 6]]) add(sc, ball(1, 26), o.hill || '#86cf7e', x, 0, z, { s: [s, s * .5, 3], flat: 1 }) } else funRoom(sc, o.wall || '#ffe3b8', o.floor || ['#f2c79a', 'wood'], o.dot || '#fff0d2');
  m.wait = (t, f) => run.push([t, 0, null, f]); m.go = (t, k, f) => run.push([t, 0, k, f]); m.calm = () => !run.length;
  m.start = () => { kid.wear(S.wear); kid.g.visible = true; sc.add(kid.g); kid.g.scale.setScalar(1); kid.g.rotation.set(0, .5, 0); kid.pose = 'wave'; $('mini-info').textContent = name; talk(ask); m.wait(1.6, () => kid.pose === 'wave' && (kid.pose = 'stand')); m.begin?.() };
  m.down = () => { if (m.locked) return; idle = 0; held = 1; t0 = now; p0 = [ptr.x, ptr.y]; went = 0; m.on = 1; m.press?.() };
  m.move = () => { if (!held) return; went = Math.max(went, Math.hypot((ptr.x - p0[0]) * cam.aspect, ptr.y - p0[1])); m.drag?.() };
  m.step = dt => {
    const w = cam.aspect > 1; kid.g.position.set(w ? -4.4 : -3, 0, w ? -.4 : -1.2); if (held && pid === null) { held = m.on = 0; if (!m.locked) m.off?.(went < .07 && now - t0 < .6, went) }
    for (const r of [...run]) { r[1] += dt; const k = Math.min(1, r[1] / r[0]); r[2]?.(k); if (k >= 1) { run.splice(run.indexOf(r), 1); r[3]?.() } }
    m.tick?.(dt); if (m.locked || held) idle = 0; else if ((idle += dt) > 9) { idle = 0; talk(ask) }
  };
  m.say1 = s => { ask = s; idle = 0; talk(s) };
  // 다 했다: 축하하고 돌아간다
  m.finish = (text, t = 2.4) => { if (m.locked) return; m.locked = m.won = 1; hideHow(); snd.yay(); kid.pose = 'cheer'; for (let i = 0; i < 3; i++) m.wait(.05 + i * .35, () => burst(sc, rnd(-2.5, 2.5), rnd(2.5, 4), 1.2, undefined, 20, 5, 5)); if (text) talk(text); m.wait(t, () => { m.locked = 0; m.end = 1; closeMini(...m.home.slice(0, 2)) }) };
  m.stop = () => { m.bye?.(); gauge(); kid.g.visible = true; kid.g.rotation.set(0, 0, 0); if (m.end) setTimeout(() => then?.(), 80) };
  return m;
}
const grain = (sc, r, c, x, y, z, vx, vy, vz = 0, g = 9, life = .6) => { const b = add(sc, ball(r, 8), c, x, y, z, { flat: 1 }); b.v = new T.Vector3(vx, vy, vz); b.g = g; b.life = life; bits.push(b) };

/* ---------- 기울여 붓기: 화분과 텃밭에 물 주기, 강아지 그릇 채우기 ----------
   { n: 이름, ask, mk: () => 그림, top: 붓는 높이, food: 사료면 참, fill(k): 찬 만큼 바꾸기, out: 밖이면 참, text } */
function pourPlay(o) {
  const m = close(o.n, o.ask, { out: o.out && '#93d279' }, o.then), sc = m.sc, top = o.top || 2; let fill = 0, auto = 0, snd1 = 0, acc = 0, tilt = 0;
  add(sc, rbox(4.6, .5, 2.6, .2), o.out ? '#a5673f' : '#d99a5b', 0, .25, 0); const g = grp(sc, 0, .5, 0); g.add(o.mk()); const home = [3.1, 1.35, 1], at = new T.Vector3(...home);
  const can = grp(sc, ...home), b = grp(can); if (o.food) { add(b, rbox(1, 1.35, .6, .12), '#ff8f5a', .1, 0, 0); add(b, rbox(1.02, .5, .62, .1), '#fff3dd', .1, -.05, .01); add(b, rbox(.86, .2, .5, .05), '#b5743f', .1, .66, 0); for (const [x, y] of [[-.16, .09], [-.16, -.09], [.16, .09], [.16, -.09]]) add(b, ball(.09, 10), '#b5743f', .1 + x, -.05 + y, .34, { s: [1, 1, .4], flat: 1 }); add(b, rbox(.34, .1, .08, .04), '#b5743f', .1, -.05, .34, { flat: 1 }) }
  else { add(b, cyl(.5, .58, .85, 26), '#ff7a59', .1); add(b, torus(.4, .09), '#ff7a59', .62, .08, 0); add(b, cyl(.09, .14, 1.1, 14), '#ff7a59', -.72, .16, 0, { r: [0, 0, .95] }); add(b, cyl(.26, .12, .16, 18), '#ffd93b', -1.2, .5, 0, { r: [0, 0, .95] }); add(b, cyl(.4, .4, .04, 24), '#7fd3ff', .1, .42, 0, { flat: 1 }) }
  const nose = o.food ? [-.45, .7] : [-1.25, .55], hold = () => { const [x, y] = onPlane(1); at.set(clamp(x + (o.food ? .2 : .7), -3.4, 3.8), clamp(y + .25, top + 1, 4.6), 1) };
  m.press = m.drag = hold; m.off = tap => { if (tap) auto = .9; at.set(...home) };
  m.how = () => fill < 1 ? [[3.1, 1.35, 1], [.9, top + 1.3, 1]] : null;
  m.begin = () => o.fill?.(0); m.peek = () => ({ fill });
  m.tick = dt => {
    if (auto > 0 && !m.on) { auto -= dt; at.set(o.food ? .5 : 1.1, top + 1.2, 1); if (auto <= 0) at.set(...home) } can.position.lerp(at, Math.min(1, dt * 11)); const dx = can.position.x + nose[0], over = !m.won && (m.on || auto > 0) && Math.abs(dx) < 1.5 && can.position.y > top + .4; tilt = lerp(tilt, over ? 1 : 0, Math.min(1, dt * 8)); b.rotation.z = tilt * (o.food ? 1.9 : .85);
    if (over && tilt > .6) {
      acc += dt; while (acc > .03) { acc -= .03; const a = b.rotation.z, x = can.position.x + nose[0] * Math.cos(a) - nose[1] * Math.sin(a), y = can.position.y + nose[0] * Math.sin(a) + nose[1] * Math.cos(a); grain(sc, o.food ? .09 : .075, o.food ? pick(['#b5743f', '#d9964f', '#c98548']) : pick(['#8fe3ff', '#cdf1ff']), x + rnd(-.16, .16), y, 1 + rnd(-.15, .15), clamp(-x, -1, 1) * 1.1 + rnd(-.3, .3), -1, -1.6, 10, Math.max(.2, Math.sqrt((y - top * .6) / 5) * .8)) }
      if (now - snd1 > .16) { snd1 = now; o.food ? noise(0, .12, 2600, .1) : noise(0, .2, 1500 + fill * 900, .09, 900) } fill = Math.min(1, fill + dt / 2.5); o.fill?.(fill); if (fill >= 1) { jelly(g, 1.6); m.on = 0; at.set(...home); m.finish(o.text) }
    } g.rotation.z = over ? Math.sin(now * 14) * .012 : 0; o.tick?.(dt);
  };
  openMini(m);
}

/* ---------- 내 공룡 돌보기 ----------
   밥은 나뭇잎을 입에, 목욕은 비누 거품을 문지르고, 공은 던지고, 재울 때는 쓰다듬는다 */
function carePlay(k, lv, c, then) {
  const ASK = { feed: '나뭇잎을 집어서 공룡 입에 넣어 줘!', wash: '공룡 몸을 쓱쓱 문질러 씻겨 줘!', ball: '공을 잡고 공룡한테 휙 던져 봐!', nap: '공룡을 살살 쓰다듬어서 재워 줘!' }, N9 = { feed: '공룡 밥 주기', wash: '공룡 목욕', ball: '공룡이랑 공놀이', nap: '공룡 재우기' };
  const m = close(N9[k], ASK[k], { out: '#8ed47c', sky: k === 'nap' ? '#8fa3dd' : SKY, cam: [9.6, 4, 2.3, 10.2] }, then), sc = m.sc, d = makeBrachio(...c), v = new T.Vector3(); d.head.scale.setScalar([0, 1.75, 1.6, 1.4, 1.2, 1][lv]); d.g.scale.setScalar([0, .58, .62, .66, .7, .74][lv]); d.g.position.set(1.2, 0, -.6); d.g.rotation.y = -.75; sc.add(d.g); let n = 0, hop1 = 0;
  const mouth = () => d.head.localToWorld(v.set(0, -.2, .8)).clone(); m.peek = () => ({ k, n, mouth: mouth().toArray() });
  const leafG = () => grp(); let hold = null, L = [], tick = () => { };
  if (k === 'feed') {
    for (let i = 0; i < 3; i++) { const f = grp(sc, -3.2 + i * .95, .15, 1.9 - i * .15); for (const r of [0, 2.1, 4.2]) add(f, G('leaf', () => tube([[0, 0, 0], [.12, .6, 0], [.45, 1.05, 0], [.85, 1.05, 0]], [.05, .13, .2, .01], 12, 8)), '#3fae67', 0, 0, 0, { r: [0, r, 0], s: .75 }); f.h = f.position.clone(); L.push(f) }
    const eat = f => { L.splice(L.indexOf(f), 1); hold = null; n++; snd.bite(); setTimeout(snd.bite, 350); const q = f.position.clone(); m.go(.9, e => { f.position.lerpVectors(q, mouth(), Math.min(1, e * 4)); f.scale.setScalar(Math.max(.01, 1 - e)); d.lip(.5 + Math.sin(e * 30) * .5) }, () => { sc.remove(f); burst(sc, ...mouth().toArray(), ['#5cc979', '#a8e6a1'], 8, 2.5); hop1 = 1; if (!L.length) m.finish('냠냠! 나뭇잎 맛있다!'); else say(NUMK[n] + '!') }) };
    m.press = () => { const [x, y] = onPlane(1.8); hold = near1(1.5, L, x, y - .5) || L[0]; if (hold) grabFx(hold); m.drag() };
    m.drag = () => { if (!hold) return; const [x, y] = onPlane(1.2); hold.to = new T.Vector3(x, y - .3, 1.2); const q = mouth(); if (Math.hypot(x - q.x, y - q.y) < 1 && hold.position.distanceTo(q) < 2.2) eat(hold) };
    m.off = tap => { if (!hold) return; const f = hold; hold = null; f.to = null; if (tap) { L.includes(f) && eat(f) } else dropFx(f) };
    tick = dt => { for (const f of L) f.position.lerp(f === hold && f.to || f.h, Math.min(1, dt * 13)); if (hold) d.lip(.8); if (hold?.to) m.drag() };
    m.how = () => L[0] && !m.won ? [[L[0].h.x, .8, 1.9], mouth().toArray()] : null;
  }
  if (k === 'wash') {
    const F = [], Q = [], soap = grp(sc, 0, 0, 0); let lt = 0, rinse = 0, full = 0; add(soap, rbox(.8, .42, .5, .18), '#ff9cc6'); soap.visible = false;
    // 앞에서 보이는 몸에 거품이 묻을 자리를 고르게 잡아 둔다
    m.begin = () => { sc.updateMatrixWorld(true); const b = new T.Box3().setFromObject(d.g), rc = new T.Raycaster(), o = new T.Vector3(), z = new T.Vector3(0, 0, -1); for (let y = b.min.y + .25; y < b.max.y; y += .3) for (let x = b.min.x + .1; x < b.max.x; x += .3) { rc.set(o.set(x, y, 14), z); const h = rc.intersectObject(d.g, true)[0]; if (h && !Q.some(q => q.p.distanceTo(h.point) < .62)) Q.push({ p: h.point.clone() }) } };
    const bare = () => Q.filter(q => !q.on), part = () => 1 - bare().length / Q.length, near2 = l => { let b = null, r = 99; for (const q of l) { const [x, y] = onPlane(q.p.z), e = Math.hypot(q.p.x - x, q.p.y - y); if (e < r) { r = e; b = q } } return [b, r] };
    const lather = q => { q.on = 1; const f = foamM(.3 + Math.random() * .1); f.position.copy(q.p); f.position.z += .12; sc.add(f); jelly(f, 1); F.push(f); n = F.length; snd.bubble() };
    const wash1 = () => { rinse = .01; soap.visible = false; snd.water(); talk('쏴아! 물로 헹구자!'); m.go(2.2, e => { for (let i = 0; i < 3; i++) grain(sc, .08, '#8fe3ff', rnd(-1.5, 3), 6.4, rnd(-.5, 1), 0, -6, 0, 9, .7); for (const f of F) { f.position.y -= .025; f.scale.setScalar(Math.max(.01, 1 - e)) } }, () => { F.forEach(f => sc.remove(f)); hop1 = 1; m.finish('뽀득뽀득! 깨끗해졌다!') }) };
    // 벌써 거품이 있는 곳을 문지르면 가장 가까운 빈 곳으로 번진다. 거의 다 되면 나머지는 저절로 거품이 난다
    const rub = () => { const [x, y] = onPlane(1.6); soap.visible = !rinse; soap.position.set(x, y, 1.6); soap.rotation.z = Math.sin(now * 20) * .2; if (rinse || full || now - lt < .07) return; ray.setFromCamera(ptr, cam); const on = ray.intersectObject(d.g, true)[0], [q, r] = near2(bare()); if (!q || !on && r > .6 || r > .6 && now - lt < .25) return; lt = now; lather(q); if (part() < RUBBED) return; full = 1; const l = bare(); l.forEach((q, i) => m.wait(.15 + i * .15, () => { lather(q); burst(sc, q.p.x, q.p.y, q.p.z + .4, ['#ffd93b', '#fff'], 9, 3, 3) })); m.wait(.4 + l.length * .15, wash1) };
    const help = rubHelp(m, { part: () => full ? 1 : part() / RUBBED, left: () => full ? [] : bare().map(q => [q.p.x, q.p.y, q.p.z + .3]), c: '#58c8f5' }); tick = dt => help(dt, !rinse && !m.won);
    m.press = m.drag = rub; m.off = () => soap.visible = false; m.peek = () => ({ k, n, rinse, left: bare().length, all: Q.length }); m.how = () => rinse || full ? null : bare().slice(0, 4).map(q => q.p.toArray());
  }
  if (k === 'ball') {
    const B = grp(sc, -1.9, .6, 2), home = B.position.clone(); add(B, ball(.6, 24), '#ff5a48'); add(B, torus(.6, .07), W); let fly = 0, tr = [];
    const put = () => { const [x, y] = onPlane(2); B.position.set(clamp(x, -4, 3.5), Math.max(.6, y), 2); tr.push([x, y]); tr = tr.slice(-6) }, toss = () => { fly = 1; snd.whoosh(); const a = B.position.clone(); m.go(.75, e => { const q = mouth(); B.position.lerpVectors(a, q, e); B.position.y += Math.sin(e * 3.14) * 1.5; B.rotation.z -= .2 }, () => { n++; snd.tap(); hop1 = 1; burst(sc, ...mouth().toArray(), ['#ffd93b', '#fff'], 10, 3); say(NUMK[n] + '!'); const q = B.position.clone(); m.go(.8, e => { B.position.lerpVectors(q, home, e); B.position.y += Math.abs(Math.sin(e * 6.28)) * (1.6 - e); B.rotation.z += .15 }, () => { fly = 0; snd.tap(); if (n >= 3) m.finish('통통! 공놀이 재미있다!') }) }) };
    m.press = () => { if (fly) return; hold = B; tr = []; grabFx(B); put() }; m.drag = () => { if (hold && !fly) put() }; m.off = tap => { if (!hold || fly) return; hold = null; const a = tr[0], b = tr.at(-1); if (tap || a && Math.hypot(b[0] - a[0], b[1] - a[1]) > .35) toss(); else { dropFx(B); const q = B.position.clone(); m.go(.3, e => B.position.lerpVectors(q, home, e)) } };
    m.how = () => fly || m.won ? null : [[home.x, .6, 2], [-.4, 2.8, 1.4]];
  }
  if (k === 'nap') {
    let last = null; const lids = grp(d.head); bedLids(lids, c[0], .33, .22, .25, .19); lids.visible = false; const sun1 = new T.Color('#8fa3dd'), nt = new T.Color('#36427f');
    const pat = () => { const [x, y] = onPlane(.3); if (last) { const q = Math.hypot(x - last[0], y - last[1]); if (x > -2.5 && x < 4 && q < 2) n = Math.min(1, n + q * .045) } last = [x, y]; if (Math.random() < .12) burst(sc, x, y, 1, ['#ffd6e6', '#fff'], 2, 1) ; if (n >= 1 && !m.won) { m.locked = 0; [523, 440, 392, 330, 294, 262].forEach((f, i) => tone(f, f, i * .3, .5, 'sine', .1)); m.finish('쿨쿨. 공룡아 잘 자.', 3) } };
    m.press = () => { last = null; pat() }; m.drag = pat; m.off = tap => { if (tap) { n = Math.min(1, n + .2); last = null; pat() } };
    let z = 0; tick = dt => { lids.visible = n > .55; d.g.rotation.z = lerp(d.g.rotation.z, n * .22, Math.min(1, dt * 3)); d.head.rotation.x = n * .55; sc.background.copy(sun1).lerp(nt, n); if ((z += dt) > .9 && n > .5) { z = 0; const q = mouth(); grain(sc, .12, '#cfe0ff', q.x + .3, q.y + .7, q.z, .4, 1, 0, -.3, 1.5) } };
    m.how = () => m.won ? null : [[.4, 1.5, .5], [1.8, 1.9, .3], [.5, 1.6, .5], [1.9, 2, .3]];
  }
  m.tick = dt => { d.step(dt, 0); hop1 = Math.max(0, hop1 - dt * 1.6); d.g.position.y = Math.abs(Math.sin(hop1 * 6.28)) * .35; tick(dt) };
  openMini(m);
}

/* ---------- 화석 캐기: 흙을 문질러 걷어 내면 뼈가 조금씩 보인다 ---------- */
function digPlay(mk2, then) {
  const m = close('화석 캐기', '흙을 쓱쓱 문질러 봐! 무엇이 나올까?', { out: '#c99b62', hill: '#d8b47c', cam: [9.5, 3.4, 2.2, 11.5] }, then), sc = m.sc, bone = sized(mk2(), 3.1, 0, -.2), C = []; let snd1 = 0;
  add(sc, rbox(7.2, 4.5, .6, .4), '#7a5433', 0, 2.3, -.9); bone.position.set(0, .9, .1); sc.add(bone); const box = new T.Box3().setFromObject(bone); bone.position.y += 2.3 - (box.min.y + box.max.y) / 2; const bx = (box.min.x + box.max.x) / 2; bone.children[0].position.x -= bx * Math.cos(.2); bone.children[0].position.z -= bx * Math.sin(-.2); bone.scale.z = .3; // 흙 밖으로 나오지 않게 납작하게 두었다가, 다 캐면 제 모습이 된다
  const cs = ['#a5743f', '#b98450', '#9a6a3a', '#c4925b']; for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) { const q = add(sc, ball(.47, 10), cs[(i * 7 + j * 3) % 4], (i - 5) * .64 + (j % 2) * .2 - .1, .45 + j * .62, 1.25, { s: [1, .95, .5], r: [0, 0, i], flat: 1 }); C.push(q) } const all = C.length;
  const br = grp(sc, 0, 0, 1.9); add(br, cyl(.1, .13, 1.3, 12), '#d99a5b', .5, .6, 0, { r: [0, 0, -.7] }); add(br, rbox(.5, .5, .3, .08), '#ffe2a8', -.05, -.02, 0, { r: [0, 0, -.7] }); br.visible = false;
  const pop = q => { C.splice(C.indexOf(q), 1); sc.remove(q); grain(sc, .2, q.material.color.getStyle(), q.position.x, q.position.y, 1.5, rnd(-2, 2), rnd(1, 3), 1, 11, .7) };
  const help = rubHelp(m, { part: () => (1 - C.length / all) / .8, left: () => C.filter((_, i) => i % Math.ceil(C.length / 4) === 0).map(q => [q.position.x, q.position.y, 1.7]), c: '#e0a05a' }), rub = () => { const [x, y] = onPlane(1.25); br.visible = true; br.position.set(x, y, 1.9); br.rotation.z = Math.sin(now * 22) * .25; let hit = 0; for (const q of [...C]) if (Math.hypot(q.position.x - x, q.position.y - y) < .66) { pop(q); hit = 1 } if (hit && now - snd1 > .1) { snd1 = now; noise(0, .12, 900, .16, 500) } if (!m.won && C.length <= all * .2) { for (const q of [...C]) pop(q); br.visible = false; jelly(bone, 1.5); m.finish('우와! 화석이 나왔다!', 2) } };
  m.press = m.drag = rub; m.off = () => br.visible = false; m.how = () => m.won ? null : [[-2, 3.4, 1.4], [2, 3.2, 1.4], [-2, 2.2, 1.4], [2, 2, 1.4]]; m.peek = () => ({ left: C.length, all }); m.tick = dt => { help(dt, !m.won); if (cam.aspect > 1) kid.g.position.set(-5.3, 0, .3); if (m.won) { bone.scale.z = lerp(bone.scale.z, 1, .12); bone.position.z = lerp(bone.position.z, .8, .12); bone.rotation.y = Math.sin(now * 2) * .3 } };
  openMini(m);
}

/* ---------- 눈사람: 눈덩이를 굴리면 점점 커진다. 다 굴린 눈덩이는 하나씩 쌓인다 ----------
   i: 벌써 쌓은 수, piece(i): i번째 덩이의 그림, up(i): 하나 쌓을 때마다 */
function snowPlay(i, piece, up, then) {
  const ASK = ['눈덩이를 데굴데굴 굴려 봐!', '눈덩이를 하나 더 굴리자!', '이제 얼굴을 굴리자!'], R = [1.05, .75, .56], Y = [.95, 2.35, 3.4];
  const m = close('눈사람 만들기', ASK[i], { out: '#ffffff', sky: '#b9d6ee', hill: '#e6f1fa', cam: [10.5, 4.6, 1.9, 12] }, then), sc = m.sc, man = grp(sc, 2.5, 0, -1.2), fl = []; let b = null, r = .3, go = 0, snd1 = 0, to = null;
  for (let j = 0; j < i; j++) { const p = piece(j); p.position.y = Y[j]; man.add(p) } for (let j = 0; j < 40; j++) fl.push(add(sc, ball(.06, 6), W, rnd(-7, 7), rnd(0, 8), rnd(-3, 2), { flat: 1 }));
  const fresh = () => { r = .3; go = 0; to = null; b = grp(sc, -2.3, .3, 1.4); b.q = grp(b); add(b.q, ball(1, 26), W, 0, 0, 0); for (const [x, y, z] of [[.7, .5, .45], [-.6, .6, .5], [.1, -.7, .65], [-.7, -.4, -.5], [.5, .1, -.8]]) add(b.q, ball(.22, 10), '#e3eef8', x, y, z, { flat: 1 }); b.q.scale.setScalar(r) };
  const aim = () => { const p = groundHit(.2); if (p && b) to = [clamp(p[0], -3.6, 3.6), clamp(p[1], .2, 2.9)] };
  const grow = q => { if (!b || !go && q <= 0) return; go += q; r = lerp(.3, R[i], Math.min(1, go / 7)); if (go >= 7 && b) { const g = b, a = g.position.clone(); b = null; to = null; snd.whoosh(); const k = i; m.go(.7, e => { g.position.lerpVectors(a, v.set(2.5, Y[k], -1.2), e); g.position.y += Math.sin(e * 3.14) * 1.4 }, () => { sc.remove(g); const p = piece(k); p.position.y = Y[k]; man.add(p); jelly(man, 1.2); snd.star(); burst(sc, 2.5, Y[k] + .6, 0, ['#fff', '#e6f4ff'], 18, 4); i = k + 1; up(i); if (i < 3) { fresh(); m.say1(ASK[i]) } else m.finish('눈사람 완성!') }) } }, v = new T.Vector3();
  m.press = m.drag = aim; m.off = tap => { to = null; if (tap) grow(1.5) }; m.begin = fresh; m.snow = 1; m.peek = () => ({ i, go, at: b && b.position.toArray() }); m.how = () => b && !m.won ? [b.position.toArray(), [1.6, .3, 2.4], [-2.6, .3, 2.2], [1, .3, 1.6]] : null;
  m.tick = dt => { for (const f of fl) { f.position.y -= dt * 1.3; if (f.position.y < 0) f.position.y = 8 } if (!b) return; if (to) { const x0 = b.position.x, z0 = b.position.z, k = Math.min(1, dt * 7); b.position.x = lerp(x0, to[0], k); b.position.z = lerp(z0, to[1], k); const dx = b.position.x - x0, dz = b.position.z - z0, q = Math.hypot(dx, dz); if (q > .002) { b.q.rotateOnWorldAxis(v.set(dz / q, 0, -dx / q), q / r); if (now - snd1 > .14 && q > .01) { snd1 = now; noise(0, .12, 500, .12, 300) } grow(q) } } if (b) { b.q.scale.setScalar(r); b.position.y = r } };
  openMini(m);
}

/* ---------- 불 끄기: 꾹 누르고 있으면 물줄기가 나오고, 손가락을 따라간다 ---------- */
function firePlay(left, then) {
  const m = close('불 끄기', '꾹 누르고 물줄기를 불에 뿌려 줘!', { out: '#8ed47c', cam: [12, 4.6, 2.9, 12.5] }, then), sc = m.sc, F = []; let acc = 0, auto = 0, snd1 = 0, at = [0, 0];
  const h = grp(sc, 1.6, 0, -1.2); add(h, rbox(5.4, 3.6, 2.4, .12), '#ffe3b8', 0, 1.8); add(h, prism(6.2, 1.8, 3), '#58a6ff', 0, 3.6); add(h, rbox(1.2, 2, .14, .08), '#a06a43', 0, 1, 1.22); for (const s of [-1, 1]) { add(h, rbox(1.25, 1.2, .14, .08), W, s * 1.75, 2.1, 1.2); add(h, rbox(1, .95, .16, .06), '#7a6a72', s * 1.75, 2.1, 1.22) }
  for (const [x, y, s] of [[-1.75, 1.6, .62], [1.75, 1.6, .66], [0, 2, .7], [-1.1, 4.1, .66], [1.2, 4, .7]].slice(0, left)) { const f = flame(h, x, y, 1.5, s); f.hp = 1; f.i = F.length; f.my = 0; F.push(f) }
  const t = makeTruck(); t.g.scale.setScalar(.72); t.g.position.set(-4.3, 0, .4); t.g.rotation.y = .9; sc.add(t.g); const gun = grp(sc, -3, 2.3, 1.4); add(gun, cyl(.16, .24, 1, 16), '#c9cfe6', 0, 0, .3, { r: [1.57, 0, 0] }); add(gun, torus(.22, .07), '#ffd93b', 0, 0, .8);
  const aim = () => { at = onPlane(.5) }; m.press = m.drag = aim; m.off = tap => { if (tap) auto = .7 }; const v = new T.Vector3(), Wp = f => f.getWorldPosition(v);
  m.begin = () => { kid.g.visible = false; snd.siren() }; m.peek = () => ({ left: F.length, won: !!m.won, pals: Object.keys(PO).length, hp: ALL.map(f => +f.hp.toFixed(2)), at: F.map(f => { const p = Wp(f); return [p.x, p.y + .6, .5] }) }); m.how = () => F[0] && !m.won ? [[-.6, 2, .5], (p => [p.x, p.y + .6, .5])(Wp(F[0]))] : null;
  // 친구와 함께: 물을 뿌린 만큼을 서로 더한다. 친구의 물줄기는 친구가 선 곳에서 나온다
  const ALL = [...F], off0 = 31 & ~((1 << ALL.length) - 1), PO = {}; let on1 = 0;
  const out = f => { F.splice(F.indexOf(f), 1); const p = Wp(f); burst(sc, p.x, p.y + .8, .8, ['#fff', '#dfe8f0', '#cdeeff'], 20, 3.5, -1); noise(0, .7, 3000, .16); h.remove(f); if (!F.length) m.finish('치익! 불이 다 꺼졌다!'); else say(pick(['치익!', '잘한다!'])) }, jet = (x0, y0, z0, x1, y1) => { const k = .5, x = x1 + rnd(-.25, .25), y = y1 + rnd(-.25, .25); grain(sc, rnd(.08, .15), pick(['#8fe3ff', '#cdf1ff', '#6fcdf8']), x0, y0, z0, (x - x0) / k, (y - y0) / k + 9 * k / 2, (.4 - z0) / k, 9, k) };
  const D = DUO.co('fire', m, { spot: i => (cam.aspect > 1 ? [-5.9 - i * 1.3, 1.6, 1] : [-3.6 - i, 2.2, 1]), pose: (r, q) => m.won ? 'cheer' : q.d[4] ? 'work' : 'stand', data: () => [off0 | ALL.reduce((a, f) => a | (F.includes(f) ? 0 : 1 << f.i), 0), [0, 1, 2, 3, 4].reduce((a, i) => a * 16 + Math.min(15, Math.floor((ALL[i]?.my || 0) * 15)), 0), at[0] * 2 + 16, at[1] * 3 + 4, on1],
    same(q, o, r) { const d = DUO.open(q.d[1], [16, 16, 16, 16, 16]); PO[r.id] = { x: q.d[2] / 2 - 8, y: q.d[3] / 3 - 4 / 3, on: q.d[4], d, t: now }; for (const f of [...F]) { const c = (d[f.i] || 0) / 15, was = o[f.i] || 0; if (c > was) { f.hp -= c - was; o[f.i] = c } if (f.hp <= 0 || q.d[0] >> f.i & 1) out(f) } } });
  m.tick = dt => {
    D.step(); for (const id in PO) { const o = PO[id], r = N.R[id]; if (!r || r.d.m !== 99 || now - o.t > 1) { delete PO[id]; continue } if (o.on && !m.won) { o.a = (o.a || 0) + dt; while (o.a > .03) { o.a -= .03; jet(r.g.position.x + .5, 1.3, r.g.position.z + .5, o.x, o.y) } } }
    kid.g.visible = m.won ? true : false; if (m.won) kid.g.position.set(-1.6, 0, 1.6); auto -= dt; gun.lookAt(at[0], at[1] + 1, .5); const on = !m.won && (m.on || auto > 0); on1 = on ? 1 : 0; if (on) {
      acc += dt; while (acc > .016) { acc -= .016; jet(-3, 2.3, 1.6, at[0], at[1]) } if (now - snd1 > .15) { snd1 = now; noise(0, .2, 1700, .1, 900) }
      for (const f of [...F]) { const p = Wp(f); if (Math.hypot(p.x - at[0], p.y + .7 - at[1]) < 1.05) { f.hp -= dt / .85; f.my += dt / .85; if (Math.random() < .25) grain(sc, .16, '#eef3f8', p.x + rnd(-.4, .4), p.y + 1, .8, 0, 1.6, 0, -1, .8); if (f.hp <= 0) out(f) } }
    } for (const f of F) { const s = f.s * (.35 + .65 * Math.max(0, f.hp)); f.scale.set(s * (1 + Math.sin(now * 9 + f.p) * .1), s * (1 + Math.sin(now * 13 + f.p) * .16), s) }
  };
  openMini(m);
}
})();
