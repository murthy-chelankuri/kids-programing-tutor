# Lesson 12: Dictionaries

## The Big Idea

In Lesson 8, a **list** stored things in numbered order: car 0, car 1,
car 2. But sometimes numbers aren't a helpful way to look things up —
you'd rather look something up **by name**. A **dictionary** stores
pairs of information: a **key** (the name you look up) and a **value**
(what's stored under that name).

## Analogy: A Real Phone Book

In a phone book, you don't look someone up by "entry number 47" — you
look them up **by name**, and it gives you their number. The name is
the **key**, the phone number is the **value**. A dictionary is exactly
that: look up a key, get back its value.

## Lists vs. Dictionaries

```mermaid
flowchart LR
    subgraph "List: fruits[1]"
    A["0: apple"] --- B["1: banana"] --- C["2: cherry"]
    end
    subgraph "Dictionary: student['name']"
    D["'name': Alex"] --- E["'age': 10"] --- F["'grade': 5"]
    end
```

## Creating a Dictionary

```python
student = {
    "name": "Alex",
    "age": 10,
    "grade": 5
}

print(student)
```

Output:

```
{'name': 'Alex', 'age': 10, 'grade': 5}
```

## Looking Up a Value by Key

```python
student = {"name": "Alex", "age": 10, "grade": 5}

print(student["name"])   # Alex
print(student["age"])    # 10
```

⚠️ Asking for a key that doesn't exist, like `student["height"]`, gives
a `KeyError` — the dictionary version of a list's `IndexError` from
Lesson 8.

## Adding and Changing Values

```python
student = {"name": "Alex", "age": 10}

student["age"] = 11              # change an existing value
student["favorite_color"] = "blue"   # add a brand-new key

print(student)
```

Output:

```
{'name': 'Alex', 'age': 11, 'favorite_color': 'blue'}
```

## Checking If a Key Exists

```python
student = {"name": "Alex", "age": 10}

if "age" in student:
    print("We know their age!")

if "height" not in student:
    print("We don't know their height.")
```

## Looping Over a Dictionary

```python
student = {"name": "Alex", "age": 10, "grade": 5}

for key in student:
    print(key, "->", student[key])
```

Output:

```
name -> Alex
age -> 10
grade -> 5
```

Or grab both the key and value at once with `.items()`:

```python
for key, value in student.items():
    print(f"{key}: {value}")
```

## A List of Dictionaries (Combining Lessons 8 and 12)

This is one of the most useful patterns in real programming — a list
where each item is a dictionary, like a whole class roster:

```python
students = [
    {"name": "Alex", "grade": 5},
    {"name": "Maya", "grade": 4},
    {"name": "Sam", "grade": 5},
]

for student in students:
    print(f"{student['name']} is in grade {student['grade']}")
```

Output:

```
Alex is in grade 5
Maya is in grade 4
Sam is in grade 5
```

## Try It (during the lesson)

1. Make a dictionary describing your pet (or dream pet): `name`,
   `species`, `age`. Print each value.
2. Add a new key `"favorite_toy"` to your pet dictionary and print the
   whole dictionary.
3. Loop over your pet dictionary with `.items()` and print each key and
   value on its own line.

## 🏠 Homework

1. Create a dictionary for a video game character with `name`, `health`,
   and `level`. Write code that reduces `health` by 20 (simulating
   taking damage) and prints the new health.
2. Create a list of 3 dictionaries, each representing a book (`title`,
   `author`, `pages`). Loop through the list and print a sentence for
   each book, like `"Charlotte's Web by E.B. White has 184 pages."`
3. Write a function `describe_pet(pet)` that takes a pet dictionary (with
   `name` and `species` keys) and returns a sentence like
   `"Rex is a dog."` (combines Lesson 9 functions with dictionaries).
4. **Bug hunt:**
   ```python
   car = {"brand": "Toyota", "year": 2020}
   print(car["color"])
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `character = {"name": "Hero", "health": 100, "level": 1}`;
   `character["health"] = character["health"] - 20`;
   `print(character["health"])` → `80`.
2. `books = [{"title": "...", "author": "...", "pages": 184}, ...]`;
   `for book in books: print(f"{book['title']} by {book['author']} has
   {book['pages']} pages.")`.
3. `def describe_pet(pet): return f"{pet['name']} is a
   {pet['species']}."`
4. `car` has no key called `"color"` — only `"brand"` and `"year"`
   exist. Python raises `KeyError: 'color'`. Fix by adding that key
   first, or checking `if "color" in car:` before looking it up.

</details>
