'use strict';
// A single timeline drives the game and the seekable, silent atlas preview.
const reelNames = [
  [tr('OSTATNIE METRY'), tr('KLUCZ DO BRAMY')],
  [tr('DWÓJKA NADJEŻDŻA'), tr('KONIEC KONTROLI')],
  [tr('ZŁODZIEJ OPASEK'), tr('FRYTKA ZA OPASKI')],
  [tr('ZJAZD DO SCHRONU'), tr('CZWARTE KÓŁKO')],
  [tr('ŚWIATŁA PORTU'), tr('SCENA JEST NASZA')],
];
const reelLength = (n, out) => (out ? 5350 : [4850, 4050, 4050, 3980, 4360][n]);
const portion = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function ease(t, a, b) {
  const u = portion(t, a, b);
  return u * u * (3 - 2 * u);
}
let projection;
function startFilm(n, out, done) {
  projection = { n, out, done, age: 0, last: performance.now() };
  setMode('cinema');
}
function skipFilm() {
  if (mode !== 'cinema' || !projection) return;
  const { done } = projection;
  projection = null;
  done();
}
function filmFrame(now) {
  const f = projection,
    { n, out, age } = f;
  f.age += clamp(now - f.last, 0, 85);
  f.last = now;
  const end = reelLength(n, out);
  if (f.age >= end) return skipFilm();
  const cue = at => age <= at && f.age > at;
  if (out) {
    if (cue(860)) propSound(n);
    if (cue(2260) || cue(2770)) smash();
    for (let j = 0; j < 5; j++)
      if (cue(3400 + j * 90)) {
        const hz = [196, 220, 247, 261, 294][n] * [1, 1.25, 1.5, 2, 2.5][j];
        tone(hz, hz, 0.52, 0.056, 'triangle');
      }
  } else {
    if (cue(0)) {
      if (n === 0) tone(58, 149, 2, 0.09, 'sawtooth');
      if (n === 1) sample('streetcar', 0.26, 1, 'filmTram', 0, 0, [-0.8, 0.08, 2.1]);
      if (n === 2) sample('gull2', 0.21, 1, 'filmBird', 0, 0, 0.78);
      if (n === 3) sample('chain', 0.21, 0.69, 'filmLift');
      if (n === 4) sample('boat', 0.12, 1, 'filmBoat', 0, 0, [0.48, -0.1, 3]);
    }
    if (n === 0 && cue(1670)) tone(970, 179, 0.53, 0.065, 'sawtooth');
    if (n === 0 && cue(2220)) {
      sample('scrap', 0.32, 0.82, 'filmCrash');
      smash(true);
      rumble('heavy', 4);
      tone(83, 27, 0.56, 0.18, 'sine');
    }
    if (n === 1 && cue(1720)) tone(885, 285, 0.58, 0.06, 'triangle');
    if (n === 2 && cue(1540)) sample('squawk', 0.24, 0.93, 'filmBird', 0, 0, [0.26, -0.8, 1]);
    if (n === 3 && cue(2190)) smash(true);
    if (n === 4 && cue(2900)) tone(110, 220, 0.61, 0.09, 'sawtooth');
  }
  drawReel(n, out, f.age, selected);
}
function sparks(x, y, t, count = 18, color = gold) {
  if (t < 0 || t > 600) return;
  const u = t / 600;
  c.save();
  c.globalAlpha = 1 - u;
  for (let j = 0; j < count; j++) {
    const a = j * 2.4,
      r = ((j % 5) + 3) * 17 * u;
    rect(
      x + Math.cos(a) * r,
      y + Math.sin(a) * r + 55 * u * u,
      2 + (j % 5),
      2 + (j % 3),
      j % 3 ? color : cream
    );
  }
  c.restore();
}
function onFoot(id, x, y, dir, t, walking = true, scale = 1) {
  shadow(x, y, 56 * scale);
  man(
    walking ? [1, 2, 1, 0][Math.floor(t / 95) % 4] : 0,
    x,
    y - (walking ? Math.abs(Math.sin(t * 0.016)) * 2 : 0),
    dir,
    scale,
    band[id].id
  );
}
function crashReel(t) {
  const hit = t - 2220,
    brake = ease(t, 1650, 2220),
    roll = Math.min(t, 2220);
  const move = Math.min(roll, 1670) * 0.215 + Math.max(0, roll - 1670) * (0.215 - brake * 0.06);
  c.save();
  if (hit >= 0 && hit < 350)
    c.translate(Math.sin(hit * 0.125) * 8 * (1 - hit / 350), 5 * Math.cos(hit * 0.09) * (1 - hit / 350));
  plate('avenue', -move, -28, 912, 271);
  for (let j = 0; j < 6; j++) rect(j * 164 - ((move * 2) % 164), 207, 96, 4, '#ffecbbba');
  const x = hit < 0 ? -138 + 309 * ease(roll, -830, 1820) + 42 * brake : 213 - 11 * ease(hit, 0, 220);
  const y = 202 + (hit < 0 ? Math.sin(t * 0.044) * 1.5 : -Math.sin(portion(hit, 0, 335) * Math.PI) * 6);
  shadow(x, 202, 303);
  const pit = 281 + Math.max(0, -hit) * 0.195;
  oval(pit, 202, 29, 6, '#392332');
  oval(pit, 201, 23, 4, ink);
  if (hit < 0) {
    c.save();
    c.translate(x, y);
    c.rotate(0.042 * brake);
    sprite('transit', 0, 0, 0, 312);
    for (const wx of [-90, 68]) {
      c.save();
      c.translate(wx, -19);
      c.rotate(t * 0.016);
      for (let i = 0; i < 5; i++) {
        c.rotate((Math.PI * 2) / 5);
        rect(6, -1, 4, 2, '#f3c27b99');
      }
      c.restore();
    }
    c.restore();
  } else {
    sprite('transit', 1, x, y, 320);
    // As each musician gets out, reveal the tinted glass and seat behind him.
    c.save();
    c.translate(x - 160, y - 146);
    c.scale(320 / 860, 320 / 860);
    const panes = [
      [
        [24, 196],
        [49, 111],
        [185, 110],
        [180, 196],
      ],
      [
        [193, 196],
        [196, 110],
        [300, 110],
        [300, 196],
      ],
      [
        [312, 196],
        [313, 110],
        [407, 110],
        [407, 196],
      ],
      [
        [418, 196],
        [418, 110],
        [519, 110],
        [519, 196],
      ],
      [
        [530, 196],
        [530, 110],
        [623, 110],
        [667, 196],
      ],
    ];
    for (const [j, pts] of panes.entries()) {
      if (hit < 510 + (4 - j) * 165) continue;
      c.save();
      c.beginPath();
      for (const [a, b] of pts) c.lineTo(a, b);
      c.closePath();
      c.clip();
      rect(0, 101, 690, 102, '#26233a');
      rect(pts[0][0] + 12, 153, 42, 49, '#542d36');
      for (let k = 0; k < 88; k++) rect(pts[0][0] + 84 - k * 0.68, 110 + k, 23, 1, '#515271');
      c.restore();
    }
    c.restore();
    c.save();
    c.translate(x + 18, y - 235);
    c.scale(1.33, 1.33);
    engineSmoke(hit / 14);
    c.restore();
    sparks(x + 132, 177, hit, 30);
    const u = portion(hit, 0, 1250);
    wheel(
      281 + 115 * u,
      198 - 59 * Math.abs(Math.sin(2.6 * Math.PI * u)) * (1 - u),
      (115 * u) / (12 * 0.015),
      12
    );
    if (hit < 83) rect(-10, -10, 460, 270, '#ffefcc99');
    for (let j = 0; j < 5; j++) {
      const a = hit - 510 - j * 165;
      if (a < 0) continue;
      const v = ease(a, 0, 740),
        px = 139 + (365 - j * 75 - 139) * v;
      onFoot(j, px, 211 + (j % 2) * 9 - 19 * Math.sin(Math.PI * v), px < 205 ? 1 : -1, t, v < 1, 0.92);
    }
  }
  // Kerbside posts pass faster than the facades.
  if (hit < 0)
    for (let k = 0; k < 2; k++) {
      const u = 465 + k * 502 - move * 2.72;
      rect(u, 0, 11, 232, ink);
      rect(u + 2, 0, 6, 229, '#50424d');
      rect(u - 3, 194, 17, 38, ink);
    }
  c.restore();
}
function tramReel(t, hero) {
  plate('avenue');
  rect(0, 47, W, 2, ink);
  for (let x = 45; x < W; x += 200) rect(x, 40, 4, 139, '#322339');
  for (const y of [173, 191]) {
    rect(0, y, W, 3, ink);
    rect(0, y, W, 1, '#d7c6bb');
  }
  const a = 1 - (1 - portion(t, 100, 2150)) ** 2,
    x = -245 + 482 * a;
  shadow(x, 190, 420);
  sprite('transit', 2, x, 190, 429);
  for (let i = 0; i < 2; i++) sparks(x + 93 + i * 50, 187, t - 1680 - i * 120, 9);
  if (t > 2210) {
    const u = ease(t, 2210, 2690);
    rect(x - 26 - 16 * u, 108, 32 * u, 66, '#1b1123');
    for (let i = 0; i < 3; i++) rect(x - 26 - 16 * u, 165 + i * 4, 32 * u, 2, '#b69165');
  }
  for (let j = 4; j >= 0; j--) {
    const u = ease(t - j * 175, 840, 2870);
    onFoot((hero + j) % 5, -45 + (225 - j * 39) * u, 213 - (j % 2) * 13, 1, t + j * 115, u < 1, 0.86);
  }
  const cart = -29 + 252 * ease(t, 840, 2870);
  prop(7, cart, 215, 51);
}
// A loop rests on the table, swings from a claw, then tumbles into the hero's hand.
function festivalBands(x, y, t, out) {
  for (let j = 0; j < 5; j++) {
    const k = j - 2,
      delay = j * 36;
    const lift = out ? 1 : ease(t, 1410 + delay, 1630 + delay);
    const swing = Math.sin(t * 0.012 - j * 0.8);
    const drop = out ? portion(t, 850 + delay, 1380 + delay) : 0;
    if (drop === 1) continue;
    const claw = k < 0 ? -11 : 10;
    const startX = 283 + k * 9,
      startY = 130 + 2 * Math.cos(j * 2) + swing;
    const gripX = x + claw + k * 4 + swing * 3;
    const gripY = y - 7 + Math.abs(k) * 2 + Math.sin(t * 0.018 + j) * 2;
    let px = startX + (gripX - startX) * lift;
    let py = startY + (gripY - startY) * lift;
    if (out) {
      px += (228 + k * 2 - px) * drop + 10 * k * Math.sin(drop * Math.PI);
      py += (155 - py) * drop - (35 + j * 6) * 4 * drop * (1 - drop);
    }
    c.save();
    c.filter = 'hue-rotate(' + [47, 0, 192, 25, 97][j] + 'deg) brightness(1.65)';
    detail('band', px, py, 18, k * 0.21 + swing * (0.12 + 0.32 * lift) + drop * (j % 2 ? -6 : 6), 0.5, 0.25);
    c.restore();
  }
}
function gullReel(t, hero, out) {
  plate('fries');
  prop(17, 283, 185, 64);
  const a = out ? 1 : ease(t, 430, 1550),
    b = out ? ease(t, 1020, 1990) : ease(t, 1550, 3300);
  const x = 480 - 197 * a + (out ? 222 : -350) * b;
  const perched = out && t < 1020;
  const y = 42 + 91 * a - 78 * b + (perched ? 3 * Math.sin(t * 0.011) : 4 * Math.sin(t * 0.015) * b);
  const pose = perched ? 0 : Math.floor(t / 106) % 2;
  const dir = out && !perched ? 1 : -1;
  enemySprite({ type: 8, x, dir }, pose, y);
  festivalBands(x, y, t, out);
  if (!out) {
    const run = ease(t, 2190, 3890);
    onFoot(hero, -60 + 240 * ease(t, 0, 1640) - 237 * run, 216, t < 2070 ? 1 : -1, t, t < 1640 || t > 2190);
  } else {
    const u = portion(t, 230, 850);
    const tip = x + dir * (pose ? 29 : 24),
      beak = y - (pose ? 59 : 70);
    const px = 234 + (tip - 234) * u,
      py = 158 + (beak - 158) * u - 40 * 4 * u * (1 - u);
    const angle = u < 1 ? -0.7 + u * (Math.PI * 2 - 0.2) : dir * (0.9 + 0.3 * Math.sin((t - 850) * 0.021));
    friedPotato(px, py, angle, 1.42);
  }
  sparks(282, 132, t - (out ? 850 : 1550), 13);
}
function elevatorReel(t, hero) {
  const u = ease(t, 0, 2190);
  const shaft = -Math.round(2 * H * u);
  for (let j = 0; j <= 2; j++) plate(j === 2 ? 'vault' : 'boiler', 0, shaft + j * H, W, H);
  rect(0, 0, W, H, '#0e0b23a8');
  rect(0, 183, W, 25, '#4e4149');
  for (let i = 0; i < 24; i++) rect(i * 19, 183, 2, 25, '#302632');
  for (let i = 0; i < 5; i++) onFoot((hero + i + 3) % 5, 72 + i * 72, 201, i > 2 ? -1 : 1, t, false, 0.95);
  for (let j = 0; j < 2; j++) {
    const x = (j ? 217 : 0) + (j ? 1 : -1) * 222 * ease(t, 2190, 3320);
    for (let k = 0; k < 9; k++) {
      rect(x + 24 * k, 0, 6, 205, ink);
      rect(x + 24 * k, 0, 2, 205, '#948282');
    }
    for (const y of [41, 171, 199]) {
      rect(x, y, 218, 8, ink);
      rect(x, y, 218, 2, '#a06b44');
    }
  }
  for (let j = 0; j < 2; j++) sparks(j ? 407 : 24, 199, t - 2190, 16);
  rect(0, 208, W, 35, ink);
  for (let j = 0; j < 24; j++) rect(j * 19, 209, 11, 6, '#c38c46');
  panel(184, 40, 64, 23);
  label(String(-Math.round(4 * u)), 216, 44, 2, u === 1 ? '#8afcca' : gold);
}
function riverReel(t, hero) {
  const u = ease(t, 0, 3420);
  // The ropes and both bollards belong to the same quay as the moored ferry.
  const pan = Math.round(120 * u);
  plate('quay', -pan, -16, 552, 259);
  for (let j = 0; j < 34; j++) {
    const x = ((j * 83) % 552) + 9 * Math.sin(t * 0.002 + j) - pan;
    rect(x, 139 + (j % 9) * 3, 11, 1, j % 2 ? '#9ae4ff9a' : '#ffe795bf');
  }
  const x = 317 - pan;
  sprite('transit', 3, x, 176, 259);
  mist(x - 29, 103, t * 0.06, '#dbc9c3', -18);
  for (let j = 4; j >= 0; j--) {
    const age = t - j * 268,
      run = ease(age, 340, 3240);
    onFoot((hero + j) % 5, -48 + run * (411 - 68 * j), 215 - j * 3, 1, t + j * 112, run < 1, 0.91);
  }
}
function finaleBackdrop(n, t, hero) {
  if (n === 2) {
    gullReel(t, hero, true);
    return;
  }
  plate(['street', 'avenue', 'fries', 'boiler', 'live'][n]);
  if (n === 0) {
    const u = portion(t, 0, 1460);
    if (u === 1) {
      sparks(216, 149, t - 1460);
      return;
    }
    c.save();
    c.translate(390 - 175 * u, 151 - 88 * Math.sin(Math.PI * u));
    c.rotate(Math.PI * 4 * u);
    prop(11, 0, 26, 66);
    c.restore();
  } else if (n === 1) {
    const x = 216 + 458 * ease(t, 780, 2860);
    shadow(x, 190, 420);
    sprite('transit', 2, x, 190, 429);
    for (let i = 0; i < 17; i++) {
      c.save();
      c.translate(20 + i * 24 + 18 * Math.sin(t * 0.005 + i), ((t + i * 415) % 2490) * 0.1);
      c.rotate(t * 0.005 + i);
      detail('ticket', 0, 0, 25, 0, 0.5, 0.5, 1, Math.round(11 + 4 * Math.cos(t * 0.007 + i)));
      c.restore();
    }
  } else if (n === 3) {
    const x = 273 + 234 * ease(t, 1050, 2290);
    for (let j = 0; j < 2; j++) gear(28, x - 32 + j * 64, 173, 62);
    rect(x - 70, 172, 140, 8, ink);
    rect(x - 70, 173, 140, 2, gold);
    const attach = ease(t, 0, 860);
    detail('caster', x + 49, 172, 20, 0, 0.5, 0);
    detail(
      'caster',
      x - 49 - 183 * (1 - attach),
      172 - 48 * Math.sin(Math.PI * portion(t, 0, 860)),
      20,
      -(1 - attach) * Math.PI * 2,
      0.5,
      0
    );
    sparks(x - 49, 188, t - 860, 24, '#7bf4ff');
  } else {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 26; j++)
        rect(
          60 + i * 63 + j * 3 * Math.sin(t * 0.003 + i) - j,
          27 + j * 7,
          4 + 2 * j,
          7,
          ['#ff5fd75a', '#75f9e446', '#ffcf4f50'][i % 3]
        );
    if (t < 1150)
      for (const d of [-1, 1]) {
        const u = portion(t, 0, 1150);
        c.save();
        c.translate(216 + d * (28 + 235 * u), 114 - 80 * Math.sin(Math.PI * u) + u * 130);
        c.rotate(d * 3 * u);
        c.beginPath();
        c.rect(d < 0 ? -28 : 0, -20, 28, 40);
        c.clip();
        drawDemo(0, 0, 56);
        c.restore();
      }
    sparks(216, 114, t, 32, '#ff69d3');
  }
}
function salute(i, pose, x, y, d, scale = 1) {
  const skin = costume(i);
  const row = skin === 'suit' ? 5 : i;
  const k = row * 4 + pose,
    f = frames.triumph[k];
  if (skin && skin !== 'suit') return costumePose(skin, 28 + pose, x, y, f[3] * scale * 0.405, d, 0.5, c);
  sprite('triumph', k, x, y, f[2] * scale * 0.405, d);
}
function victoryReel(n, t, hero) {
  finaleBackdrop(n, t, hero);
  const order = [(hero + 3) % 5, (hero + 4) % 5, hero, (hero + 1) % 5, (hero + 2) % 5];
  const enter = ease(t, 800, 2080);
  for (const slot of [0, 4, 1, 3, 2]) {
    const i = order[slot],
      side = Math.sign(slot - 2);
    const shift = slot === 2 ? 0 : side * (1 - enter) * 337;
    const x = 216 + (slot - 2) * 78 + shift,
      y = 216 - Math.abs(slot - 2) * 6;
    const slap = t >= 2220 && t < 2560 ? -1 : t >= 2730 && t < 3060 ? 1 : 0;
    const a = t - 3360 - 80 * slot;
    if (side && enter < 1) {
      onFoot(i, x, y, -side, t + slot * 92);
      continue;
    }
    if (slap && (!side || slot === 2 + slap)) {
      shadow(x, y, 59);
      salute(i, 0, x, 216, side ? -side : slap);
      continue;
    }
    if (a < 0) {
      if (t > 3050 || (!side && n !== 2 && t < 890)) salute(i, 1, x, y, -side || 1);
      else onFoot(i, x, y, -side || 1, t, false);
      continue;
    }
    const jump = i === 2 || i === 4,
      u = portion(a, 180, 850);
    const height = (jump ? 44 : 12) * Math.sin(u * Math.PI);
    shadow(x, y, 63 - height * 0.49);
    const pose = a < 180 ? 2 : jump && a > 842 ? (a < 1010 ? 2 : a < 1280 ? 1 : 0) : 3;
    salute(i, pose, x, y - height + Math.sin(t * 0.011 + i) * 1.6, -side || 1);
  }
  sparks(178, 126, t - 2250, 18);
  sparks(254, 126, t - 2760, 18);
  if (t >= 3410) {
    for (let j = 0; j < 55; j++) {
      const a = t - 3410 + j * 341;
      rect(
        (j * 193 + a * 0.033) % W,
        (a * 0.13) % H,
        2 + (j % 3),
        2 + Math.sin(a * 0.01) * 2,
        band[j % 5].color
      );
    }
    const y = 34 - 70 * (1 - ease(t, 3410, 3770));
    label('VICTORY!', 216, y + 3, 4, '#c93238', true, 2);
    label('VICTORY!', 216, y, 4, gold, true, 2);
  }
}
function drawReel(n, out, t, hero) {
  c.save();
  rect(0, 0, W, H, ink);
  if (out) victoryReel(n, t, hero);
  else [crashReel, tramReel, gullReel, elevatorReel, riverReel][n](t, hero, false);
  rect(0, 0, W, 18, ink);
  rect(0, 226, W, 17, ink);
  label('0' + (n + 1) + ' / ' + chapters[n], 10, 5, 1, gold, false);
  label(tr('POMIŃ >'), 394, 5, 1, cream);
  label(reelNames[n][+out], 216, 231, 1, cream);
  c.globalAlpha = 1 - Math.min(portion(t, 0, 190), portion(reelLength(n, out) - t, 0, 240));
  rect(0, 0, W, H, ink);
  c.restore();
}
