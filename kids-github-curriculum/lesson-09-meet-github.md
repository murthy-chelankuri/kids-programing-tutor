# Lesson 9: Meet GitHub

## The Big Idea

**GitHub** is a website that stores copies of Git repositories on the
internet. Your repository on your computer is called the **local**
repository. The copy on GitHub is called the **remote** repository.

Having a remote copy means:

- 💾 **Backup** — if your computer breaks, your project is safe.
- 🤝 **Teamwork** — friends can get a copy and add their own work.
- 🌍 **Sharing** — anyone can see (and learn from) your project.

🎬 **Watch it move:**

![Animation: Git on Alex's laptop makes save points, then arrows connect it to the GitHub cloud, and Sam's laptop connects to the same cloud](videos/animations/gitgithub.gif)

## Analogy: A Shared Online Drive for Save Points

You know how a game can save to the "cloud," so you can keep playing on
a different device? GitHub is the cloud for your Git save points. And
unlike a game, you can invite friends to add their own save points to
the same world.

```mermaid
flowchart LR
    subgraph L["💻 Local: your computer"]
    LR["📚 joke-book repository<br/>all your commits"]
    end
    subgraph R["☁️ Remote: GitHub"]
    RR["📚 joke-book repository<br/>a copy of your commits"]
    end
    LR <-->|"sync (Lessons 10 and 11)"| RR
    RR --> S["👀 Sam can see it"]
    RR --> T["👀 The whole world can see it<br/>(if public)"]
```

## Step 1: Get an Account (With a Grown-Up)

⚠️ **GitHub requires users to be 13 or older.** If you're 12, a parent
or guardian should create and own the account, and sit with you while
you use it. Once you turn 13, you can get your own account and your
grown-up can transfer the repositories to it (**Settings** → scroll to
the bottom → **Transfer ownership**).

1. Go to https://github.com and click **Sign up**.
2. Pick a **username**. Choose something fun that does **not** include
   your real full name, age, or school. For example: `alex-codes-jokes`
   or `pixel-penguin-42`.
3. Use a strong password, and turn on **two-factor authentication**
   when GitHub asks (a grown-up can help set up an authenticator app).

## Step 2: Keep Your Email Private

Remember `git config user.email` from Lesson 2? Every commit you push
shows that email to the world. Let's hide it:

1. On GitHub, click your profile picture (top right) → **Settings** →
   **Emails**.
2. Tick **Keep my email addresses private**.
3. GitHub shows you a private address that looks like
   `12345678+alex-codes-jokes@users.noreply.github.com`. Copy it.
4. Also tick **Block command line pushes that expose my email**.

Then, in your terminal:

```bash
git config --global user.email "12345678+alex-codes-jokes@users.noreply.github.com"
```

(Use *your* address, not this example!) GitHub still knows those commits
are yours, but nobody can see your real email.

## Step 3: A Tour of a Repository Page

Every repository on GitHub has a page like
`https://github.com/USERNAME/REPO-NAME`. Here's what's on it:

```mermaid
flowchart TD
    P["🌐 github.com/alex-codes-jokes/joke-book"]
    P --> C["📄 Code tab<br/>files and folders"]
    P --> I["🐛 Issues tab<br/>to-do list and bug reports<br/>(Lesson 15)"]
    P --> PR["🔀 Pull requests tab<br/>proposed changes<br/>(Lesson 13)"]
    P --> A["🤖 Actions tab<br/>robot helpers<br/>(Lesson 17)"]
    P --> S["⚙️ Settings tab<br/>collaborators, Pages...<br/>(Lessons 12 and 16)"]
    C --> RM["📖 README.md<br/>shown automatically<br/>below the files"]
    C --> CM["🕐 Commits link<br/>the same history as git log"]
```

Go explore a famous one: https://github.com/python/cpython (the code for
Python itself!). Find:

