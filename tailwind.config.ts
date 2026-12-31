import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f8fd',
          100: '#e3f0fa',
          200: '#c5dfef',
          300: '#9dc5e2',
          400: '#72a3c7',
          500: '#4b799e',
          600: '#2d5377',
          700: '#1c3b64',
          800: '#0d2e5c',
          900: '#01265a',
          950: '#011a40',
        },
        peach: {
          50: '#fff5f0',
          100: '#fce6da',
          200: '#f8cbb6',
          300: '#f4ad8e',
          400: '#ec8c67',
          500: '#d66945',
          600: '#b84e2c',
          700: '#9c3b22',
          800: '#782b18',
        },
        lavender: {
          50: '#fcfbff',
          100: '#f6f3fc',
          200: '#ece6f8',
          300: '#dcd3ef',
          400: '#bfb2de',
        },
        surface: {
          primary: '#eaedf5',
          secondary: '#dfe4ef',
          tertiary: '#d8e7f5',
          card: '#fdfcff',
          inverse: '#081b38',
        },
        ink: {
          primary: '#0b2247',
          secondary: '#42556e',
          muted: '#586980',
          inverse: '#f8f6fd',
        },
        line: {
          subtle: '#e3dcf2',
          default: '#cfc7e2',
          strong: '#748397',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(1, 38, 90, 0.05)',
        atelier: '0 18px 48px -18px rgba(1, 38, 90, 0.16), 0 8px 20px -12px rgba(244, 173, 142, 0.22)',
        peachGlow: '0 10px 30px -8px rgba(236, 140, 103, 0.35)',
        powderGlow: '0 12px 32px -10px rgba(157, 197, 226, 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
