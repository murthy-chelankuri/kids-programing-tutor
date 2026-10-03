// Headless tests: run programs against the simulator and report what the robot did.
global.window = global; global.navigator = { userAgent: "node" };
const fs = require("fs"), vm = require("vm");
for (const f of ["skulpt.min.js", "skulpt-stdlib.js", "robots.js", "sim_core.js", "runtime.js", "examples.js"]) vm.runInThisContext(fs.readFileSync(f, "utf8"), { filename: f });

const RB = window.RoverRobots;
const { Sim } = window.RoverSim;
const { EXAMPLES } = window.RoverExamples;
const robotById = (id) => RB.PRESETS.find((p) => p.id === id);

function run({ code, scenario = "open", robot = robotById("preset-rover"), seconds = 20, setup, opts, ai = "off" }) {
  return new Promise((resolve) => {
    const sim = new Sim(robot); sim.aiLevel = ai; sim.load(scenario);
    let out = "", screen = [], errors = [], warns = [];
    const rt = new window.RoverRuntime.Runtime(sim, {
      out: (t, kind) => { out += t; if (kind === "error") errors.push(t.trim()); },
      status: (s) => { rt._status = s; },
      screenOp: (op, args) => { if (op === "print") screen.push(args[0]); },
      ctrlScreen: () => {}, rumble: () => {}, compPhase: (p) => { rt._phase = p; }, error: () => {},
    });
    if (setup) setup(sim, rt);
    const start = { x: sim.robot.x, y: sim.robot.y, h: sim.robot.h };
    rt.run(code, opts || {});
    let last = Date.now(); const t0 = last;
    const iv = setInterval(() => {
      const now = Date.now(); let dt = (now - last) / 1000; last = now;
      while (dt > 0) { const s = Math.min(dt, 0.004); sim.step(s); dt -= s; }
      rt.tick();
      sim.events.forEach((e) => { if (e.type === "warn") warns.push(e.data); if (e.type === "hint") warns.push("[hint] " + e.data); }); sim.events = [];
      if ((rt._status === "finished" && !rt.running) || now - t0 > seconds * 1000) {
        clearInterval(iv); rt.stop(true);
        const r = sim.robot;
        resolve({ status: rt._status, errors, warns, screen,
          moved: Math.round(Math.hypot(r.x - start.x, r.y - start.y)), dx: Math.round(r.x - start.x), dy: Math.round(r.y - start.y), h: +r.h.toFixed(1),
          arm: +r.arm.toFixed(1), held: r.held ? r.held.color : null, stored: r.stored.length,
          cubes: sim.cubes.length > 12 ? sim.cubes.length : sim.cubes.map((c) => [Math.round(c.x), Math.round(c.y)]), heading: +sim.heading().toFixed(1), score: sim.score(),
          ovr: sim.goals.length ? (({ red, blue, midfield }) => ({ red, blue, midfield }))(sim.overrideScore()) : null,
          stacks: sim.goals.filter((g) => g.stack.length).map((g) => g.id + ":" + g.stack.map((c) => c.kind === "pin" ? c.color : c.side + "cup").join("+")),
          toggles: sim.toggles.map((t) => t.quad + "=" + t.state).join(" "), opp: sim.opponents.map((o) => [Math.round(o.x), Math.round(o.y), o.parked]) });
      }
    }, 5);
  });
}
const ex = (id) => EXAMPLES.find((e) => e.id === id);
const show = (name, r, keys) => console.log(name.padEnd(22), JSON.stringify(Object.fromEntries(keys.map((k) => [k, r[k]]))));