- The list of files.
- The **README**, displayed below the files.
- The number of **commits** (it's huge).
- The ⭐ **Star** button (like a "favorite") and the **Fork** button
  (Lesson 14).

## Step 4: Write a README

Every good repository has a `README.md` that explains what the project
is. GitHub shows it on the repository's front page. In your local
`joke-book` folder, create `README.md`:

```markdown
# 😂 Joke Book

A collection of silly jokes, made while learning Git and GitHub.

## What's inside

- `jokes.md` — general jokes
- `riddles.md` — riddles
- `animals.md` — animal jokes

## How to add a joke

1. Pick the right file.
2. Add your joke with the punchline on the next line.
3. Commit with a message like "Add joke about ...".
```

Commit it:

```bash
git add README.md
git commit -m "Add README"
```

## Markdown Cheat Sheet

`.md` files use **Markdown**, a simple way to format text. GitHub turns
it into nice-looking pages.

| You type | You get |
|----------|---------|
| `# Big Title` | A big heading |
| `## Smaller Title` | A smaller heading |
| `**bold**` | **bold** |
| `*italic*` | *italic* |
| `- item` | • a bullet point |
| `1. item` | a numbered list |
| `[GitHub](https://github.com)` | a clickable link: [GitHub](https://github.com) |
| `` `code` `` | `code` |
| `![cat](cat.png)` | shows an image |

And the diagrams in these lessons? They're written in **Mermaid**, which
GitHub also understands inside Markdown. You'll write your own in the
homework!

## Step 5: Create an Empty Repository on GitHub

1. On GitHub, click the **+** (top right) → **New repository**.
2. **Repository name:** `joke-book`
3. **Description:** `A collection of silly jokes`
4. Choose **Public** (anyone can see it) or **Private** (only you and
   people you invite). Public is needed for free GitHub Pages later
   (Lesson 16), but private is fine for now if you prefer.
5. ⚠️ **Leave "Add a README file" UNCHECKED**, and leave `.gitignore`
   and license set to *None*. You already have files locally, and you
   want GitHub's copy to start out empty.
6. Click **Create repository**.

GitHub shows a page with setup instructions and a URL like:

```
https://github.com/alex-codes-jokes/joke-book.git
```

**Keep this page open.** Next lesson you'll upload your joke-book to it.

## Public vs. Private

| | Public 🌍 | Private 🔒 |
|--|-----------|-----------|
| Who can see it? | Everyone on the internet | Only you and invited people |
| Good for | Sharing, open source, websites | Personal stuff, homework drafts |
| Can you change later? | Yes, in Settings | Yes, in Settings |

## Try It (during the lesson)

1. Visit your new, empty `joke-book` repository on GitHub.
2. Visit https://github.com/python/cpython and find the README and the
   number of commits.
3. Look at your own profile page: `https://github.com/YOUR-USERNAME`.

## 🏠 Homework

1. Improve your `README.md` using at least: one heading, one bold word,
   one bulleted list, and one link. Commit it.
2. Add this diagram to your README (Mermaid goes inside a code block
   labeled `mermaid`), then commit. You'll see it drawn as a picture after
   the next lesson!
   ````markdown
   ```mermaid
   flowchart LR
       A["Think of a joke"] --> B["Write it down"] --> C["Commit it"]
   ```
   ````
3. Why is it a bad idea to use your full real name as a username?
4. What's the difference between a **local** and a **remote** repository?
5. Why did we leave "Add a README file" unchecked when creating the
   repository on GitHub?

<details>
<summary>Hints / Answers (click to expand)</summary>

1. For example: `## About`, `**silly**`, a `- ` list of files, and
   `[Learn Git](https://git-scm.com)`. Then `git add README.md` and
   `git commit -m "Improve README"`.
2. Copy it in exactly, including the three backticks and the word
   `mermaid`. Then `git commit -am "Add diagram to README"`.
3. Public profiles can be seen by anyone, including strangers. Keeping
   personal information private keeps you safe online.
4. Local = on your computer. Remote = the copy on GitHub (on the internet).
5. If GitHub made its own first commit (a README), its history would be
   different from your local history, and the two wouldn't line up
   neatly for your first upload. Starting empty keeps it simple.

</details>
