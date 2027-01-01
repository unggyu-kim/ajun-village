// 공부 단계: 과목마다 아이가 실제로 푸는 것을 보고 조금씩 어려워지고, 어려워하면 조용히 쉬워진다. 캐릭터마다, 과목마다 따로 쌓는다
/* 새 공부 놀이에서 쓰는 법(자세한 것은 tools/check/README.md의 "공부 놀이"):
   stAdd('sci', '과학', [1단계 설명, 2단계 설명, ...])   파일에서 한 번. 설명은 부모님 화면에 나온다. 같은 과목을 여러 놀이가 함께 써도 된다
   const lv = stQ('sci')                     문제를 낼 때마다. 이번 문제를 몇 단계로 낼지. 대부분 지금 단계, 가끔 복습이나 다음 단계
   const k = stItem('sci', 후보들, x => 이름)  후보 가운데 하나. 전에 틀린 것이 조금 더 자주 나오고, 방금 낸 것은 피한다
   stEnd('sci', 이름, 틀린 수, lv)            한 문제가 끝나면 한 번. 두 번 넘게 틀렸거나 답을 알려 줬으면 2를 넘긴다. 단계가 오르면 true
   stLv('sci')                               지금 단계
   규칙: 도움 없이 다섯 번 잇달아 맞히면 한 단계 위로(하루에 한 번까지). 최근 다섯 문제 가운데 셋이 힘들었으면 아이에게 말하지 않고 한 단계 아래로 */
