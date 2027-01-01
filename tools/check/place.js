// 마을에 놓은 물건이 다른 사람 기기에도 똑같이 보이는지, 놓은 사람만 옮기고 치우는지 진짜 규칙(database.rules.json)으로 확인한다. server.js처럼 연습용 Firebase만 쓴다
const { serve, launch, open } = require('./game.js'), fs = require('fs'), path = require('path'), NS = 'ajun-village-default-rtdb';
const db = async (m, p, v) => { const r = await fetch(`http://127.0.0.1:9000/${p}.json?ns=${NS}`, { method: m, headers: { Authorization: 'Bearer owner' }, body: v === undefined ? undefined : JSON.stringify(v) }); if (!r.ok) throw Error(p + ' ' + await r.text()); return r.json() };
const must = (ok, t) => { if (!ok) throw Error(t); console.log('✓ ' + t) }, nap = ms => new Promise(ok => setTimeout(ok, ms)), until = async (f, t, n = 120) => { for (let i = 0; i < n; i++) { const r = await f().catch(() => 0); if (r) return r; await nap(250) } throw Error('기다려도 되지 않음: ' + t) };
const toEmu = async p => { await p.route('**/net.js*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(process.env.GAME || path.join(__dirname, '../..'), 'net.js'), 'utf8').replace('firebase.apps.length || firebase.initializeApp(FB)', `if (!firebase.apps.length) { firebase.initializeApp(FB); firebase.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); firebase.database().useEmulator('127.0.0.1', 9000) }`) })); await p.route(/127\.0\.0\.1:9[0-9]+/, r => r.continue()) };
(async () => {
  try { await fetch('http://127.0.0.1:9000/') } catch { console.log('연습용 Firebase가 꺼져 있어 건너뜀'); process.exit(process.env.CI ? 1 : 0) }
  await db('PUT', '', null); const srv = await serve(), br = await launch();
  const device = async (who, name) => { // 비밀번호를 넣은 서로 다른 두 사람의 기기. 구글 로그인은 하지 않는다
    const g = await open(br, srv.url, { save: {}, real: true, start: null, route: toEmu }); await g.page.evaluate(n => choose(n), who); const uid = await until(() => g.page.evaluate(() => N.uid), name + ' 접속'); await db('PUT', 'pass/' + uid, '1234'); await g.page.reload(); await g.boot(); await g.page.evaluate(n => choose(n), who); await until(() => g.page.evaluate(() => started && N.on && N.ext), name + ' 마을에 들어가기'); g.uid = uid; return g;
  };
  const a = await device(0, '첫 사람'), b = await device(4, '둘째 사람'), E = (g, f, x) => g.page.evaluate(f, x), one = g => E(g, () => { const [k, c] = Object.entries(PUT.all())[0] || []; return k && [k, c.p, c.x, c.z, c.r, c.c, c.m, +!!PUT.live[k]] });
  // 그네를 들고 빈 잔디밭에 놓는다
  const walk = (X = 8) => { const k = PUT.hold.p, d = Math.max(.6, FURN[k][1]) + 1.35; for (let r = 0; r < 30; r++) for (let i = 0; i < 16; i++) { const x = X + r * Math.cos(i * .393), z = 42 + r * Math.sin(i * .393); if (!PUT.why(k, 1, x, z, PUT.hold.r, PUT.hold.id) && Math.hypot(x - PUT.hold.x, z - PUT.hold.z) > 3) { P.x = x; P.z = z - d; P.h = 0; PUT.hold.d = 0; kid.g.position.set(P.x, 0, P.z); return [x, z] } } };
  await E(a, () => putStart('swing')); must(await E(a, walk), '놓을 자리가 있음'); await nap(600); await E(a, () => $('putbar').querySelector('[data-pu=ok]').click());
  const p = await until(() => one(a), '놓기'); await until(async () => Object.keys(await db('GET', 'town/c') || {}).includes(p[0]), '서버에 올리기'); must(true, '놓은 그네가 규칙을 통과해 서버에 올라감');
  const q = await until(() => one(b), '둘째 기기에서 보기'); must(JSON.stringify(q.slice(0, 6)) === JSON.stringify(p.slice(0, 6)) && p[6] === 1 && q[6] === 0, '다른 사람 기기에도 같은 자리에 같은 색으로 보임');
  await E(b, ([x, z]) => { P.x = x; P.z = z + 3; kid.g.position.set(P.x, 0, P.z) }, [p[2], p[3]]); await until(async () => (await one(b))[7], '둘째 기기에 세우기'); await nap(600);
  must(await E(b, () => $('b-pick').hidden && $('b-go').textContent.includes('그네')), '남이 놓은 것은 탈 수 있지만 옮기기 단추는 없음');
  const no = await E(b, k => Promise.all([N.db.ref('town/c/' + k).remove(), N.db.ref('town/c/' + k).set({ o: N.uid, h: '', d: '{}', t: firebase.database.ServerValue.TIMESTAMP })].map(r => r.then(() => 'ok', () => 'no'))), p[0]); must(no.join() === 'no,no' && await db('GET', 'town/c/' + p[0]), '남이 놓은 것은 서버에서도 치우거나 바꿀 수 없음');
  // 둘째 사람이 타면 첫 사람 화면에서도 앉아서 흔들린다
  await nap(1500); await E(b, () => $('b-go').click()); await until(() => E(b, () => !!PUT.sit), '그네 타기'); await until(() => E(a, () => Object.values(N.R).some(r => r.k.pose === 'sit') && Math.abs(Object.values(PUT.live)[0].sway.rotation.x) > .1), '친구가 타는 모습'); must(true, '친구가 그네를 타는 모습이 다른 기기에도 보임');
  await E(b, () => { P.tx = P.x + 4; P.tz = P.z + 4 }); await until(() => E(b, () => !PUT.sit && kid.g.parent === V.sc), '일어나기');
  // 옮기면 모두에게 옮겨지고, 치우면 모두에게서 사라진다
  await E(a, k => putStart('swing', k), p[0]); await E(a, () => $('putbar').querySelector('[data-pu=turn]').click()); await E(a, walk, 20); await nap(600); await E(a, () => $('putbar').querySelector('[data-pu=ok]').click());
  const m = await until(async () => { const r = await one(a); return (r[2] !== p[2] || r[3] !== p[3]) && r }, '옮기기'); await until(async () => JSON.stringify((await one(b)).slice(0, 6)) === JSON.stringify(m.slice(0, 6)), '옮긴 자리'); must(m[4] === 1, '옮기고 돌린 것이 다른 기기에도 똑같음');
  await a.page.reload(); await a.boot(); must(JSON.stringify((await one(a)).slice(0, 7)) === JSON.stringify(m.slice(0, 7)), '껐다 켜도 그 자리에 있고 내 것임'); await E(a, () => choose(0)); await until(() => E(a, () => started && N.ext), '다시 들어오기');
  await E(a, k => putStart('swing', k), p[0]); await E(a, () => $('putbar').querySelector('[data-pu=box]').click()); await until(async () => !(await db('GET', 'town/c/' + p[0])) && !(await one(b)) && await E(b, () => !Object.keys(PUT.live).length), '치우기'); must(true, '치우면 모든 기기에서 사라짐');
  const bad = [...new Set([...a.bad, ...b.bad])].filter(t => !/PERMISSION_DENIED|permission_denied/i.test(t)); if (bad.length) throw Error(bad.join('\n')); await br.close(); srv.close(); console.log('\n마을에 놓기 검사 모두 좋음'); process.exit(0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1) });
