'use strict';
const chargeTicks = 27;
function buffer(a) {
  if (a === 'hit') {
    p.usedHit = p.blocked = false;
    if (p.hero.id === 'szoplik' && !p.bat && !p.z) p.guardGrace = 10;
  }
  press[a] = a === 'hit' ? 18 : 13;
  commands[a] = {
    ...axis,
    dir: p.dir,
    back: a === 'hit' && axis.x === p.dir && tick < p.backUntil && p.dir === p.turnDir,
  };
}
function consume(a) {
  const input = commands[a] || { ...axis, dir: p.dir };
  delete press[a];
  delete commands[a];
  return input;
}
function nearEnemy(range, depth, test) {
  return enemies
    .filter(e => e.hp && abs(e.x - p.x) < range && abs(e.y - p.y) < depth && test(e))
    .sort((a, b) => abs(a.x - p.x) - abs(b.x - p.x))[0];
}
function attack(act, time, windup) {
  swingSound(windup >= 6 || act === 'bat');
  p.act = act;
  p.windup = windup;
  p.t = time;
  p.strike = time - windup;
  p.contact = -1;
  p.chain = 0;
  p.finisher = false;
  p.basic = false;
}
const pickupTicks = 11;
function loosePickup(o) {
  return o && (o.id === 4 || o.id === RECORD || !!foodNames[o.id]);
}
function canReleasePickup(input, target) {
  return !input.x && !input.y && loosePickup(target) && !p.chain && !p.counter;
}
function weaponPickupTime() {
  return pickupThreat() || nearEnemy(43, 21, e => e.state === 'down') ? pickupTicks : 0;
}
function standingTarget(e) {
  if (e.state === 'fly') return !p.bat && canJuggle(e, false, true);
  return e.state !== 'rise' && e.state !== 'down' && !(e.alt > 35);
}
function pickupThreat() {
  return (
    p.chain || p.counter || nearEnemy(p.bat ? weapons[p.weapon].reach : p.hero.reach, 22, standingTarget)
  );
}
function startHit({ x, y, dir, back }) {
  const h = p.hero;
  p.dir = dir;
  if (p.z || p.vz) {
    p.airMove = y > 0 ? 'dive' : x === -dir ? 'reverse' : 'kick';
    if (p.airMove === 'reverse') p.dir = -dir;
    if (y > 0) p.vz = -6;
    p.jumpGrab = false;
    attack('air', 19, 2);
    return;
  }
  // A counter follows the nearby opponent even if the dodge direction is still held.
  if (p.counter && !y) {
    const foe = nearEnemy(h.reach + 16, 26, standingTarget);
    if (foe) {
      dir = p.dir = Math.sign(foe.x - p.x) || dir;
      x = 0;
      back = false;
    }
  }
  const down = !p.counter && nearEnemy(43, 21, e => e.state === 'down');
  if (down && y < 0 && canLift(down)) {
    dropWeapon();
    grapple(down);
    return;
  }
  if (down && !x && !y) {
    p.dir = Math.sign(down.x - p.x) || dir;
    attack('stomp', 10, 3);
    return;
  }
  const demo = cleared && objects.find(o => o.id === 29 && o.hp);
  if (demo && !x && abs(demo.x - p.x) < h.reach + propRadius(demo) && abs(demo.y - p.y) < 22) {
    p.dir = dir = Math.sign(demo.x - p.x) || dir;
    back = false;
  }
  const target = objectTarget();
  if (target && !p.chain && !p.counter) {
    if (target === world.spud || !loosePickup(target) || (!x && !y && !pickupThreat())) {
      interact(target, x);
      return;
    }
    // Punch now. Only a sustained neutral press also picks up the original item.
    if (!x && !y && !p.bat && held.hit) {
      p.pickupPress = { target, time: 1 };
      p.charge = 0;
    }
  }
  if (p.bat) {
    p.dir = x || dir;
    attack('bat', 26, 5);
    return;
  }
  if (y > 0) {
    if (x) p.dir = x;
    attack('low', 19, 5);
    return;
  }
  if (x === -dir || (back && !y && !p.chain)) {
    p.dir = x;
    p.backUntil = 0;
    attack('back', 15, 2);
    return;
  }
  if (y < 0) {
    attack('lift', 21, 5);
    return;
  }
  const cabinet = !x && speakers().find(o => abs(o.x - p.x) < h.reach && abs(o.y - p.y) < 22);
  if (cabinet) p.dir = Math.sign(cabinet.x - p.x) || dir;
  const close = !cabinet && nearEnemy(h.reach + (p.counter ? 16 : 12), p.counter ? 26 : 22, standingTarget);
  if (close && !x && !p.chain && !p.counter && (close.x - p.x) * dir < 0) {
    p.dir = -dir;
    attack('back', 15, 2);
    return;
  }
  if (close && !x) p.dir = Math.sign(close.x - p.x) || dir;
  const i = p.chain ? p.combo + 1 : 0;
  p.combo = i;
  const time = h.duration[i];
  attack(h.combo[i], time, Math.ceil(time * 0.29));
  p.basic = true;
  p.finisher = i === h.combo.length - 1;
  // Rapid stationary kicks become a flurry without skipping the five-hit chain.
  p.fury = h.id === 'rykaczewski' && !x && !y && i >= 2 && tick - p.lastTap <= 26;
  p.lastTap = tick;
}
function swing() {
  p.contact = 0;
  const a = p.act,
    h = p.hero,
    id = h.id,
    bat = a === 'bat',
    heavy = a === 'heavy',
    air = a === 'air';
  const low = a === 'low' || a === 'slide',
    stomp = a === 'stomp',
    dash = a === 'dash';
  const dive = air && p.airMove === 'dive',
    bass = id === 'tomczak' && (heavy || p.finisher);
  const hook = heavy && id === 'hero',
    pull = hook || (bat && p.weapon === 'chain');
  const reach = bat
    ? weapons[p.weapon].reach
    : bass
      ? 118
      : hook
        ? 129
        : stomp
          ? 43
          : dash
            ? 48
            : dive
              ? id === 'tomczak'
                ? 63
                : 43
              : h.reach +
                (air && p.chasing ? 40 : p.counter ? 16 : air || heavy || low || p.finisher ? 13 : 0);
  const depth =
    bat && p.weapon === 'oar' ? 32 : stomp ? 21 : dive && id === 'tomczak' ? 30 : p.counter || air ? 26 : 22;
  const behind = stomp || dive ? reach : low ? 30 : 10;
  const covers = o =>
    abs(o.y - p.y) < depth &&
    abs(o.x - p.x) < reach + propRadius(o) &&
    (o.x - p.x) * p.dir > -behind - propRadius(o);
  showReach(p.x, p.y, p.dir, reach, behind, depth, 'player', dash ? 1 : 6);
  // Match the spark and the swing trail to the striking hand, foot or instrument.
  const floor = low || stomp || dive || bass;
  const high = bat || (p.basic && (!p.finisher || a === 'spin'));
  const height = floor ? 13 : a === 'knee' ? 36 : high ? 65 : hook ? 56 : 49;
  p.stroke = { x: p.x, y: p.y, reach, behind, depth, at: tick, d: p.dir, low: floor, height };
  const strong = !p.basic || p.finisher;
  const end = h.damage.at(-1);
  const damage = bat
    ? weapons[p.weapon].damage
    : heavy
      ? end + 6
      : stomp
        ? h.jab
        : dash
          ? h.dash.damage
          : low
            ? end
            : air
              ? end + (dive ? 6 : p.airMove === 'reverse' ? 3 : 1)
              : a === 'back'
                ? h.back
                : a === 'lift'
                  ? end + 3
                  : h.damage[p.combo] + (p.fury ? 2 : 0);
  if (!dash || p.t === 19) {
    world.action.push({ act: a, combo: p.basic ? p.combo : null, airMove: p.airMove });
    if (world.action.length > 2) world.action.shift();
  }
  if (bass)
    fx.push({ kind: 'bass', x: p.x + p.dir * 54, y: p.y, d: p.dir, t: 24, color: h.color, range: 58 });
  let landed = false;
  if (low) {
    for (const b of world.bolts)
      if (b.wave && !b.back && b.v * p.dir < 0 && covers(b)) {
        reflectWave(b);
        landed = true;
      }
  }
  const targets = hook ? [...enemies].sort((a, b) => abs(a.x - p.x) - abs(b.x - p.x)) : enemies;
  for (const e of targets)
    if (e.hp && covers(e)) {
      const down = e.state === 'down';
      if (
        (e.state === 'fly' && !canJuggle(e, air, p.basic && !low)) ||
        e.state === 'rise' ||
        (dash && p.dashHits.has(e))
      )
        continue;
      if ((stomp && !down) || (down && !low && !stomp && !dive)) continue;
      if ((bass || low) && e.alt > 20) continue;
      if (hook && (landed || boss(e.type) || e.type === 4)) continue;
      const remaining = e.t,
        d = Math.sign(e.x - p.x) || p.dir;
      if (dash && p.t < 5 && !p.firstImpact.has(e)) continue;
      const double = dash && id === 'horacy' && !p.firstImpact.has(e);
      if (double) p.firstImpact.set(e, p.t);
      if (dash) p.dashHits.add(e);
      const juggle = e.state === 'fly',
        height = enemyLift(e),
        hits = e.airHits || 0;
      const scale = juggle ? (hits ? 0.45 : 0.7) : 1;
      const kind = heavy ? 'heavy' : p.finisher ? 'finish' : strong || damage >= 15 ? 'strong' : 'tap';
      if (
        hitEnemy(
          e,
          Math.round(((double ? 9 : damage) + (p.counter ? counterBonus : 0)) * scale),
          d,
          strong && !pull && !stomp && !double ? 1 : 0,
          kind,
          p.stroke
        )
      ) {
        if (p.counter) {
          playLine(selected, 1, p);
          p.counter = 0;
          puff(e.x, e.y - 94, tr('KONTRA +') + counterBonus, p.hero.color);
          sample('crack', 0.36, 1.2, 'counter', 0.1, 0, e);
        }
        landed = true;
        if (juggle) {
          e.airHits = hits + 1;
          e.canBounce = false;
          e.bounced = true;
          reboundArc(e, height, 24, d * 1.7);
          continue;
        }
        if (!e.hp) continue;
        if (down) {
          e.state = 'down';
          e.t = remaining;
          e.v = 0;
        } else if (double && e.state === 'hurt') {
          e.v = p.hero.dash.speed * p.dir * clamp((p.t - 5) / 4, 0, 1);
          e.t = 18;
        } else if (p.basic && !p.finisher && !boss(e.type) && e.state === 'hurt') {
          e.v = 0.18 * d;
          e.t = Math.max(17, p.t + 7);
        }
        if (heavy && id === 'rykaczewski' && !boss(e.type)) {
          e.v = 1.28 * p.dir;
          e.launched = true;
          if (e.hp) p.follow = 24;
        }
        if (heavy && id === 'szoplik' && e.state === 'fly') e.v *= 1.33;
        if (pull && !boss(e.type)) {
          e.x = p.x + p.dir * 32;
          e.v = 0;
          dizzy(e, 31);
          puff(e.x, e.y - 86, tr('DO MNIE!'));
        }
      } else if (e.type === 4) smash();
    }
  p.stroke.landed = landed;
  // Props and blocked attacks never advance a combo.
  if (p.basic && !p.finisher) p.chain = landed ? p.t + 28 : 0;
  if (landed && p.basic && p.fury && p.combo === 2 && p.t > 5) puff(p.x, p.y - 96, tr('FURIA!'), h.color);
  if (!stomp)
    for (const o of objects)
      if (o.hp > 0 && (breakable(o) || specialObject(o) || o.id === 28 || o.id === 29) && covers(o)) {
        if (o.id === LETTER && !strong && (o.x - p.x) * p.dir <= 0) continue;
        if (dash && p.dashHits.has(o)) continue;
        if (dash) p.dashHits.add(o);
        hitProps(o, strong ? 3 : 1, p.dir, height);
        landed = true;
      }
  if (!stomp) strikeVan(p.stroke);
  if (landed) {
    if (heavy && id === 'szoplik')
      fx.push({ kind: 'wall', x: p.x, y: p.y, d: p.dir, t: 24, color: h.color, range: reach });
    if (!bat) tone(h.note * (p.basic ? p.combo + 1 : 2), h.note, 0.1, 0.036, 'triangle');
    if (strong && !stomp) gain(p.basic ? 'combo' : a);
    if (bat) p.bat--;
  } else if (!dash) tone(1, 1, 0.082, 0.026, 'noise');
}
function jump({ x, y, dir }, cancel) {
  p.chain = p.charge = 0;
  p.finish = false;
  p.follow = 0;
  p.dir = dir;
  if (!cancel && y > 0 && x) {
    p.dir = x;
    p.turn = p.backUntil = 0;
    attack('dash', 21, 2);
    p.dashHits = new Set();
    p.firstImpact = new Map();
    p.inv = Math.max(p.inv, 8);
    puff(p.x, p.y - 92, p.hero.dash.name, p.hero.color);
    tone(90, 240, 0.12, 0.045);
    return;
  }
  p.act = '';
  p.t = 0;
  p.strike = -1;
  p.vz = 6.1;
  p.chasing = false;
  p.rebound = false;
  p.edgeBuffer = 0;
  p.airMove = '';
  p.backUntil = 0;
  p.jumpY = cancel ? 0 : y;
  p.jumpX = cancel ? dir : x;
  p.jumpGrab = p.hero.id === 'tomczak' && !p.bat;
  p.momentum = cancel ? 3.5 : 0;
  tone(170, 490, 0.19, 0.05);
}
// Player bounds follow the camera. Thrown enemies still use physical walls.
const playerLeft = 25,
  playerRight = W - 36;
