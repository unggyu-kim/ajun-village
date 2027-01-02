// 학교 시간: 아이 캐릭터로 접속하면 2~5분 사이에 학교에 가서 5분 공부하고 있던 자리로 돌아온다. 그다음은 30분 놀 때마다 간다. 공부는 고르지 않고 여러 과목이 무작위로 이어진다
/* 모든 아이 캐릭터에 똑같이 적용되고, 어른은 가지 않는다(town.js의 oldOf). 시간은 게임을 하고 있을 때만 세고 캐릭터마다 따로 쌓인다.
   cls = { u: 지난 학교 다음에 논 초, l: 아직 남은 공부 초(0이면 학교에 갈 때가 아님), m: 이번 공부 몇 분, at: 돌아올 자리, b: 아직 안 나온 놀이, p: 최근에 나온 놀이, v: 아는 놀이 수, q: 최근에 나온 교실 문제, n: 몇 번 다녀왔는지, t: 바뀐 때, g: 첫 학교까지 놀 초(0이면 e분), e: 마지막으로 학교를 마친 때 }
   5분 넘게 쉬었다 들어왔고 마지막 학교가 e분보다 오래됐으면 새로 접속한 것으로 보고 g를 2~4분에서 고른다(hello5). 하던 놀이를 마저 해도 5분 안에는 간다. 새 버전으로 바뀌며 잠깐 새로 열린 것은 접속으로 치지 않는다
   l이 남아 있으면 게임을 금방 껐다 켜도 학교부터 간다. 그동안은 timer.js가 논 시간 대신 공부한 시간으로 적는다(inClass). clset = { off, e: 몇 분 놀고, m: 몇 분 공부 }는 이 기기의 부모님 설정.
   어떤 공부 놀이든 한 문제가 끝나면 stEnd(study.js)가 stHook을 부르므로, 몇 문제마다 다음 놀이로 넘긴다. 놀이가 스스로 끝내려고 하면 miniEnd(mini.js)가 받아서 다음 놀이로 간다 */
