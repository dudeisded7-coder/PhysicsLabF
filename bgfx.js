/* PhysicsLab astrophysics backgrounds (12): Deep field, Spiral galaxy, Solar system, Black hole, Pulsar,
   Merging black holes, Nebula, Supernova, Expanding universe, Meteor shower, Aurora, Auto-cycle. Load AFTER pro.js */
(() => {
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement, N = 12;
let mode = 0; try { mode = (+localStorage.getItem("pl-sky") || 0) % N; } catch (e) {}
const icons = ["✦", "❂", "☉", "◉", "✺", "∞", "☁", "✹", "⤢", "☄", "≋", "⟳"];
const names = ["Deep field", "Spiral galaxy", "Solar system", "Black hole", "Pulsar", "Merging black holes", "Nebula", "Supernova", "Expanding universe", "Meteor shower", "Aurora", "Auto-cycle"];
const tips = ["Stars come in colours: blue ones are hotter, red ones are cooler. Move your mouse to see parallax.",
  "Stars near the centre orbit faster than stars at the edge.",
  "Kepler's laws: inner planets move faster (T² ∝ a³), and the comet speeds up as it swings past the Sun.",
  "Light bends around the black hole (gravitational lensing), and the disk looks brighter on the side moving toward you.",
  "A spinning neutron star sweeps its radio beams across space like a lighthouse.",
  "Two black holes spiral in, speeding up as they send out gravitational waves, then merge.",
  "Clouds of gas and dust where new stars are born.",
  "An exploding star: the blast shell grows like t^(2/5) and leaves a neutron star behind.",
  "Hubble's law v = H₀d: farther galaxies recede faster and look redder.",
  "Meteors seem to come from one point (the radiant) as Earth ploughs through comet dust.",
  "Charged particles from the Sun are funnelled by Earth's magnetic field and make the sky glow.",
  "A new scene every 20 seconds."];
let t = 0, last = 0, cur = -1, t0 = 0, mx = -1, my = -1, ox = 0, oy = 0, S = {};
addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });

/* ---- small helpers ---- */
const rgba = (r, g, b, a) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
const ink = (d, a) => d ? `rgba(255,255,255,${a})` : `rgba(15,30,80,${a})`;
const add = (c, d) => { c.globalCompositeOperation = d ? "lighter" : "source-over"; };
const side = (w, right) => w > 1250 ? w * (right ? 0.86 : 0.14) : w * 0.5;
const glowDot = (c, x, y, r, k, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(k[0], k[1], k[2], a)); g.addColorStop(1, rgba(k[0], k[1], k[2], 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const SPEC = [[170, 200, 255], [255, 255, 255], [255, 244, 214], [255, 214, 160], [255, 160, 110]];
let stars = Array.from({length: 180}, () => ({x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8, ph: Math.random() * 6, c: SPEC[Math.random() * 5 | 0]}));
const tw = (s, ts) => (0.45 + 0.4 * Math.sin(ts * (1 + s.z * 2) + s.ph)) * (0.4 + s.z * 0.6);
const dotS = (c, d, x, y, s, a) => { const k = d ? s.c : [20, 40, 90]; c.fillStyle = rgba(k[0], k[1], k[2], a); c.beginPath(); c.arc(x, y, 0.5 + s.z * 1.3, 0, 7); c.fill(); };
const field = (c, w, h, d, ts, n) => stars.slice(0, n).forEach(s => dotS(c, d, s.x * w, s.y * h, s, tw(s, ts)));

const M = [
/* 0 deep field: twinkling stars of different spectral classes, with mouse parallax */ (c, w, h, d, ts) => {
  ox += ((mx < 0 ? 0 : mx - w / 2) - ox) * 0.04; oy += ((my < 0 ? 0 : my - h / 2) - oy) * 0.04;
  const b = c.createLinearGradient(0, h * 0.15, w, h * 0.85); b.addColorStop(0, "rgba(120,140,255,0)"); b.addColorStop(0.5, d ? "rgba(140,150,255,.07)" : "rgba(60,80,200,.05)"); b.addColorStop(1, "rgba(120,140,255,0)");
  c.fillStyle = b; c.fillRect(0, 0, w, h);
  stars.forEach(s => { const x = ((s.x * w + ts * 3 * s.z - ox * 0.03 * s.z) % w + w) % w, y = s.y * h - oy * 0.03 * s.z, a = tw(s, ts);
    dotS(c, d, x, y, s, a);
    if (s.z > 0.93) { c.strokeStyle = ink(d, a * 0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.moveTo(x, y - 9); c.lineTo(x, y + 9); c.stroke(); } });
},
/* 1 spiral galaxy: inner stars orbit faster (differential rotation) */ (c, w, h, d, ts) => {
  if (!S.g) S.g = Array.from({length: 520}, (_, i) => { const r = Math.pow(Math.random(), 0.6); return {r, a: (i % 3) * 2.094 + r * 5 + (Math.random() - 0.5) * 0.5, s: 0.6 + Math.random() * 1.6}; });
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.5;
  field(c, w, h, d, ts, 70); glowDot(c, cx, cy, R * 0.5, d ? [255, 225, 160] : [200, 150, 60], d ? 0.5 : 0.25);
  add(c, d); c.save(); c.translate(cx, cy); c.rotate(-0.35);
  S.g.forEach(s => { const a = s.a + ts * 0.1 / (0.3 + s.r), q = d ? [255 - 55 * s.r, 220 - 20 * s.r, 160 + 95 * s.r] : [60, 80, 160 - 40 * s.r];
    c.fillStyle = rgba(q[0], q[1], q[2], d ? 0.65 : 0.5); c.fillRect(Math.cos(a) * s.r * R * 1.5, Math.sin(a) * s.r * R * 0.62, s.s, s.s); });
  c.restore();
},
/* 2 solar system: T² ∝ a³, asteroid belt, and a comet that obeys Kepler's 2nd law */ (c, w, h, d, ts, dt) => {
  const cx = side(w, false), cy = h * 0.55, k = Math.min(1.1, Math.max(0.6, Math.min(w, h * 1.6) / 1000)), rad = a => 70 * Math.pow(a, 0.55) * k, om = a => 2 * Math.PI / (5 * Math.pow(a, 1.5));
  if (!S.sol) S.sol = {nu: 0, rocks: Array.from({length: 90}, () => ({a: 2.2 + Math.random(), ph: Math.random() * 6.3, s: 0.6 + Math.random()}))};
  field(c, w, h, d, ts, 60); glowDot(c, cx, cy, 70 * k, [255, 200, 80], d ? 0.75 : 0.45);
  c.fillStyle = d ? "#fff3c4" : "#e0a020"; c.beginPath(); c.arc(cx, cy, 9 * k, 0, 7); c.fill();
  [[0.39, 2.2, [170, 170, 170]], [0.72, 3.2, [230, 190, 120]], [1, 3.6, [90, 150, 255]], [1.52, 2.8, [230, 110, 80]], [5.2, 7, [220, 170, 120]], [9.5, 6, [230, 205, 140]]].forEach(([a, s, col], i) => {
    const rx = rad(a), ry = rx * 0.38, an = ts * om(a) + i * 1.7, x = cx + rx * Math.cos(an), y = cy + ry * Math.sin(an);
    c.strokeStyle = ink(d, 0.1); c.lineWidth = 1; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.stroke();
    if (i === 5) { c.strokeStyle = rgba(230, 205, 140, 0.7); c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, s * 2.1, s * 0.7, -0.3, 0, 7); c.stroke(); }
    c.fillStyle = rgba(col[0], col[1], col[2], 1); c.beginPath(); c.arc(x, y, s * k, 0, 7); c.fill();
    if (i === 2) { c.fillStyle = ink(d, 0.8); c.beginPath(); c.arc(x + 9 * Math.cos(ts * 2.2), y + 5 * Math.sin(ts * 2.2), 1.2, 0, 7); c.fill(); } });
  S.sol.rocks.forEach(q => { const an = q.ph + ts * om(q.a), rx = rad(q.a); c.fillStyle = ink(d, 0.45); c.fillRect(cx + rx * Math.cos(an), cy + rx * 0.38 * Math.sin(an), q.s, q.s); });
  const e = 0.82, p = 36 * k * (1 + e), rr = p / (1 + e * Math.cos(S.sol.nu)); S.sol.nu += 7000 / ((rr / k) * (rr / k)) * dt;
  const an2 = S.sol.nu + 0.6, X = cx + rr * Math.cos(an2), Y = cy + rr * Math.sin(an2) * 0.38, vx = X - cx, vy = Y - cy, vl = Math.hypot(vx, vy) || 1, L = 30 + 120 * Math.min(1, 90 * k / rr);
  const tg = c.createLinearGradient(X, Y, X + vx / vl * L, Y + vy / vl * L); tg.addColorStop(0, d ? "rgba(170,220,255,.8)" : "rgba(40,100,200,.6)"); tg.addColorStop(1, "rgba(170,220,255,0)");
  c.strokeStyle = tg; c.lineWidth = 3; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + vx / vl * L, Y + vy / vl * L); c.stroke();
  c.fillStyle = d ? "#fff" : "#1b3a80"; c.beginPath(); c.arc(X, Y, 2.5, 0, 7); c.fill();
},
/* 3 black hole: lensed stars, glowing accretion disk brighter on the approaching side, photon ring */ (c, w, h, d, ts, dt) => {
  const cx = side(w, false), cy = h * 0.5, R = Math.min(w, h) * 0.07 + 18, E = R * 1.7;
  if (!S.bh) S.bh = Array.from({length: 520}, () => ({r: 1.5 + Math.pow(Math.random(), 1.4) * 3.2, a: Math.random() * 6.3, j: (Math.random() - 0.5) * 0.12}));
  stars.forEach(s => { const dx = s.x * w - cx, dy = s.y * h - cy, dd = Math.hypot(dx, dy) + 1, k = 0.5 * (1 + Math.sqrt(1 + 4 * E * E / (dd * dd))); dotS(c, d, cx + dx * k, cy + dy * k, s, tw(s, ts)); });
  const col = r => { const q = (4.7 - r) / 3.2; return [255 - 55 * q, 140 + 85 * q, 50 + 205 * q]; };
  const part = back => S.bh.forEach(q => { const sa = Math.sin(q.a); if ((sa < 0) !== back) return; const f = 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(q.a)), k = col(q.r);
    c.fillStyle = rgba(k[0], k[1], k[2], f * (d ? 0.9 : 0.7)); c.fillRect(cx + Math.cos(q.a) * q.r * R, cy + sa * q.r * R * 0.2 + q.j * R, 2, 2);
    const rho = R * (back ? 1.12 + 0.1 * q.r / 4.7 : 1.06 + 0.04 * q.r / 4.7); c.fillStyle = rgba(k[0], k[1], k[2], f * 0.5); c.fillRect(cx + Math.cos(q.a) * rho, cy + sa * rho, 1.6, 1.6); });
  S.bh.forEach(q => { q.a += 3.5 / Math.pow(q.r, 1.5) * dt; });
  add(c, d); part(true); c.globalCompositeOperation = "source-over";
  c.fillStyle = d ? "#000" : "#05070f"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  c.strokeStyle = "rgba(255,225,180,.75)"; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * 1.02, 0, 7); c.stroke();
  add(c, d); c.strokeStyle = "rgba(255,200,140,.15)"; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, R * 1.06, 0, 7); c.stroke(); part(false);
},
/* 4 pulsar: rotating magnetic field and lighthouse beams */ (c, w, h, d, ts) => {
  const cx = side(w, true), cy = h * 0.45, A = ts * 3.2, L = Math.min(600, w * 0.6), rot = (x, y) => [x * Math.cos(A) - y * Math.sin(A), x * Math.sin(A) + y * Math.cos(A)];
  S.rings = S.rings || []; const pass = Math.floor(A / Math.PI); if (S.pass !== pass) { S.pass = pass; S.rings.push(ts); }
  add(c, d); c.lineWidth = 1.2; c.strokeStyle = d ? "rgba(120,180,255,.35)" : "rgba(30,80,200,.3)";
  [38, 62, 92].forEach(Lf => [1, -1].forEach(sg => { c.beginPath();
    for (let i = 0; i <= 24; i++) { const th = i / 24 * Math.PI, p = rot(sg * Lf * Math.pow(Math.sin(th), 3), Lf * Math.pow(Math.sin(th), 2) * Math.cos(th)); i ? c.lineTo(cx + p[0], cy + p[1]) : c.moveTo(cx + p[0], cy + p[1]); } c.stroke(); }));
  [1, -1].forEach(sg => { const dx = -Math.sin(A) * sg, dy = Math.cos(A) * sg, ex = cx + dx * L, ey = cy + dy * L, w2 = L * 0.09, g = c.createLinearGradient(cx, cy, ex, ey);
    g.addColorStop(0, d ? "rgba(150,205,255,.6)" : "rgba(40,100,220,.45)"); g.addColorStop(1, "rgba(150,205,255,0)"); c.fillStyle = g;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(ex - dy * w2, ey + dx * w2); c.lineTo(ex + dy * w2, ey - dx * w2); c.closePath(); c.fill(); });
  S.rings = S.rings.filter(r0 => ts - r0 < 2.2);
  S.rings.forEach(r0 => { c.strokeStyle = d ? rgba(160, 210, 255, 0.35 * (1 - (ts - r0) / 2.2)) : rgba(40, 100, 220, 0.3 * (1 - (ts - r0) / 2.2)); c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, (ts - r0) * 150, 0, 7); c.stroke(); });
  glowDot(c, cx, cy, 34, [170, 215, 255], d ? 0.9 : 0.5); c.fillStyle = d ? "#fff" : "#1b3a80"; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
},
/* 5 merging black holes: the inspiral speeds up (chirp), gravitational waves spiral outward */ (c, w, h, d, ts, dt) => {
  const cx = side(w, false), cy = h * 0.5, T = 14, tau = ts % (T + 3), a0 = 120;
  if (S.tau === undefined || tau < S.tau) S.th = 0; S.tau = tau;
  const hole = (x, y, r) => { glowDot(c, x, y, r * 3, [255, 170, 90], d ? 0.5 : 0.3); c.globalCompositeOperation = "source-over"; c.fillStyle = d ? "#000" : "#05070f"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,210,150,.8)"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r * 1.05, 0, 7); c.stroke(); add(c, d); };
  add(c, d);
  if (tau < T) {
    const a = a0 * Math.pow(1 - tau / (T + 0.2), 0.25), om = 1.3 * Math.pow(a0 / a, 1.5); S.th += om * dt;
    for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 70; i++) { const r = 30 + i * 8, ph = 2 * S.th - (r - 30) * om * 0.03 + arm * Math.PI, f = 1 - i / 70;
      c.fillStyle = d ? rgba(150, 190, 255, 0.5 * f) : rgba(30, 80, 200, 0.4 * f); c.beginPath(); c.arc(cx + r * Math.cos(ph), cy + r * Math.sin(ph), 1 + 1.8 * f, 0, 7); c.fill(); }
    hole(cx + a * 0.375 * Math.cos(S.th), cy + a * 0.375 * Math.sin(S.th), 9); hole(cx - a * 0.625 * Math.cos(S.th), cy - a * 0.625 * Math.sin(S.th), 7);
  } else {
    const e = tau - T; glowDot(c, cx, cy, 50 + 220 * Math.exp(-e * 1.4), [255, 240, 210], 0.9 * Math.exp(-e * 1.2));
    for (let i = 0; i < 3; i++) { const r = e * 180 - i * 45; if (r > 0) { c.strokeStyle = d ? rgba(160, 200, 255, 0.4 * Math.exp(-e * 0.7)) : rgba(30, 80, 200, 0.3 * Math.exp(-e * 0.7)); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); } }
    hole(cx, cy, 11);
  }
},
/* 6 nebula: gas clouds and newborn stars */ (c, w, h, d, ts) => {
  if (!S.n) S.n = Array.from({length: 14}, (_, i) => ({x: Math.random() * w, y: Math.random() * h, r: 160 + Math.random() * 180, hue: [320, 290, 200, 180, 20, 260][i % 6], ph: Math.random() * 6, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6}));
  if (!S.nb) S.nb = Array.from({length: 6}, () => ({x: Math.random(), y: Math.random(), ph: Math.random() * 6}));
  field(c, w, h, d, ts, 110); add(c, d);
  S.n.forEach(n => { n.x = (n.x + n.vx * 0.016 + w) % w; n.y = (n.y + n.vy * 0.016 + h) % h; const r = n.r * (1 + 0.08 * Math.sin(ts * 0.4 + n.ph)), g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, r), col = `hsla(${n.hue},85%,${d ? 55 : 45}%,`;
    g.addColorStop(0, col + (d ? 0.16 : 0.1) + ")"); g.addColorStop(1, col + "0)"); c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, r, 0, 7); c.fill(); });
  S.nb.forEach(s => glowDot(c, s.x * w, s.y * h, 14 + 6 * Math.sin(ts + s.ph), d ? [255, 230, 255] : [120, 60, 160], d ? 0.7 : 0.35));
},
/* 7 supernova: shell radius grows like t^(2/5) (Sedov-Taylor), leaving a neutron star */ (c, w, h, d, ts) => {
  const cx = side(w, true), cy = h * 0.5, tt = ts % 15, ex = tt - 1.4;
  if (!S.sn) S.sn = Array.from({length: 150}, () => ({a: Math.random() * 6.3, u: 0.25 + Math.random() * 0.75}));
  add(c, d);
  if (ex < 0) { const s = 8 + 16 * Math.pow(tt / 1.4, 2); glowDot(c, cx, cy, s * 3, [255, 190, 120], 0.8); c.fillStyle = d ? "#fff" : "#c07020"; c.beginPath(); c.arc(cx, cy, s * 0.5, 0, 7); c.fill(); return; }
  const R = 95 * Math.pow(ex + 0.05, 0.4), fade = Math.max(0, 1 - ex / 13);
  glowDot(c, cx, cy, 60 + 220 * Math.exp(-ex * 1.6), [255, 245, 220], 0.9 * Math.exp(-ex * 1.1));
  [[1, [255, 90, 80], 0.5], [0.86, [80, 255, 200], 0.4], [0.7, [110, 150, 255], 0.35]].forEach(([f, q, al], j) => { c.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, rr = R * f * (1 + 0.06 * Math.sin(7 * a + ts * 0.8 + j) + 0.04 * Math.sin(13 * a - ts * 0.5)); i ? c.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)) : c.moveTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
    c.closePath(); c.strokeStyle = rgba(q[0], q[1], q[2], al * fade); c.lineWidth = 4 - j; c.stroke(); });
  c.strokeStyle = rgba(255, 255, 255, 0.5 * Math.exp(-ex * 0.9)); c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * 1.05, 0, 7); c.stroke();
  S.sn.forEach(q => { c.fillStyle = rgba(255, 200, 150, 0.5 * fade * q.u); c.fillRect(cx + Math.cos(q.a) * R * q.u, cy + Math.sin(q.a) * R * q.u, 1.8, 1.8); });
  c.fillStyle = rgba(150, 230, 255, 0.9); c.beginPath(); c.arc(cx, cy, 2.5 + Math.sin(ts * 14), 0, 7); c.fill();
},
/* 8 expanding universe: galaxies recede faster the farther they are, and redden (Hubble's law) */ (c, w, h, d, ts) => {
  const cx = w / 2, cy = h / 2, Mx = Math.max(w, h) * 0.6;
  if (!S.hb) S.hb = Array.from({length: 150}, () => ({a: Math.random() * 6.3, r0: 12 + Math.random() * 50, u: Math.random(), s: 1 + Math.random() * 1.6}));
  add(c, d);
  for (let j = 0; j < 6; j++) { const s = (ts * 0.05 + j / 6) % 1; c.strokeStyle = ink(d, 0.08 * Math.sin(Math.PI * s)); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, 25 * Math.exp(s * 4.4), 0, 7); c.stroke(); }
  S.hb.forEach(g => { const s = (ts * 0.05 + g.u) % 1, r = g.r0 * Math.exp(s * 4.4), z = Math.min(1, r / Mx), q = d ? [120 + 135 * z, 170 - 100 * z, 255 - 215 * z] : [30 + 150 * z, 60, 200 - 160 * z];
    c.fillStyle = rgba(q[0], q[1], q[2], Math.sin(Math.PI * s) * 0.9); c.beginPath(); c.arc(cx + r * Math.cos(g.a), cy + r * Math.sin(g.a), g.s, 0, 7); c.fill(); });
},
/* 9 meteor shower: all trails point back to one radiant */ (c, w, h, d, ts, dt) => {
  const rx = w * 0.72, ry = -h * 0.2; field(c, w, h, d, ts, 140);
  S.m = S.m || []; S.next = S.next === undefined ? 0 : S.next - dt;
  if (S.next <= 0) { S.next = 0.3 + Math.random() * 0.9; const tx = Math.random() * w, ty = h * (0.3 + Math.random() * 0.7), L = Math.hypot(tx - rx, ty - ry); S.m.push({dx: (tx - rx) / L, dy: (ty - ry) / L, L, v: 650 + Math.random() * 500, age: 0, big: Math.random() < 0.15}); }
  add(c, d); S.m = S.m.filter(m => (m.age += dt) * m.v < m.L * 0.6);
  S.m.forEach(m => { const s = m.L * 0.2 + m.age * m.v, hx = rx + m.dx * s, hy = ry + m.dy * s, len = 50 + m.age * 160, a = Math.min(1, m.age * 8) * Math.max(0, 1 - m.age * m.v / (m.L * 0.6));
    const g = c.createLinearGradient(hx, hy, hx - m.dx * len, hy - m.dy * len); g.addColorStop(0, d ? rgba(255, 255, 255, a) : rgba(20, 40, 100, a)); g.addColorStop(1, rgba(150, 190, 255, 0));
    c.strokeStyle = g; c.lineWidth = m.big ? 3 : 1.6; c.lineCap = "round"; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - m.dx * len, hy - m.dy * len); c.stroke();
    if (m.big) glowDot(c, hx, hy, 14, [255, 200, 140], 0.6 * a); });
},
/* 10 aurora: solar-wind particles lighting up the upper atmosphere */ (c, w, h, d, ts) => {
  field(c, w, h, d, ts, 100); add(c, d); c.lineWidth = 9; c.lineCap = "butt";
  const cols = []; for (let x = 0; x < w; x += 9) cols.push([x, h * 0.66 + Math.sin(x * 0.004 + ts * 0.4) * 40 + Math.sin(x * 0.011 - ts * 0.7) * 18,
    (110 + 100 * (0.5 + 0.5 * Math.sin(x * 0.013 + ts * 0.9))) * (0.55 + 0.45 * Math.sin(x * 0.002 + ts * 0.2))]);
  [[1, d ? "rgba(150,90,255,.05)" : "rgba(110,60,200,.05)"], [0.66, d ? "rgba(80,255,160,.07)" : "rgba(20,160,110,.07)"], [0.33, d ? "rgba(170,255,200,.12)" : "rgba(20,170,120,.1)"]].forEach(([f, col]) => {
    c.strokeStyle = col; c.beginPath(); cols.forEach(([x, y, H]) => { c.moveTo(x, y); c.lineTo(x, y - H * f); }); c.stroke(); });
}];

