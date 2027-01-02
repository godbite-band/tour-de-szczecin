'use strict';
function enemy(type, x, y, delay = 0) {
  const hp = health[type];
  enemies.push({
    type,
    x,
    y,
    hp,
    max: hp,
    dir: -1,
    state: 'walk',
    t: 0,
    walk: 0,
    cd: 28 + delay,
    v: 0,
    turn: 0,
  });
}
function item(id, x, y, weapon = 'board') {
  objects.push({ id, x, y, weapon: id === 4 ? weapon : null, hp: durability[id] || 1, shake: 0, v: 0 });
}
function say(s, t = 95) {
  notice = { s, t, total: t };
}
function advise(s, duration, urgent = false) {
  if (!urgent && world.advice?.urgent && world.advice.until > tick) return;
  world.advice = { s, until: tick + duration, urgent };
}
function start(at = 0, index = selected, cp = null) {
  if (!cp?.heard) {
    lastLine.clear();
    nextLine = 0;
  }
  if (!cp) level = 0;
  selected = index;
  const hero = band[selected];
  tick = score = stun = shake = 0;
  focus = null;
  enemies = [];
  objects = [];
  fx = [];
  p = {
    hero,
    x: 102,
    y: 202,
    z: 0,
    vz: 0,
    hp: hero.hp,
    dir: 1,
    walk: 0,
    act: '',
    t: 0,
    combo: 0,
    chain: 0,
    inv: 0,
    noise: at ? 2 : 1,
    bat: 0,
    idle: 0,
    contact: -1,
    strike: -1,
  };
  cam = 0;
  stageStats = startStats(cp);
  arrange(at, cp);
  setMode('play');
}
function puff(x, y, text, color) {
  const style = /HP|OGÓREK|PASZTECIK|BARSZCZ|PICKLE|MEAT PIE|BEET SOUP/.test(text)
    ? 'heal'
    : /BLOK|TARCZA|GŁOŚNIKI|HAŁAS|BLOCK|SHIELD|SPEAKERS|NOISE/.test(text)
      ? 'guard'
      : /^\+|INTERCOM|DOMOFON|\/3|X[0-9]/.test(text)
        ? 'loot'
        : /FURIA|ZACIĘCIE|SZPAGAT|ZACZEPIONY|FURY|JAMMED|SPLITS|HOOKED/.test(text)
          ? 'power'
          : 'impact';
  const seed = tick + Math.round(x) + fx.length * 7;
  fx.push({ kind: 'label', x, y, text, style, color, t: 52, seed });
}
// Freeze, camera kick, directional sparks, flash scale and launch speed.
// Contacts on one tick share the longest pause.
const impacts = {
  tap: [2, 2, 3, 3, 3.7],
  strong: [3, 3, 4, 5, 3.7],
  crash: [4, 5, 5, 5, 3.7],
  finish: [5, 5, 6, 6, 4.25],
  heavy: [6, 6, 8, 7, 4.7],
  victory: [8, 7, 10, 7, 4.7],
};
function impact(x, y, kind, d = 0) {
  const [freeze, kick, count, size] = impacts[kind],
    big = freeze >= 3;
  fx.push({ kind: 'hit', x, y, t: 9, size });
  for (let i = 0; i < count; i++)
    fx.push({
      kind: 'chip',
      x,
      y,
      vx: d * kick * 0.34 + Math.random() * 6 - 3,
      vy: -Math.random() * (3 + kick * 0.35),
      t: 16,
    });
  if (kick >= shake) {
    shake = kick;
    world.kick = d;
  }
  // Extra hits on props during the final flight must not pause the scream's clock.
  if (!world.bossFall) stun = Math.max(stun, freeze);
  smash(big, { x }, freeze >= 5);
}
function gag(name, x, y, t = 60, d = 1) {
  fx.push({ kind: 'gag', name, x, y, t, total: t, d });
}
// Keep debris separate from active objects so it cannot block movement or drop loot twice.
function leaveWreck(o) {
  world.wrecks.push({
    id: o.id,
    x: o.v ? clamp(o.x, left + 18, left + 414) : o.x,
    y: o.y,
    up: o.up,
    hp: 0,
    shake: 0,
    barrier: o.barrier,
    span: o.span,
    order: o.order,
    brokenAt: tick,
  });
}
function smashProp(o, power, d, height = 24) {
  if (o.hp <= 0) return;
  o.hp = Math.max(0, o.hp - power);
  o.shake = 8;
  impact(o.x - propRadius(o) * d * 0.74, o.y - height, power > 1 ? 'crash' : 'tap', d);
  if (o.hp > 0) return;
  const material =
    o.id === FIAT ? 'scrap' : o.id === 0 ? 'crate' : [15, 17, 30].includes(o.id) ? 'splinter' : 'metal';
  sample(material, 0.35, 1, 'break', 0.12, 0, o);
  rumble('crash', 3);
  if (o.id !== 29) leaveWreck(o);
  score += 50;
  if (!level && o.barrier) {
    // Don't offer a switch for a boom the player has already smashed.
    for (const control of objects)
      if (control.id === SWITCH && control.hp) {
        control.hp = 0;
        world.control = { ...control, usedAt: tick };
      }
  }
  if (o.id > 11) {
    breakExtra(o, d);
    return;
  }
  if (o.id === 0) {
    if (!level && wave === 0 && o.x < W) {
      say(tr('HALINA ŁAPIE JABŁKO!'), 71);
      gag('apple', o.x, o.y - 19, 103);
    }
    const weapon = ['board', 'bar', 'knife'][wave];
    item(4, o.x + 19, o.y, weapon);
    item(5, o.x - 18, o.y);
    puff(o.x, o.y - 39, weapons[weapon].name + '!');
  } else if (o.id === 7) {
    item(level ? 21 : 6, o.x, o.y);
    puff(o.x, o.y - 49, level ? tr('PAPRYKARZ!') : tr('PASZTECIK!'));
  } else {
    puff(o.x, o.y - 45, tr('ZŁOM!'));
  }
}
const comboTime = 90;
const styleRanks = [
  [20, 3, 'GODBITE!'],
  [12, 2, 'POGO!'],
  [8, 1.5, tr('ROZPIERDUCHA!')],
  [5, 1.25, tr('MOCNO!')],
  [3, 1.1, tr('NIEŹLE!')],
];
function rewardHit(e, points) {
  const n = ++world.hits;
  world.lastHit = world.comboAt = tick;
  world.best = Math.max(world.best, n);
  stageStats.best = Math.max(stageStats.best, n);
  const rank = styleRanks.find(([threshold]) => n >= threshold);
  score += Math.round(points * (rank?.[1] ?? 1));
  if (rank && n === rank[0]) {
    puff(e.x, e.y - 103, rank[2], p.hero.color);
    if (n === 8 && p.noise < 4) {
      p.noise++;
      puff(p.x, p.y - 94, tr('HAŁAS +1'));
    }
  }
}
function hitEnemy(e, dmg, d, power = 0, kind = power ? 'strong' : 'tap', stroke = null) {
  if (e.hp <= 0 || guarded(e, d, power)) return false;
  if (e.type === 4 && (dmg >= e.hp || power === 2) && !e.pickle) {
    e.pickle = true;
    puff(e.x, e.y - 94, tr('OGÓREK GRATIS!'));
    item(5, e.x, e.y);
    Object.assign(objects.at(-1), { pickle: true, droppedAt: tick });
  }
  const big = boss(e.type),
    open = e.state === 'dizzy';
  const armor =
    big &&
    !open &&
    e.state !== 'held' &&
    (['aim', 'wait', 'rush', 'warn', 'swing', 'dive'].includes(e.state) || e.type > 6);
  if (armor && e.type > 6) dmg = Math.max(2, Math.round(dmg * (e.type === 10 ? 0.2 : 0.32)));
  if (e.loot) {
    item(6, e.x, e.y);
    e.loot = false;
  }
  leaveSeat(e);
  e.perch = null;
  const height = enemyLift(e);
  e.hp = Math.max(0, e.hp - dmg);
  focus = e;
  e.flank = null;
  e.flash = 5;
  rewardHit(e, e.hp ? 10 : big ? 2000 : 100);
  if (!e.hp && p.hp && !world.entry && !world.plan.length && !world.headliner && !enemies.some(f => f.hp)) {
    if (!big) playLine(selected, 3, p);
    kind = 'victory';
    world.triumph = 6;
    world.victoryUntil = tick + 55;
    sample('kick', 0.65, 0.88, 'victory', 0.4, 0.08);
    rumble('drop', 6);
  } else if (!e.hp && impacts[kind][0] < 5) kind = 'finish';
  rumble(
    power || !e.hp ? 'heavy' : ['kick', 'spin', 'knee', 'slide'].includes(p.act) ? 'kick' : 'tap',
    power || !e.hp ? 2 : 1
  );
  if (e.state === 'held' && p.holding === e) p.holding = null;
  const feet = e.y - height - (e.alt || 0);
  const short = e.state === 'down' || e.type === 6;
  if (stroke && !short && !height && !e.alt && !p.z) {
    const y = clamp(stroke.y - stroke.height, feet - (big ? 85 : 72), feet - 9);
    impact(e.x - d * 2, y, kind, d);
  } else impact(e.x - d * 13, feet - (short ? 18 : big ? 62 : 49), kind, d);
  if (big && !e.hp && p.hp) {
    stopLine();
    world.bossFall = e;
    e.fallHeight = height + (e.alt || 0);
    e.fallFrom = e.x;
    e.fallTo = clamp(e.x + d * (power === 2 ? 103 : 79), left + 62, left + W - 62);
    e.fallLane = e.y;
    // Let the body settle just in front of nearby scenery, not behind a cart.
    for (const o of objects)
      if (o.hp && o.y >= e.y && o.y - e.y < 24 && abs(o.x - e.fallTo) < 70 + propRadius(o))
        e.fallLane = Math.max(e.fallLane, Math.min(lanes[1], o.y + 1));
    e.startLane = e.y;
    e.state = 'fall';
    e.t = fallStart;
    e.dir = -d;
    e.alt = e.flash = e.v = 0;
    e.moving = false;
    world.bolts = world.bolts.filter(b => b.source !== e);
  } else if (!p.holding && p.act !== 'throw' && (!e.hp || power || world.hits % 3 === 1))
    voice(5 + e.type, true, false, e);
  // A jab on the last star must not restart a boss's recovery.
  if (e !== world.bossFall && (!e.hp || (!armor && !(big && open)))) {
    const fly = !e.hp || (power && (!big || power >= 2));
    e.state = fly ? 'fly' : 'hurt';
    e.t = fly ? 32 : big ? 10 : 17;
    const launch = power === 1 && !big ? impacts[kind][4] : 3.7;
    e.v = d * (fly ? (power === 2 ? 5.8 : launch) : 1.4);
    e.dir = -d;
    e.cd = big ? 5 : 24;
    e.thrown = power === 2;
    e.alt = 0;
    e.launched = false;
    e.bounced = false;
    e.airHits = 0;
    e.arc = null;
    e.domino = null;
    e.canBounce = fly && !big && !!power;
  }
  if (!e.hp) {
    stageStats.defeated[e.type]++;
    if (e.type === 2 || e.type === 7) {
      item(e.type === 2 ? 11 : 16, e.x, e.type === 2 ? e.y : 212);
      objects.at(-1).ready = tick + fallStart - fallLanding;
    }
    if (e.type === 9) say(tr('MACIE ZATYCZKI?'), 100);
    if (e.type === 10) {
      world.tapes = [];
      world.demo = { x: e.x, y: e.y - 64, start: tick };
    }
    if (e.type === 0) gag('tooth', e.x, e.y - 68, 39, d);
  }
  return true;
}
function parry(d) {
  if (
    p.hero.id !== 'szoplik' ||
    p.blocked ||
    !(held.hit || p.guardGrace) ||
    p.dir !== -d ||
    p.bat ||
    p.holding ||
    p.z ||
    (p.act && !p.basic && p.act !== 'dash')
  )
    return false;
  rumble('block', 4);
  p.inv = 15;
  p.blockFx = 13;
  p.blocked = true;
  puff(p.x, p.y - 98, tr('BLOK!'), p.hero.color);
  tone(494, 900, 0.15, 0.12);
  return true;
}
const counterTime = 72,
  counterBonus = 10;
