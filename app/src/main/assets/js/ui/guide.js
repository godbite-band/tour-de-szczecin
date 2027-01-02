'use strict';
// Each step in the demonstration uses the same pose lookup as combat.
function lessons(hero) {
  const moves = [];
  const add = (title, buttons, text, ...steps) => moves.push({ title, buttons, text, steps });
  const taps = hero.combo.map(() => 'A').join(' · ');
  add(
    tr('Seria ciosów'),
    taps,
    tr('Naciskaj A po każdym trafieniu. Jeśli chybisz, zaczniesz serię od początku.'),
    ...hero.combo
  );
  add(
    tr('Poruszanie się'),
    tr('Gałka'),
    tr('Poruszaj się w ośmiu kierunkach. Muzyk na pokazie patrzy →. Gdy patrzysz ←, zamień strony.'),
    'walk',
    'walk'
  );
  const heavy = {
    hero: tr('Kabel przyciągnie wroga.'),
    szoplik: tr('Odepchniesz wroga akordem.'),
    rykaczewski: tr('Wybijesz wroga w górę.'),
    tomczak: tr('Przełamiesz tarczę.'),
    horacy: tr('Uderzysz obiema pałkami.'),
  };
  add(
    tr('Mocny cios'),
    tr('Przytrzymaj A i puść'),
    tr('Bez broni trzymaj A do sygnału i puść. ') + heavy[hero.id],
    'charge',
    'heavy'
  );
  if (hero.id === 'szoplik')
    add(
      tr('Blok'),
      tr('Trzymaj A'),
      tr('Bez broni naciśnij lub trzymaj A przodem do wroga. Jeden blok na naciśnięcie, tylko słabe ciosy.'),
      'block'
    );
  if (hero.id === 'rykaczewski') {
    add(
      tr('Furia'),
      taps,
      tr('Stój w miejscu i szybko naciskaj A. Od trzeciego trafienia kopiesz mocniej.'),
      ...hero.combo
    );
    add(
      tr('Pościg w powietrzu'),
      tr('Puść A · A'),
      tr('Po wybiciu wroga znów naciśnij A. Skoczysz za nim i kopniesz.'),
      'heavy',
      'jump',
      'air'
    );
  }
  add(tr('Podbródkowy'), '↑ + A', tr('Podejdź bez broni. Wciśnij ↑ + A.'), 'lift');
  add(tr('Niski atak'), '↓ + A', tr('Uderz nisko. Trafisz też przeciwnika na ziemi.'), 'low');
  add(
    tr('Cios za plecy'),
    '← + A',
    tr('Wskaż wroga za sobą i naciśnij A. Masz chwilę nawet po obrocie.'),
    'back'
  );
  add(tr('Unik'), tr('UNIK'), tr('Wskaż kierunek, żeby uskoczyć. Bez kierunku odskoczysz do tyłu.'), 'dodge');
  add(
    tr('Kontra'),
    tr('→ + UNIK · A'),
    tr('Zrób unik przez wroga tuż przed ciosem. Naciśnij A już w trakcie uniku.'),
    'evade',
    'counter'
  );
  add(
    hero.dash.name,
    '↙ / ↘ + J',
    tr('Wskaż skos w dół i skocz. Ruszysz w wybraną stronę.') +
      (hero.id === 'horacy' ? tr(' Trafiasz dwa razy.') : ''),
    'dash'
  );
  add(tr('Skok z szarży'), '↘ + J · J', tr('W trakcie szarży ponownie wciśnij skok.'), 'dash', 'jump');
  add(tr('Skok'), 'J', tr('Wskaż kierunek przed skokiem, żeby przeskoczyć przeszkodę.'), 'jump');
  add(tr('Kopnięcie w locie'), 'J · A', tr('Skocz i zaatakuj, zanim wylądujesz.'), 'jump', 'air');
  add(tr('Atak z góry'), 'J · ↓ + A', tr('Nad przeciwnikiem naciśnij ↓ + A.'), 'jump', 'dive');
  add(
    tr('Kopnięcie za plecy'),
    'J · ← + A',
    tr('W locie wybierz kierunek za plecy i zaatakuj.'),
    'jump',
    'reverse'
  );
  add(
    tr('Odbicie od ściany'),
    'J · J',
    tr('Skocz w stronę dowolnej krawędzi. Wciśnij skok drugi raz, żeby się odbić.'),
    'wall',
    'rebound'
  );
  add(tr('Dobijanie'), 'A', tr('Stań nad leżącym wrogiem. Puść kierunek i naciskaj A.'), 'stomp', 'stomp');
  add(
    tr('Podniesienie wroga'),
    '↑ + A',
    tr('Stań nad powalonym wrogiem i podnieś go do chwytu.'),
    'pickup',
    'hold'
  );
  add(
    tr('Chwyt'),
    tr('W stronę wroga'),
    tr('Podejdź do wroga bez broni. Złapiesz go automatycznie.') +
      (hero.id === 'tomczak' ? tr(' Możesz z nim chodzić.') : ''),
    'walk',
    'hold'
  );
  add(
    tr('Ciosy w chwycie'),
    'A · A · A',
    tr('Trzymaj wroga i atakuj bez kierunku. Trzeci cios kończy chwyt.'),
    'hold',
    'jab',
    'jab',
    'upper'
  );
  add(
    hero.id === 'tomczak' ? tr('Rzut o bruk') : tr('Rzut przez ramię'),
    '→ + A',
    tr('W chwycie pchnij wroga przed siebie.'),
    'hold',
    'throw'
  );
  add(
    tr('Rzut z wyskoku'),
    'J · A',
    tr('W chwycie skocz i naciśnij A w locie, żeby rzucić wrogiem o ziemię.'),
    'hold',
    'catch',
    'bomb'
  );
  add(tr('Suples'), '← + A', tr('Złap przeciwnika i rzuć go za siebie.'), 'hold', 'suplex');
  add(
    hero.id === 'tomczak' ? tr('Bomba') : tr('Przewrót'),
    '↓ + A',
    tr('W chwycie wciśnij ↓ + A, żeby cisnąć wrogiem o ziemię.'),
    'hold',
    'slam'
  );
  if (hero.id === 'tomczak') {
    add(tr('Łamacz'), '↑ + A', tr('Najpierw złap wroga na ziemi. Potem wciśnij ↑ + A.'), 'hold', 'breaker');
    add(
      tr('Bomba z lotu'),
      '→ + J',
      tr('Skocz na wroga bez broni. Rzut nastąpi sam. A przyspiesza rzut.'),
      'jump',
      'catch',
      'bomb'
    );
    add(
      tr('Atomowa bomba'),
      '→ + J · ↑',
      tr('Po złapaniu w locie trzymaj ↑ do rzutu. Możesz też użyć ↑ + A.'),
      'jump',
      'catch',
      'atom'
    );
  }
  add(
    tr('Przedmioty'),
    'A',
    tr('Przy wrogu A od razu zadaje cios. Żeby też coś podnieść, zacznij bez serii i trzymaj A w miejscu.'),
    'take',
    'carry'
  );
  add(tr('Atak bronią'), 'A', tr('Z bronią w ręku podejdź do wroga i uderz.'), 'carry', 'bat');
  add(
    tr('Rzut bronią'),
    tr('Przytrzymaj A i puść'),
    tr('Z bronią trzymaj A do sygnału i puść. Możesz wskazać ← lub →. Krótkie A uderza.'),
    'carry',
    'toss'
  );
  add(
    tr('Pchnięcie'),
    tr('(← lub →) + A'),
    tr('Przy rowerze albo koszu wskaż stronę i pchnij przedmiot na wrogów.'),
    'push'
  );
  add(tr('Hamowanie'), 'J / A', tr('Gdy tramwaj hamuje, skocz, zrób unik lub przytrzymaj A.'), 'brace');
  const special = {
    hero: tr('Ryk przyciągnie wrogów i odrzuci ich na boki.'),
    szoplik: tr('Odepchniesz wrogów i odbijesz puszki.'),
    rykaczewski: tr('Przebijesz się przez grupę w trzech susach.'),
    tomczak: tr('Uderzysz w ziemię po obu stronach.'),
    horacy: tr('Możesz się poruszać między trzema uderzeniami.'),
  };
  add(
    hero.special,
    tr('MASKA'),
    tr('Zmieniaj ataki, by ładować HAŁAS. Przy 4/4 naciśnij maskę. ') + special[hero.id],
    'star'
  );
  return moves;
}

