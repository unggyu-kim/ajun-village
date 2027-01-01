// 둘이 함께하는 미션: 아주 큰 물건을 둘이 같이 머리 위로 들어 옮기고, 동그라미를 하나씩 밟는다. 접속한 가족이나 친구와 하고, 아무도 없으면 로봇 친구가 돕는다
let CO = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ coAsk, coGot });
Object.assign(IC, { lift: '<path d="M8 6h32v15H8z" fill="#ff9cc6"/><path d="M21 6h6v15h-6z" fill="#ff5a48"/><circle cx="13" cy="29" r="5" fill="#ff9a3d"/><circle cx="35" cy="29" r="5" fill="#3f9df5"/><path d="M6 44q0-9 7-9t7 9zM28 44q0-9 7-9t7 9z" fill="#5a6bd8"/>' });
 // { k: 물건 번호, id: 같이 하는 기기(없으면 로봇), x, z, y: 물건 자리, held: 들고 있는지 }
const melonM = g => { add(g, ball(1.7, 36), '#3fae67', 0, 1.35, 0, { s: [1.25, .8, 1] }); for (let i = 0; i < 7; i++) add(g, torus(1.7, .09), '#23774a', 0, 1.35, 0, { r: [0, i * .449, 0], s: [1.25 - Math.abs(Math.sin(i * .449)) * .24, .81, 1], flat: 1 }); add(g, capsule(.09, .4), '#7a5a30', 0, 2.85, 0, { r: [0, 0, .5] }) };
const giftM = g => { add(g, rbox(3.3, 2.1, 3.3, .18), '#ff9cc6', 0, 1.05); add(g, rbox(3.5, .5, 3.5, .14), '#ff86b5', 0, 2.1); for (const r of [0, 1.57]) add(g, rbox(.6, 2.45, 3.56, .06), '#ffd93b', 0, 1.2, 0, { r: [0, r, 0] }); for (const s of [-1, 1]) add(g, torus(.45, .16), '#ffd93b', s * .45, 2.7, 0, { r: [0, .3, s * .6] }) };
const bigCakeM = g => { const q = partyCake(); q.scale.set(1.1, 1.15, 1.1); g.add(q) };
// [이름, 모양, 놓인 자리, 가져갈 자리, 처음 할 말]
const COS = [['큰 케이크', bigCakeM, [12, -7], [0, 11.6], '큰 케이크 옆으로 가자!'], ['큰 수박', melonM, [-9.5, -5.5], [9, 11], '큰 수박 옆으로 가자!'], ['큰 선물', giftM, [12, 12], [-4.5, -8.5], '큰 선물 옆으로 가자!']];
const coPic = k => thumb('co' + k, () => mk(COS[k][1])), coSend = c => CO?.id && N.R[CO.id] && emote(c, CO.id), coDist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// 같이 드는 짝이 지금 어디 있는지. 집에 들어갔거나 차를 탔으면 없는 것으로 본다
function coMate() { if (!CO.id) return CO.bot && { x: CO.bot.g.position.x, z: CO.bot.g.position.z }; const r = N.R[CO.id]; return r && r.d.m === 0 && !r.d.r && !r.d.c && r.py < 1 ? { x: r.px, z: r.pz, r } : null }

