// 메뉴: 화면에는 자주 쓰는 버튼만 두고 나머지는 여기에 모은다. 맨 아래 줄은 부모님 확인을 지나야 열린다
(() => {
share({ openMenu });
Object.assign(IC, {
  tune: '<path d="M17 35V11l20-5v24" fill="none" stroke="#8b5cf6" stroke-width="4"/><path d="M17 11l20-5v7l-20 5z" fill="#8b5cf6"/><circle cx="12" cy="35" r="6" fill="#8b5cf6"/><circle cx="32" cy="30" r="6" fill="#8b5cf6"/><path class="off" d="M8 7l33 35" stroke="#e8482c" stroke-width="5"/>',
  menu: '<rect x="6" y="6" width="16" height="16" rx="5" fill="#ff7a59"/><rect x="26" y="6" width="16" height="16" rx="5" fill="#ffc52e"/><rect x="6" y="26" width="16" height="16" rx="5" fill="#5ccf76"/><rect x="26" y="26" width="16" height="16" rx="5" fill="#4aa8f0"/>',
  lock: '<path d="M15 22v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#8b93b8" stroke-width="5"/><rect x="9" y="21" width="30" height="22" rx="6" fill="#ffc52e"/><circle cx="24" cy="31" r="3.500" fill="#2f3550"/>'
});
function openMenu() {
  const t = mode === 'town', card = (k, i, n, c) => `<button data-menu="${k}" style="background:${c}"><i>${ico(i)}</i><b>${n}</b></button>`;
  panel('메뉴', `<div class="menu"><div class="mgrid">${card('phone', 'phone', '핸드폰', '#d9f0ff')}${card('wear', 'shirt', '옷 갈아입기', '#ffe1dc')}${card('draw', 'pencil', '그림 그리기', '#fff0c4')}${card('lv', 'sword', '내 장비', '#e6dcff')}${t || mode === 'home' ? card('visit', 'towns', '마을 놀러가기', '#d3f1ff') : ''}${t ? card('sky', weather, '날씨 바꾸기', '#dff5d8') : ''}<button data-menu="sound" style="background:#ffe9c7"><i class="${soundOn ? '' : 'mute'}">${ico('sound')}</i><b>${soundOn ? '소리 끄기' : '소리 켜기'}</b></button><button data-menu="music" style="background:#e9dcff"><i class="${soundOn && soundPrefs.v ? '' : 'mute'}">${ico('tune')}</i><b>${soundOn && soundPrefs.v ? '음악 끄기' : '음악 켜기'}</b></button></div>${t || mode === 'home' ? `<div class="mpar"><span>부모님</span><button data-menu="pu">${ico('lock')}<b>푸의 꽃동산 가기</b></button><button data-menu="par">${ico('clock')}<b>부모님 설정</b></button></div>` : ''}</div>`, 'menu');
}
$('b-menu').onclick = () => { snd.tap(); if (!$('skies').hidden) return void ($('skies').hidden = true); if (!busy) openMenu() };
$('pbody').addEventListener('click', e => {
  const k = e.target.closest('[data-menu]')?.dataset.menu; if (!k) return; if (k === 'sound') { $('b-sound').click(); return openMenu() } if (k === 'music') { if (!soundOn) { $('b-sound').click(); if (!soundPrefs.v) musicFlip() } else { snd.tap(); musicFlip() } return openMenu() }
  if (k === 'visit') { snd.tap(); return openTowns() } if (k === 'pu') { snd.tap(); return puAsk() } if (k === 'par') { snd.tap(); return ptGate() } closePanel(true); if (k === 'sky') { snd.tap(); $('skies').hidden = false } else $('b-' + k).click();
});
})();
