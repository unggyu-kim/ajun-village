// 단추가 만질 것을 가리는지 본다. 휴대폰을 눕힌 크기(아이폰, 노치 자리와 마이크 단추까지)로 놀이를 열고, 화면의 손가락 도움말(m.how)대로 끌고 누르며 끝까지 따라가 본다.
// 만질 것은 따로 적지 않아도 안다: 화면을 누르는 순간 놀이가 손가락과 견주는 자리(project)와 맞혀 보는 물건(intersectObjects)을 적어 둔다. 놀이가 m.hits = () => [[x, y, z], ...]를 두면 그것도 본다
// 쓰는 법: node tools/check/cover.js [놀이 이름 일부...]   예) node cover.js big:pal act:   여섯으로 나눈 첫째: node cover.js 1/6   가려진 화면 사진은 PIC=/tmp/cov node cover.js big:pal
const { serve, launch, open } = require('./game.js'), only = process.argv.slice(2).filter(a => !/^\d+\/\d+$/.test(a)), part = process.argv.slice(2).find(a => /^\d+\/\d+$/.test(a))?.split('/').map(Number), WORK = Math.max(1, Math.min(+process.env.WORKERS || require('os').cpus().length, 6));
const VIEW = { width: 874, height: 402 }, INSET = { sl: 62, sr: 62, st: 0, sb: 21 }; // 아이폰 16 프로를 눕힌 크기와 노치, 아래 막대 자리
const COVER = () => {
  const seen = [], P0 = THREE.Vector3.prototype.project, R = THREE.Raycaster.prototype, I1 = R.intersectObject, I2 = R.intersectObjects; let on = 0;
  THREE.Vector3.prototype.project = function (c) { if (on) seen.push(this.clone()); return P0.call(this, c) };
  R.intersectObjects = function (l, ...a) { if (on) { on = 0; for (const o of l) seen.push(o); const r = I2.call(this, l, ...a); on = 1; return r } return I2.call(this, l, ...a) };
  R.intersectObject = function (o, ...a) { if (on) { on = 0; seen.push(o); const r = I1.call(this, o, ...a); on = 1; return r } return I1.call(this, o, ...a) };
  const pe = (t, x, y) => gl.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true, isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 }));
  const scr = p => { const r = gl.getBoundingClientRect(), v = P0.call(p.clone(), cam); return v.z > 1 ? null : [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] }, V3 = (...a) => new THREE.Vector3(...a);
  const shown = o => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === MINI.sc) return true } return false };
  // 물건이 화면에서 차지하는 네모
  const box = o => { const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return null; const l = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const s = scr(V3(x, y, z)); if (!s) return null; l.push(s) } const X = l.map(a => a[0]), Y = l.map(a => a[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] };
  const over = (x, y) => { if (x < 2 || y < 2 || x > innerWidth - 2 || y > innerHeight - 2) return null; const e = document.elementFromPoint(x, y); if (!e || e === gl || e.closest('#wipe,#how')) return null; const b = e.closest('button,[id]'); return b ? (b.id ? '#' + b.id : (b.closest('[id]')?.id || '') + ' 단추 ' + (b.textContent.trim() || b.getAttribute('aria-label') || Object.values(b.dataset)[0] || '')) : e.className };
  const bad = (x, y, r) => { for (const [a, b] of [[0, 0], [-r, 0], [r, 0], [0, -r], [0, r]]) { const q = over(x + a, y + b); if (q) return q } return null }; // 손가락 굵기만큼 둘레까지
  let held = null, tgt = [];
  window.COV = {
    // 지금 화면에서 가려진 것들
    look() {
      if (!MINI || !$('panel').hidden || $('wipe').classList.contains('on') || !$('chat').hidden) return []; const bar = $('minibar').hidden + $('minibar').innerHTML; if (bar !== this.bar) { this.bar = bar; tgt = [] } // 단추가 바뀌면 할 일도 바뀐 것이라, 다음에 누를 때 만질 것을 다시 적는다
      const out = new Set(), m = MINI, pts = [...(m.hits?.() || []), ...(m.how?.() || []).filter(p => p && !p.getBoundingClientRect)];
      for (const p of pts) { const s = scr(V3(...p)), q = s && bad(...s, 16); if (q) out.add(`${q}이(가) 만질 자리 (${p.map(n => n.toFixed(1))})를 가림`) }
      for (const t of tgt) { if (!t.isObject3D) { const s = scr(t), q = s && bad(...s, 16); if (q) out.add(`${q}이(가) 누르는 자리 (${t.toArray().map(n => n.toFixed(1))})를 가림`); continue } if (!shown(t)) continue; const b = box(t); if (!b || (b[2] - b[0]) * (b[3] - b[1]) > innerWidth * innerHeight * .3) continue; // 배경만큼 큰 것은 어디를 눌러도 된다
        let n = 0, who; for (const x of [.25, .5, .75]) for (const y of [.25, .5, .75]) { const q = over(b[0] + (b[2] - b[0]) * x, b[1] + (b[3] - b[1]) * y); if (q) { n++; who = q } } if (n > 2) out.add(`${who}이(가) 만질 물건을 가림 (${n}/9)`) }
      return [...out];
    },
    // 단추끼리 겹쳐서 다른 단추를 못 누르게 하는 것. 어느 화면에서나 쓴다
    dom() {
      if ($('wipe').classList.contains('on')) return []; const out = new Set(), nm = b => (b.id ? '#' + b.id : b.textContent.trim().slice(0, 12) || b.getAttribute('aria-label') || Object.values(b.dataset)[0] || b.className);
      for (const b of document.querySelectorAll('button')) { if (b.disabled || b.id === 'b-mic' || b.closest('#intro') || getComputedStyle(b).pointerEvents === 'none' || b.offsetParent === null && getComputedStyle(b).position !== 'fixed') continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 5 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue; const o = document.elementFromPoint(x, y)?.closest('button'); if (o && o !== b && !o.closest('#chat') && !b.contains(o) && !o.contains(b)) out.add(`${nm(o)} 단추가 ${nm(b)} 단추를 덮음`) } return [...out];
    },
    // 도움말대로 한 번 해 본다. 끌기는 여러 번에 나누어
    *go() {
      const m = MINI; if (!m) return; const h = (m.how?.() || []).filter(Boolean), r = Math.random(); if (!h.length || r < .2) { const l = tgt.map(t => t.isObject3D ? shown(t) && V3().setFromMatrixPosition(t.matrixWorld) : t).filter(Boolean).map(scr).filter(Boolean), bs = [...document.querySelectorAll('#minibar button,#numq button')].filter(b => b.offsetWidth && !b.disabled); if (bs.length && Math.random() < .5) { bs[Math.random() * bs.length | 0].click(); return } const p = l.length && Math.random() < .6 ? l[Math.random() * l.length | 0] : [innerWidth * (.2 + Math.random() * .6), innerHeight * (.25 + Math.random() * .6)]; this.tap(...p); yield; this.up(); return }
      if (h[0].id === 'clstk') { const b = h[1].getBoundingClientRect(), e = t => h[0].dispatchEvent(new PointerEvent(t, { clientX: b.left + b.width / 2, clientY: b.top + b.height / 2, pointerId: 5, bubbles: true })); e('pointerdown'); for (let i = 0; i < 2; i++) yield; e('pointerup'); return } if (h[0].getBoundingClientRect) { h[0].click(); return } const s = h.map(p => p.getBoundingClientRect ? null : scr(V3(...p))).filter(Boolean); if (!s.length) return; this.tap(...s[0]); yield; for (let i = 1; i < s.length; i++) for (let k = 1; k < 4; k++) { const x = s[i - 1][0] + (s[i][0] - s[i - 1][0]) * k / 3, y = s[i - 1][1] + (s[i][1] - s[i - 1][1]) * k / 3; pe('pointermove', x, y); held = [x, y]; yield } this.up();
    },
    tap(x, y) { if (held) this.up(); seen.length = 0; on = 1; held = [x, y]; try { pe('pointerdown', x, y) } finally { on = 0 } if (seen.length) tgt = [...new Set(seen)].slice(0, 60) }, up() { if (held) pe('pointerup', ...held); held = null },
    clear() { tgt = []; held = null }, it: null, step() { if (!this.it || this.it.next().done) this.it = this.go() }, lv(n) { for (const k in STUDY) S.study[k] = { v: Math.min(n, STUDY[k].l.length), s: 0, h: [], d: '', p: 1, x: {}, n: 0, c: 0, t: 1 } }
  };
};
const phone = async g => { await g.page.setViewportSize(VIEW); await g.page.evaluate(i => { for (const k in i) document.documentElement.style.setProperty('--' + k, i[k] + 'px'); const b = $('b-mic'); b.hidden = false; Object.defineProperty(b, 'hidden', { get: () => false, set() { } }) }, INSET); if (!await g.page.evaluate(() => !!window.COV)) await g.page.evaluate(COVER); await g.run(300) };
/* 열린 놀이를 n걸음 따라가며 본다. pic이 있으면 가려진 화면을 찍어 둔다 */
const watch = async (g, n, pic) => {
  const bad = new Map(); await g.page.evaluate(() => COV.clear()); for (let i = 0; i < n; i++) {
    const l = await g.page.evaluate(() => { const l = COV.look(); if (MINI) COV.step(); return MINI ? l : null }); if (!l) break; for (const t of l) { const c = (bad.get(t.split(' (')[0]) || [0, t]); c[0]++; bad.set(t.split(' (')[0], c); if (pic && c[0] === 3) { await g.page.evaluate(() => window.SHOT = 1); await g.run(100); await g.page.screenshot({ path: `${pic}-${bad.size}.png` }); await g.page.evaluate(() => window.SHOT = 0) } } await g.run(260);
  } return [...bad.values()].filter(c => c[0] > 2).map(c => c[1]); // 스쳐 지나가는 것은 빼고 머물러 있는 것만
};

