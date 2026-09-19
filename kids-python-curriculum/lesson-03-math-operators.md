# Lesson 3: Numbers & Math

## The Big Idea

Python can do math instantly and perfectly — it's like having a
calculator built into your program. But Python also cares about **what
kind** of thing a value is (a **data type**): a number behaves
differently from text, even if they look similar.

## The Two Number Types

| Type | Name | Examples |
|------|------|----------|
| Whole numbers | `int` (integer) | `5`, `-3`, `1000` |
| Decimal numbers | `float` | `3.14`, `-0.5`, `10.0` |

```python
whole = 7
decimal = 3.5
print(whole)
print(decimal)
```

## Math Operators

| Symbol | Meaning | Example | Result |
|--------|---------|---------|--------|
| `+` | add | `5 + 2` | `7` |
| `-` | subtract | `5 - 2` | `3` |
| `*` | multiply | `5 * 2` | `10` |
| `/` | divide (always gives a decimal) | `5 / 2` | `2.5` |
| `//` | floor divide (whole number only, drops remainder) | `5 // 2` | `2` |
| `%` | modulo (the remainder) | `5 % 2` | `1` |
| `**` | exponent (power) | `5 ** 2` | `25` |

```python
print(10 + 3)   # 13
print(10 - 3)   # 7
print(10 * 3)   # 30
print(10 / 3)   # 3.3333333333333335
print(10 // 3)  # 3
print(10 % 3)   # 1
print(10 ** 2)  # 100
```

## Order of Operations (Just Like Math Class)

Python follows the same rules you learned in school: **parentheses
first, then exponents, then multiply/divide, then add/subtract** (PEMDAS).

```mermaid
flowchart TD
    A["2 + 3 * 4"] --> B{Any parentheses?}
    B -->|No| C{Any exponents **?}
    C -->|No| D["Do * and / next: 3 * 4 = 12"]
    D --> E["Now do + and -: 2 + 12 = 14"]
    E --> F["Result: 14"]
```

```python
print(2 + 3 * 4)     # 14, NOT 20 — multiplication happens first
print((2 + 3) * 4)   # 20 — parentheses force addition first
```

## The Trap: Text That Looks Like a Number

Anything in quotes is a **string** (text), even if it's digits. Strings
and numbers behave very differently with `+`:

```python
print(5 + 3)        # 8   (math addition)
print("5" + "3")     # 53  (joining text together, called concatenation)
```

`"5" + "3"` doesn't add to 8 — it glues the text `"5"` and `"3"` together
into `"53"`. This is one of the most common early bugs — always know
whether you're holding a number or a string.

## Converting Between Types

```python
age_text = "10"
age_number = int(age_text)     # turns text "10" into the number 10
print(age_number + 5)           # 15

score = 95
score_text = str(score)         # turns the number 95 into text "95"
print("Your score: " + score_text)
```

## Try It (during the lesson)

1. Print the result of `7 * 6`.
2. Predict, then check: what does `2 ** 10` print?
3. Predict, then check: what does `"3" + "3"` print? Why isn't it `6`?

## 🏠 Homework

1. Write a program that stores two numbers in variables and prints their
   sum, difference, product, and quotient (4 print lines).
2. A pizza has 8 slices. Write a program using `%` and `//` that,
   given `slices = 20` (across multiple pizzas), calculates how many
   whole pizzas that is and how many leftover slices. (Hint: `20 // 8`
   and `20 % 8`.)
3. Predict the output on paper, then run it to check:
   ```python
   print(3 + 4 * 2 - 1)
   print((3 + 4) * (2 - 1))
   print(10 % 3 + 1)
   ```
4. **Bug hunt:**
   ```python
   apples = "5"
   oranges = 3
   total = apples + oranges
   print(total)
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Example: `a = 12`, `b = 4` → sum `16`, difference `8`, product `48`,
   quotient `3.0`.
2. `whole_pizzas = 20 // 8` → `2`. `leftover = 20 % 8` → `4`.
3. Line 1: `10` (multiply first: `4*2=8`, then `3+8-1=10`).
   Line 2: `7` (parentheses first: `7 * 1 = 7`).
   Line 3: `2` (`10 % 3 = 1`, then `1 + 1 = 2`).
4. `apples` is a string `"5"` and `oranges` is an int `3` — you can't add
   a string and an int directly, Python raises a `TypeError`. Fix by
   converting: `total = int(apples) + oranges`.

</details>
