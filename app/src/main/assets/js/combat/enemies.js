'use strict';
function leaveSeat(e) {
  if (e.perch === 'seat' && !e.stood) {
    e.stood = true;
    world.seats.push({ x: e.x, y: e.y });
  }
}
// Reserve one close position per side. Keep it until the attacker commits,
// recovers or changes sides so small changes of distance never swap two roles.
function lineUp() {
  // Once the player crosses the line, the old route would run straight
  // through the next duel. Return the flanker to the newly open side.
  for (const e of enemies)
    if (e.flank && abs(p.x - e.flank.origin) > 38) {
      e.flank = null;
      e.regroup = tick + 72;
    }
  for (const side of [-1, 1]) {
    const group = enemies.filter(
      e =>
        e.hp &&
        (e.type === 0 || e.type === 4) &&
        !e.flank &&
        (Math.sign(e.x - p.x) || 1) === side &&
        ['walk', 'warn', 'swing'].includes(e.state)
    );
    const cost = e =>
      e.state !== 'walk'
        ? -1000
        : abs(e.x - p.x) + 0.6 * abs(e.y - p.y) + (e.cd > 19 ? 72 : 0) - (e.front ? 26 : 0);
    group.sort((a, b) => cost(a) - cost(b));
    group.forEach((e, i) => {
      e.front = !i;
      if (!i) {
        e.reserve = null;
        return;
      }
      if (!e.reserve || e.reserve.side !== side) {
        const high = p.y > 207;
        e.reserve = { side, y: (i % 2 ? high : !high) ? 185 : 229 };
      }
      e.reserve.range = 98 + 48 * (i - 1);
    });
  }
}
// A soft footprint at shoe level. Only walkers yield. Don't move a locked
// telegraph, a grab, a launch, a dodge or the target of a scripted pull.
function enemyLift(e) {
  if (e.state === 'fall') {
    const u = (fallStart - e.t) / (fallStart - fallLanding);
    return e.fallHeight * (1 - u) + 4 * u * (1 - u) * Math.max(12, 49 - e.fallHeight * 0.55);
  }
  if (e.state === 'held') {
    const w = p.windThrow;
    return (
      p.z +
      (w
        ? Math.round(46 * Math.sin((1 - w.t / w.duration) * 2.12))
        : p.pivot
          ? 9 * Math.sin((p.pivot * Math.PI) / 7)
          : 0)
    );
  }
  if (e.state !== 'fly') return 0;
  if (!e.arc) return Math.sin((e.t * Math.PI) / 32) * (e.launched ? 65 : 39);
  const u = e.t / e.arc.duration;
  if (e.arc.slam) return e.arc.height * (1 - (1 - u) ** 2);
  return u * e.arc.height + 4 * u * (1 - u) * 23;
}
function reboundArc(e, height, duration, v) {
  e.state = 'fly';
  e.t = duration;
  e.arc = { height, duration };
  e.v = v;
  e.thrown = false;
  e.domino = null;
  e.launched = true;
  e.dir = -Math.sign(v);
}
function canJuggle(e, air, standing) {
  if (!e.launched || e.airHits >= 2) return false;
  return air || (e.bounced && standing && enemyLift(e) < 65);
}
const secondSwing = e => e.type === 0 && e.state === 'swing' && e.t <= 10 && e.t >= 5;
const breaksBlock = e => [2, 5, 7, 8, 10].includes(e.type);
function warnBehind(e) {
  const side = Math.sign(e.x - p.x);
  if (side === -p.dir) sample('air', 0.35, 0.76, 'rear', 0.16, 0, side * 0.8);
}
function ai(e) {
  if (e === world.bossFall) return finishBoss(e);
  const boss = e.type === 2,
    origin = e.x,
    dx = p.x - origin,
    dy = p.y - e.y,
    dir = Math.sign(dx) || 1;
  const bound = () => (e.x = clamp(e.x, left + 24, left + 407));
  if (e.state === 'idle') {
    e.t++;
    if (abs(dx) > 101 && (enemies.some(f => f !== e && f.hp) || e.t < 50)) return;
    e.state = 'rise';
    e.t = e.perch === 'seat' ? 25 : 17;
    e.dir = dir;
    puff(e.x, e.y - 86, '!');
    return;
  }
  if (e.state === 'held') return;
  if (e.state === 'ko') {
    if (--e.t <= 0) e.state = 'gone';
    return;
  }
  if (e.state === 'down') {
    if (e.flash) e.flash--;
    if (--e.t <= 0) {
      e.state = 'rise';
      e.t = 12;
    }
    return;
  }
  if (e.state === 'rise') {
    if (--e.t <= 5) leaveSeat(e);
    if (e.t <= 0) {
      e.perch = null;
      e.state = 'walk';
      e.cd = 14;
    }
    return;
  }
  if (
    e.type >= 3 &&
    e.type !== 4 &&
    !(e.type === 10 && ['warn', 'rush'].includes(e.state)) &&
    !['fly', 'hurt'].includes(e.state)
  ) {
    advancedAI(e);
    return;
  }
  if (e.flash) e.flash--;
  if (e.deflect) e.deflect--;
  if (e.cd) e.cd--;
  if (e.state === 'fly' || e.state === 'hurt') {
    if (e.state === 'fly' && e.arc && abs(dx) < 37 && abs(dy) < 22 && dx * e.v > 0) e.v *= 0.4;
    e.x += e.v;
    bound();
    if (e.state === 'fly') {
      for (let o of objects)
        if (breakable(o) && abs(o.x - e.x) < 27 + propRadius(o) && abs(o.y - e.y) < 19) {
          if (o.id === FIAT && e.arc && (o.x - e.x) * e.v < 0) continue;
          smashProp(o, 3, -e.dir);
        }
      bounceBody(e, origin);
      if (e.thrown) collideBody(e);
    }
    e.v *= e.state === 'hurt' ? 0.8 : 0.981;
    if (--e.t <= 0) {
      if (e.state === 'fly') {
        if (e.arc?.slam) {
          impact(e.x, e.y - 8, 'heavy');
          smash(true);
          rumble('drop', 5);
        } else if (e.thrown || e.launched) rumble('heavy', 2);
        sample('scuff', 0.23, 0.74, 'fall', 0.11, 0, e);
        gag('dust', e.x, e.y, 11);
        e.state = e.hp ? 'down' : 'ko';
        e.t = e.hp ? (boss ? 23 : 51 - level * 3) : 26;
        if (!boss && e.type < 6) playLine(5 + e.type, 2, e);
        e.landed = tick;
        e.launched = false;
      } else e.state = 'walk';
    }
    return;
  }
  if (!p.hp || cam < left - 35) return;
  if (e.state === 'warn') {
    if (boss && e.feint) {
      if (e.t === 37) {
        e.dir = dir;
        e.ty = p.y;
        sample('chain', 0.38, 1.4, 'keys', 0, 0, e);
      }
      e.y += clamp(e.ty - e.y, -2.5, 2.5);
      if (e.t <= 15) e.feint = false;
    }
    if (boss && !e.charge && e.t === 6) sample('chain', 0.4, 1.52, 'keys', 0, 0, e);
    if (--e.t === 0) {
      e.state = e.charge ? 'rush' : 'swing';
      e.t = e.charge ? rushTime(e) : 17;
      if (boss && e.secondKey) sample('swing', 0.36, 0.84, 'keys', 0, 0, e);
      else attackVoice(e);
      tone(118, 43, 0.2, 0.06, 'sawtooth');
    }
    return;
  }
  if (e.state === 'rush' || e.state === 'swing') {
    const rush = e.state === 'rush';
    if (rush) {
      e.x += e.dir * rushSpeed(e);
      const post = objects.find(
        o => breakable(o) && abs(o.x - e.x) < 32 + propRadius(o) && abs(o.y - e.y) < 19
      );
      if (objects.some(o => o.hp && o.id === 5 && abs(o.x - e.x) < 18 && abs(o.y - e.y) < 15)) {
        dizzy(e, 60);
        if (e.type === 1) e.slippedAt = tick;
        gag('dust', e.x, e.y, 24, e.dir);
        sample('laugh', 0.36, 1, 'laugh', 10);
        puff(e.x, e.y - 98, tr('SZPAGAT!'));
        return;
      }
      if (e.type === 1) {
        const buddy = enemies.find(f => f !== e && f.hp && abs(f.x - e.x) < 28 && abs(f.y - e.y) < 14);
        if (buddy) {
          hitEnemy(buddy, 15, e.dir, 1);
          dizzy(e, 42);
          return;
        }
      }
      if (post || e.y < vanEdge(e.x) || e.x <= left + 25 || e.x >= left + 405) {
        if (post) smashProp(post, 3, e.dir);
        bound();
        dizzy(e, boss ? 87 : e.type === 10 && !speakers().length ? 62 : 50);
        puff(e.x, e.y - 103, tr('O ŻESZ!'));
        smash(true);
        return;
      }
    }
    if (rush || e.t === 14 || (!e.type && e.t === 5)) {
      const reach = meleeReach(e),
        distance = (p.x - e.x) * e.dir;
      showReach(e.x, e.y, e.dir, reach, meleeBehind, meleeDepth, 'enemy', rush ? 1 : 5);
      e.struck = tick;
      if (abs(dy) < meleeDepth && distance > -meleeBehind && distance < reach)
        hurt(e.dir, boss ? 19 : e.type === 10 ? 15 : e.type ? 12 : 8);
    }
    if (--e.t < 1) {
      if (boss && !rush && e.doubleKey && !e.secondKey) {
        // A return swing turns once, then leaves time to sidestep.
        e.dir = dir;
        e.secondKey = true;
        e.state = 'warn';
        e.t = 21;
        warnBehind(e);
      } else if (boss) dizzy(e, rush ? 32 : e.secondKey ? 58 : 35);
      else if (e.type === 10) dizzy(e, speakers().length ? 22 : 62);
      else if (e.type === 4) dizzy(e, 40);
      else {
        e.state = 'walk';
        e.cd = 43 - level * 2;
      }
    }
    if (secondSwing(e) && e.t === 10)
      sample('swing', 0.34, 1.28, 'second', 0.1, 0, Math.sign(e.x - p.x) * 0.65);
    return;
  }
  if (e.state === 'dizzy') {
    if (--e.t < 1) {
      e.state = 'walk';
      e.cd = 12;
    }
    return;
  }
  e.dir = dir;
  // An unarmed partner circles behind the player while a teammate holds the front.
  if (!e.type && level > 0 && e.state === 'walk') {
    const lane = p.y > (lanes[0] + lanes[1]) / 2 ? lanes[0] + 1 : lanes[1] - 1;
    if (
      !e.flank &&
      !(tick < e.regroup) &&
      !enemies.some(f => f !== e && f.hp && (f.flank || (f.front && Math.sign(p.x - f.x) === -dir))) &&
      abs(dx) > 78 &&
      abs(dx) < 147 &&
      p.x - left > 82 &&
      p.x - left < 350 &&
      enemies.some(f => f !== e && f.hp && abs(p.x - f.x) < 62 && Math.sign(p.x - f.x) === dir)
    ) {
      e.flank = { origin: p.x, x: p.x + dir * 56, y: lane, until: tick + 104 };
    }
    if (e.flank) {
      const f = e.flank;
      if (tick < f.until && abs(f.x - e.x) > 6) {
        e.y += clamp(f.y - e.y, -1.45, 1.45);
        e.x += Math.sign(f.x - e.x) * (abs(f.y - e.y) < 6 ? 2.36 : 0.52);
        e.moving = true;
        e.walk += 0.22;
        bound();
        return;
      }
      e.flank = null;
    }
  }
  const charge = e.type === 1 || (boss && e.turn % 2 === 0);
  if (
    !e.reserve &&
    !e.cd &&
    (charge || boss || abs(dx) >= 28) &&
    abs(dy) < 12 &&
    abs(dx) < (charge ? 172 : boss ? 61 : 43) &&
    canAttack(e)
  ) {
    e.charge = charge;
    e.turn++;
    world.nextAttack = tick + 16;
    e.state = 'warn';
    e.t = charge ? 37 : boss ? 26 : 18;
    if (boss) {
      e.moving = e.secondKey = false;
      e.doubleKey = !charge && e.hp < e.max / 2;
      e.feint = charge && e.hp < e.max / 2;
      if (e.feint) {
        e.t += 16;
        e.ty = clamp(e.y + (e.y < 200 ? 14 : -14), ...lanes);
      }
    }
    warnBehind(e);
    tone(boss ? 110 : 260, 190, 0.09, 0.032);
    return;
  }
  // Approach a band of distances, with a dead zone to avoid shuffling.
  const range = e.reserve?.range ?? (e.cd > 19 ? 73 : e.type === 1 ? 116 : 39);
  const aimY = (e.reserve?.y ?? p.y) - e.y;
  const speed = boss ? 1.09 : e.type ? 0.76 : 1.26;
  const vx = abs(dx) > range + 3 ? dir * speed : abs(dx) < range - 9 ? -dir * 0.84 : 0;
  const oldY = e.y;
  e.x += vx * (1.09 + level * 0.045);
  bound();
  if (abs(aimY) > 4) e.y = clamp(e.y + Math.sign(aimY) * 0.83, ...lanes);
  e.moving = e.x !== origin || e.y !== oldY;
  if (e.moving) e.walk += 0.15;
}
