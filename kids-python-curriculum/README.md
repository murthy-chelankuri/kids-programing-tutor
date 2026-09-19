# Python for Kids — A 10-Year-Old's Curriculum

A step-by-step course that teaches a 10-year-old how to program, using
**Python** as the language. Every lesson has a plain-English explanation,
a picture (diagram) of the idea, real code to type and run, and homework
to practice before moving on.

## Who this is for

A curious 10-year-old who can read comfortably and do basic school math
(addition, subtraction, multiplication). No coding experience needed.

## What you need

- A computer (Mac, Windows, or Chromebook all work).
- **Thonny** (a free, beginner-friendly Python editor): https://thonny.org
  — or if installing software isn't possible, an online editor like
  https://replit.com or https://trinket.io works with no install.
- About 30–45 minutes per lesson, plus 15–20 minutes of homework.
- A grown-up nearby for the first few lessons, in case something looks
  scary (it never actually is).

## How to use this course

1. Do one lesson at a time — don't skip ahead, each one builds on the last.
2. Read the explanation and analogy together.
3. Look at the diagram — it shows *how the idea flows*, not just *what it is*.
4. Type the code examples yourself. **Typing it, not copy-pasting, is how
   it sticks.**
5. Do the "Try It" mini-exercise during the lesson.
6. Do the homework before the next lesson. Answers/hints are in a
   collapsed section at the bottom of each homework — try first, peek if stuck.

## The Roadmap

```mermaid
flowchart TD
    subgraph T1["Track 1: Fundamentals"]
    L1[1: Meet Python & print] --> L2[2: Variables]
    L2 --> L3[3: Numbers & Math]
    L3 --> L4[4: Strings & Input]
    L4 --> L5[5: Decisions - if/elif/else]
    L5 --> L6[6: while Loops]
    L6 --> L7[7: for Loops]
    L7 --> L8[8: Lists]
    L8 --> L9[9: Functions]
    L9 --> L10[10: Turtle Graphics]
    L10 --> L11[11: Final Project - Build a Game]
    end

    subgraph T2["Track 2: Advanced Topics"]
    L12[12: Dictionaries] --> L13[13: Error Handling]
    L13 --> L14[14: Modules & Packages]
    L14 --> L15[15: File Reading/Writing]
    L15 --> L16[16: Classes & Objects]
    L16 --> L17[17: pygame Capstone]
    end

    L11 --> L12

    style L11 fill:#ffd54f,stroke:#333,stroke-width:2px
    style L17 fill:#ffd54f,stroke:#333,stroke-width:2px
```

Track 1 covers everything needed to build real, working programs.
Track 2 is optional but recommended once Track 1 feels comfortable — it
covers the topics that turn "I can write a script" into "I can build a
proper application."

## Lessons

### Track 1: Fundamentals

| # | Lesson | Big Idea |
|---|--------|----------|
| 1 | [Meet Python](lesson-01-meet-python.md) | Programs are instructions; `print()` talks to the screen |
| 2 | [Variables](lesson-02-variables.md) | Labeled boxes that store information |
| 3 | [Numbers & Math](lesson-03-math-operators.md) | Python as a calculator; order of operations |
| 4 | [Strings & Input](lesson-04-strings-input.md) | Working with text; asking the user questions |
| 5 | [Making Decisions](lesson-05-making-decisions.md) | `if` / `elif` / `else` — teaching the computer to choose |
| 6 | [while Loops](lesson-06-while-loops.md) | Repeat "while" something is true |
| 7 | [for Loops](lesson-07-for-loops.md) | Repeat a known number of times, or over a collection |
| 8 | [Lists](lesson-08-lists.md) | Storing many things in one place |
| 9 | [Functions](lesson-09-functions.md) | Reusable recipes/machines you build yourself |
| 10 | [Turtle Graphics](lesson-10-turtle-graphics.md) | Drawing with code — everything so far, made visual |
| 11 | [Final Project](lesson-11-final-project.md) | Build a real game using every skill learned |

### Track 2: Advanced Topics

| # | Lesson | Big Idea |
|---|--------|----------|
| 12 | [Dictionaries](lesson-12-dictionaries.md) | Look up values by name instead of by position |
| 13 | [Error Handling](lesson-13-error-handling.md) | Catch problems with `try`/`except` instead of crashing |
| 14 | [Modules & Packages](lesson-14-modules-packages.md) | Borrow pre-built tools with `import` (standard library) |
| 15 | [File Reading/Writing](lesson-15-file-io.md) | Save data permanently instead of losing it on exit |
| 16 | [Classes & Objects](lesson-16-classes-objects.md) | Bundle data and behavior into your own custom "things" |
| 17 | [pygame Capstone](lesson-17-pygame-capstone.md) | Build a real, playable game using every skill learned |

## A note for the grown-up helping out

- Let the kid make mistakes and read the error message out loud — Python's
  errors usually say exactly what's wrong. Fixing an error is normal
  programming, not failure.
- Resist fixing it *for* them. Ask "what does the error say?" and "what
  line is it pointing at?" instead.
- Celebrate working code before worrying about neatness.
