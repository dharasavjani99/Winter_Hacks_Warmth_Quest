// Minimal Express server: serves the game's frontend and a health-check endpoint.
// The game logic itself runs entirely in the browser (frontend/game.js).
const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", game: "Snowed In: 7 Day Survival" });
});

app.use(express.static(FRONTEND_DIR));

app.listen(PORT, () => {
  console.log(`Snowed In running at http://localhost:${PORT}`);
});
