# Lesson 8: Build Rover's Drivetrain

## The Big Idea

The **drivetrain** is the part of a robot that makes it drive: the frame
(the **chassis**), the wheels, and the motors that turn them. It's the
foundation that everything else is built on, so it needs to be **strong,
square, and smooth**.

Today you'll build Rover's drivetrain: a rectangular chassis with **two
drive motors** (one per side) and **four wheels**.

> 📘 **Official build instructions:** VEX publishes free step-by-step
> build guides for its starter robots (search for **"VEX V5 Speedbot build
> instructions"** or **"V5 Clawbot build instructions"**). Following one
> of those is a great option. This lesson explains the **design** and the
> **key steps**, so you understand *why* each part is there, whichever
> guide you use.

🎬 **Watch it move:**

![Animation: Rover seen from above drives straight with both sides forward, then spins in place with one side forward and one side back](videos/animations/steer.gif)

## Analogy: Building a House

You don't build the roof first. A house starts with a solid, level
**foundation**. If it's crooked, every wall and window above it will be
crooked too. The chassis is Rover's foundation. Take your time here!

## How a Two-Motor Drivetrain Steers

Rover has no steering wheel. It steers like a tank: by spinning the left
and right sides at **different speeds**. This is called **differential
drive** (or "tank drive").

```mermaid
flowchart TD
    A["Both sides forward"] --> A2["⬆️ Drives straight forward"]
    B["Both sides backward"] --> B2["⬇️ Drives straight back"]
    C["Left forward, right backward"] --> C2["↻ Spins right, in place"]
    D["Left backward, right forward"] --> D2["↺ Spins left, in place"]
    E["Left fast, right slow"] --> E2["↪️ Curves to the right"]
```

## Rover's Design (Top View)

```mermaid
flowchart TB
    subgraph ROVER["🤖 Rover, seen from above (front at the top)"]
    direction TB
    FL["🛞 Front-left<br/>omni wheel<br/>(free spinning)"] --- FRONT["━━ front cross bar ━━"] --- FR["🛞 Front-right<br/>omni wheel<br/>(free spinning)"]
    LS["┃ Left C-channel rail ┃"] --- BRAIN["🧠 Brain + 🔋 Battery<br/>mounted in the middle"] --- RS["┃ Right C-channel rail ┃"]
    BL["🛞 Back-left wheel<br/>⚙️ LEFT MOTOR, port 1"] --- BACK["━━ back cross bar ━━"] --- BR["🛞 Back-right wheel<br/>⚙️ RIGHT MOTOR, port 10"]
    end
```

| Part | Quantity | Notes |
|------|----------|-------|
| C-channels (long) | 2 | Side rails, about 20–25 holes long |
| C-channels (short) | 2 | Front and back cross bars |
| Smart Motors (green cartridge) | 2 | One per side, driving the back wheels |
| 4" omni wheels | 4 | Omni wheels on all four corners turn smoothly |
| Square shafts | 4 | One per wheel |
| Bearing flats | 8+ | Wherever a shaft goes through metal |
| Shaft collars | 4+ | To keep wheels on |
| Screws, keps nuts, spacers | lots | |

> 📏 **Size rule:** for competitions, a robot must start inside an
> **18 × 18 × 18 inch** box. Rover will be much smaller than that, which
> leaves room for an arm later.

## The Build Order

```mermaid
flowchart TD
    S1["1️⃣ Build the rectangle frame<br/>2 rails + 2 cross bars"] --> S2["2️⃣ Check it's square"]
    S2 --> S3["3️⃣ Mount the two motors<br/>on the back of each rail"]
    S3 --> S4["4️⃣ Add shafts, bearings,<br/>wheels, collars"]
    S4 --> S5["5️⃣ Friction test every wheel"]
    S5 --> S6["6️⃣ Mount Brain, battery, radio"]
    S6 --> S7["7️⃣ Plug in cables, tidy with zip ties"]
    S7 --> S8["8️⃣ Test on the Brain's Devices screen"]
```

## Step 1–2: The Frame

1. Lay the two long C-channels side by side, open sides facing **in**.
2. Connect them at the front and back with the short C-channels, using
   **at least two screws at each corner** (one screw lets it pivot!).
3. **Check it's square:** measure diagonally corner to corner, both ways.
   If the two diagonals are the same length, your rectangle is square.

```mermaid
flowchart LR
    A["Measure diagonal 1<br/>front-left to back-right"] --> C{"Same length?"}
    B["Measure diagonal 2<br/>front-right to back-left"] --> C
    C -->|Yes| OK["✅ Square! Tighten everything"]
    C -->|No| FIX["🔧 Loosen, push into shape,<br/>measure again"]
    FIX --> A
```

## Step 3–4: Motors and Wheels

For each **back** wheel:

1. Screw the motor to the **inside** of the side rail, so its square
   output hole lines up with a hole in the rail.
2. Slide a square shaft through the motor, through a **bearing flat** on
   the rail, then through the wheel.
3. Add a spacer, then a **shaft collar** on the outside end. Tighten the
   collar's set screw so the wheel can't slide off, but not so it squeezes
   the wheel against the rail.

For each **front** wheel (no motor):

1. Put bearing flats on the rail. The shaft spins freely in them.
2. Shaft through the bearing, wheel on the outside, collars on both sides
   of the rail so the shaft can't slide.

```mermaid
flowchart LR
    MOT["⚙️ Motor<br/>inside the rail"] --> SH["▬ shaft"]
    SH --> BF["⭕ bearing flat<br/>on the rail"]
    BF --> SP["spacer"]
    SP --> WH["🛞 wheel"]
    WH --> CO["🔒 collar"]
```

## Step 5: The Friction Test

With the Brain **off**, push Rover gently across the table. It should
roll easily and in a straight line. Then lift each wheel and spin it.

> 💡 Powered wheels feel stiffer than free wheels. That's normal, because
> you're turning the motor's gears too. But they should still turn
> smoothly with no grinding or catching.

## Step 6–7: Electronics and Wiring

Mount the Brain on top of the frame (a plate helps), with the screen
facing up where you can see and tap it. Mount the battery where it's
easy to swap, and the radio **high and away from metal**.

**Rover's port plan** (use this for the whole course):

```mermaid
flowchart LR
    BR["🧠 V5 Brain"]
    BR ---|"Port 1"| LM["⚙️ Left drive motor"]
    BR ---|"Port 10"| RM["⚙️ Right drive motor"]
    BR ---|"Port 8"| ARM["⚙️ Arm motor (Lesson 11)"]
    BR ---|"Port 3"| CLAW["⚙️ Claw motor (Lesson 11)"]
    BR ---|"Port 5"| DIST["👀 Distance sensor (Lesson 13)"]
    BR ---|"Port 6"| OPT["🎨 Optical sensor (Lesson 13)"]
    BR ---|"Port 7"| INE["🧭 Inertial sensor (Lesson 14)"]
    BR ---|"Port 21"| RAD["📡 Radio"]
    BR ---|"3-wire port A"| BUMP["🔘 Bumper switch (Lesson 13)"]
```

Wiring tips:

- Push each Smart Cable in until it **clicks**, at both ends.
- Leave a little slack, but not loops that could catch on wheels.
- Zip-tie cables to the frame. Keep them **away from wheels and gears**.
- Write the port plan in your notebook, and put a small label on each
  cable if you can.

## Step 8: Test It!

1. Put Rover **on a box** so the wheels are off the table.
2. Turn on the Brain and open **Devices**. You should see motors on
   ports 1 and 10.
3. Turn each wheel by hand and check the motor position changes.
4. Try the Brain's built-in **Drive** program with the controller (it
   expects drive motors on certain ports, so check its screen for which
   ones, or wait for your own code in Lesson 12).

