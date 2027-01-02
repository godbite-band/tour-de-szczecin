'use strict';
function meter(x, y, w, h, hp, max) {
  rect(x - 2, y - 2, w + 4, h + 4, ink);
  rect(x - 1, y - 1, w + 2, h + 2, cream);
  rect(x, y, w, h, '#b20f29');
  let n = Math.ceil((w * hp) / max);
  rect(x, y, n, h, '#ffa115');
  rect(x, y, n, h - 2, '#ffde20');
  rect(x, y, n, 1, '#fff78b');
}
// Keep cover frames, collection bits and chapters indexed by stage.
const listeningOrder = records.map((_, i) => i).sort((a, b) => records[b].year - records[a].year);

// Horse mask, 28 × 24. Each charge colours six rows from the bottom.
const horseMask = [
  '..................##........',
  '.................#g#......##',
  '..............####rg#...##g#',
  '............##gwwggg####gs#.',
  '..........##gwwwgrrggrrgr#..',
  '.........#rgwwgrrrrgrrrs#...',
  '........#gwwgrr####rgrrrg#..',
  '.......#gwwrrs#w#w#srrrsg#..',
  '......#gwwrrrs#w##wsrrrsg#..',
  '.....#gwwrrrrrswwwsrrgrsg#..',
  '...###wgrrrrrrrssrrrggssg#..',
  '..#bhhwrgrrrrrrrrrrgggrsg#..',
  '.#hb##drrrrssrrrrrgggrssg#..',
  '.#b#s#drrssrrrrrrgggrrss#...',
  '#bd###dbssrrrrrrgggrrsss#...',
  '#dbbbbdh#srrrrrrrgrrrrss#...',
  '.#########srrrrrrrrrrsss#...',
  '...#w#####hsrrrrrrrrssss#...',
  '..#dwwww#d#ssrrrrrrrssss#...',
  '..#####dd#..#ssrrrrsssss#...',
  '...#ddd##...#sssssssss##....',
  '....###....#rsssss####......',
  '...........#ss####..........',
  '...........###..............',
];
function drawHorseMask(ctx, charge) {
  const muted = {
    '#': '#191327',
    d: '#373049',
    b: '#655f79',
    h: '#aaa6bf',
    s: '#645a72',
    r: '#8b8199',
    g: '#b6adbd',
    w: '#efe8df',
  };
  const lit = {
    '#': '#220f21',
    d: '#2d2137',
    b: '#49405a',
    h: '#8c8da4',
    s: '#a33824',
    r: '#f47628',
    g: '#ffca43',
    w: '#fffbd2',
  };
  ctx.clearRect(0, 0, 28, 24);
  horseMask.forEach((row, y) => {
    const palette = y < 24 - charge * 6 ? muted : lit;
    for (let x = 0; x < row.length; x++)
      if (row[x] !== '.') {
        ctx.fillStyle = palette[row[x]];
        ctx.fillRect(x, y, 1, 1);
      }
  });
}
const maskEmblems = [];
function drawMaskEmblem(x, y, width, charge) {
  if (!maskEmblems[charge]) {
    const icon = document.createElement('canvas');
    icon.width = 28;
    icon.height = 24;
    drawHorseMask(icon.getContext('2d'), charge);
    maskEmblems[charge] = icon;
  }
  const height = Math.round((width * 24) / 28);
  c.drawImage(maskEmblems[charge], Math.round(x - width / 2), Math.round(y - height / 2), width, height);
}
function displayedNoise() {
  const charge = world.maskCharge;
  if (!charge || charge.noise !== p.noise) return p.noise;
  const arrived = clamp(
    1 + Math.floor((tick - charge.start - maskArrival) / maskChargeSpacing),
    0,
    charge.gain
  );
  return p.noise - charge.gain + arrived;
}
function syncSpecialButton() {
  $('star').classList.toggle('ready', displayedNoise() >= 4);
}
function updateHorseMask() {
  const mask = $('horseMask');
  if (!mask) return;
  const charge = displayedNoise();
  if (mask.dataset.charge === String(charge)) return;
  mask.dataset.charge = charge;
  drawHorseMask(mask.getContext('2d'), charge);
  $('star').setAttribute(
    'aria-label',
    p.hero.special + tr(' · Hałas ') + charge + '/4' + (charge === 4 ? tr(' · Gotowy') : '')
  );
}
function noiseDiamonds(noise, x, y) {
  for (let i = 0; i < 4; i++) {
    const full = i < noise;
    for (let row = -4; row <= 4; row++) {
      const half = 4 - abs(row);
      rect(x - half, y + row, 2 * half + 1, 1, ink);
      if (half) rect(x - half + 1, y + row, 2 * half - 1, 1, full ? (row < 0 ? cream : gold) : '#705369');
      if (half > 1 && !full) rect(x - half + 2, y + row, 2 * half - 3, 1, '#2b2034');
    }
    x += 12;
  }
}
function fadeControls(target) {
  let first = p.x,
    last = p.x;
  function include(a) {
    if (a.x < cam - 28 || a.x > cam + W + 28) return;
    first = Math.min(first, a.x);
    last = Math.max(last, a.x);
  }
  for (const e of enemies) if (e.hp || e.state === 'fall') include(e);
  for (const o of objects)
    if (o.hp && (o === target || o.v || o.id === 28 || o.id === 29 || o.id === RECORD)) include(o);
  for (const b of world.bolts) include(b);
  const leftGap = first - cam,
    rightGap = cam + W - last;
  $('actions').classList.toggle('overlap', (book.mirror ? leftGap : rightGap) < 128);
  $('stick').classList.toggle('overlap', (book.mirror ? rightGap : leftGap) < 110);
}
function hud(target) {
  updateHorseMask();
  const side = (p.x - cam) / W;
  fadeControls(target);
  c.save();
  if (p.rebound && p.z && side < 0.49) c.globalAlpha *= clamp((p.y - p.z - 112) / 32, 0.14, 1);
  rect(9, 5, 31, 31, p.hero.color);
  portrait(selected, 10, 6, 29);
  if (p.idle > 162 && selected === 0 && p.idle % 240 < 42) man(19, 31, 39, 1, 0.29);
  label(p.hero.name, 42, 8, 1, cream, false);
  meter(42, 18, 112, 7, p.hp, p.hero.hp);
  noiseDiamonds(displayedNoise(), 46, 31);
  if (p.bat && !p.weaponPress) label(weapons[p.weapon].name + ' X' + p.bat, 102, 29, 1, cream, false);
  const e = focus && focus.hp ? focus : enemies.find(e => e.hp);
  if (e) {
    rect(11, 39, 20, 20, ink);
    const [sheet, index] = sheetFor(e.type),
      a = frames[sheet][index];
    if (boss(e.type)) portrait(e.type === 2 ? 7 : e.type + 1, 12, 40, 18, true);
    else c.drawImage(art[sheet], a[0] + a[2] * 0.38, a[1], a[2] * 0.53, a[2] * 0.53, 12, 40, 18, 18);
    label(names[e.type], 35, 41, 1, boss(e.type) ? gold : cream, false);
    meter(35, 51, boss(e.type) ? 146 : 80, 5, e.hp, e.max);
    if (boss(e.type)) {
      rect(107, 50, 2, 7, ink);
      rect(107, 50, 2, 2, gold);
      rect(107, 55, 2, 2, gold);
    }
  }
  c.restore();
  label(String(score).padStart(6, '0'), 216, 9, 2, cream, true, 1);
  chapterHud(target);
}

