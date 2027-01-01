// 부모님 설정: 하루 놀이 시간과 놀이 여는 방법. 놀이 시간은 처음에는 꺼져 있고, 이 기기에서 노는 모든 캐릭터에 함께 센다
// ptime = { m: 하루 몇 분(0이면 끔), d: 날짜, u: 오늘 논 초, x: 오늘만 더 준 분 }. 하루는 새벽 4시에 새로 시작한다
(() => {
share({ ptPanel, ptGate });
const PT = Object.assign({ m: 0, d: '', u: 0, x: 0 }, raw('ptime', {})), ptDay = () => { const d = new Date(Date.now() - 144e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` };
const ptSave = () => rawSave('ptime', PT), ptLeft = () => { if (PT.d !== ptDay()) { PT.d = ptDay(); PT.u = PT.x = 0; ptSave() } return PT.m ? (PT.m + PT.x) * 60 - PT.u : Infinity }, ptOver = () => ptLeft() <= 0;
let ptAt = Date.now(), ptSaid = 9, ptEnd = 0, ptQ = null;
const ptParent = () => !$('panel').hidden && $('panel').classList.contains('par');
function ptTick() {
  const t = Date.now(), dt = clamp((t - ptAt) / 1000, 0, 2); ptAt = t; if (!PT.m) { $('dusk').style.opacity = 0; if (!ptEnd) ptBye(0); return } if (ptEnd) return; if (!started) return ptBye(ptOver());
  if (!document.hidden && !ptParent()) { PT.u += dt; if (Math.floor(PT.u / 5) !== Math.floor((PT.u - dt) / 5)) ptSave() } const left = ptLeft(); $('dusk').style.opacity = clamp((180 - left) / 180, 0, 1) * .5; if (left > 180) { ptSaid = 9; return }
  EV.t = Math.max(EV.t, 60); // 끝나기 직전에는 새 일이 갑자기 생기지 않는다
  if (left > 60) { if (ptSaid > 3 && !saying.length) { ptSaid = 3; talk('조금 있으면 해가 져! 하던 놀이를 마저 하자!') } return }
  if (mode === 'town' && !busy && !RC && !$('wipe').classList.contains('on')) { WX.hold = nowS() + 60000; if (weather !== 'night') wxFade('night') } if (left > 0) { if (ptSaid > 1 && !saying.length) { ptSaid = 1; talk('해가 지고 있어! 이제 곧 잘 시간이야!') } return }
  // 하던 놀이는 2분까지 마저 하게 두고, 그다음에는 끝낸다
  if (left > -120 && (busy || $('wipe').classList.contains('on') || edit || M.cur || RC || CALL || !['town', 'home'].includes(mode) || !['panel', 'draw', 'piano', 'phone'].every(i => $(i).hidden))) return; ptFinish();
}
function ptFinish() { // 해가 지고 인사한 다음 첫 화면으로 돌아간다. 새로 열면서 친구 접속과 목소리도 함께 끊긴다
  ptEnd = 1; ptSave(); stopSong(); hush(); ptBye(1); talk('오늘은 여기까지! 내일 또 만나!'); [523, 440, 392, 330, 349, 330, 294, 262].forEach((f, i) => tone(f, f, 3 + i * .5, .7, 'sine', .1)); try { if (Object.values(SY).some(s => s.d)) syncUp() } catch { }
  setTimeout(() => { document.body.classList.add('cover'); try { if (N.on) drop() } catch { } }, 4000); const bye = () => ptParent() ? setTimeout(bye, 1000) : location.reload(); setTimeout(bye, 8500); // 부모님이 시간을 더 주는 중이면 기다린다
}
const ptBed = () => thumb('bye' + (N.me ?? 0) + wearCode(wearFor(N.me ?? 0)), () => { const g = makeFurn('bed', FCOL[1]), k = makeKid({ ...wearFor(N.me ?? 0), hat: 'none' }, N.me ?? 0); k.pose = 'sleep'; k.step(.05); k.umb && (k.umb.visible = false); g.add(k.g); k.g.position.set(0, 1.2, .5); k.g.rotation.set(-Math.PI / 2, 0, 0); add(g, rbox(2.32, 1, 2.7, .4), FCOL[1], 0, 1.18, .65); g.rotation.set(.75, .35, 0); return grp().add(g) }, null, 420);
function ptBye(on) { const b = $('bye'); if (b.hidden === !on) return; b.hidden = !on; if (on) $('byepic').innerHTML = `<img alt="" src="${ptBed()}">` }
$('bye').addEventListener('click', e => { if (e.target.closest('#b-byepar')) { snd.tap(); return ptGate() } if (!ptEnd && !saying.length) say('내일 또 만나!') });

/* ---------- 부모님 확인과 설정 화면 ---------- */
function ptGate(msg = '', next) { ptGate.next = next; ptQ = [rnd(6, 10) | 0, rnd(6, 10) | 0]; panel('부모님 확인', `<div class="gp"><p class="note big">${ptQ[0]} × ${ptQ[1]} = ?</p><input id="ptq" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="답"><p class="note" role="status">${msg || '부모님이 답을 넣어 주세요.'}</p><div class="netrow"><button data-pt="x">다음에</button><button data-pt="ans" class="ok">확인</button></div></div>`, 'par') }
let rdNote = '';
function ptPanel(msg = '', bk = '') {
  const left = ptLeft(), b = (k, v, on, n) => `<button data-pt="${k}" data-v="${v}" aria-pressed="${!!on}">${n}</button>`, who = N.me === null ? '' : whoIs(N.me);
  panel('부모님 설정', `<div class="ptset"><section><h3>하루 놀이 시간</h3><div class="ptrow">${[0, 10, 20, 30, 45, 60].map(m => b('m', m, PT.m === m, m ? m + '분' : '끄기')).join('')}</div><p>${PT.m ? `오늘 ${Math.floor(PT.u / 60)}분 놀았고, ${left > 0 ? `${Math.ceil(left / 60)}분 남았어요` : '정한 시간이 다 됐어요'}. 이 기기에서만 세고 새벽 4시에 다시 시작해요.` : '시간을 정하면 끝나기 3분 전부터 해가 지고, 인사한 다음 게임이 끝나요.'}</p>${PT.m ? `<div class="ptrow">${b('x', 10, 0, '오늘만 10분 더')}</div>` : ''}</section>${who ? `<section><h3>${who}의 놀이</h3><div class="ptrow">${b('o', 0, !opAll(), '하나씩 열기')}${b('o', 1, opAll(), '모두 열기')}</div><p>하나씩 열기를 누르면 처음 놀이 몇 가지부터 다시 시작해서 별을 모을 때마다 하나씩 열려요. 모은 별과 선물은 그대로예요.</p></section>` : ''}${stPart()}<section><h3>음악과 소리</h3><div class="ptrow">${['음악 끄기', '작게', '보통', '크게'].map((n, i) => b('mv', i, soundPrefs.v === i, n)).join('')}</div><div class="ptrow">${b('ma', +!soundPrefs.a, soundPrefs.a, soundPrefs.a ? '새소리와 파도 소리 켜짐' : '새소리와 파도 소리 꺼짐')}</div><p>${soundOn ? '말소리가 나오면 음악이 저절로 작아지고, 마이크를 켜면 멈춰요. 이 기기에만 적용돼요.' : '지금은 메뉴에서 소리가 모두 꺼져 있어요.'}</p></section>${who ? `<section><h3>마을에 오는 몬스터</h3><div class="ptrow">${b('rd', 0, !S.raid.off, '가끔 오기')}${b('rd', 1, S.raid.off, '오지 않기')}${b('rd', 2, 0, '지금 불러 보기')}</div><p>${rdNote || '하루에 많아야 한 번 와서 장난을 치고, 가족과 함께 막아요. 다치거나 잃는 것은 없어요.'}</p></section>` : ''}<section><h3>마을 비밀번호</h3><div class="ptrow">${b('pw', 1, 0, '비밀번호 잠금 풀기')}</div><p role="status">${msg || '친구 기기에서 비밀번호가 잠겼다고 나오면 눌러 주세요.'}</p></section>${bkPart(bk)}</div>`, 'par');
}
$('pbody').addEventListener('keydown', e => { if (e.target.id === 'ptq' && e.key === 'Enter') $('pbody').querySelector('[data-pt=ans]').click() });
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('[data-pt]'), k = b?.dataset.pt, v = +b?.dataset.v; if (!k) return; snd.tap(); if (k === 'x' && !b.dataset.v) return closePanel(true); if (k === 'ans') return +$('ptq').value === ptQ[0] * ptQ[1] ? (ptGate.next || ptPanel)() : ptGate('답이 달라요. 다시 넣어 주세요.', ptGate.next);
  if (k === 'pw') { ptPanel('잠금을 풀고 있어요'); return void passFree().then(t => ptParent() && $('pbody').querySelector('[data-pt=pw]') && ptPanel(t)) }
  if (k === 'mv' || k === 'ma') { musicSet(k[1], v); return ptPanel() }
  if (k === 'm') { ptLeft(); PT.m = v; PT.x = 0; if (!v) PT.u = 0 } if (k === 'x') { PT.x = Math.ceil((PT.u + Math.max(0, ptLeft())) / 60) + v - PT.m } if (k === 'rd') { rdNote = ''; if (v === 2) { raidNow(); rdNote = '마을에서 놀고 있으면 1분 안에 와요. 밤이거나 다른 놀이를 하는 중이면 끝난 다음에 와요.' } else { S.raid.off = v; save('raid', S.raid) } } if (k === 'o') { if (v === +opAll()) return; opSet(v) }
  ptSaid = 9; ptSave(); if (ptEnd && !ptOver()) { sessionStorage.setItem('go', '1'); return location.reload() } if (!started) ptBye(ptOver()); ptPanel();
});
$('b-par').onclick = () => { snd.tap(); ptGate() };
document.addEventListener('visibilitychange', () => { ptAt = Date.now(); if (document.hidden) ptSave() }); setInterval(ptTick, 1000);
share({ ptOver, ptParent });
})();
