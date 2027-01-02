// 친구들: 해찬이, 주우 — 집, 돌아다니기, 만나면 아이콘
let mine0 = null, pal = null, tag = null, evT = 45, openPal, TGO = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ useHome, startTag, closePal, tagReady, gather, bodies, apart, seatStep, friendStep, tapPal });
Object.assign(IC, {
  hand: '<path d="M15 26V12q0-4 3-4t3 4V8q0-4 3-4t3 4v4q0-3 3-3t3 3v6q0-3 3-3t3 3v11q0 15-14 15-10 0-14-9L6 26q-1-4 2-5t7 5z" fill="#ffd3b0" stroke="#e8a87a" stroke-width="2"/>', run: '<circle cx="30" cy="9" r="5.500" fill="#ff5a48"/><path d="M28 17l-9 5-7-2M27 18l-3 12 9 4 1 9M24 30l-6 8-9-1M28 20l5 6 7-1" fill="none" stroke="#ff5a48" stroke-width="5"/>',
  dance: '<path d="M17 35V11l22-5v24" fill="none" stroke="#b765d9" stroke-width="4.500"/><circle cx="12" cy="35" r="6.500" fill="#b765d9"/><circle cx="34" cy="30" r="6.500" fill="#ff86b5"/>', join: '<path d="M4 30q0-8 8-9l5-9h15l7 9q6 1 6 9v5H4z" fill="#3f9df5"/><circle cx="14" cy="36" r="6" fill="#2f3550"/><circle cx="35" cy="36" r="6" fill="#2f3550"/><circle cx="20" cy="17" r="3.500" fill="#fff"/><circle cx="29" cy="17" r="3.500" fill="#fff"/>',
  snack: '<path d="M24 14Q12 6 7 18 5 40 18 43q6-2 6-2t6 2q13-3 11-25-5-12-17-4z" fill="#ff5a48"/><path d="M24 14q0-7 6-10" fill="none" stroke="#8a5230" stroke-width="4"/>'
});
const FR = {}; // 마을에 사는 사람들(town.js가 채운다): 누군가 만들었고, 지금은 아무도 그 사람으로 놀고 있지 않은 캐릭터
 const homes = {};
