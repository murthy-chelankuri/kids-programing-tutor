# Lesson 5: Making Decisions

## The Big Idea

Real life is full of decisions: "**if** it's raining, take an umbrella,
**otherwise** wear sunglasses." Programs need to make decisions too.
Python does this with `if`, `elif` ("else if"), and `else`.

## Analogy: A Choose-Your-Own-Adventure Book

In those books, you read a page, then it says "if you want to go left,
turn to page 12; if you want to go right, turn to page 30." The story
branches based on a choice. `if` statements are exactly that: "if this
is true, do this thing; otherwise, do something else."

## Booleans: True or False

Before `if`, we need **booleans** — a data type with only two possible
values: `True` or `False`. Comparisons produce booleans:

| Symbol | Meaning | Example | Result |
|--------|---------|---------|--------|
| `==` | equal to | `5 == 5` | `True` |
| `!=` | not equal to | `5 != 3` | `True` |
| `>` | greater than | `5 > 3` | `True` |
| `<` | less than | `5 < 3` | `False` |
| `>=` | greater or equal | `5 >= 5` | `True` |
| `<=` | less or equal | `5 <= 3` | `False` |

⚠️ `=` **stores** a value (Lesson 2). `==` **compares** two values. Mixing
these up is one of the most common bugs in all of programming!

```python
print(5 == 5)   # True
print(5 == 6)   # False
print(10 > 3)   # True
```

## The `if` Statement

```python
age = 12

if age >= 13:
    print("You're a teenager!")
```

Notice the **colon** `:` and the **indentation** (the 4 spaces before
`print`). Python uses indentation to know what belongs *inside* the
`if` — this is different from other languages that use `{ }`. Get the
indentation wrong, and Python will complain or behave unexpectedly.

## Decision Flow

```mermaid
flowchart TD
    A["age = 12"] --> B{Is age >= 13?}
    B -->|True| C["print('You're a teenager!')"]
    B -->|False| D[Nothing happens - program continues]
```

## `if` / `else`: Two Paths

```python
age = 12

if age >= 13:
    print("You're a teenager!")
else:
    print("You're still a kid!")
```

```mermaid
flowchart TD
    A["age = 12"] --> B{Is age >= 13?}
    B -->|True| C["print('teenager')"]
    B -->|False| D["print('still a kid')"]
```

## `if` / `elif` / `else`: Many Paths

`elif` lets you check several conditions in order — the first one that's
`True` runs, and the rest are skipped.

```python
score = 75

if score >= 90:
    print("Grade: A")
elif score >= 80:
    print("Grade: B")
elif score >= 70:
    print("Grade: C")
else:
    print("Grade: F")
```

Output: `Grade: C` (because `score` is 75: it fails the `>= 90` and
`>= 80` checks, but passes `>= 70`).

```mermaid
flowchart TD
    A["score = 75"] --> B{score >= 90?}
    B -->|False| C{score >= 80?}
    B -->|True| G["Grade: A"]
    C -->|False| D{score >= 70?}
    C -->|True| H["Grade: B"]
    D -->|True| I["Grade: C"]
    D -->|False| J["Grade: F"]
```

## Combining Conditions: `and` / `or` / `not`

```python
age = 10
has_ticket = True

if age >= 5 and has_ticket:
    print("Welcome to the roller coaster!")

if age < 5 or not has_ticket:
    print("Sorry, you can't ride.")
```

- `and` — **both** sides must be `True`.
- `or` — **at least one** side must be `True`.
- `not` — flips `True` to `False` and vice versa.

## Try It (during the lesson)

1. Ask the user's age with `input()`; print `"You can vote!"` if 18 or
   older, otherwise `"Not yet!"`.
2. Write an `if`/`elif`/`else` that prints `"hot"`, `"warm"`, or
   `"cold"` based on a `temperature` variable.
3. Use `and` to check if a number is between 1 and 10.

## 🏠 Homework

1. Write a program that asks for a password with `input()`. If it
   matches `"secret123"`, print `"Access granted"`. Otherwise print
   `"Access denied"`.
2. Write a program that asks for someone's age and prints which ticket
   price they pay: free if under 3, $5 if 3–12, $10 if 13–64, $7 if 65
   or older. Use `elif`.
3. Write a program that asks for a number and prints whether it's even
   or odd. (Hint: use `%` from Lesson 3 — a number is even if
   `number % 2 == 0`.)
4. **Bug hunt:**
   ```python
   age = 15
   if age = 15:
       print("You are fifteen!")
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `password = input("Password: ")`, then
   `if password == "secret123": ... else: ...`.
2. Chain from most specific to least: check `age < 3` first, then
   `age <= 12`, then `age <= 64`, then `else`.
3. `if number % 2 == 0: print("even") else: print("odd")`.
4. `if age = 15` uses `=` (store) instead of `==` (compare) — Python
   raises a `SyntaxError`. Fix: `if age == 15:`.

</details>
