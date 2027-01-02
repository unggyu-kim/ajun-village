// 구글 계정에 기록 쌓기: 로그인한 기기는 캐릭터마다 별, 레벨, 장비, 옷을 계정에 저장한다. 그림과 사진은 기기에만 남는다
// 게임은 전처럼 익명 접속을 쓰고, 구글 로그인은 "이 기기는 이 계정 것"이라고 한 번 이어 주는 데만 쓴다(그래서 아이폰과 아이패드가 함께 들어와도 섞이지 않는다)
(() => {
share({ syncMark, saved, netUp, acctPull, syncUp, goAs, choose, openAcct, devWatch, acctInit });
const SY = raw('sync', {}), CHG = new Set(), ACK = ['home', 'hide', 'fno']; // SY[캐릭터] = { r: 서버 판 번호, d: 아직 못 올린 변경 }
let syncT = 0, syncOn = 0, syncMsg = '', devOn = 0;
const syncKeep = () => rawSave('sync', SY), lsKeys = p => { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('tt-' + p)) l.push(k.slice(3)) } return l };
const blobOf = c => c === 'acc' ? Object.fromEntries(ACK.map(k => [k, raw(k)]).filter(q => q[1] != null)) : Object.fromEntries([...PERCH, 'wear'].sort().map(k => [k, raw(`@${c}:${k}`)]).filter(q => q[1] != null));
// rst: 캐릭터를 처음부터 다시 시작한 시각(reset.js). 더 나중에 다시 시작한 쪽이 통째로 이긴다. 그래서 옛 기록이 남은 기기가 별을 되살리지 못한다
const rstOf = c => raw(`@${c}:rst`) || 0;
function setBlob(c, d) { const was = JSON.stringify(blobOf(c)), all = c !== 'acc' && (d.rst || 0) > rstOf(c); for (const k of c === 'acc' ? ACK : [...PERCH, 'wear']) if (Object.hasOwn(d, k) || (all && k !== 'home')) rawSave(c === 'acc' ? k : `@${c}:${k}`, d[k]); if (JSON.stringify(blobOf(c)) !== was) { CHG.add(c); return true } }
function syncMark(c, ms = 4000) { (SY[c] ??= { r: 0 }).d = (SY[c].d || 0) + 1; syncKeep(); clearTimeout(syncT); syncT = setTimeout(syncUp, ms) }
// 무언가 저장될 때마다 불린다(lib.js의 save)
function saved(k, q) { if (/^weark/.test(k) && TOWN[k.slice(4)]) { const id = k.slice(4), w = wearCode({ ...WEAR0, ...raw(q) }); if (TOWN[id].w !== w) { TOWN[id].w = w; PEND[id] = 1; keepTown(); townLater(4000) } } if (!ACCT || PICS.includes(k)) return; const m = q.match(/^@([^:]+):/); if (m) syncMark(m[1]); else if (ACK.includes(k)) syncMark('acc') }
// 두 기기에서 따로 논 기록 합치기: 수는 큰 쪽, 모은 것은 모두
function mix(a, b) {
  if (a == null) return b; if (b == null) return a; if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b); if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b.filter(x => !a.includes(x))]; if (typeof a === 'object' && typeof b === 'object') { const o = { ...a }; for (const k in b) o[k] = mix(a[k], b[k]); return o } return a;
}
function merge(a, b) { if ((a.rst || 0) !== (b.rst || 0)) return (a.rst || 0) > (b.rst || 0) ? a : b; const o = { ...a, ...Object.fromEntries(Object.entries(b).filter(([k]) => !(k in a))) }; for (const k of ['stars', 'own', 'food', 'num', 'sea', 'stack', 'built', 'toys', 'garden', 'nt', 'mail', 'raid', 'pay', 'camp']) o[k] = mix(a[k], b[k]) ?? o[k]; for (const k in o) if (o[k] == null) delete o[k]; if (a.hero && b.hero) { const up = a.hero.lv * 1e5 + a.hero.xp >= b.hero.lv * 1e5 + b.hero.xp; o.hero = { ...mix(a.hero, b.hero), lv: (up ? a : b).hero.lv, xp: (up ? a : b).hero.xp, on: (up ? a : b).hero.on } } if (a.cls && b.cls) o.cls = (b.cls.t || 0) > (a.cls.t || 0) ? b.cls : a.cls; if (a.study && b.study) o.study = stMix(a.study, b.study); if (a.opn && b.opn) o.opn = a.opn.t === b.opn.t ? mix(a.opn, b.opn) : a.opn.t > b.opn.t ? a.opn : b.opn; if (a.nt && b.nt && a.nt.d !== b.nt.d) { const n = a.nt.d > b.nt.d ? a.nt : b.nt; o.nt.d = n.d; o.nt.dug = n.dug } if (a.nt && b.nt && o.nt.nw) { const got = (q, k) => (k[0] === 's' ? q.sea?.fish : k[0] === 't' ? q.sea?.tre : k[0] === 'b' ? q.nt.bug : q.nt.fos)?.[k.slice(1)]; o.nt.nw = o.nt.nw.filter(k => [a, b].every(q => !got(q, k) || q.nt.nw?.includes(k))) } /* 한쪽에서 박물관에 전시했으면 전시한 것으로 */ if (a.toys && b.toys) o.toys.d = a.toys.d > b.toys.d ? a.toys.d : b.toys.d; if (a.pet && b.pet) o.pet = (b.pet.lv || 0) > (a.pet.lv || 0) ? b.pet : a.pet; return o }
const saveRef = () => N.db.ref('save/' + ACCT.g + '/c'), isNo = e => /permission/i.test(e?.code || e?.message);
async function netUp() { netUp.p ??= connect().catch(e => { netUp.p = null; throw e }); return netUp.p }
function take(c, v) { let d; try { d = JSON.parse(v.d) } catch { return } const s = SY[c] ??= { r: 0 }; if (v.r === s.r) return; if (c !== 'acc' && rstOf(c) > (d.rst || 0)) { s.r = v.r; s.d = (s.d || 0) + 1; return } /* 서버에 있는 것이 다시 시작하기 전의 기록이다: 이 기기 것을 다시 올린다 */ if (s.d) { setBlob(c, merge(blobOf(c), d)); s.r = v.r; s.d++ } else { setBlob(c, d); s.r = v.r } }
async function acctPull() { if (!ACCT) return; await netUp(); const all = (await slow(saveRef().orderByKey().endAt('kzzzzy\uf8ff').once('value'))).val() || {}; for (const c in all) if (c === 'acc' || /^\d$/.test(c) || CID.test(c)) take(c, all[c]); for (const c of ['acc', ...new Set(lsKeys('@').map(k => k.slice(1).split(':')[0]))]) if (!all[c] && Object.keys(blobOf(c)).length) { SY[c] = { r: 0, d: 1 } } syncKeep(); acctPull.ok = 1; bkPull(); live(); cardSync(); fhIn(); if (Object.values(SY).some(s => s.d)) syncSoon() }
const syncSoon = () => { clearTimeout(syncT); syncT = setTimeout(syncUp, 800) };
async function syncUp() {
  if (!ACCT || syncOn || !Object.values(SY).some(s => s.d)) return; syncOn = 1; let bad = '';
  try {
    if (!acctPull.ok) await acctPull(); const TS = firebase.database.ServerValue.TIMESTAMP;
    for (const c of Object.keys(SY)) for (let i = 0; i < 3 && SY[c].d; i++) {
      const s = SY[c], n = s.d, r = s.r + 1; try { await slow(saveRef().child(c).set({ r, d: JSON.stringify(blobOf(c)), t: TS })); s.r = r; if (s.d === n) s.d = 0; syncKeep() }
      catch (e) { if (!isNo(e)) throw e; const v = (await slow(saveRef().child(c).once('value'))).val(); if (!v || v.r === s.r) throw e; take(c, v); syncKeep(); live() } // 다른 기기가 먼저 저장했다: 합쳐서 다시
    }
  } catch (e) { bad = isNo(e) ? 'no' : 'net'; console.warn('sync', e?.code || e?.message) }
  syncOn = 0; syncMsg = bad; if (bad || Object.values(SY).some(s => s.d)) { clearTimeout(syncT); syncT = setTimeout(syncUp, bad ? 30000 : 1500) } acctBtn();
}
// 노는 중에 다른 기기의 기록이 들어오면 별과 레벨을 바로 맞춘다
const RST0 = raw(LOADED + 'rst') || 0;
function live() { const c = String(N.me ?? 0); if (!started || !CHG.has(c) || `@${c}:` !== LOADED || saveOff) return; CHG.delete(c); if (rstOf(c) !== RST0) return goAs(N.me); /* 다른 기기에서 처음부터 다시 시작했거나 되돌렸다: 새로 열어야 옛 기록을 다시 저장하지 않는다 */ for (const k of ['stars', 'own', 'food', 'num', 'sea', 'stack', 'built', 'toys', 'garden', 'nt', 'mail', 'pay', 'camp']) { const v = load(k, null); if (v != null) S[k] = typeof v === 'object' && !Array.isArray(v) ? { ...S[k], ...v } : v } S.hero = { ...S.hero, ...load('hero', {}) }; S.opn = opFit(load('opn', S.opn)); S.study = load('study', S.study); clLive(); $('stars').textContent = S.stars; lvShow() }
document.addEventListener('visibilitychange', () => { if (!ACCT) return; if (document.hidden) { syncUp(); live.at = Date.now() } else if (Date.now() - (live.at || 0) > 20000) acctPull().catch(() => { }) });
addEventListener('online', () => ACCT && syncUp());

