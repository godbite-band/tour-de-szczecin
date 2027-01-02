'use strict';
// One plan drives the carriage art, fixtures, breakable upholstery and collisions.
const carriages = ['DABCP', 'BGLDAP', 'LDABD', 'AJBPDG', 'CBLDPG', 'DLJBA', 'PBCAPG', 'DABPK'];
const fittings = {
  A: [124, 184, 3],
  B: [308, 186, 3],
  C: [494, 182, 3],
  D: [0, 124, 2],
  L: [0, 124, 2],
  P: [676, 80, 1],
  G: [676, 80, 1],
  J: [0, 0, 2],
  K: [0, 0, 3],
};
const tramPlan = carriages.map(modules => {
  let x = 0;
  const bays = [],
    poles = [],
    windows = [];
  for (const part of modules) {
    const [sx, sw, units] = fittings[part],
      w = units * 36;
    const bay = { part, x, w, sx, sw, mid: x + w / 2 };
    bays.push(bay);
    if ('ABC'.includes(part)) windows.push(bay);
    if (x && (!'DL'.includes(part) || !'DL'.includes(bays.at(-2).part))) poles.push(x);
    x += w;
  }
  if (x !== W) throw Error('Tram layout: ' + modules);
  return { bays, poles, windows };
});
const nearPole = (x, r) => tramPlan[Math.floor(x / W)]?.poles.some(u => abs((x % W) - u) < r);
const seat = (n, i, offset = 0) => [15, offset + tramPlan[n].windows[i].mid, 181];
const advert = n => [14, tramPlan[n].bays.find(b => b.part === 'P').mid, 181];
const chapters = ['NIEBUSZEWO', tr('DWÓJKA'), 'DEPTAK BOGUSŁAWA', tr('POD DWORCEM'), 'ŁASZTOWNIA'];
const stops = [
  tr('PODWÓRKO'),
  tr('DWORZEC NIEBUSZEWO'),
  tr('KLUCZNIK'),
  'KOŁŁĄTAJA',
  'WYZWOLENIA',
  'PLAC RODŁA',
  tr('OGRÓDKI'),
  'FRYTBUŁA',
  tr('KRÓL MEW'),
  tr('SCHRON'),
  tr('MAGAZYN'),
  tr('SPAWACZ POGŁOS'),
  'BULWAR GDYŃSKI',
  tr('NABRZEŻE STARÓWKA'),
  'DJ DAREXXX',
];
const RECORD = 41;
const discHints = [tr('BRAMA PIEKARNI'), 'WYZWOLENIA', tr('SKLEP PŁYTOWY'), tr('MAGAZYN'), 'MARINA'];
const BIN = 37,
  BIKE = 38,
  FIAT = 39,
  FRYGA = 42,
  JARZYNA = 43,
  LETTER = 44;
// Individual bases follow the widths of the eight letters, including the narrow I.
const szczecinSign = [51, 99, 148, 197, 245, 294, 335, 378].map((x, i) => [LETTER, x, 181, i]);
const rooms = [
  [
    [0, 263, 204],
    [1, 370, 184],
  ],
  [
    [1, 343, 218],
    [0, 37, 184],
    [0, 404, 183],
  ],
  [[2, 329, 231]],
  [
    [4, 220, 203],
    [3, 373, 188],
  ],
  [
    [3, 381, 215],
    [1, 265, 186],
    [4, 211, 213],
  ],
  [[7, 329, 200]],
  [
    [4, 258, 210],
    [3, 367, 181],
    [6, 330, 221],
  ],
  [
    [6, 318, 212],
    [0, 44, 188],
    [3, 382, 183],
  ],
  [[8, 326, 200]],
  [
    [5, 301, 208],
    [0, 254, 182],
  ],
  [
    [5, 355, 182],
    [4, 284, 213],
    [0, 49, 185],
    [0, 193, 233],
  ],
  [[9, 329, 221]],
  [
    [1, 349, 185],
    [5, 390, 219],
    [6, 275, 208],
  ],
  [
    [4, 268, 220],
    [5, 373, 185],
    [6, 310, 216],
  ],
  [[10, 304, 203]],
];
// Each cue waits for the previous group to thin out. Entrants are scenery
// until their feet touch the lane, so throws and traps cannot hit them early.
const cues = [
  [
    [1, 0, 'right', 218],
    [0, 1, 'left', 189],
  ],
  [
    [1, 0, 'rope', 202],
    [1, 1, 'right', 220],
    [0, 0, 'left', 183],
  ],
  [[1, 1, 'right', 213]],
  [
    [1, 0, 'left', 218],
    [0, 1, 'right', 190],
  ],
  [
    [1, 3, 'left', 182],
    [1, 0, 'right', 218],
    [0, 4, 'left', 201],
  ],
  [[1, 4, 'left', 222]],
  [
    [1, 6, 'swoop', 194],
    [1, 0, 'left', 220],
    [0, 3, 'right', 182],
  ],
  [
    [1, 1, 'right', 210],
    [1, 6, 'swoop', 185],
    [0, 4, 'left', 222],
  ],
  [
    [1, 6, 'swoop', 182],
    [0, 3, 'left', 217],
  ],
  [
    [1, 1, 'left', 220],
    [1, 5, 'rope', 183],
    [0, 0, 'right', 207],
  ],
  [
    [1, 3, 'right', 182],
    [1, 1, 'left', 218],
    [0, 5, 'rope', 199],
  ],
  [
    [1, 5, 'rope', 221],
    [0, 0, 'left', 187],
  ],
  [
    [1, 6, 'swoop', 221],
    [1, 5, 'left', 190],
    [0, 1, 'right', 208],
  ],
  [
    [1, 0, 'rope', 192],
    [1, 3, 'left', 218],
    [1, 6, 'swoop', 189],
    [0, 5, 'right', 211],
  ],
  [
    [1, 1, 'left', 182],
    [1, 6, 'swoop', 220],
    [0, 5, 'rope', 201],
  ],
];
const openers = [
  [0, 0],
  [3, 0],
  [4, 6],
  [0, 3],
  [5, 3],
];
// Absolute positions never reset between encounters. Each chapter spans eight screens.
const startPanel = [0, 3, 5],
  endPanel = [2, 4, 6],
  bossPanel = 7;
