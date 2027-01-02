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
  const no = [...exits, '#b-net', '#b-mic', '#b-acct', '#b-login', '#b-home', '#b-out', '#b-menu', '#b-tmap', '#b-miss', '#b-mail', '[data-acct]', '[data-net]', '[data-pt]', '[data-tm]', '[data-fam]', '[data-menu]', '[data-town]', '[data-voice]', '[data-go]', 'input', 'a'].join();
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
      if (!M.cur || busy) return !!M.cur; if (!$('panel').hidden && $('panel').classList.contains('lunch')) { const o = document.querySelector('[data-lbok]'), l = document.querySelectorAll('[data-lb]:not(.took)'); (o.disabled ? l[Math.random() * l.length | 0] : o).click(); return true } if (MINI) { if (M.cur === 'lunch' && LB.given) $('mini-x').click(); if (M.cur === 'fire' && MINI.peek?.().at?.[0]) { MINI.sc.updateMatrixWorld(true); cam.updateMatrixWorld(); const v = new THREE.Vector3(...MINI.peek().at[0]).project(cam), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; for (const t of ['pointerdown', 'pointerup']) gl.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 8, bubbles: true, isPrimary: true })) } return true } const s = step(); if (!s) return true; const t = s.at?.(); if (M.cur === 'sign') { if (!CHK.sg) { CHK.sg = 1; place(t.x, t.z + 4, 3.14); return true } CHK.sg = 0; v2.copy(new THREE.Vector3(t.x, 3.4, t.z - 2).project(cam)); hgTap(); return true } // 간판을 누른다
      const car = t && V.rides.includes(t) && t; if (car) { if (P.ride !== car) { if (P.ride) dismount(); else mount(car) } return true }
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
  const jobs = [], TOWNS_FAR = ['sun', 'park', 'candy'], fill = (g, n) => g.page.evaluate(n => { const c = {}; PH.slice(0, n).forEach(p => { for (const k in p.need) c[k] = (c[k] || 0) + p.need[k] }); Object.assign(S.candy, { c, seen: n, gift: 1 }); cdIn({}) }, n); // fill: 과자 도시를 n단계까지 지은 것으로
  for (const k of L.big) jobs.push(['big:' + k, async g => { await began(g, k => BIG[k][3](), k); await poke(g, 26) }]);
  for (const k of L.miss.filter(k => k !== 'coop')) jobs.push(['miss:' + k, async g => { // 끝까지 해 본다
    const was = await g.page.evaluate(k => { if (k === 'errand') { ER.q = { k: 'apple', n: 2, who: 3 }; MISS.errand.set = 1 } const s = S.stars; startMission(k); return s }, k); await g.run(1200); if (!await g.page.evaluate(() => M.cur)) throw Error('미션이 시작되지 않음'); if (k === 'errand') return poke(g, 20);
    for (let i = 0; i < (({ lunch: 140, raid: 260 })[k] || 70); i++) { if (!await g.page.evaluate(() => CHK.step())) break; await g.run(700) } const r = await g.page.evaluate(() => [M.cur, M.i, S.stars]); if (r[0]) throw Error('미션이 끝나지 않음: ' + r); if (r[2] < was + 3) throw Error(`별을 받지 못함: ${was} -> ${r[2]}`);
  }]);
  jobs.push(['museum:walk', async g => { // 박물관: 진짜 손가락으로 걷고, 전시품을 눌러 크게 보고, 확대하고, 들고 가서 놓는다
    const size = g.page.viewportSize(); await g.page.setViewportSize({ width: 874, height: 402 });
    const was = await g.page.evaluate(() => { const q = JSON.stringify([S.nt, S.sea.fish]); S.nt.bug[2] = S.nt.bug[3] = 1; S.nt.fos[5] = 1; S.sea.fish[0] = 1; S.nt.nw = ['b3', 's0']; openMuseum(); return q }); await g.run(2500); const E = f => g.page.evaluate(f), no = t => { throw Error(t) };
    const ev = (l) => g.page.evaluate(l => { for (const [t, x, y, id] of l) { const e = t === 'pointerdown' ? document.elementFromPoint(x, y) : gl; if (e !== gl) return e?.id || e?.className || '단추'; gl.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: id, pointerType: 'touch', bubbles: true, isPrimary: id === 7 })) } return 0 }, l);
    const at = k => g.page.evaluate(k => { const p = MINI.peek().L.find(p => p.k === k); cam.updateMatrixWorld(); const v = p.c.clone().project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }, k);
    const x0 = await E(() => MINI.peek().k.x); await ev([['pointerdown', 300, 250, 7], ['pointermove', 200, 250, 7]]); await g.run(2600); await ev([['pointerup', 200, 250, 7]]); await g.run(900); const x1 = await E(() => MINI.peek().k.x); if (!(x1 < x0 - 9)) no(`밀어도 걷지 않음: ${x0} -> ${x1}`); if (await E(() => MINI.peek().at) !== 0) no('곤충 방에 들어가지 않음');
    await E(() => MINI.peek().go(-17, 3.4)); await g.run(2500); const b2 = await at('b2'), hit = await ev([['pointerdown', ...b2, 7], ['pointerup', ...b2, 7]]); await g.run(400); if (hit || await E(() => MINI.peek().see?.p.k) !== 'b2') no('전시품을 눌러도 크게 보이지 않음: ' + hit);
    const r0 = await E(() => MINI.peek().see.g.rotation.y); await ev([['pointerdown', 430, 200, 7], ['pointermove', 560, 200, 7], ['pointerup', 560, 200, 7]]); if (!(await E(() => MINI.peek().see.g.rotation.y) > r0 + .5)) no('밀어도 돌아가지 않음');
    const pinch = async (a, b) => { await ev([['pointerdown', 400 - a, 200, 7], ['pointerdown', 400 + a, 200, 8]]); for (let i = 1; i < 9; i++) { const q = a + (b - a) * i / 8; await ev([['pointermove', 400 - q, 200, 7], ['pointermove', 400 + q, 200, 8]]) } await ev([['pointerup', 400 - b, 200, 7], ['pointerup', 400 + b, 200, 8]]) };
    await pinch(40, 90); if (!(await E(() => HV.d) < .7)) no('크게 본 것이 더 커지지 않음'); await E(() => $('mini-x').click()); await g.run(300); if (await E(() => !MINI || !!MINI.peek().see)) no('뒤로 단추가 방으로 돌아가지 않음'); if (Math.abs(await E(() => HV.d) - 1) > .01) no('방의 확대가 그대로가 아님');
    await pinch(40, 90); if (!(await E(() => HV.d) < .7)) no('두 손가락을 벌려도 커지지 않음'); await E(() => $('mu-zoom').click()); await pinch(120, 60); if (!(await E(() => HV.d) > 1.3)) no('두 손가락을 오므려도 작아지지 않음'); await E(() => $('mu-zoom').click()); await E(() => gl.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, bubbles: true, cancelable: true }))); if (!(await E(() => HV.d) < .9)) no('마우스 바퀴로 커지지 않음'); await E(() => $('mu-zoom').click());
    const n0 = await E(() => MINI.peek().k.x); await ev([['pointerdown', 300, 250, 7], ['pointermove', 380, 250, 7]]); await g.run(500); await ev([['pointerup', 380, 250, 7]]); await g.run(600); if (!(await E(() => MINI.peek().k.x) > n0 + .8)) no('확대한 다음에 걷지 못함');
    for (const k of ['b3', 's0']) { await g.page.evaluate(k => document.querySelector(`[data-mub=${k}]`).click(), k); await g.run(300); if (await E(() => MINI.peek().sel?.k) !== k) no('가방에서 고르지 못함 ' + k); await g.page.evaluate(k => { const p = MINI.peek().L.find(p => p.k === k); if (p.fish) { MINI.pick(k); if (MINI.peek().fly) throw Error('멀리서 놓아짐') } MINI.peek().go(...p.at) }, k); await g.run(300); if (!await E(() => { const b = document.querySelector('[data-mu=put]'); b?.click(); return !!b })) no('놓기 단추가 없음 ' + k); await g.run(2000); if (await g.page.evaluate(k => S.nt.nw.includes(k) || load('nt').nw.includes(k) || !MINI.peek().L.find(p => p.k === k).on, k)) no('전시되지 않음 ' + k) }
    await E(() => MINI.peek().go(0, 6.3)); await g.run(300); if (!await E(() => { const b = document.querySelector('[data-mu=door]'); b?.click(); return !!b })) no('문 앞에 나가는 단추가 없음'); await g.run(1500); if (await E(() => mode !== 'town' || !kid.g.visible)) no('문으로 나가지 못함'); await g.page.evaluate(q => { [S.nt, S.sea.fish] = JSON.parse(q); ntSave() }, was); await g.page.setViewportSize(size);
  }]);
  // 길 안내(guide.js): 강아지나 파랑새만 따라가면 도착하고, 건물이나 바다로 가지 않고, 끝나면 하던 대로 돌아간다
  const follow = async (g, from, to, car) => {
    await g.page.evaluate(([from, to, car]) => { if (P.ride) dismount(); endMission(); place(...from, 0); const o = V.car; if (car) { Object.assign(o, { x: from[0], z: from[1] }); S.stars = 500; mount(o); document.querySelector('#pbody .ok')?.click() } CHK.ld = { n: 0, bad: 0, away: 0 }; setTimeout(() => { CHK.ld = { n: 0, bad: 0, away: 0 }; ntLead('farm', to) }, 1500); clearInterval(CHK.lt); CHK.lt = setInterval(() => { const f = LEAD.f, c = CHK.ld; JOY.on = false; if (!f || !LEAD.l || busy || mode !== 'town') return; const d = Math.hypot(f.x - P.x, f.z - P.z); c.n++; c.away = Math.max(c.away, d); c.who = f.bird ? 'bird' : 'dog'; if (V.arrow.visible) c.bad = '화살표'; if (!mpLand(f.x, f.z)) c.bad = '바다'; if (!f.bird && V.obs.some(o => o.r ? o.r > .5 && Math.hypot(f.x - o.x, f.z - o.z) < o.r - .1 : Math.abs(f.x - o.x) < o.w - .1 && Math.abs(f.z - o.z) < o.d - .1)) c.in = (c.in || 0) + 1; if (d > 1.6) Object.assign(JOY, { on: true, id: null, m: 1, x: (f.x - P.x) / d, y: (f.z - P.z) / d }) }, 48) }, [from, to, car]);
    for (let i = 0; i < 90; i++) { await g.run(700); if (i > 4 && !await g.page.evaluate(() => ntOn())) break } const r = await g.page.evaluate(to => ({ ...CHK.ld, on: ntOn(), d: Math.hypot(P.x - to[0], P.z - to[1]) }), to); if (r.on || r.d > 8 || r.bad || r.in > 6 || !r.n || r.away > 16) throw Error('길 안내를 따라갔는데: ' + JSON.stringify(r)); await g.run(4000);
    const e = await g.page.evaluate(() => { clearInterval(CHK.lt); JOY.on = false; return LEAD.f || PUPS.some(f => f.k?.rims || f.k?.g.scale.x !== 1) }); if (e) throw Error('안내가 끝났는데 강아지가 그대로임'); return r.who;
  };
  for (const [n, ...a] of [['main', [0, 38], [-6, -46]], ['rain', [11, 38], [7, -133]], ['back', [-10, -161], [-14, -18.6]], ['sun', [154, 26], [189, -18]], ['park', [-178, 38], [-178, -21]], ['dino', [0, 9], [-36.5, 9]], ['car', [0, 26], [7, -114], 1]]) jobs.push(['lead:' + n, g => follow(g, ...a)]);
  jobs.push(['lead:bird', async () => { const g = await fresh({ start: 6 }); try { const w = await follow(g, [0, 20], [21, -34.6]); if (w !== 'bird') throw Error('강아지가 없는데 파랑새가 오지 않음: ' + w); if (g.bad.length) throw Error(g.bad[0]) } finally { await g.close() } }]);
  jobs.push(['lead:map', async g => { // 바다 건너는 곁에서 지도를 알려 주고, 지도에서 누르면 앞장선다
    await g.page.evaluate(() => { const p = { x: 154, z: 16 }; CHK.mt = setInterval(() => mode === 'town' && townAt(P.x, P.z) !== 'sun' && target(p), 40) }); await g.run(2500); const a = await g.page.evaluate(() => [!!LEAD.f, LEAD.map, $('b-tmap').classList.contains('tip')]); if (!a[0] || !a[1] || !a[2]) throw Error('지도를 알려 주지 않음: ' + a);
    await g.page.evaluate(() => { const l = MPL.sun.find(q => q[0] === '우체국'); autoGo({ x: l[1], z: l[2], face: l[3], name: l[0] }) }); let led = 0; for (let i = 0; i < 40; i++) { await g.run(600); led += await g.page.evaluate(() => +(!!AUTO && !!LEAD.f && !LEAD.map && !V.arrow.visible)); if (i > 6 && !await g.page.evaluate(() => AUTO)) break } const d = await g.page.evaluate(() => { clearInterval(CHK.mt); return Math.hypot(P.x - 124, P.z - 51.8) }); if (d > 4 || led < 3) throw Error(`지도에서 누르고 가는데 앞장서지 않음: ${d} ${led}`);
  }]);
  jobs.push(['slice:give', async g => { // 아이폰 화면에서 케이크 조각은 단추에 가리지 않고, 가장자리를 잡아도 친구 접시로 간다
    const size = g.page.viewportSize(); await g.page.setViewportSize({ width: 874, height: 402 }); await g.page.evaluate(() => { S.study.share = { v: 1, s: 0, h: [], d: '', p: 1, x: {}, n: 0, c: 0, t: 1 }; BIG.slice[3]() });
    const pk = () => g.page.evaluate(() => MINI?.peek?.()), on = async ph => { for (let i = 0; i < 40; i++) { const p = await pk(); if (p?.on && p.phase === ph) return p; await g.run(400) } throw Error('케이크 나누기가 시작되지 않음: ' + ph) };
    const drag = async (a, b) => { const hit = await g.page.evaluate(([a, b]) => { const e = document.elementFromPoint(...a), ev = (t, x, y) => e.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 5, bubbles: true, isPrimary: true })); ev('pointerdown', ...a); for (let q = 1; q <= 12; q++) ev('pointermove', a[0] + (b[0] - a[0]) * q / 12, a[1] + (b[1] - a[1]) * q / 12); return e.id }, [a, b]); await g.run(200); await g.page.evaluate(b => gl.dispatchEvent(new PointerEvent('pointerup', { clientX: b[0], clientY: b[1], pointerId: 5, bubbles: true, isPrimary: true })), b); await g.run(500); if (hit !== 'gl') throw Error('조각을 단추가 가림: ' + (hit || '이름 없는 단추')) };
    let p = await on('cut'); while (p.phase === 'cut' && p.cuts.length) { await drag(...p.cuts[0]); p = await pk() } p = await on('deal');
    for (let i = 0; i < 2; i++) { const a = p.left.at(-1); await drag([a[0] + (i ? 50 : -50), a[1]], p.plates[i][1]); p = await pk() } if (p.plates.some(o => o[0] !== 1)) throw Error('조각이 접시에 가지 않음: ' + p.plates.map(o => o[0])); if (!await g.page.evaluate(() => { const b = document.querySelector('[data-sl=go]'); b?.click(); return b })) throw Error('다 나눴어 단추가 없음'); await g.run(300); if ((await pk()).phase !== 'eat') throw Error('똑같이 나눴는데 끝나지 않음'); await g.page.setViewportSize(size)
  }]);
  // 아래 단추의 그림을 집어서 끌어다 놓기(drag.js): 아이폰 화면에서 진짜 누르는 자리부터 끌어 본다. 콕 누르기도 그대로 되어야 한다
  const hand = g => {
    const p = g.page, scr = q => p.evaluate(q => { const v = new THREE.Vector3(...q).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }, q), ev = (t, x, y) => p.evaluate(([t, x, y]) => { MINI?.sc?.updateMatrixWorld(true); cam.updateMatrixWorld(); /* 그리지 않을 때는 물건의 자리가 저절로 새로워지지 않는다 */ const e = t === 'pointerdown' ? window.HAND = document.elementFromPoint(x, y) : window.HAND; e.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 9, bubbles: true, cancelable: true, isPrimary: true })); return e.id || e.tagName }, [t, x, y]);
    const line = async (a, l, ms = 60, keep) => { const on = await ev('pointerdown', ...a); let c = a; for (const q of l) { const b = typeof q[0] === 'number' && q.length === 2 ? q : await scr(q); for (let i = 1; i <= 6; i++) { await ev('pointermove', c[0] + (b[0] - c[0]) * i / 6, c[1] + (b[1] - c[1]) * i / 6); await g.run(ms) } c = b } if (!keep) { await ev('pointerup', ...c); await g.run(300) } return [on, c] };
    const btn = async q => { const r = await p.evaluate(q => { const b = [...document.querySelectorAll('#minibar ' + q)].find(b => b.offsetWidth); if (!b) return null; const c = b.getBoundingClientRect(), a = [c.left + c.width / 2, c.top + c.height / 2]; return b.contains(document.elementFromPoint(...a)) ? a : 0 }, q); if (!r) throw Error(q + (r === 0 ? ' 단추가 가려짐' : ' 단추가 없음')); return r };
    return { scr, ev, line, btn, pull: async (q, l, ms, keep) => line(await btn(q), l, ms, keep), pk: () => p.evaluate(() => MINI?.peek?.()), tap: async q => { await p.evaluate(q => document.querySelector('#minibar ' + q).click(), q); await g.run(400) }, till: async (f, t, n = 40) => { for (let i = 0; i < n; i++) { if (await p.evaluate(f)) return; await g.run(300) } throw Error(t + ': ' + JSON.stringify(await p.evaluate(() => MINI?.peek?.()))) }, wide: f => async () => { const was = p.viewportSize(); await p.setViewportSize({ width: 874, height: 402 }); try { await f() } finally { await p.setViewportSize(was) } } };
  };
  const pulls = (n, f) => jobs.push(['pull:' + n, async g => { const h = hand(g); await h.wide(() => f(g, h))() }]);
  pulls('doc', async (g, h) => {
    await g.page.evaluate(() => BIG.doc[3]()); await g.run(6000); const seen = {};
    for (let r = 0; r < 6 && Object.keys(seen).length < 6; r++) {
      const s = await h.pk(); await h.pull(`[data-tool3=${s.need[0]}]`, [[-4, 5, 1.7]]); if ((await h.pk()).done.length) throw Error('허공에 놓았는데 됨');
      for (const k of s.need) { seen[k] = 1; const at = k === 'band' || k === 'germ' ? await g.page.evaluate(k => MINI.how2(k), k) : [k === 'temp' || k === 'pill' ? s.mouth : s.chest], q = at.map(p => [p[0], p[1] - .35, 1.7]), [, c] = await h.pull(`[data-tool3=${k}]`, q, 60, 1); for (let i = 0; i < 12 && !(await h.pk()).done.includes(k); i++) { if (k === 'germ') { const l = await g.page.evaluate(() => MINI.how2('germ')); if (l[0]) { const b = await h.scr([l[0][0], l[0][1] - .35, 1.7]); await h.ev('pointermove', ...b) } } await g.run(300) } await h.ev('pointerup', ...c); await g.run(300); if (!(await h.pk()).done.includes(k)) throw Error(k + '를 대도 되지 않음 ' + JSON.stringify(await h.pk())) }
      await h.till(() => MINI.peek().happy, '다 해 줬는데 낫지 않음'); await h.tap('[data-more]'); await g.run(600)
    }
    const k = (await h.pk()).need[0]; await h.tap(`[data-tool3=${k}]`); await h.till(() => MINI.peek().done.length === 1, '콕 누르기가 안 됨');
  });
  pulls('cake', async (g, h) => {
    await g.page.evaluate(() => BIG.party[3]()); await g.run(2500); await h.tap('button'); await h.till(() => MINI.peek().ph === 'cream', '크림 차례가 안 옴');
    await h.pull('[data-pt=pink]', [[-.5, 2.5, 1]]); let s = await h.pk(); if (s.ph !== 'cream' || !s.dab || s.dab > 6) throw Error('조금만 바르기: ' + JSON.stringify(s));
    const all = [[-1.3, 2.5, 0], [1.3, 2.5, 0], [1.2, 2.5, -1], [-1.2, 2.5, -1], [-1.3, 2.5, 1], [1.3, 2.5, 1], [1.5, 2, .9], [0, 2, 1.75], [-1.5, 2, .9], [0, 2.5, 0]]; await h.line(await h.scr([-1.3, 2.5, 0]), all); await h.till(() => MINI.peek().ph === 'top', '크림을 다 발라도 끝나지 않음');
    await h.pull('[data-pt=cookie]', [[.6, 2.7, .4]]); await h.pull('[data-pt=ball]', [[-4.5, 5, 0]]); await h.line(await h.scr([-.6, 2.67, .4]), []); if ((s = await h.pk()).tops !== 2) throw Error('장식 수: ' + JSON.stringify(s));
    await h.tap('.ok'); await h.pull('[data-pt=cdl]', [[-.7, 2.67, .2]]); await h.pull('[data-pt=cdl]', [[.7, 2.67, .2]]); await h.tap('[data-pt=cdl]'); if ((s = await h.pk()).c !== 3) throw Error('초 수: ' + JSON.stringify(s));
    await h.tap('.ok'); await h.till(() => MINI.peek().ph === 'blow', '노래가 끝나지 않음', 90); const l = await g.page.evaluate(() => MINI.how()); await h.line(await h.scr([-2.4, l[0][1], l[0][2]]), [...l, [2.4, l[0][1], l[0][2]]]); if ((s = await h.pk()).lit) throw Error('옆으로 밀어도 촛불이 남음: ' + JSON.stringify(s));
  });
  pulls('ice', async (g, h) => {
    await g.page.evaluate(() => BIG.ice[3]()); await g.run(2500); await h.tap('button'); await g.run(1200); const T = async () => (await h.pk()).top;
    await h.pull('[data-sn=mint]', [[0, await T() + .8, 1]]); await h.pull('[data-sn=choco]', [[-5, 5, 1]]); await h.pull('[data-sn=berry]', [[.3, await T() + .8, 1]]); await h.tap('[data-sn=milk]'); await g.run(900); let s = await h.pk(); if (s.n !== 3) throw Error('아이스크림 수: ' + JSON.stringify(s));
    await h.tap('.ok'); await g.run(1200); const t = await T(); await h.pull('[data-sn=syrup]', [[-.6, t - .1, 1.4], [.6, t - .2, 1.4], [-.5, t - .7, 1.4], [.5, t - .9, 1.4]]); await h.pull('[data-sn=cherry]', [[0, t + .5, 1.2]]); await h.tap('[data-sn=star]'); s = await h.pk(); if (s.tops !== 3) throw Error('토핑 수: ' + JSON.stringify(s));
    await h.tap('.ok'); await h.till(() => MINI.peek().ph === 'eat', '먹는 차례가 안 옴'); for (let i = 0; i < 6; i++) { await h.line(await h.scr([0, 2, 1]), []); await g.run(700) } await h.till(() => MINI.peek().made === 1, '다 먹지 못함');
  });
  pulls('pizza', async (g, h) => {
    await g.page.evaluate(() => BIG.pizza[3]()); await h.till(() => MINI?.peek?.().ph === 'sauce', '소스 차례가 안 옴'); const z = []; for (let y = 3.9; y > 1.2; y -= .3) z.push([-1.6, y, 1.9], [1.6, y, 1.9]); await h.line(await h.scr([-1.6, 3.9, 1.9]), z, 20); await h.till(() => MINI.peek().ph === 'top', '재료 차례가 안 옴');
    const w = (await h.pk()).want[0]; await h.pull(`[data-sn=${w}]`, [[-.6, 2.8, 2]]); await h.pull(`[data-sn=${w}]`, [[-5.5, 5, 2]]); await h.pull(`[data-sn=${w}]`, [[.7, 2.4, 2]]); await h.line(await h.scr([0, 2.2, 2]), []); const s = await h.pk(); if (s.cnt[w] !== 3) throw Error('재료 수: ' + JSON.stringify(s));
  });
  pulls('work', async (g, h) => {
    await g.page.evaluate(() => openWork('hosp')); for (let i = 0; i < 5; i++) { await h.till(() => !!document.querySelector('#minibar .want') && !!MINI.how(), '돌볼 차례가 안 옴', 60); const [a, k] = await g.page.evaluate(() => [MINI.how()[1], document.querySelector('#minibar .want').dataset.sn]), bar = () => g.page.evaluate(() => !!MINI.how()); if (!i) { await h.pull('.want', [[-4, 6, 2.3]]); if (!await bar()) throw Error('허공에 놓았는데 됨'); await h.pull('button:not(.want)', [[a[0], a[1] - .5, 2.3]]); if (!await bar()) throw Error('다른 도구로도 됨') } if (i === 4) { await h.tap('.want'); if (await bar()) throw Error('콕 누르기가 안 됨'); break } const [, c] = await h.pull('.want', [[a[0], a[1] - .5, 2.3]], 60, 1); for (let n = 0; n < 12 && await bar(); n++) await g.run(300); if (await bar()) throw Error(k + '를 대도 되지 않음'); await h.ev('pointerup', ...c); await g.run(1500) }
  });
  pulls('me', async (g, h) => { // 집의 세면대와 욕조: 내 이와 내 몸도 손으로 문질러 씻고, 끝나면 집으로 돌아온다
    for (const [f, n] of [['sink', '내가 치카치카'], ['bath', '내가 목욕하기']]) {
      await g.page.evaluate(() => mode === 'home' || enterHouse()); await g.run(2500); await g.page.evaluate(f => { const L = H.data(); L.items = [[f, 2, 0, 0, 0]]; H.open(L); HOMEACT[f](H.items.find(o => o.t === f)) }, f); await g.run(500); await g.page.evaluate(n => [...document.querySelectorAll('#pbody button')].find(b => b.textContent.includes(n)).click(), n); await h.till(() => MINI?.peek?.().phase === 'rub', n + ' 놀이가 안 열림');
      for (const ph of ['rub', 'rinse']) { await h.till(ph === 'rub' ? () => MINI.peek().phase === 'rub' : () => MINI.peek().phase === 'rinse', ph); for (let i = 0; i < 60 && (await h.pk()).left; i++) { const a = (await h.pk()).at[0], q = await g.page.evaluate(a => [(a[0] + 1) / 2 * innerWidth, (1 - a[1]) / 2 * innerHeight], a); await h.line(q, [[q[0] + 12, q[1]], [q[0] - 12, q[1]], q], 10) } } await h.till(() => mode === 'home' && !MINI, n + ' 뒤에 집으로 돌아오지 않음');
    }
  });
  // 가까이에서 손으로 하는 일(handy.js, 뚝딱, 반죽, 그림책): 진짜 들어가는 길로 들어가서, 손가락 설명대로 끌면 되고, 끝나면 있던 자리로 돌아온다
  const hands = (n, f) => pulls('h' + n, async (g, h) => { await g.page.evaluate(() => { if (mode === 'home') exitHouse(); WX.hold = 1e15; setWeather('sun') }); await g.run(2000); await f(g, h) }), rubs = async (g, h, end, why, n = 14) => { for (let i = 0; i < n; i++) { if (await g.page.evaluate(end)) return; const l = await g.page.evaluate(() => MINI?.how?.() || null); if (l) await h.line(await h.scr(l[0]), l.slice(1), 40); await g.run(300) } for (let i = 0; i < 8 && !await g.page.evaluate(end); i++) await g.run(300); if (!await g.page.evaluate(end)) throw Error(why + ': ' + JSON.stringify(await h.pk())) }, taps = async (g, h, end, why) => { for (let i = 0; i < 60; i++) { if (await g.page.evaluate(end)) return; const l = await g.page.evaluate(() => MINI?.how?.() || null); if (l) await h.line(await h.scr(l.at(-1).length ? l[i % l.length] : l[0]), []); await g.run(300) } throw Error(why + ' (콕 누르기): ' + JSON.stringify(await h.pk())) }, home2 = () => mode === 'town' && !MINI;
  hands('care', async (g, h) => { await g.page.evaluate(() => { S.pet = { lv: 2, c: 0, taps: 0, done: [] } });
    for (const k of ['feed', 'wash', 'ball', 'nap']) for (const f of [rubs, taps]) { await g.page.evaluate(() => { S.pet.lv = 2; S.pet.done = []; tapPet() }); await g.page.evaluate(k => document.querySelector(`#petbar [data-care=${k}]`).click(), k); await h.till(() => !!MINI?.how?.(), k + ' 놀이가 안 열림'); await f(g, h, () => !MINI || !!MINI.won, '공룡 ' + k); await h.till(home2, k + ' 뒤에 마을로 돌아오지 않음'); await g.run(600); if (!await g.page.evaluate(k => S.pet.done.includes(k), k)) throw Error(k + '를 했는데 기록되지 않음') } await g.page.evaluate(() => closePet()) });
  hands('dig', async (g, h) => { for (const f of [rubs, taps]) { const n = await g.page.evaluate(() => { S.nt.dug = []; S.nt.d = today(); const s = V.acts.find(a => a.name === '반짝이는 땅'); place(s.x, s.z + 1.2, 3); window.DUG = S.nt.dug.length; s.run(); return S.nt.dug.length }); await h.till(() => !!MINI?.how?.(), '화석 놀이가 안 열림'); if (f === taps) { for (let i = 0; i < 60 && !await g.page.evaluate(() => MINI?.won); i++) { await h.line(await h.scr([-3 + i * 1.1 % 6.2, 4.2 - Math.floor(i / 6) % 7 * .6, 1.25]), []); await g.run(60) } } else await rubs(g, h, () => !MINI || !!MINI.won || MINI.peek().left < 50, '흙이 걷히지 않음'); if (f === rubs) { const z = []; for (let y = 4.3; y > .2; y -= .55) z.push([-3.3, y, 1.25], [3.4, y, 1.25]); await h.line(await h.scr(z[0]), z, 30) } await h.till(home2, '다 팠는데 마을로 돌아오지 않음'); await g.run(600); if (await g.page.evaluate(n => S.nt.dug.length !== n + 1, n)) throw Error('캔 화석이 기록되지 않음'); await g.run(4000) } });
  hands('pour', async (g, h) => { // 텃밭, 집의 화분
    for (const f of [0, 1]) { await g.page.evaluate(() => { S.nt.bed.b0 = { k: 'sun', s: 0, t: 0 }; const a = V.acts.find(a => Math.hypot(a.x + 31.6, a.z - 41.3) < .6); place(a.x, a.z + 1.4, 3); a.run() }); await h.till(() => !!MINI?.how?.(), '물 주기가 안 열림'); const l = await g.page.evaluate(() => MINI.how()); if (f) await taps(g, h, () => !MINI || !!MINI.won, '물 주기'); else { const [, c] = await h.line(await h.scr(l[0]), [l[1]], 60, 1); await g.run(3200); await h.ev('pointerup', ...c) } await h.till(home2, '물을 준 뒤에 돌아오지 않음'); await g.run(500); if (await g.page.evaluate(() => S.nt.bed.b0?.s) !== 1) throw Error('물 준 것이 기록되지 않음') } await g.page.evaluate(() => { delete S.nt.bed.b0 });
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => { const L = H.data(); L.items = [['plant', 2, 0, 0, 2]]; H.open(L); HOMEACT.plant(H.items.find(o => o.t === 'plant')) }); await h.till(() => !!MINI?.how?.(), '화분 물 주기가 안 열림'); const l = await g.page.evaluate(() => MINI.how()), [, c] = await h.line(await h.scr(l[0]), [l[1]], 60, 1); await g.run(3200); await h.ev('pointerup', ...c); await h.till(() => mode === 'home' && !MINI, '화분에 물을 준 뒤에 집으로 돌아오지 않음') });
  hands('fire', async (g, h) => { await g.page.evaluate(() => firePlay(5, () => window.FIRED = 1)); await h.till(() => !!MINI?.how?.(), '불 끄기가 안 열림'); const l0 = await h.pk(); let c = await h.scr([-.8, 1, .5]); await h.ev('pointerdown', ...c); for (let i = 0; i < 30 && (await h.pk())?.left; i++) { c = await h.scr((await h.pk()).at[0]); await h.ev('pointermove', ...c); await g.run(400) } await h.ev('pointerup', ...c); await h.till(() => mode === 'town' && !MINI && window.FIRED === 1, '불을 다 껐는데 끝나지 않음') });
  hands('craft', async (g, h) => { for (const f of [0, 1]) { await g.page.evaluate(() => { const c = GCRAFT.find(c => c[0] === 'f:appleseat'); S.own = S.own.filter(k => k !== c[0]); for (const k in c[1]) S.nt.it[k] = 20; craftAsk(c[0]); document.querySelector('[data-gmk]').click() }); await h.till(() => MINI?.peek?.().ph === 'put', '뚝딱 만들기가 안 열림'); await g.run(600);
    if (!f) { const a = await g.page.evaluate(() => MINI.how()[0]); await h.line(await h.scr(a), [[-4, 4, 1]]); if ((await h.pk()).left !== await g.page.evaluate(() => Object.keys(GCRAFT.find(c => c[0] === 'f:appleseat')[1]).length)) throw Error('허공에 놓았는데 맞춰짐') } await (f ? taps : rubs)(g, h, () => MINI?.peek?.().ph === 'nail', '재료를 맞춰도 못이 나오지 않음'); await g.run(600); await h.line(await h.scr([-4, 4.6, 1]), []); if ((await h.pk()).n) throw Error('못이 없는 곳을 눌렀는데 박힘'); await rubs(g, h, () => !!MINI?.peek?.().done, '못을 두드려도 끝나지 않음'); if (!await g.page.evaluate(() => S.own.includes('f:appleseat'))) throw Error('만든 것이 생기지 않음'); await h.till(home2, '다 만들었는데 돌아오지 않음', 60); await g.run(1500); await g.page.evaluate(() => closePanel(true)) } });
  hands('book', async (g, h) => { await g.page.evaluate(() => openNight(cameFrom({}, P.x, P.z, ''))); await g.run(3000); await h.tap('[data-bd]'); await g.run(4000); await h.tap('[data-bd]'); await h.till(() => MINI.peek().ph === 'read', '책이 안 펴짐'); await g.run(1500);
    const at = async () => (await h.pk()).at, a = await h.scr([3.4, .3, 1.4]); await h.line(a, [[3, .3, 1.4]], 30); await g.run(700); if (await at() !== 0) throw Error('조금만 밀었는데 책장이 넘어감'); await h.line(a, [[-2, .6, 1.4]], 30); await g.run(1200); if (await at() !== 1) throw Error('밀어도 책장이 넘어가지 않음 ' + await at()); await g.run(1500); await h.line(a, []); await g.run(1000); if (await at() !== 2) throw Error('콕 눌러도 책장이 넘어가지 않음'); await g.page.evaluate(() => $('mini-x').click()); await g.run(1500) });
  hands('dough', async (g, h) => { await g.page.evaluate(() => openWork('bread')); await h.till(() => !!MINI?.how?.(), '반죽이 안 나옴', 60); await rubs(g, h, () => !!MINI && !MINI.how(), '주물러도 굽지 않음', 30); await g.page.evaluate(() => $('mini-x').click()); await g.run(1500) });
  jobs.push(['cap:', async g => { // 아래 글씨(say.js): 해야 할 일과 물어보는 말만 아래에 작게 나오고, 미션이나 대화창과 겹치지 않고, 소리를 꺼도 나온다
    const p = g.page, st = () => p.evaluate(() => { const b = $('toast'), r = b.getBoundingClientRect(); return { on: b.classList.contains('on'), t: b.textContent, pe: getComputedStyle(b).pointerEvents, low: r.top > innerHeight * .6 && r.bottom < innerHeight, h: r.height } }), must = (ok, m) => { if (!ok) throw Error('아래 글씨: ' + m) };
    for (const on of [true, false]) for (let go = 1; go <= 3; go++) try { const w = on ? '' : '(소리 끔) ', T = '별이 모자라! 조금 더 모아 보자!';
      await p.evaluate(([on, T]) => { hush(); soundOn = on; talk(T) }, [on, T]); await g.run(500); let q = await st(); must(q.on && q.t === T && q.pe === 'none' && q.low && q.h < 90, w + JSON.stringify(q)); await g.run(9000); q = await st(); must(!q.on, w + '말이 끝났는데 남아 있음');
      for (const f of [() => talk('우와! 나비가 훨훨 날아간다!'), () => say('하나!')]) { await p.evaluate(() => hush()); await p.evaluate(f); await g.run(300); must(!(await st()).on, w + '지나가는 말까지 글로 나옴') }
      await p.evaluate(() => { hush(); talk('고양이는 어디에 있을까?', false, '○○○는 어디에 있을까?') }); await g.run(300); const m = await st(); must(m.on && m.t === '○○○는 어디에 있을까?', w + '가린 글이 나오지 않음: ' + m.t);
      await p.evaluate(() => { hush(); $('toast').classList.remove('on') }); break } catch (e) { if (go === 3) throw e; await g.run(8000) } // 편지나 공룡 소식이 마침 나오는 중이면 다시 한다
    await p.evaluate(() => { soundOn = true; startMission('fire') }); for (let i = 0; i < 6; i++) { await g.run(500); must(await p.evaluate(() => !$('toast').classList.contains('on') || $('toast').textContent !== $('chiptext').textContent), '미션 글이 아래에 또 나옴') } await p.evaluate(() => { endMission(); hush() });
    await p.evaluate(() => chat(byMe(), '같이 놀자!')); await g.run(400); must(await p.evaluate(() => CHAT.on) && !(await st()).on, '대화창과 같은 글이 또 나옴'); await p.evaluate(() => { chatOff(); hush() });
  }]);
  jobs.push(['go:', async g => { // 가까이 가면 뜨는 단추(joy.js의 goStep): 쓰게 될 물건 바로 옆에, 화면 안에, 아이와 다른 단추를 가리지 않고 나온다. 단추 위에서 밀면 걷는다
    const p = g.page, was = p.viewportSize(), bad = []; let n = 0; await p.evaluate(() => { WX.hold = 1e15; setWeather('sun'); for (const o of V.rides) if (o !== P.ride && o.kind !== 'boat') { o.x = o.act.x = o.x0; o.z = o.act.z = o.z0; o.g.position.set(o.x, 0, o.z) } }); // 앞의 검사에서 미션을 하며 마트 앞에 세워 둔 소방차 같은 것은 제자리로
    const look = () => p.evaluate(() => { const b = $('b-go'); if (b.hidden || !b.offsetWidth || !nearBy || getComputedStyle(b).visibility === 'hidden') return null; const r = b.getBoundingClientRect(), q = nearBy.key, v = new THREE.Vector3(q.x ?? P.x, 1, q.z ?? P.z).project(cam), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, k = new THREE.Vector3(P.x, P.y + 1, P.z).project(cam), kx = (k.x + 1) / 2 * innerWidth, ky = (1 - k.y) / 2 * innerHeight, far = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)), over = [...document.querySelectorAll('#hud>.left,#hud>.right,#hud .low button,.bar,#chip')].find(e => { const o = e.offsetWidth && !e.hidden && e.getBoundingClientRect(); return o && o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top }), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button'); return { name: nearBy.name, x: r.left, y: r.top, ax: x, ay: y, cx: r.left + r.width / 2, cy: r.top + r.height / 2, in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, far: Math.round(far), kid: kx > r.left && kx < r.right && ky > r.top && ky < r.bottom, over: over && (over.id || over.className), hit: hit === b || (hit?.id || document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.outerHTML.slice(0, 120)) } });
    try {
    for (const [w, h] of [[874, 402], [1180, 820]]) { await p.setViewportSize({ width: w, height: h });
      const spots = await p.evaluate(() => { const m = new Map(); for (const a of V.acts) if (!a.still && !a.rest && (Math.hypot(a.x, a.z) < 60 || a.name === '꽃밭')) { /* 꽃밭: 멀리 있어 막 보이기 시작하는 푸의 꽃동산 */ const k = a.name + (a.v || ''); m.has(k) || m.set(k, [a.x, a.z]) } return [...m.values()] });
      for (const [x, z] of spots) { await p.evaluate(([x, z]) => place(x + .8, z + .8, Math.PI), [x, z]); await g.run(1300); let l = await look(); if (!l) continue; n++; const ng = () => l && (!l.in || l.far > w * .22 || l.kid || l.over || l.hit !== true); if (ng()) { await g.run(1500); l = await look() } /* 막 옮겨 가는 중이었으면 한 번 더 본다 */ if (ng()) bad.push(w + ' ' + JSON.stringify(l)) } }
    if (n < 20) throw Error('단추가 너무 적게 뜸: ' + n); if (bad.length) throw Error(bad.length + '/' + n + ' ' + bad.slice(0, 6).join(' '));
    // 가만히 서 있으면 움직이지 않고, 밀면 걷고, 콕 누르면 들어간다
    await p.evaluate(() => { const a = V.acts.find(a => a.name === '마트'); place(a.x - 1.5, a.z + .6, Math.PI) }); await g.run(2500); const a = await look(); await g.run(700); const b = await look(); if (!a || a.name !== '마트' || Math.hypot(a.cx - b.cx, a.cy - b.cy) > 3 /* 읽어 주는 동안 조금 커지므로 가운데끼리 견준다 */) throw Error('서 있는데 단추가 움직임: ' + JSON.stringify([a, b]));
    const X = b.x + 60, Y = b.y + 30; await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X - 40, Y + 20); await p.mouse.move(X - 70, Y + 40); const on = await p.evaluate(() => JOY.on); await g.run(500); await p.mouse.up(); await g.run(300); const r = await p.evaluate(() => [mode, JOY.id === null, nearBy?.name || '', $('panel').hidden].join()); if (!on || !r.startsWith('town,true') || !r.endsWith('true')) throw Error('단추 위에서 밀어도 걷지 않음: ' + on + ' ' + r);
    await p.evaluate(() => { const a = V.acts.find(a => a.name === '마트'); place(a.x - 1.5, a.z + .6, Math.PI) }); await g.run(2500); const c = await look(); await p.mouse.click(c.x + 60, c.y + 30); await g.run(3000); if (await p.evaluate(() => mode === 'town' && $('panel').hidden)) throw Error('단추를 눌러도 들어가지 않음'); await p.evaluate(() => { closePanel(true); if (mode === 'mini') closeMini(0, 0) }); await g.run(1500);
    } finally { await p.setViewportSize(was) } // 다음 검사가 같은 화면을 이어서 쓴다
  }]);
  jobs.push(['feel:', async g => { // 손맛(feel.js): 끌어다 맞혀도 손가락 자리에서 별이 튀고, 소리 없는 물건도 누르면 톡 하고, 같이 있는 사람도 기뻐하고, 앉는 가구는 눌린다
    await g.page.evaluate(() => { window.pe = (t, x, y) => gl.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true, isPrimary: true, button: 0 })); openWork('post') }); await g.run(9000);
    await g.page.evaluate(() => pe('pointerdown', 300, 200)); await g.run(1200); const l = await g.page.evaluate(() => { $('fx').textContent = ''; pe('pointermove', 340, 240); snd.star(); return Promise.resolve().then(() => [...$('fx').querySelectorAll('.st')].map(e => [e.style.left, e.style.top].join())) });
    if (!l.length || l.some(q => q !== '340px,240px')) throw Error('끌어다 맞혔는데 손가락 자리에서 별이 안 튐 ' + l[0]); await g.page.evaluate(() => pe('pointerup', 340, 240)); await g.run(3000);
    const r = await g.page.evaluate(async () => { let man; MINI.sc.traverse(o => { if (o.man && o.man !== kid) man = o.man }); man.feel('', 0); snd.yay(); await null; const a = man.moody(); man.feel('sad', 9); let n = 0; const f = man.feel; man.feel = () => n++; snd.yay(); await null; man.feel = f; return [a, n] }); if (r.join() !== 'true,0') throw Error('같이 있는 사람이 기뻐하지 않거나, 놀이가 정한 표정을 바꿈 ' + r);
    await g.page.evaluate(() => { closeMini(...MINI.home) }); await g.run(1500); await g.page.evaluate(() => enterHouse()); await g.run(1500);
    const s = await g.page.evaluate(async () => { const L = H.data(); L.items = [['sofa', 0, -1, 0, 1]]; H.open(L); const o = H.items.find(o => o.t === 'sofa'), y = o.g.scale.y, w = m => new Promise(r => setTimeout(r, m)); let k = 1; HOMEACT.sofa(o); for (let i = 0; i < 9; i++) { feelPre(); feelPost(.03); k = Math.min(k, o.g.scale.y / y) } return k }); if (s > .95) throw Error('소파에 앉아도 눌리지 않음 ' + s);
  }]);
  jobs.push(['fly:', async g => { // 주운 것: 작은 그림이 가방 단추로 들어가고, 잇달아 주우면 숫자가 올라간다. 큰 창은 나오지 않는다
    const p = g.page; const r = await p.evaluate(async () => { bagFly(gItPic('wood'), [P.x, 1, P.z]); bagFly(gItPic('wood')); const w = Math.max(...[...document.querySelectorAll('.fly')].map(e => e.offsetWidth)), c = $('catch').hidden; await new Promise(q => setTimeout(q, 1400)); return [w > 20 && w < 130, c, document.querySelectorAll('.fly').length, $('b-bag').querySelector('.got')?.textContent].join() }); if (r !== 'true,true,0,+2') throw Error('주운 것이 가방으로 들어가지 않음: ' + r);
  }]);

  // 학교 시간: 아이는 30분 뒤 학교에 가고, 끝나면 있던 자리로 온다. 하던 놀이는 2분까지 기다리고, 껐다 켜도 이어지고, 부모님만 먼저 끝내고, 어른은 가지 않는다
  const cls = (n, f, o = {}) => jobs.push(['bell:' + n, async () => { const g = await fresh({ ...o, save: { ...OLD, 'tt-clset': '{"off":0,"e":30,"m":5}' } }); try { await f(g, async (want, s, why) => { for (let i = 0; i < s; i++) { if (await g.page.evaluate(() => mode === 'mini' && document.body.classList.contains('cls') && $('clgo').hidden && !$('clock5').hidden) === want) return; await g.run(1000) } throw Error(why) }); if (g.bad.length) throw Error(g.bad[0]) } finally { await g.close() } }]);
  cls('time', async (g, see) => { await g.page.evaluate(() => { place(5, 9, 0); S.cls.u = 1799 }); await see(true, 12, '30분이 지나도 학교에 가지 않음'); if (await g.page.evaluate(() => { const b = $('mini-x').getClientRects().length; closeMini(0, 0); return b })) throw Error('나가는 단추가 보임'); for (let i = 0; i < 12; i++) { await g.page.evaluate(() => stEnd('num', null, 0, 1)); await g.run(1500); if (await g.page.evaluate(() => mode) !== 'mini') throw Error('공부가 끊김') } await g.page.evaluate(() => { S.cls.l = 2 }); await g.run(6000); const r = await g.page.evaluate(() => [mode, Math.round(P.x), Math.round(P.z), S.cls.l, S.cls.n, document.body.classList.contains('cls')].join()); if (r !== 'town,5,9,0,1,false') throw Error('있던 자리로 돌아오지 않음: ' + r) });
  cls('late', async (g, see) => { await g.page.evaluate(() => { enterHouse('aunt') }); await g.run(2500); await g.page.evaluate(() => { place(...inHome(-3, 1), 0); BIG.pizza[3](); S.cls.u = 1799 }); await g.run(60000); if (await g.page.evaluate(() => document.body.classList.contains('cls'))) throw Error('하던 놀이를 끊음'); await see(true, 90, '2분이 지나도 학교에 가지 않음'); await g.page.reload(); await g.boot(); await g.begin(); await see(true, 20, '다시 켜면 학교를 건너뜀'); await g.page.evaluate(() => { $('b-clpar').click(); const [a, b] = document.querySelector('.gp .note').textContent.match(/\d+/g); $('ptq').value = a * b; document.querySelector('[data-pt=ans]').click() }); await see(false, 4, '부모님이 끝내지 못함') });
  cls('adult', async g => { await g.page.evaluate(() => { S.cls.u = 1799 }); await g.run(9000); if (await g.page.evaluate(() => S.cls.u) !== 1799) throw Error('어른의 시간을 셈') }, { start: 3 });
  jobs.push(['kin:age', async g => { // 캐릭터를 만들 때 어른인지 아이인지 먼저 고르고, 예전 기록의 이모는 어른, 하유나는 아이로 읽는다
    const r = await g.page.evaluate(() => { const c = q => { const b = document.querySelector(`[data-ed="${q}"]`); if (!b) throw Error(q + ' 단추가 없음'); b.click() }, rd = o => isBig(readTown({ kaaaaaaa1: { o: 'x', h: '', t: 1, d: JSON.stringify(o) } }).kaaaaaaa1.z), o = [], made = []; for (const a of ['old', 'kid']) { openEdit(); o.push(!document.querySelector('.editor')); c('age:' + a); ED.nm = '검사'; c('ok'); c('make'); const id = MY.at(-1); o.push(oldOf(id)); openEdit(id); c('tab:age'); c('age:' + (a === 'old' ? 'kid' : 'old')); c('ok'); c('make'); o.push(oldOf(id)); made.push(id) } closePanel(true); for (const id of made) { MY = MY.filter(k => k !== id); delete TOWN[id]; chPush(id) } resSync(); /* 만든 어른이 남으면 다음 검사에서 회사에 나온다 */ return [...o, rd({ nm: '이모', z: 'b' }), rd({ nm: '하유나', z: 'd' }), rd({ nm: '하유나', z: 'd', g: 1 }), rd({ nm: '지우', z: 'b' })].join() });
    if (r !== 'true,true,false,true,false,true,true,false,true,false') throw Error('어른과 아이가 다르게 정해짐: ' + r);
  }]);
  jobs.push(['lunch:dad', async g => { // 아빠가 접속해 있어도 도시락은 아빠가 받고, 내가 아빠면 다른 사람이 받는다
    const l = await g.page.evaluate(() => { const was = N.R, me = N.me, o = []; N.R = { q: { id: 'q', d: { n: 4, w: wearCode(S.wear) } } }; MISS.lunch.begin(); o.push(LB.who); N.R = {}; N.me = 4; MISS.lunch.begin(); o.push(LB.who); N.me = me; N.R = was; return o }); if (l[0] !== 4 || l[1] === 4 || l[1] == null) throw Error('도시락 받을 사람이 다름: ' + l);
  }]);
  jobs.push(['work:staff', async g => { // 밤이든 주말이든 사무실에 가면 아빠가 있고, 그동안 마을이나 집에는 없다. 내가 아빠면 다른 사람이 있다
    await g.page.evaluate(() => { metB({ n: 4 }); resSync(); place(WK.office.door[0], WK.office.door[1]); openWork('office') }); await g.run(2500); const a = await g.page.evaluate(() => [MINI?.men?.join(), FR[4]?.work, FR[4]?.away > 0]); if (a.join() !== '4,office,true') throw Error('사무실에 아빠가 없음: ' + a);
    await g.page.evaluate(() => $('mini-x').click()); await g.run(1500); const b = await g.page.evaluate(() => { const me = N.me; N.me = 4; openWork('office'); N.me = me; return 1 }); await g.run(2500); const c = await g.page.evaluate(() => MINI?.men?.join()); if (!b || !c || c.split(',').includes('4')) throw Error('내가 아빠인데 사무실에 아빠가 또 있음: ' + c);
  }]);
  jobs.push(['race', async g => { await began(g, () => startRace()); await g.run(9000); await poke(g, 10) }], ['sea', async g => { await g.page.evaluate(() => mount(V.boat)); await g.run(2500); await poke(g, 30); await g.page.evaluate(() => ashore()); await g.run(1500) }]);
  for (const k of L.towns) jobs.push(['town:' + k, async g => { await g.page.evaluate(k => goTown(k), k); await g.run(2500); const at = await g.page.evaluate(() => townAt(P.x, P.z)); if (at !== k) throw Error('도착한 마을이 다름: ' + at); await poke(g, 12); if (TOWNS_FAR.includes(k)) await g.page.evaluate(() => place(...TOWNS.main.at, 0)) }]);
  const back = async g => { if (!await home(g)) throw Error('마을로 돌아오지 못함'); await g.page.evaluate(() => place(...TOWNS.main.at, 0)) }; // 다음 검사가 본 마을에서 시작하게
  // 과자 도시: 건물 놀이를 모두 열어 보고, 공사 한 단계에 재료를 갖다준다
  for (const k of ['river', 'cookie', 'cotton', 'jelly', 'train', 'castle', 'fest']) jobs.push(['candy:' + k, async g => { await fill(g, 25); await g.page.evaluate(() => goTown('candy')); await g.run(2500); await began(g, k => cdPlay[k](), k); await poke(g, 26); await back(g) }]);
  jobs.push(['candy:build', async g => { await fill(g, 0); const was = await g.page.evaluate(() => { S.nt.it = { wood: 9, leaf: 9 }; goTown('candy'); return cdAt().n }); await g.run(2500); await began(g, () => openBuild()); await poke(g, 30); const r = await g.page.evaluate(() => [S.nt.it.wood || 0, S.nt.it.leaf || 0, cdAt().n]); if (r.some(x => typeof x !== 'number') || typeof was !== 'number') throw Error('공사 기록이 이상함: ' + r); await back(g) }]);
  for (const k of L.homes) jobs.push(['house:' + (k || 'home'), async g => { await g.page.evaluate(k => enterHouse(k || undefined), k); await g.run(2000); if (await g.page.evaluate(() => mode) !== 'home') throw Error('집에 들어가지 못함'); await poke(g, 14) }]);
  for (const k of L.anim) jobs.push(['anim:' + k, async g => { await g.page.evaluate(k => { if (!makeAnim(k).g) throw Error('모양이 없음') }, k) }]);
  for (const k of L.menu) jobs.push(['menu:' + k, async g => { await began(g, k => { openMenu(); document.querySelector(`[data-menu="${k}"]`).click() }, k); await poke(g, 16) }]);
  for (const k of ['b-miss', 'b-mail', 'b-tmap', 'b-menu', 'b-bag']) jobs.push(['button:' + k, async g => { await began(g, k => $(k).click(), k) }]);
  for (const t of ['mat', 'food', 'furn', 'gem']) jobs.push(['bag:' + t, async g => { for (let i = 0; i < 3; i++) { await g.page.evaluate(([t, i]) => { closePanel(true); S.nt.it = { wood: 3, apple: 2 }; S.food = { milk: 2 }; openBag(t); const l = document.querySelectorAll('[data-bg]'); if (!l.length) throw Error('가방이 비어 있음'); l[i % l.length].click(); [...document.querySelectorAll('[data-bga]')].at(-1)?.click() }, [t, i]); await g.run(3500); await poke(g, 5); if (!await home(g)) throw Error('마을로 돌아오지 못함') } }]);
  // 꾸밀 때의 손가락: 고르지 않은 가구는 끌리지 않고, 고른 것만 옮겨지고, 벽 위쪽까지 볼 수 있다
  jobs.push(['deco:hand', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => { const L = H.data(); L.p = [[0, 1, 1, 0], [0, 0, 0, 0]]; L.items = [['sofa', 3, 1, 0, 1], ['teddy', -2, 1.6, 0, 7], ['window', 0, 4.6, 0, 1]]; H.open(L); place(0, 1, 0); startEdit() }); await g.run(2500);
    const r = await g.page.evaluate(async () => {
      const wait = n => new Promise(ok => setTimeout(ok, n)), ev = (t, x, y, id = 11) => gl.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: id === 11 }));
      const at = t => { const o = H.items.find(o => o.t === t), v = o.g.position.clone(); v.y += .5; v.project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }, pos = () => JSON.stringify(H.data().items);
      const drag = async (p, dx, dy, up = 1) => { ev('pointerdown', ...p); for (let i = 1; i < 7; i++) { ev('pointermove', p[0] + dx * i / 6, p[1] + dy * i / 6); await wait(50) } if (up) ev('pointerup', p[0] + dx, p[1] + dy); await wait(400) }, out = [], was = pos();
      await drag(at('sofa'), 60, 20); out.push(pos() === was); const q = at('teddy'); ev('pointerdown', ...q); ev('pointerup', ...q); await wait(1500); out.push(!$('itemtools').hidden, pos() === was);
      await drag(at('sofa'), 40, 0); out.push(pos() === was); await wait(1500); await drag(at('teddy'), 70, 0); const of = (s, t) => JSON.parse(s).find(i => i[0] === t).join(), same = t => of(was, t) === of(pos(), t); out.push(!same('teddy'), same('sofa') && same('window'));
      const now1 = pos(); await wait(1500); await drag(at('teddy'), 40, 0, 0); ev('pointerdown', 50, 200, 12); ev('pointerup', 50, 200, 12); ev('pointerup', 300, 200); out.push(pos() === now1);
      document.getElementById('e-undo').click(); out.push(pos() === was); for (let i = 0; i < 8; i++) await drag([500, 120], 0, 220); await wait(1500); const w = at('window'); out.push(w[1] > 90 && w[1] < innerHeight - $('deco').offsetHeight); endEdit(); return out.join();
    }); if (r !== Array(9).fill(true).join()) throw Error('가구 옮기기가 다르게 움직임 ' + r); await g.run(1000);
  }]);
  // 옆벽과 안쪽 벽에 걸기: 보던 벽에 걸리고, 저장했다 열어도 그대로고, 벽이 없어지면 창고로 간다. 예전 집과 이상한 기록은 뒷벽에 둔다
  jobs.push(['deco:side', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(() => {
      const out = [], L = H.data(), a = wallArr(''); for (const r of [0, 1]) a[5 * WZ + r] = 1; a[WV + WNX + 3] = 1; L.p = [[0, 1, 1, 0], [0, 0, 0, 0]]; L.wl = [wallStr(a), '']; L.ow = ['', '']; L.items = [['window', 0, 4.4, 0, 1]]; H.open(L, 1); place(4, 2, 0); startEdit(); deco('hang');
      for (let i = 0; i < 3; i++) { $('e-tilt').click(); putNew('wallclock', 0); for (const g of H.wallG[0].children) g.scale.y = 1 } const w = () => H.items.filter(o => o.w).map(o => o.w).join(''); out.push(w());
      const s = JSON.stringify(H.data()); H.open(JSON.parse(s)); out.push(JSON.stringify(H.data()) === s); const o = H.items.find(o => o.w === 'r'), b = back(o); out.push(b[0] < o.x - 1);
      const bad = JSON.parse(s); bad.items = [['wallclock', 0, 3, 0, 0, 1, 0, 0, 'l900.00'], ['wallclock', -40, 3, 0, 0, 1, 0, 0, 'r3.00'], ['wallclock', -5, 3, 0, 0]]; H.open(bad); out.push(w() === '' && H.items.every(o => o.x > -9 && o.z === WALLZ)); H.open(JSON.parse(s)); startEdit();
      const n = H.L.st.reduce((n, i) => n + i[3], 0); H.L.wl[0] = ''; H.build(); hangOff(); out.push(w(), H.L.st.reduce((n, i) => n + i[3], 0) - n); endEdit(); return out.join();
    }); if (!/^(lrh),true,true,true,r,2$/.test(r)) throw Error('옆벽에 걸기가 다르게 움직임 ' + r); await g.run(1000);
  }]);
  // 집 돌리기: 어느 쪽에서 봐도 조이스틱은 화면 방향대로 가고, 가구는 손가락을 따라온다. 카메라 쪽 바깥벽은 낮아지고, 들어올 때는 앞에서 본다
  jobs.push(['deco:turn', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(async () => {
      const wait = n => new Promise(ok => setTimeout(ok, n)), ev = (t, x, y) => gl.dispatchEvent(new PointerEvent(t, { pointerId: 11, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: true })), out = [], near = (a, b) => Math.abs(a - b) < .25;
      const L = H.data(); L.p = [[0, 2, 2, 0], [0, 0, 0, 0]]; L.wl = L.ow = ['', '']; L.items = [['teddy', 0, 3, 0, 7]]; H.open(L); out.push(!$('b-tl').hidden && HV.a === 0);
      for (let i = 0; i < 8; i++) { place(-3, 7, 0); viewTurn(i * Math.PI / 4, 1); await wait(900); ev('pointerdown', 300, 400); ev('pointermove', 360, 400); await wait(200); const a = HV.a, x = P.x + 3, z = P.z - 7; ev('pointerup', 360, 400); out.push(x * Math.cos(a) - z * Math.sin(a) > .3 && near(x * Math.sin(a) + z * Math.cos(a), 0)) }
      viewTurn(Math.PI / 2, 1); await wait(1500); const lows = () => H.wallG[0].children.filter(g => g.userData.dir).map(g => (g.position.x > 0) + ':' + (g.scale.y < .5)).sort().join(); out.push(lows() === 'false:false,true:true'); viewTurn(Math.PI, 1); await wait(600); out.push(H.trim[0].every(t => t.g.visible === !!t.f));
      place(0, 4.5, 0); startEdit(); viewTurn(0, 1); await wait(2500); for (let i = 0; i < 8; i++) { const o = H.items.find(o => o.t === 'teddy'), at = () => { const v = o.g.position.clone(); v.y += .9; v.project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }; viewTurn(i * Math.PI / 4, 1); o.x = 0; o.z = 3; H.settle(); pickItem(o); await wait(900); window.SHOT = 1; await wait(120); window.SHOT = 0; const q = at(); ev('pointerdown', ...q); for (let k = 1; k < 7; k++) { ev('pointermove', q[0] + k * 10, q[1]); await wait(50) } ev('pointerup', q[0] + 60, q[1]); const e = at(); out.push(e[0] - q[0] > 34 && e[0] - q[0] < 64 && Math.abs(e[1] - q[1]) < 10) }
      endEdit(); H.L.wl = ['', '']; viewTurn(0, 1); return out.join();
    }); if (r !== Array(19).fill(true).join()) throw Error('집 돌리기가 다르게 움직임 ' + r); await g.run(1000);
  }]);
  // 손으로 세운 벽에 걸기: 뒷벽에 걸린 것을 끌어서 안쪽 벽에 놓으면 거기 걸린다
  jobs.push(['deco:wall', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(async () => {
      const wait = async n => { const t = now + n / 1000; while (now < t) await new Promise(ok => setTimeout(ok, 20)) } /* 게임 속 시간으로 기다린다. 느린 컴퓨터에서 카메라가 아직 움직이는 중에 누르지 않게 */, ev = (t, x, y) => gl.dispatchEvent(new PointerEvent(t, { pointerId: 11, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: true })), px = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight] };
      const L = H.data(), a = wallArr(''); a[6 * WZ] = a[6 * WZ + 1] = 1; L.p = [[0, 1, 1, 0], [0, 0, 0, 0]]; L.wl = [wallStr(a), '']; L.ow = ['', '']; L.items = [['wallclock', 0, 3.4, 0, 0]]; H.open(L, 1); place(0, 2, 0); startEdit(); deco('hang'); await wait(2500);
      const o = H.items[0]; pickItem(o); window.SHOT = 1; await wait(150); window.SHOT = 0; const q = px(o.x, o.y, o.z), e = px(2.8, 3.2, -1.5); ev('pointerdown', ...q); for (let k = 1; k < 9; k++) { ev('pointermove', lerp(q[0], e[0], k / 8), lerp(q[1], e[1], k / 8)); await wait(60) } ev('pointerup', ...e); const out = [o.w === 'r' && Math.abs(o.x - 2.81) < .1, /^r/.test(H.data().items[0][8])]; endEdit(); H.L.wl = ['', '']; return out.join();
    }); if (r !== 'true,true') throw Error('세운 벽에 걸리지 않음 ' + r); await g.run(1000);
  }]);
  // 계단: 옆으로 샜다가 돌아오지 않는다. 오르는 동안 높이가 줄지 않고, 첫 칸을 지나쳐 나가지 않는다
  jobs.push(['deco:stairs', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => { const L = H.data(); L.p = [[2, 2, 0, 0], [1, 1, 0, 0]]; L.wl = L.ow = ['', '']; L.items = [['stairs', -4, 1, 0, 2], ['stairdn', -4, 0, 0, 2, 1, 1]]; H.open(L) });
    for (const [fl, x, z] of [[0, -4, 2.9], [0, -7.2, 1], [1, -6.5, 0], [1, -4, 2]]) {
      await g.page.evaluate(([f, x, z]) => { H.go(f); place(x, z, 0) }, [fl, x, z]); await g.run(400); await g.page.evaluate(() => { if ($('b-go').hidden) throw Error('계단 단추가 없음'); $('b-go').click() }); let min = 9, y = 0, slip = 0;
      for (let k = 0; k < 18; k++) { const p = await g.page.evaluate(f => H.fl === f ? [P.x, Math.abs(P.y)] : null, fl); if (!p) break; min = Math.min(min, p[0]); if (p[1] < y - .2) slip = 1; y = p[1]; await g.run(100) } await g.run(3000);
      const at = await g.page.evaluate(() => H.fl); if (at === fl || slip || min < Math.min(x, -5.9) - .1) throw Error(`계단을 곧게 오르지 못함 ${[fl, x, z, at, slip, min]}`);
    }
  }]);
  jobs.push(['deco', async g => { await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => startEdit()); await g.run(1000); if (!await g.page.evaluate(() => !!edit)) throw Error('꾸미기가 열리지 않음'); for (let i = 0; i < 9; i++) { await g.page.evaluate(i => $('decotabs').children[i].click(), i); await g.run(300); await poke(g, 8, 200) } }]);
  // 눈사람은 눈 올 때만: 안 보일 때는 단추도 화살표도 없고 눌리지도 않는다. 만드는 중에는 날씨가 저절로 바뀌지 않는다
  jobs.push(['snow:man', async g => {
    const at = async w => { await g.page.evaluate(w => { WX.hold = 1e15; setWeather(w); place(3.5, -5.2, 0) }, w); await g.run(900); return g.page.evaluate(() => { const a = V.man.a; return [V.man.visible, V.acts.filter(q => q === a).length, V.picks.filter(q => q === V.man).length, nearBy?.key === a && !$('b-go').hidden].join() }) }, ON = 'true,1,1,true', OFF = 'false,0,0,false';
    for (const [w, want] of [['sun', OFF], ['snow', ON], ['snow', ON], ['rain', OFF], ['night', OFF], ['snow', ON]]) { const r = await at(w); if (r !== want) throw Error(`날씨 ${w}에 눈사람이 다름: ${r}`) }
    const h = hand(g), roll = async n => { await h.till(() => MINI?.peek?.().at, '눈덩이가 나오지 않음'); for (let i = 0; i < 12 && await g.page.evaluate(() => V.man.n) < n; i++) { const q = await g.page.evaluate(() => MINI.peek().at); if (!q) { await g.run(400); continue } const a = await h.scr(q); await h.line(a, [[1.6, .2, 2.4], [-2.4, .2, 2], [1.6, .2, 1.4]], 30) } await g.run(900) }; await g.page.evaluate(() => $('b-go').click()); await roll(1); await g.page.evaluate(() => $('mini-x').click()); await g.run(1500); const n = await g.page.evaluate(() => V.man.n); if (n !== 1) throw Error('눈사람이 만들어지지 않음: ' + n);
    await g.page.evaluate(() => { WX.hold = 0; WX.len = 1000 }); await g.run(8000); if (await g.page.evaluate(() => weather) !== 'snow') throw Error('만드는 중에 눈이 그침');
    await g.page.evaluate(() => { WX.hold = 1e15; $('b-go').click() }); await roll(2); await roll(3); await g.run(6000); const r = await g.page.evaluate(() => { const n = V.man.n; WX.len = 180000; WX.hold = 1e15; setWeather('sun'); V.man.n = 0; V.man.a.run(); return [n, V.man.n, !!busy] }); if (r.join() !== '3,0,false') throw Error('눈이 그친 뒤에도 눈사람이 작동함: ' + r);
  }]);
  // 특별한 날이 지나면 장식과 함께 단추, 부딪히는 자리, 할 일이 모두 없어진다
  jobs.push(['evt:gone', async g => {
    const day = async d => { await g.page.evaluate(d => { window.seaDate = new Date(d) }, d); await g.run(2500); return g.page.evaluate(() => [V.acts, V.picks.map(o => o.userData.act)].map(l => l.filter(a => a && Object.values(EVT).some(e => e[0] === a.name)).length).join() + ',' + !!BIG.evt) };
    const none = await day('2027-06-20T10:00'), on = await day('2027-05-05T10:00'), off = await day('2027-06-20T10:00'); await g.page.evaluate(() => { delete window.seaDate }); if (none !== '0,0,false' || !on.startsWith('1,1') || off !== '0,0,false') throw Error(`특별한 날 장식이 다름: ${none} / ${on} / ${off}`);
  }]);
  const chunk = (l, n) => l.reduce((a, x, i) => (i % n ? a.at(-1).push(x) : a.push([x]), a), []);
  for (const l of chunk(L.acts, 8)) jobs.push(['acts:' + l.join('·'), async (g, sub) => { for (const k of l) { await g.page.evaluate(k => { const a = V.acts.find(a => a.name === k); if (!a) return; place(a.x, a.z); a.run() }, k); await g.run(1500); await poke(g, 3); if (!await home(g)) throw Error(k + '에서 마을로 돌아오지 못함'); sub(k) } }]);
  for (const l of chunk(L.furn, 10)) jobs.push(['furn:' + l.join('·'), async (g, sub) => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    for (const t of l) { const ok = await g.page.evaluate(t => { if (!H.items.some(o => o.t === t) && FURN[t]) { const L = H.data(); L.items = [...L.items.filter(i => i[0] === 'x'), [t, 2, 0, 0, 0]]; H.open(L) } const o = H.items.find(o => o.t === t); if (!o) return false; HOMEACT[t](o); return true }, t); if (!ok) { sub(t, '가구를 놓지 못함'); continue } await g.run(1800); await poke(g, 3); for (let i = 0; i < 40; i++) { if (await g.page.evaluate(() => { if (mode === 'home' && !busy && $('panel').hidden && !document.body.classList.contains('cover') && !$('wipe').classList.contains('on')) return true; if (mode === 'home' && $('panel').hidden && $('draw').hidden && $('piano').hidden && $('phone').hidden) return false; CHK.out(); return false })) break; await g.run(500) } if (await g.page.evaluate(() => mode) === 'town') { await g.page.evaluate(() => enterHouse()); await g.run(2000) } sub(t) }
  }]);
  // 놀이 시계: 10분, 5분, 3분 남았을 때 어떤 화면에서도 알려 주고, 다 되면 끝나고, 부모님만 이어 준다. 예전 하루 제한은 더 막지 않는다
  jobs.push(['timer', async () => {
    const t = async (l, s, f) => { const g = await fresh({ save: { ...OLD, 'tt-ptime': JSON.stringify({ m: 10, d: '2027-1-4', u: 9999, x: 0 }), ...(l ? { 'tt-ptimer': JSON.stringify({ d: '2027-1-4', m: 20, l, s }) } : {}) } }); try { await f(g, () => g.page.evaluate(() => [$('tmtell').hidden ? '' : $('tmtell').textContent, $('bye').hidden, tmLeft()])) } finally { await g.close() } };
    await t(0, 0, async (g, see) => { await g.run(3000); let r = await see(); if (!r[1] || r[2] !== null && r[2] !== Infinity) throw Error('예전 하루 제한이 아직 막음: ' + r); await g.page.evaluate(() => { openTimer(); document.querySelector('[data-tm="10"]').click(); document.querySelector('[data-tm="go"]').click() }); await g.run(2500); r = await see(); if (!(r[2] > 590 && r[2] < 600) || r[0]) throw Error('10분 시작이 이상함: ' + r); if (!await g.page.evaluate(() => raw('plog')['2027-1-4'] > 9999)) throw Error('논 시간이 적히지 않음'); await g.page.evaluate(() => { window.myHouse = () => 'aunt' }); await g.run(1500); if (!await g.page.evaluate(() => { const a = V.acts.filter(a => a.name === '놀이 시계'), h = HOUSES.aunt; return a.length === 1 && Math.abs(a[0].x - h.x) < 5 && a[0].z > h.z && a[0].z < h.z + 8 })) throw Error('이사한 집 앞으로 시계가 따라가지 않음') });
    for (const [m, s] of [[10, 99], [5, 10], [3, 5]]) await t(m * 60 + 8, s, async (g, see) => { await g.page.evaluate(() => BIG.num[3]()); let r = ''; for (let i = 0; i < 12 && !r; i++) { await g.run(1000); r = (await see())[0] } if (r !== m + '분 남았습니다.') throw Error(m + '분 알림이 없음: ' + r) });
    await t(6, 3, async (g, see) => { for (let i = 0; i < 20 && (await see())[1]; i++) await g.run(1000); if ((await see())[1]) throw Error('시간이 다 됐는데 끝나지 않음'); await g.page.evaluate(() => ptPanel()); if (!await g.page.evaluate(() => !!document.querySelector('[data-pt=t0]'))) throw Error('부모님이 이어 줄 단추가 없음') });
  }]);
  // 별 쓰는 곳(pay.js): 타는 값을 내고, 놀이마다 별이 줄고, 별이 없어도 미션은 된다
  const pays = (n, f) => jobs.push(['pay:' + n, f]), yes = async g => { await g.run(700); if (!await g.page.evaluate(() => { const b = document.querySelector('[data-pay=yes]'); b?.click(); return !!b })) throw Error('값을 묻지 않음'); await g.run(2200) }, act = (g, n) => g.page.evaluate(n => { stars(100 - S.stars); const a = V.acts.find(a => a.name === n); place(a.x, a.z); a.run() }, n), left = async (g, n) => { const s = await g.page.evaluate(() => S.stars); if (s !== n) throw Error(`남은 별이 ${n}개가 아님: ${s}`) };
  pays('ride', async g => { const down = async () => { for (let i = 0; i < 40 && await g.page.evaluate(() => { if (!busy) dismount(); return !!P.ride || !!busy }); i++) await g.run(700) }; const hide = on => g.page.evaluate(on => { for (const s of V.stars) s.visible = !on, s.userData.x0 ??= s.position.x, s.position.x = s.userData.x0 + (on ? 900 : 0) }, on); await hide(true); // 타는 동안 길의 별을 주우면 셈이 달라지므로 치워 둔다
    for (const [k, n] of [['car', 2], ['truck', 3], ['plane', 5]]) { await g.page.evaluate(k => { stars(50 - S.stars); mount(window.o1 = V.rides.find(r => r.kind === k && r !== V.mine)) }, k); await yes(g); await left(g, 50 - n); if (await g.page.evaluate(() => P.ride !== o1)) throw Error(k + '에 타지 못함'); await down(); await g.page.evaluate(() => mount(o1)); await left(g, 50 - n); if (await g.page.evaluate(() => P.ride !== o1)) throw Error('금방 다시 탈 때 공짜가 아님'); await down() }
    await hide(false); await g.page.evaluate(() => { stars(-S.stars); mount(V.rides.find(r => r.kind === 'dino')) }); await g.run(500); if (await g.page.evaluate(() => P.ride || document.querySelector('[data-pay=yes]') || !document.querySelector('[data-pay=star]'))) throw Error('별이 없을 때 별 줍기를 권하지 않음'); await g.page.evaluate(() => document.querySelector('[data-pay=star]').click()); for (let i = 0; i < 60 && !await g.page.evaluate(() => S.stars); i++) await g.run(1000); if (!await g.page.evaluate(() => S.stars)) throw Error('별을 주우러 가지 못함');
  });
  for (const k of ['fire', 'amb']) pays('free-' + k, async g => { await g.page.evaluate(k => { stars(-S.stars); startMission(k) }, k); await g.run(1200); for (let i = 0; i < 70; i++) { if (await g.page.evaluate(() => !!document.querySelector('.payask') && !$('panel').hidden)) throw Error('미션인데 별을 내라고 함'); if (!await g.page.evaluate(() => CHK.step())) break; await g.run(700) } if (await g.page.evaluate(() => M.cur)) throw Error('별이 없으면 미션이 끝나지 않음') });
  pays('bus', async g => { await g.page.evaluate(() => { stars(10 - S.stars); openBus() }); await g.run(600); await g.page.evaluate(() => document.querySelector('[data-stop]').click()); await g.run(42000); await left(g, 8); if (await g.page.evaluate(() => mode) !== 'town') throw Error('버스에서 내리지 못함') });
  for (const k of ['흔들흔들 자동차', '흔들흔들 공룡', '흔들흔들 배']) pays(k, async g => { await g.page.evaluate(k => goTown({ 공: 'dino', 배: 'sun' }[k[5]] || 'park'), k); await g.run(2500); await act(g, k); await yes(g); await left(g, 99); await g.run(20000); if (await g.page.evaluate(() => mode) !== 'town') throw Error('놀이차에서 내리지 못함') });
  pays('snack', async g => { await g.page.evaluate(() => goTown('candy')); await g.run(2500); await act(g, '간식 수레'); await g.run(500); await g.page.evaluate(() => document.querySelector('[data-snk]').click()); await yes(g); await g.run(5000); await left(g, 98); if (await g.page.evaluate(() => !!busy)) throw Error('다 먹지 못함') });
  pays('firework', async g => { await g.page.evaluate(() => goTown('park')); await g.run(2500); await act(g, '불꽃놀이'); await yes(g); await g.run(2000); for (let i = 0; i < 12; i++) { await g.page.evaluate(() => MINI?.down?.()); await g.run(900) } await g.run(12000); await left(g, 90); if (await g.page.evaluate(() => mode) !== 'town') throw Error('불꽃놀이가 끝나지 않음') });
  pays('gacha', async g => { const r = await g.page.evaluate(() => { const had = {}; for (const s in FIG) had[s] = FIG[s].length; return had }); if (Object.values(r).some(n => n !== 8)) throw Error('장난감 수가 다름: ' + JSON.stringify(r)); for (const s in r) { await g.page.evaluate(s => openGacha(s), s); await g.run(1500); await poke(g, 30); if (!await home(g)) throw Error('마을로 돌아오지 못함') } });
  pays('tree', async g => { await g.page.evaluate(() => { stars(230 - S.stars); S.pay.tree = 0; openTree() }); await g.run(1500); let pressed = false; for (let i = 0; i < 90 && await g.page.evaluate(() => S.pay.tree < 222); i++) { await g.page.evaluate(() => { if (pid !== null) return gl.dispatchEvent(new PointerEvent('pointerup', { clientX: 590, clientY: 400, pointerId: 1, bubbles: true, isPrimary: true, button: 0 })); gl.dispatchEvent(new PointerEvent('pointerdown', { clientX: 590, clientY: 400, pointerId: 1, bubbles: true, isPrimary: true, button: 0 })) }); await g.run((pressed = !pressed) ? 3000 : 60) } const [t, s] = await g.page.evaluate(() => [S.pay.tree, S.stars]); if (t < 220 || t + s !== 230) throw Error(`별나무: 준 별 ${t}, 남은 별 ${s}`) });
  jobs.push(['shapes', async g => { const e = await g.page.evaluate(() => { const bad = []; for (const k in FURN) try { makeFurn(k, FCOL[0]) } catch (e) { bad.push('가구 ' + k + ': ' + e.message) } for (const s in SLOTS) for (const k in SLOTS[s][1]) try { makeKid({ ...WEAR0, [s]: k }, 0) } catch (e) { bad.push('옷 ' + s + ':' + k + ': ' + e.message) } return bad }); if (e.length) throw Error(e.join(' | ')) }]);

  // 종류마다 정말 되는지: 모든 가구에 종류가 있고, 침대에는 눕고 의자와 깔개에는 앉고, 가족도 쓴다
  const K = await g0.page.evaluate(() => { const ks = Object.keys(FURN).filter(k => !FURN[k][3]), no = ks.filter(k => !prop(k).k || !HOMEACT[k]), use = k => ks.filter(t => prop(t).k === k); return { no, lazy: [...use('bed'), ...use('seat'), ...use('rug')].filter(t => !LFU[t] && !prop(t).own), all: [...use('bed').map(t => [t, 'sleep']), ...[...use('seat'), ...use('rug')].map(t => [t, 'sit'])], table: use('table') } });
  for (const l of chunk(K.all, 9)) jobs.push(['kinds:' + l.map(q => q[0]).join('·'), async g => {
    if (K.no.length) throw Error('종류나 하는 일이 없는 가구(props.js): ' + K.no); if (K.lazy.length) throw Error('가족이 쓰지 못하는 가구: ' + K.lazy); await g.page.evaluate(() => enterHouse()); await g.run(2000);
    for (const [t, pose] of l) { const r = await g.page.evaluate(t => { const L = H.data(); L.items = [[t, 2, 0, 0, 0]]; H.open(L); const o = H.items.find(o => o.t === t); HOMEACT[t](o); if (!$('panel').hidden) document.querySelectorAll('#pbody [data-fp]')[1]?.click(); return [kid.pose, kid.g.parent === o.m] }, t); if (r[0] !== pose || !r[1]) throw Error(`${t}: 자세가 ${pose}가 아님 (${r})`); await g.run(7000); if (await g.page.evaluate(() => kid.g.parent !== H.sc || !!busy)) throw Error(t + '에서 일어나지 못함') }
  }]);

  // 마을마다 다른 나무를 흔들면 그 마을 재료가 떨어지고, 그 마을 곤충이 산다 (곤충은 경계를 몇 걸음 넘어 다니므로 태어난 자리로 본다)
  for (const k of ['rain', 'sun', 'dino', 'park', 'candy']) jobs.push(['woods:' + k, async g => {
    await g.page.evaluate(k => goTown(k), k); await g.run(2600); const f = await g.page.evaluate(k => { const own = Object.keys(WMAT).find(f => WMAT[f][3] === k && f !== 'coco'), t = [...WOOD, ...V.trees].find(t => t.f === own && townAt(t.x, t.z) === k); if (!t) return ''; const [x, z] = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [t.x + Math.sin(i * .785) * 2.6, t.z + Math.cos(i * .785) * 2.6]).find(([x, z]) => openAt(x, z)) || [t.x, t.z + 2.6]; S.nt.it = {}; place(x, z, 0); window.TT = t; return own }, k); if (!f) throw Error('이 마을에만 있는 나무가 없음'); await g.run(1200);
    for (let i = 0; i < 2; i++) { // 게이지: 가만히 있으면 내려가고, 톡톡 누르면 차서 떨어진다. 떨어진 것은 지나가면 주워진다
      await g.page.evaluate(() => { shStart(TT); shTap(); shTap(); shTap() }); await g.run(300); const a = await g.page.evaluate(() => SH.g); await g.run(1500); const b = await g.page.evaluate(() => SH.g); if (!(a > .2 && b < a)) throw Error(`게이지가 이상함 ${a} ${b}`);
      await g.page.evaluate(() => { for (let n = 0; n < 40 && SH.t; n++) shTap() }); await g.run(2600); if (!await g.page.evaluate(() => NT.drops.length)) throw Error('열매가 떨어지지 않음');
      for (let j = 0; j < 12 && await g.page.evaluate(() => { const d = NT.drops.find(d => d.a >= 1); if (d && !busy) { P.x = d.x; P.z = d.z } return !!NT.drops.length }); j++) await g.run(600) } // 위로 지나가면 주워진다
    // 곤충은 태어난 자리(hx, hz)로 따진다. 마을 경계 옆에서 태어난 옆 마을 곤충이 몇 걸음 넘어오는 것은 괜찮다
    const r = await g.page.evaluate(f => [S.nt.it[f], TT.fr, NT.bugs.filter(b => !bugIn(b.i, townAt(b.hx, b.hz)) && !(Math.hypot(b.hx - TT.x, b.hz - TT.z) < 8 && bugIn(b.i, townAt(TT.x, TT.z)))).map(b => BUGS[b.i][0])], f); if (r[0] !== 2 || r[1] !== 0) throw Error(`재료를 얻지 못함: ${f} ${r}`); if (r[2].length) throw Error('다른 마을 곤충이 나옴: ' + r[2]); await back(g);
  }]);
  // 재료 안내: 모든 재료에 어디서 나는지가 적혀 있고, 적힌 마을에 정말 갈 자리가 있고, 모자란 재료를 누르면 데려다준다
  jobs.push(['where:all', async g => {
    const miss = await g.page.evaluate(() => Object.keys(GIT).filter(k => !FROM[k] || !whereOf(k).length)); if (miss.length) throw Error('어디서 나는지 적지 않은 재료(where.js의 FROM): ' + miss);
    for (const t of ['main', 'rain', 'sun', 'dino', 'park', 'candy']) {
      await g.page.evaluate(t => goTown(t), t); await g.run(3400); const bad = await g.page.evaluate(t => Object.keys(GIT).filter(k => whereOf(k).some(s => s.t === t && !['boat', 'dive'].includes(s.w) && (q => !q || townAt(...q) !== t)(whereAt(s)))), t); if (bad.length) throw Error(`${t}: 갈 자리가 없는 재료 ${bad}`) }
    await back(g);
  }]);
  jobs.push(['where:go', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(() => { S.nt.it = {}; const c = GCRAFT.find(c => c[0][0] === 'f' && c[1].lemon); craftAsk(c[0].slice(2)); const b = $('pbody').querySelector('[data-gwhere=lemon]'); if (!b.querySelector('.tw')) return '마을 그림이 없음'; b.click(); if (!$('pbody').querySelector('[data-wh]')) return '안내가 나오지 않음'; $('pbody').querySelector('[data-whb]').click(); if (!$('pbody').querySelector('[data-gwhere=lemon]')) return '뒤로 가지 않음'; $('pbody').querySelector('[data-gwhere=lemon]').click(); $('pbody').querySelector('[data-wh]').click(); return '' }); if (r) throw Error(r);
    await g.run(4200); const q = await g.page.evaluate(() => { const a = NT.go; return [wdTown(), a && [...WOOD, ...V.trees].find(t => t.x === a[0] && t.z === a[1])?.f, $('chip').hidden] }); if (q[0] !== 'sun' || q[1] !== 'lemon' || q[2]) throw Error('데려다주지 않음 ' + q);
    await g.page.evaluate(() => place(NT.go[0] + 2, NT.go[1] + 2, 0)); await g.run(600); if (await g.page.evaluate(() => !!NT.go)) throw Error('도착해도 화살표가 끝나지 않음'); await back(g);
  }]);
  // 그림자를 눌러 재료를 보고 뚝딱 만들어 놓기, 색 고르기, 별가게에서 사기
  jobs.push(['make:craft', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(() => { const bad = GCRAFT.filter(c => Object.keys(c[1]).some(k => !GIT[k])).map(c => c[0]); startEdit(); document.querySelector('[data-sh=seat]').click(); const q = document.querySelector('#decolist [data-lk=cloudsofa]'); if (!q) return '그림자가 없음'; q.click(); if ($('pbody').querySelector('[data-gmk]')) return '재료가 없는데 만들 수 있음'; closePanel(true); for (const k in COST.cloudsofa) S.nt.it[k] = COST.cloudsofa[k] + (k === 'pearl'); q.click(); $('pbody').querySelector('[data-gmk]').click(); return bad.length ? '모르는 재료: ' + bad : '' });
    if (r) throw Error(r); await g.run(2500); const h = hand(g); for (let i = 0; i < 40 && !await g.page.evaluate(() => MINI?.peek?.().done); i++) { const l = await g.page.evaluate(() => MINI?.how?.() || null); if (l) await h.line(await h.scr(l[0]), l.slice(1), 40); await g.run(300) } await g.run(7000);
    const e = await g.page.evaluate(() => [has('f:cloudsofa'), S.nt.it.cotton, S.nt.it.pearl, !!MINI]); if (!e[0] || e[1] !== 0 || e[2] !== 1 || e[3]) throw Error('뚝딱 결과가 다름 ' + e);
  }], ['make:color', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); const r = await g.page.evaluate(() => { startEdit(); const out = []; for (const t of Object.keys(FURN).filter(k => !FURN[k][3] && canColor(k))) { const hex = c => { const a = new Set(); makeFurn(t, FCOL[c]).traverse(m => m.isMesh && a.add(m.material.uuid)); return [...a].sort().join() }; if (hex(firstCol(t)) === hex(firstCol(t) === 15 ? 12 : 15)) out.push(t) } putNew('appleseat', 2); document.querySelector('#swatch [data-sw="14"]').click(); const c = H.data().items.find(i => i[0] === 'appleseat')[4]; document.querySelector('#swatch .own').click(); const d = H.data().items.find(i => i[0] === 'appleseat')[4]; endEdit(); return [out, c, d] });
    if (r[0].length) throw Error('색이 안 바뀌는 가구: ' + r[0]); if (r[1] !== 14 || r[2] > 7) throw Error('고른 색이 저장되지 않음 ' + r);
  }], ['make:parts', async g => { // 두 곳의 색을 따로: 둘째를 바꿔도 첫째는 그대로, 처음 색이면 전과 똑같은 모양. 바닥과 문 색도 저장하고 다시 읽는다
    await g.page.evaluate(() => enterHouse()); await g.run(2000); const r = await g.page.evaluate(() => {
      const bad = [], cols = (t, c, c2) => { const a = new Set(); furnOf(t, c, c2).traverse(m => m.isMesh && !m.material.map && a.add(m.material.color.getHexString())); return a }; for (const t of Object.keys(FURN).filter(k => !FURN[k][3] && canColor(k))) { if (!part2(t)) { if (prop(t).k === 'bed') bad.push('이불과 틀을 따로 칠하지 못하는 침대 ' + t); continue } const a = cols(t, 12, 16), b = cols(t, 12, 0), c = FCOL[15].slice(1); if (!a.has(c)) bad.push('둘째 색이 안 바뀜 ' + t); if (b.has('0b1a2c') || b.has('1c2b0d') || a.has('0b1a2c') || a.has('1c2b0d')) bad.push('임시 색이 남음 ' + t); if (prop(t).c3) { const d = cols(t, 12, 1816), e = FCOL[17].slice(1); if (!d.has(e) || !d.has(c) || a.has(e)) bad.push('셋째 색이 안 바뀜 ' + t) } if (!ownCol(t) && b.has(FCOL[12].slice(1)) && !a.has(FCOL[12].slice(1))) bad.push('첫째 색이 사라짐 ' + t) }
      if (FINFO.length !== FLOORS.length || FINFO.some(f => !FSHELF[f[1]])) bad.push('바닥 이름(floors.js의 FINFO)이 모자람'); const ft = FLOORS.map((_, i) => i), L0 = H.data(); startEdit(); putNew('bed', 1); document.querySelector('#swatch [data-sp="1"]').click(); document.querySelector('#swatch [data-sw="5"]').click(); $('i-copy').click(); $('i-del').click(); const s = H.data().st[0]; if (s[0] !== 'bed' || s[1] !== 1 || s[4] !== 6) bad.push('창고에 둘째 색이 안 남음 ' + s);
      const w = wallArr(''); w[18] = w[19] = 2; w[20] = 1; const q = normL({ ...H.data(), wl: [wallStr(w), ''], dc: ['0i60j00k5zzz', ''], df: ['0i30j70k5', ''], ft: [[...'Z라.힣'].join(''), ''] }), again = normL(JSON.parse(JSON.stringify(q))); if (q.dc[0] !== '0i6') bad.push('문 색 ' + q.dc[0]); if (q.df[0] !== '0i30j7') bad.push('문틀 색 ' + q.df[0]); if (q.ft[0] !== (FLOORS.length > 65 ? 'Z라' : 'Z')) bad.push('바닥 칸 ' + q.ft[0]); if (JSON.stringify(q) !== JSON.stringify(again)) bad.push('다시 읽으면 달라짐'); if (!q.items.some(i => i[0] === 'bed' && i[7] === 6)) bad.push('침대 색이 저장되지 않음'); for (const i of ft) floorTex(FLOORS[i]); H.open(L0); endEdit(); return bad });
    if (r.length) throw Error(r.join(' | '));
  }], ['make:shop', async g => { const r = await g.page.evaluate(() => { S.own = S.own.filter(k => k !== 'f:moonseat' && k !== 'f:throne'); S.stars = 95; openShop(); const i = SHOP.findIndex(s => s[0] === 'f:moonseat'); askBuy(i); $('pbody').querySelector('[data-yes]').click(); const a = [S.stars, has('f:moonseat'), locked('f:moonseat')]; askBuy(SHOP.findIndex(s => s[0] === 'f:throne')); a.push(!!$('pbody').querySelector('[data-yes]')); closePanel(true); return a }); if (r.join() !== '5,true,false,false') throw Error('별가게 결과가 다름 ' + r) }]);

  // 꽃동산 액자: 아준이네 집에만 하나 있고, 꾸미기 전에는 기록에 적지 않고, 방을 치우거나 되돌려도 없어지지 않고, 문제를 풀어야 꽃동산에 간다
  jobs.push(['make:frame', async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000);
    const r = await g.page.evaluate(() => {
      { const L = H.data(); L.items = L.items.filter(i => i[0] !== GFRAME); H.open(L) } const n = () => H.all.filter(o => o.t === GFRAME).length, d = () => H.data().items.filter(i => i[0] === GFRAME), out = [n(), d().length]; H.save(); out.push(d().length); startEdit(); out.push(d().length);
      const o = H.all.find(o => o.t === GFRAME); pickTest(o); function pickTest(o) { const p = o.g.position.clone().project(cam); out.push(Math.abs(p.x) < 1.5) }
      deco('room'); putNew('chair', 1); out.push(d().length); const L = H.data(); L.p = [[0, 1, 1, 0], [0, 1, 1, 0]]; L.items = [[GFRAME, 3, 3.4, 0, 0, 1, 1], [GFRAME, 0, 3.4, 0, 0], ['bed', 3, 0, 0, 1]]; H.open(L); out.push(n(), H.all.find(o => o.t === GFRAME).fl);
      document.getElementById('e-undo').click(); out.push(n()); endEdit(); openMenu(); out.push(!!$('pbody').querySelector('[data-menu=pu]')); closePanel(true); out.push(homeLoad().items.length > 0); HOMEACT[GFRAME](); out.push(!!$('gbq'));
      $('gbq').value = '1'; $('pbody').querySelector('[data-pu=go]').click(); out.push(mode); const [a, b] = $('pbody').textContent.match(/(\d+) × (\d+)/).slice(1); $('gbq').value = a * b; $('pbody').querySelector('[data-pu=go]').click(); return out });
    if (r.join() !== '1,0,0,0,true,1,1,1,1,false,true,true,home') throw Error('액자가 다르게 움직임 ' + r); await g.run(3000);
    if (!await g.page.evaluate(() => mode === 'town' && onPu())) throw Error('꽃동산에 가지 못함'); await g.page.evaluate(() => $('b-out').click()); await g.run(2000);
    const k = Object.keys(await g.page.evaluate(() => HOUSES))[0]; await g.page.evaluate(k => enterHouse(k), k); await g.run(2000); if (await g.page.evaluate(() => H.all.some(o => o.t === GFRAME))) throw Error('다른 집에도 액자가 있음');
  }]);

  // 잡은 물고기로 요리해도 도감의 수는 그대로이고, 간식을 먹으면 가족이 식탁에 모여 앉았다가 의자와 자리가 제대로 돌아온다
  // 만든 것을 마을에 놓고, 종류마다 하나씩 써 보고, 옮기고 치운다. 길과 문 앞에는 놓이지 않는다
  for (const t of ['main', 'rain', 'sun']) jobs.push(['put:' + t, async g => {
    if (t !== 'main') { await g.page.evaluate(k => goTown(k), t); await g.run(4000) }
    const l = ['swing', 'parkbench', 'lamppost', 'flowerbox', 'picnic', 'windmill'].slice(...{ main: [0, 2], rain: [2, 4], sun: [4, 6] }[t]), put = k => g.page.evaluate(k => { closePanel(true); if (P.ride) dismount(); putStart(k); const h = PUT.hold; if (!h) return '들지 못함'; const d = Math.max(.6, FURN[k][1]) + 1.35, X = P.x, Z = P.z; for (let r = 3; r < 46; r += 1.5) for (let i = 0; i < 20; i++) { const x = X + r * Math.cos(i * .314), z = Z + r * Math.sin(i * .314); if (!PUT.why(k, 1, x, z, 0)) { P.x = x; P.z = z - d; P.h = h.d = 0; kid.g.position.set(P.x, 0, P.z); return '' } } return '놓을 자리가 없음' }, k);
    if (t === 'main') { const r = await g.page.evaluate(() => [[-14, -18.5], [0, 12]].map(([x, z]) => PUT.why('swing', 1, x, z, 0))); if (r.some(q => !q)) throw Error('문 앞이나 광장에 놓임: ' + r) }
    for (const k of l) {
      const w = await put(k); if (w) throw Error(k + ': ' + w); await g.run(700); await g.page.evaluate(() => $('putbar').querySelector('[data-pu=ok]').click()); await g.run(1500); const id = await g.page.evaluate(k => Object.keys(PUT.all()).find(i => PUT.all()[i].p === k && PUT.live[i]), k); if (!id) throw Error(k + ': 놓이지 않음');
      await g.page.evaluate(i => { const o = PUT.live[i]; P.x = o.a.x; P.z = o.a.z; P.tx = null; kid.g.position.set(P.x, 0, P.z); o.a.run() }, id); await g.run(900); const sat = await g.page.evaluate(() => !!PUT.sit); if (sat !== ['swing', 'parkbench'].includes(k)) throw Error(k + ': 쓰는 모습이 다름'); if (k === 'flowerbox') { const h = hand(g); await h.till(() => !!MINI?.how?.(), '물 주기가 안 열림'); for (let i = 0; i < 20 && await g.page.evaluate(() => !!MINI && !MINI.won); i++) { await h.line(await h.scr([3.1, 1.35, 1]), []); await g.run(700) } await h.till(() => !MINI && mode === 'town', '물을 준 뒤에 마을로 돌아오지 않음'); await g.run(600) } for (let i = 0; i < 6; i++) { await g.page.evaluate(() => { if (PUT.sit?.o.sway) $('b-go').click() }); await g.run(350) } if (k === 'swing' && await g.page.evaluate(() => PUT.sit.a < .8)) throw Error('밀어도 그네가 높이 오르지 않음'); await g.page.evaluate(() => { closePanel(true); P.tx = P.x + 3; P.tz = P.z + 3 }); await g.run(3500); if (await g.page.evaluate(() => !!PUT.sit || kid.g.parent !== V.sc || kid.pose === 'sit')) throw Error(k + ': 일어나지 못함');
      await g.page.evaluate(([k, i]) => { closePanel(true); if (P.ride) dismount(); putStart(k, i); $('putbar').querySelector('[data-pu=box]').click() }, [k, id]); await g.run(600); if (await g.page.evaluate(i => PUT.all()[i] || PUT.live[i], id)) throw Error(k + ': 치워지지 않음');
    }
  }]);
  jobs.push(['put:moved', async g => { // 길과 건물을 다시 놓은 자리에 걸린 것은 가까운 잔디밭으로 비켜 선다. 내 것은 기록도 바뀌고, 남의 것은 보이는 자리만 바뀐다
    const at = { kpmovedaa: ['me', 9, -24], kpmovedbb: ['me', 0, 31], kpmovedcc: ['you', 16.5, -3], kpmoveddd: ['you', -11, 31], kpmovedee: ['me', -33, 30] };
    await g.page.evaluate(at => { window.uid0 = N.uid; N.uid = 'me'; place(2, 14, 0); putIn(Object.fromEntries(Object.entries(at).map(([k, [o, x, z]], i) => [k, { o, h: '', t: i + 1, d: JSON.stringify({ p: 'parkbench', x, z, r: 0, c: 0, s: 1, b: 0 }) }]))) }, at); await g.run(5000);
    const r = await g.page.evaluate(() => { const o = Object.fromEntries(Object.entries(PUT.all()).map(([k, c]) => [k, [c.x, c.z, PUT.live[k]?.x, PUT.live[k]?.z, PUT.live[k] ? PUT.why('parkbench', 1, PUT.live[k].x, PUT.live[k].z, 0, k) : '없음']])); N.uid = window.uid0; putIn({}); return o });
    for (const k in at) { const [o, x, z] = at[k], q = r[k], stay = k === 'kpmovedee'; if (!q || q[2] === undefined) throw Error(k + ' 사라짐 ' + q); const far = Math.hypot(q[2] - x, q[3] - z); if (stay ? far : q[4] || !far || far > 20) throw Error(k + ' 비켜 선 자리가 이상함 ' + q); if ((Math.hypot(q[0] - x, q[1] - z) > 0) !== (o === 'me' && !stay)) throw Error(k + ' 기록이 다름 ' + q) }
  }]);
  jobs.push(['walk:mart', async g => { // 마트 앞에 서 있는 엄마가 다음 갈 곳으로 지금 자리를 고르면 게임이 멈췄다
    const r = await g.page.evaluate(() => { const [x, z] = WALK.s3, f = { id: 3, old: 1, house: '', px: x, pz: z, off: [0, 0] }; for (let i = 0; i < 400; i++) { f.px = x; f.pz = z; f.node = 's3'; f.way = []; f.rest = 0; f.pw = now; palWalk(f, .1) } return f.way.length }); if (!r) throw Error('마트 앞에서 갈 곳을 고르지 못함');
  }]);
  jobs.push(['put:park', async g => { // 매표소와 한 덩어리로 묶인 놀이공원 길에도 놓이지 않는다
    await g.page.evaluate(() => place(-178, 40, 0)); await g.run(300); await g.page.evaluate(() => place(8, 46, 0)); await g.run(300); // 갔다가 멀어져서 꺼진 다음 다시 간다
    const r = await g.page.evaluate(() => { PUT.why('lamppost', 1, 8, 43, 0); place(-178, 40, 0); return [[-178, 0], [-178, -12], [-190, -3.4], [-178, 5]].map(([x, z]) => PUT.why('lamppost', 1, x, z, 0)) }); if (r.some(q => q !== 'road')) throw Error('놀이공원 길에 놓임: ' + r);
  }]);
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
    await g.page.evaluate(() => { for (const n of [3, 4]) metB({ n }); resSync(); enterHouse() }); await g.run(2000); await g.page.evaluate(() => { H.open(LAYOUT0); H.fl = 0; startEdit(); for (const t of ['kcorner', 'kdraw', 'koven', 'kcup', 'khood', 'ktools']) { const i = S.own.indexOf('f:' + t); if (i >= 0) S.own.splice(i, 1) } for (const o of H.items.filter(o => prop(o.t).fit)) H.del(o); document.querySelector('[data-sh=cook]').click() }); await g.run(800);
    const k0 = await g.page.evaluate(() => { const r = [!!document.querySelector('[data-ks=i]'), !!document.querySelector('[data-ks=u]')]; document.querySelector('[data-ks=i]').click(); r.push(H.items.filter(o => prop(o.t).fit).map(o => o.t).sort().join()); document.querySelector('.kset[data-lk=kcorner]').click(); r.push(!!document.querySelector('#pbody .need')); closePanel(true); $('e-undo').click(); return r }); if (k0.join('/') !== 'true/false/kcount,kcount,ksink,kstove/true') throw Error('처음 주방이 다름 ' + k0);
    await g.page.evaluate(() => { for (const t of ['kcorner', 'kdraw', 'koven', 'kcup', 'khood', 'ktools']) if (locked('f:' + t)) S.own.push('f:' + t); document.querySelector('[data-sh=cook]').click() }); await g.run(500);
    const has0 = await g.page.evaluate(() => { const n = {}; for (const o of H.all) if (!prop(o.t).fit) n[o.t] = (n[o.t] || 0) + 1; return n });
    for (const [k, n, c] of [['u', 8, 2], ['l', 6, 1], ['i', 4, 0]]) {
      await g.page.evaluate(k => document.querySelector(`[data-ks=${k}]`).click(), k); await g.run(1200);
      const r = await g.page.evaluate(has0 => { const l = H.items.filter(o => prop(o.t).fit), lost = Object.keys(has0).filter(t => H.all.filter(o => o.t === t).length + H.L.st.filter(q => q[0] === t).reduce((a, q) => a + q[3], 0) < has0[t]); return [l.length, l.filter(o => o.t === 'kcorner').length, kitMates(l[0]).length, lost.join()] }, has0);
      if (r[0] !== n || r[1] !== c || r[2] !== n || r[3]) throw Error(`${k} 주방이 다름(조각, 모서리, 이어진 조각, 없어진 가구): ${r}`);
    }
    const s = await g.page.evaluate(() => { document.querySelector('[data-ks=u]').click(); const bad = []; for (const t of ['kstove', 'kdraw', 'ksink', 'koven']) { const o = H.items.find(o => o.t === t), was = [o.x, o.z, Math.sin(o.r), Math.cos(o.r)]; o.x += .45; o.z += .4; o.r = 0; kitSnap(o, []); if ([o.x, o.z, Math.sin(o.r), Math.cos(o.r)].some((v, i) => Math.abs(v - was[i]) > .03)) bad.push(t + ' ' + was.map(v => v.toFixed(2)) + ' -> ' + [o.x, o.z, o.r].map(v => v.toFixed(2))) } return bad.join(' | ') }); if (s) throw Error('조각이 제자리에 붙지 않음 ' + s);
