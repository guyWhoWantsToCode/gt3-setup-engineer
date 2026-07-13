import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        carbon: "#0a0a0c",
        charcoal: "#15171c",
        panel: "#1b1e25",
        line: "#2a2e37",
        accent: "#ff7a1a",
        accentDim: "#c95d10",
        signal: "#3b9eff",
        good: "#33d17a",
        warn: "#ffcf33",
        bad: "#ff4d4d",
        muted: "#8b919c",
      },
      fontFamily: {
        display: ["'Segoe UI'", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'SF Mono'", "ui-monospace", "'Cascadia Code'", "Menlo", "Consolas", "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(255, 122, 26, 0.25)",
        glowBlue: "0 0 24px rgba(59, 158, 255, 0.2)",
        card: "0 8px 32px rgba(0, 0, 0, 0.45)",
      },
      backdropBlur: {
        glass: "14px",
      },
    },
  },
  plugins: [],
};
export default config;
