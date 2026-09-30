# Lesson 3: VEX History — From the 2006-Era Kit to V5

## The Big Idea

VEX robots didn't start out as powerful as V5. The system has gone
through **three big generations** of "control system" (the brain,
motors, and radio):

1. The **original VEX system** (the PIC Microcontroller era, mid-2000s,
   around 2004–2006 and on)
2. The **VEX Cortex** (early 2010s)
3. **VEX V5** (released around 2018–2019, and what we use today)

> ❓ **"2006 VEX V5"?** People sometimes mix these up. **In 2006 there was
> no V5 yet**: VEX robots then used the original PIC Microcontroller
> system. V5 came out more than ten years later. This lesson explains
> both, and how one grew into the other.

Knowing the history helps you understand *why* V5 is designed the way
it is. Each generation fixed the biggest problems of the one before.

## Analogy: Phones Through the Years

Think about phones:

- **Old phones:** you could call people. That's it.
- **Flip phones:** calls and texts, a tiny screen.
- **Smartphones:** a touchscreen, apps, cameras, sensors, internet.

VEX went through the same kind of jump. The 2006-era brain could run a
program and drive motors, but it had no screen, simple motors that
couldn't report anything back, and a radio a bit like a toy RC car's.
V5 is the "smartphone" version: touchscreen, smart motors that measure
themselves, and a modern digital radio.

## Timeline

```mermaid
timeline
    title VEX Robotics Through the Years
    Mid-2000s (about 2004-2006) : Original VEX Robotics Design System : PIC Microcontroller brain : 75 MHz crystal radio
    2006-2008 : VEX kits used in the FIRST Vex Challenge : Robotics Education and Competition Foundation starts : VEX Robotics Competition begins
    About 2008-2009 : VEXnet wireless upgrade for the PIC system
    About 2011 : VEX Cortex microcontroller : 393 motors : VEXnet built in
    2012 : VEX IQ launches for younger students
    About 2018-2019 : VEX V5 arrives : Smart Motors and color touchscreen
    2020s : VEX GO, VEX 123 and VEX EXP : V5 is the competition standard
```

(Exact launch dates vary a little depending on the source and on when
each part became legal for competitions, so treat these as "about.")

## Generation 1: The Original VEX System (the 2006 Era)

VEX Robotics started in the mid-2000s, created by a company called
**Innovation First**. The first kits were even sold in electronics
stores. By **2006**, schools were using VEX kits in competitions, and
the organization that runs VEX competitions today, the **Robotics
Education & Competition Foundation (RECF)**, was getting started.

```mermaid
flowchart LR
    TX["📻 Transmitter<br/>(hand controller)<br/>75 MHz crystal radio"] -.->|"radio signal"| RX["📡 Receiver"]
    RX --> PIC["🧠 PIC Microcontroller<br/>runs your program"]
    B["🔋 7.2V battery pack<br/>(rechargeable NiMH)"] --> PIC
    PIC --> M["⚙️ Motors and servos<br/>(3-wire cables)"]
    S["🔘 Simple sensors<br/>bumper, limit switch,<br/>light, ultrasonic"] --> PIC
```

What it was like to use:

| Part | 2006-era system |
|------|-----------------|
| 🧠 **Brain** | The **PIC Microcontroller**, a small box with no screen, programmed from a computer |
| ⚙️ **Motors** | Simple motors and servos, plugged in with 3-wire cables. They did what they were told but **couldn't report** how fast they were spinning or how far they'd turned |
| 📻 **Radio** | A **75 MHz crystal radio**, a lot like radio-control cars. Each robot needed a different crystal "channel" so two robots wouldn't control each other! |
| 🔋 **Power** | Rechargeable **7.2V** battery packs |
| 🔘 **Sensors** | Bumper and limit switches, a light sensor, an ultrasonic range finder, and optical shaft encoders you added separately |
| 💻 **Coding** | Tools like **easyC** (drag-and-drop C) or programming in C |
| 🔩 **Metal** | Steel parts with square holes spaced **½ inch** apart, and 8-32 screws |

