// 집 꾸미기는 한 번에 한 사람: 세 화면으로 확인한다. 서버 없이, 한 화면이 보내는 것을 다른 화면에 그대로 건네준다
// 쓰는 법: node turn.js
const { serve, launch, open } = require('./game.js');
const must = (ok, t, x = '') => { if (!ok) throw Error(t + ' ' + JSON.stringify(x)); console.log('✓ ' + t) };
(async () => {
  const srv = await serve(), br = await launch(), dev = async (who, id) => { const g = await open(br, srv.url, { start: who, draw: false }); await g.page.evaluate(id => {
    enterHouse(); window.firebase = { database: { ServerValue: { TIMESTAMP: 'now' } } }; window.OUT = {}; window.SAID = []; talk = (f => (t, ...a) => { SAID.push(t); return f(t, ...a) })(talk); N.solo = 0; N.uid = id; N.on = 1; N.last = {};
    N.mineRef = { update: async u => { if (u.s != null && !Number.isFinite(u.s)) throw Error('규칙에 막힘'); for (const k in u) u[k] === null ? delete OUT[k] : OUT[k] = u[k] }, remove: async () => { } } }, id); await g.run(2500); return g };
  const [A, B, C] = await Promise.all([dev(3, 'aaa'), dev(4, 'bbb'), dev(0, 'ccc')]), all = { aaa: A, bbb: B, ccc: C };
  const link = async (ms, off = []) => { for (let t = 0; t < ms; t += 250) { const o = {}; for (const k in all) if (!off.includes(k)) o[k] = await all[k].page.evaluate(() => ({ ...OUT })); await Promise.all(Object.keys(all).map(async me => { await all[me].page.evaluate(([o, me]) => { for (const k in N.R) if (!o[k]) { N.R[k].gone = 1; N.R[k].g.parent?.remove(N.R[k].g); delete N.R[k] } for (const k in o) if (k !== me && o[k].w) remote(k, { ...o[k], t: Date.now() }) }, [o, me]); await all[me].run(250) })) } };
  const st = g => g.page.evaluate(() => ({ edit: !!edit, lock: $('b-deco').classList.contains('locked'), face: !!$('b-deco').querySelector('.lk'), said: SAID.at(-1) })), go = g => g.page.evaluate(() => startEdit()), end = g => g.page.evaluate(() => endEdit());
  await link(1000); await go(A); await link(1500); let b = await st(B), c = await st(C); must(b.lock && b.face && c.lock, '한 사람이 시작하면 다른 두 화면의 꾸미기 단추에 그 얼굴이 나옴', [b, c]); must(await B.page.evaluate(() => SAID.slice(-5).some(t => /^엄마가 집을 꾸미고 있어/.test(t))), '누가 꾸미는지 말해 줌', b);
  await go(B); b = await st(B); must(!b.edit, '다른 가족은 꾸미기가 열리지 않음', b); must((await st(A)).edit, '먼저 시작한 사람은 그대로');
  await end(A); await link(4500); b = await st(B); must(!b.lock && !b.face, '끝내면 풀림', b); await go(B); await link(1000); must((await st(B)).edit && (await st(A)).lock, '다음 사람이 꾸밈');
  await link(1500, ['bbb']); must(!(await st(A)).lock, '연결이 끊기면 저절로 풀림'); await end(B); await link(4500);
  await Promise.all([go(B), go(C)]); await link(2000); const l = [await st(B), await st(C)]; must(l.filter(x => x.edit).length === 1, '둘이 한꺼번에 시작하면 한 사람만 남음', l); await end(l[0].edit ? B : C); await link(4500);
  await go(A); await link(800); await A.page.evaluate(() => exitHouse()); await link(3000); must(!(await st(B)).lock, '집에서 나가도 풀림');
  const far = await B.page.evaluate(() => { N.R.aaa.d = { ...N.R.aaa.d, m: 2, s: -Date.now() }; return lockFree() }); must(far, '다른 집에서 꾸미는 것은 막지 않음');
  const bad = [...new Set([A, B, C].flatMap(g => g.bad))]; if (bad.length) throw Error(bad.join('\n')); await br.close(); srv.close(); console.log('\n꾸미기 차례 검사 모두 좋음');
})().catch(e => { console.log('✗ ' + e.message); process.exit(1) });
