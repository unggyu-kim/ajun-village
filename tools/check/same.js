// 화면 밖 물건을 건너뛰고 그린 그림(swift.js)이 다 그린 그림과 점 하나까지 같은지: 마을마다 걸어 다니고 비행기로 날며 견준다
// 다르면 아직 보이는 물건이나 그림자가 사라진 것이다. 일부만: node same.js west park
const { serve, launch, open } = require('./game.js');
const GO = { west: [[1, -18], [-20, -20], [-45, 5], [-36, 20], [-25, 40]], east: [[5, 30], [30, 20], [50, 0], [30, -15], [0, -45]], rain: [[7, -87], [-20, -110], [30, -120], [0, -150]], sun: [[154, 26], [130, 0], [175, -20], [190, 20]], park: [[-116, 0], [-98, -28], [-116, -48], [-138, -28], [-123, -3]], candy: [[-128, -108], [-108, -136], [-148, -146], [-128, -166], [-74, -149]], bridge: [[60, 2], [82, 4], [-60, 1.6], [-78, 1]], plane: [[44, 17]] };
(async () => {
  const srv = await serve(), br = await launch(), t0 = Date.now(), only = process.argv.slice(2), q = Object.entries(GO).filter(([n]) => !only.length || only.includes(n)); let fail = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { let j; while (j = q.shift()) {
    const [n, l] = j, g = await open(br, srv.url, { draw: true, real: true, view: { width: 437, height: 201 }, route: p => p.addInitScript(() => { window.PUMP = 1; window.requestAnimationFrame = f => { window.NEXT = f; if (PUMP) setTimeout(() => PUMP && f(performance.now()), 16) } }) });
    await g.page.evaluate(([n, l]) => { EV.t = 1e9; WX.hold = 1e15; if (n === 'park') S.park.d = today(); if (n === 'candy') { const c = {}; for (const p of PH) for (const k in p.need) c[k] = (c[k] || 0) + p.need[k]; Object.assign(S.candy, { c, seen: 25, gift: 1 }); cdIn({}) } place(...l[0], 0) }, [n, l]); await g.run(1500); if (n === 'plane') await g.page.evaluate(() => mount(V.plane));
    const r = await g.page.evaluate(([n, l]) => {
      PUMP = 0; const gc = gl.getContext('webgl2'), w = gl.width, h = gl.height, a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4), N = n === 'plane' ? 300 : (l.length - 1) * 75, all = R.render.bind(R), bad = []; let ts = performance.now(), look = false, drew = 0, hid = 0, k = 0;
      R.render = (s, c) => { if (!look) return; drew = 1; hid += s.children.filter(o => !o.visible && o.userData.sw).length; all(s, c) }; // 견줄 장면만 그린다
      for (let i = 0; i < N; i++) {
        document.body.classList.remove('cover'); if (n !== 'plane') { const q = i / 75 | 0, e = i % 75 / 75; P.x = lerp(l[q][0], l[q + 1][0], e); P.z = lerp(l[q][1], l[q + 1][1], e) } look = i % 15 === 14; drew = 0; NEXT(ts += 40); if (!look) continue; if (!drew || mode !== 'town') return { err: '마을이 그려지지 않음: ' + mode }; k++;
        gc.readPixels(0, 0, w, h, gc.RGBA, gc.UNSIGNED_BYTE, a); R.shadowMap.autoUpdate = true; all(scene(), cam); gc.readPixels(0, 0, w, h, gc.RGBA, gc.UNSIGNED_BYTE, b);
        let d = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; for (let j = 0; j < a.length; j += 4) if (Math.abs(a[j] - b[j]) + Math.abs(a[j + 1] - b[j + 1]) + Math.abs(a[j + 2] - b[j + 2]) > 24) { const x = j / 4 % w, y = h - 1 - (j / 4 / w | 0); d++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } if (d) bad.push(`(${P.x | 0}, ${P.y | 0}, ${P.z | 0})에서 점 ${d}개, 화면 ${x0},${y0}~${x1},${y1}`);
      } return { k, bad, hid: Math.round(hid / k), left: V.sc.children.filter(o => o === kid.g && !o.visible).length };
    }, [n, l]);
    const no = r.err || g.bad[0] || (r.bad.length ? r.bad.slice(0, 4).join(' / ') : !r.hid ? '건너뛴 것이 하나도 없음' : ''); if (no) fail++; console.log(`${no ? '✗' : '✓'} ${n} | ${r.k}장면 견줌, 한 장면에 ${r.hid}묶음쯤 건너뜀${no ? ' | ' + no : ''}`); await g.close();
  } })); await br.close(); srv.close(); console.log(`\n${fail ? `${fail}곳이 다름` : '그림이 똑같음'}. ${((Date.now() - t0) / 1000).toFixed(0)}초`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
