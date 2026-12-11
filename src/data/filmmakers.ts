export type FilmmakerWorld = 'photo' | 'video'

export interface FilmmakerContacts {
  instagram: string // '#' = hidden
  whatsapp: string // '#' = hidden
}

export interface Filmmaker {
  id: string
  name: string // '' = name will be added later
  fallbackTitle: string
  role: string
  philosophy: string
  image: string
  world: FilmmakerWorld
  contacts: FilmmakerContacts
}

export const filmmakers: Filmmaker[] = [
  {
    id: 'filmmaker-1',
    name: '', // TODO: Add cinematographer name when confirmed
    fallbackTitle: 'Lead Cinematographer',
    role: 'Photography & Direction',
    philosophy: 'Every frame is a decision. Every decision tells a story.',
    image: '/images/filmmaker-1.webp',
    world: 'photo',
    contacts: {
      instagram: '#', // TODO: Add personal Instagram
      whatsapp: 'https://wa.me/917517218149',
    },
  },
  {
    id: 'filmmaker-2',
    name: 'Vedant',
    fallbackTitle: 'Vedant',
    role: 'Editor & Production Assistant',
    philosophy: 'The edit is where the story truly begins.',
    image: '/images/filmmaker-2.webp',
    world: 'video',
    contacts: {
      instagram: '#', // TODO: Add Vedant Instagram
      whatsapp: '#', // TODO: Add Vedant WhatsApp
    },
  },
]
