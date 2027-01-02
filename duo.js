// 마을 놀이를 친구와 함께: 숨바꼭질(sunny.js), 축구(ride.js), 과자 기차(candy2.js), 버스(bus.js)가 함께 쓰는 약속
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
const P2 = {
  hide: { m: 58, max: 4, sz: [100, 2, 3, 2048, 1000, 12, 50], near: () => Math.hypot(P.x - 140, P.z - 59.6) < 60, go: () => openHide(1), pic: () => thumb('Bhide', BIG.hide[2]) },
  kick: { r: 32, max: 2, sz: [100, 2, 10, 100, 30, 3, 1000], near: () => !!V.kick && Math.hypot(P.x - 20.7, P.z + 140.6) < 55, go: () => openKick(V.kick, 1), pic: () => thumb('duokick', () => mk(g => { const b = V.kick.children[0].clone(); b.position.set(0, 1, 0); b.rotation.set(0, 0, 0); b.scale.setScalar(2); g.add(b) })) },
  train: { r: 33, max: 3, sz: [2, 2, 7000, 4, 24], near: () => onCity() && trainOk(), go: () => cdPlay.train(1), pic: () => thumb('duotrain', () => mk(g => trainPic(g))) },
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
share({ DUO: { P: P2, hash: HASH, PAIR, open, rng, mix, kindOf, read, pals, code, calls, tags, put, near } });
})();
