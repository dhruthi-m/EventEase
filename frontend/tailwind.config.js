/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#4F7CAC',       // Soft blue (Primary)
          lavender: '#A78BFA',   // Light lavender (Secondary)
          teal: '#14B8A6',       // Teal (Accent)
          navy: '#1E293B',       // Dark navy (Text)
          light: '#F8FAFC',      // Secondary background
          border: '#E2E8F0',     // Borders
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