function showMoves(phone) {
  const el = id => document.getElementById(id);
  const guide = el('guide'),
    hero = band[selected],
    moves = lessons(hero);
  const legend = {
    title: tr('Klawiatura'),
    buttons: tr('Strzałki = ruch'),
    steps: ['walk'],
    text: tr('CTRL = A (atak)\nSPACE = J (skok)\nALT = UNIK\nZ = maska konia (atak specjalny)'),
  };
  const shortcuts = [
    {
      title: tr('Pauza i opcje'),
      buttons: 'P / Esc / O',
      text: tr('H otwiera sterowanie. M przełącza muzykę. W pauzie Q wraca do menu.'),
      steps: ['walk'],
    },
    {
      title: tr('Menu i wybór'),
      buttons: 'T · B · 1–5',
      text: tr(
        'T otwiera etapy, B kolekcje. Cyfrą od 1 do 5 wybierz etap lub muzyka. Enter zatwierdza wybór.'
      ),
      steps: ['walk'],
    },
  ];
  const ctx = el('demo').getContext('2d');
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.imageSmoothingEnabled = false;
  const keyboardSlides = [legend, ...moves, ...shortcuts];
  let slides = moves,
    index = 0,
    keyboard = false,
    start,
    animation;
  function render(step = 0) {
    index = (index + step + slides.length) % slides.length;
    const move = slides[index];
    el('guideTitle').textContent = tr('STEROWANIE / ') + hero.name;
    el('position').textContent = index + 1 + ' / ' + slides.length;
    el('inputType').textContent = keyboard ? tr('DOTYK') : tr('KLAWIATURA');
    el('moveTitle').textContent = move.title;
    el('moveTitle').style.color = hero.color;
    el('command').textContent = keyboard && move.buttons === tr('Gałka') ? tr('Strzałki') : move.buttons;
    el('description').textContent = move.text;
    start = performance.now();
  }
  function animate(now) {
    if (!guide.open) return;
    const steps = slides[index].steps;
    const time = (Math.max(0, now - start) / 460) % (steps.length + 1);
    drawExample(ctx, hero, steps, Math.floor(time), time % 1);
    animation = requestAnimationFrame(animate);
  }
  el('prevMove').onclick = () => render(-1);
  el('nextMove').onclick = () => render(1);
  el('inputType').onclick = () => {
    keyboard = !phone && !keyboard;
    slides = keyboard ? keyboardSlides : moves;
    index = 0;
    render();
  };
  let x;
  guide.onpointerdown = e => {
    x = e.clientX;
  };
  guide.onpointerup = e => {
    if (Math.abs(e.clientX - x) > 48) render(e.clientX < x ? 1 : -1);
  };
  guide.onclose = () => cancelAnimationFrame(animation);
  render();
  animation = requestAnimationFrame(animate);
}

