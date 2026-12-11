/* Rover Simulator: page UI (robot builder, editor, 3D/2D views, Brain screen, controller, devices). */
(function () {
  const RB = window.RoverRobots;
  const { Sim, SCENARIOS, FIELD, TILE, CUBE, COLORS } = window.RoverSim;
  const { EXAMPLES } = window.RoverExamples;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("rover-sim:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("rover-sim:" + k, JSON.stringify(v)); } catch (e) {} },
  };
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(Math.abs(+r || 0), Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this;
    };
  }

  // ---------------------------------------------------------------- robots (saved in this browser)
  let myRobots = (store.get("robots", []) || []).filter((r) => r && r.id).map((r) => Object.assign(RB.normalize(r), { id: r.id, preset: false }));
  let activeId = store.get("activeRobot", "preset-rover");
  const allRobots = () => [...RB.PRESETS, ...myRobots];
  const findRobot = (id) => allRobots().find((r) => r.id === id) || RB.PRESETS[0];
  let robot = RB.clone(findRobot(activeId));
  // the first time after the A4V robot was added, open on it so it's easy to find
  const showTeam = !store.get("seenTeam", false);
  if (showTeam) { store.set("seenTeam", true); activeId = "preset-team"; robot = RB.clone(findRobot(activeId)); store.set("activeRobot", activeId); }
  function saveRobots() { store.set("robots", myRobots); store.set("activeRobot", activeId); }

  const sim = new Sim(robot);
  sim.load(store.get("scenario", "open"));

  // ---------------------------------------------------------------- console
  const consoleEl = $("console");
  let pending = "";
  function out(text, kind = "out") {
    if (kind === "out") { pending += text; if (!pending.includes("\n")) return; text = pending; pending = ""; }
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
    sx.font = `${bs.font}px "JetBrains Mono", ui-monospace, Menlo, monospace`; sx.textBaseline = "alphabetic";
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
    gutter.innerHTML = html; gutter.scrollTop = code.scrollTop;
  }
  function markError(line) { errLine = line || null; renderGutter(); }
  function setCode(v) { code.value = v; markError(null); store.set("code", code.value); }
  code.addEventListener("input", () => { if (errLine) errLine = null; renderGutter(); store.set("code", code.value); });
  code.addEventListener("scroll", () => (gutter.scrollTop = code.scrollTop));
  code.addEventListener("keydown", (e) => {
    const s = code.selectionStart, en = code.selectionEnd, v = code.value;
    if (e.key === "Tab") {
      e.preventDefault();
      const ls = v.lastIndexOf("\n", s - 1) + 1;
      if (e.shiftKey) { if (v.slice(ls, ls + 4) === "    ") { code.value = v.slice(0, ls) + v.slice(ls + 4); code.selectionStart = code.selectionEnd = Math.max(ls, s - 4); } }
      else code.setRangeText("    ", s, en, "end");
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
  exSel.innerHTML = `<option value="">Examples from the lessons…</option>` + EXAMPLES.map((x) => `<option value="${x.id}">Lesson ${x.lesson}: ${esc(x.title)}</option>`).join("");
  let undoCode = null, undoTimer = null;
  exSel.addEventListener("change", () => {
    const ex = EXAMPLES.find((x) => x.id === exSel.value);
    if (!ex) return;
    undoCode = code.value; setCode(ex.code); renderGutter();
    if (ex.robot && ex.robot !== activeId) { selectRobot(ex.robot); out(`Switched to the robot "${findRobot(ex.robot).name}", because this example is written for it.\n`, "info"); }
    setScenario(ex.scenario);
    $("undo").hidden = false; clearTimeout(undoTimer); undoTimer = setTimeout(() => ($("undo").hidden = true), 12000);
    exSel.value = "";
    out(`Loaded "${ex.title}" and the "${SCENARIOS[ex.scenario].name}" field. Press Run!\n`, "info");
  });
  $("undoBtn").addEventListener("click", () => { if (undoCode != null) { setCode(undoCode); renderGutter(); } $("undo").hidden = true; });

  // ---------------------------------------------------------------- run / stop
  function resetField() { rt.stop(true); sim.reset(); screenReset(); ctrlScreen("clear"); compPhase(null); status("ready"); }
  function runCode(src, label) {
    if (rt.running) rt.stop(true);
    if (!src) { rt._driving = false; $("driveBtn").textContent = "Start driving"; }   // a program replaces driver control
    if ($("autoreset").checked || src) sim.reset();
    screenReset(); ctrlScreen("clear"); markError(null);
    out(`\n— ${label || "Run"} on "${robot.name}" at ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" })} —\n`, "info");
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
    runCode(RB.driveProgram(robot, driveMode), robot.drive.type === "mecanum" ? "Mecanum drive" : driveMode === "arcade" ? "Arcade drive" : "Tank drive");
    rt._driving = true; $("driveBtn").textContent = "Stop driving";
    showControllerForDriving();
    $("controller").focus({ preventScroll: true });
  });
  $("driveReset").addEventListener("click", () => { resetField(); $("driveBtn").textContent = "Start driving"; rt._driving = false; });
  function renderKeys() {
    let rows;
    if (robot.drive.type === "mecanum") rows = [["Left stick up/down", "Drive forward / back", "↑ ↓"], ["Left stick left/right", "Slide sideways", "A D"], ["Right stick left/right", "Turn", "← →"]];
    else if (driveMode === "arcade") rows = [["Left stick up/down", "Drive forward / back", "↑ ↓"], ["Right stick left/right", "Turn", "← →"]];
    else rows = [["Left stick up/down", "Left side", "W S"], ["Right stick up/down", "Right side", "↑ ↓"]];
    if (robot.front.type === "claw") rows.push(["R1 / R2", "Arm up / down", "E C"], ["L1 / L2", "Claw close / open", "Q Z"]);
    if (robot.front.type === "intake") rows.push(["L1 / L2", "Intake in / out", "Q Z"]);
    if (robot.front.type === "manip") rows.push(["R1 / R2", "Arm up / down", "E C"], ["L1 / L2", "Pick up / let go (over a goal = score)", "Q Z"]);
    $("driveKeys").innerHTML = rows.map(([c, w, k]) => `<span><b>${c}</b><br><span style="color:var(--soft)">${w}</span></span><span>${k.split(" ").map((x) => `<kbd>${x}</kbd>`).join(" ")}</span>`).join("");
    $("pane-drive").querySelector(".notice").textContent = `This runs a driver-control program made for "${robot.name}". The Robot tab's config code plus the Lesson 12 example show how it works.`;
  }
  function showTab(t) {
    for (const n of ["robot", "code", "drive"]) { $("tab-" + n).setAttribute("aria-selected", n === t); $("pane-" + n).hidden = n !== t; }
    store.set("tab", t);
  }
  for (const n of ["robot", "code", "drive"]) $("tab-" + n).addEventListener("click", () => showTab(n));

  // scenario select
  const scSel = $("scenario");
  scSel.innerHTML = Object.entries(SCENARIOS).map(([k, s]) => `<option value="${k}">${s.name}</option>`).join("");
  function setScenario(k) { scSel.value = k; rt.stop(true); finalScore = null; sim.noOpponents = false; rt._driving = false; $("driveBtn").textContent = "Start driving"; sim.load(k); store.set("scenario", k); $("scenarioDesc").textContent = sim.scenario.desc; screenReset(); compPhase(null); status("ready"); }
  scSel.addEventListener("change", () => setScenario(scSel.value));
  $("realism").addEventListener("change", (e) => { sim.realism = e.target.checked; store.set("realism", sim.realism); });
  $("helpBtn").addEventListener("click", () => { const h = $("help"); h.hidden = !h.hidden; $("helpBtn").setAttribute("aria-expanded", !h.hidden); });

  // ---------------------------------------------------------------- robot builder
  const builder = $("builder");
  const SWATCHES = ["#1e88e5", "#e53935", "#43a047", "#fb8c00", "#8e24aa", "#00897b", "#546e7a"];
  const portOpts = (sel, smart = true) => (smart ? Array.from({ length: 21 }, (_, i) => i + 1) : ["A", "B", "C", "D", "E", "F", "G", "H"])
    .map((p) => `<option value="${p}"${String(p) === String(sel) ? " selected" : ""}>${smart ? "Port " + p : "3-wire " + p}</option>`).join("");
  const cartOpts = (sel) => Object.entries(RB.CARTS).map(([k, c]) => `<option value="${k}"${k === sel ? " selected" : ""}>${c.label}</option>`).join("");
  const gearOpts = (sel) => RB.GEARS.map((g) => `<option value="${g}"${+g === +sel ? " selected" : ""}>${g}T</option>`).join("");
  function renderRobotList() {
    $("robotSel").innerHTML = `<optgroup label="Presets">${[...RB.PRESETS].sort((a, b) => (b.id === "preset-team") - (a.id === "preset-team")).map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}</optgroup>` +
      (myRobots.length ? `<optgroup label="My robots">${myRobots.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}</optgroup>` : "");
    $("robotSel").value = activeId;
    $("robotDel").disabled = !!findRobot(activeId).preset;
    $("robotNameTag").textContent = robot.name;
  }
  function selectRobot(id) {
    activeId = id; robot = RB.clone(findRobot(id)); saveRobots();
    rt.stop(true); sim.setRobot(robot); screenReset(); status("ready");
    renderRobotList(); renderBuilder(); renderKeys();
  }
  // every edit goes through here: presets are copied first, then the robot is saved and rebuilt
  function edit(fn, rerender = true) {
    if (robot.preset) {
      const copy = RB.clone(robot); copy.preset = false; copy.id = "robot-" + Date.now().toString(36); copy.name = "My " + robot.name.replace(/\s*\(.*\)$/, "");
      myRobots.push(copy); activeId = copy.id; robot = copy;
      const note = $("presetNote"); note.hidden = false; note.textContent = `Presets can't be changed, so you're now editing your own copy: "${copy.name}".`;
      setTimeout(() => (note.hidden = true), 7000);
    }
    fn(robot);
    const i = myRobots.findIndex((r) => r.id === robot.id); if (i >= 0) myRobots[i] = robot;
    saveRobots();
    rt.stop(true); sim.setRobot(robot);
    renderRobotList(); renderKeys();
    if (rerender) renderBuilder(); else renderChecks();
  }
  const openSteps = new Set(store.get("openSteps", ["drive"]));
  const ratioText = (a, b) => (a === b ? "1 to 1: the same speed as the motor" : b > a ? `${(b / a).toFixed(1)}× slower but ${(b / a).toFixed(1)}× stronger` : `${(a / b).toFixed(1)}× faster but weaker`);
  function renderBuilder() {
    const r = robot, d = r.drive, f = r.front;
    const devs = RB.devices(r);
    const dupSet = new Set(Object.entries(devs).filter(([, v]) => v.length > 1).map(([p]) => p));
    const bad = (p) => (dupSet.has(String(p)) ? " portbad" : "");
    const issues = RB.check(r), st = RB.stats(r);
    const lvl = (k) => { const l = issues.filter((i) => i.step === k && i.level !== "ok"); return l.some((i) => i.level === "error") ? "error" : l.length ? "warn" : "ok"; };
    const MARK = { ok: "✓", warn: "⚠", error: "✕" };
    const issuesFor = (k) => { const l = issues.filter((i) => i.step === k && i.level !== "ok"); return l.length ? `<ul class="issues">${l.map((i) => `<li class="${i.level}">${esc(i.text)}</li>`).join("")}</ul>` : ""; };
    const step = (key, n, title, sum, body, status) => `<details class="step" data-step="${key}"${openSteps.has(key) ? " open" : ""}>
        <summary><span class="num">${n}</span><span class="ttl">${title}<span class="sum">${esc(sum)}</span></span>${status ? `<span class="st ${status}" title="${status === "ok" ? "Looks good" : "Needs a look"}">${MARK[status]}</span>` : "<span></span>"}</summary>
        <div class="body">${body}</div></details>`;
    const hasArm = f.type === "claw" || f.type === "manip", dr4b = hasArm && f.arm.lift === "dr4b", chain = hasArm && f.arm.lift === "chain", tall = dr4b || chain, arm2 = RB.hasArm2(r);
    const driveCart = new Set(d.motors.map((m) => m.cart)).size === 1 ? d.motors[0].cart : "";
    const typeShort = { tank2: "2-motor tank", tank4: "4-motor tank", tank6: "6-motor tank", mecanum: "Mecanum" }[d.type];
    const frontName = { none: "Nothing on the front", claw: "Arm + claw", intake: "Intake rollers", manip: "Arm + intake" }[f.type];
    const nIss = issues.filter((i) => i.level !== "ok").length, worst = issues.some((i) => i.level === "error") ? "error" : nIss ? "warn" : "ok";
    const nDevices = Object.entries(devs).filter(([p]) => p !== "21").reduce((a, [, v]) => a + v.length, 0);
    const seg = (k, opts, cur) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join("")}</div>`;
    const sel = (k, opts, extra = "") => `<select data-k="${k}" ${extra}>${opts}</select>`;
    // wiring rows: every device and its port
    const wrow = (name, k, port, i, smart = true, flip = null) => `<tr><td>${name}</td><td><select data-k="${k}"${i != null ? ` data-i="${i}"` : ""} class="${bad(port)}" aria-label="${esc(name)} port">${portOpts(port, smart)}</select></td>
        <td>${flip == null ? "" : `<label class="chk" title="This motor is mounted facing the other way"><input type="checkbox" data-k="dflip" data-i="${i}"${flip ? " checked" : ""}> flipped</label>`}</td></tr>`;
    let wires = d.motors.map((m, i) => wrow(RB.ROLE_NAMES[m.role] + " motor", "dport", m.port, i, true, !!m.flipped)).join("");
    if (hasArm) { wires += wrow(arm2 ? "Arm motor (left)" : "Arm motor", "aport", f.arm.port); if (arm2) wires += wrow("Arm motor (right)", "aport2", f.arm.port2); }
    if (f.type === "claw") wires += wrow("Claw motor", "cport", f.claw.port);
    if (f.type === "intake" || f.type === "manip") wires += wrow("Intake motor", "iport", f.intake.port);
    wires += r.sensors.map((s, i) => wrow(RB.SENSOR_TYPES[s.type].label + ` (${s.mount})`, "sport", s.port, i, RB.SENSOR_TYPES[s.type].smart)).join("");
    const sensorRows = r.sensors.map((s, i) => { const t = RB.SENSOR_TYPES[s.type];
      return `<tr><td><select data-k="stype" data-i="${i}" aria-label="Sensor type">${Object.entries(RB.SENSOR_TYPES).map(([k, v]) => `<option value="${k}"${k === s.type ? " selected" : ""}>${v.label}</option>`).join("")}</select></td>
        <td><select data-k="smount" data-i="${i}" aria-label="Where it's mounted">${t.mounts.map((mt) => `<option${mt === s.mount ? " selected" : ""}>${mt}</option>`).join("")}</select></td>
        <td><button class="btn ghost" data-k="sdel" data-i="${i}" aria-label="Remove sensor" style="padding:2px 8px">✕</button></td></tr>`; }).join("");
    const armVerdict = st.arm ? (st.arm.ok ? `✓ Strong enough to lift a game piece (${st.arm.ratio.toFixed(1)}:1 gearing).` : `✗ Too weak to lift a game piece. Try a red cartridge, a bigger arm gear, or a second motor.`) : "";

    builder.innerHTML = `
      ${r.preset ? `<div class="presetbar">📌 <b>This is a preset robot.</b> Look around and drive it as much as you like. If you change anything, you'll get your own copy to edit, and the preset stays the same.</div>` : ""}
      <div class="rcard">
        <div class="diagram">${window.RobotSVG ? RobotSVG.draw(r, { dup: dupSet }) : ""}</div>
        <div class="side">
          <div class="field"><label class="lbl" for="bName">Name</label><div class="brow"><input type="text" id="bName" value="${esc(r.name)}" maxlength="40"></div></div>
          <div class="brow">${SWATCHES.map((c) => `<button class="swatch" data-k="color" data-v="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${c === r.color}"></button>`).join("")}</div>
          <div class="chips">
            <span class="chip">${st.speedFt.toFixed(1)} ft/s</span><span class="chip">${Math.round(st.push)} N push</span><span class="chip">${st.motors} motors · ${st.watts} W</span>
            <span class="chip ${worst}" data-k="gotoTest" role="button" tabindex="0">${worst === "ok" ? "✓ Ready to drive" : `${MARK[worst]} ${nIss} thing${nIss > 1 ? "s" : ""} to fix`}</span>
          </div>
          <p class="why" style="margin:0">The drawing shows your robot from above, with the port each motor and sensor plugs into. Follow the steps below to change it.</p>
        </div>
      </div>
      <div class="steps">
      ${step("drive", 1, "Drive base", `${typeShort}${d.layout === "ends" ? " with a gear train" : ""} · ${RB.WHEELS[d.wheel].label} ${d.wheelKind} wheels · ${d.driving}T→${d.driven}T`, `
        <p class="why">The drive base moves your robot around the field. More motors push harder, but each motor uses 11 W, and a robot gets 88 W in total.</p>
        <div class="field"><span class="lbl">Drivetrain</span>${seg("dtype", Object.entries(RB.DRIVE_TYPES).map(([k, v]) => [k, v.label.replace(" (drives sideways)", "")]), d.type)}</div>
        ${d.type === "tank6" ? `<div class="field"><span class="lbl">How the 6 motors connect</span>${sel("dlayout", `<option value="wheels"${d.layout !== "ends" ? " selected" : ""}>3 wheels per side, a motor on each</option><option value="ends"${d.layout === "ends" ? " selected" : ""}>2 wheels per side + a gear train (3 motor gears between)</option>`)}
          ${d.layout === "ends" ? `<p class="why">Each side: wheel gear → motor gear → motor gear → motor gear → wheel gear. Gears that touch turn opposite ways, so the <b>front and back motors are flipped</b> compared with the middle one (step 4 sets this for you).</p>` : ""}</div>` : ""}
        <div class="field"><span class="lbl">Wheels</span><div class="brow">${sel("wheel", Object.entries(RB.WHEELS).map(([k, v]) => `<option value="${k}"${k === d.wheel ? " selected" : ""}>${v.label} wheels</option>`).join(""), 'aria-label="Wheel size"')}
          ${sel("wkind", ["omni", "traction", "mecanum"].map((k) => `<option value="${k}"${k === d.wheelKind ? " selected" : ""}>${k[0].toUpperCase() + k.slice(1)}</option>`).join(""), 'aria-label="Wheel type"')}</div>
          <p class="why"><b>Bigger wheels</b> go faster; smaller ones push harder. <b>Omni</b> wheels have rollers, so the robot turns easily. <b>Traction</b> wheels grip, so they're hard to push around. <b>Mecanum</b> wheels let a mecanum drive slide sideways.</p></div>
        <div class="field"><span class="lbl">Gears</span><div class="brow"><label>Motor gear ${sel("ddriving", gearOpts(d.driving))}</label><span>→</span><label>Wheel gear ${sel("ddriven", gearOpts(d.driven))}</label></div>
          <p class="why">${d.driving}T → ${d.driven}T: the wheels turn ${ratioText(d.driving, d.driven)}. A small gear turning a big gear is slower and stronger.</p></div>
        <div class="field"><span class="lbl">Motor speed (cartridge)</span><div class="brow">${sel("dcartAll", (driveCart ? "" : `<option value="" selected>Mixed (make them all the same!)</option>`) + cartOpts(driveCart), 'aria-label="Drive motor cartridge"')}</div>
          <p class="why">The colored cartridge inside a motor sets its speed: <b>red</b> 100 RPM (strongest), <b>green</b> 200 RPM, <b>blue</b> 600 RPM (fastest). All drive motors should match.</p></div>
        ${issuesFor("drive")}`, lvl("drive"))}
      ${step("front", 2, "Arm and claw", hasArm ? `${frontName} · ${dr4b ? "DR4B lift" : chain ? "Chain lift" : "single arm"}${arm2 ? " · 2 arm motors" : ""}` : frontName, `
        <p class="why">What's on the front of your robot? An <b>arm</b> lifts things up, a <b>claw</b> grabs them, and <b>intake rollers</b> pull pieces in.</p>
        <div class="field"><span class="lbl">Front mechanism</span>${seg("ftype", [["none", "Nothing"], ["claw", "Arm + claw"], ["intake", "Intake rollers"], ["manip", "Arm + intake"]], f.type)}</div>
        ${hasArm ? `
        <div class="field"><span class="lbl">Lift style</span>${seg("lift", [["single", "Single arm"], ["dr4b", "DR4B lift"], ["chain", "Chain lift"]], dr4b ? "dr4b" : chain ? "chain" : "single")}
          <p class="why">A <b>single arm</b> swings up and forward. A <b>DR4B</b> (double reverse four-bar) has two stages that fold opposite ways. A <b>chain lift</b> rides a carriage straight up tall rails on chains — both reach really high.</p></div>
        <div class="field"><span class="lbl">Arm motors</span><div class="brow">${seg("arm2", [["0", "1 motor"], ["1", "2 motors (one each side)"]], arm2 ? "1" : "0")}${sel("acart", cartOpts(f.arm.cart), 'aria-label="Arm motor cartridge"')}</div>
          <p class="why">Heavy arms often use two motors, one on each side, so they lift twice as hard.</p></div>
        <div class="field"><span class="lbl">Arm gears and length</span><div class="brow"><label>Motor gear ${sel("adriving", gearOpts(f.arm.driving))}</label><span>→</span><label>Arm gear ${sel("adriven", gearOpts(f.arm.driven))}</label>
          <label>${dr4b ? "Bar length" : chain ? "Claw reach" : "Arm length"} <input type="number" data-k="alen" min="6" max="24" step="0.5" value="${f.arm.length}"> in</label></div>
          <p class="why">${armVerdict} Longer arms reach higher but need more strength.</p></div>` : ""}
        ${f.type === "claw" ? `<div class="field"><span class="lbl">Claw motor</span><div class="brow">${sel("ccart", cartOpts(f.claw.cart), 'aria-label="Claw motor cartridge"')}</div></div>` : ""}
        ${f.type === "intake" || f.type === "manip" ? `<div class="field"><span class="lbl">Intake motor</span><div class="brow">${sel("icart", cartOpts(f.intake.cart), 'aria-label="Intake motor cartridge"')}</div>
          <p class="why">${f.type === "manip" ? "The rollers are at the end of the arm. Spin them FORWARD with the arm down to pick up a pin or cup, and REVERSE to let go." : "Spin FORWARD to pull pieces in, REVERSE to push them out."}</p></div>` : ""}
        ${issuesFor("front")}`, hasArm ? lvl("front") : null)}
      ${step("sensors", 3, "Sensors", r.sensors.length ? r.sensors.map((s) => RB.SENSOR_TYPES[s.type].label.replace(/ (Sensor|Switch)$/, "")).join(", ") : "No sensors yet", `
        <p class="why">Sensors are your robot's senses. <b>Distance</b> measures how far away things are, <b>Optical</b> sees colors, <b>Inertial</b> knows which way the robot is facing, and <b>Bumper</b> and <b>Limit</b> switches feel when they're pressed.</p>
        ${r.sensors.length ? `<div class="wrap-x"><table class="wiring"><thead><tr><th>Sensor</th><th>Where it goes</th><th></th></tr></thead><tbody>${sensorRows}</tbody></table></div>` : ""}
        <div class="brow"><button class="btn" data-k="sadd">+ Add sensor</button></div>`)}
      ${step("wire", 4, "Plug it in", dupSet.size ? `Port ${[...dupSet].join(", ")} is used twice!` : `${nDevices} devices, each in its own port`, `
        <p class="why">Now plug every device into the Brain, just like a real robot. Each <b>Smart Port</b> (1–21) takes one motor or sensor. Bumper and limit switches go in the <b>3-wire ports</b> (A–H). The drawing above shows where each one is.</p>
        <div class="wrap-x"><table class="wiring"><thead><tr><th>Device</th><th>Port</th><th></th></tr></thead><tbody>${wires}</tbody></table></div>
        <p class="why">Tick <b>flipped</b> if a motor is mounted facing the other way. You don't need to for right-side motors: the code already handles them with <code>reversed=True</code>.</p>
        ${issuesFor("wire")}`, lvl("wire"))}
      ${step("size", 5, "Size", `${r.width} × ${r.length} in · ${r.width <= 18 && r.length <= 18 ? 'fits the 18" box' : "too big"}`, `
        <p class="why">At the start of a match, robots must fit inside an 18 × 18 × 18 inch box.</p>
        <div class="brow"><label>Width <input type="number" data-k="width" min="9" max="24" step="0.1" value="${r.width}"> in</label>
          <label>Length <input type="number" data-k="length" min="9" max="24" step="0.1" value="${r.length}"> in</label></div>
        ${issuesFor("size")}`, lvl("size"))}
      ${step("test", 6, "Test it", nIss ? `${nIss} thing${nIss > 1 ? "s" : ""} to look at` : "Everything checks out", `<div id="checks"></div>`, worst)}
      ${step("code", 7, "Use it in your code", "The setup your program needs", `
        <p class="why">Your program needs this setup so it knows what's plugged in where. It's the same code VEXcode makes on its Devices screen.</p>
        <pre class="cfg" id="cfgCode"></pre>
        <div class="brow"><button class="btn primary" id="cfgInsert">Put config into my program</button><button class="btn" id="cfgCopy">Copy</button></div>`)}
      ${step("save", 8, "Save and share", "Saved in this browser", `
        <p class="why">Your robots are saved in this browser automatically. Export a robot to keep it as a file, or to send it to a friend.</p>
        <div class="brow"><button class="btn" id="exportBtn">Export robot file</button><label class="btn" for="importFile">Import robot file</label><input type="file" id="importFile" accept=".json,application/json" hidden>
          <button class="btn ghost" id="pasteBtn">Paste robot text</button></div>
        <div id="pasteBox" hidden><textarea class="importbox" id="pasteText" placeholder="Paste a robot's text here, then press Add"></textarea><div class="brow"><button class="btn" id="pasteAdd">Add robot</button></div></div>`)}
      </div>`;
    renderChecks();
  }
  function renderChecks() {
    const st = RB.stats(robot), issues = RB.check(robot);
    $("checks").innerHTML = `<p class="why" style="margin:0">How your robot performs, and anything that breaks the rules.</p>
      <div class="stats">
        <div class="stat"><b>${st.speedFt.toFixed(1)} ft/s</b><span>top speed (${Math.round(st.speed)} mm/s)</span></div>
        <div class="stat"><b>${Math.round(st.push)} N</b><span>pushing power</span></div>
        ${st.arm ? `<div class="stat"><b>${st.arm.ok ? "✓ lifts" : "✗ too weak"}</b><span>arm ${st.arm.ratio.toFixed(2)}:1, ${Math.round(st.arm.speedDps)}°/s</span></div>` : ""}
        <div class="stat"><b>${st.watts} W</b><span>${st.motors} motors (limit 88 W)</span></div>
        <div class="stat"><b>${st.mass.toFixed(1)} kg</b><span>about ${(st.mass * 2.2).toFixed(1)} lb</span></div>
        <div class="stat"><b>${robot.width}×${robot.length}"</b><span>${robot.width <= 18 && robot.length <= 18 ? "fits the 18\" box" : "too big for 18\""}</span></div>
      </div>
      <ul class="issues">${issues.map((i) => `<li class="${i.level}">${esc(i.text)}</li>`).join("")}</ul>`;
    const cfg = $("cfgCode"); if (cfg) cfg.textContent = RB.configCode(robot);
  }
  builder.addEventListener("change", (e) => {
    const t = e.target, k = t.dataset.k, i = +t.dataset.i;
    if (t.id === "bName") return edit((r) => (r.name = t.value.trim() || "My robot"), false);
    if (!k) return;
    edit((r) => {
      const num = (v) => +v;
      switch (k) {
        case "dport": r.drive.motors[i].port = num(t.value); break;
        case "dcart": r.drive.motors[i].cart = t.value; break;
        case "dflip": r.drive.motors[i].flipped = t.checked; break;
        case "dcartAll": if (t.value) for (const m of r.drive.motors) m.cart = t.value; break;
        case "dlayout": r.drive.layout = t.value; for (const m of r.drive.motors) m.flipped = t.value === "ends" && !/M$/.test(m.role); break;
        case "wheel": r.drive.wheel = t.value; break;
        case "wkind": r.drive.wheelKind = t.value; break;
        case "ddriving": r.drive.driving = num(t.value); break;
        case "ddriven": r.drive.driven = num(t.value); break;
        case "aport": r.front.arm.port = num(t.value); break;
        case "aport2": r.front.arm.port2 = num(t.value) || 0; break;
        case "acart": r.front.arm.cart = t.value; break;
        case "adriving": r.front.arm.driving = num(t.value); break;
        case "adriven": r.front.arm.driven = num(t.value); break;
        case "alen": r.front.arm.length = Math.min(24, Math.max(6, num(t.value) || 12)); break;
        case "cport": r.front.claw.port = num(t.value); break;
        case "ccart": r.front.claw.cart = t.value; break;
        case "iport": r.front.intake.port = num(t.value); break;
        case "icart": r.front.intake.cart = t.value; break;
        case "stype": { const s = r.sensors[i]; s.type = t.value; const ty = RB.SENSOR_TYPES[s.type]; s.mount = ty.mounts[0];
          if (ty.smart && typeof s.port !== "number") s.port = 5; if (!ty.smart && typeof s.port === "number") s.port = "A"; break; }
        case "sport": r.sensors[i].port = RB.SENSOR_TYPES[r.sensors[i].type].smart ? num(t.value) : t.value; break;
        case "smount": r.sensors[i].mount = t.value; break;
        case "width": r.width = Math.min(24, Math.max(9, num(t.value) || 14)); break;
        case "length": r.length = Math.min(24, Math.max(9, num(t.value) || 15)); break;
      }
    });
  });
  builder.addEventListener("toggle", (e) => {          // remember which steps are open across re-renders
    const d = e.target; if (!d.matches || !d.matches("details.step")) return;
    if (d.open) openSteps.add(d.dataset.step); else openSteps.delete(d.dataset.step);
    store.set("openSteps", [...openSteps]);
  }, true);
  builder.addEventListener("click", (e) => {
    const g = e.target.closest('[data-k="gotoTest"]');
    if (g) { const d = builder.querySelector('details[data-step="test"]'); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const b = e.target.closest("button"); if (!b) return;
    const k = b.dataset.k;
    if (k === "color") return edit((r) => (r.color = b.dataset.v));
    if (k === "dtype") return edit((r) => {
      r.drive.type = b.dataset.v; r.drive.motors = RB.rolesFor(r.drive.type, r.drive.motors);
      if (r.drive.type === "mecanum") r.drive.wheelKind = "mecanum"; else if (r.drive.wheelKind === "mecanum") r.drive.wheelKind = "omni";
    });
    if (k === "ftype") return edit((r) => (r.front.type = b.dataset.v));
    if (k === "lift") return edit((r) => { const v = b.dataset.v;
      if (v === "dr4b") { r.front.arm.lift = "dr4b"; r.front.arm.towerHeight = r.front.arm.towerHeight || 13; }
      else if (v === "chain") { r.front.arm.lift = "chain"; r.front.arm.towerHeight = r.front.arm.towerHeight || 17; }
      else { delete r.front.arm.lift; delete r.front.arm.towerHeight; } });
    if (k === "arm2") return edit((r) => {
      if (b.dataset.v === "1") { const used = new Set(Object.keys(RB.devices(r))); r.front.arm.port2 = Array.from({ length: 20 }, (_, i) => i + 1).find((p) => !used.has(String(p))) || 0; }
      else r.front.arm.port2 = 0;
    });
    if (k === "sadd") return edit((r) => {
      const used = new Set(Object.keys(RB.devices(r)));
      const type = ["distance", "inertial", "optical", "bumper"].find((t) => !r.sensors.some((s) => s.type === t)) || "distance";
      const smart = RB.SENSOR_TYPES[type].smart;
      const port = smart ? Array.from({ length: 20 }, (_, i) => i + 1).find((p) => !used.has(String(p))) : ["A", "B", "C", "D", "E", "F", "G", "H"].find((p) => !used.has(p));
      r.sensors.push({ type, port, mount: RB.SENSOR_TYPES[type].mounts[0] });
    });
    if (k === "sdel") return edit((r) => r.sensors.splice(+b.dataset.i, 1));
    if (b.id === "cfgInsert") {
      undoCode = code.value; setCode(RB.applyConfig(code.value, robot)); renderGutter(); showTab("code");
      $("undo").hidden = false; clearTimeout(undoTimer); undoTimer = setTimeout(() => ($("undo").hidden = true), 12000);
      out(`Put "${robot.name}"'s configuration into your program.\n`, "info");
    }
    if (b.id === "cfgCopy") copyText(RB.configCode(robot), b);
    if (b.id === "exportBtn") exportRobot();
    if (b.id === "pasteBtn") { $("pasteBox").hidden = !$("pasteBox").hidden; }
    if (b.id === "pasteAdd") importText($("pasteText").value);
  });
  builder.addEventListener("change", (e) => {
    if (e.target.id !== "importFile") return;
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader(); rd.onload = () => importText(String(rd.result)); rd.readAsText(f); e.target.value = "";
  });
  function copyText(text, btn) {
    const done = () => { const old = btn.textContent; btn.textContent = "Copied"; setTimeout(() => (btn.textContent = old), 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text));
    else fallbackCopy(text);
  }
  function fallbackCopy(text) { $("pasteBox").hidden = false; const ta = $("pasteText"); ta.value = text; ta.focus(); ta.select(); out("Copy the robot text from the box in the Robot tab.\n", "info"); }
  function exportRobot() {
    const data = JSON.stringify({ roverSimRobot: 1, robot: { ...robot, preset: false } }, null, 2);
    try {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      a.download = robot.name.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").toLowerCase() + ".robot.json";
      document.body.appendChild(a); a.click(); a.remove();
      out(`Exported "${robot.name}". Look for the file in your Downloads.\n`, "info");
    } catch (e) { fallbackCopy(data); return; }
    // inside an embedded viewer downloads can be blocked: also show the text so it can be copied
    let embedded = false; try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
    if (embedded) { fallbackCopy(data); out("If no file appeared, copy the robot text from the box in the Robot tab and save it.\n", "info"); }
  }
  function importText(text) {
    try {
      const obj = JSON.parse(text); let r = obj.robot || obj;
      if (!r || typeof r !== "object" || !r.drive || typeof r.drive !== "object") throw new Error("not a robot");
      r = RB.normalize(r);
      r.id = "robot-" + Date.now().toString(36); r.preset = false; r.name = String(r.name || "Imported robot").slice(0, 40);
      myRobots.push(r); saveRobots(); selectRobot(r.id);
      $("pasteBox").hidden = true; out(`Imported "${r.name}".\n`, "info");
    } catch (e) { out("That doesn't look like a robot file. Export one from the Robot tab and try again.\n", "error"); }
  }
  $("robotSel").addEventListener("change", (e) => selectRobot(e.target.value));
  const newMenu = $("newMenu");
  newMenu.innerHTML = `<div class="small" style="padding:4px 10px">Start your new robot from:</div>` +
    Object.entries(RB.TEMPLATES).map(([k, t]) => `<button data-tpl="${k}">${esc(t.label)}<span>${esc(t.sub)}</span></button>`).join("");
  const showNewMenu = (on) => { newMenu.hidden = !on; $("robotNew").setAttribute("aria-expanded", on); if (on) newMenu.querySelector("button").focus(); };
  $("robotNew").addEventListener("click", (e) => { e.stopPropagation(); showNewMenu(newMenu.hidden); });
  newMenu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tpl]"); if (!b) return;
    const r = RB.blank("My robot " + (myRobots.length + 1), b.dataset.tpl); myRobots.push(r); saveRobots();
    openSteps.clear(); openSteps.add("drive"); store.set("openSteps", [...openSteps]);
    showNewMenu(false); selectRobot(r.id);
    out(`Made "${r.name}". Work through the steps in the Robot tab to make it yours.\n`, "info");
  });
  document.addEventListener("click", (e) => { if (!newMenu.hidden && !e.target.closest(".newwrap")) showNewMenu(false); });
  newMenu.addEventListener("keydown", (e) => { if (e.key === "Escape") { showNewMenu(false); $("robotNew").focus(); } });
  $("robotCopy").addEventListener("click", () => { const r = RB.clone(robot); r.id = "robot-" + Date.now().toString(36); r.preset = false; r.name = ("Copy of " + robot.name).slice(0, 40); myRobots.push(r); saveRobots(); selectRobot(r.id); });
  $("robotDel").addEventListener("click", () => {
    if (robot.preset) return;
    const btn = $("robotDel");
    if (btn.dataset.confirm !== "1") { btn.dataset.confirm = "1"; btn.textContent = "Really delete?"; setTimeout(() => { btn.dataset.confirm = ""; btn.textContent = "Delete"; }, 3000); return; }
    btn.dataset.confirm = ""; btn.textContent = "Delete";
    myRobots = myRobots.filter((r) => r.id !== robot.id); saveRobots(); selectRobot("preset-rover");
  });

  // ---------------------------------------------------------------- controller input
  const input = { touch: { 1: 0, 2: 0, 3: 0, 4: 0 }, keys: new Set(), btnTouch: {} };
  function setupStick(el, ax, ay) {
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
    const tg = e.target.tagName;
    if (e.target === code || tg === "SELECT" || tg === "INPUT" || tg === "TEXTAREA") return;
    if (DRIVEKEYS.includes(e.code)) { input.keys.add(e.code); e.preventDefault(); }
  });
  window.addEventListener("keyup", (e) => input.keys.delete(e.code));
  window.addEventListener("blur", () => input.keys.clear());
  function readGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = Array.from(pads || []).find((p) => p && p.connected);
    if (!gp) return null;
    const dz = (v) => (Math.abs(v) < 0.08 ? 0 : v);
    const b = (i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4));
    return { axis: { 4: dz(gp.axes[0] || 0) * 100, 3: -dz(gp.axes[1] || 0) * 100, 1: dz(gp.axes[2] || 0) * 100, 2: -dz(gp.axes[3] || 0) * 100 },
             button: { L1: b(4), L2: b(6), R1: b(5), R2: b(7), Up: b(12), Down: b(13), Left: b(14), Right: b(15), X: b(3), Y: b(2), A: b(1), B: b(0) } };
  }
  function updateController() {
    const k = input.keys, gp = readGamepad();
    const pm = (pos, neg) => (k.has(pos) ? 100 : 0) - (k.has(neg) ? 100 : 0);
    const tank = driveMode === "tank" && robot.drive.type !== "mecanum" && rt._driving;
    // arrows drive: up/down = forward/back (axis 3), left/right = turn (axis 1); W/S also drive, A/D slide (axis 4).
    // In tank mode: W/S = left side (axis 3), up/down = right side (axis 2).
    const key = tank
      ? { 3: pm("KeyW", "KeyS"), 2: pm("ArrowUp", "ArrowDown"), 1: pm("ArrowRight", "ArrowLeft"), 4: pm("KeyD", "KeyA") }
      : { 3: Math.max(-100, Math.min(100, pm("ArrowUp", "ArrowDown") + pm("KeyW", "KeyS"))), 1: pm("ArrowRight", "ArrowLeft"), 4: pm("KeyD", "KeyA"), 2: 0 };
    for (const a of [1, 2, 3, 4]) rt.ctrl.axis[a] = Math.max(-100, Math.min(100, input.touch[a] + key[a] + (gp ? gp.axis[a] : 0)));
    for (const n of ["L1", "L2", "R1", "R2", "Up", "Down", "Left", "Right", "X", "Y", "A", "B"]) {
      const kb = Object.entries(KEYMAP).some(([c, name]) => name === n && k.has(c));
      rt.ctrl.button[n] = !!(input.btnTouch[n] || kb || (gp && gp.button[n]));
    }
    document.querySelectorAll(".cbtn").forEach((b) => b.classList.toggle("on", !!rt.ctrl.button[b.dataset.b]));
    // using the controller with no program running does nothing (like a real V5): say what to do
    const active = [1, 2, 3, 4].some((a) => Math.abs(rt.ctrl.axis[a]) > 20) || Object.values(rt.ctrl.button).some(Boolean);
    if (active && !rt.running && performance.now() - (updateController.hintAt || -1e9) > 8000) {
      updateController.hintAt = performance.now();
      toast("Press Start driving first!");
      out("The controller only works while a driver program is running, just like a real V5. Open the Drive tab and press \"Start driving\" (or Run a program that reads the controller, like the Lesson 12 example).\n", "hint");
    }
    $("stickLv").textContent = `axis 3: ${Math.round(rt.ctrl.axis[3])} · axis 4: ${Math.round(rt.ctrl.axis[4])}`;
    $("stickRv").textContent = `axis 2: ${Math.round(rt.ctrl.axis[2])} · axis 1: ${Math.round(rt.ctrl.axis[1])}`;
    $("padStatus").textContent = gp ? "Game controller connected" : "Touch · mouse · keys";
    for (const [el, ax, ay] of [[$("stickL"), 4, 3], [$("stickR"), 1, 2]]) {
      if (input.touch[ax] || input.touch[ay]) continue;
      const R = el.getBoundingClientRect().width / 2 - 14;
      el.querySelector(".knob").style.transform = `translate(${(rt.ctrl.axis[ax] / 100) * R}px, ${(-rt.ctrl.axis[ay] / 100) * R}px)`;
    }
  }

  // ---------------------------------------------------------------- 3D and 2D views
  let view = store.get("view", "orbit"), v3d = null;
  try { if (window.THREE && THREE.OrbitControls) v3d = window.RoverView3D.create($("field3d")); } catch (e) { v3d = null; }
  window.roverDebug = { sim, get v3d() { return v3d; } };      // handy from the browser console (and for tests)
  if (!v3d) { view = "2d"; $("view-orbit").disabled = true; $("view-chase").disabled = true; }
  function setView(v) {
    view = v; store.set("view", v);
    for (const n of ["orbit", "chase", "2d"]) $("view-" + n).setAttribute("aria-pressed", n === v);
    $("field3d").hidden = v === "2d"; $("field").hidden = v !== "2d";
    if (v3d && v !== "2d") v3d.setMode(v);
    $("camReset").hidden = v !== "orbit"; $("camClose").hidden = v === "2d";
    if (typeof fitField === "function") setTimeout(fitField, 0);
  }
  for (const n of ["orbit", "chase", "2d"]) $("view-" + n).addEventListener("click", () => setView(n));
  $("camReset").addEventListener("click", () => v3d && v3d.resetCamera());
  $("camClose").addEventListener("click", () => { if (!v3d) return; if (view !== "orbit") setView("orbit"); setTimeout(() => v3d.closeUp(), 50); });
  if (showTeam && v3d) setTimeout(() => { if (view !== "orbit") setView("orbit"); v3d.closeUp(); toast("Here's the A4V robot! Pick other robots in the Robot tab."); }, 600);
  for (const c of [$("field"), $("field3d")]) c.addEventListener("pointerdown", () => c.focus({ preventScroll: true }));

  const fc = $("field"), fx = fc.getContext("2d");
  let theme = {};
  function readTheme() { const cs = getComputedStyle(document.documentElement); for (const k of ["tile-a", "tile-b", "seam", "wall"]) theme[k] = cs.getPropertyValue("--" + k).trim(); }
  readTheme();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", readTheme);
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  function sizeCanvas() { const r = fc.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2.5); const w = Math.max(200, Math.round((r.width || 400) * dpr)); if (fc.width !== w) { fc.width = w; fc.height = w; } }
  new ResizeObserver(sizeCanvas).observe(fc);
  function draw2D() {
    sizeCanvas();
    const W = fc.width, k = W / FIELD, X = (x) => x * k, Y = (y) => (FIELD - y) * k;
    fx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { fx.fillStyle = (i + j) % 2 ? theme["tile-a"] : theme["tile-b"]; fx.fillRect(X(i * TILE), Y((j + 1) * TILE), TILE * k + 1, TILE * k + 1); }
    fx.strokeStyle = theme.seam; fx.lineWidth = Math.max(1, W / 500);
    for (let i = 1; i < 6; i++) { fx.beginPath(); fx.moveTo(X(i * TILE), 0); fx.lineTo(X(i * TILE), W); fx.moveTo(0, Y(i * TILE)); fx.lineTo(W, Y(i * TILE)); fx.stroke(); }
    for (const t of sim.allianceTiles || []) { fx.fillStyle = (t.color === "red" ? "rgba(229,57,53," : "rgba(30,136,229,") + "0.2)"; fx.fillRect(X(t.x), Y(t.y + t.h), t.w * k, t.h * k); }
    for (const z of sim.zones) {
      const col = z.color === "RED" ? "rgba(229,57,53," : z.color === "BLUE" ? "rgba(30,136,229," : z.color === "PARK" ? "rgba(255,179,0," : "rgba(255,255,255,";
      fx.fillStyle = col + "0.28)"; fx.fillRect(X(z.x), Y(z.y + z.h), z.w * k, z.h * k);
      fx.strokeStyle = col + "0.9)"; fx.lineWidth = Math.max(2, W / 260); fx.setLineDash([W / 90, W / 140]); fx.strokeRect(X(z.x), Y(z.y + z.h), z.w * k, z.h * k); fx.setLineDash([]);
      fx.fillStyle = "rgba(20,28,32,.75)"; fx.font = `600 ${Math.max(10, W / 48)}px Fredoka, system-ui, sans-serif`; fx.textAlign = "center"; fx.textBaseline = "middle"; fx.fillText(z.label, X(z.x + z.w / 2), Y(z.y + z.h / 2));
    }
    for (const w of sim.walls) { fx.fillStyle = theme.wall; fx.fillRect(X(w.x), Y(w.y + w.h), w.w * k, w.h * k); }
    if (sim.midfield) {
      const mf = sim.midfield;
      fx.strokeStyle = "rgba(255,255,255,.9)"; fx.lineWidth = Math.max(2, W / 250); fx.strokeRect(X(mf.x), Y(mf.y + mf.h), mf.w * k, mf.h * k);
      fx.setLineDash([W / 100, W / 120]); fx.beginPath(); fx.moveTo(X(sim.autonLine), 0); fx.lineTo(X(sim.autonLine), W); fx.stroke(); fx.setLineDash([]);
      for (const g of sim.goals) {
        fx.fillStyle = g.color === "red" ? "#e53935" : g.color === "blue" ? "#1e88e5" : "#616161";
        fx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; const px = X(g.x) + Math.cos(a) * g.r * k, py = Y(g.y) + Math.sin(a) * g.r * k; i ? fx.lineTo(px, py) : fx.moveTo(px, py); } fx.closePath(); fx.fill();
        fx.fillStyle = "#fff"; fx.font = `700 ${Math.max(9, W / 60)}px Fredoka, system-ui, sans-serif`; fx.textAlign = "center"; fx.textBaseline = "middle";
        fx.fillText(`${g.stack.length}/${g.cap}`, X(g.x), Y(g.y));
      }
      for (const t of sim.toggles) { fx.fillStyle = t.state === "red" ? "#e53935" : t.state === "blue" ? "#1e88e5" : "#fdd835"; fx.fillRect(X(t.x) - 100 * k, Y(t.y) - 45 * k, 200 * k, 90 * k); fx.strokeStyle = "#263238"; fx.lineWidth = 2; fx.strokeRect(X(t.x) - 100 * k, Y(t.y) - 45 * k, 200 * k, 90 * k); }
    }
    if ($("optTrail").checked && sim.trail.length > 1) {
      fx.strokeStyle = "rgba(255,179,0,.85)"; fx.lineWidth = Math.max(2, W / 300); fx.setLineDash([W / 160, W / 220]);
      fx.beginPath(); sim.trail.forEach((p, i) => (i ? fx.lineTo(X(p.x), Y(p.y)) : fx.moveTo(X(p.x), Y(p.y)))); fx.lineTo(X(sim.robot.x), Y(sim.robot.y)); fx.stroke(); fx.setLineDash([]);
    }
    const HALF = { red: "#e53935", blue: "#1e88e5", yellow: "#fdd835" };
    const drawCube = (c, lift) => {
      const x = X(c.x), y = Y(c.y);
      if (c.kind === "pin") {
        const h = window.RoverSim.PIN_HALVES[c.color], R = 26 * k * (1 + lift * 0.003);
        fx.fillStyle = HALF[h[0]]; fx.beginPath(); fx.arc(x, y, R, Math.PI / 2, Math.PI * 1.5); fx.fill();
        fx.fillStyle = HALF[h[1]]; fx.beginPath(); fx.arc(x, y, R, -Math.PI / 2, Math.PI / 2); fx.fill();
        fx.strokeStyle = "rgba(0,0,0,.45)"; fx.lineWidth = Math.max(1, W / 600); fx.beginPath(); fx.arc(x, y, R, 0, Math.PI * 2); fx.stroke();
        return;
      }
      if (c.kind === "cup") {
        const R = 40 * k;
        fx.fillStyle = c.side === "solid" ? "#78909c" : "rgba(227,242,253,.85)"; fx.beginPath(); fx.arc(x, y, R, 0, Math.PI * 2); fx.fill();
        fx.strokeStyle = "rgba(0,0,0,.4)"; fx.lineWidth = Math.max(1, W / 600); fx.stroke();
        fx.beginPath(); fx.arc(x, y, R * 0.45, 0, Math.PI * 2); fx.stroke();
        return;
      }
      if (c.kind === "cone") {                 // top-down cone: concentric rings
        const R = 44 * k, col = HALF[c.color] || "#fb8c00";
        fx.fillStyle = col; fx.beginPath(); fx.arc(x, y, R, 0, Math.PI * 2); fx.fill();
        fx.strokeStyle = "rgba(0,0,0,.4)"; fx.lineWidth = Math.max(1, W / 600); fx.stroke();
        fx.fillStyle = "rgba(255,255,255,.85)"; fx.beginPath(); fx.arc(x, y, R * 0.6, 0, Math.PI * 2); fx.fill();
        fx.fillStyle = col; fx.beginPath(); fx.arc(x, y, R * 0.3, 0, Math.PI * 2); fx.fill();
        return;
      }
      const s = CUBE * k * (1 + lift * 0.0025);
      fx.fillStyle = COLORS[c.color].rgb; fx.beginPath(); fx.roundRect(x - s / 2, y - s / 2, s, s, s * 0.18); fx.fill();
      fx.strokeStyle = "rgba(0,0,0,.35)"; fx.lineWidth = Math.max(1, W / 500); fx.stroke();
    };
    for (const c of sim.cubes) if (c !== sim.robot.held && !c.stored && c.goal == null) drawCube(c, 0);
    for (const op of sim.opponents) {
      fx.save(); fx.translate(X(op.x), Y(op.y)); fx.rotate((op.h * Math.PI) / 180);
      fx.fillStyle = "#1e88e5"; fx.strokeStyle = "#0d47a1"; fx.lineWidth = 3; fx.beginPath(); fx.roundRect(-op.hw * k, -op.hl * k, op.hw * 2 * k, op.hl * 2 * k, 10 * k); fx.fill(); fx.stroke();
      fx.fillStyle = "#fff"; fx.beginPath(); fx.moveTo(0, -op.hl * k + 4); fx.lineTo(14 * k, -op.hl * k + 30 * k); fx.lineTo(-14 * k, -op.hl * k + 30 * k); fx.fill();
      fx.restore();
    }
    if ($("optBeam").checked) for (const s of robot.sensors) {
      if (s.type !== "distance") continue;
      sim.distance(s.port); const b = sim.beams[s.port]; if (!b) continue;
      fx.strokeStyle = b.hit ? "rgba(229,57,53,.9)" : "rgba(229,57,53,.35)"; fx.lineWidth = Math.max(1.5, W / 450); fx.setLineDash([W / 120, W / 160]);
      fx.beginPath(); fx.moveTo(X(b.x1), Y(b.y1)); fx.lineTo(X(b.x2), Y(b.y2)); fx.stroke(); fx.setLineDash([]);
    }
    // robot (local frame: forward = up the screen = -y)
    const r = sim.robot, hw = sim.hw, hl = sim.hl, wd = sim.geo.wheelD;
    fx.save(); fx.translate(X(r.x), Y(r.y)); fx.rotate((r.h * Math.PI) / 180); fx.scale(k, k);
    const spots = robot.drive.type === "tank6" ? [-1, 0, 1] : [-1, 1];
    fx.fillStyle = "#212121";
    for (const s of [-1, 1]) for (const z of spots) { fx.beginPath(); fx.roundRect(s > 0 ? hw + 2 : -hw - 30, z * (hl - wd / 2 - 15) - wd / 2, 28, wd, 8); fx.fill(); }
    fx.fillStyle = "#b0bec5"; fx.strokeStyle = robot.color; fx.lineWidth = 10;
    fx.beginPath(); fx.roundRect(-hw, -hl, hw * 2, hl * 2, 22); fx.fill(); fx.stroke();
    fx.fillStyle = "#263238"; fx.beginPath(); fx.roundRect(-70, -30, 140, 110, 14); fx.fill();
    fx.fillStyle = "#9fe3ee"; fx.beginPath(); fx.roundRect(-58, -20, 116, 82, 8); fx.fill();
    if (robot.front.type === "claw") {
      const straightUp = RB.tallLift(robot.front.arm);       // a DR4B or chain lift raises straight up, so the claw doesn't move forward
      const reach = straightUp ? 150 : 150 + r.arm * 0.6, tip = -(hl + reach - 120), open = (1 - r.claw) * 0.9;
      fx.fillStyle = "#cfd8dc"; fx.strokeStyle = "#607d8b"; fx.lineWidth = 5; fx.beginPath(); fx.roundRect(-18, tip, 36, reach - 40, 8); fx.fill(); fx.stroke();
      fx.strokeStyle = "#424242"; fx.lineWidth = 16; fx.lineCap = "round";
      for (const g of [-1, 1]) { fx.beginPath(); fx.moveTo(g * 16, tip + 10); fx.lineTo(g * (30 + open * 60), tip - 60); fx.lineTo(g * (22 + open * 34), tip - 105); fx.stroke(); }
    }
    if (robot.front.type === "intake") { fx.fillStyle = "#2e7d32"; fx.beginPath(); fx.roundRect(-hw * 0.7, -hl - 60, hw * 1.4, 40, 14); fx.fill(); }
    if (robot.front.type === "manip") {
      const reach = 160 + r.arm * 0.6, tip = -(hl + reach - 120);
      fx.fillStyle = "#cfd8dc"; fx.strokeStyle = "#607d8b"; fx.lineWidth = 5; fx.beginPath(); fx.roundRect(-22, tip, 44, reach - 40, 8); fx.fill(); fx.stroke();
      fx.fillStyle = "#2e7d32"; fx.beginPath(); fx.roundRect(-70, tip - 40, 140, 36, 12); fx.fill();
    }
    if (robot.sensors.some((s) => (s.type === "bumper" || s.type === "limit") && s.mount === "front")) { fx.fillStyle = sim.bumper() ? "#ffb300" : "#546e7a"; fx.fillRect(-hw + 10, -hl - 14, hw * 2 - 20, 12); }
    fx.fillStyle = "#ff7043"; fx.beginPath(); fx.moveTo(0, -hl + 6); fx.lineTo(18, -hl + 34); fx.lineTo(-18, -hl + 34); fx.fill();
    fx.restore();
    if (r.held) drawCube(r.held, 10 + r.arm);
  }

  // ---------------------------------------------------------------- devices panel (like the Brain's Devices screen)
  const ro = $("readouts");
  const fmt = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : "—");
  function renderDevices() {
    const map = RB.devices(robot), rows = [];
    const ports = Object.keys(map).sort((a, b) => (isNaN(a) ? 100 + a.charCodeAt(0) : +a) - (isNaN(b) ? 100 + b.charCodeAt(0) : +b));
    for (const p of ports) {
      const d = map[p][0], label = isNaN(p) ? "3-wire " + p : "Port " + p;
      let what = "", val = "";
      if (map[p].length > 1) { what = "⚠ " + map[p].length + " devices!"; val = "unplug one"; }
      else if (d.kind === "radio") { what = "Radio"; val = "linked"; }
      else if (d.kind === "motor") {
        const name = d.group === "drive" ? RB.ROLE_NAMES[d.role] : d.group[0].toUpperCase() + d.group.slice(1);
        what = `${name} motor <span style="color:${{ red: "#e53935", green: "#43a047", blue: "#1e88e5" }[d.cart]}">●</span>`;
        const m = sim.motors[p]; val = `${fmt(sim.motorGet(+p, "pos"))}° · ${fmt(sim.motorGet(+p, "vel"))}%${m && m.temp > 55 ? " · hot!" : ""}`;
      } else if (d.kind === "sensor") {
        what = RB.SENSOR_TYPES[d.type].label + ` (${d.mount})`;
        if (d.type === "distance") { const v = sim.distance(isNaN(p) ? p : +p); val = v >= 9999 ? "nothing" : fmt(v) + " mm"; }
        if (d.type === "optical") val = sim.optical("near", +p) ? sim.optical("color", +p).toLowerCase() : "nothing near";
        if (d.type === "inertial") val = sim.inertialGet("calibrating", +p) ? "calibrating…" : fmt(sim.heading(), 1) + "°";
        if (d.type === "bumper" || d.type === "limit") val = sim.bumper(p) ? "PRESSED" : "released";
      }
      rows.push(`<dt>${label} · ${what}</dt><dd>${val}</dd>`);
    }
    if (robot.front.type === "claw") rows.push(`<dt class="grp eyebrow">Arm and claw</dt>`, `<dt>Arm angle</dt><dd>${fmt(sim.robot.arm)}°</dd>`,
      `<dt>Claw</dt><dd>${sim.robot.held ? "holding " + sim.robot.held.color.toLowerCase() : sim.robot.claw > 0.7 ? "closed" : sim.robot.claw < 0.35 ? "open" : "half open"}</dd>`);
    if (robot.front.type === "intake" || robot.front.type === "manip") rows.push(`<dt class="grp eyebrow">${robot.front.type === "manip" ? "Arm + intake" : "Intake"}</dt>`,
      ...(robot.front.type === "manip" ? [`<dt>Arm angle</dt><dd>${fmt(sim.robot.arm)}°</dd>`] : []),
      `<dt>Holding</dt><dd>${sim.robot.stored.length ? sim.robot.stored.map((c) => sim.pieceName(c)).join(", ") : "nothing"}</dd>`);
    ro.innerHTML = rows.join("");
    const sc = sim.score();
    $("score").hidden = !sc;
    if (sc) $("score").textContent = `Score ${sc.total} · base ${sc.base} · color ${sc.color} · auton bonus ${sc.auton} · ${sc.parked ? "parked" : "not parked"}`;
  }


  // ---------------------------------------------------------------- competition panel (Override)
  const compCard = $("compCard");
  let finalScore = null, compMode = null;
  sim.aiLevel = store.get("ai", "medium"); $("aiLevel").value = sim.aiLevel;
  $("aiLevel").addEventListener("change", (e) => { store.set("ai", e.target.value); rt.stop(true); sim.noOpponents = false; sim.setAI(e.target.value); finalScore = null; });
  function hasCompetition(src) { return /Competition\s*\(/.test(src); }
  function startMatch(kind) {
    finalScore = null; compMode = kind;
    if (sim.scenarioKey !== "override") setScenario("override");
    sim.noOpponents = kind !== "match";
    sim.load("override");
    const src = code.value;
    if (kind === "match") {
      const prog = hasCompetition(src) ? src : RB.competitionProgram(robot, driveMode);
      if (!hasCompetition(src)) out("Your program has no Competition(...), so this match uses a driving-only program: drive with the controller.\n", "info");
      screenReset(); out(`\n— Practice match: "${robot.name}" vs ${sim.aiLevel === "off" ? "no opponent" : sim.aiLevel + " computer opponent"} —\n`, "info");
      rt.run(prog, {});
    } else if (kind === "driver") {
      screenReset(); out(`\n— Driver Skills (60 s): "${robot.name}" —\n`, "info");
      rt.run(RB.driveProgram(robot, driveMode), { timeLimit: { phase: "driver", secs: 60 } });
      $("controller").focus({ preventScroll: true });
    } else {
      screenReset(); out(`\n— Autonomous Coding Skills (60 s): "${robot.name}" —\n`, "info");
      rt.run(src, hasCompetition(src) ? { phases: [{ name: "auton", fn: "auton", secs: 60 }] } : { timeLimit: { phase: "auton", secs: 60 } });
    }
    status("running");
  }
  $("matchBtn").addEventListener("click", () => startMatch("match"));
  $("dskillsBtn").addEventListener("click", () => startMatch("driver"));
  $("askillsBtn").addEventListener("click", () => startMatch("auto"));
  $("compStop").addEventListener("click", () => { rt.stop(); compMode = null; out("Stopped.\n", "info"); });
  rt.hooks.matchOver = () => {
    const sc = sim.overrideScore(); finalScore = sc;
    if (compMode === "match") out(`Match over! Red ${sc.red.total} – Blue ${sc.blue.total}. ${sc.red.total > sc.blue.total ? "Red wins! 🎉" : sc.red.total < sc.blue.total ? "Blue wins this time." : "It's a tie."}\n`, "info");
    else if (compMode) out(`Time's up! Your ${compMode === "driver" ? "Driver" : "Autonomous"} Skills practice score: ${sc.red.total}.\n`, "info");
    compMode = null;
  };
  function renderComp() {
    compCard.hidden = sim.scenarioKey !== "override";
    if (compCard.hidden) return;
    const sc = finalScore || sim.overrideScore();
    const row = (label, r, b) => `<tr><td>${label}</td><td class="r">${r}</td><td class="b">${b}</td></tr>`;
    $("scoreboard").innerHTML = `
      <div class="sb red"><span>RED</span><b>${sc.red.total}</b></div>
      <div class="sb blue"><span>BLUE</span><b>${sc.blue.total}</b></div>`;
    $("scoreRows").innerHTML = row("Pin halves (5 each)", sc.red.pins, sc.blue.pins) + row("Yellow halves (toggles)", sc.red.yellow, sc.blue.yellow) +
      row("Midfield (8 per robot)", sc.red.park, sc.blue.park) + row("Autonomous bonus", sc.red.auto, sc.blue.auto);
    $("compNote").textContent = finalScore ? "Final score of the last run." : sim.phase ? "Live score." : "Live score (midfield counts robots inside it right now).";
  }

  // ---------------------------------------------------------------- layout: panels, focus mode, fullscreen
  const grid = document.querySelector("main.grid"), app = document.querySelector(".app");
  const ctlEl = $("controller"), ctlHome = ctlEl.parentElement;
  let layout = Object.assign({ left: true, right: true, focus: false, overlay: true }, store.get("layout", {}));
  let autoOverlay = false;      // controller floated over the field while driving, because its usual spot is off screen (e.g. iPad)
  function applyLayout() {
    const left = layout.focus ? false : layout.left, right = layout.focus ? false : layout.right;
    grid.classList.toggle("hide-left", !left); grid.classList.toggle("hide-right", !right); grid.classList.toggle("focus", layout.focus);
    $("panelLeft").setAttribute("aria-pressed", left); $("panelRight").setAttribute("aria-pressed", right);
    $("focusBtn").setAttribute("aria-pressed", layout.focus);
    $("focusBtn").lastChild.textContent = layout.focus ? "Exit focus" : "Focus field";
    $("ctlToggle").hidden = !(layout.focus || autoOverlay); $("ctlToggle").setAttribute("aria-pressed", layout.focus ? layout.overlay : autoOverlay);
    const overlayOn = (layout.focus && layout.overlay) || (!layout.focus && autoOverlay);
    $("ctlOverlay").hidden = !overlayOn;
    if (overlayOn && ctlEl.parentElement !== $("ctlOverlay")) $("ctlOverlay").appendChild(ctlEl);
    if (!overlayOn && ctlEl.parentElement !== ctlHome) ctlHome.appendChild(ctlEl);
    store.set("layout", layout);
    fitField();
  }
  // in focus mode, make the field exactly as tall as the space left on screen (works in any orientation)
  function fitField() {
    const c3 = $("field3d"), c2 = $("field");
    if (!layout.focus) { c3.style.height = ""; c2.style.width = ""; return; }
    const el = view === "2d" ? c2 : c3;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const h = Math.max(300, Math.floor(window.innerHeight - top - 14));
    c3.style.height = h + "px";
    c2.style.width = Math.min(c2.parentElement.clientWidth - 20, h) + "px";
  }
  window.addEventListener("resize", () => requestAnimationFrame(fitField));
  window.addEventListener("orientationchange", () => setTimeout(fitField, 300));
  document.addEventListener("fullscreenchange", () => setTimeout(fitField, 100));
  document.addEventListener("webkitfullscreenchange", () => setTimeout(fitField, 100));
  $("panelLeft").addEventListener("click", () => { if (layout.focus) layout.focus = false; layout.left = !grid.classList.contains("hide-left") ? false : true; applyLayout(); });
  $("panelRight").addEventListener("click", () => { if (layout.focus) layout.focus = false; layout.right = !grid.classList.contains("hide-right") ? false : true; applyLayout(); });
  $("focusBtn").addEventListener("click", () => { layout.focus = !layout.focus; applyLayout(); if (!layout.focus) exitFullscreen(); });
  $("ctlToggle").addEventListener("click", () => { if (layout.focus) layout.overlay = !layout.overlay; else autoOverlay = !autoOverlay; applyLayout(); });
  // after Start driving: if the on-screen controller is off screen and it isn't already over the field, float it over the field
  function showControllerForDriving() {
    if (layout.focus || ctlEl.parentElement === $("ctlOverlay")) return;
    const r = ctlEl.getBoundingClientRect(), vis = r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight;
    if (!vis) { autoOverlay = true; applyLayout(); }
  }
  function exitFullscreen() { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
  $("fsBtn").addEventListener("click", () => {
    const d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) { exitFullscreen(); return; }
    layout.focus = true; applyLayout();
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { toast("Fullscreen isn't available here, but focus mode is on"); return; }
    try { const r = req.call(el); if (r && r.catch) r.catch(() => toast("Fullscreen isn't available here, but focus mode is on")); } catch (e) { toast("Fullscreen isn't available here, but focus mode is on"); }
  });
  const onFs = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement); app.classList.toggle("is-fullscreen", on); $("fsBtn").textContent = on ? "Exit fullscreen" : "Fullscreen"; };
  document.addEventListener("fullscreenchange", onFs); document.addEventListener("webkitfullscreenchange", onFs);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && layout.focus && !(document.fullscreenElement || document.webkitFullscreenElement)) { layout.focus = false; applyLayout(); } });
  // quick actions above the field
  $("quickDrive").addEventListener("click", () => $("driveBtn").click());
  $("quickStop").addEventListener("click", () => { rt.stop(); rt._driving = false; $("driveBtn").textContent = "Start driving"; compMode = null; out("Stopped.\n", "info"); });
  $("quickMatch").addEventListener("click", () => startMatch("match"));
  function renderQuick() {
    if (autoOverlay && !(rt.running && rt._driving)) { autoOverlay = false; applyLayout(); }   // driving stopped: put the controller back
    $("quickDrive").textContent = rt.running && rt._driving ? "Stop driving" : "Start driving";
    $("quickMatch").hidden = sim.scenarioKey !== "override";
    const ms = $("miniScore");
    ms.hidden = !(layout.focus && sim.scenarioKey === "override");
    if (!ms.hidden) { const sc = finalScore || sim.overrideScore(); ms.innerHTML = `<span class="r">RED ${sc.red.total}</span><span class="b">BLUE ${sc.blue.total}</span>`; }
  }
  // ---------------------------------------------------------------- main loop
  let last = performance.now(), tick = 0, toastTimer = null;
  function toast(t) { $("toast").textContent = t; const p = $("toast").parentElement; p.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => p.classList.remove("show"), 1600); }
  function frame(now) {
    let dt = Math.min(0.05, (now - last) / 1000); last = now;
    updateController();
    while (dt > 1e-6) { const s = Math.min(dt, 0.004); sim.step(s); dt -= s; }
    rt.tick();
    for (const e of sim.events) {
      if (e.type === "hint") out("Hint: " + e.data + "\n", "hint");
      if (e.type === "warn") out("Warning: " + e.data + "\n", "hint");
      if (e.type === "grab") toast("Got a " + e.data.toLowerCase());
      if (e.type === "drop") toast("Let go of the " + e.data.toLowerCase());
    }
    sim.events = [];
    if (view === "2d" || !v3d) draw2D();
    else v3d.update(sim, { trail: $("optTrail").checked, beam: $("optBeam").checked, follow: $("optFollow").checked });
    if (++tick % 6 === 0) { renderDevices(); renderComp(); renderQuick(); }
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- start
  sim.realism = store.get("realism", true); $("realism").checked = sim.realism;
  scSel.value = sim.scenarioKey; $("scenarioDesc").textContent = sim.scenario.desc;
  code.value = store.get("code", EXAMPLES.find((x) => x.id === "square").code);
  // first visit with the A4V robot: if the editor only holds an example (not the kid's own code), give it a matching drive program
  if (showTeam && (store.get("code", null) == null || EXAMPLES.some((x) => x.code === code.value))) setCode(RB.driveProgram(robot, "arcade"));
  renderGutter(); screenReset(); ctrlScreen("clear"); status("ready");
  renderRobotList(); renderBuilder(); renderKeys(); setView(view); applyLayout();
  showTab(store.get("tab", "code"));
  if (!window.Sk) out("Python couldn't load (Skulpt didn't download). Check your internet connection and reload the page.\n", "error");
  else out(`Welcome! You're using "${robot.name}". Build your own robot in the Robot tab, pick an example, or write a program, then press Run (⌘/Ctrl + Enter).\n`, "info");
  if (!v3d) out("3D isn't available in this browser, so you're seeing the 2D map.\n", "info");
  requestAnimationFrame(frame);
})();
