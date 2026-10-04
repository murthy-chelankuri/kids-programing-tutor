# VEX V5 Robotics for Kids — A 12-Year-Old's Curriculum

A step-by-step course that teaches a 12-year-old how to **build,
program, and compete** with **VEX V5** robots. Every lesson has a
plain-English explanation, an analogy, diagrams, real Python code for
**VEXcode V5**, and homework to practice before moving on.

The course follows **one robot** from start to finish: a drivetrain robot
we'll call **Rover**. It starts as a box of metal and motors, learns to
drive, grows an arm and a claw, gets sensors so it can "see" and "feel,"
and ends up ready for a real competition match.

## 🎬 Start Here: Watch the Video

Before Lesson 1, watch **"VEX V5 Robotics: Meet Rover!"**, a 3-minute
animated video that shows the whole big picture: how robots sense, think,
and act, the V5 Brain and motors, gears, building, steering, coding,
sensors, driver control, competitions, and safety.

<a href="videos/vex-v5-meet-rover.mp4"><img src="videos/animations/gears.gif" width="640" alt="Animated preview: a small gear turning a big gear slowly and strongly, then the big gear turning the small one super fast"></a>

▶️ **[Watch the video (MP4, with narration)](videos/vex-v5-meet-rover.mp4)**
· 📝 [Captions (.srt)](videos/vex-v5-meet-rover.srt)

When you're ready to practice on the computer, watch **"How the Rover
Simulator Works"**, a 4-minute narrated tour of the
[Rover Simulator](simulator/): picking a robot, looking around in 3D,
driving and grabbing a pin, writing and running code, learning from a
mistake, and practicing for Override.

<a href="videos/rover-simulator-tour.mp4"><img src="videos/animations/simulator-tour.gif" width="640" alt="Animated preview: the A4V robot in the simulator closes its claw on a pin, then its lift rises straight up"></a>

▶️ **[Watch the simulator tour (MP4, with narration)](videos/rover-simulator-tour.mp4)**
· 📝 [Captions (.srt)](videos/rover-simulator-tour.srt)

> 💡 GitHub may show a **"View raw"** or download button instead of
> playing the video. Download it and open it on your computer. Many
> lessons also have a short **animation** (no sound) of their big idea,
> right inside the page.

| Animation | Shows | Lesson |
|-----------|-------|--------|
| What makes a robot? | Sense → Think → Act | [1](lesson-01-what-is-a-robot.md) |
| The V5 Brain | Ports, cables, radio, controller | [4](lesson-04-brain-battery-controller.md) |
| Smart Motors | Position counting; red, green, blue cartridges | [5](lesson-05-smart-motors.md) |
| Building basics | Metal, screws, shaft + bearing + collar | [6](lesson-06-building-basics.md) |
| Gears | Speed or strength? | [7](lesson-07-gears-and-wheels.md) |
| How Rover steers | Tank-style driving and spinning | [8](lesson-08-build-drivetrain.md) |
| Coding with VEXcode | Code that drives a square | [10](lesson-10-driving-with-code.md) |
| Driver control | Joysticks to motor speeds | [12](lesson-12-driver-control.md) |
| Sensors | Stopping before a wall | [13](lesson-13-sensors-touch-distance-color.md) |
| Competition | Alliances, autonomous, driver control | [16](lesson-16-competitions-and-notebook.md) |

## 🤖 No Robot? Try the Simulator

The **[Rover Simulator](simulator/)** lets you **design your own robot**
(drivetrain, wheels, gears, arm or intake, sensors, and which port each
one plugs into), see it in **3D**, and program it with the same Python as
the lessons, on a Mac or iPad. Drive it with an on-screen V5 Controller,
save and share your robots, and try the examples from Lessons 9–17 and
the Rover Rescue capstone game.

**Open it:** https://murthy-chelankuri.github.io/kids-programing-tutor/kids-vex-v5-curriculum/simulator/

## 🏆 Competition Season: Override (2026–27)

Getting ready for this season's VEX V5 game? The
**[Override practice guide](override-practice.md)** takes you through
competition prep from start to finish: design your robot, practice
driving, write a reliable autonomous, and play practice matches against
a computer opponent in the Rover Simulator.

## 📘 Prefer Paper? Get the Book

The whole course is also a printable, illustrated book:
**[VEX V5 Robotics for Kids (PDF)](book/vex-v5-robotics-for-kids.pdf)**.
It has all 18 lessons, a table of contents, and an Answer Key at the back.
See [book/README.md](book/README.md) for printing tips.

