// 저절로 바뀌는 날씨: 3분마다 맑음, 비, 눈, 밤 중 하나로 바뀐다. 시각으로 정하므로 같이 노는 친구들도 같은 날씨를 본다(서버로 보내는 것은 없음)
(() => {
share({ wxFade, weatherStep });
const WX = { len: 180000, block: 20, odds: { sun: 5, rain: 3, snow: 3, night: 2 }, hold: 0, first: 1 }; // hold: 버튼으로 고른 날씨를 지켜 주는 시각
const wxRand = n => { let h = Math.imul(n ^ 0x9e3779b9, 2654435761); h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^ h >>> 16) >>> 0) / 4294967296 };
// 바로 앞과 다른 날씨만 고른다. 앞 묶음의 마지막 날씨를 몰라도 되도록 묶음의 첫 번째는 늘 맑음, 마지막은 맑음이 아닌 것
function wxAt(t) {
  const n = Math.floor(t / WX.len), from = n - n % WX.block; let w = 'sun';
  for (let i = from + 1; i <= n; i++) { const l = Object.entries(WX.odds).filter(([k]) => k !== w && !(k === 'sun' && i % WX.block === WX.block - 1)); let r = wxRand(i) * l.reduce((a, q) => a + q[1], 0); w = (l.find(q => (r -= q[1]) < 0) || l[0])[0] }
  return w;
}
// 바뀌기 전 화면을 한 장 덮어 두고 천천히 지워서 놀이가 끊기지 않게 한다
function wxFade(w) {
  const c = $('wx'); try { R.render(scene(), cam); c.width = gl.width >> 1; c.height = gl.height >> 1; c.getContext('2d').drawImage(gl, 0, 0, c.width, c.height); c.className = 'on'; c.offsetWidth; c.className = '' } catch { }
  setWeather(w);
}
function weatherStep() {
  const t = nowS(); if (t < WX.hold) return; const w = wxAt(t); if (w === weather) { WX.first = 0; return }
  if (!started) { if (WX.first) { WX.first = 0; setWeather(w) } return }
  if (mode !== 'town' || busy || RC || !$('fight').hidden || $('wipe').classList.contains('on') || CHAT.on || $('toast').classList.contains('on')) return; // 마을로 돌아오거나 하던 일이 끝나면 바뀐다
  if (weather === 'snow' && V.man.n && V.man.n < 3 && Math.hypot(P.x - 3.5, P.z + 7.9) < 12) return; // 눈사람을 만드는 중
  wxFade(w); if (!M.cur && !CALL && !tag && !TGO && !N.tag && !boatRide() && ['phone', 'petbar', 'invite', 'ring'].every(i => $(i).hidden)) talk(WN[w]); // 미션이나 통화 중에는 말없이 바뀐다
}
$('skies').addEventListener('click', e => { if (e.target.closest('[data-w]')) WX.hold = nowS() + 240000 });
share({ WX, wxRand });
})();