async function main() {
  const t0 = Date.now(), srv = await serve(), br = await launch(), save = { 'tt-stars': '900' }, g0 = await open(br, srv.url, { save });
  // 공부 놀이는 단계마다 놓이는 것이 달라서 단계마다 본다. 어느 놀이가 공부 놀이인지는 1단계를 열어 보면 안다(stQ를 부르는지)
  const L = await g0.page.evaluate(() => ({ big: Object.keys(BIG), work: Object.keys(WK), cook: Object.keys(COOK), towns: Object.keys(TOWNS) })), acts = new Map(), pass = g => g.page.evaluate(() => { S.park.n = 1; S.park.d = today(); S.park.ref = 1 }); await pass(g0);
  for (const t of L.towns) { await g0.page.evaluate(t => goTown(t), t); await g0.run(4000); for (const a of await g0.page.evaluate(() => V.acts.filter(a => !a.v || !/따기|잡기/.test(a.v)).map(a => a.name))) if (!acts.has(a)) acts.set(a, t) } await g0.close(); // 마을은 가야 지어진다
  const q = [...L.big.map(k => ['big', k, 1]), ...['river', 'cookie', 'cotton', 'jelly', 'train', 'castle', 'fest'].map(k => ['candy', k, 1]), ...[0, 2, 16, 19, 24].map(k => ['build', k, 1]), ...['rail', 'vase'].map(k => ['home', k, 1]), ...L.cook.map(k => ['cook', k, 1]), ...L.work.map(k => ['work', k, 1]), ...[...acts].map(([k, t]) => ['act', k, 1, t])].filter(j => !only.length || only.some(o => j.slice(0, 2).join(':').includes(o))).filter((_, i) => !part || i % part[1] === part[0] - 1);
  const fail = []; let n = 0; if (!q.length) throw Error('그런 놀이가 없음: ' + only);
  const start = ([t, k, lv]) => {
    COV.lv(lv); window.USED = 0; const g = S.study; S.study = new Proxy(g, { get(o, k) { if (k in STUDY) USED = Math.max(USED, STUDY[k].l.length); return o[k] } });
    if (t === 'big') BIG[k][3](); if (t === 'work') openWork(k); if (t === 'act') { const a = V.acts.find(a => a.name === k); if (a) { place(a.x, a.z); a.run() } } // 날마다 자리가 바뀌는 꽃과 벌레는 없을 수도 있다
    if (t === 'candy' || t === 'build') { const N = t === 'build' ? k : 25, c = {}; PH.slice(0, N).forEach(p => { for (const k in p.need) c[k] = (c[k] || 0) + p.need[k] }); Object.assign(S.candy, { c, seen: N, gift: 1 }); cdIn({}); goTown('candy') }
    if (t === 'cook') enterHouse(); if (t === 'home') { S.nt.fl = { t: 3 }; enterHouse() }
  };
  await Promise.all(Array.from({ length: WORK }, async () => {
    let j; while (j = q.shift()) {
      const [t, k, lv] = j, name = `${t}:${k}${lv > 1 ? ' ' + lv + '단계' : ''}`; let g, bad = [], note = '';
      try {
        g = await open(br, srv.url, { save, draw: 'pic' }); await phone(g); await pass(g); if (j[3] && j[3] !== 'main') { await g.page.evaluate(t => goTown(t), j[3]); await g.run(4000) } await g.page.evaluate(start, j); await g.run(2600);
        if (t === 'candy') { await g.page.evaluate(k => cdPlay[k](), k); await g.run(2600) }
        if (t === 'build') { await g.page.evaluate(() => { for (const k in GIT) S.nt.it[k] = 99; openBuild() }); await g.run(2600) }
        if (t === 'cook') { await g.page.evaluate(k => { for (const t of ['kcorner', 'kdraw', 'koven']) if (locked('f:' + t)) S.own.push('f:' + t); startEdit(); kitSet('u'); endEdit(); openKitchen(k, () => { }) }, k); await g.run(2600) }
        if (t === 'home') { await g.page.evaluate(k => { const f = { rail: 'trainset', vase: 'vase' }[k], L = H.data(); L.items = [[f, 2, 1, 0, 8]]; H.open(L); HOMEACT[f](H.items.find(o => o.t === f)) }, k); await g.run(2600) }
        bad = await g.page.evaluate(() => COV.dom()); if (await g.page.evaluate(() => !!MINI)) { bad.push(...await watch(g, lv > 1 ? 24 : t === 'cook' ? 90 : 40, process.env.PIC && `${process.env.PIC}/${name.replace(/[: ]/g, '-')}`)); if (lv === 1) { const m = await g.page.evaluate(() => USED); for (let i = 2; i <= m; i++) q.push([t, k, i, j[3]]) } } else note = ' (화면 놀이가 아니라 단추끼리 겹치는지만 봄)';
      } catch (e) { bad = ['검사를 끝내지 못함: ' + e.message.split('\n')[0]] } finally { await g?.close().catch(() => { }) }
      bad = [...new Set(bad)]; n++; console.log(`${bad.length ? '✗' : '✓'} ${name}${note}`); for (const b of bad) console.log('    ' + b); if (bad.length) fail.push(name);
    }
  }));
  await br.close(); srv.close(); console.log(`\n${n}번 열어서 ${fail.length}번 가려짐. ${((Date.now() - t0) / 1000).toFixed(0)}초`); if (fail.length) process.exit(1);
}
module.exports = { phone, watch, VIEW };
if (require.main === module) main().catch(e => { console.error(e); process.exit(1) });
