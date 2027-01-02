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
  // 집에 들어가면 새 버전이 있는지 바로 묻고, 바꾸는 것은 밖으로 나왔을 때 한다
  if (mode !== from) { if (from && mode === 'town') home = t; if (mode === 'home') { verNext = verFail = 0; checkVer() } from = mode }
  if (t - home < 5000) verGo(); // 마을로 나온 아이가 다른 놀이를 시작하기 전에
}, 500);
// back: 방금 나갔다 돌아왔다. 아니면 마을로 막 돌아왔을 때나, 마을에서 15초쯤 가만히 있을 때
function verCalm(back) {
  if (deep()) return false; if (back) return true; const t = performance.now();
  return mode === 'town' && mailCalm() && !P.ride && P.y < .3 && !boatRide() && !atSea() && (t - home < 5000 || t - busyAt > 15000);
}
function verLeave(first) {
  try { if (N.on) drop() } catch { } $('wipe').classList.add('on'); if (first) return; sessionStorage.setItem('go', '1');
  if (mode === 'town' && !P.ride && P.y < .3 && !boatRide() && !atSea()) sessionStorage.setItem('spot2', JSON.stringify([P.x, P.z]));
}
// 새로 열린 다음: 있던 자리에서 시작한다
try { let s = JSON.parse(sessionStorage.getItem('spot2')); if (!s) { const o = JSON.parse(sessionStorage.getItem('spot')); if (o && !(o[0] < -100)) s = o } /* 예전 버전이 적은 자리. 놀이공원과 과자 도시는 1.139.0에서 옮겨서 마을 처음 자리에서 시작한다 */ sessionStorage.removeItem('spot'); sessionStorage.removeItem('spot2'); if (sessionStorage.getItem('go') && s?.every(Number.isFinite)) [P.x, P.z] = s } catch { }
// 새 버전으로 바뀐 다음 처음 들어오면 위에 작은 알림을 한 번만 띄운다. 놀이를 막지 않고 저절로 사라진다. 누르면 게시판(아이는 그림 소식, 어른은 패치 노트)
// 기기마다 버전에 한 번. 처음 온 기기에는 띄우지 않는다(이 알림이 생기기 전부터 쓰던 기기는 백업에 적힌 버전으로 안다)
const was = raw('seenv') ?? raw('baks')?.v; if (!was) rawSave('seenv', VER);
const calm = () => started && !document.hidden && ['town', 'home'].includes(mode) && !edit && !busy && !CALL && !CHAT.on && !sayOn() && !document.body.classList.contains('cls') && !document.body.classList.contains('cover') && !$('wipe').classList.contains('on') && ['panel', 'clgo', 'invite', 'chip', 'autochip', 'bye'].every(i => $(i).hidden);
function verNote() {
  const old = oldOf(N.me ?? 0), b = document.createElement('button'), bye = () => { b.classList.remove('on'); clearInterval(look); setTimeout(() => b.remove(), 400) }; rawSave('seenv', VER); b.id = 'newv'; b.dataset.noread = '';
  b.innerHTML = ico('news') + (old ? `<span><b>${VER} 버전으로 바뀌었어요</b><small>눌러서 바뀐 점 보기</small></span>` : '<span><b>새로워졌어요!</b></span>'); b.onclick = () => { snd.tap(); bye(); openNews() };
  document.body.append(b); void b.offsetWidth; b.classList.add('on'); if (!old) { tone(784, 1175, 0, .25, 'sine', .1); say('새로워졌어요!') }
  const t = performance.now(), look = setInterval(() => { if (performance.now() - t > 7000 || !['town', 'home'].includes(mode) || ['panel', 'clgo', 'invite', 'chip', 'autochip'].some(i => !$(i).hidden)) bye() }, 250);
}
if (was && was !== VER) { let n = 0; const w = setInterval(() => { n = calm() ? n + 1 : 0; if (n > 2) { clearInterval(w); verNote() } }, 500) }
share({ verCalm, verLeave });
})();
