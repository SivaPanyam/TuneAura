import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import * as faceapi from "face-api.js";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";

// Icons (lucide-react)
import {
  Home,
  Library,
  Download,
  Heart,
  User,
  ScanFace,
  LogOut,
  TrendingUp,
} from "lucide-react";

export default function Sidebar() {
  const videoRef = useRef();
  const { currentMood, setCurrentMood } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();

  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [detecting, setDetecting] = useState(false);

  const moodHistory = useRef([]);

  // ---------------------------
  // Load face-api.js models
  // ---------------------------
  useEffect(() => {
    async function loadModels() {
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Model load error:", err);
      }
    }
    loadModels();
  }, []);

  // ---------------------------
  // Start Camera
  // ---------------------------
  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise((r) => setTimeout(r, 300));
      }
    } catch (err) {
      console.error("Camera error:", err);
    }
  }

  // ---------------------------
  // Stop Camera
  // ---------------------------
  function stopCamera() {
    const stream = videoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  // ---------------------------
  // Mood averaging (smoother)
  // ---------------------------
  function smoothMood(mood) {
    moodHistory.current.push(mood);
    if (moodHistory.current.length > 6) moodHistory.current.shift();

    const counts = moodHistory.current.reduce((acc, m) => {
      acc[m] = (acc[m] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }

  // ---------------------------
  // Detect Mood (FIXED VERSION)
  // ---------------------------
  async function detectMood() {
    if (!videoRef.current || !modelsLoaded) return;
    if (videoRef.current.readyState < 2) return;

    try {
      const res = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions({
            inputSize: 416,
            scoreThreshold: 0.3,
          })
        )
        .withFaceExpressions();

      if (!res || !res.expressions) return;

      const [rawMood, confidence] = Object.entries(res.expressions).reduce(
        (a, b) => (a[1] > b[1] ? a : b)
      );

      if (confidence < 0.4) return;

      const emotionMap = {
        angry: "Angry",
        happy: "Happy",
        sad: "Sad",
        neutral: "Neutral",
        fearful: "Fear",
        surprised: "Surprise",
        disgusted: "Disgust",
      };

      const mappedMood = emotionMap[rawMood] || "Neutral";
      const stableMood = smoothMood(mappedMood);

      setCurrentMood(stableMood);

      // --------------------------------
      // ⭐ SAVE MOOD HISTORY FOR INSIGHTS
      // --------------------------------
      try {
        const entry = {
          date: new Date().toISOString().slice(0, 10),
          mood: stableMood,
          confidence: confidence || 0,
        };

        const raw = localStorage.getItem("tuneaura_mood_history");
        const arr = raw ? JSON.parse(raw) : [];

        arr.push(entry);

        localStorage.setItem(
          "tuneaura_mood_history",
          JSON.stringify(arr.slice(-1000))
        );
      } catch (err) {
        console.error("Mood save error:", err);
      }

      // Notify PlayerControls
      window.dispatchEvent(
        new CustomEvent("moodDetected", { detail: { mood: stableMood } })
      );
    } catch (err) {
      console.error("Detection error:", err);
    }
  }

  // ---------------------------
  // Scan Session
  // ---------------------------
  async function handleRescan() {
    if (!modelsLoaded) return;

    setDetecting(true);
    moodHistory.current = [];

    await startCamera();
    const interval = setInterval(detectMood, 700);

    setTimeout(() => {
      stopCamera();
      clearInterval(interval);
      setDetecting(false);
    }, 12000);
  }

  useEffect(() => () => stopCamera(), []);

  // ---------------------------
  // UI – Mood Bubble Colors
  // ---------------------------
  const moodColor = {
    Happy: "bg-yellow-500",
    Sad: "bg-blue-600",
    Angry: "bg-red-600",
    Neutral: "bg-gray-400",
    Fear: "bg-purple-700",
    Surprise: "bg-pink-500",
    Disgust: "bg-green-700",
  }[currentMood];

  // Menu Link Component
  const MenuLink = ({ to, label, icon: Icon }) => (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2 rounded-md transition group
        ${
          location.pathname === to
            ? "bg-neutral-800 text-white"
            : "text-gray-400 hover:bg-neutral-800 hover:text-white"
        }
      `}
    >
      <Icon size={18} className="group-hover:scale-110 transition" />
      {label}
    </Link>
  );

  // ---------------------------
  // RETURN UI
  // ---------------------------
  return (
    <motion.div
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="flex flex-col h-full p-6 text-gray-300 overflow-y-auto bg-black/60 backdrop-blur-xl border-r border-neutral-800"
    >
      {/* Logo */}
      <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-7">
        TuneAura <span className="text-purple-400">🎵</span>
      </h1>

      {/* User Card */}
      <div className="flex items-center gap-3 mb-8 bg-neutral-900 p-3 rounded-xl border border-neutral-700">
        <div className="w-11 h-11 rounded-full bg-neutral-700 overflow-hidden">
          {user?.avatar ? (
            <img src={user.avatar} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-lg">
              {user?.name?.[0] || "U"}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold text-white">{user?.name}</p>
          <Link to="/profile" className="text-xs text-purple-400 hover:underline">
            View Profile
          </Link>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="flex flex-col gap-2 mb-10">
        <MenuLink to="/home" label="Home" icon={Home} />
        <MenuLink to="#" label="Library" icon={Library} />
        <MenuLink to="#" label="Downloads" icon={Download} />
        <MenuLink to="/liked" label="Liked Songs" icon={Heart} />
        <MenuLink to="/profile" label="Profile" icon={User} />
        <MenuLink to="/insights" label="Insights" icon={TrendingUp} />
      </div>

      {/* Mood Scanner */}
      <div className="mb-8">
        <h3 className="text-sm text-gray-400 mb-2 flex items-center gap-2">
          <ScanFace size={16} /> Mood Scanner
        </h3>

        {!modelsLoaded ? (
          <p className="text-xs text-gray-500 italic">Loading models…</p>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="rounded-xl border border-neutral-700 w-full aspect-video object-cover"
            />

            <button
              onClick={handleRescan}
              disabled={detecting}
              className={`mt-3 w-full rounded-lg py-2 text-sm font-medium transition
                ${
                  detecting
                    ? "bg-neutral-700 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700"
                }
              `}
            >
              {detecting ? "Scanning…" : "Start Scan"}
            </button>
          </>
        )}
      </div>

      {/* Live Mood */}
      <div className="mt-auto mb-5 bg-neutral-900 p-4 rounded-xl border border-neutral-700">
        <h4 className="text-xs text-gray-400 mb-3">Live Mood</h4>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${moodColor} flex items-center justify-center text-black font-bold`}>
            {currentMood[0]}
          </div>
          <div>
            <p className="text-white text-sm">{currentMood}</p>
            <p className="text-xs text-gray-400">Auto-detected</p>
          </div>
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={logout}
        className="mt-2 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition"
      >
        <LogOut size={16} /> Logout
      </button>

      <p className="text-xs text-gray-500 text-center mt-3">
        © {new Date().getFullYear()} TuneAura
      </p>
    </motion.div>
  );
}
