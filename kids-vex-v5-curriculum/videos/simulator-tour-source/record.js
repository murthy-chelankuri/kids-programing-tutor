// Records the real Rover Simulator, scene by scene, timed to the narration in timeline.json.
// Usage: node record.js [path/to/simulator/index.html] [sceneKey ...]
// Writes frames/<scene>/*.jpg + frames/<scene>/index.json, and events.json (highlights, keys, clicks, drags).
const fs = require("fs"), path = require("path");
const puppeteer = require(process.env.PUPPETEER || "puppeteer");
const HERE = __dirname;
const TL = JSON.parse(fs.readFileSync(path.join(HERE, "timeline.json"), "utf8"));
const SIM = path.resolve(process.argv[2] || path.join(HERE, "../../simulator/index.html"));
const ONLY = process.argv.slice(3);
const W = 1280, H = 720;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const AUTON = `
def autonomous():
    brain.screen.print("Autonomous!")
    drivetrain.set_drive_velocity(60, PERCENT)
    drivetrain.drive_for(FORWARD, 700, MM)
    drivetrain.turn_for(RIGHT, 90, DEGREES)
    drivetrain.drive_for(FORWARD, 400, MM)
`;
const PROGRAM = `
# ---------- What the robot does ----------
drivetrain.set_drive_velocity(50, PERCENT)
drivetrain.drive_for(FORWARD, 600, MM)                 # drive forward
drivetrain.turn_for(RIGHT, 90, DEGREES)                # turn right
arm_motor.spin_for(FORWARD, 45 * ARM_RATIO, DEGREES)   # raise the lift
brain.screen.print("Done!")
print("Program finished!")
`;

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.clear();
      const set = (k, v) => localStorage.setItem("rover-sim:" + k, JSON.stringify(v));
      set("activeRobot", "preset-team"); set("seenTeam", true); set("scenario", "open"); set("view", "orbit"); set("realism", false);
      set("layout", { left: true, right: true, focus: false, overlay: false });
    } catch (e) {}
  });
  await page.setViewport({ width: W, height: H });
  await page.goto("file://" + SIM, { waitUntil: "networkidle0", timeout: 90000 });
  await sleep(1200);
  // page-side helpers: camera orbit and arm/claw animation for the intro and outro
  await page.evaluate(() => {
    const d = window.roverDebug;
    window.__anim = { orbit: false, arm: false, t0: performance.now() };
    const loop = () => {
      const a = window.__anim, t = (performance.now() - a.t0) / 1000;
      if (a.orbit && d.v3d) { const ang = 0.7 + t * 0.22; d.v3d.viewFrom(Math.sin(ang) * 1.25, 0.75, Math.cos(ang) * 1.25, 0.35); }
      if (a.arm) { d.sim.robot.arm = 45 - 45 * Math.cos(t * 0.8); d.sim.robot.claw = 0.45 + 0.4 * Math.cos(t * 1.6); }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.__box = (sel) => { const e = typeof sel === "string" ? document.querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
    window.__section = (title) => [...document.querySelectorAll("#builder .bsec")].find((s) => (s.querySelector("h3") || {}).textContent === title);
    window.__setCode = (v) => { const c = document.getElementById("code"); c.value = v; c.dispatchEvent(new Event("input")); c.scrollTop = 0; c.dispatchEvent(new Event("scroll")); };
    window.__lines = (from, to) => {     // box around editor lines [from, to] (1-based)
      const c = document.getElementById("code"), cs = getComputedStyle(c), lh = parseFloat(cs.lineHeight), pt = parseFloat(cs.paddingTop), r = c.getBoundingClientRect();
      const y0 = r.y + pt + (from - 1) * lh - c.scrollTop, y1 = r.y + pt + to * lh - c.scrollTop;
      return [r.x + 2, Math.max(r.y, y0 - 2), r.width - 4, Math.min(r.bottom, y1 + 2) - Math.max(r.y, y0 - 2)];
    };
  });

  // ---- screen capture (CDP screencast); frames are kept only while a scene is recording
  const cdp = await page.target().createCDPSession();
  let rec = null;
  cdp.on("Page.screencastFrame", async (e) => {
    const now = Date.now();
    if (rec) { const f = path.join(rec.dir, String(rec.frames.length).padStart(5, "0") + ".jpg"); fs.writeFileSync(f, Buffer.from(e.data, "base64")); rec.frames.push([(now - rec.t0) / 1000, path.basename(f)]); }
    cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 82, maxWidth: W, maxHeight: H, everyNthFrame: 2 });

  const events = fs.existsSync(path.join(HERE, "events.json")) ? JSON.parse(fs.readFileSync(path.join(HERE, "events.json"), "utf8")) : {};
  let scene = null, ev = null;
  const now = () => (Date.now() - rec.t0) / 1000;
  const at = async (sec) => { const w = rec.t0 + sec * 1000 - Date.now(); if (w > 0) await sleep(w); };
  const L = (i, plus = 0) => scene.ls[i] + plus;
  const box = (sel) => page.evaluate((s) => window.__box(s), sel);
  const hl = async (sel, label, dur = 3, evalBox) => {
    const b = evalBox ? await page.evaluate(evalBox) : await box(sel);
    if (b) ev.push({ type: "hl", t: now(), dur, box: b, label });
  };
  const click = async (sel, label) => {
    const b = await box(sel);
    if (b) { ev.push({ type: "click", t: now(), box: b }); if (label) ev.push({ type: "hl", t: now() - 0.6, dur: 1.6, box: b, label }); }
    await sleep(250);
    await page.click(sel);
  };
  const key = async (code, label, ms) => { ev.push({ type: "key", t: now(), dur: ms / 1000 + 0.35, label }); await page.keyboard.down(code); await sleep(ms); await page.keyboard.up(code); };
  const select = async (sel, value) => page.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event("change", { bubbles: true })); }, sel, value);
  const scrollTo = async (y, smooth = true) => { await page.evaluate((y, s) => window.scrollTo({ top: y, behavior: s ? "smooth" : "instant" }), y, smooth); await sleep(smooth ? 700 : 80); };
  const scrollToEl = async (evalFn, offset = 110) => { const y = await page.evaluate((f, o) => { const e = eval(f)(); return e ? e.getBoundingClientRect().top + window.scrollY - o : 0; }, evalFn.toString(), offset); await scrollTo(Math.max(0, y)); };
  const dbg = (fn, ...args) => page.evaluate(fn, ...args);
  const drag = async (x0, y0, x1, y1, ms) => {
    ev.push({ type: "drag", t: now(), dur: ms / 1000, from: [x0, y0], to: [x1, y1] });
    await page.mouse.move(x0, y0); await page.mouse.down();
    const n = Math.max(2, Math.round(ms / 33));
    for (let i = 1; i <= n; i++) { await page.mouse.move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await sleep(ms / n); }
    await page.mouse.up();
  };
  const wheel = async (x, y, dy, times) => { await page.mouse.move(x, y); for (let i = 0; i < times; i++) { await page.mouse.wheel({ deltaY: dy }); await sleep(90); } };
  const placeNearPin = () => dbg(() => {
    const s = window.roverDebug.sim, r = s.robot;
    s.noOpponents = true; s.opponents.length = 0;
    const pins = s.floorPieces().filter((c) => c.kind === "pin" && c.x > 500 && c.x < 3100 && c.y > 500 && c.y < 3100);
    const pin = pins.sort((a, b) => Math.hypot(a.x - 1828, a.y - 1500) - Math.hypot(b.x - 1828, b.y - 1500))[0];
    r.h = 0; r.x = pin.x; r.y = pin.y - (s.hl + 55); r.arm = 0; r.claw = 0.85;
  });
  const focus = async (on) => { const f = await dbg(() => document.querySelector("main.grid").classList.contains("focus")); if (f !== on) { await page.click("#focusBtn"); await sleep(300); } };
  const overlay = async (on) => { const o = await dbg(() => !document.getElementById("ctlOverlay").hidden); if (o !== on) { await page.click("#ctlToggle"); await sleep(200); } };
  const follow = (on) => dbg((on) => { document.getElementById("optFollow").checked = on; }, on);
  const code = async (body) => { const c = await dbg((b) => window.RoverRobots.applyConfig("from vex import *\n\nbrain = Brain()\n", window.roverDebug.sim.cfg) + b, body); await dbg((c) => window.__setCode(c), c); return c; };
  const stopAll = () => dbg(() => { document.getElementById("quickStop").click(); });

  const SCENES = {
    intro: {
      setup: async () => { await focus(true); await overlay(false); await follow(false); await dbg(() => { window.__anim.orbit = true; window.__anim.arm = true; window.__anim.t0 = performance.now(); }); },
      run: async () => {},
      teardown: async () => { await dbg(() => { window.__anim.orbit = false; window.__anim.arm = false; const r = window.roverDebug.sim.robot; r.arm = 0; r.claw = 0.85; }); await focus(false); },
    },
    tour: {
      setup: async () => { await code("\n# Press Run to try it!\ndrivetrain.drive_for(FORWARD, 300, MM)\n"); await page.click("#tab-code"); await scrollTo(0, false); await dbg(() => window.roverDebug.v3d.closeUp()); },
      run: async () => {
        await at(L(1, 0.3)); await hl(".tabs", "Robot · Code · Drive", 4);
        await at(L(2, 0.2)); await hl("#field3d", "The field", 3.3);
        await at(L(3, 0.3)); await hl(".col.side", "Brain + Devices", 5.5);
      },
    },
    build: {
      setup: async () => { await scrollTo(0, false); },
      run: async () => {
        await at(L(0, 1.4)); await click("#tab-robot", "Robot tab");
        await at(L(0, 2.6)); await hl("#robotSel", "Pick a robot", 2.4);
        await at(L(1, 0.6)); await click("#robotNew", "New");
        await sleep(500); await hl("#newMenu", "Choose how to start", scene.ld[1] - 2.2);
        await at(L(1, scene.ld[1] - 0.7)); await click('#newMenu [data-tpl="dr4b"]');
        await at(L(2, 0.3)); await hl(".rcard .diagram", "Every port", 4.2);
        await at(L(3, 0.2)); await scrollToEl(() => document.querySelector('details[data-step="drive"]'), 70);
        await hl(null, "Step 1: Drive base", 6.4, () => window.__box(document.querySelector('details[data-step="drive"]')));
        await at(L(4, 0)); await dbg(() => { document.querySelector('details[data-step="drive"]').open = false; document.querySelector('details[data-step="wire"]').open = true; });
        await sleep(150); await scrollToEl(() => document.querySelector('details[data-step="wire"]'), 70);
        await hl(null, "Step 4: Plug it in", 6.2, () => window.__box(document.querySelector('details[data-step="wire"]')));
        await at(L(5, 0)); await dbg(() => { document.querySelector('details[data-step="wire"]').open = false; }); await scrollTo(0);
        await hl(null, "✓ good   ⚠ fix me", 3.4, () => window.__box(document.querySelector(".steps")));
        await at(L(5, 3.6)); await hl('.chip[data-k="gotoTest"]', "Things to fix", 1.8);
        await sleep(700); await page.click('.chip[data-k="gotoTest"]'); await sleep(900);
        await hl("#checks li.warn", "Rule check!", 4.5);
      },
      teardown: async () => { await scrollTo(0, false); },
    },
    look: {
      setup: async () => { await scrollTo(0, false); await dbg(() => window.roverDebug.v3d.resetCamera()); },
      run: async () => {
        await at(L(0, 1.0)); await click("#focusBtn", "Focus field");
        await at(L(1, 0.4)); await click("#camClose", "Close-up");
        const fb = await box("#field3d"); const cx = fb[0] + fb[2] / 2, cy = fb[1] + fb[3] / 2;
        await at(L(2, 0.3)); await drag(cx - 160, cy, cx + 220, cy - 30, 2200);
        ev.push({ type: "hl", t: now(), dur: 1.4, box: [cx - 60, cy - 40, 120, 80], label: "Scroll to zoom" });
        await wheel(cx, cy, -260, 5); await sleep(300); await wheel(cx, cy, 260, 5);
        await at(L(3, 0.3)); await click("#view-chase", "Chase cam");
        await at(L(3, 3.3)); await click("#view-2d", "2D map");
      },
      teardown: async () => { await page.click("#view-orbit"); await sleep(200); },
    },
    drive: {
      setup: async () => {
        await select("#aiLevel", "off"); await select("#scenario", "override"); await sleep(400);
        await focus(true); await placeNearPin(); await follow(false); await overlay(false);
        await dbg(() => window.roverDebug.v3d.viewFrom(1.15, 0.8, -0.95, 0.42));
      },
      run: async () => {
        await at(L(0, 1.0)); await click("#quickDrive", "Start driving");
        await sleep(400); await dbg(() => window.roverDebug.v3d.viewFrom(1.15, 0.8, -0.95, 0.42));
        await at(L(1, 1.2)); await key("ArrowUp", "↑", 420); await sleep(450); await key("ArrowDown", "↓", 420);
        await at(L(2, 0.3)); await key("ArrowLeft", "←", 330); await sleep(450); await key("ArrowRight", "→", 330);
        await at(L(3, 2.7)); await key("KeyZ", "Z  =  L2  (open)", 700);
        await at(L(4, 0.8)); await key("KeyQ", "Q  =  L1  (close)", 800);
        await at(L(5, 0.6)); await key("KeyE", "E  =  R1  (lift up)", 1700);
        await at(L(6, 0.5)); await key("KeyC", "C  =  R2  (lift down)", 1700);
      },
      teardown: async () => { await stopAll(); await overlay(false); await focus(false); },
    },
    code: {
      setup: async () => {
        await select("#scenario", "open"); await sleep(300); await page.click("#tab-robot"); await scrollTo(0, false);
        await code(PROGRAM); await follow(true); await dbg(() => window.roverDebug.v3d.viewFrom(-0.9, 1.3, 1.5, 0.15));
      },
      run: async () => {
        await at(L(1, 0.6)); await click("#tab-code", "Code tab");
        await sleep(300); await hl("#code", "Python program", 3.8);
        const n = await dbg(() => document.getElementById("code").value.split("\n").findIndex((l) => l.startsWith("# ---------- end")) + 1);
        await at(L(2, 0.3)); await hl(null, "Setup: motors + ports", 5, (/* lines 5..n */) => window.__lines(5, 16));
        await at(L(3, 0)); await dbg(() => { const c = document.getElementById("code"); c.scrollTop = c.scrollHeight; c.dispatchEvent(new Event("scroll")); });
        await sleep(200);
        const total = await dbg(() => document.getElementById("code").value.split("\n").length);
        await hl(null, "What the robot does", 5.2, new Function(`return window.__lines(${total - 8}, ${total})`));
        await at(L(4, 0.6)); await click("#runBtn", "Run");
        await at(L(5, 0.4)); await hl("#screen", "Brain screen", 4.5); await hl("#console", "Console", 4.5);
      },
    },
    mistake: {
      setup: async () => {},
      run: async () => {
        await at(L(0, 3.2));
        await dbg(() => { const c = document.getElementById("code"); window.__good = c.value;
          window.__setCode(c.value.replace(/(left_front = Motor\(Ports\.PORT1, GearSetting\.RATIO_18_1, )True/, "$1False").replace(/(left_back = Motor\(Ports\.PORT3, GearSetting\.RATIO_18_1, )True/, "$1False")); });
        await sleep(150); await hl(null, "True → False", 3.4, () => { const v = document.getElementById("code").value.split("\n"); const i = v.findIndex((l) => l.startsWith("left_front")) + 1; return window.__lines(i, i + 2); });
        await at(L(1, 0.4)); await click("#runBtn", "Run");
        await at(L(2, 0.2)); await hl("#console", "The simulator explains", 5);
      },
      teardown: async () => { await stopAll(); await dbg(() => window.__setCode(window.__good)); },
    },
    compete: {
      setup: async () => {
        const c = await dbg(() => window.RoverRobots.competitionProgram(window.roverDebug.sim.cfg));
        await dbg((c, a) => window.__setCode(c.replace(/\ndef autonomous\(\):\n    brain\.screen\.print\([^\n]*\)\n/, a)), c, AUTON);
        await scrollTo(0, false); await follow(false); await dbg(() => window.roverDebug.v3d.resetCamera());
      },
      run: async () => {
        await at(L(0, 0.8)); await hl("#scenario", "Override field", 2.6); await sleep(900); await select("#scenario", "override");
        await sleep(500); await dbg(() => window.roverDebug.v3d.resetCamera());
        await at(L(1, 0.4)); await hl("#dskillsBtn", "Driver Skills", 3.8);
        await at(L(2, 0.4)); await hl("#aiLevel", "Computer opponent", 2.4); await select("#aiLevel", "medium");
        await at(L(2, 2.8)); await click("#matchBtn", "Practice match");
        await sleep(900); await focus(true); await dbg(() => window.roverDebug.v3d.resetCamera());
        await at(L(3, 0.3)); await hl("#miniScore", "Red vs Blue score", 4.5);
      },
      teardown: async () => { await page.click("#compStop").catch(() => {}); await stopAll(); await select("#aiLevel", "off"); await focus(false); },
    },
    tips: {
      setup: async () => {
        await select("#scenario", "open"); await sleep(300); await scrollTo(0, false);
        await focus(true); await overlay(false); await follow(false);
        await dbg(() => { window.__anim.orbit = true; window.__anim.arm = true; window.__anim.t0 = performance.now(); });
      },
      run: async () => {},
      teardown: async () => { await dbg(() => { window.__anim.orbit = false; window.__anim.arm = false; }); },
    },
  };

  for (const sc of TL.scenes) {
    if (ONLY.length && !ONLY.includes(sc.key)) { if (SCENES[sc.key].setup && ONLY.length) { /* keep state flowing */ } continue; }
    scene = sc; ev = [];
    const S = SCENES[sc.key];
    await S.setup(); await sleep(500);
    const dir = path.join(HERE, "frames", sc.key);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    rec = { dir, frames: [], t0: Date.now() };
    await S.run();
    await at(sc.dur + 0.2);
    const frames = rec.frames; rec = null;
    fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(frames));
    events[sc.key] = ev;
    if (S.teardown) await S.teardown();
    await sleep(300);
    console.log(sc.key.padEnd(8), frames.length, "frames,", ev.length, "events", ((frames.length / sc.dur) | 0) + " fps");
  }
  fs.writeFileSync(path.join(HERE, "events.json"), JSON.stringify(events, null, 1));
  await cdp.send("Page.stopScreencast");
  console.log("page errors:", pageErrors.length ? pageErrors : "none");
  await browser.close();
})();
