'use strict';
function projectiles() {
  for (const b of world.bolts) {
    b.x += b.v;
    b.t--;
    if (b.wave) {
      if (!b.back && (b.x < left + 6 || b.x > left + 426)) {
        b.back = true;
        b.v *= -1;
      }
      if (b.friend) showArea(b.x, b.y, ...waveSize, 'player', 1);
      else hurtZone(b.x, b.y, waveSize[0], 12, waveSize[1]);
      if (b.back && (b.source.x - b.x) * Math.sign(b.v) < 8) {
        if (b.source.hp) {
          dizzy(b.source, Math.max(b.source.state === 'dizzy' ? b.source.t : 0, b.friend ? 96 : 68));
          if (b.friend) hitEnemy(b.source, 26, Math.sign(b.v), 1, 'heavy');
        }
        b.t = 0;
      }
      continue;
    }
    if (!b.friend) {
      showArea(b.x, b.y, ...canSize, 'enemy', 1);
      let table = objects.find(
        o => o.id === 17 && o.up && o.hp && abs(o.x - b.x) < 19 && abs(o.y - b.y) < canSize[1]
      );
      const close = abs(p.x - b.x) < 50 && abs(p.y - b.y) < 19 && p.z < 24;
      if (
        table ||
        (close &&
          (parry(Math.sign(b.v)) ||
            (p.contact >= 0 &&
              p.contact < 10 &&
              (p.basic || ['back', 'upper', 'lift', 'dash', 'bat', 'heavy'].includes(p.act)))))
      ) {
        if (table) {
          if (table.used) {
            smashProp(table, 2, 1);
            b.t = 0;
            continue;
          }
          table.used = true;
        }
        b.friend = true;
        b.v *= -1.42;
        smash();
        gag('chime', b.x, b.y - 44, 14);
        continue;
      }
      if (abs(p.x - b.x) < canSize[0] && abs(p.y - b.y) < canSize[1] && p.z <= 29) {
        if (p.inv) {
          perfectDodge();
          continue;
        }
        hurt(Math.sign(b.v), 8);
        sample('pop', 0.29);
        gag('foam', b.x, b.y - 46, 23, Math.sign(b.v));
        b.t = 0;
      }
    } else {
      showArea(b.x, b.y, ...throwSize, 'player', 1);
      let target = enemies.find(
        e => e.hp && !b.hit?.has(e) && abs(e.x - b.x) < throwSize[0] && abs(e.y - b.y) < throwSize[1]
      );
      if (target) {
        if (!b.weapon && target.type === 3) {
          gag('foam', target.x, target.y - 59, 41, target.dir);
          puff(target.x, target.y - 92, 'PSSSS!');
        }
        if (b.weapon === 'bottle') sample('glass', 0.35);
        if (hitEnemy(target, b.damage || 32, Math.sign(b.v), 2)) {
          gain('throw');
          if (b.weapon === 'fish') {
            puff(target.x, target.y - 88, tr('PLASK!'), '#83efff');
            tone(440, 80, 0.11, 0.14, 'sine');
          }
        }
        if (b.hit) b.hit.add(target);
        else b.t = 0;
      }
    }
  }
  for (const b of world.bolts)
    if (
      b.weapon &&
      b.uses > 0 &&
      !['can', 'bottle'].includes(b.weapon) &&
      (b.t <= 0 || abs(b.x - left - 216) >= 240)
    ) {
      const x = clamp(b.x, left + 25, left + 396);
      item(4, x, Math.max(b.y, vanEdge(x)), b.weapon);
      objects.at(-1).uses = b.uses;
    }
  world.bolts = world.bolts.filter(b => b.t > 0 && abs(b.x - left - 216) < 240);
}
function hazards() {
  world.age++;
  if (world.age === 24 && !wave && !world.second) playLine(selected, 0, p);
  if (!level && cam >= 7 * W - 80 && tick % 240 === 105) sample('cat', 0.32, 1, 'roof', 24);
  if (level === 1) world.rail += braking() ? (1.35 * world.brake) / 54 : 1.35;
  if (world.finale && !--world.finale) {
    nextRoom();
    return;
  }

  if (world.brake) {
    let n = --world.brake;
    if (n === 54) world.braced = false;
    if (n <= 54 && (p.z || p.vz > 0 || held.hit || p.act === 'dodge')) world.braced = true;
    if (n === 54) {
      sample('brake', 0.23, 1.22);
      rumble('brake', 2);
      advise(tr('HAMUJE! TRZYMAJ A LUB SKOCZ'), 55, true);
      tone(730, 165, 0.68, 0.058);
    }
    if (n < 19) {
      if (!world.braced) p.x = clamp(p.x + 3.1, left + 22, left + 398);
      for (const e of enemies) if (e.state !== 'held') e.x = Math.min(left + 401, e.x + 2.7);
      for (let o of objects) if (o.id === 12 && !o.v && o.x < left + W) useObject(o, 1, true);
    }
    if (n === 1) {
      item(4, left + 12, 218, 'potato');
      world.spud = objects.at(-1);
      smash();
      say(tr('ZIEMNIAK TEŻ JEDZIE NA GAPĘ!'), 82);
    }
  }
  if (world.spud?.hp) {
    world.spud.x += 2.6;
    if (world.spud.x > left + 442) {
      world.spud.hp = 0;
      say(tr('ZIEMNIAK WYSIADŁ.'), 62);
    }
  }
  if (world.steam && --world.steam === 49) {
    showArea(left + 216, world.line, 216, 11, 'trap');
    sample('blast', 0.4, 0.94);
    sample('hiss', 0.26, 1.18, 'jet', 0, 0.035);
    if (abs(p.y - world.line) < 11 && !p.z && !p.vz) hurt(1, 7, false, 'trap');
    for (const e of enemies)
      if (e.hp && abs(e.y - world.line) < 11) {
        dizzy(e, 90);
        hitEnemy(e, 29, 1, 1);
      }
  }
  for (const awning of world.awnings) {
    if (--awning.t !== awningImpact) continue;
    const { x } = awning;
    sample('splinter', 0.3, 0.8, 'awning', 0, 0, awning);
    fallingImpact(x, awningLane, awningSize, 7, 29, -1);
    const side = x - left < W / 2 ? 1 : -1;
    item(20, clamp(x + side * (awningSize[0] + 15), left + 24, left + W - 25), 215);
    Object.assign(objects.at(-1), { spillFrom: x, spillAt: tick, ready: tick + awningImpact });
  }
  if (world.awnings.length) world.awnings = world.awnings.filter(awning => awning.t > 0);
  if (world.crate === cargoRelease)
    sample('chain', 0.28, 1.4, 'chain', 0, 0, { x: world.crateX ?? left + 225 });
  if (world.crate && --world.crate === cargoImpact) {
    const x = world.crateX ?? left + 225;
    sample('cargo', 0.45, 0.91, 'cargo', 0, 0, { x });
    sample('boom', 0.34, 0.84, 'drop', 0, 0.025, { x });
    fallingImpact(x, 201, cargoSize, 11, 46, 1);
  }
  if (world.crate === 1 && !cleared && !world.locked && !world.walk) {
    world.crate = 210;
    world.crateX = null;
  }
  projectiles();
  imitators();
}
const awningLane = 202,
  awningWarning = 68,
  awningRelease = 42,
  awningImpact = 17;
const cargoWarning = 114,
  cargoRelease = 57,
  cargoImpact = 35;
function cargoBottom(t) {
  if (t >= cargoRelease) return 7 + (4 * (cargoWarning - t)) / (cargoWarning - cargoRelease);
  if (t > cargoImpact) return 11 + 197 * ((cargoRelease - t) / (cargoRelease - cargoImpact)) ** 2;
  return 208 - 215 * ((cargoImpact - t) / cargoImpact) ** 1.5;
}
function fallingImpact(x, y, [width, depth], damage, crush, d) {
  hurtZone(x, y, width, damage, depth, 'trap');
  gag('dust', x, y, 16);
  tone(120, 31, 0.27, 0.15, 'sine');
  shake = Math.max(4, shake);
  for (const e of enemies) if (e.hp && abs(e.x - x) < width && abs(e.y - y) < depth) hitEnemy(e, crush, d, 1);
}
