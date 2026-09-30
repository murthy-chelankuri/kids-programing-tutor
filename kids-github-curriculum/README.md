# Git & GitHub for Kids — A 12-Year-Old's Curriculum

A step-by-step course that teaches a kid how to save, share, and team up
on code using **Git** (the tool) and **GitHub** (the website). Every
lesson has a plain-English explanation, an analogy, a picture (diagram)
of the idea, real commands to type, and homework to practice before
moving on.

The whole course follows **one project**: a `joke-book` that you build,
break, fix, branch, share, and finally publish as a real website, with a
friend named **Sam** helping along the way.

## 🎬 Start Here: Watch the Video

Before Lesson 1, watch **"Git & GitHub: The Joke-Book Adventure"**, a
3-minute animated video that shows the whole big picture: save points,
branches, merging, push and pull, and pull requests.

<a href="videos/git-joke-book-adventure.mp4"><img src="videos/animations/branch.gif" width="640" alt="Animated preview: a main line of commits with an animal-jokes branch splitting off, like a parallel universe"></a>

▶️ **[Watch the video (MP4, with narration)](videos/git-joke-book-adventure.mp4)**
· 📝 [Captions (.srt)](videos/git-joke-book-adventure.srt)

> 💡 GitHub may show a **"View raw"** or download button instead of
> playing the video. Download it and open it on your computer, or ask a
> grown-up to upload it somewhere you can stream it. Each lesson also has
> a short **animation** (no sound) of its big idea, right inside the page.

| Animation | Shows | Lesson |
|-----------|-------|--------|
| Save points | Every commit is a save point in a game | [1](lesson-01-what-is-version-control.md) |
| Three places, two commands | `git add` and `git commit` | [4](lesson-04-add-and-commit.md) |
| Time travel | Commit history and `HEAD` | [5](lesson-05-history-log-diff.md) |
| Branches | Parallel universes | [7](lesson-07-branches.md) |
| Merging and conflicts | Joining branches, choosing in a conflict | [8](lesson-08-merging-and-conflicts.md) |
| Git vs. GitHub | Your computer and the cloud | [9](lesson-09-meet-github.md) |
| Push and pull | Sharing commits with Sam | [10](lesson-10-push.md), [11](lesson-11-clone-fetch-pull.md) |
| Pull requests | Review, approve, merge | [13](lesson-13-pull-requests.md) |

## Who this is for

A curious 12-year-old (or anyone 11–14) who can read comfortably and
type reasonably well. It helps to have done a few lessons of the
[Python curriculum](../kids-python-curriculum/) first, but it's not
required: the joke-book is mostly plain text, and the bits of Python,
HTML, and YAML in Track 3 are explained line by line.

## What you need

- A computer (Mac, Windows, or Linux). Chromebooks work if Linux is
  turned on in Settings.
