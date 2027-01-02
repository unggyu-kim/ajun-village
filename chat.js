// 대화창: 누가 말하면 화면 아래에 얼굴, 이름, 대사가 나온다. 안내하는 말은 지금처럼 작은 알림(talk)으로 나온다
// 누가: { v: 목소리(cast.js), n: 이름, c: 색, pic: 얼굴 그림 만들기, at: 서 있는 자리([x, z]). 있으면 카메라가 둘에게 다가간다 }
(() => {
share({ chat, chatOff, chatCam });
const CHC = ['#ff8a3d', '#3f9df5', '#3fae67', '#b765d9', '#f0609a', '#22a7a0'], chCol = s => CHC[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % CHC.length];
// pic(표정, 벌린 입): 대화창의 얼굴, m: 마을에 서 있는 그 사람(말할 때 입을 움직인다)
const byMe = () => ({ v: voOf(N.me ?? 0), n: ME().name, c: '#ff5a48', pic: (v, o) => faceFor(N.me || 0, S.wear, undefined, v, o), m: () => kid });
const byPal = f => ({ v: voOf(f.id), n: f.name, c: chCol(f.id), pic: (v, o) => faceFor(f.id, f.wear, undefined, v, o), m: () => f.k, at: () => [f.px, f.pz] });
const byNet = r => ({ v: voOf(r.d.n), n: nmOf(r.d), c: chCol(r.id), pic: (v, o) => faceFor(r.d.n, wearOf(r.d.w), undefined, v, o), m: () => r.k, at: () => [r.px, r.pz] });
const byAnim = (k, at, m = () => mode === 'home' ? H.nbk === k && H.pal : NBR.find(n => n.k === k)?.o) => ({ v: k, n: ANIM[k][0], c: { bam: '#e0562f', chum: '#2b9fd6', dubu: '#3fa64e', gil: '#8d5fe0' }[k], pic: (v, o) => thumb('chan' + k + (o || ''), () => { const a = makeAnim(k); for (let i = 0; i < 12; i++) { if (o) a.lip(1); a.step(.03, 0) } return a.g }, k === 'gil' ? [2, 2.2] : [1.55, 1.75]), m, at });
const byDog = f => ({ v: 'dog', n: f.name, c: f.collar, pic: () => thumb('chdog' + f.id, () => makeDog(f).g, f.mutt ? [1.25, 1.62] : [.95, 1.25]), m: () => f.k, at: () => [f.x, f.z] });
const chParrot = () => { const p = grp(); add(p, ball(.5), '#e8392c', 0, .5, 0, { s: [.85, 1.15, .85] }); add(p, ball(.38), '#e8392c', 0, 1.2, .05); add(p, cyl(.02, .17, .35, 10), '#ffd93b', 0, 1.15, .5, { r: [1.5, 0, 0] }); for (const q of [-1, 1]) { add(p, ball(.09, 8), K, q * .2, 1.3, .32); add(p, ball(.32, 12), '#3f7df0', q * .42, .5, -.05, { s: [.35, 1.1, .8] }) } return p };
const CHWHO = {
  robot: ['로봇 친구', '#3f7df0', () => faceOf('robot')], myrobot: ['내 로봇', '#3f7df0', () => thumb('chmy' + JSON.stringify(S.robot), () => makeMyRobot(S.robot).g)], rex: ['티라노', '#8a55cf', () => faceOf('rex'), 1.5], rexkid: ['꼬마 티라노', '#e0702e', () => thumb('chrk', () => makeRex('#ff9a5c', '#e0702e').g), 1.5], dinokid: ['꼬마 공룡', '#4f9fd0', () => thumb('chdk', () => makeBrachio('#8fd6f5', '#4f9fd0', '#ffd93b').g), 1.9],
  mydino: ['내 공룡', '#3fae67', () => thumb('chmd' + S.pet.c, () => makeBrachio(...(PC[S.pet.c] || PC[0])).g), 1.9], turtle: ['큰 거북이', '#2f9e6e', () => { const i = FISH.findIndex(f => f[0] === '아기 거북이'); return thumb('fish' + i, FISH[i][2]) }], parrot: ['앵무새', '#e8392c', () => thumb('chpar', chParrot, [1.05, 1.25])], alien: ['외계인', '#4cab3b', () => thumb('chal', () => makeFurn('alien', FCOL[0]))], driver: ['기사님', '#e09a00', () => thumb('chdr', () => makeRobot('#5ccf76').g)]
};
const CHM = { robot: () => V.robot, myrobot: () => V.my, rex: () => V.rex, mydino: () => pet.o, driver: () => BUS.driver, rexkid: () => mode === 'bus' ? BUS.who[0] : DINOS[0]?.o, dinokid: () => mode === 'bus' ? BUS.who[1] : DINOS[1]?.o };
const byKey = (k, at) => ({ v: voPlay(k), n: CHWHO[k][0], c: CHWHO[k][1], pic: CHWHO[k][2], z: CHWHO[k][3], m: CHM[k], at });
// 대사를 보고 표정을 고른다
const MOODS = [['sleep', /하암|졸려|잘 자|쿨쿨/], ['yum', /냠냠|맛있|배불러/], ['sad', /미안|슬퍼|아야|무서|속상|아파|못 찾/], ['wow', /우와|깜짝|세상에|헉|어머|크앙|크아앙/], ['joy', /고마|좋아|좋다|신나|신난|재밌|재미있|최고|사랑|축하|하하|헤헤|반가|마음에 들|예쁘|맛있|친구|잘했|성공/]], moodOf = t => MOODS.find(m => m[1].test(t))?.[0] || '';

const CHAT = { on: 0, t: 0, n: 0, zoom: null }, chBox = document.createElement('button'); chBox.id = 'chat'; chBox.hidden = true; chBox.setAttribute('aria-live', 'polite'); document.body.append(chBox);
chBox.innerHTML = `<span class="cf"><img alt=""></span><b class="cn"></b><span class="ct"><span></span><i></i></span><svg class="cs" viewBox="0 0 48 48" aria-hidden="true">${IC.star}</svg><span class="cr" aria-label="다시 듣기">${ico('sound')}</span>`;
// 대화창을 띄울 수 없는 때(무언가 타는 중, 경주, 꾸미기, 미니게임, 다른 창)에는 작은 알림으로 나온다
const chOk = () => started && !edit && !RC && !P.ride && !selfie && ['town', 'home', 'bus'].includes(mode) && !document.body.classList.contains('cover') && ['panel', 'phone', 'draw', 'piano', 'invite', 'ring'].every(i => $(i).hidden);
// o.say: 글과 다르게 읽을 말(false면 읽지 않는다), o.alt: 작은 알림으로 나올 때의 글, o.next: 다 말하면 이어서 할 일
function chat(w, t, o = {}) {
  const v = o.say ?? t; if (!chOk()) { talk(o.alt || t, true); if (v) say(v, { as: { v: w.v } }); return }
  $('toast').classList.remove('on'); clearTimeout(toastT); const s = mine(t), q = chBox.querySelectorAll('.ct>*'), md = moodOf(s); Object.assign(CHAT, { on: 1, t: 0, n: 0, s: [...s], q, next: o.next, mode, zoom: w.at || null, v: v || t, who: w.v, hold: Math.max(2.3, s.length * .1 + 1.5) });
  chBox.style.setProperty('--w', w.c); chBox.querySelector('.cn').textContent = w.n; const im = chBox.querySelector('img'); im.style.scale = w.z || 1; im.style.transform = ''; Object.assign(CHAT, { m: w.m, md, pics: null }); try { CHAT.pics = [w.pic(md, 0), w.pic(md, 1)]; im.src = CHAT.pics[0] } catch { im.removeAttribute('src') }
  { const m = w.m?.(); if (m?.feel) { m.feel(md, CHAT.hold); if (md === 'wow') m.act('wow'); else if (md === 'joy' && m.pose === 'stand') m.act(/하하|헤헤|재밌/.test(s) ? 'laugh' : 'hop') } }
  chDraw(); chBox.hidden = false; chBox.classList.remove('full', 'in'); void chBox.offsetWidth; chBox.classList.add('in'); document.body.classList.add('chat'); if (v) say(v, { as: { v: w.v } });
  if (!CHAT.iv) { let last = performance.now(); CHAT.iv = setInterval(() => { const n = performance.now(); chStep(Math.min(.2, (n - last) / 1000)); last = n }, 50) }
}
// 아직 안 나온 글자도 자리를 잡아 두어서, 글이 나오는 동안 줄이 바뀌지 않는다
function chDraw() { const k = Math.floor(CHAT.n); CHAT.q[0].textContent = CHAT.s.slice(0, k).join(''); CHAT.q[1].textContent = CHAT.s.slice(k).join('') }
// 말하는 동안 대화창의 얼굴도 입을 벌렸다 다물고, 살짝 통통거린다
const chFace = lv => { const im = chBox.querySelector('img'), o = lv > .2 ? 1 : 0, src = CHAT.pics?.[o]; if (CHAT.face !== o && src) { CHAT.face = o; if (im.getAttribute('src') !== src) im.src = src } im.style.transform = lv > .03 ? `translateY(${(-lv * 3).toFixed(1)}%) scale(${(1 - lv * .015).toFixed(3)},${(1 + lv * .04).toFixed(3)})` : '' };
const chTalking = () => saying.length > 0 || !!window.speechSynthesis?.speaking;
function chStep(dt) {
  if (!CHAT.on) return; if (!chOk() || mode !== CHAT.mode) return chatOff(); CHAT.t += dt; chFace(speakLv());
  if (CHAT.n < CHAT.s.length) { CHAT.n = Math.min(CHAT.s.length, CHAT.n + dt * 15); chDraw() } else { chBox.classList.add('full'); if (CHAT.t > CHAT.hold && (!chTalking() || CHAT.t > CHAT.hold + 3)) chNext() }
}
function chNext() { const f = CHAT.next; CHAT.next = null; if (f) f(); else chatOff() }
function chatOff() { if (!CHAT.on) return; CHAT.on = 0; CHAT.zoom = CHAT.next = null; clearInterval(CHAT.iv); CHAT.iv = null; chBox.hidden = true; document.body.classList.remove('chat') }
// 누르면 글이 한 번에 다 나오고, 다 나온 뒤에 누르면 넘어간다
chBox.onclick = e => { if (!CHAT.on || CHAT.t < .25) return; if (e.target.closest('.cr')) { CHAT.hold = CHAT.t + Math.max(2.3, CHAT.s.length * .1 + 1.5); return say(CHAT.v, { must: 1, as: { v: CHAT.who } }) } snd.tap(); if (CHAT.n < CHAT.s.length) { CHAT.n = CHAT.s.length; chDraw(); chBox.classList.add('full') } else chNext() };
// 이야기하는 동안 카메라가 둘 사이로 다가간다. 걷기 시작하면 바로 물러난다
function chatCam(tall) {
  if (!CHAT.on || !CHAT.zoom || mode !== 'town' || JOY.on || P.ride || tag || TGO || N.tag || GD.sit) return false; const [x, z] = CHAT.zoom(), e = Math.hypot(x - P.x, z - P.z); if (e > 7) return false;
  const d = (12.5 + e * .7) * tall, X = (P.x + x) / 2, Z = (P.z + z) / 2; want.set(X, d * .46 + 1, Z + d); look.set(X, .75, Z); return true;
}
share({ CHWHO, moodOf, byMe, byPal, byNet, byAnim, byDog, byKey, CHAT });
})();