function drawExample(ctx, hero, steps, i, u) {
  ctx.clearRect(0, 0, 240, 140);
  const action = steps[i] || '',
    prev = steps[i - 1];
  const airborne = ['jump', 'air', 'dive', 'reverse', 'wall', 'rebound', 'catch', 'bomb', 'atom'];
  const throwing = ['throw', 'slam', 'suplex', 'breaker', 'bomb', 'atom'].includes(action);
  const grab = ['hold', 'jab', 'catch'].includes(action);
  const dir =
    ['back', 'reverse', 'suplex', 'rebound', 'counter'].includes(action) || prev === 'counter' ? -1 : 1;
  let x = 100,
    z = 0,
    act = action;
  if (action === 'walk') x = 65 + 32 * (i + u);
  if (action === 'star' && hero.id === 'rykaczewski') x = 56 + 35 * Math.min(3, Math.floor(u * 4));
  if (action === 'dash') x = 55 + 88 * u;
  if (action === 'dodge') x = 138 - 68 * u;
  if (steps[0] === 'evade') {
    const landed = action === 'counter' && u > 0.29;
    x = action === 'evade' ? 82 + 68 * u : 150;
    if (action) act = action === 'evade' ? 'dodge' : hero.combo[0];
    const pose = landed ? 3 : action === 'evade' ? 2 : 0;
    sprite(
      'foes',
      pose,
      114 - (landed ? 12 : 0),
      115,
      (frames.foes[pose][2] * 80) / frames.foes[0][3],
      -1,
      0.5,
      ctx
    );
    if (action && (i || u > 0.21))
      label(landed ? tr('KONTRA +10') : tr('KONTRA'), 120, 12, 1, hero.color, true, 0, ctx);
  }
  if (action === 'low' || action === 'slide') x += 25 * u;
  if (action === 'wall' || action === 'rebound') {
    ctx.fillStyle = '#885271';
    ctx.fillRect(190, 0, 9, 116);
    x = action === 'wall' ? 90 + 65 * u : 155 - 65 * u;
  }
  if (airborne.includes(action)) {
    const up = airborne.includes(prev),
      down = airborne.includes(steps[i + 1]);
    z = up && down ? 27 : 27 * Math.sin(Math.PI * (up ? (1 + u) / 2 : down ? u / 2 : u));
    if (action === 'rebound') z = 27 * (1 - u) + 18 * Math.sin(Math.PI * u);
    if (action === 'jump' && prev === 'dash') x = 143 + 24 * u;
  }
  if (['air', 'dive', 'reverse'].includes(action)) act = 'air';
  if (['jump', 'wall', 'rebound', 'walk', 'charge', 'block', 'carry'].includes(action)) act = '';
  if (['take', 'pickup', 'brace'].includes(action)) act = 'low';
  if (action === 'toss' || action === 'push') act = 'straight';
  if (throwing) act = 'throw';
  const duration = { star: 37, dash: 21, stomp: 10, dodge: 14, back: 15 }[act] || 19;
  const t = Math.ceil(duration * (1 - u));
  const sample = {
    hero,
    act,
    t,
    combo: i,
    basic:
      steps.length === hero.combo.length && steps.every((v, n) => v === hero.combo[n]) && i < steps.length,
    windup: 3,
    contact: Math.floor(u * 13) - 3,
    strike: u < 0.23 ? t - 3 : -1,
    beats: hero.id === 'hero' ? [33, 28] : ['horacy', 'rykaczewski'].includes(hero.id) ? [30, 21, 12] : [30],
    airMove: action,
    holding: grab,
    jab: action === 'jab' && u < 0.65,
    moving: action === 'walk',
    walk: u * 6,
    z,
    vz: 6 - 12 * u,
    roll: action === 'slam' && hero.id !== 'tomczak',
    charge: action === 'block' ? 30 : 0,
  };
  const pose = combatFrame(poseFor(sample, selected, 0), sample);
  ctx.fillStyle = '#160f20aa';
  ctx.fillRect(x - 31, 113, 62, 5);
  if (grab || throwing || action === 'pickup' || action === 'stomp') {
    const prone = action === 'pickup' || action === 'stomp';
    const drift = throwing ? u * 76 : 0;
    ctx.save();
    ctx.translate(
      x + dir * (32 + drift),
      85 - z - (throwing ? 36 * Math.sin(Math.PI * u) : 0) + (prone ? 16 : 0)
    );
    ctx.rotate(throwing ? dir * u * 4.7 : 0);
    if (prone) sprite('fallen', 0, 0, 16, 79, -dir, 0.5, ctx);
    else sprite('foes', 0, 0, 32, 42, -dir, 0.5, ctx);
    ctx.restore();
  }
  if (action === 'star' || action === 'charge') {
    ctx.strokeStyle = hero.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, 69, action === 'star' ? 20 + u * 75 : 48 - 19 * u, 0, Math.PI * 2);
    ctx.stroke();
  }
  strikeSprite(pose, x, 115 - z, dir * jumpFacing(sample, selected), 0.86, ctx);
  if (action === 'carry' && steps[i + 1] === 'toss') {
    const progress = Math.min(1, u * 1.35);
    ctx.fillStyle = '#160f20';
    ctx.fillRect(85, 7, 70, 10);
    ctx.fillStyle = hero.color;
    ctx.fillRect(87, 9, 66 * progress, 6);
    label(progress === 1 ? tr('PUŚĆ!') : tr('TRZYMAJ A'), 120, 9, 1, cream, true, 0, ctx);
  }
  if (['carry', 'bat', 'take', 'toss'].includes(action)) {
    ctx.save();
    ctx.translate(x + 32 + (action === 'toss' ? 100 * u : 0), action === 'take' ? 105 - 44 * u : 61);
    ctx.rotate(action === 'bat' ? u * 2 : action === 'toss' ? u * 8 : 0);
    sprite('items', 4, 0, 18, 42, 1, 0.5, ctx);
    ctx.restore();
  }
  if (action === 'push') sprite('scenery', 1, 144 + 64 * u, 116, 68, 1, 0.5, ctx);
  if (steps.length > 1)
    steps.forEach((_, n) => {
      ctx.fillStyle = i === n ? hero.color : '#86536d';
      ctx.fillRect(120 - steps.length * 10 + n * 20, 129, 16, 4);
    });
}
