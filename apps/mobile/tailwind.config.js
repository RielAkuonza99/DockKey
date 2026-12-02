/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          accent: "#FFD60A",
          accentInk: "#8A6A00",
          accentSoft: "#2A2410",
          accentBorder: "#3D3512",
          onAccent: "#111113",
          danger: "#FF453A",
          dangerSoft: "#3A1512",
          success: "#30D158",
          successSoft: "#0F2E1B",
          info: "#64D2FF",
          infoSoft: "#0F2430",
          warning: "#FFD60A",
          warningSoft: "#2E2410",

          // Alias lama
          coral: "#FFD60A",
          coralSoft: "#2A2410",
          burgundy: "#F4F4F5",
          burgundySoft: "#1C1C1F",
          cream: "#FFF8EC",
          green: "#30D158",
          greenSoft: "#0F2E1B",
          blue: "#64D2FF",
          blueSoft: "#0F2430",
          lavender: "#B7A6FF",
          lavenderSoft: "#241F3A",
          amber: "#FFD60A",
          amberSoft: "#2E2410",
          pink: "#FF8FB1",
          pinkSoft: "#3A1622",
          ink: "#F4F4F5"
        },
        light: {
          background: "#F5F5F7",
          surface: "#FFFFFF",
          elevated: "#ECECEF",
          text: "#111113",
          muted: "#6B6B70",
          faint: "#9A9AA0",
          border: "#E2E2E6"
        },
        dark: {
          background: "#0B0B0C",
          surface: "#151517",
          elevated: "#1E1E21",
          text: "#F5F5F7",
          muted: "#8E8E93",
          faint: "#5A5A5F",
          border: "#2C2C30"
        }
      },
      borderRadius: {
        card: "20px",
        hero: "28px",
        control: "16px",
        pill: "999px",
        field: "999px"
      }
    }
  },
  plugins: []
};
