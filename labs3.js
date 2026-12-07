/* PhysicsLab labs 13-18: orbits & escape speed, magnetic force, double slit, gas laws, buoyancy, time dilation.
   Load AFTER labs2.js and BEFORE app.js */
(() => {
const arrow = (c, x1, y1, x2, y2, col) => { const a = Math.atan2(y2 - y1, x2 - x1);
  line(c, x1, y1, x2, y2, col, 3); line(c, x2, y2, x2 - 10 * Math.cos(a - .45), y2 - 10 * Math.sin(a - .45), col, 3); line(c, x2, y2, x2 - 10 * Math.cos(a + .45), y2 - 10 * Math.sin(a + .45), col, 3); };
const BODIES = [{n: "Earth", GM: 398600, R: 6371, c: "#2f7fff"}, {n: "Moon", GM: 4902.8, R: 1737, c: "#b8b8b8"}, {n: "Mars", GM: 42828, R: 3390, c: "#d2552d"}, {n: "Jupiter", GM: 126687000, R: 69911, c: "#d9a066"}];
const rgb = nm => { let r = 0, g = 0, b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1; return [r * 255, g * 255, b * 255]; };
const colourName = nm => nm < 450 ? "Violet" : nm < 495 ? "Blue" : nm < 570 ? "Green" : nm < 590 ? "Yellow" : nm < 620 ? "Orange" : "Red";

Object.assign(window.NEWSIMS = window.NEWSIMS || {}, {
  orbit: {
    params: [["b", "Planet (0 Earth, 1 Moon, 2 Mars, 3 Jupiter)", "", 0, 3, 0, 1], ["k", "Height above the surface (planet radii)", "", 0.1, 6, 1, 0.1]],
    ask: "Predict the orbital speed (km/s)", hide: ["vesc"],
    hint: "Take the square root of GM divided by the orbit radius (both are in the tiles).",
    calc: p => { const B = BODIES[p.b], r = B.R * (1 + p.k), v = Math.sqrt(B.GM / r);
      return {v, ans: v, vesc: Math.SQRT2 * v, T: 2 * Math.PI * Math.sqrt(r * r * r / B.GM) / 60, GM: B.GM, r, name: B.n}; },
    out: [["Planet", "name", ""], ["GM of the planet", "GM", "km³/s²"], ["Orbit radius", "r", "km"], ["Orbital speed", "v", "km/s"], ["Escape speed here", "vesc", "km/s"], ["Time for one orbit", "T", "min"]],
    draw(c, p, t, r, ink) {
      const B = BODIES[p.b], Rp = Math.min(40, 119 / (1 + p.k)), cx = 230, cy = 130, orb = Rp * (1 + p.k), a = t * Math.max(0.1, Math.min(6, 1.6 * (r.v / r.r) / 1.0759e-3));
      c.strokeStyle = ink; c.globalAlpha = 0.25; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, orb, 0, 7); c.stroke(); c.globalAlpha = 1;
      dot(c, cx, cy, Rp, B.c);
      const sx = cx + orb * Math.cos(a), sy = cy + orb * Math.sin(a), tx = -Math.sin(a), ty = Math.cos(a);
      c.globalAlpha = 0.65; arrow(c, sx, sy, sx + tx * 54, sy + ty * 54, K.red); c.globalAlpha = 1;
      arrow(c, sx, sy, sx + tx * 38, sy + ty * 38, K.yellow); dot(c, sx, sy, 5, K.yellow);
      txt(c, "yellow: orbital speed", 400, 40, ink); txt(c, "red: escape speed (×1.41)", 400, 62, ink);
    }
  },
  magnet: {
    params: [["m", "Ion mass", "u", 1, 20, 10, 1], ["q", "Ion charge", "e", 1, 3, 1, 1], ["v", "Speed", "km/s", 100, 800, 500, 50], ["B", "Magnetic field", "T", 0.2, 2, 1, 0.1]],
    ask: "Predict the radius of the circle (mm)",
    hint: "Convert first: mass × 1.66×10⁻²⁷ kg, charge × 1.6×10⁻¹⁹ C, speed × 1000 m/s. Then r = mv ÷ (qB) and change metres to mm.",
    calc: p => { const m = p.m * 1.66e-27, q = p.q * 1.6e-19, v = p.v * 1e3, R = m * v / (q * p.B) * 1e3;
      return {R, ans: R, T: 2 * Math.PI * m / (q * p.B) * 1e6, F: q * v * p.B * 1e12}; },
    out: [["Radius of the circle", "R", "mm"], ["Time for one half-turn", "T", "μs"], ["Magnetic force on the ion", "F", "pN"]],
    draw(c, p, t, r, ink) {
      const Rp = 18 + 78 * (Math.log10(Math.max(r.R, 0.1)) + 1) / 4, cx = 150, cy = 200 - Rp, top = 200 - 2 * Rp, sp = 120;
      c.globalAlpha = 0.28; for (let gx = cx + 30; gx < 630; gx += 55) for (let gy = 24; gy < 250; gy += 50) txt(c, "×", gx, gy, ink);
      c.globalAlpha = 1; line(c, cx, 6, cx, 254, ink, 1);
      c.globalAlpha = 0.35; line(c, 20, 200, cx, 200, ink, 2); line(c, cx, top, 20, top, ink, 2);
      c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, Rp, -Math.PI / 2, Math.PI / 2); c.stroke(); c.globalAlpha = 1;
      const tIn = (cx - 20) / sp, tArc = Math.PI * Rp / sp, cyc = 2 * tIn + tArc + 0.6, tt = t % cyc; let x = null, y, vx, vy;
      if (tt < tIn) { x = 20 + sp * tt; y = 200; vx = 1; vy = 0; }
      else if (tt < tIn + tArc) { const f = (tt - tIn) * sp / Rp; x = cx + Rp * Math.sin(f); y = cy + Rp * Math.cos(f); vx = Math.cos(f); vy = -Math.sin(f); }
      else if (tt < cyc - 0.6) { x = cx - sp * (tt - tIn - tArc); y = top; vx = -1; vy = 0; }
      if (x !== null) { dot(c, x, y, 6, K.red); arrow(c, x, y, x + vx * 30, y + vy * 30, K.blue);
        if (tt >= tIn && tt < tIn + tArc) arrow(c, x, y, x + (cx - x) / Rp * 34, y + (cy - y) / Rp * 34, K.yellow); }
      txt(c, "× = field pointing into the page", 170, 252, ink); txt(c, "blue: velocity   yellow: magnetic force", 330, 24 + 0, ink);
    }
  },
  slits: {
    params: [["lam", "Wavelength", "nm", 400, 700, 600, 10], ["d", "Slit separation", "mm", 0.1, 0.6, 0.2, 0.05], ["L", "Distance to the screen", "m", 0.5, 3, 2, 0.1]],
    ask: "Predict the spacing between bright fringes (mm)",
    hint: "Convert units: nm × 10⁻⁹ and mm × 10⁻³. Then Δy = λL ÷ d, and give the answer in mm.",
    calc: p => { const dy = p.lam * p.L / p.d / 1000; return {dy, ans: dy, col: colourName(p.lam), f: 299792458 / (p.lam * 1e-9) / 1e12}; },
    out: [["Colour of the light", "col", ""], ["Frequency of the light", "f", "THz"], ["Spacing between bright fringes", "dy", "mm"]],
    draw(c, p, t, r, ink) {
      const col = rgb(p.lam), sx = 130, scx = 520, yc = 130, gap = 10 + p.d * 40, y1 = yc - gap, y2 = yc + gap;
      c.fillStyle = ink; c.globalAlpha = 0.8; c.fillRect(sx - 4, 10, 8, y1 - 3 - 10); c.fillRect(sx - 4, y1 + 3, 8, y2 - y1 - 6); c.fillRect(sx - 4, y2 + 3, 8, 250 - y2 - 3);
      for (const ys of [y1, y2]) for (let k = 0; k < 6; k++) { const rad = (t * 50 + k * 35) % 210; c.globalAlpha = 0.4 * (1 - rad / 210); c.strokeStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; c.lineWidth = 2; c.beginPath(); c.arc(sx, ys, rad, -Math.PI / 2, Math.PI / 2); c.stroke(); }
      c.globalAlpha = 1;
      for (let y = 10; y <= 250; y++) { const ym = (y - yc) / 10 * 1e-3, I = Math.pow(Math.cos(Math.PI * p.d * 1e-3 * ym / (p.lam * 1e-9 * p.L)), 2);
        c.fillStyle = `rgb(${col[0] * I | 0},${col[1] * I | 0},${col[2] * I | 0})`; c.fillRect(scx, y, 36, 1); }
      c.strokeStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`; c.lineWidth = 1.5; c.beginPath();
      for (let y = 10; y <= 250; y += 2) { const ym = (y - yc) / 10 * 1e-3, I = Math.pow(Math.cos(Math.PI * p.d * 1e-3 * ym / (p.lam * 1e-9 * p.L)), 2); y === 10 ? c.moveTo(572 + 50 * I, y) : c.lineTo(572 + 50 * I, y); } c.stroke();
      txt(c, "slits", sx - 16, 262 - 4, ink); txt(c, "screen", scx - 4, 8 + 4, ink); txt(c, "brightness", 572, 8 + 4, ink);
    }
  },
  gas: {
    params: [["T", "Temperature", "K", 100, 600, 300, 10], ["V", "Volume", "L", 5, 50, 25, 1], ["n", "Amount of gas", "mol", 0.5, 3, 1, 0.5]],
    ask: "Predict the pressure (kPa)",
    hint: "Volume is in litres, so n × 8.314 × T ÷ V comes out directly in kPa.",
    calc: p => { const P = p.n * 8.314 * p.T / p.V; return {P, ans: P, vrms: Math.sqrt(3 * 8.314 * p.T / 0.028), E: 1.5 * 1.381e-23 * p.T * 1e21, N: p.n * 6.022}; },
    out: [["Pressure", "P", "kPa"], ["Typical molecule speed (nitrogen)", "vrms", "m/s"], ["Energy per molecule", "E", "zJ"], ["Number of molecules (×10²³)", "N", ""]],
    draw(c, p, t, r, ink) {
      const x0 = 70, y0 = 40, H = 170, W = 20 + p.V * 6, hot = Math.min(1, (p.T - 100) / 500), sp = 90 * Math.sqrt(p.T / 300);
      const s = this.st || (this.st = {last: t, ps: Array.from({length: Math.round(24 * p.n)}, () => { const a = Math.random() * 6.3; return {x: 4 + Math.random() * (W - 8), y: 4 + Math.random() * (H - 8), vx: sp * Math.cos(a), vy: sp * Math.sin(a)}; })}), dt = Math.min(0.03, t - s.last); s.last = t;
      c.fillStyle = `rgba(${60 + 195 * hot | 0},100,${255 - 195 * hot | 0},0.14)`; c.fillRect(x0, y0, W, H);
      s.ps.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 3 || q.x > W - 3) { q.vx = -q.vx; q.x = Math.max(3, Math.min(W - 3, q.x)); } if (q.y < 3 || q.y > H - 3) { q.vy = -q.vy; q.y = Math.max(3, Math.min(H - 3, q.y)); }
        dot(c, x0 + q.x, y0 + q.y, 3, `rgb(${90 + 165 * hot | 0},${120 - 40 * hot | 0},${255 - 200 * hot | 0})`); });
      line(c, x0, y0, x0, y0 + H, ink, 3); line(c, x0, y0, x0 + W, y0, ink, 3); line(c, x0, y0 + H, x0 + W, y0 + H, ink, 3);
      c.fillStyle = K.slope; c.fillRect(x0 + W, y0, 10, H); line(c, x0 + W + 10, y0 + H / 2, 560, y0 + H / 2, ink, 4);
      c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(590, y0, 14, H); c.fillStyle = `rgb(${90 + 165 * hot | 0},90,${255 - 200 * hot | 0})`; c.fillRect(592, y0 + H - H * (p.T / 600), 10, H * (p.T / 600));
      txt(c, p.V + " L", x0 + W / 2 - 14, y0 + H + 24, ink); txt(c, p.T + " K", 584, y0 + H + 24, ink); txt(c, "piston", x0 + W - 8, y0 - 8, ink);
    }
  },
  buoy: {
    params: [["ro", "Block density", "kg/m³", 200, 3000, 600, 100], ["rf", "Liquid density", "kg/m³", 700, 1300, 1000, 50], ["V", "Block volume", "L", 1, 20, 5, 1]],
    ask: "Predict the buoyant force on the block (N)", hide: ["W", "net"],
    hint: "If the block floats, the buoyant force equals its weight. If it sinks, the liquid pushes with ρ_liquid × g × the whole volume (divide litres by 1000 to get m³).",
    calc: p => { const f = Math.min(1, p.ro / p.rf), W = p.ro * p.V / 1000 * g, Fb = p.rf * f * p.V / 1000 * g;
      return {f, W, Fb, ans: Fb, net: W - Fb, frac: f * 100, state: p.ro < p.rf ? "Floats" : p.ro > p.rf ? "Sinks" : "Hangs in the liquid"}; },
    out: [["Floats or sinks?", "state", ""], ["Part under the surface", "frac", "%"], ["Buoyant force", "Fb", "N"], ["Weight of the block", "W", "N"], ["Net force on the block (down is +)", "net", "N"]],
    draw(c, p, t, r, ink) {
      const s = this.st || (this.st = {t0: t}), tau = t - s.t0, ys = 110, side = 26 + 14 * Math.cbrt(p.V), x = 290 - side / 2, bottom = 238;
      let top; const eq = r.f < 1 ? ys - side * (1 - r.f) : null;
      if (r.f < 1) top = eq - 18 * Math.exp(-1.8 * tau) * Math.cos(7 * tau); else if (p.ro > p.rf) top = (ys - side * 0.5) + (bottom - side - (ys - side * 0.5)) * (1 - Math.exp(-2.2 * tau)); else top = ys + 30 - 18 * Math.exp(-1.8 * tau) * Math.cos(7 * tau);
      c.fillStyle = "rgba(60,140,255,0.22)"; c.fillRect(100, ys, 440, bottom - ys); c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(100, 50); c.lineTo(100, bottom); c.lineTo(540, bottom); c.lineTo(540, 50); c.stroke();
      c.strokeStyle = "rgba(90,170,255,0.9)"; c.lineWidth = 2; c.beginPath(); for (let xx = 100; xx <= 540; xx += 8) { const yy = ys + 2.5 * Math.sin(xx * 0.05 + t * 2); xx === 100 ? c.moveTo(xx, yy) : c.lineTo(xx, yy); } c.stroke();
      c.fillStyle = "#a0693a"; c.fillRect(x, top, side, side);
      const mid = top + side / 2, la = F => 10 + 44 * F / (F + 80);
      arrow(c, 290, mid, 290, mid + la(r.W), K.red); arrow(c, 290 + 22, mid, 290 + 22, mid - la(r.Fb), K.yellow);
      txt(c, "red: weight (down)", 400, 36, ink); txt(c, "yellow: buoyant force (up)", 400, 56, ink);
    }
  },
  relativity: {
    params: [["v", "Speed of the spaceship", "% of light speed", 10, 99, 80, 1], ["tau", "Time on the ship's clock", "years", 1, 10, 3, 1]],
    ask: "Predict how many years pass on Earth", hide: ["len", "ly"],
    hint: "Find γ = 1 ÷ √(1 − (v/c)²) using the speed as a fraction of c (80% = 0.8), then multiply by the ship's time.",
    calc: p => { const b = p.v / 100, gam = 1 / Math.sqrt(1 - b * b), earth = gam * p.tau; return {gam, ans: earth, earth, len: 100 / gam, kms: b * 299792.458, ly: b * earth}; },
    out: [["Speed", "kms", "km/s"], ["Years on Earth", "earth", "years"], ["Ship looks this long", "len", "% of normal"], ["Distance covered (Earth's view)", "ly", "light-years"]],
    draw(c, p, t, r, ink) {
      const clock = (cx, rate, name, col) => { c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.arc(cx, 120, 62, 0, 7); c.stroke();
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, cx + 54 * Math.cos(a), 120 + 54 * Math.sin(a), cx + 62 * Math.cos(a), 120 + 62 * Math.sin(a), ink, 2); }
        const a = -Math.PI / 2 + t * rate * Math.PI / 3; line(c, cx, 120, cx + 50 * Math.cos(a), 120 + 50 * Math.sin(a), col, 4); dot(c, cx, 120, 4, col); txt(c, name, cx - 36, 206, ink); };
      clock(110, r.gam, "Earth clock", K.blue); clock(530, 1, "Ship clock", K.yellow);
      const b = p.v / 100, L = 90 / r.gam + 14, sx = 320;
      for (let i = 0; i < 5; i++) { const x = sx - L / 2 - 14 - ((t * 150 * b + i * 37) % 120); line(c, x, 100 + i * 10, x - 20 * b - 4, 100 + i * 10, ink, 1.5); }
      c.fillStyle = K.red; c.fillRect(sx - L / 2, 106, L, 28); c.beginPath(); c.moveTo(sx + L / 2, 106); c.lineTo(sx + L / 2 + 16, 120); c.lineTo(sx + L / 2, 134); c.fill();
      txt(c, "ship (squashed by speed)", sx - 66, 160, ink);
    }
  }
});

DATA.topics.push(
  {id: "orbit", title: "Orbits & escape speed", formula: "v = √(GM ÷ r)     v_escape = √2 × v     T = 2π √(r³ ÷ GM)", text: "A satellite stays up because it is always falling toward the planet while moving sideways fast enough to keep missing it. The closer it orbits, the faster it must go. Go √2 times faster and it escapes for ever."},
  {id: "magnet", title: "Magnetic force", formula: "F = qvB     r = mv ÷ (qB)     T = 2πm ÷ (qB)", text: "A magnetic field pushes a moving charge sideways, so it travels in a circle. A faster ion makes a bigger circle, a stronger field a smaller one. Use e = 1.6×10⁻¹⁹ C and 1 u = 1.66×10⁻²⁷ kg."},
  {id: "slits", title: "Double slit", formula: "Δy = λL ÷ d", text: "Light passing through two narrow slits spreads out and overlaps itself. Where the waves meet in step you get bright fringes, out of step dark ones. Longer wavelengths or a farther screen spread the fringes out; a wider slit gap squeezes them."},
  {id: "gas", title: "Gas laws", formula: "PV = nRT     R = 8.314 J/(mol·K)", text: "Gas pressure comes from molecules hitting the walls. Heat the gas and they move faster, so pressure rises. Squeeze it into a smaller volume and they hit the walls more often. With V in litres, pressure comes out in kPa."},
  {id: "buoy", title: "Buoyancy", formula: "F_b = ρ_liquid × g × V_under     weight = ρ_block × V × g", text: "A liquid pushes up on an object with a force equal to the weight of the liquid it pushes aside (Archimedes). A block less dense than the liquid floats, and the buoyant force just balances its weight."},
  {id: "relativity", title: "Time dilation", formula: "Δt = γ × Δτ     γ = 1 ÷ √(1 − v²/c²)", text: "Moving clocks run slow. The faster the spaceship, the bigger the gap between the ship's clock and Earth's. At 60% of light speed, every 4 years on the ship are 5 years on Earth."}
);
DATA.quiz.push(
  {t: "orbit", q: "A satellite orbits at a distance of 7000 km from a planet's centre. The planet has GM = 400 000 km³/s². What is its orbital speed?", o: ["5.7 km/s", "7.6 km/s", "11.2 km/s", "8.0 km/s"], a: 1, e: "v = √(GM ÷ r) = √(400 000 ÷ 7000) = √57.1 ≈ 7.6 km/s."},
  {t: "orbit", q: "A satellite is in a circular orbit. How much faster must it go to escape the planet altogether?", o: ["2 times", "1.41 times (√2)", "1.5 times", "10 times"], a: 1, e: "Escape speed = √2 × orbital speed at the same distance."},
  {t: "magnet", q: "An ion with charge 1e and mass 10 u enters a 1 T field at 5×10⁵ m/s. What is the radius of its circle?", o: ["26 mm", "52 mm", "104 mm", "5.2 mm"], a: 1, e: "r = mv ÷ (qB) = (10 × 1.66×10⁻²⁷ × 5×10⁵) ÷ (1.6×10⁻¹⁹ × 1) ≈ 0.052 m = 52 mm."},
  {t: "slits", q: "Light of wavelength 500 nm goes through two slits 0.25 mm apart onto a screen 2 m away. What is the spacing of the bright fringes?", o: ["2 mm", "4 mm", "8 mm", "0.4 mm"], a: 1, e: "Δy = λL ÷ d = (500×10⁻⁹ × 2) ÷ (0.25×10⁻³) = 4×10⁻³ m = 4 mm."},
  {t: "gas", q: "1 mol of an ideal gas at 300 K fills 25 L. About what is its pressure? (R = 8.31 J/(mol·K))", o: ["25 kPa", "100 kPa", "200 kPa", "400 kPa"], a: 1, e: "P = nRT ÷ V = 1 × 8.31 × 300 ÷ 25 ≈ 100 kPa."},
  {t: "gas", q: "A sealed rigid container of gas is heated until its temperature (in kelvin) doubles. What happens to the pressure?", o: ["It halves", "It stays the same", "It doubles", "It quadruples"], a: 2, e: "At constant volume, P ∝ T, so doubling T doubles P."},
  {t: "buoy", q: "A 0.01 m³ block of density 500 kg/m³ floats in water (1000 kg/m³). What is the buoyant force on it? (g = 9.8 m/s²)", o: ["98 N", "49 N", "25 N", "4.9 N"], a: 1, e: "It floats, so the buoyant force equals its weight: 500 × 0.01 × 9.8 = 49 N."},
  {t: "relativity", q: "A spaceship travels at 0.8c. The ship's clock shows 3 years pass. How many years pass on Earth?", o: ["3 years", "4 years", "5 years", "1.8 years"], a: 2, e: "γ = 1 ÷ √(1 − 0.64) = 1.67, so Earth time = 1.67 × 3 = 5 years."}
);
})();