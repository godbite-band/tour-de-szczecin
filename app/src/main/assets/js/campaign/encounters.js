'use strict';
const tapeBreak = 16,
  maskArrival = 38,
  maskChargeSpacing = 6;
function placeObjects(list, origin) {
  for (const [id, x, y, w] of list) {
    if (id === RECORD && book.discs & (1 << level)) continue;
    item(id, origin + x, y, w);
    const o = objects.at(-1);
    o.order = w;
    o.dir = 1;
    if (id === 4 && ['tree', 'gutter', 'stone'].includes(w)) o.fixed = true;
    if (id === 34 && list === paths[level * 3 + wave]) {
      o.barrier = true;
      if (!level) o.span = w;
    }
  }
}
function useSwitch(o) {
  if (!o.hp) return;
  o.hp = 0;
  stageStats.switches |= 1 << wave;
  score += 100;
  rumble('block', 3);
  tone(460, 920, 0.22, 0.07);
  const barriers = objects.filter(a => a.barrier && a.hp && a.x > o.x);
  world.control = { ...o, usedAt: tick };
  if (level === 0) {
    for (const a of barriers) {
      a.hp = 0;
      world.crossings.push({ ...a, raisedAt: tick });
    }
    if (barriers.length) sample('ironA', 0.26, 0.76, 'boom', 0, 0, o);
    say(barriers.length ? tr('SZLABAN W GÓRĘ! +100') : tr('DROGA WOLNA! +100'), 72);
  } else if (level === 1) {
    world.advice = null;
    world.brake = 0;
    world.locked = true;
    for (const a of objects) if (a.id === 12 && a.hp && a.x > left && a.x < left + W) useObject(a, 1, true);
    say(tr('HAMULEC ZWOLNIONY!'), 95);
  } else if (level === 2) {
    const gain = Math.min(2, 4 - p.noise);
    propSound(2);
    p.noise += gain;
    world.maskCharge = { x: o.x, y: o.y, start: tick, gain, noise: p.noise };
    say(gain ? tr('HAŁAS +') + gain : tr('MASKA GOTOWA!'), 90);
    if (p.noise === 4) advise(tr('NACIŚNIJ MASKĘ, BY WYKONAĆ CIOS SPECJALNY'), 90);
  } else if (level === 3) {
    world.advice = null;
    world.ventOff = true;
    world.steam = 0;
    world.steamValve = null;
    say(tr('PARA ODCIĘTA'), 64);
  } else {
    world.crate = 0;
    world.locked = true;
    sample('chain', 0.37, 0.77);
    for (const a of barriers) {
      a.hp = 0;
      gag('hoist', a.x, a.y, 35);
      item(4, a.x, a.y, 'chain');
    }
    say(barriers.length ? tr('DŹWIG STOI! ŁAŃCUCH NA ZIEMI') : tr('DŹWIG WYŁĄCZONY'), 118);
  }
}
// The same resting pose is visible as the camera approaches and after it locks.
function restingFoe(ix, origin) {
  const rest = {
    0: [1, 350, 'seat'],
    1: [2, 339, 'wall'],
    3: [1, 288, 'wall'],
    4: [1, 288, 'wall'],
    6: [1, 214, 'seat'],
    7: [2, 348, 'seat'],
    9: [1, 365, 'wall'],
    10: [1, 215, 'seat'],
    12: [0, 320, 'seat'],
    13: [0, 261, 'wall'],
  }[ix];
  if (!rest) return null;
  const [index, x, perch] = rest;
  return { index, type: rooms[ix][index][0], x: origin + x, y: 181, dir: -1, perch, state: 'idle', t: 0 };
}
function startWalk(kind, panel) {
  world.walk = { kind, end: panel * W };
  if (kind === 'exit') world.waiting = restingFoe(level * 3 + wave + 1, panel * W);
  world.bolts = [];
  world.boxes = [];
  world.hits = 0;
  if (kind === 'path') {
    placeObjects(paths[level * 3 + wave], (startPanel[wave] + 1) * W);
    world.sign = (startPanel[wave] + 1) * W - 83;
    world.locked = false;
  } else {
    world.brake = world.steam = world.crate = 0;
    placeObjects(
      kind === 'boss' ? props[level * 3 + 2] : wave === 1 ? approaches[level] : props[level * 3 + 1],
      panel * W
    );
    say(kind === 'boss' ? names[world.headliner[0]] + ' >>' : stops[level * 3 + wave + 1] + ' >>', 88);
  }
}
function traverse() {
  const walk = world.walk;
  if (!walk || !p.hp) return;
  // Follow the player rather than pushing them to a new spawn point.
  left = cam = clamp(Math.round(p.x - 156), left, Math.min(walk.end, left + 5));
  if (walk.kind === 'path' && p.x >= world.sign) {
    world.sign = Infinity;
    say(passages[level][wave], 90);
    if (level === 1) world.brake = 168;
    if (level === 4 && !world.locked) {
      world.crate = 205;
      world.crateX = (startPanel[wave] + 1) * W + 272;
    }
  }
  if (walk.kind === 'path' && level === 3 && !world.ventOff) {
    const vent = (startPanel[wave] + 1) * W + 238;
    if (p.x > vent - 175 && !world.ventTriggered) {
      world.ventTriggered = true;
      world.steam = 108;
      world.line = 203;
      world.steamValve = null;
    }
  }
  if (left < walk.end) return;
  world.walk = null;
  if (walk.kind === 'exit') {
    nextRoom();
    return;
  }
  if (walk.kind === 'boss') {
    objects = objects.filter(o => o.x >= left - 30);
    world.bossRoom = true;
    return;
  }
  world.second = true;
  checkpoint = {
    level,
    wave,
    selected,
    score,
    noise: p.noise,
    second: true,
    heard: checkpoint.heard,
    stats: copyStats(stageStats),
  };
  if (!practice) {
    book.next = checkpoint;
    save();
  }
}
function cueDelay() {
  const recent = world.lastHurt != null && tick - world.lastHurt < 180;
  if (recent && p.hp < p.hero.hp * 0.25) return 112;
  if (recent && world.previousHurt != null && tick - world.previousHurt < 240) return 96;
  return world.hits >= 8 ? 50 : 74;
}
function arrival(type, style, x, y, delay = 0) {
  const dir = style === 'left' ? 1 : style === 'right' ? -1 : x > left + W / 2 ? -1 : 1;
  // Keep the entire sprite beyond the edge until the warning has played.
  const from = style === 'drop' || style === 'rope' ? x : left + (dir === 1 ? -64 : W + 64);
  const spot = { x, y };
  resolveScenery(spot, x, y);
  return { type, style, ...spot, dir, from, t: 44 + delay };
}
function joinFight(a) {
  enemy(a.type, a.x, a.y);
  const e = enemies.at(-1);
  e.dir = Math.sign(p.x - e.x) || a.dir;
  if (a.style === 'swoop') e.alt = 52;
  if (a.style === 'rope' || a.style === 'drop') {
    gag('dust', a.x, a.y, 12);
    rumble('land');
  }
  playLine(5 + e.type, 0, e);
}
function directFight() {
  if (!p.hp || cam < left || world.walk) return;
  if (world.incoming.length) {
    world.incoming = world.incoming.filter(a => {
      if (--a.t > 0) return true;
      joinFight(a);
      return false;
    });
    return;
  }
  if (!world.second && world.plan.length) {
    if (!enemies.length) startWalk('path', endPanel[wave]);
    return;
  }
  if (world.entry) {
    const a = world.entry;
    if (--a.t > 0) return;
    joinFight(a);
    world.entry = null;
    world.lastEntry = tick;
    return;
  }
  const alive = enemies.filter(e => e.hp).length;
  if (world.plan.length) {
    const [limit, type, style, y] = world.plan[0];
    if (alive > limit || (alive && world.lastEntry != null && tick - world.lastEntry < cueDelay())) return;
    world.plan.shift();
    const x = left + (style === 'left' ? 26 : style === 'right' ? 405 : p.x - left > 216 ? 96 : 342);
    world.entry = arrival(type, style, x, y);
    tone(style === 'rope' ? 650 : 315, 120, 0.18, 0.04);
  } else if (world.headliner && !enemies.length && !p.act && !p.z) {
    if (!world.bossRoom) {
      startWalk('boss', bossPanel);
      return;
    }
    const [type, x, y] = world.headliner;
    checkpoint = { ...checkpoint, headliner: true, score, noise: p.noise, stats: copyStats(stageStats) };
    if (!practice) {
      book.next = checkpoint;
      save();
    }
    world.headliner = null;
    world.bolts = [];
    world.boxes = [];
    fx = [];
    enemy(type, left + (abs(left + x - p.x) < 115 ? 76 : x), y);
    const e = enemies[0];
    e.dir = Math.sign(p.x - e.x) || 1;
    p.charge = 0;
    p.finish = false;
    world.intro = 112;
    say('', 0);
    tone(90, 36, 0.65, 0.13, 'sawtooth');
  }
}
function bossEntrance() {
  const t = --world.intro;
  const e = enemies[0];
  press = {};
  commands = {};
  if (e.type === 8 && t <= 24) e.alt = Math.min(kingAltitude(0, e.y), (24 - t) * 2.5);
  if (t === 34 && !playLine(5 + e.type, 0, e) && (level === 0 || level === 4))
    sample(level ? 'mad' : 'laugh', 0.36, level ? 0.93 : 1, 'laugh', 10);
  if (e.type === 2 && t === 23) sample('chain', 0.39, 1.24, 'keys', 0, 0, e);
  if (e.type === 7 && (t === 24 || t === 12)) sample('ironB', 0.34, t === 24 ? 1.3 : 1, 'lock', 0, 0, e);
  if (e.type === 8 && t === 51) sample('air', 0.38, 0.8, 'bank', 0, 0, e);
  if (e.type === 9 && t === 34) sample('metal', 0.4, 0.69, 'hammer', 0, 0, e);
  if (e.type === 10) scratchSound(e, t);
  if ([96, 84, 72].includes(t)) tone(145 + level * 38, 68, 0.15, 0.11, 'square');
  if (t === 34) {
    shake = 10;
    rumble('drop', 6);
    smash(true);
    tone(98, 28, 0.48, 0.17, 'sine');
  }
  if (!t) {
    p.inv = Math.max(p.inv, 24);
    e.cd = 32;
  }
}
function propSound(i) {
  if (i === 0) {
    smash();
    tone(723, 389, 0.21, 0.066);
  }
  if (i === 1) {
    tone(1175, 1175, 0.43, 0.09, 'sine');
    tone(1568, 1568, 0.3, 0.04, 'sine', 0.09);
  }
  if (i === 2) {
    tone(1, 1, 0.085, 0.12, 'noise');
    tone(1, 1, 0.095, 0.08, 'noise', 0.075);
  }
  if (i === 3) {
    tone(139, 36, 0.37, 0.22, 'sine');
    tone(94, 33, 0.25, 0.13, 'sine', 0.2);
  }
  if (i === 4)
    for (const hz of [220, 277, 330, 440]) {
      tone(hz * 0.9, hz, 0.12, 0.038, 'sawtooth');
      tone(hz, hz * 0.81, 0.24, 0.033, 'triangle', 0.11);
    }
}

