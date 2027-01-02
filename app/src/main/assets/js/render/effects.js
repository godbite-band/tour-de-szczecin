'use strict';
// Keep warning particles independent of combat randomness and the hitbox overlay.
const danger = '#ff5146',
  frost = '#80f4ff';
function warningDust(x, y, w, h, urgent, dir) {
  const count = Math.max(4, Math.ceil(w / 8));
  const stride = (2 * w) / count;
  for (let i = 0; i < count; i++) {
    // Stagger small puffs across the footprint, drifting along the attack.
    const age = ((tick + i * 13) % 22) / 22;
    const drift = dir || (i < count / 2 ? -1 : 1);
    const px = x - w + stride * (i + 0.5 + drift * (age - 0.5) * 0.85);
    const py = y + h * (((i * 7) % 11) - 5) * 0.15 - age * age * (urgent ? 5 : 3);
    const size = Math.round((urgent ? 4 : 3) * Math.sin(Math.PI * age));
    if (!size) continue;
    rect(px - size, py + 1, 2 * size, 1, '#39273670');
    rect(px - size, py, 2 * size, 1, urgent ? '#ffcd91bd' : '#e5c7a485');
    rect(px - 1, py - 1, Math.min(size, 3), 1, urgent ? '#fff1c8e0' : '#fff1c8a0');
    if (urgent) rect(px + drift * 2, py - 2 - age * 3, 1, 1, '#ffe2b7ce');
  }
}
function laneMark(x, y, w, h, urgent, dir = 0) {
  if (!book.hitboxes) return warningDust(x, y, w, h, urgent, dir);
  const tint = urgent ? danger : gold;
  rect(x - w, y - h, w * 2, h * 2, tint + '48');
  for (const sign of [-1, 1]) {
    const edge = y + sign * h;
    rect(x - w, edge - 1, w * 2, 3, ink + 'a0');
    rect(x - w, edge, w * 2, 1, tint);
    for (const side of [-1, 1]) {
      rect(x + side * w - 1, edge - (sign > 0 ? 6 : 1), 3, 8, tint);
      rect(x + side * w - (side > 0 ? 9 : 0), edge, 9, 2, cream);
    }
  }
  for (let j = 0; j < w * 2 - 12; j += 28) {
    const u = j + ((tick >> 1) % 28);
    if (u > w * 2 - 12) continue;
    const arrow = dir || (j < w ? 1 : -1);
    for (let k = -3; k <= 3; k++)
      rect(x + (dir < 0 ? w - u - 6 : u - w + 6) - arrow * abs(k), y + k, 3, 1, tint);
  }
}
function laneFrom(x, end, y, h, urgent) {
  laneMark((x + end) / 2, y, abs(end - x) / 2, h, urgent, Math.sign(end - x));
}
function echoPose(m) {
  const keys =
    m.combo != null
      ? comboArt[selected][m.combo]
      : {
          heavy: heavyKeys[selected],
          air: [8, 32, m.airMove === 'dive' ? 39 : m.airMove === 'reverse' ? 37 : 6, 8, 15],
          kick: [20, 8, 6, 39, 24],
          upper: [20, 34, 38, 7, 12],
          lift: [20, 32, 38, 7, 12],
          low: [14, 15, 36, 36, 15],
          back: [12, 4, 37, 16, 12],
          dash: [13, 32, 33, p.hero.dash.pose, 14],
          stomp: [8, 8, 39, 15, 12],
        }[m.act] || [20, 4, 5, 16, 12];
  if (m.t > 22) return 0;
  return keys[m.t > 10 ? 0 : m.t > 0 ? 1 : m.t > -5 ? 2 : m.t > -8 ? 3 : 4];
}
function markers() {
  for (const e of enemies) {
    const d = e.dir,
      border = left + (d > 0 ? W : 0);
    if (e.state === 'warn' || e.state === 'rush' || secondSwing(e)) {
      const rush = e.state === 'rush',
        extra = e.charge ? (rush ? e.t : rushTime(e)) * rushSpeed(e) : 0;
      laneFrom(
        e.x - d * meleeBehind,
        clamp(e.x + d * (meleeReach(e) + extra), left, left + W),
        e.y,
        meleeDepth,
        rush || e.t < 12
      );
    }
    if (e.state === 'dive') laneMark(e.x, e.y, ...diveSize, !e.alt, d);
    if (e.state !== 'aim') continue;
    const urgent = e.t <= 14;
    if (e.type === 7) {
      for (const { x, remaining } of jawTargets(e)) {
        if (remaining <= 0) continue;
        laneMark(x, e.ty, ...jawSize, remaining <= 13);
        if (e.t > jawLock) continue;
        // The teeth rise through the floor only once their position is locked.
        const rise = ease(jawLock - e.t, 0, 7);
        c.save();
        c.beginPath();
        c.rect(x - 28, e.ty - 46, 56, 53);
        c.clip();
        sprite('machinery', 7, x, e.ty + 7 + (1 - rise) * 44, 51);
        c.restore();
      }
    } else if (e.type === 5) laneFrom(e.x, hookEnd(e), e.ty, hookDepth, urgent);
    else if (e.type === 9) for (const y of hammerLanes(e)) laneFrom(e.x, border, y, waveSize[1], urgent);
    else if (e.type === 3) laneFrom(e.x, border, e.ty, canSize[1], urgent);
    else {
      const king = e.type === 8,
        limit = king ? kingEdge : 0;
      const ground = clamp(
        e.x + d * (king ? kingDiveTicks : Math.ceil(e.alt / 6)) * 5,
        left + limit,
        left + W - limit
      );
      const edge = king ? kingEdge - diveSize[0] : 0;
      const end = clamp(e.x + d * (67 * 5 + diveSize[0]), left + edge, left + W - edge);
      laneFrom(clamp(ground - d * diveSize[0], left, left + W), end, e.ty, diveSize[1], urgent);
    }
  }
  if (world.steam >= 49) {
    laneMark(left + 216, world.line, 216, 11, world.steam < 66);
    if (world.steamValve != null) {
      const x = world.steamValve;
      const y = world.line;
      const d = y > 200 ? 1 : -1;
      for (let i = -4; i <= 4; i++) {
        rect(x + i * 2 - 1, y - d * abs(i) - 1, 4, 4, ink);
        rect(x + i * 2, y - d * abs(i), 2, 2, frost);
      }
    }
  }
  for (const { x, t } of world.awnings)
    if (t >= awningImpact) {
      laneMark(x, awningLane, ...awningSize, t <= awningRelease);
      if (!book.hitboxes)
        for (const side of [-1, 1]) {
          const edge = x + side * awningSize[0];
          const y = awningLane + awningSize[1] - 2;
          rect(edge - 5, y, 10, 3, ink);
          rect(edge - 4, y, 8, 1, t <= awningRelease ? '#ff8459' : gold);
        }
    }
  if (world.crate >= cargoImpact && world.crate <= cargoWarning) {
    const x = world.crateX ?? left + 225;
    laneMark(x, 201, ...cargoSize, world.crate < 66);
    shadow(x, 201, Math.min(116, (cargoWarning - world.crate) * 2));
  }
  for (const m of world.tapes) {
    if (m.t > 62) continue;
    if (m.t > 0) laneMark(m.x, m.y, echoWidth(m), 16, m.t < 25);
    c.save();
    c.globalAlpha = m.t > 0 ? 0.44 + 0.32 * ease(22 - m.t, 0, 22) : 0.93 * clamp((m.t + 11) / 7, 0, 1);
    c.filter = 'sepia(1) hue-rotate(270deg) saturate(5)';
    strikeSprite(echoPose(m), m.x, m.y, m.dir);
    c.restore();
  }
}
function linkLine(x, y, tx, ty, sag = 0) {
  const length = Math.hypot(tx - x, ty - y);
  if (length < 1) return;
  const count = Math.ceil(length / 32);
  for (let i = 0; i < count; i++) {
    const u = i / count,
      v = (i + 1) / count;
    const dx = (tx - x) / count,
      dy = (ty - y) / count + 4 * sag * (v * (1 - v) - u * (1 - u));
    detail(
      'chain',
      x + (tx - x) * u,
      y + (ty - y) * u + 4 * sag * u * (1 - u),
      Math.ceil(Math.hypot(dx, dy)) + 1,
      Math.atan2(dy, dx),
      0,
      0.5,
      1,
      5
    );
  }
}
function flare(x, y, r, tint) {
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4,
      b = j % 2 ? 0.72 : 1;
    for (let k = 3; k < r * b; k += 2)
      rect(x + Math.cos(a) * k - 1, y + Math.sin(a) * k, 3, 2, k < r * 0.62 ? cream : tint);
  }
}
function drawChargeTape({ x, y, start }) {
  const age = tick - start;
  const burstY = y - 78;
  const [sx, sy, sw, sh] = frames.gear[31 - 12];
  if (age < tapeBreak) {
    const rise = ease(age, 0, tapeBreak);
    c.save();
    c.translate(x, Math.round(y - 28 - 50 * rise));
    c.rotate(-0.2 * Math.sin(Math.PI * rise));
    const width = Math.round(10 + 22 * rise);
    const height = Math.round((width * sh) / sw);
    c.drawImage(art.gear, sx, sy, sw, sh, -width / 2, -height / 2, width, height);
    c.restore();
    return;
  }
  const elapsed = age - tapeBreak;
  if (elapsed >= 24) return;
  const cut = Math.floor(sw / 2);
  const fade = 1 - ease(elapsed, 14, 24);
  c.save();
  c.globalAlpha *= fade;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x + side * (8 + 1.4 * elapsed), burstY - 1.8 * elapsed + 0.13 * elapsed ** 2);
    c.rotate(side * elapsed * 0.12);
    for (let j = 0; j < Math.min(12, elapsed); j++) {
      const ribbonY = Math.sin(j * 0.54 + elapsed * 0.41) * j * 0.4;
      rect(-side * (7 + j), ribbonY, 2, 2, ink);
      rect(-side * (7 + j), ribbonY, 2, 1, '#a9583b');
    }
    const height = Math.round((32 * sh) / sw);
    c.drawImage(
      art.gear,
      sx + (side < 0 ? 0 : cut),
      sy,
      side < 0 ? cut : sw - cut,
      sh,
      -8,
      -height / 2,
      16,
      height
    );
    c.restore();
  }
  if (elapsed < 9) flare(x, burstY, 4 + 2 * elapsed, '#ff943e');
  c.restore();
}
function drawMaskChargeFlight({ x, y, start, gain }) {
  const age = tick - start;
  if (!gain || age < tapeBreak || age >= maskArrival + (gain - 1) * maskChargeSpacing + 12) return;
  const mask = $('horseMask')?.getBoundingClientRect();
  const screen = canvas.getBoundingClientRect();
  const destX = mask?.width ? ((mask.left + mask.width / 2 - screen.left) * W) / screen.width : W - 44;
  const destY = mask?.width ? ((mask.top + mask.height / 2 - screen.top) * H) / screen.height : H - 68;
  const fromX = x - cam;
  const fromY = y - 78;
  for (let i = 0; i < gain; i++) {
    const elapsed = age - i * maskChargeSpacing;
    if (elapsed < tapeBreak) continue;
    if (elapsed >= maskArrival) {
      const impact = elapsed - maskArrival;
      if (impact >= 12) continue;
      c.save();
      c.globalAlpha = 1 - impact / 12;
      flare(destX, destY, 11 + 1.5 * impact, '#ff953e');
      c.restore();
      continue;
    }
    for (let trail = 5; trail >= 0; trail--) {
      const u = clamp((elapsed - tapeBreak - trail) / (maskArrival - tapeBreak), 0, 1);
      const px = fromX + (destX - fromX) * u;
      const py = fromY + (destY - fromY) * u - (38 + i * 18) * Math.sin(Math.PI * u);
      if (trail) {
        rect(px - 2, py - 2, 5, 4, '#37182a');
        rect(px - 1, py - 1, 3, 2, trail > 2 ? '#f47628' : gold);
      } else {
        glint(px, py, 7, ink);
        glint(px, py, 5, gold);
        rect(px - 1, py - 1, 3, 3, cream);
      }
    }
  }
}
// The tail points to the actor. Animate the dots on the audio clock, even during hitstop.
function speechBubble(ctx, x, y, side, phase) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(side, 1);
  function bar(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  bar(-2, -11, 20, 9, ink);
  bar(0, -13, 16, 13, ink);
  bar(0, -4, 7, 5, ink);
  bar(-1, 1, 5, 2, ink);
  bar(-2, 3, 3, 1, ink);
  bar(-1, -10, 18, 7, cream);
  bar(1, -12, 14, 11, cream);
  bar(1, -2, 14, 1, '#e1ae65');
  bar(1, -3, 4, 3, cream);
  bar(0, 0, 3, 1, cream);
  bar(0, 1, 1, 1, cream);
  bar(2, -11, 10, 1, '#fff');
  for (let i = 0; i < 3; i++) {
    const active = (side > 0 ? i : 2 - i) === phase;
    bar(3 + i * 4, active ? -9 : -7, 2, 2, ink);
  }
  ctx.restore();
}
function drawSpeaker(offset = 0) {
  const a = speaking?.actor;
  if (!a || mode !== 'play' || !book.effects || speaking.ctx.state !== 'running') return;
  const hero = a === p,
    age = speaking.ctx.currentTime - speaking.start;
  if (age < 0 || age >= speaking.duration || (!hero && !enemies.includes(a))) return;
  if (a.x < cam || a.x > cam + W || (hero && !p.hp)) return;
  const down =
    !hero &&
    (a.state === 'down' || a.state === 'ko' || (a.state === 'rise' && a.landed != null && a.t >= 10));
  const alert = !hero && (a.state === 'aim' || a.state === 'warn' || a.state === 'wait' || secondSwing(a));
  const lift = hero ? a.z + soloLift() : enemyLift(a) + (a.alt || 0);
  const crouched = world.intro > 24 || (a.state === 'dizzy' && a.t > 5);
  const height = hero ? (selected === 3 ? 100 : 94) : down ? 37 : enemyHeight[a.type] * (crouched ? 0.74 : 1);
  const top = a.y - lift - height;
  const side = a.x - cam < 42 ? 1 : a.x - cam > W - 42 ? -1 : -a.dir;
  const minY = world.intro ? 46 : a.x - cam < 190 ? 74 : 58;
  const sideShift = alert || top < minY + 7 || a.state === 'dizzy' ? 20 : 5;
  const x = a.x - offset + side * (down ? 22 : sideShift);
  const y = Math.max(minY, top - 7);
  speechBubble(c, x, y, side, Math.floor(age * 9) % 4);
}
const steamTiles = [];
function steamTile(frame) {
  if (steamTiles[frame]) return steamTiles[frame];
  const tile = document.createElement('canvas');
  tile.width = tile.height = 40;
  const ctx = tile.getContext('2d');
  const pixels = ctx.createImageData(40, 40);
  const colors = [
    [55, 81, 89],
    [100, 145, 150],
    [161, 206, 201],
    [226, 238, 216],
  ];
  // Several turbulent lobes roll into one silhouette, with distinct rims and gaps.
  const lobes = [
    [20, 23, 12],
    [13, 17, 8],
    [23, 13, 8],
    [28, 22, 8],
    [13, 28, 6],
    [25, 30, 6],
    [7, 21, 4],
  ].map(([x, y, radius], i) => [
    x + 2.4 * Math.sin(frame + i * 2.1),
    y + 2 * Math.cos(frame * 1.4 + i),
    radius,
  ]);
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 40; x++) {
      let density = 0;
      for (const [cx, cy, r] of lobes)
        density += Math.max(0, 1 - ((x - cx) ** 2 + (y - cy) ** 2) / r ** 2) ** 2;
      const grain = Math.sin(x * 2.24 + y * 1.72) * Math.sin(x * 0.75 - y * 2.3);
      density += 0.09 * grain + 0.12 * Math.sin(y * 0.77 + frame + Math.cos(x * 0.6));
      if (density < 0.19) continue;
      const color = colors[clamp(Math.floor(density * 2.6 + (26 - y) * 0.035), 0, 3)];
      const i = (y * 40 + x) * 4;
      pixels.data.set([...color, Math.min(244, Math.ceil(density * 4) * 61)], i);
    }
  ctx.putImageData(pixels, 0, 0);
  steamTiles[frame] = tile;
  return tile;
}
function drawSteamVents(y) {
  for (let slot = Math.floor(cam / 54); slot <= Math.floor((cam + W) / 54); slot++) {
    const x = 27 + 54 * slot;
    rect(x - 9, y - 2, 19, 5, '#251c2b');
    rect(x - 8, y - 2, 17, 1, '#a78a73');
    rect(x - 8, y + 2, 17, 1, '#655451');
    for (let bar = -6; bar < 8; bar += 3) rect(x + bar, y - 1, 1, 3, '#735f60');
  }
}
function drawSteam() {
  const elapsed = 49 - world.steam;
  if (elapsed < -16) return;
  const first = Math.ceil((left - 27) / 54);
  for (let i = first; i < first + 8; i++) {
    const x = 27 + 54 * i,
      y = world.line;
    c.save();
    if (elapsed >= 0)
      for (let j = 4; j >= 0; j--) {
        const age = elapsed + 11 - j * 6 + (i % 3) * 2;
        if (age < 0 || age > 41) continue;
        const drift = Math.sin(i * 2.4 + age * 0.08) * age * 0.47;
        const width = 19 + age * 1.38;
        const height = 23 + age * 0.7;
        const rise = 2 + age * (3.15 - 0.025 * age);
        c.globalAlpha = Math.min(1, (age + 2) / 6) * (1 - (age / 42) ** 1.5) * 0.96;
        c.drawImage(
          steamTile((i + j * 3) % 7),
          Math.round(x + drift - width / 2),
          Math.round(y - rise - height / 2),
          Math.round(width),
          Math.round(height)
        );
      }
    if (elapsed < 15) {
      c.globalAlpha = elapsed < 0 ? 0.32 : 0.91;
      const height = elapsed < 0 ? 7 : 36 - elapsed;
      c.drawImage(steamTile(i % 7), x - 6, y - height, 12, height + 2);
    }
    c.restore();
  }
}
function drawCargo() {
  const t = world.crate;
  if (!t || t > cargoWarning) return;
  const x = world.crateX ?? left + 225;
  const sway = t >= cargoRelease ? Math.sin((t - cargoRelease) * 0.17) * 2 : 0;
  const y = cargoBottom(t);
  rect(x - 2, 0, 5, Math.max(0, y - 109), ink);
  rect(x, 0, 2, Math.max(0, y - 109), '#aa816a');
  c.save();
  c.globalAlpha *= t >= cargoRelease ? 0.88 : 1 - 0.3 * (1 - Math.min(1, t / 25));
  sprite('machinery', 3, x + sway, y, 120);
  c.restore();
}
function drawAwning({ x, t }) {
  const fall = clamp((awningRelease - t) / (awningRelease - awningImpact), 0, 1);
  const sag = 7 * ease(awningWarning - t, 0, 16);
  const age = Math.max(0, awningImpact - t);
  const y = 93 + sag + (awningLane - 93 - sag) * fall ** 2 + Math.min(5, age);
  const tilt = t > awningRelease ? 0.16 * ease(awningWarning - t, 0, 16) : 0.16 - fall * 0.31;
  if (t > awningRelease) {
    // The broken support stays above the tilted cloth until the other end lets go.
    rect(x - 53, 77, 106, 3, '#4d2633');
    rect(x - 52, 77, 105, 1, '#d3a088');
    linkLine(x - 51, 79, x - 49, y - 25, 2);
    drawShard(5, x + 47, 81 + sag, tick * 0.13, 8);
    if (t > awningWarning - 12) glint(x + 51, 80 + sag, 5, gold);
  }
  c.save();
  c.globalAlpha *= Math.min(1, t / 9);
  c.translate(Math.round(x), Math.round(y));
  c.rotate(tilt);
  c.scale(1, 1 - age * 0.035);
  // Use the painted canvas and scalloped trim from Frytbuła's terrace.
  c.beginPath();
  c.moveTo(-48, -30);
  c.lineTo(48, -30);
  c.lineTo(54, -13);
  c.lineTo(54, -3);
  for (let j = 53; j >= -53; j--) c.lineTo(j, -2 + Math.round(2 * Math.sin(((j + 54) * Math.PI) / 5) ** 2));
  c.lineTo(-54, -3);
  c.lineTo(-54, -13);
  c.closePath();
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.stroke();
  c.clip();
  c.drawImage(art.fries, 29, 78, 450, 76, -54, -31, 108, 32);
  c.restore();
}
function drawThreats() {
  for (const e of enemies) {
    const s = e.state,
      d = e.dir;
    if (s === 'aim' || s === 'warn' || secondSwing(e)) {
      const hard = breaksBlock(e),
        mark =
          secondSwing(e) || (s === 'warn' && e.secondKey) || (s === 'aim' && e.returning)
            ? '2'
            : hard
              ? '!!'
              : '!';
      const king = e.type === 8;
      const x = e.x + (king ? d * 59 : 0);
      const y = Math.max(
        x - cam < 190 ? 63 : 55,
        e.y - (e.alt || 0) - (king ? 83 : boss(e.type) ? 132 : 113)
      );
      label(mark, clamp(x, cam + 13, cam + W - 13), y, 2, hard ? danger : e.t < 8 ? cream : frost, true, 1);
    }
    if (s === 'aim' && e.type === 7) {
      for (const { x, remaining, number } of jawTargets(e)) {
        if (remaining <= 0) continue;
        const locked = e.t <= jawLock,
          color = locked && remaining <= 13 ? danger : gold;
        const cx = clamp(x, left + 14, left + W - 14);
        label(String(number), cx, e.ty - 49, 1, locked ? cream : gold, true, 1);
        if (locked) {
          rect(cx - 13, e.ty - 39, 26, 4, ink);
          const duration = e.split && number === 1 ? jawLock - jawGap : jawLock;
          rect(cx - 12, e.ty - 38, 24 * (remaining / duration), 2, color);
        }
      }
    }
    if (s === 'cast' || s === 'reel') {
      const x = e.tip,
        y = e.ty - 53,
        hand = e.x + d * 50;
      if ((x - hand) * d > 7) linkLine(hand, e.y - 64, x, y, s === 'cast' ? 6 : 1);
      sprite('machinery', 6, x, y + 11, 21, -d);
      if (s === 'cast') speedLines(x, y + 5, d, 3, '#ffab60');
      else if (e.t > 8) flare(x, y, (e.t - 8) * 4, gold);
    }
    if (s === 'rush' || (s === 'swing' && tick - e.struck < 5)) {
      const u = s === 'rush' ? 0 : (tick - e.struck) / 5;
      const r = meleeReach(e),
        tint = e.type === 4 ? frost : e.type === 2 ? gold : e.type === 10 ? '#ff69bf' : '#ff714f';
      for (let j = -12; j <= 12; j++) {
        const h = j * 2;
        rect(e.x + d * (r - abs(j) * 0.7) - 2, e.y - 54 + h, 4, 2, j % 4 ? tint : cream);
      }
      if (s === 'swing') flare(e.x + d * r, e.y - 54, (1 - u) * 16, tint);
    }
    if (book.hitboxes && s === 'dive' && !e.alt)
      for (const sign of [-1, 1]) rect(e.x + sign * 27 - 4, e.y - 3, 9, 2, danger);
    if (e.type === 10 && objects.some(o => o.id === 28 && o.hp)) {
      for (const o of objects)
        if (o.id === 28 && o.hp) {
          const y = o.y - 85 + Math.round(2 * Math.sin(tick * 0.14));
          rect(o.x - 8, y - 3, 17, 15, ink);
          label('A', o.x, y, 1, gold);
          label('V', o.x, y + 10, 1, gold);
        }
    }
  }
  for (const m of world.tapes) {
    if (m.t <= 0 || m.t > 62) continue;
    const x = clamp(m.x, left + 23, left + W - 23),
      y =
        m.y -
        111 -
        (m.i &&
        world.tapes.some(
          other => other !== m && other.t > 0 && abs(other.x - m.x) < 43 && abs(other.y - m.y) < 18
        )
          ? 18
          : 0);
    rect(x - 21, y - 2, 42, 15, ink);
    label('ECHO ' + (m.i + 1), x, y, 1, '#ff83ce');
    rect(x - 19, y + 9, Math.ceil((38 * m.t) / 62), 2, m.t < 16 ? danger : '#ff83ce');
  }
  for (const m of world.tapes)
    if (m.t <= 0)
      for (const d of [-1, 1]) {
        const w = echoWidth(m);
        rect(m.x + (d < 0 ? -w : 0), m.y - 42 + m.t, w, 4, '#ff69bf');
        flare(m.x + d * w, m.y - 43 + m.t, 12 + m.t, cream);
      }
  drawCargo();
  for (const awning of world.awnings) drawAwning(awning);
}
function missiles() {
  for (const b of world.bolts) {
    const d = Math.sign(b.v),
      age = (b.wave ? 178 : b.weapon ? 68 : 120) - b.t;
    const tint = b.wave ? (b.back ? frost : gold) : b.friend ? p.hero.color : '#ff7954';
    shadow(b.x, b.y, b.wave ? 27 : 22);
    if (b.wave) {
      // The leading crest travels with the point that deals damage.
      const phase = [0, 1, 2, 1][Math.floor(age / 3) % 4];
      sprite('breakers', phase + (b.back ? 3 : 0), b.x, b.y + 2, 42, d, 0.67);
      if (age < 7 && !b.back) {
        flare(b.x, b.y - 8, 20 - age * 2, cream);
        electricArc(b.source.x + d * 30, b.source.y - 9, b.x, b.y - 7, age);
      }
      if (b.friend) flare(b.x, b.y - 11, 9 + (age % 5), p.hero.color);
      if (b.back && abs(b.x - left - 216) > 185) flare(b.x, b.y - 18, 12, frost);
      continue;
    }
    const kind = b.weapon || 'can',
      w = weapons[kind],
      disc = kind === 'cymbal',
      fish = kind === 'fish';
    const release = b.source && !b.friend ? clamp(1 - age / 10, 0, 1) : 0;
    const y =
      b.y -
      44 -
      11 * Math.sin(Math.min(1, age / (b.weapon ? 55 : 82)) * Math.PI) +
      release * ((b.handY ?? b.y) - b.y - 23);
    c.save();
    c.translate(Math.round(b.x), Math.round(y));
    c.scale(d, 1);
    for (let j = 1; j <= 4; j++) {
      const offset = (age + j * 7) % 9;
      rect(-11 - j * 5 - offset, j * 4 - 10, 5 + offset, 1, j === 2 ? cream : tint);
      if (kind === 'can' || fish) rect(-j * 9, offset - 6, 2, 2, frost);
    }
    if (disc) {
      oval(0, 0, 20, 5, ink);
      oval(0, 0, 19, 4, gold);
      rect(-17, 0, 34, 2, cream);
      sprite('scenery', w.frame, 0, 4, 36);
      flare((age % 12) * 3 - 16, 0, 6, cream);
    } else {
      c.rotate(
        fish ? Math.sin(age * 0.51) * 0.48 : kind === 'chain' ? 0 : kind === 'can' ? age * 0.21 : age * 0.32
      );
      if (w.frame) {
        const [, , width, height] = frames.scenery[w.frame];
        sprite('scenery', w.frame, 0, height / 4, width / 2);
      } else if (w.pic) {
        const size =
          kind === 'can' ? 14 : kind === 'chain' ? 26 : kind === 'bottle' ? 11 : kind === 'oar' ? 39 : 26;
        const [, , width, height] = frames.gear[w.pic - 12];
        gear(w.pic, 0, (size * height) / width / 2, size);
      } else weaponSprite(kind, -w.length / 2, 0, 1, 0);
    }
    c.restore();
    rect(b.x - 6, b.y - 1, 13, 2, tint);
  }
}

