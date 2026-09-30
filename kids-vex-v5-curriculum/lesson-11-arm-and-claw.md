# Lesson 11: Arm & Claw

## The Big Idea

A drivetrain gets Rover around. An **arm** and a **claw** let it
actually *do* something: pick up objects, carry them, and put them
somewhere. Each is controlled by a **single motor**, and you'll learn
the commands for controlling one motor precisely, including how to make
an arm **hold still** in the air.

## Analogy: Your Shoulder and Hand

Your **shoulder** lifts your arm up and down: one big joint, needs lots
of strength. Your **hand** opens and closes to grab: needs to squeeze
firmly, but not crush the egg! Rover's arm motor is the shoulder, and
its claw motor is the hand.

## Rover's New Parts

```mermaid
flowchart LR
    subgraph SIDE["🤖 Rover, seen from the side"]
    direction LR
    DT["🚗 Drivetrain"] --- TOW["🗼 Tower<br/>(C-channels standing up)"]
    TOW --- AM["⚙️ Arm motor, port 8<br/>12T gear driving 84T gear<br/>(7:1, strong)"]
    AM --- ARM["💪 Arm<br/>(long C-channels)"]
    ARM --- CL["🦀 Claw<br/>⚙️ claw motor, port 3"]
    end
```

**Build tips:**

- The arm needs **torque** (Lesson 7): a small gear on the motor
  driving a big gear on the arm's shaft. 12T driving 84T gives **7:1**.
- Support the arm's shaft on **both** sides of the tower (Golden Rule 1!).
- Keep the arm **light**, and keep heavy things (like the Brain) low on
  the chassis so Rover doesn't tip over.
- Use **nylock nuts** at pivot points, since they move.
- VEX's **Clawbot** build instructions include a good arm and claw
  design you can follow.

## Configure the New Motors

Add these to your configuration block:

```python
arm_motor = Motor(Ports.PORT8, GearSetting.RATIO_18_1, False)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
```

(If your arm goes **down** when you expect up, change `False` to `True`.)

## Single-Motor Commands

| Code | What it does |
|------|--------------|
| `arm_motor.spin(FORWARD)` | Start spinning, keep going |
| `arm_motor.stop()` | Stop |
| `arm_motor.spin_for(FORWARD, 180, DEGREES)` | Spin a set amount, then stop |
| `arm_motor.spin_to_position(90, DEGREES)` | Go to an exact position |
| `arm_motor.set_velocity(40, PERCENT)` | Set the speed |
| `arm_motor.set_position(0, DEGREES)` | "Call where you are now zero" |
| `arm_motor.position(DEGREES)` | "Where are you now?" |
| `arm_motor.set_stopping(HOLD)` | How to behave when stopped (see below) |
| `claw_motor.set_timeout(2, SECONDS)` | Give up on a move after 2 seconds |
| `claw_motor.set_max_torque(50, PERCENT)` | Limit how hard it can squeeze |

## `spin_for` vs. `spin_to_position`

```mermaid
flowchart TB
    subgraph SF["spin_for(FORWARD, 90, DEGREES)"]
    A1["Starting at 30°"] --> A2["Moves 90° MORE"] --> A3["Ends at 120°"]
    end
    subgraph STP["spin_to_position(90, DEGREES)"]
    B1["Starting at 30°"] --> B2["Moves TO 90°"] --> B3["Ends at 90°"]
    end
```

- `spin_for` = "move this much **more**" (relative).
- `spin_to_position` = "go **to** this spot" (absolute).

`spin_to_position` is usually better for arms: "go to the *up*
position" works no matter where the arm started.

## Stopping Modes: What Happens When the Motor Stops?

This really matters for arms. Without the right mode, your arm will
**slowly fall down** when the motor stops!

```mermaid
stateDiagram-v2
    direction LR
    state "Motor stops" as S
    S --> Coast: COAST
    S --> Brake: BRAKE
    S --> Hold: HOLD
    Coast: Spins freely to a stop (arm falls!)
    Brake: Stops quickly (can still be pushed)
    Hold: Actively fights to stay put (arm stays up)
```

| Mode | Like... | Best for |
|------|---------|----------|
| `COAST` | Letting go of a bike's pedals | Drivetrain when you want smooth stops |
| `BRAKE` | Squeezing the bike brakes | Drivetrain, general use (the default) |
| `HOLD` | Standing on the pedals so they can't move | **Arms and lifts** that must stay in the air |

```python
arm_motor.set_stopping(HOLD)
```

> ⚠️ `HOLD` makes the motor work to hold position, which warms it up.
> Don't leave a heavy arm held up high for minutes at a time.

## Arm Positions: Measuring in Arm Degrees

The motor measures **its own** turning, but there's a 7:1 gear ratio
between the motor and the arm. So when the motor turns 7°, the arm turns
only 1°. Let's write a helper so we can think in **arm** degrees:

