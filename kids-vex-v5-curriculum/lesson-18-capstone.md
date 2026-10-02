# Lesson 18: Capstone — The Rover Rescue Challenge 🏆

## The Big Idea

Time to use **everything**: building, gears, motors, sensors, autonomous,
driver control, the competition template, and the engineering design
process. You'll play a mini VEX-style game at home or in class, called
the **Rover Rescue Challenge**, with a real scoring system, real match
timing, and a real notebook.

## The Game Story

A storm has scattered supply cubes around the landing zone. Rover must
**rescue** them and bring them back to **base**. Colored cubes are worth
more if they're delivered to the matching zone!

## The Field

Make it on the floor with **masking tape**, about **8 × 8 feet** (or as
big as you have space for).

```
 ┌──────────────────────── about 8 ft ────────────────────────┐
 │ 🟥 RED ZONE │                              │ 🟦 BLUE ZONE │
 │   2 x 2 ft  │        🧊            🧊       │   2 x 2 ft   │
 │─────────────┘                              └──────────────│
 │                                                            │
 │      🧊          ════════ 🧱 WALL ════════          🧊      │
 │                   (a line of books)                        │
 │─────────────┐                                              │
 │ 🏠 BASE     │                               ┌────────────┐ │
 │   2 x 2 ft  │        🧊            🧊        │ 🅿️ PARKING │ │
 │ robot starts│                               │  1 x 1 ft  │ │
 │    here ⬆️  │                               └────────────┘ │
 └────────────────────────────────────────────────────────────┘
```

Rover starts in **BASE** (bottom-left), facing the far wall (that's
heading 0°). The **red zone** is up and to the left, the **blue zone**
is up and to the right.

**You need:**

- Masking tape (and colored tape or paper for the red/blue zones)
- **6 cubes or blocks** that fit in Rover's claw: 2 red, 2 blue, 2 any
  other color (paint them or wrap them in colored paper)
- Some books for a small wall
- A timer (a phone works)

## Match Timing (Just Like V5RC)

```mermaid
pie title Rover Rescue match (in seconds)
    "Autonomous" : 15
    "Driver control" : 105
```

## Scoring

| Action | Points |
|--------|--------|
| Any cube completely inside **BASE** | 2 |
| **Red** cube in the **RED ZONE**, or **blue** cube in the **BLUE ZONE** | 5 |
| Cube delivered during **autonomous** (any zone) | **+3 bonus** |
| Robot **parked** (completely inside the parking square) at the end | 5 |
| Crossing **over** the wall (any time) | −2 penalty (go around it!) |

**Skills runs:** a 60-second Driver Skills run and a 60-second
Autonomous Skills run, same scoring. Your **best** of each counts.

## The Four Phases

```mermaid
flowchart LR
    P1["1️⃣ DESIGN<br/>notebook,<br/>brainstorm,<br/>decision matrix"] --> P2["2️⃣ BUILD<br/>upgrade Rover<br/>for the game"]
    P2 --> P3["3️⃣ PROGRAM<br/>competition template,<br/>autonomous,<br/>driver control"]
    P3 --> P4["4️⃣ COMPETE<br/>matches,<br/>skills runs,<br/>presentation"]
    P4 -.->|"improve and<br/>try again"| P2
```

## Phase 1: Design (Lesson 16 skills)

In your notebook:

1. **Define:** What does Rover need to do to score the most points?
   (Pick up cubes, tell colors apart, carry them far, park...)
2. **Strategy:** Which points are easiest to get *reliably*? Maybe
   parking (5 points, easy!) and the autonomous bonus are worth more than
   they look.
3. **Brainstorm:** Is a claw the best way to pick up cubes? Could you
   carry two at once? Sketch at least **three** ideas.
4. **Decide:** Make a decision matrix and pick your design.

## Phase 2: Build (Lessons 6–8, 11 skills)

Upgrade Rover for the game. Ideas:

- A wider claw, or one that can hold **two** cubes.
- An **Optical Sensor** in the claw (Lesson 13) so Rover can tell which
  zone a cube belongs in, **in autonomous**.
- A **Distance Sensor** on the front for lining up with walls.
- Gearing changes: a faster drivetrain (Lesson 7)? A stronger arm?

**Test the build** before programming: does everything pass the friction
test? Does the claw hold cubes when Rover drives fast and turns?

## Phase 3: Program (Lessons 9–17 skills)

Use the **competition template** from Lesson 17.

### Autonomous Ideas (from simple to hard)

```mermaid
flowchart TD
    L1["⭐ Level 1<br/>Drive forward, grab the nearest cube,<br/>drive back to BASE, release"] --> L2["⭐⭐ Level 2<br/>Use the Optical Sensor:<br/>deliver to the matching color zone"]
    L2 --> L3["⭐⭐⭐ Level 3<br/>Deliver 2 cubes, then park"]
```

Start with Level 1. Only move up once it works **9 times out of 10**.

Here's a Level 2 starter, using functions from earlier lessons:

```python
def autonomous():
    drivetrain.set_drive_velocity(50, PERCENT)

    # Go get the cube in front of base
    claw_motor.spin_for(REVERSE, 90, DEGREES)      # open
    drivetrain.drive_for(FORWARD, 500, MM)
    claw_motor.spin_for(FORWARD, 90, DEGREES)      # grab
    arm_to(20)

    # Decide where it goes
    if optical_6.color() == Color.RED:
        drivetrain.turn_to_heading(315, DEGREES)   # toward the red zone
        drivetrain.drive_for(FORWARD, 900, MM)
    elif optical_6.color() == Color.BLUE:
        drivetrain.turn_to_heading(45, DEGREES)    # toward the blue zone
        drivetrain.drive_for(FORWARD, 900, MM)
    else:
        drivetrain.turn_to_heading(180, DEGREES)   # back to base
        drivetrain.drive_for(FORWARD, 500, MM)

    arm_to(0)
    claw_motor.spin_for(REVERSE, 90, DEGREES)      # release
```