const friendsInit = () => { mine0 = H };
/* 집 바꾸기: 우리 집과 친구 집은 같은 구조를 쓴다 */
function useHome(k) { mine0.light ??= lights.home; if (!k) H = mine0; else { if (!homes[k]) { homes[k] = houseHome(k); lightUp(homes[k].sc, 'home', 2.5, 1.5, [6, 16, 16], 19); homes[k].light = lights.home; homes[k].who = k } H = homes[k] } if (HOUSES[k]) babyHome(H, k); H.go?.(0); if (k && k === myHouse() && !H.art) H.hang(load('art', null)); mine0.light ??= lights.home; lights.home = H.light }
/* 사람을 누르면 뜨는 아이콘. 가까이 가기만 해서는 뜨지 않는다 */
function startTag(f) { if (farOff()) return talk('술래잡기는 마을에서 하자!'); if (mode !== 'town') return talk('술래잡기는 밖에 나가서 하자!'); tag = { f, t: 0, c: 0, x0: f.px, z0: f.pz }; [tag.x, tag.z] = backOff(f.px, f.pz, P.x, P.z, true); tagReady(f.px, f.pz, nowS() + 4600, () => chat(byPal(f), '나 잡아 봐라!')); closePal(3); f.join = 0; chat(byMe(), '술래잡기 하자! 멀리 떨어지고 시작!') }
const PFEEL = [['hi', 'hand', '안녕하기'], ['dance', 'dance', '춤추기']], PAL = [['feel', 'feels', '감정 표현'], ['ball', 'ball', '공놀이'], ['tag', 'run', '술래잡기'], ['snack', 'snack', '간식 먹기'], ['join', 'join', '같이 다니기'], ['help', 'bag2', '일 돕기']]; // 일 돕기는 일하는 사람에게만(work.js)
openPal = function (f) { if (pal === f) return; pal = f; closePet(); $('palbar').hidden = false; palBtns(f); if (!f.met) { f.met = 1; snd.star(); f.k.pose = 'wave'; f.pt = 2; f.hi = 0; f.say = resSay(f); chat(byPal(f), f.say[0]) } };
const palBtns = (f, feel) => $('palbar').innerHTML = `<div class="face"><img alt="" src="${palFace(f.id)}"><b>${f.name}</b></div>` + (feel ? [PAL[0], ...PFEEL] : PAL.filter(q => q[0] !== 'help' || f.work)).map(([k, i, n]) => `<button data-pal="${k}"${k === 'feel' ? ` aria-expanded="${!!feel}"` : ''} class="${(k === 'join' && f.join) || (k === 'feel' && feel) ? 'did' : ''}">${ico(i)}<span>${k === 'join' && f.join ? '따로 놀기' : n}</span></button>`).join('');
const palFace = k => faceFor(k, FR[k].wear);
function closePal(q) { if (pal && q) pal.quiet = q; pal = null; $('palbar').hidden = true }
const together = (f, pose, t) => { f.k.pose = kid.pose = pose; f.pt = t; clearTimeout(cheer.t); cheer.t = setTimeout(() => { if (kid.pose === pose) kid.pose = 'stand' }, t * 1000) };
$('palbar').onclick = e => {
  const b = e.target.closest('[data-pal]'), k = b?.dataset.pal, f = pal; if (!k || !f || busy || P.ride) return; if (k === 'feel') return snd.tap(), palBtns(f, !b.classList.contains('did')); const sc = scene(), mid = () => [(P.x + f.px) / 2, (P.z + f.pz) / 2]; P.tx = null; P.act = null; P.h = Math.atan2(f.px - P.x, f.pz - P.z); snd.tap();
  if (k === 'hi') { together(f, 'wave', 2.6); chat(byPal(f), f.say[f.hi = ((f.hi || 0) + 1) % 3]); burst(sc, ...[mid()[0], 3, mid()[1]], ['#ff5a80', '#ff9cc6'], 18, 4, 3) }
  if (k === 'dance') { together(f, 'cheer', 7); chat(byMe(), f.call + ', 같이 춤추자!'); playSong('bell'); setTimeout(() => song === 'bell' && app !== 'music' && stopSong(), 7000); for (let i = 0; i < 5; i++) setTimeout(() => burst(sc, mid()[0], 3, mid()[1], undefined, 14, 5), i * 1300); chain([7]) }
  if (k === 'ball') { const b = add(sc, ball(.34), '#ff9a3d'); add(b, torus(.34, .045), W); chat(byMe(), f.call + ', 받아!'); let n = -1; chain([4.8, q => { const t = q * 6, i = Math.min(5, t | 0), w = t - i, a = i % 2 ? 1 - w : w; if (i !== n) { n = i; snd.tap(); (i % 2 ? f.k : kid).pose = 'work'; (i % 2 ? kid : f.k).pose = 'cheer'; f.pt = 1 } b.position.set(lerp(P.x, f.px, a), 1.5 + Math.sin(w * 3.14) * 1.9, lerp(P.z, f.pz, a) + .3); b.rotation.x += .2 }], [.01, () => { sc.remove(b); together(f, 'cheer', 1.6); snd.yay(); chat(byPal(f), '잘 받는다! 또 하자!') }]) }
  if (k === 'snack') { const gs = [kid, f.k].map(q => { const g = grp(q.b, 0, 1.45, .85); foods[0][1](g); q.pose = 'work'; return g }); f.pt = 3; chat(byPal(f), '같이 먹으니까 더 맛있다!'); setTimeout(snd.bite, 500); chain([2, q => gs.forEach(g => g.scale.setScalar(1 - q * .85))], [.01, () => { gs.forEach(g => g.parent.remove(g)); together(f, 'cheer', 1.6); burst(sc, mid()[0], 3, mid()[1], ['#ff5a80', '#ffd93b'], 18, 4) }]) }
  if (k === 'tag') startTag(f); if (k === 'help') { const w = f.work; closePal(3); if (w) openWork(w) }
  if (k === 'join') { f.join = !f.join; chat(byMe(), f.join ? f.call + ', 같이 가자! 차도 같이 타자!' : f.call + ', 이따가 또 만나자!'); closePal(f.join ? 6 : 9); together(f, 'cheer', 1.4) }
};
const seatOf = o => { const s = o.seat; return o.kind === 'boat' ? [0, s[1] + .1, .25] : o.kind === 'art' ? [.7, s[1], s[2]] : o.ufo ? [0, 1.15, -1] : o.kind === 'plane' ? [0, .95, -1.6] : o.kind === 'rex' ? [0, s[1] - .3, s[2] - 1] : o.kind === 'dino' || o.kind === 'pet' ? [0, s[1] - .15, s[2] - 1.05] : [0, s[1] + .42, s[2] - 1.35] };
/* 술래잡기 준비: 서로 떨어진 뒤 3, 2, 1을 세고 시작한다. at은 시작 시각(서버 시계라 두 기기가 같이 센다) */

