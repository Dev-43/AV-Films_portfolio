import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { categoryDefinitions } from '@/data/videos'
import type { VideoAspect, VideoCategory, VideoItem, VideoSourceType } from '@/data/videos'

const VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm', '.ogg', '.m4v']
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.svg']

interface LinkResolution {
  sourceType: Exclude<VideoSourceType, 'local'>
  src: string
  embedUrl?: string
  autoThumbnail?: string
  autoPreviewUrl?: string
}

function resolveCloudinaryVideo(url: string): LinkResolution | null {
  const match = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.+)$/)
  if (!match) return null

  const prefix = match[1]
  // Strip leading version/transform segments safely while preserving public_id path
  const rest = match[2]
  const cleanRest = rest.replace(/^([^/]+\/)*(?=v\d+\/)/, '')
  const withoutExt = cleanRest.replace(/\.[a-z0-9]+$/i, '')

  return {
    sourceType: 'cloudinary',
    src: url,
    autoThumbnail: `${prefix}so_1,w_720,q_auto,f_jpg/${withoutExt}.jpg`,
    autoPreviewUrl: `${prefix}so_0,du_4,w_480,q_auto:eco,f_mp4/${withoutExt}.mp4`,
  }
}

function resolveLinkVideo(url: string): LinkResolution {
  const cloudinaryResolved = resolveCloudinaryVideo(url)
  if (cloudinaryResolved) return cloudinaryResolved

  const ytMatch = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/
  )
  if (ytMatch) {
    return {
      sourceType: 'youtube',
      src: url,
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
      autoThumbnail: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
    }
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch) {
    return {
      sourceType: 'vimeo',
      src: url,
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    }
  }

  const driveMatch = url.match(
    /drive\.google\.com\/(?:file\/d\/([\w-]+)|open\?id=([\w-]+)|uc\?id=([\w-]+))/
  )
  if (driveMatch) {
    const fileId = driveMatch[1] || driveMatch[2] || driveMatch[3]
    return {
      sourceType: 'drive',
      src: url,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      autoThumbnail: `https://lh3.googleusercontent.com/d/${fileId}=w800`,
    }
  }

  return { sourceType: 'direct', src: url, autoPreviewUrl: url }
}

interface MetadataEntry {
  title?: string
  description?: string
  driveUrl?: string
  url?: string
  thumbnail?: string
  aspect?: VideoAspect
}

