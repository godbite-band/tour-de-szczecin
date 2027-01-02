'use strict';
// Fade only sprites drawn in front of the musician. Keep warning marks at full contrast.
function foregroundAlpha(x, y, reach) {
  const across = clamp((reach - abs(x - p.x)) / 22, 0, 1);
  const overlap = clamp((68 - abs(y - (p.y - p.z))) / 35, 0, 1);
  return 1 - 0.62 * across * overlap;
}
function sceneObject(o, target, front) {
  if (o.id === FRYGA || o.id === JARZYNA) {
    // The full height of Fryga can hide even a jumping fighter on the rear lane.
    const reach = o.id === FRYGA ? 57 : 46;
    const coverage = a => (a.y < o.y ? clamp((reach - abs(o.x - a.x)) / 22, 0, 1) : 0);
    let overlap = front ? coverage(p) : 0;
    for (const e of enemies) overlap = Math.max(overlap, coverage(e));
    c.save();
    c.globalAlpha *= 1 - overlap * 0.62;
    drawObject(o, target);
    c.restore();
    return;
  }
  if (!front || !(rolling(o) || [0, 7, 17, 18, 28, 30, FIAT].includes(o.id))) return drawObject(o, target);
  c.save();
  c.globalAlpha *= foregroundAlpha(o.x, o.y, o.id === FIAT ? 78 : 49);
  drawObject(o, target);
  c.restore();
}
function scene() {
  c.save();
  // Keep the landing and the player's feet above the lower title strip.
  const pan = world.intro ? Math.max(0, p.y - 212, enemies[0].y - 212) : 0;
  if (pan) c.translate(0, -Math.round(pan));
  if (shake) {
    rect(0, 0, W, H, ink);
    const kick = world.kick || 1,
      phase = (stun + shake) % 2 ? 1 : -1;
    c.translate(Math.round(kick * phase * shake * 0.55), Math.round(Math.sin(stun + shake) * shake * 0.26));
  }
  routeBackground();
  c.translate(-cam, 0);
  for (const a of world.remnants) drawFixture(a);
  for (const { x, y } of world.seats) {
    shadow(x, y, 36);
    sprite('harbourart', 8, x, y, 32);
  }
  for (const wreck of world.wrecks) drawWreck(wreck);
  for (const f of fx) if (f.name === 'griffin') drawGriffin(f);
  if (world.control) drawObject(world.control, null);
  for (const boom of world.crossings) drawCrossing(boom);
  if (level === 3) {
    drawSteamVents(185);
    drawSteamVents(203);
    drawSteamVents(215);
  }
  markers();
  for (const f of fx) if (f.name === 'jaws' && f.y < p.y - jawSize[1]) visualJoke(f);
  if (world.demo && tick > world.demo.start) {
    const { x, y, start } = world.demo,
      u = clamp((tick - start) / (fallStart - fallLanding), 0, 1);
    drawDemo(
      x + (left + 216 - x) * u,
      y + (190 - y) * u - 78 * Math.sin(Math.PI * u),
      58 * ease(u, 0, 0.32),
      Math.sin(Math.PI * u) * 0.38
    );
  }
  const target = objectTarget();

  // Keep the hero readable during a cross-through or recoil. The small
  // rendering bias never changes the contact lane or the fighters' feet.
  const depth = a => (a.state === 'fall' ? H + 1 : a === p && p.inv ? p.y + 12 : a.y);
  const stack = [...objects, ...enemies, p, ...world.incoming];
  if (world.steam && world.steam <= 65) stack.push({ y: world.line, steam: true });
  if (world.waiting) stack.push(world.waiting);
  if (world.entry) stack.push(world.entry);
  stack.sort((a, b) => depth(a) - depth(b));
  for (let a of stack) {
    if (a.steam) drawSteam();
    else if (a === p) drawPlayer();
    else if (a.from != null) drawArrival(a);
    else if (a.type != null) {
      c.save();
      const reach = a.state === 'swing' || a.state === 'rush' || boss(a.type) ? 58 : 46;
      if (a.state !== 'fall' && a.y > depth(p))
        c.globalAlpha *= foregroundAlpha(a.x, a.y - (a.alt || 0) - enemyLift(a), reach);
      if (!world.intro) drawEnemy(a);
      c.restore();
    } else if (a !== target) sceneObject(a, target, a.y > depth(p));
  }
  if (target) sceneObject(target, target, true);
  if (target && !world.intro) interactionIcon(target);
  if (world.maskCharge && tick - world.maskCharge.start < tapeBreak + 24) drawChargeTape(world.maskCharge);
  missiles();
  if (!world.intro) drawSpeaker();
  drawThreats();
  for (let f of fx) {
    if (f.kind === 'arc') {
      electricArc(f.x, f.y, f.target.x, f.target.y - 46, f.t);
      continue;
    }
    if (f.kind === 'gag' && f.name === 'gate') {
      gateDebris(f);
      continue;
    }
    if (f.name === 'griffin' || (f.name === 'jaws' && f.y < p.y - jawSize[1])) continue;
    if (f.kind === 'gag') {
      visualJoke(f);
      continue;
    }
    if (f.kind === 'label') continue;
    if (f.kind === 'beat') beatImpact(f);
    if (f.kind === 'hit') {
      const w = Math.max(8, f.t * f.size);
      const [, , width, height] = frames.items[10];
      prop(10, f.x, f.y + (w * height) / (2 * width), w);
    }
    if (f.kind === 'piece') drawShard(7, f.x, f.y, f.vx * f.t, 9);
    if (f.kind === 'glass') {
      rect(f.x - 1, f.y - 1, 4, 3, '#403b51');
      rect(f.x, f.y - 1, 2, 1, '#e2e9db');
      rect(f.x + 1, f.y, 2, 1, '#99b4b6');
    }
    if (f.kind === 'chip') {
      c.save();
      c.translate(f.x, f.y);
      c.rotate(Math.atan2(f.vy, f.vx));
      c.scale(clamp(f.t / 5, 0.15, 1), 0.48);
      sprite('items', 10, 0, 4, 10);
      c.restore();
    }
    if (f.range) drawSpecial(f);
  }
  drawHitboxes();
  c.restore();
  if (world.intro) drawEntrance(enemies[0], world.intro, Math.round(pan));
  else {
    hud(target);
    drawActionMeter(target);
  }
  if (book.music === 'godbite') drawSongTitle();
  if (world.maskCharge) drawMaskChargeFlight(world.maskCharge);
}

