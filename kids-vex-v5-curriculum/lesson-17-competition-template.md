# Lesson 17: The Competition Template & Autonomous Strategy

## The Big Idea

At a competition, **you don't start your program when you want to**.
The field's control system does. It tells every robot: "Autonomous
starts... now!" then "Stop!" then "Driver control... now!"

To work with it, your program uses the **competition template**: you put
your autonomous code in one function and your driver control code in
another, and the field decides when each one runs.

## Analogy: A Referee's Whistle

In a soccer game you don't just start playing whenever you feel like it.
The referee blows the whistle to start, blows it for halftime, and blows
it again for the second half. The **field controller** is the referee,
and your two functions are "first half" and "second half."

## How the Field Controls Your Robot

At events, your **controller** plugs into the field's control system
with a cable. The field then sends signals through your controller to
your robot:

```mermaid
sequenceDiagram
    participant F as 🏟️ Field Control
    participant C as 🎮 Your Controller
    participant R as 🤖 Your Robot
    Note over R: program running, waiting (disabled)
    F->>C: Autonomous start!
    C->>R: run autonomous()
    Note over R: 15 seconds, on its own
    F->>C: Disable
    C->>R: stop everything
    F->>C: Driver control start!
    C->>R: run driver_control()
    Note over R: 1 minute 45 seconds
    F->>C: Disable
    C->>R: stop everything. Match over!
```

## Robot States During a Match

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Disabled: program started
    Disabled --> Autonomous: field says go
    Autonomous --> Disabled: 15 seconds up
    Disabled --> DriverControl: field says go
    DriverControl --> Disabled: match over
    Disabled --> [*]
```

While **disabled**, the robot can't move its motors, even if your code
tells them to. That's for safety.

## The Competition Template

VEXcode has a ready-made template: **File → Open Examples →** look for
the **Competition Template**. Here's the structure, filled in for Rover:

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
inertial_7 = Inertial(Ports.PORT7)
drivetrain = SmartDrive(left_motor, right_motor, inertial_7, 319.19, 295, 230, MM, 1)
arm_motor = Motor(Ports.PORT8, GearSetting.RATIO_18_1, False)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
controller_1 = Controller(PRIMARY)
# --------------------------------------------

ARM_RATIO = 7


def arm_to(arm_degrees):
    arm_motor.spin_to_position(arm_degrees * ARM_RATIO, DEGREES)


def deadband(value, limit=5):
    if abs(value) < limit:
        return 0
    return value


def pre_autonomous():
    """Runs once when the program starts. Setup goes here."""
    brain.screen.print("Calibrating...")
    inertial_7.calibrate()
    while inertial_7.is_calibrating():
        wait(50, MSEC)
    arm_motor.set_stopping(HOLD)
    arm_motor.set_position(0, DEGREES)
    claw_motor.set_stopping(HOLD)
    claw_motor.set_timeout(1, SECONDS)
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Rover ready!")


def autonomous():
    """Runs when the field starts the autonomous period."""
    drivetrain.set_drive_velocity(50, PERCENT)
    drivetrain.drive_for(FORWARD, 600, MM)
    claw_motor.spin_for(FORWARD, 90, DEGREES)
    arm_to(45)
    drivetrain.turn_to_heading(180, DEGREES)
    drivetrain.drive_for(FORWARD, 600, MM)
    arm_to(0)
    claw_motor.spin_for(REVERSE, 90, DEGREES)


def driver_control():
    """Runs when the field starts driver control."""
    while True:
        forward = deadband(controller_1.axis3.position())
        turn = deadband(controller_1.axis1.position())
        left_motor.spin(FORWARD, forward + turn, PERCENT)
        right_motor.spin(FORWARD, forward - turn, PERCENT)

        if controller_1.buttonR1.pressing():
            arm_motor.spin(FORWARD, 50, PERCENT)
        elif controller_1.buttonR2.pressing():
            arm_motor.spin(REVERSE, 50, PERCENT)
        else:
            arm_motor.stop()

        if controller_1.buttonL1.pressing():
            claw_motor.spin(FORWARD, 50, PERCENT)
        elif controller_1.buttonL2.pressing():
            claw_motor.spin(REVERSE, 50, PERCENT)
        else:
            claw_motor.stop()

        wait(20, MSEC)


# Tell VEX which function is which
competition = Competition(driver_control, autonomous)

pre_autonomous()
```

## How the Pieces Fit

```mermaid
flowchart TD
    START["▶️ Program starts"] --> CFG["⚙️ Configuration<br/>(motors, sensors)"]
    CFG --> COMP["Competition(driver_control, autonomous)<br/>📋 registers both functions"]
    COMP --> PRE["pre_autonomous()<br/>🧭 calibrate, set up"]
    PRE --> WAIT["⏳ Wait for the field..."]
    WAIT -->|"field: autonomous"| AUTO["🧠 autonomous()"]
    WAIT -->|"field: driver"| DRV["🎮 driver_control()"]
```

