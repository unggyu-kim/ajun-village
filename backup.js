// 기록 백업: 아이가 모은 별, 선물, 집이 잘못되거나 지워져도 부모님 설정에서 되돌릴 수 있게 사본을 남긴다
/* 두 곳에 둔다.
   1) 이 기기: 하루에 한 번, 그리고 새 버전으로 바뀔 때 다른 파일이 기록을 건드리기 전에 통째로 베껴 IndexedDB에 둔다(그림과 사진도). 최근 7개와 그보다 오래된 것은 한 주에 하나씩 4개
   2) 구글 계정: 로그인한 기기가 하루에 한 번 save/계정/c 아래 kzzzzz로 시작하는 칸에 올린다. 요일마다 한 칸(d0~d6), 주마다 한 칸(w0~w3). 규칙은 그대로다. 평소 기록을 받을 때는 이 칸을 받지 않는다(acct.js의 acctPull)
   사본 = { t: 시각, v: 버전, g: 계정, d: { 'tt-...': 저장된 글자 그대로 } } */
let bkSave = null; // 처음부터 다시 하기(reset.js) 바로 전에 부른다
let bkPull = null; // acct.js가 계정 기록을 다 받은 다음 부른다
(() => {
const DAY = 864e5, BKEY = 'kzzzzz', BPART = 28000, dayOf = t => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` };
const bkTake = pics => { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('tt-') && k !== 'tt-baks' && (pics || !PICS.some(p => k.endsWith(':' + p) || k === 'tt-' + p))) d[k] = localStorage.getItem(k) } return { t: Date.now(), v: VER, g: ACCT?.g || null, d } };
const bkWorth = b => Object.keys(b.d).some(k => /(^tt-|:)(stars|home|own|hero)$/.test(k));

/* ---------- 이 기기 ---------- */
let idb = null; const bkDb = () => idb ??= new Promise((ok, no) => { const q = indexedDB.open('ajun-backup', 1); q.onupgradeneeded = () => q.result.createObjectStore('b', { keyPath: 't' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) });
const bkDo = async (m, f) => { const s = (await bkDb()).transaction('b', m).objectStore('b'); return new Promise((ok, no) => { const q = f(s); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) }) };
async function bkPut(b) {
  await bkDo('readwrite', s => s.put(b)); const ts = (await bkDo('readonly', s => s.getAllKeys())).sort((x, y) => y - x), week = new Set(), keep = new Set([...ts.slice(0, 7), ...(raw('baks', {}).re || [])]); // re: 처음부터 다시 하기 바로 전의 것 셋은 오래 둔다
 
  for (const t of ts.slice(7)) { const w = Math.floor(t / DAY / 7); if (!week.has(w) && week.size < 4) { week.add(w); keep.add(t) } } for (const t of ts) if (!keep.has(t)) await bkDo('readwrite', s => s.delete(t));
}
// 읽는 것은 지금 바로(다른 파일이 기록을 고치기 전에), 적는 것은 게임이 열린 다음에 천천히 한다
const LAST = raw('baks', {}); if (LAST.d !== dayOf(Date.now()) || LAST.v !== VER) { const b = bkTake(1); if (bkWorth(b)) setTimeout(() => bkPut(b).then(() => rawSave('baks', { ...raw('baks', {}), d: dayOf(b.t), v: VER })).catch(e => console.warn('backup', e?.message)), 6000) }
// 기기 저장 공간이 모자랄 때 브라우저가 기록을 먼저 지우지 않게 부탁한다(파이어폭스는 창을 띄워 물으므로 뺀다)
if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => { });

/* ---------- 구글 계정 ---------- */
const bkRef = () => N.db.ref('save/' + ACCT.g + '/c'); let upAt = 0;
async function bkSlot(slot, same) { // 그 칸이 이미 이번 것이면 그대로 둔다
  const R0 = bkRef(), old = (await slow(R0.child(BKEY + slot + '0').once('value'))).val(); if (old && same(old.t)) return; const b = bkTake(0), s = JSON.stringify(b.d), n = Math.ceil(s.length / BPART); if (!bkWorth(b) || n > 30) return; const u = {};
  for (let i = 0; i < n; i++) { const k = BKEY + slot + i.toString(36), r = i ? (await slow(R0.child(k + '/r').once('value'))).val() : old?.r; u[k] = { r: (r || 0) + 1, t: firebase.database.ServerValue.TIMESTAMP, d: JSON.stringify({ bk: b.t, v: b.v, i, n, s: s.slice(i * BPART, (i + 1) * BPART) }) } } await slow(R0.update(u));
}
bkPull = () => { if (!ACCT || ACCT.stale || Date.now() - upAt < DAY / 4) return; upAt = Date.now(); setTimeout(async () => {
  const t = nowS(), w = Math.floor(t / DAY / 7); try { await bkSlot('d' + new Date(t).getDay(), q => dayOf(q) === dayOf(t)); await bkSlot('w' + w % 4, q => Math.floor(q / DAY / 7) === w); rawSave('baks', { ...raw('baks', {}), up: t }) } catch (e) { upAt = 0; console.warn('sync backup', e?.code || e?.message) }
}, 9000) };
// 캐릭터를 처음부터 다시 하기 바로 전의 것. 기기에 못 남기면 false. 계정에도 따로 세 칸(r0~r2)을 돌려 가며 올려 본다
bkSave = async () => {
  const b = { ...bkTake(1), re: 1 }, q = raw('baks', {}), n = ((q.rn ?? -1) + 1) % 3; rawSave('baks', { ...q, re: [b.t, ...(q.re || [])].slice(0, 3), rn: n }); try { await bkPut(b) } catch (e) { rawSave('baks', q); console.warn('backup', e?.message); return false }
  if (ACCT && !ACCT.stale) await Promise.race([netUp().then(() => bkSlot('r' + n, () => false)), new Promise(ok => setTimeout(ok, 8000))]).catch(e => console.warn('sync backup', e?.code || e?.message)); return true;
};
async function bkServer() {
  if (!ACCT) return []; await netUp(); const all = (await slow(bkRef().orderByKey().startAt(BKEY).endAt(BKEY + '\uf8ff').once('value'))).val() || {}, by = {};
  for (const k in all) try { const p = JSON.parse(all[k].d), q = by[k.slice(0, -1)] ??= []; if (typeof p.s === 'string') q.push(p) } catch { }
  return Object.values(by).map(q => { q.sort((a, b) => a.i - b.i); const h = q[0]; q = q.filter(p => p.bk === h?.bk); if (!h || q.length !== h.n) return null; try { return { t: h.bk, v: h.v, g: ACCT.g, d: JSON.parse(q.map(p => p.s).join('')), net: 1 } } catch { return null } }).filter(Boolean);
}

/* ---------- 되돌리기 ---------- */
const val = (b, k) => { try { return JSON.parse(b.d['tt-' + k]) } catch { return null } }, SLOTK = [...PERCH.filter(k => k !== 'home'), 'wear'];
const bkTown = b => { const t = readTown(val(b, 'town')), my = val(b, 'mych'); return Object.fromEntries(Object.entries(t).filter(([k, c]) => (Array.isArray(my) && my.includes(k)) || (ACCT && c.o === ACCT.g))) };
// 사본에 있는 캐릭터: [번호, 기록이 있는 자리]. 로그인하지 않은 기기의 원래 캐릭터들은 한 자리를 같이 쓴다
function bkWho(b) { const l = [...new Set(Object.keys(b.d).map(k => k.match(/^tt-@(\d|k[a-z0-9]{6,12}):/)?.[1]).filter(Boolean))].map(c => /^\d$/.test(c) ? +c : c).filter(c => ACCT || typeof c === 'string').map(c => [c, `@${c}:`]); if (!ACCT && SLOTK.some(k => b.d['tt-' + k])) l.unshift([0, '']); const tw = bkTown(b); return l.filter(([c]) => typeof c !== 'string' || tw[c] || TOWN[c]) }
function bkHome(b) { if (!ACCT) return readRoom(val(b, 'home')); let r = null; for (const q of Object.values(val(b, 'fhs') || {})) { const L = q?.L && readRoom(q.L); if (L && (!r || q.t > r.t)) r = { t: q.t, L } } return r?.L || null }
const bkPics = b => Object.keys(b.d).filter(k => PICS.some(p => k.endsWith(':' + p) || k === 'tt-' + p));
function backCh(b, c, s) {
  const rst = raw(s + 'rst') || 0;
  if (typeof c === 'string' && !TOWN[c]) { const q = { ...bkTown(b)[c] }; q.o = ACCT?.g || N.uid || q.o; if (q.h && q.h !== 'home' && liveIn(q.h).length) q.h = ''; TOWN[c] = q; if (!MY.includes(c)) MY.push(c); PEND[c] = 1; keepTown() }
  if (typeof c === 'number' && HIDE.includes(c)) { HIDE = HIDE.filter(n => n !== c); rawSave('hide', HIDE); if (ACCT) syncMark('acc') } for (const k of [...SLOTK, ...(!ACCT && s ? ['home'] : [])]) { const v = val(b, s + k); rawSave(s + k, v) } if (rst || raw(s + 'rst')) rawSave(s + 'rst', Math.max(Math.round(nowS()), rst + 1)); /* 처음부터 다시 한 적이 있으면, 되돌린 기록이 다른 기기에서도 이긴다 */ if (ACCT) syncMark(String(c));
}
function backHome(b) {
  const L = bkHome(b); if (L) { if (!ACCT) rawSave('home', L); else { const own = myCard().slice(2); FHS[own] = { t: Math.max(Math.round(nowS()), ...Object.values(FHS).map(q => Math.floor(q.t || 0) + 1)), L }; FHP = 1; rawSave('fhs', FHS); rawSave('fhp', 1) } }
  const hl = val(b, 'hl') || {}; for (const k in hl) { const q = hl[k]?.L && readRoom(hl[k].L), by = liveIn(k).find(isMine); if (q && by) { HL[k] = { by, L: q }; HPEND[k] = by } } rawSave('hl', HL); rawSave('hlp', HPEND);
}
async function bkBack(kind, c, s) {
  const b = cur; bkView('되돌리고 있어요'); try { await bkPut({ ...bkTake(1), undo: 1 }) } catch { } // 잘못 되돌렸을 때를 위해 지금 것도 남긴다
  if (kind === 'ch') backCh(b, c, s); if (kind === 'home') backHome(b); if (kind === 'pics') for (const k of bkPics(b)) try { localStorage.setItem(k, b.d[k]) } catch { }
  saveOff = 1; if (ACCT) { await Promise.race([syncUp().then(() => townPush()), new Promise(ok => setTimeout(ok, 5000))]).catch(() => { }) } if (N.on) drop(); sessionStorage.removeItem('go'); location.reload();
}

/* ---------- 부모님 설정 화면 ---------- */
let list = [], cur = null, sure = ''; const when = t => new Date(t).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const bkPart = (msg = '') => { const k = raw('baks', {}); return `<section><h3>기록 백업</h3><div class="ptrow"><button data-bk="list">백업 보기</button><button data-bk="file">파일로 저장</button><label class="bkf">파일에서 불러오기<input type="file" accept=".json,application/json"></label></div><p role="status">${msg ? msg + '<br>' : ''}별, 선물, 꾸민 집을 하루에 한 번 저절로 베껴 둬요. ${ACCT ? k.up ? `구글 계정에는 ${when(k.up)}에 올렸어요.` : '구글 계정에도 곧 올려요.' : '로그인하면 구글 계정에도 올려요.'}</p></section>` };
function bkList(msg = '') { cur = null; panel('기록 백업', `<div class="ptset"><section><h3>언제로 되돌릴까요?</h3><p role="status">${msg || '날짜를 누르면 무엇이 있는지 보여요. 아직 아무것도 바뀌지 않아요.'}</p><div class="bkl">${list.map((b, i) => `<button data-bk="see" data-v="${i}">${when(b.t)}<small>${b.re ? '처음부터 다시 하기 바로 전' : b.undo ? '되돌리기 바로 전' : b.net ? '구글 계정' : '이 기기'}</small></button>`).join('')}</div><div class="ptrow"><button data-bk="par" data-back hidden></button></div></section></div>`, 'par') }
async function bkOpen() { list = []; bkList('찾고 있어요'); const g = ACCT?.g || null, a = await bkDo('readonly', s => s.getAll()).catch(() => []); let er = ''; list = a.filter(b => (b.g || null) === g); try { list.push(...await bkServer()) } catch { er = '구글 계정의 백업은 지금 볼 수 없어요. 인터넷을 확인해 주세요.' } list.sort((x, y) => y.t - x.t); if (ptParent() && !cur) bkList(list.length ? er : er || '아직 백업이 없어요. 내일 다시 보세요.') }
function bkView(msg = '') {
  const b = cur, tw = bkTown(b), row = (id, pic, name, text) => `<div class="bkr">${pic}<span><b>${name}</b>${text}</span><button data-bk="back" data-v="${id}"${sure === id ? ' class="ok"' : ''}>${sure === id ? '정말 되돌리기' : '되돌리기'}</button></div>`, h = bkHome(b), p = bkPics(b).length;
  const l = bkWho(b).map(([c, s]) => { const gone = typeof c === 'string' && !TOWN[c]; return row(`ch|${c}|${s}`, gone ? '' : `<img alt="" src="${faceFor(c, wearFor(c))}">`, !ACCT && c === 0 ? '원래 캐릭터들' : gone ? tw[c].nm : whoIs(c), gone ? `지운 캐릭터, 별 ${+val(b, s + 'stars') || 0}개` : `지금 별 ${raw(s + 'stars', 0)}개, 그때 ${+val(b, s + 'stars') || 0}개`) });
  panel('기록 백업', `<div class="ptset"><section><h3>${when(b.t)}</h3><p role="status">${msg || '되돌리면 그때의 별, 선물, 옷으로 바뀌어요. 지금 기록도 백업해 두니 다시 돌아올 수 있어요.'}</p>${msg ? '' : l.join('') + (h ? row('home', '', '꾸민 집', `가구 ${h.items?.length || 0}개`) : '') + (p ? row('pics', '', '그림과 사진', '이 기기에 있던 것') : '') + '<div class="ptrow"><button data-bk="list" data-back hidden></button></div>'}</section></div>`, 'par');
}
async function bkFile() { // 아이폰 홈 화면 앱은 내려받기가 안 될 수 있어 공유 창을 먼저 쓴다
  const b = bkTake(1), name = `아준이네마을-백업-${dayOf(b.t)}.json`, f = new File([JSON.stringify({ ajun: 1, ...b })], name, { type: 'application/json' }); if (/iP(hone|ad|od)|Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }) } catch (e) { if (e?.name === 'AbortError') return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function bkRead(f) {
  try { const b = JSON.parse(await f.text()); if (b.ajun !== 1 || !Number.isFinite(b.t) || typeof b.d !== 'object') throw 0; b.d = Object.fromEntries(Object.entries(b.d).filter(([k, v]) => k.startsWith('tt-') && typeof v === 'string')); if ((b.g || null) !== (ACCT?.g || null)) return ptPanel('', b.g ? '이 파일은 다른 구글 계정의 기록이에요. 그 계정으로 로그인한 다음 불러와 주세요.' : '이 파일은 로그인하지 않고 놀던 기록이에요.'); cur = b; sure = ''; bkView() } catch { ptPanel('', '이 파일은 읽을 수 없어요. "파일로 저장"으로 만든 파일을 골라 주세요.') }
}
$('pbody').addEventListener('change', e => { if (e.target.closest('.bkf') && e.target.files[0]) bkRead(e.target.files[0]) });
$('pbody').addEventListener('click', e => {
  const q = e.target.closest('[data-bk]'), k = q?.dataset.bk; if (!k) return; snd.tap(); if (k === 'list') return void bkOpen(); if (k === 'file') return void bkFile(); if (k === 'par') return ptPanel(); if (k === 'see') { cur = list[+q.dataset.v]; sure = ''; return bkView() }
  if (k === 'back') { const id = q.dataset.v; if (sure !== id) { sure = id; return bkView() } const [a, c, s] = id.split('|'); bkBack(a, /^\d$/.test(c) ? +c : c, s) }
});
share({ bkPart });
})();
