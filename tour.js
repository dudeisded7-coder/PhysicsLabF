/* PhysicsLab guided tour: a spotlight walkthrough for first-time visitors.
   Replay it any time with the ❓ button or the ? key. Steps whose target is missing are skipped. Load AFTER more.js */
(() => {
const ls = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const STEPS = [
  {t: "Welcome to PhysicsLab 👋", x: "Learn physics by doing: predict what will happen, then run the experiment to find out. This quick tour takes about 30 seconds."},
  {sel: () => [$("#tabs")], t: "Eighteen labs, one click away", x: "Pick any experiment: slopes, waves, circuits, orbits and more. Scroll the bar sideways to see them all."},
  {sel: () => [$("#home-topic-search")], t: "Search physics topics", x: "Search topics, formulas, or keywords right from the start page. Pick a match or press Enter to open the Explorer with matching results."},
  {sel: () => [$("#cv"), $("#spd")], t: "Watch it happen", x: "Every lab is a live simulation that follows real physics formulas. Use the speed buttons to pause it or slow it down."},
  {sel: () => [...$$("#view input[type=range]").map(i => i.closest("label")), $("#out")], t: "Change it, watch the numbers", x: "Drag a slider and the simulation and the numbers update instantly. See the “?” tile? That is the answer to your question, hidden until you test."},
  {sel: () => [$('#view label[for="guess"]'), $("#guess"), $("#test") && $("#test").parentElement], t: "Predict first, then test it", x: "Type your prediction and press Test it. Stuck? Press 💡 Hint. Right answers earn XP and build your streak."},
  {sel: () => [$("#hud")], t: "Your dashboard", x: "🔥 streak, level and XP, ƒ formula sheet, 🔊 sound, ✦ space backgrounds, 📅 daily challenge and 👤 your account."},
  {sel: () => [$('#tabs [data-id="quiz"]')], t: "Test yourself", x: "Try the Quiz, the ⚡ Speed round (60 seconds!) and the Progress page for your badges."},
  {t: "You're ready! 🚀", x: "Go and predict your first experiment. Replay this tour any time with the ❓ button."}
];
let steps = [], i = 0, active = false, box, hole, tip, dots, backB, nextB;
const els = s => (s.sel ? s.sel() : []).filter(e => e && e.getBoundingClientRect && e.getBoundingClientRect().width > 0);
const union = list => { const r = list.map(e => e.getBoundingClientRect()), l = Math.min(...r.map(x => x.left)), t = Math.min(...r.map(x => x.top));
  return {l, t, w: Math.max(...r.map(x => x.right)) - l, h: Math.max(...r.map(x => x.bottom)) - t}; };

const css = document.createElement("style");
css.textContent = `#tour{position:fixed;inset:0;z-index:95}
#tour .hole{position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(5,10,25,.74);pointer-events:none}
#tour .hole::after{content:"";position:absolute;inset:-5px;border:2px solid var(--accent2);border-radius:18px;animation:tourPulse 1.6s ease-out infinite}
@keyframes tourPulse{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(1.07)}}
#tour .tip{position:fixed;width:min(340px,calc(100vw - 24px));padding:16px 18px;border-radius:16px;background:var(--panel);color:var(--ink);border:1px solid var(--line);box-shadow:var(--shadow)}
#tour h3{margin:0 0 6px;font-size:1.05rem}#tour p{margin:0 0 12px;color:var(--muted);font-size:.92rem;line-height:1.5}
#tour .foot{display:flex;align-items:center;gap:8px}#tour .dots{display:flex;gap:5px;flex:1}#tour .dots i{width:7px;height:7px;border-radius:50%;background:var(--line)}#tour .dots i.on{background:var(--accent2)}
#tour .mini{padding:5px 12px}`;
document.head.append(css);

function build() {
  box = document.createElement("div"); box.id = "tour";
  box.innerHTML = '<div class="hole"></div><div class="tip" role="dialog" aria-live="polite" aria-label="Guided tour"><h3></h3><p></p><div class="foot"><span class="dots"></span><button class="btn mini" data-a="skip">Skip</button><button class="btn mini" data-a="back">Back</button><button class="btn primary mini" data-a="next">Next</button></div></div>';
  document.body.append(box); hole = box.querySelector(".hole"); tip = box.querySelector(".tip"); dots = box.querySelector(".dots"); backB = box.querySelector('[data-a="back"]'); nextB = box.querySelector('[data-a="next"]');
  hole.style.cssText = `left:${innerWidth / 2}px;top:${innerHeight / 2}px;width:0px;height:0px`;
  box.onclick = e => { const a = e.target.closest && e.target.closest("[data-a]"); if (!a) return; const k = a.dataset.a; if (k === "skip") finish(false); else if (k === "back") go(i - 1); else go(i + 1); };
}
function place(animate) {
  if (!active) return; const list = els(steps[i]), W = innerWidth, H = innerHeight, pad = 8; let h = {l: W / 2, t: H / 2, w: 0, h: 0};
  if (list.length) { const U = union(list); h = {l: U.l - pad, t: U.t - pad, w: U.w + pad * 2, h: U.h + pad * 2}; }
  if (animate && typeof anime === "function") anime({targets: hole, left: h.l, top: h.t, width: h.w, height: h.h, duration: 450, easing: "easeInOutQuad"});
  else Object.assign(hole.style, {left: h.l + "px", top: h.t + "px", width: h.w + "px", height: h.h + "px"});
  const tw = tip.offsetWidth, th = tip.offsetHeight; let x, y;
  if (!list.length) { x = (W - tw) / 2; y = (H - th) / 2; }
  else { x = Math.min(Math.max(12, h.l + h.w / 2 - tw / 2), W - tw - 12); y = h.t + h.h + 14; if (y + th > H - 12) y = h.t - th - 14; if (y < 12) y = Math.max(12, Math.min(H - th - 12, h.t + 20)); }
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
function go(n, first) {
  if (n >= steps.length) return finish(true);
  i = Math.max(0, n); const s = steps[i], list = els(s);
  tip.querySelector("h3").textContent = s.t; tip.querySelector("p").textContent = s.x;
  dots.innerHTML = steps.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
  backB.style.visibility = i ? "visible" : "hidden"; nextB.textContent = i === steps.length - 1 ? "Done" : "Next";
  if (list.length) { list.forEach(e => e.scrollIntoView && e.scrollIntoView({block: "nearest", inline: "center"}));
    const U = union(list); scrollBy({top: U.t - (U.h < innerHeight * 0.6 ? (innerHeight - U.h) / 2 - 40 : 90), behavior: "smooth"}); }
  setTimeout(() => place(!first), list.length && !first ? 450 : 0);
  if (first) setTimeout(() => place(false), 450);
  if (typeof anime === "function") anime({targets: tip, opacity: [0, 1], translateY: [12, 0], duration: 350, easing: "easeOutCubic"});
  nextB.focus({preventScroll: true});
}
function start() {
  const a = $("#auth"); if (active || (a && !a.hidden)) return; active = true;
  if (typeof sim !== "undefined" && !sim && typeof topics !== "undefined" && window.show) window.show(topics[0].id);
  scrollTo(0, 0);
  setTimeout(() => { steps = STEPS.filter(s => !s.sel || els(s).length); build(); go(0, true); }, 350);
}
function finish(done) {
  ls("pl-tour", "1"); active = false; const b = box; box = null; if (!b) return;
  if (typeof anime === "function") anime({targets: b, opacity: 0, duration: 250, easing: "linear", complete: () => b.remove()}); else b.remove();
  if (done && window.PLUI) PLUI.toast("🎉", "Tour complete", "Replay it any time with the ❓ button");
}
window.startTour = start;
addEventListener("resize", () => place(false)); addEventListener("scroll", () => place(false), {passive: true});
addEventListener("keydown", e => { if (!active || !box) return; const k = e.key, onBtn = e.target.closest && e.target.closest("#tour button");
  if (k === "Tab") return; if (onBtn && (k === "Enter" || k === " ")) return; e.stopPropagation();
  if (k === "Escape") finish(false); else if (k === "ArrowRight" || k === "Enter") go(i + 1); else if (k === "ArrowLeft") go(i - 1); else return; e.preventDefault(); }, true);
addEventListener("keydown", e => { if (e.key === "?" && !active && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") start(); });

addEventListener("load", () => {
  const hud = $("#hud"); if (!hud) return;
  hud.insertAdjacentHTML("beforeend", '<button class="btn" id="tourbtn" title="Take the tour (press ?)" aria-label="Take the guided tour">❓</button>'); $("#tourbtn").onclick = start;
  if (ls("pl-tour") !== null) return;
  let st = {}; try { st = JSON.parse(ls("pl-stats")) || {}; } catch (e) {}
  if (Object.keys(st).length) return ls("pl-tour", "1");              // people who already played don't need it
  setTimeout(() => { let n = 0; const w = setInterval(() => { const a = $("#auth"); if (++n > 240 || active) return clearInterval(w);
    if ($("#splash") || (a && !a.hidden) || $("#tour")) return; clearInterval(w); setTimeout(start, 600); }, 500); }, 2600);   // wait for the intro and the sign-in window
});
})();