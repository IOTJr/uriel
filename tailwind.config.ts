import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', './electron/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#050816',
          900: '#0a1020',
          800: '#101a33',
        },
        aurora: {
          400: '#84cc16',
          500: '#22c55e',
          600: '#16a34a',
        },
      },
      boxShadow: {
        glow: '0 0 40px rgba(34, 197, 94, 0.24)',
      },
    },
  },
  plugins: [],
} satisfies Config;
