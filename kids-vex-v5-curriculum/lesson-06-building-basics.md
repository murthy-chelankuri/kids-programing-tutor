# Lesson 6: Building Basics

## The Big Idea

A robot is only as good as how well it's built. A great program can't
save a robot that wobbles, rubs, or falls apart. This lesson covers the
**parts** and **tools** of V5 structure, and the **building habits**
that make a robot strong and smooth.

🎬 **Watch it move:**

![Animation: realistic pictures of a C-channel and angle, 8-32 screws, and a square shaft through a bearing flat with a shaft collar slide in one by one](videos/animations/build.gif)

## Analogy: LEGO for Engineers

V5 metal works a bit like LEGO: parts have holes spaced evenly, so
everything lines up. But instead of snapping together, pieces are held
with real **screws and nuts**, so the robot can survive crashes, pushing
matches, and being dropped (it happens!).

## The Magic Number: ½ Inch

Every hole on every V5 metal part is spaced **½ inch** (12.7 mm) apart,
center to center. That's why any part lines up with any other part.
It's also the same spacing VEX has used since the very first kits
(Lesson 3)!

```mermaid
flowchart LR
    H1(("hole")) ---|"½ inch"| H2(("hole")) ---|"½ inch"| H3(("hole")) ---|"½ inch"| H4(("hole"))
```

Builders often measure parts by **counting holes**: "a 1×2×1×25 C-channel"
means a C-channel that's 25 holes long.

## The Main Parts

> 📸 Forgotten what something looks like? **Lesson 2** has a picture of
> every part.

```mermaid
mindmap
  root((Structure parts))
    Metal
      C-channel
      Angle
      Plates
      Flat bars
    Fasteners
      8-32 screws
      Keps nuts
      Nylock nuts
    Spacing
      Standoffs
      Spacers and washers
    Motion
      Square shafts
      Bearing flats
      Shaft collars
```

| Part | What it looks like | What it's for |
|------|-------------------|---------------|
| **C-channel** | A metal strip bent into a U shape | The main "bones" of a robot. Very stiff |
| **Angle** | A strip bent into an L shape | Joining parts at right angles, light frames |
| **Plate** | A flat sheet with many holes | Bases, mounting the Brain |
| **Standoff** | A metal post with threads inside | Holding two parts apart at a fixed distance |
| **Spacer / washer** | A small plastic ring | Filling gaps on shafts, reducing rubbing |
| **Square shaft** | A long metal rod with a square cross-section | Carries turning from a motor to a wheel or gear |
| **Bearing flat** | A small plastic plate with a round hole | Lets a shaft spin smoothly through metal |
| **Shaft collar** | A small ring with a set screw | Stops parts sliding off a shaft |

### Steel vs. Aluminum

Metal parts come in **steel** (heavier, stronger, cheaper) and
**aluminum** (lighter). Many competition robots use aluminum for most of
the frame to save weight, and steel where extra strength is needed.

## Screws and Nuts

V5 uses **8-32 screws**: "8" is the size (thickness), "32" means 32
threads per inch. They come in lots of lengths, like ¼", ⅜", ½", ¾", 1",
and longer.

| Nut | Looks like | Use it when |
|-----|-----------|-------------|
| **Keps nut** | A nut with a spiky star washer attached | Most places. The star grips the metal. Easy to put on |
| **Nylock nut** | A nut with a plastic ring inside | Places that **move** or vibrate (pivots, arms). The plastic stops it loosening |

> 💡 **Picking the right length:** the screw should go all the way
> through the nut, with a thread or two poking out. Too short = the nut
> falls off. Too long = it sticks out and catches on things.

## Tools

> 📸 See **Lesson 2** for real photos of every tool below.

