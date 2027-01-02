// 공통 도구: 저장, 소리, 말하기, 3D 모양
/* 파일마다 (() => { ... })() 안에 있어서, 그 안에서 만든 이름은 다른 파일과 부딪치지 않는다. 다른 파일이 쓸 이름만 share({ 이름 })로 내놓는다.
   다른 파일이 값을 바꾸기까지 하는 이름은 파일 맨 위, 괄호 밖의 let으로 둔다. 규칙과 검사는 tools/check/README.md */
const SHARED = new Set(), share = o => { for (const k in o) { if (SHARED.has(k)) console.error('이름 겹침: ' + k); SHARED.add(k); Object.defineProperty(window, k, { value: o[k], writable: true, configurable: true, enumerable: true }) } };
let ACCT, saveOff = 0, soundOn, AC, gameVol = 1, toastT, sndAt = -9e9; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ tone, noise, talk, mat, tube, add, canvasTex, glowTex, sign });
const T = THREE, $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const raw = (k, d = null) => { try { return JSON.parse(localStorage.getItem('tt-' + k)) ?? d } catch { return d } }, rawSave = (k, v) => { try { v == null ? localStorage.removeItem('tt-' + k) : localStorage.setItem('tt-' + k, JSON.stringify(v)); return true } catch { return false } };
/* 기록 자리: 구글로 로그인했거나 직접 만든 캐릭터면 캐릭터마다 따로(@번호:이름) 쌓는다. 로그인하지 않은 기본 캐릭터는 전처럼 기기에 하나로 쌓는다 */
ACCT = raw('acct');
const PERCH = ['stars', 'own', 'food', 'pet', 'robot', 'mycar', 'hero', 'num', 'sea', 'stack', 'built', 'toys', 'garden', 'home', 'errand', 'opn', 'nt', 'mail', 'raid', 'study', 'park', 'candy', 'pay', 'cls', 'rst', 'hi', 'camp'], PICS = ['art', 'draft', 'stick', 'stn', 'album', 'sand'], slotOf = c => ACCT || typeof c === 'string' ? `@${c || 0}:` : '';
// PERCH는 계정에도 올리고, PICS(그림과 사진)는 캐릭터마다 나누되 이 기기에만 둔다
const keyOf = k => { if (/^wear/.test(k)) { const c = k.slice(4), s = slotOf(/^\d*$/.test(c) ? +c : c); return s ? s + 'wear' : k } return PERCH.includes(k) || PICS.includes(k) ? slotOf(raw('me', 0)) + k : k };
const load = (k, d) => raw(keyOf(k), d), save = (k, v) => { if (saveOff) return true; const q = keyOf(k), ok = rawSave(q, v); if (ok) try { saved(k, q) } catch { } return ok };

