// Optional end-to-end check of the whole player flow in a real browser, against a DynamoDB emulator:
//   sign up -> story -> main page -> Play -> autosave -> reload -> Continue / Restart / log in from another browser.
// Needs Playwright:  npm i --no-save playwright && npx playwright install chromium   then:  node tests/e2e-flow.js
const assert = require("node:assert");
const dynalite = require("dynalite");
const { chromium } = require("playwright");

const DB_PORT = 4900 + Math.floor(Math.random() * 90);
process.env.STORAGE = "dynamo"; process.env.DYNAMO_ENDPOINT = `http://127.0.0.1:${DB_PORT}`;
process.env.DYNAMO_TABLE = "WarmthQuestE2E" + Date.now();
const { createStore } = require("../src/db");
const { createApp } = require("../src/app");

(async () => {
  const emu = dynalite({ createTableMs: 0 }); await new Promise((r) => emu.listen(DB_PORT, "127.0.0.1", r));
  const db = createStore(); await db.init();
  const srv = createApp(db).listen(0); const URL = `http://localhost:${srv.address().port}/`;
  const browser = await chromium.launch();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const step = (m) => console.log("  ✓ " + m);
  const mine = async (page) => page.evaluate(async () => { const s = JSON.parse(localStorage.getItem("warmthQuest.session"));
    return (await fetch("/api/saves/me", { headers: { authorization: "Bearer " + s.token, "x-player-id": s.playerId } })).json(); });
  const text = (page) => page.locator("body").innerText();
  const signup = async (page, user) => {
    await page.fill("#au-user", user); await page.fill("#au-pass", "correct horse"); await page.fill("#au-pass2", "correct horse");
    await page.click("#au-submit"); };

  try {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 700 } });
    const page = await ctx.newPage(); await page.goto(URL);

    await page.waitForSelector("#au-form");
    assert.match(await page.title(), /Warmth Quest/); assert.doesNotMatch(await text(page), /Snowed In/i);
    assert.match(await page.locator("#intro h1").innerText(), /Warmth Quest/); step("registration screen is named Warmth Quest");

    await signup(page, "Dhara_E2E");
    await page.waitForSelector("#nx"); step("new account goes straight to the story (no Continue/Restart choice)");
    await sleep(2500);
    assert.equal((await mine(page)).state, null); step("no save is created while only reading the story");

    await page.click("#sk"); await page.waitForSelector("#play");
    assert.match(await page.locator(".mp h1").innerText(), /Warmth Quest/); step("main page shows Warmth Quest + Play");
    assert.equal((await mine(page)).state, null);
    await page.click("#play");
    assert.equal(await page.evaluate(() => document.body.classList.contains("intro")), false); step("Play starts the game");
    await sleep(1200); assert.notEqual((await mine(page)).state, null); step("autosave starts when Play is pressed");

    await page.evaluate(() => { S.coins = 55; S.day = 2; S.st.w = 33.3; S.st.e = 12.18; render(); });
    await sleep(2800); const m1 = await mine(page);
    assert.equal(m1.state.coins, 55); assert.equal(m1.state.st.w, 33.3); step("progress incl. decimal stats saved to DynamoDB");

    await page.reload(); await page.waitForSelector("#au-go");
    const t = await text(page); assert.match(t, /Continue: Day 3/); assert.match(t, /Restart from the beginning/); assert.match(t, /Log out/);
    step("after reload: Continue: Day 3 / Restart / Log out");
    await page.click("#au-go"); await sleep(600);
    assert.equal(await page.evaluate(() => document.body.classList.contains("intro")), false);
    assert.deepEqual(await page.evaluate(() => [S.coins, S.day, S.st.w, S.st.e]), [55, 2, 33.3, 12.18]);
    assert.match(await text(page), /Day 3/); step("Continue restores the game where it stopped (no story)");

    await page.reload(); await page.waitForSelector("#au-restart"); await page.click("#au-restart");
    assert.match(await text(page), /erases your saved progress/);
    await page.click("#au-no"); await page.waitForSelector("#au-go");
    assert.equal((await mine(page)).state.coins, 55); step("Restart asks first; 'No' keeps the save");
    await page.click("#au-restart"); await page.click("#au-yes"); await page.waitForSelector("#nx");
    assert.equal((await mine(page)).state, null); step("Restart wipes the save and plays the story from the start");
    await page.click("#sk"); await page.click("#play"); await sleep(1500);
    const m2 = await mine(page); assert.equal(m2.state.coins, 0); assert.equal(m2.state.day, 0); step("restarted run saves as a fresh Day 1");

    const ctx2 = await browser.newContext(); const p2 = await ctx2.newPage(); await p2.goto(URL); await p2.waitForSelector("#au-form");
    await p2.click("#t-login"); await p2.fill("#au-user", "dhara_e2e"); await p2.fill("#au-pass", "correct horse"); await p2.click("#au-submit");
    await p2.waitForSelector("#au-go"); assert.match(await text(p2), /Continue: Day 1/); step("logging in from another browser offers Continue from the database");

    const ctx3 = await browser.newContext(); const p3 = await ctx3.newPage(); await p3.goto(URL); await p3.waitForSelector("#au-form");
    await signup(p3, "Closed_Tab"); await p3.waitForSelector("#nx"); await p3.close();
    const p4 = await ctx3.newPage(); await p4.goto(URL); await p4.waitForSelector("#au-go");
    assert.match(await text(p4), /Start the story/); assert.doesNotMatch(await text(p4), /Continue: Day/); step("closing the tab during the story leaves no Day 1 save");

    console.log("\nAll flow checks passed.");
  } finally { await browser.close(); srv.close(); emu.close(); }
})().catch((e) => { console.error("\nFAILED:", e.message); process.exit(1); });
