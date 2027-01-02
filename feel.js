// 손맛: 누르고, 잡고, 성공할 때의 통통 튐, 반짝이, 효과음을 모든 놀이가 같은 수준으로 쓴다
/* 놀이는 전처럼 snd.tap(), snd.star(), snd.yay(), snd.no(), burst()만 불러도 된다. 나머지는 여기서 저절로 한다.
   - 단추: 누르면 통통 튄다. 소리를 내지 않는 단추면 "톡" 소리도 낸다
   - 3D: 손가락으로 누른 자리에 동그라미가 퍼지고, 그때 ray로 찾은 물건이 말랑하게 튄다
   - snd.star(): 하나 맞힘. 이어서 맞히면 소리가 한 음씩 올라가고, 누른 단추나 물건에서 별이 튀고, 아이가 웃는다
   - snd.yay(): 끝까지 해냄. 놀이 화면이면 색종이가 쏟아지고, 아이가 활짝 웃는다
   - snd.no(): 다시 해 보기. 누른 것이 도리도리하고, 아이가 갸우뚱한다
   - 끌어다 맞혀도 손가락이 있는 자리에서 별이 튀고, 들고 있던 것(grabFx)이 튀거나 도리도리한다. 누른 지 오래됐으면 아이 머리 위에서 튄다
   - 놀이 화면에 같이 있는 사람(makeKid)도 아이와 함께 기뻐한다. 놀이가 표정을 정해 둔 사람은 건드리지 않는다
   더 쓰고 싶을 때: jelly(물건 또는 단추, 세기), shakeIt(물건 또는 단추), grabFx(물건), dropFx(물건), sparkle(x, y), party() */