const openAt = (x, z) => V.obs.every(o => o.r ? Math.hypot(x - o.x, z - o.z) > o.r + .9 : Math.abs(x - o.x) > o.w + .9 || Math.abs(z - o.z) > o.d + .9);
function backOff(x, z, ox, oz, near) { // 상대에게서 멀어지는, 막히지 않은 자리
  const a = Math.atan2(x - ox, z - oz), inn = (u, w) => near ? Math.hypot(u, w - 2) < 17 && Math.abs(w - 2) < 12 : Math.hypot(u, w) < 60;
  for (const d of [8, 6.5, 5]) for (const q of [0, .5, -.5, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const u = x + Math.sin(a + q) * d, w = z + Math.cos(a + q) * d; if (inn(u, w) && Math.hypot(u - ox, w - oz) > 6 && [.3, .65, 1].every(k => openAt(lerp(x, u, k), lerp(z, w, k)))) return [u, w] } return [x, z];
}
function tagReady(ox, oz, at, go) { const [x, z] = P.ride ? [P.x, P.z] : backOff(P.x, P.z, ox, oz); TGO = { x0: P.x, z0: P.z, x, z, t0: nowS(), at, go, shown: 0, h: Math.atan2(ox - x, oz - z) } }
function tagStep() {
  const g = TGO; if (!g) return; const n = nowS(), left = g.at - n, c = $('count'); g.k = clamp((n - g.t0) / 1000, 0, 1);
  if (mode !== 'town' || RC) { TGO = null; tag = N.tag = null; c.hidden = true; return }
  P.tx = null; P.act = null; P.held = 0; if (!P.ride) { P.x = lerp(g.x0, g.x, g.k); P.z = lerp(g.z0, g.z, g.k); P.h = g.h }
  if (left <= 0) { TGO = null; c.textContent = '시작!'; c.hidden = false; tone(880, 880, 0, .5, 'square', .08); setTimeout(() => { if (!TGO && !RC) c.hidden = true }, 700); return g.go() }
  const s = Math.ceil(left / 1000); if (s <= 3 && s !== g.shown) { g.shown = s; c.hidden = false; c.textContent = s; tone(440, 440, 0, .25, 'square', .08); say(['', '하나', '둘', '셋'][s]) }
}
/* ---------- 여럿이 같이 다녀도 서로 겹치지 않게 ---------- */
// 같이 다니는 사람들은 내 뒤에 줄지어 선다. TR은 줄에 매인 것처럼 나를 끌려 오는 점이라, 제자리에서 돌기만 하면 줄이 움직이지 않는다
const TR = { x: 0, z: 0, ux: 0, uz: -1, sc: null }, girth = id => .76 * Math.max(1, bigOf(id)), partyOf = () => Object.values(FR).filter(f => f.join && !f.on && !f.racing && tag?.f !== f);
function trail() { const dx = TR.x - P.x, dz = TR.z - P.z, d = Math.hypot(dx, dz); if (d > 6) return lineUp(-Math.sin(P.h), -Math.cos(P.h)); if (d > .4) { TR.ux = dx / d; TR.uz = dz / d } if (d > 2) { TR.x = P.x + TR.ux * 2; TR.z = P.z + TR.uz * 2 } }
function lineUp(ux, uz) { TR.ux = ux; TR.uz = uz; TR.x = P.x + ux * 2; TR.z = P.z + uz * 2 }
function lineSpot(i, n) { // 밖에서는 지그재그로, 카메라가 낮은 집 안에서는 앞뒤로 가려지지 않게 옆으로 한 줄로
  if (mode === 'home') { if (Math.abs(TR.ux) > .35) TR.sx = Math.sign(TR.ux); return { x: P.x + (TR.sx || -1) * (1.9 + i * 1.75), z: P.z } }
  const s = n < 2 ? 0 : i % 2 ? 1.15 : -1.15, b = 1.9 + i * .95; return { x: P.x + TR.ux * b + TR.uz * s, z: P.z + TR.uz * b - TR.ux * s }
}
// 장소를 옮긴 다음: 벽이나 건물에 걸리지 않는 쪽을 골라 모두 내 곁에 세운다
function gather() {
  TR.sc = scene(); const l = partyOf(), ok = s => { if (mode === 'town') { if (brOn()) return !!brAt(s.x, s.z, -.4); const i = (atSea() || onSun()) && isleAt(P.x, P.z, 1); return openAt(s.x, s.z) && (i ? Math.hypot(s.x - i.x, s.z - i.z) < i.r - 1 : !atSea() || swimming() || (Math.abs(s.x - PIER.x) < 1.8 && s.z < PIER.z1 - 1)) } const q = inHome(s.x, s.z, 1, 1.2, 1); return Math.hypot(q[0] - s.x, q[1] - s.z) < .3 }; let best = -1, to = 0;
  for (const a of [0, .8, -.8, 1.57, -1.57, 2.4, -2.4, 3.14]) { lineUp(-Math.sin(P.h + a), -Math.cos(P.h + a)); const c = l.filter((f, i) => ok(lineSpot(i, l.length))).length; if (c > best) { best = c; to = a } if (c === l.length) break }
  lineUp(-Math.sin(P.h + to), -Math.cos(P.h + to)); l.forEach((f, i) => { const s = lineSpot(i, l.length); if (mode === 'home') [s.x, s.z] = inHome(s.x, s.z, 1, 1.2, 1); f.px = s.x; f.pz = s.z; f.still = 0; f.jam = 0 });
}
// 지금 이 장면에 서 있는 사람들. mine이 참이면 나와 같이 다니는 사람까지 넣는다
function bodies(self, mine) {
  const sc = scene(), l = []; if (mine && !P.ride && kid.g.parent === sc) l.push({ x: P.x, z: P.z, r: girth(N.me ?? 0) });
  for (const k in FR) { const f = FR[k]; if (f !== self && !f.on && (mine || !f.join) && f.k.g.visible && f.k.g.parent === sc) l.push({ x: f.px, z: f.pz, r: girth(f.id) }) }
  for (const k in N.R) { const r = N.R[k]; if (r.g.visible && !r.att && !r.ro && r.py < 1 && r.g.parent === sc) l.push({ x: r.px, z: r.pz, r: girth(r.d.n) }) } return l;
}
// 겹친 만큼 비켜선다. 정면으로 부딪치면 옆으로 조금 돌아 나온다
function apart(p, r, l, max = 99) { for (const o of l) { let dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); const q = r + o.r; if (d >= q) continue; if (d < .01) { dx = .01; dz = 0; d = .01 } const m = Math.min(max, q - d); p.x += (dx + dz * .3) / d * m; p.z += (dz - dx * .3) / d * m } return p }
// 탈것에 n명이 더 탈 때의 자리: 혼자면 가운데, 둘이면 나란히, 더 많으면 그 위로 목말을 탄다
function seatsOf(o, n) {
  const [x, y, z] = seatOf(o), w = 1 / o.g.scale.x, art = o.kind === 'art', boat = o.kind === 'boat', l = []; if (n < 2 && !art) return [boat ? [x, y, z] : [x, y, Math.min(z, o.seat[2] - 1.45 * w)]];
  for (let i = 0; i < n; i++) { const t = i >> 1, one = i === n - 1 && n % 2 && !art; l.push(boat && i === 2 && n === 3 ? [0, y, z + 1.7] : [one ? 0 : (i % 2 ? 1 : -1) * (art ? 1.6 : .84) * w, y + t * 2.1 * w, art ? z : boat ? z + .1 : Math.min(z, o.seat[2] - 1.45 * w)]) } return l;
}
function seatStep() { // 다른 기기에서 온 사람과 내 친구들을 한 줄로 세어서 자리를 나눈다
  const m = new Map(), put = (o, g, k) => { if (!o) return; if (!m.has(o)) m.set(o, []); m.get(o).push([k, g]) }, host = P.ride?.kind === 'guest' ? N.R[P.ride.from]?.ro : P.ride;
  for (const k in N.R) { const r = N.R[k]; if (r.att && !r.ro && r.g.visible) put(r.att, r.g, '0' + k) } if (P.ride?.kind === 'guest') put(host, kid.g, '0' + N.uid); for (const k in FR) if (FR[k].on) put(host, FR[k].k.g, '1' + k);
  for (const [o, l] of m) { l.sort((a, b) => a[0] < b[0] ? -1 : 1); const s = seatsOf(o, l.length); l.forEach((q, i) => q[1].position.set(...s[i])) }
}
function friendStep(dt) {
  tagStep(); lfTick(dt); wkStep(dt);
  const ok = mode === 'town' || mode === 'home', free = started && !busy && !edit;
  let off = ok && TR.sc !== scene(); if (ok) for (const k in FR) { const f = FR[k]; if (f.on && (P.ride !== f.on || !f.join)) { f.on = null; f.k.pose = 'stand'; f.k.g.scale.setScalar(1); f.px = P.x + 1.6; f.pz = P.z + 1.2; V.sc.add(f.k.g); off = 1 } } if (off) gather(); if (ok) trail(); const party = partyOf();
  for (const k in FR) {
    const f = FR[k], g = f.k.g, sc = scene(); f.quiet = Math.max(0, f.quiet - dt); f.away = Math.max(0, (f.away || 0) - dt); f.pt = Math.max(0, (f.pt || 0) - dt); if (!f.pt && !f.lf?.u && !f.lf?.ev && f.k.pose !== 'sit' && f.k.pose !== 'stand') f.k.pose = 'stand';
    if (!ok) { continue }
    // 같이 차에 타기
    if (f.join && P.ride && f.on !== P.ride) { f.on = P.ride; (P.ride.b || P.ride.g.children[0]).add(g); g.rotation.set(0, 0, 0); g.scale.setScalar(1 / P.ride.g.scale.x); f.k.pose = 'sit'; f.bub.visible = false }
    if (f.on) { f.k.step(dt, 0); continue }
    const here = !f.racing && ((mode === 'town' && !f.away) || f.join || (mode === 'home' && !f.work && lfHere(f))); g.visible = here; if (!here) continue; if (g.parent !== sc) { sc.add(g); if (f.join) { f.ih = null } else if (mode === 'home') { const i = Object.values(FR).filter(q => q.house === f.house).indexOf(f); f.px = [6.6, 2.4, 8, 1, 7.4, 3.2][i % 6]; f.pz = [1.4, 2.4, 2.8, .8, .4, 3.2][i % 6]; f.ih = null; f.met = 0 } else if (f.wx != null) { f.px = f.wx; f.pz = f.wz } }
    if (raidHelp(f, dt)) continue; if (lifeStep(f, dt)) continue; // 가구를 쓰거나 식탁에 모인 사람(life.js)
    const dx = P.x - f.px, dz = P.z - f.pz, d = Math.hypot(dx, dz); let tx = null, tz, sp = 0, v = 3, inn = false; const run = tag?.f === f;
    if (run && TGO) { const k = TGO.k || 0; f.px = lerp(tag.x0, tag.x, k); f.pz = lerp(tag.z0, tag.z, k); sp = k < 1 ? 6 : 0 }
    else if (run) { tag.t += dt; if (tag.c <= 0 && d < 1.7 && !P.ride) { snd.star(); tag.t = 99 } const a = Math.atan2(f.pz, f.px) , q = f.t; if (d < 6.5) { tx = f.px - dx / d * 6; tz = f.pz - dz / d * 6; if (Math.hypot(tx, tz - 2) > 17 || Math.abs(tz - 2) > 12) { tx = f.px + -dz / d * 7 * (f.side ??= pick([-1, 1])); tz = f.pz + dx / d * 7 * f.side; if (Math.hypot(tx, tz - 2) > 17) { tx = f.px * .5; tz = f.pz * .5 } } v = 5.4 } if (tag.t > 30) { const won = tag.t >= 99; tag = null; f.side = null; together(f, 'cheer', 2.6); if (won) { stars(1); snd.yay(); burst(V.sc, f.px, 3, f.pz, undefined, 40, 7); talk('잡았다! 별 한 개! 아준이 정말 빠르다!') } else chat(byPal(f), '헥헥, 재밌었다! 또 하자!') } }
    else if (f.come && mode === 'town') { tx = P.x; tz = P.z; v = 6; if (d < 2.6 || P.ride) { f.come = 0; if (!P.ride) { f.met = 0; f.stay = 8; f.k.pose = 'wave'; f.pt = 2.5 } } }
    else if (f.join) { // 내 뒤의 자기 자리로 걸어간다. 도착하면 내가 조금 멀어질 때까지 그대로 서 있는다
      const i = Math.max(0, party.indexOf(f)), s = apart(lineSpot(i, party.length), girth(f.id), bodies(f)); if (mode === 'town') outOf(s, .6); else [s.x, s.z] = inHome(s.x, s.z, 1, 1.2, 1); if (d > 26) { f.px = s.x; f.pz = s.z } const e = Math.hypot(s.x - f.px, s.z - f.pz);
      f.wait = Math.max(0, (f.wait || 0) - dt); if (e < .3) f.still = 1; if (f.still && d > 3.1 + i * (mode === 'home' ? 1.75 : .95)) f.still = 0; if (!f.still && !f.wait) { tx = s.x; tz = s.z; v = clamp(e * 2.4, 3, 9) }
    }
    else if (f.stay > 0) f.stay -= dt; else if (mode === 'town' && (d > 3.6 || wkGo(f)) && pal !== f) { const w = palWalk(f, dt); if (w) { [tx, tz] = w; v = f.old ? 1.6 : 2.6 } } else if (mode === 'home' && d > 3 && pal !== f) { inn = true; const o = f.ih ??= { h: f.h, v: f.old ? 1.4 : 2, rest: rnd(.5, 4) }; o.x = f.px; o.z = f.pz; sp = strollHome(o, dt); inRoom(o, .4); f.px = o.x; f.pz = o.z; f.h = o.h } // 집 안에서도 방 사이를 걸어 다닌다
    if (tx !== null && mode === 'home') [tx, tz] = gapWay(f.px, f.pz, tx, tz); const bx = f.px, bz = f.pz; if (tx !== null) { const ex = tx - f.px, ez = tz - f.pz, e = Math.hypot(ex, ez); if (e > .25) { sp = Math.min(v, e * 4); f.h += angle(Math.atan2(ex, ez) - f.h) * Math.min(1, dt * 9); f.px += ex / e * sp * dt; f.pz += ez / e * sp * dt } } else if (!inn) f.h += angle(Math.atan2(dx, dz) - f.h) * Math.min(1, dt * 7);
    if (f.join && !run) { const p = apart({ x: f.px, z: f.pz }, girth(f.id), bodies(f, 1), dt * 9); f.px = p.x; f.pz = p.z }
    if (mode === 'town') for (const o of V.obs) { const ox = f.px - o.x, oz = f.pz - o.z; if (o.r) { const e = Math.hypot(ox, oz) || .01, r = o.r + .5; if (e < r) { f.px = o.x + ox / e * r; f.pz = o.z + oz / e * r } } else { const a = o.w + .5 - Math.abs(ox), b = o.d + .5 - Math.abs(oz); if (a > 0 && b > 0) a < b ? f.px += Math.sign(ox) * a : f.pz += Math.sign(oz) * b } } else { const q = { x: f.px, z: f.pz }; gapStop(q, .4); [f.px, f.pz] = inHome(q.x, q.z, 1, 1.2, 1) }
    if (f.join && !run) { const w = Math.hypot(f.px - bx, f.pz - bz) / Math.max(dt, .001); if (tx !== null && w < sp * .35) { if ((f.jam = (f.jam || 0) + dt) > .5) { f.jam = 0; f.wait = 1.5; f.still = 1 } } else f.jam = 0; sp = Math.min(9, w) } // 길이 막히면 제자리걸음을 하지 않고 선다
    if (mode === 'town') { if (f.join) brKeep(f, 'px', 'pz'); f.wx = f.px; f.wz = f.pz } g.visible = mode !== 'town' || d < 60; if (!g.visible) continue; g.position.set(f.px, mode === 'town' ? swimAs(f.k, f.px, f.pz, sp) : 0, f.pz); g.rotation.y = f.h; f.k.step(dt, sp > .4 ? sp : 0); f.tag.visible = started && !edit && !selfie && d < 8 && !P.ride; f.bub.visible = !pal && !run && !f.join && d < 9; f.bub.position.y = f.tag.position.y + 1 + Math.sin(now * 4) * .1;
  }
  if (tag && mode !== 'town') tag = null; if (tag && !P.ride) target({ x: tag.f.px, z: tag.f.pz, kind: 1 });
  if (pal && !busy) { const d = Math.hypot(P.x - pal.px, P.z - pal.pz); if (P.ride || !ok || d > 5.4 || !pal.k.g.visible) closePal(1) }
  // 가끔 친구가 먼저 놀자고 달려온다
  if (free && mode === 'town' && !atSea() && !P.ride && !M.cur && !pal && !N.bar && !tag && $('phone').hidden && (evT -= dt) < 0) { evT = rnd(70, 110); const l = Object.values(FR).filter(f => !f.join && !f.away && !f.work && !wkGo(f) && !RC), f = l.length && pick(l); if (f && Math.hypot(f.px - P.x, f.pz - P.z) > 6) { if (Math.hypot(f.px - P.x, f.pz - P.z) > 22) { f.px = P.x + 13; f.pz = P.z + 9 } f.come = 1; talk(`${f.name}! 같이 놀자!`) } }
}
function tapPal() { // 마을 사람과 접속한 친구(타고 있는 탈것까지) 가운데 손가락에 가장 먼저 닿은 사람
  const sc = scene(), l = Object.values(FR).filter(f => f.k.g.visible && f.k.g.parent === sc).map(f => f.k.g); for (const k in N.R) { const r = N.R[k]; if (r.g.visible) l.push(r.ro?.g || r.g) }
  ray.setFromCamera(v2, cam); let o = l.length && ray.intersectObjects(l, true)[0]?.object; while (o && !o.userData.pal && !o.userData.net) o = o.parent; if (!o) return false; if (o.userData.net) return tapNet(N.R[o.userData.net]);
  const f = FR[o.userData.pal]; snd.tap(); if (tag) return false; f.quiet = 0; if (Math.hypot(P.x - f.px, P.z - f.pz) < 5 && !f.on) { pal = null; openPal(f) } else go(f.px + 1.5, f.pz + 1.5, { r: 2.2, run: () => { f.quiet = 0; openPal(f) } }); return true
}
share({ FR, homes, friendsInit, palFace, seatOf, openAt });
})();
