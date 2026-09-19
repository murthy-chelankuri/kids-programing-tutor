# Lesson 7: `for` Loops

## The Big Idea

In Lesson 6, `while` loops repeat *while* something is true — great when
you don't know how many rounds you'll need. A `for` loop is for when you
**do** know: "do this exactly 10 times" or "do this once for every item
in a collection."

## Analogy: The Merry-Go-Round, Revisited

Remember the `while` rule: "keep riding while you see a horse ahead."
The `for` loop version says instead: "ride past **every single horse**,
one by one, then stop." You're not checking a condition each time — you
already know exactly how many horses (rounds) there are.

## `range()`: Counting Made Easy

```python
for i in range(5):
    print(i)
```

Output:

```
0
1
2
3
4
```

Important: `range(5)` counts **0, 1, 2, 3, 4** — five numbers total,
starting at 0, and stopping *before* 5. This trips up almost everyone
at first!

```mermaid
flowchart TD
    A["for i in range(5):"] --> B["i = 0 -> run body"]
    B --> C["i = 1 -> run body"]
    C --> D["i = 2 -> run body"]
    D --> E["i = 3 -> run body"]
    E --> F["i = 4 -> run body"]
    F --> G["i would be 5 -> stop, range(5) only goes up to 4"]
```

## Customizing `range()`

```python
range(5)          # 0, 1, 2, 3, 4
range(1, 6)       # 1, 2, 3, 4, 5           (start, stop)
range(0, 10, 2)   # 0, 2, 4, 6, 8           (start, stop, step)
range(10, 0, -1)  # 10, 9, 8, 7, ... 1      (counting down)
```

```python
for i in range(1, 6):
    print(i)
```

Output:

```
1
2
3
4
5
```

## `for` vs `while`

| | `for` | `while` |
|---|---|---|
| Best for | You know how many times to repeat, or you're going through a collection | You don't know how many times — you repeat until something happens |
| Counter | `range()` handles it automatically | You set it up and update it yourself |
| Risk | Rare to mess up | Easy to forget the update → infinite loop |

## Looping Over Text

`for` can also loop over each character in a string:

```python
for letter in "Python":
    print(letter)
```

Output:

```
P
y
t
h
o
n
```

## Combining `for` with `if`

```python
for i in range(1, 11):
    if i % 2 == 0:
        print(f"{i} is even")
    else:
        print(f"{i} is odd")
```

## `for` Loop with a Running Total

```python
total = 0

for i in range(1, 11):
    total = total + i

print(f"The total is {total}")   # The total is 55
```

## Try It (during the lesson)

1. Print the numbers 1 through 20 using `range()`.
2. Print every multiple of 5 from 5 to 50.
3. Loop through your name letter by letter and print each letter on its
   own line.

## 🏠 Homework

1. Write a `for` loop that prints the multiplication table for 7, from
   `7 x 1 = 7` up to `7 x 12 = 84`. (Hint: use an f-string inside the
   loop.)
2. Write a `for` loop that adds up all the *even* numbers from 1 to 50
   and prints the total.
3. Write a `for` loop that counts down from 10 to 1, then prints
   `"Blast off!"` — do it with `range()` this time instead of `while`.
4. **Bug hunt:**
   ```python
   for i in range(1, 5):
       print(i)
   # Someone wanted this to print 1, 2, 3, 4, 5
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `for i in range(1, 13): print(f"7 x {i} = {7 * i}")`.
2. `total = 0`; `for i in range(1, 51): if i % 2 == 0: total = total + i`;
   then `print(total)` (answer: `650`).
3. `for i in range(10, 0, -1): print(i)`, then `print("Blast off!")`.
4. `range(1, 5)` stops *before* 5, giving only 1, 2, 3, 4. To include 5,
   use `range(1, 6)`.

</details>
