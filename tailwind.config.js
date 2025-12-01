/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        poppins: ["Poppins", "sans-serif"], // Add Poppins
      },
      screens: {
        "custom-380": { max: "380px" },
        "custom-1024": "768px",
      },
      colors:{
        "primary":"#1D61E7"
      }
    },
  },
  plugins: [],
};
