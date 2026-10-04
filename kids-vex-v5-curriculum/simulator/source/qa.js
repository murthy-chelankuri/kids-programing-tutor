// End-to-end QA suite for the Rover Simulator: every use case, in a real browser, each test in a fresh profile.
// Usage: node qa.js [path/to/index.html] [testNamePrefix ...]
const path = require("path");
const puppeteer = require(process.env.PUPPETEER || "/Users/murthy/.npm/_npx/668c188756b835f3/node_modules/puppeteer");
const fs = require("fs");
const SIM = path.resolve(process.argv[2] || [path.join(__dirname, "index.html"), path.join(__dirname, "../index.html")].find((f) => fs.existsSync(f)));
const ONLY = process.argv.slice(3);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T = [];
const test = (name, fn, opts = {}) => T.push({ name, fn, opts });

let browser;
async function open({ store = { seenTeam: true }, viewport = [1280, 820], touch = false } = {}) {
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) errs.push("console: " + m.text()); });
  await p.evaluateOnNewDocument((st) => { try { if (!sessionStorage.getItem("qa-init")) { localStorage.clear(); for (const k in st) localStorage.setItem("rover-sim:" + k, JSON.stringify(st[k])); sessionStorage.setItem("qa-init", "1"); } } catch (e) {} }, store);
  await p.setViewport({ width: viewport[0], height: viewport[1], hasTouch: touch, isMobile: touch });
  await p.goto("file://" + SIM, { waitUntil: "networkidle0", timeout: 90000 });
  await p.waitForFunction(() => window.roverDebug && window.roverDebug.sim, { timeout: 20000 });
  await sleep(500);
  const h = {
    p, ctx, errs,
    ev: (fn, ...a) => p.evaluate(fn, ...a),
    click: async (sel) => { await p.click(sel); await sleep(150); },
    text: (sel) => p.$eval(sel, (e) => e.textContent),
    console: () => p.$eval("#console", (e) => e.textContent),
    status: () => p.$eval("#statusText", (e) => e.textContent),
    robot: () => p.evaluate(() => { const r = window.roverDebug.sim.robot; return { x: r.x, y: r.y, h: r.h, arm: r.arm, claw: r.claw, held: !!r.held, stored: r.stored.length }; }),
    cfg: () => p.evaluate(() => window.roverDebug.sim.cfg),
    select: (sel, v) => p.evaluate((s, v) => { const e = document.querySelector(s); e.value = v; e.dispatchEvent(new Event("change", { bubbles: true })); }, sel, v),
    setCode: (v) => p.evaluate((v) => { const c = document.getElementById("code"); c.value = v; c.dispatchEvent(new Event("input")); }, v),
    key: async (code, ms) => { await p.keyboard.down(code); await sleep(ms); await p.keyboard.up(code); },
    builder: (sel) => p.$(`#builder ${sel}`),
  };
  return h;
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
const moved = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ------------------------------------------------------------------ A. loading and first visit
test("A1 first visit opens on the A4V robot with matching code", async () => {
  const h = await open({ store: {} });
  await sleep(900);
  const sel = await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text);
  assert(/A4V/.test(sel), "first visit robot is " + sel);
  const code = await h.ev(() => document.getElementById("code").value);
  assert(/left_middle = Motor/.test(code) && /arm_motor = MotorGroup/.test(code), "editor doesn't hold the A4V drive program");
  return h;
});
test("A2 returning visitor keeps robot, field and focus layout", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-speedbot", scenario: "maze", layout: { focus: true } } });
  assert(/Speedbot/.test(await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text)), "robot not restored");
  assert((await h.ev(() => document.getElementById("scenario").value)) === "maze", "field not restored");
  assert(await h.ev(() => document.querySelector("main.grid").classList.contains("focus")), "focus layout not restored");
  return h;
});
test("A3 tabs switch and How it works opens", async () => {
  const h = await open();
  for (const t of ["robot", "drive", "code"]) {
    await h.click("#tab-" + t);
    assert(await h.ev((t) => !document.getElementById("pane-" + t).hidden && document.getElementById("tab-" + t).getAttribute("aria-selected") === "true", t), t + " tab didn't open");
  }
  await h.click("#helpBtn"); assert(await h.ev(() => !document.getElementById("help").hidden), "help didn't open");
  await h.click("#helpBtn"); assert(await h.ev(() => document.getElementById("help").hidden), "help didn't close");
  return h;
});

