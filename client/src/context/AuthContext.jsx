import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("tuneaura_token"));
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("tuneaura_user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setUser(null);
      localStorage.removeItem("tuneaura_user");
      localStorage.removeItem("tuneaura_token");
      return;
    }

    // verify token by calling /me
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          setToken(null);
          setUser(null);
          localStorage.removeItem("tuneaura_token");
          localStorage.removeItem("tuneaura_user");
        } else {
          const data = await res.json();
          setUser(data.user);
          localStorage.setItem("tuneaura_user", JSON.stringify(data.user));
        }
      } catch {
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  async function signup({ name, email, password }) {
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("tuneaura_token", data.token);
      localStorage.setItem("tuneaura_user", JSON.stringify(data.user));
      return { ok: true };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  }

  async function login({ email, password }) {
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("tuneaura_token", data.token);
      localStorage.setItem("tuneaura_user", JSON.stringify(data.user));
      return { ok: true };
    } catch (err) {
      setError(err.message);
      return { ok: false, error: err.message };
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("tuneaura_token");
    localStorage.removeItem("tuneaura_user");
  }

  // helper for API calls with auth
  function authFetch(path, opts = {}) {
    const headers = { ...(opts.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(`${API_BASE}${path}`, { ...opts, headers });
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, error, signup, login, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
