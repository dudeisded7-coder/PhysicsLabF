/* PhysicsLab extras 2: slow-motion control, hints, daily challenge, speed round, copy score. Load AFTER bgfx.js */
(() => {
const store = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const ui = window.PLUI || {toast() {}, sfx: {good() {}, bad() {}, win() {}}}, hud = () => window.plHud && window.plHud();
const day = d => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
const HINTS = {
  incline: "Along the slope gravity pulls with g·sin θ and friction pushes back with μ·g·cos θ. Subtract them.",
  projectile: "Range depends on v², sin 2θ and gravity: R = v² sin 2θ ÷ g.",
  energy: "Find the drop first: h = L(1 − cos θ). All that potential energy becomes kinetic, so v = √(2gh).",
  waves: "Beats happen at the difference between the two frequencies.",
  refraction: "Use n₁ sin θ₁ = n₂ sin θ₂, then take the inverse sine (sin⁻¹) of the result.",
  collision: "Block 2 leaves with (1 + e) × m₁v₁ ÷ (m₁ + m₂).",
  circuit: "Series: add the resistances. Parallel: add the 1/R values, then flip. Finally I = V ÷ R.",
  spring: "Only mass and stiffness matter: T = 2π√(m ÷ k). The stretch does not.",
  doppler: "Toward you divide by (c − vₛ); away divide by (c + vₛ). Use c = 340 m/s.",
  circular: "Square the speed, multiply by the mass, then divide by the radius.",
  decay: "Count the half-lives (time ÷ half-life), then halve 100 that many times.",
  lens: "Use 1/v = 1/f − 1/u, then flip the answer."
};

/* daily challenge + HUD button */
$("#hud").insertAdjacentHTML("beforeend", '<button class="btn" id="dbtn" aria-label="Daily challenge">📅</button>');
const dlg = document.createElement("div"); dlg.id = "dlg"; dlg.hidden = true; document.body.append(dlg);
dlg.onclick = e => { if (e.target === dlg) dlg.hidden = true; };
addEventListener("keydown", e => { if (e.key === "Escape") dlg.hidden = true; });
function daily() {
  const Q = DATA.quiz[Math.floor(Date.now() / 864e5) % DATA.quiz.length], d = store("pl-daily", {last: "", streak: 0}), done = d.last === day(new Date());
  dlg.innerHTML = `<div class="sheet-card" role="dialog" aria-label="Daily challenge"><div class="sheet-top"><h2>📅 Daily challenge</h2><button class="btn" id="xd" aria-label="Close">✕</button></div>
    <p><span class="tag">${DATA.topics.find(t => t.id === Q.t).title}</span> Day streak: <b>${d.streak}</b></p><h3>${Q.q}</h3>` +
    Q.o.map((o, i) => `<button class="btn opt" data-i="${i}"${done ? " disabled" : ""}>${o}</button>`).join("") +
    `<div class="msg" id="dm">${done ? "Done for today. Come back tomorrow!" : "One try per day."}</div></div>`;
  dlg.hidden = false; $("#xd").onclick = () => { dlg.hidden = true; };
  dlg.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const ok = +b.dataset.i === Q.a, st = {last: day(new Date()), streak: (d.last === day(new Date(Date.now() - 864e5)) ? d.streak : 0) + 1};
    save("pl-daily", st); record(Q.t, ok); hud();
    dlg.querySelectorAll(".opt").forEach(x => { x.disabled = true; if (+x.dataset.i === Q.a) x.classList.add("right"); }); if (!ok) b.classList.add("wrong");
    $("#dm").innerHTML = `<span class="${ok ? "ok" : "no"}">${ok ? "Correct!" : "Not quite."}</span> ${Q.e}`;
    ok ? ui.sfx.good() : ui.sfx.bad(); ui.toast("📅", "Daily streak: " + st.streak + " day" + (st.streak > 1 ? "s" : ""), ok ? "Nice work!" : "Try again tomorrow");
  });
}
$("#dbtn").onclick = daily;

/* speed round: a new tab */
let timer = null;
$("#tabs").insertAdjacentHTML("beforeend", '<button role="tab" data-id="speed">⚡ Speed round</button>');
const baseShow = window.show;
window.show = x => { clearInterval(timer); if (x !== "speed") return baseShow(x);
  id = "speed"; sim = null; document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.id === "speed"));
  const best = store("pl-speedbest", 0);
  $("#view").innerHTML = `<div class="card"><h2>⚡ Speed round</h2><p>Answer as many questions as you can in 60 seconds. Your best: <b>${best}</b></p><button class="btn primary" id="go">Start</button></div>`;
  $("#go").onclick = () => run(best); };
