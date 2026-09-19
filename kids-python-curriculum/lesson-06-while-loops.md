# Lesson 6: `while` Loops

## The Big Idea

So far every program runs each line **once**. But what if you want to
repeat something — like "keep asking for a password until they get it
right"? A `while` loop repeats a block of code **as long as** a
condition stays `True`.

## Analogy: "Keep Riding While You See a Horse Ahead"

Picture a merry-go-round where the rule is: "keep riding **while** there
is still a horse ahead of you." You don't count horses in advance — you
just keep checking "is there still one there?" before every round, and
stop the instant the answer is `False`.

## How `while` Works

```mermaid
flowchart TD
    A[Start: set up a counter] --> B{Is the condition True?}
    B -->|Yes| C[Run the loop body]
    C --> D[Update the counter]
    D --> B
    B -->|No| E[Exit the loop, continue program]
```

## Counting with `while`

```python
count = 1

while count <= 5:
    print(count)
    count = count + 1

print("Done!")
```

Output:

```
1
2
3
4
5
Done!
```

### Trace Table

| Round | `count` before check | `count <= 5`? | Action | `count` after |
|-------|----------------------|---------------|--------|----------------|
| 1 | 1 | True | print 1 | 2 |
| 2 | 2 | True | print 2 | 3 |
| 3 | 3 | True | print 3 | 4 |
| 4 | 4 | True | print 4 | 5 |
| 5 | 5 | True | print 5 | 6 |
| 6 | 6 | **False** | exit loop | — |

## The Danger: Infinite Loops

If you forget to update the counter, the condition is **always** True,
and the loop **never stops**. This is called an infinite loop.

```python
# DON'T RUN THIS - it never stops!
count = 1
while count <= 5:
    print(count)
    # forgot: count = count + 1
```

If this ever happens to you, press `Ctrl+C` (or the Stop button in
Thonny) to force it to stop.

```mermaid
flowchart TD
    A["count = 1"] --> B{count <= 5?}
    B -->|True, always!| C["print(count)"]
    C -.->|count never changes| B
```

## `while` for "Keep Going Until Something Happens"

This is where `while` really shines — when you *don't know in advance*
how many times you'll loop.

```python
password = ""

while password != "secret123":
    password = input("Enter the password: ")

print("Access granted!")
```

This keeps asking, no matter how many wrong guesses happen, until the
person finally types `secret123`.

## Try It (during the lesson)

1. Write a `while` loop that counts down from 5 to 1, then prints
   `"Liftoff!"`.
2. Write a `while` loop that keeps doubling a number starting at 1 until
   it's greater than 100, printing each value.
3. Write a `while` loop that asks "Do you want to quit? (yes/no)" and
   keeps asking until the person types `"yes"`.

## 🏠 Homework

1. Write a program that adds up the numbers 1 through 10 using a `while`
   loop and a running total variable, then prints the total (should be
   `55`).
2. Write a number-guessing helper: set `secret = 7`. Use a `while` loop
   that keeps asking `input("Guess the number: ")` (converted to `int`)
   until the guess equals `secret`, then print `"You got it!"`.
3. Write a `while` loop that prints every even number from 2 to 20.
4. **Bug hunt** (careful — this one actually runs forever if you're not
   careful; read it first, don't run it until you've found the fix):
   ```python
   count = 10
   while count > 0:
       print(count)
       count = count + 1
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `count = 5`, `while count >= 1: print(count); count = count - 1`,
   then `print("Liftoff!")` after the loop.
2. `secret = 7`, `guess = -1`, `while guess != secret: guess =
   int(input("Guess the number: "))`, then `print("You got it!")`.
3. `n = 2`, `while n <= 20: print(n); n = n + 2`.
4. The counter goes the *wrong* direction — it should count *down*
   toward 0, but `count = count + 1` makes it go up forever, so
   `count > 0` is always True. Fix: `count = count - 1`.

</details>