(() => {
share({ clPart, clSet, clLive, inClass });
const SET = { off: 0, e: 30, m: 5, ...raw('clset', {}) }, GRACE = 120, REST = 300000; S.cls = { u: 0, l: 0, m: 5, at: null, b: [], n: 0, t: 0, g: 0, ...load('cls', {}) };
const PLAYS = { num: 'n', slice: 'n', keeper: 'n', float: 's', mix: 's', mag: 's', seed: 's', bot: 't', maze: 't', road: 'l', clock: 'l', bin: 'l', heart: 'l', pal: 'e', hangul: 'h', dots: 'n', scale: 'n', first: 'h', tint: 'e', light: 's', hook: 'h', funny: 'e', melt: 's', dress: 'l', song: 't' }; // 교실 사이사이에 하나씩. 새 공부 놀이는 맨 뒤에 이름과 과목을 더한다(BIG에 있고, 고르는 화면 없이 바로 시작하는 것). 과목은 n 숫자, s 과학, t 생각, l 생활, e 영어, h 한글. 맨 뒤에 더한 것은 다음 학교에서 먼저 나온다
let phase = '', at = Date.now(), late = 0, up = 0, since = 0, sync = 0, cnt = 0, goal = 2, age = 0, room = 0, moving = 0, lost = 0, told = 0, lastT = S.cls.t, wait = GRACE;
const wiping = () => $('wipe').classList.contains('on'), keep = all => { if (saveOff) return; S.cls.t = Date.now(); since = 0; if (all) { sync = 0; save('cls', S.cls) } else rawSave(keyOf('cls'), S.cls) };
const need = () => S.cls.g || SET.e * 60; function inClass() { return phase === 'on' }
// 새로 접속했는지 본다. 저장된 시각보다 기기 시계가 뒤처져 있으면(다른 기기에서 온 기록) 쉰 것으로 치지 않는다
function hello5(t) { const c = S.cls, on = c.e === undefined && !c.g || t - lastT > REST && t - (c.e || 0) > SET.e * 60000; lastT = t; if (on) { Object.assign(c, { g: Math.round(rnd(120, 240)), u: 0, l: 0, at: null, e: c.e || 0 }); wait = GRACE; keep(1) } }
// 노는 중에 다른 기기에서 더 새로운 기록이 왔다(acct.js의 live). 그대로 두면 그 기기에서 논 시간을 잃는다
function clLive() { const c = load('cls', null); if (phase || !c || !((c.t || 0) > S.cls.t)) return; Object.assign(S.cls, { at: null, g: 0 }, c); lastT = S.cls.t }
const inPlay = () => !['town', 'home'].includes(mode) || !!(busy || M.cur || edit || RC || CALL || P.ride) || !['panel', 'draw', 'piano', 'phone'].every(i => $(i).hidden);

function tick() {
  const t = Date.now(), dt = clamp((t - at) / 1000, 0, 2), c = S.cls; at = t; if (!started || document.hidden || ptParent() || !$('bye').hidden || phase === 'go' || phase === 'end') return;
  if (SET.off || oldOf(N.me ?? 0)) { if (phase === 'on') finish(1); return } if (!phase) hello5(t); if ((since += dt) > 5) keep((sync += since) > 120);
  if (phase === 'on') {
    c.l = Math.max(0, c.l - dt); age += dt; clock(); if (c.l <= 0) return finish(); if (c.l <= 60 && !told) { told = 1; if (c.m > 1) say('이제 한 조각 남았어!', { keep: 1, must: 1 }) }
    lost = mode === 'mini' || wiping() ? 0 : lost + 1; if (!moving && !wiping() && (lost > 2 || (age > 150 && pid === null))) nextPlay(); return;
  }
  up++; if (!(c.l > 0)) { c.u += dt; if (c.u < need()) return; wait = c.g ? Math.max(30, 300 - c.g) : GRACE; Object.assign(c, { l: SET.m * 60, m: SET.m, at: null }); late = 0; keep(1) }
  if (up < 5 || tmLeft() <= 180 || wiping()) return; // 곧 잘 시간이면 다음에 놀 때 간다
  if (mode === 'bus' && late++ < (c.g ? wait : GRACE * 2)) return; // 버스는 곧 내린다. 카드를 안 찍고 앉아만 있으면 데리고 간다
  if (inPlay() && late++ < wait) { if (late === 2 && !busy) { snd.star(); say('이것만 하고 학교 가자!', { keep: 1, must: 1 }); talk('이것만 하고 학교 가자!', 1) } return } // 하던 놀이는 2분까지 마저 한다
  call();
}
const bell = () => [[659, 0], [523, .42], [587, .84], [392, 1.26], [392, 1.9], [587, 2.32], [659, 2.74], [523, 3.16]].forEach(([f, t]) => { tone(f, f, t, .7, 'triangle', .13); tone(f * 2, f * 2, t, .4, 'sine', .04) });
const goPic = () => thumb('clgo' + (N.me ?? 0) + wearCode(S.wear), () => { const g = grp(), s = makeSchool(), k = makeKid(S.wear, N.me ?? 0); s.scale.setScalar(.62); s.position.set(0, 0, -3.5); k.pose = 'cheer'; for (let i = 0; i < 20; i++) k.step(.05); k.g.position.set(0, 0, 1.6); k.umb && (k.umb.visible = false); g.add(s, k.g); return g }, null, 460);
const here = () => mode === 'home' ? { h: H.who || 'home', x: P.x, z: P.z } : { x: P.x, z: P.z };

/* ---------- 학교로 가기: 알리는 동안 열린 것을 하나씩 닫고, 마을이나 집에 서면 교실로 간다 ---------- */
const OUTS = ['#panel-x', '#phone-x', '#tpl-x', '#d-x', '#p-x', '#lab-x', '#wear-ok', '#deco-ok', '#mini-x', '#race-x', '#chip-x', '#auto-x', 'button[id$="-x"]'], seen = e => e.getClientRects().length > 0 && !e.disabled && getComputedStyle(e).visibility !== 'hidden';
function leave() {
  if (wiping()) return false; const b = OUTS.flatMap(q => [...document.querySelectorAll(q)]).find(seen); if (b) { b.click(); return false } if (busy) return false;
  if (mode === 'town' && P.ride) { if (P.ride.kind === 'boat' || P.ride.boat) ashore(); else dismount(); return false } if (mode === 'home' && H.who === 'moon') { exitHouse(); return false }
  closePet(); return ['town', 'home'].includes(mode) && !M.cur && !edit && !RC;
}
function call() {
  const c = S.cls, b = $('clgo'); phase = 'go'; hush(); if (!c.at && ['town', 'home'].includes(mode) && !P.ride && H?.who !== 'moon') c.at = here(); keep(1);
  b.innerHTML = `<img alt="" src="${goPic()}"><b>학교 갈 시간이에요~</b>`; b.hidden = false; bell(); say('학교 갈 시간이에요!', { keep: 1, must: 1 }); let n = 0;
  const go = setInterval(() => {
    if (ptParent() || document.hidden) return; n++; const ok = leave(); if (ok && n >= 11) { clearInterval(go); c.at ||= here(); enter() }
    else if (n > 90) { clearInterval(go); keep(1); saveOff = 1; sessionStorage.setItem('go', '1'); location.reload() } // 어떤 놀이에서도 못 나오면 새로 열어서 간다
  }, 300);
}
function enter() {
  phase = 'on'; room = 0; told = S.cls.l <= 60 ? 1 : 0; miniEnd = () => nextPlay(); stHook = oneDone; document.body.classList.add('cls'); keep(1); nextPlay(1);
  setTimeout(() => { $('clgo').hidden = true; clock() }, 700);
}

/* ---------- 공부 이어 가기: 교실에서 두 문제, 다른 놀이 두 문제, 다시 교실 ---------- */
function oneDone() { if (phase !== 'on' || moving || ++cnt < goal) return; moving = 1; const go = () => { if (phase !== 'on') return; if (ptParent()) return void setTimeout(go, 500); nextPlay() }; setTimeout(go, 2600) }
// 다음 놀이. 주머니에서 하나씩 꺼내므로 모두 한 번씩 나오기 전에는 같은 것이 또 나오지 않는다. 주머니를 새로 채울 때도 최근 여덟 개는 뒤로 미루고, 같은 과목이 잇달아 나오지 않게 고른다
function draw1() {
  const c = S.cls, all = Object.keys(PLAYS), old = c.p || []; c.b = (c.b || []).filter(k => k in PLAYS); const add1 = all.slice(c.v ?? 14); if (add1.length) { c.b = [...c.b.filter(k => !add1.includes(k)), ...shuf(add1)]; c.v = all.length } if (!c.b.length) c.b = [...shuf(all.filter(k => old.includes(k))), ...shuf(all.filter(k => !old.includes(k)))];
  const last = PLAYS[old.at(-1)]; let i = c.b.length - 1; for (let j = i; j >= Math.max(0, i - 7); j--) if (PLAYS[c.b[j]] !== last && !old.slice(-4).includes(c.b[j])) { i = j; break } const [k] = c.b.splice(i, 1); c.p = [...old, k].slice(-8); return k;
}
function nextPlay(first) {
  if (phase !== 'on') return; moving = 1; cnt = age = lost = 0; if (MINI) { busy = null; MINI.stop?.(); hideHow() } pid = null; kid.g.visible = true; kid.pose = 'stand'; kid.g.scale.setScalar(1); kid.g.rotation.set(0, 0, 0); $('minibar').innerHTML = ''; $('minibar').className = ''; $('numq').hidden = true;
  room = !room; if (room) { goal = 2; openLesson(first) } else { goal = 2; const k = draw1(); k === 'num' ? openNum(1) : k === 'hangul' ? openHangul(1) : BIG[k][3]() } setTimeout(() => moving = 0, 900);
}

/* ---------- 끝 ---------- */
function finish(early) {
  const c = S.cls, a = c.at; phase = 'end'; Object.assign(c, { u: 0, l: 0, g: 0, e: Date.now(), at: null, n: c.n + (early ? 0 : 1) }); keep(1); miniEnd = stHook = null; hush(); if (!early) bell();
  wipe(() => {
    const k = a?.h && (a.h === 'home' || HOUSES[a.h]) ? a.h : ''; busy = null; MINI?.stop?.(); hideHow(); MINI = null; pid = null; $('minibar').hidden = $('numq').hidden = true; $('minibar').className = ''; $('clock5').hidden = $('b-clpar').hidden = true; document.body.classList.remove('cls');
    if (k) { useHome(k === 'home' ? undefined : k); lastTown = HOUSES[k] ? [HOUSES[k].x, HOUSES[k].z + 6.4] : [-14, -18] } setMode(k ? 'home' : 'town'); scene().add(kid.g); kid.g.visible = true; kid.g.scale.setScalar(1); kid.wear(S.wear); kid.pose = 'stand'; place(...(k ? inHome(a.x, a.z) : a ? [a.x, a.z] : TOWNS.main.at), 0); petHome(); phase = ''; up = 0;
    if (early) return talk('이제 놀러 가자!'); stars(5); snd.yay(); cheer(3); burst(scene(), P.x, 3, P.z, undefined, 30, 6); talk('공부 끝! 정말 잘했어! 이제 신나게 놀자! 별 다섯 개!');
  });
}

/* ---------- 피자 시계: 한 조각이 1분. 조금씩 없어져서 숫자를 몰라도 얼마나 남았는지 보인다 ---------- */
const pt = (d, r) => `${(50 + Math.sin(d * Math.PI / 180) * r).toFixed(2)} ${(50 - Math.cos(d * Math.PI / 180) * r).toFixed(2)}`;
function pizza(f, n) {
  const a = clamp(1 - f, 0, .9999) * 360, w = r => a < .1 ? `M50 ${50 - r}A${r} ${r} 0 1 1 49.99 ${50 - r}Z` : `M50 50L${pt(a, r)}A${r} ${r} 0 ${a < 180 ? 1 : 0} 1 50 ${50 - r}Z`, s = 360 / n, top = Array.from({ length: n }, (_, i) => { const m = (i + .5) * s, q = Math.min(1, 6 / n); return [[m, 27, 6.4], [m - s * .24, 34, 3], [m + s * .25, 17, 2.6]].map(([d, r, z], j) => { const [x, y] = pt(d, r).split(' '); return `<circle cx="${x}" cy="${y}" r="${(z * q).toFixed(1)}" fill="${['#e8482c', '#3fae67', '#fff3c4'][j]}"/>` }).join('') }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="pzc"><path d="${w(46)}"/></clipPath></defs><circle cx="50" cy="50" r="49" fill="#fff"/><circle cx="50" cy="50" r="41" fill="#e4eaf5"/><g clip-path="url(#pzc)"><circle cx="50" cy="50" r="45" fill="#d98a3d"/><circle cx="50" cy="50" r="39" fill="#ffd24a"/>${top}${Array.from({ length: n }, (_, i) => `<path d="M50 50L${pt(i * s, 46)}" stroke="#c97a2e" stroke-width="2.200"/>`).join('')}</g></svg>`;
}
const left = () => Math.ceil(S.cls.l / 60 - .02); let sig = '';
function clock() { const c = S.cls, b = $('clock5'), s = c.m + '|' + Math.ceil(c.l / 2); b.hidden = $('b-clpar').hidden = false; b.classList.toggle('few', c.l <= 60); if (s !== sig) { sig = s; b.innerHTML = pizza(c.l / (c.m * 60), c.m) } }
$('clock5').onclick = () => { const n = left(); say(n > 1 ? `${NC[n]} 조각 남았어!` : '이제 한 조각 남았어!', { must: 1 }) };
$('b-clpar').onclick = () => { snd.tap(); ptGate('답을 맞히면 공부를 끝내고 놀던 곳으로 돌아가요.', () => { closePanel(true); if (phase === 'on') finish(1) }) };
addEventListener('pagehide', () => started && keep()); document.addEventListener('visibilitychange', () => { at = Date.now(); if (document.hidden && started && !oldOf(N.me ?? 0)) keep(1) }); setInterval(tick, 1000);

/* ---------- 부모님 설정 ---------- */
function clPart(b) {
  const c = S.cls, me = N.me === null ? '' : whoIs(N.me), m = Math.max(1, Math.ceil((need() - c.u) / 60)), now1 = SET.off ? '꺼져 있어서 학교에 가지 않아요.' : !me ? '' : oldOf(N.me) ? `${iga(me)} 어른이라서 학교에 가지 않아요.` : c.l > 0 ? `${iga(me)} 곧 학교에 가요.` : c.g ? `${iga(me)} 접속하고 2~5분 사이에 학교에 가요.` : `${iga(me)} ${m}분 더 놀면 학교에 가요.`;
  return `<section><h3>학교 시간</h3><div class="ptrow">${b('cx', 0, !SET.off, '켜기')}${b('cx', 1, SET.off, '끄기')}</div>${SET.off ? '' : `<p>접속하면 2~5분 사이에 먼저 한 번 가요. 그다음은 몇 분마다 갈까요?</p><div class="ptrow">${[15, 20, 30, 40, 60].map(v => b('ce', v, SET.e === v, v + '분')).join('')}</div><p>몇 분 공부할까요?</p><div class="ptrow">${[3, 5, 7, 10].map(v => b('cm', v, SET.m === v, v + '분')).join('')}</div>${started && me && !oldOf(N.me) ? `<div class="ptrow">${b('cg', 1, 0, '지금 학교 보내기')}</div>` : ''}`}<p>${now1} 아이 캐릭터는 모두 학교에 가고, 하던 놀이는 2분까지 마저 해요. 학교에 다녀온 지 얼마 안 됐으면 다시 접속해도 바로 또 가지 않아요. 공부는 여러 과목이 무작위로 나오고, 끝나면 있던 자리로 돌아와요. 수업 중에는 오른쪽 위의 부모님 단추를 누르고 곱셈을 풀면 바로 나갈 수 있어요. 이 설정은 이 기기에만 적용돼요.</p></section>`;
}
function clSet(k, v) { // 부모님 설정 화면의 단추. 화면을 닫아야 하면 true
  const c = S.cls; if (k === 'cg') { Object.assign(c, { l: SET.m * 60, m: SET.m, at: null }); wait = late = GRACE; up = 9; keep(1); return true }
  SET[{ cx: 'off', ce: 'e', cm: 'm' }[k]] = v; rawSave('clset', SET); if (SET.off && c.l > 0) { c.l = c.u = 0; c.at = null; keep(1) }
}
})();
