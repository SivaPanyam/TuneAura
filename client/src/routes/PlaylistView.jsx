import { useParams, useNavigate } from "react-router-dom";
import songs from "../data/songs";
import { useTheme } from "../context/ThemeContext";
import { ArrowLeft, Play } from "lucide-react";
import { useEffect } from "react";

export default function PlaylistView() {
  const { mood } = useParams();
  const navigate = useNavigate();
  const { playSong, setCurrentMood } = useTheme();

  const moodKey = mood.charAt(0).toUpperCase() + mood.slice(1).toLowerCase();
  const playlist = songs[moodKey];

  useEffect(() => {
    if (playlist) setCurrentMood(moodKey);
  }, [playlist]);

  if (!playlist) {
    return (
      <div className="text-white p-10">Playlist Not Found</div>
    );
  }

  return (
    <div className="p-6 text-white">
      {/* Back Button */}
      <button
        onClick={() => navigate("/home")}
        className="flex items-center text-gray-300 hover:text-white mb-6"
      >
        <ArrowLeft className="mr-2" /> Back
      </button>

      {/* Playlist Header */}
      <div className="flex gap-6 mb-10 bg-black/40 p-4 rounded-lg">
        <img
          src={playlist.cover}
          className="w-48 h-48 object-cover rounded-lg"
        />
        <div>
          <h1 className="text-4xl font-bold">{playlist.title}</h1>
          <p className="text-gray-300">{playlist.songs.length} Songs</p>
        </div>
      </div>

      {/* Song List */}
      <div className="space-y-3">
        {playlist.songs.map((file, i) => {
          const full = `${playlist.folder}/${file}`;
          return (
            <div
              key={i}
              className="flex justify-between items-center bg-black/40 p-3 rounded-lg hover:bg-black/60"
            >
              <div className="flex items-center gap-3">
                <span className="text-gray-400">{i + 1}.</span>
                <span>{file.replace(".mp3", "")}</span>
              </div>

              <button
                onClick={() => playSong(moodKey, full)}
                className="bg-green-500 hover:bg-green-400 p-2 rounded-full"
              >
                <Play size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
