// 말하기: 미리 만들어 둔 AI 목소리(say/*.mp3)를 틀어 준다. 대사 목록은 say-list.js, 만드는 방법은 tools/voice/README.md
let saying = []; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ asks, sayOn, sayNote, sayLv, sayPlan, sayCan, sayFile, sayReady, hush, sayYield, say, sayWarm, sayNo, sayAt });
const sayKey = t => { let h = 2166136261; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 16777619) >>> 0; return h.toString(36).padStart(7, '0') };
const SAYS = new Set(SAY_LIST.match(/.{7}/g)), sayBuf = new Map(); let sayId = 0;
const topic = w => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? '은' : '는'); // 받침에 맞춰 은/는
// v: 캐릭터 목소리 이름(cast.js). 없으면 안내 목소리. 같은 글이라도 목소리마다 파일이 따로 있다
const clip = (t, v) => [t, t + '!', t.replace(/!$/, '')].map(q => sayKey(v ? v + '|' + q : q)).find(k => SAYS.has(k));
// 대사 전체가 없으면 문장마다, 그래도 없으면 쉼표마다 나눠서 이어 읽는다. 숫자가 든 글은 낱말마다 나눠 본다. 하나라도 없으면 null
function sayPlan(t, v) {
  t = t.replace(/\u2060/g, '').replace(/별을 (\d+)개 모았어/, (a, n) => n > 500 ? '별을 아주 많이 모았어' : a).trim(); const one = clip(t, v); if (one) return [one]; const l = [];
  for (const s of t.match(/[^!?.]+[!?.]*/g) || []) { const q = clip(s.trim(), v); if (q) { l.push(q); continue } for (const c of s.split(',')) { if (!c.trim()) continue; const k = clip(c.trim(), v), w = k ? [k] : numPlan(c.trim(), v); if (!w) return null; l.push(...w) } }
  return l.length ? l : null;
}
// "별 241개", "공룡 3마리": 숫자는 백, 나머지로 나누고 이어진 낱말은 되도록 길게 찾는다
function numPlan(t, v) {
  if (!/\d/.test(t)) return null; const w = t.split(/\s+/).flatMap(x => { const m = x.match(/^(\d+)(개?)(\D*)$/); if (!m || +m[1] > 9999) return [x]; let n = +m[1]; const r = []; for (const u of [1000, 100]) if (n > u) { r.push(String(Math.floor(n / u) * u)); n %= u; if (!n) return [...r, ...(m[2] ? ['개'] : []), ...(m[3] ? [m[3]] : [])] } if (clip(n + m[2] + m[3], v)) return [...r, n + m[2] + m[3]]; return [...r, n + m[2], ...(m[3] ? [m[3]] : [])] }), l = [];
  for (let i = 0; i < w.length;) { let j = w.length, k; while (j > i && !(k = clip(w.slice(i, j).join(' '), v))) j--; if (j === i) return null; l.push(k); i = j } return l;
}
// 그 캐릭터의 목소리 파일이 없으면 말 전체를 안내 목소리로 읽는다(한 말 안에서 목소리가 섞이지 않게)
const planOf = (t, v) => { const l = [...new Set([t, paRaw(t)])], f = v => { for (const q of l) { const p = sayPlan(q, v); if (p) return p } return sayPlan(noName(l.at(-1)), v) }; return (v && f(v)) || f() };
// as: { v: 목소리, t: 그 캐릭터가 하는 말, head, tail: 앞뒤로 안내가 하는 말 }
const planAs = (t, as) => { if (!as?.v) return planOf(t); const l = [as.head, as.t ?? t, as.tail].map((q, i) => q ? planOf(mine(q), i === 1 ? as.v : '') : []); return l.every(Boolean) ? l.flat() : planOf(t) };
function sayCan(t, v) { t = mine(t); const r = paRaw(t); return v ? !!(sayPlan(t, v) || sayPlan(r, v) || sayPlan(noName(r), v)) : !!planOf(t) } // 목소리 파일로 읽을 수 있는 글인지(tools/check/plays.js)
// 직접 지은 이름은 목소리 파일이 없다. 부르는 말과 내 이름은 빼고, 다른 사람 이름은 '친구'로 바꿔 읽는다(글자에는 이름이 그대로 나온다)
function noName(t) {
  const me = typeof N.me === 'string' ? [rawNm(N.me), callOf(N.me)] : [], ks = Object.keys(TOWN), nm = [...new Set(ks.map(k => TOWN[k].nm))].sort((a, b) => b.length - a.length), call = new Set([...me, ...nm, ...ks.map(callOf)]);
  return (t.match(/[^!?.]+[!?.]*/g) || []).map(s => s.split(',').filter(c => { const q = c.trim().replace(/[!?.]+$/, ''); return !call.has(q) && !me.some(n => q.includes(n)) && !nm.some(n => q.includes('나는 ' + n)) }).map(c => nm.reduce((x, n) => x.replace(new RegExp(n + '(이랑|랑|이네|이(?= )|가(?= ))?', 'g'), (m, j) => '친구' + (!j ? '' : j === '이네' ? '네' : j.endsWith('랑') ? '랑' : '가')), c).replace('친구네 집', '친구 집')).join(',').trim()).filter(s => /[가-힣]/.test(s)).join(' ');
}
async function sayFile(k) { // 한 번 받은 목소리는 기기에 두고 다시 받지 않는다
  const u = `say/${k}.mp3`; let box = null, r = null; try { box = await caches.open('say-1'); r = await box.match(u) } catch { }
  if (!r) { r = await fetch(u); if (!r.ok) throw Error(u); box?.put(u, r.clone()).catch(() => { }) } return r.arrayBuffer();
}
function sayLoad(k) {
  let p = sayBuf.get(k); if (p) sayBuf.delete(k); else { p = sayFile(k).then(b => new Promise((ok, no) => ac().decodeAudioData(b, ok, no))); p.catch(() => sayBuf.delete(k)) }
  sayBuf.set(k, p); if (sayBuf.size > 60) sayBuf.delete(sayBuf.keys().next().value); return p;
}
/* 읽는 순서. 새로 나온 말이 하던 말을 끊는 것이 보통이고, o로 바꾼다
   must: 친구가 말하고 있어도 읽는다(눌러서 듣는 글, 미션). keep: 하던 말이 끝나면 읽고, 다 읽을 때까지 다른 말이 끊지 못한다(미션)
   raw: 사람이 쓴 글이라 기기 목소리로 그대로 읽는다. 아래 글씨로는 나오지 않는다
   see: 화면 아래에 보일 글(없으면 목소리만). on: 같은 글이 이미 적힌 것. 아래 글씨 대신 읽는 동안 그것이 조금 커진다
   soft: 다른 말이 있으면 읽지 않는다. done(ok): 다 읽었으면 1, 끊겼거나 읽지 못했으면 0
   친구가 말하는 중이면 버리지 않고 기다렸다가, 4초가 지나도 조용해지지 않으면 읽는다 */
