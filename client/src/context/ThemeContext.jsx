import { createContext, useContext, useState, useEffect, useRef } from "react";

const ThemeContext = createContext();

// 🎨 Softer, darker gradients for each mood
const moodThemes = {
  Happy: "from-yellow-600 to-orange-700",
  Sad: "from-blue-950 to-cyan-800",
  Angry: "from-red-900 to-red-700",
  Neutral: "from-gray-900 to-gray-700",
  Fear: "from-purple-950 to-indigo-900",
  Surprise: "from-pink-800 to-fuchsia-700",
  Disgust: "from-green-950 to-lime-800",
};

export const ThemeProvider = ({ children }) => {
  const [currentMood, setCurrentMoodState] = useState("Happy");
  const [currentSong, setCurrentSong] = useState(null);

  // store last 20 moods → for mood history graph
  const moodHistoryRef = useRef([]);

  // Set mood + record history + set theme background
  function setCurrentMood(mood) {
    if (!mood) return;

    setCurrentMoodState((prevMood) => {
      if (prevMood !== mood) {
        moodHistoryRef.current = [mood, ...moodHistoryRef.current].slice(0, 20);
      }
      return mood;
    });
  }

  // get mood history for graph
  function getMoodHistory() {
    return [...moodHistoryRef.current];
  }

  // current theme data
  const theme = { bg: moodThemes[currentMood] || moodThemes.Neutral };

  // helper to play a specific song from other components
  const playSong = (mood, song) => {
    setCurrentMood(mood);
    setCurrentSong(song);
  };

  // persist last mood
  useEffect(() => {
    try {
      localStorage.setItem("tuneaura_last_mood", currentMood);
    } catch {}
  }, [currentMood]);

  // load last mood on app start
  useEffect(() => {
    try {
      const savedMood = localStorage.getItem("tuneaura_last_mood");
      if (savedMood) setCurrentMoodState(savedMood);
    } catch {}
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        currentMood,
        setCurrentMood,
        currentSong,
        setCurrentSong,
        playSong,
        theme,
        getMoodHistory,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