/* ---------- 누구랑 할까 ---------- */
const coFree = () => Object.values(N.R).filter(r => r.d.m === 0);
MISS.coop = {
  name: '둘이 같이 들기', c: '#e6d8fb', make: () => mk(giftM), end: '둘이 힘을 합쳤어! 최고의 팀이야!',
  ask() { const l = coFree(); if (!l.length) return coStart(Math.random() * COS.length | 0, null); panel('누구랑 같이 할까?', `<div class="cards">${l.map(r => `<button data-co="${r.id}" style="background:#fff0c4"><img alt="" src="${remoteFace(r)}"><b>${nmOf(r.d)}</b></button>`).join('')}<button data-co="" style="background:#e3e7f6"><img alt="" src="${faceOf('robot')}"><b>로봇 친구</b></button></div>`, 'miss'); say('누구랑 같이 할까?') },
  begin() { this.set = 0; const [, m, [x, z]] = COS[MISS.coop.k]; CO = { k: MISS.coop.k, id: MISS.coop.id, x, z, y: 0, held: 0, t: 0, lost: 0 }; const g = CO.g = grp(V.sc, x, 0, z); m(g); if (!CO.id) coBot() },
  steps: [
    { t: () => COS[CO.k][4], pic: () => coPic(CO.k), at: () => ({ x: CO.x, z: CO.z, kind: 1 }), ok: () => near(CO.x, CO.z, P.ride ? 7 : 3.2) && P.y < 1, done: () => P.ride && dismount() },
    { t: '둘이 같이 들자!', pic: () => coPic(CO.k), at: () => ({ x: CO.x, z: CO.z, kind: 1 }), ok: () => { const q = coMate(); return CO.up || CO.fin || (q && !P.ride && near(CO.x, CO.z, 3.6) && coDist(q, CO) < 3.7) }, done() { if (CO.fin) return; CO.held = 1; coSend(2202); snd.yay(); tone(220, 520, 0, .5, 'triangle', .2); burst(V.sc, CO.x, 1, CO.z, ['#ffd93b', '#fff'], 18, 4) } },
    { t: '영차, 영차! 같이 옮기자!', pic: () => coPic(CO.k), at: () => CO.held ? { x: COS[CO.k][3][0], z: COS[CO.k][3][1], kind: 1 } : { x: CO.x, z: CO.z, kind: 1 }, ok: () => CO.fin || CO.pad || (CO.held && coDist(CO, { x: COS[CO.k][3][0], z: COS[CO.k][3][1] }) < 1.6), done() { [CO.x, CO.z] = COS[CO.k][3]; CO.held = 0; CO.down = 1; if (CO.fin) return; coSend(2201); snd.star(); dropFx(CO.g); tone(300, 120, 0, .25, 'sine', .3); burst(V.sc, CO.x, 1, CO.z, ['#ffd93b', '#fff'], 18, 4); coPads() } },
    { t: '동그라미를 하나씩 밟자!', pic: () => coPic(CO.k), at: () => { const q = coMate(), [a, b] = CO.ps; return q && coDist(q, a) < coDist(q, b) ? b : a }, ok: () => { const q = coMate(); if (CO.fin) return true; if (!q || P.ride) return false; const [a, b] = CO.ps; return (coDist(P, a) < 1.35 && coDist(q, b) < 1.5) || (coDist(P, b) < 1.35 && coDist(q, a) < 1.5) }, done() { coSend(2200); CO.fin = 1; if (CO.id && N.R[CO.id]) setTimeout(() => { stars(10); snd.star(); talk('둘이 같이 해서 별을 열 개 더 받았어!') }, 4300) } }
  ],
  off() { const c = CO; if (!c) return; if (!c.fin) coSend(2203); CO = null; if (kid.pose === 'lift') kid.pose = 'stand'; const q = c.bot, g = c.g, p = c.pads; if (q && c.fin) q.dance = 4; setTimeout(() => { for (const o of [g, p, q?.g]) o?.parent?.remove(o); if (q && !CO?.bot) V.robot.g.visible = true }, c.fin ? 5200 : 0) }
};
function coStart(k, id) { if (P.ride && P.y > .3) return talk('먼저 땅에 내려 보자!'); MISS.coop.k = k; MISS.coop.id = id; MISS.coop.set = 1; startMission('coop') }
function coBot() { CO.id = null; const o = CO.bot = makeRobot(), v = V.robot.g; o.g.position.set(v.position.x, 0, v.position.z + 1.8); V.sc.add(o.g); v.visible = false }
function coPads() { const [x, z] = COS[CO.k][3], s = Math.hypot(x, z - 2) || 1, a = -(z - 2) / s, b = x / s; CO.ps = [1, -1].map(q => ({ x: x + a * 3.4 * q, z: z + b * 3.4 * q })); const g = CO.pads = grp(V.sc); CO.ps.forEach((p, i) => { p.m = grp(g, p.x, .05, p.z); add(p.m, cyl(1.25, 1.35, .12, 36), i ? '#58a6ff' : '#ffb01f', 0, .03, 0, { flat: 1 }); add(p.m, torus(1.25, .1), W, 0, .1, 0, { r: [1.57, 0, 0], flat: 1 }); for (const s of [-1, 1]) add(p.m, ball(.3, 14), W, s * .32, .08, 0, { s: [.8, .2, 1.5], flat: 1 }) }) }
const coInit = () => V.steps.push(coStep);
function coStep(dt) {
  if (!CO || M.cur !== 'coop') return; CO.t += dt; const [dx, dz] = COS[CO.k][3];
  if (CO.id && !N.R[CO.id]) { coBot(); CO.held = 0; talk('로봇 친구가 도와줄게!') } const b = CO.bot, q = coMate();
  if (b) { // 로봇: 물건 옆에 서고, 들고 나면 따라오고, 남은 동그라미를 밟는다
    const g = b.g.position; let tx = g.x, tz = g.z, v = 5; if (CO.held) { const d = coDist(P, g); if (d > 3.1) { tx = P.x + (g.x - P.x) / d * 3; tz = P.z + (g.z - P.z) / d * 3; v = 6.5 } } else if (CO.ps) { const [s, e] = CO.ps, m = coDist(P, s) < coDist(P, e) ? e : s; tx = m.x; tz = m.z } else { const a = near(CO.x, CO.z, 9) ? Math.atan2(CO.x - P.x, CO.z - P.z) : 1; tx = CO.x + Math.sin(a) * 2.6; tz = CO.z + Math.cos(a) * 2.6 }
    const ex = tx - g.x, ez = tz - g.z, e = Math.hypot(ex, ez); if (e > .15) { const s = Math.min(e, v * dt); g.x += ex / e * s; g.z += ez / e * s; turnTo(b.g, tx, tz, dt); g.y = Math.abs(Math.sin(now * 11)) * .14 } else { g.y = 0; turnTo(b.g, P.x, P.z, dt) } b.step(dt)
  }
  if (CO.held) {
    if (!q || P.ride) { CO.held = 0; kid.pose = 'stand'; talk('같이 들어야 해! 이리 와!') } else {
      const d = Math.hypot(P.x - q.x, P.z - q.z) || .01, ux = (P.x - q.x) / d, uz = (P.z - q.z) / d, L = d > 4.1 ? 4.1 : d < 2.3 ? d + (2.3 - d) * Math.min(1, dt * 6) : d; if (L !== d) { P.x = q.x + ux * L; P.z = q.z + uz * L; if (d > 4.6 && (CO.lost += dt) > 1.6) { CO.lost = -5; talk('천천히! 같이 가자!') } } // 혼자서는 멀리 못 간다
      const k = Math.min(1, dt * 9); CO.x = lerp(CO.x, (P.x + q.x) / 2, k); CO.z = lerp(CO.z, (P.z + q.z) / 2, k); kid.pose = 'lift'; if (q.r) { q.r.k.pose = 'lift'; q.r.pt = .4 } if ((CO.puff = (CO.puff || 0) + dt) > 7) { CO.puff = 0; say('영차, 영차!') }
    }
  } else if (kid.pose === 'lift') kid.pose = 'stand'; if (!CO.held && !CO.down && M.i === 2 && q && !P.ride && near(CO.x, CO.z, 3.6) && coDist(q, CO) < 3.7) { CO.held = 1; snd.yay(); grabFx() }
  CO.y = lerp(CO.y, CO.held ? 2.5 + Math.abs(Math.sin(now * 6)) * .06 : 0, Math.min(1, dt * 7)); CO.g.position.set(CO.x, CO.y, CO.z); if (!CO.held && M.i < 2) CO.g.scale.setScalar(1 + Math.sin(now * 4) * .025); else CO.g.scale.setScalar(1);
  CO.ps?.forEach(p => { const on = coDist(P, p) < 1.35 || (q && coDist(q, p) < 1.5); p.m.scale.set(1, on ? .5 : 1, 1); p.m.children[1].scale.setScalar(on ? 1.12 + Math.sin(now * 9) * .05 : 1) });
}