- **Git** (free) — Lesson 2 shows how to install it.
- A text editor. **VS Code** (https://code.visualstudio.com) is a great
  choice, but Thonny or even Notepad/TextEdit works.
- For Tracks 2 and 3: a **GitHub account**. ⚠️ GitHub's rules say you
  must be **13 or older** to have your own account. A 12-year-old should
  use an account owned by a parent or guardian, with the grown-up
  sitting alongside, and can move it to their own account after turning
  13. Track 1 needs no account at all.
- About 30–45 minutes per lesson, plus 15–20 minutes of homework.

## How to use this course

1. Do one lesson at a time — each one builds on the last.
2. Read the explanation and analogy together.
3. Look at the diagram — it shows *how things move*, not just *what they are*.
4. **Type every command yourself.** Git is learned with your fingers.
5. Run `git status` whenever you're unsure what's going on. It's your
   best friend, and it always tells the truth.
6. Do the homework before the next lesson. Answers/hints are in a
   collapsed section at the bottom — try first, peek if stuck.

## The Big Picture

This is the one diagram to remember. Every lesson fills in a piece of it.

```mermaid
flowchart LR
    subgraph PC["💻 Your Computer (Git)"]
    W["📝 Working Folder<br/>files you edit"] -->|git add| S["📦 Staging Area<br/>changes you picked"]
    S -->|git commit| R["📚 Local Repository<br/>your save points"]
    end
    subgraph GH["☁️ GitHub"]
    RR["🌍 Remote Repository<br/>shared copy"]
    end
    R -->|git push| RR
    RR -->|git pull| W
```

## The Roadmap

```mermaid
flowchart TD
    subgraph T1["Track 1: Git on Your Computer"]
    L1["1: What is Version Control?"] --> L2["2: Setting Up Git"]
    L2 --> L3["3: Your First Repository"]
    L3 --> L4["4: Save Points - add & commit"]
    L4 --> L5["5: Time Travel - log & diff"]
    L5 --> L6["6: Oops! Undoing Mistakes"]
    L6 --> L7["7: Branches"]
    L7 --> L8["8: Merging & Conflicts"]
    end

    subgraph T2["Track 2: GitHub & Teamwork"]
    L9["9: Meet GitHub"] --> L10["10: Push - Upload Your Work"]
    L10 --> L11["11: Clone, Fetch & Pull"]
    L11 --> L12["12: Teamwork with Sam"]
    L12 --> L13["13: Pull Requests & Code Review"]
    L13 --> L14["14: Forks & Open Source"]
    end

    subgraph T3["Track 3: GitHub Superpowers"]
    L15["15: Issues & Project Boards"] --> L16["16: GitHub Pages"]
    L16 --> L17["17: GitHub Actions"]
    L17 --> L18["18: Capstone Team Project"]
    end

    L8 --> L9
    L14 --> L15

    style L8 fill:#ffd54f,stroke:#333,stroke-width:2px
    style L14 fill:#ffd54f,stroke:#333,stroke-width:2px
    style L18 fill:#ffd54f,stroke:#333,stroke-width:2px
```

- **Track 1** works entirely offline, on your own computer. No account needed.
- **Track 2** puts your project on GitHub and teaches you to work with others.
- **Track 3** covers the extra tools that make GitHub more than a place to
  store files: to-do lists, free websites, and robots that check your work.

## Lessons

### Track 1: Git on Your Computer

| # | Lesson | Big Idea |
|---|--------|----------|
| 1 | [What is Version Control?](lesson-01-what-is-version-control.md) | Save points for your code, like in a video game |
| 2 | [Setting Up Git](lesson-02-setting-up-git.md) | Install Git, learn 5 terminal commands, tell Git your name |
| 3 | [Your First Repository](lesson-03-first-repository.md) | `git init` turns a folder into a tracked project |
| 4 | [Save Points: add & commit](lesson-04-add-and-commit.md) | The three areas: working folder → staging → repository |
| 5 | [Time Travel: log & diff](lesson-05-history-log-diff.md) | Look back at every save point and see what changed |
| 6 | [Oops! Undoing Mistakes](lesson-06-undoing-mistakes.md) | `restore`, `revert`, `amend`, and `.gitignore` |
| 7 | [Branches](lesson-07-branches.md) | Parallel universes where you can experiment safely |
| 8 | [Merging & Conflicts](lesson-08-merging-and-conflicts.md) | Bring universes back together, and settle arguments |

### Track 2: GitHub & Teamwork

| # | Lesson | Big Idea |
|---|--------|----------|
| 9 | [Meet GitHub](lesson-09-meet-github.md) | A website that holds a copy of your repository in the cloud |
| 10 | [Push: Upload Your Work](lesson-10-push.md) | Remotes, `git push`, and signing in safely |
| 11 | [Clone, Fetch & Pull](lesson-11-clone-fetch-pull.md) | Download a repository and keep it up to date |
| 12 | [Teamwork with Sam](lesson-12-teamwork.md) | Collaborators, rejected pushes, and the pull-then-push rhythm |
| 13 | [Pull Requests & Code Review](lesson-13-pull-requests.md) | Ask "may I merge this?" and get feedback first |
| 14 | [Forks & Open Source](lesson-14-forks-open-source.md) | Contribute to projects you don't own |

### Track 3: GitHub Superpowers

| # | Lesson | Big Idea |
|---|--------|----------|
| 15 | [Issues & Project Boards](lesson-15-issues-projects.md) | A shared to-do list that links to your code |
| 16 | [GitHub Pages](lesson-16-github-pages.md) | Publish a real website for free, straight from a repository |
| 17 | [GitHub Actions](lesson-17-github-actions.md) | Robots that automatically check your work on every push |
| 18 | [Capstone Team Project](lesson-18-capstone.md) | Build and ship a project with a friend using everything |

## Command Cheat Sheet

| Command | What it does | Lesson |
|---------|--------------|--------|
| `git config --global user.name "..."` | Tell Git who you are | 2 |
| `git init` | Start tracking a folder | 3 |
| `git status` | "What's going on right now?" | 3 |
| `git add <file>` | Put a change in the staging area | 4 |
| `git commit -m "..."` | Make a save point | 4 |
| `git log --oneline` | List save points | 5 |
| `git diff` | Show exactly what changed | 5 |
| `git restore <file>` | Throw away unsaved edits | 6 |
| `git revert <id>` | Undo a commit with a new commit | 6 |
| `git switch -c <name>` | Create a branch and move to it | 7 |
| `git merge <branch>` | Bring a branch's work into this one | 8 |
| `git remote add origin <url>` | Connect to a GitHub repository | 10 |
| `git push` | Upload commits to GitHub | 10 |
| `git clone <url>` | Download a whole repository | 11 |
| `git pull` | Download and merge new commits | 11 |

## Staying safe online 🛡️

Read this with a grown-up before Track 2.

- **Public repositories can be seen by anyone in the world**, forever
  (even deleted things may have been copied). Never put your full name,
  school, address, phone number, photos of yourself, or passwords in a
  public repository.
- **Never commit passwords, keys, or tokens.** Lesson 6 shows how
  `.gitignore` helps with this.
- Only accept collaborator invites from people you know in real life.
- If anyone online makes you uncomfortable, stop and tell a grown-up.
  GitHub has a "Block user" and "Report" button on every profile.

## A note for the grown-up helping out

- Git's messages look intimidating but are usually helpful. Read them
  out loud together, especially the lines that start with `hint:`.
- Almost nothing in Git is truly lost once it's committed. When the kid
  panics, the answer is almost always "run `git status` and read it."
- Resist taking the keyboard. Ask "what does `git status` say?" instead.
- For Lessons 12–18 the kid needs a partner. You can be "Sam"! Open a
  second folder (or a second computer) and play along.
