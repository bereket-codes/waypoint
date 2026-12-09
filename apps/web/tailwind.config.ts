import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F8FA",
        surface: "#FFFFFF",
        ink: "#171923",
        muted: "#777E8B",
        line: "#E9EAF0",
        accent: {
          DEFAULT: "#635BEB",
          hover: "#544CD9",
          soft: "#EEEDFD",
          ring: "#C8C4F8",
        },
        success: { DEFAULT: "#16A36A", soft: "#E7F6EF" },
        warning: { DEFAULT: "#E6A23C", soft: "#FDF4E3" },
        danger: { DEFAULT: "#E05252", soft: "#FCECEC" },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
        "3xl": "20px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 40, 0.04)",
        lifted: "0 12px 28px -12px rgba(23, 25, 35, 0.14), 0 2px 6px rgba(23, 25, 35, 0.04)",
        pop: "0 18px 40px -16px rgba(23, 25, 35, 0.24), 0 1px 3px rgba(23, 25, 35, 0.06)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "dropdown-in": {
          from: { opacity: "0", transform: "translateY(-4px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 160ms ease-out",
        "scale-in": "scale-in 200ms cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-up": "slide-up 260ms cubic-bezier(0.16, 1, 0.3, 1)",
        "dropdown-in": "dropdown-in 140ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
