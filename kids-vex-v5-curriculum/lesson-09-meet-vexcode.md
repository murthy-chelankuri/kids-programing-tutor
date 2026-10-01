# Lesson 9: Meet VEXcode V5

## The Big Idea

**VEXcode V5** is the free app you use to write programs for your V5
robot. You write code on a computer (or tablet), **download** it to the
Brain, and **run** it. VEXcode supports three languages:

| Language | Good for |
|----------|----------|
| 🧩 **Blocks** | Beginners: drag-and-drop, like Scratch |
| 🐍 **Python** | **This course!** Readable, and matches the Python curriculum |
| ⚙️ **C++** | Advanced teams who want the most speed and control |

> 🤖 **No robot yet?** Every program in Lessons 9–17 also runs in the
> course's **[Rover Simulator](simulator/)**, on a virtual field with an
> on-screen V5 Controller. Pick a lesson from its Examples menu and press
> Run.

## Analogy: Writing a Recipe, Then Handing It to the Chef

You write a recipe at home (your computer). Then you hand a copy to the
chef in the kitchen (download to the Brain). The chef can cook it any
time you ask (run), even after you've gone home (unplugged the cable).
The Brain can store **8 recipes** at once, in 8 **slots**.

## From Code to Robot

```mermaid
sequenceDiagram
    participant Y as 🧒 You
    participant V as 💻 VEXcode V5
    participant B as 🧠 V5 Brain
    Y->>V: write a Python program
    Y->>V: configure devices (ports)
    V->>B: Download to slot 1 (USB or wireless)
    Note over B: program saved in slot 1
    Y->>B: press Run (in VEXcode or on the Brain)
    B->>B: runs the code, top to bottom
```

## Step 1: Get VEXcode V5

- **Windows / Mac / iPad / Android:** download from
  https://www.vexrobotics.com/vexcode
- **Chromebook or any browser:** https://codev5.vex.com (Chrome browser)

## Step 2: Start a Python Project

1. Open VEXcode V5 → **File** → **New Text Project** → choose **Python**.
2. Save it as `hello-rover` (**File → Save As**).

VEXcode gives you a starter program. The first important lines are:

```python
from vex import *

brain = Brain()
```

- `from vex import *` loads all the VEX tools (motors, sensors, units...).
- `brain = Brain()` creates a variable for the Brain, so you can use its
  screen, buttons, battery, and timer.

## Step 3: Hello, Rover!

Add this below the starter code:

```python
brain.screen.print("Hello, I'm Rover!")
brain.screen.new_line()
brain.screen.print("Beep boop.")
```

## Step 4: Download and Run

1. Connect the Brain to your computer with the **USB cable**, and turn
   the Brain on.
2. The **Brain icon** at the top of VEXcode turns green when connected.
   (Accept any firmware update it offers, Lesson 4!)
3. Pick a **slot** (1–8) next to the Brain icon.
4. Click **Download**. Then click **Run**.

Look at the Brain's screen:

```
Hello, I'm Rover!
Beep boop.
```

🎉 Your first robot program! To run it again later without the computer,
find it under **Programs** on the Brain's screen and press **Run**.

> 💡 **Wireless downloading:** you can also plug the **controller** into
> your computer with USB. If the controller is paired with the Brain,
> VEXcode can download through the radio. Slower, but no cable to the
> robot!

## The Brain's Screen

The screen is 480 pixels wide and 272 pixels tall. Text goes in **rows**
and **columns**; drawings use **x, y** pixel coordinates:

```mermaid
flowchart TB
    TL["(0, 0)<br/>top-left"] --- TR["(480, 0)<br/>top-right"]
    TL --- BL["(0, 272)<br/>bottom-left"]
    TR --- BRR["(480, 272)<br/>bottom-right"]
```

Note that **y goes down**: y = 0 is the top, and bigger y is lower.

| Code | What it does |
|------|--------------|
| `brain.screen.print("text")` | Print text at the cursor |
| `brain.screen.new_line()` | Move the cursor to the next line |
| `brain.screen.set_cursor(3, 1)` | Move the cursor to row 3, column 1 |
| `brain.screen.clear_screen()` | Erase everything |
| `brain.screen.set_pen_color(Color.RED)` | Color for text and outlines |
| `brain.screen.set_fill_color(Color.BLUE)` | Color for filling shapes |
| `brain.screen.draw_rectangle(x, y, width, height)` | Draw a rectangle |
| `brain.screen.draw_circle(x, y, radius)` | Draw a circle |
| `brain.screen.draw_line(x1, y1, x2, y2)` | Draw a line |

## Draw Rover a Face 🙂

```python
from vex import *

brain = Brain()

# Face
brain.screen.set_fill_color(Color.YELLOW)
brain.screen.draw_circle(240, 136, 100)

# Eyes
brain.screen.set_fill_color(Color.BLACK)
brain.screen.draw_circle(205, 110, 12)
brain.screen.draw_circle(275, 110, 12)

# Mouth
brain.screen.set_pen_color(Color.BLACK)
brain.screen.draw_line(200, 175, 280, 175)
```

