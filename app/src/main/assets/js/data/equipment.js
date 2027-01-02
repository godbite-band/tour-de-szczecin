'use strict';
const weapons = {
  board: { accusative: 'DESKĘ', name: tr('DESKA'), uses: 2, reach: 94, damage: 30, length: 44 },
  bar: { name: tr('ŁOM'), uses: 5, reach: 88, damage: 27, length: 38 },
  knife: { name: tr('NÓŻ'), uses: 6, reach: 72, damage: 24, length: 21 },
  pipe: { accusative: 'RURĘ', name: tr('RURA'), uses: 5, reach: 85, damage: 29, length: 35, pic: 23 },
  chain: { name: tr('ŁAŃCUCH'), uses: 3, reach: 122, damage: 26, length: 52, pic: 24 },
  oar: { name: tr('WIOSŁO'), uses: 4, reach: 106, damage: 32, length: 49, pic: 25 },
  bottle: { accusative: 'BUTELKĘ', name: tr('BUTELKA'), uses: 1, reach: 70, damage: 32, length: 25, pic: 26 },
  can: { accusative: 'PUSZKĘ', name: tr('PUSZKA'), uses: 1, reach: 63, damage: 21, length: 18, pic: 19 },
  tree: { name: tr('DRZEWKO'), uses: 2, reach: 102, damage: 34, length: 52, frame: 3, vertical: true },
  stone: { accusative: 'KOSTKĘ', name: tr('KOSTKA'), uses: 1, reach: 58, damage: 36, length: 15, frame: 4 },
  fish: { name: tr('PŁOĆ'), uses: 2, reach: 77, damage: 23, length: 30, frame: 5 },
  buoy: { name: tr('KOŁO'), uses: 2, reach: 72, damage: 28, length: 30, frame: 6 },
  gutter: {
    accusative: 'RYNNĘ',
    name: tr('RYNNA'),
    uses: 3,
    reach: 93,
    damage: 30,
    length: 42,
    frame: 7,
    vertical: true,
  },
  potato: { name: tr('PYRA'), uses: 1, reach: 55, damage: 22, length: 14, frame: 8 },
  wrench: { name: tr('KLUCZ'), uses: 4, reach: 80, damage: 28, length: 34, frame: 9 },
  cymbal: { name: tr('TALERZ'), uses: 1, reach: 76, damage: 25, length: 36, frame: 10 },
};

const durability = {
  0: 2,
  2: 3,
  7: 2,
  12: 2,
  14: 2,
  15: 2,
  17: 2,
  18: 2,
  30: 3,
  34: 2,
  35: 2,
  [BIN]: 3,
  [BIKE]: 2,
  [FIAT]: 6,
  [FRYGA]: 4,
  [JARZYNA]: 3,
  [LETTER]: 2,
};
const landmark = id => id === FRYGA || id === JARZYNA || id === LETTER;
const breakable = o => o.hp > 0 && !!durability[o.id];
const propRadius = o => {
  if (landmark(o.id)) return o.id === LETTER ? 12 : 18;
  return o.id === FIAT ? 56 : o.id === 29 ? 25 : o.span ? o.span / 2 : 0;
};
const rolling = o => [2, 12, 35, BIN, BIKE].includes(o.id);
const actionsById = {
  [RECORD]: tr('PŁYTA'),
  4: tr('WEŹ'),
  5: tr('JEDZ'),
  6: tr('JEDZ'),
  13: tr('DZYŃ'),
  16: tr('WEŹ'),
  17: tr('RZUĆ'),
  18: tr('OTWÓRZ'),
  20: tr('PIJ'),
  21: tr('JEDZ'),
  22: tr('OBRÓĆ'),
  23: tr('STUK'),
  27: tr('OBRÓĆ'),
  33: tr('SPRAWDŹ'),
  36: tr('BRAMA'),
};
const foodNames = { 5: tr('JABŁKO'), 6: tr('PASZTECIK'), 20: tr('BARSZCZ'), 21: tr('PAPRYKARZ') };
