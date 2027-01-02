'use strict';
function dizzy(e, t) {
  if (boss(e.type) && e.hp && e.state !== 'dizzy') playLine(5 + e.type, 2, e);
  e.slippedAt = undefined;
  e.state = 'dizzy';
  e.t = t;
  e.alt = 0;
  e.moving = false;
  e.v = 0;
}
function guarded(e, d, power) {
  if (e.type === 10 && speakers().length) {
    if (!e.deflect) {
      sample('clang', 0.26, 1.2);
      for (const target of speakers()) fx.push({ kind: 'arc', x: e.x, y: e.y - 57, target, t: 9 });
      e.deflect = 60;
    }
    return true;
  }
  if (e.type === 4 && selected === 3 && (p.act === 'heavy' || p.act === 'dash' || p.finisher)) return false;
  if (e.type === 4 && e.dir === -d && ['walk', 'warn'].includes(e.state) && power < 2) {
    if (p.act === 'bat' && ['pipe', 'chain', 'bar'].includes(p.weapon)) return false;
    if (p.act === 'air' || (p.act === 'heavy' && selected !== 4)) return false;
    if (!e.deflect) {
      sample('clang', 0.26, 1.2);
      puff(e.x, e.y - 100, tr('TARCZA!'));
      e.deflect = 35;
    }
    return true;
  }
  if (e.alt > 35 && p.act !== 'air' && power < 2) return true;
  return false;
}
// Floor footprints are also consumed by the animation and warning pass.
const hookRange = 212,
  hookDepth = 13,
  hookTip = 10;
const jawSize = [28, 16],
  diveSize = [32, 16],
  canSize = [18, 14],
  waveSize = [14, 11],
  throwSize = [25, 24];
const cargoSize = [60, 26],
  awningSize = [52, 30];
const echoWidth = m => (m.act === 'heavy' ? 70 : m.act === 'air' ? 52 : 43);
const hammerLanes = e => (e.split ? [e.ty, e.ty < 202 ? 217 : 185] : [e.ty]);
const jawLock = 41,
  jawGap = 21;
