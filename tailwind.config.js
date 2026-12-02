/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f6f5f2',
          100: '#e8e6e0',
          200: '#d1cec4',
          300: '#b0ab9d',
          400: '#8a8474',
          500: '#6b6558',
          600: '#514c42',
          700: '#3d3932',
          800: '#2b2823',
          900: '#1c1a16',
          950: '#12100d',
        },
        gold: {
          50: '#fbf7ef',
          100: '#f5ebd5',
          200: '#ead5a8',
          300: '#ddb974',
          400: '#d1a153',
          500: '#c08b3c',
          600: '#a56e2f',
          700: '#845327',
          800: '#6b4423',
          900: '#593a20',
          950: '#331d0f',
        },
        ivory: '#faf7f0',
        cream: '#f3eee3',
        sand: '#e9e1d2',
        wine: {
          100: '#f3e3e4',
          500: '#9c3b42',
          600: '#822f36',
          700: '#6a262c',
          800: '#551e23',
        },
        sage: {
          100: '#e6ebe3',
          500: '#6f8570',
          600: '#5a6f5c',
          700: '#49594b',
        },
        success: {
          100: '#e3f2e7',
          600: '#2e7d43',
        },
        warning: {
          100: '#f9edd8',
          600: '#b07519',
        },
        error: {
          100: '#f7e1e1',
          600: '#b03a3a',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['"Jost"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.25em',
      },
      maxWidth: {
        '8xl': '88rem',
      },
    },
  },
  plugins: [],
};