Key points:

- `Competition(driver_control, autonomous)` — **driver function first**,
  then autonomous. The order matters!
- Pass the function names **without parentheses** (like events in Lesson 15).
- Define the functions **above** the `Competition(...)` line.
- `pre_autonomous()` runs right away, while the robot waits. Put
  calibration here, since the robot is sitting still before the match.

## Testing Without a Field: The Timed Run

You don't need a real field to test! When you start a competition
program from the V5 Controller or Brain, look for a **Timed Run** option
on the program's run screen. It pretends to be a field: autonomous
first, then driver control. (Menus change a little with firmware
updates. If you can't find it, ask your coach or check the VEX Knowledge
Base at https://kb.vex.com.)

> 💡 Many clubs also have a small **competition switch**, a box that
> plugs into the controller and acts just like field control, with
> switches for "autonomous/driver" and "enable/disable."

## Autonomous Strategy 🧠

In 15 seconds, a robot can't do everything. Good teams think carefully:

```mermaid
flowchart TD
    Q1["What earns the most points<br/>in 15 seconds?"] --> Q2["What can our robot do<br/>RELIABLY, every time?"]
    Q2 --> Q3["What will our alliance<br/>partner's robot do?<br/>(don't crash into each other!)"]
    Q3 --> PLAN["📝 Plan a path on paper"]
    PLAN --> CODE["💻 Code it"]
    CODE --> TEST["🔁 Test 10+ times"]
    TEST -->|"fails sometimes"| FIX["🔧 Simplify or tune"]
    FIX --> TEST
    TEST -->|"works 9/10 or better"| DONE["✅ Competition ready"]
```

### The Golden Rules of Autonomous

1. **Reliable beats fancy.** A simple routine that works 10 out of 10
   times beats an amazing one that works 5 out of 10.
2. **Start the same way every time.** Use a mark on the field tiles, or
   build an alignment guide, so the robot always starts in the exact same
   spot.
3. **Use `turn_to_heading`** so errors don't add up (Lesson 14).
4. **Use sensors to line up.** Drive until the distance sensor sees a wall,
   instead of a fixed distance (Lesson 13).
5. **Have more than one routine.** You might start on either side of the
   field, or need to avoid your partner's path.
6. **Start with a full battery.**

### Choosing Between Routines

Make the autonomous function pick a routine based on a variable you set
before the match, by tapping the Brain's screen:

```python
auton_choice = "left"

def choose_auton():
    global auton_choice
    x = brain.screen.x_position()
    if x < 240:
        auton_choice = "left"
    else:
        auton_choice = "right"
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Autonomous:", auton_choice)

brain.screen.pressed(choose_auton)


def autonomous():
    if auton_choice == "left":
        left_side_routine()
    else:
        right_side_routine()
```

Tap the left half of the screen for the left routine, the right half for
the right. (You'd define `left_side_routine()` and `right_side_routine()`
as functions with each path.)

## Try It (during the lesson)

1. Put your Rover code into the competition template.
2. Run it using the controller's timed run. Does autonomous stop after 15
   seconds? Does driver control start after?
3. Run your autonomous 10 times from the same starting spot. How many
   times did it work perfectly? Record it in your notebook.

## 🏠 Homework

1. Add a **second** autonomous routine and the screen-tap chooser. Test
   both.
2. Make your autonomous **more reliable**: run it 10 times, find what goes
   wrong most, and fix it. Record the before/after success rate.
3. Why does `pre_autonomous()` calibrate the inertial sensor, instead of
   the `autonomous()` function?
4. What's wrong with this line? `competition = Competition(autonomous(), driver_control())`
5. Plan an autonomous routine for this season's game on paper: draw the
   field, the path, and write what happens at each step.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Write `left_side_routine()` and `right_side_routine()` as separate
   functions, then use the `auton_choice` example.
2. Common fixes: slower speeds, `turn_to_heading` instead of `turn_for`,
   using a sensor to line up, a better starting alignment.
3. Calibration takes about 2 seconds and the robot must be still. Before
   the match, the robot is sitting still anyway, so it's the perfect time.
   Calibrating during autonomous would waste 2 of your 15 seconds!
4. Two mistakes: the functions have parentheses (that *calls* them right
   away instead of handing them over), and the order is wrong. It should
   be `Competition(driver_control, autonomous)`.
5. Include distances and headings on your drawing. Plan a simple version
   first, then an "if we have time" bonus version.

</details>
