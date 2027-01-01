// 예전 놀이가 그대로 되는지 자동으로 확인한다. 놀이 목록은 게임에서 읽어 오므로, BIG, MISS, HOMEACT, TOWNS, V.acts에 넣은 새 놀이는 저절로 검사에 들어간다
// 쓰는 법: node tools/check/plays.js [놀이 이름 일부...]   예) node tools/check/plays.js big:pizza miss:
const { serve, launch, open } = require('./game.js'), fs = require('fs'), path = require('path');
const only = process.argv.slice(2), WORK = Math.max(1, Math.min(+process.env.WORKERS || require('os').cpus().length, 6));
const OLD = JSON.parse(fs.readFileSync(path.join(__dirname, 'save-1.62.0.json'), 'utf8')).guest; // 오래 논 아이의 기록

// 게임 안에서 도는 도우미
const HELP = () => {
  const vis = e => e.offsetParent !== null && !e.disabled && e.getBoundingClientRect().width > 4, top = e => { const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (e === h || e.contains(h)) };
  const exits = ['#panel-x', '#phone-x', '#tpl-x', '#d-x', '#p-x', '#lab-x', '#wear-ok', '#deco-ok', '#mini-x', '#race-x', '#chip-x', '#auto-x', '#invite [data-er="0"]', '#invite [data-i0]', 'button[id$="-x"]']; // 나가는 단추의 id는 모두 -x로 끝난다
  // 다른 기기나 계정, 부모님 화면으로 가는 것과 놀이에서 나가는 것은 아무거나 누르기에서 뺀다
  const no = [...exits, '#b-net', '#b-mic', '#b-acct', '#b-login', '#b-home', '#b-out', '#b-menu', '#b-tmap', '#b-miss', '#b-mail', '[data-acct]', '[data-net]', '[data-pt]', '[data-fam]', '[data-menu]', '[data-town]', '[data-voice]', '[data-go]', 'input', 'a'].join();
  const pe = (t, x, y, id = 1) => gl.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: id, bubbles: true, isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 }));
  let held = null; gl.setPointerCapture = () => { };
  window.CHK = {
    sig: () => [mode, !!M.cur, !!edit, !!RC, ntOn(), !!busy, ...['panel', 'phone', 'draw', 'piano', 'invite', 'petbar', 'skies', 'palbar', 'toast', 'numq'].map(i => $(i).hidden + $(i).className), $('toast').textContent, $('panel').textContent.length, S.stars, P.ride?.kind, Math.round(P.x), Math.round(P.z)].join(),
    poke() { // 보이는 단추나 화면을 아무거나 누른다
      if (held) { pe('pointerup', ...held); held = null; return } const l = [...document.querySelectorAll('button')].filter(b => vis(b) && !b.matches(no) && top(b));
      if (l.length && Math.random() < .6) { l[Math.random() * l.length | 0].click(); return } const x = innerWidth * (.15 + Math.random() * .7), y = innerHeight * (.25 + Math.random() * .6);
      if (document.elementFromPoint(x, y) !== gl) return; pe('pointerdown', x, y); held = [x + (Math.random() - .5) * 200, y + (Math.random() - .5) * 200]; pe('pointermove', ...held);
    },
    out() { // 마을로 돌아가는 단추를 누른다. 다 돌아왔으면 true
      if (held) { pe('pointerup', ...held); held = null } if ($('wipe').classList.contains('on')) return false; const b = exits.flatMap(q => [...document.querySelectorAll(q)]).find(vis); if (b) { b.click(); return false }
      if (busy) return false; if (mode === 'town' && P.ride) { if (boatRide()) ashore(); else dismount(); return false } if (mode === 'home') { exitHouse(); return false } if (!$('invite').hidden) { $('invite').hidden = true } closePet(); EV.t = 200;
      return mode === 'town' && !document.body.classList.contains('cover') && !M.cur && !edit && !RC;
    },
    // 미션 한 걸음: 가리키는 곳으로 가서 해야 할 일을 한다
    step() {
      if (!M.cur || busy) return !!M.cur; if (!$('panel').hidden && $('panel').classList.contains('lunch')) { const o = document.querySelector('[data-lbok]'), l = document.querySelectorAll('[data-lb]:not(.took)'); (o.disabled ? l[Math.random() * l.length | 0] : o).click(); return true } if (MINI) { if (M.cur === 'lunch' && LB.given) $('mini-x').click(); return true } const s = step(); if (!s) return true; const t = s.at?.(), car = t && V.rides.includes(t) && t; if (car) { if (P.ride !== car) { if (P.ride) dismount(); else mount(car) } return true }
      if (M.cur === 'fire' && M.i === 2) { special(); return true } if (M.cur === 'raid' && M.i > 0) { if (t && !RAID.on) place(0, 9); for (const k of ['spin', 'sword']) $('f-' + k).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true } if (!t) return true; if (P.ride) { P.ride.x = P.x = t.x; P.ride.z = P.z = t.z } else place(t.x, t.z); if (M.cur === 'amb' && M.i === 3) { M.n++; return true }
      const a = V.acts.find(a => Math.hypot(a.x - t.x, a.z - t.z) < 1.5 && !a.still); if (a && !P.ride && M.cur === 'errand') a.run(); return true;
    }
  };
  EV.t = 1e9; S.park.n = 1; S.park.d = today(); S.park.ref = 1; // 놀이공원 표가 있어야 놀이기구가 열린다
  // 화면에 나온 글 가운데 목소리 파일이 없어서 기계 음성으로 읽게 될 것을 모은다
  window.DUMB = new Set(); setInterval(() => { for (const i of ['panel', 'invite', 'palbar', 'petbar', 'netbar', 'minibar', 'lfbar', 'mini', 'chip', 'toast', 'b-go', 'catch', 'skies', 'deco', 'closet', 'lab', 'numq', 'tpls', 'psongs', 'screen', 'chat']) { const e = $(i); if (e && !e.hidden) for (const q of readAll(e)) if (!sayCan(q.t)) DUMB.add(q.t) } }, 400);
};

