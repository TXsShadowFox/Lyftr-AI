import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#0d090a",
        panel: "#110c0d",
        surface: "#191213",
        "surface-weak": "#211719",
        "surface-strong": "#302024",
        line: "#35272a",
        "line-strong": "#604348",
        ink: "#f7f3f3",
        body: "#b7aeb0",
        muted: "#95898c",
        faint: "#76686b",
        accent: "#eb5a65",
        success: "#81d8a5",
        warning: "#f5b56b",
        danger: "#ff747b",
      },
      fontFamily: {
        sans: [
          '"Inter Variable"',
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono Variable"',
          '"JetBrains Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      borderRadius: {
        xs: "3px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.2" },
        },
        "dot-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
      },
      animation: {
        "fade-up": "fade-up 220ms ease-out both",
        blink: "blink 1.1s ease-in-out infinite",
        "dot-pulse": "dot-pulse 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
