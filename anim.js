/* PhysicsLab interface animations (anime.js): intro, orbiting-atom logo, a soft cursor glow, a gentle click ring,
   canvas reveal, typewriter formulas. Works on its own. Load LAST (after more.js) */
(() => {
const note = msg => { const b = document.createElement("div"); b.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:999;background:#c63d28;color:#fff;padding:6px 10px;border-radius:8px;font:12px system-ui;max-width:90vw"; b.textContent = msg; document.body.append(b); setTimeout(() => b.remove(), 12000); };
if (typeof anime !== "function" || !anime.timeline) return note("anime.js did not load, so animations are off. Check your internet connection and the anime.js script tag.");
const css = document.createElement("style");
css.textContent = `label b,.grid b{display:inline-block}h1{display:flex;align-items:center;gap:12px}#atom{width:54px;height:54px;flex:none}
.halo{position:fixed;left:-110px;top:-110px;width:220px;height:220px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle,rgba(76,141,255,.09),transparent 65%)}
.shock{position:fixed;width:30px;height:30px;margin:-15px;border:1.5px solid var(--accent2);border-radius:50%;pointer-events:none;z-index:90}`;
document.head.append(css);
if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
const clear = a => a.animatables.forEach(x => { x.target.style.transform = ""; x.target.style.opacity = ""; });

/* incline label was hard to read on the light slope */
SIMS.incline.draw = function (c, p, t, r) {
  const x0 = 90, y0 = 235, th = p.th * D, ca = Math.cos(th), sa = Math.sin(th), L = Math.min(330, 215 / sa);
  c.fillStyle = K.slope; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y0 - L * sa); c.lineTo(x0 + L * ca, y0); c.fill();
  const s = Math.min(L - 40, 20 + 0.5 * r.a * 30 * Math.pow(t % 4, 2));
  c.save(); c.translate(x0 + s * ca, y0 - L * sa + s * sa); c.rotate(th); c.fillStyle = K.blue; c.fillRect(-18, -26, 36, 26); c.restore();
  txt(c, "θ = " + p.th + "°", x0 + 12, y0 - 8, "#0b1020");
};

/* orbiting-atom logo next to the title */
const h1 = $("h1");
h1.insertAdjacentHTML("afterbegin", '<svg id="atom" viewBox="0 0 60 60" aria-hidden="true">' + [0, 60, 120].map(r =>
  `<g transform="rotate(${r} 30 30)"><ellipse cx="30" cy="30" rx="26" ry="10" fill="none" stroke="#4c8dff" stroke-opacity=".6" stroke-width="1.5"/><circle class="el" r="3" fill="#f2b705"/></g>`).join("") + '<circle cx="30" cy="30" r="5" fill="#f2b705"/></svg>');
document.querySelectorAll("#atom .el").forEach((el, i) => { const o = {a: i * 2};
  anime({targets: o, a: o.a + Math.PI * 2, duration: 2400 + i * 600, easing: "linear", loop: true, update: () => { el.setAttribute("cx", 30 + 26 * Math.cos(o.a)); el.setAttribute("cy", 30 + 10 * Math.sin(o.a)); }}); });

/* intro */
anime.timeline({easing: "easeOutExpo", complete: () => document.querySelectorAll("h1,header p,#hud > *,#tabs button").forEach(e => { e.style.transform = ""; e.style.opacity = ""; })})
  .add({targets: "h1", opacity: [0, 1], letterSpacing: ["0.3em", "-0.02em"], duration: 1100})
  .add({targets: "header p", opacity: [0, 1], translateY: [12, 0], duration: 700}, "-=700")
  .add({targets: "#hud > *", opacity: [0, 1], translateY: [-14, 0], scale: [0.8, 1], delay: anime.stagger(70), duration: 600}, "-=600")
  .add({targets: "#tabs button", opacity: [0, 1], translateX: [-30, 0], delay: anime.stagger(45), duration: 600}, "-=500");

/* one soft glow that lazily follows the mouse (no trail) + a small ring on click */
const halo = document.createElement("div"); halo.className = "halo"; document.body.append(halo);
let lastMove = 0;
addEventListener("pointermove", e => { const now = performance.now(); if (now - lastMove < 60) return; lastMove = now;
  anime.remove(halo); anime({targets: halo, translateX: e.clientX, translateY: e.clientY, duration: 700, easing: "easeOutQuad"}); });
addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest("input")) return;
  const r = document.createElement("span"); r.className = "shock"; r.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`; document.body.append(r);
  anime({targets: r, scale: [0, 2.4], opacity: [0.35, 0], duration: 550, easing: "easeOutQuad", complete: () => r.remove()}); });

/* every time a lab / quiz / progress view opens */
function enter() {
  const eq = $("#view .eq");
  if (eq) { const full = eq.textContent, o = {n: 0}; eq.textContent = "";
    anime({targets: o, n: full.length, round: 1, duration: Math.min(1200, full.length * 28), easing: "linear", update: () => { eq.textContent = full.slice(0, o.n); }}); }
  anime({targets: "#cv", clipPath: ["inset(0 100% 0 0 round 14px)", "inset(0 0% 0 0 round 14px)"], duration: 900, easing: "easeInOutQuart", complete: () => { const c = $("#cv"); if (c) c.style.clipPath = ""; }});
  anime({targets: "#view .grid > div", scale: [0.85, 1], duration: 500, delay: anime.stagger(60, {start: 250}), easing: "easeOutBack"});
  anime({targets: '#tabs [aria-selected="true"]', scale: [0.88, 1], duration: 450, easing: "easeOutBack", complete: clear});
}
const baseShow = window.show; window.show = x => { baseShow(x); enter(); }; enter();

/* little bounce on the number you are changing */
document.addEventListener("input", e => { if (e.target.type !== "range") return;
  const v = $("#v-" + e.target.dataset.k); if (v) anime({targets: v, scale: [1.5, 1], duration: 300, easing: "easeOutBack"});
  anime({targets: "#view .grid > div:not(.mask) b", scale: [1.12, 1], duration: 300, easing: "easeOutBack"}); });
})();
