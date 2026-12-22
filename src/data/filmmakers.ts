export type FilmmakerWorld = 'photo' | 'video'

export interface FilmmakerContacts {
  instagram: string // '#' = hidden
  whatsapp: string // '#' = hidden
  phone?: string
  email?: string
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
    name: 'Ankush Mourya',
    fallbackTitle: 'Ankush Mourya',
    role: 'Photography & Direction',
    philosophy: 'Every frame is a decision. Every decision tells a story.',
    image: '/images/filmmaker-1.webp',
    world: 'photo',
    contacts: {
      instagram: '#', // TODO: Add personal Instagram
      whatsapp: 'https://wa.me/918767336032',
      phone: '+91 87673 36032',
      email: 'mouryaankush21@gmail.com',
    },
  },
  {
    id: 'filmmaker-2',
    name: 'Vedant Waghmare',
    fallbackTitle: 'Vedant Waghmare',
    role: 'Editor & Production Assistant',
    philosophy: 'The edit is where the story truly begins.',
    image: '/images/filmmaker-2.webp',
    world: 'video',
    contacts: {
      instagram: '#', // TODO: Add Vedant Instagram
      whatsapp: 'https://wa.me/917517218149',
      phone: '+91 75172 18149',
      email: 'vedanytwaghmare31@gmail.com',
    },
  },
]
