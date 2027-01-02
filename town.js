// 마을에 사는 사람들: 직접 만든 캐릭터, 가족 관계, 빈집을 자기 집으로 만들기. 지금 아무도 그 사람으로 놀고 있지 않은 캐릭터는 스스로 돌아다닌다
/* 집 열 채. 다섯 채는 햇살마을에, mimi와 aunt2(이모네), rain1~3은 무지개마을에 있다. 처음에는 모두 빈집이고, 살 사람이 정해지면 문패가 바뀐다. home: 이사 오면 놓이는 가구 */
let TOWN, MY, HIDE, ED = null, BH = {}, GUEST, CARDS, CPEND = 0; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ readRoom, bhSet, packTo, picsTo, houseAt, mainStreets, signs, houseHome, claim, metB, resSync, resSay, townSeen, chPush, townPush, townUp, kin, cardSync,
  openInv, invDo, homeFam, homeFix });
const HOUSES = {
  haechan: { name: '파란 지붕 집', x: 134, z: 6, wall: '#cfe6ff', roof: '#3f7df0', door: '#ff5a48', home: { w: [6, 5, 0, 2], f: [6, 7, 1, 0], items: [['bath', -15.4, -2.2, 0, 1], ['toilet', -12.2, -2.5, 0, 0], ['sink', -10.2, -2.9, 0, 1], ['bed', -7, -1.4, 0, 0], ['desk', -3.8, -2.8, 0, 1], ['shelf', -1.5, -2.9, 0, 2], ['cartoy', -4.4, 1, .6, 0], ['cartoy', -2.4, 1.6, -.5, 2], ['rug', 4.6, .5, 0, 1], ['tv', 2, -2.9, 0, 1], ['sofa', 6, -2.5, 0, 0], ['robottoy', 7.7, 1.2, -.4, 2], ['stove', 11.4, -2.8, 0, 1], ['fridge', 14.9, -2.7, 0, 0], ['table', 14.6, .4, 0, 2], ['plant', 17, -2.9, 0, 1]] } },
  juwoo: { name: '초록 지붕 집', x: 174, z: 6, wall: '#fff0b8', roof: '#5ccf76', door: '#ff9a3d', home: { w: [3, 2, 5, 0], f: [4, 3, 2, 6], items: [['bath', -15.4, -2.2, 0, 3], ['toilet', -12.2, -2.5, 0, 2], ['sink', -10.2, -2.9, 0, 3], ['bed', -7, -1.4, 0, 3], ['wardrobe', -3.6, -2.9, 0, 2], ['tent', -2.6, .8, 0, 3], ['dinotoy', -5.3, 1.4, .6, 3], ['rug', 4.6, .5, 0, 2], ['piano', 2, -2.4, 0, 1], ['sofa', 6, -2.5, 0, 3], ['teddy', 7.7, .9, -.4, 7], ['balloon', .9, .6, 0, 0], ['stove', 11.4, -2.8, 0, 2], ['fridge', 14.9, -2.7, 0, 3], ['table', 14.6, .4, 0, 0], ['chair', 12.5, .7, 1.2, 1], ['lamp', 17, -2.9, 0, 4]] } },
  aunt: { name: '보라 지붕 집', x: 128, z: -23, wall: '#e6dcff', roof: '#9a63e0', door: '#ff86b5', home: { w: [6, 1, 4, 3], f: [6, 1, 5, 3], items: [['bath', -15.4, -2.2, 0, 5], ['toilet', -12.2, -2.5, 0, 4], ['sink', -10.2, -2.9, 0, 5], ['bed', -7, -1.4, 0, 5], ['wardrobe', -3.6, -2.9, 0, 4], ['lamp', -1.4, -2.9, 0, 2], ['rug', 4.6, .5, 0, 4], ['tv', 2, -2.9, 0, 4], ['sofa', 6, -2.5, 0, 5], ['plant', 8.3, -2.9, 0, 0], ['stove', 11.4, -2.8, 0, 5], ['fridge', 14.9, -2.7, 0, 4], ['table', 14.6, .4, 0, 5], ['chair', 12.5, .7, 1.2, 4], ['plant', 17, -2.9, 0, 1]] } },
  mimi: { name: '주황 지붕 집', x: -10, z: -167, wall: '#ffe9d2', roof: '#d9824f', door: '#2f9e6e', home: { w: [0, 6, 2, 6], f: [0, 2, 1, 2], items: [['bath', -15.4, -2.2, 0, 1], ['toilet', -12.2, -2.5, 0, 3], ['sink', -10.2, -2.9, 0, 1], ['bed', -7, -1.4, 0, 3], ['shelf', -3.6, -2.9, 0, 2], ['plant', -1.4, -2.9, 0, 1], ['rug', 4.6, .5, 0, 3], ['tv', 2, -2.9, 0, 3], ['sofa', 6, -2.5, 0, 2], ['teddy', 7.9, .9, -.4, 7], ['stove', 11.4, -2.8, 0, 3], ['fridge', 14.9, -2.7, 0, 1], ['table', 14.6, .4, 0, 3], ['chair', 12.5, .7, 1.2, 3], ['lamp', 17, -2.9, 0, 4]] } },
  north1: { name: '분홍 지붕 집', x: 143, z: -23, wall: '#fff0f5', roof: '#ff86b5', door: '#7a5be0', home: { w: [5, 3, 0, 1], f: [0, 1, 2, 4], items: [['bath', -15.4, -2.2, 0, 2], ['toilet', -12.2, -2.5, 0, 1], ['sink', -10.2, -2.9, 0, 2], ['bed', -7, -1.4, 0, 2], ['wardrobe', -3.6, -2.9, 0, 3], ['rug', 4.6, .5, 0, 2], ['tv', 2, -2.9, 0, 2], ['sofa', 6, -2.5, 0, 1], ['stove', 11.4, -2.8, 0, 2], ['fridge', 14.9, -2.7, 0, 1], ['table', 14.6, .4, 0, 2], ['chair', 12.5, .7, 1.2, 2]] } },
  north2: { name: '노란 지붕 집', x: 158, z: -23, wall: '#e3f4ff', roof: '#f2b01e', door: '#3f7df0', home: { w: [4, 0, 3, 2], f: [5, 1, 4, 0], items: [['bath', -15.4, -2.2, 0, 5], ['toilet', -12.2, -2.5, 0, 5], ['sink', -10.2, -2.9, 0, 5], ['bed', -7, -1.4, 0, 5], ['shelf', -3.6, -2.9, 0, 5], ['rug', 4.6, .5, 0, 5], ['tv', 2, -2.9, 0, 5], ['sofa', 6, -2.5, 0, 5], ['stove', 11.4, -2.8, 0, 5], ['fridge', 14.9, -2.7, 0, 5], ['table', 14.6, .4, 0, 5], ['chair', 12.5, .7, 1.2, 5]] } },
  aunt2: { name: '이모네 집', x: -20, z: -196, wall: '#e6dcff', roof: '#9a63e0', door: '#ff86b5', home: { w: [6, 1, 4, 3], f: [6, 1, 5, 3], items: [['bath', -15.4, -2.2, 0, 5], ['toilet', -12.2, -2.5, 0, 4], ['sink', -10.2, -2.9, 0, 5], ['bed', -7, -1.4, 0, 5], ['wardrobe', -3.6, -2.9, 0, 4], ['lamp', -1.4, -2.9, 0, 2], ['rug', 4.6, .5, 0, 4], ['tv', 2, -2.9, 0, 4], ['sofa', 6, -2.5, 0, 5], ['plant', 8.3, -2.9, 0, 0], ['stove', 11.4, -2.8, 0, 5], ['fridge', 14.9, -2.7, 0, 4], ['table', 14.6, .4, 0, 5], ['chair', 12.5, .7, 1.2, 4], ['plant', 17, -2.9, 0, 1]] } },
  rain1: { name: '하늘 지붕 집', x: -5, z: -196, wall: '#fff6e0', roof: '#58b8f5', door: '#ff9a3d', home: { w: [6, 5, 0, 2], f: [6, 7, 1, 0], items: [['bath', -15.4, -2.2, 0, 1], ['toilet', -12.2, -2.5, 0, 0], ['sink', -10.2, -2.9, 0, 1], ['bed', -7, -1.4, 0, 0], ['desk', -3.8, -2.8, 0, 1], ['shelf', -1.5, -2.9, 0, 2], ['cartoy', -4.4, 1, .6, 0], ['cartoy', -2.4, 1.6, -.5, 2], ['rug', 4.6, .5, 0, 1], ['tv', 2, -2.9, 0, 1], ['sofa', 6, -2.5, 0, 0], ['robottoy', 7.7, 1.2, -.4, 2], ['stove', 11.4, -2.8, 0, 1], ['fridge', 14.9, -2.7, 0, 0], ['table', 14.6, .4, 0, 2], ['plant', 17, -2.9, 0, 1]] } },
  rain2: { name: '민트 지붕 집', x: 10, z: -196, wall: '#ffe9ef', roof: '#3cc9ae', door: '#8a6bf0', home: { w: [3, 2, 5, 0], f: [4, 3, 2, 6], items: [['bath', -15.4, -2.2, 0, 3], ['toilet', -12.2, -2.5, 0, 2], ['sink', -10.2, -2.9, 0, 3], ['bed', -7, -1.4, 0, 3], ['wardrobe', -3.6, -2.9, 0, 2], ['tent', -2.6, .8, 0, 3], ['dinotoy', -5.3, 1.4, .6, 3], ['rug', 4.6, .5, 0, 2], ['piano', 2, -2.4, 0, 1], ['sofa', 6, -2.5, 0, 3], ['teddy', 7.7, .9, -.4, 7], ['balloon', .9, .6, 0, 0], ['stove', 11.4, -2.8, 0, 2], ['fridge', 14.9, -2.7, 0, 3], ['table', 14.6, .4, 0, 0], ['chair', 12.5, .7, 1.2, 1], ['lamp', 17, -2.9, 0, 4]] } },
  rain3: { name: '빨간 지붕 집', x: 25, z: -196, wall: '#e9f6dc', roof: '#ff5a48', door: '#3f7df0', home: { w: [5, 3, 0, 1], f: [0, 1, 2, 4], items: [['bath', -15.4, -2.2, 0, 2], ['toilet', -12.2, -2.5, 0, 1], ['sink', -10.2, -2.9, 0, 2], ['bed', -7, -1.4, 0, 2], ['wardrobe', -3.6, -2.9, 0, 3], ['rug', 4.6, .5, 0, 2], ['tv', 2, -2.9, 0, 2], ['sofa', 6, -2.5, 0, 1], ['stove', 11.4, -2.8, 0, 2], ['fridge', 14.9, -2.7, 0, 1], ['table', 14.6, .4, 0, 2], ['chair', 12.5, .7, 1.2, 2]] } }
};
const EMPTY = { w: [6, 6, 6, 6], f: [1, 1, 1, 1], items: [] };
Object.assign(IC, {
  home1: '<path d="M4 25L24 7l20 18z" fill="#ff5a48"/><path d="M9 24h30v19H9z" fill="#fff0c9"/><path d="M24 41q-9-6-7-12 4-4 7 1 3-5 7-1 2 6-7 12z" fill="#ff5a80"/>',
  tree: '<path d="M24 14v10M11 34V24h26v10" fill="none" stroke="#a5673f" stroke-width="4"/><circle cx="24" cy="10" r="7" fill="#ff9a3d"/><circle cx="11" cy="37" r="7" fill="#5ccf76"/><circle cx="37" cy="37" r="7" fill="#3f9df5"/>',
  plus: '<path d="M24 9v30M9 24h30" stroke="#5ccf76" stroke-width="8"/>', cloud: '<path d="M14 38a10 10 0 0 1 0-19 13 13 0 0 1 24-1 10 10 0 0 1 0 20z" fill="#8fd6f5"/><path d="M17 28l5 5 10-10" fill="none" stroke="#fff" stroke-width="4.500"/>'
});
const SIZES = { a: ['아기', .8], b: ['어린이', 1], c: ['큰 어린이', 1.08], d: ['어른', 1.16], e: ['키 큰 어른', 1.22] }, SKINS = ['#ffe3cc', '#ffd3b0', '#f0b98d', '#c98a5e', '#8f5b3c'];
/* 어른인지 아이인지는 키(z)로 정해진다: 어른, 키 큰 어른이면 어른이고 나머지는 아이. g는 만들거나 고칠 때 어른인지 아이인지 직접 골랐다는 표시(1.92.0부터).
   g가 없는 예전 기록 가운데 이모와 하유나는 키를 잘못 골라 둔 것이라, 어느 기기에서든 이모는 어른, 하유나는 아이로 읽는다. 서버 기록은 만든 계정만 고칠 수 있어서 읽을 때 바로잡는다 */
