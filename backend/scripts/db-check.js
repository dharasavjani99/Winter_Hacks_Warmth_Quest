// Checks that the database is reachable and that reads/writes work:  npm run db:check
const config = require("../src/config");
const { createStore } = require("../src/db");

(async () => {
  if (config.storage !== "dynamo") { console.log(`STORAGE=${config.storage}: nothing to check. Set STORAGE=dynamo in backend/.env to use DynamoDB.`); return; }
  const db = createStore();
  const info = await db.init();
  console.log(`OK  reachable: ${info.endpoint}   table: ${info.table} ${info.created ? "(just created)" : "(exists)"}`);
  const id = "check-" + Date.now();
  const now = new Date().toISOString();
  await db.createAccount({ playerId: id, username: id, usernameKey: id, name: id, team: "", passwordHash: "x", tokenHash: null, tokenHashes: [],
    state: null, day: 0, coins: 0, version: 0, createdAt: now, updatedAt: now });
  await db.saveState(id, { state: { day: 1, coins: 2, st: { w: 50.5, h: 50, t: 50, e: 50 }, inv: {} }, summary: { day: 1, coins: 2 }, expectedVersion: 0 });
  const back = await db.getPlayer(id);
  await db.deletePlayer(id);
  if (!back || back.state.day !== 1 || back.state.st.w !== 50.5) throw new Error("Read-back did not match what was written.");
  console.log("OK  wrote, read back (including a decimal stat) and deleted a test account.");
})().catch((e) => { console.error("FAIL " + e.message); process.exit(1); });
