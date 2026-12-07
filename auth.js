/* PhysicsLab accounts: sign up, log in, log out, change password, delete account, move progress between devices.
   Everything is stored in THIS browser (there is no server). Load RIGHT AFTER data.js */
(() => {
const KEYS = ["pl-stats", "pl-streak", "pl-best", "pl-perfect", "pl-badges", "pl-daily", "pl-speedbest"];
const mk = s => ({get: k => { try { return s().getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { s().setItem(k, v); } catch (e) {} }, del: k => { try { s().removeItem(k); } catch (e) {} }});
const ls = mk(() => localStorage), ss = mk(() => sessionStorage);
const users = () => { try { return JSON.parse(ls.get("pl-users")) || {}; } catch (e) { return {}; } };
const saveUsers = u => ls.set("pl-users", JSON.stringify(u));
const snapshot = name => { const b = {}; KEYS.forEach(k => { const v = ls.get(k); if (v !== null) b[k] = v; }); ls.set("pl-data:" + name, JSON.stringify(b)); };
const restore = name => { KEYS.forEach(k => ls.del(k)); let b = {}; try { b = JSON.parse(ls.get("pl-data:" + name)) || {}; } catch (e) {} Object.keys(b).forEach(k => KEYS.includes(k) && ls.set(k, b[k])); };
const reload = () => (window.plReload || (() => location.reload()))();

/* ---- who is playing? swap in that person's saved progress before the other scripts read it ---- */
let frozen = false, active = ls.get("pl-active") || "guest", who = ss.get("pl-session") || ls.get("pl-session");
if (who && !users()[who]) who = null;
const target = who || "guest";
if (active !== target) { snapshot(active); restore(target); active = target; }
ls.set("pl-active", active);
const me = () => (active === "guest" ? null : users()[active]);
const save = () => { if (!frozen) snapshot(active); };
setInterval(save, 4000); addEventListener("pagehide", save);
addEventListener("storage", e => { if (e.key === "pl-active" && e.newValue !== active) { frozen = true; reload(); } });

/* ---- passwords: salted PBKDF2 hash, the password itself is never stored ---- */
const secure = !!(window.crypto && crypto.subtle);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const hash = async (pw, saltHex) => { const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name: "PBKDF2", salt: Uint8Array.from(saltHex.match(/../g).map(h => parseInt(h, 16))), iterations: 120000, hash: "SHA-256"}, key, 256)); };
const fails = {}, lock = {};

/* ---- progress code (move progress between devices) ---- */
const exportCode = () => { const b = {}; KEYS.forEach(k => { const v = ls.get(k); if (v !== null) b[k] = v; }); return btoa(unescape(encodeURIComponent(JSON.stringify(b)))); };
const importCode = c => { let b; try { b = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); KEYS.forEach(k => { if (typeof b[k] === "string") JSON.parse(b[k]); }); } catch (e) { return false; }
  if (!b || typeof b !== "object") return false; KEYS.forEach(k => typeof b[k] === "string" ? ls.set(k, b[k]) : ls.del(k)); return true; };

/* ---- switching person ---- */
function start(key, remember, keepGuestProgress) {
  frozen = true; snapshot(active);
  if (keepGuestProgress) ls.del("pl-data:guest"); else restore(key);
  ls.set("pl-active", key); (remember ? ls : ss).set("pl-session", key); (remember ? ss : ls).del("pl-session"); ss.set("pl-welcome", key); reload();
}
function leave(bye) { frozen = true; snapshot(active); restore("guest"); ls.set("pl-active", "guest"); ss.del("pl-session"); ls.del("pl-session"); ss.set("pl-welcome", bye); reload(); }

