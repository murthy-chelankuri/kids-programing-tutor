# Lesson 14: Modules & Packages

## The Big Idea

You already used `import turtle` (Lesson 10) and `import random`
(Lesson 11) without a full explanation. A **module** is a file full of
other people's already-written functions — instead of writing
everything from scratch, you can borrow tools other programmers already
built and tested. A **package** is a collection of related modules
bundled together.

## Analogy: A Toolbox You Didn't Have to Build Yourself

Imagine every time you wanted to fix something, you had to invent and
forge your own screwdriver, hammer, and wrench first. That would be
exhausting. Instead, you buy a toolbox — someone already made great
tools, tested them, and packaged them together. Python's modules are
that toolbox: `random` has tools for randomness, `math` has tools for
advanced math, `datetime` has tools for dates and time.

## Where Modules Come From

```mermaid
flowchart TD
    A[Python Standard Library] --> B["Comes built-in with Python\n(random, math, time, datetime, string...)"]
    C[Third-Party Packages] --> D["Written by other programmers,\ninstalled separately with pip\n(not covered in this lesson)"]
    B --> E[import module_name]
    E --> F[Use its functions in your code]
```

This lesson focuses on the **standard library** — modules that come
free with every Python installation, so nothing extra to install. (Later,
once you're comfortable, you can explore installing extra packages with
a tool called `pip` — but everything here works immediately, everywhere.)

## `import`: Borrowing a Toolbox

```python
import random

number = random.randint(1, 6)   # simulate a dice roll
print(number)
```

The pattern is always: `import <module_name>`, then use
`module_name.function_name(...)`.

## The `math` Module

```python
import math

print(math.sqrt(16))       # 4.0 - square root
print(math.pi)              # 3.141592653589793
print(math.floor(4.7))      # 4 - round down
print(math.ceil(4.2))       # 5 - round up
print(math.pow(2, 10))      # 1024.0 - like ** but always gives a float
```

## The `random` Module

```python
import random

print(random.randint(1, 100))          # random whole number, 1 to 100 (inclusive)
print(random.choice(["rock", "paper", "scissors"]))  # pick one item randomly
print(random.random())                  # random decimal between 0.0 and 1.0

fruits = ["apple", "banana", "cherry"]
random.shuffle(fruits)                  # shuffles the list in place
print(fruits)
```

## The `time` Module

```python
import time

print("Counting down...")
for i in range(3, 0, -1):
    print(i)
    time.sleep(1)     # pauses the program for 1 second
print("Go!")
```

## The `datetime` Module

```python
import datetime

now = datetime.datetime.now()
print(now.year)     # e.g. 2026
print(now.month)    # e.g. 9
print(now.day)       # e.g. 19
```

## Importing Just One Function (`from ... import ...`)

If you only need one tool from the toolbox, you can grab just that one,
so you don't have to type the module name every time:

```python
from random import randint

number = randint(1, 6)   # no need to write random.randint anymore
print(number)
```

## Try It (during the lesson)

1. Use `math.sqrt()` to find the square root of 144.
2. Use `random.choice()` to build a "magic 8 ball" that randomly answers
   `"Yes"`, `"No"`, or `"Ask again later"`.
3. Use `time.sleep()` to make a program print `"3... 2... 1... Go!"`
   with a 1-second pause between each.

## 🏠 Homework

1. Write a dice-rolling program: use `random.randint(1, 6)` to simulate
   rolling two dice, print both results and their total.
2. Write a program using `math` that asks for the length of a square's
   side and prints its area (`side ** 2`) and, using `math.sqrt()`, the
   side length you'd need to double that area.
3. Write a "countdown timer" using `time.sleep()` and a `for` loop
   (Lesson 7) that counts down from any number the user enters, pausing
   1 second between each number, then prints `"Time's up!"`.
4. **Bug hunt:**
   ```python
   print(randint(1, 10))
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `import random`; `d1 = random.randint(1, 6)`; `d2 =
   random.randint(1, 6)`; `print(d1, d2, d1 + d2)`.
2. `import math`; `side = int(input("Side length? "))`; `area = side **
   2`; `print(area)`; `print(math.sqrt(area * 2))`.
3. `import time`; `n = int(input("Start from? "))`; `for i in
   range(n, 0, -1): print(i); time.sleep(1)`; `print("Time's up!")`.
4. `randint` was never imported — only `import random` would make
   `random.randint(...)` work, or `from random import randint` would
   make bare `randint(...)` work. As written, Python raises
   `NameError: name 'randint' is not defined`.

</details>
