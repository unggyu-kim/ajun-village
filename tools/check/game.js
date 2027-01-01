// 검사 도구들이 함께 쓰는 것: 저장소를 그대로 띄우고, 인터넷 없이 게임을 열고, 시간을 빨리 돌린다
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../..'));
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', webmanifest: 'application/json' };
function serve() {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() }
      r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }));
  });
}
const playwright = () => { try { return require('playwright') } catch { return require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')) } };
const launch = () => playwright().chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// 인터넷이 없을 때 늘 나오는 말은 고장이 아니다
const QUIET = /Permissions policy violation: unload|^(net|acct|sync|town|pull|guest|garden|family house|google|목소리 없음)\b|목소리 없음|ERR_|Failed to load resource|GPU stall|AudioContext|GL Driver|WebGL-|three\.min\.js" are deprecated/;
/* save: localStorage에 넣을 것({ 'tt-stars': '12' ... }), draw: 화면을 그릴지(그리지 않으면 몇 배 빠르다), route: 네트워크를 대신할 함수, real: 시간을 빨리 돌리지 않는다 */
async function open(browser, url, { save = {}, draw = false, route, guest = true, view = { width: 1180, height: 820 }, start = 0, real = false, at = '2027-01-04T10:00:00+09:00', fresh = true } = {}) {
  const ctx = await browser.newContext({ viewport: view, locale: 'ko-KR', timezoneId: 'Asia/Seoul', serviceWorkers: 'block' }), page = await ctx.newPage(), bad = [];
  page.on('pageerror', e => bad.push('오류: ' + (e.stack || e.message || String(e)).split('\n').slice(0, 4).join(' ')));
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !QUIET.test(m.text())) bad.push(m.type() + ': ' + m.text()) });
  page.on('dialog', d => { bad.push('대화상자: ' + d.message()); d.dismiss().catch(() => { }) });
  await page.route(u => !String(u).startsWith(url), r => r.abort()); if (route) await route(page);
  // 그리지 않을 때는 처음부터 그리지 않는다(컴퓨터 그래픽 없이 그리면 여는 데만 몇 초씩 걸린다). draw: 'pic'이면 단추에 쓰는 작은 그림만 그린다
  // 그리지 않다가 사진을 찍을 때만 window.SHOT = 1로 켜고 잠깐 돌리면 화면이 그려진다
  // 'count'면 그래픽 장치에 일을 넘기지만 않고 나머지 계산은 다 한다(speed.js)
  if (draw === 'count') await page.addInitScript(() => { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear']) WebGL2RenderingContext.prototype[k] = () => { } });
  else if (draw !== true) await page.route('**/three.min.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(ROOT, 'three.min.js'), 'utf8') + `;{ const W = THREE.WebGLRenderer; THREE.WebGLRenderer = function (o) { const r = new W(o); const f = r.render.bind(r); if (o.canvas || ${!draw}) r.render = (...a) => { if (window.SHOT) f(...a) }; return r } }` }));
  if (!real) await page.clock.install({ time: new Date(at) });
  await page.addInitScript(({ save, guest, fresh, real, seed }) => {
    if (fresh && !sessionStorage.getItem('chk')) { sessionStorage.setItem('chk', '1'); if (!('tt-clset' in save)) localStorage.setItem('tt-clset', '{"off":1}'); /* 검사하는 동안에는 학교에 가지 않는다(bell:은 따로 켠다) */ for (const k in save) localStorage.setItem(k, save[k]); if (guest) sessionStorage.setItem('guest', '1') }
    if (!real) window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 48); // 한 장면에 0.048초씩(게임이 받아들이는 가장 큰 걸음은 0.05초)
    let s = seed; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; // 늘 같은 순서로 놀아서, 한 번 난 고장은 다시 나게 한다
  }, { save, guest, fresh, real, seed: +process.env.SEED || 7 });
  const run = ms => real ? page.waitForTimeout(ms) : page.clock.runFor(ms);
  const g = { page, ctx, bad, run, close: () => ctx.close(), boot: async () => {
    for (let i = 0; i < 200; i++) { if (await page.evaluate(() => { try { return document.getElementById('start').hidden && !!V } catch { return false } })) break; await run(200); if (i > 198) throw Error('게임이 열리지 않음: ' + bad.join(' | ')) }
  }, begin: async (who = start) => { await page.evaluate(n => { N.solo = 1; choose(n) }, who); await run(3000); if (!await page.evaluate(() => started)) { await g.boot(); await run(3000) } } };
  await page.goto(url + 'index.html'); await g.boot(); if (start !== null) await g.begin(); return g;
}
module.exports = { ROOT, serve, launch, open };