let cur = null, line = [], tickT = 0, sayCnt = 0, sayT = -1e9, pressT = -1e9;
addEventListener('click', e => { if (e.target.closest?.('button')) pressT = performance.now() }, true); // 단추를 누르면 하던 말을 바로 끊어도 된다
function sayNo() { return sayCnt } function sayAt() { return sayT }
function sayOn() { return !!cur || $('toast').classList.contains('on') } // 지금 말하는 중인가(글이 나오지 않는 말도)
function end(ok) { const c = cur; cur = null; if (!c) return; clearTimeout(c.t1); c.el?.classList.remove('saying'); if (c.cap) capEnd(); c.o.done?.(ok) }
/* ---------- 아래 글씨(#toast) ----------
   할 일, 하는 법, 물어보는 말처럼 아이가 무언가 해야 하는 말만 화면 아래에 대화창과 같은 모양으로 작게 나온다. 감탄, 칭찬, 숫자 세기는 목소리로만 한다
   talk의 글은 asks가 고르고, say는 see를 준 것만 나온다. 말이 끝나면 사라지고, 소리를 꺼도 읽을 만큼 나온다. 누르는 것을 막지 않는다
   같은 글이 이미 보이면(대화창, 미션, 놀이 제목, 큰 숫자) 또 띄우지 않는다. 말이 바로 이어지면 꺼졌다 켜지지 않고 글만 바뀐다 */
