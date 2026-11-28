import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        engineering: {
          bg: "#F8FAFC",
          grid: "#E2E8F0",
          accent: "#2563EB",
          dark: "#0F172A",
        },
      },
    },
  },
  plugins: [],
};
export default config;
