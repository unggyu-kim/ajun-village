// 가구의 종류: 침대, 의자, 식탁, 불, 깔개처럼 종류마다 하는 일을 정해 두어, 새 가구도 종류만 적으면 아이와 가족이 쓸 수 있다
/* 가구마다 { k: 종류, s: 앉는 자리들, lie: 눕는 자리들, q: 덮는 이불 [가로, 높이, 길이, x, y, z], top: 윗면 [높이, 가로 반, 세로 반], small: 탁자 위에 올라가는 작은 것, c2: 둘째 색을 칠할 곳의 처음 색(없으면 models.js가 저절로 찾고, 0이면 둘째가 없다), c3: 셋째 색을 칠할 곳의 처음 색(피아노 의자), say: 쓸 때 하는 말 }.
   처음부터 있던 가구는 아래 PROP에, 새 가구는 FURN의 다섯째 칸에 적는다. 종류: bed 침대, seat 의자, table 식탁, light 불, rug 깔개, book 책장, plant 화분, toy 장난감, clock 시계, window 창문, drawer 여는 것, water 물, music 소리 나는 것, pet 강아지 가구(pet.js), cabinet 장식장(toys.js), vase 꽃병(v: [입구 높이, 입구 반지름, 꽂는 수]), deco 꾸미개, pic 그림. 종류가 없는 가구가 있으면 tools/check/plays.js가 알려 준다 */
