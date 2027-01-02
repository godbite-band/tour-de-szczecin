'use strict';
function releaseEnemy() {
  const e = p.holding;
  p.holding = null;
  p.windThrow = null;
  p.manualJump = p.airGrab = false;
  p.jab = 0;
  if (e && e.hp && e.state === 'held') dizzy(e, 25);
}
function grapple(e, air = false) {
  p.windThrow = null;
  p.holding = e;
  p.grip = air ? 45 : 145;
  p.jab = p.jabs = p.charge = p.chain = 0;
  p.finish = false;
  p.manualJump = false;
  p.grabDir = p.dir = Math.sign(e.x - p.x) || p.dir;
  p.pivot = 0;
  p.airGrab = air;

  e.state = 'held';
  e.v = 0;
  e.alt = 0;
  e.dir = -p.dir;
  e.flash = 0;
  p.inv = Math.max(p.inv, 15);
  focus = e;
  rumble('grip', 2);
  tone(135, 80, 0.11, 0.08);
}
function throwEnemy(x, y) {
  const duration = p.airGrab ? 5 : 10;
  p.windThrow = { x: x || p.dir, y, duration, t: duration, from: p.holding.x };
  p.act = 'throw';
  p.t = duration + 13;
  p.inv = duration + 2;
  p.jab = 0;
  if (p.airGrab) p.vz = Math.max(0, p.vz * 0.35);
}
function releaseThrow({ x, y }) {
  const e = p.holding,
    wrestler = p.hero.id === 'tomczak',
    air = p.airGrab;
  const reverse = x * p.grabDir < 0,
    slam = air || y !== 0 || wrestler;
  const name = air
    ? y < 0
      ? tr('ATOMOWA BOMBA!')
      : tr('BOMBA Z LOTU!')
    : y < 0
      ? tr('ŁAMACZ!')
      : y > 0
        ? wrestler
          ? tr('BOMBA!')
          : tr('PRZEWRÓT!')
        : reverse
          ? tr('SUPLES!')
          : wrestler
            ? tr('RZUT O BRUK!')
            : tr('PRZEZ RAMIĘ!');
  p.dir = x || p.dir;
  p.holding = null;
  p.act = 'throw';
  p.t = 13;
  p.pivot = 0;
  p.manualJump = p.airGrab = false;
  p.inv = 15;
  p.jab = 0;
  rumble(slam ? 'drop' : 'toss', 4);
  p.roll = y > 0 && !wrestler;
  if (air) p.vz = -7;
  e.x = clamp(p.x + 22 * p.dir, left + 22, left + 410);
  if (hitEnemy(e, p.hero.toss + (air ? (y < 0 ? 18 : 12) : y ? 6 : 0), p.dir, 2, slam ? 'heavy' : 'finish')) {
    if (e !== world.bossFall) {
      e.domino = new Set();
      if (slam && (air || y)) {
        e.v = p.dir * (air || wrestler ? 1.3 : 3);
        e.t = air ? 9 : 16;
      }
      e.arc = { height: p.z + 39, duration: e.t, slam: air, toss: true };
      throwSound(e);
    }
    gain('throw');
    puff(p.x, p.y - 98, name, p.hero.color);
  }
}
// A held foe stays attached until the player throws, escapes or takes a hit.
function holdEnemy() {
  const e = p.holding;
  if (!e.hp || e.state !== 'held') {
    releaseEnemy();
    return;
  }
  const w = p.windThrow;
  if (w) {
    p.t--;
    const u = 1 - --w.t / w.duration;
    if (u >= 0.5) p.dir = w.x;
    e.x = w.from + (p.x - w.from) * Math.min(1, u * 2) + w.x * 22 * Math.max(0, 2 * u - 1);
    if (!w.t) {
      releaseThrow(w);
      p.windThrow = null;
    }
    return;
  }
  if (--p.grip <= 0 || press.dodge || (press.star && p.noise >= 4)) {
    releaseEnemy();
    return;
  }
  if (p.airGrab && !p.z) {
    p.manualJump = p.airGrab = false;
    p.grip = Math.max(45, p.grip);
  }
  if (press.jump && !p.airGrab && !p.jab) {
    consume('jump');
    p.airGrab = p.manualJump = true;
    p.grip = Math.max(42, p.grip);
    p.vz = 5.9;
    p.landing = 0;
    tone(170, 490, 0.19, 0.05);
  }
  // Finish a flying grab on descent. Up upgrades it without a second timed tap.
  if (!p.manualJump && p.airGrab && p.vz < 0 && !press.hit) {
    throwEnemy(0, axis.y < 0 ? -1 : 0);
    return;
  }
  if (axis.x && axis.x !== p.dir) {
    p.dir = axis.x;
    p.pivot = 7;
    p.pivotFrom = e.x;
  }
  if (!p.pivot && !p.airGrab && p.hero.id === 'tomczak') {
    p.x += axis.x * 1.1;
    p.y += axis.y * 0.8;
  }
  e.x = clamp(p.x + 29 * p.dir, left + 22, left + 410);
  if (p.pivot) e.x += (p.pivotFrom - e.x) * (--p.pivot / 7);
  e.dir = -p.dir;
  e.y = p.y;
  if (e.flash) e.flash--;
  if (!press.hit || p.jab) return;
  const { x, y } = consume('hit');
  if (p.airGrab || x || y > 0 || (y < 0 && p.hero.id === 'tomczak')) {
    throwEnemy(x, y);
    return;
  }
  const last = ++p.jabs === 3;
  p.jab = last ? 0 : 11;
  p.grip = 95;
  hitEnemy(e, p.hero.jab + (last ? 9 : 0), p.dir, last ? 1 : 0);
  if (!last && e.hp) {
    p.holding = e;
    e.state = 'held';
    e.v = 0;
  } else {
    p.holding = null;
    p.act = 'upper';
    p.t = 12;
    p.contact = 0;
    gain('grip');
  }
}
