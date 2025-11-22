import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="h-screen w-screen bg-gradient-to-br from-black via-neutral-900 to-purple-900 text-white flex flex-col">

      {/* NAVBAR */}
      <header className="flex items-center justify-between px-10 py-6">
        <h1 className="text-3xl font-bold">
          TuneAura <span className="text-purple-400">🎵</span>
        </h1>

        <div className="flex gap-4">
          <Link
            to="/login"
            className="px-5 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-md text-sm"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="px-5 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-sm"
          >
            Sign Up
          </Link>
        </div>
      </header>


      {/* HERO SECTION */}
      <div className="flex flex-1 items-center justify-center text-center px-10">

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl"
        >
          <h2 className="text-5xl font-extrabold mb-6 leading-tight">
            Music that <span className="text-purple-400">understands</span> you.
          </h2>

          <p className="text-gray-300 text-lg mb-10">
            TuneAura detects your facial expressions and plays the perfect
            playlist to match your mood — instantly.  
            Experience mood-based music like never before.
          </p>

          <Link
            to="/signup"
            className="px-7 py-3 bg-purple-600 hover:bg-purple-700 text-lg rounded-md shadow-lg"
          >
            Get Started
          </Link>
        </motion.div>
      </div>


      {/* FEATURES */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 px-10 py-16 bg-neutral-950 text-center">
        
        <FeatureCard
          title="AI Mood Detection"
          desc="Smart facial emotion recognition powered by AI."
        />

        <FeatureCard
          title="Auto Mood Playlists"
          desc="Instantly play songs that match how you feel."
        />

        <FeatureCard
          title="Personalized Experience"
          desc="Liked songs, history, and global search included."
        />

      </div>

    </div>
  );
}

// Small feature card
function FeatureCard({ title, desc }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl shadow-md"
    >
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{desc}</p>
    </motion.div>
  );
}
