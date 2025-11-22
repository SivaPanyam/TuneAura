import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const { signup, error } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setLoading(true);

    const res = await signup({ name, email, password });
    setLoading(false);

    if (res.ok) {
      navigate("/login");
    }
  }

  return (
    <div className="w-full h-screen flex items-center justify-center bg-neutral-900 text-white">
      <div className="bg-neutral-800 p-8 rounded-xl w-80 shadow-lg">
        <h2 className="text-xl font-bold mb-4">Create Account</h2>

        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="text"
            placeholder="Name"
            className="w-full p-2 rounded bg-neutral-700"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email"
            className="w-full p-2 rounded bg-neutral-700"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 rounded bg-neutral-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 py-2 rounded mt-2"
          >
            {loading ? "Creating…" : "Sign Up"}
          </button>
        </form>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

        <p className="text-sm mt-4 text-gray-300">
          Already have an account?{" "}
          <Link className="text-purple-400" to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
