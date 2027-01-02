// 아준의 폰: 전화, 카메라, 앨범, 음악 / 그리고 피아노
let phoneFrame = null, app = 'main', song = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ addPhoto, openPhone, closePhone, show, stopSong, playSong, openPiano });
let dial = '', stream = null, camMode = 'town', deco1 = 'none', album = load('album', []), callT = [], ringing = 0;
const video = document.createElement('video'); video.playsInline = true; video.muted = true; video.setAttribute('playsinline', '');
const FRIENDS = { dino: ['초록 공룡', '#d6f3cf', '1', ['여보세요? 나는 초록 공룡이야!', '지금 나뭇잎을 냠냠 먹고 있어.', '공룡 마을에 놀러 와! 내 등에 태워 줄게.']], rex: ['티라노', '#e6d8fb', '2', ['크앙! 티라노야!', '사실 나는 숨바꼭질을 제일 좋아해.', '같이 쿵쿵 걸어 볼까?']], robot: ['로봇 친구', '#d3e8ff', '3', ['삐리삐리! 로봇 친구입니다!', '오늘은 새 춤을 배웠어요.', '광장으로 오면 보여 줄게요!']], truck: ['소방서', '#ffd9d2', '119', ['네, 아준이네 마을 소방서예요!', '소방차가 반짝반짝 준비됐어요.', '출동! 삐뽀삐뽀!']] };
const faceOf = k => thumb('p' + k, () => ({ dino: makeBrachio, rex: makeRex, robot: makeRobot, truck: makeTruck, car: makeCar })[k]().g);
function addPhoto(u) { album.unshift(u); album = album.slice(0, 14); const n = new Set([...lsKeys('@').filter(k => k.endsWith(':album')), keyOf('album')]).size; while (album.length > 4 && album.join('').length > 3e6 / n) album.pop(); while (!save('album', album) && album.length > 1) album.pop() }
function openPhone(a = 'main') { snd.tap(); P.held = 0; pid = null; $('phone').hidden = false; show(a) }
function closePhone() { hangUp(true); stopCam(); selfie = false; phoneFrame = null; $('phone').hidden = true; snd.tap() }
function stopCam() { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null }
const head = (t, b = 'main') => `<header><button data-go="${b}" data-back hidden></button><b>${t}</b></header>`;
function show(a) {
  app = a; phoneFrame = null; if (a !== 'cam') { stopCam(); selfie = false } if (a !== 'call') hangUp(true); const s = $('screen'); s.className = a;
  if (a === 'main') { const d = new Date(); s.innerHTML = `<div class="clock">${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}</div><div class="apps">${[['keys', 'call', '#35c265', '전화'], ['cam', 'cam', '#dfe4f5', '카메라'], ['album', 'album', '#ff9a3d', '사진첩'], ['music', 'music', '#ff5a80', '음악']].map(([g, i, c, n]) => `<button data-go="${g}"><i style="background:${c}">${ico(i)}</i>${n}</button>`).join('')}</div>` }
  if (a === 'keys') { s.innerHTML = head('전화') + `<div class="friends">${onlineRow()}${Object.entries(FRIENDS).map(([k, f]) => `<button data-call="${k}" aria-label="${f[0]}" style="background:${f[1]}"><img alt="" src="${faceOf(k)}"></button>`).join('')}</div><output id="dial">${dial || dialHint()}</output><div class="pad">${'123456789*0#'.split('').map(k => `<button data-key="${k}">${k}</button>`).join('')}</div><div class="padrow"><span></span><button class="green" data-callnum aria-label="전화 걸기">${ico('call')}</button><button data-del aria-label="지우기">${ico('back')}</button></div>` }
  if (a === 'cam') {
    s.innerHTML = head('카메라') + `<div class="modes"><button data-cm="town">마을</button><button data-cm="self">아준</button><button data-cm="real">진짜</button></div><div class="view"><canvas id="vf" width="540" height="680"></canvas><button id="pickcam" hidden>${ico('cam')}<span>눌러서 사진 찍기</span></button></div><div class="frames">${['none', 'dino', 'rex', 'robot', 'car', 'star'].map(f => `<button data-f="${f}" aria-label="꾸미기 ${f}">${f === 'none' ? ico('x') : f === 'star' ? ico('star') : `<img alt="" src="${faceOf(f)}">`}</button>`).join('')}</div><div class="shut"><button data-go="album" id="lastp" aria-label="사진첩"></button><button id="shutter" aria-label="찰칵"></button><button id="flip" aria-label="앞뒤 바꾸기">${ico('flip')}</button></div>`;
    setCam(camMode === 'real' ? 'town' : camMode); markLast();
  }
  if (a === 'album') s.innerHTML = head('사진첩') + (album.length ? `<div class="grid">${album.map((u, i) => `<button data-p="${i}" aria-label="사진 ${i + 1}" style="background-image:url(${u})"></button>`).join('')}</div>` : `<div class="empty"><button data-go="cam"><i>${ico('cam')}</i>사진을 찍어 보자!</button></div>`);
  if (a === 'music') s.innerHTML = head('음악') + `<div class="disc ${song ? 'spin' : ''}">${ico('music')}</div><div class="songs">${Object.entries(SONGS).map(([k, v]) => `<button data-song="${k}" aria-pressed="${song === k}">${v[0]}</button>`).join('')}</div>`;
}
/* 전화 */
const DT = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] }, NUM = { 0: '영', 1: '일', 2: '이', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', '*': '별', '#': '우물 정' };
function hangUp(q) { callT.forEach(clearTimeout); callT = []; if (ringing && !q) tone(480, 300, 0, .3); ringing = 0; if (CALL?.st === 'out') endCall('전화를 끊었어!') }
function call(k) {
  const f = FRIENDS[k], s = $('screen'); app = 'call'; s.className = 'call'; ringing = 1; let i = 0; s.style.setProperty('--c', f[1]);
  s.innerHTML = `<div class="who"><img alt="" src="${faceOf(k)}"></div><b>${f[0]}</b><p id="saying">따르릉...</p><div class="callrow"><button class="green" id="more" hidden aria-label="더 말하기">${ico('sound')}</button><button class="red" id="end" aria-label="끊기">${ico('call')}</button></div><small>장난감 전화예요. 진짜로 걸리지 않아요.</small>`;
  const speak = () => { const t = f[3][i++ % f[3].length]; $('saying').textContent = t; say(t); if (k === 'rex' || k === 'dino') tone(180, 80, 0, .4, 'sawtooth', .07); if (k === 'robot') snd.robot(); s.querySelector('.who').classList.remove('talk'); void s.offsetWidth; s.querySelector('.who').classList.add('talk') };
  const ring = () => { for (const t of [0, .06, .12, .18, .24, .3, .5, .56, .62, .68, .74, .8]) tone(t * 100 % 2 ? 1320 : 1100, 1100, t, .06, 'triangle', .09) }; ring(); callT = [setTimeout(ring, 1500), setTimeout(() => { speak(); $('more').hidden = false }, 2900)]; $('more').onclick = speak; $('end').onclick = () => { hangUp(); hush(); show('keys') };
}
/* 카메라 */
let facing = 'user';
async function realCam() { stopCam(); try { const m = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } }, audio: false }); if (app !== 'cam' || camMode !== 'real') return m.getTracks().forEach(t => t.stop()); stream = m; video.srcObject = m; await video.play(); $('pickcam').hidden = true } catch { if ($('pickcam')) $('pickcam').hidden = false } }
let still = null;
function setCam(m) { camMode = m; still = null; selfie = m === 'self'; if (selfie && !P.ride && kid.pose === 'stand') { kid.pose = 'wave'; P.tx = null } if (!selfie && kid.pose === 'wave') kid.pose = 'stand'; for (const b of $('screen').querySelectorAll('[data-cm]')) b.setAttribute('aria-pressed', b.dataset.cm === m); $('flip').style.visibility = m === 'real' ? '' : 'hidden'; $('pickcam').hidden = true; if (m === 'real') realCam(); else stopCam(); phoneFrame = viewfinder }
const imgs = {}; const img = k => imgs[k] ??= Object.assign(new Image(), { src: faceOf(k) });
function cover(c, s, sw, sh, W, H) { const k = Math.max(W / sw, H / sh); c.drawImage(s, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k) }
function viewfinder() { // 게임을 눕혀서 보여 주는 중이면 진짜 카메라 그림은 반대로 돌려 바로 보이게 한다
  const c = $('vf'); if (!c) return; const x = c.getContext('2d'), W = c.width, h = c.height;
  if (camMode === 'real') { x.fillStyle = '#2f3550'; x.fillRect(0, 0, W, h); if (still) cover(x, still, still.width, still.height, W, h); else if (video.videoWidth && stream) { const t = TURN?.on, [vw, vh] = t ? [h, W] : [W, h]; x.save(); x.translate(W / 2, h / 2); if (t) x.rotate(-Math.PI / 2); if (facing === 'user') x.scale(-1, 1); x.translate(-vw / 2, -vh / 2); cover(x, video, video.videoWidth, video.videoHeight, vw, vh); x.restore() } } else cover(x, gl, gl.width, gl.height, W, h);
  if (deco1 === 'star') { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; x.fillStyle = ['#ffd93b', '#ff86b5', '#7fd6f7'][i % 3]; starPath(x, W / 2 + clamp(Math.cos(a) * 1.35, -1, 1) * W * .44, h / 2 + clamp(Math.sin(a) * 1.35, -1, 1) * h * .45, 24 + i % 3 * 7) } } else if (deco1 !== 'none') { const m = img(deco1); if (m.complete) { x.drawImage(m, W - 215, h - 225, 225, 225); x.save(); x.scale(-1, 1); x.drawImage(m, -130, h - 140, 135, 135); x.restore() } }
}
const pickIn = document.createElement('input'); pickIn.type = 'file'; pickIn.accept = 'image/*'; pickIn.setAttribute('capture', 'user'); pickIn.id = 'realphoto'; pickIn.onchange = () => { const f = pickIn.files[0]; if (!f) return; const m = new Image(); m.onload = () => { still = m; $('pickcam').hidden = true; talk('찰칵 버튼을 눌러 봐!') }; m.src = URL.createObjectURL(f); pickIn.value = '' };
function markLast() { if ($('lastp') && album[0]) $('lastp').style.backgroundImage = `url(${album[0]})` }
function shoot() { if (camMode === 'real' && !stream && !still) return pickIn.click(); snd.shutter(); viewfinder(); const u = $('vf').toDataURL('image/jpeg', .82); addPhoto(u); markLast(); const f = document.querySelector('.view'); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); say(pick(['찰칵!', '김치!', '하나, 둘, 셋, 찰칵!'])); if (still) { still = null; $('pickcam').hidden = false } }
$('screen').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) { snd.tap(); show(d.go) } if (d.key) { const f = DT[d.key]; f.forEach(q => tone(q, q, 0, .16, 'sine', .11)); say(NUM[d.key]); if (dial.length < 11) dial += d.key; $('dial').textContent = dial } if ('del' in d) { dial = dial.slice(0, -1); $('dial').innerHTML = dial || dialHint(); snd.tap() }
  if ('callnum' in d) { const k = Object.keys(FRIENDS).find(q => FRIENDS[q][2] === dial) || (dial.includes('119') ? 'truck' : pick(['dino', 'rex', 'robot', 'haechan', 'juwoo'])); dial = ''; call(k) } if (d.call) call(d.call); if (d.cm) { snd.tap(); if (d.cm === 'real') hush(); setCam(d.cm) } if (d.f) { deco1 = d.f; snd.star() } if (b.id === 'shutter') shoot(); if (b.id === 'flip') { facing = facing === 'user' ? 'environment' : 'user'; pickIn.setAttribute('capture', facing); snd.tap(); realCam() } if (b.id === 'pickcam') pickIn.click();
  if (d.p) { snd.tap(); $('screen').innerHTML = head('사진', 'album') + `<div class="big"><img alt="찍은 사진" src="${album[d.p]}"></div><div class="padrow"><button data-hang="${d.p}" aria-label="벽에 걸기">${ico('frame')}</button><button data-rm="${d.p}" aria-label="지우기">${ico('trash')}</button></div>` } if (d.rm) { album.splice(+d.rm, 1); save('album', album); snd.no(); show('album') } if (d.hang) { save('art', album[d.hang]); hangArt(album[d.hang]); snd.yay(); talk('집 거실에 걸었어!') } if (d.song) { song === d.song ? stopSong() : playSong(d.song); show('music') }
};
$('phone-x').onclick = () => { const b = $('screen').querySelector('[data-back]'); b ? b.click() : closePhone() }; // 안쪽 화면에서는 첫 화면으로, 첫 화면에서는 폰을 닫는다

