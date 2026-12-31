// 집 안: 방 네 개, 가구 놓기, 벽지와 바닥
const wearKey = () => 'wear' + (load('me', 0) || '');
const ROOMS = [['화장실', -13.5], ['침실', -4.5], ['거실', 4.5], ['부엌', 13.5]];
const WALLS = [['#cdeefa', 'drop'], ['#d9d3ff', 'star'], ['#ffe6b3', 'stripe'], ['#d6f3cf', 'dot'], ['#ffd6df', 'heart'], ['#bfe3ff', 'cloud'], ['#f6f1e4', 'plain'], ['#2f3a6b', 'star']];
const FLOORS = [['#eef6fa', 'tile'], ['#dba877', 'wood'], ['#b87c50', 'wood'], ['#ffe9c7', 'tile'], ['#bfe6c4', 'check'], ['#ffc9d6', 'check'], ['#c3d4ff', 'tile'], ['#8b93b8', 'wood']];
const LAYOUT0 = { w: [0, 1, 2, 3], f: [0, 1, 2, 3], items: [['bath', -15.6, -2.2, 0, 6], ['toilet', -12.3, -2.5, 0, 1], ['sink', -10.2, -2.9, 0, 3], ['bed', -7.1, -1.4, 0, 1], ['desk', -4, -2.8, 0, 2], ['wardrobe', -1.6, -2.9, 0, 5], ['rextoy', -4.6, .4, .5, 4], ['rug', 4.7, .3, 0, 0], ['piano', 1.8, -2.4, 0, 0], ['sofa', 5.3, -2.5, 0, 1], ['lamp', 7.8, -2.8, 0, 2], ['teddy', 3.4, 1.4, .4, 7], ['stove', 11.3, -2.8, 0, 3], ['fridge', 14.8, -2.7, 0, 1], ['table', 14.6, .4, 0, 6], ['chair', 12.6, .6, 1.2, 0], ['plant', 17, -2.9, 0, 0]] };
const wallTex = ([bg, k]) => canvasTex(512, 320, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.55)'; const dark = bg === '#2f3a6b'; if (dark) c.fillStyle = '#ffe28a'; for (let y = 0, r = 0; y < h; y += 52, r++)for (let x = r % 2 * 32; x < w; x += 64) { c.beginPath(); if (k === 'dot') c.arc(x + 16, y + 26, 9, 0, 7), c.fill(); if (k === 'drop') c.arc(x + 16, y + 30, 8, 0, 7), c.lineTo(x + 16, y + 10), c.fill(); if (k === 'star') starPath(c, x + 16, y + 26, 11); if (k === 'heart') c.moveTo(x + 16, y + 38), c.bezierCurveTo(x - 4, y + 22, x + 10, y + 10, x + 16, y + 22), c.bezierCurveTo(x + 22, y + 10, x + 36, y + 22, x + 16, y + 38), c.fill(); if (k === 'cloud') c.arc(x + 10, y + 26, 9, 0, 7), c.arc(x + 22, y + 22, 12, 0, 7), c.arc(x + 34, y + 27, 8, 0, 7), c.fill() } if (k === 'stripe') for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 30, h) });
const floorTex = ([bg, k]) => canvasTex(512, 512, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,40,40,.16)'; c.lineWidth = 3; if (k === 'wood') for (let y = 0, r = 0; y < h; y += 57, r++) { c.fillStyle = r % 2 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.03)'; c.fillRect(0, y, w, 57); c.strokeRect(-9, y, w + 18, 57); for (let x = r % 3 * 90 + 60; x < w; x += 250) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 57); c.stroke() } } else for (let y = 0; y < 8; y++)for (let x = 0; x < 8; x++) { if (k === 'check' && (x + y) % 2) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x * 64, y * 64, 64, 64) } if (k === 'tile') c.strokeRect(x * 64, y * 64, 64, 64) } });

