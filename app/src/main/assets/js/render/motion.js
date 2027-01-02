'use strict';
// Extra sheets hold two musicians in eight poses each. Feet stay on the same baseline.
const sheets = {
  hero: ['moveone', 0],
  szoplik: ['moveone', 8],
  rykaczewski: ['movetwo', 0],
  tomczak: ['movetwo', 8],
  horacy: ['movethree', 0],
  suit: ['movethree', 8],
};
function extendedPose(id, i, x, y, d, scale, ctx) {
  const [sheet, base] = sheets[id],
    n = i - 12,
    a = frames[sheet][base + n];
  const h = [85, 88, 65, 68, 91, 74, 86, 95][n] * scale * (id === 'tomczak' ? 1.06 : 1);
  sprite(sheet, base + n, x, y, (h * a[2]) / a[3], d, [0.5, 0.51, 0.5, 0.5, 0.4, 0.43, 0.39, 0.5][n], ctx);
}
// Key the take-off, extension and tuck to vertical speed so rebounds restart the sequence.
function jumpFrame(p, index) {
  const v = p.vz ?? 0;
  const phase = v > 4 ? 0 : v > 2 ? 1 : v > 0 ? 2 : v > -2 ? 3 : v > -4 ? 4 : 5;
  return [
    [13, 38, 39, 39, 8, 15],
    [13, 8, 37, 6, 39, 15],
    [13, 38, 6, 39, 8, 15],
    [12, 38, 38, 8, 39, 15],
    [13, 38, 37, 6, 39, 15],
  ][index][phase];
}
function jumpFacing(a, index) {
  return !a.act && !a.holding && a.z && (index === 1 || index === 4) && a.vz <= 2 && a.vz > -2 ? -1 : 1;
}
function heroPose() {
  return poseFor(p, selected, tick);
}
function poseFor(p, selected, tick) {
  const a = p.act,
    t = p.t;
  if (p.holding) return p.jab ? (selected === 2 || selected === 3 ? 6 : 5) : 18;
  if (a === 'star') {
    if (t > 33) return 4;
    if (t <= 5) return 12;
    const beat = Math.min(...p.beats.map(k => abs(k - t)));
    if (beat <= 2) return [11, 19, 7, 17, 11][selected];
    return [19, 11, 13, 19, t % 9 < 4 ? 17 : 19][selected];
  }
  if (a === 'hurt') return t > 8 ? 9 : 15;
  if (a === 'ko') return t > 58 ? 9 : 10;
  if (a === 'throw') return p.roll && t > 5 ? 14 : t > 15 ? 18 : t > 9 ? 7 : t > 4 ? 17 : 12;
  if (a === 'dash') return t > 18 ? 13 : t > 5 ? p.hero.dash.pose : 15;
  if (a === 'low' || a === 'slide') return t > 16 ? 14 : t < 6 ? 15 : selected === 2 ? 6 : 17;
  if (a === 'stomp') return t > 7 ? 8 : t > 3 ? 17 : 15;
  if (a === 'back') return t > 12 ? 4 : t > 5 ? [5, 17, 16, 14, 7][selected] : 12;
  if (a === 'dodge') return t > 11 ? 12 : t > 3 ? 14 : 15;
  if (a === 'air') {
    if (p.strike >= 0 || t < 6) return 8;
    if (p.airMove === 'dive') return [15, 17, 6, 14, 17][selected];
    if (p.airMove === 'reverse') return [6, 17, 6, 14, 6][selected];
    return 6;
  }
  if (a === 'bat') return t > 21 ? 4 : t > 14 ? 5 : t > 10 ? 3 : t > 6 ? 1 : 0;
  if (a) {
    if (p.strike >= 0 && p.contact < 0) return t - p.strike > 2 ? 4 : 16;
    const dt = p.contact;
    if (dt < 4)
      return (
        {
          upper: 7,
          lift: 7,
          kick: 6,
          knee: 8,
          spin: 6,
          palm: p.combo ? 5 : 18,
          straight: 16,
          heavy: [18, 5, 7, 17, 17][selected],
        }[a] || 5
      );
    if (t <= 3) return 12;
    if (a === 'heavy' || a === 'kick') return selected === 2 ? 15 : 17;
    return dt < 8 ? 16 : 12;
  }
  if (p.z || p.vz) return jumpFrame(p, selected);
  if (p.weaponPress) return 4;
  if (tick < p.tossUntil && !p.bat) return p.tossUntil - tick > 4 ? 5 : 17;
  if (p.landing && !p.bat) return 15;
  if (p.moving)
    return (p.bat ? [1, 2, 3, 0] : [1, 2, 13, 3, 1, 0, 2, 3])[Math.floor(p.walk) % (p.bat ? 4 : 8)];
  if (p.bat) return 0;
  if (p.charge >= chargeTicks && selected === 1 && !p.blocked) return 12;
  if (selected === 0 && dressed(0)) {
    const beat = tick % 180;
    return beat < 74 ? 0 : beat < 94 ? 11 : beat < 124 ? 19 : beat < 145 ? 11 : 0;
  }
  if (p.idle > 162 && p.idle % 240 < 42) return [19, 12, 19, 19, 11][selected];
  return tick % 96 > 76 ? 12 : 0;
}
function speedLines(x, y, d, n, color) {
  for (let j = 0; j < n; j++) {
    const w = 6 + ((j * 17 + tick * 3) % 22);
    rect(x - d * (9 + (j % 3) * 4) - (d > 0 ? w : 0), y - j * 7, w, j % 2 ? 1 : 2, color);
  }
}
function strikeTrail(x, y, d) {
  const dt = p.contact,
    s = p.stroke;
  if (!s || tick - s.at > 7 || dt < 0) return;
  const heavy = p.act === 'heavy',
    color = p.hero.color;
  if (heavy && selected === 0) {
    const reach = 28 + (s.reach - 28) * clamp(1 - dt / 8, 0, 1);
    for (let i = 14; i < reach; i += 2) {
      const u = i / reach,
        h = y - 56 + 8 * Math.sin(u * Math.PI * 2 + dt * 0.43) * Math.sin(u * Math.PI);
      rect(x + d * i - 1, h, 3, 3, ink);
      rect(x + d * i, h, 2, 1, gold);
    }
    rect(x + d * reach - 4, y - 59, 9, 7, ink);
    rect(x + d * reach - 3, y - 58, 7, 4, cream);
  }
  const up = p.act === 'upper' || p.act === 'lift' || (heavy && selected === 2);
  const low = s.low;
  const r = s.reach,
    cy = (low ? s.y : y) - s.height;
  const arc = up ? -1 : p.basic && p.combo % 2 ? -1 : 1;
  c.save();
  c.globalAlpha = clamp(1 - dt / 8, 0, 1);
  for (let j = 0; j <= 24; j++) {
    const k = (j - 12) / 12;
    const h = low ? 8 : up ? 43 : heavy ? 34 : 20;
    const v = cy + arc * h * k - dt * (up ? 2 : 0.4);
    const size = Math.ceil((1 - k * k) * (heavy ? 6 : 3));
    rect(s.x + s.d * (r - k * k * r * 0.36) - size, v, size + 2, size + 1, j > 16 ? cream : color);
  }
  if (s.behind >= 30)
    for (let k = -s.behind; k < r; k += 6) rect(s.x + k * d, s.y - 4 + Math.sin(k * 0.09) * 3, 5, 2, color);
  if (!s.landed && (p.finisher || heavy)) flare(s.x + d * r, cy, 17 - dt * 2, color);
  c.restore();
}
// 0–19 use the original sheets, 20–31 layered keys, 32–39 handoff and impact cels.
// Two preparations, impact, follow-through, recovery. Impact follows the damage tick.
const comboArt = [
  [
    [20, 4, 5, 16, 20],
    [20, 32, 33, 21, 23],
    [32, 4, 22, 37, 23],
    [23, 8, 6, 39, 24],
  ],
  [
    [20, 21, 16, 22, 23],
    [32, 21, 5, 37, 20],
    [20, 34, 38, 7, 35],
  ],
  [
    [20, 32, 6, 21, 20],
    [22, 4, 32, 8, 24],
    [32, 23, 33, 6, 24],
    [24, 25, 34, 26, 24],
    [24, 26, 35, 27, 31],
  ],
  [
    [20, 32, 33, 22, 20],
    [21, 23, 5, 37, 24],
    [32, 34, 35, 17, 20],
  ],
  [
    [20, 4, 16, 21, 20],
    [32, 21, 33, 24, 20],
    [22, 20, 5, 23, 24],
    [24, 32, 38, 25, 20],
    [28, 8, 6, 39, 28],
    [20, 32, 37, 33, 24],
  ],
];
// Explicit beat timing in elapsed ticks, including the resolve after the last note.
const solos = [
  [
    [0, 20],
    [2, 32],
    [4, 34],
    [7, 19],
    [9, 35],
    [16, 11],
    [21, 35],
    [26, 19],
    [31, 34],
    [35, 12],
  ],
  [
    [0, 32],
    [3, 34],
    [7, 35],
    [14, 11],
    [18, 31],
    [23, 35],
    [28, 25],
    [33, 23],
    [35, 12],
  ],
  [
    [0, 28],
    [3, 32],
    [7, 33],
    [10, 20],
    [12, 24],
    [14, 25],
    [16, 34],
    [19, 31],
    [22, 32],
    [25, 35],
    [29, 27],
    [33, 31],
  ],
  [
    [0, 28],
    [3, 34],
    [7, 35],
    [14, 17],
    [18, 15],
    [22, 30],
    [26, 24],
    [31, 20],
  ],
  [
    [0, 28],
    [3, 34],
    [7, 35],
    [10, 31],
    [13, 32],
    [16, 33],
    [19, 31],
    [22, 34],
    [25, 35],
    [30, 31],
    [34, 20],
  ],
];
const heavyKeys = [
  [32, 4, 18, 23, 26],
  [32, 34, 35, 30, 23],
  [28, 32, 38, 34, 31],
  [24, 34, 35, 17, 31],
  [28, 34, 35, 33, 24],
];
function combatFrame(base, p) {
  const a = p.act,
    t = p.t,
    dt = p.contact;
  if (p.windThrow) {
    const u = 1 - p.windThrow.t / p.windThrow.duration;
    return u < 0.2 ? 18 : u < 0.4 ? 15 : u < 0.6 ? 4 : u < 0.8 ? 7 : 38;
  }
  if (p.holding && p.manualJump && !p.pivot) return p.vz > 3 ? 18 : 7;
  if (p.holding && p.pivot) return p.pivot > 3 ? 4 : 18;
  if (p.holding) return p.jab ? (p.jab > 7 ? 33 : p.jab > 3 ? 5 : 32) : 18;
  if (a === 'bat' || !a) return base;
  if (a === 'throw')
    return t > 16 ? 18 : t > 13 ? 32 : t > 11 ? 38 : t > 5 ? (p.roll ? 14 : 17) : t > 2 ? 15 : 12;
  if (a === 'star') {
    let pose = 0;
    for (const [at, key] of solos[selected]) if (37 - t >= at) pose = key;
    return pose;
  }
  const seq = p.basic
    ? comboArt[selected][p.combo]
    : {
        heavy: heavyKeys[selected],
        lift: [20, 32, 38, 7, 12],
        low: [14, 15, selected === 2 ? 35 : 36, 36, 15],
        dash: [13, 32, 33, p.hero.dash.pose, 14],
        back: [12, 4, 37, 16, 12],
        stomp: [8, 8, 39, 15, 12],
        air: [
          8,
          32,
          p.airMove === 'dive' ? 39 : p.airMove === 'reverse' ? 37 : selected === 2 ? 33 : 6,
          selected === 2 ? 34 : 6,
          8,
        ],
      }[a];
  if (!seq) return base;
  if (dt < 0) {
    const wind = t - p.strike;
    if (p.windup >= 5 && wind === 1) return p.basic && p.act === 'kick' ? 8 : 4;
    return seq[wind > p.windup / 2 ? 0 : 1];
  }
  if (a === 'dash' && t >= 5) return selected === 4 && t <= 12 ? 33 : t >= 14 ? seq[2] : t >= 9 ? seq[3] : 13;
  if (p.strike === 3 && t <= 5) return selected === 2 ? 32 : seq[1];
  if (t <= 1) return p.z ? 8 : 12;
  return seq[dt < Math.min(3, Math.max(1, t + dt - 3)) ? 2 : t >= 4 ? 3 : 4];
}
// Joint positions are measured in game units from the foot anchor. The cut
// follows the belt, the lower rim of a guitar, or the end of a drumstick.
// Both layers come from the musician's original art, including the tour suit.
const torsos = [
  {
    0: [-2, 49],
    4: [2, 49, [-17, 50, 5, 47, 18, 50, 25, 43]],
    5: [-1, 48, [-28, 46, -12, 49, 8, 47, 15, 51]],
    7: [-3, 44],
    11: [-4, 50, [-16, 50, 9, 48, 20, 45]],
    16: [0, 47],
    18: [-3, 46],
    19: [-7, 50],
  },
  {
    0: [-2, 48, [-20, 41, -10, 38, 2, 41, 9, 51]],
    4: [2, 49, [-15, 47, 12, 49, 20, 44]],
    5: [-4, 46, [-22, 43, -17, 41, -8, 42, 5, 47, 11, 48]],
    7: [-3, 39, [-15, 39, 5, 39, 14, 39, 17, 45]],
    11: [-3, 45, [-6, 44, 0, 39, 16, 39, 22, 44]],
    16: [-2, 44, [-22, 37, -12, 34, -1, 38, 8, 44]],
    18: [-4, 42, [-19, 43, -1, 39, 11, 39, 18, 44]],
    19: [-6, 43, [-17, 44, -10, 35, 3, 33, 12, 41]],
  },
  {
    0: [0, 48, [-26, 37, -18, 34, -4, 40, 9, 50]],
    4: [1, 47, [-15, 46, 8, 46, 18, 40, 30, 40]],
    5: [-4, 46, [-27, 40, -21, 38, -8, 40, 7, 48]],
    7: [-1, 41, [-12, 41, 8, 41, 22, 38]],
    11: [-6, 46, [-18, 45, -8, 39, 5, 34, 12, 40, 18, 47]],
    16: [-3, 43, [-27, 32, -21, 30, -5, 35, 5, 43]],
    18: [-4, 41, [-30, 32, -19, 30, -8, 35, 7, 41]],
    19: [-6, 44, [-16, 43, -6, 32, 1, 32, 11, 40]],
  },
  {
    0: [-2, 46, [-24, 37, -15, 33, -7, 37, 8, 49]],
    4: [-1, 47, [-21, 39, -13, 36, -4, 41, 9, 47]],
    5: [-3, 46, [-28, 40, -19, 35, -9, 36, 5, 46]],
    7: [-3, 40, [-25, 36, -18, 30, -10, 32, 5, 40]],
    11: [-4, 43, [-28, 37, -22, 30, -12, 30, 3, 41]],
    16: [-3, 43, [-28, 36, -22, 32, -10, 33, 5, 44]],
    18: [-5, 43, [-36, 33, -24, 29, -10, 36, 6, 43]],
    19: [-6, 44, [-19, 39, -4, 31, 5, 32, 15, 42]],
  },
  {
    0: [0, 48],
    4: [-1, 48, [-15, 48, 8, 47, 20, 42]],
    5: [-4, 48, [-36, 40, -25, 41, -13, 48, 7, 47]],
    7: [-2, 40, [-12, 41, 8, 40, 18, 38]],
    11: [0, 48],
    16: [-2, 43, [-23, 38, -13, 41, 9, 43]],
    18: [-3, 44],
    19: [-6, 47, [-18, 47, 7, 46, 25, 42]],
  },
];
// Stances: planted, step, lunge, running split, low brace and follow-through.
// Each entry gives the original cel, the hip, and the edge of the leg layer.
const stances = [
  [
    [0, -2, 49],
    [1, -6, 49, [-17, 52, 1, 51, 6, 46, 16, 39]],
    [5, -1, 48, [-28, 41, -16, 41, -11, 48, 8, 50]],
    [13, -4, 45, [-28, 35, -19, 44, 10, 46, 28, 40]],
    [12, -1, 40],
    [18, -3, 46],
  ],
  [
    [4, 2, 49, [-20, 51, 10, 52, 14, 47, 22, 32, 32, 32]],
    [3, -7, 49, [-26, 37, -12, 36, -4, 40, 4, 50, 12, 51]],
    [5, -4, 46, [-25, 40, -10, 41, 9, 48]],
    [13, -4, 45, [-24, 39, -10, 40, 9, 47]],
    [7, -3, 39, [-15, 45, 2, 42, 12, 41]],
    [18, -4, 42, [-12, 44, 0, 39, 14, 39]],
  ],
  [
    [4, 1, 47, [-12, 48, 9, 47, 14, 41, 20, 37, 30, 37]],
    [1, -6, 49, [-25, 38, -11, 39, 3, 48, 16, 51]],
    [5, -4, 46, [-24, 39, -9, 40, 5, 47]],
    [13, -4, 44, [-27, 28, -14, 31, 5, 45, 16, 44]],
    [7, -1, 41, [-15, 45, 5, 44, 13, 39, 19, 34]],
    [18, -4, 41, [-25, 31, -13, 34, 5, 43]],
  ],
  [
    [4, -1, 47, [-22, 37, -10, 39, 6, 48]],
    [1, -5, 49, [-20, 36, -9, 38, 2, 46, 9, 40, 14, 39]],
    [5, -3, 46, [-23, 34, -9, 37, 5, 47]],
    [13, -4, 43, [-26, 32, -13, 33, 3, 44]],
    [11, -4, 43, [-25, 31, -14, 31, 4, 43]],
    [18, -5, 43, [-28, 27, -14, 31, -5, 41, 4, 44]],
  ],
  [
    [0, 0, 48],
    [1, -4, 48, [-16, 48, 0, 47, 12, 43]],
    [5, -4, 48, [-30, 36, -19, 36, -11, 48, 6, 48]],
    [13, -4, 45, [-25, 39, -14, 46, 6, 45, 11, 39, 19, 35, 30, 33]],
    [12, -2, 39, [-27, 34, -14, 39, 6, 40, 17, 34, 30, 33]],
    [18, -3, 44],
  ],
];
// Choreography: [upper cel, stance] or a full silhouette for airborne,
// foreshortened and grounded moves where limbs overlap the belt.
const keysByPlayer = [
  [[0, 4], [4, 1], [5, 3], [16, 4], 8, 6, 15, [7, 2], [0, 2], 19, [11, 2], [11, 5]],
  [[0, 0], 16, [16, 3], [0, 2], 14, [5, 0], [7, 0], 7, 4, 18, 17, 19],
  [8, 6, [4, 4], 7, 14, 13, [18, 4], 17, 4, 5, 6, 15],
  [[0, 4], [4, 1], [18, 2], [16, 3], [0, 3], [5, 4], [7, 2], [7, 3], 11, 19, 17, 15],
  [[11, 4], 7, [16, 3], [5, 3], 14, [7, 0], 6, 17, 8, [11, 3], [4, 3], 15],
];
function limb(ctx, id, pose, x, z, edge, upper) {
  const y = upper ? -135 : 4;
  ctx.save();
  ctx.translate(x, z);
  ctx.beginPath();
  ctx.moveTo(-92, y);
  ctx.lineTo(-92, -edge[1]);
  for (let j = 0; j < edge.length; j += 2) ctx.lineTo(edge[j], -edge[j + 1]);
  ctx.lineTo(98, -edge.at(-1));
  ctx.lineTo(98, y);
  ctx.closePath();
  ctx.clip();
  man(pose, 0, 0, 1, 1, id, ctx);
  ctx.restore();
}
function strikeSprite(i, x, y, d, scale = 1, ctx = c) {
  if (i >= 32) {
    const k = i - 32,
      skin = costume(selected),
      suit = skin === 'suit';
    const sheet = k < 4 && !suit ? 'accents' : 'techniques';
    const index = suit ? 20 + [0, 1, 2, 3, 3, 2, 0, 1][k] : selected * 4 + (k % 4);
    const [, , w, h] = frames[sheet][index];
    const height =
      [
        [94, 89, 75, 97],
        [98, 77, 107, 73],
        [85, 68, 61, 55],
        [96, 88, 111, 74],
        [92, 79, 98, 72],
      ][selected][suit ? index - 20 : k] || [58, 87, 104, 84][k - 4] * (selected === 3 ? 1.07 : 1);
    const anchor = suit ? [0.5, 0.4, 0.5, 0.38][index - 20] : [0.5, 0.43, 0.5, 0.5, 0.36, 0.48, 0.5, 0.4][k];
    if (skin && !suit) return costumePose(skin, k + 20, x, y, height * scale, d, anchor, ctx);
    sprite(sheet, index, x, y, ((height * w) / h) * scale, d, anchor, ctx);
    return;
  }
  const id = band[selected].id,
    key = i < 20 ? i : keysByPlayer[selected][i - 20];
  if (typeof key === 'number') return man(key, x, y, d, scale, id, ctx);
  // Keep flowing hems intact, using full action cels for these outfits.
  if (dressed(selected) && (selected === 0 || selected === 4)) {
    const pose = (
      selected === 0 ? [12, 4, 5, 16, 8, 6, 15, 7, 0, 19, 11, 11] : [11, 7, 16, 5, 14, 7, 6, 17, 8, 11, 4, 15]
    )[i - 20];
    return man(pose, x, y, d, scale, id, ctx);
  }
  const [upper, stance] = key,
    [ux, uz, hem] = torsos[selected][upper];
  const [lower, lx, lz, belt] = stances[selected][stance];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(d * scale, scale);
  limb(ctx, id, lower, 0, 0, belt || [0, lz + 2], false);
  limb(ctx, id, upper, lx - ux, uz - lz + 2, hem || [0, uz - 2], true);
  ctx.restore();
}
function soloAccent(x, y, d) {
  const n = 37 - p.t,
    color = p.hero.color;
  c.save();
  c.translate(x, y);
  c.scale(d, 1);
  c.globalAlpha = clamp(p.t / 6, 0, 1);
  for (let j = 0; j < 24; j++) {
    const a = (j * Math.PI) / 12 + n * 0.13,
      u = (n + j * 3) % 18,
      b = j % 2 ? color : cream;
    if (selected === 0) {
      const r = n < 9 ? 85 - n * 7 : 25 + (n - 9) * 5;
      rect(Math.cos(a) * r, -64 + Math.sin(a) * r * 0.44, 3 + u * 0.36, 3, b);
    } else if (selected === 1) {
      const h = 10 + Math.abs(Math.sin(j * 0.47 - n * 0.39)) * 72;
      rect(14 + j * 8, -42 - h / 2, 4, h, color + '88');
      rect(14 + j * 8, -44 - h / 2, 4, 3, b);
    } else if (selected === 2) {
      const v = j * 5 - 52;
      rect(v, -52 + v * (n % 18 < 9 ? -0.74 : 0.74) + u, 9, 2, b);
    } else if (selected === 3) {
      const h = Math.sin((u * Math.PI) / 18) * (14 + (j % 6) * 7);
      rect((j - 12) * 13, -h, 5, 5, b);
      rect((j - 12) * 13, -h + 6, 3, h * 0.7, color + '88');
    } else {
      const r = 18 + (n % 9) * 11;
      rect(Math.cos(a) * r + (n % 18 < 9 ? 22 : -22), -10 + Math.sin(a) * r * 0.29, 4, 4, b);
    }
  }
  c.restore();
}
// Small aerial steps during the two rhythm solos. The foot lands on the
// existing impact ticks. Gameplay depth, invulnerability and reach stay fixed.
function soloLift() {
  if (p.act !== 'star' || (selected !== 2 && selected !== 4)) return 0;
  const t = 37 - p.t;
  if (t >= 25) return 0;
  const u = t < 7 ? t / 7 : ((t - 7) % 9) / 9;
  return Math.round((selected === 2 ? 11 : 8) * 4 * u * (1 - u));
}
function lastFall() {
  const age = fallStart - p.t,
    flightTicks = fallStart - fallLanding,
    flight = clamp(age / flightTicks, 0, 1),
    rebound = clamp((age - flightTicks) / 12, 0, 1);
  const h = 4 * flight * (1 - flight) * 49 + Math.sin(rebound * Math.PI) * 9;
  shadow(p.x, p.y, 84 - h * 0.5);
  c.save();
  c.translate(p.x, p.y - h);
  if (age < flightTicks - 1) {
    c.translate(0, -42 + flight * flight * 24);
    c.rotate(-p.dir * 1.52 * flight);
    man(9, 0, 42, p.dir, 1, p.hero.id);
  } else {
    c.rotate(p.dir * 0.13 * Math.sin(rebound * Math.PI));
    man(10, 0, 3, p.dir, 1, p.hero.id);
  }
  c.restore();
}
function drawPlayer() {
  if (!p.hp) return lastFall();
  const i = combatFrame(heroPose(), p),
    d = p.dir,
    x = p.x,
    y = p.y - p.z + (i === 0 ? Math.round(Math.sin(tick * 0.14)) : 0);
  shadow(x, p.y, 54 - p.z * 0.35);
  c.save();
  if (p.act === 'star') soloAccent(x, y, d);
  if (p.inv && !p.holding && p.act !== 'star' && p.act !== 'hurt' && (tick >> 2) % 2) c.globalAlpha = 0.8;
  if (p.act === 'dodge' || p.act === 'dash' || (p.act === 'star' && selected === 2) || (p.z && p.rebound))
    speedLines(x, y - 15, p.act === 'dodge' ? Math.sign(p.dx) || d : d, 7, p.hero.color);
  if ((p.basic && p.finisher && p.contact >= 0 && p.contact < 4) || (p.act === 'star' && selected === 2)) {
    c.save();
    c.globalAlpha = 0.22;
    strikeSprite(i, x - d * 13, y - soloLift() + 2, d);
    c.restore();
  }
  strikeSprite(i, x, y - soloLift(), d * jumpFacing(p, selected));
  if ((p.bat || (p.act === 'bat' && i === 5)) && (i <= 5 || i === 8 || i === 9)) armedPose(i, y);
  if (
    p.contact >= 0 &&
    (p.basic || ['upper', 'heavy', 'bat', 'air', 'dash', 'back', 'low', 'stomp', 'lift'].includes(p.act))
  )
    strikeTrail(x, y, d);
  if (p.landing)
    for (const dir of [-1, 1])
      for (let n = 0; n < 3; n++)
        rect(x + dir * (45 - 4 * p.landing + n * 3), y - 2 - n * 2, p.landing + 2, 2, '#efe0b68a');
  if (p.blockFx)
    for (let k = -15; k < 16; k++)
      rect(x + d * (41 - ((k * k) >> 5)), y - 47 + k * 2, 3, 3, k % 3 ? cream : p.hero.color);
  c.restore();
}
const fallenWidths = [96, 99, 119, 96, 109, 106, 38, 111, 98, 124, 111];
function proneSprite(e, x, y) {
  sprite('fallen', e.type - (e.type > 6 ? 1 : 0), x, y, fallenWidths[e.type], e.dir);
}
function drawBossFall(e) {
  const age = fallStart - e.t,
    u = age / (fallStart - fallLanding),
    lift = enemyLift(e),
    size = enemyHeight[e.type],
    bird = e.type === 8;
  shadow(e.x, e.y, (44 + u * 58) * (1 - lift / 200));
  // Match the chest across recoil, tumbling and prone cels. The gull is
  // already horizontal in its airborne pose and only needs a small bank.
  const recoil = age < (bird ? 5 : 8),
    flat = e.t <= fallLanding + 5;
  const pivot = size * (recoil ? 0.46 : bird ? 0.44 : 0.4);
  const center = size * 0.46 - ease(u, 0.45, 1) * (size * 0.46 - 19);
  const angle = recoil
    ? -age * 0.058
    : flat
      ? (1 - u) * 1.18
      : (bird ? -0.22 : 0.2) - Math.sin(Math.PI * portion(u, 0.18, 0.89)) * (bird ? 0.38 : 0.49);
  c.save();
  c.translate(Math.round(e.x), Math.round(e.y - lift - center));
  c.rotate(e.dir * angle);
  if (flat) proneSprite(e, 0, 23);
  else enemySprite({ ...e, x: 0 }, recoil ? 6 : 3, pivot);
  c.restore();
}
function drawFallen(e) {
  const bounce = tick - e.landed,
    dead = e.state === 'ko';
  const w = fallenWidths[e.type];
  c.save();
  if (dead) c.globalAlpha *= clamp(e.t / 12, 0, 1);
  shadow(e.x, e.y, w * 0.89);
  if (e.flash % 2) c.globalAlpha *= 0.65;
  const final = dead && boss(e.type);
  const rebound = Math.sin(Math.PI * clamp(bounce / (final ? 12 : 8), 0, 1));
  const y = e.y + 4 - rebound * (final ? 9 : 4);
  if (e.type === 6) {
    sprite('breakers', bounce < 8 ? 6 : e.state === 'rise' || (!dead && e.t < 8) ? 8 : 7, e.x, y, w, e.dir);
  } else {
    c.translate(e.x, y);
    if (final) c.rotate(e.dir * 0.13 * rebound);
    proneSprite(e, 0, 0);
  }
  c.restore();
}
const splitWidths = { skid: 82, slide: 95, splits: 114, crouch: 71 };
// Boss gestures use their own attack clocks. In particular the contact cel
// starts on the damage tick, including the second punch and the backhand.
function bossPose(e) {
  const { type, state: s, t } = e;
  if (type === 2) {
    if (s === 'warn') {
      if (e.charge) return t > 37 ? 4 : t > 26 ? 0 : t > 8 ? 5 : 1;
      return t > 17 ? 0 : t > 4 ? 5 : 4;
    }
    if (s === 'swing') return t > 16 ? 5 : t >= 8 ? 2 : t > 4 ? 4 : 0;
    if (s === 'rush') return [1, 4, 1, 2][Math.floor((rushTime(e) - t) / 3) % 4];
  }
  if (type === 7) {
    if (s === 'aim') {
      if (t > jawLock) return t > 53 ? 4 : 0;
      if (e.split && t <= jawGap && t > jawGap - 6) return 2;
      const wind = e.split && t > jawGap ? t - jawGap : t;
      return wind > 20 ? 0 : wind > 4 ? 5 : 1;
    }
    if (s === 'release') return t > 2 ? 2 : 4;
  }
  if (type === 8) {
    if (s === 'aim' && e.returning && t > 21) return 5;
    if (s === 'dive' || (s === 'aim' && t < 7)) return 2;
    if (s === 'aim' || s === 'walk')
      return [1, 5, 1, 2][Math.floor((s === 'aim' ? e.windup - t : tick) / 4) % 4];
  }
  if (type === 9) {
    if (s === 'aim') return t > 32 ? 4 : t > 25 ? 0 : t > 6 ? 5 : 2;
    if (s === 'release') return 7;
  }
  if (type === 10) {
    if (s === 'wait') {
      const beat = (t - 1) % 17;
      return beat >= 14 ? 0 : beat >= 8 ? 5 : beat >= 2 ? 2 : 4;
    }
    if (s === 'warn') return t > 23 ? 4 : t > 6 ? 5 : 1;
    if (s === 'rush') return t % 12 > 6 ? 1 : 2;
  }
  return null;
}
// Elbow, bottom of the sleeve cut and weapon centre, in the unscaled
// attack cel. Leave the feet and the near arm on their original anchors.
const swingJoints = {
  2: [145, 37, 80, 194, 48],
  7: [124, 45, 70, 154, 43],
  9: [133, 63, 91, 177, 63],
  10: [122, 54, 80, 175, 41],
};
function weaponGesture(e, y) {
  const { type, state, t } = e;
  const [sheet, base] = sheetFor(type);
  const [sx, sy, w, h] = frames[sheet][base + 2];
  const scale = enemyHeight[type] / frames[sheet][base][3];
  const [x, z, hem, tip, mid] = swingJoints[type];
  let angle;
  if (type === 2 && state !== 'swing') angle = 0;
  else if (type === 2) {
    const u = ease(16 - t, 0, 7);
    angle = e.secondKey ? 0.42 - 0.94 * u : -0.47 + 0.86 * u;
  } else if (type === 7) {
    const age = state === 'aim' ? jawGap - t : 8 - t;
    angle = 0.23 * Math.cos(age * 0.78);
  } else if (type === 9) angle = -0.95 + 1.86 * ease(6 - t, 0, 5);
  else angle = 0.32 * Math.sin((state === 'rush' ? t : t % 17) * 0.88);
  c.save();
  c.translate(Math.round(e.x), Math.round(y));
  c.scale(e.dir * scale, scale);
  c.translate(-w * 0.37, -h);
  // The keyring cel has six stray pixels of a different fist at its far left.
  const trim = type === 2 ? 7 : 0;
  c.drawImage(art[sheet], sx + trim, sy, x - trim, h, trim, 0, x - trim, h);
  c.drawImage(art[sheet], sx + x, sy + hem, w - x, h - hem, x, hem, w - x, h - hem);
  c.translate(x, z);
  c.rotate(angle);
  c.drawImage(art[sheet], sx + x - 8, sy, w - x + 8, hem, -8, -z, w - x + 8, hem);
  if (type === 10 || (type === 2 && state === 'swing'))
    flare(tip - x, mid - z, 10 + (t % 5), type === 10 ? '#ff69bf' : gold);
  c.restore();
}
function bossGesture(e, pose, y) {
  const { type, state: s, dir: d, x, t } = e;
  if (type === 8 && (s === 'aim' || s === 'dive' || s === 'walk')) {
    const bank = s === 'aim' && e.returning ? -0.65 * (1 - ease(30 - t, 0, 14)) : 0;
    const pitch = s === 'dive' ? 0.34 * Math.sin(Math.PI * portion(67 - t, 0, kingDiveTicks)) : 0;
    c.translate(x, y - 36);
    c.rotate(d * (bank + pitch));
    c.translate(-x, 36 - y);
  }
  if (type === 10 && (s === 'rush' || (s === 'wait' && pose === 2))) {
    c.save();
    c.globalAlpha *= 0.27;
    c.filter = 'sepia(1) hue-rotate(270deg) saturate(5)';
    enemySprite({ ...e, x: x - d * (s === 'rush' ? 22 : 10) }, pose, y);
    c.restore();
  }
  if (pose === 2 && type !== 8) weaponGesture(e, y);
  else enemySprite(e, pose, y);
  if (type === 2 && s === 'warn' && pose === 5) flare(x - d * 21, y - 98, 7 + (t % 4), gold);
  if (type === 9 && s === 'aim' && pose === 5) {
    const head = x - d * 39;
    if (t < 16) electricArc(x - d * 23, y - 67, head, y - 94, t);
    flare(head, y - 94, 5 + (25 - t) * 0.55, frost);
  }
  if (type === 10 && pose === 5 && s === 'wait') flare(x - d * 41, y - 90, 7 + (t % 4), '#ff69bf');
}
function drawEnemy(e) {
  if (e.state === 'fall') return drawBossFall(e);
  if (e.perch && (e.state === 'idle' || (e.state === 'rise' && e.t > 5))) {
    const row = [0, 1, 3, 4].indexOf(e.type),
      seated = e.perch === 'seat';
    const col = !seated
      ? 3
      : e.state === 'rise'
        ? e.t > 17
          ? 1
          : 2
        : abs(p.x - e.x) < 161 || e.t % 155 > 123
          ? 1
          : 0;
    const i = row * 4 + col,
      f = frames.waiting[i],
      h = ((row === 3 ? 103 : 92) * f[3]) / frames.waiting[row * 4 + 3][3];
    shadow(e.x, e.y, 49);
    sprite('waiting', i, e.x, e.y, (h * f[2]) / f[3], e.dir, col === 0 ? 0.39 : 0.49);
    return;
  }
  const s = e.state,
    fly = s === 'fly',
    warn = s === 'warn',
    bird = e.type === 6 || e.type === 8;
  if (s === 'down' || s === 'ko' || (s === 'rise' && e.t >= 10 && e.landed != null)) return drawFallen(e);
  const gesture = boss(e.type) ? bossPose(e) : null;
  let pose = 0;
  if (gesture != null) pose = gesture;
  else if (s === 'idle') pose = e.t % 100 < 24 ? 4 : 7;
  else if (fly) pose = e.t > 26 ? 6 : 3;
  else if (s === 'hurt') pose = e.t > 5 ? 6 : 7;
  else if (s === 'held') pose = p.jab ? 6 : 7;
  else if (s === 'dizzy' || s === 'rise') pose = e.t > 5 ? 7 : 4;
  else if (warn) pose = e.charge ? (e.t > 26 ? 4 : e.t > 8 ? 5 : 1) : e.t > 13 ? 0 : e.t > 3 ? 5 : 1;
  else if (s === 'aim') {
    if (bird) pose = e.t < 6 ? 2 : e.t < 15 ? 5 : (e.t >> 2) % 2;
    else pose = e.t > e.windup - 7 ? 4 : e.t > 3 ? 5 : 1;
  } else if (s === 'cast') pose = abs(e.tip - e.x) < 43 ? 1 : 2;
  else if (s === 'release') pose = e.t > 4 ? 2 : 4;
  else if (s === 'reel') pose = e.t > 6 && abs(e.tip - e.x) > 46 ? 2 : e.t > 3 ? 1 : 0;
  else if (s === 'rush') pose = e.t % 8 < 5 ? 2 : 1;
  else if (s === 'dive') pose = bird && e.alt > 18 ? 1 : 2;
  else if (s === 'swing') pose = e.t >= 15 ? 5 : e.t >= 12 ? 2 : !e.type && e.t >= 6 ? 5 : e.t >= 3 ? 2 : 4;
  else if (e.moving) pose = [0, 1, 4, 1][Math.floor(e.walk) % 4];
  const z = enemyLift(e);
  const lean = warn || s === 'aim' ? Math.sin(e.t * 0.3) * 2 : s === 'swing' && pose === 2 ? 4 : 0;
  const y = e.y - z - (e.alt || 0) + (pose === 0 && !boss(e.type) ? Math.sin(tick * 0.15) * 1.5 : 0);
  const slipAge = tick - e.slippedAt;
  const sliding = e.type === 1 && s === 'dizzy' && slipAge >= 0 && slipAge < 60;
  const skid = sliding
    ? slipAge < 6
      ? 'skid'
      : slipAge < 12
        ? 'slide'
        : slipAge < 43
          ? 'splits'
          : 'crouch'
    : null;
  const span = sliding ? splitWidths[skid] : 0;
  shadow(e.x, e.y, sliding ? span * 0.84 : e.type === 8 ? 67 - (e.alt || 0) * 0.52 : 46);
  if (s === 'rush' || s === 'dive') speedLines(e.x, y - 13, e.dir, 5, '#fff1c8');
  c.save();
  if (e.flash % 2) c.globalAlpha *= 0.66;
  c.translate(e.dir * lean, 0);
  if ((s === 'held' && p.windThrow) || (fly && e.arc?.toss)) {
    const w = p.windThrow;
    const u = fly ? 1 - e.t / e.arc.duration : 0;
    const angle = fly ? 1.38 + u * (e.arc.slam ? 0.2 : Math.PI * 2) : 1.38 * (1 - w.t / w.duration);
    c.translate(e.x, y - 40 + (fly ? Math.round(19 * u ** 4) : 0));
    c.rotate((fly ? -e.dir : w.x) * angle);
    c.translate(-e.x, 40 - y);
  } else if (fly && e.t < 7) {
    c.translate(e.x, y - 20);
    c.rotate(-e.dir * (7 - e.t) * 0.07);
    c.translate(-e.x, 20 - y);
  }
  if (e.type === 5 && pose === 2) {
    // Cut the fixed hook off the source pose. Its replacement travels on the chain.
    c.beginPath();
    c.rect(e.x + (e.dir > 0 ? -85 : -55), y - 121, 140, 130);
    c.clip();
  }
  if (sliding) detail(skid, e.x, e.y, span, 0, 0.5, 1, e.dir);
  else if (gesture != null) bossGesture(e, pose, y);
  else enemySprite(e, pose, y);
  c.restore();
  if (s === 'dizzy')
    for (let j = 0; j < 3; j++) {
      const a = tick * 0.14 + j * 2.094,
        x = e.x + 19 * Math.sin(a),
        h =
          y +
          5 * Math.cos(a) -
          (sliding
            ? Math.round((span * detailFrames[skid][3]) / detailFrames[skid][2]) + 6
            : bird
              ? e.type === 6
                ? 42
                : 58
              : boss(e.type)
                ? 90
                : 77);
      rect(x - 4, h - 1, 9, 3, ink);
      rect(x - 1, h - 4, 3, 9, ink);
      rect(x - 3, h, 7, 1, gold);
      rect(x, h - 3, 1, 7, cream);
    }
  if (e.loot) prop(6, e.x + e.dir * 16, y + 7, 20);
}
function drawDemo(x, y, w, angle = 0) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(angle);
  const h = Math.round(w * 0.6);
  c.drawImage(art.demo, -w / 2, -Math.round(h / 2), w, h);
  c.restore();
}
function wheel(x, y, t, r = 8) {
  c.save();
  c.translate(x, y);
  c.rotate(t * 0.015);
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.clip();
  c.drawImage(art.scenery, 31, 104, 64, 65, -r, -r, r * 2, r * 2);
  c.restore();
}

