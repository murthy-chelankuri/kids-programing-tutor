# Getting Ready for Override (2026–27) with the Rover Simulator 🏆

This season's VEX V5 Robotics Competition game is **Override**. Robots
stack alliance-colored **pins** and **cups** on goals, flip **toggles** to
claim the yellow pins' points, and park in the **midfield** at the end.

This guide takes you through competition prep from start to finish,
using the course's **[Rover Simulator](simulator/)**
([open it](https://murthy-chelankuri.github.io/kids-programing-tutor/kids-vex-v5-curriculum/simulator/))
before and alongside your real robot.

> ⚠️ **The simulator is for practice, not for rules.** Its field layout
> and scoring are simplified. Always read the official
> [Override game manual](https://www.vexrobotics.com/v5/competition/vrc-current-game)
> and the official Q&A (linked from that page), or ask your coach,
> before a competition. Rules get updated during the
> season!

## The Game in One Picture

```mermaid
flowchart LR
    P["📌 Pick up pins<br/>and cups"] --> S["🎯 Stack them<br/>on goals"]
    S --> T["🔀 Flip toggles<br/>to claim yellow"]
    T --> M["🅿️ Park in the<br/>midfield at the end"]
    A["🤖 15 s autonomous<br/>(win the 12-point bonus)"] --> P
```

| What | Simulator practice points | Remember |
|------|---------------------------|----------|
| A visible red half of a pin (for red) | 5 | Each pin has two colored halves |
| A visible yellow half | 10 for whoever owns that quadrant's toggle | 0 while the toggle is still yellow |
| A **solid** cup stacked on a pin | Hides that pin (0) | A **clear** cup doesn't hide it |
| Robot fully inside the midfield at the end | 8 | Fight for it: the center goal's yellows go to whoever has more robots there |
| Higher autonomous score | +12 bonus | A tie gives 6 each |
| Possession limit | 1 pin + 1 cup per robot | |
| Motors | 88 W total, at most 55 W in the drivetrain | The Robot tab checks this for you |

## The Plan: Six Steps

```mermaid
flowchart TD
    S1["1️⃣ Design the robot<br/>Robot tab"] --> S2["2️⃣ Wire it and<br/>generate the config"]
    S2 --> S3["3️⃣ Practice driving<br/>Driver Skills 60 s"]
    S3 --> S4["4️⃣ Write the autonomous<br/>Auto Skills 60 s"]
    S4 --> S5["5️⃣ Practice matches<br/>vs the computer"]
    S5 --> S6["6️⃣ Record, improve,<br/>repeat"]
    S6 -->|"new idea?"| S1
```

### 1️⃣ Design the robot (Robot tab)

Start from the **"Override bot (pins and cups)"** preset and make it
yours. Things to decide as a team, and write down in your engineering
notebook:

- **Drivetrain:** 4 motors (44 W) leaves 44 W for mechanisms. Faster
  gearing gets you around the field; slower gearing pushes harder in the
  midfield fight at the end.
- **Mechanism:** "Arm + intake" picks up a pin or cup, lifts it, and
  stacks it. Short alliance goals need only a little lift, the neutral
  goals need more, and the tall center goal needs the most.
- **Arm gearing:** check the "How it performs" box. If it says the arm
  is too weak, use a red cartridge or a bigger gear ratio.
- **Sensors:** an Inertial Sensor for accurate turns in autonomous, and
  a Distance Sensor to line up with goals.

### 2️⃣ Wire it and generate the config

Choose a port for every motor and sensor. Then press **Put config into
my program** so your code matches your wiring exactly, the same way
VEXcode's Devices screen does on a real robot.

### 3️⃣ Practice driving (Driver Skills, 60 s)

Press **Driver Skills 60 s** in the Override practice panel and drive
with the on-screen controller, the keyboard, or a game controller:

- **R1 / R2:** arm up / down
- **L1 / L2:** pick up / let go (letting go over a goal scores it)

> 💡 The controller only works while a driver program is running, just
> like a real V5. **Driver Skills** and **Practice match** start one for
> you; in the Drive tab, press **Start driving**.

Do 5 runs and write each score in a table. Your score should climb!

### 4️⃣ Write the autonomous (Auto Skills, 60 s)

Load the example **"Override: competition template (auto scores 2
pins)"** from the Code tab. Its `autonomous()` scores the preloaded pin,
then stacks a second pin on a neutral goal. Change it to score more:

- Use `drivetrain.turn_to_heading(...)` with the Inertial Sensor. Its
  0° is the way the robot faced when it calibrated.
- Add a toggle flip, or end the autonomous next to the midfield.
- Press **Auto Skills 60 s** to test it. Run it **10 times**: a routine
  that works 9 out of 10 times beats a fancy one that works 5 out of 10.

### 5️⃣ Practice matches against the computer

Press **Practice match**. You get 15 seconds of your autonomous, then
1:45 of driver control, with live red vs. blue scoring and the
autonomous bonus. Choose the opponent:

| Opponent | What it does |
|----------|--------------|
| Easy | Slowly collects blue pins and scores them |
| Medium | Faster, also scores yellow pins and flips toggles |
| Hard | Two fast robots that flip any toggle and race you to the midfield |

Strategy ideas to try:

- Stack a **solid cup** on top of the other alliance's pin on a neutral
  goal to hide it.
- Flip a toggle **after** yellow pins are stacked in that quadrant.
- Head for the midfield with about 12 seconds left.

### 6️⃣ Record, improve, repeat

Keep a score log in your engineering notebook:

| Date | Robot version | Run | Score | What changed? | What we learned |
|------|---------------|-----|-------|---------------|-----------------|
| | | Driver Skills | | | |
| | | Auto Skills | | | |
| | | Match vs Medium | | | |

Judges love seeing this kind of testing and improving (see Lesson 16).

## Before Your First Real Competition ✅

- ☐ Read the latest official game manual and Q&A updates
- ☐ Robot fits the 18" × 18" × 18" starting size, motors within 88 W (55 W drivetrain)
- ☐ Autonomous works 9 out of 10 times **on the real field**, starting from a marked spot
- ☐ Driver has practiced at least 20 full matches (simulator + real robot)
- ☐ Batteries charged, spare battery packed, firmware updated (Lesson 4)
- ☐ Engineering notebook up to date
- ☐ Team knows its plan for each alliance partner (talk before every match!)

## How the Simulator Differs from the Real Game

- The field layout is a **practice layout**: goal and toggle positions
  are approximate, and the counts of pins and cups are close but not
  exact.
- **Scoring is simplified:** pins score both halves unless a solid cup
  is stacked above them, goals hold a fixed number of pieces, and match
  loads, the Autonomous Win Point, and the endgame contact and height
  rules aren't modeled.
- The computer opponent is simple, and it ignores most rules.
- Real robots slip, tip, and get bumped. **Always test on the real
  robot too.**
