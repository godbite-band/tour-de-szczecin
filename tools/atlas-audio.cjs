const fs = require('node:fs');
const root = __dirname + '/../app/src/main/assets/';
const paths = fs
  .readdirSync(root + 'audio', { recursive: true })
  .filter(f => /\.(wav|ogg)$/.test(f))
  .map(f => 'audio/' + f.replaceAll('\\', '/'))
  .sort();
function embed(preview = false) {
  const data = {},
    music = {};
  for (const f of paths) {
    if (preview && f.startsWith('audio/music/stage-')) continue;
    const dest = f.startsWith('audio/music/') ? music : data;
    dest[f] = fs.readFileSync(root + f).toString('base64');
  }
  return 'window.gameAudio=' + JSON.stringify(data) + ';window.gameMusic=' + JSON.stringify(music) + ';\n';
}
module.exports = { paths, embed };
