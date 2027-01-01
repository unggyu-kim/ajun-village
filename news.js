// 게시판: 마을마다 서 있고, 누르면 새 소식(업데이트 기록)이 나온다. 글을 못 읽어도 되게, 소식을 누르면 읽어 준다
(() => {
share({ noticeBoard, openNews });
Object.assign(IC, {
  news: '<path d="M8 14h32v24H8z" fill="#d99a5b"/><path d="M12 18h11v9H12zM26 18h10v7H26zM13 30h9v5h-9zM26 28h10v7H26z" fill="#fff"/><path d="M5 15L24 5l19 10" fill="none" stroke="#ff5a48" stroke-width="5"/><path d="M13 38v6M35 38v6" stroke="#a06a43" stroke-width="4"/>',
  zebra: '<path d="M3 8h42v32H3z" fill="#5d6078"/><path d="M9 11v26M17 11v26M25 11v26" stroke="#fff" stroke-width="5" stroke-linecap="butt"/><path d="M33 12h10v24H33z" fill="#2f3550"/><circle cx="38" cy="18" r="4" fill="#8b4a4a"/><circle cx="38" cy="29" r="4.200" fill="#39d86a"/>',
  ear: '<path d="M8 19h8l11-9v28l-11-9H8z" fill="#3f9df5"/><path d="M32 17q5 7 0 14M37 12q9 12 0 24" fill="none" stroke="#3f9df5" stroke-width="4"/>'
});
/* ---------- 소식 ----------
   새 버전을 올릴 때마다 맨 위에 [버전, 날짜, [[그림, 글], ...]]를 더한다. 지난 소식은 지우지 않고 쌓아 둔다.
   네 살 아이도 알아듣게 쉬운 말로 짧게 쓴다. 그림은 IC에 있는 이름이나 그림 주소를 돌려주는 함수. 새 글은 목소리도 만든다(tools/voice/README.md) */
const NEWS = [
  ['1.66.0', '2027-01-01', [[() => TOWNS.rain.pic(), '무지개마을이 아주 커졌어! 시계탑도 있고 꽃집도 있어!'], [() => TOWNS.sun.pic(), '햇살마을도 커졌어! 빙글빙글 풍차랑 등대를 찾아봐!'], ['zebra', '찻길이 생겼어! 건널목 단추를 누르면 초록불이 켜져!'], ['tmap', '지도에서 마을을 누르면 바로 놀러 갈 수 있어!'], ['news', '마을마다 게시판이 생겼어! 새 소식을 읽어 줄게!']]],
  ['1.65.0', '2027-01-01', [['star', '잘하면 별이 팡팡 터지고 색종이가 내려와!'], ['heart', '사람들이 웃고 놀라고 입을 움직이며 말해!']]],
  ['1.64.0', '2027-01-01', [['stair', '침대에 누워 보고 의자에 앉고 불도 켤 수 있어!']]],
  ['1.63.1', '2027-01-01', [['run', '길이 넓어졌어! 이제 씽씽 걸어도 안 부딪혀!']]],
  ['1.63.0', '2027-01-01', [['gift', '모은 별이랑 꾸민 집을 꼭꼭 지켜 줄게!']]],
  ['1.62.0', '2027-01-01', [['heart', '이모네 집에 아기 은우가 태어났어! 토닥토닥 재워 줘!']]],
  ['1.61.0', '2027-01-01', [['bath', '화장실에 예쁜 타일을 붙일 수 있어!']]],
  ['1.60.0', '2027-01-01', [['rod', '낚시할 때 물고기가 더 힘껏 당겨! 영차!'], ['sword', '몬스터가 더 튼튼해졌어! 힘을 모아 보자!']]],
  ['1.59.0', '2027-01-01', [['zoom', '집 안을 두 손가락으로 크게 볼 수 있어!']]],
  ['1.57.0', '2027-01-01', [['house', '가족이랑 같이 요리하고 밥을 먹을 수 있어!'], ['party', '집에서 파티도 열 수 있어!']]],
  ['1.51.0', '2027-01-01', [['sun', '햇살마을에 피자 가게랑 아이스크림 트럭이 생겼어!'], ['water', '바닷가에서 물놀이도 하고 숨바꼭질도 하자!']]],
  ['1.50.0', '2027-01-01', [['mail', '착한 일을 하면 선물 편지가 와!']]],
  ['1.48.0', '2027-01-01', [['fishy', '물고기 그림자를 보고 낚시할 수 있어!']]],
  ['1.47.0', '2027-01-01', [['shirt', '옷가게에 새 옷이 아주 많이 들어왔어!']]],
  ['1.46.0', '2027-01-01', [['tmap', '마을 지도가 생겼어! 누르면 거기까지 걸어가!']]],
  ['1.41.0', '2027-01-01', [['phone', '화면을 옆으로 크게 볼 수 있어!']]],
  ['1.38.0', '2027-01-01', [['stair', '집이 커지고 이층도 생겼어!']]],
  ['1.36.0', '2027-01-01', [['leafy', '동물 친구들이 마을에 이사 왔어!']]],
  ['1.34.0', '2027-01-01', [['leaf', '곤충도 잡고 화석도 캐서 박물관에 모을 수 있어!']]],
  ['1.33.0', '2027-01-01', [['zzz', '자기 전에 이 닦고 코 자는 놀이가 생겼어!']]],
  ['1.30.0', '2027-01-01', [['basket', '가족 심부름을 할 수 있어!']]],
  ['1.29.0', '2027-01-01', [['ball', '내가 키운 공룡이 공룡 마을에 살아!']]],
  ['1.20.0', '2026-12-31', [['hand', '화면을 누르고 밀면 걸어갈 수 있어!']]],
  ['1.18.0', '2026-12-31', [['color', '무지개마을이랑 학교가 생겼어!']]],
  ['1.16.0', '2026-12-31', [['net', '가족이랑 강아지들이 마을을 걸어 다녀!']]],
  ['1.13.0', '2026-12-31', [['shield', '몬스터 섬이 나타났어!']]],
  ['1.9.0', '2026-12-31', [['boat', '배를 타고 섬으로 갈 수 있어!']]],
  ['1.7.0', '2026-12-31', [['mic', '친구랑 말하면서 놀 수 있어!']]],
  ['1.0.0', '2026-12-31', [['star', '아준이네 마을이 문을 열었어!']]]
];
const nwPic = p => typeof p === 'function' ? `<img alt="" src="${p()}">` : ico(IC[p] ? p : 'star'), nwDay = d => { const [, m, q] = d.split('-'); return `${+m}월 ${+q}일` }, unread = () => raw('newsv') !== NEWS[0][0];
function openNews() {
  const first = unread(); rawSave('newsv', NEWS[0][0]);
  panel('새 소식', `<div class="news">${NEWS.map(([v, d, l], i) => `<section${i ? '' : ' class="new"'}><h3>${i ? '' : '<i>새 소식</i>'}<b>${nwDay(d)}</b><small>버전 ${v}</small></h3><div>${l.map(([p, t], j) => `<button data-news="${i},${j}">${nwPic(p)}<span>${t}</span>${ico('ear')}</button>`).join('')}</div></section>`).join('')}</div>`, 'newsp'); if (first) snd.star(); nwRead(0, 0);
}
function nwRead(i, j) { const t = NEWS[i]?.[2][j]?.[1]; if (!t) return; for (const b of $('pbody').querySelectorAll('[data-news]')) b.classList.toggle('on', b.dataset.news === i + ',' + j); say(t) }
$('pbody').addEventListener('click', e => { const k = e.target.closest('[data-news]')?.dataset.news; if (!k) return; snd.tap(); nwRead(...k.split(',').map(Number)) });
function noticeBoard(x, z) { // 지붕이 있는 나무 게시판. 안 읽은 소식이 있으면 빨간 공이 통통 뛴다
  const g = grp(V.sc, x, 0, z), b = grp(g); add(b, cyl(2.3, 2.4, .1, 30), '#f6e6c3', 0, .03, .3, { flat: 1 }); for (const s of [-1, 1]) add(b, cyl(.14, .17, 3.9, 10), '#a06a43', s * 1.75, 1.95); add(b, rbox(3.9, 2.3, .24, .1), '#a06a43', 0, 2.2); add(b, rbox(3.5, 1.9, .2, .06), '#f0cf9a', 0, 2.2, .06); add(b, rbox(4.6, .26, 1.3, .1), '#ff5a48', 0, 4, .1); add(b, rbox(3.9, .24, .9, .1), '#ff7a59', 0, 4.22, .1);
  [[-1.15, 2.6, .8, .8, W, '#3f9df5'], [-.15, 2.55, .85, .95, '#fff3b8', '#ff7a59'], [1, 2.65, .95, .7, '#dff5d8', '#2f9e6e'], [-1.05, 1.68, .95, .68, '#ffe1ef', '#ff5a80'], [.1, 1.6, .8, .6, W, '#8a6bf0'], [1.1, 1.72, .8, .85, '#d9f0ff', '#3f9df5']].forEach(([X, Y, w, h, c, q], i) => { const p = grp(b, X, Y, .18); p.rotation.z = (i % 3 - 1) * .06; add(p, rbox(w, h, .04, .02), c, 0, 0, 0, { flat: 1 }); add(p, ball(.07, 8), '#ff5a48', 0, h / 2 - .08, .05); add(p, rbox(w * .7, .1, .03, .01), q, 0, .08, .03, { flat: 1 }); add(p, rbox(w * .5, .08, .03, .01), q, -w * .08, -.12, .03, { flat: 1 }) }); bake([b]);
  sign(g, '게시판', '#2f9e6e', 2.4, 0, 3.45, .2); const n = grp(g, 2.1, 4.9, .3); add(n, ball(.42, 16), mat('#ff3b30', { emissive: '#ff3b30', emissiveIntensity: .4 })); add(n, rbox(.13, .34, .1, .04), W, 0, .08, .4, { flat: 1 }); add(n, ball(.075, 8), W, 0, -.2, .38, { flat: 1 }); V.obs.push({ x, z, w: 1.9, d: .3 }); let t = 0, on = false;
  V.steps.push(dt => { if ((t -= dt) < 0) { t = 1; on = unread() } n.visible = on; if (on) n.position.y = 4.9 + Math.abs(Math.sin(now * 3.4)) * .5 }); const a = V.act(g, '게시판', x, z + 2, 1.4, () => openNews(), 5); a.v = '새 소식 보기'; return a;
}
})();