(() => {
share({ burst, stepBits, jelly, shakeIt, grabFx, dropFx, sparkle, party, tapRing, feelPre, feelPost, feelHit, speakStep, speakLv, starFly, sitFx });
const calm = matchMedia('(prefers-reduced-motion:reduce)'), TAU = Math.PI * 2;

/* ---------- 3D 반짝이: 장면마다 점 한 덩어리로 그려서, 아무리 많이 터져도 그리는 묶음은 하나 ---------- */
const bits = []; // 놀이가 직접 만든 물방울이나 구름. 전처럼 { v, life, g }를 붙여 넣으면 움직여 준다
const MAX = 420, CLOUDS = new Map(), SHAPES = { dot: 0, star: 1, paper: 2, heart: 3, twinkle: 4 };
const cloudMat = new T.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { px: { value: 600 } },
  vertexShader: 'attribute vec3 tint;attribute vec4 look;uniform float px;varying vec3 c;varying vec3 l;void main(){c=tint;l=look.yzw;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=look.x*px*projectionMatrix[1][1]/max(.1,gl_Position.w);}',
  fragmentShader: `varying vec3 c;varying vec3 l;
float star(vec2 p,float n,float k){float a=atan(p.x,p.y),s=6.28318/n;a=mod(a+s*.5,s)-s*.5;vec2 q=length(p)*vec2(cos(a),abs(sin(a)));vec2 t=vec2(.94,0.),u=k*vec2(cos(s*.5),sin(s*.5)),d=u-t;return ((q.y-t.y)*d.x-(q.x-t.x)*d.y)/length(d);}
void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;float s=sin(l.x),o=cos(l.x);p=mat2(o,-s,s,o)*p;float d;vec3 q=c;
if(l.y<.5){d=.8-length(p);q=mix(q,vec3(1.),.55*smoothstep(.34,.1,length(p-vec2(-.25,.3))));}
else if(l.y<1.5){d=star(p,5.,.5);q=mix(q,vec3(1.),.3*smoothstep(.5,0.,length(p)));}
else if(l.y<2.5){p.x/=.3+.7*abs(cos(l.x*2.3));d=min(.5-abs(p.x),.72-abs(p.y));}
else if(l.y<3.5){p=p*1.5+vec2(0.,.12);float h=dot(p,p)-1.;d=(p.x*p.x*p.y*p.y*p.y-h*h*h)*1.4;q=mix(q,vec3(1.),.35*smoothstep(.45,.1,length(p-vec2(-.4,.45))));}
else{d=star(p,4.,.24);q=mix(q,vec3(1.),.5);}
float a=smoothstep(0.,.09,d)*l.z;if(a<.02)discard;gl_FragColor=vec4(q,a);
#include <colorspace_fragment>
}` });
function cloudOf(sc) {
  let c = CLOUDS.get(sc); if (c) return c; const g = new T.BufferGeometry(), at = (n, k) => { const a = new T.BufferAttribute(new Float32Array(MAX * k), k); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a };
  c = { sc, l: [], pos: at('position', 3), tint: at('tint', 3), look: at('look', 4) }; const m = c.m = new T.Points(g, cloudMat); m.frustumCulled = false; m.raycast = () => { }; m.renderOrder = 5;
  m.onBeforeRender = r => { cloudMat.uniforms.px.value = r.getDrawingBufferSize(V2).y * .5; cloudMat.uniformsNeedUpdate = true }; CLOUDS.set(sc, c); return c;
}
const V2 = new T.Vector2(), tints = {}, tintOf = c => tints[c] ??= new T.Color(c), GOLD = /^#ff(d9|e2|c5|e9|f3|b0|c2)/i, PINK = /^#ff(5a8|9cc|86b)/i;
// 색을 보고 모양을 고른다: 여러 색이면 색종이와 별, 노란색이면 별, 분홍색이면 하트, 물과 흙과 거품은 동그라미
const shapeOf = (c, mix, gold, pink) => pink ? (Math.random() < .7 ? 3 : 0) : gold ? (Math.random() < .6 ? 1 : 4) : mix ? pick([1, 2, 2, 0, 4]) : 0;
let bursts = 0, burstAt = -9e9;
function burst(sc, x, y, z, cols = ['#ff5a48', '#ffd93b', '#58a6ff', '#5ccf76', '#ff9cc6'], n = 22, up = 6, g = 11) {
  bursts++; burstAt = performance.now(); const c = cloudOf(sc), mix = new Set(cols).size > 3, pink = PINK.test(cols[0]), gold = !mix && cols.some(q => GOLD.test(q)) && !cols.includes('#8a5a3a'); n = Math.round(n * 1.25);
  for (let i = 0; i < n; i++) { const col = pick(cols), a = rnd(0, TAU), v = rnd(.4, 3.4); c.l.push({ x, y, z, vx: Math.sin(a) * v, vy: rnd(up * .45, up), vz: Math.cos(a) * v, g, life: rnd(.8, 1.5), t: 0, s: rnd(.2, .42), c: tintOf(col), k: shapeOf(col, mix, gold, pink) }); const b = c.l.at(-1), h = b.k === 3; b.r = h ? rnd(-.4, .4) : rnd(0, TAU); b.w = h ? rnd(-.6, .6) : rnd(-7, 7) }
  if (c.l.length > MAX) c.l.splice(0, c.l.length - MAX); if (c.m.parent !== sc) sc.add(c.m);
}
function stepBits(dt) {
  for (let i = bits.length; i--;) { const b = bits[i]; b.life -= dt; b.v.y -= b.g * dt; b.position.addScaledVector(b.v, dt); b.scale.setScalar(clamp(b.life * 2, .01, 1.3)); if (b.life <= 0) { b.parent?.remove(b); bits.splice(i, 1) } }
  for (const c of CLOUDS.values()) {
    const l = c.l; let n = 0;
    for (const b of l) {
      if ((b.t += dt) > b.life) continue; b.vy -= b.g * dt; const q = b.k === 2 ? 1 - dt * 1.6 : 1; b.vx *= q; b.vz *= q; if (b.k === 2 && b.vy < -2.2) b.vy = -2.2; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.w * dt;
      const left = b.life - b.t, s = b.s * Math.min(1, .35 + b.t * 9) * clamp(left * 3, .1, 1) * (b.k === 4 ? .75 + .5 * Math.abs(Math.sin(b.t * 9 + b.w)) : 1); l[n] = b; c.pos.setXYZ(n, b.x, b.y, b.z); c.tint.setXYZ(n, b.c.r, b.c.g, b.c.b); c.look.setXYZW(n, s * (b.k ? 1.7 : 1.1), b.r, b.k, clamp(left * 4, 0, 1)); n++;
    } l.length = n; c.m.geometry.setDrawRange(0, n); if (!n) { c.m.parent?.remove(c.m); c.m.geometry.dispose(); CLOUDS.delete(c.sc); continue } c.pos.needsUpdate = c.tint.needsUpdate = c.look.needsUpdate = true;
  }
}

