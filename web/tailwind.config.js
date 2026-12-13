/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#EFE2CB",
        paper: {
          DEFAULT: "#FFF8EC",
          deep: "#F4E7D5",
          card: "#FFFFFF",
        },
        ink: {
          DEFAULT: "#2A2024",
          soft: "#6E6268",
        },
        burgundy: {
          DEFAULT: "#4E0D16",
          deep: "#35070D",
        },
        coral: {
          DEFAULT: "#F2705B",
          deep: "#B84332",
          soft: "#FBE3DE",
        },
        moss: "#2E8B78",
        "moss-deep": "#1F6B5B",
        line: "#E8DCCB",
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(42, 32, 36, 0.05), 0 12px 32px rgba(42, 32, 36, 0.07)",
        lift: "0 2px 4px rgba(42, 32, 36, 0.07), 0 24px 48px rgba(42, 32, 36, 0.11)",
        shell: "0 32px 64px -44px rgba(42, 32, 36, 0.55)",
      },
    },
  },
  plugins: [],
};
