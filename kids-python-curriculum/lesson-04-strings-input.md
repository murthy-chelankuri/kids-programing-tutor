# Lesson 4: Strings & Getting Input

## The Big Idea

So far, our programs always print the same thing every time — boring!
Real programs talk *back and forth* with the person using them. In
Python, `input()` lets your program ask a question and wait for the
person to type an answer.

We'll also learn more about **strings** (text) — how to combine them,
measure them, and reshape them.

## Analogy: A Conversation, Not a Speech

A `print()`-only program is like giving a speech — you talk, nobody
answers. Adding `input()` turns it into a conversation — you ask a
question, and wait for a reply before continuing.

## How `input()` Works

```mermaid
flowchart TD
    A["Program runs input('What is your name? ')"] --> B[Text appears on screen, cursor waits]
    B --> C[Person types an answer and presses Enter]
    C --> D[Whatever they typed is stored as a string]
    D --> E[Program continues, using that value]
```

```python
name = input("What is your name? ")
print("Nice to meet you, " + name + "!")
```

If you type `Maya` and press Enter, output:

```
What is your name? Maya
Nice to meet you, Maya!
```

## Important: `input()` Always Returns a String

Even if someone types a number, `input()` hands it to you as text. If
you need to do math with it, convert it with `int()` or `float()` —
just like in Lesson 3.

```python
age_text = input("How old are you? ")
age = int(age_text)
next_year = age + 1
print("Next year you'll be " + str(next_year) + "!")
```

## Useful String Tricks

```python
name = "python"

print(name.upper())        # PYTHON
print(name.capitalize())   # Python
print(len(name))           # 6  (number of characters)

full = "Sherlock" + " " + "Holmes"
print(full)                 # Sherlock Holmes

repeated = "ha" * 3
print(repeated)             # hahaha
```

| Trick | What it does |
|-------|--------------|
| `.upper()` | ALL CAPS |
| `.lower()` | all lowercase |
| `.capitalize()` | First letter capital |
| `len(text)` | how many characters |
| `+` | join two strings together |
| `*` | repeat a string |

## f-strings: The Easy Way to Combine Text and Variables

Instead of gluing strings with `+` and remembering `str()` everywhere,
put an `f` right before the quotes and drop variables inside `{}`:

```python
name = "Maya"
age = 10
print(f"My name is {name} and I am {age} years old.")
```

Output:

```
My name is Maya and I am 10 years old.
```

This does the `str()` conversion automatically — much cleaner than
Lesson 2 and 3's `+` gluing.

## Try It (during the lesson)

1. Ask the user's favorite color with `input()` and print it back in a
   full sentence using an f-string.
2. Ask for a number, add 100 to it, and print the result.
3. Ask for a word, then print it in all uppercase, repeated 3 times.

## 🏠 Homework

1. **Mini Mad Libs**: ask for a name, an animal, and a place using three
   `input()` calls, then print a silly sentence combining all three with
   an f-string.
2. Ask the user for their birth year, calculate their age this year
   (2026), and print it using an f-string. (Hint: convert to `int()`
   first.)
3. Ask for a sentence, then print: how many characters it has (`len`),
   and the same sentence in uppercase.
4. **Bug hunt:**
   ```python
   age = input("How old are you? ")
   birthday_age = age + 1
   print(birthday_age)
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `name = input("Name? ")`, etc., then
   `print(f"{name} the {animal} went to {place}!")`.
2. `year = int(input("Birth year? "))`, `age = 2026 - year`,
   `print(f"You are {age} years old.")`.
3. `text = input("Type a sentence: ")`, then `print(len(text))` and
   `print(text.upper())`.
4. `input()` returns a string, so `age + 1` tries to add a number to
   text and crashes with `TypeError`. Fix: `age = int(input(...))`.

</details>
