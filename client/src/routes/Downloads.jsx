import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Play, Trash2 } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function Downloads() {
  const { setCurrentMood } = useTheme();

  const [downloaded, setDownloaded] = useState(() => {
    try {
      const raw = localStorage.getItem("tuneaura_downloaded");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Save updates
  useEffect(() => {
    localStorage.setItem("tuneaura_downloaded", JSON.stringify(downloaded));
  }, [downloaded]);

  // Play a downloaded song
  const handlePlay = (song) => {
    try {
      // Extract mood from path: e.g. /assets/music/Happy/Happy.mp3
      const parts = song.path.split("/");
      const mood = parts[3];

      if (mood) setCurrentMood(mood);

      // Dispatch event so PlayerControls plays the file
      window.dispatchEvent(
        new CustomEvent("externalSongPlay", { detail: { song: song.path } })
      );
    } catch (err) {
      console.error("Play error:", err);
    }
  };

  // Remove song
  const handleDelete = (songName) => {
    setDownloaded((prev) => prev.filter((s) => s.name !== songName));
  };

  return (
    <div className="p-6 text-gray-200">
      <h1 className="text-2xl font-bold mb-4">Downloaded Songs</h1>

      {downloaded.length === 0 ? (
        <div className="text-center text-gray-500 mt-20 text-lg">
          No downloaded songs yet.
        </div>
      ) : (
        <div className="space-y-4">
          {downloaded.map((song, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-neutral-900 p-4 rounded-lg flex items-center justify-between border border-neutral-800"
            >
              <div>
                <p className="text-white font-medium">{song.name}</p>
                <p className="text-xs text-gray-400">{song.mood}</p>
              </div>

              <div className="flex items-center gap-3">
                {/* Play Button */}
                <button
                  onClick={() => handlePlay(song)}
                  className="p-2 rounded-lg bg-green-600 hover:bg-green-700"
                >
                  <Play size={18} />
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(song.name)}
                  className="p-2 rounded-lg bg-red-600 hover:bg-red-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
