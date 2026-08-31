import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17110e', ink2: '#241a16', char: '#0f0a08',
        wine: '#4a1226', wine2: '#6b1e33', grape: '#46243e', earth: '#2c2018', olive: '#57573b',
        cream: '#f3ebdd', paper: '#ede3d0', stone: '#c9bca8', gold: '#c6a15b', gold2: '#e3c98f',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: { cine: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    },
  },
  plugins: [],
};

export default config;