function makeHome(guest, keep) { // guest: 처음 놓을 가구, keep: 바뀐 가구를 적어 두는 일(없으면 구경만 하는 집)
  const sc = new T.Scene(), H = { sc, items: [], steps: [], L: (guest && JSON.parse(JSON.stringify(guest))) || load('home', null) || raw('home') || JSON.parse(JSON.stringify(LAYOUT0)), wall: [], floor: [], picks: [] }; sc.background = new T.Color('#f7d9b0');
  H.room = grp(sc); add(H.room, rbox(37.4, .8, 9.4, .2), '#e8c08e', 0, -.46, .2);
  ROOMS.forEach(([n, x], i) => {
    H.floor[i] = add(H.room, new T.PlaneGeometry(9, 8.4), W, x, .05, .2, { r: [-Math.PI / 2, 0, 0], flat: 1 }); H.wall[i] = add(H.room, new T.PlaneGeometry(9, 5.8), W, x, 2.9, -3.95, { flat: 1 }); add(H.room, rbox(9, .45, .16, .06), W, x, .25, -3.88); add(H.room, rbox(9.1, .3, .4, .1), W, x, 5.85, -3.85);
    const q = grp(H.room, x, 0, 0); if (i !== 2) { const wx = [1.2, 0, 0, 3][i], wy = [4.4, 4.4, 0, 4.3][i]; add(q, rbox(2.3, 1.9, .2, .1), W, wx, wy, -3.88); add(q, rbox(1.95, 1.55, .12, .05), mat('#8edcff', { emissive: '#7fd6f7', emissiveIntensity: .5 }), wx, wy, -3.82); add(q, ball(.3), mat('#fff'), wx - .3, wy + .2, -3.75, { s: [1.3, .7, .2], flat: 1 }); add(q, rbox(.1, 1.55, .1, .03), W, wx, wy, -3.75); for (const s of [-1, 1]) add(q, rbox(.55, 2.1, .16, .08), ['#58a6ff', '#ff9cc6', '', '#ffc52e'][i], wx + s * 1.15, wy - .05, -3.7) }
  });
  for (const x of [-9, 0, 9]) { add(H.room, rbox(.3, 5.9, 2.2, .1), '#fff4dd', x, 2.95, -2.9) } for (const x of [-18.1, 18.1]) add(H.room, rbox(.3, 5.9, 8.4, .1), '#fff4dd', x, 2.95, .1);
  // 액자: 내가 그린 그림이 걸린다
  const fr = grp(H.room, 6.2, 4.25, -3.8); add(fr, rbox(2.7, 2, .2, .1), wood2); H.pic = add(fr, new T.PlaneGeometry(2.35, 1.65), W, 0, 0, .12, { flat: 1 }); fr.userData.fix = 'frame';
  H.paint = () => { H.L.w.forEach((k, i) => H.wall[i].material = texMat(wallTex(WALLS[k]))); H.L.f.forEach((k, i) => H.floor[i].material = texMat(floorTex(FLOORS[k]))) };
  H.save = () => { if (guest && !keep) return; H.L.items = H.items.map(o => [o.t, +o.x.toFixed(2), +o.z.toFixed(2), +o.r.toFixed(2), o.c]); keep ? keep(H.L) : save('home', H.L) };
  H.add = ([t, x, z, r = 0, c = 0]) => { const o = { t, x, z, r, c, rad: FURN[t][1] }; o.g = grp(sc); H.items.push(o); H.make(o); return o };
  H.make = o => { if (o.m) o.g.remove(o.m); o.m = makeFurn(o.t, FCOL[o.c]); o.g.add(o.m); o.g.position.set(o.x, .06, o.z); o.g.rotation.y = o.r; o.g.userData.item = o; H.picks = H.items.map(i => i.g).concat(fr) };
  H.del = o => { sc.remove(o.g); H.items.splice(H.items.indexOf(o), 1); H.picks = H.items.map(i => i.g).concat(fr) };
  H.hang = u => { if (!u) return; new T.TextureLoader().load(u, t => { t.colorSpace = T.SRGBColorSpace; H.pic.material = new T.MeshBasicMaterial({ map: t }) }) };
  H.reset = () => { while (H.items.length) H.del(H.items[0]); H.L = JSON.parse(JSON.stringify(LAYOUT0)); H.L.items.forEach(H.add); H.paint(); H.save() };
  H.L.items.filter(i => FURN[i[0]]).forEach(H.add); H.paint(); if (!guest) H.hang(load('art', null));
  H.sel = add(sc, torus(1, .07), mat('#ff5a48', { emissive: '#ff5a48', emissiveIntensity: .5 }), 0, .15, 0, { r: [Math.PI / 2, 0, 0], flat: 1 }); H.sel.visible = false;
  H.steps.push(dt => H.items.forEach(o => o.m.userData.robot?.step(dt)));
  return H;
}

/* 옷 갈아입는 무대 */
function makeStage() {
  const sc = new T.Scene(); sc.background = canvasTex(8, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffc2d9'); g.addColorStop(1, '#ffe7c2'); c.fillStyle = g; c.fillRect(0, 0, w, h) });
  add(sc, cyl(40, 40, .2, 60), '#ffb9a3', 0, -.55, 0, { flat: 1 }); add(sc, cyl(2.1, 2.3, .45, 50), '#fff', 0, -.23); add(sc, cyl(1.85, 1.85, .06, 50), '#ff86b5', 0, .01);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(sc, ball(.12), mat('#ffe28a', { emissive: '#ffc52e', emissiveIntensity: .8 }), Math.cos(a) * 2.2, -.15, Math.sin(a) * 2.2, { flat: 1 }) }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) add(sc, cyl(.42, .5, 9, 16), i % 2 ? '#e8486a' : '#f56a86', s * (3.4 + i * .75), 3.6, -3.2 + Math.abs(i % 2) * .2);
  return sc;
}
