import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        foreground: '#fafafa',
        card: '#0a0a0a',
        'card-foreground': '#fafafa',
        popover: '#0a0a0a',
        'popover-foreground': '#fafafa',
        primary: '#fafafa',
        'primary-foreground': '#0a0a0a',
        secondary: '#262626',
        'secondary-foreground': '#fafafa',
        muted: '#262626',
        'muted-foreground': '#a3a3a3',
        accent: '#262626',
        'accent-foreground': '#fafafa',
        destructive: '#dc2626',
        'destructive-foreground': '#fafafa',
        border: '#404040',
        input: '#404040',
        ring: '#d4d4d8',
      },
      borderRadius: {
        lg: '0.5rem',
        md: 'calc(0.5rem - 2px)',
        sm: 'calc(0.5rem - 4px)',
      },
    },
  },
  plugins: [],
}

export default config