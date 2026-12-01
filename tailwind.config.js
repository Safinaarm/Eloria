/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#FDFBF7',
          100: '#F9F5EC',
          200: '#F1E6CF',
          300: '#E7D4AD',
          400: '#DABF87',
          500: '#C9A959', // Primary luxury gold
          600: '#B08E3B',
          700: '#8A6D27',
          800: '#69511B',
          900: '#4A3812',
        },
        slate: {
          850: '#151E2E',
          925: '#0B1120',
          950: '#070B14',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Cinzel', 'Playfair Display', 'Georgia', 'serif'],
      }
    },
  },
  plugins: [],
}
