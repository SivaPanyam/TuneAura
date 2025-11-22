import Topbar from "../components/Topbar";
import PlaylistCard from "../components/PlaylistCard";
import moodPlaylists from "../data/moodPlaylists";

export default function Home() {
  const moods = Object.entries(moodPlaylists);

  return (
    <div className="flex flex-col h-full text-white">
      {/* Top Navigation */}
      <div className="p-4 border-b border-neutral-800">
        <Topbar />
      </div>

      {/* Playlist Grid */}
      <div className="flex-1 overflow-y-auto px-10 py-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 place-items-center">
        {moods.map(([moodKey, mood]) => (
          <PlaylistCard
            key={moodKey}
            moodKey={moodKey}          // ✅ SEND mood key ("Happy", "Sad", etc.)
            title={mood.title}
            cover={mood.cover}
            songs={mood.songs.length}
          />
        ))}
      </div>
    </div>
  );
}
