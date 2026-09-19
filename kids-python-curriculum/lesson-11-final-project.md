# Lesson 11: Final Project — Build a Number Guessing Game

## The Big Idea

This is where everything you've learned comes together into one real
program: variables, math, strings, `input()`, `if`/`elif`/`else`,
`while` loops, `for` loops, lists, and functions. You're not learning
anything brand new here — you're **combining** tools you already have,
which is what real programmers do every day.

## The Project: "Guess the Number"

The computer picks a secret number. The player guesses. After each
guess, the game says "too high," "too low," or "correct!" — and tracks
how many guesses it took.

## Planning First: The Flow

Before writing code, always sketch out the logic. Here's the plan for
our game:

```mermaid
flowchart TD
    A[Pick a secret number] --> B[Set guess count to 0]
    B --> C[Ask the player to guess]
    C --> D[Increase guess count by 1]
    D --> E{Guess == secret?}
    E -->|Too low| F["Print: too low!"]
    F --> C
    E -->|Too high| G["Print: too high!"]
    G --> C
    E -->|Correct!| H["Print: You got it in N guesses!"]
    H --> I[End]
```

This should look familiar — it's a `while` loop (Lesson 6) with an
`if`/`elif`/`else` (Lesson 5) inside it.

## Building It Step by Step

### Step 1: Set Up the Basics

```python
import random

secret_number = random.randint(1, 100)
guess_count = 0

print("I'm thinking of a number between 1 and 100!")
```

`random.randint(1, 100)` picks a random whole number from 1 to 100 —
a new tool, but notice it's just a function you *call*, exactly like
the ones you've been using and writing all along.

### Step 2: The Guessing Loop

```python
guess = 0   # start with a value that definitely isn't the secret

while guess != secret_number:
    guess = int(input("Your guess: "))
    guess_count = guess_count + 1

    if guess < secret_number:
        print("Too low!")
    elif guess > secret_number:
        print("Too high!")
    else:
        print(f"You got it in {guess_count} guesses!")
```

### Step 3: Put It All Together

```python
import random

def play_game():
    secret_number = random.randint(1, 100)
    guess_count = 0
    guess = 0

    print("I'm thinking of a number between 1 and 100!")

    while guess != secret_number:
        guess = int(input("Your guess: "))
        guess_count = guess_count + 1

        if guess < secret_number:
            print("Too low!")
        elif guess > secret_number:
            print("Too high!")
        else:
            print(f"You got it in {guess_count} guesses!")

play_game()
```

Notice we wrapped it in a **function** (Lesson 9) called `play_game()`
— now the whole game is one reusable "machine" we could call again.

## Extending the Game (Try These!)

Once the basic game works, here are upgrades using skills from earlier
lessons:

1. **Limit guesses** — only allow 7 tries (a `for` loop instead of an
   unlimited `while`, or add an `if guess_count >= 7: break`).
2. **Track high scores with a list** (Lesson 8) — after each game,
   `append` the guess count to a list called `history`, and after
   playing a few rounds, print the best (lowest) score.
3. **Play again?** — after a game ends, `input("Play again? (yes/no)
   ")` and use a `while` loop around the whole game to loop back to
   Step 1 if they say yes.
4. **Difficulty levels** — ask the player to choose easy (1–50), medium
   (1–100), or hard (1–500) with `if`/`elif`/`else`, and adjust the
   range passed to `random.randint()`.

## 🏠 Final Homework: Make It Yours

Build the **full game with at least 2 of the 4 extensions above**. Some
starter ideas if you want a different game entirely instead:

- **Rock, Paper, Scissors** against the computer (`random.choice(["rock",
  "paper", "scissors"])`, then `if`/`elif`/`else` to decide the winner,
  inside a `while` loop that keeps playing until the user quits).
- **Mad Libs Story Generator** (from Lesson 4, but now wrapped in a
  function and looped so you can generate multiple stories in a row).
- **Times Table Quiz** — use `for` and `random` to ask 10 random
  multiplication questions, use `input()` to collect answers, and keep
  score with a variable, printing `"You got X out of 10!"` at the end.

Whatever you build, it should use **at least**:
- [ ] A variable
- [ ] Math operators
- [ ] `input()`
- [ ] `if`/`elif`/`else`
- [ ] A loop (`while` or `for`)
- [ ] A function you wrote yourself with `def`

<details>
<summary>Need a nudge? (click to expand)</summary>

Start from the completed "Guess the Number" code above — get it running
exactly as shown first. Only once it works should you add one extension
at a time, testing after each change. If something breaks, undo your
last change and try again slower — that's exactly how professional
programmers work.

</details>

## What's Next After This Lesson

You've now covered the true fundamentals shared by *every* programming
language: storing data, doing math, making decisions, repeating things,
grouping data, and writing reusable functions. That's the whole of
**Track 1**. When you're ready, **Track 2** builds directly on top of
it:

- [Lesson 12: Dictionaries](lesson-12-dictionaries.md) — labeled lists
  (pick the "index" name yourself, like a phone book).
- [Lesson 13: Error Handling](lesson-13-error-handling.md) — catch
  problems instead of crashing.
- [Lesson 14: Modules & Packages](lesson-14-modules-packages.md) —
  borrow pre-built tools instead of writing everything yourself.
- [Lesson 15: File Reading/Writing](lesson-15-file-io.md) — save data
  permanently instead of losing it when the program closes.
- [Lesson 16: Classes & Objects](lesson-16-classes-objects.md) —
  bundle data and functions together to model real things (a `Dog`
  that can `bark()`).
- [Lesson 17: pygame Capstone](lesson-17-pygame-capstone.md) — a real
  graphical game library, tying everything together.

All of those are just new tools built on the same foundation you just
learned — you're a programmer now.
