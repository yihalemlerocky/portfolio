/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#101018',
          secondary: '#151522',
          card: '#1C1C29',
          elevated: '#232334',
        },
        accent: {
          primary: '#8B5CF6',
          'primary-hover': '#7C3AED',
          secondary: '#06B6D4',
          'secondary-hover': '#0891B2',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#A1A1AA',
          muted: '#71717A',
        },
        border: {
          subtle: '#303041',
          strong: '#43435B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 32px -8px rgba(139, 92, 246, 0.35)',
        'glow-cyan': '0 0 32px -8px rgba(6, 182, 212, 0.3)',
        card: '0 10px 30px -12px rgba(0, 0, 0, 0.55)',
      },
      backgroundImage: {
        'grid-subtle':
          'linear-gradient(to right, rgba(48, 48, 65, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(48, 48, 65, 0.22) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-36': '36px 36px',
      },
    },
  },
  plugins: [],
};