/* ---------- 말랑하게 튀기 ---------- */
/* 놀이가 스스로 크기를 바꾸는 물건이어도 되도록, 한 장면을 시작할 때 원래 크기로 돌려놓고(feelPre) 그리기 바로 전에만 바꾼다(feelPost) */
const wob = new Map(), box = new T.Box3(), dim = new T.Vector3();
const bouncy = t => Math.exp(-6.5 * t) * Math.cos(19 * t), isEl = o => o instanceof Element;
const sizeOf = o => { box.setFromObject(o).getSize(dim); return Math.max(.3, dim.x, dim.y, dim.z) };
function jelly(o, amt = 1) {
  if (!o) return; if (isEl(o)) { if (!calm.matches) { const w = o.getBoundingClientRect().width, k = (w > innerWidth * .4 ? .018 : .1) * amt; o.animate([{ scale: 1 - k }, { scale: 1 + k * .8, offset: .4 }, { scale: 1 - k * .25, offset: .7 }, { scale: 1 }], { duration: 300, easing: 'ease-out' }) } return }
  if (!o.isObject3D || o.isScene) return; const w = wob.get(o) || {}; w.t = 0; w.a = clamp(.2 / Math.sqrt(sizeOf(o)), .03, .2) * amt; wob.set(o, w);
}
function shakeIt(o) {
  if (!o) return; if (isEl(o)) { if (!calm.matches && !o.classList.contains('nono')) o.animate([{ translate: '0' }, { translate: '-9px', offset: .2 }, { translate: '8px', offset: .45 }, { translate: '-5px', offset: .7 }, { translate: '0' }], { duration: 340 }); return }
  if (!o.isObject3D || o.isScene) return; const w = wob.get(o) || { t: 9, a: 0 }; w.q = 0; w.b = clamp(.3 / sizeOf(o), .03, .16); wob.set(o, w);
}
function feelPre() { for (const [o, w] of wob) { if (w.last && o.scale.equals(w.last)) o.scale.copy(w.base); if (w.z != null && o.rotation.z === w.z) o.rotation.z = w.z0; w.last = w.z = null } }
function feelPost(dt) {
  for (const [o, w] of wob) {
    w.t += dt; if (w.q != null && (w.q += dt) > .45) w.q = null; if (w.t > .7 && w.q == null || !o.parent) { wob.delete(o); continue }
    if (w.t < .7) { const k = bouncy(w.t) * w.a; (w.base ??= new T.Vector3()).copy(o.scale); o.scale.set(w.base.x * (1 + k * .6), w.base.y * (1 - k), w.base.z * (1 + k * .6)); w.last = (w.keep ??= new T.Vector3()).copy(o.scale) }
    if (w.q != null) { w.z0 = o.rotation.z; o.rotation.z += Math.sin(w.q * 28) * w.b * (1 - w.q / .45); w.z = o.rotation.z }
  }
}
// 잡기와 놓기: 집을 때 "뽁" 하고 올라오고, 놓을 때 "툭" 하고 눌린다
function grabFx(o) { TAP.hold = o; tone(340, 760, 0, .1, 'sine', .15); noise(0, .03, 2600, .05); jelly(o, -.8); buzz(8) }
function dropFx(o) { TAP.hold = o; tone(210, 120, 0, .12, 'sine', .22); noise(0, .05, 700, .12); jelly(o, 1.2); buzz(10) }
// 앉기: 폭신한 것은 "폭" 하고 깊이, 딱딱한 것은 "톡" 하고 살짝 눌린다
function sitFx(o, soft) { soft ? (noise(0, .2, 420, .2, 180), tone(230, 110, 0, .2, 'sine', .22), tone(330, 430, .16, .14, 'sine', .07)) : (tone(250, 170, 0, .1, 'sine', .2), noise(0, .05, 800, .12)); jelly(o, soft ? 2.2 : 1.1); kid.bounce(soft ? .2 : .1); kid.feel('joy', 2.4); buzz(10) }
const buzz = p => { if (soundOn) try { navigator.vibrate?.(p) } catch { } }; // 안드로이드에서만 살짝 떨린다

