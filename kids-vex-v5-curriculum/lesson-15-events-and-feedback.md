# Lesson 15: Smarter Code — Events, Threads & Feedback

## The Big Idea

Three powerful ideas turn Rover from a robot that follows a list into a
robot that can **juggle** and **adjust**:

1. **Events** — "When *this* happens, run *that* function." No need to
   keep checking in a loop.
2. **Threads** — run two pieces of code **at the same time**.
3. **Feedback control** — constantly measure how far you are from a goal,
   and adjust. The **P-controller** is the simplest version, and the
   foundation of how real robots move smoothly.

## Analogy: A Doorbell, a Juggler, and Parking a Bike

- **Events** are a **doorbell**. You don't stand at the door checking
  every second. You do other things, and the bell tells you when someone
  arrives.
- **Threads** are a **juggler**: several balls in the air at once.
- **Feedback** is how you **stop a bike at a line**: far away you pedal
  normally, as you get close you slow down, and you stop right on the
  line. You didn't use a fixed number of pedal pushes. You kept looking
  and adjusting.

## Part 1: Events 🔔

In Lesson 12, the loop checked buttons with `pressing()` every 20 ms.
With events, you tell VEX *once* which function to run when a button is
pressed:

```python
def say_hello():
    brain.screen.print("Hello!")
    brain.screen.new_line()

controller_1.buttonA.pressed(say_hello)
```

Notice: `say_hello` with **no parentheses**. You're handing VEX the
function itself, to call later, not calling it now.

```mermaid
sequenceDiagram
    participant D as 🧒 Driver
    participant C as 🎮 Controller
    participant V as 🧠 VEX system
    participant F as 📜 say_hello
    Note over V: registered at start:<br/>buttonA pressed → say_hello
    D->>C: presses A
    C->>V: button A pressed!
    V->>F: run say_hello()
    F-->>V: done
```

### Events You Can Use

| Event | When it fires |
|-------|---------------|
| `controller_1.buttonA.pressed(func)` | Button pressed down |
| `controller_1.buttonA.released(func)` | Button let go |
| `bumper_a.pressed(func)` | Bumper pushed |
| `brain.screen.pressed(func)` | Someone taps the Brain's screen |

### `pressing()` vs. `pressed()`

| | `pressing()` | `pressed(func)` |
|--|-------------|-----------------|
| Question | "Is it held down **right now**?" | "Tell me **when** it gets pressed" |
| Used in | A loop, checked over and over | Set up once |
| Good for | Holding a button to move an arm | One-time actions: toggle, run a routine |

### Program: A Claw Toggle

Press A once to close, press again to open:

```python
claw_closed = False

def toggle_claw():
    global claw_closed
    if claw_closed:
        claw_motor.spin_for(REVERSE, 90, DEGREES)
        claw_closed = False
    else:
        claw_motor.spin_for(FORWARD, 90, DEGREES)
        claw_closed = True

controller_1.buttonA.pressed(toggle_claw)
```

`global claw_closed` lets the function change the variable outside it.
It's needed because events call the function from the outside.

> ⚠️ Keep event functions **short**. A long event function (like a
> 10-second routine) can make the robot feel unresponsive.

## Part 2: Threads 🤹

Normally a program does one thing at a time. A **thread** lets a
function run **alongside** the main program.

```python
def dashboard():
    while True:
        brain.screen.clear_screen()
        brain.screen.set_cursor(1, 1)
        brain.screen.print("Battery:", brain.battery.capacity(), "%")
        brain.screen.new_line()
        brain.screen.print("Heading:", round(inertial_7.heading(DEGREES)))
        brain.screen.new_line()
        brain.screen.print("Arm temp:", arm_motor.temperature(PERCENT), "%")
        wait(200, MSEC)

Thread(dashboard)   # starts running dashboard() in the background

# The main program keeps going at the same time:
drivetrain.drive_for(FORWARD, 500, MM)
drivetrain.turn_to_heading(90, DEGREES)
```

```mermaid
sequenceDiagram
    participant M as 🏃 Main thread
    participant D as 📺 Dashboard thread
    par at the same time
        M->>M: drive forward 500 mm
        M->>M: turn to heading 90
    and
        D->>D: update screen
        D->>D: wait 200 ms
        D->>D: update screen
        D->>D: wait 200 ms, repeat forever
    end
```

Every `while True:` loop in a thread **must** have a `wait()` inside, or
it will hog the Brain and the other threads get starved.

## Part 3: Feedback Control 🔁

### The Problem with "Full Speed, Then Stop"

In Lesson 13, "stop before the wall" drove at one speed and slammed on
the brakes at 200 mm. At high speed, Rover **overshoots**: it's still
rolling when it stops.

### The Solution: Slow Down as You Get Close

The **error** is how far you are from your goal:

**error = where you are − where you want to be**

A **P-controller** (P for **proportional**) sets the speed
**proportional** to the error: big error → fast, small error → slow,
zero error → stop.

**speed = error × kP**

`kP` is a number *you* choose (and tune) that controls how aggressive
the robot is.

