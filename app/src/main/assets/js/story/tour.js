'use strict';
// A page is one speaker and one uninterrupted shot. Portrait numbers match the face sheet.
const cast = [
  ...band.map(h => h.name),
  'MARTA / REALIZATORKA',
  'PANI HALINA',
  'KLUCZNIK',
  'KASOWNIK',
  'KRÓL MEW',
  'SPAWACZ POGŁOS',
  'DJ DAREXXX',
  'ŁASZTOWNIA',
  'BUS',
];
const chaptersFilm = [
  'PIĄTEK / NIEBUSZEWO',
  'LINIA 2 / DWORZEC NIEBUSZEWO',
  'PLAC RODŁA / TELEFON Z KLUBU',
  'DEPTAK BOGUSŁAWA / ODBIÓR',
  'MOST DŁUGI / W DRODZE NA SCENĘ',
  'ŁASZTOWNIA / PRÓBA SIŁ',
  'ŁASZTOWNIA / CZWARTE UDERZENIE',
  'PO KONCERCIE / BIS',
];
const dialogue = [
  [
    [5, 5, 'Zaraz gracie koncert. Mamy tu pod pustą sceną pół miasta. Gdzie jesteście?'],
    ['couch', 1, 'Kolumny już pojechały. Zaraz będziemy ładować resztę sprzętu do busa.'],
    [0, 0, 'Dobra. Wszyscy do busa. I tym razem zapnijcie pasy.'],
    [1, 13, 'Krr... Krr... Krr...'],
    [2, 4, 'Samochód padł. Musimy złapać tramwaj, by dostać się na koncert.'],
    [
      2,
      11,
      'Macie czas do ósmej. Jeśli nie dojedziecie, zamiast koncertu, puszczę waszą starą taśmę DEMO z sali prób.',
    ],
    [5, 5, 'On naprawdę chce to zrobić! Ile wam zajmie dojazd?'],
    [1, 7, 'Brama zamknięta. Nigdzie nie pójdziecie. Po waszej próbie do dziś dzwoni mi w uszach!'],
    [1, 0, 'Za pięć minut mamy tramwaj. Musimy zdążyć! Prosimy...'],
  ],
  [
    [3, 2, 'Mamy klucz, mamy tramwaj. Kto wymyślił kufer bez hamulca? Jakie to ustrojstwo ciężkie.'],
    [3, 1, 'Łap od spodu. Podnosimy na trzy. Raz, dwa...'],
    [3, 2, 'TRZY! Roman, puszczaj, to moja ręka!'],
    [3, 1, 'A to, co właśnie odpadło?'],
    [3, 3, 'Czwarte kółko. Złapałem je. Ktoś ma klucz trzynastkę?'],
    [4, 8, 'Kontrola biletów. Pięciu panów, pięć bilecików. Poproszę ślicznie.'],
    [4, 4, 'O rany! Nie mam biletów. Mam tylko opaski festiwalowe na scenę!'],
    [4, 8, 'Trzeba było myśleć przed wejściem do środka.'],
    [
      4,
      0,
      'Ale my chcemy kupić bilety u Kasownika. Jeszcze jedna wystaje mu z zębów, nie dajcie jej przełknąć!',
    ],
  ],
  [
    ['avenue', 0, 'Marta? Jesteśmy na Placu Rodła. Mamy pięć opasek w mniej więcej stu kawałkach.'],
    [5, 5, 'Idźcie na deptak Bogusława. Zostawiłam zapasowe w klubie, w okienku od ulicy.'],
    [5, 5, 'I odbierzcie tam kwit na kolumny. Kierowca twierdzi, że dostał nowy adres.'],
    ['pub', 2, 'Co to za hałas? Ktoś tu wierci?'],
    ['pub', 1, 'To twoja solówka. Darexxx już robi próbę dźwięku z naszej taśmy DEMO.'],
    [6, 4, 'Widzę okienko i kwit! Aaaa! Król Mew ma nasze opaski... Rykacz, powoli. Nie patrz mu w oczy.'],
    [6, 9, 'Kraaa! Kraaaramba!'],
    [6, 3, 'Lećcie za nim! Ja biorę dużego frytburgera na ostro. Z czosnkowym, jak ostatnio.'],
  ],
  [
    [6, 2, 'Skąd wiedziałeś, że Król Mew jada frytki?'],
    [6, 3, 'W zeszły piątek oddał mi za nie godność i telefon.'],
    ['fries', 1, 'Czytam kwit. „Zwrot kolumn do magazynu. Zlecił DJ Darexxx”. No pięknie. Wrobił nas.'],
    [
      5,
      5,
      'Magazyn jest w schronie pod dworcem. Zdążycie? Bez waszych kolumn nie przebiję się przez jego zestaw.',
    ],
    ['fries', 2, 'Dwie kolumny, pięciu chłopa i trzy kółka. To się nie zepnie.'],
    [7, 3, 'Mam czwarte. Teraz tylko znaleźć kogoś ze spawarką.'],
    ['vault', 0, 'Dzień dobry! My po kolumny!'],
    [7, 10, 'Znowu słyszę „po kolumny”... Pogłos, ciągle pogłos... Chłopie, czas na urlop.'],
    [7, 4, 'To my, panie Pogłos! Jak pan odłoży młot, to przestaniemy krzyczeć!'],
  ],
  [
    [7, 10, 'Trzyma. Teraz możecie tym kufrem nawet po kostce jechać. Tylko omijajcie dziury.'],
    [8, 1, 'Most Długi. Dziesięć minut do ósmej. A ja już słyszę te fatalne nagrania demo na scenie.'],
    [8, 0, 'Przecież ja nie miałem tam jeszcze tekstów!'],
    [8, 4, 'A ja miałem perkusje elektroniczną MIDI i sekretny cowbell.'],
    [2, 11, 'Hahaha! Mój niecny plan się powiedzie. Koncert godbite zostanie odwołany, a zespół ośmieszony.'],
    [8, 2, 'Dobra, chłopaki - biegnijmy! Nie ma czasu do stracenia'],
    [8, 1, 'Będziemy musieli przebić się jeszcze przez całą Łasztownię.'],
    [5, 5, 'Wchodźcie od nabrzeża. Podłączę wasze kolumny z boku sceny. Potem uciszcie DJ DAREXXXa.'],
  ],
  [
    [9, 11, 'Słyszycie? Jestem wszechmocnym djem! Zaraz rozpoczynam mój set techno. Mogę tak grać do rana.'],
    [9, 0, 'Od techno można z nudów zdechnąć. Tylko metal!'],
    [5, 5, 'Zgadzam się. GODBITE! Pokażcie ROCK AND ROLL!'],
    [9, 4, 'Tego już za wiele. Musimy go unieszkodliwić.'],
    [5, 5, 'Arek, rozbij oba głośniki! Jak zobaczysz różowy cień, odskocz!'],
    [9, 1, 'Po szarży DJ DAREXXX łapie zadyszkę. Wtedy go dopadniemy! Kto zniszczy kasetę demo?'],
  ],
  [
    [5, 5, 'Dobra! Mamy mikrofony, możecie już mówić!'],
    [10, 4, 'I w to mi graj! Arek - dajmy czadu!'],
    [10, 0, 'Szczecin! Raz! Dwa! Trzy! Cztery. Ja mówię "SZ", wy mówicie "CZECIN". SZ!!!'],
    [10, 12, 'CZECIN!'],
  ],
  [
    [10, 0, 'Jeszcze raz? Dobra. Tym razem my wam robimy chórki!'],
    [5, 5, 'WOW. Brzmicie świetnie. Publika oszalała.'],
    [10, 2, 'To najlepszy koncert mojego życia'],
    [11, 9, 'Kra?'],
    [11, 13, 'Brrrrum!'],
    [11, 1, 'Chłopaki. Kto z was zamówił mechanika?'],
    [11, 3, 'Ja. Jesteśmy mu winni frytburgera i paszteciki.'],
  ],
];
let story,
  routeIndex = 0,
  showBeat = 0,
  lastPulse = 0;
