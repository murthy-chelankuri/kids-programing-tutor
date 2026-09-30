# Lesson 14: Forks & Open Source

## The Big Idea

In Lesson 12, Sam could push to your repository because you made them a
**collaborator**. But what if you want to improve a project where you
**aren't** a collaborator, like a famous open-source project, or a
stranger's cool game?

You **fork** it. A fork is **your own copy of someone else's repository,
on GitHub**. You can push to your fork as much as you like, and then
open a pull request asking the original owner to take your changes.

**Open source** means projects whose code is public, and which anyone is
allowed to use, learn from, and contribute to.

## Analogy: Copying a Recipe From a Cookbook

You find a great pancake recipe in a library cookbook. You can't write
in the library's book. So you **photocopy the page** (fork), take it
home (clone), and experiment: *"add blueberries!"* (commit). If it's
amazing, you write to the author: *"I tried adding blueberries, here's
how. Want to put it in the next edition?"* (pull request). The author
decides.

## Fork vs. Clone vs. Branch

People mix these up all the time:

| | What it copies | Where the copy lives | Who can push to it |
|--|----------------|----------------------|--------------------|
| **Branch** | A line of work, inside the same repository | Same repository | Anyone who can push to that repository |
| **Clone** | A whole repository | **Your computer** | Depends on permission |
| **Fork** | A whole repository | **Your GitHub account** | You |

## The Fork Workflow

```mermaid
flowchart TB
    subgraph GH["☁️ GitHub"]
    UP["📚 sam-the-joker/riddle-rally<br/>ORIGINAL (upstream)<br/>you can't push here"]
    FK["📚 alex-codes-jokes/riddle-rally<br/>YOUR FORK (origin)<br/>you can push here"]
    end
    PC["💻 Your Computer<br/>local clone"]
    UP -->|"1️⃣ Fork button"| FK
    FK -->|"2️⃣ git clone"| PC
    PC -->|"3️⃣ git push"| FK
    FK -->|"4️⃣ Pull request"| UP
    UP -.->|"5️⃣ Sync fork<br/>(get new changes)"| FK
```

Two names to remember:

- **`origin`** = **your fork** (where you push).
- **`upstream`** = **the original** (where you send pull requests).

## Step 1: Fork It

Sam has made their own project, `riddle-rally`, and you're **not** a
collaborator. You want to add a riddle.

1. Go to `https://github.com/sam-the-joker/riddle-rally`.
2. Click **Fork** (top right) → **Create fork**.

In a few seconds you have `https://github.com/alex-codes-jokes/riddle-rally`,
with a note under the name: *"forked from sam-the-joker/riddle-rally"*.

## Step 2: Clone YOUR Fork

Make sure you clone **your fork**, not the original:

```bash
cd ~/Documents
git clone https://github.com/alex-codes-jokes/riddle-rally.git
cd riddle-rally
```

## Step 3: Branch, Change, Commit, Push

Same as always! Work on a branch:

```bash
git switch -c add-footsteps-riddle
```

Add to `riddles.md`:

```markdown
The more of me you take, the more you leave behind. What am I?
Footsteps!
```

```bash
git commit -am "Add footsteps riddle"
git push -u origin add-footsteps-riddle
```

## Step 4: Open a Pull Request to the Original

1. Go to **your fork** on GitHub. You'll see a banner:
   **Compare & pull request**. Click it.
2. Look closely at the top:
   **base repository: `sam-the-joker/riddle-rally`** base: `main` ←
   **head repository: `alex-codes-jokes/riddle-rally`** compare:
   `add-footsteps-riddle`.
   It's going *from your fork* *to Sam's original*.
3. Write a friendly title and description, then **Create pull request**.

Sam (the owner) reviews and merges it, just like Lesson 13, except
**only the owner** can press Merge. You're making a *suggestion*.

```mermaid
sequenceDiagram
    participant U as 📚 Original (Sam)
    participant F as 📚 Your Fork
    participant L as 💻 Your Computer
    U->>F: Fork
    F->>L: git clone
    L->>L: branch and commit
    L->>F: git push
    F->>U: Open pull request
    U->>U: Sam reviews and merges ✅
```

## Step 5: Keep Your Fork Up to Date

Other people keep contributing to Sam's project. Your fork doesn't
update by itself! Two ways to sync:

**The easy way (on GitHub):** on your fork's page, click **Sync fork** →
**Update branch**. Then `git pull` locally on `main`.

**The terminal way:** add the original as a second remote, called
`upstream`:

```bash
git remote add upstream https://github.com/sam-the-joker/riddle-rally.git
git remote -v
```

```
origin	https://github.com/alex-codes-jokes/riddle-rally.git (fetch)
origin	https://github.com/alex-codes-jokes/riddle-rally.git (push)
upstream	https://github.com/sam-the-joker/riddle-rally.git (fetch)
upstream	https://github.com/sam-the-joker/riddle-rally.git (push)
```

Then, whenever you want the latest:

```bash
git switch main
git pull upstream main
git push origin main
```

This downloads from the original and updates your fork on GitHub.

## Open Source: Code for Everyone 🌍

Millions of projects are open source: Python, Firefox, VS Code, Git
itself, and loads of games. Anyone can read the code, learn from it, and
suggest improvements with a fork and a pull request.

Look for these files in an open-source repository:

| File | What it tells you |
|------|-------------------|
| `README.md` | What the project is |
| `LICENSE` | What you're allowed to do with the code |
| `CONTRIBUTING.md` | How the project wants you to contribute. **Read this first!** |
| `CODE_OF_CONDUCT.md` | How to treat people: be kind and respectful |

Many projects label easy tasks with **`good first issue`** (you'll learn
about issues in Lesson 15). They're perfect for beginners.

## Your First Real Open-Source Contribution 🎉

The project https://github.com/firstcontributions/first-contributions
exists **just so beginners can practice** this exact workflow. You fork
it, add your GitHub username to a list, and open a pull request. It
really gets merged!

> 🛡️ Do this with a grown-up. Add only your **GitHub username** to the
> list, never your real full name.

Follow the instructions in its README. They walk you through exactly
the fork → clone → branch → commit → push → PR steps from this lesson.

## Try It (during the lesson)

1. Your partner creates a new public repository with one file. You fork
   it (make sure you're **not** a collaborator on it).
2. Clone your fork, branch, add something, push, and open a pull request
   to the original.
3. Your partner reviews and merges it.

## 🏠 Homework

1. Complete the first-contributions practice project (with a grown-up).
2. After your partner merges more changes into their original repository,
   sync your fork using **Sync fork** on GitHub, then `git pull` locally.
3. Try the terminal way too: add an `upstream` remote and run
   `git pull upstream main`.
4. What's the difference between `origin` and `upstream`?
5. Find a real open-source project you like (a game, an app, a tool) on
   GitHub. Find its `LICENSE` and `CONTRIBUTING.md` files. What license
   does it use?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. The key steps: Fork → `git clone` (your fork!) →
   `git switch -c add-your-name` → edit `Contributors.md` → commit →
   `git push -u origin add-your-name` → Compare & pull request.
2. On your fork's GitHub page, click **Sync fork** → **Update branch**.
   Then locally: `git switch main` and `git pull`.
3. ```bash
   git remote add upstream https://github.com/THEIR-NAME/THEIR-REPO.git
   git switch main
   git pull upstream main
   git push origin main
   ```
4. `origin` is your fork, which you can push to. `upstream` is the original
   project, which you send pull requests to (and pull updates from).
5. Common licenses include MIT, Apache-2.0, and GPL. GitHub shows the
   license name on the right side of the repository page.

</details>
