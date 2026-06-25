/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#1A1A2E',
          secondary: '#16213E',
          card: '#222244',
          hover: '#2A2A4A',
        },
        accent: {
          green: '#2ECC71',
          greenHover: '#27AE60',
          greenDark: '#1E8449',
          orange: '#E67E22',
          orangeHover: '#D35400',
          red: '#E74C3C',
          redHover: '#C0392B',
          teal: '#1ABC9C',
          tealHover: '#16A085',
          blue: '#3498DB',
        },
        text: {
          primary: '#040101',
          secondary: '#2d2d6d',
          muted: '#070714',
        },
      },
    },
  },
  plugins: [],
}