/* ---------- 화면 위의 반짝이 ---------- */
const fx = document.createElement('div'); fx.id = 'fx'; fx.setAttribute('aria-hidden', 'true'); document.body.append(fx);
const COLS = ['#ff5a48', '#ffc52e', '#58a6ff', '#5ccf76', '#ff86b5', '#b98af0'];
function piece(cls, x, y, s, c, frames, o) { if (calm.matches || document.hidden || fx.childElementCount > 110) return; const e = document.createElement('i'); e.className = cls; e.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${cls === 'pp' ? s * .62 : s}px;--c:${c}`; fx.append(e); const a = e.animate(frames, { fill: 'both', ...o }); a.onfinish = a.oncancel = () => e.remove() }
function sparkle(x, y, n = 9, far = 1) {
  const k = Math.min(innerWidth, innerHeight) * .15 * far; for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.3, .3), d = k * rnd(.6, 1.15), dx = Math.cos(a) * d, dy = Math.sin(a) * d, r = rnd(-120, 120); piece(i % 3 ? 'st' : 'dt', x, y, rnd(13, 27), i % 3 ? pick(['#ffc52e', '#ffe27a', '#fff']) : pick(COLS), [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.1) rotate(${r}deg)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${dx * 1.15}px),calc(-50% + ${dy * 1.15 + k * .35}px)) scale(.2) rotate(${r * 1.5}deg)`, opacity: 0 }], { duration: rnd(480, 720), easing: 'cubic-bezier(.15,.7,.4,1)' }) }
}
function tapRing(x, y) { piece('rg', x, y, 74, '#fff', [{ transform: 'translate(-50%,-50%) scale(.25)', opacity: .95 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 340, easing: 'ease-out' }) }
let partyAt = -9e9;
function party() { // 양쪽에서 색종이가 솟아 화면 가득 떨어진다
  const t = performance.now(); if (t - partyAt < 1600) return; partyAt = t; const W = innerWidth, H1 = innerHeight;
  for (let i = 0; i < 46; i++) { const l = i % 2, x = l ? -10 : W + 10, dx = (l ? 1 : -1) * rnd(.08, .62) * W, top = -rnd(.5, .98) * H1, r = rnd(300, 1000) * (l ? 1 : -1), s = i % 4; piece(s === 3 ? 'st' : s === 2 ? 'dt' : 'pp', x, H1 * .82, s === 3 ? rnd(20, 34) : rnd(11, 19), pick(COLS), [{ transform: 'translate(0,0) rotate(0) rotateX(0)', easing: 'cubic-bezier(.1,.75,.45,1)' }, { transform: `translate(${dx}px,${top}px) rotate(${r * .4}deg) rotateX(${r * .5}deg)`, offset: .36, easing: 'cubic-bezier(.45,.1,.8,.7)' }, { transform: `translate(${dx * 1.25}px,${H1 * .3}px) rotate(${r}deg) rotateX(${r * 1.6}deg)` }], { duration: rnd(1900, 2900), delay: rnd(0, 260) }) }
}

// 번 별이 별 상자로 날아간다. 별 상자가 안 보이는 놀이 화면에서는 "별 +3"이 떠오른다
function starFly(n) {
  if (n <= 0 || calm.matches) return; const r = $('starbox').getBoundingClientRect(), [x, y] = fresh(1500) ? [TAP.x, TAP.y] : [innerWidth / 2, innerHeight * .45];
  if (r.width && started && !document.body.classList.contains('cover') && (mode === 'town' || mode === 'home')) { const X = r.left + 30, Y = r.top + r.height / 2; for (let i = 0; i < Math.min(n, 6); i++) piece('st', x, y, 30, '#ffc52e', [{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(calc(-50% + ${rnd(-60, 60)}px),calc(-50% - ${rnd(30, 80)}px)) scale(1.3)`, offset: .35, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(calc(-50% + ${X - x}px),calc(-50% + ${Y - y}px)) scale(.7) rotate(300deg)` }], { duration: 720, delay: i * 80 }) }
  else { const e = document.createElement('b'); e.className = 'plus'; e.innerHTML = `${ico('star')}+${n}`; fx.append(e); const a = e.animate([{ transform: 'translate(-50%,30px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.15)', opacity: 1, offset: .18 }, { transform: 'translate(-50%,0) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-36px) scale(.9)', opacity: 0 }], { duration: 1500, easing: 'ease-out' }); a.onfinish = a.oncancel = () => e.remove() }
}

/* ---------- 누르기: 어떤 놀이든 저절로 ---------- */
const TAP = { t: -9e9, x: 0, y: 0, el: null, hit: null, hold: null, used: 0, id: null, far: 0, mt: -9e9, mx: 0, my: 0, x0: 0, y0: 0 }, fresh = (ms = 900) => performance.now() - TAP.t < ms;
addEventListener('pointerdown', e => {
  const el = e.target.closest?.('button'); Object.assign(TAP, { t: performance.now(), x: e.clientX, y: e.clientY, el, hit: null, hold: null, used: 0, id: e.pointerId, far: 0, x0: e.clientX, y0: e.clientY }); if (el) { const r = el.getBoundingClientRect(); TAP.x = r.left + r.width / 2; TAP.y = r.top + r.height / 2 }
  if (e.target.id === 'gl' && typeof mode !== 'undefined' && (mode === 'mini' || mode === 'bus')) tapRing(e.clientX, e.clientY);
}, { capture: true, passive: true });
// 끌기: 누른 곳에서 멀어지면 그때부터는 손가락이 있는 자리를 따라간다
const drift = e => { if (e.pointerId !== TAP.id) return; if (!TAP.far && Math.hypot(e.clientX - TAP.x0, e.clientY - TAP.y0) > 22) TAP.far = 1; TAP.mx = e.clientX; TAP.my = e.clientY; TAP.mt = performance.now(); if (e.type !== 'pointermove') TAP.id = null };
for (const t of ['pointermove', 'pointerup', 'pointercancel']) addEventListener(t, drift, { capture: true, passive: true });
const dragged = () => TAP.far && (TAP.id !== null || performance.now() - TAP.mt < 900) && !JOY.on;
addEventListener('click', e => { const b = e.target.closest?.('button'); if (!b || b.disabled) return; if (b.id !== 'chat') jelly(b); if (performance.now() - sndAt > 260) snd.tap() });
// 손가락으로 누르는 동안 ray로 찾은 물건(main.js의 ray가 알려 준다)
function feelHit(o) { if (!o || !fresh(60) || TAP.el || TAP.hit || (mode !== 'mini' && mode !== 'bus')) return; if (o.userData.still3) return; TAP.hit = o; jelly(o, .8); const t = TAP.t; setTimeout(() => { if (TAP.t === t && sndAt < t) tone(480, 620, 0, .06, 'sine', .08) }, 70) } // 놀이가 아무 소리도 내지 않으면 작게 "톡"

/* ---------- 말하는 입 ---------- */
// 목소리가 안 나올 때(소리를 껐거나 강아지가 말할 때)는 글자가 나오는 동안 입을 움직인다
function speakLv() { const v = sayLv(); return v || (!saying.length && CHAT.on && CHAT.n < CHAT.s.length ? .5 + Math.sin(CHAT.t * 17) * .45 : 0) }
function speakStep() { // 대화창이 떠 있으면 그 사람이, 아니면 아이가 말한다. 마주 선 둘은 서로를 본다
  const v = speakLv(), m = CHAT.on ? CHAT.m?.() : mode === 'mini' ? MINI?.says?.() || kid : kid; if (!m) return; if (v > .02) m.lip?.(v);
  if (CHAT.on && m !== kid && m.g && !P.ride && m.g.parent === scene() && kid.g.parent === scene()) { const a = m.g.position, b = kid.g.position; if (Math.hypot(a.x - b.x, a.z - b.z) < 8) { kid.look([a.x, a.z]); m.look?.([b.x, b.z]) } }
}

/* ---------- 소리 ---------- */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19]; let combo = 0, comboT = -9e9, goodT = -9e9;
Object.assign(snd, {
  tap() { const k = rnd(.95, 1.07); tone(470 * k, 840 * k, 0, .085, 'sine', .17); noise(0, .025, 2600, .06) },
  star() { // 3.5초 안에 이어서 맞히면 한 음씩 올라간다
    const t = performance.now(); if (t - comboT > 60) { combo = t - comboT < 3500 ? Math.min(combo + 1, PENTA.length - 1) : 0; comboT = t } const k = 2 ** (PENTA[combo] / 12);
    [784, 1047, 1568].forEach((f, i) => { tone(f * k, f * k, i * .055, .24, 'triangle', .13); tone(f * k * 2, f * k * 2, i * .055, .12, 'sine', .035) }); if (combo > 2) tone(3136, 4186, .17, .16, 'sine', .03); good();
  },
  yay() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, f, i * .09, .34, 'triangle', .15); tone(f / 2, f / 2, i * .09, .2, 'sine', .07) }); for (const f of [1047, 1319, 1568]) tone(f, f, .46, .75, 'triangle', .08); [2637, 3136, 3951, 4699].forEach((f, i) => tone(f, f, .5 + i * .07, .2, 'sine', .035)); noise(.02, .5, 2500, .05, 7000); great() },
  no() { tone(310, 190, 0, .15, 'sine', .16); tone(200, 255, .13, .2, 'sine', .14); oops() },
  pop() { tone(380, 900, 0, .08, 'sine', .15) }, boing() { tone(170, 460, 0, .12, 'triangle', .16); tone(430, 250, .11, .2, 'triangle', .1) }, whoosh() { noise(0, .28, 500, .14, 2600) }
});
{ const roar = snd.roar; snd.roar = () => { roar(); kid?.feel?.('wow', .9) } } // 으르렁 소리에는 아이도 놀란다
const later = f => queueMicrotask(() => { try { f() } catch (e) { console.error(e) } });
const GLAD = ['nod', 'clap', 'hop', 'clap'], open1 = () => mode === 'mini' || (!document.body.classList.contains('cover') && $('panel').hidden), idle1 = () => !P.ride && P.tx === null && !busy;
function good() {
  const t = performance.now(), b0 = bursts; if (t - goodT < 120) return; goodT = t; buzz(12);
  later(() => {
    kid?.feel?.('joy', 1.5); if (['stand', 'wave'].includes(kid?.pose) && (mode === 'mini' || idle1())) kid.act(GLAD[combo % 4]); mates(1.6, 'clap', .5); const dry = bursts === b0 && t - burstAt > 90, { el, hit, hold } = TAP;
    if (dragged() && mode !== 'town') { if (hold) jelly(hold, 1.3); if (dry) sparkle(TAP.mx, TAP.my, 8, .8); return }
    if (!fresh()) { if (dry) above(['#ffd93b', '#fff3b8', '#fff'], 9); return }
    if (el) { if (!TAP.used++) sparkle(TAP.x, TAP.y); if (el.isConnected) jelly(el, 1.4) } else { if (hit) jelly(hit, 1.5); if (dry && !TAP.used++ && mode !== 'town') sparkle(TAP.x, TAP.y, 8, .8) }
  });
}
// 아이 머리 위에서 반짝인다. 아이가 그 장면에 없거나 다른 화면이 덮고 있으면 하지 않는다
const head = new T.Vector3();
function above(cols, n, up = 4) { if (!kid || !open1()) return; let o = kid.g; for (let q = o; q; q = q.parent) { if (!q.visible) return; o = q } if (o !== scene()) return; kid.head.getWorldPosition(head); burst(o, head.x, head.y + .5, head.z + .3, cols, n, up) }
// 놀이 화면에 같이 있는 사람들. 자고 있거나 놀이가 표정을 정해 둔 사람은 그대로 둔다
function mates(sec, act, odds = 1) { if (mode !== 'mini' || !MINI) return; MINI.sc.traverseVisible(o => { const k = o.man; if (!k || k === kid || k.pose === 'sleep' || k.moody()) return; k.feel('joy', sec); if (Math.random() < odds) k.act(act || pick(['clap', 'hop'])) }) }
function great() { const b0 = bursts, t = performance.now(); buzz([18, 50, 30]); later(() => { kid?.feel?.('joy', 3.2); around(); mates(3.2); if (bursts === b0 && t - burstAt > 90 && mode !== 'mini') above(undefined, 20, 5); if (mode === 'mini' || document.body.classList.contains('cover') || !$('panel').hidden) party() }) }
// 해내면 옆에 있는 사람도 같이 기뻐한다
function around() { for (const k in FR) { const f = FR[k]; if (f.k?.g.visible && f.k.g.parent === kid.g.parent && Math.hypot(f.px - P.x, f.pz - P.z) < 7) { f.k.feel('joy', 3); f.k.act(pick(['clap', 'hop'])) } } }
function oops() { later(() => { kid?.feel?.('hmm', 1.3); kid?.act?.('tilt'); if (dragged()) { if (mode !== 'town') shakeIt(TAP.hold) } else if (fresh()) shakeIt(TAP.el || TAP.hit) }) }
/* 필요한 것 말풍선: 부탁하는 캐릭터 머리 위에 그림과 개수를 띄운다(인어 루루 seatown.js, 쿠키 반장 candy.js). 손가락은 막지 않는다
   set(열쇠, 안의 글, 노란 테두리인지, 통통 튈지): 열쇠가 바뀔 때만 다시 그린다. at(물체, 높이): 장면마다 불러 머리 위를 따라가게 한다. 물체가 없으면 숨는다 */
