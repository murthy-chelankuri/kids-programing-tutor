# Lesson 16: VEX Competitions & the Engineering Notebook

## The Big Idea

The **VEX V5 Robotics Competition (V5RC)** is one of the largest robotics
competitions in the world, for middle and high school students. Every
year there's a **brand-new game**: a new field, new objects to score, and
new rules. Teams design, build, and program a robot to play it, then
compete at events that can lead all the way to the **VEX Robotics World
Championship**.

Winning isn't only about the robot. Judges also look at **how** you
designed it, which is recorded in your **engineering notebook**.

🎬 **Watch it move:**

![Animation: red and blue alliance robots on a competition field during a 15-second autonomous period, then driver control](videos/animations/compete.gif)

## Analogy: A Sports Season

A robotics season is a lot like a sports season:

- **Preseason:** learn the new game's rules, plan your strategy
  (like practicing plays).
- **Regular season:** local tournaments (like league games).
- **Playoffs:** the best teams qualify for state/regional championships.
- **Finals:** the World Championship.

Except in robotics you also design and build your own "athlete"!

## The Season

```mermaid
flowchart LR
    A["🎬 Spring:<br/>new game revealed<br/>at VEX Worlds"] --> B["🧠 Summer:<br/>study rules,<br/>brainstorm, build"]
    B --> C["🏟️ Fall to Winter:<br/>local tournaments"]
    C --> D["🏆 Late Winter:<br/>state or regional<br/>championships"]
    D --> E["🌍 Spring:<br/>VEX Robotics<br/>World Championship"]
    E --> A
```

Events are listed at https://www.robotevents.com, where teams also
register. (Ask a teacher, coach, or grown-up to help set up a team.)

> 🧒 **Which competition for a 12-year-old?** Middle schoolers can compete
> in **V5RC** (middle school division) with V5 robots, or in the **VEX IQ
> Robotics Competition** with the plastic IQ kits. This course prepares
> you for V5RC.

## How a Match Works

A match is played on a **12 × 12 foot** field by **two alliances**: 🔴
**red** and 🔵 **blue**. Each alliance is **two teams** working together.

```mermaid
flowchart LR
    subgraph RED["🔴 Red Alliance"]
    R1["🤖 Team A"]
    R2["🤖 Team B"]
    end
    subgraph BLUE["🔵 Blue Alliance"]
    B1["🤖 Team C"]
    B2["🤖 Team D"]
    end
    RED <-->|"compete on a<br/>12 x 12 ft field"| BLUE
```

Your alliance partner changes every match during qualification, so you
work with lots of different teams. **Being a good partner matters!**

Each match lasts **2 minutes**, split into two periods:

```mermaid
pie title A 2-minute V5RC match (in seconds)
    "Autonomous (robot on its own)" : 15
    "Driver control" : 105
```

| Period | Length | What happens |
|--------|--------|--------------|
| 🧠 **Autonomous** | 15 seconds | Robots run their programs. **No drivers touching controllers.** The alliance that scores more gets a bonus |
| 🎮 **Driver control** | 1 minute 45 seconds | Drivers take over with their controllers |

## The Tournament Day

```mermaid
flowchart TD
    I["🔍 Inspection<br/>robot checked against the rules"] --> Q["🔁 Qualification matches<br/>random partners, earn ranking points"]
    Q --> S["⏱️ Skills challenges<br/>(anytime during the day)"]
    Q --> A["🤝 Alliance selection<br/>top teams pick partners"]
    A --> E["🏆 Elimination bracket<br/>win or go home"]
    E --> AW["🎖️ Awards ceremony"]
    J["📓 Judging interviews<br/>(during the day)"] --> AW
```

1. **Inspection:** officials check your robot's size, parts, and motors.
2. **Qualification matches:** several random-partner matches that decide
   rankings.
3. **Skills Challenges:** your robot alone on the field for **60
   seconds**, to score as many points as possible:
   - **Driver Skills** — driven by you.
   - **Autonomous Coding Skills** — your program, all by itself.
4. **Alliance selection:** the top-ranked teams choose their partners.
5. **Eliminations:** alliances face off in a bracket.
6. **Judging:** judges interview teams and read notebooks.

## Robot Rules (the Basics)

Rules change every season, so **always read the current game manual**.
Rules that show up almost every year:

| Rule | Typical limit |
|------|---------------|
| 📏 **Starting size** | Must fit inside an **18" × 18" × 18"** cube at the start of a match (it can expand after) |
| ⚙️ **Motors** | A limit on total motor power (recent seasons: 88 watts, e.g. eight 11W motors) |
| 🧩 **Parts** | Mostly official VEX parts, with a few limited exceptions |
| 🧒 **Student-built** | The robot must be designed, built, and programmed **by students**. Adults can teach, but not do it for you! |
| 🛡️ **Safety** | Nothing that could damage the field or other robots |

## Awards: More Than Winning Matches

