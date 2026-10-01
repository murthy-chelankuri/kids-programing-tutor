// Headless test: run example programs against the simulator and report what Rover did.
global.window = global; global.navigator = { userAgent: "node" };
const fs = require("fs"), vm = require("vm");
for (const f of ["skulpt.min.js", "skulpt-stdlib.js", "sim_core.js", "runtime.js", "examples.js"]) vm.runInThisContext(fs.readFileSync(f, "utf8"), { filename: f });

const { Sim } = window.RoverSim;
const { EXAMPLES } = window.RoverExamples;

function runExample(id, seconds, setup) {
  return new Promise((resolve) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    const sim = new Sim(); sim.load(ex.scenario);
    let out = "", screen = [], errors = [];
    const rt = new window.RoverRuntime.Runtime(sim, {
      out: (t, kind) => { out += t; if (kind === "error") errors.push(t.trim()); },
      status: (s) => { rt._status = s; },
      screenOp: (op, args) => { if (op === "print") screen.push(args[0]); },
      ctrlScreen: () => {}, rumble: () => {}, compPhase: (p) => { rt._phase = p; }, error: () => {},
    });
    if (setup) setup(sim, rt);
    const start = { x: sim.robot.x, y: sim.robot.y, h: sim.robot.h };
    rt.run(ex.code);
    let last = Date.now(); const t0 = last;
    const iv = setInterval(() => {
      const now = Date.now(); let dt = (now - last) / 1000; last = now;
      while (dt > 0) { const s = Math.min(dt, 0.005); sim.step(s); dt -= s; }
      rt.tick();
      sim.events.forEach((e) => e.type === "hint" && (out += "[hint] " + e.data + "\n")); sim.events = [];
      if ((rt._status === "finished" && !rt.running) || now - t0 > seconds * 1000) {
        clearInterval(iv); rt.stop(true);
        const r = sim.robot;
        resolve({ id, status: rt._status, errors, screen, out: out.trim(),
          moved: Math.round(Math.hypot(r.x - start.x, r.y - start.y)), x: Math.round(r.x), y: Math.round(r.y), h: +r.h.toFixed(1),
          arm: +r.arm.toFixed(1), claw: +r.claw.toFixed(2), held: r.held ? r.held.color : null,
          cubes: sim.cubes.map((c) => [Math.round(c.x), Math.round(c.y)]), dist: Math.round(sim.distance()), heading: +sim.heading().toFixed(1), score: sim.score() });
      }
    }, 5);
  });
}

(async () => {
  const which = process.argv.slice(2);
  const plan = [["hello", 7], ["square", 30], ["pickup", 30], ["wall", 15], ["pstop", 15], ["sorter", 15], ["smartsquare", 40], ["vacuum", 25], ["competition", 17]];
  for (const [id, secs] of plan) {
    if (which.length && !which.includes(id)) continue;
    const r = await runExample(id, secs);
    console.log(JSON.stringify(r));
  }
  // driver control: push the left stick up for 1.5 s, then right stick right for 1 s
  if (!which.length || which.includes("driver")) {
    const r = await runExample("driver", 3.5, (sim, rt) => {
      rt.ctrl.axis[3] = 80;
      setTimeout(() => { rt.ctrl.axis[3] = 0; rt.ctrl.axis[1] = 60; }, 1500);
      setTimeout(() => { rt.ctrl.axis[1] = 0; rt.ctrl.button.R1 = true; }, 2500);
    });
    console.log(JSON.stringify(r));
  }
  process.exit(0);
})();