/* ---------- 소리 ---------- */
soundOn = load('sound', true);
// 아이폰: 무음 스위치가 켜져 있어도 소리가 나게 하고, 음성 안내나 다른 앱 때문에 끊긴 소리는 손을 뗄 때 되살린다
try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch { }
const ac = () => { AC ??= new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); if (AC.state !== 'running' && !document.hidden) AC.resume().catch(() => { }); return AC }; // 화면 밖에서는 다시 켜지 않는다
const out = c => { if (!c.out) { c.out = c.createGain(); c.out.gain.value = gameVol; c.out.connect(c.destination) } return c.out };  // 게임 소리는 모두 여기를 지나고, 친구와 말할 때 작아진다(voice.js)
let quietEl = null, badT = 0;
function wake() {
  if (!soundOn) return;
  try {
    ac(); if (!navigator.audioSession && /iP(hone|ad|od)|Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) { if (!quietEl) { const n = 4000, b = new Uint8Array(44 + n), d = new DataView(b.buffer), s = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0)); s(0, 'RIFF'); d.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, 'data'); d.setUint32(40, n, true); b.fill(128, 44); quietEl = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); quietEl.loop = true; quietEl.setAttribute('playsinline', '') } if (quietEl.paused) quietEl.play().catch(() => { }) }
    if (AC.state === 'running') badT = 0; else { badT ||= Date.now(); if (Date.now() - badT > 900) { const old = AC; AC = null; badT = 0; ac(); old.close().catch(() => { }) } }
  } catch { }
}
for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
// 홈으로 나가거나 다른 앱으로 가면 소리 장치를 통째로 멈춘다. 'playback'이라 그냥 두면 아이폰이 화면 밖에서도 계속 틀어 준다(빗소리가 백색 소음처럼 남았다). 돌아오면 멈춘 곳부터 이어진다
document.addEventListener('visibilitychange', () => { if (document.hidden) { quietEl?.pause(); hush(); AC?.suspend().catch(() => { }) } else if (AC) AC.resume().catch(() => { }) });
addEventListener('pagehide', () => { quietEl?.pause(); AC?.suspend().catch(() => { }) }); addEventListener('pageshow', () => { if (AC && !document.hidden) AC.resume().catch(() => { }) });
function tone(f, to = f, at = 0, len = .2, type = 'sine', vol = .16) {
  sndAt = performance.now(); if (!soundOn || document.hidden) return; // 화면 밖에서 난 소리는 쌓아 두었다가 한꺼번에 내지 않고 버린다
  try {
    const c = ac(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(.0008, s); g.gain.linearRampToValueAtTime(vol, s + .015); g.gain.exponentialRampToValueAtTime(.0008, s + len);
    o.connect(g).connect(out(c)); o.start(s); o.stop(s + len);
  } catch { }
}
function noise(at = 0, len = .5, freq = 900, vol = .15, to = freq) {
  sndAt = performance.now(); if (!soundOn || document.hidden) return;
  try {
    const c = ac(), b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0), s = c.currentTime + at;
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = b; f.type = 'bandpass';
    f.frequency.setValueAtTime(freq, s); f.frequency.exponentialRampToValueAtTime(to, s + len);
    g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(.0008, s + len); n.connect(f).connect(g).connect(out(c)); n.start(s);
  } catch { }
}
const pianoNote = (f, at = 0, len = 1.3) => { tone(f, f, at, len, 'triangle', .26); tone(f * 2, f * 2, at, len * .5, 'sine', .07); tone(f * 3, f * 3, at, len * .25, 'sine', .03) };
const snd = {
  // 모든 놀이가 함께 쓰는 tap, star, yay, no는 feel.js에 있다
  step() { noise(0, .06, 500, .05) },
  horn() { tone(392, 392, 0, .18, 'square', .07); tone(392, 392, .25, .32, 'square', .07); tone(494, 494, 0, .18, 'square', .05); tone(494, 494, .25, .32, 'square', .05) },
  siren() { for (let i = 0; i < 4; i++) { tone(650, 650, i * .5, .25, 'square', .05); tone(870, 870, i * .5 + .25, .25, 'square', .05) } },
  roar() { tone(190, 60, 0, .9, 'sawtooth', .16); noise(0, .8, 300, .2, 90) }, robot() { [500, 820, 620, 1000, 700].forEach((f, i) => tone(f, f, i * .1, .09, 'square', .05)) },
  door() { tone(300, 420, 0, .12, 'triangle'); tone(660, 660, .14, .25, 'triangle', .1) }, plane() { noise(0, 1.8, 200, .3, 900); tone(80, 160, 0, 1.8, 'sawtooth', .08) },
  water() { noise(0, 1.6, 1500, .16, 500) }, bubble() { for (let i = 0; i < 9; i++) tone(rnd(400, 900), rnd(900, 1500), i * .13, .09) }, bite() { [0, .28, .56].forEach(t => noise(t, .09, 2200, .22)) },
  shutter() { noise(0, .05, 3000, .3); noise(.09, .07, 1800, .3) }, engine() { tone(70, 130, 0, .7, 'sawtooth', .1) }
};
 function talk(t, silent, see, as) { chatOff(); const md = moodOf(t); if (md && kid) kid.feel(md, 2.4); if (silent) sayNote(t); else say(t, { see: see ?? (asks(t) ? t : ''), as }) } // 말한다. as: 캐릭터 목소리(cast.js의 talkAs). 해야 할 일이나 물어보는 말이면 아래에 글도 나온다(say.js의 asks). silent: 글만. see: 보일 글을 직접

/* ---------- 3D 모양 ---------- */
/* 마을 물건이 함께 쓰는 색. 새 건물과 거리의 물건은 색을 새로 만들지 말고 여기서 고른다(설명: tools/check/README.md).
   iron 가로등과 의자 다리, 표지판 기둥 같은 쇠, roof 짙은 지붕, road 찻길, path 걷는 길, glass 유리창, star 별 */