/* ---------- 노래와 피아노 ---------- */
// 계이름 번호: 0=도(C4) ... 7=높은 도
const SONGS = { star: ['반짝반짝 작은 별', '0 0 4 4 5 5 4- 3 3 2 2 1 1 0- 4 4 3 3 2 2 1- 4 4 3 3 2 2 1- 0 0 4 4 5 5 4- 3 3 2 2 1 1 0-'], bell: ['징글벨', '2 2 2- 2 2 2- 2 4 0 1 2-- 3 3 3 3 3 2 2 2 2 1 1 2 1- 4- 2 2 2- 2 2 2- 2 4 0 1 2-- 3 3 3 3 3 2 2 2 4 4 3 1 0--'], joy: ['기쁨의 노래', '2 2 3 4 4 3 2 1 0 0 1 2 2 1 1- 2 2 3 4 4 3 2 1 0 0 1 2 1 0 0-'] }, SC = [0, 2, 4, 5, 7, 9, 11], NN = ['도', '레', '미', '파', '솔', '라', '시'], KC = ['#ff5a48', '#ff9a3d', '#ffd12e', '#5ccf76', '#4bb8f0', '#5a6bd8', '#b765d9'];
const freq = (i, sh = 0) => 261.63 * 2 ** ((SC[i % 7] + 12 * (i / 7 | 0) + sh) / 12), parse = k => SONGS[k][1].split(' ').map(n => [parseInt(n), 1 + (n.match(/-/g) || []).length]);
let songT = 0; function stopSong() { song = null; clearTimeout(songT) } function playSong(k) { stopSong(); song = k; const n = parse(k); let i = 0; const f = () => { if (song !== k) return; const [a, l] = n[i % n.length]; tone(freq(a + 7), freq(a + 7), 0, .5 * l, 'triangle', .1); tone(freq(a) / 2, freq(a) / 2, 0, .4, 'sine', .08); if (i++ && i % n.length === 0) l; songT = setTimeout(f, 340 * l + (i % n.length ? 0 : 1200)) }; f() }
let guide = null, gi = 0; const down = new Map();
$('keys').innerHTML = Array.from({ length: 15 }, (_, i) => `<div class="wk" data-n="${i}" style="--c:${KC[i % 7]}"><b>${NN[i % 7]}</b></div>`).join('') + Array.from({ length: 14 }, (_, i) => [0, 1, 3, 4, 5].includes(i % 7) ? `<div class="bk" data-n="${i}" data-s="1" style="left:${(i + 1) / 15 * 100}%"></div>` : '').join('');
$('psongs').innerHTML = Object.entries(SONGS).map(([k, v]) => `<button data-s="${k}">${v[0]}</button>`).join('');
const hint = () => { for (const k of $('keys').children) k.classList.toggle('next', !!guide && !k.dataset.s && +k.dataset.n === guide[gi]?.[0]) };
function press(el, id) { const o = down.get(id); if (o === el) return; o?.classList.remove('dn'); if (!el) { down.delete(id); return } down.set(id, el); el.classList.add('dn'); const n = +el.dataset.n; pianoNote(freq(n, el.dataset.s ? 1 : 0)); if (guide && !el.dataset.s && n === guide[gi][0]) { if (++gi >= guide.length) { guide = null; setTimeout(() => { snd.yay(); talk('우와! 한 곡을 다 쳤어! 최고!') }, 500) } hint() } }
const keyAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.wk,.bk');
$('keys').addEventListener('pointerdown', e => { e.preventDefault(); try { $('keys').setPointerCapture(e.pointerId) } catch { } press(keyAt(e), e.pointerId) }); $('keys').addEventListener('pointermove', e => { if (down.has(e.pointerId)) { const k = keyAt(e); if (k) press(k, e.pointerId) } }); for (const n of ['pointerup', 'pointercancel']) $('keys').addEventListener(n, e => press(null, e.pointerId));
$('psongs').onclick = e => { const k = e.target.dataset.s; if (!k) return; guide = parse(k); gi = 0; hint(); talk(SONGS[k][0] + '! 반짝이는 건반을 눌러 봐!') };
function openPiano() { stopSong(); $('piano').hidden = false; document.body.classList.add('cover'); pid = null; soundOn ? talk('피아노를 쳐 보자!') : talk('소리가 꺼져 있어! 스피커 버튼을 켜 줘!') } $('p-x').onclick = () => { $('piano').hidden = true; document.body.classList.remove('cover'); guide = null; hint(); snd.tap(); cheer() };
share({ faceOf, NUM, SONGS, freq, parse });
})();
