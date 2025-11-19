/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        stage: {
          dark: '#0f172a',
          glow: '#1e293b',
        },
        accent: {
          primary: '#f97316',
          secondary: '#facc15',
        },
      },
      boxShadow: {
        'stage-inner': 'inset 0 0 80px rgba(15, 23, 42, 0.85)',
      },
    },
  },
  plugins: [],
};
