// 글씨 읽어 주기: 글씨를 못 읽는 아이도 놀 수 있게, 화면에 나온 글씨를 읽어 준다
/* 새 화면을 만들 때 따로 할 일은 없다. 게임이 그 자리에서 say나 talk로 말하지 않았을 때만 여기서 읽는다.
   1) panel()로 연 화면은 제목과 안내(.note)를 읽고, 위의 스피커 단추를 누르면 글씨를 차례로 읽는다
   2) 글씨나 글씨가 있는 단추를 누르면 그 글씨를 읽는다   3) 미션 글(#chip)이 바뀌면 읽는다   4) 가까이 가면 뜨는 단추(#b-go)는 잠깐 서 있으면 읽는다
   부모님이 보는 화면(.par, .acct)과 패치 노트(.notes), 꽃동산(.gpics)은 읽지 않는다. data-noread를 붙인 곳도 읽지 않는다
   목소리 파일이 없는 글은 기기의 기계 음성으로 읽는다. 목소리 만들기는 tools/voice/README.md */
(() => {
share({ readText, readAll, signTap });
const RNO = '.par,.notes,.acct,.gpics,#login,[data-noread],input,#chat,#now,#keys,#joy,#ver', HAN = /[가-힣]/, RSTAR = 'M24 4l6 13 14 2', RICON = '#hud,.bar,#editbar,#itemtools,#skies,#panel,#introrow';
const gone = e => { if (e.hidden) return true; const c = getComputedStyle(e); return c.display === 'none' || c.visibility === 'hidden' };
function raw1(n) { // 보이는 글자만 모은다. 따로 떨어진 글은 줄을 나눈다
  let s = ''; for (const c of n.childNodes) {
    if (c.nodeType === 3) { s += c.data; continue } if (c.nodeType !== 1) continue; if (c.tagName.toLowerCase() === 'svg') { if (c.innerHTML.includes(RSTAR)) s += ' ⭐'; continue }
    if (c.getAttribute('aria-hidden') === 'true' || gone(c)) continue; const w = raw1(c); s += getComputedStyle(c).display.startsWith('inline') ? w : `\n${w}\n`;
  } return s;
}
// 눈으로 보는 글을 귀로 듣는 말로 바꾼다: ⭐×15 → 별 15개, 3 / 40 → 40개 중에서 3개
const spoken = s => s.replace(/⭐\s*[×xX*]?\s*(\d+)(?!\d|\s*\/)개?/g, ' 별 $1개 ').replace(/(\d+)\s*\/\s*(\d+)/g, '$2개 중에서 $1개').replace(/\d+:\d+|[\p{Extended_Pictographic}\uFE0F×+−·→…]/gu, ' ').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => /[가-힣\w]/.test(l)).reduce((a, l) => a + (!a ? '' : /[.!?,]$/.test(a) ? ' ' : ', ') + l, '');
function readText(e, star = true) { const s = raw1(e); return spoken(star ? s : s.replace(/⭐\s*[×xX*]?\s*\d+/g, '')) }
const exitB = b => /-x$/.test(b.id) || b.id === 'b-read' || /^(닫기|나가기|뒤로|그만)/.test(b.getAttribute('aria-label') || '');
const nameOf = (b, star) => readText(b, star) || (!exitB(b) && b.getAttribute('aria-label')) || '';
const BLOCK = 'button,p,div,section,li,h2,h3,ul,figure,img,canvas,input', leaf = e => !e.querySelector(BLOCK) && /\S/.test(e.textContent);

/* ---------- 차례로 읽기: 화면판 위의 스피커 단추 ---------- */
function readAll(root = $('panel')) { // 읽을 글 목록 [{ e, t }]. 검사 도구(tools/check/plays.js)도 이것으로 목소리 없는 글을 찾는다
  const l = [], star = !root.matches('.miss'), seen = new Set(), put = (e, t) => { if (t && (HAN.test(t) || /\d/.test(t)) && !seen.has(t)) { seen.add(t); l.push({ e, t }) } };
  (function walk(e) {
    if (e.matches(RNO) || gone(e) || e.tagName.toLowerCase() === 'svg' || e.getAttribute('aria-hidden') === 'true') return; if (e.matches('button,[role=button]')) return exitB(e) ? 0 : put(e, nameOf(e, star)); if (leaf(e)) return put(e, readText(e)); for (const c of e.children) walk(c);
  })(root); return l;
}
const RD = { on: 0, e: null }, lit = e => { RD.e?.classList.remove('reading'); RD.e = e; e?.classList.add('reading') };
function readOff() { RD.on = 0; lit(null); $('b-read').classList.remove('on') }
function readRun() {
  const top = $('pbody').getBoundingClientRect().top, all = readAll(), l = $('pbody').scrollTop > 20 ? all.filter(q => q.e.getBoundingClientRect().bottom > top + 20 && $('pbody').contains(q.e)) : all, me = RD.on = {}; $('b-read').classList.add('on');
  const go = i => { const q = l[i]; if (RD.on !== me) return; if (!q || !q.e.isConnected) return readOff(); lit(q.e); q.e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (l[i + 1]) sayReady(l[i + 1].t); say(q.t, { must: 1, done: ok => { if (RD.on !== me) return; if (ok) setTimeout(go, 180, i + 1); else readOff() } }) }; go(0);
}
$('b-read').onclick = () => { if (RD.on) { readOff(); return hush() } if (!soundOn) return void talk('소리가 꺼져 있어!', true); readRun() };

/* ---------- 누르면 읽기 ---------- */
let lastT = '', lastAt = -1e9; const tell = (e, t, o) => { if (RD.on) readOff(); lit(e); say(t, { ...o, done: () => { if (RD.e === e && !RD.on) lit(null) } }) };
const unitOf = e => { const b = e.closest('button,[role=button]') || e.closest('#starbox,#chip'); if (b) return b.id === 'chip' ? $('chiptext') : b; if (/^(img|svg|path|circle|rect)$/i.test(e.tagName)) e = e.closest('figure,.mem,p,span') || e; while (e && e !== document.body && !(leaf(e) || e.matches('figure,.mem'))) { if (e.querySelector('button,p,div')) return null; e = e.parentElement } return e === document.body ? null : e };
addEventListener('click', ev => {
  const e = ev.target; if (!(e instanceof Element) || e.closest(RNO) || e === gl) return; const u = unitOf(e); if (!u || u.disabled || u.id === 'b-read') return; const t0 = readText(u), t = t0 || (u.matches(RICON.split(',').map(q => q + ' button').join()) ? nameOf(u) : ''), n = sayNo(), at = performance.now(); if (!t || !(HAN.test(t) || /\d/.test(t))) return;
  if (t === lastT && at - lastAt < (t0 ? 1200 : 5000)) return; setTimeout(() => { if (sayNo() !== n) return; lastT = t; lastAt = at; tell(u, t, { must: 1 }) }, 60); // 누른 단추가 스스로 말하면 그 말이 먼저다
}, true);
// 아래 글씨는 조이스틱을 가리지 않게 눌리지 않는 글이라, 그 자리를 톡 눌렀는지 직접 본다
let tipD = null; const onTip = e => { if (mode === 'mini') return false; const b = $('toast'), r = b.getBoundingClientRect(); return b.classList.contains('on') && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom };
addEventListener('pointerdown', e => { tipD = onTip(e) ? { t: performance.now(), x: e.clientX, y: e.clientY, s: $('toast').textContent } : null }, true);
addEventListener('pointerup', e => { const d = tipD; tipD = null; if (d && e.target === gl && performance.now() - d.t < 500 && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 14) { const n = sayNo(); setTimeout(() => { if (sayNo() === n) say(d.s, { must: 1 }) }, 60) } }, true);
// 마을에 세워 둔 간판(lib.js의 sign). tapDo가 다른 것을 누르지 않았을 때 부른다
function signTap() {
  const up = m => { for (let o = m; o; o = o.parent) { if (!o.visible) return false; if (o === scene()) return true } return false }; ray.setFromCamera(v2, cam);
  const q = ray.intersectObjects(SIGNS.filter(up), false)[0]; if (q && q.distance < 60) { snd.tap(); say(q.object.userData.says, { must: 1 }) }
}

/* ---------- 저절로 읽기 ---------- */
const quiet = () => performance.now() - sayAt() > 150, watch = (id, f, o) => new MutationObserver(f).observe($(id), { attributes: true, attributeFilter: ['hidden'], childList: true, characterData: true, subtree: true, ...o });
let pOn = false, pT = ''; // 화면판이 열리거나 제목이 바뀌면
function panelSeen() {
  const p = $('panel'), on = !p.hidden, t = $('ptitle').textContent, fresh = on && (!pOn || t !== pT); if (pOn && !on && RD.on) { readOff(); hush() } pOn = on; pT = t; if (!fresh) return; if (RD.on) { readOff(); hush() } const no = p.matches(RNO); $('b-read').hidden = no; if (no || !quiet()) return;
  const l = [spoken(t), ...[...$('pbody').querySelectorAll('.note')].filter(e => !gone(e)).map(e => readText(e)).filter(s => s && s.length < 70).slice(0, 2)].filter(Boolean); if (l.length) say(l.reduce((a, s) => a + (/[.!?]$/.test(a) ? ' ' : ', ') + s), { must: 1 });
}
watch('panel', panelSeen, { attributeFilter: ['hidden', 'class'] });
let cT = '', cAt = 0, cN = 0; const chipT = () => $('chip').hidden ? '' : readText($('chiptext')).replace(/,? ?\d+개 중에서 \d+개$/, ''); // 미션 글이 바뀌면
watch('chip', () => { const t = chipT(); if (t === cT) return; cT = t; cAt = performance.now(); cN = 0; if (t && quiet()) say(t, { keep: 1, must: 1, on: $('chip') }) });
// 미션을 받고 한참 그대로면 잊지 않게 다시 읽어 준다(두 번까지)
setInterval(() => { if (!cT || cN > 1 || mode !== 'town' || document.hidden || performance.now() - Math.max(cAt, sayAt()) < 40000 || document.body.classList.contains('cover')) return; cN++; say(cT, { soft: 1, on: $('chip') }) }, 3000);
watch('mini-info', () => { const t = readText($('mini-info')); if (mode === 'mini' && HAN.test(t) && !/\d/.test(t) && quiet()) say(t, { soft: 1, on: $('mini-info') }) });
// 가까이 가면 뜨는 단추: 지나갈 때는 조용하고, 잠깐 서 있으면 무엇인지 읽어 준다. 같은 것은 1분 반에 한 번
let goT = 0; const goAt = new Map();
watch('b-go', () => { clearTimeout(goT); const b = $('b-go'), t = b.hidden ? '' : readText(b), n = performance.now(); if (!t || n - (goAt.get(t) ?? -1e9) < 90000) return; goT = setTimeout(() => { if (b.hidden || readText(b) !== t || gone(b)) return; say(t, { soft: 1, on: b, done: ok => ok && goAt.set(t, performance.now()) }) }, 700) });
})();
