/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-elevated': 'var(--surface-elevated)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        text: 'var(--text)',
        muted: 'var(--muted)',
        primary: {
          DEFAULT: '#00E5FF',
          hover: '#00C8E0',
          soft: 'rgba(0, 229, 255, 0.12)',
        },
        secondary: {
          DEFAULT: '#8B5CFF',
          hover: '#7A4AEE',
          soft: 'rgba(139, 92, 255, 0.14)',
        },
        accent: {
          DEFAULT: '#FF3DCB',
          hover: '#E825B2',
          soft: 'rgba(255, 61, 203, 0.14)',
        },
        warm: {
          DEFAULT: '#FFB347',
          soft: 'rgba(255, 179, 71, 0.14)',
        },
        good: {
          DEFAULT: '#3DFFA2',
          soft: 'rgba(61, 255, 162, 0.14)',
        },
        danger: {
          DEFAULT: '#FF4D6D',
          soft: 'rgba(255, 77, 109, 0.14)',
        },
        // Sub-score semantic tokens
        sub: {
          health: '#3DFFA2',
          study: '#00E5FF',
          coding: '#8B5CFF',
          productivity: '#00E5FF',
          digital: '#FF3DCB',
          finance: '#FFB347',
          mood: '#FFB347',
        },
      },
      fontFamily: {
        hud: ['Orbitron', 'sans-serif'],
        tech: ['Rajdhani', 'sans-serif'],
        heading: ['Orbitron', 'Rajdhani', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 25px -4px rgba(0, 229, 255, 0.4)',
        'glow-cyan': '0 0 30px -4px rgba(0, 229, 255, 0.5)',
        'glow-violet': '0 0 30px -4px rgba(139, 92, 255, 0.45)',
        'glow-magenta': '0 0 30px -4px rgba(255, 61, 203, 0.45)',
        'glow-warm': '0 0 25px -5px rgba(255, 179, 71, 0.35)',
        hud: '0 0 20px rgba(0, 229, 255, 0.15), inset 0 0 15px rgba(0, 229, 255, 0.05)',
        card: '0 12px 36px 0 rgba(0, 0, 0, 0.55)',
        'glass-inset': 'inset 0 1px 0 0 rgba(120, 200, 255, 0.2)',
      },
      animation: {
        'aurora-drift-1': 'aurora-1 25s ease-in-out infinite alternate',
        'aurora-drift-2': 'aurora-2 20s ease-in-out infinite alternate-reverse',
        'aurora-drift-3': 'aurora-3 30s ease-in-out infinite alternate',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'aurora-1': {
          '0%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(40px, 30px) scale(1.1)' },
          '100%': { transform: 'translate(-20px, 60px) scale(0.95)' },
        },
        'aurora-2': {
          '0%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(-50px, -20px) scale(1.15)' },
          '100%': { transform: 'translate(30px, 40px) scale(0.9)' },
        },
        'aurora-3': {
          '0%': { transform: 'translate(0, 0) scale(0.95)' },
          '50%': { transform: 'translate(30px, -40px) scale(1.08)' },
          '100%': { transform: 'translate(-30px, 20px) scale(1)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
