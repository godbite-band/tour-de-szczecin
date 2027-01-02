'use strict';
const stageSongs = [
  'Pentecost',
  "Walkin' Phoenix",
  'Elbow Grease',
  'The World Beneath the World',
  'You Can Lead a Horse',
];
const songFiles = [...stageSongs.map((_, i) => 'stage-0' + (i + 1)), 'menu', 'encore', 'victory'].map(
  key => 'audio/music/' + key + '.ogg'
);
const menuSong = 5,
  encoreSong = 6,
  victorySong = 7;
let soundtrack = null,
  victoryTrack = null;

function songUrl(index) {
  const path = songFiles[index];
  const embedded = window.gameMusic?.[path];
  return embedded ? 'data:audio/ogg;base64,' + embedded : (window.audioUrls?.[path] ?? path);
}

function fadeSong(track, volume, seconds) {
  const gain = track.node.gain,
    t = audio.currentTime;
  const from = gain.value;
  gain.cancelScheduledValues(t);
  gain.setValueAtTime(from, t);
  gain.linearRampToValueAtTime(volume, t + seconds);
}

function releaseSong(track) {
  track.player.pause();
  track.player.removeAttribute('src');
  track.player.load();
  track.source.disconnect();
  track.node.disconnect();
}

let musicCue = menuSong;
let outgoingSong = null;

function clearOutgoing() {
  if (!outgoingSong) return;
  clearTimeout(outgoingSong.timer);
  releaseSong(outgoingSong);
  outgoingSong = null;
}

function changeSong(index) {
  // Keep the audible track while a new file loads, even when skipping scenes rapidly.
  if (soundtrack) {
    if (soundtrack.started && !soundtrack.player.paused) {
      clearOutgoing();
      outgoingSong = soundtrack;
    } else releaseSong(soundtrack);
    soundtrack = null;
  }
  soundtrack = createSong(index);
}

function createSong(index) {
  const player = new Audio();
  player.loop = index !== encoreSong && index !== victorySong;
  const source = audio.createMediaElementSource(player),
    node = audio.createGain();
  node.gain.value = 0;
  source.connect(node);
  node.connect(buses.music);
  player.src = songUrl(index);
  return { player, source, node, index };
}

function syncSoundtrack() {
  // Comics and films inherit the cue, including the opening film inside the prologue.
  if (mode === 'map') musicCue = mapCheckpoint.level;
  else if (mode === 'play' || mode === 'paused' || mode === 'lost') musicCue = level;
  else if (mode === 'concert') musicCue = encoreSong;
  else if (['title', 'routes', 'album', 'select'].includes(mode) || (mode === 'comic' && story.id === 7))
    musicCue = menuSong;

  if (!audio?.createMediaElementSource) return;
  // Hold the stage song at its playhead until the player continues to the comic.
  if (mode === 'results') {
    clearOutgoing();
    soundtrack?.player.pause();
    if (document.hidden || !book.music) {
      victoryTrack?.player.pause();
      return;
    }
    if (!victoryTrack) {
      victoryTrack = createSong(victorySong);
      victoryTrack.node.gain.value = 0.55;
    }
    const player = victoryTrack.player;
    if (player.paused && !player.ended && !player.error)
      player.play().catch(error => {
        if (error.name !== 'AbortError') console.warn('Victory', error);
      });
    return;
  }
  if (victoryTrack) {
    releaseSong(victoryTrack);
    victoryTrack = null;
  }
  if (book.music !== 'godbite') {
    clearOutgoing();
    if (soundtrack) releaseSong(soundtrack);
    soundtrack = null;
    return;
  }
  if (document.hidden || mode === 'paused') {
    clearOutgoing();
    soundtrack?.player.pause();
    return;
  }
  if (soundtrack?.index !== musicCue) changeSong(musicCue);
  const track = soundtrack;
  if (track.player.paused && !track.player.ended && !track.player.error) {
    track.player
      .play()
      .then(() => {
        if (track !== soundtrack || track.player.paused) return;
        const encore = track.index === encoreSong;
        const volume = track.index === 4 || encore ? 0.26 : 0.45;
        if (outgoingSong) {
          const overlap = encore ? 0.4 : 2.4;
          fadeSong(outgoingSong, 0, overlap);
          outgoingSong.timer = setTimeout(clearOutgoing, overlap * 1000 + 80);
        }
        if (!track.started) fadeSong(track, volume, encore ? 0.04 : outgoingSong ? 1.5 : 0.45);
        track.started = true;
      })
      .catch(error => {
        if (error.name !== 'AbortError') console.warn('Soundtrack', error);
      });
  }
}
