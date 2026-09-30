# Lesson 7: Gears, Sprockets & Wheels

## The Big Idea

**Gears** let you change how fast and how strongly something turns. A
small gear driving a big gear makes things **slower but stronger**. A
big gear driving a small gear makes things **faster but weaker**. The
**gear ratio** tells you exactly how much.

**Wheels** turn spinning into moving. The **size** of the wheel decides
how far the robot travels with each turn.

🎬 **Watch it move:**

![Animation: a small 12-tooth gear turns a big 36-tooth gear slowly and strongly to lift a weight, then the big gear turns the small one super fast](videos/animations/gears.gif)

## Analogy: Bike Gears (Again!) and Stairs vs. a Ramp

Remember the bike? Gears are how the bike actually does it: the chain
connects a gear at your pedals to a gear on the back wheel.

Another way to think about it: to get to the second floor you can climb
**steep stairs** (quick, but hard work) or walk up a **long, gentle
ramp** (easy, but takes longer). The height you gain is the same. Gears
are a ramp for motors: you can make a job easier, but it takes more
turns.

## Gear Words

| Word | Meaning |
|------|---------|
| **Tooth / teeth** | The bumps around a gear's edge. Gears are named by tooth count: a "12-tooth" or **12T** gear |
| **Driving gear** | The gear attached to the motor (it does the pushing) |
| **Driven gear** | The gear being pushed (attached to the wheel or arm) |
| **Gear ratio** | Driven teeth ÷ driving teeth |
| **Mesh** | When two gears' teeth fit together properly |

V5 gears come in sizes like **12T, 36T, 60T, and 84T**.

## Small Gear → Big Gear = Slower but STRONGER

```mermaid
flowchart LR
    M["⚙️ Motor<br/>200 RPM"] --> D["🔸 12T gear<br/>(driving)"]
    D -->|"meshes with"| N["🔶 60T gear<br/>(driven)"]
    N --> A["💪 Arm<br/>40 RPM<br/>5x the torque"]
```

**Gear ratio** = driven ÷ driving = 60 ÷ 12 = **5**, written **5:1**.

- The driven gear turns **5 times slower**: 200 ÷ 5 = **40 RPM**.
- It turns with about **5 times the torque** (twisting strength).

Why? Every time the small gear turns once, it pushes 12 teeth past. The
big gear has 60 teeth, so it only turns ⅕ of the way around. The motor
had to turn 5 times to turn the big gear once. That's the "long ramp."

## Big Gear → Small Gear = FASTER but Weaker

```mermaid
flowchart LR
    M["⚙️ Motor<br/>200 RPM"] --> D["🔶 60T gear<br/>(driving)"]
    D -->|"meshes with"| N["🔸 12T gear<br/>(driven)"]
    N --> F["🏎️ Flywheel<br/>1000 RPM<br/>1/5 the torque"]
```

Gear ratio = 12 ÷ 60 = **1:5**. The driven gear spins **5 times faster**:
200 × 5 = **1000 RPM**, but with only ⅕ of the torque.

## The Gear Ratio Formula

```mermaid
flowchart TD
    R["Gear ratio = driven teeth / driving teeth"]
    R --> S["Output speed = motor speed / ratio"]
    R --> T["Output torque ≈ motor torque x ratio"]
```

| Driving | Driven | Ratio | Motor 200 RPM becomes | Torque |
|---------|--------|-------|-----------------------|--------|
| 12T | 60T | 5:1 | 40 RPM | ×5 💪 |
| 12T | 36T | 3:1 | about 67 RPM | ×3 |
| 36T | 36T | 1:1 | 200 RPM | ×1 |
| 36T | 60T | 5:3 | 120 RPM | ×1.67 |
| 60T | 36T | 3:5 | about 333 RPM | ×0.6 |
| 84T | 12T | 1:7 | 1400 RPM | ×0.14 🏎️ |

(In real life you lose a little power to friction, so the torque is a
bit lower than the math says.)

## Gears Flip Direction

When two gears mesh, they spin in **opposite directions**:

```mermaid
flowchart LR
    A["🔸 Gear A<br/>clockwise ↻"] --> B["🔶 Gear B<br/>counter-clockwise ↺"]
    B --> C["🔸 Gear C<br/>clockwise ↻"]
```

A gear in the middle that just passes motion along (like Gear B here) is
called an **idler gear**. It doesn't change the ratio, only the
direction (and fills a gap).

## Compound Gears: Multiply the Ratio

What if you need a **really** strong arm? Put two gear pairs in a row,
with a small and a big gear on the **same shaft** in the middle:

