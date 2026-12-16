/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'driedThyme': '#7B8070',
        'evergreenFog': '#95978A', 
        'paleOregano': '#A2A496', 
        'shade-grown': '#4E5147', 
        'brick':'#B85C38',
      }
    },
  },
  plugins: [],
}