function drawSongTitle() {
  const song = ' - ' + stageSongs[level].toUpperCase();
  const x = Math.round((W - (10 + (7 + song.length) * 6)) / 2);
  selectionIcon('note', x + 1, 234, ink);
  selectionIcon('note', x, 233, gold);
  label('GODBITE', x + 10, 233, 1, gold, false);
  label(song, x + 52, 233, 1, cream, false);
}
function drawActionMeter(target) {
  const armed = p.weaponPress;
  const pickup = p.pickupPress;
  if (!armed && !pickup) return;
  const take = armed && canReleasePickup(armed, target);
  const pickupAt = take ? weaponPickupTime() : 0;
  const throwing = armed && armed.time >= chargeTicks;
  const lifting = take && armed.time >= pickupAt && !throwing;
  const title = throwing
    ? tr('PUŚĆ A, BY RZUCIĆ')
    : lifting
      ? tr('PUŚĆ A, BY PODNIEŚĆ')
      : take || pickup
        ? tr('TRZYMAJ A, BY PODNIEŚĆ')
        : tr('TRZYMAJ A, BY RZUCIĆ');
  const width = Math.max(100, title.length * 6 + 12);
  const x = clamp(p.x - cam, width / 2 + 5, W - width / 2 - 5);
  const y = clamp(p.y - 113, 63, 117);
  const track = width - 12;
  const start = x - track / 2;
  const limit = armed ? chargeTicks : pickupTicks;
  const time = armed ? armed.time : pickup.time;
  const threshold = Math.round(track * (pickupAt / chargeTicks));
  const fill = Math.round(track * clamp(time / limit, 0, 1));
  const green = '#80e9c2';
  rect(x - width / 2, y - 4, width, 21, ink);
  rect(start, y + 9, track, 4, '#584353');
  if (take) rect(start + threshold, y + 9, track - threshold, 4, '#315a57');
  if (fill) rect(start, y + 9, fill, 4, throwing ? gold : take || pickup ? green : '#d49667');
  if (take && pickupAt) rect(start + threshold - 1, y + 7, 2, 8, green);
  if (armed) rect(start + track - 1, y + 7, 2, 8, gold);
  label(title, x, y - 1, 1, throwing ? gold : lifting ? green : cream);
}

