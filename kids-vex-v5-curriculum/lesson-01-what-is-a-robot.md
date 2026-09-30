# Lesson 1: What is a Robot?

## The Big Idea

A **robot** is a machine that can **sense** the world, **think** about
what it sensed, and **act** by moving. A toy car that only goes forward
when you flip a switch isn't really a robot. A car that notices a wall
and turns away by itself *is* a robot.

**VEX V5** is a robotics system: a kit of metal parts, motors, sensors,
a computer "brain," and software that lets you build and program your
own robots.

🎬 **Watch it move:**

![Animation: three circles, SENSE, THINK and ACT, light up in a loop with arrows between them](videos/animations/robot.gif)

*From the course video, [VEX V5 Robotics: Meet Rover!](videos/vex-v5-meet-rover.mp4).*

## Analogy: You Are a Robot

When you catch a ball:

1. **Sense** — your eyes see the ball coming.
2. **Think** — your brain figures out where it will land.
3. **Act** — your muscles move your hands there.

And you keep repeating this, many times a second, adjusting as the ball
gets closer. A robot does the exact same loop, just with different
parts:

| You | Robot |
|-----|-------|
| 👀 Eyes, ears, skin | Sensors (distance, color, touch) |
| 🧠 Brain | The V5 **Robot Brain** (a small computer) |
| 💪 Muscles | **Motors** |
| 🦴 Skeleton | Metal **structure** |
| 🍎 Food | **Battery** |

## The Sense → Think → Act Loop

```mermaid
flowchart LR
    S["👀 SENSE<br/>Distance sensor:<br/>wall is 10 cm away"] --> T["🧠 THINK<br/>Program: if closer<br/>than 15 cm, turn"]
    T --> A["💪 ACT<br/>Motors turn<br/>the robot"]
    A -->|"repeat, many<br/>times a second"| S
```

This loop is the heart of every robot, from a robot vacuum to a Mars
rover.

## Robots All Around You

| Robot | Sense | Think | Act |
|-------|-------|-------|-----|
| Robot vacuum | Bump sensors, cliff sensors | "Hit something? Turn." | Wheels, brushes |
| Self-driving car | Cameras, radar | "Car ahead is slowing down" | Brakes, steering |
| Mars rover | Cameras, rock sensors | "Is this rock interesting?" | Wheels, drill, arm |
| Factory robot arm | Position sensors | "Part is in place" | Joints, gripper |

## Autonomous vs. Driver Control

Robots can be controlled two ways, and VEX competitions use **both**:

```mermaid
flowchart TD
    R["🤖 Robot"] --> A["🧠 Autonomous<br/>the robot follows its program<br/>all by itself"]
    R --> D["🎮 Driver control<br/>a person drives with<br/>a controller"]
    A --> AE["Example: first 15 seconds<br/>of a VEX match"]
    D --> DE["Example: the rest<br/>of the match"]
```

## Meet the VEX Family

VEX makes robot kits for different ages. They get bigger and more
powerful as you go up:

```mermaid
flowchart LR
    A["🧸 VEX 123<br/>ages 4-7<br/>a programmable<br/>rolling robot"] --> B["🧩 VEX GO<br/>ages 8-11<br/>plastic snap parts"]
    B --> C["🔧 VEX IQ<br/>ages 8-14<br/>plastic, pin-together<br/>parts"]
    C --> D["⚙️ VEX EXP<br/>high school classes<br/>metal parts"]
    C --> E["🏆 VEX V5<br/>ages 11-18<br/>metal parts,<br/>competition level"]
```

**V5** is the most powerful. It's used in the **VEX V5 Robotics
Competition (V5RC)**, one of the biggest robotics competitions in the
world, for middle and high school students. That's where you're heading!

## What's in a V5 Kit?

```mermaid
mindmap
  root((V5 Kit))
    Control
      Robot Brain
      Battery
      Radio
      Controller
    Motion
      Smart Motors
      Gears
      Wheels
      Shafts
    Structure
      C-channels
      Screws and nuts
      Standoffs
    Sensors
      Bumper
      Distance
      Optical
      Inertial
    Software
      VEXcode V5
```

You'll meet every one of these parts in the coming lessons, starting
with **Lesson 2**, a picture guide with real photos of every part and tool.

## Meet Rover 🤖

In this course you'll build one robot, **Rover**, and keep upgrading it:

| Lessons | Rover can... |
|---------|--------------|
| 8 | Exist! (a chassis with two drive motors) |
| 10 | Drive a path by itself |
| 11 | Lift an arm and grab things with a claw |
| 12 | Be driven with a controller |
| 13–14 | Feel bumps, see distances and colors, and turn precisely |
| 17–18 | Compete in a match |

## Safety Rules 🦺

Robots are fun, and V5 motors are strong enough to pinch fingers.
These rules are not optional:

1. **Safety glasses** on when building.
2. **Brain off** before touching gears, chains, or wheels.
3. **Wheels off the ground** (robot on a box) when testing new code.
4. **Hair tied back, no loose sleeves** near moving parts.
5. **Tell a grown-up** about any damaged battery or cable.

## Start Your Engineering Notebook 📓

Get a notebook (a real paper one, with numbered pages if possible).
Engineers write down their ideas, sketches, tests, and results. In
competitions, **judges read team notebooks**, and one of the biggest
awards depends on it (Lesson 16).

For every entry:

- 📅 Write the **date** at the top.
- ✏️ Write what you did, what you tried, and what happened.
- 🖊️ Use pen, and cross out mistakes instead of erasing them. The
  mistakes are part of the story!

## Try It (during the lesson)

1. Walk around your home or school and find **three machines**. For each
   one, decide: is it a robot? What does it sense, think, and act?
2. Open your V5 kit (with a grown-up) and find: the Brain, the battery,
   the controller, and one Smart Motor. Don't plug anything in yet.
3. Make your first notebook entry: today's date, and "Goals for this
   course."

## 🏠 Homework

1. Draw the Sense → Think → Act loop for a **robot vacuum**. Label each
   part.
2. Is a TV remote a robot? Is an automatic door? Explain using sense,
   think, and act.
3. What's the difference between **autonomous** and **driver control**?
4. Write down all five safety rules from memory.
5. In your notebook, sketch a robot you'd love to build someday. What
   would it sense? What would it do?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Sense: bump sensors / cliff sensors. Think: "I bumped something, so
   back up and turn." Act: wheels turn, brushes spin. Arrow from Act back
   to Sense.
2. A TV remote isn't a robot: it doesn't sense the world or decide
   anything; it just sends a signal when you press a button. An automatic
   door is a very simple robot: it senses a person (motion sensor), thinks
   ("someone is near, open"), and acts (motor opens the door).
3. Autonomous: the robot follows its program by itself. Driver control: a
   person drives it with a controller.
4. Safety glasses; Brain off before touching moving parts; wheels off the
   ground when testing; hair tied back and no loose sleeves; tell a grown-up
   about damaged batteries or cables.
5. Any idea works! Label at least one sensor and one motor.

</details>