| Award | For |
|-------|-----|
| 🏆 **Excellence Award** | The top overall team: strong robot, skills, notebook, and interview. The biggest award |
| 🥇 **Tournament Champions** | The winning alliance of the elimination bracket |
| ⏱️ **Robot Skills Champion** | Highest combined Driver + Autonomous Skills score |
| 📐 **Design Award** | Best engineering design process, shown in the notebook |
| 💡 **Innovate Award** | A creative, well-documented new idea |
| 💻 **Think Award** | Best autonomous programming |
| 🎤 **Judges Award** | A team the judges found special |

Many awards can **qualify** a team for the next level, just like winning.

## The Engineering Design Process

Great teams don't just start building. They follow a process, over and
over:

```mermaid
flowchart LR
    D1["1️⃣ Define<br/>the problem"] --> D2["2️⃣ Research<br/>and brainstorm"]
    D2 --> D3["3️⃣ Choose<br/>the best idea"]
    D3 --> D4["4️⃣ Build<br/>a prototype"]
    D4 --> D5["5️⃣ Test"]
    D5 --> D6["6️⃣ Evaluate:<br/>what worked?"]
    D6 -->|"improve"| D2
```

Example for a claw:

| Step | Notebook entry |
|------|---------------|
| Define | "Our robot needs to pick up cubes that are 4 inches wide." |
| Brainstorm | Sketches of 3 ideas: a two-finger claw, a scoop, a roller intake |
| Choose | A decision table comparing speed, reliability, and difficulty (see below) |
| Build | Photos and notes about building the roller intake |
| Test | "Picked up 17 of 20 cubes. Missed 3 when cubes were tilted." |
| Evaluate | "Adding a rubber band to the rollers might grip tilted cubes." |

### A Decision Matrix

A table that scores ideas fairly. Rate each 1–5:

| Idea | Speed | Reliability | Easy to build | **Total** |
|------|-------|-------------|---------------|-----------|
| Two-finger claw | 2 | 4 | 5 | 11 |
| Scoop | 3 | 2 | 4 | 9 |
| **Roller intake** | 5 | 4 | 3 | **12 ✅** |

## The Engineering Notebook 📓

You started one in Lesson 1. Here's what makes a notebook great:

- 📅 **Dated entries**, in order, from the very start of the season.
- ✏️ **Everything**: ideas that failed, test results, sketches, and why
  you made each decision.
- 📊 **Numbers**: test results, measurements, scores.
- 🖼️ **Pictures and sketches** of designs and prototypes.
- 💻 **Code**: printouts or explanations of your programs.
- 👥 **Who** did what, and team meeting notes.
- 🎯 **Goals** and whether you met them.

Notebooks can be on paper or digital (check the current rules for
format). Judges look for the **design process**: did you think, test,
and improve, or just build something?

## Team Roles

Most teams have 2–6 members. Everyone helps with everything, but it
helps to have leads:

```mermaid
mindmap
  root((Team))
    Builder
      Mechanisms
      Repairs at events
    Programmer
      Autonomous
      Driver control code
    Driver
      Drives in matches
      Practices a lot
    Notebooker
      Documents everything
      Leads judging interview
    Strategist
      Studies the game
      Scouts other teams
```

## Being a Great Team ❤️

- 🤝 **Help other teams.** Lend a part, share a tip. Reputations matter
  (and it's the right thing to do).
- 🗣️ **Talk to your alliance partner** before every match: "What does your
  autonomous do? Where should we each go?"
- 😊 **Win and lose well.** Every team has bad matches. Learn, fix, try
  again.
- 🧒 **Students do the work.** You'll learn more, and judges can tell!

## Try It (during the lesson)

1. Find the current season's V5RC game on https://www.vexrobotics.com
   (search "V5RC game"). Watch the game reveal video.
2. Read the game manual's scoring section. How do you score points?
3. In your notebook, do a **Define** entry: what are the three most
   important things a robot needs to do in this game?

## 🏠 Homework

1. Explain the difference between an **alliance** and a **team**.
2. How long is each period of a match? What's special about the
   autonomous period?
3. Pick one task from this season's game. Brainstorm **three** different
   mechanism ideas in your notebook (with sketches!), and make a decision
   matrix.
4. Find a V5RC event near you on https://www.robotevents.com. If you can,
   go watch one with a grown-up. Many are free for spectators!
5. Why do judges care about your notebook, not just how well your robot
   scores?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. A **team** is your group and your robot. An **alliance** is two teams
   working together in a match (red or blue). Partners change during
   qualifications.
2. 15 seconds of autonomous, then 1 minute 45 seconds of driver control.
   During autonomous, robots run their programs with no human control, and
   the alliance that scores more earns a bonus.
3. Include a sketch of each idea, then score them on criteria that matter
   for *this* game (speed, reliability, how easy they are to build).
4. Event pages show the date, location, and list of registered teams.
5. The competition is about learning engineering. The notebook shows your
   process (thinking, testing, improving), which is what real engineers
   do. A great notebook can win awards even if your robot isn't the best
   scorer.

</details>