function friedPotato(x, y, angle, scale) {
  detail('fry', x, y, Math.round(5 * scale), angle, 0.5, 0.5, 1, Math.round(17 * scale));
}
// The sleepy start, startled hop and failed first flap share the crate's world anchor.
function drawGriffin(f) {
  const age = f.total - f.t;
  const flight = Math.max(0, age - 54);
  const flap = [3, 4, 5, 4][Math.floor(flight / 4) % 4];
  const frame = age < 18 ? 0 : age < 27 ? 1 : age < 46 ? 2 : age < 54 ? 1 : flap;
  const hop = 78 * ease(age, 18, 35) - 48 * ease(age, 36, 54);
  const climb = 86 * ease(flight, 0, 40) - 13 * ease(flight, 44, 53) + 18 * ease(flight, 53, 78);
  const bob = 5 * Math.sin((flight * Math.PI) / 8);
  const x = f.x + f.d * (9 * ease(age, 18, 44) + 0.06 * flight * flight);
  const y = f.y - 7 - 14 * Math.sin(Math.PI * portion(age, 0, 18)) - hop - climb - bob;
  // Align the belly across the three wing positions.
  const bottom = [444, 436, 419, 390, 390, 379][frame];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(f.d, 1);
  c.drawImage(
    art.griffin,
    (frame % 3) * 512,
    Math.floor(frame / 3) * 512,
    512,
    512,
    -33,
    -Math.round((bottom * 66) / 512),
    66,
    66
  );
  c.restore();
}
function visualJoke(f) {
  const age = f.total - f.t,
    u = age / f.total,
    d = f.d,
    a = Math.sin(u * Math.PI);
  let x = f.x,
    y = f.y;
  c.save();
  switch (f.name) {
    case 'cat':
      sprite('machinery', age < 9 || f.t < 20 ? 1 : 2, x, y, 50);
      if (age > 8 && age < 85) label(tr('GACEK MRUCZY!'), x, y - 63, 1, '#ff96b4');
      break;
    case 'hoist':
      linkLine(x, 0, x, y - u * u * 230);
      gear(34, x, y - u * u * 230, 54);
      break;
    case 'chime':
      flare(x, y, 18 * a, frost);
      break;
    case 'jaws':
      c.globalAlpha = clamp(f.t / 6, 0, 1);
      sprite('machinery', 8, x, y + 7 - Math.round(4 * a), 53);
      for (let j = -1; j <= 1; j++) {
        detail('ticket', x + j * (10 + 26 * u), y - 15 - (33 - 9 * j) * a, 11, j + d * u * 5);
      }
      break;
    case 'apple': {
      const n = Math.floor(age / 32),
        q = (age % 32) / 32;
      const dest = 319;
      if (n < 3) prop(5, x + (dest - x) * q, y + (28 - y) * q - 49 * Math.sin(q * Math.PI), 13);
      if (n === 2 || n === 3) {
        detail('bowl', dest, 38, 36, 0.05 * Math.sin(age * 0.5));
        for (let j = 0; j < n; j++) prop(5, dest - 8 + j * 8, 35, 10);
      } else if (age % 32 > 28) label(tr('KLANG!'), 337, 49, 1, gold);
      break;
    }
    case 'tooth':
      x += d * u * 76;
      y += 86 * u - 58 * a;
      detail('tooth', x, y, 10, d * u * 7);
      if (age % 9 < 3) label('+', x + 6, y - 9);
      break;
    case 'dust':
      for (let j = 0; j < 9; j++)
        rect(x + (j - 4) * 12 * u, y - a * (4 + (j % 4) * 3), 8 - 6 * u, 2, '#efe7cba8');
      break;
    case 'foam':
      for (let j = 0; j < 26; j++) {
        let k = (age + j * 13) % 31;
        oval(
          x + d * (9 - (j % 8) * u * 9) + k * Math.cos(j),
          y - k * 3 + k * k * 0.085,
          2 + (j % 3),
          2 + (j % 3),
          j % 3 ? cream : '#badee9'
        );
      }
      break;
    case 'ticket': {
      x = clamp(x, cam + 54, cam + W - 54);
      y -= 26 * a;
      c.translate(x, y);
      c.rotate(Math.sin(u * 7) * 0.15);
      const size = ease(age, 0, 12);
      c.scale(size, size);
      detail('ticket', 0, 0, 76);
      if (age > 12) label(tr('NIEWAŻNY!'), 0, -5, 1, '#ff815e');
      break;
    }
    case 'coffee': {
      const shield = enemies.find(e => e.hp && e.type === 4);
      const v = Math.min(1, u * 2);
      x += ((shield ? shield.x + shield.dir * 18 : x + d * 66) - x) * v;
      y += (shield ? shield.y - 75 - y : -40) * v - 43 * (1 - v) - 62 * Math.sin(Math.PI * v);
      detail('coffee', x, y, 24, 0.35 * Math.sin(v * 2 * Math.PI), 0.5, 1);
      if (v === 1) label(tr('BEZ CUKRU!'), clamp(x, cam + 40, cam + 390), y - 23, 1, gold);
      break;
    }
    case 'chips':
      for (let j = 0; j < 6; j++) {
        const px = x + d * 14 + (j - 3) * 20 * u,
          py = y - 40 + 31 * u - (32 + 4 * j) * a;
        const spin = (j % 2 ? 1 : -1) * (3 + j * 0.6);
        friedPotato(px, py, d * (j * 1.3 + spin * u), 0.86 + (j % 3) * 0.12);
      }
      break;
    case 'note':
      x = clamp(x, cam + 73, cam + W - 73);
      y -= 17 * a;
      c.translate(x, y);
      c.rotate(0.09 * Math.sin(u * 11) * (1 - u));
      detail('paper', 0, 0, 136, 0, 0.5, 0.5, 1, 54);
      label(tr('BAS TROCHĘ CISZEJ!'), 0, 0, 1, gold);
      break;
    case 'snap':
      for (const side of [-1, 1]) {
        c.save();
        c.translate(x + side * (14 + u * 68), y - a * 42 + u * 14);
        c.rotate(side * u * 2.7);
        c.globalAlpha = Math.min(1, (1 - u) * 4);
        for (let j = 0; j < 20; j++) {
          const dy = Math.sin(j * 0.55 + u * 8) * j * u;
          rect(-side * (13 + j), dy, 2, 3, ink);
          rect(-side * (13 + j), dy, 2, 1, '#aa6549');
        }
        c.drawImage(art.demo, side < 0 ? 0 : 90, 0, 90, art.demo.height, -14, -17, 29, 35);
        c.restore();
      }
      break;
  }
  c.restore();
}