const isBig = z => SIZES[z][1] > 1.1, sizeOf = (nm, as, z, g) => g ? z : (nm === '이모' || as === '이모') && !isBig(z) ? 'd' : (nm === '하유나' || nm === '유나') && isBig(z) ? 'b' : z;
const STYLES = { 0: '짧은 머리', 3: '긴 머리', 5: '묶은 머리', 9: '단발머리', 11: '똥머리', 6: '뽀글머리', 10: '수염', 12: '콧수염', 7: '올린 머리', 8: '하얀 옆머리' };
// 관계: 그 사람보다 몇 세대 위인지. 관계도에서 위아래 줄을 정한다
const RELS = { 엄마: 1, 아빠: 1, 할머니: 2, 할아버지: 2, 형: 0, 누나: 0, 오빠: 0, 언니: 0, 동생: 0, 아들: -1, 딸: -1, 이모: 1, 이모부: 1, 고모: 1, 고모부: 1, 삼촌: 1, 숙모: 1, 사촌: 0, 조카: -1, 손자: -2, 손녀: -2, 남편: 0, 아내: 0, 친구: 0 };
const BREL = { 1: [0, '친구'], 2: [0, '친구'], 3: [0, '엄마'], 4: [0, '아빠'], 5: [0, '이모'], 6: [0, '할머니'] }; // 처음부터 있는 일곱 명
const MAXMINE = 12, CID = /^k[a-z0-9]{6,12}$/, cleanName = s => String(s ?? '').replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ]/g, '').replace(/ +/g, ' ').slice(0, 8);
const hasB = w => { const c = w.charCodeAt(w.length - 1) - 44032; return c >= 0 && c < 11172 && c % 28 > 0 }, iga = w => w + (hasB(w) ? '이' : '가'), rang = w => w + (hasB(w) ? '이랑' : '랑'), iya = w => w + (hasB(w) ? '이야' : '야'), ine = w => w + (hasB(w) && RELS[w] === undefined ? '이네' : '네');
const okLk = l => Array.isArray(l) ? [...new Set(l)].filter(k => Object.hasOwn(HOUSES, k)) : []; // 하트를 남긴 집들
const okJob = j => /^[a-z]{2,8}$/.test(j) ? j : '', okJobs = o => Object.fromEntries(Object.entries(o || {}).filter(([k, j]) => /^[0-6]$/.test(k) && okJob(j))); // 어른마다 고른 일터(work.js)
// 다른 기기에서 온 값은 하나하나 확인하고 쓴다
function readCh(v) {
  try {
    const d = typeof v.d === 'string' ? JSON.parse(v.d) : v, nm = cleanName(d.nm).trim(); if (!nm) return null; const w = /^\d+(\.\d+){5}$/.test(d.w) ? d.w : '0.0.0.0.0.0', to = Number.isInteger(d.to) && d.to >= 0 && d.to < 7 ? d.to : CID.test(d.to) ? d.to : null;
    return { o: String(v.o || ''), h: v.h === 'home' || HOUSES[v.h] ? v.h : '', t: +v.t || 0, nm, w, s: STYLES[d.s] ? +d.s : 0, z: sizeOf(nm, d.as, SIZES[d.z] ? d.z : 'b', d.g), ...(d.g ? { g: 1 } : {}), k: SKINS[d.k] ? +d.k : 1, to: RELS[d.as] !== undefined ? to : null, as: to !== null && RELS[d.as] !== undefined ? d.as : null, lk: okLk(d.lk), j: okJob(d.j) };
  } catch { return null }
}
const readTown = l => Object.fromEntries(Object.entries(l || {}).filter(([k]) => CID.test(k)).map(([k, v]) => [k, readCh(v)]).filter(q => q[1]));
function readRoom(L) { try { return normL(typeof L === 'string' ? JSON.parse(L) : L) } catch { return null } } // 방 모양과 가구 확인은 house.js
// 집 기록은 늘 지금 모양으로 맞춰서 들고 있는다. 처음 주는 가구(HOUSES의 home)는 예전 모양이라 그대로 넣으면 마을에 집을 그리다 멈춘다
const firstRoom = k => readRoom(JSON.stringify(HOUSES[k].home)), readHL = l => Object.fromEntries(Object.entries(l || {}).map(([k, v]) => [k, { by: v?.by, L: v?.L && readRoom(v.L) }]).filter(q => q[1].L));
TOWN = readTown(raw('town')); MY = raw('mych', []).filter(k => TOWN[k]); let PEND = raw('chp', {}), HL = readHL(raw('hl', {})), HPEND = raw('hlp', {}); HIDE = raw('hide', []); let TUP = 0, HGOT = 0; // HGOT: 서버의 집 기록을 받았는지
/* 처음부터 있던 일곱 명(아준, 이모 등)이 고른 집. 같은 이모라도 계정마다 따로라서 계정과 번호로 만든 자리(bhId)에 하나씩 적는다.
   서버에서는 직접 만든 캐릭터와 같은 town/c에 올려 규칙을 그대로 쓴다. 이름이 없는 기록이라 readTown은 지나친다. 기록이 없으면 전과 같다 */