```mermaid
flowchart LR
    T["🎯 Target<br/>200 mm"] --> E["➖ Error =<br/>distance - target"]
    S["📏 Sensor<br/>reads distance"] --> E
    E --> P["✖️ speed =<br/>error x kP"]
    P --> M["⚙️ Motors"]
    M -->|"robot moves,<br/>distance changes"| S
```

This is called a **closed loop**: the output (motor movement) changes
what the sensor measures, which changes the output. The V5 Smart Motor
does this inside itself too (Lesson 5)!

### Program: Smooth Stop at a Wall

```python
TARGET = 200    # mm from the wall
KP = 0.3        # tune me!
MAX_SPEED = 60  # percent

while True:
    error = distance_5.object_distance(MM) - TARGET
    speed = error * KP

    # Don't go faster than MAX_SPEED (either direction)
    speed = max(-MAX_SPEED, min(MAX_SPEED, speed))

    left_motor.spin(FORWARD, speed, PERCENT)
    right_motor.spin(FORWARD, speed, PERCENT)

    if abs(error) < 5:     # close enough!
        break
    wait(20, MSEC)

left_motor.stop()
right_motor.stop()
brain.screen.print("Parked perfectly!")
```

Let's trace it:

| Distance | Error | Speed (error × 0.3) | What Rover does |
|----------|-------|---------------------|-----------------|
| 1000 mm | 800 | 240 → capped at 60 | Drives at full (capped) speed |
| 400 mm | 200 | 60 | Still fast |
| 300 mm | 100 | 30 | Slowing down |
| 220 mm | 20 | 6 | Creeping |
| 203 mm | 3 | 0.9 | Close enough, stop! ✅ |
| 150 mm (too close!) | −50 | −15 | **Backs up** automatically |

The last row is the magic: if Rover gets pushed too close, it **fixes
itself** by backing up.

### Tuning kP

```mermaid
flowchart TD
    K{"How does it behave?"}
    K -->|"Slow, never quite gets there"| UP["kP too small:<br/>make it bigger"]
    K -->|"Overshoots, wobbles<br/>back and forth"| DOWN["kP too big:<br/>make it smaller"]
    K -->|"Gets there quickly<br/>and stops smoothly"| OK["✅ Just right!<br/>Write it in your notebook"]
```

Try kP = 0.1, 0.3, 0.6, and 1.5. Watch what happens with each.

### Bonus: Drive Straight with a P-Controller

The same idea can keep Rover driving perfectly straight, using the
Inertial Sensor. If Rover drifts right (heading goes up), slow the left
side and speed up the right:

```python
inertial_7.set_heading(0, DEGREES)
KP_TURN = 1.5
BASE = 50

brain.timer.clear()
while brain.timer.time(SECONDS) < 3:
    heading = inertial_7.heading(DEGREES)
    if heading > 180:
        heading = heading - 360     # 350° becomes -10°
    error = heading - 0
    correction = error * KP_TURN
    left_motor.spin(FORWARD, BASE - correction, PERCENT)
    right_motor.spin(FORWARD, BASE + correction, PERCENT)
    wait(20, MSEC)

left_motor.stop()
right_motor.stop()
```

(`brain.timer` is a stopwatch built into the Brain.)

> 🎓 **Going further:** competition teams extend this into a
> **PID controller**, which adds an **I** (integral) and **D**
> (derivative) term for even smoother, more accurate movement. P is the
> foundation, and it's already a big improvement!

## Try It (during the lesson)

1. Add the claw toggle on button A to your driver control program.
2. Run the dashboard in a thread while Rover drives a square.
3. Run the smooth-stop program with three different kP values. Record what
   happens in your notebook.

## 🏠 Homework

1. Use `brain.screen.pressed()` to make a "tap to start" autonomous:
   nothing happens until someone taps the screen.
2. Add a thread that **rumbles the controller**
   (`controller_1.rumble("...")`) when the arm motor's temperature goes
   over 50%.
3. Write a P-controller that moves the **arm** to a target position using
   `arm_motor.position(DEGREES)` as the sensor.
4. What is the "error" in a P-controller? What happens to the speed as the
   error gets smaller?
5. Your robot wobbles back and forth around the target and never settles.
   What should you change?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```python
   started = False

   def start_auton():
       global started
       started = True

   brain.screen.pressed(start_auton)
   while not started:
       wait(20, MSEC)
   # ...autonomous code...
   ```
2. ```python
   def temp_watch():
       while True:
           if arm_motor.temperature(PERCENT) > 50:
               controller_1.rumble("--")
           wait(2, SECONDS)

   Thread(temp_watch)
   ```
3. ```python
   TARGET = 45 * 7   # 45 arm degrees, 7:1 ratio
   KP = 0.5
   while True:
       error = TARGET - arm_motor.position(DEGREES)
       speed = max(-60, min(60, error * KP))
       arm_motor.spin(FORWARD, speed, PERCENT)
       if abs(error) < 5:
           break
       wait(20, MSEC)
   arm_motor.stop()
   ```
   Note: here error = target − position, because driving the arm FORWARD
   *increases* the position.
4. The difference between where you are and where you want to be. As the
   error shrinks, the speed shrinks too, so the robot slows down smoothly
   as it arrives.
5. Make kP **smaller**. It's reacting too strongly and overshooting.

</details>
