// 우리 가족 화면(가족 나무), 캐릭터 만들기와 고치기, 캐릭터 지우기
(() => {
share({ openFam, hiddenList, openEdit, openSee });
const isKin = r => r && r[1] !== '친구', FEM = ['엄마', '할머니', '누나', '언니', '딸', '이모', '고모', '숙모', '손녀', '아내'], isFem = n => FEM.includes(relOf(n)?.[1]);
share({ isFem });
const myPick = n => typeof n === 'string' ? isMine(n) : shown(n), numOr = v => /^\d+$/.test(v) ? +v : v, facePic = (n, cls = '') => `<img alt="" class="${cls}" src="${faceFor(n, wearFor(n))}">`;

/* ---------- 누가 누구와 이어지는지 ----------
   캐릭터마다 "누구의 무엇"을 하나만 적으므로, 부부와 부모, 형제 관계는 여기서 찾아낸다 */
function clans() { // ours: 우리 가족(이어진 계정의 캐릭터까지)의 나무들, pals: 친구, lone: 아직 가족을 안 정한 우리 캐릭터, others: 이웃 가족
  const ours = new Set([...pickList(), ...kinB(), ...Object.keys(TOWN).filter(kinCh)]), all = new Set([...ours, ...Object.keys(TOWN)]);
  for (const n of [...all]) for (let r = relOf(n), i = 0; isKin(r) && i < 9; r = relOf(r[0]), i++) { all.add(r[0]); if (ours.has(n)) ours.add(r[0]) }
  const link = new Map([...all].map(n => [n, []])); for (const n of all) { const r = relOf(n); if (isKin(r) && r[0] !== n) { link.get(n).push([r[0], -RELS[r[1]]]); link.get(r[0]).push([n, RELS[r[1]]]) } }
  const seen = new Set(), o = { ours: [], pals: [], lone: [], others: [], single: [] };
  for (const n of all) {
    if (seen.has(n)) continue; const gen = new Map([[n, 0]]), ids = [n]; seen.add(n); for (let i = 0; i < ids.length; i++) for (const [m, d] of link.get(ids[i])) if (!seen.has(m)) { seen.add(m); gen.set(m, gen.get(ids[i]) + d); ids.push(m) }
    const mine = ids.some(m => ours.has(m)); if (ids.length > 1) (mine ? o.ours : o.others).push({ ids, gen }); else (!mine ? o.single : relOf(n) ? o.pals : o.lone).push(n);
  }
  const big = (a, b) => b.ids.includes(0) - a.ids.includes(0) || b.ids.length - a.ids.length; o.ours.sort(big); o.others.sort(big); return o;
}
function ties({ ids, gen }) { // 부부(cp), 부모와 아이(up: [위, 아래]), 형제(sb), 그 밖(ls)
  const cp = new Map(), sb = [], ls = [], up = [], par = new Map(ids.map(n => [n, new Set()])), at = {}, wed = (a, b) => { if (a !== undefined && b !== undefined && a !== b && !cp.has(a) && !cp.has(b)) { cp.set(a, b); cp.set(b, a) } };
  const rs = ids.map(n => [n, relOf(n)]).filter(q => isKin(q[1]) && par.has(q[1][0]) && q[1][0] !== q[0]); for (const [n, [to, as]] of rs) ((at[to] ??= {})[as] ??= []).push(n);
  for (const [n, [to, as]] of rs) if (as === '남편' || as === '아내') wed(n, to); for (const q of Object.values(at)) for (const [a, b] of [['엄마', '아빠'], ['할머니', '할아버지'], ['이모', '이모부'], ['고모', '고모부'], ['숙모', '삼촌']]) wed(q[a]?.[0], q[b]?.[0]);
  for (const [n, [to, as]] of rs) { if (as === '엄마' || as === '아빠') par.get(to).add(n); if (as === '아들' || as === '딸') par.get(n).add(to); if (['형', '누나', '오빠', '언니', '동생'].includes(as)) sb.push([to, n]) }
  for (const p of par.values()) if (p.size === 1) { const m = cp.get([...p][0]); if (m !== undefined) p.add(m) }
  for (let i = 0; i < 4; i++) for (const [a, b] of sb) { const x = par.get(a), y = par.get(b); if (x.size && !y.size) x.forEach(p => y.add(p)); else if (y.size && !x.size) y.forEach(p => x.add(p)) }
  for (const [n, [to, as]] of rs) {
    const ps = [...par.get(to)]; if (as === '할머니' || as === '할아버지') ps.length ? up.push([[n, cp.get(n)].filter(q => q !== undefined), ps]) : ls.push([n, to]);
    if (as === '이모' || as === '고모' || as === '삼촌') { const p = ps.find(q => isFem(q) === (as === '이모')); p !== undefined ? sb.push([p, n]) : ls.push([n, to]) }
    if (['사촌', '조카', '손자', '손녀'].includes(as) || ((as === '이모부' || as === '고모부' || as === '숙모') && !cp.has(n))) ls.push([n, to]);
  }
  for (const [c, p] of par) if (p.size) up.push([[...p], [c]]); const same = (a, b) => { const x = par.get(a), y = par.get(b); return x.size > 0 && [...x].some(p => y.has(p)) };
  const uniq = new Map(up.map(([a, b]) => [[...a].sort().join() + '>' + [...b].sort().join(), [a, b]])); return { cp, up: [...uniq.values()].filter(([a, b]) => gen.get(a[0]) > gen.get(b[0])), sb: sb.filter(([a, b]) => !same(a, b)), ls };
}
// 자리 정하기: 세대마다 한 줄. 부부와 형제는 나란히 두고, 아이는 부모 아래에 오게 여러 번 다듬는다
function placeKin(c) {
  const t = ties(c), rows = [...new Set(c.gen.values())].sort((a, b) => b - a), X = new Map(), GAP = .3, row = rows.map(g => {
    const left = new Set(c.ids.filter(n => c.gen.get(n) === g)), bl = [], sibs = n => t.sb.flatMap(([a, b]) => a === n ? [b] : b === n ? [a] : []).filter(m => left.has(m));
    const grow = (n, side, out) => { for (const m of sibs(n)) { if (!left.delete(m)) continue; const w = t.cp.get(m), l = [m]; if (w !== undefined && left.delete(w)) l.push(w); side < 0 ? out.unshift(...l.reverse()) : out.push(...l); grow(m, side, out) } return out };
    for (const n of c.ids) { if (!left.has(n)) continue; left.delete(n); const w = t.cp.get(n); let two = [n]; if (w !== undefined && left.delete(w)) two = isFem(n) && !isFem(w) ? [n, w] : [w, n]; bl.push(two.length > 1 ? [...grow(two[0], -1, []), ...two, ...grow(two[1], 1, [])] : [n, ...grow(n, 1, [])]) } return bl;
  });
  const mid = l => l.reduce((s, n) => s + X.get(n), 0) / l.length, pack = bl => { let x = 0; for (const b of bl) { b.forEach((n, i) => X.set(n, x + i)); x += b.length + GAP } const m = (x - GAP - 1) / 2; for (const b of bl) for (const n of b) X.set(n, X.get(n) - m) }; row.forEach(pack);
  for (let k = 0; k < 10; k++) for (let i = 0; i < row.length; i++) {
    const r = k % 2 ? row.length - 1 - i : i, bl = row[r], want = bl.map(b => { const d = []; for (const [p, q] of t.up) { if (p.some(n => b.includes(n))) d.push(mid(q) - mid(p)); if (q.some(n => b.includes(n))) d.push(mid(p) - mid(q)) } for (const [p, q] of t.ls) { if (b.includes(p) && !b.includes(q)) d.push((X.get(q) - X.get(p)) * .6) } return X.get(b[0]) + (d.length ? d.reduce((s, v) => s + v, 0) / d.length : 0) });
    const od = bl.map((b, j) => [want[j] + b.length / 2, want[j], b]).sort((a, b) => a[0] - b[0]); let end = -1e9; const got = od.map(([, w, b]) => { const x = Math.max(w, end); end = x + b.length + GAP; return x }), off = got.reduce((s, x, j) => s + od[j][1] - x, 0) / got.length; od.forEach(([, , b], j) => b.forEach((n, i) => X.set(n, got[j] + off + i))); row[r] = od.map(q => q[2]);
  }
  const lo = Math.min(...X.values()), hi = Math.max(...X.values()); return { ...t, rows: row.map(b => b.flat()), x: n => X.get(n) - lo, w: hi - lo + 1 };
}

/* ---------- 가족 나무 그리기 ---------- */
const HEARTP = 'M0 9C-13 0-8-10 0-4 8-10 13 0 0 9z', who1 = (n, st = '', g = 0) => `<button data-fam="see" data-n="${n}" class="kp g${g}${myPick(n) ? ' mine' : ''}${(N.me ?? -1) === n ? ' me1' : ''}"${st ? ` style="${st}"` : ''}><i>${facePic(n)}</i><b>${whoIs(n)}</b><small>${relText(n) || '&nbsp;'}</small></button>`;
function treeOf(c, W, name, small) {
  const L = placeKin(c), low = innerHeight < 500, pad = small ? 16 : 34, most = small ? 88 : low ? 96 : 122, gap = W < 480 ? 9 : 18, cw = clamp((W - pad * 2) / L.w - gap, 60, most), s = cw + gap, ph = cw * .84, ch = ph + (cw < 76 ? 38 : 48), rg = low ? 40 : 52, top = small ? 46 : 62, foot = small ? 18 : 60, w = Math.max(L.w * s - gap + pad * 2, Math.min(W, 300)), h = top + L.rows.length * (ch + rg) - rg + foot, x0 = (w - L.w * s + gap) / 2;
  const at = new Map(); L.rows.forEach((r, i) => r.forEach(n => at.set(n, [x0 + L.x(n) * s + cw / 2, top + i * (ch + rg), i]))); const X = n => at.get(n)[0], Y = n => at.get(n)[1], f = v => v.toFixed(1), mid = l => l.reduce((t, n) => t + X(n), 0) / l.length, side = (a, b) => Math.abs(X(a) - X(b)) < s * 1.2 && Y(a) === Y(b);
  let limb = '', dots = '', hearts = ''; const lane = {};
  for (const [a, b] of L.cp) if (Y(a) === Y(b) && X(a) < X(b)) { const y = Y(a) + ph * .55; limb += `<path d="M${f(X(a))} ${f(y)}H${f(X(b))}"/>`; hearts += `<path transform="translate(${f((X(a) + X(b)) / 2)} ${f(y)}) scale(${cw < 76 ? 1.05 : 1.4})" d="${HEARTP}"/>` }
  const fromKey = new Map(); for (const [p, q] of L.up) { const k = [...p].sort().join(); if (!fromKey.has(k)) { const r = at.get(p[0])[2]; fromKey.set(k, [lane[r] = (lane[r] ?? 0) + 1, r]) } }
  for (const [p, q] of L.up) { // 부모(부부면 하트)에서 내려와 옆으로 갔다가 아이에게 닿는 가지
    const [k, r] = fromKey.get([...p].sort().join()), two = p.length > 1 && side(p[0], p[1]), a = two ? mid(p) : X(p[0]), y0 = two ? Y(p[0]) + ph * .55 : Y(p[0]) + ch + 2, yb = Y(p[0]) + ch + rg * k / (lane[r] + 1), pair = q.length > 1 && side(q[0], q[1]), b = pair ? mid(q) : X(q[0]), y1 = pair ? Y(q[0]) + ph * .55 : Y(q[0]) + 6, d = b - a, rr = Math.min(12, Math.abs(d) / 2), sg = Math.sign(d);
    limb += Math.abs(d) < 2 ? `<path d="M${f(a)} ${f(y0)}V${f(y1)}"/>` : `<path d="M${f(a)} ${f(y0)}V${f(yb - rr)}Q${f(a)} ${f(yb)} ${f(a + sg * rr)} ${f(yb)}H${f(b - sg * rr)}Q${f(b)} ${f(yb)} ${f(b)} ${f(yb + rr)}V${f(y1)}"/>`;
  }
  for (const [a, b] of [...L.sb, ...L.ls]) { const y = Y(a) + ph * .5, z = Y(b) + ph * .5; dots += side(a, b) ? `<path d="M${f(X(a))} ${f(y)}H${f(X(b))}"/>` : `<path d="M${f(X(a))} ${f(y)}Q${f((X(a) + X(b)) / 2)} ${f(Math.min(y, z) - ph * (y === z ? .75 : -.2))} ${f(X(b))} ${f(z)}"/>` }
  let bush = ''; if (!small) { const n = Math.round((w + h) / 62), cx = w / 2, cy = (h - 44) / 2, a = w / 2 - 37, b = (h - 44) / 2 - 37, q = v => Math.sign(v) * Math.abs(v) ** .38; for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI; bush += `<circle cx="${f(cx + q(Math.cos(t)) * a)}" cy="${f(cy + q(Math.sin(t)) * b)}" r="${30 + i % 3 * 3}"/>` } bush = `<path d="M${f(cx - 30)} ${f(h)}Q${f(cx - 16)} ${f(h - 40)} ${f(cx - 17)} ${f(h - 80)}H${f(cx + 17)}Q${f(cx + 16)} ${f(h - 40)} ${f(cx + 30)} ${f(h)}z" fill="#a5673f"/><g fill="#a9dd8f">${bush}<rect x="20" y="20" width="${f(w - 40)}" height="${f(h - 84)}" rx="46"/></g>` }
  return `<div class="kt${small ? ' small' : ''}" style="width:${f(w)}px;height:${f(h)}px;--cw:${f(cw)}px"><svg width="${f(w)}" height="${f(h)}" aria-hidden="true">${bush}<g class="limb">${limb}</g><g class="dots">${dots}</g><g class="hearts">${hearts}</g></svg><h3>${name}</h3>${L.rows.map((r, i) => r.map(n => who1(n, `left:${f(X(n) - cw / 2)}px;top:${f(Y(n))}px;height:${f(ch)}px`, i % 4)).join('')).join('')}</div>`;
}
function openFam() {
  const keep = !$('panel').hidden && $('pbody').querySelector('.tree') ? $('pbody').scrollTop : 0; panel('우리 가족과 이웃', '<div class="tree"></div>', 'fam'); const W = $('pbody').querySelector('.tree').clientWidth, c = clans(), mine = pickList().length > 0;
  const shelf = (t, l, note = '') => l.length ? `<section class="kshelf"><h3>${t}</h3>${note ? `<p>${note}</p>` : ''}<div>${l.map((n, i) => who1(n, '', i % 4)).join('')}</div></section>` : '', head = q => ine(whoIs([...q.ids].sort((a, b) => q.gen.get(a) - q.gen.get(b))[0])) + ' 가족';
  const html = `${askRows() ? `<div class="invs">${askRows()}</div>` : ''}<div class="netrow famtop"><button data-fam="new">${ico('plus')} 새 캐릭터 만들기</button>${ACCT ? '<button data-fam="inv">가족 초대하기</button>' : ''}${mine ? `<button data-fam="dels">${ico('trash')} 캐릭터 삭제</button>` : ''}<button data-fam="hide">첫 화면 고르기</button></div><div class="tree">${c.ours.map((q, i) => `<div class="kscroll">${treeOf(q, W, i ? head(q) : '우리 가족', i > 0)}</div>`).join('')}${shelf('가족을 정해 주세요', c.lone, '누르면 누구의 가족인지 정할 수 있어요')}${shelf('친구들', c.pals)}${c.others.map(q => `<div class="kscroll half">${treeOf(q, W, head(q), true)}</div>`).join('')}${shelf('이웃', c.single)}</div>`;
  $('pbody').innerHTML = html; $('pbody').scrollTop = keep; for (const k of $('pbody').querySelectorAll('.kscroll')) k.scrollLeft = (k.scrollWidth - k.clientWidth) / 2;
}
let kinT = 0; addEventListener('resize', () => { clearTimeout(kinT); kinT = setTimeout(() => !$('panel').hidden && $('pbody').querySelector('.tree') && openFam(), 300) });
const fullPic = n => thumb('full' + lookSig(n) + wearCode(wearFor(n)), () => { const q = makeKid(wearFor(n), n); q.g.rotation.y = -.25; return q.g }, [1.32, 3], 360);
function openSee(n) {
  if (typeof n === 'string' && !TOWN[n]) return openFam(); const own = typeof n === 'string', mine = myPick(n), h = homeOf(n), rel = relOf(n), near = [...pickList(), ...Object.keys(TOWN)].filter((m, i, l) => l.indexOf(m) === i && m !== n && relOf(m)?.[0] === n);
  const tie = (m, t) => `<button data-fam="see" data-n="${m}">${facePic(m)}<span><small>${t}</small>${whoIs(m)}</span></button>`;
  panel(whoIs(n), `<div class="seeme"><div class="pic"><img alt="" src="${fullPic(n)}"></div><div class="inf"><p class="line">${ico('tree')}<span>${relText(n) ? iya(relText(n)).replace(/이야$/, '이에요').replace(/야$/, '예요') : own ? '아직 가족을 정하지 않았어요' : n ? '마을에 처음부터 살던 친구예요' : '우리 마을의 주인공이에요'}</span></p><p class="line">${ico('house')}<span>${h ? `${houseName(h)}에 살아요` : '아직 집이 없어요'}</span></p>${wkLine(n)}${rel || near.length ? `<div class="near">${rel ? tie(rel[0], rel[1] === '친구' ? '친구' : '이어진 사람') : ''}${near.map(m => tie(m, relOf(m)[1])).join('')}</div>` : ''}${mine ? `<div class="netrow"><button data-fam="play" data-n="${n}" class="ok">이 캐릭터로 놀기</button>${own ? `<button data-fam="edit" data-n="${n}">${ico('pencil')} 고치기</button>` : ''}${wkBtn(n)}<button data-fam="del" data-n="${n}" class="bad">${ico('trash')} 삭제</button></div>` : ''}<div class="netrow"><button data-fam="list">가족 보기</button></div></div></div>`, 'fam');
}
// 첫 화면 고르기: 누르면 표시만 바뀌고, 확인을 눌러야 바뀐다
let HSEL = null;
function hiddenList(fresh = 1) { if (fresh) HSEL = [0, 1, 2, 3, 4, 5, 6].filter(shown); panel('첫 화면에 나올 캐릭터', `<div class="famask hsel"><p class="note">나올 캐릭터를 고르고 확인을 눌러 주세요. 빼도 모은 기록은 지워지지 않아요.</p><div class="opts">${[0, 1, 2, 3, 4, 5, 6].map(i => `<button data-fam="hid" data-n="${i}" aria-pressed="${HSEL.includes(i)}">${facePic(i)}<span>${whoIs(i)}</span></button>`).join('')}</div><div class="netrow"><button data-fam="list" data-back>그만두기</button><button data-fam="hidok" class="ok">${ico('check')} 확인</button></div></div>`, 'fam') }
function setShown(l) { for (const n of [0, 1, 2, 3, 4, 5, 6]) { if (l.includes(n) === shown(n)) continue; if (!l.includes(n)) HIDE = [...HIDE, n]; else { HIDE = HIDE.filter(i => i !== n); if (ACCT && !inAcct(n)) { rawSave(`@${n}:stars`, 0); syncMark(String(n)) } } } save('hide', HIDE); cardSync() }

/* ---------- 캐릭터 삭제 ----------
   직접 만든 캐릭터는 되돌릴 수 없으므로 부모님 확인을 거친다. 처음부터 있던 캐릭터는 첫 화면에서만 빠지고 기록이 남는다 */
function openDels() { panel('누구를 삭제할까요?', `<div class="famask"><div class="opts faces dels">${pickList().map(n => `<button data-fam="del" data-n="${n}">${facePic(n)}<span>${whoIs(n)}</span></button>`).join('')}</div><div class="netrow"><button data-fam="no" data-back>그만두기</button></div></div>`, 'fam'); say('누구를 지울까?') }
function askDel(n) {
  if (!myPick(n)) return openFam(); const own = typeof n === 'string', s = +raw(`@${n}:stars`, 0) || 0;
  panel('캐릭터 삭제', `<div class="famask"><img alt="" src="${faceFor(n, wearFor(n))}"><p class="note big">정말 ${whoIs(n)} 캐릭터를 삭제할까요?</p><p class="note">${own ? `${s ? `모은 별 ${s}개와 선물도 더는 쓸 수 없어요. ` : ''}다른 기기에서도 사라지고, 되돌릴 수 없어요.` : '첫 화면에서 빠져요. 모은 별은 남아 있어서 "첫 화면 고르기"에서 다시 부를 수 있어요.'}</p><div class="netrow"><button data-fam="see" data-n="${n}" data-back>그만두기</button><button data-fam="del2" data-n="${n}" class="bad">${ico('trash')} 삭제하기</button></div></div>`, 'fam'); say('정말 지울까?');
}
function dropCh(n) {
  if (!myPick(n)) return openFam(); const now = N.me === n; if (typeof n === 'string') { MY = MY.filter(k => k !== n); delete TOWN[n]; chPush(n) } else { if (ACCT) bhSet(n, ''); setShown([0, 1, 2, 3, 4, 5, 6].filter(i => shown(i) && i !== n)) }
  if (now) return goAs(pickList()[0] ?? 0, 1); townSeen(); if (!started) introWho(); openFam(); talk('캐릭터를 지웠어!');
}
$('b-del').onclick = () => { snd.tap(); openDels() };

/* ---------- 캐릭터 만들기와 고치기 ---------- */
const ETABS = [['age', '어른 아이'], ['hair', '머리'], ['body', '키와 피부'], ['wear', '옷'], ['fam', '가족'], ['house', '집']];
const RGRP = [['부모님', ['엄마', '아빠']], ['할머니 할아버지', ['할머니', '할아버지']], ['형제자매', ['형', '누나', '오빠', '언니', '동생']], ['부부', ['남편', '아내']], ['아이', ['아들', '딸', '손자', '손녀']], ['친척', ['이모', '이모부', '고모', '고모부', '삼촌', '숙모', '사촌', '조카']], ['친구', ['친구']]];
function openEdit(id, h, tab = 'hair') { if (!id && MY.length >= MAXMINE) return openFam(), talk('캐릭터를 더 만들 수 없어. 먼저 하나를 지워 줘!'); const c = id && TOWN[id]; ED = c ? { ...c, id, wr: wearFor(id), nm: whoIs(id), nm0: whoIs(id), tab, slot: 'top', g: 1 } : { id: null, nm: '', s: 0, z: null, g: 1, k: 1, wr: { ...WEAR0 }, to: null, as: null, h: h || '', tab, slot: 'top' }; if (!id) return askAge(); drawEdit(); say('어떻게 바꿔 볼까?') }
// 맨 먼저 어른인지 아이인지 큰 그림으로 고른다. 어른은 일하러 가고 글을 쓸 수 있다
const AGE = { old: ['어른', 'd', '#ffe3a8', [[3, 'd', -.8, { top: 'hoodie', acc: 'bag', hair: 'brown' }], [12, 'd', .8, { top: 'doctor', pants: 'white', shoes: 'black', acc: 'glasses', hair: 'black' }]]], kid: ['아이', 'b', '#cdeeff', [[5, 'b', -.72, { top: 'star', pants: 'red', hair: 'orange' }], [0, 'b', .72, { top: 'dino', hair: 'brown' }]]] };
const agePic = a => thumb('age' + a, () => { const was = ED, g = grp(); for (const [s, z, x, w] of AGE[a][3]) { ED = { s, z, k: 1 }; const q = makeKid({ ...WEAR0, hat: 'none', ...w }, 'kdraft'); q.g.scale.setScalar(a === 'old' ? 1 : .68); q.g.position.x = x; q.g.rotation.y = -x * .3; g.add(q.g) } ED = was; return g }, [1.62, 3.6], 420);
const ageBtns = on => `<div class="ages">${Object.keys(AGE).map(a => `<button data-ed="age:${a}" aria-pressed="${on === a}" style="background:${AGE[a][2]}"><img alt="" src="${agePic(a)}"><b>${AGE[a][0]}</b></button>`).join('')}</div>`;
function askAge() { panel('새 캐릭터 만들기', `<div class="agew"><p class="note big">어른이에요, 아이예요?</p>${ageBtns()}</div>`, 'fam') }
const edPic = () => { delete thumbs.draft; return thumb('draft', () => { const q = makeKid(ED.wr, 'kdraft'); q.g.rotation.y = -.25; return q.g }, [1.32, 3], 360) };
const opt = (a, on, img, t, st = '') => `<button data-ed="${a}" aria-pressed="${!!on}">${img ? `<img alt="" src="${img}">` : st ? `<i style="background:${st}"></i>` : ''}${t ? `<span>${t}</span>` : ''}</button>`;
const stylePic = s => thumb('st' + s + ED.wr.hair + ED.k, () => { const was = ED; ED = { ...ED, s, z: 'b' }; const q = makeKid({ ...WEAR0, hair: ED.wr.hair }, 'kdraft'); ED = was; q.g.rotation.y = -.75; return q.g }, [1.8, 1.8]);
function edBody() {
  const e = ED; if (e.tab === 'age') return `${ageBtns(isBig(e.z) ? 'old' : 'kid')}<p class="lead">어른은 일하러 가고 글로 이야기할 수 있어요. 아이는 놀다가 학교에 가요.</p>`; if (e.tab === 'hair') return `<div class="opts">${Object.keys(STYLES).map(s => opt('s:' + s, +s === e.s, stylePic(+s), STYLES[s])).join('')}</div><div class="opts dots2">${Object.keys(HAIR).map(k => opt('w:hair:' + k, e.wr.hair === k, 0, '', HAIR[k][1])).join('')}</div>`;
  if (e.tab === 'body') return `<div class="opts chips">${Object.keys(SIZES).filter(z => isBig(z) === isBig(e.z)).map(z => opt('z:' + z, z === e.z, 0, SIZES[z][0])).join('')}</div><div class="opts dots2">${SKINS.map((c, i) => opt('k:' + i, i === e.k, 0, '', c)).join('')}</div>`;
  if (e.tab === 'wear') { const L = SLOTS[e.slot][1]; return `<div class="opts chips">${['top', 'pants', 'shoes', 'hat', 'acc'].map(s => opt('slot:' + s, s === e.slot, 0, SLOTS[s][0])).join('')}</div><div class="opts">${Object.keys(L).filter(k => !locked(e.slot + ':' + k) || e.wr[e.slot] === k).map(k => opt(`w:${e.slot}:${k}`, e.wr[e.slot] === k, k === 'none' ? 0 : clothPic(e.slot, k), k === 'none' ? '없음' : '')).join('')}</div>` }
  if (e.tab === 'fam') {
    const own = [...new Set([...pickList(), ...kinB(), ...Object.keys(TOWN).filter(kinCh)])].filter(n => n !== e.id), rest = [0, ...Object.keys(TOWN)].filter(n => n !== e.id && !own.includes(n)), set = (t, l) => l.length ? `<p class="lead">${t}</p><div class="opts faces">${l.map(n => opt('to:' + n, 0, faceFor(n, wearFor(n)), whoIs(n))).join('')}</div>` : '';
    if (e.to === null) return own.length ? set('누구의 가족이에요? 우리 가족', own) + set('이웃', rest) : `<p class="lead">우리 가족의 첫 번째 캐릭터예요! 가족은 다음 캐릭터를 만들 때 이어 주면 돼요.</p>${set('이웃', rest)}`;
    return `<div class="duo"><span><img alt="" src="${edPic()}"><b>${cleanName(e.nm).trim() || '새 캐릭터'}</b></span><em>${e.as ? `${whoIs(e.to)}의 <b>${e.as}</b>` : `${whoIs(e.to)}의 무엇이에요?`}</em><span>${facePic(e.to)}<b>${whoIs(e.to)}</b></span><button data-ed="to:">다시 고르기</button></div><div class="rgs">${RGRP.map(([t, l]) => `<div><small>${t}</small><div class="opts chips">${l.map(r => opt('as:' + r, r === e.as, 0, r)).join('')}</div></div>`).join('')}</div>`;
  }
  const { ok } = edHome(); return `<p class="lead">어느 집에서 살까요?</p><div class="opts houses">${opt('h:', !e.h, 0, '나중에 고르기')}${ok('home') ? opt('h:home', e.h === 'home', housePic('home'), '아준이네 집') : ''}${Object.keys(HOUSES).filter(ok).map(k => { const l = liveIn(k).filter(c => c !== e.id); return opt('h:' + k, e.h === k, housePic(k), l.length ? ine(whoIs(l[0])) + ' 집' : HOUSES[k].name + ' (빈집)') }).join('')}</div>`;
}
// 고를 수 있는 집. 한 가족에 집은 한 채라서, 식구가 이미 사는 집이 있으면 그 집만 나온다
function edHome() {
  const e = ED, f = homeFam(null, e), hs = Object.keys(f.hs).filter(h => HOUSES[h]), one = f.aj ? 'home' : hs.includes(e.h) ? e.h : hs[0];
  return { one, ok: k => { if (one) return k === one; if (k === 'home') return true; if (k === AUNT0 && !f.a5 && cleanName(e.nm).trim() !== '이모') return false; const l = liveIn(k).filter(c => c !== e.id); return !l.length || l.some(c => nearTo(c, e.id || '', e.to)) } };
}
function drawEdit() { const top = $('pbody').querySelector('.edr')?.scrollTop || 0; panel(ED.id ? '캐릭터 고치기' : '새 캐릭터 만들기', `<div class="editor"><div class="edl"><img alt="" src="${edPic()}"><input id="ednm" maxlength="8" placeholder="이름" aria-label="이름" autocomplete="off" value="${cleanName(ED.nm)}"><p class="rel">${ED.as ? `${whoIs(ED.to)}의 ${ED.as}` : ''}</p><button data-ed="ok" class="ok">다 골랐어요</button></div><div class="edm"><div class="tabs2">${ETABS.map(([k, n]) => `<button data-ed="tab:${k}" aria-pressed="${k === ED.tab}">${n}</button>`).join('')}</div><div class="edr">${edBody()}</div></div></div>`, 'fam'); $('pbody').querySelector('.edr').scrollTop = drawEdit.tab === ED.tab ? top : 0; drawEdit.tab = ED.tab; $('ednm').oninput = e => { ED.nm = e.target.value }; $('ednm').onkeydown = e => { if (e.key === 'Enter') e.target.blur() } }
function doEdit(a) {
  const [k, v, u] = a.split(':'), e = ED; if (!e) return; if (a === 'ok') return sureEdit(); if (a === 'make') return finishEdit(); snd.tap(); if (k === 'age') { const old = v === 'old', first = !e.z; if (first || isBig(e.z) !== old) e.z = AGE[v][1]; if (first) e.tab = 'hair'; drawEdit(); return say(first ? '새 캐릭터를 만들어 보자!' : AGE[v][0] + '!') } if (k === 'tab') e.tab = v; if (k === 'slot') e.slot = v; if (k === 's') { e.s = +v; if (+v === 8 && e.wr.hair !== 'gray') e.wr.hair = 'gray' } if (k === 'z') e.z = v; if (k === 'k') e.k = +v; if (k === 'w') e.wr[v] = u; if (k === 'h') e.h = v;
  if (k === 'to') { e.to = v === '' ? null : numOr(v); if (e.to === null) e.as = null } if (k === 'as') { e.as = v; } if (['as', 's'].includes(k)) snd.star(); drawEdit();
}
// 확인 화면: 여기서 한 번 더 눌러야 만들어진다
function sureEdit() {
  const e = ED; e.nm = cleanName(e.nm).trim(); if (e.id ? isPa(TOWN[e.id]?.nm) && e.nm === cleanName(e.nm0).trim() : !e.nm && isPa(e.as)) e.nm = e.id ? TOWN[e.id].nm : e.as; /* 저절로 붙은 부모 이름은 적지 않는다(town.js의 whoIs) */ if (!e.nm) { snd.no(); talk('이름을 지어 줘!'); return $('ednm').focus() } if (e.to !== null && !e.as) { e.tab = 'fam'; drawEdit(); snd.no(); return talk('어떤 가족인지 골라 줘!') } snd.tap(); if (e.h) { const q = edHome(); if (!q.ok(e.h)) e.h = q.one || '' } const row = (i, t) => `<p class="line">${ico(i)}<span>${t}</span></p>`, l = e.h && liveIn(e.h).filter(c => c !== e.id);
  panel(e.id ? '이대로 바꿀까요?' : '이대로 만들까요?', `<div class="seeme sure"><div class="pic"><img alt="" src="${edPic()}"></div><div class="inf"><h2>${isPa(e.nm) && isPa(e.as) ? paNm(rawNm(elder(e.to)), e.nm) : e.id && e.nm === TOWN[e.id].nm ? whoIs(e.id) : e.nm}</h2>${row(isBig(e.z) ? 'bag2' : 'pencil', isBig(e.z) ? '어른이에요' : '아이예요')}${row('tree', e.as ? `${whoIs(e.to)}의 ${e.as}` : '가족은 나중에 정하기')}${row('house', !e.h ? '집은 나중에 고르기' : e.h === 'home' ? '아준이네 집' : l.length ? ine(whoIs(l[0])) + ' 집' : HOUSES[e.h].name)}<div class="netrow"><button data-ed="more">${ico('pencil')} 더 고치기</button><button data-ed="make" class="ok">${ico('check')} ${e.id ? '바꾸기' : '만들기'}</button></div></div></div>`, 'fam'); say(e.id ? '이대로 바꿀까?' : '이대로 만들까?');
}
function finishEdit() {
  const e = ED, nm = e.nm, fresh = !e.id, id = e.id || 'k' + Array.from(crypto.getRandomValues(new Uint8Array(9)), x => (x % 36).toString(36)).join(''), was = fresh ? '' : TOWN[id]?.h;
  TOWN[id] = { o: ACCT?.g || N.uid || '', h: e.h, t: Date.now(), nm, s: e.s, z: e.z, g: 1, k: e.k, lk: TOWN[id]?.lk || [], j: TOWN[id]?.j || '', w: wearCode(e.wr), to: e.to, as: e.to === null ? null : e.as }; if (!MY.includes(id)) MY.push(id);
  if (HOUSES[e.h] && e.h !== was && liveIn(e.h).length === 1) { HL[e.h] = { by: id, L: firstRoom(e.h) }; HPEND[e.h] = id; rawSave('hl', HL); rawSave('hlp', HPEND); if (homes[e.h] && H !== homes[e.h]) delete homes[e.h] }
  if (e.h) packTo(was, e.h); save('wear' + id, e.wr); if (N.me === id) { S.wear = { ...e.wr }; kid.who(id); kid.wear(S.wear) } ED = null; chPush(id); snd.yay(); townSeen(); hud(); openSee(id); say(fresh ? '새 캐릭터 완성!' : '예쁘게 바뀌었다!');
}
$('pbody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.ed !== undefined) return doEdit(b.dataset.ed); const a = b.dataset.fam, n = numOr(b.dataset.n); if (!a) return; snd.tap();
  if (a === 'new') openEdit(null, b.dataset.h); if (a === 'list') openFam(); if (a === 'inv') openInv(); if (['yes', 'nope', 'out', 'call'].includes(a)) invDo(a, n); if (a === 'edit') openEdit(n); if (a === 'hide') hiddenList(); if (a === 'no') closePanel(true); if (a === 'login') openAcct(); if (a === 'claim') { closePanel(true); claim(b.dataset.h) } if (a === 'play') { closePanel(true); choose(n) }
  if (a === 'see') isMine(n) && !TOWN[n]?.as && b.closest('.kshelf') ? openEdit(n, '', 'fam') : openSee(n); if (a === 'hid') { HSEL = HSEL.includes(n) ? HSEL.filter(i => i !== n) : [...HSEL, n]; hiddenList(0) } if (a === 'hidok') { setShown(HSEL); snd.star(); if (!started) { introWho(); closePanel(true) } else openFam() }
  if (a === 'dels') openDels(); if (a === 'del') askDel(n); if (a === 'del2') typeof n === 'string' ? ptGate('캐릭터를 삭제하려면 부모님이 답을 넣어 주세요.', () => dropCh(n)) : dropCh(n);
});
})();
