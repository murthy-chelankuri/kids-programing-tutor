# 🤖 Rover Simulator

Practice the course's Python code **without a real robot**. The Rover
Simulator is a web page with:

- **A code editor** that runs VEXcode V5-style Python, with the same
  commands as the lessons (`drivetrain.drive_for(...)`, `turn_for`,
  `arm_motor.spin_to_position(...)`, `distance_5.object_distance(MM)`,
  `controller_1.axis3.position()`, `Competition(...)`, and more)
- **A top-down VEX field** with walls, cubes, colored zones, and the
  **Rover Rescue** capstone game (with live scoring and a 15-second
  autonomous + 1:45 driver-control match timer)
- **An on-screen V5 Controller** you can drive with touch (iPad), the
  mouse, the keyboard, or a Bluetooth game controller
- **A V5 Brain screen** that shows `brain.screen.print(...)` and drawings,
  and a **Devices** panel with live motor and sensor readings
- **Examples from Lessons 9–17**, each with its matching field

## Opening it

Open **[index.html](index.html)** in Safari or Chrome on a Mac or iPad
(it needs an internet connection the first time, to load the free
[Skulpt](https://skulpt.org) Python interpreter). Your code is saved in
that browser.

## Rover's wiring (same as the course)

| Port | Device | Port | Device |
|------|--------|------|--------|
| 1 | Left drive motor | 10 | Right drive motor (mounted mirrored: set it reversed) |
| 8 | Arm motor (12T driving 84T, 7:1) | 3 | Claw motor (FORWARD closes) |
| 5 | Distance Sensor (front) | 6 | Optical Sensor (in the claw) |
| 7 | Inertial Sensor | 3-wire A | Bumper Switch (front) |

## Good to know

- The physics are **simplified**. A real robot will behave a little
  differently, and that's part of robotics!
- **Real-world wobble** (on by default) makes Rover drive slightly
  crooked, like a real robot. That's why the `DriveTrain` square in
  Lesson 10 isn't perfect, and the `SmartDrive` + Inertial square in
  Lesson 14 is much better. Turn it off for a perfect robot.
- Not supported: Vision, GPS, and Rotation sensors, and C++/PROS.

## For developers

`source/` holds the parts: `sim_core.js` (field, physics, sensors),
`runtime.js` (the `vex` Python module and Skulpt glue), `examples.js`,
`ui.js`, and `page.html`. Run `python3 source/build.py` to rebuild
`index.html`, and `node source/test_sim.js` (with `skulpt.min.js` and
`skulpt-stdlib.js` downloaded next to it) to run the lesson examples
headlessly.
