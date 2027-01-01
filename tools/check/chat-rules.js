// 글 채팅 규칙(database.rules.json의 chat, chatat)을 하나씩 어겨 보며 확인한다. 연습용 Firebase(에뮬레이터)만 쓴다. 브라우저는 열지 않는다
const NS = 'ajun-village-default-rtdb', B = 'http://127.0.0.1:9000/', R = 'rooms/kidoma/', DAY = 864e5, NOW = { '.sv': 'timestamp' };
let bad = 0; const must = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) bad++ }, nap = ms => new Promise(ok => setTimeout(ok, ms));
const call = (m, p, v, tok, q = '') => fetch(`${B}${p}.json?ns=${NS}${q}`, { method: m, headers: tok === 'owner' ? { Authorization: 'Bearer owner' } : {}, body: v === undefined ? undefined : JSON.stringify(v) }), own = async (m, p, v) => { const r = await call(m, p, v, 'owner'); if (!r.ok) throw Error(p + ' ' + await r.text()); return r.json() };
const as = (u, m, p, v, q = '') => call(m, p, v, null, (u ? '&auth=' + u.tok : '') + q).then(r => r.ok);
const person = async () => { const r = await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' })).json(); return { id: r.localId, tok: r.idToken } };
let n = 0; const newId = () => '-T' + String(++n).padStart(18, 'a');
const send = (u, o = {}, { id = newId(), at = {}, only } = {}) => { const v = { u: u?.id || 'x', w: '3', m: '안녕', t: NOW, ...o }; for (const k in v) if (v[k] === null) delete v[k]; const all = { ['chat/' + id]: v, ['chatat/' + (at.u || u?.id || 'x')]: { i: at.i || id, t: at.t || NOW } }; if (only) delete all[only === 'chat' ? 'chatat/' + u.id : 'chat/' + id]; return as(u, 'PATCH', R, all) };
(async () => {
  try { await fetch(B) } catch { console.log('연습용 Firebase가 꺼져 있어 건너뜀'); process.exit(process.env.CI ? 1 : 0) }
  const [a, b, nopass, wrong, out] = await Promise.all([1, 2, 3, 4, 5].map(person)), K = R + 'chat';
  await own('PUT', 'rooms/kidoma', null); await own('PATCH', '', { 'rooms/kidoma': { meta: { host: a.id, made: 1 }, members: Object.fromEntries([a, b, nopass, wrong].map(u => [u.id, true])) }, pass: { [a.id]: '1234', [b.id]: '1234', [wrong.id]: '9999', [out.id]: '1234' }, 'town/c/kmine1234': { o: a.id, h: '', d: '{}', t: 1 }, 'town/c/kyours123': { o: b.id, h: '', d: '{}', t: 1 } });
  for (const [u, t] of [[null, '로그인하지 않은 사람'], [nopass, '비밀번호를 넣지 않은 사람'], [wrong, '비밀번호가 다른 사람'], [out, '마을에 들어오지 않은 사람']]) must(!await as(u, 'GET', K) && !await send(u), t + '은 읽지도 쓰지도 못함');
  must(await as(a, 'GET', K) && await send(a), '비밀번호를 넣고 마을에 들어온 사람은 읽고 쓸 수 있음'); must(!await send(a), '1.5초 안에 또 보낼 수 없음'); must(await send(b), '다른 사람은 바로 보낼 수 있음');
  must(!await as(a, 'DELETE', R + 'chatat/' + a.id), '보낸 때를 지워서 빨리 보낼 수 없음'); await nap(1600);
  const no = async (t, ...x) => must(!await send(a, ...x), t); // 하나도 쓰이지 않으므로 기다리지 않아도 된다
  await no('101자는 안 됨', { m: '가'.repeat(101) }); await no('빈 글은 안 됨', { m: '' }); await no('글 대신 숫자는 안 됨', { m: 5 }); await no('글과 그림을 함께는 안 됨', { p: 1 }); await no('글도 그림도 없으면 안 됨', { m: null }); await no('그림 번호 100은 안 됨', { m: null, p: 100 }); await no('모르는 칸은 안 됨', { z: 1 });
  await no('남의 이름표로는 안 됨', { u: b.id }); await no('남이 만든 캐릭터로는 안 됨', { w: 'kyours123' }); await no('없는 캐릭터로는 안 됨', { w: 'knobody12' }); await no('시간을 꾸밀 수 없음', { t: Date.now() + 1e6 }); await no('이상한 이름표는 안 됨', { w: '<b>' }); await no('짧은 주소는 안 됨', {}, { id: 'x' });
  await no('보낸 때를 적지 않으면 안 됨', {}, { only: 'chat' }); await no('보낸 때에 다른 글을 적으면 안 됨', {}, { at: { i: newId() } }); await no('남의 보낸 때에는 못 적음', {}, { at: { u: b.id } });
  { const [x, y] = [newId(), newId()], v = { u: a.id, w: '3', m: 'ㅋ', t: NOW }; must(!await as(a, 'PATCH', R, { ['chat/' + x]: v, ['chat/' + y]: v, ['chatat/' + a.id]: { i: x, t: NOW } }), '한 번에 두 개는 안 됨') }
  must(await send(a, { m: '가'.repeat(100) }), '100자는 됨'); await nap(1600); must(await send(a, { m: null, p: 3 }), '그림 대답은 됨'); await nap(1600); must(await send(a, { w: 'kmine1234' }), '내가 만든 캐릭터는 됨');
  const l = await own('GET', K), of = u => Object.keys(l).find(k => l[k].u === u.id); must(!await as(a, 'PATCH', K + '/' + of(a), { m: '고침' }), '보낸 글은 고칠 수 없음'); must(!await as(a, 'DELETE', K + '/' + of(b)), '남의 새 글은 지울 수 없음'); must(await as(a, 'DELETE', K + '/' + of(a)), '내 글은 지울 수 있음'); must(!await as(a, 'DELETE', K), '통째로는 지울 수 없음');
  const old = newId(), near = newId(); await own('PATCH', K, { [old]: { u: b.id, w: '3', m: '옛날', t: Date.now() - DAY - 5000 }, [near]: { u: b.id, w: '3', m: '아까', t: Date.now() - DAY + 60000 } });
  must(await as(a, 'DELETE', K + '/' + old) && !await as(a, 'DELETE', K + '/' + near), '하루가 지난 글만 누구나 지울 수 있음'); must(await as(a, 'GET', K, undefined, `&orderBy="t"&startAt=${Date.now() - DAY}&limitToLast=50`), '최근 글만 골라 읽기');
  if (bad) throw Error(bad + '가지가 다름'); console.log('\n글 채팅 규칙 모두 좋음');
})().catch(e => { console.log('✗ ' + e.message); process.exit(1) });