## Measure Rover (You'll Need This Next Lesson!)

VEXcode needs two measurements to drive accurately. Measure in
**millimeters**:

| Measurement | What it is | How to measure |
|-------------|-----------|----------------|
| **Track width** | Distance between the **left** and **right** wheels | Center of the left wheels to center of the right wheels |
| **Wheelbase** | Distance between the **front** and **back** wheels | Center of the front axle to center of the back axle |

```mermaid
flowchart LR
    L["🛞 left wheel center"] ---|"track width<br/>(example: 295 mm)"| R["🛞 right wheel center"]
    F["🛞 front axle"] ---|"wheelbase<br/>(example: 230 mm)"| B["🛞 back axle"]
```

Write them in your notebook.

## Try It (during the lesson)

Build the drivetrain! Then check each item:

- ☐ Frame is square (diagonals match)
- ☐ Every shaft goes through a bearing
- ☐ Every wheel passes the friction test
- ☐ Motors on ports 1 and 10 show up on the Devices screen
- ☐ Cables zip-tied away from wheels
- ☐ Track width and wheelbase measured and written down

## 🏠 Homework

1. In your notebook, draw Rover from above and from the side. Label the
   motors, wheels, Brain, battery, and radio.
2. Explain differential drive: how does Rover turn left **without** a
   steering wheel?
3. Why do the corners need at least **two** screws each?
4. Push Rover across the floor (Brain off). Does it roll straight? If
   not, what might be wrong?
5. What are the **track width** and **wheelbase** of your Rover?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Include all four wheels, both motors (on the back wheels), the Brain in
   the middle, and the radio mounted high.
2. The right side spins forward and the left side spins backward (or
   slower), so the robot rotates to the left.
3. With only one screw, the joint can pivot like a hinge and the frame
   won't stay square.
4. A wheel is rubbing (friction), the frame isn't square, a shaft is bent,
   or a collar is squeezing a wheel.
5. Your own measurements, in millimeters. A typical small robot has a
   track width of about 250–330 mm.

</details>
