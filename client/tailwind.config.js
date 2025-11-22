/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  safelist: [
    "from-yellow-600", "to-orange-700",
    "from-blue-950", "to-cyan-800",
    "from-red-900", "to-red-700",
    "from-gray-900", "to-gray-700",
    "from-purple-950", "to-indigo-900",
    "from-pink-800", "to-fuchsia-700",
    "from-green-950", "to-lime-800",
  ],
  plugins: [],
};
