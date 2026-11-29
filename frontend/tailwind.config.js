/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--bg-rgb) / <alpha-value>)',
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        'surface-hover': 'rgb(var(--surface-hover-rgb) / <alpha-value>)',
        'surface-elevated': 'rgb(var(--surface-elevated-rgb) / <alpha-value>)',
        border: 'rgb(var(--border-rgb) / <alpha-value>)',
        'border-strong': 'rgb(var(--border-strong-rgb) / <alpha-value>)',
        text: 'rgb(var(--text-rgb) / <alpha-value>)',
        muted: 'rgb(var(--muted-rgb) / <alpha-value>)',
        'accent-contrast': 'var(--accent-contrast)',
        primary: {
          DEFAULT: 'rgb(var(--primary-rgb) / <alpha-value>)',
          hover: 'var(--primary-hover)',
          soft: 'rgb(var(--primary-rgb) / 0.12)',
        },
        secondary: {
          DEFAULT: 'rgb(var(--secondary-rgb) / <alpha-value>)',
          hover: 'rgb(var(--surface-hover-rgb) / <alpha-value>)',
          soft: 'rgb(var(--secondary-rgb) / 0.14)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          hover: 'var(--accent-hover)',
          soft: 'rgb(var(--accent-rgb) / 0.14)',
        },
        warm: {
          DEFAULT: 'rgb(var(--warm-rgb) / <alpha-value>)',
          soft: 'rgb(var(--warm-rgb) / 0.12)',
        },
        good: {
          DEFAULT: 'rgb(var(--good-rgb) / <alpha-value>)',
          soft: 'rgb(var(--good-rgb) / 0.12)',
        },
        danger: {
          DEFAULT: 'rgb(var(--danger-rgb) / <alpha-value>)',
          soft: 'rgb(var(--danger-rgb) / 0.12)',
        },
        sub: {
          health: 'var(--domain-fitness)',
          study: 'var(--domain-study)',
          coding: 'var(--domain-coding)',
          productivity: 'var(--accent)',
          digital: 'var(--domain-screen)',
          finance: 'var(--muted)',
          mood: 'var(--domain-sleep)',
        },
        domain: {
          study: 'rgb(var(--domain-study-rgb) / <alpha-value>)',
          coding: 'rgb(var(--domain-coding-rgb) / <alpha-value>)',
          sleep: 'rgb(var(--domain-sleep-rgb) / <alpha-value>)',
          screen: 'rgb(var(--domain-screen-rgb) / <alpha-value>)',
          fitness: 'rgb(var(--domain-fitness-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        hud: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        tech: ['Inter', 'sans-serif'],
        heading: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        grotesk: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        glow: 'none',
        'glow-cyan': 'none',
        'glow-violet': 'none',
        'glow-magenta': 'none',
        'glow-warm': 'none',
        hud: 'none',
        card: 'none',
        'glass-inset': 'none',
      },
      borderRadius: {
        card: '16px',
        control: '10px',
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
