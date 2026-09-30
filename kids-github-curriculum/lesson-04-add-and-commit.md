# Lesson 4: Save Points — `add` & `commit`

## The Big Idea

Making a save point in Git takes **two steps**:

1. `git add` — pick which changes you want to save (put them in the
   **staging area**).
2. `git commit` — take the snapshot and save it forever, with a message
   explaining what you did.

This is the most important lesson in the course. You'll use these two
commands thousands of times.

🎬 **Watch it move:**

![Animation: a jokes.md file card moves from the Working Folder to the Staging Area with git add, then into the Repository photo album with git commit](videos/animations/three.gif)

## Analogy: Taking a Class Photo

Imagine you're the class photographer:

1. **Working folder** = the playground. Kids are running around
   everywhere (your files, changing all the time).
2. **Staging area** = the photo stage. You call kids up one by one:
   *"Maya, come stand here. Leo, you too."* (`git add`)
3. **Repository** = the photo album. *Click!* You take the picture and
   glue it into the album with a caption: *"Class 4B, spring 2026."*
   (`git commit -m "..."`)

You don't have to photograph *everyone* on the playground. Only the kids
on the stage end up in that photo.

## The Three Areas

```mermaid
flowchart LR
    W["📝 Working Folder<br/>(the playground)<br/>where you edit files"] -->|"git add"| S["📦 Staging Area<br/>(the photo stage)<br/>changes picked for<br/>the next save"]
    S -->|"git commit"| R["📚 Repository<br/>(the photo album)<br/>permanent save points"]
```

## The Life of a File

A file moves through different **states** as you work:

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Untracked: create file
    Untracked --> Staged: git add
    Staged --> Committed: git commit
    Committed --> Modified: edit the file
    Modified --> Staged: git add
```

- **Untracked** — Git sees it but isn't tracking it.
- **Staged** — picked for the next commit.
- **Committed** — safely saved in the repository.
- **Modified** — you changed it since the last commit.

## Step 1: Stage Your File

In your `joke-book` folder (from Lesson 3):

```bash
git add jokes.md
git status
```

Output:

```
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
	new file:   jokes.md
```

`jokes.md` is on the photo stage, under **"Changes to be committed."**

## Step 2: Commit!

```bash
git commit -m "Add first joke about a scarecrow"
```

Output:

```
[main (root-commit) 3f9a2c1] Add first joke about a scarecrow
 1 file changed, 4 insertions(+)
 create mode 100644 jokes.md
```

Let's read it:

| Part | Meaning |
|------|---------|
| `main` | The branch you're on |
| `root-commit` | This is the very first commit (the "root" of the tree) |
| `3f9a2c1` | The commit's **ID** (short version). Yours will be different! |
| `1 file changed, 4 insertions(+)` | One file, 4 new lines |

Now check the status:

```bash
git status
```

```
On branch main
nothing to commit, working tree clean
```

**"Working tree clean"** means: everything you have is saved. 🎉

## What's a Commit ID?

Every commit gets a unique ID like
`3f9a2c1b8e4d...` (40 characters long). It's calculated from the commit's
contents, so no two commits in the world are likely to ever get the same
one. Usually the first 7 characters are enough to refer to it.

## Step 3: Change, Add, Commit Again

Add a second joke to `jokes.md`:

```markdown
# My Joke Book

Why did the scarecrow win an award?
Because he was outstanding in his field!

What do you call a fish without eyes?
A fsh!
```

```bash
git status
```

```
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   jokes.md

no changes added to commit (use "git add" and/or "git commit -a")
```

Now the file is **modified**. Stage and commit it:

```bash
git add jokes.md
git commit -m "Add fish joke"
```

You now have two save points:

```mermaid
gitGraph
    commit id: "Add first joke"
    commit id: "Add fish joke"
```

This picture is called a **commit graph**. Each dot is a commit. Newer
commits are to the right. You'll see lots of these!

## Why Two Steps? Why Not Just Save Everything?

Because you often change several things at once, and they deserve
separate save points with separate messages. Say you added a new joke
**and** fixed a typo in `README.md`:

```bash
git add jokes.md
git commit -m "Add knock-knock joke"

git add README.md
git commit -m "Fix typo in README"
```

Two small, clear commits are much better than one called "stuff."

## Adding Many Files at Once

```bash
git add .
```

The `.` means "everything in this folder." It's handy, but **run
`git status` first** so you don't accidentally stage something you didn't
mean to.

## Writing Good Commit Messages

Your future self (and Sam!) will read these. Make them useful.

| ❌ Not helpful | ✅ Helpful |
|---------------|-----------|
| `stuff` | `Add three animal jokes` |
| `fixed it` | `Fix spelling of "outstanding"` |
| `asdfgh` | `Move riddles to their own file` |
| `changes` | `Add a title and table of contents` |

Tips:

- Start with a verb: **Add**, **Fix**, **Change**, **Remove**, **Move**.
- Keep it short, under about 50 characters.
- Describe *what* you did, as if finishing the sentence
  *"This commit will..."*

## The Rhythm

```mermaid
flowchart LR
    E["✏️ Edit files"] --> ST["🔍 git status"]
    ST --> A["📦 git add"]
    A --> C["💾 git commit -m"]
    C --> E
```

Edit → status → add → commit → repeat. That's 90% of using Git.

## Try It (during the lesson)

1. Create a new file `riddles.md` with one riddle in it.
2. Run `git status`. What state is `riddles.md` in?
3. Stage it and commit with a good message.
4. Add another riddle, then stage and commit again.
5. Run `git status` and confirm "working tree clean."

## 🏠 Homework

1. Add **three** more jokes to `jokes.md`, making **one commit per joke**
   (three commits total). Use a good message each time.
2. Edit *both* `jokes.md` and `riddles.md`, but only commit the change to
   `riddles.md`. Run `git status` afterwards. What does it say about
   `jokes.md`? (Then commit `jokes.md` too.)
3. Put these in the correct order:
   `git commit -m "..."`, edit a file, `git add`, `git status`
4. Rewrite these bad messages as good ones:
   - `update`
   - `joke`
   - `oops`
5. **Bug hunt:** Alex typed this and got an error. Why?
   ```bash
   git commit -m Add dog joke
   ```

<details>
<summary>Hints / Answers (click to expand)</summary>

1. Three rounds of: edit → `git add jokes.md` →
   `git commit -m "Add joke about ..."`.
2. `jokes.md` shows under "Changes not staged for commit" as
   `modified`. Only the file you added made it into the commit.
3. Edit a file → `git status` → `git add` → `git commit -m "..."`.
   (Running `git status` again at the end is a great habit.)
4. Any clear message works, for example: `Update the title to "Silly
   Jokes"`, `Add joke about a penguin`, `Fix missing punchline on fish
   joke`.
5. Without quotes, Git thinks the message is only `Add`, and that `dog` and
   `joke` are file names, which don't exist, so you get an error.
   Always put the message in quotes:
   `git commit -m "Add dog joke"`.

</details>
