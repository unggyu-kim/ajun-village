// 글 채팅: 같은 마을에 있는 사람끼리 짧은 글과 그림 대답을 주고받는다. 글은 어른 캐릭터만 쓰고, 아이는 그림을 누른다. 온 글은 머리 위 말풍선과 최근 대화에 나온다
// 서버 규칙(database.rules.json의 chat, chatat)이 아직 올라가지 않았으면 단추가 나오지 않고 나머지는 그대로다. 사람이 쓴 글은 늘 textContent로만 넣는다
(() => {
share({ mgStart, mgStop, mgSet });
Object.assign(IC, { msg: '<path d="M8 7h32q5 0 5 5v18q0 5-5 5H24L12 44v-9H8q-5 0-5-5V12q0-5 5-5z" fill="#3f9df5"/><circle cx="14" cy="21" r="3.4" fill="#fff"/><circle cx="24" cy="21" r="3.4" fill="#fff"/><circle cx="34" cy="21" r="3.4" fill="#fff"/>', send: '<path d="M5 8l39 16L5 40l5-13 16-3-16-3z" fill="#fff"/>' });
const DAY = 864e5, KEEP = 40, LONG = 100, GAP = 1700; // 규칙: 하루가 지나면 누구나 지울 수 있고, 100자까지, 1.5초에 하나
// 그림 대답. 번호로 주고받으므로 순서를 바꾸지 말고 뒤에 더한다(99까지). [말, 그림(ico 이름 또는 표정), 몸짓]
const PICS1 = [['안녕!', 'hand', 'hop'], ['같이 놀자!', 'net', 'hop'], ['사랑해!', 'heart', 'hop'], ['좋아!', 'check', 'nod'], ['아니야!', 'x', 'tilt'], ['고마워!', 'gift', 'nod'], ['하하하!', ':joy', 'laugh'], ['배고파!', 'eat', 'tilt'], ['졸려!', 'zzz', 'nod'], ['이리 와!', 'flag', 'hop']];
// ok: 서버가 허락했는지, L: 최근 대화(열쇠마다), B: 지금 떠 있는 말풍선, n: 안 본 글 수
const MG = { set: { off: 0, rd: 0, ...load('msg', {}) }, ok: 0, L: new Map(), B: new Map(), n: 0, ready: 0, ref: null, gen: 0, sent: 0, q: Promise.resolve() };
const adult = () => { try { return !!oldOf(N.me ?? 0) } catch { return false } }, inTown = () => started && !document.hidden && ['town', 'home'].includes(mode) && !document.body.classList.contains('cover') && !edit;
const whoOf = w => /^\d+$/.test(w) ? +w : w, nameOf = m => m.u === N.uid ? ME().name : nmOf({ n: whoOf(m.w) }).replace(/\u2060/g, ''), rOf = m => N.R[m.u];
const faceOf1 = (m, v = '') => { try { const r = rOf(m), n = whoOf(m.w); return m.u === N.uid && n === (N.me ?? 0) ? faceFor(n, S.wear, undefined, v) : r && r.d.n === n ? faceFor(n, wearOf(r.d.w), undefined, v) : typeof n === 'string' && !TOWN[n] ? '' : faceFor(n, wearFor(n), undefined, v) } catch { return '' } };
const pic1 = (i, m) => { const p = PICS1[i]; if (!p) return ico('heart'); if (p[1][0] !== ':') return ico(p[1]); const s = faceOf1(m || { u: N.uid, w: String(N.me ?? 0) }, p[1].slice(1)); return s ? `<img alt="" src="${s}">` : ico('heart') }, wordOf = m => m.p === undefined ? m.m : PICS1[m.p]?.[0] || '안녕!';

/* ---------- 화면 ---------- */
const btn = document.createElement('button'), box = document.createElement('section'), tip = document.createElement('div'), sky = document.createElement('div');
btn.id = 'b-msg'; btn.hidden = true; btn.setAttribute('aria-label', '글과 그림으로 말하기'); btn.innerHTML = ico('msg') + '<i hidden></i>'; box.id = 'msgbox'; box.hidden = true; box.dataset.noread = ''; box.setAttribute('aria-label', '마을 대화'); tip.id = 'msgtip'; tip.hidden = true; tip.dataset.noread = ''; tip.setAttribute('role', 'status'); sky.id = 'msgsky'; sky.setAttribute('aria-hidden', 'true');
box.innerHTML = `<div class="ml" role="log"></div><p class="mn" role="status" hidden></p><div class="mp">${PICS1.map((p, i) => `<button data-mg="${i}" aria-label="${p[0]}"><i></i><span>${p[0]}</span></button>`).join('')}</div><form class="mf"><input id="msgin" maxlength="${LONG}" autocomplete="off" enterkeyhint="send" placeholder="하고 싶은 말을 써 주세요" aria-label="보낼 글"><button class="ms" aria-label="보내기">${ico('send')}</button></form><button id="msg-x" aria-label="닫기">${ico('x')}</button>`;
document.body.append(btn, box, tip, sky); const ml = box.querySelector('.ml'), mn = box.querySelector('.mn'), input = box.querySelector('input');
const note = (t = '') => { mn.textContent = t; mn.hidden = !t };
const mini1 = (m, k) => { const i = document.createElement('i'); i.innerHTML = k; return i };
function bell() { btn.hidden = !MG.ok || MG.set.off || !started; const i = btn.querySelector('i'); i.hidden = !MG.n; i.textContent = MG.n > 9 ? '9+' : MG.n; if (btn.hidden) shut() }
const when = t => new Date(t - N.off).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' });
function row(k, m) { // 최근 대화 한 줄
  const d = document.createElement('div'), me = m.u === N.uid, im = document.createElement('img'), b = document.createElement('b'), t = document.createElement('p'), s = document.createElement('small'); d.className = me ? 'my1' : ''; d.dataset.k = k; const f = faceOf1(m); im.alt = ''; if (f) im.src = f; b.textContent = nameOf(m); s.textContent = when(m.t); t.textContent = wordOf(m); if (m.p !== undefined) t.prepend(mini1(m, pic1(m.p, m))); d.append(im, b, t, s);
  if (me) { const x = document.createElement('button'); x.className = 'md'; x.setAttribute('aria-label', '내 글 지우기'); x.innerHTML = ico('trash'); d.append(x) } return d;
}
function draw() { if (box.hidden) return; const l = [...MG.L].filter(([, m]) => nowS() - m.t < DAY).sort((a, b) => a[1].t - b[1].t); ml.replaceChildren(...l.map(([k, m]) => row(k, m))); if (!l.length) { const p = document.createElement('p'); p.className = 'no'; p.textContent = '아직 나눈 말이 없어요'; ml.append(p) } ml.scrollTop = ml.scrollHeight }
function openMsg() {
  const a = adult(); MG.n = 0; box.classList.toggle('kid', !a); box.querySelectorAll('[data-mg]').forEach(b => { b.firstElementChild.innerHTML = pic1(+b.dataset.mg) }); note(); tip.hidden = true; box.hidden = false; document.body.classList.add('msg'); bell(); draw(); P.held = 0;
  if (!a) say('그림을 누르면 친구한테 보여!'); else if (matchMedia('(pointer:fine)').matches) input.focus(); // 손가락으로 쓰는 기기에서는 글 칸을 눌렀을 때만 자판이 나온다
}
function shut() { if (box.hidden) return; input.blur(); box.hidden = true; document.body.classList.remove('msg') }
btn.onclick = () => { snd.tap(); if (box.hidden) openMsg(); else shut() };
// 마을을 누르면 닫고 바로 논다. 쓰던 글은 남아 있다
gl.addEventListener('pointerdown', shut, true); box.querySelector('.ms').addEventListener('pointerdown', e => e.preventDefault()); // 보내기를 눌러도 자판이 내려가지 않게
box.addEventListener('click', e => {
  const b = e.target.closest('button'), r = e.target.closest('.ml>div'); if (b?.id === 'msg-x') { snd.tap(); return shut() }
  if (b?.dataset.mg) { const i = +b.dataset.mg; snd.tap(); say(PICS1[i][0]); send({ p: i }); if (!adult()) shut(); return }
  if (b?.className === 'md') { snd.tap(); MG.ref?.child(r.dataset.k).remove().catch(() => note('지우지 못했어요. 잠시 뒤에 다시 눌러 주세요.')); return } if (r && !b) { const m = MG.L.get(r.dataset.k); if (m) readMsg(m, { must: 1 }) }
});
input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.stopImmediatePropagation() }); // 한글을 아직 만드는 중의 엔터는 보내기가 아니다
box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const t = input.value.replace(/\s+/g, ' ').trim().slice(0, LONG); if (!t || !adult()) return; input.value = ''; send({ m: t }).then(ok => { if (!ok && !input.value) input.value = t }) });
for (const [e, on] of [['focus', 1], ['blur', 0]]) input.addEventListener(e, () => { box.classList.toggle('typing', !!on); setTimeout(() => { ml.scrollTop = ml.scrollHeight }, 50) });

