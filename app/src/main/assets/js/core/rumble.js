'use strict';
// Alternating duration (ms) and amplitude. Zero amplitude is a rest.
const pulses = {
  grip: [11, 125, 18, 0, 15, 84],
  toss: [14, 94, 34, 0, 25, 196],
  wall: [18, 160, 20, 0, 8, 90],
  tap: [12, 85],
  kick: [19, 148],
  heavy: [27, 225, 22, 0, 14, 112],
  block: [9, 200, 19, 0, 9, 180],
  crash: [18, 178, 19, 0, 12, 126, 24, 0, 9, 82],
  land: [14, 74],
  damage: [42, 255, 42, 0, 29, 150],
  brake: [15, 60, 64, 0, 17, 94, 49, 0, 21, 138, 35, 0, 28, 185],
  drop: [48, 255, 33, 0, 31, 168, 26, 0, 18, 95],
  hero: [17, 90, 18, 0, 34, 205],
  szoplik: [24, 255, 18, 0, 47, 178, 18, 0, 18, 95],
  rykaczewski: [10, 208, 15, 0, 12, 124],
  tomczak: [64, 250, 27, 0, 42, 152, 26, 0, 23, 85],
  horacy: [16, 220, 32, 0, 15, 187],
};
let pulseUntil = 0,
  pulseRank = 0;
function rumble(key, rank = 1) {
  if (key && !book.vibration) return;
  const now = Date.now();
  if (key && now < pulseUntil && rank <= pulseRank) return;
  const data = pulses[key] || [];
  pulseRank = rank;
  pulseUntil = key
    ? now +
      Math.min(
        96,
        data.reduce((sum, n, i) => sum + (i % 2 ? 0 : n), 0)
      )
    : 0;
  try {
    if (globalThis.TourMotor) TourMotor.pulse(data.join(','));
    else globalThis.navigator?.vibrate?.(key ? data.filter((_, i) => !(i % 2)) : 0);
  } catch {}
}
