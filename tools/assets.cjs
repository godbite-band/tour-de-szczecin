const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../app/src/main/assets');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const images = vm.runInNewContext(read('js/data/images.js') + '\nimagePaths');
const scripts = [...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const audio = require('./atlas-audio.cjs').paths;
const files = ['index.html', ...scripts, ...Object.values(images), ...audio];
const game = scripts.filter(f => !['js/ui/interface.js', 'js/ui/input.js', 'js/main.js'].includes(f));
function validate() {
  const paths = new Set(files);
  if (paths.size !== files.length) throw Error('Duplicate asset in manifest');
  for (const file of files) {
    if (
      !/^(index\.html|js\/(?:[a-z]+\/)?[a-z0-9_-]+\.js|images\/[a-z]+\/[a-z0-9_-]+\.png|audio\/[a-z]+\/[a-z0-9_-]+\.(wav|ogg))$/.test(
        file
      )
    )
      throw Error('Invalid asset path: ' + file);
    if (!fs.statSync(path.join(root, file)).isFile()) throw Error(file);
    if (file.endsWith('.js')) new vm.Script(read(file), { filename: file });
  }
  for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
    const file = path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/');
    if (!entry.isDirectory() && !paths.has(file)) throw Error('Unlisted asset: ' + file);
  }
  const sounds = vm.runInNewContext(
    read('js/audio/library.js') +
      '\n' +
      read('js/audio/soundtrack.js') +
      '\nObject.values({...samples,...ambienceData,...lineFiles,...englishLineFiles}).concat(songFiles)'
  );
  if (
    sounds.length !== audio.length ||
    new Set(sounds).size !== audio.length ||
    sounds.some(f => !audio.includes(f))
  )
    throw Error('Incomplete audio manifest');
}
module.exports = { root, read, files, scripts, game, images, audio, validate };