function perfectDodge() {
  if (p.act !== 'dodge' || p.t < 3 || p.rewarded) return;
  p.rewarded = true;
  p.counter = counterTime;
  if (world.hits) world.comboAt = tick;
  puff(p.x, p.y - 96, tr('KONTRA!'), p.hero.color);
  tone(690, 1380, 0.15, 0.075, 'triangle');
  sample('air', 0.28, 0.72);
}
const fallStart = 68,
  fallLanding = 29,
  fallSpeed = 0.39;
function playSpeed() {
  if (mode !== 'play') return 1;
  if ((!p.hp && p.t > 14) || world.bossFall?.t > 14) return fallSpeed;
  return world.triumph && !stun ? 0.5 : 1;
}
function fallImpact(actor) {
  if (actor.t === fallStart - 1) fallScream(actor);
  if (actor.t !== fallLanding) return;
  shake = 7;
  smash(true, actor);
  gag('dust', actor.x, actor.y, 16);
  rumble('land', 3);
}
function finishBoss(e) {
  // The lethal blow can happen before or after AI in the same update.
  if (stun) return;
  --e.t;
  const u = Math.min(1, (fallStart - e.t) / (fallStart - fallLanding));
  e.x = e.fallFrom + (e.fallTo - e.fallFrom) * u * (1.5 - 0.5 * u);
  e.y = e.startLane + (e.fallLane - e.startLane) * u;
  fallImpact(e);
  if (e.t === fallLanding) {
    e.state = 'ko';
    e.landed = tick;
    for (const o of objects)
      if (breakable(o) && abs(o.x - e.x) < 39 + propRadius(o) && abs(o.y - e.y) < 18) smashProp(o, 3, -e.dir);
  }
  if (e.t === fallLanding - 2 && !playLine(5 + e.type, 3, e)) playLine(selected, 3, p);
  if (!e.t) {
    e.state = 'gone';
    world.bossFall = null;
  }
}
function hurt(d, dmg, unblockable = false, source = 'enemy') {
  if (world.bossFall) return;
  if (p.inv && source === 'enemy') perfectDodge();
  if (p.inv || p.hp <= 0 || p.z > 29) return;
  if (!unblockable && dmg <= 12 && parry(d)) return;
  p.contact = -1;
  p.strike = -1;
  p.follow = 0;
  p.counter = 0;
  if (dmg < p.hp) voice(selected, true, false, p);
  else stopLine();
  releaseEnemy();
  world.hits = 0;
  p.charge = 0;
  p.finish = p.basic = p.finisher = false;
  p.pickupPress = null;
  world.previousHurt = world.lastHurt;
  world.lastHurt = tick;
  p.hp = Math.max(0, p.hp - dmg);
  rumble('damage', 6);
  p.inv = 46 - level * 2;
  p.chain = 0;
  p.act = p.hp ? 'hurt' : 'ko';
  p.t = p.hp ? 19 : fallStart;
  p.dir = -d;
  p.z = p.vz = 0;
  impact(p.x, p.y - 55, 'crash', d);
}
function nearest(range, depth) {
  return nearEnemy(range, depth, e => !['fly', 'down', 'rise'].includes(e.state));
}
// Attack checks use floor coordinates. Keep single-frame contacts visible briefly.
function showArea(x, y, halfWidth, depth, kind, frames = 6) {
  if (book.hitboxes) world.boxes.push({ x, y, halfWidth, depth, kind, until: tick + frames });
}
function showReach(x, y, dir, front, behind, depth, kind, frames) {
  showArea(x + (dir * (front - behind)) / 2, y, (front + behind) / 2, depth, kind, frames);
}
const meleeReach = e => (e.type === 2 ? 68 : 47);
const meleeDepth = 17,
  meleeBehind = 14;
