const test = require("node:test");
const assert = require("node:assert");
const os = require("os");
const path = require("path");

process.env.STORAGE = "local";
process.env.LOCAL_DB_FILE = path.join(os.tmpdir(), `wq-test-${Date.now()}.json`);

const { createStore } = require("../src/db");
const { createApp } = require("../src/app");

let server, base;
test.before(async () => {
  server = createApp(createStore()).listen(0);
  base = `http://localhost:${server.address().port}`;
});
test.after(() => server.close());

const call = (p, opts = {}, auth) =>
  fetch(base + p, {
    ...opts,
    headers: {
      "content-type": "application/json",
      ...(auth ? { authorization: `Bearer ${auth.token}`, "x-player-id": auth.playerId } : {}),
    },
  });

const goodState = () => ({
  day: 2, coins: 40, st: { w: 50, h: 60, t: 70, e: 80 },
  inv: { snow: 0, wood: 3, water: 1, berries: 0 }, loc: "inside",
});

test("health", async () => {
  const r = await call("/api/health");
  assert.equal(r.status, 200);
  assert.equal((await r.json()).status, "ok");
});

test("create player, save, load, conflict, delete", async () => {
  let r = await call("/api/players", { method: "POST", body: JSON.stringify({ name: "Dhara" }) });
  assert.equal(r.status, 201);
  const auth = await r.json();
  assert.ok(auth.token && auth.playerId);

  r = await call("/api/saves/me", {}, auth);
  let body = await r.json();
  assert.equal(body.state, null);
  assert.equal(body.version, 0);

  r = await call("/api/saves/me", { method: "PUT", body: JSON.stringify({ state: goodState(), expectedVersion: 0 }) }, auth);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).version, 1);

  r = await call("/api/saves/me", {}, auth);
  body = await r.json();
  assert.equal(body.state.day, 2);

  r = await call("/api/saves/me", { method: "PUT", body: JSON.stringify({ state: goodState(), expectedVersion: 0 }) }, auth);
  assert.equal(r.status, 409);
  assert.equal((await r.json()).error.currentVersion, 1);

  r = await call("/api/players/me", { method: "DELETE" }, auth);
  assert.equal(r.status, 204);
  r = await call("/api/saves/me", {}, auth);
  assert.equal(r.status, 401);
});

test("rejects bad credentials and bad state", async () => {
  let r = await call("/api/saves/me");
  assert.equal(r.status, 401);
  r = await call("/api/players", { method: "POST", body: "{}" });
  const auth = await r.json();
  const bad = { ...goodState(), coins: -5 };
  r = await call("/api/saves/me", { method: "PUT", body: JSON.stringify({ state: bad }) }, auth);
  assert.equal(r.status, 400);
  r = await call("/api/saves/me", { method: "PUT", body: JSON.stringify({ state: { ...goodState(), st: { w: 500, h: 1, t: 1, e: 1 } } }) }, auth);
  assert.equal(r.status, 400);
  r = await call("/api/saves/me", { method: "PUT", body: "{nope" }, auth);
  assert.equal(r.status, 400);
});
