# Lesson 2: Variables

## The Big Idea

A **variable** is a labeled box that stores a piece of information so
you can use it later, without retyping it. Instead of writing the same
value over and over, you give it a name once, and reuse the name.

## Analogy: A Labeled Backpack Pocket

Imagine your backpack has pockets, and you put a label on each one:
"Lunch Money," "House Keys," "Snacks." You don't need to remember
*where* the $5 bill is — you just look in the pocket labeled "Lunch
Money." A variable is the same: you store a value under a name, and
Python remembers where it put it.

## Variables as Labeled Boxes

```mermaid
flowchart LR
    subgraph Memory
    A["age = 10"] -->|stored as| B[("box labeled: age<br/>contains: 10")]
    end
    C["print(age)"] --> D["Python looks in box: age"] --> E["Output: 10"]
```

## Creating a Variable

You create a variable with `=` (this means "store," not "equals" like
in math class!).

```python
age = 10
name = "Alex"
favorite_color = "blue"

print(name)
print(age)
print(favorite_color)
```

Output:

```
Alex
10
blue
```

## Variables Can Change

That's why they're called *vari*-ables — the value inside can vary
(change) over time.

```python
score = 0
print(score)

score = 5
print(score)

score = score + 1   # take what's in the box, add 1, put it back
print(score)
```

Output:

```
0
5
6
```

## Rules for Naming Variables

- Names can use letters, numbers, and underscores (`_`) — but can't
  *start* with a number.
- No spaces allowed — use `first_name`, not `first name`.
- Names are case-sensitive: `Score` and `score` are different boxes.
- Pick names that describe what's inside: `player_name` is better than `x`.

```python
player_name = "Jordan"   # good — clear what it holds
x = "Jordan"              # works, but unclear
```

## Mixing Variables with Text

```python
name = "Alex"
age = 10
print("My name is " + name + " and I am " + str(age) + " years old.")
```

Output:

```
My name is Alex and I am 10 years old.
```

Notice `str(age)` — we'll explain exactly why in Lesson 3 (it's about
data *types*), but for now: numbers need to be converted to text with
`str()` before joining them to a string with `+`.

## Try It (during the lesson)

1. Create a variable `pet_name` with your (real or imaginary) pet's name.
2. Create a variable `pet_age`.
3. Print a sentence combining both, like `My pet Rex is 3 years old.`

## 🏠 Homework

1. Create three variables: `city`, `country`, `population`. Print a
   sentence using all three.
2. Predict the output on paper first, *then* run this code to check
   yourself:
   ```python
   coins = 3
   coins = coins + 2
   coins = coins * 2
   print(coins)
   ```
3. Create a variable `favorite_number` and set it to your favorite
   number. Then write code that prints your favorite number doubled,
   without changing the original variable's printed value:
   ```python
   favorite_number = 7
   # your code here: print favorite_number doubled, but favorite_number
   # itself should still be 7 if you print it afterward
   ```
4. **Bug hunt:**
   ```python
   Name = "Sam"
   print(name)
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `city = "Austin"`, `country = "USA"`, `population = 1000000`, then
   combine with `+` and `str()` for the number.
2. `coins` becomes `3 -> 5 -> 10`. Final output: `10`.
3. `print(favorite_number * 2)` — this prints double without ever
   reassigning `favorite_number`.
4. Python is case-sensitive: `Name` and `name` are different variables.
   Either change `Name` to `name` or `print(name)` to `print(Name)`.
   Python's error `NameError: name 'name' is not defined` is a big clue.

</details>
