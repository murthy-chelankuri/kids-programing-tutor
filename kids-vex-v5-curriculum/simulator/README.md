# 🤖 Rover Simulator

▶️ New here? Watch **[How the Rover Simulator Works](../videos/rover-simulator-tour.mp4)**
(4 minutes, with narration and [captions](../videos/rover-simulator-tour.srt)).

Design your own VEX V5 robot and practice the course's Python code
**without a real robot**. The Rover Simulator is a web page with:

- **A Robot tab** where you build your own robot, one step at a time.
  Press **New** and start from a simple robot, a 4-motor robot, or a gear
  drive with a DR4B lift (like the A4V robot). A drawing of your robot
  from above shows the port of every motor and sensor. Then follow the
  numbered steps:
  1. **Drive base:** 2-, 4- or 6-motor tank (with an optional gear
     train) or mecanum; wheel size and type; gears; motor speed
  2. **Arm and claw:** claw, intake rollers, or arm + intake; a single
     arm or a DR4B lift; one or two arm motors; arm gears and length
  3. **Sensors:** Distance, Optical, Inertial, Bumper, Limit, and where
     each one goes
  4. **Plug it in:** **you plug every device into a port yourself**
  5. **Size:** the 18" box
  6. **Test it:** top speed, pushing power, whether the arm can lift,
     motor watts (88 W limit), and anything that breaks the rules
  7. **Use it in your code:** the matching **VEXcode configuration code**
  8. **Save and share**

  Each step shows a ✓ or ⚠ so you can see what still needs fixing, and
  presets say clearly that changing them makes your own copy.
- **Real-robot rules.** Your code has to match your wiring, just like a
  real V5: a wrong port does nothing (with a warning), a missing
  `reversed=True` makes the robot spin, a wrong gear cartridge in code
  makes distances wrong, and an arm geared too weakly can't lift
- **Saved robots.** Robots are saved in your browser, and you can
  **export/import robot files** to keep them or share them
- **A 3D view** of your robot on the field (orbit, chase cam, or a 2D map)
- **Override (2026–27) competition practice:** a practice layout of this
  season's field with pins, cups, goals, toggles, and the midfield; an
  "Arm + intake" mechanism that picks up and stacks pieces; live red vs.
  blue scoring (simplified); **Practice match** (15 s autonomous + 1:45
  driver) against an Easy, Medium, or Hard computer opponent; and 60 s
  **Driver Skills** and **Auto Skills** runs. See the
  [Override practice guide](../override-practice.md)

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

## More room for the field

- **Focus field** (above the field) hides both side panels, makes the
  field as big as the screen, and floats the controller over the field
  (tap **Controller** to hide it). **Esc** exits.
- **Fullscreen** does the same and also fills the whole screen (on an
  iPad this depends on Safari).
- **Panels: Code / Brain** in the header hide just one side.
- **Start driving / Practice match / Stop** buttons sit right above the
  field, so you don't need the side panels while driving.

## Opening it

Open **[index.html](index.html)** in Safari or Chrome on a Mac or iPad
(it needs an internet connection the first time, to load the free
[Skulpt](https://skulpt.org) Python interpreter). Your code is saved in
that browser.

## Rover's wiring (the course robot, and the "Rover" preset)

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
- Presets to start from: **Rover** (the course robot), **Speedbot**
  (4 motors, geared fast, with an intake), **Mecanum explorer** (drives
  sideways), **Pusher** (6 traction wheels), and the **A4V robot**. The
  A4V robot is modeled on team A4V's real robot (with A4V license plates
  on its sides): on each
  side, 2 omni wheels (front and back) and 3 motors, connected by one
  row of 60-tooth gears (wheel gear, motor gear, motor gear, motor gear,
  wheel gear). Gears that touch turn opposite ways, so the front and back
  motors are set "backwards" compared with the middle one. Its lift is a
  **double reverse four-bar (DR4B)**: an arm motor on each tower
  (`arm_left` + `arm_right` in a `MotorGroup`) turns a small gear that
  drives a big 84T gear on the first stage. Two meshing red gears per side
  on the middle frame make the second stage turn the opposite way, so the
  carriage rises straight up, to about 3 feet. Under the carriage is a
  VEX V5 Claw: a motor on top turns two flat meshing gears, so the two
  rubber-banded fingers swing open and closed sideways like a pincer. Press **Close-up**
  to see it. Editing a preset makes
  your own copy.
- A 6-motor drive can use the **"2 wheels per side + gear train"**
  layout in the Robot tab. If the motor directions are wrong, the motors
  fight and the simulator explains why.
- An arm can use **two motors** (the "2nd motor" port in the Robot tab).
  The second motor sits on the other tower facing the other way, so its
  code needs `reversed=True`. If you forget, the two motors fight and
  the simulator tells you.
- Not supported: Vision, GPS, and Rotation sensors, and C++/PROS.

## For developers

`source/` holds the parts: `robots.js` (robot designs, checks, config
code), `robot_svg.js` (the robot drawing in the Robot tab), `sim_core.js` (field, physics, sensors), `view3d.js` (3D view),
`runtime.js` (the `vex` Python module and Skulpt glue), `examples.js`,
`ui.js`, and `page.html`. Run `python3 source/build.py` to rebuild
`index.html`, `node source/qa.js` to run the end-to-end checks in a
real browser (it needs Puppeteer; set `PUPPETEER=/path/to/puppeteer` if it
isn't installed next to it), and `node source/test_sim.js` (with `skulpt.min.js` and
`skulpt-stdlib.js` downloaded next to it) to run the lesson examples
headlessly.