> 🔩 **Something that hasn't changed:** the ½-inch hole spacing and
> 8-32 screws from the original kits are **still used in V5 today**.
> That's why lots of old VEX metal still works with new robots!

### The Big Problems of the 2006-Era System

1. **Radio interference.** Crystal channels could clash, so an event had
   to hand out crystals carefully.
2. **"Dumb" motors.** To know how far a wheel had turned, you had to add
   separate encoder sensors.
3. **No screen.** Debugging meant guessing, or plugging into a computer.

## Generation 2: VEX Cortex (the 2010s)

Around **2008–2009**, VEX added **VEXnet**, a digital Wi-Fi-style
wireless link that paired one controller to one robot automatically.
No more crystals! Then, around **2011**, the **Cortex Microcontroller**
replaced the PIC brain.

```mermaid
flowchart LR
    J["🎮 VEXnet Joystick"] -.->|"VEXnet Wi-Fi keys<br/>(auto-pairing)"| C["🧠 Cortex Microcontroller<br/>faster ARM processor"]
    B["🔋 7.2V battery"] --> C
    C --> MC["Motor Controller 29<br/>(small adapter box)"]
    MC --> M["⚙️ 393 Motors<br/>2-wire"]
    S["🔘 Sensors: encoders,<br/>gyro, potentiometer,<br/>line trackers"] --> C
```

| Upgrade | What it fixed |
|---------|---------------|
| Faster ARM processor | Programs could do more, faster |
| VEXnet wireless | Easy pairing, no crystal clashes |
| **393 motors** | Stronger motors. You could swap internal gears for more speed |
| Integrated motor encoders (add-on modules) | Could measure how far motors turned, clipped on the back |
| Programming in **ROBOTC** or **easyC** | More powerful coding tools |

Many teams competed with Cortex for years, and you might still find
Cortex parts in a club's storage bins.

### The Big Problems of the Cortex System

1. **Motors could overheat** and "trip" (shut off for a while) in the
   middle of a match.
2. **Lots of wiring:** motor controllers, separate encoder cables.
3. Still **no built-in screen**.

## Generation 3: VEX V5 (Today)

**V5** was announced around **2018** and became the standard for the
competition over the next season or two. It was a complete redesign:

```mermaid
flowchart LR
    CT["🎮 V5 Controller<br/>with its own screen"] -.->|"VEXnet 3.0 radio<br/>or Bluetooth"| R["📡 V5 Radio"]
    R --- BR["🧠 V5 Robot Brain<br/>color touchscreen<br/>21 Smart Ports"]
    BAT["🔋 V5 Li-Ion battery"] --> BR
    BR <-->|"one Smart Cable each,<br/>two-way data"| SM["⚙️ Smart Motors<br/>built-in encoder,<br/>temperature, current"]
    BR <-->|"Smart Cable"| SS["👀 Smart Sensors<br/>distance, optical,<br/>inertial, vision, GPS"]
```

The key idea is **"smart" everything**. Every motor and sensor plugs
into the Brain with one **Smart Cable** that carries data **both ways**.
The Brain doesn't just *tell* a motor what to do. The motor *answers
back*: "I've turned 360°, I'm at 45 °C, I'm working hard."

## All Three Generations Side by Side