const ASK = [/\?/, /(?:자|봐|줘|이리 와|세요|해야 해|안 돼|모자라|없어|꽉 찼어|가득해|않아)[!.]*$/, /(?:누르면|밀면|벌리면|문지르면|허락하면|찍어야|있어야|수 있어)/], NOASK = /잘 자[!.]*$|^(?:우와|와|어서 와)[!.]*$/;
function asks(t) { return (t.match(/[^!?.]+[!?.]*/g) || []).some(s => !NOASK.test(s.trim()) && ASK.some(r => r.test(s.trim()))) }
let capAt = -1e9, noteAt = -1e9;
const capRead = t => 900 + t.length * 65, flat = s => s.toLowerCase().replace(/[^가-힣ㄱ-ㅣa-z0-9]/g, ''), seen = e => e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
function capOn(t) { const b = $('toast'); clearTimeout(toastT); if (b.textContent !== t) { b.textContent = t; b.classList.toggle('long', t.length > 34) } b.classList.add('on'); capAt = performance.now(); if (mode === 'mini') b.style.setProperty('--cl', Math.round(Math.min($('mini-info').getBoundingClientRect().right, innerWidth * .5) + 12) + 'px') }
function capOff() { $('toast').classList.remove('on') }
function capEnd() { clearTimeout(toastT); toastT = setTimeout(capOff, Math.max(650, capRead($('toast').textContent) - (performance.now() - capAt))) }
function capDup(t) { if (seen($('count')) || seen($('clgo'))) return true; const l = t.split(/[!?.]+/).map(flat).filter(Boolean); return ['chiptext', 'mini-info', 'now', 'numq', ...(CHAT.on ? ['chat'] : [])].some(i => { const e = $(i), s = seen(e) && flat(i === 'chat' ? CHAT.s.join('') : e.textContent); return s && l.every(q => q.length > 3 ? s.includes(q) : s === q) }) }
function sayNote(t) { if (cur?.o.keep && cur.cap) return; capOn(mine(t)); noteAt = capAt; if (cur) cur.cap = 1; else toastT = setTimeout(capOff, Math.max(2600, capRead(t))) } // 소리 없이 글만. 바로 이어서 하는 말은 이 글을 그대로 두고 나온다
function capSay(t, o) { // 말이 시작될 때
  if (seen(o.on)) { cur.el = o.on; o.on.classList.add('saying'); return } if (performance.now() - noteAt < 80) { clearTimeout(toastT); cur.cap = 1; return }
  const s = o.raw ? '' : o.see; if (seen($('chip')) && flat(t) && flat($('chiptext').textContent).includes(flat(t))) { cur.el = $('chip'); cur.el.classList.add('saying'); if ($('toast').classList.contains('on')) capEnd(); return } if (s && !capDup(s)) { capOn(mine(s)); cur.cap = 1 } else if ($('toast').classList.contains('on')) capEnd();
}
function stop() { sayId++; for (const s of saying) try { s.stop() } catch { } saying = []; try { speechSynthesis.cancel() } catch { } end(0) }
function hush() { const l = line; line = []; if (cur?.cap) capOff(); stop(); for (const q of l) q.o.done?.(0) }
// 친구가 말하기 시작하면 자리를 비켜 주고, 조용해지면 처음부터 다시 읽는다. 두 번은 비키지 않는다
function sayYield() { if (!soundOn || !cur || cur.o.must) return; const { t, o } = cur; cur.o = {}; stop(); if (o.soft) return o.done?.(0); line.unshift({ t, o: { ...o, must: 1 }, at: performance.now(), yield: 1 }); tick() }
const friendOn = o => soundOn && !o.must && !mustHear() && voiceBusy(1500);
function tick() {
  clearTimeout(tickT); const n = performance.now(); line = line.filter(q => q.o.keep || n - q.at < 9000 || void q.o.done?.(0)); const q = line[0]; if (!q) return;
  if (!cur && (n - q.at > 4000 || !(q.yield ? voiceBusy(1500) && !mustHear() : friendOn(q.o)))) { line.shift(); start(q.t, q.o) } if (line.length) tickT = setTimeout(tick, 150);
}
// 지금 나오는 목소리의 크기(0~1). 말하는 얼굴의 입이 이 크기만큼 벌어진다. 기계 음성은 크기를 알 수 없어서 일정하게 움직인다
const earBuf = new Float32Array(512);
function sayLv() {
  if (saying.length && AC?.ear) { try { AC.ear.getFloatTimeDomainData(earBuf); let s = 0; for (const v of earBuf) s += v * v; return Math.min(1, Math.sqrt(s / 512) * 6) } catch { } }
  return soundOn && window.speechSynthesis?.speaking ? .5 + Math.sin(performance.now() * .018) * .45 : 0;
}
function robotSay(t, id) {
  const fin = () => { if (id === sayId) end(1) }; try { const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .95; u.pitch = 1.25; if (inCall() && !mustHear()) u.volume = .5; u.onend = u.onerror = fin; speechSynthesis.speak(u) } catch { }
  if (cur) cur.t1 = setTimeout(fin, t.length * 260 + 2500);
}
function say(t, o = {}) {
  sayCnt++; sayT = performance.now(); if (!soundOn) { o.done?.(0); o = { ...o, done: null } } if (o.soft && (cur || line.length || friendOn(o))) return void o.done?.(0);
  const press = sayT - pressT < 400; if (press) { const l = line; line = []; for (const q of l) q.o.done?.(0) }
  if ((cur && !press && (cur.o.keep || o.keep)) || (line.some(q => q.o.keep) && !press) || friendOn(o)) { const off = line.filter(q => o.keep || !q.o.keep); line = line.filter(q => !off.includes(q)); for (const q of off) q.o.done?.(0); line.push({ t, o, at: sayT }); if (!cur && !o.raw && !o.on && o.see && !capDup(o.see)) { capOn(mine(o.see)); toastT = setTimeout(capOff, capRead(t)) } return tick() } // 친구 말이 끝나기를 기다리는 동안에도 글은 바로 보인다
  start(t, o);
}
function start(t, o) {
  stop(); if (!o.raw) t = mine(t); cur = { t, o }; capSay(t, o); const id = sayId; if (!soundOn || document.hidden) return void (cur.t1 = setTimeout(() => { if (id === sayId) end(1) }, capRead(t))); // 소리를 껐거나 화면 밖이면 읽을 만큼 글만 보인다
  const t0 = Date.now(), max = o.must || o.keep ? 8000 : 3000, l = o.raw ? null : planAs(t, o.as); if (!l) { if (!o.raw) console.warn('목소리 없음:', t); return robotSay(t, id) } // raw: 사람이 쓴 글(msg.js). 바꾸지 않고 기기 목소리로 읽는다
  cur.t1 = setTimeout(() => { if (id === sayId) { sayId++; end(0) } }, max + 500);
  Promise.all(l.map(sayLoad)).then(bs => {
    if (id !== sayId) return; if (!soundOn || document.hidden || Date.now() - t0 > max) return end(0); // 늦게 받은 말은 이미 지나간 말이라 틀지 않는다
    const c = ac(), g = c.createGain(); g.gain.value = inCall() && !mustHear() ? o.must ? .85 : .5 : 1; g.connect(c.destination); if (!c.ear) { c.ear = c.createAnalyser(); c.ear.fftSize = 512 } g.connect(c.ear); let at = c.currentTime + .02; const a0 = at;
    saying = bs.map(b => { const s = c.createBufferSource(); s.buffer = b; s.connect(g); s.start(at); at += b.duration + .06; return s }); const fin = () => { if (id === sayId) { saying = []; end(1) } }; saying.at(-1).onended = fin; clearTimeout(cur.t1); cur.t1 = setTimeout(fin, (at - a0) * 1000 + 1500);
  }).catch(() => { if (id !== sayId) return; if (Date.now() - t0 < max) robotSay(t, id); else end(0) });
}
function sayReady(t) { for (const k of planOf(mine(t)) || []) sayLoad(k).catch(() => { }) } // 곧 읽을 글을 미리 받아 둔다
// 숫자처럼 바로 나와야 하는 말은 놀기 시작한 뒤에 조금씩 미리 받아 둔다
async function sayWarm() { for (const t of ['하나!', '둘!', '셋!', '넷!', '다섯!', '여섯!', '일곱!', '여덟!', '아홉!', '열!', '하나', '둘', '셋', '일', '이', '삼', '사', '오', '출발!', '발사!', '지금이야!', '영차!', '슝!', '썩둑!', '찰칵!', '잡았다!']) { const k = clip(t); if (k) try { await sayFile(k) } catch { return } } }
share({ topic, planAs });
})();
