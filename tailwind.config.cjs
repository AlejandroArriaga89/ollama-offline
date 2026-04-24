/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"Fira Code"', 'monospace'],
      },
      colors: {
        glass: {
          light: 'rgba(255, 255, 255, 0.65)',
          dark: 'rgba(30, 30, 30, 0.72)',
          borderLight: 'rgba(255, 255, 255, 0.35)',
          borderDark: 'rgba(255, 255, 255, 0.1)',
        },
        ios: {
          blue: '#007AFF',
          blueHover: '#0051D5',
          green: '#34C759',
          red: '#FF3B30',
          orange: '#FF9500',
          purple: '#5856D6',
          gray: {
            100: '#F2F2F7',
            200: '#E5E5EA',
            300: '#D1D1D6',
            400: '#C7C7CC',
            500: '#AEAEB2',
            600: '#8E8E93',
            700: '#636366',
            800: '#48484A',
            900: '#3A3A3C',
            1000: '#2C2C2E',
            1100: '#1C1C1E',
            1200: '#000000',
          },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)',
        'glass-dark': '0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.15)',
        'glass-light': '0 8px 32px rgba(0, 0, 0, 0.05), 0 2px 8px rgba(0, 0, 0, 0.03)',
        ios: '0 4px 16px rgba(0, 0, 0, 0.08)',
        'ios-dark': '0 4px 16px rgba(0, 0, 0, 0.25)',
        glow: '0 0 20px rgba(0, 122, 255, 0.15)',
        'glow-dark': '0 0 20px rgba(0, 122, 255, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        '.glass': {
          background: 'rgba(255, 255, 255, 0.72)',
          'backdrop-filter': 'saturate(180%) blur(20px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(20px)',
          'border-color': 'rgba(255, 255, 255, 0.35)',
        },
        '.glass-dark': {
          background: 'rgba(30, 30, 30, 0.72)',
          'backdrop-filter': 'saturate(180%) blur(20px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(20px)',
          'border-color': 'rgba(255, 255, 255, 0.1)',
        },
        '.glass-card': {
          background: 'rgba(255, 255, 255, 0.72)',
          'border-width': '1px',
          'border-style': 'solid',
          'border-color': 'rgba(255, 255, 255, 0.35)',
          'box-shadow': '0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.06)',
          'backdrop-filter': 'saturate(180%) blur(20px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(20px)',
        },
        '.glass-input': {
          background: 'rgba(255, 255, 255, 0.5)',
          'border-width': '1px',
          'border-style': 'solid',
          'border-color': 'rgba(0, 0, 0, 0.08)',
          'backdrop-filter': 'saturate(180%) blur(10px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(10px)',
        },
        '.glass-input-dark': {
          background: 'rgba(44, 44, 46, 0.6)',
          'border-width': '1px',
          'border-style': 'solid',
          'border-color': 'rgba(255, 255, 255, 0.08)',
          'backdrop-filter': 'saturate(180%) blur(10px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(10px)',
        },
        '.glass-sidebar': {
          background: 'rgba(248, 248, 250, 0.85)',
          'backdrop-filter': 'saturate(180%) blur(20px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(20px)',
        },
        '.glass-sidebar-dark': {
          background: 'rgba(28, 28, 30, 0.85)',
          'backdrop-filter': 'saturate(180%) blur(20px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(20px)',
        },
        '.glass-message-user': {
          background: 'linear-gradient(135deg, rgba(0, 122, 255, 0.9) 0%, rgba(88, 86, 214, 0.9) 100%)',
          'backdrop-filter': 'blur(10px)',
          '-webkit-backdrop-filter': 'blur(10px)',
          'box-shadow': '0 4px 16px rgba(0, 122, 255, 0.2)',
        },
        '.glass-message-assistant': {
          background: 'rgba(255, 255, 255, 0.6)',
          'border-width': '1px',
          'border-style': 'solid',
          'border-color': 'rgba(0, 0, 0, 0.06)',
          'backdrop-filter': 'saturate(180%) blur(12px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(12px)',
          'box-shadow': '0 2px 8px rgba(0, 0, 0, 0.04)',
        },
        '.glass-message-assistant-dark': {
          background: 'rgba(44, 44, 46, 0.7)',
          'border-width': '1px',
          'border-style': 'solid',
          'border-color': 'rgba(255, 255, 255, 0.06)',
          'backdrop-filter': 'saturate(180%) blur(12px)',
          '-webkit-backdrop-filter': 'saturate(180%) blur(12px)',
          'box-shadow': '0 2px 8px rgba(0, 0, 0, 0.15)',
        },
        '.text-gradient': {
          'background-image': 'linear-gradient(135deg, #007AFF 0%, #5856D6 100%)',
          '-webkit-background-clip': 'text',
          '-webkit-text-fill-color': 'transparent',
        },
      });
    },
  ],
};
