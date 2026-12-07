/* PhysicsLab labs 8-12: spring, Doppler, circular motion, decay, lens. Load AFTER data.js and BEFORE app.js */
(() => {
const arrow = (c, x1, y1, x2, y2, col) => { const a = Math.atan2(y2 - y1, x2 - x1);
  line(c, x1, y1, x2, y2, col, 3); line(c, x2, y2, x2 - 10 * Math.cos(a - .45), y2 - 10 * Math.sin(a - .45), col, 3); line(c, x2, y2, x2 - 10 * Math.cos(a + .45), y2 - 10 * Math.sin(a + .45), col, 3); };
const order = Array.from({length: 100}, (_, i) => i).sort(() => Math.random() - .5);

window.NEWSIMS = {
  spring: {
    params: [["k", "Spring stiffness", "N/m", 5, 100, 20, 1], ["m", "Mass", "kg", 0.5, 5, 2, 0.5], ["A", "Stretch (amplitude)", "m", 0.2, 1.2, 0.8, 0.1]],
    ask: "Predict the period (s)",
    calc: p => { const T = 2 * Math.PI * Math.sqrt(p.m / p.k); return {T, ans: T, vmax: p.A * Math.sqrt(p.k / p.m), E: 0.5 * p.k * p.A * p.A}; },
    out: [["Period", "T", "s"], ["Max speed", "vmax", "m/s"], ["Total energy", "E", "J"]],
    draw(c, p, t, r, ink) {
      const x = 330 + p.A * 110 * Math.cos(2 * Math.PI * t / r.T), x1 = x - 32;
      line(c, 30, 60, 30, 210, ink, 5); line(c, 30, 210, 630, 210, ink, 3); line(c, 330, 70, 330, 210, ink, 1);
      c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(30, 170);
      for (let i = 1; i <= 16; i++) c.lineTo(30 + (x1 - 30) * i / 16, 170 + (i % 2 ? -16 : 16));
      c.lineTo(x1, 170); c.stroke();
      c.fillStyle = K.blue; c.fillRect(x1, 140, 64, 62); txt(c, p.m + " kg", x1 + 10, 177, "#fff");
    }
  },
  doppler: {
    params: [["fs", "Source pitch", "Hz", 200, 800, 440, 10], ["vs", "Source speed", "m/s", 0, 200, 80, 5], ["dir", "Source moves (0 = toward you, 1 = away)", "", 0, 1, 0, 1]],
    ask: "Predict the frequency you hear (Hz)",
    calc: p => { const fo = p.fs * 340 / (340 + (p.dir ? p.vs : -p.vs)); return {fo, ans: fo, lam: 340 / p.fs}; },
    out: [["Source wavelength", "lam", "m"], ["Frequency you hear", "fo", "Hz"]],
    draw(c, p, t, r, ink) {
      const S = 0.6, tau = t % 3, sg = p.dir ? -1 : 1, x0 = p.dir ? 440 : 60;
      for (let te = 0; te <= tau; te += 0.25) {
        const rad = 340 * S * (tau - te); c.globalAlpha = Math.max(0, 0.7 - rad / 600); c.strokeStyle = K.blue; c.lineWidth = 2;
        c.beginPath(); c.arc(x0 + sg * p.vs * S * te, 130, rad, 0, 7); c.stroke();
      }
      c.globalAlpha = 1; dot(c, x0 + sg * p.vs * S * tau, 130, 9, K.red); dot(c, 610, 130, 8, K.yellow); txt(c, "you", 598, 160, ink);
    }
  },
  circular: {
    params: [["m", "Mass", "kg", 1, 10, 2, 1], ["v", "Speed", "m/s", 1, 15, 6, 1], ["R", "Radius", "m", 1, 10, 3, 1]],
    ask: "Predict the centripetal force (N)",
    calc: p => { const F = p.m * p.v * p.v / p.R; return {F, ans: F, w: p.v / p.R, T: 2 * Math.PI * p.R / p.v}; },
    out: [["Centripetal force", "F", "N"], ["Angular speed", "w", "rad/s"], ["Time per lap", "T", "s"]],
    draw(c, p, t, r, ink) {
      const R = 15 + p.R * 9, th = r.w * t * 0.25, bx = 320 + R * Math.cos(th), by = 130 + R * Math.sin(th), fl = 20 + 60 * r.F / (r.F + 50);
      c.strokeStyle = ink; c.globalAlpha = .3; c.lineWidth = 2; c.beginPath(); c.arc(320, 130, R, 0, 7); c.stroke(); c.globalAlpha = 1;
      dot(c, 320, 130, 4, ink); dot(c, bx, by, 8 + p.m, K.blue);
      arrow(c, bx, by, bx - 45 * Math.sin(th), by + 45 * Math.cos(th), K.yellow);
      arrow(c, bx, by, bx - fl * Math.cos(th), by - fl * Math.sin(th), K.red);
      txt(c, "yellow: velocity    red: pull toward the centre", 24, 252, ink);
    }
  },
  decay: {
    params: [["half", "Half-life", "s", 1, 10, 4, 1], ["t", "Time passed", "s", 0, 30, 8, 1]],
    ask: "Predict how many of the 100 atoms are left",
    calc: p => { const N = 100 * Math.pow(0.5, p.t / p.half); return {N, ans: N, n: p.t / p.half}; },
    out: [["Atoms left", "N", ""], ["Half-lives passed", "n", ""]],
    draw(c, p, t, r, ink) {
      const tau = r.shown ? Math.min(p.t, (t * 1.5) % (p.t + 3)) : 0;
      for (let i = 0; i < 100; i++) {
        const gone = -p.half * Math.log2(1 - (order[i] + .5) / 100) < tau;
        c.globalAlpha = gone ? .18 : 1; dot(c, 150 + (i % 10) * 36, 20 + Math.floor(i / 10) * 23, gone ? 6 : 8, gone ? ink : K.yellow);
      }
      c.globalAlpha = 1; txt(c, r.shown ? "time: " + tau.toFixed(1) + " s" : "Press Test it or Show answer to run the experiment", 150, 252, ink);
    }
  },
  lens: {
    params: [["u", "Object distance", "cm", 12, 60, 30, 1], ["f", "Focal length", "cm", 4, 8, 6, 0.5]],
    ask: "Predict the image distance (cm)",
    hide: ["mag"],
    calc: p => { const v = p.u * p.f / (p.u - p.f); return {v, ans: v, mag: v / p.u, kind: "Real, upside-down"}; },
    out: [["Image distance", "v", "cm"], ["Magnification", "mag", "×"], ["Image type", "kind", ""]],
    draw(c, p, t, r, ink) {
      const S = 5, ax = 130, lx = 320, ox = lx - S * p.u, ix = lx + S * r.v, iy = ax + 40 * r.mag, fy = 90, fx = lx - S * p.f;
      line(c, 10, ax, 630, ax, ink, 1); line(c, lx, 55, lx, 205, K.blue, 4);
      [lx - S * p.f, lx + S * p.f].forEach(x => { dot(c, x, ax, 4, K.yellow); txt(c, "F", x - 4, ax + 18, ink); });
      c.globalAlpha = .6; c.strokeStyle = ink; c.lineWidth = 2; c.beginPath();
      c.moveTo(ox, fy); c.lineTo(lx, fy); c.lineTo(ix, iy); c.moveTo(ox, fy); c.lineTo(ix, iy);
      c.moveTo(ox, fy); c.lineTo(lx, fy + 40 * (lx - ox) / (fx - ox)); c.lineTo(ix, iy); c.stroke(); c.globalAlpha = 1;
      arrow(c, ox, ax, ox, fy, K.red); arrow(c, ix, ax, ix, iy, K.yellow);
      txt(c, "object", ox - 18, ax + 38, ink); txt(c, "image", ix - 16, 20, ink);
    }
  }
};

DATA.topics.push(
  {id: "spring", title: "Spring & mass", formula: "T = 2π √(m ÷ k)     E = ½kA²", text: "A mass on a spring swings back and forth. A stiffer spring makes it faster and a heavier mass makes it slower. How far you pull it does not change the period."},
  {id: "doppler", title: "Doppler effect", formula: "f' = f × c ÷ (c − vₛ)  toward you     f' = f × c ÷ (c + vₛ)  away", text: "A moving source squeezes the waves in front of it and stretches them behind. So a siren sounds higher as it comes toward you and lower as it leaves."},
  {id: "circular", title: "Circular motion", formula: "F = mv² ÷ r     ω = v ÷ r", text: "To go in a circle, something must keep pulling the object toward the centre. Going faster or turning tighter needs a bigger pull."},
  {id: "decay", title: "Radioactive decay", formula: "N = N₀ × (½)^(t ÷ T½)", text: "Each atom decays at a random moment, but half of any big sample is gone after one half-life. Then half of what is left goes in the next one: 100, 50, 25, 12.5…"},
  {id: "lens", title: "Thin lens", formula: "1/f = 1/u + 1/v     m = v ÷ u", text: "A convex lens bends light to a focus. An object further away than the focal length makes a real, upside-down image on the other side of the lens."}
);
DATA.quiz.push(
  {t: "spring", q: "A 2 kg mass hangs on a spring with k = 8 N/m. What is its period?", o: ["1.57 s", "3.14 s", "6.28 s", "0.5 s"], a: 1, e: "T = 2π√(m/k) = 2π√(2/8) = 2π × 0.5 ≈ 3.14 s."},
  {t: "doppler", q: "An ambulance approaches at 34 m/s sounding 400 Hz. Sound travels at 340 m/s. What frequency do you hear?", o: ["360 Hz", "400 Hz", "444 Hz", "489 Hz"], a: 2, e: "f' = 400 × 340 ÷ (340 − 34) ≈ 444 Hz. Approaching raises the pitch."},
  {t: "circular", q: "A 2 kg ball moves at 4 m/s in a circle of radius 2 m. What is the centripetal force?", o: ["8 N", "16 N", "32 N", "4 N"], a: 1, e: "F = mv² ÷ r = 2 × 16 ÷ 2 = 16 N."},
  {t: "decay", q: "A sample has a half-life of 6 s. What fraction is left after 18 s?", o: ["1/2", "1/4", "1/8", "1/6"], a: 2, e: "18 s is three half-lives: ½ × ½ × ½ = 1/8."},
  {t: "lens", q: "An object is 24 cm from a convex lens with focal length 8 cm. How far is the image?", o: ["8 cm", "12 cm", "16 cm", "24 cm"], a: 1, e: "1/v = 1/8 − 1/24 = 2/24, so v = 12 cm."}
);
})();
