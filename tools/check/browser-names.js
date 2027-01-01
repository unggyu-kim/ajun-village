// browser-names.json을 새로 만든다: 브라우저가 원래 가진 이름 모두
const { serve, launch } = require('./game.js'); (async () => {
  const s = await serve(), b = await launch(), p = await b.newPage(); await p.route('**/*', r => r.fulfill({ contentType: 'text/html', body: '<title>x</title>' })); await p.goto(s.url);
  const l = await p.evaluate(() => { const r = new Set(['undefined', 'arguments', 'webkitAudioContext']); for (let o = window; o; o = Object.getPrototypeOf(o)) Object.getOwnPropertyNames(o).forEach(k => r.add(k)); return [...r].filter(k => !/^\d+$/.test(k)).sort() });
  require('fs').writeFileSync(require('path').join(__dirname, 'browser-names.json'), JSON.stringify(l) + '\n'); await b.close(); s.close();
})();
