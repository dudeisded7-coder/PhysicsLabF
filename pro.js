/* PhysicsLab pro layer: intro splash, badges, streak, formula sheet, sound, card glow, button ripple. Load AFTER extras.js */
(() => {
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const stag = n => (anime.stagger ? anime.stagger(n) : 0);

/* intro splash: orbiting atom */
const sp = document.createElement("div"); sp.id = "splash";
sp.innerHTML = '<div class="atom"><i style="--r:0deg"><u></u></i><i style="--r:60deg"><u></u></i><i style="--r:120deg"><u></u></i><b></b></div><h2>PhysicsLab</h2>';
document.body.append(sp);
setTimeout(() => { sp.classList.add("gone"); setTimeout(() => sp.remove(), 700); }, reduce ? 150 : 1400);

/* toasts */
const box = document.createElement("div"); box.id = "toasts"; document.body.append(box);
function toast(icon, title, sub) {
  const t = document.createElement("div"); t.className = "toast"; t.innerHTML = `<span>${icon}</span><div><b>${title}</b><small>${sub}</small></div>`;
  box.append(t); anime({targets: t, translateX: [60, 0], opacity: [0, 1], duration: 450, easing: "easeOutBack"});
  setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.remove(), 400); }, 3800);
}

/* sound (off until you switch it on) */
let sound = store("pl-sound", false), ac;
const beep = (f, d = .12, type = "sine", when = 0) => { if (!sound) return; try {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + when;
  o.type = type; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
  g.gain.setValueAtTime(.08, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.start(t0); o.stop(t0 + d); } catch (e) {} };
const sfx = {good: () => { beep(660); beep(880, .15, "sine", .1); }, bad: () => beep(180, .25, "sawtooth"), win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .18, "triangle", i * .1))};

window.PLUI = {toast, sfx};
/* HUD additions: streak, formula sheet, sound */
const hudEl = $("#hud");
hudEl.insertAdjacentHTML("afterbegin", '<div class="pill" id="streak" title="Correct answers in a row">🔥 <b id="stn">0</b></div>');
hudEl.insertAdjacentHTML("beforeend", '<button class="btn" id="fx" aria-label="Open formula sheet">ƒ</button><button class="btn" id="snd" aria-label="Turn sound on or off"></button>');
const sndLabel = () => $("#snd").textContent = sound ? "🔊" : "🔇"; sndLabel();
$("#snd").onclick = () => { sound = !sound; save("pl-sound", sound); sndLabel(); sfx.good(); };

/* streak */
let streak = store("pl-streak", 0), best = store("pl-best", 0), perfect = store("pl-perfect", false), got = store("pl-badges", []);
const setStreak = n => { streak = n; best = Math.max(best, n); save("pl-streak", n); save("pl-best", best); $("#stn").textContent = n; $("#streak").classList.toggle("hot", n >= 3); };
setStreak(streak);

/* badges */
const sum = s => Object.values(s).reduce((a, x) => ({right: a.right + x.right, n: a.n + x.right + x.wrong}), {right: 0, n: 0});
const BADGES = [
  ["first", "🎯", "First Prediction", "Test your first prediction", s => sum(s).n >= 1],
  ["fire", "🔥", "On Fire", "Get 5 correct in a row", () => best >= 5],
  ["explorer", "🧭", "Explorer", "Try every lab", s => topics.every(t => s[t.id])],
  ["scholar", "📚", "Scholar", "Get 25 answers right", s => sum(s).right >= 25],
  ["rising", "🚀", "Rising Star", "Reach level 3", s => Object.values(s).reduce((a, x) => a + x.right * 10 + x.wrong * 2, 0) >= 100],
  ["perfect", "🏆", "Perfect Score", "Score 10/10 in the quiz", () => perfect],
  ["master", "🎓", "Lab Master", "Get 5 right in every topic", s => topics.every(t => ((s[t.id] || {}).right || 0) >= 5)]
];
function check() {
  const s = load();
  BADGES.forEach(([k, icon, name, desc, ok]) => { if (!got.includes(k) && ok(s)) { got.push(k); save("pl-badges", got); toast(icon, "Badge unlocked: " + name, desc); sfx.win(); } });
}
function shelf() {
  $("#view .card").insertAdjacentHTML("beforeend", `<h2 id="shelf" style="margin-top:22px">Badges</h2><div class="badges">${BADGES.map(b =>
    `<div class="badge ${got.includes(b[0]) ? "on" : ""}" title="${b[3]}"><span>${b[1]}</span><small>${b[2]}</small></div>`).join("")}</div><p>Best streak: <b>${best}</b> in a row</p>`);
  anime({targets: ".badge", scale: [0.6, 1], delay: stag(70), duration: 500, easing: "easeOutBack"});
}

/* formula sheet */
const modal = document.createElement("div"); modal.id = "sheet"; modal.hidden = true;
modal.innerHTML = '<div class="sheet-card" role="dialog" aria-label="Formula sheet"><div class="sheet-top"><h2>Formula sheet</h2><button class="btn" id="xs" aria-label="Close">✕</button></div><input type="search" id="fq" placeholder="Search formulas…"><div id="fl"></div></div>';
document.body.append(modal);
const render = q => $("#fl").innerHTML = DATA.topics.filter(t => (t.title + t.formula + t.text).toLowerCase().includes(q.toLowerCase()))
  .map(t => `<div class="fm"><b>${t.title}</b><code>${t.formula}</code><small>${t.text}</small></div>`).join("") || "<p>No matches.</p>";
const closeS = () => { modal.hidden = true; };
$("#fx").onclick = () => { modal.hidden = false; $("#fq").value = ""; render(""); $("#fq").focus();
  anime({targets: ".sheet-card", scale: [0.94, 1], opacity: [0, 1], duration: 300, easing: "easeOutCubic"});
  anime({targets: ".fm", translateY: [12, 0], opacity: [0, 1], delay: stag(45), duration: 400}); };
$("#fq").oninput = e => render(e.target.value);
$("#xs").onclick = closeS; modal.onclick = e => { if (e.target === modal) closeS(); };
addEventListener("keydown", e => { if (e.key === "Escape") closeS(); });

/* react to results: streak, sounds, badges, badge shelf */
const seen = new WeakSet(); let lastAgain = null;
new MutationObserver(() => {
  document.querySelectorAll("#fb .ok,#fb .no,#qm .ok,#qm .no").forEach(el => {
    if (seen.has(el)) return; seen.add(el);
    if (el.classList.contains("ok")) { setStreak(streak + 1); sfx.good(); } else { setStreak(0); sfx.bad(); }
    check();
  });
  const again = $("#again");
  if (again && again !== lastAgain) { lastAgain = again;
    if (qs.length >= 10 && score === qs.length) { perfect = true; save("pl-perfect", true); }
    if (score >= qs.length * 0.8) sfx.win();
    check(); }
  if (id === "progress" && $("#view .card") && !$("#shelf")) shelf();
}).observe($("#view"), {childList: true, subtree: true});

/* card glow that follows the pointer, button ripple */
document.addEventListener("pointermove", e => { const c = e.target.closest && e.target.closest(".card");
  if (c) { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); } });
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".btn,[role=tab]"); if (!b || reduce) return;
  const r = b.getBoundingClientRect(), s = document.createElement("span"); s.className = "rip";
  s.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px`; b.append(s); setTimeout(() => s.remove(), 600); });
})();
