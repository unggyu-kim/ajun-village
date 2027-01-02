// 음성 대화: 같은 마을에 있는 친구와 기기끼리(WebRTC) 말한다. Firebase에는 연결 신호만 잠깐 오가고 목소리는 저장되지 않는다
(() => {
share({ vcStart, vcPub, vcAgain, vcStop, openMic, setMute, vcShow });
Object.assign(IC, { mic: '<rect x="17" y="5" width="14" height="24" rx="7" fill="#35b35a"/><path d="M10 22q0 14 14 14t14-14M24 36v7M16 43h16" fill="none" stroke="#35b35a" stroke-width="4"/>', micoff: '<rect x="17" y="5" width="14" height="24" rx="7" fill="#a7adbf"/><path d="M10 22q0 14 14 14t14-14M24 36v7M16 43h16" fill="none" stroke="#a7adbf" stroke-width="4"/><path d="M8 7l32 34" stroke="#ff5a5a" stroke-width="5"/>' });
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
// 중계 서버: LTE/5G처럼 기기끼리 바로 이어지지 않을 때만 쓴다. Open Relay가 공개한 무료 서버와 공개된 암호라 비밀이 아니다. 목소리는 암호화된 채로 지나간다
const RELAY = { host: 'staticauth.openrelay.metered.ca', key: 'openrelayprojectsecret' };
async function addRelay() {
  if (ICE[1]?.until > Date.now()) return; ICE.length = 1;
  try {
    const until = Date.now() + 864e5, username = Math.floor(until / 1000) + 3600 + ':player', enc = new TextEncoder(), k = await crypto.subtle.importKey('raw', enc.encode(RELAY.key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const credential = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(username)))));
    ICE[1] = { urls: [`turn:${RELAY.host}:80`, `turn:${RELAY.host}:80?transport=tcp`, `turns:${RELAY.host}:443?transport=tcp`], username, credential, until };
  } catch (e) { console.warn('relay', e.message) }
}
async function viaRelay(p) { try { const s = await p.pc.getStats(); let r = false; s.forEach(x => { if (x.type === 'candidate-pair' && x.nominated && x.state === 'succeeded') r = [x.localCandidateId, x.remoteCandidateId].some(i => s.get(i)?.candidateType === 'relay') }); p.relay = r } catch { } }
// 마이크는 접속할 때마다 꺼진 채로 시작하고 마이크 버튼을 눌러야 켜진다. 친구 목소리는 그대로 들린다
// v: 이번 접속 번호(0이면 꺼짐), P: 친구별 연결, L: 음성을 켠 친구, quiet: 내가 소리를 끈 친구, pend: 아직 화면에 안 보이는 친구가 보낸 신호
const VC = { want: load('voice', 1), mute: 1, v: 0, gen: 0, track: null, P: {}, L: {}, quiet: {}, pend: [], retry: {}, fails: {}, told: {} };
const vId = () => 1 + Math.floor(Math.random() * 2e9), session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t } catch { } };
const micOpen = () => !!VC.track && !VC.mute;

async function vcStart() {
  if (VC.v || !VC.want || !N.on || document.hidden || !window.RTCPeerConnection || !navigator.mediaDevices) return vcShow();
  const g = ++VC.gen, base = `rooms/${N.code}/`; VC.v = vId(); VC.base = base;
  try {
    const box = N.db.ref(base + 'sig/' + N.uid), mine = N.db.ref(base + 'voice/' + N.uid); await Promise.all([box.remove(), addRelay()]); if (g !== VC.gen) return;
    VC.box = box; VC.mine = mine; VC.all = N.db.ref(base + 'voice'); await vcPub(); if (g !== VC.gen) return;
    box.on('child_added', s => { VC.pend.push({ ...s.val(), at: Date.now() }); s.ref.remove().catch(() => { }); vcTick() });
    const got = s => { if (s.key !== N.uid) { VC.L[s.key] = s.val(); vcTick() } }; VC.all.on('child_added', got); VC.all.on('child_changed', got); VC.all.on('child_removed', s => { if (s.key === N.uid) return vcAgain(); delete VC.L[s.key]; vcTick() });
  } catch (e) { console.warn('voice', e?.code || e?.message || e); if (g === VC.gen) vcStop(); return }
  vcShow(); if (!VC.mute) openMic();
}
function vcPub() { VC.mine.onDisconnect().remove(); VC.box.onDisconnect().remove(); return VC.mine.set({ v: VC.v, m: micOpen() ? 1 : 0 }) }
function vcAgain() { if (!VC.mine) return; for (const id in VC.P) hang(id); VC.v = vId(); vcPub().catch(() => { }) } // 인터넷이 끊겼다 돌아오면 새 번호로 다시 연결
function vcStop() {
  VC.gen++; for (const id in VC.P) hang(id); closeMic();
  if (VC.mine) { VC.box.off(); VC.all.off(); for (const r of [VC.mine, VC.box]) { r.onDisconnect().cancel(); r.remove().catch(() => { }) } }
  VC.v = 0; VC.mine = VC.box = VC.all = null; VC.L = {}; VC.pend = []; VC.retry = {}; vcShow();
}

