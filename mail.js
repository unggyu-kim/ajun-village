// 편지: 선물은 갑자기 나오지 않고 우체통에 편지로 온다. 편지를 열면 무엇을 잘해서 받는지 그림과 목소리로 알려 주고, 선물 상자를 눌러야 받는다
(() => {
share({ did, mailInit, mailBook });
Object.assign(IC, { mail: '<rect x="4" y="10" width="40" height="29" rx="6" fill="#fff8ea" stroke="#e2c9a0" stroke-width="2"/><path d="M6 14l18 15 18-15" fill="none" stroke="#e2b988" stroke-width="3.500"/><path d="M24 35q-8-6-7-11 2-4 7 0 5-4 7 0 1 5-7 11z" fill="#ff5a80"/>' });
// 잘한 일마다: t 편지가 오는 횟수, s 편지에 적힌 말(횟수를 넣는다), m 그 뒤로 또 많이 했을 때, h 어떻게 하면 오는지, p 그림, c 색, o 어느 놀이(아직 안 열렸으면 모음에서 뺀다)
const MNUM = { 1: '한', 2: '두', 3: '세', 4: '네', 5: '다섯', 6: '여섯', 8: '여덟', 10: '열', 12: '열두', 15: '열다섯', 25: '스물다섯', 50: '쉰', 150: '백오십' };
const mMiss = k => () => thumb('m' + k, MISS[k].make), mBig = k => () => thumb('B' + k, BIG[k][2]);
const DEED = {
  city: { t: [1, 5, 15], s: n => `과자 도시를 ${n} 번 지었구나!`, m: '과자 도시를 또 많이 지었구나!', h: '과자 도시를 지으면 편지가 와!', p: () => cityPic('castle'), c: '#ffe1ef', o: 'candy' },
  bug: { t: [3, 10, 25, 50], s: n => `곤충을 ${n} 마리 잡았구나!`, m: '곤충을 또 많이 잡았구나!', h: '곤충을 잡으면 편지가 와!', p: () => ntPic(0), c: '#d6f3cf', o: 'bug' },
  fire: { t: [2, 6, 15], s: n => `불을 ${n} 번이나 껐구나!`, m: '불을 또 많이 껐구나!', h: '불을 끄면 편지가 와!', p: mMiss('fire'), c: '#ffd9d2', o: 'fire' },
  egg: { t: [2, 6, 15], s: n => `숨은 알 찾기를 ${n} 번 했구나!`, m: '숨은 알을 또 많이 찾았구나!', h: '숨은 알을 찾으면 편지가 와!', p: mMiss('egg'), c: '#dff5d8', o: 'egg' },
  stack: { t: [10, 50, 150], s: n => `블럭을 ${n} 개 쌓았구나!`, m: '블럭을 또 많이 쌓았구나!', h: '블럭을 쌓으면 편지가 와!', p: mBig('stack'), c: '#ffe1de', o: 'stack' },
  wash: { t: [3, 10, 25], s: n => `반짝반짝 닦기를 ${n} 번 했구나!`, m: '또 반짝반짝 깨끗하게 닦았구나!', h: '깨끗하게 씻겨 주면 편지가 와!', p: mBig('car'), c: '#c9eefc', o: 'car' },
  amb: { t: [2, 6, 15], s: n => `아픈 공룡을 ${n} 번 도와줬구나!`, m: '아픈 공룡을 또 많이 도와줬구나!', h: '아픈 공룡을 도와주면 편지가 와!', p: mMiss('amb'), c: '#d9f0ff', o: 'amb' },
  errand: { t: [2, 6, 15], s: n => `가족 심부름을 ${n} 번 했구나!`, m: '심부름을 또 많이 했구나!', h: '심부름을 하면 편지가 와!', p: mMiss('errand'), c: '#ffe9d2' },
  fos: { t: [2, 6, 15], s: n => `화석을 ${n} 개 찾았구나!`, m: '화석을 또 많이 찾았구나!', h: '화석을 찾으면 편지가 와!', p: () => ntFosPic(0), c: '#ffe9c7', o: 'museum' },
  fish: { t: [3, 10, 25, 50], s: n => `물고기를 ${n} 마리 잡았구나!`, m: '물고기를 또 많이 잡았구나!', h: '물고기를 잡으면 편지가 와!', p: () => thumb('fish0', FISH[0][2]), c: '#c9eefc', o: 'sea' },
  isle: { t: [1, 3, 8], s: n => `섬에서 보물을 ${n} 번 찾았구나!`, m: '보물을 또 많이 찾았구나!', h: '섬에서 보물을 찾으면 편지가 와!', p: () => thumb('boat', () => makeBoat().g), c: '#d3f1ff', o: 'sea' },
  grow: { t: [2, 6, 15], s: n => `텃밭에서 ${n} 번 거두었구나!`, m: '텃밭에서 또 많이 거두었구나!', h: '텃밭을 가꾸면 편지가 와!', p: mBig('farm'), c: '#dff5d8', o: 'farm' },
  craft: { t: [1, 4, 10], s: n => `뚝딱뚝딱 ${n} 개 만들었구나!`, m: '뚝딱뚝딱 또 많이 만들었구나!', h: '뚝딱 만들면 편지가 와!', p: mBig('craft'), c: '#ffe2bd', o: 'craft' },
  folk: { t: [2, 6, 15], s: n => `동물 친구에게 선물을 ${n} 번 줬구나!`, m: '동물 친구에게 또 선물을 많이 줬구나!', h: '동물 친구에게 선물을 주면 편지가 와!', p: mBig('folk'), c: '#ffe4c9', o: 'folk' },
  cook: { t: [2, 6, 15], s: n => `맛있는 요리를 ${n} 번 했구나!`, m: '맛있는 요리를 또 많이 했구나!', h: '요리를 하면 편지가 와!', p: () => { const k = Object.keys(RECIPE)[0]; return thumb('H' + k, () => mk(RECIPE[k][3]), null, 420) }, c: '#ffe1de' },
  race: { t: [2, 6, 15], s: n => `자동차 경주를 ${n} 번 했구나!`, m: '자동차 경주를 또 많이 했구나!', h: '자동차 경주를 하면 편지가 와!', p: () => opIt('race')[1], c: '#e3e7f6', o: 'race' },
  study: { t: [2, 6, 15], s: n => `공부를 ${n} 번이나 했구나!`, m: '공부를 또 많이 했구나!', h: '공부를 하면 편지가 와!', p: mBig('num'), c: '#fff0b3', o: 'num' },
  coop: { t: [2, 6, 15], s: n => `친구와 ${n} 번 힘을 합쳤구나!`, m: '친구와 또 많이 힘을 합쳤구나!', h: '둘이 같이 물건을 들면 편지가 와!', p: mMiss('coop'), c: '#e6d8fb', o: 'coop' },
  bed: { t: [1, 5, 12], s: n => `잠자리 준비를 ${n} 번 했구나!`, m: '잠자리 준비를 또 많이 했구나!', h: '잠자리 준비를 하면 편지가 와!', p: mBig('bed'), c: '#d9defc', o: 'bed' },
  mon: { t: [1, 3, 10], s: n => `몬스터 대장을 ${n} 번 이겼구나!`, m: '몬스터 대장을 또 많이 이겼구나!', h: '몬스터 대장을 이기면 편지가 와!', p: () => stagePic(0), c: '#e6dcff', o: 'mon' },
  raid: { t: [1, 3, 8], s: n => `마을을 ${n} 번 지켰구나!`, m: '마을을 또 여러 번 지켰구나!', h: '마을을 지키면 편지가 와!', p: mMiss('raid'), c: '#e6dcff' },
  pizza: { t: [2, 6, 15], s: n => `피자를 ${n} 판 구워 줬구나!`, m: '피자를 또 많이 구워 줬구나!', h: '피자를 구워 주면 편지가 와!', p: mBig('pizza'), c: '#ffe1de', o: 'pizza' },
  ice: { t: [2, 6, 15], s: n => `아이스크림을 ${n} 개 만들었구나!`, m: '아이스크림을 또 많이 만들었구나!', h: '아이스크림을 만들면 편지가 와!', p: mBig('ice'), c: '#ffe1ef', o: 'ice' },
  hide: { t: [1, 4, 10], s: n => `숨바꼭질을 ${n} 번 했구나!`, m: '숨바꼭질을 또 많이 했구나!', h: '숨은 친구를 모두 찾으면 편지가 와!', p: mBig('hide'), c: '#fff3b8', o: 'hide' },
  lunch: { t: [1, 4, 10], s: n => `도시락을 ${n} 번 갖다줬구나!`, m: '도시락을 또 많이 갖다줬구나!', h: '도시락을 갖다주면 편지가 와!', p: mMiss('lunch'), c: '#fff0b3', o: 'lunch' },
  work: { t: [2, 6, 15], s: n => `회사 일을 ${n} 번 도왔구나!`, m: '회사 일을 또 많이 도왔구나!', h: '회사 일을 도와주면 편지가 와!', p: () => wkPic('office'), c: '#d3e8ff', o: 'job' },
  swim: { t: [1, 4, 10], s: n => `물놀이를 ${n} 번 했구나!`, m: '물놀이를 또 많이 했구나!', h: '물놀이를 하면 편지가 와!', p: mBig('swim'), c: '#cdeeff', o: 'swim' }
};
// 선물이 나오는 차례. 이미 가진 것은 건너뛰고, 다 받았으면 별 두 개
const MGIFT = ['shield1', 'armor0', 'f:giftbox', 'sword1', 'armor1', 'f:rainlamp', 'shield2', 'sword2', 'f:trophy', 'armor2', 'hat:pirate', 'f:heartsofa', 'shield3', 'sword3', 'top:tiger', 'f:bigbear', 'armor3', 'acc:wings', 'hat:wizard', 'top:police', 'hat:police'], MSTAR = 2;
// mail = { n: 잘한 일마다 센 수, got: 열어 본 편지와 받은 선물 }. 안 열어 본 편지는 적어 두지 않고 n과 got에서 셈한다(두 기기의 기록을 합쳐도 어긋나지 않는다)
// 이 기능이 생기기 전부터 놀던 캐릭터: 별로 이미 받은 선물은 그대로 갖고, 편지는 지금부터 한 일로 온다
if (!load('mail', null) && load('hero', null)) { heroGive(1); heroSave(); save('own', S.own); save('mail', { n: {}, got: {} }) }
S.mail = { n: {}, got: {}, ...load('mail', {}) }; S.opn.s ??= S.opn.n;
const mailSave = () => { mailSave.on = 1; save('mail', S.mail) }, mailOnce = () => mailSave.on || (load('mail', null) ? mailSave.on = 1 : mailSave()), mailNeed = (k, i) => { const t = DEED[k].t, l = t.length; return i < l ? t[i] : t[l - 1] * (i - l + 2) };
const mailHas = g => /^(sword|shield|armor)\d$/.test(g) ? S.hero.own.includes(g) : S.own.includes(g), mailGift = () => MGIFT.find(g => !mailHas(g)) || 'star', mailGiftName = g => { const [, k, i] = g.match(/^(sword|shield|armor)(\d)$/) || []; return k ? HGEAR[k][i][0] : g[1] === ':' ? FURN[g.slice(2)][0] : SLOTS[g.split(':')[0]][1][g.split(':')[1]][0] };
function did(k, n = 1) { if (!DEED[k]) return; S.mail.n[k] = (S.mail.n[k] || 0) + n; mailSave() }
// 아직 안 열어 본 편지: 새 놀이 소식은 여러 개라도 한 통으로 모은다
const mailPlays = () => opAll() ? [] : OPENS.filter(([k, n]) => n > (S.opn.s || 0) && n <= S.opn.n && !S.opn.l.includes(k)).map(q => q[0]);
function mailList() { const l = [], p = mailPlays(); if (p.length) l.push({ play: p }); for (const k in DEED) for (let i = 0; mailNeed(k, i) <= (S.mail.n[k] || 0); i++) if (!S.mail.got[k + i]) l.push({ k, i }); return l }

/* ---------- 우체통: 내가 사는 집 앞. 집 꾸미기에서 우체통을 골랐으면 그 우체통이 그대로 내 우체통이다 ---------- */
const MB = { g: null, n: -1, told: 0, wait: 0, sig: '' }, mailHome = () => { const k = myHouse(), h = k ? HOUSES[k] : { x: -14, z: -24 }, o = (k ? HL[k] : mine0)?.L?.o?.[3]; return [h.x + 2.15, h.z + (o ? 4.3 : 4.95), +!o] };
const envM = () => { const g = grp(); add(g, rbox(1.1, .76, .12, .06), '#fff8ea', 0, 0); for (const s of [-1, 1]) add(g, rbox(.66, .06, .05, .02), '#e2b988', s * .26, .12, .06, { r: [0, 0, s * .6], flat: 1 }); add(g, ball(.13, 14), '#ff5a80', 0, -.06, .07, { s: [1, 1, .5], flat: 1 }); return g };
function mailInit() {
  const g = MB.g = grp(V.sc), box = MB.box = grp(g); OMAIL[1](box); const top = MB.top = grp(g, 0, 3, 0); top.add(envM()); top.visible = false; MB.ob = { x: 0, z: 0, r: .25 }; V.obs.push(MB.ob);
  MB.a = V.act(g, '우체통', 0, 0, .6, openMail, 4); MB.a.v = '열어 보기'; MB.a.calm = 1; let t = 9;
  V.steps.push((dt, now) => { if ((t += dt) > 1) { t = 0; mailPut() } if (top.visible) { top.position.y = 3 + Math.sin(now * 3.5) * .18; top.rotation.y = Math.sin(now * 1.7) * .45 } }); mailPut(); setInterval(mailTick, 500);
}
function mailPut() { const [x, z, own] = mailHome(), s = [x, z, own].join(); if (s === MB.sig) return; MB.sig = s; MB.g.position.set(x, 0, z); MB.box.visible = !!own; Object.assign(MB.ob, { x, z }); MB.a.x = x + .35; MB.a.z = z + 1.35 }
// 편지가 오면 놀이가 끝나고 한가해졌을 때 한 번만 알린다
const mailCalm = () => started && ['town', 'home'].includes(mode) && !busy && !edit && !M.cur && !RC && !CO && !TGO && !N.tag && !tag && !CHAT.on && !saying.length && !SEA.f && !SH.t && !GD.sit && !selfie && !document.body.classList.contains('cover') && !$('wipe').classList.contains('on') && ['catch', 'erthx', 'night', 'bye'].every(i => $(i).hidden || i === 'night' && !$(i).classList.contains('on'));
function mailTick() {
  const n = mailList().length; if (n !== MB.n) mailShow(n); MB.told = Math.min(MB.told, n); // 편지 수는 바로 바꾸고, 말로 알리는 것만 기다린다
  if (n <= MB.told || !mailCalm()) return void (MB.wait = 0); if (++MB.wait < 4) return; // 2초쯤 조용할 때
  MB.wait = 0; MB.told = n; const b = $('b-mail'); b.classList.remove('come'); void b.offsetWidth; b.classList.add('come'); [784, 1047, 1319].forEach((f, i) => tone(f, f, i * .13, .3, 'sine', .13)); talk('편지가 왔어! 우체통에 가 보자!');
}
function mailShow(n) { MB.n = n; const b = $('b-mail'); b.classList.toggle('new', n > 0); b.innerHTML = ico('mail') + (n ? `<i>${n}</i>` : ''); b.setAttribute('aria-label', n ? `새 편지 ${n}통` : '편지 모음'); if (MB.top) MB.top.visible = n > 0 }
// 화면의 편지 단추: 새 편지가 있으면 우체통까지 걸어가서 열고, 없으면 편지 모음을 보여 준다
$('b-mail').onclick = () => {
  if (busy) return; snd.tap(); mailShow(mailList().length); if (!MB.n) return mailBook(); const a = MB.a; if (mode === 'town' && !P.ride && Math.hypot(a.x - P.x, a.z - P.z) < 3) return openMail();
  autoGo({ x: a.x, z: a.z, face: a.z - 1.35, pic: mailPic(), say: '편지를 보러 가자!', run: openMail });
};
const mailPic = () => thumb('mail', envM);

/* ---------- 편지 읽기: 봉투를 누르면 이유가 나오고, 선물 상자를 누르면 받는다 ---------- */
let ML = null;
function openMail() { mailShow(mailList().length); ML = mailList()[0]; if (!ML) return mailBook(); panel('편지', `<div class="letter"><button class="env" data-mail="open" aria-label="편지 열기">${ico('mail')}</button></div>`, 'mail'); snd.star(); say('편지가 왔어! 눌러서 열어 봐!') }
function mailRead() { // 몇 번 했는지 그림을 그만큼(열 개까지) 놓아서 보여 준다
  const d = DEED[ML.k], n = d ? mailNeed(ML.k, ML.i) : 0, s = !d ? '별을 많이 모았구나!' : ML.i < d.t.length ? d.s(MNUM[n]) : d.m, k = Math.min(n, 10), pic = d?.p();
  $('pbody').innerHTML = `<div class="letter"><div class="paperl"><div class="why n${k > 5 ? 10 : k > 3 ? 5 : k}" style="background:${d?.c || '#fff3b8'}">${d ? `<img alt="" src="${pic}">`.repeat(k) : ico('star').repeat(3)}</div><p>${s}</p></div><button class="gbox" data-mail="gift" aria-label="선물 열기">${ico('gift')}</button></div>`; snd.yay(); say(`${s} 선물을 열어 봐!`);
}
function mailTake() { // 여기서 선물을 받는다. 상자를 누르기 전에 닫으면 편지는 우체통에 그대로 남는다
  const m = ML; ML = null; let pics, name, s; if (!m) return;
  if (m.play) { S.opn.s = S.opn.n; save('opn', S.opn); opNews.k = m.play; const l = m.play.slice(-3).map(opIt); pics = l.map(([n, p, c]) => `<figure><img alt="" src="${p}" style="background:${c}"><figcaption>${n}</figcaption></figure>`).join(''); s = '새 놀이가 열렸어!' }
  else {
    const g = mailGift(), [, k, i] = g.match(/^(sword|shield|armor)(\d)$/) || []; S.mail.got[m.k + m.i] = g; mailSave();
    if (g === 'star') { stars(MSTAR); pics = `<figure>${ico('star')}<figcaption>${MSTAR}</figcaption></figure>`; s = '선물이야! 별 두 개!' }
    else { if (k) { S.hero.own.push(g); S.hero.on[k] = Math.max(S.hero.on[k] ?? -1, +i); heroSave(); heroBack(1) } else { S.own.push(g); save('own', S.own) } name = mailGiftName(g); pics = `<figure><img alt="" src="${giftPic(g)}"><figcaption>${name}</figcaption></figure>`; s = `선물이야! ${name}!${k ? '' : g[1] === ':' ? ' 집에 놓아 보자!' : ' 옷장에 있어!'}` }
  }
  const n = mailList().length; mailShow(n); $('pbody').innerHTML = `<div class="letter got"><div class="conf" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#ff5a48', '#ffd93b', '#58a6ff', '#5ccf76', '#ff9cc6'][i % 5]};animation-delay:${(i * 7) % 11 * .09}s"></i>`).join('')}</div><div class="gifts">${pics}</div><button class="ok" data-mail="${n ? 'next' : 'end'}" aria-label="${n ? '다음 편지' : '다 봤어요'}">${ico(n ? 'mail' : 'check')}</button></div>`;
  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * .11, .3, 'triangle', .17)); say(s);
}
/* 편지 모음: 잘한 일마다 받은 편지 도장과, 다음 편지까지 얼마나 남았는지 */
function mailBook() {
  const card = k => { const d = DEED[k], n = S.mail.n[k] || 0; let i = 0; while (mailNeed(k, i) <= n) i++; const lo = i ? mailNeed(k, i - 1) : 0, q = d.t.map((_, j) => `<u class="${S.mail.got[k + j] ? 'on' : ''}">${ico('mail')}</u>`).join(''); return `<button data-mhow="${k}" style="background:${d.c}" aria-label="${d.h}"><img alt="" src="${d.p()}"><span>${q}</span><i><u style="width:${Math.max(4, (n - lo) / (mailNeed(k, i) - lo) * 100)}%"></u></i></button>` };
  panel('편지 모음', `<div class="mbook">${Object.keys(DEED).filter(k => !DEED[k].o || opOn(DEED[k].o) || S.mail.n[k]).map(card).join('')}</div>`, 'mail'); say('무엇을 하면 편지가 올까?');
}
$('pbody').addEventListener('click', e => {
  const d = e.target.closest('[data-mail],[data-mhow]')?.dataset; if (!d) return; if (d.mhow) { snd.star(); return say(DEED[d.mhow].h) }
  if (d.mail === 'open') mailRead(); if (d.mail === 'gift') mailTake(); if (d.mail === 'next') openMail(); if (d.mail === 'end') { closePanel(); if (opNews()) return; if (mode === 'town' && !P.ride && !busy) cheer(2) }
});
// 목소리를 만들 때 쓰는 대사 목록(tools/voice/enum.js)
const mailLines = () => [...Object.values(DEED).flatMap(d => [...d.t.map(n => d.s(MNUM[n])), d.m, d.h]), ...MGIFT.map(g => mailGiftName(g) + '!')];
share({ DEED, mailOnce, mailLines, mailCalm });
})();
