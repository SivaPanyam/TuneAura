import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, Navigate } from "react-router-dom";

export default function Login() {
  const { login, user, error } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/home" />;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    await login(form);
    setLoading(false);
  }

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-black via-neutral-900 to-green-900 text-white flex items-center justify-center">
      
      <div className="w-full max-w-md bg-neutral-950 p-10 rounded-2xl shadow-xl border border-neutral-800">
        
        {/* Logo */}
        <h1 className="text-4xl font-extrabold text-center mb-8">
          TuneAura <span className="text-green-400">🎵</span>
        </h1>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="text-sm text-gray-300">Email</label>
            <input
              type="email"
              className="w-full bg-neutral-800 p-3 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-green-500"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-sm text-gray-300">Password</label>
            <input
              type="password"
              className="w-full bg-neutral-800 p-3 rounded-lg mt-1 outline-none focus:ring-2 focus:ring-green-500"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg text-black font-bold transition 
              ${loading ? "bg-green-700" : "bg-green-500 hover:bg-green-400"}
            `}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-6">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-green-400 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