// ------------------------------------------------------------------ B. robots
test("B1 every preset loads, builds in 3D and lists its devices", async () => {
  const h = await open();
  const ids = await h.ev(() => window.RoverRobots.PRESETS.map((p) => p.id));
  for (const id of ids) {
    await h.select("#robotSel", id); await sleep(250);
    const n = await h.ev(() => document.querySelectorAll("#readouts dt, #readouts .rd, #readouts > div").length || document.getElementById("readouts").children.length);
    assert(n > 2, id + " shows no devices");
    const cfg = await h.ev(() => document.getElementById("cfgCode") ? document.getElementById("cfgCode").textContent : "");
    assert(/Motor\(Ports\./.test(cfg), id + " has no config code");
  }
  return h;
});
test("B2 New, Copy, rename and Delete robots", async () => {
  const h = await open();
  await h.click("#tab-robot");
  const before = await h.ev(() => document.querySelectorAll("#robotSel option").length);
  await h.click("#robotNew"); await h.click('#newMenu [data-tpl="simple"]');
  assert((await h.ev(() => document.querySelectorAll("#robotSel option").length)) === before + 1, "New didn't add a robot");
  assert(!(await h.ev(() => document.getElementById("robotDel").disabled)), "Delete disabled on my robot");
  await h.ev(() => { const n = document.getElementById("bName"); n.value = "Zoomer"; n.dispatchEvent(new Event("change", { bubbles: true })); });
  await sleep(200);
  assert(/Zoomer/.test(await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text)), "rename not shown in the list");
  await h.click("#robotCopy");
  assert(/Copy of Zoomer/.test(await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text)), "Copy failed");
  await h.click("#robotDel"); assert(/Really/.test(await h.text("#robotDel")), "Delete didn't ask to confirm");
  await h.click("#robotDel");
  assert(!(await h.ev(() => [...document.querySelectorAll("#robotSel option")].some((o) => o.text === "Copy of Zoomer"))), "Delete didn't remove the robot");
  return h;
});
test("B3 editing a preset makes a copy and says so", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  await h.ev(() => document.querySelector('#builder [data-k="color"][data-v="#e53935"]').click()); await sleep(200);
  const sel = await h.ev(() => document.getElementById("robotSel").selectedOptions[0]);
  const st = await h.ev(() => ({ grp: document.getElementById("robotSel").selectedOptions[0].parentElement.label, note: document.getElementById("presetNote").hidden ? "" : document.getElementById("presetNote").textContent }));
  assert(st.grp === "My robots", "edited preset wasn't copied into My robots");
  assert(/copy/i.test(st.note), "no message about the copy");
  return h;
});
test("B4 robots survive a reload", async () => {
  const h = await open();
  await h.click("#tab-robot"); await h.click("#robotNew"); await h.click('#newMenu [data-tpl="four"]');
  const name = await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text);
  await h.p.reload({ waitUntil: "networkidle0" }); await sleep(600);
  assert((await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text)) === name, "my robot not kept after reload");
  return h;
});
test("B5 export, paste-import and bad import", async () => {
  const h = await open();
  await h.click("#tab-robot");
  const data = await h.ev(() => JSON.stringify({ roverSimRobot: 1, robot: { ...window.roverDebug.sim.cfg, name: "Pasted bot" } }));
  await h.ev(() => document.getElementById("pasteBtn").click());
  await h.ev((d) => { document.getElementById("pasteText").value = d; document.getElementById("pasteAdd").click(); }, data); await sleep(300);
  assert(/Pasted bot/.test(await h.ev(() => document.getElementById("robotSel").selectedOptions[0].text)), "paste import failed");
  await h.ev(() => document.getElementById("pasteBtn").click());
  await h.ev(() => { document.getElementById("pasteText").value = "hello"; document.getElementById("pasteAdd").click(); }); await sleep(200);
  assert(/doesn't look like a robot/.test(await h.console()), "bad import gave no message");
  await h.ev(() => document.getElementById("exportBtn").click()); await sleep(300);
  assert(/Exported/.test(await h.console()), "export gave no message");
  return h;
});

// ------------------------------------------------------------------ C. builder
test("C1 drivetrain types give the right motors and config", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  for (const [type, n, name] of [["tank4", 4, "left_front"], ["tank6", 6, "left_middle"], ["mecanum", 4, "front_left"], ["tank2", 2, "left_motor"]]) {
    await h.ev((t) => document.querySelector(`#builder [data-k="dtype"][data-v="${t}"]`).click(), type); await sleep(250);
    const c = await h.cfg();
    assert(c.drive.motors.length === n, `${type}: ${c.drive.motors.length} motors`);
    const code = await h.ev(() => document.getElementById("cfgCode").textContent);
    assert(code.includes(name), `${type}: config lacks ${name}`);
    const ports = c.drive.motors.map((m) => m.port);
    assert(new Set(ports).size === ports.length, `${type}: drive motors share a port ${ports}`);
  }
  return h;
});
test("C2 gear-train layout flips the front and back motors", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-pusher" } });
  await h.click("#tab-robot");
  await h.select('#builder [data-k="dlayout"]', "ends"); await sleep(250);
  const c = await h.cfg();
  assert(c.drive.layout === "ends", "layout not saved");
  assert(c.drive.motors.every((m) => m.flipped === !/M$/.test(m.role)), "front/back not flipped: " + JSON.stringify(c.drive.motors.map((m) => m.flipped)));
  return h;
});
test("C3 gear ratio and wheels change the speed", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  const sp = () => h.ev(() => document.querySelector("#checks .stat b").textContent);
  const s0 = parseFloat(await sp());
  await h.select('#builder [data-k="ddriven"]', "12"); await sleep(200);
  const s1 = parseFloat(await sp());
  assert(s1 > s0 * 2, `faster gearing didn't speed up: ${s0} -> ${s1}`);
  await h.select('#builder [data-k="wkind"]', "mecanum"); await sleep(200);
  assert(/mecanum/i.test(await h.ev(() => document.getElementById("checks").textContent)), "no warning for mecanum wheels on a tank drive");
  return h;
});
test("C4 front mechanisms: none, claw, intake, arm + intake", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  for (const [t, want, notWant] of [["none", null, "arm_motor"], ["intake", "intake_motor", "claw_motor"], ["manip", "intake_motor", "claw_motor"], ["claw", "claw_motor", "intake_motor"]]) {
    await h.ev((t) => document.querySelector(`#builder [data-k="ftype"][data-v="${t}"]`).click(), t); await sleep(250);
    const code = await h.ev(() => document.getElementById("cfgCode").textContent);
    if (want) assert(code.includes(want), `${t}: config lacks ${want}`);
    assert(!code.includes(notWant), `${t}: config still has ${notWant}`);
  }
  return h;
});
test("C5 A4V copy with arm + intake shows what it carries", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-team", scenario: "override" } });
  await h.click("#tab-robot");
  await h.ev(() => document.querySelector('#builder [data-k="ftype"][data-v="manip"]').click()); await sleep(300);
  await h.click("#tab-code");
  await h.setCode((await h.ev(() => window.RoverRobots.applyConfig("from vex import *\nbrain = Brain()\n", window.roverDebug.sim.cfg))) + "\nintake_motor.spin(FORWARD, 100, PERCENT)\nwait(1.5, SECONDS)\n");
  await h.ev(() => { const s = window.roverDebug.sim, r = s.robot; s.noOpponents = true; s.opponents.length = 0; const pin = s.floorPieces().find((c) => c.kind === "pin" && c.x > 600 && c.x < 3000 && c.y > 600 && c.y < 3000); r.h = 0; r.x = pin.x; r.y = pin.y - (s.hl + 50); document.getElementById("autoreset").checked = false; });
  await h.click("#runBtn"); await sleep(2500);
  const r = await h.robot(); assert(r.stored === 1, "intake didn't pick up the pin (" + r.stored + ")");
  const vis = await h.ev(() => { const s = window.roverDebug.sim; return window.roverDebug.v3d.pieceVisible(s.robot.stored[0].id); });
  assert(vis, "carried pin is invisible in 3D");
  return h;
});
test("C6 duplicate ports are flagged", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  await h.select('#builder [data-k="cport"]', "1"); await sleep(250);
  assert(await h.ev(() => !!document.querySelector("#builder select.portbad")), "duplicate port not highlighted");
  assert(await h.ev(() => !!document.querySelector("#checks li.error")), "no error for the duplicate port");
  return h;
});
test("C7 sensors: add, change type, remove", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-team" } });
  await h.click("#tab-robot");
  const n0 = (await h.cfg()).sensors.length;
  for (let i = 0; i < 3; i++) { await h.ev(() => document.querySelector('#builder [data-k="sadd"]').click()); await sleep(200); }
  let c = await h.cfg(); assert(c.sensors.length === n0 + 3, "add sensor failed");
  const ports = Object.entries(await h.ev(() => window.RoverRobots.devices(window.roverDebug.sim.cfg))).filter(([, v]) => v.length > 1);
  assert(!ports.length, "added sensors clash with motors: " + JSON.stringify(ports));
  await h.select('#builder [data-k="stype"][data-i="0"]', "limit"); await sleep(200);
  c = await h.cfg(); assert(typeof c.sensors[0].port === "string", "3-wire sensor kept a smart port");
  await h.ev(() => document.querySelector('#builder [data-k="sdel"][data-i="0"]').click()); await sleep(200);
  assert((await h.cfg()).sensors.length === n0 + 2, "remove sensor failed");
  return h;
});
test("C8 size limits and the 18-inch check", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  await h.ev(() => { const e = document.querySelector('#builder [data-k="width"]'); e.value = "30"; e.dispatchEvent(new Event("change", { bubbles: true })); }); await sleep(200);
  assert((await h.cfg()).width === 24, "width not clamped");
  assert(/18/.test(await h.ev(() => document.getElementById("checks").textContent)), "no size warning");
  return h;
});
test("C9 put config into my program, then undo", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-speedbot" } });
  await h.click("#tab-code"); await h.setCode("from vex import *\nbrain = Brain()\nprint('hi')\n");
  await h.click("#tab-robot"); await h.ev(() => document.getElementById("cfgInsert").click()); await sleep(250);
  const code = await h.ev(() => document.getElementById("code").value);
  assert(code.includes("Speedbot") && code.includes("print('hi')"), "config not inserted (or program lost)");
  assert(await h.ev(() => !document.getElementById("pane-code").hidden), "didn't switch to the Code tab");
  await h.ev(() => document.getElementById("undoBtn").click()); await sleep(150);
  assert(!(await h.ev(() => document.getElementById("code").value)).includes("Speedbot"), "undo didn't restore");
  return h;
});

