import {heroui} from "@heroui/theme"

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    container: {
      center: false,
      padding: '1.5rem',
      screens: {},
    },
    extend: {
      fontFamily: {
      },
      keyframes: {
        'pulse-subtle': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.03)' },
        },
        'flash-fade': {
          '0%': { opacity: '1', transform: 'scale(1.05)', backgroundColor: 'rgb(16 185 129)' },
          '30%': { opacity: '0.8', backgroundColor: 'rgb(16 185 129 / 0.6)' },
          '100%': { opacity: '0', transform: 'scale(0.95)' },
        },
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 2s ease-in-out infinite',
        'flash-fade': 'flash-fade 3s ease-out forwards',
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
}

module.exports = config;