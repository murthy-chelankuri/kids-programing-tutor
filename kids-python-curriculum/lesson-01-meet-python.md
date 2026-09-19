# Lesson 1: Meet Python

## The Big Idea

A **program** is just a list of instructions for a computer to follow, in
order, exactly as written — like a recipe for a robot chef. The robot
chef doesn't guess or use common sense; it does *precisely* what the
recipe says, in order, one step at a time.

**Python** is one of the languages we use to write those instructions.
When you type Python code and run it, a program called the
**interpreter** reads your instructions one line at a time and tells the
computer what to do.

## Analogy: Ordering at a Drive-Thru

Imagine talking to a drive-thru speaker that only understands one exact
phrasing. If you say "gimme a burger," it won't understand. If you say
`order("burger")` in exactly that format, it works perfectly. Python is
like that speaker — it's not being difficult, it just needs things
written in a way it understands. Once you learn its "phrasing," it will
do anything you ask.

## How Code Becomes Output

```mermaid
flowchart LR
    A[You write code] --> B[Python interpreter reads it]
    B --> C[Computer follows the instructions]
    C --> D[Output appears on screen]
```

## Your First Instruction: `print()`

`print()` tells Python "show this on the screen."

```python
print("Hello, world!")
```

Output:

```
Hello, world!
```

Notice the quotes `" "` around the text. Anything inside quotes is
called a **string** — it means "this is just text, don't try to run it
as a command."

Try changing the message:

```python
print("My name is Alex and I am learning Python!")
```

## Comments: Notes to Yourself

Anything after a `#` is a **comment** — Python ignores it completely.
Comments are notes for humans, not instructions for the computer.

```python
# This line does nothing when run - it's just a note
print("This line actually runs")
```

## Order Matters

Python runs your instructions **top to bottom**, one at a time — just
like reading a page.

```python
print("Step 1: put on shoes")
print("Step 2: tie laces")
print("Step 3: walk out the door")
```

Output:

```
Step 1: put on shoes
Step 2: tie laces
Step 3: walk out the door
```

If you swap the order of the lines, Python doesn't know it "doesn't make
sense" to tie your laces before putting shoes on — it will happily print
it in whatever order you wrote it. **The computer does exactly what you
say, not what you meant.**

## Try It (during the lesson)

Open Thonny (or your online editor) and:

1. Print your name.
2. Print your favorite animal.
3. Print a joke, on two lines, using two `print()` calls (setup, then
   punchline).

## 🏠 Homework

1. Write a program that prints your full name, your age, and your
   favorite food — three separate `print()` lines.
2. Write a program that prints the numbers 1, 2, 3 — but each on its own
   line, using three separate `print()` calls (don't worry, we'll learn
   a shortcut for this in Lesson 7!).
3. Write a program that uses `print()` to draw a small picture out of
   text, like this:
   ```
      /\_/\
     ( o.o )
      > ^ <
   ```
   (Any picture you like — a house, a robot, a cat — made of characters.)
4. **Bug hunt:** Below is broken code. Figure out what's wrong and fix
   it (type it in and see what error Python gives you first!):
   ```python
   print("This line is missing something"
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Three lines like `print("Alex")`, `print(10)`, `print("pizza")`.
2. `print(1)` then `print(2)` then `print(3)`.
3. Any text art works — the point is practicing multiple `print()` calls.
4. There's a missing closing parenthesis `)`. Fixed:
   `print("This line is missing something")`. Python's error will say
   something like `SyntaxError: unexpected EOF while parsing` or mention
   a missing `)` — reading that message is a skill we'll build all course.

</details>