function drawSpecial(f) {
  const age = 25 - f.t,
    r = Math.round(f.range * (1 - 0.28 * Math.min(1, age / 24))),
    tint = f.t % 3 ? f.color : cream;
  c.save();
  c.translate(Math.round(f.x), Math.round(f.y));
  c.scale(f.d, 1);
  c.globalAlpha = Math.min(1, f.t / 8);
  if (f.kind === 'pull') {
    for (let j = 0; j < 3; j++) {
      c.strokeStyle = j ? f.color : cream;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -46, (f.range * f.t) / 6 + j * 5, 24 + f.t * 4, 0, 0, 7);
      c.stroke();
    }
  } else if (f.kind === 'ring') {
    const floor = p.hero.id === 'horacy';
    c.strokeStyle = tint;
    c.lineWidth = f.i === 2 ? 5 : 3;
    c.beginPath();
    c.ellipse(0, floor ? -5 : -48, r, r * (floor ? 0.25 : 0.45), 0, 0, 7);
    c.stroke();
  } else if (f.kind === 'wall') {
    for (let j = 0; j < 20; j++) rect(r - (j - 10) ** 2 * 0.36, -106 + j * 5, 4 + (j % 3), 6, tint);
  } else if (f.kind === 'slash') {
    for (let j = 0; j < 42; j++)
      rect(j * 5, -17 - (f.i % 2 ? j : 41 - j) * 2, 6, 2 + Math.min(5, f.t / 4), tint);
  } else {
    for (let d of [-1, 1])
      for (let n = 0; n < 6; n++) {
        let h = 4 + ((age + n * 5) % 7) * 4;
        rect((r - n * 6) * d, -h, 5, h, tint);
      }
  }
  c.restore();
}