```mermaid
flowchart LR
    M["⚙️ Motor"] --> G1["12T"]
    G1 -->|"5:1"| G2["60T"]
    G2 ---|"same shaft"| G3["12T"]
    G3 -->|"5:1"| G4["60T"]
    G4 --> A["💪💪 Arm<br/>25:1 total"]
```

**Multiply** the ratios: 5 × 5 = **25:1**. A red-cartridge motor (100 RPM)
becomes 4 RPM, but with enormous strength.

## Sprockets and Chain

**Sprockets** are gears with a **chain** wrapped around them, like on a
bike. They work exactly like gears (same ratio math: driven teeth ÷
driving teeth), but:

| | Gears | Sprockets and chain |
|--|-------|---------------------|
| Distance between shafts | Must touch | Can be far apart |
| Direction | Flips | **Same** direction |
| Best for | Compact, strong | Connecting distant shafts, like front and back wheels |

## Wheels

```mermaid
mindmap
  root((V5 Wheels))
    Omni wheels
      Rollers around the edge
      Slide sideways
      Turn easily
    Traction wheels
      Rubber grip
      Hard to push sideways
      Great for pushing matches
    Mecanum wheels
      Angled rollers
      Drive in any direction
    Sizes
      2.75 inch
      3.25 inch
      4 inch
```

| Wheel | Special feature | Why use it |
|-------|----------------|-----------|
| **Omni** | Little rollers around the rim let it slide **sideways** | Robots with 4 omni wheels turn smoothly |
| **Traction** | Grippy rubber, no rollers | Harder to push around; stops the robot sliding |
| **Mecanum** | Angled rollers | Can drive sideways and diagonally (tricky to build well) |

A very common drivetrain: **omni wheels at the corners** (easy turning),
sometimes with **traction wheels in the middle** (grip).

## How Far Does One Turn Go?

One full turn of a wheel moves the robot one **circumference**: the
distance around the wheel.

**Circumference = π × diameter** (π ≈ 3.14)

| Wheel | Distance per turn |
|-------|------------------|
| 2.75" | 3.14 × 2.75 ≈ **8.6 inches** |
| 3.25" | 3.14 × 3.25 ≈ **10.2 inches** |
| 4" | 3.14 × 4 ≈ **12.6 inches** (about 319 mm) |

Remember **319 mm** for a 4" wheel. VEXcode uses it in Lesson 9!

## How Fast Will My Robot Drive?

```mermaid
flowchart LR
    A["Motor RPM"] -->|"÷ gear ratio"| B["Wheel RPM"]
    B -->|"x wheel circumference"| C["Distance per minute"]
    C -->|"÷ 60"| D["Distance per second"]
```

**Example 1:** Green motor (200 RPM), no extra gears, 4" wheels:
200 × 12.6 = 2,520 inches per minute ÷ 60 = **42 inches per second**
(about 3.5 feet per second).

**Example 2:** Blue motor (600 RPM), 36T driving 60T (ratio 5:3), 3.25"
wheels: 600 ÷ (5/3) = **360 RPM** at the wheel. 360 × 10.2 ÷ 60 ≈
**61 inches per second**. Much faster! This is a very popular
competition setup.

## Try It (during the lesson)

1. Put a 12T gear and a 60T gear on two shafts so they mesh. Mark a
   tooth on each with tape. Turn the small one 5 full times. How many
   times did the big one turn?
2. Add a third gear in a row. Watch which direction each one spins.
3. Measure how far a 4" wheel rolls in one turn. Does it match 12.6"?

## 🏠 Homework

1. Calculate the gear ratio and output speed (motor = 200 RPM):
   - a) 36T driving 84T
   - b) 84T driving 12T
   - c) 12T driving 36T, then (same shaft) 12T driving 60T
2. You need an arm strong enough to lift a heavy load. Should the
   motor's gear be **big or small**? Why?
3. How far does a robot with 3.25" wheels travel if the wheels turn
   **10 times**?
4. How fast (inches per second) is a robot with a red motor (100 RPM),
   no extra gears, and 4" wheels?
5. Why would you use sprockets and chain instead of gears?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. a) 84 ÷ 36 ≈ 2.33:1 → 200 ÷ 2.33 ≈ **86 RPM** (stronger).
   b) 12 ÷ 84 = 1:7 → 200 × 7 = **1400 RPM** (faster).
   c) (36 ÷ 12) × (60 ÷ 12) = 3 × 5 = **15:1** → 200 ÷ 15 ≈ **13 RPM**.
2. **Small** gear on the motor, driving a **big** gear on the arm. That
   makes it slower but stronger.
3. 10 × 10.2 = **102 inches** (about 8.5 feet).
4. 100 × 12.6 = 1,260 inches per minute ÷ 60 = **21 inches per second**.
5. When the shafts are far apart (like front and back wheels), or when
   you want both shafts to turn the same direction.

</details>