// ------------------------------------------------------------------ D. code
test("D1 every lesson example runs without errors", async () => {
  const h = await open();
  const ids = await h.ev(() => window.RoverExamples.EXAMPLES.map((e) => e.id));
  const bad = [];
  for (const id of ids) {
    await h.select("#example", id); await sleep(300);
    await h.ev(() => (document.getElementById("console").textContent = ""));
    await h.click("#runBtn"); await sleep(id === "driver" || id === "events" || id === "competition" || id === "override" ? 3000 : 4500);
    const con = await h.console();
    if (/Error|error:|Traceback/.test(con)) bad.push(id + ": " + con.trim().split("\n").slice(-2).join(" "));
    await h.click("#stopBtn");
  }
  assert(!bad.length, bad.join(" | "));
  return h;
});
test("D2 syntax and runtime errors are explained and marked", async () => {
  const h = await open();
  await h.setCode("from vex import *\nbrain = Brain()\nif True\n    print('x')\n");
  await h.click("#runBtn"); await sleep(800);
  let con = await h.console();
  assert(/line 3/i.test(con), "syntax error doesn't name the line: " + con.slice(-200));
  assert(await h.ev(() => !!document.querySelector("#gutter .err, #gutter span.err, .gutter .err")), "error line not marked in the gutter");
  await h.setCode("from vex import *\nbrain = Brain()\nprint(nothing_here)\n");
  await h.click("#runBtn"); await sleep(800);
  con = await h.console();
  assert(/nothing_here/.test(con), "NameError not explained");
  return h;
});
test("D3 Stop ends a forever loop and the page stays responsive", async () => {
  const h = await open();
  await h.setCode("from vex import *\nbrain = Brain()\nx = 0\nwhile True:\n    x += 1\n");
  await h.click("#runBtn"); await sleep(1500);
  const t0 = Date.now(); await h.ev(() => 1); assert(Date.now() - t0 < 1000, "page froze");
  await h.click("#stopBtn"); await sleep(400);
  assert(!/running/i.test(await h.status()), "still running after Stop: " + await h.status());
  return h;
});
test("D4 brain.screen.print draws on the Brain screen", async () => {
  const h = await open();
  await h.setCode("from vex import *\nbrain = Brain()\nbrain.screen.print('Hello A4V')\n");
  await h.click("#runBtn"); await sleep(1000);
  const lit = await h.ev(() => { const c = document.getElementById("screen"), d = c.getContext("2d").getImageData(0, 0, 480, 60).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 300) n++; return n; });
  assert(lit > 50, "nothing drawn on the Brain screen");
  return h;
});