**Measure your own field** and change the distances and headings. They
depend on where you put the zones!

### Driver Control Checklist

- ☐ Arcade or tank drive (driver's choice)
- ☐ Arm up/down and claw open/close on buttons
- ☐ **Slow mode** for lining up with cubes (Lesson 12)
- ☐ Claw toggle on a single button (Lesson 15)
- ☐ Dashboard thread showing battery and motor temperatures (Lesson 15)

## Phase 4: Compete!

### Running a Match

1. Place the cubes in the **same starting positions** every match (mark
   them with tape).
2. Robot starts completely inside **BASE**.
3. **Timed run** (Lesson 17), or one person calls "Go!" and runs a timer:
   - 0:00–0:15 — autonomous. **Hands off!**
   - 0:15–2:00 — driver control.
4. When time's up, **everyone freezes**. Count the score.

### Score Sheet

Copy this into your notebook for every match:

| Match # | Auton cubes | Cubes in BASE | Cubes in color zones | Parked? | Penalties | **Total** |
|---------|-------------|---------------|----------------------|---------|-----------|-----------|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

**Total = (auton cubes × 3) + (base cubes × 2) + (color-zone cubes × 5)
+ (parked ? 5 : 0) − (penalties × 2)**

### Playing With Others

Got friends with V5 robots too? Play **2 vs 2 alliances** (red and blue)
on a bigger field, just like V5RC! Or take turns doing skills runs and
compare scores.

## Final Checklist ✅

| Requirement | Done? |
|-------------|-------|
| Notebook: define, brainstorm (3+ ideas), decision matrix | ⬜ |
| Robot upgraded for the game, and tested | ⬜ |
| Program uses the competition template | ⬜ |
| Autonomous scores points 9/10 times | ⬜ |
| Driver control with slow mode and claw toggle | ⬜ |
| At least 5 practice matches recorded on score sheets | ⬜ |
| Best Driver Skills and Autonomous Skills scores recorded | ⬜ |
| One improvement made *because of* test results (documented!) | ⬜ |

## Show and Tell 🎤

Present your robot to your family, class, or club, like a judging
interview at a real event:

1. **The robot:** show it and explain each mechanism. Why did you design
   it this way?
2. **The notebook:** walk through your design process. Show one idea that
   **didn't** work and what you learned.
3. **The code:** explain your autonomous. How did you make it reliable?
4. **Live demo:** run a full match!
5. **Next time:** what would you improve with more time?

## What You've Learned 🎓

```mermaid
flowchart LR
    subgraph T1["Track 1: Build"]
    a["Robots, parts and tools"] --> a2["VEX history"] --> b["Brain and motors"] --> c["Structure"] --> d["Gears"] --> e["Drivetrain"]
    end
    subgraph T2["Track 2: Program"]
    f["VEXcode"] --> g["Driving"] --> h["Arm and claw"] --> i["Driver control"] --> j["Sensors"] --> k["Feedback"]
    end
    subgraph T3["Track 3: Compete"]
    l["Competitions and notebook"] --> m["Competition template"] --> n["Capstone"]
    end
    T1 --> T2 --> T3
```

You now know how to design, build, and program a real competition robot.
That's exactly what V5RC teams do all season long!

## Where to Go Next 🚀

- **Get ready for this season's game:** the
  [Override practice guide](override-practice.md) shows how to prepare
  for a VEX V5 competition using the Rover Simulator.

- **Join or start a V5RC team.** Find events and teams at
  https://www.robotevents.com. Ask your school or a local library,
  makerspace, or 4-H club.
- **Learn C++ in VEXcode**, or try **PROS**, a more advanced programming
  environment used by many top teams.
- **Level up your control code:** learn about **PID control** (the full
  version of Lesson 15's P-controller) and **odometry** (tracking the
  robot's x/y position on the field).
- **Save your code with Git!** Put your VEXcode projects in a repository
  so you never lose a working version before a competition. The
  [Git & GitHub curriculum](../kids-github-curriculum/) shows you how.
- **VEX resources:** the VEX Knowledge Base (https://kb.vex.com) and VEX
  STEM Labs have free guides and activities.

## 🏠 Homework (The Final One!)

1. Complete every item on the Final Checklist.
2. Beat your own best match score **three times in a row**. What change
   made the biggest difference? Write it in your notebook.
3. Write a one-page "season recap" in your notebook: your best score, your
   favorite mechanism, the hardest bug you fixed, and your goals if you
   joined a real V5RC team.

<details>
<summary>Hints (click to expand)</summary>

- **Robot not doing anything?** Is it the **build**, the **wiring**, or
  the **code**? Check the Brain's Devices screen first (Lesson 4).
- **Autonomous inconsistent?** Full battery, same starting spot, slower
  speeds, `turn_to_heading` (Lessons 10 and 14).
- **Arm drooping?** `set_stopping(HOLD)` and more gear reduction
  (Lessons 7 and 11).
- **Claw freezing the program?** `set_timeout()` (Lesson 11).
- **Motors getting hot?** Check for friction and stalling, and give them a
  rest between matches (Lesson 5).
- **Optical sensor guessing wrong colors?** Print `hue()` values for your
  actual cubes and use your own ranges (Lesson 13).

</details>
