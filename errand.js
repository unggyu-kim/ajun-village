// 가족 심부름: 가족이 전화로 부탁하면 가게에 가서 숫자만큼 담아 와 가져다준다. 접속한 가족이 없어도 된다. 접속한 부모님은 친구 단추 줄에서 직접 부탁할 수 있다
(() => {
share({ erRing, openErAsk, erGot });
Object.assign(IC, { basket: '<path d="M12 20Q24-4 36 20" fill="none" stroke="#a5673f" stroke-width="4.500"/><path d="M5 19h38l-5 23H10z" fill="#e0a45e"/><path d="M9 27h30M10 34h28M18 20l2 21M30 20l-2 21" stroke="#a5673f" stroke-width="2.500"/><circle cx="19" cy="15" r="6" fill="#ff4b3e"/><circle cx="29" cy="15" r="6" fill="#ffd93b"/>' });
S.errand = load('errand', { n: 0 }); // n: 끝낸 심부름 수. 많이 할수록 큰 수를 부탁한다
const ER = { q: null, got: 0, away: 0, last: '' };
const breadM = g => { add(g, rbox(1.25, .75, .8, .2), '#e2a35c', 0, .4); for (const x of [-.32, .32]) add(g, ball(.36, 18), '#d9924a', x, .78, 0, { s: [1, .75, 1.05] }) }, donutM = g => { add(g, torus(.46, .25), '#e2a35c', 0, .3, 0, { r: [1.57, 0, 0] }); add(g, torus(.46, .23), '#ff9cc6', 0, .38, 0, { r: [1.57, 0, 0] }); for (let i = 0; i < 9; i++) add(g, capsule(.035, .09), ['#fff', '#58a6ff', '#ffd93b'][i % 3], Math.sin(i * .7) * .46, .61, Math.cos(i * .7) * .46, { r: [1.57, 0, i], flat: 1 }) }, cookieM = g => { const q = grp(g, 0, .5, 0); q.rotation.x = 1.1; add(q, cyl(.52, .52, .16, 28), '#dba05a'); for (const [x, z] of [[.18, .2], [-.22, .06], [.08, -.24], [-.1, .32], [.3, -.05]]) add(q, ball(.085, 10), '#5a3522', x, .09, z, { flat: 1 }) };
const plasterM = g => { const q = grp(g, 0, .5, 0); q.rotation.set(1.25, 0, .5); add(q, rbox(1.4, .1, .5, .05), '#ffc08a'); add(q, rbox(.46, .12, .5, .03), '#ffe8cf'); for (const x of [-.48, .48]) for (const z of [-.1, .1]) add(q, ball(.035, 8), '#d98a54', x, .05, z, { flat: 1 }) }, vitaM = g => { add(g, cyl(.42, .42, .9, 28), '#ffb01f', 0, .45); add(g, cyl(.46, .46, .22, 28), W, 0, 1); add(g, cyl(.425, .425, .4, 28), W, 0, .42); add(g, ball(.15, 14), '#ff9a2e', 0, .42, .37, { s: [1, 1, .5] }) }, maskM = g => { add(g, ball(.6, 24), W, 0, .5, 0, { s: [1, .72, .4] }); for (const y of [.36, .5, .64]) add(g, rbox(.8, .03, .06, .01), '#cfe6f7', 0, y, .22, { flat: 1 }); for (const s of [-1, 1]) add(g, torus(.22, .03), '#cfe6f7', s * .62, .5, 0) };
// 살 수 있는 것: [이름, 가게, 모양]
const ERI = {
  bread: ['빵', '빵집', breadM], donut: ['도넛', '빵집', donutM], cookie: ['쿠키', '빵집', cookieM],
  apple: ['사과', '마트', FOOD.apple[1]], banana: ['바나나', '마트', FOOD.banana[1]], berry: ['딸기', '마트', FOOD.berry[1]], carrot: ['당근', '마트', FOOD.carrot[1]], egg: ['달걀', '마트', FOOD.egg[1]],
  plaster: ['반창고', '병원', plasterM], vita: ['비타민', '병원', vitaM], mask: ['마스크', '병원', maskM]
};
// 사는 것 말고 하는 일
const ERJ = { wash: ['세차', '자동차를 깨끗하게 씻겨 줄래?', '#d3e8ff'], cheese: ['치즈 찾기', '치즈를 찾아서 데려와 줄래?', '#fff0b3'], cream: ['크림 찾기', '크림을 찾아서 데려와 줄래?', '#ffe1ef'] };
const ERKEY = [...Object.keys(ERI), ...Object.keys(ERJ)]; // 다른 기기에 번호로 보내므로 순서를 바꾸지 말고 뒤에만 더한다
const erGo = { 빵집: '무지개마을 빵집에 가자!', 마트: '마트에 가자!', 병원: '병원에 가자!' };
const erPic = k => ERI[k] ? thumb('er' + k, () => mk(ERI[k][2])) : k === 'wash' ? thumb('Bcar', BIG.car[2]) : thumb('dogp' + k, () => makeDog(DOGS.find(d => d.id === k)).g), erAsk = q => ERI[q.k] ? `${ERI[q.k][0]} ${NC[q.n]} 개 사다 줄래?` : ERJ[q.k][1];
const basketM = g => { add(g, cyl(.62, .46, .55, 22), '#e0a45e', 0, .28); for (const y of [.12, .32, .52]) add(g, torus(.5 + y * .24, .05), '#a5673f', 0, y, 0, { r: [1.57, 0, 0] }); add(g, torus(.56, .05, Math.PI), '#a5673f', 0, .5, 0) };

/* ---------- 누가 부탁할까: 접속한 가족, 마을에 사는 가족, 아무도 없으면 엄마나 아빠가 전화로 ---------- */
const isFam = n => { const me = N.me ?? 0; if (n === me) return false; if (typeof n !== 'string') return [3, 4, 5, 6].includes(n) || (N.me && n === 0) || kinB().includes(n); if (!TOWN[n]) return false; const a = relOf(n), b = relOf(me); return isMine(n) || kinCh(n) || (a && a[0] === me && a[1] !== '친구') || (b && b[0] === n && b[1] !== '친구') };
function erWho() { const on = Object.values(N.R).filter(r => isFam(r.d.n)); if (on.length) { const r = pick(on); return { who: r.d.n, id: r.id } } const f = Object.values(FR).filter(f => isFam(f.id) && !f.away); if (f.length) return { who: pick(f).id }; return { who: pick([3, 4].filter(n => n !== (N.me ?? 0))) } }
const erMax = () => S.errand.n < 3 ? 3 : S.errand.n < 8 ? 5 : 10;
function erNew() { let k; do k = pick(ERKEY); while (k === ER.last || (S.errand.n < 1 && !['apple', 'banana', 'berry', 'carrot'].includes(k))); ER.last = k; return { k, n: ERI[k] ? 1 + Math.random() * erMax() | 0 : 0, ...erWho() } } // 첫 심부름은 가까운 마트부터
const erName = q => q.id && N.R[q.id] ? nmOf(N.R[q.id].d) : nmOf({ n: q.who }), erFace = q => q.id && N.R[q.id] ? remoteFace(N.R[q.id]) : faceFor(q.who, npcWear(q.who)), erSay = q => (typeof q.who === 'number' ? iga(erName(q)) : '가족이') + ' 부탁이 있대!';
// 물건은 그림을 숫자만큼 늘어놓아 글을 몰라도 알 수 있다
const erShow = q => `<span class="ern${q.n < 4 ? " big" : ""}">${Array.from({ length: q.n || 1 }, () => `<img alt="" src="${erPic(q.k)}">`).join('')}</span>`;
let erT = 0;
function erRing(q = erNew()) {
  if (!$('invite').hidden) return; clearInterval(erT); let left = 24; $('invite').innerHTML = `<div class="erc"><div class="erw"><img alt="" src="${erFace(q)}"><b>${iga(erName(q))} 부탁이 있대!</b></div><div class="erb">${erShow(q)}<b>${erAsk(q)}</b></div><div class="askrow"><button data-er="0" aria-label="다음에">${ico('x')}</button><button data-er="1" class="ok" aria-label="좋아">${ico('check')}</button></div></div>`; $('invite').hidden = false; ringTone(); setTimeout(() => sayAs(voOf(q.who), erAsk(q), { head: erSay(q), keep: 1, must: 1 }), 900);
  const end = () => { clearInterval(erT); erT = 0; $('invite').hidden = true }; erT = setInterval(() => { if (--left < 0) end() }, 1000);
  $('invite').onclick = e => { const b = e.target.closest('[data-er]'); if (!b) { if (e.target.closest('.erb')) sayAs(voOf(q.who), erAsk(q), { must: 1 }); return } snd.tap(); end(); if (b.dataset.er === '0') { if (q.id) emote(22, q.id); return talk('알았어, 다음에 하자!') } if (q.id) emote(23, q.id); ER.q = q; MISS.errand.set = 1; startMission('errand') };
}

/* ---------- 심부름 한 번 ---------- */
const erAt = n => { const a = V.acts.find(a => a.name === n); if (a) return { x: a.x, z: a.z }; const l = nwSpot(n); return l ? { x: l[1], z: l[2] } : { x: 0, z: 9 } }; // 무지개마을은 가까이 가야 지어지므로, 아직 없으면 지도에 적힌 문 앞으로
// 다리를 건너야 하는 곳은 다리부터, 햇살마을을 오가야 하면 지도 단추가 반짝인다
const erVia = p => { if (P.ride?.kind === 'plane') return p; if (mapTip(p)) { leadMap(p); return null } const l = nextWay(p.x, p.z), w = l?.find((q, i) => { const d = Math.hypot(q[0] - P.x, q[1] - P.z), n = l[i + 1]; return d > 5 && !(n && Math.hypot(n[0] - P.x, n[1] - P.z) < Math.hypot(n[0] - q[0], n[1] - q[1])) }); /* 이미 지나온 길목은 건너뛰어, 화살표가 뒤를 가리키지 않는다 */ return w ? { x: w[0], z: w[1], to: p } : p };
const erFolk = () => { const q = ER.q, r = q.id && N.R[q.id]; if (r) return r.d.m === 0 && r.py < 1 && !atSea() ? { r, x: r.px, z: r.pz } : null; const f = FR[q.who]; return f && !f.away && !f.on ? { f, x: f.px, z: f.pz } : null };
const erTo = () => { const f = ER.q.id || FR[ER.q.who] ? erFolk() : null; if (f) return f; const h = HOUSES[myHouse()]; return h ? { x: h.x, z: h.z + 6 } : { x: -14, z: -18.2 } }; // 부탁한 사람이 마을에 있으면 그 사람에게, 없으면 우리 집 앞에
function erBack(end) {
  const who = () => typeof ER.q.who === 'number' && ER.q.id ? hante(erName(ER.q)) + ' 가져다주자!' : ER.q.id || FR[ER.q.who] ? '가족에게 가져다주자!' : '우리 집으로 가져가자!';
  return { t: ERI[ER.q.k] ? who : () => who().replace('가져다주자', '가자').replace('가져가자', '가자'), pic: () => erFace(ER.q), spot: () => { const p = erTo(); return p.f || p.r ? [p, erFace(ER.q)] : [p, housePic(myHouse() || 'home'), erFace(ER.q)] }, at: () => { const p = erTo(); if (p.f && near(p.x, p.z, 14)) { p.f.stay = 1; p.f.quiet = 4 } return erVia(p) }, ok: () => { const p = erTo(); return P.y < 1 && near(p.x, p.z, P.ride ? 7 : 3.2) }, done: erDone };
}
const hante = w => w + '한테';
MISS.errand = {
  name: '가족 심부름', c: '#ffe9d2', make: () => mk(g => { basketM(g); for (const [k, x, z] of [['apple', -.25, .1], ['bread', .22, -.12]]) { const q = grp(g, x, .5, z); q.scale.setScalar(.5); ERI[k][2](q) } }), ask: () => erRing(), end: '심부름 끝! 정말 잘했어!', steps: [],
  begin() {
    const q = ER.q ??= erNew(), k = q.k, I = ERI[k]; this.set = 0; ER.got = 0; ER.away = 0; clearInterval(erT);
    if (I) { const at = erAt(I[1]), spot = () => [at, nwSpot(I[1])[4](), erPic(k)]; this.steps = [{ t: erGo[I[1]], pic: () => erPic(k), spot, at: () => erVia(at), ok: () => P.y < 1 && near(at.x, at.z, P.ride ? 6 : 2.6), done: () => setTimeout(() => M.cur === 'errand' && erShop(1), 60) }, { t: () => `${NC[q.n]} 개를 담자!`, pic: () => erPic(k), spot, at: () => erVia(at), ok: () => { if (ER.got) return true; if (!near(at.x, at.z, 8)) ER.away = 1; else if (ER.away && $('panel').hidden && near(at.x, at.z, P.ride ? 6 : 2.6)) erShop(); return false } }, erBack()] }
    else if (k === 'wash') { const spot = () => [{ x: WASHAT[0], z: WASHAT[1] }, nwSpot('세차장')[4]()]; this.steps = [{ t: '세차장에 가자!', pic: () => erPic(k), spot, at: () => erVia({ x: WASHAT[0], z: WASHAT[1] }), ok: () => P.y < 1 && near(...WASHAT, P.ride ? 6 : 2.6), done: () => setTimeout(() => M.cur === 'errand' && !MINI && openWash('car'), 60) }, { t: '자동차를 깨끗하게 씻자!', pic: () => erPic(k), spot, at: () => erVia({ x: WASHAT[0], z: WASHAT[1] }), ok: () => ER.got }, erBack()] }
    else { const f = ER.dog = DOGS.find(d => d.id === k), [x, z] = pick([[19, -9], [-20.5, 12.5], [5, 40.5], [17, 20], [-22, 25]].filter(p => !near(...p, 14))); f.x = x; f.z = z; f.hold = 1e6; this.steps = [{ t: `${DOGS.find(d => d.id === k).name}, 어디 있니? 찾아보자!`, pic: () => erPic(k), spot: () => [f, erPic(k)], at: () => ({ x: f.x, z: f.z }), ok: () => { f.hold = 1e6; return P.y < 1 && near(f.x, f.z, P.ride ? 4.5 : 2.6) }, done() { f.hold = 0; f.fan = 1e6; f.k.happy = 3; bark(f.pitch); burst(V.sc, f.x, 1.5, f.z, ['#ff5a80', '#ff9cc6'], 16, 4, 3) } }, erBack()] }
    erHold(); erSign();
  },
  off() { erDrop(); if (SG.on) SG.b.visible = SG.m.visible = false; if (ER.dog) { ER.dog.hold = 0; ER.dog.fan = 5; ER.dog = null } if (!$('panel').hidden && $('panel').className.startsWith('mart er')) closePanel(true); ER.q = null }
};
/* ---------- 심부름을 받은 것을 글 없이도 알게: 손에 든 것, 머리 위 그림, 반짝이는 자리 ----------
   손: 사러 갈 때는 빈 바구니와 살 것을 그린 쪽지, 세차는 양동이, 강아지 찾기는 뼈다귀. 사고 나면 바구니가 찬다
   머리 위: 지금 갈 곳의 그림(가게, 찾을 강아지, 부탁한 사람이나 집). 그 자리에는 빛기둥과 별이 반짝인다
   걸음(steps)마다 spot()이 [자리, 그림, 구석에 얹을 작은 그림]을 돌려준다. 가게는 생김새가 비슷해서 살 것을 함께 그린다. 내 화면에서만 보인다. 길은 전처럼 강아지나 파랑새가 안내한다(guide.js) */
const SG = { on: 0, t: 0, key: '' }, bucketM = g => { add(g, cyl(.56, .42, .72, 22), '#58a6ff', 0, .36); add(g, torus(.56, .05), '#2f7bdc', 0, .72, 0, { r: [1.57, 0, 0] }); add(g, torus(.54, .045, Math.PI), '#dfe4f5', 0, .72, 0); for (const [x, z, r] of [[-.2, .1, .26], [.2, .12, .22], [0, -.2, .28], [.05, .1, .2]]) add(g, ball(r, 14), W, x, .76, z) }, boneM = g => { const q = grp(g, 0, .5, 0); q.rotation.z = .5; add(q, capsule(.13, .7), '#fff3dc', 0, 0, 0, { r: [0, 0, 1.57] }); for (const x of [-.45, .45]) for (const y of [-.15, .15]) add(q, ball(.2, 14), '#fff3dc', x, y) };
// 그림을 얹은 이름표: 바탕을 그리고, 그림 [주소, x, y, 크기]은 읽히는 대로 얹는다
function card(s, w, h, bg, l) { s.material.map?.dispose(); const x = s.material.map = canvasTex(w, h, bg), c = x.image.getContext('2d'); s.material.needsUpdate = true; for (const [u, a, b, z] of l) { const im = new Image(); im.onload = () => { c.drawImage(im, a, b, z, z); x.needsUpdate = true }; im.src = u } }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) }, spr = (g, o) => { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, ...o })); g.add(s); return s };
function erDrop() { const g = ER.bag; ER.bag = null; kid.hold = 0; if (!g) return; g.parent?.remove(g); g.traverse(m => { if (m.isSprite) { m.material.map?.dispose(); m.material.dispose() } }) }
function erHold(full) {
  erDrop(); const { k, n } = ER.q, g = ER.bag = grp(kid.arms[1], 0, -.5, 0), q = grp(g, .1, ERI[k] ? -.8 : k === 'wash' ? -.94 : -.38, .1); q.scale.setScalar(.75); g.scale.setScalar(.01); kid.hold = 1; SG.pop = 0;
  if (!ERI[k]) return k === 'wash' ? bucketM(q) : boneM(q); basketM(q);
  if (full) { for (let i = 0; i < Math.min(n, 5); i++) { const o = grp(q, Math.sin(i * 1.9) * .28, .42 + (i > 2 ? .24 : 0), Math.cos(i * 1.9) * .28); o.scale.setScalar(.42); ERI[k][2](o) } return }
  const c = Math.min(n, 5), r = Math.ceil(n / 5), w = c * 100 + 28, h = r * 100 + 28, s = spr(q, { depthTest: false, depthWrite: false }), z = n < 3 ? 1.45 : n < 4 ? 1.15 : .9; s.scale.set(w / 128 * z, h / 128 * z, 1); s.center.set(c > 2 ? .2 : .35, 0); s.renderOrder = 11; s.position.set(0, .5, 0);
  card(s, w, h, x => { x.fillStyle = '#fff'; x.strokeStyle = '#ffb01f'; x.lineWidth = 8; rr(x, 5, 5, w - 10, h - 10, 26); x.fill(); x.stroke() }, Array.from({ length: n }, (_, i) => [erPic(k), 16 + i % 5 * 100, 16 + (i / 5 | 0) * 100, 94]));
}
const erBag = () => erHold(1);
function erSign() { // 처음 한 번만 만든다
  SG.key = ''; SG.p = null; burst(V.sc, P.x, 2.4 + P.y, P.z, ['#ffd93b', '#fff3b8', '#ff9cc6'], 20, 4, 3); if (SG.on) return; SG.on = 1;
  const b = SG.b = spr(V.sc, { depthTest: false, depthWrite: false }), m = SG.m = grp(V.sc); b.renderOrder = 12; b.center.set(.5, 0); b.visible = m.visible = false;
  const fade = canvasTex(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,214,60,0)'); g.addColorStop(1, 'rgba(255,214,60,.85)'); c.fillStyle = g; c.fillRect(0, 0, w, h) }), flat = o => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, ...o });
  SG.beam = add(m, new T.CylinderGeometry(1.5, 1.5, 11, 28, 1, true), flat({ map: fade }), 0, 5.5, 0, { flat: 1 }); SG.rings = [0, .5].map(o => { const r = add(m, new T.RingGeometry(.82, 1, 40), flat({ color: '#ffb000' }), 0, .07, 0, { r: [-1.57, 0, 0], flat: 1 }); r.o = o; return r });
  const star = canvasTex(64, 64, c => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.57, r = i % 2 ? 12 : 27; c.lineTo(32 + Math.cos(a) * r, 33 + Math.sin(a) * r) } c.closePath(); c.fillStyle = '#ffd93b'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); c.fill() }); SG.stars = Array.from({ length: 9 }, (_, i) => { const s = spr(m, { map: star, depthWrite: false }); s.i = i; return s });
  V.steps.push(signStep);
}
function signStep(dt) {
  const s = M.cur === 'errand' && ER.q && step(), on = !!s?.spot; if (ER.bag) { const a = kid.arms[1]; SG.pop = Math.min(1, SG.pop + dt * 2.2); const e = SG.pop; ER.bag.scale.setScalar(Math.max(.01, e * (1 + Math.sin(e * 3.14) * .5))); ER.bag.rotation.set(-a.rotation.x, 0, -a.rotation.z); ER.bag.visible = !P.ride; kid.hold = P.ride ? 0 : 1 }
  SG.b.visible = SG.m.visible = on; if (!on) return; SG.t += dt; const [p, u, w] = s.spot(), b = SG.b, m = SG.m;
  if (u !== SG.key) { SG.key = u; SG.bt = 0; card(b, 200, 226, c => { c.fillStyle = '#fff'; c.strokeStyle = '#ffb01f'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(76, 184); c.lineTo(100, 219); c.lineTo(124, 184); c.stroke(); rr(c, 6, 6, 188, 180, 46); c.stroke(); c.fill(); c.beginPath(); c.moveTo(74, 180); c.lineTo(100, 214); c.lineTo(126, 180); c.fill() }, w ? [[u, 14, 8, 150], [w, 102, 96, 86]] : [[u, 20, 16, 160]]) }
  const e = SG.bt = Math.min(1, SG.bt + dt * 2.5), z = (SG.near = lerp(SG.near ?? 1, Math.hypot(p.x - P.x, p.z - P.z) < 7 ? .65 : 1, Math.min(1, dt * 5))) * (P.ride ? 3.2 : 2.7) * e * (1 + Math.sin(e * 3.14) * .35); b.scale.set(Math.max(.01, z), Math.max(.01, z * 1.13), 1); b.position.set(P.x, P.y + (P.ride ? 3.9 : 2.75) + Math.sin(SG.t * 3) * .1, P.z);
  const d = Math.hypot(p.x - P.x, p.z - P.z); if (!SG.p || Math.hypot(p.x - SG.p[0], p.z - SG.p[1]) > 6) SG.p = [p.x, p.z]; SG.p[0] = lerp(SG.p[0], p.x, Math.min(1, dt * 8)); SG.p[1] = lerp(SG.p[1], p.z, Math.min(1, dt * 8)); m.position.set(SG.p[0], 0, SG.p[1]);
  SG.beam.material.opacity = clamp((d - 2) / 8, .35, 1) * (.85 + Math.sin(SG.t * 4) * .15); for (const r of SG.rings) { const k = (SG.t * .7 + r.o) % 1; r.scale.setScalar(.5 + k * 2); r.material.opacity = 1 - k }
  for (const q of SG.stars) { const k = (SG.t * .32 + q.i / 9) % 1, a = q.i * 2.4 + SG.t * .8; q.position.set(Math.cos(a) * 1.7, .3 + k * 5.5, Math.sin(a) * 1.7); q.scale.setScalar(1.3 * Math.sin(k * 3.14) * (1 + Math.sin(SG.t * 9 + q.i) * .2)) }
}

