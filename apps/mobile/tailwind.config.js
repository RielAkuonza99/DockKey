/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          coral: "#F2705B",
          coralSoft: "#FBE3DE",
          burgundy: "#4E0D16",
          burgundySoft: "#F4E1E4",
          cream: "#FFF8EC",
          green: "#2E8B78",
          greenSoft: "#DDF2EB",
          blue: "#5B8DEF",
          blueSoft: "#E3ECFB",
          lavender: "#A79BF2",
          lavenderSoft: "#EDE9FC",
          amber: "#F3B24B",
          amberSoft: "#FDF0D9",
          pink: "#F2A7C3",
          ink: "#2A2024"
        },
        light: {
          background: "#FFF8EC",
          surface: "#FFFFFF",
          elevated: "#FFFDF7",
          text: "#2A2024",
          muted: "#7A7076",
          border: "#EFE6D8"
        },
        dark: {
          background: "#1A1418",
          surface: "#241C21",
          elevated: "#2E242A",
          text: "#F7F1EA",
          muted: "#B9AEB4",
          border: "#3B2F35"
        }
      },
      borderRadius: { card: "24px", hero: "30px", control: "18px", pill: "999px" }
    }
  },
  plugins: []
};