const bhId = (n, g = ACCT?.g) => 'kb' + n + cardId(g).slice(2, 11);
function readBH(l) { const o = {}; for (const k in l || {}) try { if (!CID.test(k) || !k.startsWith('kb')) continue; const v = l[k], n = (typeof v.d === 'string' ? JSON.parse(v.d) : v).b; if (isB(n) && HOUSES[v.h] && bhId(n, String(v.o)) === k) o[k] = { o: String(v.o), b: n, h: v.h, t: +v.t || 0 } } catch { } return o }
let BPEND = raw('bhp', {}); const AMV = {}, keepBH = () => { rawSave('bh', rawH(BH)); rawSave('bhp', BPEND) };
const AJ = [0, 3, 4]; // 처음부터 아준이네인 아준이, 엄마, 아빠
const meId = () => typeof N.me === 'string' ? N.me : ACCT ? bhId(N.me ?? 0) : null, resOf = k => TOWN[k] || BH[k];
function bhSet(n, h) { const k = bhId(n); if (h) BH[k] = { o: ACCT.g, b: n, h, t: Date.now() }; else if (BH[k]) delete BH[k]; else return; BPEND[k] = 1; keepBH(); townLater(400) }
{ const m = raw('me'); if (typeof m === 'string' && (!TOWN[m] || !MY.includes(m))) rawSave('me', null) }
// 전에 캐릭터끼리 같이 쓰던 그림과 사진은 한 캐릭터에게 옮긴다(별을 옮겨 받은 캐릭터, 없으면 아준이, 아준이도 없으면 지금 노는 캐릭터). 이미 제 것이 있으면 사진첩만 합친다
function picsTo(c) {
  for (const k of PICS) { const v = localStorage.getItem('tt-' + k), q = `@${c}:${k}`; if (v == null) continue; const old = raw(q); if (old != null && k !== 'album') continue; localStorage.removeItem('tt-' + k); if (!rawSave(q, old ? [...old, ...JSON.parse(v)].slice(0, 14) : JSON.parse(v))) try { localStorage.setItem('tt-' + k, v) } catch { } }
}
if (ACCT) { const c = PERCH.some(k => raw('@0:' + k) != null) ? 0 : raw('me'); if (c != null) picsTo(c) }
const LOADED = slotOf(raw('me', 0)), lookOf = n => n === 'kdraft' ? ED : n[0] === '~' ? wkLook(n) : TOWN[n], keepTown = () => { rawSave('town', rawH(TOWN)); rawSave('mych', MY); rawSave('chp', PEND) };
const isMine = k => MY.includes(k) || (!!ACCT && BH[k]?.o === ACCT.g), rawNm = n => typeof n === 'string' ? TOWN[n]?.nm || NAMES[BH[n]?.b]?.[0] || '친구' : NAMES[n]?.[0] || '친구';
/* 부모 이름은 첫 아이 이름을 따라 저절로 정해진다: "아준이 엄마", "지호 아빠". 기록에는 전처럼 "엄마", "아빠"로 적혀 있고 보여 줄 때만 붙이므로, 아이 이름을 고치면 따라 바뀐다.
   직접 다른 이름을 지은 부모는 그 이름 그대로다. whoIs: 보이는 이름, rawNm: 적혀 있는 이름(목소리와 부르는 말) */
