// 아준이네 마을의 길과 쉼터: 걷는 길, 꽃밭, 나무, 벤치를 한곳에서 정한다. 건물 자리는 village.js, play.js, hero.js에 있다
(() => {
/* 마을 모양: 분수 광장 양옆에 별가게와 공작소, 광장 북쪽 길가에 우리 집, 게시판, 마트, 소방서, 병원,
   그 뒷길에 대장간, 박물관, 작은 쉼터. 남쪽에는 놀이터, 꽃 쉼터, 유치원이 나란히 있고 그 아래에 텃밭과 바다로 가는 길.
   카메라가 남쪽에서 보므로 나무는 길의 북쪽에만 세운다. 꽃밭은 낮아서 부딪히지 않는다 */
const SQ = {
  // 놀이터를 통째로 옮길 때는 여기만 고친다(미끄럼틀과 그네의 가운데)
  yard: [-11, 31],
  paths: [[-14, -19.1, 4, 4.5], [9, -19.1, 4, 4.5], [-7, -27.3, 4, 17], [17.5, -27.3, 4, 17], [-1.5, -33.9, 51, 4], [-25.5, -25.9, 3, 20], [37.5, -18.9, 14, 2.6], [42, -23.6, 3, 8],
    [-14, 2.8, 12, 2.8], [14.5, 2.8, 12, 2.8], [-10.5, -4, 2.8, 12], [10.3, -4, 2.8, 12], [-13.5, 9.1, 3, 10], [14.5, 9.1, 3, 10],
    [0, 31, 3, 18], [20, 31, 3, 18], [9.3, 38.8, 55.6, 3], [-17, 44.5, 3, 11.4], [-22, 48.7, 13, 3], [0, 49.5, 3, 21], [-34.5, 21, 3, 9], [-26.4, 23.4, 17, 3], [10, 35.6, 2.6, 4.6], [-6, -41, 3, 12]],
  rounds: [[25, -39.2, 4.6, 1.5], [10, 31, 4, 1.4]], // 둥근 쉼터 [x, z, 크기, 가운데 꽃밭]
  beds: [[-21, 7, 2, 5], [21.4, 7, 2, 5], [21.3, -24, 1.8, 5], [-21.4, -21.6, 2.6, 4], [1, -29.6, 9, 1.8], [-10.4, -38.8, 4.4, 2.2], [-1.6, -38.8, 4.4, 2.2], [5, 35.2, 5, 2], [15.2, 35.2, 5, 2], [25, 35.4, 4.4, 2], [28, 43, 5, 2], [-41, 32.5, 4, 2], [35, -7.5, 3.4, 2.4], [-11, 42.4, 5, 1.8]],
  trees: [[-20.9, -7.8, .9], [21.3, -8.2, .9, 1], [-21.4, -27.2, .9], [-14.5, -42.5, 1, 1], [2, -42, 1], [20.4, -44.6, 1], [30.6, -40.5, 1.1], [27.5, -46, 1, 1], [16.6, 27.2, .9], [25, 30, 1], [-46, 31.5, 1.1, 1], [-42, 29, 1], [-47, 37, .9], [35, -11, .9], [35.2, -4, .8, 1], [-20.8, 30.5, .9]],
  benches: [[22, -41.2, 1], [28, -41.2, -1], [7.2, 29, .9], [12.8, 29, -.9], [-6, 44.5, 0], [6.5, 43, 0], [-43.5, 36, 0]],
  keep: [[-11.4, 31.4, 12.4, 12.4], [33, 32, 11, 9], [-24, -40, 11, 9], [1, -23, 5, 5]]
};
// 마을을 처음 만들 때 꽃과 풀이 나지 않는 자리인지(village.js)
const sqFull = (x, z, m = .9) => [...SQ.paths, ...SQ.beds, ...SQ.keep].some(q => Math.abs(x - q[0]) < q[2] / 2 + m && Math.abs(z - q[1]) < q[3] / 2 + m) || SQ.rounds.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + m);
function squareInit() {
  const c = pave('#f3e3bd'), g = grp(V.sc); makePaths(SQ.paths, c);
  for (const [x, z, r] of SQ.rounds) add(g, new T.CircleGeometry(r, 36).rotateX(-Math.PI / 2), c, x, .032, z, { flat: 1 });
  const at = []; for (const [x, z, w, d] of SQ.beds) { add(g, rbox(w, .22, d, .09), '#e9c9a0', x, .11, z); add(g, rbox(w - .36, .1, d - .36, .04), '#8a5d3c', x, .22, z, { flat: 1 }); const nx = Math.round((w - .5) / .62), nz = Math.round((d - .5) / .62); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) at.push([x + (i - (nx - 1) / 2) * .62, z + (j - (nz - 1) / 2) * .62, j]) }
  for (const [x, z, , r] of SQ.rounds) { add(g, cyl(r, r + .06, .26, 30), '#e9c9a0', x, .13, z); add(g, cyl(r - .2, r - .2, .08, 30), '#8a5d3c', x, .26, z, { flat: 1 }); V.obs.push({ x, z, r: r + .1 }); for (let k = 0; k < 3; k++) for (let i = 0, n = [1, 6, 11][k]; i < n; i++) at.push([x + Math.cos(i / n * 6.283) * k * .55, z + Math.sin(i / n * 6.283) * k * .55, k]) }
  bake([g], stillMat); makeBenches(SQ.benches);
  const fg = new T.SphereGeometry(.3, 7, 2, 0, 6.2832, 0, 1.5708), fc = []; for (let i = 0; i < fg.attributes.position.count; i++) { const y = fg.attributes.position.getY(i); fg.attributes.position.setY(i, y * .45); y > .28 ? fc.push(1, .85, .25) : fc.push(1, 1, 1) } fg.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); fg.computeVertexNormals(); // 꽃밭 꽃은 많아서 가볍게 만든다
  const m = new T.InstancedMesh(fg, new T.MeshStandardMaterial({ roughness: .8, vertexColors: true }), at.length), o = new T.Object3D(), q = new T.Color(), C = ['#ff86b5', '#ffd93b', '#ffffff', '#ff7a59', '#c9a4f5']; at.forEach(([x, z, k], i) => { o.position.set(x, .3, z); o.rotation.y = i * 1.7; o.scale.setScalar(1 + i % 3 * .12); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q.set(C[k % 5])) }); m.receiveShadow = true; V.sc.add(m);
}
share({ SQ, sqFull, squareInit });
})();
