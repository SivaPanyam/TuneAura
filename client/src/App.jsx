import AnimatedBackground from "./components/AnimatedBackground";
import { Routes, Route } from "react-router-dom";
import { useTheme } from "./context/ThemeContext";

// Public Pages
import Landing from "./routes/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Protected Pages
import Home from "./routes/Home";
import PlaylistView from "./routes/PlaylistView";
import LikedSongs from "./routes/LikedSongs";
import Profile from "./routes/Profile";
import Insights from "./routes/Insights";
import Downloads from "./routes/Downloads";

// Components
import Sidebar from "./components/Sidebar";
import PlayerControls from "./components/PlayerControls";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const { theme } = useTheme();

  return (
    <div className="relative h-screen w-screen overflow-hidden">

      {/* ---------------------- */}
      {/* BACKGROUND LAYER BELOW */}
      {/* ---------------------- */}
      <AnimatedBackground />

      {/* ---------------------- */}
      {/* MAIN APP ABOVE BACKGROUND */}
      {/* ---------------------- */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${theme.bg}
          text-white transition-all duration-700 flex overflow-hidden z-10`}
      >
        <Routes>

          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Landing />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* PROTECTED ROUTES */}
          <Route element={<ProtectedRoute />}>

            {/* HOME */}
            <Route
              path="/home"
              element={
                <>
                  <aside className="w-[18%] h-full bg-black/70 backdrop-blur-xl 
                    border-r border-neutral-800 fixed left-0 top-0 bottom-0">
                    <Sidebar />
                  </aside>

                  <main className="ml-[18%] mr-[30%] h-full overflow-y-auto">
                    <Home />
                  </main>

                  <aside className="w-[30%] h-full bg-neutral-900 
                    border-l border-neutral-800 fixed right-0 top-0 bottom-0 overflow-y-auto">
                    <PlayerControls />
                  </aside>
                </>
              }
            />

            {/* PLAYLIST VIEW */}
            <Route
              path="/playlist/:mood"
              element={
                <>
                  <aside className="w-[18%] h-full bg-black/70 backdrop-blur-xl 
                    border-r border-neutral-800 fixed left-0 top-0 bottom-0">
                    <Sidebar />
                  </aside>

                  <main className="ml-[18%] mr-[30%] h-full overflow-y-auto">
                    <PlaylistView />
                  </main>

                  <aside className="w-[30%] h-full bg-neutral-900 
                    border-l border-neutral-800 fixed right-0 top-0 bottom-0 overflow-y-auto">
                    <PlayerControls />
                  </aside>
                </>
              }
            />

            {/* LIKED SONGS */}
            <Route
              path="/liked"
              element={
                <>
                  <aside className="w-[18%] h-full bg-black/70 backdrop-blur-xl 
                    border-r border-neutral-800 fixed left-0 top-0 bottom-0">
                    <Sidebar />
                  </aside>

                  <main className="ml-[18%] mr-[30%] h-full overflow-y-auto">
                    <LikedSongs />
                  </main>

                  <aside className="w-[30%] h-full bg-neutral-900 border-l 
                    border-neutral-800 fixed right-0 top-0 bottom-0 overflow-y-auto">
                    <PlayerControls />
                  </aside>
                </>
              }
            />

            {/* PROFILE */}
            <Route
              path="/profile"
              element={
                <>
                  <aside className="w-[18%] h-full bg-black/70 backdrop-blur-xl 
                    border-r border-neutral-800 fixed left-0 top-0 bottom-0">
                    <Sidebar />
                  </aside>

                  <main className="ml-[18%] mr-[30%] h-full overflow-y-auto">
                    <Profile />
                  </main>

                  <aside className="w-[30%] h-full bg-neutral-900 border-l 
                    border-neutral-800 fixed right-0 top-0 bottom-0 overflow-y-auto">
                    <PlayerControls />
                  </aside>
                </>
              }
            />

            {/* INSIGHTS */}
            <Route
              path="/insights"
              element={
                <>
                  <aside className="w-[18%] h-full bg-black/70 backdrop-blur-xl 
                    border-r border-neutral-800 fixed left-0 top-0 bottom-0">
                    <Sidebar />
                  </aside>

                  <main className="ml-[18%] mr-[30%] h-full overflow-y-auto">
                    <Insights />
                  </main>

                  <aside className="w-[30%] h-full bg-neutral-900 border-l 
                    border-neutral-800 fixed right-0 top-0 bottom-0 overflow-y-auto">
                    <PlayerControls />
                  </aside>
                </>
              }
            />

            {/* DOWNLOADS */}
            <Route
              path="/downloads"
              element={
                <>
                  <aside className="w-[18%] h-full bg-black/70 backdrop-blur-xl 
                    border-r border-neutral-800 fixed left-0 top-0 bottom-0">
                    <Sidebar />
                  </aside>

                  <main className="ml-[18%] mr-[30%] h-full overflow-y-auto">
                    <Downloads />
                  </main>

                  <aside className="w-[30%] h-full bg-neutral-900 border-l 
                    border-neutral-800 fixed right-0 top-0 bottom-0 overflow-y-auto">
                    <PlayerControls />
                  </aside>
                </>
              }
            />

          </Route>
        </Routes>
      </div>
    </div>
  );
}

export default App;
