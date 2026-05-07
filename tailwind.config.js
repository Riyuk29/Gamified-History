// Tailwind/NativeWind is not part of the current runtime stack.
// This file is intentionally dependency-free so external tooling can inspect
// it without requiring packages that are not installed.
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        accent: '#d4a017',
        surface: '#13131a',
        surface2: '#1c1c26',
        muted: 'rgba(240,236,226,0.55)',
      },
    },
  },
  plugins: [],
}