function run(best) {
  let left = 60, got = 0, Q, lock = false;
  $("#view").innerHTML = '<div class="card"><div class="xpt"><i id="tb" style="width:100%"></i></div><p><b id="tl">60</b> s left · score <b id="ts">0</b></p><div id="sq"></div></div>';
  const ask = () => { lock = false; Q = DATA.quiz[Math.random() * DATA.quiz.length | 0];
    $("#sq").innerHTML = `<h2>${Q.q}</h2>` + Q.o.map((o, i) => [o, i]).sort(() => Math.random() - 0.5).map(([o, i]) => `<button class="btn opt" data-i="${i}">${o}</button>`).join("") + '<div class="msg" id="qm"></div>';
    $("#sq").querySelectorAll(".opt").forEach(b => b.onclick = () => { if (lock) return; lock = true;
      const ok = +b.dataset.i === Q.a; record(Q.t, ok); if (ok) { got++; $("#ts").textContent = got; }
      $("#sq").querySelectorAll(".opt").forEach(x => { if (+x.dataset.i === Q.a) x.classList.add("right"); }); if (!ok) b.classList.add("wrong");
      $("#qm").innerHTML = `<span class="${ok ? "ok" : "no"}">${ok ? "Correct!" : "Not quite."}</span>`; setTimeout(() => { if ($("#sq")) ask(); }, 700); }); };
  ask();
  timer = setInterval(() => { if (!$("#tl")) return clearInterval(timer); left--; $("#tl").textContent = left; $("#tb").style.width = left / 60 * 100 + "%";
    if (left <= 0) { clearInterval(timer); const nb = got > best; if (nb) save("pl-speedbest", got);
      $("#view").innerHTML = `<div class="card"><h2>Time!</h2><p>You got <b>${got}</b> right. ${nb ? "🏆 New best!" : "Best: " + best}</p><button class="btn primary" id="go">Play again</button></div>`;
      $("#go").onclick = () => run(Math.max(best, got)); if (nb && got > 0) { ui.toast("⚡", "New speed record: " + got, "Can you beat it?"); ui.sfx.win(); } hud(); } }, 1000);
}

/* copy score */
function copyScore() {
  const t = Object.values(load()).reduce((a, x) => ({r: a.r + x.right, n: a.n + x.right + x.wrong, xp: a.xp + x.right * 10 + x.wrong * 2}), {r: 0, n: 0, xp: 0});
  const msg = `PhysicsLab: ${t.r}/${t.n} correct, ${t.xp} XP, best streak ${store("pl-best", 0)} 🔥 ${location.href}`;
  (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(() => ui.toast("📋", "Score copied!", "Paste it to a friend"), () => ui.toast("📋", "Couldn't copy", msg));
}

/* things added to each view: slow-motion bar, hint button, copy-score button */
new MutationObserver(() => {
  if (sim && $("#cv") && !$("#spd")) {
    $("#cv").insertAdjacentHTML("afterend", '<div class="row" id="spd"><small>Speed</small>' + [["⏸", 0], ["¼×", 0.25], ["1×", 1], ["2×", 2]].map(([l, v]) => `<button class="btn mini${window.plSpeed === v ? " on" : ""}" data-s="${v}">${l}</button>`).join("") + "</div>");
    $("#spd").onclick = e => { if (e.target.dataset.s === undefined) return; window.plSpeed = +e.target.dataset.s; document.querySelectorAll("#spd .mini").forEach(b => b.classList.toggle("on", b === e.target)); };
  }
  if (sim && $("#test") && !$("#hint")) { $("#test").insertAdjacentHTML("afterend", '<button class="btn" id="hint">💡 Hint</button>'); $("#hint").onclick = () => { $("#fb").textContent = "Hint: " + (HINTS[id] || (sim && sim.hint) || "Work from the formula above, one step at a time."); }; }
  if (id === "progress" && $("#rs") && !$("#cp")) { $("#rs").insertAdjacentHTML("afterend", '<button class="btn" id="cp">📋 Copy my score</button>'); $("#cp").onclick = copyScore; }
}).observe($("#view"), {childList: true, subtree: true});
})();