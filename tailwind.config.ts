import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        bg: "#08080a",
        surface: "#141417",
        surface2: "#1c1c21",
        border: "#26262c",
        accent: {
          from: "#7c3aed",
          to: "#ec4899",
        },
      },
      backgroundImage: {
        "accent-gradient": "linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
