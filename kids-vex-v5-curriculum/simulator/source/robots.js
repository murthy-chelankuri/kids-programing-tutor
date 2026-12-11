/* Rover Simulator: robot designs (parts, presets, checks, stats, and VEXcode config code). */
(function (root) {
  const IN = 25.4;
  const WHEELS = { "2.75": { travel: 219.44, label: '2.75"' }, "3.25": { travel: 259.34, label: '3.25"' }, "4": { travel: 319.19, label: '4"' } };
  const CARTS = {
    red: { rpm: 100, torque: 2.1, gs: "RATIO_36_1", label: "Red 36:1 (100 RPM)" },
    green: { rpm: 200, torque: 1.05, gs: "RATIO_18_1", label: "Green 18:1 (200 RPM)" },
    blue: { rpm: 600, torque: 0.35, gs: "RATIO_6_1", label: "Blue 6:1 (600 RPM)" },
  };
  const GEARS = [12, 36, 48, 60, 72, 84];
  const DRIVE_TYPES = {
    tank2: { label: "2-motor tank", roles: ["L", "R"] },
    tank4: { label: "4-motor tank", roles: ["LF", "LB", "RF", "RB"] },
    tank6: { label: "6-motor tank", roles: ["LF", "LM", "LB", "RF", "RM", "RB"] },
    mecanum: { label: "Mecanum (drives sideways)", roles: ["FL", "FR", "BL", "BR"] },
  };
  const ROLE_NAMES = { L: "Left drive", R: "Right drive", LF: "Left front", LM: "Left middle", LB: "Left back", RF: "Right front", RM: "Right middle", RB: "Right back",
                       FL: "Front left", FR: "Front right", BL: "Back left", BR: "Back right" };
  const VAR_NAMES = { L: "left_motor", R: "right_motor", LF: "left_front", LM: "left_middle", LB: "left_back", RF: "right_front", RM: "right_middle", RB: "right_back",
                      FL: "front_left", FR: "front_right", BL: "back_left", BR: "back_right" };
  const SENSOR_TYPES = {
    distance: { label: "Distance Sensor", smart: true, mounts: ["front", "back", "left", "right"], cls: "Distance", var: "distance" },
    optical: { label: "Optical Sensor", smart: true, mounts: ["claw", "front"], cls: "Optical", var: "optical" },
    inertial: { label: "Inertial Sensor", smart: true, mounts: ["center"], cls: "Inertial", var: "inertial" },
    bumper: { label: "Bumper Switch", smart: false, mounts: ["front", "back"], cls: "Bumper", var: "bumper" },
    limit: { label: "Limit Switch", smart: false, mounts: ["front", "back"], cls: "Limit", var: "limit" },
  };
  const hasArm2 = (r) => (r.front.type === "claw" || r.front.type === "manip") && !!r.front.arm.port2;
  const side = (role) => (role[0] === "L" || role === "FL" || role === "BL" ? "L" : "R");
  // a "tall lift" raises the load straight up (either a DR4B or a vertical chain lift), as opposed to a single swinging arm
  const tallLift = (a) => !!a && (a.lift === "dr4b" || a.lift === "chain");

  // ---------------------------------------------------------------- presets
  const PRESETS = [
    { id: "preset-rover", preset: true, name: "Rover (course robot)", color: "#1e88e5", width: 14.4, length: 15.7,
      drive: { type: "tank2", wheel: "4", wheelKind: "omni", driving: 36, driven: 36,
               motors: [{ role: "L", port: 1, cart: "green", flipped: false }, { role: "R", port: 10, cart: "green", flipped: false }] },
      front: { type: "claw", arm: { port: 8, cart: "green", driving: 12, driven: 84, length: 13 }, claw: { port: 3, cart: "green" }, intake: { port: 4, cart: "blue" } },
      sensors: [{ type: "distance", port: 5, mount: "front" }, { type: "optical", port: 6, mount: "claw" }, { type: "inertial", port: 7, mount: "center" }, { type: "bumper", port: "A", mount: "front" }] },
    { id: "preset-speedbot", preset: true, name: "Speedbot (4-motor, geared fast)", color: "#e53935", width: 15, length: 15,
      drive: { type: "tank4", wheel: "3.25", wheelKind: "omni", driving: 36, driven: 48,
               motors: [{ role: "LF", port: 1, cart: "blue", flipped: false }, { role: "LB", port: 2, cart: "blue", flipped: false },
                        { role: "RF", port: 9, cart: "blue", flipped: false }, { role: "RB", port: 10, cart: "blue", flipped: false }] },
      front: { type: "intake", arm: { port: 8, cart: "red", driving: 12, driven: 60, length: 12 }, claw: { port: 3, cart: "green" }, intake: { port: 4, cart: "blue" } },
      sensors: [{ type: "inertial", port: 7, mount: "center" }, { type: "distance", port: 5, mount: "front" }, { type: "optical", port: 6, mount: "front" }] },
    { id: "preset-team", preset: true, name: "A4V robot (3 motors + 2 wheels per side, gear drive)", team: "A4V", color: "#b0bec5", width: 17, length: 15.25,
      drive: { type: "tank6", layout: "ends", wheel: "4", wheelKind: "omni", driving: 60, driven: 60,
               // gear train: wheel gear - motor gear - motor gear - motor gear - wheel gear. Meshing gears turn
               // opposite ways, so the front and back motor gears spin backwards compared with the wheels.
               motors: [{ role: "LF", port: 1, cart: "green", flipped: true }, { role: "LM", port: 2, cart: "green", flipped: false }, { role: "LB", port: 3, cart: "green", flipped: true },
                        { role: "RF", port: 8, cart: "green", flipped: true }, { role: "RM", port: 9, cart: "green", flipped: false }, { role: "RB", port: 10, cart: "green", flipped: true }] },
      front: { type: "claw", arm: { port: 11, port2: 12, cart: "green", driving: 12, driven: 84, length: 12, lift: "dr4b", towerHeight: 13 },
               claw: { port: 13, cart: "green" }, intake: { port: 14, cart: "green" } },
      sensors: [] },
    // The A4V final build from the team's photos/video: 4-motor geared tank drive (2 wheels per side), a tall vertical
    // chain lift (2 motors) that rides a carriage straight up, with a rubber-band claw on the front. The robot also has
    // a toggle motor on P9, but the front models a lift + claw only, so that motor is left off this design.
    { id: "preset-team-final", preset: true, name: "A4V robot — final build (4-motor, twin lift + claw)", team: "A4V", color: "#78909c", width: 16, length: 16,
      // Matches the team's real robot and its final-competition.py code: 3.25" omni, 1:1 drive on green 18:1 motors,
      // and a red 36:1 cartridge on the two lift motors, so distances and lift heights in the sim match the field.
      drive: { type: "tank4", wheel: "3.25", wheelKind: "omni", driving: 36, driven: 36,
               motors: [{ role: "LF", port: 1, cart: "green", flipped: false }, { role: "LB", port: 2, cart: "green", flipped: false },
                        { role: "RF", port: 3, cart: "green", flipped: false }, { role: "RB", port: 4, cart: "green", flipped: false }] },
      front: { type: "claw", arm: { port: 5, port2: 6, cart: "red", driving: 12, driven: 84, length: 13, lift: "chain", towerHeight: 17 },
               claw: { port: 7, cart: "green" }, intake: { port: 8, cart: "green" } },
      sensors: [] },
    { id: "preset-override", preset: true, name: "Override bot (pins and cups)", color: "#e53935", width: 15, length: 16,
      drive: { type: "tank4", wheel: "3.25", wheelKind: "omni", driving: 36, driven: 48,
               motors: [{ role: "LF", port: 1, cart: "blue", flipped: false }, { role: "LB", port: 2, cart: "blue", flipped: false },
                        { role: "RF", port: 9, cart: "blue", flipped: false }, { role: "RB", port: 10, cart: "blue", flipped: false }] },
      front: { type: "manip", arm: { port: 8, cart: "red", driving: 12, driven: 60, length: 14 }, claw: { port: 3, cart: "green" }, intake: { port: 4, cart: "green" } },
      sensors: [{ type: "inertial", port: 7, mount: "center" }, { type: "distance", port: 5, mount: "front" }, { type: "optical", port: 6, mount: "front" }] },
    { id: "preset-mecanum", preset: true, name: "Mecanum explorer", color: "#43a047", width: 16, length: 16,
      drive: { type: "mecanum", wheel: "4", wheelKind: "mecanum", driving: 36, driven: 36,
               motors: [{ role: "FL", port: 1, cart: "green", flipped: false }, { role: "FR", port: 10, cart: "green", flipped: false },
                        { role: "BL", port: 11, cart: "green", flipped: false }, { role: "BR", port: 20, cart: "green", flipped: false }] },
      front: { type: "none", arm: { port: 8, cart: "red", driving: 12, driven: 60, length: 12 }, claw: { port: 3, cart: "green" }, intake: { port: 4, cart: "blue" } },
      sensors: [{ type: "inertial", port: 7, mount: "center" }, { type: "distance", port: 5, mount: "front" }] },
    { id: "preset-pusher", preset: true, name: "Pusher (6-motor traction)", color: "#fb8c00", width: 17, length: 17,
      drive: { type: "tank6", wheel: "3.25", wheelKind: "traction", driving: 36, driven: 60,
               motors: [{ role: "LF", port: 1, cart: "blue", flipped: false }, { role: "LM", port: 2, cart: "blue", flipped: false }, { role: "LB", port: 3, cart: "blue", flipped: false },
                        { role: "RF", port: 8, cart: "blue", flipped: false }, { role: "RM", port: 9, cart: "blue", flipped: false }, { role: "RB", port: 10, cart: "blue", flipped: false }] },
      front: { type: "none", arm: { port: 12, cart: "red", driving: 12, driven: 60, length: 12 }, claw: { port: 13, cart: "green" }, intake: { port: 14, cart: "blue" } },
      sensors: [{ type: "inertial", port: 7, mount: "center" }, { type: "bumper", port: "A", mount: "front" }] },
  ];
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------------------------------------------------------------- derived numbers
  function geometry(r) {
    const width = r.width * IN, length = r.length * IN;
    const wheelD = parseFloat(r.drive.wheel) * IN;
    return {
      hw: width / 2 - 20, hl: length / 2, width, length,
      track: width - 70,                       // wheel centre to wheel centre
      wheelbase: length - wheelD - 30,
      wheelTravel: WHEELS[r.drive.wheel].travel,
      wheelD,
      ratio: r.drive.driven / r.drive.driving, // VEXcode external_gear_ratio (driven / driving)
    };
  }
  function devices(r) {
    // port -> device description
    const map = {};
    const add = (port, dev) => { const k = String(port); (map[k] = map[k] || []).push(dev); };
    for (const m of r.drive.motors) add(m.port, { kind: "motor", role: m.role, side: side(m.role), cart: m.cart, flipped: !!m.flipped, group: "drive" });
    const arm2 = (r.front.type === "claw" || r.front.type === "manip") && r.front.arm.port2;
    if (arm2) add(r.front.arm.port2, { kind: "motor", role: "ARM2", cart: r.front.arm.cart, flipped: false, mirrored: true, group: "arm" });
    if (r.front.type === "claw") {
      add(r.front.arm.port, { kind: "motor", role: "ARM", cart: r.front.arm.cart, flipped: false, group: "arm" });
      add(r.front.claw.port, { kind: "motor", role: "CLAW", cart: r.front.claw.cart, flipped: false, group: "claw" });
    }
    if (r.front.type === "intake") add(r.front.intake.port, { kind: "motor", role: "INTAKE", cart: r.front.intake.cart, flipped: false, group: "intake" });
    if (r.front.type === "manip") {
      add(r.front.arm.port, { kind: "motor", role: "ARM", cart: r.front.arm.cart, flipped: false, group: "arm" });
      add(r.front.intake.port, { kind: "motor", role: "INTAKE", cart: r.front.intake.cart, flipped: false, group: "intake" });
    }
    for (const s of r.sensors) add(s.port, { kind: "sensor", type: s.type, mount: s.mount });
    add(21, { kind: "radio" });
    return map;
  }
  function mass(r) {
    const motors = r.drive.motors.length + ({ claw: 2, manip: 2, intake: 1 }[r.front.type] || 0) + (hasArm2(r) ? 1 : 0);
    return 2.6 + motors * 0.155 + (r.width * r.length) / 250 * 0.6 + r.sensors.length * 0.06;
  }
  function stats(r) {
    const g = geometry(r);
    const cart = CARTS[r.drive.motors[0].cart];
    const wheelRpm = cart.rpm / g.ratio;
    const speed = wheelRpm / 60 * g.wheelTravel;                      // mm/s
    const nDrive = r.drive.motors.length;
    const torqueAtWheel = r.drive.motors.reduce((a, m) => a + CARTS[m.cart].torque, 0) * g.ratio;
    const push = torqueAtWheel / (g.wheelD / 2000);                   // newtons at the ground (rough)
    const motors = nDrive + ({ claw: 2, manip: 2, intake: 1 }[r.front.type] || 0) + (hasArm2(r) ? 1 : 0);
    let arm = null;
    if (r.front.type === "claw" || r.front.type === "manip") {
      const a = r.front.arm, L = a.length * IN / 1000 * (tallLift(a) ? 2 : 1);   // a DR4B or chain lift raises the load straight up, high
      const avail = CARTS[a.cart].torque * (a.driven / a.driving) * (a.port2 ? 2 : 1);
      const need = (0.35 * L / 2 + 0.11 * L) * 9.81;
      arm = { avail, need, ok: avail > need * 1.15, ratio: a.driven / a.driving, speedDps: CARTS[a.cart].rpm * 6 * (a.driving / a.driven) };
    }
    const mixedCarts = new Set(r.drive.motors.map((m) => m.cart)).size > 1;
    return { speed, speedFt: speed / 304.8, push, motors, watts: motors * 11, mass: mass(r), arm, mixedCarts, g };
  }
  function check(r) {
    const issues = [];   // { level: "error"|"warn"|"ok", text }
    const map = devices(r);
    for (const [port, devs] of Object.entries(map)) {
      if (devs.length > 1) issues.push({ level: "error", step: "wire", text: `Port ${port} has ${devs.length} devices plugged in. Each port takes one device.` });
    }
    for (const s of r.sensors) {
      const smart = SENSOR_TYPES[s.type].smart;
      if (smart && !(typeof s.port === "number" && s.port >= 1 && s.port <= 21)) issues.push({ level: "error", step: "wire", text: `${SENSOR_TYPES[s.type].label} needs a Smart Port (1–21).` });
      if (!smart && !/^[A-H]$/.test(String(s.port))) issues.push({ level: "error", step: "wire", text: `${SENSOR_TYPES[s.type].label} plugs into a 3-wire port (A–H).` });
    }
    if (map["21"] && map["21"].length > 1) issues.push({ level: "warn", step: "wire", text: "Port 21 is where the robot's radio plugs in. Move that device to another port." });
    const st = stats(r);
    if (st.mixedCarts) issues.push({ level: "warn", step: "drive", text: "Your drive motors have different cartridges, so they'll fight each other. Use the same color on every drive motor." });
    if (r.drive.motors.length * 11 > 55) issues.push({ level: "warn", step: "drive", text: `Override rule: the drivetrain may use at most 55 W (5 motors). Yours uses ${r.drive.motors.length * 11} W.` });
    if (st.watts > 88) issues.push({ level: "warn", step: "test", text: `${st.motors} motors = ${st.watts} W. Competitions usually allow 88 W (eight 11 W motors).` });
    if (r.width > 18 || r.length > 18) issues.push({ level: "warn", step: "size", text: "Bigger than 18 × 18 inches: too big to start a competition match." });
    if (st.arm && !st.arm.ok) issues.push({ level: "warn", step: "front", text: `The arm motor is too weak to lift a cube (${st.arm.avail.toFixed(2)} N·m available, ${st.arm.need.toFixed(2)} N·m needed). Use a red cartridge or a bigger gear ratio.` });
    if (r.drive.type === "mecanum" && r.drive.wheelKind !== "mecanum") issues.push({ level: "warn", step: "drive", text: "A mecanum drivetrain needs mecanum wheels to drive sideways." });
    if (r.drive.type !== "mecanum" && r.drive.wheelKind === "mecanum") issues.push({ level: "warn", step: "drive", text: "Mecanum wheels only work on a mecanum drivetrain. On a tank drive they slip, so use omni or traction wheels." });
    if (!issues.some((i) => i.level !== "ok")) issues.push({ level: "ok", step: "test", text: "Everything checks out: every device has its own port, and the robot follows the rules." });
    return issues;
  }

  // ---------------------------------------------------------------- VEXcode configuration code
  function sensorVar(s) { return SENSOR_TYPES[s.type].var + "_" + String(s.port).toLowerCase(); }
  function configCode(r) {
    const g = geometry(r), lines = [];
    const portExpr = (p) => (typeof p === "number" ? `Ports.PORT${p}` : `brain.three_wire_port.${String(p).toLowerCase()}`);
    lines.push(`# ---------- Robot configuration: "${r.name}" (made in the Robot tab) ----------`);
    const motorLine = (name, m, rev) => `${name} = Motor(${portExpr(m.port)}, GearSetting.${CARTS[m.cart].gs}, ${rev ? "True" : "False"})`;
    const ms = r.drive.motors;
    for (const m of ms) lines.push(motorLine(VAR_NAMES[m.role], m, (side(m.role) === "R") !== !!m.flipped));
    const inertial = r.sensors.find((s) => s.type === "inertial");
    const tw = Math.round(g.track), wb = Math.round(g.wheelbase), ratio = +g.ratio.toFixed(3);
    if (r.drive.type === "mecanum") {
      lines.push(`# Mecanum: drive each wheel yourself (see the "Mecanum drive" example)`);
    } else {
      let left = VAR_NAMES[ms.find((m) => side(m.role) === "L").role], right = VAR_NAMES[ms.find((m) => side(m.role) === "R").role];
      if (ms.length > 2) {
        lines.push(`left_drive = MotorGroup(${ms.filter((m) => side(m.role) === "L").map((m) => VAR_NAMES[m.role]).join(", ")})`);
        lines.push(`right_drive = MotorGroup(${ms.filter((m) => side(m.role) === "R").map((m) => VAR_NAMES[m.role]).join(", ")})`);
        left = "left_drive"; right = "right_drive";
      }
      if (inertial) {
        lines.push(`${sensorVar(inertial)} = Inertial(${portExpr(inertial.port)})`);
        lines.push(`drivetrain = SmartDrive(${left}, ${right}, ${sensorVar(inertial)}, ${g.wheelTravel}, ${tw}, ${wb}, MM, ${ratio})`);
      } else {
        lines.push(`drivetrain = DriveTrain(${left}, ${right}, ${g.wheelTravel}, ${tw}, ${wb}, MM, ${ratio})`);
      }
    }
    const armLines = () => {
      if (hasArm2(r)) {
        lines.push(motorLine("arm_left", r.front.arm, false));
        lines.push(motorLine("arm_right", { port: r.front.arm.port2, cart: r.front.arm.cart }, true));
        lines.push("arm_motor = MotorGroup(arm_left, arm_right)   # both arm motors turn the same shaft");
      } else lines.push(motorLine("arm_motor", r.front.arm, false));
    };
    if (r.front.type === "claw") {
      armLines();
      lines.push(motorLine("claw_motor", r.front.claw, false));
    }
    if (r.front.type === "intake") lines.push(motorLine("intake_motor", r.front.intake, false));
    if (r.front.type === "manip") { armLines(); lines.push(motorLine("intake_motor", r.front.intake, false)); }
    for (const s of r.sensors) {
      if (s.type === "inertial" && r.drive.type !== "mecanum") continue;
      lines.push(`${sensorVar(s)} = ${SENSOR_TYPES[s.type].cls}(${portExpr(s.port)})`);
    }
    lines.push(`controller_1 = Controller(PRIMARY)`);
    if (r.front.type === "claw" || r.front.type === "manip") lines.push(`ARM_RATIO = ${+(r.front.arm.driven / r.front.arm.driving).toFixed(3)}   # ${r.front.arm.driving}T driving ${r.front.arm.driven}T`);
    lines.push(`# ---------- end of robot configuration ----------`);
    return lines.join("\n");
  }
  // replace (or insert) the configuration block in a program
  function applyConfig(code, r) {
    const block = configCode(r);
    const lines = code.split("\n");
    const start = lines.findIndex((l) => /^#\s*-{3,}.*(configuration|Rover's configuration)/i.test(l));
    if (start >= 0) {
      let end = -1;
      for (let i = start + 1; i < lines.length; i++) if (/^#\s*-{3,}/.test(lines[i])) { end = i; break; }
      if (end > start) return [...lines.slice(0, start), block, ...lines.slice(end + 1)].join("\n");
    }
    const brainIdx = lines.findIndex((l) => /brain\s*=\s*Brain\(\)/.test(l));
    if (brainIdx >= 0) return [...lines.slice(0, brainIdx + 1), "", block, ...lines.slice(brainIdx + 1)].join("\n");
    return `from vex import *\n\nbrain = Brain()\n\n${block}\n\n${code}`;
  }
  // starting points for "New robot"
  const TEMPLATES = {
    simple: { label: "Simple robot", sub: "2 drive motors and a claw", from: "preset-rover", edit: (r) => { r.sensors = []; } },
    four: { label: "4-motor robot", sub: "faster and stronger drive, arm + claw", from: "preset-rover", edit: (r) => { r.sensors = []; r.drive.type = "tank4"; r.drive.motors = rolesFor("tank4", []); } },
    dr4b: { label: "Gear drive + DR4B lift", sub: "like the A4V robot", from: "preset-team", edit: () => {} },
  };
  function blank(name, template = "simple") {
    const t = TEMPLATES[template] || TEMPLATES.simple;
    const r = clone(PRESETS.find((p) => p.id === t.from) || PRESETS[0]);
    t.edit(r);
    r.id = "robot-" + Date.now().toString(36); r.preset = false; r.name = name || "My robot";
    return r;
  }
  // fill in anything missing or invalid (robots saved by older versions, or hand-edited/imported files)
  function normalize(r) {
    r = r && typeof r === "object" ? r : {};
    const num = (v, lo, hi, def) => (Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : def);
    const smartPort = (p, def) => (Number.isInteger(+p) && +p >= 1 && +p <= 21 ? +p : def);
    const cart = (c) => (CARTS[c] ? c : "green");
    const gear = (g, def) => (GEARS.includes(+g) ? +g : def);
    r.name = String(r.name || "My robot").slice(0, 40);
    r.color = typeof r.color === "string" && /^#[0-9a-f]{6}$/i.test(r.color) ? r.color : "#1e88e5";
    r.width = num(r.width, 9, 24, 14.4); r.length = num(r.length, 9, 24, 15.7);
    const d = (r.drive = r.drive && typeof r.drive === "object" ? r.drive : {});
    if (!DRIVE_TYPES[d.type]) d.type = "tank2";
    if (!WHEELS[d.wheel]) d.wheel = "4";
    if (!["omni", "traction", "mecanum"].includes(d.wheelKind)) d.wheelKind = d.type === "mecanum" ? "mecanum" : "omni";
    d.driving = gear(d.driving, 36); d.driven = gear(d.driven, 36);
    const old = (Array.isArray(d.motors) ? d.motors : []).filter((m) => m && DRIVE_TYPES[d.type].roles.includes(m.role));
    d.motors = rolesFor(d.type, old).map((m, i) => ({ role: m.role, port: smartPort(m.port, i + 1), cart: cart(m.cart), flipped: !!m.flipped }));
    if (d.layout !== "ends" || d.type !== "tank6") delete d.layout;
    const f = (r.front = r.front && typeof r.front === "object" ? r.front : {});
    if (!["none", "claw", "intake", "manip"].includes(f.type)) f.type = "none";
    const a = (f.arm = Object.assign({ port: 8, cart: "green", driving: 12, driven: 84, length: 13 }, f.arm || {}));
    a.port = smartPort(a.port, 8); a.cart = cart(a.cart); a.driving = gear(a.driving, 12); a.driven = gear(a.driven, 84); a.length = num(a.length, 6, 24, 13);
    a.port2 = a.port2 ? smartPort(a.port2, 0) : 0;
    if (a.lift !== "dr4b" && a.lift !== "chain") delete a.lift;
    if (a.lift) a.towerHeight = num(a.towerHeight, 10, 28, a.lift === "chain" ? 17 : 13); else delete a.towerHeight;
    f.claw = Object.assign({ port: 3, cart: "green" }, f.claw || {}); f.claw.port = smartPort(f.claw.port, 3); f.claw.cart = cart(f.claw.cart);
    f.intake = Object.assign({ port: 4, cart: "green" }, f.intake || {}); f.intake.port = smartPort(f.intake.port, 4); f.intake.cart = cart(f.intake.cart);
    r.sensors = (Array.isArray(r.sensors) ? r.sensors : []).filter((s) => s && SENSOR_TYPES[s.type]).map((s) => {
      const t = SENSOR_TYPES[s.type];
      const port = t.smart ? smartPort(s.port, 5) : (/^[A-H]$/.test(s.port) ? s.port : "A");
      return { type: s.type, port, mount: t.mounts.includes(s.mount) ? s.mount : t.mounts[0] };
    });
    return r;
  }
  function rolesFor(type, old) {
    const roles = DRIVE_TYPES[type].roles;
    const used = new Set();
    const leftPorts = [1, 2, 3], rightPorts = [10, 9, 8];
    return roles.map((role, i) => {
      const prev = old.find((m) => m.role === role);
      if (prev) return prev;
      const s = side(role), list = s === "L" ? leftPorts : rightPorts;
      const port = list.find((p) => !used.has(p) && !old.some((m) => m.port === p && m.role !== role)) || 11 + i;
      used.add(port);
      return { role, port, cart: old[0] ? old[0].cart : "green", flipped: false };
    });
  }


  // driver-control program for any robot (used by the Drive tab)
  function driveProgram(r, mode) {
    const ms = r.drive.motors, V = (role) => VAR_NAMES[role];
    const L = ms.length > 2 ? "left_drive" : V(ms.find((m) => side(m.role) === "L").role);
    const R = ms.length > 2 ? "right_drive" : V(ms.find((m) => side(m.role) === "R").role);
    let drive;
    if (r.drive.type === "mecanum") {
      drive = [
        "    # Mecanum: left stick drives and slides, right stick turns",
        "    forward = deadband(controller_1.axis3.position())",
        "    strafe = deadband(controller_1.axis4.position())",
        "    turn = deadband(controller_1.axis1.position())",
        "    front_left.spin(FORWARD, forward + strafe + turn, PERCENT)",
        "    front_right.spin(FORWARD, forward - strafe - turn, PERCENT)",
        "    back_left.spin(FORWARD, forward - strafe + turn, PERCENT)",
        "    back_right.spin(FORWARD, forward + strafe - turn, PERCENT)"];
    } else if (mode === "tank") {
      drive = [
        "    # Tank: each stick drives one side",
        `    ${L}.spin(FORWARD, deadband(controller_1.axis3.position()), PERCENT)`,
        `    ${R}.spin(FORWARD, deadband(controller_1.axis2.position()), PERCENT)`];
    } else {
      drive = [
        "    # Arcade: left stick up/down drives, right stick left/right turns",
        "    forward = deadband(controller_1.axis3.position())",
        "    turn = deadband(controller_1.axis1.position())",
        `    ${L}.spin(FORWARD, forward + turn, PERCENT)`,
        `    ${R}.spin(FORWARD, forward - turn, PERCENT)`];
    }
    const mech = [];
    if (r.front.type === "claw") mech.push(
      "", "    # Arm: R1 up, R2 down", "    if controller_1.buttonR1.pressing():", "        arm_motor.spin(FORWARD, 60, PERCENT)",
      "    elif controller_1.buttonR2.pressing():", "        arm_motor.spin(REVERSE, 60, PERCENT)", "    else:", "        arm_motor.stop()",
      "", "    # Claw: L1 close, L2 open", "    if controller_1.buttonL1.pressing():", "        claw_motor.spin(FORWARD, 50, PERCENT)",
      "    elif controller_1.buttonL2.pressing():", "        claw_motor.spin(REVERSE, 50, PERCENT)", "    else:", "        claw_motor.stop()");
    if (r.front.type === "intake") mech.push(
      "", "    # Intake: L1 pulls in, L2 pushes out", "    if controller_1.buttonL1.pressing():", "        intake_motor.spin(FORWARD, 100, PERCENT)",
      "    elif controller_1.buttonL2.pressing():", "        intake_motor.spin(REVERSE, 100, PERCENT)", "    else:", "        intake_motor.stop()");
    if (r.front.type === "manip") mech.push(
      "", "    # Arm: R1 up, R2 down", "    if controller_1.buttonR1.pressing():", "        arm_motor.spin(FORWARD, 70, PERCENT)",
      "    elif controller_1.buttonR2.pressing():", "        arm_motor.spin(REVERSE, 70, PERCENT)", "    else:", "        arm_motor.stop()",
      "", "    # Intake: L1 picks up, L2 lets go (over a goal = score)", "    if controller_1.buttonL1.pressing():", "        intake_motor.spin(FORWARD, 100, PERCENT)",
      "    elif controller_1.buttonL2.pressing():", "        intake_motor.spin(REVERSE, 100, PERCENT)", "    else:", "        intake_motor.stop()");
    const setup = r.front.type === "claw" ? ["arm_motor.set_stopping(HOLD)", "claw_motor.set_stopping(HOLD)", ""] : r.front.type === "manip" ? ["arm_motor.set_stopping(HOLD)", ""] : [];
    return ["from vex import *", "", "brain = Brain()", "", configCode(r), "",
            "def deadband(value, limit=5):", "    if abs(value) < limit:", "        return 0", "    return value", "",
            ...setup, "while True:", ...drive, ...mech, "", "    wait(20, MSEC)", ""].join("\n");
  }

  // a full competition program: empty autonomous + the driver program, for driving-only practice matches
  function competitionProgram(r, mode) {
    const drive = driveProgram(r, mode).split("\n");
    const start = drive.findIndex((l) => l.startsWith("while True:"));
    const head = drive.slice(0, start), loop = drive.slice(start + 1);
    return [...head, "def autonomous():", "    brain.screen.print(\"Autonomous: no program, sitting still\")", "",
            "def driver_control():", "    while True:", ...loop.map((l) => (l ? "    " + l : l)), "",
            "competition = Competition(driver_control, autonomous)", ""].join("\n");
  }
  root.RoverRobots = { PRESETS, WHEELS, CARTS, GEARS, DRIVE_TYPES, ROLE_NAMES, VAR_NAMES, SENSOR_TYPES, IN,
                       side, geometry, devices, stats, check, configCode, applyConfig, blank, rolesFor, clone, sensorVar, driveProgram, competitionProgram, hasArm2, tallLift, normalize, TEMPLATES };
})(typeof window !== "undefined" ? window : globalThis);
