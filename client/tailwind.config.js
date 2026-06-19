/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#4e5c8b',
        'primary-dark': '#374572',
        'primary-container': '#6775a5',
        surface: '#fbf8ff',
        'surface-low': '#f5f2f9',
        'surface-container': '#efedf3',
        'surface-high': '#eae7ee',
        'on-surface': '#1b1b20',
        'on-surface-variant': '#45464f',
        outline: '#757680',
        'outline-variant': '#c6c6d0',
      },
      fontFamily: {
        heading: ['Hanken Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: { xl: '1rem', '2xl': '1.5rem' },
      boxShadow: {
        card: '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        'card-hover': '0 10px 15px -3px rgb(0 0 0 / 0.08)',
      },
    },
  },
  plugins: [],
}