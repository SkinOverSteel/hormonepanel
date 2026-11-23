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
          DEFAULT: '#1a2027',
          soft: '#3d4852',
          muted: '#6b7680',
        },
        paper: '#fbfaf7',
        surface: '#ffffff',
        line: '#e6e3dc',
        brand: {
          DEFAULT: '#0f766e',
          dark: '#0b5a53',
          light: '#5eead4',
          wash: '#ecfdf5',
        },
        accent: '#b45309',
      },
      maxWidth: {
        reading: '46rem',
      },
    },
  },
  plugins: [],
}
