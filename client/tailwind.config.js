/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['Outfit', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#FEFFD2', 100: '#FFEEA9', 200: '#FFD991',
          300: '#FFBF78', 400: '#FFA450', 500: '#FF7D29',
          600: '#D95B0B', 700: '#AD4308', 800: '#84330B',
          900: '#5B250D', 950: '#351508',
        },
        accent: {
          50: '#FFFFEC', 100: '#FEFFD2', 200: '#FFF8BF',
          300: '#FFEEA9', 400: '#FFDA8F', 500: '#FFBF78',
          600: '#F29A47', 700: '#C96F22', 800: '#914817',
          900: '#623014', 950: '#381A0B',
        }
      },
      boxShadow: {
        'glow-indigo': '0 0 20px -4px rgba(255,125,41,0.42)',
        'glow-accent':  '0 0 20px -4px rgba(255,191,120,0.42)',
      }
    }
  },
  plugins: []
}
