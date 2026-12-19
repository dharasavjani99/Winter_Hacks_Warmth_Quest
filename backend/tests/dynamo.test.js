// Runs the accounts + save flow against a real DynamoDB API (dynalite, an in-process DynamoDB emulator),
// the same API LocalStack serves. No Docker needed.
const test = require("node:test");
const assert = require("node:assert");
const dynalite = require("dynalite");

const PORT = 4600 + Math.floor(Math.random() * 300);
process.env.STORAGE = "dynamo";
process.env.DYNAMO_ENDPOINT = `http://127.0.0.1:${PORT}`;
process.env.DYNAMO_TABLE = "WarmthQuestTest" + Date.now();
process.env.AWS_REGION = "us-east-1";
delete process.env.AWS_ACCESS_KEY_ID; delete process.env.AWS_SECRET_ACCESS_KEY;   // config.js must supply local ones

const { createStore } = require("../src/db");
const { createApp } = require("../src/app");

let emu, server, base, db;
const call = (p, opts = {}, auth) => fetch(base + p, { ...opts, headers: {
  "content-type": "application/json",
  ...(auth ? { authorization: `Bearer ${auth.token}`, "x-player-id": auth.playerId } : {}) } });
const post = (p, body, auth) => call(p, { method: "POST", body: JSON.stringify(body) }, auth);
const put = (state, v, auth) => call("/api/saves/me", { method: "PUT", body: JSON.stringify({ state, expectedVersion: v }) }, auth);
const state = (o = {}) => ({ day: 3, coins: 70, st: { w: 40.25, h: 55, t: 60.5, e: 20.18 }, inv: { wood: 2 }, loc: "forest", ...o });

test.before(async () => {
  emu = dynalite({ createTableMs: 0 });
  await new Promise((r) => emu.listen(PORT, "127.0.0.1", r));
  db = createStore();
  const info = await db.init();                       // waits for the DB and creates the table
  assert.equal(info.created, true);
  server = createApp(db).listen(0);
  base = `http://localhost:${server.address().port}`;
});
test.after(() => { server.close(); emu.close(); });

test("init is idempotent: the table already exists the second time", async () => {
  assert.equal((await createStore().init()).created, false);
});

test("health reports dynamo", async () => {
  assert.equal((await (await call("/api/health")).json()).storage, "dynamo");
});

test("accounts in DynamoDB: sign up, duplicate name, save with decimals, log in again, restart", async () => {
  let r = await post("/api/auth/signup", { username: "Dhara_1", password: "correct horse", team: "Nirma" });
  assert.equal(r.status, 201);
  const s1 = await r.json();
  assert.equal(s1.hasSave, false);

  r = await post("/api/auth/signup", { username: "dhara_1", password: "another pass1" });
  assert.equal(r.status, 409);

  r = await put(state(), 0, s1);                      // decimal stats must be accepted
  assert.equal(r.status, 200);
  assert.equal((await r.json()).version, 1);
  assert.equal((await put(state(), 0, s1)).status, 409);   // stale version

  // log in from "another browser": same account, saved progress comes back exactly
  r = await post("/api/auth/login", { username: "DHARA_1", password: "correct horse" });
  const s2 = await r.json();
  assert.equal(s2.playerId, s1.playerId);
  assert.equal(s2.hasSave, true);
  const me = await (await call("/api/saves/me", {}, s2)).json();
  assert.deepEqual(me.state, state());
  assert.equal(me.version, 1);

  // Restart: wipes progress, keeps the account
  r = await call("/api/saves/me", { method: "DELETE" }, s2);
  assert.equal(r.status, 200);
  const after = await (await call("/api/saves/me", {}, s2)).json();
  assert.equal(after.state, null);
  assert.equal(after.version, 2);
  assert.equal((await put(state({ day: 0 }), after.version, s2)).status, 200);   // can save a fresh run

  r = await post("/api/auth/logout", {}, s1);
  assert.equal(r.status, 204);
  assert.equal((await call("/api/saves/me", {}, s1)).status, 401);
  assert.equal((await call("/api/saves/me", {}, s2)).status, 200);
});

test("progress survives a server restart (new store + app on the same table)", async () => {
  const s = await (await post("/api/auth/signup", { username: "persist_me", password: "correct horse" })).json();
  assert.equal((await put(state({ day: 4 }), 0, s)).status, 200);
  const db2 = createStore(), app2 = createApp(db2).listen(0);
  try {
    const r = await fetch(`http://localhost:${app2.address().port}/api/auth/login`, { method: "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify({ username: "persist_me", password: "correct horse" }) });
    const s2 = await r.json();
    assert.equal(s2.hasSave, true);
    const me = await (await fetch(`http://localhost:${app2.address().port}/api/saves/me`, { headers: {
      authorization: `Bearer ${s2.token}`, "x-player-id": s2.playerId } })).json();
    assert.equal(me.state.day, 4);
  } finally { app2.close(); }
});

test("a failed sign-up releases the username instead of locking it", async () => {
  const mk = (extra) => ({ playerId: "id-" + Math.random(), username: "Ghost", usernameKey: "ghost", name: "Ghost", team: "",
    passwordHash: "x", tokenHash: null, tokenHashes: [], state: null, day: 0, coins: 0, version: 0, createdAt: "", updatedAt: "", ...extra });
  const loop = {}; loop.self = loop;
  await assert.rejects(db.createAccount(mk({ bad: loop })));             // the player write fails (can't be stored)
  await db.createAccount(mk({}));                                          // so the name is free again
  await assert.rejects(db.createAccount(mk({})), /taken/i);                // and now it really is taken
});
