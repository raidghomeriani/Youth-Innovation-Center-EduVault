/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#1B365D',
          navyDark: '#122645',
          sky: '#22A7F0',
          green: '#39B54A',
          orange: '#F7941D'
        }
      }
    }
  },
  plugins: []
};