/* ---------- 마이크 ---------- */
async function openMic() {
  if (VC.track || VC.asking) return; const g = VC.gen; VC.asking = 1; session('play-and-record');
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }), t = st.getAudioTracks()[0];
    if (g !== VC.gen) { t.stop(); session('playback') } else { VC.track = t; VC.stream = st; t.enabled = !VC.mute; t.onended = () => { if (VC.track === t) { closeMic(); vcShow(); if (VC.mine) vcPub().catch(() => { }) } }; for (const id in VC.P) VC.P[id].send?.replaceTrack(trackFor(id)).catch(() => { }); if (VC.mine) vcPub().catch(() => { }) }
  } catch (e) { console.warn('mic', e.name); session('playback'); if (g === VC.gen) talk('마이크를 허락하면 친구랑 말할 수 있어!') }
  VC.asking = 0; vcShow(); if (g !== VC.gen && VC.v && !VC.mute) openMic();
}
function closeMic() { const t = VC.track; VC.track = null; VC.stream = null; VC.meter = null; if (t) { t.onended = null; t.stop(); session('playback') } for (const id in VC.P) VC.P[id].send?.replaceTrack(null).catch(() => { }) }
function setMute(m) { VC.mute = m ? 1 : 0; if (VC.track) VC.track.enabled = !m; else if (!m) openMic(); if (VC.mine) vcPub().catch(() => { }); vcShow() }
function micLevel() { // 내 목소리가 들어가고 있는지 버튼에 보여 준다
  if (!micOpen() || !AC || AC.state !== 'running') return 0; const M = VC.meter;
  try { if (!M || M.ac !== AC) { const a = AC.createAnalyser(); a.fftSize = 512; const src = AC.createMediaStreamSource(VC.stream); src.connect(a); VC.meter = { ac: AC, a, src, b: new Float32Array(512) }; return 0 } M.a.getFloatTimeDomainData(M.b); let s = 0; for (const x of M.b) s += x * x; return Math.sqrt(s / 512) } catch { return 0 }
}

