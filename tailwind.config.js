/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lumina: {
          bg: '#F6F8F6',
          surface: '#FFFFFF',
          subtle: '#FAFBF9',
          primary: '#1E5B50',
          primaryDark: '#17483F',
          primarySoft: '#E3EEE8',
          accent: '#15566A',
          accentSoft: '#E5F0F3',
          text: '#202D29',
          muted: '#5C6B63',
          subtleText: '#718078',
          border: '#E5EBE7',
          borderStrong: '#D2DDD7',
          success: '#32815D',
          warning: '#B7791F',
          error: '#B94C4C'
        }
      },
      borderRadius: {
        lumina: '10px',
        'lumina-lg': '12px',
        'lumina-xl': '14px'
      }
    }
  },
  plugins: []
};
