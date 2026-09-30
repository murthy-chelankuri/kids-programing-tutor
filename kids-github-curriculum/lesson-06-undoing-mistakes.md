# Lesson 6: Oops! Undoing Mistakes

## The Big Idea

Everyone makes mistakes, so Git gives you an undo button for each
situation. Which one you need depends on **how far** the mistake got:
still just in your file, in the staging area, or already in a commit.

You'll also learn `.gitignore`, which stops mistakes *before* they
happen by telling Git to never track certain files.

## Analogy: Erasers of Different Sizes

- A pencil mark you just made? Use a small **eraser** (`git restore`).
- Put the wrong kid on the photo stage? Just **send them back** to the
  playground (`git restore --staged`).
- Spelled the caption wrong on the photo you *just* glued in? **Fix the
  caption** (`git commit --amend`).
- A photo from last week turned out to be a mistake? You don't rip pages
  out of the album. You glue in a **new page** that says *"Ignore the
  photo on page 12"* (`git revert`).

## Which Undo Do I Need?

```mermaid
flowchart TD
    Q{"Where is the mistake?"}
    Q -->|"Only in my file,<br/>not staged"| A["git restore file<br/>♻️ throw away edits"]
    Q -->|"Staged with git add,<br/>not committed"| B["git restore --staged file<br/>↩️ un-stage it"]
    Q -->|"In my very last commit"| C["git commit --amend<br/>✏️ fix that commit"]
    Q -->|"In an older commit"| D["git revert commit-id<br/>🔄 new commit that undoes it"]
```

## Undo 1: Throw Away Changes to a File

Suppose you accidentally deleted half of `jokes.md` and saved it. 😱
Git hasn't seen this change yet (no `add`). Bring back the last committed
version:

```bash
git status
```

```
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   jokes.md
```

Git even tells you the command in the hint!

```bash
git restore jokes.md
```

Open the file: all your jokes are back. 🎉

> ⚠️ **Warning:** `git restore` throws away your uncommitted edits for
> good. Git can only bring back things that were committed. That's
> another reason to commit often!

## Undo 2: Un-stage a File

You ran `git add .` and accidentally staged `notes-to-self.txt`:

```bash
git restore --staged notes-to-self.txt
```

The file is off the stage, but your edits are **still in the file**.
Nothing is lost. It's just not going into the next commit.

```mermaid
flowchart RL
    S["📦 Staging Area"] -->|"git restore --staged"| W["📝 Working Folder<br/>edits kept safe"]
```

## Undo 3: Fix the Last Commit

You just committed with a typo in the message:

```bash
git commit -m "Add dinosuar joke"
```

Fix it:

```bash
git commit --amend -m "Add dinosaur joke"
```

Forgot to include a file in that commit? Stage it, then amend:

```bash
git add dinosaur.png
git commit --amend --no-edit
```

`--no-edit` keeps the same message.

> ⚠️ **Rule:** only amend commits you **haven't shared yet** (haven't
> pushed to GitHub, Lesson 10). Amending replaces the commit with a new
> one, which confuses anyone who already has the old one.

## Undo 4: Undo an Older Commit with `revert`

Three commits ago you added a joke that turned out to be mean. You want
it gone, but you don't want to lose the commits after it.

```bash
git log --oneline
```

```
a7c3e90 (HEAD -> main) Add bicycle joke
c41d8b2 Add penguin joke
e92f1a5 Add joke about Jordan
5b2e9d1 Add fish joke
```

```bash
git revert e92f1a5
```

Git opens your editor with a message like `Revert "Add joke about
Jordan"`. Save and close it (in nano: `Ctrl+O`, Enter, `Ctrl+X`).

```mermaid
gitGraph
    commit id: "Add fish joke"
    commit id: "Add joke about Jordan" type: REVERSE
    commit id: "Add penguin joke"
    commit id: "Add bicycle joke"
    commit id: "Revert Jordan joke" type: HIGHLIGHT
```

`revert` doesn't erase history. It adds a **new commit** that does the
exact opposite of the old one. The history stays honest: anyone can see
the joke was added and later removed. This makes `revert` **safe to use
even after sharing** your work.

## What About `git reset`?

You'll see `git reset` in tutorials online. It can move your branch
backwards and *erase* commits from history. It's powerful but easy to
lose work with. For now, stick to `restore` and `revert`: they cover
almost every situation safely.

## Preventing Mistakes: `.gitignore`

Some files should **never** be committed:

- Secret stuff: passwords, keys, `secrets.txt`
- Junk your computer makes: `.DS_Store` (Mac), `Thumbs.db` (Windows)
- Things Python makes automatically: `__pycache__/`
- Huge files: videos, game builds

Create a file named exactly `.gitignore` (starting with a dot!) in your
repository:

```gitignore
# Mac and Windows junk
.DS_Store
Thumbs.db

# Python leftovers
__pycache__/

# Secrets - never share!
secrets.txt

# Any file ending in .log
*.log
```

| Pattern | Ignores |
|---------|---------|
| `secrets.txt` | That exact file |
| `*.log` | Every file ending in `.log` (`*` means "anything") |
| `__pycache__/` | That whole folder |
| `# ...` | A comment, ignored by Git |

Commit the `.gitignore` itself so everyone on the project uses it:

```bash
git add .gitignore
git commit -m "Add gitignore for junk and secret files"
```

Now test it:

```bash
echo "my password is banana123" > secrets.txt
git status
```

```
On branch main
nothing to commit, working tree clean
```

Git pretends `secrets.txt` doesn't exist. 🛡️ (`echo "..." > file` is a
quick way to create a file from the terminal.)

```mermaid
flowchart LR
    F1["📄 jokes.md"] --> G{"On the<br/>.gitignore list?"}
    F2["🔑 secrets.txt"] --> G
    G -->|No| T["✅ Git tracks it"]
    G -->|Yes| I["🙈 Git ignores it"]
```

> ⚠️ `.gitignore` only works on files that are **not already tracked**.
> If you already committed `secrets.txt`, adding it to `.gitignore` won't
> remove it from history. Tell a grown-up, and change that password!

## Try It (during the lesson)

1. Scribble nonsense all over `riddles.md` and save. Then rescue it with
   `git restore`.
2. Create `notes.txt`, stage it, then un-stage it with
   `git restore --staged`.
3. Make a commit with a spelling mistake in the message, then fix it with
   `--amend`. Check with `git log --oneline`.

## 🏠 Homework

1. Add a "bad" joke and commit it. Then add two more good jokes, one
   commit each. Now use `git revert` to remove the bad joke. Draw the
   commit history on paper.
2. Create a `.gitignore` that ignores `.DS_Store`, `secrets.txt`, and all
   `.mp4` files. Test it by creating `secrets.txt` and `video.mp4`, and
   confirm `git status` doesn't list them.
3. Match each situation to the right command:
   - a) I staged the wrong file.
   - b) I ruined a file and haven't staged it.
   - c) My last commit message has a typo.
   - d) A commit from yesterday broke something.

   Commands: `git revert`, `git restore`, `git commit --amend`,
   `git restore --staged`
4. Why is `revert` safer than erasing a commit from history?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. The history should show: bad joke → good joke → good joke →
   `Revert "..."`. The bad joke commit is still in history, but the joke
   is gone from the file.
2. ```gitignore
   .DS_Store
   secrets.txt
   *.mp4
   ```
3. a) `git restore --staged` b) `git restore` c) `git commit --amend`
   d) `git revert`
4. `revert` adds a new commit instead of changing existing ones, so
   nobody's copy gets confused, and the history shows what really
   happened. That's why it's safe even after you've shared your work.

</details>
