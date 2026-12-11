/**
 * Optional Cloudinary Video Upload Helper
 * Usage:
 *   Set CLOUDINARY_URL in .env.local (cloudinary://<key>:<secret>@<cloud_name>)
 *   Place local .mp4/.mov clips inside public/videos/<category>/
 *   Run: node scripts/upload-videos-to-cloudinary.mjs
 *
 * Uploads each local clip to Cloudinary folder `av-films/<category>/`,
 * detects width/height for automatic 9:16 vs 16:9 aspect tagging,
 * and writes the returned secure_url into public/videos/<category>/metadata.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { v2 as cloudinary } from 'cloudinary'

const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v'])
const VIDEOS_ROOT = path.resolve(process.cwd(), 'public', 'videos')

if (!process.env.CLOUDINARY_URL) {
  console.error('Missing CLOUDINARY_URL environment variable. Add it to .env.local and try again.')
  process.exit(1)
}

cloudinary.config({ secure: true })

async function main() {
  const categories = fs
    .readdirSync(VIDEOS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.basename(d.name))

  for (const category of categories) {
    const catDir = path.resolve(VIDEOS_ROOT, category)
    if (!catDir.startsWith(VIDEOS_ROOT + path.sep)) continue

    const files = fs.readdirSync(catDir).filter((f) => VIDEO_EXTS.has(path.extname(f).toLowerCase()))
    if (files.length === 0) continue

    const metaPath = path.join(catDir, 'metadata.json')
    let metadata = {}
    if (fs.existsSync(metaPath)) {
      metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
    }

    for (const rawFile of files) {
      const safeName = path.basename(rawFile)
      const fullPath = path.resolve(catDir, safeName)
      if (!fullPath.startsWith(catDir + path.sep)) continue

      const key = path.parse(safeName).name
      console.log(`Uploading ${category}/${safeName} to Cloudinary...`)

      const result = await cloudinary.uploader.upload(fullPath, {
        resource_type: 'video',
        folder: `av-films/${category}`,
        public_id: key.replace(/[^a-zA-Z0-9_-]/g, '-'),
        overwrite: true,
      })

      const aspect = result.height > result.width ? '9:16' : '16:9'
      metadata[key] = {
        ...(metadata[key] || {}),
        title: metadata[key]?.title || key.replace(/[-_]/g, ' '),
        description: metadata[key]?.description || `Commercial reel by AV Films`,
        url: result.secure_url,
        aspect,
      }
      console.log(`  -> ${result.secure_url} (${aspect})`)
    }

    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2) + '\n', 'utf-8')
  }
}

main().catch((err) => {
  console.error('Cloudinary upload failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
