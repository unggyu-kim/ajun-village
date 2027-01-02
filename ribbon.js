// 아직 안 열린 놀이가 있는 곳: 다음에 열릴 세 곳에는 리본을 묶고, 찾아가면 별 막대를 보여 준다. 열리면 리본이 풀린다
/* 무엇이 언제 열리는지는 open.js의 ORDER와 STEP. 여기서는 마을에 있는 곳(V.act의 이름)과 놀이를 잇는다.
   - 리본이 없는 먼 놀이는 보통 건물처럼 보이고, 찾아가면 아직 준비 중이라고만 말한다
   - 미션을 하는 중이거나 게시판의 "가 보기"로 온 아이는 그대로 들여보낸다. 정해진 시간에 가는 학교처럼 놀이를 바로 여는 곳은 여기를 지나지 않는다
   - 집, 마트, 옷가게, 지도, 놀이터 기구, 나무, 꽃, 곤충은 막지 않는다
   - 새 건물에 놀이를 넣으면 SPOTS에 [V.act의 이름]: 놀이를 한 줄 더한다. 자리는 적지 않는다(건물을 옮겨도 리본이 따라간다) */
(() => {
const SPOTS = { 유치원: 'kinder', 박물관: 'museum', '뚝딱 작업대': 'craft', 병원: 'doc', '깜짝 알': 'egg2', 배: 'sea', 분리수거: 'bin', '길 건너기 연습장': 'road', '영어 친구 코코': 'pal', 학교: 'school', '하루 시계': 'clock', '마음 의자': 'heart', 사무실: 'job', 방송국: 'job', 동물병원: 'job', 우체국: 'job', '모래 놀이터': 'sand', '아이스크림 종': 'ice', '피자 가게': 'pizza', 과학관: 'lab', '숨바꼭질 꽃밭': 'hide', 바닷가: 'swim', '우주 로켓': 'fly', '표 사는 곳': 'park', '과자 공장': 'candy', '쿠키 반장': 'candy', 공사장: 'dig', '몬스터 섬': 'mon' };
const HERE = new Set(Object.values(SPOTS)), RB = { at: {}, next: [], pop: [], pass: 0, box: null, bow: null }, MAX = 8;
const shut = k => !opOn(k), opPass = () => { RB.pass = now + 300 };

/* ---------- 찾아갔을 때 ---------- */
function wait(k) { // 막았으면 true
  if (!shut(k) || M.cur || CO || now < RB.pass) return false; snd.no();
  if (!RB.next.includes(k)) { talk('아직 준비하고 있어. 조금만 기다려 줘!'); return true }
  const [n, pic, c] = opIt(k); panel('새 놀이', `<div class="rbw"><div class="rbp" style="background:${c}"><img alt="" src="${pic}">${ico('bow')}</div><div class="rbi"><b>${n}</b><div class="rbb" data-noread>${ico('star')}<i><u style="width:${clamp(S.opn.n / OPENS.find(q => q[0] === k)[1] * 100, 4, 97)}%"></u></i>${ico('gift')}</div><button data-rbgo="1" class="ok">별 모으러 가기</button></div></div>`, 'rb'); say('별을 모으면 리본이 풀려!'); return true;
}
$('pbody').addEventListener('click', e => { if (!e.target.closest('[data-rbgo]')) return; snd.tap(); $('b-miss').click() });
Object.assign(IC, { bow: '<path d="M24 22Q6 2 4 14q-2 16 20 12zM24 22Q42 2 44 14q2 16-20 12z" fill="#ff4f7b"/><path d="M21 25L11 43l9-3zM27 25l10 18-9-3z" fill="#e8336a"/><circle cx="24" cy="23" r="5.500" fill="#ffd93b"/>' });
// 새 놀이 편지를 다 읽으면, 그 놀이가 이 마을에 있을 때 강아지가 데려다준다. 건물이 따로 없는 공부 놀이는 유치원과 학교 칠판에 있다
const ROOM = { num: 'kinder', hangul: 'kinder', slice: 'school', keeper: 'school' };
function opNews() { const l = opNews.k || []; opNews.k = null; if (mode !== 'town' || P.ride || busy) return false; for (const k of [...l].reverse()) { const a = RB.at[k] || (opOn(ROOM[k]) && RB.at[ROOM[k]]); if (a && BIG[k] && townAt(a.x, a.z) === townAt(P.x, P.z)) { ntLead(k, [a.x, a.z]); talk('새 놀이가 열렸어! ' + leadSay()); return true } } return false }

/* ---------- 리본 그리기: 모두 합쳐서 두 번에 그린다 ---------- */
function makeRibbons() {
  const g = grp(), P1 = '#ff4f7b', P2 = '#e8336a'; for (const s of [-1, 1]) { add(g, torus(.62, .2), P1, s * .78, .22, 0, { r: [0, 0, s * .35], s: [1.15, .78, 1.1] }); add(g, rbox(.42, 1.5, .12, .05), P2, s * .42, -.85, -.02, { r: [0, 0, s * .38] }) } add(g, ball(.34, 14), '#ffd93b', 0, .08, .1, { s: [1, .95, .8] }); bake([g]);
  const inst = geo => { const m = new T.InstancedMesh(geo, g.children[0].material, MAX); m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = false; V.sc.add(m); return m };
  const b = grp(); add(b, new T.BoxGeometry(1, 1, 1), P1); bake([b]); RB.bow = inst(g.children[0].geometry); RB.box = inst(b.children[0].geometry);
}
const bx = new T.Box3(), sz = new T.Vector3(), m4 = new T.Matrix4(), q0 = new T.Quaternion(), v1 = new T.Vector3(), v3 = new T.Vector3();
const sizeOf = a => { bx.setFromObject(a.obj); bx.getSize(sz); const p = a.obj.getWorldPosition(v1), low = Math.min(sz.y, 7); return { dx: (bx.min.x + bx.max.x) / 2 - p.x, dz: (bx.min.z + bx.max.z) / 2 - p.z, w: sz.x + .15, d: sz.z + .15, y: bx.min.y + clamp(low * .52, .5, 3.9), s: clamp(Math.min(sz.x, sz.y * 1.3) * .2, .5, 1.5) } };
function draw() {
  let n = 0; for (const k of [...RB.pop, ...RB.next]) {
    const a = RB.at[k]; if (!a || n >= MAX || Math.hypot(a.x - P.x, a.z - P.z) > 90) continue; const o = a.rbs ??= sizeOf(a), p = a.obj.getWorldPosition(v1), x = p.x + o.dx, z = p.z + o.dz;
    RB.box.setMatrixAt(n, m4.compose(v3.set(x, o.y, z), q0, sz.set(o.w, .42 * o.s, o.d))); RB.bow.setMatrixAt(n++, m4.compose(v3.set(x, o.y, z + o.d / 2 + .12 * o.s), q0, sz.setScalar(o.s)));
  } for (const m of [RB.box, RB.bow]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true }
}

/* ---------- 때마다 살피기 ---------- */
function look() {
  for (const a of V.acts) { const k = SPOTS[a.name]; if (!k || a.rbk) continue; a.rbk = k; RB.at[k] ??= a; const f = a.run; a.run = (...q) => wait(k) ? undefined : f(...q) }
  const was = RB.next; RB.next = OPENS.filter(([k]) => HERE.has(k) && shut(k)).slice(0, 3).map(q => q[0]); for (const k of was) if (!shut(k) && !opAll() && !RB.pop.includes(k)) RB.pop.push(k); if (opAll()) RB.pop = [];
}
// 새로 열린 곳은 아이가 가까이 왔을 때 리본이 풀린다
function pop() {
  if (!RB.pop.length || mode !== 'town' || busy || MINI || M.cur || document.body.classList.contains('cover')) return; for (const k of RB.pop) {
    const a = RB.at[k]; if (!a || Math.hypot(a.x - P.x, a.z - P.z) > 11) continue; RB.pop = RB.pop.filter(q => q !== k); const o = a.rbs ??= sizeOf(a), p = a.obj.getWorldPosition(v1), x = p.x + o.dx, z = p.z + o.dz + o.d / 2 + .5;
    for (let i = -1; i < 2; i++) burst(V.sc, x + i * o.w * .3, o.y, z, i ? undefined : ['#ff4f7b', '#ff9cc6', '#ffd93b'], 22, 6); snd.yay(); if (!P.ride) cheer(2); talk('리본이 풀렸어! 들어가 보자!'); return;
  }
}
function rbStep() { if (!V || !started) return; if (!RB.box) makeRibbons(); look(); pop(); draw() }
setInterval(rbStep, 500);
share({ SPOTS, RB, opPass, opNews });
})();
