// 친구 접속: 들어오면 바로 같은 마을에서 만난다. 사진은 보내지 않는다. 음성은 voice.js, 글 채팅은 msg.js
(() => {
share({ tapNet, showRoom, connect, askPass, passFree, drop, remote, publish, netStep, closeBar, guestMove, callRace, setWho, introWho, autoNet });
const FB = { apiKey: 'AIzaSyBClgpQfB-t2T174mFwMI5mmcxL0lzqWWc', authDomain: 'ajun-village.firebaseapp.com', databaseURL: 'https://ajun-village-default-rtdb.asia-southeast1.firebasedatabase.app', projectId: 'ajun-village', appId: '1:859568269562:web:94a282a482de8ca6850143' };
Object.assign(IC, { net: '<circle cx="16" cy="16" r="8" fill="#ff9a3d"/><path d="M3 41q0-15 13-15t13 15z" fill="#ff9a3d"/><circle cx="33" cy="18" r="7" fill="#3f9df5"/><path d="M22 41q0-13 11-13t12 13z" fill="#3f9df5"/>', jump: '<path d="M24 6l12 14h-7v11H19V20h-7z" fill="#5ccf76"/><path d="M9 40h30" stroke="#5ccf76" stroke-width="5"/>' });
const NAMES = [['아준', '아준아'], ['해찬이', '해찬아'], ['주우', '주우야'], ['엄마', '엄마'], ['아빠', '아빠'], ['이모', '이모'], ['미미', '미미']], NWEAR = [WEAR0, { hat: 'cap', top: 'star', pants: 'short', shoes: 'blue', acc: 'none', hair: 'black' }, { hat: 'none', top: 'dino', pants: 'jean', shoes: 'boots', acc: 'glasses', hair: 'brown' }, { ...WEAR0, top: 'dots', pants: 'red', hair: 'brown' }, { ...WEAR0, top: 'hoodie', acc: 'glasses', hair: 'black' }, { ...WEAR0, top: 'star', pants: 'white', shoes: 'blue', hair: 'black' }, { ...WEAR0, top: 'hoodie', pants: 'gray', shoes: 'black', acc: 'glasses', hair: 'gray' }];
const nmOf = d => { const n = d ? whoIs(d.n) : '친구'; return n.replace('아준', '아\u2060준') }; // 다른 친구 이름은 내 이름으로 바뀌지 않게
const CH = ['kidoma', 'kidomb', 'kidomc', 'kidomd'], FULL = 10; // 마을 채널: 열 명이 차면 다음 마을로
const N = { on: 0, uid: null, code: null, solo: load('solo', 0), me: load('me', null), R: {}, off: 0, last: {}, t: 0 };
const ME = () => ({ name: whoIs(N.me ?? 0), call: callOf(N.me ?? 0) }), nowS = () => Date.now() + N.off, myFace = () => faceFor(N.me || 0, S.wear);
const JOSA = { 가: '이', 는: '은', 를: '을', 야: '이야', 랑: '이랑', 와: '과' }, mine = t => { if (!N.me) return t; const { name, call } = ME(), b = hasB(name); return t.replace(/아준이(?!네)(가(?=\s)|는|를|야|랑|와)?/g, (m, p) => name + (p ? b ? JOSA[p] : p : '')).replace(/아준아/g, call) };
const SL = ['hat', 'top', 'pants', 'shoes', 'acc', 'hair'], wearCode = w => SL.map(s => Object.keys(SLOTS[s][1]).indexOf(w[s])).join('.'), wearOf = c => Object.fromEntries(SL.map((s, i) => { const k = Object.keys(SLOTS[s][1]); return [s, k[+c.split('.')[i]] ?? k[0]] }));
const RKS = [null, () => makeCar(), () => makeTruck(), () => makeAmb(), () => makePlane(), () => makeBrachio(), () => makeUfo(), () => makePolice(), s => { const p = decodeCar(s); return makeMyCar(p) }, () => makeCar('#3f9df5'), s => makeBrachio(...PC[s % 4]), () => makeCar('#ffd93b'), () => makeBoat(), () => bakeRide(rexRide())]; // 13: 티라노. s는 으르렁한 횟수
const encCar = c => ['body', 'wheel', 'deco'].reduce((a, k) => a * 4 + Object.keys(CP[k]).indexOf(c[k]), 0) * 8 + (c.color || 0), decodeCar = n => { const q = n >> 3, k = (o, i) => Object.keys(CP[o])[i & 3]; return { body: k('body', q >> 4), wheel: k('wheel', q >> 2), deco: k('deco', q), color: n & 7 } };
function rideCode(o) { if (!o || o.kind === 'guest') return [0, 0]; if (o.net) return o.net; if (o === V.car) return [1, 0]; if (o === V.truck) return [2, 0]; if (o === V.amb) return [3, 0]; if (o.ufo) return [6, 0]; if (o.kind === 'plane') return [4, 0]; if (o.kind === 'dino') return [5, 0]; if (o.kind === 'rex') return [13, o.n || 1]; if (o === V.mine) return [8, encCar(S.mycar)]; if (o.kind === 'pet') return [10, S.pet.c]; if (o.siren) return [7, 0]; if (o.kind === 'art') return [11, 0]; if (o.kind === 'boat') return [12, 0]; return [9, 0] }

/* ---------- 화면: 누구인지, 비밀번호, 방 ---------- */
const PIC = [['공룡', () => faceOf('dino')], ['티라노', () => faceOf('rex')], ['로봇', () => faceOf('robot')], ['자동차', () => faceOf('car')], ['소방차', () => faceOf('truck')], ['비행기', () => thumb('bp', () => makePlane().g)], ['사과', () => foodPic('apple')], ['바나나', () => foodPic('banana')], ['딸기', () => foodPic('berry')], ['당근', () => foodPic('carrot')], ['물고기', () => foodPic('fish')], ['버섯', () => foodPic('mushroom')], ['케이크', () => dishPic('cake')], ['풍선', () => thumb('fballoon', () => makeFurn('balloon', FCOL[0]))], ['곰', () => thumb('fteddy', () => makeFurn('teddy', FCOL[7]))], ['로켓', () => thumb('frocket', () => makeFurn('rocket', FCOL[0]))]];
function openNet() { snd.tap(); if (N.me === null) return askWho(); if (N.locked && !N.solo) return askPass(); showRoom(); if (!N.on && !N.solo) enterTown() }
function askWho() { panel('나는 누구?', `<div class="cards who5">${pickList().map((n, i) => `<button data-who="${n}" style="background:${['#ffe2bd', '#cfe6ff', '#fff0b8', '#ffd9e8', '#d6f3cf', '#e6dcff', '#ffe0f0'][i % 7]}"><img alt="" src="${faceFor(n, wearFor(n))}"><b>${whoIs(n)}</b></button>`).join('')}</div>`, 'net'); say('나는 누구일까?') }
function showRoom() { const l = Object.values(N.R); panel('마을 친구들', `<div class="room"><div class="mem"><img alt="" src="${myFace()}"><b>${ME().name}</b></div>${l.map(r => `<div class="mem"><img alt="" src="${remoteFace(r)}"><b>${nmOf(r.d)}</b>${vcMark(r.id)}</div>`).join('')}</div><p class="note big">${N.solo ? '혼자 놀기 중이에요' : !N.on ? '친구 마을에 연결하는 중이에요' : l.length ? '' : '지금은 나 혼자 있어요. 친구가 들어오면 바로 만나요!'}</p><p class="note">${vcNote()}</p><div class="netrow">${l.length ? `<button data-race="1">${ico('race')} 경주하기</button>` : ''}<button data-net="copy">친구 초대하기</button><button data-net="who">캐릭터 바꾸기</button><button data-net="fam"${famAsk().length ? ' class="ok"' : ''}>${famAsk().length ? '가족 초대가 왔어요' : '우리 가족'}</button><button data-net="acct">${ACCT ? '기록 저장 중' : '구글로 기록 저장'}</button><button data-net="solo">${N.solo ? '친구랑 놀기' : '혼자 놀기'}</button>${N.on ? `<button data-voice="1">${VC.want ? '음성 대화 끄기' : '음성 대화 켜기'}</button>` : ''}</div>`, 'net') }
const inviteText = () => `아준이네 마을에서 같이 놀자!\n${location.origin + location.pathname}\n처음 한 번 넣는 비밀번호는 따로 알려 드릴게요.`;
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.who) return void choose(/^\d+$/.test(d.who) ? +d.who : d.who); if (d.net === 'fam') return snd.tap(), openFam(); if (d.net === 'acct') return snd.tap(), openAcct();
  if (d.net) snd.tap(); if (d.net === 'who') askWho(); if (d.net === 'solo') { N.solo = N.solo ? 0 : 1; save('solo', N.solo); if (N.solo) { drop(); say('혼자 놀기!') } else { say('친구 마을로 가자!'); enterTown() } showRoom() }
  if (d.net === 'copy') { const t = inviteText(), done = () => { b.textContent = '복사했어요!' }; (navigator.clipboard?.writeText(t) || Promise.reject()).then(done).catch(() => { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.className = 'invite'; b.closest('.netrow').after(a); a.select(); b.textContent = '아래 글을 길게 눌러 복사하세요' }) }
});

