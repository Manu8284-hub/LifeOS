/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.05), 0 18px 40px rgba(15, 23, 42, 0.45)',
      },
      colors: {
        ember: '#f97316',
        aqua: '#2dd4bf',
        violet: '#8b5cf6',
      },
    },
  },
  plugins: [],
};
