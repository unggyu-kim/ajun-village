// 진짜처럼 해 보는 놀이들이 함께 쓰는 것: 손가락이 어떻게 하는지 보여 주는 그림 설명, 아이 눈높이 화면, 알갱이와 물줄기
(() => {
share({ showHow, hideHow, eyeMini, sprayM, lensDrops, gauge, groundHit });
/* ---------- 그림 설명 ----------
   showHow(점들, 횟수): 커다란 손가락이 첫 점을 누르고 나머지 점으로 끌고 가는 모습을 보여 준다. 점이 하나면 꾹 누르는 모습.
   점은 놀이 안의 자리 [x, y, z]. 화면을 누르면 사라진다 */
const HAND = '<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M22 44V13q0-7 6.500-7T35 13v19q1-4 6-4t6 5q1-3 5.500-3t5.500 6v17q0 21-21 21-14 0-20-12L7 43q-3-6 2-8 5-2 8 3z" fill="#fff" stroke="#2f3550" stroke-width="3.500" stroke-linejoin="round"/></svg>';
let how = null;
function hideHow() { how?.remove(); how = null }
function showHow(pts, n = 3) {
  hideHow(); const r = gl.getBoundingClientRect(), v = new T.Vector3(), at = pts.map(p => { if (p.getBoundingClientRect) { const b = p.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] } v.set(...p).project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] });
  how = document.createElement('div'); how.id = 'how'; how.setAttribute('aria-hidden', 'true'); how.innerHTML = '<i></i>' + HAND; document.body.append(how);
  const tr = ([x, y], up) => `translate(${x}px,${y + (up ? 26 : 0)}px)`, f = [{ transform: tr(at[0], 1), opacity: 0, offset: 0 }, { transform: tr(at[0], 1), opacity: 1, offset: .12 }, { transform: tr(at[0]), opacity: 1, offset: .22 }];
  at.slice(1).forEach((p, i) => f.push({ transform: tr(p), opacity: 1, offset: .3 + .45 * (i + 1) / (at.length - 1) })); f.push({ transform: tr(at.at(-1)), opacity: 1, offset: .82 }, { transform: tr(at.at(-1), 1), opacity: 0, offset: 1 });
  how.animate(f, { duration: 2300, iterations: n, easing: 'ease-in-out', fill: 'both' }).onfinish = hideHow;
  how.firstChild.animate([{ scale: .2, opacity: 0 }, { scale: .2, opacity: 0, offset: .2 }, { scale: 1, opacity: .9, offset: .3 }, { scale: 1, opacity: .9, offset: .8 }, { scale: 1.5, opacity: 0 }], { duration: 2300, iterations: n });
}
addEventListener('pointerdown', () => { hideHow(); rest = 0 }, true);
/* 놀이가 m.how = () => 점들 을 두면, 시작할 때 한 번, 그리고 한참 가만히 있을 때마다 지금 할 일을 손가락이 보여 준다.
   점은 [x, y, z]나 화면의 단추. 보여 줄 것이 없을 때는 빈 값을 돌려준다 */
let rest = 0, last = null;
setInterval(() => { const m = MINI; if (m !== last) { if (last?.how) hideHow(); last = m; rest = 4.5 } if (!m?.how || document.hidden || pid !== null || pullOn()) return; if ((rest += .5) < 7 || how) return; const p = (m.how() || []).filter(Boolean); if (p.length) { rest = -2; showHow(p, 2) } }, 500);
// 아래 단추 가운데 하나: 골라야 할 때
const barBtn = (q = '') => $('minibar').hidden ? null : [...$('minibar').querySelectorAll('button' + q)].find(b => b.offsetWidth);
share({ barBtn });

/* ---------- 아이 눈높이 ----------
   마을 안에서 그대로 하는 놀이. 마을이 계속 움직이고, 카메라만 아이 눈으로 들어간다.
   m.eye = [보는 자리 x, y, z, 바라보는 곳 x, y, z, 보이는 너비(각도)]를 놀이가 바꾸면 카메라가 따라간다 */
