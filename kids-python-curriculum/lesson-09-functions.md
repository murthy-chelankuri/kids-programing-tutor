# Lesson 9: Functions

## The Big Idea

You've already used functions without building your own: `print()`,
`input()`, `len()`, `range()` are all functions someone else wrote. A
**function** is a named, reusable block of code — build it once, use it
as many times as you want, just by calling its name.

## Analogy: A Vending Machine

A vending machine is a little machine: you put something in (money +
a button press), and it gives something back (a snack). You don't need
to know how it works inside — you just need to know what to give it and
what you'll get back. A function works the same way: **input in, output
out**, and the messy details are hidden inside.

## Functions as Machines

```mermaid
flowchart LR
    A[Input: name] --> B["Function: greet(name)"]
    B --> C["Output: 'Hello, name!'"]
```

## Defining a Function

```python
def greet():
    print("Hello!")
    print("Welcome to Python!")

greet()   # calling the function - this actually runs it
greet()   # call it again - runs it again
```

Output:

```
Hello!
Welcome to Python!
Hello!
Welcome to Python!
```

Defining a function (`def greet():`) doesn't run it — it just teaches
Python the recipe. The function only runs when you **call** it:
`greet()`.

## Functions with Input (Parameters)

```python
def greet(name):
    print(f"Hello, {name}!")

greet("Maya")
greet("Sam")
```

Output:

```
Hello, Maya!
Hello, Sam!
```

`name` here is called a **parameter** — a placeholder for whatever value
gets passed in when the function is called.

## Functions with Output (`return`)

`print()` just *shows* something. `return` *hands a value back* so you
can store it in a variable and use it elsewhere.

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)          # 7
print(add(10, 20))     # 30
```

```mermaid
flowchart LR
    A["add(3, 4)"] --> B["a = 3, b = 4"]
    B --> C["return a + b"]
    C --> D["gives back: 7"]
    D --> E["result = 7"]
```

## `print()` vs `return` — A Common Mix-Up

```python
def add_and_print(a, b):
    print(a + b)     # shows it, but gives nothing back

def add_and_return(a, b):
    return a + b      # gives it back, doesn't show it

x = add_and_print(3, 4)     # prints 7 on screen
print(x)                     # prints None - nothing was returned!

y = add_and_return(3, 4)    # prints nothing
print(y)                     # prints 7 - because it was returned
```

## Multiple Parameters and Default Values

```python
def introduce(name, age=10):    # age defaults to 10 if not given
    print(f"I'm {name} and I'm {age} years old.")

introduce("Alex")          # I'm Alex and I'm 10 years old.
introduce("Sam", 12)       # I'm Sam and I'm 12 years old.
```

## Why Bother? (Avoiding Repetition)

Without a function, checking if 3 different numbers are even means
repeating the same logic 3 times. With a function, write the logic
**once**:

```python
def is_even(number):
    return number % 2 == 0

print(is_even(4))    # True
print(is_even(7))    # False
print(is_even(10))   # True
```

## Try It (during the lesson)

1. Write a function `square(n)` that returns `n * n`. Test it with a
   few numbers.
2. Write a function `shout(word)` that returns the word in all capital
   letters with an exclamation point, like `"WOW!"`.
3. Write a function `is_adult(age)` that returns `True` if age is 18 or
   more, `False` otherwise.

## 🏠 Homework

1. Write a function `max_of_two(a, b)` that returns the larger of two
   numbers (use an `if`/`else` inside it).
2. Write a function `grade(score)` that returns `"A"`, `"B"`, `"C"`, or
   `"F"` based on the rules from Lesson 5, using `return` instead of
   `print`.
3. Write a function `count_vowels(word)` that returns how many vowels
   (a, e, i, o, u) are in a word. (Hint: loop through each letter with
   `for`, check `if letter in "aeiou"`, and keep a running count.)
4. **Bug hunt:**
   ```python
   def add(a, b):
       print(a + b)

   total = add(2, 3)
   print(total + 10)
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `def max_of_two(a, b): if a > b: return a else: return b`.
2. `def grade(score): if score >= 90: return "A" elif score >= 80:
   return "B" elif score >= 70: return "C" else: return "F"`.
3. `def count_vowels(word): count = 0; for letter in word: if letter in
   "aeiou": count = count + 1; return count`.
4. `add` uses `print` instead of `return`, so it gives back `None`.
   `total` becomes `None`, and `None + 10` crashes with a `TypeError`.
   Fix: change `print(a + b)` to `return a + b`.

</details>