(() => {
share({ prop, propLight, propPut });
const QUILT = [2.32, 1, 2.7, 0, 1.18, .65], LIE = [[0, 1.2, .5]], SOFA = [[.68, .5, .3], [-.4, .5, .3]], MAT = [[-.75, -.42, .3], [.75, -.42, .3]];
const PROP = {
  bed: { k: 'bed', lie: LIE, q: QUILT, c3: '#ffe9a8' }, shelllamp: { k: 'bed', lie: LIE, q: QUILT, qc: '#bfe9ff', c2: '#bfe9ff', c3: '#fff6e0', top: [1.13, 1, 1.5] },
  sofa: { k: 'seat', s: SOFA, say: '푹신푹신하다!' }, peachsofa: { k: 'seat', s: SOFA, say: '푹신푹신하다!' }, chair: { k: 'seat', s: [[0, .3, .1]] }, logseat: { k: 'seat', s: [[0, .25, .05]] }, appleseat: { k: 'seat', s: [[0, .5, .3]] },
  table: { k: 'table' }, orangetable: { k: 'table' }, lamp: { k: 'light' }, pearlamp: { k: 'light' }, pumplamp: { k: 'light' }, starlight: { k: 'light' },
  rug: { k: 'rug', s: MAT }, carpet: { k: 'rug', s: MAT }, starrug: { k: 'rug', s: MAT, c2: 0 }, bearrug: { k: 'rug', s: MAT }, flowerrug: { k: 'rug', s: MAT },
  wallclock: { k: 'clock' }, cherryclock: { k: 'clock' }, window: { k: 'window' }, roundwin: { k: 'window', c2: 0 }, shelf: { k: 'book' }, wallshelf: { k: 'book' }, xmas: { k: 'tree' }, conetree: { k: 'tree' }, screen: { k: 'hide' }, tent: { k: 'seat', s: [[0, .1, .6]], say: '여기는 비밀 기지야!', own: 1 },
  toilet: { k: 'bath' }, sink: { k: 'bath' }, bath: { k: 'bath' }, shower: { k: 'bath' }, mirror: { k: 'bath', c2: 0 }, towel: { k: 'bath' }, fridge: { k: 'cook', c2: '#c9cfe6' }, stove: { k: 'cook' }, plant: { k: 'plant' }, tv: { k: 'play', c2: '#2f3550' }, piano: { k: 'play', c3: '#ff7a59' }, drum: { k: 'play' }, radio: { k: 'play' }, desk: { k: 'play' }, wardrobe: { k: 'play' }, aquarium: { k: 'play' }, rocket: { k: 'play' }, castle: { k: 'play' }, toybox: { k: 'play' }, cake: { k: 'play' },
  frame: { k: 'pic' }, dinopic: { k: 'pic' }, flags: { k: 'pic' }, wallbow: { k: 'pic' }, teddy: { k: 'toy' }, dinotoy: { k: 'toy' }, rextoy: { k: 'toy' }, cartoy: { k: 'toy' }, robottoy: { k: 'toy' }, balloon: { k: 'toy' }, stairs: { k: 'stairs' }, stairdn: { k: 'stairs' }
};
const NBTOY = { k: 'toy', c2: 0 };
function prop(t) { return FURN[t]?.[4] || PROP[t] || (/^nb/.test(t) ? NBTOY : {}) }

/* ---------- 종류마다 하는 일 ---------- */
const at = (o, s) => { const k = SIZE[o.s]; return [o.x + (s[0] * Math.cos(o.r) + s[2] * Math.sin(o.r)) * k, o.z + (-s[0] * Math.sin(o.r) + s[2] * Math.cos(o.r)) * k] };
// 깔개 위의 빈자리: 가구가 놓인 자리에는 앉지 않는다
function propPut(o, s) { if (prop(o.t).k !== 'rug') return true; const [x, z] = at(o, s), q = inHome(x, z, .7, .8, .7); return Math.hypot(q[0] - x, q[1] - z) < .05 && H.items.every(t => t.hang || t.on || !t.rad || Math.hypot(t.x - x, t.z - z) > t.rad * .75 + .45) }
// 불 켜고 끄기: 빛나는 부분을 밝히고 둘레에 은은한 빛을 두른다
let haloM = null;
function propLight(o) {
  const m = o.m, l = m.userData.lit = !m.userData.lit; m.userData.glow ??= (() => { const a = []; m.traverse(q => { if (q.isMesh && q.material.emissive?.getHex() && q.material.emissiveIntensity > 0) { q.material = q.material.clone(); a.push([q, q.material.emissiveIntensity]) } }); return a })();
  for (const [q, i] of m.userData.glow) q.material.emissiveIntensity = l ? Math.max(1.1, i * 1.9) : i;
  if (!m.userData.halo) { haloM ??= new T.SpriteMaterial({ map: glowTex([[0, 128, 113, 70], [.45, 41, 34, 18], [1, 0, 0, 0]]), transparent: true, depthWrite: false, blending: T.AdditiveBlending }); const h = m.userData.halo = new T.Sprite(haloM), b = new T.Box3(), c = new T.Vector3(); for (const [q] of m.userData.glow) b.expandByObject(q); if (b.isEmpty()) b.setFromObject(m); m.worldToLocal(b.getCenter(c)); h.position.copy(c); h.position.z -= .5; h.scale.setScalar(5); h.raycast = () => { }; m.add(h) }
  m.userData.halo.visible = l; return l;
}
const clock = o => { hop(o); [0, .5, 1, 1.5].forEach((t, i) => tone(i % 2 ? 900 : 1200, i % 2 ? 900 : 1200, t, .06, 'square', .1)); talk('똑딱똑딱! 시계가 간다!') };
const nap = HOMEACT.bed, seatOf = o => { const s = prop(o.t).s; return s[s.length - 1] };
const KIND = { // 종류: { 아이가 하는 일, 단추에 적을 말 }. 혼자만 하는 일이 따로 있는 가구(피아노, 냉장고...)는 그것을 그대로 쓴다
  bed: { run: o => nap(o), v: '누워 보기' },
  seat: { run: o => { attach(o.m, ...seatOf(o), 'sit'); kid.g.scale.setScalar(1 / o.g.scale.x); sitFx(o.g, /신/.test(prop(o.t).say)); talk(prop(o.t).say || '의자에 앉았다!'); chain([2.4], [.01, () => detach(...back(o), 0)]) }, v: '앉기' },
  rug: { run: o => { const s = prop(o.t).s.find(s => propPut(o, s) && !lfSits(o, s)); if (!s) { snd.tap(); hop(o); return talk('폭신폭신한 깔개야!') } attach(o.m, ...s, 'sit'); kid.g.scale.setScalar(1 / o.g.scale.x); sitFx(o.g, 1); talk('폭신폭신한 깔개야!'); chain([2.6], [.01, () => { const [x, z] = at(o, s); detach(x, z, 0) }]) }, v: '앉기' },
  light: { run: o => { snd.tap(); hop(o); const l = propLight(o); if (l) snd.star(); talk(l ? prop(o.t).say || '불을 켰다! 환하다!' : '불을 껐다!') }, v: '불 켜기' },
  clock: { run: clock }, window: { run: o => { hop(o); snd.star(); cheer(1.6); talk(weather === 'night' ? '창밖에 별이 반짝여!' : weather === 'rain' ? '창밖에 비가 와!' : weather === 'snow' ? '창밖에 눈이 와!' : '창밖이 환하다!') }, v: '내다보기' },
  book: { run: o => HOMEACT.shelf(o), v: '책 보기' }, tree: { run: o => HOMEACT.xmas(o) }, hide: { run: o => { hop(o); snd.yay(); cheer(1.8); talk('까꿍! 여기 있지!') }, v: '숨바꼭질' }, toy: { run: o => { hop(o); snd.star(); cheer(2); talk(prop(o.t).say || '꼬옥! 안아 주자!') }, v: '안아 주기' }, plant: { run: o => HOMEACT.plant(o), v: '물 주기' },
  drawer: { run: o => { hop(o); snd.door(); burst(H.sc, o.x, o.y + 1.8, o.z + .4, undefined, 18, 4); setTimeout(snd.star, 260); cheer(1.8); talk(prop(o.t).say || '드르륵! 서랍을 열었다!') }, v: '열어 보기' },
  vase: { run: o => openVase(o), v: '꽃 꽂기' }, pet: { run: o => petUse(o) }, cabinet: { run: o => openCabinet(o), v: '장난감 보기' },
  deco: { run: o => { hop(o); snd.star(); burst(H.sc, o.x, o.y + (o.hang ? .3 : 2), o.z + .5, ['#ffd93b', '#fff', '#ff9cc6'], 16, 3); cheer(1.6); const f = o.m.userData.fan; if (f) chain([2.4, () => f.rotation.z -= .22], [.01, () => {}]); talk(prop(o.t).say || '반짝반짝 예쁘다!') }, v: '살펴보기' },
  water: { run: o => { hop(o); snd.water(); burst(H.sc, o.x, o.y + 1.4, o.z, ['#8fd6ff', '#cdeeff', '#fff'], 24, 4); cheer(1.8); talk('퐁당! 물이 시원하다!') }, v: '물장구치기' },
  music: { run: o => { hop(o); [523, 659, 784, 659, 880, 784, 659, 1047].forEach((f, i) => tone(f, f, i * .22, .3, 'triangle', .14)); cheer(2.4); talk(prop(o.t).say || '딩동댕! 노래가 나온다!') }, v: '틀어 보기' }
};
for (const t of Object.keys(FURN)) {
  const p = prop(t), K = KIND[p.k]; if (p.top) TOPH[t] = p.top; if (p.small) SMALL.add(t); if (!K) continue;
  if (!p.own && (!HOMEACT[t] || ['light', 'seat', 'clock'].includes(p.k))) HOMEACT[t] = K.run; if ((K.v || p.verb) && !HVERB[t]) HVERB[t] = [FURN[t][0], p.verb || K.v];
}
share({ PROP });
})();