// Impact is immediate across the whole span. The following frames dissipate inwards.
function beatImpact(f) {
  const age = 10 - f.t,
    r = f.span;
  c.save();
  c.translate(f.x, f.y);
  c.scale(f.d, 1);
  c.globalAlpha = f.t / 10;
  for (let j = f.front ? -22 : -r; j <= r; j += 4) {
    const q = j / r,
      h = Math.sin(q * Math.PI * 4 + age * 0.47);
    if (selected === 0) {
      const y = -52 + Math.sin(j * 0.13 + age) * 8;
      rect(j, y, 5, 4, cream);
      rect(j, y - 3, 5, 2, gold);
    } else if (selected === 1) {
      const height = 26 + Math.abs(h) * 55;
      rect(j, -51 - height / 2, 3, height, f.color + '87');
      rect(j, -52 - height / 2, 3, 4, cream);
    } else if (selected === 2) {
      const y = -48 + (q - 0.5) * (f.i % 2 ? 78 : -78);
      rect(j, y, 6, 6, f.color);
      rect(j, y, 5, 2, cream);
      if (j % 3 === 0) rect(j, y + h * 12, 8, 2, f.color);
    } else if (selected === 3) {
      const y = -3 + h * 4;
      rect(j, y, 6, 4, f.color);
      rect(j, y + 1, 4, 1, cream);
      if ((j + 3) % 12 === 0) rect(j, y - age * (3 + h), 4, 5, cream);
    } else {
      const y = Math.sqrt(Math.max(0, 1 - q * q)) * 19;
      for (const side of [-1, 1]) rect(j, side * y, 5, 4, f.i === 2 ? cream : f.color);
    }
  }
  for (const sign of f.front ? [1] : [-1, 1]) flare(sign * r, selected > 2 ? -5 : -48, 18 - age, f.color);
  c.restore();
}
// Primary ink, shadow colour and resting tilt. Angles diminish on longer lines.
const popStyles = {
  heal: ['#96ff72', '#13bc91', 0.085],
  guard: ['#8afaff', '#4084ff', 0.12],
  loot: ['#ffe853', '#ff8525', 0.11],
  power: ['#ff7acb', '#ac42ff', 0.19],
  impact: ['#ff9651', '#ff375a', 0.16],
  combo: ['#fff498', '#ee4278', 0.09],
  alert: ['#ff845f', '#e52556', 0.055],
  bonus: ['#81ffcc', '#3d9aff', 0.06],
};
function burstText(text, x, y, color, age, leftTime, style, seed) {
  const [base, edge, tilt] = popStyles[style],
    dir = seed % 2 ? 1 : -1;
  const enter = Math.max(0, 1 - age / 9),
    exit = Math.max(0, 1 - leftTime / 12);
  const spring = Math.sin(age * 0.65) * Math.exp(-age * 0.19);
  const small = style === 'combo',
    wide = text.length > 16;
  const scale = Math.min(
    380 / (6 * text.length),
    (wide ? 1.06 : small ? 1.12 : 1.24) * (1 + 0.37 * spring - 0.5 * enter ** 3 - 0.62 * exit ** 2)
  );
  const angle =
    dir *
    Math.min(tilt + (seed % 5) * 0.009, 1.35 / text.length) *
    (1 + 1.55 * enter ** 2 - 0.35 * spring + exit);
  const margin = (text.length * 3 + 1) * scale * (1 + 0.1 * spring) + 3;
  c.save();
  c.translate(clamp(x, margin, W - margin), y);
  c.rotate(angle);
  c.scale(scale * (1 + 0.1 * spring), scale * (1 - 0.12 * spring));
  c.globalAlpha = Math.min(1, (age + 1) / 3, 1 - exit ** 2);
  const half = text.length * 3;
  if (age < 14 && !small) {
    const r = age / 14;
    for (const side of [-1, 1]) {
      const u = side * (half + 4 + 7 * r),
        v = side * 5 * r;
      if (style === 'heal' || style === 'loot' || style === 'bonus') {
        rect(u - 3, v - 1, 6, 2, edge);
        rect(u - 1, v - 4, 2, 8, cream);
      } else
        for (let j = -1; j <= 1; j++) {
          rect(u - 2, j * (3 + 4 * r), 5 - r * 4, 2, j ? edge : cream);
        }
    }
  }
  // Draw at double resolution for a thin outline around each glyph.
  c.scale(0.5, 0.5);
  label(text, 0, -6, 2, edge, true, 0);
  label(text, 0, -8, 2, age < 2 ? cream : color || base, true, 0);
  c.beginPath();
  c.rect(-half * 2 - 2, -18, half * 4 + 4, 14);
  c.clip();
  label(text, 0, -8, 2, cream, true, 0);
  c.restore();
}
function popObstacles() {
  const boxes = [
    { x: 91, y: 29, w: 91, h: 30 },
    { x: 224, y: 23, w: 91, h: 23 },
  ];
  function body(x, y, height, width) {
    boxes.push({ x: x - cam, y: y - height / 2, w: width, h: height / 2 });
  }
  body(p.x, p.y - p.z - soloLift(), 110, 38);
  for (const e of enemies) {
    const lift = enemyLift(e);
    const h = e.state === 'down' || e.state === 'ko' ? 45 : e.type === 6 ? 46 : boss(e.type) ? 124 : 105;
    body(e.x, e.y - (e.alt || 0) - lift, h, e === world.bossFall ? 61 : 36);
    if (e.state === 'warn' || e.state === 'aim' || secondSwing(e)) body(e.x, e.y, 138, 13);
  }
  return boxes;
}
function popSlot(boxes, x, y, w, h, side, previous) {
  const fits = (u, v) =>
    u >= w &&
    u <= W - w &&
    v >= h &&
    v <= H - h &&
    !boxes.some(b => abs(b.x - u) < b.w + w && abs(b.y - v) < b.h + h);
  if (previous && fits(previous.x, previous.y)) return previous;
  let best = null,
    cost = Infinity;
  for (let v = 48; v <= 141; v += 4)
    for (let u = w; u <= W - w; u += 6) {
      const dx = u - x,
        dy = v - y;
      const score = (side ? abs(dx) - w - 26 : dx) ** 2 + dy * dy * 2 + (dx * side < 0 ? 640 : 0);
      if ((!side || abs(dx) < w + 96) && score < cost && fits(u, v)) {
        cost = score;
        best = { x: u, y: v, w, h };
      }
    }
  return best;
}
function styleRise(style, age, enter, exit) {
  if (style === 'heal' || style === 'loot') return 6 * enter ** 2 - (7 * age) / 52 - 2 * exit;
  if (style === 'guard') return -5 * enter ** 2 + 4 * exit ** 2;
  return 5 * enter ** 2 - 4 * Math.sin((age * Math.PI) / 52) + 6 * exit ** 2;
}
function floatingText(boxes) {
  for (const f of fx)
    if (f.kind === 'label') {
      const age = 52 - f.t,
        side = f.seed % 2 ? 1 : -1,
        x = f.x - cam;
      const w = Math.ceil(f.text.length * 4.25) + 7;
      if (abs(x - W / 2) > W / 2 + w) continue;
      const y = clamp(f.y - 22, 72, 113);
      // Reserve the entire arc so the letters don't shuffle during the bounce.
      const slot = popSlot(boxes, x, y, w, 17, side, f.slot);
      if (!slot) continue;
      boxes.push(slot);
      f.slot = slot;
      const enter = Math.max(0, 1 - age / 9),
        exit = Math.max(0, 1 - f.t / 12);
      const dx = Math.sign(slot.x - x) * (3 - 9 * enter ** 2 + 3 * exit);
      const dy = styleRise(f.style, age, enter, exit);
      burstText(f.text, slot.x + dx, slot.y + dy, f.color, age, f.t, f.style, f.seed);
    }
}
function hudMessage(boxes, text, y, color) {
  const w = text.length * 3 + 4,
    h = 8;
  const slot = popSlot(boxes, 216, y, w, h, 0, { x: 216, y, w, h }) || { x: 216, y, w, h };
  label(text, slot.x, slot.y - 3, 1, color);
  boxes.push(slot);
}
function banner(boxes) {
  const { s, t, total } = notice,
    age = total - t;
  const reward =
    /NOWA PŁYTA|HAŁAS|GARNITUR|WLEPKA|MASKA|KOMPLET|NEW RECORD|NOISE|SUIT|STICKER|MASK|FULL SET/.test(s);
  const warning = /PARA!|HAMOWANIE|GŁOŚNIK|DŹWIG|STEAM!|BRAKING|SPEAKER|CRANE/.test(s);
  const color = /WLEPKA|MASKA|STICKER|MASK/.test(s) ? '#ff88ca' : s.includes(' / ') ? frost : null;
  const w = Math.min(208, Math.ceil(s.length * 4.2) + 6);
  const slot = popSlot(boxes, 216, 65, w, 14, 0, notice.slot || { x: 216, y: 65, w, h: 14 }) || {
    x: 216,
    y: 65,
    w,
    h: 14,
  };
  notice.slot = slot;
  burstText(
    s,
    slot.x,
    slot.y - 4 * Math.max(0, 1 - age / 8) ** 2,
    color,
    age,
    t,
    reward ? 'bonus' : warning ? 'alert' : 'loot',
    s.length
  );
  boxes.push(slot);
}
