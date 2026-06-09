/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3D251E', // Dark brown
          light: '#654334',   // Light brown
          dark: '#2A1711',
        },
        secondary: {
          DEFAULT: '#D4A373', // Beige/accent
          light: '#E9C46A',
          dark: '#A67C52',
        },
        light: {
          DEFAULT: '#FFFDF8', // Cream background
          muted: '#F5EFE6',
          gray: '#E6DFD3',
        },
        darktext: {
          DEFAULT: '#3D251D',
        }
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
        script: ['Great Vibes', 'cursive'],
      }
    },
  },
  plugins: [],
}
