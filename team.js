// 놀이기구 같이 타기: 누가 타면 놀이공원 안에 있는 친구에게 그림 초대장이 뜨고, 좋다고 하면 바로 옆자리에 앉아 같이 출발한다
/* 서버에 새로 쓰는 자리는 없다. 탈것 번호 r이 24부터면 놀이기구이고, s 하나에 [누른 횟수 2자리][앉은 자리 2자리][출발 시각 8자리]를 담는다.
   출발 시각은 서버 시각을 0.1초로 센 것의 뒤 여덟 자리다. 앞날이면 아직 기다리는 중이라는 뜻이다.
   기다리는 사람이 여럿이면 가장 이른 출발 시각에 모두 맞춘다. 그래서 누가 대장인지 정하지 않아도 같은 때에 출발한다.
   놀이기구의 자리와 움직임은 park.js의 RIDE, 점프 놀이에서 서로 보이는 것은 hop.js */
(() => {
const KEYS = ['coaster', 'ferris', 'cups', 'merry', 'float', 'bump'], LINE = 99, M8 = 1e8, WAIT = 120, NO = 2800; // NO: "다음에 탈래"(ek)
const me = { k: null, p: LINE, at: 0, n: 0 }, no = {}, asked = {}; let from = null, count = 9, box = null, kids = [];
const t10 = () => Math.round(nowS() / 100), pals = () => N.on ? Object.values(N.R) : [], hand = id => !!window.handWith?.(id); // 손잡고 다니는 친구(hand.js)는 묻지 않고 바로 옆에 태운다
// 친구가 타고 있는 놀이기구: { k, p: 자리, at: 출발 시각(0.1초), n: 누른 횟수 }
function of(r) { const k = r.d.m === 0 && KEYS[r.d.r - 24]; if (!k) return null; const s = r.d.s || 0, v = s % M8, now10 = t10(), b = Math.floor(now10 / M8) * M8 + v, at = [b, b - M8, b + M8].reduce((a, q) => Math.abs(q - now10) < Math.abs(a - now10) ? q : a); return { k, at, p: Math.floor(s / M8) % 100, n: Math.floor(s / M8 / 100) } }
const ahead = at => at > t10(), same = (a, b) => Math.abs(a - b) < 2 || (ahead(a) && ahead(b)), on = k => pals().map(r => [r, of(r)]).filter(([, t]) => t?.k === k);
const mates = k => on(k).filter(([, t]) => same(t.at, me.at)).map(([r]) => r); // 나와 같은 때에 떠나는 친구들
// 자리가 찬 곳. 롤러코스터는 떠난 때가 다르면 다른 기차라서 세지 않는다
const held = (k, at = me.at, not) => on(k).filter(([r, t]) => r.id !== not && t.p !== LINE && (k !== 'coaster' || same(t.at, at))).map(([, t]) => t.p).sort((a, b) => a - b);
const near = () => pals().filter(r => r.d.m === 0 && !r.d.r && !r.d.c && pkIn(r.px, r.pz));
const order = () => [N.uid, ...mates(me.k).map(r => r.id)].sort().indexOf(N.uid), wait = () => me.k ? (me.at - nowS() / 100) / 10 : 0;
const free = (k, p0 = 0) => { const h = new Set(held(k)), { n } = RIDE[k]; for (let i = 0; i < n; i++) if (!h.has((p0 + i) % n)) return (p0 + i) % n; return p0 % n };
function begin(k) { // 기다리는 친구가 있으면 그 친구에게 맞추고, 없으면 새로 시작한다
  const l = on(k).filter(([, t]) => t.at > t10() - 60), w = (l.find(([r]) => r.id === from) || l.find(([, t]) => ahead(t.at)))?.[1], R = RIDE[k]; from = null; me.k = k; me.n = 0; count = 9; for (const i in no) delete no[i]; kids = near().map(r => r.id);
  me.at = w ? w.at : t10() + (kids.length ? WAIT : R.line ? 0 : 24); me.p = !R.line ? free(k) : w && !ahead(w.at) ? free(k, R.pair ? w.p ^ 1 : w.p + 1) : LINE;
}
// 줄을 섰던 놀이기구는 떠날 때 자리를 정한다. 모두 같은 순서로 세므로 겹치지 않고, 먼저 떠난 사람이 있는 자리는 건너뛴다
function start(k) { if (me.p !== LINE) return; const R = RIDE[k], o = new Set(on(k).filter(([, t]) => !same(t.at, me.at)).map(([, t]) => t.p)), b = R.first(me.at), l = []; for (let i = 0; i < R.n; i++) { const p = (b + i) % R.n; if (!o.has(p) && !(R.pair && o.has(p ^ 1))) l.push(p) } me.p = l[order()] ?? free(k, b) }
function tick() {
  if (!me.k) return; const l = mates(me.k);
  if (wait() > 0) {
    for (const r of l) me.at = Math.min(me.at, of(r).at); const here = near(), left = kids.filter(id => N.R[id] && !no[id] && here.includes(N.R[id]));
    if (!left.length && wait() > 3.3) me.at = Math.min(me.at, t10() + (l.length ? 32 : 15)); // 모두 탔거나 올 친구가 없으면 바로
    const s = Math.ceil(wait()); if (l.length && s < count && s <= 3 && s > 0) { count = s; $('count').hidden = false; $('count').textContent = s; tone(440, 440, 0, .2, 'square', .06); say(['', '하나', '둘', '셋'][s]) }
  } else if (count < 9) { count = 9; $('count').textContent = '출발!'; say('출발!'); snd.horn(); setTimeout(() => $('count').hidden = true, 900) }
  if (me.p !== LINE) for (const r of l) if (of(r).p === me.p && r.id < N.uid) { me.p = free(me.k, me.p + 1); break } // 같은 자리를 둘이 골랐으면 한 사람이 옆으로 간다
}
const end = () => { me.k = null; $('count').hidden = true };

/* ---------- 초대장: 친구 얼굴과 놀이기구 그림 ---------- */
const shut = () => { if (box) { box = null; $('invite').hidden = true } };
const calls = r => { if (r.d.m === HOPM) return r.d.r === 31 ? null : 'hop'; const t = of(r); return t ? t.at > t10() + 12 ? t.k : null : DUO.calls(r) }; // 지금 부를 만한 놀이
function call() {
  if (box) { const r = N.R[box.id]; if (!r || now > box.t || calls(r) !== box.k || mode !== 'town' || P.ride) shut(); return }
  for (const r of pals()) { const k = calls(r); if (!k) { delete asked[r.id]; continue } if (asked[r.id] === k) continue;
    if (mode !== 'town' || !started || busy || P.ride || RC || CALL || !(DUO.P[k] ? DUO.P[k].near(r) : pkIn()) || $('wipe').classList.contains('on') || !$('invite').hidden || !$('panel').hidden || (RIDE[k] && held(k).length >= RIDE[k].n)) return; asked[r.id] = k; return hand(r.id) ? join(r.id, k) : card(r, k) }
}
const play = k => ['hop', 'hide', 'kick', 'pizza', 'ice', 'doc', 'fire', 'sick', 'mon', 'museum', 'tank', 'fire2', 'swing', 'sand'].includes(k); // 타는 것이 아니라 하는 것
function card(r, k) {
  box = { id: r.id, k, t: now + 12 }; $('invite').innerHTML = `<div class="erc"><div class="erw"><img alt="" src="${remoteFace(r)}"><b>${nmOf(r.d)}</b></div><div class="erb"><span class="ern big"><img alt="" src="${(DUO.P[k]?.pic ?? STAMP[k][2])()}"></span><b>${play(k) ? '같이 하자!' : '같이 타자!'}</b></div><div class="askrow"><button data-tm="0" aria-label="다음에">${ico('x')}</button><button data-tm="1" class="ok" aria-label="좋아">${ico('check')}</button></div></div>`; $('invite').hidden = false; snd.horn(); say(play(k) ? '친구가 같이 하자고 불러!' : '친구가 같이 타자고 불러!', { keep: 1, must: 1 });
  $('invite').onclick = e => { const b = e.target.closest('[data-tm]'); if (!b) return; snd.tap(); shut(); b.dataset.tm === '0' ? emote(NO, r.id) : join(r.id, k) };
}
function join(id, k) { P.tx = null; if (k === 'hop') return openHop(); if (DUO.P[k]) { const r = N.R[id]; return r && DUO.calls(r) === k && !P.ride && mode === 'town' ? DUO.P[k].go(r) : talk('친구가 먼저 갔나 봐!') } from = id; RIDE[k].open() }
share({ TM: { LINE, of, same, mates, held, on, begin, start, tick, end, call, order, wait, at: () => me.at, place: () => me.p, tap: () => me.n = (me.n + 1) % 100, with: k => !!from && N.R[from] && of(N.R[from])?.k === k, said: id => !!no[id], ask: id => { delete no[id] }, got: (r, k) => k === NO && (no[r.id] = 1, true), code: k => [24 + KEYS.indexOf(k), (me.n * 100 + me.p) * M8 + me.at % M8] } });
})();
