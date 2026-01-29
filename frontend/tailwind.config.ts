// frontend/tailwind.config.ts

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "deep-blue": "#002B5B",
        "bright-cyan": "#00B8D9",
        "vibrant-orange": "#FF8A00",
        "safety-green": "#4CAF50",
      },
    },
  },
  plugins: [],
};

export default config;
