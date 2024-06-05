import {nextui} from '@nextui-org/theme'

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    container: {
      padding: "1.5rem",
      center: true,
    },
    extend: {
      colors: {
        white: '#EBE9FC'
      }
    },
  },
  darkMode: "class",
  plugins: [nextui({
    defaultTheme: 'dark',
    themes: {
      dark: {
        colors: {
          background: "#010104",
          primary: "#3A31D8",
          secondary: "#020024",
          foreground: '#EBE9FC',
          accent: '#0600C2'
        }
      }
    }
  })],
}
