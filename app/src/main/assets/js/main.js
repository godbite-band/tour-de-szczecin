'use strict';
window.syncGameMusic = syncSoundtrack;
document.addEventListener('visibilitychange', syncSoundtrack);
function unlockMusic() {
  wake();
  syncSoundtrack();
}
window.addEventListener('pointerdown', unlockMusic, true);
// Touch activation is granted on pointerup in mobile browsers.
window.addEventListener('pointerup', unlockMusic, true);
window.addEventListener('keydown', unlockMusic, true);
let last = 0,
  elapsed = 0;
function frame(t) {
  // Help can open before play, when pauseFight() has no active fight to pause.
  if ((mode === 'map' || mode === 'cinema') && $('guide').open) {
    if (mode === 'map') mapStart += t - last;
    else projection.last = t;
    last = t;
    requestAnimationFrame(frame);
    return;
  }
  elapsed += Math.min(83, t - last) * playSpeed();
  last = t;
  while (elapsed >= 1000 / 60) {
    elapsed -= 1000 / 60;
    if (mode === 'play') update();
  }
  if (mode === 'title') menu(t);
  else if (mode === 'select') selection(t);
  else if (mode === 'routes') routeMenu();
  else if (mode === 'map') {
    cityMap(mapCheckpoint.level, t - mapStart, mapCheckpoint.wave);
    if (t - mapStart >= 3950) leaveMap();
  } else if (mode === 'cinema') filmFrame(t);
  else if (mode === 'results') drawResults(results, t - results.started);
  else if (mode === 'album') album();
  else if (mode === 'concert') live(t);
  else if (mode === 'comic') sceneCard(t);
  else {
    scene();
    if (mode === 'play') {
      riff();
      const busy =
        stun ||
        world.intro ||
        p.act === 'star' ||
        p.act === 'hurt' ||
        world.steam > 0 ||
        (world.crate > 20 && world.crate < 90) ||
        enemies.some(e => ['aim', 'warn', 'rush', 'swing', 'dive'].includes(e.state));
      playAmbience(level, Math.round(cam / W), world.brake, busy);
    } else if (mode !== 'paused') overlay();
  }
  requestAnimationFrame(frame);
}
rect(0, 0, W, H, ink);
label('GODBITE', 216, 112, 3, gold);
const audioReady = loadAudio();

function loadImage([key, path]) {
  return new Promise((resolve, reject) => {
    const image = (art[key] = new Image());
    image.onload = resolve;
    image.onerror = () => reject(new Error('Missing image: ' + path));
    image.src = window.gameImages?.[path] || path;
  });
}
Promise.all(Object.entries(imagePaths).map(loadImage))
  .then(() => {
    setMode('title');
    requestAnimationFrame(frame);
  })
  .catch(error => {
    console.error(error);
    label(tr('BŁĄD GRAFIKI'), 216, 157);
  });
