/**
 * Tailwind is the only place the design tokens live. Fonts and the palette come
 * from the paper-and-pine system; anything else in the app is a utility class.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx,html}", "./public/index.html"],
  corePlugins: {
    // The stylesheet keeps its own base rules while the pages are converted.
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        paper: "#faf8f4",
        surface: "#ffffff",
        ink: "#17181a",
        body: "#33383d",
        muted: "#6e7378",
        line: "#ebe5db",
        "line-soft": "#f1ece4",
        accent: "#0e5c4a",
        "accent-ink": "#0a4437",
        "accent-soft": "#e6efea",
        chip: "#f2ede5",
        like: "#d8415b",
        danger: "#b3352f",
        skeleton: "#efeadf",
      },
      fontFamily: {
        display: [
          "Bricolage Grotesque",
          "Instrument Sans",
          "system-ui",
          "sans-serif",
        ],
        ui: ["Instrument Sans", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        sm: "10px",
        DEFAULT: "14px",
        lg: "18px",
        pill: "999px",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(23, 24, 26, 0.04)",
        DEFAULT: "0 8px 24px rgba(23, 24, 26, 0.06)",
      },
      maxWidth: {
        col: "680px",
        wide: "1080px",
      },
    },
  },
  plugins: [],
};
