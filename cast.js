// 배역: 누가 어떤 목소리로 말하는지 정한다. 안내와 칭찬은 전과 같은 목소리(F1)이고, 캐릭터가 하는 말만 그 캐릭터의 목소리로 나온다
/* 새 대사를 넣을 때: 캐릭터가 말하면 chat(byPal(f) / byAnim(k) / byKey('rex') ..., 글) 그대로면 된다. 대화창이 아닌 곳은 talkAs(목소리, 글, 이어서 안내가 할 말)나 sayAs(목소리, 글, o)
   새 등장인물: 아래 표에 목소리 이름을 적고, tools/voice/cast.py의 VOICE에 소리를 정한다. 파일이 없는 대사는 안내 목소리로 읽으므로 놀이가 멈추지는 않는다 */
(() => {
const VOBASE = ['ajun', 'hae', 'joo', 'mom', 'dad', 'aunt', 'mimi'], VOANIM = ['bam', 'chum', 'dubu', 'gil'];
// 놀이 속 손님과 환자: 그림 이름 → 목소리
const VOPLAY = { dino: 'mydino', pu: 'dog', cheese: 'dog', cream: 'dog', truck: 'man', 티라노: 'rex', 로봇: 'robot', '아기 공룡': 'dinokid', 곰돌이: 'dubu', 고래: 'turtle' };
const VOKEYS = ['robot', 'myrobot', 'rex', 'rexkid', 'dinokid', 'mydino', 'turtle', 'parrot', 'alien', 'driver', 'cookie', 'lulu', 'octo', 'ghost', 'dog', 'bird', 'boy', 'girl', ...VOANIM];
const VOREL = { 엄마: 'mom', 아빠: 'dad', 이모: 'aunt', 할머니: 'mimi', 할아버지: 'grandpa' }, MALE = ['아빠', '할아버지', '형', '오빠', '아들', '이모부', '고모부', '삼촌', '손자', '남편'];
const pick2 = (n, l) => l[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % l.length]; // 같은 사람은 어느 기기에서나 같은 목소리
// 사람의 목소리. 직접 만든 캐릭터는 이름과 가족 관계, 머리 모양으로 어른과 아이, 남자와 여자를 짐작한다
function voOf(n) {
  if (typeof n !== 'string') return VOBASE[n] || 'ajun'; const c = lookOf(n); if (!c) return BH[n] ? VOBASE[BH[n].b] : 'hae'; const r = relOf(n)?.[1], as = VOREL[c.nm] || VOREL[r]; if (as) return as;
  const big = SIZES[c.z]?.[1] > 1.1, girl = isFem(n) || (!MALE.includes(r) && ([3, 5, 9, 11].includes(c.s) || /유나$/.test(c.nm || '')));
  return big ? c.s === 8 ? 'grandpa' : girl ? 'woman' : 'man' : girl ? pick2(n, ['gina', 'yuna']) : pick2(n, ['hae', 'joo']);
}
const voPlay = k => VOPLAY[k] || (VOKEYS.includes(k) ? k : '');
function talkAs(v, t, tail = '') { talk(t + (tail && ' ' + tail), false, undefined, { v, t, tail }) }
function sayAs(v, t, o = {}) { say((o.head ? o.head + ' ' : '') + t, { ...o, as: { v, t, head: o.head } }) }
share({ voOf, voPlay, talkAs, sayAs });
})();
