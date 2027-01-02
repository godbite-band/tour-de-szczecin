'use strict';
window.pauseFight = () => {
  if (mode === 'play') window.openOptions();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseFight();
});
window.addEventListener('blur', () => pauseFight());
const touches = new Map(),
  keys = new Set(),
  stick = $('stick'),
  knob = $('knob');
let joystick = null;
function resetPad() {
  touches.clear();
  keys.clear();
  joystick = null;
  knob.style.transform = '';
  document.querySelectorAll('button').forEach(b => b.classList.remove('down'));
}
function begin(a) {
  if (a === 'pause') {
    pauseFight();
    return;
  }
  if (!held[a]) buffer(a);
  held[a] = true;
  $(a).classList.add('down');
}
function release(a) {
  if (a && ['hit', 'jump', 'star', 'dodge'].includes(a)) {
    held[a] = false;
    $(a).classList.remove('down');
  }
}
function steer(ev) {
  let b = stick.getBoundingClientRect(),
    x = ev.clientX - b.left - b.width / 2,
    y = ev.clientY - b.top - b.height / 2;
  const r = b.width * 0.34,
    angle = (Math.round((Math.atan2(y, x) * 4) / Math.PI) * Math.PI) / 4;
  axis =
    Math.hypot(x, y) < r * 0.22
      ? { x: 0, y: 0 }
      : { x: Math.round(Math.cos(angle)), y: Math.round(Math.sin(angle)) };
  const travel = r / Math.max(1, Math.hypot(axis.x, axis.y));
  knob.style.transform =
    'translate(' + axis.x * travel * (book.mirror ? -1 : 1) + 'px,' + axis.y * travel + 'px)';
}
// A tap that opens a modal must finish on the canvas before its links become active.
let menuTap;
window.addEventListener('click', ev => {
  const tap = menuTap;
  menuTap = null;
  if (tap && tap.mode === mode && tap.target === ev.target) specialUI(tap.x, tap.y);
});
window.addEventListener('pointercancel', () => {
  menuTap = null;
});
window.addEventListener('pointerdown', ev => {
  menuTap = null;

  const b = canvas.getBoundingClientRect(),
    y = ((ev.clientY - b.top) * H) / b.height,
    x = ((ev.clientX - b.left) * W) / b.width;
  if (mode === 'title' || mode === 'album') {
    menuTap = { mode, x, y, target: ev.target };
    return;
  }
  ev.preventDefault();
  if (mode !== 'play') {
    if (specialUI(x, y)) return;
    else if (mode === 'select') {
      if (x >= 16 && x < 416 && y >= 32 && y <= 148) choose(Math.floor((x - 16) / 80));
      else if (y >= 194 && y < 215) changeOutfit();
      else if (y >= 215 && y <= 243) {
        if (x >= 114 && x <= 318) resume();
        else if (x < 110) setMode(retry ? 'lost' : 'title');
      }
    } else if (x > 95 && x < 337) {
      if (y >= 180 && y < 213) setMode('title');
      else if (y >= 135 && y < 180) resume();
    }
    return;
  }
  const button = ev.target.closest('button');
  if (button) {
    touches.set(ev.pointerId, button.id);
    begin(button.id);
  } else if (
    (book.mirror ? ev.clientX > innerWidth * 0.58 : ev.clientX < innerWidth * 0.42) &&
    joystick === null
  ) {
    joystick = ev.pointerId;
    steer(ev);
  }
});
window.addEventListener('pointermove', ev => {
  if (ev.pointerId === joystick) steer(ev);
});
function up(ev) {
  if (ev.pointerId === joystick) {
    axis = { x: 0, y: 0 };
    joystick = null;
    knob.style.transform = '';
  }
  const a = touches.get(ev.pointerId);
  touches.delete(ev.pointerId);
  releaseIfUnused(a);
}
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
window.addEventListener('contextmenu', ev => ev.preventDefault());
const codes = {
  ControlLeft: 'hit',
  ControlRight: 'hit',
  Space: 'jump',
  AltLeft: 'dodge',
  AltRight: 'dodge',
  KeyZ: 'star',
  KeyA: 'hit',
  KeyJ: 'jump',
  KeyK: 'jump',
  KeyU: 'dodge',
  KeyI: 'star',
};
function releaseIfUnused(action) {
  if (action && ![...keys].some(code => codes[code] === action) && ![...touches.values()].includes(action))
    release(action);
}
function arrows() {
  if (joystick !== null) return;
  axis = {
    x: +keys.has('ArrowRight') - keys.has('ArrowLeft'),
    y: +keys.has('ArrowDown') - keys.has('ArrowUp'),
  };
}
window.addEventListener('keydown', e => {
  // Prevent the same Escape from cancelling the dialog it just opened.
  if (mode === 'play' && (e.key === 'Escape' || e.code === 'Escape')) {
    e.preventDefault();
    if (!e.repeat) pauseFight();
    return;
  }
  if (mode === 'play' && (codes[e.code] || e.code.startsWith('Arrow'))) e.preventDefault();
  if (e.repeat) return;

  if (mode === 'title') {
    if (e.code === 'KeyL') openRecords();
    if (e.code === 'KeyT') setMode('routes');
    if (e.code === 'KeyB') setMode('album');
    if (e.code === 'Enter' || e.code === 'Space') specialUI(book.next ? 310 : 130, 185);
    return;
  }
  if (mode === 'routes') {
    if (e.code === 'ArrowUp') routeIndex = (routeIndex + 4) % 5;
    if (e.code === 'ArrowDown') routeIndex = (routeIndex + 1) % 5;
    if (/^[1-5]$/.test(e.key)) routePick(+e.key - 1);
    if (e.code === 'Enter') routePick(routeIndex);
    if (e.code === 'Escape') setMode('title');
    return;
  }
  if (mode === 'results') {
    if (['Escape', 'Enter', 'Space'].includes(e.code) || codes[e.code] === 'hit') finishRoom();
    return;
  }
  if (mode === 'cinema') {
    if (['Escape', 'Enter', 'Space'].includes(e.code)) skipFilm();
    return;
  }
  if (mode === 'map') {
    if (codes[e.code] === 'hit') e.preventDefault();
    if (codes[e.code] === 'hit' || ['Escape', 'Enter', 'Space'].includes(e.code)) leaveMap();
    return;
  }
  if (mode === 'comic') {
    if (codes[e.code] === 'hit') {
      e.preventDefault();
      turnPage(false);
      return;
    }
    if (['ArrowLeft', 'Backspace'].includes(e.code)) turnPage(false, true);
    if (['ArrowRight', 'Escape', 'Enter', 'Space'].includes(e.code)) turnPage(e.code === 'Escape');
    return;
  }
  if (mode === 'album' || mode === 'concert') {
    if (mode === 'album' && /^[1-5]$/.test(e.key)) openRecords(+e.key - 1);

    if (e.code === 'Escape' || e.code === 'Enter') specialUI(e.code === 'Escape' ? 55 : 345, 219);
    return;
  }
  if (mode === 'select') {
    if (e.code === 'KeyG') changeOutfit();
    if (['ArrowLeft', 'KeyA'].includes(e.code)) choose(selected - 1);
    if (['ArrowRight', 'KeyD'].includes(e.code)) choose(selected + 1);
    if (/^[1-5]$/.test(e.key)) choose(Number(e.key) - 1);
    if (e.code === 'Escape') setMode(retry ? 'lost' : 'title');
    if (e.code === 'Enter' || e.code === 'Space') resume();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === 'lost') setMode('title');
    else mode === 'paused' ? resume() : pauseFight();
    return;
  }
  if (mode === 'paused' && e.code === 'KeyQ') {
    setMode('title');
    return;
  }
  if (mode !== 'play') {
    if (e.code === 'Enter' || e.code === 'Space') resume();
    return;
  }
  if (codes[e.code] || e.code.startsWith('Arrow')) keys.add(e.code);
  arrows();
  if (codes[e.code]) begin(codes[e.code]);
});
window.addEventListener('keyup', e => {
  if (!keys.delete(e.code)) return;
  e.preventDefault();
  arrows();
  releaseIfUnused(codes[e.code]);
});
