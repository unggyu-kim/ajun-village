// 갑자기 일어나는 일: 마을에서 놀고 있으면 가끔 불이 나거나 아픈 공룡이 나타나거나 몬스터가 찾아와(raid.js) 미션이 저절로 시작된다. 안 가도 잃는 것은 없다
(() => {
share({ eventStep, suddenly });
const EV = { t: 50, k: null, last: null, age: 0, puff: 0, n: 0 }; // t: 다음 일까지 남은 초, n: 심부름 차례가 온 수
const ERR = 3; // 심부름 전화: 1이면 8분쯤마다(1.101까지), 3이면 처음 8분쯤 뒤, 그다음은 20분 남짓마다
const EVS = { fire: ['불이야! 도와줘!', '다른 소방관이 불을 껐대! 다음에는 같이 끄자!'], amb: ['아픈 공룡이 나타났어! 도와줘!', '의사 선생님이 공룡을 도와줬대! 다음에는 같이 가자!'], raid: ['몬스터가 마을에 나타났어! 다 같이 막자!', '가족이 몬스터를 집에 돌려보냈대!'] };
// 다른 놀이, 통화, 대화, 창이 열려 있는 동안에는 일어나지 않는다
const evFree = () => started && mode === 'town' && !busy && !PUT.hold && !PUT.sit && !SEA.f && !SH.t && !edit && !selfie && !M.cur && !RC && !CALL && !tag && !TGO && !N.tag && !boatRide() && !farOff() && P.y < .3 && P.ride?.kind !== 'guest' && P.ride?.kind !== 'plane' && !(P.act && !P.ride) && ['phone', 'panel', 'draw', 'piano', 'petbar', 'invite', 'ring'].every(i => $(i).hidden);
function suddenly(k) {
  if (k === 'err') { EV.last = 'err'; EV.t = rnd(140, 220); if (EV.n++ % ERR === 1) erRing(); return } // 전화는 세 번에 한 번만 온다. 나머지는 조용히 지나가서, 불과 아픈 공룡이 오는 때는 그대로다
  EV.k = EV.last = k; EV.age = 0; EV.told = 0; evT = Math.max(evT, 40); endMission(); M.cur = k; M.i = -1; MISS[k].begin(); next(); if (k === 'amb') { snd.siren(); const s = EV.sos = new T.Sprite(new T.SpriteMaterial({ depthTest: false, map: canvasTex(128, 128, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = '#ff5a48'; c.fillRect(50, 24, 28, 80); c.fillRect(24, 50, 80, 28) }) })); s.scale.setScalar(1.8); s.renderOrder = 9; V.sc.add(s) }
  if (P.ride && step()?.at() === P.ride) return; talk(EVS[k][0]); $('chip').classList.add('hint'); setTimeout(() => $('chip').classList.remove('hint'), 4000); setTimeout(() => M.cur === k && EV.k === k && M.i === 0 && talk(txt(step())), 2600);
}
function eventStep(dt) {
  if (EV.k && M.cur !== EV.k) { EV.k = null; EV.t = rnd(150, 230) } else if (M.cur || RC) EV.t = Math.max(EV.t, 90);
  if (EV.sos) { const g = M.sick?.g; if (M.cur === 'amb' && M.i < 2 && g) EV.sos.position.set(g.position.x, 4.6 + Math.sin(now * 5) * .25, g.position.z); else { V.sc.remove(EV.sos); EV.sos = null } }
  if (M.cur === 'fire' && M.hp > 0 && mode === 'town' && (EV.puff -= dt) < 0) { EV.puff = .28; const m = add(V.sc, ball(.9, 10), mat('#6b6f7c', { transparent: true, opacity: .5 }), M.x + rnd(-1.5, 1.5), 7, M.z - 2, { flat: 1 }); m.castShadow = false; m.v = new T.Vector3(rnd(.2, 1), rnd(3, 4), rnd(-.4, .4)); m.g = -.4; m.life = 3.2; bits.push(m) }
  if (EV.k && M.i === 0) { // 아직 소방차나 구급차에 안 탔을 때
    if (atSea() || boatRide()) return endMission(); if (mode === 'town') EV.age += dt; if (EV.age > 30 && !EV.told && evIdle()) { EV.told = 1; say(txt(step())) } if (EV.age > 80) { const t = EVS[EV.k][1]; endMission(); if (mode === 'town') talk(t) } return
  }
  if (started && mode === 'town' && !M.cur && (EV.t -= dt) < 0) { if (evFree()) suddenly(raidDue() ? 'raid' : EV.last !== 'err' ? 'err' : (EV.was = EV.was === 'fire' ? 'amb' : 'fire')); else EV.t = 4 }
}
const evIdle = () => !CALL && !busy && $('phone').hidden;
share({ EV, evFree });
})();
