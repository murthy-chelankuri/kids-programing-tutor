# Lesson 13: Error Handling with `try` / `except`

## The Big Idea

You've already met several crashes: `TypeError`, `IndexError`,
`KeyError`, `NameError`. Until now, any of these would stop your whole
program dead. `try` / `except` lets your program **catch** an error when
it happens and decide what to do instead of crashing — like a safety
net.

## Analogy: A Safety Net Under a Tightrope

A tightrope walker doesn't expect to fall, but there's a net underneath
just in case. If they *do* fall, the net catches them and the show
continues instead of ending in disaster. `try` is the tightrope walk;
`except` is the net.

## Without a Safety Net (Crashes)

```python
age = int(input("How old are you? "))
print(f"Next year you'll be {age + 1}")
```

If someone types `"ten"` instead of `10`, this crashes:

```
ValueError: invalid literal for int() with base 10: 'ten'
```

The whole program stops. Not great if this were a real app.

## With a Safety Net (`try` / `except`)

```python
try:
    age = int(input("How old are you? "))
    print(f"Next year you'll be {age + 1}")
except ValueError:
    print("That doesn't look like a number. Please try again!")
```

Now, typing `"ten"` prints a friendly message instead of crashing.

```mermaid
flowchart TD
    A["try: run the risky code"] --> B{Did an error happen?}
    B -->|No error| C[Continue normally after the try/except block]
    B -->|Error happened| D["except: run this instead"]
    D --> C
```

## Different Errors, Different `except` Blocks

You can catch specific error types, and even have several `except`
blocks for different problems — similar to how `elif` checks multiple
conditions:

```python
numbers = [10, 20, 30]

try:
    index = int(input("Which position (0, 1, or 2)? "))
    print(numbers[index])
except ValueError:
    print("Please type a number, not text.")
except IndexError:
    print("That position doesn't exist in the list.")
```

| You catch | When it happens |
|-----------|------------------|
| `ValueError` | Converting something that isn't a valid number, e.g. `int("ten")` |
| `IndexError` | Looking up a list position that doesn't exist (Lesson 8) |
| `KeyError` | Looking up a dictionary key that doesn't exist (Lesson 12) |
| `ZeroDivisionError` | Dividing by zero |

## Catching Any Error (Use Sparingly!)

```python
try:
    result = 10 / 0
except Exception as e:
    print(f"Something went wrong: {e}")
```

`except Exception` catches almost anything — useful when you're not
sure what might go wrong, but it's better to catch *specific* errors
when you know what to expect, so you don't accidentally hide real bugs.

## `try` / `except` / `else` / `finally`

```python
try:
    number = int(input("Enter a number: "))
except ValueError:
    print("That wasn't a valid number.")
else:
    print(f"Great, you entered {number}.")   # runs only if NO error happened
finally:
    print("Thanks for playing!")              # always runs, error or not
```

## Looping Until Valid Input (Combining Lessons 6 and 13)

A very common, very useful pattern — keep asking until the input is
actually usable:

```python
while True:
    try:
        age = int(input("How old are you? "))
        break                      # only reached if int() succeeded
    except ValueError:
        print("Please type a number!")

print(f"Got it, you are {age}.")
```

`break` immediately exits the loop — we'll use it here to escape the
`while True` loop only once a valid number is entered.

## Try It (during the lesson)

1. Write code that asks for a number and divides 100 by it, catching
   `ZeroDivisionError` if they type 0.
2. Write code that asks for a number and catches `ValueError` if they
   type letters instead.
3. Combine both into one `try` with two `except` blocks.

## 🏠 Homework

1. Write a program that asks the user to enter two numbers and divides
   the first by the second, safely handling both `ValueError` (non-number
   input) and `ZeroDivisionError` (dividing by zero) with clear messages
   for each.
2. Using the `while True` + `try`/`except`/`break` pattern above, write
   a program that keeps asking for a number between 1 and 10 until the
   user gives a valid one (catch `ValueError` for non-numbers, and use
   an `if` check for numbers outside 1–10 that prints a message and
   loops again).
3. Write a function `safe_divide(a, b)` that returns the result of
   `a / b`, but returns `None` and prints a warning instead of crashing
   if `b` is 0.
4. **Bug hunt:**
   ```python
   try:
       print(10 / 0)
   except ValueError:
       print("Caught it!")
   ```
   Run it — the program still crashes. Why didn't `except` catch it?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Wrap in one `try`, with `except ValueError:` and
   `except ZeroDivisionError:` as two separate blocks.
2. `while True: try: n = int(input(...)); if 1 <= n <= 10: break else:
   print("Out of range, try again"); except ValueError: print("Not a
   number")`.
3. `def safe_divide(a, b): try: return a / b; except
   ZeroDivisionError: print("Can't divide by zero!"); return None`.
4. Dividing by zero raises `ZeroDivisionError`, not `ValueError` — the
   `except` block only catches the error type it's told to watch for, so
   an unmatched error still crashes the program. Fix:
   `except ZeroDivisionError:`.

</details>