// Use game ticks so pausing and repeated draws leave the fade unchanged.
function drawControlHint(next, boxes) {
  let hint = world.hint;
  if (next && (next.text !== hint?.text || next.key !== hint.key || next.urgent !== hint.urgent)) {
    const { text, key, urgent } = next;
    const rows = key.length > 1 ? [key, ...linesOf(text, 26)] : linesOf(text, key ? 24 : 26);
    hint = world.hint = { ...next, rows, start: tick, last: tick };
  }
  if (!hint) return;
  if (next) hint.last = tick;
  const { rows, key, urgent, start, last, instant } = hint;
  const fade = (instant ? 1 : Math.min(1, (last - start + 1) / 12)) * (1 - (tick - last) / 10);
  if (fade <= 0) {
    world.hint = null;
    return;
  }
  const right = W - 10;
  const fullscreen = document.documentElement.matches('.phone.has-fullscreen');
  const top = world.walk ? 58 : p.counter || p.pickupPress || fullscreen ? 44 : 38;
  const width = Math.max(...rows.map(s => s.length)) * 6 + (key.length === 1 ? 14 : 0) + 12;
  const height = rows.length * 11;
  boxes.push({ x: right - width / 2, y: top + height / 2 - 2, w: width / 2 + 5, h: height / 2 + 3 });
  c.save();
  c.globalAlpha *= fade * fade * (3 - 2 * fade);
  rect(right - width - 4, top - 4, width + 8, height + 5, '#120f23b8');
  rows.forEach((s, i) => {
    const x = right - s.length * 6,
      y = top + i * 11;
    label(s, x, y, 1, key.length > 1 && !i ? gold : cream, false);
    if (i) return;
    if (urgent) label('!', x - 8, y, 1, '#ff9361', true, 1);
    else {
      if (key.length === 1) label(key, x - 10, y, 1, gold, false, 1);
      selectionIcon('pad', x - (key.length === 1 ? 23 : 12), y, '#77e6db');
    }
  });
  c.restore();
}
