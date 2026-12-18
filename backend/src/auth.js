// Lightweight auth for a game: each player gets a random secret token when
// created. Only a SHA-256 hash of it is stored. No emails or passwords.
const crypto = require("crypto");
const { ApiError } = require("./errors");

const hash = (t) => crypto.createHash("sha256").update(t).digest();
const newToken = () => crypto.randomBytes(32).toString("base64url");
const hashHex = (t) => hash(t).toString("hex");

function requirePlayer(db) {
  return async (req, res, next) => {
    try {
      const m = /^Bearer (.+)$/.exec(req.get("authorization") || "");
      const id = req.get("x-player-id");
      if (!m || !id || id.length > 64) throw new ApiError(401, "unauthorized", "Missing player credentials");
      const player = await db.getPlayer(id);
      const ok = player && crypto.timingSafeEqual(hash(m[1]), Buffer.from(player.tokenHash, "hex"));
      if (!ok) throw new ApiError(401, "unauthorized", "Invalid player credentials");
      req.player = player;
      next();
    } catch (e) { next(e); }
  };
}

module.exports = { newToken, hashHex, requirePlayer };