/* ---------- 보내기: 너무 빨리 누르면 규칙이 막으므로 간격을 두고 차례로 보낸다 ---------- */
let wait = 0;
function send(v) {
  if (!MG.ok || !MG.ref || wait > 3) return Promise.resolve(false); wait++; const g = MG.gen, run = async () => {
    const d = MG.sent + GAP - Date.now(); if (d > 0) await new Promise(ok => setTimeout(ok, d)); if (g !== MG.gen) return false; MG.sent = Date.now();
    const id = MG.ref.push().key, t = firebase.database.ServerValue.TIMESTAMP, who = typeof N.me !== 'string' ? String(N.me || 0) : N.ext && !PEND[N.me] ? N.me : '13';
    try { await slow(MG.ref.parent.update({ ['chat/' + id]: { ...v, u: N.uid, w: who, t }, ['chatat/' + N.uid]: { i: id, t } })); note(); return true } catch (e) { console.warn('net msg', e?.code || e?.message); note('보내지 못했어요. 잠시 뒤에 다시 보내 주세요.'); return false }
  }; const p = MG.q.then(run).finally(() => { wait-- }); MG.q = p.catch(() => { }); return p;
}

/* ---------- 받기 ---------- */
function mgStart() { // 마을에 들어갈 때마다(net.js). 규칙이 없으면 거절되고, 10분 뒤에 다시 물어본다
  mgStop(); if (!N.on || MG.set.off) return; const g = ++MG.gen, ref = N.db.ref(`rooms/${N.code}/chat`), q = MG.all = ref.orderByChild('t').startAt(nowS() - DAY).limitToLast(KEEP); MG.ref = ref;
  const no = e => { if (g !== MG.gen) return; if (!isNo(e)) console.warn('net msg', e?.code || e?.message); mgStop(); MG.again = setTimeout(mgStart, 6e5) };
  q.on('child_added', s => { if (g === MG.gen) got(s.key, s.val()) }, no); q.on('child_changed', s => { if (g === MG.gen && MG.L.has(s.key)) { MG.L.set(s.key, s.val()); draw() } }, no); q.on('child_removed', s => { if (g === MG.gen) { MG.L.delete(s.key); draw() } }, no);
  q.once('value').then(() => { if (g !== MG.gen) return; MG.ready = MG.ok = 1; bell(); sweep() }, no);
}
function mgStop() { MG.gen++; clearTimeout(MG.again); MG.all?.off(); MG.all = MG.ref = null; MG.ok = MG.ready = MG.n = 0; MG.L.clear(); for (const u of [...MG.B.keys()]) pop(u); tip.hidden = true; bell() }
async function sweep() { if (!MG.ref) return; try { const s = await MG.ref.orderByChild('t').endAt(nowS() - DAY - 5000).limitToFirst(100).once('value'), u = {}; s.forEach(c => { u[c.key] = null }); if (Object.keys(u).length) await MG.ref?.update(u) } catch (e) { console.warn('net msg', e?.code || e?.message) } } // 하루 지난 글 지우기
setInterval(() => { if (MG.ok) { for (const [k, m] of MG.L) if (nowS() - m.t > DAY) MG.L.delete(k); sweep() } }, 36e5);
function got(k, m) {
  if (!m || typeof m.u !== 'string' || typeof m.w !== 'string' || typeof m.t !== 'number' || (typeof m.m !== 'string' && typeof m.p !== 'number')) return; MG.L.set(k, m); draw(); if (!MG.ready || nowS() - m.t > 60000) return; const me = m.u === N.uid;
  if (!me && box.hidden) { MG.n++; bell() } if (!inTown()) return; if (!me) tone(880, 1180, 0, .16, 'sine', .08);
  const b = bodyOf(m.u), act = PICS1[m.p]; if (act && b) { try { b.k.act(act[2]); if (act[1][0] === ':') b.k.feel(act[1].slice(1), 3) } catch { } } if (b && onView(b)) bubble(m); else if (!me) peek(m); if (!me && (MG.set.rd === 1 || (!MG.set.rd && !adult()))) readMsg(m, { keep: 1 });
}
// 그림 대답은 미리 만든 목소리로, 쓴 글은 무슨 말이 올지 몰라서 기기의 목소리로 읽는다
function readMsg(m, o) { if (m.p !== undefined) return say(wordOf(m), { ...o, see: '' }); const t = m.m.replace(/https?:\/\/\S+/g, ' 링크 ').replace(/ㅋ+/g, ' 크크 ').replace(/ㅎ+/g, ' 흐흐 ').replace(/[ㅠㅜ]+/g, ' 흑흑 ').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ' ').trim(); if (/[가-힣\w]/.test(t)) say(`${nameOf(m)}. ${t}`, { ...o, raw: 1 }) }
// 아이폰은 손가락으로 누른 순간에 한 번 말해 두어야 나중에 저절로 온 글도 읽을 수 있다
addEventListener('click', function f() { if (!MG.ok || !window.speechSynthesis) return; removeEventListener('click', f, true); try { if (!speechSynthesis.speaking) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u) } } catch { } }, true);