const isPa = w => w === '엄마' || w === '아빠', paNm = (kid, w) => kid && RELS[kid] === undefined ? `${kid}${hasB(kid) ? '이' : ''} ${w}` : w, bOf = n => BH[n] ? BH[n].b : n;
// 그 아이의 첫째 형제. 아준이는 늘 아준이
function elder(c) { for (let i = 0; i < 6 && c !== 0; i++) { const r = relOf(c), o = r?.[1] === '동생' ? r[0] : Object.keys(TOWN).find(k => TOWN[k].to === c && ['형', '누나', '오빠', '언니'].includes(TOWN[k].as)); if (o === undefined) break; c = o } return c }
function kidOf(n, mate = 1) { // 그 부모의 첫 아이. 없으면 null
  n = bOf(n); if (typeof n !== 'string') return n === 3 || n === 4 ? 0 : null; const r = relOf(n), by = l => Object.keys(TOWN).filter(k => TOWN[k].to === n && l.includes(TOWN[k].as)).sort((a, b) => TOWN[a].t - TOWN[b].t || (a < b ? -1 : 1))[0];
  if (r && isPa(r[1])) return elder(r[0]); const c = by(['아들', '딸']); if (c) return elder(c); if (!mate) return null;
  const w = ['남편', '아내'], m = r && w.includes(r[1]) ? r[0] : by(w); return m === undefined ? null : kidOf(m, 0);
}
const whoIs = n => { const w = rawNm(n); if (!isPa(w)) return w; const k = kidOf(n); return k === null ? w : paNm(rawNm(k), w) };
const paAll = () => [3, 4, ...Object.keys(TOWN).filter(k => isPa(TOWN[k].nm))].map(n => [n, whoIs(n), rawNm(n)]).filter(q => q[1] !== q[2]).sort((a, b) => b[1].length - a[1].length);
const paCut = (t, l) => l.reduce((s, [, a, b]) => s.split(a).join(b).split(a.replace('아준', '아\u2060준')).join(b), t), paIn = t => /\S (엄마|아빠)/.test(t);
const paRaw = t => paIn(t) ? paCut(t, paAll()) : t; // 목소리 파일을 찾을 때: "지호 엄마가 왔어"는 "엄마가 왔어"로 읽는다
// 아이가 제 부모를 부를 때는 그냥 "엄마", "아빠"다
function paMine(t) {
  const me = bOf(N.me ?? 0); if (!paIn(t) || oldOf(me)) return t; const r = relOf(me), up = r && (r[1] === '아들' || r[1] === '딸') ? kidOf(r[0]) : elder(me); return paCut(t, paAll().filter(q => kidOf(q[0]) === up));
}
const callOf = n => { if (typeof n !== 'string') return NAMES[n]?.[1] || '친구야'; const c = TOWN[n], w = c?.nm || '친구'; if (c && SIZES[c.z][1] > 1.1) return w; return w.length > 2 && w.endsWith('이') && hasB(w.slice(0, -1)) ? w.slice(0, -1) + '아' : w + (hasB(w) ? '아' : '야') };
// 처음부터 있던 캐릭터는 이 계정이 고른 집이 먼저다. 돌아다니는 사람이면 가족 계정이나 다른 계정의 같은 캐릭터가 고른 집을 따른다
function baseHome(n) {
  if (AJ.includes(n)) return 'home'; // 아준이, 엄마, 아빠는 아준이네 집 한 채에서 산다
  const own = ACCT && BH[bhId(n)], ours = ACCT && shown(n); if (own) return own.h; if (n === (N.me ?? 0)) return '';
  return Object.keys(BH).filter(k => BH[k].b === n && (!ours || kinCh(k))).sort((a, b) => kinCh(b) - kinCh(a) || BH[b].t - BH[a].t).map(k => BH[k].h)[0] || '';
}
const homeOf = n => typeof n === 'string' ? resOf(n)?.h || '' : baseHome(n), liveIn = k => [...Object.keys(TOWN), ...Object.keys(BH).filter(c => !AJ.includes(BH[c].b))].filter(c => resOf(c).h === k).sort((a, b) => a < b ? -1 : 1);
const myHouse = () => { const h = homeOf(N.me ?? 0); return HOUSES[h] ? h : undefined }, houseName = k => k === 'home' ? '아준이네 집' : liveIn(k).length ? ine(whoIs(headOf(k))) + ' 집' : HOUSES[k].name;
const headOf = k => { const l = liveIn(k), f = l.filter(c => !l.includes(TOWN[c]?.to)); return HL[k]?.by && l.includes(HL[k].by) ? HL[k].by : f[0] || l[0] }; // 문패에 쓸 사람
const lookSig = n => { const c = typeof n === 'string' && lookOf(n); return c ? `${n}-${c.s}${c.z}${c.k}` : n }, 
  // v: 대화창에서 쓰는 표정(makeKid의 feel), open: 말하느라 벌린 입
  faceFor = (n, w, f = [1.75, 1.75], v = '', open = 0) => thumb('nf' + lookSig(n) + wearCode(w) + v + open, () => { const k = makeKid(w, n); if (v || open) { k.feel(v, 99); for (let i = 0; i < 12; i++) { k.lip(open); k.step(.03) } } return k.g }, f);
const wearFor = n => typeof n === 'string' ? { ...wearOf(TOWN[n]?.w || '0.0.0.0.0.0'), ...(isMine(n) ? load('wear' + n, {}) : {}) } : { ...WEAR0, ...NWEAR[n], ...load(n ? 'wear' + n : 'wear', {}) };
// 로그인하면 계정에 기록이 있는 캐릭터만 나온다. 로그인하지 않은 기기는 첫 화면에서 로그인부터 한다(GUEST: 로그인이 안 되는 날에만 그냥 놀기)
GUEST = !!sessionStorage.getItem('guest');
const needLogin = () => !ACCT && !GUEST, inAcct = i => PERCH.some(k => raw(`@${i}:${k}`) != null), shown = i => !HIDE.includes(i) && (!ACCT || inAcct(i));
const pickList = () => [...[0, 1, 2, 3, 4, 5, 6].filter(shown), ...MY];

