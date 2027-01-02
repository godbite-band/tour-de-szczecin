'use strict';
function gain(method) {
  if (method && p.lastGain !== method) {
    p.lastGain = method;
    p.noise = Math.min(4, p.noise + 1);
  }
}
function gust(x, y, d, range, dmg) {
  showReach(x, y, d, range, 12, 28, 'trap');
  for (const e of enemies)
    if (e.hp && (e.x - x) * d >= -12 && abs(e.x - x) < range && abs(e.y - y) < 28) hitEnemy(e, dmg, d, 1);
  fx.push({ kind: 'wall', x, y, d, t: 24, color: '#83efff', range });
}
function breakGate(o) {
  if (o.hp <= 0) return;
  o.hp = 0;
  leaveWreck(o);
  propSound(level);
  const x = o.x,
    y = o.y + 12,
    range = 104,
    depth = 30;
  impact(x, y - 65, 'crash');
  gag('gate', x, o.y, 32);
  tone(1300, 85, 0.32, 0.09, 'sawtooth');
  tone(1, 1, 0.28, 0.09, 'noise');
  showArea(x, y, range, depth, 'trap');
  let shocked = false;
  for (const e of enemies) {
    if (!e.hp || abs(e.x - x) >= range || abs(e.y - y) >= depth) continue;
    if (hitEnemy(e, 32, Math.sign(e.x - x) || p.dir, 0)) {
      if (e.hp) dizzy(e, boss(e.type) ? 40 : 70);
      fx.push({ kind: 'arc', x, y: y - 72, target: e, t: 22 });
      shocked = true;
    }
  }
  if (shocked) gain('trap');
}
function useObject(o, d, hand = false) {
  if (o.ready > tick) return;
  switch (o.id) {
    case 13:
      stageStats.secret = true;
      o.ready = tick + 240;
      propSound(level);
      o.shake = 12;
      for (let e of enemies)
        if (!boss(e.type) && e.hp) {
          dizzy(e, 50);
          gag('chime', e.x, e.y - 72, 20);
        }
      break;
    case 16:
      o.hp = 0;
      break;
    case 18:
      o.open = 50;
      smash();
      for (let e of enemies)
        if ([6, 8].includes(e.type) && e.hp) {
          fx.push({ kind: 'arc', x: o.x, y: o.y - 52, target: e, t: 14 });
          e.alt = 0;
          dizzy(e, 106);
          hitEnemy(e, 22, d, 1);
        }
      break;
    case 22:
      if (world.ventOff) return;
      world.line = nextSteamLane();
      world.steam = 82;
      world.steamValve = o.x;
      tone(1, 1, 0.32, 0.11, 'noise');
      break;
    case 23:
      sample('clang', 0.31, 0.8 + 0.15 * (o.order ?? 1));
      propSound(level);
      o.shake = 9;
      if (wave === 0) {
        world.pipes = o.order === world.pipes ? world.pipes + 1 : o.order === 0 ? 1 : 0;
        puff(o.x, o.y - 54, tr('RYTM ') + world.pipes + '/3');
        if (world.pipes === 3) {
          stageStats.secret = true;
          say(tr('POGŁOS: RAZ, DWA, TRZY... CZTERY!'), 96);
        }
      }
      if (!o.loose) {
        o.loose = true;
        item(4, o.x + 10, 218, 'pipe');
        if (!world.ventOff) world.steam = 85;
      } else if (!world.note) {
        world.note = true;
        gag('note', o.x, 128, 100);
        tone(90, 40, 0.28, 0.09, 'triangle', 0.2);
      }
      break;
    case 27:
      if (hand) o.dir *= -1;
      propSound(level);
      gust(o.x, o.y + 12, o.dir, 205, 27);
      break;
    case 33:
      if (!level) {
        world.buttons++;
        puff(o.x, o.y - 59, tr('DOMOFON ') + world.buttons + '/3');
        tone(230 + world.buttons * 82, 121, 0.13, 0.076);
      } else {
        stageStats.secret = true;
        o.petted = true;
        o.ready = Infinity;
        gag('cat', o.x, o.y, 118);
        sample('meow', 0.44, 1, 'meow', 0.2, 0, o);
      }
      if (!level && world.buttons === 3) {
        stageStats.secret = true;
        o.ready = Infinity;
        say(tr('HALINA: CZEKAŁAM NA CZTERY!'), 110);
      }

      break;
    case 36:
      breakGate(o);
      break;
    case 17:
      sample('scuff', 0.26, 0.78);
      if (hand) {
        o.v = d * 7;
        o.hit = new Set();
        break;
      }
      if (!o.up) {
        o.up = true;
        o.shake = 7;
        o.hp = 1;
        return;
      }
      smashProp(o, 3, d);
      break;
    default:
      if (rolling(o) && hand) {
        sample(o.id === BIKE ? 'chain' : 'wheels', 0.26, 1, 'push', 0.15, 0, o);
        o.v = (o.id === BIKE ? 9 : 7) * d;
        o.hit = new Set();
        if (o.id === BIKE) {
          propSound(1);
          puff(o.x, o.y - 56, tr('DZYŃ!'));
        } else puff(o.x, o.y - 56, tr('Z DROGI!'));
      } else if (breakable(o)) smashProp(o, hand ? 2 : 1, d);
  }
}
function specialObject(o) {
  return [13, 18, 22, 23, 27, 36].includes(o.id);
}
function hitProps(o, power, d, height = 24) {
  if (o.id === 28) return breakSpeaker(o);
  if (o.hp <= 0) return;
  if (o.id === 29) {
    smashProp(o, 3, d);
    return;
  }
  // A direct blow dents an intact prop before a follow-up can break it.
  if (o.hp === durability[o.id]) power = Math.min(power, o.hp - 1);
  if (o.id === 18) {
    useObject(o, d);
    smashProp(o, power, d);
  } else if (specialObject(o) || (o.id === 17 && power === 1)) useObject(o, d);
  else if (breakable(o))
    smashProp(o, power, d, landmark(o.id) ? Math.min(height, o.id === LETTER ? 48 : 80) : 24);
}
function breakExtra(o, d) {
  if (o.id === FIAT) {
    puff(o.x, o.y - 70, tr('KASACJA!'));
    tone(155, 35, 0.44, 0.12, 'sawtooth');
  }
  if (o.id === BIN) {
    item(4, clamp(o.x, left + 28, left + 394), o.y, 'can');
    tone(670, 140, 0.28, 0.1, 'triangle');
    puff(o.x, o.y - 48, tr('PUSZKA!'));
  }
  if (o.id === 12) {
    item(20, o.x, o.y);
    puff(o.x, o.y - 60, tr('BARSZCZ!'));
  }
  if (o.id === 14) {
    item(4, o.x, 193, 'bar');
    puff(o.x, o.y - 43, tr('WYPADŁ ŁOM!'));
  }
  if (o.id === 15) {
    item(4, o.x, 202, 'pipe');
    puff(o.x, o.y - 58, tr('WYPADŁA RURA!'));
  }
  if (o.id === 17) {
    gag('coffee', o.x, o.y, 69, d);
    propSound(level);
    world.awnings.push({ x: o.x, t: awningWarning });
    sample('chain', 0.28, 1.65, 'awning', 0, 0, o);
  }
  if (o.id === 30) {
    stageStats.secret = true;
    gag('griffin', o.x, o.y, 132, o.x - left > W / 2 ? -1 : 1);
  }
  if (o.id === 34 || o.id === 35) item(4, o.x, o.y, 'chain');
  if (o.id === 29) {
    world.playBroken = true;
    world.finale = 40;
    gag('snap', o.x, o.y - 18, 40);
  }
}
function dropWeapon(d = 0) {
  if (!p.bat) return;
  const w = weapons[p.weapon];
  if (d) {
    p.dir = d;
    p.tossUntil = tick + 9;
    const disc = p.weapon === 'cymbal';
    if (disc) {
      tone(1, 1, 0.34, 0.15, 'noise');
      tone(1600, 800, 0.31, 0.05, 'triangle');
    }
    world.bolts.push({
      x: p.x + d * 4,
      y: p.y,
      v: d * (disc ? 9 : 6),
      friend: true,
      damage: w.damage,
      weapon: p.weapon,
      t: 68,
      uses: p.bat - 1,
      hit: disc ? new Set() : null,
    });
  } else {
    item(4, p.x, p.y, p.weapon);
    objects[objects.length - 1].uses = p.bat;
  }
  p.bat = 0;
}
function canLift(e) {
  if (!e.hp || ['fly', 'rise', 'held', 'rush', 'dive', 'swing'].includes(e.state) || e.alt >= 22)
    return false;
  if (boss(e.type)) return e.type === 10 && e.state === 'dizzy' && !objects.some(o => o.id === 28 && o.hp);
  if (['cast', 'reel'].includes(e.state)) return false;
  return e.type !== 5 || p.hero.id === 'tomczak' || ['hurt', 'dizzy', 'down'].includes(e.state);
}
function foodReward(id) {
  const hp = Math.min(p.hero.hp - p.hp, Math.ceil(p.hero.hp * { 5: 0.16, 6: 0.25, 20: 0.1, 21: 0.5 }[id]));
  const bonus = id === 20 && p.noise < 4;
  return {
    hp,
    bonus,
    text: [hp ? '+' + hp + ' HP' : '', bonus ? tr('HAŁAS +1') : ''].filter(Boolean).join(' / '),
  };
}
const nextSteamLane = () => (world.line > 200 ? 185 : 215);
function objectAction(o) {
  if (foodNames[o.id]) return (o.pickle ? tr('OGÓREK') : foodNames[o.id]) + ' / ' + foodReward(o.id).text;
  if (o.id === RECORD) return tr('ZBIERZ PŁYTĘ +500');
  if (o.id === BIKE) return tr('PCHNIJ ROWER');
  if (o.id === BIN) return tr('PCHNIJ KOSZ');
  if (o.id === SWITCH)
    return [
      tr('PODNIEŚ SZLABAN'),
      tr('WYŁĄCZ HAMULEC'),
      p.noise === 4 ? tr('MASKA GOTOWA!') : tr('DOŁADUJ MASKĘ') + ' +' + Math.min(2, 4 - p.noise),
      tr('ODETNIJ PARĘ'),
      tr('URUCHOM WYCIĄGARKĘ'),
    ][level];
  if (o.id === 12 || o.id === 35) return tr('PCHNIJ WÓZEK');
  if (o.id === 2) return tr('PCHNIJ KONTENER');
  if (o.id === 33) return level ? tr('POGŁASZCZ GACKA') : tr('ZADZWOŃ DOMOFONEM ') + world.buttons + '/3';
  if (o.id === 13) return tr('OGŁUSZ WROGÓW DZWONKIEM');
  if (o.id === 16) return tr('ZABIERZ BILET');
  if (o.id === 17) return tr('RZUĆ STOLIKIEM');
  if (o.id === 18) return tr('ODGOŃ MEWY PARASOLEM');
  if (o.id === 22) return nextSteamLane() === 185 ? tr('PARA NA TYLNY PAS') : tr('PARA NA PRZEDNI PAS');
  if (o.id === 23) return wave ? tr('UDERZ W RURĘ') : tr('UDERZ W RURĘ ') + (o.order + 1) + '  1 → 2 → 3';
  if (o.id === 27) return tr('WYŚLIJ FALĘ ') + (o.dir === 1 ? tr('W LEWO') : tr('W PRAWO'));
  if (o.id === 36) return tr('PORAŹ WROGÓW PRZY BRAMIE');
  if (o.id === 4) {
    if (o.fixed && o.weapon === 'tree') return tr('WYRWIJ DRZEWKO');
    if (o.fixed && o.weapon === 'gutter') return tr('ODERWIJ RYNNĘ');
    if (o.weapon === 'fish') return tr('ZŁAP RYBĘ');
    if (o.weapon === 'potato') return tr('ZŁAP PYRĘ');
    const w = weapons[o.weapon];
    return tr('WEŹ') + ' ' + ((gameLanguage === 'pl' && w.accusative) || w.name);
  }
  return actionsById[o.id] || tr('PCHAJ');
}
function objectTarget() {
  if (p.holding || p.z || p.vz || (p.act && !p.pickupPress) || !p.hp) return;
  if (p.pickupPress) {
    const o = p.pickupPress.target;
    if (o.hp && abs(p.x - o.x) <= 30 && abs(p.y - o.y) <= 21 && objects.includes(o)) return o;
    return;
  }
  if (
    cleared &&
    objects.some(
      o => o.id === 29 && o.hp && abs(o.x - p.x) < p.hero.reach + propRadius(o) && abs(o.y - p.y) < 22
    )
  )
    return;
  let best,
    dist = Infinity;
  for (const o of objects) {
    if (o.ready > tick || o.hp <= 0 || o.v || (o.id !== SWITCH && !actionsById[o.id] && !rolling(o)))
      continue;
    if ((o.id === 4 && p.bat) || (o.id === 22 && world.ventOff)) continue;
    if ([5, 6, 20, 21].includes(o.id) && p.hp >= p.hero.hp && (o.id !== 20 || p.noise >= 4)) continue;
    const dx = abs(p.x - o.x),
      dy = abs(p.y - o.y);
    const take = loosePickup(o) || o.id === 16;
    if (o === world.spud) {
      if (dx <= 34 && dy <= 20 && !p.bat) return o;
      continue;
    }
    if (dx > (rolling(o) ? 36 : o.id === 36 ? 34 : take ? 30 : 22) || dy > (take ? 21 : 16)) continue;
    if (dx + dy < dist) {
      best = o;
      dist = dx + dy;
    }
  }
  return best;
}
function braking() {
  return world.brake > 0 && world.brake <= 54;
}
function interact(o, x) {
  p.charge = p.chain = 0;
  p.finish = false;
  p.usedHit = true;
  if (o.id === RECORD) {
    o.hp = 0;
    if (book.discs & (1 << level)) return;
    book.discs |= 1 << level;
    score += 500;
    // A collected disc stays gone on retry, so bank its bonus at the checkpoint too.
    checkpoint.score += 500;
    if (!practice) book.next = checkpoint;
    save();
    puff(o.x, o.y - 63, '+500', '#7affce');
    say(tr('NOWA PŁYTA / ') + records[level].title.toUpperCase(), 136);
    for (const [i, hz] of [392, 494, 587, 784].entries()) tone(hz, hz, 0.24, 0.065, 'triangle', i * 0.085);
    return;
  }
  if (o.id === SWITCH) {
    useSwitch(o);
    return;
  }
  if (o.id === 4) {
    const w = weapons[o.weapon];
    if (o.fixed) {
      world.remnants.push(o);
      tone(160, 50, 0.2, 0.08, 'noise');
      for (let i = -3; i <= 3; i++)
        fx.push({ kind: 'piece', x: o.x, y: o.y - 8, vx: i + 0.1, vy: -3 - abs(i), t: 16 });
    }
    o.hp = 0;
    p.weapon = o.weapon;
    p.bat = o.uses || w.uses;
    p.dir = Math.sign(o.x - p.x) || p.dir;
    p.pickup = { x: o.x, y: o.y, tick, fixed: o.fixed };
    puff(p.x, p.y - 89, w.name + ' X' + p.bat);
    tone(350, 890, 0.14, 0.12);
    return;
  }
  if ([5, 6, 20, 21].includes(o.id)) {
    const { hp: n, bonus, text } = foodReward(o.id);
    if (!n && !bonus) {
      puff(p.x, p.y - 90, tr('PEŁNE HP'));
      return;
    }
    if (bonus) p.noise++;
    if (o.id === 21) item(4, o.x, o.y, 'can');
    p.hp += n;
    o.hp = 0;
    puff(o.x, o.y - 80, text, '#99ff8a');
    tone(330, 1050, 0.28, 0.082);
    return;
  }
  useObject(o, x || Math.sign(o.x - p.x) || p.dir, true);
  if ([18, 22, 23, 27].includes(o.id)) o.ready = tick + 80;
}