const u = await g.page.evaluate(() => { $('e-undo').click(); return H.items.filter(o => prop(o.t).fit).length }); if (u !== 4) throw Error('되돌리기가 안 됨 ' + u); await g.page.evaluate(() => { kitSet('u'); endEdit() }); await g.run(1500);
    // 가족도 새 가스레인지 앞에서 밥을 차리고 부른다
    await g.page.clock.setSystemTime(new Date('2027-01-04T18:00:00+09:00')); await g.page.evaluate(() => { S.food.meal = 0 }); let near = 9; for (let i = 0; i < 70 && near > 2.6; i++) { await g.run(500); near = await g.page.evaluate(() => { const o = H.items.find(o => o.t === 'kstove'); return Math.min(...Object.values(FR).filter(f => f.old && f.k.g.parent === H.sc).map(f => Math.hypot(f.k.g.position.x - o.x, f.k.g.position.z - o.z))) }) } if (near > 2.6) throw Error('밥때가 됐는데 아무도 새 가스레인지에 가지 않음 ' + near);
  }]);
  // 요리: 손가락 안내(m.how)를 그대로 따라 하면 모든 요리가 끝까지 되고, 중간에 나가도 괜찮다
  const C9 = await g0.page.evaluate(() => Object.keys(COOK));
  for (const [n, l] of chunk(C9, 3).entries()) jobs.push(['cook:' + l.join('·'), async g => {
    await g.page.evaluate(() => enterHouse()); await g.run(2000); const shape = ['u', 'l', 'i', ''][n % 4]; if (shape) { await g.page.evaluate(k => { for (const t of ['kcorner', 'kdraw', 'koven']) if (locked('f:' + t)) S.own.push('f:' + t); H.open({ ...LAYOUT0, items: [] }); H.fl = 0; startEdit(); if (!kitSet(k)) throw Error(k + ' 주방을 놓지 못함 ' + mode); endEdit() }, shape); await g.run(1500) }
    const pt = (t, p) => g.page.evaluate(([t, p]) => gl.dispatchEvent(new PointerEvent(t, { clientX: p[0], clientY: p[1], pointerId: 5, isPrimary: true, buttons: t === 'pointerup' ? 0 : 1 })), [t, p]);
    for (const r of l) {
      await g.page.evaluate(r => { window.DONE = 0; openKitchen(r, () => window.DONE = 1) }, r); await g.run(1500); const sh = await g.page.evaluate(() => MINI.peek().shape); if (shape && sh !== shape) throw Error('집과 주방 모양이 다름 ' + sh); let ok = 0, last = '';
      for (let i = 0; i < 200; i++) {
        await g.run(400); const q = await g.page.evaluate(() => { if (!MINI) return window.DONE ? 'done' : null; const h = MINI.how(); last = MINI.peek().ph; return { ph: last, h: h && h.map(p => { const v = new THREE.Vector3(...p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }) }; var last }); if (q === 'done') { ok = 1; break } if (!q?.h) continue; last = q.ph;
        if (q.h.some(p => p[0] < 0 || p[1] < 0 || p[0] > 1180 || p[1] > 820)) throw Error(`${r} ${q.ph}: 눌러야 할 곳이 화면 밖`); await pt('pointerdown', q.h[0]); await g.run(60); for (let a = 1; a < q.h.length; a++) for (let k = 1; k <= 5; k++) { const [u, v] = [q.h[a - 1], q.h[a]]; await pt('pointermove', [u[0] + (v[0] - u[0]) * k / 5, u[1] + (v[1] - u[1]) * k / 5]); await g.run(48) } if (q.ph === 'milk') await g.run(2200); await pt('pointerup', q.h.at(-1));
      } if (!ok) throw Error(`${r}: ${last}에서 끝나지 않음`); await g.run(800);
    }
    await g.page.evaluate(r => { window.DONE = 0; openKitchen(r, () => window.DONE = 1) }, l[0]); await g.run(5000); await g.page.evaluate(() => $('mini-x').click()); await g.run(1500); if (await g.page.evaluate(() => !!MINI || window.DONE || !kid.g.visible || kid.g.parent !== H.sc)) throw Error('중간에 나오면 이상함');
  }]);

  // 아이가 하는 그대로: 냉장고, 부엌, 새 주방, 가방에서 들어가 요리를 고르고 재료를 눌러 꺼내면, 고르는 화면이 정말 사라지고 요리가 손에 닿아야 한다(1.86.0에서는 openKitchen을 바로 불러 검사해서 냉장고 화면이 덮고 있는 것을 몰랐다)
  jobs.push(['kitchen:way', async g => {
    await g.page.setViewportSize({ width: 874, height: 402 }); await g.page.evaluate(() => { for (const k in FOOD) S.food[k] = 30; enterHouse() }); await g.run(2500);
    await g.page.evaluate(() => { const L = H.data(); L.items = [['fridge', -4, -2, 0, 0], ['stove', -1, -2, 0, 0], ['kcount', 2, -2, 0, 0], ['kstove', 4, -2, 0, 0], ['table', 0, 3, 0, 0]]; H.open(L); S.food.meal = 0 }); await g.page.clock.setSystemTime(new Date('2027-01-04T18:00:00+09:00')); await g.run(800); // 밥때라 가족도 같이 요리하고 부른다
    const tap = async q => { const r = await g.page.evaluate(q => { const b = document.querySelector(q); if (!b) return '없음'; b.scrollIntoView({ block: 'center' }); const c = b.getBoundingClientRect(), t = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); if (!b.contains(t)) return '가려짐 ' + (t?.id || t?.className); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); return '' }, q); if (r) throw Error(`${q} 단추를 누를 수 없음: ${r}`); await g.run(700) };
    const all = await g.page.evaluate(() => Object.keys(COOK)), ways = ['fridge', 'stove', 'kcount', 'kstove', 'bag'];
    for (const [i, r] of all.entries()) {
      const w = ways[i % ways.length], at = `${w}에서 ${r}`;
      if (w === 'bag') await g.page.evaluate(r => openCook(0, RECIPE[r][1][0]), r); else await g.page.evaluate(w => HOMEACT[w](H.items.find(o => o.t === w)), w); await g.run(700);
      if (w === 'fridge') await tap('#pbody [data-fp="0"]'); await tap(`#pbody [data-r="${r}"]`);
      for (const k of await g.page.evaluate(r => RECIPE[r][1], r)) await tap(`#pbody [data-fg="${k}"]`); await g.run(5500);
      const s = await g.page.evaluate(() => { const l = []; if (!MINI) return '요리가 시작되지 않음'; if (!$('panel').hidden || $('panel').getClientRects().length) l.push('고르는 화면이 남음'); if (document.body.classList.contains('cover')) l.push('cover가 남음'); const h = MINI.how?.(); for (const p of h || []) { const v = new THREE.Vector3(...p).project(cam), q = [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight], t = document.elementFromPoint(...q); if (t !== gl) l.push('손댈 곳을 덮음: ' + (t?.id || t?.className || t)) } if (!h) l.push('할 일이 안 나옴'); return l.join(', ') }); if (s) throw Error(`${at}: ${s}`);
      if (i) { await tap('#mini-x'); await g.run(1500); if (await g.page.evaluate(() => !!MINI || !$('panel').hidden)) throw Error(at + ': 나가기가 안 됨'); continue }
      // 하나는 끝까지: 접시가 나오고, 잘 먹겠습니다를 누를 수 있다
      let tapped = 0;
      for (let n = 0; n < 200 && await g.page.evaluate(() => !!MINI); n++) { await g.run(400); const h = await g.page.evaluate(() => MINI?.how()?.map(p => { const v = new THREE.Vector3(...p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] })); if (!h) continue; const m = g.page.mouse;
        if (!tapped && await g.page.evaluate(() => MINI?.peek().ph === 'add')) { tapped = 1; const n = () => g.page.evaluate(() => MINI.peek().left.length), n0 = await n(); await m.move(...h[0]); await m.down(); await g.run(60); await m.up(); await g.run(1500); if (await n() !== n0) throw Error(at + ': 그릇을 누르기만 했는데 들어감(끌어야 한다)'); continue }
        await m.move(...h[0]); await m.down(); await g.run(60); for (let a = 1; a < h.length; a++) for (let k = 1; k <= 5; k++) { await m.move(h[a - 1][0] + (h[a][0] - h[a - 1][0]) * k / 5, h[a - 1][1] + (h[a][1] - h[a - 1][1]) * k / 5); await g.run(48) } await m.up() }
      await g.run(2500); await tap('#pbody [data-eat]'); await g.run(9000);
    }
  }]);

  // 꽃을 따서 꽃병에 꽂으면 집 기록에 남고, 치우면 가방으로 돌아온다. 기찻길을 손으로 그리고 손님 셋을 태우면 별을 받고 길이 남는다
  jobs.push(['make:vase', async g => {
    await g.page.evaluate(() => { S.nt.fl = {}; place(-14, -8, 0) }); await g.run(12000);
    const n = await g.page.evaluate(() => { const a = V.acts.find(a => a.v === '꽃 따기'); if (!a) return 0; place(a.x, a.z); a.run(); return 1 }); if (!n) throw Error('마을에 꽃이 피지 않음'); await g.run(3000);
    const k = await g.page.evaluate(() => Object.keys(S.nt.fl).find(k => S.nt.fl[k] > 0)); if (!k) throw Error('딴 꽃이 가방에 없음');
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(k => { const L = H.data(); L.items = [['vase', 2, 0, 0, 1, 1, 0, 0, k + 't']]; H.open(L) }, k);
    const r = await g.page.evaluate(() => H.data().items.find(i => i[0] === 'vase')?.[8]); if (r !== k + 't') throw Error('꽂은 꽃이 기록에 남지 않음 ' + r);
    const o = await g.page.evaluate(() => { const at = d => vaseFill(grp(), d, [1, .3, 7]).children.map(s => +(s.position.x - s.rotation.z).toFixed(3)), up = (l, i) => !i || l[i] > l[i - 1]; return [at('t'), at('tdt'), at('ttddttb')].map((l, i) => l.length === [1, 3, 7][i] && l.every((_, j) => up(l, j)) && Math.abs(l[0] + l.at(-1)) < .01) }); if (o.includes(false)) throw Error('꽃이 꽂은 순서대로 왼쪽부터 서지 않음(하나면 가운데) ' + o);
  }], ['make:pets', async g => { // 강아지 가구: 그릇을 누르면 강아지가 와서 먹고 밥이 줄고, 방석과 집에 들어가 쉬고, 배변판을 치운다
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => { const L = H.data(); L.items = [['foodbowl', 0, 0, 0, 8], ['dogbed', -5, 0, 0, 5], ['doghouse', -8, -1, 0, 10], ['peepad', 4, 0, 0, 13], ['nightstand', 8, -3, 0, 3], ['lamp', 8, -3, 0, 2]]; H.open(L); window.ITM = t => H.items.find(o => o.t === t); ITM('foodbowl').lv = 0; place(2, 4, 3) }); await g.run(500);
    if (await g.page.evaluate(() => ITM('lamp').y) < 1) throw Error('협탁 위에 등불이 올라가지 않음'); const wait = async (f, why, n = 60) => { for (let i = 0; i < n; i++) { if (await g.page.evaluate(f)) return; await g.run(500) } throw Error(why + ' ' + await g.page.evaluate(() => JSON.stringify(PUPS.map(f => [f.name, f.pt?.o.t, f.pt?.st])))) };
    await g.page.evaluate(() => HOMEACT.foodbowl(ITM('foodbowl'))); await g.run(2000); { const h = hand(g), l = await g.page.evaluate(() => MINI.how()); const [, c] = await h.line(await h.scr(l[0]), [l[1]], 60, 1); await g.run(3200); await h.ev('pointerup', ...c) } await wait(() => ITM('foodbowl').lv === 6, '밥그릇이 채워지지 않음', 8); await wait(() => PUPS.some(f => f.pt?.p === 'eat'), '강아지가 밥을 먹으러 오지 않음'); await wait(() => ITM('foodbowl').lv < 6, '먹어도 밥이 줄지 않음');
    for (const [t, p] of [['dogbed', 'sleep'], ['doghouse', 'lie'], ['peepad', 'pee']]) { await g.page.evaluate(t => { PUPS.forEach(f => petOff(f)); ITM('peepad').pee = 0; HOMEACT[t](ITM(t)) }, t); await wait(`PUPS.some(f => f.pt?.o.t === '${t}' && f.pt.p === '${p}')`, t + '에 강아지가 오지 않음') }
    await wait(() => ITM('peepad').pee, '배변판에 쉬하지 않음'); await g.page.evaluate(() => HOMEACT.peepad(ITM('peepad'))); await wait(() => !ITM('peepad').pee, '배변판이 치워지지 않음', 8);
    await g.page.evaluate(() => startEdit()); await g.run(600); if (await g.page.evaluate(() => edit && PUPS.some(f => f.pt))) throw Error('꾸미는 중에도 강아지가 가구를 씀');
  }], ['make:toys', async g => { // 모은 장난감만 집에 놓고, 협탁과 선반에 올리고, 장식장에는 모은 것이 모두 들어가고 친구에게도 보인다
    const r = await g.page.evaluate(() => { S.pay.fig = { m0: 1, r3: 2 }; S.toys.got = { duck: 1 }; const l = k => locked('f:' + k); return [l('fgm0'), l('fgm0g'), l('fgm1'), l('fgr3g'), l('ftduck'), l('ftcar')].join() }); if (r !== 'false,true,true,false,false,true') throw Error('모은 장난감만 열려야 함 ' + r);
    await g.page.evaluate(() => enterHouse()); await g.run(2000); await g.page.evaluate(() => { const L = H.data(); L.items = [['toyshelf', 0, -3, 0, 9], ['nightstand', 5, -3, 0, 3], ['fgm0', 5, -3, 0, 0], ['fgr3g', 7, 0, 0, 0]]; H.open(L) }); await g.run(1500);
    const q = await g.page.evaluate(() => [H.data().items.find(i => i[0] === 'toyshelf')[8], H.items.find(o => o.t === 'fgm0').y, H.items.filter(o => o.t !== 'gframe').length]); if (!/^m1/.test(q[0]) || !/r0002/.test(q[0]) || !/t1/.test(q[0])) throw Error('장식장 기록이 모은 것과 다름 ' + q); if (!(q[1] > 1) || q[2] !== 4) throw Error('장난감이 협탁 위에 올라가지 않음 ' + q);
    await g.page.evaluate(() => { const o = H.items.find(o => o.t === 'toyshelf'); openCabinet(o) }); await g.run(2500); const p = await g.page.evaluate(() => { const b = MINI.how()[0], v = new THREE.Vector3(...b).project(cam); ptr.set(v.x, v.y); MINI.sc.updateMatrixWorld(true); MINI.down(); return MINI.peek() }); if (p.got !== 3 || p.n !== 3 || !p.cur) throw Error('장식장에서 장난감이 나오지 않음 ' + JSON.stringify(p));
    await g.page.evaluate(() => document.querySelector('[data-cab]').click()); await g.run(4000); const e = await g.page.evaluate(k => [!!edit, H.items.some(o => o.t === k && o.x !== 5 && o.x !== 7)], p.cur); if (!e[0] || !e[1]) throw Error('집에 놓기를 눌러도 장난감이 놓이지 않음 ' + e);
  }], ['make:rail', async g => {
    await g.page.evaluate(() => { S.own.push('f:trainset'); enterHouse() }); await g.run(2000); await g.page.evaluate(() => { const L = H.data(); L.items = [['trainset', 2, 1, 0, 8]]; H.open(L); HOMEACT.trainset(H.items.find(o => o.t === 'trainset')) }); await g.run(6000);
    const at = i => g.page.evaluate(i => { const v = new THREE.Vector3((i % 6 - 2.5) * 1.62, .2, ((i / 6 | 0) - 1.5) * 1.62).project(cam), r = gl.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] }, i), m = g.page.mouse;
    await m.move(...await at(1)); await m.down(); for (const i of [2, 3, 4, 10, 16, 15, 14, 13, 7, 1]) await m.move(...await at(i), { steps: 4 }); await m.up(); await g.run(4500); const s0 = await g.page.evaluate(() => S.stars);
    let c = 0; for (let i = 0; i < 500 && !c; i++) { await g.run(150); c = await g.page.evaluate(s0 => { const q = MINI.peek(); if (q.goal && q.gap === 0 && q.v > 0) MINI.lev(0); else if (q.goal && q.gap > 0 && q.v === 0) MINI.lev(.5); return +(S.stars > s0) }, s0) }
    await g.run(2500); const s1 = await g.page.evaluate(() => S.stars); if (s1 !== s0 + 2) throw Error(`기차 손님 셋을 태우고 별 두 개를 받지 못함 ${s0} ${s1}`); await g.page.evaluate(() => $('mini-x').click()); await g.run(2500);
    if (!await g.page.evaluate(() => H.data().items.find(i => i[0] === 'trainset')?.[8])) throw Error('기찻길이 집 기록에 남지 않음');
  }]);

  // 하나씩 열기: 다음 세 곳에만 리본이 있고, 막힌 곳은 열리지 않고, 별을 모으면 가까이 갔을 때 리본이 풀린다. 미션 중이면 막지 않는다. 예전 순서로 열려 있던 놀이는 닫히지 않는다
  jobs.push(['open:ribbon', async () => {
    const g = await fresh({ save: { 'tt-opn': JSON.stringify({ n: 21, s: 21, l: ['pizza'], all: 0, t: 1 }), 'tt-stars': '5' } }); try {
      const old = await g.page.evaluate(() => [S.opn.v, ...['museum', 'kinder', 'pizza', 'farm', 'school'].map(opOn)].join()); if (old !== '2,true,true,true,false,false') throw Error('예전에 열린 놀이가 다름: ' + old);
      await g.page.evaluate(() => { S.opn = { v: 2, n: 0, s: 0, l: [], all: 0, t: 1 }; place(33, 40) }); await g.run(1500);
      const a = await g.page.evaluate(() => { const r = [RB.next.join()]; RB.at.kinder.run(); r.push($('panel').className, MINI ? 1 : 0); closePanel(true); RB.at.doc.run(); r.push($('panel').hidden, MINI ? 1 : 0); return r.join() }); if (a !== 'kinder,museum,craft,rb,0,true,0') throw Error('리본: ' + a);
      const n = await g.page.evaluate(() => { const c = S.opn.n; stars(ONEED20()); return S.opn.n - c; function ONEED20() { return OPENS.find(q => q[0] === 'kinder')[1] } }); await g.run(2500);
      const b = await g.page.evaluate(() => [RB.next.join(), RB.pop.join(), opOn('kinder'), opOn('museum')].join('|')); if (b !== 'museum,craft,doc||true|false' || n !== 20) throw Error('리본이 풀리지 않음: ' + b + ' ' + n);
      await g.page.evaluate(() => { startMission('fire'); RB.at.museum.run() }); await g.run(1500); if (await g.page.evaluate(() => $('panel').className === 'rb' && !$('panel').hidden)) throw Error('미션 중에 막음'); if (g.bad.length) throw Error(g.bad.join(' '));
    } finally { await g.close() }
  }]);

  // 미끄럼틀과 그네를 타는 동안 아이의 머리부터 발까지 화면 안에 보이고, 얼굴이 카메라를 보고, 앞을 가리는 것이 없다(옆으로 든 휴대폰 크기)
  for (const k of ['미끄럼틀', '그네']) jobs.push(['ride:' + k, async g => {
    await g.page.setViewportSize({ width: 874, height: 402 }); await g.page.evaluate(k => V.acts.find(a => a.name === k).run(), k); await g.run(2500); let saw = 0, rest = 0;
    const see = () => g.page.evaluate(() => {
      const on = kid.g.visible && kid.pose === 'sit' && MINI && !MINI.busy(); if (!on) return 0; V.sc.updateMatrixWorld(true); const v = new THREE.Vector3(), h = kid.head.getWorldPosition(new THREE.Vector3()), out = [[kid.head, .9], [kid.head, -.3], [kid.legs[0], -.5], [kid.legs[1], -.5]].map(([o, y]) => v.set(0, y, 0).applyMatrix4(o.matrixWorld).project(cam).toArray()).filter(q => Math.abs(q[0]) > 1 || Math.abs(q[1]) > 1);
      if (out.length) return '몸이 화면 밖으로 나감 ' + JSON.stringify(out); if (v.set(0, 0, 1).transformDirection(kid.head.matrixWorld).dot(cam.position.clone().sub(h).normalize()) < .3) return '얼굴이 안 보임';
      const r = new THREE.Raycaster(cam.position.clone(), h.clone().sub(cam.position).normalize(), .1, cam.position.distanceTo(h) - .9); r.camera = cam; const x = r.intersectObjects(V.sc.children.filter(o => o.visible && o !== kid.g), true).find(q => { for (let o = q.object; o; o = o.parent) if (!o.visible || o === kid.g) return 0; return q.object.isMesh && !q.object.isInstancedMesh && !q.object.material.transparent }); return x ? '무엇이 얼굴을 가림 ' + x.point.toArray().map(Math.round) : 1;
    });
    for (let i = 0; i < 130 && saw < 12; i++) { await g.page.evaluate(k => { if (k === '그네' ? V.swings[0].rotation.x < .1 : 1) MINI.down?.() }, k); await g.run(k === '그네' ? 300 : 120); if (await g.page.evaluate(() => !!MINI?.busy())) { rest = 1; continue } if (rest) { rest = 0; await g.run(2500) } /* 잔치가 끝나면 카메라가 제자리로 돌아온 다음에 본다 */ const r = await see(); if (typeof r === 'string') throw Error(r); saw += r }
    if (saw < 8) throw Error('타는 모습이 안 보임 ' + saw); await g.page.evaluate(() => $('mini-x').click()); await g.run(2500); const e = await g.page.evaluate(() => [mode, kid.g.visible, kid.pose, kid.g.parent === V.sc, kid.g.rotation.x, V.acts.find(a => a.name === '놀이터 알림판').obj.visible]); if (e.join() !== 'town,true,stand,true,0,true') throw Error('나온 뒤가 이상함 ' + e); await g.page.setViewportSize({ width: 1180, height: 820 });
  }]);

  // 장면 바꾸기: 덮여 있는 동안에는 눌리지 않고, 겹쳐 불러도, 바꾸다 오류가 나도 막이 꼭 걷히고, 문이 있는 곳은 문으로 열린다. 놀이에 적은 m.air는 모두 AIR에 있다
  jobs.push(['wipe:', async g => {
    const p = g.page, at = () => p.evaluate(() => [$('wipe').className, document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#wipe') ? 1 : 0, mode].join()), must = (r, w, t) => { if (r !== w) throw Error(t + ': ' + r) };
    await p.evaluate(() => { place(-6, -10); enterHouse() }); must(await at(), 'door on,1,town', '집에 들어갈 때 문이 안 닫힘'); await g.run(900); must(await at(), 'door,0,home', '집에 들어간 뒤 문이 안 열림');
    await p.evaluate(() => { wipe(() => { }); setTimeout(() => wipe(() => { }), 200) }); await g.run(450); must(await at(), 'on,1,home', '겹쳐 부르면 일찍 걷힘'); await g.run(700); must(await at(), ',0,home', '겹쳐 부르면 안 걷힘');
    await p.evaluate(() => { wipe(() => { throw Error('일부러') }) }); await g.run(900).catch(() => { }); must(await at(), ',0,home', '오류가 나면 안 걷힘'); for (let i; (i = g.bad.findIndex(b => b.includes('일부러'))) >= 0;) g.bad.splice(i, 1);
    await p.evaluate(() => exitHouse()); await g.run(1200); must(await at(), 'door,0,town', '나온 뒤 문이 안 열림');
    const no = [...new Set(fs.readdirSync(path.join(__dirname, '../..')).filter(f => f.endsWith('.js')).flatMap(f => [...fs.readFileSync(path.join(__dirname, '../..', f), 'utf8').matchAll(/m\.air = '(\w+)'/g)].map(m => m[1])))], r = await p.evaluate(l => l.filter(k => !AIR[k]), no); if (r.length || no.length < 9) throw Error('music.js의 AIR에 없는 이름: ' + r);
  }]);

  // 홈으로 나가면 소리 장치가 통째로 멈추고, 나가 있는 동안 무엇이 소리를 내려고 해도 다시 켜지지 않고, 돌아오면 다시 난다
  jobs.push(['leave:sound', async g => {
    await g.page.mouse.click(5, 5); await g.page.evaluate(() => { soundOn = true; setWeather('rain') }); await g.run(1500);
    const st = async want => { for (let i = 0; i < 40; i++) { if (await g.page.evaluate(() => AC?.state) === want) return true; await g.page.waitForTimeout(50) } return false }, go = h => g.page.evaluate(h => { Object.defineProperty(document, 'hidden', { get: () => h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h);
    try {
      if (!await st('running')) throw Error('처음부터 소리가 안 남'); await g.page.evaluate(() => say('안녕!', { keep: 1 })); await go(true); if (!await st('suspended')) throw Error('나가도 소리가 안 멈춤');
      await g.page.evaluate(() => { snd.star(); snd.step(); rainSound(); say('안녕!') }); await g.run(3000); await g.page.waitForTimeout(300); const r = await g.page.evaluate(() => [AC.state, saying.length, speechSynthesis.speaking]); if (r.join() !== 'suspended,0,false') throw Error('나가 있는 동안 소리가 다시 남: ' + r);
      await go(false); if (!await st('running')) throw Error('돌아와도 소리가 안 남');
    } finally { await g.page.evaluate(() => { delete document.hidden; setWeather('sun') }) }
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

  // 어른 캐릭터로 게시판을 열면 패치 노트가 나온다: 모든 버전을 눌러서 열고, 읽어 주지 않고, 아이로 돌아오면 전처럼 그림 소식이 나온다
  jobs.push(['news:어른', async g => {
    const r = await g.page.evaluate(() => {
      const me = N.me, c = 4, kid = 0, out = []; if (!oldOf(c) || oldOf(kid)) return '어른과 아이 캐릭터 번호가 바뀜';
      try {
        N.me = c; hush(); openNews(); const l = [...document.querySelectorAll('.ntl [data-note]')]; if (l.length !== Object.keys(NOTES).length || document.querySelector('[data-news]')) return '어른에게 패치 노트 목록이 안 나옴';
        for (const v of Object.keys(NOTES)) { document.querySelector(`.ntl [data-note="${v}"]`).click(); if (document.querySelectorAll('.ntp li').length !== NOTES[v].length - 2 || !document.querySelector('.ntp h2').textContent) out.push(v); document.querySelector('.ntnav [data-note="list"]').click() }
        if (out.length) return '줄이 빠진 버전(줄 맨 앞은 + ~ ! @ 가운데 하나): ' + out;
        N.me = kid; openNews(); return document.querySelector('.news [data-news]') && !document.querySelector('[data-note]') ? '' : '아이에게 그림 소식이 안 나옴';
      } finally { N.me = me; closePanel(true) }
    }); if (r) throw Error(r);
    await g.run(12000); // 처음에 나오는 걷기 안내 말이 끝난 다음에 본다
    await g.page.evaluate(() => { window.me0 = N.me; N.me = 4; hush(); openNews() }); await g.run(1500); // 화면이 바뀐 것은 조금 뒤에 알아차려 읽는다
    const loud = await g.page.evaluate(() => { document.querySelector('.ntl [data-note]').click(); return !$('b-read').hidden || saying.length }); await g.run(1500);
    const loud2 = await g.page.evaluate(() => { const r = !$('b-read').hidden || saying.length; N.me = window.me0; closePanel(true); return r }); if (loud || loud2) throw Error('패치 노트를 읽어 줌');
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
