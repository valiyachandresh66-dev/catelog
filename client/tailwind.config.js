/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#e6f7f2',
          100: '#c0eadd',
          200: '#96dbc6',
          300: '#61caad',
          400: '#30bb97',
          500: '#1fa37e',
          600: '#178f6e',
          700: '#107a5c',
          800: '#09644b',
          900: '#054e3a',
          950: '#02312n',
        },
        surface: {
          950: '#eef2ef',
          900: '#e4ebe5',
          800: '#d5e0d7',
          700: '#b8ccbb',
          600: '#94a89a',
          500: '#64748b',
          400: '#4a5a52',
          300: '#334039',
          200: '#1e2922',
          100: '#111a14',
          50:  '#080d09',
        },
        card: '#ffffff',
        danger: {
          DEFAULT: '#ff4d4f',
          light:   '#fff1f0',
          dark:    '#d9363e',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        shimmer: 'shimmer 2s infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: 0, transform: 'scale(0.95)' }, to: { opacity: 1, transform: 'scale(1)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
}