function eyeMini(m, tune) {
  m.sc = V.sc; m.here = 1; m.light = lights.town; m.tune = tune; m.cam = () => m.eye; const go = m.step, end = m.stop; let pt = null;
  m.step = dt => {
    for (const f of V.steps) f(dt, now); V.arrow.visible = V.mark.visible = false; if (!pt) return go?.(dt);
    pt.t += dt; const a = pt.a - .5 + pt.t * .22, [x, z] = pt.at; m.eye = [x + Math.sin(a) * 5.4, 1.6, z + Math.cos(a) * 5.4, x, 1.5, z, 46]; kid.g.rotation.y = a + Math.sin(pt.t * 2) * .25; pt.tick?.(dt); if (pt.t > 4.4) { const q = pt; pt = null; kid.g.visible = false; kid.pose = 'stand'; q.then?.(); m.cut = 1 }
  };
  /* 축하: 화면이 밖으로 나와서 기뻐하는 아이를 보여 주고, 끝나면 then()으로 다시 논다.
     at 아이가 설 자리, a 아이가 보는 쪽(0이면 +z), stars는 한 번 들어왔을 때 처음 한 번만 준다 */
  m.party = ({ text, stars: n = 2, at, a = 0, then, tick }) => { hideHow(); gauge(); pt = { t: 0, at, a, then, tick }; scene().add(kid.g); kid.g.scale.setScalar(1); kid.g.position.set(at[0], 0, at[1]); kid.g.visible = true; kid.pose = 'cheer'; kid.feel('joy', 4); snd.yay(); const first = !m.paid; m.paid = 1; if (first) stars(n); talk(text + (first ? ` 별 ${['', '한', '두', '세', '네', '다섯'][n]} 개!` : '')); for (let i = 0; i < 4; i++) setTimeout(() => MINI === m && burst(V.sc, at[0] + rnd(-2.5, 2.5), rnd(2.5, 4), at[1] + rnd(-1, 1), undefined, 20, 5, 6), i * 600); m.cut = 1 };
  m.busy = () => !!pt; m.stop = () => { hideHow(); gauge(); kid.g.visible = true; kid.g.rotation.set(0, 0, 0); end?.() }; openMini(m);
}
// 손가락이 가리키는 땅의 자리. y는 그 땅의 높이
const flat = new T.Plane(new T.Vector3(0, 1, 0), 0), hitP = new T.Vector3();
function groundHit(y = 0) { ray.setFromCamera(ptr, cam); flat.constant = -y; return ray.ray.intersectPlane(flat, hitP) ? [hitP.x, hitP.z] : null }
// 놀이 속의 자리가 화면 어디에 보이는지: 화면 가운데가 0, 위아래 끝이 1과 -1. 손가락 자리는 fingerAt()
const onScreen = (x, y, z) => { hitP.set(x, y, z).project(cam); return [hitP.x * cam.aspect, hitP.y] }, fingerAt = () => [ptr.x * cam.aspect, ptr.y];

/* ---------- 물줄기: 물방울을 점으로 그려서 천 개가 넘어도 그리는 묶음은 하나 ----------
   자리마다 [x, z, 물방울 수, 퍼지는 너비]. s.h[i]가 물 높이. 매 장면 s.step(dt)를 부른다 */