/* ---- the sign-in window ---- */
const css = document.createElement("style");
css.textContent = `#auth{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px;background:rgba(5,10,25,.65);backdrop-filter:blur(6px)}#auth[hidden]{display:none}
.auth-card{width:min(420px,100%);max-height:92vh;overflow:auto;padding:22px;border-radius:20px;background:var(--panel);border:1px solid var(--line);box-shadow:var(--shadow)}
.seg{display:flex;gap:6px;margin:12px 0}.seg .btn{flex:1}.mini{padding:4px 11px;font-size:.85rem}.mini.on{background:var(--accent);border-color:var(--accent);color:#fff}
.af input[type=text],.af input[type=password],.auth-card textarea{width:100%;font:inherit;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.auth-card textarea{margin:4px 0 8px;font-size:.8rem;word-break:break-all}.chk{display:flex!important;gap:8px;align-items:center}
.pw{position:relative}.pw .btn{position:absolute;right:6px;top:6px}.wide{width:100%;margin-top:10px}.danger{border-color:var(--no);color:var(--no)}
.aerr{color:var(--no);min-height:1.5em;margin:8px 0;font-weight:600}.aok{color:var(--ok);min-height:1.5em;margin:8px 0;font-weight:600}.amuted{color:var(--muted);font-size:.85rem}.auth-card a{color:var(--accent2)}`;
document.head.append(css);
const box = document.createElement("div"); box.id = "auth"; box.hidden = true; document.body.append(box);
const q = s => box.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const err = m => { q("#ae").className = "aerr"; q("#ae").textContent = m; if (typeof anime === "function") anime({targets: ".auth-card", translateX: [0, -10, 10, -6, 6, 0], duration: 400, easing: "easeInOutSine"}); };
const good = m => { q("#ae").className = "aok"; q("#ae").textContent = m; };
const field = (id, label, auto) => `<label for="${id}">${label}</label><input type="text" id="${id}" autocomplete="${auto}" maxlength="20" autocapitalize="none" spellcheck="false">`;
const pwf = (id, label, auto) => `<label for="${id}">${label}</label><div class="pw"><input type="password" id="${id}" autocomplete="${auto}"><button type="button" class="btn mini" data-eye="${id}" aria-label="Show or hide password">👁</button></div>`;
const seg = m => `<div class="seg"><button class="btn mini${m === "login" ? " on" : ""}" data-m="login">Log in</button><button class="btn mini${m === "signup" ? " on" : ""}" data-m="signup">Create account</button></div>`;
const err0 = '<div class="aerr" id="ae" role="alert"></div>';
const close = () => { box.hidden = true; box.innerHTML = ""; };

function open(mode) {
  const u = me(); if (u && (mode === "login" || mode === "signup")) mode = "account";
  let h = "";
  if (mode === "login") h = seg("login") + `<form class="af" data-f="login" novalidate>${field("un", "Username", "username")}${pwf("pw", "Password", "current-password")}<label class="chk"><input type="checkbox" id="rm" checked> Keep me logged in on this device</label>${err0}<button class="btn primary wide" type="submit">Log in</button></form><p class="amuted">New here? <a href="#" data-m="signup">Create an account</a> · <a href="#" data-guest>Continue as guest</a> · <a href="#" data-m="transfer">Load a progress code</a></p>`;
  else if (mode === "signup") h = seg("signup") + `<form class="af" data-f="signup" novalidate>${field("un", "Choose a username", "username")}${pwf("pw", "Password (6+ characters)", "new-password")}${pwf("pw2", "Repeat password", "new-password")}${err0}<button class="btn primary wide" type="submit">Create account</button></form><p class="amuted">Progress you made as a guest moves into your new account. Accounts are saved on this device only.</p>`;
  else if (mode === "account") {
    let st = {}; try { st = JSON.parse(ls.get("pl-stats")) || {}; } catch (e) {}
    const t = Object.values(st).reduce((a, x) => ({r: a.r + x.right, n: a.n + x.right + x.wrong}), {r: 0, n: 0});
    h = `<p>Signed in as <b>${esc(u.name)}</b></p><p class="amuted">Member since ${new Date(u.created).toLocaleDateString()} · ${t.r} correct of ${t.n} answers · ${t.r * 10 + (t.n - t.r) * 2} XP</p>
      <button class="btn primary wide" id="lo">Log out</button><button class="btn wide" data-m="pass">Change password</button><button class="btn wide" data-m="transfer">Move progress to another device</button><button class="btn wide danger" data-m="delete">Delete account</button>`;
  } else if (mode === "pass") h = `<form class="af" data-f="pass" novalidate>${pwf("pw", "Current password", "current-password")}${pwf("pw1", "New password (6+ characters)", "new-password")}${pwf("pw2", "Repeat new password", "new-password")}${err0}<button class="btn primary wide" type="submit">Change password</button></form><p class="amuted"><a href="#" data-m="account">Back</a></p>`;
  else if (mode === "delete") h = `<p>This permanently deletes <b>${esc(u.name)}</b> and all of its progress.</p><form class="af" data-f="del" novalidate>${pwf("pw", "Enter your password to confirm", "current-password")}${err0}<button class="btn wide danger" type="submit">Delete forever</button></form><p class="amuted"><a href="#" data-m="account">Back</a></p>`;
  else h = `<p class="amuted">A progress code carries your XP, badges and streaks. Copy it here, then paste it on another device or browser.</p><label>Your code</label><textarea id="code" readonly rows="3">${exportCode()}</textarea><button class="btn wide" id="cpy">Copy code</button><label for="imp">Paste a code to load it here</label><textarea id="imp" rows="3"></textarea>${err0}<button class="btn primary wide" id="ld">Load code</button><p class="amuted">Loading a code replaces the progress on this device. <a href="#" data-m="${u ? "account" : "login"}">Back</a></p>`;
  box.innerHTML = `<div class="auth-card" role="dialog" aria-modal="true" aria-label="Account"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">👤 ${u ? "Your account" : "PhysicsLab account"}</h2><button class="btn" id="ax" aria-label="Close">✕</button></div>${h}</div>`;
  const first = box.querySelector("input:not([type=checkbox]), textarea:not([readonly])"); box.hidden = false; if (first) first.focus();
  if (typeof anime === "function") anime({targets: ".auth-card", scale: [0.92, 1], opacity: [0, 1], duration: 300, easing: "easeOutCubic"});
}
box.onclick = e => { const t = e.target;
  if (t === box || t.closest("#ax")) return close();
  const m = t.closest("[data-m]"); if (m) { e.preventDefault(); return open(m.dataset.m); }
  if (t.closest("[data-guest]")) { e.preventDefault(); ls.set("pl-gate", "1"); return close(); }
  const eye = t.closest("[data-eye]"); if (eye) { const i = q("#" + eye.dataset.eye); i.type = i.type === "password" ? "text" : "password"; return; }
  if (t.closest("#lo")) return leave("__bye");
  if (t.closest("#cpy")) { const c = q("#code"); c.select(); return (navigator.clipboard ? navigator.clipboard.writeText(c.value) : Promise.reject()).then(() => good("Copied!"), () => good("Press Ctrl+C to copy the selected code.")); }
  if (t.closest("#ld")) { if (!importCode(q("#imp").value)) return err("That code doesn't look right."); frozen = true; snapshot(active); reload(); } };