/* ---------- 친구와 연결: 번호가 작은 쪽이 먼저 건다 ---------- */
const tell = (id, p, k, d) => N.db.ref(VC.base + 'sig/' + id).push({ f: N.uid, a: p.a, b: p.b, n: p.n, k, d: JSON.stringify(d) }).catch(e => console.warn('sig', e.code || e.message));
function peer(id, b, n) {
  hang(id); const pc = new RTCPeerConnection({ iceServers: ICE.map(({ until, ...s }) => s) }), p = VC.P[id] = { pc, a: VC.v, b, n, at: Date.now(), wait: [], set: 0 };
  pc.onicecandidate = e => e.candidate && VC.P[id] === p && tell(id, p, 'c', e.candidate);
  pc.ontrack = e => { p.recv = e.receiver; const el = p.el = document.createElement('audio'); el.autoplay = true; el.playsInline = true; el.srcObject = new MediaStream([e.track]); el.hidden = true; document.body.append(el); vcVol(); hearAll() };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected' && !p.ok) { p.ok = 1; VC.fails[id] = 0; setTimeout(() => viaRelay(p), 1500); hearAll(); if (!VC.told[id]) { VC.told[id] = 1; talk(rang(nmOf(N.R[id]?.d)) + ' 이제 말할 수 있어!', true) } } p.bad = pc.connectionState === 'disconnected' ? Date.now() : 0; vcShow() };
  return p;
}
function hang(id) { const p = VC.P[id]; if (!p) return; delete VC.P[id]; p.pc.onicecandidate = p.pc.ontrack = p.pc.onconnectionstatechange = null; p.pc.close(); if (p.el) { p.el.pause(); p.el.srcObject = null; p.el.remove() } const s = N.R[id]?.spk; if (s) s.visible = false }
async function dialUp(id) {
  const p = peer(id, VC.L[id].v, vId());
  try { p.send = p.pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; if (trackFor(id)) await p.send.replaceTrack(trackFor(id)); await p.pc.setLocalDescription(await p.pc.createOffer()); if (VC.P[id] === p) tell(id, p, 'o', p.pc.localDescription) } catch (e) { console.warn('call', e.message); if (VC.P[id] === p) hang(id) }
}
async function hear(m) {
  const id = m.f; let p = VC.P[id];
  try {
    const d = JSON.parse(m.d);
    if (m.k === 'o') { if (N.uid < id) return; p = peer(id, m.a, m.n); await p.pc.setRemoteDescription(d); const t = p.pc.getTransceivers()[0]; t.direction = 'sendrecv'; p.send = t.sender; if (trackFor(id)) await p.send.replaceTrack(trackFor(id)); await p.pc.setLocalDescription(await p.pc.createAnswer()); if (VC.P[id] !== p) return; tell(id, p, 'a', p.pc.localDescription) }
    else if (!p || p.n !== m.n) return; else if (m.k === 'a') await p.pc.setRemoteDescription(d); else if (!p.set) return void p.wait.push(d); else return void await p.pc.addIceCandidate(d);
    p.set = 1; for (const c of p.wait.splice(0)) await p.pc.addIceCandidate(c);
  } catch (e) { if (VC.P[id] === p) console.warn('hear', m.k, e.message) }
}
function vcTick() { // 화면에 보이는 친구하고만 연결한다
  if (!VC.v || !VC.mine) return; const t = Date.now();
  VC.pend = VC.pend.filter(m => { if (m.b !== VC.v || t - m.at > 15000) return false; if (!N.R[m.f] || VC.L[m.f]?.v !== m.a) return true; hear(m); return false });
  for (const id in VC.P) { const p = VC.P[id], s = p.pc.connectionState; if (!N.R[id] || VC.L[id]?.v !== p.b || p.a !== VC.v || s === 'failed' || s === 'closed' || (p.bad && t - p.bad > 8000) || (!p.ok && t - p.at > 20000)) { hang(id); const lost = !p.ok && N.R[id] && VC.L[id]?.v === p.b; VC.fails[id] = p.ok ? 0 : (VC.fails[id] || 0) + (lost ? 1 : 0); if (VC.fails[id] === 2 && lost) talk(nmOf(N.R[id].d) + ' 목소리가 연결되지 않아. 인터넷을 확인해 줘!', true); VC.retry[id] = t + Math.min(60000, 1000 + 5000 * VC.fails[id]) } }
  hearAll();
  for (const id in N.R) if (VC.L[id] && !VC.P[id] && N.uid < id && !(VC.retry[id] > t)) dialUp(id);
}
const hearAll = () => { for (const id in VC.P) { const el = VC.P[id].el; if (el?.paused) el.play().catch(() => { }) } }; // 아이폰이 소리를 막았으면 계속 다시 튼다
const inCall = () => Object.values(VC.P).some(p => p.ok), voiceBusy = ms => inCall() && Date.now() - Math.max(VC.heard || 0, VC.said || 0) < ms;
// 학교, 유치원, 미니게임, 그림판, 피아노는 게임이 읽어 주는 말을 들어야 놀 수 있다. 이때는 친구가 말해도 게임 소리를 끄지 않는다
const mustHear = () => mode === 'mini' || ['draw', 'piano'].some(i => !$(i).hidden);
function duck() { // 친구와 이어져 있으면 게임 소리를 줄이고, 누가 말하는 동안에는 더 줄인다
  const k = inCall() && mustHear(); gameVol = !inCall() ? 1 : voiceBusy(1200) ? k ? .5 : .12 : k ? .8 : .4; if (AC?.out && AC.out.want !== gameVol) { AC.out.want = gameVol; AC.out.gain.setTargetAtTime(gameVol, AC.currentTime, gameVol < .3 ? .05 : .3) }
}
const vcVol = () => { for (const id in VC.P) { const e = VC.P[id].el; if (e) e.muted = CALL?.st === 'on' ? CALL.id !== id : !soundOn || !!VC.quiet[id] } };

