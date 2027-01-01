// 놀이 하나씩 열기: 처음에는 몇 가지만 보여 주고, 별을 모을 때마다 하나씩 더 열린다. 아직 안 열린 곳에 찾아가면 무엇이 보이는지는 ribbon.js
(() => {
share({ opGain, opMark, opTrim, opSet });
Object.assign(IC, { clock: '<circle cx="24" cy="24" r="18" fill="#fff" stroke="#6a5be0" stroke-width="4.500"/><path d="M24 13v12l8 5" fill="none" stroke="#ff5a48" stroke-width="4.500"/>', gift: '<path d="M7 21h34v21H7z" fill="#ff7a9c"/><path d="M4 13h40v10H4z" fill="#ff5a80"/><path d="M20 13h8v29h-8z" fill="#ffd93b"/><path d="M24 13Q8 13 12 5q6-4 12 8Q30 1 36 5q4 8-12 8z" fill="none" stroke="#ffc52e" stroke-width="4"/>' });
/* 열리는 순서와 별. 바꾸려면 ORDER와 STEP만 고치면 된다
   ORDER: 먼저 열리는 것부터. 아준이네 마을에서 하는 놀이가 먼저고, 다른 마을로 점점 넓어진다. 여기에 없는 놀이는 늘 열려 있다
   STEP: [놀이 몇 개, 한 개마다 별 몇 개]. 지금까지 받은 별을 모두 세고, 써도 줄지 않는다. 하루에 200개쯤 모으는 아이가 보름쯤이면 다 연다 */
const ORDER = ['fire', 'egg', 'stack', 'car', 'bug', 'kinder', 'museum', 'flower', 'craft', 'amb', 'doc', 'farm', 'bed', 'race', 'box', 'tub', 'woods', 'egg2', 'num', 'put', 'brush', 'rail', 'sign', 'hangul', 'sea', 'coop', 'hparty', 'lunch', 'folk', 'bin', 'road', 'pal', 'school', 'clock', 'heart', 'party', 'slice', 'keeper', 'job', 'sand', 'ice', 'pizza', 'lab', 'hide', 'swim', 'fly', 'park', 'candy', 'dig', 'dive', 'tank', 'mer', 'mon'];
const STEP = [[4, 0], [10, 10], [15, 50], [99, 100]], OPENS = (() => { const each = STEP.flatMap(([n, s]) => Array(n).fill(s)); let t = 0; return ORDER.map((k, i) => [k, t += each[i]]) })(), ONEED = Object.fromEntries(OPENS);
// 1.95.0 전의 순서. 그때 이미 열려 있던 놀이가 새 숫자 때문에 다시 닫히지 않게 한 번만 쓴다
const OLD = { fire: 0, egg: 0, stack: 0, car: 0, bug: 5, amb: 10, museum: 14, flower: 17, kinder: 20, farm: 24, woods: 26, bed: 28, road: 30, craft: 31, lunch: 32, folk: 33, race: 35, ice: 38, job: 40, coop: 42, bin: 45, rail: 46, tub: 50, heart: 55, hide: 58, box: 65, pal: 70, party: 80, pizza: 90, lab: 95, doc: 100, clock: 110, egg2: 120, swim: 130, sea: 140, dive: 145, tank: 150, mer: 155, dig: 160, num: 180, brush: 200, fly: 225, school: 250, mon: 280 };
const opFit = o => { if (!o || o.v) return o; o.v = 2; if (!o.all) o.l = [...new Set([...(o.l || []), ...ORDER.filter(k => (o.n || 0) >= (OLD[k] ?? 0))])]; return o };
// opn = { n: 받은 별 모두, s: 편지로 알려 준 데까지의 별, l: 별과 상관없이 열린 놀이, all: 모두 열기, t: 부모님이 고른 시각, v: 2(새 순서) }. 이 기능이 생기기 전부터 놀던 캐릭터는 모두 열린 채로 시작한다
S.opn = opFit(load('opn', null)) || { v: 2, n: 0, l: [], all: +(S.stars > 0 || S.hero.lv > 1 || S.hero.xp > 0 || S.own.length > 0 || S.pet?.lv > 0 || !!S.robot || !!S.mycar), t: 0 };
const opAll = () => !!S.opn.all || (!S.opn.t && S.stars > S.opn.n), opOn = k => !(k in ONEED) || opAll() || S.opn.n >= ONEED[k] || S.opn.l.includes(k), opNext = () => OPENS.find(([k]) => !opOn(k));
const opIt = k => MISS[k] ? [MISS[k].name, thumb('m' + k, MISS[k].make), MISS[k].c] : k === 'race' ? ['자동차 경주', thumb('mrace', () => makeMyCar({ body: 'rocket', wheel: 'normal', deco: 'flag', color: 1 }).g), '#e3e7f6'] : k === 'sea' ? ['배 타고 바다로', thumb('boat', () => makeBoat().g), '#c9eefc'] : k === 'mon' ? ['몬스터 섬', stagePic(0), '#e6dcff'] : [BIG[k][0], thumb('B' + k, BIG[k][2]), BIG[k][1]];
// 별을 받기 직전에 불린다(play.js의 stars). 새로 열린 놀이는 편지로 알려 준다(mail.js)
function opGain(n) { S.opn.n += n; save('opn', S.opn) }
// 전에는 찾아간 놀이가 바로 열렸다. 이제는 별로만 열리므로 아무 일도 하지 않는다(부르는 곳은 그대로 두어도 된다)
function opMark() { }
// 할 일 화면과 놀이터 알림판에서 아직 안 열린 놀이를 빼고, 다음에 열릴 선물 상자 하나만 보여 준다(play.js의 panel)
const opId = d => d.m || d.big || (d.race ? 'race' : d.sea ? 'sea' : d.hisle ? 'mon' : '');
function opTrim() {
  const box = $('pbody').querySelector('.cards'); if (!box) return; let cut = 0; for (const b of [...box.children]) if (!opOn(opId(b.dataset))) { b.remove(); cut++ } const nx = opNext(); if (!cut || !nx) return;
  const lo = OPENS[OPENS.indexOf(nx) - 1]?.[1] || 0; box.insertAdjacentHTML('beforeend', `<button data-opgift="1" class="giftc" aria-label="새 놀이 선물">${ico('gift')}<b>새 놀이</b><i><u style="width:${clamp((S.opn.n - lo) / (nx[1] - lo) * 100, 6, 100)}%"></u></i></button>`);
}
$('pbody').addEventListener('click', e => { if (!e.target.closest('[data-opgift]')) return; snd.star(); say('별을 모으면 새 놀이가 열려!') });
function opSet(all) { S.opn = { v: 2, n: all ? S.opn.n : 0, s: all ? S.opn.n : 0, l: all ? S.opn.l : [], all: all ? 1 : 0, t: Math.max(Math.round(nowS()), (S.opn.t || 0) + 1) }; save('opn', S.opn) }
share({ OPENS, opAll, opOn, opIt, opFit });
})();