const rushSpeed = e => (e.type === 2 ? 5.4 : 4.3);
const rushTime = e => (e.type === 2 ? 44 : e.type === 10 ? 37 : 29);
const specialReach = [164, 268, 207, 183, 132];
// The three guitar slashes share an origin. The drummer can steer between beats.
function specialBeat() {
  const { id, color, note } = p.hero;
  const i = p.beats.indexOf(p.t);
  if (i === -1) return;
  rumble(id, 5);
  specialSound(id, i, 0, p);
  if (id === 'rykaczewski' && !i) sample('flurry', 0.23, 1.18, 'flurry', 1, 0, p);
  const last = i === p.beats.length - 1,
    front = id === 'szoplik' || id === 'rykaczewski';
  const range = specialReach[selected];
  const damage = { hero: 56, szoplik: 76, rykaczewski: 24, tomczak: 68, horacy: last ? 34 : 20 }[id];
  const x = id === 'horacy' ? p.x : p.origin,
    d = p.dir;
  const covers = o =>
    abs(o.x - x) <= range + propRadius(o) && (!front || (o.x - x) * d >= -22 - propRadius(o));
  showReach(x, (lanes[0] + lanes[1]) / 2, d, range, front ? 22 : range, (lanes[1] - lanes[0]) / 2, 'player');
  fx.push({ kind: 'beat', x, y: p.y, d, t: 10, color, front, span: range, i });
  if (!i) say(p.hero.special + '!', 65);
  if (id === 'hero' && !i) {
    fx.push({ kind: 'pull', x, y: p.y, d, t: 6, color, range });
    for (const e of enemies)
      if (e.hp && covers(e) && !boss(e.type)) {
        e.x = clamp(x + Math.sign(e.x - x) * 28, left + 24, left + 407);
        e.y = p.y;
        dizzy(e, 25);
      }
    tone(70, 160, 0.25, 0.13, 'sawtooth');
    return;
  }
  if (id === 'szoplik')
    for (const b of world.bolts)
      if (!b.wave && !b.friend && covers(b)) {
        b.v = p.dir * 5;
        b.friend = true;
      }
  for (const e of enemies)
    if (e.hp && covers(e)) {
      const push = front ? d : Math.sign(e.x - x) || d;
      if (id === 'tomczak' && e.alt > 20) continue;
      if (
        hitEnemy(e, damage, push, last ? (id === 'szoplik' ? 2 : 3) : 0) &&
        !last &&
        e.hp &&
        !boss(e.type)
      ) {
        e.state = 'hurt';
        e.t = 16;
        e.v = 0;
      }
    }
  for (const o of objects) if (breakable(o) && covers(o)) smashProp(o, 3, d);
  const kind = { hero: 'ring', szoplik: 'wall', rykaczewski: 'slash', tomczak: 'bass', horacy: 'ring' }[id];
  fx.push({ kind, x, y: p.y, d, t: 24, color, range, i });
  tone(note * (i + 1), note * 0.45, 0.45, 0.14, id === 'horacy' ? 'triangle' : 'sawtooth');
  if (id === 'horacy') smash(last, p);
}
// Capture the direction on press. Buffered attacks keep it through hit-stop.
function update() {
  if (stun) {
    // Holding A for a pickup takes the same time even when the punch connects.
    trackPickup();
    stun--;
    return;
  }
  if (world.triumph) world.triumph--;
  tick++;
  if (shake) shake--;
  if (notice.t) notice.t--;
  if (world.hits && tick - world.comboAt >= comboTime) world.hits = 0;
  if (world.boxes.length) world.boxes = world.boxes.filter(box => book.hitboxes && box.until > tick);

  if (world.intro) {
    bossEntrance();
    return;
  }
  const oldX = p.x,
    oldY = p.y;
  player();
  p.x = clamp(p.x, left + playerLeft, left + playerRight);
  p.y = clamp(p.y, ...lanes);
  resolveScenery(p, oldX, oldY);
  footstep(p, oldX, oldY);
  for (const a in press) if (--press[a] <= 0) consume(a);
  if (mode !== 'play') return;
  hazards();
  if (mode !== 'play') return;
  lineUp();
  enemies.forEach(e => {
    const x = e.x,
      y = e.y;
    ai(e);
    resolveScenery(e, x, y);
    footstep(e, x, y);
  });
  spaceCrowd();
  enemies = enemies.filter(e => e.state !== 'gone');
  for (let o of objects) {
    if (o.hp <= 0) continue;
    if (o.shake) o.shake--;
    if (o.open) o.open--;
    if (o.v) {
      o.x += o.v;
      rollSound(o);
      showArea(o.x, o.y, 36, 23, 'trap', 2);
      for (let e of enemies)
        if (!o.hit.has(e) && e.hp && abs(o.x - e.x) < 36 && abs(o.y - e.y) < 23) {
          hitEnemy(e, 39, Math.sign(o.v), 2);
          gain('trap');
          o.hit.add(e);
          if (o.hit.size === 2) score += 200;
        }
      for (const t of objects)
        if (t !== o && breakable(t) && abs(t.x - o.x) < 27 + propRadius(t) && abs(t.y - o.y) < 19) {
          smashProp(t, 3, Math.sign(o.v));
          if (t.id === FIAT) {
            smashProp(o, 4, Math.sign(o.v));
            break;
          }
        }
      if (o.y < vanEdge(o.x - 10) || o.x < left + 14 || o.x > left + 416) smashProp(o, 4, Math.sign(o.v));
    }
  }
  objects = objects.filter(o => o.hp > 0 && o.x >= left - 30);
  for (let f of fx) {
    f.t--;
    if (f.vx) {
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.38;
    }
    if (f.kind === 'glass' && f.y >= 194) {
      f.y = 194;
      f.vx *= 0.75;
      f.vy = 0;
    }
  }
  fx = fx.filter(f => f.t > 0);
  if (world.walk) {
    traverse();
    syncSpecialButton();
    return;
  }
  directFight();
  if (!world.walk && !enemies.length && p.hp && !world.entry && !world.plan.length && !world.headliner) {
    if (!cleared) {
      cleared = true;
      world.hits = 0;
      if (!notice.s.includes(tr('ZATYCZKI'))) notice.t = 0;
      world.bolts = [];
      world.brake = 0;
      world.crate = 0;
      if (level === 4 && wave === 2) {
        item(29, left + 216, 208);
        world.demo = null;
      }
      if (level === 1 && wave === 2) say(tr('BILET ULGOWY DLA SEKCJI RYTMICZNEJ!'), 125);
      for (let i = 0; i < 4; i++) tone([330, 392, 494, 660][i], 660, 0.2, 0.06, 'square', i * 0.11);
    }
    if (wave < 2) {
      startWalk('exit', startPanel[wave + 1]);
      return;
    }
    if (level === 0 && wave === 2) {
      const key = objects.find(o => o.id === 11);
      if (key && abs(key.x - p.x) < 32 && abs(key.y - p.y) < 21) {
        score += 1500;
        nextRoom();
      }
    } else if ((level !== 4 || wave !== 2) && p.x > left + 360 && axis.x > 0) nextRoom();
  }
  syncSpecialButton();
}
