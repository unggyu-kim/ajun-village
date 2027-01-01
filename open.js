// 놀이 하나씩 열기: 처음에는 몇 가지만 보여 주고, 별을 모을 때마다 하나씩 더 열린다. 마을을 걷다가 직접 찾아간 놀이는 그때부터 열린다
Object.assign(IC, { clock: '<circle cx="24" cy="24" r="18" fill="#fff" stroke="#6a5be0" stroke-width="4.500"/><path d="M24 13v12l8 5" fill="none" stroke="#ff5a48" stroke-width="4.500"/>', gift: '<path d="M7 21h34v21H7z" fill="#ff7a9c"/><path d="M4 13h40v10H4z" fill="#ff5a80"/><path d="M20 13h8v29h-8z" fill="#ffd93b"/><path d="M24 13Q8 13 12 5q6-4 12 8Q30 1 36 5q4 8-12 8z" fill="none" stroke="#ffc52e" stroke-width="4"/>' });
// [놀이, 지금까지 받은 별이 이만큼이면 열림]. 별을 써도 줄지 않는다. 여기에 없는 놀이는 늘 열려 있다
const OPENS = [['fire', 0], ['egg', 0], ['stack', 0], ['car', 0], ['bug', 5], ['amb', 10], ['museum', 14], ['kinder', 20], ['farm', 24], ['bed', 28], ['craft', 31], ['folk', 33], ['race', 35], ['ice', 38], ['coop', 42], ['tub', 50], ['hide', 58], ['box', 65], ['party', 80], ['pizza', 90], ['doc', 100], ['egg2', 120], ['swim', 130], ['sea', 140], ['dig', 160], ['num', 180], ['brush', 200], ['fly', 225], ['school', 250], ['mon', 280]], ONEED = Object.fromEntries(OPENS);
// opn = { n: 받은 별 모두, l: 직접 찾아가서 연 놀이, all: 모두 열기, t: 부모님이 고른 시각 }. 이 기능이 생기기 전부터 놀던 캐릭터는 모두 열린 채로 시작한다
S.opn = load('opn', null) || { n: 0, l: [], all: +(S.stars > 0 || S.hero.lv > 1 || S.hero.xp > 0 || S.own.length > 0 || S.pet?.lv > 0 || !!S.robot || !!S.mycar), t: 0 };
const opAll = () => !!S.opn.all || (!S.opn.t && S.stars > S.opn.n), opOn = k => !(k in ONEED) || opAll() || S.opn.n >= ONEED[k] || S.opn.l.includes(k), opNext = () => OPENS.find(([k]) => !opOn(k));
const opIt = k => MISS[k] ? [MISS[k].name, thumb('m' + k, MISS[k].make), MISS[k].c] : k === 'race' ? ['자동차 경주', thumb('mrace', () => makeMyCar({ body: 'rocket', wheel: 'normal', deco: 'flag', color: 1 }).g), '#e3e7f6'] : k === 'sea' ? ['배 타고 바다로', thumb('boat', () => makeBoat().g), '#c9eefc'] : k === 'mon' ? ['몬스터 섬', stagePic(0), '#e6dcff'] : [BIG[k][0], thumb('B' + k, BIG[k][2]), BIG[k][1]];
const opWait = []; let opT = 0;
function opGain(n) { // 별을 받기 직전에 불린다(play.js의 stars)
  const was = OPENS.filter(([k]) => !opOn(k)); S.opn.n += n; save('opn', S.opn); for (const [k] of was) if (opOn(k)) opWait.push(k); if (opWait.length) { clearTimeout(opT); opT = setTimeout(opParty, 2600) }
}
function opMark(k) { if (opOn(k)) return; S.opn.l.push(k); save('opn', S.opn) }
function opParty() {
  if (saying.length || gainXp.from != null || !$('lvup').hidden || !$('catch').hidden || !$('bye').hidden) return void (opT = setTimeout(opParty, 400)); const k = opWait.shift(); if (!k) return; const [n, pic, c] = opIt(k), e = $('lvup');
  e.innerHTML = `<div class="newp"><img alt="" src="${pic}" style="background:${c}"><b>${n}</b></div>`; e.hidden = false; snd.yay(); say('새 놀이가 열렸어!'); clearTimeout(lvParty.t); lvParty.t = setTimeout(() => e.hidden = true, 3200); if (opWait.length) opT = setTimeout(opParty, 3600);
}
// 할 일 화면과 놀이터 알림판에서 아직 안 열린 놀이를 빼고, 다음에 열릴 선물 상자 하나만 보여 준다(play.js의 panel)
const opId = d => d.m || d.big || (d.race ? 'race' : d.sea ? 'sea' : d.hisle ? 'mon' : '');
function opTrim() {
  const box = $('pbody').querySelector('.cards'); if (!box) return; let cut = 0; for (const b of [...box.children]) if (!opOn(opId(b.dataset))) { b.remove(); cut++ } const nx = opNext(); if (!cut || !nx) return;
  const lo = OPENS[OPENS.indexOf(nx) - 1]?.[1] || 0; box.insertAdjacentHTML('beforeend', `<button data-opgift="1" class="giftc" aria-label="새 놀이 선물">${ico('gift')}<b>새 놀이</b><i><u style="width:${clamp((S.opn.n - lo) / (nx[1] - lo) * 100, 6, 100)}%"></u></i></button>`);
}
$('pbody').addEventListener('click', e => { if (!e.target.closest('[data-opgift]')) return; snd.star(); say('별을 모으면 선물이 열려!') });
// 놀이를 시작하는 곳마다 '찾아냈다'고 적어 둔다
{ const w = (k, f) => (...a) => { opMark(typeof k === 'string' ? k : k(...a)); return f(...a) }; for (const k in MISS) MISS[k].begin = w(k, MISS[k].begin.bind(MISS[k])); openStack = w('stack', openStack); openWash = w(k => k, openWash); openKinder = w('kinder', openKinder); openParty = w('party', openParty); openDoc = w('doc', openDoc); openEgg = w('egg2', openEgg); openDig = w('dig', openDig); openNum = w('num', openNum); openBedtime = w('bed', openBedtime); openFly = w('fly', openFly); openSchool = w('school', openSchool); openPizza = w('pizza', openPizza); openIce = w('ice', openIce); openHide = w('hide', openHide); openSwim = w('swim', openSwim); startRace = w('race', startRace); enterMon = w('mon', enterMon); openMuseum = w('museum', openMuseum); const m = mount; mount = o => { if (o.kind === 'boat') opMark('sea'); return m(o) } }
function opSet(all) { S.opn = { n: all ? S.opn.n : 0, l: all ? S.opn.l : [], all: all ? 1 : 0, t: Date.now() }; opWait.length = 0; save('opn', S.opn) }