/* ---------- 다른 기기와 맞추기: 2000부터 같이 하자, 2100부터 좋아, 2200 끝, 2201 내려놓음, 2202 들었음, 2203 그만함 ---------- */
NB.push(['co', 'lift', '같이 들기']);
function coAsk(id) { const k = Math.random() * COS.length | 0; closeBar(); if (mode !== 'town') return talk('밖에 나가서 하자!'); emote(2000 + k, id); snd.tap(); talk('같이 하자고 물어볼게!') }
$('pbody').addEventListener('click', e => { const b = e.target.closest('[data-co]'); if (!b) return; snd.tap(); closePanel(true); if (b.dataset.co) coAsk(b.dataset.co); else coStart(Math.random() * COS.length | 0, null) });
function coGot(r, k) {
  if (k >= 2200 && k <= 2203) { if (!CO || CO.id !== r.id) return true; if (k === 2203) { coBot(); CO.held = 0; talk('로봇 친구가 도와줄게!') } else CO[['fin', 'pad', 'up'][k - 2200]] = 1; return true }
  if (k >= 2100 && k < 2100 + COS.length) { if (!M.cur) coStart(k - 2100, r.id); return true } if (!(k >= 2000 && k < 2000 + COS.length)) return false; const c = k - 2000;
  if (!started || M.cur || RC || CALL || mode !== 'town' || boatRide() || farOff() || !$('invite').hidden || !$('draw').hidden || !$('panel').hidden || P.y > .3) { emote(22, r.id); return true }
  $('invite').innerHTML = `<div class="erc"><div class="erw"><img alt="" src="${remoteFace(r)}"><b>${nmOf(r.d)}</b></div><div class="erb"><span class="ern big"><img alt="" src="${coPic(c)}"></span><b>같이 들자!</b></div><div class="askrow"><button data-er="0" aria-label="다음에">${ico('x')}</button><button data-er="1" class="ok" aria-label="좋아">${ico('check')}</button></div></div>`; $('invite').hidden = false; snd.horn(); say('둘이 같이 들자!', { keep: 1, must: 1 });
  const end = () => { clearTimeout(t); $('invite').hidden = true }, t = setTimeout(end, 20000); $('invite').onclick = e => { const b = e.target.closest('[data-er]'); if (!b) return; snd.tap(); end(); if (b.dataset.er === '0' || !N.R[r.id]) return emote(22, r.id); emote(2100 + c, r.id); coStart(c, r.id) }; return true;
}
share({ giftM, coInit });
})();
