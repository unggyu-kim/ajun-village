// 느린 기기에서 얼마나 무거운지 잰다: 곳마다 한 장면에 그리는 묶음 수(calls), 삼각형 수(tris), 계산에 걸리는 시간(ms)
// 이 컴퓨터를 6배 느리게 만들어 재므로 ms는 버전끼리 견주는 데만 쓴다. 진짜 기기에서는 게임 주소 뒤에 ?speed를 붙여 연다(speed-view.js)
// calls와 tris가 speed.json에 적어 둔 것보다 15% 넘게 늘면 실패한다. 일부러 늘렸다면 node tools/check/speed.js --save
const { serve, launch, open } = require('./game.js'), fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'speed.json'), OLD = JSON.parse(fs.readFileSync(path.join(__dirname, 'save-1.62.0.json'), 'utf8')).guest;
const AT = { // 이름: 그곳으로 가는 방법. 새 마을이나 큰 놀이를 만들면 여기에 더한다
  '마을 한가운데': () => { goTown('main') }, '마을 남쪽': () => { place(5, 30, 0) }, '마을 밤': () => { place(5, 30, 0); setWeather('night') }, '마을 비': () => { place(5, 30, 0); setWeather('rain') }, 무지개마을: () => { goTown('rain') }, 캠핑장: () => { S.camp = { g: Object.fromEntries(Object.keys(CAMPERS).map((k, i) => [k, { m: 1, p: {}, in: i < 5 ? 1 : 0 }])), cur: 'lily' }; place(54, -158, 0) }, 햇살마을: () => { goTown('sun') }, 놀이공원: () => { S.park.d = today(); goTown('park') }, '과자 도시': () => { const c = {}; for (const p of PH) for (const k in p.need) c[k] = (c[k] || 0) + p.need[k]; Object.assign(S.candy, { c, seen: 25, gift: 1 }); cdIn({}); goTown('candy') }, '공룡 마을': () => { goTown('dino') },
  '우리 집': () => { enterHouse() }, 사무실: () => { openWork('office') }, 블럭쌓기: () => { openStack() }, 공사장: () => { openDig() }, 우주여행: () => { openFly() }, 학교: () => { openSchool() }, 바닷속: () => { openDive() }, '바닷속 마을': () => { S.sea.gate = 1; openDive('town') }, 수족관: () => { S.sea.tank = Object.fromEntries([...Array(10).keys()].map(i => [i, S.sea.fish[i] = 1])); openTank() }, 박물관: () => { BUGS.forEach((_, i) => { S.nt.bug[i] = 1 }); FOSSILS.forEach((_, i) => { S.nt.fos[i] = 1 }); FISH.forEach((_, i) => { S.sea.fish[i] = 1 }); S.sea.tre = Object.fromEntries(TRE.map((_, i) => [i, 1])); S.nt.nw = []; openMuseum() }, 키즈카페: () => { openCafe() }, '키즈카페 볼풀장': async () => { openCafe(); while (!MINI) await new Promise(ok => setTimeout(ok, 50)); /* 화면이 바뀐 다음에야 안에 있다 */ MINI.peek().ride('pit'); MINI.peek().go(-18, -2) }, '점프 놀이': () => { S.park.d = today(); openHop() }
};
(async () => {
  const srv = await serve(), br = await launch(), q = Object.entries(AT), out = {}, t0 = Date.now();
  const old = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}, heavy = (n, r) => !!old[n] && (r.calls > old[n].calls * 1.15 || r.tris > old[n].tris * 1.15);
  const one = async (n, f) => {
    const g = await open(br, srv.url, { save: OLD, draw: 'count', real: true, start: null, route: p => p.addInitScript(() => { window.PUMP = 1; window.requestAnimationFrame = f => { window.NEXT = f; if (PUMP) setTimeout(() => PUMP && f(performance.now()), 16) } }) });
    await g.begin(); await g.page.evaluate(f); await g.run(3500); const cdp = await g.ctx.newCDPSession(g.page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    // 장면 130개를 손으로 하나씩 넘기며 걸린 시간을 잰다
    const r = await g.page.evaluate(() => { PUMP = 0; EV.t = 1e9; const l = []; let t = performance.now(), calls = 0, tris = 0; for (let i = 0; i < 130; i++) { const a = performance.now(); NEXT(t += 33); if (i > 20) l.push(performance.now() - a); calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles) } l.sort((a, b) => a - b); return { calls, tris, ms: +l[l.length >> 1].toFixed(1), slow: +l[Math.floor(l.length * .95)].toFixed(1), mb: Math.round(performance.memory.usedJSHeapSize / 1e6) } }); await g.close(); return r;
  };
  await Promise.all([0, 1].map(async () => { let j; while (j = q.shift()) {
    const [n, f] = j, l = [await one(n, f)];
    // 놀이기구와 사람들이 저마다 움직여서 같은 게임도 잴 때마다 조금 다르다(놀이공원은 묶음 240~280). 넘으면 두 번 더 재서 가운데값으로 정한다. 정말 무거워졌으면 그래도 넘는다
    if (heavy(n, l[0])) { l.push(await one(n, f), await one(n, f)); console.log(`${n}: 다시 잼 ${l.map(r => r.calls + '/' + r.tris).join(', ')}`) } const mid = k => l.map(r => r[k]).sort((a, b) => a - b)[l.length >> 1];
    out[n] = l.length > 1 ? Object.fromEntries(Object.keys(l[0]).map(k => [k, mid(k)])) : l[0];
  } })); await br.close(); srv.close();
  let bad = 0; console.log('곳 | 그리는 묶음 | 삼각형 | 계산 ms(6배 느리게, 가운데값) | 느린 장면 ms | 메모리 MB');
  for (const n of Object.keys(AT)) { const r = out[n], o = old[n], up = heavy(n, r); if (up) bad++; console.log(`${up ? '✗' : '✓'} ${n} | ${r.calls}${o ? ` (${o.calls})` : ''} | ${r.tris}${o ? ` (${o.tris})` : ''} | ${r.ms} | ${r.slow} | ${r.mb}`) }
  if (process.argv.includes('--save')) { fs.writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.keys(AT).map(n => [n, { calls: out[n].calls, tris: out[n].tris }])), null, 1) + '\n'); bad = 0 } console.log(`\n${bad ? `${bad}곳이 15% 넘게 무거워짐` : '속도 좋음'}. ${((Date.now() - t0) / 1000).toFixed(0)}초`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