// Both the warning and the damage use the order seen from the boss's side.
function jawTargets(e) {
  return [-1, 1].map((side, i) => ({
    x: e.tx + e.dir * side * 26,
    remaining: e.t - (e.split && !i ? jawGap : 0),
    number: e.split ? i + 1 : 1,
  }));
}
const hookEnd = e => clamp(e.x + e.dir * hookRange, left + 6, left + W - 6);
function telegraph(e, move, duration) {
  world.nextAttack = tick + 16;
  warnBehind(e);
  attackVoice(e);
  e.move = move;
  e.state = 'aim';
  e.t = e.windup = duration;
  e.tx = p.x;
  e.ty = p.y;
  e.moving = false;
  e.dir = Math.sign(e.tx - e.x) || e.dir;
  e.split = e.hp < e.max / 2;
  if (e.type === 8) e.liftOff = e.alt || 0;
  e.returning = false;
  tone(280, 200, 0.12, 0.05);
}
function hurtZone(x, y, width, dmg, depth = 16, kind = 'enemy') {
  showArea(x, y, width, depth, kind);
  if (abs(p.x - x) < width && abs(p.y - y) < depth) hurt(Math.sign(p.x - x) || 1, dmg, false, kind);
}
function castHook(e) {
  // Sweep the tip only. A dodge past the head also evades the trailing rope.
  const d = e.dir,
    prev = e.tip,
    limit = hookEnd(e);
  e.tip += d * Math.min(14, abs(limit - prev));
  const reaches = x =>
    (x - prev) * d >= -hookTip && (x - e.tip) * d <= hookTip && (x - e.x) * d >= 0 && (x - limit) * d <= 0;
  const cart = objects
    .filter(o => o.hp && rolling(o) && !o.v && reaches(o.x) && abs(e.ty - o.y) < hookDepth)
    .sort((a, b) => (a.x - b.x) * d)[0];
  const inLane = reaches(p.x) && abs(p.y - e.ty) < hookDepth && p.hp && p.z < 20;
  if (inLane && p.inv && (!cart || (cart.x - p.x) * d > 0)) perfectDodge();
  const playerInLine = inLane && !p.inv;
  const a = Math.max(0, (prev - e.x) * d - hookTip),
    b = Math.min(abs(limit - e.x), abs(e.tip - e.x) + hookTip);
  showArea(e.x + (d * (a + b)) / 2, e.ty, (b - a) / 2, hookDepth, 'enemy', 1);
  if (cart && (!playerInLine || (cart.x - p.x) * d <= 0)) {
    e.tip = cart.x;
    useObject(cart, -d, true);
    puff(cart.x, cart.y - 64, tr('ZACZEPIONY!'));
  } else if (playerInLine) {
    e.tip = p.x;
    hurt(-d, 13, true);
    e.caught = p.hp > 0;
  } else if (e.tip !== limit) return;
  e.state = 'reel';
  e.t = 12;
  e.hookedAt = e.tip;
}
function reelHook(e) {
  --e.t;
  const end = e.x + e.dir * Math.min(35, abs(e.hookedAt - e.x));
  e.tip = end + (e.hookedAt - end) * (e.t / 12) ** 2;
  if (e.caught && p.act === 'hurt') {
    const x = p.x;
    p.x = clamp(e.tip, left + 25, left + 396);
    resolveScenery(p, x, p.y);
    if (abs(e.tip - p.x) > 3) e.caught = false;
  }
  if (!e.t) dizzy(e, 44);
}
function jaws(e) {
  if (e.t === jawLock) sample('ironB', 0.38, 1.3, 'lock', 0, 0, { x: e.tx });
  if (e.t && !(e.split && e.t === jawGap)) return;
  const strikes = jawTargets(e).filter(j => j.remaining === 0);
  for (const { x } of strikes) {
    sample('clang', 0.42, e.t ? 1.14 : 0.88, 'jaws', 0.08, 0, { x });
    impact(x, e.ty - 15, 'crash');
    gag('jaws', x, e.ty, 16, e.dir);
    const cart = objects.find(o => o.hp && o.id === 12 && abs(o.x - x) < 34 && abs(o.y - e.ty) < 23);
    if (nearPole(x, 19) || cart) {
      if (cart) smashProp(cart, 4, 1);
      puff(x, e.ty - 63, tr('ZACIĘCIE!'));
      gag('ticket', x, e.ty - 65, 83);
      dizzy(e, 104);
      return;
    }
  }
  for (const { x } of strikes) hurtZone(x, e.ty, jawSize[0], 16, jawSize[1]);
  if (!e.t) {
    e.state = 'release';
    e.t = 8;
    e.rest = e.split ? 60 : 50;
    gag('ticket', e.x - e.dir * 67, e.y - 109, 59);
  }
}
function blast(e, y) {
  const x = e.x + e.dir * 30;
  world.bolts.push({ wave: true, x, y, v: e.dir * 5, t: 178, source: e });
  // The warning starts at his boots. Only the leading edge extends past the hammer.
  const half = (abs(x - e.x) + waveSize[0]) / 2;
  hurtZone(e.x + e.dir * half, y, half, 12, waveSize[1]);
}
function reflectWave(b) {
  b.friend = b.back = true;
  b.v *= -1.4;
  gag('chime', b.x, b.y - 12, 14);
  sample('clang', 0.4, 1.28, 'reflect', 0.1, 0, b);
  rumble('block', 3);
}
function speakers() {
  return objects.filter(o => o.id === 28 && o.hp);
}
function breakSpeaker(o) {
  const dj = enemies.find(e => e.type === 10 && e.hp);
  if (!dj || !o.hp) return;
  o.hp = 0;
  fx = fx.filter(f => f.kind !== 'arc' || f.target !== o);
  leaveWreck(o);
  impact(o.x, o.y - 34, 'crash');
  fx.push({ kind: 'arc', x: o.x, y: o.y - 45, target: dj, t: 14 });
  dj.hp -= dj.max / 4;
  dj.flash = 6;
  score += 250;
  const last = !speakers().length;
  say(last ? tr('DJ STRACIŁ OSŁONĘ!') : tr('ZOSTAŁ JEDEN GŁOŚNIK!'), 70);
  if (last) {
    world.tapes = [];
    dizzy(dj, 96);
    dj.nextRush = true;
  }
}
function copyMove(e) {
  attackVoice(e);
  e.dir = Math.sign(p.x - e.x) || e.dir;
  const tapes = world.tapes,
    shield = speakers().length;
  const move = world.action.at(-1) || { act: 'punch' };
  const marks = shield ? [move] : [world.action.at(-2) || move, move];
  marks.forEach((mark, i) => tapes.push({ ...mark, x: p.x, y: p.y, t: 62 + i * 34, i, dir: p.dir }));
  e.moving = false;
  e.state = 'wait';
  // Only the sampling gesture roots the DJ. He closes in during playback.
  e.t = shield ? 18 : 34;
  e.cd = shield ? 93 : 122;
  e.nextRush = true;
}
function imitators() {
  for (let m of world.tapes) {
    if (m.i === 1 && m.t === 63) {
      m.x = p.x;
      m.y = p.y;
      m.dir = p.dir;
    }
    if (--m.t !== 0) continue;
    const e = enemies.find(a => a.type === 10 && a.hp);
    if (!e) continue;
    let speaker = objects.find(o => o.id === 28 && o.hp && abs(o.x - m.x) < 44);
    const monitor = objects.find(o => o.id === 27 && abs(o.x - m.x) < 36);
    if (monitor) speaker = objects.find(o => o.id === 28 && o.hp && (o.x - monitor.x) * monitor.dir > 0);
    if (speaker) breakSpeaker(speaker);
    else if (!speakers().length && abs(e.x - m.x) < 47 && abs(e.y - m.y) < 20 && e.state !== 'held') {
      dizzy(e, 64);
      hitEnemy(e, 25, m.dir, 1);
    }
    if (speaker && monitor) fx.push({ kind: 'arc', x: monitor.x, y: monitor.y - 24, target: speaker, t: 14 });
    hurtZone(m.x, m.y, echoWidth(m), m.act === 'heavy' ? 17 : 13);
  }
  world.tapes = world.tapes.filter(m => m.t > -11);
}
function advancedAI(e) {
  let dx = p.x - e.x,
    dy = p.y - e.y,
    r = abs(dx),
    t = e.type;
  const bird = t === 6 || t === 8;
  if (e.state === 'held' || !p.hp || cam < left - 35) return;
  if (e.flash) e.flash--;
  if (e.cd) e.cd--;
  if (e.deflect) e.deflect--;
  if (e.state === 'dizzy') {
    if (--e.t <= 0) {
      e.state = 'walk';
      e.cd = 14;
    }
    return;
  }
  if (e.state === 'wait') {
    if (t === 10) scratchSound(e, e.t);
    if (--e.t <= 0) e.state = 'walk';
    return;
  }
  if (e.state === 'cast') {
    castHook(e);
    return;
  }
  if (e.state === 'reel') {
    reelHook(e);
    return;
  }
  if (e.state === 'release') {
    if (--e.t <= 0) dizzy(e, e.rest);
    return;
  }
  if (e.state === 'dive') {
    e.alt = t === 8 ? kingAltitude(68 - e.t, e.y) : Math.max(0, e.alt - 6);
    const min = left + (t === 8 ? kingEdge : 21),
      max = left + (t === 8 ? W - kingEdge : 407);
    e.x = clamp(e.x + e.dir * 5, min, max);
    if (!e.alt) hurtZone(e.x, e.y, diveSize[0], t === 8 ? 15 : 7, diveSize[1]);
    const table = objects.find(
      o =>
        [17, 18, 6].includes(o.id) &&
        o.hp &&
        (t !== 8 || (o.id === 18 ? o.open : e.alt <= 12)) &&
        abs(o.x - e.x) < 27 &&
        abs(o.y - e.y) < 24
    );
    if (table && table.id === 6) {
      table.hp = 0;
      e.loot = true;
      puff(e.x, e.y - 52, tr('NA WYNOS!'));
    }
    const atEdge = t === 8 ? !e.alt && (e.x === min || e.x === max) : e.x <= left + 22 || e.x >= left + 406;
    if (table || --e.t <= 0 || atEdge) {
      if (table && table.id === 17) smashProp(table, 3, e.dir);
      if (!table && e.again) {
        e.alt = 0;
        telegraph(e, 'bird', 30);
        e.returning = true;
        sample('air', 0.4, 0.8, 'bank', 0, 0, e);
        return;
      }
      dizzy(e, table ? 107 : 56);
      if (!e.loot) {
        gag('chips', e.x, e.y, 56, e.dir);
        puff(e.x, e.y - 73, tr('FRYTKA?! BIJ!'));
      }
    }
    return;
  }
  if (e.state === 'aim') {
    e.t--;
    if (t === 7) {
      if (e.t > jawLock) {
        e.tx = p.x;
        e.ty = p.y;
        e.dir = Math.sign(e.tx - e.x) || e.dir;
      }
      jaws(e);
      return;
    }
    // Step into the locked lane while winding up instead of snapping at release.
    e.y += clamp(e.ty - e.y, -1.8, 1.8);
    if (t === 8) {
      const climb = Math.min(1, (e.windup - e.t) / 17);
      const height = kingAltitude(0, e.y);
      e.alt = Math.min(
        e.y - kingCeiling,
        Math.round(
          height - (height - e.liftOff) * (1 - climb) ** 2 + 8 * Math.sin((Math.PI * e.t) / e.windup)
        )
      );
      if (e.t === 6) sample('swing', 0.39, 0.76, 'dive', 0, 0, e);
    }
    if (e.t > 0) return;
    if (t === 3) {
      sample('can', 0.28, 1, 'can', 0, 0, e);
      world.bolts.push({ x: e.x + e.dir * 18, y: e.ty, v: e.dir * 3.35, t: 120, source: e, handY: e.y });
      e.state = 'release';
      e.t = 10;
      e.rest = 21;
    } else if (t === 5) {
      sample('chain', 0.31, 1.27, 'hookChain', 0, 0, e);
      e.tip = e.x;
      e.caught = false;
      e.state = 'cast';
      castHook(e);
    } else if (bird) {
      e.y = e.ty;
      e.state = 'dive';
      e.t = 67;
      e.again = t === 8 && e.split && !e.returning;
    } else if (t === 9) {
      sample('metal', 0.41, 0.69, 'hammer', 0.1, 0, e);
      impact(e.x + e.dir * 30, e.y - 6, 'crash', e.dir);
      gag('dust', e.x + e.dir * 30, e.y, 13);
      for (const y of hammerLanes(e)) blast(e, y);
      e.state = 'release';
      e.t = 13;
      e.rest = 43;
    }
    return;
  }
  e.dir = Math.sign(dx) || e.dir;
  e.moving = false;
  if (t === 10) {
    const shield = speakers().length;
    if (!e.cd && !e.nextRush) {
      copyMove(e);
      return;
    }
    if (!e.cd && r < 155 && abs(dy) < 12) {
      e.state = 'warn';
      e.charge = true;
      e.nextRush = false;
      e.t = shield ? 38 : 29;
      warnBehind(e);
      return;
    }
    const speed = shield ? 1.65 : 2.1;
    if (r > 54) e.x += e.dir * speed;
    if (abs(dy) > 4) e.y += Math.sign(dy) * 1.25;
    e.moving = r > 54 || abs(dy) > 4;
    if (e.moving) e.walk += 0.21;
    return;
  }
  if (bird) {
    const hover = 54 + Math.sin(tick * 0.14) * 5;
    e.alt = t === 8 ? Math.min((e.alt || 0) + 4, e.y - kingCeiling, hover) : hover;
  }
  if (!e.cd && canAttack(e)) {
    if (t === 3) {
      telegraph(e, 'can', 36);
      return;
    }
    if (t === 5 && r <= hookRange) {
      telegraph(e, 'hook', 42);
      return;
    }
    if (bird) {
      telegraph(e, 'bird', 38);
      return;
    }
    if (t === 7) {
      telegraph(e, 'jaw', 65);
      return;
    }
    if (t === 9 && !world.bolts.some(b => b.wave && b.source === e)) {
      telegraph(e, 'hammer', 39);
      return;
    }
  }
  // Use the walk between attacks to line up just outside jab range.
  const reposition = (t === 7 || t === 9) && e.cd > 0;
  const speed = reposition ? 2.25 : bird ? 1.92 : 1.13 + level * 0.045;
  const range = reposition ? 80 : bird ? 126 : t === 3 ? 156 : t === 5 ? 112 : 53;
  const x = e.x,
    y = e.y;
  if (r > range + 4 || r < range - 14) {
    e.x = clamp(
      e.x + e.dir * (r < range ? -speed : speed),
      left + (t === 8 ? kingEdge : 25),
      left + (t === 8 ? W - kingEdge : 405)
    );
  }
  if (abs(dy) > 4) e.y += Math.sign(dy) * 0.8;
  e.moving = e.x !== x || e.y !== y;
  if (e.moving) e.walk += 0.17;
}
const kingDiveTicks = 10,
  kingEdge = 53,
  kingCeiling = 145; // Leave room for the raised wings below the health bars.
function kingAltitude(age, y) {
  return Math.round(Math.min(54, y - kingCeiling) * Math.max(0, 1 - (age / kingDiveTicks) ** 2));
}
function canAttack(e) {
  if (tick < world.nextAttack) return false;
  const busy = enemies.filter(
    f => f !== e && ['aim', 'cast', 'reel', 'rush', 'warn', 'dive', 'swing'].includes(f.state)
  );
  // Two close windups on top of the player are hard to read. A ranged
  // enemy can still support the attacker from the other side of the arena.
  if ((e.type === 0 || e.type === 4) && (p.act === 'hurt' || busy.some(f => f.type === 0 || f.type === 4)))
    return false;
  return busy.length < 2 && (![1, 5, 6].includes(e.type) || !busy.some(f => [1, 5, 6].includes(f.type)));
}
