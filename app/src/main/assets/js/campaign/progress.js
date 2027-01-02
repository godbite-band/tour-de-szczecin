'use strict';
const saveKey = 'godbite.progress';
const stageCount = bits => bits.toString(2).split('1').length - 1;

// Keep a separate copy at arena entry so a rematch rolls back only this attempt.
let stageStats;
function copyStats(stats) {
  return { ...stats, defeated: [...stats.defeated] };
}
function startStats(cp) {
  if (cp?.stats) return copyStats(cp.stats);
  return {
    startScore: cp?.score ?? 0,
    defeated: names.map(() => 0),
    best: 0,
    switches: 0,
    secret: false,
    partial: !!(cp?.wave || cp?.second || cp?.headliner),
  };
}
function validStats(stats, score) {
  return (
    stats &&
    Number.isSafeInteger(stats.startScore) &&
    stats.startScore >= 0 &&
    stats.startScore <= score &&
    Array.isArray(stats.defeated) &&
    stats.defeated.length === names.length &&
    stats.defeated.every(n => validIndex(n, 100)) &&
    validIndex(stats.best, 10000) &&
    validIndex(stats.switches, 8) &&
    typeof stats.secret === 'boolean' &&
    typeof stats.partial === 'boolean'
  );
}

function validIndex(value, count) {
  return Number.isInteger(value) && value >= 0 && value < count;
}

function readCheckpoint(cp) {
  if (!cp || !validIndex(cp.level, chapters.length) || !validIndex(cp.wave, 3)) return null;
  if (!validIndex(cp.selected, band.length)) return null;
  if (!validIndex(cp.noise, 5) || !Number.isSafeInteger(cp.score) || cp.score < 0) return null;
  if (['headliner', 'second'].some(k => k in cp && typeof cp[k] !== 'boolean')) return null;
  if (cp.headliner && cp.wave !== 2) return null;
  if ('heard' in cp && !Array.isArray(cp.heard)) delete cp.heard;
  if (!validStats(cp.stats, cp.score)) delete cp.stats;
  return cp;
}

function readProgress() {
  const result = {
    next: null,
    discs: 0,
    done: 0,
    mirror: false,
    outfits: 0,
    music: 'godbite',
    effects: true,
    vibration: true,
    hitboxes: false,
  };
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(saveKey));
  } catch {
    return result;
  }
  if (!saved || typeof saved !== 'object') return result;
  result.next = readCheckpoint(saved.next);
  for (const key of ['discs', 'done', 'outfits']) {
    if (validIndex(saved[key], 32)) result[key] = saved[key];
  }
  if (saved.music === false || saved.music === 'arcade') result.music = saved.music;
  for (const key of ['mirror', 'effects', 'vibration', 'hitboxes']) {
    if (typeof saved[key] === 'boolean') result[key] = saved[key];
  }
  return result;
}

const book = readProgress();
const wardrobeOpen = () => book.done === (1 << chapters.length) - 1;
let alternatePreview = false;
const savedOutfit = i => wardrobeOpen() && !!(book.outfits & (1 << i));
const dressed = i => (mode === 'select' ? alternatePreview : savedOutfit(i));
const outfitLocked = () => alternatePreview && !wardrobeOpen();
function changeOutfit() {
  alternatePreview = !alternatePreview;
}
function confirmOutfit() {
  if (outfitLocked()) return false;
  if (alternatePreview !== savedOutfit(selected)) {
    book.outfits ^= 1 << selected;
    save();
  }
  return true;
}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(book));
    return true;
  } catch {
    return false;
  }
}