function launch(cp) {
  level = cp.level;
  start(cp.wave, selected, cp);
}
function arrange(n, cp) {
  wave = n;
  const panel = cp?.headliner ? bossPanel : cp?.second ? endPanel[n] : startPanel[n];
  cam = left = W * panel;
  if (cp || !n || tick === 0) p.x = left + 102;
  const entering = !cp && n > 0 && tick > 0;
  const rail = entering ? world.rail : 0;
  cleared = false;
  focus = null;
  enemies = [];
  objects = entering ? objects.filter(o => o.x >= left - 30) : [];
  fx = [];
  world = {
    age: 0,
    brake: 0,
    rail,
    steam: 0,
    line: 215,
    bolts: [],
    tapes: [],
    hits: 0,
    best: 0,
    fails: 0,
    seats: [],
    buttons: 0,
    pipes: 0,
    action: [],
    awnings: [],
    crate: 0,
    boxes: [],
    remnants: [],
    wrecks: [],
    crossings: [],
  };
  if (cp) {
    p.noise = cp.noise;
    score = cp.score;
  }
  checkpoint = {
    stats: copyStats(stageStats),
    heard: cp || !n ? (cp?.heard ?? []) : checkpoint.heard,
    level,
    wave,
    selected,
    score,
    noise: p.noise,
    headliner: !!cp?.headliner,
    second: !!cp?.second,
  };
  if (!practice) {
    book.next = checkpoint;
    save();
  }
  world.bossRoom = !!cp?.headliner;
  world.second = !!(cp?.second || cp?.headliner);
  const ix = level * 3 + n;
  world.plan = cues[ix].slice();
  if (n === 2) world.headliner = rooms[ix][0];
  const group = n === 2 ? openers[level].map((t, i) => [t, 253 + 119 * i, 217 - 33 * i]) : rooms[ix];
  world.incoming = [];
  const resting = restingFoe(ix, left);
  if (!world.second)
    group.forEach(([type, x, y], i) => {
      if (resting?.index === i) {
        enemy(type, resting.x, resting.y, 29 * i);
        Object.assign(enemies.at(-1), resting);
      } else if (entering) {
        const style = type === 6 ? 'swoop' : x < W / 2 ? 'left' : level !== 1 && x < 300 ? 'drop' : 'right';
        world.incoming.push(arrival(type, style, left + x, y, world.incoming.length * 12));
      } else enemy(type, left + x, y, 29 * i);
    });
  if (cp?.second && !cp.headliner) {
    placeObjects(paths[ix], (startPanel[n] + 1) * W);
    objects = objects.filter(o => o.x >= left);
  } else if (!entering) placeObjects(n === 2 && !world.bossRoom ? approaches[level] : props[ix], left);
  if (n === 2 && cp?.headliner) {
    world.plan = [];
    directFight();
  }
  if (level === 1) world.brake = n === 2 ? 0 : 145;
  if (level === 4 && n < 2) world.crate = 171;
  if (!world.intro) say(chapters[level] + ' / ' + stops[ix], 100);
}
const stageSecrets = [
  tr('DOMOFON X3'),
  tr('UŻYJ DZWONKA'),
  tr('POGŁASZCZ KOTA'),
  tr('RURY 1-2-3'),
  tr('GRYF Z KAKAO'),
];
function stageRoster(n) {
  const counts = names.map(() => 0);
  for (let i = n * 3; i < n * 3 + 3; i++) {
    for (const [type] of rooms[i]) counts[type]++;
    for (const [, type] of cues[i]) counts[type]++;
  }
  for (const type of openers[n]) counts[type]++;
  return counts;
}
function stageResult() {
  const roster = stageRoster(level);
  const defeated = stageStats.defeated;
  const disc = !!(book.discs & (1 << level));
  const switches = stageCount(stageStats.switches);
  const complete =
    !stageStats.partial &&
    disc &&
    switches === 3 &&
    stageStats.secret &&
    roster.every((count, type) => defeated[type] === count);
  return {
    ...copyStats(stageStats),
    switches,
    disc,
    complete,
    points: score - stageStats.startScore,
    total: roster.reduce((sum, count) => sum + count, 0),
    kills: defeated.reduce((sum, count) => sum + count, 0),
  };
}
let results;
function nextRoom() {
  if (wave === 2) {
    const fresh = !(book.done & (1 << level)),
      locked = !wardrobeOpen();
    book.done |= 1 << level;
    save();
    startFilm(level, true, () => {
      results = { ...stageResult(), fresh, unlocked: locked && wardrobeOpen(), started: performance.now() };
      if (!practice) {
        book.next = level === chapters.length - 1 ? null : { ...nextStage(), selected };
        save();
      }
      setMode('results');
    });
  } else finishRoom();
}
function nextStage() {
  return { level: level + 1, wave: 0, score, noise: p.noise, heard: checkpoint.heard };
}
function finishRoom() {
  if (wave < 2) {
    if (level === 4 && wave === 1) {
      comic(5, () => {
        arrange(2);
        setMode('play');
      });
    } else arrange(wave + 1);
  } else if (level === 4) comic(6, () => concert());
  else comic(level + 1, () => showMap(nextStage()));
}