async function main() {
  const t0 = Date.now(), srv = await serve(), br = await launch(), fail = [], done = [], dumb = new Set();
  const fresh = async (o = {}) => { const g = await open(br, srv.url, { save: OLD, draw: 'pic', ...o }); await g.page.evaluate(HELP); g.page.on('console', m => { const t = m.text().match(/^목소리 없음: ([\s\S]*)/); if (t) dumb.add(t[1]) }); return g };
  const home = async g => { for (let i = 0; i < 70; i++) { if (await g.page.evaluate(() => CHK.out())) return true; await g.run(500) } return false };
  const poke = async (g, n, ms = 350) => { for (let i = 0; i < n; i++) { await g.page.evaluate(() => CHK.poke()); await g.run(ms) } };
  const began = async (g, f, a) => { const was = await g.page.evaluate(() => CHK.sig()); await g.page.evaluate(f, a); await g.run(1500); if (await g.page.evaluate(() => CHK.sig()) === was) throw Error('눌러도 아무 일이 없음') };

  let g0 = await fresh();
  const L = await g0.page.evaluate(() => ({ big: Object.keys(BIG), miss: Object.keys(MISS), towns: Object.keys(TOWNS), homes: [undefined, ...Object.keys(HOUSES)], acts: [...new Set(V.acts.map(a => a.name))], furn: Object.keys(HOMEACT), anim: Object.keys(ANIM), menu: ['phone', 'wear', 'draw', 'lv', 'visit', 'sky'] }));
  const jobs = [];
  for (const k of L.big) jobs.push(['big:' + k, async g => { await began(g, k => BIG[k][3](), k); await poke(g, 26) }]);
  for (const k of L.miss.filter(k => k !== 'coop')) jobs.push(['miss:' + k, async g => { // 끝까지 해 본다
    const was = await g.page.evaluate(k => { if (k === 'errand') { ER.q = { k: 'apple', n: 2, who: 3 }; MISS.errand.set = 1 } const s = S.stars; startMission(k); return s }, k); await g.run(1200); if (!await g.page.evaluate(() => M.cur)) throw Error('미션이 시작되지 않음'); if (k === 'errand') return poke(g, 20);
    for (let i = 0; i < (({ lunch: 140, raid: 260 })[k] || 70); i++) { if (!await g.page.evaluate(() => CHK.step())) break; await g.run(700) } const r = await g.page.evaluate(() => [M.cur, M.i, S.stars]); if (r[0]) throw Error('미션이 끝나지 않음: ' + r); if (r[2] < was + 10) throw Error(`별을 받지 못함: ${was} -> ${r[2]}`);
  }]);
  jobs.push(['race', async g => { await began(g, () => startRace()); await g.run(9000); await poke(g, 10) }], ['sea', async g => { await g.page.evaluate(() => mount(V.boat)); await g.run(2500); await poke(g, 30); await g.page.evaluate(() => ashore()); await g.run(1500) }]);
  for (const k of L.towns) jobs.push(['town:' + k, async g => { await g.page.evaluate(k => goTown(k), k); await g.run(2500); const at = await g.page.evaluate(() => townAt(P.x, P.z)); if (at !== k) throw Error('도착한 마을이 다름: ' + at); await poke(g, 12); if (k === 'sun' || k === 'park') await g.page.evaluate(() => place(...TOWNS.main.at, 0)) }]);
  for (const k of L.homes) jobs.push(['house:' + (k || 'home'), async g => { await g.page.evaluate(k => enterHouse(k || undefined), k); await g.run(2000); if (await g.page.evaluate(() => mode) !== 'home') throw Error('집에 들어가지 못함'); await poke(g, 14) }]);
  for (const k of L.anim) jobs.push(['anim:' + k, async g => { await g.page.evaluate(k => { if (!makeAnim(k).g) throw Error('모양이 없음') }, k) }]);
  for (const k of L.menu) jobs.push(['menu:' + k, async g => { await began(g, k => { openMenu(); document.querySelector(`[data-menu="${k}"]`).click() }, k); await poke(g, 16) }]);
  for (const k of ['b-miss', 'b-mail', 'b-tmap', 'b-menu', 'b-bag']) jobs.push(['button:' + k, async g => { await began(g, k => $(k).click(), k) }]);
  for (const t of ['mat', 'food', 'furn', 'gem']) jobs.push(['bag:' + t, async g => { for (let i = 0; i < 3; i++) { await g.page.evaluate(([t, i]) => { closePanel(true); S.nt.it = { wood: 3, apple: 2 }; S.food = { milk: 2 }; openBag(t); const l = document.querySelectorAll('[data-bg]'); if (!l.length) throw Error('가방이 비어 있음'); l[i % l.length].click(); [...document.querySelectorAll('[data-bga]')].at(-1)?.click() }, [t, i]); await g.run(3500); await poke(g, 5); if (!await home(g)) throw Error('마을로 돌아오지 못함') } }]);
  jobs.push(['deco', async g => { await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => startEdit()); await g.run(1000); if (!await g.page.evaluate(() => !!edit)) throw Error('꾸미기가 열리지 않음'); for (let i = 0; i < 9; i++) { await g.page.evaluate(i => $('decotabs').children[i].click(), i); await g.run(300); await poke(g, 8, 200) } }]);
  const chunk = (l, n) => l.reduce((a, x, i) => (i % n ? a.at(-1).push(x) : a.push([x]), a), []);
  for (const l of chunk(L.acts, 8)) jobs.push(['acts:' + l.join('·'), async (g, sub) => { for (const k of l) { await g.page.evaluate(k => { const a = V.acts.find(a => a.name === k); if (!a) return; place(a.x, a.z); a.run() }, k); await g.run(1500); await poke(g, 3); if (!await home(g)) throw Error(k + '에서 마을로 돌아오지 못함'); sub(k) } }]);
  for (const l of chunk(L.furn, 10)) jobs.push(['furn:' + l.join('·'), async (g, sub) => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    for (const t of l) { const ok = await g.page.evaluate(t => { if (!H.items.some(o => o.t === t) && FURN[t]) { const L = H.data(); L.items = [...L.items.filter(i => i[0] === 'x'), [t, 2, 0, 0, 0]]; H.open(L) } const o = H.items.find(o => o.t === t); if (!o) return false; HOMEACT[t](o); return true }, t); if (!ok) { sub(t, '가구를 놓지 못함'); continue } await g.run(1800); await poke(g, 3); for (let i = 0; i < 40; i++) { if (await g.page.evaluate(() => { if (mode === 'home' && !busy && $('panel').hidden && !document.body.classList.contains('cover') && !$('wipe').classList.contains('on')) return true; if (mode === 'home' && $('panel').hidden && $('draw').hidden && $('piano').hidden && $('phone').hidden) return false; CHK.out(); return false })) break; await g.run(500) } if (await g.page.evaluate(() => mode) === 'town') { await g.page.evaluate(() => enterHouse()); await g.run(2000) } sub(t) }
  }]);
  jobs.push(['shapes', async g => { const e = await g.page.evaluate(() => { const bad = []; for (const k in FURN) try { makeFurn(k, FCOL[0]) } catch (e) { bad.push('가구 ' + k + ': ' + e.message) } for (const s in SLOTS) for (const k in SLOTS[s][1]) try { makeKid({ ...WEAR0, [s]: k }, 0) } catch (e) { bad.push('옷 ' + s + ':' + k + ': ' + e.message) } return bad }); if (e.length) throw Error(e.join(' | ')) }]);

  // 종류마다 정말 되는지: 모든 가구에 종류가 있고, 침대에는 눕고 의자와 깔개에는 앉고, 가족도 쓴다
  const K = await g0.page.evaluate(() => { const ks = Object.keys(FURN).filter(k => !FURN[k][3]), no = ks.filter(k => !prop(k).k || !HOMEACT[k]), use = k => ks.filter(t => prop(t).k === k); return { no, lazy: [...use('bed'), ...use('seat'), ...use('rug')].filter(t => !LFU[t] && !prop(t).own), all: [...use('bed').map(t => [t, 'sleep']), ...[...use('seat'), ...use('rug')].map(t => [t, 'sit'])], table: use('table') } });
  for (const l of chunk(K.all, 9)) jobs.push(['kinds:' + l.map(q => q[0]).join('·'), async g => {
    if (K.no.length) throw Error('종류나 하는 일이 없는 가구(props.js): ' + K.no); if (K.lazy.length) throw Error('가족이 쓰지 못하는 가구: ' + K.lazy); await g.page.evaluate(() => enterHouse()); await g.run(2000);
    for (const [t, pose] of l) { const r = await g.page.evaluate(t => { const L = H.data(); L.items = [[t, 2, 0, 0, 0]]; H.open(L); const o = H.items.find(o => o.t === t); HOMEACT[t](o); if (!$('panel').hidden) document.querySelectorAll('#pbody [data-fp]')[1]?.click(); return [kid.pose, kid.g.parent === o.m] }, t); if (r[0] !== pose || !r[1]) throw Error(`${t}: 자세가 ${pose}가 아님 (${r})`); await g.run(7000); if (await g.page.evaluate(() => kid.g.parent !== H.sc || !!busy)) throw Error(t + '에서 일어나지 못함') }
  }]);

  // 그림자를 눌러 재료를 보고 뚝딱 만들어 놓기, 색 고르기, 별가게에서 사기
  jobs.push(['make:craft', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(() => { const bad = GCRAFT.filter(c => Object.keys(c[1]).some(k => !GIT[k])).map(c => c[0]); startEdit(); document.querySelector('[data-sh=seat]').click(); const q = document.querySelector('#decolist [data-lk=cloudsofa]'); if (!q) return '그림자가 없음'; q.click(); if ($('pbody').querySelector('[data-gmk]')) return '재료가 없는데 만들 수 있음'; closePanel(true); S.nt.it.cotton = 8; S.nt.it.pearl = 3; q.click(); $('pbody').querySelector('[data-gmk]').click(); return bad.length ? '모르는 재료: ' + bad : '' });
    if (r) throw Error(r); await g.run(2500); for (let i = 0; i < 8; i++) { await g.page.evaluate(() => MINI?.down?.({})); await g.run(300) } await g.run(7000);
    const e = await g.page.evaluate(() => [has('f:cloudsofa'), S.nt.it.cotton, S.nt.it.pearl, !!MINI]); if (!e[0] || e[1] !== 0 || e[2] !== 1 || e[3]) throw Error('뚝딱 결과가 다름 ' + e);
  }], ['make:color', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); const r = await g.page.evaluate(() => { startEdit(); const out = []; for (const t of Object.keys(FURN).filter(k => !FURN[k][3] && !['eunwoo'].includes(k))) { const hex = c => { const a = new Set(); makeFurn(t, FCOL[c]).traverse(m => m.isMesh && a.add(m.material.uuid)); return [...a].sort().join() }; if (hex(firstCol(t)) === hex(firstCol(t) === 15 ? 12 : 15)) out.push(t) } putNew('appleseat', 2); document.querySelector('#swatch [data-sw="14"]').click(); const c = H.data().items.find(i => i[0] === 'appleseat')[4]; document.querySelector('#swatch .own').click(); const d = H.data().items.find(i => i[0] === 'appleseat')[4]; endEdit(); return [out, c, d] });
    if (r[0].length) throw Error('색이 안 바뀌는 가구: ' + r[0]); if (r[1] !== 14 || r[2] > 7) throw Error('고른 색이 저장되지 않음 ' + r);
  }], ['make:shop', async g => { const r = await g.page.evaluate(() => { S.stars = 95; openShop(); const i = SHOP.findIndex(s => s[0] === 'f:moonseat'); askBuy(i); $('pbody').querySelector('[data-yes]').click(); const a = [S.stars, has('f:moonseat'), locked('f:moonseat')]; askBuy(SHOP.findIndex(s => s[0] === 'f:throne')); a.push(!!$('pbody').querySelector('[data-yes]')); closePanel(true); return a }); if (r.join() !== '5,true,false,false') throw Error('별가게 결과가 다름 ' + r) }]);

  // 잡은 물고기로 요리해도 도감의 수는 그대로이고, 간식을 먹으면 가족이 식탁에 모여 앉았다가 의자와 자리가 제대로 돌아온다
  jobs.push(['make:meal', async g => {
    await g.page.evaluate(() => { for (const n of [3, 4]) metB({ n }); resSync(); enterHouse() }); await g.run(2500);
    const r = await g.page.evaluate(() => {
      const L = H.data(); L.items = [['table', 2.5, 1, 0, 1], ['chair', .1, 1, .4, 1], ['chair', 4.9, 1, 0, 2], ['fridge', 5, -2, 0, 0]]; H.open(L); S.sea.fish[6] = 1; S.sea.odd = { 1: 1 }; Object.assign(S.food, { sea6: 0, seaw: 0, rice: 1, carrot: 1 });
      const was = [lfStock('octo'), lfStock('weed')]; lfSpend('octo'); lfSpend('weed'); const a = [...was, lfStock('octo'), lfStock('weed'), S.sea.fish[6], S.sea.odd[1]].join(); openCook('octo'); const b = !!document.querySelector('#pbody [data-fg=octo]') || Object.keys(CATCH).some(k => document.querySelector(`#pbody [data-f=${k}]`)); closePanel(true);
      HOMEACT.table(H.items[0]); document.querySelectorAll('#pbody [data-fp]')[1].click(); return [a, b] });
    if (r[0] !== '1,1,0,0,1,1' || r[1]) throw Error('물고기 재료 셈이 다름 ' + r);
    let e; for (let i = 0; i < 20; i++) { await g.run(500); e = await g.page.evaluate(() => [kid.pose, P.y > 0, Object.values(FR).filter(f => f.house === 'home' && f.k.pose === 'sit').length]); if (e[0] === 'sit' && e[1] && e[2]) break } // 모여 앉는 데 걸리는 시간은 서 있던 곳에 따라 다르다
    if (e[0] !== 'sit' || !e[1] || !e[2]) throw Error('식탁에 모여 앉지 않음 ' + e); await g.run(14000);
    const z = await g.page.evaluate(() => [P.y, !!busy, H.items.every(o => Math.abs(o.g.rotation.y - o.r) < .01)]); if (z.join() !== '0,false,true') throw Error('먹고 나서 제자리로 돌아오지 않음 ' + z);
  }]);

  // 주방: 세 모양을 놓아도 가구가 없어지지 않고, 끌어다 가까이 대면 착 붙고, 되돌리기가 된다
  jobs.push(['kitchen:set', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => { startEdit(); document.querySelector('[data-sh=cook]').click() }); await g.run(800);
    const has0 = await g.page.evaluate(() => { const n = {}; for (const o of H.all) if (!prop(o.t).fit) n[o.t] = (n[o.t] || 0) + 1; return n });
    for (const [k, n, c] of [['u', 8, 2], ['l', 6, 1], ['i', 4, 0]]) {
      await g.page.evaluate(k => document.querySelector(`[data-ks=${k}]`).click(), k); await g.run(1200);
      const r = await g.page.evaluate(has0 => { const l = H.items.filter(o => prop(o.t).fit), lost = Object.keys(has0).filter(t => H.all.filter(o => o.t === t).length + H.L.st.filter(q => q[0] === t).reduce((a, q) => a + q[3], 0) < has0[t]); return [l.length, l.filter(o => o.t === 'kcorner').length, kitMates(l[0]).length, lost.join()] }, has0);
      if (r[0] !== n || r[1] !== c || r[2] !== n || r[3]) throw Error(`${k} 주방이 다름(조각, 모서리, 이어진 조각, 없어진 가구): ${r}`);
    }
    const s = await g.page.evaluate(() => { document.querySelector('[data-ks=u]').click(); const bad = []; for (const t of ['kstove', 'kdraw', 'ksink', 'koven']) { const o = H.items.find(o => o.t === t), was = [o.x, o.z, Math.sin(o.r), Math.cos(o.r)]; o.x += .45; o.z += .4; o.r = 0; kitSnap(o, []); if ([o.x, o.z, Math.sin(o.r), Math.cos(o.r)].some((v, i) => Math.abs(v - was[i]) > .03)) bad.push(t + ' ' + was.map(v => v.toFixed(2)) + ' -> ' + [o.x, o.z, o.r].map(v => v.toFixed(2))) } return bad.join(' | ') }); if (s) throw Error('조각이 제자리에 붙지 않음 ' + s);
const u = await g.page.evaluate(() => { $('e-undo').click(); return H.items.filter(o => prop(o.t).fit).length }); if (u !== 4) throw Error('되돌리기가 안 됨 ' + u); await g.page.evaluate(() => { kitSet('u'); endEdit() }); await g.run(1500);
    // 가족도 새 가스레인지 앞에서 밥을 차리고 부른다
    const f = await g.page.evaluate(() => { const A = lfFolk().filter(f => f.old && f.k.g.parent === H.sc).map(lfAct)[0]; if (!A) return '어른이 없음'; lfCooks(A, 0); window.COOKER = A; return A.u?.o.t === 'kstove' ? '' : '새 가스레인지를 안 씀' }); if (f) throw Error(f); let near = 9; for (let i = 0; i < 24 && near > 2.6; i++) { await g.run(500); near = await g.page.evaluate(() => { const o = H.items.find(o => o.t === 'kstove'); return Math.hypot(COOKER.x - o.x, COOKER.z - o.z) }) } if (near > 2.6) throw Error('밥하는 사람이 가스레인지에 가지 못함 ' + near);
  }]);
  // 요리: 손가락 안내(m.how)를 그대로 따라 하면 모든 요리가 끝까지 되고, 중간에 나가도 괜찮다
  const C9 = await g0.page.evaluate(() => Object.keys(COOK));
  for (const [n, l] of chunk(C9, 3).entries()) jobs.push(['cook:' + l.join('·'), async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); const shape = ['u', 'l', 'i', ''][n % 4]; if (shape) { await g.page.evaluate(k => { startEdit(); kitSet(k); endEdit() }, shape); await g.run(1500) }
    const pt = (t, p) => g.page.evaluate(([t, p]) => gl.dispatchEvent(new PointerEvent(t, { clientX: p[0], clientY: p[1], pointerId: 5, isPrimary: true, buttons: t === 'pointerup' ? 0 : 1 })), [t, p]);
    for (const r of l) {
      await g.page.evaluate(r => { window.DONE = 0; openKitchen(r, () => window.DONE = 1) }, r); await g.run(1500); const sh = await g.page.evaluate(() => MINI.peek().shape); if (sh !== (shape || 'i')) throw Error('집과 주방 모양이 다름 ' + sh); let ok = 0, last = '';
      for (let i = 0; i < 200; i++) {
        await g.run(400); const q = await g.page.evaluate(() => { if (!MINI) return window.DONE ? 'done' : null; const h = MINI.how(); last = MINI.peek().ph; return { ph: last, h: h && h.map(p => { const v = new THREE.Vector3(...p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }) }; var last }); if (q === 'done') { ok = 1; break } if (!q?.h) continue; last = q.ph;
        if (q.h.some(p => p[0] < 0 || p[1] < 0 || p[0] > 1180 || p[1] > 820)) throw Error(`${r} ${q.ph}: 눌러야 할 곳이 화면 밖`); await pt('pointerdown', q.h[0]); await g.run(60); for (let a = 1; a < q.h.length; a++) for (let k = 1; k <= 5; k++) { const [u, v] = [q.h[a - 1], q.h[a]]; await pt('pointermove', [u[0] + (v[0] - u[0]) * k / 5, u[1] + (v[1] - u[1]) * k / 5]); await g.run(48) } if (q.ph === 'milk') await g.run(2200); await pt('pointerup', q.h.at(-1));
      } if (!ok) throw Error(`${r}: ${last}에서 끝나지 않음`); await g.run(800);
    }
    await g.page.evaluate(r => { window.DONE = 0; openKitchen(r, () => window.DONE = 1) }, l[0]); await g.run(5000); await g.page.evaluate(() => $('mini-x').click()); await g.run(1500); if (await g.page.evaluate(() => !!MINI || window.DONE || !kid.g.visible || kid.g.parent !== H.sc)) throw Error('중간에 나오면 이상함');
  }]);

  // 게시판: 어떻게 하는지 알려 주는 글이 모두 소식에 붙어 있고, 그림이 있고, 눌러서 끝까지 넘긴 다음 '해 보러 가기'를 누르면 정말 그리로 간다
  const W = await g0.page.evaluate(() => { const t = NEWS.flatMap((n, i) => n[2].map((q, j) => [q[1], i + ',' + j, q[0]])), at = Object.fromEntries(t); return { lost: Object.keys(HOW).filter(k => !at[k]), pic: [...t.map(q => q[2]), ...Object.values(HOW).flatMap(h => h[1].map(q => q[0]))].filter(p => typeof p === 'string' && !p.includes(':') && !IC[p]), all: Object.keys(HOW).filter(k => at[k]).map(k => [HOW[k][0], at[k], HOW[k][1].length, HOW[k][2]]) } });
  for (const l of chunk(W.all, 5)) jobs.push(['news:' + l.map(q => q[0]).join('·'), async g => {
    if (W.lost.length) throw Error('NEWS에 없는 글(news.js의 HOW): ' + W.lost); if (W.pic.length) throw Error('없는 그림(news.js): ' + W.pic);
    for (const [name, at, n, to] of l) {
      const no = await g.page.evaluate(([at, n]) => { openNews(); document.querySelector(`[data-news="${at}"]`).click(); for (let i = 0; i < n; i++) document.querySelector('#pbody .nx').click(); return !document.querySelector('.nwpic').firstElementChild || !!document.querySelector('#pbody .nx') }, [at, n]); if (no) throw Error(name + ': 걸음을 끝까지 넘기지 못함');
      if (to) { await began(g, () => document.querySelector('[data-nwgo]').click()); await g.run(1500); const r = await g.page.evaluate(to => [mode, !!AUTO, !!M.cur, $('panel').className.includes('newsp') && !$('panel').hidden, (() => { const l = Object.values(MPL).flat().find(q => 'place:' + q[0] === to); return !!l && Math.hypot(P.x - l[1], P.z - l[2]) < 5 })()], to); if (r[3]) throw Error(name + ': 해 보러 가기를 눌러도 그대로임'); if (/^(at|place)/.test(to) && !r[1] && !r[4]) throw Error(name + ': 걸어가지 않음') } if (!await home(g)) throw Error(name + '에서 마을로 돌아오지 못함');
    }
  }]);

  const q = jobs.filter(([n]) => !only.length || only.some(o => n.includes(o))), total = q.length;
  const worker = async g => {
    let job; while (job = q.shift()) {
      const [name, f] = job, t = Date.now(), n0 = g?.bad.length || 0; let err = '';
      try { g ??= await fresh(); await f(g, () => { }); if (!await home(g)) throw Error('마을로 돌아오지 못함: ' + await g.page.evaluate(() => CHK.sig())) } catch (e) { err = e.message.split('\n')[0] }
      const bad = [...new Set(g ? g.bad.slice(n0) : [])]; if (g) for (const t of await g.page.evaluate(() => [...DUMB]).catch(() => [])) dumb.add(t); if (err) bad.unshift(err); done.push(name); console.log(`${bad.length ? '✗' : '✓'} ${name} (${((Date.now() - t) / 1000).toFixed(1)}초)`); for (const b of bad) console.log('    ' + b.slice(0, 600));
      if (bad.length) { fail.push([name, bad]); await g?.close().catch(() => { }); g = null } // 고장 난 놀이가 다음 놀이를 망치지 않게 새로 연다
    }
    await g?.close().catch(() => { });
  };
  await Promise.all(Array.from({ length: WORK }, (_, i) => worker(i ? null : g0)));
  await br.close(); srv.close(); if (process.env.DUMB) fs.writeFileSync(process.env.DUMB, JSON.stringify([...dumb].sort(), null, 1)); if (dumb.size) console.log(`\n목소리 파일이 없는 글 ${dumb.size}개(기계 음성으로 읽음, tools/voice/README.md): ` + [...dumb].sort().slice(0, 60).join(' | '));
  console.log(`\n놀이 ${total}묶음 가운데 ${fail.length}묶음에서 문제. ${((Date.now() - t0) / 1000).toFixed(0)}초`); if (fail.length || !total) process.exit(1);
}
main().catch(e => { console.error(e); process.exit(1) });
