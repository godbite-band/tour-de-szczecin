'use strict';
// World coordinates at shoe level, including clearance for the front foot.
function vanEdge(x) {
  if (level) return lanes[0];
  return x < 47 ? 214 : x < 119 ? 214 - (x - 47) * 0.25 : lanes[0];
}
function constrainVan(a, oldX) {
  if (a.y >= vanEdge(a.x)) return;
  if (oldX >= 119 && a.y < 196) a.x = 119;
  else a.y = vanEdge(a.x);
}
const vanDamageLimit = 5;
function strikeVan({ x, y, d, reach, depth, height }) {
  if (level || world.intro || tick - (world.vanStruck ?? -Infinity) < 9) return;
  const contact = clamp(x + d * reach * 0.75, 12, 98);
  const foot = vanEdge(contact);
  const sparkY = y - height - p.z;
  if ((contact - x) * d < 0 || abs(contact - x) >= reach || abs(y - foot) >= depth || sparkY < 106) return;
  const before = world.vanDamage || 0;
  const damage = Math.min(before + 1, vanDamageLimit);
  const glass = damage !== before && damage === 3;
  world.vanDamage = damage;
  world.vanStruck = tick;
  sample(glass ? 'glass' : 'ironA', glass ? 0.39 : 0.34, 1 + before * 0.06, 'van', 0, 0, { x: contact });
  impact(contact, clamp(sparkY, 121, 177), 'crash', d);
  if (glass)
    for (let i = 0; i < 7; i++)
      fx.push({ kind: 'glass', x: 76, y: 151, vx: (i - 3) * 0.65, vy: -0.5 - (i % 3) * 1.2, t: 19 + i });
}
const solidProp = o => o.hp > 0 && !o.v && (o.barrier || [0, 2, 7, BIN, FIAT, FRYGA, JARZYNA].includes(o.id));
function resolveScenery(a, oldX, oldY) {
  constrainVan(a, oldX);
  if (a.z > 12 || a.state === 'fly' || a === world.bossFall) return;
  for (const o of objects) {
    if (!solidProp(o)) continue;
    const dx = a.x - o.x,
      dy = a.y - o.y,
      width = o.id === FIAT ? 66 : o.span ? propRadius(o) + 9 : 28;
    if (abs(dx) >= width || abs(dy) >= 10) continue;
    // Slide along the side we entered. On landing choose an accessible edge.
    const side = o.y + 10 * (Math.sign(oldY - o.y) || 1);
    if (abs(oldX - o.x) < width && side >= vanEdge(a.x) && side <= lanes[1]) {
      a.y = side;
    } else {
      a.x = clamp(o.x + width * (Math.sign(oldX - o.x) || 1), left + 24, left + 407);
      if (a.state === 'walk') a.y = clamp(a.y + (o.y > 202 ? -1.5 : 1.5), ...lanes);
    }
  }
}
function separateFeet(a, b, width, depth) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    px = width - abs(dx),
    py = depth - abs(dy);
  if (px <= 0 || py <= 0) return;
  const ax = a !== p && a.state === 'walk',
    bx = b.state === 'walk';
  if (!ax && !bx) return;
  const sx = Math.sign(dx) || 1,
    sy = Math.sign(dy) || 1;
  const room = (e, s, vertical) =>
    vertical ? (s > 0 ? lanes[1] - e.y : e.y - vanEdge(e.x)) : s > 0 ? left + 407 - e.x : e.x - left - 24;
  const available = (s, v) => (ax ? room(a, -s, v) : 0) + (bx ? room(b, s, v) : 0);
  const vertical = available(sx, false) < px || (py / depth < px / width && available(sy, true) >= py);
  let sign = vertical ? sy : sx;
  const gap = vertical ? py : px;
  if (available(sign, vertical) < gap && available(-sign, vertical) > available(sign, vertical)) sign = -sign;
  const step = Math.min(gap, vertical ? 2 : 3);
  const move = (e, amount) => {
    const x = e.x,
      y = e.y;
    if (vertical) e.y = clamp(y + amount, vanEdge(x), lanes[1]);
    else e.x = clamp(x + amount, left + 24, left + 407);
    resolveScenery(e, x, y);
  };
  // Transfer the share that a wall would absorb to the other walker.
  const freeA = ax ? room(a, -sign, vertical) : 0,
    freeB = bx ? room(b, sign, vertical) : 0;
  const pushA = Math.min(freeA, Math.max(step / 2, step - freeB));
  if (pushA > 0) move(a, -sign * pushA);
  if (bx && step > pushA) move(b, sign * (step - pushA));
}
function spaceCrowd() {
  const feet = enemies.filter(
    e =>
      e.hp &&
      e.type !== 6 &&
      e.type !== 8 &&
      ['walk', 'warn', 'swing', 'aim', 'cast', 'reel', 'release', 'dizzy'].includes(e.state)
  );
  const solid = p.hp && !p.z && !p.holding && (!p.act || p.act === 'hurt');
  for (let i = 0; i < feet.length; i++) {
    const e = feet[i];
    for (let j = 0; j < i; j++) separateFeet(feet[j], e, 46, 19);
    if (solid) separateFeet(p, e, 29, 13);
  }
}
// Preserve the contact height when redirecting a body already in flight.
function bounceBody(e, oldX) {
  if (!e.canBounce || abs(e.v) < 3.2) return;
  const pole = level === 1 && nearPole(e.x, 6);
  const van = e.v < 0 && e.y < vanEdge(e.x);
  const wall = sideWall(e.x, e.v, 21);
  // A breakable obstacle only reflects a body if it survived the strike.
  const solid = objects.find(
    o =>
      o.hp &&
      (o.barrier || o.id === FIAT) &&
      abs(e.y - o.y) < 19 &&
      (o.x - oldX) * e.v > 0 &&
      abs(e.x - o.x) < 27 + propRadius(o)
  );
  if (!pole && !van && !wall && !solid) return;
  if (van) e.x = oldX;
  const d = Math.sign(e.v),
    height = enemyLift(e);
  e.canBounce = false;
  e.bounced = true;
  // Point-blank throws can hit the wall during the thrower's recovery.
  reboundArc(e, height, Math.max(26, p.t + 18), -e.v * 0.5);
  impact(e.x + d * (wall ? 30 : 10), e.y - height - 40, 'crash', -d);
  rumble('wall', 4);
  if (pole) {
    puff(e.x, e.y - 68, tr('DZYŃ!'));
    sample('bonk', 0.42, 1.08, 'pole', 0.15, 0, e);
  }
}
function collideBody(e) {
  const width = e.domino ? 40 : 36,
    depth = e.domino ? 28 : 22;
  showArea(e.x, e.y, width, depth, 'player', 2);
  const targets = enemies
    .filter(
      f =>
        f !== e &&
        f.hp &&
        f.state !== 'fly' &&
        !e.domino?.has(f) &&
        abs(f.x - e.x) < width &&
        abs(f.y - e.y) < depth
    )
    .sort((a, b) => abs(a.x - e.x) - abs(b.x - e.x));
  for (const f of targets) {
    const i = e.domino?.size || 0;
    if (!hitEnemy(f, [26, 18, 12][i], Math.sign(e.v), 1)) continue;
    score += 200;
    // Only actual grapples can chain. Weapon and cart knockbacks keep their single collision.
    if (!e.domino) {
      e.thrown = false;
      break;
    }
    e.domino.add(f);
    if (i) puff(f.x, f.y - 100, i === 1 ? 'DOMINO!' : tr('KRĘGLE!'), p.hero.color);
    if (i === 2) {
      e.thrown = false;
      e.v *= 0.4;
      break;
    }
    e.v *= (i === 0 ? 0.85 : 0.65) + (p.hero.id === 'tomczak' ? 0.1 : 0);
  }
}
