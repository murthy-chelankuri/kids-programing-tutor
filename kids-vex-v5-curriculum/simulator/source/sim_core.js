/* Rover Simulator: world, physics, motors, and sensors for any robot design (no DOM).
   Units: mm, degrees, seconds. Heading is a compass heading: 0 = up the field (+y), clockwise positive. */
(function (root) {
  const RB = root.RoverRobots;
  const FIELD = 3658;                 // 12 ft square VEX field
  const TILE = FIELD / 6;
  const CUBE = 127;                   // 5" cube
  const COLORS = { RED: { hue: 4, rgb: "#e53935" }, BLUE: { hue: 222, rgb: "#1e88e5" },
                   GREEN: { hue: 122, rgb: "#43a047" }, YELLOW: { hue: 52, rgb: "#fdd835" } };

  // ---------------------------------------------------------------- scenarios
  const SCENARIOS = {
    open: { name: "Open field", desc: "An empty field with room to drive.",
      robot: { x: FIELD / 2, y: 900, h: 0 }, walls: [], cubes: [], zones: [] },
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
  function cubeRect(c) { return { x: c.x - CUBE / 2, y: c.y - CUBE / 2, w: CUBE, h: CUBE }; }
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
      this.robot = { x: sc.robot.x, y: sc.robot.y, h: sc.robot.h, rot: sc.robot.h, arm: 0, claw: 0.85, held: null, stored: [], wheelL: 0, wheelR: 0, intakeSpin: 0 };
      this.cubes = sc.cubes.map((c, i) => ({ id: i, x: c.x, y: c.y, color: c.color, autonZone: null, stored: false }));
      if (sc.cubeInClaw && this.cubes[0]) {        // put the cube where this robot's claw or intake is
        const p = toWorld(this.robot, 0, this.hl + 55);
        this.cubes[0].x = p.x; this.cubes[0].y = p.y;
      }
      this.motors = {};
      for (let p = 1; p <= 21; p++) this.motors[p] = makeMotor(p, this.dev(p));
      this.inertial = { zero: sc.robot.h, rotZero: sc.robot.h, calibUntil: 0, drift: 0 };
      this.trail = [{ x: this.robot.x, y: this.robot.y }];
      this.waiters = [];
      this.blocked = false; this.frontBlocked = false; this.backBlocked = false;
      this.stallHinted = false;
      this.phase = null;
      this.events = [];
      this.beams = {};
      this.warned = new Set();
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
      if (!m.present) return;                                   // nothing plugged in: commands do nothing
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
    firstSensor(type) {
      const s = this.cfg.sensors.find((x) => x.type === type || (type === "bumper" && x.type === "limit"));
      return s ? { ...s } : null;
    }
    distance(port) {
      const s = port == null ? this.firstSensor("distance") : this.sensorAt(port, "distance");
      if (!s) return 0;
      const { o, dx, dy } = this.mountRay(s.mount);
      let t = rayField(o.x, o.y, dx, dy);
      for (const w of this.walls) t = Math.min(t, rayBox(o.x, o.y, dx, dy, w));
      for (const c of this.cubes) if (this.robot.held !== c && !c.stored) t = Math.min(t, rayBox(o.x, o.y, dx, dy, cubeRect(c)));
      this.beams[s.port] = { x1: o.x, y1: o.y, x2: o.x + dx * Math.min(t, 2000), y2: o.y + dy * Math.min(t, 2000), hit: t <= 2000 };
      return t <= 2000 ? Math.max(20, t) : 9999;
    }
    frontCube() {
      for (const c of this.cubes) {
        if (this.robot.held === c || c.stored) continue;
        const l = toLocal(this.robot, c.x, c.y);
        if (Math.abs(l.x) < 85 && l.y > this.hl - 10 && l.y < this.hl + 110) return c;
      }
      return null;
    }
    optical(what, port) {
      const s = port == null ? this.firstSensor("optical") : this.sensorAt(port, "optical");
      if (!s) return what === "near" ? false : what === "color" ? "NONE" : 0;
      const c = this.robot.held || this.frontCube() || (s.mount === "front" ? this.robot.stored[this.robot.stored.length - 1] : null);
      if (what === "near") return !!c;
      if (what === "color") return c ? c.color : "NONE";
      if (what === "hue") return c ? COLORS[c.color].hue : 28;
      if (what === "brightness") return c ? 62 : 6;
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
        for (const c of this.cubes) if (this.robot.held !== c && !c.stored && inRect(p, cubeRect(c))) return true;
      }
      return false;
    }

    // ---------- collisions
    corners(r) {
      const hw = this.hw + 25, hl = this.hl;                      // include the wheels
      return [[-hw, -hl], [hw, -hl], [hw, hl], [-hw, hl], [0, hl], [-hw, 0], [hw, 0], [0, -hl]].map(([a, b]) => toWorld(r, a, b));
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
      return false;
    }
    pushCubes(r) {
      const hw = this.hw + 25, hl = this.hl;
      for (const c of this.cubes) {
        if (this.robot.held === c || c.stored) continue;
        const R = CUBE * 0.55;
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
        const nxp = c.x + nx * push, nyp = c.y + ny * push, half = CUBE / 2;
        if (nxp < half || nyp < half || nxp > FIELD - half || nyp > FIELD - half) return false;
        const cr = { x: nxp - half, y: nyp - half, w: CUBE, h: CUBE };
        for (const w of this.walls) if (!(cr.x > w.x + w.w || cr.x + cr.w < w.x || cr.y > w.y + w.h || cr.y + cr.h < w.y)) return false;
        for (const o of this.cubes) if (o !== c && o !== this.robot.held && !o.stored && Math.abs(o.x - nxp) < CUBE && Math.abs(o.y - nyp) < CUBE) return false;
        c.x = nxp; c.y = nyp;
      }
      return true;
    }

    // ---------- physics step
    step(dt) {
      this.t += dt;
      const r = this.robot, cfg = this.cfg, geo = this.geo;
      const driveSet = new Set(this.driveMotors);
      const nDrive = Math.max(1, this.driveMotors.length);
      // 1. every motor tries to reach the speed it's told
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
      // 2. drivetrain: motors on the same side share an axle or chain, so they turn together
      const gr = geo.ratio;                                      // driven / driving
      const dirOf = (m) => revSign(m) * (m.dev.side === "R" ? -1 : 1) * (m.dev.flipped ? -1 : 1);
      const dms = cfg.drive.motors.map((d) => this.motors[d.port]).filter((m) => m && m.present && m.dev && m.dev.group === "drive");
      const groupKey = cfg.drive.type === "mecanum" ? (m) => m.dev.role : (m) => m.dev.side;
      const groups = {}, wheelOf = {};
      for (const m of dms) (groups[groupKey(m)] = groups[groupKey(m)] || []).push(m);
      for (const [g, list] of Object.entries(groups)) {
        const mean = list.reduce((a, m) => a + (m.vel * dirOf(m)) / gr, 0) / list.length;   // wheel deg/s
        wheelOf[g] = mean;
        for (const m of list) {
          const v = (mean * gr) / dirOf(m);
          if (Math.abs(m.want) > m.rpm * 0.6 && Math.abs(v - m.want) > m.rpm * 6 * 0.35) m.stalled = true;   // fighting another motor
          m.vel = v;
        }
      }
      // both sides told to go the same way, but the wheels turn opposite ways: a missing reversed=True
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
      // 3. arm + claw
      const arm = cfg.front.type === "claw" ? this.motors[cfg.front.arm.port] : null;
      const claw = cfg.front.type === "claw" ? this.motors[cfg.front.claw.port] : null;
      if (arm && arm.present && arm.dev.group === "arm") {
        const a = cfg.front.arm, armRatio = a.driven / a.driving, L = (a.length * RB.IN) / 1000;
        const avail = arm.torque * armRatio * (arm.maxTorque / 100);
        const need = (0.35 * L / 2 + (r.held ? 0.11 * L : 0)) * 9.81 * Math.cos(rad(r.arm));
        let move = ((arm.vel * revSign(arm)) / armRatio) * dt;          // arm degrees this step
        if (move > 0 && need > avail) { move = 0; if (Math.abs(arm.want) > 1) arm.stalled = true; }
        else if (move > 0) move *= clamp(1 - need / avail, 0.15, 1);
        if (arm.mode === "idle" && arm.stopping !== "hold") move -= (arm.stopping === "coast" || need > avail ? 45 : (r.held ? 4 : 0)) * dt;
        if (arm.mode === "idle" && arm.stopping === "hold" && need > avail) move -= 6 * dt;   // too heavy to hold up
        if ((r.arm + move > 100 && move > 0) || (r.arm + move < 0 && move < 0)) {
          move = clamp(r.arm + move, 0, 100) - r.arm; if (Math.abs(arm.want) > 1) arm.stalled = true;
        }
        r.arm = clamp(r.arm + move, 0, 100);
        arm.raw += move * armRatio * revSign(arm);
        if (arm.stalled) arm.vel = 0;
      }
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
          if (c) { r.held = c; r.claw = Math.min(r.claw, 0.8); this.emit("grab", c.color); }
        }
        if (r.held && r.claw < 0.6) { this.emit("drop", r.held.color); this.placeFront(r.held); r.held = null; }
      }
      // 4. intake rollers: spin forward to pull a cube in, reverse to push one out
      const intake = cfg.front.type === "intake" ? this.motors[cfg.front.intake.port] : null;
      if (intake && intake.present && intake.dev.group === "intake") {
        const sp = (intake.vel * revSign(intake)) / (intake.rpm * 6);
        r.intakeSpin += intake.vel * revSign(intake) * dt;
        intake.raw += intake.vel * dt;
        if (sp > 0.3) {
          const c = this.frontCube();
          if (c && r.stored.length < 2) { c.stored = true; r.stored.push(c); this.emit("grab", c.color); }
          else if (c) intake.stalled = true;
        } else if (sp < -0.3 && r.stored.length && !this.frontCube()) {
          if (!this._ejectAt || this.t - this._ejectAt > 0.5) {
            const c = r.stored.pop(); c.stored = false; this.placeFront(c); this._ejectAt = this.t; this.emit("drop", c.color);
          }
        }
      }
      for (const p in this.motors) {   // motors with no mechanism attached spin freely
        const m = this.motors[p];
        if (m.present && m.dev && !["drive", "arm", "claw", "intake"].includes(m.dev.group)) m.raw += m.vel * dt;
      }
      r.h = ((r.h % 360) + 360) % 360;
      if (r.held) { const c = toWorld(r, 0, this.hl + 60); r.held.x = c.x; r.held.y = c.y; }
      for (const c of r.stored) { c.x = r.x; c.y = r.y; }
      // inertial: moving while calibrating ruins it (slow drift)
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
      // finish (or time out) waiting moves
      this.waiters = this.waiters.filter((w) => {
        const ms = w.ports.map((p) => this.motor(p));
        if (ms.every((m) => m.done || !m.present)) { w.resolve(true); return false; }
        if (w.deadline != null && this.t >= w.deadline) { ms.forEach((m) => { m.mode = "idle"; m.done = true; m.cmd = 0; }); w.resolve(false); return false; }
        if (!this.stallHinted && this.t - w.since > 1.5 && ms.some((m) => m.stallTime > 1.2)) {
          this.stallHinted = true;
          const m = ms.find((x) => x.stallTime > 1.2), g = m.dev && m.dev.group;
          this.emit("hint", g === "claw" ? "The claw motor is stalled: it's squeezing something and can't reach its target. Use claw_motor.set_timeout(1, SECONDS) so your program doesn't wait forever."
            : g === "arm" ? "The arm motor is stalled: it's at the end of its travel or too weak for the load. Try a smaller target, a stronger gear ratio, or set_timeout()."
            : g === "drive" ? "The drive motors are stalled. Either the robot is pushing against something, or two motors on the same side are fighting (check reversed=True/False and the wiring)."
            : "A motor is stalled and can't reach its target. Press Stop, or use set_timeout().");
        }
        return true;
      });
      this.updateAutonZones();
    }
    placeFront(c) {
      const p = toWorld(this.robot, 0, this.hl + 70);
      c.x = clamp(p.x, CUBE / 2, FIELD - CUBE / 2); c.y = clamp(p.y, CUBE / 2, FIELD - CUBE / 2);
    }
    updateAutonZones() {
      if (this.phase !== "auton") return;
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

  root.RoverSim = { Sim, SCENARIOS, FIELD, TILE, CUBE, COLORS, toWorld, toLocal };
})(typeof window !== "undefined" ? window : globalThis);