function drawArrival(a) {
  if (a.t > 44) return;
  const { x, y, style, from } = a,
    rope = style === 'rope',
    fall = rope || style === 'drop',
    bird = style === 'swoop';
  const u = clamp(1 - a.t / 32, 0, 1),
    foot = from + (x - from) * u;
  if (rope) {
    rect(x - 2, 0, 5, y - 34, ink);
    rect(x, 0, 2, y - 35, gold);
  }
  if (a.t > 32) {
    label('!', x, y - 50, 2, tick % 8 < 4 ? gold : cream);
    return;
  }
  const lift = fall ? (y + 24) * (1 - u * u) : bird ? 135 * (1 - u) + 52 : 0;
  shadow(foot, y, fall || bird ? 16 + u * 28 : 44);
  const pose = fall ? 5 : [0, 1, 4, 1][Math.floor((32 - a.t) / 5) % 4];
  c.save();
  if (y > p.y) c.globalAlpha *= foregroundAlpha(foot, y - lift, 46);
  enemySprite({ ...a, x: foot }, pose, y - lift);
  c.restore();
}
// Rehearse each boss's signature gesture without spawning attacks in the intro.
// The landing cue is shared with the sound and rumble in bossEntrance.
function entranceMotion(e, t) {
  const body = { ...e, state: 'intro', x: e.x - cam, t };
  const from = e.dir > 0 ? -62 : W + 62;
  const travel = (from - body.x) * portion(t, 34, 68);
  let pose = t > 34 ? 1 : t > 24 ? 7 : t > 12 ? 5 : 0;
  let lift = 0;
  if (e.type === 2) {
    body.x += travel;
    if (t > 34) Object.assign(body, { state: 'rush', t: rushTime(e) - (68 - t) });
    else if (t <= 23) Object.assign(body, { state: 'swing', t: Math.max(0, t - 7) });
  } else if (e.type === 7) {
    body.x += travel;
    if (t > 34) lift = 31 * Math.sin(Math.PI * portion(t, 34, 68));
    else if (t <= 24) Object.assign(body, { state: 'release', t: ((t - 1) % 12) + 1 });
  } else if (e.type === 8) {
    body.x += travel;
    if (t > 34) {
      const age = Math.max(0, 34 + kingDiveTicks - t);
      lift = kingAltitude(age, e.y);
      Object.assign(body, { state: age ? 'dive' : 'walk', t: 67 - age });
    } else if (t <= 24) {
      body.state = 'walk';
      lift = e.alt;
    }
  } else if (e.type === 9) {
    lift = 172 * (1 - portion(68 - t, 0, 34) ** 1.4);
    if (t > 34) Object.assign(body, { state: 'aim', t: t - 34 });
    else if (t > 14) pose = 7;
  } else if (e.type === 10) {
    body.x += travel;
    body.state = t > 34 ? 'rush' : 'wait';
  }
  return { body, pose: bossPose(body) ?? pose, lift };
}
function drawEntrance(e, t, pan = 0) {
  const x = e.x - cam,
    y = e.y,
    color = ['#ffd05e', '#fb6048', '#98efff', '#ff9632', '#ff5796'][level];
  const fall = portion(68 - t, 0, 34);
  rect(0, 0, W, H, '#130d2399');
  for (let i = 0; i < 18; i++) {
    const k = (i * 67 + tick * 5) % W;
    rect(k, 34 + i * 9, 13 + (i % 4) * 10, 1, color + '55');
  }
  if (t <= 68) {
    c.save();
    c.translate(0, -pan);
    const { body, pose, lift } = entranceMotion(e, t);
    const foot = y - lift;
    shadow(body.x, y, e.type === 8 ? 67 - lift * 0.52 : 38 + fall * 52);
    if (t > 34 && e.type !== 9) speedLines(body.x, foot - 30, e.dir, 7, color);
    c.save();
    bossGesture(body, pose, foot);
    c.restore();
    if (t <= 34) {
      const age = 34 - t;
      if (age < 16) visualJoke({ name: 'dust', x, y, total: 16, t: 16 - age });
      if (e.type === 9 && age < 10) {
        const head = x + e.dir * 30;
        flare(head, y - 9, 21 - age * 2, cream);
        for (const d of [-1, 1]) electricArc(head, y - 9, head + d * (20 + age * 5), y, age);
      }
      if (e.type === 7 && t <= 24) {
        const u = ((24 - t) % 12) / 12;
        detail('ticket', x + e.dir * (57 + u * 22), y - 61 + 51 * u ** 2, 13, e.dir * u * 5);
      }
      drawSpeaker(cam);
    }
    c.restore();
  } else {
    const count = clamp(1 + Math.floor((96 - t) / 12), 0, 3);
    for (let i = 0; i < count; i++)
      label(
        ['HA!', tr('KLIK!'), tr('KRA!'), tr('BUM!'), tr('BAS!')][level],
        144 + i * 72,
        110 + (i % 2) * 18,
        2,
        cream
      );
  }
  rect(0, 0, W, 31, ink);
  rect(0, 30, W, 2, color);
  rect(0, 220, W, 23, ink);
  rect(0, 219, W, 2, color);
  label(names[e.type], 216, 10, 2, color);
  label(
    [
      tr('ODDAWAĆ KLUCZE!'),
      tr('BILECIKI DO KONTROLI!'),
      tr('MOJE FRYTKI!'),
      tr('POSŁUCHAJ ECHA!'),
      tr('TERAZ MÓJ REMIKS!'),
    ][level],
    216,
    book.music === 'godbite' ? 222 : 228,
    1,
    cream
  );
}
