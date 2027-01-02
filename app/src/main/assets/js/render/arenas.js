'use strict';
function plate(name, x = 0, y = 0, w = W, h = H) {
  c.drawImage(art[name], Math.floor(x), Math.floor(y), w, h);
}
function tramPart(sx, sy, sw, sh, x, y, w, h, mirror = false) {
  c.save();
  c.translate(x + (mirror ? w : 0), y);
  if (mirror) c.scale(-1, 1);
  c.drawImage(art.tram, sx, sy, sw, sh, 0, 0, w, h);
  c.restore();
}
function bellows(x) {
  // Recessed rubber folds below a continuous overhead rail.
  rect(x, 53, 72, 141, '#201e2a');
  for (let i = 0; i < 9; i++) {
    const u = x + 8 * i;
    rect(u + 1, 60, 6, 131, '#3f3742');
    rect(u + 1, 61, 2, 130, '#645767');
    rect(u + 4, 62, 1, 128, '#302b3b');
    rect(u, 55, 7, 5, '#514553');
    rect(u, 186, 6, 4, '#27202b');
  }
  for (const dx of [0, 66]) tramPart(29, 93, 12, 244, x + dx, 53, 6, 141);
  tramPart(213, 40, 67, 10, x, 137, 72, 5);
  tramPart(161, 307, 80, 29, x, 182, 72, 12);
}
function drivingCab(x) {
  tramPart(307, 93, 186, 143, x, 53, 108, 82);
  // Steel kick plate, padded dash, the same enamel and screws as the door.
  tramPart(312, 307, 168, 30, x, 161, 108, 33);
  for (let i = 0; i < 3; i++) tramPart(684, 247, 56, 86, x + 36 * i, 121, 36, 49);
  tramPart(309, 285, 182, 21, x, 118, 108, 12);
  for (const dx of [0, 100]) tramPart(26, 94, 15, 244, x + dx, 53, 8, 141);
  tramPart(71, 55, 44, 43, x + 9, 60, 21, 20);
  for (const dx of [16, 49]) {
    c.save();
    c.beginPath();
    c.arc(x + dx + 10, 134, 10, 0, Math.PI * 2);
    c.clip();
    c.drawImage(art.boiler, 466, 67, 51, 51, x + dx, 124, 20, 20);
    c.restore();
    for (let i = 0; i < 3; i++) {
      rect(x + dx + i * 7, 149, 6, 6, ink);
      rect(x + dx + 1 + i * 7, 150, 4, 3, ['#84e65c', gold, '#c0492c'][i]);
    }
  }
  tramPart(27, 235, 13, 74, x + 80, 106, 6, 36);
  tramPart(112, 189, 19, 30, x + 77, 102, 12, 16);
}
function carriage(n) {
  const { bays, poles } = tramPlan[n];
  for (const { part, x, w, sx, sw, mid } of bays) {
    if (part === 'J') bellows(x);
    else if (part === 'K') drivingCab(x);
    else if (part === 'G') {
      tramPart(678, 236, 74, 99, x, 53, w, 70);
      tramPart(678, 236, 74, 99, x, 123, w, 71);
      tramPart(79, 50, 37, 48, x + 7, 70, 21, 28);
    } else {
      tramPart(sx, 93, sw, 244, x, 53, w, 141, part === 'L');
      if (part === 'P' && world.wrecks.some(o => o.id === 14 && o.x === n * W + mid)) {
        tramPart(681, 236, 48, 19, x + 1, 60, 34, 65);
        for (const dx of [-12, 11]) rect(mid + dx, 65, 2, 2, ink);
      }
      // Remove the printed cushion too when the centre seat has been torn out.
      if (world.wrecks.some(o => o.id === 15 && o.x === n * W + mid)) {
        rect(mid - 17, 136, 35, 41, '#382632');
        rect(mid - 16, 138, 33, 36, '#6d403c');
        for (const dx of [-12, 11]) {
          rect(mid + dx, 142, 3, 31, '#412f34');
          rect(mid + dx, 142, 2, 2, '#d7ad85');
        }
      }
    }
  }
  tramPart(117, 0, 547, 96, 0, 0, W, 55);
  tramLife(n, tick);
  for (const u of poles) tramPart(26, 39, 15, 303, u - 4, 22, 8, 173);
  if (n === 6) {
    // Luggage shelf on the bulkhead, clear of the seat backs.
    tramPart(201, 301, 60, 7, 106, 82, 140, 5);
    prop(7, 146, 82, 32);
    prop(7, 178, 82, 30);
  }
}
function windowScene() {
  const brake = braking();
  const view = Math.floor(world.rail + cam * 0.43);
  for (let i = Math.floor(view / W); i <= Math.floor(view / W) + 1; i++) {
    c.save();
    c.translate(i * W - view + (i % 2 ? W : 0), 0);
    if (i % 2) c.scale(-1, 1);
    plate('avenue', 0, -9, W, 196);
    c.restore();
  }
  for (let j = 0; j < 3; j++)
    rect(460 - ((Math.floor(world.rail * 3) + cam + j * 188) % 550), 0, 4, 162, '#36243a');
  for (let n = Math.floor(cam / W); n <= Math.min(7, Math.floor((cam + W - 1) / W)); n++) {
    c.save();
    c.translate(n * W - cam, 0);
    tramPart(0, 342, 756, 83, 0, pavementY - 2, W, H - pavementY + 2, !!(n % 2));
    // The lowest pole ends at 195 in the original carriage.
    c.translate(0, pavementY - 195);
    carriage(n);
    c.restore();
  }
  if (brake) for (let j = 0; j < 7; j++) label('>>', 28 + j * 63, 226, 2, gold);
}
// Source coordinates throughout are in the original plates' native pixels.
// Standing height, paving and light are shared for the entire district.
const districts = [
  ['bg', 'yard', 'street'],
  null,
  ['pub', 'walk', 'fries'],
  ['vault', 'cellar', 'boiler'],
  ['quay', 'dock', 'live'],
];
const horizons = {
  bg: 355,
  street: 334,
  pub: 305,
  fries: 304,
  vault: 307,
  boiler: 307,
  quay: 298,
  live: 290,
};
const skyline = {
  yard: [320, 304, 323],
  walk: [324, 313, 306],
  cellar: [319, 298, 291],
  dock: [325, 298, 296],
};
const pavementY = lanes[0] - 4;
function piece(k, sx, sy, sw, sh, x, y, w, h, flip = false) {
  if (x + w < cam || x > cam + W) return;
  const img = typeof k === 'string' ? art[k] : k;
  c.save();
  c.translate(x + (flip ? w : 0), y);
  if (flip) c.scale(-1, 1);
  c.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  c.restore();
}
function facade(k, x, w, sx = 0, sw = art[k].width, flip = false) {
  piece(k, sx, 0, sw, horizons[k], x, 0, w, pavementY + 1, flip);
}
function vista(row, x, end, u = 0, v = 500) {
  const source = districts[level][1];
  piece(
    source,
    u * 2.508,
    418 * row + 4,
    (v - u) * 2.508,
    skyline[source][row] - 4,
    x,
    0,
    end - x,
    pavementY + 1
  );
}
function cutout(k, x, y, points, flip = false, scale = 1) {
  const s = scale * 0.57;
  c.save();
  c.translate(x, y);
  c.scale(flip ? -s : s, s);
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.clip();
  c.drawImage(art[k], 0, 0);
  c.restore();
}
// Silhouettes along the old street: branches, the kiosk and flowering ivy.
function chestnut(x, flip = false) {
  if (x < cam - 240 || x > cam + W + 240) return;
  cutout(
    'street',
    x,
    0,
    [
      0, 0, 288, 0, 263, 18, 207, 21, 192, 43, 171, 35, 144, 72, 105, 66, 79, 111, 41, 134, 30, 179, 29, 281,
      55, 322, 0, 324,
    ],
    flip,
    0.98
  );
}
function vine(x) {
  if (x < cam - 100 || x > cam + W + 90) return;
  cutout(
    'pub',
    x - 258,
    0,
    [
      375, 0, 487, 0, 469, 37, 506, 46, 484, 119, 515, 131, 522, 185, 481, 183, 473, 299, 450, 305, 442, 207,
      426, 161, 402, 149, 423, 97, 399, 59, 360, 61, 391, 33,
    ]
  );
}
function niebuszewo() {
  facade('bg', 0, W);
  vista(0, W, 1140, 0, 393);
  vista(0, 1140, 1350, 385, 500);
  vista(1, 1350, 2070);
  vista(2, 2070, 7 * W);
  facade('street', 7 * W, W);
  chestnut(W - 3);
  chestnut(W + 3, true);
  chestnut(1353, true);
  chestnut(1347);
  // The service stair and rails run behind the original station kiosk.
  chestnut(2073, true);
  chestnut(2067);
  cutout('street', 1998, 0, [26, 321, 25, 174, 90, 165, 175, 182, 178, 224, 174, 321], false, 0.96);
  chestnut(7 * W + 5, true);
  for (const x of [1140, 2492]) {
    if (x < cam - 50 || x > cam + W + 50) continue;
    cutout(
      'street',
      x - 126,
      0,
      [228, 0, 249, 0, 249, 217, 259, 220, 254, 265, 261, 321, 215, 321, 222, 266, 217, 218, 228, 215],
      false,
      0.94
    );
  }
}
function promenade() {
  facade('pub', 0, W);
  vista(0, W, 1228);
  facade('pub', 1228, 238, 342, 414);
  vista(1, 1466, 2180, 0, 486);
  vista(2, 2180, 2900);
  facade('fries', 2900, 124, 104, 219);
  facade('fries', 7 * W, W);
  vine(W);
  vine(1228);
  vine(1466);
  vine(2900);
  chestnut(2183, true);
  // Lamps continue from the pub, including over the fountain.
  const start = Math.max(436, Math.floor((cam - 436) / 216) * 216 + 436);
  for (let x = start; x < Math.min(3024, cam + W + 110); x += 4) {
    const y = 13 + Math.sin(((x - 436) * Math.PI) / 108) * 8;
    rect(x, y, 5, 1.5, ink);
    if ((x - 436) % 24 === 0) {
      const lit = (Math.floor(tick / 14) + (x - 436) / 24) % 8 < 2;
      rect(x, y + 1, 3, 4, ink);
      rect(x, y + 3, 3, 3, lit ? cream : gold);
      rect(x + 1, y + 3, 1, 2, cream);
      if (lit) oval(x + 1, y + 4, 5, 5, '#ffdc733b');
    }
  }
}
function shelter() {
  facade('vault', 0, W);
  vista(0, W, 1256);
  facade('vault', 1256, 192, 0, 332);
  vista(1, 1448, 2170);
  vista(2, 2170, 7 * W);
  facade('boiler', 7 * W, W);
  for (const x of [W, 1256, 1448, 2170, 7 * W]) {
    if (x < cam - 100 || x > cam + W + 100) continue;
    // Paired riveted arches and their curved overhead brackets.
    for (const d of [-1, 1])
      cutout(
        'boiler',
        x,
        0,
        [0, 0, 170, 0, 170, 14, 125, 18, 74, 45, 47, 83, 43, 128, 35, 132, 35, 286, 50, 290, 50, 312, 0, 312],
        d < 0
      );
  }
  // Connect the overhead steel beam across the warehouse.
  for (let x = 1448; x < 2170; x += 180) piece('boiler', 182, 0, 273, 15, x, 0, Math.min(180, 2170 - x), 8);
}
function harbour() {
  facade('quay', 0, W);
  vista(0, W, 1296);
  vista(1, 1296, 2220);
  vista(2, 2220, 3024);
  facade('live', 7 * W, W);
  // Keep one waterline with the original reflections and mooring chains.
  for (let j = 1; j <= 4; j++) {
    const x = j * W;
    if (x >= 2220) break;
    piece('quay', 0, 221, 756, 78, x, 131, W, 47, !!(j % 2));
  }
  piece('quay', 0, 221, 105, 78, 2160, 131, 60, 47);
  for (const x of [W, 1296, 2220, 3024]) {
    if (x < cam - 125 || x > cam + W + 125) continue;
    if (x < 2000) {
      // The old tower cranes sit in front of the distant harbour.
      cutout(
        'quay',
        x - 92,
        0,
        [
          92, 224, 118, 148, 104, 144, 107, 94, 136, 82, 163, 58, 224, 0, 252, 0, 167, 90, 186, 96, 189, 144,
          177, 154, 219, 224,
        ]
      );
    } else {
      piece('live', 0, 0, 48, 304, x - 14, 0, 28, 181);
      piece('live', 66, 0, 240, 26, x, 0, 123, 14);
      piece('live', 66, 0, 240, 26, x - 123, 0, 123, 14, true);
    }
  }
}
function paving() {
  const [from, , to] = districts[level];
  for (let n = Math.floor(cam / W); n <= Math.min(7, Math.floor((cam + W - 1) / W)); n++) {
    const k = !level ? 'street' : level === 4 && n >= 5 ? to : from;
    const y = horizons[k] + (k === 'live' ? 20 : 0),
      w = art[k].width;
    // Use the centre paving run. Avoid the wheels and truss feet in the plates.
    piece(k, 0, y, w, art[k].height - y, n * W, pavementY, W, H - pavementY, false);
  }
  if (!level && cam < 130) {
    // The front tyre and bumper project into the playable lane.
    c.save();
    c.beginPath();
    c.moveTo(0, 177);
    c.lineTo(99, 177);
    c.lineTo(99, 181);
    c.lineTo(37, 185);
    c.lineTo(26, 208);
    c.lineTo(0, 211);
    c.closePath();
    c.clip();
    c.drawImage(art.bg, 0, 355, 864, 131, 0, 177, W, 66);
    c.restore();
  }
  if (level === 4 && cam > 4 * W - 52 && cam < 6 * W) {
    // The wooden stage starts with a metal access ramp.
    c.save();
    c.translate(5 * W + 59, 177);
    c.transform(1, 0, -0.55, 1, 0, 0);
    c.drawImage(art.quay, 510, 298, 240, 127, -120, 0, 120, 66);
    c.drawImage(art.live, 90, 322, 142, 103, 0, 0, 78, 66);
    c.drawImage(art.live, 0, 128, 26, 109, -8, 0, 16, 66);
    c.restore();
  }
}
function routeBackground() {
  if (level === 1) {
    windowScene();
    return;
  }

  c.save();
  c.translate(-cam, 0);
  [niebuszewo, null, promenade, shelter, harbour][level]();
  paving();
  if (!level && cam < 106 && world?.vanDamage) drawVanDamage(world.vanDamage);
  for (let n = Math.floor(cam / W); n <= Math.min(7, Math.floor((cam + W - 1) / W)); n++) {
    c.save();
    c.translate(n * W, 0);
    streetLife[level](n, tick);
    c.restore();
  }
  c.restore();
  if (level === 3) {
    for (const x of [-cam, (bossPanel + 1) * W - 15 - cam]) {
      rect(x, 0, 15, 229, ink);
      for (let j = 0; j < 19; j++) rect(x + 1, j * 12, 13, 11, j % 3 ? '#793a30' : '#64302d');
    }
  }
}
function gear(id, x, y, w) {
  sprite(
    'gear',
    id - 12,
    x,
    y,
    w ||
      [58, 22, 35, 39, 28, 47, 63, 12, 15, 20, 29, 30, 30, 45, 12, 47, 48, 38, 53, 22, 20, 21, 54, 60, 44][
        id - 12
      ]
  );
}
function drawFixture(a) {
  const { x, y, weapon, hp } = a;
  if (weapon === 'tree') {
    shadow(x, y, 28);
    if (hp) sprite('scenery', 3, x, y - 9, 48);
    sprite('scenery', 11, x, y, 29);
  } else if (weapon === 'gutter') {
    const top = y - 47;
    rect(x - 8, top, 12, 48, '#543241');
    rect(x - 6, top, 9, 47, level ? '#ab5750' : '#b57659');
    if (hp) sprite('scenery', 7, x, y, 22);
    else rect(x - 8, top, 12, 3, ink);
    const dx = x + (hp ? 8 : -2),
      dy = (tick % 36) ** 2 / 26;
    rect(dx, hp ? y - 3 + dy * 0.28 : top + dy, 2, 3, '#a1f4ff');
    if (dy > 38) for (const d of [-1, 1]) rect(dx + d * 4, y + 3, 3, 1, '#a1f4ff');
  } else {
    oval(x, y, 12, 5, '#482b35');
    oval(x, y - 1, 9, 3, ink);
    if (hp) sprite('scenery', 4, x + 2, y, 22);
  }
}
// Split the car at its pillars so the hood and roof crumple independently.
function drawFiat(a, x, y) {
  const wreck = !a.hp,
    bad = a.hp <= 3;
  shadow(x, y, 116);
  c.save();
  c.translate(x, y);
  if (wreck) c.drawImage(art.wreck, -60, -63, 120, 63);
  else if (!bad) sprite('scenery', 0, 0, 0, 120);
  else {
    const part = (sx, sy, sw, sh, dx, dy, w, h) => c.drawImage(art.scenery, sx, sy, sw, sh, dx, dy, w, h);
    const base = 35;
    part(0, 87, 284, 84, -60, -base, 120, base);
    part(0, 0, 204, 87, -60, -base - 29, 86, 29);
    c.save();
    c.translate(26, -base);
    c.rotate(-0.14);
    part(204, 0, 80, 87, -1, -30, 34, 35);
    c.restore();
    rect(30, -base - 2, 18, 5, ink);
    rect(35, -base - 4, 9, 3, '#574351');
  }
  if (!wreck && a.hp < durability[FIAT]) {
    // Dented door, exposed metal and a spiderweb in the side window.
    for (let j = 0; j < 7; j++) {
      const w = 12 - abs(j - 3) * 3;
      rect(-3 - w, j - 34, w * 2, 2, j < 4 ? '#752f29' : '#ffb44c');
      rect(-3 - w, j - 34, w + 3, 1, ink);
    }
    const cy = bad ? -49 : -55;
    for (let j = -7; j <= 7; j++) {
      rect(2 + j, cy + Math.round(j * 0.68), 2, 1, '#ebffff');
      rect(3 + Math.round(j * 0.46), cy - j, 1, 2, '#bdeaff');
    }
    rect(1, cy - 2, 5, 5, ink);
  }
  if (bad) {
    c.translate(40 - 82, (wreck ? -34 : -39) - 131);
    engineSmoke(tick);
  }
  c.restore();
}
function drawDamage(a, x, y) {
  const wood = [0, 12, 30].includes(a.id);
  const top = y - ([18, 28].includes(a.id) ? 49 : a.id === 34 ? 28 : 32);
  const severe = a.hp <= 1 && durability[a.id] > 2;
  for (let j = 0; j < (severe ? 19 : 13); j++) {
    const dx = x + Math.floor(j / 4) * 3 - (j % 4) * 2;
    rect(dx - 4, top + j, 5, 2, ink);
    rect(dx, top + j, 2, 1, wood ? '#ffcd72' : '#eee6cc');
    if (j > 6 && j < 12) rect(x + 5 - j, top + j + 1, 3, 2, ink);
  }
  if (severe) {
    rect(x - 9, top + 7, 10, 6, ink);
    rect(x - 7, top + 13, 8, 2, '#995348');
  }
}
// Native crops. The motor's axle is at (108,159) in its 236 x 364 crop.
const crossingParts = [
  [122, 59, 186, 355],
  [493, 46, 236, 364],
  [834, 200, 406, 55],
  [4, 556, 400, 199],
  [431, 527, 379, 230],
  [835, 542, 408, 215],
  [0, 927, 405, 247],
  [415, 930, 412, 241],
  [847, 925, 392, 254],
];
// Recolour the lit glass only, keeping the original bevels and reflections.
function greenLens(sx, sy, sw, sh, x, y, w, h) {
  c.save();
  c.beginPath();
  c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  c.clip();
  c.filter = 'hue-rotate(121deg) brightness(1.35)';
  c.drawImage(art.crossing, sx, sy, sw, sh, x, y, w, h);
  c.restore();
}
function drawCrossing(a) {
  const span = a.span || 54,
    x = a.x + span / 2,
    y = a.y,
    open = a.raisedAt != null;
  const u = open ? ease(tick - a.raisedAt, 0, 38) : 0;
  shadow(x, y, 28);
  c.drawImage(art.crossing, ...crossingParts[1], x - 12, y - 43, 28, 43);
  c.save();
  c.translate(x + 1, y - 24);
  c.rotate(u * 1.5 + (a.hp === 1 && !open ? -0.15 : 0));
  c.drawImage(art.crossing, ...crossingParts[2], -span, -4, span + 3, 8);
  c.drawImage(art.crossing, 579, 182, 50, 51, -3, -3, 6, 6);
  c.restore();
  if (open) {
    greenLens(583, 52, 68, 60, x - 1, y - 43, 8, 8);
  } else if (tick % 48 < 21) glint(x + 3, y - 40, 3, '#ffb03b');
}
function switchPanel(x, y, used) {
  shadow(x, y, 27);
  c.drawImage(art.crossing, ...crossingParts[0], x - 12, y - 46, 24, 46);
  if (level === 2) {
    rect(x - 9, y - 41, 16, 15, '#261623');
    rect(x - 8, y - 40, 14, 14, '#5b3030');
    drawMaskEmblem(x - 1, y - 34, 16, used ? 0 : 4);
    rect(x - 7, y - 25, 12, 2, ink);
    if (!used) rect(x - 6, y - 24, 10, 1, gold);
    return;
  }
  if (level === 3) {
    steamPlaque(tr('ODCIĘCIE PARY'), x, y - 57, used ? '#80e9c2' : '#f1b176');
    if (!used) glint(x - 3, y - 36, 2, '#fff0bd');
  }
  if (used) {
    greenLens(160, 104, 86, 86, x - 7, y - 40, 11, 11);
  } else if (!level && tick % 64 < 12) glint(x - 4, y - 37, 2);
}
function steamPlaque(text, x, y, tint) {
  const width = text.length * 6 + 13;
  rect(x - width / 2, y - 2, width, 13, ink);
  rect(x - width / 2 + 1, y - 1, width - 2, 1, '#9a7062');
  rect(x - width / 2 + 1, y, width - 2, 10, '#493139');
  rect(x - width / 2 + 3, y + 4, 1, 2, '#d6a177');
  rect(x + width / 2 - 4, y + 4, 1, 2, '#d6a177');
  label(text, x, y, 1, tint);
}
function wreckPart(id) {
  if (id === BIKE) return 6;
  if (id === 2) return 4;
  if (id === 28) return 8;
  if (id === 7 || id === 15 || id === 17 || id === 18) return 5;
  if (id === 0 || id === 30 || id === 12) return 3;
  return 7;
}
// Jagged edges and different cuts of the parent material for spinning shards.
function drawShard(part, x, y, angle, w, variant = 0) {
  const [sx, sy, sw, sh] = crossingParts[part];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(angle);
  c.scale(w / 12, w / 12);
  c.beginPath();
  c.moveTo(-6, 2);
  c.lineTo(-3, -3);
  c.lineTo(1, -2);
  c.lineTo(6, -4);
  c.lineTo(4, 1);
  c.lineTo(0, 3);
  c.closePath();
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.stroke();
  c.clip();
  c.drawImage(
    art.crossing,
    sx + sw * (0.1 + (variant % 3) * 0.25),
    sy + sh * (0.31 + (variant % 2) * 0.18),
    sw * 0.25,
    sh * 0.35,
    -6,
    -4,
    12,
    8
  );
  c.restore();
}
// Native crops. Heights and cuts are measured from the top of each sprite.
const landmarkFrames = [
  [370, 18, 256, 715],
  [815, 18, 315, 722],
  [32, 782, 171, 231],
  [215, 786, 175, 227],
  [402, 782, 181, 231],
  [592, 786, 181, 227],
  [785, 786, 171, 227],
  [969, 782, 182, 231],
  [1165, 786, 114, 227],
  [1294, 786, 197, 227],
];
const frygaCuts = [0, 47, 92, 145, 189, 238, 290, 312, 370, 394, 444, 468, 495, 535, 558, 587, 624, 675];
const bronzeCuts = [0, 123, 232, 331, 427, 519, 614];
function drawLandmark(a, age) {
  const tower = a.id === FRYGA,
    letter = a.id === LETTER,
    index = letter ? 2 + (a.order ?? 0) : tower ? 0 : 1;
  const [sx, sy, sw, sh] = landmarkFrames[index];
  // Four metres beside a standing 94 px musician.
  const h = tower ? 204 : letter ? 57 : 122,
    w = Math.round((h * sw) / sh);
  shadow(a.x, a.y, tower ? 31 : w);
  c.save();
  c.translate(a.x, a.y);
  const cuts = tower ? frygaCuts : letter ? [0, 55, 116, sh - 56] : bronzeCuts;
  const base = cuts.at(-1),
    foot = Math.round((h * (sh - base)) / sh);
  c.drawImage(art.landmarks, sx, sy + base, sw, sh - base, -w / 2, -foot, w, foot);
  if (age == null) {
    const damage = durability[a.id] - a.hp;
    const lean = letter ? (a.order % 2 ? -1 : 1) * 0.09 : tower ? 0.014 : -0.025;
    c.translate(0, -foot);
    c.rotate(lean * damage + Math.sin(a.shake * 1.8) * a.shake * 0.005);
    c.translate(0, foot);
    c.drawImage(art.landmarks, sx, sy, sw, base, -w / 2, -h, w, h - foot);
    if (damage) {
      const offset = letter ? [6, 4, -5, 4, -5, -5, 4, 5][index - 2] : tower ? 0 : 4;
      drawDamage(a, offset, letter ? -7 : tower ? -28 : -23);
      if (damage >= 2) drawDamage(a, -4, tower ? -79 : -53);
    }
    c.restore();
    return;
  }
  // Keep the foot, granite plinth or steel pedestal anchored. The rings separate
  // at their actual seams. The bronze and letters break into smaller pieces.
  for (let j = 0; j < cuts.length - 1; j++) {
    const top = cuts[j],
      size = cuts[j + 1] - top,
      height = (size * h) / sh,
      start = h - ((top + size / 2) * h) / sh,
      dir = (j + (a.order || 0)) % 2 ? 1 : -1,
      u = clamp(age / (15 + Math.sqrt(start) * 1.9), 0, 1),
      spread = letter ? 10 : tower ? 50 : 34,
      dx = dir * (0.25 + ((j * 7 + 4) % 13) / 16) * spread,
      rest = 3 + (j % 4) * 2,
      lift = start * (1 - u * u) + rest * u * u + 76 * u * (1 - u);
    c.save();
    c.translate(Math.round(dx * u * (2 - u)), -Math.round(lift));
    c.rotate(dir * (Math.PI * 2 + 0.12 * (j % 4)) * (tower ? u * u : u));
    const scale = 1 - u * (tower ? 0.29 : 0.55);
    c.scale(scale, scale);
    c.drawImage(art.landmarks, sx, sy + top, sw, size, -w / 2, -height / 2, w, height);
    c.restore();
  }
  c.restore();
}
function drawWreck(a) {
  const age = tick - a.brokenAt;
  if (landmark(a.id)) return drawLandmark(a, age);
  if (a.id === FIAT) {
    drawFiat(a, a.x, a.y);
    return;
  }
  const part = wreckPart(a.id),
    w = a.id === BIKE ? 65 : a.id === BIN ? 32 : a.id === 36 ? 68 : 47;
  const h = Math.round(w * (part === 6 ? 0.46 : 0.36));
  shadow(a.x, a.y, w);
  if (age < 12 && a.id !== 36 && a.id !== 28) {
    c.save();
    c.translate(a.x, a.y);
    c.rotate(0.012 * age);
    c.scale(1, 1 - age * 0.055);
    drawObject({ ...a, x: 0, y: 0, hp: 1, shake: age }, null);
    c.restore();
  } else {
    c.drawImage(art.crossing, ...crossingParts[part], a.x - Math.round(w / 2), a.y - h + 2, w, h);
    if (a.span)
      for (const d of [-1, 1]) {
        c.drawImage(
          art.crossing,
          ...crossingParts[2],
          a.x + (d * a.span) / 4 - a.span / 5,
          a.y - 7 + d * 2,
          a.span * 0.4,
          6
        );
      }
  }
  if (a.id === 36) return;
  for (let j = 0; j < 7; j++) {
    const u = Math.min(1, age / (18 + j * 2)),
      d = j % 2 ? 1 : -1;
    const x = a.x + d * (13 + 4 * j) * u;
    const y = a.y - 3 + (j % 3) * 2 - 21 * (1 - u) - (19 + j * 3) * 4 * u * (1 - u);
    drawShard(part, x, y, d * (j + u * 5), 6 + (j % 4), j);
  }
}
function pickupLift(a) {
  return !a.fixed && [4, 5, 6, 11, 16, 20, 21].includes(a.id) ? 4 + Math.sin(tick * 0.11) * 2 : 0;
}
function recordLift() {
  return 6 + Math.sin(tick * 0.09) * 3;
}
function drawObject(a, target) {
  if (landmark(a.id)) return drawLandmark(a);
  const i = a.id,
    lift = pickupLift(a);
  let x = a.x + (a.shake % 2) * 3,
    y = a.y - lift;
  if (a.spillFrom != null && a.ready > tick) {
    const u = clamp((tick - a.spillAt) / awningImpact, 0, 1);
    const px = a.spillFrom + (a.x - a.spillFrom) * u;
    shadow(px, a.y, 13);
    c.save();
    c.translate(Math.round(px), Math.round(a.y - 28 * Math.sin(u * Math.PI)));
    c.rotate(Math.sign(a.x - a.spillFrom) * 0.7 * Math.sin(u * Math.PI));
    prop(i, 0, 0);
    c.restore();
    return;
  }
  if ((i === 11 || i === 16) && a.ready > tick) {
    const u = 1 - (a.ready - tick) / (fallStart - fallLanding);
    shadow(x, a.y, 19);
    c.save();
    c.translate(x + 16 * Math.sin(u * Math.PI * 2), y - 10 - 50 * (1 - u) - 46 * Math.sin(u * Math.PI));
    c.rotate(u * Math.PI * 2);
    prop(i, 0, 10);
    c.restore();
    return;
  }
  if (!level && a.barrier) return drawCrossing(a);
  if (i === RECORD) {
    shadow(x, y, 32);
    y -= recordLift();
    oval(x + 7, y - 12, 12, 12, ink);
    oval(x + 7, y - 12, 6, 6, gold);
    const angle = tick * 0.08;
    for (let j = 7; j < 11; j++) rect(x + 7 + j * Math.cos(angle), y - 12 + j * Math.sin(angle), 1, 2, cream);
    rect(x - 17, y - 25, 26, 26, ink);
    rect(x - 16, y - 24, 24, 24, gold);
    sprite('covers', level, x - 4, y - 1, 22);
    if (a !== target) label(tr('PŁYTA'), x, y - 38, 1, gold, true, 1);
    return;
  }
  if (level === 1 && (i === 13 || i === SWITCH)) {
    rect(x - 9, y - 75, 18, 24, ink);
    if (i === SWITCH) c.drawImage(art.crossing, 128, 60, 178, 200, x - 10, y - 75, 20, 23);
    else gear(13, x, y - 52, 20);
    rect(x - 5, y - 50, 10, 3, a.usedAt != null ? '#7aff9f' : i === SWITCH ? '#ff634d' : '#7aeaf1');

    return;
  }
  if (i === 14) {
    rect(x - 16, y - 138, 32, 56, ink);
    rect(x - 15, y - 137, 30, 54, '#92392c');
    gear(14, x, y - 105, 30);
    label('5 ZŁ', x, y - 98, 1, cream);
    if (a.hp === 1) {
      rect(x - 9, y - 109, 15, 3, ink);
      rect(x + 4, y - 113, 5, 4, cream);
    }
    return;
  }
  if (i === 15) {
    // The carriage already has the upholstery. Leave the listener's shoes
    // in front of the adjacent cushion, including while it shakes.
    const inset = a.x === 3 * W + tramPlan[3].windows[0].mid ? 9 : 0;
    if (!inset) tramPart(187, 236, 57, 70, x - 17, y - 63, 34, 41);
    rect(x - 15 + inset, y - 35, 30 - inset, 2, gold);
    if (a.hp === 1) drawDamage(a, x, y - 23);
    return;
  }
  if (i === 22 && level === 3) {
    shadow(x, a.y, 33);
    c.save();
    if (world.ventOff) c.globalAlpha *= 0.7;
    gear(22, x, y, 32);
    c.restore();
    steamPlaque(tr('ZMIANA PASA'), x, y - 42, world.ventOff ? '#b9a2a3' : '#a9ebe3');
    return;
  }
  if (i === SWITCH) {
    if (level === 4) {
      shadow(x, y, 46);
      sprite('machinery', a.usedAt != null ? 5 : 4, x, y, 48);
      return;
    }
    switchPanel(x, y, a.usedAt != null);

    return;
  }
  if (i === FIAT) {
    drawFiat(a, x, y);
    return;
  }
  const w = weapons[a.weapon];
  if (i !== 36 && !a.fixed) shadow(x, a.y, i === BIKE ? 62 : [5, 6, 16, 20, 21, 33].includes(i) ? 15 : 35);
  if (a.fixed) drawFixture(a);
  else if (i === BIN || i === BIKE) {
    c.save();
    c.translate(x, y);
    if (a.v) c.rotate(Math.sign(a.v) * (i === BIKE ? 0.08 : 0.18) * Math.sin(tick * 0.56));
    sprite('scenery', i === BIKE ? 1 : 2, 0, 0, i === BIKE ? 71 : 38, Math.sign(a.v) || 1);
    c.restore();
  } else if (w?.frame) {
    const flop = a.weapon === 'fish' ? Math.max(0, Math.sin(tick * 0.17)) : 0;
    const [, , width, height] = frames.scenery[w.frame];
    c.save();
    c.translate(x, y - (w.vertical ? width : height) / 4 - flop * 9);
    c.rotate(a === world.spud ? tick * 0.17 : flop * 0.78 - 0.12);
    if (w.vertical) c.rotate(Math.PI / 2);
    sprite('scenery', w.frame, 0, height / 4, width / 2);
    c.restore();
  } else if (a.weapon === 'chain') gear(24, x, y, 35);
  else if (a.weapon) weaponSprite(a.weapon, a.x - w.length / 2 + 4, a.y - lift - 6, 1, -0.23);
  else if (a.pickle) {
    const u = a.droppedAt == null ? 1 : clamp((tick - a.droppedAt) / 27, 0, 1);
    detail(
      'pickle',
      x + Math.sin(2 * Math.PI * u) * 20,
      y - 5 - 43 * (1 - u) - 38 * Math.sin(Math.PI * u),
      21,
      u * Math.PI * 2
    );
  } else if (i === 0 && (level === 1 || level === 3)) {
    sprite('harbourart', a.hp === 1 ? 9 : 8, x, y, 48);
  } else if (i === 18 && a.open > 0) gear(18, x, y, 86);
  else if (i === 17 && a.up) {
    c.save();
    c.translate(x, y - 23);
    c.rotate(Math.PI / 2);
    gear(i, 0, 24);
    c.restore();
  } else if (i === 36) {
    if (!wave) c.drawImage(art.gear, ...frames.gear[24], x - 34, 64, 71, 116);
    else gear(i, x, y, 66);
  } else if (i === 23) gear(i, x, y, [39, 29, 22][a.order]);
  else if (i === 33 && level === 2) sprite('machinery', a === target || tick % 148 > 72 ? 1 : 0, x, y, 50);
  else if (i === 30) gear(29, x, y, 48);
  else if (i === 29) drawDemo(x, y - 18, 58);
  else prop(i === 2 && a.hp < 3 ? 3 : i === 0 && a.hp < 2 ? 1 : i, x, y);
  if (i !== 0 && (a.hp < durability[i] || a.brokenAt != null) && !a.up) drawDamage(a, x, y);
  if (i === 27) label(a.dir === 1 ? '>>' : '<<', x, y - 22);
  if (i === 23 && !wave) label(String(a.order + 1), x, y - 42, 1, a.order < world.pipes ? '#8cff95' : gold);
  if (i === 30 && !a.brokenAt) label(tr('KAKAO'), x, y - 51, 1, gold);
  if (i === 29) label(tr('CIOS'), x, y - 49, 1, gold);
  if (i === 11 || (i === 16 && a !== target)) interactionIcon(a);
  if (i === 33 && !level && a.ready !== Infinity) label('?', x, y - 34, 1, gold);

  if (w?.frame && !p.bat && tick % 70 < 16) {
    const dx = x + 9,
      dy = y - (a.fixed && a.weapon === 'tree' ? 53 : 21);
    rect(dx - 3, dy, 7, 1, gold);
    rect(dx, dy - 3, 1, 7, cream);
  }
}
const interactionMarks = [
  [
    '......##......',
    '.....#ww#.....',
    '....#wwww#....',
    '...#wwgggg#...',
    '..#wwgggggg#..',
    '.#wwgggggggg#.',
    '#wggggggggggo#',
    '####gggggg####',
    '...#wggggo#...',
    '...#wggggo#...',
    '...#ggggoo#...',
    '...#oooooo#...',
    '....######....',
  ],
  [
    '....###.......',
    '...#wwg#......',
    '...#wgg#......',
    '...#wgg###....',
    '...#wgg#wg##..',
    '...#wgg#wg#g#.',
    '##.#wggggggg##',
    '#w##wgggggggo#',
    '#wwgggggggggo#',
    '.#wgggggggggo#',
    '..#ggggggggo#.',
    '...#ooooooo#..',
    '....#######...',
  ],
];
// Visible heights above the sprite anchor, including any label above the object.
const objectHeights = {
  2: 51,
  5: 15,
  6: 18,
  11: 28,
  12: 53,
  13: 27,
  16: 20,
  17: 47,
  20: 21,
  21: 17,
  22: 32,
  27: 32,
  35: 53,
  [BIN]: 45,
  [BIKE]: 47,
};
const droppedHeights = {
  board: 21,
  bar: 21,
  knife: 13,
  pipe: 20,
  chain: 24,
  oar: 22,
  bottle: 10,
  can: 10,
  tree: 55,
  stone: 15,
  buoy: 36,
  gutter: 26,
  potato: 17,
  wrench: 22,
  cymbal: 19,
};
function interactionTop(a) {
  const i = a.id;
  if (i === RECORD) return a.y - recordLift() - 25;
  if (level === 1 && (i === 13 || i === SWITCH)) return a.y - 75;
  if (i === SWITCH) return a.y - (level === 3 ? 59 : level === 4 ? 44 : 46);
  if (i === 22 && level === 3) return a.y - 44;
  if (i === 36) return wave ? a.y - 84 : 64;
  if (i === 33) return a.y - (level === 2 ? 42 : level ? 27 : 35);
  if (i === 23) return a.y - (wave ? [35, 26, 20][a.order] : 43);
  if (i === 18) return a.y - (a.open > 0 ? 85 : 62);
  if (a.fixed) return a.y - (a.weapon === 'tree' ? 69 : a.weapon === 'gutter' ? 49 : 15);
  const y = a.y - pickupLift(a);
  if (a.weapon === 'fish') return y - 20 - 16 * Math.max(0, Math.sin(tick * 0.17));
  return y - (droppedHeights[a.weapon] ?? objectHeights[i] ?? 22);
}
function interactionIcon(a) {
  if (level === 2 && a.id === SWITCH) {
    const x = a.x,
      y = a.y - 84 + Math.round(2 * Math.sin(tick * 0.14));
    rect(x - 15, y - 10, 30, 20, ink);
    rect(x - 13, y - 9, 26, 18, '#58322a');
    rect(x - 12, y - 8, 24, 16, '#2b192b');
    rect(x - 3, y + 9, 6, 2, ink);
    rect(x - 1, y + 11, 2, 2, ink);
    drawMaskEmblem(x, y, 22, 4);
    return;
  }
  const take = loosePickup(a) || a.id === 11 || a.id === 16;
  const mark = interactionMarks[take ? 0 : 1];
  const x = Math.round(a.x) - 7,
    y = Math.round(interactionTop(a) - mark.length - 4 + 2 * Math.sin(tick * 0.14));
  const colors = { '#': ink, w: cream, g: gold, o: '#da6725' };
  mark.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] !== '.') rect(x + i, y + j, 1, 1, colors[row[i]]);
  });
}
function sheetFor(t) {
  return t === 6
    ? ['items', 8]
    : t < 3
      ? ['foes', 4 * t]
      : t < 6
        ? ['crew', (t - 3) * 4]
        : ['bosses', (t - 7) * 4];
}
const enemyHeight = [88, 88, 111, 86, 94, 94, 32, 104, 89, 113, 102];
function enemySprite(e, pose, y) {
  const [sheet, index] = sheetFor(e.type);
  if (e.type === 2 && pose === 2) return weaponGesture(e, y);
  if (e.type === 6) {
    c.save();
    c.translate(Math.round(e.x), Math.round(y - 17));
    c.rotate(
      e.dir * (pose === 3 ? e.t * 0.21 : pose === 2 ? 0.55 : pose === 6 ? -0.6 : pose === 7 ? 1.1 : 0)
    );
    sprite('items', 8 + ((tick >> (pose === 5 ? 2 : 3)) % 2), 0, 17, 44, -e.dir);
    c.restore();
    return;
  }
  const h = enemyHeight[e.type];
  if (pose >= 4) {
    const key = e.type < 3 ? 'reactone' : e.type < 6 ? 'reacttwo' : 'reactthree';
    const n = (e.type < 3 ? e.type : e.type < 6 ? e.type - 3 : e.type - 7) * 4 + pose - 4,
      a = frames[key][n];
    sprite(
      key,
      n,
      e.x,
      y,
      (h * (pose === 7 ? (e.type === 8 ? 0.52 : 0.74) : pose === 6 ? 0.92 : 0.98) * a[2]) / a[3],
      e.dir,
      pose === 5 ? 0.58 : 0.5
    );
    return;
  }
  const w = (frames[sheet][index + pose][2] * h) / frames[sheet][index][3];
  sprite(sheet, index + pose, e.x, y, w, e.dir, pose === 2 && e.type !== 8 ? 0.37 : 0.5);
}
function electricArc(x, y, endX, endY, phase) {
  const steps = 12;
  c.save();
  c.beginPath();
  c.moveTo(x, y);
  for (let i = 1; i < steps; i++) {
    const offset = Math.sin(i * 31.7 + phase * 2.9) * 7;
    c.lineTo(
      Math.round(x + ((endX - x) * i) / steps + offset * 0.55),
      Math.round(y + ((endY - y) * i) / steps + offset)
    );
  }
  c.lineTo(endX, endY);
  c.strokeStyle = '#1f8cff';
  c.lineWidth = 4;
  c.stroke();
  c.strokeStyle = '#ddffff';
  c.lineWidth = 1.5;
  c.stroke();
  c.restore();
}
function gateDebris(f) {
  const age = f.total - f.t,
    [sx, sy, sw, sh] = frames.gear[24];
  const width = wave ? 66 : 71,
    height = wave ? 84 : 116;
  for (let i = 0; i < 12; i++) {
    const col = i % 3,
      row = Math.floor(i / 3),
      vx = (col - 1) * 1.8 + Math.sin(i * 8) * 1.3;
    const dy = age * (age * 0.21 - 2.8 - (i % 4) * 0.48);
    const x = f.x + ((col - 1) * width) / 3 + vx * age,
      y = f.y - 4 - ((3.5 - row) * height) / 4 + dy;
    c.save();
    c.translate(Math.round(x), Math.round(Math.min(f.y + 7, y)));
    c.rotate(vx * age * 0.09);
    c.globalAlpha = Math.min(1, f.t / 10);
    const w = width / 6,
      h = height / 8;
    c.beginPath();
    c.moveTo(-w, -h);
    c.lineTo(w, -h + 2 + (i % 4));
    c.lineTo(w - 3, h / 3);
    c.lineTo(w, h);
    c.lineTo(1, h - 4);
    c.lineTo(-w, h);
    c.lineTo(2 - w, 0);
    c.closePath();
    c.clip();
    c.drawImage(
      art.gear,
      sx + (col * sw) / 3,
      sy + (row * sh) / 4,
      sw / 3,
      sh / 4,
      -width / 6,
      -height / 8,
      width / 3,
      height / 4
    );
    c.restore();
  }
  if (age < 14)
    for (const d of [-1, 1]) electricArc(f.x, f.y - 100, f.x + d * (26 + age * 2), f.y - 6, age + d);
}
function drawHitboxes() {
  if (!book.hitboxes) return;
  const colors = { player: '#42eaff', enemy: '#ff4654', trap: '#ffd449' };
  for (const { x, y, halfWidth: w, depth: h, kind } of world.boxes) {
    const color = colors[kind];
    rect(x - w, y - h, 2 * w, 2 * h, color + '36');
    for (const d of [-1, 1]) {
      rect(x - w, y + d * h, 2 * w, 1, color);
      rect(x + d * w, y - h, 1, 2 * h, color);
    }
  }
  for (const a of [p, ...enemies])
    if (a.hp) {
      const tint = a === p ? colors.player : colors.enemy;
      rect(a.x - 3, a.y - 1, 7, 3, ink);
      rect(a.x - 2, a.y, 5, 1, tint);
      rect(a.x, a.y - 2, 1, 5, tint);
    }
}
function chapterHud(target) {
  label(tr('ETAP ') + (level + 1) + '-' + (wave + 1), 216, 28, 1, gold);
  if (p.counter) {
    label(tr('KONTRA'), 291, 28, 1, frost);
    rect(269, 33, 44, 4, ink);
    rect(270, 34, (42 * p.counter) / counterTime, 2, frost);
  }
  const charge = p.weaponPress?.time || p.charge;
  if (p.pickupPress) {
    rect(269, 33, 44, 4, ink);
    rect(270, 34, (42 * p.pickupPress.time) / pickupTicks, 2, gold);
  }
  if (charge) {
    rect(100, 30, 62, 5, ink);
    rect(101, 31, Math.min(1, charge / chargeTicks) * 60, 3, p.hero.color);
  }
  if (world.hits > 1) {
    const age = tick - world.lastHit;
    const remaining = comboTime - (tick - world.comboAt);
    const tint = world.hits >= 10 ? '#ff7ab6' : world.hits >= 5 ? gold : frost;
    burstText(world.hits + ' HIT', 296, 12, tint, age, remaining, 'combo', world.hits);
    rect(269, 20, 54, 4, ink);
    rect(270, 21, (52 * remaining) / comboTime, 2, tint);
    const rank = styleRanks.find(([threshold]) => world.hits >= threshold);
    if (rank) label('X' + rank[1], 341, 10, 1, tint);
  }
  const down = !p.z && !p.counter && nearEnemy(43, 21, e => e.state === 'down');
  const pickup = loosePickup(target);
  const hold = pickup && target !== world.spud && (pickupThreat() || axis.x || axis.y);
  const opponent = wave === 2 && enemies.find(e => boss(e.type) && e.hp);
  const dj = opponent?.type === 10 && opponent;
  const boxes = popObstacles();
  let hint = null;
  function controlHint(text, key = '', urgent = false) {
    hint = { text, key, urgent, instant: urgent || charge >= chargeTicks || !!p.weaponPress };
  }
  const crateX = (world.crateX ?? left + 225) - cam;
  const advice = world.advice?.until > tick ? world.advice : null;
  const awning = world.awnings.some(({ x, t }) => t > awningImpact && abs(x - p.x) < awningSize[0] + 8);
  if (awning) controlHint(tr('MARKIZA SPADA! ODSUŃ SIĘ'), '', true);
  else if (world.steam >= 49 && abs(world.line - p.y) < 17)
    controlHint(tr('PARA! ZMIEŃ PAS LUB SKOCZ'), '', true);
  else if (world.crate > cargoImpact && world.crate <= cargoWarning && crateX >= 0 && crateX <= W)
    controlHint(tr('ODSUŃ SIĘ OD KONTENERA!'), '', true);
  else if (advice?.urgent) controlHint(advice.s, '', true);
  else if (p.holding)
    controlHint(p.airGrab ? tr('A: RZUĆ O ZIEMIĘ') : tr('←/→ + A: RZUT   J: SKOK   A: CIOS'), '', true);
  else if (opponent?.state === 'dizzy' && !dj) controlHint(tr('OGŁUSZENIE! ATAKUJ'), 'A');
  else if (dj) {
    const count = speakers().length;
    controlHint(
      ['warn', 'rush'].includes(dj.state)
        ? tr('ZEJDŹ Z TORU SZARŻY')
        : world.tapes.some(m => m.t <= 62 && m.t > 0 && abs(p.x - m.x) < echoWidth(m) && abs(p.y - m.y) < 16)
          ? tr('ODSKOCZ OD ECHA!')
          : count
            ? count === 2
              ? tr('ROZBIJ OBA GŁOŚNIKI')
              : tr('ROZBIJ OSTATNI GŁOŚNIK')
            : tr('TERAZ ATAKUJ DJ-A'),
      '',
      true
    );
  } else if (opponent?.state === 'warn' && opponent.doubleKey)
    controlHint(tr('UWAŻAJ NA DRUGI ZAMACH'), '', true);
  else if (opponent?.state === 'aim' && opponent.returning) controlHint(tr('WRACA! ZMIEŃ PAS'), '', true);
  else if (opponent?.state === 'aim' && opponent.type === 9 && !p.bat)
    controlHint(tr('ODBIJ FALĘ NISKIM CIOSEM'), '↓ + A');
  else if (!p.weaponPress && !p.pickupPress && charge >= chargeTicks) controlHint(tr('PUŚĆ A, BY UDERZYĆ'));
  else if (!p.weaponPress && !p.pickupPress && down)
    controlHint(canLift(down) ? tr('A DOBIJA, ↑ + A PODNOSI') : tr('DOBIJ'), canLift(down) ? '' : 'A');
  else if (!p.weaponPress && !p.pickupPress && target && !p.chain && !p.counter && !braking())
    controlHint(objectAction(target), hold ? tr('STAŃ I TRZYMAJ A') : 'A');
  else if (advice) controlHint(advice.s);
  else if (p.bat && !p.act && !p.z && p.pickup && tick - p.pickup.tick < 115)
    controlHint(tr('BY RZUCIĆ, TRZYMAJ A DO SYGNAŁU I PUŚĆ'));
  else if (cleared && wave === 2 && !level) controlHint(tr('PODEJDŹ DO KLUCZA'));
  else if (cleared && wave === 2 && level === 4 && !world.playBroken)
    controlHint(tr('ROZBIJ KASETĘ DEMO'), 'A');
  else if (wave === 2 && !world.headliner && !world.victoryUntil && !cleared) {
    const bossHint = [
      tr('ZEJDŹ Z TORU SZARŻY'),
      tr('BIJ PO ZAMKNIĘCIU SZCZĘK'),
      tr('ZEJDŹ Z TORU LOTU'),
      tr('PRZESKOCZ FALĘ I JEJ POWRÓT'),
      tr('ROZBIJ OBA GŁOŚNIKI'),
    ][level];
    controlHint(bossHint);
  }
  drawControlHint(hint, boxes);
  if (world.triumph || world.victoryUntil > tick)
    hudMessage(boxes, tr('NAJLEPSZA SERIA ') + world.best + ' HIT', 60, gold);
  if (world.walk || cleared) boxes.push({ x: 355, y: 93, w: 44, h: 12 });
  if (notice.t) banner(boxes);
  floatingText(boxes);
  if (world.walk) {
    label('>>', 368 + Math.sin(tick * 0.12) * 4, 87, 2, gold, true, 1);
    const length = 124;
    rect(154, 49, length, 4, ink);
    rect(155, 50, Math.round(((length - 2) * cam) / (bossPanel * W)), 2, gold);
    for (const n of [...startPanel, bossPanel])
      rect(155 + Math.round(((length - 2) * n) / bossPanel) - 1, 48, 3, 6, cream);
  } else if (cleared && !(wave === 2 && (!level || level === 4))) {
    label(tr('DALEJ >>'), 354, 86, 2, tick % 40 < 24 ? gold : cream, true, 1);
  }
}