let stHook = null; // 한 문제가 끝날 때마다 불린다(bell.js의 학교 시간)
(() => {
share({ stAdd, stLv, stQ, stItem, stEnd, stMix, stPart, stPanel });
const STUDY = {}, UP = 5, LAST = {}; let stFirst = {};
// 과목 기록 = { v: 단계, s: 잇달아 맞힌 수, h: 최근 문제가 힘들었는지(1/0), d: 마지막으로 오른 날, p: 고정, x: { 틀린 것: 몇 번 }, n: 푼 문제, c: 혼자 푼 문제, t: 마지막으로 바뀐 때 }
S.study = load('study', {});
const stDay = () => { const d = new Date(Date.now() - 144e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }; // 새벽 4시에 새날
function stAdd(k, n, l, first) { STUDY[k] = { n, l }; if (first) stFirst[k] = first }
const stGet = k => S.study[k] ??= { v: clamp(stFirst[k]?.() || 1, 1, STUDY[k].l.length), s: 0, h: [], d: '', p: 0, x: {}, n: 0, c: 0, t: 0 }, stKeep = r => { r.t = Date.now(); save('study', S.study) };
function stLv(k) { return clamp(stGet(k).v, 1, STUDY[k].l.length) }
const ease = {}; // 방금 힘들었으면 다음 두 문제는 쉽게
function stQ(k) {
  const r = stGet(k), v = stLv(k), m = STUDY[k].l.length; if (ease[k] > 0) return Math.max(1, v - 1); if (!r.n) return v;
  const q = Math.random(); if (q < .12 && !r.p && r.s >= 2 && v < m) return v + 1; if (q > .78 && v > 1) return Math.random() < .7 ? v - 1 : 1 + Math.random() * (v - 1) | 0; return v;
}
function stItem(k, l, name = String) {
  const r = stGet(k), past = LAST[k] ??= [], far = l.filter(x => !past.includes(name(x))), a = far.length ? far : l, bad = a.filter(x => r.x[name(x)]), x = bad.length && Math.random() < .4 ? pick(bad) : pick(a);
  past.push(name(x)); while (past.length > Math.min(5, l.length - 1)) past.shift(); return x;
}
function stEnd(k, it, miss, lv = stLv(k)) {
  const r = stGet(k), v = stLv(k), m = STUDY[k].l.length; let up = false; r.n++; if (!miss) r.c++; ease[k] = miss >= 2 ? 2 : Math.max(0, (ease[k] || 0) - 1);
  if (it != null) { if (miss) r.x[it] = Math.min(9, (r.x[it] || 0) + 1); else if (r.x[it] && !--r.x[it]) delete r.x[it]; const ks = Object.keys(r.x); if (ks.length > 14) delete r.x[ks.sort((a, b) => r.x[a] - r.x[b])[0]] }
  if (lv >= v) { if (!miss) r.s++; else if (lv === v) r.s = 0 } if (lv === v) r.h = [...r.h, +(miss >= 2)].slice(-5);
  if (!r.p) { if (r.s >= UP && v < m && r.d !== stDay()) { Object.assign(r, { v: v + 1, s: 0, h: [], d: stDay() }); up = true } else if (v > 1 && r.h.reduce((a, b) => a + b, 0) >= 3) Object.assign(r, { v: v - 1, s: 0, h: [] }) } stKeep(r); stHook?.(k); return up;
}
function stMix(a, b) { const o = { ...a }; for (const k in b) if (!o[k] || (b[k].t || 0) > (o[k].t || 0)) o[k] = b[k]; return o } // 두 기기의 기록은 과목마다 나중에 한 쪽을 따른다

/* ---------- 부모님 설정 ---------- */
function stPart() { return N.me === null ? '' : '<section><h3>공부 단계</h3><div class="ptrow"><button data-st="open">과목마다 단계 보기</button></div><p>잘하면 하루에 한 단계까지 저절로 올라가고, 어려워하면 쉬워져요. 여기에서 직접 올리거나 내리거나 그대로 고정할 수 있어요.</p></section>' }
function stPanel() {
  const row = ([k, c]) => {
    const r = S.study[k], v = stLv(k), m = c.l.length, bad = Object.entries(r?.x || {}).sort((a, b) => b[1] - a[1]).slice(0, 5).map(q => q[0]), b = (d, n, off) => `<button data-st="${d}" data-k="${k}" ${off ? 'disabled' : ''}>${n}</button>`;
    return `<section class="stc"><h3>${c.n} <small>${v} / ${m}단계</small></h3><i class="stb" aria-hidden="true">${c.l.map((_, i) => `<u class="${i < v ? 'on' : ''}"></u>`).join('')}</i><p><b>지금:</b> ${c.l[v - 1]}${v < m ? `<br><b>다음:</b> ${c.l[v]}` : ''}</p><p>${r?.n ? `${r.n}문제 가운데 ${r.c}문제를 혼자 풀었어요.` : '아직 해 보지 않았어요.'}${bad.length ? ` 자주 틀려요: ${bad.join(', ')}` : ''}</p><div class="ptrow">${b('dn', '내리기', v <= 1)}${b('up', '올리기', v >= m)}<button data-st="pin" data-k="${k}" aria-pressed="${!!r?.p}">${r?.p ? '고정됨' : '고정하기'}</button></div></section>`;
  };
  panel(`${whoIs(N.me)}의 공부 단계`, `<div class="ptset"><p>아이에게는 단계가 보이지 않아요. 고정하면 잘하거나 어려워해도 그 단계에 머물러요.</p><div class="stl">${Object.entries(STUDY).map(row).join('')}</div><div class="ptrow"><button data-st="back">부모님 설정으로</button></div></div>`, 'par');
}
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('[data-st]'), d = b?.dataset; if (!d) return; snd.tap(); if (d.st === 'back') return ptPanel(); if (d.st === 'open') return stPanel(); const r = stGet(d.k), v = stLv(d.k), at = $('pbody').scrollTop;
  if (d.st === 'pin') r.p = r.p ? 0 : 1; else Object.assign(r, { v: clamp(v + (d.st === 'up' ? 1 : -1), 1, STUDY[d.k].l.length), s: 0, h: [] }); stKeep(r); ease[d.k] = 0; stPanel(); $('pbody').scrollTop = at;
});
share({ STUDY });
})();