/* ---------- 연결 ---------- */
let sdk = null; const loadSdk = () => sdk ??= ['app', 'auth', 'database'].reduce((p, n) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `firebase-${n}-compat.js`; s.onload = ok; s.onerror = () => { sdk = null; no(Error('sdk')) }; document.head.append(s) })), window.firebase ? Promise.resolve([]).then(() => { throw 'have' }) : Promise.resolve()).catch(e => { if (e !== 'have') throw e }).then(() => { firebase.apps.length || firebase.initializeApp(FB) });
async function connect() { await loadSdk(); const c = await firebase.auth().signInAnonymously(); N.uid = c.user.uid; N.db = firebase.database(); N.db.ref('.info/serverTimeOffset').on('value', s => N.off = s.val() || 0) }
const slow = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('timeout')), 15000))]);
let joining = 0, retryT = 0;
/* 비밀번호: 기기마다 처음 한 번. 맞는지는 Firebase 규칙이 확인하고, 모든 기기를 합쳐 하루 20번까지만 틀릴 수 있다. 맞게 넣은 것은 세지 않는다 */
let pw = '', pwBusy = 0, pwMsg = '', pwOpen = 0;
const pwWhen = () => { const d = new Date(pwOpen - N.off); return `${d.getDate() === new Date().getDate() ? '오늘' : '내일'} ${d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}` };
function askPass(msg = '') { pwMsg = msg; panel('비밀번호 넣기', `<div class="gate"><p class="note big">부모님이 처음 한 번만 넣어 주세요</p><div class="dots">${'●'.repeat(pw.length) || '&nbsp;'}</div><p class="note" role="status">${pwMsg || '비밀번호를 넣으면 친구들과 만나고 말할 수 있어요.'}</p><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map(k => `<button data-pw="${k}" aria-label="${k === 'del' ? '지우기' : k === 'ok' ? '확인' : k}">${k === 'del' ? ico('back') : k === 'ok' ? ico('check') : k}</button>`).join('')}</div><div class="netrow"><button data-pw="solo">혼자 놀기</button></div></div>`, 'net') }
$('pbody').addEventListener('click', async e => {
  const k = e.target.closest('button')?.dataset.pw; if (k === undefined || pwBusy) return; snd.tap();
  if (k === 'solo') { pw = ''; N.solo = 1; if (!started) { askPass.next = null; return closePanel(true) } save('solo', 1); closePanel(true); return talk('혼자 놀기!') }
  if (k === 'del') { pw = pw.slice(0, -1); return askPass() } if (k !== 'ok') { if (pw.length < 8) pw += k; return askPass() }
  if (pw.length < 4) return askPass('숫자를 4개 이상 넣어 주세요.'); const w = load('pwbad', { n: 0, t: 0 }); if (w.n >= 5 && Date.now() - w.t < 6e5) return askPass('여러 번 틀렸어요. 10분 뒤에 다시 넣어 주세요.');
  pwBusy = 1; askPass('확인하고 있어요'); let res; try { res = await tryPass(pw) } catch (x) { console.warn('pass', x?.code || x?.message); res = 'net' } pwBusy = 0; pw = '';
  if (res === 'ok') { save('pwbad', { n: 0, t: 0 }); N.locked = 0; snd.star(); townUp(); const nx = askPass.next; askPass.next = null; if (nx) { if (started) enterTown(); return nx() } await enterTown(); if (N.on) { closePanel(true); talk('친구 마을에 왔어!') } return }
  if (res === 'bad') save('pwbad', { n: (w.n >= 5 ? 0 : w.n) + 1, t: Date.now() });
  if (!$('panel').hidden && $('pbody').querySelector('.gate')) askPass({ bad: '비밀번호가 달라요. 다시 넣어 주세요.', full: `여러 기기에서 많이 넣어서 잠깐 잠겼어요. 비밀번호가 맞는지는 아직 확인하지 못했어요. ${pwWhen()}에 다시 넣거나, 이미 들어온 기기의 부모님 설정에서 잠금을 풀어 주세요.`, net: '연결이 잘 안 돼요. 잠시 뒤에 다시 넣어 주세요.' }[res]);
});
async function tryPass(code) {
  const TS = firebase.database.ServerValue.TIMESTAMP, G = N.db.ref('gate'), denied = e => { if (/permission/i.test(e?.code || e?.message)) return true; throw e };
  for (let i = 0; i < 4; i++) {
    const m = (await slow(G.child('m').once('value'))).val(), same = m && nowS() - m.d < 86400000; if (same && m.n >= 20) { pwOpen = m.d + 864e5; return 'full' }
    const wait = m ? 5400 - (nowS() - m.t) : 0; if (wait > 0) await new Promise(ok => setTimeout(ok, Math.min(wait, 6000)));
    if (await slow(G.set({ g: code, m: { u: N.uid, t: TS, d: same ? m.d : TS, n: same ? m.n + 1 : 1 } })).catch(denied)) continue; // 다른 기기와 겹쳤으면 다시
    if (!await slow(N.db.ref('pass/' + N.uid).set(code)).catch(denied)) { passBack(G); return 'ok' }
    if ((await slow(G.child('m/u').once('value'))).val() === N.uid) return 'bad';
  }
  return 'net';
}
const passBack = async G => { try { const m = (await G.child('m').once('value')).val(); if (m?.u === N.uid && m.n > 0) await G.child('m').set({ u: N.uid, t: firebase.database.ServerValue.TIMESTAMP, d: m.d, n: m.n - 1 }) } catch { } }; // 맞게 넣었으면 센 것을 되돌린다. 규칙이 예전 것이면 그냥 둔다
async function passFree() { // 이미 들어온 기기에서 잠금을 푼다
  try { await slow(netUp()); await slow(N.db.ref(`rooms/${CH[0]}/meta`).once('value')) } catch (e) { return isNo(e) ? '이 기기에도 마을 비밀번호를 먼저 넣어야 풀 수 있어요.' : '연결이 잘 안 돼요. 잠시 뒤에 다시 눌러 주세요.' }
  try { const G = N.db.ref('gate/m'), m = (await slow(G.once('value'))).val(); if (m?.n > 0) await slow(G.set({ u: N.uid, t: firebase.database.ServerValue.TIMESTAMP, d: m.d, n: 0 })); return '잠금을 풀었어요. 이제 다른 기기에서 비밀번호를 넣을 수 있어요.' } catch (e) { return isNo(e) ? 'Firebase에 새 규칙을 먼저 올려야 풀 수 있어요.' : '연결이 잘 안 돼요. 잠시 뒤에 다시 눌러 주세요.' }
}
async function enterTown() { // 자리 있는 마을을 찾아 들어간다. 안 되면 혼자 놀다가 조금 뒤 다시 시도
  if (joining || N.on || N.solo) return; joining = 1; clearTimeout(retryT);
  try { await slow(netUp()); for (const c of CH) { const meta = N.db.ref(`rooms/${c}/meta`); if (!(await slow(meta.once('value'))).exists()) await slow(meta.set({ host: N.uid, made: firebase.database.ServerValue.TIMESTAMP })).catch(() => { }); try { await enter(c); break } catch (e) { if (!/full/.test(e.message)) throw e } } N.tries = 0; townUp(); if (ACCT) devWatch(); if (N.solo) drop() }
  catch (e) { if (/permission/i.test(e?.code || e?.message)) { N.locked = 1; joining = 0; if (!N.solo) askPass(); return } console.warn('net', e?.code || e?.message || e); if (!N.tries) talk('지금은 혼자 놀기야. 곧 다시 연결해 볼게!', true); N.tries = (N.tries || 0) + 1; retryT = setTimeout(enterTown, Math.min(90000, 15000 * N.tries)) }
  joining = 0; if (!$('panel').hidden && $('panel').className === 'net' && $('pbody').querySelector('.room')) showRoom();
}
async function enter(code) {
  await slow(N.db.ref(`rooms/${code}/members/${N.uid}`).set(true)); const all = N.db.ref(`rooms/${code}/p`), snap = await slow(all.once('value')); let n = 0; snap.forEach(s => { if (s.key !== N.uid && nowS() - (s.val().t || 0) < 30000) n++ }); if (n >= FULL) throw Error('full');
  drop(); N.code = code; N.on = 1; N.last = {}; N.all = all; N.mineRef = all.child(N.uid); N.con = N.db.ref('.info/connected'); N.con.on('value', s => { if (s.val() && N.on) { N.mineRef.onDisconnect().remove(); N.last = {}; vcAgain() } });
  const got = s => { if (s.key !== N.uid) remote(s.key, s.val()); else if (!s.val()?.w) N.last = {} }; all.on('child_added', got); all.on('child_changed', got); all.on('child_removed', s => { if (s.key === N.uid) N.last = {}; else bye(s.key) }); // 전에 끊긴 접속이 늦게 정리되면서 지금 내 자리를 지우면 전부 다시 보낸다. 바뀐 것만 보내면 친구들에게 안 보인다
  N.race = N.db.ref(`rooms/${code}/race`); N.race.on('value', s => invited(s.val())); badge(); vcStart(); mgStart();
}
function drop() { vcStop(); mgStop(); if (N.all) { N.all.off(); N.race.off(); N.con.off(); N.mineRef.onDisconnect().cancel(); N.mineRef.remove().catch(() => { }) } for (const k in N.R) bye(k, 1); N.on = 0; N.all = null; badge() }
const badge = () => { const n = Object.keys(N.R).length; $('b-net').classList.toggle('live', !!N.on); $('netn').textContent = n; $('netn').hidden = !n };
setInterval(() => started && !document.hidden && publish(.17), 165); // 가게나 그림판을 열고 있어도 연결은 이어진다
document.addEventListener('visibilitychange', () => { if (!N.on) return; N.last = {}; if (document.hidden) N.mineRef.remove().catch(() => { }) });

