// 집 꾸미기는 한 번에 한 사람: 먼저 시작한 사람이 끝낼 때까지 같은 집에 있는 다른 가족은 기다린다
/* 꾸미는 동안 자리 정보의 s에 시작한 때를 음수로 적는다(걷는 동안 쓰지 않는 칸이라 규칙을 바꾸지 않는다). 자리 정보는 나가거나 연결이 끊기면 서버가 지우므로 잠금도 저절로 풀린다.
   끝낸 다음에도 꾸민 집이 서버에 올라갈 때까지 잠깐 더 적어 둔다. 그래야 다음 사람이 방금 꾸민 모습에서 시작한다 */
(() => {
share({ lockCode, lockFree, lockOn, lockOff });
let at = 0, hold = 0, held = null, t = 0;
const houseOf = m => m % 20;
// 아준이네 집은 가족으로 이어진 계정끼리만 같은 집이다. 다른 가족은 저마다의 집을 꾸미므로 막지 않는다
function sameHome(r) {
  if (r.d.m === 4 || houseOf(r.d.m) !== houseOf(where())) return false; if (houseOf(r.d.m) !== 1 || !ACCT) return true;
  const k = kin(), n = r.d.n, o = typeof n === 'string' ? TOWN[n]?.o : null; return typeof n === 'string' ? !o || o === ACCT.g || k.some(c => CARDS[c]?.o === o) : k.some(c => (CARDS[c]?.b || []).includes(n));
}
function other() { let b = null; if (mode !== 'home') return b; for (const r of Object.values(N.R)) { const s = r.d.r ? 0 : r.d.s; if (!(s < -1e12) || !sameHome(r)) continue; if (!b || -s < b.at || (-s === b.at && r.id < b.r.id)) b = { r, at: -s } } return b }
const nm = r => nmOf(r.d).replace('\u2060', ''), lockSay = r => talk(iga(nm(r)) + ' 집을 꾸미고 있어! 조금만 기다리자!');
function lockCode() { return at && mode === 'home' ? -at : 0 }
function lockFree() { const o = other(); if (!o) return true; snd.no(); lockSay(o.r); return false }
function lockOn() { at = Math.round(nowS()); hold = 0 }
function lockOff() { hold = now + .01; if (ACCT) townLater(200) }
document.addEventListener('visibilitychange', () => { if (!document.hidden && edit) at = Math.round(nowS()) }); // 화면을 껐다 켜면 그동안 잠금이 풀려 있었으므로 새로 줄을 선다
setInterval(() => {
  if (hold && (now - hold > 12 || (now - hold > (houseOf(where()) === 1 ? .5 : 3.5) && !FHP))) at = hold = 0; if (at && !edit && mode !== 'home') at = hold = 0;
  const o = started && !(at && hold) ? other() : null, b = $('b-deco');
  if (edit && o && (o.at < at || (o.at === at && o.r.id < N.uid))) { endEdit(); at = hold = 0; talk(iga(nm(o.r)) + ' 먼저 꾸미고 있어! 조금만 기다리자!') }
  const id = !edit && o ? o.r.id : null; if (id === held) return; if (id) { b.insertAdjacentHTML('beforeend', `<img class="lk" alt="" src="${remoteFace(o.r)}">`); if (atMine() && !held) lockSay(o.r) } else { b.querySelectorAll('.lk').forEach(i => i.remove()); if (mode === 'home' && atMine() && !edit) talk('이제 집을 꾸밀 수 있어!') } b.classList.toggle('locked', !!id); held = id;
}, 300);
})();
