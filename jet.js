// 춤추는 분수: 아이 눈높이로 들어가서 올려다본다. 작은 물구멍은 누르면 소리를 내며 솟고, 꾹 누르고 있으면 가운데 물이 하늘까지 올라가 비처럼 쏟아진다
(() => {
share({ openJet });
const NOTE = [0, 2, 4, 5, 7, 9, 11, 12].map(n => 523.25 * 2 ** (n / 12)), HUE = ['#ff5a48', '#ff9a3d', '#ffd93b', '#5ccf76', '#4aa3ff', '#6a6fe0', '#b07af0'];
function openJet(x, z, s, at) {
  const EYE = [x, 1.75, z + 6.9], m = { home: [x, z + 5.6, '분수야, 또 만나자!'], eye: [...EYE, x, 2.1, z, 62] }, sc = V.sc; let phase = 'play', p = 0, t = 0, told = 0, n = 0, paid = 0, hum = 0, wow = 0, down = false, idle = 0; const up = Array(9).fill(0), bow = grp(sc, x, 0, z - 9), bm = HUE.map((c, i) => { const q = new T.Mesh(new T.TorusGeometry(13 - i * .62, .32, 8, 60, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false })); bow.add(q); return q.material }); bow.visible = false;
  const info = () => $('mini-info').textContent = '춤추는 분수', hint = () => { showHow([[x, 1.1, z]], 3); say('가운데를 꾹 누르고 있어 봐! 물이 하늘까지 올라가!') };
  m.start = () => { s.held = 1; s.wide = 1; place(x, z + 6.2, Math.PI); kid.g.visible = false; info(); setTimeout(() => MINI === m && hint(), 900) };
  m.stop = () => { s.held = 0; s.wide = 1; sc.remove(bow); for (const q of bow.children) { q.geometry.dispose(); q.material.dispose() } kid.g.rotation.y = 0 };
  // 누른 자리에서 가장 가까운 작은 물구멍. 가운데와 그 밖은 모두 큰 분수
  const jetAt = () => { v3.set(x, 1, z).project(cam); if (Math.abs(v3.x - ptr.x) * .5 * cam.aspect < .1) return -1; let b = -1, bd = .016; at.forEach(([a, c], j) => { v3.set(x + a, .3, z + c).project(cam); const dx = (v3.x - ptr.x) * .5 * cam.aspect, dy = (v3.y - ptr.y) * .5, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = j } }); return b };
  const pop = j => { up[j] = 1; tone(NOTE[j], NOTE[j], 0, .5, 'triangle', .2); tone(NOTE[j] * 2, NOTE[j] * 2, 0, .25, 'sine', .07); noise(0, .4, 2400, .1, 900); burst(sc, x + at[j][0], .5, z + at[j][1], ['#8fdcff', '#fff'], 8, 5); n++; if (n === 3) say('물이 노래를 한다! 도레미!') };
  m.down = () => { if (phase !== 'play') return; idle = 0; const j = jetAt(); if (j >= 0) return pop(j); down = true; tone(90, 130, 0, .3, 'sine', .2) };
  m.move = () => { if (phase !== 'play' || down) return; const j = jetAt(); if (j >= 0 && up[j] < .55) pop(j) };
  const boom = () => { phase = 'boom'; t = 0; wow = 0; down = false; gauge(); snd.yay(); noise(0, 2.6, 900, .3, 300); talk('우와아! 하늘까지 올라갔다!'); bow.visible = true; lensDrops(14) };
  const dance = () => { phase = 'dance'; t = 0; kid.g.visible = true; kid.pose = 'cheer'; kid.feel('joy', 4); if (!paid) { paid = 1; stars(5); snd.star(); talk('비처럼 쏟아진다! 시원하다! 별 다섯 개!') } else talk('비처럼 쏟아진다! 시원하다!') };
  m.step = dt => {
    dt = Math.min(dt, .05); t += dt; if (down && pid === null) { down = false; if (p < .35 && told < 2) { told++; say('더 오래 꾹 눌러 봐!') } }
    for (let j = 0; j < 8; j++) { up[j] = Math.max(0, up[j] - dt * .9); const w = phase === 'boom' || phase === 'dance' ? 5.5 + Math.sin(t * 5 + j * .8) * 1.6 : 1.1 + p * 2.2 + up[j] * 4.2; s.h[j] = lerp(s.h[j], w, Math.min(1, dt * (w > s.h[j] ? 9 : 2.5))) }
    if (phase === 'play') {
      p = clamp(p + (down ? dt * .34 : -dt * .3), 0, 1); s.h[8] = lerp(s.h[8], 1.6 + p * p * 5 + p * 9, Math.min(1, dt * 5)); gauge(p); s.wide = 1;
      if (down && (hum -= dt) < 0) { hum = .16; tone(110 + p * 330, 130 + p * 380, 0, .2, 'triangle', .07); noise(0, .24, 900 + p * 1500, .07 + p * .1, 700) } if (down && p > .55 && !wow) { wow = 1; say('올라간다, 올라간다!') } if (!down && p < .2) wow = 0;
      if (p > .5 && Math.random() < dt * p * 5) lensDrops(1); if (!down && p === 0 && (idle += dt) > 9) { idle = 0; hint() } const top = Math.max(2.1, s.h[8] * .8); m.eye = [EYE[0], EYE[1] + p * .15, EYE[2], x, top, z, 62 + p * 8]; if (p >= 1) boom();
    } else if (phase === 'boom') { // 솟구친 물이 우산처럼 퍼져 머리 위로 떨어진다
      s.h[8] = lerp(s.h[8], 17, Math.min(1, dt * 4)); s.wide = lerp(s.wide, 4.2, Math.min(1, dt * 1.4)); for (const q of bm) q.opacity = Math.min(.5, q.opacity + dt * .3); if (Math.random() < dt * 7) lensDrops(1); m.eye = [EYE[0], EYE[1], EYE[2], x, lerp(12.5, 6.5, clamp(t / 4, 0, 1)), z, 72]; if (Math.random() < dt * 3) noise(0, .6, 1800, .08, 700); if (t > 4.4) dance();
    } else if (phase === 'dance') { const a = -.55 + t * .2; m.eye = [x + Math.sin(a) * 5.2, 1.5, z + 6.2 + Math.cos(a) * 5.2, x, 2.5, z + 5, 52]; kid.g.rotation.y = a + Math.sin(t * 2) * .3; s.h[8] = lerp(s.h[8], 11, Math.min(1, dt * 2)); if (Math.random() < dt * 4) burst(sc, x + rnd(-2.5, 2.5), .2, z + 6 + rnd(-1, 1.6), ['#8fdcff', '#fff'], 5, 3); if (t > 5) { phase = 'back'; t = 0 } }
    else { s.wide = lerp(s.wide, 1, Math.min(1, dt * 3)); s.h[8] = lerp(s.h[8], 1.6, Math.min(1, dt * 2)); for (const q of bm) q.opacity = Math.max(0, q.opacity - dt * .5); if (t > .3) { kid.g.visible = false; kid.pose = 'stand'; m.eye = [...EYE, x, 2.1, z, 62] } if (t > 1.4) { phase = 'play'; p = 0; wow = 0; idle = 4; bow.visible = false; for (const q of bm) q.opacity = 0; say('작은 물구멍도 콕콕 눌러 봐!') } }
  };
  eyeMini(m, 'rain');
}
})();
