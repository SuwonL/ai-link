import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff5f6",
          100: "#ffe4e8",
          200: "#ffc9d2",
          300: "#ff9fb0",
          400: "#ff6b85",
          500: "#f8415f",
          600: "#e12a4a",
          700: "#bd1f3b",
          800: "#9c1c35",
          900: "#841c32",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
