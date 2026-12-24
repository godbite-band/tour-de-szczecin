// Build only the Pages copy. Android and the standalone HTML use the original assets.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
// The public checkout contains the generated atlas but no generator.
const atlas = path.join(__dirname, 'atlas.cjs')
if (fs.existsSync(atlas)) require('node:child_process').execFileSync(process.execPath, [atlas], { stdio: ['ignore', 'ignore', 'inherit'] })
const source = path.resolve(__dirname, '../app/src/main/assets')
const build = path.resolve(__dirname, '../build')
fs.mkdirSync(build, { recursive: true })
const output = fs.mkdtempSync(path.join(build, 'web-'))
fs.mkdirSync(path.join(output, 'atlas'))
fs.copyFileSync(path.resolve(__dirname, '../Godbite-README.html'), path.join(output, 'atlas/index.html'))
const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 16)
const read = name => fs.readFileSync(path.join(source, name))
const write = (name, data) => fs.writeFileSync(path.join(output, name), data)
const audioUrls = {}
for (const name of fs.readdirSync(path.join(source,'audio'),{recursive:true})) {
  if (!/\.(wav|ogg)$/.test(name)) continue
  const key = 'audio/' + name.replaceAll('\\','/')
  audioUrls[key] = key + '?v=' + hash(read(key))
}
fs.cpSync(path.join(source,'audio'),path.join(output,'audio'),{recursive:true})
const urls = {}
for (const name of fs.readdirSync(source).sort()) {
  if (!/^[\w-]+\.(js|png)$/.test(name)) continue
  const data = read(name)
  urls[name] = name + '?v=' + hash(data)
  write(name, data)
}

const images = Object.fromEntries(Object.entries(urls).filter(([name]) => name.endsWith('.png')))
const html = read('index.html').toString().replace(/<script src="([^"]+)"/g, (_, name) => {
  if (!urls[name]) throw Error('Brak skryptu ' + name)
  return '<script src="' + urls[name] + '"'
})
const version = hash(html + JSON.stringify(images) + JSON.stringify(audioUrls))
// A cached index can still point to the previous release. Refresh it at most once.
function checkVersion(current) {
  const page = new URL(location.href)
  fetch('version.txt?t=' + Date.now(), { cache: 'no-store' })
    .then(response => response.ok ? response.text() : '')
    .then(latest => {
      if (!/^[a-f0-9]{16}$/.test(latest) || latest === current || latest === page.searchParams.get('v')) return
      if (document.body.className && document.body.className !== 'title') return
      page.searchParams.set('v', latest)
      location.replace(page)
    })
    .catch(() => {}) // Keep the cached game playable when offline.
}
write('version.txt', version)
write('index.html', html.replace('</main>', () => `</main>
<script>
window.audioUrls = ${JSON.stringify(audioUrls)};
window.gameImages = ${JSON.stringify(images)};
(${checkVersion})('${version}');
</script>`))
console.log(output)
