// 말하기: 미리 만들어 둔 AI 목소리(say/*.mp3)를 틀어 준다. 대사 목록은 say-list.js, 만드는 방법은 tools/voice/README.md
let saying = []; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ sayLv, sayPlan, sayFile, hush, say, sayWarm });
const sayKey = t => { let h = 2166136261; for (const c of new TextEncoder().encode(t)) h = Math.imul(h ^ c, 16777619) >>> 0; return h.toString(36).padStart(7, '0') };
const SAYS = new Set(SAY_LIST.match(/.{7}/g)), sayBuf = new Map(); let sayId = 0;
const topic = w => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? '은' : '는'); // 받침에 맞춰 은/는
const clip = t => [t, t + '!', t.replace(/!$/, '')].map(sayKey).find(k => SAYS.has(k));
// 대사 전체가 없으면 문장마다, 그래도 없으면 쉼표마다 나눠서 이어 읽는다. 하나라도 없으면 null
function sayPlan(t) {
  t = t.replace(/\u2060/g, '').replace(/별을 (\d+)개 모았어/, (a, n) => n > 500 ? '별을 아주 많이 모았어' : a).trim(); const one = clip(t); if (one) return [one]; const l = [];
  for (const s of t.match(/[^!?.]+[!?.]*/g) || []) { const q = clip(s.trim()); if (q) { l.push(q); continue } for (const c of s.split(',')) { const k = clip(c.trim()); if (!k) return null; l.push(k) } }
  return l.length ? l : null;
}
// 직접 지은 이름은 목소리 파일이 없다. 부르는 말과 내 이름은 빼고, 다른 사람 이름은 '친구'로 바꿔 읽는다(글자에는 이름이 그대로 나온다)
function noName(t) {
  const me = typeof N.me === 'string' ? [ME().name, ME().call] : [], ks = Object.keys(TOWN), nm = [...new Set(ks.map(k => TOWN[k].nm))].sort((a, b) => b.length - a.length), call = new Set([...me, ...nm, ...ks.map(callOf)]);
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
// 지금 나오는 목소리의 크기(0~1). 말하는 얼굴의 입이 이 크기만큼 벌어진다. 기계 음성은 크기를 알 수 없어서 일정하게 움직인다
const earBuf = new Float32Array(512);
function sayLv() {
  if (saying.length && AC?.ear) { try { AC.ear.getFloatTimeDomainData(earBuf); let s = 0; for (const v of earBuf) s += v * v; return Math.min(1, Math.sqrt(s / 512) * 6) } catch { } }
  return soundOn && window.speechSynthesis?.speaking ? .5 + Math.sin(performance.now() * .018) * .45 : 0;
}
function hush() { sayId++; for (const s of saying) try { s.stop() } catch { } saying = []; try { speechSynthesis.cancel() } catch { } }
function robotSay(t) { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = .95; u.pitch = 1.25; if (inCall() && !mustHear()) u.volume = .5; speechSynthesis.speak(u) } catch { } }
function say(t) {
  const wait = () => !mustHear() && voiceBusy(3000); if (!soundOn || wait()) return; // 마을에서 누가 말하는 중이면 글자로만 보여 준다
  hush(); t = mine(t); const id = sayId, t0 = Date.now(), l = sayPlan(t) || sayPlan(noName(t)); if (!l) { console.warn('목소리 없음:', t); return robotSay(t) }
  Promise.all(l.map(sayLoad)).then(bs => {
    if (id !== sayId || !soundOn || wait() || Date.now() - t0 > 3000) return; // 늦게 받은 말은 이미 지나간 말이라 틀지 않는다
    const c = ac(), g = c.createGain(); g.gain.value = inCall() && !mustHear() ? .5 : 1; g.connect(c.destination); if (!c.ear) { c.ear = c.createAnalyser(); c.ear.fftSize = 512 } g.connect(c.ear); let at = c.currentTime + .02;
    saying = bs.map(b => { const s = c.createBufferSource(); s.buffer = b; s.connect(g); s.start(at); at += b.duration + .06; return s }); saying.at(-1).onended = () => { if (id === sayId) saying = [] };
  }).catch(() => { if (id === sayId && Date.now() - t0 < 3000) robotSay(t) });
}
// 숫자처럼 바로 나와야 하는 말은 놀기 시작한 뒤에 조금씩 미리 받아 둔다
async function sayWarm() { for (const t of ['하나!', '둘!', '셋!', '넷!', '다섯!', '여섯!', '일곱!', '여덟!', '아홉!', '열!', '하나', '둘', '셋', '일', '이', '삼', '사', '오', '출발!', '발사!', '지금이야!', '영차!', '슝!', '썩둑!', '찰칵!', '잡았다!']) { const k = clip(t); if (k) try { await sayFile(k) } catch { return } } }
share({ topic });
})();
