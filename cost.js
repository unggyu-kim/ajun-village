// 뚝딱에 드는 재료: 만드는 것마다 무엇이 몇 개 드는지를 모두 여기에 적는다. 가구를 적은 파일(grow.js, furn2.js ...)의 재료는 여기에 있으면 이것으로 바뀐다
/* 처음 만드는 쉬운 것은 재료 한두 가지로 3~5개, 보통은 세 가지로 8~12개, 예쁜 것은 여러 마을의 재료 네댓 가지로 14~22개.
   마을 재료: rbow 무지개마을, lemon 햇살마을, coco 바닷가 야자나무, amber 공룡 마을, popcorn 놀이공원, gum 과자 도시(woods.js).
   이미 만든 것은 재료를 늘려도 그대로 쓴다 */
(() => {
const COST = {
  // 처음 만드는 쉬운 것
  logseat: { wood: 3 }, appleseat: { apple: 3, wood: 1 }, stool: { wood: 2, leaf: 2 }, flowerrug: { flower: 3 }, leafrug: { leaf: 4 }, orangetable: { orange: 3, wood: 2 }, blocks: { wood: 4 }, pawrug: { cotton: 3, leaf: 2 },
  // 의자
  bench: { wood: 6, leaf: 2, coco: 2 }, kidchair: { wood: 4, flower: 2, lemon: 2 }, armchair: { cotton: 4, wood: 4, pear: 2 }, longsofa: { cotton: 6, wood: 5, flower: 3, rbow: 3 }, rockchair: { wood: 7, leaf: 3, amber: 2 }, beanbag: { cotton: 5, popcorn: 4 }, bearchair: { cotton: 5, wood: 3, amber: 3, gum: 2 }, bunchair: { cotton: 5, carrot: 3, gum: 3 }, mushseat: { wood: 4, leaf: 4, popcorn: 2 }, berryseat: { berry: 5, cotton: 2, gum: 2 }, donutseat: { cotton: 3, berry: 2, gum: 5 }, cloudsofa: { cotton: 8, popcorn: 5, pearl: 2, rbow: 3 }, flowerseat: { flower: 5, leaf: 4, lemon: 2 }, shellseat: { shell: 6, pearl: 1, coco: 3 }, swingseat: { wood: 7, leaf: 5, flower: 3, lemon: 4 }, rockhorse: { wood: 7, cotton: 3, popcorn: 4, gum: 3 }, peachsofa: { peach: 7, cotton: 3, wood: 3 },
  catchair: { cotton: 5, wood: 3, peach: 3 }, dinochair: { cotton: 4, leaf: 4, amber: 5 }, beechair: { flower: 4, cotton: 3, lemon: 5 }, carchair: { wood: 6, stone: 4, popcorn: 3 }, rocketchair: { stone: 6, gem: 2, popcorn: 4, rbow: 3 }, icechair: { berry: 3, cotton: 4, gum: 4 }, eggchair: { cotton: 4, stone: 3, amber: 3 }, melonchair: { berry: 5, leaf: 5, coco: 2 }, campchair: { wood: 5, cotton: 2, cone: 3 }, highstool: { wood: 5, lemon: 2 },
  // 식탁
  longtable: { wood: 8, leaf: 2, lemon: 3 }, sqtable: { wood: 5, orange: 3 }, lowtable: { wood: 5, pear: 2 }, kidtable: { wood: 4, flower: 2, gum: 2 }, mushtable: { wood: 4, leaf: 4, popcorn: 3 }, leaftable: { leaf: 7, wood: 3, lemon: 2 }, flowertable: { flower: 6, wood: 3, rbow: 2 }, shelltable: { shell: 6, stone: 3, coco: 3 }, stonetable: { stone: 8, amber: 2 }, startable: { wood: 5, gem: 2, popcorn: 4, rbow: 3 }, teatable: { flower: 3, stone: 3, lemon: 4 },
  // 침대
  shelllamp: { shell: 8, cotton: 4, coco: 3, pearl: 1 }, woodbed: { wood: 8, cotton: 3, leaf: 3 }, leafbed: { leaf: 9, wood: 5, lemon: 4 }, berrybed: { berry: 6, cotton: 5, gum: 4, wood: 3 }, cloudbed: { cotton: 9, popcorn: 6, pearl: 2, rbow: 4 }, dinobed: { wood: 6, stone: 5, amber: 8, gem: 2 }, moonbed: { cotton: 6, gem: 4, lemon: 6, amber: 4, pearl: 1 },
  // 불
  pearlamp: { pear: 6, wood: 3, lemon: 2 }, pumplamp: { pumpkin: 3, leaf: 3, amber: 3 }, mushlamp: { wood: 3, leaf: 3, popcorn: 3 }, tulamp: { flower: 5, wood: 2, rbow: 2 }, applelamp: { apple: 7, wood: 2 }, candles: { berry: 2, stone: 3, amber: 2 }, cloudlamp: { cotton: 4, popcorn: 4, gem: 1 }, moonlamp: { stone: 4, gem: 1, lemon: 5 }, starlamp: { wood: 4, gem: 2, amber: 4 }, shelllight: { shell: 6, pearl: 1, coco: 3 }, jellylamp: { shell: 5, pearl: 2, gum: 4, rbow: 2 }, paperlamp: { wood: 4, cotton: 3, peach: 3 },
  // 깔개
  heartrug: { cotton: 4, berry: 2, gum: 3 }, fishrug: { cotton: 4, shell: 3, coco: 2 }, moonrug: { cotton: 4, gem: 1, lemon: 4 }, berryrug: { berry: 4, cotton: 3, gum: 2 }, cloudrug: { cotton: 6, popcorn: 4 }, rainrug: { cotton: 5, flower: 3, rbow: 8, gem: 1 },
  // 책장과 장식
  cherryclock: { cherry: 6, wood: 3, amber: 1 }, conetree: { cone: 7, wood: 3, gum: 3, popcorn: 2 }, drawers: { wood: 7, orange: 3 }, cubeshelf: { wood: 6, lemon: 2 }, treeshelf: { wood: 7, leaf: 6, rbow: 3 }, chest: { wood: 7, gem: 2, amber: 4, coco: 2 }, grandclock: { wood: 8, gem: 1, amber: 4, cone: 3 }, globe: { wood: 4, stone: 4, rbow: 3 }, snowglobe: { stone: 4, cotton: 3, pearl: 1, popcorn: 5 },
  // 화분
  cactus: { stone: 3, leaf: 4, coco: 2 }, tulpot: { flower: 5, stone: 2 }, sunpot: { flower: 5, stone: 2, lemon: 2 }, berrypot: { berry: 5, stone: 2, leaf: 2 }, bonsai: { wood: 3, leaf: 5, stone: 3, cone: 4 }, bigplant: { leaf: 8, stone: 2, coco: 2 }, applepot: { apple: 6, leaf: 4, stone: 2 },
  bigvase: { stone: 6, leaf: 3, rbow: 3 }, jarvase: { shell: 3, stone: 2, coco: 2 }, bootvase: { leaf: 4, cotton: 2, gum: 2 }, canvase: { stone: 4, flower: 2, lemon: 3 }, basketvase: { wood: 4, leaf: 4, cherry: 2 }, // 첫 꽃병(vase)은 그냥 준다
  // 벽걸이
  wreath: { flower: 5, leaf: 5, cherry: 3 }, leafgar: { leaf: 7, cone: 2 }, shellgar: { shell: 6, coco: 2 }, heartwin: { wood: 4, gem: 1, gum: 4, rbow: 2 }, shellmirror: { shell: 6, pearl: 2, coco: 4 }, sunwall: { cone: 5, wood: 3, lemon: 5 }, fishwall: { wood: 4, shell: 3, coco: 2 }, moonclock: { stone: 4, gem: 1, lemon: 3, amber: 2 }, starwall: { gem: 2, wood: 3, popcorn: 5, rbow: 4 }, cloudshelf: { cotton: 4, wood: 4, popcorn: 3 },
  // 장난감
  bunnytoy: { cotton: 4, carrot: 2, gum: 2 }, cattoy: { cotton: 4, leaf: 2, peach: 3 }, elephant: { cotton: 6, rbow: 3, coco: 2 }, whaletoy: { cotton: 5, shell: 3, coco: 3 }, unicorn: { cotton: 7, rbow: 7, gum: 4, pearl: 1, gem: 2 }, train: { wood: 7, stone: 3, orange: 3 }, boattoy: { wood: 6, leaf: 3, coco: 3 },
  // 바깥
  parkbench: { wood: 6, stone: 3, popcorn: 2 }, picnic: { wood: 9, stone: 3, lemon: 4 }, lamppost: { stone: 6, gem: 1, amber: 3 }, swing: { wood: 8, leaf: 4, rbow: 3 }, flowerbox: { flower: 5, wood: 4, lemon: 2 }, birdhouse: { wood: 6, leaf: 4, cone: 3 }, windmill: { wood: 4, flower: 3, rbow: 3 }, campfire: { wood: 6, stone: 5, cone: 3 }, well: { stone: 9, wood: 5, coco: 2 }, pond: { stone: 8, leaf: 5, flower: 2 }, scarecrow: { wood: 5, cotton: 3, pumpkin: 2, lemon: 2 }, snowman: { cotton: 5, carrot: 2, wood: 2, popcorn: 5 }, flowerarch: { flower: 8, wood: 5, leaf: 5, rbow: 5 }, dinostatue: { stone: 9, amber: 9, gem: 2 },
  'hat:garland': { flower: 5, leaf: 4, cherry: 2 }
};
for (const c of GCRAFT) { const n = COST[c[0]] || COST[c[0].slice(2)]; if (n) c[1] = n }
share({ COST });
})();