/* ---------- 가게: 부탁받은 것을 숫자만큼 담는다 ---------- */
function erShop(first) {
  const q = ER.q; if (!q || ER.got || !ERI[q.k] || busy) return; if (P.ride) return dismount(() => erShop(first)); ER.away = 0; snd.door(); ER.in = 0; const shop = ERI[q.k][1], l = shuf([q.k, ...shuf(Object.keys(ERI).filter(k => k !== q.k && ERI[k][1] === shop)).slice(0, 2)]);
  panel(shop, `<div class="shelf">${l.map(k => `<button data-erf="${k}" aria-label="${ERI[k][0]}"><img alt="" src="${erPic(k)}"></button>`).join('')}</div><div class="martrow"><div class="erl"><img class="fc" alt="" src="${erFace(q)}"><span class="ern">${Array.from({ length: q.n }, () => `<img alt="" src="${erPic(q.k)}">`).join('')}</span></div><button data-erpay class="ok" aria-label="다 담았어요" disabled>${ico('check')}</button></div>`, 'mart er'); if (first !== 1) say(`${NC[q.n]} 개를 담자!`);
}
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('[data-erf],[data-erpay]'), q = ER.q; if (!b || !q || ER.got) return; const im = $('pbody').querySelectorAll('.ern img');
  if ('erpay' in b.dataset) { ER.got = 1; snd.yay(); closePanel(true); erBag(); cheer(1.4); return }
  const k = b.dataset.erf; if (k !== q.k) { snd.no(); b.classList.remove('nono'); void b.offsetWidth; b.classList.add('nono'); return say(`${ERI[k][0]}! 오늘은 다른 걸 찾아보자!`) } if (ER.in >= q.n) { snd.no(); return say('다 담았어! 초록 단추를 눌러 봐!') }
  const i = ER.in++; snd.star(); say(NUMK[i + 1] + '!'); flyTo(b.firstChild, im[i], () => im[i].classList.add('on')); if (ER.in === q.n) { const p = $('pbody').querySelector('[data-erpay]'); p.disabled = false; p.classList.add('hint'); setTimeout(() => ER.q === q && !ER.got && !$('panel').hidden && say('다 담았어! 초록 단추를 눌러 봐!'), 1100) }
});
function erDone() {
  const q = ER.q, p = erTo(), f = p.f; if (P.ride && P.y < 1) dismount(); S.errand = { n: S.errand.n + 1 }; save('errand', S.errand); if (q.id && N.R[q.id]) emote(21, q.id); if (f) { f.stay = 5; f.quiet = 7; f.k.pose = 'cheer'; f.pt = 4 } burst(V.sc, p.x, 2.6, p.z, ['#ff5a80', '#ff9cc6', '#ffd93b'], 30, 5, 5);
  const t = $('erthx'); t.innerHTML = `<div><img alt="" src="${erFace(q)}"><i>${ico('heart')}</i><b>고마워!</b></div>`; t.hidden = false; clearTimeout(erDone.t); erDone.t = setTimeout(() => t.hidden = true, 4200);
}