| Tool | What it's for |
|------|---------------|
| **Hex key (Allen wrench)** or **star driver** | Turning the screws. Check which heads your screws have: hex or star |
| **Nut driver or open wrench (11/32")** | Holding or turning the nuts |
| **Safety glasses** 🥽 | Always! |
| **Hacksaw or metal cutter + file** | Cutting metal and shafts to length (**with a grown-up**) |
| **Ruler / tape measure** | Measuring |
| **Parts tray** | Keeping tiny screws from vanishing into the carpet |

## Shafts and Bearings: How Turning Works

A motor has a **square hole** in its output. A **square shaft** slides
in, so when the motor turns, the shaft turns. Wheels and gears have
square holes too, so they turn with the shaft.

But the metal frame has holes too, and a square shaft rubbing directly
on metal is **bad**. It wears the metal and wastes motor power. So we use
**bearing flats**:

```mermaid
flowchart LR
    M["⚙️ Motor<br/>square hole"] --> S["▬ Square shaft"]
    S --> B1["⭕ Bearing flat<br/>on the frame"]
    B1 --> W["🛞 Wheel"]
    W --> B2["⭕ Bearing flat<br/>on the other side"]
    B2 --> C["🔒 Shaft collar<br/>stops it sliding out"]
```

## The Golden Rules of Building 🏅

1. **Support shafts in two places.** A shaft held at only one end bends
   and wobbles. Hold it at both ends (like a bridge, not a diving board).

   ```mermaid
   flowchart LR
       subgraph BAD["❌ Supported at one end"]
       A1["frame"] --- A2["shaft sticking out<br/>bends and wobbles"]
       end
       subgraph GOOD["✅ Supported at both ends"]
       B1["frame"] --- B2["shaft"] --- B3["frame"]
       end
   ```

2. **Use bearings** everywhere a shaft goes through metal.
3. **Nothing should rub.** Spin every wheel and gear by hand. It should
   turn **freely** and keep spinning a little. If it's stiff, find the
   rubbing and fix it (usually a missing spacer or a squeezed frame).
4. **Square it up.** Use a C-channel against the frame to check corners
   are at 90°. A crooked frame makes a robot drive crooked.
5. **Tighten, don't crush.** Tighten screws firmly, but squeezing the
   metal too hard can bend it and pinch shafts.
6. **Brace it.** If something flexes when you push it, add a cross-piece
   (a **brace**) to make a triangle or box shape. Triangles are strong!
7. **Neat wiring.** Use zip ties to keep cables away from wheels and
   gears. A cable caught in a gear gets cut.

## The Friction Test

Here's a quick test every good builder does:

```mermaid
flowchart TD
    A["Build a wheel on a shaft"] --> B["Spin it by hand"]
    B --> Q{"Does it keep<br/>spinning freely?"}
    Q -->|Yes| OK["✅ Great! Move on"]
    Q -->|No| F["🔍 Find the friction"]
    F --> F1["Missing bearing?"]
    F --> F2["Collar too tight?"]
    F --> F3["Frame squeezing the shaft?"]
    F --> F4["Shaft bent?"]
    F1 --> B
    F2 --> B
    F3 --> B
    F4 --> B
```

## Try It (during the lesson)

1. Find one of each: C-channel, angle, standoff, square shaft, bearing
   flat, shaft collar, keps nut, nylock nut.
2. Build a small "bridge": two short C-channels held apart by standoffs.
   Push down on it. Is it stiff?
3. Put a shaft through both C-channels (with bearing flats!), add a
   wheel in the middle and collars on the ends. Do the friction test.

## 🏠 Homework

1. What is the hole spacing on V5 metal? Why does it matter?
2. When would you use a **nylock** nut instead of a **keps** nut?
3. Why do we put **bearing flats** where shafts pass through metal?
4. Draw a shaft supported at one end and one supported at both ends.
   Which is better and why?
5. You spin a wheel by hand and it stops almost immediately. List three
   possible causes.
6. In your notebook, write the 7 Golden Rules of Building in your own
   words.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ½ inch (12.7 mm). Every part lines up with every other part, so
   you can combine them any way you like.
2. On things that move or vibrate, like arm pivots, because the plastic
   ring stops the nut from shaking loose.
3. So the shaft spins smoothly without rubbing on the metal, which would
   waste motor power and wear out the hole.
4. Both ends is better: it can't bend or wobble, like a bridge versus a
   diving board.
5. Missing bearing, collar squeezed too tight against a bearing, frame
   bent inward pinching the shaft, bent shaft, gear rubbing on the frame,
   missing spacer.
6. Any wording that covers: two supports, bearings, nothing rubs, square
   corners, tight but not crushed, bracing/triangles, neat wiring.

</details>
