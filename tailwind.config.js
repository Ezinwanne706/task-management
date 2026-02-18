  /** @type {import('tailwindcss').Config} */
  module.exports = {
    darkMode: ["class"],
    content: [
      "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
      screens: {
        'xs': '475px',    // Extra small screens
        'sm': '640px',    // Small screens
        'md': '768px',    // Medium screens
        'lg': '1024px',   // Large screens
        'xl': '1280px',   // Extra large screens
        '2xl': '1536px',  // 2X large screens
      },
      extend: {
        colors: {
          background: "hsl(var(--background))",
          foreground: "hsl(var(--foreground))",
          card: "hsl(var(--card))",
          "card-foreground": "hsl(var(--card-foreground))",
          popover: "hsl(var(--popover))",
          "popover-foreground": "hsl(var(--popover-foreground))",
          primary: "hsl(var(--primary))",
          "primary-foreground": "hsl(var(--primary-foreground))",
          secondary: "hsl(var(--secondary))",
          "secondary-foreground": "hsl(var(--secondary-foreground))",
          muted: "hsl(var(--muted))",
          "muted-foreground": "hsl(var(--muted-foreground))",
          accent: "hsl(var(--accent))",
          "accent-foreground": "hsl(var(--accent-foreground))",
          destructive: "hsl(var(--destructive))",
          "destructive-foreground": "hsl(var(--destructive-foreground))",
          border: "hsl(var(--border))",
          input: "hsl(var(--input))",
          ring: "hsl(var(--ring))",

          // Brand colors
          brandBlue: "#1D58D8",
          brandRed: "#DC2626",
          brandGreen: "#16A343",
          brandGray: "#656A75",
          brandYellow: "#FFCA28",
          
          // Additional brand colors from your design
          brandLightBlue: "#4482F6",
          brandEmerald: "#22C556",
          brandWarning: "#F8C117",
          brandDark: "#101828",
          brandGrayLight: "#98A2B3",
          brandGrayMedium: "#667085",
          brandGrayDark: "#344054",
          brandGrayBorder: "#EAECF0",
          brandGrayBg: "#F2F4F7",
        },
        borderRadius: {
          lg: "var(--radius)",
          md: "calc(var(--radius) - 2px)",
          sm: "calc(var(--radius) - 4px)",
        },
        animation: {
          // Progress bar animations
          'striped-move': 'stripedMove 1s linear infinite',
          'progress-fill': 'progressFill 1.5s ease-out forwards',
          'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
          'shimmer': 'shimmer 2s infinite linear',
          'bounce-soft': 'bounceSoft 0.6s ease-in-out infinite',
          
          // Component animations
          'slide-in': 'slide-in 0.3s ease-out',
          'fade-in': 'fadeIn 0.5s ease-out',
          'scale-in': 'scaleIn 0.3s ease-out',
          'spin-slow': 'spin 3s linear infinite',
        },
        keyframes: {
          // Progress bar animations
          stripedMove: {
            '0%': { backgroundPosition: '0 0' },
            '100%': { backgroundPosition: '20px 0' },
          },
          progressFill: {
            '0%': { width: '0%' },
            '100%': { width: 'var(--progress-width)' },
          },
          pulseGlow: {
            '0%, 100%': { boxShadow: '0 0 0 rgba(59, 130, 246, 0.5)' },
            '50%': { boxShadow: '0 0 8px rgba(59, 130, 246, 0.8)' },
          },
          shimmer: {
            '0%': { backgroundPosition: '-1000px 0' },
            '100%': { backgroundPosition: '1000px 0' },
          },
          bounceSoft: {
            '0%, 100%': { transform: 'translateY(0)' },
            '50%': { transform: 'translateY(-2px)' },
          },
          
          // Component animations
          'slide-in': {
            '0%': { transform: 'translateX(100%)', opacity: '0' },
            '100%': { transform: 'translateX(0)', opacity: '1' },
          },
          fadeIn: {
            '0%': { opacity: '0' },
            '100%': { opacity: '1' },
          },
          scaleIn: {
            '0%': { transform: 'scale(0.95)', opacity: '0' },
            '100%': { transform: 'scale(1)', opacity: '1' },
          },
        },
        transitionTimingFunction: {
          'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
          'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        },
        transitionDuration: {
          'slow': '500ms',
          'slower': '800ms',
          'slowest': '1200ms',
        },
        spacing: {
          '18': '4.5rem',
          '88': '22rem',
          '128': '32rem',
          '144': '36rem',
        },
        fontSize: {
          'xxs': '0.625rem',
          '3.5xl': '2rem',
          '4.5xl': '2.5rem',
        },
        boxShadow: {
          'xs': '0px 1px 2px 0px rgba(16, 24, 40, 0.05)',
          'sm': '0px 1px 3px 0px rgba(16, 24, 40, 0.10), 0px 1px 2px 0px rgba(16, 24, 40, 0.06)',
          'md': '0px 4px 8px -2px rgba(16, 24, 40, 0.10), 0px 2px 4px -2px rgba(16, 24, 40, 0.06)',
          'lg': '0px 12px 16px -4px rgba(16, 24, 40, 0.10), 0px 4px 6px -2px rgba(16, 24, 40, 0.05)',
          'xl': '0px 20px 24px -4px rgba(16, 24, 40, 0.10), 0px 8px 8px -4px rgba(16, 24, 40, 0.04)',
          '2xl': '0px 24px 48px -12px rgba(16, 24, 40, 0.25)',
          '3xl': '0px 32px 64px -12px rgba(16, 24, 40, 0.2)',
        },
        backgroundImage: {
          'striped-gradient': 'linear-gradient(45deg, rgba(255, 255, 255, 0.2) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.2) 50%, rgba(255, 255, 255, 0.2) 75%, transparent 75%, transparent)',
          'striped-gradient-dark': 'linear-gradient(45deg, rgba(0, 0, 0, 0.2) 25%, transparent 25%, transparent 50%, rgba(0, 0, 0, 0.2) 50%, rgba(0, 0, 0, 0.2) 75%, transparent 75%, transparent)',
        },
        backgroundSize: {
          'striped-sm': '10px 10px',
          'striped-md': '15px 15px',
          'striped-lg': '20px 20px',
        },
      },
    },
    plugins: [],
  };