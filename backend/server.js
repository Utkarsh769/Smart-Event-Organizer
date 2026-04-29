require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const eventRoutes = require("./routes/eventRoutes");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const FRONTEND_URLS = (process.env.FRONTEND_URLS || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (curl, server-to-server)
      if (!origin) {
        callback(null, true);
        return;
      }

      // In local dev, people often open the Vite app via 127.0.0.1 or LAN IP.
      // Permit localhost-like origins and optional additional allowlist via FRONTEND_URLS.
      const allowedOrigins = new Set([
        FRONTEND_URL,
        ...FRONTEND_URLS,
      ]);

      const isAllowed =
        allowedOrigins.has(origin) ||
        /^http:\/\/localhost:\d{2,5}$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(origin) ||
        /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d{2,5}$/.test(origin) ||
        /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d{2,5}$/.test(origin);

      if (isAllowed) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed by CORS"));
    },
  })
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "Smart Event Organizer API is running.",
  });
});

app.use("/api/events", eventRoutes);

app.use((err, _req, res, _next) => {
  if (err.message === "Origin not allowed by CORS") {
    res.status(403).json({ message: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Internal server error." });
});

async function startServer() {
  if (!MONGODB_URI) {
    console.error("Missing MONGODB_URI in environment variables.");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI, { family: 4 });
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

startServer();