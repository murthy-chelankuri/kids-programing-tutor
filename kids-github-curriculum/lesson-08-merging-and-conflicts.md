# Lesson 8: Merging & Merge Conflicts

## The Big Idea

**Merging** brings the work from one branch into another. Usually Git
does it all by itself. But if two branches changed **the same line** in
different ways, Git can't guess which one you want. That's a **merge
conflict**, and you settle it by choosing.

🎬 **Watch it move:**

![Animation: the animal-jokes branch merges back into main with a purple merge commit, then a conflict box shows two different titles and the combined title you choose](videos/animations/merge.gif)

## Analogy: Two Chefs, One Recipe

You and Sam each take a copy of Grandma's cookie recipe home.

- You add a line: *"Add chocolate chips."*
- Sam adds a line at the end: *"Sprinkle salt on top."*

Combining these is easy: keep both new lines. **That's a normal merge.**

But what if you both changed the **same** line?

- You: *"Bake for **10** minutes."*
- Sam: *"Bake for **12** minutes."*

Now someone has to decide. **That's a merge conflict.** It isn't an
error. Git is asking you to decide.

## The Golden Rule of Merging

> **Switch to the branch you want to bring changes INTO, then merge the
> other branch.**

To bring `animal-jokes` into `main`:

```bash
git switch main
git merge animal-jokes
```

Think: *"I'm standing on main, pulling animal-jokes in."*

## Type 1: Fast-Forward Merge

If `main` hasn't changed since you made the branch, Git just slides the
`main` sticky note forward. No new commit needed.

**Before:**

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch animal-jokes
    checkout animal-jokes
    commit id: "C: bull joke"
    commit id: "D: cow joke"
```

```bash
git switch main
git merge animal-jokes
```

```
Updating a7c3e90..d19f4b6
Fast-forward
 animals.md | 7 +++++++
 1 file changed, 7 insertions(+)
 create mode 100644 animals.md
```

**After:** `main` simply moves up to D. The history is one straight line:

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    commit id: "C: bull joke"
    commit id: "D: cow joke" tag: "main"
```

## Type 2: Merge Commit

If **both** branches got new commits, Git creates a special **merge
commit** that ties them together.

```mermaid
gitGraph
    commit id: "A"
    commit id: "B"
    branch space-jokes
    checkout space-jokes
    commit id: "C: moon joke"
    checkout main
    commit id: "D: fix typo"
    merge space-jokes id: "Merge space-jokes"
```

```bash
git switch main
git merge space-jokes
```

Git may open your editor with a message like
`Merge branch 'space-jokes'`. Save and close it (in nano: `Ctrl+O`,
Enter, `Ctrl+X`). The merge commit has **two parents**, one from each
branch.

## Cleaning Up

Once a branch is merged, its work is safely in `main`. Delete the sticky
note:

```bash
git branch -d animal-jokes
```

```
Deleted branch animal-jokes (was d19f4b6).
```

The commits aren't deleted, only the label.

## Type 3: A Merge Conflict 💥

Let's cause one on purpose so it's not scary when it happens by accident.

**Step 1:** On a new branch, change the title line of `jokes.md`:

```bash
git switch -c silly-title
```

Change the first line to `# Super Silly Jokes`, then:

```bash
git commit -am "Change title to Super Silly Jokes"
```

> 💡 `-am` is a shortcut for "add all *tracked* modified files, then
> commit." It won't add brand-new (untracked) files.

**Step 2:** Go back to `main` and change the **same line** differently:

```bash
git switch main
```

Change the first line to `# The Best Jokes Ever`, then:

```bash
git commit -am "Change title to The Best Jokes Ever"
```

```mermaid
gitGraph
    commit id: "title: My Joke Book"
    branch silly-title
    checkout silly-title
    commit id: "Super Silly Jokes"
    checkout main
    commit id: "The Best Jokes Ever"
    merge silly-title id: "💥 CONFLICT"
```

**Step 3:** Merge:

```bash
git merge silly-title
```

