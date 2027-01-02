// 마을 놀이를 친구와 함께: 숨바꼭질, 피자 가게, 아이스크림(sunny.js), 축구, 그네(ride.js), 과자 기차(candy2.js), 버스(bus.js), 병원(mini.js), 불 끄기(handy.js), 아픈 공룡(play.js), 몬스터 섬(hero.js), 박물관(museum.js), 수족관(tank.js), 불꽃놀이(pay.js), 모래성(sand.js)이 함께 쓰는 약속
/* 혼자면 전과 똑같이 동물 친구와 논다. 누가 놀이를 시작하면 가까이 있는 친구에게 그림 초대장이 뜨고(team.js), 좋다고 하면 그 놀이에 들어온다.
   서버에 새로 쓰는 자리는 없다. 어느 놀이인지는 있는 곳 m(숨바꼭질, 버스)이나 탈것 번호 r(축구, 기차: 마을 안이라 m은 0)로 알리고, 놀이에서 일어난 일은 숫자 s 하나에 담는다.
   m은 20으로 나눈 나머지가 집 번호라서, 집과 겹치지 않게 나머지가 18이나 19인 것만 쓴다 */
(() => {
const HASH = id => { let h = 7; for (const c of id || '') h = (h * 31 + c.charCodeAt(0)) % 997; return h + 1 }, PAIR = 999; // 짝을 알아보는 작은 번호
// 여러 작은 수를 큰 수 하나로: [[값, 몇까지], ...]
const pack = l => l.reduce((a, [v, n]) => a * n + clamp(Math.round(v) || 0, 0, n - 1), 0);
const open = (s, ns) => { const o = []; for (const n of [...ns].reverse()) { o.unshift(s % n); s = Math.floor(s / n) } return o };
const rng = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const mix = (l, f) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }; // 씨앗이 같으면 어느 기기에서나 같은 순서
/* 놀이마다: m이나 r 번호, max 몇 명까지, sz 숫자 s에 담는 것들의 크기, near 초대장을 받을 만큼 가까운지, go 들어가기, pic 그림, call 지금 부를 만한지 */
const at = (x, z, r = 32) => Math.hypot(P.x - x, P.z - z) < r;
const P2 = {
  hide: { m: 58, max: 4, sz: [100, 2, 3, 2048, 1000, 12, 50], near: () => Math.hypot(P.x - 140, P.z - 59.6) < 60, go: () => openHide(1), pic: () => thumb('Bhide', BIG.hide[2]) },
  kick: { r: 32, max: 2, sz: [100, 2, 10, 100, 30, 3, 1000], near: () => !!V.kick && Math.hypot(P.x - 20.7, P.z + 140.6) < 55, go: () => openKick(V.kick, 1), pic: () => thumb('duokick', () => mk(g => { const b = V.kick.children[0].clone(); b.position.set(0, 1, 0); b.rotation.set(0, 0, 0); b.scale.setScalar(2); g.add(b) })) },
  train: { r: 33, max: 3, sz: [2, 2, 7000, 4, 24], near: () => onCity() && trainOk(), go: () => cdPlay.train(1), pic: () => thumb('duotrain', () => mk(g => trainPic(g))) },
  pizza: { m: 59, max: 3, sz: [100, 4, 1000, 2 ** 18, 16, 16], near: () => at(174, -19.8), go: () => openPizza(), pic: () => thumb('duopizza', BIG.pizza[2]) },
  ice: { m: 79, max: 3, sz: [20, 5, 100, 4, 2 ** 18, 5 ** 6, 8], near: () => at(146, 27.4, 45), go: () => openIce(), pic: () => thumb('duoice', BIG.ice[2]) },
  doc: { m: 98, max: 3, sz: [100, 2, 1000, 64, 8, 32, 7, 32, 32], near: () => at(42, -24.6), go: () => openDoc(), pic: () => thumb('duodoc', BIG.doc[2]) },
  fire: { m: 99, max: 3, sz: [2, 1, 1, 32, 2 ** 20, 32, 32, 2], near: () => !M.cur && at(-2, -18, 48), go: () => firePlay(5, () => { did('fire'); cheer(2.5); stars(3); talk(MISS.fire.end + ' 별 세 개!') }), pic: () => thumb('mfire', MISS.fire.make), call: r => read(r, 'fire')[3] < 31 },
  sick: { r: 34, max: 4, sz: [2, 9], near: () => !M.cur && at(42, -23.8, 45), go: () => sickJoin(), call: r => !read(r, 'sick')[0], pic: () => thumb('duosick', () => makeBrachio('#8fd6f5', '#4f9fd0', '#ffd93b').g) },
  mon: { m: 118, max: 3, sz: [12, 2, 1, 5, 3, 8, 200, 200, 200, 64, 64, 64], near: () => !M.cur && at(112, 92, 100), go: () => enterMon(), pic: () => stagePic(Math.min(S.hero.stage, 4)) },
  museum: { m: 119, max: 4, sz: [100], near: () => !M.cur && at(MUS.x, MUS.z + 6, 34), go: () => openMuseum(), pic: () => thumb('duomus', () => BIG.museum[2]()) },
  tank: { m: 138, max: 3, sz: [3, 2 ** 24, 32, 32, 16, 13], near: r => !M.cur && (read(r, 'tank')[0] === 1 ? at(MUS.x, MUS.z + 6, 34) : at(24, 61, 40)), go: r => openTank(read(r, 'tank')[0] === 1 ? [MUS.x, MUS.z + 6.6, '물고기야, 또 올게!'] : null), pic: () => thumb('Btank', BIG.tank[2]), call: r => read(r, 'tank')[0] < 2 },
  fire2: { r: 35, max: 4, sz: [32, 1536, 1536, 1536], near: () => !M.cur && at(-163, 36, 42), go: () => openFire(), pic: () => firePic() },
  swing: { r: 36, max: 2, sz: [256, 256, 8], near: () => !M.cur && at(V.swings[0].getWorldPosition(new T.Vector3()).x, SQ.yard[1], 32), go: () => openSwing(), pic: () => thumb('duoswing', () => mk(g => { for (const s of [-1, 1]) { add(g, cyl(.05, .05, 2.8, 8), W, s * .5, 1.5); } add(g, rbox(1.4, .2, .7, .08), '#ffd93b', 0, .1); add(g, cyl(.1, .1, 2, 12), '#b98af0', 0, 2.9, 0, { r: [0, 0, Math.PI / 2] }) })) },
  sand: { m: 139, max: 2, sz: [2, 512, 512, 122473, 122473], near: () => !M.cur && at(...SANDP, 40), go: () => openSand(1), pic: () => thumb('duosand', BIG.sand[2]), call: r => !read(r, 'sand')[0] },
  bus: { m: 78, max: 4, sz: [20, 2, 2, 1e7], near: r => Math.hypot(P.x - r.px, P.z - r.pz) < 32 && !M.cur, go: r => busJoin(r), pic: () => thumb('duobus', () => makeTruck('#ffc52e', true).g), call: r => busWait(r) }
};
const kindOf = r => { for (const k in P2) if (P2[k].m ? r.d.m === P2[k].m : r.d.m === 0 && r.d.r === P2[k].r) return k; return null };
const read = (r, k = kindOf(r)) => open(r.d.s || 0, P2[k].sz), pals = k => N.on ? Object.values(N.R).filter(r => kindOf(r) === k).sort((a, b) => a.id < b.id ? -1 : 1) : [];
const code = (k, l) => pack(l.map((v, i) => [v, P2[k].sz[i]]));
// 지금 내가 부름을 받을 만한 놀이. 사람이 찼으면 부르지 않는다
const calls = r => { const k = kindOf(r); return k && pals(k).length < P2[k].max && (!P2[k].call || P2[k].call(r)) ? k : null };
const tags = (on = 1) => { for (const r of Object.values(N.R)) r.tag.visible = !!on };
// 친구를 이 자리에 이 모습으로 둔다
function put(r, x, y, z, a, pose, dt, sp = 0, s = 1) { const g = r.g; if (g.parent !== scene()) scene().add(g); r.att = null; g.visible = true; g.position.set(x, y, z); g.rotation.set(0, a, 0); g.scale.setScalar(s); if (!r.pt) r.k.pose = pose; r.k.step(dt, sp) }
const near = k => N.on ? Object.values(N.R).filter(r => r.d.m === 0 && !r.d.r && !r.d.c && P2[k].near(r)) : [];
/* 한 가지를 여럿이 같이 만드는 놀이(피자, 아이스크림, 병원). 혼자여도 이대로 쓰고, 친구가 오면 저절로 함께가 된다
   모두 같은 씨앗 seed와 판 번호 R로 손님과 차림을 똑같이 만든다. 저마다 이번 판에 자기가 한 일을 모두 모아 알리므로(sz의 앞 셋은 판, 단계, 씨앗), 소식이 몇 번 빠져도 어긋나지 않는다.
   누가 앞서가면 나머지가 따라간다. 그래서 느린 친구를 기다리느라 멈추는 일이 없다
   data 내가 한 일, ph 내 단계, free 지금 다음 판으로 넘어가도 되는지, jump 판 바꾸기, same 같은 판인 친구가 한 일을 내 화면에도 하기(q.d, 그 친구를 두고 기억할 것 o), spot 친구가 설 자리 */
function co(k, m, { data, ph = () => 0, free = () => false, jump, same, spot, pose }) {
  const { sz } = P2[k], RN = sz[0] - 1, st = r => { const [R, ph, seed, ...d] = read(r, k); return { R, ph, seed, d } }, l = () => pals(k), mem = {}; let had = 0;
  const c = { R: 0, seed: Math.floor(Math.random() * sz[2]), pals: l, rng: (n = 0) => rng(c.seed * 1009 + (n < 0 ? 0 : c.R * 31) + n), up() { c.R = c.R % RN + 1 }, ahead: R => { const q = (R - c.R + RN) % RN; return q > 0 && q < RN / 2 },
    // 이미 하고 있는 친구가 있으면 그 판으로 들어간다
    meet() { const q = l().map(st).find(q => q.R); if (q) { c.seed = q.seed; c.R = q.R; return true } c.up(); return false },
    step() {
      const a = l(); if (a.length && !had) { snd.yay(); say('친구랑 같이 하자!', { keep: 1 }) } had = a.length; if (!c.R) return;
      for (const r of a) { const q = st(r); if (!q.R) continue; if (q.seed !== c.seed) { if (free() && (c.ahead(q.R) || q.R === c.R && r.id < N.uid)) { c.seed = q.seed; c.R = q.R; return jump() } continue }
        if (q.R === c.R) { const o = mem[r.id]?.R === c.R ? mem[r.id] : mem[r.id] = { R: c.R }; same(q, o, r) } else if (c.ahead(q.R) && free()) { c.R = q.R; return jump() } }
    } };
  m.nm = P2[k].m; m.hail = () => { }; m.net = () => { const g = kid.g.position; return { x: g.x, y: 0, z: g.z, h: kid.g.rotation.y, s: code(k, [c.R, ph(), c.seed, ...data()]) } };
  m.pal = (r, dt) => { const [x, z, a = .3] = spot(l().indexOf(r)); r.tag.visible = true; put(r, x, 0, z, a, pose?.(r, st(r)) || 'stand', dt); return true };
  const end = m.stop; m.stop = () => { end?.(); tags() }; if (sz[0] === 2) c.R = 1; return c; // 판이 없는 놀이는 sz가 [2, 1, 1, ...]
}
// 마을 안에서 하는 놀이 가운데 지금 내가 하는 것: [탈것 번호 자리 r, 숫자 s]. net.js가 묻는다
const townCode = () => { const on = M.cur === 'amb' && M.i === 3; return !P.ride && (on || M.sickT > now) ? [P2.sick.r, code('sick', [on ? 0 : 1, 1 + Math.min(7, M.my || 0)])] : null }; // 다 고친 뒤에도 잠깐 더 알려서, 친구가 마지막 반창고를 놓치지 않게 한다
/* 넓은 곳을 저마다 걸어 다니며 만나는 놀이(박물관). 아이가 선 자리를 그대로 보낸다. data: 보낼 숫자들, seen: 지금 친구가 보여도 되는지, pose */
function roam(k, m, { data, seen = () => true, pose }) { let had = 0; m.nm = P2[k].m; m.hail = () => { }; m.net = () => { const g = kid.g; return { x: g.position.x, y: 0, z: g.position.z, h: g.rotation.y, s: code(k, data()) } };
  m.pal = (r, dt) => { const d = Math.hypot(r.d.x - r.px, r.d.z - r.pz); r.tag.visible = seen(); put(r, r.px, 0, r.pz, r.h, pose?.(r) || 'stand', dt, d > .12 ? Math.min(8, d * 5) : 0); r.g.visible = seen(); return true }; const end = m.stop; m.stop = () => { end?.(); tags() }; hello(m, k);
  return { pals: () => pals(k), read: r => read(r, k), step: () => hello(m, k) } }
// 친구가 들어오면 반긴다
function hello(m, k) { const n = pals(k).length; if (n && !m.hadPal) { snd.yay(); say('친구랑 같이 하자!', { keep: 1 }) } m.hadPal = n }
share({ duoCode: townCode, DUO: { co, roam, hello, P: P2, hash: HASH, PAIR, open, rng, mix, kindOf, read, pals, code, calls, tags, put, near } });
})();
