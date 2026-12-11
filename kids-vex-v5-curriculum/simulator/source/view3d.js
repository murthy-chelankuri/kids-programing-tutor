/* Rover Simulator: 3D view (three.js). Builds the robot from its design and mirrors the simulator each frame.
   World units are metres. Field +y (up the field) maps to three.js -Z; robot forward is local -Z. */
(function (root) {
  const RB = root.RoverRobots;
  function View3D(canvas) {
    const THREE = root.THREE;
    const F = root.RoverSim.FIELD / 1000;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdfe7ea);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.02, 60);
    camera.position.set(0, 3.2, 3.6);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.12;
    controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 0.5; controls.maxDistance = 9;
    controls.target.set(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9aa2, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(2.5, 6, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 15 });
    scene.add(sun);

    const X = (mm) => mm / 1000 - F / 2, Z = (mm) => -(mm / 1000 - F / 2);
    const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.05, ...opts });
    const box = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = true; o.receiveShadow = true; return o; };
    const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };

    // ---------------------------------------------------------------- field
    const floorTex = canvasTex(1024, 1024, (g, w) => {
      // A real VEX field floor: a 6 x 6 grid of grey anti-static foam tiles that interlock with puzzle-piece edges.
      const T = w / 6, r = T * 0.11;
      g.fillStyle = "#8e979d"; g.fillRect(0, 0, w, w);                                   // VEX foam-tile grey
      g.strokeStyle = "rgba(255,255,255,.04)"; g.lineWidth = 1;                          // faint diamond surface texture
      for (let dd = -w; dd < w; dd += 14) { g.beginPath(); g.moveTo(dd, 0); g.lineTo(dd + w, w); g.stroke(); g.beginPath(); g.moveTo(dd, w); g.lineTo(dd + w, 0); g.stroke(); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? "rgba(255,255,255,.022)" : "rgba(0,0,0,.022)"; g.fillRect(i * T, j * T, T, T); }  // barely-there tile shading
      g.strokeStyle = "#5f666b"; g.lineWidth = 3; g.lineJoin = "round"; g.lineCap = "round";
      for (let i = 1; i < 6; i++) for (let j = 0; j < 6; j++) {                           // vertical seams, one interlock knob per tile edge
        const x = i * T, y0 = j * T, cy = y0 + T / 2, dir = (i + j) % 2 ? 1 : -1;
        g.beginPath(); g.moveTo(x, y0); g.lineTo(x, cy - r); g.arc(x, cy, r, -Math.PI / 2, Math.PI / 2, dir < 0); g.lineTo(x, y0 + T); g.stroke();
      }
      for (let j = 1; j < 6; j++) for (let i = 0; i < 6; i++) {                           // horizontal seams
        const y = j * T, x0 = i * T, cx = x0 + T / 2, dir = (i + j) % 2 ? 1 : -1;
        g.beginPath(); g.moveTo(x0, y); g.lineTo(cx - r, y); g.arc(cx, y, r, Math.PI, 0, dir < 0); g.lineTo(x0 + T, y); g.stroke();
      }
      g.fillStyle = "rgba(0,0,0,.05)"; for (let k = 0; k < 5000; k++) g.fillRect(Math.random() * w, Math.random() * w, 2, 2);  // foam speckle
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(F, F), mat(0xffffff, { map: floorTex, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const outside = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat(0xc9d3d7, { roughness: 1 }));
    outside.rotation.x = -Math.PI / 2; outside.position.y = -0.002; scene.add(outside);
    // Field perimeter, like the real VEX field wall: light-grey composite panels with a darker metal top rail and corner posts.
    const panelM = mat(0xd3d9dc, { roughness: 0.75 }), capM = mat(0x8a939a, { metalness: 0.5, roughness: 0.4 });
    const PH = 0.30, PT = 0.05, half = F / 2 + PT / 2;
    for (const [w, d, x, z] of [[F + 2 * PT, PT, 0, -half], [F + 2 * PT, PT, 0, half], [PT, F, -half, 0], [PT, F, half, 0]]) {
      const panel = box(w, PH, d, panelM); panel.position.set(x, PH / 2, z); panel.receiveShadow = true; scene.add(panel);
      const cap = box(w + 0.012, 0.03, d + 0.012, capM); cap.position.set(x, PH + 0.015, z); scene.add(cap);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const post = box(PT + 0.025, PH + 0.07, PT + 0.025, capM); post.position.set(sx * half, (PH + 0.07) / 2, sz * half); scene.add(post); }
    const scenarioGroup = new THREE.Group(); scene.add(scenarioGroup);
    const cubeMeshes = new Map();
    const COLORHEX = { RED: 0xe53935, BLUE: 0x1e88e5, GREEN: 0x43a047, YELLOW: 0xfdd835 };
    function buildScenario(sim) {
      scenarioGroup.clear(); cubeMeshes.clear();
      for (const t of sim.allianceTiles || []) {        // red / blue alliance starting tiles
        const p = new THREE.Mesh(new THREE.PlaneGeometry(t.w / 1000, t.h / 1000), new THREE.MeshBasicMaterial({ color: t.color === "red" ? 0xe53935 : 0x1e88e5, transparent: true, opacity: 0.22, depthWrite: false }));
        p.rotation.x = -Math.PI / 2; p.position.set(X(t.x + t.w / 2), 0.0025, Z(t.y + t.h / 2)); scenarioGroup.add(p);
      }
      for (const z of sim.zones) {
        const col = z.color === "RED" ? 0xe53935 : z.color === "BLUE" ? 0x1e88e5 : z.color === "PARK" ? 0xffb300 : 0xffffff;
        const p = new THREE.Mesh(new THREE.PlaneGeometry(z.w / 1000, z.h / 1000), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.32, depthWrite: false }));
        p.rotation.x = -Math.PI / 2; p.position.set(X(z.x + z.w / 2), 0.003, Z(z.y + z.h / 2)); scenarioGroup.add(p);
        const label = new THREE.Mesh(new THREE.PlaneGeometry(z.w / 1000 * 0.9, z.w / 1000 * 0.22),
          new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = "rgba(20,28,32,.8)"; g.font = "600 64px Fredoka, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(z.label, w / 2, h / 2); }) }));
        label.rotation.x = -Math.PI / 2; label.position.set(X(z.x + z.w / 2), 0.005, Z(z.y + z.h / 2)); scenarioGroup.add(label);
      }
      const wallM = mat(0x8d6e63, { roughness: 0.8 });
      for (const w of sim.walls) { const b = box(w.w / 1000, 0.16, w.h / 1000, wallM); b.position.set(X(w.x + w.w / 2), 0.08, Z(w.y + w.h / 2)); scenarioGroup.add(b); }
      // Override: midfield, autonomous line, goals, toggles
      goalMeshes.clear(); toggleMeshes.clear();
      if (sim.midfield) {
        const mf = sim.midfield, lineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
        for (const [w, d, x, z] of [[mf.w, 25, mf.x + mf.w / 2, mf.y], [mf.w, 25, mf.x + mf.w / 2, mf.y + mf.h], [25, mf.h, mf.x, mf.y + mf.h / 2], [25, mf.h, mf.x + mf.w, mf.y + mf.h / 2]]) {
          const l = new THREE.Mesh(new THREE.PlaneGeometry(w / 1000, d / 1000), lineM); l.rotation.x = -Math.PI / 2; l.position.set(X(x), 0.004, Z(z)); scenarioGroup.add(l);
        }
        const al = new THREE.Mesh(new THREE.PlaneGeometry(0.02, F), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
        al.rotation.x = -Math.PI / 2; al.position.set(X(sim.autonLine), 0.004, 0); scenarioGroup.add(al);
      }
      for (const g of sim.goals) {
        const H = { alliance: 0.083, neutral: 0.147, center: 0.223 }[g.kind];
        const base = new THREE.Mesh(new THREE.CylinderGeometry(g.r / 1000, g.r / 1000 * 1.08, 0.025, 8), mat(g.color === "red" ? 0xe53935 : g.color === "blue" ? 0x1e88e5 : 0x616161));
        base.position.set(X(g.x), 0.0125, Z(g.y)); base.castShadow = true; base.receiveShadow = true; scenarioGroup.add(base);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, H, 12), mat(0xcfd8dc, { metalness: 0.4 }));
        post.position.set(X(g.x), H / 2 + 0.02, Z(g.y)); post.castShadow = true; scenarioGroup.add(post);
        goalMeshes.set(g.id, { base, H });
      }
      for (const t of sim.toggles) {
        const tg = new THREE.Group(); tg.position.set(X(t.x), 0, Z(t.y));
        const tb = box(0.2, 0.05, 0.1, mat(0x37474f)); tb.position.y = 0.025; tg.add(tb);
        const lever = box(0.04, 0.16, 0.04, mat(0xfdd835)); lever.position.y = 0.11; tg.add(lever);
        scenarioGroup.add(tg); toggleMeshes.set(t.id, { tg, lever });
      }
      for (const c of sim.cubes) { const m = pieceMesh(c); scenarioGroup.add(m); cubeMeshes.set(c.id, m); }
    }
    const goalMeshes = new Map(), toggleMeshes = new Map();
    const HALF = { red: 0xe53935, blue: 0x1e88e5, yellow: 0xfdd835 };
    function pieceMesh(c) {
      if (c.kind === "cube") return box(0.127, 0.127, 0.127, mat(COLORHEX[c.color], { roughness: 0.5 }));
      const g = new THREE.Group();
      if (c.kind === "pin") {
        const halves = root.RoverSim.PIN_HALVES[c.color];
        halves.forEach((col, i) => {
          const h = new THREE.Mesh(new THREE.CylinderGeometry(0.021, i ? 0.021 : 0.014, 0.0825, 6), mat(HALF[col], { roughness: 0.5 }));
          h.position.y = i ? 0.041 : 0.124; h.castShadow = true; g.add(h);
        });
      } else if (c.kind === "cone") {
        // a stacking / traffic cone: wide base tapering to a narrow top, with a white band
        const col = HALF[c.color] || 0xfb8c00;
        const pts = [[0.058, 0], [0.052, 0.006], [0.03, 0.03], [0.02, 0.085], [0.015, 0.12]].map(([r, y]) => new THREE.Vector2(r, y));
        const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), mat(col, { roughness: 0.5 })); body.castShadow = true; g.add(body);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.034, 0.016, 18), mat(0xffffff, { roughness: 0.6 })); band.position.y = 0.05; g.add(band);
      } else {
        const pts = [[0.04, 0], [0.022, 0.06], [0.018, 0.0825], [0.022, 0.105], [0.04, 0.165]].map(([r, y]) => new THREE.Vector2(r, y));
        const solid = mat(0x78909c, { roughness: 0.6, side: THREE.DoubleSide });
        const clear = new THREE.MeshStandardMaterial({ color: 0xe3f2fd, transparent: true, opacity: 0.45, roughness: 0.1, side: THREE.DoubleSide });
        const lower = new THREE.Mesh(new THREE.LatheGeometry(pts.slice(0, 3), 20), c.side === "solid" ? clear : solid);
        const upper = new THREE.Mesh(new THREE.LatheGeometry(pts.slice(2), 20), c.side === "solid" ? solid : clear);
        lower.castShadow = upper.castShadow = true; g.add(lower); g.add(upper);
      }
      return g;
    }
    const oppMeshes = [];
    function opponentMesh() {
      const g = new THREE.Group(), blue = mat(0x1e88e5), metal = mat(0xb0bec5, { metalness: 0.35 });
      const body = box(0.4, 0.08, 0.42, metal); body.position.y = 0.09; g.add(body);
      const top = box(0.3, 0.05, 0.25, blue); top.position.y = 0.16; g.add(top);
      const plate = box(0.12, 0.06, 0.01, mat(0x1e88e5)); plate.position.set(0, 0.2, 0.2); g.add(plate);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.03, 16), mat(0x212121)); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.215, 0.041, sz * 0.14); g.add(w); }
      const arm = box(0.05, 0.03, 0.22, metal); arm.position.set(0, 0.2, -0.24); g.add(arm);
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      return g;
    }

    // ---------------------------------------------------------------- robot
    let robot = null, parts = {};
    function wheelMesh(dM, kind) {
      const g = new THREE.Group(), r = dM / 2, wdt = kind === "traction" ? 0.035 : 0.03;
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, wdt, 28), mat(kind === "omni" ? 0x37474f : 0x1b1b1b, { roughness: 0.9 }));
      tire.rotation.z = Math.PI / 2; tire.castShadow = true; g.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, wdt + 0.004, 20), mat(kind === "mecanum" ? 0x455a64 : 0x9e9e9e, { metalness: 0.3 }));
      hub.rotation.z = Math.PI / 2; g.add(hub);
      if (kind === "omni" || kind === "mecanum") {
        const rollerM = mat(kind === "omni" ? 0x111111 : 0x263238);
        const n = kind === "omni" ? 12 : 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const rl = box(kind === "omni" ? wdt * 0.6 : wdt * 1.1, r * 0.22, r * 0.42, rollerM);
          rl.position.set(0, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93);
          rl.rotation.x = -a; if (kind === "mecanum") rl.rotation.y = Math.PI / 4;
          g.add(rl);
        }
      } else {
        const tread = mat(0x2a2a2a);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, t = box(wdt + 0.002, 0.006, r * 0.2, tread); t.position.set(0, Math.cos(a) * r, Math.sin(a) * r); t.rotation.x = -a; g.add(t); }
      }
      return g;
    }
    // VEX-style red gear: toothed disc on the X axis (so it spins with rotation.x like the wheels)
    const gearGeos = {};
    const gearRed = mat(0xd32f2f, { roughness: 0.5 }), gearHub = mat(0x8e1b1b, { roughness: 0.6 });
    function gearMesh(teeth, thick = 0.012) {
      const r = teeth * 0.000529;                      // VEX gears: pitch diameter = teeth / 24 inch (60T = 2.5", 84T = 3.5")
      const key = teeth + ":" + thick;
      if (!gearGeos[key]) {
        const sh = new THREE.Shape(), n = teeth * 2, ro = r + 0.001, ri = r - 0.0013;
        for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = i % 2 ? ri : ro; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(rr, 0); }
        const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 1 });
        g.translate(0, 0, -thick / 2); g.rotateY(Math.PI / 2);
        gearGeos[key] = g;
      }
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(gearGeos[key], gearRed));
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.35, thick * 1.3, 16), gearHub); hub.rotation.z = Math.PI / 2; grp.add(hub);
      if (teeth >= 60) for (let i = 0; i < 6; i++) {             // the round holes in big VEX gears
        const a = (i / 6) * Math.PI * 2, h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.1, r * 0.1, thick * 1.1, 10), gearHub);
        h.rotation.z = Math.PI / 2; h.position.set(0, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); grp.add(h);
      }
      grp.userData.r = r;
      return grp;
    }
    // VEX V5 Claw: fingers point forward (-z) and swing sideways around vertical pivots, driven through two
    // flat meshing red gears by a motor standing on top. Returns the group and [finger group, side] pairs.
    function v5Claw(cart) {
      const grp = new THREE.Group(), fingers = [];
      const black = mat(0x1a1a1a, { roughness: 0.55 }), red = mat(0xd32f2f, { roughness: 0.6 }), steel = mat(0xd0d4d8, { metalness: 0.7, roughness: 0.3 });
      const px = 0.019, ty = 0.014;                                       // pivots 1.9 cm each side (two 36T gears touching); plate gap
      const screw = (parent, x, z) => { for (const y of [ty + 0.004, -ty - 0.004]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 10), steel); h.position.set(x, y, z); parent.add(h); } };
      const standoff = (parent, x, z) => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, ty * 2, 8), black); st.position.set(x, 0, z); parent.add(st); screw(parent, x, z); };
      // body: top and bottom plates over the gears, mounting tabs at the back
      for (const y of [ty, -ty]) {
        const pl = box(0.1, 0.006, 0.075, black); pl.position.set(0, y, 0.025); grp.add(pl);
        for (const x of [-0.03, 0, 0.03]) { const tab = box(0.018, 0.006, 0.04, black); tab.position.set(x, y, 0.075); grp.add(tab); }
      }
      for (const x of [-0.04, 0.04]) standoff(grp, x, 0.05);
      // motor standing on top, shaft down into the gears, with the VEX logo on top
      const m = motorMesh(cart); m.rotation.z = Math.PI / 2; m.position.set(px, ty + 0.034, 0.03); grp.add(m);
      const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.06), new THREE.MeshBasicMaterial({ map: canvasTex(150, 200, (c, w, h) => {
        c.fillStyle = "#1c1c1c"; c.fillRect(0, 0, w, h); c.fillStyle = "#d32f2f"; c.font = "bold 54px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillText("VEX", 0, 0); c.restore(); }) }));
      logo.rotation.x = -Math.PI / 2; logo.position.set(px, ty + 0.0645, 0.03); grp.add(logo);
      for (const sx of [-1, 1]) {
        const fg = new THREE.Group(); fg.position.set(sx * px, 0, 0); grp.add(fg);
        const gear = gearMesh(36, 0.008); gear.rotation.z = Math.PI / 2; fg.add(gear);   // flat gear on the pivot
        const out = 0.03, bend = -0.045, tip = -0.15, la = Math.hypot(out, bend);
        for (const y of [ty, -ty]) {
          const a = box(0.02, 0.006, la, black); a.position.set(sx * out / 2, y, bend / 2); a.rotation.y = -sx * Math.atan2(out, -bend); fg.add(a);   // angled part
          const b = box(0.02, 0.006, bend - tip, black); b.position.set(sx * out, y, (bend + tip) / 2); fg.add(b);                              // straight part
        }
        const ix = sx * (out - 0.008);                                    // posts on the inner side carry the rubber bands
        standoff(fg, ix, bend); standoff(fg, ix, tip + 0.006); standoff(fg, sx * (out + 0.006), tip + 0.006);
        for (const y of [ty - 0.006, -ty + 0.006]) { const band = box(0.003, 0.004, bend - tip - 0.004, red); band.position.set(ix - sx * 0.004, y, (bend + tip) / 2 + 0.003); fg.add(band); }
        fingers.push([fg, sx]);
      }
      return { group: grp, fingers };
    }
    function motorMesh(cart) {
      const g = new THREE.Group();
      const body = box(0.06, 0.05, 0.075, mat(0x212121, { roughness: 0.5 })); g.add(body);
      const cap = box(0.012, 0.03, 0.03, mat({ red: 0xe53935, green: 0x43a047, blue: 0x1e88e5 }[cart] || 0x43a047)); cap.position.x = -0.036; g.add(cap);
      return g;
    }
    function buildRobot(cfg) {
      if (robot) scene.remove(robot);
      robot = new THREE.Group(); parts = { wheelsL: [], wheelsR: [], rollers: [], driveGears: [], towerGears: [] };
      const geo = RB.geometry(cfg);
      const hw = geo.hw / 1000, hl = geo.hl / 1000, wd = geo.wheelD / 1000, wr = wd / 2;
      const deck = wr + 0.02;
      const metal = mat(0xb0bec5, { metalness: 0.35, roughness: 0.45 });
      const accent = mat(cfg.color || "#1e88e5", { roughness: 0.55 });
      // side rails (C-channel) and cross bars
      const ends = cfg.drive.type === "tank6" && cfg.drive.layout === "ends";   // wheels front + back, gear train in between
      if (!ends) for (const sx of [-1, 1]) { const rail = box(0.028, 0.05, hl * 2, metal); rail.position.set(sx * (hw - 0.014), deck, 0); robot.add(rail); }
      for (const sz of [-1, 1]) { const bar = box(hw * 2, 0.026, 0.028, accent); bar.position.set(0, deck, sz * (hl - 0.014)); robot.add(bar); }
      const plate = box(hw * 1.6, 0.006, hl * 1.2, metal); plate.position.set(0, deck - 0.01, 0.02); robot.add(plate);
      // wheels + drive motors
      const zFront = -(hl - wr - 0.015), zBack = hl - wr - 0.015;
      const motors = cfg.drive.motors;
      let wheelSpots;
      if (ends) wheelSpots = [["L", zFront], ["L", zBack], ["R", zFront], ["R", zBack]];
      else if (cfg.drive.type === "tank6") wheelSpots = [["L", zFront], ["L", 0], ["L", zBack], ["R", zFront], ["R", 0], ["R", zBack]];
      else wheelSpots = [["L", zFront], ["L", zBack], ["R", zFront], ["R", zBack]];
      for (const [s, z] of wheelSpots) {
        const w = wheelMesh(wd, cfg.drive.wheelKind); w.position.set((s === "L" ? -1 : 1) * (ends ? hw - 0.03 : hw + 0.025), wr, z); robot.add(w);
        (s === "L" ? parts.wheelsL : parts.wheelsR).push(w);
      }
      if (ends) {
        // like the real robot: each side is a box of two C-channels with the wheels inside it, and one row of
        // meshing red gears: wheel gear, 3 motor gears, wheel gear (the wheel gears sit just inboard of the wheels)
        const step = (zBack - zFront) / 4;
        const teeth = Math.max(36, Math.min(84, Math.round((step / 2) / 0.000529 / 12) * 12));
        const gx = hw - 0.058, shaftM = mat(0x9e9e9e, { metalness: 0.6, roughness: 0.35 });
        parts.gearZ = [1, 2, 3].map((i) => zFront + i * step);
        for (const s of [-1, 1]) {
          for (const x of [hw + 0.008, hw - 0.075]) { const rail = box(0.022, 0.05, hl * 2, metal); rail.position.set(s * x, wr + 0.005, 0); robot.add(rail); }
          for (let j = 0; j <= 4; j++) {
            const g = gearMesh(teeth, 0.009); g.position.set(s * gx, wr, zFront + j * step); robot.add(g);
            parts.driveGears.push([g, s < 0 ? "L" : "R", j % 2 ? -1 : 1, j % 2 ? Math.PI / teeth : 0]);
            const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.1, 8), shaftM); sh.rotation.z = Math.PI / 2;
            sh.position.set(s * (hw - 0.05), wr, zFront + j * step); robot.add(sh);
          }
        }
      }
      const motorZ = (m) => {
        if (ends) { const i = /F$|^F/.test(m.role) ? 0 : /M$/.test(m.role) ? 1 : 2; return parts.gearZ[i]; }   /* a motor behind each middle gear */ const r = m.role; if (r === "L" || r === "R") return zBack; if (/F$|^F/.test(r)) return zFront; if (/M$/.test(r)) return 0; return zBack; };
      for (const m of motors) {
        const mm = motorMesh(m.cart), s = RB.side(m.role) === "L" ? -1 : 1;
        mm.position.set(s * (hw - (ends ? 0.11 : 0.065)), ends ? wr : deck + 0.005, motorZ(m)); if (ends) mm.rotation.z = Math.PI / 2; if (s > 0) mm.rotation.y = Math.PI; robot.add(mm);
      }
      // brain (with Rover's face), battery, radio
      const brain = box(0.13, 0.03, 0.1, mat(0x263238, { roughness: 0.4 })); brain.position.set(0, deck + 0.03, 0.03); robot.add(brain);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.075), new THREE.MeshBasicMaterial({ map: canvasTex(256, 180, (g, w, h) => {
        g.fillStyle = "#9fe3ee"; g.fillRect(0, 0, w, h); g.fillStyle = "#263238";
        g.beginPath(); g.arc(w * 0.36, h * 0.42, 14, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.64, h * 0.42, 14, 0, 7); g.fill();
        g.lineWidth = 10; g.strokeStyle = "#263238"; g.beginPath(); g.arc(w / 2, h * 0.5, 50, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }) }));
      screen.rotation.x = -Math.PI / 2; screen.position.set(0, deck + 0.0455, 0.03); robot.add(screen);
      const battery = box(0.08, 0.035, 0.06, mat(0x37474f)); battery.position.set(0, deck + 0.02, hl - 0.07); robot.add(battery);
      const radio = box(0.035, 0.035, 0.035, mat(0x263238)); radio.position.set(hw - 0.05, deck + 0.06, hl - 0.05); robot.add(radio);
      // front mechanism
      const hasArmFront = cfg.front.type === "claw" || cfg.front.type === "manip";
      const dr4b = hasArmFront && cfg.front.arm.lift === "dr4b";
      const chain = hasArmFront && cfg.front.arm.lift === "chain";
      const tall = dr4b || chain;
      if (dr4b) {
        // Double reverse four-bar (DR4B), like team A4V's lift. Stage 1: two parallel bars per side from the
        // towers, driven by one motor per side (small gear -> 84T gear). Middle frame: two meshing red gears per
        // side make stage 2 turn the opposite way, so the carriage on top rises straight up. Claw hangs below it.
        brain.visible = false; screen.visible = false;
        const a = cfg.front.arm, L = Math.max(0.15, a.length * RB.IN / 1000);
        const top = Math.max(0.25, (a.towerHeight || 13) * RB.IN / 1000), pz = -(hl - 0.06), tx = hw - 0.1;
        const big = a.driven, rBig = big * 0.000529, rSmall = a.driving * 0.000529;
        const d = 0.07, g = 2 * 60 * 0.000529;                     // bar spacing; the middle gears are two 60T touching
        const xGear = tx - 0.018, xS1 = tx - 0.036, xMesh = tx - 0.047, xMid = tx - 0.062, xS2 = tx - 0.08;
        const shaftM = mat(0x9e9e9e, { metalness: 0.6, roughness: 0.35 });
        const pin = [top - (rBig + rSmall) * 0.7071, pz - (rBig + rSmall) * 0.7071];   // small gear, down and forward of the pivot
        for (const sx of [-1, 1]) {
          for (const dz of [-0.028, 0.028]) { const post = box(0.026, top + 0.04 - deck, 0.026, metal); post.position.set(sx * tx, (top + 0.04 + deck) / 2, pz + dz); robot.add(post); }
          const gus = box(0.02, 0.02, Math.hypot(top * 0.55, 0.13), metal);       // brace from the tower back down to the chassis
          gus.position.set(sx * tx, deck + top * 0.27, pz + 0.07); gus.rotation.x = -Math.atan2(top * 0.55, 0.13); robot.add(gus);
          const am = motorMesh(a.cart); am.position.set(sx * (tx + 0.048), pin[0], pin[1]); if (sx < 0) am.rotation.y = Math.PI; robot.add(am);
          const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8), shaftM); sh.rotation.z = Math.PI / 2; sh.position.set(sx * (tx + 0.01), pin[0], pin[1]); robot.add(sh);
          const sg = gearMesh(a.driving, 0.012); sg.position.set(sx * xGear, pin[0], pin[1]); robot.add(sg);
          parts.towerGears.push([sg, -big / a.driving]);
          const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.02), new THREE.MeshBasicMaterial({ map: canvasTex(128, 48, (c, w, h) => {
            c.fillStyle = "#212121"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 26px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
            c.fillText("P" + (sx < 0 ? a.port : a.port2 || "-"), w / 2, h / 2); }) }));
          lbl.rotation.y = sx * Math.PI / 2; lbl.position.set(sx * (tx + 0.079), pin[0], pin[1]); robot.add(lbl);
        }
        const cross = box(tx * 2, 0.022, 0.022, metal); cross.position.set(0, deck + 0.1, pz); robot.add(cross);
        // the V5 Brain upright at the top of the right tower, screen facing out
        const b = box(0.03, 0.09, 0.125, mat(0x263238, { roughness: 0.4 })); b.position.set(tx + 0.03, top + 0.09, pz + 0.02); robot.add(b);
        const sc = screen.clone(); sc.visible = true; sc.rotation.set(0, Math.PI / 2, 0); sc.position.set(tx + 0.0455, top + 0.09, pz + 0.02); robot.add(sc);
        // stage 1: bars point back from the towers (s1u carries the driven 84T gears and the lower middle gears)
        const grp = (y, z) => { const o = new THREE.Group(); o.position.set(0, y, z); robot.add(o); return o; };
        const s1u = grp(top, pz), s1l = grp(top - d, pz);
        const bar = (parent, x, dir) => { const o = box(0.022, 0.032, L, metal); o.position.set(x, 0, dir * L / 2); parent.add(o); };
        for (const sx of [-1, 1]) {
          bar(s1u, sx * xS1, 1); bar(s1l, sx * xS1, 1);
          const bg = gearMesh(big, 0.014); bg.position.x = sx * xGear; s1u.add(bg);
          const mg = gearMesh(60, 0.012); mg.position.set(sx * xMesh, 0, L); s1u.add(mg);
        }
        const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, tx * 2 + 0.03, 8), shaftM); ax.rotation.z = Math.PI / 2; s1u.add(ax);
        // middle frame (stays upright), stage 2 (bars point forward, turning the opposite way), carriage on top
        const mid = new THREE.Group(); robot.add(mid);
        for (const sx of [-1, 1]) { const p = box(0.02, g + 2 * d + 0.05, 0.022, metal); p.position.set(sx * xMid, (g - d) / 2 + d / 2 - 0.0, 0); mid.add(p); }
        const midBar = box(xMid * 2, 0.02, 0.02, metal); midBar.position.set(0, -d - 0.01, 0); mid.add(midBar);
        const s2l = new THREE.Group(), s2u = new THREE.Group(); s2l.position.y = g; s2u.position.y = g + d; mid.add(s2l); mid.add(s2u);
        for (const sx of [-1, 1]) {
          bar(s2l, sx * xS2, -1); bar(s2u, sx * xS2, -1);
          const mg = gearMesh(60, 0.012); mg.position.x = sx * xMesh; mg.rotation.x = Math.PI / 60; s2l.add(mg);
        }
        const car = new THREE.Group(); robot.add(car);
        for (const y of [0, d]) { const cb = box(xS2 * 2 + 0.03, 0.025, 0.05, metal); cb.position.set(0, y, -0.01); car.add(cb); }
        for (const sx of [-1, 1]) { const side = box(0.02, d + 0.03, 0.05, metal); side.position.set(sx * (xS2 + 0.02), d / 2, -0.01); car.add(side); }
        const cg = gearMesh(84, 0.012); cg.rotation.y = Math.PI / 2; cg.position.set(0, d + 0.055, -0.01); car.add(cg);   // the big red gear on top of the carriage (like the video)
        // folded, the carriage sits low enough that the claw under it grips a pin (16.5 cm tall) near its top
        const clawDrop = 0.05, carLow = 0.16, min = Math.asin(Math.max(-0.9, (carLow - top - g) / (2 * L)));
        parts.dr4b = { s1u, s1l, mid, s2l, s2u, car, top, pz, L, g, min, max: 1.05 };
        parts.tip = car; parts.fingers = []; parts.fingerAxis = "y";
        // the claw's grip sits where the simulator picks pieces up: just in front of the robot
        const gripZ = -(hl + 0.04) - pz;
        parts.holdAt = new THREE.Vector3(0, -clawDrop - 0.11 + 0.09, gripZ);
        if (cfg.front.type === "claw") {
          const claw = v5Claw(cfg.front.claw.cart);
          claw.group.position.set(0, -clawDrop, gripZ + 0.1);           // fingers grip 10 cm in front of their pivots
          car.add(claw.group); parts.fingers = claw.fingers;
          for (const sx of [-1, 1]) { const post = box(0.012, clawDrop + 0.01, 0.012, metal); post.position.set(sx * 0.045, -clawDrop / 2, 0); car.add(post); }
        }
        if (cfg.front.type === "manip") {
          // intake rollers hanging under the carriage; picked-up pieces ride between them
          for (const sx of [-1, 1]) { const pl = box(0.012, 0.13, 0.12, metal); pl.position.set(sx * 0.08, -0.08, gripZ + 0.03); car.add(pl); }
          for (const y of [-0.05, -0.12]) {
            const roll = new THREE.Group(); roll.position.set(0, y, gripZ + 0.06);
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 14), mat(0x2e7d32, { roughness: 0.8 })); cyl.rotation.z = Math.PI / 2; roll.add(cyl);
            for (let k = 0; k < 5; k++) { const fl = box(0.14, 0.006, 0.025, mat(0x66bb6a)); const a = (k / 5) * Math.PI * 2; fl.position.set(0, Math.cos(a) * 0.024, Math.sin(a) * 0.024); fl.rotation.x = -a; roll.add(fl); }
            car.add(roll); parts.rollers.push(roll);
          }
          const im = motorMesh(cfg.front.intake.cart); im.scale.setScalar(0.7); im.position.set(0.11, -0.05, gripZ + 0.06); car.add(im);
          parts.storedSpots = [new THREE.Vector3(0, -0.08, gripZ), new THREE.Vector3(0, -0.08, gripZ - 0.09)];
          parts.storedOnTip = true;
        }
      }
      if (chain) {
        // Vertical chain lift (cascade/elevator), like team A4V's final build: two upright rails at the back with
        // chains running up them, a carriage that rides straight up, and the claw on the front of the carriage. Two
        // lift motors sit at the top driving the red sprockets. The Brain stays down on the chassis, as in the photos.
        const a = cfg.front.arm;
        const top = Math.max(0.3, (a.towerHeight || 17) * RB.IN / 1000), pz = -(hl - 0.07), tx = hw - 0.09;
        const railTopY = deck + top, railMidY = deck + top / 2;
        const shaftM = mat(0x9e9e9e, { metalness: 0.6, roughness: 0.35 });
        const chainMat = mat(0x2b2b2b, { metalness: 0.5, roughness: 0.6 });
        for (const sx of [-1, 1]) {
          for (const dz of [-0.03, 0.03]) { const rail = box(0.026, top, 0.026, metal); rail.position.set(sx * tx, railMidY, pz + dz); robot.add(rail); }
          const ch = box(0.009, top - 0.03, 0.055, chainMat); ch.position.set(sx * (tx - 0.017), railMidY, pz); robot.add(ch);   // chain up the inner face
          const gus = box(0.02, 0.02, Math.hypot(top * 0.6, 0.12), metal);                                                      // brace back to the chassis
          gus.position.set(sx * tx, deck + top * 0.3, pz + 0.07); gus.rotation.x = -Math.atan2(top * 0.6, 0.12); robot.add(gus);
          const am = motorMesh(a.cart); am.position.set(sx * (tx + 0.048), railTopY - 0.02, pz); if (sx < 0) am.rotation.y = Math.PI; robot.add(am);
          const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8), shaftM); sh.rotation.z = Math.PI / 2; sh.position.set(sx * (tx + 0.01), railTopY - 0.02, pz); robot.add(sh);
          const sg = gearMesh(a.driven, 0.012); sg.position.set(sx * (tx - 0.006), railTopY - 0.02, pz); robot.add(sg); parts.towerGears.push([sg, 6]);   // red sprocket on top
          const ig = gearMesh(a.driving, 0.01); ig.position.set(sx * (tx - 0.006), deck + 0.03, pz); robot.add(ig);              // idler sprocket at the bottom
          const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.02), new THREE.MeshBasicMaterial({ map: canvasTex(128, 48, (c, w, h) => {
            c.fillStyle = "#212121"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 26px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
            c.fillText("P" + (sx < 0 ? a.port : a.port2 || "-"), w / 2, h / 2); }) }));
          lbl.rotation.y = sx * Math.PI / 2; lbl.position.set(sx * (tx + 0.079), railTopY - 0.02, pz); robot.add(lbl);
        }
        const cross = box(tx * 2, 0.022, 0.022, metal); cross.position.set(0, railTopY, pz); robot.add(cross);
        // carriage (positioned at z = pz each frame, so the claw mounts exactly like the DR4B's)
        const car = new THREE.Group(); robot.add(car);
        const cb = box(tx * 2 - 0.02, 0.028, 0.05, metal); cb.position.set(0, 0, -0.01); car.add(cb);
        for (const sx of [-1, 1]) { const shoe = box(0.03, 0.05, 0.05, mat(0x546e7a)); shoe.position.set(sx * tx, 0, -0.01); car.add(shoe); }
        const clawDrop = 0.05, gripZ = -(hl + 0.04) - pz;
        parts.tip = car; parts.fingers = []; parts.fingerAxis = "y";
        parts.holdAt = new THREE.Vector3(0, -clawDrop - 0.11 + 0.09, gripZ);
        if (cfg.front.type === "claw") {
          const claw = v5Claw(cfg.front.claw.cart);
          claw.group.position.set(0, -clawDrop, gripZ + 0.1); car.add(claw.group); parts.fingers = claw.fingers;
          for (const sx of [-1, 1]) { const post = box(0.012, clawDrop + 0.01, 0.012, metal); post.position.set(sx * 0.045, -clawDrop / 2, 0); car.add(post); }
        }
        if (cfg.front.type === "manip") {
          for (const sx of [-1, 1]) { const pl = box(0.012, 0.13, 0.12, metal); pl.position.set(sx * 0.08, -0.08, gripZ + 0.03); car.add(pl); }
          for (const y of [-0.05, -0.12]) {
            const roll = new THREE.Group(); roll.position.set(0, y, gripZ + 0.06);
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 14), mat(0x2e7d32, { roughness: 0.8 })); cyl.rotation.z = Math.PI / 2; roll.add(cyl);
            for (let kk = 0; kk < 5; kk++) { const fl = box(0.14, 0.006, 0.025, mat(0x66bb6a)); const ang = (kk / 5) * Math.PI * 2; fl.position.set(0, Math.cos(ang) * 0.024, Math.sin(ang) * 0.024); fl.rotation.x = -ang; roll.add(fl); }
            car.add(roll); parts.rollers.push(roll);
          }
          const im = motorMesh(cfg.front.intake.cart); im.scale.setScalar(0.7); im.position.set(0.11, -0.05, gripZ + 0.06); car.add(im);
          parts.storedSpots = [new THREE.Vector3(0, -0.08, gripZ), new THREE.Vector3(0, -0.08, gripZ - 0.09)];
          parts.storedOnTip = true;
        }
        const carLow = deck + 0.06, carHigh = railTopY - 0.07;
        parts.elevator = { car, low: carLow, high: carHigh, pz };
        car.position.set(0, carLow, pz);
      }
      if (cfg.front.type === "claw" && !tall) {
        const towerH = 0.26, L = Math.max(0.15, cfg.front.arm.length * RB.IN / 1000), pz = -(hl - 0.07);
        for (const sx of [-1, 1]) { const t = box(0.025, towerH, 0.025, metal); t.position.set(sx * 0.06, deck + towerH / 2, pz); robot.add(t); }
        const armMotor = motorMesh(cfg.front.arm.cart); armMotor.position.set(0.1, deck + towerH - 0.02, pz); robot.add(armMotor);
        const pivot = new THREE.Group(); pivot.position.set(0, deck + towerH - 0.01, pz); robot.add(pivot);
        const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24), mat(0x43a047)); gear.rotation.z = Math.PI / 2; gear.position.x = 0.04; pivot.add(gear);
        for (const sx of [-1, 1]) { const a = box(0.022, 0.03, L, metal); a.position.set(sx * 0.035, 0, -L / 2); pivot.add(a); }
        const tip = new THREE.Group(); tip.position.set(0, 0, -L); pivot.add(tip);
        const clawBase = box(0.11, 0.03, 0.03, mat(0x424242)); tip.add(clawBase);
        const fingers = [];
        for (const sx of [-1, 1]) { const f = box(0.018, 0.035, 0.11, mat(0x424242)); f.position.set(sx * 0.045, -0.015, -0.055); const fg = new THREE.Group(); fg.add(f); fg.position.x = sx * 0.01; tip.add(fg); fingers.push([fg, sx]); }
        const clawMotor = motorMesh(cfg.front.claw.cart); clawMotor.scale.setScalar(0.7); clawMotor.position.set(0, 0.035, 0.01); tip.add(clawMotor);
        parts.pivot = pivot; parts.tip = tip; parts.fingers = fingers;
        parts.lowAngle = -Math.asin(Math.min(0.95, (deck + towerH - 0.075) / L));
      }
      if (cfg.front.type === "manip" && !tall) {
        const towerH = 0.24, L = Math.max(0.15, cfg.front.arm.length * RB.IN / 1000), pz = -(hl - 0.08);
        for (const sx of [-1, 1]) { const t = box(0.025, towerH, 0.025, metal); t.position.set(sx * 0.07, deck + towerH / 2, pz); robot.add(t); }
        const armMotor = motorMesh(cfg.front.arm.cart); armMotor.position.set(0.11, deck + towerH - 0.02, pz); robot.add(armMotor);
        const pivot = new THREE.Group(); pivot.position.set(0, deck + towerH - 0.01, pz); robot.add(pivot);
        for (const sx of [-1, 1]) { const a = box(0.022, 0.03, L, metal); a.position.set(sx * 0.05, 0, -L / 2); pivot.add(a); }
        const tip = new THREE.Group(); tip.position.set(0, 0, -L); pivot.add(tip);
        for (const y of [-0.02, 0.04]) {
          const roll = new THREE.Group(); roll.position.set(0, y, -0.03);
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 14), mat(0x2e7d32, { roughness: 0.8 })); cyl.rotation.z = Math.PI / 2; roll.add(cyl);
          for (let i = 0; i < 5; i++) { const fl = box(0.13, 0.006, 0.025, mat(0x66bb6a)); const a = (i / 5) * Math.PI * 2; fl.position.set(0, Math.cos(a) * 0.024, Math.sin(a) * 0.024); fl.rotation.x = -a; roll.add(fl); }
          tip.add(roll); parts.rollers.push(roll);
        }
        const im = motorMesh(cfg.front.intake.cart); im.scale.setScalar(0.7); im.position.set(0.09, 0.01, 0); tip.add(im);
        parts.pivot = pivot; parts.tip = tip; parts.fingers = [];
        parts.lowAngle = -Math.asin(Math.min(0.95, (deck + towerH - 0.06) / L));
        parts.storedSpots = [new THREE.Vector3(0, -0.02, -0.08), new THREE.Vector3(0, 0.07, -0.08)];
        parts.storedOnTip = true;
      }
      if (cfg.front.type === "intake") {
        const fz = -(hl + 0.035);
        for (const sx of [-1, 1]) { const p = box(0.012, 0.16, 0.12, metal); p.position.set(sx * (hw * 0.7), 0.1, fz + 0.02); robot.add(p); }
        for (const y of [0.06, 0.14]) {
          const roll = new THREE.Group(); roll.position.set(0, y, fz);
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, hw * 1.35, 16), mat(0x2e7d32, { roughness: 0.8 })); cyl.rotation.z = Math.PI / 2; cyl.castShadow = true; roll.add(cyl);
          for (let i = 0; i < 6; i++) { const fl = box(hw * 1.3, 0.008, 0.03, mat(0x66bb6a)); const a = (i / 6) * Math.PI * 2; fl.position.set(0, Math.cos(a) * 0.03, Math.sin(a) * 0.03); fl.rotation.x = -a; roll.add(fl); }
          robot.add(roll); parts.rollers.push(roll);
        }
        const im = motorMesh(cfg.front.intake.cart); im.position.set(hw * 0.7 + 0.04, 0.1, fz + 0.03); robot.add(im);
        parts.storedSpots = [new THREE.Vector3(0, deck + 0.09, -0.05), new THREE.Vector3(0, deck + 0.22, -0.05)];
      }
      // sensors
      parts.bumpers = [];
      for (const s of cfg.sensors) {
        if (s.type === "distance") {
          const d = box(0.04, 0.03, 0.025, mat(0x212121));
          const lens = new THREE.Mesh(new THREE.CircleGeometry(0.007, 16), new THREE.MeshBasicMaterial({ color: 0xff3d00 }));
          const spot = { front: [0, deck + 0.04, -hl - 0.012, 0], back: [0, deck + 0.04, hl + 0.012, Math.PI], left: [-hw - 0.06, deck + 0.04, 0, Math.PI / 2], right: [hw + 0.06, deck + 0.04, 0, -Math.PI / 2] }[s.mount];
          const g = new THREE.Group(); g.add(d); lens.position.set(0.008, 0, -0.0131); g.add(lens);
          g.position.set(spot[0], spot[1], spot[2]); g.rotation.y = spot[3]; robot.add(g);
        } else if (s.type === "optical") {
          const o = box(0.03, 0.025, 0.03, mat(0x212121)); const l = new THREE.Mesh(new THREE.CircleGeometry(0.008, 16), new THREE.MeshBasicMaterial({ color: 0xfff59d }));
          l.rotation.x = Math.PI / 2; l.position.y = -0.0126; o.add(l);
          if (s.mount === "claw" && parts.tip) { o.position.set(0, 0.01, -0.06); parts.tip.add(o); } else { o.position.set(0.05, deck + 0.0, -hl - 0.01); robot.add(o); }
        } else if (s.type === "inertial") {
          const i = box(0.035, 0.018, 0.035, mat(0x212121)); i.position.set(-0.06, deck + 0.02, 0.03); robot.add(i);
          const dot = box(0.012, 0.002, 0.012, mat(0x4fc3f7)); dot.position.set(-0.06, deck + 0.03, 0.03); robot.add(dot);
        } else if (s.type === "bumper" || s.type === "limit") {
          const back = s.mount === "back";
          const b = box(hw * 1.5, 0.03, 0.02, mat(0x546e7a)); b.position.set(0, deck - 0.005, back ? hl + 0.012 : -hl - 0.012); robot.add(b);
          parts.bumpers.push([b, s.port]);
        }
      }
      // team license plates on both sides (competition robots must show their team number)
      if (cfg.team) {
        const plateTex = canvasTex(256, 80, (g, w, h) => {
          g.fillStyle = "#c62828"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 58px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(cfg.team, w / 2, h / 2 + 3); });
        for (const sx of [-1, 1]) {
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), new THREE.MeshBasicMaterial({ map: plateTex }));
          pl.rotation.y = sx * Math.PI / 2; pl.position.set(sx * (hw + 0.021), wr + 0.005, -0.01 * sx); robot.add(pl);
        }
      }
      robot.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      scene.add(robot);
    }

    // ---------------------------------------------------------------- trail + beams
    const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(4001 * 3), 3));
    const trail = new THREE.Line(trailGeo, new THREE.LineDashedMaterial({ color: 0xffb300, dashSize: 0.04, gapSize: 0.03 })); scene.add(trail);
    const beamGeo = new THREE.BufferGeometry(); beamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6 * 3 * 2), 3));
    const beams = new THREE.LineSegments(beamGeo, new THREE.LineBasicMaterial({ color: 0xff1744 })); scene.add(beams);

    let mode = "orbit", lastScenario = null, lastRobot = null, size = [0, 0];
    const v = new THREE.Vector3();
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || (w === size[0] && h === size[1])) return;
      size = [w, h]; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    function update(sim, opts) {
      resize();
      if (lastScenario !== sim.scenario || lastScenario === null || cubeMeshes.size !== sim.cubes.length) { buildScenario(sim); lastScenario = sim.scenario; }
      if (lastRobot !== sim.cfg) { buildRobot(sim.cfg); lastRobot = sim.cfg; }
      const r = sim.robot;
      robot.position.set(X(r.x), 0, Z(r.y));
      robot.rotation.y = -(r.h * Math.PI) / 180;
      for (const w of parts.wheelsL) w.rotation.x = (-r.wheelL * Math.PI) / 180;
      for (const w of parts.wheelsR) w.rotation.x = (-r.wheelR * Math.PI) / 180;
      for (const [g, sd, sign, off] of parts.driveGears) g.rotation.x = (-(sd === "L" ? r.wheelL : r.wheelR) * Math.PI) / 180 * sign + off;   // same-size gears: neighbours turn the opposite way
      for (const rl of parts.rollers) rl.rotation.x = (r.intakeSpin * Math.PI) / 180 * 0.4;
      if (parts.dr4b) {
        const k = parts.dr4b, phi = k.min + (r.arm / 100) * (k.max - k.min);
        const cy = k.top + k.L * Math.sin(phi), cz = k.pz + k.L * Math.cos(phi);
        k.s1u.rotation.x = k.s1l.rotation.x = -phi;                        // stage 1 swings up toward the back
        k.mid.position.set(0, cy, cz);
        k.s2l.rotation.x = k.s2u.rotation.x = phi;                         // stage 2 turns the opposite way (the middle gears)
        k.car.position.set(0, cy + k.g + k.L * Math.sin(phi), k.pz);       // so the carriage goes straight up
        for (const [g, kk] of parts.towerGears) g.rotation.x = -phi * kk;
        const close = 0.15 + (r.claw - 0.8) * 0.75;                        // 0.8 = closed on a pin (the sim stops the claw there)
        for (const [fg, sx] of parts.fingers) fg.rotation.y = sx * close;   // fingers swing sideways, in opposite directions (the gears)
      }
      if (parts.elevator) {
        const e = parts.elevator, frac = r.arm / 100;
        e.car.position.set(0, e.low + frac * (e.high - e.low), e.pz);       // carriage rides straight up the rails
        for (const [g, kk] of parts.towerGears) g.rotation.x = -frac * kk;  // sprockets turn as the chain feeds the carriage up
        const close = 0.15 + (r.claw - 0.8) * 0.75;
        for (const [fg, sx] of parts.fingers) fg.rotation.y = sx * close;
      }
      if (parts.pivot) {
        parts.pivot.rotation.x = parts.lowAngle + (r.arm / 100) * (Math.PI / 2 - parts.lowAngle) * 0.95;
        parts.tip.rotation.x = -parts.pivot.rotation.x;          // keep the claw level
        for (const [g, k] of parts.towerGears) g.rotation.x = parts.pivot.rotation.x * k;
        for (const f of parts.followers || []) f.rotation.x = parts.pivot.rotation.x;     // four-bar: the lower bars stay parallel
        for (const [g, k] of parts.frameGears || []) g.rotation.x = -parts.pivot.rotation.x * k;
        const open = (1 - r.claw) * 0.55;
        for (const [fg, sx] of parts.fingers) fg.rotation.y = -sx * open;
      }
      for (const [b, port] of parts.bumpers) b.material.color.setHex(sim.bumper(port) ? 0xffb300 : 0x546e7a);
      robot.updateMatrixWorld(true);
      if (cubeMeshes.size !== sim.cubes.length) buildScenario(sim);
      const baseY = (c) => (c.kind === "cube" ? 0.0635 : 0);
      for (const c of sim.cubes) {
        const m = cubeMeshes.get(c.id); if (!m) continue;
        m.visible = true;
        if (r.held === c && parts.tip) { parts.holdAt ? v.copy(parts.holdAt) : v.set(0, 0, -0.07); parts.tip.localToWorld(v); m.position.set(v.x, v.y - (c.kind === "cube" ? 0.035 : 0.09), v.z); m.rotation.y = robot.rotation.y; }
        else if (c.stored && r.stored.includes(c) && parts.storedSpots) {
          const i = r.stored.indexOf(c); v.copy(parts.storedSpots[Math.max(0, Math.min(1, i))]);
          (parts.storedOnTip ? parts.tip : robot).localToWorld(v); m.position.set(v.x, v.y - (parts.storedOnTip ? 0.08 : 0), v.z); m.rotation.y = robot.rotation.y;
        }
        else if (c.stored) {                                     // carried by an opponent
          const op = sim.opponents.find((o) => o.held.includes(c));
          if (op) { const k = op.held.indexOf(c); m.position.set(X(op.x), 0.19 + k * 0.17, Z(op.y)); } else m.visible = false;
        }
        else if (c.goal != null) {
          const g = sim.goals.find((g) => g.id === c.goal), k = g.stack.indexOf(c);
          m.position.set(X(g.x), 0.026 + k * 0.07, Z(g.y)); m.rotation.y = 0;
        }
        else { m.position.set(X(c.x), baseY(c), Z(c.y)); m.rotation.y = 0; }
      }
      for (const t of sim.toggles) { const tm = toggleMeshes.get(t.id); if (!tm) continue; tm.lever.material.color.setHex(t.state === "red" ? 0xe53935 : t.state === "blue" ? 0x1e88e5 : 0xfdd835); tm.lever.rotation.z = t.state === "red" ? 0.5 : t.state === "blue" ? -0.5 : 0; }
      while (oppMeshes.length < sim.opponents.length) { const om = opponentMesh(); scene.add(om); oppMeshes.push(om); }
      oppMeshes.forEach((om, i) => { const op = sim.opponents[i]; om.visible = !!op; if (op) { om.position.set(X(op.x), 0, Z(op.y)); om.rotation.y = -(op.h * Math.PI) / 180; } });
      // trail
      const pts = opts.trail ? sim.trail : [];
      const arr = trailGeo.attributes.position.array; let n = 0;
      for (const p of pts) { if (n >= 4000) break; arr[n * 3] = X(p.x); arr[n * 3 + 1] = 0.006; arr[n * 3 + 2] = Z(p.y); n++; }
      if (n) { arr[n * 3] = X(r.x); arr[n * 3 + 1] = 0.006; arr[n * 3 + 2] = Z(r.y); n++; }
      trailGeo.setDrawRange(0, n); trailGeo.attributes.position.needsUpdate = true; trailGeo.computeBoundingSphere(); trail.computeLineDistances();
      // sensor beams
      const ba = beamGeo.attributes.position.array; let k = 0;
      if (opts.beam) for (const s of sim.cfg.sensors) {
        if (s.type !== "distance" || k >= 6) continue;
        sim.distance(s.port); const b = sim.beams[s.port]; if (!b) continue;
        ba.set([X(b.x1), 0.06, Z(b.y1), X(b.x2), 0.06, Z(b.y2)], k * 6); k++;
      }
      beamGeo.setDrawRange(0, k * 2); beamGeo.attributes.position.needsUpdate = true; beamGeo.computeBoundingSphere();
      // camera
      const rp = new THREE.Vector3(X(r.x), 0.12, Z(r.y));
      if (mode === "chase") {
        const hr = (r.h * Math.PI) / 180;
        const want = new THREE.Vector3(rp.x - Math.sin(hr) * 0.95, 0.62, rp.z + Math.cos(hr) * 0.95);
        camera.position.lerp(want, 0.12);
        camera.lookAt(rp.x + Math.sin(hr) * 0.4, 0.1, rp.z - Math.cos(hr) * 0.4);
        controls.enabled = false;
      } else {
        controls.enabled = true;
        if (opts.follow) { const d = rp.clone().sub(controls.target).multiplyScalar(0.08); controls.target.add(d); camera.position.add(d); }
        controls.update();
      }
      renderer.render(scene, camera);
    }
    function setMode(m) {
      mode = m;
      if (m === "orbit") { controls.enabled = true; }
    }
    function closeUp() {                                       // orbit camera close to the robot, from behind so both arm motors show
      if (!robot) return;
      const p = robot.position, off = new THREE.Vector3(0.45, 0.85, 1.05).applyAxisAngle(new THREE.Vector3(0, 1, 0), robot.rotation.y);
      setMode("orbit"); controls.target.set(p.x, 0.2, p.z); camera.position.set(p.x + off.x, off.y, p.z + off.z); controls.update();
    }
    function resetCamera() { camera.position.set(0, 3.2, 3.6); controls.target.set(0, 0, 0); controls.update(); }
    function invalidateRobot() { lastRobot = null; }
    // look at the robot from a spot given in the robot's own frame (x right, y up, z back), in metres
    function viewFrom(ox, oy, oz, ty = 0.2) {
      if (!robot) return;
      const p = robot.position, off = new THREE.Vector3(ox, oy, oz).applyAxisAngle(new THREE.Vector3(0, 1, 0), robot.rotation.y);
      setMode("orbit"); controls.target.set(p.x, ty, p.z); camera.position.set(p.x + off.x, oy, p.z + off.z); controls.update();
    }
    const pieceVisible = (id) => { const m = cubeMeshes.get(id); return !!(m && m.visible); };   // for tests
    return { update, setMode, resetCamera, closeUp, viewFrom, invalidateRobot, pieceVisible, get mode() { return mode; } };
  }
  root.RoverView3D = { create: (canvas) => View3D(canvas) };
})(typeof window !== "undefined" ? window : globalThis);
