# Lesson 8: Lists

## The Big Idea

So far, one variable holds one value. But what if you want to store your
**five** best friends' names, or **all** your game scores? A **list**
lets you store many values together, in order, under one name.

## Analogy: A Train with Numbered Cars

Think of a list as a train. Each car carries one passenger (one value),
and every car has a **number** on it, starting from **0** (not 1!). To
find a passenger, you say "check car number 2," and Python looks in that
exact car.

```mermaid
flowchart LR
    subgraph "fruits = ['apple', 'banana', 'cherry']"
    A["Car 0\napple"] --- B["Car 1\nbanana"] --- C["Car 2\ncherry"]
    end
```

## Creating a List

```python
fruits = ["apple", "banana", "cherry"]
scores = [95, 88, 76, 100]
mixed = ["Alex", 10, True]   # lists can even mix types

print(fruits)
```

Output:

```
['apple', 'banana', 'cherry']
```

## Indexing: Grabbing One Item

Lists are **zero-indexed** — the first item is at position `0`, not `1`.

```python
fruits = ["apple", "banana", "cherry"]

print(fruits[0])   # apple
print(fruits[1])   # banana
print(fruits[2])   # cherry
print(fruits[-1])  # cherry (negative index counts from the end!)
```

| Index | 0 | 1 | 2 |
|-------|---|---|---|
| Item | apple | banana | cherry |
| Negative index | -3 | -2 | -1 |

⚠️ Asking for `fruits[3]` when there are only 3 items (indexes 0, 1, 2)
gives an `IndexError: list index out of range` — a very common beginner
mistake.

## Changing an Item

```python
fruits = ["apple", "banana", "cherry"]
fruits[1] = "blueberry"
print(fruits)   # ['apple', 'blueberry', 'cherry']
```

## Adding and Removing Items

```python
fruits = ["apple", "banana"]

fruits.append("cherry")     # adds to the end
print(fruits)                # ['apple', 'banana', 'cherry']

fruits.remove("banana")     # removes that specific value
print(fruits)                # ['apple', 'cherry']

print(len(fruits))           # 2 - how many items are in the list
```

## Looping Over a List with `for`

This is where `for` loops (Lesson 7) and lists team up perfectly:

```python
fruits = ["apple", "banana", "cherry"]

for fruit in fruits:
    print(f"I like {fruit}")
```

Output:

```
I like apple
I like banana
I like cherry
```

```mermaid
flowchart TD
    A["for fruit in fruits:"] --> B["fruit = 'apple' -> run body"]
    B --> C["fruit = 'banana' -> run body"]
    C --> D["fruit = 'cherry' -> run body"]
    D --> E["No more items -> loop ends"]
```

## Checking If Something Is in a List

```python
fruits = ["apple", "banana", "cherry"]

if "banana" in fruits:
    print("Yes, we have bananas!")

if "mango" not in fruits:
    print("No mangoes here.")
```

## Try It (during the lesson)

1. Make a list of 5 of your favorite games or shows. Print the whole
   list, then print just the 3rd one.
2. Use a `for` loop to print each item in your list with its position,
   like `Item 0: ...`.
3. Add a new item to the end of your list with `.append()`, then print
   the list again.

## 🏠 Homework

1. Create a list of 5 numbers. Use a `for` loop to print each number and
   whether it's even or odd (combine Lesson 5 and Lesson 7!).
2. Create a list of your 4 best friends' names. Use a `for` loop to
   print `"Hi, <name>!"` for each one.
3. Create a list of numbers `[4, 8, 15, 16, 23, 42]`. Write a `for` loop
   that adds them all up using a running total, and prints the total.
4. **Bug hunt:**
   ```python
   colors = ["red", "green", "blue"]
   print(colors[3])
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `numbers = [3, 8, 11, 4, 7]`; loop with `for n in numbers: if n % 2
   == 0: print(f"{n} is even") else: print(f"{n} is odd")`.
2. `friends = ["Sam", "Jo", "Kai", "Mia"]`;
   `for name in friends: print(f"Hi, {name}!")`.
3. `numbers = [4, 8, 15, 16, 23, 42]`; `total = 0`;
   `for n in numbers: total = total + n`; `print(total)` → `108`.
4. `colors` has indexes `0, 1, 2` only (3 items). Asking for `colors[3]`
   is out of range — Python raises `IndexError: list index out of
   range`. The last valid index is `colors[2]` (or `colors[-1]`).

</details>
