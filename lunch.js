// 도시락: 냉장고 재료를 골라 도시락통에 담고, 아빠 회사에 가져다준다. 아빠가 안에 든 것을 보고 좋아하고, 일도 조금 도와줄 수 있다
(() => {
// 냉장고가 비어 있어도 쌀 수 있게 엄마가 늘 만들어 두는 것
const BASE = {
  onigi: ['주먹밥', g => { const q = grp(g, 0, .62, 0); add(q, G('lbon', () => { const s = new T.Shape(); s.moveTo(0, .62); s.quadraticCurveTo(.16, .62, .3, .4); s.lineTo(.6, -.28); s.quadraticCurveTo(.66, -.52, .4, -.54); s.lineTo(-.4, -.54); s.quadraticCurveTo(-.66, -.52, -.6, -.28); s.lineTo(-.3, .4); s.quadraticCurveTo(-.16, .62, 0, .62); const e = new T.ExtrudeGeometry(s, { depth: .4, bevelSize: .1, bevelThickness: .1, bevelSegments: 3 }); e.translate(0, 0, -.2); return e }), W); add(q, rbox(.52, .4, .64, .04), '#2c3a33', 0, -.42); for (const s of [-1, 1]) { add(q, ball(.055, 10), K, s * .17, .08, .31, { flat: 1 }); add(q, ball(.07, 10), '#ff9d92', s * .32, -.06, .28, { s: [1, .7, .4], flat: 1 }) } add(q, torus(.07, .022, Math.PI), K, 0, .02, .31, { r: [0, 0, Math.PI], flat: 1 }) }],
  octo0: ['문어 소시지', g => { add(g, ball(.44, 20), '#ff6f5e', 0, .85, 0, { s: [1, 1.1, 1] }); for (let i = 0; i < 6; i++) add(g, capsule(.11, .24), '#ff6f5e', Math.cos(i * 1.047) * .36, .3, Math.sin(i * 1.047) * .36, { r: [Math.sin(i * 1.047) * -.6, 0, Math.cos(i * 1.047) * .6] }); for (const s of [-1, 1]) add(g, ball(.06, 10), K, s * .15, .92, .41, { flat: 1 }); add(g, torus(.07, .025), '#a5362c', 0, .76, .43, { flat: 1 }) }],
  roll: ['달걀말이', g => { for (const [x, y] of [[-.42, .38], [.42, .38], [0, 1]]) { const q = grp(g, x, y, 0); add(q, rbox(.78, .6, .7, .2), '#ffd75a'); for (const r of [.1, .2]) add(q, torus(r, .025), '#f0a92e', 0, 0, .36, { s: [1.2, .9, 1], flat: 1 }) } }]
};
// 아빠가 도시락을 보고 하는 말
const SEE = { onigi: '웃는 주먹밥이네! 귀여워!', octo0: '문어 소시지다! 꿈틀꿈틀!', roll: '노란 달걀말이다! 말랑말랑!', noodle: '호로록 국수다!', meat: '힘이 나는 고기다!', leek: '파도 잘 먹을 수 있지!', fish: '고소한 생선이다!', lemon: '레몬이다! 아이 셔!', cheese: '쭈욱 늘어나는 치즈다!', tomato: '빨간 토마토다! 톡톡!', mushroom: '쫄깃쫄깃 버섯이다!', egg: '동글동글 달걀이다!', milk: '시원한 우유다! 꿀꺽꿀꺽!', berry: '새콤달콤 딸기다!', carrot: '당근이다! 아삭아삭!', rice: '따뜻한 밥이다!', apple: '사과다! 아삭아삭!', banana: '달콤한 바나나다!', crab: '우와! 꽃게다!', octo: '우와! 문어다!', squid: '쫄깃한 오징어다!', eel: '힘이 나는 장어다!', weed: '바다에서 온 미역이다!' };
const lbOf = k => BASE[k] || FOOD[k], lbPic = k => BASE[k] ? thumb('lb' + k, () => mk(BASE[k][1])) : foodPic(k), LMAX = 6, LMIN = 3;
const LB = { who: null, items: [], ok: 0, given: 0, away: 0 }; // items: [무엇, 가로, 세로] 도시락통 안의 자리(0~1)
/* 뚜껑을 연 도시락통. 위에서 본 모양으로 담은 것을 그 자리에 놓는다 */
const BW = 3.6, BD = 2.5;
const lbBox = g => { add(g, rbox(BW + .3, .55, BD + .3, .24), '#ff7a59', 0, .28); add(g, rbox(BW, .5, BD, .2), '#fff6e3', 0, .34) };
function lbFill(g, items) { lbBox(g); return items.map(([k, x, y]) => { const q = grp(g, (x - .5) * (BW - .7), .58, (y - .5) * (BD - .6)); q.rotation.x = -.75; q.scale.setScalar(.72); lbOf(k)[1](q); return q }) }
// 보자기에 싼 도시락: 들고 가는 모양
const wrapM = g => { add(g, rbox(1.5, .75, 1.1, .28), '#58a6ff', 0, .42); for (const [x, z] of [[-.45, .25], [.1, .4], [.5, 0], [-.2, -.2], [.35, -.35]]) add(g, ball(.1, 8), W, x, .8, z, { s: [1, .2, 1], flat: 1 }); for (const s of [-1, 1]) { add(g, ball(.3, 14), '#3f86e0', s * .32, .98, 0, { s: [1.25, .75, .6], r: [0, 0, s * .45] }); add(g, ball(.17, 10), '#3f86e0', s * .2, .78, .3, { s: [1, 1.3, .5], r: [.4, 0, s * .5] }) } add(g, ball(.17, 12), '#58a6ff', 0, .93, 0) };
const lbMake = () => mk(g => { const q = grp(g); q.rotation.x = .75; lbFill(q, [['onigi', .2, .35], ['octo0', .55, .3], ['roll', .84, .62], ['berry', .3, .82], ['carrot', .6, .82]]) });
const lunchCard = () => ['도시락 싸기', '#fff0b3', () => thumb('mlunch', lbMake), () => startMission('lunch')];

/* ---------- 누구에게 줄까 ---------- */
// 아빠가 먼저다. 아빠가 지금 접속해 있어도 회사에는 아빠가 있다(아빠 화면에는 도시락이 왔다고 알린다). 내가 아빠이거나 아빠가 집에서 지내면 회사에 다니는 다른 가족, 없으면 엄마
function lbWho() {
  const me = N.me ?? 0, l = [...new Set([...Object.keys(FR).map(k => FR[k].id), ...Object.values(N.R).map(r => r.d.n)])], dad = n => { const a = relOf(me); return n !== me && ((a && a[0] === n && a[1] !== '친구' && relOf(n)?.[1] === '아빠') || (relOf(n)?.[0] === me && relOf(n)?.[1] === '아빠')) };
  const d = l.find(dad) ?? (me !== 4 ? 4 : undefined); if (d !== undefined && wkOf(d)) return d; const o = l.filter(n => n !== me && wkOf(n)), fam = n => n < 7 || isMine(n); return o.find(fam) ?? d ?? (me !== 3 ? 3 : o[0] ?? 4);
}
const lbKey = () => LB.who !== null && wkOf(LB.who) || 'office', lbWork = () => WK[lbKey()], lbDad = () => LB.who === 4 || (LB.who !== null && relOf(LB.who)?.[1] === '아빠');
const lbMom = () => { const me = N.me ?? 0; return me === 3 || played(3) || LB.who === 3 ? null : 3 };
const lbFace = () => faceFor(LB.who ?? 4, wkWear(LB.who ?? 4));
const lbHome = () => { const h = HOUSES[myHouse()]; return h ? { x: h.x, z: h.z + 6 } : { x: -14, z: -18.2 } }, lbDoor = () => { const [x, z] = lbWork().door; return { x, z } };
function lbBag(on) { LB.bag?.parent?.remove(LB.bag); LB.bag = null; if (on) { const g = LB.bag = grp(kid.b, 0, .62, .66); g.scale.setScalar(.62); wrapM(g); bake([g]) } }

MISS.lunch = {
  name: '아빠 도시락', c: '#fff0b3', make: lbMake, end: '도시락 배달 끝! 정말 잘했어!', steps: [
    { t: '집에 가서 도시락을 싸자!', pic: () => thumb('mlunch', lbMake), at: () => erVia(lbHome()), ok: () => { if (LB.ok) return true; const h = lbHome(); if (!near(h.x, h.z, 8)) LB.away = 1; else if (LB.away && $('panel').hidden && P.y < 1 && near(h.x, h.z, P.ride ? 6 : 2.8)) lbPack(); return false }, done: () => lbBag(1) },
    { t: () => lbDad() ? '아빠 회사로 가져다주자!' : '회사로 가져다주자!', pic: lbFace, at: () => erVia(lbDoor()), ok: () => { if (LB.given) return true; const d = lbDoor(); if (!near(d.x, d.z, 8)) LB.away = 1; else if (LB.away && !busy && $('panel').hidden && P.y < 1 && near(d.x, d.z, P.ride ? 6 : 2.8)) lbVisit(); return false } }
  ],
  begin() { LB.who = lbWho(); LB.given = 0; LB.away = 1; if (LB.ok) setTimeout(() => M.cur === 'lunch' && lbBag(1), 50) },
  off() { if (LB.who !== null) wkSend(LB.who, 0); lbBag(0); if (!$('panel').hidden && $('panel').classList.contains('lunch')) closePanel(true); if (LB.given) { LB.ok = 0; LB.items = [] } }
};

/* ---------- 도시락 싸기 ---------- */
let took = {}, dg = null, slid = 0;
const left = k => BASE[k] ? 9 : lfStock(k) - (took[k] || 0), bx = () => $('pbody').querySelector('.lbx');
function lbPack() {
  if (P.ride) return dismount(lbPack); LB.away = 0; if (LB.who !== null) wkSend(LB.who, 1); LB.items = []; took = {}; air = []; const l = [...Object.keys(FOOD).filter(k => lfStock(k) > 0), ...Object.keys(BASE)], mom = lbMom(); snd.door();
  panel('도시락 싸기', `<div class="lbwrap"><div class="lbf">${l.map(k => `<button data-lb="${k}" aria-label="${lbOf(k)[0]}"><img alt="" draggable="false" src="${lbPic(k)}"></button>`).join('')}</div><div class="lbr"><div class="lbt">${mom !== null ? `<img class="fc" alt="" src="${faceFor(mom, npcWear(mom))}">` : ''}<img class="ar" alt="" src="${lbFace()}"></div><div class="lbx" aria-label="도시락통"></div><button data-lbok class="ok" aria-label="다 쌌어요" disabled>${ico('check')}</button></div></div>`, 'lunch');
  say(mom !== null ? '엄마랑 같이 도시락을 싸자! 먹을 것을 도시락통에 넣어 봐!' : '먹을 것을 도시락통에 넣어 봐!', { must: 1 });
}
function lbPut(k, x, y) {
  if (LB.items.length >= LMAX) { snd.no(); return say('도시락통이 꽉 찼어!') } if (left(k) < 1) { snd.no(); return } took[k] = (took[k] || 0) + 1; x = clamp(x, .12, .88); y = clamp(y, .18, .82); const it = [k, x, y]; LB.items.push(it);
  const i = new Image(); i.src = lbPic(k); i.alt = ''; i.draggable = false; i.className = 'lbi'; i.style.left = x * 100 + '%'; i.style.top = y * 100 + '%'; i.it = it; bx().append(i); snd.star(); say(LB.items.length === LMIN ? '맛있겠다! 더 넣어도 돼!' : lbOf(k)[0] + '!'); show();
}
function show() { for (const b of $('pbody').querySelectorAll('[data-lb]')) b.classList.toggle('took', left(b.dataset.lb) < 1); const p = $('pbody').querySelector('[data-lbok]'), on = LB.items.length >= LMIN; p.disabled = !on; p.classList.toggle('hint', on) }
// 빈자리 찾기: 끌지 않고 누르기만 했을 때. 날아가는 중인 것(air)의 자리도 비워 둔다
let air = [];
const gap = () => [[.2, .3], [.5, .3], [.8, .3], [.2, .72], [.5, .72], [.8, .72]].map(s => [s, Math.min(9, ...[...LB.items, ...air].map(i => Math.hypot(i[1] - s[0], i[2] - s[1])))]).sort((a, b) => b[1] - a[1])[0][0];
const inBox = e => { const r = bx()?.getBoundingClientRect(); return r && e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20 && [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] };
$('pbody').addEventListener('pointerdown', e => {
  if (!$('panel').classList.contains('lunch') || dg) return; const b = e.target.closest('[data-lb]'), i = e.target.closest('.lbi'); if (!b && !i || (b && left(b.dataset.lb) < 1)) return; const k = b ? b.dataset.lb : i.it[0], src = (b ? b.firstChild : i).getBoundingClientRect();
  const g = new Image(); g.src = lbPic(k); g.className = 'lbg'; g.style.width = Math.max(70, src.width) + 'px'; g.hidden = !!b; document.body.append(g); dg = { k, g, i, id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; if (i) i.style.opacity = .25; mv(e);
});
const mv = e => { if (!dg || e.pointerId !== dg.id) return; if (Math.hypot(e.clientX - dg.x, e.clientY - dg.y) > 14 && !dg.far) { dg.far = 1; dg.g.hidden = false; snd.tap() } dg.g.style.left = e.clientX + 'px'; dg.g.style.top = e.clientY + 'px'; bx()?.classList.toggle('over', !!(dg.far && inBox(e))) };
const drop = e => {
  if (!dg || e.pointerId !== dg.id) return; const d = dg, at = e.type === 'pointerup' && d.far && inBox(e); dg = null; d.g.remove(); if (!bx()) return; bx().classList.remove('over'); if (d.far) slid = now;
  if (d.i) { d.i.style.opacity = ''; if (!d.far) return; if (at) { d.i.it[1] = clamp(at[0], .12, .88); d.i.it[2] = clamp(at[1], .18, .82); d.i.style.left = d.i.it[1] * 100 + '%'; d.i.style.top = d.i.it[2] * 100 + '%'; snd.tap() } else if (e.type === 'pointerup') { LB.items.splice(LB.items.indexOf(d.i.it), 1); took[d.k]--; d.i.remove(); snd.tap(); show() } return } // 통 밖으로 빼면 냉장고로 돌아간다
  if (at) lbPut(d.k, ...at);
};
addEventListener('pointermove', mv); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('[data-lb],[data-lbok]'); if (!b) return; if ('lbok' in b.dataset) { if (LB.items.length < LMIN || LB.ok) return; for (const [k] of LB.items) if (!BASE[k]) lfSpend(k); save('food', S.food); LB.ok = 1; LB.away = 1; snd.yay(); closePanel(true); return cheer(1.6) }
  if (now - slid < .3) return; const k = b.dataset.lb; if (left(k) - air.filter(i => i[0] === k).length < 1 || LB.items.length + air.length >= LMAX) return left(k) < 1 || LB.items.length >= LMAX ? lbPut(k, 0, 0) : undefined; const s = gap(), fly = [k, ...s]; air.push(fly); const r = bx().getBoundingClientRect(), to = { getBoundingClientRect: () => ({ left: r.left + s[0] * r.width, top: r.top + s[1] * r.height, width: 0, height: 0 }) }; flyTo(b.firstChild, to, () => { if (!air.includes(fly)) return; air = air.filter(i => i !== fly); if (bx()) lbPut(k, ...s) });
});

/* ---------- 회사에서 도시락 주기 ---------- */
function lbVisit() {
  if (P.ride) return dismount(lbVisit); LB.away = 0; lbBag(0); if (LB.who !== null) wkSend(LB.who, 1); const dad = lbDad();
  wkOpen(lbKey(), { who: LB.who, once: 1, off: () => { if (!LB.given && M.cur === 'lunch') lbBag(1) }, scene({ m, ct, sc, run, men, boss, begin, hold }) {
    hold(1); ct.visible = false; const g = kid.g, bag = grp(kid.b, 0, .62, .66), at = boss.g.position.clone(), rot = boss.g.rotation.y, [X, Z] = [-1, .1], tall = bigOf(boss.id); bag.scale.setScalar(.62); wrapM(bag); m.pack = bag; const tb = grp(sc, 3, 0, 1.9); add(tb, cyl(1.05, 1.05, .16, 28), '#fff0c9', 0, 1.1); add(tb, cyl(.16, .2, 1.05, 14), '#d99a5b', 0, .53); add(tb, cyl(.6, .66, .1, 22), '#d99a5b', 0, .05); kid.pose = 'work'; g.position.set(8, 0, Z); g.rotation.y = -1.57; m.kidSp = 3;
    run.go(1.6, k => g.position.x = lerp(8, 1.5, k), () => {
      m.kidSp = 0; boss.busy = 0; boss.mood('wow', 1.6); boss.o.act?.('wow'); lbTell(); talkAs(voOf(boss.id), (N.me ?? 0) !== 0 ? '우와! 회사까지 와 줬구나!' : dad ? '우와! 우리 아준이가 회사에 왔네!' : '우와! 아준이가 회사에 왔네!'); run.wait(2.4, () => {
        boss.sp = 3; boss.pose = ''; boss.g.rotation.y = 1.3; run.go(1.1, k => boss.g.position.set(lerp(at.x, X, k), 0, lerp(at.z, Z, k)), () => { // 달려와서 꼭 안아 준다
          boss.sp = 0; boss.g.rotation.y = 1.57; sc.attach(bag); { const p = bag.position.clone(), s = bag.scale.x, r = bag.rotation.y; run.go(.45, k => { bag.position.set(lerp(p.x, 3, k), lerp(p.y, 1.15, k) + Math.sin(k * 3.14) * .5, lerp(p.z, 1.9, k)); bag.rotation.set(0, r * (1 - k), 0); bag.scale.setScalar(lerp(s, .9, k)) }, () => { snd.tap(); jelly(bag, .5) }) } run.go(.4, k => g.position.x = lerp(1.5, X + .95 * tall, k), () => { boss.pose = kid.pose = 'work'; boss.mood('joy', 4); kid.feel?.('joy', 4); snd.star(); for (let i = 0; i < 4; i++) setTimeout(() => MINI === m && burst(sc, .1, 3, .6, ['#ff5a80', '#ff9cc6', '#ffd1e3'], 12, 4, 3), i * 450); talkAs(voOf(boss.id), '꼬옥! 보고 싶었어!'); run.wait(2.6, open) }) }) }) });
    const open = () => {
      ct.visible = true; boss.pose = 'stand'; kid.pose = 'stand'; run.go(.5, k => { g.position.x = lerp(X + .95, 4.7, k); boss.g.position.x = lerp(X, -3.6, k); boss.g.position.z = lerp(Z, -.9, k) }, () => { g.rotation.y = -.5; boss.g.rotation.y = .5 }); const big = grp(sc), q = lbFill(big, LB.items); big.rotation.x = .75; big.position.set(0, 2, 1.7); big.scale.setScalar(.01); sc.remove(bag); sc.remove(tb); snd.door(); talk('도시락 뚜껑을 열어 볼까? 짜잔!'); run.go(.5, k => big.scale.setScalar(Math.max(.01, k * 1.25)), () => { burst(sc, 0, 3.6, 2.2, undefined, 26, 5, 6); boss.mood('wow', 1.5); run.wait(2, () => see(0)) });
      const kinds = [...new Set(LB.items.map(i => i[0]))].slice(0, 3); // 무엇이 들었는지 하나씩 보고 좋아한다
      const see = i => { if (i >= kinds.length) return yum(); const k = kinds[i]; LB.items.forEach((t, n) => { if (t[0] === k) jelly(q[n], .5) }); boss.mood('joy', 2); talkAs(voOf(boss.id), SEE[k] || '이것도 맛있겠다!'); run.wait(2.3, () => see(i + 1)) };
      const yum = () => { talkAs(voOf(boss.id), '잘 먹겠습니다! 냠냠냠!'); boss.pose = 'work'; boss.mood('yum', q.length * .5 + 1); const one = i => { if (i >= q.length) return full(); snd.bite(); const o = q[i], p = o.position.clone(), s = o.scale.x; run.go(.45, k => { o.position.set(lerp(p.x, -2.6, k), p.y + Math.sin(k * 3.14) * 1.2 + k, lerp(p.z, -1.4, k)); o.scale.setScalar(Math.max(.01, s * (1 - k))) }, () => { o.visible = false; one(i + 1) }) }; run.wait(1.2, () => one(0)) };
      const full = () => { LB.given = 1; boss.pose = 'cheer'; boss.mood('joy', 4); kid.pose = 'cheer'; snd.yay(); snParty(m, 4, 5, 5); talkAs(voOf(boss.id), '정말 맛있었어! 힘이 불끈불끈 난다!'); run.wait(3, () => { boss.pose = ''; kid.pose = 'stand'; run.go(.6, k => { big.scale.setScalar(Math.max(.01, 1.25 * (1 - k))); boss.g.position.lerpVectors(new T.Vector3(-3.6, 0, -.9), at, k) }, () => { sc.remove(big); boss.g.rotation.y = rot; hold(0); begin() }) }) };
    };
  } });
}
/* ---------- 아빠가 접속해 있을 때: 아빠 화면에 도시락이 왔다고 알린다 ---------- */
const TOLD = 2600;
function lbTell() { const r = Object.values(N.R).find(r => r.d.n === LB.who); if (r && N.on) emote(TOLD, r.id) }
function lbGot(r, k) {
  if (k !== TOLD) return false; snd.star(); kid.feel?.('joy', 4); chat(byNet(r), '회사에 도시락 가져왔어! 맛있게 먹어!'); const g = kid.g.getWorldPosition(new T.Vector3()); for (let i = 0; i < 3; i++) setTimeout(() => burst(scene(), g.x, g.y + 3, g.z, ['#ff5a80', '#ff9cc6', '#ffd1e3'], 12, 4, 3), i * 450); return true;
}
share({ LB, lunchCard, lbPic, lbGot });
})();
