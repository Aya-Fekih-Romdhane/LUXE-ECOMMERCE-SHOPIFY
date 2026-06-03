import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-playfair)', 'Playfair Display', 'serif'],
        sans: ['var(--font-montserrat)', 'Montserrat', 'sans-serif']
      },
      colors: {
        // Luxe editorial palette
        ink: '#000000',
        surface: '#fcf9f8',
        'surface-container': '#f0eded',
        'on-surface-variant': '#4c4546',
        outline: '#7e7576',
        'outline-variant': '#cfc4c5',
        accent: '#fed488'
      },
      letterSpacing: {
        luxe: '0.18em'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        fadeIn: 'fadeIn 0.6s ease-out both'
      }
    }
  },
  plugins: [require('@tailwindcss/typography')]
};

export default config;