box.onsubmit = e => { e.preventDefault(); ({login, signup, pass, del})[e.target.dataset.f](); };
addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) close(); });

async function login() {
  const name = q("#un").value.trim().toLowerCase(), pw = q("#pw").value, u = users()[name];
  if (!name || !pw) return err("Enter your username and password.");
  if (!secure) return err("Accounts need a secure (https) page.");
  if (Date.now() < (lock[name] || 0)) return err("Too many tries. Wait " + Math.ceil((lock[name] - Date.now()) / 1000) + " s.");
  if (!u || await hash(pw, u.salt) !== u.hash) { fails[name] = (fails[name] || 0) + 1; if (fails[name] >= 5) { lock[name] = Date.now() + 30000; fails[name] = 0; } return err("Wrong username or password."); }
  start(name, q("#rm").checked);
}
async function signup() {
  const raw = q("#un").value.trim(), key = raw.toLowerCase(), pw = q("#pw").value;
  if (!/^[A-Za-z0-9_]{3,20}$/.test(raw)) return err("Username: 3 to 20 letters, numbers or underscores.");
  if (key === "guest" || users()[key]) return err("That username is taken.");
  if (pw.length < 6) return err("Password needs at least 6 characters.");
  if (pw !== q("#pw2").value) return err("The two passwords don't match.");
  if (!secure) return err("Accounts need a secure (https) page.");
  const salt = newSalt(), all = users(); all[key] = {name: raw, salt, hash: await hash(pw, salt), created: Date.now()}; saveUsers(all);
  start(key, true, active === "guest");
}
async function pass() {
  const u = me(), n = q("#pw1").value;
  if (await hash(q("#pw").value, u.salt) !== u.hash) return err("Current password is wrong.");
  if (n.length < 6) return err("New password needs at least 6 characters.");
  if (n !== q("#pw2").value) return err("The new passwords don't match.");
  const all = users(); all[active].salt = newSalt(); all[active].hash = await hash(n, all[active].salt); saveUsers(all); good("Password changed.");
}
async function del() {
  const u = me(); if (await hash(q("#pw").value, u.salt) !== u.hash) return err("That password is wrong.");
  const all = users(); delete all[active]; saveUsers(all); ls.del("pl-data:" + active); frozen = true; restore("guest"); ls.set("pl-active", "guest"); ss.del("pl-session"); ls.del("pl-session"); ss.set("pl-welcome", "__gone"); reload();
}

/* ---- top-bar button, welcome window, welcome-back message (after every script has run) ---- */
addEventListener("load", () => {
  const hud = document.getElementById("hud"); if (!hud) return;
  hud.insertAdjacentHTML("beforeend", '<button class="btn" id="acct"></button>');
  const b = document.getElementById("acct"), u = me(); b.textContent = u ? "👤 " + u.name : "👤 Sign in"; b.onclick = () => open(me() ? "account" : "login");
  if (typeof anime === "function") anime({targets: b, scale: [0.6, 1], opacity: [0, 1], duration: 500, easing: "easeOutBack"});
  const w = ss.get("pl-welcome"); ss.del("pl-welcome"); const say = (i, t, s) => window.PLUI && PLUI.toast(i, esc(t), s);
  if (w === "__bye") say("👋", "Logged out", "You're playing as a guest"); else if (w === "__gone") say("🗑️", "Account deleted", "You're playing as a guest");
  else if (w) say("👋", "Welcome, " + (users()[w] ? users()[w].name : w) + "!", "Your progress is loaded");
  if (!u && !ls.get("pl-gate")) setTimeout(() => { if (box.hidden) open("login"); }, 1800);
});
})();
