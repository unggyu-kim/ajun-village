// 캠핑장 검사(plays.js의 camp:). 손가락 도움말(m.how)과 놀이가 알려 주는 상태(m.peek)를 보고 진짜 손가락처럼 끝까지 해 본다
const PLAYS = ['chi', 'ctent', 'cfire', 'clight', 'cball', 'cband', 'cmove'];
const SOLVE = () => {
  const scr = p => { MINI.sc.updateMatrixWorld(true); cam.updateMatrixWorld(); const r = gl.getBoundingClientRect(), v = new THREE.Vector3(...p).project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] };
  const pe = (t, [x, y]) => { if (t === 'pointerdown') { const e = document.elementFromPoint(x, y); if (e !== gl) CS.cover.push(`${MINI.peek().k} ${Math.round(x)},${Math.round(y)} ${e?.id || e?.closest?.('[id]')?.id || e}`) } gl.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true, isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1 })) };
  gl.setPointerCapture = () => { }; let path = null, at = null, wait = 0;
  window.CS = { cover: [], step() { // 0.1초마다
    const m = MINI, p = m.peek(); if (path) { if (path.length) { at = path.shift(); return pe('pointermove', at) } if (p.k === 'cfire' && p.ph === 'bake' && p.near && !p.ready) return; path = null; return pe('pointerup', at) } if (wait-- > 0 || !p.on || p.busy && p.ph !== 'hush') return;
    if (p.k === 'cband') { if (p.ph === 'hush' || (p.ph === 'times' && p.hits >= p.want)) return; const q = scr([0, 2.1, 1.6]); pe('pointerdown', q); pe('pointerup', q); wait = p.ph === 'slow' ? 9 : 2; return }
    const k = m.L.miss; m.L.miss = 2; const h = (m.how() || []).filter(Boolean); m.L.miss = k; if (!h.length) return; const s = h.map(scr); pe('pointerdown', s[0]); path = []; for (let i = 1; i < s.length; i++) for (let j = 1; j < 6; j++) path.push([s[i - 1][0] + (s[i][0] - s[i - 1][0]) * j / 5, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * j / 5]); at = s[0]; wait = 2;
  } };
};
const met = (g, k, p = {}) => g.page.evaluate(([k, p]) => { S.camp = { g: { [k]: { m: 1, p } }, cur: k }; save('camp', S.camp) }, [k, p]);
/* 놀이 하나를 lv단계로 끝까지. 걸린 걸음 수를 돌려준다 */
async function solve(g, k, lv, each) {
  await g.page.evaluate(SOLVE); await g.page.evaluate(([k, lv]) => { S.study.camp = { v: lv, s: 0, h: [], d: '', p: 1, x: {}, n: 0, c: 0, t: 1 }; BIG[k][3]() }, [k, lv]); await g.run(1500); let n = 0;
  for (; n < 1500; n++) { const p = await g.page.evaluate(() => { CS.step(); return MINI?.peek() }); if (!p || p.k !== k) throw Error('놀이가 열려 있지 않음 ' + JSON.stringify(p)); if (p.over) break; await g.run(100); await each?.(n, p) } const r = await g.page.evaluate(() => [MINI.peek(), CS.cover]); if (!r[0].over) throw Error(`${k} ${lv}단계가 끝나지 않음: ` + JSON.stringify(r[0])); if (r[1].length) throw Error('만질 자리를 단추가 가림: ' + r[1].slice(0, 3)); return [n, r[0].miss];
}
const out = async g => { await g.page.evaluate(() => $('mini-x').click()); await g.run(2500) };
const jobs = [...PLAYS.flatMap(k => [1, 2, 3].map(lv => [`camp:${k}:${lv}`, async g => { const was = await g.page.evaluate(() => JSON.stringify(S.camp)), size = g.page.viewportSize(); await g.page.setViewportSize({ width: 874, height: 402 }); await met(g, 'ben'); const s = await g.page.evaluate(() => S.stars); await solve(g, k, lv); await g.run(4000); const e = await g.page.evaluate(() => [S.stars, S.camp]); if (e[0] !== s + 3) throw Error('별 세 개를 받지 못함 ' + e[0]); if (k === 'cmove' ? !e[1].g.ben.in : k !== 'chi' && !e[1].g.ben.p[k]) throw Error('같이 논 것이 남지 않음 ' + JSON.stringify(e[1])); await out(g); await g.page.evaluate(w => { S.camp = JSON.parse(w); save('camp', S.camp) }, was); await g.page.setViewportSize(size) }])),
['camp:friend', async g => { // 손님이 오고, 인사하고, 세 가지를 같이 놀고, 이사 오고, 다음 날 새 손님이 온다
  const E = f => g.page.evaluate(f), was = await E(() => JSON.stringify(S.camp)); await E(() => { S.camp = {}; save('camp', S.camp); place(56, -155, 0) }); await g.run(9000); const near = n => E(`V.acts.filter(a => a.obj.visible).map(a => a.name).includes('${n}')`); if (!await near('벤')) throw Error('첫 손님이 오지 않음');
  const go = async () => { await E(() => V.acts.find(a => a.name === '벤').run()); await g.run(1200); for (let i = 0; i < 12 && !await E(() => !!MINI); i++) { await E(() => CHAT.on && document.getElementById('chat').click()); await g.run(600) } return E(() => MINI?.peek?.().k) }, seen = []; for (let i = 0; i < 5; i++) { const k = await go(); seen.push(k); if (!PLAYS.includes(k)) throw Error('말을 걸어도 놀이가 열리지 않음 ' + seen); await out(g); await solve(g, k, 1); await g.run(4000); await out(g) }
  if (seen.join() !== 'chi,cfire,cball,ctent,cmove') throw Error('차례가 다름: ' + seen); await g.run(1500); const r = await E(() => [S.camp.g.ben.in, S.camp.cur, V.acts.filter(a => a.obj.visible && ['벤', '루비'].includes(a.name)).map(a => a.name + Math.round(a.x))]); if (r[0] !== 1 || r[1] || r[2].length !== 1 || +r[2][0].slice(1) > 46) throw Error('이사 온 것이 이상함 ' + r);
  await E(() => { S.camp.d = '2020-1-1' }); await g.run(8000); if (!await near('루비') || !await near('벤')) throw Error('다음 손님이 오지 않음'); await E(w => { }); await g.page.evaluate(w => { S.camp = JSON.parse(w); save('camp', S.camp) }, was);
}]];
module.exports = { jobs, solve, met, out, PLAYS };
