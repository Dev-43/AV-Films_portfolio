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
        // Temporary aliases removed in Commit 9 once all legacy sections are migrated
        charcoal: '#0d0c0b',
        avEmerald: '#50c878',
        avGold: '#c9a84c',
        offwhite: '#f5f0e8',
      },
    },
  },
}

export default config
