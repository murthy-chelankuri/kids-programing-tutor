/* Rover Simulator: page UI (editor, field drawing, Brain screen, controller, readouts). */
(function () {
  const { Sim, SCENARIOS, FIELD, TILE, BODY, CUBE, COLORS, toWorld } = window.RoverSim;
  const { EXAMPLES, DRIVE_PROGRAMS } = window.RoverExamples;
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem("rover-sim:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("rover-sim:" + k, JSON.stringify(v)); } catch (e) {} },
  };

  // rounded rectangles on older Safari (before iPadOS 16)
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(Math.abs(+r || 0), Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this;
    };
  }
  const sim = new Sim();
  sim.load(store.get("scenario", "open"));

  // ---------------------------------------------------------------- console
  const consoleEl = $("console");
  let pending = "";
  function out(text, kind = "out", line) {
    if (kind === "out") {          // Skulpt sends print() output in pieces; join until newline
      pending += text;
      if (!pending.includes("\n")) return;
      text = pending; pending = "";
    }
    const span = document.createElement("span");
    span.className = kind; span.textContent = text;
    consoleEl.appendChild(span);
    while (consoleEl.childNodes.length > 600) consoleEl.removeChild(consoleEl.firstChild);
    consoleEl.scrollTop = consoleEl.scrollHeight;
  }

  // ---------------------------------------------------------------- brain screen
  const scr = $("screen"), sx = scr.getContext("2d");
  const PALETTE = { RED: "#e53935", GREEN: "#43a047", BLUE: "#1e88e5", YELLOW: "#fdd835", ORANGE: "#fb8c00", PURPLE: "#8e24aa",
                    WHITE: "#ffffff", BLACK: "#000000", CYAN: "#00bcd4", TRANSPARENT: "rgba(0,0,0,0)" };
  const colorOf = (c, d) => (c == null ? d : PALETTE[String(c).toUpperCase()] || (typeof c === "string" ? c : d));
  const bs = { row: 1, col: 1, pen: "#ffffff", fill: "#000000", width: 1, font: 20 };
  function screenClear(color) { sx.fillStyle = colorOf(color, "#000000"); sx.fillRect(0, 0, 480, 272); }
  function screenReset() { Object.assign(bs, { row: 1, col: 1, pen: "#ffffff", fill: "#000000", width: 1, font: 20 }); screenClear(); }
  function screenOp(op, a) {
    const cw = bs.font * 0.5, rh = bs.font;
    sx.font = `${bs.font}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
    sx.textBaseline = "alphabetic";
    switch (op) {
      case "print": { const t = String(a[0]); sx.fillStyle = bs.pen; sx.fillText(t, (bs.col - 1) * cw + 2, bs.row * rh - 4); bs.col += t.length; break; }
      case "print_at": sx.fillStyle = bs.pen; sx.fillText(String(a[0]), a[1], a[2]); break;
      case "cursor": bs.row = Math.max(1, a[0]); bs.col = Math.max(1, a[1]); break;
      case "newline": bs.row += 1; bs.col = 1; break;
      case "clear": screenClear(a[0]); break;
      case "clear_row": { const r = a[0] || bs.row; sx.fillStyle = "#000"; sx.fillRect(0, (r - 1) * rh, 480, rh); break; }
      case "pen": bs.pen = colorOf(a[0], "#ffffff"); break;
      case "fill": bs.fill = colorOf(a[0], "#000000"); break;
      case "width": bs.width = Math.max(1, a[0]); break;
      case "font": bs.font = [12, 15, 20, 30, 40, 60].includes(a[0]) ? a[0] : 20; break;
      case "line": sx.strokeStyle = bs.pen; sx.lineWidth = bs.width; sx.beginPath(); sx.moveTo(a[0], a[1]); sx.lineTo(a[2], a[3]); sx.stroke(); break;
      case "rect": sx.fillStyle = colorOf(a[4], bs.fill); sx.fillRect(a[0], a[1], a[2], a[3]); sx.strokeStyle = bs.pen; sx.lineWidth = bs.width; sx.strokeRect(a[0], a[1], a[2], a[3]); break;
      case "circle": sx.beginPath(); sx.arc(a[0], a[1], Math.max(0, a[2]), 0, Math.PI * 2); sx.fillStyle = colorOf(a[3], bs.fill); sx.fill(); sx.strokeStyle = bs.pen; sx.lineWidth = bs.width; sx.stroke(); break;
    }
  }
  function screenPoint(e) { const r = scr.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 480, ((e.clientY - r.top) / r.height) * 272]; }
  scr.addEventListener("pointerdown", (e) => { const [x, y] = screenPoint(e); rt.screenPress(x, y, true); });
  scr.addEventListener("pointerup", (e) => { const [x, y] = screenPoint(e); rt.screenPress(x, y, false); });

  // ---------------------------------------------------------------- controller screen
  const cs = { rows: ["", "", ""], row: 1, col: 1 };
  function ctrlScreen(op, a, b) {
    if (op === "clear") { cs.rows = ["", "", ""]; cs.row = 1; cs.col = 1; }
    else if (op === "cursor") { cs.row = Math.min(3, Math.max(1, a)); cs.col = Math.max(1, b); }
    else if (op === "newline") { cs.row = Math.min(3, cs.row + 1); cs.col = 1; }
    else if (op === "clear_row") { cs.rows[(b || cs.row) - 1] = ""; }
    else if (op === "print") {
      let line = cs.rows[cs.row - 1].padEnd(cs.col - 1, " ");
      line = (line.slice(0, cs.col - 1) + a + line.slice(cs.col - 1 + a.length)).slice(0, 19);
      cs.rows[cs.row - 1] = line; cs.col += a.length;
    }
    $("cscreen").textContent = cs.rows.join("\n");
  }

  // ---------------------------------------------------------------- runtime
  const statusEl = $("status"), statusText = $("statusText");
  let lastStatus = "ready";
  function status(s) {
    if (lastStatus === "error" && (s === "finished" || s === "waiting")) return;
    lastStatus = s;
    const map = { running: "Running", waiting: "Running (waiting for events)", finished: "Finished", stopped: "Stopped", ready: "Ready", error: "Error" };
    statusText.textContent = map[s] || s;
    statusEl.className = "pill" + (s === "running" || s === "waiting" ? " running" : s === "error" ? " error" : "");
  }
  const matchEl = $("match");
  function compPhase(p, secs) {
    if (!p) { matchEl.hidden = true; return; }
    matchEl.hidden = false;
    const s = Math.max(0, Math.ceil(secs)), mm = Math.floor(s / 60), ss = String(s % 60).padStart(2, "0");
    matchEl.className = "pill match " + (p === "auton" ? "auton" : p === "driver" ? "driver" : "");
    matchEl.textContent = p === "auton" ? `Autonomous ${mm}:${ss} · hands off!` : p === "driver" ? `Driver control ${mm}:${ss}` : p === "pause" ? "Get ready to drive!" : "Match over";
  }
  const rt = new window.RoverRuntime.Runtime(sim, {
    out, status, screenOp, ctrlScreen, compPhase,
    rumble: () => { const c = $("controller"); c.classList.remove("rumble"); void c.offsetWidth; c.classList.add("rumble"); },
    error: (line) => { status("error"); markError(line); },
  });

  // ---------------------------------------------------------------- editor
  const code = $("code"), gutter = $("gutter");
  let errLine = null;
  function renderGutter() {
    const n = code.value.split("\n").length;
    let html = "";
    for (let i = 1; i <= n; i++) html += i === errLine ? `<div class="err">${i}</div>` : `<div>${i}</div>`;
    gutter.innerHTML = html;
    gutter.scrollTop = code.scrollTop;
  }
  function markError(line) { errLine = line || null; renderGutter(); }
  code.addEventListener("input", () => { if (errLine) errLine = null; renderGutter(); store.set("code", code.value); });
  code.addEventListener("scroll", () => (gutter.scrollTop = code.scrollTop));
  code.addEventListener("keydown", (e) => {
    const s = code.selectionStart, en = code.selectionEnd, v = code.value;
    if (e.key === "Tab") {
      e.preventDefault();
      const ls = v.lastIndexOf("\n", s - 1) + 1;
      if (e.shiftKey) { if (v.slice(ls, ls + 4) === "    ") { code.value = v.slice(0, ls) + v.slice(ls + 4); code.selectionStart = code.selectionEnd = Math.max(ls, s - 4); } }
      else { code.setRangeText("    ", s, en, "end"); }
      code.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter" && !e.metaKey && !e.ctrlKey) {
      const ls = v.lastIndexOf("\n", s - 1) + 1, line = v.slice(ls, s);
      let ind = line.match(/^\s*/)[0];
      if (/:\s*(#.*)?$/.test(line)) ind += "    ";
      e.preventDefault(); code.setRangeText("\n" + ind, s, en, "end"); code.dispatchEvent(new Event("input"));
    } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); runCode(); }
  });

  // examples
  const exSel = $("example");
  exSel.innerHTML = `<option value="">Examples from the lessons…</option>` + EXAMPLES.map((x) => `<option value="${x.id}">Lesson ${x.lesson}: ${x.title}</option>`).join("");
  let undoCode = null, undoTimer = null;
  exSel.addEventListener("change", () => {
    const ex = EXAMPLES.find((x) => x.id === exSel.value);
    if (!ex) return;
    undoCode = code.value;
    code.value = ex.code; markError(null); store.set("code", code.value);
    setScenario(ex.scenario);
    $("undo").hidden = false; clearTimeout(undoTimer); undoTimer = setTimeout(() => ($("undo").hidden = true), 12000);
    exSel.value = "";
    out(`Loaded "${ex.title}" and the "${SCENARIOS[ex.scenario].name}" field. Press Run!\n`, "info");
  });
  $("undoBtn").addEventListener("click", () => { if (undoCode != null) { code.value = undoCode; renderGutter(); store.set("code", code.value); } $("undo").hidden = true; });

  // ---------------------------------------------------------------- run / stop
  function resetField() { rt.stop(true); sim.reset(); screenReset(); ctrlScreen("clear"); compPhase(null); status("ready"); }
  function runCode(src, label) {
    if (rt.running) rt.stop(true);
    if ($("autoreset").checked || src) { sim.reset(); }
    screenReset(); ctrlScreen("clear"); markError(null);
    out(`\n— ${label || "Run"} at ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })} —\n`, "info");
    rt.run(src || code.value);
  }
  $("runBtn").addEventListener("click", () => runCode());
  $("stopBtn").addEventListener("click", () => { rt.stop(); out("Stopped.\n", "info"); });
  $("clearBtn").addEventListener("click", () => (consoleEl.textContent = ""));

  // drive tab
  let driveMode = "arcade";
  function setMode(m) { driveMode = m; $("mode-arcade").setAttribute("aria-pressed", m === "arcade"); $("mode-tank").setAttribute("aria-pressed", m === "tank"); renderKeys(); }
  $("mode-arcade").addEventListener("click", () => setMode("arcade"));
  $("mode-tank").addEventListener("click", () => setMode("tank"));
  $("driveBtn").addEventListener("click", () => {
    if (rt.running && rt._driving) { rt.stop(); $("driveBtn").textContent = "Start driving"; rt._driving = false; return; }
    runCode(DRIVE_PROGRAMS[driveMode], driveMode === "arcade" ? "Arcade drive" : "Tank drive");
    rt._driving = true; $("driveBtn").textContent = "Stop driving";
    $("controller").focus({ preventScroll: true });
  });
  $("driveReset").addEventListener("click", () => { resetField(); $("driveBtn").textContent = "Start driving"; rt._driving = false; });
  function renderKeys() {
    const drive = driveMode === "arcade"
      ? [["Left stick up/down", "Drive forward / back", "W S"], ["Right stick left/right", "Turn", "← →"]]
      : [["Left stick up/down", "Left side", "W S"], ["Right stick up/down", "Right side", "↑ ↓"]];
    const rows = [...drive, ["R1 / R2", "Arm up / down", "E C"], ["L1 / L2", "Claw close / open", "Q Z"]];
    $("driveKeys").innerHTML = rows.map(([c, w, k]) => `<span><b>${c}</b><br><span style="color:var(--soft)">${w}</span></span><span>${k.split(" ").map((x) => `<kbd>${x}</kbd>`).join(" ")}</span>`).join("");
  }
  renderKeys();
  // tabs
  function showTab(t) {
    for (const n of ["code", "drive"]) { $("tab-" + n).setAttribute("aria-selected", n === t); $("pane-" + n).hidden = n !== t; }
    store.set("tab", t);
  }
  $("tab-code").addEventListener("click", () => showTab("code"));
  $("tab-drive").addEventListener("click", () => showTab("drive"));

  // scenario select
  const scSel = $("scenario");
  scSel.innerHTML = Object.entries(SCENARIOS).map(([k, s]) => `<option value="${k}">${s.name}</option>`).join("");
  function setScenario(k) { scSel.value = k; rt.stop(true); rt._driving = false; $("driveBtn").textContent = "Start driving"; sim.load(k); store.set("scenario", k); $("scenarioDesc").textContent = sim.scenario.desc; screenReset(); compPhase(null); status("ready"); }
  scSel.addEventListener("change", () => setScenario(scSel.value));
  $("realism").addEventListener("change", (e) => { sim.realism = e.target.checked; store.set("realism", sim.realism); });
  $("helpBtn").addEventListener("click", () => { const h = $("help"); h.hidden = !h.hidden; $("helpBtn").setAttribute("aria-expanded", !h.hidden); });

  // ---------------------------------------------------------------- controller input
  const input = { touch: { 1: 0, 2: 0, 3: 0, 4: 0 }, keys: new Set(), btnTouch: {} };
  function setupStick(el, ax, ay, label) {
    const knob = el.querySelector(".knob");
    let id = null;
    const move = (e) => {
      const r = el.getBoundingClientRect(), R = r.width / 2 - 14;
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      input.touch[ax] = Math.round((dx / R) * 100); input.touch[ay] = Math.round((-dy / R) * 100);
    };
    el.addEventListener("pointerdown", (e) => { id = e.pointerId; el.setPointerCapture(id); move(e); e.preventDefault(); });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === id) move(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ""; input.touch[ax] = 0; input.touch[ay] = 0; };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  }
  setupStick($("stickL"), 4, 3); setupStick($("stickR"), 1, 2);
  document.querySelectorAll(".cbtn").forEach((b) => {
    const n = b.dataset.b;
    b.addEventListener("pointerdown", (e) => { input.btnTouch[n] = true; b.setPointerCapture(e.pointerId); e.preventDefault(); });
    const up = () => (input.btnTouch[n] = false);
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
  });
  const KEYMAP = { KeyQ: "L1", KeyZ: "L2", KeyE: "R1", KeyC: "R2", KeyI: "X", KeyJ: "Y", KeyL: "A", KeyK: "B", KeyT: "Up", KeyG: "Down", KeyF: "Left", KeyH: "Right" };
  const DRIVEKEYS = ["KeyW", "KeyS", "KeyA", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", ...Object.keys(KEYMAP)];
  window.addEventListener("keydown", (e) => {
    if (e.target === code || e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    if (DRIVEKEYS.includes(e.code)) { input.keys.add(e.code); e.preventDefault(); }
  });
  window.addEventListener("keyup", (e) => input.keys.delete(e.code));
  window.addEventListener("blur", () => input.keys.clear());
  $("field").addEventListener("pointerdown", () => $("field").focus({ preventScroll: true }));

  function readGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = Array.from(pads || []).find((p) => p && p.connected);
    if (!gp) return null;
    const dz = (v) => (Math.abs(v) < 0.08 ? 0 : v);
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4));
    return {
      axis: { 4: dz(gp.axes[0] || 0) * 100, 3: -dz(gp.axes[1] || 0) * 100, 1: dz(gp.axes[2] || 0) * 100, 2: -dz(gp.axes[3] || 0) * 100 },
      button: { L1: b(4), L2: b(6), R1: b(5), R2: b(7), Up: b(12), Down: b(13), Left: b(14), Right: b(15), X: b(3), Y: b(2), A: b(1), B: b(0) },
      id: gp.id,
    };
  }
  function updateController() {
    const k = input.keys, gp = readGamepad();
    const key = { 3: (k.has("KeyW") ? 100 : 0) - (k.has("KeyS") ? 100 : 0), 4: (k.has("KeyD") ? 100 : 0) - (k.has("KeyA") ? 100 : 0),
                  2: (k.has("ArrowUp") ? 100 : 0) - (k.has("ArrowDown") ? 100 : 0), 1: (k.has("ArrowRight") ? 100 : 0) - (k.has("ArrowLeft") ? 100 : 0) };
    for (const a of [1, 2, 3, 4]) rt.ctrl.axis[a] = Math.max(-100, Math.min(100, input.touch[a] + key[a] + (gp ? gp.axis[a] : 0)));
    for (const n of ["L1", "L2", "R1", "R2", "Up", "Down", "Left", "Right", "X", "Y", "A", "B"]) {
      const kb = Object.entries(KEYMAP).some(([code, name]) => name === n && k.has(code));
      rt.ctrl.button[n] = !!(input.btnTouch[n] || kb || (gp && gp.button[n]));
    }
    document.querySelectorAll(".cbtn").forEach((b) => b.classList.toggle("on", !!rt.ctrl.button[b.dataset.b]));
    $("stickLv").textContent = `axis 3: ${Math.round(rt.ctrl.axis[3])} · axis 4: ${Math.round(rt.ctrl.axis[4])}`;
    $("stickRv").textContent = `axis 2: ${Math.round(rt.ctrl.axis[2])} · axis 1: ${Math.round(rt.ctrl.axis[1])}`;
    $("padStatus").textContent = gp ? "Game controller connected" : "Touch · mouse · keys";
    // show keyboard/gamepad stick positions on the knobs when not touching
    for (const [el, ax, ay] of [[$("stickL"), 4, 3], [$("stickR"), 1, 2]]) {
      if (input.touch[ax] || input.touch[ay]) continue;
      const R = el.getBoundingClientRect().width / 2 - 14;
      el.querySelector(".knob").style.transform = `translate(${(rt.ctrl.axis[ax] / 100) * R}px, ${(-rt.ctrl.axis[ay] / 100) * R}px)`;
    }
  }

  // ---------------------------------------------------------------- field drawing
  const fc = $("field"), fx = fc.getContext("2d");
  let theme = {};
  function readTheme() {
    const cs = getComputedStyle(document.documentElement);
    for (const k of ["tile-a", "tile-b", "seam", "wall", "ink", "panel"]) theme[k] = cs.getPropertyValue("--" + k).trim();
  }
  readTheme();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readTheme);
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  function sizeCanvas() {
    const r = fc.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.max(200, Math.round(r.width * dpr));
    if (fc.width !== w) { fc.width = w; fc.height = w; }
  }
  new ResizeObserver(sizeCanvas).observe(fc);
  sizeCanvas();

  function drawField() {
    const W = fc.width, k = W / FIELD;
    const X = (x) => x * k, Y = (y) => (FIELD - y) * k;
    fx.setTransform(1, 0, 0, 1, 0, 0);
    // tiles
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      fx.fillStyle = (i + j) % 2 ? theme["tile-a"] : theme["tile-b"];
      fx.fillRect(X(i * TILE), Y((j + 1) * TILE), TILE * k + 1, TILE * k + 1);
    }
    fx.strokeStyle = theme.seam; fx.lineWidth = Math.max(1, W / 500);
    for (let i = 1; i < 6; i++) { fx.beginPath(); fx.moveTo(X(i * TILE), 0); fx.lineTo(X(i * TILE), W); fx.moveTo(0, Y(i * TILE)); fx.lineTo(W, Y(i * TILE)); fx.stroke(); }
    // zones
    for (const z of sim.zones) {
      const col = z.color === "RED" ? "rgba(229,57,53," : z.color === "BLUE" ? "rgba(30,136,229," : z.color === "PARK" ? "rgba(255,179,0," : "rgba(255,255,255,";
      fx.fillStyle = col + "0.28)"; fx.fillRect(X(z.x), Y(z.y + z.h), z.w * k, z.h * k);
      fx.strokeStyle = col + "0.9)"; fx.lineWidth = Math.max(2, W / 260); fx.setLineDash([W / 90, W / 140]);
      fx.strokeRect(X(z.x), Y(z.y + z.h), z.w * k, z.h * k); fx.setLineDash([]);
      fx.fillStyle = "rgba(20,28,32,.75)"; fx.font = `600 ${Math.max(10, W / 48)}px Fredoka, system-ui, sans-serif`; fx.textAlign = "center"; fx.textBaseline = "middle";
      fx.fillText(z.label, X(z.x + z.w / 2), Y(z.y + z.h / 2));
    }
    // walls
    for (const w of sim.walls) {
      fx.fillStyle = theme.wall; fx.fillRect(X(w.x), Y(w.y + w.h), w.w * k, w.h * k);
      fx.strokeStyle = "rgba(0,0,0,.25)"; fx.lineWidth = Math.max(1, W / 600);
      for (let x = w.x + 60; x < w.x + w.w; x += 120) { fx.beginPath(); fx.moveTo(X(x), Y(w.y + w.h)); fx.lineTo(X(x), Y(w.y)); fx.stroke(); }
    }
    // trail
    if ($("optTrail").checked && sim.trail.length > 1) {
      fx.strokeStyle = "rgba(255,179,0,.85)"; fx.lineWidth = Math.max(2, W / 300); fx.setLineDash([W / 160, W / 220]);
      fx.beginPath(); sim.trail.forEach((p, i) => (i ? fx.lineTo(X(p.x), Y(p.y)) : fx.moveTo(X(p.x), Y(p.y)))); fx.lineTo(X(sim.robot.x), Y(sim.robot.y)); fx.stroke(); fx.setLineDash([]);
    }
    // cubes (not held)
    const drawCube = (c, lift) => {
      const s = CUBE * k * (1 + lift * 0.0025), x = X(c.x), y = Y(c.y);
      if (lift) { fx.fillStyle = "rgba(0,0,0,.25)"; fx.fillRect(x - s / 2 + lift * k * 0.6, y - s / 2 + lift * k * 0.6, s, s); }
      fx.fillStyle = COLORS[c.color].rgb; fx.beginPath(); fx.roundRect(x - s / 2, y - s / 2, s, s, s * 0.18); fx.fill();
      fx.fillStyle = "rgba(255,255,255,.28)"; fx.beginPath(); fx.roundRect(x - s / 2 + s * 0.12, y - s / 2 + s * 0.12, s * 0.4, s * 0.4, s * 0.1); fx.fill();
      fx.strokeStyle = "rgba(0,0,0,.35)"; fx.lineWidth = Math.max(1, W / 500); fx.beginPath(); fx.roundRect(x - s / 2, y - s / 2, s, s, s * 0.18); fx.stroke();
    };
    for (const c of sim.cubes) if (c !== sim.robot.held) drawCube(c, 0);
    // distance beam
    if ($("optBeam").checked) {
      sim.distance();
      const b = sim.beam;
      fx.strokeStyle = b.hit ? "rgba(229,57,53,.9)" : "rgba(229,57,53,.35)"; fx.lineWidth = Math.max(1.5, W / 450); fx.setLineDash([W / 120, W / 160]);
      fx.beginPath(); fx.moveTo(X(b.x1), Y(b.y1)); fx.lineTo(X(b.x2), Y(b.y2)); fx.stroke(); fx.setLineDash([]);
      if (b.hit) { fx.fillStyle = "#e53935"; fx.beginPath(); fx.arc(X(b.x2), Y(b.y2), Math.max(3, W / 180), 0, Math.PI * 2); fx.fill(); }
    }
    // robot
    const r = sim.robot;
    fx.save();
    fx.translate(X(r.x), Y(r.y)); fx.rotate((r.h * Math.PI) / 180); fx.scale(k, k);   // local: +y up the screen is forward
    const hw = BODY.hw, hl = BODY.hl;
    fx.fillStyle = "rgba(0,0,0,.25)"; fx.beginPath(); fx.roundRect(-hw - 30 + 14, -hl + 18, hw * 2 + 60, hl * 2, 30); fx.fill();
    fx.fillStyle = "#212121";
    for (const [wx, wy] of [[-hw - 26, -hl + 20], [hw + 2, -hl + 20], [-hw - 26, hl - 120], [hw + 2, hl - 120]]) { fx.beginPath(); fx.roundRect(wx, wy, 24, 100, 8); fx.fill(); }
    fx.fillStyle = "#b0bec5"; fx.strokeStyle = "#78909c"; fx.lineWidth = 6;
    fx.beginPath(); fx.roundRect(-hw, -hl, hw * 2, hl * 2, 22); fx.fill(); fx.stroke();
    fx.fillStyle = "#90a4ae";
    for (let yy = -hl + 30; yy < hl - 20; yy += 36) { fx.fillRect(-hw + 14, yy, 12, 12); fx.fillRect(hw - 26, yy, 12, 12); }
    // brain with a face
    fx.fillStyle = "#263238"; fx.beginPath(); fx.roundRect(-100, -40, 200, 150, 18); fx.fill();
    fx.fillStyle = "#9fe3ee"; fx.beginPath(); fx.roundRect(-84, -26, 168, 110, 10); fx.fill();
    fx.fillStyle = "#263238"; for (const ex of [-30, 30]) { fx.beginPath(); fx.arc(ex, 12, 10, 0, Math.PI * 2); fx.fill(); }
    fx.strokeStyle = "#263238"; fx.lineWidth = 8; fx.beginPath(); fx.arc(0, 30, 34, 0.15 * Math.PI, 0.85 * Math.PI); fx.stroke();
    // bumper
    fx.fillStyle = sim.bumper() ? "#ffb300" : "#546e7a"; fx.beginPath(); fx.roundRect(-hw + 10, -hl - 14, hw * 2 - 20, 14, 6); fx.fill();
    // arm + claw (higher arm = bigger, with a longer shadow)
    const lift = r.arm;
    const reach = 250 + lift * 0.4;
    fx.save();
    fx.fillStyle = "rgba(0,0,0,.22)"; fx.fillRect(-18 + lift * 0.5, -(hl + reach - 120) + lift * 0.5, 36, reach - 40);
    const armShade = 150 + Math.round(lift);
    fx.fillStyle = `rgb(${armShade - 20},${armShade},${armShade + 10})`; fx.strokeStyle = "#607d8b"; fx.lineWidth = 5;
    fx.beginPath(); fx.roundRect(-20, -(hl + reach - 120), 40, reach - 40, 8); fx.fill(); fx.stroke();
    const tipY = -(hl + reach - 120);
    const open = (1 - r.claw) * 0.9;
    fx.strokeStyle = "#424242"; fx.lineWidth = 16; fx.lineCap = "round";
    for (const sgn of [-1, 1]) { fx.beginPath(); fx.moveTo(sgn * 18, tipY + 10); fx.lineTo(sgn * (34 + open * 70), tipY - 70); fx.lineTo(sgn * (24 + open * 40), tipY - 120); fx.stroke(); }
    fx.restore();
    fx.fillStyle = "#ff7043"; fx.beginPath(); fx.moveTo(0, -hl + 6); fx.lineTo(18, -hl + 34); fx.lineTo(-18, -hl + 34); fx.fill();
    fx.restore();
    if (r.held) drawCube(r.held, 10 + r.arm);
  }

  // ---------------------------------------------------------------- readouts
  const ro = $("readouts");
  function fmt(v, d = 0) { return Number.isFinite(v) ? v.toFixed(d) : "—"; }
  function renderReadouts() {
    const m = (p) => sim.motors[p];
    const d = sim.distance();
    const rows = [
      ["grp", "Drive motors (ports 1 and 10)"],
      ["Left position", fmt(sim.motorGet(1, "pos")) + "°"], ["Right position", fmt(sim.motorGet(10, "pos")) + "°"],
      ["Left / right speed", fmt(sim.motorGet(1, "vel")) + "% / " + fmt(sim.motorGet(10, "vel")) + "%"],
      ["grp", "Arm and claw (ports 8 and 3)"],
      ["Arm angle", fmt(sim.robot.arm) + "°"], ["Claw", sim.robot.held ? "holding " + sim.robot.held.color.toLowerCase() : sim.robot.claw > 0.7 ? "closed" : sim.robot.claw < 0.35 ? "open" : "half open"],
      ["Arm motor temp", fmt(m(8).temp) + "%"],
      ["grp", "Sensors"],
      ["Inertial heading (7)", sim.inertialGet("calibrating") ? "calibrating…" : fmt(sim.heading(), 1) + "°"],
      ["Distance (5)", d >= 9999 ? "nothing in range" : fmt(d) + " mm"],
      ["Optical (6)", sim.optical("near") ? sim.optical("color").toLowerCase() + ", hue " + sim.optical("hue") : "nothing near"],
      ["Bumper (A)", sim.bumper() ? "PRESSED" : "not pressed"],
    ];
    ro.innerHTML = rows.map(([a, b]) => (a === "grp" ? `<dt class="grp eyebrow">${b}</dt>` : `<dt>${a}</dt><dd>${b}</dd>`)).join("");
    const sc = sim.score();
    $("score").hidden = !sc;
    if (sc) $("score").textContent = `Score ${sc.total} · base ${sc.base} · color ${sc.color} · auton bonus ${sc.auton} · ${sc.parked ? "parked" : "not parked"}`;
  }

  // ---------------------------------------------------------------- main loop
  let last = performance.now(), roTimer = 0, toastTimer = null;
  function toast(t) { $("toast").textContent = t; const p = $("toast").parentElement; p.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => p.classList.remove("show"), 1600); }
  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    updateController();
    while (dt > 1e-6) { const s = Math.min(dt, 0.004); sim.step(s); dt -= s; }
    rt.tick();
    for (const e of sim.events) {
      if (e.type === "hint") out("Hint: " + e.data + "\n", "hint");
      if (e.type === "grab") toast("Grabbed a " + e.data.toLowerCase() + " cube");
      if (e.type === "drop") toast("Dropped the " + e.data.toLowerCase() + " cube");
    }
    sim.events = [];
    drawField();
    roTimer += 1; if (roTimer % 6 === 0) renderReadouts();
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- start
  sim.realism = store.get("realism", true); $("realism").checked = sim.realism;
  scSel.value = sim.scenarioKey; $("scenarioDesc").textContent = sim.scenario.desc;
  code.value = store.get("code", EXAMPLES.find((x) => x.id === "square").code);
  if (!store.get("code", null)) setScenario("open");
  renderGutter(); screenReset(); ctrlScreen("clear"); status("ready");
  showTab(store.get("tab", "code"));
  if (!window.Sk) out("Python couldn't load (Skulpt didn't download). Check your internet connection and reload the page.\n", "error");
  else out("Welcome! Pick an example from the lessons, or write your own program, then press Run (⌘/Ctrl + Enter).\n", "info");
  requestAnimationFrame(frame);
})();
