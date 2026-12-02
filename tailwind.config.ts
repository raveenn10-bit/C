import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: "#063D20",
        organic: "#287A35",
        lime: "#A4D936",
        gold: "#D4A437",
        ivory: "#FAF8F0",
        charcoal: "#18251D",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        sinhala: ["var(--font-sinhala)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
