const vm = require('node:vm'),
  assert = require('node:assert/strict');
const noop = () => {};
const assets = require('./assets.cjs');
assets.validate();
for (const language of ['pl', 'en']) {
  const store = {};
  console.log('Campaign', language);
  const context = {
    performance,
    navigator: { language },
    location: { hash: '' },
    frames: {},
    startFilm: (n, out, done) => done(),
    console,
    assert,
    resetPad: noop,
    syncSpecialButton: noop,
    comic: (id, done) => done(),
    concert: () => {
      context.finish = true;
    },
    document: { body: {}, getElementById: () => ({ classList: { toggle: noop } }) },
    localStorage: { getItem: k => store[k], setItem: (k, v) => (store[k] = v) },
  };
  const code = assets.game
    .filter(
      f =>
        /^js\/(?:core|combat|campaign|data)\//.test(f) ||
        ['js/ui/locale.js', 'js/audio/sound.js', 'js/generated/records.js', 'js/ui/guide.js'].includes(f)
    )
    .map(assets.read)
    .join('\n;\n');
  vm.runInNewContext(code + '\nfunction showMap(cp){launch(cp)}\n(' + test.toString() + ')()', context);
}
function test() {
  const savedRun = { selected: 2, level: 1, wave: 1, noise: 2, score: 500 };
  assert.equal(book.music, 'godbite');
  const cpStore = localStorage.getItem;
  const writeStore = localStorage.setItem;
  try {
    for (const [music, expected] of [
      [true, 'godbite'],
      [false, false],
      ['arcade', 'arcade'],
      ['godbite', 'godbite'],
      ['bad', 'godbite'],
    ]) {
      localStorage.getItem = () => JSON.stringify({ music });
      assert.equal(readProgress().music, expected);
    }
    localStorage.getItem = () => JSON.stringify({ next: savedRun });
    assert.deepEqual(readProgress().next, savedRun);
    for (const invalid of [
      { selected: undefined },
      { selected: 9 },
      { level: -1 },
      { wave: 3 },
      { noise: 8 },
      { score: '0' },
      { headliner: true },
    ]) {
      localStorage.getItem = () =>
        JSON.stringify({ next: { ...savedRun, ...invalid }, discs: 2, done: 1, music: false });
      const state = readProgress();
      assert.equal(state.next, null);
      assert.equal(state.discs, 2);
      assert.equal(state.done, 1);
      assert.equal(state.music, false);
    }
    localStorage.getItem = () => '{';
    assert.equal(readProgress().next, null);
    localStorage.setItem = () => {
      throw Error('Storage unavailable');
    };
    assert.equal(save(), false);
  } finally {
    localStorage.getItem = cpStore;
    localStorage.setItem = writeStore;
  }
  assert.equal(gameLanguage, navigator.language);
  // Drive the real speech scheduler with a deterministic clock and one-second clips.
  start();
  const random = Math.random;
  const speechGain = { cancelScheduledValues() {}, setTargetAtTime() {} };
  actionBus = { gain: speechGain };
  audio = {
    currentTime: 0,
    createGain: () => ({ connect() {}, gain: {} }),
    createBufferSource: () => ({ connect() {}, playbackRate: {}, start() {} }),
  };
  const endLine = () => speaking.source.onended();
  const chances = [
    [8, 0, 0.75],
    [8, 1, 0.45],
    [8, 2, 0.6],
    [14, 1, 0.45],
    [14, 2, 0.8],
  ];
  for (const [role, event] of [...chances, [14, 0], [14, 3], [0, 2]])
    clips.set(gameLanguage + role + '_' + event, { duration: 1 });
  Math.random = () => 0.99;
  assert.ok(playLine(8, 0, null, true));
  endLine();
  assert.equal(checkpoint.heard.length, 0);
  assert.ok(playLine(8, 0));
  {
    const outputs = [],
      speech = [];
    buses.effects = {};
    const gain = speaking.gain.gain;
    gain.cancelScheduledValues = () => {};
    gain.setTargetAtTime = (value, t) => speech.push([value, t]);
    const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
    audio.createGain = () => ({ connect: out => outputs.push(out), gain: { ...param } });
    audio.createOscillator = () => ({ connect() {}, frequency: param, start() {}, stop() {} });
    for (const key of ['jab', 'crack', 'swing']) clips.set(key, {});
    sample('swing');
    smash();
    smash(true, 0, true);
    smash(true, 0, true);
    assert.equal(outputs[0], actionBus);
    // One jab plus one finisher (samples and bass), even on a shared frame.
    assert.equal(outputs.length, 6);
    assert(outputs.slice(1).every(out => out === buses.effects));
    assert(speech[0][0] < gain.value);
    assert.deepEqual(speech.at(-1), [gain.value, 0.08]);
    book.effects = false;
    assert(!sample('jab', 1, 1, 'solo'));
    book.effects = true;
    quietUntil.clear();
    punches = 0;
  }
  assert.ok(!playLine(14, 0));
  endLine();
  audio.currentTime = 2.79;
  assert.ok(!playLine(8, 1));
  assert.equal(checkpoint.heard.length, 1);
  audio.currentTime = 2.8;
  assert.ok(playLine(8, 1));
  endLine();
  audio.currentTime = 4;
  assert.ok(playLine(14, 0));
  endLine();
  audio.currentTime = 19.99;
  Math.random = () => 0;
  assert.ok(!playLine(8, 0));
  assert.ok(!playLine(14, 0));
  audio.currentTime = 20;
  assert.ok(playLine(8, 0));
  endLine();
  for (const [role, event, chance] of chances) {
    audio.currentTime += 21;
    Math.random = () => 0.99;
    if (event === 2 || role === 14) {
      assert.ok(playLine(role, event));
      endLine();
      audio.currentTime += 21;
    }
    Math.random = () => chance;
    assert.ok(!playLine(role, event));
    Math.random = () => chance - 0.001;
    assert.ok(playLine(role, event));
    endLine();
  }
  Math.random = random;
  audio = null;
  clips.clear();
  arrange(1);
  launch(readProgress().next);
  assert.equal(checkpoint.heard.length, 6);
  practice = true;
  start();
  assert.equal(checkpoint.heard.length, 0);
  assert.equal(readProgress().next.heard.length, 6);
  practice = false;
  start();
  assert.equal(readProgress().next.heard.length, 0);
  console.log('OK: speech priority, repeat chances, overlap, timing, resume and independent runs');
  changeOutfit();
  assert.equal(confirmOutfit(), false);
  assert.equal(book.outfits, 0);
  changeOutfit();
  for (const hero of band) {
    const moves = lessons(hero);
    for (const move of moves) assert.doesNotMatch(move.buttons, /przód|tył|góra|dół/i);
    for (const [step, buttons] of Object.entries({
      back: '← + A',
      reverse: 'J · ← + A',
      throw: '→ + A',
      suplex: '← + A',
      slam: '↓ + A',
      lift: '↑ + A',
    })) {
      assert.equal(moves.find(m => m.steps.includes(step)).buttons, buttons);
    }
  }
  // Check the actual room, approach and passage coordinates, including panel 2
  // which shares its passage list with panel 1.
  const seated = new Set();
  for (let stage = 0; stage < 5; stage++) {
    const first = stage * 3;
    const sets = [
      [bossPanel, props[first + 2]],
      [startPanel[2], approaches[stage]],
    ];
    for (let j = 0; j < 3; j++) {
      if (j < 2) sets.push([startPanel[j], props[first + j]]);
      sets.push([startPanel[j] + 1, paths[first + j]]);
    }
    for (const [panel, list] of sets)
      for (const [id, x, y] of list) {
        const n = panel + Math.floor(x / W),
          local = x % W;
        assert(n >= 0 && n < 8 && y >= lanes[0] && y <= lanes[1], 'outside route ' + [stage, n, id]);
        if (stage !== 1) continue;
        const { windows, bays } = tramPlan[n];
        if (id === 15) {
          assert(
            windows.some(b => b.mid === local && b.w >= 36),
            'seat outside a window bay ' + [n, x]
          );
          assert.equal(y, lanes[0]);
          assert(!nearPole(n * W + local, 22));
          assert(!seated.has(n * W + local));
          seated.add(n * W + local);
        }
        if (id === 14) assert(bays.some(b => b.part === 'P' && b.mid === local));
        if (id === 13 || id === SWITCH) assert(nearPole(n * W + local, 1), 'unmounted bell ' + [n, x]);
        if ([0, 7, 12, 15].includes(id)) {
          const width = { 0: 24, 7: 25, 12: 29, 15: 17 }[id];
          for (const b of bays)
            if ('DLJ'.includes(b.part))
              assert(abs(b.mid - local) >= width + b.w / 2, 'blocked door or joint ' + [n, id, x]);
        }
      }
  }
  assert.equal(seated.size, 10);
  console.log('OK: 40 panels, 10 window seats, doors, joints and mounted tram fixtures');
  const advance = n => {
    for (let i = 0; i < n && mode === 'play'; i++) update();
  };
  for (let l = 0; l < 5; l++)
    for (let w = 1; w <= 2; w++) {
      launch({ level: l, wave: w - 1, score: 0, noise: 2 });
      enemies = [];
      objects = [];
      tick = 60;
      startWalk('exit', startPanel[w]);
      const waiting = world.waiting,
        end = world.walk.end;
      left = cam = end - 6;
      p.x = end + 156;
      traverse();
      assert(world.walk && !enemies.length);
      assert.equal(!!waiting, w === 1);
      traverse();
      assert.equal(wave, w);
      assert.equal(cam, end);
      assert.equal(enemies.length, waiting ? 1 : 0);
      if (waiting)
        for (const key of ['x', 'y', 'type', 'perch', 'state']) assert.equal(enemies[0][key], waiting[key]);
      const group = w === 1 ? rooms[l * 3 + w] : openers[l];
      const pending = world.incoming.slice();
      assert.equal(pending.length + enemies.length, group.length);
      for (const a of pending) {
        if (a.style !== 'drop') assert(a.from < cam - 40 || a.from > cam + W + 40);
        if (a.type === 6) assert.equal(a.style, 'swoop');
        const count = enemies.length;
        for (let i = 0; i < 100 && (a.t > 1 || stun); i++) advance(1);
        assert.equal(a.t, 1);
        assert.equal(enemies.length, count);
        assert(!world.walk && !cleared);
        advance(1);
        const e = enemies.at(-1);
        assert.equal(enemies.length, count + 1);
        assert.deepEqual([e.type, e.x, e.y], [a.type, a.x, a.y]);
      }
      assert.equal(world.incoming.length, 0);
    }
  console.log('OK: 10 scrolling transitions, persistent waiting poses and staggered arrivals');
  const motor = [];
  globalThis.TourMotor = { pulse: pattern => motor.push(pattern) };
  start();
  rumble('tap');
  rumble('drop', 6);
  rumble('land');
  assert.deepEqual(motor, ['', pulses.tap.join(','), pulses.drop.join(',')]);
  book.vibration = false;
  rumble(null);
  rumble('heavy');
  assert.equal(motor.at(-1), '');
  book.vibration = true;
  delete globalThis.TourMotor;
  for (const pattern of Object.values(pulses)) {
    assert.equal(pattern.length % 2, 0);
    assert(pattern.join(',').length <= 96);
    pattern.forEach((v, i) => assert(v >= 0 && v <= (i % 2 ? 255 : 120)));
  }
  for (let l = 0; l < 5; l++) {
    launch({ level: l, wave: 0, noise: 4, score: 0 });
    objects = [];
    enemies = [];
    p.x = 200;
    for (const dir of [-1, 1]) {
      axis.y = dir;
      advance(85);
      assert.equal(p.y, dir < 0 ? 181 : H - 10, 'granica ruchu, etap ' + l);
    }
  }
  start();
  assert.equal(enemies[1].state, 'idle');
  p.x = 300;
  advance(1);
  assert.equal(enemies[1].state, 'rise');
  enemies = [];
  advance(1);
  assert(world.walk && !cleared);
  axis.x = 1;
  advance(60);
  assert(cam > 0 && cam < 2 * W);
  launch({ ...checkpoint, second: true });
  advance(1);
  assert(world.entry && !cleared);
  advance(44);
  assert.equal(enemies.length, 1);
  assert(!cleared);
  start(2);
  advance(4000);
  assert.equal(mode, 'lost');
  start();
  p.x = 149;
  p.y = 215;
  press.hit = 10;
  advance(24);
  assert.equal(objects.find(o => o.id === 0).hp, 1);
  assert(!objects.some(o => o.weapon === 'board'));
  press.hit = 10;
  advance(24);
  assert(world.wrecks.some(o => o.id === 0));
  assert(objects.some(o => o.weapon === 'board'));
  assert(!objects.some(o => o.id === 0));
  p.x = 205;
  held.hit = true;
  buffer('hit');
  advance(11);
  assert.equal(p.bat, 2);
  held.hit = false;
  start();
  p.x = 245;
  axis.x = 1;
  advance(3);
  assert(p.holding);
  press.hit = 10;
  advance(8);
  assert(p.windThrow && enemyLift(enemies[0]) > 25);
  advance(3);
  assert(enemies[0].thrown);
  start();
  p.x = 287;
  press.hit = 10;
  advance(9);
  assert(enemies[1].hp < 66);
  start();
  p.hp = 35;
  item(6, p.x, p.y);
  press.hit = 10;
  advance(1);
  assert.equal(p.hp, 60);
  start();
  press.jump = 10;
  advance(5);
  press.hit = 10;
  advance(2);
  assert.equal(p.act, 'air');
  start();
  press.star = 10;
  advance(1);
  assert.equal(p.noise, 1);
  assert.match(world.advice.s, gameLanguage === 'pl' ? /ZMIENIAJ ATAKI/ : /MIX UP YOUR ATTACKS/);
  gain('heavy');
  gain('heavy');
  assert.equal(p.noise, 2);
  gain('throw');
  gain('heavy');
  assert.equal(p.noise, 4);
  start();
  p.noise = 4;
  press.star = 10;
  advance(10);
  assert.equal(p.noise, 0);
  assert(!enemies[0].hp);
  // Isolate commands from scenery, random effects and AI movement.
  const duel = (index = 0, dx = 35, type = 0) => {
    start(0, index);
    objects = [];
    enemies = [];
    p.x = 200;
    enemy(type, p.x + dx, p.y);
    const e = enemies[0];
    e.hp = e.max = 300;
    dizzy(e, 300);
    return e;
  };
  const tap = (button, x = 0, y = 0) => {
    axis = { x, y };
    buffer(button);
    axis = { x: 0, y: 0 };
    advance(1);
  };
  const settle = () => {
    let n = 100;
    while ((p.act || stun) && n--) advance(1);
    assert(n > 0, 'Action did not end');
  };
  for (let hero = 0; hero < 5; hero++) {
    const carry = duel(hero, 29);
    grapple(carry);
    tap('jump');
    advance(39);
    assert(!p.z && p.holding === carry && !p.airGrab);
    tap('hit', -1);
    advance(10);
    assert(carry.thrown && carry.v < 0 && !p.holding);
    const body = duel(hero, 29);
    grapple(body);
    axis.x = -1;
    advance(7);
    assert(p.dir === -1 && body.x < p.x && p.x === 200);
    tap('jump');
    advance(20);
    assert(p.z > 35 && p.holding === body && p.vz < 0);
    tap('hit');
    advance(5);
    assert(body.arc.slam && body.hp === 300 - p.hero.toss - 12 && body.v < 0);
    advance(30);
    assert(body.state === 'down' && !p.z && !p.holding);
  }
  // An actual incoming hit must meet the first twelve ticks of a dodge.
  for (let hero = 0; hero < band.length; hero++) {
    const e = duel(hero, 38);
    e.state = 'swing';
    e.t = 15;
    e.dir = -1;
    tap('dodge', 1);
    advance(1);
    assert.equal(p.counter, counterTime);
    assert.equal(p.hp, p.hero.hp);
    advance(5);
    tap('hit');
    settle();
    assert.equal(e.hp, 300 - p.hero.damage[0] - counterBonus, 'buffered counter ' + hero);
    assert.equal(p.counter, 0);
    assert.equal(p.dir, -1);
  }
  duel();
  tap('dodge');
  hurt(1, 7, false, 'trap');
  assert(!p.counter);
  advance(12);
  hurt(1, 10);
  assert(!p.counter);
  duel();
  tap('dodge');
  hurt(1, 8);
  advance(2);
  hurt(1, 8);
  assert.equal(p.counter, counterTime - 2);
  advance(12);
  tap('hit');
  settle();
  assert(p.counter > 0, 'miss should retain counter');
  advance(counterTime);
  assert(!p.counter);
  duel();
  tap('dodge');
  hurt(1, 8);
  advance(23);
  hurt(1, 8);
  assert(!p.counter);
  const shield = duel(0, 35, 4);
  shield.state = 'walk';
  shield.cd = 18;
  shield.dir = -1;
  p.counter = counterTime;
  tap('hit');
  advance(5);
  assert.equal(shield.hp, shield.max);
  assert(p.counter > 0, 'shield should retain counter');
  duel();
  tap('dodge', 1);
  world.bolts = [{ x: p.x + 4, y: p.y, v: -4, t: 50 }];
  projectiles();
  assert.equal(p.counter, counterTime);
  assert.equal(p.hp, p.hero.hp);
  assert.equal(world.bolts.length, 1);
  // Coincident enemies at the edges must also separate. No orbit of a
  // stationary target and no shifting the start point of a committed attack.
  for (const x of [24, 250, 407]) {
    start();
    objects = [];
    enemies = [];
    p.x = 130;
    for (const type of [0, 4, 5]) enemy(type, x, 233);
    for (let i = 0; i < 60; i++) spaceCrowd();
    for (const a of enemies) {
      assert(a.x >= 24 && a.x <= 407 && a.y <= 233 && a.y >= vanEdge(a.x));
      for (const b of enemies)
        if (a !== b) assert(abs(a.x - b.x) > 45 || abs(a.y - b.y) > 18, 'stack at ' + x);
    }
  }
  start();
  objects = [];
  enemies = [];
  p.x = 210;
  enemy(0, 250, 202);
  enemy(4, 170, 202);
  enemy(3, 355, 202);
  for (const e of enemies) e.cd = 0;
  advance(1);
  assert.deepEqual(
    enemies.map(e => e.state),
    ['warn', 'walk', 'walk']
  );
  advance(15);
  assert.equal(enemies[1].state, 'walk');
  advance(1);
  assert.equal(enemies[1].state, 'walk');
  assert.equal(enemies[2].state, 'aim');
  // A cross-through cancels an obsolete flank, not a locked windup.
  enemies[1].flank = { x: 270, origin: 153, y: 232, until: tick + 104 };
  lineUp();
  assert(!enemies[1].flank);
  const lock = enemies[0];
  enemy(0, lock.x, lock.y);
  for (let i = 0; i < 16; i++) spaceCrowd();
  assert.equal(lock.x, 250);
  assert.equal(lock.y, 202);
  for (const state of ['fly', 'rush', 'held', 'down', 'rise']) {
    const other = enemies.at(-1);
    Object.assign(other, { state, x: 250, y: 202 });
    spaceCrowd();
    assert.equal(other.x, 250);
    assert.equal(other.y, 202);
  }
  start();
  objects = [];
  enemies = [];
  p.x = 170;
  for (const type of [0, 0, 4]) enemy(type, 350, p.y, 500);
  advance(158);
  const atRest = enemies.map(e => [e.x, e.y]);
  advance(40);
  assert.deepEqual(
    enemies.map(e => [e.x, e.y]),
    atRest,
    'settled formation'
  );
  assert.equal(enemies.filter(e => e.front).length, 1);
  console.log('OK: spaced formation, staggered attacks, fixed aim and one-use counters for all heroes');
  // Every impact holds simulation time, with no additive freeze on group hits.
  for (const [kind, freeze, kick, sparks] of [
    ['tap', 2, 2, 3],
    ['strong', 3, 3, 4],
    ['finish', 5, 5, 6],
    ['heavy', 6, 6, 8],
    ['victory', 8, 7, 10],
  ]) {
    duel();
    impact(200, 150, kind, -1);
    assert.equal(fx.filter(f => f.kind === 'chip').length, sparks);
    assert.equal(world.kick, -1);
    assert.equal(shake, kick);
    impact(200, 150, 'tap', 1);
    assert.equal(stun, freeze);
    advance(freeze);
    assert.equal(tick, 0);
    advance(1);
    assert.equal(tick, 1);
  }
  {
    const e = duel();
    e.hp = e.max = 2000;
    let total = 0;
    for (let n = 1; n <= 20; n++) {
      hitEnemy(e, 1, 1);
      total += n < 3 ? 10 : n < 5 ? 11 : n < 8 ? 13 : n < 12 ? 15 : n < 20 ? 20 : 30;
      assert.equal(score, total);
      assert.equal(p.noise, n < 8 ? 1 : 2);
    }
    assert.equal(world.best, 20);
    assert(fx.some(f => f.text === 'GODBITE!'));
    dizzy(e, 300);
    advance(stun + 89);
    assert.equal(world.hits, 20);
    p.act = 'dodge';
    p.t = 14;
    perfectDodge();
    advance(89);
    assert.equal(world.hits, 20);
    advance(1);
    assert.equal(world.hits, 0);
    hitEnemy(e, 1, 1);
    hurt(1, 8);
    assert.equal(world.hits, 0);
    assert.equal(world.best, 20);
    world.plan = [];
    hitEnemy(e, 3000, 1);
    assert.equal(stun, 8);
    assert.equal(world.triumph, 6);
    advance(8);
    assert.equal(world.triumph, 6);
    advance(6);
    assert(!world.triumph);
  }
  for (const dir of [-1, 1]) {
    const body = duel(0, dir * 27);
    grapple(body);
    for (const dx of [67, 101, 132, 147]) {
      enemy(0, p.x + dir * dx, p.y);
      dizzy(enemies.at(-1), 100);
    }
    throwEnemy(dir, 0);
    advance(55);
    assert.deepEqual(
      enemies.slice(1).map(e => e.max - e.hp),
      [26, 18, 12, 0]
    );
    assert.equal(body.domino.size, 3);
    assert(!body.thrown);
    assert(fx.some(f => f.text === 'DOMINO!') && fx.some(f => f.text === tr('KRĘGLE!')));
    assert.equal(score, 642);
  }
  {
    const e = duel(4);
    level = 3;
    p.x = 80;
    p.dir = -1;
    e.x = 51;
    grapple(e);
    tap('hit', -1);
    settle();
    assert(e.bounced && e.v > 0 && e.t > 0);
    const hp = e.hp;
    tap('hit');
    settle();
    assert.equal(e.hp, hp - 5);
    tap('hit');
    settle();
    assert.equal(e.hp, hp - 8);
    assert.equal(e.airHits, 2);
    tap('hit');
    settle();
    assert.equal(e.hp, hp - 8);
    const open = duel();
    open.x = 406;
    hitEnemy(open, 1, 1, 1);
    ai(open);
    assert.equal(open.x, 407);
    assert(!open.bounced);
    const pole = duel();
    level = 1;
    pole.x = tramPlan[0].poles[0] - 7;
    hitEnemy(pole, 1, 1, 2);
    ai(pole);
    assert(pole.bounced && pole.v < 0);
    const carBody = duel();
    item(FIAT, carBody.x + 85, carBody.y);
    hitEnemy(carBody, 1, 1, 2);
    ai(carBody);
    ai(carBody);
    assert(carBody.bounced && carBody.v < 0);
    assert.equal(objects[0].hp, 3);
    assert(pickupThreat());
    item(4, p.x, p.y);
    startHit({ x: 0, y: 0, dir: 1 });
    assert(!p.bat);
    const airborne = duel(2);
    attack('heavy', 31, 8);
    advance(8);
    assert(airborne.launched);
    buffer('jump');
    advance(stun + 1);
    tap('hit');
    advance(2);
    assert.equal(airborne.airHits, 1);
  }
  {
    const e = duel();
    Object.assign(e, { state: 'swing', t: 14, dir: -1 });
    const warning = [];
    for (let i = 14; i > 0; i--) {
      if (secondSwing(e)) warning.push(e.t);
      ai(e);
    }
    assert.deepEqual(warning, [10, 9, 8, 7, 6, 5]);
    assert(!breaksBlock(e) && breaksBlock({ type: 5 }));
    for (const [hits, hp, hurtCount, delay] of [
      [0, 100, 0, 74],
      [8, 100, 0, 50],
      [0, 70, 2, 96],
      [0, 20, 1, 112],
    ]) {
      duel();
      world.second = true;
      world.plan = [[1, 0, 'right', 218]];
      world.lastEntry = 0;
      p.hp = hp;
      world.hits = hits;
      if (hurtCount) world.lastHurt = 14;
      if (hurtCount === 2) world.previousHurt = 0;
      tick = delay - 1;
      directFight();
      assert(!world.entry);
      tick++;
      directFight();
      assert.equal(world.entry.t, 44);
      for (let i = 0; i < 44; i++) directFight();
      assert.equal(enemies.length, 2);
    }
    duel();
    world.plan = [[0, 0, 'right', 212]];
    world.second = true;
    world.lastEntry = tick;
    hitEnemy(enemies[0], 500, 1);
    assert(!world.triumph);
    directFight();
    assert(world.entry);
  }
  console.log('OK: hitstop, style, domino, wall follow-ups, warnings, reinforcement tempo and victory');
  for (const [index, count] of [4, 3, 5, 3, 6].entries()) {
    const e = duel(index);
    for (let i = 0; i < count; i++) {
      const hp = e.hp;
      tap('hit');
      assert.equal(p.combo, i);
      settle();
      assert(e.hp < hp);
      assert.equal(!!p.chain, i < count - 1);
    }
    assert.equal(e.state, 'fly');
    const back = duel(index, -38);
    axis.x = -1;
    advance(3);
    tap('hit', -1);
    assert.equal(p.act, 'back');
    settle();
    assert(back.hp < 300);
    const dash = duel(index, 95);
    tap('jump', 1, 1);
    settle();
    assert(dash.hp < 300);
    duel(index, -60);
    p.dir = -1;
    tap('jump', -1, 1);
    assert.equal(p.act, 'dash');
    advance(3);
    tap('jump');
    advance(5);
    assert(p.vz > 0);
    tap('hit');
    assert.equal(p.act, 'air');
    const low = duel(index, 5);
    low.state = 'down';
    low.t = 65;
    tap('hit', 0, 1);
    settle();
    assert(low.hp < 300);
    assert.equal(low.state, 'down');
    p.x = low.x;
    const hp = low.hp;
    tap('hit');
    settle();
    tap('hit');
    settle();
    assert.equal(low.hp, hp - 2 * p.hero.jab);
    tap('hit', 0, -1);
    assert.equal(p.holding, low);
    tap('hit');
    advance(14);
    assert.equal(p.holding, low);
    tap('hit', -1);
    advance(10);
    assert(low.thrown && low.v < 0);
    const star = duel(index);
    p.noise = 4;
    tap('star');
    settle();
    assert.equal(p.noise, 0);
    assert(star.hp < 300);
  }
  let foe = duel(0, 170);
  tap('hit');
  settle();
  assert.equal(p.chain, 0);
  foe.x = p.x + 40;
  tap('hit');
  assert.equal(p.combo, 0);
  settle();
  foe.x = p.x + 160;
  tap('hit');
  settle();
  assert.equal(p.chain, 0);
  foe = duel(0, 45, 4);
  foe.state = 'walk';
  tap('hit');
  settle();
  assert.equal(p.chain, 0);
  duel();
  held.hit = true;
  tap('hit');
  advance(32);
  assert.equal(p.combo, 0);
  held.hit = false;
  advance(1);
  assert.equal(p.act, 'heavy');
  duel();
  tap('jump', -1, 1);
  assert.equal(p.act, 'dash');
  assert.equal(p.dir, -1);
  tap('jump');
  assert(p.vz > 0);
  advance(7);
  tap('hit', 0, 1);
  assert.equal(p.airMove, 'dive');
  assert(p.vz < 0);
  foe = duel(0, -40);
  tap('jump');
  advance(7);
  tap('hit', -1);
  advance(3);
  assert(foe.hp < 300);
  foe = duel(3, 30);
  axis.x = 1;
  advance(6);
  assert(p.holding && p.x > 205);
  tap('hit', 0, -1);
  advance(10);
  assert(foe.thrown);
  assert.equal(foe.hp, 250);
  for (const y of [0, -1]) {
    foe = duel(3, 45);
    axis.x = 1;
    buffer('jump');
    advance(12);
    assert(p.airGrab && p.holding === foe);
    tap('hit', 0, y);
    advance(5);
    assert(foe.thrown);
    assert.equal(foe.hp, y ? 238 : 244);
  }
  for (let stage = 0; stage < 5; stage++) {
    for (const [x, y, dx, dy] of [
      [25, 205, -1, 0],
      [396, 205, 1, 0],
      [175, 181, 0, -1],
      [175, 233, 0, 1],
      [396, 181, 1, -1],
    ]) {
      duel(0, 120);
      level = stage;
      p.x = x;
      p.y = y;
      p.dir = dx || 1;
      tap('jump', dx, dy);
      advance(15);
      const dir = p.dir;
      tap('jump');
      assert(
        p.rebound && !p.act && p.vz > 4 && p.dir === -dir,
        JSON.stringify([stage, x, y, p.x, p.y, p.dir, p.vz, p.act])
      );
      if (dx) assert((p.x - x) * dx < 0);
      if (dy) assert((p.y - y) * dy < 0);
      const speed = p.vz;
      tap('jump');
      assert(p.vz < speed);
      tap('hit');
      assert.equal(p.act, 'air');
    }
  }
  duel(0, 120);
  p.x = 25;
  tap('jump', 1);
  advance(5);
  tap('jump');
  assert(!p.rebound);
  duel(0, 120);
  tap('jump', 1);
  advance(5);
  tap('jump');
  advance(8);
  assert(!p.rebound);
  duel(0, 120);
  p.x = 375;
  axis.x = 1;
  buffer('jump');
  advance(2);
  buffer('jump');
  advance(6);
  assert(p.rebound && p.x < 380);
  axis.x = 0;
  advance(55);
  assert(!p.z);
  duel(0, 120);
  left = cam = W;
  p.x = W + 25;
  tap('jump', -1);
  tap('jump');
  assert(p.rebound && p.dir === 1);
  console.log('OK: hit confirms, combos, dash, jumps, walls, knockdowns, grapples and specials');
  // Input regressions. Use the same press, hold and release path as the pad.
  for (const d of [-1, 1]) {
    duel(0, d * 110);
    p.dir = -d;
    tap('jump', d, 1);
    assert.equal(p.dir, d);
    assert.equal(p.act, 'dash');
    for (const delay of [0, 5, 10, 15]) {
      duel(0, d * 100);
      p.dir = -d;
      axis.x = d;
      advance(delay);
      tap('hit', d);
      assert.equal(p.act, 'back');
      assert.equal(p.dir, d);
    }
    for (const distance of [25, 75, 95, 115, 130, 139]) {
      const e = duel(4, d * distance);
      tap('jump', d, 1);
      settle();
      assert.equal(e.hp, 273, 'two contacts at ' + d * distance);
      assert.equal(world.hits, 2);
    }
    duel(0, d * 38);
    tap('dodge', d);
    advance(10);
    hurt(d, 7);
    assert.equal(p.counter, counterTime);
    item(13, p.x, p.y);
    tap('hit', d);
    settle();
    assert.equal(p.counter, 0);
    assert.equal(p.dir, -d);
  }
  for (const [x, y, dx, dy] of [
    [30, 214, 0, -1],
    [85, 205, 0, -1],
    [119, 181, -1, 0],
  ]) {
    duel(0, 120);
    p.x = x;
    p.y = y;
    axis = { x: dx, y: dy };
    buffer('jump');
    advance(12);
    buffer('jump');
    advance(5);
    assert(p.rebound && (dx ? p.x > x : p.y > y));
  }
  for (const wait of [0, 10, 23]) {
    const e = duel(2, 95);
    held.hit = true;
    buffer('hit');
    advance(37);
    held.hit = false;
    advance(9);
    assert(e.launched);
    advance(wait);
    tap('hit');
    advance(12);
    assert.equal(e.airHits, 1);
    assert(p.z > 0);
  }
  for (const y of [0, -1]) {
    const e = duel(3, 38);
    e.y -= 17;
    axis.y = y;
    buffer('jump');
    advance(25);
    assert.equal(e.hp, y ? 238 : 244);
    assert(!p.holding);
  }
  {
    const e = duel(2, 33);
    for (let i = 0; i < 3; i++) {
      tap('hit');
      settle();
      advance(7);
    }
    assert(p.fury && e.hp < 270);
    duel(1, 100);
    tap('hit');
    advance(5);
    hurt(-1, 8);
    assert.equal(p.hp, p.hero.hp);
    assert(p.blockFx);
    duel(1, 100);
    held.hit = true;
    buffer('hit');
    advance(3);
    hurt(1, 8);
    assert.equal(p.hp, p.hero.hp - 8);
    duel(1, 100);
    held.hit = true;
    buffer('hit');
    advance(3);
    hurt(-1, 8, true);
    assert.equal(p.hp, p.hero.hp - 8);
  }
  for (let hero = 0; hero < band.length; hero++) {
    const firstHit = Math.ceil(band[hero].duration[0] * 0.29) + 1;
    for (const hold of [0, 1, 5, 10, 11]) {
      for (const scene of ['clear', 'board', 'brake']) {
        const e = duel(hero);
        if (scene === 'board') item(4, p.x, p.y);
        if (scene === 'brake') {
          level = 1;
          world.brake = 42;
        }
        buffer('hit');
        for (let i = 1; i <= 11; i++) {
          held.hit = i <= hold;
          advance(1);
          if (i === 1) assert(p.basic);
          assert.equal(e.hp, 300 - (i < firstHit ? 0 : p.hero.damage[0]), [hero, scene, hold, i].join('/'));
          assert.equal(!!p.bat, scene === 'board' && hold === 11 && i === 11);
        }
        if (scene === 'brake' && hold) assert(world.braced);
      }
    }
  }
  {
    const e = duel();
    item(4, p.x, p.y);
    held.hit = true;
    tap('hit');
    advance(4);
    assert(stun && p.pickupPress);
    buffer('hit');
    advance(12);
    assert(!p.bat && p.combo === 1);
    assert.equal(e.hp, 290);
    duel();
    item(4, p.x, p.y);
    held.hit = true;
    tap('hit');
    hurt(1, 8);
    advance(15);
    assert(!p.bat && !p.pickupPress);
  }
  for (const hold of [1, 4, 10, 26]) {
    const e = duel();
    p.weapon = 'board';
    p.bat = 2;
    held.hit = true;
    tap('hit');
    advance(hold - 1);
    assert.equal(p.weaponPress.time, hold);
    assert.equal(p.bat, 2);
    held.hit = false;
    advance(1);
    assert.equal(p.t - p.strike, Math.max(1, 5 - hold));
    advance(p.t - p.strike);
    assert.equal(e.hp, 300 - weapons.board.damage);
    assert.equal(p.bat, 1);
  }
  for (const hold of [pickupTicks - 1, pickupTicks, chargeTicks - 1, chargeTicks]) {
    duel();
    p.weapon = 'board';
    p.bat = 2;
    p.hp -= 20;
    item(20, p.x, p.y);
    const soup = objects.at(-1);
    held.hit = true;
    tap('hit');
    advance(hold - 1);
    assert(canReleasePickup(p.weaponPress, objectTarget()));
    assert.equal(weaponPickupTime(), pickupTicks);
    held.hit = false;
    advance(1);
    const thrown = hold === chargeTicks;
    const pickedUp = hold >= pickupTicks && !thrown;
    assert.equal(!soup.hp, pickedUp);
    assert.equal(
      world.bolts.some(b => b.weapon === 'board'),
      thrown
    );
  }
  console.log('OK: same first contact on clear ground, pickups and braking, immediate weapon wind-up');
  for (const wait of [0, 8, 18, 34]) {
    duel(0, 120);
    level = 1;
    p.x = 180;
    world.brake = 55;
    advance(1 + wait);
    buffer('jump');
    advance(54 - wait);
    assert.equal(p.x, 180);
  }
  for (const wait of [0, 8, 16, 24]) {
    duel(0, 37);
    level = 1;
    p.y = enemies[0].y = 218;
    world.brake = 2;
    advance(2);
    for (let n = 0; n < 100 && world.spud.x < p.x - 34; n++) advance(1);
    advance(wait);
    tap('hit');
    assert.equal(p.weapon, 'potato');
  }
  for (const dir of [-1, 0, 1]) {
    duel(0, 39);
    p.bat = 3;
    p.weapon = 'pipe';
    p.hp -= 10;
    item(5, p.x, p.y);
    held.hit = true;
    tap('hit', dir);
    advance(30);
    held.hit = false;
    advance(1);
    assert.equal(p.hp, 90);
    assert.equal(p.bat, 0);
    assert(world.bolts[0].friend);
  }
  duel(0, 120);
  held.hit = true;
  buffer('hit');
  advance(34);
  setMode('paused');
  setMode('play');
  advance(1);
  assert(!p.act && !p.finish);
  duel(0, 120);
  level = 3;
  world.line = p.y;
  world.steam = 50;
  tap('jump');
  assert.equal(p.hp, p.hero.hp);
  launch({ level: 0, wave: 0, score: 0, noise: 1 });
  enemies = [];
  objects = [];
  p.x = 130;
  p.y = 194;
  p.dir = 1;
  p.act = 'straight';
  p.basic = true;
  swing();
  assert.equal(world.vanDamage, undefined);
  p.dir = -1;
  for (let hit = 1; hit <= vanDamageLimit + 1; hit++) {
    tick += 20;
    swing();
    assert.equal(world.vanDamage, Math.min(hit, vanDamageLimit));
    if (hit === 3) assert(fx.some(f => f.kind === 'glass'));
  }
  assert.equal(score, 0);
  assert.equal(vanEdge(80), 205.75);
  launch({ level: 4, wave: 0, score: 0, noise: 1 });
  enemies = [];
  p.x = left + 225;
  p.y = 201;
  world.crate = cargoImpact + 2;
  assert(cargoBottom(cargoWarning) > 0 && cargoBottom(cargoRelease) <= 12);
  assert(cargoBottom(cargoRelease - 10) > cargoBottom(cargoRelease));
  assert.equal(cargoBottom(cargoImpact), 208);
  hazards();
  assert.equal(p.hp, p.hero.hp);
  hazards();
  assert.equal(p.hp, p.hero.hp - 11);
  console.log(
    'OK: arcade inputs, both directions, late contacts, assists, van, tram, steam, item priority and pause'
  );
  for (const type of [2, 7, 8, 9, 10]) {
    const e = duel(0, 35, type);
    dizzy(e, 6);
    tap('hit');
    advance(4);
    assert.equal(e.hp, 290);
    assert.equal(e.state, 'dizzy');
    assert.equal(e.t, 1);
    advance(stun + 1);
    assert.equal(e.state, 'walk');
    if (type === 7 || type === 9) {
      const x = e.x;
      advance(8);
      assert(e.x > x + 15);
    }
  }
  {
    const key = duel(0, 35, 2);
    Object.assign(key, { state: 'walk', cd: 20 });
    tap('hit');
    advance(4);
    assert(key.t < 10 && key.v > 1);
    const recoil = [];
    for (const kind of ['strong', 'finish', 'heavy']) {
      const e = duel();
      hitEnemy(e, 20, 1, 1, kind);
      recoil.push([e.v, fx.find(f => f.kind === 'hit').size]);
    }
    for (const i of [0, 1]) assert(recoil[0][i] < recoil[1][i] && recoil[1][i] < recoil[2][i]);
  }
  console.log('OK: distinct impacts, boss recovery and spacing');
  // Lock the aim, then cross behind, dodge, jump, change lanes or obstruct the chain.
  for (const d of [-1, 1])
    for (const action of ['hit', 'behind', 'far', 'lane', 'jump', 'dodge', 'cart', 'cancel']) {
      const hook = duel(0, -d * 112, 5);
      hook.x = d === 1 ? 101 : 331;
      hook.y = p.y;
      hook.dir = d;
      p.x = hook.x + d * 176;
      telegraph(hook, 'hook', 2);
      advancedAI(hook);
      advancedAI(hook);
      assert.equal(hook.state, 'cast');
      assert.equal(p.hp, p.hero.hp);
      if (action === 'behind') p.x = hook.x - d * 25;
      if (action === 'far') p.x = hook.x + d * (hookRange + 1);
      if (action === 'lane') p.y += hookDepth;
      if (action === 'jump') p.z = 20;
      if (action === 'dodge') p.inv = 30;
      if (action === 'cart') item(12, hook.x + d * 95, p.y);
      if (action === 'cancel') hitEnemy(hook, 1, d);
      for (let j = 0; j < 20 && hook.state === 'cast'; j++) advancedAI(hook);
      assert.equal(p.hp, p.hero.hp - (action === 'hit' ? 13 : 0), action);
      if (action === 'cart') assert.equal(objects[0].v, -d * 7);
      if (action === 'hit') {
        assert.equal(hook.tip, p.x);
        for (let j = 0; j < 12; j++) advancedAI(hook);
        assert.equal(p.x, hook.x + d * 35);
      }
    }
  for (const type of [0, 1, 2, 4]) {
    for (const outside of [false, true]) {
      const e = duel(0, 40, type);
      e.state = 'swing';
      e.t = 14;
      p.x = e.x - meleeReach(e) + (outside ? 0 : 1);
      ai(e, 0);
      assert.equal(p.hp === p.hero.hp, outside);
    }
  }
  for (const dy of [0, 14]) {
    const e = duel(0, 133, 3);
    telegraph(e, 'can', 1);
    advancedAI(e);
    const bolt = world.bolts[0];
    item(17, bolt.x, bolt.y + dy);
    objects[0].up = true;
    projectiles();
    assert.equal(!!bolt.friend, !dy);
  }
  const king = duel(0, 180, 8);
  Object.assign(king, { state: 'dive', alt: 0, dir: 1, x: 405, t: 1, again: true });
  advancedAI(king);
  assert.equal(king.state, 'aim');
  assert.equal(king.dir, -1);
  assert.equal(king.ty, p.y);
  assert(king.returning);
  {
    const dj = duel(0, 125, 10);
    dj.state = 'walk';
    dj.cd = 12;
    item(28, 154, p.y);
    item(28, 378, p.y);
    assert(!hitEnemy(dj, 30, 1));
    tap('hit');
    settle();
    assert.equal(speakers().length, 1);
    assert(dj.x < 325);
    advance(100);
    assert(['warn', 'rush'].includes(dj.state));
    breakSpeaker(speakers()[0]);
    assert(dj.state === 'dizzy' && dj.hp === 150 && !world.tapes.length);
    assert(hitEnemy(dj, 30, 1) && dj.hp === 120);
    copyMove(dj);
    const origin = p.x;
    p.x += 72;
    for (let i = 0; i < 34; i++) imitators();
    assert.equal(world.tapes[0].x, origin);
    assert.equal(world.tapes[1].x, p.x);
  }
  const hammer = duel(0, 130, 9);
  hammer.hp = 80;
  telegraph(hammer, 'hammer', 1);
  const lanesAtAim = hammerLanes(hammer);
  advancedAI(hammer);
  assert.deepEqual(
    world.bolts.map(b => b.y),
    lanesAtAim
  );
  for (let i = 0; i < 70; i++) projectiles();
  assert(world.bolts.every(b => b.back && b.v > 0));
  for (const dir of [-1, 1]) {
    for (const split of [false, true]) {
      for (const offset of [-13, -1, 1, 43, 45]) {
        const welder = duel(0, -dir * 60, 9);
        if (split) welder.hp = 80;
        telegraph(welder, 'hammer', 1);
        p.x = welder.x + dir * offset;
        p.y = hammerLanes(welder).at(-1);
        advancedAI(welder);
        assert.equal(p.hero.hp - p.hp, offset > 0 && offset < 44 ? 12 : 0);
      }
    }
  }
  for (const act of ['heavy', 'air', 'punch']) {
    duel();
    p.x = 200;
    const m = { x: p.x, y: p.y, t: 1, act };
    m.x += echoWidth(m);
    enemy(10, 350, 195);
    world.tapes = [m];
    imitators();
    assert.equal(p.hp, p.hero.hp);
    m.x--;
    m.t = 1;
    imitators();
    assert(p.hp < p.hero.hp);
  }
  console.log('OK: melee endpoints, moving hook, carts, cans, return dive, split wave and DJ echo');
  {
    const key = duel(0, 130, 2);
    Object.assign(key, { state: 'walk', cd: 0, hp: 140 });
    ai(key);
    assert(key.feint);
    p.y = lanes[1];
    while (key.t > 14) {
      const y = key.y;
      ai(key);
      assert(abs(key.y - y) <= 2.5);
    }
    assert.equal(key.y, lanes[1]);
    p.y = lanes[0];
    ai(key);
    assert.equal(key.y, lanes[1]);
    const close = duel(0, 45, 2);
    Object.assign(close, { state: 'walk', cd: 0, turn: 1, hp: 140 });
    p.inv = 150;
    advance(44);
    assert(close.secondKey && close.state === 'warn');
    advance(38);
    assert.equal(close.state, 'dizzy');
  }
  for (const dir of [-1, 1]) {
    const inspector = duel(0, -dir * 100, 7);
    inspector.hp = 105;
    p.x = 236;
    telegraph(inspector, 'jaw', jawLock + 1);
    advancedAI(inspector);
    const targets = jawTargets(inspector);
    assert.equal(targets[0].x, p.x - dir * 26);
    p.x = 42;
    for (let i = 0; i < jawLock; i++) {
      advancedAI(inspector);
      if (inspector.t === jawGap) assert.equal(fx.find(f => f.name === 'jaws').x, targets[0].x);
    }
    assert.deepEqual(
      fx.filter(f => f.name === 'jaws').map(f => f.x),
      targets.map(m => m.x)
    );
    assert.equal(inspector.state, 'release');
  }
  {
    const gull = duel(0, 150, 8);
    Object.assign(gull, { state: 'dive', alt: 54, t: 67 });
    item(17, gull.x, gull.y);
    for (let i = 1; i < kingDiveTicks; i++) {
      advancedAI(gull);
      assert.equal(gull.alt, kingAltitude(i, gull.y));
    }
    assert.equal(gull.state, 'dive');
    item(17, gull.x - 12, gull.y);
    advancedAI(gull);
    assert.equal(gull.state, 'dizzy');
    gull.y = p.y = lanes[0];
    telegraph(gull, 'bird', 38);
    while (gull.state === 'aim') {
      advancedAI(gull);
      assert(gull.y - gull.alt >= kingCeiling);
    }
    assert(gull.alt > 35);
    for (let i = 1; i <= kingDiveTicks; i++) {
      advancedAI(gull);
      assert.equal(gull.alt, kingAltitude(i, gull.y));
    }
    assert(objects[0].hp && !objects[1].hp);
  }
  {
    const welder = duel(0, 130, 9);
    telegraph(welder, 'hammer', 1);
    advancedAI(welder);
    const wave = world.bolts[0];
    advance(stun + 6);
    tap('hit', 0, 1);
    advance(5);
    assert(wave.friend && wave.v > 0);
    advance(20);
    assert.equal(p.hp, p.hero.hp);
    assert.equal(welder.hp, 274);
    assert(welder.state === 'dizzy' && !world.bolts.length);
  }
  {
    const dj = duel(2, 145, 10);
    tap('hit');
    settle();
    tap('hit', 0, 1);
    settle();
    copyMove(dj);
    assert.deepEqual(
      world.tapes.map(m => m.act),
      ['kick', 'low']
    );
    assert.equal(world.tapes[0].combo, 0);
    assert.equal(world.tapes[1].combo, null);
  }
  console.log('OK: boss feint, backhand, jaw order, dive altitude, reflected wave and sampled strikes');
  for (let stage = 0; stage < 5; stage++) {
    launch({ level: stage, wave: 2, headliner: true, score: 0, noise: 2 });
    advance(112);
    const e = enemies[0];
    if (stage === 4) for (const o of speakers()) breakSpeaker(o);
    dizzy(e, 90);
    if (stage === 2) e.alt = 54;
    assert(hitEnemy(e, 1000, 1, 3));
    assert.equal(e.state, 'fall');
    assert.equal(enemyLift(e), stage === 2 ? 54 : 0);
    assert.equal(playSpeed(), fallSpeed);
    advance(stun);
    assert.equal(e.t, fallStart);
    advance(1);
    assert.equal(e.t, fallStart - 1);
    p.inv = 0;
    hurt(1, p.hp, true);
    assert.equal(p.hp, p.hero.hp);
    advance(fallStart - fallLanding - 2);
    assert(!cleared && e.state === 'fall' && enemyLift(e) > 0);
    advance(1);
    assert.equal(e.landed, tick);
    assert.equal(e.state, 'ko');
    assert(e.x >= left + 62 && e.x <= left + W - 62 && fx.some(f => f.name === 'dust'));
    advance(fallLanding - 14);
    assert.equal(playSpeed(), 1);
    advance(14);
    assert(cleared && !world.bossFall && !enemies.length);
    if (stage === 0) assert(objects.some(o => o.id === 11));
    if (stage === 1) assert(objects.some(o => o.id === 16));
    if (stage === 4) assert(!world.demo && objects.some(o => o.id === 29));
  }
  {
    const dj = duel(3, 32, 10);
    dj.hp = 1;
    grapple(dj, true);
    p.z = 37;
    throwEnemy(1, 0);
    advance(5);
    assert.equal(dj.state, 'fall');
    assert.equal(dj.t, fallStart);
    assert(dj.fallHeight > p.z);
    advance(stun + fallStart - fallLanding);
    assert.equal(dj.state, 'ko');
  }
  console.log('OK: five final falls, airborne DJ throw, landing and rewards');
  const enter = (level, wave = 0) => launch({ level, wave, score: 740, noise: 3 });
  const prop = id => objects.find(o => o.id === id);
  for (const [stage, id, panel] of [
    [2, FRYGA, 2],
    [4, JARZYNA, 1],
    [4, LETTER, 2],
  ]) {
    selected = 0;
    enter(stage);
    enemies = [];
    startWalk('path', 2);
    const pieces = objects.filter(o => o.id === id);
    assert.equal(pieces.length, id === LETTER ? 8 : 1);
    const before = score;
    for (const [i, o] of pieces.entries()) {
      assert.equal(Math.floor(o.x / W), panel);
      if (id === LETTER) assert.equal(o.order, i);
      p.x = o.x - 42;
      p.y = o.y;
      for (let hit = 0; hit < durability[id]; hit++) {
        p.act = null;
        startHit({ x: 1, y: 0, dir: 1 });
        assert(p.basic);
        swing();
        assert.equal(o.hp, durability[id] - hit - 1);
      }
      assert(!solidProp(o));
      assert.equal(world.wrecks.at(-1).order, o.order);
      assert.equal(score, before + 50 * (i + 1));
    }
    launch({ level: stage, wave: 0, second: true, score: 0, noise: 1 });
    assert.equal(objects.filter(o => o.id === id).length, panel === 2 ? pieces.length : 0);
  }
  console.log('OK: Fryga, Jarzyna and all eight independent letters, damage, score and checkpoints');
  for (const id of Object.keys(durability).map(Number)) {
    enter(0);
    objects = [];
    item(id, 200, 200);
    const o = prop(id);
    hitProps(o, 3, 1);
    assert(o.hp > 0 && o.hp < durability[id], 'damage stage ' + id);
    hitProps(o, 3, 1);
    assert.equal(o.hp, 0);
    assert.equal(world.wrecks.length, 1);
    const points = score;
    smashProp(o, 3, 1);
    assert.equal(score, points);
    assert.equal(world.wrecks.length, 1);
  }
  launch({ level: 0, wave: 2, headliner: true, score: 740, noise: 3 });
  assert(!prop(36), 'No gate on the station kiosk');
  for (const [stage, room, dir] of [
    [0, 2, 1],
    [4, 0, -1],
  ]) {
    if (room === 2) {
      launch({ level: stage, wave: room, headliner: true, score: 740, noise: 3 });
      advance(112);
    } else enter(stage, room);
    const car = prop(FIAT);
    objects = [car];
    enemies = [];
    world.plan = [];
    world.headliner = null;
    p.dir = dir;
    p.y = car.y;
    p.x = car.x - dir * 65;
    resolveScenery(p, p.x - dir, p.y);
    assert.equal((car.x - p.x) * dir, 66);
    for (let hp = 5; hp >= 0; hp--) {
      tap('hit');
      settle();
      assert.equal(car.hp, hp);
    }
    assert(!prop(FIAT));
    assert.equal(world.wrecks[0].id, FIAT);
    axis.x = dir;
    advance(75);
    assert((p.x - car.x) * dir > 0);
  }
  console.log('OK: damaged props, Fiat collisions, both bumpers and passable wrecks');
  enter(0);
  p.x = 123;
  p.y = 185;
  for (let n = 0; n < 3; n++) tap('hit');
  assert.equal(world.buttons, 3);
  const gate = prop(36);
  p.x = gate.x;
  p.y = gate.y;
  enemies = [];
  objects = [gate];
  for (const x of [130, 220, 350]) {
    enemy(0, x, 192);
    dizzy(enemies.at(-1), 200);
  }
  const hp = p.hp;
  tap('hit');
  assert(!prop(36));
  assert.equal(enemies[0].hp, 14);
  assert.equal(enemies[1].hp, 14);
  assert.equal(enemies[2].hp, 46);
  assert.equal(enemies[0].state, 'dizzy');
  useObject(gate, 1, true);
  advance(64);
  assert.equal(p.hp, hp);
  assert.equal(enemies[0].hp, 14);
  assert(!prop(36));
  duel();
  item(4, p.x + 35, p.y);
  tap('hit');
  assert.equal(p.act, 'punch');
  assert(!p.bat);
  settle();
  assert.equal(world.boxes.length, 0);
  duel();
  item(4, p.x, p.y);
  tap('hit');
  assert.equal(p.act, 'punch');
  settle();
  tap('hit');
  assert.equal(p.combo, 1);
  assert(!p.bat);
  duel();
  item(4, p.x, p.y);
  held.hit = true;
  tap('hit');
  advance(9);
  assert(!p.bat);
  advance(1);
  assert.equal(p.bat, 2);
  held.hit = false;
  advance(1);
  const chargeThrow = dir => {
    held.hit = true;
    tap('hit', dir);
    advance(26);
    assert.equal(p.weaponPress.time, 27);
    assert(p.bat);
    assert(!p.act);
    held.hit = false;
    advance(1);
  };
  chargeThrow(1);
  assert(!p.bat);
  assert(world.bolts.some(b => b.friend && b.v > 0));
  duel();
  item(6, p.x, p.y);
  tap('hit');
  assert.equal(p.act, 'punch');
  duel();
  book.hitboxes = true;
  tap('hit');
  advance(4);
  assert(world.boxes.some(b => b.kind === 'player' && b.x + b.halfWidth === p.x + p.hero.reach));
  book.hitboxes = false;
  settle();
  assert(!world.boxes.length);
  duel(0, 65);
  item(4, p.x, p.y, 'bottle');
  held.hit = true;
  tap('hit');
  advance(30);
  assert.equal(p.bat, 1);
  held.hit = false;
  advance(1);
  assert(!p.act);
  held.hit = true;
  tap('hit', 1, -1);
  advance(25);
  held.hit = false;
  advance(1);
  assert.equal(p.act, 'bat');
  assert.equal(world.bolts.length, 0);
  advance(8);
  assert(!p.bat);
  duel(0, 120);
  item(4, p.x, p.y, 'bottle');
  tap('hit');
  chargeThrow(0);
  assert.equal(world.bolts[0].weapon, 'bottle');
  duel(0, 120);
  item(4, p.x, p.y, 'bottle');
  tap('hit');
  held.hit = true;
  tap('hit');
  advance(29);
  setMode('paused');
  setMode('play');
  advance(1);
  assert.equal(p.bat, 1);
  assert(!p.act);
  assert(!world.bolts.length);
  enter(3);
  const valve = prop(22);
  assert.equal(objectAction(valve), tr('PARA NA TYLNY PAS'));
  useObject(valve, 1, true);
  assert.equal(world.line, 185);
  assert.equal(world.steamValve, valve.x);
  assert(world.steam);
  assert.equal(objectAction(valve), tr('PARA NA PRZEDNI PAS'));
  useObject(valve, 1, true);
  assert.equal(world.line, 215);
  const pipes = objects.filter(o => o.id === 23);
  useObject(pipes[0], 1);
  assert.equal(world.pipes, 1);
  useObject(pipes[0], 1);
  assert(world.note);
  assert.equal(objects.filter(o => o.weapon === 'pipe').length, 1);
  useObject(pipes[1], 1);
  useObject(pipes[2], 1);
  assert.equal(world.pipes, 3);
  const cutoff = { id: SWITCH, hp: 1, x: left + 10, y: 185 };
  assert.equal(objectAction(cutoff), tr('ODETNIJ PARĘ'));
  useSwitch(cutoff);
  assert(world.ventOff);
  assert.equal(world.steamValve, null);
  useObject(valve, 1, true);
  assert.equal(world.steam, 0);
  enter(2);
  objects = [];
  enemies = [];
  p.x = left + 27;
  for (const x of [140, 276]) breakExtra({ id: 17, x: left + x, y: 219 }, 1);
  assert.equal(world.awnings.length, 2);
  for (let t = awningWarning; t > awningImpact + 1; t--) hazards();
  assert(!objects.some(o => o.id === 20));
  hazards();
  const cups = objects.filter(o => o.id === 20);
  assert.equal(cups.length, 2);
  for (const soup of cups) {
    assert(abs(soup.x - soup.spillFrom) > awningSize[0]);
    assert.equal(soup.ready, tick + awningImpact);
  }
  duel(0, 120);
  for (const id of [4, 5, 6, 16, 20, 21, RECORD]) {
    duel();
    p.hp = 30;
    item(id, p.x + 30, p.y + 21);
    const pickup = objects.at(-1);
    assert.equal(objectTarget(), pickup);
    pickup.x++;
    assert.equal(objectTarget(), undefined);
  }
  duel(0, 120);
  item(20, p.x, p.y);
  assert.equal(objectAction(objectTarget()), tr('BARSZCZ') + ' / ' + tr('HAŁAS +1'));
  tap('hit');
  assert.equal(p.noise, 2);
  assert(fx.some(f => f.text === tr('HAŁAS +1')));
  const scarf = duel(0, 100, 1);
  scarf.state = 'rush';
  scarf.dir = -1;
  scarf.t = 20;
  item(5, scarf.x, scarf.y);
  advance(1);
  assert.equal(scarf.state, 'dizzy');
  assert.equal(scarf.slippedAt, tick);
  assert.equal(scarf.t, 60);
  advance(60);
  assert.notEqual(scarf.state, 'dizzy');
  console.log('OK: contextual attack, weapon throw, one-shot gate and hitboxes');
  duel();
  p.hp = 30;
  item(6, p.x, p.y);
  held.hit = true;
  tap('hit');
  advance(3);
  held.hit = false;
  advance(1);
  assert.equal(p.act, 'punch');
  assert.equal(p.hp, 30);
  duel(0, 120);
  item(4, p.x, p.y);
  tap('hit', 0, 1);
  assert.equal(p.act, 'low');
  assert(!p.bat);
  duel();
  item(4, p.x, p.y);
  held.hit = true;
  tap('hit');
  tap('dodge');
  advance(20);
  assert(!p.bat);
  duel();
  item(4, p.x, p.y);
  held.hit = true;
  tap('hit');
  advance(7);
  setMode('paused');
  setMode('play');
  advance(10);
  assert(!p.bat && !p.act);
  // Exercise real placements, including the offset of later rooms.
  for (const [stage, room, kind] of [
    [0, 0, 'gutter'],
    [0, 0, 'stone'],
    [2, 0, 'tree'],
    [3, 1, 'wrench'],
    [4, 0, 'fish'],
    [4, 0, 'buoy'],
    [4, 1, 'cymbal'],
  ]) {
    enter(stage, room);
    const o = objects.find(o => o.weapon === kind),
      w = weapons[kind];
    p.x = o.x;
    p.y = o.y;
    enemies = [];
    const dir = p.x - left > 216 ? -1 : 1;
    enemy(0, p.x + dir * 80, p.y);
    dizzy(enemies[0], 160);
    assert.equal(objectTarget(), o);
    tap('hit');
    assert.equal(p.weapon, kind);
    assert.equal(p.bat, w.uses);
    assert.equal(world.remnants.includes(o), !!o.fixed);
    // Keep the second target clear of the first opponent's knockback.
    if (kind === 'cymbal') {
      enemy(0, p.x + dir * 150, p.y - 23);
      dizzy(enemies[1], 160);
    }
    // Holding takes priority over a nearby interaction.
    item(13, p.x, p.y);
    chargeThrow(dir);
    assert(!p.bat);
    assert.equal(world.bolts[0].weapon, kind);
    advance(40);
    for (const e of enemies) assert.equal(e.hp, e.max - w.damage, kind);
    const loose = objects.find(a => a.weapon === kind);
    if (w.uses === 1) assert(!loose);
    else {
      assert.equal(loose.uses, w.uses - 1);
      assert(!loose.fixed);
    }
  }
  enter(4);
  const cocoa = prop(30);
  assert(cocoa);
  const cocoaScore = score;
  hitProps(cocoa, 3, 1);
  hitProps(cocoa, 3, 1);
  assert.equal(cocoa.hp, 0);
  assert.equal(score, cocoaScore + 50);
  assert(world.wrecks.some(o => o.id === 30));
  assert.equal(fx.filter(f => f.name === 'griffin').length, 1);
  for (const id of [BIKE, BIN]) {
    enter(0);
    const o = prop(id);
    objects = [o];
    enemies = [];
    p.x = o.x - 28;
    p.y = o.y;
    enemy(0, o.x - 100, o.y);
    dizzy(enemies[0], 120);
    tap('hit', -1);
    assert(o.v < 0);
    advance(20);
    assert.equal(enemies[0].hp, 7);
    advance(65);
    assert(!prop(id));
    if (id === BIN) assert(objects.some(a => a.weapon === 'can'));
  }
  enter(1, 1);
  world.brake = 2;
  advance(12);
  settle();
  p.x = world.spud.x;
  p.y = world.spud.y;
  assert.equal(objectTarget(), world.spud);
  tap('hit');
  assert.equal(p.weapon, 'potato');
  assert(!world.spud.hp);
  console.log('OK: uprooting, throws, durability, rolling props, cymbal and tram potato');
  enter(1);
  useObject(prop(13), 1, true);
  world.brake = 16;
  held.hit = true;
  const x = p.x;
  advance(15);
  assert.equal(p.x, x);
  enter(1);
  world.brake = 16;
  advance(14);
  assert(p.x > x);
  function enterBoss(stage) {
    enter(stage, 2);
    assert(world.headliner);
    enemies = [];
    world.plan = [];
    advance(1);
    assert.equal(world.walk.kind, 'boss');
    axis.x = 1;
    advance(310);
    assert(cam > 5 * W);
    launch({ ...checkpoint, headliner: true });
    assert.equal(world.intro, 112);
    const hp = p.hp;
    advance(112);
    assert.equal(p.hp, hp);
    assert.equal(world.intro, 0);
    launch(checkpoint);
    assert.equal(world.intro, 112);
    advance(112);
  }
  enterBoss(1);
  hitEnemy(enemies[0], 10000, 1, 3);
  useObject(prop(16), 1, true);
  enterBoss(2);
  const cafeBoss = enemies[0],
    tables = objects.filter(o => o.id === 17);
  const positions = tables.map(o => o.x);
  assert.equal(tables.length, 2);
  cafeBoss.hp = cafeBoss.max * 0.4;
  cafeBoss.cd = 0;
  advancedAI(cafeBoss);
  assert.equal(cafeBoss.state, 'aim');
  assert.deepEqual(
    tables.map(o => o.x),
    positions,
    'wind-up must not move tables'
  );
  useObject(tables[0], 1, true);
  assert(tables[0].v > 0);
  enter(2, 1);
  useObject(prop(33), 1, true);
  smashProp(prop(17), 3, 1);
  enter(3);
  for (const pipe of objects.filter(o => o.id === 23)) useObject(pipe, 1);
  enter(4);
  smashProp(prop(30), 4, 1);
  enter(4, 1);
  useObject(prop(27), 1);
  assert.equal(book.discs, 0);
  const cp = JSON.parse(localStorage.getItem(saveKey)).next;
  score = 0;
  p.noise = 0;
  launch(cp);
  assert.equal(wave, 1);
  assert.equal(level, 4);
  assert.equal(score, 740);
  assert.equal(p.noise, 3);
  enterBoss(4);
  const dj = enemies[0];
  hitEnemy(dj, 200, 1, 3);
  assert.equal(dj.hp, dj.max);
  for (const box of objects.filter(o => o.id === 28)) {
    world.tapes.push({ t: 1, x: box.x, y: box.y });
    imitators();
  }
  assert.equal(dj.hp, dj.max / 2);
  for (let n = 0; n < 15; n++) {
    enter(Math.floor(n / 3), n % 3);
    enemies = [];
    advance(1);
    const control = prop(SWITCH);
    assert(control);
    p.x = control.x;
    p.y = control.y;
    left = cam = p.x - 100;
    assert.equal(objectTarget(), control);
    const before = score;
    const boom = objects.find(o => o.barrier);
    if (!level) {
      assert.match(objectAction(control), /SZLABAN|BARRIER/);
      const edge = boom.x - propRadius(boom) - 9;
      const spot = { x: edge + 2, y: boom.y };
      resolveScenery(spot, edge - 2, boom.y);
      assert.equal(spot.x, edge);
    }
    interact(control, 1);
    useSwitch(control);
    assert.equal(score, before + 100);
    if (!level) {
      assert.equal(world.crossings.length, 1);
      assert.equal(world.crossings[0].raisedAt, tick);
      assert.equal(world.crossings[0].x, boom.x);
      assert.match(notice.s, /SZLABAN|BARRIER/);
      const spot = { x: boom.x - 20, y: boom.y };
      resolveScenery(spot, boom.x - 30, boom.y);
      assert.equal(spot.x, boom.x - 20);
    }
    assert(!control.hp);
    if (level === 0 || level === 4) assert(!objects.some(o => o.barrier && o.hp));
    if (level === 4) {
      assert.equal(world.crate, 0);
      assert(objects.some(o => o.weapon === 'chain' && o.hp));
      assert(fx.some(f => f.name === 'hoist'));
    }
    if (level === 1) assert(world.locked);
    if (level === 2) assert.equal(p.noise, 4);
    if (level === 3) assert(world.ventOff);
  }
  enter(0);
  enemies = [];
  advance(1);
  const closed = objects.find(o => o.barrier);
  smashProp(closed, 3, 1);
  assert(!objects.some(o => o.id === SWITCH && o.hp));
  assert(objects.some(o => o.weapon === 'chain'));
  assert(world.wrecks.some(o => o.barrier));
  console.log('OK: all 15 passage controls and breakable booms');
  assert.equal(records.length, 5);
  for (let l = 0; l < 5; l++) {
    const ix = l * 3;
    const { links, cover } = records[l];
    assert.equal(records[l].id, ['social-media-girls', 'jism', 'mir', 'the-aristocrats', 'horse'][l]);
    assert.equal(frames.covers[l][0], (4 - l) * 320);
    assert(/^https:\/\/open\.spotify\.com\/album\/[a-zA-Z0-9]{22}$/.test(links.Spotify));
    assert.equal(links.Bandcamp, 'https://godbite.bandcamp.com/album/' + cover);
    const video = ['y5Bw0fB5nU8', 'YN1np0QDVSE', 'thmmYZBgWyI', 'j8-BAucyfOA', undefined][l];
    const list = [2, 3].includes(l)
      ? 'PLApLnRxRWEkpiqacnkRwS5Nb-4Ii8PTtm'
      : l === 1
        ? 'PLApLnRxRWEko7BaZJPDbWdZ6A10CEW-ti'
        : null;
    assert.equal(
      links.YouTube,
      video && 'https://www.youtube.com/watch?v=' + video + (list ? '&list=' + list : '')
    );
    assert.equal(
      links['Original Experience'],
      l === 3 ? 'https://godbite-band.github.io/the-aristocrats/' : undefined
    );
    const walk = paths[ix].some(o => o[0] === RECORD);
    enter(l, walk ? 0 : 1);
    if (walk) startWalk('path', endPanel[wave]);
    const disc = prop(RECORD);
    const before = score;
    p.x = disc.x;
    p.y = disc.y;
    assert.equal(objectTarget(), disc);
    held.hit = true;
    tap('hit');
    advance(10);
    held.hit = false;
    // At the station the first punch also reaches the hook wielder beside the disc.
    const hits = l === 3 ? 1 : 0;
    assert.equal(world.hits, hits);
    assert.equal(score, before + 500 + hits * 10);
    assert(book.discs & (1 << l));
    assert.equal(disc.hp, 0);
    assert.equal(checkpoint.score, before + 500);
    interact(disc, 1);
    assert.equal(score, before + 500 + hits * 10);
    enter(l, walk ? 0 : 1);
    if (walk) startWalk('path', endPanel[wave]);
    assert(!objects.some(o => o.id === RECORD));
  }
  assert.equal(JSON.parse(localStorage.getItem(saveKey)).discs, 31);
  for (const [noise, gain] of [
    [1, 2],
    [3, 1],
    [4, 0],
  ]) {
    launch({ level: 2, wave: 0, score: 0, noise });
    startWalk('path', 2);
    const button = objects.find(o => o.id === SWITCH);
    assert.equal(objectAction(button), gain ? tr('DOŁADUJ MASKĘ') + ' +' + gain : tr('MASKA GOTOWA!'));
    interact(button, 1);
    assert.equal(p.noise, noise + gain);
    assert.equal(world.maskCharge.gain, gain);
    assert.equal(world.maskCharge.start, tick);
    assert.equal(score, 100);
    interact(button, 1);
    assert.equal(score, 100);
  }
  for (let l = 0; l < 5; l++)
    for (let w = 0; w < 2; w++) {
      enter(l, w);
      const e = enemies.find(f => f.perch);
      assert(e && [0, 1, 3, 4].includes(e.type));
      for (let j = 0; j < 320; j++) ai(e, 1);
      assert.equal(e.state, 'idle');
      p.x = e.x - 75;
      ai(e, 1);
      assert.equal(e.state, 'rise');
      for (let j = 0; j < 25; j++) ai(e, 1);
      assert.equal(e.state, 'walk');
    }
  console.log('OK: 5 stickers, 5 persistent records, 10 rest cues, resume, brakes, DJ shields');
  for (let n = 0; n < 5; n++) {
    launch({ level: n, wave: 0, score: 9000, noise: 2 });
    if (n === 2) arrange(1);
    const secret = objects.find(o => o.id === [33, 13, 33, 23, 30][n]);
    if (n === 3) {
      for (const pipe of objects.filter(o => o.id === 23)) useObject(pipe, 1, true);
    } else if (n === 4) smashProp(secret, 99, 1);
    else for (let i = 0; i < (n === 0 ? 3 : 1); i++) useObject(secret, 1, true);
    assert(stageStats.secret);
    for (wave = 0; wave < 3; wave++) useSwitch({ hp: 1, x: left, y: 181 });
    assert.equal(stageResult().switches, 3);
    assert(!stageResult().complete);
    stageStats.defeated = stageRoster(n);
    book.discs |= 1 << n;
    assert(stageResult().complete);
    book.discs &= ~(1 << n);
    assert(!stageResult().complete);
    book.discs |= 1 << n;
    stageStats.switches = 3;
    assert(!stageResult().complete);
    stageStats.switches = 7;
    stageStats.secret = false;
    assert(!stageResult().complete);
  }
  launch({ level: 1, wave: 0, score: 7500, noise: 1 });
  hitEnemy(enemies[0], 999, 1, 2);
  const first = stageResult();
  assert.equal(first.kills, 1);
  assert.equal(first.points, 100);
  arrange(1);
  hitEnemy(enemies[0], 999, 1);
  assert.equal(stageResult().kills, 2);
  launch(readCheckpoint(JSON.parse(JSON.stringify(checkpoint))));
  assert.deepEqual(stageResult(), first);
  launch(savedRun);
  assert(stageResult().partial && !stageResult().complete);
  console.log('OK: stage goals, local score, rematch and legacy checkpoint');
  for (let index = 0; index < 5; index++) {
    globalThis.finish = false;
    selected = index;
    launch({ level: 0, wave: 0, noise: 1, score: 0 });
    let panels = new Set(),
      rooms = new Set(),
      fail = 0,
      stuck = 0,
      last = -1,
      log = [];
    let completed = 0,
      points = 0;
    for (let i = 0; i < 100000 && !globalThis.finish; i++) {
      if (mode === 'results') {
        assert.equal(level, completed++);
        assert.deepEqual(results.defeated, stageRoster(level));
        assert.equal(results.kills, results.total);
        assert(results.best > 0 && !results.partial);
        points += results.points;
        assert.equal(points, score);
        finishRoom();
        continue;
      }
      if (mode === 'lost') {
        ++fail;
        stuck = 0;
        launch(checkpoint);
        if (fail > 15) break;
      }
      panels.add(level * 8 + Math.floor(cam / W));
      const id = level * 3 + wave;
      if (id !== last) {
        last = id;
        stuck = 0;
        rooms.add(id);
        log.push(id);
      }
      if (++stuck > 7500) break;
      const near = (a, b) => abs(p.x - a.x) - abs(p.x - b.x);
      let e = enemies.filter(e => e.hp).sort(near)[0];
      let target = e || objects.find(o => o.id === 11 || o.id === 29) || { x: left + 500, y: 201 };
      if (id === 14 && e?.type === 10 && objects.some(o => o.id === 28 && o.hp))
        target = objects.find(o => o.id === 28 && o.hp);

      if (world.walk) {
        const obstacle = objects.find(o => solidProp(o) && o.x >= p.x && o.x - p.x < 99);
        if (obstacle) target = { x: left + 500, y: obstacle.y > 201 ? 182 : 223 };
      }
      const dx = target.x - p.x,
        dy = target.y - p.y;
      let gap = target.type != null ? 32 : target.id === 29 ? 24 : 6;
      axis = { x: abs(dx) > gap ? Math.sign(dx) : 0, y: abs(dy) > 4 ? Math.sign(dy) : 0 };
      const attacking = (target.type != null || target.id === 29) && abs(dx) < p.hero.reach;
      if (target.id === 29 && abs(dx) < 9) axis.x = dx >= 0 ? -1 : 1;
      if (e && e.type === 4 && !p.holding && !p.bat) axis.x = Math.sign(dx);
      else if (attacking && !p.act && !p.jab && abs(dy) < 20) {
        if (!p.holding) axis = { x: 0, y: 0 };
        buffer('hit');
      }
      if (e && e.alt > 30 && abs(dx) < 60 && !p.z && !p.act) press.jump = 10;
      if (e && e.state === 'aim' && e.t === 19) press.jump = 10;
      // On a retry save the special until the King lands after his dive.
      if (p.noise === 4 && e && abs(dx) < 135 && (!fail || e.type !== 8 || e.state === 'dizzy'))
        press.star = 10;
      update();
    }
    console.log(band[index].id, 'arenas', rooms.size, 'retries', fail, mode, score, globalThis.finish);
    if (!globalThis.finish)
      console.log(
        level,
        wave,
        Math.round(p.x - left),
        p.y,
        enemies.map(e => [e.type, e.hp, e.state, Math.round(e.x - left), Math.round(e.y)]),
        objects.map(o => [o.id, Math.round(o.x - left), o.hp])
      );
    assert.equal(book.done, 31);
    assert(wardrobeOpen());
    for (selected = 0; selected < 5; selected++) {
      const was = savedOutfit(selected);
      alternatePreview = was;
      changeOutfit();
      assert(confirmOutfit());
      assert.equal(savedOutfit(selected), !was);
      assert.equal(JSON.parse(localStorage.getItem(saveKey)).outfits, book.outfits);
      changeOutfit();
      assert(confirmOutfit());
    }
    assert.equal(globalThis.finish, true);
    assert.equal(completed, 5);
    assert.equal(rooms.size, 15);
    assert.equal(panels.size, 40);
  }
}
