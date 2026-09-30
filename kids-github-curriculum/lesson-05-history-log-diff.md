# Lesson 5: Time Travel — `log`, `diff` & `show`

## The Big Idea

Once you've made commits, Git lets you **look back in time**:

- `git log` — list every save point.
- `git diff` — show exactly what changed, line by line.
- `git show` — look inside one save point.
- `git switch --detach` — actually *visit* an old save point, then come back.

🎬 **Watch it move:**

![Animation: commits appear as dots on a timeline, git log lists them, and the red HEAD marker travels back to the first commit and then returns to the present](videos/animations/history.gif)

## Analogy: A Diary With a Time Machine

`git log` is like flipping through a diary: every entry has a date, an
author, and what happened. `git diff` is like a "spot the difference"
puzzle between two pages. And visiting an old commit is a time machine:
you step into the past, look around, then return to the present.

## Step 1: See the History

In your `joke-book`:

```bash
git log
```

Output (yours will have different IDs and dates):

```
commit 8d41f07e2b5c9a31e6f0d8c47b2a1e9f3c6d5b8a (HEAD -> main)
Author: Alex <alex@example.com>
Date:   Sat Oct 3 10:15:42 2026 -0700

    Add penguin joke

commit 5b2e9d1c7a4f8e3b6d0c2a9f1e7b4d8c3a6f5e2b
Author: Alex <alex@example.com>
Date:   Sat Oct 3 10:12:08 2026 -0700

    Add fish joke

commit 3f9a2c1b8e4d7f6a5c3b2e1d9f8a7c6b5e4d3c2a
Author: Alex <alex@example.com>
Date:   Fri Oct 2 16:40:19 2026 -0700

    Add first joke about a scarecrow
```

Newest is at the top. If the list is long, Git lets you scroll: use the
arrow keys, and press **`q` to quit**.

> 💡 Stuck in a screen with `:` or `(END)` at the bottom? Press `q`!

## A Shorter View

```bash
git log --oneline
```

```
8d41f07 (HEAD -> main) Add penguin joke
5b2e9d1 Add fish joke
3f9a2c1 Add first joke about a scarecrow
```

Much easier to read. As a commit graph:

```mermaid
gitGraph
    commit id: "3f9a2c1"
    commit id: "5b2e9d1"
    commit id: "8d41f07" tag: "HEAD"
```

## What is `HEAD`?

**`HEAD` means "you are here."** It points at the commit you're
currently looking at, like the red "You Are Here" dot on a mall map.
`HEAD -> main` means you're on the `main` branch, at its newest commit.

## Step 2: See What You Changed (Before Committing)

Add a new joke to `jokes.md`, but **don't** add or commit it yet:

```markdown
Why can't a bicycle stand up by itself?
It's two tired!
```

Now:

```bash
git diff
```

```diff
diff --git a/jokes.md b/jokes.md
index 4b1c2d3..9e8f7a6 100644
--- a/jokes.md
+++ b/jokes.md
@@ -10,3 +10,6 @@ A fsh!

 What do penguins wear on their heads?
 Ice caps!
+
+Why can't a bicycle stand up by itself?
+It's two tired!
```

How to read a diff:

| Symbol | Meaning | Usual color |
|--------|---------|-------------|
| `+` at the start | Line was **added** | 🟢 green |
| `-` at the start | Line was **removed** | 🔴 red |
| no symbol | Unchanged line, shown for context | white |
| `@@ -10,3 +10,6 @@` | "Around line 10" | blue |

A **changed** line shows up as one `-` (old version) and one `+` (new
version).

## Which Diff Shows What?

```mermaid
flowchart LR
    W["📝 Working Folder"] -->|"git diff<br/>not yet staged"| S["📦 Staging Area"]
    S -->|"git diff --staged<br/>staged, not committed"| R["📚 Last Commit"]
```

- `git diff` → changes you **haven't staged** yet.
- `git diff --staged` → changes you **have staged** and are about to commit.

After `git add jokes.md`, plain `git diff` shows nothing (all changes are
staged!) but `git diff --staged` shows the bicycle joke. Commit it now:

```bash
git add jokes.md
git commit -m "Add bicycle joke"
```

## Step 3: Look Inside One Commit

```bash
git show 5b2e9d1
```

This shows the author, date, message, **and** the diff for that one
commit (use your own ID from `git log --oneline`).

## Step 4: Visit the Past 🕰️

Want to see what `jokes.md` looked like after the very first commit?

```bash
git switch --detach 3f9a2c1
```

```
HEAD is now at 3f9a2c1 Add first joke about a scarecrow
```

Open `jokes.md`. Only the scarecrow joke is there! The others aren't
deleted, you're just looking at the past.

```mermaid
gitGraph
    commit id: "3f9a2c1" tag: "HEAD (visiting)"
    commit id: "5b2e9d1"
    commit id: "8d41f07"
    commit id: "Add bicycle joke" tag: "main"
```

This is called **detached HEAD**: `HEAD` is pointing at an old commit
instead of at a branch. It sounds scary, but it just means "look, don't
touch." Don't make new commits here.

**Come back to the present:**

```bash
git switch main
```

Open `jokes.md` again. All your jokes are back! 🎉

> 💡 You may see older tutorials use `git checkout 3f9a2c1` and
> `git checkout main`. That does the same thing. `git switch` is the
> newer, clearer command.

## Handy `log` Tricks

| Command | What it shows |
|---------|---------------|
| `git log --oneline` | One line per commit |
| `git log -3` | Only the last 3 commits |
| `git log --oneline jokes.md` | Only commits that changed `jokes.md` |
| `git log --author="Sam"` | Only Sam's commits |
| `git log --oneline --graph --all` | A drawing of all branches (Lesson 7) |

## Try It (during the lesson)

1. Run `git log --oneline` and count your commits.
2. Pick the second-oldest commit and run `git show` on it.
3. Travel to your very first commit, open `jokes.md`, then travel back
   with `git switch main`.

## 🏠 Homework

1. Change a word in one of your jokes (don't commit). Run `git diff`.
   How many `-` lines and `+` lines do you see? Why?
2. Stage that change. What does `git diff` show now? What about
   `git diff --staged`? Commit the change afterwards.
3. Use `git log --oneline riddles.md` to list only commits that touched
   your riddles file.
4. What does `HEAD` mean? What does "detached HEAD" mean?
5. **Detective challenge:** Without opening `jokes.md`, use Git commands
   to find out which commit added the fish joke, and on what day.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. One `-` line (the old version of the line) and one `+` line (the new
   version). Git thinks of a change as "remove the old line, add the new
   one."
2. `git diff` shows nothing, because nothing is left unstaged.
   `git diff --staged` shows your change. Then `git commit -m "..."`.
3. `git log --oneline riddles.md`
4. `HEAD` is "you are here": the commit you're currently on. Detached HEAD
   means you're visiting a specific old commit instead of being on a
   branch. Use `git switch main` to get back.
5. `git log --oneline` to find the commit whose message mentions the fish,
   then `git show <id>` shows its date and the lines it added.

</details>
