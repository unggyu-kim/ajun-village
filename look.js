// 그림 분위기: 모든 3D 물건이 함께 쓰는 빛과 색, 그림자, 나무와 덤불, 길과 바다의 무늬
/* three.js의 기본 재질(MeshStandardMaterial)을 여기서 한 번만 고친다. 그래서 mat(), texMat()으로 만든 것은 모두, 새 놀이도 저절로 같은 분위기가 된다.
   - 땅에 가까운 벽과 기둥은 살짝 어둡고(닿은 느낌), 가장자리에는 하늘빛이 옅게 돌고, 아주 밝은 곳은 하얗게 타지 않는다
   - 대신 눈에 안 보이는 계산(쓰지 않는 반사)을 빼고 그림자를 읽는 횟수를 16번에서 9번으로 줄여, 전보다 가볍다
   움직이지 않는 것은 bake(묶음, stillMat)으로 합치면 눈 오는 날 위쪽에 눈이 쌓인다 */
(() => {
share({ tree, pine, palm, shrub, tuft, bloom, bedBloom, hillGeo, lawn, roofTiles, bakeRide, lightSnap });
const LOOK = { snow: { value: 0 }, t: { value: 0 }, shk: { value: new THREE.Vector3() }, /* 흔드는 나무: x, z, 세기(woods.js) */ isles: { value: [new THREE.Vector3(0, 0, 70), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -1)] } };
const C = THREE.ShaderChunk, swap = (o, k, a, b) => { if (!o[k].includes(a)) throw Error('look.js: three.js chunk changed: ' + a.slice(0, 40)); o[k] = o[k].replace(a, () => b) };
// 반사: 주변 그림(envMap)을 쓰지 않으므로 결과가 늘 0인 계산을 빼고, 반짝임은 간단한 식으로
swap(C, 'lights_physical_pars_fragment', '#define RE_IndirectSpecular\t\tRE_IndirectSpecular_Physical', '');
swap(C, 'lights_physical_pars_fragment', 'reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `
	vec3 lkH = normalize( directLight.direction + geometryViewDir ); float lkN = saturate( dot( geometryNormal, lkH ) ), lkA = material.roughness * material.roughness, lkA2 = lkA * lkA, lkD = lkN * lkN * ( lkA2 - 1.0 ) + 1.0;
	reflectedLight.directSpecular += irradiance * material.specularColor * ( 0.08 * lkA2 / ( lkD * lkD ) );`);
// 그림자: 3x3칸을 부드럽게 섞는다
{ const a = C.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i); if (i < 0 || j < 0) throw Error('look.js: shadow chunk');
  C.shadowmap_pars_fragment = a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 lkS = 1.0 / shadowMapSize, lkP = shadowCoord.xy * shadowMapSize, lkF = fract( lkP ), lkB = ( floor( lkP ) + 0.5 ) * lkS; vec3 lkX = vec3( 1.0 - lkF.x, 1.0, lkF.x ), lkY = vec3( 1.0 - lkF.y, 1.0, lkF.y );
			#define LK( x, y ) texture2DCompare( shadowMap, lkB + vec2( x, y ) * lkS, shadowCoord.z )
			shadow = ( dot( lkX, vec3( LK( -1.0, -1.0 ), LK( 0.0, -1.0 ), LK( 1.0, -1.0 ) ) ) * lkY.x + dot( lkX, vec3( LK( -1.0, 0.0 ), LK( 0.0, 0.0 ), LK( 1.0, 0.0 ) ) ) * lkY.y + dot( lkX, vec3( LK( -1.0, 1.0 ), LK( 0.0, 1.0 ), LK( 1.0, 1.0 ) ) ) * lkY.z ) * 0.25;
		` + a.slice(j) }
const PH = THREE.ShaderLib.physical;
swap(PH, 'fragmentShader', '#include <lights_physical_fragment>', `
	vec3 lkUp = viewMatrix[ 1 ].xyz; float lkNy = dot( normal, lkUp ), lkWy = cameraPosition.y - dot( vViewPosition, lkUp );
	#ifdef LK_SNOW
		diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.9, 0.94, 1.0 ), lkSnow * smoothstep( 0.35, 0.7, lkNy ) * smoothstep( 0.2, 0.4, lkWy ) );
	#endif
	#if defined( LK_PAVE ) || defined( LK_GRASS ) || defined( LK_SEA )
		vec2 lkW = cameraPosition.xz - vec2( dot( vViewPosition, viewMatrix[ 0 ].xyz ), dot( vViewPosition, viewMatrix[ 2 ].xyz ) );
	#endif
	#ifdef LK_PAVE
		{ vec2 q = lkW * vec2( 0.8, 1.25 ); float row = floor( q.y ); q.x += mod( row, 2.0 ) * 0.5; vec2 f = abs( fract( q ) - 0.5 ), w = fwidth( lkW ) * 1.3 + 0.03, e = smoothstep( 0.5 - w, vec2( 0.5 ), f ); float far = 1.0 - smoothstep( 0.08, 0.24, w.y );
		vec2 id = vec2( floor( q.x ), row ); float h = fract( sin( dot( id, vec2( 12.99, 78.23 ) ) ) * 437.5 ); diffuseColor.rgb *= mix( 1.0, ( 0.94 + h * 0.1 ) * ( 1.0 - max( e.x, e.y ) * 0.24 ), far ); }
	#endif
	#ifdef LK_GRASS
		{ float n = sin( lkW.x * 0.21 + sin( lkW.y * 0.17 ) * 1.7 ) * sin( lkW.y * 0.19 + sin( lkW.x * 0.13 ) * 2.1 ); diffuseColor.rgb *= mix( vec3( 0.84, 0.94, 0.95 ), vec3( 1.12, 1.03, 0.98 ), n * 0.5 + 0.5 ); }
	#endif
	#ifdef LK_SEA
		{ float d = 99.0; for ( int i = 0; i < 3; i ++ ) if ( lkIsle[ i ].z > 0.0 ) d = min( d, distance( lkW, lkIsle[ i ].xy ) - lkIsle[ i ].z );
		float w1 = sin( lkW.x * 0.5 + lkT * 0.6 + sin( lkW.y * 0.33 + lkT * 0.4 ) * 1.6 ), w2 = sin( lkW.y * 0.62 - lkT * 0.5 + sin( lkW.x * 0.27 ) * 1.9 ), w = smoothstep( 0.55, 1.0, w1 * w2 );
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.35, 1.32, 1.08 ) + vec3( 0.06, 0.1, 0.05 ), exp( -max( d, 0.0 ) * 0.13 ) ) * ( 1.0 + w * 0.22 ); }
	#endif
	#include <lights_physical_fragment>`);
swap(PH, 'fragmentShader', 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', `
	float lkR = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ); lkR *= lkR * lkR;
	totalDiffuse *= mix( mix( 0.72, 1.0, smoothstep( -0.1, 1.4, lkWy ) ), 1.0, smoothstep( 0.1, 0.8, lkNy ) );
	#if NUM_HEMI_LIGHTS > 0
		totalSpecular += hemisphereLights[ 0 ].skyColor * ( lkR * 0.07 * saturate( 0.55 + lkNy * 0.6 ) * ( 1.0 - lkNy * lkNy * 0.85 ) );
	#endif
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	outgoingLight = max( mix( vec3( dot( outgoingLight, vec3( 0.3, 0.59, 0.11 ) ) ), outgoingLight, 1.03 ), 0.0 );
	{ vec3 t = max( outgoingLight - 0.8, 0.0 ); outgoingLight += t * 0.24 / ( t + 0.24 ) - t; }`);
// 무늬나 흔들림이 있는 재질
function special(o, def, vert) {
  const m = new THREE.MeshStandardMaterial(o); m.defines = { ...m.defines, ...def };
  m.onBeforeCompile = s => { s.uniforms.lkSnow = LOOK.snow; s.uniforms.lkT = LOOK.t; s.uniforms.lkShk = LOOK.shk; s.uniforms.lkIsle = LOOK.isles; s.fragmentShader = 'uniform float lkSnow;\nuniform float lkT;\nuniform vec3 lkIsle[ 3 ];\n' + s.fragmentShader; if (vert) s.vertexShader = 'uniform float lkT;\nuniform vec3 lkShk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert) }; m.customProgramCacheKey = () => 'lk' + Object.keys(def) + !!vert; return m;
}
const stillMat = special({ vertexColors: true, roughness: .72 }, { LK_SNOW: '' });
// 잎: 바람에 살랑살랑 흔들린다
const leafMat = special({ vertexColors: true, roughness: .85 }, { LK_SNOW: '' }, '{ vec4 q = modelMatrix * vec4( transformed, 1.0 ); float k = clamp( q.y - 1.1, 0.0, 4.0 ); transformed.x += sin( lkT * 1.5 + q.x * 0.35 + q.z * 0.2 ) * k * 0.022; transformed.z += sin( lkT * 1.9 + q.z * 0.4 + q.y ) * k * 0.014; if ( lkShk.z != 0.0 ) transformed.x += lkShk.z * q.y * ( 1.0 - smoothstep( 2.0, 3.2, distance( q.xz, lkShk.xy ) ) ); }');
const paves = {}, pave = c => paves[c] ??= special({ color: c, roughness: .9 }, { LK_PAVE: '' });
const grassMat = t => special({ map: t, roughness: .95 }, { LK_GRASS: '' }), seaMat = special({ color: '#2fa9dc', roughness: .3 }, { LK_SEA: '' });

/* ---------- 합친 모양 만들기: 꼭짓점마다 색을 넣는다 ---------- */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), col = c => new THREE.Color(c);
// parts: [모양, 색을 정하는 함수(x, y, z, 꼭짓점 번호) 또는 색, 놓는 행렬, 법선을 바꾸는 함수]
function weld(parts) {
  const P = [], N = [], K = [], U = [], I = [], v = V3(), n = V3(), c = col('#fff');
  for (const [g, color, m = new THREE.Matrix4(), turn] of parts) { const p = g.attributes.position, q = g.attributes.normal, at = P.length / 3, nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); turn?.(n, v); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); U.push(0, 0); typeof color === 'function' ? color(v, i, c) : c.copy(color); K.push(c.r, c.g, c.b) } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(at + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(at + i) }
  const g = new THREE.BufferGeometry(), f = (k, a, s) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); f('position', P, 3); f('normal', N, 3); f('uv', U, 2); f('color', K, 3); g.setIndex(I); return g;
}
const at = (x, y, z, sx = 1, sy = sx, sz = sx, r = [0, 0, 0]) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V3(sx, sy, sz));
const shades = c => { const b = col(c), h = {}; b.getHSL(h); const warm = h.h > .2 && h.h < .5; return [b.clone().lerp(col(warm ? '#0f5a5a' : '#7a2f6e'), .42), b, b.clone().lerp(col(warm ? '#f2f78a' : '#fff6e0'), .36)] };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
// 몽글몽글한 잎 덩어리: 가운데에서 바깥으로 빛을 받아 하나의 덩어리처럼 보인다
function fluff(list, c, mid, y0, y1, q = 10) {
  const [lo, md, hi] = shades(c), ce = V3(...mid), d = V3();
  return list.map(([x, y, z, r, top]) => { const [l, m, h] = top ? shades(top) : [lo, md, hi], g = new THREE.SphereGeometry(r, q, Math.ceil(q * .7)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), e = p.getZ(i), k = 1 + Math.sin(a * 7.1 / r + x * 5) * Math.sin(b * 6.3 / r + y * 3) * Math.sin(e * 6.7 / r + z * 7) * .07; p.setXYZ(i, a * k, b * k, e * k) }
    return [g, (v, i, o) => { const u = smooth(y0, y1, v.y), own = smooth(-1, .9, (v.y - y) / r); o.copy(l).lerp(m, smooth(0, .5, u * .6 + own * .4)).lerp(h, smooth(.5, 1, u * .55 + own * .45) * .9) }, at(x, y, z), (n, v) => n.multiplyScalar(.6).add(d.copy(v).sub(ce).normalize().multiplyScalar(.55)).normalize()] });
}
const bark = (c, c2) => { const a = col(c), b = col(c2); return (v, i, o) => o.copy(b).lerp(a, smooth(0, 1.2, v.y) * (.8 + .2 * Math.sin(i * 2.4))) };
const trunk = (h, r0, r1) => { const g = new THREE.CylinderGeometry(r1, r0, h, 9, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + .5, k = 1 + (1 - y) ** 4 * (.55 + .3 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 4)); p.setX(i, p.getX(i) * k + Math.sin(y * 3) * .05); p.setZ(i, p.getZ(i) * k) } g.computeVertexNormals(); return [g, bark('#a8744a', '#6f4630'), at(0, h / 2, 0)] };
const treeGeo = (c, top) => G('lkt' + c + top, () => weld([trunk(2.1, .27, .2), [new THREE.CylinderGeometry(.07, .11, 1, 6), bark('#a8744a', '#6f4630'), at(.35, 1.75, .1, 1, 1, 1, [0, 0, -.8])],
  ...fluff([[0, 2.85, 0, 1.3], [.88, 2.4, .28, .97], [-.88, 2.5, .2, .93], [.2, 3.55, .38, .82, top], [-.5, 3.3, -.35, .8], [.55, 3.05, -.6, .85], [-.35, 2.2, -.65, .85], [.1, 2.15, .62, .72]], c, [0, 2.3, 0], 1.5, 4.1)]));
const pineGeo = top => G('lkp' + top, () => weld([trunk(1.1, .3, .22), ...[[1.42, 1.5, 1.55], [1.16, 1.4, 2.4], [.86, 1.25, 3.2], [.52, .95, 3.95]].map(([r, h, y], n) => {
  const g = new THREE.ConeGeometry(r, h, 18, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), b = .5 - p.getY(i) / h, w = Math.cos(Math.atan2(x, z) * 9 + n) * b * b; p.setXYZ(i, x * (1 + w * .1), p.getY(i) - w * .13 + (b > .9 && Math.hypot(x, z) < r * .1 ? h * .3 : 0), z * (1 + w * .1)) } g.computeVertexNormals();
  const dark = col('#1f6f55'), lite = col('#57bd78'), snow = col('#f6faff'); return [g, (v, i, o) => { const b = .5 - (v.y - y) / h; o.copy(dark).lerp(lite, smooth(.25, 1, b) * (.75 + n * .08)); if (top && b < .75 + n * .05) o.lerp(snow, n > 1 ? .95 : n === 1 ? .45 : 0) }, at(0, y, 0)] })]));
const palmGeo = () => G('lkpalm', () => {
  const tr = tube([[0, 0, 0], [.15, 1.5, 0], [.6, 3, 0], [1.1, 4.25, 0]], [.34, .24, .2, .18], 22, 9), a = col('#c9965f'), b = col('#8d5f3b'), dk = col('#1f8a5b'), lt = col('#8fdc6a'), parts = [[tr, (v, i, o) => o.copy(a).lerp(b, (i / 10 | 0) % 2 * .55)]];
  for (let i = 0; i < 9; i++) { // 잎: 가운데가 접힌 길고 얇은 띠, 가장자리가 톱니 모양
    const L = 2.75 - i % 2 * .35, n = 9, P = [], I = []; for (let s = 0; s <= n; s++) { const t = s / n, x = t * L * (1 - t * .12), y = .1 + Math.sin(t * 2.2) * .6 - t * t * 1.75, w = Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI) ** .7 * .36 * (s % 2 ? 1 : .6) + .01; P.push(x, y, 0, x + w * .3, y - w * .42, w, x + w * .3, y - w * .42, -w) } for (let s = 0; s < n; s++) { const k = s * 3; for (const [q, e] of [[1, 0], [2, 1]]) { const A = k, B = k + q, D = k + 3, E = k + 3 + q; e ? I.push(A, D, B, B, D, E) : I.push(A, B, D, B, E, D) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const r = g.clone(); r.setIndex(I.slice().reverse()); r.computeVertexNormals(); const m = at(1.1, 4.2, 0, 1, 1, 1, [0, i * 6.283 / 9 + .2, i % 2 ? .3 : -.05]), c = (v, j, o) => { o.copy(dk).lerp(lt, smooth(0, 1, (j / 3 | 0) / n) * .7 + (j % 3 ? 0 : .22)) }; parts.push([g, c, m], [r, (v, j, o) => o.copy(dk), m]);
  } for (const q of [0, 2, 4]) parts.push([new THREE.SphereGeometry(.21, 9, 7), col('#7a4a2c'), at(1.1 + Math.cos(q) * .26, 3.98, Math.sin(q) * .26)]); return weld(parts);
});
const shrubGeo = (c, k = 0) => G('lks' + c + k, () => weld(fluff([[0, .5, 0, .62], [.42, .36, .14, .42], [-.44, .38, .1, .44], [.08, .72, -.1, .42]], c, [0, .1, 0], 0, 1.1, 8)));
const leafy = (p, geo, x, z, s) => { const g = grp(p, x, 0, z); g.scale.setScalar(s); add(g, geo, leafMat); return g };
// 나무. userData.leaf(잎 색, 꼭대기 색)으로 계절마다 잎 색을 바꾼다
function tree(p, x, z, s = 1, c = '#54c274') { const g = leafy(p, treeGeo(c, ''), x, z, s); g.userData.leaf = (c, top) => { g.children[0].geometry = treeGeo(c, top) }; return g }
function pine(p, x, z, s = 1) { const g = leafy(p, pineGeo(''), x, z, s); g.userData.leaf = (c, top) => { g.children[0].geometry = pineGeo(top) }; return g }
function palm(p, x, z, s = 1) { const g = leafy(p, palmGeo(), x, z, s); g.rotation.y = rnd(0, 6); return g }
function shrub(p, x, y, z, s = 1, c = '#4fbf6c') { return add(p, shrubGeo(c), leafMat, x, y, z, { s }) }
// 풀 한 포기
function tuft() { return G('lktuft', () => weld([[0, 0, .5, 0], [.1, .04, .4, -.45], [-.1, .02, .42, .45], [.02, -.08, .34, .1]].map(([x, z, h, r], i) => [new THREE.ConeGeometry(.055, h, 4), (v, i, o) => o.setRGB(...(v.y > .2 ? [1, 1, 1] : [.62, .72, .7])), at(x, h * .45, z, 1, 1, 1, [i === 3 ? -.4 : .1, 0, r])]))) }
// 꽃 한 송이: 색은 심을 때 하나씩 준다
function bloom() { return G('lkbloom', () => weld([...[0, 1, 2, 3, 4].map(i => [new THREE.SphereGeometry(.15, 5, 3), (v, j, o) => o.setScalar(.72 + .28 * smooth(.02, .2, Math.hypot(v.x, v.z))), at(Math.cos(i * 1.257) * .16, 0, Math.sin(i * 1.257) * .16, 1, .38, .85, [0, -i * 1.257, .3])]), [new THREE.SphereGeometry(.1, 6, 4), col('#ffd24a'), at(0, .06, 0)]])) }
// 꽃밭에 빽빽이 심는 꽃: 위에서 보는 다섯 꽃잎 한 송이. 많이 심으므로 한 송이에 삼각형 31개만 쓴다
function bedBloom() {
  return G('lkbed', () => { const P = [0, .06, 0, 0, .125, 0], N = [0, 1, 0, 0, 1, 0], K = [.86, .8, .82, 1, .8, .3], I = [], put = (r, y, a, k, u) => { P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(Math.cos(a) * (1 - u), u, Math.sin(a) * (1 - u)); K.push(...k) };
    for (let i = 0; i < 25; i++) { const t = i % 5; put([.27, .36, .36, .27, .15][t], [.07, .05, .05, .07, .02][t], (i / 5 | 0) * 1.2566 + [-.44, -.19, .19, .44, .628][t], t === 4 ? [.78, .72, .76] : [1, 1, 1], .85); I.push(0, 2 + (i + 1) % 25, 2 + i) }
    for (let i = 0; i < 6; i++) { put(.12, .072, i * 1.0472, [1, .7, .2], .7); I.push(1, 27 + (i + 1) % 6, 27 + i) }
    const g = new THREE.BufferGeometry(), f = (k, a) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); f('position', P); f('normal', N); f('color', K); g.setIndex(I); return g });
}
// 화산: 골이 진 비탈. 아래는 모래빛이고 위로 갈수록 짙은 흙색
function hillGeo() {
  return G('lkhill', () => { const g = new THREE.CylinderGeometry(2.4, 9.5, 11, 40, 8, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 11 + .5, a = Math.atan2(p.getZ(i), p.getX(i)), k = (1 + Math.sin(a * 7 + Math.sin(a * 3) * .8) * .07 * Math.sin(Math.min(1, y * 1.15) * Math.PI)) * (1 - Math.sin(y * Math.PI) * .09); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) } g.computeVertexNormals();
    const q = g.attributes.normal; for (let j = 0; j < 9; j++) { const a = j * 41, b = a + 40; q.setXYZ(b, q.getX(a), q.getY(a), q.getZ(a)) } // 이음매
    const lo = col('#dcb27c'), md = col('#cf9468'), hi = col('#a9694f'); return weld([[g, (v, i, o) => { const y = v.y / 11, r = Math.sin(Math.atan2(v.z, v.x) * 7); o.copy(lo).lerp(md, smooth(.04, .34, y + r * .03)).lerp(hi, smooth(.45, .95, y + r * .05)) }, at(0, 5.4, 0)], [new THREE.TorusGeometry(2.35, .38, 8, 30), col('#96583f'), at(0, 10.85, 0, 1, 1, 1, [Math.PI / 2, 0, 0])]]) });
}
// 잔디밭: [바탕색, 얼룩 색...]
function lawn(cs) {
  const t = canvasTex(512, 512, (c, w, h) => { c.fillStyle = cs[0]; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.fillStyle = pick(cs.slice(1)); c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(8, 34), rnd(5, 18), rnd(0, 3), 0, 7); c.fill() } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 7); return grassMat(t);
}
// 기와지붕의 기와: 한 줄씩 겹쳐 얹는다. w는 지붕 너비, h는 높이, d는 길이
function roofTiles(g, w, h, d, y, c) {
  const geo = G('lkr' + [w, h, d, c], () => { const a = w / 2 + .18, b = h + .15, L = Math.hypot(a, b), th = Math.atan2(b, a), n = 6, m = Math.max(4, Math.round(d / 1.05)), base = col(c), parts = [], box = new THREE.BoxGeometry(L / n * 1.16, .15, d / m * .965);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const t = (i + .5) / n, e = (Math.sin(i * 12.9 + j * 78.2 + s * 3) * 437.5 % 1 + 1) % 1, k = base.clone().multiplyScalar(.9 + e * .17).lerp(col('#fff3d6'), i / n * .1); parts.push([box, k, at(s * a * (1 - t), b * t - .04, -d / 2 + (j + .5) * d / m, 1, 1, 1, [0, 0, -s * (th - .09)]).multiply(at(0, .17, 0))]) }
    parts.push([new THREE.CylinderGeometry(.24, .24, d + .16, 10), base.clone().lerp(col('#fff3d6'), .22), at(0, b + .12, 0, 1, 1, 1, [Math.PI / 2, 0, 0])]); return weld(parts) });
  add(g, geo, stillMat, 0, y, 0);
}
/* 탈것을 움직이는 부분끼리만 남기고 합친다: 마흔 번 그리던 차가 열 번쯤이 된다 */
function bakeRide(o) { const l = [o.g, o.b || o.g.children[0], ...(o.wheels || []), ...(o.legs || []), ...(o.lamps || []), o.ladder, o.prop, o.head, o.jaw, o.mouth].filter(j => { let q = j; while (q && q !== o.g) q = q.parent; return !!q }); bake([...new Set(l)]); return o }
// 해를 그림자 한 칸씩만 옮겨서, 걸을 때 그림자 가장자리가 자글거리지 않게 한다
const lz = V3(), lx = V3(), ly = V3(), UP = V3(0, 1, 0);
function lightSnap(L) { const c = L.shadow.camera, u = (c.right - c.left) / L.shadow.mapSize.x; lz.copy(L.position).sub(L.target.position).normalize(); lx.crossVectors(UP, lz).normalize(); ly.crossVectors(lz, lx); for (const a of [lx, ly]) { const d = L.target.position.dot(a), e = Math.round(d / u) * u - d; L.position.addScaledVector(a, e); L.target.position.addScaledVector(a, e) } }
share({ LOOK, stillMat, leafMat, pave, grassMat, seaMat, weld, treeGeo, pineGeo, shrubGeo, fluff, trunkG: trunk, atM: at });
})();
