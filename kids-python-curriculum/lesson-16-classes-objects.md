# Lesson 16: Classes & Objects

## The Big Idea

So far, data (variables, lists, dictionaries) and behavior (functions)
have been separate. A **class** lets you bundle them together into your
own custom "thing" — a blueprint for creating objects that carry their
own data *and* know how to do things with it.

## Analogy: A Cookie Cutter and the Cookies

A **class** is like a cookie cutter — it defines the *shape*, but isn't
a cookie itself. Each time you press it into dough, you get an actual
cookie — an **object** (also called an **instance**). You can make as
many cookies as you want from one cutter, and each cookie can be
decorated differently (different data) even though they're all the same
shape (same class).

## From Dictionary to Class

In Lesson 12, we described a pet with a dictionary:

```python
pet = {"name": "Rex", "species": "dog"}
```

That works, but there's no built-in way to give the pet *behavior*,
like making it bark. A class fixes that:

```python
class Pet:
    def __init__(self, name, species):
        self.name = name
        self.species = species

    def introduce(self):
        print(f"Hi, I'm {self.name} the {self.species}!")

rex = Pet("Rex", "dog")
rex.introduce()

luna = Pet("Luna", "cat")
luna.introduce()
```

Output:

```
Hi, I'm Rex the dog!
Hi, I'm Luna the cat!
```

## Breaking This Down

```mermaid
flowchart TD
    A["class Pet:"] --> B["__init__ = the 'setup' function,\nruns automatically when a Pet is created"]
    B --> C["self.name, self.species = the pet's own data"]
    A --> D["introduce() = a function the pet can do"]
    E["rex = Pet('Rex', 'dog')"] --> F["Creates one Pet object,\nstored in variable 'rex'"]
    F --> G["rex.introduce()"] --> H["Prints using rex's own name and species"]
```

- **`class Pet:`** — defines the blueprint, named `Pet`.
- **`__init__`** — a special function that runs automatically every time
  you create a new `Pet`. Short for "initialize" (set up).
- **`self`** — refers to "this specific pet." When `rex` calls
  `introduce()`, `self` *is* `rex`; when `luna` calls it, `self` *is*
  `luna`.
- **`self.name = name`** — stores the value permanently on this object,
  so it can be used again later by any function in the class.
- **`rex = Pet("Rex", "dog")`** — this is called **instantiating** the
  class: pressing the cookie cutter into the dough to make an actual
  `Pet` object.

## Objects Have Their Own Data

Each object keeps track of its *own* values, completely separately from
other objects made from the same class:

```python
rex = Pet("Rex", "dog")
luna = Pet("Luna", "cat")

print(rex.name)     # Rex
print(luna.name)     # Luna
```

Changing one doesn't affect the other:

```python
rex.name = "Rexy"
print(rex.name)      # Rexy
print(luna.name)      # Luna (unchanged)
```

## Adding More Behavior

```python
class Pet:
    def __init__(self, name, species, energy=10):
        self.name = name
        self.species = species
        self.energy = energy

    def introduce(self):
        print(f"Hi, I'm {self.name} the {self.species}!")

    def play(self):
        self.energy = self.energy - 3
        print(f"{self.name} played! Energy is now {self.energy}.")

    def sleep(self):
        self.energy = self.energy + 5
        print(f"{self.name} slept! Energy is now {self.energy}.")

rex = Pet("Rex", "dog")
rex.play()
rex.play()
rex.sleep()
```

Output:

```
Rex played! Energy is now 7.
Rex played! Energy is now 4.
Rex slept! Energy is now 9.
```

This is the real power of classes: `rex` **remembers its own state**
(`energy`) between function calls, and updates it over time — something
plain functions (Lesson 9) couldn't do on their own.

## A List of Objects (Combining Lessons 8 and 16)

```python
pets = [Pet("Rex", "dog"), Pet("Luna", "cat"), Pet("Kiwi", "bird")]

for pet in pets:
    pet.introduce()
```

Output:

```
Hi, I'm Rex the dog!
Hi, I'm Luna the cat!
Hi, I'm Kiwi the bird!
```

## Try It (during the lesson)

1. Create a `Person` class with `name` and `age`, and a method
   `greet()` that prints `"Hi, I'm <name> and I'm <age>."`
2. Create two `Person` objects and call `greet()` on both.
3. Add a `birthday()` method that increases `age` by 1 and prints the
   new age.

## 🏠 Homework

1. Create a `Character` class for a simple RPG with `name`, `health`
   (starting at 100), and a method `take_damage(amount)` that reduces
   `health` and prints a message. Also add a method `is_alive()` that
   returns `True` if `health > 0`.
2. Create 3 `Character` objects in a list. Loop through the list, have
   each one take a random amount of damage (use `random.randint(5, 30)`
   from Lesson 14), and print whether each is still alive using
   `is_alive()`.
3. Create a `Counter` class with a method `increment()` that adds 1 to
   an internal `count` (starting at 0), and a method `show()` that
   prints the current count. Call `increment()` five times, then call
   `show()`.
4. **Bug hunt:**
   ```python
   class Dog:
       def __init__(name):
           self.name = name

   rex = Dog("Rex")
   print(rex.name)
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `class Person: def __init__(self, name, age): self.name = name;
   self.age = age; def greet(self): print(f"Hi, I'm {self.name} and
   I'm {self.age}.")`.
2. `p1 = Person("Alex", 10)`, `p2 = Person("Sam", 11)`, then
   `p1.greet(); p2.greet()`.
3. `def birthday(self): self.age = self.age + 1; print(self.age)`.
4. `__init__` is missing `self` as its first parameter — every method
   in a class needs `self` first, even `__init__`. As written, Python
   raises `TypeError: __init__() takes 1 positional argument but 2
   were given`. Fix: `def __init__(self, name):`.

</details>
