/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'warm-pink': '#FFE4E1',
        'soft-purple': '#E6E6FA',
        'light-coral': '#F08080',
        'pale-violet': '#DB7093',
        'lavender': '#E6E6FA',
        'muted-rose': '#BC8F8F',
      },
      fontFamily: {
        'cute': ['"Comic Sans MS"', 'cursive', 'sans-serif'],
        'warm': ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