/* ---------- 캐릭터 바꾸기: 기록 자리가 다르면 새로 열어서 그 캐릭터의 마을을 보여 준다 ---------- */
function goAs(id, first) { rawSave('me', id); saveOff = 1; if (!first) sessionStorage.setItem('go', '1'); if (N.on) drop(); $('wipe').classList.add('on'); setTimeout(() => location.reload(), 420) }
async function choose(id) {
  if (choose.on) return; choose.on = 1; snd.tap(); if (ACCT && !started) { $('intro').classList.add('wait'); await Promise.race([acctPull(), new Promise(ok => setTimeout(ok, 4000))]).catch(() => { }); $('intro').classList.remove('wait') }
  choose.on = 0; if (slotOf(id) !== LOADED || (CHG.has(String(id)) && !started)) return goAs(id); setWho(id); if (!started) begin(); else { snd.star(); say(ME().name + '!'); N.last = {}; resSync(); signs(); hud(); if (!$('panel').hidden) showRoom() }
}

/* ---------- 로그인 ---------- */
const GERR = { 'auth/operation-not-allowed': '아직 Firebase에서 구글 로그인을 켜지 않았어요.', 'auth/configuration-not-found': '아직 Firebase에서 구글 로그인을 켜지 않았어요.', 'auth/unauthorized-domain': 'Firebase의 승인된 도메인에 이 주소를 넣어야 해요.', 'auth/popup-closed-by-user': '로그인 창이 닫혔어요. 다시 눌러 주세요.', 'auth/cancelled-popup-request': '로그인 창이 닫혔어요. 다시 눌러 주세요.', 'auth/network-request-failed': '인터넷 연결을 확인해 주세요.', rules: 'Firebase에 새 규칙을 먼저 넣어야 해요.', net: '연결이 잘 안 돼요. 잠시 뒤에 다시 해 주세요.' };
let G2 = null, nonce = '';
const loginUrl = () => `${location.origin + location.pathname.replace(/[^/]*$/, '')}login.html#${N.uid}.${nonce}`, inApp = () => navigator.standalone || matchMedia('(display-mode:standalone)').matches;
function acctView(msg = '', ready = 0) {
  if (ACCT) return panel('기록 저장', `<div class="famask"><div class="cloud">${ico('cloud')}</div><p class="note big">${syncMsg ? '기기에 저장했어요. 인터넷이 되면 계정에 올릴게요.' : '구글 계정에 쌓이고 있어요'}</p><p class="note">${ACCT.e || ''}<br>별, 레벨, 장비, 옷, 꾸민 집이 저장돼요. 그림과 사진은 이 기기에만 있어요.</p><p class="note" role="status">${msg}</p><div class="netrow"><button data-acct="out">로그아웃</button></div></div>`, 'fam acct');
  panel('로그인', `<div class="famask"><div class="cloud">${ico('cloud')}</div><p class="note big">부모님이 처음 한 번만 로그인해 주세요</p><p class="note">별과 선물이 구글 계정에 캐릭터마다 따로 쌓여서, 다른 기기에서도 이어서 놀 수 있어요.</p><p class="note" role="status">${msg || (ready ? '&nbsp;' : '준비하고 있어요')}</p><div class="netrow"><button data-acct="in" class="ok" ${ready ? '' : 'disabled'}>구글로 로그인</button><button data-acct="link" ${ready ? '' : 'disabled'}>로그인이 안 되면</button>${msg && !started && needLogin() ? '<button data-acct="guest">오늘은 로그인 없이 놀기</button>' : ''}</div></div>`, 'fam acct');
}
// 로그인 창은 누르자마자 열어야 막히지 않으므로, 접속과 확인은 미리 해 둔다. 잘못되면 이유(pass, net, rules)를 돌려준다
function loginPrep() {
  return loginPrep.p ??= (async () => {
    try { await slow(netUp()); await slow(N.db.ref(`rooms/${CH[0]}/meta`).once('value')) } catch (e) { return isNo(e) ? 'pass' : 'net' }
    const n = Array.from(crypto.getRandomValues(new Uint8Array(24)), x => (x % 36).toString(36)).join('');
    try { await slow(N.db.ref('ask/' + N.uid).set(n)); G2 ??= firebase.initializeApp(FB, 'g'); await G2.auth().setPersistence('none').catch(() => { }) } catch (e) { return isNo(e) ? 'rules' : 'net' }
    devWatch(); nonce = n; return ''
  })().then(r => { if (r) loginPrep.p = null; return r });
}
async function openAcct(msg = '') {
  acctView(msg); if (ACCT) return; const er = await loginPrep(); if (er === 'pass') { N.locked = 1; askPass.next = openAcct; return askPass('로그인하려면 먼저 마을 비밀번호를 넣어 주세요.') } if (er) return acctView(GERR[er]);
  if (!$('panel').hidden && $('panel').className === 'fam acct' && !ACCT) acctView(msg, 1);
}
const hideMail = m => m ? m.replace(/^(.{1,2})[^@]*/, '$1***').slice(0, 60) : '';
async function gLogin() {
  const pv = new firebase.auth.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' }); let c; try { c = await G2.auth().signInWithPopup(pv) } catch (e) { console.warn('google', e?.code); if (/popup-blocked|not-supported|internal|web-storage/.test(e?.code || '')) return openLink(); return acctView(GERR[e?.code] || GERR.net, 1) }
  acctView('이 기기를 계정에 이어 주고 있어요'); try { await slow(G2.database().ref('dev/' + N.uid).set({ g: c.user.uid, k: nonce, e: hideMail(c.user.email) })) } catch (e) { acctView(isNo(e) ? GERR.rules : GERR.net, 1) } G2.auth().signOut().catch(() => { });
}
function openLink() { const u = loginUrl(), br = /Android/.test(navigator.userAgent) ? '인터넷 브라우저' : 'Safari'; panel('다른 화면에서 로그인하기', `<div class="famask"><p class="note big">${br}에서 로그인한 뒤 여기로 돌아오세요</p><p class="note">아래 단추로 열리지 않으면 주소를 복사해서 ${br}에 붙여넣어 주세요. 이 주소는 이 기기 전용이니 다른 사람에게 보내지 마세요.</p><div class="netrow"><a class="linkb ok" href="${(inApp() && /iP(hone|ad|od)/.test(navigator.userAgent) ? 'x-safari-' : '') + u}" target="_blank" rel="noopener">로그인 화면 열기</a><button data-acct="copy">주소 복사하기</button>${!started && needLogin() ? '<button data-acct="guest">오늘은 로그인 없이 놀기</button>' : ''}</div><p class="note" role="status">로그인이 끝나면 이 화면이 저절로 바뀌어요.</p></div>`, 'fam acct') }
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'), a = b?.dataset.acct; if (!a) return; snd.tap(); if (a === 'in') return gLogin(); if (a === 'link') openLink(); if (a === 'out') logout(); if (a === 'guest') { GUEST = true; sessionStorage.setItem('guest', '1'); closePanel(true); acctInit(); introWho(); return } if (a === 'mine') moveIn(b.dataset.n === '' ? null : /^\d$/.test(b.dataset.n) ? +b.dataset.n : b.dataset.n);
  if (a === 'copy') { const t = loginUrl(); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => b.textContent = '복사했어요!').catch(() => { const i = document.createElement('textarea'); i.value = t; i.readOnly = true; i.className = 'invite'; b.closest('.netrow').after(i); i.select(); b.textContent = '아래 글을 길게 눌러 복사하세요' }) }
});
function devWatch() { if (devOn) return; devOn = 1; N.db.ref('dev/' + N.uid).on('value', s => { const v = s.val(); if (v?.g && (!ACCT || ACCT.stale)) linked(v); else if (!v && ACCT) { ACCT.stale = 1; acctBtn() } }, () => { devOn = 0 }) }
const OLDK = [...PERCH, 'wear', 'wear1', 'wear2', 'wear3', 'wear4', 'wear5', 'wear6'], oldSum = () => JSON.stringify([raw('stars', 0), raw('hero')?.lv, raw('hero')?.xp]);
async function linked(v) { // 계정이 이어졌다: 계정 기록을 받고, 기기에 있던 기록은 누구 것인지 물어서 옮긴다
  const again = raw('acct')?.g === v.g; N.db.ref('ask/' + N.uid).remove().catch(() => { }); if (!again) { for (const k in SY) delete SY[k]; FHS = {}; FHP = 0; fhKeep() } ACCT = { g: v.g, e: String(v.e || '').replace(/[<>&"]/g, '') }; rawSave('acct', ACCT); syncKeep(); for (const k of MY) { TOWN[k].o = v.g; PEND[k] = 1 } for (const k in TOWN) if (TOWN[k].o === v.g && !MY.includes(k)) MY.push(k); keepTown(); townLater(200);
  const h0 = raw('home'); if (!again) rawSave('home', null); try { await acctPull() } catch (e) { console.warn('pull', e?.code || e?.message) } if (!again && raw('home') == null && h0) { rawSave('home', h0); syncMark('acc') }
  if (raw('mig') === v.g + oldSum() || (!raw('stars', 0) && !(raw('hero')?.lv > 1))) return done1();
  panel('기록 옮기기', `<div class="famask"><p class="note big">이 기기에 모은 별 ${raw('stars', 0)}개는 누구 거예요?</p><p class="note">고른 캐릭터의 계정 기록에 합쳐요.</p><div class="opts faces">${[...[0, 1, 2, 3, 4, 5, 6].filter(i => !HIDE.includes(i)), ...MY].map(n => `<button data-acct="mine" data-n="${n}"><img alt="" src="${faceFor(n, wearFor(n))}"><span>${whoIs(n)}</span></button>`).join('')}<button data-acct="mine" data-n=""><span>옮기지 않기</span></button></div></div>`, 'fam acct move');
}
function moveIn(n) { const old = {}; for (const k of PERCH) if (raw(k) != null) old[k] = raw(k); if (n !== null) { picsTo(n); setBlob(String(n), merge(blobOf(String(n)), old)); syncMark(String(n)) } rawSave('mig', ACCT.g + oldSum()); done1() }
async function done1() { for (let i = 0; i < 7; i++) { const w = raw(i ? 'wear' + i : 'wear'); if (w && raw(`@${i}:wear`) == null) { rawSave(`@${i}:wear`, w); syncMark(String(i)) } } acctView('기록을 올리고 있어요'); if (syncOn) await new Promise(ok => setTimeout(ok, 1500)); await syncUp(); saveOff = 1; acctView('다 됐어요! 게임을 다시 열게요'); if (N.on) drop(); setTimeout(() => location.reload(), 1400) }
async function logout() {
  acctView('기록을 마저 올리고 있어요'); await syncUp(); if (FHP || Object.keys(BPEND).length) await townPush(); if (FHP || Object.values(SY).some(s => s.d)) return acctView('아직 올리지 못한 기록이 있어요. 인터넷을 확인하고 다시 눌러 주세요.'); saveOff = 1; try { await slow(N.db.ref('dev/' + N.uid).remove()) } catch { saveOff = 0; return acctView(GERR.net) }
  for (const k of lsKeys('@')) if (!PICS.includes(k.split(':')[1])) rawSave(k, null); // 그림과 사진은 이 기기에만 있으므로 남겨 둔다
  for (const k of ['acct', 'sync', 'mych', 'chp', 'me', 'cards', 'fno', 'fhs', 'fhp', 'bh', 'bhp', 'baks', 'give']) rawSave(k, null); sessionStorage.removeItem('guest'); location.reload();
}
function acctBtn() { const b = $('b-acct'); b.innerHTML = ico('cloud') + `<span>${!ACCT ? '구글로 기록 저장' : ACCT.stale ? '다시 로그인' : syncMsg ? '인터넷 기다리는 중' : '기록 저장 중'}</span>` }
$('b-acct').onclick = () => { snd.tap(); if (ACCT?.stale) { const a = ACCT; ACCT = null; openAcct(`${a.e || ''} 계정으로 다시 로그인해 주세요.`).then(() => { }) } else openAcct() }; $('b-login').onclick = () => { snd.tap(); nonce ? gLogin() : openAcct() }; $('b-nolog').onclick = () => { snd.tap(); nonce ? openLink() : openAcct() }; $('b-new').onclick = () => { snd.tap(); openEdit() }; $('b-fam').onclick = () => { snd.tap(); openFam() };
function acctInit() { acctBtn(); $('introrow').hidden = needLogin(); if (needLogin()) loginPrep(); if (ACCT || MY.length || Object.keys(PEND).length) netUp().then(() => { townUp(); if (ACCT) { devWatch(); return acctPull().then(() => { if (!started && !pickList().length) introWho() }) } }).catch(e => console.warn('acct', e?.code || e?.message)) }
share({ SY, lsKeys, isNo, blobOf, setBlob, merge });
})();
