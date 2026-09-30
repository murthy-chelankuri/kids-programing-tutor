# Lesson 3: Your First Repository

## The Big Idea

A **repository** (or **repo** for short) is a project folder that Git is
watching. The command `git init` turns any ordinary folder into a
repository. From then on, Git can notice every change inside it.

The command `git status` asks Git: *"What's going on in here right now?"*

## Analogy: Hiring a Museum Guard

An ordinary folder is like a room full of stuff. Nobody notices if
something moves. `git init` is like hiring a guard for the room. The
guard writes down everything in a notebook. You can ask the guard
("`git status`?") at any moment and they'll tell you exactly what's new
or different since the last time you took a photo (a commit).

The guard's notebook lives in a hidden folder called `.git`.

## Ordinary Folder → Repository

```mermaid
flowchart LR
    A["📁 joke-book<br/>ordinary folder"] -->|git init| B["📁 joke-book<br/>repository"]
    B --- C["🗄️ .git<br/>hidden folder:<br/>Git's notebook"]
```

## Step 1: Create the Repository

Go to the `joke-book` folder you made in Lesson 2's homework (make it now
if you skipped that):

```bash
cd ~/Documents/joke-book
git init
```

Output:

```
Initialized empty Git repository in /Users/alex/Documents/joke-book/.git/
```

That's it, you have a repository! 🎉

## Step 2: Peek at the Hidden `.git` Folder

Plain `ls` doesn't show hidden things (names starting with `.`). Add
`-a` for "all":

```bash
ls -a
```

Output:

```
.    ..    .git
```

- `.` means "this folder" and `..` means "the parent folder".
- `.git` is where Git keeps every save point, every branch, everything.

> ⚠️ **Never edit or delete the `.git` folder by hand.** Deleting it
> erases your entire history. The project files stay, but all the save
> points are gone.

## Step 3: Ask Git What's Going On

```bash
git status
```

Output:

```
On branch main

No commits yet

nothing to commit (create/copy files and use "git add" to track)
```

Git is saying: "You're on the `main` branch (Lesson 7), you haven't saved
anything yet, and the folder is empty."

## Step 4: Add Your First File

Open your text editor, create a file called `jokes.md` inside the
`joke-book` folder, and type:

```markdown
# My Joke Book

Why did the scarecrow win an award?
Because he was outstanding in his field!
```

Save it. (The `.md` means **Markdown**, a simple way to format text. The
`#` makes a big heading. GitHub displays Markdown files nicely, as you'll
see in Lesson 9.)

> 💡 Prefer the terminal? In VS Code you can type `code jokes.md` to open
> the file. Or use `nano jokes.md`, type the text, save with `Ctrl+O`,
> press Enter, and exit with `Ctrl+X`.

Now ask Git again:

```bash
git status
```

Output:

```
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	jokes.md

nothing added to commit but untracked files present (use "git add" to track)
```

## What Does "Untracked" Mean?

Git sees `jokes.md` but isn't keeping track of its history yet. You have
to *tell* Git which files to track. That's on purpose: you might not want
Git to save every file (like secret passwords or huge videos).

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Untracked: you create a file
    Untracked --> Tracked: git add (next lesson)
    note right of Untracked
        Git sees it
        but ignores its history
    end note
```

Also notice the `(use "git add <file>..." ...)` line. **Git often tells
you what to do next.** Always read those hints!

## Where Is the Repository?

A common mix-up: the repository isn't *just* the `.git` folder, and it
isn't *just* your files. It's both together:

| Part | What's in it | Do you edit it? |
|------|--------------|-----------------|
| **Working folder** | `jokes.md` and your other files | ✅ Yes, all the time |
| **`.git` folder** | History, save points, settings | ❌ No, Git manages it |

## Try It (during the lesson)

1. Make a *second* practice repository in `~/Documents/practice`
   (from Lesson 2) with `git init`.
2. Create two files there, `a.txt` and `b.txt`.
3. Run `git status`. How many untracked files does it list?

## 🏠 Homework

1. What does `git init` do? What folder does it create?
2. Why does `ls` not show `.git`, but `ls -a` does?
3. Run `git status` in a folder that is **not** a repository, like
   `~/Desktop`. What does Git say? Copy the message down.
4. Add a second joke to `jokes.md` and run `git status`. Does anything
   look different from before? Why?
5. **Think about it:** what would happen if you ran `git init` in your
   *home folder*? Why might that be a bad idea?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. It turns the current folder into a Git repository by creating a hidden
   `.git` folder, where Git will store all history.
2. Files and folders whose names start with `.` are hidden. `-a` means
   "show all, including hidden ones".
3. `fatal: not a git repository (or any of the parent directories): .git`.
   "Fatal" sounds scary but just means "I can't do that here".
4. It still says `jokes.md` is untracked. Git isn't tracking the file yet,
   so it doesn't care what's inside. It just knows the file exists.
5. Git would watch *every* file on your computer: photos, downloads,
   everything. `git status` would be enormous and slow. One repository per
   project is the right way. (If you did it by accident, delete only
   `~/.git` to undo it. Ask a grown-up to help.)

</details>
