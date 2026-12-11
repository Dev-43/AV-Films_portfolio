import { NextResponse } from 'next/server'
import { instagramConfig, type InstagramLivePost } from '@/data/instagram'

export const revalidate = 3600

interface RawFeedItem {
  id?: unknown
  mediaType?: unknown
  media_type?: unknown
  mediaUrl?: unknown
  media_url?: unknown
  thumbnailUrl?: unknown
  thumbnail_url?: unknown
  sizes?: {
    medium?: { mediaUrl?: unknown }
    large?: { mediaUrl?: unknown }
  }
  caption?: unknown
  permalink?: unknown
}

function isSafeHttpsUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string' || !raw) return false
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function isInstagramPermalink(raw: unknown): raw is string {
  if (!isSafeHttpsUrl(raw)) return false
  return /^https:\/\/(www\.)?instagram\.com\//.test(raw)
}

function sanitizeFeedItems(rawList: RawFeedItem[]): InstagramLivePost[] {
  const posts: InstagramLivePost[] = []

  for (const item of rawList) {
    if (posts.length >= 9) break
    const id = typeof item.id === 'string' || typeof item.id === 'number' ? String(item.id) : ''
    if (!id) continue

    const rawType = String(item.mediaType ?? item.media_type ?? 'IMAGE').toUpperCase()
    const mediaType: InstagramLivePost['mediaType'] =
      rawType === 'VIDEO'
        ? 'VIDEO'
        : rawType === 'CAROUSEL_ALBUM'
        ? 'CAROUSEL_ALBUM'
        : 'IMAGE'

    const mediaUrl = item.mediaUrl ?? item.media_url
    const sizedThumb = item.sizes?.large?.mediaUrl ?? item.sizes?.medium?.mediaUrl
    const rawThumb = item.thumbnailUrl ?? item.thumbnail_url ?? sizedThumb ?? (mediaType !== 'VIDEO' ? mediaUrl : undefined)

    if (!isSafeHttpsUrl(rawThumb)) continue

    const permalink = isInstagramPermalink(item.permalink)
      ? item.permalink
      : instagramConfig.profileUrl

    const videoUrl =
      mediaType === 'VIDEO' && isSafeHttpsUrl(mediaUrl) ? mediaUrl : undefined

    const caption =
      typeof item.caption === 'string'
        ? item.caption.trim().slice(0, 140)
        : 'AV Films on Instagram'

    posts.push({
      id,
      mediaType,
      thumbnailUrl: rawThumb,
      videoUrl,
      caption,
      permalink,
    })
  }

  return posts
}

export async function GET() {
  const feedUrlRaw = process.env.INSTAGRAM_FEED_URL?.trim()
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim()

  try {
    if (feedUrlRaw) {
      let parsedUrl: URL
      try {
        parsedUrl = new URL(feedUrlRaw)
      } catch {
        return NextResponse.json({
          configured: false,
          handle: instagramConfig.handle,
          profileUrl: instagramConfig.profileUrl,
          posts: [],
        })
      }

      const allowedHost =
        parsedUrl.hostname === 'feeds.behold.so' ||
        parsedUrl.hostname.endsWith('.behold.so')

      if (parsedUrl.protocol !== 'https:' || !allowedHost) {
        console.warn('INSTAGRAM_FEED_URL rejected: hostname must be feeds.behold.so over https')
        return NextResponse.json({
          configured: false,
          handle: instagramConfig.handle,
          profileUrl: instagramConfig.profileUrl,
          posts: [],
        })
      }

      const res = await fetch(parsedUrl.toString(), {
        next: { revalidate },
      })
      if (!res.ok) {
        return NextResponse.json({
          configured: false,
          handle: instagramConfig.handle,
          profileUrl: instagramConfig.profileUrl,
          posts: [],
        })
      }

      const json = (await res.json()) as RawFeedItem[] | { posts?: RawFeedItem[] }
      const rawItems = Array.isArray(json) ? json : Array.isArray(json.posts) ? json.posts : []
      const posts = sanitizeFeedItems(rawItems)

      return NextResponse.json({
        configured: posts.length > 0,
        handle: instagramConfig.handle,
        profileUrl: instagramConfig.profileUrl,
        posts,
      })
    }

    if (accessToken) {
      const res = await fetch(
        'https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=9',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          next: { revalidate },
        }
      )

      if (!res.ok) {
        return NextResponse.json({
          configured: false,
          handle: instagramConfig.handle,
          profileUrl: instagramConfig.profileUrl,
          posts: [],
        })
      }

      const json = (await res.json()) as { data?: RawFeedItem[] }
      const posts = sanitizeFeedItems(Array.isArray(json.data) ? json.data : [])

      return NextResponse.json({
        configured: posts.length > 0,
        handle: instagramConfig.handle,
        profileUrl: instagramConfig.profileUrl,
        posts,
      })
    }
  } catch {
    console.warn('Instagram feed upstream request failed')
  }

  return NextResponse.json({
    configured: false,
    handle: instagramConfig.handle,
    profileUrl: instagramConfig.profileUrl,
    posts: [],
  })
}
