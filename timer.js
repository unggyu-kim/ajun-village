// 놀이 시계: 내 집 앞의 큰 자명종에서 몇 분 놀지 정하고 시작하면 거꾸로 센다. 10분, 5분, 3분 남았을 때 말해 주고, 다 되면 parent.js가 해를 지우고 끝낸다
/* 시작은 누구나 하고, 끄거나 시간을 더하는 것은 부모님만 한다(부모님 설정). 이 기기에서 노는 모든 캐릭터에 함께 센다. 게임을 하고 있을 때만 줄어든다
   ptimer = { d: 날짜, m: 정한 분, l: 남은 초, s: 어디까지 말했는지 }. 하루가 바뀌면(새벽 4시) 저절로 없어진다
   plog = { 날짜: 그날 논 초 }. 시계를 쓰지 않아도 늘 적는다. 시간을 막지는 않는다. 가장 오래된 것부터 지워 400일을 남긴다
   slog = { 날짜: { 캐릭터: 학교 시간(bell.js)에 공부한 초 } }. plog에는 들어가지 않고, 그동안 놀이 시계도 멈춘다 */
(() => {
share({ tmDay, tmLeft, tmOver, tmAdd, tmOff, tmPlay, tmStudy, tmSave, tmInit, tmPart, openTimer });
Object.assign(IC, { minus: '<path d="M9 24h30" stroke="#ff7a59" stroke-width="8"/>' });
const TELL = [10, 5, 3], TMAX = 60, dayKey = t => { const d = new Date(t - 144e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }; function tmDay() { return dayKey(Date.now()) }
let TM = raw('ptimer'), LOG = raw('plog'), STU = raw('slog', {}), pick5 = 20, week = 0, ring = 0;
if (!LOG || typeof LOG !== 'object') { const o = raw('ptime', {}); LOG = o.d === tmDay() && o.u > 0 ? { [o.d]: o.u } : {} } // 예전 "하루 놀이 시간"이 오늘 센 것은 이어받고, 그 제한은 더 쓰지 않는다
if (!(TM?.l >= 0 && TM.m > 0)) TM = null;
const fresh = () => { if (TM && TM.d !== tmDay()) { TM = null; rawSave('ptimer', null) } return TM };
function tmSave() { rawSave('ptimer', TM && { ...TM, l: Math.round(TM.l * 10) / 10 }); const k = Object.keys(LOG); for (const d of k.slice(0, Math.max(0, k.length - 400))) delete LOG[d]; rawSave('plog', Object.fromEntries(Object.entries(LOG).map(([d, s]) => [d, Math.round(s)]))) }
function tmLeft() { return fresh() ? TM.l : Infinity } function tmOver() { return tmLeft() <= 0 }
const minLeft = () => Math.max(1, Math.ceil(tmLeft() / 60 - .02)), said = l => Math.min(99, ...TELL.filter(t => l <= t * 60)); // 정한 시간이 10분이면 "10분 남았습니다"는 말하지 않는다
function tmSet(m) { m = clamp(m, 1, TMAX); TM = { d: tmDay(), m, l: m * 60, s: said(m * 60) }; tmSave(); show() }
function tmAdd(m) { if (!fresh()) return; const l = Math.min(TMAX * 60, TM.l + m * 60); TM = { ...TM, m: Math.max(TM.m, Math.ceil(l / 60)), l, s: said(l) }; tmSave(); show() }
function tmOff() { TM = null; tmSave(); show() }
function tmPlay(dt) { // 놀고 있을 때 1초마다(parent.js의 ptTick)
  const d = tmDay(), was = LOG[d] || 0; LOG[d] = was + dt; if (fresh() && TM.l > 0) { TM.l = Math.max(0, TM.l - dt); const s = said(TM.l); if (s < TM.s && TM.l > 0) { TM.s = s; tell(s); tmSave() } } if (Math.floor(was / 5) !== Math.floor(LOG[d] / 5)) tmSave(); show();
}
function tmStudy(dt) { // 학교 시간에 1초마다(parent.js의 ptTick)
  const d = STU[tmDay()] ??= {}, n = N.me ?? 0, was = d[n] || 0; d[n] = was + dt; if (Math.floor(was / 5) !== Math.floor(d[n] / 5)) stuSave();
}
function stuSave() { const k = Object.keys(STU); for (const d of k.slice(0, Math.max(0, k.length - 400))) delete STU[d]; rawSave('slog', Object.fromEntries(Object.entries(STU).map(([d, o]) => [d, Object.fromEntries(Object.entries(o).map(([n, s]) => [n, Math.round(s)]))]))) }
function tell(m) { // 어떤 놀이를 하고 있어도 위에 시계 그림이 뜨고 꼭 말해 준다
  const b = $('tmtell'); b.innerHTML = dial(m, 1) + `<b>${m}분 남았습니다.</b>`; b.hidden = false; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => b.hidden = true, 6000);
  ring = 2.2; bell(); say(`${m}분 남았습니다.`, { keep: 1, must: 1 });
}
const bell = () => [0, .16, .32].forEach(t => { tone(1568, 1560, t, .22, 'triangle', .1); tone(2093, 2080, t, .16, 'sine', .05) });

/* ---------- 시계 그림: 한 바퀴가 60분이고, 빨간 부분이 남은 시간이다 ---------- */
const at = (m, r) => [50 + Math.sin(m * .10472) * r, 50 - Math.cos(m * .10472) * r].map(n => n.toFixed(2)), wedge = m => m >= 60 ? '<circle cx="50" cy="50" r="37" fill="#ff5a48"/>' : m > 0 ? `<path d="M50 50V13A37 37 0 ${+(m > 30)} 1 ${at(m, 37)}Z" fill="#ff5a48"/>` : '';
const dial = (m, small, knob) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffc52e"/><circle cx="50" cy="50" r="43" fill="#fffdf6"/>${wedge(m)}${Array.from({ length: 12 }, (_, i) => small ? i % 3 ? '' : `<path d="M${at(i * 5, 40)}L${at(i * 5, 35)}" stroke="#2f3550" stroke-width="4"/>` : i % 2 ? `<path d="M${at(i * 5, 42)}L${at(i * 5, 38)}" stroke="#2f3550" stroke-width="2"/>` : `<text x="${at(i * 5 || 60, 31)[0]}" y="${+at(i * 5 || 60, 31)[1] + 3.2}" font-size="9" text-anchor="middle" fill="#2f3550">${i * 5 || 60}</text>`).join('')}${knob ? `<path d="M50 50L${at(m, 37)}" stroke="#2f3550" stroke-width="3" stroke-linecap="round"/><circle cx="${at(m, 37)[0]}" cy="${at(m, 37)[1]}" r="7.500" fill="#fff" stroke="#2f3550" stroke-width="3"/>` : ''}<circle cx="50" cy="50" r="${small ? 6 : 4}" fill="#2f3550"/></svg>`;
let sig = ''; function show() { // 화면 왼쪽 위의 작은 시계와, 열려 있는 시계 화면
  const on = !!fresh() && TM.l > 0, b = $('tmnow'), n = on ? minLeft() : 0, s = on ? n + '|' + Math.ceil(TM.l / 15) : ''; if (s === sig) return; sig = s; b.hidden = !on; if (on) { b.innerHTML = dial(TM.l / 60, 1) + `<b>${n}분</b>`; b.classList.toggle('few', TM.l <= 180) } face(); if (on && !$('tmrun')?.closest('[hidden]') && $('tmrun')) runView();
}
$('tmnow').onclick = () => { if (fresh()) say(`${minLeft()}분 남았습니다.`, { must: 1 }) };

/* ---------- 시간 정하기 ---------- */
const runView = () => $('tmrun').innerHTML = `<div class="tmd">${dial(TM.l / 60)}</div><p class="tmn">${minLeft()}분 남았습니다.</p>`;
function openTimer() {
  if (fresh() && TM.l > 0) { panel('놀이 시계', '<div class="tmw" id="tmrun"></div>', 'tmp'); runView(); return say(`${minLeft()}분 남았습니다.`, { must: 1 }) }
  panel('놀이 시계', `<div class="tmw"><div class="tmd set" id="tmd" data-noread></div><div class="tms"><div class="tmq">${[10, 20, 30].map(m => `<button data-tm="${m}">${dial(m, 1)}<b>${m}분</b></button>`).join('')}</div><div class="tmb"><button data-tm="-" aria-label="5분 덜">${ico('minus')}</button><b id="tmm"></b><button data-tm="+" aria-label="5분 더">${ico('plus')}</button></div><button class="tmgo" data-tm="go"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 7l28 17-28 17z" fill="#fff"/></svg><b>시작</b></button></div></div>`, 'tmp'); setView(pick5, 1); say('몇 분 놀까? 시계를 돌려 봐!', { must: 1 });
}
function setView(m, q) { const same = m === pick5; pick5 = m; $('tmd').innerHTML = dial(m, 0, 1); $('tmm').textContent = `${m}분`; for (const b of $('pbody').querySelectorAll('.tmq button')) b.setAttribute('aria-pressed', +b.dataset.tm === m); if (q || same) return; tone(880, 880, 0, .05, 'square', .04); clearTimeout(setView.t); setView.t = setTimeout(() => $('tmd') && !$('panel').hidden && say(`${m}분!`, { must: 1 }), 220) }
$('pbody').addEventListener('click', e => {
  const k = e.target.closest('[data-tm]')?.dataset.tm; if (!k) return; if (k === '-' || k === '+') return setView(clamp(pick5 + (k === '+' ? 5 : -5), 5, TMAX)); if (k !== 'go') { if (pick5 === +k) say(`${k}분!`, { must: 1 }); return setView(+k) }
  clearTimeout(setView.t); tmSet(pick5); closePanel(true); ring = 1.6; bell(); cheer(1.6); burst(V.sc, TX, 3, TZ); talk(`${pick5}분! 시작!`);
});
let drag = 0; const turn = (e, first) => { // 시곗바늘을 잡고 돌린다. 끝에서 더 돌려도 5분과 60분을 넘어가지 않는다
  const r = $('tmd').getBoundingClientRect(); let m = Math.round(((Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) / .10472 + 60) % 60) / 5) * 5 || (pick5 > 30 ? 60 : 5); if (!first && Math.abs(m - pick5) > 30) m = pick5 > 30 ? 60 : 5; if (m !== pick5) setView(m);
};
$('pbody').addEventListener('pointerdown', e => { if (!e.target.closest('#tmd')) return; e.preventDefault(); drag = 1; try { $('pbody').setPointerCapture(e.pointerId) } catch { } turn(e, 1) }); $('pbody').addEventListener('pointermove', e => { if (drag && $('tmd')) turn(e) }); for (const t of ['pointerup', 'pointercancel']) $('pbody').addEventListener(t, () => drag = 0);

/* ---------- 집 앞의 큰 자명종 ---------- */
let TX = -17.3, TZ = -18.9, fc = null, ft = null, act = null, body = null, hit = null;
// 내가 사는 집 앞에만 선다(우체통처럼). 이사하면 따라가고, 집이 없는 캐릭터는 아준이네 집 앞. 이 기기에만 보여서 다른 사람의 시계는 보이지 않는다. 노란 지붕 집은 문 왼쪽에 가로등이 있어서 오른쪽에 둔다
function put() { const k = myHouse(), h = HOUSES[k] || { x: -14, z: -24 }, x = h.x + (k === 'north2' ? 3.9 : -3.3), z = h.z + 5.1; if (body.position.x === x && body.position.z === z) return; TX = x; TZ = z; body.position.set(x, 0, z); Object.assign(hit, { x, z }); act.x = x; act.z = z + 1.9 }
function face() { // 마을에 선 시계의 얼굴. 시작하기 전에는 웃고 있다
  if (!fc) return; act.v = tmLeft() < Infinity ? '남은 시간 보기' : '몇 분 놀지 정하기'; const c = fc.getContext('2d'), m = fresh() ? TM.l / 60 : 0, a = i => i * .10472 - Math.PI / 2; c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 256, 256); if (m > 0) { c.fillStyle = '#ff5a48'; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 104, a(0), a(Math.min(m, 59.999))); c.fill() }
  c.strokeStyle = '#2f3550'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { c.lineWidth = i % 3 ? 6 : 12; c.beginPath(); for (const r of [116, i % 3 ? 106 : 98]) c.lineTo(128 + Math.cos(a(i * 5)) * r, 128 + Math.sin(a(i * 5)) * r); c.stroke() }
  c.fillStyle = '#2f3550'; if (m > 0) { c.beginPath(); c.arc(128, 128, 15, 0, 7); c.fill() } else { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(128 + s * 36, 112, 11, 15, 0, 0, 7); c.fill() } c.lineWidth = 9; c.beginPath(); c.arc(128, 132, 34, .35, 2.79); c.stroke(); c.fillStyle = '#ff9cc6'; for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 66, 146, 13, 0, 7); c.fill() } } ft.needsUpdate = true;
}
function tmInit() {
  const g = body = grp(V.sc), q = grp(g), b = grp(q); g.rotation.y = .12; add(b, cyl(.95, 1.02, .16, 30), '#fff3d6', 0, .08);
  for (const s of [-1, 1]) { add(b, capsule(.13, .5), '#ffc52e', s * .58, .46, 0, { r: [0, 0, s * .5] }); add(b, dome(.42), '#ffc52e', s * .68, 2.52, 0, { r: [0, 0, -s * .6] }); add(b, ball(.1, 12), '#ff5a48', s * .93, 2.9, 0) }
  add(b, cyl(1.08, 1.08, .62, 40), '#3f9df5', 0, 1.62, 0, { r: [Math.PI / 2, 0, 0] }); add(b, torus(1.03, .12), '#ffc52e', 0, 1.62, .3); add(b, torus(.3, .07, Math.PI), '#ff5a48', 0, 2.76); add(b, cyl(.06, .06, .3, 10), '#ff5a48', 0, 2.72); bake([b]);
  ft = canvasTex(256, 256, () => { }); fc = ft.image; const f = new T.Mesh(new T.CircleGeometry(.97, 40), new T.MeshStandardMaterial({ map: ft, roughness: .8, emissive: '#fff', emissiveMap: ft, emissiveIntensity: .28 })); f.position.set(0, 1.62, .33); q.add(f); // 밤에도 보이게 조금 빛난다
  V.obs.push(hit = { x: 0, z: 0, r: .8 }); act = V.act(g, '놀이 시계', 0, 0, 1, openTimer, 3.8); act.v = '몇 분 놀지 정하기'; put(); let w = 0; V.steps.push((dt, t) => { if ((w += dt) > 1) { w = 0; put() } ring = Math.max(0, ring - dt); q.rotation.z = Math.sin(t * 42) * Math.min(1, ring) * .07; q.position.y = Math.abs(Math.sin(t * 21)) * Math.min(1, ring) * .08 }); show(); face();
}

