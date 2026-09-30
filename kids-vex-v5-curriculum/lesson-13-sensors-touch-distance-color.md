# Lesson 13: Sensors — Touch, Distance & Color

## The Big Idea

So far Rover has been **blind**. It follows instructions exactly, even
if there's a wall in the way. **Sensors** let Rover notice the world and
**react**. Today you'll add three:

| Sensor | Sense | Question it answers |
|--------|-------|---------------------|
| 🔘 **Bumper Switch** | Touch | "Am I touching something?" |
| 📏 **Distance Sensor** | Sight (distance) | "How far away is the thing in front of me?" |
| 🎨 **Optical Sensor** | Sight (color) | "What color is the thing in front of me?" |

🎬 **Watch it move:**

![Animation: Rover drives toward a wall while its distance sensor beam shows the distance shrinking, then stops just before the wall](videos/animations/sensor.gif)

## Analogy: Walking in the Dark vs. With a Flashlight

Walking through a dark room, you put your hands out and stop when you
**touch** something: that's the bumper. With a flashlight you can
**see** how far away the furniture is: that's the distance sensor. And
with the light on, you can tell a red chair from a blue one: that's the
optical sensor.

## Where They Go on Rover

```mermaid
flowchart LR
    subgraph FRONT["🤖 Front of Rover"]
    BU["🔘 Bumper Switch<br/>front of chassis<br/>3-wire port A"]
    DI["📏 Distance Sensor<br/>facing forward<br/>Smart Port 5"]
    OP["🎨 Optical Sensor<br/>inside the claw<br/>Smart Port 6"]
    end
    BU --> BR["🧠 Brain"]
    DI --> BR
    OP --> BR
```

Configure them (add to your configuration block):

```python
bumper_a = Bumper(brain.three_wire_port.a)
distance_5 = Distance(Ports.PORT5)
optical_6 = Optical(Ports.PORT6)
```

Notice the Bumper plugs into a **three-wire** port (A–H), while the other
two use **Smart Ports**.

## Big New Idea: Waiting for a Sensor

Until now, programs used `drive_for` (a set distance). With sensors, the
pattern is: **start moving, keep checking the sensor, stop when it says
so**.

```mermaid
flowchart TD
    S["drivetrain.drive(FORWARD)"] --> Q{"Sensor says stop?"}
    Q -->|"No"| W["wait 20 ms"]
    W --> Q
    Q -->|"Yes"| ST["drivetrain.stop()"]
```

In Python that's a `while` loop that keeps waiting **while** the thing
hasn't happened yet:

```python
drivetrain.drive(FORWARD)
while not bumper_a.pressing():
    wait(20, MSEC)
drivetrain.stop()
```

Read it out loud: *"Drive forward. While the bumper is not pressed,
wait. Then stop."*

## 🔘 The Bumper Switch

A simple button, pressed when something pushes it.

| Code | Gives you |
|------|-----------|
| `bumper_a.pressing()` | `True` if pressed right now, `False` if not |

### Program: Robot Vacuum Mode 🧹

Drive until you bump into something, back up, turn, and try again:

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)
bumper_a = Bumper(brain.three_wire_port.a)
# --------------------------------------------

drivetrain.set_drive_velocity(40, PERCENT)

for attempt in range(5):
    drivetrain.drive(FORWARD)
    while not bumper_a.pressing():
        wait(20, MSEC)
    drivetrain.stop()

    brain.screen.print("Bump!", attempt + 1)
    brain.screen.new_line()

    drivetrain.drive_for(REVERSE, 150, MM)
    drivetrain.turn_for(RIGHT, 120, DEGREES)
```

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Driving
    Driving --> Bumped: bumper pressed
    Bumped --> BackingUp: stop
    BackingUp --> Turning: backed up 150 mm
    Turning --> Driving: turned 120 degrees
```

## 📏 The Distance Sensor

It shoots out an invisible **laser** beam (it's safe, like a TV remote's
light), and measures how long the light takes to bounce back. That tells
it how far away an object is, up to about 2 meters.

```mermaid
flowchart LR
    DS["📏 Distance Sensor"] -->|"invisible light goes out"| OBJ["🧱 Wall"]
    OBJ -->|"bounces back"| DS
    DS --> R["🧠 'The wall is 350 mm away'"]
```

| Code | Gives you |
|------|-----------|
| `distance_5.object_distance(MM)` | Distance in mm (or `INCHES`) |
| `distance_5.is_object_detected()` | `True` if it sees anything in range |

### Program: Stop Before the Wall

```python
drivetrain.drive(FORWARD)
while distance_5.object_distance(MM) > 200:
    wait(20, MSEC)
drivetrain.stop()
brain.screen.print("Stopped 20 cm from the wall!")
```

Unlike the bumper, Rover never has to touch the wall. It stops at the
distance you choose.

### Program: Distance Display

A great way to understand any sensor is to **watch its numbers**:

```python
while True:
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Distance:", distance_5.object_distance(MM), "mm")
    wait(100, MSEC)
```