/* ---------- 말풍선: 말한 사람 머리 위를 따라다닌다. 안 보이는 곳에 있으면 단추 옆에 잠깐 나온다 ---------- */
const V3 = new T.Vector3(), bodyOf = u => u === N.uid ? { g: kid.g, k: kid, y: 3.15 } : N.R[u] ? { g: N.R[u].g, k: N.R[u].k, y: N.R[u].spk?.visible ? 4.35 : 3.65 } : null;
function spot(b) { let o = b.g; while (o) { if (!o.visible) return null; if (o === scene()) break; o = o.parent } if (!o) return null; b.g.localToWorld(V3.set(0, b.y, 0)).project(cam); return V3.z > 1 ? null : [(V3.x + 1) / 2 * gl.clientWidth, (1 - V3.y) / 2 * gl.clientHeight] }
const onView = b => { const p = spot(b); return !!p && p[0] > 0 && p[0] < gl.clientWidth && p[1] > -60 && p[1] < gl.clientHeight };
const life = m => Math.min(12000, 4000 + wordOf(m).length * 110);
function bubble(m) { pop(m.u); const e = document.createElement('div'); e.textContent = wordOf(m); if (m.p !== undefined) { e.className = 'pic'; e.prepend(mini1(m, pic1(m.p, m))) } sky.append(e); MG.B.set(m.u, { e, end: performance.now() + life(m) }); if (MG.B.size === 1) requestAnimationFrame(float) }
function pop(u) { const b = MG.B.get(u); if (b) { b.e.remove(); MG.B.delete(u) } }
function float() {
  // 새 말풍선이 제자리에 있고, 겹치는 먼저 것은 그 위로 올라간다
  const t = performance.now(), on = inTown(), put = []; for (const [u, q] of [...MG.B].reverse()) { const b = bodyOf(u); if (!b || t > q.end) { pop(u); continue } const p = on && spot(b); q.e.style.visibility = p ? '' : 'hidden'; if (!p) continue; const w = q.e.offsetWidth / 2 + 8, h = q.e.offsetHeight + 12, x = clamp(p[0], w, Math.max(w, gl.clientWidth - w)); let y = p[1]; for (const o of put) if (Math.abs(x - o.x) < w + o.w - 8 && y > o.y - o.h && y - h < o.y) y = o.y - o.h; y = Math.max(h, y); put.push({ x, y, w, h }); q.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)` }
  if (MG.B.size) requestAnimationFrame(float);
}
function peek(m) { if (!box.hidden || btn.hidden) return; const b = document.createElement('b'), s = document.createElement('span'); b.textContent = nameOf(m); s.textContent = wordOf(m); if (m.p !== undefined) s.prepend(mini1(m, pic1(m.p, m))); tip.replaceChildren(b, s); tip.hidden = false; clearTimeout(peek.t); peek.t = setTimeout(() => { tip.hidden = true }, life(m)) }

/* ---------- 부모님 설정(parent.js) ---------- */
const mgPart = b => `<section><h3>글 채팅</h3><div class="ptrow">${b('mg', 0, !MG.set.off, '켜기')}${b('mg', 1, MG.set.off, '끄기')}</div><div class="ptrow">${['아이일 때만 읽기', '늘 읽기', '읽지 않기'].map((n, i) => b('mr', i, MG.set.rd === i, n)).join('')}</div><p>${N.on && !MG.set.off && !MG.ok ? '아직 서버가 준비되지 않아서 글 채팅 단추가 보이지 않아요. ' : ''}어른 캐릭터만 글을 쓸 수 있고, 아이는 그림으로 대답해요. 마을 비밀번호를 넣은 사람끼리만 보이고, 하루가 지난 글은 지워요. 이 기기에만 적용돼요.</p></section>`;
function mgSet(k, v) { if (k === 'mr') MG.set.rd = v; else { MG.set.off = v; if (v) mgStop(); else mgStart() } save('msg', MG.set) }
setInterval(() => { if (btn.hidden === !!(MG.ok && !MG.set.off && started)) bell(); if (!box.hidden && !inTown()) shut() }, 500);
share({ MG, PICS1, mgPart });
})();