/* ---------- 부모님 설정: 시계와 하루하루 논 시간 ---------- */
const hm = s => { const m = s > 0 ? Math.max(1, Math.round(s / 60)) : 0; return m < 60 ? m + '분' : `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` };
function tmPart(b, go = 0) {
  const first = [...Object.keys(LOG), ...Object.keys(STU)].map(d => new Date(...d.split('-').map((n, i) => n - (i === 1)))).reduce((a, d) => d < a ? d : a, new Date()); if (!go) week = 0; week = Math.max(0, week + go);
  const now = new Date(Date.now() - 144e5), days = Array.from({ length: 7 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - week * 7 - 6 + i)), key = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, val = days.map(d => LOG[key(d)] || 0), top = Math.max(1800, ...val), sum = val.reduce((a, s) => a + s, 0), n = val.filter(s => s > 0).length, today = LOG[tmDay()] || 0;
  const t = fresh() ? TM.l > 0 ? [`${TM.m}분 가운데 ${minLeft()}분 남았어요. 게임을 하고 있을 때만 줄어들어요.`, b('ta', 5, 0, '5분 더') + b('ta', 10, 0, '10분 더') + b('t0', 0, 0, '시계 끄기')] : ['정한 시간이 다 됐어요. 그대로 두면 새벽 4시에 다시 열려요.', b('ta', 10, 0, '10분 더') + b('ta', 20, 0, '20분 더') + b('t0', 0, 0, '시계 없이 계속 놀기')] : ['우리 집 앞 놀이 시계에서 몇 분 놀지 정하고 시작해요. 10분, 5분, 3분 남았을 때 말해 주고, 시간이 다 되면 해가 지고 끝나요. 시계를 켜지 않으면 시간을 막지 않아요.', ''];
  // 공부한 시간: 한 줄에 아이 한 명. 놀이 기록과 같은 7일을 본다
  const stu = days.map(d => STU[key(d)] || {}), kids = [...new Set(stu.flatMap(o => Object.keys(o)))].map(n => [whoIs(/^\d$/.test(n) ? +n : n), stu.map(o => o[n] || 0)]), todayS = Object.entries(STU[tmDay()] || {}).map(([n, s]) => `${whoIs(/^\d$/.test(n) ? +n : n)} ${hm(s)}`), stuT = `<h3>학교에서 공부한 시간</h3><p>오늘 ${todayS.length ? todayS.join(', ') + ' 공부했어요.' : '아직 기록이 없어요.'}</p>${kids.length ? `<table class="stlog"><tr><th></th>${days.map((d, i) => `<th>${!week && i === 6 ? '오늘' : '일월화수목금토'[d.getDay()]}</th>`).join('')}</tr>${kids.map(([n, l]) => `<tr><th>${n}</th>${l.map(s => `<td>${s ? hm(s) : '-'}</td>`).join('')}</tr>`).join('')}</table>` : ''}<p>학교 시간에 공부한 시간만 적어요. 논 시간에는 들어가지 않고, 그동안 놀이 시계도 멈춰요. 아이가 스스로 학교나 유치원에 가서 논 것은 논 시간으로 세요.</p>`;
  return `<section><h3>놀이 시계</h3><p>${t[0]}</p>${t[1] ? `<div class="ptrow">${t[1]}</div>` : ''}</section><section><h3>하루에 논 시간</h3><p>오늘 ${today ? hm(today) + ' 놀았어요.' : '아직 기록이 없어요.'}${n ? ` ${week ? '이때' : '최근'} 7일은 모두 ${hm(sum)}, 논 날만 세면 하루 평균 ${hm(sum / n)}이에요.` : ''}</p><div class="tmlog">${days.map((d, i) => `<div><b>${val[i] ? hm(val[i]) : '-'}</b><i style="height:calc((100% - 66px) * ${val[i] ? Math.max(.03, val[i] / top).toFixed(3) : 0})"></i><span>${!week && i === 6 ? '오늘' : '일월화수목금토'[d.getDay()]}<small>${d.getMonth() + 1}/${d.getDate()}</small></span></div>`).join('')}</div><p>이 기기에서 게임을 한 시간이에요. 모든 캐릭터를 더하고, 새벽 4시에 새 하루가 시작돼요.</p>${stuT}<div class="ptrow">${days[0] > first ? b('tw', 1, 0, '그 전 7일') : ''}${week ? b('tw', -1, 0, '다음 7일') : ''}</div></section>`;
}
})();
