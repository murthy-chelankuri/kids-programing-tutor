# Lesson 10: Driving with Code

## The Big Idea

With the drivetrain configured, a single line of code can make Rover
drive a set distance or turn a set angle. String those lines together
and Rover follows a **path** all by itself. This is **autonomous**
driving, and it's exactly what robots do in the first part of a VEX
match.

🎬 **Watch it move:**

![Animation: Python code is typed in VEXcode, then Rover drives a square on the field, leaving an orange trail](videos/animations/code.gif)

## Analogy: Giving Directions to a Friend

"Walk 10 steps forward. Turn right. Walk 5 steps. Turn left." Your
friend follows the steps in order, without you having to steer them.
Your program is the list of directions, and Rover is the friend who
follows them *exactly*, even if you made a mistake!

## Drive and Turn Commands

| Code | What Rover does |
|------|-----------------|
| `drivetrain.drive_for(FORWARD, 300, MM)` | Drives forward 300 mm, then stops |
| `drivetrain.drive_for(REVERSE, 6, INCHES)` | Drives backward 6 inches |
| `drivetrain.turn_for(RIGHT, 90, DEGREES)` | Turns right 90° in place |
| `drivetrain.turn_for(LEFT, 45, DEGREES)` | Turns left 45° |
| `drivetrain.set_drive_velocity(50, PERCENT)` | Sets driving speed |
| `drivetrain.set_turn_velocity(30, PERCENT)` | Sets turning speed |
| `drivetrain.drive(FORWARD)` | Starts driving and **keeps going** |
| `drivetrain.stop()` | Stops |

## Your First Autonomous Program

Always start with the configuration block from Lesson 9:

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)
# --------------------------------------------

drivetrain.set_drive_velocity(50, PERCENT)
drivetrain.set_turn_velocity(30, PERCENT)

drivetrain.drive_for(FORWARD, 500, MM)
drivetrain.turn_for(RIGHT, 90, DEGREES)
drivetrain.drive_for(FORWARD, 300, MM)

brain.screen.print("I made it!")
```

🦺 **Safety check before running:**

1. First run it with Rover **on a box** (wheels in the air). Watch that
   both wheels spin the **same way** when driving forward.
2. Then put Rover on the floor with plenty of space, and run it again.

## Commands Run in Order (and Wait)

```mermaid
sequenceDiagram
    participant P as 📜 Program
    participant D as 🚗 Drivetrain
    P->>D: drive_for FORWARD 500 mm
    Note over D: drives... (program waits)
    D-->>P: done!
    P->>D: turn_for RIGHT 90 degrees
    Note over D: turns... (program waits)
    D-->>P: done!
    P->>D: drive_for FORWARD 300 mm
    D-->>P: done!
    P->>P: print "I made it!"
```

`drive_for` and `turn_for` **wait** until the move is finished before
the next line runs. That's what makes a list of steps work.

## Drive a Square

A square is 4 × (drive forward, turn 90°). That's a perfect job for a
loop:

```python
for side in range(4):
    drivetrain.drive_for(FORWARD, 400, MM)
    drivetrain.turn_for(RIGHT, 90, DEGREES)
```

```mermaid
flowchart LR
    S(["Start"]) --> F1["⬆️ forward 400"] --> T1["↻ right 90"]
    T1 --> F2["➡️ forward 400"] --> T2["↻ right 90"]
    T2 --> F3["⬇️ forward 400"] --> T3["↻ right 90"]
    T3 --> F4["⬅️ forward 400"] --> T4["↻ right 90"]
    T4 --> E(["Back where it started!"])
```

## Why Isn't My Square Perfect? 🤔

Try it and you'll probably notice Rover doesn't end *exactly* where it
started. Real robots aren't perfect:

| Cause | What happens |
|-------|--------------|
| Wheels slip, especially when starting fast | Drives a little less than asked |
| Track width measured slightly wrong | Turns are too big or too small |
| Uneven floor or carpet | Drifts to one side |
| Low battery | Motors weaker, less consistent |
| Friction in the build | One side slower than the other |

Ways to improve:

1. **Slow down.** Lower velocity means less slipping. Try 30–50%.
2. **Tune the track width.** If 90° turns go too far, *decrease* the
   track width number a little. If they don't go far enough, *increase*
   it. Test until four turns bring Rover back to facing the same way.
3. **Add an Inertial Sensor** (Lesson 14) for much more accurate turns.

This process of testing and adjusting is called **tuning**, and every
competition team does a lot of it!

## Don't Wait: `wait=False`

Sometimes you want the next line to run *immediately*, while the robot is
still moving. Add `wait=False`:

```python
drivetrain.drive_for(FORWARD, 600, MM, wait=False)
brain.screen.print("I'm driving and printing at the same time!")
```

## Driving Until Something Happens

`drive()` starts driving and **doesn't stop** until you tell it:

```python
drivetrain.drive(FORWARD)
wait(2, SECONDS)
drivetrain.stop()
```

This drives for 2 seconds. Later, instead of a timer, you'll stop when a
**sensor** notices something (Lesson 13).

## Functions for Your Moves

Remember functions from Python? Group moves into your own commands:

```python
def drive_square(size):
    for side in range(4):
        drivetrain.drive_for(FORWARD, size, MM)
        drivetrain.turn_for(RIGHT, 90, DEGREES)

def victory_spin():
    drivetrain.turn_for(RIGHT, 360, DEGREES)

drive_square(300)
drive_square(500)
victory_spin()
```

## Try It (during the lesson)

1. Run the first autonomous program (on a box first!).
2. Drive a square. Mark the start with tape. How far off is the finish?
3. Tune the track width number until your square is as close as you can
   get. Write the final number in your notebook.

## 🏠 Homework

1. Program Rover to drive a **triangle** (hint: an equilateral triangle
   turns 120° at each corner).
2. Program Rover to drive the letter **L**: forward 600 mm, turn right,
   forward 300 mm.
3. **Obstacle course:** set up three objects (cups or books) on the floor.
   Measure and program a path that drives around all of them and comes
   back. Write the plan in your notebook first!
4. What's the difference between `drive_for()` and `drive()`?
5. Your robot turns 100° when you ask for 90°. Should you make the track
   width number bigger or smaller?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```python
   for side in range(3):
       drivetrain.drive_for(FORWARD, 400, MM)
       drivetrain.turn_for(RIGHT, 120, DEGREES)
   ```
2. ```python
   drivetrain.drive_for(FORWARD, 600, MM)
   drivetrain.turn_for(RIGHT, 90, DEGREES)
   drivetrain.drive_for(FORWARD, 300, MM)
   ```
3. Measure distances with a tape measure first, and sketch the path with
   numbers on it. Expect to tune it several times!
4. `drive_for()` drives a set distance, stops, and waits until it's done.
   `drive()` starts driving and keeps going until you call `stop()`.
5. **Smaller.** VEXcode thinks the robot is wider than it is, so it turns
   more than needed. A smaller track width means less turning.

</details>
