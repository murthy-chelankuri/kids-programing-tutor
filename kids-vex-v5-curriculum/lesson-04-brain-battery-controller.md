# Lesson 4: The Brain, Battery, Radio & Controller

## The Big Idea

Four parts make up the V5 **control system**, the "nervous system" of
every V5 robot:

| Part | Job |
|------|-----|
| 🧠 **V5 Robot Brain** | The computer. Runs your program, connects to everything |
| 🔋 **V5 Robot Battery** | Powers the Brain and, through it, every motor |
| 📡 **V5 Robot Radio** | Talks wirelessly to the controller |
| 🎮 **V5 Controller** | How a driver steers the robot |

🎬 **Watch it move:**

![Animation: a smiling V5 Brain with Smart Ports gets cables to a motor, a sensor and the radio, and a controller sends wireless waves](videos/animations/brain.gif)

## Analogy: A Walkie-Talkie Team

Imagine a team leader (the **Brain**) in a control room. They have a
walkie-talkie (the **radio**) to talk to a scout outside (the **driver
with the controller**). They're powered by lunch (the **battery**), and
they give orders over phone lines (the **Smart Cables**) to workers (the
**motors**), who report back when the job's done.

## How It All Connects

```mermaid
flowchart LR
    BAT["🔋 Battery"] -->|"power cable"| BR["🧠 V5 Brain"]
    RAD["📡 Radio"] ---|"Smart Cable<br/>(any Smart Port)"| BR
    CT["🎮 Controller"] -.->|"wireless<br/>VEXnet or Bluetooth"| RAD
    BR ---|"Smart Cables"| M["⚙️ Smart Motors"]
    BR ---|"Smart Cables"| S["👀 Smart Sensors"]
    BR ---|"3-wire cables<br/>ports A-H"| L["🔘 3-wire devices<br/>bumpers, limit switches"]
    PC["💻 Computer or tablet"] -.->|"USB cable or<br/>wireless"| BR
```

## The V5 Robot Brain 🧠

The Brain is a box about the size of a thick paperback book, with a
**color touchscreen** on top.

```mermaid
flowchart TB
    subgraph BRAIN["🧠 V5 Robot Brain"]
    SCR["📺 Touchscreen<br/>about 4.25 inches<br/>480 x 272 pixels"]
    P["🔌 21 Smart Ports<br/>numbered 1 to 21<br/>(motors, sensors, radio)"]
    TW["🔘 8 three-wire ports<br/>lettered A to H<br/>(simple sensors)"]
    PWR["⏻ Power button"]
    USB["🔗 Micro-USB port<br/>(to your computer)"]
    SD["💾 microSD card slot"]
    BP["🔋 Battery port"]
    end
```

Important facts:

- **Smart Ports (1–21)** accept Smart Motors *and* smart sensors *and*
  the radio. Any device can go in any Smart Port. You just tell your
  program which port you used.
- **Three-wire ports (A–H)** are for simpler, older-style sensors like
  the Bumper Switch and Limit Switch (and even some older VEX sensors).
- The Brain stores **8 program slots**, so you can keep eight different
  programs on the robot and pick one from the screen.

### The Brain's Home Screen

When you turn it on (hold the power button about a second), you'll see
icons like:

| Icon | What it does |
|------|--------------|
| **Programs** | The programs you've downloaded, in slots 1–8 |
| **Devices** | Shows every plugged-in device and its data. **Great for checking wiring!** |
| **Drive** | A built-in program to test-drive a simple robot, no coding needed |
| **Settings** | Language, brightness, radio, and more |

> 💡 **Devices screen = your best debugging friend.** If a motor doesn't
> move, check here first. Is it listed? On which port? Does its
> position number change when you turn the wheel by hand?

## The V5 Robot Battery 🔋

- A rechargeable **lithium-ion** battery, about **12.8 volts**.
- Plugs into the Brain with its power cable.
- Charges with the **V5 Battery Charger**. Lights on the battery show
  how full it is when you press its button.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Charging: plug into V5 charger
    Charging --> Full: lights all on
    Full --> InRobot: plug into Brain
    InRobot --> Low: after lots of driving
    Low --> Charging: recharge
