/* Warmth Quest: atmosphere. Snowfall (two depth layers, drifting wind), plus a frost border when you are freezing.
   Purely decorative: it never blocks clicks, pauses when the tab is hidden, and is off for people who prefer reduced motion.
   It only reads the game's state (S.loc, S.st.w); it never changes it. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const cv = document.createElement("canvas"); cv.id = "snow"; cv.setAttribute("aria-hidden", "true");
  const frost = document.createElement("div"); frost.id = "frost"; frost.setAttribute("aria-hidden", "true");
  const vig = document.createElement("div"); vig.id = "vig"; vig.setAttribute("aria-hidden", "true");
  document.body.append(vig, frost, cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, flakes = [], level = 1, last = 0, raf = 0, coldAt = 0;

  const rnd = (a, b) => a + Math.random() * (b - a);
  function make(layer, anywhere) {
    const near = layer === 1;
    return { l: layer, x: rnd(0, W), y: anywhere ? rnd(-20, H) : -10, r: near ? rnd(1.8, 3.4) : rnd(0.8, 1.7),
      v: near ? rnd(55, 95) : rnd(22, 45), ph: rnd(0, 6.28), sw: rnd(0.4, 1.2) };
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(50, Math.min(190, Math.round(W * H / 8000)));   // fewer flakes on small screens
    flakes = Array.from({ length: n }, (_, i) => make(i % 3 === 0 ? 1 : 0, true));
  }

  // How much snow for where you are: none indoors, a little more in the forest and lumber camp.
  function target() {
    if (document.body.classList.contains("intro")) return 1;
    let loc = ""; try { loc = S.loc; } catch (_) {}
    return loc === "inside" ? 0 : (loc === "forest" || loc === "woods") ? 1.25 : 1;
  }
  function checkCold() {
    let cold = false; try { cold = !document.body.classList.contains("intro") && !S.over && S.st.w <= 25; } catch (_) {}
    document.body.classList.toggle("cold", cold);
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    level += (target() - level) * Math.min(1, dt * 1.5);                     // fade snow in and out when changing rooms
    if (t - coldAt > 500) { coldAt = t; checkCold(); }
    ctx.clearRect(0, 0, W, H);
    const show = Math.min(flakes.length, Math.round(flakes.length * level * 0.85));
    if (show < 1) return;
    const wind = Math.sin(t / 5000) * 18 + Math.sin(t / 1900) * 7;           // slow drifting breeze with small gusts
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer ? "rgba(255,255,255,.92)" : "rgba(220,235,255,.55)";
      ctx.beginPath();
      for (let i = 0; i < show; i++) {
        const f = flakes[i]; if (f.l !== layer) continue;
        f.y += f.v * dt; f.x += (wind * (layer ? 1 : 0.5) + Math.sin(t / 900 * f.sw + f.ph) * 14) * dt;
        if (f.y > H + 6) { Object.assign(f, make(f.l, false)); f.x = rnd(0, W); }
        if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
        ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      }
      ctx.fill();
    }
  }

  function run() {
    cancelAnimationFrame(raf);
    if (reduce.matches || document.hidden) { ctx.clearRect(0, 0, W, H); return; }
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", run);
  (reduce.addEventListener || reduce.addListener).call(reduce, "change", run);
  resize(); run();
})();
