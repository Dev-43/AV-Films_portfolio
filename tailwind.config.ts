import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F7F4EE',
        mount: '#FDFBF7',
        linen: '#EFE9DF',
        stage: '#161513',
        ink: '#1F1B16',
        graphite: '#5E554A',
        muted: '#7B7266',
        accent: '#B84A27',
      },
    },
  },
}

export default config