(async () => {
  const want = process.argv.slice(2);
  const T = (n) => !want.length || want.includes(n);
  if (T("regress")) {
    for (const [id, secs] of [["hello", 7], ["square", 30], ["pickup", 30], ["wall", 15], ["pstop", 15], ["sorter", 15], ["smartsquare", 40], ["vacuum", 25], ["competition", 17]]) {
      const e = ex(id);
      const r = await run({ code: e.code, scenario: e.scenario, robot: robotById(e.robot), seconds: secs });
      show(id, r, ["status", "errors", "warns", "moved", "h", "heading", "held", "cubes", "score"]);
    }
  }
  if (T("speedbot")) {
    const bot = robotById("preset-speedbot");
    const code = RB.applyConfig("from vex import *\n\nbrain = Brain()\n", bot) + `
inertial_7.calibrate()
while inertial_7.is_calibrating():
    wait(50, MSEC)
drivetrain.set_drive_velocity(60, PERCENT)
drivetrain.drive_for(FORWARD, 1000, MM)
drivetrain.turn_to_heading(90, DEGREES)
brain.screen.print("done", drivetrain.heading())
`;
    const r = await run({ code, robot: bot, seconds: 20 });
    show("speedbot 1000mm+90°", r, ["status", "errors", "warns", "moved", "dy", "heading", "screen"]);
  }
  if (T("mecanum")) {
    const e = ex("mecanum");
    const r = await run({ code: e.code, robot: robotById(e.robot), seconds: 3.4 });
    show("mecanum fwd+right", r, ["errors", "warns", "dx", "dy", "h"]);
  }
  const rover = robotById("preset-rover");
  const roverCfg = RB.configCode(rover);
  if (T("miswired")) {
    const code = "from vex import *\nbrain = Brain()\n" + roverCfg.replace("right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)", "right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, False)") +
      "\ndrivetrain.drive_for(FORWARD, 600, MM)\n";
    const r = await run({ code, robot: rover, seconds: 6 });
    show("forgot reversed", r, ["status", "warns", "moved", "h"]);
  }
  if (T("wrongport")) {
    const code = "from vex import *\nbrain = Brain()\nleft = Motor(Ports.PORT2, GearSetting.RATIO_18_1, False)\nleft.spin_for(FORWARD, 360, DEGREES)\nbrain.screen.print('pos', left.position(DEGREES))\n";
    const r = await run({ code, robot: rover, seconds: 4 });
    show("wrong port", r, ["status", "warns", "moved", "screen"]);
  }
  if (T("wrongcart")) {
    const code = "from vex import *\nbrain = Brain()\n" + roverCfg.replaceAll("GearSetting.RATIO_18_1, False)\nright", "GearSetting.RATIO_36_1, False)\nright").replace("right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)", "right_motor = Motor(Ports.PORT10, GearSetting.RATIO_36_1, True)") +
      "\ndrivetrain.drive_for(FORWARD, 600, MM)\n";
    const r = await run({ code, robot: rover, seconds: 10 });
    show("wrong cartridge 600mm", r, ["status", "warns", "moved"]);
  }
  if (T("weakarm")) {
    const weak = RB.clone(rover); weak.front.arm.cart = "blue"; weak.front.arm.driving = 36; weak.front.arm.driven = 36; weak.front.arm.length = 18;
    console.log("check():", RB.check(weak).map((i) => i.level + ": " + i.text.slice(0, 60)));
    const code = "from vex import *\nbrain = Brain()\n" + RB.configCode(weak) + "\narm_motor.set_timeout(2, SECONDS)\narm_motor.spin_to_position(45 * ARM_RATIO, DEGREES)\nbrain.screen.print('arm stopped')\n";
    const r = await run({ code, robot: weak, seconds: 5 });
    show("weak arm", r, ["status", "warns", "arm", "screen"]);
  }
  if (T("intake")) {
    const bot = robotById("preset-speedbot");
    const code = "from vex import *\nbrain = Brain()\n" + RB.configCode(bot) + "\nintake_motor.spin(FORWARD, 100, PERCENT)\ndrivetrain.drive_for(FORWARD, 600, MM)\nwait(0.5, SECONDS)\nbrain.screen.print('color', optical_6.color())\n";
    const r = await run({ code, robot: bot, scenario: "pickup", seconds: 8 });
    show("intake pickup", r, ["status", "errors", "warns", "stored", "screen"]);
  }
  if (T("drivegen")) {
    for (const id of ["preset-rover", "preset-speedbot", "preset-mecanum", "preset-pusher"]) {
      const bot = robotById(id);
      const r = await run({ code: RB.driveProgram(bot, "arcade"), robot: bot, seconds: 2.5, setup: (sim, rt) => { rt.ctrl.axis[3] = 70; rt.ctrl.button.R1 = true; } });
      show("drive " + id.replace("preset-", ""), r, ["status", "errors", "warns", "moved", "arm", "stored"]);
    }
  }
  if (T("ovr-auto")) {
    const e = ex("override");
    const r = await run({ code: e.code, scenario: "override", robot: robotById(e.robot), seconds: 21, opts: { phases: [{ name: "auton", fn: "auton", secs: 15 }] } });
    show("override auton", r, ["status", "errors", "warns", "stacks", "ovr"]);
  }
  if (T("ovr-ai")) {
    const e = ex("override");
    const r = await run({ code: e.code, scenario: "override", robot: robotById(e.robot), ai: "hard", seconds: 50,
      opts: { phases: [{ name: "auton", fn: "auton", secs: 15 }, { name: "pause", secs: 1 }, { name: "driver", fn: "driver", secs: 30 }] } });
    show("override vs hard AI", r, ["status", "errors", "stacks", "toggles", "opp", "ovr"]);
  }
  if (T("ovr-skills")) {
    const bot = robotById("preset-override");
    const r = await run({ code: RB.driveProgram(bot, "arcade"), scenario: "override", robot: bot, seconds: 8, opts: { timeLimit: { phase: "driver", secs: 5 } },
      setup: (sim, rt) => { sim.noOpponents = true; rt.ctrl.axis[3] = 60; } });
    show("driver skills 5s", r, ["status", "errors", "moved", "ovr"]);
  }
  if (T("team")) {
    const bot = robotById("preset-team");
    console.log("team check():", RB.check(bot).map((i) => i.level + ": " + i.text.slice(0, 70)), RB.stats(bot));
    console.log(RB.configCode(bot));
    const r = await run({ code: RB.driveProgram(bot, "arcade"), robot: bot, seconds: 2.5, setup: (sim, rt) => { rt.ctrl.axis[3] = 70; rt.ctrl.button.R1 = true; } });
    show("team drive+lift", r, ["status", "errors", "warns", "moved", "arm"]);
    const bad = "from vex import *\nbrain = Brain()\n" + RB.configCode(bot).replace("arm_right = Motor(Ports.PORT12, GearSetting.RATIO_18_1, True)", "arm_right = Motor(Ports.PORT12, GearSetting.RATIO_18_1, False)") + "\narm_motor.spin_for(FORWARD, 300, DEGREES, wait=False)\nwait(2, SECONDS)\n";
    const r2 = await run({ code: bad, robot: bot, seconds: 4 });
    show("team arm fight", r2, ["status", "errors", "warns", "arm"]);
    // forget the gear train: all left motors forward, all right motors reversed
    const naive = "from vex import *\nbrain = Brain()\n" + RB.configCode(bot).replace(/(left_\w+ = Motor\(Ports\.PORT\d+, GearSetting\.RATIO_18_1, )True/g, "$1False").replace(/(right_\w+ = Motor\(Ports\.PORT\d+, GearSetting\.RATIO_18_1, )False/g, "$1True") + "\ndrivetrain.set_timeout(3, SECONDS)\ndrivetrain.drive_for(FORWARD, 500, MM)\n";
    const r4 = await run({ code: naive, robot: bot, seconds: 6 });
    show("team gear fight", r4, ["status", "errors", "warns", "moved"]);
    const good = "from vex import *\nbrain = Brain()\n" + RB.configCode(bot) + "\ndrivetrain.drive_for(FORWARD, 500, MM)\n";
    const r5 = await run({ code: good, robot: bot, seconds: 6 });
    show("team drive 500mm", r5, ["status", "errors", "warns", "moved", "dy"]);
    const e = ex("competition");
    const r3 = await run({ code: RB.competitionProgram ? RB.competitionProgram(bot) : e.code, robot: bot, seconds: 17 });
    show("team competition", r3, ["status", "errors", "warns", "moved", "arm"]);
  }
  process.exit(0);
})();