```python
ARM_RATIO = 7  # 84T / 12T

def arm_to(arm_degrees):
    arm_motor.spin_to_position(arm_degrees * ARM_RATIO, DEGREES)
```

Before using positions, set a **starting point**. Put the arm all the
way down, then:

```python
arm_motor.set_position(0, DEGREES)  # "down" is zero
```

Now `arm_to(0)` = down, `arm_to(45)` = halfway up, `arm_to(90)` = straight up.

## The Claw: Squeeze, But Don't Get Stuck

A claw has a problem: when it closes on an object, it **can't** reach
its target position because the object is in the way. Without a
timeout, `spin_for` would wait forever, and your program would freeze!

```mermaid
flowchart TD
    C["claw_motor.spin_for(FORWARD, 90, DEGREES)"] --> Q{"Object in the way?"}
    Q -->|No| OK["Reaches 90°, done ✅"]
    Q -->|"Yes, without timeout"| STUCK["Waits forever 😱<br/>motor overheats"]
    Q -->|"Yes, with set_timeout 1 second"| GO["Gives up after 1 second,<br/>program continues ✅"]
```

```python
claw_motor.set_timeout(1, SECONDS)
claw_motor.set_max_torque(60, PERCENT)  # firm grip, won't crush
claw_motor.set_stopping(HOLD)           # keep squeezing
```

## Full Program: Pick Up and Move a Cube

```python
from vex import *

brain = Brain()

# ---------- Rover's configuration ----------
left_motor = Motor(Ports.PORT1, GearSetting.RATIO_18_1, False)
right_motor = Motor(Ports.PORT10, GearSetting.RATIO_18_1, True)
drivetrain = DriveTrain(left_motor, right_motor, 319.19, 295, 230, MM, 1)
arm_motor = Motor(Ports.PORT8, GearSetting.RATIO_18_1, False)
claw_motor = Motor(Ports.PORT3, GearSetting.RATIO_18_1, False)
# --------------------------------------------

ARM_RATIO = 7

def arm_to(arm_degrees):
    arm_motor.spin_to_position(arm_degrees * ARM_RATIO, DEGREES)

def open_claw():
    claw_motor.spin_for(REVERSE, 90, DEGREES)

def close_claw():
    claw_motor.spin_for(FORWARD, 90, DEGREES)

# Setup
arm_motor.set_stopping(HOLD)
arm_motor.set_velocity(40, PERCENT)
arm_motor.set_position(0, DEGREES)   # arm starts down
claw_motor.set_stopping(HOLD)
claw_motor.set_timeout(1, SECONDS)
claw_motor.set_max_torque(60, PERCENT)
drivetrain.set_drive_velocity(40, PERCENT)

# The mission
open_claw()
drivetrain.drive_for(FORWARD, 300, MM)   # drive up to the cube
close_claw()                             # grab it
arm_to(45)                               # lift it
drivetrain.turn_for(RIGHT, 180, DEGREES) # turn around
drivetrain.drive_for(FORWARD, 300, MM)   # carry it
arm_to(0)                                # lower it
open_claw()                              # let go
drivetrain.drive_for(REVERSE, 150, MM)   # back away

brain.screen.print("Delivery complete! 📦")
```

```mermaid
flowchart LR
    A["🦀 Open"] --> B["⬆️ Drive 300"] --> C["🦀 Close"] --> D["💪 Arm up"]
    D --> E["↻ Turn 180"] --> F["⬆️ Drive 300"] --> G["💪 Arm down"]
    G --> H["🦀 Open"] --> I["⬇️ Back up"]
```

## Try It (during the lesson)

1. Build (or attach) the arm and claw.
2. Put the arm down, run a program that sets position to 0, then moves
   the arm to 45°, waits 2 seconds, and moves it to 0°. Does it stay up
   while waiting? Try with `COAST` and then `HOLD` to see the difference.
3. Test the claw on a small object. Does the timeout stop it getting stuck?

## 🏠 Homework

1. Program Rover to pick up an object, lift it **as high as it can**,
   wave it (arm up and down 3 times), and put it back down.
2. Your arm uses a 12T gear driving a 60T gear instead. What should
   `ARM_RATIO` be?
3. Explain the difference between `spin_for` and `spin_to_position`.
4. Why must an arm motor use `HOLD`? What happens with `COAST`?
5. Why does the claw need `set_timeout()`? What would happen without it?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```python
   close_claw()
   arm_to(90)
   for i in range(3):
       arm_to(60)
       arm_to(90)
   arm_to(0)
   open_claw()
   ```
2. 60 ÷ 12 = **5**.
3. `spin_for` moves a set amount *more* from wherever it is now.
   `spin_to_position` moves *to* an exact position, measured from wherever
   you last set zero.
4. `HOLD` actively keeps the arm in place. With `COAST`, the motor lets go
   and gravity pulls the arm down.
5. When the claw closes on an object, it can't reach its target. Without a
   timeout, the program would wait forever (freezing), and the motor would
   keep straining and overheat.

</details>