function comic(id, done) {
  story = { id, page: 0, done };
  setMode('comic');
  startShot();
}
function startShot() {
  story.born = performance.now();
  const [pic, who] = dialogue[story.id][story.page];
  if (who === 13) {
    if (pic === 11) {
      tone(43, 159, 0.6, 0.095, 'sawtooth');
      tone(78, 182, 0.41, 0.06, 'triangle', 0.28);
    } else
      for (let j = 0; j < 3; j++) {
        tone(80, 29, 0.19, 0.15, 'sawtooth', j * 0.38);
        tone(1, 1, 0.1, 0.065, 'noise', j * 0.38);
      }
  } else if (who === 9) {
    tone(920, 1470, 0.18, 0.04);
    tone(1175, 690, 0.28, 0.03, 'square', 0.095);
  } else if (who === 12 && pic === 10) {
    smash(true);
    for (let n of [220, 330, 440, 554]) tone(n, n * 1.04, 0.55, 0.033, 'sawtooth');
  } else if (who === 8) smash(true);
  else if (who === 5) {
    tone(440, 660, 0.085, 0.04);
    tone(880, 990, 0.08, 0.04, 'triangle', 0.08);
  } else tone(182 + who * 11, 310, 0.09, 0.04, 'triangle');
}
function turnPage(skip, back = false) {
  if (back) {
    story.page = Math.max(0, story.page - 1);
    startShot();
    return;
  }
  if (skip || story.page + 1 >= dialogue[story.id].length) {
    story.done();
    return;
  }
  story.page++;
  if (story.id === 0 && story.page === 3) {
    openingShown = true;
    startFilm(0, false, () => {
      setMode('comic');
      startShot();
    });
  } else startShot();
}
function linesOf(text, max = 43) {
  const lines = [''];
  for (let word of text.toUpperCase().split(/ +/)) {
    let row = lines.length - 1;
    if (lines[row].length + word.length + 1 > max) lines.push(word);
    else lines[row] += (lines[row] ? ' ' : '') + word;
  }
  return lines;
}
function comicPortrait(face, x, y, size) {
  const [sx, sy, sw, sh] = frames.faces[face];
  c.drawImage(art.faces, sx, sy, sw, sh, x, y, size, size);
}
function portrait(face, x, y, size, flip = false) {
  if (face >= 12) return;
  c.save();
  c.translate(x + (flip ? size : 0), y);
  if (flip) c.scale(-1, 1);
  const look = fighterArt[band[face]?.id];
  const slot = look ? (dressed(face) ? look.alternatePortrait : look.portrait) : -1;
  if (slot >= 0)
    c.drawImage(
      art.portraits,
      (slot % 3) * 192 + 4,
      Math.floor(slot / 3) * 192 + 4,
      184,
      184,
      0,
      0,
      size,
      size
    );
  else comicPortrait(face, 0, 0, size);
  c.restore();
}
function sceneCard(t, language = gameLanguage) {
  const local = text => tr(text, language);
  const { id, page, born } = story,
    [pic, who, line] = dialogue[id][page],
    age = Math.max(0, t - born);
  const n = dialogue[id].length;
  const tint =
    band[who]?.color ||
    ['#76f1d0', '#ffc85d', '#ffd978', '#ff9956', '#ffdb62', '#80e4ff', '#ff7eac', '#ffc33e', '#f3d171'][
      who - 5
    ];
  const frame = typeof pic === 'number' ? frames.comics[pic] : null;
  const image = frame ? art['comic' + (1 + Math.floor(pic / 4))] : art[pic];
  const src = frame || [0, 0, image.width, image.height];
  const scale = Math.min(W / src[2], H / src[3]),
    w = Math.round(src[2] * scale),
    h = Math.round(src[3] * scale);
  rect(0, 0, W, H, ink);
  // Keep the singer's eyes below the chapter strip in the crowd close-up.
  c.drawImage(image, ...src, Math.floor((W - w) / 2), pic === 10 ? 20 : Math.floor((H - h) / 2), w, h);
  c.save();
  if (pic === 1) {
    c.save();
    c.translate(110, 6);
    engineSmoke(Math.floor(age * 0.065));
    c.restore();
  }
  if (pic === 2 && who === 11)
    label(local(id === 0 ? 'GODBITE / NIEUDANA PRÓBA W KUCHNI' : 'GODBITE / TAŚMA DEMO'), 306, 134, 1, cream);
  if (who === 13 && pic !== 11)
    for (let i = 0; i < 3; i++)
      if (age > 380 * i) label('KRR', 105 + i * 106, 122 - (i % 2) * 13, 2, gold, true, 1);
  if (pic === 11 && who === 13 && age > 120) label(local('BRRRUM!'), 123, 118, 2, gold, true, 1);
  if (pic === 3 && page === 4) {
    const u = ease(age, 0, 2260);
    wheel(60 + 330 * u, 145 - abs(Math.sin(age * 0.009)) * 12 * (1 - u), (330 * u) / (8 * 0.015));
  }
  if (pic === 2 || pic === 9) {
    for (let j = 0; j < 13; j++)
      rect(154 + j * 10, 146 - ((j + Math.floor(age / 180)) % 5) * 2, 6, 2, j % 2 ? '#ff709a' : gold);
  }
  if (pic === 10)
    for (let j = 0; j < 35; j++)
      rect((j * 79 + age * 0.019) % W, (j * 103 + age * 0.036) % 180, 2, 4, [gold, '#fd4566', cream][j % 3]);
  if (pic === 11 && who === 13 && age < 125) ((c.globalAlpha = 0.6), rect(0, 0, W, H, cream));
  if (age < 160) for (let j = 0; j < 17; j++) rect(0, j * 15, W, Math.max(0, 15 - age * 0.1), ink);
  c.restore();
  rect(0, 0, W, 20, '#100d20ae');
  rect(0, 20, W, 1, tint);
  label(local(chaptersFilm[id]), 11, 7, 1, gold, false);
  label(page + 1 + '/' + n, 313, 7);
  label(local('POMIŃ >>'), 391, 7, 1, cream);
  rect(0, 153, W, 90, '#160f20c4');
  rect(0, 153, W, 2, tint);
  const face = who < 12;
  if (face) {
    rect(8, 160, 74, 75, tint);
    rect(9, 161, 72, 73, ink);
    comicPortrait(who, 10, 162, 70);
  }
  const x = face ? 92 : 16,
    rows = linesOf(local(line), face ? 43 : 51);
  const speaker = local(cast[who]);
  label(speaker, x, 162, 1, tint, false);
  rect(x + speaker.length * 6 + 5, 165, 410 - x - speaker.length * 6, 1, '#674351');
  // Enlarge the bitmap as a whole to avoid subpixel strokes.
  const strip = story.strip || (story.strip = document.createElement('canvas'));
  if (story.rendered !== born) {
    strip.width = face ? 260 : 310;
    strip.height = 37;
    const dest = strip.getContext('2d');
    rows.forEach((s, j) => label(s, 1, 3 + j * 12, 1, cream, false, 0, dest));
    story.rendered = born;
  }
  c.drawImage(strip, x, 175, face ? 324 : 395, 48);
  if (page) label(local('< WSTECZ'), x, 230, 1, '#c0bad1', false);
  label('A / ' + local('DALEJ'), 366, 230, 1, gold);
  label('>>', 409 + Math.round(Math.sin(age * 0.008) * 2), 230, 1, gold);
}
function routeMenu() {
  plate('couch');
  rect(0, 0, W, H, '#130d24df');
  label('TOUR DE SZCZECIN', 216, 13, 2, gold, true, 1);
  for (let j = 0; j < 5; j++) {
    let y = 41 + 29 * j,
      available = j <= 1 || book.done & (1 << (j - 1)) || book.done & (1 << j) || book.next?.level === j;
    panel(36, y, 360, 23);
    label(
      (j === routeIndex ? '> ' : '  ') + (j + 1) + ' / ' + chapters[j],
      45,
      y + 8,
      1,
      available ? (j === routeIndex ? gold : cream) : '#9d8c96',
      false
    );
    label(
      !available ? tr('ZABLOKOWANE') : book.done & (1 << j) ? tr('ZAGRAJ PONOWNIE') : tr('GRAJ'),
      340,
      y + 8,
      1,
      available ? gold : '#9d8c96'
    );
  }
  label(tr('WYBÓR ETAPU NIE ZMIENIA ZAPISU TRASY'), 216, 191, 1, cream);
  label(tr('< WRÓĆ'), 58, 219);
  label(tr('KOLEKCJE'), 211, 219, 1, gold);
  label(tr('OPCJE'), 357, 219);
}
let openingShown = false;
// Pixel coordinates were projected with the same north-up transform as the OSM geometry.
const locationIndex = [
  [0, 5, 5],
  [1, 9, 6],
  [2, 2, 2],
  [3, 3, 3],
  [4, 7, 8],
];
let mapStart,
  mapCheckpoint,
  patchView = -1,
  albumUntil = 0;
