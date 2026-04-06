import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0c0e15',
        surface: '#13161f',
        card: '#1b1e2c',
        border: '#2b2f48',
        green: '#2dd68b',
        amber: '#fbb040',
        red: '#f05252',
        blue: '#5b8def',
        text: '#dde0f0',
        muted: '#656a8a',
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
