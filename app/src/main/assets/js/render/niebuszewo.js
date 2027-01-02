'use strict';
function vanCrease(points, shadow, edge) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const [endX, endY] = points[i];
    const steps = Math.max(abs(endX - x), abs(endY - y));
    for (let j = 0; j <= steps; j++) {
      const px = x + ((endX - x) * j) / steps;
      const py = y + ((endY - y) * j) / steps;
      rect(px, py, 1, 1, shadow);
      rect(px, py - 1, 1, 1, edge);
    }
  }
}
function drawVanDamage(damage) {
  vanCrease(
    [
      [51, 154],
      [55, 152],
      [58, 153],
      [64, 149],
      [68, 149],
    ],
    '#63292b',
    '#ffdba1'
  );
  vanCrease(
    [
      [55, 156],
      [60, 154],
      [64, 154],
      [68, 151],
    ],
    '#9a4836',
    '#e1a674'
  );
  rect(57, 153, 2, 1, '#4d323c');
  if (damage < 2) return;
  for (const crack of [
    [
      [18, 109],
      [13, 104],
      [13, 100],
      [8, 95],
    ],
    [
      [18, 109],
      [23, 105],
      [28, 105],
      [30, 101],
    ],
    [
      [18, 109],
      [16, 113],
      [11, 117],
    ],
    [
      [18, 109],
      [20, 114],
      [27, 119],
    ],
    [
      [13, 104],
      [8, 105],
      [4, 102],
    ],
  ])
    vanCrease(crack, '#b7c8ca', '#42364d');
  rect(17, 108, 3, 2, '#fff3d0');
  if (damage < 3) return;
  const lamp = [3, 4, 5, 6, 6, 6, 6, 6, 6, 5, 5, 4, 2];
  lamp.forEach((w, j) => rect(76 - (w >> 1), 144 + j, w, 1, j > 9 ? '#584249' : '#261d2a'));
  rect(74, 145, 3, 2, '#d0bfab');
  rect(75, 147, 2, 1, '#858480');
  rect(74, 154, 2, 2, '#717779');
  rect(77, 156, 1, 1, '#d7e0ca');
  if (damage < 4) return;
  // Sample the original grille slats in strips so the ribs follow the dent.
  for (let x = 81; x < 97; x++) {
    const sink = Math.round(4 * Math.sin(((x - 81) * Math.PI) / 16) ** 2);
    c.drawImage(art.bg, x * 2, 286, 2, 29, x, 143 + sink, 1, 14);
    if (sink) rect(x, 143, 1, sink, '#382226');
  }
  vanCrease(
    [
      [81, 143],
      [86, 145],
      [89, 147],
      [94, 146],
      [97, 143],
    ],
    '#544044',
    '#ba8b74'
  );
  vanCrease(
    [
      [83, 158],
      [89, 161],
      [94, 160],
    ],
    '#221a25',
    '#bf8161'
  );
  if (damage < 5) return;
  // The bumper's reflection bends with the metal, retaining the original paint and rust.
  for (let x = 61; x < 97; x++) {
    const bend = Math.round(5 * Math.sin(((x - 61) * Math.PI) / 36) ** 2);
    const y = Math.round(177 - (x - 61) * 0.13);
    c.drawImage(art.bg, x * 2, 2 * y, 2, 15, x, y + bend, 1, 7);
    if (bend) rect(x, y, 1, bend, x % 4 ? '#482d31' : '#674047');
  }
  vanCrease(
    [
      [62, 177],
      [72, 179],
      [78, 179],
      [83, 176],
      [91, 174],
      [96, 173],
    ],
    '#734c4d',
    '#dfb298'
  );
}
function engineSmoke(t) {
  // Overlapping lobes rise from the exposed engine, curl in the breeze and fade.
  c.save();
  for (let i = 8; i >= 0; i--) {
    const age = (t % 13) + i * 13,
      seed = Math.floor(t / 13) - i,
      f = age / 117;
    const x = 82 + f * 35 + Math.sin(age * 0.084 + seed * 0.57) * (2 + f * 6);
    const y = 131 - 77 * f - 7 * f * f + Math.sin(seed * 1.9) * f * 6;
    const r = Math.round(2 + f * (9 + 2 * Math.cos(seed * 2)));
    const curl = Math.sin(seed * 2 + age * 0.048) * r * 0.65;
    c.globalAlpha = 0.86 * (1 - f) ** 1.35 * Math.min(1, age / 6);
    oval(x, y, r, r, '#524759');
    oval(x + curl, y - r * 0.6, r, r, '#827789');
    oval(x - r * 0.62, y - r * 0.32, Math.ceil(r * 0.68), Math.ceil(r * 0.7), '#ab9fa5');
    oval(x + curl - r * 0.23, y - r, Math.ceil(r * 0.68), Math.ceil(r * 0.53), '#d0c4bd');
    oval(x + curl - r * 0.41, y - r * 1.25, Math.ceil(r * 0.36), Math.ceil(r * 0.21), '#f4dfc6');
  }
  c.restore();
}
function tomato(x, y) {
  oval(x, y, 5, 4, '#50142a');
  oval(x, y, 4, 3, '#c71a1b');
  oval(x - 1, y - 1, 3, 2, '#fa4221');
  rect(x - 3, y - 2, 2, 1, '#ffce87');
  rect(x - 2, y - 4, 5, 1, '#4e731c');
  rect(x, y - 5, 1, 3, '#b5ce41');
}
function neighbour(t) {
  // Patch only the baked-in pan, forearm and extra hand on the sill.
  const patch = (sx, sy, w, h, x, y) => c.drawImage(art.bg, 2 * sx, 2 * sy, 2 * w, 2 * h, x, y, w, h);
  for (let x = 307; x < 322; x += 5) patch(300, 0, 5, 11, x, 0);
  rect(307, 11, 11, 13, '#231514');
  rect(310, 23, 8, 12, '#231514');
  patch(318, 23, 6, 12, 318, 11);
  rect(307, 43, 10, 7, '#211315');
  patch(297, 50, 12, 3, 306, 50);
  const cycle = Math.floor(t / 420),
    phase = t % 420;
  // The right elbow stays planted. Two quick waves, then a short rest.
  const wave = t % 152,
    beat = wave < 96 ? Math.sin((wave * Math.PI) / 24) : 0;
  const a = 0.39 + 0.54 * beat,
    dx = Math.sin(a),
    dy = -Math.cos(a);
  const hx = 312 + dx * 8,
    hy = 35 + dy * 8,
    px = hx + dx * 14,
    py = hy + dy * 14;
  function rod(x, y, u, v, size, color) {
    const n = Math.ceil(Math.max(abs(u - x), abs(v - y))) || 1;
    for (let j = 0; j <= n; j++)
      rect(x + ((u - x) * j) / n - (size >> 1), y + ((v - y) * j) / n - (size >> 1), size, size, color);
  }
  function arm(x, y, u, v) {
    rod(x, y, u, v, 6, '#501e29');
    rod(x, y, u, v, 4, '#d87243');
    rod(x - 1, y, u - 1, v, 2, '#ffb272');
    oval(u, v, 3, 3, '#712c24');
    oval(u, v, 2, 2, '#ffae6a');
    rect(u - 1, v - 1, 3, 1, '#ffe0a6');
  }
  rod(hx - 3 * dx, hy - 3 * dy, px, py, 4, ink);
  rod(hx - 3 * dx, hy - 3 * dy, px, py, 2, '#955336');
  const width = Math.round(7 - 2 * beat);
  oval(px, py, width + 1, 9, ink);
  oval(px, py, width, 8, '#be7950');
  oval(px, py, width - 1, 7, '#271a29');
  oval(px, py + 1, width - 2, 5, '#493044');
  rect(px - 2, py - 8, 5, 1, '#ffda9d');
  rect(px - width + 2, py + 1, 1, 3, '#9b7281');
  arm(312, 35, hx, hy);
  rect(hx - 2, hy + 1, 4, 1, '#c35c3c');
  // Left hand reaches behind the geraniums, draws back and snaps forward.
  const poses = [
    [0, 285, 40],
    [40, 285, 40],
    [57, 282, 32],
    [77, 288, 22],
    [89, 288, 22],
    [96, 274, 31],
    [101, 273, 36],
    [123, 285, 40],
  ];
  if (phase < 123) {
    const i = poses.findIndex(k => k[0] > phase),
      [start, x, y] = poses[i - 1],
      [end, u, v] = poses[i];
    const f = (phase - start) / (end - start),
      tx = x + (u - x) * f,
      ty = y + (v - y) * f;
    if (phase >= 40) {
      c.save();
      c.globalAlpha = Math.min(1, (phase - 40) / 6, (123 - phase) / 6);
      const ex = 286 + (tx - 286) * 0.53,
        ey = 35 + (ty - 35) * 0.38;
      rod(289, 32, ex, ey, 8, '#531442');
      rod(289, 32, ex, ey, 6, '#952662');
      rod(289, 31, ex, ey - 1, 3, '#bc4076');
      arm(ex, ey, tx, ty);
      if (phase < 96) {
        tomato(tx - 2, ty - 3);
        rect(tx - 3, ty, 5, 1, '#ffb577');
      }
      c.restore();
    }
    if (phase >= 50 && phase < 94)
      label([tr('CISZEJ!'), tr('MOJE OKNA!'), tr('BIS!')][cycle % 3], 366, 25, 1, gold);
  }
  const landing = [196, 136, 228][cycle % 3];
  if (phase >= 96 && phase < 154) {
    const f = (phase - 96) / 58;
    tomato(272 + (landing - 272) * f, 28 - 68 * f + 219 * f * f);
  } else if (phase >= 154 && phase < 204) {
    const age = phase - 154;
    oval(landing, 179, Math.min(10, age + 3), 2, '#9c1924');
    rect(landing - 4, 178, 8, 1, '#ff5525');
    if (age < 18)
      for (let j = -3; j <= 3; j++) {
        rect(landing + j * age * 0.45, 178 - (1 + (abs(j) % 3)) * age * (18 - age) * 0.05, 3, 2, '#e73821');
      }
  }
}
function courtyard(t) {
  engineSmoke(t);
  neighbour(t);
}
function station(t) {
  // A black cat naps on the tram, then tries to catch a passing butterfly.
  const n = t % 240,
    jump = Math.max(0, 1 - ((n - 105) / 17) ** 2);
  const x = 341 + Math.round(jump * 8),
    y = 76 - Math.round(23 * jump);
  const pose = jump ? 3 : n >= 81 && n <= 134 ? 2 : n >= 48 && n < 161 ? 1 : 0;
  extra('harbourart', pose, x, y, 0.123);
  extra('harbourart', 12 + ((t >> 2) % 2), 474 - n * 1.08, 36 + Math.sin(t * 0.14) * 5, 0.048);
  if (t % 90 < 42) {
    rect(332, 130, 7, 4, '#ffcd49');
    rect(333, 129, 5, 5, '#fffada');
  }
  if (t % 127 < 9)
    for (let j = 0; j < 8; j++) {
      const r = (t % 127) * 1.6;
      rect(367 + r * Math.cos(j * 0.79), 44 + r * Math.sin(j * 0.79), 2, 2, j % 2 ? cream : '#68e4ff');
    }
}
function background(cam, t = tick) {
  c.drawImage(art.bg, -cam, 0, W, H);
  if (cam > 0) {
    c.drawImage(art.street, W - cam, 0, W, H);
    let x = W - cam;
    rect(x - 5, 0, 10, 180, '#3f2634');
    rect(x - 3, 0, 4, 179, '#86605c');
    rect(x - 3, 0, 1, 179, '#d58f64');
    for (let y = 13; y < 180; y += 40) {
      rect(x - 6, y, 12, 4, ink);
      rect(x - 6, y, 11, 2, '#c0886b');
    }
  }
  c.save();
  c.translate(-cam, 0);
  if (cam < W) courtyard(t);
  if (cam > 0) {
    c.save();
    c.translate(W, 0);
    station(t);
    c.restore();
  }
  for (let j = 0; j < 12; j++) {
    const age = (t + j * 47) % 220,
      x = (j % 2) * W + 12 + ((j * 37) % 140) + age * 0.28 + Math.sin(age * 0.07 + j) * 13;
    const y = age * 0.82;
    rect(x, y, 4, 2, '#88531f');
    rect(x + 1, y - 1, 1 + ((age >> 3) % 3), 2, j % 3 ? gold : '#a6bd38');
  }
  c.restore();
}
