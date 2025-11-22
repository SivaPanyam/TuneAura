// Simple gradient + accent colors per mood
const moodThemes = {
  Happy:   { bg: "from-yellow-400 to-orange-500", accent: "text-yellow-300" },
  Sad:     { bg: "from-blue-900 to-cyan-600",     accent: "text-blue-300" },
  Angry:   { bg: "from-red-800 to-red-600",       accent: "text-red-300" },
  Neutral: { bg: "from-gray-800 to-gray-600",     accent: "text-gray-300" },
  Fear:    { bg: "from-purple-900 to-indigo-700", accent: "text-purple-300" },
  Disgust: { bg: "from-green-900 to-lime-700",    accent: "text-lime-300" },
  Surprise:{ bg: "from-pink-700 to-fuchsia-500",  accent: "text-pink-300" },
};
export default moodThemes;