function edgeJump() {
  const dx = axis.x || p.jumpX,
    dy = axis.y || p.jumpY;
  const x = p.x - left;
  const van = !level && dx < 0 && p.x >= 119 && p.x <= 135 && p.y < 196;
  const side = van || (dx < 0 && x <= playerLeft + 16) ? 1 : dx > 0 && x >= playerRight - 16 ? -1 : 0;
  const depth = dy < 0 && p.y <= vanEdge(p.x) + 10 ? 1 : dy > 0 && p.y >= lanes[1] - 10 ? -1 : 0;
  if (!side && !depth) return;
  p.rebound = true;
  p.chasing = false;
  p.edgeBuffer = 0;
  p.jumpGrab = false;
  p.dir = side || -p.dir;
  p.turn = 0;
  p.vz = 5.1;
  p.momentum = 0;
  p.bounceX = side * 4.4;
  p.bounceY = depth * 2.15;
  rumble('wall', 2);
  gag('dust', p.x, p.y - p.z - 24, 11);
  tone(275, 720, 0.16, 0.07);
}
function sideWall(x, dx, clearance) {
  if (level !== 3) return 0;
  if (x <= 28 + clearance && dx < 0) return -1;
  if (x >= (bossPanel + 1) * W - 39 - clearance && dx > 0) return 1;
  return 0;
}
function flight() {
  if (!p.z && !p.vz) return;
  p.z += p.vz;
  p.vz -= 0.34;
  if (p.z <= 0) {
    p.chasing = false;
    p.z = p.vz = p.momentum = p.bounceX = p.bounceY = p.edgeBuffer = 0;
    p.jumpGrab = false;
    p.landing = 6;
    rumble('land');
    sample(nextTake(footTakes[surfaces[level]]), 0.29, 0.82, 'land', 0.1, 0, p);
    tone(95, 42, 0.06, 0.025);
    return;
  }
  if (p.holding || p.act === 'throw') return;
  if (press.jump && p.act !== 'throw') {
    consume('jump');
    if (!p.rebound) p.edgeBuffer = 10;
  }
  if (p.edgeBuffer > 0) {
    p.edgeBuffer--;
    edgeJump();
  }
  if (p.rebound) {
    // Keep the push independent of facing and the held approach key.
    p.x += p.bounceX;
    p.y += p.bounceY;
    p.bounceX *= 0.963;
    p.bounceY *= 0.963;
  } else if (p.momentum > 0) {
    p.x += p.dir * p.momentum;
    p.momentum = Math.max(0, p.momentum - 0.16);
  } else {
    walkStep();
  }
  if (p.jumpGrab && !p.act && p.z > 0) {
    const e = nearEnemy(42, 21, e => canLift(e) && e.state !== 'down' && (e.x - p.x) * p.jumpX >= -10);
    if (e) {
      grapple(e, true);
      p.jumpGrab = false;
    }
  }
}
function tickAction() {
  const a = p.act;
  --p.t;
  if (a === 'dodge') {
    p.x += 4 * p.dx;
    p.y += 3.4 * p.dy;
    // A buffered neutral counter follows the opponent we just dodged past.
    if (!p.t && p.counter) {
      const target = nearest(p.hero.reach, 22),
        input = commands.hit;
      if (target) p.dir = Math.sign(target.x - p.x) || p.dir;
      if (input && !input.x && !input.y) input.dir = p.dir;
    }
  }
  if (a === 'dash' && p.t >= 5) p.x += p.dir * p.hero.dash.speed;
  if ((a === 'low' || a === 'slide') && p.t >= 8) p.x += p.dir * p.hero.low;
  if (a === 'throw' && p.roll && p.t >= 9) p.x += p.dir * 2.7;
  if (a === 'heavy' && p.hero.id === 'rykaczewski' && p.t >= 12 && !p.follow) p.x += p.dir * 3.1;
  if (a === 'star') {
    if (p.hero.id === 'horacy') p.x += axis.x * 1.7;
    if (p.hero.id === 'rykaczewski' && p.t >= 12 && p.t <= 33 && (p.t - 12) % 9 < 4) p.x += p.dir * 15.5;
    specialBeat();
  } else if (a === 'hurt' || a === 'ko') {
    if (p.t > (p.hp ? 8 : 54)) p.x -= p.dir * 1.65;
    if (!p.hp) fallImpact(p);
    if (!p.hp && !p.t) setMode('lost');
  } else if (p.strike === p.t) {
    p.strike = -1;
    if (a === 'dash' && p.hero.id === 'horacy') {
      // Time the second hit from actual contact, including the end of the run.
      for (const [e, first] of p.firstImpact)
        if (first - p.t === 4 && e.state === 'hurt') p.dashHits.delete(e);
    }
    swing();
    if (a === 'dash' && (p.t > 5 || (p.hero.id === 'horacy' && p.t > 1))) p.strike = p.t - 1;
    if (p.basic && p.fury && !p.finisher && p.t > 5 && p.chain) p.strike = 3;
  }
  if (!p.t) {
    p.act = '';
    p.strike = -1;
    p.basic = p.finisher = false;
  }
}
function startSpecial() {
  const { x } = consume('star');
  dropWeapon();
  p.finish = false;
  p.charge = p.chain = 0;
  const target = nearest(268, 70);
  if (x) p.dir = x;
  else if (target) p.dir = Math.sign(target.x - p.x) || p.dir;
  playLine(selected, 2, p);
  p.act = 'star';
  p.t = 37;
  p.origin = p.x;
  p.noise = 0;
  p.inv = 47;
  p.strike = -1;
  p.beats =
    p.hero.id === 'hero' ? [33, 28] : ['rykaczewski', 'horacy'].includes(p.hero.id) ? [30, 21, 12] : [30];
}
function walkStep() {
  const speed = p.hero.speed * (axis.x && axis.y ? Math.SQRT1_2 : 1);
  p.x += axis.x * speed;
  p.y += axis.y * speed * 0.68;
}
function trackPickup() {
  const input = p.pickupPress;
  if (!input) return;
  if (
    !held.hit ||
    press.hit ||
    press.jump ||
    press.star ||
    press.dodge ||
    axis.x ||
    axis.y ||
    input.target !== objectTarget()
  ) {
    p.pickupPress = null;
  } else if (++input.time >= pickupTicks) {
    p.pickupPress = null;
    // The jab has landed. Finish recovery with the pickup so the next A can use it.
    p.act = '';
    p.t = 0;
    p.strike = -1;
    p.basic = p.finisher = false;
    interact(input.target, 0);
  }
}
function player() {
  if (p.contact >= 0) p.contact++;
  for (const k of ['guardGrace', 'landing', 'jab', 'blockFx', 'follow', 'inv', 'dodgeCD', 'chain', 'counter'])
    if (p[k]) p[k]--;
  if (!held.hit) p.blocked = p.usedHit = false;
  flight();
  if (p.holding) {
    holdEnemy();
    if (p.holding || p.act === 'throw') return;
  }
  if (p.t) tickAction();
  if (!p.hp) return;
  const step = p.basic || p.act === 'bat';
  const chase = p.follow && (p.act === 'heavy' || !p.act);
  const cancel = p.act === 'dash' || chase;
  if (press.dodge && !p.z && !p.dodgeCD && (!p.act || step)) {
    p.weaponPress = p.pickupPress = null;
    const { x, y } = consume('dodge');
    p.act = 'dodge';
    p.rewarded = false;
    p.t = 14;
    p.strike = -1;
    p.inv = 21;
    p.dodgeCD = 37;
    p.charge = p.chain = 0;
    p.finish = false;
    p.basic = p.finisher = false;
    p.dx = x || y ? x : -p.dir;
    p.dy = y;
    sample('scuff', 0.2, 1.14);
    return;
  }
  trackPickup();
  // With a weapon, defer the tap until release so charging never spends a use.
  if (p.weaponPress && (p.act || p.z || !p.bat || p.usedHit || press.jump || press.star))
    p.weaponPress = null;
  if (p.weaponPress) {
    const input = p.weaponPress;
    if (axis.x) input.x = axis.x;
    if (!held.hit || press.hit) {
      p.weaponPress = null;
      if (input.time >= chargeTicks) dropWeapon(input.x || p.dir);
      else {
        const target = objectTarget();
        if (canReleasePickup(input, target) && input.time >= weaponPickupTime()) interact(target, 0);
        else {
          startHit(input);
          // The weapon was already raised while held. Keep at least one swing frame.
          if (p.act === 'bat') p.t -= Math.min(input.time, p.windup - 1);
        }
      }
      return;
    }
    if (++input.time === chargeTicks) tone(440, 880, 0.16, 0.038, 'triangle');
  }
  if (p.usedHit || p.pickupPress) p.charge = 0;
  else if (!held.hit) {
    if (p.charge >= chargeTicks) p.finish = true;
    p.charge = 0;
  } else if (!p.z && !p.bat && (!p.act || step)) p.charge = (p.charge || 0) + 1;
  if (p.charge === chargeTicks) tone(440, 880, 0.16, 0.038, 'triangle');
  const moving = !!(axis.x || axis.y);
  p.moving = moving && !p.act && !p.z;
  p.idle = p.act || p.z || moving ? 0 : p.idle + 1;
  if (step && moving) {
    p.x += axis.x * (nearest(48, 17) ? 0.28 : 1.28);
    p.y += axis.y * 0.9;
  }
  if (press.jump && cancel) {
    jump(consume('jump'), true);
    p.chasing = !!chase;
    return;
  }
  if (chase && press.hit && !p.z) {
    consume('hit');
    jump({ dir: p.dir }, true);
    p.chasing = true;
    startHit({ x: 0, y: 0, dir: p.dir });
    return;
  }
  if (
    p.act &&
    !(
      step &&
      p.strike < 0 &&
      ((p.t <= 5 && press.jump) || (press.star && p.noise >= 4) || (p.finish && p.contact >= 4))
    )
  )
    return;
  p.basic = p.finisher = false;
  if (press.star && !p.z) {
    if (p.noise >= 4) {
      startSpecial();
      return;
    }
    consume('star');
    puff(p.x, p.y - 96, tr('HAŁAS ') + p.noise + '/4');
    advise(tr('ZMIENIAJ ATAKI, ŁADUJ HAŁAS'), 120);
  }
  if (press.jump && !p.z) {
    jump(consume('jump'), false);
    return;
  }
  if (p.finish && !p.z) {
    p.finish = false;
    dropWeapon();
    attack('heavy', selected === 2 ? 31 : 25, 8);
    return;
  }
  if (press.hit) {
    const input = consume('hit');
    if (p.bat && !p.z && held.hit && !p.usedHit && !p.counter) p.weaponPress = { ...input, time: 1 };
    else if (!p.usedHit) startHit(input);
    return;
  }
  if (p.z) return;
  if (moving) {
    p.walk += p.hero.speed * 0.088;
    walkStep();
    // Allow a short back + attack chord before walking turns the fighter.
    if (axis.x && axis.x !== p.dir) {
      p.turn = (p.turn || 0) + 1;
      if (p.turn >= 6) {
        p.dir = p.turnDir = axis.x;
        p.backUntil = tick + 10;
        p.turn = 0;
      }
    } else p.turn = 0;
  } else {
    p.turn = 0;
    const near = nearest(160, 20);
    if (near) p.dir = Math.sign(near.x - p.x) || p.dir;
  }
  if (!p.bat && !p.chain && !p.charge && !held.hit && moving && !p.turn && !p.counter) {
    const e = nearEnemy(
      37,
      19,
      e =>
        canLift(e) &&
        e.state !== 'down' &&
        ((axis.x && (e.x - p.x) * axis.x >= 0) || (e.y - p.y) * axis.y > 0)
    );
    if (e) grapple(e);
  }
}