export async function GET() {
  const publicDir = path.join(process.cwd(), 'public')
  const videosBaseDir = path.join(publicDir, 'videos')

  try {
    const resolvedCategories: VideoCategory[] = categoryDefinitions.map((cat) => {
      const catDirName = cat.folderName
      const catDir = path.join(videosBaseDir, catDirName)

      if (!fs.existsSync(catDir)) {
        return {
          id: cat.id,
          title: cat.title,
          folderName: cat.folderName,
          description: cat.description,
          count: 0,
          videos: [],
          thumbnail: '/images/placeholder.svg',
          previewUrl: '',
        }
      }

      const files = fs.readdirSync(catDir)
      const videoFiles: string[] = []
      const textFiles = new Map<string, string>()
      const imageFiles = new Map<string, string>()

      let localMetadata: Record<string, MetadataEntry> = {}
      const metadataPath = path.join(catDir, 'metadata.json')
      if (fs.existsSync(metadataPath)) {
        try {
          const content = fs.readFileSync(metadataPath, 'utf-8')
          localMetadata = JSON.parse(content)
        } catch (e) {
          console.error(`Error parsing metadata.json in ${catDirName}:`, e)
        }
      }

      files.forEach((file) => {
        const ext = path.extname(file).toLowerCase()
        const baseName = path.parse(file).name.toLowerCase()

        if (VIDEO_EXTENSIONS.includes(ext)) {
          videoFiles.push(file)
        } else if (ext === '.txt') {
          try {
            const content = fs.readFileSync(path.join(catDir, file), 'utf-8').trim()
            textFiles.set(baseName, content)
          } catch (e) {
            console.error(`Error reading text metadata file ${file}:`, e)
          }
        } else if (IMAGE_EXTENSIONS.includes(ext)) {
          imageFiles.set(baseName, file)
        }
      })

      const videoItems: VideoItem[] = videoFiles.map((file, idx) => {
        const nameWithoutExt = path.parse(file).name
        const baseKey = nameWithoutExt.toLowerCase()
        const entry = localMetadata[file] || localMetadata[nameWithoutExt]

        const title =
          entry?.title ||
          nameWithoutExt
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase())

        const description = entry?.description || `Showcase clip in ${cat.title}`
        let driveUrl = entry?.driveUrl || ''
        if (textFiles.has(baseKey)) {
          driveUrl = textFiles.get(baseKey) || ''
        }

        let thumbnail = '/images/placeholder.svg'
        if (entry?.thumbnail) {
          thumbnail = entry.thumbnail
        } else if (imageFiles.has(baseKey)) {
          thumbnail = `/videos/${catDirName}/${imageFiles.get(baseKey)}`
        }

        const localSrc = `/videos/${catDirName}/${file}`
        return {
          id: `${cat.id}_item_${idx + 1}`,
          title,
          src: localSrc,
          driveUrl,
          description,
          thumbnail,
          sourceType: 'local',
          aspect: entry?.aspect === '9:16' ? '9:16' : '16:9',
          previewUrl: localSrc,
        }
      })

      let linkIdx = 0
      Object.entries(localMetadata).forEach(([key, entry]) => {
        if (!entry || !entry.url) return

        const isLocalFile = videoFiles.some((f) => {
          const nameWithoutExt = path.parse(f).name
          return f === key || nameWithoutExt === key
        })
        if (isLocalFile) return

        linkIdx += 1
        const resolved = resolveLinkVideo(entry.url)

        const title =
          entry.title ||
          key
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase())
        const description = entry.description || `Showcase clip in ${cat.title}`
        const driveUrl =
          entry.driveUrl || (resolved.sourceType === 'drive' ? entry.url : '')

        let thumbnail = '/images/placeholder.svg'
        if (entry.thumbnail) {
          thumbnail = entry.thumbnail
        } else if (imageFiles.has(key.toLowerCase())) {
          thumbnail = `/videos/${catDirName}/${imageFiles.get(key.toLowerCase())}`
        } else if (resolved.autoThumbnail) {
          thumbnail = resolved.autoThumbnail
        }

        videoItems.push({
          id: `${cat.id}_link_${linkIdx}`,
          title,
          src: resolved.src,
          driveUrl,
          description,
          thumbnail,
          sourceType: resolved.sourceType,
          aspect: entry.aspect === '16:9' ? '16:9' : '9:16',
          embedUrl: resolved.embedUrl,
          previewUrl: resolved.autoPreviewUrl,
        })
      })

      let catThumbnail = '/images/placeholder.svg'
      for (const k of ['cover', 'thumbnail', 'folder']) {
        if (imageFiles.has(k)) {
          catThumbnail = `/videos/${catDirName}/${imageFiles.get(k)}`
          break
        }
      }
      if (
        catThumbnail === '/images/placeholder.svg' &&
        videoItems.length > 0 &&
        videoItems[0].thumbnail !== '/images/placeholder.svg'
      ) {
        catThumbnail = videoItems[0].thumbnail
      }

      const previewItem = videoItems.find((item) => Boolean(item.previewUrl))
      const previewUrl = previewItem?.previewUrl || ''

      return {
        id: cat.id,
        title: cat.title,
        folderName: cat.folderName,
        description: cat.description,
        count: videoItems.length,
        videos: videoItems,
        thumbnail: catThumbnail,
        previewUrl,
      }
    })

    return NextResponse.json(resolvedCategories)
  } catch (error) {
    console.error('Error scanning video directory structure:', error)
    return NextResponse.json({ error: 'Failed to scan videos' }, { status: 500 })
  }
}