const TONE = { iron: '#8d97c4', roof: '#7f8abb', road: '#777c96', path: '#f3e3bd', glass: '#8fd6f5', star: '#ffc52e' };
const mats = {};
function mat(c, o) {
  const k = c + JSON.stringify(o || ''); return mats[k] ??= new T.MeshStandardMaterial({ color: c, roughness: .72, ...o });
}
const glass = () => mat('#bfe9ff', { transparent: true, opacity: .45, roughness: .1 });
const geos = {}; const G = (k, f) => geos[k] ??= f();
const rbox = (w, h, d, r = .15, s = 5) => G('r' + [w, h, d, r], () => {
  const g = new T.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), half = .5 / s; r = Math.min(r, w / 2, h / 2, d / 2);
  const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z);
    v.set(v.x - sx * half, v.y - sy * half, v.z - sz * half).normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, sx * bx + v.x * r, sy * by + v.y * r, sz * bz + v.z * r);
  } return g;
});
const ball = (r, q = 24) => G('b' + r + ',' + q, () => new T.SphereGeometry(r, q, Math.ceil(q * .7)));
const dome = (r, th = .5) => G('d' + r + ',' + th, () => new T.SphereGeometry(r, 30, 16, 0, Math.PI * 2, 0, Math.PI * th));
const cyl = (a, b, h, q = 24) => G('c' + [a, b, h, q], () => new T.CylinderGeometry(a, b, h, q));
const capsule = (r, l) => G('p' + r + ',' + l, () => new T.CapsuleGeometry(r, l, 6, 16));
const torus = (r, t, a = Math.PI * 2) => G('t' + [r, t, a], () => new T.TorusGeometry(r, t, 10, 32, a));
function tube(pts, rad, seg = 36, q = 18) { // 굵기가 변하는 관 (공룡 몸통, 비행기)
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(c, seg, 1, q), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i <= seg; i++) {
    const o = c.getPointAt(i / seg), t = i / seg * (rad.length - 1), a = Math.min(t | 0, rad.length - 2), f = t - a, s = f * f * (3 - 2 * f), r = lerp(rad[a], rad[a + 1], s);
    for (let j = 0; j <= q; j++) { const k = i * (q + 1) + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, v.x, v.y, v.z) }
  } return g; // TubeGeometry의 법선을 그대로 써서 이음매가 보이지 않게
}
function add(par, geo, c, x = 0, y = 0, z = 0, o = {}) {
  const m = new T.Mesh(geo, c.isMaterial ? c : mat(c)); m.position.set(x, y, z);
  if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s); if (o.r) m.rotation.set(...o.r);
  m.castShadow = !o.flat; m.receiveShadow = true; par.add(m); return m;
}
const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par?.add(g); return g };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }
// 더해서 그리는(AdditiveBlending) 둥근 불빛. 반투명한 색으로 칠하면 아이폰에서 빨간 값이 0으로 넘쳐 초록 점이 생기므로, 검은 바탕에 불투명하게 칠한다
function glowTex(l) { return canvasTex(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); for (const [k, ...c] of l) g.addColorStop(k, `rgb(${c})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128) }) }
const texMat = t => new T.MeshStandardMaterial({ map: t, roughness: .8 });
const SIGNS = [];
function sign(par, text, bg, w, x, y, z, fg = '#fff') {
  const h = w * .26; add(par, rbox(w + .3, h + .3, .22, .1), '#fff8e6', x, y, z);
  const t = canvasTex(512, 133, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.font = '88px Jua,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 6, W - 24) });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), texMat(t)); m.position.set(x, y, z + .12); par.add(m); m.userData.says = text; SIGNS.push(m); // 누르면 읽어 준다(read.js)
}

/* ---------- 아이콘 ---------- */
const IC = {
  phone: '<rect x="14" y="5" width="20" height="38" rx="5" fill="#2f3550"/><rect x="17" y="10" width="14" height="25" rx="1.5" fill="#7fd6f7"/><circle cx="24" cy="39" r="1.8" fill="#fff"/>',
  shirt: '<path d="M17 8q7 7 14 0l12 7-5 10-5-3v18H15V22l-5 3-5-10z" fill="#ff7a59"/><path d="M15 27h18v5H15z" fill="#fff"/>',
  pencil: '<path d="M9 39l3-11L33 7l8 8-21 21z" fill="#ffc52e"/><path d="M9 39l3-11 8 8z" fill="#ffe3bd"/><path d="M9 39l1.300-4.500 3.200 3.200z" fill="#e8482c"/><path d="M30 10l8 8 3-3-8-8z" fill="#ff9cc6"/>',
  sound: '<path d="M7 18h9l12-10v32L16 30H7z" fill="#5a6bd8"/><path class="on" d="M34 17q6 7 0 14M38 12q10 12 0 24" fill="none" stroke="#5a6bd8" stroke-width="3.500"/><path class="off" d="M34 18l10 12m0-12L34 30" stroke="#e8482c" stroke-width="4"/>',
  house: '<path d="M10 22h28v20H10z" fill="#fff1c9"/><path d="M4 24L24 6l20 18z" fill="#e8482c"/><path d="M20 29h9v13h-9z" fill="#3f7df0"/>',
  town: '<circle cx="14" cy="18" r="9" fill="#5ccf76"/><path d="M12 24h4v18h-4z" fill="#a06a43"/><path d="M24 24h18v18H24z" fill="#ffd93b"/><path d="M21 25l12-11 12 11z" fill="#3f7df0"/>',
  exit: '<path d="M5 43V7q0-3 3-3h21q3 0 3 3v36z" fill="#8a5632"/><path d="M9 43V8h19v35z" fill="#fff3c4"/><path d="M9 8l11 5v34L9 43z" fill="#c98649"/><circle cx="17" cy="29" r="1.900" fill="#ffd93b"/><path d="M24 21h9v-7.500L46 25 33 36.500V29h-9z" fill="#3fb765" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/>',
  out: '<path d="M8 6h20v36H8z" fill="#a06a43"/><circle cx="23" cy="25" r="2" fill="#ffd93b"/><path d="M30 20h7v-7l9 11-9 11v-7h-7z" fill="#5ccf76"/>',
  horn: '<path d="M6 19h10L36 8v32L16 29H6z" fill="#ffb01f"/><path d="M12 29h6l3 12h-6z" fill="#a06a43"/><path d="M41 17v14" stroke="#ffb01f" stroke-width="4"/>',
  roller: '<rect x="7" y="7" width="28" height="13" rx="4" fill="#58a6ff"/><path d="M35 13h7v13H25v6" fill="none" stroke="#6b6f86" stroke-width="3.500"/><rect x="21" y="31" width="8" height="13" rx="3" fill="#ff7a59"/>',
  undo: '<path d="M18 10L7 20l11 10v-6h9q9 0 9 8 0 5-5 8 11-2 11-12 0-12-15-12h-9z" fill="#5a6bd8"/>',
  trash: '<path d="M11 15h26l-3 28H14z" fill="#8b93b8"/><path d="M8 10h32v5H8zM19 5h10v5H19z" fill="#6b6f86"/><path d="M19 21l1 16m9-16l-1 16" stroke="#fff" stroke-width="3"/>',
  turn: '<path d="M37 16A15 15 0 1 0 39 27" fill="none" stroke="#5ccf76" stroke-width="5"/><path d="M41 6v14H27z" fill="#5ccf76"/>',
  color: '<path d="M24 5q20 0 20 17 0 9-10 8-7-1-6 5 1 8-6 8Q4 42 4 23 5 5 24 5z" fill="#ffe3bd"/><circle cx="15" cy="17" r="4" fill="#e8482c"/><circle cx="27" cy="13" r="4" fill="#3f7df0"/><circle cx="36" cy="21" r="4" fill="#5ccf76"/><circle cx="13" cy="29" r="4" fill="#ffc52e"/>',
  check: '<path d="M8 25l11 11L41 12" fill="none" stroke="#2f9e6e" stroke-width="8"/>', x: '<path d="M11 11l26 26m0-26L11 37" stroke="#e8482c" stroke-width="7"/>',
  cam: '<path d="M5 14h9l4-6h12l4 6h9v27H5z" fill="#5b6180"/><circle cx="24" cy="27" r="10" fill="#fff"/><circle cx="24" cy="27" r="6.500" fill="#58a6ff"/>',
  call: '<path d="M12 6q-8 5-4 17 6 14 18 18 9 2 14-6l-9-8-5 4q-7-4-9-10l5-4z" fill="#fff"/>', album: '<rect x="5" y="9" width="38" height="31" rx="5" fill="#fff"/><circle cx="15" cy="19" r="4" fill="#ffc52e"/><path d="M8 37l11-12 7 7 7-9 8 14z" fill="#2f9e6e"/>',
  music: '<path d="M17 35V11l22-5v24" fill="none" stroke="#fff" stroke-width="4"/><circle cx="12" cy="35" r="6" fill="#fff"/><circle cx="34" cy="30" r="6" fill="#fff"/>',
  flip: '<path d="M9 20A16 16 0 0 1 37 15M39 28a16 16 0 0 1-28 5" fill="none" stroke="#fff" stroke-width="4"/><path d="M40 7v11H29zM8 41V30h11z" fill="#fff"/>', star: '<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffc52e"/>',
  frame: '<rect x="6" y="9" width="36" height="30" rx="3" fill="#a06a43"/><path d="M11 14h26v20H11z" fill="#fff"/><path d="M12 33l9-11 6 6 4-5 6 10z" fill="#5ccf76"/>', back: '<path d="M30 7L13 24l17 17" fill="none" stroke="#fff" stroke-width="6"/>', page: '<path d="M10 4h20l9 9v31H10z" fill="#fff" stroke="#8b93b8" stroke-width="2.500"/><path d="M16 32q4-14 9-7t8-6" fill="none" stroke="#e8482c" stroke-width="3"/>'
};
const ico = k => `<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
share({ T, $, rnd, pick, clamp, lerp, raw, rawSave, PERCH, PICS, slotOf, keyOf, load, save, ac, out, pianoNote, snd, glass, G, rbox, ball, dome, cyl, capsule,
  TONE, torus, grp, texMat, SIGNS, IC, ico });
})();
