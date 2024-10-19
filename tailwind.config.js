import { nextui } from '@nextui-org/theme'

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
  },
  darkMode: "class",
  plugins: [nextui({
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          background: "#F5F5F5FF",
          primary: "#4C44F3",
          secondary: "#DDDBFF",
          foreground: '#050316',
          accent: '#443DFF'
        }
      }
    }
  })],
}
