'use strict';
const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d', { alpha: false }),
  art = {};
c.scale(canvas.width / W, canvas.height / H);
c.imageSmoothingEnabled = false;
const ink = '#160f20',
  gold = '#ffd045',
  cream = '#fff5cd';
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// A score or location can contain hundreds of glyph pixels. Reuse its
// pixel grid between frames; the 3x game canvas draws it without filtering.
const labels = new Map();
function label(s, x, y, size = 1, color = cream, center = true, bold = 0, ctx = c) {
  if (!s) return;
  const key = [size, color, bold, s].join('|');
  let img = labels.get(key);
  if (!img) {
    img = document.createElement('canvas');
    img.width = Math.ceil(s.length * 6 * size + bold + 3);
    img.height = Math.ceil(11 * size + 5);
    paintLabel(s, 1, 3 * size + 1, size, color, false, bold, img.getContext('2d'));
    if (labels.size >= 192) labels.delete(labels.keys().next().value);
    labels.set(key, img);
  }
  ctx.drawImage(
    img,
    Math.round(x - (center ? (s.length * 6 * size - size) / 2 : 0)) - 1,
    Math.round(y) - 3 * size - 1
  );
}
function paintLabel(s, x, y, size, color, center, bold, ctx) {
  x = Math.round(x - (center ? (s.length * 6 * size - size) / 2 : 0));
  y = Math.round(y);
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? color : ink;
    const dot = (a, b) =>
      ctx.fillRect(a - (1 - pass), b - (1 - pass), size + bold + 2 * (1 - pass), size + 3 * (1 - pass));
    for (let i = 0; i < s.length; i++) {
      let ch = s[i],
        g = glyphs[letters[ch] || ch],
        xx = x + i * 6 * size;
      if (!g) continue;
      for (let j = 0; j < 7; j++)
        for (let k = 0; k < 5; k++) if (g[j] & (16 >> k)) dot(xx + k * size, y + j * size);
      if ('ŃÓŚŹĆŻ'.includes(ch)) {
        dot(xx + 2 * size, y - 2 * size);
        if (ch !== 'Ż') dot(xx + 3 * size, y - 3 * size);
      }
      if ('ĄĘ'.includes(ch)) dot(xx + 3 * size, y + 7 * size);
      if (ch === 'Ł') {
        dot(xx + size, y + 3 * size);
        dot(xx + size * 2, y + size * 2);
      }
    }
  }
}
function sprite(sheet, i, x, y, w, d = 1, anchor = 0.5, ctx = c) {
  const a = frames[sheet][i],
    h = Math.round((w * a[3]) / a[2]);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(d, 1);
  const crop = art[sheet].width === 960 ? a : nativeCrops[sheet]?.[i] || a;
  ctx.drawImage(art[sheet], ...crop, -Math.round(anchor * w), -h, Math.round(w), h);
  ctx.restore();
}
// Native crops in art/world/details.png. Rotation is around the supplied pivot.
const detailFrames = {
  skid: [0, 0, 199, 216],
  slide: [400, 0, 220, 182],
  splits: [800, 0, 330, 157],
  crouch: [1200, 0, 220, 189],
  drums: [0, 220, 396, 197],
  punk: [400, 220, 220, 198],
  hair: [800, 220, 220, 176],
  bandana: [1200, 220, 220, 168],
  hawk: [0, 440, 220, 206],
  board: [400, 440, 220, 53],
  bar: [800, 440, 220, 50],
  knife: [1200, 440, 220, 54],
  chain: [0, 660, 220, 26],
  horns: [400, 660, 90, 216],
  fist: [800, 660, 107, 216],
  ticket: [1200, 660, 220, 130],
  paper: [0, 880, 220, 134],
  coffee: [400, 880, 220, 172],
  pickle: [800, 880, 220, 99],
  tooth: [1200, 880, 179, 216],
  bowl: [0, 1100, 220, 97],
  fry: [400, 1100, 64, 216],
  band: [800, 1100, 220, 198],
  caster: [1200, 1100, 192, 216],
};
function detail(name, x, y, width, angle = 0, anchorX = 0.5, anchorY = 0.5, dir = 1, height) {
  const frame = detailFrames[name];
  const h = height ?? Math.round((width * frame[3]) / frame[2]);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir, 1);
  c.rotate(angle);
  c.drawImage(art.details, ...frame, -Math.round(width * anchorX), -Math.round(h * anchorY), width, h);
  c.restore();
}
function shadow(x, y, w) {
  rect(x - w / 2, y - 2, w, 4, '#200f24a6');
  rect(x - w * 0.35, y - 4, w * 0.7, 2, '#200f2477');
  rect(x - w * 0.35, y + 2, w * 0.7, 2, '#200f2477');
}
const anchors = [0.5, 0.5, 0.5, 0.5, 0.46, 0.39, 0.33, 0.51, 0.5, 0.46, 0.5, 0.49];
function costume(i) {
  const look = fighterArt[band[i]?.id];
  return look && (dressed(i) ? look.alternate : look.base);
}
function costumePose(sheet, i, x, y, h, d, anchor, ctx) {
  const f = frames[sheet][i];
  sprite(sheet, i, x, y, (h * f[2]) / f[3], d, anchor, ctx);
}
function man(i, x, y, d = 1, scale = 1, id = 'hero', ctx = c) {
  const skin = costume(band.findIndex(b => b.id === id));
  if (skin === 'suit') id = skin;
  else if (skin) {
    const h =
      i < 12
        ? (frames[id][i][3] * (id === 'tomczak' ? 100 : 94)) / frames[id][0][3]
        : [85, 88, 65, 68, 91, 74, 86, 95][i - 12] * (id === 'tomczak' ? 1.06 : 1);
    const anchor = i < 12 ? anchors[i] : [0.5, 0.51, 0.5, 0.5, 0.4, 0.43, 0.39, 0.5][i - 12];
    return costumePose(skin, i, x, y, h * scale, d, anchor, ctx);
  }
  if (i >= 12) return extendedPose(id, i, x, y, d, scale, ctx);
  const h = frames[id][0][3],
    f = frames[id][i];
  const anchor = anchors[i];
  sprite(id, i, x, y, ((f[2] * (id === 'tomczak' ? 100 : 94)) / h) * scale, d, anchor, ctx);
}
function foe(i, x, y, d = -1) {
  sprite(
    'foes',
    i,
    x,
    y,
    frames.foes[i][2] * (i >= 8 ? 0.625 : 0.535),
    d,
    [0.5, 0.5, 0.375, 0.5, 0.5, 0.5, 0.45, 0.5, 0.5, 0.47, 0.35, 0.5][i]
  );
}
function prop(id, x, y, w) {
  if (id >= 12) return gear(id, x, y, w);
  sprite('items', id, x, y, w || [51, 57, 58, 58, 42, 15, 32, 49, 32, 32, 34, 32][id]);
}
// Palm centres in local atlas pixels: idle, three steps, wind-up, strike, jump, hurt.
const palms = {
  hero: [
    [94, 36],
    [81, 76],
    [58, 55],
    [85, 51],
    [128, 64],
    [149, 35],
    [90, 30],
    [118, 43],
  ],
  szoplik: [
    [82, 48],
    [83, 48],
    [63, 53],
    [88, 48],
    [126, 70],
    [126, 39],
    [67, 42],
    [100, 44],
  ],
  rykaczewski: [
    [80, 52],
    [85, 54],
    [60, 56],
    [88, 55],
    [110, 76],
    [130, 41],
    [70, 50],
    [105, 51],
  ],
  tomczak: [
    [101, 48],
    [80, 87],
    [51, 70],
    [85, 70],
    [121, 73],
    [148, 43],
    [94, 36],
    [113, 55],
  ],
  horacy: [
    [95, 62],
    [76, 73],
    [52, 73],
    [85, 67],
    [106, 84],
    [142, 49],
    [90, 57],
    [114, 58],
  ],
};
// The new sheets have independent crops. Grip offsets in world pixels from
// the same foot anchor as man(), in the pose order used by palms above.
const outfitGrips = {
  arek: [
    [22, 69],
    [11, 50],
    [15, 57],
    [15, 56],
    [36, 46],
    [51, 67],
    [24, 65],
    [32, 65],
  ],
  dream: [
    [29, 68],
    [9, 60],
    [15, 59],
    [16, 57],
    [37, 48],
    [51, 68],
    [22, 64],
    [32, 58],
  ],
  roman: [
    [16, 65],
    [9, 63],
    [12, 64],
    [13, 62],
    [37, 46],
    [36, 66],
    [14, 58],
    [27, 64],
  ],
  suit: [
    [16, 60],
    [13, 60],
    [9, 60],
    [10, 60],
    [27, 46],
    [38, 65],
    [12, 60],
    [27, 49],
  ],
  kox: [
    [23, 65],
    [11, 54],
    [6, 60],
    [13, 57],
    [37, 50],
    [50, 67],
    [23, 68],
    [34, 58],
  ],
  horse: [
    [21, 58],
    [6, 54],
    [11, 56],
    [11, 55],
    [26, 43],
    [40, 64],
    [23, 58],
    [31, 55],
  ],
};
// Keep the grip anchored while the weapon rotates around the palm.
function weaponSprite(kind, x, y, d, angle) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(d, 1);
  const w = weapons[kind],
    end = w.length;
  if (w.frame) {
    const [, , width, height] = frames.scenery[w.frame];
    c.save();
    c.rotate(angle);
    if (w.vertical) {
      c.rotate(Math.PI / 2);
      sprite('scenery', w.frame, kind === 'gutter' ? 2 : 0, height / 2 - end, width / 2);
    } else sprite('scenery', w.frame, end - width / 4, height / 4, width / 2);
    c.restore();
  } else if (w.pic && kind !== 'chain') {
    c.save();
    c.rotate(angle + (kind === 'bottle' || kind === 'can' ? 1.57 : 0.77));
    const size = kind === 'bottle' ? 10 : kind === 'can' ? 14 : kind === 'oar' ? 43 : 30;
    gear(w.pic, size * 0.43, 5, size);
    c.restore();
  } else {
    const grip = kind === 'knife' ? 9 : 7;
    detail(kind, 0, 0, end + grip, angle, grip / (end + grip), kind === 'bar' ? 0.67 : 0.5);
  }
  c.restore();
}
function armedPose(i, y) {
  const id = p.hero.id,
    a = frames[id][i],
    s = (id === 'tomczak' ? 100 : 94) / frames[id][0][3];
  const index = i >= 8 ? i - 2 : i,
    [u, v] = palms[id][index],
    d = p.dir;
  const grip = outfitGrips[costume(selected)]?.[index];
  let x = p.x + d * (grip ? grip[0] : Math.round(u * s) - Math.round(a[2] * s * anchors[i]));
  let yy = y + (grip ? -grip[1] : (v - a[3]) * s);
  let angle = i === 4 ? -1.61 : i === 5 ? Math.min(0.52, (21 - p.t) * 0.09) : i === 9 ? 0.65 : -1.04;
  if (p.act === 'bat') {
    if (i === 4) angle = -1.65 + (24 - p.t) * 0.4;
    if (p.t <= 14 && p.t >= 7) angle = 0.62 - (14 - p.t) * 0.22;
    if (i === 5 && p.weapon === 'chain') {
      const tip = p.x + d * (weapons.chain.reach - 10 - Math.min(6, p.contact) * 6);
      linkLine(x, yy, tip, yy + p.contact * 2, 2 + p.contact);
      gear(24, tip, yy + p.contact * 2 + 4, 15);
      return;
    }
  }
  const lift = p.pickup && p.act === '' ? clamp((tick - p.pickup.tick) / 7, 0, 1) : 1;
  if (lift < 1) {
    const w = weapons[p.weapon],
      upright = p.pickup.fixed && w.vertical;
    const fromX = upright ? p.pickup.x : p.pickup.x + (4 - w.length / 2) * d;
    const fromAngle = upright ? -Math.PI / 2 : -0.23;
    x += (fromX - x) * (1 - lift);
    yy += (p.pickup.y - (upright ? 21 : 11) - yy) * (1 - lift);
    angle = fromAngle + (angle - fromAngle) * lift;
  }
  weaponSprite(p.weapon, x, yy, d, angle);
  if (lift === 1) {
    // Keep the painted fingers above the shaft, using the exact same cel.
    c.save();
    c.beginPath();
    c.arc(Math.round(x), Math.round(yy), 4.5, 0, Math.PI * 2);
    c.clip();
    man(i, p.x, y, d, 1, id);
    c.restore();
  }
}
// Horizontal spans keep curved silhouettes on the game's pixel grid.
function oval(x, y, rx, ry, color) {
  x = Math.round(x);
  y = Math.round(y);
  for (let row = -ry; row <= ry; row++) {
    const half = Math.round(rx * Math.sqrt(1 - (row / (ry + 0.35)) ** 2));
    rect(x - half, y + row, 2 * half + 1, 1, color);
  }
}