```

Battery tips:

- ⚡ **Start every competition match or test session with a full
  battery.** A low battery makes motors weaker and your autonomous less
  accurate.
- 🔌 Pull on the **plug**, never on the wire.
- 🚫 Never use a battery that's swollen, cracked, or hot. Tell a grown-up.

## The V5 Robot Radio 📡

A small square box that plugs into **any Smart Port** with a Smart Cable.
It talks to the controller using:

- **VEXnet 3.0** — used in competitions, very reliable.
- **Bluetooth** — can also connect to a phone/tablet for coding.

> 💡 Mount the radio **somewhere open and high** on the robot, not buried
> under metal. Metal blocks radio signals!

## The V5 Controller 🎮

```mermaid
flowchart TB
    subgraph CONTROLLER["🎮 V5 Controller"]
    direction TB
    TOP["Shoulder buttons: L1 L2 (left) and R1 R2 (right)"]
    LJ["🕹️ Left joystick<br/>Axis 3 = up/down<br/>Axis 4 = left/right"]
    RJ["🕹️ Right joystick<br/>Axis 2 = up/down<br/>Axis 1 = left/right"]
    LB["Arrow buttons:<br/>Up Down Left Right"]
    RB["Letter buttons:<br/>X Y A B"]
    SCR["📟 Small screen<br/>(3 lines of text)"]
    end
```

| Part | Count | Your code sees it as |
|------|-------|----------------------|
| Joysticks | 2 (4 axes) | `axis1` … `axis4`, numbers from **−100 to 100** |
| Buttons | 12 | `buttonL1`, `buttonR2`, `buttonA`, `buttonUp`... pressed or not |
| Screen | 1 | You can print messages to it |

Joystick numbers:

```mermaid
flowchart TB
    U["⬆️ pushed all the way up = 100"] --> C["⏺️ center = 0"]
    C --> D["⬇️ pushed all the way down = -100"]
```

The controller also has its own rechargeable battery (charge it with a
USB cable).

## Pairing the Controller to the Brain

The first time you use a controller with a Brain, you **pair** them:

```mermaid
sequenceDiagram
    participant C as 🎮 Controller
    participant B as 🧠 Brain
    Note over C,B: 1. Brain has radio plugged in
    C->>B: 2. Connect with a Smart Cable
    Note over B: 3. Turn on the Brain
    B-->>C: 4. They exchange IDs and pair
    Note over C,B: 5. Unplug the cable
    C-->>B: Now they talk wirelessly 📡
```

After pairing once, they'll find each other automatically every time you
turn them on. The controller's screen shows a connection icon and the
Brain's battery level.

## Keeping Firmware Up to Date

**Firmware** is the Brain's own built-in software (like a phone's
operating system). VEXcode V5 checks it when you connect the Brain by
USB, and offers to update it. **Always accept updates**, and update the
controller too (connect it by USB, same process). Competitions often
require recent firmware.

## Try It (during the lesson)

1. Charge the battery. Plug it into the Brain and turn the Brain on.
2. Plug the radio into any Smart Port. Pair the controller.
3. Plug a Smart Motor into port 1. Open **Devices** on the Brain screen.
   Turn the motor's shaft by hand and watch the position number change!
4. Unplug the motor and move it to port 12. Does the Devices screen
   notice?

## 🏠 Homework

1. How many Smart Ports does the V5 Brain have? How many three-wire
   ports? What goes in each kind?
2. You push the **left joystick** all the way **up**. Which axis changes,
   and to what number? What about all the way down?
3. Your motor isn't moving. List **three** things you'd check, starting
   with the Brain's Devices screen.
4. Why should the radio be mounted high and not under metal?
5. Draw the V5 Controller from memory in your notebook and label:
   L1, L2, R1, R2, both joysticks with their axis numbers, and the letter
   buttons.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. 21 Smart Ports (Smart Motors, smart sensors, the radio) and 8
   three-wire ports, A–H (simple sensors like bumpers and limit switches).
2. Axis 3 changes to 100. All the way down: −100.
3. Is the motor listed on the Devices screen? Is it on the port your
   program expects? Is the cable fully clicked in at both ends? Is the
   battery charged? Is something mechanically jammed?
4. Metal blocks radio signals, so the controller might lose connection.
5. Left joystick: axes 3 (up/down) and 4 (left/right). Right joystick:
   axes 2 (up/down) and 1 (left/right). Shoulder buttons L1/L2 on the left,
   R1/R2 on the right. Arrow buttons on the left, X/Y/A/B on the right.

</details>
