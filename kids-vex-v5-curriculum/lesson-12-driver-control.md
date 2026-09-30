# Lesson 12: Driver Control

## The Big Idea

In **driver control**, a person drives the robot with the **V5
Controller**. Your program reads the joysticks and buttons **over and
over, many times a second**, and turns them into motor commands. This is
the Sense → Think → Act loop from Lesson 1, where the "sensor" is the
driver's hands!

🎬 **Watch it move:**

![Animation: the controller's joysticks move and Rover drives around the field to match, while a loop counter counts up](videos/animations/driver.gif)

## Analogy: A Puppet on Strings

A puppeteer's hand moves, and the puppet moves with it. Instantly,
continuously. Your program is the strings: every 20 milliseconds it
checks where the driver's thumbs are, and moves the motors to match.

## The Driver Control Loop

```mermaid
flowchart LR
    R["🎮 READ<br/>joysticks and buttons"] --> C["🧠 CALCULATE<br/>motor speeds"]
    C --> S["⚙️ SET<br/>motor speeds"]
    S --> W["⏱️ wait 20 ms"]
    W --> R
```

In code, that's a `while True:` loop, one that runs forever (until you
stop the program).

## Reading the Controller

Add the controller to your configuration block (if it's not there yet):

```python
controller_1 = Controller(PRIMARY)
```

| Code | Gives you |
|------|-----------|
| `controller_1.axis3.position()` | Left stick up/down: −100 to 100 |
| `controller_1.axis4.position()` | Left stick left/right |
| `controller_1.axis2.position()` | Right stick up/down |
| `controller_1.axis1.position()` | Right stick left/right |
| `controller_1.buttonR1.pressing()` | `True` while R1 is held down |
| `controller_1.buttonA.pressing()` | `True` while A is held down |

## Style 1: Tank Drive

Each stick controls one side of the robot, like the tracks of a tank:

```mermaid
flowchart LR
    LS["🕹️ Left stick up/down<br/>(axis 3)"] --> LM["⚙️ Left motor"]
    RS["🕹️ Right stick up/down<br/>(axis 2)"] --> RM["⚙️ Right motor"]
```

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
controller_1 = Controller(PRIMARY)
# --------------------------------------------

while True:
    left_speed = controller_1.axis3.position()
    right_speed = controller_1.axis2.position()

    left_motor.spin(FORWARD, left_speed, PERCENT)
    right_motor.spin(FORWARD, right_speed, PERCENT)

    wait(20, MSEC)
```

Both sticks up = forward. Left up, right down = spin right.

## Style 2: Arcade Drive

One stick does **forward/back**, the other does **turning**, like a video
game:

```mermaid
flowchart LR
    F["🕹️ Left stick up/down<br/>(axis 3) = forward"] --> MIX["🧮 Mix them"]
    T["🕹️ Right stick left/right<br/>(axis 1) = turn"] --> MIX
    MIX -->|"forward + turn"| LM["⚙️ Left motor"]
    MIX -->|"forward - turn"| RM["⚙️ Right motor"]
```

```python
while True:
    forward = controller_1.axis3.position()
    turn = controller_1.axis1.position()

    left_motor.spin(FORWARD, forward + turn, PERCENT)
    right_motor.spin(FORWARD, forward - turn, PERCENT)

    wait(20, MSEC)
```

Why does the math work? Try some numbers:

| Left stick (forward) | Right stick (turn) | Left motor | Right motor | Robot does |
|---------------------|-------------------|------------|-------------|------------|
| 100 | 0 | 100 | 100 | ⬆️ Straight forward |
| 0 | 100 | 100 | −100 | ↻ Spins right |
| 100 | 50 | 150 → 100 (max) | 50 | ↪️ Curves right |
| −50 | 0 | −50 | −50 | ⬇️ Backs up slowly |

**Which is better?** Try both! Many drivers find arcade easier at
first, and tank gives more precise control once you practice. Pick what
you like.

## Fixing Drift: The Deadband

Joysticks rarely sit at *exactly* 0 when you let go. They might read 3
or −2, which makes Rover creep slowly. The fix: ignore tiny values.
This is called a **deadband**.

```python
def deadband(value, limit=5):
    if abs(value) < limit:
        return 0
    return value

while True:
    forward = deadband(controller_1.axis3.position())
    turn = deadband(controller_1.axis1.position())
    left_motor.spin(FORWARD, forward + turn, PERCENT)
    right_motor.spin(FORWARD, forward - turn, PERCENT)
    wait(20, MSEC)
```

## Buttons for the Arm and Claw

Use `if` / `elif` / `else` to check buttons every loop:

```mermaid
flowchart TD
    Q1{"R1 held?"} -->|Yes| UP["arm spins up"]
    Q1 -->|No| Q2{"R2 held?"}
    Q2 -->|Yes| DOWN["arm spins down"]
    Q2 -->|No| STOP["arm stops<br/>(HOLD keeps it up)"]
```

## Full Driver Control Program

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
arm_motor = Motor(Ports.PORT8, GearSetting.RATIO_18_1, False)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
controller_1 = Controller(PRIMARY)
# --------------------------------------------

def deadband(value, limit=5):
    if abs(value) < limit:
        return 0
    return value

arm_motor.set_stopping(HOLD)
claw_motor.set_stopping(HOLD)
arm_motor.set_velocity(50, PERCENT)
claw_motor.set_velocity(50, PERCENT)

while True:
    # --- Drive (arcade) ---
    forward = deadband(controller_1.axis3.position())
    turn = deadband(controller_1.axis1.position())
    left_motor.spin(FORWARD, forward + turn, PERCENT)
    right_motor.spin(FORWARD, forward - turn, PERCENT)

    # --- Arm: R1 up, R2 down ---
    if controller_1.buttonR1.pressing():
        arm_motor.spin(FORWARD)
    elif controller_1.buttonR2.pressing():
        arm_motor.spin(REVERSE)
    else:
        arm_motor.stop()

    # --- Claw: L1 close, L2 open ---
    if controller_1.buttonL1.pressing():
        claw_motor.spin(FORWARD)
    elif controller_1.buttonL2.pressing():
        claw_motor.spin(REVERSE)
    else:
        claw_motor.stop()

    wait(20, MSEC)
```

Why `wait(20, MSEC)`? It gives the Brain a tiny break each loop (so other
things can run) while still checking the controller **50 times per
second**, much faster than a human can notice.

## Slow Mode for Precise Driving

Holding a button to drive at half speed helps line up with objects:

```python
    speed_factor = 1.0
    if controller_1.buttonB.pressing():
        speed_factor = 0.4

    left_motor.spin(FORWARD, (forward + turn) * speed_factor, PERCENT)
    right_motor.spin(FORWARD, (forward - turn) * speed_factor, PERCENT)
```

## Messages on the Controller Screen

The controller has a small screen too. Show the driver useful info:

```python
controller_1.screen.clear_screen()
controller_1.screen.set_cursor(1, 1)
controller_1.screen.print("Rover ready!")
```

> 💡 Don't update the controller screen every loop. It's slow to
> refresh. Update it once in a while, or only when something changes.

## Try It (during the lesson)

1. Run tank drive (on a box first!). Then drive around the floor.
2. Switch to arcade drive. Which do you prefer? Write why in your
   notebook.
3. Add the arm and claw buttons. Practice picking up an object and
   moving it.

## 🏠 Homework

1. **Driving practice:** set up a course with cups as cones. Time how long
   it takes to drive around them. Try to beat your time 5 times and record
   each one.
2. Add "slow mode" on button B to the full program.
3. Add a button (A) that makes the arm go straight to 45° using
   `spin_to_position` (remember `ARM_RATIO` from Lesson 11). Hint: be
   careful, since the R1/R2 code will call `arm_motor.stop()` on the next
   loop!
4. What is a deadband, and why do we need one?
5. In arcade drive, if forward = 60 and turn = −30, what are the left and
   right motor speeds? Which way does the robot curve?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Record times in a table in your notebook. Drivers improve fast with
   practice!
2. Put the `speed_factor` lines inside the `while True:` loop, before the
   motor spins, and multiply both speeds by it.
3. One approach: when A is pressed, call
   `arm_motor.spin_to_position(45 * 7, DEGREES)` (this waits until it
   finishes). Because the arm uses `HOLD`, the next loop's `stop()` keeps it
   at 45°. A smoother way uses `wait=False` and only calls `stop()` if the
   arm was being driven by R1/R2.
4. A small range around zero where joystick values are ignored. Joysticks
   don't rest at exactly 0, so without a deadband the robot creeps slowly.
5. Left = 60 + (−30) = **30**, right = 60 − (−30) = **90**. The right side is
   faster, so the robot curves **left**.

</details>
