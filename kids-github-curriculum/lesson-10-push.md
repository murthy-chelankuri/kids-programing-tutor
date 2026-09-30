# Lesson 10: Push — Upload Your Work

## The Big Idea

To send your commits to GitHub you need two things:

1. A **remote**: a nickname Git uses for the GitHub address. The usual
   nickname is `origin`.
2. **`git push`**: the command that uploads your commits to the remote.

Push only sends **commits**. Anything you haven't committed stays on
your computer.

🎬 **Watch it move:**

![Animation: commits fly from Alex's laptop up to the GitHub cloud with git push, then down to Sam's laptop with git clone and git pull, and the team rhythm wheel spins: pull, work, commit, pull, push](videos/animations/pushpull.gif)

## Analogy: Mailing Your Photo Album Pages

Your commits are pages in a photo album on your desk. `git push` puts
copies of any *new* pages in an envelope and mails them to the album at
GitHub. The `origin` remote is like the address saved in your contacts,
so you don't have to write out the full address every time.

## How Push Works

```mermaid
sequenceDiagram
    participant L as 💻 Your Computer
    participant G as ☁️ GitHub
    L->>L: git commit (save point, local only)
    L->>L: git commit (another one)
    L->>G: git push
    Note right of G: GitHub now has<br/>both new commits
    G-->>L: done! main -> main
```

## Step 1: Connect Your Repository to GitHub

In your local `joke-book` folder, using the URL from last lesson
(with *your* username):

```bash
git remote add origin https://github.com/alex-codes-jokes/joke-book.git
```

Check it:

```bash
git remote -v
```

```
origin	https://github.com/alex-codes-jokes/joke-book.git (fetch)
origin	https://github.com/alex-codes-jokes/joke-book.git (push)
```

`origin` is just a nickname. It could be anything, but everybody uses
`origin` for "the main copy on GitHub."

## Step 2: Sign In Safely

GitHub needs to know it's really you before accepting a push. **Your
GitHub password does NOT work for this in the terminal.** Instead, use
one of these:

| Option | Best for | How |
|--------|----------|-----|
| **GitHub CLI** (`gh`) | Mac, Linux | Install from https://cli.github.com, then run `gh auth login` |
| **Git Credential Manager** | Windows | Comes with Git for Windows: a browser window pops up the first time you push |
| **GitHub Desktop** | Anyone who prefers clicking | Download from https://desktop.github.com |

With the GitHub CLI:

```bash
gh auth login
```

It asks a few questions. Choose:

- **GitHub.com**
- **HTTPS**
- **Yes** to "Authenticate Git with your GitHub credentials"
- **Login with a web browser**

It shows a one-time code, opens your browser, and you paste the code in.
You only need to do this once per computer.

> 🛡️ Never share the code, your password, or any "token" with anyone,
> and never commit them to a repository.

## Step 3: Push!

```bash
git push -u origin main
```

```
Enumerating objects: 21, done.
Counting objects: 100% (21/21), done.
Writing objects: 100% (21/21), 2.14 KiB | 2.14 MiB/s, done.
Total 21 (delta 6), reused 0 (delta 0)
To https://github.com/alex-codes-jokes/joke-book.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

What each part means:

| Part | Meaning |
|------|---------|
| `push` | Upload |
| `-u` | "Remember this" — link my `main` to GitHub's `main` |
| `origin` | To the remote nicknamed origin |
| `main` | The branch to upload |

Refresh your repository page on GitHub. **Your jokes are on the
internet!** 🎉 Your README appears below the files, and if you did the
Mermaid homework, the diagram is drawn as a picture.

## After the First Time: Just `git push`

Because of `-u`, Git remembers where `main` should go. From now on:

```bash
# edit, add, commit as usual...
git add jokes.md
git commit -m "Add joke about a skeleton"
git push
```

## The Full Picture Now

```mermaid
flowchart LR
    W["📝 Working Folder"] -->|git add| S["📦 Staging Area"]
    S -->|git commit| R["📚 Local Repository"]
    R -->|git push| G["☁️ GitHub<br/>origin"]
```

## Where Is My Branch? `origin/main`

Git keeps track of where GitHub's `main` was the last time you talked to
it. It calls this `origin/main`.

```bash
git status
```

After committing but *before* pushing:

```
On branch main
Your branch is ahead of 'origin/main' by 1 commit.
  (use "git push" to publish your local commits)
```

```mermaid
gitGraph
    commit id: "Add README" tag: "origin/main"
    commit id: "Add skeleton joke" tag: "main"
```

After `git push`:

```
On branch main
Your branch is up to date with 'origin/main'.
```

## Pushing a Branch

Branches can be pushed too:

```bash
git switch -c spooky-jokes
# ...add and commit some jokes...
git push -u origin spooky-jokes
```

Now GitHub has both `main` and `spooky-jokes`. You can switch between
them using the branch dropdown on the repository page. (This will matter
a lot in Lesson 13!)

## Common Problems

| Error | What it means | Fix |
|-------|--------------|-----|
| `remote origin already exists` | You already added it | Check with `git remote -v`. To change it: `git remote set-url origin NEW-URL` |
| `Authentication failed` / `Password authentication is not supported` | You typed your GitHub password | Use `gh auth login` (Step 2) |
| `src refspec main does not match any` | You have no commits yet, or your branch has another name | Make a commit first; check your branch name with `git branch` |
| `rejected ... (fetch first)` | GitHub has commits you don't have | Covered in Lesson 12 |

## Try It (during the lesson)

1. Add a new joke, commit it, and run `git status`. What does it say
   about `origin/main`?
2. Push it. Run `git status` again.
3. On GitHub, click the **commits** link and find your new commit.

## 🏠 Homework

1. Make three commits on `main` (one joke each). Run `git status`: how
   many commits ahead are you? Then push all three with **one**
   `git push`.
2. Create a branch `spooky-jokes`, add a file with a spooky joke, and push
   the branch to GitHub. Find it using the branch dropdown on GitHub.
3. On GitHub, click on `jokes.md`, then click the **History** button (the
   clock icon). How does it compare to `git log --oneline jokes.md`?
4. What does `-u` do in `git push -u origin main`? Why don't you need it
   every time?
5. You edited `jokes.md` and ran `git push`, but the change isn't on
   GitHub. What did you forget?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. `Your branch is ahead of 'origin/main' by 3 commits.` One push sends
   all of them.
2. ```bash
   git switch -c spooky-jokes
   # create spooky.md with a joke
   git add spooky.md
   git commit -m "Add spooky jokes"
   git push -u origin spooky-jokes
   ```
3. It shows the same commits with the same messages. GitHub is showing
   the exact same history that Git has locally.
4. It links your local branch to the GitHub branch so Git remembers where
   to push. After that, plain `git push` knows where to send it.
5. `git add` and `git commit`! Push only uploads commits, not unsaved
   edits.

</details>
