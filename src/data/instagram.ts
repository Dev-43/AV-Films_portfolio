export interface InstagramConfig {
  handle: string
  profileUrl: string
  displayName: string
  bio: string
}

export interface InstagramLivePost {
  id: string
  mediaType: 'VIDEO' | 'IMAGE' | 'CAROUSEL_ALBUM'
  thumbnailUrl: string
  videoUrl?: string
  caption: string
  permalink: string
}

export const instagramConfig: InstagramConfig = {
  handle: '@a.v.films_',
  profileUrl: 'https://www.instagram.com/a.v.films_/',
  displayName: 'AV Films',
  bio: 'Commercial Photography & Film · Pimpri, Pune',
}