Move your hand toward and away from the sensor and watch the number
change.

## 🎨 The Optical Sensor

It sees **color** and **brightness**, and has its own little light to
help it see. It works best when the object is **close** (a few
centimeters away).

| Code | Gives you |
|------|-----------|
| `optical_6.set_light(LedStateType.ON)` | Turn on its built-in light |
| `optical_6.color()` | Its best guess: `Color.RED`, `Color.GREEN`, `Color.BLUE`... |
| `optical_6.hue()` | The exact color as a number, 0–359 (see below) |
| `optical_6.brightness()` | How bright, 0–100% |
| `optical_6.is_near_object()` | `True` if something is close |

### What is Hue?

Hue is color as a position on a **color wheel**, measured in degrees:

```mermaid
flowchart LR
    R["🔴 Red<br/>about 0-20<br/>and 340-359"] --> Y["🟡 Yellow<br/>about 40-70"]
    Y --> G["🟢 Green<br/>about 90-150"]
    G --> B["🔵 Blue<br/>about 190-250"]
    B --> P["🟣 Purple<br/>about 260-320"]
    P --> R
```

(These ranges are approximate. **Test your own objects** with a display
program, and write the numbers in your notebook. Lighting changes
things!)

### Program: Color Sorter

Grab an object, check its color, and put it on the correct side:

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
optical_6 = Optical(Ports.PORT6)
# --------------------------------------------

claw_motor.set_timeout(1, SECONDS)
claw_motor.set_stopping(HOLD)
optical_6.set_light(LedStateType.ON)

# Wait for someone to put an object in the claw
brain.screen.print("Put a cube in my claw!")
while not optical_6.is_near_object():
    wait(20, MSEC)

claw_motor.spin_for(FORWARD, 90, DEGREES)   # grab
wait(0.5, SECONDS)

if optical_6.color() == Color.RED:
    brain.screen.print("Red! Going left.")
    drivetrain.turn_for(LEFT, 90, DEGREES)
elif optical_6.color() == Color.BLUE:
    brain.screen.print("Blue! Going right.")
    drivetrain.turn_for(RIGHT, 90, DEGREES)
else:
    brain.screen.print("Hmm, not sure. Staying here.")

drivetrain.drive_for(FORWARD, 300, MM)
claw_motor.spin_for(REVERSE, 90, DEGREES)   # let go
```

```mermaid
flowchart TD
    W["Wait for object"] --> G["🦀 Grab it"]
    G --> C{"What color?"}
    C -->|"🔴 Red"| L["↺ Turn left"]
    C -->|"🔵 Blue"| R["↻ Turn right"]
    C -->|"Other"| S["Stay facing forward"]
    L --> D["⬆️ Drive 300 mm"]
    R --> D
    S --> D
    D --> O["🦀 Release"]
```

## Sensor Tips

- **Watch the numbers first.** Before writing a program, make a display
  program and see what the sensor actually reports.
- **Sensors aren't perfect.** Shiny, dark, or see-through objects can
  confuse the distance and optical sensors. Test with the real objects
  you'll use.
- **Mount sensors firmly.** A wobbly sensor gives wobbly readings.
- **Check the Devices screen** on the Brain: it shows live sensor values
  with no code needed!

## Try It (during the lesson)

1. Mount the three sensors and add them to your configuration.
2. Run the distance display program. What's the closest and farthest
   distance it can read?
3. Write a display program for the optical sensor's **hue**. Test five
   objects of different colors and record their hue values.
4. Run Robot Vacuum Mode in a space with a few walls or boxes.

## 🏠 Homework

1. Write a program where Rover **follows your hand**: drive forward if
   your hand is more than 300 mm away, backward if it's closer than 200 mm,
   and stop in between.
2. Change the color sorter to handle **three** colors (red, blue, and
   green), each going a different direction.
3. Make Rover wait until the bumper is pressed **before** it starts its
   autonomous program. (A "press to start" button!)
4. Why does `while not bumper_a.pressing():` need `wait(20, MSEC)`
   inside it?
5. What's the difference between `optical_6.color()` and `optical_6.hue()`?
   When would you use `hue()` instead?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```python
   while True:
       d = distance_5.object_distance(MM)
       if d > 300:
           drivetrain.drive(FORWARD)
       elif d < 200:
           drivetrain.drive(REVERSE)
       else:
           drivetrain.stop()
       wait(20, MSEC)
   ```
2. Add another `elif optical_6.color() == Color.GREEN:` with a different
   turn, like `turn_for(RIGHT, 180, DEGREES)`.
3. ```python
   brain.screen.print("Press bumper to start")
   while not bumper_a.pressing():
       wait(20, MSEC)
   # ...autonomous code here...
   ```
4. Without it, the loop runs as fast as possible, hogging the Brain. A tiny
   wait lets the Brain do other jobs and still checks 50 times a second.
5. `color()` gives a named guess (red, blue...). `hue()` gives an exact
   number, which is better when you need to tell apart similar colors or
   set your own ranges, like `if 200 < optical_6.hue() < 250:`.

</details>
