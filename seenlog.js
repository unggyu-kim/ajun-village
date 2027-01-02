// 접속 기록: 누가 언제 얼마나 놀았는지 캐릭터마다 서버에 적고, 운영자(엄마, 아빠의 구글 계정)만 부모님 설정에서 본다
/* log/<구글 계정이나 기기>/<캐릭터> = { n: 게임 속 이름, g: 구글 계정이면 1, a: 처음 적은 때, t: 마지막 접속, v: 접속 횟수, s: 모두 논 초, d: { 20270102: 그날 논 초 } }
   이메일, 사는 곳, 대화 같은 것은 적지 않는다. d는 KEEP일만 남긴다. 하루는 timer.js처럼 새벽 4시에 바뀐다
   읽기: 내 것은 나만, 전체는 운영자만(database.rules.json의 log). 운영자는 규칙에 들어 있는 운영자 번호를 admin/<구글 계정>에 적은 계정이다. 번호는 저장소에 올리지 않는다
   무료 사용량을 아끼려고 접속하고 20초 뒤, 그다음부터 5분에 한 번, 화면을 끌 때만 올린다. 못 올린 것은 기기(slg)에 모았다가 다음에 올린다 */
(() => {
const KEEP = 60, GAP = 18e5, EVERY = 3e5, dkey = (t = Date.now()) => { const d = new Date(t - 144e5); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate() + '' };
const owner = () => ACCT ? ACCT.stale ? '' : ACCT.g : 'dev';
let L = raw('slg'), on = 0, next = 0, kept = 0, last = Date.now(); const HAD = {};
// L = { k: 누구 것, c: { 캐릭터: { at: 마지막으로 논 때, v: 못 올린 횟수, d: { 날: 못 올린 초 } } } }
const keep = () => { kept = Date.now(); rawSave('slg', L) };
function tick() {
  const t = Date.now(), dt = clamp((t - last) / 1000, 0, 2), k = owner(); last = t; if (!started || document.hidden || N.me === null || !k || ptParent()) return;
  if (L?.k !== k || !L.c) { L = { k, c: {} }; next = t + 2e4 } const c = String(N.me), q = L.c[c] ??= { at: 0, v: 0, d: {} }, d = dkey();
  if (Math.abs(t - q.at) > GAP) { q.v++; next = Math.min(next || Infinity, t + 2e4) } // 30분 넘게 쉬었다 오면 새 접속으로 센다. 새 버전으로 다시 열린 것은 세지 않는다
  q.at = t; q.d[d] = (q.d[d] || 0) + dt; if (t - kept > 15000) keep(); if (t > next) send();
}
async function send() {
  if (on || !L || (L.k === 'dev' && N.solo)) return; on = 1; /* 로그인하지 않고 혼자 놀기를 고른 기기는 연결하지 않는다 */ next = Date.now() + EVERY;
  try {
    await netUp(); const { k, c: all } = L, id = k === 'dev' ? N.uid : k, inc = firebase.database.ServerValue.increment, TS = firebase.database.ServerValue.TIMESTAMP;
    for (const c in all) {
      const q = all[c], v = q.v, d = Object.entries(q.d).map(([x, s]) => [x, Math.floor(s)]).filter(x => x[1] > 0); if (!v && !d.length) continue;
      const ref = N.db.ref(`log/${id}/${c}`), was = HAD[id + c] ??= (await ref.once('value')).val() || {}, u = { n: whoIs(/^\d$/.test(c) ? +c : c).slice(0, 12), g: k === 'dev' ? 0 : 1, t: TS, v: inc(v), s: inc(d.reduce((a, x) => a + x[1], 0)) }, old = dkey(Date.now() - KEEP * 864e5);
      if (!was.a) u.a = TS; for (const x in was.d) if (x < old) { u['d/' + x] = null; delete was.d[x] } for (const [x, s] of d) if (x >= old) u['d/' + x] = inc(s);
      await ref.update(u); was.a ||= 1; q.v -= v; for (const [x, s] of d) if ((q.d[x] -= s) < 1 && x !== dkey()) delete q.d[x]; if (L.c === all) keep();
    }
  } catch (e) { if (isNo(e)) next = Date.now() + GAP; else console.warn('net', e?.code || e?.message) } // 비밀번호를 넣지 않은 기기이거나 규칙이 예전 것이면 모아 두기만 한다
  on = 0;
}
setInterval(tick, 1000); document.addEventListener('visibilitychange', () => { last = Date.now(); if (document.hidden && L && started) { keep(); if (Object.values(L.c).some(q => q.v || q.d[dkey()] > 30)) send() } });

/* ---------- 부모님 설정: 운영자가 보는 창 ---------- */
const esc = s => String(s ?? '').replace(/[<>&"']/g, '').slice(0, 12), P = (b, w = '') => panel('접속 기록', `<div class="ptset slg ${w}">${b}<button data-sl="back" data-back hidden></button></div>`, 'par'), here = () => !$('panel').hidden && !!$('pbody').querySelector('.slg');
const slPart = () => ACCT && !ACCT.stale ? '<section><h3>운영자</h3><div class="ptrow"><button data-sl="open">접속 기록 보기</button></div><p>누가 언제, 얼마나 접속했는지 봐요. 운영자 번호를 넣은 구글 계정만 볼 수 있어요.</p></section>' : '';
const tell = (h, t, b = '') => P(`<section><h3>${h}</h3><p role="status">${t}</p>${b ? `<div class="ptrow">${b}</div>` : ''}</section>`), AGAIN = '<button data-sl="open">다시 해 보기</button>';
function askCode(msg = '') { P(`<section><h3>운영자 번호를 넣어 주세요</h3><div class="slc"><input id="slq" inputmode="numeric" maxlength="12" autocomplete="off" aria-label="운영자 번호"><button data-sl="ok" class="ok">확인</button></div><p role="status">${msg || '이 구글 계정으로 처음 볼 때 한 번만 넣어요. 다른 기기에서도 같은 계정이면 다시 넣지 않아요.'}</p></section>`) }
async function openLog() {
  tell('불러오고 있어요', '잠시만 기다려 주세요.'); const g = ACCT.g;
  try {
    await slow(netUp()); await slow(Promise.resolve(send())).catch(() => { }); let all;
    try { all = (await slow(N.db.ref('log').once('value'))).val() || {} } catch (e) {
      if (!isNo(e)) throw e; try { await slow(N.db.ref('admin/' + g).once('value')) } catch (x) {
        if (!isNo(x)) throw x; let pw = 0; try { await slow(N.db.ref(`rooms/${CH[0]}/meta`).once('value')); pw = 1 } catch (y) { if (!isNo(y)) throw y }
        return here() && (pw ? tell('아직 준비가 덜 됐어요', 'Firebase에 새 규칙을 먼저 올려야 해요. 그동안의 기록은 기기마다 모아 두고 있어요.', AGAIN) : tell('마을 비밀번호가 필요해요', '이 기기에 마을 비밀번호를 먼저 넣고 다시 열어 주세요.'));
      } return here() && askCode();
    }
    if (here()) show(all);
  } catch (e) { console.warn('net', e?.code || e?.message); if (here()) tell('연결이 잘 안 돼요', '인터넷을 확인하고 다시 눌러 주세요.', AGAIN) }
}
async function giveCode() {
  const v = $('slq').value.replace(/\D/g, ''); if (v.length < 4) return askCode('운영자 번호를 숫자로 넣어 주세요.'); tell('확인하고 있어요', '잠시만 기다려 주세요.');
  try { await slow(N.db.ref('admin/' + ACCT.g).set(v)) } catch (e) { return here() && askCode(isNo(e) ? '번호가 달라요. 다시 넣어 주세요.' : '연결이 잘 안 돼요. 잠시 뒤에 다시 넣어 주세요.') } snd.star(); if (here()) openLog();
}
const num = x => Number.isFinite(x) ? x : 0, hm = s => { const m = s > 0 ? Math.max(1, Math.round(s / 60)) : 0; return m < 60 ? m + '분' : `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` }, WD = '일월화수목금토';
const when = t => { const d = new Date(t), y = d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + '년 '; return `${y}${d.getMonth() + 1}월 ${d.getDate()}일(${WD[d.getDay()]}) ${d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}` };
const ago = t => { const m = Math.max(0, Math.floor((nowS() - t) / 6e4)), n = Math.round((new Date(new Date().setHours(0, 0, 0, 0)) - new Date(new Date(t).setHours(0, 0, 0, 0))) / 864e5); return m < 6 ? '방금 전' : m < 60 ? m + '분 전' : n < 1 ? Math.floor(m / 60) + '시간 전' : n < 2 ? '어제' : n + '일 전' };
function show(all) {
  const now = Date.now(), days = Array.from({ length: 7 }, (_, i) => now - (6 - i) * 864e5), keys = days.map(t => dkey(t)), who = Object.entries(all).map(([k, o]) => ({ k, l: Object.entries(o || {}).filter(([c, q]) => (/^\d$/.test(c) || CID.test(c)) && num(q?.t)).map(([c, q]) => ({ c, n: esc(q.n), g: q.g, a: num(q.a), t: num(q.t), v: num(q.v), s: num(q.s), w: keys.map(d => num(q.d?.[d])) })).sort((a, b) => b.t - a.t) })).filter(o => o.l.length).sort((a, b) => b.l[0].t - a.l[0].t);
  const flat = who.flatMap(o => o.l), cnt = f => flat.filter(f).length, first = Math.min(...flat.map(q => q.a || q.t)), pic = c => /^\d$/.test(c) || TOWN[c] ? `<img alt="" src="${faceFor(/^\d$/.test(c) ? +c : c, wearFor(/^\d$/.test(c) ? +c : c))}">` : '<i></i>';
  const head = days.map((t, i) => `<th>${i === 6 ? '오늘' : WD[new Date(t - 144e5).getDay()]}</th>`).join('');
  P(`<section><h3>오늘 ${cnt(q => q.w[6] > 0 || dkey(q.t) === keys[6])}명, 최근 7일 ${cnt(q => q.w.some(Boolean) || dkey(q.t) >= keys[0])}명이 접속했어요</h3><p>${flat.length ? `${when(first).replace(/\).*/, ')')}부터 적은 기록이에요. ` : '아직 기록이 없어요. '}캐릭터마다 세고, 마지막에 접속한 사람이 맨 위에 나와요. 노는 동안에는 5분에 한 번 새로 적어요.</p><div class="ptrow"><button data-sl="open">새로 불러오기</button></div></section>` + who.map(o => `<section><h3>${o.k === ACCT.g ? '지금 이 구글 계정' : o.l[0].g ? '다른 구글 계정' : '로그인하지 않은 기기'}</h3>${o.l.map(q => `<div class="slr">${pic(q.c)}<div><b>${q.n || '친구'}</b><p><b>${ago(q.t)}</b> 마지막 접속 ${when(q.t)}</p><p>접속 ${q.v}번, 모두 ${hm(q.s)}</p></div><table class="stlog"><tr>${head}</tr><tr>${q.w.map(s => `<td>${s ? hm(s) : '-'}</td>`).join('')}</tr></table></div>`).join('')}</section>`).join(''));
}
$('pbody').addEventListener('keydown', e => { if (e.target.id === 'slq' && e.key === 'Enter') giveCode() });
$('pbody').addEventListener('click', e => { const k = e.target.closest('[data-sl]')?.dataset.sl; if (!k) return; snd.tap(); if (k === 'back') ptPanel(); if (k === 'open') openLog(); if (k === 'ok') giveCode() });
share({ slPart, slSend: send });
})();
