const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = process.env.PORT || 4000;
const USERS_FILE = path.join(__dirname, "users.json");
const JWT_SECRET = process.env.JWT_SECRET || "replace_with_a_strong_secret";
const SALT_ROUNDS = 10;
const UPLOADS_DIR = path.join(__dirname, "uploads");

// ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use(cors());
app.use(bodyParser.json({ limit: "10mb" })); // allow base64 avatar payloads
app.use("/uploads", express.static(UPLOADS_DIR));

// helpers
function readUsers() {
  try {
    const raw = fs.readFileSync(USERS_FILE);
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// create token
function createToken(user) {
  const payload = { id: user.id, email: user.email, name: user.name, avatar: user.avatar || null };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

// auth middleware
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Missing auth header" });
  const parts = header.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer")
    return res.status(401).json({ error: "Invalid auth header" });
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Signup
app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password)
    return res.status(400).json({ error: "name, email, password required" });

  const users = readUsers();
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ error: "User already exists" });

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const newUser = {
    id: Date.now().toString(),
    name,
    email: email.toLowerCase(),
    password: hashed,
    createdAt: new Date().toISOString(),
    avatar: null
  };
  users.push(newUser);
  writeUsers(users);

  const token = createToken(newUser);
  const safeUser = { id: newUser.id, name: newUser.name, email: newUser.email, avatar: newUser.avatar };
  res.json({ token, user: safeUser });
});

// Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email & password required" });

  const users = readUsers();
  const user = users.find((u) => u.email === email.toLowerCase());
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = createToken(user);
  const safeUser = { id: user.id, name: user.name, email: user.email, avatar: user.avatar || null };
  res.json({ token, user: safeUser });
});

// Protected endpoint to verify token & get user
app.get("/api/me", authMiddleware, (req, res) => {
  // req.user contains id/email/name (from token)
  // return user object from users.json to include avatar if updated
  const users = readUsers();
  const u = users.find((x) => x.id === req.user.id) || req.user;
  res.json({ user: { id: u.id, name: u.name, email: u.email, avatar: u.avatar || null } });
});

// Update profile (name + optional password)
app.put("/api/profile", authMiddleware, async (req, res) => {
  const { name, password } = req.body || {};
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ error: "User not found" });

  if (name) users[idx].name = name;
  if (password) {
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    users[idx].password = hashed;
  }

  writeUsers(users);
  const updated = users[idx];
  const token = createToken(updated); // renew token payload (name/avatar)
  res.json({ user: { id: updated.id, name: updated.name, email: updated.email, avatar: updated.avatar || null }, token });
});

// Upload avatar (expects: { filename?: string, data: base64DataUrl }) returns avatarUrl
app.post("/api/profile/avatar", authMiddleware, (req, res) => {
  const { data } = req.body || {};
  if (!data) return res.status(400).json({ error: "No image data provided" });

  // parse base64 data URL
  const matches = data.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!matches) return res.status(400).json({ error: "Invalid image data" });

  const mime = matches[1]; // e.g. image/png
  const ext = mime.split("/")[1];
  const base64 = matches[2];
  const filename = `${req.user.id}_${Date.now()}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  try {
    fs.writeFileSync(filePath, Buffer.from(base64, "base64"));
    // update user record
    const users = readUsers();
    const idx = users.findIndex((u) => u.id === req.user.id);
    if (idx !== -1) {
      users[idx].avatar = `/uploads/${filename}`;
      writeUsers(users);
    }
    // return new avatar url
    res.json({ avatar: `/uploads/${filename}` });
  } catch (err) {
    console.error("Avatar save error:", err);
    res.status(500).json({ error: "Failed to save avatar" });
  }
});

// Simple helper to list users (dev only)
app.get("/api/users", (req, res) => {
  res.json(readUsers().map(u => ({ id: u.id, name: u.name, email: u.email, avatar: u.avatar || null, createdAt: u.createdAt })));
});

app.listen(PORT, () => {
  console.log(`Auth server running on http://localhost:${PORT}`);
  console.log(`JWT secret is set${process.env.JWT_SECRET ? "" : " (using default - change it!)"}`);
});
