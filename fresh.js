// 새 버전으로 바꾸기: 언제 게임을 새로 열어도 되는지 정하고, 하던 캐릭터로 있던 자리에서 이어지게 한다. 새 버전이 있는지 묻는 일은 index.html 맨 위(checkVer)에서 한다
let verHold = 0; // 구글 로그인 창에 다녀오는 동안에는 새로 열지 않는다(index.html이 본다)
(() => {
let busyAt = performance.now(), from = '', home = -1e9, px = 0, pz = 0;
for (const e of ['pointerdown', 'pointermove', 'pointerup', 'keydown']) addEventListener(e, v => { if (e !== 'pointermove' || v.buttons) busyAt = performance.now() }, true);
$('login').addEventListener('click', () => { verHold = Date.now() + 180000 }, true);
// 그림을 그리거나, 집을 꾸미거나, 글을 쓰거나, 친구와 말하거나 손잡고 다니는 중
const deep = () => edit || HD || CALL || RC || micOpen() || RAID?.on || ['draw', 'panel', 'invite', 'bye', 'clgo'].some(i => !$(i).hidden) || !!document.activeElement?.matches?.('input,textarea') || document.body.classList.contains('cls');
setInterval(() => {
  const t = performance.now(); if (Math.hypot(P.x - px, P.z - pz) > .05) busyAt = t; px = P.x; pz = P.z;
  if (mode !== from) { if (from && mode === 'town') home = t; from = mode }
}, 500);
// back: 방금 나갔다 돌아왔다. 아니면 마을로 막 돌아왔을 때나, 마을에서 15초쯤 가만히 있을 때
function verCalm(back) {
  if (deep()) return false; if (back) return true; const t = performance.now();
  return mode === 'town' && mailCalm() && !P.ride && P.y < .3 && !boatRide() && !atSea() && (t - home < 5000 || t - busyAt > 15000);
}
function verLeave(first) {
  try { if (N.on) drop() } catch { } $('wipe').classList.add('on'); if (first) return; sessionStorage.setItem('go', '1');
  if (mode === 'town' && !P.ride && P.y < .3 && !boatRide() && !atSea()) sessionStorage.setItem('spot', JSON.stringify([P.x, P.z]));
}
// 새로 열린 다음: 있던 자리에서 시작한다
try { const s = JSON.parse(sessionStorage.getItem('spot')); sessionStorage.removeItem('spot'); if (sessionStorage.getItem('go') && s?.every(Number.isFinite)) [P.x, P.z] = s } catch { }
share({ verCalm, verLeave });
})();
