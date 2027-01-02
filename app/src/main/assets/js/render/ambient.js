'use strict';
// Draw in local coordinates of a fixed 432 px section. Only the simulation clock
// and visible props affect these loops, so pausing and seeking need no extra state.
const sights = [
  [
    'Pani Halina celuje pomidorem',
    'Czytelniczka w oknie i gołębie pod łukiem',
    'Piekarz i gorący bochenek',
    'Pszczoły u kwiaciarki',
    'Kot przy schodach na peron',
    'Dyżurny ruchu daje sygnał',
    'Semafor i ptaki przy moście',
    'Kot poluje na motyla',
  ],
  [
    'Pasażer zasypia nad gazetą',
    'Pies wygląda z torby',
    'Czytelniczka przewraca stronę',
    'Meloman wystukuje rytm',
    'Kibic macha szalikiem',
    'Drzemka w drodze na plac Rodła',
    'Kot na półce bagażowej',
    'Wskaźniki hamowania w kabinie',
  ],
  [
    'Toast w ogródku pubu',
    'Płyta w witrynie sklepu',
    'Goście pod parasolami i gołębie',
    'Toast za szybą i motyle',
    'Kucharz podrzuca frytki',
    'Gołąb na balustradzie i mewy nad parkiem',
    'Kaskady fontanny',
    'Goście restauracji i złodziej frytek',
  ],
  [
    'Mysz pod kratką wentylacji',
    'Spawacz przy balustradzie',
    'Kapiący strop śluzy',
    'Próba wzmacniaczy',
    'Mysz na szpuli kabla',
    'Manometry i upust pary',
    'Żar z paleniska',
    'Pracujący kocioł',
  ],
  [
    'Skoki płoci przy Dźwigozaurach',
    'Holownik w marinie',
    'Mewa nurkuje za rybą',
    'Spawanie przy kontenerach',
    'Sygnały statku i fala',
    'Realizatorka przy konsolecie',
    'Próba świateł nad perkusją',
    'Publiczność i błyski aparatów',
  ],
];
function pixelLine(x, y, u, v, size, color) {
  const n = Math.max(1, Math.ceil(Math.max(abs(x - u), abs(y - v))));
  for (let i = 0; i <= n; i++) rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size, color);
}
function glint(x, y, r, color = cream) {
  rect(x - r, y, r * 2 + 1, 1, color);
  rect(x, y - r, 1, r * 2 + 1, color);
  rect(x, y, 1, 1, '#fff');
}
function mist(x, y, t, color = '#fff0c3', drift = 5) {
  c.save();
  for (let i = 0; i < 5; i++) {
    const h = (t + i * 13) % 65,
      f = h / 65,
      r = 1 + Math.floor(f * 5);
    c.globalAlpha = 0.72 * (1 - f);
    oval(x + drift * f + Math.sin(h * 0.16) * 3, y - f * 35, r, r, color);
  }
  c.restore();
}
// All poses of a character use the same source-to-world ratio. The anchor
// stays on the sill, cushion or paving even when a raised arm enlarges a crop.
function extra(sheet, i, x, y, scale, d = 1, anchor = 0.5) {
  sprite(sheet, i, x, y, frames[sheet][i][2] * scale, d, anchor);
}
function pigeon(x, y, t, d = 1) {
  const peck = (t + 84) % 84 < 24;
  shadow(x, y, 16);
  extra('locals', peck ? 13 : 12, x, y, 0.095, d, peck ? 0.6 : 0.5);
}
function flock(x, y, t) {
  for (let j = 0; j < 7; j++) rect(x - 12 + j * 4, y - (j % 3), 2, 1, '#e5ad68');
  for (const d of [-1, 1]) {
    const u = (t + (d + 1) * 32) % 220,
      hop = Math.max(0, Math.sin((u - 80) * 0.105)) * (u >= 80 && u < 140 ? 1 : 0);
    pigeon(x + d * (24 + 8 * Math.cos((u * Math.PI) / 110)), y - hop * 7, t + d * 12, -d);
  }
}
function wings(x, y, t, bees = false) {
  for (let i = 0; i < 3; i++) {
    const a = t * 0.036 + i * 2.1,
      u = x + Math.sin(a) * 31,
      v = y + Math.cos(a * 1.5) * 12 + 3 * Math.sin(t * 0.14 + i);
    extra(
      'harbourart',
      (bees ? 10 : 12) + (((t >> 2) + i) % 2),
      u,
      v,
      bees ? 0.048 : 0.06,
      Math.cos(a) > 0 ? 1 : -1
    );
  }
}
function gull(x, y, t, w = 24, d = 1) {
  sprite('items', 8 + (Math.floor(t / 10) % 2), x, y, w, d);
}
// Clip in section coordinates, so the sill or counter stays in front of every pose.
function behindCounter(x, top, width, sill, paint) {
  c.save();
  c.beginPath();
  c.rect(x, top, width, sill - top);
  c.clip();
  paint();
  c.restore();
}
function neighbourhood(n, t) {
  // Only shed leaves below actual tree crowns.
  const crown = [390, 50, 0, 45, 358, 0, 392, 45][n];
  if (crown)
    for (let j = 0; j < 5; j++) {
      const h = (t + j * 51) % 255;
      if (h > 188) continue;
      const x = crown + Math.sin(j * 3.2 + h * 0.06) * 17 - j * 4 + 8;
      rect(x, h * 0.85, 4, 2, '#80402a');
      rect(x + 1, h * 0.85 - 1, 2 + ((h >> 3) % 2), 2, j % 2 ? '#d9b540' : '#a0ae39');
    }
  if (n === 0) courtyard(t);
  if (n === 1) {
    behindCounter(156, 89, 39, 127, () => {
      // Open the lower sash between the original jambs.
      rect(156, 89, 39, 38, '#291825');
      rect(158, 91, 35, 36, '#482531');
      extra('locals', 2 + +(t % 197 > 114), 175, 129, 0.148);
    });
    flock(329, 173, t);
  }
  if (n === 2) {
    const up = t % 230 > 105;
    behindCounter(311, 98, 94, 148, () => {
      extra('locals', +up, 360, 152, 0.184, 1, up ? 0.43 : 0.5);
      mist(up ? 380 : 374, up ? 115 : 126, t);
    });
  }
  if (n === 3) wings(303, 108, t, true);
  if (n === 4) {
    const u = t % 269;
    shadow(137, 166, 28);
    extra('harbourart', u < 138 ? 0 : u < 227 ? 1 : 2, 137, 166, 0.12);
  }
  if (n === 5)
    behindCounter(165, 42, 42, 76, () => {
      rect(165, 42, 42, 34, '#281d2ce6');
      extra('locals', 4 + +(t % 154 > 90), 186, 79, 0.12);
    });
  if (n === 6) {
    const green = t % 310 > 190;
    // The upper and lower lenses in the bridge signal are ten pixels apart.
    const y = green ? 53 : 63;
    if (green) {
      oval(285, 63, 5, 4, '#321822');
      oval(285, 63, 3, 2, '#190f1b');
    }
    oval(285, y, 4, 3, green ? '#39bd84' : '#f43726');
    rect(284, y - 1, 2, 2, green ? '#c1ffce' : '#fff1be');
    for (let j = 0; j < 3; j++)
      gull(460 - ((t + j * 32) % 472), 49 + Math.sin(t * 0.045 + j) * 6 + j * 8, t + j * 20, 15);
  }
  if (n === 7) station(t);
}
function tramLife(n, t) {
  const { windows, bays } = tramPlan[n];
  for (const b of windows) {
    // Reflections pass behind passengers, confined to the glass.
    const phase = (world.rail + b.x + n * W) % 211;
    if (phase > 126) continue;
    for (let j = 0; j < 17; j++) {
      const dx = 114 - j - phase;
      if (dx > 9 && dx < 89) rect(b.x + dx, 67 + j * 4, 9, 4, '#ffe9c52b');
    }
  }
  // A route indicator is fixed to the header. Its lamps react to the actual brake.
  const door = bays.find(b => b.part === 'D' || b.part === 'L');
  if (door) {
    const u = door.mid;
    rect(u - 24, 33, 48, 17, ink);
    rect(u - 23, 34, 46, 15, '#343242');
    label(braking() ? 'STOP' : '2', u, 38, 1, braking() ? '#ff7850' : gold);
    for (const d of [-1, 1]) rect(u + 19 * d - 1, 40, 3, 3, braking() ? '#ff4632' : '#70dbbc');
  }
  if (n === 6) {
    extra('commuters', 12 + +(t % 214 > 91 || braking()), 218, 82, 0.178);
    return;
  }
  if (n === 7) {
    const cab = bays.find(b => b.part === 'K');
    for (const dx of [26, 59]) {
      const u = cab.x + dx;
      const a = braking() ? 2.5 : 1 + Math.sin(t * 0.076 + u) * 0.5;
      pixelLine(u, 134, u + Math.cos(a) * 7, 134 - Math.sin(a) * 7, 1, '#ff441e');
    }
    return;
  }
  const bay = windows[[2, 0, 1, 0, 1, 1][n]];
  // On the articulated section use the left cushion beside the destructible one.
  const x = n === 3 ? bay.x + 24 : n === 2 ? bay.x + 27 : bay.mid;
  const phase = t % [246, 176, 207, 36, 149, 271][n];
  const alt = braking() ? n === 1 || n === 4 : phase >= [108, 99, 156, 18, 98, 93][n];
  const pose = n * 2 + Number(alt);
  if (n === 1) {
    extra('commuters', pose, x, 166, 0.18);
  } else {
    // The cushion top is at 165 in carriage space. Only the lower legs
    // hang over its edge. Keep both poses seated when the scarf goes up.
    const feet = n === 3 ? 179 : 182;
    extra('commuters', pose, x, feet, n === 3 ? 0.175 : 0.22, n === 0 ? -1 : 1);
  }
}
function fry(x, y, age = 0) {
  for (let i = -1; i <= 1; i++) {
    const tilt = i * 0.84 + 0.42 + Math.sin(age * 0.19 + i) * 0.32;
    friedPotato(x + i * 3, y + Math.sin(age * 0.13 + i) * 1.5, tilt, 0.72);
  }
}
function cafeLife(n, t) {
  if (n === 0 || n === 3) {
    // Both hands belong inside one pane, below the transom.
    const left = n === 0 ? 54 : 72,
      f = Math.max(0, Math.sin((t + n * 17) * 0.041));
    behindCounter(left, 106, 47, 143, () => {
      // Restore shaded wood behind the lifted glasses, covering the painted pint.
      if (n === 0) c.drawImage(art.pub, Math.round((115 * art.pub.width) / W), 194, 14, 46, 78, 112, 8, 27);
      for (const d of [-1, 1])
        extra('harbourart', 6 + +(f > 0.73), left + 24 + d * (15 - 6 * f), 148 - 5 * f, 0.092, -d);
      if (f > 0.96) glint(left + 24, 129, 2);
    });
  }
  if (n === 1) {
    // Spin the printed label and inner grooves within the original rim.
    const x = 421,
      y = 109;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.arc(0, 0, 10, 0, 2 * Math.PI);
    c.clip();
    c.rotate(t * 0.083);
    const sx = 1254 / 796,
      sy = (skyline.walk[0] - 4) / (pavementY + 1);
    c.drawImage(art.walk, (x - 11) * sx, 4 + (y - 11) * sy, 22 * sx, 22 * sy, -11, -11, 22, 22);
    c.restore();
  }
  if (n === 2) {
    // Seated on the wicker chairs, with a clear strip of paving for the flock.
    extra('commuters', 4 + +(t % 216 > 154), 180, 174, 0.174);
    extra('commuters', 6 + +(t % 62 > 32), 218, 174, 0.166, -1);
    gear(17, 200, 174, 33);
    gear(20, 198, 150, 7);
    mist(198, 143, t, '#fff4d470', -3);
    flock(269, 176, t);
  }
  if (n === 3) wings(133, 152, t);
  if (n === 4) {
    const flip = t % 114 > 82;
    behindCounter(140, 72, 72, 129, () => {
      extra('locals', 6 + +flip, 168, 132, 0.194, 1, flip ? 0.42 : 0.5);
      mist(flip ? 194 : 187, flip ? 94 : 108, t);
    });
  }
  if (n === 5) {
    const hop =
      Math.max(0, Math.sin((((t % 193) - 60) * Math.PI) / 21)) * (t % 193 >= 60 && t % 193 <= 81 ? 1 : 0);
    extra('locals', t % 193 > 124 ? 13 : 12, 230, 146 - 5 * hop, 0.091);
    wings(124, 114, t);
    for (let j = 0; j < 2; j++)
      gull(((t * 1.25 + j * 62) % 500) - 32, 54 + Math.sin(t * 0.05 + j) * 7 + j * 12, t + j * 9, 24, -1);
  }
  if (n === 6) {
    // Follow the two outer streams down to the stone rim.
    for (const d of [-1, 1])
      for (let i = 0; i < 15; i++) {
        const u = ((t + i * 7) % 46) / 46;
        const x = 99 + d * (68 + 56 * u);
        if (x >= 0) rect(x, 146 - 108 * u * (1 - u), 1, 2, '#dcf8ffb0');
      }
  }
  if (n === 7) {
    for (const [x, pose, dir] of [
      [56, 0, 1],
      [84, 4, -1],
      [207, 6, 1],
      [235, 10, -1],
    ]) {
      const phase = (t + x * 2) % (pose === 6 ? 48 : 214);
      behindCounter(x - 15, 106, 30, 135, () => {
        extra('commuters', pose + +(phase < (pose === 6 ? 23 : 91)), x, 153, 0.146, dir);
        rect(x - 15, 106, 30, 29, '#e06b2029');
      });
    }
    const u = t % 320,
      x = 477 - u * 1.85,
      y = 49 + 100 * Math.exp(-(((u - 48) / 25) ** 2));
    if (u < 48 || u > 284) fry(377, 143);
    gull(x, y, t, 33);
    if (u >= 48 && u < 276) fry(x - 13, y - 7, u - 48);
  }
}
function mouse(x, y, t, drums = false) {
  const u = t % 292,
    d = u < 146 ? 1 : -1;
  const offset = ease(u, 0, 66) - ease(u, 146, 209);
  x += 82 * offset;
  if (drums) {
    // The higher cable drum and the smaller reel are separated by a gap.
    const leap = portion(offset, 0.45, 0.82);
    y += 9 * leap - Math.sin(leap * Math.PI) * 11;
  }
  const running = u < 66 || (u >= 146 && u < 209);
  extra('locals', running && t % 12 < 8 ? 14 : 15, x, y, 0.119, d);
}
function welder(x, y, t, scale = 0.2) {
  const u = t % 218,
    lit = u < 92 && u % 13 > 3;
  extra('locals', 8 + +lit, x, y, scale);
  if (!lit) return;
  x += 90 * scale;
  y -= 65 * scale;
  glint(x, y, (3 + (u % 4)) * scale * 5, '#bcf7ff');
  for (let i = 0; i < 10; i++) {
    const k = (u + i * 7) % 16;
    rect(
      x + k * ((i % 5) - 2) * scale * 5,
      y + (0.19 * k * k - k * (i % 4)) * scale * 5,
      1,
      2,
      i % 2 ? cream : gold
    );
  }
}
function gauge(x, y, t, r) {
  const a = 2.3 + Math.sin(t * 0.046) * 0.78 + 0.12 * Math.sin(t * 0.33);
  // Keep the engraved scale and fixed black reference hand on the plate.
  pixelLine(x, y, x + r * Math.cos(a), y - r * Math.sin(a), 1, '#a6291d');
  rect(x - 1, y - 1, 2, 2, ink);
}
function embers(x, y, t) {
  for (let j = 0; j < 14; j++) {
    const h = (t + j * 11) % 59;
    rect(
      x + ((j * 13) % 43) - 21 + Math.sin(h * 0.15 + j) * 4,
      y - h * 0.85,
      2,
      3,
      h > 43 ? '#d94421' : '#ffaf25'
    );
  }
  rect(x - 21, y - 10, 42, 12, t % 18 < 10 ? '#ff602033' : '#ffdf7433');
}
function undergroundLife(n, t) {
  if (n === 0) {
    mouse(42, 176, t);
    mist(235, 59, t, '#d4e5ef', -13);
  }
  if (n === 1) {
    welder(194, 172, t);
  }
  if (n === 2) {
    const u = t % 88;
    rect(103, 45 + Math.min(126, u * u * 0.052), 2, 5, '#99ceeb');
    if (u > 49)
      for (const d of [-1, 1])
        rect(103 + d * (u - 49) * 0.6, 173 - 5 * Math.sin((Math.PI * (u - 49)) / 39), 4, 1, '#b0e8ff');
  }
  if (n === 3) {
    // Tiny LEDs along the knob rows of the four amplifier heads.
    for (const [x, y] of [
      [225, 80],
      [239, 102],
      [326, 80],
      [378, 105],
    ]) {
      const count = 6 + Math.round(Math.sin(t * 0.19 + x) * 3);
      for (let i = 0; i < count; i++)
        rect(x + i * 2, y, 1, 2, i >= 8 ? '#ff633d' : i >= 6 ? gold : '#94ef83');
    }
  }
  if (n === 4) mouse(126, 118, t, true);
  if (n === 5) {
    gauge(129, 45, t, 12);
    gauge(185, 71, t + 39, 8);
    if (!world.ventOff) mist(334, 146, t, '#87fcf2', 14);
  }
  if (n === 6) embers(335, 142, t);
  if (n === 7) {
    gauge(281, 61, t, 8);
    gauge(313, 61, t + 38, 7);
    mist(323, 38, t, '#ffdbc6', 16);
    embers(323, 145, t);
  }
}
function harbourLife(n, t) {
  if (n < 5) {
    for (let j = 0; j < 24; j++) {
      const h = Math.sin(t * 0.076 + j);
      rect(
        9 + ((j * 89) % 414) + 4 * h,
        136 + ((j * 13) % 26),
        6 + 4 * h,
        1,
        j % 2 ? '#ffda88b3' : '#99deff99'
      );
    }
  }
  if (n === 0 || n === 2) {
    const u = t % 227,
      x = n === 0 ? 213 : 259;
    if (u < 46) {
      c.save();
      c.translate(x + u * 1.6, 149 - 23 * Math.sin((u * Math.PI) / 46));
      c.rotate((u - 23) * 0.048);
      sprite('scenery', 5, 0, 4, 17);
      c.restore();
    }
    if (u >= 46 && u < 68) for (const d of [-1, 1]) rect(x + 74 + d * (u - 46), 148, 6, 1, '#b3faff');
    if (n === 2) gull(376 - u * 2.15, 59 + 92 * Math.exp(-(((u - 43) / 19) ** 2)), t, 28);
  }
  if (n === 1) {
    const x = (t % 554) - 61,
      y = 150 + Math.sin(t * 0.11) * 1.5;
    extra('harbourart', t % 48 < 24 ? 4 : 5, x, y, 0.219);
    mist(x - 12, y - 43, t, '#bac3cf', -20);
    for (let j = 0; j < 6; j++) rect(x - 29 - j * 6, y + Math.sin(t * 0.2 + j) * 2, 6, 1, '#a6daff');
  }
  if (n === 3) welder(162, 131, t, 0.073);
  if (n === 4) {
    if (t % 85 < 17) glint(300, 33, 2, '#ff6656');
    mist(265, 66, t, '#9792a7', -18);
    for (const x of [297, 308, 318, 332])
      rect(x - 1, 97, 3, 3, (t + x * 11) % 231 < 170 ? '#ffde87' : '#443440');
  }
  if (n === 5) {
    extra('locals', 10 + +(t % 232 > 164), 157, 112, 0.216);
    for (let j = 0; j < 10; j++)
      rect(250 + j * 2, 111, 1, -2 - Math.sin(t * 0.17 + j) * 1.5, j > 7 ? gold : '#77efa1');
  }
  if (n >= 6) {
    for (let i = 0; i < 4; i++) {
      const x = (n === 6 ? [104, 154, 295, 342] : [68, 139, 293, 365])[i];
      for (let j = 0; j < 17; j++)
        rect(
          x + j * 3 * Math.sin(t * 0.022 + i) - j,
          27 + j * 7,
          4 + 2 * j,
          7,
          ['#ff5fd723', '#75f9e426', '#ffcf4f28'][i % 3]
        );
    }
    if (n === 7)
      for (let j = 0; j < 6; j++) {
        const x = 66 + j * 59;
        extra('harbourart', 14 + (Math.floor((t + j * 37) / 22) % 2), x, 161, 0.131, j % 2 ? 1 : -1);
        if ((t + j * 47) % 197 < 6) glint(x, 137, 5);
      }
  }
}
const streetLife = [neighbourhood, tramLife, cafeLife, undergroundLife, harbourLife];
