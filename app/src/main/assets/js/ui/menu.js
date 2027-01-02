'use strict';
function panel(x, y, w, h) {
  rect(x - 2, y - 2, w + 4, h + 5, ink);
  rect(x, y, w, h, '#ffe096');
  rect(x + 1, y + 1, w - 2, h - 2, '#24172b');
}
function menu(t) {
  background(0, Math.floor(t * 0.06));
  shadow(92, 214, 78);
  man(5, 92, 214, 1, 1.22);
  foe(3, 217, 168, -1);
  prop(10, 166, 135, 42);
  shadow(348, 206, 56);
  foe(4, 348, 206);
  prop(1, 269, 210, 76);
  sprite('items', 8 + (Math.floor(t / 170) % 2), 278, 112 + Math.sin(t / 300) * 3, 42);
  rect(0, 0, W, 77, '#240f2252');
  label('GODBITE', 216, 13, 6, '#c13420', true, 3);
  label('GODBITE', 216, 9, 6, gold, true, 3);
  panel(110, 55, 212, 23);
  label('TOUR DE SZCZECIN', 216, 59, 2, cream, true, 1);
  label(tr('5 MUZYKÓW   /   5 ETAPÓW'), 216, 83, 1, gold);
  panel(133, 143, 166, 24);
  label(tr('POSŁUCHAJ GODBITE'), 216, 151, 1, '#83ffbd');
  if (book.next) {
    panel(22, 177, 185, 31);
    label(tr('NOWA TRASA'), 114, 185, 2, cream, true, 1);
    panel(225, 177, 185, 31);
    label(tr('WZNÓW ') + (book.next.level + 1) + '-' + (book.next.wave + 1), 317, 185, 2, gold, true, 1);
  } else {
    panel(127, 177, 178, 31);
    label(tr('GRAJ  >'), 216, 185, 2, t % 1200 < 900 ? gold : cream, true, 1);
  }
  rect(0, 214, W, 29, '#160f20ed');
  label(tr('ETAPY'), 95, 222, 2, gold, true, 1);
  label(tr('KOLEKCJE'), 306, 222, 2, cream, true, 1);
}
let retry = false;
let audition = -5000,
  picks = 0;