function sprayM(par, list, [c1, c2] = ['#9edbff', '#ffffff']) {
  const n = list.reduce((a, l) => a + l[2], 0), g = new T.BufferGeometry(), at = new Float32Array(n * 3), q = new Float32Array(n * 4), k = list.length; let i = 0;
  list.forEach(([x, z, c, w], j) => { for (let e = 0; e < c; e++, i++) { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * w; at.set([x, 0, z], i * 3); q.set([j, Math.random(), Math.cos(a) * d, Math.sin(a) * d], i * 4) } });
  g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setAttribute('q', new T.BufferAttribute(q, 4)); const s = { h: list.map(() => 1), ph: list.map(() => Math.random()), wide: 1, big: 1 }, u = { big: { value: 1 }, h: { value: s.h }, ph: { value: s.ph }, px: { value: 600 }, wide: { value: 1 }, c1: { value: new T.Color(c1).convertLinearToSRGB() }, c2: { value: new T.Color(c2).convertLinearToSRGB() } };
  const mt = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `uniform float h[${k}];uniform float ph[${k}];uniform float px,wide,big;attribute vec4 q;varying float a;void main(){int j=int(q.x+.5);float H=h[j],t=fract(ph[j]+q.y),c=.82+.18*fract(q.y*37.);vec3 p=position;p.y+=.15+4.*H*c*t*(1.-t);p.xz+=q.zw*t*(.35+t)*(.5+H*.16)*wide;a=smoothstep(0.,.04,t)*smoothstep(1.,.9,t);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(90.,big*(.15+.13*t+H*.006)*px*projectionMatrix[1][1]/max(.3,gl_Position.w));}`,
    fragmentShader: `varying float a;uniform vec3 c1,c2;void main(){vec2 p=(gl_PointCoord-.5)*2.;float d=length(p);if(d>1.)discard;vec3 c=mix(c1,c2,smoothstep(.75,.1,length(p-vec2(-.2,-.25))));gl_FragColor=vec4(c,a*.8*smoothstep(1.,.55,d));\n#include <colorspace_fragment>\n}` });
  const m = s.m = new T.Points(g, mt); m.frustumCulled = false; m.raycast = () => { }; m.renderOrder = 4; const size = new T.Vector2(); m.onBeforeRender = r => { u.px.value = r.getDrawingBufferSize(size).y * .5; u.wide.value = s.wide; u.big.value = s.big; mt.uniformsNeedUpdate = true };
  s.step = dt => { for (let j = 0; j < k; j++) s.ph[j] = (s.ph[j] + dt / (.55 + Math.sqrt(Math.max(.1, s.h[j])) * .42)) % 1 }; par.add(m); return s;
}
// 눈앞에 물방울이 튄다
function lensDrops(n = 8) {
  const fx = $('fx'); if (!fx || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < n; i++) { const e = document.createElement('i'), s = rnd(18, 62); e.className = 'drop'; e.style.cssText = `left:${rnd(4, 96)}vw;top:${rnd(2, 72)}vh;width:${s}px;height:${s * rnd(1, 1.25)}px`; fx.append(e); e.animate([{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1, offset: .08 }, { opacity: 1, translate: '0 6px', offset: .5 }, { opacity: 0, translate: `0 ${rnd(60, 190)}px` }], { duration: rnd(1300, 2600), easing: 'ease-in', fill: 'both' }).onfinish = () => e.remove() }
}
/* ---------- 문질러서 다 해야 끝나는 놀이 ----------
   const help = rubHelp(m, { left: () => [[x, y, z], ...] 아직 남은 자리, part: () => 한 만큼(0~1), s: 반짝이 크기, c: 막대 색 }) 를 두고 매 장면 help(dt, 문지르는 차례인지).
   막대가 숫자 없이 차오르고, 반을 넘기거나 손이 헛돌면 남은 자리가 반짝인다.
   거의 다 했으면(RUBBED) 놀이가 나머지를 저절로 끝내 준다. 눈에 안 보이는 조금 때문에 끝나지 않는 일이 없게 한다 */
const RUBBED = .88; let glintT = null;
const glintTex = () => glintT ??= canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, '#fff6c0'); g.addColorStop(.3, '#ffd93bb0'); g.addColorStop(1, '#ffd93b00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.translate(64, 64); for (const [r, w, f] of [[60, 15, '#ffb01f'], [52, 10, '#ffffff']]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? w : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q) } c.closePath(); c.fill() } });
function rubHelp(m, o) {
  const L = []; let was = 0, last = -1, rest = 0;
  return (dt, on) => {
    if (!on) { if (was) { was = 0; last = -1; gauge(); for (const q of L) q.removeFromParent() } return } was = 1; const p = clamp(o.part(), 0, 1); rest = p > last + .001 ? 0 : rest + dt; last = p; gauge(p, o.c || '#ffc52e');
    const l = p > .5 || rest > 2.5 ? o.left().slice(0, 4) : [];
    for (let i = 0; i < 4; i++) { let q = L[i]; if (!l[i]) { q?.removeFromParent(); continue } if (!q) { q = L[i] = new T.Sprite(new T.SpriteMaterial({ map: glintTex(), depthTest: false, depthWrite: false })); q.renderOrder = 9; q.raycast = () => { } } if (!q.parent) m.sc.add(q); q.position.set(...l[i]); q.scale.setScalar((o.s || 1.1) * (.8 + Math.sin(now * 6 + i * 1.7) * .25)); q.material.rotation = Math.sin(now * 2 + i) * .35 }
  };
}
share({ rubHelp, RUBBED });
// 얼마나 찼는지 보여 주는 막대. 값을 안 주면 사라진다
share({ onScreen, fingerAt });
let gz = null;
function gauge(v, c = '#3fb4f5') { if (v == null) { gz?.remove(); gz = null; return } if (!gz) { gz = document.createElement('div'); gz.id = 'gauge'; gz.setAttribute('aria-hidden', 'true'); gz.innerHTML = '<b></b>'; document.body.append(gz) } gz.style.setProperty('--v', Math.round(clamp(v, 0, 1) * 100) + '%'); gz.style.setProperty('--c', c) }
})();
