// 친구에게 거는 전화: 폰에서 접속한 친구를 누르면 친구 화면이 울리고, 받으면 끊을 때까지 둘만 서로 들린다. 목소리는 음성 대화 연결을 그대로 쓴다
let CALL = null; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ gotCall, endCall });
 // { id, st: 'out' 거는 중 | 'in' 받는 중 | 'on' 통화 중, t }
const sendCall = (k, id) => { emote(k, id); N.t = 1; publish(0) }, callIs = id => CALL?.st === 'on' && CALL.id === id;
const trackFor = id => CALL?.st === 'on' && CALL.id !== id ? null : VC.track; // 통화 중에는 다른 친구에게 내 목소리를 보내지 않는다
const retrack = () => { for (const id in VC.P) VC.P[id].send?.replaceTrack(trackFor(id)).catch(() => { }); vcVol() };
const ringTone = () => { for (const t of [0, .06, .12, .18, .24, .3, .5, .56, .62, .68, .74, .8]) tone(t * 100 % 2 ? 1320 : 1100, 1100, t, .06, 'triangle', .12) };

function ringUp(id) {
  const r = N.R[id]; if (!r || !N.on) return talk('친구가 나갔나 봐!'); if (CALL) return talk('지금 전화하는 중이야!'); CALL = { id, st: 'out', t: Date.now(), beep: 0 }; sendCall(8, id); app = 'call'; const s = $('screen'); s.className = 'call'; s.style.setProperty('--c', '#d9f5e3');
  s.innerHTML = `<div class="who"><img alt="" src="${remoteFace(r)}"></div><b>${nmOf(r.d)}</b><p id="saying">따르릉... 전화를 걸고 있어요</p><div class="callrow"><button class="red" data-stopcall aria-label="끊기">${ico('call')}</button></div><small>지금 게임에 접속한 친구의 화면이 울려요.</small>`; callTick();
}
function gotCall(r, k) { // 친구가 보낸 신호: 8 걸기, 9 받기, 10 끊기
  const id = r.id; if (k === 8) { if (CALL?.id === id) return CALL.st === 'out' ? (sendCall(9, id), talking()) : undefined; if (CALL || !started) return sendCall(10, id); CALL = { id, st: 'in', t: Date.now(), beep: 0 }; $('ring').innerHTML = `<div><img alt="" src="${remoteFace(r)}"><b>${nmOf(r.d)}한테 전화 왔어!</b><div class="askrow"><button class="red" data-stopcall aria-label="안 받기">${ico('call')}</button><button class="green" data-answer aria-label="받기">${ico('call')}</button></div></div>`; $('ring').hidden = false; $('phone').hidden || closePhone(); say(nmOf(r.d) + '한테 전화 왔어!'); return callTick() }
  if (k === 9) return CALL?.id === id ? CALL.st === 'out' && talking() : sendCall(10, id); if (k === 10 && CALL?.id === id) endCall(CALL.st === 'on' ? '전화가 끝났어!' : CALL.st === 'out' ? '친구가 지금은 못 받는대!' : '전화가 끊겼어!', true);
}
function answer() { if (CALL?.st !== 'in') return; sendCall(9, CALL.id); talking() }
function talking() {
  Object.assign(CALL, { st: 'on', t: Date.now(), mute: VC.mute, want: VC.want }); $('ring').hidden = true; if (!$('phone').hidden) closePhone(); snd.star(); if (!VC.want) { VC.want = 1; VC.mute = 0; vcStart() } else if (VC.mute) { VC.mute = 0; if (VC.track) VC.track.enabled = true; else openMic(); if (VC.mine) vcPub().catch(() => { }); vcShow() }
  retrack(); hearAll(); $('callbar').innerHTML = `<img alt="" src="${remoteFace(N.R[CALL.id])}"><div><b>${nmOf(N.R[CALL.id].d)}</b><span></span></div><button data-stopcall aria-label="전화 끊기">${ico('call')}</button>`; $('callbar').hidden = false; callTick();
}
function endCall(t, quiet) { // quiet: 상대가 먼저 끊었을 때
  const c = CALL; if (!c) return; CALL = null; if (!quiet && N.R[c.id] && N.on) sendCall(10, c.id); $('ring').hidden = $('callbar').hidden = true; if (c.st === 'on') { if (!c.want) { VC.want = 0; VC.mute = c.mute; vcStop() } else { retrack(); if (c.mute) setMute(true) } } tone(480, 300, 0, .3); if (app === 'call' && !$('phone').hidden) show('keys'); if (t) talk(t);
}
const friendsOn = () => N.on ? Object.values(N.R) : [], onlineRow = () => friendsOn().map(r => `<button class="live" data-ring="${r.id}" aria-label="${nmOf(r.d)}에게 전화하기"><img alt="" src="${remoteFace(r)}"></button>`).join(''), dialHint = () => `<small>${friendsOn().length ? '초록 테두리: 접속한 친구' : '접속한 친구가 아직 없어요'}</small>`;
let keysSig = '';
function callTick() {
  const sig = friendsOn().map(r => r.id + r.d.n + r.d.w).join(); if (app === 'keys' && !$('phone').hidden && sig !== keysSig) show('keys'); keysSig = sig; const c = CALL; if (!c) return; const r = N.R[c.id], s = Math.floor((Date.now() - c.t) / 1000); if (!r || !N.on) return endCall('친구가 나갔어!', true);
  if (c.st !== 'on') { if (s > 28) return endCall(c.st === 'out' ? '지금은 못 받나 봐. 조금 있다 다시 걸자!' : ''); if (Date.now() - c.beep > 1900) { c.beep = Date.now(); ringTone() } return }
  const p = VC.P[c.id]; $('callbar').querySelector('span').textContent = !p?.ok ? (VC.fails[c.id] > 1 ? '연결이 안 돼요' : '연결하는 중') : !micOpen() ? '내 마이크가 꺼짐' : !VC.L[c.id]?.m ? '친구 마이크가 꺼짐' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(callTick, 400);
for (const k of ['ring', 'callbar', 'screen']) $(k).addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if ('answer' in d) answer(); if ('stopcall' in d) endCall('전화를 끊었어!'); if (d.ring) ringUp(d.ring) });
share({ trackFor, ringTone, onlineRow, dialHint });
})();