// ------------------------------------------------------------------ E. driving
test("E1 Start driving + arrow keys move the robot; Stop", async () => {
  const h = await open();
  await h.click("#quickDrive"); await sleep(500);
  const a = await h.robot(); await h.key("ArrowUp", 900); await sleep(200);
  const b = await h.robot(); assert(moved(a, b) > 200, "arrow up moved only " + moved(a, b));
  await h.key("ArrowLeft", 500); const c = await h.robot(); assert(Math.abs(c.h - b.h) > 10, "arrow left didn't turn");
  await h.click("#quickDrive"); await sleep(300);
  assert(/Start driving/.test(await h.text("#quickDrive")), "Stop driving didn't stop");
  return h;
});
test("E2 tank mode keys drive each side", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-drive"); await h.click("#mode-tank"); await h.click("#driveBtn"); await sleep(500);
  const a = await h.robot(); await h.key("KeyW", 700); const b = await h.robot();
  assert(Math.abs(b.h - a.h) > 10, "W (left side only) didn't turn the robot");
  return h;
});
test("E3 on-screen joystick drives (touch)", async () => {
  const h = await open({ viewport: [1180, 820], touch: true });
  await h.click("#quickDrive"); await sleep(600);
  const st = await h.p.$("#stickL"); const bb = await st.boundingBox();
  assert(bb && bb.y > 0 && bb.y + bb.height < 820, "joystick not on screen");
  const a = await h.robot();
  await h.p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await h.p.mouse.down(); await h.p.mouse.move(bb.x + bb.width / 2, bb.y + 4, { steps: 5 }); await sleep(900); await h.p.mouse.up();
  assert(moved(a, await h.robot()) > 150, "joystick didn't move the robot");
  return h;
});
test("E4 controller buttons and keys: lift and claw", async () => {
  const h = await open();
  await h.click("#quickDrive"); await sleep(500);
  await h.key("KeyE", 900); let r = await h.robot(); assert(r.arm > 30, "E didn't raise the lift (" + r.arm + ")");
  await h.key("KeyC", 1400); r = await h.robot(); assert(r.arm < 5, "C didn't lower the lift (" + r.arm + ")");
  await h.key("KeyZ", 700); r = await h.robot(); assert(r.claw < 0.2, "Z didn't open the claw");
  await h.key("KeyQ", 700); r = await h.robot(); assert(r.claw > 0.7, "Q didn't close the claw");
  return h;
});
test("E5 A4V grabs a pin and lifts it", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-team", scenario: "override" } });
  await h.click("#quickDrive"); await sleep(500);
  await h.ev(() => { const s = window.roverDebug.sim, r = s.robot; s.noOpponents = true; s.opponents.length = 0; const pin = s.floorPieces().find((c) => c.kind === "pin" && c.x > 600 && c.x < 3000 && c.y > 600 && c.y < 3000); r.h = 0; r.x = pin.x; r.y = pin.y - (s.hl + 50); });
  await h.key("KeyZ", 600); await h.key("KeyQ", 700);
  let r = await h.robot(); assert(r.held, "didn't grab the pin");
  await h.key("KeyE", 900); r = await h.robot(); assert(r.held && r.arm > 30, "pin dropped while lifting");
  return h;
});
test("E6 Drive tab reset puts the robot back", async () => {
  const h = await open();
  const a = await h.robot(); await h.click("#quickDrive"); await sleep(400); await h.key("ArrowUp", 700);
  await h.click("#tab-drive"); await h.click("#driveReset"); await sleep(300);
  assert(moved(a, await h.robot()) < 5, "reset didn't move the robot back");
  return h;
});

