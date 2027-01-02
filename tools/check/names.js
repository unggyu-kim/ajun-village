// 파일을 읽기만 해서 알 수 있는 것을 검사한다: 이름 겹침, 없는 이름, 저장 자리, 버전 번호. 몇 초면 끝난다
const fs = require('fs'), path = require('path'), acorn = require('acorn'), scope = require('eslint-scope');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../..')), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), bad = [], say = (f, t) => bad.push(`${f}: ${t}`);
const html = read('index.html'), files = [...html.matchAll(/<script src="([\w-]+\.js)\?/g)].map(m => m[1]), LIBS = ['three.min.js', 'firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js', 'sw.js'];
// 브라우저가 원래 가진 이름
const WEB = new Set(require('./browser-names.json')); const OK = new Set(['find']); // find: 전부터 쓰던 이름이고 브라우저의 window.find는 쓰지 않는다

/* ---------- 이름 ---------- */
const pub = {}, outer = {}, refs = [], keys = p => p.type === 'Identifier' ? [p.name] : p.type === 'ArrayPattern' ? p.elements.filter(Boolean).flatMap(keys) : p.type === 'ObjectPattern' ? p.properties.flatMap(q => keys(q.value || q.argument)) : p.type === 'AssignmentPattern' ? keys(p.left) : keys(p.argument);
const put = (n, f, line) => { if (pub[n]) say(f + ':' + line, `"${n}"은(는) ${pub[n]}이(가) 이미 내놓은 이름입니다. 다른 이름을 쓰세요`); else if (WEB.has(n) && !OK.has(n)) say(f + ':' + line, `"${n}"은(는) 브라우저가 쓰는 이름입니다`); pub[n] ??= f };
for (const f of [...files, 'index.html']) {
  const src = f === 'index.html' ? [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;') : read(f); let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 2023, ranges: true, locations: true }) } catch (e) { say(f, '문법 오류: ' + e.message); continue }
  const g = scope.analyze(ast, { ecmaVersion: 2023 }).globalScope;
  const isBox = s => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression' && !s.expression.arguments.length && s.expression.callee.type === 'ArrowFunctionExpression';
  if (f !== 'index.html') {
    const body = ast.body.filter(s => s.type !== 'EmptyStatement'), box = body.filter(isBox); if (box.length !== 1) say(f, '파일 전체를 (() => { ... })() 하나로 감싸야 합니다');
    for (const s of body) if (!isBox(s) && !(s.type === 'VariableDeclaration' && (s.kind === 'let' || f === 'lib.js'))) say(f + ':' + s.loc.start.line, '괄호 밖에는 다른 파일이 바꾸는 let만 둘 수 있습니다');
  }
  for (const v of g.variables) { const d = v.defs[0]; if (!d) continue; if (v.defs.length > 1) say(f, `"${v.name}"을(를) 두 번 만들었습니다`); put(v.name, f, d.name.loc.start.line); outer[v.name] = f }
  (function walk(s) {
    for (const v of s.variables) if (v.defs.filter(d => d.type === 'FunctionName' || d.type === 'Variable').length > 1) say(f, `"${v.name}"을(를) 두 번 만들었습니다`);
    for (const r of s.references) if (!r.resolved || r.resolved.scope === g) refs.push([r.identifier.name, f, r.identifier.loc.start.line, r.isWrite() && !r.init]); s.childScopes.forEach(walk);
  })(g);
  const box = g.childScopes.find(c => c.type === 'function'); // 파일을 감싼 괄호
  (function walk(n) { // share({ ... })
    if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(walk);
    if (n.type === 'CallExpression' && n.callee.name === 'share' && f !== 'index.html') for (const p of n.arguments[0].properties) { put(p.key.name, f, p.loc.start.line); const d = box?.set.get(p.key.name)?.defs[0]; if (d?.type === 'Variable' && d.name.range[0] > n.range[0]) say(f + ':' + p.loc.start.line, `"${p.key.name}"은(는) 아직 만들기 전입니다. 만든 줄보다 아래에서 share하세요(function만 먼저 내놓을 수 있습니다)`) } for (const k in n) if (k !== 'loc' && k !== 'range') walk(n[k]);
  })(ast.body);
}
const seen = new Set(); for (const [n, f, line, w] of refs) {
  if (w && !outer[n] && pub[n]) say(f + ':' + line, `"${n}"의 값을 바꾸지만 ${pub[n]}에서 share로만 내놓았습니다. 그 파일 괄호 밖의 let으로 옮기세요`);
  if (!pub[n] && !WEB.has(n) && !['THREE', 'firebase', 'arguments'].includes(n) && !seen.has(n + f)) { seen.add(n + f); say(f + ':' + line, `"${n}"은(는) 없는 이름입니다. 잘못 썼거나, 그 이름이 있는 파일에서 share하지 않았습니다`) }
}
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.js') && !LIBS.includes(f) && !files.includes(f))) say(f, 'index.html에서 읽지 않는 파일입니다');

/* ---------- 저장 자리 ---------- */
// 캐릭터마다 나눌 기록은 lib.js의 PERCH(계정에도 저장)나 PICS(기기에만)에 넣어야 한다. 여기 적힌 것은 기기에 하나만 있어도 되는 것
const DEVICE = ['cdo', 'acct', 'sync', 'me', 'town', 'mych', 'chp', 'hl', 'hlp', 'hide', 'cards', 'fno', 'fhs', 'fhp', 'bh', 'bhp', 'mig', 'hseen', 'solo', 'sound', 'music', 'voice', 'lastw', 'dinomv', 'pwbad', 'ptime', 'ptimer', 'plog', 'slog', 'roomhint', 'pickhint', 'viewhint', 'baks', 'newsv', 'seenv', 'plc', 'plcp', 'job', 'msg', 'clset', 'swift', 'give', 'slg'];
const lib = read('lib.js'), list = n => [...lib.match(new RegExp(n + ' = \\[([^\\]]*)\\]'))[1].matchAll(/'(\w+)'/g)].map(m => m[1]), KEEP = [...list('PERCH'), ...list('PICS'), 'wear', ...DEVICE];
for (const f of files) for (const m of read(f).matchAll(/\b(?:save|load|raw|rawSave)\('(\w+)'/g)) if (!KEEP.includes(m[1])) say(f, `저장 자리 "${m[1]}"이(가) 목록에 없습니다. 캐릭터마다 나눌 기록이면 lib.js의 PERCH에, 기기에 하나면 tools/check/names.js의 DEVICE에 넣으세요`);
// 예전부터 쓰던 저장 자리가 사라지면 아이 기록이 안 보이게 된다
for (const k of ['stars', 'own', 'food', 'pet', 'robot', 'mycar', 'hero', 'num', 'sea', 'stack', 'built', 'toys', 'garden', 'home', 'errand', 'opn', 'nt', 'mail', 'raid', 'study']) if (!list('PERCH').includes(k)) say('lib.js', `저장 자리 "${k}"을(를) PERCH에서 빼면 지금까지의 기록이 보이지 않게 됩니다`);

/* ---------- 음악 ---------- */
{ const tunes = [...read('music.js').match(/const TUNES = \{([\s\S]*?)\n\};/)[1].matchAll(/(\w+): \{/g)].map(m => m[1]), have = fs.readdirSync(path.join(ROOT, 'tune')).map(f => f.replace('.mp3', '')); for (const k of tunes) if (!have.includes(k)) say('music.js', `tune/${k}.mp3가 없습니다`); for (const k of have) if (!tunes.includes(k)) say('tune', `${k}.mp3를 music.js의 TUNES에 넣지 않았습니다`) }

/* ---------- 버전 ---------- */
const ver = html.match(/const VER = '([\d.]+)'/)?.[1], vs = [...html.matchAll(/\?v=([\d.]+)/g)].map(m => m[1]); if (!ver) say('index.html', 'VER가 없습니다');
if (vs.some(v => v !== ver)) say('index.html', `?v= 번호가 VER(${ver})와 다릅니다: ${[...new Set(vs)].join(', ')}`); if (!html.includes(`<small id="ver">버전 ${ver}</small>`)) say('index.html', '첫 화면의 버전 글자가 다릅니다');
try { if (JSON.parse(read('version.json')).v !== ver) say('version.json', `index.html(${ver})과 다릅니다`) } catch { say('version.json', '비었거나 잘못됐습니다. 이러면 켜져 있는 기기가 새 버전을 받지 못합니다') }
const log = read('CHANGELOG.md').match(/^## ([\d.]+) /m)?.[1]; if (log !== ver) say('CHANGELOG.md', `맨 위 기록(${log})이 ${ver}이(가) 아닙니다`);

const news = read('news.js').match(/const NEWS = \[\s*\['([\d.]+)'/)?.[1]; if (news !== ver) say('news.js', `게시판의 맨 위 소식(${news})이 ${ver}이(가) 아닙니다. 새 버전마다 NEWS 맨 위에 쉬운 말로 한두 줄을 더하세요. 지난 소식은 지우지 않습니다`);

const note = read('notes.js').match(/const NOTES = \{\s*'([\d.]+)'/)?.[1]; if (note !== ver) say('notes.js', `어른이 보는 패치 노트의 맨 위(${note})가 ${ver}이(가) 아닙니다. CHANGELOG.md에 적은 것을 쉬운 말로 간추려 NOTES 맨 위에 더하세요`);
for (const v of read('CHANGELOG.md').matchAll(/^## ([\d.]+) /gm)) if (!read('notes.js').includes(`'${v[1]}': [`)) say('notes.js', `${v[1]}의 패치 노트가 없습니다`);

if (bad.length) { console.log(bad.join('\n') + `\n\n고칠 곳 ${bad.length}곳`); process.exit(1) } console.log(`이름, 저장 자리, 버전 모두 좋음 (버전 ${ver}, 파일 ${files.length}개, 함께 쓰는 이름 ${Object.keys(pub).length}개)`);