## Who this is for

A curious 12-year-old (or anyone 11–14) who likes building things.
Having done some of the [Python curriculum](../kids-python-curriculum/)
helps a lot (variables, `if`, loops, functions), but each lesson explains
the code it uses.

## What you need

- **A VEX V5 kit.** The *V5 Classroom Starter Kit* or *V5 Competition
  Starter Kit* has everything this course uses: Brain, battery, radio,
  controller, 4+ Smart Motors, metal, wheels, gears, screws, and tools.
  Many schools and robotics clubs have kits to borrow.
- **Sensors (for Lessons 13–15):** a Bumper Switch, Distance Sensor,
  Optical Sensor, and Inertial Sensor. Some kits include them. Otherwise
  your club may have them.
- **VEXcode V5** (free): download from https://www.vexrobotics.com/vexcode
  or use it in a browser at https://codev5.vex.com.
- **No robot yet?** Use the course's free **[Rover Simulator](simulator/)**:
  it runs the same Python as the lessons on a virtual field, with an
  on-screen V5 Controller (works on a Mac or iPad). VEX's own
  **VEXcode VR** (https://vr.vex.com) is another option, but its free
  version uses Blocks only (Python needs a paid license) and its
  commands differ a little from a real V5 robot's.
- About 45–60 minutes per lesson (building takes time!), plus homework.

## How to use this course

1. Do one lesson at a time. Building lessons and coding lessons alternate,
   and each one builds on the last.
2. Read the explanation and analogy, and study the diagrams.
3. **Build and type everything yourself.** Robots are learned with your
   hands.
4. **Test, then change one thing at a time.** That's how engineers work.
5. Keep an **engineering notebook** from Lesson 1 (Lesson 16 explains
   why competition judges love them).
6. Do the homework before the next lesson. Answers/hints are hidden in a
   collapsed section at the bottom — try first, peek if stuck.

## The Big Picture: How Every Robot Works

```mermaid
flowchart LR
    S["👀 SENSE<br/>sensors measure<br/>the world"] --> T["🧠 THINK<br/>the Brain runs<br/>your program"]
    T --> A["💪 ACT<br/>motors move<br/>the robot"]
    A -->|"the world changes"| S
    C["🎮 Controller<br/>(driver)"] -.->|"radio"| T
```

Every lesson adds to one of these three boxes.

## The Roadmap

```mermaid
flowchart TD
    subgraph T1["Track 1: Meet V5 and Build"]
    L1["1: What is a Robot?"] --> L2["2: Parts and Tools Picture Guide"]
    L2 --> L3["3: VEX History - 2006 to V5"]
    L3 --> L4["4: Brain, Battery, Radio, Controller"]
    L4 --> L5["5: Smart Motors"]
    L5 --> L6["6: Building Basics"]
    L6 --> L7["7: Gears, Sprockets and Wheels"]
    L7 --> L8["8: Build Rover's Drivetrain"]
    end

    subgraph T2["Track 2: Programming with VEXcode V5"]
    L9["9: Meet VEXcode V5"] --> L10["10: Driving with Code"]
    L10 --> L11["11: Arm and Claw"]
    L11 --> L12["12: Driver Control"]
    L12 --> L13["13: Sensors - Touch, Distance, Color"]
    L13 --> L14["14: Inertial Sensor and Precise Turns"]
    L14 --> L15["15: Smarter Code - Events and Feedback"]
    end

    subgraph T3["Track 3: Competition"]
    L16["16: VEX Competitions and the Notebook"] --> L17["17: Competition Template and Autonomous"]
    L17 --> L18["18: Capstone Challenge"]
    end

    L8 --> L9
    L15 --> L16

    style L2 fill:#b3e5fc,stroke:#333,stroke-width:2px
    style L8 fill:#ffd54f,stroke:#333,stroke-width:2px
    style L15 fill:#ffd54f,stroke:#333,stroke-width:2px
    style L18 fill:#ffd54f,stroke:#333,stroke-width:2px
```

## Lessons

### Track 1: Meet V5 and Build

| # | Lesson | Big Idea |
|---|--------|----------|
| 1 | [What is a Robot?](lesson-01-what-is-a-robot.md) | Sense → Think → Act; the VEX family; safety |
| 2 | [Parts & Tools Picture Guide](lesson-2-parts-tools-picture-guide.md) | Real photos and labeled pictures: learn what every part and tool is called |
| 3 | [VEX History: 2006 to V5](lesson-03-vex-history.md) | How VEX grew from the 2006-era kit to Cortex to V5 |
| 4 | [Brain, Battery, Radio & Controller](lesson-04-brain-battery-controller.md) | The V5 "control system" and how the parts connect |
| 5 | [Smart Motors](lesson-05-smart-motors.md) | Motors with built-in sensors; gear cartridges (red/green/blue) |
| 6 | [Building Basics](lesson-06-building-basics.md) | Metal, screws, nuts, shafts, bearings, and tools |
| 7 | [Gears, Sprockets & Wheels](lesson-07-gears-and-wheels.md) | Trading speed for strength with gear ratios |
| 8 | [Build Rover's Drivetrain](lesson-08-build-drivetrain.md) | A sturdy chassis with two drive motors |

### Track 2: Programming with VEXcode V5

| # | Lesson | Big Idea |
|---|--------|----------|
| 9 | [Meet VEXcode V5](lesson-09-meet-vexcode.md) | Configure devices, download, run, and print to the screen |
| 10 | [Driving with Code](lesson-10-driving-with-code.md) | `drive_for`, `turn_for`, and your first autonomous path |
| 11 | [Arm & Claw](lesson-11-arm-and-claw.md) | Controlling single motors; stopping modes |
| 12 | [Driver Control](lesson-12-driver-control.md) | Joysticks and buttons: tank and arcade drive |
| 13 | [Sensors: Touch, Distance, Color](lesson-13-sensors-touch-distance-color.md) | Robots that react to the world |
| 14 | [Inertial Sensor & Precise Turns](lesson-14-inertial-and-precise-turns.md) | Knowing which way you're facing; SmartDrive |
| 15 | [Smarter Code: Events & Feedback](lesson-15-events-and-feedback.md) | Functions, events, threads, and a P-controller |

### Track 3: Competition

| # | Lesson | Big Idea |
|---|--------|----------|
| 16 | [VEX Competitions & the Notebook](lesson-16-competitions-and-notebook.md) | How matches work; the engineering design process |
| 17 | [Competition Template & Autonomous](lesson-17-competition-template.md) | The code structure every competition robot uses |
| 18 | [Capstone Challenge](lesson-18-capstone.md) | Design, build, program, and compete |

## Python Cheat Sheet (VEXcode V5)

| Code | What it does | Lesson |
|------|--------------|--------|
| `brain.screen.print("Hi")` | Write on the Brain's screen | 9 |
| `wait(1, SECONDS)` | Pause | 9 |
| `drivetrain.drive_for(FORWARD, 300, MM)` | Drive a set distance | 10 |
| `drivetrain.turn_for(RIGHT, 90, DEGREES)` | Turn in place | 10 |
| `arm.spin_for(FORWARD, 90, DEGREES)` | Spin one motor a set amount | 11 |
| `arm.set_stopping(HOLD)` | Hold position when stopped | 11 |
| `controller_1.axis3.position()` | Read a joystick (−100 to 100) | 12 |
| `controller_1.buttonA.pressing()` | Is a button held down? | 12 |
| `distance_1.object_distance(MM)` | How far away is something? | 13 |
| `inertial_1.heading(DEGREES)` | Which way am I facing? | 14 |
| `controller_1.buttonA.pressed(func)` | Run a function when pressed | 15 |
| `Competition(driver, auton)` | Set up competition mode | 17 |

## Safety first 🦺

Read this with a grown-up before Lesson 1.

- **Wear safety glasses** when building, especially when cutting metal or
  working with springs and rubber bands.
- **Keep fingers, hair, and loose sleeves away from gears, chains, and
  wheels** when the robot is powered on. Motors are strong!
- **Turn the Brain off** before changing anything mechanical.
- **Lift the robot's wheels off the table** (put it on a box) when testing
  new code, so it can't drive off the edge.
- **Batteries:** only use the official V5 charger, don't charge a damaged
  or swollen battery, and don't leave it charging overnight unattended.
- **Metal cutting** (with a hacksaw or cutter) is a grown-up-supervised
  job. File sharp edges smooth afterwards.

## A note for the grown-up helping out

- Building takes longer than you expect. That's normal and good.
- When something doesn't work, ask: "Is it the **build**, the
  **wiring**, or the **code**?" Checking those one at a time is the most
  important debugging skill in robotics.
- Let them break things (safely). A robot that falls apart teaches more
  than one you built for them.
- Competition teams are usually 2–6 kids. If you can, find a local club:
  https://www.robotevents.com lists events and teams near you.
