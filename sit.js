// 앉기와 일어나기: 집의 의자, 소파, 깔개, 텐트에 앉으면 일어날 때까지 계속 앉아 있는다. '일어나기' 단추를 누르거나, 걷거나, 다른 것을 누르면 일어난다
// 마을에 놓은 의자와 그네는 put.js, 푸의 꽃동산의 긴 의자는 garden.js가 앉히고, 일어나기 단추만 여기 것을 함께 쓴다
(() => {
share({ sitHome, sitNear, sitHas, sitStep, sitUp });
Object.assign(IC, { standup: '<circle cx="17" cy="10" r="6" fill="#ffd3ae" stroke="#2f3550" stroke-width="2"/><path d="M17 17v14" stroke="#3f9df5" stroke-width="10"/><path d="M14 33v11M21 33v11" stroke="#2f3550" stroke-width="5"/><path d="M37 42V12M28 21l9-10 9 10" fill="none" stroke="#39b65f" stroke-width="6"/>' });
let SIT = null; // 지금 앉은 자리 { o: 가구, s: 자리, par: 아이가 붙은 물건, x, z, rug }
const spot = (o, s) => { const k = SIZE[o.s]; return [o.x + (s[0] * Math.cos(o.r) + s[2] * Math.sin(o.r)) * k, o.z + (-s[0] * Math.sin(o.r) + s[2] * Math.cos(o.r)) * k] };
const pals = () => Object.values(N.R).filter(r => r.g.visible && !r.d.r && r.d.y > .01);
const near = (o, s, x, z) => { const [a, b] = spot(o, s); return Math.hypot(a - x, b - z) < .3 };
function sitHas(o, s) { return SIT?.o === o && SIT.s === s } // 가족이 내 자리에 겹쳐 앉지 않게 life.js가 물어본다
function sitHome(o) { // 빈자리 가운데 내게 가까운 곳에 앉는다
  const p = prop(o.t), rug = p.k === 'rug', far = s => { const [x, z] = spot(o, s); return Math.hypot(x - P.x, z - P.z) };
  const s = p.s.filter(s => propPut(o, s) && !lfSits(o, s) && !pals().some(r => near(o, s, r.d.x, r.d.z))).sort((a, b) => far(a) - far(b))[0];
  if (!s) { snd.tap(); hop(o); return talk(rug ? '폭신폭신한 깔개야!' : '친구가 앉아 있어! 조금 기다리자!') }
  attach(o.m, ...s, 'sit'); kid.g.scale.setScalar(1 / o.g.scale.x); sitFx(o.g, rug || /신/.test(p.say)); const [x, z] = spot(o, s); P.x = x; P.z = z; P.y = Math.max(.02, o.y + s[1] * SIZE[o.s]); P.h = angle(o.r); P.tx = null; P.act = null; P.way = null;
  SIT = { o, s, x, z, rug, par: o.m, key: { obj: o.m } }; talk(rug ? '폭신폭신한 깔개야!' : p.say || '의자에 앉았다!');
}
// 일어나서 가구 앞에 선다. 가려던 곳(P.tx)은 그대로 둔다
function sitUp() {
  const q = SIT; if (!q) return; SIT = null; P.y = 0; if (kid.g.parent !== q.par) { if (kid.g.parent === scene() && !MINI) kid.g.scale.setScalar(1); return } // 그사이 다른 곳으로 옮겨 갔다
  if (mode === 'home') [P.x, P.z] = q.rug ? [q.x, q.z] : back(q.o); scene().add(kid.g); kid.g.scale.setScalar(1); kid.pose = 'stand'; kid.g.position.set(P.x, 0, P.z); kid.g.rotation.set(0, P.h, 0);
}
const up = (key, run) => ({ key, name: '자리에서', v: '일어나기', i: 'standup', run });
// 앉아 있는 동안 뜨는 단추(joy.js). 앉지 않았으면 undefined
function sitNear() {
  if (SIT) return SIT.up ??= up(SIT.key, () => { sitUp(); snd.boing() });
  if (GD.sit) return GD.up ??= up({ obj: GD.bench }, () => { GD.sit = 0; kid.pose = 'stand' });
  const q = PUT.sit; if (q && !PUT.hold) { q.up ??= up({ obj: q.o.g }, () => { PUT.stand(); snd.boing() }); const g = putNear(); return g ? [g, q.up] : q.up }
}
function sitStep() {
  const q = SIT;
  if (q) { if (mode !== 'home' || kid.g.parent !== q.par || JOY.on || P.tx !== null || busy || edit || selfie || LF.ev?.busy || $('wipe').classList.contains('on') || !H.items.includes(q.o) || Math.hypot(P.x - q.x, P.z - q.z) > .5) sitUp(); else if (kid.pose === 'stand') kid.pose = 'sit' } // 만세를 하고 나면 다시 앉은 자세로
  if (mode === 'home' && !LF.ev) for (const r of pals()) for (const o of H.items) { // 다른 기기의 친구가 앉은 모습
    const k = prop(o.t).k; if ((k === 'seat' || k === 'rug') && prop(o.t).s.some(s => near(o, s, r.d.x, r.d.z))) { r.k.pose = 'sit'; r.pt = .3; break }
  }
}
HOMEACT.tent = sitHome;
})();
