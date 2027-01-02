'use strict';
const $ = id => document.getElementById(id),
  clamp = (n, a, b) => Math.max(a, Math.min(n, b)),
  abs = Math.abs;
const W = 432,
  H = 243,
  lanes = [181, H - 10];
let mode = 'loading',
  p,
  enemies,
  objects,
  fx,
  wave,
  left,
  cam,
  score,
  stun,
  shake,
  cleared,
  tick,
  focus,
  notice;
let held = {},
  press = {},
  axis = { x: 0, y: 0 },
  commands = {};
let selected = 0;
let level = 0,
  checkpoint,
  practice = false,
  world,
  pending = null;
function setMode(m) {
  syncFallVoice(m);
  if (m !== 'play') {
    stopAmbience();
    stopLine();
  }
  rumble(null);
  if (m === 'select') alternatePreview = savedOutfit(selected);
  mode = m;
  globalThis.syncGameMusic?.();
  document.body.className = m;
  if (p) {
    p.weaponPress = p.pickupPress = null;
    p.edgeBuffer = p.charge = p.turn = p.backUntil = p.guardGrace = 0;
    p.finish = p.blocked = p.usedHit = false;
  }
  held = {};
  press = {};
  commands = {};
  axis = { x: 0, y: 0 };
  resetPad();
}
