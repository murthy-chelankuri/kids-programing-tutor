# Lesson 7: Branches — Parallel Universes

## The Big Idea

A **branch** is a separate line of work. You can create a branch, try
out an idea there, and your `main` branch stays exactly as it was. If
the idea works, you bring it back into `main` (Lesson 8). If it
doesn't, you just throw the branch away.

🎬 **Watch it move:**

![Animation: the main line of commits keeps growing while an animal-jokes branch splits off and grows its own commits, like a parallel universe](videos/animations/branch.gif)

## Analogy: Parallel Universes

In lots of stories, the universe splits in two. In one universe the hero
takes the left path, in the other they take the right path. Both
universes exist at the same time, and what happens in one doesn't affect
the other.

A branch is a parallel universe for your project. In the `main`
universe, your joke-book is safe and working. In the `animal-jokes`
universe, you can go wild adding things, and `main` never notices.

## What a Branch Looks Like

```mermaid
gitGraph
    commit id: "Add first joke"
    commit id: "Add fish joke"
    branch animal-jokes
    checkout animal-jokes
    commit id: "Add cow joke"
    commit id: "Add duck joke"
    checkout main
    commit id: "Fix typo in title"
```

- The `main` line keeps going on its own.
- The `animal-jokes` line split off after "Add fish joke."
- Each branch has its own commits. They don't see each other's work.

## What IS a Branch, Really?

Here's the secret: a branch is just a **sticky note with a name on it**,
stuck to a commit. When you make a new commit on that branch, the sticky
note moves forward to the new commit. That's all! This is why branches
are so cheap and fast in Git. Make as many as you like.

```mermaid
flowchart RL
    C3["commit C3"] --> C2["commit C2"] --> C1["commit C1"]
    M(["🏷️ main"]) -.-> C3
    A(["🏷️ animal-jokes"]) -.-> C2
    H(["📍 HEAD"]) -.-> M
```

Each commit points back to the one before it. `main` is on C3,
`animal-jokes` is on C2, and `HEAD` ("you are here") is on `main`.

## Step 1: See Your Branches

```bash
git branch
```

```
* main
```

You have one branch. The `*` shows which one you're on.

## Step 2: Create a Branch and Switch to It

```bash
git switch -c animal-jokes
```

```
Switched to a new branch 'animal-jokes'
```

`-c` means "create." Check:

```bash
git branch
```

```
* animal-jokes
  main
```

## Step 3: Work on the Branch

Create a new file `animals.md`:

```markdown
# Animal Jokes

What do you call a sleeping bull?
A bulldozer!
```

Commit it:

```bash
git add animals.md
git commit -m "Add animal jokes file with bull joke"
```

## Step 4: Switch Back to `main` — Watch the Magic

```bash
git switch main
ls
```

```
jokes.md    riddles.md
```

**`animals.md` disappeared!** 😲 Don't panic. It's not deleted, it only
exists in the `animal-jokes` universe. Switch back:

```bash
git switch animal-jokes
ls
```

```
animals.md    jokes.md    riddles.md
```

It's back! Git swaps the files in your folder to match whichever branch
you're on.

```mermaid
sequenceDiagram
    participant F as 📁 Your Folder
    participant G as 🔧 Git
    F->>G: git switch main
    G-->>F: shows the files from main
    Note over F: no animals.md
    F->>G: git switch animal-jokes
    G-->>F: shows the files from animal-jokes
    Note over F: animals.md is back
```

> ⚠️ **Commit before switching.** If you have uncommitted changes, Git
> may refuse to switch (to protect your work) and show an error. Commit
> first (or `git restore` if you don't want the changes).

## Step 5: See All Branches as a Picture

```bash
git log --oneline --graph --all
```

```
* b83e1f2 (HEAD -> animal-jokes) Add animal jokes file with bull joke
* a7c3e90 (main) Add bicycle joke
* c41d8b2 Add penguin joke
...
```

The labels in parentheses show where each branch's sticky note is.

## Naming Branches

Use short, clear names with dashes, no spaces:

| ✅ Good | ❌ Bad |
|--------|-------|
| `animal-jokes` | `branch1` |
| `fix-title-typo` | `my stuff` (spaces not allowed) |
| `add-dark-mode` | `asdf` |

## Deleting a Branch

Tried an experiment that didn't work out?

```bash
git switch main
git branch -D bad-idea
```

`-D` force-deletes the branch and its unmerged commits. Use lowercase
`-d` for branches that have already been merged: Git will refuse if
you'd lose work, which makes `-d` the safer habit.

## When Should I Make a Branch?

**Any time you start something new.** A new feature, a big change, an
experiment you're not sure about. Professional programmers almost never
commit directly to `main`. `main` is kept "always working," and all new
work happens on branches.

```mermaid
flowchart LR
    I["💡 New idea"] --> B["git switch -c idea-name"]
    B --> W["✏️ Work and commit"]
    W --> Q{"Did it work?"}
    Q -->|Yes| M["Merge into main<br/>(Lesson 8)"]
    Q -->|No| D["git branch -D idea-name<br/>🗑️ no harm done"]
```

## Try It (during the lesson)

1. Create a branch called `knock-knock`.
2. Add a file `knock-knock.md` with one knock-knock joke, and commit it.
3. Switch to `main` and use `ls` to prove the file isn't there.
4. Switch back and prove it is.

## 🏠 Homework

1. Create a branch called `experiment`. On it, delete *all* the jokes in
   `jokes.md` and commit. Then switch to `main`. Are your jokes safe?
   Delete the `experiment` branch afterwards.
2. Run `git log --oneline --graph --all` and copy the output. Circle
   where each branch name appears.
3. Draw a commit graph on paper for this story: *"Two commits on main.
   Then branch `space-jokes` with one commit. Then back on main, one more
   commit."*
4. What happens if you try `git switch main` while you have uncommitted
   changes to `jokes.md`? Try it and read the message.
5. Why do people say "a branch is just a sticky note"?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Yes! On `main` the jokes are all there, because the deletion only
   happened in the `experiment` universe. Delete it with
   `git branch -D experiment` (while on `main`).
2. Branch names appear in parentheses next to the commit they point to,
   like `(HEAD -> knock-knock)` or `(main)`.
3. It should look like the gitGraph at the top of this lesson: main goes
   C1 → C2 → C4, with `space-jokes` splitting off C2 to make C3.
4. If the change would be overwritten, Git refuses with an error like
   `Your local changes to the following files would be overwritten by
   checkout` and tells you to commit first. If there's no conflict, Git
   carries the uncommitted change along with you. Either way: commit
   before switching!
5. Because a branch is just a name that points to a commit. Making a
   branch doesn't copy any files, it just creates a new label.

</details>
