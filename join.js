// 처음 로그인한 계정: 가족 캐릭터를 한꺼번에 만들기, 다른 구글 계정이 만들어 둔 가족에 들어가서 내 캐릭터를 이어받기
/* 캐릭터 넘겨주기: 규칙에서 town/c의 기록은 주인 계정만 쓰고 지울 수 있다. 그래서 두 기기가 차례로 한다(새 규칙은 필요 없다).
   1. 받을 계정이 제 가족 카드에 w(갖고 싶은 캐릭터)를 적는다.
   2. 주인이 허락하면(부모님 확인) 그 캐릭터의 모습과 기록을 나누어 town/h의 제 칸에 적는다(SLOT, 기록이 길면 여러 칸). v는 그 내용의 번호이고, 기기를 새로 켜면 바뀐다.
   3. 받을 계정이 읽어서 제 계정에 저장한 다음, 카드의 r에 그 v를 적는다.
   4. 주인은 지금의 v와 같을 때만(받을 기기가 방금 살아 있었다는 뜻) 캐릭터 기록을 지우고, 받을 계정이 같은 이름표로 다시 적는다. 이름표가 같아서 가족 관계와 집이 그대로다.
   어느 걸음에서 끊겨도 다음에 켰을 때 이어서 한다. 주인 계정에 있던 기록(save)은 지우지 않으므로 별을 잃지 않는다 */
