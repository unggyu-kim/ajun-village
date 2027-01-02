// 뽑기 기계와 깜짝 알에서 모은 장난감을 집에 놓기: 장난감마다 가구가 하나씩 있고(장난감 칸), 장식장에는 모은 것이 모두 들어간다
/* 가구 이름: fg + 마을 글자 + 번호(뽑기, pay.js의 FIG), 뒤에 g가 붙으면 금색. ft + 이름(깜짝 알, fun.js의 TOYS). 모은 기록(S.pay.fig, S.toys.got)을 그대로 보므로 전에 모은 것도 놓을 수 있다.
   장식장에 든 것은 집 기록의 글자 칸에 'm1020...r...s...t...'로 적는다(0 없음, 1 있음, 2 금색). 가족이 함께 쓰는 집이라 가족마다 모은 것을 합쳐 넣고, 놀러 온 친구에게도 보인다. FIG와 TOYS는 뒤에만 더하므로 차례가 바뀌지 않는다 */
(() => {
const GR = [...Object.keys(FIG), 't'], TK = Object.keys(TOYS), SET = s => s === 't' ? TK.map(k => TOYS[k]) : FIG[s], cntOf = (s, i) => s === 't' ? S.toys.got[TK[i]] ? 1 : 0 : Math.min(2, S.pay.fig[s + i] || 0), STAND = ['#ff5a80', '#ffd93b', '#58a6ff', '#5ccf76', '#b98af0', '#ff9a3d'];
/* 가벼운 장난감: 장난감 하나가 삼각형 만 개를 넘어서, 작은 칸으로 묶어 점을 줄이고 한 덩어리로 합친다. 높이 2에 칸 .07이면 집에서 보기에 똑같다 */
const LITE = {}, PM = plushM(.06), LM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: 2 }), GM = new T.MeshStandardMaterial({ color: '#ffc52e', metalness: .35, roughness: .3, emissive: '#ff9d00', emissiveIntensity: .25, side: 2 });
/* 봉제 인형의 털: 점마다 밝기와 결을 조금씩 흩뜨리고 가장자리를 보송보송하게 밝힌다. 눈과 코처럼 까만 곳은 매끈하게 둔다. up: 기계 안 불빛처럼 더 밝게 */
function plushM(up = 0) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: 2 });
  m.onBeforeCompile = s => {
    s.uniforms.plUp = { value: up }; s.vertexShader = 'varying vec3 vPl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPl = position;');
    s.fragmentShader = `varying vec3 vPl; uniform float plUp;
      float plH( vec3 p ) { p = fract( p * .3183 + .1 ); p *= 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
      float plN( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( plH( i ), plH( i + vec3( 1, 0, 0 ) ), f.x ), mix( plH( i + vec3( 0, 1, 0 ) ), plH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( plH( i + vec3( 0, 0, 1 ) ), plH( i + vec3( 1, 0, 1 ) ), f.x ), mix( plH( i + vec3( 0, 1, 1 ) ), plH( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float plK = smoothstep( .035, .12, dot( diffuseColor.rgb, vec3( .33 ) ) ), plA = plN( vPl * vec3( 22., 13., 22. ) ), plB = plN( vPl * vec3( 41., 27., 41. ) + 7. );
      diffuseColor.rgb *= mix( 1., .8 + .3 * ( plA * .6 + plB * .4 ), plK );`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize( normal + vec3( plA - .5, plB - .5, 0. ) * .55 * plK );`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * plK * ( plUp + .42 * pow( 1. - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ), 2.2 ) );`);
  }; m.customProgramCacheKey = () => 'plush'; return m;
}
// 금색 봉제 인형: 금빛이지만 눈과 코는 까맣게, 배와 귀는 밝게 남겨서 누구인지 알아볼 수 있다
const GK = new T.MeshStandardMaterial({ vertexColors: true, metalness: .3, roughness: .34, emissive: '#ff9d00', emissiveIntensity: .2, side: 2 });
GK.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  float gkL = dot( diffuseColor.rgb, vec3( .33 ) ), gkK = smoothstep( .035, .1, gkL ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1., .52, .05 ) * ( .62 + .75 * gkL ) + vec3( .25 ) * smoothstep( .75, 1., gkL ), gkK );`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= gkK;') }; GK.customProgramCacheKey = () => 'goldK';
function liteG(s, i, CELL = .07) {
  return LITE[s + i + CELL] ??= (() => {
    const o = SET(s)[i][1](); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), z = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = Math.min(2 / Math.max(z.x, z.z), 2 / z.y), v = new T.Vector3(), nv = new T.Vector3(), nm = new T.Matrix3(), ids = new Map(), P0 = [], N0 = [], C0 = [], W0 = [], I0 = [];
    o.traverse(m => {
      if (!m.isMesh) return; for (let q = m; q; q = q.parent) if (!q.visible) return; if (m.material.transparent && m.material.opacity < .35) return; const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, vc = m.geometry.attributes.color, ix = m.geometry.index, col = m.material.color || new T.Color('#fff'), em = m.material.emissive, hex = col.getHexString(), cl = m.userData.fine ? .02 : CELL, to = []; /* fine: 바느질처럼 작아서 뭉개지면 안 되는 조각 */ nm.getNormalMatrix(m.matrixWorld);
      for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld); v.set((v.x - c.x) * k, (v.y - b.min.y) * k, (v.z - c.z) * k); nv.fromBufferAttribute(n, j).applyMatrix3(nm).normalize(); const key = [hex + (m.userData.fine ? 'f' : ''), vc ? vc.getX(j).toFixed(1) + vc.getY(j).toFixed(1) + vc.getZ(j).toFixed(1) : '', Math.round(v.x / cl), Math.round(v.y / cl), Math.round(v.z / cl), nv.x > .3 ? 1 : nv.x < -.3 ? 2 : 0, nv.y > .3 ? 1 : nv.y < -.3 ? 2 : 0, nv.z > .3 ? 1 : nv.z < -.3 ? 2 : 0].join(); let q = ids.get(key); if (q == null) { q = W0.length; ids.set(key, q); P0.push(0, 0, 0); N0.push(0, 0, 0); W0.push(0); C0.push(col.r * (vc ? vc.getX(j) : 1), col.g * (vc ? vc.getY(j) : 1), col.b * (vc ? vc.getZ(j) : 1)) } W0[q]++; for (const [d, A] of [[0, 'x'], [1, 'y'], [2, 'z']]) { P0[q * 3 + d] += v[A]; N0[q * 3 + d] += nv[A] } to[j] = q }
      const cnt = ix ? ix.count : p.count; for (let j = 0; j < cnt; j += 3) { const [a, d, e] = [0, 1, 2].map(h => to[ix ? ix.getX(j + h) : j + h]); if (a !== d && d !== e && a !== e) I0.push(a, d, e) }
    });
    for (let j = 0; j < P0.length; j++) P0[j] /= W0[j / 3 | 0]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P0, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N0, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C0, 3)); g.setIndex(I0); g.normalizeNormals(); g.computeBoundingBox(); g.userData.fit = [k, c.x, b.min.y, c.z]; return g;
  })();
}
share({ openCabinet, toyStep, liteG, toyMats: { plain: LM, gold: GM, plush: plushM(.2), goldK: GK } });
// 받침 위의 장난감. 높이 2.2쯤
function toyM(s, i, gold, cell) { const g = grp(), m = new T.Mesh(liteG(s, i, cell), gold ? s === 'k' ? GK : GM : s === 'k' ? PM : LM); m.castShadow = m.receiveShadow = true; m.position.y = .22; m.rotation.y = .5; g.add(m); add(g, cyl(.8, .88, .2, 26), gold ? '#fff3b8' : s === 't' ? '#fff3d6' : STAND[i % 6], 0, .1); if (s === 't') add(g, torus(.83, .05), '#ff9cc6', 0, .12, 0, { r: [Math.PI / 2, 0, 0] }); return g }
const KEY = (s, i, gold) => s === 't' ? 'ft' + TK[i] : `fg${s}${i}${gold ? 'g' : ''}`;
for (const s of GR) SET(s).forEach(([n], i) => { for (const gold of s === 't' ? [0] : [0, 1]) FURN[KEY(s, i, gold)] = [gold ? '황금 ' + n : n, .5, g => { const q = toyM(s, i, gold); q.scale.setScalar(.52); g.add(q) }, 0, { k: 'toy', toy: 1, small: 1, fig: 1, c: 0, c2: 0, from: s === 't' ? 'egg' : 'gacha', rare: gold, got: () => cntOf(s, i) > gold, say: gold ? `반짝반짝 황금 ${n}!` : n + '!' }] });

/* ---------- 장식장 ---------- */
const COLS = 8, CW = .47, SHY = [4.36, 3.42, 2.48, 1.54, .6], spot = (s, i) => { const r = GR.indexOf(s), n = SET(s).length, per = Math.max(COLS, Math.ceil(n / 2)), back = i >= per || (n > COLS && i % 2), x = n > COLS ? (i - (n - 1) / 2) * (CW * 7 / (n - 1)) : (i - 3.5) * CW; return [x, SHY[r] + (back ? .2 : 0), back ? -.12 : .12] };
const mineD = () => GR.map(s => s + SET(s).map((_, i) => cntOf(s, i)).join('')).join(''), readD = d => { const r = {}; for (const m of (d || '').matchAll(/([a-z])([0-2]*)/g)) r[m[1]] = m[2]; return r }, both = (a, b) => { const A = readD(a), B = readD(b); return GR.map(s => s + SET(s).map((_, i) => Math.max(+(A[s]?.[i] || 0), +(B[s]?.[i] || 0))).join('')).join('') };
function cabFill(g, d, cell = .21) { g.userData.toys?.removeFromParent(); const q = g.userData.toys = grp(g), D = readD(d); for (const s of GR) SET(s).forEach((_, i) => { const v = +(D[s]?.[i] || 0), [x, y, z] = spot(s, i), t = grp(q, x, y, z); if (!v) return void add(t, cyl(.1, .11, .03, 14), '#e6dcc8', 0, .015, 0, { flat: 1 }); const m = toyM(s, i, v > 1, cell); m.scale.setScalar(s === 't' ? .23 : .275); t.add(m); t.userData.fig = [s, i, v > 1] }); g.userData.d = d }
NEWF('toyshelf', '장난감 장식장', 1.7, { k: 'cabinet', c: 9, c2: '#fff6e4' }, undefined, (g, c) => {
  add(g, rbox(4.1, 5.29, .12, .05), '#fff6e4', 0, 2.77, -.42); for (const s of [-1, 1]) { add(g, rbox(.2, 5.44, 1, .08), c, s * 2.02, 2.72, 0); add(g, ball(.16, 16), '#ffc52e', s * 2.02, 5.66, 0) } add(g, rbox(4.3, .22, 1.1, .09), c, 0, 5.46, 0); add(g, rbox(4.3, .46, 1.06, .09), c, 0, .25, 0); for (const y of SHY) { add(g, rbox(3.9, .1, .9, .03), c, 0, y - .05, 0); add(g, rbox(3.9, .2, .36, .03), '#fff6e4', 0, y + .1, -.2) } add(g, starGeo(.42, .14), '#ffd93b', 0, 5.79, .1, { r: [0, Math.PI / 2, 0] });
  g.userData.fill = d => cabFill(g, d);
});
let ct = 0, told = 0;
// 가족이 새로 모은 장난감은 집에 들어오면 장식장에 저절로 나타난다. 집 기록에는 다음에 저장할 때 함께 적힌다
function toyStep(dt) { if (mode !== 'home' || !H.items || (ct -= dt) > 0) return; ct = 1; for (const o of H.items) if (o.t === 'toyshelf') { const d = H.mine ? both(o.d, mineD()) : o.d; if (o.m.userData.d !== d) { const neu = H.mine && o.d && o.d !== d; o.d = d; cabFill(o.m, d); if (neu && !edit) { burst(H.sc, o.x, 3, o.z + .8); snd.star(); hop(o); if (!busy && now > told) { told = now + 20; talk('새 장난감이 장식장에 들어왔어!') } } } } }
let cabM = null;
// 장식장 가까이 보기: 장난감을 누르면 앞으로 나와서 크게 보여 준다
function openCabinet(o) {
  if (H.mine) { const d = both(o.d, mineD()); if (d !== o.d) { o.d = d; cabFill(o.m, d) } H.save() }
  const D = o.d || '', got = (D.replace(/[a-z]/g, '').match(/[12]/g) || []).length, all = GR.reduce((n, s) => n + SET(s).length, 0), mine = H.mine; const m = cameFrom({ sc: new T.Scene(), cam: funCam(8.4, 3.5, 2.95, 10.4), lum: [2.3, 1.8, [3, 8, 11], 9], bar: 1, tune: 'play' }, 0, 0, ''), sc = m.sc; funRoom(sc, '#e6dcff', ['#dba877', 'wood'], '#f2ecff'); m.house = 1;
  const g = furnOf(o.t, o.c, o.c2), list = []; cabFill(g, D, .07); g.position.set(0, 0, -1.4); sc.add(g); for (const t of g.userData.toys.children) if (t.userData.fig) { list.push(t) }
  let cur = null; const bars = () => { const b = $('minibar'); b.innerHTML = cur && mine ? `<button data-cab="put" class="ok" aria-label="집에 놓기">${ico('house')}</button>` : ''; b.hidden = !b.innerHTML };
  const drop = () => { if (!cur) return; sc.remove(cur.g); cur.t.visible = true; cur = null; bars() };
  m.start = () => { kid.wear(S.wear); sc.add(kid.g); kid.g.scale.setScalar(.95); kid.pose = 'wave'; $('mini-info').textContent = `모은 장난감 ${got} / ${all}`; bars(); talk(got ? '내가 모은 장난감이야! 장난감을 눌러 봐!' : '장난감을 뽑으면 여기에 들어와!') };
  m.how = () => { if (cur || !list.length) return null; const v = list[list.length >> 1].getWorldPosition(new T.Vector3()); return [[v.x, v.y + .25, v.z + .3]] };
  // 작은 화면에서도 쉽게 눌리도록 손가락에서 가장 가까운 장난감을 고른다
  m.down = () => { let h = null, hd = 46; for (const t of list) if (t.visible) { const v = t.getWorldPosition(new T.Vector3()); v.y += .25; v.project(cam); const d = Math.hypot((v.x - ptr.x) * innerWidth, (v.y - ptr.y) * innerHeight) / 2; if (d < hd) { hd = d; h = t } } if (!h) { if (cur) { cur.hop = .5; snd.tap() } return } const was = cur?.t; drop(); if (h === was) return; const [s, i, gold] = h.userData.fig, v = h.getWorldPosition(new T.Vector3()), q = toyM(s, i, gold); sc.add(q); h.visible = false; cur = { t: h, g: q, k: 0, from: v, key: KEY(s, i, gold), hop: 0 }; bars(); snd.star(); burst(sc, v.x, v.y + .3, v.z + .5, ['#ffd93b', '#fff', '#ff9cc6'], 14, 3); kid.feel('joy', 2); kid.act('clap'); talk(prop(cur.key).say) };
  m.step = dt => { const w = cam.aspect > 1; kid.g.position.set(w ? -3.3 : -2.4, 0, w ? -.3 : .6); kid.g.rotation.set(0, .45, 0); if (cur) { cur.k = Math.min(1, cur.k + dt * 2.2); cur.hop = Math.max(0, cur.hop - dt); const e = cur.k * cur.k * (3 - 2 * cur.k); cur.g.position.set(lerp(cur.from.x, 0, e), lerp(cur.from.y, 1.75, e) + Math.sin(cur.hop * 12.56) * .3 * (cur.hop ? 1 : 0), lerp(cur.from.z, 1.6, e)); cur.g.scale.setScalar(lerp(.2, .85, e)); cur.g.rotation.y += dt * 1.3 } };
  m.stop = () => { drop(); $('minibar').hidden = true; $('minibar').innerHTML = ''; cabM = null }; m.peek = () => ({ got, cur: cur?.key, n: list.length }); m.put = () => { const k = cur?.key; if (!k) return; const t = o; closeMini(...m.home); setTimeout(() => { if (mode !== 'home' || edit) return; startEdit(); if (edit) putNew(k, 0, 1, 0, t.x, t.z + 2.6) }, 900) }; cabM = m; openMini(m);
}
$('minibar').addEventListener('click', e => { if (e.target.closest('[data-cab]') && cabM && MINI === cabM) { snd.tap(); cabM.put() } });
share({ toyKeys: () => GR.flatMap(s => SET(s).flatMap((_, i) => s === 't' ? [KEY(s, i)] : [KEY(s, i, 0), KEY(s, i, 1)])), toyLines: () => GR.flatMap(s => SET(s).flatMap(([n]) => [n + '!', ...(s === 't' ? [] : [`반짝반짝 황금 ${n}!`, '황금 ' + n])])) });
})();
