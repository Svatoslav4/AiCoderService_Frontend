/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        bg: '#0a0a14',
        panel: '#11111d',
        card: '#151524',
        line: '#24243a',
        brand: { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' },
      },
      boxShadow: { glow: '0 0 40px -8px rgba(139,92,246,0.55)' },
    },
  },
  plugins: [],
};
