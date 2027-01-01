// 아준이네 집을 가족이 함께 쓰기: 누가 꾸며도 모두에게 똑같이 보인다
/* 계정마다 town/h 아래 제 칸(가족 카드 번호) 하나에 집을 올리고, 한 가족으로 이어진 계정들의 칸 가운데 가장 나중에 꾸민 집을 다 같이 본다.
   FHS[칸] = { t: 마지막으로 꾸민 때, L: 집 기록 }, FHP: 아직 못 올렸는지. 캐릭터마다 따로 있던 전의 기록(@번호:home)은 지우지도 고치지도 않는다.
   처음 한 번은 그 기록에서 고른다. 넓혀 둔 아빠 집이 먼저고, 없으면 가장 넓은 집. 그때의 t는 작은 수라서 진짜로 꾸민 집이 늘 이긴다. 로그인하지 않은 기기는 전과 같다 */
let FHS, FHP; // 다른 파일도 읽고 바꾸는 값
(() => {
share({ homeLoad, homeSave, fhIn, fhPush, homeReady });
FHS = raw('fhs', {}); FHP = raw('fhp', 0); let FHV = null, fhBase = null, fhT = 0;
const fhKey = (c = myCard()) => c.slice(2), fhNew = (a, b) => !b || a.t > b.t || (a.t === b.t && (a.L.ht || 0) > (b.L.ht || 0)), fhKeep = () => { rawSave('fhs', FHS); rawSave('fhp', FHP) };
const fhStr = (L, ht) => { const q = readRoom(JSON.stringify(L)); if (q && !ht) q.ht = 0; return JSON.stringify(q) };
function fhBest() { let r = null; if (ACCT) for (const c of kin().sort()) { const q = FHS[fhKey(c)]; if (q && fhNew(q, r)) r = q } return r }
function fhSeed() {
  let r = null; const put = (L, dad) => { L = L && readRoom(L); if (!L) return; const n = L.p.flat().reduce((a, b) => a + b, 0), t = n + (dad ? n > 4 ? 100.5 : .5 : 0); if (!r || t > r.t) r = { t, L } };
  put(raw('home')); for (const k of lsKeys('@')) { const c = k.match(/^@([^:]+):home$/)?.[1]; if (c && (/^\d$/.test(c) || !HOUSES[homeOf(c)])) put(raw(k), c === '4') } return r;
}
function homeLoad() { const L = ACCT ? (fhBest() || fhSeed())?.L || LAYOUT0 : load('home', null) || raw('home') || LAYOUT0; fhBase = L; return L }
function homeSave(L) {
  if (!ACCT) return save('home', L); if (saveOff) return; const cur = fhBest() || fhSeed(), same = fhStr(L) === fhStr(fhBase), up = (L.ht || 0) - (fhBase.ht || 0); if (same && !up) return fhApply();
  // 가구는 그대로고 하트만 늘었으면 꾸민 때를 바꾸지 않는다(다른 기기에서 꾸민 집을 덮지 않게)
  const q = same ? { t: cur?.t || 0, L: cur ? { ...cur.L, ht: Math.max(0, (cur.L.ht || 0) + up) } : JSON.parse(JSON.stringify(L)) } : { t: Math.max(Math.round(nowS()), Math.floor(cur?.t || 0) + 1), L: JSON.parse(JSON.stringify(L)) };
  FHS[fhKey()] = q; FHP = 1; fhBase = JSON.parse(JSON.stringify(L)); fhKeep(); townLater(); if (same) fhApply();
}
// 서버의 칸들이 들어왔거나 가족이 바뀌었을 때
function fhIn(v = FHV) {
  if (!ACCT || !v) return; FHV = v; const own = fhKey();
  for (const c of kin()) {
    const k = fhKey(c), s = v[k]; let q = null; if (s?.by === c) try { const d = JSON.parse(s.d), L = readRoom(d); if (L) q = { t: Number.isFinite(d.t) ? d.t : 0, L } } catch { }
    if (k !== own) { q ? FHS[k] = q : delete FHS[k]; continue } if (q && !(FHP && FHS[k] && fhNew(FHS[k], q))) { FHS[k] = q; FHP = 0 } else if (!q && FHS[k]) FHP = 1;
  }
  if (acctPull.ok && !(FHS[own]?.t > 1000)) { const q = fhSeed(); if (q && (!FHS[own] || q.t > FHS[own].t)) { FHS[own] = q; FHP = 1 } } fhKeep(); if (FHP) townLater(400); fhApply();
}
// 지금 들고 있는 집이 가족의 집과 다르면 바꿔 놓는다. 꾸미는 중이거나 무엇을 하는 중이면 끝난 다음에
function fhApply() {
  clearTimeout(fhT); const q = fhBest(); if (!q || !mine0 || fhStr(q.L, 1) === fhStr(fhBase, 1)) return; const inn = H === mine0 && mode === 'home'; if (H === mine0 && (edit || busy || (inn && $('wipe').classList.contains('on')))) return void (fhT = setTimeout(fhApply, 1500));
  fhBase = q.L; mine0.open(q.L); if (inn) { place(...inHome(P.x, P.z)); hud() } storeys();
}
// 아준이네 집에 무언가 더 넣어도 되는 때: 가족의 가장 새 집을 받아서 펼쳐 놓은 다음
function homeReady() { if (!ACCT) return true; const q = fhBest(); return !!(acctPull.ok && FHV && q && fhStr(q.L, 1) === fhStr(fhBase, 1)) }
async function fhPush() { // town.js의 townPush가 카드를 올린 다음에 부른다
  const own = fhKey(), q = FHS[own]; if (!FHP || !q || ACCT.stale || CPEND || CARDS[myCard()]?.h !== own) return;
  try { await slow(N.db.ref('town/h/' + own).set({ by: myCard(), d: JSON.stringify({ ...q.L, t: q.t }) })); if (FHS[own] === q) { FHP = 0; fhKeep() } } catch (e) { console.warn('family house', e?.code || e?.message) }
}
share({ fhKey, fhKeep });
})();
