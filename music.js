// 배경 음악, 주변 소리, 발소리. 음악은 tune/*.mp3이고, 만드는 방법은 tools/music/README.md
/* 어디에 있는지를 보고 저절로 고른다. 새 마을이나 놀이는 아래 한 가지만 하면 된다
   - 마을: TUNES에 마을 이름(TOWNS의 이름)으로 곡을 넣는다. 다른 마을 곡을 같이 쓰려면 TOWNS.이름.tune = 'sun'
   - 놀이 화면: openMini(m) 전에 m.tune = 'battle'. 음악이 없어야 하면 m.tune = 'none'. 적지 않으면 'play'
   - 그 밖(물속, 몬스터가 쳐들어온 동안): tuneAt(() => 물속인가 && 'deep'). 이름을 돌려주는 동안 그 곡이 먼저 나온다
   - 그곳에서 나는 소리(병원의 삐 소리, 놀이터의 웃음): m.air = 'hospital'. 이름은 아래 AIR에 있다
   말소리가 나오면 음악이 작아지고, 친구와 이어져 있으면 더 작아지고, 내 마이크를 켜면 음악이 꺼진다(음악이 마이크로 다시 들어가지 않게) */
let soundPrefs; // 다른 파일도 읽고 바꾸는 값: { v: 음악 크기 0~3, a: 주변 소리 0/1 }
(() => {
share({ tuneAt, tuneNow, musicSet, musicFlip, stepKind });
const PAD = .1, VOL = [0, .12, .22, .36], RULES = []; // PAD: 파일 앞뒤에 덧붙은 이음매(초)
// len: 한 바퀴의 길이(초). v: 곡마다 크기 맞추기, on: 쉬지 않고 이어지는 곡
const TUNES = {
  main: { len: 73.84615 }, rain: { len: 65.45455 }, sun: { len: 66.20690 }, dino: { len: 76.8 }, park: { len: 54 }, candy: { len: 68.57143 }, sea: { len: 68.57143 }, home: { len: 68.57143, v: .85 }, play: { len: 65.08475, v: .7, on: 1 }, battle: { len: 55.65217, v: .9, on: 1 },
  kids: { len: 24 }, crowd: { len: 24 } // 곡이 아니라 아이들과 사람들 소리(아래 loopTo)
};
soundPrefs = Object.assign({ v: 2, a: 1 }, raw('music', {}));
function musicSet(k, v) { soundPrefs[k] = v; if (k === 'v' && v) soundPrefs.was = v; rawSave('music', soundPrefs); tick() }
function musicFlip() { musicSet('v', soundPrefs.v ? 0 : soundPrefs.was || 2) }
function tuneAt(f) { RULES.push(f) }

/* ---------- 어떤 곡을 틀까 ---------- */
const shown = id => !$(id).hidden, sleeping = () => $('night').classList.contains('on');
const quiet = () => !started || !soundOn || document.hidden || shown('bye') || micOpen() || CALL; // 음악도 주변 소리도 멈출 때
function tuneNow() {
  if (quiet() || song || shown('piano') || sleeping()) return null; for (const f of RULES) { const k = f(); if (k) return k === 'none' ? null : k }
  if (mode === 'mini') { const k = MINI?.tune || 'play'; return k === 'none' ? null : k } if (mode === 'home') return 'home'; if (mode !== 'town') return 'play'; if (onPu()) return null; // 푸의 꽃동산에는 그곳의 음악이 따로 있다
  if (boatRide() || atSea()) return 'sea'; const t = townAt(P.x, P.z), k = TOWNS[t]?.tune || t; return TUNES[k] ? k : 'main';
}

/* ---------- 음악 틀기 ---------- */
const bufs = new Map(), at = {}; let B = null, cur = null, want = null, wantT = 0, rest = 0, again = 0, playId = 0;
async function fetchTune(k) { // 한 번 받은 곡은 기기에 두고 다시 받지 않는다. 곡을 고치면 tune-1의 숫자를 올린다
  const u = `tune/${k}.mp3`; let box = null, r = null; try { box = await caches.open('tune-1'); r = await box.match(u) } catch { }
  if (!r) { r = await fetch(u); if (!r.ok) throw Error(u); box?.put(u, r.clone()).catch(() => { }) } return r.arrayBuffer();
}
const unpack = b => new Promise((ok, no) => { let c; try { c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 32000) } catch { c = ac() } c.decodeAudioData(b, ok, no) });
function tuneBuf(k) { // 풀어 놓은 곡은 자리를 많이 차지해서 두 곡만 둔다
  let p = bufs.get(k); if (p) bufs.delete(k); else {
    p = fetchTune(k).then(unpack); p.catch(() => setTimeout(() => bufs.get(k) === p && bufs.delete(k), 15000));
  } bufs.set(k, p); while (bufs.size > 2) bufs.delete(bufs.keys().next().value); return p;
}
// 소리 길: 곡 -> 밤에는 부드럽게(lp) -> 음악 크기(m) -> 게임 소리(out). 주변 소리는 a로 모은다. 아이폰에서 소리 장치가 새로 만들어지면 다시 잇는다
function bus() {
  const c = ac(); if (B?.c === c) return B; B = { c, lp: c.createBiquadFilter(), m: c.createGain(), a: c.createGain(), w: null }; B.lp.type = 'lowpass'; B.lp.frequency.value = 12000; B.m.gain.value = B.a.gain.value = 0; B.lp.connect(B.m).connect(out(c)); B.a.connect(out(c)); cur = null; return B;
}
const to = (p, v, s = .4) => { if (p.to === v) return; p.to = v; p.setTargetAtTime(v, B.c.currentTime, s) };
const where = q => { const l = TUNES[q.k].len; return (q.from + (B.c.currentTime - q.t0)) % l };
function fade(s = .5) { const q = cur; if (!q) return; cur = null; at[q.k] = where(q); q.g.gain.setTargetAtTime(0, B.c.currentTime, s / 3); try { q.s.stop(B.c.currentTime + s * 2) } catch { } }
async function play(k) {
  const id = ++playId; let b; try { b = await tuneBuf(k) } catch (e) { return void console.warn('net tune', e?.message) } if (id !== playId || cur || want !== k || tuneNow() !== k || !soundPrefs.v) return; // 받는 동안 다른 곳으로 갔으면 틀지 않는다
  bus(); const c = B.c, s = c.createBufferSource(), g = c.createGain(), t = TUNES[k], from = at[k] || 0; s.buffer = b; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + t.len; g.gain.value = 0; g.gain.setTargetAtTime(t.v || 1, c.currentTime, from ? .5 : .12); s.connect(g).connect(B.lp); s.start(0, PAD + from); cur = { k, s, g, t0: c.currentTime, from };
}
const talking = () => saying.length > 0 || !!window.speechSynthesis?.speaking;
let last = 0;
function tick() {
  const t = performance.now(), dt = Math.min(1, (t - last) / 1000); last = t; const k = soundPrefs.v ? tuneNow() : null;
  if (k !== want) { want = k; wantT = k && cur && mode === 'town' ? 1.2 : 0; rest = again = 0; playId++ } // 마을 경계에서 왔다 갔다 해도 곡이 자꾸 바뀌지 않게 조금 기다린다
  if (!started || !AC) return; if (AC.state !== 'running' && !document.hidden) return; bus(); const n = weather === 'night' && mode === 'town', s = talking();
  to(B.lp.frequency, n ? 1500 : 12000, .8); to(B.m.gain, VOL[soundPrefs.v] * (s ? .4 : 1) * (inCall() ? .7 : 1) * (n ? .8 : 1), s ? .06 : .5); wantT = Math.max(0, wantT - dt); rest = Math.max(0, rest - dt);
  if (cur && cur.k !== want && !wantT) fade(want ? .7 : .4);
  // 두 바퀴 돌면 잠깐 쉬면서 새소리와 파도 소리만 들려준다
  if (cur && !TUNES[cur.k].on && B.c.currentTime - cur.t0 > TUNES[cur.k].len * 2 - cur.from) { const q = cur.k; fade(2.5); at[q] = 0; rest = 20; again = 0 } 
  again = Math.max(0, again - dt); if (!cur && want && !rest && !wantT && !again) { again = 20; play(want) } // 못 받았으면 20초 뒤에 다시 받아 본다
  around(dt, s, n);
}

/* ---------- 주변 소리: 파도, 새, 갈매기, 풀벌레, 눈바람. 모두 그때그때 만들어 낸다 ---------- */
let call = 2, call2 = 5, call3 = 2;
const hiss = c => { const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; p = .97 * p + .1 * w; d[i] = p + w * .12 } for (let i = 0, n = c.sampleRate * .2 | 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k) } return b }; // 바닥이 묵직한 쉬이 소리
function winds() { // 바람과 파도는 늘 도는 소리 하나씩이고, 크기만 바꾼다. 파도는 느린 물결 둘이 크기를 밀고 당긴다
  if (B.w) return B.w; const c = B.c, b = hiss(c), lane = (type, f, q) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(B.a); s.start(0, Math.random() * 4); return { g: g.gain, l, g0: g } };
  const swell = (par, f, d) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = d; o.connect(g).connect(par); o.start() };
  const sea = lane('lowpass', 750, .3), sw = c.createGain(); sea.g0.disconnect(); sea.g0.connect(sw).connect(B.a); sw.gain.value = .55; swell(sw.gain, .11, .3); swell(sw.gain, .073, .15); swell(sea.l.frequency, .11, 320); const wind = lane('bandpass', 420, 1.1); swell(wind.l.frequency, .09, 170); const roof = lane('lowpass', 520, .2), hum = lane('lowpass', 190, .4), wash = lane('bandpass', 1100, .6); B.n = b; return B.w = { sea: sea.g, wind: wind.g, roof: roof.g, hum: hum.g, wash: wash.g, washF: wash.l.frequency };
}
function chirp(f, f2, t, len, v, pan = 0, type = 'sine') { // 새소리 한 마디. 왼쪽, 오른쪽에서 들린다
  const c = B.c, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f2, s + len); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + Math.min(.02, len * .3)); g.gain.linearRampToValueAtTime(0, s + len); o.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(B.a) } else g.connect(B.a); o.start(s); o.stop(s + len + .02);
}
const CRY = {
  tweet(p, v) { const f = rnd(2500, 3500), n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) chirp(f * rnd(.95, 1.1), f * rnd(1.15, 1.45), i * .13, .08, v, p) },
  trill(p, v) { const f = rnd(3000, 3900); for (let i = 0; i < 7; i++) chirp(f, f * .82, i * .06, .05, v * .8, p); chirp(f * .9, f * 1.25, .46, .16, v, p) },
  cuckoo(p, v) { chirp(700, 690, 0, .2, v * 1.3, p); chirp(560, 550, .32, .32, v * 1.3, p) },
  gull(p, v) { const n = 2 + Math.random() * 2 | 0; for (let i = 0; i < n; i++) { chirp(1050, 1500, i * .38, .1, v * .55, p, 'triangle'); chirp(1500, 880, i * .38 + .09, .22, v * .55, p, 'triangle') } },
  whoop(p, v) { const f = rnd(420, 560); for (let i = 0; i < 4; i++) chirp(f * (1 + i * .12), f * (1.45 + i * .15), i * .2, .15, v, p) }, // 공룡 마을의 숲속 새
  frog(p, v) { for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) chirp(330, 260, i * .42 + j * .035, .03, v * .9, p, 'triangle') },
  cricket(p, v) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) chirp(4300, 4250, i * .34 + j * .045, .03, v * .5, p) },
  owl(p, v) { chirp(400, 380, 0, .22, v, p); chirp(390, 370, .34, .14, v * .8, p); chirp(400, 360, .56, .42, v, p) }
};
const BIRDS = { main: ['tweet', 'tweet', 'trill'], rain: ['cuckoo', 'trill', 'tweet'], sun: ['gull', 'tweet', 'trill'], dino: ['whoop', 'whoop', 'trill'], sea: ['gull'] };
// 물가까지의 거리. 배를 타거나 바다 위면 0
function shoreD() { let d = 99; if (boatRide()) return 0; for (const c of [LAND.main, N2, ...SEA.isles]) { const q = -landGap(c, P.x, P.z); if (q > -3) d = d === 99 ? q : Math.max(d, q) } return d === 99 ? 0 : Math.max(0, d) }
/* ---------- 장소마다 나는 소리 ---------- */
/* hum 낮게 웅(기계, 물속), wash [크기, 높이] 물이나 지글지글, sea 파도, wind 바람, kids 노는 아이들, crowd 사람들 웅성웅성(tools/music/crowd.py),
   bit [몇 초부터, 몇 초까지, [가끔 나는 소리들], 크기], in: 1 문을 열고 들어가는 곳(장면이 바뀔 때 문이 열린다). 말소리를 들어야 하니 모두 아주 작게 */
