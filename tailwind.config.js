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
        // Warm, readable neutrals (higher contrast for a 40–65 audience).
        ink: {
          DEFAULT: '#22272e',
          soft: '#434c56',
          muted: '#5c6670',
        },
        paper: '#f9f7f1',
        editorial: '#10362f',
        surface: '#ffffff',
        line: '#dedfd5',
        // Teal — the trust anchor (kept from the original).
        brand: {
          DEFAULT: '#0f766e',
          dark: '#0b5a53',
          light: '#5eead4',
          wash: '#ecfdf5',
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
        accent: '#a85d32',
      },
      maxWidth: {
        reading: '46rem',
      },
    },
  },
  plugins: [],
}
