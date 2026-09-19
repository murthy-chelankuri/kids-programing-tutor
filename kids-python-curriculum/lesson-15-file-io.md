# Lesson 15: Reading & Writing Files

## The Big Idea

Every program you've written so far forgets everything the moment it
stops running — close the program, and all your variables vanish. To
**save** information permanently (a high score, a list of names, a
diary entry), you need to write it to a **file** on the computer's
storage, and later **read** it back.

## Analogy: A Notebook vs. Your Memory

Your program's variables are like thoughts in your head — the moment
you stop thinking about them (close the program), they're gone. A file
is like writing something down in a notebook — it's still there
tomorrow, next week, even after you turn the computer off.

## Writing to a File

```python
file = open("diary.txt", "w")   # "w" = write mode (creates or overwrites the file)
file.write("Today I learned about files!\n")
file.write("It was pretty cool.\n")
file.close()                     # always close the file when done
```

Run this once, and a real file called `diary.txt` appears next to your
Python program, containing:

```
Today I learned about files!
It was pretty cool.
```

Notice `\n` — that's a special character meaning "start a new line,"
since `write()` doesn't add line breaks automatically the way `print()`
does.

## Reading From a File

```python
file = open("diary.txt", "r")   # "r" = read mode
contents = file.read()
file.close()

print(contents)
```

## The Safer Way: `with open(...)`

Forgetting `file.close()` can cause problems (the file might not save
properly). Using `with` automatically closes the file for you, even if
something goes wrong in between:

```python
with open("diary.txt", "w") as file:
    file.write("Today I learned about files!\n")
    file.write("It was pretty cool.\n")
# file is automatically closed here, even if an error happened above
```

```python
with open("diary.txt", "r") as file:
    contents = file.read()

print(contents)
```

```mermaid
flowchart TD
    A["with open('diary.txt', 'w') as file:"] --> B[File is opened]
    B --> C[Code inside the 'with' block runs]
    C --> D[File is automatically closed]
    D --> E[Program continues safely]
```

## Reading Line by Line

```python
with open("diary.txt", "r") as file:
    for line in file:
        print("Line:", line.strip())
```

`.strip()` removes the extra `\n` at the end of each line so it doesn't
print a blank line after it.

## File Modes

| Mode | Meaning |
|------|---------|
| `"r"` | read (file must already exist, or you get an error) |
| `"w"` | write (creates the file if missing, **erases** existing contents first) |
| `"a"` | append (adds to the end, keeps existing contents) |

```python
with open("diary.txt", "a") as file:
    file.write("One more entry, added later.\n")
```

## Combining with `try`/`except` (Lesson 13)

Reading a file that doesn't exist raises `FileNotFoundError` — a perfect
place to use what you learned last lesson:

```python
try:
    with open("scores.txt", "r") as file:
        contents = file.read()
        print(contents)
except FileNotFoundError:
    print("No score file yet — starting fresh!")
```

## A Real Example: Saving High Scores

```python
def save_score(name, score):
    with open("scores.txt", "a") as file:
        file.write(f"{name}: {score}\n")

def show_scores():
    try:
        with open("scores.txt", "r") as file:
            print(file.read())
    except FileNotFoundError:
        print("No scores yet!")

save_score("Alex", 95)
save_score("Maya", 88)
show_scores()
```

Output:

```
Alex: 95
Maya: 88
```

Run the program again (without deleting `scores.txt`), and it keeps
adding to the same file — the scores survive even after the program
closes.

## Try It (during the lesson)

1. Write a file called `notes.txt` containing 3 lines of your choice.
2. Read the file back and print its contents.
3. Append a 4th line without erasing the first 3, then read and print
   the whole file again.

## 🏠 Homework

1. Write a program that asks the user for 5 favorite movies (using
   `input()` in a `for` loop) and saves each one to `movies.txt`, one
   per line.
2. Write a program that reads `movies.txt` back and prints each movie
   with a number in front, like `1. Movie Name` (Hint: combine
   `enumerate()` — look it up, or just use a counter variable like in
   Lesson 6/7).
3. Write a `save_score(name, score)` and `show_scores()` pair of
   functions like the example above, then call `save_score` three times
   with different names/scores and call `show_scores()` once at the end.
4. **Bug hunt:**
   ```python
   with open("secrets.txt", "r") as file:
       print(file.read())
   ```
   This crashes the first time you run it, on a fresh computer. Why,
   and how would you fix it using something from Lesson 13?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `for i in range(5): movie = input("Favorite movie: "); with
   open("movies.txt", "a") as file: file.write(movie + "\n")` (open
   inside or outside the loop both work, but opening in `"a"` mode
   each time avoids overwriting).
2. `with open("movies.txt", "r") as file: count = 1; for line in file:
   print(f"{count}. {line.strip()}"); count = count + 1`.
3. Same shape as the `save_score`/`show_scores` example — just reuse it
   directly.
4. `"r"` mode requires the file to already exist — if `secrets.txt`
   was never created, Python raises `FileNotFoundError`. Fix: wrap it
   in `try: ... except FileNotFoundError: print("File doesn't exist
   yet!")`.

</details>
