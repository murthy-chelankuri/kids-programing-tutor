# Lesson 11: Clone, Fetch & Pull

## The Big Idea

Push sends commits **up** to GitHub. These three commands bring them
**down**:

| Command | What it does | When |
|---------|--------------|------|
| `git clone` | Download a **whole** repository for the first time | Once, at the start |
| `git fetch` | Check GitHub for new commits and download them, **without** changing your files | "Is there anything new?" |
| `git pull` | Fetch **and** merge the new commits into your branch | "Give me the latest!" |

🎬 **Watch it move:**

![Animation: commits fly up to GitHub with git push, then down to Sam's laptop with git clone and git pull](videos/animations/pushpull.gif)

## Analogy: A Library Book Series

- **Clone** = borrowing the entire book series for the first time.
- **Fetch** = the librarian tells you "Volume 5 just came out" and puts it
  in your bag, but you haven't opened it yet.
- **Pull** = getting Volume 5 **and** reading it, so your story is up to
  date.

## Up and Down

```mermaid
flowchart LR
    subgraph L["💻 Your Computer"]
    W["📝 Working Folder"]
    R["📚 Local Repository"]
    end
    G["☁️ GitHub"]
    R -->|"git push ⬆️"| G
    G -->|"git fetch ⬇️<br/>updates origin/main only"| R
    G -->|"git pull ⬇️<br/>fetch + merge<br/>updates your files too"| W
```

## Clone: Get a Copy of Any Repository

Let's pretend you're on a **different computer**, like a laptop at
Grandma's house. You can simulate it with a new folder. Go to your
`Documents` folder (**not** inside `joke-book`!):

```bash
cd ~/Documents
git clone https://github.com/alex-codes-jokes/joke-book.git joke-book-laptop
```

```
Cloning into 'joke-book-laptop'...
remote: Enumerating objects: 27, done.
remote: Counting objects: 100% (27/27), done.
remote: Compressing objects: 100% (15/15), done.
remote: Total 27 (delta 8), reused 27 (delta 8), pack-reused 0
Receiving objects: 100% (27/27), done.
Resolving deltas: 100% (8/8), done.
```

The last word, `joke-book-laptop`, is the folder name to create (leave it
off to use the repository's name). Look inside:

```bash
cd joke-book-laptop
ls
git log --oneline
git remote -v
```

You get **everything**: all the files, the **entire history**, and the
`origin` remote is already set up for you. No `git init` or
`git remote add` needed!

```mermaid
sequenceDiagram
    participant G as ☁️ GitHub
    participant N as 💻 New Computer
    N->>G: git clone URL
    G-->>N: all files
    G-->>N: all commits and history
    G-->>N: all branches
    Note over N: origin is set up automatically
```

> 💡 You can clone **any public repository** on GitHub, including
> famous projects, to explore their code on your computer.

## Make a Change on GitHub Itself

To practice pulling, we need GitHub to have a commit your first folder
doesn't have. The quickest way is to edit a file right on the website:

1. On your repository page, click `jokes.md`.
2. Click the ✏️ **pencil icon** (Edit this file).
3. Add a joke at the bottom:
   ```
   What do you call a bear with no teeth?
   A gummy bear!
   ```
4. Click **Commit changes...**, write the message `Add gummy bear joke`,
   leave **Commit directly to the main branch** selected, and click
   **Commit changes**.

GitHub now has a commit that your `joke-book` folder doesn't have yet:

```mermaid
gitGraph
    commit id: "Add README"
    commit id: "Add skeleton joke" tag: "your main"
    commit id: "Add gummy bear joke" tag: "GitHub main"
```

## Fetch: "Is There Anything New?"

Go back to your **original** folder:

```bash
cd ~/Documents/joke-book
git fetch
```

```
From https://github.com/alex-codes-jokes/joke-book
   8a1f3c2..e57b9d4  main       -> origin/main
```

```bash
git status
```

```
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)
```

Fetch downloaded the commit and updated `origin/main`, but **your files
haven't changed**. Open `jokes.md`: no gummy bear yet. You can peek at
what's coming first:

```bash
git log --oneline main..origin/main
```

```
e57b9d4 (origin/main) Add gummy bear joke
```

(`main..origin/main` means "commits on `origin/main` that aren't on
`main` yet.")

## Pull: "Give Me the Latest!"

```bash
git pull
```

```
Updating 8a1f3c2..e57b9d4
Fast-forward
 jokes.md | 3 +++
 1 file changed, 3 insertions(+)
```

Now open `jokes.md`: the gummy bear is there! 🐻

## `pull` = `fetch` + `merge`

```mermaid
flowchart LR
    P["git pull"] --> F["1️⃣ git fetch<br/>download new commits"]
    F --> M["2️⃣ git merge origin/main<br/>combine them into your branch"]
    M --> D["✅ Your files are up to date"]
```

Because pull does a merge, everything from Lesson 8 applies: sometimes
it's a fast-forward, sometimes it makes a merge commit, and sometimes
there's a conflict you'll need to resolve.

## The Golden Habit 🏆

> **Always pull before you start working.**

```mermaid
flowchart LR
    A["☀️ Sit down to work"] --> B["git pull"]
    B --> C["✏️ Edit, add, commit"]
    C --> D["git push"]
    D --> E["🌙 Done for the day"]
```

This keeps your copy up to date and avoids most conflicts, especially
when working with others (next lesson!).

## Try It (during the lesson)

1. In `joke-book-laptop`, add a joke, commit, and push.
2. Go to `joke-book` and run `git fetch`, then `git status`. How far
   behind are you?
3. Run `git pull` and check the joke arrived.

## 🏠 Homework

1. Clone a famous public repository into your Documents folder and run
   `git log --oneline -5` to see its latest commits. Try
   https://github.com/firstcontributions/first-contributions (it's small).
2. Practice the round trip: edit `riddles.md` **on GitHub's website**,
   then `git pull` locally. Then edit locally, push, and check on GitHub.
3. What's the difference between `git fetch` and `git pull`?
4. Why don't you need `git init` or `git remote add` after `git clone`?
5. **Predict:** you have `joke-book` and `joke-book-laptop`. You commit
   and push from the laptop folder. Without running any commands, does
   `joke-book` have that commit? What should you run?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. ```bash
   cd ~/Documents
   git clone https://github.com/firstcontributions/first-contributions.git
   cd first-contributions
   git log --oneline -5
   ```
2. Website: click the file → pencil → commit. Locally: `git pull`. Then
   edit → `git add` → `git commit` → `git push`, and refresh GitHub.
3. `fetch` only downloads the new commits (it updates `origin/main`) and
   leaves your files alone. `pull` downloads them *and* merges them into
   your branch, so your files change.
4. Clone creates the repository and sets up `origin` automatically,
   pointing to the URL you cloned from.
5. No! The two folders only talk to each other *through* GitHub. Run
   `git pull` in `joke-book` to get it.

</details>
