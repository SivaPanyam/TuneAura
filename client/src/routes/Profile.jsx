import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { user, authFetch, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
  const fileRef = useRef();

  useEffect(() => {
    if (user) setForm({ name: user.name || "" });
    setAvatarPreview(user?.avatar || null);
  }, [user]);

  function onChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authFetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      setMessage({ type: "success", text: "Profile updated" });

      if (data.token) {
        localStorage.setItem("tuneaura_token", data.token);
        localStorage.setItem("tuneaura_user", JSON.stringify(data.user));
        window.location.reload();
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Update failed" });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = async () => {
      const dataUrl = reader.result;
      setAvatarPreview(dataUrl);

      setLoading(true);
      try {
        const res = await authFetch("/api/profile/avatar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: dataUrl }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");

        setAvatarPreview(data.avatar);

        const raw = localStorage.getItem("tuneaura_user");
        if (raw) {
          const obj = JSON.parse(raw);
          obj.avatar = data.avatar;
          localStorage.setItem("tuneaura_user", JSON.stringify(obj));
        }

        setMessage({ type: "success", text: "Avatar updated" });
      } catch (err) {
        setMessage({ type: "error", text: err.message || "Upload failed" });
      } finally {
        setLoading(false);
        setTimeout(() => setMessage(null), 3000);
      }
    };

    reader.readAsDataURL(file);
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="p-8 max-w-3xl mx-auto relative z-20">
      <h2 className="text-2xl font-bold mb-6">Profile</h2>

      <div className="flex gap-8">
        {/* Avatar Section */}
        <div className="w-48">
          <div className="w-40 h-40 rounded-full bg-neutral-800 overflow-hidden flex items-center justify-center mb-3">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-gray-400 text-3xl">
                {user?.name?.charAt(0) || "U"}
              </div>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="text-sm"
          />
        </div>

        {/* Profile Form */}
        <div className="flex-1">
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400">Name</label>
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                className="w-full bg-neutral-800 p-2 rounded mt-1"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400">Email</label>
              <input
                value={user?.email || ""}
                readOnly
                className="w-full bg-neutral-900 p-2 rounded mt-1 text-gray-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-purple-600 rounded text-white"
            >
              {loading ? "Saving…" : "Save Profile"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="ml-4 px-4 py-2 bg-red-600 rounded text-white"
            >
              Logout
            </button>
          </form>

          {message && (
            <div
              className={`mt-4 text-sm ${
                message.type === "error"
                  ? "text-red-400"
                  : "text-green-400"
              }`}
            >
              {message.text}
            </div>
          )}
        </div>
      </div>

      <ChangePasswordSection authFetch={authFetch} setMessage={setMessage} />
    </div>
  );
}

function ChangePasswordSection({ authFetch, setMessage }) {
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleChange(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authFetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPass }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password change failed");

      setMessage({ type: "success", text: "Password changed" });
      setOldPass("");
      setNewPass("");
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Password change failed",
      });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  }

  return (
    <div className="mt-8 max-w-md relative z-20">
      <h3 className="text-lg font-semibold mb-3">Change Password</h3>

      <form onSubmit={handleChange} className="space-y-3">
        <input
          type="password"
          value={oldPass}
          onChange={(e) => setOldPass(e.target.value)}
          placeholder="Current password (optional)"
          className="w-full bg-neutral-800 p-2 rounded"
        />

        <input
          type="password"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          placeholder="New password"
          className="w-full bg-neutral-800 p-2 rounded"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-green-600 rounded text-white"
        >
          {loading ? "Updating…" : "Change Password"}
        </button>
      </form>
    </div>
  );
}