/* ---------- 부모님이 직접 부탁하기: 가까이 있는 친구의 단추 줄에서 ---------- */
let erRq = null;
NB.push(['err', 'basket', '심부름 부탁']);
function openErAsk(id) { erRq = { id }; panel('무엇을 부탁할까요?', `<div class="cards">${ERKEY.map(k => `<button data-erq="${k}" style="background:${ERJ[k]?.[2] || '#fff3e0'}"><img alt="" src="${erPic(k)}"><b>${ERI[k]?.[0] || ERJ[k][0]}</b></button>`).join('')}</div>`, 'miss'); say('무엇을 부탁할까?') }
const erSend = () => { const { id, k, n } = erRq, r = N.R[id]; closePanel(true); if (!r) return talk('친구가 나갔나 봐!'); emote(1000 + ERKEY.indexOf(k) * 20 + n, id); snd.star(); talk('부탁을 보냈어!') };
$('pbody').addEventListener('click', e => { const b = e.target.closest('[data-erq],[data-ern]'); if (!b || !erRq) return; snd.tap(); if (b.dataset.ern) { erRq.n = +b.dataset.ern; return erSend() } const k = erRq.k = b.dataset.erq; erRq.n = 0; if (!ERI[k]) return erSend(); panel(`${ERI[k][0]} 몇 개?`, `<div class="erns">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button data-ern="${n}">${n}</button>`).join('')}</div>`, 'miss'); say('몇 개?') });
// 다른 기기에서 온 신호: 21 가져다줬다, 22 다음에, 23 좋아, 1000부터 부탁. 처리했으면 true
function erGot(r, k) {
  if (k === 21) { snd.yay(); burst(V.sc, P.x, 3, P.z, ['#ff5a80', '#ff9cc6'], 26, 4, 3); talk(iga(nmOf(r.d)) + ' 심부름을 해 줬어!', true); say('심부름을 해 줬어!'); return true } if (k === 22) { talk('다음에 한대!'); return true } if (k === 23) { snd.star(); talk('심부름을 간대!'); return true }
  if (!(k >= 1000 && k < 1000 + ERKEY.length * 20)) return false; const key = ERKEY[(k - 1000) / 20 | 0], n = (k - 1000) % 20; if (ERI[key] ? n < 1 || n > 10 : n) return true; if (!started || M.cur || RC || CALL || onStage() || boatRide() || atSea() || !$('invite').hidden || !$('draw').hidden) { emote(22, r.id); return true } if (!$('panel').hidden) closePanel(true); if (!$('phone').hidden) closePhone(); erRing({ k: key, n, who: r.d.n, id: r.id }); return true;
}
share({ SG, ER, ERI, erVia, basketM, erAt, isFam });
})();