/* ---- scene manager, caption, button ---- */
const cap = document.createElement("div"); cap.id = "bgcap"; document.body.append(cap);
const st = document.createElement("style");
st.textContent = "#bgcap{position:fixed;left:14px;bottom:14px;z-index:5;max-width:min(430px,75vw);padding:8px 12px;border-radius:10px;font-size:.8rem;line-height:1.4;color:var(--ink);background:var(--panel);border:1px solid var(--line);opacity:0;transition:opacity .6s;pointer-events:none}#bgcap.on{opacity:.92}";
document.head.append(st);
let capTimer; const caption = sc => { cap.textContent = names[sc] + " · " + tips[sc]; cap.classList.add("on"); clearTimeout(capTimer); capTimer = setTimeout(() => cap.classList.remove("on"), 5500); };
window.BGFX = {
  get mode() { return reduce ? 0 : 1; },
  draw(c, w, h) {
    const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now; t += dt;
    const d = root.dataset.theme !== "light", sc = mode === N - 1 ? Math.floor(t / 20) % (N - 1) : mode;
    if (sc !== cur) { if (cur !== -1) caption(sc); cur = sc; t0 = t; S = {}; }
    c.globalAlpha = Math.min(1, (t - t0) / 0.8); M[sc](c, w, h, d, t - t0, dt); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
};
$("#hud").insertAdjacentHTML("beforeend", '<button class="btn" id="bgb" aria-label="Change the space background (shortcut: B)"></button>');
const label = () => { $("#bgb").textContent = icons[mode]; $("#bgb").title = "Background: " + names[mode] + " (press B)"; }; label();
$("#bgb").onclick = () => { mode = (mode + 1) % N; try { localStorage.setItem("pl-sky", mode); } catch (e) {} label(); if (mode === N - 1) caption(mode); };
addEventListener("keydown", e => { if ((e.key === "b" || e.key === "B") && e.target.tagName !== "INPUT") $("#bgb").click(); });
})();
