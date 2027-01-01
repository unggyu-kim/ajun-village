// 집 구경: 동물 이웃의 방 꾸며 주기, 이웃이 우리 집에 놀러 와서 칭찬하기, 친구 집에 하트 남기기
/* ---------- 동물 이웃의 방 ----------
   S.nt.nb[이웃]: rq: 지금 바라는 방, rd: 다 꾸며 주었는지. S.nt.rm[이웃]: 방 모양(house.js의 L을 글자로) */
(() => {
share({ enterNb, nbBar, tapHost, visitHud, gstOut, visitStep, visitInit });
S.nt.rm = S.nt.rm || {};
// [부탁, 벽지, 바닥, 가구들]. 벽지와 바닥은 맨 앞의 것을 그림으로 보여 주고, 비슷한 것도 맞다고 한다
const RWISH = [
  ['바다 같은 방이 좋아!', [11, 5, 0], [9, 11], ['roundwin', 'toybox']], ['숲속 같은 방이 좋아!', [8, 3], [8, 4], ['plant', 'tent']], ['별이 가득한 방이 좋아!', [7, 1], [7, 11], ['starlight', 'starrug']],
  ['생일잔치 하는 방이 좋아!', [4, 9, 12, 13], [10, 5], ['flags', 'cake']], ['신나게 노는 방이 좋아!', [2, 12, 9], [12, 4, 5], ['cartoy', 'radio']], ['포근하게 자는 방이 좋아!', [13, 1, 4], [11, 10], ['bed', 'teddy']]];
const NBK = Object.keys(ANIM), nbSt = k => { const s = anSt(k); if (!(s.rq >= 0)) { s.rq = [1, 0, 5, 3][NBK.indexOf(k)]; s.rd = 0 } return s };
const nbRoom0 = { v: 2, p: [[0, 2, 0, 0], [0, 0, 0, 0]], w: [6, 6, 6, 6], f: [1, 1, 1, 1], items: [['window', -4.5, 4.4, 0, 2], ['shelf', -7.4, -2.9, 0, 7], ['logseat', -2, 1.5, 0, 0], ['rug', -4.5, 5.6, 0, 3]] };
const nbWish = (k, L) => { const q = RWISH[nbSt(k).rq % RWISH.length], [, w, f, it] = q; return [[w.includes(L.w[1]), 'wall', w[0]], [floorArr(L, 0).filter((v, i) => f.includes(v) && tileOn(L.p[0], i % WNX, i / WNX | 0)).length > 3, 'floor', f[0]], ...it.map(t => [L.items.some(i => i[0] === t), 'item', t])] };
function nbHome(k) {
  const id = 'nb' + k; if (!homes[id]) { const old = raw0(S.nt.rm[k]); mine0.light ??= lights.home; const h = homes[id] = makeHome(old || nbRoom0, L => { S.nt.rm[k] = JSON.stringify(L); ntSave(); nbCheck() }); h.L.p[1] = [0, 0, 0, 0]; lightUp(h.sc, 'home', 2.5, 1.5, [6, 16, 16], 19); h.light = lights.home; h.who = id; h.nbk = k; const o = h.pal = makeAnim(k); o.x = -7.2; o.z = 4; o.g.userData.nbk = k; h.sc.add(o.g) } useHome(id);
}
const raw0 = s => { try { return s ? normL(JSON.parse(s)) : null } catch { return null } };
function enterNb(k) {
  if (busy) return; if (P.ride) dismount(); snd.door(); const [x, z] = ANIM[k][2]; lastTown = [x - 2.6, z + 3.4]; wipe(() => { const s = nbSt(k); if (s.rd) { s.rq = (s.rq + 1) % RWISH.length; s.rd = 0; ntSave() } nbHome(k); setMode('home'); H.sc.add(kid.g); kid.umb.visible = false; place(...inHome(-3.5, 8.5), 0); P.h = -.5; petHome(); H.pal.wave = 3; H.was = nbWish(k, H.data()).filter(q => q[0]).length; nbBar(); hud(); chat(byAnim(k), RWISH[s.rq][0] + ' 방을 꾸며 줄래?') });
}
const nbBox = document.createElement('div'); nbBox.id = 'nbw'; nbBox.hidden = true; document.body.append(nbBox);
const wishPic = (t, v) => t === 'item' ? thumb('f' + v, () => makeFurn(v, FCOL[firstCol(v)])) : thumbs[t + v] ??= (t === 'wall' ? wallTex(WALLS[v]) : floorTex(FLOORS[v])).image.toDataURL('image/jpeg', .7);
function nbBar() { const on = mode === 'home' && H.nbk; nbBox.hidden = !on; if (!on) return; nbBox.innerHTML = nbWish(H.nbk, H.data()).map(([ok, t, v]) => `<button data-wt="${t}" data-wv="${v}" class="${ok ? 'ok' : ''}" aria-label="${t === 'item' ? FURN[v][0] : t === 'wall' ? '벽지' : '바닥'}"><img alt="" src="${wishPic(t, v)}">${ok ? ico('check') : ''}</button>`).join('') }
nbBox.onclick = e => { const d = e.target.closest('button')?.dataset; if (!d || busy) return; snd.tap(); if (!edit) startEdit(); deco(d.wt === 'item' ? HANG.has(d.wv) ? 'hang' : TOYF(d.wv) ? 'toy' : 'item' : d.wt); const b = $('decolist').querySelector(d.wt === 'item' ? `[data-k="${d.wv}"]` : `[data-i="${d.wv}"]`); if (b) { b.scrollIntoView({ inline: 'center', block: 'nearest' }); b.classList.add('pick'); setTimeout(() => b.classList.remove('pick'), 4000) } };
function nbCheck() {
  if (!H?.nbk || mode !== 'home') return; nbBar(); const s = nbSt(H.nbk), n = nbWish(H.nbk, H.data()).filter(q => q[0]).length, up = n > (H.was || 0); H.was = n; if (s.rd || !up) return; H.pal.joy = 2; burst(H.sc, H.pal.x, 2.6, H.pal.z, ['#ff5a80', '#ff9cc6', '#fff'], 18, 5); if (n < 4) return void setTimeout(() => H.nbk && chat(byAnim(H.nbk), '우와, 마음에 들어!', { alt: `${ANIM[H.nbk][0]}: 우와, 마음에 들어!` }), 500);
  s.rd = 1; s.rn = (s.rn || 0) + 1; ntSave(); stars(10); H.pal.joy = 6; snd.yay(); for (let i = 0; i < 6; i++) setTimeout(() => mode === 'home' && H.nbk && burst(H.sc, -4.5 + rnd(-4, 4), rnd(3, 5), rnd(-1, 9), undefined, 26, 6, 6), i * 300); setTimeout(() => H.nbk ? chat(byAnim(H.nbk), '꿈꾸던 방이야! 정말 고마워! 별 열 개!') : talk('꿈꾸던 방이야! 정말 고마워! 별 열 개!'), 600);
}
function tapHost() { const o = mode === 'home' && H.pal; if (!o || !find([o.g], 'nbk')) return false; snd.tap(); o.joy = 1.5; const s = nbSt(H.nbk); chat(byAnim(H.nbk), s.rd ? '꿈꾸던 방이야! 정말 고마워!' : RWISH[s.rq][0]); return true }

/* ---------- 하트 ----------
   하트는 남긴 사람의 기록(직접 만든 캐릭터는 마을 명단의 lk, 처음부터 있던 캐릭터는 계정 카드의 l)에 적힌다. 그래서 남의 집 기록은 고치지 않는다. 동물 이웃이 남긴 하트는 우리 집 기록의 ht에 센다 */
const likes = k => k === 'home' ? 0 : Object.keys(TOWN).filter(c => TOWN[c].h !== k && TOWN[c].lk?.includes(k)).length + Object.values(CARDS).filter(c => c.l?.includes(k)).length;
const hearts = (k, L) => (L?.ht || 0) + likes(k), iLike = k => (S.nt.lk || []).includes(k), canLike = () => mode === 'home' && HOUSES[H.who] && !atMine() && liveIn(H.who).length > 0 && !iLike(H.who);
function likePut() { const l = S.nt.lk || [], m = myCard(); if (typeof N.me === 'string') { const c = TOWN[N.me]; if (!c || JSON.stringify(c.lk || []) === JSON.stringify(l)) return; c.lk = [...l]; chPush(N.me) } else if (m && CARDS[m]) { const a = [...new Set([...(CARDS[m].l || []), ...l])]; if (a.length === (CARDS[m].l || []).length) return; CARDS[m].l = a; CPEND = 1; rawSave('cards', CARDS); townLater(400) } }
$('b-like').onclick = () => { if (busy || !canLike()) return; const k = H.who; S.nt.lk = [...(S.nt.lk || []), k]; ntSave(); likePut(); stars(1); snd.yay(); kid.pose = 'cheer'; setTimeout(() => kid.pose === 'cheer' && (kid.pose = 'stand'), 2000); for (let i = 0; i < 4; i++) setTimeout(() => mode === 'home' && burst(H.sc, P.x + rnd(-2, 2), 2.5, P.z, ['#ff5a80', '#ff9cc6', '#fff'], 20, 6), i * 250); talk('집이 정말 예쁘다! 하트를 남겼어!'); storeys(); hud() };
function visitHud() { $('b-like').hidden = !canLike(); const n = atMine() ? hearts(H.who || 'home', H.L) : mode === 'home' && HOUSES[H.who] && liveIn(H.who).length ? hearts(H.who, H.L) : 0; $('heartn').hidden = !n; $('heartn').lastElementChild.textContent = n; if (mode !== 'home' || !H.nbk) nbBox.hidden = true }

/* ---------- 이웃이 놀러 온다 ---------- */
const GST = { o: null, t: 0, next: 0, home: null, at: null, done: 0 };
function gstOut() { if (GST.o) GST.home.sc.remove(GST.o.g); GST.o = null }
function visitStep(dt) {
  const inn = mode === 'home'; if (GST.o && (!inn || H !== GST.home)) gstOut(); if (!inn) { GST.home = null; return } if (H.nbk) { const o = H.pal; o.g.position.set(o.x, 0, o.z); const w = Math.atan2(P.x - o.x, P.z - o.z); o.g.rotation.y += angle(w - o.g.rotation.y) * Math.min(1, dt * 4); o.step(dt, 0); return }
  if (GST.home !== H) { GST.home = H; GST.t = 0; if (atMine()) { const k = H.who || 'home', n = likes(k), old = raw('hseen' + k, 0); if (n > old) setTimeout(() => mode === 'home' && atMine() && talk('친구가 우리 집에 하트를 남겼어!'), 2200); if (n !== old) rawSave('hseen' + k, n) } }
  if (GST.o) {
    const o = GST.o; o.g.visible = !edit && !H.fl; if (edit) return; GST.t += dt; if (GST.t > 32) { chat(byAnim(o.k, undefined, () => o), '안녕! 또 놀러 올게!'); return gstOut() } const q = GST.at; let sp = 0; if (q && !GST.say) { const [x, z] = back(q); if (Math.hypot(x - o.x, z - o.z) > .5 && GST.t < 9) sp = stepTo(o, ...gapWay(o.x, o.z, x, z), 2.6, dt); else if (!busy) { GST.say = 1; o.joy = 4; H.L.ht = (H.L.ht || 0) + 1; H.save(); stars(1); snd.star(); burst(H.sc, o.x, 2.8, o.z, ['#ff5a80', '#ff9cc6'], 22, 5); chat(byAnim(o.k, undefined, () => o), `${FURN[q.t][0]}! 정말 예쁘다!`); hop(q); setTimeout(() => mode === 'home' && atMine() && !edit && talk('하트를 받았다!'), 3000); hud(); storeys() } } else faceMe(o, dt);
    o.g.position.set(o.x, 0, o.z); o.g.rotation.y = o.h; o.step(dt, sp > .3 ? sp : 0); return;
  }
  if (!atMine() || H.fl || edit || busy || !started || now < GST.next || M.cur || (GST.t += dt) < 7) return; const l = H.items.filter(i => !['stairs', 'window', 'toilet'].includes(i.t)); GST.next = now + 240; if (!l.length) return; GST.at = pick(l); GST.say = 0; GST.t = 0; const k = pick(NBK), o = GST.o = makeAnim(k); o.k = k; [o.x, o.z] = inHome(P.x + 4, P.z + 2); o.h = 0; o.wave = 3; H.sc.add(o.g); snd.door(); talk('이웃이 놀러 왔어!');
}
function visitInit() {
  likePut(); storeys();
  V.steps.push(() => { for (const g of [V.home, ...Object.values(V.hs)]) for (const q of g.userData.spin || []) q.rotation.z += .03 });
}
BIG.nbroom = ['이웃 방 꾸미기', '#e3f0ff', () => mk(g => { const o = makeAnim('gil'); o.g.position.x = -.8; g.add(o.g); const s = makeFurn('starlight', '#ffd93b'); s.position.set(.9, 1.6, 0); g.add(s) }), () => { const l = NBK.filter(k => !nbSt(k).rd), k = pick(l.length ? l : NBK), [x, z] = ANIM[k][2]; ntLead('nbroom', [x - 2.2, z + 2]); talk('이웃 집에 놀러 가서 방을 꾸며 주자!') }];
share({ NBK, hearts, GST });
})();
