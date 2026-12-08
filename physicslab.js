(function () {
  const topics = [
    ["Kinematics", "Mechanics", "Position, velocity and acceleration for motion along a line.", "v = u + at", "velocity speed acceleration displacement"],
    ["Projectile motion", "Mechanics", "Motion under gravity, with or without air drag. See the hero simulation above.", "R = v²sin2θ / g", "range angle trajectory launch"],
    ["Newton’s laws", "Mechanics", "Force, mass and acceleration, plus action and reaction.", "F = ma", "force inertia mass"],
    ["Friction", "Mechanics", "The resistive force between surfaces in contact.", "f = μN", "surface grip slide"],
    ["Circular motion", "Mechanics", "Why objects moving in circles need a centripetal force.", "a = v² / r", "centripetal orbit rotation"],
    ["Work and energy", "Energy", "Energy transferred by a force, and how kinetic and potential energy trade off.", "KE = ½mv²", "joule power kinetic potential"],
    ["Momentum and collisions", "Mechanics", "Momentum is conserved when no outside force acts.", "p = mv", "impulse elastic crash"],
    ["Gravitation", "Gravity", "Every mass attracts every other mass.", "F = Gm₁m₂ / r²", "newton planet orbit weight"],
    ["Simple harmonic motion", "Waves", "Springs and pendulums swing back and forth at a steady rhythm.", "T = 2π√(m/k)", "spring pendulum oscillation"],
    ["Waves and sound", "Waves", "Wavelength, frequency and speed of a wave.", "v = fλ", "frequency pitch echo"],
    ["Light and optics", "Optics", "Reflection, refraction and lenses.", "n₁sinθ₁ = n₂sinθ₂", "mirror lens snell refraction"],
    ["Ohm’s law", "Electricity", "How voltage, current and resistance relate.", "V = IR", "current voltage resistor"],
    ["Electric circuits", "Electricity", "Series and parallel networks of components.", "R = R₁ + R₂", "battery bulb series parallel"],
    ["Electrostatics", "Electricity", "Forces between electric charges.", "F = kq₁q₂ / r²", "coulomb charge field"],
    ["Magnetism", "Electricity", "Magnetic fields and the force on moving charges.", "F = qvB", "magnet field induction"],
    ["Heat and thermodynamics", "Heat", "Temperature, heat transfer and the laws of energy flow.", "Q = mcΔT", "temperature entropy specific heat"],
    ["Fluids and pressure", "Matter", "Pressure, buoyancy and flow in liquids and gases.", "P = ρgh", "buoyancy archimedes density"],
    ["Relativity", "Modern", "Space and time change at speeds near light.", "E = mc²", "einstein time dilation speed of light"],
    ["Quantum basics", "Modern", "Light and matter come in discrete packets.", "E = hf", "photon planck wave particle"]
  ];
  const worlds = {
    earth: {g: 9.81, rho: 1.225},
    moon: {g: 1.62, rho: 0},
    mars: {g: 3.71, rho: 0.020},
    titan: {g: 1.35, rho: 5.3}
  };
  let panel, canvas, ctx, params, drag, vacuum, time = 0, playing = true, multiplier = 1, last = 0, frame = 0, category = "All";
  const categories = ["All", ...new Set(topics.map(topic => topic[1]))];
  const find = name => panel.querySelector(`[data-pe="${name}"]`);

  function simulate(p, useDrag) {
    const angle = p.angle * Math.PI / 180;
    const area = Math.PI * (p.diameter / 200) ** 2;
    const k = useDrag ? 0.5 * p.rho * p.cd * area / p.mass : 0;
    const force = state => {
      const speed = Math.hypot(state[2], state[3]);
      return [state[2], state[3], -k * speed * state[2], -p.g - k * speed * state[3]];
    };
    const addScaled = (state, derivative, scale) => state.map((value, i) => value + derivative[i] * scale);
    let state = [0, p.height, p.speed * Math.cos(angle), p.speed * Math.sin(angle)];
    let t = 0, dt = 0.01, maxHeight = state[1];
    const points = [[0, state[0], state[1], state[2], state[3]]];
    while (t < 900) {
      const k1 = force(state), k2 = force(addScaled(state, k1, dt / 2));
      const k3 = force(addScaled(state, k2, dt / 2)), k4 = force(addScaled(state, k3, dt));
      const next = state.map((value, i) => value + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      t += dt;
      if (next[1] < 0) {
        const ratio = state[1] / (state[1] - next[1]);
        const end = state.map((value, i) => value + (next[i] - value) * ratio);
        points.push([t - dt + dt * ratio, end[0], 0, end[2], end[3]]);
        break;
      }
      state = next;
      maxHeight = Math.max(maxHeight, state[1]);
      points.push([t, state[0], state[1], state[2], state[3]]);
    }
    const end = points[points.length - 1];
    return {points, range: end[1], time: end[0], maxHeight, impactSpeed: Math.hypot(end[3], end[4])};
  }

  function readControls() {
    const world = worlds[find("world").value];
    params = {
      g: world.g, rho: world.rho, speed: +find("speed").value, angle: +find("angle").value,
      height: +find("height").value, mass: +find("mass").value, diameter: +find("diameter").value,
      cd: +find("cd").value
    };
    find("speed-value").textContent = params.speed + " m/s";
    find("angle-value").textContent = params.angle + "°";
    find("height-value").textContent = params.height + " m";
    find("mass-value").textContent = params.mass + " kg";
    find("diameter-value").textContent = params.diameter + " cm";
    find("cd-value").textContent = params.cd;
    drag = simulate(params, true);
    vacuum = simulate(params, false);
    const format = value => value >= 1000 ? (value / 1000).toFixed(2) + " km" : value.toFixed(1) + " m";
    find("range").textContent = format(drag.range);
    find("max-height").textContent = format(drag.maxHeight);
    find("impact-speed").textContent = drag.impactSpeed.toFixed(1) + " m/s";
    find("range-lost").textContent = vacuum.range > 0 ? Math.max(0, (1 - drag.range / vacuum.range) * 100).toFixed(1) + " %" : "–";
    time = 0;
  }

  function sizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function pointAt(simulation, t) {
    const points = simulation.points;
    if (t >= simulation.time) return points[points.length - 1];
    return points[Math.min(points.length - 1, Math.floor(t / 0.01))];
  }

  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight, pad = 36;
    ctx.clearRect(0, 0, width, height);
    const xMax = Math.max(drag.range, vacuum.range, 10) * 1.08;
    const yMax = Math.max(vacuum.maxHeight, drag.maxHeight, 5) * 1.25;
    const scale = Math.min((width - pad * 2) / xMax, (height - pad * 1.6) / yMax);
    const ground = height - pad * 0.8;
    const x = value => pad + value * scale, y = value => ground - value * scale;
    ctx.font = "11px system-ui";
    ctx.fillStyle = "#8a95b3";
    ctx.strokeStyle = "rgba(138,149,179,.2)";
    const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(value => value * scale > 60) || 10000;
    for (let value = 0; value <= xMax; value += step) {
      ctx.beginPath(); ctx.moveTo(x(value), ground); ctx.lineTo(x(value), 12); ctx.stroke();
      ctx.fillText(value >= 1000 ? value / 1000 + "km" : value + "m", x(value) + 3, ground + 14);
    }
    ctx.fillStyle = "#1e2c52";
    ctx.fillRect(0, ground, width, height - ground);
    const trail = (simulation, color) => {
      ctx.beginPath();
      for (const point of simulation.points) {
        if (point[0] > Math.min(time, simulation.time)) break;
        ctx.lineTo(x(point[1]), y(point[2]));
      }
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
    };
    trail(vacuum, "#35c2ff"); trail(drag, "#ff4fa0");
    const ball = (simulation, color) => {
      const point = pointAt(simulation, time);
      ctx.beginPath(); ctx.arc(x(point[1]), y(point[2]), 6, 0, 7);
      ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
      return point;
    };
    ball(vacuum, "#35c2ff");
    const point = ball(drag, "#ff4fa0");
    if (time < drag.time) {
      ctx.strokeStyle = "#3de3a8"; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(x(point[1]), y(point[2]));
      ctx.lineTo(x(point[1]) + point[3] * 0.5, y(point[2]) - point[4] * 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = "#e8ecf8";
    ctx.fillText("Speed " + Math.hypot(point[3], point[4]).toFixed(1) + " m/s", 12, 18);
    find("time").textContent = Math.min(time, drag.time).toFixed(2) + " s";
  }

  function animate(timestamp) {
    const delta = Math.min(0.05, (timestamp - last) / 1000);
    last = timestamp;
    if (playing) {
      const total = Math.max(drag.time, vacuum.time);
      time += delta * multiplier * Math.max(1, total / 6);
      if (time > total + 1.2) time = 0;
    }
    draw();
    frame = requestAnimationFrame(animate);
  }

  function markMatch(element, text, query) {
    const index = text.toLowerCase().indexOf(query);
    if (index < 0 || !query) {
      element.textContent = text;
      return;
    }
    element.append(document.createTextNode(text.slice(0, index)));
    const mark = document.createElement("mark");
    mark.textContent = text.slice(index, index + query.length);
    element.append(mark, document.createTextNode(text.slice(index + query.length)));
  }

  function renderTopics() {
    const query = document.getElementById("home-topic-search").value.trim().toLowerCase();
    const list = topics.filter(topic => (category === "All" || topic[1] === category) && (!query || topic.join(" ").toLowerCase().includes(query)));
    const grid = find("topics");
    grid.replaceChildren();
    list.forEach(topic => {
      const card = document.createElement("article");
      card.className = "pe-card pe-topic";
      const tag = document.createElement("div"); tag.className = "pe-tag"; tag.textContent = topic[1];
      const title = document.createElement("h3"); markMatch(title, topic[0], query);
      const description = document.createElement("p"); description.textContent = topic[2];
      const formula = document.createElement("code"); formula.textContent = topic[3];
      card.append(tag, title, description, formula);
      if (topic[0] === "Projectile motion") {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "pe-btn";
        button.textContent = "Open projectile lab";
        button.addEventListener("click", () => window.show("projectile"));
        card.append(button);
      }
      grid.append(card);
    });
    find("none").style.display = list.length ? "none" : "block";
    const chips = find("chips");
    chips.replaceChildren();
    categories.forEach(name => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pe-btn pe-chip" + (name === category ? " pe-chip-on" : "");
      button.textContent = name;
      button.setAttribute("aria-pressed", String(name === category));
      button.addEventListener("click", () => { category = name; renderTopics(); });
      chips.append(button);
    });
  }

  function onKeydown(event) {
    const active = document.activeElement;
    const search = document.querySelector(".wrap.explorer-active") && panel ? find("query") : document.getElementById("home-topic-search");
    const editingText = active.matches("input, textarea, select") || active.isContentEditable;
    if (event.key === "/" && !event.defaultPrevented && search && active !== search && !editingText) {
      event.preventDefault();
      search.focus();
    }
  }

  function openTopics(query) {
    const landingInput = document.getElementById("home-topic-search");
    landingInput.value = query;
    updateLandingSearch();
    window.show("topics");
  }

  function updateTopicSearch(input, results) {
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();
    if (!query) {
      results.hidden = true;
      input.setAttribute("aria-expanded", "false");
      return;
    }
    const matches = topics.filter(topic => topic.join(" ").toLowerCase().includes(query));
    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "home-search-empty";
      empty.textContent = "No topics match. Press Enter to open the Topics page.";
      results.append(empty);
    } else {
      matches.slice(0, 7).forEach(topic => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "home-search-result";
        const title = document.createElement("span");
        title.textContent = topic[0];
        const tag = document.createElement("small");
        tag.textContent = topic[1];
        button.append(title, tag);
        button.addEventListener("click", () => openTopics(topic[0]));
        results.append(button);
      });
      if (matches.length > 7) {
        const more = document.createElement("div");
        more.className = "home-search-empty";
        more.textContent = matches.length - 7 + " more matches — press Enter to view all topics";
        results.append(more);
      }
    }
    results.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function updateLandingSearch() {
    updateTopicSearch(document.getElementById("home-topic-search"), document.getElementById("home-search-results"));
    if (panel && panel.id === "physics-topics") renderTopics();
  }

  window.unmountPhysicsPage = function () {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    panel = null;
    canvas = null;
    ctx = null;
    window.removeEventListener("resize", sizeCanvas);
  };

  window.renderPhysicsExplorer = function () {
    panel = document.createElement("section");
    panel.id = "physics-explorer";
    panel.innerHTML = `
      <div class="pe-search">
        <input data-pe="query" type="search" placeholder="Search physics topics, formulas, or keywords…" autocomplete="off" aria-label="Search physics topics" aria-controls="explorer-search-results" aria-expanded="false">
        <div id="explorer-search-results" class="pe-search-results" data-pe="search-results" aria-live="polite" hidden></div>
      </div>
      <h2 class="pe-heading">Projectile explorer</h2>
      <p>Compare a projectile flying through real air with the ideal textbook path.</p>
      <section class="pe-hero" data-pe="hero">
        <div class="pe-card">
          <canvas class="pe-canvas" data-pe="canvas" aria-label="Projectile motion simulation"></canvas>
          <div class="pe-legend"><i style="background:#ff4fa0"></i>With air drag<i style="background:#35c2ff"></i>Ideal vacuum</div>
          <div class="pe-stats">
            <div class="pe-stat"><small>Time</small><b data-pe="time">0 s</b></div>
            <div class="pe-stat"><small>Range (drag)</small><b data-pe="range">–</b></div>
            <div class="pe-stat"><small>Max height</small><b data-pe="max-height">–</b></div>
            <div class="pe-stat"><small>Impact speed</small><b data-pe="impact-speed">–</b></div>
            <div class="pe-stat"><small>Range lost to drag</small><b data-pe="range-lost">–</b></div>
          </div>
        </div>
        <div class="pe-card pe-controls">
          <label>World<select data-pe="world"><option value="earth">Earth (9.81 m/s², air)</option><option value="moon">Moon (1.62 m/s², no air)</option><option value="mars">Mars (3.71 m/s², thin air)</option><option value="titan">Titan (1.35 m/s², dense air)</option></select></label>
          <label>Launch speed <b data-pe="speed-value"></b></label><input data-pe="speed" type="range" min="5" max="120" value="60">
          <label>Angle <b data-pe="angle-value"></b></label><input data-pe="angle" type="range" min="5" max="85" value="45">
          <label>Launch height <b data-pe="height-value"></b></label><input data-pe="height" type="range" min="0" max="50" value="0">
          <label>Mass <b data-pe="mass-value"></b></label><input data-pe="mass" type="range" min="0.05" max="10" step="0.05" value="0.45">
          <label>Diameter <b data-pe="diameter-value"></b></label><input data-pe="diameter" type="range" min="2" max="40" value="22">
          <label>Drag coefficient Cd <b data-pe="cd-value"></b></label><input data-pe="cd" type="range" min="0.05" max="1.2" step="0.01" value="0.47">
          <div class="pe-row"><button type="button" class="pe-btn pe-btn-primary" data-pe="launch">Launch</button><button type="button" class="pe-btn" data-pe="pause">Pause</button><button type="button" class="pe-btn" data-pe="speed-toggle">Speed 1×</button></div>
          <div class="pe-kbd">Model: RK4 integration, F = ½ρCdA·v², ρ depends on the world.</div>
        </div>
      </section>`;
    document.querySelector("#view").replaceChildren(panel);
    canvas = find("canvas");
    ctx = canvas.getContext("2d");
    time = 0; playing = true; multiplier = 1; last = 0;
    find("query").addEventListener("input", () => updateTopicSearch(find("query"), find("search-results")));
    find("query").addEventListener("keydown", event => {
      if (event.key === "Enter" && find("query").value.trim()) {
        event.preventDefault();
        openTopics(find("query").value.trim());
      } else if (event.key === "Escape") {
        find("search-results").hidden = true;
        find("query").setAttribute("aria-expanded", "false");
      }
    });
    find("world").addEventListener("input", readControls);
    ["speed", "angle", "height", "mass", "diameter", "cd"].forEach(name => find(name).addEventListener("input", readControls));
    find("launch").addEventListener("click", () => { time = 0; playing = true; find("pause").textContent = "Pause"; });
    find("pause").addEventListener("click", () => { playing = !playing; find("pause").textContent = playing ? "Pause" : "Resume"; });
    find("speed-toggle").addEventListener("click", () => {
      multiplier = multiplier === 1 ? 0.25 : multiplier === 0.25 ? 2 : 1;
      find("speed-toggle").textContent = "Speed " + (multiplier === 0.25 ? "¼" : multiplier) + "×";
    });
    window.addEventListener("resize", sizeCanvas);
    sizeCanvas();
    readControls();
    frame = requestAnimationFrame(animate);
  };

  window.renderPhysicsTopics = function () {
    panel = document.createElement("section");
    panel.id = "physics-topics";
    panel.innerHTML = `
      <h2 class="pe-heading">Physics topics</h2>
      <p>Browse physics topics, formulas, and quick explanations. Use the search above or filter by category.</p>
      <div class="pe-chips" data-pe="chips"></div>
      <div class="pe-grid" data-pe="topics"></div>
      <div class="pe-none" data-pe="none">No topics match that search. Try “energy”, “wave” or “circuit”.</div>`;
    document.querySelector("#view").replaceChildren(panel);
    category = "All";
    renderTopics();
  };

  const landingInput = document.getElementById("home-topic-search");
  landingInput.addEventListener("input", updateLandingSearch);
  landingInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && landingInput.value.trim()) {
      event.preventDefault();
      openTopics(landingInput.value.trim());
    } else if (event.key === "Escape") {
      document.getElementById("home-search-results").hidden = true;
      landingInput.setAttribute("aria-expanded", "false");
    }
  });
  window.addEventListener("keydown", onKeydown);
})();
