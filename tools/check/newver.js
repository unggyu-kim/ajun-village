// 옛날 버전이 열려 있던 기기가 새 버전으로 바뀌는지. GitHub Pages처럼 파일을 10분 동안 기기에 남겨 두는 서버를 띄우고, 옛날 버전으로 연 다음 새 버전을 올려 본다
const http = require('http'), fs = require('fs'), path = require('path'), { ROOT, launch } = require('./game.js'), only = process.argv.slice(2);
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', webmanifest: 'application/json' }, OLD = '1.0.0', NEW = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'))).v;
const nap = ms => new Promise(ok => setTimeout(ok, ms)), must = (ok, t) => { if (!ok) throw Error(t) };
const IPAD = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true };
const GALAXY = { userAgent: 'Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36', viewport: { width: 780, height: 360 }, hasTouch: true, isMobile: true };
// page: index.html의 버전, json: version.json의 버전, down: 인터넷이 아직 안 붙음
function serve() {
  const at = { page: OLD, json: OLD, down: 0, opens: 0 }; return new Promise(ok => { const s = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'), f = path.join(ROOT, u); if (at.down) return q.socket.destroy(); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end() }
    let b = fs.readFileSync(f); if (u === '/index.html') { b = String(b).replaceAll(NEW, at.page); if (q.headers['sec-fetch-dest'] === 'iframe') at.opens++ } if (u === '/version.json') b = JSON.stringify({ v: at.json });
    r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(b) }).listen(0, '127.0.0.1', () => ok({ at, url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })) });
}
async function device(br, srv, opt) {
  const ctx = await br.newContext({ ...opt, locale: 'ko-KR', serviceWorkers: 'allow' }), page = await ctx.newPage(), bad = []; page.on('pageerror', e => bad.push(e.stack || e.message));
  await page.addInitScript(() => { const now = Date.now.bind(Date), t0 = now(); window.SKEW = 0; Date.now = () => now() + (top.SKEW || 0); try { sessionStorage.setItem('guest', '1'); localStorage.setItem('tt-clset', '{"off":1}'); localStorage.setItem('tt-solo', '1') } catch { } WebGL2RenderingContext.prototype.drawElements = WebGL2RenderingContext.prototype.drawArrays = () => { } });
  const g = { ctx, page, bad, game: () => page.frames().find(f => f.parentFrame()), ask: (f, a) => g.game().evaluate(f, a), until: async (f, t, n = 60) => { for (let i = 0; i < n * 4; i++) { try { const r = await g.ask(f); if (r) return r } catch { } await nap(250) } throw Error('기다려도 되지 않음: ' + t) },
    ver: () => g.ask(() => VER), ready: () => g.until(() => document.getElementById('start').hidden && !!V, '게임 열기'), skew: ms => page.evaluate(ms => { window.SKEW += ms }, ms), // 다른 앱에 다녀온 것처럼: 화면이 꺼졌다는 알림, 시간이 흐름, 켜졌다는 알림
    away: async ms => { const see = h => g.ask(h => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h); await see(true); await g.skew(ms); await see(false) }, fresh: (n = 30) => g.until(`typeof VER !== 'undefined' && VER === '${NEW}'`, '새 버전으로 바뀌기', n), open: async () => { await page.goto(srv.url); await g.ready() },
    play: async () => { await g.ask(() => { N.solo = 1; choose(2) }); await g.until(() => started && N.me === 2 && document.getElementById('start').hidden, '들어가기') } };
  return g;
}
const T = {
  '아이패드: 어제 열어 둔 것을 다시 켬': [IPAD, async (g, at) => { await g.open(); await g.play(); must(await g.ver() === OLD, '옛날 버전으로 시작하지 않음'); at.page = at.json = NEW; at.down = 1; await g.away(20 * 36e5); await nap(4000); at.down = 0; await g.fresh(); await g.ready(); must(!await g.ask(() => started), '오래 쉬었는데 첫 화면이 아님') }],
  '아이패드: 잠깐 나갔다 오면 하던 캐릭터로': [IPAD, async (g, at) => { await g.open(); await g.play(); at.page = at.json = NEW; await g.away(3 * 6e4); await g.fresh(); await g.until(() => started && N.me === 2, '하던 캐릭터로 이어지기') }],
  '아이패드: 기기에 남은 옛날 파일로 켬': [IPAD, async (g, at) => { await g.open(); at.page = at.json = NEW; await g.page.goto('about:blank'); await g.page.goto(srv0.url); await g.fresh() }],
  '첫 화면을 켜 둔 채로 새 버전이 나옴': [IPAD, async (g, at) => { await g.open(); at.page = at.json = NEW; await g.skew(55000); await nap(1500); for (let i = 0; i < 5; i++) { await g.skew(55000).catch(() => { }); await nap(1200) } await g.fresh() }],
  '노는 중에는 끊지 않고 마을로 돌아오면': [IPAD, async (g, at) => { await g.open(); await g.play(); await g.ask(() => { place(9, 21, 0); BIG.pizza[3]() }); await g.until(() => mode === 'mini', '놀이 열기'); at.page = at.json = NEW; for (let i = 0; i < 7; i++) { await g.skew(55000); await nap(1200) } await nap(2000); must(await g.ver() === OLD && await g.ask(() => mode === 'mini'), '놀이를 하는 중에 새로 열림'); await g.ask(() => document.querySelector('#mini-x').click()); await g.until(() => VER === '0' || mode === 'town', '마을로'); const p = await g.ask(() => [P.x, P.z]); await g.fresh(40); await g.until(() => started && N.me === 2, '이어지기'); const q = await g.ask(() => [P.x, P.z]); must(Math.hypot(p[0] - q[0], p[1] - q[1]) < 3, `있던 자리가 아님: ${p} -> ${q}`) }],
  '새 파일이 늦게 와도 자꾸 새로 열지 않음': [IPAD, async (g, at) => { await g.open(); await g.play(); at.json = NEW; const n = at.opens; await g.away(3 * 6e4); await nap(6000); must(at.opens === n, '옛날 파일을 다시 열었음'); at.page = NEW; await g.skew(40000); await nap(1500); await g.away(3 * 6e4); await g.fresh(); await g.ready(); const k = at.opens; await nap(5000); must(at.opens === k, '새 버전에서 또 새로 열림') }],
  '갤럭시: 전체화면이 풀리지 않음': [GALAXY, async (g, at) => { await g.open(); await g.page.tap('#gate'); await nap(800); must(await g.page.evaluate(() => !!document.fullscreenElement), '전체화면이 안 됨'); await g.play(); at.page = at.json = NEW; await g.page.evaluate(() => { window.KEEP = 1 }); await g.away(3 * 6e4); await g.fresh(); must(await g.page.evaluate(() => window.KEEP && !!document.fullscreenElement), '전체화면이 풀림'); await g.until(() => started && N.me === 2, '하던 캐릭터로 이어지기') }]
};
let srv0; (async () => {
  const br = await launch(); let fail = 0;
  for (const [n, [opt, f]] of Object.entries(T).filter(([n]) => !only.length || only.some(o => n.includes(o)))) {
    const srv = srv0 = await serve(), g = await device(br, srv, opt), t = Date.now(); try { await f(g, srv.at); must(!g.bad.length, g.bad.join('\n')); console.log(`✓ ${n} (${((Date.now() - t) / 1000).toFixed(0)}초)`) } catch (e) { fail++; console.log(`✗ ${n}\n  ${e.message}${g.bad.length ? '\n  ' + g.bad.join('\n  ') : ''}`) } await g.ctx.close(); srv.close();
  }
  await br.close(); console.log(fail ? `\n${fail}개 고장` : '\n새 버전 검사 모두 좋음'); process.exit(fail ? 1 : 0);
})();
