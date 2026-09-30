# Lesson 14: The Inertial Sensor & Precise Turns

## The Big Idea

In Lesson 10, Rover's turns weren't perfect. The drivetrain *calculated*
turns from wheel rotations, but wheels slip. The **Inertial Sensor**
fixes this by measuring which way the robot is **actually facing**, like
a built-in compass. With it, Rover can turn to an exact **heading** and
stay accurate over a whole autonomous routine.

## Analogy: Counting Steps vs. Using a Compass

Imagine walking with your eyes closed. You could try to turn around by
counting "4 steps of turning." But on a slippery floor your feet slide,
and you end up facing the wrong way. A **compass** doesn't care about
slipping. It tells you where you're *actually* facing.

Wheel encoders count steps. The Inertial Sensor is the compass.

## What the Inertial Sensor Measures

Inside is a **gyroscope** (measures turning) and an **accelerometer**
(measures speeding up and slowing down).

| Code | Gives you |
|------|-----------|
| `inertial_7.heading(DEGREES)` | Which way you face: **0 to 359.99** |
| `inertial_7.rotation(DEGREES)` | Total turning, keeps counting past 360 (or below 0) |
| `inertial_7.calibrate()` | Start calibrating (robot must be **still**!) |
| `inertial_7.is_calibrating()` | `True` while it's still calibrating |
| `inertial_7.set_heading(0, DEGREES)` | "Call this direction 0" |

## Heading: A Compass for Rover

```mermaid
flowchart TB
    N["⬆️ 0°<br/>the direction Rover<br/>faced at the start"]
    E["➡️ 90°"]
    S["⬇️ 180°"]
    W["⬅️ 270°"]
    N --> E --> S --> W --> N
```

- Turning **right** (clockwise) makes the heading go **up**.
- After 359.99° it wraps back to 0°.
- Heading 0 isn't "north". It's **whatever way Rover faced when it
  calibrated** (or when you last called `set_heading`).

### Heading vs. Rotation

| Rover turns right... | `heading()` | `rotation()` |
|----------------------|-------------|--------------|
| 90° | 90 | 90 |
| 360° | 0 | 360 |
| 450° | 90 | 450 |
| then 180° left | 270 | 270 |

## Calibrating: Hold Still! 🗿

When the Inertial Sensor starts up, it needs about **2 seconds** of
complete stillness to figure out what "not moving" feels like. If Rover
moves during calibration, the heading will slowly **drift** all match.

```mermaid
sequenceDiagram
    participant P as 📜 Program
    participant I as 🧭 Inertial Sensor
    P->>I: calibrate()
    Note over I: measuring... robot must be still
    P->>I: is_calibrating?
    I-->>P: yes
    P->>I: is_calibrating?
    I-->>P: no, ready! heading = 0
    P->>P: start driving
```

```python
inertial_7.calibrate()
while inertial_7.is_calibrating():
    wait(50, MSEC)
```

## Mount It Right

- Mount it **flat** and **firmly** on the chassis. Wobbling confuses it.
- Near the **center** of the robot is best.
- Keep it away from things that vibrate a lot (like flywheels).
- Configure it on **Smart Port 7**:

```python
inertial_7 = Inertial(Ports.PORT7)
```

## SmartDrive: A Drivetrain That Uses the Compass

VEXcode has a special drivetrain, **SmartDrive**, that uses the Inertial
Sensor for turns. You swap `DriveTrain` for `SmartDrive` and add the
sensor. Everything else stays the same!

```python
# Before (Lesson 9):
# drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)

# Now:
inertial_7 = Inertial(Ports.PORT7)
drivetrain = SmartDrive(left_motor, right_motor, inertial_7, 319.19, 295, 230, MM, 1)
```

```mermaid
flowchart LR
    subgraph OLD["DriveTrain (Lesson 9)"]
    A1["turn_for RIGHT 90"] --> A2["calculate wheel turns<br/>from track width"] --> A3["spin wheels that much"]
    A3 --> A4["🤞 hope it turned 90°"]
    end
    subgraph NEW["SmartDrive (now)"]
    B1["turn_for RIGHT 90"] --> B2["spin wheels"]
    B2 --> B3{"🧭 Inertial:<br/>turned 90° yet?"}
    B3 -->|"not yet"| B2
    B3 -->|"yes"| B4["✅ stop"]
    end
```

## New Command: `turn_to_heading`

With a SmartDrive, you can turn to face an **exact direction**:

```python
drivetrain.turn_to_heading(90, DEGREES)    # face right
drivetrain.turn_to_heading(0, DEGREES)     # face the starting direction
drivetrain.turn_to_heading(180, DEGREES)   # face backward
```