/* ---------- 화면 ---------- */
let spkTex; const spkOf = r => { if (!r.spk) { spkTex ??= canvasTex(96, 96, (c, w) => { c.fillStyle = '#35b35a'; c.beginPath(); c.arc(w / 2, w / 2, 46, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(22, 38, 14, 20); c.beginPath(); c.moveTo(34, 38); c.lineTo(52, 22); c.lineTo(52, 74); c.lineTo(34, 58); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(52, 48, 18, -.9, .9); c.stroke() }); r.spk = new T.Sprite(new T.SpriteMaterial({ map: spkTex, depthTest: false })); r.spk.renderOrder = 9; r.spk.position.y = 3.8; r.g.add(r.spk) } return r.spk };
function vcShow() { const b = $('b-mic'), on = micOpen(); b.hidden = !VC.v || !started; if (b.dataset.on !== '' + on) { b.dataset.on = on; b.innerHTML = ico(on ? 'mic' : 'micoff'); b.setAttribute('aria-label', on ? '내 마이크 끄기' : '내 마이크 켜기') } if (!on) b.classList.remove('loud') }
const vcMark = id => !VC.v ? '' : `<button class="ear" data-ear="${id}" aria-label="이 친구 소리 켜고 끄기">${VC.quiet[id] ? '소리 꺼짐' : !soundOn ? '게임 소리가 꺼져 있음' : !VC.L[id] ? '음성 안 켜짐' : !VC.P[id]?.ok ? (VC.fails[id] > 1 ? '연결 안 됨' : '연결 중') : VC.P[id].el?.paused ? '눌러서 듣기' : VC.L[id].m ? (VC.P[id].relay ? '소리 켜짐 (중계)' : '소리 켜짐') : '친구 마이크 꺼짐'}</button>`;
const vcNote = () => VC.v ? '목소리는 암호화해서 친구 기기로만 보내고 저장하지 않아요. 사진은 보내지 않아요.' : '사진과 목소리는 보내지 않아요.';
$('b-mic').onclick = () => { if (micOpen()) { setMute(true); talk('내 마이크를 껐어!') } else { setMute(false); snd.tap() } };
$('pbody').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.ear) { if (VC.P[d.ear]?.el?.paused && !VC.quiet[d.ear]) hearAll(); else VC.quiet[d.ear] = !VC.quiet[d.ear]; vcVol(); snd.tap(); showRoom() } if (d.voice) { VC.want = VC.want ? 0 : 1; save('voice', VC.want); snd.tap(); if (VC.want) vcStart(); else vcStop(); showRoom() } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) return vcStart(); vcStop(); if (!CALL) VC.mute = 1 }); // 화면을 벗어나면 마이크를 끄고, 돌아와도 꺼 둔다(통화 중일 때만 이어서 켠다)
for (const e of ['touchend', 'click']) addEventListener(e, hearAll, { capture: true, passive: true });
setInterval(vcTick, 1000);
setInterval(() => { duck(); if (!VC.v) return; vcVol(); const my = micLevel(); if (my > .02) VC.said = Date.now(); $('b-mic').classList.toggle('loud', my > .02); for (const id in VC.P) { const r = N.R[id], l = VC.P[id].recv?.getSynchronizationSources?.()[0]?.audioLevel || 0; if (!r) continue; if (l > .02) { r.loud = Date.now(); if (!VC.quiet[id]) { VC.heard = r.loud; if (l > .04 && !mustHear() && (saying.length || window.speechSynthesis?.speaking)) sayYield() } } const s = spkOf(r); s.visible = !VC.quiet[id] && soundOn && Date.now() - (r.loud || 0) < 500; s.scale.setScalar(.6 + Math.min(.4, l)) } }, 150);
setInterval(() => { for (const b of document.querySelectorAll('.ear')) { const t = document.createElement('i'); t.innerHTML = vcMark(b.dataset.ear); if (t.textContent && t.textContent !== b.textContent) b.textContent = t.textContent } }, 1000); // 친구 화면을 열어 둔 동안 음성 상태를 바로 보여 준다
share({ VC, micOpen, hearAll, inCall, voiceBusy, mustHear, vcVol, vcMark, vcNote });
})();
