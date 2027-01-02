// 캐릭터 처음부터 다시 하기(부모님 설정): 한 캐릭터가 모은 것을 모두 비우고 새 캐릭터처럼 시작한다
/* 비우는 것: lib.js의 PERCH(별, 옷, 가방, 모은 것, 공부 단계, 편지, 열린 놀이 ...)와 모래성. 새로 저장할 것을 PERCH에 더하면 저절로 함께 비운다
   그대로 두는 것: 캐릭터의 이름과 모습, 가족, 사는 집, 온 가족이 함께 쓰는 집과 마을(아준이네 집, 과자 도시, 마을에 놓은 것), 그림과 사진, 다른 캐릭터의 기록
   지우기 바로 전에 백업하고(backup.js의 bkSave), 백업이 안 되면 지우지 않는다. 다시 시작한 시각 rst를 적어 두어서 다른 기기의 옛 기록이 이기지 못한다(acct.js의 merge, take) */
(() => {
let on = 0;
const own = c => ACCT || typeof c === 'string', at = c => `@${c}:`, rsPart = () => '<section><h3>캐릭터 처음부터 다시 하기</h3><div class="ptrow"><button data-rs="list">캐릭터 고르기</button></div><p>한 캐릭터의 별과 모은 것을 모두 비우고 처음부터 시작해요. 누구를 비울지 고른 다음 한 번 더 물어봐요.</p></section>';
const row = (t, l) => `<div class="rsr"><b>${t}</b><p>${l}</p></div>`;
function list() {
  const l = pickList().filter(own); panel('처음부터 다시 하기', `<div class="ptset"><section><h3>누구를 처음부터 다시 할까요?</h3><p>누르면 무엇이 없어지는지 보여요. 아직 아무것도 바뀌지 않아요.</p>${l.length ? `<div class="bkl rsl">${l.map(c => `<button data-rs="see" data-n="${c}"><img alt="" src="${faceFor(c, wearFor(c))}">${whoIs(c)}<small>별 ${raw(at(c) + 'stars', 0)}개</small></button>`).join('')}</div>` : ''}${ACCT ? '' : '<p>원래 캐릭터들은 로그인하지 않은 기기에서 기록을 함께 써서 한 명만 비울 수 없어요. 구글로 로그인한 다음 해 주세요.</p>'}<div class="ptrow"><button data-rs="par" data-back hidden></button></div></section></div>`, 'par');
}
function see(c, msg = '') {
  const n = whoIs(c); panel('처음부터 다시 하기', `<div class="ptset"><section><div class="rsh"><img alt="" src="${faceFor(c, wearFor(c))}"><h3>${n}: 정말 처음부터 다시 할까요?</h3></div>${row('없어져요', `별 ${raw(at(c) + 'stars', 0)}개, 산 옷과 장비, 가방, 곤충과 물고기와 화석, 키운 공룡, 공부 단계, 편지와 선물, 열린 놀이`)}${row('그대로예요', '이름과 모습, 가족, 집과 가구, 그림과 사진, 다른 캐릭터의 기록')}<p role="status">${msg || `지우기 바로 전에 백업해 두니, 마음이 바뀌면 부모님 설정의 기록 백업에서 되돌릴 수 있어요.${ACCT ? ' 이 계정으로 로그인한 다른 기기에서도 함께 바뀌어요.' : ''}`}</p><div class="ptrow"><button data-rs="list" data-back>그만두기</button><button data-rs="go" data-n="${c}" class="bad">${n} 처음부터 다시 하기</button></div></section></div>`, 'par');
}
// 옷은 새 캐릭터도 입을 수 있는 것만 남기고, 사거나 받은 것은 처음 옷으로 바꾼다
function plain(c) { const w = { ...wearFor(c) }, d = { ...WEAR0, ...NWEAR[c] }, was = S.own; S.own = []; for (const k in w) if (locked(k + ':' + w[k])) w[k] = locked(k + ':' + d[k]) ? WEAR0[k] : d[k]; S.own = was; return w }
async function reset(c) {
  if (on || !own(c) || !pickList().includes(c)) return; on = 1; panel('처음부터 다시 하기', '<div class="ptset"><section><h3>백업하고 있어요</h3><p role="status">잠시만 기다려 주세요. 끝나면 게임이 저절로 다시 열려요.</p></section></div>', 'par');
  if (!await bkSave()) { on = 0; return see(c, '백업을 하지 못해서 아무것도 지우지 않았어요. 기기의 저장 공간을 확인한 다음 다시 해 주세요.') }
  saveOff = 1; const s = at(c), w = plain(c), t = Math.max(Math.round(nowS()), (raw(s + 'rst') || 0) + 1), off = raw(s + 'raid')?.off;
  for (const k of PERCH) if (k !== 'home') rawSave(s + k, null); rawSave(s + 'sand', null); rawSave(s + 'rst', t); rawSave(s + 'opn', { v: 2, n: 0, s: 0, l: [], all: 0, t }); if (off) rawSave(s + 'raid', { off }); rawSave(s + 'wear', w);
  if (TOWN[c]) { TOWN[c].w = wearCode(w); chPush(c) } if (ACCT) { syncMark(String(c)); await Promise.race([syncUp().then(() => townPush()), new Promise(ok => setTimeout(ok, 6000))]).catch(() => { }) }
  if (N.on) drop(); sessionStorage.removeItem('go'); location.reload();
}
$('pbody').addEventListener('click', e => { const b = e.target.closest('[data-rs]'); if (!b || on) return; snd.tap(); const k = b.dataset.rs, n = b.dataset.n, c = /^\d$/.test(n) ? +n : n; if (k === 'list') list(); if (k === 'par') ptPanel(); if (k === 'see') see(c); if (k === 'go') reset(c) });
share({ rsPart });
})();
