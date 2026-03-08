/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 木质书香系 - 主色调
        wood: {
          dark: '#8B5A2B',
          medium: '#A67B5B',
          light: '#C4A77D',
          pale: '#E8DCC4',
        },
        // 阅读状态色
        status: {
          want: '#5B8DB8',
          reading: '#E8913A',
          read: '#5BA88C',
        },
        // 纸张背景
        paper: '#FDFBF7',
        // 文字色
        ink: {
          primary: '#2C2416',
          secondary: '#6B5B45',
          muted: '#9B8B75',
        },
        // 功能色
        error: '#C45B4A',
        success: '#5BA88C',
        warning: '#D4A03C',
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'Source Han Serif SC', 'SimSun', 'serif'],
        sans: ['Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
      fontSize: {
        'h1': ['36px', { lineHeight: '1.3', fontWeight: '700' }],
        'h2': ['28px', { lineHeight: '1.3', fontWeight: '600' }],
        'h3': ['22px', { lineHeight: '1.3', fontWeight: '600' }],
        'h4': ['18px', { lineHeight: '1.4', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '1.6', fontWeight: '400' }],
        'body': ['16px', { lineHeight: '1.6', fontWeight: '400' }],
        'small': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        'tiny': ['13px', { lineHeight: '1.4', fontWeight: '500' }],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        '2xl': '48px',
        '3xl': '64px',
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        'full': '9999px',
      },
      boxShadow: {
        'card': '0 4px 20px rgba(139, 90, 43, 0.08)',
        'card-hover': '0 8px 30px rgba(139, 90, 43, 0.15)',
        'button': '0 2px 8px rgba(139, 90, 43, 0.25)',
        'input-focus': '0 0 0 3px rgba(139, 90, 43, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'fade-in-up': 'fadeInUp 0.3s ease-out',
        'pulse-slow': 'pulse 1.5s ease-in-out infinite',
        'bounce-slight': 'bounceSlight 0.3s ease',
        'spin-slow': 'spin 2s linear infinite',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceSlight: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      backgroundImage: {
        'wood-gradient': 'linear-gradient(135deg, #E8DCC4 0%, #FDFBF7 100%)',
        'warm-gradient': 'linear-gradient(180deg, #FDFBF7 0%, #E8DCC4 100%)',
      },
    },
  },
  plugins: [],
}