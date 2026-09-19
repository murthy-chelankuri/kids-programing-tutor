# Lesson 10: Turtle Graphics — Drawing with Code

## The Big Idea

Time to make everything **visual**! Python comes with a built-in module
called `turtle` that gives you a little turtle carrying a pen. You tell
it where to move and turn, and it draws a trail behind it. This lesson
uses *everything* from Lessons 1–9: variables, math, loops, and
functions — but now you can **see** the result as a picture.

## Analogy: Giving Directions to a Robot with a Marker

Imagine a robot holding a marker, standing on a piece of paper. You can
only tell it two things: "move forward N steps" and "turn M degrees."
That's it — yet with enough of those two instructions, you can draw
literally any shape.

## Setting Up

```python
import turtle

t = turtle.Turtle()   # create the turtle (the "pen")
```

`import turtle` loads Python's drawing toolkit. `t` is our turtle —
we'll give it commands.

## Basic Commands

| Command | What it does |
|---------|--------------|
| `t.forward(100)` | move forward 100 pixels, drawing a line |
| `t.backward(100)` | move backward 100 pixels |
| `t.right(90)` | turn right 90 degrees (doesn't move) |
| `t.left(90)` | turn left 90 degrees |
| `t.penup()` | lift the pen (move without drawing) |
| `t.pendown()` | put the pen back down |
| `t.color("blue")` | change the drawing color |
| `t.speed(5)` | how fast the turtle moves (1 slow – 10 fast) |

## Drawing a Square by Hand

```python
import turtle

t = turtle.Turtle()

t.forward(100)
t.right(90)
t.forward(100)
t.right(90)
t.forward(100)
t.right(90)
t.forward(100)
t.right(90)

turtle.done()
```

```mermaid
flowchart TD
    A[Start facing right] --> B["forward(100)"]
    B --> C["right(90)"]
    C --> D["forward(100)"]
    D --> E["right(90)"]
    E --> F["forward(100)"]
    F --> G["right(90)"]
    G --> H["forward(100)"]
    H --> I["right(90) - back to start, facing original direction"]
```

## The Same Square, with a `for` Loop

Notice the pattern: "forward, turn" repeated 4 times. That's exactly
what a `for` loop is for (Lesson 7)!

```python
import turtle

t = turtle.Turtle()

for i in range(4):
    t.forward(100)
    t.right(90)

turtle.done()
```

Much shorter, and if you want a bigger square, you only change one
number.

## Any Shape Is Just "Repeat, Turn by 360/sides"

To draw *any* regular shape (triangle, pentagon, hexagon...), turn by
`360 / number_of_sides` degrees each time:

```python
import turtle

t = turtle.Turtle()

sides = 6                     # try 3, 5, 6, 8...
angle = 360 / sides

for i in range(sides):
    t.forward(80)
    t.right(angle)

turtle.done()
```

This works because a full turn is always 360 degrees, no matter how
many sides the shape has — a triangle turns 120° three times, a square
turns 90° four times, a hexagon turns 60° six times. Try changing
`sides` to `3`, `5`, `8`, and even `20` (it starts looking like a
circle!).

## Turning a Shape Into a Reusable Function

Combining Lesson 9's functions with turtle:

```python
import turtle

t = turtle.Turtle()

def draw_polygon(sides, length):
    angle = 360 / sides
    for i in range(sides):
        t.forward(length)
        t.right(angle)

draw_polygon(3, 100)   # triangle
draw_polygon(4, 100)   # square
draw_polygon(8, 60)    # octagon

turtle.done()
```

## Try It (during the lesson)

1. Draw a square, then change `t.color("blue")` before drawing and see
   what happens.
2. Change `sides` in the polygon example to `10`. What shape do you get?
3. Use `t.penup()`, move somewhere else with `t.forward()`, then
   `t.pendown()` and draw a second shape without connecting it to the
   first.

## 🏠 Homework

1. Draw a 5-pointed star. (Hint: a star can be drawn with
   `for i in range(5): t.forward(150); t.right(144)` — try it and see
   why 144 works!)
2. Write a function `draw_square(t, size, color)` that sets the color
   and draws a square of the given size. Call it 3 times with different
   sizes and colors to draw 3 squares (use `penup`/`pendown` to move
   between them so they don't connect).
3. Use a `for` loop to draw a "staircase" of 5 squares, each one bigger
   than the last, moving over a bit between each (combine loops, math,
   and turtle movement).
4. **Bug hunt:**
   ```python
   import turtle
   t = turtle.Turtle()
   for i in range(4):
       t.forward(100)
       t.right(80)
   turtle.done()
   ```
   Run it — the shape doesn't close into a perfect square. Why not?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `for i in range(5): t.forward(150); t.right(144)` — a 5-pointed star
   needs to turn `360 * 2 / 5 = 144` degrees each point because it's a
   "star polygon" that wraps around the circle twice.
2. `def draw_square(t, size, color): t.color(color); for i in
   range(4): t.forward(size); t.right(90)`. Between calls, use
   `t.penup(); t.forward(150); t.pendown()` to reposition.
3. `size = 20`; `for i in range(5): draw_square-like code with size;
   size = size + 20; t.penup(); t.forward(30); t.pendown()`.
4. A square needs 4 turns of 90° to add up to 360° total (a full turn
   back to the start). `4 * 80 = 320`, not 360 — so the turtle ends up
   facing the wrong way and the shape doesn't close. Fix: use `90`, or
   whatever `360 / sides` gives you.

</details>