/* ---------- 집 ---------- */
function houseAt(k) { const h = HOUSES[k]; V.hs[k] = V.build({ wall: h.wall, roof: h.roof, name: '빈집', door: h.door, w: 8.6 }, h.x, h.z, h.name, () => enterHouse(k)) } // 그 마을을 지을 때 불린다(towns.js). 아직 안 지은 집은 V.hs에 없다
function mainStreets(V) { auntView(); V.hs = {} } // 걷는 길은 square.js
function signs() { if (!V?.hs) return; for (const k in HOUSES) { const g = V.hs[k], t = k === AUNT0 || liveIn(k).length ? houseName(k) : '빈집'; if (g && g.userData.t !== t) { g.userData.t = t; g.userData.resign(t); g.userData.act.name = t === '빈집' ? '빈집' : t } if (STOPS[k]) STOPS[k][0] = houseName(k) } STOPS.home[0] = myHouse() ? '아준이네 집' : '우리 집'; storeys() }
const nearTo = (c, id, to) => isMine(c) || kinCh(c) || (typeof id === 'string' && !!TOWN[c] && (to === c || TOWN[c].to === id || (TOWN[c].to !== null && TOWN[c].to === to))), canJoin = k => { const f = homeFam(N.me ?? 0), l = liveIn(k); return !f.aj && (k !== AUNT0 || f.a5) && (!f.fix || f.fix === k) && (!l.length || l.some(c => nearTo(c, N.me, TOWN[N.me]?.to))) }; // 빈집이거나 가족이 사는 집. 가족의 집은 한 채뿐이라, 내가 옮길 수 없는 가족이 이미 사는 집이 있으면 그 집만 된다
function houseHome(k) { const L = liveIn(k).length ? readRoom(HL[k]?.L) || HOUSES[k].home : EMPTY; return makeHome(L, L => { if (homeOf(N.me) !== k) return; HL[k] = { by: headOf(k), L: JSON.parse(JSON.stringify(L)) }; HPEND[k] = meId(); rawSave('hl', HL); rawSave('hlp', HPEND); townLater() }) }
const atMine = () => mode === 'home' && (H.who || 'home') === (myHouse() || 'home'), claimable = () => mode === 'home' && !atMine() && (HOUSES[H.who] ? canJoin(H.who) : H === mine0 && typeof N.me !== 'string'); // 이사 간 이모는 아준이네 집으로 돌아올 수 있다
$('b-claim').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${IC.home1}</svg><span>우리 집으로 하기</span>`;
$('b-claim').onclick = () => {
  if (busy || !claimable()) return; snd.tap(); const k = H.who || 'home', base = typeof N.me !== 'string'; if (base && !ACCT) { panel('빈집이에요', `<div class="famask"><p class="note big">구글로 로그인하면 ${iga(whoIs(N.me ?? 0))} 이 집에서 살 수 있어요</p><div class="netrow"><button data-fam="no">다음에</button><button data-fam="login" class="ok">로그인하기</button></div></div>`, 'fam'); return say('빈집이야!') }
  const l = k === 'home' ? [] : liveIn(k), old = homeOf(N.me ?? 0), all = k === 'home' ? 1 : movers(k).length; panel(houseName(k), `<div class="famask"><img alt="" src="${housePic(k)}"><p class="note big">${l.length ? `${ine(whoIs(headOf(k)))} 집에서 같이 살까요?` : k === 'home' ? '다시 아준이네 집에서 살까요?' : '이 집을 우리 집으로 할까요?'}</p>${HOUSES[old] ? `<p class="note">지금 사는 ${houseName(old)}에서 이사 와요</p>${all > 1 ? '<p class="note">가족이 모두 함께 이사해요</p>' : ''}` : base ? '<p class="note">나중에 아준이네 집으로 다시 돌아갈 수 있어요</p>' : ''}<div class="netrow"><button data-fam="no">다음에</button><button data-fam="claim" data-h="${k}" class="ok">${ico('check')} 우리 집으로 하기</button></div></div>`, 'fam'); say('이 집을 우리 집으로 할까?');
};
const housePic = k => thumb('hs' + k, () => k === 'home' ? makeHouse({ wall: '#fff0c9', roof: '#ff6b57', name: '우리 집', w: 9 }) : makeHouse({ ...HOUSES[k], name: '우리 집', w: 8.6 }));
// 이사할 때 같이 가는 사람들: 나와, 지금 집이 있는 우리 식구
const movers = k => homeFam(N.me ?? 0).ids.filter(c => c !== meId() && resOf(c).h && resOf(c).h !== k && isMine(c)).concat(meId());
function setHome(c, h) { delete AMV[c]; if (TOWN[c]) { TOWN[c].h = h; TOWN[c].t = Date.now(); chPush(c) } else if (c) bhSet(BH[c]?.b ?? N.me ?? 0, h === 'home' ? '' : h) }
function claim(k) {
  const home = k === 'home', was = home || liveIn(k).length, l = home ? [meId()] : movers(k), from = [...new Set(l.map(c => resOf(c)?.h))].filter(h => HOUSES[h] && h !== k); for (const c of l) setHome(c, k);
  if (!was) { HL[k] = { by: meId(), L: firstRoom(k) }; HPEND[k] = meId(); rawSave('hl', HL); rawSave('hlp', HPEND) } for (const h of from) packTo(h, k);
  wipe(() => { if (!home) delete homes[k]; useHome(home ? undefined : k); H.sc.add(kid.g); place(...inHome(4.6, 2.2), 0); petHome(); hud(); townSeen(); snd.yay(); cheer(3); for (let i = 0; i < 4; i++) setTimeout(() => mode === 'home' && burst(H.sc, rnd(-3, 9), 4, 1, undefined, 28, 6, 6), i * 300); talk('이제 여기가 우리 집이야! 예쁘게 꾸며 보자!') })
}

/* ---------- 한 가족에 집은 한 채 ----------
   한 집 식구는 부부와 아직 어린 아이들이다. 이모네, 할머니네처럼 다 큰 형제와 부모는 따로 한 가족으로 본다.
   아준이, 엄마, 아빠와 그 아이들은 늘 아준이네 집이다. 1.70.0까지 "아준이네 새집"으로 고른 기록은 세지 않아서 그 집은 바로 빈집이 된다 */
const PAIRS = [['엄마', '아빠'], ['할머니', '할아버지'], ['이모', '이모부'], ['고모', '고모부'], ['숙모', '삼촌']], SIBS = ['형', '누나', '오빠', '언니', '동생'];
// me: 캐릭터(번호나 이름표), e: 만들거나 고치는 중인 캐릭터. 처음부터 있던 캐릭터는 계정마다 다른 사람이라 남의 것에는 계정을 붙인다
// ids: 식구 가운데 집을 고를 수 있는 사람들, aj: 아준이네인지, hs: { 식구가 사는 집: 몇 명 }, fix: 다른 계정의 식구가 이미 사는 집
function homeFam(me, e) {
  const os = new Set(kin().map(c => cardOf(c).o)), id = e && (e.id || 'kdraft'), T = e ? { ...TOWN, [id]: { ...TOWN[e.id], z: e.z, to: e.to, as: e.as } } : TOWN, ours = c => c === id || c === meId() || isMine(c) || os.has(resOf(c)?.o), nd = (n, c) => typeof n === 'string' || AJ.includes(n) || ours(c) ? n : resOf(c).o + ':' + n;
  const big = n => T[n] ? SIZES[T[n].z][1] > 1.1 : +String(n).split(':').pop() > 2, link = new Map(), tie = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) link.set(x, [...(link.get(x) || []), y]) }, at = {}, put = (c, n, to, as) => ((at[(ours(c) ? '' : resOf(c).o) + '|' + to] ??= {})[as] ??= new Set()).add(n);
  tie(0, 3); tie(0, 4); put2(5, '이모'); put2(6, '할머니'); function put2(b, as) { if (me === b) put(meId(), b, 0, as); for (const c in BH) if (BH[c].b === b) put(c, nd(b, c), 0, as) }
  for (const c in T) { const { to, as } = T[c]; if (to === null || to === undefined || !as || (typeof to === 'string' && !T[to])) continue; const t = nd(to, c); put(c, c, t, as); if (as === '남편' || as === '아내' || ((as === '엄마' || as === '아빠') && !big(t)) || ((as === '아들' || as === '딸') && !big(c)) || (SIBS.includes(as) && !big(c) && !big(t))) tie(c, t) }
  for (const q of Object.values(at)) for (const [a, b] of PAIRS) if (q[a]?.size === 1 && q[b]?.size === 1) tie([...q[a]][0], [...q[b]][0]);
  const all = [e ? id : BH[me] ? nd(BH[me].b, me) : me]; for (let i = 0; i < all.length; i++) for (const n of link.get(all[i]) || []) if (!all.includes(n)) all.push(n);
  const aj = all.some(n => AJ.includes(n)), ids = [...all.filter(n => TOWN[n]), ...Object.keys(BH).filter(c => !AJ.includes(BH[c].b) && all.includes(nd(BH[c].b, c)))], hs = {}; for (const c of ids) { const h = resOf(c).h; if (c !== e?.id && h) hs[h] = (hs[h] || 0) + 1 }
  return { ids, aj, hs, a5: all.some(n => n === 5 || T[n]?.nm === '이모'), fix: ids.filter(c => c !== e?.id && !isMine(c) && HOUSES[resOf(c).h]).map(c => resOf(c).h)[0] };
}
/* 이모네 집은 무지개마을에 새로 지은 AUNT0이다(1.87.0). 1.84.0이 햇살마을로 옮긴 것을 바로잡는다. AUNT0은 이모네 식구만 고를 수 있다.
   서버 기록은 이모의 계정만 고칠 수 있어서, AUNTAT 전에 햇살마을로 적힌 이모네 기록을 어느 기기에서든 AUNT0으로 읽는다(auntView).
   진짜 기록은 이모의 기기가 켜질 때 고친다(auntWrite). AUNTAT 뒤에 이모가 스스로 고른 집은 그대로 따른다. 이모는 babyIn(baby.js)과 같게 찾는다 */
const AUNT0 = 'aunt2', AUNTAT = Date.UTC(2027, 0, 1, 18), SUNH = ['aunt', 'north1', 'north2', 'haechan', 'juwoo'];
const isAunt = c => Object.values(BH).some(q => q.b === 5) ? BH[c]?.b === 5 : TOWN[c]?.nm === '이모' || TOWN[c]?.as === '이모', auntFam = f => !f.aj && f.ids.some(isAunt);
function auntView() { // 여러 번 불러도 같다. AMV: { 바꿔 읽은 사람: { o: 바꾼 기록, h: 적혀 있던 집 } }
  for (const c in AMV) { const o = resOf(c); if (o && o === AMV[c].o && o.h === AUNT0) o.h = AMV[c].h; delete AMV[c] }
  const all = [...Object.keys(BH), ...Object.keys(TOWN)].filter(c => SUNH.includes(resOf(c).h) && resOf(c).t < AUNTAT).sort(), a = all.find(c => isAunt(c) && auntFam(homeFam(c))) || all.find(c => auntFam(homeFam(c))); if (!a) return;
  const ids = homeFam(a).ids, from = resOf(a).h; if (liveIn(AUNT0).some(c => !ids.includes(c))) return; // 다른 사람이 살고 있으면 밀어내지 않는다
  for (const c of all) if (ids.includes(c)) { AMV[c] = { o: resOf(c), h: resOf(c).h }; resOf(c).h = AUNT0 }
  if (!isAunt(a) || HPEND[AUNT0]) return; // 이모가 이미 옮겼거나 방금 꾸민 집이면 가구는 그대로 둔다
  const L = readRoom(JSON.stringify(HL[from]?.L || HOUSES[from].home)), was = JSON.stringify(HL[AUNT0]?.L); L.ht = Math.max(0, (L.ht || 0) - likes(AUNT0) + likes(from)); HL[AUNT0] = { by: a, L }; if (JSON.stringify(L) !== was && homes[AUNT0] && H !== homes[AUNT0]) delete homes[AUNT0];
}
function auntWrite() { // 바꿔 읽은 것을 이모의 기기에서 진짜 기록으로 적는다
  for (const c of Object.keys(AMV).filter(isMine)) { setHome(c, AUNT0); if (isAunt(c)) { HPEND[AUNT0] = c; rawSave('hl', HL); rawSave('hlp', HPEND) } }
}
const rawH = l => Object.fromEntries(Object.entries(l).map(([c, o]) => [c, AMV[c] ? { ...o, h: AMV[c].h } : o])); // 기기에는 서버에 적힌 그대로 남긴다
// 식구가 여러 집에 나뉘어 살면 남길 집: 사람이 많은 집, 같으면 가구가 많은 집. 어느 기기에서 골라도 같다
const oneOf = f => f.aj ? 'home' : Object.keys(f.hs).filter(h => HOUSES[h]).sort((a, b) => (auntFam(f) ? (b === AUNT0) - (a === AUNT0) : 0) || f.hs[b] - f.hs[a] || (HL[b]?.L.items.length || 0) - (HL[a]?.L.items.length || 0) || (a < b ? -1 : 1))[0];
// 비우는 집의 가구를 이사 가는 집 창고에 넣는다. 은우와 계단은 가구가 아니라서 뺀다
function packTo(from, k) {
  if (!HOUSES[from] || from === k || liveIn(from).length || (k === 'home' && !homeReady())) return; const A = HL[from]?.L, to = k === 'home' ? mine0.L : HL[k]?.L; if (!A || !to) return; const st = to.st.map(q => [...q]); for (const [t, c, s, n, c2] of [...A.items.filter(i => !['stairs', 'stairdn', 'eunwoo'].includes(i[0])).map(i => [i[0], i[4], i[5], 1, i[7]]), ...A.st]) { const e = st.find(q => q[0] === t && q[1] === c && q[2] === s && (q[4] || 0) === (c2 || 0)); if (e) e[3] = Math.min(99, e[3] + n); else if (st.length < STMAX2) st.push([t, c, s, n, ...(c2 ? [c2] : [])]) }
  while (st.length > to.st.length && JSON.stringify({ ...to, st }).length > 5800) st.pop(); // 서버에 올릴 수 있는 크기(6000자)를 넘지 않게
  to.st = st; to.ht = (to.ht || 0) + (A.ht || 0); delete HL[from]; delete HPEND[from]; if (H !== homes[from]) delete homes[from]; if (k === 'home') mine0.save(); else { HPEND[k] = liveIn(k).find(isMine); if (homes[k] && homes[k] !== H) delete homes[k] } rawSave('hl', HL); rawSave('hlp', HPEND);
}
// 서버의 기록을 다 받은 다음에, 내 캐릭터가 식구와 다른 집에 살고 있으면 한 집으로 모은다
let fixT = 0;
function homeFix() {
  clearTimeout(fixT); auntWrite(); const l = [...MY, ...Object.keys(BH).filter(isMine)], go = []; for (const c of l) { const b = BH[c]?.b, h = resOf(c)?.h; if (AJ.includes(b)) { go.push([c, h, 'home']); continue } if (!h) continue; const f = homeFam(c), k = oneOf(f); if (k && k !== h && (f.aj || Object.keys(f.hs).length > 1)) go.push([c, h, k, k === AUNT0 && auntFam(f)]) }
  if (!go.length) return; if (edit || busy || !mine0 || $('wipe').classList.contains('on') || !homeReady() || (mode === 'home' && go.some(q => q.includes(H.who || 'home')))) return void (fixT = setTimeout(homeFix, 2000));
  for (const [c, , k] of go) setHome(c, k); for (const [, h, k, s] of go) if (!s) packTo(h, k); /* s: 가구는 이모의 계정이 이미 옮겼다 */ townLater(400); townSeen();
}

/* ---------- 돌아다니는 사람들: 지금 아무도 그 사람으로 놀고 있지 않은 캐릭터 ---------- */
let palBub = null; const lastAt = {}, played = n => n != null && ((N.me ?? 0) === n || Object.values(N.R).some(r => r.d.n === n));
// 처음부터 있는 일곱 명은 누군가 쓰는 캐릭터만 나온다: 이 계정의 캐릭터, 다른 계정이 첫 화면에 둔 캐릭터(CARDS), 방금까지 같이 놀던 캐릭터
const METB = new Set(), LASTW = raw('lastw', {}), isB = n => Number.isInteger(n) && n >= 0 && n < 7, baseIn = n => (ACCT && shown(n)) || METB.has(n) || Object.values(CARDS).some(c => c.b.includes(n));
const bigOf = n => typeof n === 'string' ? SIZES[TOWN[n].z][1] : { 3: 1.16, 4: 1.2, 5: 1.14, 6: 1.08 }[n] || 1, oldOf = n => typeof n === 'string' ? bigOf(n) > 1.1 : n > 2;
function metB(d) { if (!isB(d.n)) return; METB.add(d.n); if (/^\d+(\.\d+){5}$/.test(d.w) && LASTW[d.n] !== d.w) { LASTW[d.n] = d.w; rawSave('lastw', LASTW) } } // 나간 사람이 입고 있던 옷 그대로 돌아다닌다
const npcWear = n => isB(n) && LASTW[n] && !load(n ? 'wear' + n : 'wear', null) ? wearOf(LASTW[n]) : wearFor(n);
function resBody(f) {
  const q = f.k = makeKid(f.wear, f.id); q.free = bake(q.parts()); q.t = rnd(0, 9); q.umb = grp(); V.sc.add(q.g); q.g.userData.pal = String(f.id); q.g.visible = false; f.tag = nameTag(whoIs(f.id)); f.tag.position.y = 3.05 * Math.max(1, bigOf(f.id)); q.g.add(f.tag);
  const hit = add(q.g, ball(1.15, 8), W, 0, 1.3, 0); hit.visible = false; f.bub = grp(q.g, 0, 3.75, 0); const t = palBub ??= canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect ? c.roundRect(8, 6, 112, 92, 34) : c.rect(8, 6, 112, 92); c.fill(); c.beginPath(); c.moveTo(48, 94); c.lineTo(64, 122); c.lineTo(80, 94); c.fill(); c.fillStyle = '#ff5a80'; c.beginPath(); c.moveTo(64, 82); c.bezierCurveTo(16, 52, 40, 18, 64, 40); c.bezierCurveTo(88, 18, 112, 52, 64, 82); c.fill() }); const s = new T.Sprite(new T.SpriteMaterial({ map: t })); s.scale.setScalar(1.3); f.bub.add(s); f.bub.visible = false;
}
function resDrop(id) { const f = FR[id]; if (!f) return; if (pal === f) closePal(); if (tag?.f === f) tag = null; delete FR[id]; f.k.g.parent?.remove(f.k.g); f.k.free(); f.tag.material.map.dispose(); f.tag.material.dispose() }
function resSync() {
  if (!V?.hs) return; const l = [...[0, 1, 2, 3, 4, 5, 6].filter(baseIn), ...Object.keys(TOWN).sort((a, b) => TOWN[b].t - TOWN[a].t)].filter(k => !played(k)).slice(0, 40); for (const k in FR) if (!l.includes(FR[k].id)) resDrop(k);
  for (const id of l) {
    const w = npcWear(id), sig = lookSig(id) + whoIs(id) + wearCode(w), old = FR[id], house = homeOf(id); if (old && old.sig === sig) { old.house = house; old.old = oldOf(id); continue }
    const f = { id, sig, name: nmOf({ n: id }), call: callOf(id).replace('아준', '아\u2060준'), wear: w, house, old: oldOf(id), t: 0, quiet: 0, h: 0, say: [] }; if (old) { for (const p of ['px', 'pz', 'wx', 'wz', 'h', 'join', 'met', 'quiet', 'work', 'back']) f[p] = old[p]; resDrop(id) }
    else { const p = lastAt[id] || WALK[house && (started || (!isB(id) && Math.random() < .6)) ? house : pick(['ps', 'pw', 'pe', 'pn', 'c1', 'c2', ...(isB(id) ? [] : ['d1', 'm0', 'kg'])])]; [f.px, f.pz] = p; delete lastAt[id] } resBody(f); FR[id] = f; f.say = resSay(f);
  }
}
// 나와의 관계에 맞춰 인사한다
function resSay(f) { const me = N.me ?? 0, a = relOf(f.id), b = relOf(me); return [a && a[0] === me ? (f.old ? `안녕! ${iya(a[1])}!` : `안녕! 나는 네 ${iya(a[1])}!`) : b && b[0] === f.id && b[1] !== '친구' ? `우리 ${b[1]} 왔구나!` : `안녕! 나는 ${iya(f.name)}!`, `${callOf(me)}, 오늘 뭐 하고 놀까?`, '만나서 반가워!'] }
const relOf = n => typeof n === 'string' ? TOWN[n]?.as && (typeof TOWN[n].to !== 'string' || TOWN[TOWN[n].to]) ? [TOWN[n].to, TOWN[n].as] : null : BREL[n] || null, relText = n => { const r = relOf(n); return r ? `${whoIs(r[0])}의 ${r[1]}` : '' };
function townSeen() { auntView(); // 누가 바뀌었을 때 마을, 문패, 화면을 다시 맞춘다
  for (const id in N.R) { const r = N.R[id]; if (r.d.ci && TOWN[r.d.ci] && r.d.n !== r.d.ci) remote(id, r.d) } resSync(); signs(); if (V?.hs && !started && !$('who').hidden) introWho(); if (!$('panel').hidden && $('pbody').querySelector('.tree')) openFam(); if (!$('panel').hidden && $('pbody').querySelector('.invs') && !$('pbody').querySelector('.tree')) openInv();
}

/* ---------- 여러 기기와 함께 보기 ---------- */
let townT = 0; const townLater = (ms = 2500) => { clearTimeout(townT); townT = setTimeout(townPush, ms) };
function chPush(id) { PEND[id] = 1; keepTown(); townLater(400) }
const chData = c => JSON.stringify({ nm: c.nm, s: c.s, z: c.z, ...(c.g ? { g: 1 } : {}), k: c.k, w: c.w, to: c.to, as: c.as, ...(c.lk?.length ? { lk: c.lk } : {}), ...(c.j ? { j: c.j } : {}) });
const cardStr = c => JSON.stringify({ fam: 1, b: c.b, i: c.i, l: c.l, j: c.j, ...(c.w ? { w: c.w, r: c.r || '' } : {}) }); // w, r: 이어받고 싶은 캐릭터(join.js)
async function townPush() {
  if (!TUP || townPush.on) return; townPush.on = 1; const TS = firebase.database.ServerValue.TIMESTAMP, T0 = N.db.ref('town');
  for (const id of Object.keys(PEND)) { const c = TOWN[id], sent = c && chData(c) + c.h; try { await slow(c ? T0.child('c/' + id).set({ o: ACCT?.g || N.uid, h: AMV[id]?.h || c.h, d: chData(c), t: TS }) : T0.child('c/' + id).remove()); if (!TOWN[id] || chData(TOWN[id]) + TOWN[id].h === sent) delete PEND[id] } catch (e) { console.warn('town', e?.code || e?.message); if (!c) delete PEND[id] } }
  for (const k of Object.keys(BPEND)) { const c = BH[k], h = c?.h; try { await slow(c ? T0.child('c/' + k).set({ o: c.o, h, d: JSON.stringify({ b: c.b }), t: TS }) : T0.child('c/' + k).remove()); if (BH[k]?.h === h) delete BPEND[k] } catch (e) { console.warn('base home', e?.code || e?.message); if (!c) delete BPEND[k] } }
  if (CPEND && myCard() && CARDS[myCard()]) { const c = CARDS[myCard()], d = cardStr(c); try { await slow(T0.child('c/' + myCard()).set({ o: ACCT.g, h: fhKey(), d, t: TS })); const q = CARDS[myCard()]; if (cardStr(q) === d) CPEND = 0 } catch (e) { console.warn('card', e?.code || e?.message) } }
  for (const k of Object.keys(HPEND)) { const by = HPEND[k], L = HL[k]; if (homeOf(by) !== k || !L) { delete HPEND[k]; continue } if (PEND[by] || BPEND[by] || AMV[by]) continue; const s = JSON.stringify(L.L); try { await slow(T0.child('h/' + k).set({ by, d: s })); if (JSON.stringify(HL[k].L) === s) delete HPEND[k] } catch (e) { console.warn('house', e?.code || e?.message) } }
  if (FHP && ACCT) await fhPush(); keepTown(); keepBH(); rawSave('hlp', HPEND); townPush.on = 0; if (Object.keys(PEND).length || Object.keys(BPEND).length || Object.keys(HPEND).length || CPEND || (FHP && ACCT)) townLater(20000);
}
function townUp() { // 비밀번호를 넣은 기기만 볼 수 있다. 새 규칙이 아직 없으면 이 기기에서만 보인다
  if (TUP || !N.db) return; TUP = 1; const R0 = N.db.ref('town'), no = e => { console.warn('town', e?.code || e?.message); TUP = N.ext = 0 };
  R0.child('c').on('value', s => {
    const l = readTown(s.val()), ids = [N.uid, ACCT?.g]; for (const k in PEND) TOWN[k] ? l[k] = TOWN[k] : delete l[k]; for (const k of MY) if (l[k] && ids.includes(l[k].o) === false && !PEND[k]) l[k].o = ''; TOWN = l; MY = Object.keys(l).filter(k => PEND[k] || ids.includes(l[k].o)).sort((a, b) => MY.includes(b) - MY.includes(a) || MY.indexOf(a) - MY.indexOf(b)); N.ext = 1; const bh = readBH(s.val()); for (const k in BPEND) BH[k] ? bh[k] = BH[k] : delete bh[k]; BH = bh; keepBH(); keepTown(); cardsIn(s.val()); auntView(); putIn(s.val()); cdIn(s.val()); townSeen(); jnIn(s.val()); if (HGOT) /* 가구 기록이 뒤따라 올 수 있어 조금 기다린다 */ { clearTimeout(fixT); fixT = setTimeout(homeFix, 1500) } townLater(300)
  }, no);
  R0.child('h').on('value', s => { const v = s.val() || {}; for (const k in HOUSES) if (!HPEND[k]) { const L = v[k] && readRoom(v[k].d), was = JSON.stringify(HL[k]?.L); if (L) HL[k] = { by: String(v[k].by), L }; else delete HL[k]; if (JSON.stringify(HL[k]?.L) !== was && homes[k] && H !== homes[k]) delete homes[k] } rawSave('hl', HL); auntView(); signs(); fhIn(v); HGOT = 1; homeFix() }, () => { });
}

/* ---------- 가족 초대: 계정이 달라도 한 가족으로 묶기 ----------
   계정마다 카드 한 장을 town에 올린다. b: 그 계정의 원래 캐릭터 번호, i: 내가 가족으로 고른 계정의 카드. 서로 고르면 가족이다(남의 카드는 못 고치므로 수락 없이는 묶이지 않는다) */
const cardId = g => { const h = s => { let x = s; for (const c of String(g)) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x.toString(36) }; return 'kf' + (h(2166136261) + h(33554467)).slice(0, 10) };
function readCards(l) { const o = {}; for (const k in l || {}) try { if (!CID.test(k) || !k.startsWith('kf')) continue; const v = l[k], d = typeof v.d === 'string' ? JSON.parse(v.d) : v; if ((d.fam !== 1) || cardId(v.o) !== k) continue; o[k] = { fam: 1, h: String(v.h || ''), o: String(v.o), b: [...new Set(d.b)].filter(i => Number.isInteger(i) && i >= 0 && i < 7), i: [...new Set(d.i)].filter(i => CID.test(i) && i !== k).slice(0, 20), l: okLk(d.l), j: okJobs(d.j), ...(CID.test(d.w) ? { w: d.w, r: String(d.r || '').slice(0, 20) } : {}) } } catch { } return o }
BH = readBH(raw('bh')); CARDS = readCards(raw('cards')); let FNO = raw('fno', []); const SEEN = new Set();
const myCard = () => ACCT ? cardId(ACCT.g) : '', cardOf = k => CARDS[k] || { b: [], i: [] }, both = (a, b) => cardOf(a).i.includes(b) && cardOf(b).i.includes(a);
function kin() { const m = myCard(), l = m ? [m] : []; for (let i = 0; i < l.length; i++) for (const k of cardOf(l[i]).i) if (!l.includes(k) && both(l[i], k)) l.push(k); return l } // 나와 이어진 모든 계정
const kinCh = k => typeof k === 'string' && !!resOf(k) && kin().some(c => cardOf(c).o === resOf(k).o), kinB = () => [...new Set(kin().flatMap(c => c === myCard() ? [] : cardOf(c).b))];
const cardCh = k => [...cardOf(k).b, ...Object.keys(TOWN).filter(c => TOWN[c].o === cardOf(k).o)], cardName = k => { const l = cardCh(k).map(whoIs); return l.slice(0, 3).join(', ') + (l.length > 3 ? ` 외 ${l.length - 3}명` : '') || '새 가족' };
const famAsk = () => { const m = myCard(); return m ? Object.keys(CARDS).filter(k => cardOf(k).i.includes(m) && !cardOf(m).i.includes(k) && !FNO.includes(k)) : [] };
function cardPut(i, x) { const m = myCard(); if (!m) return; CARDS[m] = { fam: 1, h: fhKey(), o: ACCT.g, b: [0, 1, 2, 3, 4, 5, 6].filter(n => inAcct(n) && !HIDE.includes(n)), i, l: cardOf(m).l || [], j: cardOf(m).j || {}, w: cardOf(m).w, r: cardOf(m).r, ...x }; CPEND = 1; rawSave('cards', CARDS); townLater(200) }
function wkCard(id, j) { const m = myCard(); if (!m) return; CARDS[m] = { ...cardOf(m), fam: 1, h: fhKey(), o: ACCT.g, j: { ...cardOf(m).j, [id]: j } }; CPEND = 1; rawSave('cards', CARDS); townLater(200) } // 일터(work.js)
function cardSync() { const m = myCard(); if (!m || !N.ext || !acctPull.ok || ACCT.stale) return; const b = [0, 1, 2, 3, 4, 5, 6].filter(n => inAcct(n) && !HIDE.includes(n)); if (!CARDS[m] || CARDS[m].h !== fhKey() || CARDS[m].b.join() !== b.join()) cardPut(cardOf(m).i) }
function cardsIn(l) {
  const m = myCard(), mine = CARDS[m], was = m ? kin().length : 0, first = !cardsIn.on; cardsIn.on = 1; CARDS = readCards(l); if (CPEND && mine) CARDS[m] = mine; rawSave('cards', CARDS); if (!m) return;
  const no = FNO.filter(k => cardOf(k).i.includes(m)); if (no.length !== FNO.length) save('fno', FNO = no);
  const fresh = famAsk().filter(k => !SEEN.has(k)); fresh.forEach(k => SEEN.add(k)); if (started && mode === 'town') { if (fresh.length) { snd.star(); talk('가족 초대가 왔어!') } else if (!first && kin().length > was) { snd.yay(); talk('우리는 가족이야!') } }
  cardSync(); invDot(); fhIn();
}
function invDot() { const on = askAll().length > 0; for (const k of ['b-fam', 'b-net']) $(k).classList.toggle('inv', on) }
const invRow = (k, btn) => `<div class="invr"><span class="fs">${cardCh(k).slice(0, 3).map(n => `<img alt="" src="${faceFor(n, wearFor(n))}">`).join('')}</span><b>${cardName(k)}</b>${btn}</div>`, invBtn = (a, k, t, ok) => `<button data-fam="${a}" data-n="${k}"${ok ? ' class="ok"' : ''}>${t}</button>`;
const askAll = () => { const no = FNO; return [...new Set([...famAsk(), ...Object.keys(CARDS).filter(k => k !== myCard() && !no.includes(k) && MY.includes(CARDS[k].w))])] }, askRows = () => askAll().map(k => jnRow(k) || invRow(k, invBtn('yes', k, '가족 되기', 1) + invBtn('nope', k, '괜찮아요'))).join('');
function openInv() {
  const m = myCard(), me = cardOf(m), fam = kin().filter(k => k !== m), ask = famAsk(), l = Object.keys(CARDS).filter(k => k !== m && !fam.includes(k) && !ask.includes(k) && cardCh(k).length), h = t => `<p class="lead">${t}</p>`;
  panel('가족 초대하기', `<div class="invs">${!m ? '<p class="note big">구글로 로그인하면 가족을 초대할 수 있어요</p>' : (ask.length ? h('우리를 가족으로 초대했어요') + askRows() : '') + (fam.length ? h('우리 가족') + fam.map(k => invRow(k, me.i.includes(k) ? invBtn('out', k, '가족에서 빼기') : '')).join('') : '') + h('누구를 가족으로 초대할까요?') + (l.map(k => invRow(k, me.i.includes(k) ? invBtn('out', k, '초대 취소하기') : invBtn('call', k, '초대하기', 1))).join('') || '<p class="note">초대할 사람이 아직 없어요. 가족이 자기 기기에서 구글로 로그인하고 캐릭터를 고르면 여기에 나와요.</p>')}<p class="note">초대받은 쪽이 가족 되기를 누르면 한 가족이 돼요. 별과 레벨은 계정마다 따로예요.</p></div><div class="netrow"><button data-fam="list">가족 보기</button></div>`, 'fam');
}
function invDo(a, k) {
  const m = myCard(), i = cardOf(m).i; if (!m || !CARDS[k]) return openInv(); if (a === 'nope') { save('fno', FNO = [...FNO, k]); invDot(); return openFam() } if (!N.ext) return talk('지금은 인터넷이 안 돼. 조금 이따 다시 해 보자!');
  if (a === 'out') cardPut(i.filter(q => q !== k)); else if (i.length < 20 && !i.includes(k)) cardPut([...i, k]); invDot(); if (a !== 'yes') return openInv(); snd.yay(); openFam(); talk('우리는 가족이야!');
}
share({ cardPut, AUNT0, wkCard, cardId, oldOf, isBig, readTown, HOUSES, SIZES, SKINS, STYLES, RELS, MAXMINE, CID, cleanName, hasB, iga, rang, iya, ine, firstRoom, PEND, HL, HPEND, BPEND, LOADED, lookOf, keepTown,
  isMine, whoIs, callOf, homeOf, liveIn, myHouse, houseName, lookSig, faceFor, wearFor, needLogin, inAcct, shown, pickList, nearTo, atMine, claimable,
  rawNm, isPa, paNm, elder, paRaw, paMine,
  housePic, lastAt, played, isB, bigOf, npcWear, relOf, relText, townLater, myCard, kinCh, kinB, famAsk, askRows });
})();
