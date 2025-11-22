import { useState, useMemo } from "react";
import songsDB from "../data/songs";
import { useTheme } from "../context/ThemeContext";

export default function Topbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const { playSong } = useTheme();

  // --------------------------------------------
  // Build a searchable database from songs.js
  // --------------------------------------------
  const ALL_SONGS = useMemo(() => {
    let list = [];

    for (let mood of Object.keys(songsDB)) {
      const data = songsDB[mood];

      data.songs.forEach((file) => {
        list.push({
          name: file.replace(".mp3", ""),
          mood,
          path: `${data.folder}/${file}`,
        });
      });
    }

    return list;
  }, []);

  function handleSearch(e) {
    const q = e.target.value;
    setQuery(q);

    if (!q.trim()) {
      setResults([]);
      return;
    }

    const filtered = ALL_SONGS.filter(
      (song) =>
        song.name.toLowerCase().includes(q.toLowerCase()) ||
        song.mood.toLowerCase().includes(q.toLowerCase())
    );

    setResults(filtered);
  }

  function playFromSearch(song) {
    playSong(song.mood, song.path);
    setQuery("");
    setResults([]);
  }

  return (
    <div className="w-full bg-neutral-900 text-gray-300 p-4 relative">
      <input
        type="text"
        value={query}
        onChange={handleSearch}
        placeholder="Search songs or moods..."
        className="bg-neutral-800 px-3 py-2 rounded-md w-1/2 text-sm outline-none"
      />

      {results.length > 0 && (
        <div className="absolute top-14 left-4 w-1/2 bg-neutral-800 rounded-md shadow-lg border border-neutral-700 z-50">
          {results.map((song, i) => (
            <div
              key={i}
              className="p-3 text-sm hover:bg-neutral-700 cursor-pointer flex justify-between"
              onClick={() => playFromSearch(song)}
            >
              <span>{song.name}</span>
              <span className="text-purple-300">{song.mood}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
