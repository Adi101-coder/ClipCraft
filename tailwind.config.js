/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090B',
        surface: '#111113',
        card: '#18181B',
        border: 'rgba(255,255,255,0.06)',
        'border-strong': 'rgba(255,255,255,0.12)',
        primary: '#7C3AED',
        'primary-hover': '#8B5CF6',
        success: '#22C55E',
        danger: '#EF4444',
        text: '#FAFAFA',
        'text-secondary': '#A1A1AA',
        'text-muted': '#71717A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        tightish: '-0.02em',
        tighter2: '-0.03em',
      },
      borderRadius: {
        '18': '18px',
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(0,0,0,0.3), 0 8px 40px rgba(0,0,0,0.35)',
        'card': '0 1px 0 rgba(255,255,255,0.03) inset, 0 12px 40px rgba(0,0,0,0.45)',
        'card-hover': '0 1px 0 rgba(255,255,255,0.05) inset, 0 20px 60px rgba(0,0,0,0.55)',
        'glow-primary': '0 0 0 1px rgba(124,58,237,0.35), 0 8px 40px rgba(124,58,237,0.28)',
        'btn-glow': '0 8px 30px rgba(124,58,237,0.35)',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