## Waiting and Loops

`wait()` pauses the program. Combine it with a loop from Python, and
Rover can blink!

```python
from vex import *

brain = Brain()

for i in range(5):
    brain.screen.clear_screen()
    brain.screen.set_cursor(1, 1)
    brain.screen.print("Blink", i + 1)
    wait(1, SECONDS)

brain.screen.clear_screen()
brain.screen.set_cursor(1, 1)
brain.screen.print("Done!")
```

`wait()` accepts `SECONDS` or `MSEC` (milliseconds: 1000 MSEC = 1 second).

## Step 5: Configure Rover's Devices

Now tell the program about Rover's motors. You can do this two ways:

1. **Devices menu (the clicking way):** click the **Devices** icon in
   VEXcode → **Add a device** → **Drivetrain 2-motor**. Choose ports 1
   (left) and 10 (right), the wheel size, gear cartridge, and your track
   width and wheelbase. VEXcode **writes the setup code for you** at the
   top of your program.
2. **By typing (the way we'll show in this course):**

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)
controller_1 = Controller(PRIMARY)
# --------------------------------------------
```

Let's read the configuration line by line:

```mermaid
flowchart TD
    M["Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)"]
    M --> P["Ports.PORT1<br/>🔌 which Smart Port"]
    M --> G["GearSetting.RATIO_18_1<br/>🟢 green cartridge<br/>(RATIO_36_1 = red,<br/>RATIO_6_1 = blue)"]
    M --> R["False / True<br/>↔️ reversed?<br/>right motor = True"]
```

```mermaid
flowchart TD
    D["DriveTrain(left, right, 319.19, 295, 230, MM, 1)"]
    D --> W["319.19<br/>🛞 wheel travel:<br/>circumference of a 4-inch<br/>wheel in mm"]
    D --> T["295<br/>↔️ track width"]
    D --> WB["230<br/>↕️ wheelbase"]
    D --> U["MM<br/>📏 units for the<br/>numbers above"]
    D --> E["1<br/>⚙️ external gear ratio<br/>(1 = no extra gears)"]
```

**Replace 295 and 230 with your own measurements from Lesson 8!** If
you used 3.25" wheels, the wheel travel is about **259.34** mm, and for
2.75" wheels about **219.44** mm.

Why is the right motor `True` (reversed)? Remember Lesson 5: the two
motors face opposite directions, so one must be flipped.

> 💡 **Copy this configuration block** into the top of every program in
> this course. We'll add more devices to it as Rover grows.

## Reading Information from the Brain

The Brain can also tell *you* things:

```python
brain.screen.print("Battery:", brain.battery.capacity(), "%")
brain.screen.new_line()
brain.screen.print("Left motor at:", left_motor.position(DEGREES))
```

## Try It (during the lesson)

1. Download "Hello, Rover!" to slot 1 and run it.
2. Change the face program to draw a **happy** face (hint: a curve is
   hard, so try three short lines, or a small rectangle as a smile).
3. Make the Brain count down from 10 to 1, one number per second, then
   print "Blast off! 🚀" (the emoji might not show, but the text will).

## 🏠 Homework

1. Write a program that prints your name, your team name (make one
   up!), and the battery percentage on three separate lines.
2. Draw a traffic light on the Brain's screen: a black rectangle with red,
   yellow, and green circles.
3. **Animation challenge:** make a circle move across the screen from
   left to right. (Hint: a `for` loop that changes x, clears the screen,
   draws the circle, and waits a little.)
4. In the Motor configuration, what do `Ports.PORT10`,
   `GearSetting.RATIO_18_1`, and `True` each mean?
5. Why do we write `319.19` for a 4" wheel? (Hint: Lesson 7.)

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```python
   from vex import *

   brain = Brain()
   brain.screen.print("Name: Alex")
   brain.screen.new_line()
   brain.screen.print("Team: Rover Rangers")
   brain.screen.new_line()
   brain.screen.print("Battery:", brain.battery.capacity(), "%")
   ```
2. ```python
   brain.screen.set_fill_color(Color.BLACK)
   brain.screen.draw_rectangle(190, 20, 100, 240)
   brain.screen.set_fill_color(Color.RED)
   brain.screen.draw_circle(240, 60, 30)
   brain.screen.set_fill_color(Color.YELLOW)
   brain.screen.draw_circle(240, 140, 30)
   brain.screen.set_fill_color(Color.GREEN)
   brain.screen.draw_circle(240, 220, 30)
   ```
3. ```python
   for x in range(0, 480, 10):
       brain.screen.clear_screen()
       brain.screen.draw_circle(x, 136, 20)
       wait(50, MSEC)
   ```
4. The motor is plugged into Smart Port 10; it has the green 18:1
   cartridge (200 RPM); and it's reversed (it spins the opposite way).
5. It's the circumference of a 4" wheel in millimeters: π × 4 inches ≈
   12.57 inches ≈ 319.19 mm. That's how far the robot moves per wheel turn.

</details>
