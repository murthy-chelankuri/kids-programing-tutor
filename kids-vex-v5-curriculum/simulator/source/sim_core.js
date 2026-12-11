/* Rover Simulator: world, physics, motors, sensors, game pieces, and the Override practice game (no DOM).
   Units: mm, degrees, seconds. Heading is a compass heading: 0 = up the field (+y), clockwise positive. */
(function (root) {
  const RB = root.RoverRobots;
  const FIELD = 3658;                 // 12 ft square VEX field
  const C = FIELD / 2;
  const TILE = FIELD / 6;
  const CUBE = 127;                   // 5" cube
  const COLORS = { RED: { hue: 4, rgb: "#e53935" }, BLUE: { hue: 222, rgb: "#1e88e5" },
                   GREEN: { hue: 122, rgb: "#43a047" }, YELLOW: { hue: 52, rgb: "#fdd835" } };
  // pins have two colored halves: [top, bottom]
  const PIN_HALVES = { red: ["red", "yellow"], blue: ["blue", "yellow"], yellow: ["yellow", "yellow"], redblue: ["red", "blue"] };
  const RADIUS = { cube: CUBE * 0.55, pin: 28, cup: 42, cone: 45 };
  const GOAL_R = { alliance: 70, neutral: 70, center: 95 };
  const GOAL_CAP = { alliance: 2, neutral: 3, center: 4 };
  const GOAL_ARM = { alliance: 12, neutral: 30, center: 55 };      // arm angle needed to reach the top of each goal
  const AI_LEVELS = { easy: { speed: 420, turn: 160, act: 1.3 }, medium: { speed: 720, turn: 250, act: 0.8 }, hard: { speed: 980, turn: 330, act: 0.5 } };

  // ---------------------------------------------------------------- Override practice layout (not an official field drawing)
  function overrideLayout() {
    const goals = [
      { id: "R-TL", kind: "alliance", color: "red", x: 650, y: FIELD - 650, quad: "TL" },
      { id: "R-BL", kind: "alliance", color: "red", x: 650, y: 650, quad: "BL" },
      { id: "B-TR", kind: "alliance", color: "blue", x: FIELD - 650, y: FIELD - 650, quad: "TR" },
      { id: "B-BR", kind: "alliance", color: "blue", x: FIELD - 650, y: 650, quad: "BR" },
      { id: "N-TL", kind: "neutral", x: 1100, y: FIELD - 1100, quad: "TL" },
      { id: "N-BL", kind: "neutral", x: 1100, y: 1100, quad: "BL" },
      { id: "N-TR", kind: "neutral", x: FIELD - 1100, y: FIELD - 1100, quad: "TR" },
      { id: "N-BR", kind: "neutral", x: FIELD - 1100, y: 1100, quad: "BR" },
      { id: "CENTER", kind: "center", x: C, y: C, quad: "MID" },
    ];
    const toggles = [
      { id: "T-TL", quad: "TL", x: 1000, y: FIELD - 60 }, { id: "T-BL", quad: "BL", x: 1000, y: 60 },
      { id: "T-TR", quad: "TR", x: FIELD - 1000, y: FIELD - 60 }, { id: "T-BR", quad: "BR", x: FIELD - 1000, y: 60 },
    ];
    const pieces = [];
    for (const x of [350, 950, 1400]) for (const y of [1050, 1650, 2250, 2850]) {
      pieces.push({ kind: "pin", color: "red", x, y }); pieces.push({ kind: "pin", color: "blue", x: FIELD - x, y });
    }
    for (const [x, y] of [[C, 650], [C, FIELD - 650], [C - 380, C], [C + 380, C], [C, C - 380], [C, C + 380], [900, C - 120], [FIELD - 900, C + 120], [C - 260, 980], [C + 260, FIELD - 980]])
      pieces.push({ kind: "pin", color: "yellow", x, y });
    for (const [x, y] of [[C - 250, C - 700], [C + 250, C + 700], [C - 250, C + 700], [C + 250, C - 700]]) pieces.push({ kind: "pin", color: "redblue", x, y });
    for (let i = 0; i < 12; i++) { const x = 560 + i * 231; pieces.push({ kind: "cup", side: "solid", x, y: 300 }); pieces.push({ kind: "cup", side: "solid", x, y: FIELD - 300 }); }
    for (const y of [470, 720, 2938, 3188, 1000, 2658]) for (const dx of [-160, 160]) pieces.push({ kind: "cup", side: "clear", x: C + dx, y });
    // cones: yellow (neutral) spread around the field, plus one of each alliance colour to carry to a goal
    for (const [x, y] of [[C - 520, C - 320], [C + 520, C - 320], [C - 520, C + 320], [C + 520, C + 320], [C, C - 900], [C, C + 900], [1300, 1300], [FIELD - 1300, FIELD - 1300]])
      pieces.push({ kind: "cone", color: "yellow", x, y });
    pieces.push({ kind: "cone", color: "red", x: 850, y: 1829 }, { kind: "cone", color: "blue", x: FIELD - 850, y: 1829 });
    // alliance starting tiles: a red row on the near side, a blue row on the far side, like a real VEX field
    const allianceTiles = [{ color: "red", x: 0, y: 0, w: FIELD, h: TILE }, { color: "blue", x: 0, y: FIELD - TILE, w: FIELD, h: TILE }];
    return { goals, toggles, pieces, allianceTiles, midfield: { x: C - 610, y: C - 610, w: 1220, h: 1220 }, autonLine: C };
  }

  // ---------------------------------------------------------------- scenarios
  const SCENARIOS = {
    open: { name: "Open field", desc: "An empty field with room to drive.",
      robot: { x: FIELD / 2, y: 900, h: 0 }, walls: [], cubes: [], zones: [] },
    override: { name: "Override (2026–27 practice)", desc: "Practice layout of this season's game on a real VEX field: stack pins, cups and cones on the goals, flip toggles, park in the midfield. Red and blue alliance starting tiles. Simplified scoring.",
      robot: { x: 1000, y: 350, h: 0 }, walls: [], cubes: [], zones: [], override: true,
      opponents: [{ x: FIELD - 650, y: 2158, h: 0 }, { x: FIELD - 650, y: 1500, h: 180 }] },
    wall: { name: "Wall ahead", desc: "A wall in front of the robot for distance-sensor practice.",
      robot: { x: FIELD / 2, y: 700, h: 0 }, walls: [{ x: 1229, y: 2400, w: 1200, h: 100 }], cubes: [], zones: [] },
    maze: { name: "Robot vacuum room", desc: "Boxes to bump into, for bumper-switch programs.",
      robot: { x: FIELD / 2, y: 1500, h: 20 },
      walls: [{ x: 500, y: 2600, w: 700, h: 260 }, { x: 2500, y: 700, w: 500, h: 500 }, { x: 2600, y: 2500, w: 300, h: 700 }, { x: 600, y: 600, w: 400, h: 300 }],
      cubes: [], zones: [] },
    pickup: { name: "Cube pickup", desc: "One red cube right in front of the robot (Lesson 11).",
      robot: { x: FIELD / 2, y: 900, h: 0 }, walls: [], cubes: [{ x: FIELD / 2, y: 1450, color: "RED" }], zones: [] },
    sorter: { name: "Color sorter", desc: "A cube already in the robot's claw (Lesson 13).",
      robot: { x: FIELD / 2, y: 1500, h: 0 }, walls: [], cubes: [{ x: FIELD / 2, y: 1750, color: "BLUE" }], cubeInClaw: true,
      zones: [{ x: 300, y: 1200, w: 610, h: 610, color: "RED", label: "red" }, { x: 2748, y: 1200, w: 610, h: 610, color: "BLUE", label: "blue" }] },
    rescue: { name: "Rover Rescue (capstone)", desc: "The capstone game: rescue cubes, sort colors, park.",
      robot: { x: 365, y: 365, h: 0 },
      walls: [{ x: 1300, y: 1780, w: 1058, h: 100, label: "books" }],
      cubes: [{ x: 365, y: 915, color: "RED" }, { x: 1100, y: 1250, color: "BLUE" }, { x: 2600, y: 1200, color: "RED" },
              { x: 2300, y: 2600, color: "BLUE" }, { x: 900, y: 2700, color: "YELLOW" }, { x: 3100, y: 1900, color: "YELLOW" }],
      zones: [{ x: 60, y: 60, w: 610, h: 610, color: "WHITE", label: "BASE", kind: "base" },
              { x: 60, y: 2988, w: 610, h: 610, color: "RED", label: "RED ZONE", kind: "red" },
              { x: 2988, y: 2988, w: 610, h: 610, color: "BLUE", label: "BLUE ZONE", kind: "blue" },
              { x: 3200, y: 150, w: 305, h: 305, color: "PARK", label: "PARK", kind: "park" }] },
  };

  // ---------------------------------------------------------------- math helpers
  const rad = (d) => (d * Math.PI) / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function toWorld(r, lx, ly) {
    const c = Math.cos(rad(r.h)), s = Math.sin(rad(r.h));
    return { x: r.x + lx * c + ly * s, y: r.y - lx * s + ly * c };
  }
  function toLocal(r, wx, wy) {
    const dx = wx - r.x, dy = wy - r.y, c = Math.cos(rad(r.h)), s = Math.sin(rad(r.h));
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  }
  function inRect(p, q, pad = 0) { return p.x >= q.x - pad && p.x <= q.x + q.w + pad && p.y >= q.y - pad && p.y <= q.y + q.h + pad; }
  const pieceR = (c) => RADIUS[c.kind] || RADIUS.cube;
  function pieceRect(c) { const r = c.kind === "cube" ? CUBE / 2 : pieceR(c); return { x: c.x - r, y: c.y - r, w: r * 2, h: r * 2 }; }
  function rayBox(ox, oy, dx, dy, b) {
    let tmin = -Infinity, tmax = Infinity;
    for (const [o, d, lo, hi] of [[ox, dx, b.x, b.x + b.w], [oy, dy, b.y, b.y + b.h]]) {
      if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return Infinity; }
      else { let t1 = (lo - o) / d, t2 = (hi - o) / d; if (t1 > t2) [t1, t2] = [t2, t1]; tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); }
    }
    if (tmax < Math.max(tmin, 0)) return Infinity;
    return tmin >= 0 ? tmin : (tmax >= 0 ? 0 : Infinity);
  }
  function rayField(ox, oy, dx, dy) {
    let t = Infinity;
    if (dx > 1e-9) t = Math.min(t, (FIELD - ox) / dx); else if (dx < -1e-9) t = Math.min(t, -ox / dx);
    if (dy > 1e-9) t = Math.min(t, (FIELD - oy) / dy); else if (dy < -1e-9) t = Math.min(t, -oy / dy);
    return t;
  }

  // ---------------------------------------------------------------- motors
  // raw = true shaft degrees in the code's frame (after `reversed`); reported = (raw - zero) * scale,
  // where scale = cartridge in code / real cartridge (a wrong cartridge makes positions wrong, like on a real V5).
  function makeMotor(port, dev) {
    const cart = dev && dev.kind === "motor" ? RB.CARTS[dev.cart] : RB.CARTS.green;
    return { port, dev: dev || null, present: !!(dev && dev.kind === "motor"), rpm: cart.rpm, torque: cart.torque,
             cfgRpm: cart.rpm, reversed: false, mode: "idle", cmd: 0, target: 0, tvel: 50, raw: 0, zero: 0, vel: 0, want: 0,
             stopping: "brake", timeout: null, maxTorque: 100, temp: 22, stalled: false, stallTime: 0, done: true, configured: false };
  }
  const revSign = (m) => (m.reversed ? -1 : 1);
  const scaleOf = (m) => m.cfgRpm / m.rpm;

  // ---------------------------------------------------------------- simulator
  class Sim {
    constructor(robot) {
      this.realism = true;
      this.aiLevel = "medium";
      this.warned = new Set();
      this.setRobot(robot || RB.PRESETS[0]);
      this.load("open");
    }
    setRobot(r) {
      this.cfg = RB.clone(r);
      this.geo = RB.geometry(this.cfg);
      this.devmap = RB.devices(this.cfg);
      this.hw = this.geo.hw; this.hl = this.geo.hl;
      this.mass = RB.stats(this.cfg).mass;
      this.driveMotors = this.cfg.drive.motors.map((m) => m.port);
      if (this.scenario) this.reset();
    }
    setAI(level) { this.aiLevel = level; if (this.scenario && this.scenario.override) this.resetOpponents(); }
    dev(port) { const d = this.devmap[String(port)]; return d ? d[0] : null; }
    sensorAt(port, type) {
      const d = this.dev(port);
      if (!d || d.kind !== "sensor") return null;
      if (!type || d.type === type || (type === "bumper" && d.type === "limit")) return { ...d, port };
      return null;
    }
    load(key) {
      const sc = SCENARIOS[key] || SCENARIOS.open;
      this.scenarioKey = key in SCENARIOS ? key : "open";
      this.scenario = sc;
      this.walls = sc.walls.map((w) => ({ ...w }));
      this.zones = sc.zones.map((z) => ({ ...z }));
      this.reset();
    }
    reset() {
      const sc = this.scenario;
      this.t = 0;
      this.robot = { x: sc.robot.x, y: sc.robot.y, h: sc.robot.h, rot: sc.robot.h, arm: 0, claw: 0.85, held: null, stored: [], wheelL: 0, wheelR: 0, intakeSpin: 0, alliance: "red" };
      this.cubes = sc.cubes.map((c, i) => ({ id: i, kind: "cube", x: c.x, y: c.y, color: c.color, autonZone: null, stored: false, goal: null }));
      this.goals = []; this.toggles = []; this.midfield = null; this.autonLine = null; this.autonSnap = null; this.allianceTiles = [];
      if (sc.override) {
        const L = overrideLayout();
        this.goals = L.goals.map((g) => ({ ...g, stack: [], cap: GOAL_CAP[g.kind], r: GOAL_R[g.kind] }));
        this.toggles = L.toggles.map((t) => ({ ...t, state: "yellow", touching: {} }));
        this.midfield = L.midfield; this.autonLine = L.autonLine; this.allianceTiles = L.allianceTiles || [];
        this.cubes = L.pieces.map((p, i) => ({ id: i, ...p, stored: false, goal: null }));
        // preload: one alliance-colored pin, if the robot can carry one
        if (["intake", "manip", "claw"].includes(this.cfg.front.type)) {
          const pin = { id: this.cubes.length, kind: "pin", color: "red", x: this.robot.x, y: this.robot.y, stored: false, goal: null };
          this.cubes.push(pin);
          if (this.cfg.front.type === "claw") { this.robot.held = pin; this.robot.claw = 0.8; } else { pin.stored = true; this.robot.stored.push(pin); }
        }
      }
      if (sc.cubeInClaw && this.cubes[0]) {
        const p = toWorld(this.robot, 0, this.hl + 55);
        this.cubes[0].x = p.x; this.cubes[0].y = p.y;
      }
      this.motors = {};
      for (let p = 1; p <= 21; p++) this.motors[p] = makeMotor(p, this.dev(p));
      this.inertial = { zero: sc.robot.h, rotZero: sc.robot.h, calibUntil: 0, drift: 0 };
      this.trail = [{ x: this.robot.x, y: this.robot.y }];
      this.waiters = [];
      this.blocked = false; this.frontBlocked = false; this.backBlocked = false;
      this.stallHinted = false; this.armFightHinted = false;
      this.phase = null; this._lastPhase = null; this.phaseLeft = 0;
      this.events = [];
      this.beams = {};
      this.warned = new Set();
      this.resetOpponents();
    }
    resetOpponents() {
      this.opponents = [];
      const sc = this.scenario;
      if (!sc.override || this.aiLevel === "off" || this.noOpponents) return;
      const n = this.aiLevel === "hard" ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const s = sc.opponents[i];
        const pin = { id: this.cubes.length, kind: "pin", color: "blue", x: s.x, y: s.y, stored: true, goal: null };
        this.cubes.push(pin);
        this.opponents.push({ id: i, x: s.x, y: s.y, h: s.h, hw: 200, hl: 210, alliance: "blue", held: [pin], task: null, timer: 0, stuck: 0, parked: false, wheel: 0 });
      }
    }
    emit(type, data) { this.events.push({ type, data }); }
    warnOnce(key, msg) { if (this.warned.has(key)) return; this.warned.add(key); this.emit("warn", msg); }

    // ---------- motor commands from the program
    motor(port) { return this.motors[port] || (this.motors[port] = makeMotor(port, null)); }
    motorCmd(port, kind, a, b) {
      const m = this.motor(port);
      if (kind === "setup") {
        m.cfgRpm = a || 200; m.reversed = !!b; m.configured = true;
        const d = this.dev(port), name = this.cfg.name;
        if (!d) this.warnOnce("nodev" + port, `Port ${port}: nothing is plugged in on "${name}". Check the wiring in the Robot tab.`);
        else if (d.kind !== "motor") this.warnOnce("notmotor" + port, `Port ${port}: that's ${d.kind === "radio" ? "the radio" : "a " + RB.SENSOR_TYPES[d.type].label}, not a motor.`);
        else if (m.cfgRpm !== m.rpm) {
          const real = Object.values(RB.CARTS).find((c) => c.rpm === m.rpm), said = Object.values(RB.CARTS).find((c) => c.rpm === m.cfgRpm);
          this.warnOnce("cart" + port, `Port ${port}: this motor has a ${real.label.split(" (")[0]} cartridge, but your code says GearSetting.${said ? said.gs : "?"}. Its positions and distances will be wrong.`);
        }
        return;
      }
      if (!m.present) return;
      switch (kind) {
        case "spin": m.mode = "spin"; m.cmd = clamp(a, -100, 100); m.done = false; break;
        case "stop": m.mode = "idle"; m.cmd = 0; m.done = true; if (a) m.stopping = a; break;
        case "target": m.mode = "target"; m.target = a / scaleOf(m) + m.zero; m.tvel = clamp(Math.abs(b), 1, 100); m.done = false; break;
        case "setpos": m.zero = m.raw - a / scaleOf(m); break;
        case "stopping": m.stopping = a; break;
        case "timeout": m.timeout = a; break;
        case "torque": m.maxTorque = clamp(a, 0, 100); break;
        case "reversed": m.reversed = !!a; break;
      }
    }
    motorGet(port, what) {
      const m = this.motor(port);
      if (!m.present) return what === "done" ? true : what === "spinning" ? false : 0;
      switch (what) {
        case "pos": return (m.raw - m.zero) * scaleOf(m);
        case "vel": return (m.vel / (m.rpm * 6)) * 100;
        case "rpm": return m.vel / 6;
        case "done": return m.done;
        case "spinning": return Math.abs(m.vel) > 1;
        case "temp": return m.temp;
        case "current": return m.stalled ? 2.4 : Math.min(2.5, Math.abs(m.vel) / (m.rpm * 6) * 1.2 + 0.1);
        case "torque": return m.stalled ? m.torque : m.torque * 0.2;
      }
      return 0;
    }
    waitMotors(ports, timeout) {
      return new Promise((resolve) => {
        let to = timeout;
        if (to == null) for (const p of ports) { const m = this.motor(p); if (m.timeout != null) to = to == null ? m.timeout : Math.min(to, m.timeout); }
        this.waiters.push({ ports, deadline: to == null ? null : this.t + to, resolve, since: this.t });
      });
    }

    // ---------- sensors
    heading() { return ((this.robot.h - this.inertial.zero) % 360 + 360) % 360; }
    rotation() { return this.robot.rot - this.inertial.rotZero; }
    sensorSetup(type, port) {
      const d = this.dev(port);
      const label = RB.SENSOR_TYPES[type] ? RB.SENSOR_TYPES[type].label : type;
      if (!d) this.warnOnce("nos" + port, `Port ${port}: no ${label} is plugged in on "${this.cfg.name}". Check the wiring in the Robot tab.`);
      else if (!this.sensorAt(port, type)) this.warnOnce("wrong" + port, `Port ${port}: that's ${d.kind === "motor" ? "a motor" : d.kind === "radio" ? "the radio" : "a " + RB.SENSOR_TYPES[d.type].label}, not a ${label}.`);
    }
    inertialCmd(cmd, v) {
      if (cmd === "calibrate") { this.inertial.calibUntil = this.t + 2.0; this.inertial.calibStart = { x: this.robot.x, y: this.robot.y, h: this.robot.h }; this.inertial.zero = this.robot.h; this.inertial.rotZero = this.robot.rot; this.inertial.drift = 0; }
      if (cmd === "set_heading") this.inertial.zero = this.robot.h - v;
      if (cmd === "set_rotation") this.inertial.rotZero = this.robot.rot - v;
    }
    inertialGet(what, port) {
      if (port != null && !this.sensorAt(port, "inertial")) return what === "calibrating" ? false : 0;
      const cal = this.t < this.inertial.calibUntil;
      if (what === "calibrating") return cal;
      if (what === "heading") return cal ? 0 : this.heading();
      if (what === "rotation") return cal ? 0 : this.rotation();
      return 0;
    }
    mountRay(mount) {
      const r = this.robot, hw = this.hw, hl = this.hl;
      const local = { front: [0, hl + 5, 0], back: [0, -hl - 5, 180], left: [-hw - 30, 0, -90], right: [hw + 30, 0, 90] }[mount] || [0, hl + 5, 0];
      const o = toWorld(r, local[0], local[1]);
      const h = rad(r.h + local[2]);
      return { o, dx: Math.sin(h), dy: Math.cos(h) };
    }
    firstSensor(type) { const s = this.cfg.sensors.find((x) => x.type === type || (type === "bumper" && x.type === "limit")); return s ? { ...s } : null; }
    floorPieces() { return this.cubes.filter((c) => !c.stored && c.goal == null && this.robot.held !== c); }
    distance(port) {
      const s = port == null ? this.firstSensor("distance") : this.sensorAt(port, "distance");
      if (!s) return 0;
      const { o, dx, dy } = this.mountRay(s.mount);
      let t = rayField(o.x, o.y, dx, dy);
      for (const w of this.walls) t = Math.min(t, rayBox(o.x, o.y, dx, dy, w));
      for (const c of this.floorPieces()) t = Math.min(t, rayBox(o.x, o.y, dx, dy, pieceRect(c)));
      for (const g of this.goals) t = Math.min(t, rayBox(o.x, o.y, dx, dy, { x: g.x - g.r, y: g.y - g.r, w: g.r * 2, h: g.r * 2 }));
      for (const op of this.opponents) t = Math.min(t, rayBox(o.x, o.y, dx, dy, { x: op.x - op.hw, y: op.y - op.hw, w: op.hw * 2, h: op.hw * 2 }));
      this.beams[s.port] = { x1: o.x, y1: o.y, x2: o.x + dx * Math.min(t, 2000), y2: o.y + dy * Math.min(t, 2000), hit: t <= 2000 };
      return t <= 2000 ? Math.max(20, t) : 9999;
    }
    frontCube(kinds) {
      let best = null, bd = Infinity;
      for (const c of this.floorPieces()) {
        if (kinds && !kinds.includes(c.kind)) continue;
        const l = toLocal(this.robot, c.x, c.y);
        if (Math.abs(l.x) < 90 && l.y > this.hl - 10 && l.y < this.hl + 120 && l.y < bd) { best = c; bd = l.y; }
      }
      return best;
    }
    pieceColor(c) {
      if (!c) return "NONE";
      if (c.kind === "cube") return c.color;
      if (c.kind === "pin") return { red: "RED", blue: "BLUE", yellow: "YELLOW", redblue: "RED" }[c.color];
      if (c.kind === "cone") return { red: "RED", blue: "BLUE", yellow: "YELLOW" }[c.color] || "NONE";
      return "NONE";
    }
    optical(what, port) {
      const s = port == null ? this.firstSensor("optical") : this.sensorAt(port, "optical");
      if (!s) return what === "near" ? false : what === "color" ? "NONE" : 0;
      const c = this.robot.held || this.frontCube() || (s.mount === "front" ? this.robot.stored[this.robot.stored.length - 1] : null);
      const col = this.pieceColor(c);
      if (what === "near") return !!c;
      if (what === "color") return col;
      if (what === "hue") return COLORS[col] ? COLORS[col].hue : 28;
      if (what === "brightness") return c ? (c.kind === "cup" ? 40 : 62) : 6;
      return 0;
    }
    bumper(port) {
      const s = port == null ? this.firstSensor("bumper") : this.sensorAt(port, "bumper");
      if (!s) return false;
      const back = s.mount === "back";
      if (back ? this.backBlocked : this.frontBlocked) return true;
      const y = back ? -this.hl - 14 : this.hl + 14;
      for (let lx = -this.hw; lx <= this.hw; lx += 33) {
        const p = toWorld(this.robot, lx, y);
        if (p.x < 0 || p.y < 0 || p.x > FIELD || p.y > FIELD) return true;
        for (const w of this.walls) if (inRect(p, w)) return true;
        for (const c of this.floorPieces()) if (inRect(p, pieceRect(c))) return true;
        for (const g of this.goals) if (Math.hypot(p.x - g.x, p.y - g.y) < g.r) return true;
      }
      return false;
    }

    // ---------- collisions
    corners(r, hwIn, hlIn) {
      const hw = (hwIn || this.hw) + 25, hl = hlIn || this.hl;
      return [[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl], [0, hl], [-hw, 0], [hw, 0], [0, -hl]].map(([a, b]) => toWorld(r, a, b));
    }
    overlapsBox(r, hw, hl, cx, cy, rad_) {   // circle (cx, cy, rad_) vs robot rectangle
      const l = toLocal(r, cx, cy);
      const dx = l.x - clamp(l.x, -hw, hw), dy = l.y - clamp(l.y, -hl, hl);
      return Math.hypot(dx, dy) < rad_;
    }
    blockedAt(r) {
      for (const p of this.corners(r)) {
        if (p.x < 0 || p.y < 0 || p.x > FIELD || p.y > FIELD) return true;
        for (const w of this.walls) if (inRect(p, w)) return true;
      }
      for (const w of this.walls) {
        for (const q of [[w.x, w.y], [w.x + w.w, w.y], [w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]) {
          const l = toLocal(r, q[0], q[1]);
          if (Math.abs(l.x) < this.hw + 25 && Math.abs(l.y) < this.hl) return true;
        }
      }
      for (const g of this.goals) if (this.overlapsBox(r, this.hw + 25, this.hl, g.x, g.y, g.r)) return true;
      for (const op of this.opponents) if (this.overlapsBox(r, this.hw + 25, this.hl, op.x, op.y, op.hw)) return true;
      return false;
    }
    pieceFree(c, x, y) {
      const R = pieceR(c);
      if (x < R || y < R || x > FIELD - R || y > FIELD - R) return false;
      const cr = { x: x - R, y: y - R, w: R * 2, h: R * 2 };
      for (const w of this.walls) if (!(cr.x > w.x + w.w || cr.x + cr.w < w.x || cr.y > w.y + w.h || cr.y + cr.h < w.y)) return false;
      for (const g of this.goals) if (Math.hypot(x - g.x, y - g.y) < g.r + R) return false;
      for (const o of this.floorPieces()) if (o !== c && Math.hypot(o.x - x, o.y - y) < (pieceR(o) + R) * 0.9) return false;
      return true;
    }
    pushCubes(r) {
      const hw = this.hw + 25, hl = this.hl;
      for (const c of this.floorPieces()) {
        const R = pieceR(c);
        const l = toLocal(r, c.x, c.y);
        const cx = clamp(l.x, -hw, hw), cy = clamp(l.y, -hl, hl);
        const dx = l.x - cx, dy = l.y - cy, d = Math.hypot(dx, dy), inside = dx === 0 && dy === 0;
        if (d >= R && !inside) continue;
        let nx, ny, push;
        if (inside) {
          const opts = [[hl - l.y, 0, 1], [l.y + hl, 0, -1], [hw - l.x, 1, 0], [l.x + hw, -1, 0]].sort((a, b) => a[0] - b[0]);
          const w = toWorld({ x: 0, y: 0, h: r.h }, opts[0][1], opts[0][2]);
          nx = w.x; ny = w.y; push = opts[0][0] + R;
        } else {
          const w1 = toWorld(r, cx, cy);
          nx = (c.x - w1.x) / (d || 1); ny = (c.y - w1.y) / (d || 1); push = R - d;
        }
        const nxp = c.x + nx * push, nyp = c.y + ny * push;
        if (!this.pieceFree(c, nxp, nyp)) {
          // a piece that's already under the robot must never freeze it in place: let it slide through
          if (this.overlapsBox(this.robot, hw, hl, c.x, c.y, R * 0.8)) continue;
          return false;
        }
        c.x = nxp; c.y = nyp;
      }
      return true;
    }

    // ---------- scoring a held piece onto a goal (Override)
    goalInFront(r, hl) {
      let best = null, bd = Infinity;
      for (const g of this.goals) {
        const l = toLocal(r, g.x, g.y);
        if (Math.abs(l.x) < 170 && l.y > hl - 30 && l.y < hl + 300 && l.y < bd) { best = g; bd = l.y; }
      }
      return best;
    }
    placePiece(c, opts = {}) {
      const r = opts.robot || this.robot, hl = opts.hl || this.hl, arm = opts.arm != null ? opts.arm : (this.cfg.front.type === "intake" ? 12 : this.robot.arm);
      const alliance = opts.alliance || "red";
      const g = (c.kind === "pin" || c.kind === "cup" || c.kind === "cone") ? this.goalInFront(r, hl) : null;
      if (g && arm >= GOAL_ARM[g.kind] && g.stack.length < g.cap) {
        g.stack.push(c); c.goal = g.id; c.stored = false; c.x = g.x; c.y = g.y; c.auton = this.phase === "auton";
        this.emit("score", `${c.kind === "pin" ? c.color + " pin" : c.kind === "cone" ? c.color + " cone" : c.side + " cup"} on the ${g.kind === "center" ? "center" : g.kind} goal`);
        if (g.kind === "alliance" && g.color !== alliance) this.emit("warn", `That was the ${g.color} alliance's goal. In Override you may not touch the other alliance's goals.`);
        return true;
      }
      if (g && opts.player !== false) {
        if (g.stack.length >= g.cap) this.emit("hint", `That goal is full (${g.cap} pieces in this practice field).`);
        else if (arm < GOAL_ARM[g.kind]) this.emit("hint", `Raise the arm higher to reach that goal (about ${GOAL_ARM[g.kind]}° for a ${g.kind} goal).`);
      }
      const p = toWorld(r, 0, hl + 70);
      c.stored = false; c.goal = null;
      c.x = clamp(p.x, pieceR(c), FIELD - pieceR(c)); c.y = clamp(p.y, pieceR(c), FIELD - pieceR(c));
      return false;
    }
    canTake(list, c) {
      if (c.kind === "cube") return list.length < 2;
      return !list.some((x) => x.kind === c.kind);          // possession limit: 1 pin + 1 cup
    }

    // ---------- physics step
    step(dt) {
      this.t += dt;
      const r = this.robot, cfg = this.cfg, geo = this.geo;
      const driveSet = new Set(this.driveMotors);
      const nDrive = Math.max(1, this.driveMotors.length);
      for (const p in this.motors) {
        const m = this.motors[p];
        if (!m.present) { m.vel = 0; m.want = 0; continue; }
        const maxDps = m.rpm * 6;
        let desired = 0;
        if (m.mode === "spin") desired = (m.cmd / 100) * maxDps;
        else if (m.mode === "target") {
          const err = m.target - m.raw;
          const vmax = (m.tvel / 100) * maxDps;
          desired = clamp(err * 9, -vmax, vmax);
          if (Math.abs(err) < 1.0 / scaleOf(m) && Math.abs(m.vel) < maxDps * 0.08) { m.mode = "idle"; m.done = true; m.raw = m.target; m.vel = 0; desired = 0; }
        }
        const tau = driveSet.has(+p) ? 0.12 * (this.mass / 4.5) / (nDrive / 2) : 0.08;
        const acc = maxDps / Math.max(0.04, tau);
        m.vel += clamp(desired - m.vel, -acc * dt, acc * dt);
        m.want = desired;
        m.stalled = false;
      }
      // drivetrain: motors on the same side share an axle or chain, so they turn together
      const gr = geo.ratio;
      const dirOf = (m) => revSign(m) * (m.dev.side === "R" ? -1 : 1) * (m.dev.flipped ? -1 : 1);
      const dms = cfg.drive.motors.map((d) => this.motors[d.port]).filter((m) => m && m.present && m.dev && m.dev.group === "drive");
      const groupKey = cfg.drive.type === "mecanum" ? (m) => m.dev.role : (m) => m.dev.side;
      const groups = {}, wheelOf = {};
      for (const m of dms) (groups[groupKey(m)] = groups[groupKey(m)] || []).push(m);
      for (const [g, list] of Object.entries(groups)) {
        const mean = list.reduce((a, m) => a + (m.vel * dirOf(m)) / gr, 0) / list.length;
        wheelOf[g] = mean;
        for (const m of list) {
          const v = (mean * gr) / dirOf(m);
          if (Math.abs(m.want) > m.rpm * 0.6 && Math.abs(v - m.want) > m.rpm * 6 * 0.35) m.stalled = true;
          m.vel = v;
        }
      }
      if (cfg.drive.type !== "mecanum" && groups.L && groups.R && !this.warned.has("spinhint")) {
        const wl = groups.L[0].want, wr = groups.R[0].want;
        if (Math.abs(wl) > 60 && Math.abs(wr) > 60 && Math.sign(wl) === Math.sign(wr) && Math.abs(wl - wr) < Math.abs(wl) * 0.2 &&
            Math.sign(wheelOf.L || 0) !== Math.sign(wheelOf.R || 0) && Math.abs(wheelOf.L || 0) > 30)
          this.warnOnce("spinhint", "Both drive sides were told to go FORWARD, but the wheels are turning opposite ways, so the robot spins. The right-side motors face the other way: set reversed=True for them (or use the Robot tab's config code).");
      }
      const toMm = (degps) => (degps / 360) * geo.wheelTravel;
      let vF = 0, vS = 0, dh = 0;
      const realK = this.realism ? 0.985 : 1.0;
      const scrub = this.realism ? ({ omni: 0.97, traction: 0.85, mecanum: 0.9 }[cfg.drive.wheelKind] || 0.95) : 1.0;
      if (cfg.drive.type === "mecanum") {
        const w = (k) => toMm(wheelOf[k] || 0);
        const FL = w("FL"), FR = w("FR") * realK, BL = w("BL"), BR = w("BR") * realK;
        vF = (FL + FR + BL + BR) / 4;
        vS = cfg.drive.wheelKind === "mecanum" ? ((FL - FR - BL + BR) / 4) * 0.85 : 0;
        const k = (geo.track + geo.wheelbase) / 2;
        dh = ((FL - FR + BL - BR) / 4 / k) * (180 / Math.PI) * scrub * dt;
        r.wheelL += (((wheelOf.FL || 0) + (wheelOf.BL || 0)) / 2) * dt; r.wheelR += (((wheelOf.FR || 0) + (wheelOf.BR || 0)) / 2) * dt;
      } else {
        const vL = toMm(wheelOf.L || 0), vR = toMm(wheelOf.R || 0) * realK;
        vF = (vL + vR) / 2;
        dh = ((vL - vR) / geo.track) * (180 / Math.PI) * scrub * dt;
        r.wheelL += (wheelOf.L || 0) * dt; r.wheelR += (wheelOf.R || 0) * dt;
      }
      const cand = { ...r, h: r.h + dh, rot: r.rot + dh };
      const hr = rad(cand.h);
      cand.x = r.x + (vF * Math.sin(hr) + vS * Math.cos(hr)) * dt;
      cand.y = r.y + (vF * Math.cos(hr) - vS * Math.sin(hr)) * dt;
      this.blocked = false;
      const wantF = dms.reduce((a, m) => a + m.want * dirOf(m), 0);
      if (wantF <= 1) this.frontBlocked = false;
      if (wantF >= -1) this.backBlocked = false;
      if (Math.abs(vF) + Math.abs(vS) > 0.01 || Math.abs(dh) > 1e-6) {
        const save = this.cubes.map((c) => ({ x: c.x, y: c.y }));
        if (this.blockedAt(cand) || !this.pushCubes(cand)) {
          this.cubes.forEach((c, i) => { c.x = save[i].x; c.y = save[i].y; });
          this.blocked = true; this.frontBlocked = vF > 1; this.backBlocked = vF < -1;
          for (const m of dms) if (Math.abs(m.want) > 1) { m.stalled = true; m.vel = 0; }
        } else {
          Object.assign(r, { x: cand.x, y: cand.y, h: cand.h, rot: cand.rot });
        }
      }
      for (const m of dms) m.raw += m.vel * dt;
      // arm (claw robots and manipulators)
      const hasArm = cfg.front.type === "claw" || cfg.front.type === "manip";
      // one or two arm motors (a second motor on the other tower is mounted mirrored, so its code needs reversed=True)
      const armMs = hasArm ? [[cfg.front.arm.port, 1], [cfg.front.arm.port2, -1]].filter(([p]) => p)
        .map(([p, mir]) => ({ m: this.motors[p], mir })).filter(({ m }) => m && m.present && m.dev.group === "arm") : [];
      if (armMs.length) {
        const a = cfg.front.arm, armRatio = a.driven / a.driving, L = (a.length * RB.IN) / 1000 * (RB.tallLift(a) ? 2 : 1);
        const dir = (x) => revSign(x.m) * x.mir;
        const load = r.held ? (r.held.kind === "cube" ? 0.11 : 0.06) : r.stored.length * 0.06;
        const pushes = armMs.map((x) => x.m.vel * dir(x));
        const fighting = armMs.length > 1 && pushes[0] * pushes[1] < 0 && armMs.every((x) => Math.abs(x.m.want) > 1);
        const avail = armMs.reduce((t, x) => t + x.m.torque * (x.m.maxTorque / 100), 0) * armRatio;
        const need = (0.35 * L / 2 + load * L) * 9.81 * Math.cos(rad(r.arm));
        let move = fighting ? 0 : (pushes.reduce((t, v) => t + v, 0) / armMs.length / armRatio) * dt;
        let stall = fighting;
        if (fighting && !this.armFightHinted) { this.armFightHinted = true; this.emit("hint", "The two arm motors are fighting each other! The motor on the other tower is mounted the other way, so one of them needs reversed=True."); }
        const anyWant = armMs.some((x) => Math.abs(x.m.want) > 1);
        const idle = armMs.every((x) => x.m.mode === "idle"), hold = armMs.some((x) => x.m.stopping === "hold"), coast = armMs.every((x) => x.m.stopping === "coast");
        if (move > 0 && need > avail) { move = 0; if (anyWant) stall = true; }
        else if (move > 0) move *= clamp(1 - need / avail, 0.15, 1);
        if (idle && !hold) move -= (coast || need > avail ? 45 : (load ? 4 : 0)) * dt;
        if (idle && hold && need > avail) move -= 6 * dt;
        if ((r.arm + move > 100 && move > 0) || (r.arm + move < 0 && move < 0)) {
          move = clamp(r.arm + move, 0, 100) - r.arm; if (anyWant) stall = true;
        }
        r.arm = clamp(r.arm + move, 0, 100);
        for (const x of armMs) {
          x.m.raw += move * armRatio * dir(x);
          if (stall && Math.abs(x.m.want) > 1) { x.m.stalled = true; x.m.vel = 0; }
        }
      }
      // claw
      const claw = cfg.front.type === "claw" ? this.motors[cfg.front.claw.port] : null;
      if (claw && claw.present && claw.dev.group === "claw") {
        const hi = r.held ? 0.8 : 1.0;
        let move = ((claw.vel * revSign(claw)) / 180) * dt;
        if ((r.claw + move > hi && move > 0) || (r.claw + move < 0 && move < 0)) {
          move = clamp(r.claw + move, 0, hi) - r.claw; if (Math.abs(claw.want) > 1) { claw.stalled = true; claw.vel = 0; }
        }
        claw.raw += move * 180 * revSign(claw);
        r.claw = clamp(r.claw + move, 0, 1);
        if (!r.held && r.claw > 0.72 && r.arm < 30) {
          const c = this.frontCube();
          if (c) { r.held = c; r.claw = Math.min(r.claw, 0.8); this.emit("grab", this.pieceName(c)); }
        }
        if (r.held && r.claw < 0.6) { const c = r.held; r.held = null; const scored = this.placePiece(c); if (!scored) this.emit("drop", this.pieceName(c)); }
      }
      // intake rollers (front intake, or at the end of a manipulator arm)
      const intakeType = cfg.front.type === "intake" || cfg.front.type === "manip";
      const intake = intakeType ? this.motors[cfg.front.intake.port] : null;
      if (intake && intake.present && intake.dev.group === "intake") {
        const sp = (intake.vel * revSign(intake)) / (intake.rpm * 6);
        r.intakeSpin += intake.vel * revSign(intake) * dt;
        intake.raw += intake.vel * dt;
        const low = cfg.front.type === "intake" || r.arm < 25;
        if (sp > 0.3 && low) {
          const c = this.frontCube();
          if (c && this.canTake(r.stored, c)) { c.stored = true; r.stored.push(c); this.emit("grab", this.pieceName(c)); }
          else if (c) intake.stalled = true;
        } else if (sp < -0.3 && r.stored.length && (!this._ejectAt || this.t - this._ejectAt > 0.45)) {
          // release a pin first, so a cup can go on top of it afterwards
          const i = r.stored.findIndex((x) => x.kind === "pin");
          const c = r.stored.splice(i >= 0 ? i : r.stored.length - 1, 1)[0];
          this._ejectAt = this.t;
          const scored = this.placePiece(c);
          if (!scored) this.emit("drop", this.pieceName(c));
        }
      }
      for (const p in this.motors) {
        const m = this.motors[p];
        if (m.present && m.dev && !["drive", "arm", "claw", "intake"].includes(m.dev.group)) m.raw += m.vel * dt;
      }
      r.h = ((r.h % 360) + 360) % 360;
      if (r.held) { const c = toWorld(r, 0, this.hl + 60); r.held.x = c.x; r.held.y = c.y; }
      for (const c of r.stored) { c.x = r.x; c.y = r.y; }
      // Override: toggles, opponents, auton snapshot
      if (this.toggles.length) this.updateToggles(r, this.hw, this.hl, "red", "player");
      if (this.opponents.length) this.stepOpponents(dt);
      if (this._lastPhase === "auton" && this.phase !== "auton" && this.goals.length) this.autonSnap = this.overrideScore(true);
      if (this.phase === "auton" && this._lastPhase !== "auton") this.autonSnap = null;
      this._lastPhase = this.phase;
      // inertial: moving while calibrating ruins it
      if (this.t < this.inertial.calibUntil && this.inertial.calibStart) {
        const s = this.inertial.calibStart;
        if (Math.hypot(r.x - s.x, r.y - s.y) > 5 || Math.abs(r.h - s.h) > 1) this.inertial.drift = 0.6;
      }
      if (this.inertial.drift) this.inertial.zero -= this.inertial.drift * dt;
      for (const p in this.motors) {
        const m = this.motors[p];
        if (m.stalled) { m.stallTime += dt; m.temp = Math.min(100, m.temp + 3 * dt); }
        else { m.stallTime = 0; m.temp = Math.max(22, m.temp - 0.6 * dt); }
      }
      const last = this.trail[this.trail.length - 1];
      if (Math.hypot(r.x - last.x, r.y - last.y) > 25) { this.trail.push({ x: r.x, y: r.y }); if (this.trail.length > 4000) this.trail.shift(); }
      this.waiters = this.waiters.filter((w) => {
        const ms = w.ports.map((p) => this.motor(p));
        if (ms.every((m) => m.done || !m.present)) { w.resolve(true); return false; }
        if (w.deadline != null && this.t >= w.deadline) { ms.forEach((m) => { m.mode = "idle"; m.done = true; m.cmd = 0; }); w.resolve(false); return false; }
        if (!this.stallHinted && this.t - w.since > 1.5 && ms.some((m) => m.stallTime > 1.2)) {
          this.stallHinted = true;
          const m = ms.find((x) => x.stallTime > 1.2), g = m.dev && m.dev.group;
          this.emit("hint", g === "claw" ? "The claw motor is stalled: it's squeezing something and can't reach its target. Use claw_motor.set_timeout(1, SECONDS) so your program doesn't wait forever."
            : g === "arm" ? "The arm motor is stalled: it's at the end of its travel or too weak for the load. Try a smaller target, a stronger gear ratio, or set_timeout()."
            : g === "drive" && this.cfg.drive.layout === "ends" ? "The drive motors are stalled, probably fighting each other. In a gear train, gears that touch turn opposite ways, so the front and back motors must spin the opposite way from the middle one. Use the Robot tab's config code (it sets reversed=True/False for you)."
            : g === "drive" ? "The drive motors are stalled. Either the robot is pushing against something, or two motors on the same side are fighting (check reversed=True/False and the wiring)."
            : "A motor is stalled and can't reach its target. Press Stop, or use set_timeout().");
        }
        return true;
      });
      this.updateAutonZones();
    }
    pieceName(c) { return c.kind === "cube" ? c.color.toLowerCase() + " cube" : c.kind === "pin" ? (c.color === "redblue" ? "red/blue" : c.color) + " pin" : c.kind === "cone" ? c.color + " cone" : c.side + " cup"; }
    updateToggles(r, hw, hl, alliance, who) {
      for (const t of this.toggles) {
        const touching = this.overlapsBox(r, hw + 25, hl + 10, t.x, t.y, 90);
        if (touching && !t.touching[who] && t.state !== alliance) { t.state = alliance; this.emit(who === "player" ? "toggle" : "aitoggle", `${t.quad} toggle is now ${alliance}`); }
        t.touching[who] = touching;
      }
    }

    // ---------- computer opponent (simple, kinematic)
    stepOpponents(dt) {
      if (this.phase !== "auton" && this.phase !== "driver") return;
      const L = AI_LEVELS[this.aiLevel] || AI_LEVELS.medium;
      for (const op of this.opponents) {
        op.timer = Math.max(0, op.timer - dt);
        const endgame = this.phase === "driver" && this.phaseLeft > 0 && this.phaseLeft < 13;
        if (!op.task || op.task.done || (endgame && op.task.type !== "park")) op.task = this.aiChooseTask(op, endgame);
        const tk = op.task; if (!tk) continue;
        if (tk.type === "park" && op.parked) continue;
        const dx = tk.x - op.x, dy = tk.y - op.y, dist = Math.hypot(dx, dy);
        const want = ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
        let dh = ((want - op.h + 540) % 360) - 180;
        const near = tk.type === "park" ? 60 : tk.type === "toggle" ? 0 : 300;
        if (dist > near) {
          const turn = clamp(dh, -L.turn * dt, L.turn * dt);
          op.h = (op.h + turn + 360) % 360;
          if (Math.abs(dh) < 35) {
            const sp = Math.min(L.speed, dist * 3) * dt;
            const nx = op.x + Math.sin(rad(op.h)) * sp, ny = op.y + Math.cos(rad(op.h)) * sp;
            if (this.aiFree(op, nx, ny)) { op.x = nx; op.y = ny; op.wheel += sp; op.stuck = 0; }
            else if ((op.stuck += dt) > 1.2) { op.task.done = true; op.stuck = 0; op.h = (op.h + 70) % 360; }
          }
          if (tk.type === "toggle") { this.updateToggles(op, op.hw, op.hl, "blue", "ai" + op.id); if (this.toggles.find((t) => t.id === tk.id).state === "blue") tk.done = true; }
        } else {
          if (tk.type === "park") { op.parked = true; continue; }
          if (Math.abs(dh) > 8) { op.h = (op.h + clamp(dh, -L.turn * dt, L.turn * dt) + 360) % 360; continue; }
          if (!tk.acting) { tk.acting = true; op.timer = L.act; }
          if (op.timer > 0) continue;
          if (tk.type === "pick") {
            const c = tk.piece;
            if (!c.stored && c.goal == null && this.robot.held !== c && Math.hypot(c.x - op.x, c.y - op.y) < 450) { c.stored = true; op.held.push(c); }
          } else if (tk.type === "score") {
            const c = op.held.find((x) => x.kind === "pin");
            if (c) {
              const g = this.goals.find((g) => g.id === tk.goal);
              if (g && g.stack.length < g.cap) { op.held.splice(op.held.indexOf(c), 1); g.stack.push(c); c.goal = g.id; c.stored = false; c.x = g.x; c.y = g.y; c.auton = this.phase === "auton"; this.emit("aiscore", g.kind); }
            }
          }
          tk.done = true;
        }
      }
      for (const op of this.opponents) for (const c of op.held) { c.x = op.x; c.y = op.y; }
    }
    aiFree(op, x, y) {
      const r = { x, y, h: op.h };
      for (const p of this.corners(r, op.hw - 25, op.hl)) if (p.x < 0 || p.y < 0 || p.x > FIELD || p.y > FIELD) return false;
      for (const g of this.goals) if (this.overlapsBox(r, op.hw, op.hl, g.x, g.y, g.r)) return false;
      if (this.overlapsBox(this.robot, this.hw + 25, this.hl, x, y, op.hw)) return false;
      for (const o of this.opponents) if (o !== op && Math.hypot(o.x - x, o.y - y) < op.hw * 2) return false;
      return true;
    }
    aiChooseTask(op, endgame) {
      const mf = this.midfield;
      if (endgame) return { type: "park", x: mf.x + mf.w / 2 + 300 * (op.id ? -1 : 1) * 0 + 250, y: mf.y + mf.h / 2 + (op.id ? -300 : 300) };
      const auton = this.phase === "auton";
      const pin = op.held.find((x) => x.kind === "pin");
      const approach = (tx, ty) => {      // a point 300 mm away from the target, on the robot's side
        const d = Math.hypot(tx - op.x, ty - op.y) || 1;
        return { x: tx - ((tx - op.x) / d) * 300, y: ty - ((ty - op.y) / d) * 300 };
      };
      if (pin) {
        const goals = this.goals.filter((g) => g.stack.length < g.cap && (g.kind !== "alliance" || g.color === "blue") && (!auton || g.x > this.autonLine));
        goals.sort((a, b) => (a.kind === "alliance" ? -400 : 0) + Math.hypot(a.x - op.x, a.y - op.y) - ((b.kind === "alliance" ? -400 : 0) + Math.hypot(b.x - op.x, b.y - op.y)));
        const g = goals[0];
        if (g) { const a = approach(g.x, g.y); return { type: "score", goal: g.id, x: g.x, y: g.y, ax: a.x, ay: a.y }; }
      }
      if (this.aiLevel !== "easy" && !auton) {
        const t = this.toggles.find((t) => t.state !== "blue" && (this.aiLevel === "hard" || t.x > C));
        if (t && Math.random() < 0.35) return { type: "toggle", id: t.id, x: t.x, y: t.y < C ? t.y + 260 : t.y - 260 };
      }
      const wantColors = this.aiLevel === "easy" ? ["blue"] : ["blue", "yellow", "redblue"];
      const pins = this.floorPieces().filter((c) => c.kind === "pin" && wantColors.includes(c.color) && (!auton || c.x > this.autonLine + 150));
      pins.sort((a, b) => Math.hypot(a.x - op.x, a.y - op.y) - Math.hypot(b.x - op.x, b.y - op.y));
      if (pins.length) return { type: "pick", piece: pins[0], x: pins[0].x, y: pins[0].y };
      return { type: "park", x: this.midfield.x + this.midfield.w / 2 + 250, y: this.midfield.y + this.midfield.h / 2 };
    }

    // ---------- scores
    robotsInMidfield() {
      const mf = this.midfield; if (!mf) return { red: 0, blue: 0 };
      const inside = (r, hw, hl) => this.corners(r, hw, hl).every((p) => inRect(p, mf));
      return { red: inside(this.robot, this.hw, this.hl) ? 1 : 0, blue: this.opponents.filter((o) => inside(o, o.hw - 25, o.hl)).length };
    }
    overrideScore(noPark) {
      const s = { red: { pins: 0, yellow: 0, park: 0, auto: 0, total: 0 }, blue: { pins: 0, yellow: 0, park: 0, auto: 0, total: 0 } };
      const mid = this.robotsInMidfield();
      const centerOwner = mid.red > mid.blue ? "red" : mid.blue > mid.red ? "blue" : null;
      for (const g of this.goals) {
        const owner = g.kind === "center" ? centerOwner : (() => { const t = this.toggles.find((t) => t.quad === g.quad); return t && t.state !== "yellow" ? t.state : null; })();
        g.stack.forEach((c, i) => {
          if (c.kind !== "pin") return;
          const covered = g.stack.slice(i + 1).some((x) => x.kind === "cup" && x.side === "solid");   // a solid cup above hides it
          if (covered) return;
          for (const half of PIN_HALVES[c.color]) {
            if (half === "red") s.red.pins += 5;
            else if (half === "blue") s.blue.pins += 5;
            else if (half === "yellow" && owner) s[owner].yellow += 10;
          }
        });
      }
      if (!noPark) { s.red.park = mid.red * 8; s.blue.park = mid.blue * 8; }
      if (!noPark && this.autonSnap) {
        const a = this.autonSnap.red.total, b = this.autonSnap.blue.total;
        if (a > b) s.red.auto = 12; else if (b > a) s.blue.auto = 12; else if (a + b > 0) { s.red.auto = 6; s.blue.auto = 6; }
      }
      for (const k of ["red", "blue"]) s[k].total = s[k].pins + s[k].yellow + s[k].park + s[k].auto;
      s.midfield = mid; s.centerOwner = centerOwner;
      return s;
    }
    updateAutonZones() {
      if (this.phase !== "auton" || this.goals.length) return;
      for (const c of this.cubes) {
        if (c.autonZone || this.robot.held === c || c.stored) continue;
        const z = this.zones.find((z) => z.kind && z.kind !== "park" && inRect(c, z));
        if (z) c.autonZone = z.kind;
      }
    }
    score() {
      if (this.scenarioKey !== "rescue") return null;
      let base = 0, color = 0, auton = 0;
      for (const c of this.cubes) {
        if (this.robot.held === c || c.stored) continue;
        const z = this.zones.find((z) => z.kind && z.kind !== "park" && inRect(c, z));
        if (!z) continue;
        if (z.kind === "base") base++;
        else if ((z.kind === "red" && c.color === "RED") || (z.kind === "blue" && c.color === "BLUE")) color++;
        if (c.autonZone) auton++;
      }
      const park = this.zones.find((z) => z.kind === "park");
      const parked = this.corners(this.robot).every((p) => inRect(p, park));
      return { base, color, auton, parked, total: base * 2 + color * 5 + auton * 3 + (parked ? 5 : 0) };
    }
    stopAll() {
      for (const p in this.motors) { const m = this.motors[p]; m.mode = "idle"; m.cmd = 0; m.done = true; }
      this.waiters.forEach((w) => w.resolve(false)); this.waiters = [];
    }
  }

  root.RoverSim = { Sim, SCENARIOS, FIELD, TILE, CUBE, COLORS, PIN_HALVES, RADIUS, GOAL_ARM, toWorld, toLocal };
})(typeof window !== "undefined" ? window : globalThis);
