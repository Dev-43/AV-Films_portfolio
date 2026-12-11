import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const VIDEOS_DIR = path.join(ROOT, 'public', 'videos')
const SRC_DIR = path.join(ROOT, 'src')
const FILMMAKER_2 = path.join(ROOT, 'public', 'images', 'filmmaker-2.webp')

// 1. Validate all 12 category metadata.json files and aspect tags
const categories = fs
  .readdirSync(VIDEOS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)

assert.equal(categories.length, 12, `Expected 12 video categories, found ${categories.length}`)

let activeClips = 0
for (const cat of categories) {
  const metaPath = path.join(VIDEOS_DIR, cat, 'metadata.json')
  assert.ok(fs.existsSync(metaPath), `Missing metadata.json in ${cat}`)
  const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
  for (const [key, entry] of Object.entries(parsed)) {
    activeClips += 1
    assert.ok(
      entry && (entry.aspect === '9:16' || entry.aspect === '16:9'),
      `${cat}/${key} must specify aspect "9:16" or "16:9"`
    )
    assert.ok(typeof entry.url === 'string' && entry.url.startsWith('https://'), `${cat}/${key} url must be https`)
  }
}
assert.ok(activeClips >= 13, `Expected at least 13 active clips, found ${activeClips}`)

// 2. Validate compressed filmmaker-2.webp < 250 KB
assert.ok(fs.existsSync(FILMMAKER_2), 'Missing public/images/filmmaker-2.webp')
const imgBytes = fs.statSync(FILMMAKER_2).size
assert.ok(imgBytes < 250 * 1024, `filmmaker-2.webp is ${imgBytes} bytes (>= 250KB)`)

// 3. Scan src/ for forbidden patterns (dangerouslySetInnerHTML, transition-all)
function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (/\.(ts|tsx|css)$/.test(entry.name)) out.push(full)
  }
  return out
}

for (const file of walk(SRC_DIR)) {
  const text = fs.readFileSync(file, 'utf-8')
  assert.ok(!text.includes('dangerouslySetInnerHTML'), `Found dangerouslySetInnerHTML in ${file}`)
  assert.ok(!text.includes('transition-all'), `Found transition-all in ${file}`)
}

console.log(`PASS: ${categories.length} video categories, ${activeClips} clips verified, filmmaker-2.webp=${imgBytes} bytes, 0 forbidden patterns.`)
