/* Warmth Quest: progress saving.
   Talks to the backend (/api) which stores the game in DynamoDB.
   - Each browser gets an anonymous player (id + secret token) kept in localStorage.
   - The game state `S` is auto-saved a moment after every change.
   - On load we fetch the saved state so you continue where you stopped.
   - A copy is also kept in localStorage as a fallback if the server is down. */
const Save = (() => {
  const API = window.WQ_API || "/api";
  const KEY = "wq_player", BACKUP = "wq_backup";
  let creds = null, version, timer = null, inflight = false, dirty = false, on = false;

  const readCreds = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const clearCreds = () => { creds = null; version = undefined; try { localStorage.removeItem(KEY); } catch {} };
  const writeBackup = (s) => { try { localStorage.setItem(BACKUP, JSON.stringify(s)); } catch {} };
  const readBackup = () => { try { return JSON.parse(localStorage.getItem(BACKUP)); } catch { return null; } };

  const headers = () => ({
    "Content-Type": "application/json",
    ...(creds ? { Authorization: "Bearer " + creds.token, "X-Player-Id": creds.playerId } : {}),
  });
  const call = (method, path, body, extra = {}) =>
    fetch(API + path, { method, headers: headers(), ...(body ? { body: JSON.stringify(body) } : {}), ...extra });

  const snapshot = () => { const { over, ...rest } = S; return JSON.parse(JSON.stringify(rest)); };

  async function createPlayer() {
    const r = await fetch(API + "/players", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    if (!r.ok) throw new Error("create player failed: " + r.status);
    const d = await r.json();
    creds = { playerId: d.playerId, token: d.token };
    version = 0;
    try { localStorage.setItem(KEY, JSON.stringify(creds)); } catch {}
  }

  // Called once at startup. Returns the saved state, or null for a new game.
  async function init() {
    creds = readCreds();
    try {
      if (!creds) await createPlayer();
      let r = await call("GET", "/saves/me");
      if (r.status === 401) { clearCreds(); await createPlayer(); r = await call("GET", "/saves/me"); }
      if (!r.ok) throw new Error("load failed: " + r.status);
      const d = await r.json();
      version = d.version;
      return d.state || null;
    } catch (e) {
      console.warn("[save] server unavailable, using local backup:", e.message);
      return readBackup();
    }
  }

  // One PUT with recovery for the two expected problems.
  async function put(state) {
    if (!creds) await createPlayer();
    let r = await call("PUT", "/saves/me", { state, expectedVersion: version });
    if (r.status === 409) {               // another tab/save got in first: take its version, save ours
      const e = await r.json();
      version = e.error.currentVersion;
      r = await call("PUT", "/saves/me", { state, expectedVersion: version });
    }
    if (r.status === 401) {               // player no longer exists on the server (e.g. DB was wiped)
      clearCreds(); await createPlayer();
      r = await call("PUT", "/saves/me", { state });
    }
    if (!r.ok) { const t = await r.text(); throw new Error("save failed " + r.status + " " + t); }
    version = (await r.json()).version;
  }

  async function flush() {
    if (S.over) return;
    const state = snapshot();
    writeBackup(state);
    if (inflight) { dirty = true; return; }   // one request at a time keeps versions in order
    inflight = true;
    try { await put(state); }
    catch (e) { console.warn("[save]", e.message); setTimeout(schedule, 5000); } // retry later
    finally { inflight = false; if (dirty) { dirty = false; schedule(); } }
  }

  function schedule() { clearTimeout(timer); timer = setTimeout(flush, 700); }

  // Called from render() after any state change. Ignored until the saved game is loaded,
  // so the fresh default state can never overwrite real progress.
  function touch() { if (on && !S.over) schedule(); }

  // Last-chance save when the tab is closed or hidden.
  function beacon() {
    if (!on || !creds || S.over) return;
    clearTimeout(timer);
    const state = snapshot(); writeBackup(state);
    try { fetch(API + "/saves/me", { method: "PUT", headers: headers(), body: JSON.stringify({ state }), keepalive: true }); } catch {}
  }
  addEventListener("pagehide", beacon);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") beacon(); });

  // Start a brand new run (used after game over or "New game").
  async function reset() {
    clearTimeout(timer);
    const f = fresh(); writeBackup(f);
    try { await put(f); } catch (e) { console.warn("[save] reset:", e.message); }
  }

  return { init, touch, reset, ready: () => { on = true; } };
})();
