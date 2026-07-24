/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#bcd2ff',
          300: '#8eb4ff',
          400: '#598cff',
          500: '#3465ff',
          600: '#1e43f5',
          700: '#1832e0',
          800: '#1a2ab5',
          900: '#1c2a8f',
        },
        platform: {
          instagram: '#E1306C',
          facebook: '#1877F2',
          linkedin: '#0A66C2',
          x: '#0F1419',
          threads: '#000000',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px -1px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
};
