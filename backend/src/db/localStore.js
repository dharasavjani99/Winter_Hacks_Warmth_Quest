// File-backed store with the same interface as the DynamoDB one.
// Lets you develop with zero AWS setup.
const fs = require("fs");
const path = require("path");
const { NotFoundError, VersionConflictError } = require("../errors");

module.exports = function createLocalStore(file) {
  const abs = path.resolve(file);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  let data = {};
  try { data = JSON.parse(fs.readFileSync(abs, "utf8")); } catch { data = {}; }

  const persist = () => {
    const tmp = abs + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, abs); // atomic swap so a crash can't corrupt the file
  };

  return {
    kind: "local",
    async createPlayer(item) {
      if (data[item.playerId]) throw new Error("player exists");
      data[item.playerId] = item;
      persist();
    },
    async getPlayer(id) {
      return data[id] ? structuredClone(data[id]) : null;
    },
    async saveState(id, { state, summary, expectedVersion }) {
      const cur = data[id];
      if (!cur) throw new NotFoundError();
      if (expectedVersion !== undefined && cur.version !== expectedVersion)
        throw new VersionConflictError(cur.version);
      cur.state = state;
      cur.day = summary.day;
      cur.coins = summary.coins;
      cur.version += 1;
      cur.updatedAt = new Date().toISOString();
      persist();
      return structuredClone(cur);
    },
    async deletePlayer(id) {
      delete data[id];
      persist();
    },
  };
};
