import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import songsDB from "../data/songs";

export default function PlayerControls() {
  const { currentMood, setCurrentMood, currentSong, setCurrentSong } = useTheme();

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [playMode, setPlayMode] = useState("normal"); // normal | loop | shuffle
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState(null);

  const [currentTime, setCurrentTime] = useState("00:00");
  const [durationTime, setDurationTime] = useState("00:00");

  const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tuneaura_recent")) || [];
    } catch {
      return [];
    }
  });

  const [likedSongs, setLikedSongs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("likedSongs")) || [];
    } catch {
      return [];
    }
  });

  const audioRef = useRef(null);

  // ------------------------------
  // LOAD MOOD + SONG LIST
  // ------------------------------
  const moodKey = songsDB[currentMood] ? currentMood : "Happy";
  const playlist = songsDB[moodKey];

  const songs = playlist.songs.map((file) => playlist.folder + "/" + file);
  const cover = playlist.cover;

  const activeSong = currentSong || songs[index];
  const activeSongName = activeSong?.split("/").pop() || "";

  // ------------------------------
  // SAVE RECENT & LIKED
  // ------------------------------
  useEffect(() => {
    localStorage.setItem("tuneaura_recent", JSON.stringify(recentlyPlayed));
  }, [recentlyPlayed]);

  useEffect(() => {
    localStorage.setItem("likedSongs", JSON.stringify(likedSongs));
  }, [likedSongs]);

  // ------------------------------
  // FORMAT TIME
  // ------------------------------
  const formatTime = (sec) => {
    if (!sec || isNaN(sec)) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m < 10 ? "0" + m : m}:${s < 10 ? "0" + s : s}`;
  };

  // ------------------------------
  // AUDIO EVENTS
  // ------------------------------
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setProgress((audio.currentTime / audio.duration) * 100 || 0);
      setCurrentTime(formatTime(audio.currentTime));
      setDurationTime(formatTime(audio.duration));
    };

    const onEnd = () => {
      if (playMode === "loop") {
        audio.currentTime = 0;
        audio.play();
        return;
      }

      if (playMode === "shuffle") {
        const r = Math.floor(Math.random() * songs.length);
        setIndex(r);
        setCurrentSong(null);
        return;
      }

      setIndex((prev) => (prev + 1) % songs.length);
      setCurrentSong(null);
    };

    const onPlay = () => {
      setIsPlaying(true);
      addToRecentlyPlayed(activeSongName);
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("play", onPlay);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("play", onPlay);
    };
  }, [playMode, songs, activeSongName]);

  // ------------------------------
  // LOAD SONG WHEN CHANGED
  // ------------------------------
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.load();
    audio.volume = volume;

    // DO NOT AUTOPLAY
    if (currentSong) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [activeSong, index]);

  // ------------------------------
  // CONTROLS
  // ------------------------------
  const handlePlay = () => {
    audioRef.current.play();
    setIsPlaying(true);
  };

  const handlePause = () => {
    audioRef.current.pause();
    setIsPlaying(false);
  };

  const handleNext = () => {
    setCurrentSong(null);
    setIndex((i) => (i + 1) % songs.length);
  };

  const handlePrev = () => {
    setCurrentSong(null);
    setIndex((i) => (i - 1 + songs.length) % songs.length);
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    const val = e.target.value;
    audio.currentTime = (val / 100) * (audio.duration || 1);
    setProgress(val);
  };

  const togglePlayMode = () => {
    setPlayMode((m) =>
      m === "normal" ? "loop" : m === "loop" ? "shuffle" : "normal"
    );
  };

  const getModeSymbol = () =>
    playMode === "loop" ? "🔁" : playMode === "shuffle" ? "🔀" : "➡️";

  // ------------------------------
  // RECENTLY PLAYED (MAX 5)
  // ------------------------------
  const addToRecentlyPlayed = (name) => {
    if (!name) return;

    setRecentlyPlayed((prev) => {
      const filtered = prev.filter((x) => x !== name);
      return [name, ...filtered].slice(0, 5);
    });
  };

  // ------------------------------
  // LIKE SONG
  // ------------------------------
  const toggleLike = () => {
    setLikedSongs((prev) =>
      prev.includes(activeSongName)
        ? prev.filter((s) => s !== activeSongName)
        : [...prev, activeSongName]
    );
  };

  const isLiked = likedSongs.includes(activeSongName);

  // ------------------------------
  // PLAY SONG FROM RECENTS
  // ------------------------------
  const playRecent = (song) => {
    for (let mood of Object.keys(songsDB)) {
      const file = songsDB[mood].songs.find((s) => s === song);
      if (file) {
        setCurrentMood(mood);
        setCurrentSong(songsDB[mood].folder + "/" + file);
        setTimeout(() => audioRef.current.play().catch(() => {}), 150);
        break;
      }
    }
  };

  // ------------------------------
  // UI
  // ------------------------------
  return (
    <div className="relative h-full flex flex-col items-center text-white p-4 overflow-y-auto">

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute top-3 right-3 bg-purple-600 px-4 py-2 rounded-lg text-sm"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <h2 className="text-lg mb-3">TuneAura Player</h2>

      {/* Mood Selector */}
      <select
        value={moodKey}
        onChange={(e) => {
          setCurrentMood(e.target.value);
          setCurrentSong(null);
          setIndex(0);
        }}
        className="bg-neutral-800 text-white p-2 rounded-lg mb-3 w-3/4"
      >
        {Object.keys(songsDB).map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>

      {/* Audio */}
      <audio ref={audioRef} src={activeSong} preload="auto" />

      {/* Cover */}
      <div className="w-3/4 aspect-square rounded-xl overflow-hidden shadow-xl mb-3">
        <motion.img
          key={activeSong}
          src={cover}
          initial={{ opacity: 0.4, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 text-3xl mb-3">
        <button onClick={handlePrev}>⏮</button>

        {!isPlaying ? (
          <button onClick={handlePlay}>▶️</button>
        ) : (
          <button onClick={handlePause}>⏸</button>
        )}

        <button onClick={handleNext}>⏭</button>

        <button onClick={togglePlayMode}>{getModeSymbol()}</button>

        <motion.button
          onClick={toggleLike}
          animate={isLiked ? { scale: [1, 1.3, 1] } : {}}
          className={isLiked ? "text-red-500" : "text-gray-400"}
        >
          ❤️
        </motion.button>
      </div>

      {/* Time row */}
      <div className="w-3/4 flex justify-between text-xs text-gray-400 mb-1">
        <span>{currentTime}</span>
        <span>{durationTime}</span>
      </div>

      {/* Seek bar */}
      <input
        type="range"
        min="0"
        max="100"
        value={progress}
        onChange={handleSeek}
        className="w-3/4 accent-green-400 mb-2"
      />

      {/* NOW PLAYING (between seek and volume) */}
      <p className="text-sm text-center text-purple-300 mb-3">
        🎵 {activeSongName.replace(".mp3", "")}
      </p>

      {/* Volume */}
      <div className="w-3/4 mb-4 flex items-center gap-2">
        🔊
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full accent-green-500"
        />
      </div>

      {/* Recently Played */}
      <div className="w-3/4">
        <h3 className="text-sm text-gray-400 mb-2">Recently Played</h3>

        {recentlyPlayed.length === 0 ? (
          <p className="text-xs text-gray-500 italic">No recent songs</p>
        ) : (
          <ul className="text-xs">
            {recentlyPlayed.map((song, i) => (
              <li
                key={i}
                className="flex justify-between py-1 border-b border-neutral-700"
              >
                🎵 {song.replace(".mp3", "")}
                <button
                  className="text-green-400"
                  onClick={() => playRecent(song)}
                >
                  Play
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

    </div>
  );
}