/* ---------- 친구 캐릭터 ---------- */
const remoteFace = r => faceFor(r.d.n, wearOf(r.d.w));
const label = t => { const s = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(320, 96, (c, w, h) => { c.fillStyle = '#2f3550'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, w - 8, h - 8, 44) : c.rect(4, 4, w - 8, h - 8); c.fill(); c.fillStyle = '#fff'; c.font = '58px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, h / 2 + 4) }), depthTest: false })); s.scale.set(2, .6, 1); s.renderOrder = 9; return s };
const whoChanged = () => resSync();
function remote(id, d) {
  if (typeof d?.ci === 'string') d = { ...d, n: TOWN[d.ci] ? d.ci : 13 }; if (!d || typeof d.x !== 'number' || !d.w || (d.t && nowS() - d.t > 30000)) return; let r = N.R[id];
  if (!r) { r = N.R[id] = { id, d, px: d.x, py: d.y || 0, pz: d.z, h: d.h, k: makeKid(wearOf(d.w), d.n), ro: null, rc: '', seen: 0, et: d.et || 0 }; r.k.umb = grp(); r.g = r.k.g; r.g.userData.net = id; add(r.g, ball(1.15, 8), W, 0, 1.3, 0).visible = false; /* 작은 손가락으로도 잘 눌리게 */ r.tag = label(nmOf(d).replace('\u2060', '')); r.g.add(r.tag); r.tag.position.y = 3.15; V.sc.add(r.g); snd.star(); if (started) talk(iga(nmOf(d)) + ' 놀러 왔어!'); badge(); whoChanged(); if (N.on && !$('panel').hidden && $('panel').className === 'net' && $('pbody').querySelector('.room')) showRoom() }
  if (d.w !== r.d.w) r.k.wear(wearOf(d.w)); if (d.n !== r.d.n) { r.k.who(d.n); r.g.remove(r.tag); r.tag = label(nmOf(d).replace('\u2060', '')); r.tag.position.y = 3.15; r.g.add(r.tag); r.d = d; whoChanged() } r.d = d; if (d.m === 0) r.lt = [d.x, d.z]; r.seen = now; if (d.et && d.et !== r.et) { r.et = d.et; if (!d.eto || d.eto === N.uid) react(r, d.ek) }
}
function bye(id, q) { const r = N.R[id]; if (!r) return; if (P.ride?.from === id) dismount(); r.g.parent?.remove(r.g); r.ro?.g.parent?.remove(r.ro.g); metB(r.d); if ((typeof r.d.n === 'string' || isB(r.d.n)) && r.d.m === 0 && r.py < 1 && Math.hypot(r.px, r.pz) < 64) lastAt[r.d.n] = [r.px, r.pz]; if (N.bar === id) closeBar(); if (N.tag?.id === id) N.tag = null; delete N.R[id]; badge(); whoChanged(); if (!q) talk((nmOf(r.d)) + ', 다음에 또 만나!') }
const where = () => mode === 'town' || MINI?.town ? 0 : mode === 'home' ? (H.who === 'haechan' ? 2 : H.who === 'juwoo' ? 3 : H.who === 'moon' ? 5 : H.who === 'aunt' ? 6 : H.who === 'mimi' ? 7 : H.who === 'north1' ? 8 : H.who === 'north2' ? 9 : H.nbk ? 10 + NBK.indexOf(H.nbk) : { aunt2: 14, rain1: 15, rain2: 16, rain3: 17 }[H.who] || 1) + (H.fl ? 20 : 0) : 4; // 2층에 있으면 20을 더한다
const emote = (k, to) => { N.em = { ek: k, et: Math.round(nowS()), eto: to || N.uid } };
function publish(dt) {
  if (!N.on || (N.t += dt) < .16) return; N.t = 0; const f = v => Math.round(v * 100) / 100, [r, s] = pkCode() || rideCode(P.ride), g = P.ride?.kind === 'guest', c = { x: f(P.x), y: f(P.y), z: f(P.z), h: f(angle(P.h)), m: where(), n: typeof N.me === 'string' ? 13 : N.me || 0, ci: N.ext && typeof N.me === 'string' && !PEND[N.me] && !(N.noCi > now) ? N.me : null, r, s: s || lockCode() || lfNet(), w: wearCode(CS.on ? S.wear : kid.w), c: g ? P.ride.from : null, rk: RC?.online ? RC.at : null, f: RC?.online && RC.fin ? RC.fin : N.f || null, ...N.em }; if (RC?.fin && RC.online) N.f = RC.fin; else if (RC) N.f = null; if (!RC && N.lastRk) c.rk = N.lastRk; if (RC?.online) N.lastRk = RC.at;
  const u = {}; let any = 0; for (const k in c) if (c[k] !== (N.last[k] ?? null)) { u[k] = c[k]; any = 1 } if (!any && now - (N.beat || 0) < 6) return; N.beat = now; Object.assign(N.last, c); u.t = firebase.database.ServerValue.TIMESTAMP; N.mineRef.update(u).catch(e => { console.warn('send', e.code || e.message); if (u.ci) N.noCi = now + 30; N.last = {} })
}
function netStep(dt) {
  const m = where();
  for (const id in N.R) {
    const r = N.R[id], d = r.d, k = r.k; if (now - r.seen > 40 && (d.t ? nowS() - d.t > 40000 : 1)) { bye(id); continue }
    const q = Math.min(1, dt * 7), far = Math.hypot(d.x - r.px, d.z - r.pz) > 14; r.px = far ? d.x : lerp(r.px, d.x, q); r.py = far ? d.y : lerp(r.py, d.y || 0, q); r.pz = far ? d.z : lerp(r.pz, d.z, q); r.h += angle(d.h - r.h) * q; const sp = Math.hypot(d.x - r.px, d.z - r.pz) * 7;
    const code = d.r + '/' + (d.r === 13 ? 0 : d.s); if (code !== r.rc) { r.rc = code; if (r.ro) { if (P.ride?.from === id) dismount(); r.ro.g.parent?.remove(r.ro.g); r.ro = null } if (d.r && RKS[d.r]) { r.ro = RKS[d.r](d.s); r.ro.g.userData.net = id; if (d.r === 5) r.ro.seat = [0, 2.75, -.25], r.ro.g.scale.setScalar(1.1); if (d.r === 10) r.ro.seat = [0, 2.75, -.25], r.ro.g.scale.setScalar(.72) } r.att = null }
    const vis = d.m === m && mode !== 'stage' && m !== 4, host = d.c === N.uid ? (P.ride && P.ride.kind !== 'guest' ? P.ride : null) : d.c && N.R[d.c]?.ro, par = r.ro || host; r.g.visible = vis; if (r.ro) { r.ro.g.visible = vis; if (vis && r.ro.g.parent !== scene()) scene().add(r.ro.g); r.ro.g.position.set(r.px, r.py, r.pz); r.ro.g.rotation.y = r.h; if (vis && d.s) r.ro.hear?.(d.s); r.ro.step(dt, sp > .6 || r.py > 1 ? Math.max(sp, 4) : 0) } if (!vis) continue;
    if (par) { if (r.att !== par) { r.att = par; (par.b || par.g.children[0]).add(r.g); r.g.position.set(...(r.ro ? par.seat : seatOf(par))); r.g.rotation.set(0, 0, 0); r.g.scale.setScalar(1 / par.g.scale.x); k.pose = 'sit' } k.step(dt, 0) }
    else { if (r.att || r.g.parent !== scene()) { r.att = null; scene().add(r.g); r.g.scale.setScalar(1); k.pose = 'stand'; r.g.rotation.set(0, r.h, 0) } r.pt = Math.max(0, (r.pt || 0) - dt); pkPal(r); if (!r.pt) k.pose = r.pk ? 'sit' : 'stand'; r.g.position.set(r.px, r.py, r.pz); if (!r.pk && (r.py < -1 || k.ring?.visible)) swimAs(k, r.px, r.pz, r.py < -1 ? sp : -1); r.g.rotation.y = r.h; k.step(dt, sp > .7 && !r.pk ? Math.min(sp, 8) : 0) }
  }
  const tg = N.tag; if (tg) { const r = N.R[tg.id]; if (!TGO) tg.t -= dt; if (!r || tg.t < 0 || mode !== 'town') { N.tag = null; talk('술래잡기 끝! 재밌었다!') } else if (tg.it) { target({ x: r.px, z: r.pz, kind: 1 }); if (!TGO && !P.ride && Math.hypot(r.px - P.x, r.pz - P.z) < 1.8) { N.tag = null; emote(6, tg.id); snd.yay(); stars(1); cheer(2.4); burst(V.sc, r.px, 3, r.pz, undefined, 40, 7); talk('잡았다! 별 한 개!') } } }
  if (N.bar) { const r = N.R[N.bar]; if (!r || P.ride || pal || RC || Math.hypot(r.px - P.x, r.pz - P.z) > barFar(r) + .4 || r.d.m !== m) closeBar(); else if (!!r.ro !== N.barRide) openBar(r) }
}
const NB = [['1', 'hand', '안녕하기'], ['3', 'heart', '좋아해'], ['2', 'dance', '춤추기'], ['4', 'jump', '폴짝 뛰기'], ['5', 'run', '술래잡기'], ['race', 'race', '경주하기']];
const barFar = r => r.d.r === 12 ? 7 : 5; // 배에 탄 친구는 물가에서도 닿게 조금 더 멀리
// 접속한 친구를 눌렀을 때만 메뉴를 연다. 남의 차에 탄 친구를 누르면 운전하는 친구의 메뉴가 나온다
function tapNet(r) { if (r?.d.c) r = N.R[r.d.c]; if (!r || RC || N.tag || tag) return false; snd.tap(); const open = () => { if (N.R[r.id] !== r) return; closePal(); openBar(r) }; if (Math.hypot(P.x - r.px, P.z - r.pz) < barFar(r)) open(); else go(r.px + 1.5, r.pz + 1.5, { r: 2.2, run: open }); return true }
function openBar(r) { N.bar = r.id; N.barRide = !!r.ro; closePet(); $('netbar').hidden = false; $('netbar').innerHTML = `<div class="face"><img alt="" src="${remoteFace(r)}"><b>${nmOf(r.d)}</b></div>` + (r.ro ? [['ride', 'join', '같이 타기'], ...NB.slice(0, 2)] : NB).map(([k, i, n]) => `<button data-nb="${k}">${ico(i)}<span>${n}</span></button>`).join('') }
function closeBar() { N.bar = null; $('netbar').hidden = true }
$('netbar').onclick = e => { const k = e.target.closest('[data-nb]')?.dataset.nb, r = N.R[N.bar]; if (!k || !r || busy) return; snd.tap(); P.tx = null; P.h = Math.atan2(r.px - P.x, r.pz - P.z); if (k === 'race') return callRace(); if (k === 'err') return openErAsk(r.id); if (k === 'co') return coAsk(r.id); if (k === 'ride') return board(r); if (k === '5') { if (farOff()) return talk('술래잡기는 마을에서 하자!'); if (mode !== 'town') return talk('술래잡기는 밖에서 하자!'); emote(5, r.id); N.tag = { id: r.id, it: 1, t: 30 }; tagReady(r.px, r.pz, N.em.et + 4600, () => talk('친구를 잡으러 가자!')); closeBar(); return talk('내가 술래! 멀리 떨어지고 시작!') } emote(+k, r.id); act1(+k, kid, r); chat(byMe(), { 1: '안녕! 만나서 반가워!', 2: '같이 춤추자!', 3: '우리는 친구!', 4: '폴짝폴짝!' }[k]) };
function act1(k, who, r) { const t = { 1: 2.4, 2: 5, 3: 2, 4: 2 }[k]; who.pose = k === 1 ? 'wave' : 'cheer'; if (who === kid) { clearTimeout(cheer.t); cheer.t = setTimeout(() => { if (kid.pose === 'wave' || kid.pose === 'cheer') kid.pose = 'stand' }, t * 1000) } else r.pt = t; const x = (P.x + r.px) / 2, z = (P.z + r.pz) / 2; if (k === 3) burst(scene(), x, 3, z, ['#ff5a80', '#ff9cc6'], 26, 4, 3); else if (k !== 1) burst(scene(), x, 3, z, undefined, 18, 5); if (k === 2 && !song) { playSong('star'); setTimeout(() => song === 'star' && app !== 'music' && stopSong(), 5000) } }
function react(r, k) { if (k >= 8 && k <= 10) return gotCall(r, k); if (k > 20 && (erGot(r, k) || coGot(r, k) || raidGot(r, k) || hpGot(r, k) || lbGot(r, k))) return; const n = nmOf(r.d); if (r.d.m !== where()) return; if (k === 7) return rowed(r); if (k >= 1 && k <= 4) { snd.star(); act1(k, r.k, r); const t = { 1: '안녕!', 2: '같이 춤추자!', 3: '좋아해!', 4: '폴짝!' }[k]; chat(byNet(r), t, { alt: n + ': ' + t }) } if (k === 5) { N.tag = { id: r.id, it: 0, t: 30 }; tagReady(r.px, r.pz, clamp(r.et + 4600, nowS() + 1500, nowS() + 4600), () => { snd.siren(); talk('도망가자!') }); closeBar(); talk(iga(n) + ' 술래야! 멀리 떨어지고 시작!') } if (k === 6) { N.tag = null; snd.star(); cheer(2); talk('잡혔다! 하하!') } }
function board(r) { const o = r.ro; if (!o || P.ride) return; closeBar(); mount({ kind: 'guest', from: r.id, g: o.g, b: o.b || o.g.children[0], seat: seatOf(o), step() { }, speed: 0, x: r.px, z: r.pz, h: r.h, act: {}, hello: '같이 타자! 출발!', boat: o.kind === 'boat' ? o : null, high: ['plane'].includes(o.kind) }); hud() }
function guestMove() { const r = N.R[P.ride.from]; if (!r) { P.y = 0; dismount(); return 0 } P.x = r.px; P.y = r.py; P.z = r.pz; P.h = r.h; P.tx = null; return 5 }

/* ---------- 같이 경주 ---------- */
function callRace() { closeBar(); if (!N.on) return startRace(); const at = Math.round(nowS() + 9000); N.race.set({ by: N.uid, at }).then(() => startRace(at)).catch(() => startRace()) }
let asked = 0; function invited(v) { if (!v || v.by === N.uid || v.at === asked || v.at - nowS() < 1500) return; asked = v.at; const n = nmOf(N.R[v.by]?.d); if (!started || mode === 'bus' || mode === 'lab' || mode === 'stage') return; $('invite').innerHTML = `<div><img alt="" src="${N.R[v.by] ? remoteFace(N.R[v.by]) : PIC[3][1]()}"><b>${iga(n)} 경주하재!</b><div class="askrow"><button data-i0 aria-label="다음에">${ico('x')}</button><button data-i1 class="ok" aria-label="좋아">${ico('check')}</button></div></div>`; $('invite').hidden = false; snd.horn(); say(iga(n) + ' 경주하재! 같이 할까?', { keep: 1, must: 1 }); const end = () => $('invite').hidden = true; setTimeout(end, v.at - nowS() - 800); $('invite').onclick = e => { if (e.target.closest('[data-i1]')) { end(); if (!$('panel').hidden) closePanel(true); if (!$('draw').hidden) $('d-x').click(); if (!$('piano').hidden) $('p-x').click(); if (v.at - nowS() > 700) startRace(v.at) } else if (e.target.closest('[data-i0]')) { end(); snd.tap() } } }

$('b-net').onclick = openNet;
/* 첫 화면: 누구로 놀지 고르고, 고르는 순간 친구들과 연결된다 */
function setWho(i) { N.me = i; save('me', i); S.wear = wearFor(i); kid.who(i); kid.wear(S.wear); whoChanged() }
function introWho() { $('login').hidden = !needLogin(); if (needLogin()) { $('who').hidden = true; return } const f = (i, w) => thumb('iw' + lookSig(i) + wearCode(w), () => { const k = makeKid(w, i); k.pose = 'wave'; for (let q = 0; q < 30; q++) k.step(.05); return k.g }, i > 2 ? [1.4, 3.1] : [1.25, 2.85], 360), l = pickList(); $('who').innerHTML = !l.length ? '<div class="nochar"><p>계정에 아직 캐릭터가 없어요.<br>새로 만들거나 원래 캐릭터를 데려오세요.</p><button data-old="1">원래 캐릭터 데려오기</button></div>' : l.map(i => `<button data-i="${i}"><img alt="" src="${f(i, wearFor(i))}"><b>${whoIs(i)}</b></button>`).join(''); $('who').classList.toggle('many', l.length > 7); $('who').hidden = false; $('b-del').hidden = !l.length; whoChanged() }
$('who').onclick = e => { const b = e.target.closest('button'); if (!b || started) return; if (b.dataset.old) return snd.tap(), hiddenList(); choose(/^\d+$/.test(b.dataset.i) ? +b.dataset.i : b.dataset.i) };
function autoNet() { enterTown() }
addEventListener('online', () => started && enterTown());
share({ where, FB, NAMES, NWEAR, nmOf, CH, N, ME, nowS, myFace, mine, wearCode, wearOf, slow, remoteFace, emote, NB });
})();