```
Auto-merging jokes.md
CONFLICT (content): Merge conflict in jokes.md
Automatic merge failed; fix conflicts and then commit the result.
```

**Step 4:** Look at `jokes.md`. Git wrote both versions into the file:

```
<<<<<<< HEAD
# The Best Jokes Ever
=======
# Super Silly Jokes
>>>>>>> silly-title

Why did the scarecrow win an award?
...
```

## Reading Conflict Markers

```mermaid
flowchart TD
    A["#60;#60;#60;#60;#60;#60;#60; HEAD"] --> B["🟦 YOUR version<br/>(the branch you're on: main)"]
    B --> C["======="]
    C --> D["🟩 THEIR version<br/>(the branch you're merging in)"]
    D --> E["#62;#62;#62;#62;#62;#62;#62; silly-title"]
```

| Marker | Meaning |
|--------|---------|
| `<<<<<<< HEAD` | Start of the version from the branch you're on |
| `=======` | The dividing line |
| `>>>>>>> silly-title` | End of the version from the branch being merged |

## Resolving the Conflict

**Step 5:** Edit the file to look however you want the final version to
be, and **delete all three marker lines**. You can keep one, keep the
other, or combine them:

```markdown
# The Best Super Silly Jokes Ever

Why did the scarecrow win an award?
...
```

> 💡 VS Code shows conflicts with colored boxes and clickable buttons:
> **Accept Current Change**, **Accept Incoming Change**, **Accept Both
> Changes**. Very handy!

**Step 6:** Tell Git you've fixed it, and finish the merge:

```bash
git add jokes.md
git commit -m "Merge silly-title, combine both titles"
```

Done! 🎉 Check with `git log --oneline --graph`.

## The Conflict Recipe

```mermaid
flowchart TD
    M["git merge branch"] --> Q{"CONFLICT?"}
    Q -->|No| DONE["✅ Done!"]
    Q -->|Yes| S["git status<br/>see which files conflict"]
    S --> E["Open each file<br/>pick the final text<br/>delete markers"]
    E --> A["git add file"]
    A --> C["git commit"]
    C --> DONE
```

**Changed your mind in the middle?** This cancels the merge and puts
everything back the way it was before you started:

```bash
git merge --abort
```

## Tips to Avoid Conflicts

- Keep branches **short-lived**. Merge them soon.
- Make **small commits** that do one thing each.
- Don't have two people rewrite the same part of a file at the same time
  (talk to each other!).

## Try It (during the lesson)

1. Create a branch `more-riddles`, add a riddle to `riddles.md`, commit.
2. Switch to `main` and merge it. Was it fast-forward or a merge commit?
   Why?
3. Delete the `more-riddles` branch.

## 🏠 Homework

1. Create a merge commit (not a fast-forward) on purpose. Hint: both
   branches need new commits, touching *different* files. Show it with
   `git log --oneline --graph`.
2. Create a conflict on purpose using the last joke in `jokes.md`: give
   it a different punchline on two branches. Resolve it by keeping
   **both** punchlines.
3. Start a conflict, then cancel it with `git merge --abort`. Run
   `git status` to confirm everything is back to normal.
4. You're on `feature` and type `git merge main`. Which branch receives
   the changes?
5. Fill in the blanks: in a conflict, the part between `<<<<<<< HEAD` and
   `=======` is ________, and the part between `=======` and `>>>>>>>` is
   ________.

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Make branch `b`, commit a change to `riddles.md`. Switch to `main`,
   commit a change to `jokes.md`. Then `git merge b`. The graph shows two
   lines joining together.
2. Final text might be:
   ```
   Why did the chicken cross the road?
   To get to the other side!
   Or maybe: to prove it wasn't chicken!
   ```
   Remember to delete all markers, then `git add` and `git commit`.
3. After `git merge --abort`, `git status` should say
   `nothing to commit, working tree clean`.
4. `feature` receives the changes. You always merge *into* the branch
   you're standing on.
5. Your version (the branch you're on, HEAD); their version (the branch
   being merged in).

</details>
