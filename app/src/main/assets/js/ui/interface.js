// Register before the game's window input handlers.
(() => {
  const root = document.documentElement;
  root.lang = gameLanguage;
  const language = document.getElementById('language');
  const other = gameLanguage === 'pl' ? 'en' : 'pl';
  language.lang = other;
  language.textContent = other.toUpperCase();
  language.setAttribute('aria-label', other === 'en' ? 'Switch to English' : 'Zmień na polski');
  language.onclick = () => {
    // Only the title screen exposes this button. Rebuild all localized data on load.
    try {
      localStorage.setItem('godbite.language', other);
      if (location.hash.startsWith('#lang='))
        history.replaceState(null, '', location.pathname + location.search);
    } catch {
      location.hash = 'lang=' + other;
    }
    location.reload();
  };
  if (gameLanguage === 'en') {
    for (const element of document.querySelectorAll('main [aria-label]')) {
      element.setAttribute('aria-label', tr(element.getAttribute('aria-label')));
    }
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const key = node.data.trim();
      if (key) node.data = node.data.replace(key, tr(key));
    }
  }
  const viewport = window.visualViewport;
  const guide = document.getElementById('guide');
  const options = document.getElementById('options');
  const side = document.getElementById('handedness');
  const music = document.getElementById('music');
  const effects = document.getElementById('effects');
  const vibration = document.getElementById('vibration');
  const boxes = document.getElementById('hitboxes');
  const help = document.getElementById('keysHelp');
  const full = document.getElementById('fullGame');
  const fullToggle = document.getElementById('fullToggle');
  function resize() {
    root.style.setProperty('--vw', (viewport?.width || innerWidth) + 'px');
    root.style.setProperty('--vh', (viewport?.height || innerHeight) + 'px');
  }
  viewport?.addEventListener('resize', resize);
  window.addEventListener('resize', resize);
  resize();

  function syncFullscreen() {
    const available = !!(document.fullscreenEnabled && root.requestFullscreen);
    root.classList.toggle('has-fullscreen', available);
    full.hidden = fullToggle.hidden = !available;
    fullToggle.setAttribute('aria-pressed', String(!!document.fullscreenElement));
    full.textContent = document.fullscreenElement ? tr('ZMNIEJSZ') : tr('PEŁNY EKRAN');
    resize();
  }
  document.addEventListener('fullscreenchange', syncFullscreen);
  syncFullscreen();
  full.onclick = fullToggle.onclick = async event => {
    event.currentTarget.blur();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen({ navigationUI: 'hide' });
    } catch {
      syncFullscreen();
    }
  };
  function syncOptions() {
    side.querySelector('strong').textContent = book.mirror ? tr('PO LEWEJ') : tr('PO PRAWEJ');
    music.querySelector('strong').textContent = book.music ? book.music.toUpperCase() : tr('WYŁ.');
    for (const button of [effects, vibration, boxes]) {
      const enabled = book[button.id];
      button.setAttribute('aria-pressed', String(enabled));
      button.querySelector('strong').textContent = enabled ? tr('WŁ.') : tr('WYŁ.');
    }
  }
  function toggleSetting(name) {
    if (name === 'music') {
      book.music = !book.music ? 'arcade' : book.music === 'arcade' ? 'godbite' : false;
      syncSoundtrack();
    } else book[name] = !book[name];
    if (name === 'mirror') mirror();
    if (name === 'music' || name === 'effects') syncChannel(name);
    save();
    syncOptions();
  }
  side.onclick = () => toggleSetting('mirror');
  music.onclick = () => toggleSetting('music');
  effects.onclick = () => toggleSetting('effects');
  vibration.onclick = () => {
    toggleSetting('vibration');
    rumble(book.vibration ? 'block' : null);
  };
  boxes.onclick = () => toggleSetting('hitboxes');
  const phone =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    matchMedia('(hover:none) and (pointer:coarse)').matches;
  root.classList.toggle('phone', phone);
  const leave = document.getElementById('leaveGame');
  const close = document.getElementById('closeOptions');
  window.openOptions = () => {
    if (options.open) return;
    if (mode === 'play') setMode('paused');
    const paused = mode === 'paused';
    leave.hidden = !paused;
    document.getElementById('optionsTitle').textContent = paused ? tr('PAUZA') : tr('OPCJE');
    close.firstChild.nodeValue = paused ? tr('WZNÓW') : tr('WRÓĆ');
    document.activeElement?.blur();
    syncOptions();
    options.showModal();
    help.focus();
  };
  document.getElementById('optionsButton').onclick = window.openOptions;
  function dismiss() {
    options.close();
    if (mode === 'paused') resume();
  }
  close.onclick = dismiss;
  options.oncancel = e => {
    e.preventDefault();
    dismiss();
  };
  leave.onclick = () => {
    options.close();
    setMode('title');
  };
  const library = document.getElementById('library');
  const shelf = library.querySelector('footer');
  let position = 0;
  // Android WebView may deliver the opening tap's click to a newly shown link.
  let pressedInLibrary = false;
  library.addEventListener(
    'pointerdown',
    () => {
      pressedInLibrary = true;
    },
    true
  );
  library.addEventListener(
    'click',
    event => {
      if (event.detail && !pressedInLibrary) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      pressedInLibrary = false;
    },
    true
  );
  function selectRecord(i) {
    position = (i + records.length) % records.length;
    const current = listeningOrder[position];
    const r = records[current];
    const cover = document.getElementById('cover');
    cover.getContext('2d').drawImage(art.covers, ...frames.covers[current], 0, 0, 320, 320);
    cover.setAttribute('aria-label', tr('Okładka ') + r.title);
    document.getElementById('release').textContent = 'GODBITE / ' + r.year + ' / ' + r.kind.toUpperCase();
    document.getElementById('discName').textContent = r.title;
    document.getElementById('found').textContent =
      book.discs & (1 << current)
        ? tr('✓ W kolekcji · ') + chapters[current]
        : tr('Znajdź w grze · ') + chapters[current] + ' / ' + discHints[current];
    const links = document.getElementById('recordLinks');
    links.replaceChildren();
    for (const [name, url] of Object.entries(r.links)) {
      const link = document.createElement('a');
      link.textContent = name + ' ↗';
      link.href = url;
      link.rel = 'noopener noreferrer';
      link.target = location.hostname === 'godbite.invalid' ? '_self' : '_blank';
      links.append(link);
    }
    for (const [j, button] of [...shelf.children].entries())
      button.setAttribute('aria-pressed', String(j === position));
  }
  window.openRecords = (stage = listeningOrder[0]) => {
    if (!shelf.childElementCount)
      listeningOrder.forEach((index, j) => {
        const r = records[index];
        const button = document.createElement('button');
        button.textContent = r.year;
        button.setAttribute('aria-label', r.title + ', ' + r.year);
        button.onclick = () => selectRecord(j);
        shelf.append(button);
      });
    selectRecord(listeningOrder.indexOf(stage));
    pressedInLibrary = false;
    library.showModal();
    shelf.children[position].focus();
    library.scrollTop = 0;
  };
  document.getElementById('listen').onclick = () =>
    window.openRecords(
      mode === 'paused'
        ? book.music === 'godbite'
          ? records.findIndex(r => r.id === (level === 4 ? 'the-aristocrats' : 'mir'))
          : level
        : undefined
    );
  document.getElementById('shelve').onclick = () => library.close();
  document.getElementById('privacy').onclick = () => {
    const url = 'https://horacy.github.io/GOD/privacy_policy/godbite.html#' + gameLanguage;
    if (location.hostname === 'godbite.invalid') location.assign(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  };
  window.androidBack = () => {
    if (guide.open) guide.close();
    else if (library.open) library.close();
    else if (options.open) dismiss();
    else if (mode === 'title') return false;
    else if (mode === 'play') window.pauseFight();
    else window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' }));
    return true;
  };
  function toggleGuide() {
    if (guide.open) return guide.close();
    window.pauseFight?.();
    showMoves(phone);
    guide.scrollTop = 0;
    guide.showModal();
  }
  help.onclick = toggleGuide;
  document.getElementById('closeGuide').onclick = () => guide.close();
  window.addEventListener('pointerdown', event => {
    if (library.open || guide.open || options.open || event.target.closest('#tools'))
      event.stopImmediatePropagation();
  });
  window.addEventListener('keydown', event => {
    if (library.open) {
      event.stopImmediatePropagation();
      if (['ArrowLeft', 'ArrowRight'].includes(event.code) || /^[1-5]$/.test(event.key)) {
        event.preventDefault();
        selectRecord(
          /^[1-5]$/.test(event.key) ? Number(event.key) - 1 : position + (event.code === 'ArrowLeft' ? -1 : 1)
        );
        shelf.children[position].focus();
      }
      return;
    }
    const shortcut = !event.ctrlKey && !event.metaKey && !event.altKey;
    if (guide.open && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
      document.getElementById(event.code === 'ArrowLeft' ? 'prevMove' : 'nextMove').click();
    } else if (options.open && !guide.open && mode === 'paused' && ['KeyP', 'KeyQ'].includes(event.code)) {
      if (!event.repeat) event.code === 'KeyQ' ? leave.click() : dismiss();
    } else if (shortcut && ['KeyH', 'KeyM', 'KeyE', 'KeyO'].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat && document.body.className) {
        if (event.code === 'KeyH') toggleGuide();
        if (event.code === 'KeyM') toggleSetting('music');
        if (event.code === 'KeyE') toggleSetting('effects');
        if (event.code === 'KeyO' && !guide.open) {
          if (options.open) dismiss();
          else if (['title', 'routes', 'paused', 'play'].includes(mode)) window.openOptions();
        }
      }
    } else if (options.open && !guide.open && ['ArrowDown', 'ArrowUp'].includes(event.code)) {
      event.preventDefault();
      const items = [...options.querySelectorAll('button:not([hidden])')];
      const step = event.code === 'ArrowDown' ? 1 : -1;
      items[(items.indexOf(document.activeElement) + items.length + step) % items.length].focus();
    } else if (!guide.open && !options.open && !event.target.closest?.('#tools')) return;
    event.stopImmediatePropagation();
  });
})();