// ------------------------------------------------------------------ F. views
test("F1 3D, Chase cam, 2D map, Close-up, Reset camera, view options", async () => {
  const h = await open();
  for (const v of ["chase", "2d", "orbit"]) { await h.click("#view-" + v); assert(await h.ev((v) => document.getElementById("view-" + v).getAttribute("aria-pressed") === "true", v), v + " not selected"); }
  await h.click("#view-2d"); await sleep(300);
  const ink = await h.ev(() => { const c = document.getElementById("field"); const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 400) if (d[i + 3] > 0) n++; return n; });
  assert(ink > 100, "2D map is blank");
  await h.click("#view-orbit"); await h.click("#camClose"); await h.click("#camReset");
  for (const o of ["optTrail", "optBeam", "optFollow"]) await h.click("#" + o);
  return h;
});

// ------------------------------------------------------------------ G. fields
test("G1 every field loads and resets the robot", async () => {
  const h = await open();
  const keys = await h.ev(() => [...document.querySelectorAll("#scenario option")].map((o) => o.value));
  for (const k of keys) {
    await h.select("#scenario", k); await sleep(300);
    const d = await h.text("#scenarioDesc"); assert(d.length > 5, k + " has no description");
    assert(/ready/i.test(await h.status()), k + " status " + await h.status());
  }
  return h;
});

