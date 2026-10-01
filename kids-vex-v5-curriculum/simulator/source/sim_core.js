/* Rover Simulator: world, physics, motors, and sensors (no DOM). Units: mm, degrees, seconds.
   Heading is a compass heading: 0 = up the field (+y), clockwise positive. */
(function (root) {
  const FIELD = 3658;                 // 12 ft square VEX field
  const TILE = FIELD / 6;
  const WHEEL_TRAVEL = 319.19;        // 4" wheel circumference, mm
  const TRACK = 295;                  // real wheel-to-wheel width, mm
  const BODY = { hw: 165, hl: 200 };  // half width (x) / half length (y) of chassis
  const CUBE = 127;                   // 5" cube
  const ARM_RATIO = 7;                // 12T driving 84T
  const PORTS = { left: 1, right: 10, arm: 8, claw: 3, distance: 5, optical: 6, inertial: 7, radio: 21, bumper: "A" };

  const COLORS = { RED: { hue: 4, rgb: "#e53935" }, BLUE: { hue: 222, rgb: "#1e88e5" },
                   GREEN: { hue: 122, rgb: "#43a047" }, YELLOW: { hue: 52, rgb: "#fdd835" } };

  // ---------------------------------------------------------------- scenarios
  const SCENARIOS = {
    open: { name: "Open field", desc: "An empty field with room to drive.",
      robot: { x: FIELD / 2, y: 900, h: 0 }, walls: [], cubes: [], zones: [] },
    wall: { name: "Wall ahead", desc: "A wall in front of Rover for distance-sensor practice.",
      robot: { x: FIELD / 2, y: 700, h: 0 }, walls: [{ x: 1229, y: 2400, w: 1200, h: 100 }], cubes: [], zones: [] },
    maze: { name: "Robot vacuum room", desc: "Boxes to bump into, for bumper-switch programs.",
      robot: { x: FIELD / 2, y: 1500, h: 20 },
      walls: [{ x: 500, y: 2600, w: 700, h: 260 }, { x: 2500, y: 700, w: 500, h: 500 }, { x: 2600, y: 2500, w: 300, h: 700 }, { x: 600, y: 600, w: 400, h: 300 }],
      cubes: [], zones: [] },
    pickup: { name: "Cube pickup", desc: "One red cube right in front of Rover (Lesson 11).",
      robot: { x: FIELD / 2, y: 900, h: 0 }, walls: [], cubes: [{ x: FIELD / 2, y: 1450, color: "RED" }], zones: [] },
    sorter: { name: "Color sorter", desc: "A cube already in Rover's claw (Lesson 13).",
      robot: { x: FIELD / 2, y: 1500, h: 0 }, walls: [], cubes: [{ x: FIELD / 2, y: 1750, color: "BLUE" }],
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
  function robotCorners(r, extraFront = 0) {
    return [[-BODY.hw, -BODY.hl], [BODY.hw, -BODY.hl], [BODY.hw, BODY.hl + extraFront], [-BODY.hw, BODY.hl + extraFront],
            [0, BODY.hl + extraFront], [-BODY.hw, 0], [BODY.hw, 0], [0, -BODY.hl]].map(([a, b]) => toWorld(r, a, b));
  }
  // closest point on the robot's body (in local frame) to a world point -> distance
  function distToBody(r, p) {
    const l = toLocal(r, p.x, p.y);
    const cx = clamp(l.x, -BODY.hw, BODY.hw), cy = clamp(l.y, -BODY.hl, BODY.hl);
    const dx = l.x - cx, dy = l.y - cy;
    const inside = dx === 0 && dy === 0;
    return { d: Math.hypot(dx, dy), inside, l, cx, cy };
  }
  // ray vs axis-aligned box (slab method); returns distance or Infinity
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
  function makeMotor(port) {
    return { port, gear: 200, reversed: false, mode: "idle", cmd: 0, target: 0, tvel: 50, raw: 0, zero: 0, vel: 0,
             stopping: "brake", timeout: null, torque: 100, temp: 22, stalled: false, stallTime: 0, done: true, configured: false };
  }
  const motorPos = (m) => m.raw - m.zero;                 // user-frame degrees
  const physSign = (m) => (m.reversed ? -1 : 1);

  // ---------------------------------------------------------------- simulator
  class Sim {
    constructor() { this.realism = true; this.listeners = []; this.load("open"); }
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
      this.robot = { x: sc.robot.x, y: sc.robot.y, h: sc.robot.h, rot: sc.robot.h, arm: 0, claw: 0.85, held: null };   // claw starts mostly closed, like a real Clawbot
      this.cubes = sc.cubes.map((c, i) => ({ id: i, x: c.x, y: c.y, color: c.color, autonZone: null }));
      this.motors = {};
      for (let p = 1; p <= 21; p++) this.motors[p] = makeMotor(p);
      this.motors[PORTS.right].reversed = false;
      this.inertial = { zero: sc.robot.h, rotZero: sc.robot.h, calibUntil: 0, drift: 0, rotOffset: 0 };
      this.trail = [{ x: this.robot.x, y: this.robot.y }];
      this.waiters = [];
      this.blocked = false;
      this.frontBlocked = false;
      this.stallHinted = false;
      this.phase = null;           // "auton" | "driver" | null (competition)
      this.events = [];
    }
    emit(type, data) { this.events.push({ type, data }); }

    motor(port) { return this.motors[port] || (this.motors[port] = makeMotor(port)); }
    motorCmd(port, kind, a, b) {
      const m = this.motor(port);
      switch (kind) {
        case "setup": m.gear = a; m.reversed = !!b; m.configured = true; break;
        case "spin": m.mode = "spin"; m.cmd = clamp(a, -100, 100); m.done = false; break;
        case "stop": m.mode = "idle"; m.cmd = 0; m.done = true; if (a) m.stopping = a; break;
        case "target": m.mode = "target"; m.target = a + m.zero; m.tvel = clamp(Math.abs(b), 1, 100); m.done = false; break;
        case "setpos": m.zero = m.raw - a; break;
        case "stopping": m.stopping = a; break;
        case "timeout": m.timeout = a; break;
        case "torque": m.torque = clamp(a, 0, 100); break;
        case "reversed": m.reversed = !!a; break;
      }
    }
    motorGet(port, what) {
      const m = this.motor(port);
      switch (what) {
        case "pos": return motorPos(m);
        case "vel": return (m.vel / (m.gear * 6)) * 100;          // percent
        case "rpm": return m.vel / 6;
        case "done": return m.done;
        case "spinning": return Math.abs(m.vel) > 1;
        case "temp": return m.temp;
        case "current": return m.stalled ? 2.4 : Math.min(2.5, Math.abs(m.vel) / (m.gear * 6) * 1.2 + 0.1);
        case "torque": return m.stalled ? 1.1 : 0.2;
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
    inertialCmd(cmd, v) {
      if (cmd === "calibrate") { this.inertial.calibUntil = this.t + 2.0; this.inertial.calibStart = { x: this.robot.x, y: this.robot.y, h: this.robot.h }; }
      if (cmd === "set_heading") this.inertial.zero = this.robot.h - v;
      if (cmd === "set_rotation") this.inertial.rotZero = this.robot.rot - v;
    }
    inertialGet(what) {
      const cal = this.t < this.inertial.calibUntil;
      if (what === "calibrating") return cal;
      if (what === "heading") return cal ? 0 : this.heading();
      if (what === "rotation") return cal ? 0 : this.rotation();
      return 0;
    }
    distance() {
      const o = toWorld(this.robot, 0, BODY.hl + 5);
      const dx = Math.sin(rad(this.robot.h)), dy = Math.cos(rad(this.robot.h));
      let t = rayField(o.x, o.y, dx, dy);
      for (const w of this.walls) t = Math.min(t, rayBox(o.x, o.y, dx, dy, w));
      for (const c of this.cubes) if (this.robot.held !== c) t = Math.min(t, rayBox(o.x, o.y, dx, dy, cubeRect(c)));
      this.beam = { x1: o.x, y1: o.y, x2: o.x + dx * Math.min(t, 2000), y2: o.y + dy * Math.min(t, 2000), hit: t <= 2000 };
      return t <= 2000 ? Math.max(20, t) : 9999;
    }
    clawCube() {
      for (const c of this.cubes) {
        if (this.robot.held === c) continue;
        const l = toLocal(this.robot, c.x, c.y);
        if (Math.abs(l.x) < 85 && l.y > BODY.hl - 10 && l.y < BODY.hl + 110) return c;
      }
      return null;
    }
    optical(what) {
      const c = this.robot.held || this.clawCube();
      if (what === "near") return !!c;
      if (what === "color") return c ? c.color : "NONE";
      if (what === "hue") return c ? COLORS[c.color].hue : 28;
      if (what === "brightness") return c ? 62 : 6;
      return 0;
    }
    bumper() {
      if (this.frontBlocked) return true;                  // pushing into something with the front of the robot
      for (let lx = -BODY.hw; lx <= BODY.hw; lx += 33) {
        const p = toWorld(this.robot, lx, BODY.hl + 14);
        if (p.x < 0 || p.y < 0 || p.x > FIELD || p.y > FIELD) return true;
        for (const w of this.walls) if (inRect(p, w)) return true;
        for (const c of this.cubes) if (this.robot.held !== c && inRect(p, cubeRect(c))) return true;
      }
      return false;
    }

    // ---------- physics step
    blockedAt(r) {
      for (const p of robotCorners(r)) {
        if (p.x < 0 || p.y < 0 || p.x > FIELD || p.y > FIELD) return true;
        for (const w of this.walls) if (inRect(p, w)) return true;
      }
      for (const w of this.walls) {          // wall corners poking into the robot
        for (const q of [[w.x, w.y], [w.x + w.w, w.y], [w.x, w.y + w.h], [w.x + w.w, w.y + w.h]]) {
          const l = toLocal(r, q[0], q[1]);
          if (Math.abs(l.x) < BODY.hw && Math.abs(l.y) < BODY.hl) return true;
        }
      }
      return false;
    }
    pushCubes(r) {
      // returns false if a cube can't be pushed out of the way
      for (const c of this.cubes) {
        if (this.robot.held === c) continue;
        const R = CUBE * 0.55;
        const g = distToBody(r, c);
        if (g.d >= R && !g.inside) continue;
        let nx, ny, push;
        if (g.inside) { // push out the front/back/sides, whichever is nearest
          const opts = [[BODY.hl - g.l.y, 0, 1], [g.l.y + BODY.hl, 0, -1], [BODY.hw - g.l.x, 1, 0], [g.l.x + BODY.hw, -1, 0]];
          opts.sort((a, b) => a[0] - b[0]);
          const [pen, lx, ly] = opts[0];
          const w = toWorld({ x: 0, y: 0, h: r.h }, lx, ly);
          nx = w.x; ny = w.y; push = pen + R;
        } else {
          const w1 = toWorld(r, g.cx, g.cy);
          nx = (c.x - w1.x) / (g.d || 1); ny = (c.y - w1.y) / (g.d || 1); push = R - g.d;
        }
        const nxp = c.x + nx * push, nyp = c.y + ny * push;
        const half = CUBE / 2;
        if (nxp < half || nyp < half || nxp > FIELD - half || nyp > FIELD - half) return false;
        const cr = { x: nxp - half, y: nyp - half, w: CUBE, h: CUBE };
        for (const w of this.walls) if (!(cr.x > w.x + w.w || cr.x + cr.w < w.x || cr.y > w.y + w.h || cr.y + cr.h < w.y)) return false;
        for (const o of this.cubes) if (o !== c && o !== this.robot.held && Math.abs(o.x - nxp) < CUBE && Math.abs(o.y - nyp) < CUBE) return false;
        c.x = nxp; c.y = nyp;
      }
      return true;
    }
    step(dt) {
      this.t += dt;
      const r = this.robot;
      // --- motors
      for (const p in this.motors) {
        const m = this.motors[p];
        const maxDps = m.gear * 6;
        let desired = 0;
        if (m.mode === "spin") desired = (m.cmd / 100) * maxDps;
        else if (m.mode === "target") {
          const err = m.target - m.raw;
          const vmax = (m.tvel / 100) * maxDps;
          desired = clamp(err * 9, -vmax, vmax);
          if (Math.abs(err) < 1.0 && Math.abs(m.vel) < maxDps * 0.08) { m.mode = "idle"; m.done = true; m.raw = m.target; m.vel = 0; desired = 0; }
        }
        const acc = maxDps / 0.12;
        m.vel += clamp(desired - m.vel, -acc * dt, acc * dt);
        m.want = desired;
        m.stalled = false;
      }
      // --- arm (port 8) and claw (port 3)
      const arm = this.motors[PORTS.arm], claw = this.motors[PORTS.claw];
      let armDeg = (arm.raw * physSign(arm)) / ARM_RATIO;
      let armMove = (arm.vel * physSign(arm)) / ARM_RATIO * dt;
      if (arm.mode === "idle" && arm.stopping !== "hold") armMove -= (arm.stopping === "coast" ? 45 : (r.held ? 4 : 0)) * dt;
      if ((armDeg + armMove > 100 && armMove > 0) || (armDeg + armMove < 0 && armMove < 0)) {
        armMove = clamp(armDeg + armMove, 0, 100) - armDeg; if (Math.abs(arm.want) > 1) { arm.stalled = true; arm.vel = 0; }
      }
      arm.raw += (armMove * ARM_RATIO) * physSign(arm);
      r.arm = clamp(((arm.raw * physSign(arm)) / ARM_RATIO), 0, 100);
      const clawLimitHi = r.held ? 0.8 : 1.0;
      let clawMove = (claw.vel * physSign(claw)) / 180 * dt;
      if ((r.claw + clawMove > clawLimitHi && clawMove > 0) || (r.claw + clawMove < 0 && clawMove < 0)) {
        clawMove = clamp(r.claw + clawMove, 0, clawLimitHi) - r.claw; if (Math.abs(claw.want) > 1) { claw.stalled = true; claw.vel = 0; }
      }
      claw.raw += clawMove * 180 * physSign(claw);
      r.claw = clamp(r.claw + clawMove, 0, 1);
      if (!r.held && r.claw > 0.72 && r.arm < 30) {
        const c = this.clawCube();
        if (c) { r.held = c; r.claw = Math.min(r.claw, 0.8); this.emit("grab", c.color); }
      }
      if (r.held && r.claw < 0.6) { this.emit("drop", r.held.color); this.dropCube(r.held); r.held = null; }

      // --- drivetrain (ports 1 left, 10 right; right motor is mounted mirrored)
      const L = this.motors[PORTS.left], R = this.motors[PORTS.right];
      const kL = this.realism ? 1.0 : 1.0, kR = this.realism ? 0.985 : 1.0;          // real robots never drive perfectly straight
      const vL = (L.vel * physSign(L)) / 360 * WHEEL_TRAVEL * kL;
      const vR = (-R.vel * physSign(R)) / 360 * WHEEL_TRAVEL * kR;
      const v = (vL + vR) / 2;
      const turnScale = this.realism ? 0.97 : 1.0;                                    // a little wheel scrub when turning
      const dh = ((vL - vR) / TRACK) * (180 / Math.PI) * turnScale * dt;
      const cand = { ...r, h: r.h + dh, rot: r.rot + dh };
      cand.x = r.x + v * Math.sin(rad(cand.h)) * dt;
      cand.y = r.y + v * Math.cos(rad(cand.h)) * dt;
      this.blocked = false;
      const wantForward = (L.want * physSign(L) - R.want * physSign(R)) > 1;
      if (!wantForward) this.frontBlocked = false;
      if (Math.abs(v) > 0.01 || Math.abs(dh) > 1e-6) {
        const save = this.cubes.map((c) => ({ x: c.x, y: c.y }));
        if (this.blockedAt(cand) || !this.pushCubes(cand)) {
          this.cubes.forEach((c, i) => { c.x = save[i].x; c.y = save[i].y; });
          this.blocked = true;
          this.frontBlocked = v > 1;
          for (const m of [L, R]) if (Math.abs(m.want) > 1) { m.stalled = true; m.vel = 0; }
        } else {
          Object.assign(r, { x: cand.x, y: cand.y, h: cand.h, rot: cand.rot });
        }
      }
      if (!this.blocked) { L.raw += L.vel * dt; R.raw += R.vel * dt; }
      // other motors (no physical load) integrate freely
      for (const p in this.motors) if (+p !== PORTS.left && +p !== PORTS.right && +p !== PORTS.arm && +p !== PORTS.claw) this.motors[p].raw += this.motors[p].vel * dt;
      r.h = ((r.h % 360) + 360) % 360;
      if (r.held) { const c = toWorld(r, 0, BODY.hl + 60); r.held.x = c.x; r.held.y = c.y; }
      // inertial: moving while calibrating ruins it (slow drift)
      if (this.t < this.inertial.calibUntil && this.inertial.calibStart) {
        const s = this.inertial.calibStart;
        if (Math.hypot(r.x - s.x, r.y - s.y) > 5 || Math.abs(r.h - s.h) > 1) this.inertial.drift = 0.6;
      }
      if (this.inertial.drift) this.inertial.zero -= this.inertial.drift * dt;
      // temperatures
      for (const p in this.motors) {
        const m = this.motors[p];
        if (m.stalled) { m.stallTime += dt; m.temp = Math.min(100, m.temp + 3 * dt); }
        else { m.stallTime = 0; m.temp = Math.max(22, m.temp - 0.6 * dt); }
      }
      // trail
      const last = this.trail[this.trail.length - 1];
      if (Math.hypot(r.x - last.x, r.y - last.y) > 25) { this.trail.push({ x: r.x, y: r.y }); if (this.trail.length > 4000) this.trail.shift(); }
      // waiters
      this.waiters = this.waiters.filter((w) => {
        const ms = w.ports.map((p) => this.motor(p));
        if (ms.every((m) => m.done)) { w.resolve(true); return false; }
        if (w.deadline != null && this.t >= w.deadline) { ms.forEach((m) => { m.mode = "idle"; m.done = true; m.cmd = 0; }); w.resolve(false); return false; }
        if (!this.stallHinted && this.t - w.since > 1.5 && ms.some((m) => m.stallTime > 1.2)) {
          this.stallHinted = true;
          const m = ms.find((x) => x.stallTime > 1.2);
          this.emit("hint", m.port === PORTS.claw ? "The claw motor is stalled: it's squeezing something and can't reach its target. Use claw_motor.set_timeout(1, SECONDS) so your program doesn't wait forever."
            : m.port === PORTS.arm ? "The arm motor is stalled at the end of its travel. Try a smaller target, or set_timeout()."
            : "Rover is pushing against something and its wheels can't turn, so this move can't finish. Press Stop, or use sensors to stop before obstacles.");
        }
        return true;
      });
      this.updateAutonZones();
    }
    dropCube(c) {
      const p = toWorld(this.robot, 0, BODY.hl + 70);
      c.x = clamp(p.x, CUBE / 2, FIELD - CUBE / 2); c.y = clamp(p.y, CUBE / 2, FIELD - CUBE / 2);
    }
    updateAutonZones() {
      if (this.phase !== "auton") return;
      for (const c of this.cubes) {
        if (c.autonZone || this.robot.held === c) continue;
        const z = this.zones.find((z) => z.kind && z.kind !== "park" && inRect(c, z));
        if (z) c.autonZone = z.kind;
      }
    }
    score() {
      if (this.scenarioKey !== "rescue") return null;
      let base = 0, color = 0, auton = 0;
      for (const c of this.cubes) {
        if (this.robot.held === c) continue;
        const z = this.zones.find((z) => z.kind && z.kind !== "park" && inRect(c, z));
        if (!z) continue;
        if (z.kind === "base") base++;
        else if ((z.kind === "red" && c.color === "RED") || (z.kind === "blue" && c.color === "BLUE")) color++;
        if (c.autonZone) auton++;
      }
      const park = this.zones.find((z) => z.kind === "park");
      const parked = robotCorners(this.robot).every((p) => inRect(p, park));
      const total = base * 2 + color * 5 + auton * 3 + (parked ? 5 : 0);
      return { base, color, auton, parked, total };
    }
    stopAll() {
      for (const p in this.motors) { const m = this.motors[p]; m.mode = "idle"; m.cmd = 0; m.done = true; }
      this.waiters.forEach((w) => w.resolve(false)); this.waiters = [];
    }
  }

  root.RoverSim = { Sim, SCENARIOS, FIELD, TILE, BODY, CUBE, COLORS, PORTS, WHEEL_TRAVEL, TRACK, toWorld, toLocal };
})(typeof window !== "undefined" ? window : globalThis);
