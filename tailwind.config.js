/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'ui-serif', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#1A1B1E',
          soft: '#42444B',
          muted: '#5C5E66',
        },
        paper: '#F8F7F4',
        editorial: '#263A32',
        card: '#EFECE6',
        surface: '#FFFFFF',
        line: '#D9D3C9',
        control: '#8A8176',
        terracotta: '#B85D3B',
        botanical: '#2E7D5B',
        brand: {
          DEFAULT: '#914126',
          dark: '#71331F',
          light: '#F0C6B1',
          wash: '#F5E8E0',
        },
        clinical: {
          dark: '#20563F',
          wash: '#E9F0E9',
        },
        // Plum — a muted mauve secondary. Neither blue- nor pink-coded, so the
        // palette reads welcoming across sexes rather than clinical or gendered.
        plum: {
          DEFAULT: '#8a5a7d',
          dark: '#6d4462',
          light: '#d9b8d0',
          wash: '#f7eff5',
        },
        // Clay — a warm terracotta for caution and gentle emphasis.
        clay: {
          DEFAULT: '#b0693f',
          dark: '#8a4f2e',
          light: '#e6c6ac',
          wash: '#f8f0e8',
        },
        // Garnet — a warm brick red for the weakest-evidence / problem states,
        // tuned to the paper so it signals "take care" without the cold alarm
        // of a stock red. Completes the four-step warm semantic ramp:
        // brand (strong) → plum (moderate) → clay (limited) → garnet (weak).
        garnet: {
          DEFAULT: '#b14434',
          dark: '#8f3528',
          light: '#e8b4aa',
          wash: '#fbede9',
        },
        accent: '#914126',
      },
      maxWidth: {
        reading: '46rem',
      },
    },
  },
  plugins: [],
}
