# Lesson 5: V5 Smart Motors

## The Big Idea

The **V5 Smart Motor** is what makes a V5 robot move. It's called
"smart" because it isn't just a motor. Inside is a tiny computer and
sensors that measure:

- 📐 **Position** — how far it has turned (in degrees or rotations)
- 🏎️ **Velocity** — how fast it's spinning
- 🌡️ **Temperature** — how hot it's getting
- ⚡ **Current** — how hard it's working

And you can choose between three different **gear cartridges** to make
the motor **fast** or **strong**.

🎬 **Watch it move:**

![Animation: a Smart Motor spins while its position counter climbs, then red, green and blue gear cartridges show 100, 200 and 600 RPM](videos/animations/motor.gif)

## Analogy: Bike Gears

When you ride a bike **up a steep hill**, you shift to an easy gear: your
legs spin fast, the bike goes slowly, but it's easy to push. On a flat
road, you shift to a hard gear: each push is harder, but you go **much
faster**.

A motor has the same trade-off. The gear cartridge is like choosing a
bike gear **before** the ride:

- 🔴 **Red** = hill-climbing gear: slow but very strong.
- 🟢 **Green** = middle gear: a balance of both.
- 🔵 **Blue** = racing gear: very fast but weaker.

## What's Inside a Smart Motor

```mermaid
flowchart LR
    SC["🔌 Smart Cable<br/>from the Brain"] <--> MCU["💻 Tiny computer<br/>(motor controller)"]
    MCU --> EM["⚡ Electric motor"]
    EM --> GC["⚙️ Gear cartridge<br/>red, green, or blue"]
    GC --> SH["🔩 Output shaft<br/>(square hole)"]
    EN["📐 Encoder<br/>measures turning"] --> MCU
    TS["🌡️ Temperature and<br/>current sensors"] --> MCU
```

The motor's computer keeps checking the encoder many times a second. If
you ask for 50% speed and something slows the motor down (like a heavy
arm), it automatically pushes harder to keep the speed right. This is
called **closed-loop control**, and you'll build your own version in
Lesson 15.

## The Three Gear Cartridges

| Cartridge | Gear ratio | Top speed | Strength | Good for |
|-----------|-----------|-----------|----------|----------|
| 🔴 **Red** | 36:1 | **100 RPM** | 💪💪💪 strongest | Lifting heavy arms |
| 🟢 **Green** | 18:1 | **200 RPM** | 💪💪 medium | Drivetrains, general use (comes installed) |
| 🔵 **Blue** | 6:1 | **600 RPM** | 💪 weakest | Fast drivetrains (with extra gearing), flywheels, intakes |

**RPM** means **revolutions per minute**: how many full turns the
shaft makes in one minute. 200 RPM is a bit more than 3 turns every
second.

```mermaid
flowchart LR
    R["🔴 Red 36:1<br/>100 RPM"] ---|"more speed"| G["🟢 Green 18:1<br/>200 RPM"]
    G ---|"more speed"| B["🔵 Blue 6:1<br/>600 RPM"]
    B -.->|"more strength"| G
    G -.->|"more strength"| R
```

> 💡 **You can't get both.** More speed always means less strength, and
> more strength always means less speed. This is the most important
> idea in robot building, and you'll see it again with gears in Lesson 7.

## Torque: Twisting Strength

**Torque** is the fancy word for twisting strength. When you open a
tight jar lid, you're applying torque.

- A **long** wrench makes a stuck bolt easier to turn: more torque.
- A red-cartridge motor is like a long wrench: it can twist heavy
  things, like lifting an arm with a heavy load.

A motor that doesn't have enough torque **stalls**: it tries to turn but
can't. Stalling makes the motor hot fast.

## Swapping a Cartridge

1. **Turn off the Brain** and unplug the motor.
2. Remove the screws on the motor's back cap.
3. Lift the cap off and pull out the old cartridge.
4. Drop in the new one (it only fits one way).
5. Put the cap back and screw it in. **Don't overtighten.**

You'll also tell your program which cartridge each motor has (Lesson 9),
so it can calculate speeds and distances correctly.

## Motor Direction

A motor spins **clockwise** or **counter-clockwise**. On a robot, the
left and right drive motors usually face **opposite** directions (they're
mirror images). So if both spin "forward," the robot would spin in a
circle instead of going straight!

```mermaid
flowchart TB
    subgraph TOP["Robot seen from above"]
    L["⚙️ Left motor<br/>faces left"] --- BODY["🤖 Robot body"]
    BODY --- R["⚙️ Right motor<br/>faces right<br/>must be REVERSED"]
    end
```

The fix is easy: in your code you mark one motor as **reversed**. You'll
do this in Lesson 9.

## Heat: The Motor's Enemy 🔥

Motors get warm when they work hard, especially when they **stall**
(push against something that won't move). When a Smart Motor gets too
hot, it automatically **reduces its power** to protect itself, which
makes your robot slower and weaker.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Cool
    Cool --> Warm: driving normally
    Warm --> Hot: stalling or pushing
    Hot --> PowerReduced: motor protects itself
    PowerReduced --> Cool: rest and cool down
    Warm --> Cool: rest
```

How to keep motors happy:

- ❌ Don't let the robot push against a wall for a long time.
- ❌ Don't hold a heavy arm up with the motor for ages.
- ✅ Use the right cartridge (red for heavy lifting).
- ✅ Use gears to help (Lesson 7).
- ✅ Check motor temperature on the Brain's **Devices** screen.

## The Smaller Motor

Besides the standard 11-watt Smart Motor, VEX also makes a smaller
**5.5-watt** Smart Motor, which has about half the power. It's useful
for light jobs like a small claw. This course uses the standard 11W
motor everywhere, but the code works the same for both.

## Try It (during the lesson)

1. Plug a Smart Motor into port 1 and turn on the Brain. Open **Devices**.
2. Turn the shaft by hand exactly one full turn. What does the position
   show?
3. With the Brain **off**, open a motor and look at its cartridge. What
   color is it?
4. In your notebook, write down which cartridge color each of your kit's
   motors has.

## 🏠 Homework

1. Which cartridge would you choose for each job, and why?
   - a) An arm that lifts a heavy bucket
   - b) A spinning wheel that launches balls (a flywheel)
   - c) A regular drivetrain
2. What does RPM stand for? How many turns per **second** is 600 RPM?
3. What does it mean for a motor to **stall**? Why is it bad?
4. Your robot drives in a circle when you tell both motors to go forward.
   What's the most likely reason?
5. Explain the speed vs. strength trade-off to a family member using the
   bike-gear analogy. Write down what they said.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. a) 🔴 Red: strongest, for heavy lifting. b) 🔵 Blue: fastest spinning.
   c) 🟢 Green: good balance (that's why it comes installed).
2. Revolutions per minute. 600 ÷ 60 = **10 turns per second**.
3. The motor tries to turn but can't, because the load is too heavy or it's
   pushing against something. It gets hot fast, and then it reduces its own
   power to protect itself.
4. One of the motors isn't reversed in the code. Since the motors face
   opposite directions, one must be marked reversed.
5. Any explanation where more speed means less strength, and more strength
   means less speed.

</details>
