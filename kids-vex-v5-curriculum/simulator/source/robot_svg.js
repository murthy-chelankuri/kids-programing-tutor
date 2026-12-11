// Top-down drawing of a robot design for the Robot tab: wheels, motors and sensors labeled with their ports.
(function (root) {
  const RB = root.RoverRobots;
  const CART = { red: "#e53935", green: "#43a047", blue: "#1e88e5" };
  const SENSOR_SHORT = { distance: "Distance", optical: "Color", inertial: "Inertial", bumper: "Bumper", limit: "Limit" };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const portName = (p) => (typeof p === "number" ? "P" + p : p);

  function draw(r, opts = {}) {
    const dup = opts.dup || new Set();
    const bad = (p) => dup.has(String(p));
    const k = Math.min(10.5, 220 / Math.max(r.width, r.length));          // pixels per inch
    const W = r.width * k, L = r.length * k, cx = 160, cy = 200;
    const top = cy - L / 2, bot = cy + L / 2, left = cx - W / 2, right = cx + W / 2;
    const wd = { "2.75": 2.75, "3.25": 3.25, "4": 4 }[r.drive.wheel] * k, ww = 12;
    const o = [];
    const label = (x, y, txt, color, anchor = "middle", size = 12) =>
      o.push(`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="700" fill="${color || "var(--ink)"}">${esc(txt)}</text>`);
    const tagBox = (x, y, txt, isBad, fill = "var(--panel)") => {
      const w = Math.max(24, txt.length * 6.6 + 8);
      o.push(`<rect x="${x - w / 2}" y="${y - 8}" width="${w}" height="16" rx="5" fill="${isBad ? "#ffebee" : fill}" stroke="${isBad ? "var(--err)" : "var(--line)"}" stroke-width="${isBad ? 2 : 1}"/>`);
      label(x, y + 4, txt, isBad ? "var(--err)" : "var(--ink)", "middle", 10.5);
    };
    // chassis + brain
    o.push(`<rect x="${left}" y="${top}" width="${W}" height="${L}" rx="10" fill="var(--panel-2)" stroke="var(--soft)" stroke-width="2"/>`);
    o.push(`<rect x="${cx - 26}" y="${cy - 14}" width="52" height="30" rx="5" fill="#263238"/><rect x="${cx - 21}" y="${cy - 10}" width="42" height="22" rx="3" fill="#9fe3ee"/>`);
    label(cx, cy + 5, "Brain", "#263238", "middle", 10);
    tagBox(cx, bot - 12, "Radio 21", bad(21));
    // wheels and drive motors
    const d = r.drive, ends = d.type === "tank6" && d.layout === "ends";
    const yF = top + wd / 2 + 6, yB = bot - wd / 2 - 6, yM = cy;
    const spots = { F: yF, M: yM, B: yB };
    const wheelYs = d.type === "tank6" && !ends ? [yF, yM, yB] : [yF, yB];
    for (const s of [-1, 1]) {
      const x = s < 0 ? left - ww - 2 : right + 2;
      for (const y of wheelYs) {
        o.push(`<rect x="${x}" y="${y - wd / 2}" width="${ww}" height="${wd}" rx="4" fill="#37474f"/>`);
        if (d.wheelKind === "mecanum") for (let i = -1; i <= 1; i++) o.push(`<line x1="${x + 1}" y1="${y + i * wd / 4 - s * 4}" x2="${x + ww - 1}" y2="${y + i * wd / 4 + s * 4}" stroke="#90a4ae" stroke-width="2"/>`);
        else if (d.wheelKind === "omni") for (let i = -1; i <= 1; i++) o.push(`<rect x="${x + 3}" y="${y + i * wd / 4 - 2}" width="${ww - 6}" height="4" rx="2" fill="#90a4ae"/>`);
      }
      if (ends) {                                                        // gear train between the wheels
        const step = (yB - yF) / 4;
        for (let i = 1; i <= 3; i++) o.push(`<circle cx="${x + ww / 2}" cy="${yF + i * step}" r="${step / 2 - 1}" fill="#ffcdd2" stroke="#d32f2f" stroke-width="2.5"/>`);
      }
    }
    const motorY = (role) => {
      if (ends) { const step = (yB - yF) / 4; return yF + step * (/F$|^F/.test(role) ? 1 : /M$/.test(role) ? 2 : 3); }
      if (role === "L" || role === "R") return yB;
      if (/^F|F$/.test(role)) return spots.F; if (/M$/.test(role)) return spots.M; return spots.B;
    };
    for (const m of d.motors) {
      const s = RB.side(m.role) === "L" ? -1 : 1, y = motorY(m.role), x = s < 0 ? left + 20 : right - 20;
      o.push(`<rect x="${x - 13}" y="${y - 10}" width="26" height="20" rx="4" fill="#212121" stroke="${bad(m.port) ? "var(--err)" : "none"}" stroke-width="2.5"/>`);
      o.push(`<rect x="${x - 13}" y="${y - 10}" width="5" height="20" rx="2" fill="${CART[m.cart]}"/>`);
      label(x + 3, y + 4, portName(m.port), bad(m.port) ? "#ff8a80" : "#fff", "middle", 10.5);
      if (m.flipped) label(x + (s < 0 ? 18 : -18), y + 4, "↺", "var(--warn)", "middle", 12);
    }
    // front mechanism
    const f = r.front, armTop = top - 46;
    if (f.type === "claw" || f.type === "manip") {
      const arm2 = RB.hasArm2(r), dr4b = f.arm.lift === "dr4b", chain = f.arm.lift === "chain", tall = dr4b || chain;
      for (const dx of tall ? [-14, 14] : [-6, 6]) o.push(`<rect x="${cx + dx - 3}" y="${armTop + 10}" width="6" height="${top - armTop + 30}" rx="2" fill="#b0bec5" stroke="var(--soft)"/>`);
      if (chain) for (const dx of [-14, 14]) for (let cy2 = armTop + 16; cy2 < top + 26; cy2 += 9) o.push(`<circle cx="${cx + dx}" cy="${cy2}" r="1.8" fill="#455a64"/>`);   // chain links up the rails
      tagBox(cx + (arm2 ? 0 : 0), top + 30, "Arm " + portName(f.arm.port) + (arm2 ? " + " + portName(f.arm.port2) : ""), bad(f.arm.port) || (arm2 && bad(f.arm.port2)));
      if (tall) label(cx, top + 52, dr4b ? "DR4B lift" : "Chain lift", "var(--soft)", "middle", 9.5);
      if (f.type === "claw") {
        o.push(`<path d="M${cx - 16} ${armTop + 12} L${cx - 22} ${armTop - 14} M${cx + 16} ${armTop + 12} L${cx + 22} ${armTop - 14}" stroke="#1c1c1c" stroke-width="6" stroke-linecap="round"/>`);
        o.push(`<rect x="${cx - 20}" y="${armTop + 8}" width="40" height="10" rx="3" fill="#1c1c1c"/>`);
        tagBox(cx + 54, armTop + 4, "Claw " + portName(f.claw.port), bad(f.claw.port));
      } else {
        o.push(`<rect x="${cx - 30}" y="${armTop - 2}" width="60" height="14" rx="7" fill="#2e7d32"/>`);
        tagBox(cx + 62, armTop + 4, "Intake " + portName(f.intake.port), bad(f.intake.port));
      }
    } else if (f.type === "intake") {
      o.push(`<rect x="${left + 8}" y="${top - 18}" width="${W - 16}" height="14" rx="7" fill="#2e7d32"/>`);
      tagBox(cx, top - 30, "Intake " + portName(f.intake.port), bad(f.intake.port));
    }
    // sensors
    const byMount = {};
    for (const s of r.sensors) (byMount[s.mount] = byMount[s.mount] || []).push(s);
    for (const [mount, list] of Object.entries(byMount)) {
      list.forEach((s, i) => {
        const n = list.length, spread = (i - (n - 1) / 2) * 62;
        const pos = { front: [cx + spread + (f.type === "none" || f.type === "intake" ? 0 : 52), top + 12], back: [cx + spread, bot - 32], left: [left + 30, cy + 40 + i * 20], right: [right - 30, cy + 40 + i * 20],
                      center: [cx + spread, cy + 32], claw: [cx - 54, armTop + 4] }[mount] || [cx, cy];
        o.push(`<circle cx="${pos[0] - (SENSOR_SHORT[s.type].length + 3) * 3.3 - 2}" cy="${pos[1]}" r="3.5" fill="#ff7043"/>`);
        tagBox(pos[0], pos[1], SENSOR_SHORT[s.type] + " " + portName(s.port), bad(s.port), "#fff3e0");
      });
    }
    label(cx, armTop - 24, "▲ FRONT", "var(--soft)", "middle", 11);
    return `<svg viewBox="0 ${armTop - 40} 320 ${bot - armTop + 52}" role="img" aria-label="Top view of ${esc(r.name)} with the port for every motor and sensor">${o.join("")}</svg>`;
  }
  root.RobotSVG = { draw };
})(typeof window !== "undefined" ? window : globalThis);