// ------------------------------------------------------------------ H. competition
test("H1 Override panel shows only on the Override field", async () => {
  const h = await open();
  assert(await h.ev(() => document.getElementById("compCard").hidden), "Override panel shown on the open field");
  await h.select("#scenario", "override"); await sleep(300);
  assert(await h.ev(() => !document.getElementById("compCard").hidden), "Override panel hidden on Override");
  return h;
});
test("H2 practice match: autonomous then driver control", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-override", scenario: "override" } });
  await h.select("#example", "override"); await sleep(300);
  await h.select("#aiLevel", "easy"); await h.click("#matchBtn"); await sleep(2000);
  assert(/auton/i.test(await h.ev(() => document.body.innerText)), "no autonomous phase shown");
  assert((await h.ev(() => window.roverDebug.sim.opponents.length)) >= 1, "no computer opponent");
  await h.click("#compStop"); await sleep(300);
  return h;
});
test("H3 Driver Skills runs with a countdown and no opponents", async () => {
  const h = await open({ store: { seenTeam: true, scenario: "override" } });
  await h.click("#dskillsBtn"); await sleep(1500);
  const t = await h.ev(() => document.getElementById("match").textContent);
  assert(/0:5\d|0:59|1:00/.test(t), "no 60 s countdown: " + t);
  assert((await h.ev(() => window.roverDebug.sim.opponents.length)) === 0, "opponents in a skills run");
  await h.click("#compStop");
  return h;
});
test("H4 scoring a pin on a goal adds points", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-team", scenario: "override" } });
  await h.click("#quickDrive"); await sleep(400);
  const s0 = await h.ev(() => window.roverDebug.sim.overrideScore().red.total);
  await h.ev(() => { const s = window.roverDebug.sim, r = s.robot; s.noOpponents = true; s.opponents.length = 0; const pin = s.floorPieces().find((c) => c.kind === "pin" && /red/.test(c.color)); r.held = pin; r.claw = 0.8; pin.held = true;
    const g = s.goals.find((g) => g.kind === "alliance" && g.id.startsWith("R")); r.h = 0; r.x = g.x; r.y = g.y - (s.hl + 60); r.arm = 40; });
  await h.key("KeyZ", 600); await sleep(300);
  const s1 = await h.ev(() => window.roverDebug.sim.overrideScore().red.total);
  assert(s1 > s0, `score didn't go up (${s0} -> ${s1})`);
  return h;
});

// ------------------------------------------------------------------ I. layout
test("I1 panel toggles, focus mode, Esc, controller overlay", async () => {
  const h = await open();
  await h.click("#panelLeft"); assert(await h.ev(() => document.querySelector("main.grid").classList.contains("hide-left")), "Code panel didn't hide");
  await h.click("#panelLeft"); assert(!(await h.ev(() => document.querySelector("main.grid").classList.contains("hide-left"))), "Code panel didn't come back");
  await h.click("#focusBtn"); assert(await h.ev(() => document.querySelector("main.grid").classList.contains("focus")), "focus didn't turn on");
  await h.click("#ctlToggle"); await h.click("#ctlToggle");
  await h.p.keyboard.press("Escape"); await sleep(200);
  assert(!(await h.ev(() => document.querySelector("main.grid").classList.contains("focus"))), "Esc didn't leave focus mode");
  return h;
});
test("I2 iPad portrait: no sideways scrolling, buttons reachable", async () => {
  const h = await open({ viewport: [820, 1180], touch: true });
  const sw = await h.ev(() => document.documentElement.scrollWidth);
  assert(sw <= 821, "page scrolls sideways (" + sw + "px)");
  await h.click("#quickDrive"); await sleep(500);
  assert(/Stop driving/.test(await h.text("#quickDrive")), "Start driving failed on iPad portrait");
  return h;
});
test("I3 phone-size screen still works", async () => {
  const h = await open({ viewport: [390, 844], touch: true });
  const sw = await h.ev(() => document.documentElement.scrollWidth);
  assert(sw <= 391, "page scrolls sideways (" + sw + "px)");
  return h;
});
test("I4 Fullscreen button doesn't break anything", async () => {
  const h = await open();
  await h.click("#fsBtn"); await sleep(400);
  return h;
});

// ------------------------------------------------------------------ J. misc
test("J1 wobble toggle is saved", async () => {
  const h = await open();
  const was = await h.ev(() => document.getElementById("realism").checked);
  await h.click("#realism");
  await h.p.reload({ waitUntil: "networkidle0" }); await sleep(500);
  assert((await h.ev(() => document.getElementById("realism").checked)) === !was, "wobble setting not kept");
  return h;
});
test("J2 devices panel shows live motor readings", async () => {
  const h = await open();
  await h.click("#quickDrive"); await sleep(300); await h.key("ArrowUp", 600);
  const t = await h.text("#readouts");
  assert(/[1-9]\d*°/.test(t), "motor positions don't change: " + t.slice(0, 120));
  return h;
});

