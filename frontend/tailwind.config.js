/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Core palette
        cream:    '#FDF6EC',
        parchment:'#F5E6CC',
        saffron:  '#E8A020',
        turmeric: '#D4840A',
        spice:    '#B03A2E',
        clay:     '#8B4513',
        sage:     '#6B8F6B',
        smoke:    '#3D2B1F',
        // Accents
        cardamom: '#7D6B52',
        ember:    '#C0392B',
        gold:     '#F4C842',
        fog:      '#F8F0E3',
      },
      fontFamily: {
        serif:  ['"Playfair Display"', 'Georgia', 'serif'],
        sans:   ['"Inter"', 'system-ui', 'sans-serif'],
        script: ['"Dancing Script"', 'cursive'],
      },
      backgroundImage: {
        'warm-gradient':   'linear-gradient(135deg, #FDF6EC 0%, #F5E6CC 40%, #FDF0E0 100%)',
        'hero-gradient':   'linear-gradient(160deg, #2C1810 0%, #4A1C0A 35%, #6B2D0F 65%, #3D1505 100%)',
        'card-gradient':   'linear-gradient(145deg, #FFFFFF 0%, #FDF6EC 100%)',
        'spice-gradient':  'linear-gradient(135deg, #E8A020 0%, #C0392B 100%)',
        'paper-texture':   "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'warm':    '0 4px 24px rgba(61, 43, 31, 0.08)',
        'warm-lg': '0 8px 40px rgba(61, 43, 31, 0.14)',
        'warm-xl': '0 20px 60px rgba(61, 43, 31, 0.18)',
        'glow':    '0 0 30px rgba(232, 160, 32, 0.3)',
        'inset':   'inset 0 2px 8px rgba(61, 43, 31, 0.06)',
      },
      borderRadius: {
        'xl':  '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      animation: {
        'fade-in':    'fadeIn 0.6s ease-out',
        'fade-up':    'fadeUp 0.7s ease-out',
        'slide-up':   'slideUp 0.5s ease-out',
        'scale-in':   'scaleIn 0.4s ease-out',
        'float':      'float 6s ease-in-out infinite',
        'steam':      'steam 3s ease-in-out infinite',
        'pulse-warm': 'pulseWarm 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'bounce-dot': 'bounceDot 1.4s infinite ease-in-out both',
        'shimmer':    'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' }, to: { opacity: '1' } },
        fadeUp:    { from: { opacity: '0', transform: 'translateY(30px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideUp:   { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(0.95)' }, to: { opacity: '1', transform: 'scale(1)' } },
        float:     { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        steam:     { '0%,100%': { opacity: '0.4', transform: 'translateY(0) scaleX(1)' }, '50%': { opacity: '0.8', transform: 'translateY(-8px) scaleX(1.2)' } },
        pulseWarm: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.7' } },
        bounceDot: { '0%,80%,100%': { transform: 'scale(0)' }, '40%': { transform: 'scale(1)' } },
        shimmer:   { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
}