const AIR = {
  home: { bit: [7, 15, ['out'], .012] }, hospital: { in: 1, hum: .03, crowd: .05, bit: [4, 7, ['beep'], .012] }, vet: { in: 1, hum: .02, crowd: .04, bit: [6, 11, ['pup', 'tweet'], .014] },
  shop: { in: 1, crowd: .15, bit: [8, 15, ['ding'], .014] }, kitchen: { in: 1, wash: [.03, 3800], bit: [1.6, 4, ['bub'], .016] }, office: { in: 1, hum: .03, crowd: .05, bit: [2, 5, ['type'], .03] },
  museum: { in: 1, hum: .02, crowd: .05, bit: [5, 10, ['echo'], .03] }, class: { in: 1, kids: .07 }, lab: { in: 1, hum: .03, bit: [2, 5, ['bub', 'bub', 'beep'], .012] }, work: { in: 1, hum: .03, bit: [3, 7, ['hammer', 'beep'], .014] },
  tank: { in: 1, hum: .03, wash: [.025, 700], bit: [1, 3, ['bub'], .018] }, deep: { hum: .05, bit: [1.2, 3.5, ['bub', 'bub', 'bub', 'whale'], .018] }, space: { hum: .04, bit: [3, 7, ['star', 'star', 'beep'], .012] },
  site: { wind: .025, bit: [2.5, 6, ['hammer', 'hammer', 'clink'], .03] }, road: { hum: .04, bit: [3.5, 8, ['car'], .05] }, bus: { hum: .06, crowd: .06 }, bath: { bit: [1.5, 4, ['drip'], .016] }, party: { crowd: .1, kids: .07 },
  beach: { sea: .06, kids: .1, bit: [6, 12, ['gull'], .02] }, isle: { sea: .05 }, field: { wind: .02, bit: [3, 7, ['tweet', 'trill'], .02] }, park: { kids: .2, crowd: .16 }, camp: { wash: [.03, 2600], bit: [.5, 1.6, ['fire', 'fire', 'fire', 'cricket', 'owl'], .035] }, cafe: { in: 1, kids: .2, crowd: .09, bit: [5, 10, ['ding'], .012] }
};
// 마을에서 가까이 가면 커지는 소리 [x, z, 들리는 거리, 소리]. 아이들과 사람들 소리는 밤과 비 오는 날, 몬스터가 온 동안에는 나지 않는다
const SPOT = [
  [...SQ.yard, 22, { kids: .26 }], [33, 34, 18, { kids: .24 }], [19, -139, 18, { kids: .28 }], [9, -22, 13, { crowd: .22 }], [-9, -119, 11, { crowd: .18 }], [23, -119, 11, { crowd: .18 }], [26, -169, 18, { wash: [.07, 1300] }], [8.5, -168, 13, { kids: .2 }], [-6.6, -91, 10, { wash: [.03, 800] }],
  [-24, -38, 15, { bit: ['clink', .03] }], [...DIGP, 17, { bit: ['hammer', .03] }], [-40, -20, 20, { hum: .09 }], [PKC.x, PKC.z, PKC.r + 14, { kids: .22, crowd: .18 }], [56, -162, 15, { wash: [.05, 2600], bit: ['fire', .07], night: 1 }] // 캠핑장 모닥불: 밤에도 타닥타닥
];
function puff(f, f2, t, len, v, pan = 0, soft = .2) { // 쉭, 톡: 걸러 낸 바람 소리 한 번
  const c = B.c, n = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), s = c.currentTime + t; n.buffer = B.n; l.type = 'bandpass'; l.Q.value = .8; l.frequency.setValueAtTime(f, s); l.frequency.exponentialRampToValueAtTime(f2, s + len); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + len * soft); g.gain.linearRampToValueAtTime(0, s + len); n.connect(l).connect(g);
  if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(B.a) } else g.connect(B.a); n.start(s, Math.random() * 3); n.stop(s + len + .02);
}
Object.assign(CRY, {
  out(p, v) { if (weather === 'night') CRY.cricket(p, v * .8); else if (weather === 'sun') { const f = rnd(1500, 2000); for (let i = 0; i < 3; i++) chirp(f, f * 1.2, i * .16, .1, v, p) } }, // 창밖에서 작게
  beep(p, v) { chirp(880, 880, 0, .14, v, p); chirp(880, 880, .3, .14, v * .7, p) }, ding(p, v) { chirp(1320, 1320, 0, .3, v, p); chirp(1760, 1760, .14, .5, v * .8, p) }, star(p, v) { [1568, 2093, 2637].forEach((f, i) => chirp(f, f, i * .13, .35, v * .8, p)) },
  bub(p, v) { const n = 2 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { const f = rnd(260, 520); chirp(f, f * 2, i * .12, .09, v, p) } }, drip(p, v) { chirp(700, 1500, 0, .06, v, p); chirp(650, 1400, .22, .05, v * .4, p) }, whale(p, v) { chirp(150, 260, 0, 1.3, v, p); chirp(260, 190, 1.3, 1.2, v, p) },
  pup(p, v) { for (const t of [0, .28]) chirp(520, 300, t, .12, v, p, 'triangle') }, type(p, v) { const n = 4 + Math.random() * 5 | 0; for (let i = 0; i < n; i++) puff(2600, 2000, i * .13 + rnd(0, .05), .03, v, p) }, echo(p, v) { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) puff(700, 420, i * .5 + j * .13, .09, v / (1 + j * 1.6), p) },
  fire(p, v) { const n = 1 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) { const f = rnd(1400, 3600); puff(f, f * .5, rnd(0, .35), rnd(.012, .035), v * rnd(.5, 1.3), p * .4, .05) } },
  hammer(p, v) { for (let i = 0; i < 3; i++) { puff(900, 500, i * .42, .07, v, p, .05); chirp(330, 240, i * .42, .07, v * .5, p, 'triangle') } }, clink(p, v) { for (let i = 0; i < 3; i++) { chirp(1900, 1850, i * .5, .25, v * .35, p); chirp(2870, 2800, i * .5, .15, v * .2, p) } }, car(p, v) { puff(350, 800, 0, 1, v, -.7, .9); puff(800, 260, .9, 1.3, v, .7, .1) }
});
const LOOPS = {}; // 아이들과 사람들 소리는 파일이라, 들릴 때 받고 다 지나가면 치운다
function loopTo(k, v, dt) {
  let l = LOOPS[k]; if (l && l.c !== B.c) l = LOOPS[k] = null; // 소리 장치가 새로 만들어졌다
  if (!l) { if (!v) return; const q = LOOPS[k] = { c: B.c, rest: 0 }; fetchTune(k).then(unpack).then(b => { if (LOOPS[k] !== q || B.c !== q.c) return; const s = B.c.createBufferSource(), g = B.c.createGain(); s.buffer = b; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + TUNES[k].len; g.gain.value = 0; s.connect(g).connect(B.a); s.start(0, PAD + Math.random() * 20); q.s = s; q.g = g }).catch(e => { console.warn('net air', e?.message); setTimeout(() => { if (LOOPS[k] === q) LOOPS[k] = null }, 20000) }); return }
  if (!l.g) return; to(l.g.gain, v, .5); l.rest = v ? 0 : l.rest + dt; if (l.rest > 12) { l.s.stop(); l.g.disconnect(); LOOPS[k] = null }
}
const inTown = () => mode === 'town' || (mode === 'mini' && MINI?.sc === V.sc); // 그네처럼 마을에서 그대로 하는 놀이
const airNow = () => mode === 'home' ? (H.who === 'moon' ? 'space' : 'home') : mode === 'bus' ? 'bus' : mode === 'lab' ? 'work' : mode === 'stage' ? (document.body.dataset.cs ? 'shop' : 'home') : mode === 'mini' && !inTown() ? MINI?.air : null;
function around(dt, s, n) {
  const on = soundPrefs.a && !quiet(); to(B.a.gain, on ? (s ? .5 : 1) * (inCall() ? .6 : 1) : 0, s ? .08 : .4); if (!on && !B.w) return; const w = winds(), town = inTown() && !onPu(), near = town ? Math.max(0, 1 - shoreD() / 24) ** 1.6 * (P.y > 4 ? .4 : 1) : 0, wet = weather === 'rain', cold = weather === 'snow';
  const ak = airNow(), a = on && !sleeping() && AIR[ak] || {}, mix = { hum: a.hum || 0, kids: a.kids || 0, crowd: a.crowd || 0 }; let wash = a.wash, spot = null;
  if (on && town && P.y < 6) for (const [x, z, r, q] of SPOT) { const d = Math.hypot(P.x - x, P.z - z); if (d >= r) continue; const k = (1 - d / r) ** .8; for (const i in mix) if (q[i] && (i === 'hum' || !(n || wet || RAID?.on))) mix[i] = Math.max(mix[i], q[i] * k); if (q.wash) wash = [q.wash[0] * k, q.wash[1]]; if (q.bit) spot = [q.bit[0], q.bit[1] * k, q.night] }
  to(w.sea, near * .1 || a.sea || 0, .6); to(w.wind, town && cold ? .09 : P.ride?.kind === 'plane' && P.y > 4 ? .12 : a.wind || 0, .8); to(w.roof, (mode === 'home' || a.in) && wet ? .07 : 0, .6);
  to(w.hum, mix.hum, .6); if (wash) to(w.washF, wash[1], .1); to(w.wash, wash?.[0] || 0, .6); loopTo('kids', mix.kids, dt); loopTo('crowd', mix.crowd, dt); if (!on || s) return;
  const k = boatRide() || atSea() ? 'sea' : townAt(P.x, P.z), pan = () => rnd(-.8, .8);
  if (a.bit && (call3 -= dt) < 0) { call3 = rnd(a.bit[0], a.bit[1]); CRY[pick(a.bit[2])](pan(), a.bit[3]) } if (!town) return;
  if (spot && (!n || spot[2]) && (call3 -= dt) < 0) { call3 = spot[2] ? rnd(.25, 1.1) : rnd(3, 7); CRY[spot[0]](pan(), spot[1]) }
  if ((call -= dt) < 0) { call = n ? rnd(1.6, 3) : rnd(3, 8); if (n) { if (!(k === 'sea')) CRY.cricket(pan(), .02) } else if (wet) { if (k !== 'sea' && Math.random() < .5) CRY.frog(pan(), .035) } else if (!cold) CRY[pick(BIRDS[TOWNS[k]?.birds || k] || BIRDS.main)](pan(), .03) }
  if ((call2 -= dt) < 0) { call2 = rnd(14, 26); if (n) CRY.owl(pan(), .035); else if (near > .35 && !wet && !cold) CRY.gull(pan(), .03) }
}

