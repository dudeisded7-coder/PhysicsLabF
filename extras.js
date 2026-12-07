/* PhysicsLab extras: particle background, XP/level bar, theme switch, confetti, randomize, shortcuts. Load AFTER app.js */
(() => {
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;
try { root.dataset.theme = localStorage.getItem("pl-theme") || "dark"; } catch (e) {}

/* corrected parallel-circuit drawing (each part on its own branch) */
SIMS.circuit.draw = function (c, p, t, r, ink) {
  const s = !p.par, glow = P => Math.min(1, 0.12 + Math.sqrt(P / 50));
  const bulb = (x, y, P, R, i, lx, ly) => { c.globalAlpha = glow(P); dot(c, x, y, 24, K.yellow); c.globalAlpha = 1;
    c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke(); txt(c, "R" + i + " = " + R + " Ω", lx, ly, ink); };
  const battery = (x, y) => { c.fillStyle = K.yellow; c.fillRect(x - 14, y - 14, 28, 28); txt(c, p.V + " V", x + 20, y + 5, ink); };
  if (s) { c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.rect(100, 110, 440, 105); c.stroke();
    battery(100, 162); bulb(240, 110, r.P1, p.R1, 1, 206, 156); bulb(400, 110, r.P2, p.R2, 2, 366, 156);
  } else { line(c, 100, 50, 480, 50, ink, 3); line(c, 100, 190, 480, 190, ink, 3);
    [100, 290, 480].forEach(x => line(c, x, 50, x, 190, ink, 3));
    battery(100, 120); bulb(290, 120, r.P1, p.R1, 1, 322, 125); bulb(480, 120, r.P2, p.R2, 2, 512, 125); }
};

/* animated particle background */
const bg = document.createElement("canvas"); bg.id = "bg"; document.body.prepend(bg);
const bc = bg.getContext("2d"); let pts = [];
const fit = () => { bg.width = innerWidth; bg.height = innerHeight;
  pts = Array.from({length: Math.min(60, innerWidth / 18 | 0)}, () => ({x: Math.random() * bg.width, y: Math.random() * bg.height, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3})); };
fit(); addEventListener("resize", fit);
(function drift() {
  bc.clearRect(0, 0, bg.width, bg.height);
  if (window.BGFX && BGFX.mode) { BGFX.draw(bc, bg.width, bg.height); return requestAnimationFrame(drift); }
  const col = getComputedStyle(root).getPropertyValue("--dot").trim() || "110,150,255";
  pts.forEach((a, i) => {
    if (!reduce) { a.x = (a.x + a.vx + bg.width) % bg.width; a.y = (a.y + a.vy + bg.height) % bg.height; }
    bc.fillStyle = `rgba(${col},.5)`; bc.beginPath(); bc.arc(a.x, a.y, 1.6, 0, 7); bc.fill();
    for (let j = i + 1; j < pts.length; j++) { const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 120) { bc.strokeStyle = `rgba(${col},${.18 * (1 - d / 120)})`; bc.beginPath(); bc.moveTo(a.x, a.y); bc.lineTo(b.x, b.y); bc.stroke(); } }
  });
  requestAnimationFrame(drift);
})();

/* confetti */
const cf = document.createElement("canvas"); cf.id = "cf"; document.body.append(cf);
const cc = cf.getContext("2d"); let bits = [];
const size = () => { cf.width = innerWidth; cf.height = innerHeight; }; size(); addEventListener("resize", size);
const burst = (n = 90, x = innerWidth / 2, y = innerHeight / 3) => { if (reduce) return;
  for (let i = 0; i < n; i++) bits.push({x, y, vx: (Math.random() - .5) * 13, vy: -3 - Math.random() * 10, s: 5 + Math.random() * 5, r: Math.random() * 6, life: 0, c: ["#4c8dff", "#f2b705", "#ef5b45", "#2fbf71"][i % 4]}); };
(function tick() {
  cc.clearRect(0, 0, cf.width, cf.height); bits = bits.filter(b => b.life < 110);
  bits.forEach(b => { b.vy += .35; b.x += b.vx; b.y += b.vy; b.r += .2; b.life++;
    cc.save(); cc.globalAlpha = 1 - b.life / 110; cc.translate(b.x, b.y); cc.rotate(b.r); cc.fillStyle = b.c; cc.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); cc.restore(); });
  requestAnimationFrame(tick);
})();

/* XP + level bar (10 XP per right answer, 2 per attempt) and theme button */
$("#hud").innerHTML = '<div class="lvl"><span id="lv">Lv 1</span><div class="xpt"><i id="xpb"></i></div><small id="xpt">0 XP</small></div><button class="btn" id="th" aria-label="Switch light or dark theme">◐</button>';
$("#th").onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("pl-theme", root.dataset.theme); } catch (e) {} };
let lastXP = null, lastLv = null;
function hud() {
  const xp = Object.values(load()).reduce((a, x) => a + x.right * 10 + x.wrong * 2, 0), lv = Math.floor(Math.sqrt(xp / 25)) + 1, lo = 25 * (lv - 1) ** 2, hi = 25 * lv * lv;
  $("#lv").textContent = "Lv " + lv; $("#xpt").textContent = xp + " XP"; $("#xpb").style.width = (100 * (xp - lo) / (hi - lo)) + "%";
  if (lastLv !== null && lv > lastLv) burst(170);
  if (lastXP !== null && xp > lastXP) anime({targets: ".lvl", scale: [1, 1.07, 1], duration: 420});
  lastXP = xp; lastLv = lv;
}
hud(); window.plHud = hud;

/* staggered entrance for every lab/quiz/progress view */
const baseShow = window.show;
window.show = x => { baseShow(x);
  anime({targets: ".card > *", opacity: [0, 1], translateY: [10, 0], delay: anime.stagger ? anime.stagger(55) : 0, duration: 450, easing: "easeOutCubic"}); };

/* react to view changes: randomize button, celebrations, XP bar */
let lastOk = null, lastAgain = null;
new MutationObserver(() => {
  if (sim && $("#test") && !$("#rnd")) {
    const b = document.createElement("button"); b.className = "btn"; b.id = "rnd"; b.textContent = "🎲 Randomize"; $("#test").after(b);
    b.onclick = () => document.querySelectorAll("input[type=range]").forEach(i => { const lo = +i.min, hi = +i.max, st = +i.step || 1;
      i.value = +(lo + Math.round(Math.random() * (hi - lo) / st) * st).toFixed(2); i.dispatchEvent(new Event("input")); });
  }
  const ok = $("#fb .ok"); if (ok && ok !== lastOk) burst(45); lastOk = ok;
  const again = $("#again"); if (again && again !== lastAgain && score >= qs.length * 0.8) burst(150); lastAgain = again;
  hud();
}).observe($("#view"), {childList: true, subtree: true});

/* keyboard: Enter tests the guess, ← → switch tabs */
addEventListener("keydown", e => {
  if (e.target.id === "guess" && e.key === "Enter") return $("#test").click();
  if (e.target.tagName === "INPUT") return;
  const tabs = [...document.querySelectorAll("#tabs button")], i = tabs.findIndex(b => b.getAttribute("aria-selected") === "true");
  if (e.key === "ArrowRight" && i < tabs.length - 1) tabs[i + 1].click();
  if (e.key === "ArrowLeft" && i > 0) tabs[i - 1].click();
});
})();