| | 2006-era (PIC) | Cortex | **V5** |
|--|----------------|--------|--------|
| **Brain** | PIC Microcontroller | Cortex Microcontroller (ARM) | V5 Robot Brain (much faster processor) |
| **Screen** | ❌ None | ❌ None (optional add-on LCD) | ✅ Color touchscreen |
| **Motor ports** | About 8 | 10 | **21** Smart Ports (for motors *or* sensors) |
| **Motors** | Simple motors | 393 motors (swap gears inside) | **Smart Motors** with swappable gear cartridges |
| **Motor feedback** | ❌ None | Add-on encoders | ✅ Built in: position, speed, temperature, current |
| **Radio** | 75 MHz crystals | VEXnet (Wi-Fi keys) | VEXnet 3.0 + Bluetooth |
| **Battery** | 7.2V NiMH | 7.2V NiMH | Lithium-ion, about 12.8V |
| **Coding** | easyC, C | easyC, ROBOTC | **VEXcode V5** (Blocks, **Python**, C++) |
| **Metal** | ½" holes, 8-32 screws | Same | Same! ✅ |

## How the Motor Changed

This is the biggest difference, so here's a closer look:

```mermaid
flowchart TB
    subgraph OLD["2006-era and Cortex motors"]
    B1["🧠 Brain"] -->|"'spin at 50%'"| M1["⚙️ Motor"]
    M1 -.-x|"no answer back"| B1
    end
    subgraph NEW["V5 Smart Motor"]
    B2["🧠 Brain"] -->|"'spin 360 degrees at 50%'"| M2["⚙️ Smart Motor<br/>has its own<br/>tiny computer"]
    M2 -->|"'done! I'm at 360°,<br/>45 °C, using 1.2 A'"| B2
    end
```

With old motors, if a heavy load slowed the motor down, the Brain had
no idea. A V5 Smart Motor has its own tiny computer inside that keeps
checking its speed and adjusts its power to hit the target, all by
itself.

## Why This History Matters to You

- 🔩 **Old metal parts still work.** Clubs often have boxes of older
  VEX steel and aluminum that fit perfectly on your V5 robot.
- ⚠️ **Old electronics do NOT work with V5.** A Cortex, a PIC
  Microcontroller, or 393 motors can't plug into a V5 Brain. If you find
  some, they belong to an older system.
- 🔍 **Old videos and forum posts** online might be about Cortex or the
  PIC system. If you see talk about "393 motors," "Cortex," "ROBOTC," or
  "crystals," it's from an older generation, so the code and wiring won't
  match V5.
- 🏆 **The competition grew up alongside the robots.** Every year since
  the 2000s there has been a new VEX game, and V5 is the system for the
  current one.

## Try It (during the lesson)

1. Look through your kit (or a club's storage). Can you find any metal
   parts that might be older than V5? (Hint: metal is hard to date, which
   is the point! It all fits together.)
2. Look for any electronics labeled "Cortex," "PIC," or "393." If you
   find some, set them aside. They won't work with V5.
3. In your notebook, draw the timeline from this lesson in your own style.

## 🏠 Homework

1. A friend says, "My brother used VEX V5 back in 2006." What would you
   tell them, politely?
2. Name **two problems** with the 2006-era system, and explain how V5
   fixed each one.
3. What stayed the **same** from the 2006-era kits all the way to V5?
   Why is that useful?
4. Explain in your own words what makes a V5 Smart Motor "smart."
5. **Research challenge (with a grown-up):** find a video of a VEX
   competition from before 2015. What looks different from today's robots?
   Write three observations in your notebook.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. "V5 didn't exist yet in 2006. It came out around 2018–2019. In 2006,
   VEX robots used the original PIC Microcontroller system. He probably
   used that!"
2. Any two: crystal radios could interfere → V5 uses a digital radio
   that pairs automatically. Motors couldn't report back → V5 Smart
   Motors have built-in encoders and temperature sensors. No screen → V5
   Brain has a color touchscreen.
3. The ½-inch hole spacing and 8-32 screws. Old metal parts still fit new
   robots, so clubs can reuse them and nothing goes to waste.
4. It has its own tiny computer and sensors inside. It measures its own
   position, speed, temperature, and current, reports them to the Brain,
   and adjusts its own power to reach the speed or position it's asked for.
5. You might notice: different game objects, more visible wiring, older
   joysticks without screens, fewer screens on robots, different field
   designs.

</details>