(() => {
share({ fsNew, fsIntro, fsDo, jnIn, jnRow });
let FN = null, ROWS = {}, RV = {}, on = 0, again = 0, ses = Math.random().toString(36).slice(2, 7), T1 = 0; // ROWS: 서버의 town/c, RV: 읽어 둔 칸 { v, d }
const kids0 = [0, 1, 2, 3, 4, 5, 6];

/* ---------- 첫 화면 ---------- */
// 캐릭터가 하나도 없고 전에 논 기록도 없는 계정일 때만. 서버의 답을 다 받은 다음에 정한다(다른 기기에서 만든 캐릭터가 늦게 올 수 있다)
function fsNew() { return !!ACCT && !ACCT.stale && !!acctPull.ok && !!N.ext && !MY.length && !kids0.some(inAcct) }
const want = () => { const c = CARDS[myCard()]; return c?.w || '' };
function fsIntro() {
  const w = want(); if (w) return `<div class="nochar fs1"><p>${TOWN[w] ? `${whoIs(w)} 캐릭터를 기다리고 있어요` : '캐릭터를 기다리고 있어요'}</p><button data-fs="wait">어떻게 하는지 보기</button></div>`;
  return `<div class="nochar fs1"><p>우리 가족은 누구누구예요?</p><div class="fsb"><button data-fs="new"><span>${['엄마', '아빠', '남자아이'].map(r => `<img alt="" src="${lookPic(r, 0)}">`).join('')}</span><b>새 가족 만들기</b><small>가족 캐릭터를 한꺼번에 만들어요</small></button><button data-fs="join"><span>${ico('home1')}</span><b>이미 만든 가족에 들어가기</b><small>다른 사람이 만들어 둔 나를 골라요</small></button></div><button data-old="1" class="fst">원래 캐릭터 데려오기</button></div>`;
}

/* ---------- 가족을 한꺼번에 만들기 ---------- */
const look = (s, z, w) => ({ s, z, wr: { ...WEAR0, ...w } });
const ROLE = {
  엄마: [look(3, 'd', { top: 'dots', pants: 'jean' }), look(9, 'd', { top: 'star', pants: 'white', hair: 'black' }), look(5, 'd', { top: 'hoodie', pants: 'red', hair: 'orange' }), look(11, 'd', { top: 'stripe', pants: 'gray', acc: 'glasses', hair: 'black' })],
  아빠: [look(0, 'e', { top: 'hoodie', pants: 'jean', shoes: 'black', hair: 'black' }), look(7, 'e', { top: 'stripe', pants: 'gray', shoes: 'blue' }), look(12, 'e', { top: 'star', pants: 'jean', acc: 'glasses', hair: 'black' }), look(10, 'e', { top: 'dots', pants: 'gray', shoes: 'boots' })],
  할머니: [look(6, 'd', { top: 'dots', pants: 'red', acc: 'glasses', hair: 'gray' }), look(11, 'd', { top: 'hoodie', pants: 'gray', hair: 'gray' }), look(9, 'd', { top: 'star', pants: 'jean', hair: 'gray' })],
  할아버지: [look(8, 'd', { top: 'stripe', pants: 'gray', shoes: 'black', hair: 'gray' }), look(10, 'd', { top: 'hoodie', pants: 'jean', hair: 'gray' }), look(12, 'd', { top: 'dots', pants: 'gray', acc: 'glasses', hair: 'gray' })],
  남자아이: [look(0, 'b', { top: 'dino', pants: 'jean' }), look(7, 'b', { top: 'star', pants: 'short', shoes: 'blue', hair: 'black' }), look(6, 'b', { top: 'stripe', pants: 'green', shoes: 'boots' }), look(0, 'b', { top: 'hoodie', pants: 'red', hair: 'orange' })],
  여자아이: [look(5, 'b', { top: 'star', pants: 'white', hair: 'brown' }), look(3, 'b', { top: 'dots', pants: 'red', hair: 'black' }), look(9, 'b', { top: 'stripe', pants: 'short', shoes: 'boots', hair: 'orange' }), look(11, 'b', { top: 'dino', pants: 'jean', hair: 'brown' })]
}, KID = r => r.endsWith('아이');
const lookPic = (r, i) => thumb('fs' + r + i, () => { const was = ED, q = ROLE[r][i]; ED = { ...q, k: 1 }; const k = makeKid(q.wr, 'kdraft'); ED = was; k.g.rotation.y = -.2; return k.g }, [1.75, 1.75]);
const room = () => MAXMINE - MY.length, free = () => Object.keys(HOUSES).filter(k => k !== AUNT0 && !liveIn(k).length);
function famNew() { FN ??= { l: [], h: '' }; drawNew() }
function keepNames() { for (const i of $('pbody').querySelectorAll('[data-nm]')) if (FN?.l[i.dataset.nm]) fnSet(i) }
/* 엄마와 아빠의 이름은 첫 아이 이름을 따라 저절로 정해진다(town.js의 whoIs). 직접 고쳐 적으면(own) 그 이름을 쓴다 */
const fnKid = () => cleanName(FN.l.find(m => KID(m.r))?.nm).trim(), fnNm = m => isPa(m.nm) ? paNm(fnKid(), m.nm) : m.nm;
function fnSet(i, own) { const m = FN.l[i.dataset.nm]; if (!isPa(m.r)) return void (m.nm = i.value); if (own) m.own = !!i.value.trim(); m.nm = m.own ? i.value : m.r }
function drawNew(end) {
  const top = end ? 1e6 : $('pbody').querySelector('.fsl')?.scrollTop || 0;
  panel('우리 가족은 누구누구예요?', `<div class="fsn"><div class="fsp"><div class="opts">${Object.keys(ROLE).map(r => `<button data-fs="add:${r}"${KID(r) ? '' : ` aria-pressed="${FN.l.some(m => m.r === r)}"`}><img alt="" src="${lookPic(r, 0)}"><span>${r}${KID(r) ? ' +' : ''}</span></button>`).join('')}</div><button data-fs="sure" class="ok"${FN.l.length ? '' : ' disabled'}>${ico('check')} 다 골랐어요</button></div><div class="fsl">${FN.l.map((m, i) => `<div class="fsm"><button data-fs="look:${i}" aria-label="다른 모습으로 바꾸기"><img alt="" src="${lookPic(m.r, m.i)}"><i>${ico('turn')}</i></button><input data-nm="${i}" maxlength="8" placeholder="${KID(m.r) ? '아이 이름' : m.r}" aria-label="이름" autocomplete="off" value="${isPa(m.nm) ? fnNm(m) : cleanName(m.nm)}"><button data-fs="drop:${i}" aria-label="빼기">${ico('x')}</button></div>`).join('') || '<p class="note big">왼쪽에서 가족을 눌러 주세요</p>'}<p class="note">${FN.l.length ? '얼굴을 누르면 다른 모습이 나와요. 머리와 옷은 나중에도 고칠 수 있어요.<br>아이 이름을 지으면 엄마와 아빠 이름도 저절로 정해져요.<br>' : ''}자기 구글 계정으로 들어올 사람도 여기서 같이 만들어 주세요. 그 사람이 로그인해서 자기 캐릭터를 이어받을 수 있어요.</p></div></div>`, 'fam acct fsw');
  $('pbody').querySelector('.fsl').scrollTop = top; for (const i of $('pbody').querySelectorAll('[data-nm]')) { i.oninput = () => { fnSet(i, 1); for (const q of $('pbody').querySelectorAll('[data-nm]')) { const m = FN.l[q.dataset.nm]; if (q !== i && isPa(m.r) && !m.own) q.value = fnNm(m) } }; i.onkeydown = e => { if (e.key === 'Enter') i.blur() } }
}
// 저마다 "누구의 무엇"을 하나씩: 첫 아이가 가운데고, 아이가 없으면 맨 앞의 어른이 가운데다
function famRel(l) {
  const c = l.find(m => KID(m.r)), by = r => l.find(m => m.r === r), a = c || by('엄마') || by('아빠') || l[0], mate = { 아빠: '엄마', 할아버지: '할머니' };
  return l.map(m => {
    if (m === a) return [m, null, null]; if (c) return [m, c, KID(m.r) ? '동생' : m.r];
    if (mate[m.r] && by(mate[m.r])) return [m, by(mate[m.r]), '남편']; return [m, a, m.r === '할머니' ? '엄마' : '아빠'];
  });
}
function famSure() {
  keepNames(); for (const m of FN.l) m.nm = cleanName(m.nm).trim() || (KID(m.r) ? '' : m.r); const no = FN.l.findIndex(m => !m.nm); if (no >= 0) { snd.no(); drawNew(); talk('아이 이름을 지어 줘!'); return $('pbody').querySelector(`[data-nm="${no}"]`).focus() }
  const hs = free(); if (!hs.includes(FN.h)) FN.h = ''; const rel = new Map(famRel(FN.l).map(([m, to, as]) => [m, to ? `${fnNm(to)}의 ${as}` : '']));
  panel('이대로 만들까요?', `<div class="famask fss"><div class="fsr">${FN.l.map(m => `<span><img alt="" src="${lookPic(m.r, m.i)}"><b>${fnNm(m)}</b><small>${rel.get(m) || '&nbsp;'}</small></span>`).join('')}</div>${hs.length ? `<p class="note">함께 살 집도 고를 수 있어요</p><div class="opts houses"><button data-fs="h:" aria-pressed="${!FN.h}"><span>나중에 고르기</span></button>${hs.map(k => `<button data-fs="h:${k}" aria-pressed="${FN.h === k}"><img alt="" src="${housePic(k)}"><span>${HOUSES[k].name}</span></button>`).join('')}</div>` : ''}<div class="netrow"><button data-fs="new" data-back>${ico('pencil')} 더 고치기</button><button data-fs="make" class="ok">${ico('check')} 만들기</button></div></div>`, 'fam acct fsw');
}
const newId = () => 'k' + Array.from(crypto.getRandomValues(new Uint8Array(9)), x => (x % 36).toString(36)).join('');
function famMake() {
  if (!FN?.l.length || FN.l.length > room()) return; if (!free().includes(FN.h)) FN.h = ''; const ids = new Map(FN.l.map(m => [m, newId()])), h = FN.h, t = Date.now();
  // 할머니와 할아버지는 따로 한 가족이라(town.js의 homeFam) 아이나 부모가 있으면 집은 나중에 고른다
  const core = FN.l.some(m => !m.r.startsWith('할')); let by = '';
  famRel(FN.l).forEach(([m, to, as], i) => { const q = ROLE[m.r][m.i], id = ids.get(m), in1 = h && (!core || !m.r.startsWith('할')); TOWN[id] = { o: ACCT?.g || N.uid || '', h: in1 ? h : '', t: t + i, nm: m.nm, s: q.s, z: q.z, g: 1, k: 1, lk: [], j: '', w: wearCode(q.wr), to: to ? ids.get(to) : null, as }; if (in1) by ||= id; MY.push(id); save('wear' + id, { ...q.wr }); PEND[id] = 1 });
  if (by) { HL[h] = { by, L: firstRoom(h) }; HPEND[h] = by; rawSave('hl', HL); rawSave('hlp', HPEND); if (homes[h] && H !== homes[h]) delete homes[h] }
  FN = null; keepTown(); townLater(300); snd.yay(); closePanel(true); townSeen(); introWho(); talk('우리 가족이 다 모였다! 누구로 놀까?');
}

/* ---------- 이미 만든 가족에 들어가기 ---------- */
const famOf = c => Object.keys(TOWN).filter(k => TOWN[k].o === CARDS[c]?.o), names = c => { const l = famOf(c).concat(CARDS[c].b).map(whoIs); return l.slice(0, 4).join(', ') + (l.length > 4 ? ` 외 ${l.length - 4}명` : '') };
const faces = (l, n = 4) => `<span class="fs">${l.slice(0, n).map(k => `<img alt="" src="${faceFor(k, wearFor(k))}">`).join('')}</span>`;
function joinList() {
  const l = Object.keys(CARDS).filter(c => c !== myCard() && (famOf(c).length || CARDS[c].b.length)).sort((a, b) => famOf(b).length - famOf(a).length);
  panel('어느 가족이에요?', `<div class="fsj">${l.map(c => `<button class="invr" data-fs="fam:${c}">${faces([...famOf(c), ...CARDS[c].b])}<b>${names(c)}</b></button>`).join('') || '<p class="note big">아직 들어갈 가족이 없어요</p><p class="note">가족을 먼저 만든 사람이 자기 기기에서 구글로 로그인해 두면 여기에 나와요.</p>'}</div>`, 'fam acct fsw');
}
function joinWho(c) {
  if (!CARDS[c]) return joinList(); const l = famOf(c).sort((a, b) => oldOf(b) - oldOf(a) || TOWN[a].t - TOWN[b].t);
  panel('나는 누구예요?', `<div class="famask"><p class="note big">${l.length ? '내 캐릭터를 골라 주세요' : '이 가족에는 이어받을 캐릭터가 없어요'}</p>${l.length ? `<p class="note">모은 별과 옷도 함께 와요. 먼저 만든 사람이 허락하면 내 것이 돼요.</p><div class="opts faces">${l.map(k => `<button data-fs="me:${k}"${played(k) ? ' disabled' : ''}><img alt="" src="${faceFor(k, wearFor(k))}"><span>${played(k) ? '노는 중' : whoIs(k)}</span></button>`).join('')}</div>` : ''}<div class="netrow"><button data-fs="join" data-back hidden></button><button data-fs="add1:${c}"${l.length ? '' : ' class="ok"'}>${ico('plus')} 내 캐릭터 새로 만들기</button></div></div>`, 'fam acct fsw');
}
const net = () => N.ext || (talk('지금은 인터넷이 안 돼. 조금 이따 다시 해 보자!'), false);
function askMe(k) { const c = Object.keys(CARDS).find(q => CARDS[q].o === TOWN[k]?.o); if (!c || c === myCard() || !fsNew() || !net()) return; cardPut([...new Set([...CARDS[myCard()]?.i || [], c])], { w: k, r: '' }); introWho(); waitView(); jnStep() }
function waitView() {
  const k = want(); if (!k) return closePanel(true); panel('허락을 기다려요', `<div class="famask fsq">${TOWN[k] ? `<img alt="" src="${faceFor(k, wearFor(k))}">` : ''}<p class="note big">먼저 만든 사람의 기기에서 "우리 가족"을 열고<br>${TOWN[k] ? whoIs(k) + ' 옆의 ' : ''}"넘겨주기"를 눌러 주세요</p><p class="note">두 기기 모두 게임을 켜 두면 잠시 뒤에 이 화면이 저절로 바뀌어요.</p><div class="netrow"><button data-fs="stop">그만두기</button></div></div>`, 'fam acct fsw');
}
// 새로 만들어 들어가기: 가족이 되고 싶다고 알리고, 그 집 아이(없으면 첫 사람)와 이어진 채로 캐릭터 만들기를 연다
function joinNew(c) { if (!CARDS[c] || !net()) return; const l = [...CARDS[c].b, ...famOf(c)], to = l.find(n => !oldOf(n)) ?? l[0] ?? null; cardPut([...new Set([...CARDS[myCard()]?.i || [], c])]); openEdit(); ED.to = to }

/* ---------- 넘겨주기 ---------- */
const give = () => raw('give'), setGive = g => rawSave('give', g), SLOT = i => 'kg' + i.toString(36) + cardId(ACCT.g).slice(2, 10), HKEY = i => 'g' + i.toString(36) + cardId(ACCT.g).slice(2, 9), PART = 2900; // 한 칸은 6000자까지인데, 따옴표는 적을 때 두 글자가 된다
// 다른 계정이 내 캐릭터를 갖고 싶어 할 때 가족 화면에 나오는 줄
function jnRow(c) {
  const k = CARDS[c]?.w; if (!k || !MY.includes(k)) return ''; const s = raw(`@${k}:stars`, 0), g = give();
  return `<div class="invr">${faces([k])}<b>다른 구글 계정에서 ${whoIs(k)} 캐릭터를 이어받고 싶어 해요${s ? `<small>모은 별 ${s}개도 함께 가요</small>` : ''}</b>${g?.k === k && g.to === c ? '<button disabled>넘겨주는 중</button>' : `<button data-fs="give:${c}" class="ok">넘겨주기</button><button data-fam="nope" data-n="${c}">괜찮아요</button>`}</div>`;
}
function giveAsk(c) {
  const k = CARDS[c]?.w; if (!k || !MY.includes(k) || !net()) return; if (give() && give().k !== k && TOWN[give().k]) return talk('먼저 하던 것이 끝나면 다시 눌러 줘!'); if (played(k)) { snd.no(); return panel('지금은 넘겨줄 수 없어요', `<div class="famask"><p class="note big">지금 ${whoIs(k)} 캐릭터로 놀고 있어요</p><p class="note">다른 캐릭터로 바꾼 다음 다시 눌러 주세요.</p><button data-fam="list" data-back hidden></button></div>`, 'fam acct') }
  ptGate(`${whoIs(k)} 캐릭터를 다른 구글 계정에 넘겨줄까요? 별과 옷도 함께 가고, 이 계정의 첫 화면에서는 빠져요.`, async () => {
    if (CARDS[c]?.w !== k || !MY.includes(k)) return openFam(); setGive({ k, to: c }); if (!CARDS[myCard()].i.includes(c)) cardPut([...CARDS[myCard()].i, c]); openFam(); talk('캐릭터를 넘겨주고 있어. 게임을 켜 둬!'); try { await acctPull() } catch { } jnStep()
  });
}
const packOf = k => { const c = TOWN[k]; return JSON.stringify({ c: { nm: c.nm, s: c.s, z: c.z, ...(c.g ? { g: 1 } : {}), k: c.k, w: c.w, to: c.to, as: c.as, lk: c.lk, j: c.j }, h: c.h, s: blobOf(k) }) };
const slotsOf = g => Object.entries(ROWS).filter(([k, v]) => /^kg/.test(k) && v.o === g).map(([k, v]) => { try { return { id: k, h: v.h, ...JSON.parse(v.d) } } catch { return {} } }).filter(s => s.gv && CID.test(s.gv) && Number.isInteger(s.i));
async function clearSlots() { for (const s of slotsOf(ACCT.g)) { await slow(N.db.ref('town/h/' + s.h).set({ by: s.id, d: '{}' })).catch(() => { }); await slow(N.db.ref('town/c/' + s.id).remove()) } }
async function giver() {
  const g = give(); if (!g) return; if (!acctPull.ok) return void (again = 1); const c = TOWN[g.k], to = CARDS[g.to]; if (!to) return;
  if (c && c.o === to.o) { await clearSlots(); setGive(null); snd.star(); if (!busy && $('panel').hidden) talk('캐릭터를 잘 넘겨줬어!'); return }
  if (!c && g.c && to.w !== g.k) { TOWN[g.k] = { ...g.c, t: Date.now() }; if (!MY.includes(g.k)) MY.push(g.k); chPush(g.k); await clearSlots(); setGive(null); return townSeen() } // 지운 바로 그때 그만뒀으면 도로 살린다
  if (c && to.w !== g.k) { await clearSlots(); return setGive(null) } // 받을 사람이 그만뒀다
  if (!c || !MY.includes(g.k) || played(g.k)) return;
  const s = packOf(g.k), v = cardId(s).slice(2) + '.' + ses, n = Math.ceil(s.length / PART), have = slotsOf(ACCT.g).filter(q => q.v === v && q.to === g.to).length === n;
  if (!have) { const TS = firebase.database.ServerValue.TIMESTAMP; for (let i = 0; i < n; i++) { await slow(N.db.ref('town/c/' + SLOT(i)).set({ o: ACCT.g, h: HKEY(i), d: JSON.stringify({ gv: g.k, to: g.to, v, i, n }), t: TS })); await slow(N.db.ref('town/h/' + HKEY(i)).set({ by: SLOT(i), d: JSON.stringify({ v, p: s.slice(i * PART, (i + 1) * PART) }) })) } again = 1; return }
  if (to.r !== v) return; // 아직 받는 중
  setGive({ ...g, c }); MY = MY.filter(k => k !== g.k); delete TOWN[g.k]; chPush(g.k); townSeen();
}
async function taker() {
  const k = want(); if (!k) return; if (!acctPull.ok) return void (again = 1); const me = CARDS[myCard()], c = TOWN[k]; if (c?.o === ACCT.g) { cardPut(me.i, { w: '', r: '' }); introWho(); if ($('panel').className.includes('fsw')) closePanel(true); snd.yay(); return talk(`${iga(whoIs(k))} 왔어! 이제 같이 놀자!`) }
  const l = Object.values(ROWS).map(v => v.o).filter((o, i, a) => a.indexOf(o) === i && o !== ACCT.g && me.i.includes(cardId(o))).flatMap(slotsOf).filter(s => s.gv === k && s.to === myCard()), q = l[0]; if (!q || (c && cardId(c.o) !== cardId(ROWS[q.id].o)) || l.some(s => s.v !== q.v) || l.filter(s => s.i < q.n).length < q.n) return;
  if (RV.v !== q.v) { const p = []; for (const s of l) { const v = (await slow(N.db.ref('town/h/' + s.h).once('value'))).val(), d = JSON.parse(v?.d || '{}'); if (d.v !== s.v) return void (again = 1); p[s.i] = d.p } const s = p.join(''); if (cardId(s).slice(2) !== q.v.split('.')[0]) return; RV = { v: q.v, d: JSON.parse(s) } }
  if (me.r !== q.v) { if (!c) return; setBlob(k, merge(blobOf(k), RV.d.s)); syncMark(k, 100); await syncUp(); if (SY[k]?.d) return void (again = 1); return cardPut(me.i, { r: q.v }) } // 내 계정에 다 올라간 다음에만 받았다고 알린다
  if (c || ROWS[k]) return; const t = readTown({ [k]: { o: ACCT.g, h: RV.d.h, t: Date.now(), d: JSON.stringify(RV.d.c) } })[k]; if (!t) return;
  TOWN[k] = t; if (!MY.includes(k)) MY.push(k); save('wear' + k, wearOf(t.w)); chPush(k); townSeen(); again = 1;
}
async function jnStep() { if (!ACCT || ACCT.stale || !N.ext) return; if (on) { again = 1; return } on = 1; clearTimeout(T1); again = 0; try { await giver(); await taker() } catch (e) { console.warn('town join', e?.code || e?.message); again = 6 } on = 0; if (again) T1 = setTimeout(jnStep, 1200 * again) }
// 서버의 기록이 바뀔 때마다 town.js가 부른다
function jnIn(l) { ROWS = l || {}; if (!ACCT) return; if (give() || want()) jnStep(); const p = $('panel'); if (p.hidden || !p.className.includes('fsw')) return; if ($('pbody').querySelector('.fsj')) joinList() }

function fsDo(a) {
  const i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i + 1); snd.tap(); if (k === 'new') return famNew(); if (k === 'join') return joinList(); if (k === 'wait') return waitView(); if (k === 'fam') return joinWho(v); if (k === 'me') return askMe(v); if (k === 'add1') return joinNew(v); if (k === 'give') return giveAsk(v);
  if (k === 'stop') { const w = want(), r = CARDS[myCard()]?.r; if (w && !ROWS[w] && r && Object.values(ROWS).some(q => String(q.d).includes(r) && String(q.d).includes('"gv"'))) return talk('지금 오고 있어. 조금만 기다려 줘!'); cardPut((CARDS[myCard()]?.i || []).filter(c => CARDS[c]?.i.includes(myCard())), { w: '', r: '' }); closePanel(true); return introWho() } if (!FN) return; if (k === 'sure') return famSure(); if (k === 'make') return famMake(); if (k === 'h') { FN.h = v; return famSure() }
  keepNames(); if (k === 'add') { const j = FN.l.findIndex(m => m.r === v); if (!KID(v) && j >= 0) FN.l.splice(j, 1); else if (FN.l.length >= room()) return talk('캐릭터를 더 만들 수 없어!'); else { FN.l.push({ r: v, nm: KID(v) ? '' : v, i: FN.l.filter(m => m.r === v).length % ROLE[v].length }); return drawNew(1) } } if (k === 'look') { const m = FN.l[v]; m.i = (m.i + 1) % ROLE[m.r].length } if (k === 'drop') FN.l.splice(+v, 1); drawNew();
}
$('pbody').addEventListener('click', e => { const b = e.target.closest('[data-fs]'); if (b) fsDo(b.dataset.fs) });
})();
