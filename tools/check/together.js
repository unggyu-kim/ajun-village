// 친구와 함께 보는 집 파티와 식사를 두 화면(또는 세 화면)으로 확인한다. 서버 없이, 한 화면이 보내는 것을 다른 화면에 그대로 건네준다
// 쓰는 법: node together.js [party|meal|leave|both|call ...]   SHOT=폴더를 주면 사진도 찍는다. 묶음은 서로 상관없어서 한꺼번에 돈다
const { serve, launch, open } = require('./game.js'), SHOT = process.env.SHOT, only = process.argv.slice(2);
const must = (ok, t, x = '') => { if (!ok) throw Error(t + ' ' + JSON.stringify(x)); console.log('✓ ' + t) };
// 진짜 서버 대신: update로 보낸 것을 모아 두었다가 다른 화면의 remote로 넣는다. 숫자가 아닌 값은 규칙처럼 막는다
const join = (g, id) => g.page.evaluate(id => {
  window.firebase = { database: { ServerValue: { TIMESTAMP: 'now' } } }; window.OUT = {}; window.DRAW = 0; N.solo = 0; N.uid = id; N.on = 1; N.last = {}; N.mineRef = { update: async u => { for (const k of ['s', 'r', 'ek', 'et', 'x', 'y', 'z']) if (u[k] != null && !Number.isFinite(u[k])) throw Error('규칙에 막힘 ' + k); for (const k in u) u[k] === null ? delete OUT[k] : OUT[k] = u[k] }, remove: async () => { } };
}, id);
async function link(gs, ms) { // gs: { uid: 화면 }. 0.2초마다 서로 건네준다
  for (let t = 0; t < ms; t += 200) { const o = {}; for (const id in gs) o[id] = await gs[id].page.evaluate(() => ({ ...OUT })); for (const id in gs) { await gs[id].page.evaluate(([o, me]) => { for (const k in o) if (k !== me && o[k].w) remote(k, { ...o[k], t: Date.now() }); }, [o, id]); await gs[id].run(200) } }
}
const see = g => g.page.evaluate(() => { const ev = LFX.ev(); return ev && { k: ev.k, st: ev.st, from: ev.from, join: !!ev.join, slot: ev.slot, c: [ev.c.x, ev.c.z], who: ev.as.map(A => [A.f ? 'f' + A.f.id : 'a' + A.an, +A.sp.x.toFixed(2), +A.sp.z.toFixed(2)]).sort(), bar: ev.bar, me: [+P.x.toFixed(2), +P.z.toFixed(2)], pose: kid.pose, mate: Object.values(N.R).map(r => [r.k.pose, +r.px.toFixed(2), +r.pz.toFixed(2), ev.rf.size]), stars: S.stars } });
const till = async (gs, g, f, t, n = 200) => { let v; for (let i = 0; i < n; i++) { await link(gs, 200); v = await see(g); if (f(v)) return v } throw Error('기다려도 되지 않음: ' + t + ' ' + JSON.stringify(v)) };
const tap = g => g.page.evaluate(() => { const b = $('lfbar').querySelector('button'); if (!b || b.offsetParent === null) throw Error('단추가 보이지 않음'); b.click() }); // 통통 뛰는 단추라 page.click은 기다리기만 한다
(async () => {
  const srv = await serve(), br = await launch(), path = require('path'), draw = SHOT ? true : 'pic';
  const room = [['table', 2.5, 1, 0, 1], ['chair', .1, 1, .4, 1], ['chair', 4.9, 1, 0, 2], ['stove', -3, -2.8, 0, 1], ['fridge', 6, -2.5, 0, 0]], view = { width: 1000, height: 600 };
  const dev = async (who, id, at) => { const g = await open(br, srv.url, { start: who, draw, view, at }); await g.page.evaluate(room => { for (const n of [3, 5, 6, 1]) metB({ n }); resSync(); enterHouse(); const L = H.data(); L.items = room; H.open(L) }, room); await g.run(2500); await join(g, id); if (SHOT) await g.page.evaluate(() => { const r = R.render; R.render = (...a) => { if (window.DRAW) r.apply(R, a) } }); return g };
  const shot = async (gs, n) => { if (SHOT) for (const k in gs) { await gs[k].page.evaluate(() => { DRAW = 1 }); await gs[k].run(150); await gs[k].page.screenshot({ path: path.join(SHOT, n + '-' + k + '.png') }); await gs[k].page.evaluate(() => { DRAW = 0 }) } };
  const quiet = '2027-01-04T15:00:00+09:00', noon = '2027-01-04T12:00:00+09:00', all = [];
  const pair = async (at = quiet) => { const [A, B] = await Promise.all([dev(0, 'aaa', at), dev(2, 'bbb', at)]), two = { aaa: A, bbb: B }; all.push(A, B); return [A, B, two] };
  const PARTS = {
    async party() {
      const [A, B, two] = await pair(); await link(two, 1000); must((await A.page.evaluate(() => Object.keys(N.R).length)) === 1, '두 화면이 서로 보임');
      await A.page.evaluate(() => { LFX.party(['f5', 'f6', 'a' + NBK[0]]) }); let b = await till(two, B, v => v?.st === 'come', '친구 화면에 파티'), a = await see(A);
      must(b.from === 'aaa' && !b.join && b.bar === 'join', '파티가 친구 화면에도 열리고 같이 하기 단추가 나옴'); must(JSON.stringify([a.c, a.who]) === JSON.stringify([b.c, b.who]) && a.who.length >= 4, `손님과 가족 ${a.who.length}명이 같은 자리에 섬`, [a, b]);
      const s0 = b.stars, sa = a.stars; await tap(B); b = await till(two, B, v => v.st === 'candle' && v.bar === 'blow', '촛불'); must(b.join && b.slot === 1, '친구가 자리에 서고 촛불 끄기 단추가 나옴', b);
      await link(two, 1500); await shot(two, '1-candle'); a = await see(A); b = await see(B); must(Math.hypot(a.mate[0][1] - b.me[0], a.mate[0][2] - b.me[1]) < .3, '연 사람 화면에서도 친구가 그 자리에 있음'); must(!a.who.some(w => Math.hypot(w[1] - b.me[0], w[2] - b.me[1]) < 1.2) && Math.hypot(a.me[0] - b.me[0], a.me[1] - b.me[1]) > 1.2, '서로 겹치지 않음', [a, b]);
      await tap(B); await link(two, 1200); a = await see(A); b = await see(B); must(a.st === 'blown' && b.st === 'blown', '친구가 끈 촛불이 두 화면에서 꺼짐', [a.st, b.st]);
      await till(two, A, v => v.st === 'eat', '케이크'); await link(two, 1500); await shot(two, '2-eat'); a = await see(A); b = await see(B); must(a.st === 'eat' && b.st === 'eat' && a.mate[0][3] === 1 && b.mate[0][3] === 1 && a.mate[0][0] === 'work' && b.mate[0][0] === 'work', '서로 케이크를 먹는 모습이 보임', [a, b]);
      await till(two, B, v => v.st === 'dance', '춤'); await link(two, 2500); await shot(two, '3-dance'); await tap(B); await link(two, 600); await till(two, B, v => !v, '파티 끝', 400); await link(two, 1000); must(!await see(A), '두 화면에서 파티가 끝남');
      const st = [await A.page.evaluate(() => S.stars), await B.page.evaluate(() => S.stars)]; must(st[0] >= sa + 5 && st[1] >= s0 + 5, '둘 다 별 다섯 개', [sa, s0, st]);
      const idle = await B.page.evaluate(() => [!!busy, kid.pose, P.y, $('lfbar').hidden, OUT.s || 0, Object.values(FR).filter(f => f.lf?.ev).length]); must(idle.join() === 'false,stand,0,true,0,0', '끝나고 제자리로', idle);
    },
    async meal() { // 의자에 앉는다
      const [A, B, two] = await pair(); await link(two, 600); await A.page.evaluate(() => eatDish('noodle')); let b = await till(two, B, v => v?.k === 'meal', '친구 화면에 밥'), a = await see(A); must(JSON.stringify(a.who) === JSON.stringify(b.who), '밥상에도 같은 자리', [a.who, b.who]);
      await tap(B); await till(two, B, v => v.st === 'eat', '먹기'); await link(two, 1600); await shot(two, '4-meal'); a = await see(A); b = await see(B); must(a.mate[0][0] === 'sit' && a.mate[0][3] === 1 && b.mate[0][0] === 'sit', '둘 다 의자에 앉아 먹는 모습이 보임', [a, b]); await till(two, B, v => !v, '밥 끝');
    },
    async leave() { // 파티를 연 사람이 나가면 친구가 이어서 한다. 셋이 있고, 하나는 늦게 들어온다
      const [A, B, two] = await pair(); await link(two, 600); await A.page.evaluate(() => { LFX.party(['f5']) }); await till(two, B, v => v?.st === 'come', '파티'); await tap(B); const C = await dev(1, 'ccc', quiet), three = { ...two, ccc: C }; all.push(C); await till(three, C, v => v?.k === 'party', '늦게 온 친구'); await C.page.evaluate(() => LFX.join()); await link(three, 1500);
      let c = await see(C), b = await see(B); must(c.join && c.slot !== b.slot && c.slot !== 0, '늦게 온 친구는 다른 자리에 섬', [c, b]); must(c.st === b.st, '늦게 와도 같은 장면', [c.st, b.st]);
      await A.page.evaluate(() => exitHouse()); await link(three, 2500); b = await see(B); c = await see(C); must(b && b.from === null && c?.from === 'bbb', '연 사람이 나가면 남은 친구가 이어서 함', [b, c]);
      await till(three, C, v => v?.st === 'dance', '이어서 춤까지', 400); await link(three, 400); must((await see(B)).st === 'dance', '이어서 춤까지 같이 감'); await till(three, C, v => !v, '이어서 끝까지', 400);
    },
    async both() { // 둘이 한꺼번에 열면 한쪽으로 모인다
      const [B, C, two] = await pair(); await link(two, 600); await B.page.evaluate(() => { LFX.party(['f5']) }); await C.page.evaluate(() => { LFX.party(['f6']) }); await link(two, 1500); const b = await see(B), c = await see(C); must(b.from === null && c.from === 'aaa' && JSON.stringify(b.who) === JSON.stringify(c.who), '둘이 한꺼번에 열면 파티 하나로 모임', [b, c]);
      const code = await B.page.evaluate(() => { for (let i = 0; i < 400; i++) { const n = i % 8, l = [...Array(64).keys()].sort(() => Math.random() - .5).slice(0, n).sort((a, b) => a - b); if (LFX.noSet(LFX.setNo(l)).join() !== l.join()) return l } const top = LFX.code(9, 4, 99, 99, LFX.setNo([57, 58, 59, 60, 61, 62, 63])); return Number.isSafeInteger(top) ? '' : top }); must(code === '', '손님 번호를 잃지 않고 주고받음', code);
    },
    async call() { // 밥때: 둘이 같이 있으면 한 사람이 한 번만 차린다
      const [D, E, two] = await pair(noon), ids = { aaa: D, bbb: E }; let d, e; const cook = {};
      for (let i = 0; i < 260 && !(d && e); i++) { await link(two, 200); for (const k in ids) { const f = await ids[k].page.evaluate(() => LFX.ck()?.from); if (f) cook[k] = f } d = await see(D); e = await see(E) }
      // 말하는 중이거나 하면 밥때를 세는 것이 늦어져서 누가 먼저 차릴지는 그때그때 다르다. 누가 차리든 한 기기만 차리고, 다른 기기는 그 기기를 따라야 한다
      const lead = d?.from ? 'bbb' : 'aaa', fol = lead === 'aaa' ? 'bbb' : 'aaa', [l, f] = lead === 'aaa' ? [d, e] : [e, d]; must(cook[fol] === lead && !cook[lead] && f?.from === lead && l?.from === null && l.k === 'meal', '밥때에는 한 기기가 차리고 친구도 함께 불림', [cook, d, e]);
    }
  };
  const l = Object.keys(PARTS).filter(k => !only.length || only.includes(k)), fail = []; await Promise.all(l.map(k => PARTS[k]().catch(e => fail.push(k + ': ' + e.message)))); if (fail.length || !l.length) throw Error(fail.join('\n') || '그런 묶음이 없음');
  const bad = [...new Set(all.flatMap(g => g.bad))]; if (bad.length) throw Error(bad.join('\n')); await br.close(); srv.close(); console.log('\n같이 하는 집 파티 검사 모두 좋음');
})().catch(e => { console.log('✗ ' + e.message); process.exit(1) });