/* ---------- 발소리: 밟은 곳마다 다르다 ---------- */
// 길은 땅에 깔린 납작한 판이라, 마을이 지어진 다음 한 번 훑어서 자리를 적어 둔다
let pads = [], padKey = '';
const DOWN = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 4);
const padsNow = () => {
  const l = Object.values(TWN), key = l.map(t => +t.on + ':' + t.todo.length).join(); if (key === padKey || l.some(t => t.on && t.todo.length)) return pads; padKey = key; pads = []; const b = new T.Box3();
  V.sc.updateMatrixWorld(); V.sc.traverseVisible(o => {
    if (!o.isMesh || o.isInstancedMesh || o.castShadow || o.material.transparent || !o.material.color) return; const g = o.geometry, t = g.type; if (t === 'RingGeometry' || t === 'CircleGeometry' || g.attributes.position.count > 3000) return;
    g.boundingBox || g.computeBoundingBox(); b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (b.max.y > .25 || b.max.y < .01 || b.max.y - b.min.y > .14 || (b.max.x - b.min.x) * (b.max.z - b.min.z) < 4) return;
    const h = o.material.color.getHSL({}), q = g.boundingBox, box = t === 'BoxGeometry' && q; // 네모난 판은 크기로, 나머지(고리 모양 찻길, 여럿을 합친 길)는 위에서 내려다보고 안다
    pads.push({ b: b.clone(), m: box && o.matrixWorld.clone().invert(), y: b.max.y, k: h.s < .2 || h.l < .5 ? 'stone' : 'path', has: () => box ? pv.x >= q.min.x && pv.x <= q.max.x && pv.z >= q.min.z && pv.z <= q.max.z : (DOWN.ray.origin.set(P.x, 3, P.z), DOWN.intersectObject(o, false).length > 0) });
  }); pads.sort((a, b) => b.y - a.y); return pads;
}, pv = new T.Vector3();
function stepKind() {
  if (mode === 'home') return 'wood'; if (mode !== 'town') return 'path'; if (onPier() || brOn() || (Math.abs(P.x - N2.x) < 4 && P.z < -60 && P.z > -82)) return 'wood'; if (weather === 'snow') return 'snow'; if (weather === 'rain' && Math.random() < .35) return 'wet';
  for (const p of padsNow()) { if (P.x < p.b.min.x || P.x > p.b.max.x || P.z < p.b.min.z || P.z > p.b.max.z) continue; if (p.m) pv.set(P.x, p.y, P.z).applyMatrix4(p.m); if (p.has()) return p.k }
  return shoreD() < 5.5 ? 'sand' : 'grass';
}
const STEPS = {
  grass: r => noise(0, .08, 900 * r, .075, 500), path: r => { noise(0, .05, 1500 * r, .07, 800); tone(150 * r, 90, 0, .05, 'sine', .07) }, stone: r => { noise(0, .03, 2300 * r, .08, 1500); tone(230 * r, 150, 0, .045, 'triangle', .07) },
  wood: r => { tone(210 * r, 130, 0, .07, 'sine', .15); noise(0, .03, 800 * r, .06) }, sand: r => noise(0, .15, 2600 * r, .055, 1300), snow: r => { noise(0, .07, 1700 * r, .09, 1100); noise(.06, .09, 2400 * r, .07, 1400) }, wet: r => { noise(0, .1, 1300 * r, .09, 500); tone(420 * r, 900, .03, .06, 'sine', .035) }
};
let foot = 0; snd.step = () => { foot ^= 1; STEPS[stepKind()]((foot ? 1 : .88) * rnd(.94, 1.06)) };

/* ---------- 늘 살펴보기 ---------- */
document.addEventListener('visibilitychange', tick); setInterval(tick, 200);
share({ TUNES, BIRDS, AIR, airNow });
})();
