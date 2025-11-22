import { useTheme } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import { Play } from "lucide-react";

export default function PlaylistCard({ moodKey, title, cover, songs }) {
  const { currentMood, setCurrentMood, setCurrentSong } = useTheme();
  const navigate = useNavigate();

  // Clicking the whole card → open playlist page
  const handleOpenPlaylist = () => {
    navigate(`/playlist/${moodKey}`);
  };

  // Clicking the green button → play FIRST song of that mood
  const handlePlayMood = (e) => {
    e.stopPropagation(); // prevent card navigation

    // Update mood and play first song
    setCurrentMood(moodKey);

    // Load all song data (from songs.js)
    import("../data/songs").then((module) => {
      const playlist = module.default[moodKey];
      if (playlist) {
        const firstSong = `${playlist.folder}/${playlist.songs[0]}`;
        setCurrentSong(firstSong);
      }
    });
  };

  const isActive = currentMood === moodKey;

  return (
    <div
      onClick={handleOpenPlaylist}
      className={`relative cursor-pointer rounded-lg p-4 w-48 shadow-md transform transition-all duration-200
          ${isActive ? "bg-green-600/60 scale-105" : "bg-neutral-800 hover:bg-neutral-700"}
        `}
    >
      {/* Cover image */}
      <div className="relative">
        <img
          src={cover}
          alt={title}
          className="rounded-lg w-full h-40 object-cover shadow-lg"
        />

        {/* Green Play Button */}
        <button
          onClick={handlePlayMood}
          className="absolute bottom-2 right-2 bg-green-500 hover:bg-green-400 text-white p-2 rounded-full shadow-lg"
        >
          <Play size={18} fill="white" />
        </button>
      </div>

      <h3 className="text-lg font-semibold text-center truncate mt-3">{title}</h3>
      <p className="text-sm text-gray-400 text-center">{songs} Songs</p>
    </div>
  );
}