### `turn_for` vs. `turn_to_heading`

- `turn_for(RIGHT, 90, DEGREES)` = "turn 90° **more**" (relative).
- `turn_to_heading(90, DEGREES)` = "turn until you **face** 90°" (absolute).

It's just like `spin_for` vs. `spin_to_position` from Lesson 11!

Why is `turn_to_heading` so useful? **Errors don't pile up.** If one turn
was off by 2°, a `turn_for` series stays off by 2° forever (and adds
more). `turn_to_heading` always aims at the true direction, fixing
earlier mistakes.

## Program: The Perfect Square

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
inertial_7 = Inertial(Ports.PORT7)
drivetrain = SmartDrive(left_motor, right_motor, inertial_7, 319.19, 295, 230, MM, 1)
# --------------------------------------------

brain.screen.print("Calibrating... don't touch!")
inertial_7.calibrate()
while inertial_7.is_calibrating():
    wait(50, MSEC)
brain.screen.clear_screen()
brain.screen.set_cursor(1, 1)
brain.screen.print("Ready!")

drivetrain.set_drive_velocity(50, PERCENT)
drivetrain.set_turn_velocity(30, PERCENT)

for heading in [90, 180, 270, 0]:
    drivetrain.drive_for(FORWARD, 400, MM)
    drivetrain.turn_to_heading(heading, DEGREES)
```

```mermaid
flowchart LR
    S(["Start<br/>facing 0°"]) --> A["forward 400"] --> H1["face 90°"]
    H1 --> B["forward 400"] --> H2["face 180°"]
    H2 --> C["forward 400"] --> H3["face 270°"]
    H3 --> D["forward 400"] --> H4["face 0°"]
    H4 --> E(["Back at start,<br/>facing 0° ✅"])
```

Compare this to your Lesson 10 square. It should be much more accurate!

## A Live Compass Dashboard

```python
while True:
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Heading:", round(inertial_7.heading(DEGREES), 1))
    brain.screen.new_line()
    brain.screen.print("Rotation:", round(inertial_7.rotation(DEGREES), 1))
    wait(100, MSEC)
```

Pick up Rover and turn it slowly by hand. Watch both numbers.

## Motor Encoders: Measuring Distance

The Inertial Sensor measures turning. For **distance**, the drivetrain
uses the encoders **inside the Smart Motors** (Lesson 5). You can read
them yourself:

```python
left_motor.set_position(0, DEGREES)
drivetrain.drive_for(FORWARD, 319.19, MM)   # one wheel turn
brain.screen.print(left_motor.position(DEGREES))  # about 360!
```

One full wheel turn = 360° on the motor (with no extra gears) = 319.19 mm
with 4" wheels. That's how `drive_for` knows when it's gone far enough.

## Try It (during the lesson)

1. Mount the Inertial Sensor and switch to `SmartDrive`.
2. Run the compass dashboard and turn Rover by hand to 90°, 180°, 270°.
3. Run the Perfect Square. Mark the start with tape. How close does it get?
4. **Experiment:** start calibrating, then bump Rover during calibration.
   Run the dashboard with Rover sitting still. Does the heading drift?

## 🏠 Homework

1. Program a **pentagon** using `turn_to_heading`. (Hint: a pentagon turns
   72° at each corner, so the headings are 72, 144, 216, 288, 0.)
2. Program a "star" pattern: drive out 300 mm and back to the center, in
   4 directions (0°, 90°, 180°, 270°).
3. Rover faces heading 350°. You call `turn_to_heading(10, DEGREES)`. How
   far should it turn, and in which direction? (Think about the compass!)
4. Why must Rover be completely still while calibrating?
5. Explain why `turn_to_heading` stops errors from piling up, but
   `turn_for` doesn't.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```python
   for heading in [72, 144, 216, 288, 0]:
       drivetrain.drive_for(FORWARD, 300, MM)
       drivetrain.turn_to_heading(heading, DEGREES)
   ```
2. ```python
   for heading in [0, 90, 180, 270]:
       drivetrain.turn_to_heading(heading, DEGREES)
       drivetrain.drive_for(FORWARD, 300, MM)
       drivetrain.drive_for(REVERSE, 300, MM)
   ```
3. Just **20° to the right** (350 → 359 → 0 → 10). SmartDrive takes the
   shortest way around, not 340° to the left.
4. Calibrating measures what "not turning" feels like. If the robot moves,
   the sensor learns the wrong "zero," and the heading slowly drifts.
5. `turn_to_heading` always aims at the true direction measured by the
   sensor, so a small error in one turn gets corrected by the next.
   `turn_for` turns relative to wherever you ended up, so each error adds
   to the last.

</details>