const passages = [
  [tr('BRAMA PIEKARNI'), tr('KWIACIARNIA'), tr('NASTAWNIA')],
  [tr('BAGAŻOWNIA'), tr('PRZEGUB'), tr('KABINA')],
  [tr('SKLEP PŁYTOWY'), 'FRYTBUŁA', tr('FONTANNA')],
  [tr('ŚLUZA'), tr('SKŁAD WZMACNIACZY'), tr('PIEC')],
  ['MARINA', 'TERMINAL', tr('KULISY')],
];
// Additional objects along the route, in panel coordinates. A switch controls the
// obstacle in its own section. Players can also jump, change lanes or smash it.
const SWITCH = 40;
const paths = [
  [
    [BIKE, 74, 185],
    [SWITCH, 166, 185],
    [34, 310, 184, 146],
    [0, 354, 222],
    [4, 448, 185, 'stone'],
    [RECORD, 543, 206],
    [BIN, 627, 220],
    [2, 762, 187],
  ],
  [
    [SWITCH, 60, 182],
    [34, 204, 184, 156],
    [4, 205, 221, 'tree'],
    [BIKE, 366, 190],
  ],
  [
    [7, 64, 222],
    [SWITCH, 123, 185],
    [34, 330, 184, 100],
    [4, 225, 218, 'bar'],
  ],
  [
    [12, 71, 222],
    [SWITCH, 108, 181],
    seat(1, 1),
    advert(1),
    seat(2, 0, W),
    [12, W + 288, 221],
    [7, W + 328, 184],
  ],
  [seat(4, 0), [SWITCH, 108, 181], [12, 172, 221], [4, 367, 211, 'potato']],
  [[SWITCH, 36, 181], seat(6, 0), advert(6), [12, 244, 218]],
  [
    [SWITCH, 69, 183],
    [17, 154, 219],
    [4, 273, 207, 'cymbal'],
    [0, 377, 218],
    [RECORD, 324, 182],
    [18, W + 124, 183],
    [17, W + 168, 214],
    [FRYGA, W + 294, 223],
    [BIN, W + 363, 183],
  ],
  [
    [4, 72, 218, 'bottle'],
    [SWITCH, 32, 182],
    [18, 273, 184],
    [17, 322, 219],
  ],
  [
    [SWITCH, 51, 185],
    [17, 128, 220],
    [4, 265, 184, 'tree'],
    [18, 95, 183],
  ],
  [
    [SWITCH, 84, 184],
    [35, 158, 218],
    [22, 297, 183],
    [0, 378, 218],
    [4, 488, 181, 'wrench'],
    [35, 671, 219],
    [7, 774, 185],
  ],
  [
    [35, 48, 222],
    [SWITCH, 120, 182],
    [0, 266, 222],
    [4, 347, 184, 'chain'],
  ],
  [
    [SWITCH, 64, 183],
    [35, 138, 220],
    [22, 275, 181],
    [4, 356, 220, 'pipe'],
  ],
  [
    [4, 41, 184, 'fish'],
    [BIN, 60, 222],
    [SWITCH, 88, 182],
    [JARZYNA, 179, 185],
    [34, 293, 213],
    [12, 381, 185],
    [4, 524, 219, 'buoy'],
    [RECORD, 602, 219],
    ...szczecinSign.map(([id, x, y, i]) => [id, W + x, y, i]),
    [34, 779, 220],
  ],
  [
    [SWITCH, 56, 182],
    [34, 167, 213],
    [12, 272, 185],
    [4, 357, 218, 'oar'],
  ],
  [
    [27, 48, 218],
    [SWITCH, 134, 182],
    [34, 227, 209],
    [4, 362, 186, 'cymbal'],
  ],
];
const approaches = [
  [
    [0, 198, 219],
    [BIKE, 329, 184],
  ],
  [seat(5, 0), [12, 354, 219]],
  [
    [17, 168, 218],
    [18, 128, 183],
  ],
  [
    [35, 146, 219],
    [22, 305, 182],
  ],
  [
    [12, 184, 218],
    [34, 335, 182],
  ],
];
// Local x and foot y per arena. The last column stores weapon names or sprite/puzzle order.
const props = [
  [
    [0, 190, 219],
    [BIN, 302, 202],
    [36, 172, 184],
    [33, 123, 185],
    [4, 240, 181, 'gutter'],
    [BIKE, 394, 181],
    [4, 260, 222, 'stone'],
  ],
  [
    [7, 252, 188],
    [0, 289, 222],
    [2, 392, 213],
    [4, 133, 184, 'tree'],
    [4, 175, 216, 'stone'],
    [BIN, 182, 183],
  ],
  [
    [0, 240, 185],
    [2, 273, 220],
    [7, 396, 186],
    [FIAT, 146, 187],
    [BIKE, 348, 220],
    [4, 186, 219, 'stone'],
  ],
  [[12, 177, 221], [13, 72, 181], advert(0), seat(0, 0), seat(0, 1), [7, 389, 219]],
  [seat(3, 0), [12, 273, 222], advert(3), seat(3, 1), [0, 72, 225], [13, 396, 181], [RECORD, 201, 211]],
  [[12, 166, 218], [13, 72, 181], advert(7), seat(7, 1), [21, 389, 216], [4, 104, 219, 'potato']],
  [
    [17, 155, 215],
    [18, 302, 184],
    [17, 346, 221],
    [4, 70, 185, 'bottle'],
    [20, 253, 181],
    [4, 33, 184, 'tree'],
    [4, 266, 222, 'stone'],
    [BIN, 403, 182],
  ],
  [
    [17, 43, 219],
    [18, 222, 181],
    [17, 271, 216],
    [7, 398, 185],
    [33, 161, 182],
    [4, 313, 221, 'bottle'],
    [BIKE, 69, 183],
    [4, 197, 222, 'stone'],
  ],
  [
    [17, 54, 214],
    [18, 30, 182],
    [17, 245, 216],
    [21, 380, 184],
    [4, 152, 182, 'tree'],
    [4, 320, 181, 'gutter'],
    [4, 158, 222, 'stone'],
  ],
  [
    [23, 166, 183, 0],
    [23, 229, 183, 1],
    [23, 273, 183, 2],
    [35, 151, 222],
    [22, 398, 185],
    [0, 57, 185],
    [4, 212, 220, 'wrench'],
  ],
  [
    [22, 65, 185],
    [35, 180, 210],
    [23, 257, 185, 0],
    [4, 345, 219, 'chain'],
    [7, 389, 184],
    [BIN, 130, 183],
    [4, 280, 221, 'wrench'],
    [RECORD, 319, 183],
  ],
  [
    [22, 93, 187],
    [23, 203, 183, 0],
    [35, 280, 215],
    [21, 366, 187],
    [4, 160, 220, 'wrench'],
  ],
  [
    [34, 205, 186],
    [30, 264, 218],
    [FIAT, 109, 186],
    [4, 276, 184, 'oar'],
    [12, 363, 219],
    [34, 380, 185],
    [4, 31, 190, 'fish'],
    [4, 181, 222, 'buoy'],
  ],
  [
    [12, 152, 214],
    [27, 225, 182],
    [34, 334, 220],
    [4, 278, 219, 'chain'],
    [7, 389, 183],
    [4, 49, 183, 'fish'],
    [BIKE, 308, 182],
    [4, 210, 221, 'cymbal'],
  ],
  [
    [28, 53, 201],
    [28, 379, 201],
    [27, 215, 181],
    [21, 268, 222],
    [4, 132, 215, 'cymbal'],
  ],
];
