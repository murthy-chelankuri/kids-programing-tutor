# Lesson 17: Advanced Capstone — A Real Game with `pygame`

## The Big Idea

`turtle` (Lesson 10) draws pictures, but it can't easily handle
keyboard controls, moving objects, or collisions at real speed. `pygame`
is a package built specifically for making games — real windows, real
graphics, real-time keyboard/mouse input, all running many times per
second. This lesson uses **everything**: variables, loops, conditionals,
functions, classes, and modules.

## Setup

`pygame` is a third-party package (Lesson 14 mentioned these exist but
didn't install one) — it doesn't come with Python, so it needs to be
installed once:

```
pip install pygame
```

Run that in Thonny's "Manage packages" tool, or in a terminal. Ask a
grown-up for help the first time — installing packages is a one-time
setup step, not something you'll do every lesson.

## The Game Loop: Pygame's Core Idea

Every pygame program is built around one repeating idea, called the
**game loop**: check for input, update positions, draw everything, and
repeat — many times per second, so it looks smooth and alive.

```mermaid
flowchart TD
    A[Start: create window, set up variables] --> B[Loop start]
    B --> C[Check for events: key presses, quitting]
    C --> D[Update positions based on input]
    D --> E[Clear the screen]
    E --> F[Draw everything in its new position]
    F --> G[Show the updated screen]
    G -->|Repeat, ~60 times per second| B
```

This is just a `while` loop (Lesson 6) that never stops until the player
quits — the exact same idea as `while True` from Lesson 13, applied to
graphics.

## A Minimal Window

```python
import pygame

pygame.init()
screen = pygame.display.set_mode((600, 400))   # width, height
pygame.display.set_caption("My First Game")

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    screen.fill((0, 0, 0))          # fill screen with black (R, G, B)
    pygame.display.flip()            # show what was just drawn

pygame.quit()
```

Run this: a black window appears that you can close with the X button.
That `for event in pygame.event.get():` block is checking "did anything
happen since last time?" (a key press, a click, closing the window).

## Drawing a Shape

```python
import pygame

pygame.init()
screen = pygame.display.set_mode((600, 400))

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    screen.fill((0, 0, 0))
    pygame.draw.circle(screen, (255, 0, 0), (300, 200), 30)  # red circle
    pygame.display.flip()

pygame.quit()
```

`(255, 0, 0)` is a color in RGB (red, green, blue), each from 0–255 —
`(300, 200)` is the x, y position, and `30` is the radius.

## Moving the Circle with the Keyboard

```python
import pygame

pygame.init()
screen = pygame.display.set_mode((600, 400))

x = 300
y = 200
speed = 5

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    keys = pygame.key.get_pressed()
    if keys[pygame.K_LEFT]:
        x = x - speed
    if keys[pygame.K_RIGHT]:
        x = x + speed
    if keys[pygame.K_UP]:
        y = y - speed
    if keys[pygame.K_DOWN]:
        y = y + speed

    screen.fill((0, 0, 0))
    pygame.draw.circle(screen, (255, 0, 0), (x, y), 30)
    pygame.display.flip()

pygame.quit()
```

Notice `x` and `y` are just variables (Lesson 2) that change (Lesson 5's
`if` checks) every trip through the loop (Lesson 6) — nothing here is a
brand-new idea, it's all familiar tools working together, just running
very fast, over and over.

## Turning the Player into a Class (Combining Lesson 16)

```python
import pygame

class Player:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.speed = 5

    def move(self, keys):
        if keys[pygame.K_LEFT]:
            self.x = self.x - self.speed
        if keys[pygame.K_RIGHT]:
            self.x = self.x + self.speed
        if keys[pygame.K_UP]:
            self.y = self.y - self.speed
        if keys[pygame.K_DOWN]:
            self.y = self.y + self.speed

    def draw(self, screen):
        pygame.draw.circle(screen, (255, 0, 0), (self.x, self.y), 30)

pygame.init()
screen = pygame.display.set_mode((600, 400))
player = Player(300, 200)

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False

    keys = pygame.key.get_pressed()
    player.move(keys)

    screen.fill((0, 0, 0))
    player.draw(screen)
    pygame.display.flip()

pygame.quit()
```

Now the player "knows" how to move and draw itself — this is the same
`Pet`/`Character` idea from Lesson 16, applied to something on screen.

## Try It (during the lesson)

1. Change the circle's color and size.
2. Change `speed` to `15` and notice the movement gets faster.
3. Add a second shape (a square using `pygame.draw.rect`) that doesn't
   move, and see the moving circle pass over it.

## 🏠 Final Advanced Homework: Build a Mini Game

Using everything above, build **one** of these (or your own idea) —
the goal is to touch loops, conditionals, functions/classes, and a
module, all in one project:

1. **Catch the Falling Object**: a square falls from the top of the
   screen at a constant speed (increase its `y` every loop); if it goes
   past the bottom, reset it to the top at a random `x` (use
   `random.randint` from Lesson 14). Move a "basket" left/right with
   arrow keys to try to catch it — check if their positions overlap.
2. **Two-Player Pong-Lite**: two rectangles (paddles) on the left and
   right edges, controlled by different keys (e.g., W/S for player 1,
   arrow keys for player 2), each moving up and down.
3. **Snake Eyes Reaction Game**: a circle appears at a random position
   every 2 seconds (`pygame.time` or a counter); clicking it (check
   mouse position against circle position) increases a score variable,
   shown with `pygame.font` text on screen.

Whatever you build, it should include:
- [ ] The game loop pattern (`while running:`)
- [ ] At least one class with its own `move()`/`draw()`-style methods
- [ ] Keyboard or mouse input changing behavior
- [ ] A variable that changes over time (position, score, or timer)
- [ ] At least one `if` condition reacting to game state (collision,
      score, boundary)

<details>
<summary>Need a nudge? (click to expand)</summary>

Start from the `Player` class example above, get it running exactly as
shown, then add **one new thing at a time** — e.g., first just make a
second shape appear, then make it move, then check for collision.
Testing after every single small change (instead of writing 40 lines
before running anything) is the single most useful habit from this
entire course.

</details>

## You've Now Covered

Variables, data types, operators, strings, conditionals, `while` and
`for` loops, lists, functions, drawing, dictionaries, error handling,
modules, file I/O, classes, and a real game framework. That is a
genuinely complete beginner-to-intermediate programming foundation —
the same core ideas carry over directly into JavaScript, Java, C++, or
any other language you learn next.
