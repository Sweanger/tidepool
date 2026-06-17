/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // warm sand / cream — the calm, paper-like backdrop
        sand: {
          50: '#FBF7EF',
          100: '#F6EFE1',
          200: '#EFE4D1',
          300: '#E4D4BC',
          400: '#D6C0A1',
        },
        // warm ink for text
        ink: {
          DEFAULT: '#574B40',
          soft: '#8A7B6A',
          faint: '#B6A794',
        },
        clay: '#D98C6A',
        peach: '#F0B07E',
        gold: '#F2C879',
        // the ocean
        ocean: {
          deep: '#12545F',
          DEFAULT: '#2A8597',
          mid: '#2F90A2',
          light: '#7FC9D6',
          surface: '#9FD8E2',
          foam: '#D4EEF1',
        },
      },
      fontFamily: {
        sans: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'ui-serif', 'cursive'],
      },
      boxShadow: {
        soft: '0 14px 40px -18px rgba(87,75,64,0.35)',
        card: '0 8px 28px -12px rgba(87,75,64,0.28)',
        lift: '0 18px 50px -20px rgba(18,84,95,0.45)',
      },
      borderRadius: {
        '4xl': '2.25rem',
        '5xl': '2.75rem',
      },
    },
  },
  plugins: [],
}