function showMap(cp) {
  mapCheckpoint = cp;
  mapStart = performance.now();
  setMode('map');
  tone(330, 494, 0.12, 0.064);
  tone(494, 660, 0.19, 0.05, 'triangle', 0.15);
}
function leaveMap() {
  if (mode !== 'map') return;
  const cp = mapCheckpoint;
  if (!cp.wave && !cp.second && !cp.headliner && (cp.level || !openingShown))
    startFilm(cp.level, false, () => launch(cp));
  else launch(cp);
  openingShown = false;
}
function cityMap(n, age, room = 0) {
  const index = locationIndex[n][room],
    point = cityPoints[index],
    mint = '#75f8cc';
  const t = clamp((age - 490) / 2150, 0, 1),
    z = t * t * (3 - 2 * t),
    scale = 0.184 + z * 0.32;
  const cx = 1210 + (point[4] - 1210) * z,
    cy = 1030 + (point[5] - 1030) * z;
  // Ease the viewing angle up as the camera gets closer. Keep all five stops above the legend.
  const vertical = 0.148 + z * 0.356;
  const dx = 214 - scale * cx,
    dy = 114 + 11 * z - vertical * cy;
  c.save();
  c.imageSmoothingEnabled = true;
  c.drawImage(art.szczecin, dx, dy, art.szczecin.width * scale, art.szczecin.height * vertical);
  c.restore();
  const x = dx + point[4] * scale,
    y = dy + point[5] * vertical;
  if (z > 0.52) {
    c.save();
    c.globalAlpha = portion(z, 0.52, 0.9);
    const labels = [];
    for (const j of [5, 6, 8, 10, 11, 12, 13, 14, 15]) {
      const [place, , , , px, py] = cityPoints[j],
        txt = tr(place),
        u = dx + px * scale,
        v = dy + py * vertical;
      const w = txt.length * 3 + 4;
      if (u < w || u > W - w || v < 53 || v > 187 || (abs(u - x) < w + 16 && v > y - 36 && v < y + 24))
        continue;
      if (labels.some(([a, b, r]) => abs(a - u) < r + w && abs(b - v) < 26)) continue;
      if (
        cityPoints
          .slice(0, 5)
          .some((a, k) => k !== n && abs(dx + a[4] * scale - u) < w + 7 && abs(dy + a[5] * vertical - v) < 12)
      )
        continue;
      labels.push([u, v, w]);
      oval(u, v, 3, 3, ink);
      oval(u, v, 1, 1, mint);
      rect(u - w, v - 17, w * 2, 12, '#150d22df');
      label(txt, u, v - 15, 1, cream);
    }
    c.restore();
  }
  for (let j = 0; j < 5; j++) {
    if (n === j) continue;
    const a = cityPoints[j],
      u = dx + a[4] * scale,
      v = dy + a[5] * vertical;
    oval(u, v, 7, 7, ink);
    label(String(j + 1), u, v - 4, 1, j < n ? mint : cream);
  }
  c.save();
  c.strokeStyle = gold;
  c.lineWidth = 1.5;
  const pulse = (age % 950) / 950;
  c.globalAlpha = 1 - pulse;
  c.beginPath();
  c.ellipse(x, y, 9 + 22 * pulse, 5 + 14 * pulse, 0, 0, Math.PI * 2);
  c.stroke();
  c.restore();
  oval(x, y, 6, 3, ink);
  oval(x, y, 4, 2, gold);
  const drop = 24 * (1 - clamp(age / 450, 0, 1)) ** 2;
  c.save();
  c.translate(Math.round(x), Math.round(y - drop));
  for (let k = 0; k < 16; k++) rect(-1 - k * 0.53, -k - 1, 2 + 1.06 * k, 2, ink);
  for (let k = 2; k < 16; k++) rect(-k * 0.47, -k - 1, k * 0.94, 2, '#ef423b');
  oval(0, -19, 12, 12, ink);
  oval(0, -19, 10, 10, '#ef423b');
  oval(0, -19, 7, 7, gold);
  label(String(n + 1), 0, -23, 1, cream);
  c.restore();
  panel(8, 8, 138, 36);
  label('SZCZECIN', 17, 12, 2, gold, false, 1);
  label(tr('TRASA GODBITE  /  0') + (n + 1), 17, 32, 1, cream, false);
  panel(393, 8, 30, 42);
  label('N', 408, 14, 1, cream);
  for (let j = 0; j < 16; j++) {
    rect(408 - j * 0.48, 24 + j, 1 + j * 0.48, 1, cream);
    rect(409, 24 + j, 1 + j * 0.48, 1, '#fa4a41');
  }
  const name = index === 0 ? tr('OSIEDLE NIEBUSZEWO') : tr(point[0]);
  rect(0, 193, W, 50, '#140f21f2');
  rect(0, 193, W, 1, gold);
  label(name, 11, 200, 2, gold, false, 1);
  label(point[3].toFixed(5) + ' N  /  ' + point[2].toFixed(5) + ' E', 11, 218, 1, mint, false);
  label(tr('DALEJ >'), 386, 209, 1, cream);
  c.save();
  c.font = '7px monospace';
  c.fillStyle = '#efe1d2';
  c.fillText('© OpenStreetMap contributors  /  openstreetmap.org/copyright', 11, 237);
  c.restore();
  rect(0, 241, 432 * clamp(age / 3950, 0, 1), 2, mint);
}
const outfitNames = [tr('SEN'), tr('ELEGANT'), tr('GARNITUR W KROPKI'), tr('DRES'), tr('KOŃ W PŁASZCZU')];
function patch(j, x, y, size) {
  const [, , w, h] = frames.patches[j],
    width = size * Math.min(1, w / h);
  sprite('patches', j, x, y + (width * h) / w / 2, width);
}
function showPatch(j) {
  rect(0, 0, W, H, '#100921e8');
  label(tr('WLEPKA GODBITE'), 216, 15, 2, gold, true, 1);
  patch(j, 216, 103, 130);
  label(chapters[j] + '  /  ' + stageCount(book.done) + '/5', 216, 178);
  label(tr('<  WRÓĆ'), 216, 211, 1, gold);
}
function album() {
  background(0, 20);
  rect(0, 0, W, H, '#120b21ed');
  const mint = '#78efc3',
    muted = '#c8adca';
  label(tr('WLEPKI'), 102, 10, 2, gold, true, 1);
  label(tr('PŁYTY GODBITE'), 311, 10, 2, mint, true, 1);
  label(tr('POKONAJ BOSSA ETAPU'), 103, 33);
  label(tr('ZNAJDŹ I POSŁUCHAJ'), 315, 33);
  for (let j = 0; j < 5; j++) {
    const y = 49 + j * 25,
      bit = 1 << j,
      got = book.done & bit,
      rec = book.discs & bit;
    rect(8, y, 191, 22, got ? '#583040' : '#30223b');
    rect(8, y, 3, 22, got ? gold : '#7e607e');
    if (got) patch(j, 23, y + 11, 22);
    else outfitLock(18, y + 5);
    label(chapters[j], 43, y + 8, 1, got ? gold : muted, false);
    if (got) label('>', 186, y + 8, 1, gold);
    rect(206, y, 218, 22, rec ? '#183d42' : '#30223b');
    label(String(j + 1), 216, y + 8, 1, mint);
    if (rec) sprite('covers', j, 236, y + 21, 20);
    else outfitLock(231, y + 5);
    label(rec ? records[j].title.toUpperCase() : discHints[j], 250, y + 8, 1, rec ? cream : muted, false);
    if (rec) label('>', 415, y + 8, 1, gold);
  }
  label(stageCount(book.done) + '/5', 103, 178, 1, gold);
  label(stageCount(book.discs) + '/5', 315, 178, 1, mint);
  label(tr('NA KAŻDYM ETAPIE CZEKA WLEPKA I PŁYTA'), 216, 195);
  label('< MENU', 52, 222);
  if (book.done & 16) label(tr('OBEJRZYJ KONCERT PONOWNIE >'), 318, 222, 1, gold);
  else label(tr('UKOŃCZ ETAP 5, BY POWTÓRZYĆ KONCERT'), 309, 222, 1, muted);
  if (performance.now() < albumUntil) showPatch(patchView);
}
function concert() {
  setMode('concert');
  showBeat = -1;
  lastPulse = 0;
}
function concertBeat() {
  const n = showBeat % 16,
    bar = showBeat >> 4;
  if (n % 4 === 0) musicTone(135, 36, 0.25, 0.19, 'sine');
  if (n % 4 === 2) {
    musicTone(1, 1, 0.16, 0.095, 'noise');
    musicTone(185, 72, 0.16, 0.11, 'triangle');
  }
  const note = [55, 65, 73, 55, 82, 73, 65, 49][bar];
  if (n % 2 === 0) {
    musicTone(note, note, 0.36, 0.069, 'square');
    musicTone(note * 3, note * 3, 0.22, 0.036, 'sawtooth');
  }
  if (n % 4 === 1) musicTone(note * [4, 6, 8, 7][n >> 2], note * 4, 0.31, 0.05, 'triangle');
}
function drumKit(x, y, t) {
  // Separate cymbal pivots keep the feet and the bass drum planted.
  c.save();
  c.translate(x - 54, y - 54);
  c.scale(108 / 396, 54 / 197);
  c.drawImage(art.details, 0, 254, 396, 163, 0, 34, 396, 163);
  for (const side of [0, 1]) {
    const cx = side ? 309 : 80;
    const age = (t + side * 270) % 540;
    c.save();
    c.translate(cx, 34);
    c.rotate(Math.sin(age * 0.044) * 0.09 * Math.exp(-age / 160));
    c.drawImage(art.details, side * 198, 220, 198, 34, side * 198 - cx, -34, 198, 34);
    c.restore();
  }
  c.restore();
}
function audience(t) {
  const heads = [
    'hair',
    'punk',
    'bandana',
    'hawk',
    'punk',
    'hair',
    'hawk',
    'bandana',
    'hair',
    'punk',
    'hawk',
  ];
  for (let i = 0; i < 22; i++) {
    const phase = (t * Math.PI) / 540 + i * 2.7;
    const x = i * 21 + Math.sin(phase * 0.5) * 3;
    const y = 228 + Math.sin(phase) * 3;
    const d = i % 3 === 0 ? -1 : 1;
    if (i % 3 !== 1)
      detail(
        i % 2 ? 'fist' : 'horns',
        x + 9 * d,
        y - 3,
        13,
        0.24 + 0.25 * Math.sin(phase),
        0.5,
        1,
        d,
        36 + Math.round(6 * Math.sin(phase))
      );
    detail(heads[i % heads.length], x, y, 30 + (i % 3) * 2, 0.1 * Math.cos(phase), 0.5, 1, d);
  }
}
function live(t) {
  const recording =
    soundtrack?.index === encoreSong &&
    !soundtrack.player.error &&
    (!soundtrack.player.paused || soundtrack.player.ended)
      ? soundtrack.player
      : null;
  // 32 beats in the 21.2 second recording, four animation steps per beat.
  if (recording || t - lastPulse >= 135) {
    lastPulse = t;
    showBeat = recording
      ? recording.ended
        ? 128
        : Math.floor((recording.currentTime * 128) / 21.2)
      : showBeat + 1;
    if (showBeat >= 128) {
      comic(7, () => setMode('album'));
      return;
    }
    if (book.music === 'arcade') concertBeat();
  }
  plate('live');
  for (let i = 0; i < 7; i++) {
    const x = i * 76 - 14;
    for (let j = 0; j < 20; j++)
      rect(
        x + j * 3 * Math.sin(t * 0.002 + i) - j,
        36 + j * 7,
        4 + j * 2,
        7,
        ['#ffd45531', '#fb479d35', '#71fff63a'][(i + (showBeat >> 2)) % 3]
      );
  }
  const b = showBeat % 4;
  for (const i of [4, 1, 3, 2, 0]) {
    const x = [216, 65, 363, 285, 142][i],
      floor = [215, 204, 205, 186, 172][i];
    const y = floor - (i === 2 && b === 2 ? 10 : b * 2);
    shadow(x, floor, 55);
    man(
      i === 4 ? [19, 5, 11, 19][b] : [19, 19, 11, 12][(b + i) % 4],
      x,
      y,
      x < 225 ? 1 : -1,
      i === 4 ? 0.82 : 0.97,
      band[i].id
    );
    if (i === 4) drumKit(x, 181, t);
  }
  audience(t);
  for (let i = 0; i < 50; i++)
    rect(
      (i * 73 + Math.floor(t / 35)) % W,
      (i * 123 + Math.floor(t / 14)) % H,
      2,
      4,
      [gold, cream, '#fc4944'][i % 3]
    );
  label('GODBITE', 216, 21, 4, gold, true, 2);
  label(tr('ŁASZTOWNIA  /  NA ŻYWO'), 216, 59);
  rect(0, 218, 432, 25, '#1b1024de');
  label(tr('DZIĘKI SZCZECIN!'), 178, 227, 1, gold);
  label(tr('DALEJ >'), 386, 227);
}
function selectRun(cp, standalone) {
  retry = false;
  practice = standalone;
  pending = cp;
  selected = cp.selected;
  setMode('select');
}
function routePick(j) {
  if (j === 0 || j === 1 || book.done & (1 << (j - 1)) || book.done & (1 << j) || book.next?.level === j) {
    routeIndex = j;
    selectRun({ selected, level: j, wave: 0, score: 0, noise: j ? 2 : 1 }, true);
  } else tone(100, 50, 0.12, 0.08);
}
function specialUI(x, y) {
  if (mode === 'results') {
    if (x >= 0 && x < W && y >= 0 && y < H) finishRoom();
    return true;
  }
  if (mode === 'cinema') {
    skipFilm();
    return true;
  }
  if (mode === 'map') {
    leaveMap();
    return true;
  }
  if (mode === 'title') {
    if (y >= 139 && y < 171 && x >= 126 && x <= 306) {
      openRecords();
      return true;
    }
    openingShown = false;
    if (y > 210) {
      if (x < 200) setMode('routes');
      else setMode('album');
    } else if (book.next && x > 214 && y > 166) selectRun(book.next, false);
    else comic(0, () => selectRun({ selected, level: 0, wave: 0, score: 0, noise: 1 }, false));
  } else if (mode === 'comic') turnPage(y < 31 && x > 346, y > 214 && x < 186);
  else if (mode === 'routes') {
    if (y > 201) {
      if (x < 112) setMode('title');
      else if (x < 287) setMode('album');
      else openOptions();
    } else if (y >= 38 && y < 184) routePick(Math.floor((y - 38) / 29));
  } else if (mode === 'album') {
    if (performance.now() < albumUntil) {
      albumUntil = 0;
      return true;
    }
    if (y >= 207) {
      if (x < 171) setMode('title');
      else if (book.done & 16) concert();
    } else if (y >= 49 && y < 174) {
      const n = Math.floor((y - 49) / 25);
      if (x >= 206) openRecords(n);
      else {
        if (book.done & (1 << n)) {
          patchView = n;
          albumUntil = performance.now() + 3600;
        }
      }
    }
  } else if (mode === 'concert') {
    if (y > 193 || showBeat >= 32) comic(7, () => setMode('album'));
  } else return false;
  return true;
}
function mirror() {
  document.documentElement.classList.toggle('lefty', book.mirror);
}
mirror();