// ------------------------------------------------------------------ K. edge cases
test("K1 typing in the editor or name box doesn't drive the robot", async () => {
  const h = await open();
  await h.click("#quickDrive"); await sleep(400);
  const a = await h.robot();
  await h.p.focus("#code"); await h.key("ArrowUp", 600); await h.p.keyboard.type("e e e");
  await h.click("#tab-robot"); await h.p.focus("#bName"); await h.p.keyboard.type("ecqz"); await h.key("ArrowUp", 400);
  const b = await h.robot();
  assert(moved(a, b) < 20 && b.arm < 3, `typing moved the robot (${Math.round(moved(a, b))} mm, arm ${b.arm.toFixed(1)})`);
  return h;
});
test("K2 pressing Run while driving updates the drive button", async () => {
  const h = await open();
  await h.click("#quickDrive"); await sleep(400);
  await h.setCode("from vex import *\nbrain = Brain()\nwait(3, SECONDS)\n"); await h.click("#runBtn"); await sleep(400);
  assert(/Start driving/.test(await h.text("#quickDrive")), "button still says " + await h.text("#quickDrive"));
  return h;
});
test("K3 switching fields during a match stops it cleanly", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-override", scenario: "override" } });
  await h.select("#example", "override"); await sleep(300);
  await h.click("#matchBtn"); await sleep(1200);
  await h.select("#scenario", "open"); await sleep(2500);
  const st = await h.ev(() => ({ match: document.getElementById("match").textContent, hidden: document.getElementById("match").hidden, status: document.getElementById("statusText").textContent, phase: window.roverDebug.sim.phase }));
  assert(!st.phase && (st.hidden || !/\d:\d\d/.test(st.match)), "match still going after switching fields: " + JSON.stringify(st));
  return h;
});
test("K4 robots saved by an older version still load", async () => {
  const old = { id: "robot-old1", name: "Old bot", color: "#e53935", width: 15, length: 15,
    drive: { type: "tank4", wheel: "4", wheelKind: "omni", driving: 36, driven: 36, motors: [{ role: "LF", port: 1, cart: "green" }, { role: "LB", port: 2, cart: "green" }, { role: "RF", port: 9, cart: "green" }, { role: "RB", port: 10, cart: "green" }] },
    front: { type: "claw", arm: { port: 8, cart: "red", driving: 12, driven: 60, length: 12 }, claw: { port: 3, cart: "green" } }, sensors: [] };
  const h = await open({ store: { seenTeam: true, robots: [old], activeRobot: "robot-old1" } });
  await h.click("#tab-robot");
  for (const t of ["intake", "manip", "claw"]) { await h.ev((t) => document.querySelector(`#builder [data-k="ftype"][data-v="${t}"]`).click(), t); await sleep(200); }
  await h.click("#quickDrive"); await sleep(300); await h.key("ArrowUp", 400);
  return h;
});
test("K5 importing a robot with missing parts doesn't crash", async () => {
  const h = await open();
  await h.click("#tab-robot");
  const bare = JSON.stringify({ robot: { name: "Bare", drive: { type: "tank2", motors: [{ role: "L", port: 1 }, { role: "R", port: 10 }] }, front: { type: "intake" }, sensors: [] } });
  await h.ev(() => document.getElementById("pasteBtn").click());
  await h.ev((d) => { document.getElementById("pasteText").value = d; document.getElementById("pasteAdd").click(); }, bare); await sleep(300);
  for (const t of ["claw", "manip"]) { await h.ev((t) => document.querySelector(`#builder [data-k="ftype"][data-v="${t}"]`).click(), t); await sleep(200); }
  await h.click("#quickDrive"); await sleep(300); await h.key("ArrowUp", 400);
  return h;
});
test("K6 Drive tab key list matches the robot", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-speedbot" } });
  await h.click("#tab-drive");
  const t = await h.text("#driveKeys");
  assert(/intake/i.test(t) && /↑|arrow/i.test(t), "key list doesn't describe the intake robot: " + t.slice(0, 160));
  return h;
});

