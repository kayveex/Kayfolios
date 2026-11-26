/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/preline/preline.js",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        background: "#282C33",
        surface: "#21252B",
        surfaceDark: "#1B1E23",
        primaryYellow: "#FFA841",
        primaryWhite: "#FFFFFF",
        secondaryWhite: "#ABB2BF",
      },
      boxShadow: {
        brutal: "4px 4px 0px 0px #FFFFFF",
        "brutal-yellow": "4px 4px 0px 0px #FFA841",
        "brutal-lg": "6px 6px 0px 0px #FFA841",
        "brutal-sm": "3px 3px 0px 0px #FFFFFF",
      },
    },
  },
  plugins: [
    require("preline/plugin"),
    require("@tailwindcss/typography"),
  ],
};
