/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'executive-black': '#0a0a0a',
        'executive-dark': '#1a1a1f',
        'executive-border': '#2a2a32',
        'executive-highlight': '#35353f',
        gold: {
          300: '#d4b483',
          400: '#c9a050',
          500: '#b8943e',
          600: '#9a7a2e',
        },
        cream: '#f5f0e8',
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Cormorant Garamond', 'Georgia', 'serif'],
        ui: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