function wantBub(id) {
  const e = document.createElement('div'), v = new T.Vector3(); let key = null; e.id = id; e.className = 'wantb'; e.hidden = true; document.body.append(e);
  return { set(k, html, have, pop) { if (k === key) return; key = k; e.innerHTML = `<div>${html()}</div>`; e.classList.toggle('have', !!have); if (pop) e.firstChild.classList.add('pop') }, off() { e.remove() }, at(o, y) {
    let off = !o; const W0 = gl.clientWidth; let x = 0; if (o) { o.localToWorld(v.set(0, y, 0)).project(cam); x = (v.x + 1) / 2 * W0; off = v.z > 1 || x < -20 || x > W0 + 20 || v.y < -1 || v.y > 1.15 } if (e.hidden !== off) e.hidden = off; if (off) return;
    const w = e.offsetWidth / 2 + 8, h = e.offsetHeight + 14, X = clamp(x, w, Math.max(w, W0 - w)); e.style.setProperty('--tx', clamp(x - X, 30 - w, w - 30).toFixed(1) + 'px'); e.style.transform = `translate(${X.toFixed(1)}px,${Math.max(h, (1 - v.y) / 2 * gl.clientHeight).toFixed(1)}px) translate(-50%,-100%)`;
  } };
}
share({ bits, wantBub });
})();
