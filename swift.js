// 느린 기기에서도 부드럽게: 마을에서 화면 밖 물건을 통째로 건너뛰고, 정말 느린 기기에서만 그림자와 선명도를 조금씩 낮춘다
/* three.js는 안 보이는 물건도 하나하나 자리를 계산하고 화면 안인지 본다. 마을에는 그런 조각이 3000개쯤이라 오래된 폰에서는 그것만으로도 버겁다.
   그래서 집, 나무, 자동차 같은 묶음 하나를 공 하나로 보고, 공과 그 그림자가 모두 화면 밖이면 그리는 동안만 숨긴다. visible은 그리고 나서 바로 되돌리므로 다른 파일은 신경 쓸 것이 없다.
   늘 그려야 하는 것은 물건에 frustumCulled = false를 준다(비, 눈, 발자국처럼) */
(() => {
share({ swiftDraw, swiftSee, swiftNow });
const fr = new T.Frustum(), pm = new T.Matrix4(), v = new T.Vector3(), m4 = new T.Matrix4(), ball1 = new T.Sphere(), box = new T.Box3(), b1 = new T.Box3(), off = [], INF = 1e9;
let skip = false, tick = 0, cur = 0, seen = 0, sceneWas = null;
// 그리는 동안에는 숨긴 묶음 안쪽의 자리 계산도 건너뛴다. 다시 보이면 three.js가 그 장면에서 모두 새로 계산한다
{ const up = T.Object3D.prototype.updateMatrixWorld; T.Object3D.prototype.updateMatrixWorld = function (f) { if (skip && !this.visible) return; up.call(this, f) } }

/* 묶음을 감싸는 공(묶음 자기 자리 기준). 안에서 조금 움직이거나 커져도 괜찮게 넉넉히 잡고, 차례로 돌아가며 다시 잰다 */
function measure(o) {
  let all = false; box.makeEmpty(); o.updateMatrixWorld(true); // 아직 한 번도 그리지 않은 것도 자리는 맞게 해 둔다
  const walk = (q, m) => { if (q.isLight || q.isMesh && !q.frustumCulled || q.isPoints || q.isLine || q.isSprite) { all = true; return } if (q.isMesh) { if (q.isInstancedMesh) { q.boundingBox || q.computeBoundingBox(); b1.copy(q.boundingBox) } else { const g = q.geometry; g.boundingBox || g.computeBoundingBox(); b1.copy(g.boundingBox) } if (!b1.isEmpty()) box.union(b1.applyMatrix4(m)) } for (const c of q.children) { walk(c, m4.clone().multiplyMatrices(m, c.matrix)); if (all) return } };
  walk(o, new T.Matrix4()); const f = o.userData.sw ??= {}, x0 = f.x, y0 = f.y, z0 = f.z, r0 = f.r; f.n = o.children.length; f.in = !!f.mv; if (all) { f.r = INF; f.in = !o.isMesh && o.children.length > 3; return f }
  if (box.isEmpty()) { f.r = 0; f.x = f.y = f.z = 0; f.e = 1; return f } f.e = 0; box.getBoundingSphere(ball1); f.x = ball1.center.x; f.y = ball1.center.y; f.z = ball1.center.z; f.r = ball1.radius * 1.1 + 1.5; if (f.r > 26 && o.children.length > 3 && !o.isMesh) f.in = true; // 마을 하나처럼 큰 묶음은 안쪽을 따로 본다
  if (r0 > 0 && r0 < INF && !o.isMesh && o.children.length && Math.hypot(f.x - x0, f.y - y0, f.z - z0) + Math.abs(f.r - r0) > .8) f.mv = f.in = true; return f; // 안에서 돌아다니는 것이 있는 묶음(기차, 놀이기구)도 안쪽을 따로 본다
}
const L = { x: 0, z: 0, r: 1 }; // 그림자가 눕는 쪽(높이 1마다 옮겨 가는 거리)과 늘어나는 정도
function cull(o, top) {
  const l = o.children; for (let i = 0; i < l.length; i++) {
    const q = l[i]; if (!q.visible || q.isLight) continue; let f = q.userData.sw; if (!f || f.n !== q.children.length || (++seen >= cur && seen < cur + 4)) f = measure(q);
    if (f.in) { q.updateWorldMatrix(false, false); cull(q, false); continue } if (f.r === INF || f.e) continue;
    const s = q.scale; v.set(f.x * s.x, f.y * s.y, f.z * s.z).applyQuaternion(q.quaternion).add(q.position); let r = f.r * Math.max(s.x, s.y, s.z); if (!top) v.applyMatrix4(o.matrixWorld);
    const h = Math.max(0, v.y) / 2; ball1.center.set(v.x - L.x * h, v.y - h, v.z - L.z * h); ball1.radius = (r + h) * L.r; // 물건과 땅에 떨어진 그림자를 함께 덮는 공
    if (r === r && v.x === v.x && v.z === v.z && !fr.intersectsSphere(ball1)) { q.visible = false; off.push(q) }
  }
}
function swiftDraw(sc, c) {
  tick++; const town = sc === V.sc, sh = R.shadowMap; if (sc !== sceneWas || LV.i === 0) sh.autoUpdate = true; else { sh.autoUpdate = false; if (tick & 1) sh.needsUpdate = true } sceneWas = sc;
  if (!town) return R.render(sc, c);
  const d = lights.town.off; L.x = d[0] / d[1]; L.z = d[2] / d[1]; L.r = Math.hypot(L.x, 1, L.z); c.updateMatrixWorld(); fr.setFromProjectionMatrix(pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse));
  cur = cur > seen ? 1 : cur + 4; seen = 0; try { cull(sc, true); skip = true; R.render(sc, c) } finally { skip = false; for (const q of off) q.visible = true; off.length = 0 }
}
// 누르기 전에: 화면 밖에 있던 것들의 자리도 지금 자리로
function swiftSee() { if (mode === 'town') V.sc.updateMatrixWorld() }

/* ---------- 정말 느린 기기 ----------
   초당 42장면이 안 되는 때가 이어지면 한 칸씩 낮춘다. 그림자는 두 장면에 한 번만 새로 그리고, 선명도(실제로 칠하는 점의 수)를 줄인다. 모양과 색은 그대로다.
   끝까지 낮춰도 빨라지지 않으면(배터리 절약 모드처럼 기기가 일부러 30장면으로 묶은 때) 선명도를 되돌린다. 맞는 칸은 이 기기에 적어 두어 다음에는 처음부터 부드럽다. 날이 바뀌면 한 칸 올려서 다시 본다 */
const STEP = [1.75, 1.4, 1.15, 1], day = () => new Date().toDateString(), was = raw('swift'), LV = { i: was ? Math.max(0, was.i - (was.d !== day() && 1)) : 0, slow: 0, f0: 0, done: false }; if (was?.flat) was.d === day() ? LV.flat = LV.done = true : LV.i = 0;
const ratio = () => Math.min(devicePixelRatio || 1, LV.flat ? STEP[0] : STEP[LV.i]), put = () => { if (R.getPixelRatio() !== ratio()) R.setPixelRatio(ratio()) };
let n = 0, sum = 0, w0 = 0;
function swiftNow(ms) { // 장면마다 걸린 시간(ms). 화면에 쓸 선명도를 돌려준다
  if (!started || document.hidden || ms > 400 || ms <= 0 || busy || $('wipe').classList.contains('on')) { n = sum = 0; w0 = now + 1; return ratio() } if (LV.done || now < w0) return ratio();
  n++; sum += ms; if (sum < 1500) return ratio(); const fps = 1000 * n / sum; n = sum = 0; if (fps >= 42) { LV.slow = 0; return ratio() } if (++LV.slow < 2) return ratio(); LV.slow = 0; LV.f0 ||= fps;
  if (LV.i < STEP.length - 1) { LV.i++; w0 = now + .5 } else { LV.done = true; if (fps < LV.f0 * 1.12) LV.flat = true } rawSave('swift', { i: LV.i, d: day(), ...(LV.flat && { flat: 1 }) }); put(); return ratio();
}
share({ SWIFT: LV });
})();