// ------------------------------------------------------------------ N. the step-by-step robot builder
test("N1 New offers templates and each makes the right robot", async () => {
  const h = await open();
  await h.click("#tab-robot");
  for (const [tpl, check] of [["simple", (c) => c.drive.type === "tank2" && !c.sensors.length && c.front.type === "claw"], ["four", (c) => c.drive.type === "tank4" && c.drive.motors.length === 4],
                              ["dr4b", (c) => c.drive.layout === "ends" && c.front.arm.lift === "dr4b" && c.front.arm.port2]]) {
    await h.click("#robotNew");
    assert(await h.ev(() => !document.getElementById("newMenu").hidden), "New menu didn't open");
    await h.click(`#newMenu [data-tpl="${tpl}"]`); await sleep(250);
    const c = await h.cfg(); assert(check(c), tpl + " template made the wrong robot: " + JSON.stringify({ t: c.drive.type, s: c.sensors.length, f: c.front.type, l: c.front.arm.lift }));
    assert(await h.ev(() => document.querySelector('details[data-step="drive"]').open), "step 1 not open on a new robot");
    assert(await h.ev(() => document.getElementById("robotSel").selectedOptions[0].parentElement.label === "My robots"), "new robot not in My robots");
  }
  await h.click("#robotNew"); await h.p.keyboard.press("Escape"); await sleep(100);
  assert(await h.ev(() => document.getElementById("newMenu").hidden), "Escape didn't close the New menu");
  return h;
});
test("N2 lift style and 2-motor arm", async () => {
  const h = await open();
  await h.click("#tab-robot"); await h.click("#robotNew"); await h.click('#newMenu [data-tpl="simple"]');
  await h.ev(() => document.querySelector('[data-k="lift"][data-v="dr4b"]').click()); await sleep(250);
  assert((await h.cfg()).front.arm.lift === "dr4b", "DR4B not set");
  await h.ev(() => document.querySelector('[data-k="arm2"][data-v="1"]').click()); await sleep(250);
  const c = await h.cfg(); assert(c.front.arm.port2 > 0, "2nd arm motor got no port");
  const dupes = Object.entries(await h.ev(() => window.RoverRobots.devices(window.roverDebug.sim.cfg))).filter(([, v]) => v.length > 1);
  assert(!dupes.length, "2nd arm motor clashes: " + JSON.stringify(dupes));
  assert(/arm_motor = MotorGroup/.test(await h.ev(() => document.getElementById("cfgCode").textContent)), "config lacks the arm MotorGroup");
  await h.click("#quickDrive"); await sleep(300); await h.key("KeyE", 900);
  assert((await h.robot()).arm > 30, "DR4B didn't lift");
  await h.ev(() => document.querySelector('[data-k="lift"][data-v="single"]').click()); await sleep(200);
  assert(!(await h.cfg()).front.arm.lift, "single arm not set back");
  return h;
});
test("N3 drive cartridge applies to every drive motor", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-pusher" } });
  await h.click("#tab-robot");
  await h.select('#builder [data-k="dcartAll"]', "red"); await sleep(200);
  assert((await h.cfg()).drive.motors.every((m) => m.cart === "red"), "not every motor changed");
  return h;
});
test("N4 open steps stay open after an edit", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  await h.ev(() => { document.querySelector('details[data-step="wire"]').open = true; }); await sleep(100);
  await h.select('#builder [data-k="cport"]', "4"); await sleep(250);
  assert(await h.ev(() => document.querySelector('details[data-step="wire"]').open), "Plug it in closed after an edit");
  return h;
});
test("N5 drawing labels the ports and shows clashes in red", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-rover" } });
  await h.click("#tab-robot");
  let svg = await h.ev(() => document.querySelector(".rcard .diagram svg").outerHTML);
  for (const t of ["P1", "P10", "Arm P8", "Claw P3", "Distance P5"]) assert(svg.includes(t), "drawing lacks " + t);
  await h.select('#builder [data-k="cport"]', "1"); await sleep(250);
  svg = await h.ev(() => document.querySelector(".rcard .diagram svg").outerHTML);
  assert(/var\(--err\)/.test(svg), "clashing port not red in the drawing");
  assert(/Port 1 is used twice/.test(await h.ev(() => document.querySelector('details[data-step="wire"] .sum').textContent)), "Plug it in summary doesn't mention the clash");
  return h;
});
test("N6 the things-to-fix chip opens Test it; preset banner only on presets", async () => {
  const h = await open({ store: { seenTeam: true, activeRobot: "preset-team" } });
  await h.click("#tab-robot");
  assert(await h.ev(() => !!document.querySelector(".presetbar")), "no preset banner on a preset");
  await h.click('.chip[data-k="gotoTest"]'); await sleep(300);
  assert(await h.ev(() => document.querySelector('details[data-step="test"]').open), "chip didn't open Test it");
  await h.click("#robotNew"); await h.click('#newMenu [data-tpl="simple"]');
  assert(!(await h.ev(() => !!document.querySelector(".presetbar"))), "preset banner on my own robot");
  return h;
});

// ------------------------------------------------------------------ runner
(async () => {
  browser = await puppeteer.launch({ headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const results = [];
  for (const t of T) {
    if (ONLY.length && !ONLY.some((o) => t.name.startsWith(o))) continue;
    const t0 = Date.now(); let h, err = null;
    try { h = await t.fn(); } catch (e) { err = e.message; }
    if (h) { if (h.errs.length && !err) err = "page errors: " + h.errs.slice(0, 3).join(" | "); await h.ctx.close().catch(() => {}); }
    results.push({ name: t.name, ok: !err, err, s: ((Date.now() - t0) / 1000).toFixed(1) });
    console.log((err ? "FAIL " : "pass ") + t.name + (err ? "\n     -> " + err : ""));
  }
  const f = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - f}/${results.length} passed, ${f} failed`);
  await browser.close();
})();