function choose(n) {
  audition = performance.now();
  picks++;
  selected = (n + band.length) % band.length;
  if (book.music !== 'arcade') return;
  const note = band[selected].note;
  [1, 1.5, 2, 1.5].forEach((ratio, i) =>
    musicTone(
      note * ratio,
      note * ratio * 0.95,
      0.18,
      0.065,
      selected === 4 ? 'noise' : 'triangle',
      0.095 * i
    )
  );
}
const selectionIcons = {
  pad: [28, 28, 127, 127, 127, 28, 28],
  heart: [54, 127, 127, 127, 62, 28, 8],
  note: [15, 9, 9, 9, 57, 123, 54],
  bolt: [14, 28, 56, 126, 14, 28, 48],
  arrow: [8, 12, 126, 127, 126, 12, 8],
  check: [0, 1, 3, 70, 108, 56, 16],
};
function selectionIcon(name, x, y, color) {
  selectionIcons[name].forEach((row, dy) => {
    for (let dx = 0; dx < 7; dx++) if (row & (64 >> dx)) rect(x + dx, y + dy, 1, 1, color);
  });
}
function outfitLock(x, y) {
  rect(x - 2, y - 2, 15, 16, ink);
  rect(x + 2, y, 7, 6, cream);
  rect(x + 4, y + 2, 3, 4, ink);
  rect(x, y + 5, 11, 7, '#ad5427');
  rect(x, y + 5, 11, 6, gold);
  rect(x + 4, y + 6, 3, 2, ink);
  rect(x + 5, y + 8, 1, 2, ink);
}
function selection(t) {
  const locked = outfitLocked();
  plate('couch');
  rect(0, 0, W, H, '#0e071ba8');
  const h = band[selected];
  label(retry ? tr('REWANŻ  /  WALKA ') + (wave + 1) : tr('WYBIERZ MUZYKA'), 216, 12, 2, gold, true, 1);
  for (let j = 0; j < band.length; j++) {
    const x = 56 + j * 80,
      b = band[j],
      on = j === selected;
    const age = t - audition;
    const slip =
      picks > 0 && picks % 3 === 0 && age < 650 && !on
        ? Math.round(Math.sin(age * 0.00483) * (selected - j) * 2)
        : 0;
    rect(x - 39, 35, 78, 111, ink);
    rect(x - 38, 36, 76, 108, on ? b.color : '#885c65');
    rect(x - 36, 38, 72, 104, on ? '#713338' : '#231e35');
    if (on) {
      for (let k = 0; k < 8; k++) rect(x - 36, 60 + k * 9, 72, 2, '#8f473c');
      shadow(x, 124, 52);
      const pose = age < 110 ? 15 : age < 230 ? 12 : age < 820 ? 19 : Math.floor(t / 1100) % 2 ? 0 : 12;
      man(pose, x, 124 + Math.round(Math.sin(t * 0.008) * 2), 1, 0.82, b.id);
      rect(x - 36, 38, 14, 12, gold);
      label('P1', x - 29, 40, 1, cream);
    } else {
      portrait(j, x - 35 + slip, 48, 70);
      if (slip) label(tr('EJ!'), x, 113, 1, b.color);
    }
    if (locked) outfitLock(x + 23, 41);
    rect(x - 36, 128, 72, 14, on ? '#b53123' : ink);
    label(b.name, x, 132, 1, on ? gold : cream);
  }
  rect(0, 148, W, 95, '#150f23f7');
  label(
    h.id === 'horacy' ? 'TOMASZ HORACY JURKIEWICZ' : h.first + ' ' + h.surname,
    14,
    153,
    1,
    h.color,
    false
  );
  selectionIcon('note', 228, 153, h.color);
  label(h.role, 241, 153, 1, cream, false);
  selectionIcon('heart', 352, 153, '#ff685e');
  label(h.hp + ' HP', 365, 153, 1, cream, false);
  rect(14, 164, 404, 1, h.color);
  selectionIcon('bolt', 14, 169, gold);
  label(tr('CIOS SPECJALNY'), 27, 169, 1, gold, false);
  label(h.special, 121, 169, 1, cream, false);
  selectionIcon('arrow', 14, 182, gold);
  label(tr('TECHNIKA'), 27, 182, 1, gold, false);
  label(h.tip, 121, 182, 1, cream, false);
  panel(11, 195, 410, 19);
  rect(17, 199, 11, 11, alternatePreview ? gold : cream);
  rect(18, 200, 9, 9, ink);
  if (alternatePreview) selectionIcon('check', 19, 201, gold);
  label(tr('ALTERNATYWNE STROJE'), 34, 201, 1, alternatePreview ? gold : cream, false);
  if (!wardrobeOpen())
    label(tr('UKOŃCZ ETAPY') + '  ' + stageCount(book.done) + '/' + chapters.length, 351, 201);
  else if (alternatePreview) label(outfitNames[selected], 351, 201, 1, gold);
  label(tr('<  WRÓĆ'), 49, 225);
  if (locked) {
    rect(118, 216, 196, 25, '#63586a');
    rect(119, 217, 194, 23, '#302938');
    outfitLock(126, 222);
  } else panel(118, 216, 196, 25);
  label(retry ? tr('REWANŻ') : tr('DO WALKI!'), 216, 222, 2, locked ? '#a59baa' : gold, true, 1);
  if (!document.documentElement.classList.contains('phone')) {
    rect(159, 198, 13, 13, '#84564a');
    rect(159, 198, 13, 11, gold);
    label('G', 165, 201);
  }
}
function drawResults(result, age) {
  const mint = '#83ffbd',
    coral = '#ff927d';
  plate(['street', 'avenue', 'fries', 'boiler', 'live'][level]);
  rect(0, 0, W, H, '#160f208a');
  rect(0, 0, W, 45, '#160f20e6');
  label(tr('ETAP UKOŃCZONY') + '  ' + (level + 1) + '/5', 232, 7, 1, mint);
  label(chapters[level], 232, 22, 2, gold, true, 1);
  patch(level, 44, 34, 58 * ease(age, 0, 250));
  label(result.fresh ? tr('NOWA WLEPKA!') : tr('WLEPKA GODBITE'), 50, 67, 1, gold);

  const jump = selected === 2 || selected === 4;
  const height = jump ? 18 * Math.sin(Math.PI * portion(age, 280, 820)) : 0;
  const pose = age < 140 ? 1 : age < 280 ? 2 : jump && age > 820 ? (age < 980 ? 2 : 0) : 3;
  shadow(86, 199, 66 - height);
  salute(selected, pose, 86, 199 - height, 1, 1.06);
  sparks(85, 112, age - 280, 18, p.hero.color);

  panel(163, 53, 257, 146);
  label(tr('POKONANI') + '  ' + result.kills + '/' + result.total, 174, 62, 1, gold, false);
  label(tr('NAJLEPSZA SERIA ') + result.best + ' HIT', 343, 62, 1, mint);
  rect(174, 75, 235, 1, '#935268');
  const rows = Math.ceil(result.defeated.filter(Boolean).length / 2);
  let row = 0;
  result.defeated.forEach((count, type) => {
    if (!count) return;
    const x = 174 + Math.floor(row / rows) * 122,
      y = 82 + (4 - rows) * 6 + (row % rows) * 13;
    label(names[type], x, y, 1, boss(type) ? gold : cream, false);
    label('X' + count, x + 104, y, 1, gold);
    row++;
  });
  rect(174, 134, 235, 1, '#935268');
  const verdict = result.partial
    ? tr('NIEPEŁNE DANE')
    : result.complete
      ? tr('WSZYSTKO ZROBIONE!')
      : tr('NIE WSZYSTKIE CELE');
  label(verdict, 292, 142, 1, result.complete ? mint : gold);
  function goal(text, done, x, y) {
    if (done) selectionIcon('check', x, y, mint);
    else label('X', x + 3, y, 1, coral);
    label(text, x + 12, y, 1, done ? cream : coral, false);
  }
  goal(tr('PŁYTA'), result.disc, 175, 158);
  goal(tr('PRZEŁĄCZNIKI') + ' ' + result.switches + '/3', result.switches === 3, 295, 158);
  goal(stageSecrets[level], result.secret, 175, 173);
  goal(tr('WSZYSCY WROGOWIE'), result.kills === result.total, 295, 173);
  if (result.unlocked) label(tr('ODBLOKOWANO 5 STROJÓW!'), 292, 186, 1, mint);

  rect(0, 207, W, 36, ink);
  label(result.partial ? tr('OD WZNOWIENIA') : tr('PUNKTY ETAPU'), 54, 222);
  label(String(Math.round(result.points * ease(age, 0, 740))), 109, 215, 3, gold, false, 1);
  panel(293, 212, 127, 25);
  label(tr('DALEJ >'), 356, 218, 2, age % 1200 < 900 ? gold : cream, true, 1);
}
function overlay() {
  rect(0, 0, W, H, '#130d24a6');
  panel(62, 37, 308, 169);
  label(tr('GLEBA!'), 216, 56, 2, gold, true, 1);
  label(tr('NIE LEŻ TAK. SĄSIEDZI PATRZĄ.'), 216, 89);
  label(tr('POWTÓRZ TĘ WALKĘ'), 216, 107);
  label(tr('WYNIK  ') + score, 216, 126, 1, gold);
  panel(118, 147, 196, 28);
  label(tr('WYBÓR MUZYKA'), 216, 154, 2, gold, true, 1);
  label(tr('MENU GŁÓWNE'), 216, 187);
}
function resume() {
  if (mode === 'paused') setMode('play');
  else if (mode === 'select') {
    if (!confirmOutfit()) {
      tone(245, 190, 0.12, 0.11, 'triangle');
      tone(165, 82, 0.32, 0.16, 'triangle', 0.11);
      return;
    }
    delete $('horseMask').dataset.charge;
    if (retry) launch(checkpoint);
    else showMap(pending);
  } else if (['title', 'lost'].includes(mode)) {
    retry = mode === 'lost';
    setMode('select');
  }
}
