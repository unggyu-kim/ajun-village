// 예전 기록이 새 버전에서 그대로 열리는지, 백업이 만들어지고 되돌려지는지 확인한다. save-1.62.0.json은 1.62.0으로 놀아서 만든 기록이다(고치지 말고, 저장 모양이 바뀌면 새 파일을 더한다)
const { serve, launch, open } = require('./game.js'), fs = require('fs'), path = require('path');
const OLD = fs.readdirSync(__dirname).filter(f => /^save-.*\.json$/.test(f)).map(f => [f, JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'))]);
// 잃은 것이 있으면 어디인지 돌려준다. 늘어난 것은 괜찮다
const FREE = /\.(d|t|nw|dug|nb|bed|s)$/; function lost(a, b, at = '') { if (FREE.test(at)) return []; if (typeof a === 'number') return typeof b === 'number' && b >= a ? [] : [at]; if (Array.isArray(a)) return Array.isArray(b) && b.length >= a.length ? [] : [at]; if (a && typeof a === 'object') return b && typeof b === 'object' ? Object.keys(a).flatMap(k => lost(a[k], b[k], at + '.' + k)) : [at]; return a === b ? [] : [at] }
const dump = g => g.page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
const must = (ok, t) => { if (!ok) throw Error(t) }, same = (old, now, t) => { const l = Object.keys(old).filter(k => !/tt-(sync|acct|me)$/.test(k)).flatMap(k => lost(JSON.parse(old[k]), now[k] == null ? null : JSON.parse(now[k]), k)); must(!l.length, t + ' 잃어버린 기록: ' + l.join(', ')) };
const wait = async (g, f, a, n = 60) => { for (let i = 0; i < n; i++) { const r = await g.page.evaluate(f, a); if (r) return r; await g.run(250); await new Promise(ok => setTimeout(ok, 15)) } throw Error('기다려도 되지 않음: ' + f) };
const baks = () => new Promise((ok, no) => { const q = indexedDB.open('ajun-backup', 1); q.onupgradeneeded = () => q.result.createObjectStore('b', { keyPath: 't' }); q.onerror = no; q.onsuccess = () => { const r = q.result.transaction('b').objectStore('b').getAll(); r.onsuccess = () => { q.result.close(); ok(r.result) } } });
const again = async g => { await g.page.reload(); await g.boot() };
const press = (g, q) => g.page.evaluate(q => { const b = document.querySelector(q); if (!b) throw Error('단추가 없음: ' + q); b.click() }, q);
// 부모님 설정에서 가장 오래된 백업을 열어 kind를 되돌린다
async function back(g, kind) { await g.page.evaluate(() => ptPanel()); await press(g, '[data-bk=list]'); await wait(g, () => document.querySelector('[data-bk=see]')); await g.page.evaluate(() => [...document.querySelectorAll('[data-bk=see]')].pop().click()); const nav = g.page.waitForNavigation({ timeout: 60000 }); for (let i = 0; i < 2; i++) await g.page.evaluate(k => [...document.querySelectorAll('[data-bk=back]')].find(b => b.dataset.v.startsWith(k)).click(), kind); let on = 1; nav.then(() => on = 0, () => on = 0); while (on) { await g.run(300).catch(() => { }); await new Promise(ok => setTimeout(ok, 20)) } await g.boot() }

const T = {};
for (const [f, F] of OLD) for (const who of ['guest', 'account']) T[`${f} ${who} 열기`] = async o => {
  const g = await o({ save: F[who], guest: who === 'guest' }); await g.run(5000); same(F[who], await dump(g), '연 다음'); const p = who === 'guest' ? 'tt-' : 'tt-@0:', n = JSON.parse(F[who][p + 'stars']);
  must(await g.page.evaluate(() => S.stars) === n, '별 수가 다름'); await g.page.evaluate(() => { stars(1); did('fish'); enterHouse() }); await g.run(2500); await g.page.evaluate(() => { startEdit(); $('deco-ok').click() }); await g.run(1500); await again(g); await g.begin(); same(F[who], await dump(g), '놀고 다시 연 다음'); must(await g.page.evaluate(() => S.stars) === n + 1, '새로 받은 별이 남지 않음'); return g;
};
const [, F] = OLD[OLD.length - 1];
T['캐릭터마다 따로'] = async o => {
  const g = await o({ save: { ...F.account, 'tt-@0:park': '{"ref":1}' }, guest: false }); const go = async (c, n) => { await g.page.evaluate(c => { choose(c) }, c); for (let i = 0; i < 40; i++) { await g.run(300).catch(() => { }); await new Promise(ok => setTimeout(ok, 15)) } await g.boot(); const s = await wait(g, () => started && [N.me, S.stars]); must(s[0] === c && s[1] === n, `${c}의 별이 ${n}이 아님: ${s}`) };
  await go(4, 41); await go('kabc1234', 12); await go(0, 357); same(F.account, await dump(g), '캐릭터를 바꾼 다음'); return g;
};
T['회전목마 값은 한 번만 돌려줌'] = async o => { // 본 마을 회전목마를 산 기록이면 별 40개를 한 번(park.js)
  const g = await o({ save: F.guest }), n = +F.guest['tt-stars'], has = F.guest['tt-own'].includes('t-car'); must(has, '회전목마를 산 기록이 아님'); await g.run(14000); const a = await g.page.evaluate(() => S.stars); must(a === n + 40, `돌려받은 별: ${n} -> ${a}`); await again(g); await g.run(14000); const b = await g.page.evaluate(() => S.stars); must(b === a, `두 번 돌려줌: ${a} -> ${b}`); return g;
};
for (const who of ['guest', 'account']) T[`백업과 되돌리기 ${who}`] = async o => {
  const g = await o({ save: F[who], guest: who === 'guest' }), p = who === 'guest' ? 'tt-' : 'tt-@0:'; await g.run(7000); const l = await wait(g, baks).then(l => l.length ? l : wait(g, baks)); must(l.length === 1, '백업 수: ' + l.length); for (const k in F[who]) must(l[0].d[k] === F[who][k], '백업이 원래 기록과 다름: ' + k);
  await g.page.evaluate(acc => { saveOff = 1; localStorage.setItem(acc ? 'tt-@0:stars' : 'tt-stars', '0'); localStorage.removeItem(acc ? 'tt-@0:hero' : 'tt-hero'); if (acc) { MY = []; delete TOWN.kabc1234; keepTown(); resSync(); localStorage.removeItem('tt-fhs') } const h = JSON.parse(localStorage.getItem('tt-home')); h.items = []; localStorage.setItem('tt-home', JSON.stringify(h)) }, who === 'account'); await again(g); must(await g.page.evaluate(p => localStorage.getItem(p + 'stars'), p) === '0', '지워지지 않음');
  await back(g, 'ch|0'); let d = await dump(g); must(d[p + 'stars'] === F[who][p + 'stars'] && d[p + 'hero'] === F[who][p + 'hero'], '별이나 장비가 돌아오지 않음: ' + d[p + 'stars']);
  if (who === 'guest') { await back(g, 'home'); d = await dump(g); must(JSON.parse(d['tt-home']).items.length === JSON.parse(F.guest['tt-home']).items.length, '집이 돌아오지 않음') }
  else { await back(g, 'ch|k'); must(await g.page.evaluate(() => MY.includes('kabc1234') && TOWN.kabc1234.nm) === '하늘이', '지운 캐릭터가 돌아오지 않음'); must(JSON.parse((await dump(g))['tt-sync'])[0].d > 0, '되돌린 기록을 계정에 올릴 차례로 표시하지 않음') }
  const u = await g.page.evaluate(baks); must(u.some(b => b.undo), '되돌리기 전의 기록을 남기지 않음'); return g;
};
T['백업 개수와 파일'] = async o => {
  const g = await o({ save: F.guest }); for (let i = 0; i < 45; i += 3) { await g.page.clock.fastForward(3 * 864e5); await again(g); await g.run(6500); await wait(g, i => JSON.parse(localStorage.getItem('tt-baks') || '{}').d && 1) } await g.run(500);
  const l = await g.page.evaluate(baks); must(l.length >= 9 && l.length <= 11, '남은 백업 수: ' + l.length); must(l[0].t < l.at(-1).t - 30 * 864e5, '오래된 백업이 남지 않음');
  const file = { ajun: 1, t: Date.now(), v: '1.62.0', g: null, d: { ...F.guest, 'tt-stars': '999', evil: '1' } }; await g.page.evaluate(() => ptPanel()); await g.page.setInputFiles('.bkf input', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) }); await wait(g, () => [...document.querySelectorAll('.bkr')].some(r => r.textContent.includes('999')));
  await g.page.evaluate(() => ptPanel()); await g.page.setInputFiles('.bkf input', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from('아무 글') }); await wait(g, () => $('pbody').textContent.includes('읽을 수 없어요')); const dl = g.page.waitForEvent('download'); await press(g, '[data-bk=file]'); const s = JSON.parse(fs.readFileSync(await (await dl).path(), 'utf8')); must(s.ajun === 1 && s.d['tt-stars'] === F.guest['tt-stars'], '저장한 파일이 다름'); return g;
};
T['과자 도시는 온 가족이 갖다준 것을 더함'] = async o => { // candy.js: town/c의 kc 기록. 캐릭터나 이웃집으로 읽히지 않아야 한다
  const g = await o({ save: {} }); await g.run(1500);
  const q = await g.page.evaluate(() => { const k = Object.keys(PH[0].need)[0], rec = (o, n) => ({ o, h: '', d: JSON.stringify({ c: { [k]: n } }), t: 1 }), got = () => cdAt().got[k]; S.candy.c = { [k]: 1 }; S.candy.id = 'kc0000000001'; cdIn({}); const a = got(); cdIn({ kc0000000002: rec('남', 2) }); const b = got(); cdIn({ kc0000000002: rec('남', 2), kc0000000001: rec('남2', 1) }); const c = got(); cdIn({ kc0000000002: { o: 'x', d: '{깨짐' } }); return [a, b, c, got(), Object.keys(readTown({ kc0000000002: rec('남', 2) })).length, S.candy.id !== 'kc0000000001'] });
  must(JSON.stringify(q) === '[1,3,3,0,0,true]', '합이 다름: ' + JSON.stringify(q)); await again(g); return g;
};
T['처음부터 다시 하기와 되돌리기'] = async o => { // reset.js: 한 캐릭터만 비우고, 집과 다른 캐릭터와 그림은 그대로. 백업에서 되돌리면 모두 돌아온다
  const g = await o({ save: { ...F.account, 'tt-@0:park': '{"ref":1}', 'tt-@0:art': '["x"]', 'tt-@0:opn': '{"n":900,"l":["pizza"],"all":1,"t":0}' }, guest: false }), A = F.account; await g.run(7000); const d0 = await dump(g);
  await g.page.evaluate(() => { ptPanel(); document.querySelector('[data-rs=list]').click(); document.querySelector('[data-rs=see][data-n="0"]').click() }); must(await g.page.evaluate(() => S.stars) === 357, '묻기만 했는데 바뀜');
  const nav = g.page.waitForNavigation({ timeout: 60000 }); let on = 1; nav.then(() => on = 0, () => on = 0); await press(g, '[data-rs=go]'); while (on) { await g.run(300).catch(() => { }); await new Promise(ok => setTimeout(ok, 20)) } await g.boot(); await g.begin();
  const d = await dump(g); must(await g.page.evaluate(() => [S.stars, S.hero.lv, S.own.length, opAll(), OPENS.filter(q => opOn(q[0])).length].join()) === '0,1,0,false,4', '비워지지 않음: ' + await g.page.evaluate(() => [S.stars, S.hero.lv, S.own.length, opAll()].join()));
  for (const k in A) if (/tt-@(?!0:)/.test(k) && /stars|hero|own/.test(k)) must(d[k] === A[k], '다른 캐릭터가 바뀜: ' + k); must(d['tt-@0:art'] === '["x"]', '그림이 없어짐'); must(JSON.stringify(JSON.parse(d['tt-home']).items) === JSON.stringify(JSON.parse(d0['tt-home']).items) && d['tt-fhs'] === d0['tt-fhs'], '집이 바뀜'); must(JSON.parse(d['tt-sync'])[0].d > 0, '계정에 올릴 차례가 아님');
  const l = await g.page.evaluate(baks); must(l.some(b => b.re && b.d['tt-@0:stars'] === '357'), '바로 전 백업이 없음'); await back(g, 'ch|0'); const e = await dump(g); must(e['tt-@0:stars'] === '357' && e['tt-@0:hero'] === d0['tt-@0:hero'], '되돌려지지 않음'); must(JSON.parse(e['tt-@0:rst']) > JSON.parse(d['tt-@0:rst']), '되돌린 기록이 다른 기기에서 지게 됨'); return g;
};
T['깃발 안내는 처음 한 번만'] = async o => { // main.js의 begin: 캐릭터마다 처음에만 깃발과 걷는 법을 알려 주고, 다음부터는 짧은 인사만
  const look = async g => { await g.page.evaluate(() => { N.solo = 1; window.HEAR = []; const c = chat; chat = (w, t, ...a) => { HEAR.push(t); return c(w, t, ...a) }; choose(0) }); await g.run(500); return g.page.evaluate(() => [HEAR[0], $('b-miss').classList.contains('hint'), !!sayPlan(mine(HEAR[0]))].join()) };
  let g = await o({ save: {}, start: null }), a = await look(g); must(a === '안녕! 나는 아준이야. 깃발을 누르면 할 일이 있어!,true,true', '처음: ' + a); await g.run(1500); await again(g); a = await look(g); must(a === '안녕! 나는 아준이야!,false,true', '두 번째: ' + a);
  must(!g.bad.length, g.bad.join()); g = await o({ save: F.guest, start: null }); a = await look(g); must(a === '안녕! 나는 아준이야!,false,true', '전부터 놀던 아이: ' + a); return g;
};
T['처음 온 아이'] = async o => { const g = await o({ save: {} }); await g.run(8000); must(await g.page.evaluate(() => S.stars) === 0, '별이 0이 아님'); must(!(await g.page.evaluate(baks)).length, '기록이 없는데 백업함'); return g };

(async () => {
  const srv = await serve(), br = await launch(), only = process.argv.slice(2), q = Object.entries(T).filter(([n]) => !only.length || only.some(o => n.includes(o))); let fail = 0; const t0 = Date.now();
  await Promise.all([0, 1, 2, 3].map(async () => { let j; while (j = q.shift()) { const [n, f] = j; let g, t = Date.now(); try { await f(async o => g = await open(br, srv.url, { start: 0, ...o })); if (g.bad.length) throw Error([...new Set(g.bad)].join('\n    ')); console.log(`✓ ${n} (${((Date.now() - t) / 1000).toFixed(0)}초)`) } catch (e) { fail++; console.log(`✗ ${n}\n    ${e.message.slice(0, 700)}`) } await g?.close().catch(() => { }) } }));
  await br.close(); srv.close(); console.log(fail ? `\n기록 검사 ${fail}개 실패` : `\n기록 검사 모두 좋음. ${((Date.now() - t0) / 1000).toFixed(0)}초`); process.exit(fail ? 1 : 0);
})();
