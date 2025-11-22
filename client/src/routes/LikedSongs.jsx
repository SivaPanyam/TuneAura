import { useEffect, useState } from "react";

export default function LikedSongs() {
  const [likedSongs, setLikedSongs] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("likedSongs")) || [];
    setLikedSongs(saved);
  }, []);

  return (
    <div className="p-10 text-white h-full overflow-y-auto">
      <h1 className="text-3xl font-bold mb-6">❤️ Liked Songs</h1>

      {likedSongs.length === 0 ? (
        <p className="text-gray-400 text-lg">No liked songs yet.</p>
      ) : (
        <ul className="space-y-3">
          {likedSongs.map((song, i) => (
            <li
              key={i}
              className="bg-neutral-800 rounded-lg px-4 py-3 flex justify-between items-center hover:bg-neutral-700 transition"
            >
              <span className="truncate">{song.replace(".mp3", "")}</span>
              <audio controls className="w-36">
                <source src={`/assets/music/${song}`} type="audio/mpeg" />
              </audio>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
